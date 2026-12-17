# Skybound Spire

Prototipe RPG single-player berdasarkan GDD v0.2 dengan Character System v0.4. Buka `index.html` di Chrome. Game berjalan tanpa instalasi, build, atau koneksi internet.

![Skybound Spire](docs/desktop.jpg)

## Animasi 1★–3★, audio dan kompatibilitas gear · 17 Desember 2026

Pengguna meminta animasi Skill dan Ultimate yang makin kaya sesuai rarity, SFX yang lebih jelas, BGM Home, musik sesuai tema lantai, tambahan musik untuk boss dan equipment yang dapat dipakai oleh beberapa class. Prioritas animasi saat ini hanya 1★ sampai 3★.

### Cara membandingkan efek

Buka **Heroes → pilih hero → ketuk kartu → Skill / Ultimate**. Gunakan Replay untuk mengulang. Hero terkunci juga dapat dicoba. Preview memakai simulasi terpisah dengan hero level 1 dan target latihan, tanpa mengubah party, inventaris, cooldown atau progres akun.

| Rarity asal | Animasi dan suara |
| --- | --- |
| 1★ | Gerakan senjata ringkas, percikan kecil, nama ultimate di atas hero dan suara dasar sesuai class. |
| 2★ | Tambahan jejak serangan, benturan berlapis, sapuan suara dan banner portrait ukuran sedang. |
| 3★ | Banner tiga bintang, efek arena sesuai class, cahaya dan suara berlapis dengan aksen nada saat ultimate. |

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
| Gear lama tanpa class | Tetap universal agar profil lama dapat memakainya |

Pilih class calon pemakai di [Blacksmith](docs/shared.jpg) untuk melihat seluruh resep yang cocok. Contoh Warrior bisa membuat Lion Battle axe atau Bastion Sentinel sword di Main Hand. Gear yang dibagikan mempertahankan stat dan bonus resep asal, misalnya pedang Bastion tetap memberi Physical DEF pada Assassin. Filter Gear, label, pemilihan penerima, drag and drop dan validasi transaksi memakai aturan yang sama. Saat menyeret, sasaran yang tidak sesuai diredupkan. Item yang ditolak tetap pada pemilik semula. Ikon, outfit dan battle sprite hero tetap independen dari gear.

Aturan baru berada di [economy.js](src/economy.js) melalui `sharedGear`, `gearClasses` dan `recipesFor`. Kunci resep tetap memakai kombinasi role dan slot. Pengaturan visual dan musik ada di [abilities-fx.js](src/abilities-fx.js), [battle-fx.js](src/battle-fx.js), [music.js](src/music.js) dan [audio.js](src/audio.js). Tambahkan profil tier baru ketika hero 4★ atau 5★ siap.

## 03 · Tower Content

Pengguna meminta 30 lantai dengan tema dan latar berbeda tiap 10 lantai, musuh lebih beragam, boss dengan mekanik khusus, tantangan yang makin sulit serta material langka untuk equipment. Gunakan **Enter Tower → Floors** untuk memilih ulang lantai terbuka. Layar persiapan menampilkan tujuan, musuh, hadiah aktual, EXP dan potion. Setelah lantai 30, peta tetap bisa dimainkan ulang.

| Lantai | Tema | Boss dan cara menghadapi | Material boss |
| --- | --- | --- | --- |
| 1–10 | Skyward Citadel | Dread Knight memanggil serigala tiap 3 serangan. Parry membuka armor selama 6 detik. | Crown core |
| 11–20 | Moonfrost Sanctum | Snow Priest memulihkan HP dan mengurangi damage ke Winter Regent sebesar 70%. Kalahkan priest lebih dulu. Frost nova tiap 9 detik membekukan party selama 1 detik. | Frost heart |
| 21–30 | Ashen Caldera | Ember Sovereign memicu Firestorm tiap 8 detik. Di bawah separuh HP, interval serangannya menjadi 62% dari normal. Siapkan shield dan heal. | Ember shard |

