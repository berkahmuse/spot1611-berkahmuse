// Levels 1-2: the rocket hangar and the launch pad at dawn.
// draw(c, alt): alt is the set of difference ids changed in the right panel.
import { rr, circle, ellipse, grad, shadow, star4, starField, planet, rocket, astronaut, flag, crate, tank, hangingLamp, cloud, bird, controlDesk, toolbox, text } from './draw-helpers.js';

export function drawHangar(c, alt) {
  // wall
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#164e63'], [0.55, '#155e75'], [1, '#0c3547']]);
  c.fillRect(0, 0, 580, 540);
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 2;
  for (let x = 58; x < 580; x += 58) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 452); c.stroke(); }
  for (let y = 64; y < 452; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(580, y); c.stroke(); }
  // rivets on wall seams
  c.fillStyle = 'rgba(186,230,253,0.35)';
  for (let x = 58; x < 580; x += 58) for (let y = 32; y < 452; y += 64) circle(c, x, y, 2, 'rgba(186,230,253,0.35)');
  // floor
  c.fillStyle = grad(c, 0, 448, 0, 540, [[0, '#334155'], [1, '#0f172a']]);
  c.fillRect(0, 448, 580, 92);
  c.strokeStyle = 'rgba(251,191,36,0.55)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(0, 452); c.lineTo(580, 452); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.1)'; c.lineWidth = 2;
  for (let i = -4; i < 12; i++) { c.beginPath(); c.moveTo(i * 72, 540); c.lineTo(i * 72 + 46, 452); c.stroke(); }
  ellipse(c, 300, 468, 150, 20, 'rgba(251,191,36,0.14)');
  c.beginPath(); c.ellipse(300, 468, 150, 20, 0, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(251,191,36,0.6)'; c.lineWidth = 3; c.setLineDash([12, 8]); c.stroke(); c.setLineDash([]);

  // big arched window with space view (left)
  c.save();
  rr(c, 28, 36, 158, 196, 70); c.clip();
  c.fillStyle = grad(c, 0, 36, 0, 232, [[0, '#020617'], [1, '#1e3a8a']]); c.fillRect(28, 36, 158, 196);
  starField(c, 30, 38, 154, 192, 42, 55);
  planet(c, 104, 112, 34, '#fda4af', '#9d174d', !alt.has('ring'), '#fbbf24');
  planet(c, 52, 196, 13, '#a5f3fc', '#0369a1');
  star4(c, 158, 62, 9); star4(c, 44, 66, 7, '#bae6fd');
  c.restore();
  rr(c, 28, 36, 158, 196, 70); c.strokeStyle = '#f59e0b'; c.lineWidth = 7; c.stroke();
  c.strokeStyle = 'rgba(245,158,11,0.65)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(107, 38); c.lineTo(107, 230); c.moveTo(30, 140); c.lineTo(184, 140); c.stroke();

  // poster (right wall)
  rr(c, 452, 128, 104, 132, 8); c.fillStyle = '#fef3c7'; c.fill();
  c.strokeStyle = '#b45309'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#1e3a8a'; c.fillRect(460, 136, 88, 66);
  starField(c, 462, 138, 84, 62, 7, 22);
  planet(c, 504, 169, 20, '#fde68a', '#d97706', true, '#fda4af');
  text(c, 'TERBANG!', 504, 222, 19, '#9a3412', 900);
  text(c, 'ke bintang', 504, 242, 13, '#78716c', 700);

  // banner across the top
  rr(c, 212, 22, 176, 40, 10);
  c.fillStyle = grad(c, 212, 22, 388, 22, [[0, '#b91c1c'], [0.5, '#ef4444'], [1, '#991b1b']]); c.fill();
  c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.stroke();
  text(c, 'BENGKEL ROKET', 300, 43, 20, '#ffffff', 900);

  hangingLamp(c, 222, 78); hangingLamp(c, 404, 78);

  // scaffolding beside rocket
  c.strokeStyle = '#94a3b8'; c.lineWidth = 5; c.lineCap = 'round';
  for (const sx of [196, 404]) {
    c.beginPath(); c.moveTo(sx, 448); c.lineTo(sx, 150); c.stroke();
    for (let y = 190; y <= 430; y += 60) { c.beginPath(); c.moveTo(sx - 22, y); c.lineTo(sx + 22, y); c.stroke(); }
    c.beginPath(); c.moveTo(sx - 22, 448); c.lineTo(sx + 22, 190); c.stroke();
  }
  rr(c, 172, 262, 52, 10, 4); c.fillStyle = '#d97706'; c.fill();
  rr(c, 378, 322, 52, 10, 4); c.fillStyle = '#d97706'; c.fill();
  toolbox(c, 382, 288, 46, 34, '#2563eb');

  // the rocket
  rocket(c, 300, 84, 124, 348, {
    stripe: alt.has('stripe') ? '#0d9488' : '#ef4444',
    num: alt.has('number') ? '09' : '07',
    fin: '#f97316',
  });

  // flag on a stand (right)
  shadow(c, 508, 452, 34);
  flag(c, 492, 450, 168, alt.has('flag') ? '#2563eb' : '#dc2626', 'star');
  ellipse(c, 492, 452, 26, 7, '#475569');

  // astronaut with a wrench (left)
  astronaut(c, 138, 362, 64, { visor: alt.has('visor') ? '#22d3ee' : '#f59e0b', accent: '#dc2626' });
  // tanks + crates + desk
  tank(c, 26, 330, 44, 112, '#38bdf8', 0.72);
  tank(c, 74, 356, 36, 86, '#fb923c', 0.45);
  crate(c, 196, 398, 56, 50, '#b45309', 'O2');
  crate(c, 352, 404, 50, 44, '#0f766e', 'H2');
  controlDesk(c, 428, 356, 128, 92, {});
  toolbox(c, 214, 452, 58, 40, '#dc2626');
  // floor cable
  c.strokeStyle = '#f59e0b'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(430, 470); c.bezierCurveTo(380, 505, 250, 492, 196, 512); c.stroke();
  c.strokeStyle = '#0ea5e9';
  c.beginPath(); c.moveTo(84, 486); c.bezierCurveTo(150, 516, 260, 508, 330, 524); c.stroke();
}

