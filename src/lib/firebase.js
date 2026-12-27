import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import {
  connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
} from 'firebase/firestore'
import { firebaseConfig } from '../config'

const emulator = import.meta.env.VITE_EMULATOR === '1'
export const configured = emulator || !firebaseConfig.apiKey.startsWith('ISI_')

export const app = initializeApp(emulator ? { apiKey: 'demo', projectId: 'demo-rules', appId: 'demo' } : firebaseConfig)
export const auth = getAuth(app)
auth.languageCode = 'ms'
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})

if (emulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
