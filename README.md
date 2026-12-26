# Skybound Spire

<a id="roadmap-tower"></a>

## Roadmap Tower F61–100 dan kelanjutan cerita

Fallen Celestia sudah bisa dimainkan di build lokal sampai F70. Save yang sudah mengalahkan F60 bisa langsung masuk F61. F71–100 masih dalam tahap perencanaan.

**Sebelum rilis** jalankan [migrasi Hall of Fame](supabase/leaderboard_celestia.sql) pada database yang sudah memakai leaderboard Tower dan Ice Dragon. Migrasi ini memulihkan skor F61–100 dari save dan langsung memperbarui ranking. Lantai baru hingga F100 otomatis tercatat saat pemain menyimpan progres. Untuk instalasi baru gunakan skrip leaderboard lengkap yang sudah diperbarui.

**Progres Chapter 7** — F61–64 berdurasi 120 detik dan F65–70 berdurasi 140 detik. F65 membuka Ascension A6 dan pilihan senjata Eclipse. F70 memberi Chest Armor dan membuka resep Eclipse di Blacksmith Lv.4. [Hasil simulasi dan cara menguji](docs/rencana-tower-61-70.md#uji-celestia).

| Lantai | Chapter | Arah pengembangan |
|---|---|---|
| 61–70 | **Fallen Celestia** · Kerajaan malaikat yang jatuh | Satu miniboss di setiap lantai, regu dengan enam peran, pewarisan kekuatan saat malaikat gugur. Boss Azrael, The Fallen Archangel. Equipment Eclipse. [Rancangan lengkap F61–70](docs/rencana-tower-61-70.md). |
| 71–80 | **Belum ditentukan** | Pilih tema, penghubung cerita, boss, dan equipment saat merancang Chapter 8. |
| 81–90 | **Abyssal Legion** · Kerajaan demon | Pasukan demon memakai curse, pengorbanan HP, dan bala bantuan. Boss Mordrath, The Demon Emperor. Equipment Abyssal. |
| 91–100 | **Astral Sanctuary** · Wilayah para dewa | Para penjaga konstelasi memperkuat regunya selama masih hidup. Boss Asterion, God of the Firmament. Equipment Celestial. |

### Konsep tiap wilayah

**Fallen Celestia.** Di atas Skyward Citadel, para malaikat penjaga gerbang pulang telah dirusak oleh gerhana. Fallen Guardian dan Corrupted Paladin menahan garis depan, Blackwing Executioner memburu barisan belakang, sementara Fallen Valkyrie, Eclipse Seraph, dan Corrupted Priestess memberi dukungan dari jauh. Pemain melewati gerbang surga yang runtuh, katedral berkristal gelap, lalu singgasana di bawah gerhana. Palet putih, emas, ungu gelap, dan hitam.

**Keputusan Chapter 7.** A6 terbuka setelah pemain menuntaskan F65. Batas level skill tetap 15. Setiap miniboss memiliki mekanik tersendiri sesuai role. Tujuh kapten memakai versi elite dari monster dasar, sedangkan kapten F65, F69, dan F70 punya desain unik. [Lihat animasi enam monster dasar](docs/fallen-celestia/preview.html).

**Abyssal Legion.** Ide penghubung yang bisa dikembangkan setelah F71–80 dipilih adalah segel yang selama ini dijaga Dread Knight. Dampak retaknya segel baru terlihat kemudian. Horned Juggernaut, Demon Gladiator, Succubus, Hellfire Archer, Abyss Warlock, dan Dark Priestess mengorbankan HP sesama demon untuk menguatkan pasukan. Arena bergerak dari benteng yang terkontaminasi menuju kubu berantai dan singgasana di depan gerbang Abyss. Palet hitam, merah menyala, dan ungu.

**Astral Sanctuary.** Di atas langit, pulau-pulau terapung mengelilingi altar para dewa. Taurus Guardian, Leo Champion, Scorpio Reaper, Sagittarius Hunter, Aquarius Oracle, dan Virgo Priestess membawa berkat konstelasi yang berbeda. Urutan target menentukan berkat mana yang hilang dahulu. Arena bergerak dari tangga marmer di antara bintang, melewati kuil konstelasi, hingga altar dengan planet bercincin. Palet navy, emas, violet, dan biru kosmik. Wilayah ini bisa mengungkap asal Star Summon dan alasan para hero dipanggil.

<details>
<summary><strong>Spoiler cerita · Janji pulang dan kejadian setelah F100</strong></summary>

**Arah lore.** Para hero dan Lumi percaya bahwa setelah menuntaskan lantai 100, mereka akhirnya bisa pulang ke dunia masing-masing. Mereka sungguh memercayai janji itu. Setelah F100 ditaklukkan, harapan itu runtuh. Di balik ujung Tower masih ada **Other Gods** yang harus mereka kalahkan. Identitas para dewa itu, siapa yang membuat janji, dan bentuk perjalanan setelah F100 masih terbuka.

**Usulan penyampaian cerita**

- **F61–70** melanjutkan pertanyaan Player di prolog tentang jalan pulang. Lumi menemukan janji tertulis dan bukti bahwa gerbang mengenali dunia asal para hero. Simpan pengungkapan Other Gods sampai F100.
- **F81–90** memberi ruang untuk memperlihatkan apa yang ingin dilakukan para hero saat tiba di rumah. Misalnya, Dain ingin menyelesaikan pekerjaannya menebang pohon yang terputus saat ia dipanggil.
- **F91–99** membuat janji itu terasa dekat. Di peta Lumi, nama dunia asal para hero menyala satu per satu menjelang lantai terakhir.
- **Sesudah kemenangan F100**, biarkan pemain menerima hadiah dan menyaksikan kepulangan yang tampak tinggal selangkah lagi. Dari balik gerbang, Dain mendengar kampaknya menghantam pohon di Dunfell. Lalu sebuah tangan dari sisi lain menutup gerbang itu. Di balik langit yang tersibak, para Other Gods menatap ke bawah. Kemenangan melawan Asterion tetap tercatat. Perjuangan untuk pulang berlanjut.

</details>

## Rilis Cloudflare di Windows

Dengan Node.js terpasang, klik dua kali `release-cloudflare.bat`. Setelah berhasil, unggah isi `dist/` ke Cloudflare Pages. Script mengganti seluruh folder itu. Simpan aset asli di `assets/`. Build tidak mengunggah game atau mengubah `dist-live/`.

Script memakai `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` dari environment. Jika keduanya kosong, script membaca konfigurasi publik dari `dist/src/config.js` hasil build sebelumnya. Pada clone baru, siapkan kedua variabel terlebih dahulu.

Setiap rilis berhasil menaikkan patch `game-version` di `index.html`. Commit perubahan itu agar nomor versi ikut tersimpan di Git. Settings menampilkan versi game. Versi save dan ID Update Notes tetap terpisah. Build CI dengan `node tools/pages.cjs` memakai versi yang tersimpan dan membutuhkan kedua variabel environment.

## Loading dan cache gambar

Layar awal menghitung persentase dari jumlah gambar yang berhasil dimuat. Setelah enam detik pemain bisa memilih **Continue anyway**. **Retry** hanya mengulang gambar yang gagal. Saat browser melaporkan mode hemat data atau koneksi 3G ke bawah, game melewati paket tambahan City dan kartu awal serta menghentikan unduhan latar belakang.

Setelah masuk, game memprioritaskan party aktif, arena dan monster sesuai save. Antrean mengambil satu file per giliran dan berhenti sementara saat battle atau tab tersembunyi. City memuat lapisan sesuai level bangunan saat peta dibuka.

Build Pages membuat `dist/asset-worker.js` dengan hash tiap gambar. Unggah file ini bersama seluruh hasil build. Cache Storage digunakan di HTTPS atau localhost selama penyimpanan browser tersedia. Cache hanya mencakup gambar game, tanpa data akun atau save. Membuka file lokal tetap bisa dilakukan tanpa service worker. Untuk menguji build terbaru, jalankan `node tests/assets.cjs` dengan Playwright dan Chrome.

## Gaya karakter untuk semua bintang

Gunakan [panduan chibi Nerissa V2](docs/character-style.md) untuk sprite hero baru dan revisi sprite di semua rarity. Panduan memuat contoh visual, template prompt, dan cara membandingkan hasil di ukuran battle. Hero 3★ ke atas bisa mendapat ciri khusus sesuai permintaan. Kartu HD tetap memakai gaya ilustrasi tersendiri.

## Hall of Fame dan foto profil

Most Pulls menampilkan jumlah hero unik dari save dibandingkan dengan jumlah hero di katalog game. Profil publik menyertakan formasi Party 1, delapan slot equipment dalam grid 4 × 2 dan Battle stats dari rekor. Ranking dan skor dipusatkan secara vertikal. Gunakan SQL leaderboard terbaru untuk pemasangan awal. Penambahan hero dengan format ID yang sama cukup melalui katalog game.

Buka [preview leaderboard](leaderboard-preview.html) di browser untuk mencoba tiga tab, daftar Top 20, dan detail hero dengan 100 pemain contoh. Preview langsung membuka Hall of Fame dan memakai save sementara. Saat membuka source game lokal sebagai Guest, tombol Ranks juga menampilkan data contoh.

Update lokal setelah Phase 1. Pemain meminta daftar tab dengan efek emas, perak dan tembaga, username login, detail skill dan gear, pull lifetime, foto langsung tampil atau portrait hero, serta akses GM. Dipilih satu rekor Party 1 per akun. Login versi baru dan sinkronisasi save memulai pencatatan power. Floor dan total pull diambil dari save lama jika tersedia. Snapshot ranking setiap 15 menit, cache daftar 5 menit, Top 20 per tab ditambah posisi sendiri. Setiap baris Party Power menampilkan lima kartu mini di bawah foto dan nama pemain. Data masih berasal dari client.

Aktivasi mengikuti [panduan gabungan](docs/gm-console.md). Jalankan SQL GM, leaderboard lalu cron, masing-masing sekali. Avatar WebP 256 dan thumbnail 64 disimpan terpisah di schema privat, maksimal 40 dan 5 KiB. Panel GM dapat mencari, memeriksa, menyembunyikan ranking dan memoderasi foto. Paket lokal terbaru `skybound-hall.zip` menggantikan paket mail untuk rilis berikutnya. Upload dan perubahan production ditunda sesuai permintaan.

Uji lokal PGlite dan Chrome lulus melalui `tests/gm-sql.cjs`, `tests/gm-console.cjs`, `tests/account.cjs` dengan SDK dan API simulasi, dan `tests/rewards.cjs`. Termasuk backfill, posisi di luar Top 100, isolasi hak akses, upload dan hapus foto, detail hero dan tiga tab. Verifikasi Supabase nyata, cron, beban production dan perangkat fisik masih terbuka.

## GM Console lokal dan mailbox cloud · Phase 1

[Panduan aktivasi Supabase, panel lokal dan deployment](docs/gm-console.md). Panel Node di `gm-panel/` membaca akun dan save, mengirim mail individual, grup atau broadcast, serta menampilkan riwayat dan log. Jalankan migrasi baru `supabase/gm_panel.sql` sekali setelah cloud save tersedia. Mail cloud divalidasi dan diklaim bersama revisi save dalam transaksi PostgreSQL. Guest dan Welcome Gift lama tetap didukung.

Verifikasi lokal melalui `tests/gm-sql.cjs` (PGlite), `tests/gm-console.cjs`, `tests/account.cjs` dengan SDK Supabase dan API simulasi, serta `tests/rewards.cjs` (Playwright). Paket `skybound-mail.zip` menggunakan source saat ini, termasuk perubahan workshop dan Welcome Gift 1.000 Diamond. Migrasi, secret key lokal, deployment Pages dan uji akun nyata masih perlu dilakukan. Jangan mengunggah panel atau .env.

## Aturan skill untuk semua hero baru

Ikuti [standar pembuatan skill hero](docs/combat.md#standar-pembuatan-skill-hero) untuk semua kelas dan rarity. Gunakan `skillLevelMultiplier(level)` di battle dan preview.

Setiap upgrade skill aktif dan ultimate menambah 10% dari damage atau healing dasar. Lv.1, 5 dan 15 menghasilkan 100%, 140% dan 240%. Passive, durasi shield dan basic attack tetap mengikuti aturan masing-masing.

Dalam simulasi Auto tanpa potion, tim campuran F50 Lv.37 dengan lima gear Epic Moonfrost per hero kehabisan waktu. Dengan tambahan dua aksesori Epic per hero, tim menang dalam 112 detik. Pada F60 Lv.46, tiga gear inti Epic Ashen ditambah sepasang aksesori Epic menghasilkan kemenangan dalam 116 detik. Tes 60 lantai dengan party original memakai delapan slot Epic dan skill aktif serta ultimate Lv.10 mulai F41. Ini menguji pertarungan dengan investasi yang ditentukan, tanpa simulasi biaya farming. Tes game, characters dan progression lulus 118/118.

## Riwayat pengujian pertumbuhan skill healing

Holy Light dan Daybreak naik 10% dari nilai dasar per level. Preview skill dan battle memakai rumus yang sama. Saat pengujian awal ini, damage masih naik 15% per level. Perbandingan Auto tanpa potion pada F30, F40, F50 dan F60 untuk tim Alsar dan original menghasilkan 7/8 kemenangan pada pertumbuhan damage 15% maupun 12%, lalu 5/8 pada 10% maupun 8%. Ini skenario tetap dengan investasi per chapter. Sebelum mengubah damage global, cek F50 dengan variasi gear dan aksesori. Tes game, characters, dan progression lulus 118/118.

## Parry universal dan healing Aria

Parry menahan 75% hit yang bisa ditangkis di semua mode. Daybreak Lv.1 memulihkan 6,5 kali Healing Power Aria per rekan hidup dan memerlukan 120 energi. Buff 5% tetap 7 detik. Gauge UI tetap 0–100%. Pengali heal bertambah 10% dari nilai dasar per level skill, lalu memperhitungkan Healing Bonus dan passive untuk target di bawah setengah HP.

127 tes terkait lulus. Simulasi cepat Auto F30 dengan dua Epic per DPS dan skill Lv.3 menghasilkan sisa HP boss 0,6% untuk satu DPS dan kemenangan 99,7 detik untuk dua DPS. Uji lagi F20 karena party Alsar Lv.12 kalah meski party original menang. Party tanpa healer di F10 kalah pada Lv.5 dengan half potion dan menang pada Lv.6. Belum ada penyesuaian tambahan pada statistik musuh.

## Riwayat penyesuaian Daybreak dan parry boss

Target investasi DPS per chapter menjadi patokan minimum yang fleksibel. Daybreak Aria memberi bonus damage tetap 5% selama 7 detik pada semua level. Heal tetap. Basic attack boss F20 naik 12,5% dan 15% lolos parry. Mulai F30 kenaikannya 25% dan 30% lolos parry. HP boss, AoE, dan damage racun tetap.

Jalankan `node tools/formation-balance.cjs --quick` untuk 24 pertarungan boss dan 8 variasi F30, Auto tanpa potion. Hasil ini memperbarui pembanding historis di formation-after.csv. Pada formasi contoh, Alsar skill Lv.3 dengan enam Rare kehabisan waktu (8,6% tersisa), dengan main hand Epic Redrock menang 118,9 detik. Hero lain tanpa gear dan skill Lv.1. Tim original F50 kehabisan waktu dengan 6,6% HP boss tersisa walau semua hidup. Evaluasi lagi F50 dengan aksesori dan potion sebelum mengubah healing atau scaling lanjutan. Sebanyak 116 tes game, characters, dan progression lulus.

## Sesi setelah refresh

Setelah login atau registrasi, Supabase JS menyimpan sesi di browser untuk project yang sama dan memperbarui token otomatis. Refresh memverifikasi akun dengan Auth lalu memuat cloud save. Logout di Settings mengakhiri sesi di browser ini. Guest tetap lokal. Jika koneksi gagal, periksa koneksi lalu refresh untuk mencoba lagi. Pemain dari versi dengan sesi di memori perlu login sekali setelah update. Pertempuran berjalan tetap tidak disimpan.

Tes tests/account.cjs dengan Chrome, SDK asli dan API simulasi lulus untuk refresh setelah registrasi dan login, logout, sesi kedaluwarsa serta konflik save. Perubahan tersedia di dist-live dan belum di-deploy.

## Username di kota · 21 Desember 2026

Rilis pengguna di https://skybound-spire.pages.dev/ memakai project Skybound Singapore. Pemeriksaan dashboard menunjukkan tiga ID player_saves cocok dengan akun Authentication → Users. Kolom Email menyimpan alias username huruf kecil dengan akhiran @skybound.invalid. Nama karakter dalam snapshot terpisah.

Perubahan lokal menampilkan username dari sesi di kiri atas dan profil, termasuk untuk akun lama. Guest tetap menampilkan nama lokal. Nama karakter tetap bisa diubah tanpa mengubah login. Tes Chrome tests/account.cjs dengan SDK asli dan API simulasi lulus untuk Guest, registrasi, perubahan nama, login ulang dan konflik save. Folder dist-live diperbarui tanpa mengganti config produksi. Perubahan tampilan ini belum diunggah.

## Welcome, akun Supabase dan Cloudflare Pages · 21 Desember 2026

Permintaan sesi ini mencakup welcome, login dan registrasi dengan `assets/spire.webp`, penyimpanan Supabase dan persiapan rilis Cloudflare. Pratinjau [desktop](docs/welcome-1366.jpg), [ponsel](docs/welcome-390.jpg) dan [landscape](docs/welcome-740.jpg).

- Buka `index.html` lalu pilih **Play as guest** untuk save lama di browser dan origin yang sama. File lokal, domain Pages dan domain sendiri memiliki penyimpanan berbeda. Guest tetap bisa offline dan progresnya tidak otomatis dipindahkan ke akun. Gunakan Settings untuk kembali ke welcome. Tes gameplay memakai `?guest`.
- Pemain meminta [pendaftaran sederhana](docs/register.jpg) tanpa alamat email pribadi. Username menerima 3–20 huruf Latin, angka atau garis bawah. Huruf besar dan kecil setara. Password minimal 8 karakter. Gunakan password unik karena belum ada pemulihan akun. Nama karakter terpisah dari username.
- Supabase Auth memakai ID internal berbentuk username@skybound.invalid. Password dikirim melalui SDK ke Supabase Auth dan tidak masuk snapshot. Sesi sekarang dipulihkan setelah reload. Akun baru mulai dari awal. Setiap akun menyimpan satu snapshot JSONB di `player_saves`. Progres pertempuran yang sedang berjalan tidak disimpan.
- Saat koneksi putus, perubahan tertunda disimpan di localStorage per ID akun. Lihat status di Settings dan tunggu **Cloud save up to date** sebelum pindah perangkat. Jika versi bentrok, hentikan permainan, reload lalu login kembali jika diminta. Konfirmasi pemuatan versi cloud menyimpan salinan lokal tertunda dengan akhiran `:backup:<timestamp>`. Pemulihan salinan ini masih manual.

### Langkah rilis

Pemeriksaan awal project lama di Chrome 21 Desember 2026 menunjukkan Skybound Free di Sydney, schema public kosong, Confirm email aktif dan Cloudflare Pages skybound-spire.pages.dev tanpa koneksi Git. Remote origin mengarah ke qoolqas/Skybound-Game. Catatan ini mendahului rilis Singapore.

1. Hanya untuk project baru, jalankan [player_saves.sql](supabase/player_saves.sql) sekali di SQL Editor project khusus game. [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) membatasi akses ke pemilik.
2. Di Authentication → Sign In / Providers, aktifkan pendaftaran dan Email provider, nonaktifkan Confirm email dan atur minimum password 8 karakter. Ini berlaku untuk seluruh project. Jangan gunakan alamat Auth sebagai bukti kepemilikan email. Format username di UI tidak mencegah signup langsung melalui API. Pertimbangkan Auth Hook untuk pembatasan server dan CAPTCHA untuk mengurangi spam.
3. Atur SUPABASE_URL=https://eijjdgbruprgewbvmnrh.supabase.co dan SUPABASE_PUBLISHABLE_KEY berawalan sb_publishable_ di environment build. Jangan gunakan secret key atau service_role. Jalankan `node tools/pages.cjs` dan unggah isi dist ke project [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) yang ada. Untuk integrasi Git bawaan buat project Pages baru, preset None, root repo, perintah dan output sama. Alternatif untuk project lama adalah GitHub Actions dengan Wrangler.
4. Uji signup, username duplikat, login, logout, restore dari perangkat lain, konflik dua tab, putus koneksi dan penolakan baca/tulis antar akun sebelum rilis. Pemain masih bisa mengubah snapshot sendiri. Validasi reward dan transaksi di server sebelum kompetisi atau pembayaran.

Tes lokal Chrome dan SDK Supabase JS 2.49.4 dengan API simulasi lulus untuk guest, username, signup, login lintas kapitalisasi, logout, restore dan konflik. Jalankan `node tests/account.cjs` dengan SUPABASE_SDK menunjuk file UMD lokal untuk simulasi. Tes tutorial dan audio sebelumnya lulus. Build dicoba dengan nilai simulasi. SQL, penerimaan alias oleh Auth live, HP fisik dan deploy versi ini belum diuji.

## Gerbang Tower · 21 Desember 2026

Lobi memakai `assets/tower-gate.webp` agar pemain terasa sudah di depan gerbang. Challenge Tower dan nomor lantai menjadi satu pilihan utama. Invasion terbuka setelah pemain menuntaskan lantai 60. Tombol Floating City di kiri atas mengembalikan pemain ke kota beserta profil dan resource. Gambar lama `assets/spire.webp` tetap dipakai prolog dan disimpan untuk rencana login/welcome.

Tes tutorial Chrome lulus pada lebar 1280 dan 390 px. Tampilan dan navigasi kembali diperiksa pada 1366×768, 390×844 dan 740×360 di browser. Belum diuji di HP fisik.

## Pencahayaan bangunan distrik

Hero Lodge, Airship Dock, Market dan Arcane Mine sempat tembus pandang saat pagi dan sore karena kedua gambar memudar bersamaan. Kini hanya gambar malam yang berubah opacity di atas gambar siang. Tes `tests/districts.cjs` memeriksa keempat pasangan gambar pada 05.15 dan 18.45 waktu kota.

## Tampilan HP vertikal · 21 Desember 2026

Pemain melaporkan garis pemisah di West Gardens pada malam hari. Setiap wilayah kini memakai dua elemen dengan gradasi tepi horizontal dan vertikal terpisah, termasuk dukungan `-webkit-mask-image`. Posisi kontrol kota mengikuti tinggi navigasi, tombol Enter Tower dan area aman bawah. Label bangunan yang terpotong atau masuk ke area menu kiri disembunyikan saat peta digeser. Judul dialog panjang dapat turun ke baris kedua.

`node tests/portrait.cjs` lulus di Chrome dengan emulasi sentuh 320×568, 360×640, 390×740, 390×844 dan 430×932. Tes mencakup kontrol kota dan menu di kelima ukuran serta Tower, Auto dan Pause di 320×568. Tes `districts.cjs`, `city.cjs` dan `lumi.cjs` juga lulus. Garis tajam pada foto tidak muncul di Chrome lokal sebelum perubahan, jadi perlu konfirmasi di HP asal setelah rilis, terutama saat menggeser peta melintasi jembatan pada malam hari.

## Alsar · The Sovereign of Gravity

Pemain memilih desain Gravity dengan rambut hitam, ekspresi tenang dan greatsword bernama Singularity, lalu mengganti nama sementara menjadi [Alsar](assets/heroes/alsar/preview.webp). Buka **Heroes → 4★ Elite → Alsar → kartu** untuk melihat animasi sebelum summon. [Sprite dan prompt](docs/elite-art.md#alsar) mencakup 6 frame lari, 6 frame serangan, 4 pose khusus dan 16 frame Event Horizon. Pratinjau memakai target dengan stack awal agar ledakan pasif dan konsumsi stack terlihat. Dalam battle, setiap musuh mulai dari nol.

[Aturan combat](docs/combat.md#elite-4) mencakup tebasan 150°, ledakan pada stack kelima dan tarikan satu detik sebelum hantaman. Boss tetap menerima damage dan stack. Ia kebal tarikan, termasuk dorongan dari musuh yang sedang ditarik. Hero lama dan ID klaim Star Collector tetap kompatibel.

Uji karakter, progres, quest, game dan pergerakan lulus 124 tes. Chrome headless memeriksa pratinjau 1366 × 768 dan 390 × 844, audio, roster dan penyimpanan. Uji animasi tiap hero menonaktifkan serangan dasar selama pengambilan sampel agar Nera tidak kalah sebelum cast. Simulasi summon dan reload berhasil. Alsar menuntaskan F1 sendiri di Auto dalam 6,82 detik simulasi. Pada 13 lantai sampel hingga F60, tim uji menghasilkan 92 skill dan 59 ultimate Alsar tanpa nilai posisi atau damage yang tidak valid. Keseimbangan di lantai tinggi masih perlu playtest.

## Savyn Kynhild · Sprite V2.2 dan Celestial Onslaught

[Savyn V2.2](docs/elite-art.md#sprite-savyn-v22) memakai wajah V2, garis leher zirah dari V2.1 dan empat sayap dalam perspektif. Kartu dan ID `savyra` tetap sama. Buka **Heroes → 4★ Elite → Savyn → kartu → Ultimate** untuk memutar ulang animasinya.

Pemain memilih opsi C dengan simbol berlian dari B. Savyn membuka sayap, lalu delapan tusukan fisik meninggalkan bayangan merah muda dan emas. Satu kristal muncul per tusukan di sekeliling target. Kristal menyatu di ujung tombak sebelum proyeksi tombak cahaya menembus jalur awal pada detik ke-2,4. Berlian pecah hanya jika tusukan terakhir mengenai target utama. Durasi tetap 2,7 detik. Mode reduced motion menonaktifkan efek khusus tanpa mengubah hasil combat.

Verifikasi lokal V2.2 mencakup 97 tes karakter, game dan pergerakan, uji audio, slow motion dan alur browser. Di Chrome 1366 × 768 dan 390 × 844, jumlah kristal mengikuti delapan tusukan. Uji terpisah memeriksa target tumbang, target keluar jalur, Savyn tumbang dan reduced motion. Tampilan di HP fisik masih perlu dicek.

### Desain awal · 20 Desember 2026

Pemain memilih ilustrasi Valkyrie berambut merah muda untuk kartu Savyn dan meminta Warrior DPS 4★ dengan burst tinggi dan serangan piercing. [Kartu](assets/heroes/savyra/preview.webp) memakai JPEG kiriman pemain. [Sprite](docs/elite-art.md#savyn-kynhild) menampilkan pelindung pinggul pendek, paha terlihat dan sepatu armor perak. Ada 6 frame lari, 6 frame serangan dan 4 pose khusus.

Pemain memilih ultimate hybrid. Dawnpiercer mengambil efek dan jangkauan ultimate lama dengan damage 4,2× Physical ATK. Celestial Onslaught memakai [16 frame tambahan](assets/heroes/savyra/ultimate.webp) untuk delapan tusukan ke satu target, lalu satu tusukan besar menembus barisan. Pada Lv.1, target utama bisa menerima 8 × 0,75 + 4 = 10× Physical ATK sebelum bonus dan mitigasi. Diamond Edge memperkuat Dawnpiercer dan tusukan terakhir jika mengenai sedikitnya dua lawan. Lihat [aturan combat](docs/combat.md#elite-4).

Buka **Heroes → 4★ Elite → Savyn → kartu → Ultimate** untuk melihat empat sayap terbuka, lingkaran berlian, bayangan tubuh dan jejak tombak merah muda serta emas. Delapan hit punya suara pendek. Jeda benturan dan gerak lambat menandai tusukan terakhir. Uji revisi mencakup 73 tes karakter, combat dan pergerakan serta pengecekan Chrome untuk efek, audio dan akhir pertempuran.

Uji karakter, progres, quest, game dan pergerakan lulus 117 tes. Chrome headless pada 1366×768 dan 390×844 menampilkan kartu dan kelima tab animasi. Simulasi summon dengan angka acak tetap menghasilkan Savyn dan ia memenangkan F1 sendirian di Auto. Perlu playtest keseimbangan melawan boss dan formasi menyebar di lantai tinggi.

## Pergerakan hero dan monster · 20 Desember 2026

Pemain melaporkan unit berjalan di tempat saat rekan menghalangi target. Kedua tim kini menghindari penghalang dan memilih satu dari delapan posisi melee mengikuti target. Rekan bisa merapat saat berpapasan atau mengepung. Tank, boss dan unit yang sedang menyiapkan serangan lebih sulit digeser. Flanker tetap memakai jalur tepi. Support mundur lebih awal saat dikejar target melee. Animasi jalan mengikuti perpindahan setelah collision. Jangkauan serang dan kecepatan dasar tetap.

Jika jarak gagal berkurang, unit memperlebar langkah samping setelah 0,3 detik, mengevaluasi posisi setelah 0,6 detik dan melonggarkan jarak antarrekan setelah 1 detik. Setelah 1,5 detik monster dan hero Auto dapat mencari target lain sesuai aturan barisan, intersepsi dan Taunt. Perintah pemain tetap berlaku.

Uji `node --test tests/movement.cjs tests/game.cjs tests/characters.cjs` lulus 68 tes termasuk melewati Tank dan lima melee mendekati satu boss di tengah serta tepi arena. `node tests/monster-motion.cjs` lulus untuk 42 sprite monster di Chrome headless.

Simulasi Auto memakai tim dan seed bawaan `tools/progression.cjs`, 60 lantai per konfigurasi. Angka menunjukkan lantai pertama kalah sebelum → sesudah.

| Level | Tanpa gear | 6 gear per hero |
|---|---|---|
| 1 | 14 → 14 | 20 → 20 |
| 10 | 20 → 20 | 20 → 30 |
| 25 | 30 → 34 | 34 → 30 |

Pada F30 Lv.25 dengan enam gear, Fenna dan Nera KO dan Vesperfang tersisa 13.104 HP saat waktu habis. Tanpa gear Fenna bertahan dan tim menang dalam 105,3 detik. Perlu playtest visual saat arena padat dan cek F30 dengan formasi lain sebelum menyesuaikan balancing.

## Diamond · 19 Desember 2026

Pemain menghabiskan 50.000 gems untuk dua hero 4★ dan meminta pendapatan yang naik lebih cepat di lantai tinggi. Nama mata uang di UI menjadi Diamonds. Key `gems`, saldo, ID klaim dan riwayat replay tetap kompatibel dengan save lama. Hadiah yang telah diklaim tidak dibayar ulang. Hero baru ditunda. Harga 100 per pull, peluang 4★ 1%, jaminan 3★ atau lebih tinggi setiap 10 pull dan Mail 150.000 tetap. Mail tidak masuk angka berikut.

[Kurva reward](src/tower.js) bertumbuh mendekati eksponensial dalam enam babak dengan angka bulat. First clear dan replay mengikuti lantai yang dimainkan. Kolom Daily dan Weekly menunjukkan nilai saat klaim setelah boss babak tersebut dikalahkan. Treasury memakai tier tertinggi yang tersedia.

| Babak | First clear per lantai | Journey satu babak | Replay kelipatan 5 | Daily chest | Weekly Consistency | Treasury per win |
|---|---:|---:|---:|---:|---:|---:|
| Sebelum F10 | — | — | — | 30 | 150 | 25–40 |
| F1–10 | 100 | 400 | 10 | 45 | 225 | 38–60 |
| F11–20 | 200 | 550 | 15 | 65 | 325 | 50–80 |
| F21–30 | 350 | 880 | 22 | 95 | 475 | 63–100 |
| F31–40 | 600 | 1.510 | 32 | 140 | 700 | 88–140 |
| F41–50 | 1.000 | 2.520 | 48 | 210 | 1.050 | 125–200 |
| F51–60 | 1.750 | 4.140 | 70 | 300 | 1.500 | 175–280 |

- First clear 40.000 dan Journey 10.000 memberi 500 summon jika semuanya selesai. [Achievement](src/quests.js) hanya memberi Diamond sebesar 100 / 200 / 400 / 800 sesuai urutan tier. Total 33 target bernilai 9.400, menggantikan 360 tomes dan 144 shards. Total sekali klaim di luar Mail 59.400.
- Setelah F60, tiga kemenangan Treasury Tier VI memberi 525–840 Diamond. Kemenangan berikutnya tetap memberi Diamond. Daily chest dan lima replay milestone babak terakhir menambah 650 Diamond per hari.
- Dengan tiga Elite dan peluang total 1%, peluang mendapat ketiganya dalam 500 pull dari nol sekitar 53,42%. Tidak ada jaminan 4★ spesifik.
- `node tools/tower-run.cjs 4 prepared` tanpa Mail, Market dan mining menghasilkan 477–484 pull sebelum kemenangan F60. Keempat akun menang dalam 102,8–118 detik. Semuanya gagal F50 dan F60 bila Epic diganti Rare dan aksesori dilepas. Simulator mengulang boss setelah satu percobaan farming dan mencatat 39–51 kekalahan F60. Pantau beban farming setelah perubahan hadiah Achievement.
- 80 tes terkait lulus termasuk verifikasi Chrome untuk Quest Journal dan city, cek saldo lama, klaim sekali, pembatas harian dan total hadiah.

## Equipment v8

Keputusan 19 Desember 2026. Enam set Epic, tanpa Gloves. Main Hand dan Off Hand mengikuti aturan senjata class dan resep bersama. Helmet, Chest Armor, Leg Armor, Boots, Necklace dan Ring universal memakai ikon 12–17 berurutan di folder loot dasar dan tiap region. Enam slot inti bisa dibuat di Blacksmith. Dua aksesori punya slot sendiri. Enhancement tetap ditunda.

Save v1–v7 dimigrasi saat dibaca. Urutan tas dan owner dipertahankan. Aksesori lama Warrior dan Archer menjadi Ring sesuai ikon lama, lainnya Necklace. Item Normal/Rare lama tetap bisa dipakai. Roll migrasi stabil bila snapshot yang sama dimuat ulang. Target resep armor yang setara digabung, target crafting aksesori dihapus. Quest Battle Ready terakhir cukup enam slot inti. Set dan bonus boss mengabaikan kedua aksesori.

**Gear** menyediakan filter class, slot, region, rarity dan status, tab Accessories, label NEW, serta perbandingan stat akhir termasuk bonus yang hilang atau aktif saat transfer.

**Gear → Urai** mengikuti filter aktif. Tiap ketukan **Pilih Otomatis** menambahkan kelompok berikutnya yang tersedia, dari Normal ke Rare lalu Epic T1 (Greenveil) hingga T6 (Skyward). Pemain bisa memilih semua atau mengubah pilihan satu per satu sebelum meninjau total Ore dan memberi konfirmasi. Minimal satu salinan per resep tetap tersimpan, termasuk yang sedang dipakai atau dikunci. Item terpasang, terkunci, Unique dan aksesori tidak bisa diurai. Setiap duplikat menghasilkan 25% Ore resep dibulatkan ke unit terdekat, tanpa gold atau material boss.

### Stat dan sumber

Base Normal/Rare 3/6. Main Hand memberi ATK ×1,5. Off Hand memberi ATK ×0,8 kecuali shield dan buckler memberi DEF ×0,8. Specialty mengikuti class resep senjata. Helmet memberi DEF ×0,6 dan Magic DEF tambahan, Chest HP ×12 dan Physical DEF, Legs DEF ×0,8 dan HP, Boots HP ×6 dan Magic DEF. Bonus set kumulatif dihitung per hero dan region. ATK berlaku untuk Physical ATK, Magic ATK dan Healing. DEF berlaku untuk kedua pertahanan. Tambahan tetap masuk sebelum pengali persentase. Persen ATK kota dan set dijumlahkan.

| Region | Base | 2 ATK | 3 DEF / HP | 5 ASPD | 6 ATK | Necklace HP / MDEF | Ring ATK / Crit | Pair HP / CDR |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Greenveil | 10 | 8 | 5 / 80 | 3% | 4% | 80 / 4 | 7 / 1% | 60 / 2% |
| Redrock | 15 | 10 | 6 / 100 | 3,5% | 6% | 100 / 5 | 9 / 1,4% | 80 / 2,5% |
| Fanghollow | 24 | 13 | 8 / 130 | 4% | 9% | 130 / 7 | 11 / 1,8% | 100 / 3% |
| Moonfrost | 40 | 17 | 10 / 170 | 4,5% | 14% | 165 / 9 | 14 / 2,2% | 130 / 3,5% |
| Ashen | 64 | 22 | 13 / 220 | 5% | 20% | 210 / 11 | 18 / 2,6% | 170 / 4% |
| Skyward | 96 | 28 | 17 / 280 | 6% | 24% | 270 / 14 | 24 / 3% | 220 / 5% |

Setiap kemenangan Tower mengundi satu aksesori Epic dari region itu, termasuk replay. Peluang 2% biasa, 3% di angka akhir 5 dan 5% di boss. Hasilnya 50% Necklace atau 50% Ring. Undian terpisah dari gear first clear. Daily dan summon tidak memberi aksesori. Rata-rata dari nol sampai mendapat kedua jenis di region sama adalah 150, 100 atau 60 kemenangan jika hanya mengulang satu jenis lantai. Ini nilai harapan tanpa jaminan.

Setiap aksesori menyimpan satu substat permanen. Untuk tier t dari 1 sampai 6, pilih satu dari empat opsi berbobot sama. Necklace punya ATK atau Physical DEF sebesar t+1, Ring punya HP sebesar 12×(t+1) atau Magic DEF sebesar t+1. Dua opsi lain untuk keduanya berupa tambahan 0,005×(t+1) serangan/detik atau CDR sebesar (0,5+0,25×t) poin persen.

### Biaya enam slot inti per hero

Semua resep Epic memakai tepat 1 material boss regional per item, atau 6 untuk satu set lengkap. Boss memberi 2 saat first clear dan 1 per replay. Quest boss dan peti progres bab juga memberi bonus sekali klaim.

Pengali gold dan ore berurutan 1,30 / 1,15 / 0,85 / 1,20 / 1 / 0,75. Diskon Blacksmith Lv.4 sebesar 10% hanya untuk gold. Pembulatan per resep. Kolom replay mengasumsikan stok nol, Dock dan smith maksimal, hanya mengulang boss region terkait (F10 untuk Normal/Rare), tanpa first clear, mining, Market, Daily atau quest.

| Tier | Gold | Gold Lv.4 | Ore | Material boss | Replay |
|---|---:|---:|---:|---:|---:|
| Normal | 2500 | 2250 | 38 | 0 | 13 |
| Rare | 6250 | 5625 | 75 | 0 | 25 |
| Greenveil | 11250 | 10125 | 113 | 6 | 38 |
| Redrock | 16875 | 15189 | 150 | 6 | 38 |
| Fanghollow | 25625 | 23064 | 207 | 6 | 42 |
| Moonfrost | 38125 | 34314 | 282 | 6 | 47 |
| Ashen | 56875 | 51189 | 375 | 6 | 54 |
| Skyward | 85625 | 77064 | 506 | 6 | 64 |

Ore menjadi pembatas jika hanya replay. Skyward dari nol untuk lima hero memerlukan 2530 ore atau 317 replay F60. Farming satu set penuh per hero perlu dipantau, terutama setelah tamat.

### Balancing gear dan Tower · 19 Desember 2026

Pemain ingin hero langka dan tambahan gems di masa depan tetap memberi alasan untuk upgrade gear. Sebelumnya 2 dari 7 formasi menang F50 tanpa gear, 4 dengan Rare dan 5 dengan Greenveil. Brann, Dain, Fenna dan Nera adalah 1★, Aria adalah Support 3★. Kombinasi ini sebelumnya menang dalam 102,9 detik dengan Greenveil.

- Base Epic dan ATK enam bagian naik sesuai tabel di atas. Harga, syarat satu material per item, aksesori, stat hero, gems dan Daily tetap. Tidak ada gear wajib untuk masuk.
- [Kurva Tower](src/combat.js) memakai interpolasi per lantai biasa. Ruang boss termasuk pengawal dan summon memakai pengali khusus terhadap kurva lama. Pengali HP F10–60 berturut-turut 1 / 1,08 / 1,18 / 1,40 / 2,10 / 1,95. ATK 1 / 1,04 / 1,10 / 1,20 / 1,48 / 2. HP akhir F60 tetap lebih besar dari F50.
- Mulai F40, boss mengurangi damage yang diterima dari tiap hero berdasarkan **satu item inti Epic terbaik** miliknya. Ambang bebas reduksi F40 Redrock, F50 Fanghollow, F60 Moonfrost. Tiap tier di bawah ambang mengurangi damage 20% hingga maksimal 40%. Normal, Rare dan slot kosong dihitung tier 0. Aturan ini hanya berlaku pada serangan ke boss. Bonus persiapan +5% damage dan −5% pulse per slot dari babak sebelumnya atau lebih tinggi tetap berlaku, maksimal dua. Briefing dan saran kalah menjelaskan efeknya.
- Jalankan `node tools/equipment.cjs` untuk tujuh formasi Auto tanpa potion atau aksesori, R0, kota maksimal dan seed combat bawaan. F50 memakai Lv.35 A3 skill 8. F60 memakai Lv.42 A5 skill 11. Angka adalah jumlah formasi menang, bukan probabilitas kemenangan. Gear dari lantai yang diuji atau lebih tinggi hanya untuk perbandingan replay.

| Gear setiap hero | F50 | F60 |
|---|---:|---:|
| Kosong, Rare, Greenveil atau Redrock | 0/7 | 0/7 |
| Fanghollow | 2/7 | 0/7 |
| Moonfrost | 5/7 | 3/7 |
| Ashen | 5/7 | 5/7 |
| Skyward | 7/7 | 7/7 |
| Dua senjata babak sebelumnya + armor Greenveil | 3/7 | 1/7 |
| 2+2+2 dari tiga babak sebelumnya | 3/7 | 2/7 |

Tim acuan, tim 3★ dan tim campuran 3★/4★ menang dengan Moonfrost di F50 dalam 102,3 / 102,6 / 73,4 detik, dengan Ashen di F60 dalam 92 / 83,9 / 69,5 detik. Tim 1★ murni tanpa healer gagal di kedua boss dengan set rekomendasi. Di Lv.45 A5 skill 11, tim premium gagal F50 dengan Greenveil tetapi menang dengan Redrock dalam 89 detik. Lima pasangan aksesori Ashen pada tim acuan F60 menghasilkan 50/50 kemenangan dengan median 79,1 detik.

**Arsip uji akun sebelum revisi Diamond.** Jalankan `node tools/tower-run.cjs 4 prepared` dan tambahkan `double-gems` untuk menggandakan gems yang diperoleh khusus simulasi. Kedua skenario tanpa Mail, Market dan mining. Simulator menabung ore untuk senjata damage dealer terlebih dahulu, lalu slot lain. Tim berubah mengikuti hasil summon. Semua akun dari empat seed yang sama tamat di kedua skenario. Jika Epic diganti Rare dan aksesori dilepas pada snapshot kemenangan, seluruh tim gagal F50 dan F60.

| Skenario | Pull sampai F60 | Menang F50 | Menang F60 | Kekalahan F60 sebelum menang |
|---|---:|---:|---:|---:|
| Gems sebelum revisi | 223–225 | 4/4 | 4/4 | 33–44 |
| Gems ×2 | 447–449 | 4/4 | 4/4 | 13–48 |

Simulator mencoba ulang setiap satu percobaan farming, sehingga jumlah kalah bukan syarat progres. Jalur `node tools/tower-run.cjs 1 cheap` yang langsung membelanjakan ore begitu cukup untuk item apa pun membutuhkan 90 kekalahan sebelum menang F60 dengan sisa 0,4 detik. Pantau beban farming dan akses ore dalam playtest manual. Belum menguji hero baru yang belum tersedia.

Verifikasi mencakup 118 tes terkait, termasuk aturan resistansi, komposisi premium, gear campuran, UI Gear dan reward. Perbedaan Power relatif antar-rarity mengecil saat semua memakai Ashen karena bonus tetap lebih besar. Batas uji 2★/1★ dan 3★/2★ dengan Ashen kini 6% dan 5% di Lv.20, 10% dan 8% di Lv.45. Stat dasar hero tetap.

### Arsip simulasi Auto sebelum balancing gear

Tim acuan Brann, Dain, Fenna, Nera, Aria Lv.35 A3 R0, semua skill Lv.8, kota maksimal, tanpa potion, seed combat bawaan. Angka lama dari benchmark tujuh item per hero sebelum revamp. Angka v8 hasil simulasi enam inti tanpa aksesori. Waktu dalam detik, tanda – berarti kalah.

| Floor | Versi | Greenveil | Redrock | Fanghollow | Moonfrost | Ashen | Skyward |
|---|---|---:|---:|---:|---:|---:|---:|
| 40 | Lama | 60,1 | 51,5 | 40,6 | 39,9 | 33,6 | 32,6 |
| 40 | v8 | 63,2 | 62,3 | 58,8 | 52,8 | 49,8 | 45,8 |
| 50 | Lama | 108,5 | 68,6 | 63,2 | 44,9 | 37,4 | 39,5 |
| 50 | v8 | 102,9 | 90,1 | 75,2 | 70,9 | 59,6 | 54,9 |
| 60 | Lama | – | – | 89,6 | 78,9 | 60,4 | 50,4 |
| 60 | v8 | – | – | – | – | 93,3 | 82,0 |

- Tim acuan dan enam formasi di `tools/boss-balance.cjs` diuji dengan Rare di F10 lalu set babak sebelumnya di F20–60. Level 5/10/16/24/34/35, skill 3/4/5/7/8/8, A3 dan kota maksimal sebagai kontrol. Berturut-turut 7/7, 7/7, 6/7, 6/7, 6/7 dan 5/7 tim menang. Dua tim yang kalah di F60 tidak membawa Support.
- F60 dengan senjata Ashen, kepala dan dada Moonfrost, kaki dan sepatu Fanghollow memberi 52 ATK flat. Campuran 2+2+2 menang 4/7, Ashen lengkap 5/7. Tim acuan 96,4 vs 93,3 detik. Garrick/Marek/Briska/Selene/Aria 74,2 vs 81,1 detik. Set campuran tetap menarik jika butuh damage. Hasil Auto bisa berubah ketika urutan serangan bergeser.
- Di F60 dengan lima pasangan Ashen, tim acuan menang 76,9 detik saat substat dinonaktifkan sebagai kontrol. Dengan 50 variasi roll seluruh tim menang 50/50, rentang 71,3–82,9 dan median 78,1 detik. Ini mengisolasi efek roll, bukan simulasi peluang mendapatkan sepuluh aksesori.
- `node tools/tower-run.cjs 4 prepared` memakai empat akun dari awal tanpa Mail. Semuanya mencapai F60. Waktu kemenangan terakhir 118,6 / 114,3 / 119,0 / 103,2 detik. Dua akun tersisa kurang dari dua detik. Pertahankan angka awal untuk playtest, pantau timer F60 dan kebutuhan ore sebelum mengubah boss lagi.

Verifikasi mencakup 121 tes terkait melalui Node termasuk Chrome untuk city, rewards dan Gear (1366 dan 390 px), serta `node tests/browser.cjs` untuk alur desktop/mobile dan persistence. Fixture Backline Hunter kini menetapkan role Archer secara eksplisit karena lineup F3 berubah. Batas regresi selisih Power 2★ terhadap 1★ untuk Ashen disesuaikan menjadi 9% di Lv.20 dan 14% di Lv.45 mengikuti hasil enam slot. Belum ada playtest manual jangka panjang.

## Ukuran game offline

Untuk mengukur game tanpa gambar sumber, 94 file (194,17 MB) dipindahkan ke `example/assets/`. Preview Alden kini ada di `assets/alden-preview.png`. Paket offline berisi `index.html`, tiga CSS di root, `src/` dan `assets/` dengan total 50,40 MB tanpa kompresi arsip. Skrip pengemasan membaca sumber dari `example/assets/`.

Verifikasi setelah pemindahan mencakup kartu hero, arena, ikon gear dan animasi 42 musuh di Chrome. Dari tes characters dan progression, 61 lulus dan dua masih gagal (perbandingan kekuatan Ashen dan prioritas target Backline Hunter).

## Tower 1–60 · versi aktif

Mulai F20, setiap slot inti Epic dari babak sebelumnya atau lebih tinggi memberi +5% damage ke boss dan −5% damage dari pulse bagi pemakainya, maksimal dua slot. [Aturan dan arsip simulasi boss](docs/boss-balance.md).

### Saran saat kalah

Layar Defeat merangkum syarat yang gagal, KO pertama dan serangan terakhir saat tim habis. Untuk boss, tampilkan sisa HP dan konteks ward atau ultimate bila relevan. Contoh [Dread Knight di ponsel](docs/defeat-boss.jpg) dan [Blitz di desktop](docs/defeat-blitz.jpg).

- Maksimal tiga saran memakai kondisi tim yang bertarung. Pertimbangkan hero cadangan yang tersedia, posisi, potion, gear yang belum dipakai, tier Epic, biaya crafting, level, Ascension dan syarat latihan skill. Selisih tiga level dari hero tertinggi menjadi petunjuk untuk mengejar EXP.
- Tombol membuka menu terkait. Forge memilih resep sesuai class, slot dan tier. Pemain tetap memutuskan apakah akan memakai resource, mengganti formasi atau melakukan summon.
- Penilaian memakai aturan di `src/defeat.js`. Data KO hanya disimpan selama battle. Saran bersifat panduan dan tidak memprediksi kemenangan. Tidak ada perubahan pada balance.
- Verifikasi terbatas mencakup 11 tes saran, empat tes terkait ward, peringatan, objective dan fatigue, serta navigasi hasil di Chrome desktop dan mobile.

[Arsip simulasi akun baru sebelum revisi boss](docs/tower-campaign.md) mencatat 24 jalur tanpa Mail, enam kontrol dengan Mail dan dua uji adaptasi. Lonjakan terbesar terjadi di Blitz lantai 48. Kandidat penyesuaian timer masih berupa usulan. [Data per lantai](docs/tower-runs.csv).

Enam babak sudah bisa dimainkan. Greenveil Woods dibuka oleh Goblin dan Dire Wolf. Skyward Citadel menutup Tower di lantai 60. [Arsip stat, set, migrasi save dan simulasi Auto](docs/tower-60.md) mencatat versi sebelum equipment v8. Hasil playtest sebelum ekspansi di bawah memakai susunan 30 lantai lama.

- Buka **Enter Tower → Floors** dan **Enemy stats** untuk melihat grade dan stat akhir tiap musuh. **Blacksmith → Epic** menampilkan perbandingan resep dengan set sebelumnya.
- Save lama melanjutkan nomor lantai dan mempertahankan gear. Pemain yang sudah clear lantai 30 bisa masuk lantai 31 atau replay tiga boss pertama untuk memperoleh material baru.
- Verifikasi terbatas ekspansi mencakup 39 tes Node, 19 varian gerakan monster, tampilan enam boss dan perbandingan Epic di Chrome. Tim acuan menyelesaikan 60 lantai dengan level yang ditetapkan untuk simulasi. Durasi farming akun baru dan variasi formasi masih perlu playtest.
- [Sprite, arena dan ikon](docs/tower-art-60.md) · [Blacksmith mobile](docs/tower-forge.jpg)

Prototipe RPG single-player berdasarkan GDD v0.2 dengan Character System v0.4. Buka `index.html` di Chrome. Game berjalan tanpa instalasi, build, atau koneksi internet.

![Floating City](docs/cityStart.jpg)

## Divine 5★ · Guan Yu

Buka **Heroes → 5★ Divine → Guan Yu → kartu → Ultimate** untuk melihat Qinglong tanpa perlu memiliki hero. [Panduan Guan Yu](docs/guan-yu.md) memuat mekanik, kartu pilihan pemain, sumber sprite, dan cara menjalankan tes.

## Elite 4★ · Lumien, Arthur, Savyn, Alsar, Nerissa, Gideon, Cassian, Khun Phaen dan Kim Yu-Shin

Buka **Heroes → 4★ Elite** dan klik kartu hero untuk melihat Card, Run, Attack, Actions, Skill dan Ultimate sebelum Summon. Kim Yu-Shin berasal dari Silla dan menggunakan Fire. Khun Phaen berasal dari Siam Kuno dan menggunakan Spirit. Nerissa berasal dari Thalassia dan menggunakan Water. Enam hero dari Solenne menggunakan Gravity (Alsar), Light (Lumien, Arthur, Savyn, Gideon) dan Lightning (Cassian). Lihat [aturan combat](docs/combat.md#elite-4) dan [sumber artwork](docs/elite-art.md).

| Hero | Class | Active | Passive | Ultimate |
| --- | --- | --- | --- | --- |
| [Lumien](assets/heroes/elian/preview.webp) | Mage | Prism Lance menembakkan laser kuning bertepi biru ke satu musuh | Refraction memperkuat tembakan berturut-turut ke sasaran yang sama | Heavenfall menjatuhkan pilar cahaya ke seluruh barisan musuh |
| [Arthur](assets/heroes/arthur/preview.webp) | Warrior | Dawn Cross menebas satu musuh dua kali | Sunforged Aegis memberi perisai setiap tiga hit | Solar Crown menghantam radius 175 di titik yang ditandai |
| [Savyn](assets/heroes/savyra/preview.webp) | Warrior DPS | Dawnpiercer menembus jalur sepanjang 720 unit | Diamond Edge memperkuat tusukan yang menembus setidaknya dua musuh | Celestial Onslaught menyerang satu musuh delapan kali lalu menembus barisan |
| [Alsar](assets/heroes/alsar/preview.webp) | Warrior AoE | Gravitational Cleave menarik musuh di depan | Crushing Weight meledak pada stack kelima | Event Horizon mengumpulkan musuh lalu menghabiskan stack untuk damage tambahan |
| [Nerissa](assets/heroes/nerissa/preview.webp) | Support | Siren’s Blessing memperkuat rekan dengan DPS tertinggi | Ocean’s Embrace mengubah kelebihan heal menjadi perisai | Hymn of the Endless Sea memulihkan tim dan mendorong musuh dengan ombak |
| [Gideon](assets/heroes/gideon/preview.webp) | Tank | Holy Aegis memberi perisai ke seluruh tim | Sacred Resolve memulihkan HP dan memancing musuh setiap 5 serangan masuk | Divine Avatar memberi kekebalan, serangan area dan perisai ganda selama 8 detik |
| [Cassian](assets/heroes/cassian/preview.webp) | Mage jarak dekat | Chain Lightning menyambar tiga kali, termasuk saat hanya ada satu musuh | Static Charge meledak setiap tiga serangan dasar pada musuh yang sama | Judgement mengangkat Cassian ke udara dan memanggil badai petir di sekelilingnya selama 4 detik |
| [Khun Phaen](assets/heroes/khunphaen/preview.webp) | Assassin | Phantom Step berpindah ke belakang musuh dan memanggil bayangan | Spirit Resonance melepas orb setiap lima hit dasar | Soul Execution menembus separuh DEF fisik dan mengembalikan 50 Energy jika target tumbang |
| [Kim Yu-Shin](assets/heroes/kimyushin/preview.webp) | Archer | Commanding Arrow menandai target dan memberi satu bulu Phoenix | Oath of the Hwarang mengumpulkan hingga tiga bulu untuk hit tambahan | [March of the Thousand Hwarang](docs/kim-yu-shin.html) menghujani target dengan enam bulu lalu melepaskan panah Phoenix dari udara |

Peluang 4★ di Star Summon untuk pull 1–70 sebesar 1%, 71–75 sebesar 3%, 76–80 sebesar 5%, 81–85 sebesar 10%, 86–89 sebesar 20% dan pull ke-90 menjamin minimal 4★. Setiap pull ke-10 menjamin minimal 3★. Hero baru tidak otomatis masuk inventaris save lama.

Soft pity 5★ memakai penghitung terpisah mulai dari nol untuk save lama. Peluang 5★ pada pull 1–350 sebesar 0,2%, 351–375 sebesar 0,5%, 376–400 sebesar 1%, 401–425 sebesar 2%, 426–449 sebesar 5% dan mulai pull ke-450 tetap 15% sampai mendapat 5★. Tidak ada jaminan 5★. Summon satuan, ×10 dan tiket menghitung setiap pull. Kenaikan mengambil porsi 1★ pada pull biasa, 3★ pada jaminan ke-10 dan 4★ pada jaminan ke-90. Hasil 5★ lebih awal tetap menambah progres 4★. Setiap 4★ atau pull ke-90 mengulang hitungan 4★.

## Floating City dan progres awal

Target pemain adalah 100 lantai dengan fase awal 1–30 yang cepat dan tetap membutuhkan upgrade. Saat ini tersedia 70 lantai. Setelah F60, dua tim dapat menghadapi Ice Dragon di [Invasion](docs/invasion.md). Enhancement dan Enhancement Ore ditunda sampai mekanik setelah lantai 30 ditentukan.

### Perkembangan bangunan dan wilayah

Pemain meminta lokasi permanen dengan halaman dan jalan yang mengikuti bangunan. [Kota awal](docs/cityStart.jpg), [campuran level](docs/cityMixed.jpg), [pusat kota Lv.4 malam hari](docs/cityCapital.jpg) dan [jembatan](docs/cityTerritory.jpg) adalah tangkapan browser dari kondisi uji.

- Pusat kota memiliki lima kompleks. Town Hall menempati dua lahan lama beserta taman dan tangga. Blacksmith dan Arcane Archive berbagi jalan cabang. Training Ground dan Alchemy Workshop menempati sisi selatan jalan utama. Tower tetap di utara. Posisi bebas dan menu pindah dihapus. Urutan plot lama diabaikan, sementara level, pekerjaan tambang dan konstruksi tetap memakai ID fasilitas yang sama.
- Ketuk kompleks untuk membangun atau upgrade. Find site mencari fasilitas yang belum dibangun. Setiap fasilitas punya empat tampilan. Gold dan Sky Stone dipakai sejak awal, Arcane Ore mulai Lv.3. Durasi Lv.1–4 masing-masing 5, 10, 20 dan 40 detik. Pembayaran di awal, efek berlaku setelah selesai. Beberapa bangunan bisa dikerjakan bersamaan. Waktu tetap berjalan saat offline.
- Jam kota atau Overview → City districts membuka daftar wilayah. [West Gardens](docs/cityWest.jpg) berisi Arcane Mine, Market dan lahan pertanian dekoratif. [East Heights](docs/cityEast.jpg) sementara berisi Hero Lodge dan Airship Dock. Masing-masing memerlukan Town Hall Lv.2, 900 gold dan 12 stone, ditambah dua Verdant acorns untuk barat atau dua War tusks untuk timur. Wilayah yang sudah dibuka atau berisi bangunan aktif maupun dalam pembangunan di save lama langsung tersedia. South Terrace dapat dikunjungi gratis sambil menunggu desain kota kedua. Belum ada produksi pertanian atau fasilitas baru.
- Pusat kota menggabungkan gambar per level dengan batas mengikuti jalan. Pencahayaan malam memakai gambar khusus untuk tiap level, termasuk pantulan di air dan cahaya jendela. Latar [West Gardens](docs/cityWestNight.jpg) dan [East Heights](docs/cityEastNight.jpg) serta keempat level Mine, Market, Lodge dan Dock memakai gambar malam tersendiri. Ketiganya mengikuti jam dan transisi pencahayaan yang sama. Diuji di Chrome pada pukul 12.00, 18.45 dan 22.00 dalam game. Kamera mendukung drag, pinch, roda mouse dan Center. Pilih Tower untuk [pilihan mode](docs/lobbyPhone.jpg).
- Siklus pagi, siang, sore dan malam berlangsung 12 menit. Simulasi B+ di [residents.js](src/residents.js) memilih hero milik pemain secara bergiliran. Mereka mengikuti jalan, mendatangi bangunan dan bisa bertemu partner bond. Class, personality, fatigue, hasil Tower, tugas tambang dan waktu memengaruhi rutinitas. Ketuk hero untuk melihat aktivitas, Follow atau membuka profil. Rutinitas bersifat visual dan tidak menambah kebutuhan makan, mood atau penalti.
- Verifikasi mencakup node tests/districts.cjs, tests/city.cjs dan tests/browser.cjs di Chrome, serta 46 tes progres dan quest. Pemeriksaan mencakup posisi tetap, kompatibilitas save, pembayaran tunggal, waktu offline, perluasan, akses jalan, aset dan UI mobile. Simulator tools/progression.cjs memperhitungkan biaya kedua distrik dengan pembangunan instan. Pengujian akun baru jangka panjang dan pinch di perangkat fisik masih terbuka.

- [Arcane Mine](docs/minePlot.jpg) menggantikan Expedition Guild. Ore lama yang sudah terkumpul dikreditkan sekali. Kapasitas 1/2/3/3 pekerja dan bonus dasar produksi 0/10/20/30%. [Pilih pekerja](docs/miners.jpg) untuk 15 menit, 1, 4 atau 8 jam. Life skill menambah ore, stone atau keduanya. Pekerjaan berjalan saat offline. Recall membayar hasil proporsional dibulatkan ke bawah. Collect mengembalikan hero setelah shift. Selama bekerja, hero harus diganti di setiap preset yang akan dipakai untuk Tower atau Daily.
- [Kartu dan formasi](docs/formationNew.jpg) menampilkan fokus Guard, Breaker, DPS, AoE atau Support. Tekan nama sinergi untuk melihat efeknya atau Synergies untuk melihat seluruh pasangan. Status aktif dihitung ulang saat formasi berubah. Power belum memasukkan bonus situasional.
- [Upgrade skill dan stat](docs/heroStats.jpg) dilakukan per Active, Ultimate dan Passive. Hero lama mempertahankan dua level skill yang sudah dibeli dan bonus bawaan. Passive baru dimulai di Lv.1. [Target per hero](docs/targetRings.jpg) tetap berfungsi saat Auto aktif. Pilih potret hero lalu musuh. Lingkaran biru menunjukkan hero yang dipilih dan lingkaran kuning menandai musuh yang ditarget. Ulangi pasangan itu untuk kembali ke AI. Hero yang mendekat ke barisan musuh dapat menarik perhatian penyerang melee. Stagger boss turun dari 100 ke 0, lalu pulih setelah Break.
- Treasury membayar Diamond setiap menang. Bonus replay Tower mengikuti babak dan berlaku lima kali per hari untuk seluruh lantai kelipatan lima, reset tengah malam lokal.

### Simulasi yang bisa diulang

Jalankan `node tools/progression.cjs` untuk simulasi terpisah. Uji Auto memakai Brann, Dain, Fenna, Nera dan Aria tanpa bonus kota, potion, atau kontrol manual di 60 lantai. Uji anggaran masih berfokus pada 30 lantai pertama.

Arsip sebelum revamp Daily. Simulasi anggaran terpisah memakai 100 percobaan per pola dan mengasumsikan kemenangan. Milestone 5/10/20/30 dijadwalkan pada hari 1/3/7/12 untuk membandingkan ekonomi. Waktu itu belum diuji dari save baru. Pemain membangun kota, melatih dua starter, dan memakai gems untuk summon. Crafting, mining dan refill dikecualikan.

| Daily + replay per hari | Summon hari 14 | Hero unik hari 14 | Summon hari 90 | Hero unik hari 90 |
| --- | ---: | ---: | ---: | ---: |
| 2 + 2 | 98,6 | 24,7 | 194 | 26,2 |
| 6 + 5 | 125,9 | 25,2 | 385,2 | 26,8 |

Pola aktif rata-rata sudah mencapai 36 level bangunan pada hari 14. Gold dan stone berlebih setelah pembangunan selesai. Uji kembali setelah ada konten lanjutan dan pengeluaran untuk gear.

## Tampilan hero dan targeting

[Profil desktop](docs/heroStats.jpg) menampilkan kartu dan cerita dalam satu baris. Kolom kiri di bawahnya berisi progres, equipment dan stat, sedangkan kolom kanan berisi skill. Di [ponsel](docs/phoneStats.jpg) kedua kolom disusun vertikal. Angka hijau menunjukkan bagian dari total yang berasal dari gear dan kota, dibandingkan dengan nilai hero tanpa keduanya pada level dan rank yang sama. Buka All attributes untuk melihat kelompok Offense, Defense, dan Recovery & skills. Targeting menggunakan lingkaran berwarna tanpa nomor dan notifikasi teks.

## Profil Heroes · 18 Desember 2026

Nama pada kartu dipakai sebagai nama utama di [detail hero](docs/hero-profile.jpg) dan preview. Julukan tampil dengan label Title. Semua 29 hero mempunyai asal, sifat, cerita, dialog khas dan gaya bertarung. Profil enam hero original dilengkapi dengan cerita baru di [originals.js](src/originals.js). Dialog memakai ID hero di [roster.js](src/roster.js). Cerita ini dapat ditinjau lagi bersama pengembangan dunia game. Deskripsi serangan Ren dan counter Warrior disesuaikan dengan perilaku yang ada. Stat, combat dan save tetap sama.

## Perbedaan stat antar bintang · 18 Desember 2026

Pemain ingin perbedaan 1★ dan 2★ lebih terasa serta aturan yang konsisten hingga 3★. Stat awal 1★ tetap. Hero 2★ dan 3★ mendapat bonus stat dasar dan growth lebih besar. Skill, pasif, peluang summon, biaya upgrade, dan cap level tetap mengikuti aturan sebelumnya. Save lama memakai stat baru saat dimuat.

| Rarity | Pengali dasar | Growth per level di A0 | Cap A0 → A5 |
| --- | ---: | ---: | ---: |
| 1★ | 100% | 8,2% | 20 → 45 |
| 2★ | 115% | 8,7% | 25 → 50 |
| 3★ | 132% | 9,2% | 30 → 55 |
| 4★ | 152% | 9,7% | 35 → 60 |

Di [rarityRule](src/characters.js), pengali dasar adalah 1,15 pangkat (bintang − 1), dibulatkan ke persen terdekat. Pengali berlaku untuk HP, ATK, DEF fisik dan sihir, serta healing power pada profil awal masing-masing hero. STR dan INT awal mengikuti class. Growth menambah bagian tetap dari basis tiap level, termasuk untuk STR dan INT. Growth naik 0,5 poin persentase tiap bintang. Setiap Ascension menambah 4% dari laju growth awal. Bonus pasif, gear dan kota dihitung terpisah.

Buka **Heroes → hero → baris bintang** untuk [membandingkan hero satu class](docs/rarity.jpg) di Lv.20 A0 R0 dengan pasif, tanpa gear atau kota. Hero yang belum dimiliki juga terlihat. **Star Summon → Pool & rules** menampilkan aturan semua tier.

Uji di Tank, Warrior, Assassin dan Archer membandingkan Power terendah tier lebih tinggi dengan Power tertinggi tier di bawahnya dalam class yang sama. Di Lv.20 A0 R0 tanpa gear, selisih 2★ terhadap 1★ sekitar 21–24%, sementara 3★ terhadap 2★ sekitar 13–23%. Dengan enam item Ashen per hero di v8, selisih masing-masing sekitar 6–9% dan 5–7%. Power memperkirakan kontribusi HP, kedua DEF, ATK, healing Support, kecepatan, Crit dan CDR. Skill, kecepatan dan peran tetap memengaruhi hasil pertarungan. Lumien menambah pilihan Mage 4★. Support masih tersedia di 3★.

Pada simulasi Auto lantai 30 sebelum ekspansi dengan Alden dan Selene A5 R5, skill Lv.10 dan kota maksimal, duo Lv.35 kalah dengan dua senjata Ashen dan menang dengan set lengkap. Di Lv.45 duo menang dengan dua senjata masing-masing, tetapi Selene gugur. Ini satu pola RNG. Uji berikutnya perlu melihat tempo progres setelah mendapat 3★ pertama pada save pemain.

## Update progres dan Daily · 18 Desember 2026

Pemain meminta audit ultimate semua hero 1★ dan 2★, Formation dengan party tetap, label dan informasi fatigue, tombol menu yang lebih jelas, progres level lewat pertarungan saja, serta dua tipe Daily dengan stage dan jumlah reward acak. Pembagian yang dipilih adalah **Material** serta **Treasury (gold dan gem)**. Keduanya memberi EXP.

### Target ultimate 1★ dan 2★

[Konfigurasi skill](src/characters.js) menentukan sasaran untuk setiap hero. Uji otomatis memakai beberapa musuh dan rekan untuk memeriksa siapa yang menerima damage atau perlindungan. Enam hero original 3★ tetap memakai kit sebelumnya.

| Sasaran | Hero | Aturan |
| --- | --- | --- |
| Satu musuh · Warrior | Dain, Kessa, Pell, Yara, Rovan | Dain memukul sekali, Kessa memberi stagger, Pell menarik dan memukul tiga kali, Yara mempercepat parry, Rovan memukul empat kali. Hanya Yara di antara Warrior 1★–2★ yang memakai counter aktif. |
| Satu musuh · Archer | Lio, Fenna, Briska, Tarek | Lio mengutamakan target bertanda, Fenna menembakkan Horizon Bolt setelah mengisi tenaga, Briska menargetkan musuh terlemah, Tarek mengutamakan boss atau elite. |
| Satu musuh · Assassin | Nera, Silas, Veyra | Prioritas backline, eksekusi untuk Silas dan racun untuk Veyra. |
| Semua musuh | Marek | Axe Torrent mempertahankan cleave. |
| Diri sendiri | Brann, Oren, Garrick | Pengurangan damage dasar 78% selama 7 detik. |
| Party | Mara, Tilda, Sella | Pengurangan damage dasar 65% selama 7 detik. |

### Daily Dungeons

Revisi 22 Desember 2026. Pemain meminta sumber Diamond berulang ketika Tower terhenti, mode unik per dungeon dan scaling seperti Tower. Setiap percobaan memakai 20 stamina saat Start Battle, termasuk jika kalah atau retreat. Tanpa fatigue. Repeat langsung memakai party, tier, dan potion yang sama. Jika potion habis, pemain kembali ke persiapan. Tidak ada Sweep atau Auto Repeat. Airship Expedition dan resep Alchemy baru ditunda.

| Tier | Buka | Kurva Tower | Region | Gold Treasury | Diamond setiap menang | EXP dasar |
|---|---|---|---|---:|---:|---:|
| I | Awal | F1 | Greenveil | 1.500–2.300 | 25–40 | 60 |
| II | F10 | F8 | Redrock | 2.250–3.450 | 38–60 | 120 |
| III | F20 | F18 | Fanghollow | 3.000–4.600 | 50–80 | 200 |
| IV | F30 | F28 | Moonfrost | 3.750–5.750 | 63–100 | 350 |
| V | F40 | F38 | Ashen | 6.000–9.000 | 88–140 | 650 |
| VI | F50 | F48 | Skyward | 9.000–13.500 | 125–200 | 1.000 |
| VI setelah F60 | F60 | F48 | Skyward | 12.000–18.000 | 175–280 | 1.200 |

[Aturan tier dan reward](src/tower.js) mengikuti tier yang dipilih. Diamond naik sekitar 25% dari rancangan, tanpa kuota harian dan tanpa pengali performa. Peluang summon tetap. ID lama 0 menjadi Quarry, 1 tetap Treasury, 2 untuk Library. Bonus Hero Lodge tetap berlaku.

[Scaling](src/combat.js) memakai towerGrowth pada lantai acuan, kurva boss untuk Quarry dan kurva biasa untuk dua dungeon lain. HP dan ATK dasar dikalikan growth, pengali mode di bawah, lalu grade dan dibulatkan. DEF = DEF jenis monster + DEF grade + 2 per region Tower setelah Greenveil berdasarkan lantai acuan. Enemy stats menampilkan hasilnya.

| Dungeon | HP / ATK Tier I | HP / ATK Tier II–V | HP / ATK Tier VI | Objektif |
|---|---|---|---|---|
| Ancient Quarry | 0,38 / 0,40 | 0,68 / 0,63 | 2,15 / 1,85 | Kalahkan Gorath dalam 90 detik. Armor meredam 40%. Break memberi stun 4 detik dan +25% damage. Armor pulih setelah 12 detik. Tiap break memberi +10% Ore dan Stone, maksimal +30%. Menang dalam 30 detik langsung mendapat bonus maksimum. |
| Goblin Treasury | 0,16 / 0,18 | 0,28 / 0,46 | 2,25 / 1,55 | Bertahan 60 detik dengan minimal 10 poin. Elite 2, Thief 3, Golden Goblin 5, King 10, lainnya 1. Thief kabur setelah 10 detik. Gold +10% tiap 10 poin setelah 10, maksimal +40%. |
| Arcane Library | 0,64 / 0,65 | 0,64 / 0,65 | 3,20 / 1,65 | Lindungi Crystal dan habiskan 3 wave dalam 60 detik. Wave berikutnya langsung muncul saat wave sebelumnya habis. HP Crystal tetap mengikuti pengali ATK 0,65. Sisa HP 40/60/80% memberi +10/20/30% Tomes dan +5/10/15% Shards. |

Quarry dan Library membagi hadiah Material lama. Basis Tier I berupa 10–16 Ore, 7–12 Stone, 4–7 Tomes, 2–4 Shards dan 4–7 Herbs. Kalikan tiap batas dengan (tier + 1) / 2 lalu bulatkan. Tambah separuh basis yang dibulatkan untuk spesialisasi (Quarry untuk Ore dan Stone, Library untuk Tomes dan Shards), kurangi sebesar nilai yang sama untuk sisanya. Herbs tetap penuh di keduanya. Bonus performa dibulatkan setelah undian. Material boss dan gear tetap dari Tower.

Arena baru memakai assets/quarry.webp, assets/treasury.webp dan assets/library.webp dengan animasi monster dari roster yang ada. Crystal dan indikator serangan memakai Canvas. Simulasi Auto dengan Dain dan Fenna lulus Tier I. Tiga tim dari tools/equipment.cjs (indeks 0, 5, 6) lulus Tier II–VI pada level 7/11/17/25/35 dengan fasilitas maksimum dan gear dari skenario boss. Sebanyak 146 tes terarah lulus, termasuk daily-ui.cjs. Alur desktop dan mobile tests/browser.cjs lulus setelah skenario durasi battle dan biaya energi ultimate diperbarui. Validasi perangkat fisik dan pacing akun nyata masih terbuka. Tes equipment lama untuk boss akhir gagal juga di HEAD sebelum revisi Daily.

[Formation](docs/form.jpg) mempertahankan preset, party dan tombol di tempat. Hanya filter class dan daftar hero yang bergulir. Tampilan landscape pendek memisahkan party di kiri dan daftar hero di kanan. [Info Fatigue](docs/fatigue.jpg) tersedia di Formation, detail hero dan briefing Tower. Edit formation, Alchemy dan pintasan gear memakai tombol berbingkai. Save v7 menyesuaikan timer lama dari 10 ke 6 menit, tanpa mengubah hero atau reward akun awal.

## Update playtest · 18 Desember 2026

**Konteks dari pemain.** Akun awal sudah diubah menjadi Dain dan Fenna dengan 0 gems. Pertahankan pengaturan ini beserta reward yang sudah disesuaikan, termasuk quest lantai 5 sebesar 200 gems dan 30 stone. Dua Dain dengan sedikit upgrade ditambah Fenna di belakang sempat mengalahkan boss lantai 10. Tujuan revisi ini adalah membuat komposisi party, pengembangan hero dan persiapan sebelum masuk Tower lebih berarti.

### Arsip balancing lantai 10 sebelum ekspansi

Dain tadinya mewarisi counter 4 detik dari skill Warrior dan ultimate area. Sekarang Heartwood Chop (3,5× Physical ATK) dan Timberfall (6,5×) masing-masing menyerang satu musuh dalam jarak melee. Saat masih mendekat, MP dan energi tidak terpakai. Auto-parry dasar Warrior tetap bekerja. Dread Knight mendapat kenaikan HP dasar dari 2.400 ke 2.850 dan ATK dasar dari 98 ke 108, sebelum pengali lantai. Crown Pulse mengenai seluruh party setiap 12 detik dengan hitung mundur di bar boss. Parry tetap membuka armor selama 6 detik.

Tabel ini mencatat hasil sebelum penambahan ward. Simulasi Auto menggunakan seed pertarungan bawaan, tanpa gear, potion, Ascension, Resonance atau upgrade kota. Skill Lv.1 pada hero Lv.1 dan skill Lv.3 pada baris lainnya. Dain di depan dan Fenna di belakang untuk uji boss. Untuk versi lama diuji dua posisi berbeda.

| Party uji | Level | Hasil di lantai 10 |
| --- | --- | --- |
| Sebelum revisi, Dain dan Fenna di depan, Dain kedua di belakang | 5 | Menang dalam 29 detik |
| Sebelum revisi, dua Dain di depan dan Fenna di belakang sesuai laporan pemain | 5 / 8 | Kalah pada Lv.5, menang dalam 25 detik pada Lv.8 |
| Dain, Fenna | 5 | Kalah dalam 11 detik |
| Dain, Brann, Fenna | 5 | Kalah dengan sisa HP boss sekitar 39% |
| Dain, Brann, Fenna | 8 | Kehabisan waktu, sisa HP boss sekitar 19% |
| Dain, Brann, Fenna, Lio, Nera | 1 | Kalah dalam 64 detik |
| Dain, Brann, Fenna, Lio, Nera | 5 | Menang dalam 100 detik |

Ulangi perbandingan lewat `node tools/balance.cjs`. Angka berikut menunjukkan jumlah komposisi yang bisa mengalahkan boss. Dain dan Fenna selalu dipakai, lalu dipilih 0, 1 atau 3 dari sembilan hero 1★ lainnya. Semua skill Lv.3. Satu susunan diuji per kombinasi, dengan prioritas Tank di slot depan yang kosong. Angka ini tidak mengukur probabilitas menang atau peluang summon.

| Level | 2 hero | 3 hero | 5 hero |
| --- | --- | --- | --- |
| 3 | 0/1 | 0/9 | 44/84 |
| 5 | 0/1 | 0/9 | 63/84 |
| 8 | 0/1 | 0/9 | 84/84 |

Party awal tanpa upgrade bisa menyelesaikan lantai 1–3 dan keempat variasi Daily tier 1 pada Auto. Di lantai 4, jaga semua anggota tetap hidup. Menjelang lantai 5, coba tambahkan Tank, tingkatkan skill, atau siapkan potion. Tim lengkap tidak diwajibkan. Hasil simulasi ini memakai satu pola RNG per lantai. Playtest berikutnya perlu membandingkan hasil summon awal yang berbeda, waktu menuju kemenangan pertama di lantai 5 dan 10, serta frekuensi pemain terpaksa menunggu.

### Fatigue dan auto potion

- **Fatigue per hero** dimulai dari 0/100. Setiap Challenge Floor menambah +10 sekali untuk semua hero dalam party, baik menang, kalah, KO maupun mundur. Biaya disimpan saat masuk agar reload tidak menghapusnya. Meter kembali ke nol setelah 3 menit sejak percobaan Tower terakhir masing-masing hero. Waktu istirahat tetap berjalan saat game ditutup. Daily bebas fatigue.
- Pada 100/100, ganti hero yang lelah atau tunggu timer di Formation, detail hero dan briefing. Pergantian preset tidak mereset meter. Daily tetap dapat dimainkan berulang kali dengan stamina dan tidak mengubah waktu istirahat. Ini memberi pilihan farming saat hero inti beristirahat. Risiko terbesar pada akun baru adalah dua kekalahan berturut-turut saat belum ada cadangan. Pertimbangkan keringanan pada lantai awal bila ini sering menghentikan sesi bermain.
- **Auto potion** aktif otomatis jika tersedia. Prioritas mengikuti pilihan pemain, lalu Less, Half, Full. Pilih Off untuk bertempur tanpa potion. Di [briefing](docs/potion.jpg), pilih satu jenis dan ambang HP 10% atau 20%. Hero yang masih hidup sesudah menerima damage dan HP-nya berada pada atau di bawah ambang otomatis minum satu dosis jika stok ada. Maksimal dua dosis per hero per stage. Stok dibagi seluruh party, otomatis beralih saat satu jenis habis. Dosis terpakai saat diminum, tetap habis bila kalah atau mundur, dan tidak dapat menghidupkan hero. Jumlah pemakaian muncul di bar MP, sisa stok di HUD dan ringkasan battle.

| Potion | Rarity | Pemulihan HP maks. | Workshop | Biaya |
| --- | --- | ---: | ---: | --- |
| Less Health Potion | Normal | 30% | 1 | 80 gold, 2 herbs |
| Half Health Potion | Rare | 50% | 2 | 180 gold, 4 herbs |
| Full Health Potion | Epic | 100% | 3 | 420 gold, 7 herbs |

### Summon, koleksi dan Gear

- Referensi pemain untuk tempo animasi adalah Wuthering Waves dan Genshin Impact. [Animasi summon](docs/flight.jpg) memiliki langit dan menara Skybound, lintasan komet per hasil, warna sesuai rarity, suara bertahap, [reveal hero](docs/arrival.jpg), Skip dan dukungan reduced motion. [summon.js](src/summon.js) menyimpan hasil sebelum animasi agar Skip atau reload tidak mengulang undian.
- **Satu hero per identitas.** Summon ulang memberi satu fragment hero itu. Buka Inventory atau Heroes → Resonance untuk memakai 1, 1, 1, 2, dan 2 fragment untuk R1 sampai R5. Stok tetap bertambah setelah R5. Di Inventory → Fragments, Dismantle menukar satu fragment menjadi 3 × bintang Star shards. Nama bebas nomor salinan. Party mendukung hingga lima hero berbeda.
- Heroes menggunakan lima kartu per baris dengan tinggi area tetap saat filter berubah. Formation memakai kartu penuh, lima per baris, filter class, label Front/Back, tap dan drag. Gear memakai ikon helm Skyward. Back dari equipment kembali ke Gear bila masuk lewat Gear, atau ke detail hero bila masuk lewat Heroes.
- [Blacksmith → Epic](docs/moonforge.jpg) menampilkan pilihan tema, class, slot, resep kompatibel, biaya, jumlah yang dimiliki dan sumber material. Lihat [Equipment v8](#equipment-v8) untuk harga, bonus dan aturan aktif.

**Migrasi save lokal.** v4 → v5 memperkirakan sisa garansi dari penghitung lama dan riwayat hero 3★ yang masih bisa dikenali karena versi lama tidak mencatat total pull. Gear lama mengikuti class pemilik, dengan resep Tank untuk item tanpa class dan tanpa pemilik. Epic lama menjadi Skyward dan Unique menjadi Epic Ashen. v5 → v6 menggabungkan salinan ke ID paling awal, mempertahankan level dan EXP terbaik serta nilai tertinggi untuk skill, Ascension dan Resonance. Salinan tambahan dan investasi R sisanya dikreditkan sebagai fragment. Level, gold dan tomes dari dua salinan tidak dijumlahkan. Avatar dan ketiga preset dipetakan ulang. Gear masuk ke slot kosong atau kembali ke tas jika bentrok. Stok Vitality, Focus dan Fury lama dikonversi 1:1 menjadi Less, Half dan Full. Save lama tidak direset ke starter.

**Aset baru.** Ilustrasi latar dan atlas ikon dibuat dengan ImageGen bawaan. Animasi memakai Canvas dan CSS. Kartu, motion dan actions hero tetap menggunakan aset proyek. Ringkasan prompt untuk reproduksi aset berikut.

- `assets/summon.webp` — Panoramic original fantasy RPG summoning sky, silver spire above a sea of moonlit clouds, violet nebula, distant floating islands, dark open sky for the comet trails, no UI or lettering.
- `assets/loot/{skyward,moonfrost,ashen}/0.webp` hingga `17.webp` — Fantasy RPG inventory icons, strict 6 × 3 grid of isolated main hands, off hands, armor and relics, transparent background, clean readable silhouettes. Skyward uses white enamel, gold wings and sapphire. Moonfrost uses silver, indigo and ice crystals. Ashen uses molten obsidian and dragon motifs. Tiap tema memakai 18 ikon WebP terpisah.

## Animasi 1★–4★, audio dan kompatibilitas gear · 17 Desember 2026

Pengguna meminta animasi Skill dan Ultimate yang makin kaya sesuai rarity, SFX yang lebih jelas, BGM Home, musik sesuai tema lantai, tambahan musik untuk boss dan equipment yang dapat dipakai oleh beberapa class. Animasi 4★ menambahkan efek khusus sesuai elemen.

### Cara membandingkan efek

Buka **Heroes → pilih hero → ketuk kartu → Skill / Ultimate**. Gunakan Replay untuk mengulang. Hero terkunci juga dapat dicoba. Preview memakai simulasi terpisah dengan hero level 1 dan target latihan, tanpa mengubah party, inventaris, cooldown atau progres akun.

| Rarity asal | Animasi dan suara |
| --- | --- |
| 1★ | Gerakan senjata ringkas, percikan kecil, nama ultimate di atas hero dan suara dasar sesuai class. |
| 2★ | Tambahan jejak serangan, benturan berlapis, sapuan suara dan banner portrait ukuran sedang. |
| 3★ | Banner tiga bintang, efek arena sesuai class, cahaya dan suara berlapis dengan aksen nada saat ultimate. |
| 4★ | Banner empat bintang, efek Light, Gravity, Water atau Lightning, penanda area dan suara khas ultimate. |

Alden memicu pusaran tebasan merah, Lyra hujan panah, Kael dinding perisai, Selene gerhana, Aria lingkar cahaya pelindung dan Ren bilah yang mengerucut ke sasaran. Kekuatan visual mengikuti `originStar` milik pengguna skill, termasuk saat menerima heal dari hero lain. Simulasi damage dan biaya skill tetap sama. Kecepatan presentasi sesaat mengikuti tier. Preferensi reduced motion pada perangkat mengurangi efek gerak dan meniadakan guncangan serta perlambatan sinematik.

[Contoh Eclipse](docs/eclipse.jpg) · [Pengaturan audio](docs/mixer.jpg) · [Dengarkan cuplikan BGM dan SFX](docs/soundtrack-preview.wav)

### Audio offline

Musik dan SFX orisinal disintesis dengan Web Audio API. Musik Home mulai setelah interaksi pertama di halaman karena batasan autoplay browser. Atur Music dan Effects secara terpisah di **Settings** atau **Pause**. Volume awal musik 54% dan efek 72%. Preferensi disimpan lokal. Jika sound dimatikan di versi sebelumnya, kedua kanal awalnya mati. Musik meredup saat pause atau hasil battle dan berhenti sementara saat tab tersembunyi. Kecepatan 2× tidak mengubah tempo musik.

| Lokasi | Tema utama | Variasi boss dari Crownfall |
| --- | --- | --- |
| Home, City dan menu sebelum battle | Above the Clouds | — |
| Skyward Citadel, 1–10 | Banners in the Wind | Black Crown, aksen harpa |
| Moonfrost Sanctum, 11–20 | The Glass Cathedral | Frozen Throne, aksen lonceng |
| Ashen Caldera, 21–30 | March of Embers | Crown of Cinders, aksen horn |

Cuplikan WAV berdurasi 49 detik. Urutannya Home, lantai 1, 10, 11, 20, 21, 30 masing-masing 6 detik, lalu ultimate enam class dan parry. Cuplikan ini untuk dokumentasi. Game menyusun musik langsung saat dimainkan. SFX juga mencakup tap, summon, upgrade, forge, dodge, skill, heal, serangan kritis, serangan boss, kemenangan dan kekalahan.

### Aturan equipment

| Peralatan | Class yang bisa memakai |
| --- | --- |
| Bastion Sentinel sword | Tank, Warrior, Assassin |
| Astral Star wand, Grimoire | Mage, Support |
| Dawn Scepter, Sacred orb | Mage, Support |
| Senjata lain | Hanya class asal resep |
| Armor, Necklace dan Ring | Semua class |
| Gear lama tanpa class | Mengikuti class pemilik saat migrasi atau resep Tank bila tidak dipakai |

Pilih class calon pemakai di [Blacksmith](docs/shared.jpg) untuk melihat seluruh resep yang cocok. Contoh Warrior bisa membuat Lion Battle axe atau Bastion Sentinel sword di Main Hand. Gear yang dibagikan mempertahankan stat dan bonus resep asal, misalnya pedang Bastion tetap memberi Physical DEF pada Assassin. Filter Gear, label, pemilihan penerima, drag and drop dan validasi transaksi memakai aturan yang sama. Saat menyeret, sasaran yang tidak sesuai diredupkan. Item yang ditolak tetap pada pemilik semula. Ikon, outfit dan battle sprite hero tetap independen dari gear.

Aturan baru berada di [economy.js](src/economy.js) melalui `sharedGear`, `gearClasses` dan `recipesFor`. Kunci resep senjata memakai kombinasi role dan slot. Pengaturan visual dan musik ada di [abilities-fx.js](src/abilities-fx.js), [battle-fx.js](src/battle-fx.js), [music.js](src/music.js) dan [audio.js](src/audio.js). Tier 5★ belum aktif.

## 03 · Tower Content

Tower berisi 70 lantai. Gunakan **Enter Tower → Floors** untuk memilih ulang lantai terbuka. Layar persiapan menampilkan tujuan, musuh, hadiah aktual, EXP dan potion. Setelah lantai 70 peta tetap dapat dimainkan ulang.

| Lantai | Tema | Miniboss Survival | Boss | Pengawal |
| --- | --- | --- | --- | --- |
| 1–10 | Greenveil Woods | Goblin Hexer | Grimjaw, The Goblin Lord | 2 Goblin Raider |
| 11–20 | Redrock Pass | High Priest | Kragor, The Orc Warchief | 2 Orc Grunt, Orc Archer, Orc Priest |
| 21–30 | Fanghollow Cave | Broodmother | Vesperfang, The Cave Serpent | 2 Cave Viper, Crystal Bear, Silkspitter, 2 Gloom Bat |
| 31–40 | Moonfrost Sanctum | Snow Priest | Winter Regent | 2 Frostguard, Glacier Guard, Rimecaller, Frostfang, Snow Priest |
| 41–50 | Ashen Caldera | Pyre Seer | Ember Sovereign | Basalt Hulk, 2 Cinder Imp, 2 Ash Prowler, 2 Pyre Seer |
| 51–60 | Skyward Citadel | Lich | Dread Knight | Citadel Tank, 2 Spire Sentry, 2 Sky Griffin, Bone Archer, Lich |

Ada 42 varian musuh termasuk enam boss dan satu summon. Peta menandai grade tertinggi tiap lantai. Bingkai HP memakai perak untuk Normal, biru muda ◆ untuk Elite, ungu ◆◆ untuk Miniboss dan emas ◆◆◆ untuk Boss. [Formasi](docs/combat.md#aturan-formasi-lantai-boss) menempatkan boss melee di tengah dan Winter Regent di belakang. Preview memakai titik awal simulasi.

Sepuluh tujuan tetap tersedia. Survival muncul di tengah tiap babak dengan satu Miniboss di gelombang awal. Selain Boss Battle dan Elimination ada Hunt, Elite Hunt, Retrieval, Defense tanpa korban, Silence untuk membunuh healer, Sealed tanpa ultimate dan Blitz berbatas waktu.

### Tabel reward dan farming

Satu babak berisi 10 lantai. Dalam tabel ini `c` bernilai 0 hingga 5 sesuai urutan babak. Hadiah yang berlaku bersamaan dijumlahkan.

| Sumber | Pertama kali menang | Pengulangan |
| --- | --- | --- |
| Semua lantai | 1,4× gold dasar dan Diamond sesuai tabel babak | Gold dasar `185 + 38 × lantai` dengan bonus 10% per level Airship Dock |
| Material umum | Ore dan stone masing-masing 2+c, tambahan 1 ore untuk tantangan, herbs 1+c, tomes 1+c | Sama, tomes hanya di kelipatan 3 |
| Kelipatan 3 | Gear inti Rare, Epic bila boss. Senjata mengikuti class hero pertama | Tidak mengulang gear inti, aksesori tetap diundi |
| Kelipatan 5 | 3+c Star shards | Diamond sesuai babak untuk lima replay berhadiah pertama per hari dan 3+c Star shards |
| Kelipatan 10 | 2 material boss, 1 gear Epic dan tier Daily baru hingga lantai 30 | 1 material boss |
| Daily | 20 stamina per percobaan, EXP sesuai tier | Quarry, Treasury atau Library bisa diulang selama stamina cukup |

Tower bebas stamina. Tier Daily 1, 2, 3, 4 tersedia sejak awal dan sesudah menyelesaikan lantai 10, 20, 30. Stamina pulih 20 poin setiap 6 menit hingga 240. Hadiah quest setiap kelipatan 10 sampai lantai 60 bisa diklaim sekali.

[Grimjaw](docs/tower-10.jpg) · [Kragor](docs/tower-20.jpg) · [Vesperfang](docs/tower-30.jpg) · [Winter Regent](docs/tower-40.jpg) · [Ember Sovereign](docs/tower-50.jpg) · [Dread Knight](docs/tower-60.jpg)

Arena boss mengikuti identitas boss di `src/tower.js`. Latar khusus tampil saat persiapan dan pertarungan. Debu emas, salju dan bara mengikuti waktu simulasi dan dinonaktifkan saat Reduce Motion aktif. [Sumber dan prompt arena](docs/art.md#arena-khusus-boss). Tes pemilihan arena lulus, termasuk pengecekan latar Daily. Tampilan Chrome diperiksa di desktop dan ponsel.

## 04 · Progression and Economy

Pengguna meminta progres berbasis farming, gacha, gear khusus class bergambar dan berdeskripsi, crafting di Blacksmith dan Alchemy Workshop, pembangunan Floating City, drag and drop, serta upgrade hero dengan efek dan informasi lebih jelas. Angka berikut merupakan pilihan awal implementasi untuk diuji.

- **Hero awal.** Profil baru mendapat 2 hero 1★ sebagai starter, yaitu **Dain** (Warrior) dan **Fenna** (Archer), dengan formasi awal keduanya. Alden, Lyra, Kael, Selene, Aria dan Ren semuanya 3★ permanen dan tersedia melalui Summon. Kartu yang belum dimiliki bisa ditinjau di Heroes.
- **Summon.** Profil baru mulai dengan 0 gems. Biaya 100 per tarikan, pilihan ×1 atau ×10. Peluang dasar 1★ 68,8%, 2★ 25%, 3★ 5%, 4★ 1%, 5★ 0,2%. Dalam pool 4★, hero terakhir dari Summon 4★ berbobot 85 dan yang lain 100. Pengurangan tidak menumpuk. Bobot berpindah setiap kali mendapat hero 4★ berbeda, termasuk di tengah ×10 atau tiket. Save lama memakai bobot setara sampai mendapat 4★ pertama setelah pembaruan. Peluang rarity tetap sama. Setiap tarikan ke-10, 20, 30 dan seterusnya memberi minimal 3★ dengan peluang 4★ mengikuti progres pity. Mendapat hero langka lebih awal tidak mereset siklus 10 pull. Save lama melanjutkan garansi yang belum selesai atau memulai siklus baru. Tidak ada transaksi uang asli.
- **Heroes.** Detail menunjukkan biaya dan hasil berikutnya, termasuk level, skill, cap, pertumbuhan dan jumlah fragment yang bisa digunakan. Efek cahaya dan suara menandai keberhasilan. Level bertambah melalui Hero Fusion atau EXP dari kemenangan di Challenge Floor dan Daily. Hero Lodge memberi tambahan 5% EXP pertempuran per level bangunan. Dari level skill n, kalikan n + floor((n−1)² / 4) dengan 0,90 untuk Active, 1,20 untuk Ultimate dan 0,65 untuk Passive, lalu bulatkan ke atas dan tambah 1. Total sampai Lv.15 masing-masing 297, 390 dan 220 tomes (907 per hero). Dua upgrade pertama bebas syarat level. Setelah itu, level hero minimal ceil((n−2) × cap A5 / 12). Upgrade lama tetap berlaku. Damage dan healing skill bertambah 10% dari nilai dasar per level, durasi ultimate Tank bertambah 0,3 detik. Pengali dasar 1★ / 2★ / 3★ / 4★ / 5★ sebesar 100% / 115% / 132% / 152% / 175%, dengan growth per level 8,2% / 8,7% / 9,2% / 9,7% / 10,2% di A0.
- **Formation.** Seret hero dari cadangan ke posisi tujuan atau tukar dua slot. Bisa juga ketuk posisi lalu pilih hero. Tiga preset tetap tersimpan.
- **Inventory** menampilkan wallet, material dan potion beserta gambar, kegunaan dan sumber. **Gear** menggantikan Forge di menu utama. Filter class lalu seret item ke portrait. Di **Heroes → Equipment**, seret gear yang cocok ke slotnya atau ketuk item untuk membandingkan, memasang atau memindahkannya. Gear yang diganti kembali ke Gear. Senjata dan off hand memakai ikon per class. Armor dan aksesori memakai ikon universal per slot dan region.
- **City → Blacksmith → Craft gear.** Tersedia 42 kombinasi class dan slot. Normal, Rare dan Epic memerlukan Blacksmith level 1, 2 dan 3. Level 4 memberi diskon gold 10%. Set Unique Ice Dragon hanya tersedia dari Invasion. Pilih Epic untuk melihat enam set babak dengan 42 kombinasi per set.
- **Floating City → Vacant land.** Pilih lahan, pratinjau bangunan lalu tekan Build. Profil baru punya Town Hall dan Blacksmith. Naikkan Town Hall untuk membuka fasilitas lain. Masing-masing dari sembilan bangunan punya empat level. Pilih bangunan untuk melihat manfaat dan kebutuhan konstruksi.
- **Alchemy Workshop.** Buat Less, Half atau Full Health Potion. Pilih jenis dan batas HP pada briefing. Biaya dan mekanik ada di bagian Fatigue dan auto potion.

[Blacksmith](docs/blacksmith.jpg) · [Kota lengkap](docs/fullCity.jpg) · [Prompt dan lokasi aset baru](docs/tower-art.md)

## Konteks untuk ChatGPT Web · Character System v0.4

**Keputusan pengguna, 17 Desember 2026.** Pertahankan keenam hero original. Gelombang pertama mencakup 11 pendatang 1★. Permintaan sebelumnya menambahkan seluruh set kartu, motion dan actions yang disediakan di folder 1star dan 2star. Kartu berikutnya memakai kamera setinggi mata, posisi tengah. Simpan permintaan, keputusan, usulan pengembang, hasil uji, dan pekerjaan tertunda di README ini pada setiap sesi agar konteks mudah dipindah ke ChatGPT Web.

**Target produk.** RPG fantasi PvE single-player berbasis browser, akun dan cloud save, party maksimal lima hero, auto battle real-time dengan skill manual, animasi chibi anime 2D tampak samping. Hero dipanggil dari beragam dunia. Gunakan budaya fantasi dengan pengaruh linguistik beragam tanpa menyamakan asal hero dengan negara nyata. Gacha lokal sudah tersedia sesuai permintaan fase 04. Monetisasi belum diterapkan.

**Status implementasi.** 29 definisi aktif, terdiri dari 6 original, 11 Common Folk, 8 Mercenaries dan 4 Elite. Keenam original adalah 3★ yang dapat diperoleh dari Summon sejak awal, termasuk Ren. Distribusi target awal 36 pendatang di bawah belum menghitung tambahan Lumien, Arthur, Savyn dan Alsar. Selene 3★ kelak harus punya ID berbeda dari `original-selene`.

**Status playtest.** Hadiah gratis seluruh Common Folk dan Mercenaries serta latihan duplikat Brann dari versi lama telah digantikan oleh Summon. Akun server dan cloud sync masih direncanakan.

### Integrasi aset 1★ dan 2★ · 17 Desember 2026

- Buka **Heroes** lalu pilih **1★ Common Folk** atau **2★ Mercenaries**. Klik hero dan klik kartu besarnya untuk membuka **Card**, **Run**, **Attack**, dan **Actions**. Di **Formation**, pilih satu slot dan klik portrait untuk membawa hero ke arena.
- Sumber pengguna terdiri dari 19 kartu PNG dan 38 lembar JPG. File bernama Dunfell dipakai untuk Brann, sang penjaga gerbang dari Dunfell. Seluruh file sumber tetap utuh. Kartu dipakai di profil, avatar, formasi, HUD dan banner ultimate. Sprite battle setiap pendatang diambil dari dua lembar miliknya sendiri. Enam karakter original tetap memakai atlas sebelumnya.
- Mercenaries yang tersedia adalah Garrick dan Sella (Tank), Rovan dan Marek (Warrior), Silas dan Veyra (Assassin), Briska dan Tarek (Archer). **Rowan · The Trail Scout** belum disertakan karena ketiga file sumbernya belum ditemukan. Jangan salah memasangkan aset Rovan dan Rowan.
- Stat, dunia asal, nama skill, dan efek untuk 2★ adalah rancangan awal berdasarkan brief. Contoh mekanik meliputi pengurangan DEF oleh Marek, racun Veyra, eksekusi Silas, tembakan tunggal Briska dan bonus damage Tarek terhadap Stone Golem serta boss.
- Jalankan `node tools/pack-heroes.cjs` dengan Sharp untuk mengemas ulang aset individual. [Panduan pengemasan](docs/art.md) memuat ukuran, susunan dan penamaan file. Game dapat dijalankan langsung dari `index.html` tanpa menjalankan pengemas.

![Mercenaries](docs/mercenaries.jpg)

[Koleksi 1★](docs/common-folk.jpg) · [Contoh battle 1★ dan 2★](docs/mixed-party.jpg)

### Prompt gambar dan animasi 1★ · 17 Desember 2026

Pengguna meminta template untuk membuat karakter 1★ dengan ilustrasi kartu terpisah. Template ini dibuat sebelum pengguna memasok aset final. Pembuatan gambar bisa diminta di percakapan ini atau lewat ChatGPT Web. Halaman prompt bekerja offline dan tidak mengirim data ke mana pun.

- Buka [pilihan prompt Common Folk](docs/hero-prompts.html) di browser dari folder proyek. Pilih hero, lalu tekan **Salin prompt** untuk satu gambar atau **Unduh 5 prompt** untuk mendapatkan Markdown per hero. Contoh tersedia di [brann-prompts.md](docs/brann-prompts.md).
- Mulai dari Brann. Buat `card.png` sebagai ilustrasi HD terpisah, kamera tengah sejajar mata. Pilih satu hasil sebagai acuan wajah dan pakaian untuk `idle.png`. Gunakan ulang model chibi tersebut saat membuat `run.png`, `attack.png`, dan `actions.png`. Kerjakan satu gambar per permintaan. Pertahankan desain setelah disetujui.
- Lima prompt per hero menghasilkan arahan untuk satu kartu, satu model chibi, enam frame lari, enam frame serang dan empat pose reaksi. Lembar sprite adalah kumpulan gambar diam yang nantinya dimainkan oleh Canvas. Ukuran, detail alat kerja, pose dan latar dalam prompt merupakan usulan visual awal. [Panduan aset](docs/art.md) menjelaskan urutan frame dan pengemasan sebelum integrasi.
- [hero-prompts.js](docs/hero-prompts.js) memadukan identitas dari [roster.js](src/roster.js) dengan arahan artistik. Saat menambah hero 1★, lengkapi juga entri `direction` miliknya. Untuk penggunaan offline, sertakan kedua file JS, [panduan gaya](docs/character-style.md), dan folder `docs/character-style/` dengan struktur yang sama. Format sumber aktual berbeda dari template awal, lihat panduan pengemasan di atas.

### Cara mencoba gelombang pertama

1. Buka **Heroes → 1★ Common Folk**. Pilih hero untuk melihat level, EXP, A/R, biaya, skill, passive dan **All attributes**. Klik kartu untuk melihat ilustrasi dan animasi. Filter **Originals** menampilkan enam hero awal.
2. Pilih **Formation**, klik satu slot lalu klik hero. Untuk mencoba Backline Hunter, bawa Nera ke lantai yang memiliki Bone Archer. Untuk melihat pemulihan Oren atau perlindungan Mara, gunakan skill saat party sudah terluka.
3. Setelah mendapat Brann kembali, pilih **Heroes → Brann → Resonance → Use 1 fragment**. Brann tetap 1★ dan mendapat R1.
4. **Ascend** memakai gold dan Star shards. A1 menaikkan cap Brann dari 20 ke 25. Contoh akhir **Brann 1★ A4 R2** berarti cap 40 dengan bonus Resonance 2%.

### 11 hero 1★ yang aktif

| Hero | Class | Dunia | Skill / Ultimate | Ciri gameplay |
| --- | --- | --- | --- | --- |
| Brann · The Village Gatekeeper | Tank | Dunfell | Gate Brace / Last Barricade | Block, taunt, barrier 14% HP |
| Mara · The River Keeper | Tank | Vesna Reach | River Bend / Breakwater | Mencegat hit ke rekan terlemah selama 3 detik |
| Oren · The Caravan Porter | Tank | Qasrin | Shoulder In / Unbroken Load | Menahan damage, pulih 13% HP |
| Tilda · The Shepherd's Ward | Tank | Skeld | Wolf Call / Fold of Wool | Taunt, evasion, melindungi rekan terlemah |
| Dain · The Woodcutter | Warrior | Dunfell | Heartwood Chop / Timberfall | Burst melee satu target untuk kedua skill |
| Kessa · The Millhand | Warrior | Oru Vale | Stone Knock / Grinding Wheel | Pukulan berat dengan stagger |
| Pell · The Dockhand | Warrior | Ilyros | Hook and Haul / Riptide | Tiga hit, tarik musuh non-boss |
| Yara · The Orchard Fencer | Warrior | Nehra | Bough Parry / Petal Reversal | Counter 6 detik, percepat parry |
| Nera · The Alley Runner | Assassin | Ilyros | Blind Turn / Backstreet Fang | Backstab, critical, evasion |
| Lio · The Orchard Watcher | Archer | Nehra | Ribbon Shot / True Aim | Target bertanda menerima 10% damage tambahan selama 5 detik |
| Fenna · The Hill Lookout | Archer | Skeld | Long Draw / Horizon Bolt | Charged shot dan accuracy |

Deskripsi fisik lengkap, kepribadian, dan lore untuk tiap hero ada di [roster.js](src/roster.js). Untuk membahas artwork di ChatGPT Web, sertakan file itu bersama README. Common Folk memakai pakaian warga sehari-hari, tanpa zirah, senjata sederhana atau improvisasi, sikap belum berpengalaman. Kartu dan preview menggunakan proporsi anime biasa. Kamera default baru **eye-level, centered**, bisa ditentukan per hero melalui `visualReferences`. CSS mengatur posisi crop. Gambar lama tetap memiliki perspektif aslinya. Tampilan akhir mengikuti aset yang diberikan pengguna meskipun detailnya bisa berbeda dari brief. Jangan menghasilkan artwork hero otomatis.

### Aturan progres dan balance yang diterapkan

- `originStar` permanen pada definisi yang dibekukan. Tidak ada field bintang di instance atau fitur Star Evolution. A0–A6 dan R0–R5 terpisah. A6 terbuka setelah F65.
- Biaya ke level berikutnya dalam EXP = `100 + 20 × (level − 1)`. Kemenangan Tower termasuk replay memberi `30 + 5 × lantai`, Daily memberi `60 × tier` untuk tiap hero dalam formasi yang belum mencapai cap. Cadangan tidak menerima EXP. Sisa EXP dibawa ke level berikutnya sampai cap, lalu dibuang. Hero Lodge menambah bonus EXP sebelum pembulatan. Adventurer tetap mendapat 25 XP terpisah per kemenangan.
- Ascension dapat dilakukan sebelum cap. Untuk rank tujuan r, biaya `250 × r × (r+1) × originStar` gold dan `2 × originStar + r × (r−1) / 2` shards. Tiap rank menambah 4% pada pertumbuhan per level. Tambahkan sumber daya lain lewat `progression.ascensionCost`. Tidak ada unlock passive tambahan pada milestone untuk tahap ini.
- **Heroes → Hero Fusion.** Pilih satu atau beberapa bintang fragment. Auto Select menargetkan satu kenaikan level per klik dari preview terakhir, mulai dari bintang terendah. Fragment 3★ dan 4★ terkunci untuk Fusion secara default. Lock tersimpan per hero. Consume menerapkan preview tanpa biaya Gold. Saat mencapai cap, sisa EXP fragment terakhir hilang sesuai peringatan.
- EXP per fragment dihitung ulang setelah naik level, dibulatkan ke bilangan bulat terdekat. Untuk target 1★ / 2★ / 3★ / 4★, fragment 1★ memberi 10% / 8% / 6% / 5% dari kebutuhan EXP level tersebut. Fragment 2★, 3★ dan 4★ masing-masing memberi 2×, 5× dan 10× persentase itu.
- Resonance membutuhkan total tujuh fragment dengan heroDefinitionId yang sama (1/1/1/2/2). Setiap rank menambah 1,5% hingga R5 sebesar 7,5% pada atribut inti sebelum gear dan bonus kota. Level hero, A dan bintang tidak ikut naik. R1 memberi Passive +1 Lv., R3 Active +1 Lv., R4 Ultimate +1 Lv. Bonus gratis ini terpisah dari latihan (maksimal Lv.15, efektif Lv.16). Hanya hero 4★ dan 5★ mendapat Resonance Awakening di R5.
- STR berkontribusi ke Physical ATK/DEF. INT berkontribusi ke Magic ATK/DEF, Max MP dan Healing Power. Setiap hasil = basis + atribut × koefisien class. `classScaling` mengatur koefisien. HP, kecepatan serang, regen, crit, akurasi, evasion, healing bonus, shield strength, cooldown reduction dan threat memiliki basis serta growth sendiri. Power pada UI tetap estimasi lama.
- Skill fisik, magic, heal dan shield merujuk statistik sesuai jenis. Ketiga skill naik terpisah dengan tomes sampai level 15. Assassin memakai `classAI` untuk prioritas Support/Healer → Mage → Archer → lainnya, dengan jalur flank. Taunt, bodyguard, intercept, zona proteksi serta aturan boss dapat mengubah sasaran. Prioritas ini mencakup Snow Priest, Rimecaller, Pyre Seer dan Bone Archer. Ultimate Ren tetap mengincar HP terendah.
- Delapan slot v8 mencakup Main Hand, Off Hand, Helmet, Chest Armor, Leg Armor, Boots, Necklace dan Ring. Gear memengaruhi stat, kalkulasi dan panel item. Ilustrasi, kostum, dan sprite konsisten setelah gear diganti.

| Rarity | A0 | A1 | A2 | A3 | A4 | A5 | A6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1★ | 20 | 25 | 30 | 35 | 40 | 45 | 50 |
| 2★ | 25 | 30 | 35 | 40 | 45 | 50 | 55 |
| 3★ | 30 | 35 | 40 | 45 | 50 | 55 | 60 |
| 4★ | 35 | 40 | 45 | 50 | 55 | 60 | 65 |
| 5★ | 40 | 45 | 50 | 55 | 60 | 65 | 70 |

### Target desain untuk gelombang berikutnya

| Rarity | Tank | Warrior | Assassin | Archer | Mage | Support | Jumlah | Visual |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1★ | 4 | 4 | 1 | 2 | 0 | 0 | 11 | Common Folk, warga biasa |
| 2★ | 2 | 2 | 2 | 3 | 0 | 0 | 9 | Mercenary, kulit dan senjata praktis |
| 3★ | 1 | 1 | 1 | 1 | 2 | 2 | 8 | Veteran, zirah diperkuat dan senjata khusus |
| 4★ | 1 | 1 | 1 | 1 | 1 | 1 | 6 | Elite, ornamen dan aksesori unik |
| 5★ | 0 | 0 | 0 | 0 | 1 | 1 | 2 | Legend, siluet unik, efek magis dan relik |
| Total | 8 | 8 | 5 | 7 | 4 | 4 | 36 | Di luar 6 original |

Hanya ada satu Assassin 1★ di roster pendatang. Mage dan Support mulai 3★. Hanya Vaeloria dan Elyndra yang 5★ di roster pendatang. Investasi tinggi harus membuat Common Folk tetap layak dimainkan. Hero langka tetap unggul lewat growth, kompleksitas skill dan utilitas. Perlu uji balance lebih lanjut saat gelombang berikutnya tersedia.

<details>
<summary>Brief 11 hero aktif untuk pembuatan aset manual</summary>

| Hero | Class | Arahan visual | Gameplay |
| --- | --- | --- | --- |
| Brann · The Village Gatekeeper | Tank | Young, short, stocky man. Messy ash-brown hair, brown eyes, soft square face. Beige linen tunic, rope belt, wooden shield. | Block, self-shield and taunt |
| Mara · The River Keeper | Tank | Young woman with dark auburn braided hair, brown eyes, round freckled face and sturdy arms. Blue-gray river work clothes. | Intercept and damage reduction |
| Oren · The Caravan Porter | Tank | Large, heavyset man with short black curls, warm brown eyes, broad friendly face and sun-darkened skin. Simple ochre tunic and cargo straps. | Damage absorption and self-sustain |
| Tilda · The Shepherd's Ward | Tank | Young woman with wheat-blonde shoulder-length hair, gray-green eyes, gentle square face and sturdy legs. Rustic green clothes and wool shawl. | Taunt, evasion and ally protection |
| Dain · The Woodcutter | Warrior | Muscular young man with messy copper-brown hair, short stubble and strong jaw. Rough sleeveless work shirt. | Single-target melee burst |
| Kessa · The Millhand | Warrior | Dark-skinned woman with braided black hair, prominent cheekbones and a compact athletic build. Rolled sleeves and work apron. | Stagger and heavy damage |
| Pell · The Dockhand | Warrior | Wiry man with wavy black hair, tanned skin, long face and mischievous expression. Patched blue dockworker shirt. | Multi-hit and pull |
| Yara · The Orchard Fencer | Warrior | Slim athletic woman with tied-back black wavy hair, amber eyes and oval face. Cream tunic and cloth hand wraps. | Counterattack and parry enhancement |
| Nera · The Alley Runner | Assassin | Petite woman with short uneven black hair, sharp amber eyes and a narrow face. Worn dark street clothes, one small dagger. | Critical hits, evasion and backstab |
| Lio · The Orchard Watcher | Archer | Lanky young man with light-brown hair, green eyes and freckles. Simple green tunic and handmade bow. | Mark target and precise shot |
| Fenna · The Hill Lookout | Archer | Tall slim woman with pale blonde loose braid, gray-blue eyes and long face. Gray wool clothes and old hunting bow. | Charged shot and accuracy |

</details>

<details>
<summary>Brief 2★–5★. Delapan sudah aktif, Rowan dan 16 hero 3★–5★ masih menunggu</summary>

#### Mercenary · 2★ (8 dari 9 aktif)

| Hero | Class | Arahan visual | Gameplay |
| --- | --- | --- | --- |
| Garrick · The Roadwarden | Tank | Broad-shouldered man with short dark chestnut hair, beard, weathered square face and small cheek scar. Leather armor and shield. | Taunt and shield block |
| Sella · The Caravan Bulwark | Tank | Athletic woman with auburn ponytail, hazel eyes and firm jaw. Layered leather coat, mace and buckler. | Ally protection and defensive stance |
| Rovan · The Road Mercenary | Warrior | Athletic man with tied-back shoulder-length black hair, gray eyes, angular face and stubble. Brown leather armor and longsword. | Combo and physical damage |
| Marek · The Axe for Hire | Warrior | Large muscular man with sandy hair and shaved sides, eyebrow scar and rugged face. Reinforced leather armor and battle axe. | Cleave and armor break |
| Silas · The Bounty Runner | Assassin | Lean man with slick black hair, pale olive skin and narrow sharp eyes. Dark hooded leather armor and dual daggers. | Mark and execute |
| Veyra · The Night Courier | Assassin | Lithe woman with high-tied dark plum hair, amber eyes and sharp cheekbones. Burgundy light leather armor. | Poison, evasion and damage over time |
| Rowan · The Trail Scout | Archer | Athletic man with chestnut curls, green eyes and weathered face. Forest-green leather armor and longbow. | Mark target and focus fire |
| Briska · The Crossbow Hand | Archer | Slim woman with short silver-blonde hair, pale freckles and angular face. Leather bracers and crossbow. | Armor penetration and single-target burst |
| Tarek · The Beast Hunter | Archer | Lean muscular man with tightly curled black hair, amber eyes and warm brown skin. Sand-colored leather armor and composite bow. | Traps and bonus elite damage |

#### Veteran · 3★

| Hero | Class | Arahan visual | Gameplay |
| --- | --- | --- | --- |
| Aldric · The Ironwall Veteran | Tank | Middle-aged muscular man, salt-and-pepper hair, short beard, deep-set gray eyes, broad face, reinforced steel plate, tower shield. | Intercept, taunt, party defense |
| Kaela · The Veteran Duelist | Warrior | Athletic woman, dark crimson braid, amber eyes, strong jaw, reinforced half-plate, longsword. | Riposte, counterattack |
| Vesper · The Black Veil | Assassin | Tall slender woman, short straight black hair with a silver streak, pale sharp face, narrow eyes, specialized black light armor, twin blades. | Stealth, backline dive, execute |
| Eira · The Falcon Ranger | Archer | Tall elegant elf woman, long silver-blonde braid, pointed ears, pale green eyes, refined face, reinforced forest armor, longbow. | Precision shot, mark, armor penetration |
| Selene · The Arcane Prodigy | Mage | Slender woman, long silver hair, violet eyes, pale oval face, delicate features, blue-white robes, crystal staff. | Single-target magic burst, arcane lance |
| Zahir · The Frost Scholar | Mage | Lean man, dark wavy hair, bronze skin, icy blue eyes, sharp intelligent face, midnight-blue frost robes, magical staff. | AoE, slow, freeze, crowd control |
| Elowen · The Shrine Keeper | Support | Medium build woman, honey-blonde crown braid, green eyes, gentle heart-shaped face, white-green shrine robes, sacred staff. | Heal over time, single-target heal, cleanse |
| Amara · The Field Chirurgeon | Support | Athletic dark-skinned woman, tied black curls, warm brown eyes, strong friendly face, cream-ochre medic robes, medical satchel. | Emergency heal, shield, recovery |

#### Elite · 4★

| Hero | Class | Arahan visual | Gameplay |
| --- | --- | --- | --- |
| Isolde · The Royal Bastion | Tank | Tall muscular woman, long platinum-blonde hair, blue eyes, composed aristocratic face, ornate silver-white royal armor, tower shield. | Damage redirect, party shield, taunt |
| Darius · The Grand Champion | Warrior | Powerful athletic man, black hair with silver forelock, dark eyes, sharp cheekbones, gold-trimmed champion armor, greatsword. | Combo, armor break, heavy burst |
| Nyxara · The Veiled Fang | Assassin | Tall lithe woman, long midnight-blue hair, violet eyes, pale face, high cheekbones, black-violet fitted armor, curved twin blades. | Execute, critical burst, cooldown reset |
| Kiyori · The Jade Huntress | Archer | Athletic woman, glossy black high ponytail, jade ornament, dark almond eyes, oval face, jade-silver light armor, magical longbow. | Piercing line, critical mark, focus fire |
| Maelis · The Storm Arcanist | Mage | Slender woman, wavy copper-red hair, amber eyes, angular face, navy-silver arcane robes, lightning ornaments. | Chain lightning, AoE burst, shock |
| Samira · The High Priestess | Support | Tall elegant woman, dark wavy hair, golden eyes, warm olive skin, serene oval face, ivory-gold sacred vestments, halo relic, holy scepter. | Party heal, cleanse, damage reduction |

#### Legend · 5★

| Hero | Class | Arahan visual | Gameplay |
| --- | --- | --- | --- |
| Vaeloria · The First Star | Mage | Ethereal tall woman, extremely long floating silver-white hair, luminous violet eyes, pale elegant face, celestial robes, floating arcane rings, star crystals. | Astral burst, cosmic AoE, arcane singularity |
| Elyndra · The Last Dawn | Support | Graceful tall woman, long pearl-white hair with golden strands, luminous turquoise-gold eyes, serene face, flowing white-gold divine robes, celestial halo, sacred orb. | Divine restoration, sacred sanctuary, fatal damage prevention |

</details>

### Arsitektur karakter dan save

- [originals.js](src/originals.js) menyimpan urutan 6 hero awal. [roster.js](src/roster.js) berisi pendatang. [characters.js](src/characters.js) membuat definisi statis, aturan class, profil stat, skill dan progres. [heroes-ui.js](src/heroes-ui.js) menampilkan koleksi, profil, preview dan Fusion.
- HeroDefinition berisi ID teks stabil, nama, gelar, class, originStar, originWorld, lore, personality, appearanceDescription, visualReferences, baseAttributes, growthAttributes, statCoefficients, skillReferences, passiveReference, assetReferences. HeroInstance disimpan di `p.heroes[instanceId]` dengan instanceId numerik, heroDefinitionId, level, experience, ascensionRank, resonanceRank, skillLevels, equipmentIds, createdAt, fatigue dan restUntil. Fragment disimpan di p.fragments berdasarkan heroDefinitionId. Kolom sprite terpisah dari ID.
- Snapshot **v7** mempertahankan key lama `skybound-spire:guest:v1`. Migrasi mengubah kenaikan bintang lama ke rank A, dinaikkan lagi jika dibutuhkan untuk level yang sudah didapat. Kael lama di atas level 45 boleh mempertahankan level sampai batas lamanya. Skill lama disalin ke aktif dan ultimate. ID 0–5 dipertahankan untuk avatar, party dan gear. Tanggal pembuatan hero lama menggunakan waktu migrasi. Migrasi v2 → v3 menambahkan hero 2★ yang belum dimiliki melalui nextInstanceId. Misalnya bila slot 17 sudah dipakai salinan Brann, Garrick memakai ID berikutnya. Migrasi v3 → v4 menambahkan inventaris potion, material baru dan penghitung Summon. Level lama yang melebihi cap baru dipertahankan lewat legacyLevelCap. Progres lantai di atas 30 dibatasi ke 30. Rekor lama dipertahankan di legacyHighestFloor dan dapat dilihat di profil.
- `accountStore(accountId, storage)` mengisolasi snapshot per ID dan memeriksa perubahan save sejak dibaca. Game masih menjalankan profil guest lokal. Integrasi cloud memerlukan autentikasi, transport async, validasi transaksi server dan pemeriksaan revisi atomik. Jangan menimpa save yang versinya belum dikenali.

### Cara menambahkan hero selanjutnya

Sebelum membuat aset, baca [standar gaya karakter](docs/character-style.md) dan periksa satu pose idle di samping [Nerissa V2](docs/character-style/nerissa-v2.png).

1. Tambahkan baris di `summonedRoster` dengan ID unik permanen. Ikuti urutan kolom Brann. Jangan gunakan nama tampilan sebagai referensi di save. Pertahankan urutan original. Pastikan class dan bintang mengikuti tabel target.
2. Isi profil di `heroKits` atau buat tabel tier baru di `characters.js`. Tentukan HP, ATK utama, DEF fisik, interval, passive dan opsi skill. Hubungkan melalui `defineHero`. Tinjau `skillKit`, `classScaling`, `classAI`, warna dan referensi aset. Untuk ilustrasi final, gunakan aset lokal kartu, profil, preview HD dan sprite chibi. Hero pendatang memakai folder `assets/heroes/<id>/` dengan empat WebP dan indeks kolom lokal 0.
3. Berikan instance melalui `grantHero(p, definitionId)`. Bila sudah ada, fungsi mengembalikan hero yang sama. Summon memberi fragment dengan `addFragments`. Profil baru memakai `seed()` dengan Dain dan Fenna. Gunakan `seed(true)` hanya untuk fixture tes.
4. Perbarui tes roster sesuai tahap. Uji profil, formasi, EXP, ascension, Resonance, save lama, reload, skill, ultimate dan preview di Chrome. Perbarui status dan keputusan di README.


## Cara mencoba

1. Buka **Heroes**, pilih Alden lalu klik kartu di halaman detail untuk melihat ilustrasi aslinya. Kartu original memakai proporsi anime biasa.
2. Di **Formation**, pilih dua slot untuk bertukar posisi. Untuk memasukkan hero cadangan, pilih satu slot lalu klik kartu hero di bawah. Ada tiga preset yang tersimpan otomatis. Dua slot depan menerima lebih banyak aggro. Bone Archer mengincar barisan belakang.
3. Pilih **Enter Tower → Start Battle**. Gerakan, target, dan serangan dasar berjalan otomatis. Aktifkan **Auto** di samping kecepatan untuk penggunaan skill dan ultimate. Panel Top DPS di bawahnya merangkum tiga hero teratas.
4. **Skill** memakai MP dan cooldown sesuai class. **Ultimate** siap saat energi 100%. Hanya Tank dan Warrior yang otomatis menangkis serangan ke dirinya. Perisai di portrait menampilkan cooldown dan berlian merah menunjukkan jumlah musuh yang menarget hero tersebut.
5. Bila mendapat Ren dari Summon, coba masukkan dia untuk menyerang musuh paling belakang. Di lantai 4 semua hero harus selamat. Coba taunt Kael dan heal Aria. Di lantai 10, parry membuka armor Dread Knight selama enam detik.
6. Buka **City → Blacksmith → Craft gear** atau gunakan pintasan Blacksmith dari Gear. Gunakan **Dailies** untuk farming dan **City** untuk membangun fasilitas.
7. Geser peta **City** dengan mouse atau jari. Gunakan roda mouse atau tombol − dan + untuk zoom. Pilih bangunan atau gunakan **Find plot**. Tingkatkan Town Hall untuk membuka fasilitas berikutnya.

| Input | Fungsi |
| --- | --- |
| 1–5 | Skill sesuai urutan panel battle |
| Shift + 1–5 | Ultimate |
| Esc | Pause, lihat target musuh dan statistik, atau kembali |
| 1× / 2× | Kecepatan battle |

![Formasi dengan kartu anime](docs/form.jpg)

![Battle dengan sprite chibi](docs/arena.jpg)

[Spesifikasi combat dan angka balancing](docs/combat.md) · [Arsip cuplikan Dread Knight](docs/boss-battle.webp)

[Arsip rencana boss room](docs/rencana-boss-room.md) · [Mekanik dan statistik yang berlaku](docs/tower-60.md) · [Pengawal dan Winter Regent](docs/art.md#pengawal-dan-winter-regent)

![Peta Floating City](docs/cityMain.jpg)

## Cakupan prototipe

- Enam class, 29 hero, level, Ascension A0–A6, Resonance R0–R5, dan skill upgrade. Angka biaya, hadiah, dan keseimbangan masih untuk uji coba.
- Tower berhenti di lantai 60. Seluruh sistem fase 03 dan 04 di atas berjalan lokal. Peta kota memakai posisi fasilitas tetap dan ilustrasi yang sama untuk semua level bangunan. Pembangunan bebas, pulau tambahan, eksplorasi airship dan awakening masih di luar cakupan.
- Progres lokal memakai `localStorage` dengan key `skybound-spire:guest:v1`. Gunakan browser, profil, dan lokasi file yang sama. Memindahkan file atau membersihkan data browser dapat menghilangkan akses ke save. Battle aktif tidak dilanjutkan saat reload. Belum ada akun atau cloud save.

## Struktur

- `src/tower.js` mengatur lantai, monster, hadiah, dan penyelesaian stage. `src/model.js` mengatur dungeon, fasilitas, stat akhir, inventaris dan snapshot berversi.
- `src/economy.js` menyimpan aturan gear, resep, potion, kota, summon dan pergantian slot. `src/workshop.js` merender panel. `src/drag.js` menangani pointer dan `progress.css` mengatur tampilan.
- `src/combat.js` menjalankan simulasi tanpa DOM. `src/battle-ui.js` mengatur HUD dan kontrol. `src/battle-fx.js` mengatur Canvas, suara, efek, dan atlas sprite hero serta musuh dengan pivot tengah bawah.
- `src/app.js` menangani navigasi menu, transaksi, dan perubahan profil. Untuk integrasi cloud, ganti adapter `saveStore` dan alur penyimpanan sinkron dengan layanan per akun yang memeriksa revisi dan memvalidasi transaksi di server.
- `src/city.js` mengatur navigasi peta dan interaksi fasilitas. [Aset dan prompt final](docs/art.md) mencatat sumber ilustrasi. Semua aset game termasuk kartu Alden ada di `assets/`. Gambar sumber dan aset cadangan ada di `example/`. Untuk distribusi offline cukup salin `index.html`, tiga CSS di root, `src/` dan `assets/`.

## Pengujian

Jalankan `node --test tests/game.cjs tests/characters.cjs tests/progression.cjs` dengan Node.js modern. Tes mencakup simulasi 60 lantai, timing parry, targeting, progres, equipment, dungeon, roster, permanensi rarity, migrasi v1, save per akun, Resonance, fatigue, auto potion dan rumus atribut. Jalankan `node tests/browser.cjs` di lingkungan dengan modul Playwright dan Google Chrome untuk memeriksa UI desktop dan mobile serta persistensi save setelah reload. Set variabel lingkungan `SNAPSHOTS` ke folder tujuan jika ingin menyimpan screenshot pengujian.



### Arsip verifikasi sebelum ekspansi · 18 Desember 2026

- 67 tes Node lulus, termasuk batas selisih Power antar bintang dengan dan tanpa gear. Migrasi diuji dengan snapshot v1–v6 simulasi, termasuk penggabungan hero, preset dan gear serta konversi stok potion. Party uji lima original level 25 dan skill level 5 dengan Auto menyelesaikan semua 30 lantai dalam simulasi combat terpisah. Lihat skenario starter di awal README. Semua tes memakai data terisolasi.
- Chrome headless lulus pada 1366×768, 390×844 dan 844×390. Mencakup koleksi, detail, atribut, Resonance Brann dengan fragment uji, blokir Tower dan timer fatigue, Daily saat lelah, navigasi Gear, summon ×10, seret gear dan formasi, penolakan class dan slot salah, potion, pembangunan kota, tampilan boss lantai 20 dan 30, navigasi akhir dengan kemenangan simulasi, formasi Nera, victory Tower dan Daily, reload, preview kartu dan animasi, serta skill dan ultimate 27 hero.
- Pengujian UI tambahan mencakup preview Skill dan Ultimate, volume tersimpan, musik Home dan battle, kontrol Pause dan transfer pedang lintas class. Jalankan `node tests/audio.cjs` dengan Playwright dan Chrome untuk merender dan memeriksa level audio. Set `AUDIO_PREVIEW` ke `docs/soundtrack-preview.wav` bila ingin membuat ulang cuplikan. Ketujuh cuplikan BGM dan rangkaian SFX menghasilkan sinyal tanpa clipping pada volume default.
- Belum ada playtest pada perangkat fisik, uji sinkronisasi dengan server, atau penilaian balance jangka panjang. Screenshot [koleksi](docs/mercenaries.jpg) diambil dari profil uji.

## Arsip sebelum ekspansi · 18 Desember 2026 — Frekuensi ultimate

Pemain merasa ultimate terlalu sering dipakai, terutama oleh Tank dan Support. Pengisian dari basic, hit dan parry dikurangi 40% untuk Tank, 30% untuk Support dan 15% untuk kelas lain sebelum pembulatan per aksi. Tank mendapat pengurangan terbesar karena juga sering menangkis. Biaya tetap 100, efek dan MP tidak berubah. Angka per aksi ada di [aturan combat](docs/combat.md).

Dengan party seed(true) dan Auto di lantai 10, jeda rata-rata antar-ultimate Tank berubah dari 7,5 ke 12,1 detik dan Support dari 10,8 ke 13,7 detik. Durasi kemenangan naik dari 37,8 ke 44,9 detik. Pada lantai 20 party ini tetap kalah, kini pada detik 21,2 dari sebelumnya 120. Perlu playtest ketahanan party di boss kedua.

Simulasi tools/balance.cjs lantai 10 untuk lima hero menghasilkan 46/84, 75/84 dan 84/84 komposisi menang pada level 3, 5 dan 8 (sebelumnya 53, 73 dan 82). Ini cakupan komposisi dengan seed tetap, bukan peluang menang. Lulus 84 tes gameplay termasuk pengisian dan batas energi, serta uji Chrome audio dan animasi monster.

## 18 Desember 2026 — Evaluasi tujuh Tank level 6

Pemain melaporkan Garrick bertahan setelah semua rekan KO. Belum ada perubahan gameplay dari evaluasi ini. Jalankan `node tools/tanks.cjs` untuk mengulang. Auto, level 6, skill level 1, tanpa gear dan potion. Tim berisi Tank, Kessa, Lio, Nera serta Briska atau Aria. Lantai 10–25 kecuali Defense yang langsung berakhir saat ada korban. Setiap Tank menjalani 28 skenario dengan seed bawaan, bukan pengukuran peluang menang. Stat sebelum bond. Durasi solo adalah jumlah detik Tank menjadi satu-satunya hero hidup di seluruh skenario.

| Tank | HP | DEF fisik / magic | Tambahan skill aktif | Ultimate | Menang | Detik solo |
|---|---:|---|---|---|---:|---:|
| Brann | 905 | 29 / 35 | Barrier 14% HP | Diri 78% | 22 | 94 |
| Mara | 899 | 28 / 37 | Intercept 3 dtk | Tim 65% | 22 | 0 |
| Oren | 989 | 25 / 34 | Pulih 13% HP | Diri 78% | 22 | 67 |
| Tilda | 881 | 25 / 34 | Lindungi rekan 3 dtk | Tim 65% | 22 | 14 |
| Garrick | 1122 | 37 / 45 | Barrier 14% HP | Diri 78% | 22 | 178 |
| Sella | 1069 | 33 / 43 | Lindungi rekan 3 dtk | Tim 65% | 24 | 0 |
| Kael | 1310 | 40 / 52 | Taunt standar | Tim 65% | 25 | 0 |

Semua Tank punya taunt 5 detik dengan mitigasi 50%, cooldown 8 detik dan parry tiap 3,6 detik bila diserang. Ultimate berdurasi dasar 7 detik. Garrick mendapat barrier 163 HP dengan Vanguard. Mitigasi ultimate menjadi 81,12% dan bersama taunt mencapai 90,56% sebelum DEF. Barrier menyerap sisa damage setelah mitigasi. Serangan area boss tetap mengenai tim.

Di lantai 20 Garrick bertahan sendirian sekitar 100 dan 78 detik hingga timeout. Simulasi alternatif pada seluruh 28 skenario menghasilkan total solo 178 detik tanpa Fortify, 190 tanpa mitigasi ultimate, 83 tanpa parry, 44 tanpa barrier. Urutan aksi dan waktu kematian rekan bisa berubah sehingga angka ini tidak mengukur kontribusi tiap efek secara aditif. Usulan awal khusus Garrick adalah barrier 8% (92 detik solo, 23 kemenangan). Alternatif barrier 10% dan ultimate tim 50% memberi 80 detik solo dan 25 kemenangan, dengan risiko peran bertumpang tindih dengan Sella. Perlu uji formasi pemain, gear dan skill lebih tinggi sebelum menetapkan perubahan.

### Penyesuaian Roadblock setelah evaluasi

Barrier Garrick turun dari 14% menjadi 8% HP maksimum. Deskripsi mengikuti konfigurasi skill. Stat, ultimate, Brann dan Oren tetap. Pada 28 skenario yang sama, total waktu solo turun dari 178 ke 92 detik dan kemenangan berubah dari 22 ke 23. Bandingkan dengan baris old 14% barrier di `node tools/tanks.cjs`. Tes Roadblock dan Gate Brace dengan Vanguard lulus. Dari 89 tes gameplay, 87 lulus. Tes selisih Power dengan gear Ashen dan prioritas Backline Hunter juga gagal saat barrier dikembalikan ke 14% dalam simulasi terpisah.

### Jeda pengisian ultimate seluruh Tank

Atas permintaan pemain, semua Tank berhenti mengisi gauge selama ultimate sendiri aktif. Tidak mengubah cooldown, barrier, stat atau durasi. Tes tujuh Tank memeriksa basic, damage, parry, shield dari Tank lain dan pengisian setelah efek selesai. 88/90 tes gameplay lulus. Dua kegagalan lama tetap pada Power Ashen dan prioritas Backline Hunter.

Pada dua tim uji level 6 tanpa gear di lantai 20, waktu aktif Safe Passage turun dari 58–60% ke 41% pada skill level 1 dan dari 91–93% ke 49–50% pada level 15. Dalam 28 skenario per Tank di tools/tanks.cjs, Garrick dan Brann masing-masing masih punya satu kasus solo sekitar 100 detik. Perlu evaluasi barrier secara terpisah.

### Prioritas serangan monster

Flanker memburu barisan belakang. Archer, Mage dan serangan dasar boss memilih hero depan selama masih ada, termasuk saat kapasitas Tank penuh. AoE, Crown Cleaver khusus Dread Knight, taunt dan risiko perintah maju ke jangkauan melee tetap berlaku. Petunjuk lantai disesuaikan. Tes tiga penembak terhadap satu Tank dan perpindahan sasaran setelah Tank KO lulus. Tim original tanpa healer kini menang di Defense lantai 4 tanpa input. 89/91 tes lulus dengan dua kegagalan lama pada Power Ashen dan Backline Hunter. Perlu pantau tekanan damage ke frontline.

### Kael 3★ — pedang dan perisai

Kael kini membawa pedang di tangan kosong pada 12 frame motion dan 4 pose actions. Lapisan SVG mengikuti tangan di arena dan preview Heroes. Buat ulang dengan `node tools/kael-sword.cjs`. [Lihat 16 pose](docs/kael-sword.png). Chrome headless memuat kedua SVG, menampilkan lapisan pada Run, Attack dan Actions, serta menggambar pedang pada canvas Skill. Portrait dan mekanik combat tetap.
Revisi arah pedang Kael sesuai permintaan pemain. Ujung pedang mengarah ke depan mengikuti arah hadap dalam seluruh 16 pose. Pemeriksaan visual dilakukan pada lembar pose terbaru.

### Slow motion ultimate pada 1×

Pemain merasakan gerakan tersendat saat ultimate. Renderer kini memakai waktu simulasi beserta sisa pecahan tick untuk animasi, kamera, efek dan proyektil. Transisi kecepatan dihaluskan saat masuk dan keluar slow motion. Ultimate tetap menargetkan 58% kecepatan, benturan singkat berubah dari 18% ke 38%. Simulasi tetap 60 Hz. Reduced motion melewati perlambatan.

Uji Chrome headless dengan node tests/slow-motion.cjs menghasilkan waktu visual berbeda pada 60/60 dan 120/120 frame terjadwal selama satu detik simulasi input layar, termasuk benturan. Ini menguji kesinambungan waktu render, bukan FPS perangkat. Tes game dan progression lulus 69/69. Perlu penilaian pemain terhadap rasa gerak di perangkatnya.

### Serangan penentu sebelum hasil battle

Pemain sering melewatkan serangan terakhir karena popup langsung muncul. Tower dan Daily kini menampilkan KO penentu selama 1,85 detik pada 1× maupun 2×. Sorotan dan lingkaran emas atau merah menandai target, disertai penyerang, korban, jenis serangan dan damage. Reduced motion mempertahankan informasi tanpa animasi tambahan. Jika tidak ada KO penentu, tampilkan status objektif atau waktu habis selama 1,2 detik. Simulasi berhenti saat hasil ditentukan dan hadiah disimpan sekali sebelum jeda.

Chrome headless melalui node tests/last-hit.cjs lulus untuk kemenangan biasa, kekalahan di layar portrait, boss, pulse, timeout bersamaan dengan KO sebagian party dan Daily dengan reduced motion. Uji slow motion 60/120 Hz serta 69 tes game dan progression lulus. Durasi masih bisa disesuaikan setelah playtest.

### Reward Tower, Treasury dan Stamina Tonic

Arsip sebelum revisi Diamond. First clear memberi 100 gems per lantai pada bab pertama, naik 100 setiap 10 lantai hingga 600. Total 21.000 gems untuk 60 lantai. Replay tetap seperti sebelumnya. Gems Treasury digandakan untuk tiga kemenangan pertama per hari. Tombol + Gold dan Gems mengarahkan ke Daily. Penukaran gems untuk gold dan stamina dihapus.

First Steps memberi tambahan 1 Stamina Tonic. Second Wind memberi 1 tonic setiap hari setelah menang satu Daily dungeon. Klaim di Quests, gunakan melalui + Stamina untuk memulihkan hingga 60 dengan batas 240. Save lama mulai dengan stok 0 dan tidak mengulang hadiah yang sudah diklaim.

Tes game dan progression lulus 70/70. Uji Chrome portrait melalui node tests/rewards.cjs memeriksa akses Daily, klaim, reload, reset harian dan refill. Dampak ke kecepatan summon perlu playtest. Simulasi anggaran lama mendahului revisi ini.

## Quest Journal · Phase 01 dan 02

Pemain tetap sebagai Player. Maskot, tutorial dan perubahan kota atau Inventory ditunda. Lore sementara berupa satu kalimat per region, dapat diganti di [chapterMissions](src/quests.js). [Quest Journal](src/quest-ui.js) menampilkan filter, progres, hadiah, Go dan Claim All lintas tab. Berlian kecil menandai tab dengan hadiah siap klaim. Buka profil → Account statistics untuk statistik baru.

- **Journey** mencakup 120 misi di enam chapter. Setiap 10 floor memuat 5 Main, 8 Side, 4 Development dan 3 Challenge. Main membuka berurutan dengan clear floor 1, 3, 5, 8 dan 10 relatif terhadap chapter. Boss membuka chapter berikutnya tanpa mewajibkan penyelesaian quest atau klaim. Tantangan regional menghitung kemenangan Tower di region terkait, termasuk replay. Chest terbuka pada 5, 10, 15 dan 20 misi selesai.
- **Daily** berisi tujuh misi. Selesaikan lima untuk bonus 30–300 Diamond dan 3 tomes. Second Wind tetap memberi satu tonic. Reset tengah malam lokal. **Weekly** berisi enam misi dan reset Senin tengah malam lokal. Target 25 Daily menghitung misi selesai meski belum diklaim. Hadiah rutin yang belum diambil kedaluwarsa ketika periodenya berganti.
- **Achievements** memuat 10 kategori dengan 33 target permanen. Star Collector berakhir di 29 hero sesuai roster. ID klaim lama tetap berlaku untuk mencegah hadiah ganda. Millionaire hanya menghitung gold hasil battle. Total hadiah semua tier adalah 9.400 Diamond.
- **Save lama** mempertahankan ID 0–9 dan tanggal klaim tonic. Floor, parry, kemenangan, koleksi, gear, skill dan bangunan memakai data yang tersedia. Riwayat yang belum disimpan seperti kill, ultimate, Break dan kondisi kemenangan per region mulai dari update ini. Stamina dihitung saat masuk Daily, aksi combat saat hasil battle, mining saat mengambil hasil shift penuh.
- **Balancing awal** memberi 2.550 gems dari seluruh Journey termasuk 900 tambahan dari chest, serta maksimal 120 gems per minggu dari Daily dan Weekly. Hadiah memakai resource yang tersedia. Title, frame dan item chest di Inventory belum dibuat. Perlu playtest tempo progres serta surplus gold dan material di kota maksimal.

Verifikasi dengan `node --test tests/game.cjs tests/progression.cjs tests/quests.cjs` lulus 76/76, termasuk skenario sintetis seluruh misi dan chest, pergantian tahun, migrasi serta klaim berulang. Chrome headless lulus `node tests/browser.cjs` dan `node tests/rewards.cjs` untuk desktop, ponsel, tab, filter, tautan floor, klaim dan reload. `node tools/tower-run.cjs 1 prepared` menjalankan satu seed hingga floor 60. `node tools/progression.cjs` memakai hadiah Journal untuk anggaran 30 floor pertama dengan kemenangan terjadwal, tanpa mengasumsikan kill, parry atau tantangan regional. Simulasi ini tidak mengukur waktu yang dibutuhkan pemain untuk menuntaskan quest.

## Inventory dan Floating City · Phase 03 dan 04

Pemain meminta perombakan Inventory, akses ke sumber material serta QoL kota, mining dan pelacakan target. Perubahan menggunakan item, resep, slot mining dan biaya lama. Maskot dan tutorial masih ditunda.

- **[Inventory](src/inventory.js)** memuat All, Wallet, Materials, Consumables, Fragments dan Favorites. Tersedia pencarian, urutan nama/jumlah/rarity, Hide empty, tanda NEW untuk item yang baru pertama kali didapat dan akses Gear. Favorit, pilihan urutan dan Hide empty disimpan per akun. Stok awal save lama tidak ditandai baru.
- **Detail item** menampilkan kegunaan serta shortcut ke sumbernya. Jika boss belum terbuka, tombol mengarahkan ke floor berikut yang boleh dimainkan. Ketuk material di biaya Blacksmith, Alchemy, upgrade bangunan atau Goals untuk melihat sumber dan jumlah yang kurang. Tonic dapat dipakai satu atau dua sekaligus dari Inventory, dengan konfirmasi sebelum melewati batas stamina. Pilihan potion default hanya aktif bila ada stok dan dapat dimatikan sebelum battle.
- **[Overview](src/city.js)** di baris kontrol peta menampilkan fasilitas, bonus, ketersediaan upgrade, reward quest, hero lelah dan status penambang. Panah menandai upgrade yang terjangkau, berlian menandai hadiah quest terkait, Forge dan Brew menandai resep yang dilacak dan siap dibuat. Indikator dapat disembunyikan. Setiap bangunan menampilkan efek sebelum dan sesudah upgrade.
- **Arcane Mine** menyediakan Collect All untuk shift selesai, Repeat dengan hero dan durasi yang sama, serta Auto Assign yang memilih cadangan berdasarkan total hasil shift. Semua hero dalam tiga preset dikecualikan dari Auto Assign. Assignment manual tetap menampilkan peringatan party. Hero yang bekerja tetap terkunci di Tower dan Daily. Buka Recall miners di Formation untuk menjemput mereka. Recall dini tetap memberi hasil parsial dan tidak dihitung sebagai shift selesai.
- **[Goals](src/targets.js)** menyimpan maksimal tiga tujuan lintas quest, jumlah item, pembangunan, forging, brewing, skill dan Ascension. Target memakai stok yang sama tanpa mencadangkan bahan. Upgrade, resep dan quest yang diklaim keluar otomatis setelah selesai. Target jumlah item tetap ditampilkan sampai dihapus. Ringkasan bisa disembunyikan dan hasil battle menampilkan perubahan progres. Di layar pendek, gunakan tombol Goals untuk melihat daftar lengkap.

Tes logika game, progression dan quest lulus 76/76. Uji Chrome headless dengan `node tests/browser.cjs`, `node tests/rewards.cjs` dan `node tests/city.cjs` lulus. Uji baru meliputi filter, favorit, navigasi material, reload, upgrade, default potion, batas stamina, target hero, mining dan tampilan 320×640, 390×844, 844×390 serta 1366×768. Pengujian perangkat fisik masih terbuka.

### Konsep Renji ★★★ · Assassin (20 Desember 2026)

Kartu saja. Renji (nama sementara) adalah assassin Jepang berotot dan gesit dengan armor minimal dan satu belati berkait. Konsep ultimate berupa tebasan cepat di seluruh tubuh satu target. Ilustrasi assets/heroes/renji/card.webp sudah diperiksa secara visual dalam format 432 × 576. Roster, statistik, skill dan animasi belum diimplementasikan.
Revisi kartu Renji kembali ke pose menerjang versi pertama. Ia memakai forward grip dengan bilah pendek, tebal dan lebar seperti parang kecil, dihiasi ukiran emas sederhana.

### Gear dan Equipment (20 Desember 2026)

Daftar Gear diringkas agar mudah dipindai. Pilih hero dari deretan potret, ketuk item untuk membandingkan, atau seret ke hero. Tab kategori dan slot tetap terlihat. Filters memuat kelas, region, rarity dan status. Clear filters mempertahankan kategori aktif.

Equipment memakai ilustrasi preview dan Battle stats dari profil hero, termasuk Power dan bonus. Delapan slot tampil di bawahnya. Buka Set bonuses untuk rincian. Item details menampilkan perubahan stat saat equip, transfer atau remove dan menyediakan panel Hero & battle stats untuk melihat kondisi saat ini. Aturan gear dan save tetap sama.

Pengujian lulus dengan node tests/equipment.cjs (8 tes) dan node tests/equipment-ui.cjs (Chrome headless 1366 dan 390 px), termasuk reset filter, drag ke hero, preview, Power, pasangan aksesori dan dismantle. Tampilan diperiksa lewat screenshot. Interaksi sentuh di perangkat fisik belum diuji.

### Koreksi Equipment dan Inventory All (20 Desember 2026)

Dialog Equipment sebelumnya memakai kelas loadout milik profil hero. Aturan display grid dan margin membuat dialog tetap tampak setelah ditutup dan bergeser dari tengah. Kelas equipmentView kini terpisah. Label dan angka Battle stats rata kiri, dengan bonus sejajar di samping nilai utama.

Inventory All mengikuti urutan Wallet, Materials, Consumables, Fragments. Favorit didahulukan dalam kategori masing-masing, lalu urutan Name, Quantity atau Rarity diterapkan. Favorites tetap menjadi tab tersendiri.

Tes tests/equipment-ui.cjs lulus pada 1366 dan 390 px untuk posisi tengah, tutup lewat × dan klik luar, serta perataan stat. Tes tests/city.cjs lulus termasuk urutan kategori untuk ketiga opsi sort. Belum diuji pada perangkat fisik.

### Progres kota dan Blacksmith berdasarkan Tower (20 Desember 2026)

Tujuan perubahan ini adalah membatasi upgrade awal walau pemain sudah punya banyak resource. Acuan unlock adalah p.clear, lantai Tower tertinggi yang sudah dimenangkan. Daily tidak dihitung. Bangunan lama, pekerjaan berjalan dan distrik terbuka dipertahankan. Syarat baru berlaku saat memulai pembangunan, ekspansi atau crafting.

| Target | Clear minimum | Syarat tambahan |
| --- | --- | --- |
| Town Hall dan fasilitas Lv. 2 | F10 | Fasilitas memerlukan Hall Lv. 2 |
| Town Hall dan fasilitas Lv. 3 | F30 | Fasilitas memerlukan Hall Lv. 3 |
| Town Hall dan fasilitas Lv. 4 | F60 | Fasilitas memerlukan Hall Lv. 4 |
| West Gardens | F10 | Hall Lv. 2, 900 Gold, 12 Stone |
| East Heights | F20 | Hall Lv. 2, 1.260 Gold, 15 Stone |

Hall minimum untuk pembangunan awal tetap berlaku. Mine, Archive dan Lodge perlu Hall 2. Market dan Dock perlu Hall 3. Fasilitas di distrik mengikuti batas yang paling tinggi antara level tujuan, minimum Hall dan wilayah. South Terrace tetap bebas dikunjungi. Kota tidak memakai material boss.

Blacksmith Lv. 1 membuka Normal. Lv. 2 membuka Rare dan Epic untuk wilayah F1–30. Lv. 3 mencakup F31–60. Lv. 4 mencakup F61–70 dan tetap menghemat 10% Gold. Set Epic juga membutuhkan kemenangan atas boss set itu sendiri (F10, F20, F30, F40, F50, F60, F70) dan satu material regional per item. Drop dan pemakaian item tidak dibatasi aturan crafting.

#### Rumus biaya

Semua biaya dibulatkan ke integer terdekat setelah seluruh pengali. Gunakan lantai syarat tetap agar menunda pembangunan tidak menambah harga.

- Bangunan dengan level saat ini L dan lantai syarat dibagi 10 sebesar T memakai Gold = basis × 1,8^L × 1,4^T dan Stone = basis × 1,5^L × 1,25^T. Basis Gold/Stone adalah 640/8 untuk Hall dan 360/5 untuk fasilitas. Upgrade menuju Lv. 3 dan 4 menambah Ore = 3 × 1,4^T.
- Ekspansi memakai Gold = 900 × 1,4^(T−1) dan Stone = 12 × 1,25^(T−1).
- Epic dengan T = lantai boss / 10 memakai Gold = 1.800 × 1,5^(T−1) dan Ore = 18 × 1,35^(T−1). Kalikan dengan faktor slot 130%, 115%, 85%, 120%, 100%, 75% sesuai urutan enam slot inti. Diskon Blacksmith Lv. 4 hanya untuk Gold.
- Contoh Town Hall Lv. 2/3/4 berturut-turut membutuhkan 1.613/5.690/28.104 Gold, 15/35/103 Stone dan 0/8/23 Ore.

Logika di src/economy.js dipakai juga oleh UI, indikator dan Goals. Tes city-progression, progression, equipment dan defeat lulus (61 tes), bersama tes browser city, districts dan equipment-ui di Chrome headless. Simulasi node tools/tower-run.cjs 1 prepared mencapai F60 dengan Smith Lv. 2 saat masuk F11 dan Lv. 3 saat masuk F31. Seed ini perlu 66 kemenangan farming pada tahap F60. Perlu playtest tambahan untuk menilai beban farming akhir dan tampilan di perangkat fisik.

### Balancing Tower F1–60 untuk mengurangi farming (20 Desember 2026)

Pengguna menilai 66 farming di F60 terlalu banyak dan ingin Tower tetap menantang. Hasil terbaru menggantikan angka simulasi sebelum penyesuaian. Lihat [hasil per jalur](docs/tower-farming.csv).

- Dari Dain dan Fenna tanpa Welcome Mail, Auto dengan prioritas Tank, Warrior, Archer, Mage dan Support. Jalankan node tools/tower-run.cjs 12 prepared dan node tools/tower-run.cjs 4 cheap. Jalur prepared memprioritaskan senjata DPS. Jalur cheap melanjutkan crafting item terjangkau saat bahan senjata belum cukup. Empat seed pertama dipakai ulang untuk perbandingan. TOWER_FIRST_SEED dapat memilih seed awal.
- Tim mengambil quest, summon, upgrade skill, Ascension, bangunan, crafting dan potion. Simulator menyelesaikan konstruksi langsung. Setiap kegagalan push diikuti satu percobaan farming Tower atau Daily. prepWins menghitung kemenangan persiapan sebelum percobaan pertama. Tidak ada farming persiapan pada 16 jalur final. Angka ini bukan durasi main aktual atau prediksi semua formasi.
- Seed 1 prepared sebelumnya kalah 128 kali pada lantai baru, termasuk 66 di F60, dan melakukan 6 percobaan persiapan tambahan sepanjang Tower. Setelah revisi ada 7 kekalahan dan 7 kemenangan farming, satu di F40 serta enam di F50. F60 selesai pada percobaan pertama dalam 111,4 detik.
- Semua 16 jalur mencapai F60. Total farming per jalur berkisar 0–23, median 7,5. F50 tetap tersulit dengan 13 dari 16 jalur mengulang dan maksimum 11 farming. F60 memerlukan 0–4 farming dengan median waktu menang 114,2 dari 120 detik. Seluruh kontrol F60 kalah saat gear dilepas, saat Epic diganti Rare tanpa aksesori, atau saat semua skill dikembalikan ke Lv. 1.

| Pengali per chapter | F1–10 | F11–20 | F21–30 | F31–40 | F41–50 | F51–60 |
| --- | --- | --- | --- | --- | --- | --- |
| Hero EXP dan Tome | 1 | 1,25 | 1,85 | 2,9 | 5 | 5 |
| Gold | 1 | 1 | 1,25 | 1,6 | 4 | 4 |
| Ore | 1 | 1 | 2 | 3 | 4 | 5 |

Hero EXP berlaku tiap kemenangan Tower. Pengali Gold, Ore dan Tome berlaku saat first clear dan replay boss jika resource itu termasuk loot. Daily, Diamond, material boss, biaya, gate kota dan syarat Epic tetap. Ruang boss F60 termasuk penjaga mendapat pengali HP 1,70 dari 1,95 dan ATK 1,90 dari 2,00. F50 mempertahankan kekuatan semula karena kandidat HP lebih rendah memungkinkan tim elite berlevel tinggi menang memakai gear awal.

Verifikasi lulus 102 tes game, equipment, progression, defeat, quests dan city-progression serta tes browser rewards dan equipment-ui. Belum ada playtest manual jangka panjang.

### Koreksi difficulty F60 · hanya reward yang diubah (20 Desember 2026)

Sesuai permintaan pemain, pengali HP dan ATK ruang boss F60 kembali ke 1,95 dan 2,00. Reward baru tetap berlaku. Hasil sebelumnya di tower-farming.csv merupakan arsip percobaan dengan difficulty yang lebih rendah.

[Simulasi ulang dengan difficulty asli](docs/tower-rewards-only.csv) memakai metode dan seed yang sama. Semua 16 jalur tamat. Median farming di F60 adalah 5 kemenangan dengan rentang 0–26. Seed 1 prepared membutuhkan 10 kemenangan farming di F60 dan 17 sepanjang Tower. Seed 12 prepared masih memerlukan 26 di F60. Belum ada penyesuaian tambahan. Sebanyak 91 tes game, equipment, progression dan defeat lulus.

## Phase 05 · Lumi, The Sky Familiar

Pemain memilih Lumi, rubah pemandu Tower dan pengenal fitur. [Ilustrasi pilihan pemain](docs/lumi/original.png) dan [lembar acuan karakter](docs/lumi/reference.png) menjadi referensi bersama untuk semua pose berikutnya. Pertahankan bulu putih dengan bayangan lavender, satu ekor besar berujung biru, telinga biru dengan satu bintang putih di sisi kiri gambar tampak depan, mata turquoise, kristal biru berbingkai emas di dahi serta syal navy berjahit emas dengan bros sayap. Peta dapat diganti properti sesuai kegiatan. Saat mengganti arah, pertahankan letak tanda bintang dan bros.

[Ekspresi](docs/lumi/expressions.png), [reaksi](docs/lumi/reactions.png) dan [pose panduan](docs/lumi/poses.png) memuat 27 gambar transparan. Jalankan `node tools/pack-lumi.cjs` dengan Sharp untuk membuat ulang WebP 288 × 288 di assets/lumi. Urutan pose tercantum di skrip. File PNG di docs tidak dimuat oleh game.

Ketuk Lumi di Floating City untuk mengobrol, tekan lama atau pilih Open guide untuk melihat tujuan Tower dan delapan pelajaran singkat. Seret untuk mengatur posisi. Lumi mengantuk setelah 39 detik dan tidur setelah 45 detik tanpa aktivitas. Settings → Lumi menyimpan pilihan tampil, gerak melayang dan posisi per akun. Lumi merespons Quest Journal, briefing, hasil battle dan summon. Pertarungan aktif tetap bebas maskot.

Chrome headless lulus `node tests/lumi.cjs`, `node tests/rewards.cjs`, `node tests/city.cjs` dan `node tests/last-hit.cjs`. Mencakup pemuatan semua sprite, sentuhan, drag, tidur, reload, tutorial, summon, briefing dan hasil battle. Belum diuji pada perangkat fisik.

## Phase 06 · Tutorial interaktif dan Game Handbook

Tower memanggil Dain dan Fenna. Mereka mengenal Player melalui Lumi dan hanya tampil sebagai chibi pada prolog serta penutup tutorial F1. Masing-masing memiliki enam ekspresi di [assets/story](assets/story). Lumi sendiri membawakan selingan singkat setiap sepuluh lantai sampai F60. Pilihan prolog mengubah jawaban Lumi tanpa memengaruhi hadiah. [story.js](src/story.js) mengatur dialog, riwayat, Auto, Skip dan replay.

- [tutorial.js](src/tutorial.js) memandu pemain ke Tower, memindahkan Fenna ke belakang, lalu memulai battle. Simulasi berhenti sementara saat petunjuk Auto, fokus target, skill, Survival, persiapan boss, stagger, Break atau ward muncul. Pemain bisa melewati petunjuk dan tetap bermain manual.
- Setelah F1, Lumi menawarkan perjalanan pulang untuk klaim First Steps dan summon bila Diamond cukup. F3–8 mengenalkan gear, Daily, Blacksmith, skill dan potion. Petunjuk lain mengikuti kondisi akun seperti fragment, cap level, aksesori, bonus set, bond dan fatigue.
- Setelah F10, kamera mengarah ke Town Hall. West Gardens perlu Hall 2, lalu tersedia Arcane Mine. East Heights membutuhkan F20 dan Hall 2. Market serta Airship Dock membutuhkan Hall 3 dan distrik terkait. Pembangunan dan upgrade memunculkan penjelasan fasilitas ketika pemain kembali ke kota. Pemain sendiri memutuskan pengeluaran.
- Tekan lama Lumi atau buka Settings → Lumi → Game Handbook untuk membaca pelajaran, memutar ulang cerita terbuka dan mengaktifkan kembali petunjuk battle. Save menyimpan pilihan, posisi dialog, langkah formasi, level bangunan dan petunjuk di `p.tutorial`. Akun lama dapat menonton prolog, hanya menerima petunjuk baru atau menonaktifkan tutorial.

Uji Chrome melalui `node tests/tutorial.cjs` pada 1280×720 dan 390×844. Skenario memakai hasil battle dan timer yang dipercepat untuk menguji pemicu, pemulihan setelah reload, perluasan kota, replay dan migrasi. Belum ada playthrough penuh F1–60 atau uji perangkat fisik. Tes terpisah `tests/residents.cjs` masih mengharapkan lebar tetap 92 px sedangkan CSS kota menggunakan lebar relatif terhadap peta. Phase 06 tidak mengubah skala penduduk.

## Formation · 21 Desember 2026

- Maksimal lima hero menempati enam posisi. Tap dua posisi untuk menukar hero, atau pilih posisi lalu tap kartu. Chibi bisa diseret. Di layar sentuh, geser roster untuk menggulir. Arena memakai ukuran cover agar rasio gambar tetap terjaga.
- Tiga party terpisah. Transfer meminta konfirmasi. Saat membuka save lama, party aktif diprioritaskan, lalu party lain sesuai urutan. Hanya slot duplikat yang dikosongkan. Party kosong tidak bisa memulai battle.
- Lima koordinat lama dipertahankan untuk menjaga hasil battle. Posisi baru di tengah depan ikut aturan frontline. Preview menunjukkan jalur dan barisan. AI tetap bergerak setelah mulai. Kapasitas sembilan musuh disiapkan tanpa mengubah encounter. Penempatan boss berdasarkan tipe dan balancing wave baru ditunda.
- 131 tes game, karakter, progression, movement dan defeat lulus. Tutorial desktop dan mobile, drag, tap, transfer, reload serta tampilan portrait dan landscape diperiksa di Chrome. Pengujian perangkat fisik masih terbuka.
- [Desktop](docs/formation-desktop.jpg) · [Mobile](docs/formation-mobile.jpg) · [Mobile kecil](docs/formation-small.jpg) · [Landscape](docs/formation-landscape.jpg)
- Formation memainkan dua nada pendek saat memasang, menukar atau memindahkan hero. Uji Web Audio dan interaksi Chrome memastikan aksi gagal, transfer batal, slot yang sama dan Effects nonaktif tidak memicu suara sukses.

### Auto Formation

- Tekan **✦ Auto Formation** untuk menyusun party aktif dan menyimpan hasilnya. **Undo** mengembalikan susunan sebelumnya selama masih di editor yang sama dan belum melakukan perubahan manual.
- Semua kombinasi hingga lima hero yang tersedia dinilai dari Power termasuk gear, level skill, keseimbangan role, dan sinergi. Tank dan petarung jarak dekat diprioritaskan di depan, Support di belakang tengah. Skor rekomendasi tidak mengubah statistik battle. Rekomendasi bersifat umum dan belum memperhitungkan lawan tiap lantai.
- Hero party lain dan penambang dilewati. Hero yang kelelahan hanya bisa dipilih otomatis saat menyiapkan Daily. Jika tidak ada kandidat, susunan lama dipertahankan.
- 43 tes progression lulus. Chrome guest menguji Auto, Undo, isolasi party, reload dan layout pada enam ukuran layar termasuk saat Recall miners tersedia. Belum diuji di perangkat fisik.

### Heroes collection
- By request, All lists 4★ through 1★ in descending order, preserving catalog order within each rarity. Owned only hides locked previews across tabs and defaults to off on reload.
- Chrome guest checks passed at 390 and 1366 px for sorting, owned counts, switching to Elite and restoring all 29 cards. Physical devices remain untested.
Display name changed from Savyra to Savyn Kynhild by request. The savyra ID and asset paths remain unchanged for existing saves.

Renamed Elian to Lumien. The elian save ID and asset folder remain unchanged.
- Dari Formation, pilih chibi lalu Equipment. Tombol kembali setelah memasang atau melepas gear memulihkan pilihan hero, filter, posisi scroll roster dan konteks lantai. Power dihitung ulang. Alur diuji di Chrome desktop dan mobile emulasi.
- Kartu hero Equipment kini memakai rasio 3:4 dengan artwork preview yang sama. Tes Equipment lulus dan ukuran kartu Aria diverifikasi pada lebar 320, 390, 844 dan 1366 px di Chrome.
- Equipment → Auto Equip memilih kombinasi delapan slot dengan Power tertinggi dari gear yang sedang dipakai hero dan gear kosong yang kompatibel. Bonus set, pasangan aksesori dan substat ikut dihitung. Tidak memindahkan gear dari hero lain atau mengganti saat Power sama. Belum mengoptimalkan efek khusus boss. 53 tes equipment/progression serta UI Chrome 1366 dan 390 px lulus, termasuk perbandingan 256 kombinasi.
- Gear membuka grid hero milik pemain dengan pencarian nama, filter class, dan jumlah slot terisi. Pilih kartu untuk membuka Equipment. Armory menyimpan daftar lengkap dan detail item. Tap slot terisi menampilkan Remove di atasnya, tap di luar atau Escape untuk batal. Uji UI Chrome desktop/mobile lulus, termasuk slot tepi dan roster penuh. Perangkat fisik belum diuji.
- Remove All di sebelah Auto Equip mengembalikan seluruh gear milik hero terpilih ke Armory. Profil menampilkan username akun tanpa edit, atau nama lokal untuk guest, jumlah hero, dan potret bulat besar dengan ikon pensil untuk memilih hero milik pemain. Tes Equipment desktop/mobile, layout 320–1366 px dan akun simulasi termasuk pemulihan avatar lulus. Belum diuji di server produksi atau perangkat fisik.

## Formasi musuh dan balancing F11–60

- F1–10 dan Daily tetap memakai aturan lama. Mulai F11, briefing dan battle memakai grid 3 × 3. Boss melee bertarung dari tengah dengan jangkauan tambahan, Winter Regent berada di belakang. Kalahkan boss untuk menang tanpa menghabisi pengawal. [Rincian formasi](docs/combat.md#aturan-formasi-lantai-boss) dan [kurva stat](docs/tower-60.md#stat-monster).
- Survival F15/25/35/45/55 berlangsung 50/60/70/80/90 detik. Gelombang baru tiba tiap 15/13/11/10/8 detik meski musuh lama masih hidup. Peringatan muncul dua detik sebelumnya. Batas aktif 6/7/8/9/9 termasuk summon. Setiap gelombang menambah dua unit dan gelombang terakhir hingga tiga. Kelebihan tidak diantrekan.
- [Simulasi Auto](tools/formation-balance.cjs) membandingkan [sebelum](docs/formation-before.csv) dan [sesudah](docs/formation-after.csv). Jalankan dengan node tools/formation-balance.cjs. Setiap lantai diuji terpisah tanpa potion dengan investasi per babak yang sama. Tim budget 1★ turun dari 54 ke 50 kemenangan. Tim mixed, original dan alsar masing-masing menang 60 kali. Seluruh 40 hasil F1–10 identik. Hasil deterministik ini tidak mengukur peluang menang akun pemain.
- Uji terpisah F30 mengikuti posisi dan level screenshot, Power 10.759, tiga fasilitas pendukung level 2. Tanpa gear dan skill level 1 berubah dari menang 101,6 detik menjadi kalah dengan sisa HP boss 5,4%. Tiga Rare per hero (Main Hand, Off Hand, Chest Armor) menang 103,3 detik, skill level 5 saja menang 86,8 detik, kombinasi keduanya menang 80,1 detik.
- [Tiga simulasi akun](docs/formation-campaign.csv) memakai node tools/tower-run.cjs 3 prepared dengan farming, upgrade, crafting dan potion. Ketiganya menyelesaikan F60. Pantau beban farming F20, F30 dan F60 terutama untuk tim tanpa healer. F60 membutuhkan 10, 31 dan 30 kekalahan sebelum menang.
- 146 tes logika lulus. Chrome memeriksa briefing dan battle F25/30/40/55/59/60 pada 390 dan 1280 px, peringatan Survival, reward, animasi pengawal serta slow motion. Uji perangkat fisik dan akun produksi belum dilakukan.

### Mail, stamina dan Update Notes

- Welcome Mail yang belum diklaim memberi 1.000 Diamond dan 1.500 Gold. Klaim lama tetap tersimpan. Stamina awal dan maksimum 240, regenerasi 20 per 6 menit, tonic 60, Daily 20.
- Untuk setiap rilis, ganti id dan highlights pada releaseNotes di src/tutorial.js. Catatan singkat muncul sekali per ID rilis di kota setelah login atau prolog, termasuk guest. seenUpdate disimpan di save pemain saat popup ditampilkan.
- Uji game (39), reward, city, tutorial 1280/390 dan akun simulasi termasuk login ulang lulus. Belum dirilis ke produksi.
- Back dari detail item hasil crafting kembali ke Blacksmith dengan resep dan posisi scroll sebelumnya. Uji Equipment desktop dan mobile lulus.
- Blacksmith menampilkan hasil langsung di resep. Craft Again membuat satu item tambahan jika bahan cukup. Equip membuka detail untuk memilih hero. Back dari detail atau setelah equip mengembalikan resep dan scroll. Uji Equipment desktop/mobile serta City lulus.

### Gear dan Formation (22 Desember 2026)

- Gear langsung membuka daftar item. Available berada di atas Equipped yang bisa dilipat. Masing-masing diurutkan dari rarity tertinggi lalu slot. Foto kecil menunjukkan pemakai. Filter dan posisi scroll dipertahankan saat kembali.
- Sesuai opsi B, ketuk item lalu pilih hero yang kompatibel. Anggota party aktif tampil dahulu. Setiap grup diurutkan menurut bintang bawaan, level, lalu katalog. Equipment membandingkan item dan perubahan stat serta set sebelum Equip atau Transfer. Cancel kembali ke pemilihan hero. Sesudah konfirmasi pemain tetap di Equipment. Alur dari Blacksmith kembali ke resep.
- Formation mengikuti urutan Heroes berdasarkan bintang bawaan lalu katalog. Perbaikan CSS menjaga isi bantuan Fatigue tetap terlihat saat petunjuk singkat disembunyikan.
- Uji simulasi equipment terpisah lulus 9 dari 10. Pada F50 dan F60 dua dari tiga tim uji dengan set sesuai tier gagal menang. Modul simulasi tidak memuat perubahan UI ini. Balancing tidak diubah.
- Uji Equipment Chrome 1366×844 dan 390×844 lulus, termasuk Transfer, Cancel, filter, scroll, urutan hero dan Formation. Uji browser umum lulus tahap desktop dan persistensi, kemudian terhenti pada Aria ultimate rejected. Tahap berikutnya dan perangkat fisik belum terverifikasi.

### Tower farming
After a Challenge or Replay victory, Repeat Floor starts the same floor with the current formation and potion selection. Replay rewards and normal fatigue apply. Exhaustion or empty selected potion stock opens preparation. Next floor and defeat actions remain unchanged. Mobile viewport tests with simulated victories (tests/repeat-floor.cjs) and tests/rewards.cjs passed. Physical device check pending.

### Enemy formation preview
Separated floor navigation styles from the compact left-aligned 3-column enemy grid. Dense column placement keeps each combat slot under its heading. Checked F11-60 alignment at 1366, 390 and 320 px in Chrome and reviewed F20 desktop and mobile screenshots. Combat unchanged. Physical device check pending.

### Renji ★★★ · The Crimson Swallow (22 Desember 2026)

- Ilustrasi pilihan pemain dengan latar benteng dan belati berkait dipakai untuk kartu dan preview. Versi torii tetap alternatif. Sprite chibi mengikuti Silas dengan enam frame lari, enam serangan dan empat pose aksi.
- Renji masuk Heroes dan pool summon Veteran. Total 35 hero, termasuk delapan Veteran. Peluang per rarity dan akun awal tetap sama. Hook Fang menyerang satu musuh dekat. Swallow Step memberi 4 poin evasion dan bonus damage pada target di bawah 40% HP.
- Thousand Cuts mengitari satu musuh dua kali. Delapan tebasan dimulai pada 0,22 detik dengan jeda 0,1 detik, total 11× Physical ATK di level skill 1. Pengawal bisa mengambil seluruh kombo. Jika target mati, sisa tebasan tidak berpindah. Posisi simulasi Renji tetap selama animasi. Hanya serangan terakhir memberi dorongan dan guncangan. Mode reduced motion menghilangkan gerak mengitari musuh.
- Uji karakter dan progresi lulus 90/90. Uji audio Chrome lulus. Preview kartu, sprite, skill dan delapan hit diperiksa di Chrome desktop serta emulasi ponsel 390 × 844 dengan reduced motion. Perangkat fisik dan keseimbangan jangka panjang belum diuji.
- Sprite Renji diperbarui dari 16 frame kiriman pemain dengan belati melengkung berukir, pelindung tangan emas dan batu merah. Motion dan actions sudah diperiksa. Kartu dan mekanik Thousand Cuts tetap sama.
