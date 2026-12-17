# Skybound Spire · Aset visual

## Arahan v0.4 untuk Common Folk

Gunakan kamera sejajar mata, komposisi tengah dengan ruang untuk label nama dan bintang. Per hero, simpan arahan kamera dan titik crop di `visualReferences`. Pertahankan pakaian warga tanpa zirah dan senjata sederhana dalam versi HD maupun chibi. Equipment tidak mengganti penampilan. [README](../README.md) memuat arahan fisik. Seluruh Common Folk sekarang memakai kartu dan sprite dari pengguna.

### Format aktual aset pengguna · 1★ dan 2★

Sumber ada di `assets/1star/` dan `assets/2star/`. Simpan satu set per nama. Contoh struktur untuk Brann menggunakan alias Dunfell.

| Folder | Contoh | Format aktual |
| --- | --- | --- |
| card | Dunfell’s Determined Gatekeeper.png | PNG potret, mendekati 3:4 |
| motion | Dunfell_m.jpg | JPG 2720 × 1530 berlatar hitam, 6 kolom × 2 baris, lari lalu serang |
| actions | Dunfell_a.jpg | JPG 2720 × 1530 berlatar hitam, 4 kolom × 1 baris, persiapan skill, bertahan, terkena hit, tumbang |

Jalankan `node tools/pack-heroes.cjs` dengan modul Sharp. Pengemas mengambil kata pertama nama kartu, mencocokkan nama motion dan actions tanpa membedakan kapital, dan memetakan Dunfell ke brann. Berkas asli tidak diubah. Warna mendekati hitam dipisahkan dari latar sebelum pemotongan berdasarkan komponen piksel yang tersambung. Periksa garis gelap dan ujung senjata secara visual setelah mengganti sumber JPG. Kompresi JPEG bisa meninggalkan sedikit artefak.

Hasil di `assets/heroes/<id>/` mencakup card.webp 432 × 576, preview.webp seukuran sumber, motion.webp 2040 × 512 dan actions.webp 340 × 1152. Motion menggunakan sel 340 × 256. Actions disusun vertikal dengan sel 340 × 288. Batas kaki 10 piksel dari bawah. Di browser, aset battle dimuat berdasarkan party dan disimpan dalam cache. Enam hero original mempertahankan sprite gabungannya. Pengemasan aset dan pemberian hero ke profil merupakan dua langkah terpisah, lihat [README](../README.md).

### Template lama untuk produksi manual

Format berikut adalah usulan untuk membuat aset baru. Pengemas saat ini menerima lembar JPG gabungan seperti pada tabel di atas.

#### Dari prompt ke sprite

Gunakan [halaman prompt](hero-prompts.html) atau [contoh lengkap Brann](brann-prompts.md). Buat lima **file sumber** per hero, misalnya dalam folder `brann/`. Nama folder mengikuti ID definisi. Simpan file asli terpisah dari aset runtime.

| File | Target sumber | Isi dan urutan baca |
| --- | --- | --- |
| `card.png` | 1152 × 1536, 3:4 | Ilustrasi HD mandiri, tanpa bingkai atau UI. Pakai untuk profil, preview, dan turunan kartu. |
| `idle.png` | 1024 × 1024, transparan | Satu model chibi hadap kanan sebagai referensi konsistensi. |
| `run.png` | 1536 × 1024, transparan | 3 kolom × 2 baris. Baca dari kiri ke kanan, baris atas dahulu. Enam langkah membentuk siklus. |
| `attack.png` | 1536 × 1024, transparan | 3 kolom × 2 baris. Frame 1 sama dengan idle. Kontak pada frame 4 untuk Tank/Warrior, 3 untuk Assassin, 5 untuk Archer, dihitung dari 1. |
| `actions.png` | 1024 × 1024, transparan | 2 kolom × 2 baris. Kiri atas persiapan skill, kanan atas bertahan, kiri bawah terkena hit, kanan bawah tumbang. |

**Cek sebelum integrasi.** Periksa ukuran nyata hasil generasi, alpha asli, jumlah pose, warna, sisi tangan, dan senjata yang mungkin terpotong. Bandingkan frame 6 lari dengan frame 1 untuk mengecek sambungan. Animasi serang perlu mencapai kontak saat simulator melepaskan hit. Panah yang sudah terbang, kilatan dan efek serangan dibuat oleh Canvas. Jangan gambar efek itu di sprite.

