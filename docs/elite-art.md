# Artwork Elite 4★

Prompt di sini mendokumentasikan aset lama. Saat membuat atau merevisi sprite 4★, gunakan [standar chibi Nerissa V2](character-style.md) dan pertahankan identitas masing-masing hero.

Dibuat dengan ImageGen bawaan. Referensi gaya kartu memakai [Alden](../assets/hero0.webp) dan [Selene](../assets/hero3.webp). Masing-masing lembar sprite memakai kartu hero yang bersangkutan sebagai referensi identitas. Bagian umum dan arahan hero digabung dengan satu spasi untuk setiap prompt.

| Hero | Sumber | Hasil di game |
| --- | --- | --- |
| Kim Yu-Shin | [Kartu V2](character-style/kim-yu-shin-card-v2.md) · [Sprite dan pengemasan](kim-yu-shin/README.md) | [Kartu](../assets/heroes/kimyushin/card.webp) · [HD](../assets/heroes/kimyushin/preview.webp) · [Animasi](kim-yu-shin.html) |
| Khun Phaen | [Kartu V2](../example/assets/4star/khunphaen/card.png) · [Idle](../example/assets/4star/khunphaen/idle.png) · [Prompt dan pengemasan](khun-phaen-art.md) | [card](../assets/heroes/khunphaen/card.webp) · [preview](../assets/heroes/khunphaen/preview.webp) · [motion](../assets/heroes/khunphaen/motion.webp) · [actions](../assets/heroes/khunphaen/actions.webp) · [ultimate](../assets/heroes/khunphaen/ultimate.webp) |
| Lumien | [Kartu](../example/assets/4star/elian/card.png) · [16 pose](../example/assets/4star/elian/sheet.png) | [card](../assets/heroes/elian/card.webp) · [preview](../assets/heroes/elian/preview.webp) · [motion](../assets/heroes/elian/motion.webp) · [actions](../assets/heroes/elian/actions.webp) |
| Arthur | [Kartu](../example/assets/4star/arthur/card.png) · [16 pose](../example/assets/4star/arthur/sheet.png) | [card](../assets/heroes/arthur/card.webp) · [preview](../assets/heroes/arthur/preview.webp) · [motion](../assets/heroes/arthur/motion.webp) · [actions](../assets/heroes/arthur/actions.webp) |
| Alsar | [Kartu dan dua lembar 16 pose](#alsar) | [card](../assets/heroes/alsar/card.webp) · [preview](../assets/heroes/alsar/preview.webp) · [motion](../assets/heroes/alsar/motion.webp) · [actions](../assets/heroes/alsar/actions.webp) · [ultimate](../assets/heroes/alsar/ultimate.webp) |
| Savyn | [Idle V2.2 dan dua lembar 16 pose](#sprite-savyn-v22) | [card](../assets/heroes/savyra/card.webp) · [preview](../assets/heroes/savyra/preview.webp) · [motion](../assets/heroes/savyra/motion.webp) · [actions](../assets/heroes/savyra/actions.webp) · [ultimate](../assets/heroes/savyra/ultimate.webp) |

## Cassian

[Kartu V1](../assets/heroes/cassian/preview.webp) menjadi acuan rambut putih platinum, jubah hitam berlapis biru dan Blade Wand perak. Proporsi pose idle mengikuti [Nerissa V2](character-style/nerissa-v2.png) dan diperiksa pada tinggi 110 piksel. ImageGen bawaan menghasilkan dua lembar transparan 4 × 4 dari pose tersebut.

Kemas dengan `node tools/pack-heroes.cjs --cassian cassian-card-v1.png cassian-idle.png cassian-motion.png cassian-judgement.png` menggunakan Sharp. Pengemas memasukkan pose idle ke awal baris kedua [Motion](../assets/heroes/cassian/motion.webp) dan memisahkan empat pose [Actions](../assets/heroes/cassian/actions.webp). Enam belas pose [Judgement](../assets/heroes/cassian/ultimate.webp) menampilkan Cassian melayang, merentangkan tangan, lalu mendarat. Game menggambar petir dan gelombang radial sesuai waktu dan posisi sasaran.

## Gideon

[Kartu V2](character-style/gideon-card-v2.png) dan pose idle pilihan pemain menjadi acuan identitas. ImageGen bawaan menghasilkan dua lembar transparan 4 × 4 dengan Nerissa V2 untuk proporsi dan Alden untuk zirah. Kemas dengan `node tools/pack-heroes.cjs --gideon gideon-idle-v1.png gideon-motion.png gideon-avatar.png` menggunakan Sharp. Pengemas menyisipkan idle pilihan pemain di awal baris kedua dan memakai pose angkat gada untuk mengganti sel casting yang memuat dua gada.

[Motion](../assets/heroes/gideon/motion.webp) dan [Actions](../assets/heroes/gideon/actions.webp) memakai format standar. [Divine Avatar](../assets/heroes/gideon/ultimate.webp) menyimpan 6 pose lari, 6 pose serang termasuk idle, lalu 4 aksi dalam sel 340 × 256. Renderer memakai indeks yang sama selama transformasi, dengan ukuran 125%, aura emas, dan gada cahaya setiap ayunan ketiga.

## Kartu

Create one full-bleed vertical 3:4 fantasy RPG hero card illustration 1152 x 1536. Match the two attached style references for anime face, linework, rich painted cel shading, detail and composition, but a new original character with a more epic 4-star splash art presence. Waist-up adult, centered, handsome expressive sharp face and eyes near the upper third, clearly legible as a thumbnail. Dynamic light, gilded glints, deep shadows, incredibly polished. No text, lettering, UI, frames, stars or watermark.

### Lumien

Lumien, 29-year-old male light mage scholar with luminous pale buttery blond wavy hair tied in a short low ponytail, long side bangs blowing to left, fine gold drop earring and vivid turquoise eyes, calm and focused. He wears a high-neck deep midnight teal fitted tunic and sweeping white split mantle with intricate gold geometric astrolabe embroidery and cyan diamond clasp, no hat, no staff. His open right hand extended at chest height levitates a radiant golden double-ended diamond prism which refracts a thin horizontal beam of intense yellow sunlight with sapphire edges. In background, colossal concentric golden astronomical rings frame his head against deep cobalt sky and white high observatory spires. A shower of luminous gold prismatic shards.

### Arthur

Arthur, a powerful adult male blond warrior with short tousled windswept golden hair, intense amber eyes and a determined half-smile. He wears bright silver plate armor with ornate gold sunburst pauldrons, black underlayer and a billowing deep royal blue cape. Grips ONE massive broad silver greatsword with wing-shaped golden crossguard and amber sun gem, blade extending diagonally across foreground from lower left toward right edge, its edge ablaze with golden sunlight. Brilliant burst of solar rays like a crown behind him, windborne golden feathers, sunset over distant cathedral battlements and towering apricot clouds. Heroic commanding pose.

## Sprite

Create a square, high resolution, TRANSPARENT PNG sprite sheet for a side-scrolling fantasy RPG. Use attached portrait ONLY for identity and costume. EXACTLY 16 small distinct full-body chibi anime game sprites of this same adult hero in a perfectly regular 4 columns x 4 rows grid. No grid lines or labels. Clean dark outline, 2 heads tall, large detailed face, compact limbs, polished bright cel shading like a premium Japanese gacha tactics game. All facing RIGHT in 3/4 profile. Fixed size, eye-level, orthographic view. Each sprite including all weapons fits inside its own square with 9 percent blank padding, strong spacing, no overlaps. Transparent alpha background everywhere. No ground, no shadows, no particles, no VFX, no text, no portraits. Read in row-major order from upper left. Frames 1-6 are a six-frame running cycle with legs alternating and cape trailing, left leg forward, passing, leaping, right leg forward, passing, leaping. Frames 7-12 are a six-frame attack sequence. Frames 13-16 (entire last row) special poses: 13 raises arm high to charge ultimate, 14 defensive guard, 15 reels back eyes closed from hit, 16 knocked out lying flat on ground.

### Lumien

Lumien with pale golden ponytail, turquoise eyes, white gold mantle, dark teal tunic, dark boots, no weapon. Attack poses: 7 neutral ready idle, 8 draws arm back, 9 cupping palms to chest, 10 casts by extending open palm straight toward right, 11 leans into spell, 12 relaxes arm.

### Arthur

Arthur, short spiky blond hair, amber eyes, silver gold armor, flowing royal blue cape and ONE large broad silver greatsword gold hilt, kept fully INSIDE each cell. Attack poses: 7 neutral ready idle, 8 lifts sword, 9 winds back over shoulder, 10 two handed cleave to right, 11 follow through down blade low, 12 recovers.

## Savyn Kynhild

### Sprite Savyn V2.2

Pemain memilih wajah V2 dengan kedua mata ungu terbuka, garis leher zirah V2.1 dan empat sayap putih dalam perspektif. Pada pose tiga perempat, kedua sayap sisi jauh terlihat lebih pendek dan sedikit lebih ungu. Pertahankan kepang merah muda, mahkota berlian biru dan satu tombak bergagang biru tua. Gunakan idle V2.2 sebagai acuan identitas, serta [Nerissa V2](character-style/nerissa-v2.png) dan [Lyra](character-style/lyra.png) untuk gaya.

ImageGen bawaan menghasilkan dua lembar RGBA 1254 × 1254. Jalankan `node tools/pack-heroes.cjs --savyn-v22 idle.png motion.png ultimate.png` dengan Sharp dan ketiga PNG sumber. Pengemas memakai idle pilihan pemain 1445 × 1088 untuk sel pertama baris serangan. Lembar pertama memuat enam pose lari, enam pose serangan dan empat aksi. Lembar kedua memuat empat pose pembuka, delapan pose tusukan dan empat pose penutup. Potong berdasarkan siluet agar ujung tombak pada pose ke-15 tidak masuk ke pose berikutnya. Periksa kembali titik kilau mahkota dan tombak di `onslaughtAnchors` jika master berubah.

### Arsip sprite Savyn V1

Kartu dan preview memakai gambar kiriman pemain. ImageGen bawaan menggunakan gambar itu untuk identitas dan [actions Arthur](../assets/heroes/arthur/actions.webp) untuk gaya sprite. Jalankan `node tools/pack-heroes.cjs --savyra "card.jpeg" "sheet.png"` dengan Sharp dan PNG transparan 1254 × 1254 dari generasi ini. Koordinat pinggul dan batas sel disesuaikan untuk lembar ini.

```text
Create a production-ready square TRANSPARENT PNG 4x4 sprite sheet. Use image 1 as identity for the adult Valkyrie Savyn Kynhild. Use image 2 only as style guide for chibi proportions and crisp shading. EXACTLY SIXTEEN separate complete full-body sprites arranged in FOUR equally spaced columns and FOUR equally spaced rows. Even empty transparent gutters around EVERY sprite. Each character INCLUDING weapon, hair, boots and wings fully contained in its cell. No touching. No background, grid, letters, effects, speed lines, labels, shadows or scenery.
Side scrolling RPG. Same adult warrior in all cells, chibi game proportions 2.3 heads tall, compact, bold dark outline, vivid cel shading, clean bright readable details. Facing RIGHT in 3/4 profile. Bright rose pink hair flowing back with a braid, violet eyes, slim silver diamond crown, silver armored breastplate and pauldrons with little gold highlights, compact four white feather wings swept back (two on each side), short silver hip armor over navy shorts, clearly visible bare band of thigh above tall silver armored boots with gold knee guards and metal feet. No long skirt or cape covering legs. One straight spear with a large pointed diamond-shaped silver tip on a navy shaft held in gloved hands. Keep spear INSIDE each square cell. Fixed scale.
Row 1: four distinct RUNNING cycle poses toward right with spear tilted upward, left foot forward, passing, leap, right foot forward.
Row 2: first two sprites continue the running cycle (passing then leaping), third sprite standing ready idle spear diagonally up, fourth sprite pulls spear back for attack.
Row 3: four frames of spear attack to the RIGHT, wind up spear at waist, lunge with a strong horizontal forward spear thrust, full extension with front knee low and spear pointing straight right, recover standing.
Row 4: four unique action poses: 1 lifts spear overhead to charge ultimate, 2 defensive guard with spear across body, 3 winces recoiling backward from hit, 4 knocked out lying fully horizontal on ground eyes closed.
```

### Celestial Onslaught

ImageGen bawaan menggunakan lembar sprite Savyn sebelumnya sebagai acuan. Untuk membangun [16 frame ultimate](../assets/heroes/savyra/ultimate.webp), jalankan `node tools/pack-heroes.cjs --onslaught "onslaught.png"` dengan PNG transparan 1254 × 1254 dari generasi ini. Gerakan dan efek mengikuti waktu simulasi.

```text
Use the reference sprite sheet as the exact character model and art style for a NEW sheet of special attack frames for Savyn. Keep the exact format and proportions: square transparent PNG, EXACTLY 16 separate fully visible game sprites on an evenly spaced 4 COLUMN x 4 ROW GRID with clear empty transparent gaps all around each and absolutely no overlaps. No grid lines, no shadows, backgrounds, text or visual effects. All facing RIGHT in side view with consistent size and feet baseline. Only the same adult chibi Valkyrie with flowing pink hair, thin diamond crown, violet eyes, four white feathery wings, short silver hip plates with navy shorts and visible band of thigh, silver armored knee boots, holding ONE silver diamond spear with dark shaft. Never crop spear tip or wings. Keep within cell. Make dramatic VARIED attack poses. No running, no falling down. This is a 16 frame spear barrage and finisher animation, every row shows four consecutive frames from left to right:
ROW 1, four different wind-up poses: standing poised gripping spear, lifting the spear above head, full wings spread and spear high, then crouched drawing spear firmly back aiming right, bending knees.
ROW 2: a full spear stab cycle at chest height. 1 coiled spear pulled back, 2 halfway forward, 3 horizontal thrust EXTENDED toward RIGHT, deep lunge with arms straight out, 4 recoiling.
ROW 3: alternate stab cycle with different aim. 1 leans back, 2 powerful LOW stabbing thrust to the right, 3 withdraws spear, 4 strong upward thrust diagonally right at face height. The straight spear projects far outside her silhouette but stays within each square.
ROW 4: powerful finisher poses. 1 wings open with raised spear, 2 crouching down pulling spear far back, 3 HUGE lunging thrust arms outstretched body nearly horizontal flying right with spear extending to RIGHT, 4 composed standing landing with weapon at rest. Maintain bold clean dark outlines, clear negative space, vivid cel shading, easy separation.
```

## Alsar

[Kartu](../assets/heroes/alsar/card.webp) · [Pratinjau penuh](../assets/heroes/alsar/preview.webp) · [Lari dan serangan](../assets/heroes/alsar/motion.webp) · [Pose khusus](../assets/heroes/alsar/actions.webp) · [Event Horizon](../assets/heroes/alsar/ultimate.webp)

### Sprite Alsar V2.5 Hybrid

Gunakan pose idle pilihan pemain sebagai acuan Alsar. Pertahankan kepala sedikit menunduk, dagu tegas, poni jatuh, anting perak dan tatapan tenang. Mata yang jauh tampak sekitar setengah lebar mata dekat. Ikuti [standar chibi V2](character-style.md) untuk proporsi dan pewarnaan. Pertahankan jubah lavender, pakaian gelap dan bentuk pedang Singularity.

Untuk mengemas ulang dari ketiga PNG transparan V2.5, jalankan `node tools/pack-heroes.cjs --alsar-v25 idle.png motion.png ultimate.png` dengan Sharp. Pose idle 1445 × 1088 menggantikan frame pertama serangan. Kedua lembar animasi masing-masing berisi 16 pose pada kanvas 1254 × 1254. Pose ke-13 ultimate menggantikan pose ke-5 serangan supaya kedua mata tetap terbuka setelah tebasan. Event Horizon menghantam pada frame ke-12 tepat satu detik setelah cast.

### Arsip sprite Alsar V1

ImageGen bawaan memakai kartu Gravity sebagai acuan lembar gerak dan lembar gerak sebagai acuan ultimate. Perintah lama `node tools/pack-heroes.cjs --alsar "sheet.png" "ultimate.png"` hanya untuk dua PNG RGBA versi awal.

```text
Use case: stylized-concept. Adapt this attached portrait into a single SQUARE 1:1 high-resolution transparent PNG SPRITE SHEET for a side-scrolling fantasy RPG. EXACTLY 16 separate complete chibi anime game sprites of this same adult hero in a perfectly regular 4 columns x 4 rows grid. Equal square cells. Each sprite including sword fully INSIDE its own cell, ample transparent padding, no overlaps. No labels, grid lines, floor, shadows, particles, VFX or lettering. Transparent alpha background. Bold dark clean outline, two heads tall, large detailed face, compact limbs, polished bright cel shading like a Japanese gacha tactics game. All facing RIGHT in 3/4 profile, eye level, orthographic, same head size.
Alsar, calm medium brown skin, violet eyes, jet black short hair with center parted bangs and tapered sides, sleeveless midnight tunic, dark pants and tall black boots, silver four-point pin on billowing short lavender cape, carries ONE huge broad straight double-edged dark fantasy greatsword with bright silver edges and glowing violet black-hole round core at guard. Keep his design and sword consistent throughout.
Read in row-major order from top left. ROW ONE: four successive frames of running towards RIGHT carrying sword trailing behind and cape flowing left, right leg extended forward, legs passing, left knee forward, left leg extended forward. ROW TWO: frames 5-6 complete the run cycle with feet passing, right knee forward. Frame 7 is standing battle ready idle with blade forward, frame 8 begins windup. ROW THREE: frames 9-12 one dynamic heavy attack in four different poses: raise sword overhead, lunge swinging sword diagonally forward to the right, low crouch follow through blade low to right, recover standing ready. ROW FOUR: 13 raises sword skyward to cast, 14 defensive guard, 15 recoils from hit eyes shut, 16 KO lying on ground. Ensure exactly FOUR columns, FOUR rows and 16 clearly separated figures.
```

```text
Use case: stylized-concept. Make a NEW animation sprite sheet using this sprite sheet as the exact model for Alsar, the same male chibi with short black hair, violet eyes, lavender cape and one broad straight dark violet greatsword. This is a completely new sequence for his gravity ultimate. SQUARE transparent PNG, perfect 4 columns x 4 rows of SIXTEEN unique separated full-body sprites. Exactly four in each row, aligned cell centers. Each including sword always entirely within its own cell, generous empty padding. Transparent alpha background everywhere, no ground, shadows, effects, lines, captions, numbers or particles. Maintain same head size, identical outfit, boots, sword with glowing violet core. Everyone in 3/4 profile facing RIGHT as in reference. Fluid progression with different poses of a single powerful overhead sword slam across 16 frames, in reading order:
Row 1, frames 1 to 4: standing in place, sword forward at waist, gradually raises his sword one handed from horizontal forward to diagonally up, to upright. Cape begins lifting.
Row 2, frames 5 to 8: he rises weightlessly and holds his sword overhead pointing straight up with one arm, free hand reaches forward open as if drawing enemies in, cape undulating, legs dangling, then free hand joins grip overhead.
Row 3, frames 9 to 12: strike! with both hands, arches back with blade wound behind head, starts swinging sword over head, accelerates down diagonally, lands in a very deep crouch with the sword slammed down to the ground in front on his RIGHT.
Row 4, frames 13 to 16: low crouched follow-through, sword touching ground extended to right, cape falling behind, gradually rises to standing back to first ready pose by the last cell. NO running, no falling over, no lying down, no VFX. Clear dark ink and bright cel shading. Respect strict 4x4 grid.
```

### Kartu Gravity

ImageGen bawaan memakai ilustrasi kiriman pemain untuk acuan rambut dan ekspresi, lalu [Arthur](../assets/heroes/arthur/card.webp) untuk gaya ilustrasi game.

```text
Use case: stylized-concept. Illustrate a new original male hero of Skybound Spire, the Sovereign of Gravity, a 4-star melee Warrior. One vertical 3:4 full-bleed high-end anime RPG splash illustration (1152 x 1536), edge to edge, no text, no frame, no lettering, no stars indicating rarity, no UI. Adapt ONLY the haircut silhouette and composed demeanor from reference 1, not its outfit, pose, face or setting. Reference 2 is the game style guide ONLY for the fine ink contours, detailed luminous painterly cel shading, sharp handsome anime eyes and close framing. Design an entirely different costume, face, weapon, mood and palette.
An elegant, quietly powerful swordsman around 25, handsome youthful clean-shaven face, medium warm brown skin, athletic lean swimmer build. Jet black silky hair with closely tapered short sides above clearly visible ears, the longer top parted loosely down the middle, a couple of graceful curved strands falling over his brow, lightly lifted by gravity. No long hair, no ponytail, no beard. His face is turned straight to us and BOTH soft luminous amethyst eyes make direct eye contact with the viewer. Relaxed brows, a subtle almost-smile, tranquil, self-assured and approachable. No scowl. A tiny silver drop earring. He wears a simple tailored high-neck sleeveless midnight-indigo battle tunic with fine silver celestial seam lines, bare upper arms, a short asymmetrical smoke-lavender split half cape fastened to ONE shoulder with a single silver four-point star pin, narrow leather wrist cuffs. Soft fabric, minimal hardware, no heavy armor, no large pauldrons, no scarf.
Composition: highly readable close waist-up portrait, top of hair inside frame, large face in upper center. Torso at a slight angle, eyes straight at camera. He effortlessly holds an extraordinary, visibly MASSIVE straight two-edged fantasy GREATSWORD in one hand. Show his fingers naturally wrapped over the long black grip at the left of the picture near waist level. The blade projects diagonally down across the entire lower foreground toward bottom right, cropped by the frame, in striking perspective. It is as broad as his shoulders in the foreground, like a vast slab of polished obsidian with razor-sharp silver bevels and delicate parallel violet veins. Distinctive iconic sword silhouette with a swept angular silver crossguard and an actual miniature black hole suspended within a circular opening at the base of the blade just beyond the guard. Its perfectly dark center bends a bright fine violet and white accretion ring around it. A few fragments of black stone float in orbit around this core. It is one coherent greatsword, no curves, no second weapon. Sword never covers his face.
Scene: a ruined sky citadel suspended above pale lilac and peach clouds at twilight. Massive broken stone pillars and smaller shards hover weightlessly, arcs of violet starlight subtly curve toward the sword. His cape and loose hair slowly float upward. Clear separation of dark hair from the luminous sky. Warm gentle sunset light on brown skin, cool violet reflected along the blade and lower silhouette, rich ink shadows and bright precise specular accents. The viewer should feel immense gravity held in perfect stillness. Keep the eyes and gravity core the two strongest focal points.
```

## Arsip konsep Zaydan dengan pedang lengkung

[Kartu](../assets/heroes/zaydan/card.webp) · [Pratinjau penuh](../assets/heroes/zaydan/preview.webp) · Warrior AoE 4★

ImageGen bawaan membuat ilustrasi baru tanpa gambar acuan. Revisi kedua memperjelas genggaman pada gagang pedang.

```text
Use case: stylized-concept. Create a brand-new original character design from scratch for a Skybound Spire four-star Warrior hero card, Zaydan. Vertical 3:4 full-bleed 1152 x 1536, illustration only, no typography, symbols of rarity, card frame, watermark or UI. Premium Japanese anime fantasy RPG splash painting, crisp fine dark ink, luminous painterly cel shading, bold foreshortening, deep colored shadows and sunlit edges.
A sun-browned athletic swordsman about 30, strong nose, a slit in one thick eyebrow, luminous turquoise eyes, short neatly trimmed dark beard following a square jaw, a confident crooked grin. Long raven-black hair pulled tightly back into a wild high ponytail whipping to the left, gold hair cuff, shaved temples, little brass hoop in one ear. He wears a simple sleeveless deep peacock-teal wrap vest with a diagonally crossed open V neck and narrow woven geometric edging, loose vermilion sash streaming from his waist, rough linen forearm wraps. Both powerful shoulders and arms bare. No armor. No scarf or cloak, no white drapery, no high collar, no purple.
Action portrait from the hips up. He leans into a tremendous sweeping cut, twisting his torso three quarters toward camera, chin down, eyes locked on the viewer. Face prominent in upper third. His signature weapon dominates the foreground: ONE ENORMOUS Middle Eastern kilij-inspired great scimitar. Make it truly gigantic, a single curved, broad, heavy blade as wide as his face that flares still wider into a pronounced upswept clipped point. The hilt in his fist on the viewer's RIGHT at waist level, ornate brass crossguard and dark wrapped grip, the blade sweeps across the entire lower foreground towards viewer's LEFT and curves up in a huge crescent beside him, its point visible against blue sky. Show the beautiful broad flat of the blade, patterned dark rippling steel, an inlaid gold sun motif near the guard and a brilliant polished silver cutting edge. No thin saber, no second sword. Keep the face clear.
Bright desert canyon in hard midday sunshine, intense azure sky between red sandstone arches. Backlit sand explodes in a wide circular trail echoing the blade sweep. A few sharp flying rock fragments. Dramatic tilted perspective, kinetic diagonal composition, thrilling sense of weight and motion, clear silhouette and high readability at thumbnail size.
```

```text
Precise local anatomy correction to the supplied Zaydan illustration. Keep the same full 3:4 card composition, exact face, expression, hair, costume, colors, background, light, and huge broad curved scimitar. Fix just the lower-right grip area. His near arm with linen wraps currently ends at the guard without a visible hand. Show BOTH bare hands firmly gripping the same long sword handle, one immediately after the other. Make space by shifting the gold crossguard a hand-width diagonally down toward the lower left, extending the handle between guard and pommel. Immediately beyond the nearer wrapped wrist, draw a complete visible brown fist wrapping naturally around the dark grip immediately behind the gold guard. The other hand stays higher up the grip near the pommel, with separate knuckles. Both wrists naturally continuous with their hands. No extra arms, no extra fingers. Preserve the blade's massive size and elegant golden sun inlay. No text, UI, border or watermark.
```

## Arsip konsep Raveen Al-Penna

[Kartu](../assets/heroes/raveen/card.webp) · [Pratinjau penuh](../assets/heroes/raveen/preview.webp) · Warrior AoE 4★

ImageGen bawaan memakai tiga referensi secara berurutan, yaitu ilustrasi kiriman pemain, [Arthur](../assets/heroes/arthur/card.webp) dan [Lumien](../assets/heroes/elian/card.webp). Prompt lengkap untuk kartu ini tersimpan di bawah.

```text
Use case: stylized-concept. Adapt the man in reference 1 into one original Skybound Spire 4-star fantasy RPG splash illustration of Raveen Al-Penna, a sweeping melee swordsman. Use reference 1 for his features, understated costume and quiet confidence. Use references 2 and 3 ONLY for the game's anime rendering style, face scale, polished painterly cel shading, delicate ink linework, and dramatic light. Full bleed vertical 3:4, 1152 x 1536, art alone. No letters, text, stars, borders, logos, UI or watermark.
A striking handsome adult male in his late twenties, athletic with defined bare arms, warm medium brown bronze skin a couple shades darker than reference 1, angular clean-shaven jaw, thick brows and piercing honey-gold eyes. Short, dark espresso hair with a loose middle part, long wayward bangs in the wind and warm plum highlights. Slight low angle, waist-up portrait, face large in upper center, chin lifted, calm serious sidelong gaze toward viewer's left. Wind pulls his generous ivory scarf mantle out behind him. Fitted sleeveless black-purple high-collared cloth tunic, restrained fine gold embroidery along the neck and chest, rich violet patterned sash with a thin gold chain. Keep the clothing simple and soft, no armor, breastplate, pauldrons, crown or head covering.
One hand at the lower left grips the dark handle of ONE elegant Persian shamshir with a small gold quillon crossguard. Its polished steel blade sweeps prominently across the lower foreground, curving in a long unmistakable crescent up towards the right edge with a fine sharp tip, glints of sunset along the edge. Keep the sword clear of the face. A single broad arc of windblown golden sand follows the sweep, scattering a few glints around his silhouette. Far below, silhouettes of domes and slender towers of a desert city against a blazing apricot, dusty rose and deep violet twilight sky. Strong rim light on hair and scarf, luminous shadows, rich contrast. The eyes, white scarf and curved blade must read clearly even as a small thumbnail.
```
