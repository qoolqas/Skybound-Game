# 01. Combat System — Skybound Spire

## Standar pembuatan skill hero

Semua hero baru mengikuti aturan yang sama untuk damage dan healing Active serta Ultimate, di setiap kelas dan rarity.

- Tetapkan koefisien dasar di Lv.1. Setiap upgrade menambah 10% dari nilai dasar secara linear. Skill dengan koefisien 650% di Lv.1 menjadi 910% di Lv.5 dan 1.560% di Lv.15.
- Gunakan `skillLevelMultiplier(level)` dari `src/characters.js` tepat satu kali pada perhitungan setiap hit atau heal. Jalur standar battle sudah menerapkannya. Efek turunan yang memakai hasil tersebut tidak perlu dikalikan lagi.
- Periksa preview dan hasil battle pada Lv.1, 5, dan 15 dengan stat yang sama. Target pengalinya 1×, 1,4×, dan 2,4×.
- Basic attack, passive, durasi shield, buff, debuff, dan biaya energi mengikuti mekanisme masing-masing.

Versi prototipe. Angka di bawah adalah parameter awal untuk playtest. [Lihat contoh Auto dan pertahanan depan di lantai 10](boss-battle.webp).

## Pengalaman bermain

Pemain menyiapkan dua slot depan dan tiga belakang. Setelah battle dimulai, semua unit bergerak dan menyerang sendiri. Pemain memilih kapan memakai MP untuk skill dan kapan menghabiskan energi ultimate. Taunt yang terlalu cepat bisa habis sebelum serangan berat. Taunt yang terlambat tidak menghentikan anak panah yang sudah lepas.

Coba lantai 2 dua kali dengan party awal. Pertama, biarkan Dire Wolf mengejar Aria. Amati Alden berbalik dan Kael menahan goblin. Kedua, aktifkan Shield Bash saat serigala melewati garis depan. Perhatikan jalur baliknya dan perubahan jumlah target di kartu Kael.

## Waktu dan posisi

- Simulasi berjalan per 1/60 detik. Kecepatan 2× mempercepat simulasi, termasuk regenerasi dan cooldown. Pause menghentikan simulasi. Efek slow motion saat ultimate dan benturan besar berlaku untuk semua unit.
- Arena logis berukuran 1200 × 580. Titik kaki berada dalam batas x 70–1130 dan y 300–520. Jarak dihitung dari kedua titik kaki. Semua unit bergerak dengan kecepatan dan arah masing-masing. Pemisahan area pijakan mengurangi tumpang tindih. Unit dapat berpapasan dan mengapit.
- Slot menentukan titik masuk, jalur pendekatan, dan prioritas musuh. Tank memprioritaskan garis depan. Warrior bisa berbalik untuk mengejar flanker. Assassin memprioritaskan Support/Healer, Mage, lalu Archer. Jalur flank bisa dipatahkan oleh taunt, penjaga, intercept, zona proteksi, atau aturan boss. Archer, Mage, dan Support menunggu 0,65 detik saat pembukaan lalu menahan posisi selama target dalam jangkauan. Ketika dikejar musuh melee dalam jarak 192 unit, hero yang terancam bisa mundur hingga 48 unit setiap 4 detik.
- Setiap hero pendatang 1★, 2★ dan 4★ memiliki motion dan actions tersendiri. Setiap hero memiliki enam frame lari yang mengikuti jarak tempuh dan enam frame serangan yang mengikuti fase persiapan, kontak, dan pemulihan. Pivot mengikuti pinggul dan garis tanah. Posisi render diinterpolasi di antara tick simulasi.
- Serangan dasar memerlukan jangkauan. Persiapan serangan memakan 0,19 detik untuk melee hero, 0,23 untuk ranged hero, 0,39 untuk musuh biasa, dan 0,95 untuk serangan berat boss. Jika target mati atau bergerak lebih dari 48 unit di luar jangkauan saat dilepas, serangan dibatalkan. Proyektil tiba setelah 0,14–0,62 detik sesuai jarak. Stun dapat memutus persiapan serangan.
- Skill dan ultimate manual dapat memotong persiapan serangan dasar. Durasi aksi standar masing-masing 0,42 dan 0,74 detik. Sebagian besar skill ofensif dapat dipakai dari jauh, dengan waktu tempuh tambahan untuk serangan tunggal di luar jangkauan. Cassian harus mendekati musuh untuk memakai kedua skill. Kontrol tetap aktif untuk hero lain.