**Jika memakai format template lima PNG.** Pecah sel sumber 512 × 512, samakan skala dan pijakan. Susun ulang enam sel lari dan enam sel serang menjadi dua baris per hero di atlas motion. Sel runtime berukuran 340 × 256 dengan acuan pinggul x=170 dan tanah y=246. Atlas actions memakai sel 340 × 288. Posisi bertahan dipakai untuk parry Tank dan Warrior. Saat ini skill dan ultimate memutar rangkaian serangan yang sama dengan timing berbeda. Pose persiapan skill disimpan untuk pengembangan berikutnya.

`tools/pack.cjs` dan `tools/motion.cjs` berisi koordinat khusus untuk lembar enam hero lama. File sumber baru memerlukan pengemasan dan pemetaan aset baru sebelum dapat ditampilkan di game. Pertahankan kolom original dan pisahkan penggantian kartu dari penggantian sprite jika jadwal aset berbeda.

## Riwayat aset original

Peta interaktif City memakai `example/Fantasy Tower City Game Map (1).png` langsung dari pengguna. Posisi label bangunan ditentukan dalam persentase gambar di `src/city.js`.

Ilustrasi dibuat dengan ImageGen bawaan. Referensi kartu dan sprite Alden ada di `example/`. Preview besar Alden memakai gambar kartu asli. `tools/pack.cjs` memotong dan mengemas hasil generasi ke WebP dengan Sharp. Tombol dan ornamen antarmuka memakai SVG lokal.

## assets/spire.webp

Full bleed 16:9 landscape 2048x1152. Create a breathtaking polished hand painted AAA Japanese anime fantasy RPG key art environment, luminous blue sky with immense ivory clouds, epic vertical depth. This is the full screen main background of an original game Skybound Spire. Absolutely NO UI, text, letters, logos, borders, people or characters. The focal point exactly at center x=50% is a magnificent impossibly tall tapering complex cylindrical WHITE MARBLE MAGICAL TOWER rising to the heavens, bright sunlit white and gold with blue roofs, multiple fine floating gold orbital hoops and blue glowing bands encircling the upper spire, tip fading into radiant white light high at the top edge. A gorgeous medieval white citadel CITY with many sapphire blue conical rooftops, bridges, lush green gardens, and stunning long waterfalls spilling into sky below, spreads around the bottom of the tower on a giant floating rocky island. City at y=53%, lowest visible tips of central island at y=83%. Tower itself slender, tall, but grand in scale. Balanced wide panorama seen from the air. On either side, layers of OTHER smaller floating islands at various distances with ancient stone ruins and hanging vines, some distant flying birds, one beautiful small cream-sailed fantasy wooden flying airship in upper right at x=75%, y=30%. Deep rich cobalt blue upper sky grading to clear cyan, majestic rolling cumulus clouds with brilliant warm white sunlight from upper left, god rays, atmospheric perspective. Foreground framing bottom corners: close green foliage, a few tiny pink flowers, lush rocky cliff edges and ancient broken ivory arch pillars just at edges. Lower 20% in rich deep blue shadows. Refined intricate brushwork and crisp clear anime shapes, romantic adventure, vivid saturated colors, high contrast, professional stunning anime game splash illustration. No lens flare over city. No earth horizon or ocean, only clouds below.

## assets/arena.webp

Beautiful original hand painted Japanese anime fantasy RPG 2D side-view battle background, landscape 16:9, 2048x1152. Empty arena. In the foreground an expansive flat sunlit weathered warm ivory marble stone terrace on a sky-high fantasy castle, flat horizontal left to right across ENTIRE width, filling the LOWER 55 percent of the picture. The paving is large light pale tan stone tiles with grass and scattered petals in the cracks, fine gold inlaid concentric ring engraved in center floor, quiet clean large open playing area for characters, framed at VERY bottom by grass and flowers in shadow. At the BACK edge of the platform at y=45% a low broken decorative marble balustrade with ivy. Beyond is OPEN AIR overlooking a glorious vast cerulean sky with huge billowing white clouds, distant floating rocky islands with castles, waterfalls falling into white clouds below. On far left and right edges rising above balustrade are two tall grand ornate ruined ivory pillars with gold ornamentation and flowing royal blue banners with gold four-point star motif. Bright vibrant daylight, soft painted shadows, crisp cel shaded detail, rich vivid colors, professional 2D side-scrolling adventure game battle scene. No people, no creatures, no UI, NO words, no text, no logos.

## assets/hero0.webp – assets/hero5.webp

Referensi — example/Alden_ Three-Star Crimson Swordmaster.png

