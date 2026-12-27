import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, configured, db } from './firebase'

const Ctx = createContext(null)
export const useSession = () => useContext(Ctx)

export function SessionProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [member, setMember] = useState(undefined)
  const [role, setRole] = useState(undefined)

  useEffect(() => (configured ? onAuthStateChanged(auth, (u) => {
    setMember(u ? undefined : null)
    setRole(u ? undefined : null)
    setUser(u)
  }) : undefined), [])

  useEffect(() => {
    if (!user) return undefined
    const offs = [
      onSnapshot(doc(db, 'members', user.uid),
        (s) => setMember(s.exists() ? { uid: s.id, ...s.data({ serverTimestamps: 'estimate' }) } : null), () => setMember(null)),
      onSnapshot(doc(db, 'admins', user.uid), (s) => setRole(s.data()?.role ?? null), () => setRole(null)),
    ]
    return () => offs.forEach((off) => off())
  }, [user])

  const value = useMemo(() => ({
    user, member, role,
    loading: user === undefined || member === undefined || role === undefined,
    active: member?.status === 'active',
    staff: !!role,
    admin: role === 'admin',
  }), [user, member, role])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