## Elite 4★

Light, Gravity, Water, Lightning, Spirit dan Fire menentukan tema dan efek serangan. Lumien dan Cassian memakai Magic ATK melawan Magic DEF. Arthur, Savyn, Alsar, Gideon, Khun Phaen dan Kim Yu-Shin memakai Physical ATK melawan Physical DEF. Angka berikut berlaku pada skill Lv.1 sebelum mitigasi, crit dan buff.

| Hero | Skill | Efek |
| --- | --- | --- |
| Kim Yu-Shin | Oath of the Hwarang | Tiap 3 hit dasar memberi 1 bulu Phoenix, maksimal 3. Setiap bulu yang sudah tersimpan memberi satu hit tambahan sebesar 30% damage dasar (+1 poin persentase per level pasif). Hit tambahan bisa crit secara terpisah dan tidak memberi Energy. |
| Kim Yu-Shin | Commanding Arrow | 30 MP, cooldown 6 detik. Dapat 1 bulu saat digunakan. Panah 3,5× menandai sasaran selama 5 detik dan memperkuat hit bulu pasif sebesar 25% ke sasaran itu. Target manual diutamakan, lalu Boss, Miniboss, Elite dan musuh biasa. Jika setara, pilih HP tertinggi. |
| Kim Yu-Shin | March of the Thousand Hwarang | 100 Energy, 2,5 detik. Lompat dan hujani target dengan 6 × 1×. Panah Phoenix menghantam pada detik 2,15 sebesar 5× + 1,5× per bulu yang tersimpan saat mulai, dengan 40% damage tembakan terakhir ke musuh lain dalam radius 155. Semua bulu terpakai. R5 menyisakan 1 jika ada. |
| Khun Phaen | Enchanted Blade | 1× per serangan dasar. Setiap hit dasar ketiga menambah satu tebasan 0,8×. |
| Khun Phaen | Spirit Resonance | Tiap 5 hit dasar, orb memberi tambahan 2,5× ATK fisik (+0,1× per level pasif). Hit dihitung lintas target. Serangan meleset, tebasan tambahan, skill dan bayangan tidak mengisi orb. |
| Khun Phaen | Phantom Step | 30 MP, cooldown 5 detik. Berpindah ke belakang target prioritas atau sisi terbuka di tepi arena. Saat melawan boss yang menempati beberapa petak, pertahankan posisi jika sudah dalam jangkauan atau cari ruang terdekat untuk menyerang tanpa mendorong kawan. Tebas 3,5×, tambah 25 Evasion selama 3 detik, dan panggil bayangan yang meniru hit dasar sebesar 0,5× selama 4 detik. |
| Khun Phaen | Soul Execution | 100 Energy. Satu tebasan pada detik 0,6 ke target manual atau musuh dengan persentase HP terendah. Abaikan 35% DEF fisik. Damage 12× dikalikan (1 + 0,4 × fraksi HP yang hilang saat tebasan). Jika tebasan ini membunuh musuh, kembalikan 50 Energy. |
| Cassian | Chain Lightning | 35 MP, cooldown 7 detik. Tiga sambaran masing-masing 1,7× ATK sihir dengan jeda 0,18 detik. Petir berpindah ke musuh hidup terdekat yang belum terkena. Dengan dua musuh, urutannya A → B → A. Musuh tunggal menerima ketiga sambaran. |
| Cassian | Static Charge | Mulai pertempuran dengan 50 Energi. Tiap 3 serangan dasar yang mengenai musuh yang sama, Shock meledak dan memberi 1,5× ATK sihir (+0,05× per level pasif) dalam radius 145 dari musuh itu. Jumlah serangan dihitung terpisah untuk setiap musuh. |
| Cassian | Judgement | 100 energi. Cassian melayang selama 4 detik, kebal kontrol dan menerima 70% lebih sedikit kerusakan. Selama itu ia tidak bisa menyerang biasa atau memakai skill lain. Mulai detik 1,2, delapan sambaran masing-masing memberi 1× ATK sihir tiap 0,25 detik. Sambaran terakhir pada detik 3,2 memberi 4× ATK sihir dan stun 1,5 detik pada musuh selain bos. Setiap sambaran mengenai semua musuh dalam radius 320 dari Cassian. Badai berhenti jika Cassian gugur. |
| Gideon | Holy Aegis | 30 MP, cooldown 10 detik. Semua anggota tim yang hidup mendapat perisai selama 5 detik sebesar 10% HP maks. Gideon (+0,3 poin persentase per level), dikalikan bonus kekuatan perisai. Pemakaian ulang mengganti sisa perisai. |
| Gideon | Sacred Resolve | Tiap 5 serangan langsung yang diterima, pulihkan 4% HP maks. (+0,2 poin persentase per level) dan pancing musuh dalam radius 282 selama 2 detik. Serangan yang ditangkis atau diserap perisai ikut dihitung. Racun, luka bakar, dan serangan saat kebal tidak dihitung. |
| Gideon | Divine Avatar | 100 energi. Selama 8 detik, kebal terhadap kerusakan dan kontrol, kecepatan serang naik 30%, dan energi berhenti terisi. Saat berubah, tarik perhatian musuh dan reset cooldown Holy Aegis. Perisai yang diberikan selama transformasi dua kali lebih kuat. Serangan dasar menghantam radius 155 di sekitar target dengan 4× ATK fisik. Tiap ayunan ketiga menambah 1,5× ATK fisik setelah 0,18 detik. Hanya hantaman tambahan yang mengikuti pengali level Ultimate. |
| Lumien | Prism Lance | 40 MP, cooldown 8 detik. Laser 4,8× ke satu target. Laser dasar dan aktif langsung mengenai sasaran saat dilepas. |
| Lumien | Refraction | +4 poin crit. Laser berikutnya ke target yang sama memberi +10% damage, naik 1 poin persentase tiap level pasif. Berganti target mereset bonus. |
| Lumien | Heavenfall | Pilar 5,6× per musuh. Stun 1,5 detik pada musuh selain boss. |
| Arthur | Dawn Cross | 25 MP, cooldown 5 detik. Dua hit melee masing-masing 1,9×, berselang 0,16 detik. |
| Arthur | Sunforged Aegis | +5 poin shield strength. Tiap tiga hit dari serangan dasar dan Dawn Cross, perisai diperbarui sebesar 6% HP maksimum sebelum bonus shield. Nilai dasar naik 0,5 poin persentase tiap level pasif. |
| Arthur | Solar Crown | Kunci posisi musuh dalam jangkauan melee. Setelah 0,4 detik, musuh yang masih berada atau baru masuk dalam radius 175 menerima 6,8×. Stun 1 detik pada musuh selain boss. Arthur termasuk Breaker dan menggandakan stagger boss. |
| Savyn | Dawnpiercer | 25 MP, cooldown 5 detik. Setelah 0,4 detik, tusukan 4,2× menembus barisan sepanjang 720 unit dan lebar 180 unit. |
| Savyn | Diamond Edge | +4 poin crit. Jika setidaknya dua musuh berada di jalur Dawnpiercer atau tusukan terakhir saat benturan, keduanya menerima bonus damage 12%. Bonus naik 1 poin persentase per level pasif. |
| Savyn | Celestial Onslaught | 8 tusukan masing-masing 0,75× pada satu musuh, berselang 0,15 detik mulai detik 0,775. Pada detik 2,4, tusukan 4× menembus barisan sepanjang 720 unit dan lebar 180 unit. Gerakan selesai pada detik 2,7. |
| Alsar | Gravitational Cleave | 25 MP, cooldown 5 detik. Setelah 0,19 detik, tebasan 150° sejauh 285 unit memberi 3,2× dan menarik musuh yang terkena selama 0,24 detik menuju posisi awal target. |
| Alsar | Crushing Weight | Tiap hit dasar dan tebasan aktif menambah 1 Gravity sebelum damage. Setiap stack memperkuat damage Alsar 5%, naik 0,3 poin persentase tiap level pasif. Pada 5 stack, reset dan ledakkan 1,5× dalam radius 145. |
| Alsar | Event Horizon | Tarik semua musuh selain boss ke posisi awal target selama 1 detik. Hantam radius 225 sebesar 7,5× lalu habiskan stack setiap korban untuk tambahan 0,3× per stack pada korban itu. |
| Nerissa | Siren’s Blessing | 35 MP, cooldown 10 detik. Rekan hidup dengan DPS tertinggi mendapat +15% damage dan +10% kecepatan serangan dasar selama 6 detik. Sebelum ada damage, gunakan ATK × kecepatan serangan. Bonus damage naik 0,5 poin persentase per level. Jika Favorable Wind milik Zarek juga aktif, gunakan bonus kecepatan terbesar. |
| Nerissa | Ocean’s Embrace | 30% kelebihan heal Nerissa menjadi perisai selama 5 detik, maksimal 10% HP maksimum penerima. Konversi naik 0,5 poin persentase per level. |
| Nerissa | Hymn of the Endless Sea | 120 energi. Nerissa berubah menjadi putri duyung dan bernyanyi selama 2,5 detik. Pada detik ke-1,5 ombak menyapu ¾ arena dari kiri hingga x = 900 tanpa damage. Musuh biasa terdorong 220 unit, elite 110, miniboss dan boss 55, dibatasi tepi arena. Saat lagu selesai, semua rekan hidup termasuk Nerissa menerima 5× Healing Power, lalu 1,5× setiap detik selama 4 detik. |

