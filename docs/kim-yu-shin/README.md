# Kim Yu-Shin · Hwarang Commander

[Buka animasi](../kim-yu-shin.html) · [Cuplikan battle](battle.webp) · [Perbandingan dengan Nerissa dan Lyra](proporsi.png)

[Sprite kiriman pengguna](../../example/assets/4star/kimyushin/reference.png) menjadi acuan desain. Proporsi kepala mengikuti Lyra pada garis pijak yang sama, dengan kuncir dan ornamen di luar ukuran kepala. Gaya mengikuti [Nerissa V2](../character-style.md). [Kartu V2](../character-style/kim-yu-shin-card-v2.png) mengikuti desain sprite terakhir dan menjadi sumber untuk kartu koleksi serta tampilan HD.

## Pengemasan dan verifikasi

Dari root proyek, jalankan `node tools/pack-heroes.cjs --kimyushin` dengan Sharp. Jalankan `node tests/kim-yu-shin-motion.cjs` dengan Sharp, Playwright, dan Chrome. Sumber PNG disimpan di `example/assets/4star/kimyushin/`. Hasil WebP di `assets/heroes/kimyushin/`.

| Aset | Kolom × baris | Isi |
| --- | --- | --- |
| card.webp | 1 × 1 | Kartu koleksi 432 × 576 |
| preview.webp | 1 × 1 | Kartu HD 1086 × 1448 |
| motion.webp | 6 × 2 | Lari dan serangan. Sel 0 di baris kedua memakai idle tunggal. Panah lepas di sel 4, dihitung dari nol. |
| actions.webp | 1 × 4 | Persiapan skill, bertahan, terkena hit, tumbang |
| ultimate.webp | 4 × 2 | Persiapan lompatan sampai mendarat |
| phoenix.webp | 4 × 1 | Kepakan bersumbu di paruh |

