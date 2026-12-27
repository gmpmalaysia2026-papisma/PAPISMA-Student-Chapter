import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { approveAdmin, byTime, col, removeRole, saveImage, useList } from '../lib/data'
import { fShort } from '../lib/format'
import { saveSite, useSite } from '../lib/site'
import { useSession } from '../lib/session'
import { Confirm, Field, Loaded, Modal, Spin, useAction } from '../components/ui'

const TEXT = [
  ['email', 'Emel rasmi', 'email'], ['instagram', 'Pautan Instagram', 'url'], ['facebook', 'Pautan Facebook', 'url'], ['telegram', 'Pautan Telegram', 'url'], ['tiktok', 'Pautan TikTok', 'url'],
  ['signName', 'Nama penandatangan sijil'], ['signTitle', 'Jawatan penandatangan'],
]
const LISTS = [['campuses', 'Senarai kampus'], ['courses', 'Senarai jurusan'], ['categories', 'Kategori program']]

export default function Settings() {
  const site = useSite()
  const { settings } = site
  const nav = useNavigate()
  const [run, busy] = useAction()
  if (settings === undefined) return <Spin />
  const save = (e) => {
    e.preventDefault()
    const f = e.target
    run(async () => {
      const [sign, logo] = [f.sign.files[0], f.logo.files[0]]
      if (sign) await saveImage('signature', sign)
      if (logo) await saveImage('logo', logo, 'image/png')
      await saveSite({
        ...Object.fromEntries(TEXT.map(([k]) => [k, f[k].value.trim()])),
        ...Object.fromEntries(LISTS.map(([k]) => [k, [...new Set(f[k].value.split('\n').map((x) => x.trim()).filter(Boolean))]])),
        ...(sign ? { hasSign: true } : {}), ...(logo ? { hasLogo: true, logoAt: Date.now() } : {}),
      })
      f.sign.value = ''
      f.logo.value = ''
    }, 'Tetapan disimpan.')
  }
  return (
    <div className="stack lg">
      <h1>Tetapan</h1>
      <section className="card stack"><h2>Sunting laman</h2>
        <p>Tukar tajuk, teks pengenalan dan notis terus pada halaman, atau sembunyikan seksyen laman utama.</p>
        <div><button className="btn" onClick={() => { site.setEditing(true); nav('/') }}>Buka mod sunting</button></div>
      </section>
      <AdminRequests />
      <Roles />
      <section className="card stack"><h2>Logo, pautan, borang & sijil</h2>
        <form className="form" onSubmit={save}>
          <Field label="Logo" hint="PNG dengan latar lutsinar paling sesuai. Digunakan pada laman, kad ahli dan sijil."><input name="logo" type="file" accept="image/*" /></Field>
          {settings?.hasLogo && <div><button type="button" className="link" disabled={busy} onClick={() => run(() => saveSite({ hasLogo: false }), 'Logo asal digunakan.')}>Guna logo asal</button></div>}
          {TEXT.map(([k, l, t]) => <Field key={k} label={l}><input name={k} type={t || 'text'} maxLength={300} defaultValue={settings?.[k]} /></Field>)}
          <Field label="Imej tandatangan" hint={`Tandatangan atas latar putih. ${settings?.hasSign ? 'Sudah dimuat naik; pilih fail untuk menggantikannya.' : ''}`}><input name="sign" type="file" accept="image/*" /></Field>
          {LISTS.map(([k, l]) => <Field key={k} label={l} hint="Satu pilihan setiap baris."><textarea name={k} rows={6} defaultValue={site[k].join('\n')} /></Field>)}
          <button className="btn" disabled={busy}>Simpan</button>
        </form>
      </section>
    </div>
  )
}

