# Skybound Spire · Aset visual

Untuk semua sprite hero baru dan revisi, ikuti [standar chibi Nerissa V2](character-style.md). Gunakan catatan di bawah untuk format file, urutan pose, dan pengemasan.

## Pippa 3★

Acuan pose untuk [sprite Pippa](../assets/heroes/pippa/motion.webp) adalah sel pertama baris kedua. Tinggi idle 193 piksel dalam sel 340 × 256. Gunakan [Nerissa V2](character-style/nerissa-v2.png) untuk proporsi dan [Aria](character-style/aria.png) untuk detail kain.

```text
Pippa, a petite alchemist facing right. Match the idle pose's round brass glasses, two visible teal eyes, copper bob in broad curls, small side bun with a teal ribbon and gold leaf, gold-edged teal cape, yellow scarf and brown apron with a cream hem. Keep just two waist vials, red and blue, and a simple gold leaf motif on the skirt. Present one green flask in the forward hand, then toss it underhand. For Cocktail, grip a large green test tube with both hands, shake it up and down, then lift it upright with the cork off. Keep glasses on throughout. No airborne flask, glow or fireworks in the art.
```

## Elite 4★

[Master PNG dan prompt](elite-art.md) menggunakan satu kartu dan satu lembar transparan 4 × 4 per hero. Jalankan `node tools/pack-heroes.cjs --elite` dengan Sharp untuk membuat empat WebP per hero. Pengemas mengatur titik pinggul tiap pose secara manual dan menghasilkan ukuran sel yang sama dengan 1★ dan 2★.

## Arahan v0.4 untuk Common Folk

Gunakan kamera sejajar mata, komposisi tengah dengan ruang untuk label nama dan bintang. Per hero, simpan arahan kamera dan titik crop di `visualReferences`. Pertahankan pakaian warga tanpa zirah dan senjata sederhana dalam versi HD maupun chibi. Equipment tidak mengganti penampilan. [README](../README.md) memuat arahan fisik. Seluruh Common Folk sekarang memakai kartu dan sprite dari pengguna.

### Format aktual aset pengguna · 1★ dan 2★

Sumber ada di `example/assets/1star/` dan `example/assets/2star/`. Simpan satu set per nama. Contoh struktur untuk Brann menggunakan alias Dunfell.

| Folder | Contoh | Format aktual |
| --- | --- | --- |
| card | Dunfell’s Determined Gatekeeper.png | PNG potret, mendekati 3:4 |
| motion | Dunfell_m.jpg | JPG 2720 × 1530 berlatar hitam, 6 kolom × 2 baris, lari lalu serang |
| actions | Dunfell_a.jpg | JPG 2720 × 1530 berlatar hitam, 4 kolom × 1 baris, persiapan skill, bertahan, terkena hit, tumbang |

Jalankan `node tools/pack-heroes.cjs` dengan modul Sharp. Pengemas mengambil kata pertama nama kartu, mencocokkan nama motion dan actions tanpa membedakan kapital, dan memetakan Dunfell ke brann. Berkas asli tidak diubah. Warna mendekati hitam dipisahkan dari latar sebelum pemotongan berdasarkan komponen piksel yang tersambung. Periksa garis gelap dan ujung senjata secara visual setelah mengganti sumber JPG. Kompresi JPEG bisa meninggalkan sedikit artefak.

Hasil di `assets/heroes/<id>/` mencakup card.webp 432 × 576, preview.webp seukuran sumber, motion.webp 2040 × 512 dan actions.webp 340 × 1152. Motion menggunakan sel 340 × 256. Actions disusun vertikal dengan sel 340 × 288. Batas kaki 10 piksel dari bawah. Di browser, aset battle dimuat berdasarkan party dan disimpan dalam cache. Keenam hero original memakai format yang sama di `assets/heroes/original-<nama>/` untuk motion dan actions. Pedang Kael sudah menyatu dengan sprite. Lokasi kartu dan preview mereka tetap. Pengemasan aset dan pemberian hero ke profil merupakan dua langkah terpisah, lihat [README](../README.md).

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

