import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { saveSite, useSite } from '../lib/site'
import { Field, Modal, StoredImage, useAction } from './ui'

/** Teks laman yang boleh ditukar oleh admin. `children` ialah teks asal. Jangan letak di dalam pautan. */
export function T({ k, children, multi }) {
  const { settings, editing } = useSite()
  const [open, setOpen] = useState(false)
  const [run, busy] = useAction()
  const text = settings?.[k] || children
  if (!editing) return text
  const save = (v) => run(() => saveSite({ [k]: v }), 'Teks disimpan.').then((ok) => ok && setOpen(false))
  return (
    <>
      {text} <button type="button" className="pen" aria-label={`Sunting: ${text.slice(0, 40)}`} onClick={() => setOpen(true)}>Sunting</button>
      {open && createPortal(
        <Modal title="Sunting teks" onClose={() => setOpen(false)}>
          <form className="form" onSubmit={(e) => { e.preventDefault(); save(e.target.text.value.trim()) }}>
            <Field label="Teks">{multi ? <textarea name="text" required rows={6} maxLength={3000} defaultValue={text} /> : <input name="text" required maxLength={200} defaultValue={text} />}</Field>
            <div className="row"><button className="btn" disabled={busy}>Simpan</button>
              {settings?.[k] && <button type="button" className="btn alt" disabled={busy} onClick={() => save('')}>Guna teks asal</button>}</div>
          </form>
        </Modal>, document.body)}
    </>
  )
}

/** Seksyen laman utama yang boleh disembunyikan oleh admin. */
export function Section({ k, title, to, more, manage, children }) {
  const { settings, editing } = useSite()
  const [run, busy] = useAction()
  const hidden = !!settings?.[`hide_${k}`]
  if (hidden && !editing) return null
  return (
    <section className={`stack ${hidden ? 'hiddensec' : ''}`}>
      <div className="row between"><h2><T k={`title_${k}`}>{title}</T></h2>{to && <Link to={to}>{more}</Link>}</div>
      {editing && <div className="row">
        <button type="button" className="btn alt sm" disabled={busy} onClick={() => run(() => saveSite({ [`hide_${k}`]: !hidden }), hidden ? 'Seksyen dipaparkan.' : 'Seksyen disembunyikan daripada pelawat.')}>{hidden ? 'Paparkan seksyen' : 'Sembunyikan seksyen'}</button>
        <Link className="btn alt sm" to={manage}>Urus kandungan</Link>
      </div>}
      {children}
    </section>
  )
}

/** Pintasan ke panel pengurusan, hanya dalam mod sunting. */
export function ManageLink({ to, children }) {
  return useSite().editing ? <div><Link className="btn alt sm" to={to}>{children}</Link></div> : null
}

export function Logo({ mark, alt = '', className }) {
  const { settings } = useSite()
  if (settings?.hasLogo) return <StoredImage key={settings.logoAt} id="logo" alt={alt} className={className} />
  return mark ? <img src="./logo-mark.png" alt={alt} className={className} /> : <img src="./logo.png" alt={alt} className={className} />
}

export function EditBar() {
  const { editing, setEditing } = useSite()
  if (!editing) return null
  return (
    <div className="editbar"><div className="wrap row between">
      <strong>Mod sunting</strong>
      <span className="row"><Link to="/urus/tetapan">Tetapan lain</Link><button className="btn sm" onClick={() => setEditing(false)}>Selesai</button></span>
    </div></div>
  )
}
