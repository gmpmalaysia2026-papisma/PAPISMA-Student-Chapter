import { Link, useNavigate } from 'react-router-dom'
import { query, where } from 'firebase/firestore'
import { byTime, col, useList } from '../lib/data'
import { fShort, toDate } from '../lib/format'
import { useSite } from '../lib/site'
import { useSession } from '../lib/session'
import { Empty } from '../components/ui'

const Stat = ({ n, label, to }) => <Link className="card" to={to}><strong className="num">{n ?? '…'}</strong><span className="small muted">{label}</span></Link>

export default function Dashboard() {
  const { admin } = useSession()
  const { setEditing } = useSite()
  const nav = useNavigate()
  const members = useList(() => (admin ? col('members') : null), [admin])
  const events = useList(() => col('events'))
  const redemptions = useList(() => query(col('redemptions'), where('status', '==', 'pending')))
  const requests = useList(() => (admin ? query(col('adminRequests'), where('status', '==', 'pending')) : null), [admin])
  const claims = useList(() => (admin ? query(col('moduleClaims'), where('status', '==', 'pending')) : null), [admin])
  const messages = useList(() => query(col('messages'), where('status', '==', 'new')))
  const m = members.data
  const active = m?.filter((x) => x.status === 'active')
  const soon = events.data?.filter((e) => toDate(e.endAt) > new Date()).sort(byTime('startAt'))
  return (
    <div className="stack">
      <div className="row between"><h1>Ringkasan</h1>{admin && <button className="btn" onClick={() => { setEditing(true); nav('/') }}>Sunting laman</button>}</div>
      <div className="stats">
        {admin && <Stat n={m?.filter((x) => x.status === 'pending').length} label="Permohonan ahli" to="/urus/ahli" />}
        {admin && <Stat n={requests.data?.length} label="Permohonan admin" to="/urus/tetapan" />}
        {admin && <Stat n={claims.data?.length} label="Tuntutan e-modul" to="/urus/modul" />}
        {admin && <Stat n={active?.length} label="Ahli aktif" to="/urus/ahli" />}
        <Stat n={soon?.length} label="Program akan datang" to="/urus/program" />
        <Stat n={redemptions.data?.length} label="Penebusan perlu diproses" to="/urus/ganjaran" />
        <Stat n={messages.data?.length} label="Mesej baharu" to="/urus/kandungan" />
      </div>
      <div className="grid two">
        <section className="card stack"><h2>Program seterusnya</h2>
          {soon?.length ? <div className="list">{soon.slice(0, 5).map((e) => (
            <Link key={e.id} to={`/urus/program/${e.id}`} className="row between" style={{ textDecoration: 'none', color: 'inherit' }}><div><h3>{e.title}</h3><p className="small muted">{fShort(e.startAt)}</p></div><span className="num">{e.registeredCount}{e.capacity ? `/${e.capacity}` : ''}</span></Link>
          ))}</div> : <Empty>Tiada program. <Link to="/urus/program">Tambah program</Link></Empty>}
        </section>
        {admin && active?.length > 0 && <Bars title="Ahli aktif mengikut kampus" rows={active} by="campus" />}
        {admin && active?.length > 0 && <Bars title="Ahli aktif mengikut negeri asal" rows={active} by="stateOrigin" />}
      </div>
    </div>
  )
}

function Bars({ title, rows, by }) {
  const counts = [...rows.reduce((m, r) => m.set(r[by], (m.get(r[by]) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1])
  const top = counts.slice(0, 8)
  const rest = counts.slice(8).reduce((n, [, c]) => n + c, 0)
  if (rest) top.push(['Lain-lain', rest])
  const max = Math.max(...top.map(([, c]) => c))
  return (
    <section className="card stack"><h2>{title}</h2>
      {top.map(([k, c]) => <div key={k} className="hbar"><span>{k}</span><div className="bar"><i style={{ width: `${(c / max) * 100}%` }} /></div><strong className="num">{c}</strong></div>)}
    </section>
  )
}
