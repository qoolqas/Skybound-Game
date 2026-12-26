# F61–70 · Fallen Celestia

Chapter 7 · Kerajaan malaikat yang jatuh · [Roadmap dan spoiler setelah F100](../README.md#roadmap-tower)

**Sudah dipilih** — Fallen Celestia melanjutkan Skyward Citadel. Setiap lantai termasuk F61–69 harus sulit, dengan damage tinggi, pertahanan kuat, dan mekanik yang bisa dipelajari. Setiap regu memiliki miniboss dan formasi depan, tengah, belakang. Chapter ini mendapat set equipment serta background battle baru.

**Opsi C** — Enam monster dasar, tujuh kapten versi elite yang memakai model dasar, tiga miniboss berdesain unik (Rovanis F65, Edda F69, Cael F70), lalu Azrael. Total sepuluh desain. Seluruh sprite dasar, animasi khusus, arena dan ikon Eclipse sudah digunakan di battle atau menu game.

**Status build lokal** — F61–70 sudah dapat dimainkan. F71–80 tetap terbuka untuk perencanaan. Bagian desain mencatat arah awal. Untuk angka yang dipakai sekarang, lihat [hasil pengujian](#uji-celestia), [formasi dan reward](../src/tower.js), dan [simulasi combat](../src/combat.js).

## Janji di balik gerhana

Dulu para malaikat Celestia mencatat nama dan dunia asal setiap orang yang dipanggil oleh Spire. Tugas mereka menjaga jalan pulang. Sejak gerhana menetap di atas kerajaan, kristal hitam menutupi lingkaran cahaya mereka. Kini mereka mengenali setiap orang yang hendak melewati gerbang sebagai penyusup. Satu hal masih mereka ingat dengan sempurna, yaitu cara melindungi satu sama lain.

Azrael, panglima terakhir Celestia, masih menjaga daftar nama itu. Saat ia membuka keenam sayapnya di F70, pemain bisa melihat ribuan nama terukir di balik singgasana. Mengalahkannya membebaskan penjaga dari gerhana dan memulihkan catatan tersebut.

### Adegan dan petunjuk

Penutup F60 tetap sama. Tiap adegan F61–70 diputar otomatis sekali setelah kemenangan pertama jika tutorial aktif. Preview, kekalahan, dan Repeat Floor tidak memutar cerita. Pemain bisa membuka kembali adegan yang sudah terbuka di Game Handbook.

Lumi ditemani dua hero dari party pemenang yang bergiliran tiap lantai. Jika hanya ada satu hero, ia membawakan kedua bagian. Sprite memakai pose idle battle dan hanya pembicara yang bergerak naik turun. Game menyimpan ID pembicara untuk tiap lantai. Riwayat lama yang belum menyimpan ID memakai party aktif.

| Lantai | Adegan | Isi cerita |
|---|---|---|
| F61 | Gerbang Ketujuh | Bulu berujung hitam di syal Lumi menggambar jalan ke gerbang kembaran gerbang kota. |
| F62 | Bulu Emas Vela | Dua busur saling menyahut lewat bulu emas. |
| F63 | Dua Dentang | Nama Dunfell dan Skeld mengingatkan Lumi pada kedatangan Dain dan Fenna. Seorang hero menemukan namanya juga. |
| F64 | Doa Terakhir Iria | Iria sempat menyembuhkan luka Lumi saat kristal hitam terlepas. |
| F65 | Janji Penjaga | Sumpah di kaca patri menjanjikan kepulangan semua yang dipanggil Spire saat F100 ditaklukkan. Pembuka menanggapi pilihan prolog. |
| F66 | Gema dari Rumah | Hero mendengar suara dari rumah. Lumi hanya mendengar suaranya sendiri. |
| F67 | Di Balik Sayap | Di bangku yang dijaga Garron ada pesan untuk mereka yang tersesat. |
| F68 | Penunjuk Jalan | Tiga panah Lyss menuntun party ke tangga rahasia. |
| F69 | Daftar yang Belum Selesai | Buku Edda mencantumkan nama Lumi, tetapi kolom asalnya kosong. Hero mengingatkannya pada janji penjaga. |
| F70 | Suara dari Rumah | Saat gerhana surut, Lumi mendengar kembali suara dari Dunfell dan Skeld. Ia mengenali suara temannya lalu menandai F100 di peta. |

Untuk menulis adegan, tambahkan satu daftar `lines` di [story.js](../src/story.js) dan terjemahannya di [indonesian.js](../src/indonesian.js). Angka `0` dan `1` memilih hero, sedangkan nama ekspresi seperti `'map'` memilih Lumi. Hanya F66 memakai variasi personal `echoes` untuk hero 3★ ke atas. Hero 1★–2★ dan hero baru tanpa variasi memakai baris umum. Dunia asal Lumi tetap misterius. Simpan pengungkapan Other Gods sampai F100.

## Pasukan Celestia

| Role | Musuh dan ciri yang mudah dilihat | Perilaku dasar |
|---|---|---|
| Tank | **Fallen Guardian**, sayap terlipat menjadi perisai | Menahan penyerang terdekat. Saat dua Guardian menjaga sasaran yang sama, gunakan proteksi bergantian agar reduksi tidak menumpuk. |
| Warrior | **Corrupted Paladin**, pedang besar berbelah cahaya ungu | Membantu Guardian di garis depan. Berbalik menghadang penyerang yang menembus ke Priestess jika ia masih dalam jangkauan. |
| Assassin | **Blackwing Executioner**, dua bilah berbentuk bulu hitam | Memutari sisi atas atau bawah menuju Support, lalu Mage atau Archer. Tetap bisa dicegat dan terkena taunt. Dua Executioner memilih sisi berbeda. |
| Archer | **Fallen Valkyrie**, busur emas dan satu sayap patah | Menembak dari jauh. Saat menerima perintah, menandai hero belakang sebelum melepaskan panah. |
| Mage | **Eclipse Seraph**, cakram gerhana di belakang kepala | Menembakkan magic dari belakang. Mengunci posisi kelompok terpadat ketika mulai merapal serangan area. |
| Support | **Corrupted Priestess**, tongkat dengan lingkaran cahaya retak | Memulihkan satu rekan dengan persentase HP terendah. Batas awal 8% HP maksimal target tiap 12 detik. Tidak membangkitkan rekan yang mati. |

Setiap kapten wajib memiliki mekanik sendiri sesuai role, termasuk tujuh kapten yang memakai desain elite bersama. Misalnya Brannoc melindungi Mage, sedangkan Garron mengatur rotasi dua Tank. Gunakan lingkaran cahaya ganda, ikon pangkat di HP bar, dan nama pada preview. Tiap kapten mengganti skill berkala dasar dengan perintah khasnya agar dua skill tidak meledak bersamaan.

### Sprite dan animasi mekanik

[Preview interaktif](fallen-celestia/preview.html) · [GIF seluruh animasi](fallen-celestia/motion.gif) · [GIF enam skill](fallen-celestia/skills.gif) · [Perbandingan skala battle](fallen-celestia/battle-scale.png) · [Prompt dan sumber desain](fallen-celestia/prompts.md)

Enam monster sudah memiliki [atlas WebP](../assets/monsters/celestia/) dan preview lokal. Setiap monster menggunakan 16 frame dengan sel 340 × 288 dan pivot (170, 276). Atlas dasar 4×3 mengikuti urutan battle saat ini. Sel 0–3 untuk gerak, 4 memakai idle yang disetujui, 5–7 untuk serangan biasa, 8 untuk persiapan sihir, 9 untuk bertahan, 10 untuk hit, dan 11 untuk tumbang. Atlas terpisah berakhiran `-special.webp` berisi empat pose dalam satu baris, berurutan dari antisipasi, persiapan, pelepasan hingga pemulihan.

Untuk mengemas ulang, jalankan `node tools/pack-celestia.cjs` dengan Sharp. Uji atlas dan preview melalui `node tests/celestia-motion.cjs` dengan Sharp, Playwright, dan Chrome. Preview dan battle memakai atlas WebP yang sama. Waktu simulasi mengatur pose dan pelepasan serangan. Efek dan damage dipicu oleh event combat yang sama. Hero yang memutus persiapan harus bisa mencegah pelepasan. Pada mode efek minimal, pertahankan ikon, target, dan pose persiapan.

| Monster | Skill dan jenis | Tanda yang terbaca | Efek usulan dan respons pemain |
|---|---|---|---|
| Fallen Guardian | Wingwall · Buff | Tekuk lutut, angkat perisai, rentangkan sayap | Setelah 1,4 dtk, alihkan 35% damage satu rekan selama 4 dtk. Alihkan fokus ke unit lain. Versi Brannoc menggantikan efek ini. |
| Corrupted Paladin | Sundering Cleave · Serangan berat | Tarik pedang ke pinggang, angkat tinggi, hantam ke depan | Kerucut fisik 2,2× ATK setelah 1,5 dtk. Lindungi frontline atau stun saat pedang terangkat. |
| Blackwing Executioner | Dusk Ambush · Serbuan | Rendahkan badan, sapu kedua belati ke belakang, terjang | Kunci satu target belakang selama 1,2 dtk lalu serang 1,8× ATK. Taunt atau intercept sebelum kontak. |
| Fallen Valkyrie | Piercing Volley · Tembakan | Turunkan busur, tarik tali ke pipi, lepaskan anak panah | Bidik hero bertanda selama 1,5 dtk, lalu tembak 2× ATK fisik. Shield sebelum anak panah tiba. |
| Eclipse Seraph | Totality · Ultimate | Rapatkan tangan, angkat kristal di atas topeng, dorong kedua telapak | Sekali saat HP menyentuh 50%, kunci area terpadat selama 2 dtk, lalu hantam 2,6× ATK magic. Stun menghabiskan kesempatan. Sebar posisi awal atau siapkan mitigasi. |
| Corrupted Priestess | Last Prayer · Heal | Menunduk sambil memejamkan mata, angkat tongkat, arahkan permata ke rekan | Setelah 1,6 dtk pulihkan 8% HP maksimum satu target. Stun atau habisi target sebelum tongkat terulur. Versi Iria memakai 15%. |

Untuk uji pertama, beri jeda 12 detik per skill biasa dan selang minimal 2 detik antarpelepasan skill berat yang berbeda. Saat Wing Command meminjam pelaksana, kombo menggantikan cast reguler pelaksana pada siklus itu. Khusus F70, prioritaskan ward Azrael di atas seluruh cast lain. Preview visual memutar semua pose bersamaan agar mudah dibandingkan.

## Dua aturan yang perlu dipahami pemain

### 1. Wing Command · Perintah kapten

- Mulai persiapan pertama pada detik ke-5. Tampilkan ikon, garis ke pelaksana, dan penanda target selama 2 detik. Mulai persiapan berikutnya 14 detik setelah awal siklus sebelumnya. Uji waktu ini pada kecepatan battle tertinggi.
- Saat persiapan, stun pada kapten membatalkan siklus. Jika pelaksana wajib atau target mati, bagian kombo yang membutuhkannya batal. Serangan yang sudah dilepas mengikuti aturan proyektil biasa. Saat kapten gugur, sisa regu kembali bertarung dengan skill dasar.
- Bila ada lebih dari satu pelaksana yang sesuai, sorot unit terpilih sejak awal persiapan. Pemain bisa memutus kombo dengan membunuh unit itu. Hindari pemindahan target mendadak.
- Preview menampilkan satu petunjuk spesifik per lantai. Fokus per hero tetap bisa digunakan saat Auto. Jangan membuat stun, hero tertentu, atau input manual menjadi satu-satunya solusi.

### 2. Fallen Grace · Warisan sayap

Mulai F62, satu malaikat bertanda **bulu emas** terhubung ke satu penerima dengan **lingkaran kosong**. Tampilkan pasangan di preview dan saat kedua unit disentuh. Pilih pemberi dan penerima yang tetap untuk setiap lantai.

1. Jika pemberi gugur lebih dulu, satu bulu terbang ke penerima selama 2 detik. Bila penerima masih hidup saat bulu tiba, ia mendapat satu buff selama 8 detik.
2. Jika penerima gugur lebih dahulu, atau keduanya gugur pada tick yang sama, bulu padam. Tidak ada perpindahan ke unit lain, pengulangan, atau kebangkitan.
3. Jenis buff mengikuti peran pemberi. Guardian memberi shield 12% HP maksimal penerima, Paladin memberi +15% ATK, Executioner atau Valkyrie memberi +15% kecepatan serangan, Seraph memberi +15% Magic ATK. Angka awal ini perlu diuji.
4. Warisan tetap terjadi setelah kapten mati bila pasangan yang terhubung tidak melibatkan kapten. Perintah dan warisan memakai ikon berbeda. Maksimal satu warisan per battle. F70 mewariskan ke kapten, sehingga boss tidak mendapat shield mendadak ketika ward aktif.

Contoh F62, bunuh kapten lebih dulu untuk menghentikan salvo dan meniadakan warisan. Jika Valkyrie pengawal gugur lebih dulu, salvo kehilangan satu penembak tetapi kapten menembak lebih cepat selama 8 detik. Kedua pilihan punya keuntungan.

## Sepuluh lantai

Satu party Tower, maksimal lima hero. Gunakan grid musuh 3×3 untuk posisi masuk, lalu izinkan pergerakan normal. **Tebal** menandai kapten. Angka di depan peran menunjukkan jumlah unit. F61–69 menang setelah seluruh regu gugur. F70 langsung menang saat Azrael gugur. Usulan timer F61–64 tetap 120 detik, F65–70 diuji hingga 140 detik.

| F | Arena | Depan | Tengah | Belakang | Perintah kapten dan respons pemain |
|---|---|---|---|---|---|
| 61 | Shattered Halo | **Brannoc** (Tank) | Warrior, Assassin | Mage, Support | **Wingwall** mengalihkan 50% damage Mage ke Brannoc selama 5 dtk. Fokus Priestess saat ia terbuka atau hentikan Brannoc sebelum sayap menutup. |
| 62 | Broken Quiver | Tank | Warrior, Assassin | **Vela** (Archer), Archer, Support | **Twin Volley** menandai hero belakang terjauh. Vela dan Valkyrie pengawal menembak berurutan. Gunakan shield atau singkirkan salah satu penembak. |
| 63 | Stair of Feathers | Tank | Warrior, **Sable** (Assassin) | Archer, Mage | **Black Feather** mengunci hero dengan persentase HP terendah. Archer menandai jalur Sable. Taunt saat Sable melintas atau jatuhkan Archer sebelum tanda matang. |
| 64 | Chapel of Mercy | 2 Tank | Warrior, Assassin | **Iria** (Support), Mage | **Last Prayer** memulihkan 15% HP maksimal Guardian yang paling terluka. Habisi target sebelum rapalan selesai atau serang Iria. Jika kedua Guardian mati, Iria kembali memakai heal dasar. |
| 65 | Oath of the Hundredth Gate | Tank | **Rovanis** (Warrior), Assassin | Mage, Archer, Support | **Sundered Oath** memerintahkan Guardian memukul depan. Executioner masuk dari sayap 2 dtk kemudian. Simpan taunt untuk serbuan kedua atau fokus Executioner lebih awal. |
| 66 | Choir of Shadows | Tank | Warrior, Assassin | **Orris** (Mage), Mage, Support | **Echo of Night** meledakkan area terpadat. Mage pengawal mengulangi serangan di titik yang sama 1,5 dtk kemudian dengan 50% damage. Sebar posisi awal atau hilangkan pengulangnya. |
| 67 | The Folded Wings | **Garron** (Tank), Tank | Warrior, Assassin | Mage, Archer | **Twin Aegis** menugaskan dua Tank melindungi Archer selama 3 dtk per giliran. Setelahnya ada celah 4 dtk tanpa proteksi. Simpan burst atau fokus Mage yang bebas. |
| 68 | Hunt at Vespers | Tank | Warrior, 2 Assassin | **Lyss** (Archer), Support | **Dusk Hunt** mengirim dua Assassin ke hero belakang yang ditandai dengan jeda 2 dtk. Intercept yang pertama, taunt yang kedua, atau jatuhkan Lyss. |
| 69 | The Book of Names | 2 Tank | Warrior, Assassin | **Edda** (Support), Mage, Archer | **Final Litany** memilih heal F64 bila ada Tank di bawah 40% HP. Jika tidak, perintahkan Archer menembakkan dua panah. Ikon dikunci saat persiapan. Tekan satu Tank untuk memancing heal atau fokus Edda. |
| 70 | Throne of the Eclipse | Azrael (2×2), Tank | Blok Azrael berlanjut, Assassin | **Cael** (Mage), Archer, Support | **Eclipse Edict** mengatur perlindungan dan salvo sebelum ward, lalu serbuan sayap setelah ward. Habisi Cael agar semua perintah berhenti atau buru Azrael untuk menang lebih cepat. |

### Pasangan Fallen Grace dan petunjuk sebelum battle

| Lantai | Pemberi → penerima | Petunjuk untuk pemain |
|---|---|---|
| F61 | Belum aktif | Saat sayap menutup Mage, arahkan satu hero ke Priestess. |
| F62 | Valkyrie pengawal → Vela | Kalahkan Vela lebih dulu agar bulu emas kehilangan tujuan. |
| F63 | Paladin → Sable | Awasi HP hero belakang saat Paladin tumbang. |
| F64 | Guardian atas → Iria | Guardian atas meninggalkan shield untuk Iria. |
| F65 | Guardian → Rovanis | Habisi Executioner sebelum memecah barisan depan. |
| F66 | Seraph pengawal → Orris | Menghilangkan ledakan kedua memperkuat sihir Orris sebentar. |
| F67 | Guardian pengawal → Valkyrie | Biarkan shield habis sambil memburu Seraph. |
| F68 | Executioner atas → Lyss | Putuskan perburuan dengan mengalahkan Lyss lebih dulu. |
| F69 | Paladin → Valkyrie | Paksa Edda memilih heal saat Valkyrie mendapat bonus ATK. |
| F70 | Guardian → Cael | Guardian melindungi Cael bahkan setelah gugur. |

## Konsep kapten eksklusif

[Perbandingan dengan Paladin biasa](fallen-celestia/bosses/lineup.png) · [Prompt desain](fallen-celestia/bosses/prompts.md)

| Kapten | Ciri visual | Tanda sebelum perintah |
|---|---|---|
| [Rovanis · The Oathbreaker](fallen-celestia/bosses/rovanis-idle.png) | Warrior F65. Helm tertutup bermata merah, jambul merah, bahu berkepala elang dan kapak dua tangan. | **Sundered Oath**. Rovanis mengetukkan gagang kapak. Guardian menghantam depan. Dua detik kemudian, mata kapak mengarah ke sasaran Executioner. |
| [Edda · Keeper of the Scales](fallen-celestia/bosses/edda-idle.png) | Support F69. Mahkota emas, sayap putih bernoda, neraca berisi tetes hijau dan anak panah merah. | **Final Litany**. Neraca miring ke tetes hijau untuk memulihkan Guardian atau ke panah merah untuk memerintahkan tembakan ganda. Kunci pilihan saat cast dimulai. |
| [Cael · Warden of Names](fallen-celestia/bosses/cael-idle.png) | Mage F70. Topeng bercelah violet, dua cincin berpotongan, kitab nama berantai. | **Eclipse Edict**. Kitab menampilkan lambang perisai, busur atau belati mengikuti unit yang diperintah. Kematian Cael menghentikan kombo. Azrael tetap dapat memakai Ultimate sendiri. |

### Animasi tiga kapten dan Azrael

[Preview interaktif](fallen-celestia/bosses/motion.html) · [GIF ringkasan empat karakter](fallen-celestia/bosses/motion.gif) · [PNG dan prompt](fallen-celestia/bosses/motion-prompts.md) · [Atlas WebP](../assets/monsters/celestia/)

Delapan atlas memuat 72 pose. Setiap karakter memiliki 12 pose dasar dengan urutan yang sama seperti pasukan Celestia. Sel 4 memakai idle yang disetujui. Tiga kapten memakai sel 340 × 288 dengan pivot (170, 276). Azrael memakai sel 640 × 448 dengan pivot (320, 428) agar ujung sayap dan pedangnya muat. Untuk menampilkan skala battle di preview, gunakan pengali 0,70 untuk kapten dan 0,60 untuk Azrael.

Nomor pose 12 dan seterusnya mengacu ke atlas `-special.webp` empat kolom. Kurangi 12 untuk mendapatkan indeks lokal. Dalam preview, pilih karakter dan gerakan lalu gunakan tombol ‹ dan › untuk memeriksa setiap pose. Mode perbesar mengikuti karakter. Matikan mode itu untuk melihat efek pada target.

| Karakter | Pose khusus | Urutan dalam preview |
|---|---|---|
| [Rovanis](fallen-celestia/bosses/motion.html#rovanis) | 12–15 | Angkat kapak, ketuk gagang, arahkan mata kapak, kembali siap. Guardian menghantam depan pada detik 2 dan Executioner menyerbu belakang pada detik 4. |
| [Edda](fallen-celestia/bosses/motion.html#edda) | 12 → 13 atau 14 → 15 | Neraca seimbang, lalu pilih tetes hijau atau panah merah, kemudian turunkan neraca. Setelah persiapan 2 detik, tampilkan heal atau dua tembakan berselang 0,5 detik. |
| [Cael](fallen-celestia/bosses/motion.html#cael) | 12 → 13, 14 atau 15 | Buka kitab dan pilih satu perintah. Perisai Guardian bertahan 5 detik, salvo Valkyrie mengincar belakang, serbuan Executioner muncul setelah ward. |
| [Azrael](fallen-celestia/bosses/motion.html#azrael) | 5–7, 12–15, 16–19, 20–23 | Crown of Light memakai serangan dasar dengan jendela parry. Total Eclipse menutup sayap selama 4 detik. Black Dawn mengangkat pedang selama 2 detik. Last Judgment mengunci target selama 3 detik sebelum empat tebasan dan dua bilah. |

Fallen Grace memakai pose tumbang pemberi dan efek bulu emas menuju penerima. Simulasi interupsi memperlihatkan stun pada kapten, parry, ward pecah, atau Break saat Ultimate sesuai klip. Preview menampilkan pelaksana yang relevan dengan tiap mekanik. Preview dapat diputar secara terpisah. Di Tower waktu dan target mengikuti simulasi combat.

Kemas ulang dengan `node tools/pack-celestia-bosses.cjs` menggunakan Sharp. Jalankan `node tests/celestia-motion.cjs` dengan Sharp, Playwright dan Chrome untuk menguji atlas dan preview kedua kelompok.

## F70 · Azrael, The Fallen Archangel

[Idle Azrael](fallen-celestia/bosses/azrael-idle.png) · [Formasi uji](fallen-celestia/bosses/formation.png) · [Preview interaktif dengan Break](fallen-celestia/bosses/preview.html) · [GIF Last Judgment](fallen-celestia/bosses/last-judgment.gif)

Azrael berambut putih panjang, memakai zirah putih berurat violet dan mahkota emas di depan lingkaran gerhana hitam. Empat sayap berbulu putih menghitam di ujung, sedangkan pasangan tengah telah menjadi kristal ungu. Ia membawa greatsword berlapis emas. Cael, penjaga terakhir kitab nama, memimpin pertahanan dari belakang.

**Formasi 2×2**. Azrael menempati sel 0, 1, 3, 4 dari grid 3×3 sebagai satu unit, satu target, satu bar HP, dan satu stagger. Satu serangan area mengenai boss sekali per hit. Titik tengah blok di (840, 373,5) mengikuti grid Tower saat ini. Di preview 1200 × 600, tampilkan Azrael selebar 345 dan setinggi 230 piksel, hampir dua kali tinggi unit biasa. Hindari memperkecil sayap dengan memaksanya masuk ke sel sprite 340 × 288. Battle menggunakan bingkai 640 × 448 tersendiri.

Rancangan ini mengeluarkan Paladin dan Guardian kedua dari delapan musuh semula. Lima pengawal tersisa mengisi ruang untuk perintah Cael. Pertahankan jumlah total HP dan ancaman regu sebagai sasaran uji. Periksa ulang balancing karena ada dua penyerang lebih sedikit. Preview memakai Throne of the Eclipse, dengan jarak vertikal pengawal direnggangkan agar sayap, senjata, dan wajah tetap terbaca.

| Jalur | Depan | Tengah | Belakang |
|---|---|---|---|
| Atas | Azrael | Azrael | Cael |
| Tengah | Azrael | Azrael | Valkyrie |
| Bawah | Guardian pemberi warisan | Executioner | Priestess |

1. **Di atas 50% HP · Crown of Light.** Azrael menyerang garis depan dengan tebasan yang bisa di-parry. Cael bergantian memberi perintah Guardian melindungi Priestess selama 5 detik dan Valkyrie membidik hero belakang. Lewati perintah yang tak lagi memiliki pelaksana.
2. **50% HP · Total Eclipse.** Azrael menutup keenam sayapnya. Batalkan persiapan Cael, hentikan kombo yang belum dilepas, lalu jalankan ward Tower 4 detik. Jika ward pecah, pulse memberi damage normal. Jika gagal, damage area menjadi dua kali lipat. Hindari serangan berat lain selama jendela ini.
3. **Sesudah ward · Black Dawn.** Azrael membuka keenam sayap. Ia mengangkat pedang selama 2 detik lalu menyapu bagian depan. Jika Cael dan Executioner masih hidup, perintah berikutnya mengirim Executioner ke belakang. Mulai persiapan paling cepat 3 detik setelah pulse. Jangan tumpuk benturan tebasan dan serbuan pada detik yang sama.

### Ultimate khusus · Last Judgment

Aktif sekali saat HP Azrael mencapai 30% atau kurang. Tunggu sampai ward dan pulse selesai serta beri jarak minimal 3 detik dari pulse terakhir. Tunda Wing Command dan serangan berat selama Ultimate. [Empat pose](fallen-celestia/bosses/azrael-last-judgment.png) menggambarkan sayap menutup, pedang terangkat, tusukan, dan pemulihan.

1. **Tanda selama 3 detik.** Azrael memilih satu hero hidup dengan rasio HP terendah. Tampilkan nama, kristal dan lingkaran di kaki target. Nerissa adalah contoh di preview. Break selama persiapan membatalkan seluruh Ultimate dan menghabiskan kesempatan ini.
2. **Empat sayap putih.** Empat tebasan cahaya berurutan mengenai seluruh party sebagai magic damage. Siapkan mitigasi tim sebelum tebasan pertama.
3. **Dua sayap kristal.** Dua bilah violet menyusul ke hero bertanda. Target tetap sama meski terkena heal. Shield bisa menahan bilah dan jika target gugur sisa bilah padam. Jangan memindahkan tanda.
4. **Pemulihan.** Azrael bertumpu pada pedang sebelum melanjutkan fase kedua. Beri ruang bagi pemain untuk membalas. Kemenangan tetap langsung terjadi bila Azrael tumbang.

Empat gelombang masing-masing memakai 43% ATK. Dua bilah susulan masing-masing memakai 95% ATK. Damage akhir mengikuti pertahanan target. Seluruh rangkaian termasuk pemulihan berlangsung 5,5 detik. Ward pada 50% HP menyerap 5,5% HP maksimal Azrael.

Pemain yang menghabisi Cael lebih dahulu memperoleh fase kedua yang lebih aman. Tim dengan burst tinggi dapat melewati pengawal dan langsung menyerang Azrael. Pertahankan kemampuan mengalahkan Azrael selama Cael masih hidup. Uji juga apakah memburu Priestess terlalu dominan dibanding dua strategi itu.

## Epic Eclipse · Perlengkapan Celestia

Zirah marmer putih dengan tepian emas, sayap asimetris, kristal obsidian, dan garis cahaya violet. Enam slot inti dan dua aksesori. Main Hand serta Off Hand mengikuti enam class. Dasar **124** berada di antara Epic Skyward (96) dan Unique Ice Dragon (150). Ice Dragon tetap punya bonus persentase per bagian dan resistansi Freeze.

| Bagian inti | Tambahan kumulatif setiap ambang |
|---|---|
| 2 | +35 ATK |
| 3 | +25 DEF dan +350 HP |
| 5 | +8% kecepatan serangan |
| 6 | +26% ATK |

Kalung **Halo of Dawn** memberi 340 HP dan 15 Magic DEF. Cincin **Ring of Dusk** memberi 31 ATK dan 3,5 poin crit. Pasangan memberi 270 HP dan pengurangan cooldown 5,5%. Pertahankan substat acak aksesori. Bandingkan 6 Skyward, campuran 4+2, 3+3, dan 6 Eclipse karena melepas bonus enam bagian bisa menurunkan power sementara.

- **F61–70** mengikuti peluang aksesori Tower, 2% biasa, 3% F65, 5% F70. Aksesori bisa didapat sebelum boss.
- **F65 pertama** memberi satu pilihan Main Hand Eclipse sesuai class. Simpan hak pilih bila pemain menutup layar agar hadiah tidak hilang atau tergandakan.
- **F70 pertama** memberi Chest Armor Eclipse dan 2 **Eclipse Core**. Replay memberi 1 Eclipse Core. Buka enam resep inti setelah clear F70 di Blacksmith Lv.4 dengan 1 Core per item ditambah gold dan ore sesuai rumus Epic.
- Pertahankan bonus gear Skyward untuk melawan boss F70. Ice Dragon dan Eclipse sama-sama memenuhi syarat tier. Ice Dragon tetap eksklusif Invasion. Pertahankan Daily tier saat menguji chapter ini. First clear memberi 2.000 Diamond per lantai. Replay F65 dan F70 memberi 95 Diamond selama kuota lima replay milestone harian tersisa. Quest boss memberi 2.800 Diamond. Pengali suplai first clear dan replay boss adalah 5× Gold dan 6× Ore. Daily tetap enam tier. [Prompt dan sumber ikon Eclipse](fallen-celestia/gear/prompts.md).

## Tiga background battle

[Preview formasi F61, F65 dan F70](fallen-celestia/bosses/preview.html#gates) · [Perbandingan arena](fallen-celestia/arenas/preview.webp) · [PNG sumber dan prompt](fallen-celestia/arenas/prompts.md)

| Lantai | Background | Komposisi |
|---|---|---|
| 61–64 | [Gates of Fallen Celestia](../assets/celestia-gates.webp) | Jembatan marmer dari Skyward menghadap gerbang retak berlambang sayap emas. Gerhana baru menyentuh tepi matahari. |
| 65–69 | [Cathedral of the Lost](../assets/celestia-cathedral.webp) | Kaca patri menggambarkan jalan pulang menuju gerbang bersayap. Kristal ungu merambat di kedua sisi. Matahari tinggal sabit di balik atap yang runtuh. |
| 70 | [Throne of the Eclipse](../assets/celestia-throne.webp) | Gerhana total di atas singgasana kosong. Cincin emas patah dan lempeng batu melayang di belakang Azrael. Saat Last Judgment, efek korona mengikuti pusat gerhana. |
| Setelah menang F70 | [Dawn over Celestia](../assets/celestia-dawn.webp) | Cahaya kembali ke singgasana, kristal menjernih dan nama-nama menyala di lempeng batu. Gunakan transisi lembut setelah Azrael kalah. |

WebP 1774 × 887 sudah tersedia untuk preview. Mode Potongan HP menampilkan latar saja dengan rasio 390 × 622, terpusat di bawah. Kaca patri tetap utuh, sedangkan gerhana di kiri katedral terpotong. Untuk F70, pusat gerhana ada di sekitar 50% lebar dan 17,2% tinggi gambar. Saat integrasi Tower, sesuaikan titik efek dengan potongan layar dan cek keterbacaan HP bar, indikator target, serta ikon kapten pada kecepatan tinggi.

## Patokan balance

Screenshot Hall of Fame 25 Desember 2026 menampilkan rekor Tim 1 sebesar 52.977 untuk pemain dan 75.442, 79.075, 82.812 untuk tiga peringkat teratas. Itu tidak mengungkap build lengkap, distribusi semua pemain, atau tingkat kemenangan. Gunakan untuk memilih sampel, tanpa syarat minimum power.

Simulasi lokal pada game saat ini, 10 seed per kombinasi per lantai. Party uji Gideon, Alsar, Nerissa, Cassian, Khun Phaen. Ascension maksimum, R0, semua skill Lv.12, Training Ground dan Arcane Archive Lv.4, Auto tanpa potion atau fokus manual. Setiap hero memakai delapan slot tanpa substat acak. Semua sampel menang 10/10 di masing-masing lantai. Angka waktu adalah median detik simulasi. Tim uji tidak merekonstruksi akun leaderboard.

| Build | Power | F59 · Elite Hunt | F60 · Boss |
|---|---:|---:|---:|
| Lv.42 Ashen | 53.184 | 16,6 | 61,5 |
| Lv.60 Skyward | 75.617 | 12,0 | 44,6 |
| Lv.60 Skyward, enam inti Ice Dragon pada Gideon dan Alsar | 83.064 | 11,8 | 43,7 |
| Lv.60 Ice Dragon | 99.371 | 9,9 | 34,9 |

F59 selesai saat kedua elite mati. Mengubah objektif menjadi eliminasi regu sudah menambah durasi. Uji dengan HP moderat dahulu. Selisih power antara dua tim tengah cukup besar, tetapi waktu F60 hanya berbeda sekitar satu detik.

### Sasaran endgame baru

Gunakan total HP gabungan seluruh regu, bukan pengali per unit. Ukur HP terhadap HP gabungan awal F60 termasuk pengawal, tanpa summon dan ward. Untuk serangan, ukur damage yang diterima setelah DEF sebelum heal atau shield, relatif terhadap HP maksimum korban. Gunakan target hero Skyward Lv.60 sesuai role yang diincar. Semua angka di tabel adalah titik awal untuk simulasi, bukan hasil pengujian F61–70.

| F | Batas | Durasi saat menang | Total HP relatif F60 | Damage satu kombo jika diabaikan | Tim acuan |
|---|---|---|---|---|---|
| 61–62 | 120 dtk | 60–80 dtk | 1,15–1,25× | 35–45% HP | A5 Skyward |
| 63–64 | 120 dtk | 75–95 dtk | 1,30–1,40× | 45–55% HP | A5 Skyward |
| 65 | 140 dtk | 95–120 dtk | 1,55× | 55–65% HP | A5 Skyward, skill 15 |
| 66–67 | 140 dtk | 95–120 dtk | 1,65–1,75× | 55–65% HP | Skyward, sebagian upgrade |
| 68–69 | 140 dtk | 105–130 dtk | 1,85–1,95× | 65–75% HP | Skyward terlatih atau campuran Ice Dragon |
| 70 | 140 dtk | 115–135 dtk | 2,10× | 70–80% HP | Skyward terlatih atau campuran Ice Dragon |

Untuk Guardian, naikkan HP dan DEF lebih dulu. Untuk barisan belakang, gunakan proteksi dan interaksi antarunit agar fokus yang berhasil terasa bernilai. Targetkan satu serangan biasa menyerang 5–9% HP Tank Skyward atau 9–14% HP hero rapuh. Ukur serangan gabungan ke satu target. Hindari KO dari HP penuh sebelum peringatan sempat dibaca. Jika satu mekanik selalu dilewati oleh burst area, cek distribusi HP kapten dan posisi awal sebelum menambah HP semua unit.

Uji kedua timer pada seed sama. Tambah 20 detik hanya jika tim yang memutus kombo dengan benar masih sering kalah waktu dengan sisa HP musuh di bawah 15%. Jika menang mudah sebelum 90 detik, naikkan tekanan atau ubah urutan serangan dahulu. Jika tim mati di awal, tambahan waktu tidak membantu.

### A6, level hero, dan skill

**Keputusan progres** — A6 baru bisa dilakukan setelah F65 selesai (clear ≥ 65). Pertarungan pertama F65 harus bisa dimenangkan pada A5. Membuka akses A6 tidak langsung menaikkan rank hero. Biaya mengikuti rumus Gold dan Shard untuk rank berikutnya, dengan tambahan lima level sehingga cap 1★–5★ berturut-turut menjadi 50, 55, 60, 65, 70. Bandingkan A5 dengan gear lebih baik dan A6 sesudah F65.

**Skill tetap maksimal Lv.15**, termasuk setelah A6 terbuka. Syarat latihan Lv.1–15 tetap mengikuti cap A5. Hero 4★ tetap bisa melatih skill Lv.15 pada Lv.60.

**Pembanding lokal** — Simulator memakai aturan A6 dan Eclipse dari game. Party 4★ yang sama seperti tabel F59–60, semua skill 15, delapan slot per hero. Angka ini menunjukkan perubahan power dan belum memprediksi kemenangan di chapter baru.

| Build | A5 Lv.60 | A6 Lv.65 | Perubahan |
|---|---:|---:|---:|
| Skyward | 75.617 | 80.469 | +6,4% |
| Eclipse | 85.049 | 89.964 | +5,8% |
| Ice Dragon | 99.371 | 104.631 | +5,3% |

Ukur waktu nyata dari clear F60 ke F65 dan F70 pada akun lama dengan stok resource dan akun yang baru menyelesaikan F60. Catat percobaan, ganti formasi, replay untuk upgrade, dan waktu menunggu. Tambahan 20 detik pada enam lantai hanya menambah paling banyak dua menit untuk satu rangkaian kemenangan. Ritme progres bergantung pada berapa kali pemain harus memperbaiki strategi dan build.

### Pertanyaan untuk playtest

| Skenario | Target awal | Jika gagal |
|---|---|---|
| F61, sampel 75 ribu, 10 seed | Auto murni menang paling banyak 5 kali. Dengan fokus, targetkan 7–9 kemenangan. Tim 53 ribu boleh tertahan untuk memperbaiki gear. | Bandingkan jalur Assassin, heal, dan proteksi Brannoc. |
| F65, sampel 75 ribu, 10 seed berpasangan | Fokus Executioner mengurangi jumlah hero yang gugur dibanding Auto pada seed yang sama. | Periksa jalur Assassin dan waktu antara pukulan Guardian dan serbuan. |
| F69, sampel 75–83 ribu | Kedua keputusan Edda muncul ketika pemain mengubah target. Heal tidak membuat battle macet. | Periksa batas 40% dan jarak antarheal. |
| F70, tim Skyward tanpa 5★, 10 seed | Targetkan 2–4 kemenangan dengan fokus pada jalur A6. Bandingkan A5 tanpa Unique. Catat hasil Auto terpisah. | Cek damage pada Cael, waktu menembus ward, dan kematian pertama sebelum mengubah HP boss. |
| F70, sampel 99 ribu | Jalur langsung ke Azrael menghemat waktu. Tim tetap sempat melihat ward. | Periksa ancaman pengawal dan transisi pada 50% HP. |

<a id="uji-celestia"></a>

## Balance 26 Desember 2026

F61 memberi ruang untuk tim sekitar 70 ribu power. F65 mempertahankan Rovanis sebagai ujian sebelum A6. F66–70 meningkatkan ATK, terutama pada F69 dan F70. HP F69 dan F70 serta batas waktu tetap. Setelah ward, Black Dawn menghantam barisan depan sebesar 3,2× ATK. Last Judgment memberikan empat gelombang magic 1,05× ke seluruh tim dan dua serangan 1,55× ke target terkunci. Break sebelum gelombang pertama tetap membatalkan serangan.

Uji Auto Lv.65 A6, R0, kota Lv.4, semua skill Lv.15, 40 item Ice Dragon, tanpa potion. Urutan slot Alsar, Savyra, Elian, kosong, Nerissa, Gideon. Setiap variasi mengganti satu slot. Setiap lantai diuji terpisah pada 20 seed yang sama mengikuti urutan tools/simulate-celestia.cjs.

| Variasi | Power | Menang F68 | Menang F69 | Menang F70 | Rerata KO F70 |
|---|---:|---:|---:|---:|---:|
| Tim awal | 102.742 | 20 | 19 | 7 | 2,1 |
| Elian diganti Cassian | 102.974 | 20 | 20 | 15 | 1,6 |
| Gideon diganti Khun Phaen | 102.915 | 0 | 0 | 0 | 5,0 |
| Nerissa diganti Cassian | 106.752 | 20 | 1 | 0 | 4,5 |

Seed game tetap per lantai. Variasi seed mengukur sensitivitas hasil terhadap roll. Mengulang Auto dengan kondisi identik tidak mengacak ulang seed. Di seed bawaan F70, tim dengan Cassian menggantikan Elian kalah di Auto dan menang ketika tiga penyerang fokus ke Azrael sejak awal. Tidak ada syarat kelas untuk masuk.

## Arsip hasil uji sebelum penyesuaian 26 Desember

Jalankan `node tools/simulate-celestia.cjs 10 61 70`. Setiap baris memakai sepuluh seed berpasangan tanpa potion. Tim berisi Gideon, Alsar, Nerissa, Cassian dan Khun Phaen, kota Lv.4, skill Lv.15, delapan item Skyward per hero. F61–65 memakai A5 Lv.60 (75.617 power). F66–70 memakai A6 Lv.65 (80.469 power). Kolom fokus hanya mengubah perintah awal, skill tetap Auto.

| Lantai | Perintah awal | Menang Auto | Menang fokus | Median waktu menang fokus |
|---|---|---:|---:|---:|
| 61 | Cassian → Priestess | 1/10 | 10/10 | 77,1 dtk |
| 62 | Khun Phaen → Vela | 7/10 | 10/10 | 68,1 dtk |
| 63 | Cassian → Sable | 5/10 | 9/10 | 81,2 dtk |
| 64 | Khun Phaen → Iria | 7/10 | 10/10 | 77,4 dtk |
| 65 | Alsar → Executioner | 3/10 | 8/10 | 117,5 dtk |
| 66 | Cassian → Executioner | 1/10 | 5/10 | 134,6 dtk |
| 67 | Khun Phaen → Seraph | 4/10 | 8/10 | 104,3 dtk |
| 68 | Cassian → Executioner pertama | 7/10 | 7/10 | 95,2 dtk |
| 69 | Khun Phaen → Edda | 9/10 | 9/10 | 92,6 dtk |
| 70 | Alsar, Cassian dan Khun Phaen → Azrael | 5/10 | 3/10 | 94,4 dtk |

F65 dan F66 menjadi titik penting sebelum dan sesudah A6. Pada seed bawaan, mengarahkan Alsar ke Executioner menghasilkan kemenangan A5 di F65 dalam 118,7 detik. Mengarahkan Cassian ke target yang sama menghasilkan kekalahan. Pada F70, Auto menang lebih sering dengan Skyward A6 tetapi memerlukan median 131,4 detik saat menang. Fokus langsung membuat kemenangan lebih cepat sekaligus lebih berisiko. Dengan Skyward A5, hasil F70 adalah 0/10 Auto dan 1/10 fokus. Dengan Ice Dragon A5 (99.371 power), keduanya 10/10. Eclipse lengkap hanya dapat dipakai untuk pembanding replay setelah F70.

Angka ini berlaku untuk satu formasi dan sepuluh variasi RNG. Game memakai seed tetap per lantai. Mengulang taktik yang identik tidak mengundi seed baru. Perlu playtest untuk menilai waktu farming, tim tanpa Gideon, tim 5★, tekanan F68–69 dan perbedaan build leaderboard.

### Verifikasi sebelum rilis

- `node --test tests/celestia.cjs` menguji formasi, save lama, progres, hadiah, interupsi perintah, Fallen Grace, ward dan Last Judgment.
- `node tests/celestia-ui.cjs` menguji Chrome desktop dan portrait. `node tests/celestia-motion.cjs` menguji atlas dan preview. Keduanya memerlukan Playwright dan Chrome, pengujian atlas juga memakai Sharp.
- Untuk database Hall of Fame yang telah memasang leaderboard Ice Dragon, jalankan [migrasi F70](../supabase/leaderboard_celestia.sql) sebelum merilis client. Uji pembaruan peringkat Tower dan Ice Dragon dengan save di atas F60. Migrasi belum dijalankan pada server.
- Dua pengujian balance lama di `tests/equipment.cjs` dan `tests/progression.cjs` masih gagal pada skenario F50–60, termasuk saat perubahan Celestia dilepas dari simulasi. Periksa terpisah sebelum rilis.
