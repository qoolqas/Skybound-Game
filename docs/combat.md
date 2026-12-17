# 01. Combat System — Skybound Spire

Versi prototipe. Angka di bawah adalah parameter awal untuk playtest. [Lihat contoh Auto dan pertahanan depan di lantai 10](boss-battle.webp).

## Pengalaman bermain

Pemain menyiapkan dua slot depan dan tiga belakang. Setelah battle dimulai, semua unit bergerak dan menyerang sendiri. Pemain memilih kapan memakai MP untuk skill dan kapan menghabiskan energi ultimate. Taunt yang terlalu cepat bisa habis sebelum serangan berat. Taunt yang terlambat tidak menghentikan anak panah yang sudah lepas.

Coba lantai 2 dua kali dengan party awal. Pertama, biarkan Dire Wolf mengejar Aria. Amati Alden berbalik dan Kael menahan goblin. Kedua, aktifkan Shield Bash saat serigala melewati garis depan. Perhatikan jalur baliknya dan perubahan jumlah target di kartu Kael.

## Waktu dan posisi

- Simulasi berjalan per 1/60 detik. Kecepatan 2× mempercepat simulasi, termasuk regenerasi dan cooldown. Pause menghentikan simulasi. Efek slow motion saat ultimate dan benturan besar berlaku untuk semua unit.
- Arena logis berukuran 1200 × 580. Titik kaki berada dalam batas x 70–1130 dan y 300–520. Jarak dihitung dari kedua titik kaki. Semua unit bergerak dengan kecepatan dan arah masing-masing. Pemisahan area pijakan mengurangi tumpang tindih. Unit dapat berpapasan dan mengapit.
- Slot menentukan titik masuk, jalur pendekatan, dan prioritas musuh. Tank memprioritaskan garis depan. Warrior bisa berbalik untuk mengejar flanker. Assassin memprioritaskan Support/Healer, Mage, lalu Archer. Jalur flank bisa dipatahkan oleh taunt, penjaga, intercept, zona proteksi, atau aturan boss. Archer, Mage, dan Support menunggu 0,65 detik saat pembukaan lalu menahan posisi selama target dalam jangkauan. Ketika dikejar musuh melee dalam jarak 192 unit, hero yang terancam bisa mundur hingga 48 unit setiap 4 detik.
- Setiap hero 1★ dan 2★ pendatang memiliki motion dan actions tersendiri. Setiap hero memiliki enam frame lari yang mengikuti jarak tempuh dan enam frame serangan yang mengikuti fase persiapan, kontak, dan pemulihan. Pivot mengikuti pinggul dan garis tanah. Posisi render diinterpolasi di antara tick simulasi.
- Serangan dasar memerlukan jangkauan. Persiapan serangan memakan 0,19 detik untuk melee hero, 0,23 untuk ranged hero, 0,39 untuk musuh biasa, dan 0,95 untuk serangan berat boss. Jika target mati atau bergerak lebih dari 48 unit di luar jangkauan saat dilepas, serangan dibatalkan. Proyektil tiba setelah 0,14–0,62 detik sesuai jarak. Stun dapat memutus persiapan serangan.
- Skill dan ultimate manual dapat memotong persiapan serangan dasar. Durasi aksi masing-masing 0,42 dan 0,74 detik. Skill ofensif dapat dipakai dari jauh, dengan waktu tempuh tambahan untuk serangan tunggal di luar jangkauan. Kontrol tetap aktif untuk hero lain.

## Stat awal dan sumber daya

Tabel ini memuat enam hero original. Nilai HP, ATK, dan DEF adalah nilai 3★ level 1 tanpa equipment dan bonus kota. Lihat [Character System v0.4](../README.md) untuk hero 1★ dan progres. Interval dan cooldown dalam detik, kecepatan dalam unit per detik.