export function drawLaunchPad(c, alt) {
  // dawn sky
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#312e81'], [0.38, '#9d4edd'], [0.62, '#f472b6'], [0.78, '#fb923c'], [1, '#fde68a']]);
  c.fillRect(0, 0, 580, 540);
  starField(c, 0, 0, 580, 170, 99, 45, 0.8);
  // sun low on the horizon
  const sg = c.createRadialGradient(472, 330, 8, 472, 330, 120);
  sg.addColorStop(0, 'rgba(254,240,138,0.95)'); sg.addColorStop(0.35, 'rgba(251,191,36,0.55)'); sg.addColorStop(1, 'rgba(251,191,36,0)');
  circle(c, 472, 330, 120, sg);
  circle(c, 472, 330, 42, grad(c, 430, 288, 514, 372, [[0, '#fef9c3'], [1, '#f59e0b']]));
  // clouds
  if (!alt.has('cloud')) cloud(c, 128, 92, 52, 'rgba(255,237,213,0.92)');
  cloud(c, 356, 66, 42, 'rgba(251,207,232,0.9)');
  cloud(c, 510, 150, 46, 'rgba(255,237,213,0.85)');
  cloud(c, 66, 196, 36, 'rgba(251,207,232,0.75)');
  // birds
  bird(c, 238, 96, 17); bird(c, 282, 122, 13); bird(c, 206, 134, 11);
  if (alt.has('bird')) bird(c, 430, 84, 15, '#312e81');
  // mountains
  c.fillStyle = '#4c1d95';
  c.beginPath(); c.moveTo(0, 392); c.lineTo(90, 300); c.lineTo(170, 368); c.lineTo(252, 316); c.lineTo(340, 392); c.closePath(); c.fill();
  c.fillStyle = '#5b21b6';
  c.beginPath(); c.moveTo(330, 392); c.lineTo(440, 306); c.lineTo(580, 392); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  c.beginPath(); c.moveTo(90, 300); c.lineTo(108, 322); c.lineTo(90, 330); c.lineTo(74, 320); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(440, 306); c.lineTo(456, 326); c.lineTo(440, 334); c.lineTo(426, 324); c.closePath(); c.fill();
  // ground
  c.fillStyle = grad(c, 0, 390, 0, 540, [[0, '#166534'], [1, '#052e16']]);
  c.fillRect(0, 390, 580, 150);
  c.fillStyle = '#78716c'; c.fillRect(150, 428, 300, 112); // concrete pad
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2;
  for (let x = 200; x < 450; x += 50) { c.beginPath(); c.moveTo(x, 428); c.lineTo(x, 540); c.stroke(); }
  ellipse(c, 300, 486, 128, 30, 'rgba(251,191,36,0.16)');
  c.beginPath(); c.ellipse(300, 486, 128, 30, 0, 0, Math.PI * 2);
  c.strokeStyle = '#fbbf24'; c.lineWidth = 4; c.setLineDash([14, 9]); c.stroke(); c.setLineDash([]);
  // grass tufts
  c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.lineCap = 'round';
  for (const gx of [30, 70, 112, 478, 520, 556, 44, 500]) {
    c.beginPath(); c.moveTo(gx, 520); c.lineTo(gx - 6, 502); c.moveTo(gx + 6, 520); c.lineTo(gx + 8, 500); c.moveTo(gx + 12, 520); c.lineTo(gx + 20, 504); c.stroke();
  }

  // service tower (left of rocket)
  c.strokeStyle = '#334155'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(196, 440); c.lineTo(196, 120); c.moveTo(238, 440); c.lineTo(238, 120); c.stroke();
  c.lineWidth = 4;
  for (let y = 150; y < 440; y += 48) {
    c.beginPath(); c.moveTo(196, y); c.lineTo(238, y); c.stroke();
    c.beginPath(); c.moveTo(196, y); c.lineTo(238, y + 48); c.stroke();
  }
  rr(c, 188, 104, 58, 22, 6); c.fillStyle = '#b91c1c'; c.fill();
  circle(c, 217, 92, 9, alt.has('towerlight') ? '#22c55e' : '#ef4444');
  const tg = c.createRadialGradient(217, 92, 2, 217, 92, 34);
  tg.addColorStop(0, alt.has('towerlight') ? 'rgba(34,197,94,0.7)' : 'rgba(239,68,68,0.7)');
  tg.addColorStop(1, 'rgba(0,0,0,0)'); circle(c, 217, 92, 34, tg);
  // walkway arm to rocket
  rr(c, 238, 196, 44, 12, 5); c.fillStyle = '#475569'; c.fill();
  rr(c, 238, 300, 44, 12, 5); c.fillStyle = '#475569'; c.fill();

  // rocket on the pad
  rocket(c, 332, 66, 116, 356, { stripe: '#2563eb', num: '12', fin: alt.has('fin') ? '#0d9488' : '#f97316' });
  // steam puffs at the base
  cloud(c, 262, 446, 34, 'rgba(241,245,249,0.9)');
  cloud(c, 402, 450, 38, 'rgba(241,245,249,0.9)');
  cloud(c, 332, 464, 30, 'rgba(226,232,240,0.85)');

  // fuel truck (right)
  shadow(c, 498, 492, 66);
  rr(c, 446, 442, 76, 38, 16);
  c.fillStyle = grad(c, 446, 442, 446, 480, [[0, '#f8fafc'], [1, '#94a3b8']]); c.fill();
  c.strokeStyle = '#64748b'; c.lineWidth = 2; c.stroke();
  text(c, 'BBM', 484, 461, 16, '#b91c1c', 900);
  rr(c, 520, 450, 38, 32, 7); c.fillStyle = '#dc2626'; c.fill();
  rr(c, 527, 455, 24, 15, 4); c.fillStyle = '#bae6fd'; c.fill();
  circle(c, 466, 486, 13, '#1e293b'); circle(c, 466, 486, 6, '#cbd5e1');
  circle(c, 536, 486, 13, '#1e293b'); circle(c, 536, 486, 6, '#cbd5e1');
  // hose from truck to rocket
  c.strokeStyle = '#f59e0b'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(448, 466); c.bezierCurveTo(410, 496, 380, 470, 362, 448); c.stroke();

  // astronaut waving (left foreground)
  astronaut(c, 104, 428, 58, { visor: '#f59e0b', accent: '#2563eb', wave: !alt.has('wave') });
  // flag + cones + crates
  flag(c, 492, 428, 118, '#dc2626', alt.has('emblem') ? 'moon' : 'star');
  for (const cx of [168, 452]) {
    if (cx === 452 && alt.has('cone')) continue;
    shadow(c, cx, 524, 20);
    c.beginPath(); c.moveTo(cx, 486); c.lineTo(cx + 16, 522); c.lineTo(cx - 16, 522); c.closePath();
    c.fillStyle = '#f97316'; c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(cx - 9, 504, 18, 7);
  }
  crate(c, 24, 462, 50, 44, '#0f766e', 'O2');
  tank(c, 540, 330, 34, 84, '#38bdf8', 0.8);
}
