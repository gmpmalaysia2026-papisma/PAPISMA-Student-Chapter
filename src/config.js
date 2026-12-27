// ISI BAHAGIAN INI. Panduan: docs/PEMASANGAN.md
// Nilai-nilai ini memang dihantar ke pelayar pengguna dan bukan rahsia;
// data dilindungi oleh firestore.rules.
// JANGAN letak kunci akaun perkhidmatan (service account) di sini.

export const firebaseConfig = {
  apiKey: 'ISI_API_KEY',
  authDomain: 'ISI_PROJECT_ID.firebaseapp.com',
  projectId: 'ISI_PROJECT_ID',
  messagingSenderId: 'ISI_SENDER_ID',
  appId: 'ISI_APP_ID',
}

// Firebase Console > Project settings > Cloud Messaging > Web Push certificates
export const vapidKey = ''

// URL web app Apps Script (berakhir dengan /exec). Tanpanya notifikasi masih
// dihantar, tetapi menunggu pencetus lima minit.
export const appsScriptUrl = ''

export const site = {
  name: 'PAPISMA Student Chapter',
  short: 'PAPISMA SC',
  tagline: 'Berilmu, Beramal, Bertaqwa',
  memberPrefix: 'PSC',
}