Ada 16 jenis musuh termasuk tiga boss. Rimecaller memperlambat serangan, Frostfang dan Ash Prowler mengejar backline, Pyre Seer membakar target, Basalt Hulk memberi stun dan Cinder Imp makin cepat saat terluka. Selain Elimination dan Boss Battle, ada Hunt, Elite Hunt, Retrieval, Defense tanpa korban, Survival 30/35/40 detik, Silence untuk membunuh healer, Sealed tanpa ultimate dan Blitz dengan batas 28/24/22 detik.

### Tabel reward dan farming

Satu babak berisi 10 lantai. Dalam tabel ini `c` bernilai 0, 1, 2 sesuai urutan babak. Hadiah yang berlaku bersamaan dijumlahkan kecuali nilai gems pada kelipatan 5 menggantikan nilai biasa.

| Sumber | Pertama kali menang | Pengulangan |
| --- | --- | --- |
| Semua lantai | 1,4× gold dasar dan 25 gems untuk Elimination atau 45 gems untuk tantangan | Gold dasar `185 + 38 × lantai` dengan bonus 10% per level Airship Dock |
| Material umum | Ore dan stone masing-masing 2+c, tambahan 1 ore untuk tantangan, herbs 1+c, tomes 1+c | Sama, tomes hanya di kelipatan 3 |
| Kelipatan 3 | Gear Rare untuk class hero pertama dalam formasi, Epic bila boss | Tidak memberi gear tambahan |
| Kelipatan 5 | 120 gems dan 3+c Star shards | 10 gems dan 3+c Star shards |
| Kelipatan 10 | 2 material boss, 1 gear Epic dan tier Daily baru | 1 material boss |
| Daily | 10 stamina per percobaan, satu kemenangan per dungeon per hari lokal | Reset hari berikutnya |

Tower bebas stamina. Daily memiliki 4 tier yang terbuka dari awal dan setelah lantai 10, 20, 30. Per tier, pilih Gold Vault (1.800 gold), Training Grounds (10 tomes), Monster Hunting (6 shards), Arcane Sanctum (60 gems), Ancient Quarry (24 ore), atau Ruined Settlement (18 stone). Jumlah dikalikan tier, ditambah 2 herbs × tier dan EXP. Hadiah quest lantai 10, 20, 30 bisa diklaim sekali. Stamina pulih satu tiap lima menit hingga 120.

[Daftar lantai](docs/floors.jpg) · [Winter Regent](docs/boss20.jpg) · [Ember Sovereign](docs/boss30.jpg)

## 04 · Progression and Economy

Pengguna meminta progres berbasis farming, gacha, gear khusus class bergambar dan berdeskripsi, crafting di Blacksmith dan Alchemy Workshop, pembangunan Floating City, drag and drop, serta upgrade hero dengan efek dan informasi lebih jelas. Angka berikut merupakan pilihan awal implementasi untuk diuji.

