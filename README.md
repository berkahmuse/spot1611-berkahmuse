# 🚀 Bengkel Roket Antariksa — Cari Perbedaannya!

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/berkahmuse/spot1611-berkahmuse/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/berkahmuse/spot1611-berkahmuse/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty **best-spot-the-difference-game-20261216-0400**:
[https://make.fun/c/best-spot-the-difference-game-20261216-0400](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

![Gameplay](screenshots/1-play.jpg)

## Tentang game

Dua gambar bengkel roket yang hampir sama berdampingan — tapi gambar B menyimpan
perbedaan tersembunyi: cincin planet yang hilang, nomor roket yang berubah, bendera
berganti warna, dan banyak lagi. Temukan dan tandai semuanya sebelum waktu habis!

Semua gambar digambar murni dengan kode canvas (tanpa aset gambar), suara dibuat
dengan osilator WebAudio, dan game berjalan offline sebagai file statis.

## Cara main

- **Klik panel mana pun** (Gambar A atau B) pada letak perbedaannya — lingkaran
  hijau menandai kedua panel, penghitung **SISA** di atas berkurang.
- **Keyboard:** panah / WASD menggerakkan bidikan (tampil di kedua panel),
  **Spasi/Enter** menandai.
- **H** atau tombol 💡 = petunjuk (3 per level, −150 poin).
- Salah klik = −50 poin, layar bergetar, tanda ✗ merah.
- Temukan beruntun untuk **kombo** dan poin ekstra; sisa waktu jadi bonus.
- **P/Esc** jeda · **R** ulang level · **M** suara nyala/mati.

## Level (43 perbedaan)

1. **Hanggar Roket** — 5 perbedaan, pemanasan di bengkel
2. **Landasan Luncur** — 7 perbedaan saat fajar
3. **Stasiun Luar Angkasa** — 9 perbedaan tanpa gravitasi
4. **Permukaan Bulan** — 10 perbedaan di antara kawah
5. **Kokpit Kapal** — 12 perbedaan, ujian terakhir kapten

## Menjalankan lokal

```sh
node serve.ts --port 8932   # lalu buka alamat lokal yang dicetak
```

Atau buka `game/index.html` langsung di browser desktop. Screenshot staging:
`?shot=start|play|moon|end&seed=1`.

## Struktur

- `game/index.html` — halaman game
- `game/src/main.js` — loop, HUD, input, skor, timer, petunjuk
- `game/src/levels.js` — 5 level dan daftar perbedaannya
- `game/src/scenes-hangar.js` — scene hanggar & landasan
- `game/src/scenes-space.js` — scene stasiun, bulan & kokpit
- `game/src/draw-helpers.js` — prop gambar bersama (roket, astronaut, planet…)
- `game/src/audio.js` — suara osilator WebAudio
- `main.ts` — menyalin `game/` + `screenshots/` ke output dan menulis dossier
- `screenshots/` — 4 tangkapan layar asli dari game
