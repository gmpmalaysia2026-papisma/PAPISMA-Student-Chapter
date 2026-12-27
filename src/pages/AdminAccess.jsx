import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { sendEmailVerification, signOut } from 'firebase/auth'
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { useOne } from '../lib/data'
import { disablePush } from '../lib/push'
import { useSession } from '../lib/session'
import { Field, Spin, useAction } from '../components/ui'
import PushToggle from '../components/PushToggle'

/** Medan khusus permohonan admin/AJK. */
export const AdminFields = ({ value = {} }) => (
  <>
    <Field label="Nama penuh"><input name="name" required minLength={3} maxLength={120} autoComplete="name" defaultValue={value.name} /></Field>
    <div className="cols">
      <Field label="No. telefon"><input name="phone" type="tel" required pattern="\+?[0-9 \-]{8,19}" title="Contoh: 012-345 6789" placeholder="012-345 6789" autoComplete="tel" defaultValue={value.phone} /></Field>
      <Field label="Jawatan dalam persatuan"><input name="position" required minLength={2} maxLength={100} placeholder="Contoh: Setiausaha" defaultValue={value.position} /></Field>
    </div>
    <Field label="Tugas yang akan diuruskan"><textarea name="reason" required minLength={5} maxLength={500} rows={3} placeholder="Contoh: mengemas kini program dan pengumuman" defaultValue={value.reason} /></Field>
  </>
)
const read = (f) => Object.fromEntries(['name', 'phone', 'position', 'reason'].map((k) => [k, f[k].value.trim()]))

export const sendAdminRequest = (user, form) => setDoc(doc(db, 'adminRequests', user.uid), {
  ...read(form), email: user.email, emailVerified: user.emailVerified, status: 'pending', createdAt: serverTimestamp(),
})

/** Keadaan permohonan admin. Memulangkan null jika tiada permohonan. */
export function AdminStatus() {
  const { user, staff, admin } = useSession()
  const req = useOne(`adminRequests/${user.uid}`)
  const [verified, setVerified] = useState(user.emailVerified)
  const [run, busy] = useAction()
  const sync = req?.status === 'pending' && verified && !req.emailVerified
  useEffect(() => {
    if (!sync) return
    user.getIdToken(true).then(() => updateDoc(doc(db, 'adminRequests', user.uid), { emailVerified: true })).catch((e) => console.error('Status emel gagal dikemas kini', e))
  }, [sync, user])
  if (staff) return <div className="note row between"><span>Anda mempunyai akses <strong>{admin ? 'admin' : 'AJK'}</strong>.</span><Link className="btn sm" to="/urus">Buka panel pengurusan</Link></div>
  if (!req) return null
  if (req.status === 'approved') return <div className="note">Akses pengurusan anda sudah tamat. Hubungi admin jika ini satu kesilapan.</div>
  if (req.status === 'rejected') {
    return (
      <section className="card stack"><h2>Permohonan admin</h2>
        <div className="note red">{req.rejectReason || 'Permohonan tidak diluluskan.'} Betulkan maklumat di bawah untuk memohon semula.</div>
        <form className="form" onSubmit={(e) => { e.preventDefault(); const d = read(e.target); run(() => updateDoc(doc(db, 'adminRequests', user.uid), { ...d, status: 'pending' }), 'Permohonan dihantar semula.') }}>
          <AdminFields value={req} /><button className="btn" disabled={busy}>Mohon semula</button></form>
      </section>
    )
  }
  return (
    <div className="note amber stack sm">
      <span><strong>Permohonan admin menunggu kelulusan.</strong> Admin sedia ada akan menyemaknya.</span>
      {!verified && <>
        <span>Sahkan emel {user.email} dahulu. Permohonan hanya boleh diluluskan selepas emel disahkan.</span>
        <span className="row"><button className="btn sm" disabled={busy} onClick={() => run(async () => {
          await user.reload()
          if (!auth.currentUser.emailVerified) throw new Error('Emel belum disahkan. Buka pautan dalam emel anda dahulu.')
          setVerified(true)
        }, 'Emel telah disahkan.')}>Saya sudah sahkan</button>
        <button className="btn alt sm" disabled={busy} onClick={() => run(() => sendEmailVerification(user), 'Pautan pengesahan dihantar.')}>Hantar semula pautan</button></span>
      </>}
    </div>
  )
}

/** Akaun untuk admin/AJK yang tidak berdaftar sebagai ahli. */
export default function AdminAccount() {
  const { user, staff } = useSession()
  const req = useOne(`adminRequests/${user.uid}`)
  const [run, busy] = useAction()
  if (req === undefined) return <Spin />
  if (!req && !staff) return <Navigate to="/daftar" replace />
  return (
    <div className="narrow stack">
      <h1>Akaun pengurusan</h1>
      <AdminStatus />
      {staff && <PushToggle />}
      <section className="card stack"><h2>Maklumat</h2>
        <dl className="facts">{[['Nama', req?.name], ['Emel', user.email], ['Telefon', req?.phone], ['Jawatan', req?.position]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="small muted">Akaun ini bukan keahlian. Untuk menyertai program dan mengumpul mata, daftar juga sebagai ahli dengan emel yang sama.</p>
        <div className="row"><Link className="btn alt" to="/daftar">Daftar juga sebagai ahli</Link>
          <button className="btn danger" disabled={busy} onClick={() => run(async () => { await disablePush(); await signOut(auth) })}>Log keluar</button></div>
      </section>
    </div>
  )
}
