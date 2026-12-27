import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { doc, query, serverTimestamp, updateDoc, where, writeBatch } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { byTime, checkIn, col, newId, notify, removeImage, saveImage, useList, useOne } from '../lib/data'
import { useSite } from '../lib/site'
import { download, eventWhen, fromInput, fShort, toCsv, toInput } from '../lib/format'
import { Confirm, Empty, Field, Loaded, Modal, Spin, useAction, useToast } from '../components/ui'
import QR from '../components/QR'

const Scanner = lazy(() => import('../components/Scanner'))
const LABEL = { draft: ['Draf', 'amber'], published: ['Diterbitkan', 'green'], cancelled: ['Dibatalkan', 'red'] }
const randomCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => 'ABCDEFGHJKMNPQRSTVWXYZ23456789'[b % 30]).join('')

export function AdminEvents() {
  const all = useList(() => col('events'))
  const [edit, setEdit] = useState(false)
  const nav = useNavigate()
  const list = { ...all, data: all.data && [...all.data].sort(byTime('startAt', -1)) }
  return (
    <div className="stack">
      <div className="row between"><h1>Program</h1><button className="btn sm" onClick={() => setEdit(true)}>Tambah program</button></div>
      <Loaded list={list} empty="Belum ada program. Tambah program pertama anda.">{(d) => (
        <div className="tablewrap"><table><thead><tr><th>Program</th><th>Tarikh</th><th>Peserta</th><th>Status</th></tr></thead><tbody>{d.map((e) => (
          <tr key={e.id}><td><Link to={`/urus/program/${e.id}`}><strong>{e.title}</strong></Link></td><td>{fShort(e.startAt)}</td><td className="num">{e.registeredCount}{e.capacity ? `/${e.capacity}` : ''}</td><td><span className={`tag ${LABEL[e.status][1]}`}>{LABEL[e.status][0]}</span></td></tr>
        ))}</tbody></table></div>
      )}</Loaded>
      {edit && <EventForm onClose={() => setEdit(false)} onSaved={(id) => nav(`/urus/program/${id}`)} />}
    </div>
  )
}

