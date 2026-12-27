export default {
  objectives: ['Menerangkan hubungan dua hala penyakit gusi dan diabetes', 'Menjawab soalan lazim tentang rawatan gigi ketika puasa', 'Membezakan rawatan gigi yang harus dengan ubah suai kosmetik'],
  sections: [
    { title: 'Mulut sebahagian daripada badan', blocks: [
      { p: 'Penyakit mulut berkongsi faktor risiko dengan penyakit jantung, kanser dan diabetes: tembakau, alkohol dan gula berlebihan. Pelajar perubatan dan pergigian merawat pesakit yang sama.' },
      { p: 'Rokok, alkohol dan sirih pinang ialah antara punca utama kanser mulut.' },
      { tip: 'Ulser atau tompok dalam mulut yang tidak sembuh perlu diperiksa doktor gigi.' },
    ] },
    { title: 'Penyakit gusi dan diabetes', blocks: [
      { p: 'Hubungannya dua hala. Diabetes yang tidak terkawal memburukkan penyakit gusi, dan keradangan gusi menyukarkan kawalan gula.' },
      { p: 'Ulasan Cochrane mendapati rawatan periodontitis menurunkan HbA1c secara purata 0.43 mata peratusan pada 3 hingga 4 bulan dan 0.30 pada 6 bulan, dengan bukti berkepastian sederhana.' },
      { list: ['Tanya pesakit diabetes tentang gusi berdarah dan gigi longgar', 'Tanya pesakit periodontitis tentang ujian gula', 'Rujuk antara klinik perubatan dan pergigian'] },
      { kes: { q: 'Pesakit diabetes mengadu gigi longgar dan gusi bengkak. HbA1c 9.1%. Apakah langkah terbaik?', o: ['Tambah ubat gula sahaja', 'Rujuk ke klinik gigi serta optimumkan kawalan gula', 'Cabut semua gigi'], a: 1, e: 'Kedua-dua masalah saling memburukkan, jadi rawat serentak.' } },
    ] },
    { title: 'Rawatan gigi ketika puasa', blocks: [
      { p: 'KKM, merujuk garis panduan JAKIM, menyatakan rawatan pergigian tidak membatalkan puasa selagi pesakit tidak menelan sebarang bahan dengan sengaja.' },
      { list: ['Bius setempat tidak membatalkan puasa', 'Pejabat Mufti Wilayah Persekutuan menyatakan cabutan gigi tidak membatalkan puasa, tetapi menasihatkan ia dibuat pada waktu malam jika tidak mendesak', 'Gunakan sedutan yang baik dan minta pesakit meludah'] },
      { kes: { q: 'Pesakit sakit gigi teruk dan bengkak muka pada bulan Ramadan mahu menunggu hingga raya. Apakah nasihat anda?', o: ['Setuju', 'Dapatkan rawatan sekarang', 'Berkumur sahaja'], a: 1, e: 'Bengkak muka boleh menandakan jangkitan yang merebak. Rawatan tidak membatalkan puasa, dan jika perlu berbuka, puasa boleh diqada.' } },
    ] },
    { title: 'Pendakap gigi, venir dan kosmetik', blocks: [
      { p: 'Pejabat Mufti Wilayah Persekutuan (Irsyad Hukum 663) mengharuskan pendakap gigi dan venir untuk merawat kerosakan atau mengembalikan fungsi asal gigi.' },
      { acc: [
        { t: 'Harus', b: 'Membetulkan gigitan atau gigi tidak sekata yang menjejaskan fungsi, memulihkan gigi patah, retak atau haus.' },
        { t: 'Tidak dibenarkan', b: 'Mengubah gigi yang sihat semata-mata untuk kecantikan tanpa keperluan rawatan.' },
      ] },
      { tip: 'Dapatkan rawatan daripada doktor gigi berdaftar. Pendakap dan venir oleh pengamal tidak sah boleh menyebabkan jangkitan dan kehilangan gigi.' },
    ] },
  ],
  quiz: [
    { q: 'Hubungan periodontitis dengan diabetes ialah…', o: ['Tiada kaitan', 'Dua hala', 'Hanya diabetes menjejaskan gusi', 'Hanya pada kanak-kanak'], a: 1, e: 'Kedua-duanya saling mempengaruhi.' },
    { q: 'Rawatan gigi ketika puasa…', o: ['Sentiasa membatalkan', 'Tidak membatalkan selagi tiada bahan ditelan dengan sengaja', 'Haram', 'Hanya boleh untuk kanak-kanak'], a: 1, e: 'Menurut garis panduan JAKIM yang dirujuk KKM.' },
    { q: 'Venir pada gigi sihat semata-mata untuk kelihatan cantik…', o: ['Digalakkan', 'Tidak dibenarkan menurut Irsyad Hukum 663', 'Wajib', 'Bergantung pada harga'], a: 1, e: 'Ia harus apabila merawat kerosakan atau memulihkan fungsi.' },
    { q: 'Kesan purata rawatan periodontitis pada HbA1c dalam 3 hingga 4 bulan ialah…', o: ['Naik 1%', 'Tiada kesan', 'Turun kira-kira 0.4 mata peratusan', 'Turun 5 mata peratusan'], a: 2, e: '0.43 mata peratusan menurut ulasan Cochrane.' },
    { q: 'Faktor risiko utama kanser mulut termasuk…', o: ['Tembakau dan sirih pinang', 'Air mineral', 'Berus lembut', 'Fluorida'], a: 0, e: 'Tembakau, alkohol dan pinang ialah antara punca utama.' },
  ],
  refs: [
    ['Treatment of periodontitis for glycaemic control, Cochrane', 'https://www.cochrane.org/CD004714'],
    ['Oral health fact sheet, Pertubuhan Kesihatan Sedunia', 'https://www.who.int/News-Room/Fact-Sheets/Detail/Oral-Health'],
    ['Rawatan pergigian ketika puasa, Kementerian Kesihatan Malaysia', 'https://x.com/KKMPutrajaya/status/2033036190631465165'],
    ['Cabutan gigi pada siang Ramadan, Pejabat Mufti Wilayah Persekutuan', 'https://muftiwp.gov.my/en/artikel/irsyad-fatwa/irsyad-fatwa-khas-ramadhan-cat/1956-tooth-extraction-during-the-day-in-ramadhan'],
    ['Irsyad Hukum 663: Pendakap gigi dan venir', 'https://muftiwp.gov.my/en/artikel/irsyad-fatwa/irsyad-fatwa-umum-cat/5101-irsyad-hukum-series-663-the-ruling-on-wearing-dental-braces-and-veneers-in-islam'],
  ],
}