- **Hero awal.** Alden, Lyra, Kael, Selene, Aria dan Ren semuanya 3★ permanen. Profil baru mendapat lima hero, Ren bergabung saat menyelesaikan lantai 2. Kartu yang belum dimiliki bisa ditinjau di Heroes. Profil lama mempertahankan hero, duplikat, gear dan progres. Gear lama tanpa class tetap universal.
- **Summon.** Profil baru mendapat 1.000 gems. Biaya 100 per tarikan, pilihan ×1 atau ×10. Peluang dasar 1★ 70%, 2★ 25%, 3★ 5%. Peluang antarhero setara dalam rarity masing-masing. Ren masuk pool setelah lantai 2. Dijamin minimal 2★ dalam 10 tarikan dan 3★ dalam 30 tarikan. Masing-masing penghitung direset saat hasil memenuhi batasnya, tersimpan saat reload dan berlaku lintas batch. Duplikat dapat dimainkan atau difusikan. Jika sudah punya R5, tarikan baru untuk hero itu berubah menjadi 3 × rarity Star shards. Tidak ada transaksi uang asli.
- **Heroes.** Detail menunjukkan biaya dan hasil berikutnya, termasuk level, skill, cap, pertumbuhan dan jumlah duplikat yang bisa digunakan. Efek cahaya dan suara menandai keberhasilan. Gold untuk level berikutnya dihitung dari `120 + 110 × level`, dikalikan proporsi EXP yang masih diperlukan dan diskon Hero Lodge. Tomes yang diperlukan sama dengan level skill saat ini. Damage atau heal skill bertambah 15% dari nilai dasar per level, durasi ultimate Tank bertambah 0,3 detik. Rarity menaikkan basis HP, serangan, pertahanan dan healing 6,5% per bintang di atas 1★. Growth atribut inti per level sebesar 8,2% / 8,6% / 9% dari basis masing-masing.
- **Formation.** Seret hero dari cadangan ke posisi tujuan atau tukar dua slot. Bisa juga ketuk posisi lalu pilih hero. Tiga preset tetap tersimpan.
- **Inventory** menampilkan wallet, material dan potion beserta gambar, kegunaan dan sumber. **Gear** menggantikan Forge di menu utama. Filter class lalu seret item ke portrait. Di **Heroes → Equipment**, seret gear yang cocok ke slotnya atau ketuk item untuk membandingkan, memasang atau memindahkannya. Gear yang diganti kembali ke Gear. Senjata dan off hand memakai ikon per class. Beberapa slot armor dan aksesori berbagi ikon.
- **City → Blacksmith → Craft gear.** Pilih class, slot dan rarity. Ada 42 jenis gear dalam empat rarity. Normal/Rare/Epic/Unique membutuhkan Blacksmith level 1/2/3/4. Epic memerlukan satu Crown core. Unique memerlukan satu material dari setiap boss. Dua bagian Crown memberi +15% HP dan empat juga memberi +20% ATK. Bonus khusus mengikuti class, yaitu Physical DEF, Physical ATK, crit, attack speed, Magic ATK atau healing.
- **City → Facilities · Build.** Peta baru hanya menampilkan fasilitas yang telah dibangun. Profil baru punya Town Hall dan Blacksmith. Naikkan Town Hall untuk membuka fasilitas lain. Masing-masing dari sembilan bangunan punya empat level. Pilih bangunan untuk melihat manfaat dan kebutuhan konstruksi.
- **Alchemy Workshop.** Vitality memberi +20% HP, Focus membuat MP penuh saat mulai dan memberi +2 MP/detik, Fury memberi +15% damage. Pilih paling banyak satu di briefing. Dosis habis saat masuk battle, termasuk jika kalah atau mundur.

[Blacksmith](docs/blacksmith.jpg) · [Kota lengkap](docs/fullCity.jpg) · [Prompt dan lokasi aset baru](docs/tower-art.md)

## Konteks untuk ChatGPT Web · Character System v0.4

**Keputusan pengguna, 17 Desember 2026.** Pertahankan keenam hero original. Gelombang pertama mencakup 11 pendatang 1★. Permintaan sebelumnya menambahkan seluruh set kartu, motion dan actions yang disediakan di folder 1star dan 2star. Kartu berikutnya memakai kamera setinggi mata, posisi tengah. Simpan permintaan, keputusan, usulan pengembang, hasil uji, dan pekerjaan tertunda di README ini pada setiap sesi agar konteks mudah dipindah ke ChatGPT Web.

**Target produk.** RPG fantasi PvE single-player berbasis browser, akun dan cloud save, party maksimal lima hero, auto battle real-time dengan skill manual, animasi chibi anime 2D tampak samping. Hero dipanggil dari beragam dunia. Gunakan budaya fantasi dengan pengaruh linguistik beragam tanpa menyamakan asal hero dengan negara nyata. Gacha lokal sudah tersedia sesuai permintaan fase 04. Monetisasi belum diterapkan.

