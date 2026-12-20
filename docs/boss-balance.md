# Persiapan boss Tower

Tujuan penyesuaian ini adalah memberi alasan untuk mengembangkan tim dan crafting di tiap babak. Pemain tetap bisa menantang boss dengan komposisi apa pun. Stat dasar HP dan ATK enam boss serta kekuatan War Cry, Venom Tide, Frost Nova, Firestorm dan Crown Pulse naik. Waktu Blitz, Daily, drop, resep, peluang summon dan stat dasar hero tetap. [Arsip stat boss](tower-60.md#stat-monster) · [Data simulasi](boss-balance.csv).

## Aturan Epic

| Lantai | Boss | Epic terendah untuk bonus |
| --- | --- | --- |
| 10 | Grimjaw | Belum berlaku |
| 20 | Kragor | Greenveil Lv.10 |
| 30 | Vesperfang | Redrock Lv.20 |
| 40 | Winter Regent | Fanghollow Lv.30 |
| 50 | Ember Sovereign | Moonfrost Lv.40 |
| 60 | Dread Knight | Ashen Lv.50 |

Level Epic mengikuti lantai asal material. Satu item inti yang memenuhi syarat memberi pemakainya +5% damage ke boss dan −5% damage dari hit ultimate boss. Dua slot berbeda memberi +10% dan −10%. Ini berlaku juga untuk Epic inti hasil drop. Bonus set 2/3/5/6 bagian dan pasangan aksesori dihitung terpisah. Equipment lain tetap berguna lewat stat biasa. Damage dari pengawal, serangan biasa, skill dan racun susulan tidak mendapat reduksi ini.

Mulai F40, resistansi boss terhadap tiap penyerang turun ke nol jika hero memakai setidaknya satu item inti dua babak sebelumnya atau lebih baru. F40 membutuhkan Redrock untuk menghapus reduksi, F50 Fanghollow dan F60 Moonfrost. Setiap tier yang kurang mengurangi damage hero ke boss sebesar 20%, maksimal 40%. Aksesori tidak dihitung. Semua formasi tetap dapat masuk. Lihat [kurva dan hasil pengujian terbaru](../README.md#equipment-v8).

## Simulasi dari akun baru

Hasil di bawah merupakan arsip sebelum revamp equipment v8. Lihat [simulasi terbaru](../README.md#equipment-v8) untuk versi aktif.

Jalankan `node tools/tower-run.cjs 4 prepared`. Empat akun memakai seed gacha dan Daily berbeda, Auto, tanpa Mail, tanpa mining dan tanpa pembelian. Formasi memprioritaskan Tank, Warrior, Archer, Mage dan Support, lalu mengisi slot kosong dari koleksi. Tim memakai reward aktual dan menaikkan skill, level melalui EXP battle, Ascension dan Resonance. Town Hall dan Blacksmith Lv.3 diprioritaskan. Mulai babak berikutnya, crafting mengutamakan Epic terbaru lalu mengisi slot kosong dengan Rare jika stok cukup. Sebelum menantang F20 ke atas, simulasi mencoba sampai lima replay persiapan jika belum ada tiga Epic babak sebelumnya. Potion dibuat sesuai kemampuan Alchemy dan saldo, sampai stok lima untuk tipe terpilih, dengan ambang auto 20%.

Keempat akun tamat. Tiap kemenangan pertama diuji ulang dari salinan kondisi sebelum pertarungan, mengganti satu hal saja. Kolom angka menghitung **berapa dari empat tim yang masih menang**. Level turun 20% dibulatkan ke bawah dengan skill tetap, dan semua upgrade lain tetap dalam setiap perbandingan. Ini pengujian sensitivitas, bukan peluang menang pemain.

| Boss | Tanpa gear | Epic diganti Rare | Semua skill Lv.1 | Level −20% | Tanpa potion |
| --- | ---: | ---: | ---: | ---: | ---: |
| Grimjaw | 2 | 4* | 3 | 1 | 1 |
| Kragor | 2 | 2 | 3 | 1 | 2 |
| Vesperfang | 0 | 1 | 3 | 1 | 3 |
| Winter Regent | 1 | 1 | 1 | 1 | 3 |
| Ember Sovereign | 0 | 2 | 2 | 2 | 2 |
| Dread Knight | 0 | 0 | 0 | 0 | 2 |

\* Belum ada Epic pada F10. Empat akun memakai 5–6 Greenveil saat mengalahkan Kragor. Penggantian Epic dengan Rare juga menghilangkan bonus set dan bonus boss yang terkait.

## Perbandingan komposisi

Jalankan `node tools/boss-balance.cjs` untuk enam komposisi dengan stat uji tetap. Mode ini memisahkan pengaruh tim dan gear dari proses farming. F20 memakai dua slot per hero. Garrick, Marek, Briska, Selene dan Ren Lv.12 dengan skill Lv.4 kalah memakai Rare. Saat Main Hand tiap hero diganti Greenveil, tim menang dalam 42 detik. Di F10, tes terpisah Dain, Brann, Fenna, Lio dan Nera Lv.5 dengan skill aktif dan ultimate Lv.3 tanpa gear kalah tanpa potion dan menang dengan Half Health Potion.

| Tim Garrick, Marek, Briska, Selene dan satu hero lain | F50 Lv.34 skill 9 | F60 Lv.43 skill 11 |
| --- | ---: | ---: |
| Aria tanpa potion | Menang 64 dtk | Menang 67 dtk |
| Ren tanpa potion | Kalah | Kalah |
| Ren dengan stok 10 Full Health Potion | Menang 55 dtk | Menang 72 dtk |

Setiap hero di kedua lantai memakai satu Epic Main Hand dari babak sebelumnya. Slot lain memakai Rare, lima slot di F50 dan enam di F60. Perbandingan Aria dan Ren juga mengubah peran, damage serta buff tim.

## Hal yang dipantau

Dua akun tanpa Aria kalah 18 dan 20 kali sebelum menaklukkan Ember Sovereign, sementara kedua tim dengan Aria lolos pada percobaan pertama. Komposisi, level dan gear mereka juga berbeda. Blitz F48 masih memerlukan 1–21 kekalahan dan memengaruhi jumlah EXP saat tiba di F50. Perlu evaluasi berikutnya ketika healer lain tersedia. [Saran saat kalah](../README.md#saran-saat-kalah) sudah aktif di layar Defeat.

Verifikasi terbatas mencakup 28 tes Node, kontrol Auto, empat perjalanan akun baru, serta pemeriksaan briefing dan Blacksmith di Chrome 390×844 dan 1200×780.
