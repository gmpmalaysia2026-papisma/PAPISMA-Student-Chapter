# Panduan pemasangan PWA PAPISMA Student Chapter

Panduan ini untuk Mac dan tidak memerlukan pengalaman pengaturcaraan. Ikut bahagian 1 hingga 5 mengikut turutan. Semua perkhidmatan ada pelan percuma dan tidak memerlukan kad kredit.

**Sediakan dahulu**

- Satu akaun Google milik persatuan, bukan akaun peribadi, supaya mudah diserahkan kepada AJK sesi seterusnya.
- Satu akaun [GitHub](https://github.com/signup).
- Aplikasi [GitHub Desktop](https://desktop.github.com) pada Mac.
- Fail `papisma-sc.zip`. Klik dua kali untuk mengekstraknya, kemudian pindahkan folder `papisma-sc` ke Documents.

Sepanjang panduan ini, `NAMA` ialah nama pengguna GitHub anda dan `papisma-sc` ialah nama repo.

## 1. Masukkan fail ke GitHub

1. Buka GitHub Desktop dan log masuk ke akaun GitHub.
2. **File** > **Add Local Repository**, pilih folder `papisma-sc`, kemudian **Add Repository**.
3. Tekan **Publish repository**. Kekalkan nama `papisma-sc` dan **nyahtanda "Keep this code private"**. Repo mesti awam untuk GitHub Pages percuma. Fail ini tidak mengandungi data ahli atau kata laluan.
4. Tekan **Publish Repository**.
5. Buka `https://github.com/NAMA/papisma-sc` dalam pelayar. **Settings** > **Pages** > Source: pilih **GitHub Actions**.

Tab **Actions** mungkin menunjukkan tanda merah buat masa ini. Itu normal kerana Pages belum dihidupkan semasa fail mula dimuat naik.

## 2. Sediakan Firebase

1. Buka [Firebase Console](https://console.firebase.google.com) dengan akaun Google persatuan dan cipta projek baharu. Google Analytics tidak diperlukan.
2. **Authentication** > Get started > **Email/Password** > Enable > Save.
3. **Authentication** > Settings > Authorized domains > Add domain > `NAMA.github.io`.
4. **Firestore Database** > Create database. Pilih Standard edition, lokasi `asia-southeast1` (Singapura), dan production mode. Lokasi tidak boleh ditukar kemudian.
5. Dalam Firestore, buka tab **Rules** dan padam semua isinya. Buka fail `firestore.rules` dalam repo GitHub anda, tekan ikon **Copy raw file**, tampal ke tab Rules, kemudian **Publish**. Jangan langkau langkah ini; peraturan inilah yang melindungi data ahli.
6. **Project settings** (ikon gear) > General > Your apps > ikon web `</>`. Beri nama, daftarkan aplikasi, dan biarkan halaman `firebaseConfig` terbuka.
7. **Project settings** > tab **Cloud Messaging** > Web configuration > Web Push certificates > **Generate key pair**. Salin kunci yang dipaparkan.

## 3. Sambungkan laman kepada Firebase

1. Dalam repo GitHub, buka `src/config.js` dan tekan ikon pensel (Edit). Sunting di GitHub, bukan TextEdit, kerana TextEdit boleh menukar tanda petikan dan merosakkan fail.
2. Gantikan lima nilai `ISI_...` dengan nilai daripada `firebaseConfig`: `apiKey`, `authDomain`, `projectId`, `messagingSenderId` dan `appId`. Kekalkan tanda petikan.
3. Tampal kunci Web Push antara tanda petikan pada `vapidKey`.
4. Tekan **Commit changes**.
5. Buka tab **Actions** dan tunggu "Terbitkan ke GitHub Pages" bertanda hijau.
6. Buka `https://NAMA.github.io/papisma-sc/`. Laman PSC sepatutnya muncul.

GitHub mungkin menghantar amaran tentang "Google API key". Kunci dalam `firebaseConfig` memang dihantar ke pelayar setiap pengguna dan bukan kata laluan; data dilindungi oleh peraturan Firestore. Amaran tentang fail `service-account` pula adalah serius: padam kunci itu di Firebase dengan segera.

## 4. Pasang automasi dan jadikan anda admin

Bahagian ini mengendalikan notifikasi peranti, emel, e-sijil automatik dan salinan rekod ke Google Sheets.

1. Cipta satu [Google Sheet kosong](https://sheets.new), contohnya "Rekod PAPISMA SC". Sheet ini akan mengandungi data peribadi, jadi kongsi dengan admin sahaja.
2. **Extensions** > **Apps Script**. Gantikan semua isi `Code.gs` dengan isi fail `apps-script/Code.gs` daripada repo, kemudian simpan.
3. **Project Settings** (ikon gear) > tandakan "Show appsscript.json". Kembali ke Editor dan gantikan isi `appsscript.json` dengan fail `apps-script/appsscript.json` daripada repo, kemudian simpan.
4. Di Firebase: **Project settings** > Service accounts > **Generate new private key**. Satu fail JSON dimuat turun.

   > Fail ini memberi akses penuh kepada pangkalan data. Jangan masukkan ke GitHub, dan jangan hantar melalui WhatsApp atau kepada Claude. Padam fail selepas langkah seterusnya.
5. Di Apps Script: **Project Settings** > Script Properties, tambah empat property:

   | Property | Nilai |
   | --- | --- |
   | `SERVICE_ACCOUNT` | keseluruhan kandungan fail JSON |
   | `FIREBASE_API_KEY` | `apiKey` yang sama seperti dalam `src/config.js` |
   | `APP_URL` | `https://NAMA.github.io/papisma-sc/` |
   | `ADMIN_EMAIL` | emel admin pertama |

6. Muat semula Google Sheet dan tunggu menu **PAPISMA** muncul. Pilih **1. Persediaan** dan benarkan akses. Jika Google memaparkan "Google hasn't verified this app", tekan **Advanced** dan teruskan. Skrip ini milik akaun anda sendiri.
7. Buka laman PSC, pilih **Masuk** > **mohon akses admin**, dan daftar menggunakan `ADMIN_EMAIL`.
8. Kembali ke Google Sheet dan pilih **2. Jadikan ADMIN_EMAIL admin**. Menu **Urus** akan muncul dalam laman.

Admin seterusnya mendaftar melalui borang yang sama dan diluluskan di **Urus** > **Tetapan**.

**Pilihan, supaya notifikasi keluar serta-merta** dan bukan menunggu sehingga lima minit: di Apps Script, **Deploy** > New deployment > Web app, Execute as **Me**, Who has access **Anyone**. Salin URL yang berakhir dengan `/exec` ke `appsScriptUrl` dalam `src/config.js`, dengan cara yang sama seperti bahagian 3.

## 5. Isi kandungan dan uji

1. **Urus** > **Sunting laman**: tukar teks pada halaman, atau sembunyikan seksyen laman utama.
2. **Urus** > **Tetapan**: isi nama dan tandatangan untuk sijil, serta pautan media sosial.
3. **Urus** > **E-modul**: minta pakar menyemak tujuh modul fiqh perubatan, perubatan dan pergigian, kemudian isi "Disemak oleh".
4. Pasang laman pada telefon. **iPhone:** buka dalam Safari, Share > Add to Home Screen. **Android:** buka dalam Chrome, menu > Install app. Pada iPhone, notifikasi hanya berfungsi selepas laman dipasang.
5. Daftar satu akaun ahli untuk ujian, luluskan di **Urus** > **Ahli**, dan hidupkan notifikasi dalam **Akaun**.
6. Cipta program ujian yang bermula sekarang dan tamat dalam 15 minit. Sertai, imbas QR kehadiran, dan semak mata bertambah.
7. Selepas program tamat, buka **Akaun** untuk melihat e-sijil. Emel menyusul dalam masa sejam.

Selepas semuanya berjaya, kongsi alamat `https://NAMA.github.io/papisma-sc/` kepada ahli.

## Had pelan percuma

| Perkara | Had | Kesannya |
| --- | --- | --- |
| Emel Apps Script, akaun Gmail biasa | 100 penerima sehari | Emel sijil selebihnya dihantar pada hari berikutnya. Sijil dalam aplikasi tidak terjejas. |
| Panggilan luar Apps Script | 20,000 sehari | Satu hebahan menggunakan satu panggilan bagi setiap peranti. |
| Bacaan Firestore | 50,000 sehari | Mencukupi untuk beberapa ratus ahli aktif. Pantau di Firebase Console > Usage. |

## Penyelesaian masalah

- **"Belum disambungkan ke Firebase"**: `src/config.js` belum diisi, atau GitHub Actions belum selesai.
- **Actions bertanda merah**: pastikan Pages menggunakan GitHub Actions (bahagian 1, langkah 5), kemudian buka kerja itu dan tekan Re-run all jobs. Jika masih gagal selepas menyunting `src/config.js`, semak tanda petikan dan koma.
- **"Tindakan ini tidak dibenarkan" semasa mendaftar**: `firestore.rules` belum ditampal atau belum di-Publish.
- **Notifikasi tidak sampai**: pilih menu PAPISMA > Hantar giliran sekarang, kemudian semak Apps Script > Executions.
- **`Firestore 403` semasa Persediaan**: kunci `SERVICE_ACCOUNT` daripada projek lain atau tidak disalin sepenuhnya.
- **Ahli lupa kata laluan**: gunakan pautan di halaman log masuk.

## Serahan kepada AJK baharu

Beri peranan admin kepada pengganti di **Urus** > **Tetapan**, serahkan akaun Google persatuan, kemudian pengganti membuang peranan admin lama.
