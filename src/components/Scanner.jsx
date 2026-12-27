import { useEffect, useRef, useState } from 'react'
import QrScanner from 'qr-scanner'

/** Pengimbas kamera. `onCode` dipanggil sekali bagi setiap kod berbeza dalam 4 saat. */
export default function Scanner({ onCode }) {
  const video = useRef()
  const cb = useRef(onCode)
  const [error, setError] = useState('')
  useEffect(() => { cb.current = onCode })
  useEffect(() => {
    let last = ''
    let lastAt = 0
    const s = new QrScanner(video.current, ({ data }) => {
      if (data === last && Date.now() - lastAt < 4000) return
      last = data
      lastAt = Date.now()
      cb.current(data)
    }, { highlightScanRegion: true, preferredCamera: 'environment' })
    s.start().catch(() => setError('Kamera tidak dapat dibuka. Benarkan akses kamera dalam tetapan pelayar.'))
    return () => s.destroy()
  }, [])
  return <>{error && <div className="note red">{error}</div>}<video ref={video} muted playsInline /></>
}
