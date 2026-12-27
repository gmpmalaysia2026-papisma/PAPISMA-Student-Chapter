export default {
  objectives: ['Membezakan prosedur yang membatalkan puasa dengan yang tidak', 'Menerangkan qada dan fidyah kepada pesakit', 'Menasihati pesakit diabetes bila perlu berbuka'],
  sections: [
    { title: 'Siapa yang diberi keringanan', blocks: [
      { p: 'Pesakit yang puasanya memudaratkan kesihatan dibenarkan berbuka. Keputusan itu dibuat bersama doktor yang dipercayai, bukan dengan menghentikan ubat sendiri.' },
      { tip: 'Sesiapa di antara kamu yang sakit atau dalam musafir, maka gantilah pada hari-hari yang lain. (Maksud al-Baqarah: 184)' },
      { acc: [
        { t: 'Penyakit yang ada harapan sembuh', b: 'Berbuka dan qada selepas sembuh.' },
        { t: 'Penyakit kronik tanpa harapan sembuh, atau warga emas yang tidak mampu', b: 'Membayar fidyah bagi setiap hari yang ditinggalkan, tanpa qada.' },
        { t: 'Ibu hamil atau menyusu', b: 'Qada. Jika berbuka kerana bimbang akan bayi, qada berserta fidyah menurut panduan Pulau Pinang.' },
      ] },
    ] },
    { title: 'Tidak membatalkan puasa', blocks: [
      { p: 'Menurut panduan Jabatan Mufti Negeri Pulau Pinang:' },
      { list: ['Semua jenis suntikan, ujian darah dan derma darah', 'Titis mata dan titis telinga', 'GTN bawah lidah untuk sakit dada, selagi tidak ditelan', 'Dialisis', 'Krim, tampalan kulit dan balutan', 'Angiogram melalui salur darah', 'Bius setempat dan bius separuh badan', 'Rawatan gigi, selagi tiada bahan ditelan'] },
      { tip: 'Ujian gula darah dengan cucukan jari tidak membatalkan puasa. Ramai pesakit berhenti memantau gula kerana salah faham ini.' },
    ] },
    { title: 'Membatalkan puasa', blocks: [
      { p: 'Panduan yang sama menyenaraikan prosedur berikut sebagai membatalkan puasa:' },
      { list: ['Inhaler untuk asma atau penyakit paru-paru kronik', 'Endoskopi atau gastroskopi', 'Suppositori, enema dan pemeriksaan dalam rektum', 'Pesari, cucian atau pemeriksaan dalam faraj', 'Kateter ke dalam saluran kencing', 'Bius umum yang menggunakan gas'] },
      { p: 'Terdapat perbezaan pandangan ulama bagi beberapa perkara, terutamanya inhaler. Rujuk mufti negeri anda jika pesakit bertanya.' },
      { kes: { q: 'Pesakit asma sesak nafas pada jam 4 petang bulan Ramadan dan enggan menggunakan inhaler. Apakah tindakan anda?', o: ['Tunggu sehingga waktu berbuka', 'Minta gunakan inhaler sekarang dan terangkan puasa boleh diqada', 'Beri air zamzam'], a: 1, e: 'Memelihara nyawa didahulukan. Serangan asma boleh membawa maut, manakala puasa boleh diganti.' } },
    ] },
    { title: 'Diabetes dan Ramadan', blocks: [
      { p: 'Pesakit diabetes wajar menemui doktor sebelum Ramadan untuk menilai risiko dan menyesuaikan dos ubat. Risiko sangat tinggi termasuk hipoglisemia teruk berulang dalam tiga bulan sebelum Ramadan dan ketoasidosis diabetik.' },
      { list: ['Berbuka segera jika gula darah di bawah 3.9 mmol/L', 'Berbuka jika gula darah melebihi 16.6 mmol/L', 'Berbuka jika berasa tidak sihat, walau apa pun bacaan', 'Semak gula lebih kerap: sebelum sahur, pagi, tengah hari, petang, sebelum dan selepas iftar'] },
      { kes: { q: 'Bacaan gula pesakit ialah 3.4 mmol/L, sejam sebelum Maghrib. Pesakit mahu menghabiskan puasa.', o: ['Benarkan kerana hampir waktu berbuka', 'Berbuka sekarang dan rawat hipoglisemia', 'Ulang ujian selepas Maghrib'], a: 1, e: 'Di bawah 3.9 mmol/L ialah had untuk berbuka segera, tanpa mengira baki masa.' } },
    ] },
  ],
  quiz: [
    { q: 'Yang manakah TIDAK membatalkan puasa?', o: ['Gastroskopi', 'Suntikan insulin', 'Enema', 'Suppositori'], a: 1, e: 'Suntikan tidak membatalkan puasa.' },
    { q: 'Pesakit warga emas dengan penyakit kronik tanpa harapan sembuh perlu…', o: ['Qada sahaja', 'Fidyah sahaja', 'Qada dan fidyah', 'Tiada apa-apa'], a: 1, e: 'Fidyah bagi setiap hari yang ditinggalkan, tanpa qada.' },
    { q: 'Pada bacaan gula berapakah pesakit diabetes perlu berbuka segera?', o: ['Di bawah 3.9 mmol/L', 'Di bawah 7.0 mmol/L', 'Melebihi 10 mmol/L', 'Tiada had'], a: 0, e: 'Di bawah 3.9 atau melebihi 16.6 mmol/L menurut panduan IDF-DAR.' },
    { q: 'Ujian darah ketika berpuasa…', o: ['Membatalkan puasa', 'Tidak membatalkan puasa', 'Hanya boleh pada waktu malam', 'Haram'], a: 1, e: 'Ujian darah dan derma darah tidak membatalkan puasa.' },
    { q: 'Bilakah pesakit diabetes patut berjumpa doktor tentang puasa?', o: ['Selepas pengsan', 'Pada hari raya', 'Sebelum Ramadan', 'Tidak perlu'], a: 2, e: 'Penilaian risiko dan pelarasan ubat dibuat sebelum Ramadan.' },
  ],
  refs: [
    ['Panduan Bersolat, Bersuci dan Berpuasa bagi Pesakit, Jabatan Mufti Negeri Pulau Pinang (2016)', 'https://mufti.penang.gov.my/index.php/awam/senarai-penerbitan/185-buku-panduan-bersolat-bersuci-berpuasa-bagi-pesakit/file'],
    ['Guide to a Safe Fast, IDF dan DAR International Alliance', 'https://idf.org/media/uploads/2024/08/DAR-guide-to-safe-fast-EN.pdf'],
  ],
}