**Status implementasi.** 25 definisi aktif, terdiri dari 6 original, 11 Common Folk dan 8 Mercenaries. Kelima hero awal dan Ren yang terbuka setelah lantai 2 kini semuanya 3★. Distribusi target 36 hanya menghitung pendatang. Jika seluruh gelombang selesai, koleksi berisi 42 definisi. Selene 3★ kelak harus punya ID berbeda dari `original-selene`.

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
3. Bila memiliki dua Brann dari Summon, pilih **Heroes → Brann → Resonance → Review**. Baca progres salinan yang akan hilang sebelum **Fuse copy**. Brann utama tetap 1★ dan mendapat R1.
4. **Ascend** memakai gold dan Star shards. A1 menaikkan cap Brann dari 20 ke 25. Contoh akhir **Brann 1★ A4 R2** berarti cap 40 dengan bonus Resonance 2%.

### 11 hero 1★ yang aktif

| Hero | Class | Dunia | Skill / Ultimate | Ciri gameplay |
| --- | --- | --- | --- | --- |
| Brann · The Village Gatekeeper | Tank | Dunfell | Gate Brace / Last Barricade | Block, taunt, barrier 14% HP |
| Mara · The River Keeper | Tank | Vesna Reach | River Bend / Breakwater | Mencegat hit ke rekan terlemah selama 3 detik |
| Oren · The Caravan Porter | Tank | Qasrin | Shoulder In / Unbroken Load | Menahan damage, pulih 13% HP |
| Tilda · The Shepherd's Ward | Tank | Skeld | Wolf Call / Fold of Wool | Taunt, evasion, melindungi rekan terlemah |
| Dain · The Woodcutter | Warrior | Dunfell | Heartwood Chop / Timberfall | Satu hit berat dan cleave |
| Kessa · The Millhand | Warrior | Oru Vale | Stone Knock / Grinding Wheel | Pukulan berat dengan stagger |
| Pell · The Dockhand | Warrior | Ilyros | Hook and Haul / Riptide | Tiga hit, tarik musuh non-boss |
| Yara · The Orchard Fencer | Warrior | Nehra | Bough Parry / Petal Reversal | Counter 6 detik, percepat parry |
| Nera · The Alley Runner | Assassin | Ilyros | Blind Turn / Backstreet Fang | Backstab, critical, evasion |
| Lio · The Orchard Watcher | Archer | Nehra | Ribbon Shot / True Aim | Target bertanda menerima 10% damage tambahan selama 5 detik |
| Fenna · The Hill Lookout | Archer | Skeld | Long Draw / Horizon Volley | Charged shot dan accuracy |

Deskripsi fisik lengkap, kepribadian, dan lore untuk tiap hero ada di [roster.js](src/roster.js). Untuk membahas artwork di ChatGPT Web, sertakan file itu bersama README. Common Folk memakai pakaian warga sehari-hari, tanpa zirah, senjata sederhana atau improvisasi, sikap belum berpengalaman. Kartu dan preview menggunakan proporsi anime biasa. Kamera default baru **eye-level, centered**, bisa ditentukan per hero melalui `visualReferences`. CSS mengatur posisi crop. Gambar lama tetap memiliki perspektif aslinya. Tampilan akhir mengikuti aset yang diberikan pengguna meskipun detailnya bisa berbeda dari brief. Jangan menghasilkan artwork hero otomatis.

### Aturan progres dan balance yang diterapkan