Create a polished game portrait art sheet 3 columns and 2 rows, EXACTLY SIX equally sized vertical portrait illustrations side by side full bleed edge-to-edge panels. Overall 9:8 ratio. No margins, no gutters, NO frames, NO symbols, NO UI, NO words, no stars, no text. Use the reference image only for the beautiful anime illustration style and identity of the first hero. These are six different adult heroes in the same RPG. Highly detailed exquisite classic anime GACHA CARD art, regular adult anime proportions, NOT chibi. Dynamic waist-up closeups, hair near top, face centered horizontally at upper third inside every panel. Flowing fabrics, gold glints and flecks, rich colors, polished eyes and hair, painterly anime backgrounds tinted with each palette, atmospheric rimlighting. All equally prominent. Left to right top row 1 2 3, bottom row 4 5 6. 1. Alden a crimson red spiky short haired male Warrior in silver armor and red scarf cape with sword, red eyes like reference. 2. Lyra a female elven archer with long mint green hair, pointed ears, green ranger cloak and a bow. 3. Kael a muscular male tank knight with short dark navy hair, blue cape and heavy silver armor, large blue shield. 4. Selene a beautiful lavender long haired female mage with a wide brim deep violet witch hat with gold stars and purple orb staff. 5. Aria a female cleric with long blonde hair, white and gold headband and white gold high collar priestess robes, blue jewel, holy staff. 6. Ren a young man assassin with silver short messy hair, black scarf covering lower face and black armor with purple trim, dual daggers.

## assets/i0.webp – assets/i11.webp

Game asset atlas on a fully transparent background. 4 columns x 3 rows of exactly 12 individual colorful ornate premium fantasy JRPG game menu ICONS with NO text. Landscape 4:3 aspect. Each object is entirely isolated and completely visible, centered in its own equal square tile with generous transparent gap all around. NO tile or background plate, no captions, no letters, no grid lines. Consistent bold readable iconic silhouettes with crisp dark navy outline and shiny gold edge highlights. Premium hand-drawn 2D anime cel shaded fantasy RPG inventory illustration with saturated jewel colors and gold trim. Row 1, left to right: 1. Handsome red spiky haired anime male swordsman head and red scarf facing slightly right in profile (heroes icon), 2. Two crossed elegant silver swords with gold hilts in front of a royal blue kite shield (formation icon), 3. brown leather adventurer backpack with gold buckle and rolled scroll (inventory icon), 4. silver hammer striking a dark steel anvil with orange sparks (forge icon). Row 2 left to right: 1. tiny beautiful ivory castle with sapphire blue roofs on grass (city icon), 2. unrolled cream parchment quest scroll with red wax seal and small white feather quill (quests icon), 3. ornate closed red and gold treasure chest with shining blue diamond (daily rewards icon), 4. sealed cream envelope with small white wings, red wax seal (mail icon). Row 3 left to right: 1. a single thick shining gold coin engraved with a four-point star, 2. a single vivid cyan blue faceted cut diamond gem, 3. a single tilted emerald green glowing stamina lightning bolt gold trimmed, 4. a cluster of purple crystal shards on grey rock. Precisely 4 per row, equal spacing, all equally visually large. No drop shadows.

## assets/atlas.webp

Referensi — example/Alden’s Warrior Sprite Sheet.png

A production game asset SPRITE SHEET on fully transparent background. 6 columns and 4 rows = 24 isolated chibi sprites in equal square cells. Wide 3:2 format. Reference for CHIBI ART STYLE and first hero appearance only. No text, NO grid lines, no UI, NO shadows, no pedestals. Thick clean dark outlines, vibrant colored, big head tiny body 2-heads high. Consistent scale, every sprite FULL BODY head to toe including weapon with a clear generous margin of transparent space on ALL sides, no touching each other. Readable small.
First 3 rows: same SIX heroes repeated in same column order for 3 frames, all facing toward RIGHT in 3/4 side view. Row 1 idle battle pose. Row 2 same heroes in running pose leaning forward. Row 3 same heroes in attack pose weapons thrust forward. NO magic effects. The six columns in each of those rows: 1. Alden a crimson red spiky short haired male Warrior in silver armor and red scarf cape with sword, red eyes like reference. 2. Lyra a female elven archer with long mint green hair, pointed ears, green ranger cloak and a bow. 3. Kael a muscular male tank knight with short dark navy hair, blue cape and heavy silver armor, large blue shield. 4. Selene a beautiful lavender long haired female mage with a wide brim deep violet witch hat with gold stars and purple orb staff. 5. Aria a female cleric with long blonde hair, white and gold headband and white gold high collar priestess robes, blue jewel, holy staff. 6. Ren a young man assassin with silver short messy hair, black scarf covering lower face and black armor with purple trim, dual daggers.
Last fourth row: SIX different chibi MONSTERS FACING LEFT, enemies in same style. From left to right: cute round aqua slime with angry face, green goblin with club, hooded skeleton archer, ferocious grey wolf, bulky mossy stone golem, black armored horned knight boss with glowing red sword. Keep all sprites separated, precisely six per row, exactly four evenly spaced rows.

