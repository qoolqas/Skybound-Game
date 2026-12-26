# Invasion — Ice Dragon

Buka lobi Tower setelah menuntaskan F60. Rekomendasi awal untuk kedua tim adalah Epic Skyward. Set Unique bisa diperoleh sejak kemenangan pertama. Lantai 70 belum tersedia sehingga perbandingan dengan perlengkapan F70 masih perlu diuji setelah rilis lantai tersebut.

## Urutan pertempuran

Kedua tim menggunakan formasi tersimpan yang berbeda. Masing-masing berisi satu hingga lima hero. Hero penambang harus dipanggil pulang. Pertarungan tidak memakai stamina, fatigue, atau ramuan. Tidak ada bantuan atau pengganti antar-tim.

1. Tim 2 bertahan selama maksimal 120 detik. Habisi semua musuh untuk memulai jeda 3 detik. HP, MP, energi, cooldown, dan hero yang gugur tidak direset antar-gelombang. Ice Dragon menggunakan Ice Prison dari jauh setiap 15 detik.
2. Setelah tiga gelombang selesai, Tim 1 langsung menghadapi Ice Dragon dengan kondisi awal penuh. Batas waktunya 180 detik.
3. Jika salah satu tim gugur seluruhnya atau waktu habis, percobaan berakhir. Percobaan baru selalu dimulai dari gelombang pertama.

| Gelombang | Musuh | Slot di grid 3×3 |
| --- | --- | --- |
| 1 | 6 Frost Wolf dan 3 Ice Archer | 6 + 3 |
| 2 | Ice Golem, 3 Frost Wolf dan 2 Ice Mage | 4 + 3 + 2 |
| 3 | Frost Giant, 2 Ice Archer dan Snow Priest | 6 + 2 + 1 |
| Bos | Ice Dragon | 9 |

Setiap monster besar tetap satu target dan satu bar HP. Slot menunjukkan luas formasi awal. Ice Dragon menetap di kanan arena. Dragon Claw dan Tail Sweep menghasilkan kerusakan fisik. Frozen Breath menyerang seluruh tim dengan sihir dan memberikan Chill. Tiap lapis mengurangi kecepatan serangan dasar 10%. Tiga lapis memicu Freeze.

Saat HP naga mencapai 70%, Ice Prison memilih hingga dua target dan Absolute Zero menyerang seluruh tim setelah peringatan 3 detik. Pada 30%, Frozen Rage mempercepat serangan dan pemakaian skill. Freeze berlangsung 4 detik secara default. Selama beku, hero tetap menerima kerusakan, pemulihan, dan perisai. Es tidak memiliki HP dan tidak bisa dihancurkan. Setelah mencair, hero kebal Freeze selama 5 detik.

### Dragon Claw dan Shatter

Ice Dragon memiliki 817.184 HP (+15%) dengan batas waktu tetap 180 detik. Dragon Claw menghasilkan 70% lebih banyak kerusakan dari versi awal. Target yang masih beku saat terkena serangan cakar menerima tambahan 50% sekali, sehingga pengalinya 1,7 × 1,5 = 2,55 sebelum mitigasi. Bonus ini hanya berlaku pada Dragon Claw dan Shatter. Tail Sweep, Frozen Breath, Absolute Zero, dan fase Tim 2 tidak memperoleh bonus tersebut.

Setelah Ice Prison di fase naga, Shatter menggantikan ayunan berikutnya. Naga memilih satu korban yang baru dibekukan, mengutamakan barisan depan. Lingkaran merah dan nama hero di bar bos memberi waktu 1,5 detik untuk memasang perisai atau memicu Break. Shatter menggunakan Physical DEF, tidak memecahkan es, dan tidak bisa ditangkis selama korban beku. Break membatalkan Shatter.

## Hall of Fame · Ice Dragon

Hanya kemenangan lengkap yang mencatat waktu. Waktu simulasi Tim 2 mencakup dua jeda antargelombang. Waktu Tim 1 dimulai setelah transisi. Pause dan animasi masuk naga tidak dihitung. Setiap fase dibulatkan ke seperseratus detik sebelum dijumlahkan. Kecepatan permainan tidak mengubah satuan waktu.

Rekor pribadi terbaik sepanjang masa tersimpan di `dragonBestCs`. Formasi, level, kekuatan, perlengkapan, skill, dan stat hero kedua tim saat mencetak rekor disimpan di `dragonTeams`. Daftar peringkat hanya mengambil kartu dan level. Profil Ice Dragon menampilkan detail kedua tim, terpisah dari rekor Kekuatan Tim. Rekor lama tanpa detail lengkap tetap tampil dan bisa dilengkapi saat pemain menyamai atau memperbaiki waktunya. Untuk akun online, Hall of Fame mengurutkan total terkecil lebih dulu. Jika sama, rekor yang lebih dulu diterima server menang. Migrasi memakai waktu penyimpanan terakhir untuk rekor yang sudah ada. Kemenangan versi lama tanpa waktu tidak bisa dihitung ulang. Server memeriksa rentang skor dari save, tanpa menyimulasikan ulang battle.