Peta interaktif City memakai `assets/city.webp` dengan referensi `example/Fantasy Tower City Game Map (1).png` langsung dari pengguna. Posisi label bangunan ditentukan dalam persentase gambar di `src/city.js`.

Ilustrasi dibuat dengan ImageGen bawaan. Kartu Alden ada di `assets/alden-preview.png` dan referensi sprite di `example/`. Preview besar Alden memakai gambar kartu asli. `tools/pack.cjs` memotong dan mengemas hasil generasi ke WebP dengan Sharp. Tombol dan ornamen antarmuka memakai SVG lokal.

## assets/spire.webp

Full bleed 16:9 landscape 2048x1152. Create a breathtaking polished hand painted AAA Japanese anime fantasy RPG key art environment, luminous blue sky with immense ivory clouds, epic vertical depth. This is the full screen main background of an original game Skybound Spire. Absolutely NO UI, text, letters, logos, borders, people or characters. The focal point exactly at center x=50% is a magnificent impossibly tall tapering complex cylindrical WHITE MARBLE MAGICAL TOWER rising to the heavens, bright sunlit white and gold with blue roofs, multiple fine floating gold orbital hoops and blue glowing bands encircling the upper spire, tip fading into radiant white light high at the top edge. A gorgeous medieval white citadel CITY with many sapphire blue conical rooftops, bridges, lush green gardens, and stunning long waterfalls spilling into sky below, spreads around the bottom of the tower on a giant floating rocky island. City at y=53%, lowest visible tips of central island at y=83%. Tower itself slender, tall, but grand in scale. Balanced wide panorama seen from the air. On either side, layers of OTHER smaller floating islands at various distances with ancient stone ruins and hanging vines, some distant flying birds, one beautiful small cream-sailed fantasy wooden flying airship in upper right at x=75%, y=30%. Deep rich cobalt blue upper sky grading to clear cyan, majestic rolling cumulus clouds with brilliant warm white sunlight from upper left, god rays, atmospheric perspective. Foreground framing bottom corners: close green foliage, a few tiny pink flowers, lush rocky cliff edges and ancient broken ivory arch pillars just at edges. Lower 20% in rich deep blue shadows. Refined intricate brushwork and crisp clear anime shapes, romantic adventure, vivid saturated colors, high contrast, professional stunning anime game splash illustration. No lens flare over city. No earth horizon or ocean, only clouds below.

## assets/arena.webp

Beautiful original hand painted Japanese anime fantasy RPG 2D side-view battle background, landscape 16:9, 2048x1152. Empty arena. In the foreground an expansive flat sunlit weathered warm ivory marble stone terrace on a sky-high fantasy castle, flat horizontal left to right across ENTIRE width, filling the LOWER 55 percent of the picture. The paving is large light pale tan stone tiles with grass and scattered petals in the cracks, fine gold inlaid concentric ring engraved in center floor, quiet clean large open playing area for characters, framed at VERY bottom by grass and flowers in shadow. At the BACK edge of the platform at y=45% a low broken decorative marble balustrade with ivy. Beyond is OPEN AIR overlooking a glorious vast cerulean sky with huge billowing white clouds, distant floating rocky islands with castles, waterfalls falling into white clouds below. On far left and right edges rising above balustrade are two tall grand ornate ruined ivory pillars with gold ornamentation and flowing royal blue banners with gold four-point star motif. Bright vibrant daylight, soft painted shadows, crisp cel shaded detail, rich vivid colors, professional 2D side-scrolling adventure game battle scene. No people, no creatures, no UI, NO words, no text, no logos.

## assets/hero0.webp – assets/hero5.webp

Referensi — assets/alden-preview.png

