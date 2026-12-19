# Aset Tower dan Floating City

Ilustrasi statis untuk fase 03–04 dibuat lewat ImageGen bawaan Codex. Peta dan atlas fasilitas memakai acuan visual pengguna dari `example/Fantasy Tower City Game Map (1).png`. Kartu dan animasi hero lama tetap digunakan. Berkas hasil dikemas sebagai WebP untuk dijalankan secara lokal.

| Aset | Fungsi |
| --- | --- |
| [city](../assets/city.webp) | Lahan kosong, menara dan air mancur. Tombol bangunan mengikuti level kota di save. |
| [frost](../assets/frost.webp), [ember](../assets/ember.webp) | Latar untuk lantai 11–20 dan 21–30. |
| [items](../assets/loot/) | 24 ikon. Urutan senjata 0–5 dan off hand 6–11 mengikuti roles di economy.js. Armor, aksesori, material dan potion memakai indeks 12–23. |
| [buildings](../assets/sites/) | Sembilan sprite transparan, indeks mengikuti facilities di model.js. |
| [winter](../example/assets/winter.webp), [cinder](../example/assets/cinder.webp) | Masing-masing lima musuh, satu kolom per musuh. Frame 340 × 256. Baris idle, gerakan, serangan, terkena hit. Pivot kaki pada y 246. |

## Prompt sumber

### city

```text
Edit this anime RPG town map for the unbuilt stage of this town. EXACT same wide 16:9 layout, angle, scale, color palette, sky and composition as reference. Remove every building, house, stall, training ring, tiny people and facilities INSIDE the town walls on both the left and the right wings, replacing them with EMPTY flat level sunlit grass lawns with tiny wildflowers ready for buildings. No new structures. Keep paved paths dividing open lots. Preserve the massive white central tower at top, staircase, blue crystal fountain, circular plaza, ALL perimeter walls, perimeter watchtowers and bottom gate in the exact same places. Keep lush forest beyond the walls, clouds, waterfalls, beautiful hand painted anime landscape, no people or UI.
```

### frost

```text
Full bleed 16:9 wide anime fantasy JRPG battle background for a 2D side-view action RPG. 2048x1152 landscape. Empty arena, absolutely no characters, text, UI or monsters. In the foreground a spacious flat stone battle platform, straight back edge horizontally across ENTIRE width exactly at 45% from top. Bottom 55% is ALL unobstructed walkable stone floor with broad delicate paving, subtle faded round seal in center viewed in perspective. Keep all stairs, rocks and pillars in top 45%. Cinematic anime cel painting, sharp rich details, atmospheric perspective and stunning luminous lighting. The Moonfrost Sanctum, an enchanted sprawling moonlit monastery built into glacial cliffs, teal and periwinkle blue ice crystals, distant snow-capped mountain spires and a softly glowing green aurora. Silent falling snow, giant silver moon, ancient arches and blue lanterns. Cool pale blue frozen flagstone floor, delicate silver snowflake inlay.
```

### ember

```text
Full bleed 16:9 wide anime fantasy JRPG battle background for a 2D side-view action RPG. 2048x1152 landscape. Empty arena, absolutely no characters, text, UI or monsters. In the foreground a spacious flat stone battle platform, straight back edge horizontally across ENTIRE width exactly at 45% from top. Bottom 55% is ALL unobstructed walkable stone floor with broad delicate paving, subtle faded round seal in center viewed in perspective. Keep all stairs, rocks and pillars in top 45%. Cinematic anime cel painting, sharp rich details, atmospheric perspective and stunning luminous lighting. The Ashen Caldera, a cathedral fortress over a lake of fire at dusk. Huge dragon-shaped dark basalt arch and distant incandescent volcano at center top. Flanking molten waterfalls and crumbling black gothic spires. Dramatic gold, garnet red and purple smoke. Muted warm dark charcoal basalt floor with delicate copper inlay, subtle ember flecks, readable open floor.
```

### items