Alsar mengunci posisi saat cast dari jarak melee. Efek tetap berpusat di sana jika target tumbang. Jika Alsar tumbang saat persiapan, tarikan dan hantaman berhenti. Boss kebal tarikan tetapi dapat menerima stack, ledakan dan hantaman dalam area. Stack menetap pada setiap target selama battle. Ledakan dan counter tidak menambah stack. Semua hit langsung Gravitational Cleave selesai sebelum ledakan lima stack, termasuk ketika tebasan menumbangkan target. Bonus ledakan dihitung dari Physical ATK, terpisah dari pengali level skill aktif dan ultimate.

Savyn mengunci arah melalui target melee saat mulai memakai skill. Delapan tusukan cepat mengikuti target awal dan masing-masing punya peluang crit. Tusukan cepat tidak mendorong target dan memberi 1 stagger per hit pada boss. Jika target tumbang, sisa tusukan cepat tidak berpindah. Tusukan terakhir tetap meluncur di jalur awal dan memberi 6 stagger pada boss. Seperti Dawnpiercer, tusukan ini mengenai setiap musuh yang berada di jalur saat benturan, termasuk musuh yang baru masuk. Physical DEF dan crit dihitung terpisah untuk setiap benturan.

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

MP mulai dari 60 ditambah 10 per level Alchemy Workshop, maksimal sesuai Max MP dari basis dan INT (100 pada level awal). Skill menghabiskan MP dan memulai cooldown saat diterima. Energi mulai dari 0. Ultimate memakai 100 energi (120 untuk Daybreak Aria) tanpa MP dan tidak mereset cooldown skill.

