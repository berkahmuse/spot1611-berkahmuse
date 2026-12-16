// Levels 3-5: space station, the Moon's surface, and the cockpit.
// draw(c, alt): alt is the set of difference ids changed in the right panel.
import { rr, circle, ellipse, grad, shadow, star4, starField, planet, earth, rocket, astronaut, flag, crate, tank, controlDesk, toolbox, text } from './draw-helpers.js';

export function drawStation(c, alt) {
  // curved module wall
  c.fillStyle = grad(c, 0, 0, 580, 540, [[0, '#e8eef6'], [0.5, '#c3d2e4'], [1, '#8fa8c4']]);
  c.fillRect(0, 0, 580, 540);
  c.strokeStyle = 'rgba(71,85,105,0.35)'; c.lineWidth = 3;
  for (const x of [96, 484]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + (x < 290 ? 26 : -26), 270, x, 540); c.stroke(); }
  c.beginPath(); c.moveTo(0, 84); c.quadraticCurveTo(290, 118, 580, 84); c.stroke();
  c.beginPath(); c.moveTo(0, 470); c.quadraticCurveTo(290, 438, 580, 470); c.stroke();
  // ceiling light strips
  for (const lx of [150, 290, 430]) {
    rr(c, lx - 52, 26, 104, 14, 7); c.fillStyle = '#fef9c3'; c.fill();
    const g = c.createRadialGradient(lx, 40, 4, lx, 40, 90);
    g.addColorStop(0, 'rgba(254,249,195,0.55)'); g.addColorStop(1, 'rgba(254,249,195,0)');
    circle(c, lx, 40, 90, g);
  }
  // floor grating
  c.fillStyle = '#64748b'; c.fillRect(0, 492, 580, 48);
  c.strokeStyle = 'rgba(15,23,42,0.5)'; c.lineWidth = 3;
  for (let x = 12; x < 580; x += 36) { c.beginPath(); c.moveTo(x, 496); c.lineTo(x - 10, 538); c.stroke(); }

  // giant round window with Earth
  circle(c, 290, 238, 138, '#0f172a');
  c.save(); c.beginPath(); c.arc(290, 238, 128, 0, Math.PI * 2); c.clip();
  c.fillStyle = grad(c, 162, 110, 418, 366, [[0, '#020617'], [1, '#172554']]); c.fillRect(162, 110, 256, 256);
  starField(c, 166, 114, 248, 248, 1234, 80);
  earth(c, 290, 300, 104);
  planet(c, 368, 168, 17, '#fda4af', '#9d174d', !alt.has('ring'), '#fbbf24');
  if (!alt.has('sparkle')) star4(c, 212, 164, 11);
  star4(c, 398, 250, 8, '#bae6fd');
  c.restore();
  c.beginPath(); c.arc(290, 238, 134, 0, Math.PI * 2);
  c.strokeStyle = '#f59e0b'; c.lineWidth = 11; c.stroke();
  c.beginPath(); c.arc(290, 238, 121, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(c, 290 + Math.cos(a) * 134, 238 + Math.sin(a) * 134, 4.5, '#92400e');
  }
  text(c, alt.has('label') ? 'STASIUN NUSA-8' : 'STASIUN NUSA-3', 290, 404, 19, '#1e3a5f', 900);

  // left console + right console
  controlDesk(c, 18, 330, 122, 96, { graph: alt.has('graph') ? [0.2, 0.55, 0.35, 0.7, 0.5, 0.85] : [0.7, 0.45, 0.6, 0.3, 0.42, 0.18] });
  controlDesk(c, 440, 330, 122, 96, { buttons: ['#ef4444', '#22c55e', '#f59e0b', '#38bdf8', alt.has('button') ? '#f472b6' : '#a78bfa'], bar: 0.45 });
  // wall screens
  rr(c, 24, 120, 92, 66, 8); c.fillStyle = '#0f172a'; c.fill();
  rr(c, 30, 126, 80, 54, 5); c.fillStyle = '#082f49'; c.fill();
  planet(c, 70, 153, 17, '#6ee7b7', '#047857', true, '#a7f3d0');
  rr(c, 464, 120, 92, 66, 8); c.fillStyle = '#0f172a'; c.fill();
  rr(c, 470, 126, 80, 54, 5); c.fillStyle = '#2e1065'; c.fill();
  c.strokeStyle = '#c4b5fd'; c.lineWidth = 3; c.beginPath();
  c.moveTo(478, 168); c.lineTo(496, 140); c.lineTo(512, 158); c.lineTo(530, 134); c.lineTo(544, 150); c.stroke();
  // pipes with valve wheel
  c.strokeStyle = '#94a3b8'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(30, 470); c.lineTo(30, 216); c.stroke();
  c.beginPath(); c.moveTo(550, 470); c.lineTo(550, 216); c.stroke();
  c.strokeStyle = '#cbd5e1'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(26, 470); c.lineTo(26, 216); c.moveTo(546, 470); c.lineTo(546, 216); c.stroke();
  const valve = alt.has('valve') ? '#2563eb' : '#dc2626';
  c.beginPath(); c.arc(52, 262, 19, 0, Math.PI * 2); c.strokeStyle = valve; c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    c.beginPath(); c.moveTo(52, 262); c.lineTo(52 + Math.cos(a) * 18, 262 + Math.sin(a) * 18);
    c.strokeStyle = valve; c.lineWidth = 5; c.stroke();
  }
  circle(c, 52, 262, 5, '#334155');

  // floating astronaut (tilted, zero-G)
  c.save(); c.translate(150, 262); c.rotate(-0.24); c.translate(-150, -262);
  astronaut(c, 150, 262, 54, { visor: '#f59e0b', accent: alt.has('accent') ? '#7c3aed' : '#dc2626', wave: true });
  c.restore();
  // floating robot helper
  shadow(c, 452, 292, 34, 8, 0.16);
  rr(c, 424, 216, 56, 50, 16);
  c.fillStyle = grad(c, 424, 216, 480, 266, [[0, '#f8fafc'], [1, '#94a3b8']]); c.fill();
  c.strokeStyle = '#64748b'; c.lineWidth = 2; c.stroke();
  circle(c, 442, 240, 8, alt.has('roboteye') ? '#f472b6' : '#22d3ee');
  circle(c, 462, 240, 8, alt.has('roboteye') ? '#f472b6' : '#22d3ee');
  circle(c, 444, 237, 2.6, '#ffffff'); circle(c, 464, 237, 2.6, '#ffffff');
  c.beginPath(); c.arc(452, 250, 9, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = '#334155'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = '#94a3b8'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(452, 216); c.lineTo(452, 196); c.stroke();
  circle(c, 452, 192, 6, '#ef4444');
  ellipse(c, 452, 276, 20, 8, '#38bdf8');
  // floating wrench + screwdriver
  if (!alt.has('wrench')) {
    c.save(); c.translate(392, 140); c.rotate(0.8);
    c.fillStyle = '#cbd5e1'; rr(c, -5, -30, 10, 42, 5); c.fill();
    c.beginPath(); c.arc(0, -36, 12, 0.6, Math.PI * 1.75); c.lineWidth = 8; c.strokeStyle = '#cbd5e1'; c.stroke();
    c.restore();
  }
  c.save(); c.translate(196, 128); c.rotate(-0.6);
  rr(c, -6, -8, 12, 30, 5); c.fillStyle = '#dc2626'; c.fill();
  rr(c, -3, -34, 6, 28, 3); c.fillStyle = '#cbd5e1'; c.fill();
  c.restore();
  // space plant in a pot
  shadow(c, 356, 486, 30);
  c.beginPath(); c.moveTo(334, 452); c.lineTo(378, 452); c.lineTo(370, 488); c.lineTo(342, 488); c.closePath();
  c.fillStyle = '#b45309'; c.fill();
  const leaf = alt.has('plant') ? '#f472b6' : '#22c55e';
  for (const [dx, dy, rot] of [[-20, -26, -0.7], [0, -38, 0], [20, -26, 0.7], [-10, -16, -0.35], [12, -14, 0.4]]) {
    ellipse(c, 356 + dx, 452 + dy, 9, 20, leaf, rot);
  }
  circle(c, 356, 420, 7, '#fbbf24');
  crate(c, 196, 446, 48, 42, '#0f766e', 'O2');
  toolbox(c, 492, 448, 54, 38, '#dc2626');
}

