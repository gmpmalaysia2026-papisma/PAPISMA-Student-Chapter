import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function QR({ value, alt }) {
  const [src, setSrc] = useState('')
  useEffect(() => { QRCode.toDataURL(value, { margin: 1, width: 640 }).then(setSrc) }, [value])
  return src ? <img src={src} alt={alt} /> : null
}
