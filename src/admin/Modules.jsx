import { useEffect, useState } from 'react'
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { byTime, col, newId, reviewClaim, useList } from '../lib/data'
import { fShort } from '../lib/format'
import { MODULE_POINTS, useSite } from '../lib/site'
import { useSession } from '../lib/session'
import { MODULE_CATEGORIES } from '../modules'
import { Confirm, Field, Loaded, Modal, Spin, useAction } from '../components/ui'
import CrudList from './CrudList'

const LINK_POINTS = 30
const KINDS = { p: 'Perenggan', tip: 'Kotak nota', list: 'Senarai', steps: 'Langkah bernombor', acc: 'Soalan buka-tutup', kes: 'Kes dengan soalan', semak: 'Soalan semak faham', quote: 'Ayat atau hadis', box: 'Kotak bertajuk', flip: 'Kad imbas', tabs: 'Tab', sort: 'Padanan', table: 'Jadual', checklist: 'Senarai semak', reflect: 'Muhasabah' }
const newQuestion = () => ({ q: '', o: ['', '', ''], a: 0, e: '' })
const QUESTIONS = ['kes', 'semak']
const PAIRS = ['acc', 'flip', 'tabs']
const LISTS = ['list', 'steps', 'checklist']
const newValue = (k) => {
  if (QUESTIONS.includes(k)) return newQuestion()
  if (PAIRS.includes(k)) return [{ t: '', b: '' }]
  if (LISTS.includes(k)) return ['']
  return { quote: { k: 'Hadis', t: '', s: '' }, box: { t: '', b: '' }, sort: { q: '', k: [], i: [] }, table: [] }[k] ?? ''
}
const newBlock = (k) => ({ [k]: newValue(k) })
const blank = () => ({ objectives: [''], sections: [{ title: '', blocks: [newBlock('p')] }], quiz: [newQuestion()], refs: [] })
const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean)

export default function ModulesAdmin() {
  const { admin } = useSession()
  const { modules } = useSite()
  const [editing, setEditing] = useState(null)
  const [run, busy] = useAction()
  if (editing) return <Editor key={editing.meta.id} {...editing} onClose={() => setEditing(null)} />
  const open = (m) => run(async () => setEditing({ meta: m, body: structuredClone(await m.load()) }))
  return (
    <div className="stack lg">
      <h1>E-modul</h1>
      {admin && <Claims />}
      {admin && <section className="stack">
        <div className="row between"><h2>E-modul dalam laman</h2><button className="btn sm" onClick={() => setEditing({ meta: { id: newId('modules'), title: '', desc: '', category: MODULE_CATEGORIES[0], minutes: 10, points: MODULE_POINTS }, body: blank() })}>Tulis e-modul</button></div>
        {modules ? <div className="card list">{modules.map((m) => (
          <div key={m.id} className="row between"><div style={{ flex: '1 1 200px' }}><h3>{m.title}</h3><p className="small muted">{m.category}, {m.points} mata{m.hidden && ', disembunyikan'}</p></div>
            <div className="row"><button className="btn alt sm" disabled={busy} onClick={() => open(m)}>Sunting</button>
              {m.body && <Confirm className="btn danger sm" label={m.builtin ? 'Kembalikan asal' : 'Padam'} title={m.builtin ? 'Kembalikan kandungan asal?' : 'Padam e-modul ini?'} text={m.builtin ? 'Semua suntingan pada e-modul ini akan hilang.' : 'Kandungan dan kuiz tidak boleh dikembalikan.'} yes={m.builtin ? 'Kembalikan' : 'Padam'} done="Selesai." action={() => deleteDoc(doc(db, 'modules', m.id))} />}</div></div>
        ))}</div> : <Spin />}
      </section>}
      <CrudList name="emodules" title="Pautan e-modul luar" add="Tambah pautan" empty="Tambah pautan ke e-modul di laman lain." sort={(a, b) => a.title.localeCompare(b.title)}
        fields={[{ name: 'title', label: 'Tajuk' }, { name: 'desc', label: 'Keterangan ringkas' }, { name: 'url', label: 'Pautan', type: 'url' }, { name: 'category', label: 'Kategori', options: MODULE_CATEGORIES },
          { name: 'points', label: 'Mata selepas bukti disahkan', type: 'number', def: LINK_POINTS, hint: 'Isi 0 jika tiada mata.' }]}
        line={(m) => <><h3>{m.title}</h3><p className="small muted">{m.category}{m.points > 0 && `, ${m.points} mata`}</p></>} />
    </div>
  )
}

