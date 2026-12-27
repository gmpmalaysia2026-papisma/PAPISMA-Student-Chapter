// Senarai e-modul. Kandungan setiap modul dimuatkan hanya apabila dibuka.
import { SMART_CIRCLE } from './smart-circle'

export const MODULE_CATEGORIES = ['Tarbiah', 'Fiqh Perubatan', 'Perubatan', 'Pergigian']

/** Siri: satu kad yang membuka senarai modulnya. */
export const SERIES = [
  { id: 'sc1', category: 'Tarbiah', title: 'Smart Circle 1', desc: 'Usrah fasa 1: pengenalan usrah, Islam sebagai cara hidup, aqidah, syahadah, iman, ibadah dan akhlak.' },
  { id: 'sc2', category: 'Tarbiah', title: 'Smart Circle 2', desc: 'Usrah fasa 2: jahiliyah dan ideologi, dakwah, amar makruf nahi mungkar, amal jama’ie dan pengenalan jemaah.' },
]

export const MODULES = [
  ...SMART_CIRCLE,
  { id: 'solat-pesakit', category: 'Fiqh Perubatan', title: 'Bersuci dan Solat Pesakit', desc: 'Wuduk dengan balutan, tayammum, kateter dan stoma, serta solat mengikut kemampuan.', minutes: 12, load: () => import('./solat-pesakit') },
  { id: 'puasa-rawatan', category: 'Fiqh Perubatan', title: 'Puasa dan Rawatan', desc: 'Prosedur yang membatalkan puasa dan yang tidak, qada dan fidyah, serta pesakit diabetes pada bulan Ramadan.', minutes: 12, load: () => import('./puasa-rawatan') },
  { id: 'etika-maqasid', category: 'Fiqh Perubatan', title: 'Maqasid Syariah dan Etika Klinikal', desc: 'Persetujuan rawatan, aurat pesakit, vaksin, derma organ dan kematian otak.', minutes: 15, load: () => import('./etika-maqasid') },
  { id: 'cpr', category: 'Perubatan', title: 'CPR dan Tercekik', desc: 'Bantuan hayat asas untuk orang dewasa mengikut garis panduan AHA 2025.', minutes: 10, load: () => import('./cpr') },
  { id: 'saringan-ncd', category: 'Perubatan', title: 'Saringan Darah Tinggi dan Diabetes', desc: 'Mengukur, mentafsir dan merujuk semasa program klinik komuniti, berpandukan CPG Malaysia.', minutes: 14, load: () => import('./saringan-ncd') },
  { id: 'kesihatan-mulut', category: 'Pergigian', title: 'Kesihatan Mulut dan Gigi Tercabut', desc: 'Pencegahan karies dan penyakit gusi, serta pertolongan cemas apabila gigi kekal tercabut.', minutes: 12, load: () => import('./kesihatan-mulut') },
  { id: 'gigi-sistemik', category: 'Pergigian', title: 'Pergigian, Penyakit Sistemik dan Fiqh', desc: 'Hubungan gusi dengan diabetes, rawatan gigi ketika puasa, serta hukum pendakap gigi dan venir.', minutes: 12, load: () => import('./gigi-sistemik') },
]
