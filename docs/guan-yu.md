# Guan Yu · The God of War

Warrior fisik 5★ pertama Skybound Spire. Untuk melihat animasinya tanpa memiliki Guan Yu, buka **Heroes → 5★ Divine → Guan Yu → kartu → Ultimate**. Pratinjau Skill dimulai dalam kondisi Dragon Awakening untuk memperlihatkan tusukan Dragon Fang yang diperkuat.

![Wrath of the Azure Dragon di arena latihan](guan-yu-wrath.jpg)

![Dragon Fang saat Awakening](guan-yu-fang.jpg)

## Star Summon dan progres

Soft pity 5★ memakai penghitung terpisah mulai dari nol untuk save lama. Peluang 5★ pada pull 1–350 sebesar 0,2%, 351–375 sebesar 0,5%, 376–400 sebesar 1%, 401–425 sebesar 2%, 426–449 sebesar 5% dan mulai pull ke-450 tetap 15% sampai mendapat 5★. Tidak ada jaminan 5★. Summon satuan, ×10 dan tiket menghitung setiap pull. Kenaikan mengambil porsi 1★ pada pull biasa, 3★ pada jaminan ke-10 dan 4★ pada jaminan ke-90. Hasil 5★ lebih awal tetap menambah progres 4★. Setiap 4★ atau pull ke-90 mengulang hitungan 4★.

Guan Yu memakai ID `guanyu` di akhir roster. Batas level A0–A5 berturut-turut 40, 45, 50, 55, 60 dan 65. Pengali stat dasar 175% dengan pertumbuhan 10,2% per level sebelum Ascension. Duplikat menjadi satu fragmen yang terkunci untuk Fusion secara default. Resonance mengikuti biaya hero lain.

Fusion ke Guan Yu memakai 4%, 8%, 20%, 40% atau 80% dari EXP satu level per fragmen 1★ sampai 5★. Jika pemain membuka kunci fragmen Guan Yu, nilai EXP untuk target 1★ sampai 5★ berturut-turut 200%, 160%, 120%, 100% dan 80%.

## Battle

Semua pengali berikut memakai Physical ATK pada level skill 1, sebelum crit dan mitigasi.

| Kemampuan | Efek |
| --- | --- |
| Crescent Slash | 1× ke target utama, 1,5× tiap ayunan ketiga. Musuh lain dalam radius 145 menerima 0,6×. Satu ayunan yang mengenai musuh memberi 1 Spirit. |
| Dragon Fang | 30 MP, cooldown 6 detik. Guan Yu mengunci titik tusuk saat cast. Pada detik 0,42, semua musuh dalam radius 105 dari titik itu mendapat satu hantaman 5,5× atau 7,5× jika Awakening aktif saat cast. DEF fisik turun 20% selama 5 detik. Debuff terkuat berlaku jika Pippa juga menyerang. Satu tusukan yang mengenai musuh memberi total 2 Spirit di luar Awakening. |
| Azure Dragon Spirit | Parry memberi 2 Spirit. Tiap Spirit menambah 3% ATK dan mengurangi damage masuk 3%. Pada 5 Spirit, bonus berubah menjadi 30% ATK, 25% pengurangan damage dan 20% kecepatan serang selama 10 detik. Aura hijau gelap menyelimuti Guan Yu. Tebasan susulan mengenai target utama 0,2 detik setelah ayunan dengan kekuatan 60% ATK ditambah 3 poin persentase per level pasif. Spirit baru bisa terkumpul lagi setelah efek berakhir. |
| Guardian of Honor | Sekali per battle, saat Guan Yu hidup, batalkan satu serangan yang akan menumbangkan rekan lain setelah mitigasi dan perisai. Berikan perisai sebesar 20% HP maksimum Guan Yu selama 4 detik, lalu bangkitkan Qinglong. |
| Wrath of the Azure Dragon | 100 energi. Guan Yu kebal terhadap damage dan kontrol selama 3 detik. Tebasan 4× ke target utama pada detik 1,55, lalu gigitan Qinglong 8× ke semua musuh yang hidup pada detik 2,25. Keduanya mengabaikan 30% DEF fisik. Sapuan memberi stun 1,5 detik ke musuh selain bos. Saat selesai, Qinglong bangkit selama 10 detik. |

Auto mempersingkat efek peredupan dan melewati gerak lambat pembuka. Waktu damage dan durasi kekebalan sama dengan mode manual.

## Aset

Dragon Fang memakai aksen sisik dan alis naga pada jejak tusukan. Hanya saat Ultimate, Canvas menggambar kepala roh Qinglong dengan rahang, surai, dan kumis yang bergerak sendiri. Rahangnya mengatup saat damage masuk dan gelombang benturan muncul pada setiap musuh yang terkena. Ilustrasi naga utuh hanya muncul di Summon.

[Kartu asli yang dikoreksi pemain](../example/assets/5star/guanyu/card.jpg) menjadi sumber [kartu](../assets/heroes/guanyu/card.webp) dan [pratinjau HD](../assets/heroes/guanyu/preview.webp). Imagegen bawaan menghasilkan [idle](../example/assets/5star/guanyu/idle.png), [16 pose](../example/assets/5star/guanyu/sheet.png), [8 pose Ultimate](../example/assets/5star/guanyu/wrath.png) serta [Qinglong](../example/assets/5star/guanyu/qinglong.png). Pengemas memasukkan kembali idle yang diperiksa pada sel pertama baris kedua motion.

![Nerissa V2, Alden dan Guan Yu pada skala arena](guan-yu-idle.png)

Dengan Sharp dan Playwright tersedia, jalankan dari root proyek.

