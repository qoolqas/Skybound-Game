# Panduan Skybound Spire: Cloudflare Pages dan cloud save

Catatan pekerjaan 21 Desember 2026. Panduan ini merangkum pekerjaan dan cara mengulang rilis berikutnya.

## Peta singkat
Proyek lokal: `E:\Code\Web\Skybound Spire`. Situs: https://skybound-spire.pages.dev. Hosting: Cloudflare Pages `skybound-spire` (Direct Upload, bukan Git otomatis). Database dan login: Supabase `Skybound Singapore`, tabel `public.player_saves`.

## A. Rangkuman langkah yang sudah dilakukan
### 1. Rilis awal di Cloudflare
Menyiapkan salinan `index.html`, semua CSS, `src` dan `assets`; tidak mengunggah `.git`, docs, tests, tools atau README. Di Cloudflare membuat proyek Pages `skybound-spire` dengan Direct Upload, mengunggah salinan, deploy, lalu membuka situs.

### 2. Mengatur autentikasi
Di proyek Supabase yang sudah ada, buka Authentication > Sign In / Providers > Email, matikan `Confirm email`, lalu Save. Pendaftaran tidak perlu verifikasi email. Login game memakai username/password dan alias; alias bukan bukti kepemilikan email. Pemulihan lupa password belum tersedia.

### 3. Membuat tabel cloud save (sekali)
Buka SQL Editor pada proyek Supabase yang benar. Salin seluruh `supabase\player_saves.sql` dari proyek lokal ke query baru dan jalankan. Hasilnya Success; Table Editor menunjukkan `public.player_saves`. Script memasang RLS, kebijakan akses baris sendiri, grants dan trigger revisi.
Jangan jalankan script ini lagi untuk deploy biasa: tabelnya sudah dibuat. Untuk perubahan skema, tinjau migrasi dan data lebih dulu. Jangan menonaktifkan RLS; publishable key di browser bukan pelindung data.

### 4. Menghubungkan build dan menguji
Di Supabase, mengambil Project URL dan default publishable key dari API Keys. Karena Node belum tersedia, build dibuat manual di `dist-live`: menyalin `index.html`, CSS, `src`, `assets`, lalu mengisi URL dan key di `dist-live\src\config.js` saja. `src\config.js` sumber tidak diubah.
Build lokal diuji lewat server localhost: akun uji `skydive_test_1221` berhasil daftar, save dan restore dari origin bersih. Table Editor menunjukkan satu baris revisi 2. ZIP `skybound-live.zip` diunggah ke Pages; 493/493 file berhasil dan deployment produksi selesai.
Di situs live, akun uji berhasil login dan memulihkan progres; Settings menunjukkan `Cloud save up to date`. Setelah hard refresh versi login baru tampil. Akun uji dan baris save masih ada; server localhost sementara sudah dihentikan.

## B. Cara deploy ulang setelah mengubah game
1. Simpan perubahan sumber dan uji lokal dulu. Tabel dan pengaturan Auth di atas tidak perlu dibuat ulang untuk rilis rutin. `dist-live` dan ZIP lama adalah snapshot, bukan build otomatis dari perubahan baru.
2. Untuk build yang bisa diulang, gunakan Node.js dan script proyek `tools\pages.cjs` (jalur ini didokumentasikan proyek, tetapi tidak dijalankan pada sesi ini karena Node tidak tersedia). Cek `node --version` di Command Prompt; jika belum ada, pasang Node.js dari nodejs.org.
3. Di dashboard Supabase pilih `Skybound Singapore`. Salin Project URL dari Connect / pengaturan proyek dan default publishable key (`sb_publishable_...`) dari API Keys. Gunakan pasangan dari proyek yang sama. Jangan gunakan secret key atau `service_role` di situs.
4. Buka Command Prompt (cmd), bukan PowerShell. Ganti dua nilai contoh berikut dengan URL dan key asli, tanpa tanda kurung siku. Jalankan baris satu per satu di jendela yang sama:

```cmd
cd /d "E:\Code\Web\Skybound Spire"
set "SUPABASE_URL=[Project URL]"
set "SUPABASE_PUBLISHABLE_KEY=[publishable key]"
node tools/pages.cjs
```

Script menghapus dan membuat ulang `dist`, menyalin file situs dan menghasilkan `dist\src\config.js`. Cadangkan isi unik `dist` sebelum menjalankan. Variabel `set` berlaku hanya di jendela cmd tersebut. Jangan unggah folder sumber tanpa config produksi.

5. Uji build lewat web server, bukan membuka file langsung. Contoh bila Python tersedia, dari folder proyek jalankan `python -m http.server 8765 --bind 127.0.0.1 --directory dist`, lalu buka http://127.0.0.1:8765. Hentikan server dengan Ctrl+C di cmd setelah selesai.
6. Di Explorer buka `dist`, pilih isinya (bukan folder induknya), lalu buat ZIP di luar `dist`. Pastikan `index.html`, `src`, `assets` dan CSS berada di akar ZIP, bukan di dalam folder tambahan. Atau unggah folder `dist` langsung jika pemilih Cloudflare menerimanya.
7. Di Cloudflare dashboard buka Workers & Pages > `skybound-spire` > Create deployment. Pilih unggahan produksi, unggah ZIP/folder build, tunggu semua file selesai lalu pilih Deploy. Tunggu status Success sebelum membuka URL produksi.
8. Buka situs live. Daftar/login dengan akun uji, buat perubahan progres dan tunggu `Cloud save up to date` di Settings. Logout, lalu login dari browser/profil bersih atau perangkat lain dan pastikan progres yang sama kembali. Periksa `player_saves` di Table Editor bila perlu.

## C. Jika ada masalah
- Versi lama/campuran setelah deploy: pastikan deployment sukses dan produksi, tunggu sebentar lalu hard refresh (Ctrl+Shift+R). Periksa struktur ZIP dan coba profil bersih.
- Login/cloud save tidak tersedia: buka via HTTP(S), cek koneksi, URL dan publishable key di build, proyek Supabase, Auth dan RLS. Jangan memperbaiki dengan memasang secret key di browser.
- Pengujian tadi mencakup daftar, save dan restore; konflik dua tab, putus jaringan dan penolakan antar akun belum diuji menyeluruh. RLS membatasi pemilik baris, tetapi snapshot masih dapat diubah pemain; validasi reward/transaksi di server sebelum kompetisi atau pembayaran.
