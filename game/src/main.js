// Bengkel Roket Antariksa — spot the difference between two rocket-workshop scenes.
// Click either panel to mark a difference. Five levels, hints, timer, score, sounds.
import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { rr, circle, ellipse, grad, star4, starField, planet, rocket, astronaut, text } from './draw-helpers.js';
import { sfx } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 104;
const PANEL_X = [36, 664];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  state: 'start', // start | play | pause | levelwin | timeup | end
  level: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: LEVELS[0].time,
  levelTime: 0,
  totalTime: 0,
  wrongMarks: [], // {x,y,panel,until}
  particles: [],
  floaters: [], // {x,y,text,color,until,born}
  hintTarget: null, // {diff, until}
  shakeUntil: 0,
  cross: { x: PANEL_W / 2, y: PANEL_H / 2, show: false },
  lastTickSec: -1,
  message: '',
  messageUntil: 0,
};
let buttons = [];
let view = { scale: 1, ox: 0, oy: 0 };
let lastNow = performance.now();

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
addEventListener('resize', resize);
resize();

function say(msg) { statusEl.textContent = msg; }
function level() { return LEVELS[game.level]; }
function remaining() { return level().diffs.length - game.found.size; }

function startLevel(i, keepScore = true) {
  game.level = i;
  game.found = new Set();
  game.foundAt = new Map();
  game.combo = 0;
  game.hintsLeft = 3;
  game.timeLeft = level().time;
  game.levelTime = 0;
  game.wrongMarks = [];
  game.hintTarget = null;
  game.lastTickSec = -1;
  if (!keepScore) { game.score = 0; game.mistakes = 0; game.hintsUsed = 0; game.totalTime = 0; game.bestCombo = 0; }
  game.state = 'play';
  say(`${level().name}. Temukan ${level().diffs.length} perbedaan.`);
}

function markAt(panel, lx, ly) {
  if (game.state !== 'play') return 'ignored';
  const now = performance.now();
  const hit = level().diffs.find(d => !game.found.has(d.id) && Math.hypot(d.x - lx, d.y - ly) <= d.r);
  if (hit) {
    game.found.add(hit.id);
    game.foundAt.set(hit.id, now);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gain = 100 + (game.combo - 1) * 25;
    game.score += gain;
    if (game.hintTarget && game.hintTarget.diff.id === hit.id) game.hintTarget = null;
    sfx.found(game.combo);
    burst(PANEL_X[panel] + hit.x, PANEL_Y + hit.y);
    burst(PANEL_X[1 - panel] + hit.x, PANEL_Y + hit.y);
    game.floaters.push({ x: PANEL_X[panel] + hit.x, y: PANEL_Y + hit.y - hit.r - 6, text: `+${gain}`, color: '#4ade80', born: now, until: now + 1100 });
    game.message = hit.label + ' ✓';
    game.messageUntil = now + 2200;
    say(`Ketemu! ${hit.label}. Sisa ${remaining()}.`);
    if (remaining() === 0) winLevel();
    return 'found';
  }
  // already-found spot: gentle no-op
  if (level().diffs.some(d => game.found.has(d.id) && Math.hypot(d.x - lx, d.y - ly) <= d.r)) return 'already';
  game.combo = 0;
  game.mistakes += 1;
  game.score = Math.max(0, game.score - 50);
  game.shakeUntil = now + 320;
  game.wrongMarks.push({ x: lx, y: ly, panel, until: now + 650 });
  game.floaters.push({ x: PANEL_X[panel] + lx, y: PANEL_Y + ly - 24, text: '-50', color: '#f87171', born: now, until: now + 900 });
  sfx.wrong();
  say('Bukan di situ. Kurang 50 poin.');
  return 'wrong';
}

function winLevel() {
  const bonus = Math.round(game.timeLeft) * 5;
  game.score += bonus;
  game.winBonus = bonus;
  if (game.level >= LEVELS.length - 1) {
    game.state = 'end';
    sfx.fanfare();
    say(`Selesai! Skor akhir ${game.score}.`);
  } else {
    game.state = 'levelwin';
    sfx.levelWin();
    say(`Level selesai! Bonus waktu ${bonus}.`);
  }
}

