# Tower 1–60

Enam babak memakai struktur 10 lantai. Pilih **Enter Tower → Floors** untuk replay. Buka **Enemy stats** di briefing untuk melihat nilai akhir setiap jenis musuh, faktor lantai dan pengali grade. Tombol **Epic** di Blacksmith menunjukkan asal material dan selisih stat resep terhadap babak sebelumnya.

| Lantai | Tema | Miniboss Survival | Boss | Pengawal |
| --- | --- | --- | --- | --- |
| 1–10 | Greenveil Woods | Goblin Hexer | Grimjaw, The Goblin Lord | 2 Goblin Raider |
| 11–20 | Redrock Pass | High Priest | Kragor, The Orc Warchief | 2 Orc Grunt, Orc Archer, Orc Priest |
| 21–30 | Fanghollow Cave | Broodmother | Vesperfang, The Cave Serpent | 2 Cave Viper, Crystal Bear, Silkspitter, 2 Gloom Bat |
| 31–40 | Moonfrost Sanctum | Snow Priest | Winter Regent | 2 Frostguard, Glacier Guard, Rimecaller, Frostfang, Snow Priest |
| 41–50 | Ashen Caldera | Pyre Seer | Ember Sovereign | Basalt Hulk, 2 Cinder Imp, 2 Ash Prowler, 2 Pyre Seer |
| 51–60 | Skyward Citadel | Lich | Dread Knight | Citadel Tank, 2 Spire Sentry, 2 Sky Griffin, Bone Archer, Lich |

