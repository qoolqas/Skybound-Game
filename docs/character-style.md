# Gaya karakter Skybound Spire

## Kartu HD

**[Gideon V2](character-style/gideon-card-v2.png) adalah acuan gaya anime untuk kartu hero baru di semua tingkat bintang.** Buka dan lampirkan bersama satu kartu original 3★ yang sesuai. Pilih misalnya [Kael](../assets/hero2.webp) untuk wajah pria dewasa dan zirah, [Alden](../assets/hero0.webp) untuk ekspresi dan pose, [Ren](../assets/hero5.webp) untuk rambut terang, atau [Aria](../assets/hero4.webp) untuk wajah dan kain.

- **Wajah.** Gambar mata anime yang ekspresif dengan iris jelas dan titik kilau kecil. Bentuk hidung dengan sedikit garis dan bayangan, bibir dengan garis tipis. Tunjukkan usia lewat bentuk wajah, alis, tatapan, dan postur. Hindari tekstur kulit, pahatan wajah realistis, dan kesan render 3D.
- **Garis dan pencahayaan.** Gunakan kontur bersih, kelompok rambut yang jelas, dan bidang bayangan cel shading yang tegas. Beri kilau terarah pada logam dan rambut. Jaga kontras wajah terhadap latar saat kartu dilihat kecil.
- **Komposisi.** Ilustrasi vertikal 3:4 sampai tepi, wajah di sepertiga atas, pose dan perlengkapan utama mudah dikenali. Tanpa tulisan, bingkai, bintang, atau UI.
- **Identitas.** Pertahankan usia, warna kulit, bentuk tubuh, palet, kostum, dan perlengkapan hero sesuai konsepnya. Aksen rambut emas, jubah marun, simbol salib bersayap, dan latar katedral adalah ciri Gideon. Saat membuat sprite, pakai kartu yang sudah disetujui untuk identitas hero dan ikuti proporsi chibi di bawah.

## Sprite

**Nerissa V2 adalah acuan utama chibi anime untuk semua bintang.** Pakai gaya ini untuk hero baru dan setiap sprite yang diminta untuk direvisi. Berlaku untuk battle, kota, preview, dan animasi hero.

| Nerissa V2 · acuan utama | Aria · wajah dan jubah | Lyra · rambut dan busur | Alden · armor dan pedang |
| --- | --- | --- | --- |
| ![Nerissa V2](character-style/nerissa-v2.png) | ![Aria](character-style/aria.png) | ![Lyra](character-style/lyra.png) | ![Alden](character-style/alden.png) |

Gambar di atas adalah salinan pose idle dari sel pertama baris kedua `motion.webp` saat V2 dipilih. Gunakan PNG ini sebagai acuan tetap, termasuk jika sprite di game berubah. V1, V2.5, V3 dan prompt lama hanya bahan perbandingan.

### Ciri visual yang harus konsisten

- **Proporsi.** Kepala besar dan bulat, pipi lembut, badan ringkas, lengan dan kaki pendek. Samakan proporsi wajah terhadap badan dengan V2 pada tinggi karakter yang sama. Abaikan tinggi tambahan dari bulu topi, tanduk, sayap atau senjata saat menilai ukuran kepala.
- **Wajah.** Tubuh mengarah ke kanan, wajah sedikit menghadap kamera dalam sudut ¾. Saat idle, berlari, dan menyerang biasa, kedua mata dan pupil harus terbaca, termasuk mata yang lebih jauh. Jaga agar poni dan senjata tidak menutupinya. Ekspresi seperti terpejam saat bernyanyi atau terkena hit boleh mengikuti adegan.
- **Garis dan warna.** Gunakan garis luar gelap yang bersih, bidang bayangan tegas, dan sorotan lembut pada rambut, kain, serta logam. Kelompokkan rambut menjadi beberapa ikal atau helaian besar. Sederhanakan motif kecil yang hilang di ukuran battle. Hindari anatomi semi-realistis, banyak garis tipis, dan warna datar tanpa volume.
- **Identitas.** Ambil warna kulit, usia, ekspresi, gaya rambut, pakaian, senjata, dan aksesori khas dari desain hero. Ambil proporsi dan teknik gambar dari V2. Jangan menyalin tiara, mutiara, warna biru, atau wajah Nerissa ke hero lain. Pertahankan sisi tangan, jumlah senjata, bentuk bilah, dan posisi genggaman antarpose.

