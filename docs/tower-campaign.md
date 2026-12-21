# Arsip simulasi progres Tower dari akun baru

Pengukuran ini mendahului [revisi boss dan bonus Epic](boss-balance.md).

[Data per percobaan lantai](tower-runs.csv) mencakup 1.910 baris ringkasan lantai dari 24 jalur utama, 6 kontrol Welcome Mail dan 2 uji pergantian formasi. Kolom gear menunjukkan jumlah item Normal / Rare / Epic yang dipakai seluruh tim. Hero dan level ditulis menurut urutan slot yang terisi.

## Metode

- `node tools/tower-run.cjs 4` menjalankan 4 seed gacha dan Daily × 3 prioritas formasi × 2 strategi gear. Semua memakai akun baru, Dain dan Fenna, tanpa mengambil Mail. Hasil berlabel final. Seed combat mengikuti game per lantai. Beberapa prioritas dapat menghasilkan tim serupa karena koleksi terbatas. Angka ini mengukur jalur simulasi dan tidak mewakili peluang menang populasi.
- Mixed mengutamakan Tank, Warrior, Archer, Mage, Support. Burst mengejar Warrior, Assassin, Archer, Mage, Mage. Guard mengejar Tank, Warrior, Archer, Support, Support. Jika role belum ada, isi dari sisa koleksi. Prioritas dalam role memakai 8 × bintang + level. Hero baru dapat langsung masuk meski levelnya rendah.
- Semua gem dipakai untuk summon. Klaim quest, naikkan skill, gunakan fragment, Ascend saat cap dan bangun kota sesuai saldo. Gear drop dipasang bila kompatibel. Jalur craft juga membuat Epic dari material boss lalu mengisi slot kosong dengan Rare atau Normal. Prioritas tangan utama, aksesori, tangan kedua, dada, kaki, helm, sepatu. Pemilihan ini belum mengoptimalkan set bonus.
- Auto 1× tanpa potion, mining, refill atau input manual. Setelah kalah coba satu battle farming lalu ulangi lantai. Bergantian antara boss yang sudah ditaklukkan, Daily Material atau Treasury jika energi cukup, dan lantai terakhir. Farming juga bisa kalah. Batas 120 kekalahan pada satu lantai. Tunggu 6 menit simulasi saat fatigue penuh. Hanya kemenangan memberi loot dan EXP. Sumber daya awal dan aturan sama, saldo aktual berbeda menurut kemenangan.
- Uji timer menjalankan ulang kekalahan pertama karena waktu dengan tambahan 60 detik memakai salinan akun, komposisi dan seed yang sama. Hasilnya dibuang setelah mengukur durasi. Efek perubahan timer pada progres berikutnya belum disimulasikan.

## Hasil utama

23 dari 24 jalur tamat. Median kekalahan sebelum tamat 44 pada 11 jalur drop saja dan 27 pada 12 jalur crafting. Dalam 11 pasangan yang keduanya tamat, crafting menghemat 10–35 kekalahan, median 18. Saat menghadapi lantai 60, median Epic terpasang masing-masing 5 dan 13. Median level rata-rata tim masing-masing 41,6 dan 37,6.

| Lantai | Gagal saat masuk pertama | Total kalah di lantai ini | Median kalah termasuk nol | Median waktu menang |
| --- | ---: | ---: | ---: | ---: |
| 10 | 2/24 | 2 | 0 | 29,2 dtk |
| 20 | 7/24 | 21 | 0 | 51,1 dtk |
| 30 | 10/24 | 23 | 0 | 62,7 dtk |
| 34 | 16/24 | 91 | 3 | 26,9 dtk |
| 40 | 17/24 | 80 | 3,5 | 104,5 dtk |
| 46 | 4/24 | 122 | 0 | 36,7 dtk |
| 48 | 22/24 | 453 | 15 | 29,6 dtk |
| 50 | 12/24 | 294 | 1 | 83,0 dtk |
| 60 | 9/23 | 55 | 0 | 96,0 dtk |

**Prioritas pertama adalah Burning Clock.** Lantai 48 menyumbang 453 dari 1.195 kekalahan saat mencoba lantai baru. Dari 22 tim yang gagal, 18 masih lengkap. Uji ulang menunjukkan 13 dari 22 bisa menang dalam 38 detik dan 15 dalam 40 detik. Di Frozen Hour lantai 34, 12 dari 16 kegagalan pertama bisa selesai dalam 34 detik. Uji kandidat timer 40 dan 34 detik lebih dahulu. Periksa ulang lantai 50 dan 60 karena pengurangan farming juga menurunkan EXP tim yang tiba di sana.

**Winter Regent** menyebabkan 12 tim tumbang dan 5 kehabisan waktu saat masuk pertama. Menambah timer hanya menyelesaikan sebagian kasus. **Blackglass Keep dan Ember Sovereign** sensitif pada formasi. Dua jalur burst seed 4 menyumbang 195 dari 294 kekalahan lantai 50. Mereka memasukkan Lumien Lv.1 menggantikan Aria saat akan masuk lantai 46. Jalur drop berhenti di batas 120 kekalahan lantai 50, jalur crafting memerlukan 75 kekalahan di lantai itu.

## Kontrol

- `node tools/tower-run.cjs 4 adapt` mengulang hanya seed 4 burst lalu mulai memprioritaskan mixed setelah clear 45. Garrick dan Aria masuk menggantikan Ren dan Lumien di lantai 46. Kedua jalur kalah sekali di 46 lalu menang pada percobaan pertama di 50 dan 60. Masih perlu 25 dan 26 kekalahan di 48. Perubahan meliputi beberapa hero dan gear, sehingga hasil tidak mengisolasi efek satu hero.
- `node tools/tower-run.cjs 1 mail` mengambil hadiah aktual 150.000 gem dan 1.500 gold pada seed 1. Enam jalur tamat. Empat tersendat di 48 selama 2–4 kekalahan. Kedua tim burst tanpa Tank dan Support tersendat di Defense lantai 26, 29, 46 dan 49. Hasil ini dipisahkan dari akun tanpa Mail.
