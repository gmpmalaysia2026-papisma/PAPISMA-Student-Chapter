import { useState } from 'react'
import { Link, Navigate, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { useOne } from '../lib/data'
import { useSession } from '../lib/session'
import { site } from '../config'
import { AdminFields, AdminStatus, sendAdminRequest } from './AdminAccess'
import { T } from '../components/Editable'
import { Field, Spin, useAction } from '../components/ui'
import ProfileFields, { readProfile } from '../components/ProfileFields'

export function Login() {
  const { user } = useSession()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [run, busy] = useAction()
  const next = params.get('next')?.startsWith('/') ? params.get('next') : '/akaun'
  if (user) return <Navigate to={next} replace />
  const submit = (e) => {
    e.preventDefault()
    run(() => signInWithEmailAndPassword(auth, email.trim(), e.target.password.value))
  }
  return (
    <div className="card narrow stack" style={{ maxWidth: 440 }}>
      <h1>Log masuk</h1>
      <form className="form" onSubmit={submit}>
        <Field label="Emel"><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Kata laluan"><input name="password" type="password" required autoComplete="current-password" /></Field>
        <button className="btn wide" disabled={busy}>{busy ? 'Sebentar…' : 'Log masuk'}</button>
      </form>
      <button className="link" disabled={!email || busy} onClick={() => run(() => sendPasswordResetEmail(auth, email.trim()), 'Jika emel berdaftar, pautan tetapan semula telah dihantar.')}>
        {email ? 'Lupa kata laluan? Hantar pautan ke emel ini' : 'Lupa kata laluan? Isi emel dahulu'}
      </button>
      <p>Belum ada akaun? <Link to="/daftar">Daftar sebagai ahli</Link> atau <Link to="/daftar/admin">mohon akses admin</Link></p>
    </div>
  )
}

async function account(user, form) {
  if (user) return user
  const u = (await createUserWithEmailAndPassword(auth, form.email.value.trim(), form.password.value)).user
  await sendEmailVerification(u).catch((err) => console.warn('Emel pengesahan gagal dihantar', err))
  return u
}
const RegisterTabs = () => (
  <nav className="subnav" aria-label="Jenis pendaftaran"><NavLink to="/daftar" end>Ahli</NavLink><NavLink to="/daftar/admin">Admin / AJK</NavLink></nav>
)
const Credentials = ({ user, hint }) => (user ? <div className="note">Anda log masuk sebagai {user.email}. Lengkapkan maklumat di bawah.</div> : (
  <div className="cols">
    <Field label="Emel" hint={hint}><input name="email" type="email" required autoComplete="email" /></Field>
    <Field label="Kata laluan" hint="Sekurang-kurangnya 8 aksara."><input name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
  </div>
))

export function RegisterAdmin() {
  const { user, staff, loading } = useSession()
  const req = useOne(user ? `adminRequests/${user.uid}` : null)
  const nav = useNavigate()
  const [run, busy] = useAction()
  if ((loading || (user && req === undefined)) && !busy) return <Spin />
  if ((staff || req) && !busy) return <div className="narrow stack"><h1>Pendaftaran admin</h1><AdminStatus /></div>
  const submit = (e) => {
    e.preventDefault()
    const form = e.target
    run(async () => { await sendAdminRequest(await account(user, form), form); nav('/akaun') }, 'Permohonan admin dihantar.')
  }
  return (
    <div className="card narrow stack">
      <RegisterTabs />
      <div className="stack sm"><h1>Pendaftaran admin</h1>
        <p className="muted">Untuk pemegang jawatan yang menguruskan laman ini. Akses dibuka hanya selepas admin sedia ada meluluskan permohonan.</p></div>
      <form className="form" onSubmit={submit}>
        <Credentials user={user} hint="Emel ini perlu disahkan sebelum diluluskan." />
        <AdminFields />
        <label className="check"><input type="checkbox" required />
          <span>Saya akan menjaga kerahsiaan maklumat ahli dan bersetuju dengan <Link to="/privasi" target="_blank">notis privasi</Link>.</span></label>
        <button className="btn wide" disabled={busy}>{busy ? 'Menghantar…' : 'Hantar permohonan admin'}</button>
      </form>
      {!user && <p>Sudah ada akaun ahli? <Link to="/masuk?next=/daftar/admin">Log masuk</Link> dahulu, kemudian mohon dengan akaun yang sama.</p>}
    </div>
  )
}

export function Register() {
  const { user, member, loading } = useSession()
  const nav = useNavigate()
  const [run, busy] = useAction()
  if (loading && !busy) return <Spin />
  if (member && !busy) return <Navigate to="/akaun" replace />
  const submit = (e) => {
    e.preventDefault()
    const form = e.target
    run(async () => {
      const u = await account(user, form)
      await setDoc(doc(db, 'members', u.uid), {
        ...readProfile(form), email: u.email, status: 'pending', points: 0, earned: 0,
        consentAt: serverTimestamp(), createdAt: serverTimestamp(),
      })
      nav('/akaun')
    }, 'Permohonan dihantar. Kami akan maklumkan selepas diluluskan.')
  }
  return (
    <div className="card narrow stack">
      <RegisterTabs />
      <div className="stack sm"><h1>Pendaftaran ahli</h1>
        <p className="muted"><T k="registerText" multi>Selepas AJK meluluskan permohonan, anda menerima nombor ahli, kad digital dan boleh menyertai program.</T></p></div>
      <form className="form" onSubmit={submit}>
        <Credentials user={user} hint="E-sijil dihantar ke sini." />
        <ProfileFields />
        <label className="check"><input type="checkbox" required />
          <span>Saya bersetuju maklumat ini digunakan oleh {site.name} untuk urusan keahlian dan program, seperti dalam <Link to="/privasi" target="_blank">notis privasi</Link>.</span></label>
        <button className="btn wide" disabled={busy}>{busy ? 'Menghantar…' : 'Hantar permohonan'}</button>
      </form>
      {!user && <p>Sudah mendaftar? <Link to="/masuk">Log masuk</Link></p>}
    </div>
  )
}