Preview dan battle memakai renderer dan definisi skill yang sama. `battle.phoenix` menunjuk atlas burung dan `battle.ultimate` menunjuk atlas lompatan. `unit.feathers` mengatur 0–3 bulu dan `unit.castFeathers` menyimpan jumlah saat Ultimate dimulai. Selama 2,5 detik, enam bulu menghujani sasaran, panah lepas pada detik 1,55 dan Phoenix mencapai target pada detik 2,15. Lihat [aturan combat](../combat.md#elite-4) untuk perhitungan damage dan efek R5.

## Prompt ImageGen bawaan

### [idle.png](../../example/assets/4star/kimyushin/idle.png)

```text
Precise proportion edit of IMAGE 1, a transparent game sprite. Keep this exact male archer drawing, pose, expression, costume, accessories, colors, and weapon unchanged. Only adjustment: modestly enlarge the HEAD together with the face and hair by about 12 percent relative to his body, anchored at his chin. The result should have the same head-to-body proportions as the green-haired archer LYRA (image 2), measuring the rounded skull to chin and excluding ponytail and gold decoration. Use Nerissa V2 (image 3) as the primary game style guide for outline and painted cel shading. Keep the exact clean, confident, handsome amber-eyed face of image 1, both eyes looking RIGHT visible in 3/4 view. Avoid exaggerated enormous head, oversized eyes or a baby face. Keep his legs and torso exactly as in image 1. Preserve the flowing thick black indigo ponytail and tied crimson ribbon, gold two-winged flower hairpiece, slim red forehead band, gold pauldrons, ivory crossed tunic with dark and gold trim, red sash and long scarlet tabard, billowing crimson cape, dark boots and pants. Fist on hip. The bow in his forward hand on the right is exactly the same maroon recurved bow with bright gold phoenix wings as in image 1. Clean silhouette with ALL hair, bow and boots well inside with small clear margin. One full body standing idle sprite only. Real transparent background. No ground or shadow, text, props, effects, or other characters.
```

### [sheet.png](../../example/assets/4star/kimyushin/sheet.png)

```text
An exact 4 columns x 4 rows square GAME ANIMATION ATLAS with 16 evenly spaced separate full-body poses. Reference 1 is the EXACT checked idle sprite of Kim Yu-Shin to animate. Keep his head size and face identical in every pose. Image 2 Nerissa V2 primary chibi proportions, ink line and cel shading; image 3 Lyra reference for head size, weapon and readability. Kim is the only character. Big rounded head, compact short legs. Chibi male archer looking screen RIGHT with both amber eyes and pupils visible, 3/4 view, confident smile, red forehead band, black-indigo flowing ponytail with GOLD WINGED FLOWER headpiece and crimson ribbon streaming LEFT, crimson cape with gold trim, ivory wrap tunic with navy gold trim crossing chest, gold pauldrons, red sash with flower clasp, red long tabards, dark pants, dark boots. Quiver visible. SINGLE red-and-gold Korean recurve bow with golden phoenix wing tips held in the forward hand at screen RIGHT. Rear hand draws string. Exactly like image 1. Dark clean contours, crisp painted cel shading. Same camera scale throughout. Center one complete isolated character in each tile. All hair, boot soles and both tips of each bow inside tile with clear empty gutters and outer margins. True transparent background. No motion lines, glow, floating feathers, shadow, floor, text, grids, panel lines or scenery.
Read order left to right:
Row 1: four running frames to RIGHT. Hold bow with relaxed straight string out front, lean forward, cape flowing back. 1 long airborne stride near leg forward. 2 plant near foot front with knees bent. 3 far knee swings forward and both legs pass. 4 opposite long stride far foot forward near leg trailing back. Make the legs change between strides, arms alternating.
Row 2: 1 running, far foot planted knees bent. 2 running, legs passing with near knee lifted, rear arm swinging forward. 3 idle as reference 1. 4 ready aim, lifting bow in left hand with right hand nocking an arrow.
Row 3: four distinct shooting poses. 1 Raise bow and half draw string horizontally at chest level. 2 full draw, extended bow arm to right, rear hand at cheek with horizontal arrow pointing right under chin. Do not obscure his face or either eye. 3 RELEASE pose, bow arm still fully extended to right, straight string snapped forward, rear hand opens and recoils behind ear, arrow gone. 4 lower bow in recovery, rear hand relaxed.
Row 4: 1 special skill casting, legs apart pointing a drawn arrow up 30 degrees towards right. 2 guarding with bow vertical close to chest. 3 flinching and recoiling from hit eyes closed. 4 seated defeated on ground eyes closed head bowed, bow resting across lap.
Exactly 16 sprites in a strict 4 by 4 evenly spaced grid. Each cell must be isolated and fully visible.
```

### [ultimate.png](../../example/assets/4star/kimyushin/ultimate.png)

```text
Create a WIDE LANDSCAPE transparent animation sprite sheet, aspect ratio 2:1. EXACTLY 4 columns x 2 rows, eight distinct poses of an airborne archer attack. Reference 1 is the EXACT checked idle sprite of Kim Yu-Shin to animate. Keep his head size and face identical in every pose. Image 2 Nerissa V2 primary chibi proportions, ink line and cel shading; image 3 Lyra reference for head size, weapon and readability. Kim is the only character. Big rounded head, compact short legs. Chibi male archer looking screen RIGHT with both amber eyes and pupils visible, 3/4 view, confident smile, red forehead band, black-indigo flowing ponytail with GOLD WINGED FLOWER headpiece and crimson ribbon streaming LEFT, crimson cape with gold trim, ivory wrap tunic with navy gold trim crossing chest, gold pauldrons, red sash with flower clasp, red long tabards, dark pants, dark boots. Quiver visible. SINGLE red-and-gold Korean recurve bow with golden phoenix wing tips held in the forward hand at screen RIGHT. Rear hand draws string. Exactly like image 1. Dark clean contours, crisp painted cel shading. Same camera scale throughout. Center one complete isolated character in each tile. All hair, boot soles and both tips of each bow inside tile with clear empty gutters and outer margins. True transparent background. No motion lines, glow, floating feathers, shadow, floor, text, grids, panel lines or scenery.
Choreography in order, frames numbered here for description only, NO numbers in image. Always face screen right. Same size HEAD across all poses. Emphasize changing leg position, jumping, and meticulously drawn archery.
Top row: (1) coils down for a jump, both knees bent, leans forward bow low to right. (2) explosive leap UP, pushing off toes, one knee lifts, hair and cape trailing downward, bow raised in front. (3) flying, both feet off ground far leg tucked and other stretched down, lifting bow, nock gold arrow in front at chest, gaze looks toward lower right. (4) airborne full draw, leans forward with bent knees and cape flying up behind, bow extended to the right, pulls golden arrow back near cheek to aim diagonally DOWN and RIGHT toward an enemy below.
Bottom row: (5) peak firing pose, in air knee lifted, front arm fully extended out towards lower right, bowstring pulled far back with golden arrow pointing DOWN to RIGHT. (6) RELEASE, midair now arrow gone, empty drawing hand snaps back near ear while bow arm extended forward down to right, string straight. (7) descending feet reach down to land, knees slightly bent, cape and hair floating up, bow held away from body. (8) low dramatic three-point landing, one knee touches ground and other foot planted, free fist planted on ground, head bowed and bow angled low beside him.
NO arrows outside the bow. No effects. Keep BOTH eyes visible especially when aiming. Only 8 sprites neatly separated, 4 columns and 2 rows with equal square cells and transparent padding.
```

### [phoenix.png](../../example/assets/4star/kimyushin/phoenix.png)

```text
Create a transparent 2x2 GAME ANIMATION SPRITE SHEET. Four separate animation drawings in TWO COLUMNS by TWO ROWS, equal invisible square cells with clear transparent gutters. Only the single fire phoenix projectile of the red and gold bow in the reference. Use reference for palette, gold wing motifs and cel-shaded art style only. NO human figures, weapons, bows, or other items. Each cell depicts a whole stylized FLAMING GOLDEN PHOENIX flying RIGHT in strict side view. The bird is formed of fire and light. Small streamlined head with prominent hooked beak pointing RIGHT, bright cream gold face, swept crest, gold chest, scarlet vermilion wings with sunlit yellow tips, three long fiery ribbon tail feathers streaming horizontally LEFT. Crisp bold anime cel shading, warm rust linework and luminous pale gold details. Readable silhouette at tiny game scale, no background or floor, no haze outside body, no motion lines, sparkles or particles. No text, labels, borders, or guides.
Show FOUR DIFFERENT phases of a wing flap. Keep body axis level, same size head, bird always faces screen right. TOP LEFT flying with both wings sweeping UP HIGH. TOP RIGHT flying with wings spreading out, near wing reaching outward towards camera in a mid downstroke. BOTTOM LEFT flying with broad wings pointing DOWN below his chest, clearly pronounced downward stroke. BOTTOM RIGHT flying with wings moved back in recovery, elbows raised and tips trailing behind body. Keep every feather tip INSIDE its cell, clear margins at every edge. True transparent alpha.
```
