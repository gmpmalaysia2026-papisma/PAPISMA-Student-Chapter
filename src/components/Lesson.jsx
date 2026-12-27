import { useState } from 'react'
import { Field } from './ui'

const TAGS = { B: 'b', I: 'i', BR: 'br', UL: 'ul', OL: 'ol', LI: 'li', SMALL: 'small' }
const toReact = (nodes) => [...nodes].map((n, i) => {
  if (n.nodeType === 3) return n.data
  const Tag = TAGS[n.nodeName]
  if (!Tag) return n.nodeType === 1 ? n.textContent : null
  return Tag === 'br' ? <br key={i} /> : <Tag key={i}>{toReact(n.childNodes)}</Tag>
})
/** Teks dengan format ringkas. Hanya tag dalam TAGS dibenarkan; atribut dan tag lain dibuang. */
const Rich = ({ children }) => (/[<&]/.test(children) ? toReact(new DOMParser().parseFromString(children, 'text/html').body.childNodes) : children)

export default function Block({ b, id }) {
  const [k] = Object.keys(b)
  const v = b[k]
  switch (k) {
    case 'p': return <div><Rich>{v}</Rich></div>
    case 'tip': return <div className="note"><Rich>{v}</Rich></div>
    case 'list': return <ul className="plain">{v.map((x, i) => <li key={i}><Rich>{x}</Rich></li>)}</ul>
    case 'steps': return <ol className="plain">{v.map((x, i) => <li key={i}><Rich>{x}</Rich></li>)}</ol>
    case 'acc': return <div>{v.map((x, i) => <details key={i} className="acc"><summary><Rich>{x.t}</Rich></summary><div><Rich>{x.b}</Rich></div></details>)}</div>
    case 'quote': return <figure className="quote"><figcaption>{v.k}</figcaption><blockquote>“<Rich>{v.t}</Rich>”</blockquote><cite>{v.s}</cite></figure>
    case 'box': return <div className="lbox stack sm"><h3>{v.t}</h3><div><Rich>{v.b}</Rich></div></div>
    case 'table': return <div className="tablewrap"><table><thead><tr>{v[0]?.c.map((x, i) => <th key={i}>{x}</th>)}</tr></thead><tbody>{v.slice(1).map((r, i) => <tr key={i}>{r.c.map((x, j) => <td key={j}>{x}</td>)}</tr>)}</tbody></table></div>
    case 'flip': return <div className="flips">{v.map((x, i) => <Flip key={i} x={x} />)}</div>
    case 'tabs': return <Tabs items={v} />
    case 'sort': return <Sort v={v} />
    case 'checklist': return <Checklist items={v} id={id} />
    case 'reflect': return <Reflect prompt={v} id={id} />
    case 'figure': return v === 'tree' ? <Tree /> : <Pillars />
    case 'semak': return <div className="stack sm"><h3>Semak faham</h3><Question item={v} /></div>
    case 'kes': return <div className="stack sm"><h3>Kes</h3><Question item={v} /></div>
    default: return null
  }
}

function Flip({ x }) {
  const [on, setOn] = useState(false)
  return <button type="button" className={`flip ${on ? 'on' : ''}`} aria-expanded={on} onClick={() => setOn(!on)}><strong><Rich>{x.t}</Rich></strong>{on ? <span><Rich>{x.b}</Rich></span> : <small>Tekan untuk lihat</small>}</button>
}

function Tabs({ items }) {
  const [at, setAt] = useState(0)
  return (
    <div className="stack sm">
      <div className="chips">{items.map((x, i) => <button key={i} type="button" aria-pressed={i === at} onClick={() => setAt(i)}><Rich>{x.t}</Rich></button>)}</div>
      <div className="lbox" aria-live="polite"><Rich>{items[at].b}</Rich></div>
    </div>
  )
}

function Sort({ v }) {
  const [tries, setTries] = useState({})
  const [order] = useState(() => v.i.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i))
  const solved = (i) => tries[i]?.includes(v.i[i].b)
  const done = v.i.every((_, i) => solved(i))
  return (
    <div className="stack sm">
      <h3>{v.q}</h3>
      {order.map((i) => (
        <div key={i} className="lbox stack sm"><span>{v.i[i].t}</span>
          <div className="row">{v.k.map((name, n) => {
            const tried = tries[i]?.includes(n)
            return <button key={n} type="button" className={`opt ${tried ? (n === v.i[i].b ? 'right' : 'wrong') : ''}`} disabled={solved(i) || tried} onClick={() => setTries({ ...tries, [i]: [...(tries[i] ?? []), n] })}>{name}</button>
          })}</div>
        </div>
      ))}
      <div role="status">{done && <div className="note row between"><span>Selesai. {v.i.filter((x, i) => tries[i][0] === x.b).length} daripada {v.i.length} betul pada cubaan pertama.</span><button type="button" className="link" onClick={() => setTries({})}>Ulang</button></div>}</div>
    </div>
  )
}

// Catatan peribadi pelajar kekal dalam peranti sahaja.
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(`papisma-nota-${key}`)) ?? fallback } catch { return fallback } }
const write = (key, value) => { try { localStorage.setItem(`papisma-nota-${key}`, JSON.stringify(value)) } catch { /* storan penuh atau disekat */ } }

