// Shared drawing helpers for every scene: shapes, shading and reusable props.
// All art is code-drawn on canvas; there are no image assets.

export function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

export function shadow(c, x, y, rx, ry = rx * 0.22, alpha = 0.28) {
  ellipse(c, x, y, rx, ry, `rgba(4,8,24,${alpha})`);
}

export function star4(c, x, y, r, fill = '#ffe9a3') {
  c.beginPath();
  c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fillStyle = fill; c.fill();
}

// Deterministic pseudo-random from a seed, so both panels share the same stars.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function starField(c, x, y, w, h, seed, count = 70, alpha = 1) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const sx = x + r() * w, sy = y + r() * h, sr = 0.7 + r() * 1.7;
    c.globalAlpha = alpha * (0.35 + r() * 0.65);
    circle(c, sx, sy, sr, r() > 0.82 ? '#ffe9a3' : '#dbeafe');
  }
  c.globalAlpha = 1;
}

export function planet(c, x, y, r, c1, c2, ring = false, ringColor = '#fbbf24') {
  if (ring) {
    c.save(); c.translate(x, y); c.rotate(-0.32);
    c.beginPath(); c.ellipse(0, 0, r * 1.75, r * 0.42, 0, Math.PI, Math.PI * 2);
    c.strokeStyle = ringColor; c.lineWidth = r * 0.3; c.globalAlpha = 0.75; c.stroke();
    c.restore(); c.globalAlpha = 1;
  }
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.15, x, y, r * 1.15);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  circle(c, x, y, r, g);
  c.save();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
  c.globalAlpha = 0.18; c.fillStyle = '#ffffff';
  ellipse(c, x - r * 0.25, y - r * 0.35, r * 0.75, r * 0.22, '#ffffff', -0.25);
  ellipse(c, x + r * 0.3, y + r * 0.3, r * 0.8, r * 0.2, '#000000', -0.25);
  c.globalAlpha = 1; c.restore();
  if (ring) {
    c.save(); c.translate(x, y); c.rotate(-0.32);
    c.beginPath(); c.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0, Math.PI);
    c.strokeStyle = ringColor; c.lineWidth = r * 0.3; c.globalAlpha = 0.95; c.stroke();
    c.restore(); c.globalAlpha = 1;
  }
}

export function earth(c, x, y, r) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r * 1.2);
  g.addColorStop(0, '#7dd3fc'); g.addColorStop(0.6, '#2563eb'); g.addColorStop(1, '#172554');
  circle(c, x, y, r, g);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#34d399';
  ellipse(c, x - r * 0.35, y - r * 0.25, r * 0.42, r * 0.26, '#34d399', 0.5);
  ellipse(c, x + r * 0.3, y + r * 0.15, r * 0.5, r * 0.3, '#22c55e', -0.4);
  ellipse(c, x - r * 0.1, y + r * 0.55, r * 0.34, r * 0.18, '#4ade80', 0.2);
  c.globalAlpha = 0.75; c.fillStyle = '#ffffff';
  ellipse(c, x + r * 0.1, y - r * 0.5, r * 0.55, r * 0.13, '#ffffff', -0.15);
  ellipse(c, x - r * 0.45, y + r * 0.25, r * 0.4, r * 0.1, '#ffffff', 0.1);
  c.globalAlpha = 1; c.restore();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(125,211,252,0.8)'; c.lineWidth = 2; c.stroke();
}

