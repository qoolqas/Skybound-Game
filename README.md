# Skybound Spire

## Ukuran game offline

Untuk mengukur game tanpa gambar sumber, 94 file (194,17 MB) dipindahkan ke `example/assets/`. Preview Alden kini ada di `assets/alden-preview.png`. Paket offline berisi `index.html`, tiga CSS di root, `src/` dan `assets/` dengan total 50,40 MB tanpa kompresi arsip. Skrip pengemasan membaca sumber dari `example/assets/`.

Verifikasi setelah pemindahan mencakup kartu hero, arena, ikon gear dan animasi 42 musuh di Chrome. Dari tes characters dan progression, 61 lulus dan dua masih gagal (perbandingan kekuatan Ashen dan prioritas target Backline Hunter).

## Tower 1–60 · versi aktif

[Balancing boss dan persiapan tim](docs/boss-balance.md) · [Data per boss](docs/boss-balance.csv). Target pemain adalah mendorong crafting Epic babak sebelumnya, latihan skill, leveling dan pemilihan healer tanpa mengunci akses boss. Mulai F20, dua slot Epic yang memenuhi tier memberi total +30% damage ke boss dan −30% damage dari hit ultimate boss bagi pemakainya. Aturan tampil di briefing dan Blacksmith. Empat akun uji dengan crafting berhasil tamat.

### Saran saat kalah

Layar Defeat merangkum syarat yang gagal, KO pertama dan serangan terakhir saat tim habis. Untuk boss, tampilkan sisa HP dan konteks ward atau ultimate bila relevan. Contoh [Dread Knight di ponsel](docs/defeat-boss.jpg) dan [Blitz di desktop](docs/defeat-blitz.jpg).

- Maksimal tiga saran memakai kondisi tim yang bertarung. Pertimbangkan hero cadangan yang tersedia, posisi, potion, gear yang belum dipakai, tier Epic, biaya crafting, level, Ascension dan syarat latihan skill. Selisih tiga level dari hero tertinggi menjadi petunjuk untuk mengejar EXP.
- Tombol membuka menu terkait. Forge memilih resep sesuai class, slot dan tier. Pemain tetap memutuskan apakah akan memakai resource, mengganti formasi atau melakukan summon.
- Penilaian memakai aturan di `src/defeat.js`. Data KO hanya disimpan selama battle. Saran bersifat panduan dan tidak memprediksi kemenangan. Tidak ada perubahan pada balance.
- Verifikasi terbatas mencakup 11 tes saran, empat tes terkait ward, peringatan, objective dan fatigue, serta navigasi hasil di Chrome desktop dan mobile.

[Arsip simulasi akun baru sebelum revisi boss](docs/tower-campaign.md) mencatat 24 jalur tanpa Mail, enam kontrol dengan Mail dan dua uji adaptasi. Lonjakan terbesar terjadi di Blitz lantai 48. Kandidat penyesuaian timer masih berupa usulan. [Data per lantai](docs/tower-runs.csv).

Enam babak sudah bisa dimainkan. Greenveil Woods dibuka oleh Goblin dan Dire Wolf. Skyward Citadel menutup Tower di lantai 60. [Aturan stat, set, migrasi save dan simulasi Auto](docs/tower-60.md) menjadi acuan untuk ekspansi ini. Hasil playtest sebelum ekspansi di bawah memakai susunan 30 lantai lama.

- Buka **Enter Tower → Floors** dan **Enemy stats** untuk melihat grade dan stat akhir tiap musuh. **Blacksmith → Epic** menampilkan perbandingan resep dengan set sebelumnya.
- Save lama melanjutkan nomor lantai dan mempertahankan gear. Pemain yang sudah clear lantai 30 bisa masuk lantai 31 atau replay tiga boss pertama untuk memperoleh material baru.
- Verifikasi terbatas ekspansi mencakup 39 tes Node, 19 varian gerakan monster, tampilan enam boss dan perbandingan Epic di Chrome. Tim acuan menyelesaikan 60 lantai dengan level yang ditetapkan untuk simulasi. Durasi farming akun baru dan variasi formasi masih perlu playtest.
- [Sprite, arena dan ikon](docs/tower-art-60.md) · [Blacksmith mobile](docs/tower-forge.jpg)

Prototipe RPG single-player berdasarkan GDD v0.2 dengan Character System v0.4. Buka `index.html` di Chrome. Game berjalan tanpa instalasi, build, atau koneksi internet.

![Floating City](docs/cityMain.jpg)

## Elite 4★ · Elian dan Arthur

