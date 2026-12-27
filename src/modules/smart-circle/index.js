// Dijana daripada repo e-modulesmartcircle dan e-modulesmartcircle2. Kandungan setiap modul dimuatkan apabila dibuka.
export const SMART_CIRCLE = [
  { id: 'sc1-m1', series: 'sc1', category: 'Tarbiah', title: 'Pengenalan Usrah', desc: 'Keluarga yang dibina atas iman dan ukhuwwah.', minutes: 17, load: () => import('./sc1-m1') },
  { id: 'sc1-m2', series: 'sc1', category: 'Tarbiah', title: 'Islam sebagai Cara Hidup', desc: 'Muslim 24 jam.', minutes: 15, load: () => import('./sc1-m2') },
  { id: 'sc1-m3', series: 'sc1', category: 'Tarbiah', title: 'Aqidah Islamiyyah', desc: 'Akar yang meneguhkan pokok iman.', minutes: 15, load: () => import('./sc1-m3') },
  { id: 'sc1-m3i', series: 'sc1', category: 'Tarbiah', title: 'Syahadah & Tuntutannya', desc: 'Kesaksian yang menuntut pembuktian.', minutes: 14, load: () => import('./sc1-m3i') },
  { id: 'sc1-m3ii', series: 'sc1', category: 'Tarbiah', title: 'Iman', desc: 'Enam rukun yang menghidupkan jiwa.', minutes: 15, load: () => import('./sc1-m3ii') },
  { id: 'sc1-m5', series: 'sc1', category: 'Tarbiah', title: 'Ibadah & Syariat dalam Islam', desc: 'Seluruh hidup sebagai pengabdian.', minutes: 13, load: () => import('./sc1-m5') },
  { id: 'sc1-m6', series: 'sc1', category: 'Tarbiah', title: 'Akhlak Islamiyyah', desc: 'Cermin iman dalam tingkah laku.', minutes: 14, load: () => import('./sc1-m6') },
  { id: 'sc2-f2m1', series: 'sc2', category: 'Tarbiah', title: 'Jahiliyah dan Ideologi', desc: 'Mengenal jahiliyah moden dan \'isme\' ciptaan manusia.', minutes: 21, load: () => import('./sc2-f2m1') },
  { id: 'sc2-f2m2', series: 'sc2', category: 'Tarbiah', title: 'Dakwah Islamiyyah', desc: 'Menyeru kepada Allah dengan hikmah.', minutes: 17, load: () => import('./sc2-f2m2') },
  { id: 'sc2-f2m3', series: 'sc2', category: 'Tarbiah', title: 'Amar Makruf Nahi Mungkar', desc: 'Menyuruh kebaikan, mencegah kemungkaran.', minutes: 15, load: () => import('./sc2-f2m3') },
  { id: 'sc2-f2m4', series: 'sc2', category: 'Tarbiah', title: 'Amal Jama\'ie dan Tuntutannya', desc: 'Bekerja bersama dalam satu saf yang tersusun.', minutes: 13, load: () => import('./sc2-f2m4') },
  { id: 'sc2-f2m5', series: 'sc2', category: 'Tarbiah', title: 'Pengenalan Jemaah', desc: 'Berjemaah sebagai satu kewajipan.', minutes: 16, load: () => import('./sc2-f2m5') },
]