```sh
node tools/pack-heroes.cjs --guanyu
node --test --test-name-pattern="Guan Yu|Divine|Fang|Guardian of Honor|Wrath|Summon|pity" tests/characters.cjs tests/progression.cjs
node tests/guanyu-ui.cjs
```

## Prompt imagegen

### Idle

```text
Create ONE transparent full body idle sprite for Skybound Spire, no scenery, no shadows or text. Image 1 Nerissa V2 mandatory primary CHIBI proportion, face angle and outlined cel painting style reference. Image 2 Alden reference for short warrior body and feet. Image 3 user-approved Guan Yu HD card for IDENTITY ONLY. Draw this same mature stern Chinese general precisely in the tiny proportions of the first two. Large round head almost half total height, very short compact body and short legs, dark clean contour and dimensional cel shading, simplified readable forms at 110 px. Facing screen RIGHT in 3/4 view, both amber eyes and pupils clearly visible, thick eyebrows, warm skin, dark green headwrap with gold jade clasp and streamers to left, long black hair and flowing tapered black moustache and beard, emerald gold scale armor, gold dragon pauldron, crimson lined green cape to left, boots. Firm standing stance, both feet on same baseline. Grip ONE jade shaft of a guandao in both hands at waist, broad curved crescent blade silver with green edge and gold dragon socket pointing diagonally up to the right well clear of face, butt down to left. Entire weapon and character within frame with clear transparent margins. No dragon companion or effects. One pose only.
```

### Motion dan Actions

```text
Use case stylized-concept. Produce a single TRANSPARENT game sprite sheet, landscape 3:2, 1536x1024. STRICT GRID OF 4 COLUMNS and 4 ROWS, 16 separate complete equally sized sprites with empty padding and no overlaps or cutoffs. No visible grid, no labels, no scenery, shadows, special effects or text. Each 384x256 cell shows the same full-body Guan Yu as reference 1, a tiny chibi facing screen RIGHT, moving through different frames of an animation. Reference 1 is exact idle model, preserve it across frames. Reference 2 Nerissa V2 governs compact proportions and cel-shading, reference 3 Alden warrior legs. Big round head with emerald cloth hat, golden clasp and ribbon, BOTH amber eyes visible 3/4, beard, long dark hair, green gold armor, crimson cape. Two hands grip one straight jade pole guandao with gold socket and large silver crescent blade edged green on the right. Match scale, boots baseline and head size across cells. Vary limbs and blade angle, no copied identical poses.
Read row by row:
ROW 1: 4 consecutive running poses to RIGHT. Lean forward, cape flying behind. 1 front foot extended to land, 2 crouched weight, 3 passing through with knee raised, 4 opposite foot strides forward.
ROW 2: first TWO finish run cycle 5 low pushing off opposite foot, 6 knee passing in air. Then attack 1 standing idle exactly reference, attack 2 twisting back to prepare a swing with blade high.
ROW 3: four powerful ATTACK frames. 1 raise guandao overhead with two hands, 2 lunge forward delivering strong level slash, blade extended horizontally far RIGHT, 3 crouch low finishing slash blade pointing down right near ground, 4 pull weapon back up recovering to idle.
ROW 4: four ACTION poses. 1 holding guandao straight upright in front, 2 defensive guard bracing behind diagonal pole, 3 recoil hit eyes shut, 4 knocked down lying flat on ground eyes closed with guandao. Each sprite isolated and entire weapon inside its own cell.
```

### Ultimate

```text
Generate a transparent animation sprite sheet, wide landscape 2:1. EXACTLY FOUR columns by TWO rows, 8 evenly spaced equal square cells. No lines, labels, shadows, background, scenery, or detached effects. Reference 1 idle is the EXACT model and proportions of Guan Yu, reference 2 his movement, reference 3 Nerissa V2 the chibi style. Show 8 distinct WHOLE character poses facing screen RIGHT, both eyes visible, each pose fits fully in its square with a clear gap from others. Same flowing beard, green cloth hat with gold and jade, gold dragon pauldron, emerald armor, red cape, single two-handed jade pole with curved green and silver crescent blade. Unique ultimate animation: his jade armor becomes outlined in luminous gold, eyes light up gold, cape and ribbons flying. ROW ONE, left to right: (1) Standing tall pounding the butt of his upright polearm on the ground. (2) same deep crouch holding vertical guandao, head bowed. (3) rise as his cape flares outward, raising the blade above face looking up. (4) raise bright glowing guandao diagonally above his head with both arms. ROW TWO left to right: (5) wind back over head for one huge two-handed vertical cleave, (6) powerful swing mid strike diagonally UP to right, (7) kneeling lunge blade down striking ground to RIGHT, (8) finish standing proud with blade forward as in idle. Clear distinct readable weapon angles. Strict 4x2 grid, nothing cut off.
```

### Qinglong untuk Summon

```text
Create ONE long wingless Chinese guardian spirit dragon Qinglong as an isolated transparent game VFX sprite, landscape very wide aspect 3:1. Use the dragon on the upper LEFT of the reference as the exact design and anime cel shading reference only. No human, no weapon, no other objects, no background, typography or ambient effects. Powerful emerald-green Chinese dragon in mid-flight with a fierce expressive face in three-quarter side profile, blazing gold eye and open roaring jaws facing RIGHT at the right edge, elegant golden antlers swept backward, long white whiskers streaming to the left, luminous turquoise mane, cream gold belly plates, small clawed limbs, jade detailed scales. Head large and readable at small size. Long elegant sinuous serpentine body trailing horizontally LEFT in a single shallow sine wave, tapering to a flame-like tail. Dramatic dynamic silhouette, strong outline with mint rim highlights. Full silhouette uncropped on transparent background.
```