- `originStar` permanen pada definisi yang dibekukan. Tidak ada field bintang di instance atau fitur Star Evolution. A0–A5 dan R0–R5 terpisah.
- Biaya ke level berikutnya dalam EXP = `100 + 20 × (level − 1)`. Kemenangan Tower termasuk replay memberi `30 + 5 × lantai`, Daily memberi `50 × tier` untuk tiap hero dalam formasi yang belum mencapai cap. Cadangan tidak menerima EXP. Sisa EXP dibawa ke level berikutnya sampai cap, lalu dibuang. Level up dengan gold mengisi sisa EXP satu level. Adventurer tetap mendapat 25 XP terpisah per kemenangan.
- Ascension dapat dilakukan sebelum cap. Biaya awal `500 × rank tujuan × originStar` gold dan `2 × originStar + rank tujuan − 1` shards. Tiap rank menambah 4% pada pertumbuhan per level. Tambahkan sumber daya lain lewat `progression.ascensionCost`. Tidak ada unlock passive tambahan pada milestone untuk tahap ini.
- Fusion hanya untuk dua instance berbeda dengan `heroDefinitionId` sama. Copy bahan terhapus permanen termasuk level, skill dan rank miliknya. Avatar, anggota ketiga preset dan pemakai equipment dilindungi. R1–R5 menambah 1–5% pada atribut inti sebelum gear dan bonus kota. Level, A dan bintang tidak ikut naik.
- STR berkontribusi ke Physical ATK/DEF. INT berkontribusi ke Magic ATK/DEF, Max MP dan Healing Power. Setiap hasil = basis + atribut × koefisien class. `classScaling` mengatur koefisien. HP, kecepatan serang, regen, crit, akurasi, evasion, healing bonus, shield strength, cooldown reduction dan threat memiliki basis serta growth sendiri. Power pada UI tetap estimasi lama.
- Skill fisik, magic, heal dan shield merujuk statistik sesuai jenis. Skill aktif dan ultimate naik bersama dengan tomes sampai level 10. Assassin memakai `classAI` untuk prioritas Support/Healer → Mage → Archer → lainnya, dengan jalur flank. Taunt, bodyguard, intercept, zona proteksi serta aturan boss dapat mengubah sasaran. Prioritas ini mencakup Snow Priest, Rimecaller, Pyre Seer dan Bone Archer. Ultimate Ren tetap mengincar HP terendah.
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
| Dain · The Woodcutter | Warrior | Muscular young man with messy copper-brown hair, short stubble and strong jaw. Rough sleeveless work shirt. | Heavy strike and cleave |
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
- HeroDefinition berisi ID teks stabil, nama, gelar, class, originStar, originWorld, lore, personality, appearanceDescription, visualReferences, baseAttributes, growthAttributes, statCoefficients, skillReferences, passiveReference, assetReferences. HeroInstance disimpan di `p.heroes[instanceId]` dengan instanceId numerik, heroDefinitionId, level, experience, ascensionRank, resonanceRank, skillLevels, equipmentIds, createdAt. ID salinan terus bertambah dan tidak bergeser setelah Fusion. Kolom sprite terpisah dari ID.
- Snapshot **v4** mempertahankan key lama `skybound-spire:guest:v1`. Migrasi mengubah kenaikan bintang lama ke rank A, dinaikkan lagi jika dibutuhkan untuk level yang sudah didapat. Kael lama di atas level 45 boleh mempertahankan level sampai batas lamanya. Skill lama disalin ke aktif dan ultimate. ID 0–5 dipertahankan untuk avatar, party dan gear. Tanggal pembuatan hero lama menggunakan waktu migrasi. Migrasi v2 → v3 menambahkan hero 2★ yang belum dimiliki melalui nextInstanceId. Misalnya bila slot 17 sudah dipakai salinan Brann, Garrick memakai ID berikutnya. Migrasi v3 → v4 menambahkan inventaris potion, material baru dan penghitung Summon. Level lama yang melebihi cap baru dipertahankan lewat legacyLevelCap. Progres lantai di atas 30 dibatasi ke 30. Rekor lama dipertahankan di legacyHighestFloor dan dapat dilihat di profil.
- `accountStore(accountId, storage)` mengisolasi snapshot per ID dan memeriksa perubahan save sejak dibaca. Game masih menjalankan profil guest lokal. Integrasi cloud memerlukan autentikasi, transport async, validasi transaksi server dan pemeriksaan revisi atomik. Jangan menimpa save yang versinya belum dikenali.

### Cara menambahkan hero selanjutnya