Create a polished game portrait art sheet 3 columns and 2 rows, EXACTLY SIX equally sized vertical portrait illustrations side by side full bleed edge-to-edge panels. Overall 9:8 ratio. No margins, no gutters, NO frames, NO symbols, NO UI, NO words, no stars, no text. Use the reference image only for the beautiful anime illustration style and identity of the first hero. These are six different adult heroes in the same RPG. Highly detailed exquisite classic anime GACHA CARD art, regular adult anime proportions, NOT chibi. Dynamic waist-up closeups, hair near top, face centered horizontally at upper third inside every panel. Flowing fabrics, gold glints and flecks, rich colors, polished eyes and hair, painterly anime backgrounds tinted with each palette, atmospheric rimlighting. All equally prominent. Left to right top row 1 2 3, bottom row 4 5 6. 1. Alden a crimson red spiky short haired male Warrior in silver armor and red scarf cape with sword, red eyes like reference. 2. Lyra a female elven archer with long mint green hair, pointed ears, green ranger cloak and a bow. 3. Kael a muscular male tank knight with short dark navy hair, blue cape and heavy silver armor, large blue shield. 4. Selene a beautiful lavender long haired female mage with a wide brim deep violet witch hat with gold stars and purple orb staff. 5. Aria a female cleric with long blonde hair, white and gold headband and white gold high collar priestess robes, blue jewel, holy staff. 6. Ren a young man assassin with silver short messy hair, black scarf covering lower face and black armor with purple trim, dual daggers.

## assets/i0.webp – assets/i11.webp

Game asset atlas on a fully transparent background. 4 columns x 3 rows of exactly 12 individual colorful ornate premium fantasy JRPG game menu ICONS with NO text. Landscape 4:3 aspect. Each object is entirely isolated and completely visible, centered in its own equal square tile with generous transparent gap all around. NO tile or background plate, no captions, no letters, no grid lines. Consistent bold readable iconic silhouettes with crisp dark navy outline and shiny gold edge highlights. Premium hand-drawn 2D anime cel shaded fantasy RPG inventory illustration with saturated jewel colors and gold trim. Row 1, left to right: 1. Handsome red spiky haired anime male swordsman head and red scarf facing slightly right in profile (heroes icon), 2. Two crossed elegant silver swords with gold hilts in front of a royal blue kite shield (formation icon), 3. brown leather adventurer backpack with gold buckle and rolled scroll (inventory icon), 4. silver hammer striking a dark steel anvil with orange sparks (forge icon). Row 2 left to right: 1. tiny beautiful ivory castle with sapphire blue roofs on grass (city icon), 2. unrolled cream parchment quest scroll with red wax seal and small white feather quill (quests icon), 3. ornate closed red and gold treasure chest with shining blue diamond (daily rewards icon), 4. sealed cream envelope with small white wings, red wax seal (mail icon). Row 3 left to right: 1. a single thick shining gold coin engraved with a four-point star, 2. a single vivid cyan blue faceted cut diamond gem, 3. a single tilted emerald green glowing stamina lightning bolt gold trimmed, 4. a cluster of purple crystal shards on grey rock. Precisely 4 per row, equal spacing, all equally visually large. No drop shadows.

## assets/atlas.webp

Referensi — example/Alden’s Warrior Sprite Sheet.png

A production game asset SPRITE SHEET on fully transparent background. 6 columns and 4 rows = 24 isolated chibi sprites in equal square cells. Wide 3:2 format. Reference for CHIBI ART STYLE and first hero appearance only. No text, NO grid lines, no UI, NO shadows, no pedestals. Thick clean dark outlines, vibrant colored, big head tiny body 2-heads high. Consistent scale, every sprite FULL BODY head to toe including weapon with a clear generous margin of transparent space on ALL sides, no touching each other. Readable small.
First 3 rows: same SIX heroes repeated in same column order for 3 frames, all facing toward RIGHT in 3/4 side view. Row 1 idle battle pose. Row 2 same heroes in running pose leaning forward. Row 3 same heroes in attack pose weapons thrust forward. NO magic effects. The six columns in each of those rows: 1. Alden a crimson red spiky short haired male Warrior in silver armor and red scarf cape with sword, red eyes like reference. 2. Lyra a female elven archer with long mint green hair, pointed ears, green ranger cloak and a bow. 3. Kael a muscular male tank knight with short dark navy hair, blue cape and heavy silver armor, large blue shield. 4. Selene a beautiful lavender long haired female mage with a wide brim deep violet witch hat with gold stars and purple orb staff. 5. Aria a female cleric with long blonde hair, white and gold headband and white gold high collar priestess robes, blue jewel, holy staff. 6. Ren a young man assassin with silver short messy hair, black scarf covering lower face and black armor with purple trim, dual daggers.
Last fourth row: SIX different chibi MONSTERS FACING LEFT, enemies in same style. From left to right: cute round aqua slime with angry face, green goblin with club, hooded skeleton archer, ferocious grey wolf, bulky mossy stone golem, black armored horned knight boss with glowing red sword. Keep all sprites separated, precisely six per row, exactly four evenly spaced rows.

