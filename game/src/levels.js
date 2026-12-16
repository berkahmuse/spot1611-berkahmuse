// The five levels: scene, time limit and the differences hidden in the right panel.
// x/y/r are panel-local coordinates (panel is 580x540) used for click detection.
import { drawHangar, drawLaunchPad } from './scenes-hangar.js';
import { drawStation, drawMoon, drawCockpit } from './scenes-space.js';

export const PANEL_W = 580;
export const PANEL_H = 540;

export const LEVELS = [
  {
    name: 'Hanggar Roket', sub: 'Level 1 · Pemanasan di bengkel', time: 150, draw: drawHangar,
    diffs: [
      { id: 'ring', x: 104, y: 112, r: 44, label: 'Cincin planet di jendela hilang' },
      { id: 'stripe', x: 300, y: 206, r: 40, label: 'Garis roket berubah warna' },
      { id: 'number', x: 300, y: 286, r: 38, label: 'Nomor roket 07 jadi 09' },
      { id: 'flag', x: 526, y: 295, r: 36, label: 'Bendera berubah warna' },
      { id: 'visor', x: 138, y: 316, r: 38, label: 'Kaca helm astronaut berubah' },
    ],
  },
  {
    name: 'Landasan Luncur', sub: 'Level 2 · Fajar sebelum terbang', time: 180, draw: drawLaunchPad,
    diffs: [
      { id: 'cloud', x: 128, y: 92, r: 46, label: 'Satu awan hilang' },
      { id: 'bird', x: 430, y: 84, r: 34, label: 'Ada burung tambahan' },
      { id: 'towerlight', x: 217, y: 92, r: 32, label: 'Lampu menara berubah warna' },
      { id: 'fin', x: 408, y: 398, r: 40, label: 'Sirip roket berubah warna' },
      { id: 'wave', x: 146, y: 375, r: 38, label: 'Astronaut berhenti melambai' },
      { id: 'emblem', x: 527, y: 323, r: 34, label: 'Lambang bendera berubah' },
      { id: 'cone', x: 452, y: 504, r: 34, label: 'Kerucut lalu lintas hilang' },
    ],
  },
  {
    name: 'Stasiun Luar Angkasa', sub: 'Level 3 · Melayang tanpa gravitasi', time: 210, draw: drawStation,
    diffs: [
      { id: 'ring', x: 368, y: 168, r: 34, label: 'Cincin planet kecil hilang' },
      { id: 'label', x: 290, y: 404, r: 42, label: 'Nama stasiun NUSA-3 jadi NUSA-8' },
      { id: 'graph', x: 79, y: 362, r: 42, label: 'Grafik konsol kiri berubah' },
      { id: 'button', x: 542, y: 393, r: 30, label: 'Tombol konsol berubah warna' },
      { id: 'valve', x: 52, y: 262, r: 34, label: 'Roda katup pipa berubah warna' },
      { id: 'accent', x: 150, y: 300, r: 46, label: 'Aksen baju astronaut berubah' },
      { id: 'roboteye', x: 452, y: 240, r: 34, label: 'Mata robot berubah warna' },
      { id: 'wrench', x: 392, y: 140, r: 36, label: 'Kunci inggris melayang hilang' },
      { id: 'plant', x: 356, y: 432, r: 40, label: 'Daun tanaman luar angkasa berubah' },
    ],
  },
  {
    name: 'Permukaan Bulan', sub: 'Level 4 · Jejak kaki pertama', time: 240, draw: drawMoon,
    diffs: [
      { id: 'sparkle', x: 66, y: 92, r: 34, label: 'Bintang terang hilang' },
      { id: 'crater', x: 302, y: 502, r: 36, label: 'Kawah kecil hilang' },
      { id: 'landerwin', x: 116, y: 340, r: 32, label: 'Jendela pendarat menyala kuning' },
      { id: 'dishlight', x: 206, y: 262, r: 30, label: 'Lampu antena berubah warna' },
      { id: 'visor', x: 316, y: 359, r: 38, label: 'Kaca helm berubah ungu' },
      { id: 'flag', x: 423, y: 333, r: 38, label: 'Bendera berubah warna' },
      { id: 'prints', x: 438, y: 517, r: 40, label: 'Ada jejak kaki tambahan' },
      { id: 'rovereye', x: 538, y: 352, r: 30, label: 'Mata kamera rover berubah' },
      { id: 'wheel', x: 492, y: 458, r: 42, label: 'Roda rover berubah warna' },
      { id: 'rock', x: 238, y: 442, r: 34, label: 'Batu bulan hilang' },
    ],
  },
  {
    name: 'Kokpit Kapal', sub: 'Level 5 · Ujian terakhir kapten', time: 270, draw: drawCockpit,
    diffs: [
      { id: 'ring', x: 452, y: 118, r: 56, label: 'Cincin planet raksasa hilang' },
      { id: 'sparkle', x: 392, y: 52, r: 34, label: 'Bintang terang hilang' },
      { id: 'charm', x: 290, y: 108, r: 34, label: 'Gantungan bintang jadi bulan' },
      { id: 'blip', x: 128, y: 420, r: 32, label: 'Titik radar pink hilang' },
      { id: 'graph', x: 290, y: 436, r: 46, label: 'Grafik orbit berubah' },
      { id: 'gauge', x: 442, y: 432, r: 42, label: 'Jarum bahan bakar melonjak' },
      { id: 'button', x: 496, y: 496, r: 28, label: 'Tombol biru jadi kuning' },
      { id: 'clock', x: 516, y: 330, r: 34, label: 'Jam kokpit berubah waktu' },
      { id: 'seat', x: 104, y: 365, r: 40, label: 'Sandaran kapten berubah warna' },
      { id: 'stick', x: 308, y: 494, r: 32, label: 'Bola tuas berubah warna' },
      { id: 'note', x: 402, y: 348, r: 38, label: 'Catatan tempel berubah warna' },
      { id: 'mug', x: 196, y: 366, r: 38, label: 'Cangkir kopi hilang' },
    ],
  },
];