### Bintang dan permintaan khusus

Semua hero memakai dasar yang sama. Bedakan rarity melalui siluet, kostum, bahan, aksesori, senjata, dan efek yang sesuai cerita. Misalnya, palu kayu sederhana pada 1★ dan pedang berhias pada 4★ tetap digambar dengan proporsi dan ketebalan garis yang serasi.

Untuk **3★ ke atas**, ikuti detail khusus yang diminta pengguna, misalnya wajah kapten berusia 50-an, sayap khas, senjata unik, atau perubahan wujud saat ultimate. Batasi perubahan pada bagian yang diminta. Jika permintaannya hanya “lebih premium”, utamakan desain yang mudah dikenali dan pertahankan wajah, proporsi, dan teknik pewarnaan V2. Catat ciri khusus itu di prompt hero terkait agar konsisten di seluruh pose.

### Alur pembuatan

1. Buka PNG Nerissa V2 dan pilih satu pembanding yang sesuai. Lampirkan acuan sprite bersama kartu atau desain karakter bila tersedia. Jelaskan fungsi tiap referensi di prompt.
2. Buat **satu idle transparan** dahulu. Bandingkan dengan V2 dan hero pembanding pada garis pijak yang sama, lalu lihat di latar arena pada tinggi karakter sekitar 110 piksel. Pastikan ekspresi, kedua mata, dan senjata terbaca. Jika karakter terlalu tinggi dan kurus, perbaiki proporsi gambarnya tanpa mengubah skala semua hero di game.
3. Untuk permintaan preview, tampilkan perbandingan dan berhenti sebelum mengganti aset. Untuk implementasi, gunakan idle yang sudah diperiksa sebagai model utama untuk lari, serang, aksi, dan ultimate. Jika sudah ada idle pilihan pengguna, gunakan kembali.
4. Periksa setiap frame di atas latar terang dan gelap. Pastikan transparansi asli, tidak ada lubang di badan atau rambut, ujung aksesori utuh, pijakan stabil, dan ukuran kepala tidak meloncat. Cek sambungan lari, momen kontak serangan, serta transisi masuk dan keluar transformasi bila ada. Ikuti [format atlas](art.md) dan [pemilihan frame di game](../src/battle-fx.js).

### Template prompt idle

Ganti bagian dalam kurung siku dan sesuaikan daftar lampiran dengan gambar yang tersedia. Untuk lembar animasi, gunakan idle hero yang sama sebagai referensi utama dan ganti arahan pose dengan urutan frame yang diperlukan.

```text
Create ONE full-body transparent idle sprite for Skybound Spire.
Identity from [hero card or description]: [name, role, age, features, expression, palette, outfit, weapon, hand and grip].
Style reference: Nerissa V2. Match her chibi head-to-body proportions, face angle, line weight and painted cel shading. Use [Aria, Lyra or Alden] for [specific secondary reference]. Keep the new hero's own identity.
Special request for this hero: [only if specified].
Large rounded head, compact torso, short limbs. Body facing screen right, face turned three-quarters toward the viewer, gaze to the right. Both expressive anime eyes and both pupils clearly visible. Keep hair and props clear of the eyes.
Clean dark outlines, grouped hair locks, readable shadow shapes and restrained highlights. Simplify small decoration for a character about 110 pixels tall in battle.
Eye-level camera. Neutral ready stance, entire silhouette inside the frame, clear padding on all sides. True transparent background. No ground, cast shadow, scenery, text, UI or detached combat effects.
```