## Arsip sprite gabungan — actions.webp

Referensi — Hasil generasi sprites sebelum pengemasan

Create a second sprite atlas for the same side view anime RPG. Use the supplied sprite sheet as a precise character model reference. Keep the six heroes in EXACTLY the same order and character design and same thick dark outline and coloring. Replace all rows with four new animation poses, NO MONSTERS. This is a production game asset SPRITE SHEET on fully transparent background. 6 columns and 4 rows = 24 isolated chibi sprites in equal square cells. Wide 3:2. No text, grid lines, UI, shadows, pedestals or other objects beyond the hero and their weapon. Consistent scale. Leave transparent margin on ALL sides of EVERY cell, sprites never touch. Each individual character completely visible from head to toe including weapon. Every row shows same six heroes facing RIGHT in 3/4 side view with exactly same proportions as the reference. Column order: red swordsman, green elf ranger, blue shield knight, purple witch, white and gold priestess, silver haired ninja.
Row 1 CASTING: All six heroes raising their weapons UP to the sky in a magic spell pose with intense determined expression. 
Row 2 PARRY: Same six heroes bracing themselves behind their weapons held defensively across their chest, guarding against an incoming blow.
Row 3 HIT REACTION: Same six heroes flinching and leaning back, eyes squeezed shut in pain.
Row 4 DEFEATED: Same six heroes knocked out, lying fully horizontally on the ground, eyes closed, head on left and feet to the right. 
Exactly FOUR rows and SIX evenly spaced columns in each row, same order as reference. No magic effects or particles.

## Arena khusus boss

Ketiga ilustrasi memakai ImageGen bawaan dan dikemas ke WebP kualitas 91. Setiap prompt terdiri dari bagian umum diikuti arahan untuk satu arena. Berkas di bawah ini dipakai untuk pratinjau lantai dan pertarungan.

```text
Create one ultrawide landscape 2:1 edge-to-edge game BACKGROUND illustration for a lavish 2D side-view fantasy JRPG boss battle. High-end hand painted anime environment, luminous layered atmospheric perspective, refined painterly edges, rich jewel colors, spectacular scale. Perfectly centered horizon, straight-on symmetrical view across an empty arena, camera slightly elevated. CRITICAL game layout: top 48% is spectacular epic architecture, a clearly recognizable ornate empty high-backed throne on a shallow distant dais centered around 36% image height, framed by huge flanking features. LOWER 52% must be an uninterrupted, perfectly flat wide walkable stone floor extending from left edge to right edge all the way to camera, subtle perspective slabs, a very understated inlaid elliptical ornament, quiet midtone underfoot. All steps, hazards, pillars, lights and clutter stay behind the far edge of the floor entirely in upper half. Absolutely no people, monsters, characters or silhouettes, no UI, lettering, symbols of text, borders or watermarks. No foreground objects, no foreground stairs.
```

[black-crown.webp](../assets/black-crown.webp)

```text
The Black Crown, a fallen sky citadel's immense Gothic throne hall high above luminous clouds at a golden eclipse. Towering black and gilded flying buttresses and ribs soar out of view. Cascades of long torn black velvet banners with embroidered gold wing crests and deep burgundy lining. Behind the imposing empty black iron and gold spiked throne a radiant pale gold eclipse halo through a vast broken lancet arch, floating castle spires in the luminous mist. Twin colossal winged stone reliefs integrated into flanking pillars. Diagonal warm shafts of light across deep blue violet shadows, tiny drifting gold dust. Aged slate blue-grey marble battlefield with restrained antique gold filigree and soft honey reflections. Majestic, solemn, ominous.
```