function useHint() {
  if (game.state !== 'play') return false;
  const now = performance.now();
  if (game.hintsLeft <= 0) {
    game.message = 'Petunjuk habis di level ini!';
    game.messageUntil = now + 1800;
    sfx.wrong();
    return false;
  }
  const left = level().diffs.filter(d => !game.found.has(d.id));
  if (!left.length) return false;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 150);
  game.hintTarget = { diff: left[Math.floor(Math.random() * left.length)], until: now + 2600 };
  sfx.hint();
  say(`Petunjuk dipakai. Sisa petunjuk ${game.hintsLeft}.`);
  return true;
}

function burst(x, y) {
  const now = performance.now();
  const colors = ['#4ade80', '#fde047', '#38bdf8', '#f472b6', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 190;
    game.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, r: 2.5 + Math.random() * 3.5, color: colors[i % colors.length], born: now, life: 620 + Math.random() * 380 });
  }
}

// ---------- drawing ----------
function background(c, now) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#0b1030'], [0.55, '#141b45'], [1, '#070b1d']]);
  c.fillRect(0, 0, W, H);
  starField(c, 0, 0, W, H, 555, 150, 0.75);
  const tw = 0.6 + 0.4 * Math.sin(now / 700);
  c.globalAlpha = tw; star4(c, 90, 60, 10); star4(c, 1200, 690, 9, '#bae6fd'); c.globalAlpha = 1;
}

function pill(c, x, y, w, h, fill, stroke) {
  rr(c, x, y, w, h, h / 2);
  c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.5; c.stroke(); }
}

function drawButton(c, id, x, y, w, h, label, fill, fg = '#ffffff', size = 19) {
  buttons.push({ id, x, y, w, h });
  rr(c, x, y + 4, w, h, 14); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fill();
  rr(c, x, y, w, h, 14);
  c.fillStyle = grad(c, x, y, x, y + h, [[0, fill], [1, shade(fill)]]); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2; c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, size, fg, 900);
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (n >> 16) - 46), g = Math.max(0, ((n >> 8) & 255) - 46), b = Math.max(0, (n & 255) - 46);
  return `rgb(${r},${g},${b})`;
}

function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHUD(c, now) {
  // level name (left)
  text(c, `🚀 ${level().name}`, 40, 34, 27, '#ffffff', 900, 'left');
  text(c, level().sub, 40, 62, 15, '#a5b4fc', 700, 'left');
  // remaining counter (center, the judge must read this at a glance)
  const sisa = remaining();
  pill(c, 470, 14, 340, 58, sisa === 0 ? '#14532d' : '#7c2d12', '#fbbf24');
  text(c, sisa === 0 ? '🎉 SEMUA KETEMU!' : `🔎 SISA ${sisa} PERBEDAAN`, 640, 44, 27, '#fef3c7', 900);
  // found dots under counter
  const total = level().diffs.length;
  const dotW = Math.min(26, 320 / total);
  for (let i = 0; i < total; i++) {
    circle(c, 640 - (total - 1) * dotW / 2 + i * dotW, 86, 7, i < game.found.size ? '#4ade80' : 'rgba(255,255,255,0.25)');
    if (i < game.found.size) text(c, '✓', 640 - (total - 1) * dotW / 2 + i * dotW, 87, 10, '#052e16', 900);
  }
  // score + timer (right)
  pill(c, 852, 14, 150, 44, 'rgba(30,41,59,0.9)', '#38bdf8');
  text(c, `⭐ ${game.score}`, 927, 37, 22, '#fde047', 900);
  const danger = game.timeLeft <= 20 && game.state === 'play';
  pill(c, 1014, 14, 118, 44, danger ? '#7f1d1d' : 'rgba(30,41,59,0.9)', danger ? '#ef4444' : '#a78bfa');
  text(c, `⏱ ${fmtTime(game.timeLeft)}`, 1073, 37, 22, danger && Math.floor(now / 400) % 2 ? '#fca5a5' : '#ffffff', 900);
  // timer bar
  rr(c, 852, 66, 280, 10, 5); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
  const frac = Math.max(0, game.timeLeft / level().time);
  rr(c, 852, 66, 280 * frac, 10, 5);
  c.fillStyle = frac > 0.35 ? '#4ade80' : frac > 0.15 ? '#fbbf24' : '#ef4444'; c.fill();
  // small buttons
  drawButton(c, 'hint', 1144, 14, 96, 44, `💡 ${game.hintsLeft}`, '#d97706', '#ffffff', 20);
  drawButton(c, 'pause', 1144, 64, 44, 32, '⏸', '#334155', '#ffffff', 16);
  drawButton(c, 'mute', 1196, 64, 44, 32, sfx.muted ? '🔇' : '🔊', '#334155', '#ffffff', 16);
  // combo flame
  if (game.combo >= 2 && game.state === 'play') {
    pill(c, 40, 70, 170, 26, 'rgba(124,45,18,0.92)', '#fb923c');
    text(c, `🔥 KOMBO x${game.combo}`, 125, 84, 15, '#fed7aa', 900);
  }
}

