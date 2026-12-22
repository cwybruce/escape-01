// The vault, drawn fresh every frame with plain canvas paths.
// One room in a single frame: bookshelf, rain window, tide poster,
// desk with a padlocked drawer, wall clock, iron safe with a dial,
// and the door with its keypad. Everything is vector shapes; the
// only "assets" are the gradients and shadows computed here.

export const W = 1280;
export const H = 720;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

function text(c, s, x, y, font, color, align = 'center') {
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

const BOOK_COLORS = ['#7a3b2e', '#2e5a6b', '#8a6d2f', '#4a6741', '#5d3a6b', '#94502e', '#33506e', '#6e2f3a'];

function drawBookshelf(c, t) {
  // frame
  c.fillStyle = grad(c, 110, 0, 310, 0, [[0, '#3a2a1c'], [0.5, '#4d3823'], [1, '#2e2013']]);
  rr(c, 108, 128, 204, 404, 6); c.fill();
  c.fillStyle = '#241809';
  rr(c, 122, 142, 176, 376, 4); c.fill();
  const shelfYs = [226, 312, 398, 484];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let s = 0; s < 4; s++) {
    const baseY = shelfYs[s];
    let x = 130;
    while (x < 282) {
      const bw = 12 + rnd() * 14;
      const bh = 52 + rnd() * 26;
      if (rnd() > 0.12) {
        c.fillStyle = BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
        rr(c, x, baseY - bh, bw, bh, 2); c.fill();
        c.fillStyle = 'rgba(240,220,170,0.55)';
        c.fillRect(x + 2, baseY - bh + 7, bw - 4, 2);
        c.fillRect(x + 2, baseY - 12, bw - 4, 2);
      }
      x += bw + 2.5;
    }
    c.fillStyle = '#4d3823';
    c.fillRect(122, baseY, 176, 8);
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.fillRect(122, baseY + 8, 176, 5);
  }
  // globe on top shelf corner
  const gx = 262, gy = 176;
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 3;
  c.beginPath(); c.arc(gx, gy, 27, 0, Math.PI * 2); c.stroke();
  c.fillStyle = grad(c, gx - 27, gy - 27, gx + 27, gy + 27, [[0, '#3f7d8c'], [1, '#1d4250']]);
  c.beginPath(); c.arc(gx, gy, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7d9b5e';
  c.beginPath(); c.ellipse(gx - 8, gy - 6, 11, 7, 0.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(gx + 10, gy + 9, 8, 5, -0.4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2e2013';
  c.fillRect(gx - 16, gy + 30, 32, 6);
  // candle glow flicker on the shelf edge
  const flick = 0.75 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23.7) * 0.05;
  const glow = c.createRadialGradient(150, 205, 2, 150, 205, 90);
  glow.addColorStop(0, `rgba(255,190,90,${0.35 * flick})`);
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = glow;
  c.fillRect(50, 105, 220, 220);
  c.fillStyle = '#e8dcc0';
  rr(c, 144, 196, 12, 30, 3); c.fill();
  c.fillStyle = '#ffb84d';
  c.beginPath(); c.ellipse(150, 190, 4.5, 8 * flick, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff3c4';
  c.beginPath(); c.ellipse(150, 193, 2, 4, 0, 0, Math.PI * 2); c.fill();
}

function drawWindow(c, t, S) {
  const x = 356, y = 104, w = 208, h = 268;
  // frame
  c.fillStyle = '#2c2114';
  rr(c, x - 10, y - 10, w + 20, h + 20, 90); c.fill();
  c.save();
  rr(c, x, y, w, h, 82); c.clip();
  // night sky
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#0a1626'], [0.55, '#12283e'], [1, '#1d3d52']]);
  c.fillRect(x, y, w, h);
  // stars
  let seed = 31;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  c.fillStyle = 'rgba(230,240,255,0.8)';
  for (let i = 0; i < 46; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * h * 0.55;
    c.globalAlpha = 0.25 + rnd() * 0.65;
    c.fillRect(sx, sy, 1.8, 1.8);
  }
  c.globalAlpha = 1;
  // moon
  const mx = x + 152, my = y + 62;
  const mg = c.createRadialGradient(mx, my, 4, mx, my, 70);
  mg.addColorStop(0, 'rgba(240,246,220,0.5)');
  mg.addColorStop(1, 'rgba(240,246,220,0)');
  c.fillStyle = mg; c.fillRect(mx - 70, my - 70, 140, 140);
  c.fillStyle = '#eef2d8';
  c.beginPath(); c.arc(mx, my, 24, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(180,190,160,0.5)';
  c.beginPath(); c.arc(mx - 8, my - 4, 5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(mx + 7, my + 9, 4, 0, Math.PI * 2); c.fill();
  // sea + lighthouse beam
  c.fillStyle = '#0e2436';
  c.fillRect(x, y + h - 74, w, 74);
  c.strokeStyle = 'rgba(150,200,230,0.35)';
  c.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const wy = y + h - 66 + i * 10;
    c.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const yy = wy + Math.sin(px * 0.09 + t * 1.7 + i * 1.3) * 2.2;
      if (px === 0) c.moveTo(x + px, yy); else c.lineTo(x + px, yy);
    }
    c.stroke();
  }
  // moon glitter path
  c.fillStyle = 'rgba(238,242,216,0.20)';
  for (let i = 0; i < 12; i++) {
    const gy2 = y + h - 70 + i * 6;
    const gw = 8 + i * 2.4;
    c.fillRect(mx - gw / 2 + Math.sin(t * 2 + i) * 3, gy2, gw, 2);
  }
  // lighthouse silhouette + sweeping beam
  const lx = x + 30, ly = y + h - 74;
  c.fillStyle = '#08121e';
  c.beginPath();
  c.moveTo(lx - 9, ly); c.lineTo(lx - 5, ly - 64); c.lineTo(lx + 5, ly - 64); c.lineTo(lx + 9, ly);
  c.closePath(); c.fill();
  c.fillRect(lx - 7, ly - 74, 14, 11);
  const beamA = Math.sin(t * 0.45) * 0.5 - 0.15;
  const bg = c.createLinearGradient(lx, ly - 68, lx + Math.cos(beamA) * 190, ly - 68 + Math.sin(beamA) * 190);
  bg.addColorStop(0, 'rgba(255,240,180,0.34)');
  bg.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = bg;
  c.beginPath();
  c.moveTo(lx, ly - 68);
  c.lineTo(lx + Math.cos(beamA - 0.07) * 195, ly - 68 + Math.sin(beamA - 0.07) * 195);
  c.lineTo(lx + Math.cos(beamA + 0.07) * 195, ly - 68 + Math.sin(beamA + 0.07) * 195);
  c.closePath(); c.fill();
  c.fillStyle = '#ffe9a8';
  c.beginPath(); c.arc(lx, ly - 68, 3.4, 0, Math.PI * 2); c.fill();
  // rain streaks on the glass
  c.strokeStyle = 'rgba(190,220,245,0.4)';
  c.lineWidth = 1.3;
  for (let i = 0; i < 34; i++) {
    const rx = x + ((i * 53.7 + t * 260) % (w + 40)) - 20;
    const ry = y + ((i * 97.3 + t * 520) % (h + 30)) - 15;
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 15); c.stroke();
  }
  c.restore();
  // mullions
  c.strokeStyle = '#2c2114'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x + 4, y + 118); c.lineTo(x + w - 4, y + 118); c.stroke();
  c.beginPath(); c.moveTo(x + 4, y + 212); c.lineTo(x + w - 4, y + 212); c.stroke();
  // sill + plant
  c.fillStyle = '#3a2a1c';
  rr(c, x - 16, y + h + 8, w + 32, 14, 4); c.fill();
  c.fillStyle = '#8a4a32';
  c.beginPath();
  c.moveTo(x + 158, y + h + 8); c.lineTo(x + 166, y + h - 24); c.lineTo(x + 196, y + h - 24); c.lineTo(x + 204, y + h + 8);
  c.closePath(); c.fill();
  c.strokeStyle = '#4a7a45'; c.lineWidth = 3.4; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42 + Math.sin(t * 1.3 + i) * 0.03;
    c.beginPath();
    c.moveTo(x + 181, y + h - 24);
    c.quadraticCurveTo(x + 181 + Math.cos(a) * 20, y + h - 24 + Math.sin(a) * 24,
      x + 181 + Math.cos(a) * 34, y + h - 24 + Math.sin(a) * 40);
    c.stroke();
  }
  c.lineCap = 'butt';
}

