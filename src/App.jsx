import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { collection, limit, orderBy, query } from 'firebase/firestore'
import { site } from './config'
import { configured, db } from './lib/firebase'
import { useList } from './lib/data'
import { safeUrl, toDate } from './lib/format'
import { useSession } from './lib/session'
import { useSite } from './lib/site'
import { EditBar, Logo, T } from './components/Editable'
import PushPrompt from './components/PushPrompt'
import { Empty, Guard, Icon, Spin } from './components/ui'
import Home from './pages/Home'
import { Calendar, EventPage, Events } from './pages/Events'
import { Login, Register, RegisterAdmin } from './pages/Auth'
import { ModulePage, Modules, SeriesPage } from './pages/Modules'
import Account from './pages/Account'
import Rewards from './pages/Rewards'
import { About, Certificate, CheckIn, Contact, Notifications, Privacy, Resources } from './pages/Misc'

const Admin = lazy(() => import('./admin/Admin'))

/** Notifikasi umum + peribadi, terbaharu dahulu, dengan penanda belum dibaca. */
function useInbox(uid) {
  const all = useList(() => query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(30)))
  const own = useList(() => (uid ? query(collection(db, 'members', uid, 'inbox'), orderBy('createdAt', 'desc'), limit(30)) : null), [uid])
  const [seen, setSeen] = useState(() => Number(localStorage.getItem('papisma-seen') || 0))
  return useMemo(() => {
    const items = [...(all.data ?? []), ...(own.data ?? [])].sort((a, b) => toDate(b.createdAt) - toDate(a.createdAt))
    return {
      items,
      loading: !all.data,
      seen,
      unread: items.some((n) => toDate(n.createdAt) > seen),
      markSeen: () => { localStorage.setItem('papisma-seen', Date.now()); setSeen(Date.now()) },
    }
  }, [all, own, seen])
}

export default function App() {
  if (!configured) {
    return (
      <main className="wrap"><div className="card narrow stack">
        <h1>Belum disambungkan ke Firebase</h1>
        <p>Isi maklumat projek Firebase dalam <code>src/config.js</code>. Langkah penuh ada dalam <code>docs/PEMASANGAN.md</code>.</p>
      </div></main>
    )
  }
  return <Shell />
}

function Shell() {
  const { user, staff } = useSession()
  const { settings } = useSite()
  const inbox = useInbox(user?.uid)
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  const links = [
    ['/', 'Utama', 'home'], ['/program', 'Program', 'flag'], ['/takwim', 'Takwim', 'cal'], ['/modul', 'E-modul', null], ['/ganjaran', 'Ganjaran', 'gift'],
    ['/akaun', user ? 'Akaun' : 'Masuk', 'user'], ...(staff ? [['/urus', 'Urus', 'gear']] : []),
  ]
  const socials = Object.entries({ Instagram: settings?.instagram, Facebook: settings?.facebook, Telegram: settings?.telegram, TikTok: settings?.tiktok })
    .filter(([, u]) => safeUrl(u))
  return (
    <>
      <header className="top"><div className="wrap">
        <Link to="/" className="brand"><Logo mark /><span>PAPISMA<small>Student Chapter</small></span></Link>
        <nav aria-label="Utama">{links.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'}>{t}</NavLink>)}</nav>
        <Link to="/notifikasi" className="bell" aria-label={inbox.unread ? 'Notifikasi, ada yang belum dibaca' : 'Notifikasi'}><Icon name="bell" />{inbox.unread && <i />}</Link>
      </div></header>
      <EditBar />
      <main className="wrap">
        {user && <PushPrompt key={user.uid} />}
        <Suspense fallback={<Spin />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/program" element={<Events />} />
            <Route path="/program/:id" element={<EventPage />} />
            <Route path="/takwim" element={<Calendar />} />
            <Route path="/hadir/:id" element={<Guard><CheckIn /></Guard>} />
            <Route path="/ganjaran" element={<Rewards />} />
            <Route path="/sijil/:id" element={<Certificate settings={settings} />} />
            <Route path="/masuk" element={<Login />} />
            <Route path="/daftar" element={<Register />} />
            <Route path="/daftar/admin" element={<RegisterAdmin />} />
            <Route path="/akaun" element={<Guard><Account /></Guard>} />
            <Route path="/notifikasi" element={<Notifications inbox={inbox} />} />
            <Route path="/organisasi" element={<About />} />
            <Route path="/modul" element={<Modules />} />
            <Route path="/modul/siri/:id" element={<SeriesPage />} />
            <Route path="/modul/:id" element={<ModulePage />} />
            <Route path="/bahan" element={<Resources />} />
            <Route path="/hubungi" element={<Guard><Contact settings={settings} /></Guard>} />
            <Route path="/privasi" element={<Privacy settings={settings} />} />
            <Route path="/urus/*" element={<Guard need="staff"><Admin /></Guard>} />
            <Route path="*" element={<Empty>Halaman tidak ditemui. <Link to="/">Kembali ke laman utama</Link></Empty>} />
          </Routes>
        </Suspense>
      </main>
      <footer><div className="wrap stack sm">
        <div className="row" style={{ gap: 18 }}>
          <Link to="/organisasi">Organisasi</Link><Link to="/modul">E-modul</Link><Link to="/bahan">Bahan rujukan</Link><Link to="/hubungi">Cadangan & pertanyaan</Link><Link to="/privasi">Notis privasi</Link>
          {socials.map(([n, u]) => <a key={n} href={safeUrl(u)} target="_blank" rel="noreferrer">{n}</a>)}
        </div>
        <p className="muted">{site.name}. <T k="tagline">{`${site.tagline}.`}</T></p>
      </div></footer>
      <nav className="tabs" aria-label="Navigasi bawah">{links.filter(([, , i]) => i).map(([to, t, i]) => <NavLink key={to} to={to} end={to === '/'}><Icon name={i} />{t}</NavLink>)}</nav>
    </>
  )
}