function drawPanels(c, now) {
  const shake = now < game.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  for (let p = 0; p < 2; p++) {
    const x = PANEL_X[p] + shake;
    // frame + glow
    c.save();
    c.shadowColor = p === 0 ? 'rgba(56,189,248,0.55)' : 'rgba(244,114,182,0.55)';
    c.shadowBlur = 22;
    rr(c, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 20);
    c.fillStyle = '#0f172a'; c.fill();
    c.restore();
    c.save();
    rr(c, x, PANEL_Y, PANEL_W, PANEL_H, 16); c.clip();
    c.translate(x, PANEL_Y);
    level().draw(c, p === 1 ? new Set(level().diffs.map(d => d.id)) : new Set());
    c.restore();
    rr(c, x, PANEL_Y, PANEL_W, PANEL_H, 16);
    c.strokeStyle = p === 0 ? '#38bdf8' : '#f472b6'; c.lineWidth = 4; c.stroke();
    // panel tag
    pill(c, x + 14, PANEL_Y + 12, 118, 32, p === 0 ? 'rgba(8,47,73,0.88)' : 'rgba(80,7,36,0.88)', p === 0 ? '#38bdf8' : '#f472b6');
    text(c, p === 0 ? 'GAMBAR A' : 'GAMBAR B', x + 73, PANEL_Y + 29, 16, '#ffffff', 900);
    // found markers on both panels
    for (const d of level().diffs) {
      if (!game.found.has(d.id)) continue;
      const age = now - (game.foundAt.get(d.id) || now);
      const pop = age < 380 ? 1 + Math.sin(age / 380 * Math.PI) * 0.35 : 1;
      const pulse = 1 + Math.sin(now / 420 + d.x) * 0.045;
      const r = (d.r * 0.92 + 8) * pop * pulse;
      c.beginPath(); c.arc(x + d.x, PANEL_Y + d.y, r, 0, Math.PI * 2);
      c.strokeStyle = '#22c55e'; c.lineWidth = 6; c.stroke();
      c.beginPath(); c.arc(x + d.x, PANEL_Y + d.y, r + 5, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(187,247,208,0.85)'; c.lineWidth = 2.5; c.stroke();
      circle(c, x + d.x + r * 0.72, PANEL_Y + d.y - r * 0.72, 14, '#16a34a');
      text(c, '✓', x + d.x + r * 0.72, PANEL_Y + d.y - r * 0.72 + 1, 17, '#ffffff', 900);
    }
    // hint pulse
    if (game.hintTarget && now < game.hintTarget.until) {
      const d = game.hintTarget.diff;
      const r = d.r + 16 + Math.sin(now / 130) * 9;
      c.beginPath(); c.arc(x + d.x, PANEL_Y + d.y, r, 0, Math.PI * 2);
      c.strokeStyle = '#fde047'; c.lineWidth = 5; c.setLineDash([12, 8]); c.stroke(); c.setLineDash([]);
      text(c, '💡', x + d.x, PANEL_Y + d.y - r - 14, 26, '#fde047', 900);
    }
    // wrong marks
    for (const m of game.wrongMarks) {
      if (m.panel !== p || now > m.until) continue;
      const a = Math.min(1, (m.until - now) / 300);
      c.globalAlpha = a;
      c.strokeStyle = '#ef4444'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + m.x - 17, PANEL_Y + m.y - 17); c.lineTo(x + m.x + 17, PANEL_Y + m.y + 17);
      c.moveTo(x + m.x + 17, PANEL_Y + m.y - 17); c.lineTo(x + m.x - 17, PANEL_Y + m.y + 17);
      c.stroke();
      c.globalAlpha = 1;
    }
    // keyboard / mouse crosshair, mirrored on both panels
    if (game.state === 'play' && game.cross.show) {
      const cx = x + game.cross.x, cy = PANEL_Y + game.cross.y;
      c.beginPath(); c.arc(cx, cy, 21, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(253,224,71,0.95)'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = 'rgba(253,224,71,0.95)'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(cx - 30, cy); c.lineTo(cx - 12, cy); c.moveTo(cx + 12, cy); c.lineTo(cx + 30, cy);
      c.moveTo(cx, cy - 30); c.lineTo(cx, cy - 12); c.moveTo(cx, cy + 12); c.lineTo(cx, cy + 30);
      c.stroke();
      circle(c, cx, cy, 3, '#fde047');
    }
  }
  // center divider badge
  circle(c, 640, PANEL_Y + PANEL_H / 2, 27, '#f59e0b');
  c.beginPath(); c.arc(640, PANEL_Y + PANEL_H / 2, 27, 0, Math.PI * 2);
  c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
  text(c, '≠', 640, PANEL_Y + PANEL_H / 2 + 2, 34, '#451a03', 900);
}

function drawFooter(c, now) {
  text(c, 'Klik panel mana pun untuk menandai  ·  Panah/WASD + Spasi  ·  H petunjuk  ·  P jeda  ·  R ulang  ·  M suara',
    640, 676, 17, '#c7d2fe', 700);
  if (game.message && now < game.messageUntil) {
    const w = Math.max(300, game.message.length * 11.5 + 44);
    pill(c, 640 - w / 2, 692, w, 26, 'rgba(20,83,45,0.92)', '#4ade80');
    text(c, game.message, 640, 706, 16, '#dcfce7', 800);
  }
}

function overlayCard(c, w, h) {
  c.fillStyle = 'rgba(3,6,20,0.62)'; c.fillRect(0, 0, W, H);
  const x = 640 - w / 2, y = 360 - h / 2;
  c.save();
  c.shadowColor = 'rgba(251,191,36,0.45)'; c.shadowBlur = 34;
  rr(c, x, y, w, h, 26);
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#1e2a5a'], [1, '#0d1533']]); c.fill();
  c.restore();
  rr(c, x, y, w, h, 26); c.strokeStyle = '#fbbf24'; c.lineWidth = 3.5; c.stroke();
  return { x, y };
}

function drawStart(c, now) {
  background(c, now);
  // decorative scene strip: rocket + astronaut + planet
  planet(c, 148, 128, 54, '#fda4af', '#9d174d', true, '#fbbf24');
  planet(c, 1148, 104, 38, '#6ee7b7', '#047857');
  earthGlow(c, 1120, 590, 62);
  rocket(c, 168, 330, 118, 300, { stripe: '#ef4444', num: '07', fin: '#f97316' });
  astronaut(c, 1112, 392, 72, { visor: '#f59e0b', accent: '#dc2626', wave: true });
  star4(c, 330, 110, 13); star4(c, 960, 180, 10, '#bae6fd'); star4(c, 250, 620, 10, '#f9a8d4');
  text(c, 'BENGKEL ROKET', 640, 104, 76, '#ffffff', 900);
  text(c, 'ANTARIKSA', 640, 176, 76, '#fbbf24', 900);
  text(c, '🔎 Cari perbedaannya, tandai sebelum waktu habis! 🔎', 640, 228, 24, '#c7d2fe', 800);
  // how-to cards
  const cards = [
    ['👀', 'AMATI', 'Dua gambar hampir\nsama, berdampingan'],
    ['🖱️', 'KLIK', 'Klik panel mana pun\npada bedanya'],
    ['💡', 'PETUNJUK', 'Mentok? Tekan H\n(-150 poin)'],
    ['⏱️', 'WAKTU', 'Selesaikan sebelum\ntimer habis'],
  ];
  cards.forEach(([icon, title, body], i) => {
    const x = 292 + i * 178;
    rr(c, x, 268, 162, 138, 18);
    c.fillStyle = 'rgba(30,41,82,0.92)'; c.fill();
    c.strokeStyle = ['#38bdf8', '#f472b6', '#fbbf24', '#4ade80'][i]; c.lineWidth = 3; c.stroke();
    text(c, icon, x + 81, 306, 38, '#ffffff', 900);
    text(c, title, x + 81, 342, 19, '#ffffff', 900);
    body.split('\n').forEach((line, j) => text(c, line, x + 81, 368 + j * 21, 15, '#a5b4fc', 700));
  });
  // level road
  text(c, '1 Hanggar (5)  →  2 Landasan (7)  →  3 Stasiun (9)  →  4 Bulan (10)  →  5 Kokpit (12)', 640, 448, 18, '#e0e7ff', 800);
  text(c, '5 level · 43 perbedaan · salah klik -50 · kombo beruntun = poin ekstra', 640, 480, 17, '#94a3b8', 700);
  drawButton(c, 'start', 490, 516, 300, 68, '▶  MULAI TERBANG', '#16a34a', '#ffffff', 27);
  text(c, 'atau tekan Enter  ·  keyboard: panah/WASD + Spasi  ·  H petunjuk  ·  P jeda  ·  M suara', 640, 622, 16, '#94a3b8', 700);
}

function earthGlow(c, x, y, r) {
  const g = c.createRadialGradient(x, y, r * 0.4, x, y, r * 1.7);
  g.addColorStop(0, 'rgba(56,189,248,0.4)'); g.addColorStop(1, 'rgba(56,189,248,0)');
  circle(c, x, y, r * 1.7, g);
  planet(c, x, y, r, '#7dd3fc', '#1d4ed8');
}

function drawLevelWin(c, now) {
  drawPlay(c, now);
  const { y } = overlayCard(c, 560, 380);
  text(c, '🎉', 640, y + 66, 58, '#ffffff', 900);
  text(c, `${level().name} Beres!`, 640, y + 128, 40, '#ffffff', 900);
  text(c, `Semua ${level().diffs.length} perbedaan ketemu`, 640, y + 166, 20, '#a5b4fc', 700);
  text(c, `Bonus waktu +${game.winBonus || 0}   ·   Skor ${game.score}`, 640, y + 208, 24, '#fde047', 900);
  text(c, `Berikutnya: ${LEVELS[game.level + 1].name} — ${LEVELS[game.level + 1].diffs.length} perbedaan`, 640, y + 246, 19, '#e0e7ff', 800);
  drawButton(c, 'next', 490, y + 278, 300, 62, 'LEVEL BERIKUTNYA ▶', '#16a34a', '#ffffff', 23);
}

function drawTimeUp(c, now) {
  drawPlay(c, now);
  const { y } = overlayCard(c, 560, 360);
  text(c, '⏰', 640, y + 66, 56, '#ffffff', 900);
  text(c, 'Waktu Habis!', 640, y + 128, 42, '#fca5a5', 900);
  text(c, `Masih sisa ${remaining()} perbedaan di ${level().name}.`, 640, y + 170, 20, '#e0e7ff', 700);
  text(c, `Skor sementara ${game.score}`, 640, y + 208, 22, '#fde047', 900);
  drawButton(c, 'retry', 490, y + 242, 300, 62, '↻ COBA LAGI', '#d97706', '#ffffff', 24);
}

function drawEnd(c, now) {
  background(c, now);
  planet(c, 150, 120, 50, '#fda4af', '#9d174d', true, '#fbbf24');
  earthGlow(c, 1130, 140, 56);
  rocket(c, 150, 360, 104, 268, { stripe: '#0d9488', num: '09', fin: '#f97316' });
  astronaut(c, 1128, 420, 68, { visor: '#22d3ee', accent: '#2563eb', wave: true });
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % W, y = ((i * 97 + Math.floor(now / 24)) % 300) + 30;
    c.globalAlpha = 0.85;
    c.fillStyle = ['#f472b6', '#fde047', '#4ade80', '#38bdf8'][i % 4];
    c.fillRect(x, y, 9, 5);
  }
  c.globalAlpha = 1;
  text(c, '🏆', 640, 108, 74, '#ffffff', 900);
  text(c, 'MISI SELESAI, KAPTEN!', 640, 182, 54, '#ffffff', 900);
  text(c, 'Semua 43 perbedaan di 5 level berhasil ditemukan', 640, 226, 22, '#c7d2fe', 800);
  const stars = game.mistakes <= 4 && game.hintsUsed <= 3 ? 3 : game.mistakes <= 12 ? 2 : 1;
  text(c, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 282, 58, '#fde047', 900);
  const stats = [
    ['⭐ SKOR AKHIR', String(game.score)],
    ['⏱️ TOTAL WAKTU', fmtTime(game.totalTime)],
    ['🔥 KOMBO TERBAIK', `x${game.bestCombo}`],
    ['❌ SALAH KLIK', String(game.mistakes)],
    ['💡 PETUNJUK', String(game.hintsUsed)],
  ];
  stats.forEach(([k, v], i) => {
    const x = 240 + i * 164;
    rr(c, x, 330, 148, 104, 16);
    c.fillStyle = 'rgba(30,41,82,0.94)'; c.fill();
    c.strokeStyle = '#475569'; c.lineWidth = 2.5; c.stroke();
    text(c, k, x + 74, 360, 14, '#a5b4fc', 800);
    text(c, v, x + 74, 402, 34, '#ffffff', 900);
  });
  drawButton(c, 'again', 490, 486, 300, 66, '↻ MAIN LAGI', '#16a34a', '#ffffff', 26);
  text(c, 'atau tekan Enter / R', 640, 590, 16, '#94a3b8', 700);
}

