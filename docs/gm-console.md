# Skybound Spire GM Console · Mail, Hall of Fame, foto dan donasi

## Donasi QRIS

Untuk pembayaran yang masuk tanpa formulir, pilih **Donasi → Tambah donasi anonim**. Masukkan waktu pembayaran lokal, nominal rupiah, dan nomor transaksi GoPay. Pastikan pembayaran belum dikonfirmasi melalui formulir pemain. **Simpan dan terbitkan** langsung menampilkan Anonymous dan nominal di Recent Supporters. Nomor transaksi hanya terlihat oleh GM dan mencegah entri manual ganda. Catatan anonim tidak masuk Top Supporters.

Sebelum merilis game, jalankan [donations.sql](../supabase/donations.sql) di SQL Editor proyek Supabase yang sama dengan game dan GM Console. Mulai ulang server GM setelah memperbarui kode. Versi web dengan konfigurasi Supabase mendukung pemain login dan Guest. Saat membuka file lokal atau localhost tanpa konfigurasi Supabase, Guest bisa mencoba formulir sampai QRIS tampil. Nama dan pesan tidak dikirim atau disimpan. QRIS tetap aktif.

1. Di **ikon hati di sebelah Pengaturan → Donasi**, pemain mengisi nama dan pesan opsional. **Selanjutnya** menyimpan catatan sebelum menampilkan QRIS. Pilihan anonim mengirim nama kosong. Pesan tetap dapat dibaca publik setelah konfirmasi.
2. Di **GM Console → Donasi**, pilih waktu lokal dan status **Menunggu**, lalu klik **Terapkan**. Untuk pembayaran pukul 13.25, coba cari mulai pukul 13.15 sampai 13.25. Seluruh menit akhir ikut dihitung. Waktu yang tercatat adalah saat server menerima formulir. Pemain bisa membayar lebih lambat atau memakai gambar QRIS lama.
3. Cocokkan dengan riwayat GoPay dan periksa isi pesan. Bila ada beberapa kandidat, biarkan menunggu sampai ada keterangan tambahan. Isi nominal yang diterima dalam rupiah bulat tanpa pemisah ribuan (misalnya `10000`). **Konfirmasi** menerbitkan nama, nominal, dan pesan. Untuk memperbaiki nominal, pilih **Tinjau ulang** lalu konfirmasi kembali. **Tolak** menyembunyikan catatan. **Tinjau ulang** mengembalikan catatan ke antrean dan mencabut publikasi.
4. **Recent Supporters** menampilkan donasi terkonfirmasi dari waktu formulir terbaru beserta nominal dan pesan, termasuk donasi anonim. **Top Supporters** menjumlahkan rupiah per nama tampilan persis, tanpa anonim. Nama yang sama digabung dan nama berbeda dihitung terpisah. Kedua daftar memuat 10 entri per halaman. Catatan lama tanpa nominal tampil dengan tanda “—” dan belum masuk total sampai GM mengonfirmasi ulang.

Panel berjalan di laptop, sedangkan data berada di Supabase. Panel tidak perlu menyala setelah mail tersimpan. Guest hanya punya Welcome Gift lokal.

## 1. Pasang fungsi Supabase sekali

1. Di dashboard Supabase pilih **Skybound Singapore**. Cocokkan Project URL dengan `SUPABASE_URL` di `gm-panel/.env`. URL lokal berasal dari konfigurasi build lama. Pastikan proyek ini memang dipakai oleh game yang akan diunggah.
2. Pastikan tabel `public.player_saves` sudah tersedia. Jangan jalankan ulang `player_saves.sql`. Simpan backup seperti biasa sebelum migrasi produksi.
3. Buka **SQL Editor → New query**. Salin seluruh isi [gm_panel.sql](../supabase/gm_panel.sql) dan tekan **Run** sekali. Script menggunakan transaksi dan membutuhkan hak pemilik database. Script membuat tabel baru serta RPC tanpa mengubah isi save lama. Jika sudah berhasil, lewati langkah ini saat update berikutnya.
4. Buka query baru lalu jalankan [leaderboard.sql](../supabase/leaderboard.sql) sekali. Script membuat schema privat `spire_hall`, trigger untuk merekam hasil saat save, fungsi ranking dan foto, lalu membaca statistik lama. Tidak perlu membuat bucket Storage. Bila langkah 3 sudah pernah berhasil, mulai dari langkah 4.
   Untuk menambahkan kategori Ice Dragon, jalankan [leaderboard_ice_dragon.sql](../supabase/leaderboard_ice_dragon.sql) setelah langkah 4 sebagai pemilik yang sama. Jika leaderboard dan cron sudah aktif, cukup jalankan migrasi Ice Dragon saja. Jika sebelumnya sudah memasang versi Ice Dragon tanpa detail hero kedua tim, jalankan kembali file migrasi Ice Dragon terbaru. Migrasi langsung menghitung ulang ranking dan mempertahankan jadwal yang ada.
