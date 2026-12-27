import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { byTime, joinEvent, leaveEvent, mine, publicEvents, useList, useOne } from '../lib/data'
import { ManageLink, T } from '../components/Editable'
import { useSite } from '../lib/site'
import { dayKey, download, eventWhen, fDom, fMon, fMonth, fShort, fTime, googleCalUrl, safeUrl, toDate, toIcs } from '../lib/format'
import { useSession } from '../lib/session'
import { Confirm, Empty, EventCard, Loaded, Spin, StoredImage, useAction } from '../components/ui'

export function Events() {
  const { user } = useSession()
  const events = useList(publicEvents)
  const regs = useList(() => mine('registrations', user?.uid), [user?.uid])
  const { categories } = useSite()
  const [cat, setCat] = useState('')
  const [past, setPast] = useState(false)
  const [q, setQ] = useState('')
  const status = Object.fromEntries((regs.data ?? []).map((r) => [r.eventId, r.status]))
  const shown = {
    ...events,
    data: events.data?.filter((e) => (toDate(e.endAt) < new Date()) === past && (!cat || e.category === cat)
      && `${e.title} ${e.venue}`.toLowerCase().includes(q.toLowerCase())).sort(byTime('startAt', past ? -1 : 1)),
  }
  return (
    <div className="stack">
      <h1><T k="programTitle">Program</T></h1>
      <ManageLink to="/urus/program">Urus program</ManageLink>
      <div className="cols">
        <input type="search" placeholder="Cari nama atau tempat" aria-label="Cari program" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Kategori" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Semua kategori</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Masa" value={past ? '1' : ''} onChange={(e) => setPast(!!e.target.value)}><option value="">Akan datang</option><option value="1">Telah berlalu</option></select>
      </div>
      <Loaded list={shown} empty="Tiada program yang sepadan.">
        {(d) => <div className="grid">{d.map((e) => (
          <EventCard key={e.id} ev={e} status={status[e.id] && <span className="tag">{status[e.id] === 'attended' ? 'Hadir' : 'Berdaftar'}</span>} />
        ))}</div>}
      </Loaded>
    </div>
  )
}

export function EventPage() {
  const { id } = useParams()
  const { user, member, active } = useSession()
  const ev = useOne(`events/${id}`)
  const reg = useOne(user ? `registrations/${id}_${user.uid}` : null)
  const [run, busy] = useAction()
  if (ev === undefined || (user && reg === undefined)) return <Spin />
  if (!ev) return <Empty>Program tidak ditemui.</Empty>
  const ended = toDate(ev.endAt) < new Date()
  const closed = toDate(ev.regCloseAt) < new Date()
  const full = ev.capacity > 0 && ev.registeredCount >= ev.capacity
  const link = safeUrl(ev.link)

  let action
  if (reg?.status === 'attended') {
    action = (
      <>
        <div className="note">Kehadiran anda direkodkan dan {ev.points} mata telah ditambah.</div>
        {ev.certEnabled && (ended ? <Link className="btn wide" to={`/sijil/${reg.id}`}>Lihat e-sijil</Link> : <p className="small muted">E-sijil tersedia sebaik sahaja program tamat.</p>)}
        <Feedback ev={ev} uid={user.uid} />
      </>
    )
  } else if (ev.status === 'cancelled') action = <div className="note red">Program ini telah dibatalkan.</div>
  else if (reg) {
    action = (
      <>
        <div className="note">Anda sudah berdaftar. Imbas kod QR di lokasi untuk merekod kehadiran.</div>
        <Link className="btn wide" to={`/hadir/${id}`}>Rekod kehadiran</Link>
        {!ended && <Confirm className="btn danger" label="Batal penyertaan" title="Batal penyertaan?" text="Tempat anda akan diberikan kepada ahli lain." yes="Ya, batalkan" action={() => leaveEvent(ev, user.uid)} done="Penyertaan dibatalkan." />}
      </>
    )
  } else if (closed) action = <div className="note amber">Pendaftaran telah ditutup.</div>
  else if (full) action = <div className="note amber">Tempat sudah penuh.</div>
  else if (!user) action = <Link className="btn wide" to={`/masuk?next=/program/${id}`}>Log masuk untuk menyertai</Link>
  else if (!member) action = <Link className="btn wide" to="/daftar">Lengkapkan pendaftaran ahli</Link>
  else if (!active) action = <div className="note amber">Anda boleh menyertai program selepas keahlian diluluskan.</div>
  else action = <button className="btn wide" disabled={busy} onClick={() => run(() => joinEvent(ev, member), 'Penyertaan berjaya. Jumpa di sana!')}>{busy ? 'Mendaftar…' : 'Sertai program'}</button>

  return (
    <div className="grid two" style={{ gap: 28 }}>
      <div className="stack">
        {ev.hasPoster && <StoredImage id={`event_${id}`} alt={`Poster ${ev.title}`} className="bigposter" />}
        <div className="stack sm"><div><span className="tag green">{ev.category}</span></div><h1>{ev.title}</h1><ManageLink to={`/urus/program/${id}`}>Sunting program ini</ManageLink></div>
        <p className="pre">{ev.summary}</p>
      </div>
      <aside className="card stack">
        <dl className="facts">
          <div><dt>Masa</dt><dd>{eventWhen(ev)}</dd></div>
          <div><dt>Tempat</dt><dd>{ev.venue}</dd></div>
          {ev.fee && <div><dt>Yuran</dt><dd>{ev.fee}</dd></div>}
          <div><dt>Mata ganjaran</dt><dd>{ev.points} mata selepas hadir</dd></div>
          <div><dt>Penyertaan</dt><dd>{ev.registeredCount}{ev.capacity ? ` daripada ${ev.capacity} tempat` : ' orang berdaftar'}</dd></div>
          <div><dt>Pendaftaran ditutup</dt><dd>{fShort(ev.regCloseAt)}</dd></div>
        </dl>
        {link && <a href={link} target="_blank" rel="noreferrer">Pautan berkaitan program</a>}
        {action}
        {!ended && ev.status === 'published' && (
          <div className="row small">
            <a href={googleCalUrl(ev)} target="_blank" rel="noreferrer">Tambah ke Google Calendar</a>
            <button className="link" onClick={() => download('program.ics', toIcs([ev]), 'text/calendar')}>Fail kalendar (.ics)</button>
          </div>
        )}
      </aside>
    </div>
  )
}

