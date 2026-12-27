export default {
  objectives: ['Menerangkan punca karies dan penyakit gusi', 'Memberi nasihat penjagaan mulut mengikut umur', 'Bertindak betul apabila gigi kekal tercabut'],
  sections: [
    { title: 'Keadaan di Malaysia', blocks: [
      { p: 'Tinjauan NOHSA 2020 mendapati 85.1% orang dewasa mengalami karies dan 94.5% mempunyai tisu gusi yang tidak sihat. Periodontitis direkodkan pada 38.2%.' },
      { tip: 'Kebanyakan masalah ini boleh dicegah. Itulah nilai ceramah lima minit di program komuniti.' },
    ] },
    { title: 'Karies dan penyakit gusi', blocks: [
      { acc: [
        { t: 'Karies', b: 'Bakteria dalam plak menukar gula menjadi asid yang merosakkan gigi. Risikonya meningkat dengan pengambilan gula yang tinggi, kurang fluorida dan plak yang tidak dibersihkan.' },
        { t: 'Gingivitis', b: 'Gusi bengkak atau berdarah, terutamanya ketika memberus.' },
        { t: 'Periodontitis', b: 'Gusi dan tulang penyokong terjejas sehingga gigi boleh longgar atau tanggal. Faktor utama ialah kebersihan mulut yang lemah dan tembakau.' },
      ] },
      { kes: { q: 'Seorang mak cik berhenti memberus kawasan gusi yang berdarah kerana takut bertambah teruk. Apakah nasihat anda?', o: ['Teruskan mengelak kawasan itu', 'Terus memberus dengan lembut dan dapatkan pemeriksaan gigi', 'Berkumur air garam sahaja'], a: 1, e: 'Pendarahan selalunya tanda keradangan akibat plak. Mengelak memberus menambah plak.' } },
    ] },
    { title: 'Penjagaan harian', blocks: [
      { list: ['Berus dua kali sehari dengan ubat gigi berfluorida 1000 hingga 1500 ppm', 'Ludah buih, dan elakkan berkumur banyak air supaya fluorida kekal pada gigi', 'Hadkan makanan dan minuman bergula', 'Jauhi rokok, vape dan sirih pinang', 'Buat pemeriksaan gigi berkala'] },
      { acc: [
        { t: 'Bayi 6 hingga 12 bulan', b: 'Bersihkan gusi dan gigi dengan berus lembut dan air. Lawatan gigi pertama sebelum umur 12 bulan.' },
        { t: 'Kanak-kanak 1 hingga 4 tahun', b: 'Ibu bapa memberus untuk anak, sekurang-kurangnya dua kali sehari, dengan ubat gigi berfluorida sebesar kacang pea.' },
      ] },
      { tip: 'Bersugi ialah sunnah, dan memberus gigi mencapai tujuan yang sama. Ini pembuka bicara yang baik di surau dan sekolah.' },
    ] },
    { title: 'Gigi kekal tercabut', blocks: [
      { p: 'Setiap minit penting. Sel pada akar gigi mula mati apabila kering, dan kebanyakannya tidak lagi hidup selepas kira-kira 30 minit.' },
      { steps: ['Pastikan ia gigi kekal. Gigi susu tidak ditanam semula.', 'Pegang pada mahkota, bukan akar.', 'Jika kotor, bilas seketika dengan susu, salin atau air liur. Jangan gosok.', 'Masukkan semula ke dalam soket dan minta mangsa menggigit kain kasa.', 'Jika tidak dapat, simpan dalam susu. Jangan biarkan kering.', 'Terus ke klinik gigi atau jabatan kecemasan.'] },
      { kes: { q: 'Anak berumur 4 tahun terjatuh dan gigi susu hadapannya tercabut. Apakah tindakan anda?', o: ['Tanam semula segera', 'Jangan tanam semula; tekan pendarahan dan bawa ke doktor gigi', 'Simpan dalam susu untuk ditanam esok'], a: 1, e: 'Menanam semula gigi susu boleh mencederakan gigi kekal yang sedang membesar di bawahnya.' } },
    ] },
  ],
  quiz: [
    { q: 'Medium simpanan terbaik yang mudah didapati bagi gigi kekal tercabut ialah…', o: ['Tisu kering', 'Susu', 'Ubat kumur', 'Ais'], a: 1, e: 'Susu ialah pilihan pertama; air lebih baik daripada kering, tetapi bukan pilihan utama.' },
    { q: 'Bahagian gigi yang boleh dipegang ialah…', o: ['Akar', 'Mahkota', 'Mana-mana', 'Hujung akar'], a: 1, e: 'Memegang akar merosakkan sel yang diperlukan untuk melekat semula.' },
    { q: 'Kepekatan fluorida yang disyorkan WHO dalam ubat gigi ialah…', o: ['100-200 ppm', '1000-1500 ppm', '5000-8000 ppm', 'Tanpa fluorida'], a: 1, e: '1000 hingga 1500 ppm, dua kali sehari.' },
    { q: 'Lawatan gigi pertama kanak-kanak sepatutnya…', o: ['Sebelum umur 12 bulan', 'Umur 7 tahun', 'Apabila sakit', 'Selepas gigi susu gugur'], a: 0, e: 'Garis panduan KKM: sebelum umur 12 bulan.' },
    { q: 'Gusi berdarah ketika memberus paling kerap menandakan…', o: ['Berus terlalu mahal', 'Keradangan gusi', 'Gigi sihat', 'Kurang air'], a: 1, e: 'Ia tanda awal gingivitis dan perlu diperiksa.' },
  ],
  refs: [
    ['Toothpaste advice chart, HealthEd New Zealand', 'https://healthed.govt.nz/cdn/shop/files/HE1060-Toothpaste-advice-chart-2-pager.pdf'],
    ['Lembaran fakta NOHSA 2020, Program Kesihatan Pergigian KKM', 'https://hq.moh.gov.my/ohp/images/pdf/4.-penyelidikan-kesihatan-pergigian/fact-sheet-nohsa-2020.pdf'],
    ['Oral health fact sheet, Pertubuhan Kesihatan Sedunia', 'https://www.who.int/News-Room/Fact-Sheets/Detail/Oral-Health'],
    ['Garis panduan pergigian toddler (2022), KKM', 'https://hq.moh.gov.my/ohp/images/pdf/publication/FINAL%20GP%20TODDLER%202022%2010.10.2022.pdf'],
    ['IADT guidelines: Avulsion of permanent teeth (2020)', 'https://eprints.whiterose.ac.uk/161687/1/IADT%20guidelines%20-%20Avulsion%20of%20permanent%20teeth.pdf'],
  ],
}
