// Menjalankan Code.gs sebenar dengan perkhidmatan Google tiruan, terhadap emulator Firestore.
import { execFileSync } from 'node:child_process'
import { createSign, generateKeyPairSync, createVerify } from 'node:crypto'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { beforeEach, describe, expect, it } from 'vitest'

const PROJECT = 'demo-gas'
const BASE = 'http://127.0.0.1:8080/v1/'
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } })
let g, sent, mails, sheets, quota, fcmStatus, jwt

const res = (code, text) => ({ getResponseCode: () => code, getContentText: () => text })
function http(url, o = {}) {
  if (url.startsWith('https://oauth2')) { jwt = o.payload.assertion; return res(200, '{"access_token":"owner"}') }
  if (url.startsWith('https://fcm')) { sent.push(JSON.parse(o.payload).message); return res(fcmStatus[sent.at(-1).fid] ?? 200, '{}') }
  if (url.startsWith('https://identitytoolkit')) return JSON.parse(o.payload).idToken === 'sah' ? res(200, '{"users":[{"localId":"ajk"}]}') : res(400, '{}')
  if (!url.startsWith(BASE)) throw new Error(`URL tidak dijangka ${url}`)
  const args = ['-s', '-g', '-X', o.method.toUpperCase(), '-H', 'Authorization: Bearer owner', '-H', 'Content-Type: application/json', '-w', '\n%{http_code}', url]
  if (o.payload) args.push('-d', o.payload)
  const out = execFileSync('curl', args, { encoding: 'utf8' })
  const i = out.lastIndexOf('\n')
  return res(Number(out.slice(i + 1)), out.slice(0, i))
}
function load() {
  const props = { SERVICE_ACCOUNT: JSON.stringify({ project_id: PROJECT, client_email: 'x@y', private_key: privateKey }), FIREBASE_API_KEY: 'k', APP_URL: 'https://a.github.io/psc', ADMIN_EMAIL: 'Aisyah@x.my', FIRESTORE_BASE: BASE }
  const cache = {}
  const ctx = vm.createContext({
    console: { log() {}, error() {} }, Date,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => { cache[k] = v } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    UrlFetchApp: { fetch: http, fetchAll: (l) => l.map((r) => http(r.url, r)) },
    MailApp: { getRemainingDailyQuota: () => quota, sendEmail: (m) => { quota -= 1; mails.push(m) } },
    Utilities: {
      base64EncodeWebSafe: (s) => { const b = Buffer.from(s); return b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_') },
      computeRsaSha256Signature: (s, k) => createSign('RSA-SHA256').update(s).sign(k),
      formatDate: (d, tz, f) => { const s = new Intl.DateTimeFormat('sv-SE', { timeZone: tz, dateStyle: 'short', timeStyle: 'short' }).format(d); return f === 'HH:mm' ? s.slice(11) : s.slice(0, 10) },
    },
    ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => t }) },
    SpreadsheetApp: { getUi() { throw new Error('tiada UI') }, getActiveSpreadsheet: () => ({ getSheetByName: (n) => ({ clearContents() {}, setFrozenRows() {}, getRange: () => ({ setValues: (v) => { sheets[n] = v }, setFontWeight() {} }) }) }) },
  })
  vm.runInContext(readFileSync('apps-script/Code.gs', 'utf8'), ctx)
  return ctx
}

beforeEach(() => {
  sent = []; mails = []; sheets = {}; quota = 100; fcmStatus = {}
  execFileSync('curl', ['-s', '-X', 'DELETE', `http://127.0.0.1:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`])
  g = load()
  g.tulis_('members/ali', { name: 'Aisyah Rahman', email: 'aisyah@x.my', phone: '0123', dob: '2003-12-26', status: 'active', points: 5 })
})
const H = 3600e3
const event = (over) => ({ title: 'Klinik', venue: 'Dewan', status: 'published', certEnabled: true, certStatus: 'pending', certText: '', points: 10, startAt: new Date(Date.now() - 3 * H), endAt: new Date(Date.now() - 1 * H), ...over })

