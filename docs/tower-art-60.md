# Sumber visual Tower 1–60

Ilustrasi original dibuat dengan ImageGen bawaan. PNG sumber berada di `example/assets/monsters/source/` dan `example/assets/expansion/`. Untuk membangun ulang WebP dengan Sharp, jalankan `node tools/pack-monsters.cjs 12 13 14 15 16 17 18 19` dan `node tools/pack-expansion.cjs`. Runtime hanya memuat WebP. Atlas nomor 18 pada indeks ikon perlengkapan adalah ilustrasi ramuan cadangan. Material boss memakai ikon 19.

## Sprite

Prompt setiap atlas memakai instruksi bersama di bawah diikuti deskripsi A/B. Gambar acuan berasal dari direktori sumber sprite proyek.

Create ONE portrait 1024x1536 TRANSPARENT PNG game animation atlas exactly following reference layout and art style. EXACTLY 4 columns and 6 rows of uniform square cells, 24 separated full body chibi sprites total. Pure alpha background, NO grid lines, text, effects, floor or ground shadows. ALL sprites look LEFT side on, detailed crisp cel shading with bold dark outlines. Same body scale and costume in all poses. Generous transparent gutters all around each sprite including weapons. No clipping. Replace the two reference characters according to descriptions below.
TOP THREE ROWS ONLY character A. BOTTOM THREE ROWS ONLY character B. Each character has 12 distinct poses in this order:
First row of FOUR: run cycle moving left legs spread, passing, opposite stride, airborne, cloth animating.
Second row of FOUR: standing idle ready, windup raising weapon or arm, strong ATTACK extending to left, follow-through recovery.
Third row of FOUR: charging power pose raised arms, defensive brace, hit knocked back in pain, defeated lying flat on ground.


### 12.png (acuan 2.png)

A: Grimjaw, giant green goblin king boss, huge jaw and tusks, massive golden crown, red fur royal mantle, swings one jagged gold cleaver. B: Goblin Raider, smaller green goblin with red bandana, leather armor, short curved iron cutlass.

### 13.png (acuan 6.png)

A: Goblin shaman, small green goblin witch doctor with antler mask, emerald robes, skull wand casting. B: Thornbark, ancient giant tree golem, angry amber eyes, massive knotted roots for arms, lush moss, punches.

### 14.png (acuan 2.png)

A: Kragor, hulking red orc warchief with huge tusks, black and gold spiked armor, flaming orange mohawk, heavy double bladed axe. B: Orc Grunt, olive green muscular orc tusks, red war paint, iron pauldrons, swings spiked club.

### 15.png (acuan 0.png)

A: Orc archer, tusked green orc with short dark hair and red hood, draws wooden bow and shoots left. B: Orc war priest with green skin aged, ivory tusks, white beard, feathered headdress, ochre robe, casts with sun staff.

### 16.png (acuan 6.png)

A: Redrock rhino, stocky charging rust red rhinoceros on four legs with stone armor and large horn, headbutt. B: Cave Viper, small limbless teal green hooded cobra snake with bright yellow eyes, curved coiled tail, lunges with fangs, slithers instead of runs.

### 17.png (acuan 6.png)

A: Vesperfang, enormous majestic violet and teal serpent queen monster, no limbs, elaborate fan-like scaled cobra hood, long sabre fangs, glowing emerald eyes and coiled tail. slithering, rears up and bites. B: little purple vampire bat with big ears and gold eyes, wide scalloped wings, flies with wing cycle then bites.

### 18.png (acuan 6.png)

A: massive brown armored cave bear on four paws with quartz crystal spikes on shoulders, claw swipes. B: venomous purple and turquoise cave spider, round abdomen, 8 legs, red eyes, lunges with fangs.

### 19.png (acuan 2.png)

A: Silver armored winged citadel sentry with dark navy plume, pale blue tabard, swings a halberd. B: Sky griffin, four legged athletic lion with white eagle head, gold beak, white wings, talons and gold armor, pounces.

## Arena dan ikon

### greenveil.png

Square 1:1 full bleed illustration atlas of TWO separate panoramic 2:1 landscape game backgrounds STACKED vertically. Two EXACTLY equal halves separated by a clean cut at y=50%, no border. Lavish hand painted fantasy anime JRPG side-view battle stages. Both views straight on, centered, slightly elevated. In EACH half reserve entire lower 52% as a completely empty level flat walkable floor from left to right, quiet subtle textures, darker midtone. Keep spectacular detail, landscape and architecture in upper 48% of EACH panel. No foreground objects, no characters or creatures, no text or UI. Top panel ordinary battlefield: Sunlit emerald ancient woodland, mossy stones, soft golden god rays, rope bridges, giant trees, small goblin huts. Bottom panel epic boss arena with ornate central throne and large inlaid circle on floor: Goblin king royal clearing under a gigantic hollow tree, timber throne with gilded boar tusks, red and green tribal standards, skull totems and campfires