| Hero | Class | HP / ATK / DEF | Crit | Interval | Jarak | Kecepatan | MP skill | CD | MP/detik | CD parry |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kael | Tank | 768 / 24 / 24 | 5% | 1,80 | 136 | 228 | 24 | 8 | 3 | 3,6 |
| Alden | Warrior | 554 / 36 / 15 | 14% | 1,45 | 130 | 246 | 25 | 5 | 3 | 5 |
| Lyra | Archer | 367 / 34 / 9 | 19% | 1,25 | 720 | 162 | 24 | 4 | 3 | — |
| Selene | Mage | 337 / 46 / 7 | 10% | 2,00 | 655 | 144 | 40 | 8 | 4 | — |
| Aria | Support | 412 / 24 / 11 | 6% | 1,70 | 710 | 156 | 32 | 6 | 4 | — |
| Ren | Assassin | 412 / 40 / 10 | 24% | 1,35 | 121 | 310 | 30 | 5 | 3 | — |

MP mulai dari 60 ditambah 10 per level Alchemy Workshop, maksimal sesuai Max MP dari basis dan INT (100 pada level awal). Skill menghabiskan MP dan memulai cooldown saat diterima. Energi mulai dari 0, bertambah 17 saat melepas basic, 10 saat terluka, dan 28 saat parry. Ultimate memakai 100 energi tanpa MP dan tidak mereset cooldown skill.

## Perhitungan

1. Untuk setiap stat dasar, tambahkan growth × (level − 1) × (1 + 0,04 × rank A) dan bonus pasif. Atribut inti menerima bonus Resonance hingga 5%. Tambahkan kontribusi STR ke ATK/DEF fisik dan INT ke ATK/DEF magic, healing power serta Max MP. Tambahkan gear, bonus kota dan set, kemudian bulatkan. Scaling HP dan ATK musuh memakai `1 + 0,14 × (lantai − 1)`. Setelah lantai 10, tambahkan 0,32 pada pengali HP dan 0,236 pada pengali ATK untuk setiap lantai tambahan.
2. Damage mentah adalah ATK × pengali serangan × buff. Damage dan healing dari skill dan ultimate mendapat faktor `1 + 0,15 × (level skill − 1)`. Crit per hit memberi 1,6×. Serangan berat boss memberi 2×.
3. Mitigasi DEF memakai `100 / (100 + 2 × DEF)`. Kalikan lagi dengan 0,35 jika dilindungi Aegis Wall, 0,5 untuk Kael selama taunt, dan 0,48 untuk Dread Knight selama armor aktif. Bulatkan ke bilangan terdekat, minimal 1 dan maksimal sisa HP. Parry diperiksa lebih dahulu dan membatalkan seluruh damage hit tersebut.
4. Contoh serangan 60 ke Kael dengan DEF 21, tanpa buff dan ketika parry cooldown, menghasilkan 42 damage. Saat taunt aktif hasilnya 21.

## Skill dan ultimate

| Hero | Skill | Ultimate |
| --- | --- | --- |
| Kael | Shield Bash 2,5×, tarik hingga tiga musuh dan kurangi damage masuk 50% selama 5 detik | Mitigasi party 65% selama 7 detik |
| Alden | Dua hit masing-masing 1,5×, counter 1,5× saat terluka selama 4 detik | Crimson Storm 5× ke semua musuh |
| Lyra | Dua hit masing-masing 1,5× ke musuh dengan persentase HP terendah | Arrow Rain 5× ke semua musuh |
| Selene | Starfall 1,65× ke semua musuh dan stun 1,4 detik | Eclipse 5× dan stun 3 detik |
| Aria | Heal 6× Healing Power ke rekan hidup dengan persentase HP terendah | Heal 10× Healing Power semua rekan hidup dan buff damage 40% selama 7 detik |
| Ren | Ambush 4× ke target belakang | Nightfall 11× ke musuh dengan persentase HP terendah |

## Auto-parry dan threat

