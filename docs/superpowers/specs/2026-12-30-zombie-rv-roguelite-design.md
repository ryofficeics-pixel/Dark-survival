# Desain: Roguelite RV Zombie (judul kerja: "Rumah Jalan")

## Tujuan
- Web game 2.5D, HP portrait, sesi run ±10 menit, hook "sekali lagi".
- Asumsi: pemain casual; UI Bahasa Indonesia.

## Non-goals / anti-goals
- Tanpa combat aksi langsung, multiplayer, backend, monetisasi.
- Tanpa art/karakter/nama dari postingan atau game lain.
- Gagal jika: run terasa acak (tanpa keputusan), teks tak terbaca di HP, save hilang saat tab ditutup.

## Pendekatan
| | Isi | Trade-off |
|---|---|---|
| A Base manager | interior + kartu jarah | ringan, aksi minim |
| **B Roguelite run (dipilih)** | A + rute bercabang, permadeath, unlock permanen | hook kuat, balancing rumit |
| C Aksi | tembak langsung | aset berat |

## Loop
Run = 7 hari. Per hari:
1. **Rute:** pilih 1 dari 2–3 lokasi (risiko, jenis loot, BBM terlihat).
2. **Jarah:** kartu berantai; "lanjut" (loot naik, bahaya naik) atau "pulang" (aman). Gagal = luka/loot hilang.
3. **Base:** pasang/geser modul di grid interior RV; tugaskan kru.
4. **Malam:** horde otomatis; hasil ditentukan modul, penempatan, penjaga, amunisi.

Menang: bertahan hari 7. Kalah: semua kru mati atau RV hancur. BBM habis = terjebak (malam lebih berat).

## Setting: Jakarta
- Peta run: peta bergaya buatan sendiri (bukan tile/gambar Google Maps), mengikuti geografi kasar Jakarta.
- Start: Jakarta Selatan. Tujuan hari 7: Ancol (pelabuhan evakuasi).
- Lokasi jarah: Kota Tua, Monas, Ancol, Danau Sunter, Halim.
- Rute: jalan macet bangkai kendaraan (BBM ekstra), jalan tol, gang.
- Tanpa nama usaha/merek nyata.
- **Background/landmark realistis** sesuai dunia nyata (bentuk, proporsi, ciri): Monas, Kota Tua (Museum Fatahillah), Ancol (pantai/dermaga), Danau Sunter, Halim (bandara). Versi pasca-apokaliptik; referensi foto nyata; art buatan sendiri atau foto berlisensi bebas (dengan atribusi).

## Isi MVP
- Resource: makanan, BBM, obat, amunisi, rongsokan.
- Kru: mulai 2, maks 4; HP, lapar, 1 sifat; 6 penyintas, masing-masing dengan cerita pendek.
- Grid: 3×6. Modul: kompor, ranjang, rak, pos jaga, meja medis, kebun, barikade, panel surya.
- Lokasi: 5 jenis. Event: ±20.

## Hook
- Push-your-luck saat menjarah.
- Unlock permanen (modul, penyintas, kendaraan kosmetik) dari poin run, menang atau kalah.
- Ringkasan akhir run: "hampir dapat X" + unlock berikutnya.
- Tanpa timer energi, login harian paksa, atau loot box.

## Teknis
- TypeScript + PixiJS + Vite; isometrik 2.5D; art placeholder vektor buatan sendiri.
- Logika game terpisah dari render; RNG ber-seed; diuji otomatis.
- **Save di HP:** IndexedDB, autosave tiap fase (run aktif + unlock), versi skema; ekspor/impor file cadangan.
- PWA: bisa "Add to Home Screen", offline.
- Catatan: hapus data browser = save hilang, kecuali ada cadangan.

## Keputusan builder
Angka balancing, teks event, gaya visual, SFX sederhana (bisa mute).

## Revisi (disetujui)
- Visual: diorama buku pop-up, karakter kertas 2D orisinal.
- Jarah: berjalan bebas di adegan 3D (three.js), 3 peti per ruang, zombie mengejar; gerbang = ruang berikutnya. Menggantikan kartu "Lanjut".
