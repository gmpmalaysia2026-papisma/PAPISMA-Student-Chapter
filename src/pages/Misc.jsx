import { useEffect, useState, lazy, Suspense } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { addDoc, query, serverTimestamp, where } from 'firebase/firestore'
import { checkIn, col, ensureCertificates, useList, useOne } from '../lib/data'
import { download, fDate, fShort, safeUrl, toDate } from '../lib/format'
import { certNo, certPdf } from '../lib/cert-lazy'
import { useSession } from '../lib/session'
import { site } from '../config'
import { ManageLink, T } from '../components/Editable'
import { Empty, Field, Loaded, Spin, StoredImage, useAction } from '../components/ui'
import PushToggle from '../components/PushToggle'

const Scanner = lazy(() => import('../components/Scanner'))

/** Kod QR program ialah pautan `#/hadir/<id>?k=<kod>`. */
export function parseCheckInQr(text) {
  const m = /#\/hadir\/([\w-]+)\?k=([A-Z0-9]+)/.exec(text)
  return m && { id: m[1], code: m[2] }
}

export function CheckIn() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { user } = useSession()
  const ev = useOne(`events/${id}`)
  const [code, setCode] = useState(params.get('k') ?? '')
  const [scan, setScan] = useState(false)
  const [result, setResult] = useState(null)
  const [run, busy] = useAction()
  const submit = (c) => run(async () => setResult(await checkIn(id, user.uid, c.trim().toUpperCase())))
  if (ev === undefined) return <Spin />
  if (!ev) return <Empty>Program tidak ditemui.</Empty>
  if (result) {
    return (
      <div className="card narrow stack" style={{ textAlign: 'center' }}>
        <h1>Kehadiran direkodkan</h1>
        <p><strong>{result.name}</strong>, {result.title}</p>
        <div className="points"><strong className="num">+{result.points}</strong><div>mata ditambah</div></div>
        {ev.certEnabled && <p className="muted">E-sijil anda dijana secara automatik selepas program tamat.</p>}
        <Link className="btn" to="/akaun">Ke akaun saya</Link>
      </div>
    )
  }
  return (
    <div className="card narrow stack">
      <div><h1>Rekod kehadiran</h1><p className="muted">{ev.title}</p></div>
      {scan ? (
        <Suspense fallback={<Spin />}><Scanner onCode={(t) => {
          const q = parseCheckInQr(t)
          if (q?.id === id) { setScan(false); setCode(q.code); submit(q.code) }
        }} /></Suspense>
      ) : <button className="btn" onClick={() => setScan(true)}>Imbas kod QR</button>}
      <form className="form" onSubmit={(e) => { e.preventDefault(); submit(code) }}>
        <Field label="Atau taip kod kehadiran"><input required autoCapitalize="characters" autoComplete="off" maxLength={12} value={code} onChange={(e) => setCode(e.target.value)} /></Field>
        <button className="btn alt" disabled={busy}>{busy ? 'Menyemak…' : 'Sahkan kehadiran'}</button>
      </form>
      <p className="small muted">Belum mendaftar? <Link to={`/program/${id}`}>Sertai program dahulu</Link></p>
    </div>
  )
}