1. Tambahkan baris di `summonedRoster` dengan ID unik permanen. Ikuti urutan kolom Brann. Jangan gunakan nama tampilan sebagai referensi di save. Pertahankan urutan original. Pastikan class dan bintang mengikuti tabel target.
2. Isi profil di `heroKits` atau buat tabel tier baru di `characters.js`. Tentukan HP, ATK utama, DEF fisik, interval, passive dan opsi skill. Hubungkan melalui `defineHero`. Tinjau `skillKit`, `classScaling`, `classAI`, warna dan referensi aset. Untuk ilustrasi final, gunakan aset lokal kartu, profil, preview HD dan sprite chibi. Hero pendatang memakai folder `assets/heroes/<id>/` dengan empat WebP dan indeks kolom lokal 0.
3. Berikan instance melalui `grantHero(p, definitionId)`. Profil baru v4 mendapat lima hero awal melalui seed(). seed(true) hanya digunakan untuk pengujian koleksi lengkap sebelum Ren. Untuk profil lama gunakan migrasi berversi atau hadiah satu kali. Hindari memberi ulang saat setiap load. Pindahkan gear melalui `equipItem` agar owner dan equipmentIds tetap sinkron.
4. Perbarui tes roster sesuai tahap. Uji profil, formasi, EXP, ascension, fusion, save lama, reload, skill, ultimate dan preview di Chrome. Perbarui status dan keputusan di README.


## Cara mencoba

1. Buka **Heroes**, pilih Alden lalu klik kartu di halaman detail untuk melihat ilustrasi aslinya. Kartu original memakai proporsi anime biasa.
2. Di **Formation**, pilih dua slot untuk bertukar posisi. Untuk memasukkan hero cadangan, pilih satu slot lalu klik wajah hero di bawah. Ada tiga preset yang tersimpan otomatis. Dua slot depan menerima lebih banyak aggro. Bone Archer mengincar barisan belakang.
3. Pilih **Enter Tower → Start Battle**. Gerakan, target, dan serangan dasar berjalan otomatis. Aktifkan **Auto** di samping kecepatan untuk penggunaan skill dan ultimate. Panel Top DPS di bawahnya merangkum tiga hero teratas.
4. **Skill** memakai MP dan cooldown sesuai class. **Ultimate** siap saat energi 100%. Hanya Tank dan Warrior yang otomatis menangkis serangan ke dirinya. Perisai di portrait menampilkan cooldown dan berlian merah menunjukkan jumlah musuh yang menarget hero tersebut.
5. Setelah lantai 2, coba masukkan Ren untuk menyerang musuh paling belakang. Di lantai 4 semua hero harus selamat. Coba taunt Kael dan heal Aria. Di lantai 10, parry membuka armor Dread Knight selama enam detik.
6. Buka **City → Blacksmith → Craft gear** atau gunakan pintasan Blacksmith dari Gear. Gunakan **Dailies** untuk farming dan **City** untuk membangun fasilitas.
7. Geser peta **City** dengan mouse atau jari. Gunakan roda mouse atau tombol − dan + untuk zoom. Pilih penanda bangunan atau buka daftar **Facilities**. Tingkatkan Town Hall untuk membuka fasilitas berikutnya.

| Input | Fungsi |
| --- | --- |
| 1–5 | Skill sesuai urutan panel battle |
| Shift + 1–5 | Ultimate |
| Esc | Pause, lihat target musuh dan statistik, atau kembali |
| 1× / 2× | Kecepatan battle |

![Formasi dengan kartu anime](docs/form.jpg)

![Battle dengan sprite chibi](docs/arena.jpg)

[Spesifikasi combat dan angka balancing](docs/combat.md) · [Cuplikan boss lantai 10](docs/boss-battle.webp)

![Peta Floating City](docs/city.jpg)

## Cakupan prototipe

- Enam class, 25 hero, level, Ascension A0–A5, Resonance R0–R5, dan skill upgrade. Angka biaya, hadiah, dan keseimbangan masih untuk uji coba.
- Tower berhenti di lantai 30. Seluruh sistem fase 03 dan 04 di atas berjalan lokal. Peta kota memakai posisi fasilitas tetap dan ilustrasi yang sama untuk semua level bangunan. Pembangunan bebas, pulau tambahan, eksplorasi airship dan awakening masih di luar cakupan.
- Progres lokal memakai `localStorage` dengan key `skybound-spire:guest:v1`. Gunakan browser, profil, dan lokasi file yang sama. Memindahkan file atau membersihkan data browser dapat menghilangkan akses ke save. Battle aktif tidak dilanjutkan saat reload. Belum ada akun atau cloud save.