export function drawMoon(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#020617'], [0.6, '#0f172a'], [1, '#1e293b']]);
  c.fillRect(0, 0, 580, 540);
  starField(c, 0, 0, 580, 330, 777, 130);
  if (!alt.has('sparkle')) star4(c, 66, 92, 12);
  star4(c, 520, 196, 9, '#bae6fd'); star4(c, 300, 52, 8);
  earth(c, 478, 96, 46);
  planet(c, 150, 120, 15, '#fda4af', '#9d174d', true, '#fbbf24');
  // distant hills
  c.fillStyle = '#334155';
  c.beginPath(); c.moveTo(0, 356); c.quadraticCurveTo(120, 292, 250, 348); c.quadraticCurveTo(390, 292, 580, 352); c.lineTo(580, 400); c.lineTo(0, 400); c.closePath(); c.fill();
  c.fillStyle = '#475569';
  c.beginPath(); c.moveTo(0, 388); c.quadraticCurveTo(180, 332, 360, 382); c.quadraticCurveTo(480, 348, 580, 384); c.lineTo(580, 430); c.lineTo(0, 430); c.closePath(); c.fill();
  // surface
  c.fillStyle = grad(c, 0, 396, 0, 540, [[0, '#9aa7ba'], [1, '#5b6b82']]);
  c.fillRect(0, 396, 580, 144);
  c.fillStyle = 'rgba(255,255,255,0.14)';
  for (const [x, y, r] of [[60, 430, 5], [210, 512, 6], [420, 438, 4], [540, 512, 5], [320, 470, 4], [120, 486, 4]]) circle(c, x, y, r, 'rgba(255,255,255,0.2)');
  // craters
  const crater = (x, y, rx) => {
    ellipse(c, x, y, rx, rx * 0.32, '#64748b');
    ellipse(c, x, y - 2, rx * 0.78, rx * 0.24, '#475569');
    c.beginPath(); c.ellipse(x, y + 2, rx, rx * 0.32, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = 'rgba(226,232,240,0.75)'; c.lineWidth = 3; c.stroke();
  };
  crater(96, 470, 52); crater(486, 492, 62);
  if (!alt.has('crater')) crater(302, 502, 42);
  crater(548, 428, 30);

  // lander (left)
  shadow(c, 140, 442, 92);
  c.strokeStyle = '#cbd5e1'; c.lineWidth = 9; c.lineCap = 'round';
  for (const [lx, fx] of [[96, 58], [184, 222]]) {
    c.beginPath(); c.moveTo(lx, 392); c.lineTo(fx, 440); c.stroke();
    ellipse(c, fx, 444, 22, 7, '#f59e0b');
  }
  rr(c, 78, 300, 124, 100, 22);
  c.fillStyle = grad(c, 78, 300, 202, 400, [[0, '#fde68a'], [0.5, '#f59e0b'], [1, '#b45309']]); c.fill();
  c.strokeStyle = '#92400e'; c.lineWidth = 3; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(88, 308, 16, 84);
  circle(c, 116, 340, 19, '#334155');
  circle(c, 116, 340, 14, alt.has('landerwin') ? '#fde68a' : '#38bdf8');
  circle(c, 164, 340, 19, '#334155');
  circle(c, 164, 340, 14, '#38bdf8');
  ellipse(c, 110, 334, 6, 3.5, 'rgba(255,255,255,0.95)', -0.6);
  text(c, 'NUSA-1', 140, 380, 17, '#451a03', 900);
  // dish antenna on lander
  c.strokeStyle = '#e2e8f0'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(176, 302); c.lineTo(206, 262); c.stroke();
  c.save(); c.translate(216, 254); c.rotate(-0.7);
  c.beginPath(); c.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2);
  c.fillStyle = '#e2e8f0'; c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke();
  c.restore();
  circle(c, 206, 262, 5, alt.has('dishlight') ? '#22c55e' : '#ef4444');
  // ladder
  c.strokeStyle = '#e2e8f0'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(128, 400); c.lineTo(128, 444); c.moveTo(152, 400); c.lineTo(152, 444); c.stroke();
  for (let y = 410; y <= 440; y += 10) { c.beginPath(); c.moveTo(128, y); c.lineTo(152, y); c.stroke(); }

  // astronaut planting the flag (center)
  astronaut(c, 316, 404, 62, { visor: alt.has('visor') ? '#a78bfa' : '#f59e0b', accent: '#dc2626', wave: true });
  flag(c, 388, 470, 150, alt.has('flag') ? '#0d9488' : '#dc2626', alt.has('emblem') ? 'moon' : 'star');
  ellipse(c, 388, 472, 24, 7, '#64748b');
  // footprints
  c.fillStyle = 'rgba(51,65,85,0.65)';
  for (let i = 0; i < 6; i++) ellipse(c, 222 + i * 15, 484 + (i % 2) * 10, 8, 4.5, 'rgba(51,65,85,0.65)', 0.3);
  if (alt.has('prints')) for (let i = 0; i < 3; i++) ellipse(c, 420 + i * 18, 512 + (i % 2) * 10, 8, 4.5, 'rgba(51,65,85,0.65)', -0.3);

  // rover (right)
  shadow(c, 492, 472, 76);
  rr(c, 434, 408, 116, 40, 10);
  c.fillStyle = grad(c, 434, 408, 434, 448, [[0, '#f8fafc'], [1, '#94a3b8']]); c.fill();
  c.strokeStyle = '#64748b'; c.lineWidth = 2; c.stroke();
  rr(c, 448, 384, 52, 28, 7); c.fillStyle = '#1e3a8a'; c.fill();
  c.strokeStyle = 'rgba(147,197,253,0.8)'; c.lineWidth = 2;
  for (let x = 456; x < 498; x += 10) { c.beginPath(); c.moveTo(x, 386); c.lineTo(x, 410); c.stroke(); }
  // camera mast
  c.strokeStyle = '#cbd5e1'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(528, 408); c.lineTo(528, 362); c.stroke();
  rr(c, 508, 340, 42, 24, 6); c.fillStyle = '#334155'; c.fill();
  circle(c, 520, 352, 6, '#38bdf8'); circle(c, 538, 352, 6, alt.has('rovereye') ? '#f472b6' : '#38bdf8');
  const wheel = alt.has('wheel') ? '#b45309' : '#1e293b';
  for (const wx of [452, 492, 532]) {
    circle(c, wx, 458, 17, wheel); circle(c, wx, 458, 7, '#cbd5e1');
    c.strokeStyle = '#94a3b8'; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(wx - Math.cos(a) * 14, 458 - Math.sin(a) * 14); c.lineTo(wx + Math.cos(a) * 14, 458 + Math.sin(a) * 14); c.stroke(); }
  }
  circle(c, 446, 424, 6, '#fde68a'); // headlamp
  // rocks
  const rock = (x, y, s) => {
    c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * 0.4, y - s * 0.75); c.lineTo(x + s * 0.35, y - s * 0.9); c.lineTo(x + s, y); c.closePath();
    c.fillStyle = grad(c, x - s, y - s, x + s, y, [[0, '#cbd5e1'], [1, '#64748b']]); c.fill();
  };
  rock(52, 512, 30); rock(556, 528, 24);
  if (!alt.has('rock')) rock(238, 442, 20);
  crate(c, 24, 408, 44, 38, '#0f766e', 'O2');
}