export function rocket(c, x, y, w, h, opt = {}) {
  const stripe = opt.stripe || '#ef4444';
  const fin = opt.fin || '#f97316';
  const num = opt.num || '07';
  const win = opt.win || '#38bdf8';
  shadow(c, x, y + h + 8, w * 0.85);
  // fins
  c.fillStyle = fin;
  c.beginPath(); c.moveTo(x - w * 0.42, y + h * 0.62);
  c.quadraticCurveTo(x - w * 1.05, y + h * 0.98, x - w * 0.95, y + h);
  c.lineTo(x - w * 0.4, y + h); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + w * 0.42, y + h * 0.62);
  c.quadraticCurveTo(x + w * 1.05, y + h * 0.98, x + w * 0.95, y + h);
  c.lineTo(x + w * 0.4, y + h); c.closePath(); c.fill();
  // body
  const g = grad(c, x - w / 2, y, x + w / 2, y, [[0, '#94a3b8'], [0.28, '#f8fafc'], [0.62, '#e2e8f0'], [1, '#7c8aa0']]);
  c.beginPath();
  c.moveTo(x, y);
  c.bezierCurveTo(x + w * 0.52, y + h * 0.16, x + w * 0.5, y + h * 0.45, x + w * 0.5, y + h);
  c.lineTo(x - w * 0.5, y + h);
  c.bezierCurveTo(x - w * 0.5, y + h * 0.45, x - w * 0.52, y + h * 0.16, x, y);
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.fillStyle = stripe; c.fillRect(x - w / 2, y + h * 0.3, w, h * 0.1);
  c.fillStyle = 'rgba(15,23,42,0.16)'; c.fillRect(x + w * 0.3, y, w * 0.2, h);
  c.fillStyle = 'rgba(255,255,255,0.65)'; c.fillRect(x - w * 0.34, y + h * 0.08, w * 0.11, h * 0.85);
  // rivets
  c.fillStyle = 'rgba(71,85,105,0.8)';
  for (let i = 0; i < 5; i++) { circle(c, x - w * 0.42, y + h * (0.48 + i * 0.11), 2.2, 'rgba(71,85,105,0.8)'); circle(c, x + w * 0.42, y + h * (0.48 + i * 0.11), 2.2, 'rgba(71,85,105,0.8)'); }
  c.restore();
  // nose tip
  circle(c, x, y + 4, w * 0.07, stripe);
  // window
  circle(c, x, y + h * 0.2, w * 0.21, '#334155');
  const wg = c.createRadialGradient(x - w * 0.07, y + h * 0.2 - w * 0.07, 2, x, y + h * 0.2, w * 0.19);
  wg.addColorStop(0, '#e0f2fe'); wg.addColorStop(0.45, win); wg.addColorStop(1, '#0c4a6e');
  circle(c, x, y + h * 0.2, w * 0.165, wg);
  ellipse(c, x - w * 0.06, y + h * 0.2 - w * 0.07, w * 0.07, w * 0.035, 'rgba(255,255,255,0.9)', -0.6);
  // number + label
  c.fillStyle = '#1e3a5f'; c.font = `900 ${Math.round(w * 0.34)}px system-ui, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(num, x, y + h * 0.58);
  c.font = `700 ${Math.round(w * 0.13)}px system-ui, sans-serif`;
  c.fillStyle = '#64748b'; c.fillText('N U S A', x, y + h * 0.7);
  // engine bell
  c.fillStyle = '#475569';
  c.beginPath(); c.moveTo(x - w * 0.22, y + h); c.lineTo(x + w * 0.22, y + h);
  c.lineTo(x + w * 0.32, y + h * 1.07); c.lineTo(x - w * 0.32, y + h * 1.07); c.closePath(); c.fill();
  c.fillStyle = '#1e293b'; ellipse(c, x, y + h * 1.07, w * 0.32, w * 0.07, '#1e293b');
}

export function astronaut(c, x, y, s, opt = {}) {
  const visor = opt.visor || '#f59e0b';
  const accent = opt.accent || '#ef4444';
  const wave = opt.wave || false;
  shadow(c, x, y + s * 1.02, s * 0.52);
  // backpack
  rr(c, x - s * 0.52, y - s * 0.42, s * 0.34, s * 0.72, s * 0.1);
  c.fillStyle = '#cbd5e1'; c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke();
  circle(c, x - s * 0.35, y - s * 0.24, s * 0.07, accent);
  // legs
  c.strokeStyle = '#e2e8f0'; c.lineWidth = s * 0.24; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s * 0.16, y + s * 0.42); c.lineTo(x - s * 0.24, y + s * 0.92); c.stroke();
  c.beginPath(); c.moveTo(x + s * 0.16, y + s * 0.42); c.lineTo(x + s * 0.3, y + s * 0.92); c.stroke();
  // boots
  ellipse(c, x - s * 0.26, y + s * 0.98, s * 0.17, s * 0.09, accent);
  ellipse(c, x + s * 0.34, y + s * 0.98, s * 0.17, s * 0.09, accent);
  // torso
  const g = grad(c, x - s * 0.4, y, x + s * 0.4, y, [[0, '#cbd5e1'], [0.4, '#ffffff'], [1, '#a8b6c8']]);
  rr(c, x - s * 0.4, y - s * 0.38, s * 0.8, s * 0.86, s * 0.24); c.fillStyle = g; c.fill();
  // chest panel
  rr(c, x - s * 0.24, y - s * 0.16, s * 0.48, s * 0.34, s * 0.07);
  c.fillStyle = '#1e293b'; c.fill();
  circle(c, x - s * 0.13, y - s * 0.04, s * 0.055, '#ef4444');
  circle(c, x, y - s * 0.04, s * 0.055, '#22c55e');
  circle(c, x + s * 0.13, y - s * 0.04, s * 0.055, '#38bdf8');
  rr(c, x - s * 0.16, y + s * 0.07, s * 0.32, s * 0.06, 3); c.fillStyle = '#fbbf24'; c.fill();
  // arms
  c.strokeStyle = '#eef2f7'; c.lineWidth = s * 0.22;
  c.beginPath(); c.moveTo(x - s * 0.38, y - s * 0.24); c.quadraticCurveTo(x - s * 0.68, y + s * 0.05, x - s * 0.6, y + s * 0.36); c.stroke();
  c.beginPath(); c.moveTo(x + s * 0.38, y - s * 0.24);
  if (wave) c.quadraticCurveTo(x + s * 0.78, y - s * 0.5, x + s * 0.72, y - s * 0.88);
  else c.quadraticCurveTo(x + s * 0.68, y + s * 0.05, x + s * 0.62, y + s * 0.36);
  c.stroke();
  circle(c, x - s * 0.6, y + s * 0.4, s * 0.13, accent);
  circle(c, wave ? x + s * 0.72 : x + s * 0.62, wave ? y - s * 0.92 : y + s * 0.4, s * 0.13, accent);
  // helmet
  circle(c, x, y - s * 0.72, s * 0.42, grad(c, x - s * 0.4, y - s * 1.1, x + s * 0.4, y - s * 0.35, [[0, '#ffffff'], [1, '#b6c2d4']]));
  const vg = c.createRadialGradient(x - s * 0.14, y - s * 0.86, 2, x, y - s * 0.72, s * 0.34);
  vg.addColorStop(0, '#fef3c7'); vg.addColorStop(0.4, visor); vg.addColorStop(1, '#451a03');
  ellipse(c, x, y - s * 0.72, s * 0.31, s * 0.27, vg);
  ellipse(c, x - s * 0.12, y - s * 0.84, s * 0.11, s * 0.05, 'rgba(255,255,255,0.95)', -0.6);
  if (opt.antenna !== false) {
    c.strokeStyle = '#94a3b8'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + s * 0.3, y - s * 1.02); c.lineTo(x + s * 0.48, y - s * 1.3); c.stroke();
    circle(c, x + s * 0.5, y - s * 1.33, s * 0.07, '#ef4444');
  }
}

export function flag(c, x, y, h, color, emblem = 'star') {
  c.strokeStyle = '#cbd5e1'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  circle(c, x, y - h - 3, 5, '#fbbf24');
  c.beginPath();
  c.moveTo(x + 2, y - h + 2);
  c.quadraticCurveTo(x + h * 0.34, y - h - 6, x + h * 0.62, y - h + 6);
  c.quadraticCurveTo(x + h * 0.34, y - h + 16, x + 2, y - h + 30);
  c.closePath();
  c.fillStyle = grad(c, x, y - h, x + h * 0.62, y - h, [[0, color], [1, '#ffffff']]);
  c.globalAlpha = 0.96; c.fill(); c.globalAlpha = 1;
  if (emblem === 'star') star4(c, x + h * 0.3, y - h + 13, 9, '#ffffff');
  else if (emblem === 'moon') { circle(c, x + h * 0.3, y - h + 13, 9, '#ffffff'); circle(c, x + h * 0.36, y - h + 10, 8, color); }
  else circle(c, x + h * 0.3, y - h + 13, 8, '#ffffff');
}

export function crate(c, x, y, w, h, color = '#b45309', label = '') {
  shadow(c, x + w / 2, y + h + 4, w * 0.55);
  rr(c, x, y, w, h, 6); c.fillStyle = grad(c, x, y, x, y + h, [[0, color], [1, '#451a03']]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(x + 4, y + 4); c.lineTo(x + w - 4, y + h - 4);
  c.moveTo(x + w - 4, y + 4); c.lineTo(x + 4, y + h - 4);
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 4; c.stroke();
  if (label) {
    c.fillStyle = 'rgba(255,255,255,0.92)'; c.font = `800 ${Math.round(h * 0.3)}px system-ui, sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x + w / 2, y + h / 2);
  }
}

