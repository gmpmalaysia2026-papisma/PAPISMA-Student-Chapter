export default {
  objectives: ['Mengukur tekanan darah dengan teknik yang betul', 'Mentafsir bacaan tekanan darah dan gula', 'Menentukan bila peserta perlu dirujuk'],
  sections: [
    { title: 'Mengapa saringan penting', blocks: [
      { p: 'Tinjauan NHMS 2023 mendapati 15.6% orang dewasa di Malaysia menghidap diabetes dan 29.2% menghidap darah tinggi. Kira-kira dua daripada lima dalam setiap kumpulan itu tidak tahu mereka menghidapnya.' },
      { list: ['Diabetes: 9.7% tahu, 5.9% tidak tahu', 'Darah tinggi: 17.3% tahu, 11.9% tidak tahu', 'Kolesterol tinggi: 15.2% tahu, 18.1% tidak tahu'] },
    ] },
    { title: 'Mengukur tekanan darah', blocks: [
      { steps: ['Pastikan tiada rokok, makanan, kafein atau senaman dalam 30 minit sebelumnya.', 'Dudukkan peserta dengan belakang dan lengan disokong, kaki tidak bersilang.', 'Rehat sekurang-kurangnya seminit dan jangan bercakap.', 'Guna saiz kaf yang betul, separas jantung.', 'Ambil dua bacaan selang 1 hingga 2 minit. Ambil bacaan ketiga jika beza melebihi 10 mmHg.', 'Purata dua bacaan terakhir.'] },
      { kes: { q: 'Peserta baru selesai minum kopi dan berjalan laju ke khemah anda. Bacaan pertama 152/94. Apakah tindakan anda?', o: ['Beritahu dia menghidap darah tinggi', 'Minta berehat dan ulang ukuran dengan teknik betul', 'Beri ubat'], a: 1, e: 'Kafein dan aktiviti menaikkan bacaan. Diagnosis pula memerlukan bacaan tinggi pada sekurang-kurangnya dua kesempatan berasingan.' } },
    ] },
    { title: 'Mentafsir tekanan darah', blocks: [
      { p: 'CPG Hipertensi Malaysia mentakrifkan hipertensi sebagai 140/90 mmHg atau lebih secara berterusan. Rujukan mengikut bacaan awal:' },
      { list: ['Bawah 120/80: semak semula dalam setahun', '120-139 atau 80-89: nilai risiko kardiovaskular, semak semula dalam 3 hingga 6 bulan', '140-159 atau 90-99: sahkan dalam masa 2 bulan', '160-179 atau 100-109: nilai dalam masa sebulan', '180-209 atau 110-119: nilai dalam masa seminggu', '210/120 atau lebih: perlu penilaian dan rawatan pada hari yang sama'] },
      { tip: 'Bacaan 180/110 atau lebih berserta sakit dada, sesak nafas, kelemahan sebelah badan, sakit kepala teruk atau gangguan penglihatan ialah kecemasan. Hubungi 999.' },
    ] },
    { title: 'Mentafsir gula darah', blocks: [
      { p: 'Nilai diagnostik CPG Diabetes Malaysia (edisi ke-6), menggunakan plasma vena:' },
      { list: ['Diabetes: puasa 7.0 mmol/L atau lebih, atau rawak 11.1 mmol/L atau lebih', 'HbA1c 6.3% atau lebih: diabetes', 'HbA1c 5.7% hingga di bawah 6.3%: pradiabetes', 'Puasa 6.1 hingga 6.9 mmol/L: glukosa puasa terganggu'] },
      { p: 'Peserta tanpa simptom perlu ujian pengesahan pada hari lain, atau dua ujian berbeza yang tidak normal daripada sampel yang sama. Cucukan jari di program komuniti ialah saringan, bukan diagnosis.' },
      { p: 'CPG menyarankan saringan tahunan bagi orang dewasa berumur lebih 30 tahun.' },
    ] },
    { title: 'Bercakap dengan peserta', blocks: [
      { list: ['Sampaikan keputusan secara peribadi, bukan di hadapan orang lain', 'Guna ayat “bacaan ini tinggi dan perlu disahkan”, bukan “awak sakit”', 'Tulis bacaan, tarikh dan tempat rujukan pada kad', 'Jangan minta peserta menghentikan atau menukar ubat', 'Rujuk doktor bertugas apabila ragu'] },
    ] },
  ],
  quiz: [
    { q: 'Hipertensi ditakrifkan sebagai tekanan darah berterusan…', o: ['120/80 atau lebih', '130/85 atau lebih', '140/90 atau lebih', '160/100 atau lebih'], a: 2, e: '140/90 mmHg atau lebih pada sekurang-kurangnya dua kesempatan.' },
    { q: 'HbA1c 6.5% menurut CPG Malaysia bermaksud…', o: ['Normal', 'Pradiabetes', 'Dalam julat diabetes', 'Hipoglisemia'], a: 2, e: '6.3% atau lebih ialah julat diabetes; sahkan jika tiada simptom.' },
    { q: 'Beza dua bacaan tekanan darah ialah 14 mmHg. Apakah langkah anda?', o: ['Ambil yang paling rendah', 'Ambil bacaan ketiga', 'Ambil yang paling tinggi', 'Abaikan'], a: 1, e: 'Ambil bacaan ketiga dan purata dua yang terakhir.' },
    { q: 'Peserta tanpa simptom, bacaan 184/112. Penilaian lanjut perlu dibuat dalam…', o: ['Setahun', '6 bulan', '2 bulan', 'Seminggu'], a: 3, e: '180-209 atau 110-119: dalam masa seminggu. Jika ada simptom kerosakan organ, ia kecemasan.' },
    { q: 'Cucukan jari rawak 12.0 mmol/L di khemah saringan, tiada simptom. Apakah yang patut dikatakan?', o: ['“Awak ada diabetes”', '“Bacaan ini tinggi dan perlu disahkan di klinik”', '“Tak ada apa-apa”', '“Mula makan metformin”'], a: 1, e: 'Saringan perlu disahkan dengan ujian makmal.' },
  ],
  refs: [
    ['CPG Management of Hypertension, edisi ke-5 (2018), KKM', 'https://mymahtas2.moh.gov.my/files/CPG%20Maagement%20of%20Hypertension%20CPG%202018%20V3.8%20FA.pdf'],
    ['CPG Type 2 Diabetes Mellitus edisi ke-6, panduan rujukan pantas', 'https://www.slideshare.net/slideshow/qrt2dm6theditionqrguidedigitalpdf/266606734'],
    ['Lembaran fakta NHMS 2023, Institut Kesihatan Umum', 'https://iku.moh.gov.my/images/nhms2023/fact-sheet-nhms-2023.pdf'],
  ],
}