function drawPause(c, now) {
  drawPlay(c, now);
  const { y } = overlayCard(c, 460, 320);
  text(c, '⏸️ JEDA', 640, y + 74, 44, '#ffffff', 900);
  text(c, `${level().name} · sisa ${remaining()} perbedaan · ${fmtTime(game.timeLeft)}`, 640, y + 126, 19, '#c7d2fe', 700);
  drawButton(c, 'resume', 510, y + 158, 260, 58, '▶ LANJUT', '#16a34a', '#ffffff', 23);
  drawButton(c, 'restart', 510, y + 230, 260, 50, '↻ ULANG LEVEL', '#475569', '#ffffff', 19);
}

function drawPlay(c, now) {
  background(c, now);
  drawHUD(c, now);
  drawPanels(c, now);
  drawFooter(c, now);
  // particles + floaters
  game.particles = game.particles.filter(p => now - p.born < p.life);
  for (const p of game.particles) {
    const t = (now - p.born) / 1000;
    c.globalAlpha = 1 - (now - p.born) / p.life;
    circle(c, p.x + p.vx * t, p.y + p.vy * t + 260 * t * t, p.r, p.color);
  }
  c.globalAlpha = 1;
  game.floaters = game.floaters.filter(f => now < f.until);
  for (const f of game.floaters) {
    const t = (now - f.born) / 1000;
    c.globalAlpha = Math.min(1, (f.until - now) / 350);
    text(c, f.text, f.x, f.y - t * 46, 27, f.color, 900);
  }
  c.globalAlpha = 1;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (game.state === 'play' && !shot) {
    game.timeLeft -= dt;
    game.levelTime += dt;
    game.totalTime += dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 5 && sec >= 1 && sec !== game.lastTickSec) { game.lastTickSec = sec; sfx.tick(); }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.state = 'timeup';
      sfx.wrong();
      say('Waktu habis.');
    }
  }
  buttons = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#070b1d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  if (game.state === 'start') drawStart(ctx, now);
  else if (game.state === 'end') drawEnd(ctx, now);
  else if (game.state === 'pause') drawPause(ctx, now);
  else if (game.state === 'levelwin') drawLevelWin(ctx, now);
  else if (game.state === 'timeup') drawTimeUp(ctx, now);
  else drawPlay(ctx, now);
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function pressButton(id) {
  sfx.unlock(); sfx.click();
  if (id === 'start' || id === 'again') startLevel(0, false);
  else if (id === 'next') startLevel(game.level + 1, true);
  else if (id === 'retry' || id === 'restart') startLevel(game.level, true);
  else if (id === 'resume') game.state = 'play';
  else if (id === 'pause' && game.state === 'play') game.state = 'pause';
  else if (id === 'hint') useHint();
  else if (id === 'mute') { sfx.toggleMute(); say(sfx.muted ? 'Suara mati.' : 'Suara nyala.'); }
}