describe('Apps Script', () => {
  it('menandatangani JWT yang sah', () => {
    g.tokenAkses_()
    const [h, p, s] = jwt.split('.')
    expect(createVerify('RSA-SHA256').update(`${h}.${p}`).verify(publicKey, s, 'base64url')).toBe(true)
  })
  it('menghantar notifikasi kepada sasaran betul, sekali, dan membuang peranti mati', () => {
    g.tulis_('devices/t1', { uid: 'ali' }); g.tulis_('devices/t2', { uid: 'siti' })
    g.tulis_('pushQueue/a', { title: 'Semua', body: 'x', url: '#/', target: 'all' })
    g.tulis_('pushQueue/b', { title: 'Ali', body: 'y', url: '#/', target: 'ali' })
    fcmStatus.t2 = 404
    g.prosesGiliran()
    expect(sent.map((m) => `${m.data.title}:${m.fid}`).sort()).toEqual(['Ali:t1', 'Semua:t1', 'Semua:t2'])
    g.prosesGiliran()
    expect(sent).toHaveLength(3)
    expect(g.senarai_('devices').map((t) => t.id)).toEqual(['t1'])
  })
  it('emel menunggu apabila kuota habis', () => {
    g.tulis_('mailQueue/a', { to: 'a@x', subject: 's', body: 'b' })
    quota = 0; g.prosesGiliran(); expect(mails).toHaveLength(0)
    quota = 5; g.prosesGiliran(); g.prosesGiliran(); expect(mails).toHaveLength(1)
  })
  it('mengeluarkan sijil kepada yang hadir sahaja dan mengemel sekali', () => {
    g.tulis_('events/e1', event())
    g.tulis_('events/e2', event({ endAt: new Date(Date.now() + H) }))
    g.tulis_('registrations/e1_ali', { eventId: 'e1', uid: 'ali', name: 'Aisyah Rahman', status: 'attended' })
    g.tulis_('registrations/e1_siti', { eventId: 'e1', uid: 'siti', name: 'Siti', status: 'registered' })
    g.tulis_('registrations/e2_ali', { eventId: 'e2', uid: 'ali', name: 'Aisyah Rahman', status: 'attended' })
    g.prosesSijil(); g.prosesSijil()
    expect(g.senarai_('certificates').map((c) => c.id)).toEqual(['e1_ali'])
    expect(mails).toHaveLength(1)
    expect(mails[0].body).toContain('https://a.github.io/psc/#/sijil/e1_ali')
    expect(g.senarai_('members/ali/inbox')).toHaveLength(1)
    expect(g.baca_('events/e1').certStatus).toBe('pending')
    g.tulis_('events/e1', { endAt: new Date(Date.now() - 4 * H) })
    g.prosesSijil()
    expect(g.baca_('events/e1')).toMatchObject({ certStatus: 'done', title: 'Klinik' })
  })
  it('peringatan esok dan hari lahir tidak berulang', () => {
    const now = new Date('2026-12-26T01:00:00+08:00')
    g.tulis_('events/e1', event({ startAt: new Date('2026-12-27T09:00:00+08:00') }))
    g.tulis_('events/e2', event({ startAt: new Date('2026-12-28T09:00:00+08:00') }))
    for (const e of ['e1', 'e2']) g.tulis_(`registrations/${e}_ali`, { eventId: e, uid: 'ali', status: 'registered' })
    for (let i = 0; i < 2; i++) { g.peringatanEsok_(now); g.hariLahir_(now) }
    expect(g.senarai_('members/ali/inbox').map((i) => i.title).sort()).toEqual(['Esok: Klinik', 'Selamat hari lahir, Aisyah Rahman!'])
    expect(g.senarai_('pushQueue')).toHaveLength(2)
  })
  it('salinan Sheets mengekalkan sifar telefon dan mematikan formula', () => {
    g.tulis_('members/x', { name: '=IMPORTXML("x")', email: 'b@x.my', phone: '0199' })
    g.salinKeSheets()
    const r = sheets.Ahli.find((x) => x[2] === 'b@x.my')
    expect([r[1], r[3]]).toEqual(['\'=IMPORTXML("x")', "'0199"])
  })
  it('doPost hanya untuk AJK; jadikanAdmin mencari emel', () => {
    const post = (idToken) => JSON.parse(g.doPost({ postData: { contents: JSON.stringify({ idToken }) } })).ok
    expect(post('sah')).toBe(false)
    g.tulis_('admins/ajk', { role: 'ajk' })
    expect(post('sah')).toBe(true); expect(post('palsu')).toBe(false)
    g.jadikanAdmin(); expect(g.baca_('admins/ali').role).toBe('admin')
  })
})