| Kelas | Serangan dasar | Terkena hit tanpa parry | Parry |
|---|---:|---:|---:|
| Tank | 10 | 6 | 17 |
| Support | 12 | 7 | — |
| Warrior | 14 | 9 | 24 |
| Archer, Mage, Assassin | 14 | 9 | — |

Setiap tambahan energi dibulatkan ke bilangan bulat terdekat setelah pengali kelas diterapkan. Gauge menampilkan persentase dari biaya ultimate masing-masing hero.

## Perhitungan

1. Untuk setiap stat dasar, tambahkan growth × (level − 1) × (1 + 0,04 × rank A) dan bonus pasif. Atribut inti menerima bonus Resonance hingga 5%. Tambahkan kontribusi STR ke ATK/DEF fisik dan INT ke ATK/DEF magic, healing power serta Max MP. Tambahkan gear, bonus kota dan set, kemudian bulatkan. Scaling HP dan ATK musuh memakai `1 + 0,14 × (lantai − 1)`. Setelah lantai 10, tambahkan 0,32 pada pengali HP dan 0,236 pada pengali ATK untuk setiap lantai tambahan.
2. Damage mentah adalah ATK × pengali serangan × buff. Damage dan healing dari skill aktif dan ultimate menggunakan `1 + 0,10 × (level skill − 1)`. Crit per hit memberi 1,6×. Serangan berat boss memberi 2×.
3. Mitigasi DEF memakai `100 / (100 + 2 × DEF)`. Kalikan lagi dengan 0,35 jika dilindungi Aegis Wall, 0,5 untuk Kael selama taunt, dan 0,48 untuk Dread Knight selama armor aktif. Bulatkan ke bilangan terdekat, minimal 1 dan maksimal sisa HP. Parry menahan 75% setiap hit yang bisa ditangkis di semua lantai. Serangan dasar boss mendapat +12,5% damage di F20 dan +25% mulai F30 sebelum parry. Damage yang lolos tetap terkena mitigasi, tanpa tambahan energi hit atau efek racun.
4. Contoh serangan 60 ke Kael dengan DEF 21, tanpa buff dan ketika parry cooldown, menghasilkan 42 damage. Saat taunt aktif hasilnya 21.