## Percobaan dan hadiah

Kemenangan pertama memberikan 1.500 Diamond. Setiap kemenangan berikutnya memberikan 500 Diamond, termasuk saat mencetak rekor baru. Akun dengan rekor Ice Dragon sebelumnya sudah dianggap pernah menang.

Kemenangan atau kegagalan ketiga memulai jeda 15 menit. Saat masuk, game langsung mencatat percobaan sehingga mundur atau menutup tab juga memakai satu kesempatan. Waktu tunggu memakai timestamp di save. Batas waktu ini bergantung pada jam perangkat. Hanya kemenangan atas naga yang memberikan hadiah.

Hadiah baru diberikan setelah kedua tim menang. Tim 2 memperoleh satu zirah acak (helm, badan, kaki, atau sepatu). Tim 1 memperoleh satu Main Hand atau Off Hand dengan kelas acak. Ada undian tambahan 5% untuk Ice Dragon Heart atau Ice Dragon Fang dengan peluang sama. Set ini tidak bisa ditempa. Stat tambahan bersifat tetap dan dijumlahkan sebelum pembulatan.

| Bagian | Tambahan |
| --- | --- |
| Senjata utama | ATK 3% |
| Tangan kedua | ATK 2% atau DEF 2% untuk perisai |
| Helm dan pelindung kaki | DEF 2% per bagian |
| Zirah | HP 3% |
| Sepatu dan kalung | HP 2% per bagian |
| Cincin | ATK 2% |

Nilai dasar set 150, dibandingkan Skyward 96. Bonus kumulatif 2/3/5/6 bagian memberi 42 ATK, 34 DEF dan 420 HP, 10% kecepatan serangan, lalu 30% ATK dan pengurangan durasi Freeze 15% menjadi 3,4 detik. Pasangan aksesori memberi 320 HP dan 6% pengurangan cooldown.

## Validasi

Jalankan `node --test tests/invasion.cjs` untuk aturan pertempuran, kesempatan, dan perlengkapan. Jalankan `node tests/invasion-ui.cjs` dengan Playwright dan Chrome untuk dua tim Skyward level 42, skill 11, kemenangan, muat ulang, mundur, kekalahan di kedua fase, dan waktu tunggu.

## Aset

Kedua atlas dibuat dengan imagegen bawaan. Pose naga disimpan dalam [satu atlas WebP](../assets/monsters/ice-dragon.webp) dan [18 ikon perlengkapan](../assets/loot/ice-dragon/) dikemas sesuai urutan indeks kelas dan slot yang dipakai game. Bawahan naga dan arena memakai aset yang sudah ada.

### Prompt sprite

> Original Ice Dragon boss for Skybound Spire, high quality Japanese fantasy anime side-view RPG battle sprite sheet. A transparent PNG with TWO equally sized poses in two equal horizontal rows stacked vertically, one entire dragon per row, no overlap, landscape dragon silhouettes on a roughly square sheet. Same identical colossal dragon facing LEFT in both. Top row: idle, forefeet planted, mighty broad icy wings arcing high diagonally backwards to the right, long neck curling down to a fierce snarling head at the left. Bottom row: attacking, same stance and feet, neck lunges forward and mouth opens wide toward the lower left, wings flare. No breath effect. A powerful quadrupedal glacier dragon, serrated crown of sapphire ice horns, glowing cyan eyes, ivory armor plates on navy scales, thick claws, translucent turquoise crystal wing membranes, curled spiked tail behind it. Bold dark indigo contours, clean graphic cel shading, strong bright highlights, simplified detail to read at small size. Full bodies including both wing tips and claws within frame. No environment, shadow, words, borders, ground or props. Transparent surrounding pixels.

### Prompt perlengkapan

> Original Ice Dragon Unique equipment inventory sprite atlas for anime RPG Skybound Spire. Wide landscape aspect ratio 2:1. EXACTLY 18 separate small item icons in a perfectly regular grid of 6 columns and 3 rows. All cells invisible, equally sized squares. Each item centered in its cell with wide transparent padding all around it. NO overlap. No text, no labels, no backgrounds, no boxes, no border. Common design for all: ice dragon ivory silver spikes, royal blue dark scales, gleaming faceted cyan crystal, touches of gold, bold indigo outlines with crisp Japanese fantasy game cel shading, clean at small sizes. Top row left to right: greatsword, battle axe, twin daggers together, bow, magic staff, cleric scepter. Middle row: tower shield, round shield, throwing knife, quiver of arrows, closed spellbook, floating crystal orb. Bottom row: horned helmet, chest plate, armored leggings, pair of armored boots, necklace with blue heart gem, gold ring with a fang-shaped blue jewel. Keep all rows and columns evenly spaced, each icon isolated. Transparent PNG.