[winter-throne.webp](../assets/winter-throne.webp)

```text
Throne of Winter. Ethereal moonlit palace of the frost sorceress. An extravagant empty throne carved from a fan of translucent sapphire ice blades in a vast open cathedral of frozen crystal and silver. Towering faceted blue crystal columns, sweeping silver filigree arches, hanging icicles and fine chains with teardrop jewels, tiny glimmering snow motes. A huge luminous pale moon behind the central crown of ice, through open arches a flowing turquoise and lavender aurora over midnight mountains. Refractions and elegant argent detailing. Calm blue periwinkle glacial floor made from wide polished frost stone slabs, muted moonlit reflections and faint delicate inset snowflake pattern. Keep floor medium blue, no white glare. Breathtaking and regal.
```

[cinder-altar.webp](../assets/cinder-altar.webp)

```text
Crown of Cinders, the volcanic dragon king's caldera throne altar. Monumental obsidian citadel built into a volcano above a sea of molten gold lava. Enormous sculpted black basalt DRAGON WINGS sweeping out symmetrically behind the central empty black and bronze throne with a blazing molten crown, towering jagged spires and heavy suspended iron chains, curtains of lava falling from impossibly high ledges far behind the platform. Through the opening a violent glowing orange red volcanic sky with smoke. Ember sparks in the distant air, exquisite brass ornament. Dramatic orange rim lighting separates layered shapes. Dark cool charcoal plum basalt slab floor, dim bronze inlays, muted reflected furnace light, no lava or bright cracks on the fighting surface. Intimidating, apocalyptic grandeur.
```

## Motion dan actions musuh

Setiap monster dan boss memakai [satu atlas WebP](../assets/monsters/) dengan nama sesuai ID di [tower.js](../src/tower.js). Gunakan `node tools/pack-monsters.cjs` dengan Sharp untuk mengemas ulang. Jalankan `node tests/monster-motion.cjs` dengan Playwright dan Chrome untuk mengecek ukuran atlas, garis kaki, dan pemilihan frame.

| Baris | Kolom 1 | Kolom 2 | Kolom 3 | Kolom 4 |
| --- | --- | --- | --- | --- |
| 1 | Langkah 1 | Langkah 2 | Langkah 3 | Langkah 4 |
| 2 | Diam | Ancang-ancang | Kontak | Pemulihan |
| 3 | Persiapan kekuatan | Bertahan | Terpukul | Tumbang |

Semua sel berukuran 340 × 288 dengan titik acuan (170, 276). Skala ditentukan sekali per monster dari pose diam dan ruang yang dibutuhkan keseluruhan set. Dread Knight memakai titik pinggul manual agar ayunan pedang dan jubah tidak menggeser badan. Pose dipilih oleh [battle-fx.js](../src/battle-fx.js) berdasarkan jarak tempuh dan waktu simulasi. Gambar diam musuh dari atlas lama tidak digunakan lagi.

### Sumber dan prompt ImageGen bawaan

Tiap PNG transparan memuat dua karakter. Referensi memakai atlas lama yang diperkecil ke lebar 900 piksel. Gabungkan prompt umum dan baris Monster A / Monster B untuk masing-masing file.

```text
Create ONE portrait 1024x1536 TRANSPARENT PNG video game sprite atlas. EXACTLY 4 columns and 6 rows of equally sized square cells. EXACTLY 24 isolated small full-body chibi sprites, no grid lines, no text, no effects, no ground shadow, no other objects. Attached art is the identity and line art reference for TWO specific monsters. Preserve chibi proportions, bold dark outline, detailed clean cel shading, costume and palette. ALL characters face LEFT in all cells, side-on orthographic, feet near bottom, same head and body size in every frame. Keep every weapon, horn, and cape within its cell, generous transparent gutters between all drawings. No clipping or touching.
TOP THREE ROWS repeat monster A ONLY. BOTTOM THREE ROWS repeat monster B ONLY. Each block of 12 sprites has the same order:
First row of FOUR: four distinct phases of a run cycle moving left, legs apart, passing, opposite stride, airborne.
Second row of FOUR: idle ready standing, windup lifting weapon or limb, ATTACK contact extended toward left, follow-through recovery.
Third row of FOUR: charging power pose, defensive brace, knocked back flinching in pain, defeated flat on ground.
```