function AdminRequests() {
  const all = useList(() => col('adminRequests'))
  const roles = useList(() => col('admins'))
  const [open, setOpen] = useState(null)
  const [run, busy] = useAction()
  const list = { ...all, data: all.data && roles.data && all.data.filter((r) => r.status === 'pending' && !roles.data.some((x) => x.id === r.id)).sort(byTime('createdAt')) }
  const r = list.data?.find((x) => x.id === open?.id)
  const submit = (e) => {
    e.preventDefault()
    const f = e.target
    const no = open.reject
    run(() => (no ? updateDoc(doc(db, 'adminRequests', r.id), { status: 'rejected', rejectReason: f.reason.value.trim(), reviewedAt: serverTimestamp() }) : approveAdmin(r, f.role.value)),
      no ? 'Permohonan ditolak.' : 'Akses diberikan.').then((ok) => ok && setOpen(null))
  }
  return (
    <section className="card stack"><h2>Permohonan admin</h2>
      <Loaded list={list} empty="Tiada permohonan menunggu.">{(d) => <div className="list">{d.map((x) => (
        <div key={x.id} className="row between"><div><h3>{x.name}</h3><p className="small muted">{x.position}, {fShort(x.createdAt)}</p></div><button className="btn sm" onClick={() => setOpen({ id: x.id })}>Semak</button></div>
      ))}</div>}</Loaded>
      {r && <Modal title={r.name} onClose={() => setOpen(null)}>
        <dl className="facts">{[['Jawatan', r.position], ['Emel', r.email], ['Telefon', r.phone], ['Tugas', r.reason]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className={`note ${r.emailVerified ? '' : 'amber'}`}>{r.emailVerified ? 'Emel telah disahkan. Pastikan anda mengenali pemohon ini.' : 'Emel belum disahkan. Permohonan boleh diluluskan selepas pemohon mengesahkannya.'}</div>
        <form className="form" onSubmit={submit}>
          {open.reject ? <Field label="Sebab penolakan"><input name="reason" required minLength={3} maxLength={200} /></Field>
            : <Field label="Beri akses sebagai" hint="Admin mendapat akses penuh, termasuk data peribadi ahli dan teks laman. AJK mengurus program, ganjaran dan hebahan sahaja."><select name="role"><option value="ajk">AJK</option><option value="admin">Admin</option></select></Field>}
          <div className="row"><button className={`btn ${open.reject ? 'danger' : ''}`} disabled={busy || (!open.reject && !r.emailVerified)}>{open.reject ? 'Tolak permohonan' : 'Luluskan'}</button>
            <button type="button" className="btn alt" onClick={() => setOpen({ id: r.id, reject: !open.reject })}>{open.reject ? 'Kembali' : 'Tolak'}</button></div>
        </form>
      </Modal>}
    </section>
  )
}

function Roles() {
  const { user } = useSession()
  const roles = useList(() => col('admins'))
  const members = useList(() => col('members'))
  const [email, setEmail] = useState('')
  const [run, busy] = useAction()
  const info = (r) => members.data?.find((m) => m.id === r.id) ?? r
  const add = (e) => {
    e.preventDefault()
    const role = e.target.role.value
    run(async () => {
      const m = members.data?.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
      if (!m) throw new Error('Tiada ahli dengan emel itu. Minta mereka membuat pendaftaran admin.')
      if (m.id === user.uid) throw new Error('Anda tidak boleh menukar peranan sendiri.')
      await setDoc(doc(db, 'admins', m.id), { role, name: m.name, email: m.email })
      setEmail('')
    }, 'Peranan diberikan.')
  }
  return (
    <section className="card stack"><h2>Peranan</h2>
      <p className="small muted">Admin boleh menyunting laman, melihat data peribadi ahli, meluluskan pendaftaran dan melaras mata. AJK mengurus program, kehadiran, ganjaran dan hebahan sahaja.</p>
      <Loaded list={roles} empty="Tiada peranan.">{(d) => <div className="list">{d.map((r) => (
        <div key={r.id} className="row between"><div><h3>{info(r).name ?? 'Akaun tanpa nama'}</h3><p className="small muted">{info(r).email ?? r.id}</p></div>
          <div className="row"><span className="tag">{r.role === 'admin' ? 'Admin' : 'AJK'}</span>{r.id !== user.uid && <Confirm className="btn danger sm" label="Buang" title="Buang peranan?" text="Akses pengurusan akan ditarik balik serta-merta." yes="Buang" action={() => removeRole(r.id)} done="Peranan dibuang." />}</div></div>
      ))}</div>}</Loaded>
      <form className="cols" style={{ alignItems: 'end' }} onSubmit={add}>
        <Field label="Emel ahli sedia ada"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Peranan"><select name="role"><option value="ajk">AJK</option><option value="admin">Admin</option></select></Field>
        <button className="btn" disabled={busy}>Beri peranan</button>
      </form>
    </section>
  )
}
