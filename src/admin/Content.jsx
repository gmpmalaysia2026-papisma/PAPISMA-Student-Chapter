import { deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { byTime, col, notify, useList } from '../lib/data'
import { fShort } from '../lib/format'
import { Confirm, Field, Loaded, useAction } from '../components/ui'
import CrudList from './CrudList'

export default function Content() {
  return (
    <div className="stack lg">
      <h1>Hebahan & kandungan</h1>
      <Broadcast />
      <CrudList name="announcements" title="Pengumuman" add="Tambah pengumuman" empty="Belum ada pengumuman." sort={byTime('createdAt', -1)}
        fields={[{ name: 'title', label: 'Tajuk' }, { name: 'body', label: 'Kandungan', type: 'textarea' }, { name: 'pinned', label: 'Tandai sebagai penting', type: 'checkbox' }]}
        extra={(item) => <label className="check"><input type="checkbox" name="push" defaultChecked={!item.id} />Hantar juga sebagai notifikasi</label>}
        afterSave={(d, f) => (f.push.checked ? notify({ title: d.title, body: d.body.slice(0, 160), url: '#/' }) : null)}
        line={(a) => <><h3>{a.title}</h3><p className="small muted">{fShort(a.createdAt)}{a.pinned && ', penting'}</p></>} />
      <CrudList name="committee" title="Jawatankuasa" add="Tambah AJK" empty="Belum ada senarai AJK." image="committee" sort={(a, b) => a.order - b.order}
        fields={[{ name: 'name', label: 'Nama' }, { name: 'role', label: 'Jawatan' }, { name: 'campus', label: 'Kampus', required: false }, { name: 'order', label: 'Susunan', type: 'number', hint: 'Nombor kecil dipaparkan dahulu.', def: 10 }, { name: 'image', label: 'Gambar', type: 'image' }]}
        line={(c) => <><h3>{c.name}</h3><p className="small muted">{c.role}</p></>} />
      <CrudList name="resources" title="Bahan rujukan" add="Tambah bahan" empty="Kongsi modul, borang atau minit mesyuarat melalui pautan Google Drive." sort={(a, b) => a.title.localeCompare(b.title)}
        fields={[{ name: 'title', label: 'Tajuk' }, { name: 'url', label: 'Pautan', type: 'url' }, { name: 'category', label: 'Kategori', options: ['Modul', 'Borang', 'Minit mesyuarat', 'Perlembagaan', 'Lain-lain'] }, { name: 'membersOnly', label: 'Untuk ahli sahaja', type: 'checkbox', def: true }]}
        line={(r) => <><h3>{r.title}</h3><p className="small muted">{r.category}{r.membersOnly && ', ahli sahaja'}</p></>} />
      <Inbox />
    </div>
  )
}

function Broadcast() {
  const [run, busy] = useAction()
  const submit = (e) => {
    e.preventDefault()
    const f = e.target
    run(async () => { await notify({ title: f.title.value.trim(), body: f.body.value.trim() }); f.reset() }, 'Notifikasi dimasukkan ke giliran penghantaran.')
  }
  return (
    <section className="card stack"><h2>Hantar notifikasi</h2>
      <form className="form" onSubmit={submit}>
        <Field label="Tajuk"><input name="title" required maxLength={80} /></Field>
        <Field label="Mesej"><textarea name="body" required maxLength={300} rows={3} /></Field>
        <button className="btn" disabled={busy}>Hantar kepada semua ahli</button>
      </form>
    </section>
  )
}

function Inbox() {
  const all = useList(() => col('messages'))
  const [run, busy] = useAction()
  const list = { ...all, data: all.data && [...all.data].sort((a, b) => (b.status === 'new') - (a.status === 'new') || byTime('createdAt', -1)(a, b)) }
  return (
    <section className="stack"><h2>Peti cadangan & pertanyaan</h2>
      <Loaded list={list} empty="Tiada mesej.">{(d) => <div className="card list">{d.map((m) => (
        <div key={m.id} className="stack sm"><div className="row between"><h3>{m.subject}</h3>{m.status === 'new' && <span className="tag red">Baharu</span>}</div>
          <p className="pre">{m.body}</p><p className="small muted">{m.name}, {fShort(m.createdAt)}</p>
          <div className="row"><a className="btn alt sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>Balas</a>
            {m.status === 'new' && <button className="btn alt sm" disabled={busy} onClick={() => run(() => updateDoc(doc(db, 'messages', m.id), { status: 'done' }))}>Tandai selesai</button>}
            <Confirm className="btn danger sm" label="Padam" title="Padam mesej?" text="Mesej ini tidak boleh dikembalikan." yes="Padam" action={() => deleteDoc(doc(db, 'messages', m.id))} /></div></div>
      ))}</div>}</Loaded>
    </section>
  )
}
