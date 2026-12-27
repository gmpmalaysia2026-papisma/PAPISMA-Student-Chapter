import { useState } from 'react'
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { col, newId, removeImage, saveImage, useList } from '../lib/data'
import { Confirm, Field, Loaded, Modal, useAction } from '../components/ui'

/**
 * Senarai + borang ringkas untuk satu koleksi.
 * fields: [{ name, label, type?, hint?, required?, options?, def? }]; type 'image' disimpan sebagai `${image}_${id}`.
 */
export default function CrudList({ name, title, add, empty, fields, image, sort, line, extra, afterSave }) {
  const all = useList(() => col(name))
  const [item, setItem] = useState(null)
  const [run, busy] = useAction()
  const list = { ...all, data: all.data && [...all.data].sort(sort) }
  const submit = (e) => {
    e.preventDefault()
    const f = e.target
    run(async () => {
      const id = item.id ?? newId(name)
      const data = {}
      for (const { name: n, type } of fields) {
        if (type === 'image') {
          const file = f[n].files[0]
          if (file) { await saveImage(`${image}_${id}`, file); data.hasImage = true }
        } else data[n] = type === 'checkbox' ? f[n].checked : type === 'number' ? Number(f[n].value) : f[n].value.trim()
      }
      await setDoc(doc(db, name, id), { ...data, ...(item.id ? {} : { createdAt: serverTimestamp() }) }, { merge: true })
      if (afterSave) await afterSave({ id, ...data }, f)
    }, 'Disimpan.').then((ok) => ok && setItem(null))
  }
  return (
    <section className="stack">
      <div className="row between"><h2>{title}</h2><button className="btn sm" onClick={() => setItem({})}>{add}</button></div>
      <Loaded list={list} empty={empty}>{(d) => <div className="card list">{d.map((x) => (
        <div key={x.id} className="row between"><div style={{ flex: '1 1 200px' }}>{line(x)}</div><div className="row">
          <button className="btn alt sm" onClick={() => setItem(x)}>Sunting</button>
          <Confirm className="btn danger sm" label="Padam" title="Padam item ini?" text="Tindakan ini tidak boleh dibatalkan." yes="Padam" done="Dipadam." action={async () => { if (x.hasImage) await removeImage(`${image}_${x.id}`); await deleteDoc(doc(db, name, x.id)) }} />
        </div></div>
      ))}</div>}</Loaded>
      {item && <Modal title={item.id ? 'Sunting' : add} onClose={() => setItem(null)}>
        <form className="form" onSubmit={submit}>
          {fields.map((f) => {
            const v = item[f.name] ?? f.def
            if (f.type === 'checkbox') return <label key={f.name} className="check"><input type="checkbox" name={f.name} defaultChecked={!!v} />{f.label}</label>
            const common = { name: f.name, required: f.required !== false && f.type !== 'image' }
            return <Field key={f.name} label={f.label} hint={f.hint}>{
              f.options ? <select {...common} defaultValue={v}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
                : f.type === 'textarea' ? <textarea {...common} maxLength={5000} rows={5} defaultValue={v} />
                  : f.type === 'image' ? <input {...common} type="file" accept="image/*" />
                    : <input {...common} type={f.type || 'text'} min={f.type === 'number' ? f.min ?? 0 : undefined} maxLength={300} defaultValue={v} />}</Field>
          })}
          {extra?.(item)}
          <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        </form>
      </Modal>}
    </section>
  )
}