5. Di query baru jalankan [leaderboard_cron.sql](../supabase/leaderboard_cron.sql) dengan akun pemilik yang sama. Script mengaktifkan pg_cron dan menjadwalkan refresh tiap 15 menit. Pastikan `skybound-hall-refresh` aktif. Jika ekstensi belum tersedia, ikuti [Supabase Cron](https://supabase.com/docs/guides/cron/quickstart) dan jalankan ulang hanya file cron. Sebelum cron aktif, GM bisa memakai **Leaderboard → Hitung ulang ranking**.
6. Jalankan pemeriksaan berikut di query baru. Semua nilai harus `true`.

```sql
select
  has_function_privilege('service_role','public.gm_console(text,jsonb,text)','execute') as gm_ok,
  not has_function_privilege('authenticated','public.gm_console(text,jsonb,text)','execute') as gm_is_private,
  has_function_privilege('authenticated','public.spire_inbox()','execute') as inbox_ok,
  not has_function_privilege('anon','public.spire_claim(uuid[],bigint,uuid)','execute') as guest_blocked,
  has_function_privilege('anon','public.spire_ranking(text,int,text)','execute') as public_ranking,
  not has_function_privilege('anon','public.spire_photo(text,text,text)','execute') as private_upload,
  not has_function_privilege('authenticated','public.gm_hall(text,jsonb,text)','execute') as private_moderation;
```

Tabel `gm_mail`, `gm_claims`, dan `gm_logs` mengaktifkan RLS tanpa akses langsung untuk player. Biarkan RLS aktif. Pertahankan akses Data API untuk schema public dan jangan tambahkan schema spire_hall ke daftar schema publik. Tidak perlu mengubah Auth, mengaktifkan Realtime, atau memasang Edge Functions.

## 2. Hubungkan laptop

1. Di **Project Settings → API Keys → Secret keys**, buat secret key khusus dengan nama misalnya `skybound-gm-local`. Gunakan key dengan awalan `sb_secret_`. Key ini memiliki akses istimewa sesuai [panduan Supabase](https://supabase.com/docs/guides/getting-started/api-keys).
2. Buka `gm-panel/.env` di editor lokal. Jika belum ada, salin `.env.example` menjadi `.env` dan isi URL juga. Tempel key sesudah `SUPABASE_SECRET_KEY=`. Isi `GM_NAME` untuk nama operator di log. Simpan sebagai teks biasa, pastikan namanya bukan `.env.txt`.
3. Jangan bagikan key di chat, browser, screenshot, repository, src/config.js atau Cloudflare. File .env diabaikan Git. Jangan jalankan server statis dari root proyek karena dapat menyajikan .env. Untuk preview game gunakan hanya isi ZIP game atau direktori build bersih. Jika bocor, segera cabut key di Supabase dan ganti di laptop.
4. Di Command Prompt cek `node -v`. Gunakan Node.js 22.12+ atau 24 LTS dari [nodejs.org](https://nodejs.org/). Tidak perlu npm install. Klik dua kali `gm-panel/start-gm.bat`. Biarkan jendelanya terbuka. Buka http://127.0.0.1:3000 dan masukkan kode akses dari terminal. Kode berubah setiap server dimulai ulang. Tombol Kunci menghapus sesi di halaman. Hentikan server dengan Ctrl+C untuk membatalkan kode.
5. Periksa nama proyek di kanan atas dan cari akun sendiri di Player. Detail player membaca snapshot terbaru yang sudah tersimpan. Waktu terakhir save berbeda dari status online. Nama operator adalah label lokal, bukan bukti identitas individu.

## 3. Update game di Cloudflare Pages

Paket gabungan `skybound-hall.zip` dibuat dari source workspace saat ini dan memakai URL serta publishable key dari `dist-live/src/config.js`. Paket ini juga menyertakan perubahan gameplay dan workshop di source. Welcome Gift untuk yang belum klaim mengikuti source, 1.000 Diamond dan 1.500 Gold. Di salinan dist-live sebelumnya nilainya 150.000 Diamond dan 1.500 Gold. Status klaim yang sudah ada tetap berlaku.

Saat siap rilis, di Cloudflare buka **Workers & Pages → skybound-spire → Create deployment**. Unggah hanya `skybound-hall.zip`. Coba deployment preview dahulu bila tersedia, lalu produksi setelah uji. Preview memakai database yang sama sehingga mail, foto, ranking dan hadiah yang dikirim sungguhan. Jangan unggah folder proyek. Simpan deployment lama untuk rollback. Panduan build berikutnya ada di [panduan cloud save](panduan-cloud-save-deploy.md).

## 4. Uji satu akun sebelum broadcast

1. Login ke game versi baru dengan akun uji. Buka Settings, tunggu Cloud save up to date dan catat Diamond awal.
2. Di GM pilih Player, cari username atau UID, buka detail dan klik Kirim mail. Pilih 1 Diamond, cek UID dan proyek di pratinjau, lalu kirim. Hindari broadcast untuk pengujian.
3. Di game buka Mail dan pilih Claim pada pesan uji. Periksa saldo bertambah 1. Tunggu save selesai dan reload. Pastikan saldo tetap dan tombol berubah menjadi Claimed. Di Riwayat mail cek daftar klaim dan Log GM.
4. Jika hasil kirim tidak jelas karena koneksi putus, periksa riwayat dahulu. Jika game melaporkan konflik saat klaim, reload untuk mengambil revisi terbaru sebelum meneruskan permainan.

## 5. Uji ranking dan foto

Pada Most Pulls, bandingkan jumlah hero di daftar dan profil. Pembilang menghitung ID hero unik di save dan penyebut mengikuti katalog versi game yang dibuka. Saat menambah hero gunakan ID unik berisi huruf kecil, angka atau tanda hubung sepanjang 1–40 karakter. Formasi, gambar equipment dan Battle stats mengikuti rekor Party 1 yang dikirim versi baru.

1. Login, ubah Party 1 lalu simpan. Pastikan status cloud sudah tersimpan. Buka Leaderboard di panel GM, klik Hitung ulang ranking, lalu buka **Ranks** dari Home game. Reload game jika masih melihat cache lama. Coba ketiga tab dan tekan nama player, lalu buka salah satu hero untuk melihat skill dan equipment.
2. Dari profil game, tekan portrait, pilih JPG, PNG atau WebP hingga 10 MB, atur zoom dan posisi, lalu tekan Use public photo. Periksa foto di HUD dan menu Foto player di GM. Pilih portrait hero untuk menghapus foto dan kembali ke avatar hero. Upload baru punya jeda lima menit. Penghapusan bisa langsung dilakukan.
3. Buka **Foto profil**, cari username lalu pilih kartu untuk melihat foto penuh. Dari detail **Player**, tekan **Foto profil** untuk membuka tampilan yang sama. Tekan **Hapus foto** dan konfirmasi untuk menghapus foto dan thumbnail tanpa mengubah izin upload. Galeri juga menampilkan akun dengan upload diblokir. Untuk mengatur blokir, buka **Leaderboard → Foto player**. Blokir juga menghapus foto. Sembunyikan ranking berlaku untuk ketiga kategori dan tidak menghapus save. Semua tindakan moderasi dicatat di Log GM.
4. Setelah 15 menit pastikan waktu pembaruan berganti. Jika perlu, periksa `select status, return_message, start_time from cron.job_run_details where jobid=(select jobid from cron.job where jobname='skybound-hall-refresh') order by start_time desc limit 5;` di SQL Editor.

Leaderboard game menampilkan Top 20 per kategori, dengan posisi sendiri tetap terlihat di bawah daftar. Setiap baris Party Power menampilkan lima kartu mini di bawah foto dan nama pemain. Ketuk baris untuk membuka profil dan detail hero. Guest dapat membaca ranking web. Username login, foto atau portrait hero, level, skor, formasi Party 1 terbaik, skill dan gear menjadi publik. Save lengkap dan UID tidak disertakan. Peringkat nol tidak ditampilkan. Skor sama diurutkan menurut waktu pencatatan pertama lalu UID. Untuk migrasi akun lama, waktu pencatatan awal sama.

Power menggunakan rekor tertinggi Party 1 yang sempat terkirim ke cloud sejak versi ini. Party 2 dan 3 tidak dihitung. Rekor dengan skor sama memakai susunan terbaru. Floor dan total summon membaca nilai yang tersedia di save lama. Statistik ini berasal dari client dan belum cocok untuk hadiah kompetitif otomatis. Cache daftar berlaku hingga lima menit. Profil dibaca saat dibuka. Foto yang diunggah langsung publik tanpa persetujuan GM. Data WebP disimpan terpisah di PostgreSQL, maksimal 40 KiB dan 5 KiB per akun untuk foto dan thumbnail. Pantau ukuran database saat jumlah akun bertambah.

## Perilaku yang perlu diketahui

- Pilih beberapa player dengan tombol Pilih, maksimal 100 UID per kiriman. Broadcast perlu mengetik BROADCAST. Penerima broadcast ditentukan oleh tanggal akun saat mail dibuat, termasuk untuk mail terjadwal. Waktu yang dipilih di panel mengikuti zona laptop. Masa berlaku 1–90 hari sejak jadwal mulai.
- Game memeriksa inbox saat masuk, saat membuka Mail, saat menekan Refresh dan setiap dua menit di home aktif tanpa modal. Mail kedaluwarsa menghilang dari game. Pembatalan hanya menghentikan klaim yang belum terjadi. Tidak ada penarikan hadiah yang sudah diterima.
- Mendukung pesan tanpa hadiah dan 17 resource termasuk Gold, Diamond, Stamina Tonic, material dan potion. Hero, gear dan tiket belum didukung. Claim All memproses mail cloud yang tampil dalam satu transaksi. Welcome Gift tetap mengikuti mekanisme save lama secara terpisah.
- Klaim cloud memakai UID login, validasi penerima, jadwal, revisi, dan kunci unik per mail dan akun. Save game tetap dapat ditulis oleh client pemilik. Ini belum memberikan sistem anti-cheat untuk seluruh ekonomi.
- Log mencatat pembukaan detail player, pengiriman dan pembatalan. Mengembalikan versi web lama tidak membatalkan mail di database. Batalkan sisa mail dari GM bila perlu.