## Fokus, stagger dan sinergi

Pilih potret hero atau ketuk hero di arena lalu ketuk musuh untuk mengarahkan serangan hero itu. Pilih hero yang sama dan ketuk targetnya lagi atau pilih ruang kosong untuk melepas fokus. Perintah tiap hero tetap aktif saat Auto menyala. Saat target di luar jangkauan, hero maju sebelum menyerang. Hero jarak jauh yang maju lebih dari 60 unit dari posisi awal lebih mudah menarik perhatian musuh melee di dekatnya. Taunt dan perlindungan frontline masih berlaku. Saat target mati, AI kembali memilih sendiri. Serangan yang sudah diluncurkan, heal, buff serta efek area tetap mengikuti aturannya.

Boss tidak terpental atau masuk pose terluka saat menerima hit biasa. Stun biasa tidak menghentikan boss. Hit dasar, skill aktif, ultimate dan counter masing-masing mengurangi bar dari 100 sebanyak 1, 4, 6 dan 10 per hit. Breaker memberi dua kali lipat. Damage berkala tidak menambah stagger. Saat bar mencapai 0, serangan yang sedang disiapkan batal, boss berhenti selama 2,5 detik dan menerima 15% damage tambahan. Setelah Break, bar kembali ke 100. Pulse yang jatuh selama Break ditunda. Ward tetap bisa dihancurkan.

Sinergi berlaku hanya untuk peserta yang cocok dan tiap kombinasi aktif sekali. Dunfell, Nehra, Skeld dan Ilyros menghubungkan pasangan hero. Vanguard, Overwatch dan Dawnlight berlaku menurut class. Daftar efek dan besaran di Formation memakai data yang sama dengan simulasi. Passive melemahkan serangan, memperkuat heal, atau mengubah damage sesuai kondisi. Debuff Weaken yang sama tidak ditumpuk.

## Skill dan ultimate

