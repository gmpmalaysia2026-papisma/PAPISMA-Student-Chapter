import { byTime, col, setRedemption, useList } from '../lib/data'
import { REDEEM_STATUS } from '../lib/constants'
import { fShort } from '../lib/format'
import { Confirm, Loaded, Tag, useAction } from '../components/ui'
import CrudList from './CrudList'

export default function RewardsAdmin() {
  const all = useList(() => col('redemptions'))
  const [run, busy] = useAction()
  const open = (r) => ['pending', 'ready'].includes(r.status)
  const list = { ...all, data: all.data && [...all.data].sort((a, b) => open(b) - open(a) || byTime('createdAt', -1)(a, b)) }
  return (
    <div className="stack lg">
      <h1>Ganjaran</h1>
      <section className="stack"><h2>Penebusan</h2>
        <Loaded list={list} empty="Belum ada penebusan.">{(d) => <div className="tablewrap"><table><thead><tr><th>Ahli</th><th>Ganjaran</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>{d.map((r) => (
          <tr key={r.id}><td><strong>{r.name}</strong><div className="small muted num">{r.memberNo}</div></td><td>{r.rewardTitle}<div className="small muted">{r.cost} mata, {fShort(r.createdAt)}</div></td><td><Tag of={REDEEM_STATUS} value={r.status} /></td>
            <td>{open(r) && <div className="row">
              {r.status === 'pending' && <button className="btn sm" disabled={busy} onClick={() => run(() => setRedemption(r, 'ready'), 'Ahli dimaklumkan.')}>Sedia</button>}
              <button className="btn alt sm" disabled={busy} onClick={() => run(() => setRedemption(r, 'collected'), 'Ditandai telah diambil.')}>Telah diambil</button>
              <Confirm className="btn danger sm" label="Batal" title="Batal penebusan?" text={`${r.cost} mata akan dipulangkan kepada ${r.name}.`} yes="Batalkan" action={() => setRedemption(r, 'cancelled')} done="Dibatalkan dan mata dipulangkan." />
            </div>}</td></tr>
        ))}</tbody></table></div>}</Loaded></section>
      <CrudList name="rewards" title="Senarai ganjaran" add="Tambah ganjaran" empty="Belum ada ganjaran. Contoh: baju-T, baucar buku, yuran kursus." image="reward" sort={(a, b) => a.cost - b.cost}
        fields={[{ name: 'title', label: 'Nama ganjaran' }, { name: 'desc', label: 'Keterangan', required: false }, { name: 'cost', label: 'Mata diperlukan', type: 'number', min: 1 },
          { name: 'stock', label: 'Stok', type: 'number' }, { name: 'image', label: 'Gambar', type: 'image' }, { name: 'active', label: 'Paparkan kepada ahli', type: 'checkbox', def: true }]}
        line={(r) => <><h3>{r.title}</h3><p className="small muted">{r.cost} mata, stok {r.stock}{!r.active && ', disembunyikan'}</p></>} />
    </div>
  )
}
