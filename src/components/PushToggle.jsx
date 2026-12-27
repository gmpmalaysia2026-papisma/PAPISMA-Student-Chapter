import { useEffect, useState } from 'react'
import { disablePush, enablePush, pushState } from '../lib/push'
import { useAction } from './ui'

const TEXT = {
  on: 'Notifikasi aktif pada peranti ini.',
  off: 'Terima makluman program baharu, peringatan dan status ganjaran walaupun aplikasi ditutup.',
  denied: 'Notifikasi disekat. Benarkan semula dalam tetapan pelayar untuk laman ini.',
  'ios-install': 'Pada iPhone, pasang aplikasi dahulu: tekan Kongsi, pilih “Tambah ke Skrin Utama”, kemudian buka dari ikon itu.',
  unsupported: 'Pelayar ini tidak menyokong notifikasi. Cuba Chrome atau Edge.',
  unconfigured: 'Notifikasi peranti belum disediakan oleh admin. Makluman tetap dipaparkan dalam aplikasi.',
}
export default function PushToggle() {
  const [state, setState] = useState(null)
  const [run, busy] = useAction()
  useEffect(() => { pushState().then(setState) }, [])
  if (!state) return null
  return (
    <div className="card row between">
      <div style={{ flex: '1 1 220px' }}><h3>Notifikasi peranti</h3><p className="small muted">{TEXT[state]}</p></div>
      {state === 'off' && <button className="btn sm" disabled={busy} onClick={() => run(async () => setState(await enablePush()))}>{busy ? 'Sebentar…' : 'Hidupkan'}</button>}
      {state === 'on' && <button className="btn alt sm" disabled={busy} onClick={() => run(async () => setState(await disablePush()))}>Matikan</button>}
    </div>
  )
}
