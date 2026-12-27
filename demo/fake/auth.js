// Log masuk tiruan: akaun disimpan dalam ingatan dan hilang apabila halaman dimuat semula.
const listeners = new Set()
const make = (uid, email) => ({ uid, email, emailVerified: true, getIdToken: async () => '', reload: async () => {} })
export const accounts = [make('ahli', 'aisyah@contoh.my'), make('admin', 'admin@contoh.my')]
export const auth = { currentUser: null }

export function switchTo(uid) {
  auth.currentUser = accounts.find((a) => a.uid === uid) ?? null
  listeners.forEach((fn) => fn(auth.currentUser))
}
export function onAuthStateChanged(_, fn) {
  listeners.add(fn)
  queueMicrotask(() => fn(auth.currentUser))
  return () => listeners.delete(fn)
}
export async function createUserWithEmailAndPassword(_, email) {
  if (accounts.some((a) => a.email === email)) throw Object.assign(new Error(), { code: 'auth/email-already-in-use' })
  const user = make(`baru${accounts.length}`, email)
  accounts.push(user)
  switchTo(user.uid)
  return { user }
}
export async function signInWithEmailAndPassword(_, email) {
  const user = accounts.find((a) => a.email === email)
  if (!user) throw Object.assign(new Error(), { code: 'auth/invalid-credential' })
  switchTo(user.uid)
}
export const signOut = async () => switchTo(null)
export const sendEmailVerification = async () => {}
export const sendPasswordResetEmail = async () => {}
