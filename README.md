# PAPISMA Student Chapter

Aplikasi web (PWA) keahlian dan program. Panduan pemasangan: [docs/PEMASANGAN.md](docs/PEMASANGAN.md).

| Bahagian | Teknologi | Lokasi |
| --- | --- | --- |
| Aplikasi | React + Vite, diterbitkan ke GitHub Pages | `src/` |
| Akaun, data, notifikasi | Firebase Auth, Firestore, Cloud Messaging | `src/config.js`, `firestore.rules` |
| E-sijil auto, emel, peringatan, salinan Sheets | Google Apps Script | `apps-script/` |

## Cara ia berfungsi

- Baki mata hanya berubah bersama satu catatan dalam lejar `pointTx`. `firestore.rules` menyemak jumlah, kod kehadiran, stok dan had peserta, jadi ia tidak boleh dipintas dari pelayar.
- Kod kehadiran disimpan dalam `eventSecrets` yang tidak boleh dibaca oleh ahli.
- Aplikasi menulis notifikasi dan emel ke `pushQueue` dan `mailQueue`; Apps Script menghantarnya.
- Poster dimampatkan dan disimpan dalam Firestore kerana Firebase Storage memerlukan pelan berbayar.

## Admin dan ahli

- Ahli mendaftar di `/daftar`; admin dan AJK di `/daftar/admin`. Permohonan admin (`adminRequests`) tidak memberi akses. Admin sedia ada meluluskannya, dan hanya selepas emel pemohon disahkan.
- Mod sunting menyimpan teks dalam `settings/site`. Untuk menjadikan teks baharu boleh disunting, balut dengan `<T k="kunciUnik">Teks asal</T>`.

## E-modul

- Smart Circle 1 dan 2 (12 modul) disalin daripada repo asalnya ke `src/modules/smart-circle/`. Perubahan pada laman asal tidak masuk secara automatik; sunting di Urus > E-modul.
- AJK boleh menambah pautan e-modul luar. Ahli menuntut matanya dengan gambar bukti, dan admin menyemaknya di Urus > E-modul.
- Modul asal ada dalam `src/modules/*.js`. Versi yang disunting admin disimpan dalam koleksi `modules` dan menggantikan versi asal. Modul asal baharu perlu ditambah juga pada senarai `modulePoints` dalam `firestore.rules`.
- Mata diberi sekali bagi setiap modul selepas lulus 80%. Peraturan mengawal jumlah dan kekerapan, tetapi jawapan kuiz ada dalam pelayar, jadi kekalkan nilainya rendah berbanding kehadiran program.

## Demo

`npm run build:demo` menghasilkan `dist-demo/index.html`: satu fail yang menjalankan antara muka sebenar dengan data contoh dalam ingatan (`demo/`), tanpa Firebase.

## Pembangunan

```bash
npm install
npm run dev      # jalankan
npm run lint
npm run build

# Ujian peraturan keselamatan dan Apps Script. Emulator memerlukan Java 25.
npx firebase-tools emulators:exec --project demo-rules --only firestore "npm test"
```

`VITE_EMULATOR=1 npm run dev` menyambungkan aplikasi kepada emulator (jalankan `npx firebase-tools emulators:start --project demo-rules`).