Hanya Tank dan Warrior menangkis. Ketika hit masuk dan cooldown siap, hero tersebut menangkis satu hit, memperoleh energi, dan membalas 1,45× ATK jika penyerang masih hidup. Armor Dread Knight terbuka selama 6 detik bila serangannya ditangkis. Serangan kedua, termasuk hit lain pada tick yang sama, tetap bisa melukai hero itu. Tidak ada tombol parry party.

Setiap monster menyimpan threat sendiri per hero, dibatasi 420. Damage nyata menambahkan 1,5 kali damage untuk Tank atau 0,72 kali untuk class lain. Heal efektif menambah 0,28 kali jumlah pemulihan ke semua musuh hidup. Threat turun secara eksponensial dengan laju 0,17 per detik.

Kael menahan hingga dua penyerang secara pasif. Dalam radius 282 unit dengan selisih vertikal di bawah 122, Kael menarik melee biasa. Flanker tetap dapat mencari celah. Shield Bash meningkatkan kapasitas menjadi tiga selama 5 detik dan menambah 65 threat pada musuh yang ditarik. Prioritas diberikan kepada boss lalu flanker saat taunt. Jika Kael sendirian, semua musuh tetap bisa menyerangnya.

Target yang hendak dicapai dan hero yang menghalangi jalur dihitung terpisah. Tank dan Warrior di slot depan bisa mencegat melee biasa. Dread Knight memukul hero yang menghalangi jalurnya, termasuk saat hendak mengejar backline. Serangan berat langsung menghasilkan 2× ATK. Jika dicegat, penghalang menerima 1,6× ATK dan gelombang susulan menuju target awal dengan 0,65× ATK. Parry penghalang membatalkan keduanya.

AI hero mengevaluasi target setiap 0,18 detik, musuh sekitar 0,12 detik, dan keduanya memperbarui pilihan saat target gugur. Skor target saat ini mendapat bonus 38 pada AI monster agar tidak terlalu sering berbalik.

- Musuh biasa memberi bobot −0,42 per unit jarak, +88 untuk slot depan, +42 untuk Tank.
- Dire Wolf, Bone Archer, dan serangan berat Dread Knight memakai −0,12 per unit jarak, +215 untuk slot belakang, dan sampai +110 sesuai persentase HP yang hilang. Wolf memberi +47 ke Support dan Archer memberi +47 ke Mage.
- Dread Knight menyelingi serangan biasa dan berat. Setiap serangan ketiga ia memanggil serigala bila ada tempat.

## Battle UI

- Tombol Auto di samping kecepatan mengatur pemakaian skill dan ultimate. Pilihan ini tersimpan lokal, awalnya nonaktif. Ultimate siap pakai diutamakan. Aria menunggu HP terendah di bawah 79% untuk memakai Holy Light. Input manual tetap tersedia selama Auto aktif.
- Top DPS menampilkan tiga hero dengan damage efektif tertinggi. DMG menghitung total HP musuh yang dikurangi, termasuk counter dan tanpa kelebihan damage saat musuh mati. DPS dihitung dari DMG dibagi waktu simulasi sejak battle dimulai. Jeda tidak dihitung. Urutan kartu kontrol tetap mengikuti formasi.
- Kartu bawah menampilkan HP, MP, biaya atau sisa cooldown skill, dan persentase energi. Ikon perisai menunjukkan auto-parry yang siap atau sisa cooldown pribadi. Berlian merah menghitung musuh yang menarget hero.
- Garis merah putus-putus dan lingkaran menandai sasaran selama persiapan serangan musuh. Angka dengan tanda seru menandai crit.
- Tombol 1–5 memakai skill sesuai urutan kartu, Shift + 1–5 memakai ultimate. Esc membuka rincian target. Layar hasil merangkum damage efektif, heal efektif, dan jumlah parry.
- Aturan ada di `src/combat.js`, definisi karakter di `src/characters.js`, stage di `src/model.js`, kontrol di `src/battle-ui.js`, dan rendering di `src/battle-fx.js`.

