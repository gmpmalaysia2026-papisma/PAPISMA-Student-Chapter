export default {
  objectives: ['Mengenal pasti henti jantung dengan cepat', 'Melakukan tekanan dada berkualiti', 'Membantu mangsa tercekik mengikut umur'],
  sections: [
    { title: 'Kenal pasti dan minta bantuan', blocks: [
      { steps: ['Pastikan tempat selamat.', 'Tepuk bahu dan panggil mangsa.', 'Jika tidak memberi respons dan tidak bernafas secara normal, anggap henti jantung.', 'Hubungi 999 dan minta orang lain mengambil AED.', 'Mulakan CPR.'] },
      { tip: 'Nafas tersekat-sekat atau tercungap (agonal) bukan pernafasan normal. Jangan lengahkan CPR.' },
    ] },
    { title: 'Tekanan dada berkualiti (dewasa)', blocks: [
      { list: ['Kedudukan: tumit tangan pada separuh bawah tulang dada, tangan sebelah lagi di atasnya', 'Kadar: 100 hingga 120 tekanan seminit', 'Kedalaman: sekurang-kurangnya 5 cm, elakkan melebihi 6 cm', 'Biarkan dada naik sepenuhnya selepas setiap tekanan', 'Nisbah 30 tekanan kepada 2 hembusan', 'Tukar penekan kira-kira setiap 2 minit', 'Hadkan sebarang henti sejenak; semakan nadi tidak melebihi 10 saat'] },
      { p: 'Tidak terlatih atau tidak mahu memberi hembusan? CPR tekanan dada sahaja tetap wajar dilakukan.' },
    ] },
    { title: 'Menggunakan AED', blocks: [
      { steps: ['Teruskan CPR sementara AED disediakan.', 'Hidupkan AED dan ikut arahan suaranya.', 'Tampal pad pada dada yang kering. Baju dalam boleh dianjak tanpa ditanggalkan.', 'Pastikan tiada sesiapa menyentuh mangsa semasa analisis dan renjatan.', 'Sambung tekanan dada sebaik selepas renjatan.'] },
      { kes: { q: 'Mangsa wanita bertudung mengalami henti jantung. Orang ramai teragak-agak kerana aurat. Apakah tindakan anda?', o: ['Tunggu petugas wanita', 'Mulakan CPR dan gunakan AED, minta orang lain membentuk penghadang', 'Hanya berdoa'], a: 1, e: 'Menyelamatkan nyawa didahulukan. Dedahkan setakat yang perlu untuk pad, dan minta orang lain melindungi pandangan.' } },
    ] },
    { title: 'Mangsa tercekik', blocks: [
      { p: 'Garis panduan AHA 2025 memulakan dengan tepukan belakang.' },
      { acc: [
        { t: 'Dewasa dan kanak-kanak yang sedar', b: 'Lima tepukan belakang, kemudian lima tekanan perut. Ulang sehingga objek keluar atau mangsa tidak memberi respons.' },
        { t: 'Bayi', b: 'Lima tepukan belakang, kemudian lima tekanan dada dengan tumit sebelah tangan. Jangan lakukan tekanan perut pada bayi.' },
        { t: 'Ibu hamil', b: 'Lima tepukan belakang, kemudian lima tekanan dada, bukan perut.' },
        { t: 'Mangsa tidak sedar', b: 'Mulakan CPR. Keluarkan objek hanya jika nampak; jangan korek mulut secara membuta.' },
      ] },
      { tip: 'Modul ini tidak menggantikan latihan amali. Sertai bengkel BLS untuk berlatih dengan manikin.' },
    ] },
  ],
  quiz: [
    { q: 'Kadar tekanan dada yang disyorkan ialah…', o: ['60-80 seminit', '80-100 seminit', '100-120 seminit', '140-160 seminit'], a: 2, e: '100 hingga 120 seminit.' },
    { q: 'Kedalaman tekanan bagi orang dewasa ialah…', o: ['2-3 cm', '5-6 cm', '8-10 cm', 'Sedalam mungkin'], a: 1, e: 'Sekurang-kurangnya 5 cm dan tidak melebihi 6 cm.' },
    { q: 'Mangsa tidak sedar dan hanya tercungap sekali-sekala. Apakah tindakan anda?', o: ['Biarkan kerana masih bernafas', 'Mulakan CPR', 'Beri minum', 'Letak posisi pemulihan'], a: 1, e: 'Nafas agonal ialah tanda henti jantung.' },
    { q: 'Bayi tercekik dan masih sedar. Tindakan yang betul ialah…', o: ['Tekanan perut', 'Lima tepukan belakang dan lima tekanan dada', 'Korek mulut', 'Beri susu'], a: 1, e: 'Tekanan perut boleh mencederakan bayi.' },
    { q: 'Selepas AED memberi renjatan, apakah langkah seterusnya?', o: ['Semak nadi dua minit', 'Terus sambung tekanan dada', 'Tanggalkan pad', 'Tunggu ambulans'], a: 1, e: 'Sambung segera untuk mengurangkan masa tanpa aliran darah.' },
  ],
  refs: [
    ['Part 7: Adult Basic Life Support, American Heart Association (2025)', 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support'],
    ['CPR facts and updated guidelines 2025, American Heart Association', 'https://newsroom.heart.org/facts/cpr-cardiopulmonary-resuscitation-and-updated-guidelines-2025'],
  ],
}