export function Certificate({ settings }) {
  const { id } = useParams()
  const { user } = useSession()
  const cert = useOne(`certificates/${id}`)
  const mineReg = useOne(user && id.endsWith(user.uid) ? `registrations/${id}` : null)
  const ev = useOne(mineReg && !cert ? `events/${mineReg.eventId}` : null)
  const [no, setNo] = useState('')
  const [run, busy] = useAction()
  useEffect(() => { if (cert) certNo(cert).then(setNo) }, [cert])
  // Pemilik membuka sijil sebelum ia sempat dijana: jana sekarang.
  useEffect(() => { if (cert === null && mineReg && ev) ensureCertificates(user.uid, [mineReg], [ev], []).catch((e) => console.error(e)) }, [cert, mineReg, ev, user])
  if (cert === undefined) return <Spin />
  if (!cert) return <div className="narrow"><Empty>Sijil tidak ditemui. Semak semula pautan atau kod QR.</Empty></div>
  return (
    <div className="card narrow stack">
      <span><span className="tag green">Sijil sah</span></span>
      <h1>{cert.name}</h1>
      <p>{cert.certText || 'telah menyertai dan menghadiri program'}</p>
      <dl className="facts">
        <div><dt>Program</dt><dd>{cert.eventTitle}</dd></div>
        <div><dt>Tarikh</dt><dd>{fDate(cert.eventDate)}</dd></div>
        <div><dt>Tempat</dt><dd>{cert.venue}</dd></div>
        <div><dt>No. rujukan</dt><dd className="num">{no}</dd></div>
        <div><dt>Dikeluarkan oleh</dt><dd>{site.name}</dd></div>
      </dl>
      <button className="btn" disabled={busy || settings === undefined} onClick={() => run(async () => {
        const pdf = await certPdf(cert, settings ?? {})
        download(`Sijil ${cert.eventTitle.replace(/[\\/:*?"<>|]/g, '')}.pdf`, pdf.output('blob'))
      })}>{busy ? 'Menjana PDF…' : 'Muat turun PDF'}</button>
    </div>
  )
}

export function Notifications({ inbox }) {
  const [since] = useState(inbox.seen)
  const { markSeen, loading } = inbox
  useEffect(() => { if (!loading) markSeen() }, [loading])
  const { user } = useSession()
  return (
    <div className="narrow stack">
      <h1>Notifikasi</h1>
      {user && <PushToggle />}
      {loading ? <Spin /> : inbox.items.length ? <div className="card list">{inbox.items.map((n) => {
        const inner = <><div className="row between"><h3>{n.title}</h3>{toDate(n.createdAt) > since && <span className="tag red">Baharu</span>}</div><p className="pre">{n.body}</p><p className="small muted">{fShort(n.createdAt)}</p></>
        const style = { textDecoration: 'none', color: 'inherit' }
        if (n.url?.startsWith('#/')) return <Link key={n.id} to={n.url.slice(1)} style={style}>{inner}</Link>
        return safeUrl(n.url) ? <a key={n.id} href={safeUrl(n.url)} target="_blank" rel="noreferrer" style={style}>{inner}</a> : <div key={n.id}>{inner}</div>
      })}</div> : <Empty>Belum ada notifikasi.</Empty>}
    </div>
  )
}

export function About() {
  const list = useList(() => col('committee'))
  const sorted = { ...list, data: list.data && [...list.data].sort((a, b) => a.order - b.order) }
  return (
    <div className="stack lg">
      <div className="stack narrow" style={{ marginInline: 0 }}><h1><T k="aboutTitle">Organisasi</T></h1>
        <p className="pre"><T k="about" multi>{`${site.name} menghimpunkan pelajar bidang kesihatan untuk berkhidmat kepada masyarakat melalui program kesihatan, kebajikan dan pembangunan diri.`}</T></p></div>
      <section className="stack"><h2><T k="committeeTitle">Jawatankuasa</T></h2><ManageLink to="/urus/kandungan">Urus jawatankuasa</ManageLink>
        <Loaded list={sorted} empty="Senarai jawatankuasa akan dikemas kini.">{(d) => <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>{d.map((c) => (
          <article key={c.id} className="card stack sm" style={{ textAlign: 'center', justifyItems: 'center' }}>
            <div className="poster" style={{ width: 92, aspectRatio: 1, borderRadius: '50%' }}>{c.hasImage ? <StoredImage id={`committee_${c.id}`} alt="" /> : <strong>{c.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}</strong>}</div>
            <h3>{c.name}</h3><p className="small">{c.role}</p><p className="small muted">{c.campus}</p>
          </article>
        ))}</div>}</Loaded></section>
    </div>
  )
}