## assets/actions.webp

Referensi — Hasil generasi sprites sebelum pengemasan

Create a second sprite atlas for the same side view anime RPG. Use the supplied sprite sheet as a precise character model reference. Keep the six heroes in EXACTLY the same order and character design and same thick dark outline and coloring. Replace all rows with four new animation poses, NO MONSTERS. This is a production game asset SPRITE SHEET on fully transparent background. 6 columns and 4 rows = 24 isolated chibi sprites in equal square cells. Wide 3:2. No text, grid lines, UI, shadows, pedestals or other objects beyond the hero and their weapon. Consistent scale. Leave transparent margin on ALL sides of EVERY cell, sprites never touch. Each individual character completely visible from head to toe including weapon. Every row shows same six heroes facing RIGHT in 3/4 side view with exactly same proportions as the reference. Column order: red swordsman, green elf ranger, blue shield knight, purple witch, white and gold priestess, silver haired ninja.
Row 1 CASTING: All six heroes raising their weapons UP to the sky in a magic spell pose with intense determined expression. 
Row 2 PARRY: Same six heroes bracing themselves behind their weapons held defensively across their chest, guarding against an incoming blow.
Row 3 HIT REACTION: Same six heroes flinching and leaning back, eyes squeezed shut in pain.
Row 4 DEFEATED: Same six heroes knocked out, lying fully horizontally on the ground, eyes closed, head on left and feet to the right. 
Exactly FOUR rows and SIX evenly spaced columns in each row, same order as reference. No magic effects or particles.

## assets/monsters.webp

Atlas baru dibuat dengan ImageGen bawaan dari baris musuh di `assets/atlas.webp`. Jalankan `node tools/pack.cjs <folder-output> --monsters` untuk mengemas empat baris animasi dari hasil generasi.

Create a dedicated MONSTERS ONLY game animation atlas in a precise regular grid. Use ONLY THE LAST ROW of the reference sheet as model designs. Ignore the first three rows completely. Transparent background. 1536x1024 wide landscape, exactly 6 columns and 4 rows, total 24 separate full-body isolated chibi enemy sprites, NO text, no grid lines, no background. Every sprite faces left. Preserve the designs, colors, bold clean outline and cel shading of these exact monsters in each row. All occupy the center of their own square cell including any weapons, leaving generous transparent margins of 12% each side. No contact, no shadows, no VFX. SAME SIX enemies repeated left to right in every row: 1 cute angry blue slime, 2 green goblin with club, 3 skeleton hooded archer, 4 gray dire wolf, 5 bulky mossy golem, 6 black horned helmet death knight with red sword and red cape.
Row 1: rushing to the left very fast in sprinting strides leaning into a run, slime jumping, wolf stretched out in mid leap. Row 2: attack wind-up, crouched low, building power, weapons drawn back, wolf baring teeth. Row 3: attacking left, lunging and swinging weapons towards the left, archer firing bow, wolf biting, golem punching, knight slashing. Row 4: hit reaction reeling backwards to the right with eyes closed, struck by a powerful attack from left. Make the four poses dynamic and distinct. No heroes.

## assets/motion.webp

ImageGen bawaan membuat tiga lembar animasi dari potongan dua kolom hero dalam `assets/atlas.webp`. Setiap hero memiliki enam frame lari dan enam frame serang. Gunakan `node tools/motion.cjs <folder-output>` untuk pengemasan dan penyelarasan pivot dari tiga file sumber. Efek skill digambar saat runtime di Canvas.

### Alden dan Lyra