function EventForm({ ev, onClose, onSaved }) {
  const { categories } = useSite()
  const [run, busy] = useAction()
  const [cert, setCert] = useState(ev?.certEnabled ?? true)
  const [start, setStart] = useState(toInput(ev?.startAt))
  const submit = (e) => {
    e.preventDefault()
    const f = e.target
    const v = (n) => f[n].value.trim()
    run(async () => {
      const startAt = fromInput(v('startAt'))
      const endAt = fromInput(v('endAt'))
      const regCloseAt = v('regCloseAt') ? fromInput(v('regCloseAt')) : startAt
      if (endAt <= startAt) throw new Error('Masa tamat mesti selepas masa mula.')
      if (regCloseAt > endAt) throw new Error('Pendaftaran mesti ditutup sebelum program tamat.')
      const id = ev?.id ?? newId('events')
      const file = f.poster.files[0]
      if (file) await saveImage(`event_${id}`, file)
      else if (f.removePoster?.checked) await removeImage(`event_${id}`)
      const status = v('status')
      const data = {
        title: v('title'), summary: v('summary'), category: v('category'), venue: v('venue'), link: v('link'), fee: v('fee'),
        startAt, endAt, regCloseAt, capacity: Number(v('capacity') || 0), points: Number(v('points')), status,
        certEnabled: cert, certText: cert ? v('certText') : '', hasPoster: !!file || (!!ev?.hasPoster && !f.removePoster?.checked),
        certStatus: cert ? 'pending' : 'none', updatedAt: serverTimestamp(),
      }
      const b = writeBatch(db)
      if (ev) b.update(doc(db, 'events', id), data)
      else {
        b.set(doc(db, 'events', id), { ...data, registeredCount: 0, createdAt: serverTimestamp(), createdBy: auth.currentUser.uid })
        b.set(doc(db, 'eventSecrets', id), { code: randomCode() })
      }
      await b.commit()
      if (f.push.checked && status === 'published') {
        await notify({ title: ev ? `Kemas kini: ${data.title}` : `Program baharu: ${data.title}`, body: `${fShort(startAt)}, ${data.venue}`, url: `#/program/${id}` })
      }
      onSaved?.(id)
    }, 'Program disimpan.').then((ok) => ok && onClose())
  }
  return (
    <Modal title={ev ? 'Sunting program' : 'Program baharu'} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <Field label="Nama program"><input name="title" required maxLength={140} defaultValue={ev?.title} /></Field>
        <Field label="Keterangan"><textarea name="summary" required maxLength={5000} rows={5} defaultValue={ev?.summary} /></Field>
        <div className="cols">
          <Field label="Kategori"><select name="category" defaultValue={ev?.category}>{categories.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Tempat"><input name="venue" required maxLength={140} defaultValue={ev?.venue} /></Field>
          <Field label="Mula"><input name="startAt" type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} /></Field>
          <Field label="Tamat"><input name="endAt" type="datetime-local" required min={start} defaultValue={toInput(ev?.endAt)} /></Field>
          <Field label="Pendaftaran ditutup" hint="Kosongkan untuk tutup semasa program bermula."><input name="regCloseAt" type="datetime-local" defaultValue={toInput(ev?.regCloseAt)} /></Field>
          <Field label="Had peserta" hint="0 bermaksud tiada had."><input name="capacity" type="number" min="0" max="10000" defaultValue={ev?.capacity ?? 0} /></Field>
          <Field label="Mata kehadiran"><input name="points" type="number" required min="0" max="1000" defaultValue={ev?.points ?? 10} /></Field>
          <Field label="Yuran" hint="Contoh: RM10. Kosongkan jika percuma."><input name="fee" maxLength={60} defaultValue={ev?.fee} /></Field>
        </div>
        <Field label="Pautan" hint="Kumpulan WhatsApp, Google Meet atau peta."><input name="link" type="url" placeholder="https://" defaultValue={ev?.link} /></Field>
        <Field label="Poster" hint="Imej dimampatkan secara automatik."><input name="poster" type="file" accept="image/*" /></Field>
        {ev?.hasPoster && <label className="check"><input type="checkbox" name="removePoster" />Buang poster sedia ada</label>}
        <label className="check"><input type="checkbox" checked={cert} onChange={(e) => setCert(e.target.checked)} />Keluarkan e-sijil automatik kepada peserta yang hadir</label>
        {cert && <Field label="Ayat sijil" hint="Contoh: telah menjayakan program sebagai sukarelawan"><input name="certText" maxLength={160} defaultValue={ev?.certText} placeholder="telah menyertai dan menghadiri program" /></Field>}
        <Field label="Status"><select name="status" defaultValue={ev?.status ?? 'published'}><option value="published">Terbitkan</option><option value="draft">Simpan sebagai draf</option>{ev && <option value="cancelled">Batalkan program</option>}</select></Field>
        <label className="check"><input type="checkbox" name="push" defaultChecked={!ev} />Hantar notifikasi kepada semua ahli apabila diterbitkan</label>
        <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
      </form>
    </Modal>
  )
}

