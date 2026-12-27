import { getMessaging, isSupported, onRegistered, register, unregister } from 'firebase/messaging'
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { app, auth, db } from './firebase'
import { vapidKey } from '../config'

const KEY = 'papisma-device'
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
export const needsIosInstall = () => isIos() && !isInstalled()

/** 'on' | 'off' | 'denied' | 'ios-install' | 'unsupported' | 'unconfigured' */
export async function pushState() {
  if (needsIosInstall()) return 'ios-install'
  if (!(await isSupported())) return 'unsupported'
  if (!vapidKey) return 'unconfigured'
  if (Notification.permission === 'denied') return 'denied'
  return Notification.permission === 'granted' && localStorage.getItem(KEY) ? 'on' : 'off'
}

export async function enablePush() {
  if ((await Notification.requestPermission()) !== 'granted') return pushState()
  await registerDevice()
  return 'on'
}

/** FCM memberikan ID pemasangan (FID) melalui panggil balik, bukan nilai pulangan. */
function getFid(serviceWorkerRegistration) {
  const messaging = getMessaging(app)
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Pendaftaran notifikasi mengambil masa terlalu lama. Cuba lagi.')), 20000)
    const off = onRegistered(messaging, (fid) => { clearTimeout(timer); off(); resolve(fid) })
    register(messaging, { vapidKey, serviceWorkerRegistration }).catch((e) => { clearTimeout(timer); off(); reject(e) })
  })
}

async function registerDevice() {
  const fid = await getFid(await navigator.serviceWorker.ready)
  const old = localStorage.getItem(KEY)
  await setDoc(doc(db, 'devices', fid), { uid: auth.currentUser.uid, updatedAt: serverTimestamp() })
  localStorage.setItem(KEY, fid)
  if (old && old !== fid) await deleteDoc(doc(db, 'devices', old)).catch(() => {})
}

/** ID peranti boleh bertukar; segarkan setiap kali halaman akaun dibuka. */
export async function syncPush() {
  if ((await pushState()) === 'on') await registerDevice().catch((e) => console.warn('Pendaftaran notifikasi gagal disegarkan', e))
}

export async function disablePush() {
  const fid = localStorage.getItem(KEY)
  if (!fid) return 'off'
  localStorage.removeItem(KEY)
  await deleteDoc(doc(db, 'devices', fid)).catch(() => {})
  await unregister(getMessaging(app)).catch(() => {})
  return 'off'
}