export const TIDE_ROWS = [
  ['MON', '05:12', '2.4m'], ['TUE', '06:03', '2.8m'], ['WED', '06:51', '3.1m'],
  ['THU', '07:40', '2.9m'], ['FRI', '08:26', '3.4m'], ['SAT', '09:15', '3.0m'],
  ['SUN', '10:02', '2.6m'],
];
// The archivist circled one digit in each of four rows, top to bottom:
// MON's 2.4m, TUE's 2.8m, THU's 07:40, SAT's 09:15 — reading 2, 8, 4, 1.
export const TIDE_CIRCLES = [
  { row: 0, field: 2, idx: 0 },
  { row: 1, field: 2, idx: 2 },
  { row: 3, field: 1, idx: 3 },
  { row: 5, field: 1, idx: 3 },
];

// Centre x of one character of a string drawn at a known anchor.
export function charCentre(c, str, anchorX, align, idx, font) {
  c.font = font;
  const total = c.measureText(str).width;
  const start = align === 'right' ? anchorX - total : anchorX;
  const before = c.measureText(str.slice(0, idx)).width;
  const ch = c.measureText(str[idx]).width;
  return start + before + ch / 2;
}

function drawPoster(c) {
  const x = 606, y = 118, w = 138, h = 196;
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate(-0.018);
  c.translate(-w / 2, -h / 2);
  c.fillStyle = 'rgba(0,0,0,0.4)';
  rr(c, 5, 7, w, h, 3); c.fill();
  c.fillStyle = grad(c, 0, 0, 0, h, [[0, '#e9dfc4'], [1, '#d8c9a4']]);
  rr(c, 0, 0, w, h, 3); c.fill();
  c.strokeStyle = '#8a7648'; c.lineWidth = 2;
  rr(c, 6, 6, w - 12, h - 12, 2); c.stroke();
  text(c, 'BRINEWICK', w / 2, 24, '700 15px Georgia, serif', '#4a3a20');
  text(c, 'TIDE TABLE', w / 2, 43, '700 13px Georgia, serif', '#4a3a20');
  c.strokeStyle = '#8a7648'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(16, 56); c.lineTo(w - 16, 56); c.stroke();
  TIDE_ROWS.forEach((row, i) => {
    const ry = 74 + i * 16.5;
    text(c, row[0], 26, ry, '700 11px Georgia, serif', '#5a4826', 'left');
    text(c, row[1], 66, ry, '11px Georgia, serif', '#5a4826', 'left');
    text(c, row[2], w - 18, ry, '11px Georgia, serif', '#5a4826', 'right');
  });
  // red-pencil circles around single digits, measured so they land exact
  c.strokeStyle = 'rgba(178,44,36,0.9)'; c.lineWidth = 2;
  TIDE_CIRCLES.forEach((circ, i) => {
    const row = TIDE_ROWS[circ.row];
    const sy = 74 + circ.row * 16.5;
    const sx = circ.field === 2
      ? charCentre(c, row[2], w - 18, 'right', circ.idx, '11px Georgia, serif')
      : charCentre(c, row[1], 66, 'left', circ.idx, '11px Georgia, serif');
    c.beginPath();
    c.ellipse(sx, sy, 8.5, 7.5, (i % 2 ? -0.25 : 0.2), 0.3, Math.PI * 2 + 0.6);
    c.stroke();
  });
  text(c, 'mind the bell', w / 2, h - 14, 'italic 11px Georgia, serif', '#7a2c24');
  c.restore();
  // pin
  c.fillStyle = '#b03a30';
  c.beginPath(); c.arc(x + w / 2, y + 8, 5, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)';
  c.beginPath(); c.arc(x + w / 2 - 1.6, y + 6.4, 1.6, 0, Math.PI * 2); c.fill();
}