- [0.png](../example/assets/monsters/source/0.png) · winter.webp · Monster A: Winter Regent, blue-caped ice queen with silver horned crown and icy lance (rightmost column), thrusts lance. Monster B: Rimecaller, little blue wizard with broad hat and crystal staff (first column), points staff to cast.
- [1.png](../example/assets/monsters/source/1.png) · cinder.webp · Monster A: Ember Sovereign, massive black dragon king with crimson bat wings, gold-trimmed black armor and fiery greatsword (rightmost column), swings blade. Monster B: Cinder Imp, small red winged devil with flaming hair and trident (first column), thrusts fork.
- [2.png](../example/assets/monsters/source/2.png) · monsters.webp · Monster A: Dread Knight in black and gold horned closed helmet with red eye slit, long red cape and wide crimson sword (last column), swings sword. Monster B: Green goblin with brown hood and spiked wooden club (second column), swings club.
- [3.png](../example/assets/monsters/source/3.png) · monsters.webp · Monster A: hooded skeleton Bone Archer with wooden bow and arrows (third column), draws bow then shoots. Monster B: moss green stone golem (fifth column), huge rock fist punch.
- [4.png](../example/assets/monsters/source/4.png) · monsters.webp · Monster A: Azure Slime angry jelly blob (first column), bounces and spits. Monster B: Dire Wolf, gray shaggy wolf on four paws (fourth column), gallops on all fours then lunges to bite.
- [5.png](../example/assets/monsters/source/5.png) · winter.webp · Monster A: Glacier Guard, ice golem holding ice shield (second column), punches. Monster B: Snow Priest, purple hooded white owl with holy book (fourth column), opens book to cast.
- [6.png](../example/assets/monsters/source/6.png) · cinder.webp · Monster A: Pyre Seer, purple witch carrying fireball (second column), projects fire with her hand. Monster B: Basalt Hulk, coal golem with orange lava cracks (third column), massive punch.
- [7.png](../example/assets/monsters/source/7.png) · winter.webp dan cinder.webp · Monster A: Frostfang, white fox with turquoise tail on four paws (third column of winter image), pounces. Monster B: Ash Prowler, black panther with flaming tail on four paws (fourth column of fire image), pounces.

### Pengawal dan Winter Regent

Empat sumber ini dibuat dengan ImageGen bawaan. Gabungkan prompt umum berikut dengan deskripsi A dan B di bawahnya. Kemas khusus empat sumber ini dengan `node tools/pack-monsters.cjs 8 9 10 11`, lalu uji dengan `node tests/monster-motion.cjs --escorts`. Winter Regent versi tombak dalam 0.png diarsipkan. Versi mage dari 10.png memakai ID 10.

```text
Create ONE portrait 1024x1536 TRANSPARENT PNG game animation atlas exactly following reference layout and art style. EXACTLY 4 columns and 6 rows of uniform square cells, 24 separated full body chibi sprites total. Pure alpha background, NO grid lines, text, effects, floor or ground shadows. ALL sprites look LEFT side on, detailed crisp cel shading with bold dark outlines. Same body scale and costume in all poses. Generous transparent gutters all around each sprite including weapons. No clipping. Replace the two reference characters according to descriptions below.
TOP THREE ROWS ONLY character A. BOTTOM THREE ROWS ONLY character B. Each character has 12 distinct poses in this order:
First row of FOUR: run cycle moving left legs spread, passing, opposite stride, airborne, cloth animating.
Second row of FOUR: standing idle ready, windup raising weapon or arm, strong ATTACK extending to left, follow-through recovery.
Third row of FOUR: charging power pose raised arms, defensive brace, hit knocked back in pain, defeated lying flat on ground.
```

