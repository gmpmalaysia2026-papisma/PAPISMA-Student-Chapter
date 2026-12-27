import { useEffect, useState } from 'react'
import {
  collection, deleteDoc, doc, getDoc, increment, onSnapshot, query, runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore'
import { auth, db } from './firebase'
import { appsScriptUrl, site } from '../config'
import { toDate } from './format'

const row = (s) => ({ id: s.id, ...s.data({ serverTimestamps: 'estimate' }) })

/** Dengar koleksi. `make` memulangkan query, atau null untuk tidak melanggan. */
export function useList(make, deps = []) {
  const [state, setState] = useState({ data: null, error: null })
  useEffect(() => {
    setState({ data: null, error: null })
    const q = make()
    if (!q) return undefined
    return onSnapshot(q, (s) => setState({ data: s.docs.map(row), error: null }), (error) => setState({ data: [], error }))
  }, deps)
  return state
}
/** Dengar satu dokumen. undefined = memuat, null = tiada. */
export function useOne(path) {
  const [state, setState] = useState(undefined)
  useEffect(() => {
    setState(undefined)
    if (!path) return undefined
    return onSnapshot(doc(db, path), (s) => setState(s.exists() ? row(s) : null), () => setState(null))
  }, [path])
  return state
}
export const col = (name) => collection(db, name)
export const mine = (name, uid) => (uid ? query(col(name), where('uid', '==', uid)) : null)
export const publicEvents = () => query(col('events'), where('status', 'in', ['published', 'cancelled']))
export const newId = (name) => doc(col(name)).id
export const byTime = (k, dir = 1) => (a, b) => dir * (toDate(a[k]) - toDate(b[k]))

// ---------- Penyertaan ----------
export function joinEvent(ev, m) {
  return runTransaction(db, async (t) => {
    const evRef = doc(db, 'events', ev.id)
    const regRef = doc(db, 'registrations', `${ev.id}_${m.uid}`)
    const [e, r] = [await t.get(evRef), await t.get(regRef)]
    if (r.exists()) throw new Error('Anda sudah berdaftar untuk program ini.')
    const d = e.data()
    if (d.capacity && d.registeredCount >= d.capacity) throw new Error('Maaf, tempat sudah penuh.')
    t.set(regRef, {
      eventId: ev.id, uid: m.uid, name: m.name, memberNo: m.memberNo, campus: m.campus,
      status: 'registered', createdAt: serverTimestamp(),
    })
    t.update(evRef, { registeredCount: d.registeredCount + 1 })
  })
}
export function leaveEvent(ev, uid) {
  return runTransaction(db, async (t) => {
    const evRef = doc(db, 'events', ev.id)
    const e = await t.get(evRef)
    t.delete(doc(db, 'registrations', `${ev.id}_${uid}`))
    t.update(evRef, { registeredCount: e.data().registeredCount - 1 })
  })
}

/** Rekod kehadiran dan beri mata dalam satu transaksi. `code` kosong bermaksud direkod oleh AJK. */
export async function checkIn(eventId, uid, code) {
  const regId = `${eventId}_${uid}`
  const result = await runTransaction(db, async (t) => {
    const [r, e] = [await t.get(doc(db, 'registrations', regId)), await t.get(doc(db, 'events', eventId))]
    if (!e.exists()) throw new Error('Program tidak ditemui.')
    if (!r.exists()) throw new Error('Belum berdaftar untuk program ini.')
    if (r.data().status === 'attended') throw new Error('Kehadiran sudah direkodkan.')
    const { points, title } = e.data()
    const txId = `ev_${regId}`
    t.update(r.ref, { status: 'attended', attendedAt: serverTimestamp(), method: code ? 'code' : 'staff', code: code || '' })
    t.set(doc(db, 'pointTx', txId), { uid, eventId, type: 'attendance', amount: points, note: title, createdAt: serverTimestamp() })
    t.update(doc(db, 'members', uid), { points: increment(points), earned: increment(points), lastTx: txId })
    return { name: r.data().name, points, title, ended: toDate(e.data().endAt) < new Date() }
  }).catch((e) => {
    if (e.code === 'permission-denied' && code) {
      throw new Error('Kod tidak tepat, atau pendaftaran hadir belum dibuka. Kod sah dari 1 jam sebelum hingga 3 jam selepas program.')
    }
    throw e
  })
  // Kehadiran lewat: minta Apps Script menyemak semula sijil program ini.
  if (!code && result.ended) await setDoc(doc(db, 'events', eventId), { certStatus: 'pending' }, { merge: true })
  return result
}

/** Cipta sijil yang layak tetapi belum wujud. */
export async function ensureCertificates(uid, regs, events, certs) {
  const have = new Set(certs.map((c) => c.id))
  for (const r of regs) {
    const ev = events.find((e) => e.id === r.eventId)
    if (r.status !== 'attended' || !ev?.certEnabled || toDate(ev.endAt) > new Date() || have.has(r.id)) continue
    await setDoc(doc(db, 'certificates', r.id), {
      uid, eventId: ev.id, name: r.name, eventTitle: ev.title, eventDate: ev.startAt, venue: ev.venue,
      certText: ev.certText, emailed: false, issuedAt: serverTimestamp(),
    })
  }
}

// ---------- Mata & ganjaran ----------
export function redeemReward(reward, m) {
  const id = newId('redemptions')
  return runTransaction(db, async (t) => {
    const rwRef = doc(db, 'rewards', reward.id)
    const meRef = doc(db, 'members', m.uid)
    const [rw, me] = [(await t.get(rwRef)).data(), (await t.get(meRef)).data()]
    if (!rw?.active || rw.stock < 1) throw new Error('Ganjaran ini sudah habis.')
    if (me.points < rw.cost) throw new Error('Mata anda belum mencukupi.')
    t.set(doc(db, 'redemptions', id), {
      uid: m.uid, name: me.name, memberNo: me.memberNo, rewardId: reward.id, rewardTitle: rw.title, cost: rw.cost,
      status: 'pending', createdAt: serverTimestamp(),
    })
    t.set(doc(db, 'pointTx', `rd_${id}`), {
      uid: m.uid, redemptionId: id, type: 'redeem', amount: -rw.cost, note: rw.title, createdAt: serverTimestamp(),
    })
    t.update(meRef, { points: me.points - rw.cost, lastTx: `rd_${id}` })
    t.update(rwRef, { stock: rw.stock - 1, lastRedemption: id })
  })
}
export async function setRedemption(r, status) {
  await runTransaction(db, async (t) => {
    const ref = doc(db, 'redemptions', r.id)
    const cur = (await t.get(ref)).data().status
    if (!['pending', 'ready'].includes(cur)) throw new Error('Penebusan ini sudah selesai.')
    const rwRef = doc(db, 'rewards', r.rewardId)
    const rw = status === 'cancelled' ? await t.get(rwRef) : null
    t.update(ref, { status, updatedAt: serverTimestamp() })
    if (status === 'cancelled') {
      t.set(doc(db, 'pointTx', `rf_${r.id}`), {
        uid: r.uid, redemptionId: r.id, type: 'refund', amount: r.cost, note: `Pulangan: ${r.rewardTitle}`, createdAt: serverTimestamp(),
      })
      t.update(doc(db, 'members', r.uid), { points: increment(r.cost), lastTx: `rf_${r.id}` })
      if (rw.exists()) t.update(rwRef, { stock: increment(1) })
    }
  })
  const text = {
    ready: 'sedia untuk diambil daripada AJK.', cancelled: `dibatalkan. ${r.cost} mata telah dipulangkan.`,
  }[status]
  if (text) await notify({ uid: r.uid, title: 'Kemas kini penebusan', body: `${r.rewardTitle} ${text}`, url: '#/ganjaran' })
}
export async function adjustPoints(m, amount, note, also) {
  const id = newId('pointTx')
  const b = writeBatch(db)
  also?.(b)
  b.set(doc(db, 'pointTx', id), { uid: m.id, type: 'adjust', amount, note, by: auth.currentUser.uid, createdAt: serverTimestamp() })
  b.update(doc(db, 'members', m.id), { points: increment(amount), earned: increment(Math.max(amount, 0)), lastTx: id })
  await b.commit()
  await notify({ uid: m.id, title: amount > 0 ? `Anda menerima ${amount} mata` : `${-amount} mata ditolak`, body: note, url: '#/ganjaran' })
}

// ---------- E-modul ----------
export const PASS = 0.8
export const passed = (p) => !!p && p.best / p.total >= PASS
/** Simpan markah terbaik; ahli aktif yang lulus kali pertama menerima mata dalam tulisan yang sama. */
export async function saveQuiz({ uid, active, module, best, total, awarded }) {
  const b = writeBatch(db)
  const give = active && !awarded && module.points > 0 && !module.hidden && best / total >= PASS
  b.set(doc(db, 'moduleProgress', `${uid}_${module.id}`), {
    uid, moduleId: module.id, best, total, awarded: !!awarded || give, updatedAt: serverTimestamp(),
  })
  if (give) {
    const txId = `md_${uid}_${module.id}`
    b.set(doc(db, 'pointTx', txId), {
      uid, moduleId: module.id, type: 'module', amount: module.points, note: `E-modul: ${module.title}`, createdAt: serverTimestamp(),
    })
    b.update(doc(db, 'members', uid), { points: increment(module.points), earned: increment(module.points), lastTx: txId })
  }
  await b.commit()
  return give ? module.points : 0
}
export async function claimModule(m, member, file) {
  await setDoc(doc(db, 'moduleClaims', `${member.uid}_${m.id}`), {
    uid: member.uid, name: member.name, memberNo: member.memberNo, moduleId: m.id, moduleTitle: m.title, points: m.points,
    proof: await shrinkImage(file), status: 'pending', createdAt: serverTimestamp(),
  })
}
export async function reviewClaim(c, points, reason) {
  const ref = doc(db, 'moduleClaims', c.id)
  // Bukti dipadam selepas disemak supaya storan tidak membesar.
  if (points) {
    await adjustPoints({ id: c.uid }, points, `E-modul: ${c.moduleTitle}`, (b) => b.update(ref, { status: 'approved', points, proof: '', reviewedAt: serverTimestamp() }))
  } else {
    await updateDoc(ref, { status: 'rejected', reason, proof: '', reviewedAt: serverTimestamp() })
    await notify({ uid: c.uid, title: 'Tuntutan mata e-modul ditolak', body: reason, url: '#/modul' })
  }
}

// ---------- Permohonan admin ----------
export async function approveAdmin(r, role) {
  const b = writeBatch(db)
  b.set(doc(db, 'admins', r.id), { role, name: r.name, email: r.email })
  b.update(doc(db, 'adminRequests', r.id), { status: 'approved', reviewedAt: serverTimestamp() })
  b.set(doc(db, 'mailQueue', newId('mailQueue')), {
    to: r.email, subject: `Akses pengurusan ${site.name} diluluskan`,
    body: `Assalamualaikum ${r.name},\n\nPermohonan anda telah diluluskan sebagai ${role === 'admin' ? 'admin' : 'AJK'}. Log masuk untuk membuka panel pengurusan.\n\n${location.origin}${location.pathname}`,
    createdAt: serverTimestamp(),
  })
  await b.commit()
}
export async function removeRole(id) {
  const b = writeBatch(db)
  b.delete(doc(db, 'admins', id))
  b.delete(doc(db, 'adminRequests', id))
  await b.commit()
}

// ---------- Keahlian ----------
export async function approveMember(m) {
  await runTransaction(db, async (t) => {
    const ref = doc(db, 'members', m.id)
    const cRef = doc(db, 'counters', 'members')
    const [cur, c] = [(await t.get(ref)).data(), await t.get(cRef)]
    if (cur.memberNo) { t.update(ref, { status: 'active' }); return }
    const next = c.data()?.next ?? 1
    const no = `${site.memberPrefix}-${new Date().getFullYear()}-${String(next).padStart(4, '0')}`
    t.set(cRef, { next: next + 1 })
    t.update(ref, { status: 'active', memberNo: no, approvedAt: serverTimestamp() })
  })
  await setDoc(doc(db, 'mailQueue', newId('mailQueue')), {
    to: m.email, subject: `Keahlian ${site.name} diluluskan`,
    body: `Assalamualaikum ${m.name},\n\nTahniah, permohonan keahlian anda telah diluluskan. Log masuk untuk melihat kad ahli digital dan menyertai program.\n\n${location.origin}${location.pathname}`,
    createdAt: serverTimestamp(),
  })
  await notify({ uid: m.id, title: 'Keahlian anda diluluskan', body: 'Selamat datang! Kad ahli digital anda sudah sedia.', url: '#/akaun' })
}

// ---------- Notifikasi ----------
/** Tulis notifikasi dalam aplikasi dan masukkan ke giliran tolak. Tanpa `uid`, ia dihantar kepada semua. */
export async function notify({ uid, title, body, url = '#/notifikasi' }) {
  const b = writeBatch(db)
  const id = newId('notifications')
  const base = { title, body, url, createdAt: serverTimestamp() }
  b.set(uid ? doc(db, 'members', uid, 'inbox', id) : doc(db, 'notifications', id), base)
  b.set(doc(db, 'pushQueue', id), { ...base, target: uid || 'all' })
  await b.commit()
  kickAppsScript()
}
async function kickAppsScript() {
  if (!appsScriptUrl) return
  try {
    const idToken = await auth.currentUser.getIdToken()
    await fetch(appsScriptUrl, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ idToken }) })
  } catch { /* pencetus lima minit akan menghantarnya */ }
}

// ---------- Imej (dimampatkan dan disimpan dalam Firestore, percuma) ----------
export async function shrinkImage(file, type = 'image/jpeg') {
  const bmp = await createImageBitmap(file)
  let max = 1200
  let data
  do {
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) })
    const g = c.getContext('2d')
    if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height) }
    g.drawImage(bmp, 0, 0, c.width, c.height)
    data = c.toDataURL(type, 0.8)
    max *= 0.75
  } while (data.length > 350000)
  return data
}
export async function saveImage(id, file, type) {
  const data = await shrinkImage(file, type)
  await setDoc(doc(db, 'images', id), { data })
  images.set(id, Promise.resolve(data))
}
export const removeImage = (id) => { images.delete(id); return deleteDoc(doc(db, 'images', id)) }
const images = new Map()
export function loadImage(id) {
  if (!images.has(id)) images.set(id, getDoc(doc(db, 'images', id)).then((s) => s.data()?.data ?? null).catch(() => { images.delete(id); return null }))
  return images.get(id)
}