| Hero | Skill | Ultimate |
| --- | --- | --- |
| Kael | Shield Bash 2,5×, tarik hingga tiga musuh dan kurangi damage masuk 50% selama 5 detik | Mitigasi party 65% selama 7 detik |
| Alden | Dua hit masing-masing 1,5×, counter 1,5× saat terluka selama 4 detik | Crimson Storm 5× ke semua musuh |
| Lyra | Dua hit masing-masing 1,5× ke musuh dengan persentase HP terendah | Arrow Rain 5× ke semua musuh |
| Selene | Starfall 1,65× ke semua musuh dan stun 1,4 detik | Eclipse 5× dan stun 3 detik |
| Aria | Heal 6× Healing Power ke rekan hidup dengan persentase HP terendah | Heal 6,5× Healing Power semua rekan hidup dan buff damage tetap 5% selama 7 detik |
| Ren | Ambush 4× ke target belakang | Nightfall 11× ke musuh dengan persentase HP terendah |

## Auto-parry dan threat

Hanya Tank dan Warrior menangkis. Ketika hit masuk dan cooldown siap, hero tersebut menangkis satu hit, memperoleh energi, dan membalas 1,45× ATK jika penyerang masih hidup. Armor Dread Knight terbuka selama 6 detik bila serangannya ditangkis. Serangan kedua, termasuk hit lain pada tick yang sama, tetap bisa melukai hero itu. Tidak ada tombol parry party.

Setiap monster menyimpan threat sendiri per hero, dibatasi 420. Damage nyata menambahkan 1,5 kali damage untuk Tank atau 0,72 kali untuk class lain. Heal efektif menambah 0,28 kali jumlah pemulihan ke semua musuh hidup. Threat turun secara eksponensial dengan laju 0,17 per detik.

Kael menahan hingga dua penyerang secara pasif. Dalam radius 282 unit dengan selisih vertikal di bawah 122, Kael menarik melee biasa. Flanker tetap dapat mencari celah. Shield Bash meningkatkan kapasitas menjadi tiga selama 5 detik dan menambah 65 threat pada musuh yang ditarik. Prioritas diberikan kepada boss lalu flanker saat taunt. Jika Kael sendirian, semua musuh tetap bisa menyerangnya.

Target yang hendak dicapai dan hero yang menghalangi jalur dihitung terpisah. Tank dan Warrior di slot depan bisa mencegat melee biasa. Dread Knight memukul hero yang menghalangi jalurnya, termasuk saat hendak mengejar backline. Serangan berat langsung menghasilkan 2× ATK. Jika dicegat, penghalang menerima 1,6× ATK dan gelombang susulan menuju target awal dengan 0,65× ATK. Parry penghalang menahan 75% damage pukulan dan membatalkan gelombang susulan.

AI hero mengevaluasi target setiap 0,18 detik, musuh sekitar 0,12 detik, dan keduanya memperbarui pilihan saat target gugur. Skor target saat ini mendapat bonus 38 pada AI monster agar tidak terlalu sering berbalik.

- Musuh biasa memberi bobot −0,42 per unit jarak, +88 untuk slot depan, +42 untuk Tank.
- Serangan tunggal jarak jauh memilih slot depan selama masih ada yang hidup, termasuk saat kapasitas Tank penuh. Threat tidak menembus formasi. Melee biasa dapat menghukum hero belakang yang diperintahkan maju ke jangkauannya. AoE tetap mengikuti area serangan.
- Flanker dan serangan berat khusus Dread Knight memakai −0,12 per unit jarak, +215 untuk slot belakang, dan sampai +110 sesuai persentase HP yang hilang. Flanker memberi +47 ke Support dan Crown Cleaver memberi +47 ke Mage.
- Dread Knight menyelingi Iron Slash dan Crown Cleaver. Persiapan Crown Cleaver berlangsung 0,95 detik. Lich mengambil alih pemanggilan bala bantuan.

## Boss dan pengawal

| Grade | Bingkai HP | Aturan |
| --- | --- | --- |
| Normal | Perak tanpa berlian | Termasuk Hollow Knight yang dipanggil Lich. |
| Elite | Biru muda ◆ | Penjaga berat dan target untuk Elite Hunt. |
| Miniboss | Ungu ◆◆ | Pemimpin gelombang pertama Survival dan caster di samping boss. |
| Boss | Emas ◆◆◆ | Memiliki stagger, ward dan ultimate. Kematian boss menentukan kemenangan. |