- Lantai 5, 15, 25, 35, 45 dan 55 memakai Survival selama 30, 50, 60, 70, 80 dan 90 detik. Mulai F15, bala bantuan tiba tiap 15, 13, 11, 10 dan 8 detik dengan batas 6, 7, 8, 9 dan 9 musuh aktif. Hanya gelombang pertama yang memiliki Miniboss.
- Boss melee di tengah, Winter Regent di belakang. Kematian boss langsung menentukan kemenangan. Lich memiliki satu slot summon di F60. [Formasi dan jangkauan](combat.md#aturan-formasi-lantai-boss).
- Goblin dan Dire Wolf membuka Greenveil bersama. Goblin Shaman dan Thornbark melengkapi hutan. Redrock menambahkan Orc Priest dan Redrock Rhino. Fanghollow menyertakan Gloom Bat, Crystal Bear dan Silkspitter. Spire Sentry dan Sky Griffin mengisi peran melee dan flanker di Citadel.
- Grimjaw, Kragor dan Vesperfang memakai ukuran gambar 124% dari skala boss biasa. Jangkauan serangan dan posisi kaki tetap ditentukan oleh simulasi. Ada 16 atlas gerak baru dan tiga varian Miniboss dengan warna berbeda. [Sumber dan prompt](tower-art-60.md).

## Stat monster

Tabel di `src/tower.js` menyimpan basis per spesies. `monsterStats` di `src/combat.js` dipakai bersama oleh briefing dan simulasi. HP dan ATK dibulatkan sekali sesudah mengalikan basis, faktor lantai dan grade. DEF menjumlahkan basis, tambahan lantai dan tambahan grade. Kecepatan dan rentang serangan mengikuti spesies.

| Grade | HP | ATK | DEF |
| --- | ---: | ---: | ---: |
| Normal | ×1 | ×1 | +0 |
| Elite | ×1,40 | ×1,08 | +2 |
| Miniboss | ×2,60 | ×1,22 | +4 |
| Boss | ×8,40 | ×1,92 | +6 |

Sebelum kurva tambahan, lantai 1 memakai faktor 1 untuk HP dan ATK. Tiap langkah menambah faktor sesuai babak tujuan. Contohnya faktor HP lantai 10 sebesar 2,26 naik ke 2,54 pada lantai 11. DEF bertambah 2 setiap memasuki babak baru.

| Babak | Tambahan HP per langkah | Tambahan ATK per langkah | HP / ATK akhir babak | Tambahan DEF | Ward | Stat boss akhir HP / ATK / DEF |
| --- | ---: | ---: | --- | ---: | ---: | --- |
| Greenveil | 0,14 | 0,13 | 2,26 / 2,17 | 0 | 8% | 11.770 / 308 / 18 |
| Redrock | 0,28 | 0,20 | 5,06 / 4,17 | 2 | 10% | 31.009 / 649 / 26 |
| Fanghollow | 0,42 | 0,20 | 9,26 / 6,17 | 4 | 12% | 80.332 / 985 / 26 |
| Moonfrost | 0,56 | 0,20 | 14,86 / 8,17 | 6 | 15% | 136.110 / 1.293 / 29 |
| Ashen | 0,70 | 0,20 | 21,86 / 10,17 | 8 | 20% | 290.283 / 2.337 / 36 |
| Skyward | 0,84 | 0,20 | 30,26 / 12,17 | 10 | 22% | 423.969 / 4.196 / 32 |

Kolom faktor di atas adalah basis sebelum kurva babak. Setelah F10, HP juga dikalikan 1,007^d dan ATK 1,00385^d. Nilai d adalah lantai dikurangi 10 untuk boss dan 55% dari nilai itu untuk unit lain. roomBudget di src/combat.js membagi ulang kekuatan ruangan F30–60 untuk mengimbangi tambahan pengawal. Kolom stat terakhir sudah mencakup semua faktor.

Ward aktif sekali di ambang 50% HP. Pecahkan dalam 4 detik untuk mencegah damage area ganda. Daily mempertahankan empat tier dan kurva terpisah.

## Equipment Epic

Mulai lantai 20, setiap bagian inti Epic dari babak sebelumnya atau lebih tinggi memberi +5% damage ke boss dan −5% damage dari hit ultimate boss. Maksimal dua slot, total +10% dan −10%. Bonus tidak berlaku pada pengawal, serangan biasa, racun susulan, lantai nonboss atau Daily. Set lama tetap memberi stat dan bonus set. Lihat [hasil balancing akun baru](boss-balance.md).

Satu tier per 10 lantai, dengan enam class, enam slot inti dan dua aksesori per set. Boss memberi satu Epic sesuai class hero pertama dalam formasi saat kemenangan pertama, plus dua material. Replay memberi satu material. Blacksmith Lv.3 memerlukan satu material yang cocok, gold sebesar 900 + 30 × lantai boss, serta ore sebesar 12 + 0,4 × lantai boss. Tambahkan 2 ore untuk Main Hand dan Off Hand. Blacksmith Lv.4 memberi diskon gold 10%.

| Tier | Set | ATK tangan atau aksesori | ATK armor | DEF helm, dada, kaki | HP dada, kaki, sepatu, aksesori |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | Greenveil | 10 | 2 | 5 | 70 |
| 2 | Redrock | 13 | 3 | 7 | 91 |
| 3 | Fanghollow | 16 | 4 | 8 | 112 |
| 4 | Moonfrost | 19 | 5 | 10 | 133 |
| 5 | Ashen | 22 | 6 | 11 | 154 |
| 6 | Skyward | 25 | 7 | 13 | 175 |

Basis naik 3 setiap tier. ATK pada helm, dada, pelindung kaki dan sepatu naik 1. DEF memakai setengah basis dibulatkan ke atas, HP memakai tujuh kali basis. Atribut spesialis per item memakai nilai S = tier + 2 sesuai class resep. Tank mendapat S Physical DEF, Warrior S Physical ATK, Assassin 0,65 × S poin crit, Archer 0,009 × S serangan/detik, Mage S Magic ATK dan Support S + 1 Healing Power.

| Set | Lantai dan material | 2 bagian | 3 bagian | 5 bagian | 7 bagian |
| --- | --- | --- | --- | --- | --- |
| Greenveil | 10 · Verdant acorn | HP +10% | ATK +6% | DEF +9% | Kecepatan +8% |
| Redrock | 20 · War tusk | DEF +12% | HP +14% | ATK +9% | DEF +11% |
| Fanghollow | 30 · Venom fang | Kecepatan +7% | ATK +9% | HP +14% | ATK +11% |
| Moonfrost | 40 · Frost heart | DEF +15% | HP +16% | ATK +12% | Kecepatan +12% |
| Ashen | 50 · Ember shard | ATK +10% | Kecepatan +8% | HP +16% | ATK +16% |
| Skyward | 60 · Crown core | HP +18% | ATK +12% | DEF +18% | ATK +18% |

Bonus dijumlahkan untuk slot berbeda yang dipakai hero yang sama dalam satu set. Misalnya tujuh Redrock memberi total 23% DEF, 14% HP dan 9% ATK. Set campuran menghitung ambang masing-masing. ATK meliputi Physical ATK, Magic ATK dan Healing Power. DEF memengaruhi kedua pertahanan. Kecepatan berarti kecepatan serangan.

## Save dan evaluasi

Save v7 mempertahankan nomor lantai tertinggi, quest yang sudah diklaim, gear, pemilik dan material lama. Jadi clear 30 membuka 31. Item Skyward lama tetap Skyward dan mengikuti stat tier 6. Tiga material baru mulai dari nol. Replay boss lama yang berganti tema memberi material tema baru tanpa mengulang hadiah pertama. Migrasi khusus v3 tetap menyimpan catatan progres historis di atas 30.

### Arsip sebelum revisi stat boss dan bonus Epic

Uji Auto dengan Kael, Alden, Lyra, Selene dan Aria menggunakan seed bawaan, R0, tanpa potion. Perbandingan berikut memakai level, skill, Ascension dan bonus kota yang sama dalam tiap baris. Kolom terakhir memasang tujuh bagian set sebelumnya pada setiap hero. Angka adalah detik simulasi hingga menang, dibulatkan.

| Boss | Level / semua skill / A | Level kota ATK dan HP | Tanpa gear | Set babak sebelumnya |
| --- | --- | ---: | ---: | ---: |
| Grimjaw | 5 / 2 / 0 | 0 | 30 | — |
| Kragor | 12 / 4 / 0 | 1 | 42 | 24 |
| Vesperfang | 20 / 5 / 1 | 2 | 51 | 30 |
| Winter Regent | 30 / 7 / 2 | 3 | 74 | 40 |
| Ember Sovereign | 40 / 9 / 3 | 4 | 65 | 37 |
| Dread Knight | 50 / 12 / 4 | 4 | 58 | 39 |

Winter Regent paling lama pada skenario ini karena Snow Priest melindunginya. Uji party lima hero 1★ tanpa gear di lantai 10 kalah saat Lv.1 dan menang di Lv.5 dengan skill aktif dan ultimate Lv.3. Simulasi menetapkan level dan gear secara langsung. Variasi komposisi, waktu farming dari akun baru dan tingkat kemenangan lintas seed masih perlu playtest.