function Claims() {
  const all = useList(() => col('moduleClaims'))
  const links = useList(() => col('emodules'))
  // Nilai dalam tuntutan ditulis oleh ahli, jadi cadangkan nilai rasmi.
  const official = (c) => links.data?.find((m) => m.id === c.moduleId)?.points ?? c.points
  const [open, setOpen] = useState(null)
  const [reject, setReject] = useState(false)
  const [run, busy] = useAction()
  const list = { ...all, data: all.data?.filter((c) => c.status === 'pending').sort(byTime('createdAt')) }
  const close = () => { setOpen(null); setReject(false) }
  const submit = (e) => {
    e.preventDefault()
    const f = e.target
    run(() => (reject ? reviewClaim(open, 0, f.reason.value.trim()) : reviewClaim(open, Number(f.points.value))), reject ? 'Tuntutan ditolak.' : 'Mata diberikan.').then((ok) => ok && close())
  }
  return (
    <section className="stack"><h2>Tuntutan mata</h2>
      <Loaded list={list} empty="Tiada tuntutan menunggu. Ahli menghantar bukti selepas menamatkan e-modul luar.">{(d) => <div className="card list">{d.map((c) => (
        <div key={c.id} className="row between"><div><h3>{c.name}</h3><p className="small muted">{c.moduleTitle}, {fShort(c.createdAt)}</p></div><button className="btn sm" onClick={() => setOpen(c)}>Semak bukti</button></div>
      ))}</div>}</Loaded>
      {open && <Modal title={open.name} onClose={close}>
        <p>{open.memberNo}, {open.moduleTitle}</p>
        <img src={open.proof} alt="Bukti yang dihantar" style={{ border: '1px solid var(--line)', borderRadius: 10 }} />
        <form className="form" onSubmit={submit}>
          {reject ? <Field label="Sebab penolakan" hint="Ahli boleh menghantar bukti baharu."><input name="reason" required minLength={3} maxLength={200} /></Field>
            : <Field label="Mata"><input name="points" type="number" required min={1} max={1000} defaultValue={official(open)} /></Field>}
          <div className="row"><button className={`btn ${reject ? 'danger' : ''}`} disabled={busy}>{reject ? 'Tolak tuntutan' : 'Sahkan dan beri mata'}</button>
            <button type="button" className="btn alt" onClick={() => setReject(!reject)}>{reject ? 'Kembali' : 'Tolak'}</button></div>
        </form>
      </Modal>}
    </section>
  )
}

