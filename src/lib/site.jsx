import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { doc, setDoc } from 'firebase/firestore'
import { configured, db } from './firebase'
import { col, useList, useOne } from './data'
import { useSession } from './session'
import { CAMPUSES, CATEGORIES, COURSES } from './constants'
import { MODULES } from '../modules'

const Ctx = createContext(null)
/** Tetapan laman, pilihan borang, e-modul dan keadaan mod sunting. */
export const useSite = () => useContext(Ctx)

export const saveSite = (data) => setDoc(doc(db, 'settings', 'site'), data, { merge: true })

export const MODULE_POINTS = 10

/** Gabungkan modul asal dengan versi yang disunting atau ditambah oleh admin (koleksi `modules`). */
function mergeModules(docs) {
  const saved = new Map(docs.map((d) => [d.id, d]))
  const base = MODULES.map((m) => ({ points: MODULE_POINTS, builtin: true, ...m, ...saved.get(m.id) }))
  const extra = docs.filter((d) => !MODULES.some((m) => m.id === d.id))
  return [...base, ...extra].map((m) => ({ ...m, load: m.body ? async () => JSON.parse(m.body) : async () => (await m.load()).default }))
}

export function SiteProvider({ children }) {
  const { admin } = useSession()
  const settings = useOne(configured ? 'settings/site' : null)
  const saved = useList(() => (configured ? col('modules') : null))
  const [on, setEditing] = useState(false)
  useEffect(() => { if (!admin) setEditing(false) }, [admin])
  const value = useMemo(() => {
    const list = (k, fallback) => (settings?.[k]?.length ? settings[k] : fallback)
    return {
      settings,
      editing: on && admin,
      setEditing,
      campuses: list('campuses', CAMPUSES),
      courses: list('courses', COURSES),
      categories: list('categories', CATEGORIES),
      modules: saved.data && mergeModules(saved.data),
    }
  }, [settings, saved.data, on, admin])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
