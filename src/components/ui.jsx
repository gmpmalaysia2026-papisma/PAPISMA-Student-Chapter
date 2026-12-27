import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { loadImage } from '../lib/data'
import { errText, fDom, fMon, fShort } from '../lib/format'
import { useSession } from '../lib/session'

const PATHS = {
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  flag: 'M5 21V4M5 4h12l-2 4 2 4H5',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.5S10 2 12 7c2-5 5-4 5-2.5S15 7 12 7',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
}
export const Icon = ({ name }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
)

export const Spin = () => <div className="spin" role="status" aria-label="Memuatkan" />
export const Empty = ({ children }) => <div className="empty">{children}</div>
export const Tag = ({ of, value }) => { const [t, c] = of[value] ?? [value, '']; return <span className={`tag ${c}`}>{t}</span> }
export const Field = ({ label, hint, children }) => <label className="field">{label}{children}{hint && <small>{hint}</small>}</label>

/** Papar senarai dengan keadaan memuat, ralat dan kosong. */
export function Loaded({ list, empty, children }) {
  if (list.error) return <div className="note red">{errText(list.error)}</div>
  if (!list.data) return <Spin />
  return list.data.length ? children(list.data) : <Empty>{empty}</Empty>
}

const ToastCtx = createContext(null)
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timer = useRef()
  const show = useCallback((text, bad) => {
    clearTimeout(timer.current)
    setToast({ text, bad })
    timer.current = setTimeout(() => setToast(null), bad ? 6000 : 3500)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div role="status" aria-live="polite">{toast && <div className={`toast ${toast.bad ? 'bad' : ''}`}>{toast.text}</div>}</div>
    </ToastCtx.Provider>
  )
}

/** Jalankan tindakan async dengan keadaan sibuk dan mesej hasil. */
export function useAction() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const run = async (fn, done) => {
    setBusy(true)
    try {
      const r = await fn()
      if (done) toast(typeof done === 'function' ? done(r) : done)
      return true
    } catch (e) {
      console.error(e)
      toast(errText(e), true)
      return false
    } finally { setBusy(false) }
  }
  return [run, busy]
}

export function Modal({ title, onClose, children }) {
  const ref = useRef()
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog ref={ref} onClose={(e) => e.target === ref.current && onClose()} aria-label={title}>
      <div className="body">
        <div className="row between"><h2>{title}</h2><button type="button" className="x" aria-label="Tutup" onClick={onClose}>×</button></div>
        {children}
      </div>
    </dialog>
  )
}

/** Butang yang meminta pengesahan sebelum bertindak. */
export function Confirm({ label, title, text, yes = 'Teruskan', className = 'btn', disabled, action, done }) {
  const [open, setOpen] = useState(false)
  const [run, busy] = useAction()
  return (
    <>
      <button type="button" className={className} disabled={disabled} onClick={() => setOpen(true)}>{label}</button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          <p>{text}</p>
          <div className="row">
            <button type="button" className={className.includes('danger') ? 'btn danger' : 'btn'} disabled={busy}
              onClick={async () => { if (await run(action, done)) setOpen(false) }}>{busy ? 'Sebentar…' : yes}</button>
            <button type="button" className="btn alt" onClick={() => setOpen(false)}>Kembali</button>
          </div>
        </Modal>
      )}
    </>
  )
}

export function StoredImage({ id, alt = '', className }) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let live = true
    setSrc(null)
    loadImage(id).then((d) => live && setSrc(d))
    return () => { live = false }
  }, [id])
  return src ? <img src={src} alt={alt} className={className} /> : null
}

export function EventCard({ ev, status }) {
  const full = ev.capacity > 0 && ev.registeredCount >= ev.capacity
  return (
    <Link className="card event" to={`/program/${ev.id}`}>
      <div className="poster">
        {ev.hasPoster ? <StoredImage id={`event_${ev.id}`} alt={`Poster ${ev.title}`} /> : <img className="blank" src="./logo-mark.png" alt="" />}
        <div className="date"><small>{fMon(ev.startAt)}</small>{fDom(ev.startAt)}</div>
      </div>
      <div className="txt">
        <h3>{ev.title}</h3>
        <p className="small muted">{fShort(ev.startAt)}, {ev.venue}</p>
        <div className="row">
          {ev.status === 'cancelled' ? <span className="tag red">Dibatalkan</span> : <span className="tag green">+{ev.points} mata</span>}
          {status || (full && <span className="tag amber">Penuh</span>)}
        </div>
      </div>
    </Link>
  )
}

/** Lindungi halaman mengikut keadaan log masuk. */
export function Guard({ need = 'user', children }) {
  const s = useSession()
  const loc = useLocation()
  if (s.loading) return <Spin />
  if (!s.user) return <Navigate to={`/masuk?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  if (need === 'staff' && !s.staff) return <Empty>Halaman ini untuk AJK sahaja.</Empty>
  if (need === 'admin' && !s.admin) return <Empty>Halaman ini untuk admin sahaja.</Empty>
  return children
}
