import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { enablePush, pushState, syncPush } from '../lib/push'
import { useAction } from './ui'

const KEY = 'papisma-push-later'
const WEEK = 7 * 24 * 3600 * 1000
const TEXT = {
  off: 'Terima makluman program, peringatan dan pengumuman terus pada peranti ini, walaupun aplikasi ditutup.',
  'ios-install': 'Pasang aplikasi dahulu: dalam Safari, tekan Kongsi, pilih “Tambah ke Skrin Utama”, kemudian buka dari ikon itu dan hidupkan notifikasi.',
}

/** Ajakan kepada pengguna yang sudah log masuk. Pelayar hanya membenarkan permintaan izin selepas butang ditekan. */
export default function PushPrompt() {
  const { pathname } = useLocation()
  const [state, setState] = useState(null)
  const [later, setLater] = useState(() => Date.now() - Number(localStorage.getItem(KEY) || 0) < WEEK)
  const [run, busy] = useAction()
  // Disemak semula apabila halaman bertukar kerana notifikasi juga boleh dihidupkan di halaman Akaun.
  useEffect(() => { pushState().then(setState) }, [pathname])
  useEffect(() => { syncPush() }, [])
  if (later || !TEXT[state] || ['/akaun', '/notifikasi'].includes(pathname)) return null
  return (
    <section className="card row between" aria-label="Hidupkan notifikasi" style={{ marginBottom: 20 }}>
      <div style={{ flex: '1 1 240px' }}><h3>Hidupkan notifikasi</h3><p className="small muted">{TEXT[state]}</p></div>
      <div className="row">
        {state === 'off' && <button className="btn sm" disabled={busy} onClick={() => run(async () => setState(await enablePush()))}>{busy ? 'Sebentar…' : 'Hidupkan'}</button>}
        <button className="btn alt sm" onClick={() => { localStorage.setItem(KEY, Date.now()); setLater(true) }}>Nanti</button>
      </div>
    </section>
  )
}
