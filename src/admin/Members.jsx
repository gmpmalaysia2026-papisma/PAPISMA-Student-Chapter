import { useState } from 'react'
import { deleteDoc, doc, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { adjustPoints, approveMember, byTime, col, notify, removeRole, useList, useOne } from '../lib/data'
import { MEMBER_STATUS } from '../lib/constants'
import { dayKey, download, fDate, toCsv } from '../lib/format'
import { useSession } from '../lib/session'
import { Confirm, Field, Loaded, Modal, Tag, useAction } from '../components/ui'
import ProfileFields, { readProfile } from '../components/ProfileFields'

const ROLES = {
  member: ['Ahli biasa', 'Tiada akses kepada panel pengurusan.'],
  ajk: ['AJK', 'Mengurus program, kehadiran, ganjaran dan hebahan sahaja.'],
  admin: ['Admin', 'Akses penuh, termasuk data peribadi ahli, mata, teks laman dan peranan orang lain.'],
}

/** Ahli biasa tidak mempunyai dokumen dalam `admins`; permohonan admin yang menunggu ditutup sekali. */
async function setRole(m, role, request) {
  if (role === 'member') await removeRole(m.id)
  else {
    const b = writeBatch(db)
    b.set(doc(db, 'admins', m.id), { role, name: m.name, email: m.email })
    if (request && request.status !== 'approved') b.update(doc(db, 'adminRequests', m.id), { status: 'approved', reviewedAt: serverTimestamp() })
    await b.commit()
  }
  await notify({
    uid: m.id, title: 'Peranan anda dikemas kini', url: role === 'member' ? '#/akaun' : '#/urus',
    body: role === 'member' ? 'Akses pengurusan anda telah ditamatkan. Keahlian anda kekal seperti biasa.' : `Anda kini ${ROLES[role][0]}. Panel pengurusan boleh dibuka melalui menu Urus.`,
  })
}

export default function Members() {
  const all = useList(() => col('members'))
  const admins = useList(() => col('admins'))
  const roleOf = (id) => admins.data?.find((a) => a.id === id)?.role ?? 'member'
  const [role, setRoleFilter] = useState('')
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)
  const [run, busy] = useAction()
  const rank = { pending: 0, active: 1 }
  const list = {
    ...all,
    data: all.data?.filter((m) => (!status || m.status === status) && (!role || roleOf(m.id) === role)
      && `${m.name} ${m.memberNo ?? ''} ${m.email} ${m.campus} ${m.phone}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (rank[a.status] ?? 2) - (rank[b.status] ?? 2) || byTime('createdAt', -1)(a, b)),
  }
  const exportCsv = () => download(`ahli-${dayKey(new Date())}.csv`, toCsv([
    ['No. ahli', 'Nama', 'Emel', 'Telefon', 'Tarikh lahir', 'Negeri asal', 'Alamat', 'Kampus', 'Jurusan', 'Semester', 'Status', 'Mata', 'Tarikh mohon'],
    ...list.data.map((m) => [m.memberNo, m.name, m.email, m.phone, m.dob, m.stateOrigin, m.address, m.campus, m.course, m.semester, MEMBER_STATUS[m.status]?.[0], m.points, dayKey(m.createdAt)]),
  ]), 'text/csv')
  const open = all.data?.find((m) => m.id === openId)
  return (
    <div className="stack">
      <div className="row between"><h1>Ahli</h1><button className="btn alt sm" disabled={!list.data?.length} onClick={exportCsv}>Muat turun CSV</button></div>
      <div className="cols">
        <input type="search" placeholder="Cari nama, nombor, kampus" aria-label="Cari ahli" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Semua status</option>{Object.entries(MEMBER_STATUS).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}</select>
        <select aria-label="Peranan" value={role} onChange={(e) => setRoleFilter(e.target.value)}><option value="">Semua peranan</option>{Object.entries(ROLES).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}</select>
      </div>
      <Loaded list={list} empty="Tiada ahli yang sepadan.">{(d) => (
        <div className="tablewrap"><table><thead><tr><th>Nama</th><th>Kampus</th><th>Status</th><th>Mata</th><th /></tr></thead><tbody>{d.map((m) => (
          <tr key={m.id}><td><button className="link" onClick={() => setOpenId(m.id)}>{m.name}</button>{roleOf(m.id) !== 'member' && <> <span className="tag">{ROLES[roleOf(m.id)][0]}</span></>}<div className="small muted num">{m.memberNo || m.email}</div></td><td>{m.campus}</td><td><Tag of={MEMBER_STATUS} value={m.status} /></td><td className="num">{m.points}</td>
            <td>{m.status === 'pending' && <button className="btn sm" disabled={busy} onClick={() => run(() => approveMember(m), `${m.name} diluluskan.`)}>Lulus</button>}</td></tr>
        ))}</tbody></table></div>
      )}</Loaded>
      {open && <MemberModal m={open} role={admins.data && roleOf(open.id)} onClose={() => setOpenId(null)} />}
    </div>
  )
}

function MemberModal({ m, role, onClose }) {
  const { user } = useSession()
  const self = m.id === user.uid
  const [mode, setMode] = useState('view')
  const [run, busy] = useAction()
  const ref = doc(db, 'members', m.id)
  const saveEdit = (e) => {
    e.preventDefault()
    const p = readProfile(e.target)
    run(() => updateDoc(ref, { ...p, updatedAt: serverTimestamp() }), 'Disimpan.').then((ok) => ok && setMode('view'))
  }
  const savePoints = (e) => {
    e.preventDefault()
    const { amount, note } = e.target
    run(() => adjustPoints(m, Number(amount.value), note.value.trim()), 'Mata dikemas kini.').then((ok) => ok && setMode('view'))
  }
  const reject = (e) => {
    e.preventDefault()
    const reason = e.target.reason.value.trim()
    run(async () => {
      await updateDoc(ref, { status: 'rejected', rejectReason: reason })
      await notify({ uid: m.id, title: 'Permohonan perlu dikemas kini', body: reason, url: '#/akaun' })
    }, 'Permohonan ditolak.').then((ok) => ok && setMode('view'))
  }
  return (
    <Modal title={m.name} onClose={onClose}>
      {mode === 'view' && <>
        <div className="row"><Tag of={MEMBER_STATUS} value={m.status} /><span className="tag num">{m.points} mata</span>{m.memberNo && <span className="tag num">{m.memberNo}</span>}{role && <span className="tag">{ROLES[role][0]}</span>}</div>
        <dl className="facts">{[['Emel', m.email], ['Telefon', m.phone], ['Tarikh lahir', fDate(m.dob)], ['Negeri asal', m.stateOrigin], ['Alamat', m.address], ['Kampus', m.campus], ['Jurusan', m.course], ['Semester', m.semester], ['Tarikh mohon', fDate(m.createdAt)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="row">
          {m.status !== 'active' && <button className="btn sm" disabled={busy} onClick={() => run(() => approveMember(m), 'Ahli diaktifkan.')}>{m.status === 'suspended' ? 'Aktifkan semula' : 'Lulus'}</button>}
          {m.status === 'pending' && <button className="btn danger sm" onClick={() => setMode('reject')}>Tolak</button>}
          <button className="btn alt sm" onClick={() => setMode('edit')}>Sunting</button>
          {m.status === 'active' && <button className="btn alt sm" onClick={() => setMode('points')}>Laras mata</button>}
          {role && !self && (m.status === 'active' || role !== 'member') && <button className="btn alt sm" onClick={() => setMode('role')}>Tukar peranan</button>}
          {m.status === 'active' && <Confirm className="btn danger sm" label="Gantung" title="Gantung keahlian?" text="Ahli tidak lagi boleh menyertai program atau menebus ganjaran sehingga diaktifkan semula." yes="Gantung" action={() => updateDoc(ref, { status: 'suspended' })} done="Keahlian digantung." />}
          <Confirm className="btn danger sm" label="Padam" title="Padam rekod ahli?" text="Profil dan baki mata akan hilang dan tidak boleh dikembalikan. Akaun log masuk perlu dipadam berasingan di Firebase Console." yes="Padam" action={async () => { await deleteDoc(doc(db, 'leaderboard', m.id)); await deleteDoc(ref); onClose() }} done="Rekod dipadam." />
        </div>
      </>}
      {mode === 'edit' && <form className="form" onSubmit={saveEdit}><ProfileFields value={m} /><div className="row"><button className="btn" disabled={busy}>Simpan</button><button type="button" className="btn alt" onClick={() => setMode('view')}>Kembali</button></div></form>}
      {mode === 'role' && <RoleForm m={m} role={role} onBack={() => setMode('view')} />}
      {mode === 'points' && <form className="form" onSubmit={savePoints}>
        <Field label="Jumlah mata" hint={`Guna nombor negatif untuk menolak. Baki sekarang ${m.points}.`}><input name="amount" type="number" required step="1" min={-m.points} max="10000" /></Field>
        <Field label="Sebab" hint="Dipaparkan kepada ahli."><input name="note" required minLength={3} maxLength={200} /></Field>
        <div className="row"><button className="btn" disabled={busy}>Simpan</button><button type="button" className="btn alt" onClick={() => setMode('view')}>Kembali</button></div></form>}
      {mode === 'reject' && <form className="form" onSubmit={reject}>
        <Field label="Sebab penolakan" hint="Pemohon boleh membetulkan maklumat dan memohon semula."><input name="reason" required minLength={3} maxLength={200} /></Field>
        <div className="row"><button className="btn danger" disabled={busy}>Tolak permohonan</button><button type="button" className="btn alt" onClick={() => setMode('view')}>Kembali</button></div></form>}
    </Modal>
  )
}

function RoleForm({ m, role, onBack }) {
  const request = useOne(`adminRequests/${m.id}`)
  const [next, setNext] = useState(role)
  const [run, busy] = useAction()
  // Peraturan Firestore menolak peranan bagi pemohon admin yang belum mengesahkan emel.
  const unverified = request && !request.emailVerified && next !== 'member'
  const save = (e) => {
    e.preventDefault()
    run(() => setRole(m, next, request), `${m.name} kini ${ROLES[next][0]}.`).then((ok) => ok && onBack())
  }
  return (
    <form className="form" onSubmit={save}>
      <Field label="Peranan" hint={ROLES[next][1]}><select value={next} onChange={(e) => setNext(e.target.value)}>{Object.entries(ROLES).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}</select></Field>
      {next === 'admin' && role !== 'admin' && <div className="note amber">Pastikan anda mengenali {m.name} dan emel {m.email} memang milik orang ini.</div>}
      {unverified && <div className="note amber">Ahli ini mempunyai permohonan admin tetapi belum mengesahkan emel. Minta mereka mengesahkannya dahulu.</div>}
      <div className="row"><button className="btn" disabled={busy || request === undefined || next === role || !!unverified}>Simpan peranan</button><button type="button" className="btn alt" onClick={onBack}>Kembali</button></div>
    </form>
  )
}