export function Resources() {
  const { active, staff } = useSession()
  const all = active || staff
  const list = useList(() => (all ? col('resources') : query(col('resources'), where('membersOnly', '==', false))), [all])
  return (
    <div className="stack">
      <h1><T k="resourcesTitle">Bahan rujukan</T></h1>
      <ManageLink to="/urus/kandungan">Urus bahan rujukan</ManageLink>
      {!all && <p className="muted">Sesetengah bahan hanya dipaparkan kepada ahli yang log masuk.</p>}
      <Loaded list={list} empty="Belum ada bahan dikongsi.">{(d) => <div className="card list">{[...d].sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title)).map((r) => (
        <div key={r.id} className="row between"><div><h3>{r.title}</h3><p className="small muted">{r.category}{r.membersOnly && ', ahli sahaja'}</p></div>{safeUrl(r.url) && <a className="btn alt sm" href={safeUrl(r.url)} target="_blank" rel="noreferrer">Buka</a>}</div>
      ))}</div>}</Loaded>
    </div>
  )
}

export function Contact({ settings }) {
  const { user, member } = useSession()
  const [sent, setSent] = useState(false)
  const [run, busy] = useAction()
  const submit = (e) => {
    e.preventDefault()
    const { subject, body } = e.target
    run(async () => {
      await addDoc(col('messages'), { uid: user.uid, name: member?.name || user.email, email: user.email, subject: subject.value.trim(), body: body.value.trim(), status: 'new', createdAt: serverTimestamp() })
      setSent(true)
    })
  }
  return (
    <div className="card narrow stack">
      <h1><T k="contactTitle">{'Cadangan & pertanyaan'}</T></h1>
      {sent ? <div className="note">Mesej diterima. AJK akan membalas ke {user.email}.</div> : (
        <form className="form" onSubmit={submit}>
          <Field label="Tajuk"><input name="subject" required minLength={3} maxLength={150} /></Field>
          <Field label="Mesej"><textarea name="body" required minLength={5} maxLength={3000} rows={6} /></Field>
          <button className="btn" disabled={busy}>Hantar</button>
        </form>
      )}
      {settings?.email && <p className="small muted">Atau emel terus ke <a href={`mailto:${settings.email}`}>{settings.email}</a></p>}
    </div>
  )
}

export function Privacy({ settings }) {
  return (
    <article className="narrow stack">
      <h1>Notis privasi</h1>
      <p className="pre"><T k="privacyCollect" multi>{`${site.name} mengumpul nama, emel, nombor telefon, tarikh lahir, negeri asal, alamat, kampus, jurusan dan semester anda untuk mengurus keahlian, penyertaan program, e-modul, sijil dan ganjaran. Pemohon akses admin pula memberi nama, emel, nombor telefon dan jawatan.`}</T></p>
      <h2>Siapa yang boleh melihatnya</h2>
      <p className="pre"><T k="privacyWho" multi>Profil penuh hanya boleh dilihat oleh anda dan admin. AJK program melihat nama, nombor ahli dan kampus peserta. Sesiapa yang memegang pautan atau kod QR sijil boleh melihat nama dan butiran program pada sijil itu.</T></p>
      <h2>Di mana ia disimpan</h2>
      <p className="pre"><T k="privacyStore" multi>Data disimpan dalam Google Firebase, dengan salinan rekod dalam Google Sheets milik persatuan. Maklumat anda tidak dijual atau dikongsi untuk pengiklanan.</T></p>
      <h2>Hak anda</h2>
      <p>Anda boleh membetulkan profil sendiri pada bila-bila masa, menarik balik persetujuan, atau meminta data dipadam melalui <Link to="/hubungi">borang pertanyaan</Link>{settings?.email && <> atau {settings.email}</>}. Pemadaman akan menamatkan keahlian.</p>
    </article>
  )
}
