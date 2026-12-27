import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { claimModule, col, mine, passed, PASS, saveQuiz, useList } from '../lib/data'
import { safeUrl } from '../lib/format'
import { useSession } from '../lib/session'
import { useSite } from '../lib/site'
import { T } from '../components/Editable'
import Block, { Question } from '../components/Lesson'
import { Empty, Field, Modal, Spin, useAction } from '../components/ui'
import { MODULE_CATEGORIES, SERIES } from '../modules'

function useMine(name) {
  const { user } = useSession()
  const list = useList(() => mine(name, user?.uid), [user?.uid])
  return useMemo(() => Object.fromEntries((list.data ?? []).map((p) => [p.moduleId, p])), [list.data])
}

function ModuleCard({ m, progress, claim, onClaim }) {
  const { active } = useSession()
  const head = (
    <>
      <span className="row"><span className="tag green">{m.category}</span>{m.points > 0 && <span className="tag num">+{m.points} mata</span>}</span>
      <h3>{m.title}</h3>
      <p className="small muted">{m.desc}</p>
    </>
  )
  if (!m.url) {
    return (
      <Link className="card modcard" to={`/modul/${m.id}`}>{head}
        <p className="small modfoot">{progress ? <span className={`tag ${passed(progress) ? 'green' : 'amber'}`}>{progress.awarded ? 'Lulus, mata diterima' : `Markah terbaik ${progress.best}/${progress.total}`}</span> : `${m.minutes} minit, dengan kuiz`}</p>
      </Link>
    )
  }
  return (
    <article className="card modcard">{head}
      <div className="row modfoot">
        <a className="btn alt sm" href={safeUrl(m.url)} target="_blank" rel="noreferrer">Buka e-modul</a>
        {active && m.points > 0 && onClaim && (claim?.status === 'approved' ? <span className="tag green">Mata diterima</span>
          : claim?.status === 'pending' ? <span className="tag amber">Bukti sedang disemak</span>
            : <button type="button" className="btn sm" onClick={() => onClaim(m)}>{claim ? 'Hantar bukti baharu' : 'Tuntut mata'}</button>)}
      </div>
      {claim?.status === 'rejected' && <p className="small muted">Tuntutan ditolak: {claim.reason}</p>}
    </article>
  )
}

function SeriesCard({ s, modules, progress }) {
  const list = modules.filter((m) => m.series === s.id && !m.hidden)
  const done = list.filter((m) => passed(progress[m.id])).length
  if (!list.length) return null
  return (
    <Link className="card modcard" to={`/modul/siri/${s.id}`}>
      <span className="row"><span className="tag green">{s.category}</span><span className="tag num">{list.length} modul</span></span>
      <h3>{s.title}</h3>
      <p className="small muted">{s.desc}</p>
      <p className="small modfoot">{done ? `${done} daripada ${list.length} modul lulus` : 'Buka modul'}</p>
    </Link>
  )
}

export function SeriesPage() {
  const { id } = useParams()
  const { modules } = useSite()
  const progress = useMine('moduleProgress')
  const s = SERIES.find((x) => x.id === id)
  if (!s) return <Empty>Siri tidak ditemui. <Link to="/modul">Lihat semua e-modul</Link></Empty>
  if (!modules) return <Spin />
  return (
    <div className="stack">
      <Link to="/modul">Semua e-modul</Link>
      <h1>{s.title}</h1>
      <p className="muted">{s.desc}</p>
      <div className="grid">{modules.filter((m) => m.series === id && !m.hidden).map((m) => <ModuleCard key={m.id} m={m} progress={progress[m.id]} />)}</div>
    </div>
  )
}

function ClaimModal({ m, onClose }) {
  const { member } = useSession()
  const [run, busy] = useAction()
  const submit = (e) => {
    e.preventDefault()
    const file = e.target.proof.files[0]
    run(() => claimModule(m, member, file), 'Bukti dihantar. Mata ditambah selepas admin mengesahkannya.').then((ok) => ok && onClose())
  }
  return (
    <Modal title={`Tuntut ${m.points} mata`} onClose={onClose}>
      <p>Tamatkan {m.title}, kemudian muat naik tangkapan skrin sijil atau markah yang menunjukkan nama anda.</p>
      <form className="form" onSubmit={submit}>
        <Field label="Gambar bukti"><input name="proof" type="file" accept="image/*" required /></Field>
        <button className="btn" disabled={busy}>{busy ? 'Menghantar…' : 'Hantar bukti'}</button>
      </form>
    </Modal>
  )
}