- [8.png](../example/assets/monsters/source/8.png) dengan referensi [2.png](../example/assets/monsters/source/2.png)

```text
A: Citadel Tank, broad heavily armored black iron sentinel, closed barrel helmet with narrow red eye slit and red plume, gold trim, enormous tall dark gothic tower shield bearing red and gold wing emblem held in front, performs shield bash. B: Lich, sinister ivory skull face with luminous violet eye sockets in deep purple hood, spiked antique golden crown, ragged flowing purple robes, bony hands, short purple orb scepter, extends hand to summon. No sword.
```

- [9.png](../example/assets/monsters/source/9.png) dengan referensi [2.png](../example/assets/monsters/source/2.png)

```text
A: Hollow Knight, a tiny foot soldier in dented silver steel kettle helmet with narrow black visor and two purple eyes, purple torn scarf streaming behind, lightweight steel armor, short steel sword slashes. No horns or shield. B: Frostguard, imposing bulky white and blue armored polar bear warrior with snarling white furry bear head, ears, sapphire pauldrons, and oversized blue crystal shield marked with white snowflake, bashes with shield.
```

- [10.png](../example/assets/monsters/source/10.png) dengan referensi [0.png](../example/assets/monsters/source/0.png)

```text
A: Winter Regent as a regal adult Frost Mage. Keep her reference A white hair, elegant silver horned crown, blue eyes, snowflake blue cape with white fur mantle. NEW full length layered blue and white sorceress gown, oversized silver CRESCENT staff with floating cyan orb in its center. She floats gracefully, sweeps staff in arcs and casts ice with outstretched open hand. NO spear or lance, no blades. B: Snow Priest, small round white snowy owl cleric with amber eyes, purple bishop's hood with gold edging, ornate open blue spellbook held in front with wings. Raises book to heal.
```

- [11.png](../example/assets/monsters/source/11.png) dengan referensi [6.png](../example/assets/monsters/source/6.png)

```text
A: Pyre Seer, upgrade reference A into a formidable fire oracle with flowing lavender hair, sweeping crimson pointed headdress with gold sunburst tiara, gold trimmed long flame-red and dark violet robes and bright orange fire orb in hand, casts flame with open hand. B: Basalt Hulk upgrade reference B to a massive volcanic guardian with obsidian rocky muscles, glowing lava fissures, heavy bronze bands on both wrists, horned magma head and spiny black crystal shoulders, charges one giant fist for a stunning punch.
```

## example/assets/monsters.webp (arsip)

Atlas baru dibuat dengan ImageGen bawaan dari baris musuh di `assets/atlas.webp`. Jalankan `node tools/pack.cjs <folder-output> --monsters` untuk mengemas empat baris animasi dari hasil generasi.

Create a dedicated MONSTERS ONLY game animation atlas in a precise regular grid. Use ONLY THE LAST ROW of the reference sheet as model designs. Ignore the first three rows completely. Transparent background. 1536x1024 wide landscape, exactly 6 columns and 4 rows, total 24 separate full-body isolated chibi enemy sprites, NO text, no grid lines, no background. Every sprite faces left. Preserve the designs, colors, bold clean outline and cel shading of these exact monsters in each row. All occupy the center of their own square cell including any weapons, leaving generous transparent margins of 12% each side. No contact, no shadows, no VFX. SAME SIX enemies repeated left to right in every row: 1 cute angry blue slime, 2 green goblin with club, 3 skeleton hooded archer, 4 gray dire wolf, 5 bulky mossy golem, 6 black horned helmet death knight with red sword and red cape.
Row 1: rushing to the left very fast in sprinting strides leaning into a run, slime jumping, wolf stretched out in mid leap. Row 2: attack wind-up, crouched low, building power, weapons drawn back, wolf baring teeth. Row 3: attacking left, lunging and swinging weapons towards the left, archer firing bow, wolf biting, golem punching, knight slashing. Row 4: hit reaction reeling backwards to the right with eyes closed, struck by a powerful attack from left. Make the four poses dynamic and distinct. No heroes.

## Arsip sprite gabungan — motion.webp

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
