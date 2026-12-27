import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sendEmailVerification, signOut } from 'firebase/auth'
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { byTime, ensureCertificates, mine, publicEvents, useList } from '../lib/data'
import { MEMBER_STATUS } from '../lib/constants'
import { fDate, fShort, toDate } from '../lib/format'
import { disablePush, syncPush } from '../lib/push'
import { useSession } from '../lib/session'
import { Empty, Modal, Spin, Tag, useAction } from '../components/ui'
import ProfileFields, { readProfile } from '../components/ProfileFields'
import PushToggle from '../components/PushToggle'
import { Logo } from '../components/Editable'
import AdminAccount, { AdminStatus } from './AdminAccess'
import QR from '../components/QR'

export default function Account() {
  return useSession().member ? <MemberAccount /> : <AdminAccount />
}

function MemberAccount() {
  const { user, member, active } = useSession()
  const regs = useList(() => mine('registrations', user.uid), [user.uid])
  const certs = useList(() => mine('certificates', user.uid), [user.uid])
  const events = useList(publicEvents)
  const [edit, setEdit] = useState(false)
  const [big, setBig] = useState(false)
  const [run, busy] = useAction()

  useEffect(() => { syncPush() }, [])
  useEffect(() => {
    if (regs.data && certs.data && events.data) {
      ensureCertificates(user.uid, regs.data, events.data, certs.data).catch((e) => console.error('Sijil gagal dijana', e))
    }
  }, [user.uid, regs.data, certs.data, events.data])

  const joined = (regs.data ?? []).map((r) => ({ ...r, ev: events.data?.find((e) => e.id === r.eventId) })).filter((r) => r.ev)
  const upcoming = joined.filter((r) => toDate(r.ev.endAt) > new Date()).sort((a, b) => toDate(a.ev.startAt) - toDate(b.ev.startAt))
  const past = joined.filter((r) => toDate(r.ev.endAt) <= new Date()).sort((a, b) => toDate(b.ev.startAt) - toDate(a.ev.startAt))
  const card = `PSC:${user.uid}`

  const save = (e) => {
    e.preventDefault()
    const { name, dob, ...rest } = readProfile(e.target)
    const reapply = member.status !== 'active' ? { name, dob, status: 'pending' } : {}
    run(() => updateDoc(doc(db, 'members', user.uid), { ...rest, ...reapply, updatedAt: serverTimestamp() }), 'Maklumat dikemas kini.').then((ok) => ok && setEdit(false))
  }

  return (
    <div className="grid two" style={{ gap: 28 }}>
      <div className="stack">
        <h1>Akaun saya</h1>
        <AdminStatus />
        {active ? (
          <div className="mcard">
            <div className="row between" style={{ flexWrap: 'nowrap' }}><div className="plate"><Logo mark alt="PSC" /></div><span>Kad Ahli</span></div>
            <div className="row between" style={{ flexWrap: 'nowrap', alignItems: 'flex-end' }}>
              <div><b>{member.name}</b><span className="num">{member.memberNo}</span><br /><span>{member.campus}</span></div>
              <button className="qr" onClick={() => setBig(true)} aria-label="Besarkan kod QR ahli"><QR value={card} alt="" /></button>
            </div>
          </div>
        ) : (
          <div className={`note ${member.status === 'pending' ? 'amber' : 'red'}`}>
            <strong>{MEMBER_STATUS[member.status][0]}.</strong>{' '}
            {member.status === 'pending' ? 'AJK sedang menyemak permohonan anda. Anda akan dimaklumkan melalui emel.'
              : member.status === 'rejected' ? `${member.rejectReason || 'Semak semula maklumat anda'}. Kemas kini profil untuk memohon semula.` : 'Hubungi AJK untuk maklumat lanjut.'}
          </div>
        )}
        {!user.emailVerified && <div className="note row between"><span className="small">Emel {user.email} belum disahkan.</span>
          <button className="link" disabled={busy} onClick={() => run(() => sendEmailVerification(user), 'Pautan pengesahan dihantar.')}>Hantar pautan</button></div>}
        <PushToggle />
        <section className="card stack">
          <div className="row between"><h2>Profil</h2><Tag of={MEMBER_STATUS} value={member.status} /></div>
          <dl className="facts">
            {[['Nama', member.name], ['Emel', member.email], ['Telefon', member.phone], ['Tarikh lahir', fDate(member.dob)], ['Negeri asal', member.stateOrigin],
              ['Alamat', member.address], ['Kampus', member.campus], ['Jurusan', member.course], ['Semester', member.semester]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="row">
            <button className="btn alt" onClick={() => setEdit(true)}>Kemas kini</button>
            <button className="btn danger" onClick={() => run(async () => { await disablePush(); await signOut(auth) })}>Log keluar</button>
          </div>
        </section>
      </div>
      <div className="stack lg">
        <Link className="points row between" to="/ganjaran" style={{ textDecoration: 'none' }}><div><strong className="num">{member.points}</strong><div>mata terkumpul</div></div><span>Tebus ganjaran</span></Link>
        <section className="stack">
          <h2>E-sijil</h2>
          {!certs.data ? <Spin /> : certs.data.length ? <div className="card list">{[...certs.data].sort(byTime('eventDate', -1)).map((c) => (
            <div key={c.id} className="row between"><div><h3>{c.eventTitle}</h3><p className="small muted">{fDate(c.eventDate)}</p></div><Link className="btn alt sm" to={`/sijil/${c.id}`}>Lihat</Link></div>
          ))}</div> : <Empty>Sijil muncul di sini secara automatik selepas anda hadir dan program tamat.</Empty>}
        </section>
        <Joined title="Program saya" items={upcoming} empty="Anda belum mendaftar untuk mana-mana program." />
        {past.length > 0 && <Joined title="Program lepas" items={past} />}
      </div>
      {big && <Modal title={member.memberNo} onClose={() => setBig(false)}><div className="qrbig"><QR value={card} alt="Kod QR ahli" /></div><p className="muted" style={{ textAlign: 'center' }}>Tunjukkan kod ini kepada AJK untuk merekod kehadiran.</p></Modal>}
      {edit && <Modal title="Kemas kini profil" onClose={() => setEdit(false)}>
        <form className="form" onSubmit={save}><ProfileFields value={member} lockIdentity={!['pending', 'rejected'].includes(member.status)} /><button className="btn" disabled={busy}>Simpan</button></form>
      </Modal>}
    </div>
  )
}

function Joined({ title, items, empty }) {
  return (
    <section className="stack"><h2>{title}</h2>
      {items.length ? <div className="card list">{items.map((r) => (
        <div key={r.id} className="row between"><div><h3><Link to={`/program/${r.eventId}`}>{r.ev.title}</Link></h3><p className="small muted">{fShort(r.ev.startAt)}, {r.ev.venue}</p></div>
          <span className={`tag ${r.status === 'attended' ? 'green' : r.ev.status === 'cancelled' ? 'red' : ''}`}>{r.status === 'attended' ? 'Hadir' : r.ev.status === 'cancelled' ? 'Dibatalkan' : 'Berdaftar'}</span></div>
      ))}</div> : <Empty>{empty}</Empty>}
    </section>
  )
}