export function ModuleTeaser() {
  const progress = useMine('moduleProgress')
  const { modules } = useSite()
  if (!modules) return <Spin />
  const shown = modules.filter((m) => !m.hidden)
  const pick = ['Fiqh Perubatan', 'Perubatan', 'Pergigian'].map((c) => shown.find((m) => m.category === c && !progress[m.id]) ?? shown.find((m) => m.category === c)).filter(Boolean)
  return <div className="grid">{SERIES.map((s) => <SeriesCard key={s.id} s={s} modules={modules} progress={progress} />)}{pick.map((m) => <ModuleCard key={m.id} m={m} progress={progress[m.id]} />)}</div>
}

export function Modules() {
  const [cat, setCat] = useState('')
  const [claiming, setClaiming] = useState(null)
  const progress = useMine('moduleProgress')
  const claims = useMine('moduleClaims')
  const { modules, editing } = useSite()
  const added = useList(() => col('emodules'))
  const all = [...(added.data ?? []).filter((m) => safeUrl(m.url)), ...(modules ?? []).filter((m) => !m.hidden && !m.series)]
  return (
    <div className="stack">
      <h1><T k="modulesTitle">E-modul</T></h1>
      <p className="muted"><T k="modulesText" multi>Belajar mengikut rentak sendiri. Ahli menerima mata sekali bagi setiap modul selepas lulus kuiz dengan markah 80% atau lebih.</T></p>
      {editing && <div><Link className="btn alt sm" to="/urus/modul">Urus e-modul</Link></div>}
      <div className="chips" role="group" aria-label="Kategori">{['', ...MODULE_CATEGORIES].map((c) => (
        <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c || 'Semua'}</button>
      ))}</div>
      <div className="grid">{modules && SERIES.filter((s) => !cat || s.category === cat).map((s) => <SeriesCard key={s.id} s={s} modules={modules} progress={progress} />)}{all.filter((m) => !cat || m.category === cat).map((m) => <ModuleCard key={m.id} m={m} progress={progress[m.id]} claim={claims[m.id]} onClaim={setClaiming} />)}</div>
      {claiming && <ClaimModal m={claiming} onClose={() => setClaiming(null)} />}
    </div>
  )
}