export function drawCockpit(c, alt) {
  // space through the windshield
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#020617'], [0.55, '#172554'], [1, '#1e3a8a']]);
  c.fillRect(0, 0, 580, 540);
  starField(c, 0, 0, 580, 330, 2024, 120);
  planet(c, 452, 118, 52, '#fda4af', '#9d174d', !alt.has('ring'), '#fbbf24');
  planet(c, 96, 84, 22, '#6ee7b7', '#047857');
  earth(c, 168, 196, 30);
  if (!alt.has('sparkle')) star4(c, 392, 52, 12);
  star4(c, 540, 226, 9, '#bae6fd'); star4(c, 52, 240, 8);
  // distant rocket flying by
  c.save(); c.translate(330, 168); c.rotate(0.9); c.scale(0.32, 0.32); c.translate(-330, -168);
  rocket(c, 330, 60, 90, 240, { stripe: '#2563eb', num: '3', fin: '#f97316' });
  c.restore();
  // windshield frame
  c.strokeStyle = '#1e293b'; c.lineWidth = 26;
  rr(c, 13, 13, 554, 514, 42); c.stroke();
  c.strokeStyle = '#475569'; c.lineWidth = 5; rr(c, 28, 28, 524, 484, 34); c.stroke();
  c.strokeStyle = '#1e293b'; c.lineWidth = 16;
  c.beginPath(); c.moveTo(290, 20); c.lineTo(290, 300); c.stroke();
  for (const [x, y] of [[52, 52], [528, 52], [52, 488], [528, 488], [290, 34]]) circle(c, x, y, 6, '#94a3b8');
  // glass reflection
  c.fillStyle = 'rgba(186,230,253,0.08)';
  c.beginPath(); c.moveTo(70, 300); c.lineTo(240, 40); c.lineTo(330, 40); c.lineTo(160, 300); c.closePath(); c.fill();

  // hanging lucky charm from the mirror
  c.strokeStyle = '#fbbf24'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(290, 36); c.lineTo(290, 92); c.stroke();
  rr(c, 252, 30, 76, 26, 8); c.fillStyle = '#0f172a'; c.fill();
  c.strokeStyle = '#64748b'; c.lineWidth = 2; c.stroke();
  if (alt.has('charm')) { circle(c, 290, 108, 15, '#fbbf24'); circle(c, 296, 103, 13, '#172554'); }
  else star4(c, 290, 108, 17, '#fde047');

  // dashboard
  c.beginPath();
  c.moveTo(24, 540); c.lineTo(24, 392); c.quadraticCurveTo(290, 330, 556, 392); c.lineTo(556, 540); c.closePath();
  c.fillStyle = grad(c, 0, 340, 0, 540, [[0, '#334155'], [0.25, '#1e293b'], [1, '#0b1120']]); c.fill();
  c.strokeStyle = '#f59e0b'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(24, 392); c.quadraticCurveTo(290, 330, 556, 392); c.stroke();

  // left screen: radar
  rr(c, 44, 396, 140, 104, 12); c.fillStyle = '#020617'; c.fill();
  c.strokeStyle = '#155e75'; c.lineWidth = 3; c.stroke();
  for (const r of [16, 30, 44]) { c.beginPath(); c.arc(114, 448, r, 0, Math.PI * 2); c.strokeStyle = 'rgba(45,212,191,0.55)'; c.lineWidth = 2; c.stroke(); }
  c.beginPath(); c.moveTo(114, 448); c.lineTo(114 + 42, 448 - 26); c.strokeStyle = '#2dd4bf'; c.lineWidth = 3; c.stroke();
  circle(c, 88, 428, 5, '#4ade80'); circle(c, 138, 466, 5, '#fbbf24');
  if (!alt.has('blip')) circle(c, 128, 420, 5, '#f472b6');
  text(c, 'RADAR', 114, 490, 13, '#5eead4', 800);

  // center screen: orbit graph
  rr(c, 204, 384, 172, 116, 12); c.fillStyle = '#020617'; c.fill();
  c.strokeStyle = '#1d4ed8'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = 'rgba(147,197,253,0.3)'; c.lineWidth = 1.5;
  for (let x = 224; x < 376; x += 24) { c.beginPath(); c.moveTo(x, 392); c.lineTo(x, 492); c.stroke(); }
  for (let y = 404; y < 492; y += 22) { c.beginPath(); c.moveTo(212, y); c.lineTo(368, y); c.stroke(); }
  c.beginPath();
  const pts = alt.has('graph') ? [0.75, 0.4, 0.62, 0.25, 0.5, 0.15] : [0.25, 0.55, 0.38, 0.7, 0.5, 0.82];
  pts.forEach((p, i) => { const px = 222 + i * 27, py = 398 + p * 76; if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); });
  c.strokeStyle = '#38bdf8'; c.lineWidth = 4; c.stroke();
  pts.forEach((p, i) => circle(c, 222 + i * 27, 398 + p * 76, 4.5, '#fde68a'));
  text(c, alt.has('label') ? 'ORBIT 09' : 'ORBIT 07', 290, 490, 14, '#93c5fd', 800);

  // right gauges
  const gauge = (x, y, r, frac, label, color) => {
    circle(c, x, y, r, '#f8fafc');
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = '#334155'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7));
      c.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2));
      c.strokeStyle = i >= 5 ? '#dc2626' : '#475569'; c.lineWidth = 2.5; c.stroke();
    }
    const a = Math.PI * 0.75 + frac * Math.PI * 1.5;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    c.strokeStyle = color; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
    circle(c, x, y, 4.5, '#1e293b');
    text(c, label, x, y + r * 0.52, 11, '#475569', 800);
  };
  gauge(442, 432, 38, alt.has('gauge') ? 0.88 : 0.55, 'BAHAN', '#dc2626');
  gauge(522, 432, 38, 0.7, 'OKSI', '#2563eb');

  // button bank
  const cols = ['#ef4444', '#22c55e', '#f59e0b', '#38bdf8', '#a78bfa', '#f472b6'];
  cols.forEach((col, i) => {
    const shown = i === 3 && alt.has('button') ? '#fde047' : col;
    circle(c, 424 + i * 24, 496, 9, shown);
    circle(c, 421 + i * 24, 493, 3, 'rgba(255,255,255,0.85)');
  });
  // clock
  circle(c, 516, 330, 27, '#f8fafc');
  c.beginPath(); c.arc(516, 330, 27, 0, Math.PI * 2); c.strokeStyle = '#334155'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; circle(c, 516 + Math.cos(a) * 21, 330 + Math.sin(a) * 21, 1.8, '#475569'); }
  const hourA = (alt.has('clock') ? 9.2 : 4.2) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = 0.32 * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#1e293b'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(516, 330); c.lineTo(516 + Math.cos(hourA) * 13, 330 + Math.sin(hourA) * 13); c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(516, 330); c.lineTo(516 + Math.cos(minA) * 19, 330 + Math.sin(minA) * 19); c.stroke();
  circle(c, 516, 330, 3.5, '#dc2626');

  // pilot astronaut peeking over the dash (left) + seat stripe
  astronaut(c, 104, 330, 56, { visor: '#f59e0b', accent: '#dc2626', wave: false });
  rr(c, 44, 352, 120, 26, 12); c.fillStyle = alt.has('seat') ? '#7c3aed' : '#b91c1c'; c.fill();
  text(c, 'KAPTEN', 104, 365, 14, '#ffffff', 900);

  // joystick (center bottom)
  c.strokeStyle = '#94a3b8'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(290, 540); c.quadraticCurveTo(296, 514, 306, 500); c.stroke();
  circle(c, 308, 494, 15, alt.has('stick') ? '#22c55e' : '#dc2626');
  circle(c, 303, 489, 4.5, 'rgba(255,255,255,0.9)');
  // sticky note + mug
  c.save(); c.translate(402, 348); c.rotate(-0.12);
  rr(c, -26, -26, 52, 52, 4); c.fillStyle = alt.has('note') ? '#f9a8d4' : '#fde047'; c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2.5;
  for (const yy of [-12, 0, 12]) { c.beginPath(); c.moveTo(-17, yy); c.lineTo(15, yy); c.stroke(); }
  c.restore();
  if (!alt.has('mug')) {
    shadow(c, 196, 386, 24, 6, 0.3);
    rr(c, 178, 348, 36, 36, 7); c.fillStyle = '#0ea5e9'; c.fill();
    c.beginPath(); c.arc(220, 366, 11, -Math.PI / 2, Math.PI / 2);
    c.strokeStyle = '#0ea5e9'; c.lineWidth = 6; c.stroke();
    ellipse(c, 196, 350, 17, 5, '#78350f');
    star4(c, 196, 368, 8, '#ffffff');
  }
}