```text
A premium hand painted fantasy JRPG INVENTORY ICON ATLAS. Landscape 1536x1024. EXACTLY 24 distinct icons in a perfect invisible regular grid of SIX columns and FOUR rows. Each icon centered within its own square cell with at least 12% transparent space on every side. Transparent canvas, no frames, no labels, no UI, no panels, no text or numbers, no cast shadows. Beautiful glossy stylized cel shaded fantasy RPG loot with thick navy outlines and luminous rim lighting, striking silhouettes and jewel colors, clear at 64 px. Exact order, left to right:
Row 1 six weapons - steel broadsword, heavy battle axe, pair of short curved daggers, green longbow, purple crystal wizard staff, white-gold healing scepter.
Row 2 six offhands - blue tower shield, small round buckler, throwing knives, brown quiver of arrows, violet spellbook, radiant golden orb.
Row 3 six gear pieces - steel knight helmet, blue steel breastplate, pair of silver leg guards, leather boots, emerald pendant necklace, ornate ruby ring.
Row 4 six consumables and materials - red potion bottle, blue potion bottle, green potion bottle, icy blue crystal heart, red volcanic shard, bunch of fresh green herbs.
```

### buildings

```text
Transparent asset atlas for this exact JRPG town. Reference for style and perspective ONLY. Square aspect 1536x1536. Draw EXACTLY NINE fully separate miniature detailed complete building sprites in 3 columns x 3 rows, equally spaced. Each building within its own square cell, centered, at least 12% transparent margin all sides. Isolated individual buildings in elevated 3/4 aerial view facing down towards viewer, sunny anime city builder style, white marble and rich indigo blue tiled roofs with gold edging, warm wood. Each on tiny cobblestone footprint with some grass at its base. No sky, no town, no connections. NO people, labels, text, grid lines or frames.
Row 1 from left to right: 1 Grand town hall blue roofs with banners and clock, 2 open fenced training ring with archery targets, 3 blacksmith stone forge glowing furnace with chimney.
Row 2 from left to right: 4 Alchemy workshop with glass tubes and green glass dome, 5 Expedition guild hall with crossed swords, 6 Arcane archive with magical blue dome and gold orrery.
Row 3 from left to right: 7 cozy multi-storey heroes inn with chimney, 8 merchant market stalls with red white striped awnings and fruit baskets, 9 docked small fantasy airship with cream gold balloon and wood pier.
```

### winter

```text
Production game sprite atlas, landscape 5:4. Transparent background, no ground or shadow, no UI, no text, no labels. EXACTLY FIVE COLUMNS AND FOUR ROWS equally spaced. 20 fully isolated small hand-drawn chibi anime JRPG monster sprites with thick outlines, vivid cel shading and clean silhouettes, TWO HEADS TALL, readable at 90px. Each sprite COMPLETELY inside its own square cell with 15% clear space all sides. No overlap. All are facing LEFT, side view towards the left. Each row repeats these same FIVE DIFFERENT monsters in the same order. From left to right 1 a tiny cyan ice sorcerer with crystal staff and pointy hat, 2 a bulky blue glacial shield golem, 3 a fierce white snow fox with teal tail, 4 a lavender hooded owl priest with holy book, 5 a majestic Ice Regent boss in silver horned armor with spear and blue cape. The FIRST row is those FIVE standing ready for battle. SECOND row is the same five running left. THIRD row is the same five attacking with weapons thrust left. FOURTH row is the same five reacting to being hit, eyes closed leaning back. No VFX. Keep consistent designs in each column.
```

### cinder

```text
Production game sprite atlas, landscape 5:4. Transparent background, no ground or shadow, no UI, no text, no labels. EXACTLY FIVE COLUMNS AND FOUR ROWS equally spaced. 20 fully isolated small hand-drawn chibi anime JRPG monster sprites with thick outlines, vivid cel shading and clean silhouettes, TWO HEADS TALL, readable at 90px. Each sprite COMPLETELY inside its own square cell with 15% clear space all sides. No overlap. All are facing LEFT, side view towards the left. Each row repeats these same FIVE DIFFERENT monsters in the same order. From left to right 1 a grinning scarlet horned fire imp with fork, 2 a purple fire seer with bright orange orb, 3 a massive dark volcanic golem with lava cracks, 4 a sleek black panther with flame tail, 5 a majestic dark dragon emperor boss in gold armor, red demon wings and a blazing greatsword. The FIRST row is those FIVE standing ready for battle. SECOND row is the same five running left. THIRD row is the same five attacking with weapons thrust left. FOURTH row is the same five reacting to being hit, eyes closed leaning back. No VFX. Keep consistent designs in each column.
```