export function tank(c, x, y, w, h, color, gauge = 0.7) {
  shadow(c, x + w / 2, y + h + 5, w * 0.6);
  rr(c, x, y, w, h, w * 0.42);
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#64748b'], [0.3, color], [0.55, '#f8fafc'], [1, color]]);
  c.fill(); c.strokeStyle = 'rgba(15,23,42,0.4)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#334155'; c.fillRect(x + w * 0.38, y - 12, w * 0.24, 14);
  circle(c, x + w / 2, y + h * 0.34, w * 0.3, '#f8fafc');
  c.beginPath(); c.arc(x + w / 2, y + h * 0.34, w * 0.3, 0, Math.PI * 2);
  c.strokeStyle = '#334155'; c.lineWidth = 3; c.stroke();
  const a = Math.PI * 0.75 + gauge * Math.PI * 1.5;
  c.beginPath(); c.moveTo(x + w / 2, y + h * 0.34);
  c.lineTo(x + w / 2 + Math.cos(a) * w * 0.24, y + h * 0.34 + Math.sin(a) * w * 0.24);
  c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.stroke();
  circle(c, x + w / 2, y + h * 0.34, 3.5, '#1e293b');
}

export function hangingLamp(c, x, y, color = '#fde68a', on = true) {
  c.strokeStyle = '#1e293b'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke();
  if (on) {
    const g = c.createRadialGradient(x, y + 16, 4, x, y + 16, 95);
    g.addColorStop(0, 'rgba(253,224,71,0.5)'); g.addColorStop(1, 'rgba(253,224,71,0)');
    circle(c, x, y + 16, 95, g);
  }
  c.beginPath(); c.moveTo(x - 26, y + 18); c.lineTo(x + 26, y + 18); c.lineTo(x + 12, y - 4); c.lineTo(x - 12, y - 4); c.closePath();
  c.fillStyle = '#334155'; c.fill();
  circle(c, x, y + 20, 10, on ? color : '#475569');
}