function drawClock(c, t) {
  const x = 800, y = 108, w = 92, h = 196;
  c.fillStyle = grad(c, x, 0, x + w, 0, [[0, '#3d2c1a'], [0.5, '#543d22'], [1, '#33240f']]);
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 2;
  rr(c, x + 5, y + 5, w - 10, h - 10, 8); c.stroke();
  const cx = x + w / 2, cy = y + 52;
  c.fillStyle = '#efe4c8';
  c.beginPath(); c.arc(cx, cy, 36, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#6b5322'; c.lineWidth = 3;
  c.beginPath(); c.arc(cx, cy, 36, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.strokeStyle = '#4a3a20'; c.lineWidth = i % 3 === 0 ? 3 : 1.6;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * 29, cy - Math.cos(a) * 29);
    c.lineTo(cx + Math.sin(a) * 34, cy - Math.cos(a) * 34);
    c.stroke();
  }
  // stopped at 11:47 — the minute the vault flooded
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2;
  const minA = (47 / 60) * Math.PI * 2;
  c.strokeStyle = '#2c2114'; c.lineCap = 'round';
  c.lineWidth = 4.4;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(hourA) * 19, cy - Math.cos(hourA) * 19); c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(minA) * 28, cy - Math.cos(minA) * 28); c.stroke();
  c.lineCap = 'butt';
  c.fillStyle = '#8a6d2f';
  c.beginPath(); c.arc(cx, cy, 3.6, 0, Math.PI * 2); c.fill();
  // pendulum, barely moving in the damp
  const swing = Math.sin(t * 1.9) * 0.06;
  c.save();
  c.translate(cx, y + 100);
  c.rotate(swing);
  c.strokeStyle = '#a8843c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 62); c.stroke();
  c.fillStyle = grad(c, -14, 48, 14, 78, [[0, '#d9b45c'], [1, '#8a6d2f']]);
  c.beginPath(); c.arc(0, 68, 14, 0, Math.PI * 2); c.fill();
  c.restore();
  c.fillStyle = 'rgba(160,210,235,0.16)';
  rr(c, x + 12, y + 96, w - 24, h - 108, 6); c.fill();
}