## Struktur

- `src/tower.js` mengatur lantai, monster, hadiah, dan penyelesaian stage. `src/model.js` mengatur dungeon, fasilitas, stat akhir, inventaris dan snapshot berversi.
- `src/economy.js` menyimpan aturan gear, resep, potion, kota, summon dan pergantian slot. `src/workshop.js` merender panel. `src/drag.js` menangani pointer dan `progress.css` mengatur tampilan.
- `src/combat.js` menjalankan simulasi tanpa DOM. `src/battle-ui.js` mengatur HUD dan kontrol. `src/battle-fx.js` mengatur Canvas, suara, efek, dan atlas sprite hero serta musuh dengan pivot tengah bawah.
- `src/app.js` menangani navigasi menu, transaksi, dan perubahan profil. Untuk integrasi cloud, ganti adapter `saveStore` dan alur penyimpanan sinkron dengan layanan per akun yang memeriksa revisi dan memvalidasi transaksi di server.
- `src/city.js` mengatur navigasi peta dan interaksi fasilitas. [Aset dan prompt final](docs/art.md) mencatat sumber ilustrasi. Aset runtime ada di `assets/` dan kartu asli Alden serta acuan peta kota di `example/`.

## Pengujian

Jalankan `node --test tests/game.cjs tests/characters.cjs tests/progression.cjs` dengan Node.js modern. Tes mencakup simulasi 30 lantai, timing parry, targeting, progres, equipment, dungeon, roster, permanensi rarity, migrasi v1, save per akun, Fusion dan rumus atribut. Jalankan `node tests/browser.cjs` di lingkungan dengan modul Playwright dan Google Chrome untuk memeriksa UI desktop dan mobile serta persistensi save setelah reload. Set variabel lingkungan `SNAPSHOTS` ke folder tujuan jika ingin menyimpan screenshot pengujian.



### Hasil verifikasi · 17 Desember 2026

- 43 tes Node lulus, termasuk 18 tes game, 15 tes karakter dan 10 tes progres, audio serta gear. Migrasi diuji dengan snapshot v1, v2 dan v3 simulasi. Party awal pada level 25 dan skill level 5 dengan Auto berhasil menyelesaikan semua lantai tanpa summon. Pada simulasi Auto dengan EXP alami saja, tanpa gear dan latihan skill, party awal kalah di lantai 24. Pemeriksaan aset memverifikasi transparansi dan margin aman pada 304 frame pendatang. Save pribadi pengguna tidak dibuka untuk pengujian.
- Chrome headless lulus pada 1366×768, 390×844 dan 844×390. Mencakup koleksi, detail, atribut, Fusion Brann dengan duplikat uji, summon ×10, seret gear dan formasi, penolakan class dan slot salah, potion, pembangunan kota, tampilan boss lantai 20 dan 30, navigasi akhir dengan kemenangan simulasi, formasi Nera, victory Tower dan Daily, reload, preview kartu dan animasi, serta skill dan ultimate 25 hero.
- Pengujian UI tambahan mencakup preview Skill dan Ultimate, volume tersimpan, musik Home dan battle, kontrol Pause dan transfer pedang lintas class. Jalankan `node tests/audio.cjs` dengan Playwright dan Chrome untuk merender dan memeriksa level audio. Set `AUDIO_PREVIEW` ke `docs/soundtrack-preview.wav` bila ingin membuat ulang cuplikan. Ketujuh cuplikan BGM dan rangkaian SFX menghasilkan sinyal tanpa clipping pada volume default.
- Belum ada playtest pada perangkat fisik, uji sinkronisasi dengan server, atau penilaian balance jangka panjang. Screenshot [koleksi](docs/mercenaries.jpg) diambil dari profil uji.