export function cloud(c, x, y, s, fill = 'rgba(255,255,255,0.92)') {
  ellipse(c, x, y, s, s * 0.42, fill);
  ellipse(c, x - s * 0.55, y + s * 0.12, s * 0.62, s * 0.34, fill);
  ellipse(c, x + s * 0.55, y + s * 0.12, s * 0.66, s * 0.36, fill);
  ellipse(c, x + s * 0.1, y - s * 0.28, s * 0.55, s * 0.38, fill);
}

export function bird(c, x, y, s, color = '#1e293b') {
  c.strokeStyle = color; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.arc(x - s * 0.5, y, s * 0.5, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.beginPath(); c.arc(x + s * 0.5, y, s * 0.5, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
}

export function controlDesk(c, x, y, w, h, opt = {}) {
  const screen = opt.screen || '#22d3ee';
  shadow(c, x + w / 2, y + h + 6, w * 0.55);
  rr(c, x, y + h * 0.42, w, h * 0.58, 8);
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#475569'], [1, '#1e293b']]); c.fill();
  // monitor
  rr(c, x + w * 0.08, y, w * 0.84, h * 0.52, 8); c.fillStyle = '#0f172a'; c.fill();
  rr(c, x + w * 0.13, y + h * 0.05, w * 0.74, h * 0.42, 5);
  c.fillStyle = grad(c, x, y, x, y + h * 0.5, [[0, '#082f49'], [1, '#0e7490']]); c.fill();
  // graph line
  c.beginPath();
  const pts = opt.graph || [0.7, 0.45, 0.6, 0.3, 0.42, 0.18];
  pts.forEach((p, i) => {
    const px = x + w * (0.18 + i * 0.13), py = y + h * (0.08 + p * 0.34);
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  });
  c.strokeStyle = screen; c.lineWidth = 3; c.stroke();
  pts.forEach((p, i) => circle(c, x + w * (0.18 + i * 0.13), y + h * (0.08 + p * 0.34), 3.4, '#fde68a'));
  // buttons row
  const cols = opt.buttons || ['#ef4444', '#22c55e', '#f59e0b', '#38bdf8', '#a78bfa'];
  cols.forEach((col, i) => circle(c, x + w * (0.16 + i * 0.17), y + h * 0.68, 8, col));
  rr(c, x + w * 0.14, y + h * 0.82, w * 0.72, 9, 4); c.fillStyle = '#0f172a'; c.fill();
  rr(c, x + w * 0.14, y + h * 0.82, w * 0.72 * (opt.bar ?? 0.68), 9, 4); c.fillStyle = '#4ade80'; c.fill();
}

export function toolbox(c, x, y, w, h, color = '#dc2626', wrench = true) {
  shadow(c, x + w / 2, y + h + 4, w * 0.55);
  rr(c, x, y + h * 0.3, w, h * 0.7, 7);
  c.fillStyle = grad(c, x, y, x, y + h, [[0, color], [1, '#450a0a']]); c.fill();
  rr(c, x + w * 0.32, y, w * 0.36, h * 0.34, 8);
  c.strokeStyle = '#7f1d1d'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#fbbf24'; rr(c, x + w * 0.44, y + h * 0.52, w * 0.12, h * 0.2, 3); c.fill();
  if (wrench) {
    c.save(); c.translate(x + w * 0.82, y + h * 0.1); c.rotate(0.7);
    c.fillStyle = '#cbd5e1'; rr(c, -4, -26, 8, 34, 4); c.fill();
    c.beginPath(); c.arc(0, -30, 10, 0.6, Math.PI * 1.75); c.lineWidth = 7; c.strokeStyle = '#cbd5e1'; c.stroke();
    c.restore();
  }
}

export function text(c, str, x, y, size, color, weight = 800, align = 'center') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
