import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import App from '../src/App'
import { ToastProvider, useToast } from '../src/components/ui'
import { SessionProvider, useSession } from '../src/lib/session'
import { SiteProvider } from '../src/lib/site'
import '../src/styles.css'
import './demo.css'
import { accounts, switchTo } from './fake/auth.js'
import { collection, onSnapshot } from './fake/firestore.js'
import { isOn } from './fake/push.js'

// Storan pelayar boleh disekat dalam bingkai demo; gunakan ingatan supaya setiap muat semula bermula bersih.
const mem = new Map()
Object.defineProperty(window, 'localStorage', { value: {
  getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k),
} })

// Muat turun melalui kebenaran bingkai claude.ai; di luar bingkai itu, guna cara biasa.
const blobs = new Map()
const createUrl = URL.createObjectURL.bind(URL)
URL.createObjectURL = (b) => { const u = createUrl(b); blobs.set(u, b); return u }
const click = HTMLAnchorElement.prototype.click
let onSaveError = () => {}
HTMLAnchorElement.prototype.click = function patched() {
  const data = blobs.get(this.href)
  if (!this.download || !data || !window.claude?.use) { click.call(this); return }
  window.claude.use('downloads')
    .then((d) => (d ? d.save({ filename: this.download, data }) : onSaveError('Muat turun tidak tersedia dalam paparan demo ini.')))
    .catch(() => onSaveError('Muat turun dibatalkan.'))
}

function DemoBar() {
  const { user } = useSession()
  const nav = useNavigate()
  const toast = useToast()
  useEffect(() => { onSaveError = (t) => toast(t, true) }, [toast])
  // Tinggalkan halaman terlindung dahulu, supaya pertukaran akaun tidak menghala ke log masuk.
  const go = (uid, path) => { nav('/'); setTimeout(() => { switchTo(uid); nav(path) }, 50) }
  const extra = accounts.slice(2)
  const views = [[null, 'Pelawat', '/'], ['ahli', 'Ahli', '/'], ['admin', 'Admin', '/urus'], ...extra.map((a) => [a.uid, a.email, '/akaun'])]
  return (
    <div className="demobar"><div className="wrap">
      <span>Demo dengan data contoh. Lihat sebagai:</span>
      <div role="group" aria-label="Lihat sebagai">{views.map(([uid, t, path]) => (
        <button key={t} aria-pressed={(user?.uid ?? null) === uid} onClick={() => go(uid, path)}>{t}</button>
      ))}</div>
    </div></div>
  )
}

/** Paparan notifikasi peranti tiruan, dibaca daripada giliran yang sama seperti Apps Script. */
function FakePush() {
  const { user } = useSession()
  const nav = useNavigate()
  const seen = useRef(new Set())
  const [queue, setQueue] = useState([])
  const [note, setNote] = useState(null)
  useEffect(() => onSnapshot(collection(null, 'pushQueue'), (s) => setQueue(s.docs.map((d) => ({ id: d.id, ...d.data() })))), [])
  useEffect(() => {
    const mine = queue.filter((n) => !seen.current.has(n.id) && (n.target === 'all' || n.target === user?.uid))
    setNote(null)
    if (!mine.length) return
    mine.forEach((n) => seen.current.add(n.id))
    if (isOn()) setNote(mine.at(-1))
  }, [queue, user])
  useEffect(() => {
    if (!note) return undefined
    const t = setTimeout(() => setNote(null), 7000)
    return () => clearTimeout(t)
  }, [note])
  if (!note) return null
  return (
    <button className="fakepush" onClick={() => { setNote(null); nav(note.url.slice(1)) }}>
      <small>Notifikasi peranti (simulasi)</small><strong>{note.title}</strong><span>{note.body}</span>
    </button>
  )
}

createRoot(document.getElementById('root')).render(
  <MemoryRouter><ToastProvider><SessionProvider><DemoBar /><FakePush /><SiteProvider><App /></SiteProvider></SessionProvider></ToastProvider></MemoryRouter>,
)
