import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import {
  collection, deleteDoc, doc, getDoc, getDocs, increment, query, serverTimestamp, setDoc, setLogLevel,
  Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore'

let env
const HOUR = 3600e3
const at = (h) => Timestamp.fromMillis(Date.now() + h * HOUR)
const profile = {
  name: 'Aisyah Rahman', email: 'ali@x.my', phone: '0123456789', dob: '2003-04-05', stateOrigin: 'Kelantan',
  address: 'No 1, Jalan Sihat', campus: 'USM', course: 'Perubatan', semester: '4',
}
const active = { ...profile, status: 'active', memberNo: 'PSC-26-0001', points: 50, earned: 50, consentAt: at(-99), createdAt: at(-99) }
const event = {
  title: 'Klinik', venue: 'Dewan', certText: '', status: 'published', startAt: at(-0.5), endAt: at(2), regCloseAt: at(1),
  capacity: 2, registeredCount: 0, points: 20, certEnabled: true,
}
const db = (uid, email = `${uid}@x.my`, verified) => env.authenticatedContext(uid, { email, ...(verified === undefined ? {} : { email_verified: verified }) }).firestore()
const anon = () => env.unauthenticatedContext().firestore()

beforeAll(async () => {
  setLogLevel('silent')
  env = await initializeTestEnvironment({
    projectId: 'demo-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  })
})
afterAll(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await seed(async (d) => {
    await setDoc(doc(d, 'admins/boss'), { role: 'admin' })
    await setDoc(doc(d, 'admins/ajk'), { role: 'ajk' })
    await setDoc(doc(d, 'members/ali'), active)
    await setDoc(doc(d, 'members/siti'), { ...active, email: 'siti@x.my', memberNo: 'PSC-26-0002' })
    await setDoc(doc(d, 'events/e1'), event)
    await setDoc(doc(d, 'eventSecrets/e1'), { code: 'ABC123' })
    await setDoc(doc(d, 'rewards/r1'), { title: 'Baju', cost: 40, stock: 1, active: true })
  })
})
const seed = (fn) => env.withSecurityRulesDisabled((c) => fn(c.firestore()))

const reg = (uid = 'ali', no = 'PSC-26-0001') => ({
  eventId: 'e1', uid, name: profile.name, memberNo: no, campus: 'USM', status: 'registered', createdAt: serverTimestamp(),
})
function join(d, uid = 'ali', no) {
  const b = writeBatch(d)
  b.set(doc(d, `registrations/e1_${uid}`), reg(uid, no))
  b.update(doc(d, 'events/e1'), { registeredCount: increment(1) })
  return b.commit()
}
function checkIn(d, { uid = 'ali', code = 'ABC123', method = 'code', amount = 20, bal = 20, earned = bal } = {}) {
  const b = writeBatch(d)
  b.update(doc(d, `registrations/e1_${uid}`), { status: 'attended', attendedAt: serverTimestamp(), method, code })
  b.set(doc(d, `pointTx/ev_e1_${uid}`), { uid, eventId: 'e1', type: 'attendance', amount, note: 'Klinik', createdAt: serverTimestamp() })
  b.update(doc(d, `members/${uid}`), { points: increment(bal), earned: increment(earned), lastTx: `ev_e1_${uid}` })
  return b.commit()
}
function redeem(d, { id = 'x1', cost = 40, uid = 'ali', stock = -1, pay = -cost } = {}) {
  const b = writeBatch(d)
  b.set(doc(d, `redemptions/${id}`), { uid, name: profile.name, memberNo: 'PSC-26-0001', rewardId: 'r1', rewardTitle: 'Baju', cost, status: 'pending', createdAt: serverTimestamp() })
  b.set(doc(d, `pointTx/rd_${id}`), { uid, redemptionId: id, type: 'redeem', amount: pay, note: 'Baju', createdAt: serverTimestamp() })
  b.update(doc(d, `members/${uid}`), { points: increment(pay), earned: increment(0), lastTx: `rd_${id}` })
  b.update(doc(d, 'rewards/r1'), { stock: increment(stock), lastRedemption: id })
  return b.commit()
}

describe('ahli', () => {
  const fresh = { ...profile, email: 'baru@x.my', status: 'pending', points: 0, earned: 0, consentAt: serverTimestamp(), createdAt: serverTimestamp() }
  it('boleh mendaftar sendiri sebagai pending sahaja', async () => {
    const d = db('baru')
    await assertFails(setDoc(doc(d, 'members/baru'), { ...fresh, status: 'active' }))
    await assertFails(setDoc(doc(d, 'members/baru'), { ...fresh, points: 100 }))
    await assertFails(setDoc(doc(d, 'members/baru'), { ...fresh, email: 'orang@lain.my' }))
    await assertFails(setDoc(doc(d, 'members/lain'), fresh))
    await assertSucceeds(setDoc(doc(d, 'members/baru'), fresh))
    await assertFails(updateDoc(doc(d, 'members/baru'), { status: 'active' }))
    await assertSucceeds(updateDoc(doc(d, 'members/baru'), { name: 'Nama Betul' }))
  })
  it('data peribadi hanya untuk diri sendiri dan admin', async () => {
    await assertSucceeds(getDoc(doc(db('ali'), 'members/ali')))
    await assertFails(getDoc(doc(db('siti'), 'members/ali')))
    await assertFails(getDoc(doc(db('ajk'), 'members/ali')))
    await assertFails(getDocs(collection(db('ajk'), 'members')))
    await assertSucceeds(getDocs(collection(db('boss'), 'members')))
    await assertFails(getDoc(doc(anon(), 'members/ali')))
  })
  it('ahli aktif boleh kemas kini alamat tetapi bukan nama atau mata', async () => {
    const m = doc(db('ali'), 'members/ali')
    await assertSucceeds(updateDoc(m, { semester: '5' }))
    await assertFails(updateDoc(m, { name: 'Dr. Lain' }))
    await assertFails(updateDoc(m, { points: 9999 }))
    await assertFails(updateDoc(m, { points: 9999, lastTx: 'tiada' }))
    await assertFails(updateDoc(m, { memberNo: 'PSC-1' }))
  })
  it('hanya admin meluluskan ahli dan memberi peranan', async () => {
    await assertSucceeds(updateDoc(doc(db('boss'), 'members/ali'), { status: 'suspended' }))
    await assertFails(updateDoc(doc(db('ajk'), 'members/ali'), { status: 'suspended' }))
    await assertFails(setDoc(doc(db('ali'), 'admins/ali'), { role: 'admin' }))
    await assertFails(setDoc(doc(db('ajk'), 'admins/ajk'), { role: 'admin' }))
    await assertSucceeds(setDoc(doc(db('boss'), 'admins/ali'), { role: 'ajk' }))
  })
  it('papan mata mesti sepadan dengan rekod sebenar', async () => {
    const l = doc(db('ali'), 'leaderboard/ali')
    await assertFails(setDoc(l, { name: profile.name, campus: 'USM', earned: 999 }))
    await assertSucceeds(setDoc(l, { name: profile.name, campus: 'USM', earned: 50 }))
  })
})

describe('penyertaan', () => {
  it('daftar, batal dan had kapasiti', async () => {
    await assertFails(setDoc(doc(db('ali'), 'registrations/e1_ali'), reg())) // tanpa kiraan
    await assertFails(updateDoc(doc(db('ali'), 'events/e1'), { registeredCount: increment(1) }))
    await assertSucceeds(join(db('ali')))
    await assertFails(join(db('ali')))
    const d = db('ali')
    const b = writeBatch(d)
    b.delete(doc(d, 'registrations/e1_ali'))
    b.update(doc(d, 'events/e1'), { registeredCount: increment(-1) })
    await assertSucceeds(b.commit())
    await seed((x) => updateDoc(doc(x, 'events/e1'), { registeredCount: 2 }))
    await assertFails(join(db('ali')))
  })
  it('ditolak selepas tarikh tutup, untuk draf, dan untuk ahli belum lulus', async () => {
    await seed((x) => updateDoc(doc(x, 'events/e1'), { regCloseAt: at(-1) }))
    await assertFails(join(db('ali')))
    await seed((x) => updateDoc(doc(x, 'events/e1'), { regCloseAt: at(1), status: 'draft' }))
    await assertFails(join(db('ali')))
    await assertFails(getDoc(doc(anon(), 'events/e1')))
    await seed(async (x) => {
      await updateDoc(doc(x, 'events/e1'), { status: 'published' })
      await updateDoc(doc(x, 'members/ali'), { status: 'pending' })
    })
    await assertFails(join(db('ali')))
  })
  it('kehadiran perlukan kod betul dan memberi mata sekali sahaja', async () => {
    await join(db('ali'))
    await assertFails(getDoc(doc(db('ali'), 'eventSecrets/e1')))
    await assertFails(checkIn(db('ali'), { code: 'SALAH' }))
    await assertFails(checkIn(db('ali'), { amount: 500, bal: 500 }))
    await assertFails(checkIn(db('ali'), { bal: 500 }))
    await assertFails(checkIn(db('ali'), { earned: 500 }))
    await assertFails(checkIn(db('siti')))
    await assertSucceeds(checkIn(db('ali')))
    await assertFails(checkIn(db('ali')))
  })
  it('kod tidak sah di luar tempoh program, tetapi AJK masih boleh merekod', async () => {
    await join(db('ali'))
    await seed((x) => updateDoc(doc(x, 'events/e1'), { endAt: at(-4) }))
    await assertFails(checkIn(db('ali')))
    await assertSucceeds(checkIn(db('ajk'), { method: 'staff', code: '' }))
  })
})

describe('sijil', () => {
  const cert = (over) => ({ uid: 'ali', eventId: 'e1', name: profile.name, eventTitle: 'Klinik', eventDate: event.startAt, venue: 'Dewan', certText: '', emailed: false, issuedAt: serverTimestamp(), ...over })
  it('hanya untuk yang hadir, selepas tamat, dengan butiran sebenar', async () => {
    await join(db('ali'))
    const c = doc(db('ali'), 'certificates/e1_ali')
    await seed((x) => updateDoc(doc(x, 'events/e1'), { endAt: at(-0.1) }))
    await assertFails(setDoc(c, cert()))
    await checkIn(db('ali'))
    await assertFails(setDoc(c, cert({ name: 'Orang Lain' })))
    await assertSucceeds(setDoc(c, cert()))
    await assertFails(updateDoc(c, { name: 'Orang Lain' }))
    await assertSucceeds(getDoc(doc(anon(), 'certificates/e1_ali')))
    await assertFails(getDocs(collection(anon(), 'certificates')))
  })
  it('belum boleh dijana sebelum program tamat', async () => {
    await join(db('ali')); await checkIn(db('ali'))
    await assertFails(setDoc(doc(db('ali'), 'certificates/e1_ali'), cert()))
  })
})

describe('ganjaran', () => {
  it('tebus menolak mata dan stok bersama-sama', async () => {
    await assertFails(redeem(db('ali'), { cost: 1 }))
    await assertFails(redeem(db('ali'), { pay: 0 }))
    await assertFails(redeem(db('ali'), { stock: 0 }))
    await assertSucceeds(redeem(db('ali')))
    await seed((x) => updateDoc(doc(x, 'members/ali'), { points: 500 }))
    await assertFails(redeem(db('ali'), { id: 'x2' })) // stok habis
  })
  it('ditolak jika mata tidak cukup', async () => {
    await seed((x) => updateDoc(doc(x, 'members/ali'), { points: 39 }))
    await assertFails(redeem(db('ali')))
  })
  it('AJK membatalkan dan memulangkan mata sekali sahaja', async () => {
    await redeem(db('ali'))
    const refund = (d) => {
      const b = writeBatch(d)
      b.update(doc(d, 'redemptions/x1'), { status: 'cancelled', updatedAt: serverTimestamp() })
      b.set(doc(d, 'pointTx/rf_x1'), { uid: 'ali', redemptionId: 'x1', type: 'refund', amount: 40, note: 'Batal', createdAt: serverTimestamp() })
      b.update(doc(d, 'members/ali'), { points: increment(40), earned: increment(0), lastTx: 'rf_x1' })
      b.update(doc(d, 'rewards/r1'), { stock: increment(1) })
      return b.commit()
    }
    await assertFails(refund(db('ali')))
    await assertFails(updateDoc(doc(db('ajk'), 'redemptions/x1'), { status: 'cancelled' }))
    await assertSucceeds(refund(db('ajk')))
    await assertFails(refund(db('ajk')))
  })
  it('pelarasan mata oleh admin sahaja', async () => {
    const adj = (uid) => {
      const d = db(uid); const b = writeBatch(d)
      b.set(doc(d, 'pointTx/a1'), { uid: 'ali', type: 'adjust', amount: 15, note: 'Sukarelawan', by: uid, createdAt: serverTimestamp() })
      b.update(doc(d, 'members/ali'), { points: increment(15), earned: increment(15), lastTx: 'a1' })
      return b.commit()
    }
    await assertFails(adj('ali')); await assertFails(adj('ajk')); await assertSucceeds(adj('boss'))
  })
})

describe('pendaftaran admin', () => {
  const req = { name: 'Aiman Rahim', phone: '0123456789', position: 'Setiausaha', reason: 'Urus program', email: 'aim@x.my', emailVerified: false, status: 'pending', createdAt: serverTimestamp() }
  const path = 'adminRequests/aim'
  it('memohon tidak memberi akses dan tidak boleh diluluskan sendiri', async () => {
    const d = db('aim')
    await assertFails(setDoc(doc(d, path), { ...req, status: 'approved' }))
    await assertFails(setDoc(doc(d, path), { ...req, emailVerified: true }))
    await assertFails(setDoc(doc(d, path), { ...req, email: 'boss@x.my' }))
    await assertFails(setDoc(doc(d, 'adminRequests/lain'), req))
    await assertFails(setDoc(doc(anon(), path), req))
    await assertSucceeds(setDoc(doc(d, path), req))
    await assertFails(updateDoc(doc(d, path), { status: 'approved' }))
    await assertFails(setDoc(doc(d, 'admins/aim'), { role: 'admin' }))
    await assertFails(getDocs(collection(d, 'members')))
    await assertFails(setDoc(doc(d, 'settings/site'), { heroTitle: 'x' }))
    await assertFails(getDoc(doc(db('ajk'), path)))
    await assertFails(getDocs(collection(db('ajk'), 'adminRequests')))
  })
  it('admin meluluskan selepas emel disahkan sahaja', async () => {
    const approve = (as) => {
      const b = writeBatch(as)
      b.set(doc(as, 'admins/aim'), { role: 'ajk', name: 'Aiman', email: 'aim@x.my' })
      b.update(doc(as, path), { status: 'approved', reviewedAt: serverTimestamp() })
      return b.commit()
    }
    await assertSucceeds(setDoc(doc(db('aim', 'aim@x.my', false), path), req))
    await assertFails(approve(db('boss')))
    await assertFails(updateDoc(doc(db('aim', 'aim@x.my', false), path), { emailVerified: true }))
    await assertSucceeds(updateDoc(doc(db('aim', 'aim@x.my', true), path), { emailVerified: true }))
    await assertFails(approve(db('ajk')))
    await assertSucceeds(approve(db('boss')))
    await assertFails(updateDoc(doc(db('aim', 'aim@x.my', true), path), { status: 'pending' }))
  })
  it('hanya admin menyunting teks laman dan e-modul', async () => {
    await assertSucceeds(setDoc(doc(db('boss'), 'settings/site'), { heroTitle: 'x' }))
    await assertFails(setDoc(doc(db('ajk'), 'settings/site'), { heroTitle: 'x' }))
    await assertSucceeds(setDoc(doc(db('boss'), 'modules/cpr'), { title: 'x' }))
    await assertFails(setDoc(doc(db('ajk'), 'modules/cpr'), { title: 'x' }))
    await assertFails(setDoc(doc(db('ali'), 'modules/cpr'), { title: 'x' }))
  })
})

describe('mata e-modul', () => {
  const award = (d, { uid = 'ali', id = 'cpr', best = 4, amount = 10, tx = `md_${uid}_${id}` } = {}) => {
    const b = writeBatch(d)
    b.set(doc(d, `moduleProgress/${uid}_${id}`), { uid, moduleId: id, best, total: 5, awarded: true, updatedAt: serverTimestamp() })
    b.set(doc(d, `pointTx/${tx}`), { uid, moduleId: id, type: 'module', amount, note: 'E-modul', createdAt: serverTimestamp() })
    b.update(doc(d, `members/${uid}`), { points: increment(amount), earned: increment(amount), lastTx: tx })
    return b.commit()
  }
  it('sekali bagi setiap modul, dengan markah lulus dan jumlah yang betul', async () => {
    const d = db('ali')
    await assertFails(award(d, { best: 3 }))
    await assertFails(award(d, { amount: 50 }))
    await assertFails(award(d, { id: 'rekaan' }))
    await assertFails(award(d, { tx: 'md_ali_lain' }))
    await assertFails(award(db('siti'), { uid: 'ali' }))
    await assertSucceeds(award(d))
    await assertFails(award(d))
    await assertFails(award(d, { tx: 'md_ali_cpr2' }))
  })
  it('mengikut mata yang ditetapkan admin; modul tersembunyi dan ahli belum lulus tidak menerima mata', async () => {
    await seed(async (s) => {
      await setDoc(doc(s, 'modules/cpr'), { points: 25, hidden: false })
      await setDoc(doc(s, 'modules/puasa-rawatan'), { points: 25, hidden: true })
      await setDoc(doc(s, 'members/baru'), { ...active, status: 'pending' })
    })
    await assertFails(award(db('ali')))
    await assertSucceeds(award(db('ali'), { amount: 25 }))
    await assertFails(award(db('ali'), { id: 'puasa-rawatan', amount: 25 }))
    await assertFails(award(db('baru'), { uid: 'baru', amount: 25 }))
  })
  it('tuntutan modul luar disemak oleh admin sekali sahaja', async () => {
    const claim = { uid: 'ali', name: profile.name, memberNo: 'PSC-26-0001', moduleId: 'sc1', moduleTitle: 'Smart Circle 1', points: 30, proof: 'data:image/jpeg;base64,AAAA', status: 'pending', createdAt: serverTimestamp() }
    const ok = (d) => {
      const b = writeBatch(d)
      b.update(doc(d, 'moduleClaims/ali_sc1'), { status: 'approved', points: 30, proof: '', reviewedAt: serverTimestamp() })
      b.set(doc(d, 'pointTx/c1'), { uid: 'ali', type: 'adjust', amount: 30, note: 'E-modul: SC1', by: 'boss', createdAt: serverTimestamp() })
      b.update(doc(d, 'members/ali'), { points: increment(30), earned: increment(30), lastTx: 'c1' })
      return b.commit()
    }
    const ref = doc(db('ali'), 'moduleClaims/ali_sc1')
    await assertFails(setDoc(ref, { ...claim, status: 'approved' }))
    await assertFails(setDoc(ref, { ...claim, proof: 'https://x.my/a.png' }))
    await assertSucceeds(setDoc(ref, claim))
    await assertFails(updateDoc(ref, { status: 'approved' }))
    await assertFails(getDoc(doc(db('siti'), 'moduleClaims/ali_sc1')))
    await assertFails(ok(db('ali')))
    await assertSucceeds(ok(db('boss')))
    await assertFails(ok(db('boss')))
    await assertFails(setDoc(ref, claim))
  })
})

describe('lain-lain', () => {
  it('kemajuan e-modul hanya untuk diri sendiri', async () => {
    const put = (as, uid, best) => setDoc(doc(db(as), `moduleProgress/${uid}_cpr`), { uid, moduleId: 'cpr', best, total: 5, updatedAt: serverTimestamp() })
    await assertSucceeds(put('ali', 'ali', 3))
    await assertSucceeds(put('ali', 'ali', 5))
    await assertFails(put('ali', 'ali', 6))
    await assertFails(put('siti', 'ali', 1))
    await assertSucceeds(getDocs(query(collection(db('ali'), 'moduleProgress'), where('uid', '==', 'ali'))))
    await assertFails(getDoc(doc(db('siti'), 'moduleProgress/ali_cpr')))
    await assertFails(setDoc(doc(db('ali'), 'emodules/x'), { title: 'x' }))
  })
  it('peranti didaftarkan atas nama sendiri dan berpindah apabila akaun bertukar', async () => {
    const reg = (as, uid) => setDoc(doc(db(as), 'devices/f1'), { uid, updatedAt: serverTimestamp() })
    await assertFails(reg('ali', 'siti'))
    await assertSucceeds(reg('ali', 'ali'))
    await assertFails(deleteDoc(doc(db('siti'), 'devices/f1')))
    await assertSucceeds(reg('siti', 'siti'))
    await assertFails(getDocs(collection(db('siti'), 'devices')))
  })
  it('giliran dan kandungan hanya ditulis oleh AJK', async () => {
    for (const p of ['pushQueue/a', 'announcements/a', 'notifications/a', 'members/ali/inbox/a']) {
      await assertFails(setDoc(doc(db('ali'), p), { title: 'x' }))
      await assertSucceeds(setDoc(doc(db('ajk'), p), { title: 'x' }))
    }
    await assertFails(setDoc(doc(db('ajk'), 'mailQueue/a'), { to: 'x' }))
    await assertFails(setDoc(doc(db('ajk'), 'settings/site'), {}))
  })
  it('ahli hanya membaca lejar dan pendaftaran sendiri', async () => {
    const d = db('ali')
    await assertSucceeds(getDocs(query(collection(d, 'pointTx'), where('uid', '==', 'ali'))))
    await assertFails(getDocs(collection(d, 'pointTx')))
    await assertFails(getDocs(query(collection(d, 'registrations'), where('eventId', '==', 'e1'))))
    await assertSucceeds(deleteDoc(doc(db('ajk'), 'images/x')))
  })
})