function Feedback({ ev, uid }) {
  const key = `papisma-fb-${ev.id}`
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(() => !!localStorage.getItem(key))
  const [run, busy] = useAction()
  if (sent) return <p className="small muted">Terima kasih, maklum balas anda telah diterima.</p>
  const send = (e) => {
    e.preventDefault()
    run(async () => {
      await setDoc(doc(db, 'feedback', `${ev.id}_${uid}`), { eventId: ev.id, uid, rating, comment: comment.trim(), createdAt: serverTimestamp() })
        // Penghantaran kedua ditolak oleh peraturan: anggap sudah dihantar.
        .catch((err) => { if (err.code !== 'permission-denied') throw err })
      localStorage.setItem(key, '1')
      setSent(true)
    })
  }
  return (
    <form className="form" onSubmit={send}>
      <h3>Bagaimana program ini?</h3>
      <div className="stars" role="radiogroup" aria-label="Penilaian">{[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} bintang`} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>★</button>
      ))}</div>
      <textarea aria-label="Komen" placeholder="Apa yang baik, apa yang boleh diperbaiki?" maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn alt" disabled={!rating || busy}>Hantar maklum balas</button>
    </form>
  )
}

export function Calendar() {
  const events = useList(publicEvents)
  const today = dayKey(new Date())
  const [ym, setYm] = useState(today.slice(0, 7))
  const [y, m] = ym.split('-').map(Number)
  const shift = (n) => setYm(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7))
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7 // Isnin dahulu
  const month = useMemo(() => (events.data ?? []).filter((e) => dayKey(e.startAt).slice(0, 7) <= ym && dayKey(e.endAt).slice(0, 7) >= ym).sort(byTime('startAt')), [events.data, ym])
  const upcoming = (events.data ?? []).filter((e) => e.status === 'published' && toDate(e.endAt) > new Date())
  return (
    <div className="stack">
      <div className="row between">
        <h1><T k="calendarTitle">Takwim</T></h1>
        {upcoming.length > 0 && <button className="btn alt sm" onClick={() => download('takwim-papisma-sc.ics', toIcs(upcoming), 'text/calendar')}>Muat turun takwim</button>}
      </div>
      <div className="row between">
        <button className="btn alt sm" onClick={() => shift(-1)} aria-label="Bulan sebelum">‹</button>
        <h2 aria-live="polite">{fMonth(`${ym}-15T00:00:00Z`)}</h2>
        <button className="btn alt sm" onClick={() => shift(1)} aria-label="Bulan berikut">›</button>
      </div>
      {events.data === null ? <Spin /> : (
        <>
          <div className="cal">
            {['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'].map((d) => <div key={d} className="dow">{d}</div>)}
            {Array.from({ length: lead }, (_, i) => <div key={`x${i}`} />)}
            {Array.from({ length: count }, (_, i) => {
              const key = `${ym}-${String(i + 1).padStart(2, '0')}`
              return (
                <div key={key} className={key === today ? 'today' : ''}>
                  <span>{i + 1}</span>
                  {month.filter((e) => dayKey(e.startAt) <= key && dayKey(e.endAt) >= key).map((e) => (
                    <Link key={e.id} to={`/program/${e.id}`} title={e.title} className={e.status === 'cancelled' ? 'off' : ''}>{e.title}</Link>
                  ))}
                </div>
              )
            })}
            {Array.from({ length: (7 - ((lead + count) % 7)) % 7 }, (_, i) => <div key={`y${i}`} />)}
          </div>
          {month.length ? <div>{month.map((e) => (
            <Link key={e.id} className="agenda" to={`/program/${e.id}`}>
              <div className="d">{fDom(e.startAt)}<small>{fMon(e.startAt)}</small></div>
              <div><h3>{e.title}</h3><p className="small muted">{fTime(e.startAt)}, {e.venue}</p>{e.status === 'cancelled' && <span className="tag red">Dibatalkan</span>}</div>
            </Link>
          ))}</div> : <Empty>Tiada program pada bulan ini.</Empty>}
        </>
      )}
    </div>
  )
}