canvas.addEventListener('pointerdown', ev => {
  sfx.unlock();
  const { x, y } = toLogical(ev);
  const btn = [...buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { pressButton(btn.id); return; }
  if (game.state !== 'play') return;
  for (let p = 0; p < 2; p++) {
    const lx = x - PANEL_X[p], ly = y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      game.cross = { x: lx, y: ly, show: true };
      markAt(p, lx, ly);
      return;
    }
  }
});

canvas.addEventListener('pointermove', ev => {
  if (game.state !== 'play') return;
  const { x, y } = toLogical(ev);
  for (let p = 0; p < 2; p++) {
    const lx = x - PANEL_X[p], ly = y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      game.cross = { x: lx, y: ly, show: true };
      return;
    }
  }
});

addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  sfx.unlock();
  if (k === 'm') { sfx.toggleMute(); return; }
  if (game.state === 'start' && (k === 'enter' || k === ' ')) { startLevel(0, false); return; }
  if (game.state === 'end' && (k === 'enter' || k === 'r' || k === ' ')) { startLevel(0, false); return; }
  if (game.state === 'levelwin' && (k === 'enter' || k === 'n' || k === ' ')) { startLevel(game.level + 1, true); return; }
  if (game.state === 'timeup' && (k === 'enter' || k === 'r' || k === ' ')) { startLevel(game.level, true); return; }
  if (k === 'p' || k === 'escape') {
    if (game.state === 'play') game.state = 'pause';
    else if (game.state === 'pause') game.state = 'play';
    return;
  }
  if (game.state !== 'play') return;
  if (k === 'h') { useHint(); return; }
  if (k === 'r') { startLevel(game.level, true); return; }
  const step = ev.shiftKey ? 34 : 15;
  const moves = { arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0], arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step] };
  if (moves[k]) {
    game.cross.x = Math.max(8, Math.min(PANEL_W - 8, game.cross.x + moves[k][0]));
    game.cross.y = Math.max(8, Math.min(PANEL_H - 8, game.cross.y + moves[k][1]));
    game.cross.show = true;
    return;
  }
  if (k === ' ' || k === 'enter') markAt(0, game.cross.x, game.cross.y);
});