function Checklist({ items, id }) {
  const [on, setOn] = useState(() => read(id, []))
  const toggle = (i) => { const next = on.includes(i) ? on.filter((x) => x !== i) : [...on, i]; setOn(next); write(id, next) }
  return (
    <div className="stack sm">
      {items.map((x, i) => <label key={i} className="check"><input type="checkbox" checked={on.includes(i)} onChange={() => toggle(i)} /><span>{x}</span></label>)}
      <p className="small muted">{on.length} daripada {items.length} ditandakan</p>
    </div>
  )
}

function Reflect({ prompt, id }) {
  const [text, setText] = useState(() => read(id, ''))
  return <Field label={`Muhasabah: ${prompt}`} hint="Disimpan dalam peranti ini sahaja."><textarea rows={4} maxLength={3000} value={text} onChange={(e) => { setText(e.target.value); write(id, e.target.value) }} /></Field>
}

function Figure({ parts, label, viewBox, children }) {
  const [at, setAt] = useState(0)
  return (
    <div className="stack sm">
      <svg className="figure" viewBox={viewBox} role="img" aria-label={label}>{children(at, setAt)}</svg>
      <div className="chips">{parts.map(([t], i) => <button key={t} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{t}</button>)}</div>
      <div className="lbox" aria-live="polite">{parts[at][1]}</div>
    </div>
  )
}
const TREE = [
  ['Daun dan buah', 'Akhlak dan amal soleh. Hasil yang dilihat dan dinikmati orang lain. Buah yang manis lahir daripada pokok yang sihat.'],
  ['Batang', 'Ibadah dan syariat. Menegakkan pokok dan menyalurkan kekuatan dari akar ke dahan.'],
  ['Akar', 'Aqidah. Tersembunyi tetapi paling penting. Jika akar lemah, ribut kecil pun boleh menumbangkan pokok. Aqidah yang kukuh menjadikan iman tidak goyah walau diuji.'],
]
const Tree = () => (
  <Figure parts={TREE} label="Pokok iman" viewBox="0 0 200 240">{(at, set) => <>
    <g opacity={at === 0 ? 1 : 0.35} onClick={() => set(0)}><circle cx="60" cy="90" r="32" fill="#256e30" /><circle cx="140" cy="90" r="32" fill="#256e30" /><circle cx="100" cy="70" r="55" fill="#3d8a48" />{[[80, 60], [125, 75], [100, 100]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#b8121a" />)}</g>
    <rect opacity={at === 1 ? 1 : 0.35} onClick={() => set(1)} x="90" y="110" width="20" height="70" rx="6" fill="#7d5200" />
    <path d="M10 180H190" stroke="#7d5200" strokeWidth="3" />
    <path opacity={at === 2 ? 1 : 0.35} onClick={() => set(2)} d="M100 182V225M100 185Q70 200 45 225M100 185Q130 200 155 225M100 195Q80 215 70 235M100 195Q120 215 130 235" stroke="#7d5200" strokeWidth="6" strokeLinecap="round" fill="none" />
  </>}</Figure>
)
const PILLARS = [
  ['Syahadah', 'Syarat diterima semua amalan lain; asas binaan.'], ['Solat', 'Penghubung hamba dengan Tuhan; amalan pertama dihisab.'],
  ['Zakat', 'Menyuburkan dan memberkati harta, menyucikan diri.'], ['Haji', 'Wajib disegerakan bagi yang mampu; haji mabrur sebaik-baik jihad.'],
  ['Puasa', 'Mengekang syahwat, menghindar maksiat, meninggikan darjat.'],
]
const Pillars = () => (
  <Figure parts={PILLARS} label="Binaan Islam lima tiang" viewBox="0 0 220 190">{(at, set) => <>
    <path d="M110 10L210 60H10z" fill="#256e30" /><text x="110" y="50" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="16">ISLAM</text>
    {PILLARS.map(([t], i) => <g key={t} onClick={() => set(i)}><rect x={22 + i * 38} y="66" width="24" height="104" rx="4" fill={i === at ? '#b0cb58' : '#eaf2dc'} stroke="#256e30" /><text x={34 + i * 38} y="121" fontSize="11" textAnchor="middle" transform={`rotate(-90 ${34 + i * 38} 118)`} fill="#184d21" fontWeight="700">{t}</text></g>)}
    <rect x="8" y="170" width="204" height="16" rx="3" fill="#184d21" />
  </>}</Figure>
)

export function Question({ item, onAnswer }) {
  const [picked, setPicked] = useState(null)
  // Susunan pilihan dirawak supaya kedudukan jawapan tidak boleh dihafal.
  const [order] = useState(() => item.o.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i))
  const pick = (i) => { setPicked(i); onAnswer?.(i === item.a) }
  return (
    <div className="stack sm">
      <p><strong>{item.q}</strong></p>
      {order.map((i) => (
        <button key={i} type="button" disabled={picked !== null} onClick={() => pick(i)}
          className={`opt ${picked === null ? '' : i === item.a ? 'right' : i === picked ? 'wrong' : ''}`}>{item.o[i]}</button>
      ))}
      <div role="status">{picked !== null && <p className={`note ${picked === item.a ? '' : 'amber'}`}><strong>{picked === item.a ? 'Betul. ' : 'Belum tepat. '}</strong>{item.e}</p>}</div>
    </div>
  )
}