Buka **Heroes → 4★ Elite** dan klik kartu hero untuk melihat Card, Run, Attack, Actions, Skill dan Ultimate sebelum summon. Keduanya berasal dari Solenne dan menggunakan elemen Light. Lihat [aturan combat](docs/combat.md#elite-4) dan [sumber artwork](docs/elite-art.md).

| Hero | Class | Active | Passive | Ultimate |
| --- | --- | --- | --- | --- |
| [Elian](assets/heroes/elian/preview.webp) | Mage | Prism Lance menembakkan laser kuning bertepi biru ke satu musuh | Refraction memperkuat tembakan berturut-turut ke sasaran yang sama | Heavenfall menjatuhkan pilar cahaya ke seluruh barisan musuh |
| [Arthur](assets/heroes/arthur/preview.webp) | Warrior | Dawn Cross menebas satu musuh dua kali | Sunforged Aegis memberi perisai setiap tiga hit | Solar Crown menghantam radius 175 di titik yang ditandai |

Star Summon memberi peluang 1% untuk 4★, masing-masing 0,5% untuk Elian dan Arthur. Setiap tarikan ke-10 menjamin minimal 3★. Tarikan satuan dan ×10 memakai penghitung yang sama. Hero baru tidak otomatis masuk inventaris save lama.

## Floating City dan progres awal

Target pemain adalah 100 lantai dengan fase awal 1–30 yang cepat dan tetap membutuhkan upgrade. Saat ini tersedia 60 lantai. Invasion masih terkunci. Enhancement dan Enhancement Ore ditunda sampai mekanik setelah lantai 30 ditentukan.

- [Lahan kosong](docs/cityPlot.jpg) bisa dipakai untuk fasilitas yang belum dibangun. Pilih dari daftar di bubble untuk mengganti preview. Build dan Upgrade langsung selesai dengan transisi. Find plot menelusuri lokasi satu per satu. Pilih Tower untuk membuka [pilihan mode](docs/lobbyPhone.jpg).
- [Arcane Mine](docs/minePlot.jpg) menggantikan Expedition Guild. Ore lama yang sudah terkumpul dikreditkan sekali. Kapasitas 1/2/3/3 pekerja dan bonus dasar produksi 0/10/20/30%. [Pilih pekerja](docs/miners.jpg) untuk 15 menit, 1, 4 atau 8 jam. Life skill menambah ore, stone atau keduanya. Pekerjaan berjalan saat offline. Recall membayar hasil proporsional dibulatkan ke bawah. Collect mengembalikan hero setelah shift. Selama bekerja, hero harus diganti di setiap preset yang akan dipakai untuk Tower atau Daily.
- [Kartu dan formasi](docs/formationNew.jpg) menampilkan fokus Guard, Breaker, DPS, AoE atau Support. Tekan nama sinergi untuk melihat efeknya atau Synergies untuk melihat seluruh pasangan. Status aktif dihitung ulang saat formasi berubah. Power belum memasukkan bonus situasional.
- [Upgrade skill dan stat](docs/heroStats.jpg) dilakukan per Active, Ultimate dan Passive. Hero lama mempertahankan dua level skill yang sudah dibeli dan bonus bawaan. Passive baru dimulai di Lv.1. [Target per hero](docs/targetRings.jpg) tetap berfungsi saat Auto aktif. Pilih potret hero lalu musuh. Lingkaran biru menunjukkan hero yang dipilih dan lingkaran kuning menandai musuh yang ditarget. Ulangi pasangan itu untuk kembali ke AI. Hero yang mendekat ke barisan musuh dapat menarik perhatian penyerang melee. Stagger boss turun dari 100 ke 0, lalu pulih setelah Break.
- Gems Treasury tersedia untuk tiga kemenangan pertama tiap hari. Bonus replay 10 gems berlaku lima kali per hari untuk seluruh lantai kelipatan lima. Keduanya reset tengah malam lokal. Reward lain tetap tersedia.

### Simulasi yang bisa diulang

Jalankan `node tools/progression.cjs` untuk simulasi terpisah. Uji Auto memakai Brann, Dain, Fenna, Nera dan Aria tanpa bonus kota, potion, atau kontrol manual di 60 lantai. Uji anggaran masih berfokus pada 30 lantai pertama.

Simulasi anggaran terpisah memakai 100 percobaan per pola dan mengasumsikan kemenangan. Milestone 5/10/20/30 dijadwalkan pada hari 1/3/7/12 untuk membandingkan ekonomi. Waktu itu belum diuji dari save baru. Pemain membangun kota, melatih dua starter, dan memakai gems untuk summon. Crafting, mining dan refill dikecualikan.

| Daily + replay per hari | Summon hari 14 | Hero unik hari 14 | Summon hari 90 | Hero unik hari 90 |
| --- | ---: | ---: | ---: | ---: |
| 2 + 2 | 31 | 16,4 | 71,1 | 21,1 |
| 6 + 5 | 41,9 | 18,6 | 154,1 | 23,4 |

Pola aktif rata-rata sudah mencapai 36 level bangunan pada hari 14. Gold dan stone berlebih setelah pembangunan selesai. Uji kembali setelah ada konten lanjutan dan pengeluaran untuk gear.

## Tampilan hero dan targeting

[Profil desktop](docs/heroStats.jpg) menampilkan kartu dan cerita dalam satu baris. Kolom kiri di bawahnya berisi progres, equipment dan stat, sedangkan kolom kanan berisi skill. Di [ponsel](docs/phoneStats.jpg) kedua kolom disusun vertikal. Angka hijau menunjukkan bagian dari total yang berasal dari gear dan kota, dibandingkan dengan nilai hero tanpa keduanya pada level dan rank yang sama. Buka All attributes untuk melihat kelompok Offense, Defense, dan Recovery & skills. Targeting menggunakan lingkaran berwarna tanpa nomor dan notifikasi teks.

## Profil Heroes · 18 Desember 2026

Nama pada kartu dipakai sebagai nama utama di [detail hero](docs/hero-profile.jpg) dan preview. Julukan tampil dengan label Title. Semua 27 hero mempunyai asal, sifat, cerita, dialog khas dan gaya bertarung. Profil enam hero original dilengkapi dengan cerita baru di [originals.js](src/originals.js). Dialog memakai ID hero di [roster.js](src/roster.js). Cerita ini dapat ditinjau lagi bersama pengembangan dunia game. Deskripsi serangan Ren dan counter Warrior disesuaikan dengan perilaku yang ada. Stat, combat dan save tetap sama.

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

Uji di Tank, Warrior, Assassin dan Archer membandingkan Power terendah tier lebih tinggi dengan Power tertinggi tier di bawahnya dalam class yang sama. Di Lv.20 A0 R0 tanpa gear, selisih 2★ terhadap 1★ sekitar 21–24%, sementara 3★ terhadap 2★ sekitar 13–23%. Dengan tujuh item Ashen per hero, selisih masing-masing sekitar 12–15% dan 8–15%. Power hanya merangkum HP, ATK dan DEF fisik. Skill, kecepatan dan peran tetap memengaruhi hasil pertarungan. Elian menambah pilihan Mage 4★. Support masih tersedia di 3★.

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

[Buka tampilan Daily](docs/daily.jpg). Biaya 20 stamina dibayar saat Start Battle. Menu otomatis memilih tier tertinggi, misalnya tier 2 setelah lantai 15. Tier lebih rendah tetap bisa dipilih. Stage dipilih acak dari Vanguard, Supply Run, Ambush dan Night Watch dengan susunan musuh per tier. Stage berbeda dari percobaan terakhir, termasuk saat Repeat. Mengedit party atau potion tidak mengubah stage yang sudah ditampilkan. Setiap kemenangan memberikan semua jenis hadiah di kolom bersangkutan, dengan jumlah yang diundi terpisah saat menang.

| Tier | Material · ore / stone / tomes / shards / herbs | Treasury · gold / gems | EXP per hero |
| --- | --- | --- | --- |
| 1 | 10–16 / 7–12 / 4–7 / 2–4 / 4–7 | 1.500–2.300 / 20–32 | 60 |
| 2 | 15–24 / 11–18 / 6–11 / 3–6 / 6–11 | 2.250–3.450 / 30–48 | 120 |
| 3 | 20–32 / 14–24 / 8–14 / 4–8 / 8–14 | 3.000–4.600 / 40–64 | 180 |
| 4 | 25–40 / 18–30 / 10–18 / 5–10 / 10–18 | 3.750–5.750 / 50–80 | 240 |

Material Epic tetap berasal dari boss Tower. Range gem Treasury kini diskalakan sama dengan resource lain (1× / 1,5× / 2× / 2,5× per tier).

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

- **Fatigue per hero** dimulai dari 0/100. Setiap Challenge Floor menambah +10 sekali untuk semua hero dalam party, baik menang, kalah, KO maupun mundur. Biaya disimpan saat masuk agar reload tidak menghapusnya. Meter kembali ke nol setelah 6 menit sejak percobaan Tower terakhir masing-masing hero. Waktu istirahat tetap berjalan saat game ditutup. Daily bebas fatigue.
- Pada 100/100, ganti hero yang lelah atau tunggu timer di Formation, detail hero dan briefing. Pergantian preset tidak mereset meter. Daily tetap dapat dimainkan berulang kali dengan stamina dan tidak mengubah waktu istirahat. Ini memberi pilihan farming saat hero inti beristirahat. Risiko terbesar pada akun baru adalah dua kekalahan berturut-turut saat belum ada cadangan. Pertimbangkan keringanan pada lantai awal bila ini sering menghentikan sesi bermain.
- **Auto potion** default Off untuk setiap percobaan. Di [briefing](docs/potion.jpg), pilih satu jenis dan ambang HP 10% atau 20%. Hero yang masih hidup sesudah menerima damage dan HP-nya berada pada atau di bawah ambang otomatis minum satu dosis jika stok ada. Maksimal dua dosis per hero per stage. Stok dibagi seluruh party, tanpa penggantian otomatis ke jenis lain. Dosis terpakai saat diminum, tetap habis bila kalah atau mundur, dan tidak dapat menghidupkan hero. Jumlah pemakaian muncul di bar MP, sisa stok di HUD dan ringkasan battle.

| Potion | Rarity | Pemulihan HP maks. | Workshop | Biaya |
| --- | --- | ---: | ---: | --- |
| Less Health Potion | Normal | 30% | 1 | 80 gold, 2 herbs |
| Half Health Potion | Rare | 50% | 2 | 180 gold, 4 herbs |
| Full Health Potion | Epic | 100% | 3 | 420 gold, 7 herbs |

### Summon, koleksi dan Gear

- Referensi pemain untuk tempo animasi adalah Wuthering Waves dan Genshin Impact. [Animasi summon](docs/flight.jpg) memiliki langit dan menara Skybound, lintasan komet per hasil, warna sesuai rarity, suara bertahap, [reveal hero](docs/arrival.jpg), Skip dan dukungan reduced motion. [summon.js](src/summon.js) menyimpan hasil sebelum animasi agar Skip atau reload tidak mengulang undian.
- **Satu hero per identitas.** Summon ulang memberi satu fragment hero itu. Buka Inventory atau Heroes → Resonance untuk memakai 1, 1, 2, 2, dan 3 fragment untuk R1 sampai R5. Setelah rank dan stok cukup untuk R5, hasil tambahan memberi 3 × bintang Star shards. Nama bebas nomor salinan. Party mendukung hingga lima hero berbeda.
- Heroes menggunakan lima kartu per baris dengan tinggi area tetap saat filter berubah. Formation memakai kartu penuh, lima per baris, filter class, label Front/Back, tap dan drag. Gear memakai ikon helm Skyward. Back dari equipment kembali ke Gear bila masuk lewat Gear, atau ke detail hero bila masuk lewat Heroes.
- [Blacksmith → Epic](docs/moonforge.jpg) menampilkan pilihan tema, class, slot, resep kompatibel, biaya, jumlah yang dimiliki dan sumber material. Satu material boss yang sesuai dibutuhkan per item. Tiap kelipatan 10 membuka sumber material untuk set berikutnya. Set dihitung per hero dan tema berdasarkan slot berbeda. [Memasang tujuh](docs/equippedSet.jpg) mengaktifkan keempat bonus sekaligus. ATK memengaruhi serangan fisik, magic dan healing. DEF memengaruhi kedua pertahanan.

| Set | Lantai dan material | 2 bagian | 3 bagian | 5 bagian | 7 bagian |
| --- | --- | --- | --- | --- | --- |
| Greenveil | 10 · Verdant acorn | HP +10% | ATK +6% | DEF +9% | Kecepatan +8% |
| Redrock | 20 · War tusk | DEF +12% | HP +14% | ATK +9% | DEF +11% |
| Fanghollow | 30 · Venom fang | Kecepatan +7% | ATK +9% | HP +14% | ATK +11% |
| Moonfrost | 40 · Frost heart | DEF +15% | HP +16% | ATK +12% | Kecepatan +12% |
| Ashen | 50 · Ember shard | ATK +10% | Kecepatan +8% | HP +16% | ATK +16% |
| Skyward | 60 · Crown core | HP +18% | ATK +12% | DEF +18% | ATK +18% |

**Migrasi save lokal.** v4 → v5 memperkirakan sisa garansi dari penghitung lama dan riwayat hero 3★ yang masih bisa dikenali karena versi lama tidak mencatat total pull. Gear lama mengikuti class pemilik, dengan resep Tank untuk item tanpa class dan tanpa pemilik. Epic lama menjadi Skyward dan Unique menjadi Epic Ashen. v5 → v6 menggabungkan salinan ke ID paling awal, mempertahankan level dan EXP terbaik serta nilai tertinggi untuk skill, Ascension dan Resonance. Salinan tambahan dan investasi R sisanya dikreditkan sebagai fragment hingga batas R5 lalu menjadi shards. Level, gold dan tomes dari dua salinan tidak dijumlahkan. Avatar dan ketiga preset dipetakan ulang. Gear masuk ke slot kosong atau kembali ke tas jika bentrok. Stok Vitality, Focus dan Fury lama dikonversi 1:1 menjadi Less, Half dan Full. Save lama tidak direset ke starter.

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
| 4★ | Banner empat bintang, efek Light, aksen enam nada dan penanda area Solar Crown. |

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
| Astral Star wand, Grimoire, Mana focus | Mage, Support |
| Dawn Scepter, Sacred orb, Sun pendant | Mage, Support |
| Gear class lain termasuk armor | Hanya class asal resep |
| Gear lama tanpa class | Mengikuti class pemilik saat migrasi atau resep Tank bila tidak dipakai |

Pilih class calon pemakai di [Blacksmith](docs/shared.jpg) untuk melihat seluruh resep yang cocok. Contoh Warrior bisa membuat Lion Battle axe atau Bastion Sentinel sword di Main Hand. Gear yang dibagikan mempertahankan stat dan bonus resep asal, misalnya pedang Bastion tetap memberi Physical DEF pada Assassin. Filter Gear, label, pemilihan penerima, drag and drop dan validasi transaksi memakai aturan yang sama. Saat menyeret, sasaran yang tidak sesuai diredupkan. Item yang ditolak tetap pada pemilik semula. Ikon, outfit dan battle sprite hero tetap independen dari gear.

Aturan baru berada di [economy.js](src/economy.js) melalui `sharedGear`, `gearClasses` dan `recipesFor`. Kunci resep tetap memakai kombinasi role dan slot. Pengaturan visual dan musik ada di [abilities-fx.js](src/abilities-fx.js), [battle-fx.js](src/battle-fx.js), [music.js](src/music.js) dan [audio.js](src/audio.js). Tier 5★ belum aktif.

## 03 · Tower Content

Tower berisi 60 lantai. Gunakan **Enter Tower → Floors** untuk memilih ulang lantai terbuka. Layar persiapan menampilkan tujuan, musuh, hadiah aktual, EXP dan potion. Setelah lantai 60 peta tetap dapat dimainkan ulang.

| Lantai | Tema | Miniboss Survival | Boss | Pengawal |
| --- | --- | --- | --- | --- |
| 1–10 | Greenveil Woods | Goblin Hexer | Grimjaw, The Goblin Lord | 2 Goblin Raider |
| 11–20 | Redrock Pass | High Priest | Kragor, The Orc Warchief | Orc Grunt dan Orc Archer |
| 21–30 | Fanghollow Cave | Broodmother | Vesperfang, The Cave Serpent | 2 Cave Viper |
| 31–40 | Moonfrost Sanctum | Snow Priest | Winter Regent | 2 Frostguard dan Snow Priest |
| 41–50 | Ashen Caldera | Pyre Seer | Ember Sovereign | Basalt Hulk dan Pyre Seer |
| 51–60 | Skyward Citadel | Lich | Dread Knight | Citadel Tank dan Lich |

Ada 42 varian musuh termasuk enam boss dan satu summon. Peta menandai grade tertinggi tiap lantai. Bingkai HP memakai perak untuk Normal, biru muda ◆ untuk Elite, ungu ◆◆ untuk Miniboss dan emas ◆◆◆ untuk Boss. [Formasi](docs/combat.md#aturan-formasi-lantai-boss) menempatkan boss di tengah, Mage, Support dan Archer di belakang serta pengawal lain di depan.

Sepuluh tujuan tetap tersedia. Survival muncul di tengah tiap babak dengan satu Miniboss di gelombang awal. Selain Boss Battle dan Elimination ada Hunt, Elite Hunt, Retrieval, Defense tanpa korban, Silence untuk membunuh healer, Sealed tanpa ultimate dan Blitz berbatas waktu.

### Tabel reward dan farming

Satu babak berisi 10 lantai. Dalam tabel ini `c` bernilai 0 hingga 5 sesuai urutan babak. Hadiah yang berlaku bersamaan dijumlahkan.

| Sumber | Pertama kali menang | Pengulangan |
| --- | --- | --- |
| Semua lantai | 1,4× gold dasar dan 100 × (c+1) gems | Gold dasar `185 + 38 × lantai` dengan bonus 10% per level Airship Dock |
| Material umum | Ore dan stone masing-masing 2+c, tambahan 1 ore untuk tantangan, herbs 1+c, tomes 1+c | Sama, tomes hanya di kelipatan 3 |
| Kelipatan 3 | Gear Rare untuk class hero pertama dalam formasi, Epic bila boss | Tidak memberi gear tambahan |
| Kelipatan 5 | 3+c Star shards | 10 gems untuk lima replay berhadiah pertama per hari dan 3+c Star shards |
| Kelipatan 10 | 2 material boss, 1 gear Epic dan tier Daily baru hingga lantai 30 | 1 material boss |
| Daily | 20 stamina per percobaan, 60 × tier EXP dasar per hero | Material atau Treasury bisa diulang selama stamina cukup |

Tower bebas stamina. Tier Daily 1, 2, 3, 4 tersedia sejak awal dan sesudah menyelesaikan lantai 10, 20, 30. Stamina pulih satu setiap lima menit hingga 120. Hadiah quest setiap kelipatan 10 sampai lantai 60 bisa diklaim sekali.

[Grimjaw](docs/tower-10.jpg) · [Kragor](docs/tower-20.jpg) · [Vesperfang](docs/tower-30.jpg) · [Winter Regent](docs/tower-40.jpg) · [Ember Sovereign](docs/tower-50.jpg) · [Dread Knight](docs/tower-60.jpg)

Arena boss mengikuti identitas boss di `src/tower.js`. Latar khusus tampil saat persiapan dan pertarungan. Debu emas, salju dan bara mengikuti waktu simulasi dan dinonaktifkan saat Reduce Motion aktif. [Sumber dan prompt arena](docs/art.md#arena-khusus-boss). Tes pemilihan arena lulus, termasuk pengecekan latar Daily. Tampilan Chrome diperiksa di desktop dan ponsel.

## 04 · Progression and Economy

Pengguna meminta progres berbasis farming, gacha, gear khusus class bergambar dan berdeskripsi, crafting di Blacksmith dan Alchemy Workshop, pembangunan Floating City, drag and drop, serta upgrade hero dengan efek dan informasi lebih jelas. Angka berikut merupakan pilihan awal implementasi untuk diuji.

- **Hero awal.** Profil baru mendapat 2 hero 1★ sebagai starter, yaitu **Dain** (Warrior) dan **Fenna** (Archer), dengan formasi awal keduanya. Alden, Lyra, Kael, Selene, Aria dan Ren semuanya 3★ permanen dan tersedia melalui Summon. Kartu yang belum dimiliki bisa ditinjau di Heroes.
- **Summon.** Profil baru mulai dengan 0 gems. Biaya 100 per tarikan, pilihan ×1 atau ×10. Peluang dasar 1★ 69%, 2★ 25%, 3★ 5%, 4★ 1%. Peluang antarhero setara dalam rarity masing-masing. Setiap tarikan ke-10, 20, 30 dan seterusnya memberi hero acak 3★ (99%) atau 4★ (1%). Mendapat hero langka lebih awal tidak mereset hitungan. Save lama melanjutkan garansi yang belum selesai atau memulai siklus baru. Tidak ada transaksi uang asli.
- **Heroes.** Detail menunjukkan biaya dan hasil berikutnya, termasuk level, skill, cap, pertumbuhan dan jumlah fragment yang bisa digunakan. Efek cahaya dan suara menandai keberhasilan. Level hanya bertambah melalui EXP dari kemenangan di Challenge Floor dan Daily. Hero Lodge memberi tambahan 5% EXP per level bangunan. Dari level skill n, kalikan n + floor((n−1)² / 4) dengan 0,90 untuk Active, 1,20 untuk Ultimate dan 0,65 untuk Passive, lalu bulatkan ke atas dan tambah 1. Total sampai Lv.15 masing-masing 297, 390 dan 220 tomes (907 per hero). Dua upgrade pertama bebas syarat level. Setelah itu, level hero minimal ceil((n−2) × cap A5 / 12). Upgrade lama tetap berlaku. Damage atau heal skill bertambah 15% dari nilai dasar per level, durasi ultimate Tank bertambah 0,3 detik. Pengali dasar 1★ / 2★ / 3★ / 4★ sebesar 100% / 115% / 132% / 152%, dengan growth per level 8,2% / 8,7% / 9,2% / 9,7% di A0.
- **Formation.** Seret hero dari cadangan ke posisi tujuan atau tukar dua slot. Bisa juga ketuk posisi lalu pilih hero. Tiga preset tetap tersimpan.
- **Inventory** menampilkan wallet, material dan potion beserta gambar, kegunaan dan sumber. **Gear** menggantikan Forge di menu utama. Filter class lalu seret item ke portrait. Di **Heroes → Equipment**, seret gear yang cocok ke slotnya atau ketuk item untuk membandingkan, memasang atau memindahkannya. Gear yang diganti kembali ke Gear. Senjata dan off hand memakai ikon per class. Beberapa slot armor dan aksesori berbagi ikon.
- **City → Blacksmith → Craft gear.** Tersedia 42 kombinasi class dan slot. Normal, Rare dan Epic memerlukan Blacksmith level 1, 2 dan 3. Level 4 memberi diskon gold 10%. Unique dinonaktifkan. Pilih Epic untuk melihat enam set babak dengan 42 kombinasi per set.
- **Floating City → Vacant land.** Pilih lahan, pratinjau bangunan lalu tekan Build. Profil baru punya Town Hall dan Blacksmith. Naikkan Town Hall untuk membuka fasilitas lain. Masing-masing dari sembilan bangunan punya empat level. Pilih bangunan untuk melihat manfaat dan kebutuhan konstruksi.
- **Alchemy Workshop.** Buat Less, Half atau Full Health Potion. Pilih jenis dan batas HP pada briefing. Biaya dan mekanik ada di bagian Fatigue dan auto potion.

[Blacksmith](docs/blacksmith.jpg) · [Kota lengkap](docs/fullCity.jpg) · [Prompt dan lokasi aset baru](docs/tower-art.md)

## Konteks untuk ChatGPT Web · Character System v0.4

**Keputusan pengguna, 17 Desember 2026.** Pertahankan keenam hero original. Gelombang pertama mencakup 11 pendatang 1★. Permintaan sebelumnya menambahkan seluruh set kartu, motion dan actions yang disediakan di folder 1star dan 2star. Kartu berikutnya memakai kamera setinggi mata, posisi tengah. Simpan permintaan, keputusan, usulan pengembang, hasil uji, dan pekerjaan tertunda di README ini pada setiap sesi agar konteks mudah dipindah ke ChatGPT Web.

**Target produk.** RPG fantasi PvE single-player berbasis browser, akun dan cloud save, party maksimal lima hero, auto battle real-time dengan skill manual, animasi chibi anime 2D tampak samping. Hero dipanggil dari beragam dunia. Gunakan budaya fantasi dengan pengaruh linguistik beragam tanpa menyamakan asal hero dengan negara nyata. Gacha lokal sudah tersedia sesuai permintaan fase 04. Monetisasi belum diterapkan.

**Status implementasi.** 27 definisi aktif, terdiri dari 6 original, 11 Common Folk, 8 Mercenaries dan 2 Elite. Keenam original adalah 3★ yang dapat diperoleh dari Summon sejak awal, termasuk Ren. Distribusi target awal 36 pendatang di bawah belum menghitung tambahan Elian dan Arthur. Selene 3★ kelak harus punya ID berbeda dari `original-selene`.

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

- Buka [pilihan prompt 11 hero](docs/hero-prompts.html) di browser dari folder proyek. Pilih hero, lalu tekan **Salin prompt** untuk satu gambar atau **Unduh 5 prompt** untuk mendapatkan Markdown per hero. Contoh siap unggah ke ChatGPT Web tersedia di [brann-prompts.md](docs/brann-prompts.md).
- Mulai dari Brann. Buat `card.png` sebagai ilustrasi HD terpisah, kamera tengah sejajar mata. Pilih satu hasil sebagai acuan wajah dan pakaian untuk `idle.png`. Gunakan ulang model chibi tersebut saat membuat `run.png`, `attack.png`, dan `actions.png`. Kerjakan satu gambar per permintaan. Pertahankan desain setelah disetujui.
- Lima prompt per hero menghasilkan arahan untuk satu kartu, satu model chibi, enam frame lari, enam frame serang dan empat pose reaksi. Lembar sprite adalah kumpulan gambar diam yang nantinya dimainkan oleh Canvas. Ukuran, detail alat kerja, pose dan latar dalam prompt merupakan usulan visual awal. [Panduan aset](docs/art.md) menjelaskan urutan frame dan pengemasan sebelum integrasi.
- [hero-prompts.js](docs/hero-prompts.js) memadukan identitas dari [roster.js](src/roster.js) dengan arahan artistik. Saat menyalin halaman offline, sertakan kedua file JS beserta struktur foldernya atau unduh Markdown saja. Uji Chrome mencakup 55 prompt berbeda, salin, unduh, tautan langsung dan lebar layar 360 piksel. Format sumber aktual berbeda dari template awal, lihat panduan pengemasan di atas.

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

- `originStar` permanen pada definisi yang dibekukan. Tidak ada field bintang di instance atau fitur Star Evolution. A0–A5 dan R0–R5 terpisah.
- Biaya ke level berikutnya dalam EXP = `100 + 20 × (level − 1)`. Kemenangan Tower termasuk replay memberi `30 + 5 × lantai`, Daily memberi `60 × tier` untuk tiap hero dalam formasi yang belum mencapai cap. Cadangan tidak menerima EXP. Sisa EXP dibawa ke level berikutnya sampai cap, lalu dibuang. Hero Lodge menambah bonus EXP sebelum pembulatan. Adventurer tetap mendapat 25 XP terpisah per kemenangan.
- Ascension dapat dilakukan sebelum cap. Untuk rank tujuan r, biaya `250 × r × (r+1) × originStar` gold dan `2 × originStar + r × (r−1) / 2` shards. Tiap rank menambah 4% pada pertumbuhan per level. Tambahkan sumber daya lain lewat `progression.ascensionCost`. Tidak ada unlock passive tambahan pada milestone untuk tahap ini.
- Resonance membutuhkan total sembilan fragment dengan heroDefinitionId yang sama (1/1/2/2/3). R1–R5 menambah 1–5% pada atribut inti sebelum gear dan bonus kota. Level, A dan bintang tidak ikut naik.
- STR berkontribusi ke Physical ATK/DEF. INT berkontribusi ke Magic ATK/DEF, Max MP dan Healing Power. Setiap hasil = basis + atribut × koefisien class. `classScaling` mengatur koefisien. HP, kecepatan serang, regen, crit, akurasi, evasion, healing bonus, shield strength, cooldown reduction dan threat memiliki basis serta growth sendiri. Power pada UI tetap estimasi lama.
- Skill fisik, magic, heal dan shield merujuk statistik sesuai jenis. Ketiga skill naik terpisah dengan tomes sampai level 15. Assassin memakai `classAI` untuk prioritas Support/Healer → Mage → Archer → lainnya, dengan jalur flank. Taunt, bodyguard, intercept, zona proteksi serta aturan boss dapat mengubah sasaran. Prioritas ini mencakup Snow Priest, Rimecaller, Pyre Seer dan Bone Archer. Ultimate Ren tetap mengincar HP terendah.
- Tujuh slot tetap Main Hand, Off Hand, Helmet, Chest, Legs, Boots, Accessory. Gear memengaruhi stat, kalkulasi dan panel item. Ilustrasi, kostum, dan sprite konsisten setelah gear diganti.

| Rarity | A0 | A1 | A2 | A3 | A4 | A5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1★ | 20 | 25 | 30 | 35 | 40 | 45 |
| 2★ | 25 | 30 | 35 | 40 | 45 | 50 |
| 3★ | 30 | 35 | 40 | 45 | 50 | 55 |
| 4★ | 35 | 40 | 45 | 50 | 55 | 60 |
| 5★ | 40 | 45 | 50 | 55 | 60 | 65 |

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

- Enam class, 27 hero, level, Ascension A0–A5, Resonance R0–R5, dan skill upgrade. Angka biaya, hadiah, dan keseimbangan masih untuk uji coba.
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

First clear memberi 100 gems per lantai pada bab pertama, naik 100 setiap 10 lantai hingga 600. Total 21.000 gems untuk 60 lantai. Replay tetap seperti sebelumnya. Gems Treasury digandakan untuk tiga kemenangan pertama per hari. Tombol + Gold dan Gems mengarahkan ke Daily. Penukaran gems untuk gold dan stamina dihapus.

First Steps memberi tambahan 1 Stamina Tonic. Second Wind memberi 1 tonic setiap hari setelah menang satu Daily dungeon. Klaim di Quests, gunakan melalui + Stamina untuk memulihkan hingga 60 dengan batas 120. Save lama mulai dengan stok 0 dan tidak mengulang hadiah yang sudah diklaim.

Tes game dan progression lulus 70/70. Uji Chrome portrait melalui node tests/rewards.cjs memeriksa akses Daily, klaim, reload, reset harian dan refill. Dampak ke kecepatan summon perlu playtest. Simulasi anggaran lama mendahului revisi ini.