Tarek mendapat bonus anti-Elite pada semua grade di atas Normal. [Pengali grade dan pertumbuhan tiap babak](tower-60.md#stat-monster) berlaku untuk Tower. Goblin Hexer, High Priest, Broodmother, Snow Priest, Pyre Seer dan Lich memimpin gelombang pertama Survival setiap pertengahan babak.

### Aturan formasi lantai boss

Mulai F11, briefing dan simulasi memakai grid 3 × 3 yang sama. Posisi awal menentukan jalur masuk. Setelah pertarungan dimulai unit tetap bebas bergerak. Jangkauan ekstra boss melee memungkinkan serangan dari belakang pengawal tanpa mengaktifkan perilaku jarak jauh.

| Lantai | Depan | Tengah | Belakang | Jangkauan boss |
| --- | --- | --- | --- | ---: |
| 10 | 2 Goblin Raider | Grimjaw | — | 168 |
| 20 | 2 Orc Grunt | Kragor | Orc Archer, Orc Priest | 230 |
| 30 | Crystal Bear, 2 Gloom Bat | Vesperfang, 2 Cave Viper | Silkspitter | 225 |
| 40 | 2 Frostguard, Glacier Guard | Frostfang | Winter Regent, Snow Priest, Rimecaller | 630 |
| 50 | Basalt Hulk, 2 Cinder Imp | Ember Sovereign, 2 Ash Prowler | 2 Pyre Seer | 235 |
| 60 | Citadel Tank, 2 Spire Sentry | Dread Knight, 2 Sky Griffin | Lich, Bone Archer, slot Hollow Knight | 240 |

Kalahkan boss untuk menang meski pendamping masih hidup. Penjaga Elite di antara penyerang dan caster mencegat satu hit tunggal dari depan dengan cooldown pribadi 4 detik. Jika keduanya siap, Frostguard yang paling dekat dengan jalur penyerang mencegat lebih dulu. Serangan area dan serangan dari belakang penjaga bisa melewatinya. Stun menghentikan penjagaan. Citadel Tank dan Frostguard memakai Shield Bash pada serangan kedua lalu setiap tiga serangan. Bash menghasilkan 1,25× ATK dan membuka celah minimal 2,5 detik pada penjaga tersebut.

- **Lantai 10.** Grimjaw menggunakan Jawbreaker setiap serangan ketiga dengan persiapan 0,95 detik dan damage 145% ATK. War Cry mengenai seluruh tim setiap 12 detik sebesar 83% ATK. Kedua Raider memakai serangan biasa.
- **Lantai 20.** Rift Axe milik Kragor memakai area kerucut dan waktu cast seperti Cinder Slam. Earthsplitter mengenai seluruh tim sebesar 95% ATK setiap 10 detik. Orc Archer mengincar barisan belakang.
- **Lantai 30.** Dua Cave Viper mengejar backline. Gigitan Vesperfang meracuni target. Venom Tide menghasilkan 77% ATK setiap 9 detik disertai racun selama 3 detik sebesar 10% ATK per detik.
- **Lantai 60.** Lich menembakkan proyektil magic. Mulai detik ke-6 ia dapat merapal Raise Knight selama 1,2 detik untuk mengisi slot keempat dengan satu Hollow Knight. Pemanggilan berikutnya menunggu minimal 9 detik dan knight sebelumnya harus gugur. Tidak ada summon selama ward atau peringatan Crown Pulse. Kematian atau stun Lich membatalkan rapalan. Knight yang sudah muncul tetap bertarung.
- **Lantai 40.** Winter Regent adalah Frost Mage dengan jangkauan 630. Frostbolt, Glacial Spire, dan Frost Nova menghadapi Magic DEF. Frost Nova menghasilkan 74% ATK. Glacial Spire menandai radius 115 selama 1 detik. Hero yang masih berada di dalam menerima 0,85× ATK, penurunan kecepatan gerak 45% selama 2 detik dan penundaan serangan biasa 0,65 detik. Cooldown Spire 7 detik. Snow Priest menyembuhkan sekutu dan mengurangi damage yang diterima Regent sebesar 70% selama Priest hidup.
- **Lantai 50.** Cinder Slam mengunci kerucut 90° sejauh 275 unit selama 1 detik lalu menghantam hero di dalamnya sebesar 1,35× ATK. Cooldown 5 detik. Firestorm menghasilkan 104% ATK. Basalt Hulk tidak memberikan stun dalam 1,2 detik menjelang Firestorm. Pyre Seer memberi Burn selama 3 detik.

Spire dan Slam menggantikan serangan biasa ketika siap setelah serangan pertama. Keduanya menunggu hingga ada cukup waktu untuk menyelesaikan cast sebelum peringatan ultimate dan tidak dimulai saat ward aktif. Posisi area dikunci ketika cast dimulai. Break membatalkan cast boss.

## Battle UI

- Tombol Auto di samping kecepatan mengatur pemakaian skill dan ultimate. Pilihan ini tersimpan lokal, awalnya nonaktif. Ultimate siap pakai diutamakan. Aria menunggu HP terendah di bawah 79% untuk memakai Holy Light. Input manual tetap tersedia selama Auto aktif.
- Top DPS menampilkan tiga hero dengan damage efektif tertinggi. DMG menghitung total HP musuh yang dikurangi, termasuk counter dan tanpa kelebihan damage saat musuh mati. DPS dihitung dari DMG dibagi waktu simulasi sejak battle dimulai. Jeda tidak dihitung. Urutan kartu kontrol tetap mengikuti formasi.
- Kartu bawah menampilkan HP, MP, biaya atau sisa cooldown skill, dan persentase energi. Ikon perisai menunjukkan auto-parry yang siap atau sisa cooldown pribadi. Berlian merah menghitung musuh yang menarget hero.
- Garis merah putus-putus dan lingkaran menandai sasaran selama persiapan serangan musuh. Angka dengan tanda seru menandai crit.
- Tombol 1–5 memakai skill sesuai urutan kartu, Shift + 1–5 memakai ultimate. Esc membuka rincian target. Layar hasil merangkum damage efektif, heal efektif, dan jumlah parry.
- Aturan ada di `src/combat.js`, definisi karakter di `src/characters.js`, stage di `src/model.js`, kontrol di `src/battle-ui.js`, dan rendering di `src/battle-fx.js`.


## Revisi 18 Desember 2026

- Dain memakai Heartwood Chop (3,5×) dan Timberfall (6,5×) ke satu target dalam reach + 20 unit. Keduanya memakai Physical ATK. Counter empat detik dari skill Warrior tidak berlaku pada Dain. Auto-parry tetap berlaku.
- Saat HP pertama kali mencapai 50%, serangan itu berhenti di ambang tersebut. Boss mendapat ward sebesar 8%, 10%, 12%, 15%, 20% dan 22% HP maksimum secara berurutan di lantai 10 hingga 60. Serangan area berikutnya dijadwalkan ulang ke empat detik kemudian. Jika ward masih tersisa, serangan itu menghasilkan dua kali damage dan ward hilang. Hancurkan ward untuk menerima damage biasa. Setelahnya Firestorm berulang tiap lima detik, sedangkan lima boss lain kembali ke interval normal.
- Dread Knight menggunakan basis 710 HP dan 78 ATK sebelum pengali grade dan lantai. Crown Pulse memukul seluruh party setiap 12 detik sebesar 127% ATK sebelum pertahanan dan shield. Hit area ini tidak bisa ditangkis.
- Hero yang selamat dari hit dapat meminum potion otomatis. Batas HP, stok, fatigue dan hasil simulasi dijelaskan di [README](../README.md).


## Gauge selama ultimate Tank

Saat Tank memakai ultimate, gauge kembali ke 0 dan tidak bertambah dari basic, damage atau parry selama 7 + 0,3 × (level ultimate − 1) detik. Setelah itu pengisian normal kembali tanpa menyimpan energi yang dilewatkan. Shield dari rekan, barrier dan taunt tidak memicu jeda ini. Berlaku untuk Auto dan manual.
