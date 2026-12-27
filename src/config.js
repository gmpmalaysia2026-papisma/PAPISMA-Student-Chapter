// ISI BAHAGIAN INI. Panduan: docs/PEMASANGAN.md
// Nilai-nilai ini memang dihantar ke pelayar pengguna dan bukan rahsia;
// data dilindungi oleh firestore.rules.
// JANGAN letak kunci akaun perkhidmatan (service account) di sini.

export const firebaseConfig = {
  apiKey: "AIzaSyCGATLjANhSK0tSF2vndO3smsJqp5XlFaQ",
  authDomain: "papisma-student-chapter.firebaseapp.com",
  projectId: "papisma-student-chapter",
  storageBucket: "papisma-student-chapter.firebasestorage.app",
  messagingSenderId: "335371878649",
  appId: "1:335371878649:web:3cc229bb0348f5e5fe2228"
}

// Firebase Console > Project settings > Cloud Messaging > Web Push certificates
export const vapidKey = 'BFiG_Pg_EhAQPU0nB6vxSwRahwEmm6K9MaX2JLwFEjXKplQacqrKvSxgiuLSX8ZA9i2KLFtIHKP0tGWXdo3LHGE'

// URL web app Apps Script (berakhir dengan /exec). Tanpanya notifikasi masih
// dihantar, tetapi menunggu pencetus lima minit.
export const appsScriptUrl = ''

export const site = {
  name: 'PAPISMA Student Chapter',
  short: 'PAPISMA SC',
  tagline: 'Berilmu, Beramal, Bertaqwa',
  memberPrefix: 'PSC',
}
