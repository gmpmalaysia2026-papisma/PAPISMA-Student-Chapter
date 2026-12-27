import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { deleteDoc, doc, limit, orderBy, query, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { byTime, col, mine, redeemReward, useList } from '../lib/data'
import { REDEEM_STATUS } from '../lib/constants'
import { fShort } from '../lib/format'
import { useSession } from '../lib/session'
import { ManageLink, T } from '../components/Editable'
import { Confirm, Empty, Loaded, StoredImage, Tag, useAction } from '../components/ui'

export default function Rewards() {
  const { user, member, active } = useSession()
  const rewards = useList(() => col('rewards'))
  const mineR = useList(() => mine('redemptions', user?.uid), [user?.uid])
  const tx = useList(() => mine('pointTx', user?.uid), [user?.uid])
  const pts = member?.points ?? 0
  const list = { ...rewards, data: rewards.data?.filter((r) => r.active).sort((a, b) => a.cost - b.cost) }
  return (
    <div className="stack lg">
      <div className="stack">
        <h1><T k="rewardsTitle">Mata ganjaran</T></h1>
        <ManageLink to="/urus/ganjaran">Urus ganjaran</ManageLink>
        {member ? <div className="points"><strong className="num">{pts}</strong><div>mata boleh ditebus</div></div>
          : <div className="note"><T k="rewardsText" multi>Hadiri program dan lulus e-modul untuk mengumpul mata, kemudian tebus ganjaran di bawah.</T> <Link to={user ? '/daftar' : '/masuk?next=/ganjaran'}>{user ? 'Lengkapkan pendaftaran' : 'Log masuk'}</Link></div>}
      </div>
      <section className="stack">
        <h2>Ganjaran</h2>
        <Loaded list={list} empty="Senarai ganjaran akan diumumkan tidak lama lagi.">
          {(d) => <div className="grid">{d.map((r) => (
            <article key={r.id} className="card event">
              <div className="poster">{r.hasImage ? <StoredImage id={`reward_${r.id}`} alt={r.title} /> : <img className="blank" src="./logo-mark.png" alt="" />}</div>
              <div className="txt">
                <h3>{r.title}</h3><p className="small muted">{r.desc}</p>
                <div className="row"><span className="tag green num">{r.cost} mata</span><span className={`tag ${r.stock ? '' : 'red'}`}>{r.stock ? `${r.stock} unit lagi` : 'Habis'}</span></div>
                {active && r.stock > 0 && (pts >= r.cost
                  ? <Confirm label="Tebus" title={`Tebus ${r.title}?`} text={`${r.cost} mata akan ditolak. Baki selepas ini ${pts - r.cost} mata.`} yes="Tebus sekarang" action={() => redeemReward(r, member)} done="Penebusan berjaya. AJK akan maklumkan apabila sedia." />
                  : <div className="stack sm"><div className="bar"><i style={{ width: `${(pts / r.cost) * 100}%` }} /></div><p className="small muted">Perlu {r.cost - pts} mata lagi</p></div>)}
              </div>
            </article>
          ))}</div>}
        </Loaded>
      </section>
      {member && <div className="grid two">
        <section className="stack"><h2>Penebusan saya</h2>
          <Loaded list={mineR} empty="Belum ada penebusan.">{(d) => <div className="card list">{[...d].sort(byTime('createdAt', -1)).map((r) => (
            <div key={r.id} className="row between"><div><h3>{r.rewardTitle}</h3><p className="small muted">{fShort(r.createdAt)}</p></div><Tag of={REDEEM_STATUS} value={r.status} /></div>
          ))}</div>}</Loaded></section>
        <section className="stack"><h2>Sejarah mata</h2>
          <Loaded list={tx} empty="Mata pertama anda menunggu di program akan datang.">{(d) => <div className="card list">{[...d].sort(byTime('createdAt', -1)).map((t) => (
            <div key={t.id} className="row between"><div><h3>{t.note}</h3><p className="small muted">{fShort(t.createdAt)}</p></div><strong className="num">{t.amount > 0 ? '+' : ''}{t.amount}</strong></div>
          ))}</div>}</Loaded></section>
      </div>}
      {active && <Leaderboard me={member} />}
    </div>
  )
}

function Leaderboard({ me }) {
  const top = useList(() => query(col('leaderboard'), orderBy('earned', 'desc'), limit(20)))
  const [run, busy] = useAction()
  const ref = doc(db, 'leaderboard', me.uid)
  const entry = { name: me.name, campus: me.campus, earned: me.earned }
  const key = 'papisma-leaderboard'
  const joined = localStorage.getItem(key) === '1' || top.data?.some((r) => r.id === me.uid)
  // Segarkan kedudukan sendiri apabila mata berubah.
  useEffect(() => {
    if (joined) setDoc(doc(db, 'leaderboard', me.uid), { name: me.name, campus: me.campus, earned: me.earned }).catch((e) => console.warn(e))
  }, [joined, me.uid, me.name, me.campus, me.earned])
  const toggle = () => run(async () => {
    if (joined) { localStorage.removeItem(key); await deleteDoc(ref) } else { localStorage.setItem(key, '1'); await setDoc(ref, entry) }
  }, joined ? 'Nama anda dikeluarkan daripada papan mata.' : 'Anda kini dalam papan mata.')
  return (
    <section className="stack">
      <div className="row between"><h2>Papan mata</h2><button className="btn alt sm" disabled={busy || !top.data} onClick={toggle}>{joined ? 'Sembunyikan nama saya' : 'Sertai papan mata'}</button></div>
      <p className="small muted">Mengikut jumlah mata yang pernah dikumpul. Hanya ahli yang memilih untuk menyertai dipaparkan.</p>
      {top.data?.length ? <div className="card list">{top.data.map((r, i) => (
        <div key={r.id} className="row between"><div><h3>{i + 1}. {r.name}</h3><p className="small muted">{r.campus}</p></div><strong className="num">{r.earned}</strong></div>
      ))}</div> : <Empty>Jadi yang pertama dalam papan mata.</Empty>}
    </section>
  )
}
