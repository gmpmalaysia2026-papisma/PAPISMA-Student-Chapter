// Data contoh. Semua nama dan butiran adalah rekaan; tarikh dikira daripada hari ini.
const H = 3600e3
const DAY = 24 * H
const today = new Date(`${new Date(Date.now() + 8 * H).toISOString().slice(0, 10)}T00:00:00+08:00`).getTime()
const at = (day, hour) => new Date(today + day * DAY + hour * H)
const ago = (d) => new Date(Date.now() - d * DAY)

const poster = (bg, art, a, b) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" font-family="Arial,sans-serif" font-weight="800"><rect width="800" height="500" fill="${bg}"/>${art}<text x="48" y="392" fill="#fff" font-size="58">${a}</text><text x="48" y="452" fill="#fff" font-size="58">${b}</text></svg>`)}`
const cross = '<circle cx="620" cy="170" r="210" fill="#b0cb58"/><path d="M575 70h90v60h60v90h-60v60h-90v-60h-60v-90h60z" fill="#fff"/>'
const heart = '<circle cx="620" cy="170" r="210" fill="#d3373d"/><path d="M620 285c-180-110-120-220-50-200 28 8 42 28 50 46 8-18 22-38 50-46 70-20 130 90-50 200z" fill="#fff"/><path d="M430 180h120l24-50 40 110 28-60h170" fill="none" stroke="#263140" stroke-width="12"/>'
const box = '<circle cx="620" cy="170" r="210" fill="#256e30"/><path d="M510 150h220l-22 130H532z" fill="#fff"/><path d="M550 150c0-110 140-110 140 0" fill="none" stroke="#fff" stroke-width="16"/>'

const PEOPLE = [
  ['Muhammad Danish bin Rosli', 'USM Kubang Kerian', 'Perubatan', '6', 'Kelantan', 210],
  ['Siti Khadijah binti Omar', 'UiTM Sungai Buloh', 'Farmasi', '5', 'Selangor', 180],
  ['Amirul Hakim bin Zainal', 'UIAM Kuantan', 'Pergigian', '7', 'Pahang', 150],
  ['Nurul Izzah binti Hamdan', 'UKM Kuala Lumpur', 'Kejururawatan', '3', 'Johor', 130],
  ['Ahmad Faris bin Yusof', 'UniSZA Kuala Terengganu', 'Perubatan', '4', 'Terengganu', 90],
  ['Hanis Sofea binti Ismail', 'USM Kubang Kerian', 'Dietetik dan Pemakanan', '5', 'Kelantan', 80],
]
const member = (name, no, campus, course, semester, stateOrigin, points, extra = {}) => ({
  name, email: `${name.split(' ').slice(0, 2).join('.').toLowerCase()}@contoh.my`, phone: '012-000 0000', dob: '2004-03-14', stateOrigin,
  address: 'No. 1, Jalan Contoh', campus, course, semester, status: 'active', ...(no ? { memberNo: `PSC-2026-${String(no).padStart(4, '0')}` } : {}),
  points, earned: points, consentAt: ago(60), createdAt: ago(60), ...extra,
})

