export default {
  objectives: ['Mengaitkan lima maqasid dengan keputusan klinikal', 'Menyenaraikan syarat persetujuan rawatan yang sah', 'Menerangkan pendirian fatwa tentang vaksin, derma organ dan kematian otak'],
  sections: [
    { title: 'Lima maqasid di wad', blocks: [
      { p: 'Maqasid syariah ialah tujuan yang dipelihara oleh hukum Islam. Dalam rawatan, ia membantu kita menimbang pilihan yang bercanggah.' },
      { acc: [
        { t: 'Agama', b: 'Memudahkan pesakit bersuci dan solat serta menghormati keyakinannya.' },
        { t: 'Nyawa', b: 'Asas rawatan kecemasan, pembedahan dan pencegahan penyakit.' },
        { t: 'Akal', b: 'Rawatan kesihatan mental dan ketagihan, serta kapasiti pesakit membuat keputusan.' },
        { t: 'Keturunan', b: 'Kesihatan ibu dan anak serta isu perubatan reproduktif.' },
        { t: 'Harta', b: 'Mengelakkan ujian dan rawatan yang tidak perlu.' },
      ] },
      { tip: 'Dua kaedah yang kerap digunakan: tidak boleh memudaratkan diri dan orang lain (la darar wa la dirar), dan darurat mengharuskan perkara yang dilarang, setakat yang perlu.' },
    ] },
    { title: 'Persetujuan rawatan', blocks: [
      { p: 'Garis panduan Majlis Perubatan Malaysia menetapkan pesakit mesti mempunyai kapasiti, diberi maklumat dan bersetuju secara bebas. Pesakit boleh menarik balik persetujuan sebelum rawatan.' },
      { list: ['Terangkan diagnosis, pilihan, manfaat, risiko dan akibat tanpa rawatan', 'Persetujuan umum semasa kemasukan wad tidak mencukupi untuk setiap prosedur', 'Rekod perbincangan dalam nota pesakit', 'Dalam kecemasan yang mengancam nyawa, rawatan boleh diberi tanpa persetujuan setakat yang perlu segera'] },
      { kes: { q: 'Suami mahu menandatangani persetujuan histerektomi bagi pihak isterinya yang sedar dan waras. Apakah yang betul?', o: ['Tandatangan suami memadai', 'Isteri sendiri mesti memberi persetujuan', 'Doktor boleh membuat keputusan'], a: 1, e: 'Perbincangan dengan suami digalakkan, tetapi tidak menggantikan keputusan pesakit sendiri.' } },
    ] },
    { title: 'Aurat dan maruah pesakit', blocks: [
      { p: 'KKM melancarkan Garis Panduan Penjagaan Aurat Pesakit pada 29 November 2026, bermula di Hospital Raja Perempuan Zainab II, Kota Bharu.' },
      { list: ['Dedahkan kawasan yang perlu diperiksa sahaja, kemudian tutup semula', 'Terangkan apa yang akan dilakukan dan minta izin', 'Pastikan ada peneman, terutamanya bagi pemeriksaan oleh petugas berlainan jantina', 'Dalam kecemasan, selamatkan nyawa dahulu dan tutup aurat sebaik pesakit stabil'] },
    ] },
    { title: 'Vaksin dan bahan ubat', blocks: [
      { p: 'Pejabat Mufti Wilayah Persekutuan (Bayan Linnas 59) memutuskan vaksinasi adalah harus, dengan syarat antaranya terdapat keperluan, manfaatnya terbukti, dan kesan sampingannya tidak melebihi mudarat tanpa vaksin.' },
      { p: 'Bahan asal yang najis boleh menjadi harus jika melalui istihalah, iaitu perubahan yang menukar nama dan sifatnya.' },
    ] },
    { title: 'Derma organ dan kematian otak', blocks: [
      { acc: [
        { t: 'Derma organ', b: 'Muzakarah Fatwa Kebangsaan pada 23-24 Jun 1970 mengharuskan pemindahan jantung dan mata si mati apabila ia ikhtiar terakhir, dengan pengesahan kematian, keizinan dan langkah mengelakkan perdagangan organ. Bayan Linnas 176 (2019) menyatakan derma organ dan tisu harus dan digalakkan, kecuali testis dan rahim kerana melibatkan nasab.' },
        { t: 'Kematian otak', b: 'Dianggap sebagai kematian apabila disahkan pakar mengikut garis panduan yang ketat. Sokongan hayat boleh dihentikan dengan persetujuan waris selepas pengesahan dua doktor yang tidak terlibat dalam pemindahan organ. Terdapat juga ulama yang berpandangan sebaliknya.' },
      ] },
      { tip: 'Tugas pelajar ialah mendengar dan merujuk. Perbincangan tentang kematian otak dan derma organ dibuat oleh pasukan terlatih.' },
    ] },
  ],
  quiz: [
    { q: 'Tiga unsur persetujuan yang sah ialah…', o: ['Kapasiti, maklumat, kebebasan', 'Umur, gaji, tandatangan', 'Waris, saksi, peguam', 'Lisan, bertulis, digital'], a: 0, e: 'Pesakit mesti berkapasiti, dimaklumkan dan bersetuju secara bebas.' },
    { q: 'Pesakit tidak sedar dengan pendarahan yang mengancam nyawa dan tiada waris. Apakah tindakan yang betul?', o: ['Tunggu waris', 'Rawat setakat yang perlu segera', 'Pulangkan pesakit', 'Tunggu fatwa'], a: 1, e: 'Kecemasan ialah pengecualian kepada persetujuan awal, terhad kepada keperluan segera.' },
    { q: 'Istihalah bermaksud…', o: ['Ubat tanpa resit', 'Perubahan bahan sehingga nama dan sifatnya berubah', 'Vaksin dos kedua', 'Puasa sunat'], a: 1, e: 'Bahan yang telah berubah sepenuhnya boleh mengambil hukum baharu.' },
    { q: 'Menurut Bayan Linnas 176, derma organ yang manakah tidak dibenarkan?', o: ['Buah pinggang', 'Kornea', 'Testis dan rahim', 'Hati'], a: 2, e: 'Kerana melibatkan persoalan nasab.' },
    { q: 'Prinsip mendedahkan pesakit untuk pemeriksaan ialah…', o: ['Dedahkan seluruh badan', 'Kawasan yang perlu sahaja', 'Tidak boleh memeriksa langsung', 'Ikut keselesaan doktor'], a: 1, e: 'Hadkan pendedahan dan tutup semula selepas selesai.' },
  ],
  refs: [
    ['Consent for Treatment of Patients, Majlis Perubatan Malaysia', 'https://mmc.gov.my/wp-content/uploads/2025/09/Consent-for-Treatment-of-Patients-by-Registered-Medical-Practitioners.pdf'],
    ['Bayan Linnas 59: Vaksin menurut fiqh dan maqasid syariah', 'https://muftiwp.gov.my/en/artikel/bayan-linnas/1163-bayan-linnas-series-59-vaccine-according-to-fiqh-and-maqasid-syariah'],
    ['Bayan Linnas 176: Derma organ dan tisu', 'https://www.muftiwp.gov.my/en/artikel/bayan-linnas/3314-bayan-linnas-series-176-organ-and-tissue-donation'],
    ['Kematian otak, Pejabat Mufti Wilayah Persekutuan', 'https://www.muftiwp.gov.my/en/artikel/irsyad-fatwa/irsyad-fatwa-umum-cat/3175-brain-death'],
    ['Laporan Garis Panduan Penjagaan Aurat Pesakit KKM (2026)', 'https://ecentral.my/garis-panduan-penjagaan-aurat-pesakit-kkm/'],
  ],
}