function Editor({ meta, body: initial, onClose }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const [body, setBody] = useState(initial)
  const [run, busy] = useAction()
  /** Ubah salinan kandungan. */
  const edit = (fn) => setBody((b) => { const c = structuredClone(b); fn(c); return c })
  const save = (e) => {
    e.preventDefault()
    const f = e.target
    run(async () => {
      const clean = structuredClone(body)
      clean.objectives = clean.objectives.map((x) => x.trim()).filter(Boolean)
      for (const s of clean.sections) for (const b of s.blocks) for (const k of LISTS) if (b[k]) b[k] = b[k].map((x) => x.trim()).filter(Boolean)
      clean.refs = lines(f.refs.value).map((l) => {
        const i = l.lastIndexOf('https://')
        if (i < 0) throw new Error(`Rujukan ini tiada pautan https: ${l.slice(0, 60)}`)
        return [l.slice(0, i).replace(/[\s|]+$/, '') || l.slice(i), l.slice(i)]
      })
      clean.reviewedBy = f.reviewedBy.value.trim()
      await setDoc(doc(db, 'modules', meta.id), {
        title: f.title.value.trim(), desc: f.desc.value.trim(), category: f.category.value, minutes: Number(f.minutes.value),
        points: Number(f.points.value), hidden: f.hidden.checked, body: JSON.stringify(clean), updatedAt: serverTimestamp(),
      })
    }, 'E-modul disimpan.').then((ok) => ok && onClose())
  }
  return (
    <form className="form" onSubmit={save}>
      <h1>{meta.title ? 'Sunting e-modul' : 'E-modul baharu'}</h1>
      <section className="card form">
        <Field label="Tajuk"><input name="title" required maxLength={150} defaultValue={meta.title} /></Field>
        <Field label="Keterangan ringkas"><textarea name="desc" required maxLength={400} rows={2} defaultValue={meta.desc} /></Field>
        <div className="cols">
          <Field label="Kategori"><select name="category" defaultValue={meta.category}>{MODULE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Tempoh (minit)"><input name="minutes" type="number" required min={1} max={300} defaultValue={meta.minutes} /></Field>
          <Field label="Mata ganjaran" hint="Diberi sekali, selepas lulus kuiz 80%."><input name="points" type="number" required min={0} max={1000} defaultValue={meta.points} /></Field>
        </div>
        <Field label="Disemak oleh" hint="Kosongkan jika belum disemak pakar. Ahli akan melihat nota mengenainya."><input name="reviewedBy" maxLength={200} defaultValue={body.reviewedBy} /></Field>
        <Lines label="Objektif" value={body.objectives} onChange={(v) => edit((c) => { c.objectives = v })} />
        <label className="check"><input type="checkbox" name="hidden" defaultChecked={!!meta.hidden} />Sembunyikan daripada ahli</label>
      </section>

      {body.sections.map((s, i) => (
        <section key={i} className="card form">
          <div className="row between"><h2>Bahagian {i + 1}</h2>{body.sections.length > 1 && <button type="button" className="btn danger sm" onClick={() => edit((c) => c.sections.splice(i, 1))}>Buang bahagian</button>}</div>
          <Field label="Tajuk bahagian"><input required maxLength={150} value={s.title} onChange={(e) => edit((c) => { c.sections[i].title = e.target.value })} /></Field>
          {s.blocks.map((b, j) => (
            <div key={j} className="block form">
              <BlockEditor b={b} onChange={(v) => edit((c) => { c.sections[i].blocks[j] = v })} />
              <div className="row">
                {j > 0 && <button type="button" className="link" onClick={() => edit((c) => { const x = c.sections[i].blocks; [x[j - 1], x[j]] = [x[j], x[j - 1]] })}>Naikkan</button>}
                {s.blocks.length > 1 && <button type="button" className="link" onClick={() => edit((c) => c.sections[i].blocks.splice(j, 1))}>Buang</button>}
              </div>
            </div>
          ))}
          <Field label="Tambah kandungan"><select value="" onChange={(e) => { const k = e.target.value; edit((c) => c.sections[i].blocks.push(newBlock(k))) }}><option value="" disabled>Pilih jenis</option>{Object.entries(KINDS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></Field>
        </section>
      ))}
      <button type="button" className="btn alt" onClick={() => edit((c) => c.sections.push({ title: '', blocks: [newBlock('p')] }))}>Tambah bahagian</button>

      <section className="card form"><h2>Kuiz</h2>
        {body.quiz.map((q, i) => (
          <div key={i} className="block form">
            <QuestionEditor label={`Soalan ${i + 1}`} item={q} onChange={(v) => edit((c) => { c.quiz[i] = v })} />
            {body.quiz.length > 1 && <div><button type="button" className="link" onClick={() => edit((c) => c.quiz.splice(i, 1))}>Buang soalan</button></div>}
          </div>
        ))}
        <button type="button" className="btn alt" disabled={body.quiz.length >= 50} onClick={() => edit((c) => c.quiz.push(newQuestion()))}>Tambah soalan</button>
      </section>
      <section className="card form"><Field label="Rujukan" hint="Satu baris setiap rujukan: tajuk | https://pautan"><textarea name="refs" rows={5} defaultValue={body.refs.map((r) => r.join(' | ')).join('\n')} /></Field></section>
      <div className="row savebar"><button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan e-modul'}</button><Confirm className="btn alt" label="Batal" title="Tutup tanpa menyimpan?" text="Perubahan yang belum disimpan akan hilang." yes="Tutup" action={onClose} /></div>
    </form>
  )
}

const Lines = ({ label, value, onChange }) => (
  <Field label={label} hint="Satu perkara setiap baris."><textarea required rows={Math.min(10, value.length + 1)} value={value.join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} /></Field>
)

/** Teks berbaris yang dihurai apabila medan ditinggalkan, supaya menaip tidak terganggu. */
function Rows({ label, hint, value, onChange }) {
  const [text, setText] = useState(value.join('\n'))
  return <Field label={label} hint={hint}><textarea required rows={Math.max(3, Math.min(10, value.length + 1))} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => onChange(lines(text))} /></Field>
}

function BlockEditor({ b, onChange }) {
  const [k] = Object.keys(b)
  const v = b[k]
  if (k === 'figure') return <p className="muted">Rajah interaktif (tidak boleh disunting, tetapi boleh dibuang).</p>
  if (QUESTIONS.includes(k)) return <QuestionEditor label={KINDS[k]} item={v} onChange={(x) => onChange({ [k]: x })} />
  if (k === 'quote') {
    return <>
      <Field label="Jenis"><select value={v.k} onChange={(e) => onChange({ quote: { ...v, k: e.target.value } })}><option>Hadis</option><option>Firman Allah SWT</option></select></Field>
      <Field label="Teks"><textarea required rows={3} value={v.t} onChange={(e) => onChange({ quote: { ...v, t: e.target.value } })} /></Field>
      <Field label="Sumber"><input required value={v.s} onChange={(e) => onChange({ quote: { ...v, s: e.target.value } })} /></Field>
    </>
  }
  if (k === 'box') {
    return <>
      <Field label="Tajuk kotak"><input required value={v.t} onChange={(e) => onChange({ box: { ...v, t: e.target.value } })} /></Field>
      <Field label="Isi"><textarea required rows={4} value={v.b} onChange={(e) => onChange({ box: { ...v, b: e.target.value } })} /></Field>
    </>
  }
  if (k === 'table') return <Rows label="Jadual" hint="Satu baris setiap baris jadual, lajur dipisahkan dengan |. Baris pertama ialah tajuk lajur." value={v.map((r) => r.c.join(' | '))} onChange={(x) => onChange({ table: x.map((l) => ({ c: l.split('|').map((c) => c.trim()) })) })} />
  if (k === 'sort') {
    return <>
      <Field label="Arahan padanan"><input required value={v.q} onChange={(e) => onChange({ sort: { ...v, q: e.target.value } })} /></Field>
      <Rows label="Item dan kumpulan" hint="Satu item setiap baris: item | kumpulan" value={v.i.map((x) => `${x.t} | ${v.k[x.b]}`)} onChange={(x) => {
        const pairs = x.map((l) => l.split('|').map((c) => c.trim())).filter((p) => p.length > 1 && p[1])
        const names = [...new Set([...v.k.filter((n) => pairs.some((p) => p[1] === n)), ...pairs.map((p) => p[1])])]
        onChange({ sort: { ...v, k: names, i: pairs.map((p) => ({ t: p[0], b: names.indexOf(p[1]) })) } })
      }} />
    </>
  }
  if (LISTS.includes(k)) return <Lines label={KINDS[k]} value={b[k]} onChange={(v) => onChange({ [k]: v })} />
  if (!PAIRS.includes(k)) return <Field label={KINDS[k]}><textarea required rows={3} maxLength={5000} value={b[k]} onChange={(e) => onChange({ [k]: e.target.value })} /></Field>
  const set = (i, key, val) => onChange({ [k]: v.map((x, n) => (n === i ? { ...x, [key]: val } : x)) })
  return (
    <>
      <strong>{KINDS[k]}</strong>
      {v.map((x, i) => (
        <div key={i} className="form">
          <Field label="Tajuk"><input required maxLength={200} value={x.t} onChange={(e) => set(i, 't', e.target.value)} /></Field>
          <Field label="Jawapan"><textarea required rows={2} maxLength={3000} value={x.b} onChange={(e) => set(i, 'b', e.target.value)} /></Field>
          {v.length > 1 && <div><button type="button" className="link" onClick={() => onChange({ [k]: v.filter((_, n) => n !== i) })}>Buang item</button></div>}
        </div>
      ))}
      <div><button type="button" className="link" onClick={() => onChange({ [k]: [...v, { t: '', b: '' }] })}>Tambah item</button></div>
    </>
  )
}

function QuestionEditor({ label, item, onChange }) {
  const set = (v) => onChange({ ...item, ...v })
  return (
    <>
      <Field label={label}><textarea required rows={2} maxLength={1000} value={item.q} onChange={(e) => set({ q: e.target.value })} /></Field>
      {item.o.map((o, i) => <Field key={i} label={`Pilihan ${i + 1}`}><input required maxLength={300} value={o} onChange={(e) => set({ o: item.o.map((x, n) => (n === i ? e.target.value : x)) })} /></Field>)}
      <div className="row">
        {item.o.length < 5 && <button type="button" className="link" onClick={() => set({ o: [...item.o, ''] })}>Tambah pilihan</button>}
        {item.o.length > 2 && <button type="button" className="link" onClick={() => set({ o: item.o.slice(0, -1), a: Math.min(item.a, item.o.length - 2) })}>Buang pilihan terakhir</button>}
      </div>
      <Field label="Jawapan betul"><select value={item.a} onChange={(e) => set({ a: Number(e.target.value) })}>{item.o.map((o, i) => <option key={i} value={i}>{i + 1}. {o.slice(0, 60)}</option>)}</select></Field>
      <Field label="Penjelasan jawapan"><textarea required rows={2} maxLength={1000} value={item.e} onChange={(e) => set({ e: e.target.value })} /></Field>
    </>
  )
}
