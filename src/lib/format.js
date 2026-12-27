// Semua masa dipaparkan dan ditafsir dalam waktu Malaysia, tanpa mengira zon peranti.
const TZ = 'Asia/Kuala_Lumpur'
const fmt = (opts) => {
  const f = new Intl.DateTimeFormat('ms-MY', { timeZone: TZ, ...opts })
  return (v) => (v ? f.format(toDate(v)) : '')
}
export const toDate = (v) => (v?.toDate ? v.toDate() : new Date(v))

export const fDate = fmt({ day: 'numeric', month: 'long', year: 'numeric' })
export const fDay = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const fTime = fmt({ hour: 'numeric', minute: '2-digit', hour12: true })
export const fMonth = fmt({ month: 'long', year: 'numeric' })
export const fMon = fmt({ month: 'short' })
export const fDom = fmt({ day: 'numeric' })
export const fShort = fmt({ day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })

const isoFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
})
/** "2026-01-31T09:00", sesuai untuk <input type="datetime-local"> */
export const toInput = (v) => (v ? isoFmt.format(toDate(v)).replace(' ', 'T') : '')
export const fromInput = (s) => new Date(`${s}:00+08:00`)
export const dayKey = (v) => toInput(v).slice(0, 10)

export function eventWhen(ev) {
  return dayKey(ev.startAt) === dayKey(ev.endAt)
    ? `${fDay(ev.startAt)}, ${fTime(ev.startAt)} hingga ${fTime(ev.endAt)}`
    : `${fShort(ev.startAt)} hingga ${fShort(ev.endAt)}`
}

/** Benarkan http(s) sahaja, supaya pautan yang ditaip tidak boleh menjadi `javascript:`. */
export function safeUrl(u) {
  try {
    const url = new URL(u)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch { return null }
}

export function toCsv(rows) {
  const cell = (v) => {
    let s = String(v ?? '')
    if (/^[=+\-@\t]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}` // elak formula dalam Excel
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
  }
  return `\ufeff${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`
}

export function download(name, data, type) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

const utc = (v) => toDate(v).toISOString().replace(/[-:]|\.\d{3}/g, '')
const esc = (s = '') => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
export function toIcs(events) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PAPISMA Student Chapter//MS',
    ...events.flatMap((e) => [
      'BEGIN:VEVENT', `UID:${e.id}@papisma-sc`, `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(e.startAt)}`,
      `DTEND:${utc(e.endAt)}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.venue)}`,
      `DESCRIPTION:${esc(e.summary)}`, 'END:VEVENT',
    ]),
    'END:VCALENDAR', '',
  ].join('\r\n')
}
export const googleCalUrl = (e) => `https://calendar.google.com/calendar/render?${new URLSearchParams({
  action: 'TEMPLATE', text: e.title, dates: `${utc(e.startAt)}/${utc(e.endAt)}`, location: e.venue, details: e.summary || '',
})}`

export function errText(e) {
  const map = {
    'permission-denied': 'Tindakan ini tidak dibenarkan. Semak syaratnya dan cuba lagi.',
    unavailable: 'Tiada sambungan internet. Cuba lagi apabila dalam talian.',
    'auth/invalid-credential': 'Emel atau kata laluan tidak tepat.',
    'auth/email-already-in-use': 'Emel ini sudah berdaftar. Sila log masuk.',
    'auth/weak-password': 'Kata laluan terlalu mudah. Gunakan sekurang-kurangnya 8 aksara.',
    'auth/invalid-email': 'Format emel tidak sah.',
    'auth/too-many-requests': 'Terlalu banyak cubaan. Tunggu sebentar dan cuba lagi.',
    'auth/network-request-failed': 'Tiada sambungan internet.',
  }
  return map[e?.code] || (e?.code ? `Ralat: ${e.code}` : e?.message || 'Ralat tidak dijangka.')
}

/** Nama panggilan: maksimum dua perkataan sebelum bin/binti, contohnya "Nur Aisyah". */
export const shortName = (n) => n.split(/\s+(?:bin|binti|bt|b\.?|a\/l|a\/p)\s+/i)[0].split(/\s+/).slice(0, 2).join(' ')