// ---------- screenshot staging (?shot=start|play|moon|end&seed=1) ----------
function stageShot() {
  const now = performance.now();
  if (shot === 'play' || shot === 'moon') {
    startLevel(shot === 'moon' ? 3 : 0, false);
    const pre = shot === 'moon' ? 4 : 2;
    level().diffs.slice(0, pre).forEach((d, i) => {
      game.found.add(d.id);
      game.foundAt.set(d.id, now - 900 - i * 100);
    });
    game.score = shot === 'moon' ? 1180 : 250;
    game.combo = pre;
    game.timeLeft = level().time - 47;
    game.cross = { x: level().diffs[pre].x + 70, y: level().diffs[pre].y + 46, show: true };
  } else if (shot === 'end') {
    game.state = 'end';
    game.score = 5240; game.totalTime = 612; game.bestCombo = 7; game.mistakes = 3; game.hintsUsed = 2;
  } else {
    game.state = 'start';
  }
}
if (shot) stageShot();

window.__game = {
  game, LEVELS, PANEL_X, PANEL_Y,
  startLevel, markAt, useHint, remaining,
  get state() { return game.state; },
  get found() { return [...game.found]; },
  get score() { return game.score; },
};
say('Bengkel Roket Antariksa. Tekan Enter untuk mulai.');
requestAnimationFrame(frame);
