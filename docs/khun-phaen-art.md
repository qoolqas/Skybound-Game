# Khun Phaen · The Spirit Swordsman

[Kartu V2](../example/assets/4star/khunphaen/card.png) memakai [Gideon V2](character-style/gideon-card-v2.png) dan [Kael 3★](../assets/hero2.webp) sebagai acuan gaya. Sprite dibuat dengan Imagegen bawaan, mengacu pada [Nerissa V2](character-style/nerissa-v2.png) dan [Alden](character-style/alden.png).

Jalankan `node tools/pack-heroes.cjs --khunphaen` dengan Sharp. Pengemas memisahkan siluet, mengganti frame ketujuh dengan idle yang sudah diperiksa, lalu membuat lima WebP di `assets/heroes/khunphaen/`. Sel ketiga pada baris serang adalah kontak. Empat pose Ultimate memakai satu baris terpisah. Saat Soul Execution, renderer menempatkan orb dari pose idle di telapak tangan kiri pada keempat pose. Energi mengalir dari jiwa target ke orb. Hentakan dan gelombang kejut hanya muncul saat tebasan mengenai musuh. Orb yang melesat lalu kembali khusus untuk pasif Spirit Resonance.

## [Idle](../example/assets/4star/khunphaen/idle.png)

```text
Generate ONE single full body chibi anime RPG game battle idle sprite on transparent background. Reference 1 Nerissa is the PRIMARY reference for very cute large round head, body proportions, face angle, outlines, painted cel shading and readability. Reference 2 Alden shows the exact stance, sword hand and armor simplification. Reference 3 approved card is the IDENTITY of the new character Khun Phaen. Do not copy costumes or colors of the first two. Match reference 1 at 110 pixels tall.
Male Thai assassin with large round head, warm tan skin, BOTH sharp expressive blue eyes with visible pupils looking RIGHT, confident slight smirk, jet black hair in grouped locks, flowing high thick ponytail tied by a small pointed gold cuff streaming back to screen left, no helmet. Compact torso, short arms and legs, royal blue cropped armor with simple gold flame trims at shoulders and forearms, bare midriff, blue sash with gold trim, baggy violet trousers and dark blue gold boots. Right hand on screen LEFT holding ONE long, broad, gently curved single edged saber trailing down and behind toward screen left like Alden, long shiny silver edge, blue blade with gold filigree and round gold guard, tip just above ground. His other hand extended to screen RIGHT palm up holds ONE distinct floating bright sapphire blue spirit orb with white cyan flame curl inside the ball, diameter about a third of his face. No detached effects, no aura outside the orb.
Body facing screen right with face turned 3/4 to viewer, both eyes visible. Feet planted apart, poised. Clean dark outlines, painted highlights, small chunky readable forms, very large head like Nerissa, only 2.2 heads tall excluding ponytail. Centered, all parts and sword fully visible, generous clear padding around the entire silhouette. Transparent alpha background. No shadow, no scenery, no ground, text, watermark, frame or UI.
```

## [Lari, serang dan aksi](../example/assets/4star/khunphaen/sheet.png)

```text
Create a professional RPG GAME SPRITE SHEET with transparency. EXACTLY FOUR columns by FOUR rows, SIXTEEN distinct complete poses on a square canvas. Each invisible equal square tile contains ONE complete chibi fighter centered in its own tile. Leave clear transparent gutters between tiles, keep sword, hair, hands and feet inside each cell, no overlap, no clipping at canvas edges. Do not draw boxes, ground, shadow, numbers, text, guides, slash effects or scenery.
First image = approved single idle character model. Exactly replicate his identity in every frame. Second image = Nerissa V2 primary chibi proportion and cel shading reference. Third = Alden sword and armor readability. Every tile the same male assassin, facing SCREEN RIGHT with both blue eyes and pupils visible in 3/4 view. Large round head, compact torso, short legs. Long thick black high ponytail tied with gold cuff streams left. Same royal blue and gold cropped armor, bare midriff, purple puffy pants, blue gold boots. One long broad curved blue saber with gold inlay, silver edge in his RIGHT hand (near arm). ONE small bright sapphire orb above open left palm (far arm, screen right). No helmet. Keep identical head size, proportions and camera in all 16 cells. Crisp dark contours.
Read left to right:
Row 1: four sequential RUN poses to right with sword trailing behind, vary the legs. 1 wide stride near foot forward, 2 recoil with bent knees, 3 legs pass under running body with knee lifting, 4 wide stride opposite foot forward.
Row 2: 1 run recoil opposite foot down, 2 running knee lifted opposite foot passing, 3 idle standing pose as in reference, 4 crouch windup raise saber high behind head for a slash.
Row 3: four DIFFERENT phases attacking to the right. 1 strong lunge slash with sword extended horizontally far to the RIGHT, 2 follow through with blade sweeping down to lower right, 3 pulling saber back across body, 4 return to standing drawing sword back towards lower left.
Row 4: 1 special spell cast thrust open hand with orb forward to right, sword back, 2 guarding sword diagonal up in front, 3 knocked back wincing eyes shut leaning left, 4 defeated seated on ground head bowed eyes shut sword lying on floor.
Exact FOUR BY FOUR arrangement, all 16 bodies separate and fully visible, no extra figures. True transparent background.
```

## [Soul Execution](../example/assets/4star/khunphaen/execution.png)

```text
Create a 2x2 grid of FOUR separate new animation sprites on a transparent square canvas. First image = exact approved chibi model to animate. Second = the existing sheet from this character for consistency. Third reference = Nerissa chibi style. Match the first image in head size, face, proportions, and costume. Exactly one complete character in each quadrant, transparent gutters, generous margins. No frame touches another, no clipping, no shadows or floor or outlined panels. No special effects, motion strokes, numbers, labels, symbols.
These are four sequential poses in a single ultimate animation facing SCREEN RIGHT. A chibi male Thai assassin. Royal blue cropped armor, gold filigree, short baggy purple trousers, blue boots. Voluminous high black ponytail with gold cuff streams behind to the LEFT, determined blue eyes both visible, very large round head. His right hand (near arm) always holds ONE long broad curved saber with round gold guard and dark blue steel with gold inlay and silver cutting edge. His left hand (far arm) is EMPTY, palm free, he has already thrown the orb. Absolutely NO orbs, no magic or glows in any frame.
Top left cell: leans forward powerfully throwing with open empty palm of far hand fully extended to screen right, right hand gripping saber down and back to left.
Top right cell: wind-up, turns shoulders back, bends knees low, raises his long saber high behind him pointing diagonally up LEFT, ready to strike.
Bottom left cell: lunges deep toward screen RIGHT, dramatic finishing slash, sword arm extended across body to screen right, blade sweeping towards upper RIGHT, other empty hand behind to screen left, ponytail blowing left.
Bottom right: lands low with knees bent in follow-through, long sword angled diagonally DOWN to lower RIGHT, chin lowered, eyes closed, other hand still empty.
Same size head in all poses, same camera, complete feet and sword in each tile. Chibi around two heads tall. Crisp dark ink outline and anime cel shading. True transparent background.
```
