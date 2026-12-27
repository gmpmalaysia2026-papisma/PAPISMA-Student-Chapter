import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { limit, orderBy, query } from 'firebase/firestore'
import { byTime, col, publicEvents, useList } from '../lib/data'
import { fDate, shortName, toDate } from '../lib/format'
import { isInstalled } from '../lib/push'
import { useSession } from '../lib/session'
import { site } from '../config'
import { EventCard, Loaded } from '../components/ui'
import { Logo, Section, T } from '../components/Editable'
import { useSite } from '../lib/site'
import { ModuleTeaser } from './Modules'

let deferred = null
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('installable')) })

function InstallButton() {
  const [ready, setReady] = useState(!!deferred)
  useEffect(() => {
    const on = () => setReady(true)
    window.addEventListener('installable', on)
    return () => window.removeEventListener('installable', on)
  }, [])
  if (!ready || isInstalled()) return null
  return <button className="btn alt" onClick={async () => { await deferred.prompt(); deferred = null; setReady(false) }}>Pasang aplikasi</button>
}

export default function Home() {
  const { user, member, staff } = useSession()
  const { editing } = useSite()
  const greet = user && member && !editing
  const events = useList(publicEvents)
  const news = useList(() => query(col('announcements'), orderBy('createdAt', 'desc'), limit(6)))
  const next = { ...events, data: events.data?.filter((e) => toDate(e.endAt) > new Date()).sort(byTime('startAt')).slice(0, 6) }
  const pinned = { ...news, data: news.data && [...news.data].sort((a, b) => !!b.pinned - !!a.pinned) }
  return (
    <div className="stack lg">
      <section className="hero">
        <div className="stack">
          <h1>{greet ? `Assalamualaikum, ${shortName(member.name)}` : <T k="heroTitle">Pelajar kesihatan yang turun padang</T>}</h1>
          <p>{greet
            ? `Baki mata anda ${member.points}. Sertai program seterusnya untuk menambah mata dan mengumpul e-sijil.`
            : <T k="heroText" multi>{`Sertai ${site.name}: ikuti program khidmat masyarakat, kumpul mata, dan terima e-sijil terus dalam telefon anda.`}</T>}</p>
          <div className="row">
            {!user && <Link className="btn" to="/daftar">Daftar sebagai ahli</Link>}
            {user && !member && <Link className="btn" to={staff ? '/urus' : '/akaun'}>{staff ? 'Buka panel pengurusan' : 'Lengkapkan pendaftaran'}</Link>}
            {member && <Link className="btn" to="/akaun">Lihat kad ahli</Link>}
            <Link className="btn alt" to="/takwim">Lihat takwim</Link>
            <InstallButton />
          </div>
        </div>
        <Logo alt="Logo PAPISMA Student Chapter" />
      </section>

      <Section k="programs" title="Program akan datang" to="/program" more="Semua program" manage="/urus/program">
        <Loaded list={next} empty="Belum ada program akan datang. Hidupkan notifikasi supaya anda tahu apabila program baharu dibuka.">
          {(d) => <div className="grid">{d.map((e) => <EventCard key={e.id} ev={e} />)}</div>}
        </Loaded>
      </Section>

      <Section k="modules" title="E-modul" to="/modul" more="Semua e-modul" manage="/urus/modul"><ModuleTeaser /></Section>

      <Section k="news" title="Pengumuman" manage="/urus/kandungan">
        <Loaded list={pinned} empty="Tiada pengumuman buat masa ini.">
          {(d) => <div className="grid two">{d.map((n) => (
            <article key={n.id} className="card stack sm">
              <div className="row between"><h3>{n.title}</h3>{n.pinned && <span className="tag amber">Penting</span>}</div>
              <p className="pre">{n.body}</p>
              <p className="small muted">{fDate(n.createdAt)}</p>
            </article>
          ))}</div>}
        </Loaded>
      </Section>
    </div>
  )
}
