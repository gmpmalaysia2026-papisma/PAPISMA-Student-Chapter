// Firestore tiruan dalam ingatan. Hanya API yang digunakan oleh aplikasi.
import { seed } from '../seed.js'

const store = new Map(Object.entries(seed()))
const listeners = new Set()
const parent = (p) => p.slice(0, p.lastIndexOf('/'))
const NOW = Symbol('now')
class Inc { constructor(n) { this.n = n } }

export const serverTimestamp = () => NOW
export const increment = (n) => new Inc(n)
export const collection = (_, ...path) => ({ kind: 'col', path: path.join('/') })
export function doc(base, ...path) {
  const p = base.kind === 'col' ? [base.path, ...(path.length ? path : [`auto${Math.random().toString(36).slice(2, 12)}`])] : path
  const full = p.join('/')
  return { kind: 'doc', path: full, id: full.split('/').pop() }
}
export const where = (field, op, value) => (rows) => rows.filter((r) => (op === 'in' ? value.includes(r.d[field]) : r.d[field] === value))
export const orderBy = (field, dir) => (rows) => [...rows].sort((a, b) => (dir === 'desc' ? -1 : 1) * (a.d[field] - b.d[field]))
export const limit = (n) => (rows) => rows.slice(0, n)
export const query = (col, ...ops) => ({ ...col, ops })

const snap = (path) => ({
  id: path.split('/').pop(), ref: { kind: 'doc', path, id: path.split('/').pop() },
  exists: () => store.has(path), data: () => (store.has(path) ? { ...store.get(path) } : undefined),
})
function read(t) {
  if (t.kind === 'doc') return snap(t.path)
  let rows = [...store].filter(([p]) => parent(p) === t.path).map(([path, d]) => ({ path, d }))
  for (const op of t.ops ?? []) rows = op(rows)
  return { docs: rows.map((r) => snap(r.path)) }
}
export function onSnapshot(target, next) {
  const l = { target, next }
  listeners.add(l)
  queueMicrotask(() => listeners.has(l) && next(read(target)))
  return () => listeners.delete(l)
}
export const getDoc = async (ref) => snap(ref.path)

const resolve = (data, old = {}) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v === NOW ? new Date() : v instanceof Inc ? (old[k] ?? 0) + v.n : v]))

function commit(writes) {
  // Satu-satunya peraturan yang perlu ditiru: kod kehadiran mesti betul.
  for (const { path, data } of writes) {
    if (data?.method === 'code' && data.code !== store.get(`eventSecrets/${store.get(path).eventId}`)?.code) {
      throw Object.assign(new Error('Ditolak'), { code: 'permission-denied' })
    }
  }
  const touched = new Set()
  for (const { type, path, data, merge } of writes) {
    touched.add(path)
    const old = store.get(path)
    if (type === 'delete') store.delete(path)
    else if (type === 'update' && !old) throw Object.assign(new Error('Tiada'), { code: 'not-found' })
    else store.set(path, { ...(type === 'update' || merge ? old : {}), ...resolve(data, old) })
  }
  const cols = new Set([...touched].map(parent))
  for (const l of [...listeners]) {
    if (l.target.kind === 'doc' ? touched.has(l.target.path) : cols.has(l.target.path)) queueMicrotask(() => listeners.has(l) && l.next(read(l.target)))
  }
}
function writer() {
  const w = []
  return {
    w,
    set: (r, data, o) => { w.push({ type: 'set', path: r.path, data, merge: o?.merge }) },
    update: (r, data) => { w.push({ type: 'update', path: r.path, data }) },
    delete: (r) => { w.push({ type: 'delete', path: r.path }) },
  }
}
export const writeBatch = () => { const b = writer(); return { ...b, commit: async () => commit(b.w) } }
export async function runTransaction(_, fn) {
  const t = writer()
  const result = await fn({ ...t, get: getDoc })
  commit(t.w)
  return result
}
export const setDoc = async (r, data, o) => commit([{ type: 'set', path: r.path, data, merge: o?.merge }])
export const updateDoc = async (r, data) => commit([{ type: 'update', path: r.path, data }])
export const deleteDoc = async (r) => commit([{ type: 'delete', path: r.path }])
export const addDoc = async (col, data) => { const r = doc(col); await setDoc(r, data); return r }