function drawDesk(c, t, S) {
  const x = 556, y = 428, w = 330;
  // shadow
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath(); c.ellipse(x + w / 2, 556, w / 2 + 16, 20, 0, 0, Math.PI * 2); c.fill();
  // legs + body
  c.fillStyle = '#3a2a1a';
  c.fillRect(x + 14, y + 34, 20, 92);
  c.fillRect(x + w - 34, y + 34, 20, 92);
  c.fillStyle = grad(c, x, y, x, y + 96, [[0, '#5a4126'], [1, '#42301a']]);
  rr(c, x + 6, y + 26, w - 12, 78, 5); c.fill();
  // drawer front (the padlocked one)
  const dx = x + 96, dy = y + 40, dw = 150, dh = 52;
  c.fillStyle = S.drawerOpen ? '#2a1c0e' : grad(c, dx, dy, dx, dy + dh, [[0, '#6b4e2c'], [1, '#4d3820']]);
  rr(c, dx, dy, dw, dh, 4); c.fill();
  c.strokeStyle = '#2e2013'; c.lineWidth = 2.4;
  rr(c, dx, dy, dw, dh, 4); c.stroke();
  if (S.drawerOpen) {
    c.fillStyle = '#17100a';
    rr(c, dx + 8, dy + 8, dw - 16, dh - 16, 3); c.fill();
    c.fillStyle = '#c9b98f';
    rr(c, dx + 22, dy + 20, 62, 24, 2); c.fill();
    c.fillStyle = '#7a5a8c';
    rr(c, dx + 96, dy + 16, 34, 12, 5); c.fill();
  } else {
    // handle + padlock
    c.strokeStyle = '#c9a24d'; c.lineWidth = 4;
    c.beginPath(); c.arc(dx + dw / 2, dy + 16, 13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    drawPadlock(c, dx + dw / 2, dy + 36, 1);
  }
  // side cupboard doors
  c.strokeStyle = 'rgba(20,12,4,0.6)'; c.lineWidth = 2;
  rr(c, x + 22, y + 40, 58, 52, 4); c.stroke();
  rr(c, x + w - 80, y + 40, 58, 52, 4); c.stroke();
  // desktop
  c.fillStyle = grad(c, x, y, x, y + 30, [[0, '#75552f'], [1, '#543d22']]);
  rr(c, x - 8, y, w + 16, 30, 6); c.fill();
  c.fillStyle = 'rgba(255,230,180,0.14)';
  c.fillRect(x - 8, y, w + 16, 4);
  // papers, inkwell, magnifier
  c.save();
  c.translate(x + 150, y - 4); c.rotate(-0.06);
  c.fillStyle = '#e6dcc2'; rr(c, -52, -14, 104, 30, 2); c.fill();
  c.strokeStyle = 'rgba(90,72,38,0.65)'; c.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(-42, -6 + i * 8); c.lineTo(38 - i * 14, -6 + i * 8); c.stroke();
  }
  c.restore();
  c.fillStyle = '#1c2430';
  rr(c, x + 232, y - 14, 20, 16, 3); c.fill();
  c.fillStyle = '#0c0f16';
  c.beginPath(); c.ellipse(x + 242, y - 14, 8, 3, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 3.4;
  c.beginPath(); c.arc(x + 282, y - 8, 13, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(190,225,245,0.28)';
  c.beginPath(); c.arc(x + 282, y - 8, 12, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#5a4126'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 292, y + 1); c.lineTo(x + 306, y + 12); c.stroke();
  c.lineCap = 'butt';
  // banker's lamp
  const lx = x + 52;
  const flick = 0.9 + Math.sin(t * 7.3) * 0.04;
  const lg = c.createRadialGradient(lx + 6, y - 66, 6, lx + 6, y - 66, 190);
  lg.addColorStop(0, `rgba(255,205,110,${0.34 * flick})`);
  lg.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = lg;
  c.fillRect(lx - 190, y - 256, 400, 400);
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(lx, y); c.quadraticCurveTo(lx - 4, y - 44, lx + 8, y - 62); c.stroke();
  c.fillStyle = '#6b5322';
  c.beginPath(); c.ellipse(lx, y + 1, 24, 6, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = grad(c, lx - 34, y - 92, lx + 44, y - 52, [[0, '#2f7d5c'], [0.55, '#1f5c40'], [1, '#14402c']]);
  c.beginPath();
  c.moveTo(lx - 36, y - 54);
  c.quadraticCurveTo(lx - 30, y - 94, lx + 6, y - 96);
  c.quadraticCurveTo(lx + 42, y - 94, lx + 46, y - 54);
  c.quadraticCurveTo(lx + 6, y - 44, lx - 36, y - 54);
  c.closePath(); c.fill();
  c.fillStyle = `rgba(255,226,150,${0.85 * flick})`;
  c.beginPath(); c.ellipse(lx + 5, y - 52, 34, 6, 0, 0, Math.PI * 2); c.fill();
  // chair back peeking in front
  c.fillStyle = '#33240f';
  rr(c, x + 128, 512, 96, 16, 8); c.fill();
  c.fillRect(x + 140, 526, 10, 44);
  c.fillRect(x + 202, 526, 10, 44);
  rr(c, x + 128, 552, 96, 14, 6); c.fill();
}

export function drawPadlock(c, cx, cy, s = 1, open = false) {
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.strokeStyle = '#b9c2cc'; c.lineWidth = 5;
  c.beginPath();
  if (open) c.arc(6, -8, 11, Math.PI * 0.95, Math.PI * 2.05);
  else c.arc(0, -6, 11, Math.PI, Math.PI * 2);
  c.stroke();
  c.fillStyle = grad(c, -15, -6, 15, 20, [[0, '#d9b45c'], [0.5, '#b08a34'], [1, '#7d5f20']]);
  rr(c, -15, -6, 30, 26, 5); c.fill();
  c.strokeStyle = 'rgba(60,44,10,0.7)'; c.lineWidth = 1.6;
  rr(c, -15, -6, 30, 26, 5); c.stroke();
  c.fillStyle = '#3a2c0c';
  c.beginPath(); c.arc(0, 4, 4, 0, Math.PI * 2); c.fill();
  c.fillRect(-2, 4, 4, 8);
  c.restore();
}

function drawSafe(c, t, S) {
  const x = 922, y = 338, w = 168, h = 204;
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.beginPath(); c.ellipse(x + w / 2, y + h + 12, w / 2 + 10, 16, 0, 0, Math.PI * 2); c.fill();
  // body
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#3d4a52'], [0.45, '#2c383f'], [1, '#1c262c']]);
  rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = '#10181d'; c.lineWidth = 3;
  rr(c, x, y, w, h, 12); c.stroke();
  // door face
  const dx = x + 14, dy = y + 14, dw = w - 28, dh = h - 28;
  if (S.safeOpen) {
    c.fillStyle = '#0a0e11';
    rr(c, dx, dy, dw, dh, 9); c.fill();
    // gold-ish glow inside + the iron key on a hook
    const ig = c.createRadialGradient(x + w / 2, y + h / 2, 8, x + w / 2, y + h / 2, 110);
    ig.addColorStop(0, 'rgba(255,205,110,0.30)');
    ig.addColorStop(1, 'rgba(255,205,110,0)');
    c.fillStyle = ig; rr(c, dx, dy, dw, dh, 9); c.fill();
    c.fillStyle = '#5a4126';
    c.fillRect(dx + 10, dy + dh - 44, dw - 20, 8);
    // stacked ledgers + coin rolls
    const cols = ['#7a3b2e', '#2e5a6b', '#8a6d2f'];
    cols.forEach((col, i) => {
      c.fillStyle = col;
      rr(c, dx + 16, dy + dh - 44 - 16 - i * 15, 58, 14, 2); c.fill();
    });
    c.fillStyle = '#d9b45c';
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.ellipse(dx + dw - 34, dy + dh - 52 - i * 7, 15, 4.6, 0, 0, Math.PI * 2); c.fill();
    }
    if (!S.hasIronKey) drawKey(c, x + w / 2 + 6, dy + 52, 1.15, '#cfd8e2', 0.5);
    // swung-open door edge
    c.fillStyle = grad(c, x + w - 6, y, x + w + 26, y, [[0, '#46565f'], [1, '#232f36']]);
    rr(c, x + w - 4, y + 10, 26, h - 20, 8); c.fill();
    c.strokeStyle = '#10181d'; c.lineWidth = 2.4;
    rr(c, x + w - 4, y + 10, 26, h - 20, 8); c.stroke();
  } else {
    c.fillStyle = grad(c, dx, dy, dx + dw, dy + dh, [[0, '#46565f'], [0.5, '#35444d'], [1, '#26333b']]);
    rr(c, dx, dy, dw, dh, 9); c.fill();
    c.strokeStyle = '#141e24'; c.lineWidth = 2.6;
    rr(c, dx, dy, dw, dh, 9); c.stroke();
    // rivets
    c.fillStyle = '#8fa3ae';
    [[dx + 12, dy + 12], [dx + dw - 12, dy + 12], [dx + 12, dy + dh - 12], [dx + dw - 12, dy + dh - 12]].forEach(([rx, ry]) => {
      c.beginPath(); c.arc(rx, ry, 4, 0, Math.PI * 2); c.fill();
    });
    text(c, 'HARROW & SONS', x + w / 2, dy + 30, '700 13px Georgia, serif', '#c8b98a');
    text(c, 'No. 17 · BRINEWICK', x + w / 2, dy + 48, '10px Georgia, serif', '#93a5ae');
    drawDial(c, x + w / 2, y + 122, 44, S.dialValue, t);
    // handle wheel
    c.strokeStyle = '#a8843c'; c.lineWidth = 5;
    c.beginPath(); c.arc(x + w / 2, y + 178, 17, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      c.beginPath();
      c.moveTo(x + w / 2, y + 178);
      c.lineTo(x + w / 2 + Math.cos(a) * 17, y + 178 + Math.sin(a) * 17);
      c.stroke();
    }
    c.fillStyle = '#d9b45c';
    c.beginPath(); c.arc(x + w / 2, y + 178, 5, 0, Math.PI * 2); c.fill();
  }
  // feet
  c.fillStyle = '#141e24';
  c.fillRect(x + 18, y + h, 22, 12);
  c.fillRect(x + w - 40, y + h, 22, 12);
  // UV writing above the safe: invisible until the torch finds it
  if (S.uvRevealed) {
    const pulse = 0.82 + Math.sin(t * 3.2) * 0.18;
    c.save();
    c.shadowColor = 'rgba(150,90,255,0.95)';
    c.shadowBlur = 16;
    text(c, '17 · 42 · 09', x + w / 2, y - 34, '700 34px Georgia, serif', `rgba(205,170,255,${pulse})`);
    c.restore();
    text(c, 'the bells, in order', x + w / 2, y - 62, 'italic 14px Georgia, serif', 'rgba(190,160,240,0.75)');
  } else {
    c.fillStyle = 'rgba(200,190,170,0.10)';
    rr(c, x + 26, y - 56, w - 52, 40, 8); c.fill();
  }
}

export function drawDial(c, cx, cy, r, value, t) {
  c.fillStyle = grad(c, cx - r, cy - r, cx + r, cy + r, [[0, '#e8e2d2'], [1, '#b9b09a']]);
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#5a4a26'; c.lineWidth = 3;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    c.strokeStyle = '#4a3d22'; c.lineWidth = big ? 2.6 : 1.2;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * (r - (big ? 11 : 7)), cy - Math.cos(a) * (r - (big ? 11 : 7)));
    c.lineTo(cx + Math.sin(a) * (r - 3), cy - Math.cos(a) * (r - 3));
    c.stroke();
    if (i % 10 === 0) {
      text(c, String(i), cx + Math.sin(a) * (r - 21), cy - Math.cos(a) * (r - 21),
        `700 ${Math.max(11, r * 0.26)}px Georgia, serif`, '#4a3d22');
    }
  }
  // the dial itself rotates so `value` sits under the marker
  const va = (value / 60) * Math.PI * 2;
  c.save();
  c.translate(cx, cy);
  c.rotate(-va);
  c.fillStyle = grad(c, -r * 0.42, -r * 0.42, r * 0.42, r * 0.42, [[0, '#c9a24d'], [1, '#7d5f20']]);
  c.beginPath(); c.arc(0, 0, r * 0.40, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#5a4416'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(0, 0, r * 0.40, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.fillStyle = '#5a4416';
    c.beginPath();
    c.arc(Math.sin(a) * r * 0.33, -Math.cos(a) * r * 0.33, r * 0.045, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#3a2c0c';
  c.beginPath();
  c.moveTo(0, -r * 0.40); c.lineTo(r * 0.07, -r * 0.24); c.lineTo(-r * 0.07, -r * 0.24);
  c.closePath(); c.fill();
  c.restore();
  // marker at top
  c.fillStyle = '#b03a30';
  c.beginPath();
  c.moveTo(cx, cy - r - 3); c.lineTo(cx + 8, cy - r - 16); c.lineTo(cx - 8, cy - r - 16);
  c.closePath(); c.fill();
  text(c, String(value).padStart(2, '0'), cx, cy + 1, `700 ${Math.max(13, r * 0.34)}px Georgia, serif`, '#2c1e08');
}

export function drawKey(c, cx, cy, s = 1, color = '#d9b45c', rot = 0) {
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.scale(s, s);
  c.strokeStyle = color; c.lineWidth = 5;
  c.beginPath(); c.arc(-16, 0, 10, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 5.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-7, 0); c.lineTo(26, 0); c.stroke();
  c.lineWidth = 4.6;
  c.beginPath(); c.moveTo(17, 0); c.lineTo(17, 10); c.stroke();
  c.beginPath(); c.moveTo(26, 0); c.lineTo(26, 13); c.stroke();
  c.lineCap = 'butt';
  c.restore();
}

function drawDoor(c, t, S) {
  const x = 1128, y = 116, w = 128, h = 436;
  // frame
  c.fillStyle = '#241809';
  rr(c, x - 12, y - 12, w + 24, h + 12, 8); c.fill();
  if (S.escaped) {
    // open doorway: dawn over the harbour
    c.save();
    rr(c, x, y, w, h, 4); c.clip();
    c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#f7c873'], [0.45, '#f2a56b'], [0.72, '#7d6a8c'], [1, '#2c3e55']]);
    c.fillRect(x, y, w, h);
    c.fillStyle = '#fff3c4';
    c.beginPath(); c.arc(x + w / 2, y + h * 0.52, 30, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#22344a';
    c.fillRect(x, y + h * 0.62, w, h * 0.38);
    c.fillStyle = 'rgba(255,220,150,0.5)';
    for (let i = 0; i < 9; i++) c.fillRect(x + w / 2 - 14 - i * 2, y + h * 0.64 + i * 13, 28 + i * 4, 2.4);
    c.fillStyle = '#16222f';
    c.beginPath();
    c.moveTo(x + 18, y + h * 0.62); c.lineTo(x + 30, y + h * 0.40); c.lineTo(x + 34, y + h * 0.62);
    c.closePath(); c.fill();
    c.restore();
    // swung door slab
    c.fillStyle = grad(c, x - 52, y, x, y, [[0, '#2c3e4a'], [1, '#1c2a33']]);
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x - 54, y + 26); c.lineTo(x - 54, y + h - 10); c.lineTo(x, y + h);
    c.closePath(); c.fill();
    // light spill
    const spill = c.createLinearGradient(x, 0, x - 260, 0);
    spill.addColorStop(0, 'rgba(255,205,120,0.30)');
    spill.addColorStop(1, 'rgba(255,205,120,0)');
    c.fillStyle = spill;
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x - 280, 640); c.lineTo(x - 60, 640); c.lineTo(x + w, y + h);
    c.closePath(); c.fill();
    return;
  }
  // iron door
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#3a4a54'], [0.5, '#2c3a42'], [1, '#1e2a31']]);
  rr(c, x, y, w, h, 5); c.fill();
  c.strokeStyle = '#10181d'; c.lineWidth = 3;
  rr(c, x, y, w, h, 5); c.stroke();
  // panels + rivets
  c.strokeStyle = 'rgba(140,165,180,0.28)'; c.lineWidth = 2;
  rr(c, x + 16, y + 22, w - 32, 150, 6); c.stroke();
  rr(c, x + 16, y + 196, w - 32, 96, 6); c.stroke();
  rr(c, x + 16, y + 316, w - 32, 96, 6); c.stroke();
  c.fillStyle = '#7d939f';
  for (let i = 0; i < 6; i++) {
    const ry = y + 26 + i * 78;
    c.beginPath(); c.arc(x + 12, ry, 3.6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + w - 12, ry, 3.6, 0, Math.PI * 2); c.fill();
  }
  // porthole with wire glass
  const px = x + w / 2, py = y + 92;
  c.fillStyle = '#0e1a26';
  c.beginPath(); c.arc(px, py, 34, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 6;
  c.beginPath(); c.arc(px, py, 34, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(160,190,210,0.4)'; c.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(px + i * 13, py - 32); c.lineTo(px + i * 13, py + 32); c.stroke();
    c.beginPath(); c.moveTo(px - 32, py + i * 13); c.lineTo(px + 32, py + i * 13); c.stroke();
  }
  c.fillStyle = 'rgba(240,246,220,0.85)';
  c.beginPath(); c.arc(px + 14, py - 16, 6, 0, Math.PI * 2); c.fill();
  text(c, 'RECORDS VAULT', px, y + 160, '700 13px Georgia, serif', '#c8b98a');
  text(c, 'STAFF ONLY', px, y + 180, '10px Georgia, serif', '#93a5ae');
  // keypad plate
  const kx = x + 22, ky = y + 216, kw = 52, kh = 74;
  c.fillStyle = '#141e24';
  rr(c, kx, ky, kw, kh, 6); c.fill();
  c.strokeStyle = S.keypadDone ? '#3fae6a' : '#54666f'; c.lineWidth = 2.2;
  rr(c, kx, ky, kw, kh, 6); c.stroke();
  c.fillStyle = S.keypadDone ? '#123524' : '#0c2418';
  rr(c, kx + 7, ky + 7, kw - 14, 16, 3); c.fill();
  text(c, S.keypadDone ? 'OPEN' : '····', kx + kw / 2, ky + 16, '700 11px monospace', S.keypadDone ? '#5ee08c' : '#3fae6a');
  c.fillStyle = '#3d4f59';
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    rr(c, kx + 8 + col * 14, ky + 30 + r * 14, 10, 10, 2); c.fill();
  }
  // status lamp
  const lampCol = S.keypadDone ? '#5ee08c' : (Math.sin(t * 2.4) > 0 ? '#e05a4d' : '#8c342a');
  c.fillStyle = lampCol;
  c.beginPath(); c.arc(kx + kw - 9, ky + 15, 4, 0, Math.PI * 2); c.fill();
  // handle + keyhole
  const hx = x + w - 34, hy = y + 252;
  c.fillStyle = '#8a6d2f';
  c.beginPath(); c.arc(hx, hy, 13, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - 34, hy + 8); c.stroke();
  c.lineCap = 'butt';
  c.fillStyle = '#10181d';
  c.beginPath(); c.arc(hx, hy + 34, 6, 0, Math.PI * 2); c.fill();
  c.fillRect(hx - 3, hy + 34, 6, 11);
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 2;
  c.beginPath(); c.arc(hx, hy + 38, 12, 0, Math.PI * 2); c.stroke();
  // chain across, until both locks give
  if (!S.keypadDone) {
    c.strokeStyle = '#6b7a83'; c.lineWidth = 5;
    c.setLineDash([9, 6]);
    c.beginPath();
    c.moveTo(x + 4, y + 330);
    c.quadraticCurveTo(x + w / 2, y + 372, x + w - 4, y + 330);
    c.stroke();
    c.setLineDash([]);
    drawPadlock(c, x + w / 2, y + 362, 0.92);
  }
  // water seeping under the door
  c.fillStyle = 'rgba(90,150,190,0.30)';
  c.beginPath();
  c.ellipse(x + w / 2, y + h + 6, w / 2 + 26 + Math.sin(t * 1.4) * 5, 9, 0, 0, Math.PI * 2);
  c.fill();
}

function drawRugAndCat(c, t, S) {
  // rug
  c.save();
  c.translate(640, 606);
  c.scale(1, 0.30);
  c.fillStyle = '#5d2f35';
  c.beginPath(); c.arc(0, 0, 300, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 7;
  c.beginPath(); c.arc(0, 0, 282, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(220,190,140,0.5)'; c.lineWidth = 4;
  c.beginPath(); c.arc(0, 0, 238, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(220,190,140,0.16)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.beginPath();
    c.ellipse(Math.cos(a) * 262, Math.sin(a) * 262, 17, 10, a, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  // folded corner, bottom-left of the rug: the brass key hides under it
  const fx = 356, fy = 588;
  c.fillStyle = '#7a3d44';
  c.beginPath();
  c.moveTo(fx, fy); c.lineTo(fx + 74, fy - 30); c.lineTo(fx + 96, fy + 16); c.lineTo(fx + 30, fy + 26);
  c.closePath(); c.fill();
  c.strokeStyle = '#c9a24d'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 74, fy - 30); c.lineTo(fx + 96, fy + 16); c.stroke();
  if (!S.hasBrassKey && !S.rugLifted) {
    const glint = 0.5 + Math.sin(t * 2.8) * 0.5;
    c.fillStyle = `rgba(255,230,150,${0.35 + glint * 0.6})`;
    c.beginPath(); c.arc(fx + 66, fy - 16, 3 + glint * 2.4, 0, Math.PI * 2); c.fill();
  }
  if (S.rugLifted && !S.hasBrassKey) drawKey(c, fx + 58, fy - 6, 0.95, '#e3bc5e', -0.35);
  // the vault cat, asleep through all of it
  const cx = 1032, cy = 606;
  const breathe = Math.sin(t * 1.6) * 1.6;
  c.fillStyle = 'rgba(0,0,0,0.3)';
  c.beginPath(); c.ellipse(cx, cy + 20, 66, 12, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3c4149';
  c.beginPath(); c.ellipse(cx, cy, 58, 26 + breathe, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(cx - 44, cy - 8, 21, 0, Math.PI * 2); c.fill();
  c.beginPath();
  c.moveTo(cx - 60, cy - 22); c.lineTo(cx - 56, cy - 38); c.lineTo(cx - 44, cy - 26);
  c.moveTo(cx - 38, cy - 27); c.lineTo(cx - 30, cy - 40); c.lineTo(cx - 24, cy - 24);
  c.closePath(); c.fill();
  c.strokeStyle = '#3c4149'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(cx + 52, cy + 8);
  c.quadraticCurveTo(cx + 86, cy + 16, cx + 80, cy - 8 + Math.sin(t * 1.1) * 4);
  c.stroke();
  c.lineCap = 'butt';
  c.strokeStyle = 'rgba(220,228,238,0.75)'; c.lineWidth = 2;
  c.beginPath(); c.arc(cx - 50, cy - 8, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.beginPath(); c.arc(cx - 36, cy - 8, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = 'rgba(220,228,238,0.55)';
  text(c, 'z', cx - 66, cy - 34 - Math.sin(t * 1.6) * 3, 'italic 15px Georgia, serif', 'rgba(220,228,238,0.55)');
  text(c, 'z', cx - 78, cy - 50 - Math.sin(t * 1.6 + 1) * 3, 'italic 20px Georgia, serif', 'rgba(220,228,238,0.4)');
}

export function drawRoom(c, t, S) {
  // back wall: damp brick + wainscot
  c.fillStyle = grad(c, 0, 0, 0, 540, [[0, '#2b3540'], [0.6, '#232d36'], [1, '#1a222a']]);
  c.fillRect(0, 0, W, 540);
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 1.4;
  for (let y = 26; y < 470; y += 26) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    for (let x = (y / 26 % 2) * 46; x < W; x += 92) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke();
    }
  }
  // damp stains creeping up from the flood line
  c.fillStyle = 'rgba(24,44,40,0.5)';
  for (let i = 0; i < 9; i++) {
    const sx = 60 + i * 142;
    c.beginPath();
    c.ellipse(sx, 492 + Math.sin(i * 2.7) * 14, 84, 46, 0, Math.PI, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#171f26';
  c.fillRect(0, 468, W, 72);
  c.fillStyle = '#2e2013';
  c.fillRect(0, 462, W, 9);
  // floorboards in perspective
  c.fillStyle = grad(c, 0, 540, 0, H, [[0, '#4a3823'], [1, '#2c2013']]);
  c.fillRect(0, 540, W, H - 540);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const xTop = i * (W / 12);
    const xBot = 640 + (xTop - 640) * 1.55;
    c.beginPath(); c.moveTo(xTop, 540); c.lineTo(xBot, H); c.stroke();
  }
  [566, 600, 644, 700].forEach((y) => {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
  });
  // flood sheen on the boards
  c.fillStyle = 'rgba(110,165,205,0.10)';
  c.beginPath(); c.ellipse(640, 668, 560, 44, 0, 0, Math.PI * 2); c.fill();

  drawBookshelf(c, t);
  drawWindow(c, t, S);
  drawPoster(c);
  drawClock(c, t);
  drawSafe(c, t, S);
  drawDoor(c, t, S);
  drawDesk(c, t, S);
  drawRugAndCat(c, t, S);

  // hanging bulb, swaying a little
  const sway = Math.sin(t * 0.9) * 7;
  c.strokeStyle = '#0e141a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(640, 0); c.lineTo(640 + sway, 74); c.stroke();
  const bg = c.createRadialGradient(640 + sway, 88, 4, 640 + sway, 88, 330);
  bg.addColorStop(0, 'rgba(255,214,140,0.20)');
  bg.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = bg;
  c.fillRect(300, 0, 680, 430);
  c.fillStyle = '#2c3540';
  c.beginPath();
  c.moveTo(640 + sway - 26, 86); c.lineTo(640 + sway + 26, 86); c.lineTo(640 + sway + 10, 66); c.lineTo(640 + sway - 10, 66);
  c.closePath(); c.fill();
  c.fillStyle = '#ffd98c';
  c.beginPath(); c.arc(640 + sway, 92, 9, 0, Math.PI * 2); c.fill();

  // vignette
  const vg = c.createRadialGradient(640, 360, 340, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.46)');
  c.fillStyle = vg;
  c.fillRect(0, 0, W, H);
}

export { rr, grad, text };