### greenveilGear.png

Create a landscape 3:2 transparent PNG sprite atlas EXACTLY 5 columns x 4 rows, 20 individual fantasy RPG inventory icons. Equal spaced cells, aligned centers, generous transparent margin, each object isolated, no frames, shadows, text, effects or backgrounds. Beautiful stylized hand painted chibi anime game icons, crisp silhouette, bold outlines, gleaming faceted materials. All items in same matching epic set. Exact reading order. Row 1: sword, battle axe, twin daggers paired, bow, magic wand. Row 2: holy scepter, tower shield, round buckler, throwing knives, quiver with arrows. Row 3: closed spellbook, sacred orb, helmet, chestplate, leggings. Row 4: pair boots, pendant necklace, ring, potion bottle, crafting material depicted as golden acorn with emerald leaves. Theme: Emerald green leaf shaped steel and polished oak, gold edging, jade gems, forest goblin royal treasure

### redrock.png

Square 1:1 full bleed illustration atlas of TWO separate panoramic 2:1 landscape game backgrounds STACKED vertically. Two EXACTLY equal halves separated by a clean cut at y=50%, no border. Lavish hand painted fantasy anime JRPG side-view battle stages. Both views straight on, centered, slightly elevated. In EACH half reserve entire lower 52% as a completely empty level flat walkable floor from left to right, quiet subtle textures, darker midtone. Keep spectacular detail, landscape and architecture in upper 48% of EACH panel. No foreground objects, no characters or creatures, no text or UI. Top panel ordinary battlefield: Orange desert canyon, red sandstone arches, bright blue sky, tribal watchtowers, dusty road. Bottom panel epic boss arena with ornate central throne and large inlaid circle on floor: Monumental Orc fortress carved in red cliffs at sunset, giant tusked skull throne, crimson war banners, chains and flaming braziers

### redrockGear.png

Create a landscape 3:2 transparent PNG sprite atlas EXACTLY 5 columns x 4 rows, 20 individual fantasy RPG inventory icons. Equal spaced cells, aligned centers, generous transparent margin, each object isolated, no frames, shadows, text, effects or backgrounds. Beautiful stylized hand painted chibi anime game icons, crisp silhouette, bold outlines, gleaming faceted materials. All items in same matching epic set. Exact reading order. Row 1: sword, battle axe, twin daggers paired, bow, magic wand. Row 2: holy scepter, tower shield, round buckler, throwing knives, quiver with arrows. Row 3: closed spellbook, sacred orb, helmet, chestplate, leggings. Row 4: pair boots, pendant necklace, ring, potion bottle, crafting material depicted as crimson orc tusk medallion. Theme: Oxidized crimson iron, black spikes, ivory tusks, bronze trim, amber gemstones, orc warlord

### fanghollow.png

Square 1:1 full bleed illustration atlas of TWO separate panoramic 2:1 landscape game backgrounds STACKED vertically. Two EXACTLY equal halves separated by a clean cut at y=50%, no border. Lavish hand painted fantasy anime JRPG side-view battle stages. Both views straight on, centered, slightly elevated. In EACH half reserve entire lower 52% as a completely empty level flat walkable floor from left to right, quiet subtle textures, darker midtone. Keep spectacular detail, landscape and architecture in upper 48% of EACH panel. No foreground objects, no characters or creatures, no text or UI. Top panel ordinary battlefield: Twilight cavern, luminous turquoise mushrooms, dripping stalactites, emerald quartz veins and dark rocks. Bottom panel epic boss arena with ornate central throne and large inlaid circle on floor: Enormous underground snake temple, gigantic open fanged serpent head carved from jade behind altar, glowing violet crystal pillars, green waterfalls

### fanghollowGear.png

Create a landscape 3:2 transparent PNG sprite atlas EXACTLY 5 columns x 4 rows, 20 individual fantasy RPG inventory icons. Equal spaced cells, aligned centers, generous transparent margin, each object isolated, no frames, shadows, text, effects or backgrounds. Beautiful stylized hand painted chibi anime game icons, crisp silhouette, bold outlines, gleaming faceted materials. All items in same matching epic set. Exact reading order. Row 1: sword, battle axe, twin daggers paired, bow, magic wand. Row 2: holy scepter, tower shield, round buckler, throwing knives, quiver with arrows. Row 3: closed spellbook, sacred orb, helmet, chestplate, leggings. Row 4: pair boots, pendant necklace, ring, potion bottle, crafting material depicted as teal venom fang with violet crystal. Theme: Dark purple serpent scales with silver fangs and luminous turquoise amethysts
