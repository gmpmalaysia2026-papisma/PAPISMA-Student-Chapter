export default {
  objectives: ['Membantu pesakit bersuci dengan selamat', 'Menerangkan pilihan kedudukan solat mengikut kemampuan', 'Mengenal pasti bila solat boleh dijamak'],
  sections: [
    { title: 'Prinsip: agama ini mudah', blocks: [
      { p: 'Sakit tidak menggugurkan solat selagi pesakit sedar. Yang berubah ialah cara melaksanakannya. Peranan petugas kesihatan ialah memastikan pesakit tahu bahawa kemudahan itu ada.' },
      { tip: 'Allah menghendaki kemudahan bagi kamu dan tidak menghendaki kesukaran bagi kamu. (Maksud al-Baqarah: 185)' },
      { p: 'Kaedah fiqh yang menjadi asas: al-masyaqqah tajlib al-taysir, iaitu kesukaran membawa kepada kemudahan.' },
    ] },
    { title: 'Wuduk dengan balutan atau plaster', blocks: [
      { p: 'Panduan Jabatan Mufti Negeri Pulau Pinang (2016) menerangkan prinsip berikut:' },
      { steps: ['Basuh anggota wuduk yang boleh terkena air seperti biasa.', 'Sapu air di atas balutan jika tidak memudaratkan.', 'Teruskan anggota lain mengikut tertib.', 'Jika kebanyakan anggota wuduk tidak boleh terkena air, beralih kepada tayammum.'] },
      { tip: 'Semak dengan pasukan rawatan sebelum membasahkan balutan. Simen plaster dan luka pembedahan baharu lazimnya perlu kekal kering.' },
      { p: 'Pesakit yang tidak mampu bergerak boleh dibantu orang lain untuk mengambil wuduk. Sebaik-baiknya waris atau petugas yang sama jantina.' },
    ] },
    { title: 'Tayammum', blocks: [
      { p: 'Dalam mazhab Syafie, tayammum menggunakan tanah berdebu yang suci dan dilakukan selepas masuk waktu.' },
      { steps: ['Tanggalkan cincin dan jam.', 'Tepuk tapak tangan pada debu tanah sambil berniat untuk solat fardu.', 'Sapu seluruh muka.', 'Tepuk kali kedua, kemudian sapu kedua-dua tangan hingga siku.'] },
      { acc: [
        { t: 'Berapa solat untuk satu tayammum?', b: 'Mazhab Syafie: satu tayammum untuk satu solat fardu. Panduan yang sama menyebut mazhab Hanafi membenarkan beberapa solat dengan satu tayammum selagi tidak terbatal.' },
        { t: 'Jika tidak boleh wuduk dan tidak boleh tayammum?', b: 'Pesakit solat untuk menghormati waktu, kemudian mengulanginya apabila mampu bersuci.' },
      ] },
    ] },
    { title: 'Kateter, beg urin dan stoma', blocks: [
      { p: 'Bersihkan kawasan keluar dan kosongkan atau tukar beg setakat yang mampu, bersuci daripada hadas, kemudian terus solat. Menurut panduan Pulau Pinang, solat itu sah dan tidak perlu diulang.' },
      { kes: { q: 'Pesakit dengan kateter urin berkata, “Saya tak boleh solat sebab beg ini najis.” Apakah respons terbaik?', o: ['Setuju dan minta pesakit qada selepas keluar wad', 'Bantu kosongkan beg, bersuci, dan terangkan solatnya tetap sah', 'Cabut kateter setiap waktu solat'], a: 1, e: 'Kateter tidak menggugurkan solat. Mencabut kateter tanpa arahan klinikal boleh memudaratkan pesakit.' } },
    ] },
    { title: 'Kedudukan solat dan jamak', blocks: [
      { p: 'Asasnya hadis Imran bin Husain RA: solatlah berdiri; jika tidak mampu, duduk; jika tidak mampu, mengiring. (Riwayat al-Bukhari)' },
      { steps: ['Berdiri, jika mampu.', 'Duduk, termasuk di kerusi atau di atas katil.', 'Berbaring mengiring menghadap kiblat.', 'Menelentang dengan muka ke arah kiblat.', 'Rukuk dan sujud dengan menundukkan badan, isyarat kepala, isyarat mata, atau dalam hati, mengikut kemampuan.'] },
      { acc: [
        { t: 'Bolehkah pesakit menjamak solat?', b: 'Pesakit yang mengalami kesakitan atau kesukaran yang berat boleh menjamak Zohor dengan Asar, dan Maghrib dengan Isyak. Setiap solat kekal bilangan rakaat penuh. Subuh tidak boleh dijamak.' },
        { t: 'Pesakit yang tidak sedarkan diri', b: 'Jika tidak sedar sepanjang waktu solat, solat itu gugur dan sunat diqada. Jika sedar sebelum waktu tamat, tunaikan solat waktu itu dan ganti solat waktu sebelumnya.' },
      ] },
    ] },
  ],
  quiz: [
    { q: 'Pesakit sedar sepenuhnya tetapi lumpuh. Apakah hukum solatnya?', o: ['Gugur', 'Tetap wajib mengikut kemampuan', 'Hanya sunat', 'Diganti dengan fidyah'], a: 1, e: 'Selagi sedar, solat wajib ditunaikan mengikut kemampuan.' },
    { q: 'Balutan pada lengan tidak boleh ditanggalkan tetapi boleh disapu air. Apakah caranya?', o: ['Tinggalkan wuduk', 'Basuh anggota lain dan sapu air di atas balutan', 'Tanggalkan balutan', 'Solat tanpa bersuci'], a: 1, e: 'Basuh yang boleh dibasuh dan sapu di atas balutan jika tidak memudaratkan.' },
    { q: 'Menurut mazhab Syafie, bilakah tayammum dilakukan?', o: ['Bila-bila masa', 'Selepas masuk waktu solat', 'Sebelum masuk waktu', 'Sekali sehari'], a: 1, e: 'Selepas masuk waktu, dan satu tayammum untuk satu solat fardu.' },
    { q: 'Solat manakah yang TIDAK boleh dijamak?', o: ['Zohor', 'Asar', 'Subuh', 'Isyak'], a: 2, e: 'Jamak hanya antara Zohor dengan Asar, dan Maghrib dengan Isyak.' },
    { q: 'Pesakit tidak mampu berdiri atau duduk. Apakah kedudukan seterusnya?', o: ['Berbaring mengiring menghadap kiblat', 'Tidak perlu solat', 'Meniarap', 'Berdiri dengan bantuan'], a: 0, e: 'Mengiring dahulu; jika tidak mampu, menelentang.' },
  ],
  refs: [
    ['Panduan Bersolat, Bersuci dan Berpuasa bagi Pesakit, Jabatan Mufti Negeri Pulau Pinang (2016)', 'https://mufti.penang.gov.my/index.php/awam/senarai-penerbitan/185-buku-panduan-bersolat-bersuci-berpuasa-bagi-pesakit/file'],
    ['Panduan aurat dan solat pesakit, Hospital Tengku Ampuan Rahimah', 'https://jknselangor.moh.gov.my/htar/images/pdf/UHEI/aurat_pesakit.pdf'],
  ],
}