export function ModulePage() {
  const { id } = useParams()
  const { modules } = useSite()
  const { admin } = useSession()
  const meta = modules?.find((m) => m.id === id && (!m.hidden || admin))
  const [mod, setMod] = useState(null)
  const [failed, setFailed] = useState(false)
  const [step, setStep] = useState(0)
  const version = meta && (meta.body ?? 'asal')
  useEffect(() => {
    setMod(null)
    setFailed(false)
    setStep(0)
    meta?.load().then(setMod).catch(() => setFailed(true))
  }, [id, version])
  useEffect(() => { window.scrollTo(0, 0) }, [step])
  if (!modules) return <Spin />
  if (!meta) return <Empty>E-modul tidak ditemui. <Link to="/modul">Lihat semua e-modul</Link></Empty>
  if (failed) return <Empty>E-modul tidak dapat dimuatkan. Semak sambungan internet dan cuba lagi.</Empty>
  if (!mod) return <Spin />
  const last = mod.sections.length
  const series = SERIES.find((s) => s.id === meta.series)
  const section = mod.sections[step]
  return (
    <div className="narrow stack" style={{ maxWidth: 720 }}>
      <Link to={series ? `/modul/siri/${series.id}` : '/modul'}>{series ? series.title : 'Semua e-modul'}</Link>
      <div className="stack sm"><span className="row"><span className="tag green">{meta.category}</span>{meta.points > 0 && <span className="tag num">+{meta.points} mata</span>}</span><h1>{meta.title}</h1></div>
      {admin && <div><Link className="btn alt sm" to="/urus/modul">Sunting dalam panel pengurusan</Link></div>}
      <label className="field">Bahagian {step + 1} daripada {last + 1}
        <select value={step} onChange={(e) => setStep(Number(e.target.value))}>
          {mod.sections.map((s, i) => <option key={i} value={i}>{s.title}</option>)}
          <option value={last}>Kuiz</option>
        </select>
      </label>
      <div className="bar"><i style={{ width: `${((step + 1) / (last + 1)) * 100}%` }} /></div>
      {step === 0 && <div className="note"><strong>Selepas modul ini anda boleh:</strong><ul className="plain">{mod.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul></div>}
      {section ? (
        <article key={step} className="card stack lesson"><h2>{section.title}</h2>{section.blocks.map((b, i) => <Block key={i} b={b} id={`${id}-${step}-${i}`} />)}</article>
      ) : <Quiz key={id} module={meta} items={mod.quiz} />}
      <div className="row between">
        <button className="btn alt" disabled={step === 0} onClick={() => setStep(step - 1)}>Sebelum</button>
        {step < last && <button className="btn" onClick={() => setStep(step + 1)}>{step === last - 1 ? 'Mula kuiz' : 'Seterusnya'}</button>}
      </div>
      {mod.refs.length > 0 && <details className="card"><summary>Rujukan</summary><ul className="plain">{mod.refs.map(([t, u], i) => <li key={i}><a href={safeUrl(u)} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></details>}
      <p className="small muted">{mod.reviewedBy ? `Disemak oleh ${mod.reviewedBy}.` : mod.source ? `Kandungan asal: ${mod.source}.` : 'Kandungan ini belum disemak oleh pakar.'} Untuk pembelajaran sahaja; ikut arahan doktor dan fatwa negeri anda bagi kes sebenar.</p>
    </div>
  )
}

function Quiz({ module, items }) {
  const { user, active } = useSession()
  const prev = useMine('moduleProgress')[module.id]
  const [answers, setAnswers] = useState([])
  const [round, setRound] = useState(0)
  const [gained, setGained] = useState(0)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const score = answers.filter(Boolean).length
  const done = answers.length === items.length
  const pass = score / items.length >= PASS
  const save = async (s) => {
    // Kuiz yang disunting mungkin mempunyai bilangan soalan berbeza; simpan peratus yang lebih tinggi.
    const keep = prev && prev.best / prev.total > s / items.length
    setBusy(true)
    setFailed(false)
    try {
      setGained(await saveQuiz({ uid: user.uid, active, module, best: keep ? prev.best : s, total: keep ? prev.total : items.length, awarded: prev?.awarded }))
    } catch (e) { console.error(e); setFailed(true) } finally { setBusy(false) }
  }
  const answer = (ok) => {
    const next = [...answers, ok]
    setAnswers(next)
    if (next.length === items.length && user) save(next.filter(Boolean).length)
  }
  return (
    <section className="card stack lg">
      <h2>Kuiz</h2>
      {module.points > 0 && !prev?.awarded && !done && <div className="note">{active ? `Jawab sekurang-kurangnya ${Math.ceil(items.length * PASS)} daripada ${items.length} soalan dengan betul untuk menerima ${module.points} mata.`
        : user ? 'Mata diberikan kepada ahli yang telah diluluskan sahaja.' : <><Link to={`/masuk?next=/modul/${module.id}`}>Log masuk</Link> sebelum menjawab untuk menerima mata.</>}</div>}
      {items.map((q, i) => <Question key={`${round}-${i}`} item={q} onAnswer={answer} />)}
      {done && (
        <div className="points stack sm" role="status">
          <div><strong className="num">{score}/{items.length}</strong></div>
          <p>{pass ? 'Tahniah, anda lulus modul ini.' : 'Hampir. Ulang bahagian yang belum jelas, kemudian cuba lagi.'}</p>
          {gained > 0 && <p>+{gained} mata ditambah. <Link to="/ganjaran" style={{ color: 'inherit' }}>Lihat ganjaran</Link></p>}
          {!gained && prev?.awarded && <p className="small">Mata untuk modul ini sudah diterima.</p>}
          {failed && <p className="small">Markah tidak dapat disimpan. <button className="link" onClick={() => save(score)}>Cuba simpan semula</button></p>}
          <button className="btn alt" disabled={busy} onClick={() => { setAnswers([]); setGained(0); setRound(round + 1) }}>{busy ? 'Menyimpan…' : 'Cuba lagi'}</button>
        </div>
      )}
    </section>
  )
}