export function seed() {
  const s = {}
  s['admins/admin'] = { role: 'admin' }
  s['members/admin'] = member('Hafizuddin bin Anuar', 1, 'UIAM Kuantan', 'Perubatan', '9', 'Perak', 120, { email: 'admin@contoh.my' })
  s['members/ahli'] = member('Nur Aisyah binti Rahman', 2, 'UIAM Kuantan', 'Perubatan', '4', 'Kelantan', 90, { email: 'aisyah@contoh.my', earned: 130 })
  PEOPLE.forEach(([n, c, j, sem, st, p], i) => {
    s[`members/p${i}`] = member(n, i + 3, c, j, sem, st, p)
    s[`leaderboard/p${i}`] = { name: n, campus: c, earned: p }
  })
  s['members/q1'] = member('Irfan Hakimi bin Salleh', 0, 'UPM Serdang', 'Perubatan', '2', 'Negeri Sembilan', 0, { status: 'pending', createdAt: ago(1) })
  s['members/q2'] = member('Balqis Maisarah binti Aziz', 0, 'USIM Nilai', 'Pergigian', '3', 'Melaka', 0, { status: 'pending', createdAt: ago(0.4) })
  s['adminRequests/m1'] = { name: 'Aiman Syafiq bin Rahim', email: 'aiman@contoh.my', phone: '012-000 0000', position: 'Setiausaha', reason: 'Mengemas kini program dan pengumuman persatuan.', emailVerified: true, status: 'pending', createdAt: ago(0.3) }
  s['emodules/luar'] = { title: 'Kursus luar (contoh)', desc: 'Contoh pautan ke kursus di laman lain. Mata diberi selepas admin menyemak bukti.', url: 'https://www.who.int/', category: 'Perubatan', points: 30, createdAt: ago(3) }
  s['moduleClaims/p0_luar'] = { uid: 'p0', name: PEOPLE[0][0], memberNo: 'PSC-2026-0003', moduleId: 'luar', moduleTitle: 'Kursus luar (contoh)', points: 30, status: 'pending', createdAt: ago(0.2), proof: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" font-family="Arial,sans-serif" text-anchor="middle"><rect width="800" height="500" fill="#eaf2dc"/><text x="400" y="190" font-size="36" fill="#256e30">Contoh sijil kursus luar</text><text x="400" y="260" font-size="30" fill="#263140">${PEOPLE[0][0]}</text><text x="400" y="320" font-size="28" fill="#263140">Markah 68/70</text></svg>`)}` }
  s['counters/members'] = { next: 9 }

  const ev = (id, title, category, venue, startAt, endAt, points, over = {}) => {
    s[`events/${id}`] = {
      title, category, venue, startAt, endAt, points, regCloseAt: over.regCloseAt ?? startAt, summary: '', capacity: 0, fee: '', link: '',
      status: 'published', certEnabled: true, certText: '', certStatus: 'pending', hasPoster: false, registeredCount: 0, createdAt: ago(20), ...over,
    }
    s[`eventSecrets/${id}`] = { code: 'DEMO26' }
  }
  const now = Date.now()
  ev('klinik', 'Klinik Bergerak Kampung', 'Khidmat Kesihatan', 'Balai Raya Kampung Contoh', new Date(now - 0.5 * H), new Date(now + 5 * H), 50, {
    summary: 'Saringan kesihatan percuma, ceramah penjagaan diri dan agihan bakul makanan untuk penduduk kampung.\n\nProgram contoh ini sedang berlangsung. Sertai, tekan Rekod kehadiran, dan taip kod DEMO26 untuk mendapat mata.',
    regCloseAt: new Date(now + 5 * H), capacity: 40, hasPoster: true,
  })
  ev('bls', 'Bengkel Basic Life Support', 'Latihan & Kursus', 'Makmal Kemahiran Klinikal', at(4, 9), at(4, 13), 30, { summary: 'Latihan amali CPR dan penggunaan AED bersama jurulatih bertauliah.', capacity: 30, fee: 'RM10', hasPoster: true })
  ev('bakul', 'Agihan Bakul Kasih', 'Kebajikan', 'Kuantan, Pahang', at(9, 8.5), at(9, 12), 40, { summary: 'Bersama-sama menghantar bakul keperluan kepada keluarga asnaf.', capacity: 25, hasPoster: true })
  ev('halaqah', 'Halaqah Fiqh Perubatan', 'Kerohanian', 'Dalam talian', at(13, 20.5), at(13, 22), 15, { summary: 'Perbincangan isu fiqh dalam amalan klinikal.' })
  ev('khatan', 'Khatan Perdana', 'Khidmat Kesihatan', 'Klinik Komuniti Contoh', at(-12, 8), at(-12, 15), 50, { summary: 'Program berkhatan percuma untuk anak-anak komuniti.', certText: 'telah menjayakan program sebagai sukarelawan', certStatus: 'done' })
  ev('kem', 'Kem Kepimpinan Pelajar', 'Latihan & Kursus', 'Janda Baik, Pahang', at(-30, 9), at(-29, 16), 80, { summary: 'Dua hari satu malam pembangunan diri dan kerja berpasukan.', certStatus: 'done' })
  s['images/event_klinik'] = { data: poster('#184d21', cross, 'Klinik Bergerak', 'Kampung') }
  s['images/event_bls'] = { data: poster('#263140', heart, 'Bengkel Basic', 'Life Support') }
  s['images/event_bakul'] = { data: poster('#8f0f16', box, 'Agihan', 'Bakul Kasih') }

  const reg = (e, uid, status) => {
    const m = s[`members/${uid}`]
    s[`registrations/${e}_${uid}`] = { eventId: e, uid, name: m.name, memberNo: m.memberNo, campus: m.campus, status, createdAt: ago(14), ...(status === 'attended' ? { attendedAt: s[`events/${e}`].startAt } : {}) }
    s[`events/${e}`].registeredCount += 1
  }
  const tx = (id, uid, amount, note, createdAt, type) => { s[`pointTx/${id}`] = { uid, amount, note, createdAt, type } }
  for (const uid of ['ahli', 'p0', 'p1', 'p2', 'p3']) { reg('khatan', uid, 'attended'); reg('kem', uid, 'attended') }
  for (const uid of ['p0', 'p1', 'p4', 'p5']) reg('klinik', uid, uid === 'p0' ? 'attended' : 'registered')
  for (const uid of ['ahli', 'p2', 'p3']) reg('bls', uid, 'registered')
  tx('t1', 'ahli', 80, 'Kem Kepimpinan Pelajar', at(-30, 9), 'attendance')
  tx('t2', 'ahli', 50, 'Khatan Perdana', at(-12, 8), 'attendance')
  tx('t3', 'ahli', -40, 'Botol air PSC', ago(6), 'redeem')
  ;[['kem', 5, 'Terbaik! Harap dibuat setiap tahun.'], ['khatan', 4, 'Pengurusan lancar, cuma perlu lebih ramai sukarelawan pagi.'], ['khatan', 5, '']]
    .forEach(([eventId, rating, comment], i) => { s[`feedback/f${i}`] = { eventId, rating, comment, createdAt: ago(5) } })

  ;[['r1', 'Botol air PSC', 'Botol keluli 500ml dengan logo PSC.', 40, 12], ['r2', 'Kemeja-T PSC', 'Pelbagai saiz, lengan pendek.', 120, 20], ['r3', 'Yuran kursus percuma', 'Pengecualian yuran untuk satu bengkel.', 80, 5], ['r4', 'Stetoskop', 'Untuk ahli yang paling aktif.', 400, 1]]
    .forEach(([id, title, desc, cost, stock]) => { s[`rewards/${id}`] = { title, desc, cost, stock, active: true } })
  const redeem = (id, uid, rewardId, status, d) => { const m = s[`members/${uid}`]; const r = s[`rewards/${rewardId}`]; s[`redemptions/${id}`] = { uid, name: m.name, memberNo: m.memberNo, rewardId, rewardTitle: r.title, cost: r.cost, status, createdAt: ago(d) } }
  redeem('x1', 'ahli', 'r1', 'ready', 6)
  redeem('x2', 'p1', 'r2', 'pending', 1)

  s['announcements/a1'] = { title: 'Pendaftaran AJK sesi baharu dibuka', body: 'Berminat menyumbang tenaga? Hantar nama anda melalui halaman Cadangan & pertanyaan.', pinned: true, createdAt: ago(2) }
  s['announcements/a2'] = { title: 'Kemas kini semester anda', body: 'Semester baharu sudah bermula. Semak profil dalam halaman Akaun.', pinned: false, createdAt: ago(7) }
  s['notifications/n1'] = { title: 'Program baharu: Bengkel Basic Life Support', body: 'Tempat terhad kepada 30 peserta.', url: '#/program/bls', createdAt: ago(2) }
  s['members/ahli/inbox/i1'] = { title: 'Kemas kini penebusan', body: 'Botol air PSC sedia untuk diambil daripada AJK.', url: '#/ganjaran', createdAt: ago(3) }
  ;[['Hafizuddin Anuar', 'Pengerusi', 'UIAM Kuantan'], ['Siti Khadijah Omar', 'Setiausaha', 'UiTM Sungai Buloh'], ['Muhammad Danish Rosli', 'Bendahari', 'USM Kubang Kerian'], ['Nurul Izzah Hamdan', 'Exco Program', 'UKM Kuala Lumpur']]
    .forEach(([name, role, campus], i) => { s[`committee/c${i}`] = { name, role, campus, order: i } })
  s['resources/b1'] = { title: 'Modul saringan kesihatan komuniti', url: 'https://example.com/modul', category: 'Modul', membersOnly: false }
  s['resources/b2'] = { title: 'Borang cadangan program', url: 'https://example.com/borang', category: 'Borang', membersOnly: true }
  s['messages/m1'] = { uid: 'p4', name: 'Ahmad Faris bin Yusof', email: 'ahmad.faris@contoh.my', subject: 'Program di Pantai Timur', body: 'Boleh adakan lebih banyak program di Terengganu?', status: 'new', createdAt: ago(1) }
  s['settings/site'] = { signName: 'Hafizuddin Anuar', signTitle: 'Pengerusi' }
  return s
}
