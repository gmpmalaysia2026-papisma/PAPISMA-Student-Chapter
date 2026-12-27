import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { site } from '../config'
import { loadImage } from './data'
import { fDate } from './format'

export const certUrl = (id) => `${location.origin}${location.pathname}#/sijil/${id}`

/** Nombor rujukan pendek yang sentiasa sama untuk sijil yang sama. */
export async function certNo(cert) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(cert.id))
  const hex = [...new Uint8Array(h)].slice(0, 4).map((b) => b.toString(16).padStart(2, '0')).join('')
  return `${site.memberPrefix}-SIJIL-${hex.toUpperCase()}`
}

async function imageData(url) {
  const blob = await (await fetch(url)).blob()
  return new Promise((ok, fail) => {
    const r = new FileReader()
    r.onload = () => ok(r.result)
    r.onerror = fail
    r.readAsDataURL(blob)
  })
}

export async function certPdf(cert, settings = {}) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const W = 297
  const green = [36, 110, 48]
  const center = (txt, y, size, font = 'helvetica', style = 'normal', color = [40, 56, 52], maxW = 220) => {
    pdf.setFont(font, style).setTextColor(...color)
    let s = size
    let lines
    // Nama atau tajuk panjang: kecilkan dahulu, kemudian pecahkan kepada dua baris.
    do { pdf.setFontSize(s); lines = pdf.splitTextToSize(txt, maxW); s -= 1 } while (lines.length > 2 && s > 9)
    pdf.text(lines, W / 2, y, { align: 'center' })
    return y + (lines.length - 1) * (s + 1) * 0.41
  }

  // Jalur tiga warna mengikut logo PSC.
  for (const y of [0, 204]) {
    pdf.setFillColor(...green).rect(0, y, W * 0.6, 6, 'F')
    pdf.setFillColor(168, 208, 80).rect(W * 0.6, y, W * 0.25, 6, 'F')
    pdf.setFillColor(192, 24, 30).rect(W * 0.85, y, W * 0.15, 6, 'F')
  }
  const logo = (settings.hasLogo && await loadImage('logo')) || await imageData('./logo.png')
  const lp = pdf.getImageProperties(logo)
  pdf.addImage(logo, 'PNG', W / 2 - (34 * lp.width) / lp.height / 2, 11, (34 * lp.width) / lp.height, 34)

  center('Sijil Penyertaan', 62, 34, 'times', 'bold', green)
  center('Dengan ini disahkan bahawa', 76, 12)
  let y = center(cert.name, 91, 27, 'times', 'bold', [38, 49, 64])
  pdf.setDrawColor(168, 208, 80).setLineWidth(0.6).line(W / 2 - 55, y + 5, W / 2 + 55, y + 5)
  y = center(cert.certText || 'telah menyertai dan menghadiri program', y + 15, 12)
  y = center(cert.eventTitle, y + 12, 19, 'helvetica', 'bold', green)
  center(`${fDate(cert.eventDate)}  |  ${cert.venue}`, y + 10, 12)

  if (settings.signName) {
    pdf.setDrawColor(90, 105, 100).setLineWidth(0.3).line(45, 172, 115, 172)
    pdf.setFont('helvetica', 'bold').setFontSize(11).setTextColor(40, 56, 52).text(settings.signName, 80, 178, { align: 'center', maxWidth: 75 })
    pdf.setFont('helvetica', 'normal').setFontSize(9).text(settings.signTitle || '', 80, 183, { align: 'center' })
  }
  if (settings.signImage) {
    const { width, height } = pdf.getImageProperties(settings.signImage)
    const h = Math.min(18, (60 * height) / width)
    pdf.addImage(settings.signImage, 'JPEG', 80 - (h * width) / height / 2, 171 - h, (h * width) / height, h)
  }
  pdf.addImage(await QRCode.toDataURL(certUrl(cert.id), { margin: 0, width: 400 }), 'PNG', 225, 158, 24, 24)
  pdf.setFont('helvetica', 'normal').setFontSize(8).setTextColor(90, 105, 100)
  pdf.text('Imbas untuk pengesahan', 237, 186, { align: 'center' })
  pdf.text(await certNo(cert), 237, 190, { align: 'center' })
  return pdf
}