Create a professional 2D GAME ANIMATION sprite atlas for the two characters in the supplied reference. New image must be WIDE LANDSCAPE 1536x1024 in 3:2 ratio. Exactly 6 columns x 4 rows = 24 distinct isolated full-body sprites on transparent background. No shadows, no effects, no words, no grid lines. Keep order and layout as follows. ROWS are animations from left to right. All facing RIGHT. Same consistent character scale, design, two-head-tall chibi side-view, colors and outlines exactly as reference. Each cell is an equal square. Keep generous clear transparent padding all around every single sprite, NO OVERLAPS, no cropping of weapons or hair. 
Row 1: SIX consecutive keyframes of Alden, red haired warrior with red cape and sword RUNNING RIGHT with weapon. 
Row 2: SIX consecutive attack animation keyframes of that SAME Alden, red haired warrior with red cape and sword doing a sweeping fiery sword attack. Pull sword back, lift above shoulder, step, slash forward, follow through low, recover. 
Row 3: SIX consecutive keyframes of Lyra, green-haired elf archer with bow RUNNING RIGHT with weapon. 
Row 4: SIX consecutive attack animation keyframes of that SAME Lyra, green-haired elf archer with bow doing a archery shot. Raise bow, nock arrow, progressively draw back, aim horizontally right, release, lower bow.
For BOTH running rows use DIFFERENT leg poses in each frame. 1 left foot forward full stride, 2 foot under hips passing, 3 push off bent knee, 4 opposite right foot forward full stride, 5 opposite foot under hips, 6 pushing off. Arms swinging, hair, scarf and clothing in motion. For both attack rows show anticipation, power, hit, follow-through. No projectile effects. Six equally spaced sprites in every row, four rows.

### Kael dan Selene

Create a professional 2D GAME ANIMATION sprite atlas for the two characters in the supplied reference. New image must be WIDE LANDSCAPE 1536x1024 in 3:2 ratio. Exactly 6 columns x 4 rows = 24 distinct isolated full-body sprites on transparent background. No shadows, no effects, no words, no grid lines. Keep order and layout as follows. ROWS are animations from left to right. All facing RIGHT. Same consistent character scale, design, two-head-tall chibi side-view, colors and outlines exactly as reference. Each cell is an equal square. Keep generous clear transparent padding all around every single sprite, NO OVERLAPS, no cropping of weapons or hair. 
Row 1: SIX consecutive keyframes of Kael, navy haired knight in blue cape with huge blue gold shield RUNNING RIGHT with weapon. 
Row 2: SIX consecutive attack animation keyframes of that SAME Kael, navy haired knight in blue cape with huge blue gold shield doing a shield bash. Draw shield in, crouch, brace, lunge sharply forward behind shield, follow-through and recover. 
Row 3: SIX consecutive keyframes of Selene, long purple haired witch with wide star wizard hat and purple orb staff RUNNING RIGHT with weapon. 
Row 4: SIX consecutive attack animation keyframes of that SAME Selene, long purple haired witch with wide star wizard hat and purple orb staff doing a spellcasting. Lift staff gradually over head, lean back, sweep staff forward, thrust right, settle, lower staff.
For BOTH running rows use DIFFERENT leg poses in each frame. 1 left foot forward full stride, 2 foot under hips passing, 3 push off bent knee, 4 opposite right foot forward full stride, 5 opposite foot under hips, 6 pushing off. Arms swinging, hair, scarf and clothing in motion. For both attack rows show anticipation, power, hit, follow-through. No projectile effects. Six equally spaced sprites in every row, four rows.

### Aria dan Ren

Create a professional 2D GAME ANIMATION sprite atlas for the two characters in the supplied reference. New image must be WIDE LANDSCAPE 1536x1024 in 3:2 ratio. Exactly 6 columns x 4 rows = 24 distinct isolated full-body sprites on transparent background. No shadows, no effects, no words, no grid lines. Keep order and layout as follows. ROWS are animations from left to right. All facing RIGHT. Same consistent character scale, design, two-head-tall chibi side-view, colors and outlines exactly as reference. Each cell is an equal square. Keep generous clear transparent padding all around every single sprite, NO OVERLAPS, no cropping of weapons or hair. 
Row 1: SIX consecutive keyframes of Aria, blonde white and gold robed priestess with gold and sapphire staff RUNNING RIGHT with weapon. 
Row 2: SIX consecutive attack animation keyframes of that SAME Aria, blonde white and gold robed priestess with gold and sapphire staff doing a casting holy light. Gather staff at chest, lift it above head, lean forward, thrust right, follow-through and settle. 
Row 3: SIX consecutive keyframes of Ren, silver short haired masked assassin with purple twin daggers and dark scarf RUNNING RIGHT with weapon. 
Row 4: SIX consecutive attack animation keyframes of that SAME Ren, silver short haired masked assassin with purple twin daggers and dark scarf doing a two quick knife strikes. Low crouch, pull daggers back, leap into a thrust, slash forward, cross the knives and recover.
For BOTH running rows use DIFFERENT leg poses in each frame. 1 left foot forward full stride, 2 foot under hips passing, 3 push off bent knee, 4 opposite right foot forward full stride, 5 opposite foot under hips, 6 pushing off. Arms swinging, hair, scarf and clothing in motion. For both attack rows show anticipation, power, hit, follow-through. No projectile effects. Six equally spaced sprites in every row, four rows.