export function EventDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const ev = useOne(`events/${id}`)
  const secret = useOne(`eventSecrets/${id}`)
  const regs = useList(() => query(col('registrations'), where('eventId', '==', id)), [id])
  const fb = useList(() => query(col('feedback'), where('eventId', '==', id)), [id])
  const [modal, setModal] = useState(null)
  const [last, setLast] = useState('')
  const [run, busy] = useAction()
  const toast = useToast()
  if (ev === undefined) return <Spin />
  if (!ev) return <Empty>Program tidak ditemui.</Empty>
  const attended = regs.data?.filter((r) => r.status === 'attended').length ?? 0
  const list = { ...regs, data: regs.data && [...regs.data].sort((a, b) => a.name.localeCompare(b.name)) }
  const url = `${location.origin}${location.pathname}#/hadir/${id}?k=${secret?.code}`
  const avg = fb.data?.length ? (fb.data.reduce((n, f) => n + f.rating, 0) / fb.data.length).toFixed(1) : null

  const onScan = (text) => {
    const uid = /^PSC:([\w-]+)$/.exec(text)?.[1]
    if (!uid) { toast('Ini bukan kad ahli PSC.', true); return }
    run(async () => { const r = await checkIn(id, uid); setLast(r.name); return r }, (r) => `${r.name} hadir, +${r.points} mata`)
  }
  const exportCsv = () => download(`peserta-${ev.title.replace(/[^\w]+/g, '-')}.csv`, toCsv([
    ['No. ahli', 'Nama', 'Kampus', 'Status', 'Masa hadir'],
    ...list.data.map((r) => [r.memberNo, r.name, r.campus, r.status === 'attended' ? 'Hadir' : 'Berdaftar', r.attendedAt ? toInput(r.attendedAt).replace('T', ' ') : '']),
  ]), 'text/csv')

  return (
    <div className="stack">
      <Link to="/urus/program">Semua program</Link>
      <div className="row between"><h1>{ev.title}</h1><span className={`tag ${LABEL[ev.status][1]}`}>{LABEL[ev.status][0]}</span></div>
      <p className="muted">{eventWhen(ev)}, {ev.venue}</p>
      <div className="row">
        <button className="btn sm" onClick={() => setModal('scan')}>Imbas kad ahli</button>
        <button className="btn alt sm" disabled={!secret} onClick={() => setModal('qr')}>Papar QR kehadiran</button>
        <button className="btn alt sm" onClick={() => setModal('edit')}>Sunting</button>
        <Link className="btn alt sm" to={`/program/${id}`}>Lihat halaman</Link>
        {regs.data?.length === 0 && <Confirm className="btn danger sm" label="Padam" title="Padam program?" text="Program ini belum mempunyai peserta dan akan dipadam sepenuhnya." yes="Padam" done="Program dipadam."
          action={async () => {
            if (ev.hasPoster) await removeImage(`event_${id}`)
            const b = writeBatch(db); b.delete(doc(db, 'events', id)); b.delete(doc(db, 'eventSecrets', id)); await b.commit(); nav('/urus/program')
          }} />}
      </div>
      <div className="stats">
        <div className="card"><strong className="num">{regs.data?.length ?? '…'}</strong><span className="small muted">Berdaftar</span></div>
        <div className="card"><strong className="num">{attended}</strong><span className="small muted">Hadir</span></div>
        <div className="card"><strong className="num">{avg ?? '-'}</strong><span className="small muted">Penilaian daripada 5</span></div>
      </div>
      <div className="row between"><h2>Peserta</h2><button className="btn alt sm" disabled={!list.data?.length} onClick={exportCsv}>Muat turun CSV</button></div>
      <Loaded list={list} empty="Belum ada peserta.">{(d) => (
        <div className="tablewrap"><table><thead><tr><th>Nama</th><th>Kampus</th><th>Kehadiran</th></tr></thead><tbody>{d.map((r) => (
          <tr key={r.id}><td><strong>{r.name}</strong><div className="small muted num">{r.memberNo}</div></td><td>{r.campus}</td>
            <td>{r.status === 'attended' ? <span className="tag green">Hadir {r.attendedAt && fShort(r.attendedAt)}</span> : <button className="btn alt sm" disabled={busy} onClick={() => run(() => checkIn(id, r.uid), `${r.name} ditandai hadir.`)}>Tanda hadir</button>}</td></tr>
        ))}</tbody></table></div>
      )}</Loaded>
      {fb.data?.some((f) => f.comment) && <><h2>Maklum balas</h2><div className="card list">{fb.data.filter((f) => f.comment).map((f) => <div key={f.id}><strong>{f.rating}/5</strong><p className="pre">{f.comment}</p></div>)}</div></>}

      {modal === 'edit' && <EventForm ev={ev} onClose={() => setModal(null)} />}
      {modal === 'scan' && <Modal title="Imbas kad ahli" onClose={() => setModal(null)}><Suspense fallback={<Spin />}><Scanner onCode={onScan} /></Suspense><p className="muted">{last ? `Terakhir: ${last}` : 'Halakan kamera ke kod QR pada kad ahli digital.'}</p></Modal>}
      {modal === 'qr' && <Modal title="QR kehadiran" onClose={() => setModal(null)}>
        <div className="qrbig"><QR value={url} alt="Kod QR kehadiran program" /></div>
        <p style={{ textAlign: 'center' }}>Kod manual: <strong style={{ fontSize: '1.5rem', letterSpacing: '.12em' }}>{secret.code}</strong></p>
        <p className="small muted">Paparkan di lokasi sahaja. Kod berfungsi dari 1 jam sebelum program hingga 3 jam selepas tamat, untuk peserta berdaftar.</p>
        <button className="btn alt" disabled={busy} onClick={() => run(() => updateDoc(doc(db, 'eventSecrets', id), { code: randomCode() }), 'Kod baharu dijana. Kod lama tidak lagi sah.')}>Tukar kod</button>
      </Modal>}
    </div>
  )
}
