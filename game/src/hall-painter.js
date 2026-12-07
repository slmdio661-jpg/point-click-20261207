// Hand-painted Canvas 2D painter for Room 1: Front Hall (前堂 · 听雨当铺)
// Pure Canvas 2D, deterministic from state.seed & state.time, zero external assets.

const SERIF_FONT = "'Noto Serif CJK SC', 'Songti SC', 'STSong', serif";
const SANS_FONT = "'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

let cachedGrainCanvas = null;
let cachedGrainSeed = null;

function hash01(seed, n) {
  let x = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((n | 0) + 1, 0xc2b2ae35);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = x ^ (x >>> 12);
  return ((x >>> 0) % 100000) / 100000;
}

function getPaperGrainCanvas(seed) {
  const s = (seed || 1) | 0;
  if (cachedGrainCanvas && cachedGrainSeed === s) return cachedGrainCanvas;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;

  g.clearRect(0, 0, 256, 256);
  // Subtle rice-paper fibers and ink-wash stipple
  for (let i = 0; i < 650; i++) {
    const x = hash01(s, i * 3) * 256;
    const y = hash01(s, i * 3 + 1) * 256;
    const bright = hash01(s, i * 3 + 2) > 0.5;
    g.fillStyle = bright ? 'rgba(255, 240, 210, 0.045)' : 'rgba(18, 10, 6, 0.05)';
    g.fillRect(x, y, 1.5, 1.5);
  }
  g.lineWidth = 0.7;
  for (let i = 0; i < 90; i++) {
    const x = hash01(s + 17, i * 4) * 256;
    const y = hash01(s + 17, i * 4 + 1) * 256;
    const len = 8 + hash01(s + 17, i * 4 + 2) * 20;
    const ang = (hash01(s + 17, i * 4 + 3) - 0.5) * 0.7;
    g.strokeStyle = i % 2 === 0 ? 'rgba(255, 232, 190, 0.032)' : 'rgba(20, 12, 8, 0.035)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }
  cachedGrainCanvas = c;
  cachedGrainSeed = s;
  return c;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function paintBackWallAndBeams(ctx, state, seed, t) {
  // Base warm noir mahogany wall gradient
  const wallGrad = ctx.createLinearGradient(0, 46, 0, 442);
  wallGrad.addColorStop(0, '#140c09');
  wallGrad.addColorStop(0.28, '#261710');
  wallGrad.addColorStop(0.68, '#1e120c');
  wallGrad.addColorStop(1, '#100907');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 46, 1280, 396);

  // Subtle ambient warm lantern wash on central back wall
  const centerGlow = ctx.createRadialGradient(545, 220, 30, 545, 235, 480);
  centerGlow.addColorStop(0, 'rgba(235, 148, 56, 0.24)');
  centerGlow.addColorStop(0.45, 'rgba(182, 92, 28, 0.12)');
  centerGlow.addColorStop(1, 'rgba(20, 10, 6, 0)');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 46, 1280, 396);

  // Vertical aged cedar plank seams & subtle wood grain
  for (let x = 22; x < 1280; x += 58) {
    ctx.strokeStyle = 'rgba(8, 4, 2, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 82);
    ctx.lineTo(x, 440);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 198, 130, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 2, 82);
    ctx.lineTo(x + 2, 440);
    ctx.stroke();
  }

  // Carved horizontal wainscot chair-rail & timber pilasters
  ctx.fillStyle = '#180e0a';
  ctx.fillRect(0, 292, 1280, 14);
  ctx.fillStyle = 'rgba(222, 152, 74, 0.16)';
  ctx.fillRect(0, 292, 1280, 2);

  // Major structural wooden pillars framing window, center hall, and back door
  const pillars = [0, 214, 754, 996, 1208];
  for (const px of pillars) {
    const pw = px === 0 || px === 1208 ? 34 : 20;
    const pGrad = ctx.createLinearGradient(px, 0, px + pw, 0);
    pGrad.addColorStop(0, '#0f0806');
    pGrad.addColorStop(0.35, '#331d13');
    pGrad.addColorStop(0.75, '#21120c');
    pGrad.addColorStop(1, '#0b0604');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, 46, pw, 396);
    ctx.strokeStyle = 'rgba(255, 184, 98, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 2, 46);
    ctx.lineTo(px + 2, 440);
    ctx.stroke();
  }

  // Hanging antique ink calligraphy scroll behind left-center counter
  paintWallScroll(ctx, 412, 118, 86, 168);

  // Decorative carved fretwork transom strip beneath ceiling beam
  ctx.fillStyle = '#170d09';
  ctx.fillRect(0, 46, 1280, 38);
  ctx.fillStyle = '#2d1a11';
  ctx.fillRect(0, 76, 1280, 10);
  ctx.fillStyle = 'rgba(246, 188, 102, 0.22)';
  ctx.fillRect(0, 85, 1280, 1.5);

  // Carved dougong brackets along top beam
  for (let bx = 64; bx < 1240; bx += 140) {
    ctx.fillStyle = '#25140d';
    ctx.fillRect(bx - 18, 66, 36, 16);
    ctx.fillStyle = '#3c2215';
    ctx.fillRect(bx - 24, 58, 48, 8);
    ctx.strokeStyle = 'rgba(235, 174, 88, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 24, 58, 48, 8);
  }

  // Gilded calligraphy signboard: 听雨典当行 (x: 420..660, y: 52..98)
  paintShopSignboard(ctx, 420, 52, 240, 46);

  // Subtle dust motes in upper wall air
  ctx.fillStyle = 'rgba(255, 224, 158, 0.14)';
  for (let i = 0; i < 18; i++) {
    const mx = 230 + hash01(seed + 5, i * 2) * 740 + Math.sin(t * 0.4 + i) * 10;
    const my = 96 + hash01(seed + 5, i * 2 + 1) * 180 + Math.cos(t * 0.35 + i) * 5;
    ctx.beginPath();
    ctx.arc(mx, my, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWallScroll(ctx, x, y, w, h) {
  ctx.save();
  // Soft shadow
  ctx.fillStyle = 'rgba(5, 3, 2, 0.45)';
  ctx.fillRect(x + 4, y + 6, w, h);
  // Silk brocade border
  ctx.fillStyle = '#4c3624';
  ctx.fillRect(x, y, w, h);
  // Inner aged paper
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#c8b28a');
  paper.addColorStop(1, '#9d855f');
  ctx.fillStyle = paper;
  ctx.fillRect(x + 8, y + 14, w - 16, h - 28);
  // Ink-wash misty mountains and rain lines on scroll
  ctx.fillStyle = 'rgba(34, 30, 26, 0.48)';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h - 32);
  ctx.quadraticCurveTo(x + 28, y + h - 78, x + 52, y + h - 48);
  ctx.quadraticCurveTo(x + 68, y + h - 86, x + w - 8, y + h - 42);
  ctx.lineTo(x + w - 8, y + h - 14);
  ctx.lineTo(x + 8, y + h - 14);
  ctx.closePath();
  ctx.fill();
  // Vertical calligraphy whisper
  ctx.fillStyle = 'rgba(28, 20, 14, 0.72)';
  ctx.font = `600 13px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  const chars = ['听', '雨', '守', '信'];
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, x + 26, y + 34 + idx * 18);
  });
  // Tiny red seal
  ctx.fillStyle = '#a82a20';
  ctx.fillRect(x + 21, y + 106, 9, 9);
  // Wooden rollers
  ctx.fillStyle = '#2a160c';
  ctx.fillRect(x - 5, y - 3, w + 10, 6);
  ctx.fillRect(x - 5, y + h - 3, w + 10, 7);
  ctx.fillStyle = '#c49852';
  ctx.fillRect(x - 7, y - 2, 4, 4);
  ctx.fillRect(x + w + 3, y - 2, 4, 4);
  ctx.fillRect(x - 7, y + h - 2, 4, 5);
  ctx.fillRect(x + w + 3, y + h - 2, 4, 5);
  ctx.restore();
}

function paintShopSignboard(ctx, x, y, w, h) {
  ctx.save();
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  drawRoundedRect(ctx, x + 3, y + 5, w, h, 4);
  ctx.fill();

  // Deep lacquer plaque body
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#27140d');
  bg.addColorStop(0.5, '#170b07');
  bg.addColorStop(1, '#0e0604');
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, x, y, w, h, 4);
  ctx.fill();

  // Double antique gold frame
  ctx.strokeStyle = '#d9a44e';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x + 1, y + 1, w - 2, h - 2, 3);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(245, 206, 128, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 6, y + 5, w - 12, h - 10);

  // Corner gold studs
  ctx.fillStyle = '#f3cb7a';
  const corners = [
    [x + 9, y + 8],
    [x + w - 9, y + 8],
    [x + 9, y + h - 8],
    [x + w - 9, y + h - 8],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Embossed gilded calligraphy
  ctx.font = `700 24px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillText('听 雨 典 当 行', x + w / 2 + 1, y + h / 2 + 2);
  const textGrad = ctx.createLinearGradient(x, y + 8, x, y + h - 8);
  textGrad.addColorStop(0, '#fff0c2');
  textGrad.addColorStop(0.5, '#f0be64');
  textGrad.addColorStop(1, '#c3842d');
  ctx.fillStyle = textGrad;
  ctx.fillText('听 雨 典 当 行', x + w / 2, y + h / 2 + 1);

  // Vermilion corner chop seal
  ctx.fillStyle = '#b92b20';
  ctx.fillRect(x + w - 26, y + 14, 13, 18);
  ctx.fillStyle = '#f7d8b5';
  ctx.font = `700 8px ${SERIF_FONT}`;
  ctx.fillText('雨', x + w - 19.5, y + 23.5);
  ctx.restore();
}

function paintMoonWindow(ctx, state, seed, t) {
  // 月洞雨窗: x:46, y:74, w:152, h:184
  const wx = 46;
  const wy = 74;
  const ww = 152;
  const wh = 184;
  const cx = wx + ww / 2;
  const cy = wy + wh / 2 - 4;
  const radius = 66;
  const isDawn = Boolean(state.ending);

  ctx.save();
  // Carved dark timber window surround
  ctx.fillStyle = '#1b0f0a';
  drawRoundedRect(ctx, wx - 4, wy - 4, ww + 8, wh + 14, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 165, 200, 0.2)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, wx - 4, wy - 4, ww + 8, wh + 14, 6);
  ctx.stroke();

  // Clip inside moon-gate circle for nocturnal courtyard rain vista
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  // Night sky / dawn sky gradient
  const sky = ctx.createLinearGradient(cx, cy - radius, cx, cy + radius);
  if (isDawn) {
    sky.addColorStop(0, '#1e2c44');
    sky.addColorStop(0.55, '#594b56');
    sky.addColorStop(1, '#cc955b');
  } else {
    sky.addColorStop(0, '#07111f');
    sky.addColorStop(0.55, '#112640');
    sky.addColorStop(1, '#1c3b59');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Soft misty moon halo
  const moonHalo = ctx.createRadialGradient(cx - 18, cy - 26, 4, cx - 18, cy - 26, 54);
  moonHalo.addColorStop(0, isDawn ? 'rgba(255, 224, 168, 0.45)' : 'rgba(182, 224, 255, 0.34)');
  moonHalo.addColorStop(1, 'rgba(120, 180, 230, 0)');
  ctx.fillStyle = moonHalo;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Distant courtyard curled eaves silhouette
  ctx.fillStyle = isDawn ? '#262430' : '#091524';
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy + 28);
  ctx.quadraticCurveTo(cx - 28, cy + 16, cx + 6, cy + 24);
  ctx.quadraticCurveTo(cx + 38, cy + 12, cx + radius, cy + 6);
  ctx.lineTo(cx + radius, cy + radius);
  ctx.lineTo(cx - radius, cy + radius);
  ctx.closePath();
  ctx.fill();

  // Ink-wash swaying bamboo stalks & leaves outside
  const sway = Math.sin(t * 1.35) * 4;
  ctx.strokeStyle = isDawn ? 'rgba(32, 34, 40, 0.72)' : 'rgba(9, 20, 32, 0.85)';
  ctx.lineWidth = 3;
  const stalks = [
    { x: cx - 34, tilt: 10 },
    { x: cx + 22, tilt: -6 },
    { x: cx + 40, tilt: 5 },
  ];
  for (const st of stalks) {
    ctx.beginPath();
    ctx.moveTo(st.x, cy + radius + 4);
    ctx.quadraticCurveTo(st.x + st.tilt * 0.5 + sway * 0.5, cy, st.x + st.tilt + sway, cy - radius);
    ctx.stroke();

    // Bamboo leaf clusters
    ctx.fillStyle = isDawn ? 'rgba(34, 42, 46, 0.7)' : 'rgba(11, 24, 38, 0.82)';
    for (let k = 0; k < 3; k++) {
      const ly = cy - 28 + k * 24;
      const lx = st.x + (st.tilt + sway) * (1 - (ly - (cy - radius)) / (radius * 2));
      ctx.beginPath();
      ctx.ellipse(lx + 11, ly + 2, 12, 2.4, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(lx - 10, ly + 6, 10, 2.2, -0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Diagonal silver rain streaks animated deterministically by state.time
  const rainCount = isDawn ? 14 : 36;
  ctx.lineWidth = 1.1;
  for (let i = 0; i < rainCount; i++) {
    const baseRx = hash01(seed + 31, i * 3) * (radius * 2 + 40) - radius - 20;
    const speed = 95 + hash01(seed + 31, i * 3 + 1) * 70;
    const len = 14 + hash01(seed + 31, i * 3 + 2) * 16;
    const phase = (hash01(seed + 31, i * 3 + 2) * 200 + t * speed) % (radius * 2 + 30);
    const ry = cy - radius - 15 + phase;
    const rx = cx + baseRx - phase * 0.24;
    ctx.strokeStyle = isDawn ? 'rgba(245, 224, 190, 0.28)' : 'rgba(182, 222, 255, 0.46)';
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - len * 0.24, ry + len);
    ctx.stroke();
  }

  // Subtle carved wooden moon-window lattice bars
  ctx.strokeStyle = '#24140d';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  // Inner decorative octagon lattice ring
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer carved circular moon-gate timber rim with cool moonlight highlight
  ctx.strokeStyle = '#3c2416';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = isDawn ? 'rgba(255, 212, 150, 0.48)' : 'rgba(148, 202, 245, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 1.5, -Math.PI * 0.15, Math.PI * 0.72);
  ctx.stroke();

  // Wet wooden window sill beneath with rain-glint highlight
  ctx.fillStyle = '#25150d';
  ctx.fillRect(wx - 8, wy + wh - 6, ww + 16, 16);
  ctx.fillStyle = isDawn ? 'rgba(255, 210, 146, 0.42)' : 'rgba(155, 208, 250, 0.36)';
  ctx.fillRect(wx - 4, wy + wh - 5, ww + 8, 2.5);

  // Atmospheric cool indigo moonlight shaft spilling diagonally into hall
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const spill = ctx.createLinearGradient(cx, cy, cx + 190, cy + 260);
  if (isDawn) {
    spill.addColorStop(0, 'rgba(240, 188, 122, 0.16)');
    spill.addColorStop(1, 'rgba(240, 188, 122, 0)');
  } else {
    spill.addColorStop(0, 'rgba(104, 174, 238, 0.18)');
    spill.addColorStop(1, 'rgba(72, 134, 200, 0)');
  }
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy + 44);
  ctx.lineTo(cx + 56, cy - 30);
  ctx.lineTo(cx + 265, 512);
  ctx.lineTo(cx + 42, 512);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function paintCurioShelf(ctx, state, t) {
  // 博古架: x:776, y:96, w:212, h:216
  const sx = 776;
  const sy = 96;
  const sw = 212;
  const sh = 216;
  const mirrorTaken = Boolean(state.flags && state.flags.collectedMirror);

  ctx.save();
  // Soft shadow behind curio shelf
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fillRect(sx + 6, sy + 6, sw, sh);

  // Dark recessed backing inside curio shelf
  const backGrad = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  backGrad.addColorStop(0, '#120a07');
  backGrad.addColorStop(1, '#1d100a');
  ctx.fillStyle = backGrad;
  ctx.fillRect(sx, sy, sw, sh);

  // Rosewood outer frame
  ctx.strokeStyle = '#4a2917';
  ctx.lineWidth = 6;
  ctx.strokeRect(sx + 3, sy + 3, sw - 6, sh - 6);
  ctx.strokeStyle = 'rgba(240, 180, 96, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(sx + 6, sy + 6, sw - 12, sh - 12);

  // Asymmetric stepped traditional bogujia shelves
  ctx.fillStyle = '#442414';
  // Top horizontal divider (left 2/3)
  ctx.fillRect(sx + 4, sy + 68, 136, 7);
  // Right stepped shelf higher
  ctx.fillRect(sx + 134, sy + 94, 74, 7);
  // Mid-lower divider
  ctx.fillRect(sx + 4, sy + 144, sw - 8, 7);
  // Vertical dividers
  ctx.fillRect(sx + 74, sy + 4, 7, 68);
  ctx.fillRect(sx + 134, sy + 4, 7, 144);
  ctx.fillRect(sx + 98, sy + 144, 7, 68);

  // Highlight upper edges of shelves
  ctx.fillStyle = 'rgba(255, 198, 120, 0.24)';
  ctx.fillRect(sx + 6, sy + 68, 132, 1.5);
  ctx.fillRect(sx + 136, sy + 94, 70, 1.5);
  ctx.fillRect(sx + 6, sy + 144, sw - 12, 1.5);

  // --- Cubby 1 (Top-left): Stacked bound ledgers with an obvious missing ledger gap ---
  const ledgerColors = ['#263a4d', '#31495d', '#243547'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ledgerColors[i];
    ctx.fillRect(sx + 14, sy + 56 - i * 10, 42, 8);
    ctx.fillStyle = '#d6c198';
    ctx.fillRect(sx + 48, sy + 57 - i * 10, 7, 6);
  }
  // Subtle empty gap indicator outline on top-left
  ctx.strokeStyle = 'rgba(255, 208, 132, 0.16)';
  ctx.setLineDash([3, 3]);
  ctx.strokeRect(sx + 16, sy + 18, 44, 16);
  ctx.setLineDash([]);

  // --- Cubby 2 (Top-center): Celadon Plum Vase (梅瓶) ---
  const vx = sx + 106;
  const vy = sy + 68;
  const vaseGrad = ctx.createLinearGradient(vx - 14, vy - 50, vx + 14, vy);
  vaseGrad.addColorStop(0, '#9cd2c0');
  vaseGrad.addColorStop(0.5, '#5b9787');
  vaseGrad.addColorStop(1, '#2d534a');
  ctx.fillStyle = vaseGrad;
  ctx.beginPath();
  ctx.moveTo(vx - 7, vy);
  ctx.bezierCurveTo(vx - 15, vy - 18, vx - 17, vy - 40, vx - 6, vy - 48);
  ctx.lineTo(vx - 5, vy - 55);
  ctx.lineTo(vx + 5, vy - 55);
  ctx.lineTo(vx + 6, vy - 48);
  ctx.bezierCurveTo(vx + 17, vy - 40, vx + 15, vy - 18, vx + 7, vy);
  ctx.closePath();
  ctx.fill();
  // Specular glaze streak
  ctx.strokeStyle = 'rgba(235, 255, 248, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(vx - 7, vy - 42);
  ctx.quadraticCurveTo(vx - 10, vy - 26, vx - 5, vy - 12);
  ctx.stroke();

  // --- Cubby 3 (Top-right): Blue-and-white porcelain ginger jar ---
  const jx = sx + 172;
  const jy = sy + 94;
  ctx.fillStyle = '#dcd9cc';
  ctx.beginPath();
  ctx.ellipse(jx, jy - 22, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#335584';
  ctx.fillRect(jx - 14, jy - 26, 28, 5);
  ctx.beginPath();
  ctx.arc(jx - 5, jy - 16, 4, 0, Math.PI * 2);
  ctx.arc(jx + 6, jy - 18, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4c2c1a';
  ctx.fillRect(jx - 11, jy - 44, 22, 5);

  // --- Cubby 4 (Mid-left): Antique Bronze Mirror (古铜镜) or empty cradle ---
  const mx = sx + 70;
  const my = sy + 114;
  // Wooden mirror stand cradle
  ctx.fillStyle = '#381e11';
  ctx.fillRect(mx - 20, sy + 137, 40, 7);
  ctx.fillRect(mx - 12, sy + 128, 4, 10);
  ctx.fillRect(mx + 8, sy + 128, 4, 10);

  if (!mirrorTaken) {
    // Soft golden sheen behind mirror so player spots it
    const mGlow = ctx.createRadialGradient(mx, my, 4, mx, my, 32);
    mGlow.addColorStop(0, 'rgba(255, 224, 148, 0.38)');
    mGlow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = mGlow;
    ctx.beginPath();
    ctx.arc(mx, my, 32, 0, Math.PI * 2);
    ctx.fill();

    // Chased bronze outer rim
    const rimGrad = ctx.createLinearGradient(mx - 20, my - 20, mx + 20, my + 20);
    rimGrad.addColorStop(0, '#e9bf72');
    rimGrad.addColorStop(0.5, '#9d7236');
    rimGrad.addColorStop(1, '#583d18');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(mx, my, 21, 0, Math.PI * 2);
    ctx.fill();

    // Reflective silver-teal bronze face
    const faceGrad = ctx.createLinearGradient(mx - 15, my - 15, mx + 15, my + 15);
    faceGrad.addColorStop(0, '#eef7f4');
    faceGrad.addColorStop(0.45, '#98bab2');
    faceGrad.addColorStop(1, '#4b6b64');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.arc(mx, my, 16, 0, Math.PI * 2);
    ctx.fill();

    // Diagonal specular reflection glint
    ctx.strokeStyle = 'rgba(255, 255, 245, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(mx - 9, my - 8);
    ctx.lineTo(mx + 5, my - 12);
    ctx.stroke();

    // Red silk tassel draped beside mirror
    ctx.strokeStyle = '#b93228';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx + 18, my + 10);
    ctx.quadraticCurveTo(mx + 26, my + 20, mx + 23, my + 29);
    ctx.stroke();
  } else {
    // Tasteful decorative celadon brush-pot / scroll cylinder (青瓷笔筒) when bronze mirror is already taken
    const cxPot = mx;
    const cyPot = sy + 137;
    // Rolled calligraphy scrolls peeking out of celadon cylinder
    ctx.fillStyle = '#d9c294';
    ctx.save();
    ctx.translate(cxPot - 5, cyPot - 32);
    ctx.rotate(-0.14);
    ctx.fillRect(-3.5, -18, 7, 24);
    ctx.fillStyle = '#992c21';
    ctx.fillRect(-3.5, -10, 7, 3);
    ctx.restore();

    ctx.fillStyle = '#cdb280';
    ctx.save();
    ctx.translate(cxPot + 6, cyPot - 30);
    ctx.rotate(0.16);
    ctx.fillRect(-3.5, -16, 7, 22);
    ctx.fillStyle = '#4e3522';
    ctx.fillRect(-3.5, -16, 7, 2.5);
    ctx.restore();

    // Celadon glazed porcelain cylinder
    const potGrad = ctx.createLinearGradient(cxPot - 14, cyPot - 34, cxPot + 14, cyPot);
    potGrad.addColorStop(0, '#9bd4c0');
    potGrad.addColorStop(0.5, '#599685');
    potGrad.addColorStop(1, '#2c5249');
    ctx.fillStyle = potGrad;
    drawRoundedRect(ctx, cxPot - 13, cyPot - 32, 26, 32, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 255, 246, 0.48)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cxPot - 8, cyPot - 28);
    ctx.lineTo(cxPot - 8, cyPot - 6);
    ctx.stroke();
    // Subtle dark ink mountain stroke on porcelain
    ctx.strokeStyle = 'rgba(24, 52, 46, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cxPot - 9, cyPot - 12);
    ctx.quadraticCurveTo(cxPot - 1, cyPot - 22, cxPot + 8, cyPot - 13);
    ctx.stroke();
  }

  // --- Cubby 5 (Bottom-left): Bronze Tripod Incense Burner (三足铜炉) with rising smoke ---
  const ix = sx + 54;
  const iy = sy + 204;
  ctx.fillStyle = '#6c4d2c';
  ctx.fillRect(ix - 12, iy - 6, 4, 8);
  ctx.fillRect(ix + 8, iy - 6, 4, 8);
  ctx.fillRect(ix - 2, iy - 5, 4, 7);
  const censerGrad = ctx.createLinearGradient(ix - 18, iy - 22, ix + 18, iy - 6);
  censerGrad.addColorStop(0, '#c89b56');
  censerGrad.addColorStop(0.5, '#7a562c');
  censerGrad.addColorStop(1, '#3e2912');
  ctx.fillStyle = censerGrad;
  ctx.beginPath();
  ctx.ellipse(ix, iy - 14, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Handles
  ctx.strokeStyle = '#9f753c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(ix - 18, iy - 16, 4, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ix + 18, iy - 16, 4, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Rising sinuous incense smoke wisps
  ctx.save();
  for (let sIdx = 0; sIdx < 2; sIdx++) {
    ctx.strokeStyle = sIdx === 0 ? 'rgba(232, 224, 212, 0.34)' : 'rgba(204, 212, 224, 0.22)';
    ctx.lineWidth = sIdx === 0 ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(ix + (sIdx - 0.5) * 4, iy - 24);
    for (let step = 1; step <= 7; step++) {
      const syStep = iy - 24 - step * 8.5;
      const sxStep = ix + Math.sin(t * 1.4 + step * 0.7 + sIdx * 2.1) * (4 + step * 1.4);
      ctx.lineTo(sxStep, syStep);
    }
    ctx.stroke();
  }
  ctx.restore();

  // --- Cubby 6 (Bottom-right): Rolled scrolls & lacquered trinket box ---
  ctx.fillStyle = '#5e1f18';
  ctx.fillRect(sx + 122, sy + 184, 52, 24);
  ctx.strokeStyle = '#d4a152';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(sx + 124, sy + 186, 48, 20);
  ctx.fillStyle = '#c8ae7d';
  ctx.fillRect(sx + 126, sy + 174, 44, 7);
  ctx.fillStyle = '#992c21';
  ctx.fillRect(sx + 144, sy + 174, 6, 7);

  ctx.restore();
}

function paintBackDoor(ctx, state, t) {
  // 雕花后房门: x:1022, y:158, w:174, h:294
  const dx = 1022;
  const dy = 158;
  const dw = 174;
  const dh = 294;
  const openAmt = Math.max(0, Math.min(1, state.doorOpenAmount || 0));
  const unlocked = Boolean(state.flags && state.flags.doorUnlocked);

  ctx.save();
  // Plaque above door: 听雨暗库
  const px = dx + 20;
  const py = dy - 34;
  const pw = dw - 40;
  const ph = 28;
  ctx.fillStyle = '#180c08';
  drawRoundedRect(ctx, px, py, pw, ph, 3);
  ctx.fill();
  ctx.strokeStyle = unlocked ? '#7fd6cb' : '#c89548';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, px, py, pw, ph, 3);
  ctx.stroke();
  ctx.font = `700 14px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = unlocked ? '#b8f4eb' : '#f1c676';
  ctx.fillText('听 雨 暗 库', px + pw / 2, py + ph / 2 + 0.5);

  // Heavy outer door jamb frame
  ctx.fillStyle = '#22110b';
  ctx.fillRect(dx - 8, dy - 6, dw + 16, dh + 6);
  ctx.strokeStyle = 'rgba(235, 174, 92, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(dx - 8, dy - 6, dw + 16, dh + 6);

  // Interior glimpse of Room 2 (Vault) glowing cool jade-teal & warm oil lamp
  const vaultGrad = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
  vaultGrad.addColorStop(0, '#0d262b');
  vaultGrad.addColorStop(0.55, '#19454b');
  vaultGrad.addColorStop(1, '#09181d');
  ctx.fillStyle = vaultGrad;
  ctx.fillRect(dx, dy, dw, dh);

  // Warm altar oil-lamp gleam peeking from Room 2
  const lampPeek = ctx.createRadialGradient(dx + dw * 0.58, dy + dh * 0.52, 6, dx + dw * 0.58, dy + dh * 0.52, 110);
  lampPeek.addColorStop(0, 'rgba(255, 210, 118, 0.58)');
  lampPeek.addColorStop(0.4, 'rgba(92, 198, 190, 0.28)');
  lampPeek.addColorStop(1, 'rgba(12, 34, 40, 0)');
  ctx.fillStyle = lampPeek;
  ctx.fillRect(dx, dy, dw, dh);

  // Swinging carved vermilion-mahogany door leaf (foreshortened by openAmt)
  const closedWidth = dw * (1 - openAmt * 0.72);
  const swingLift = openAmt * 12;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx, dy);
  ctx.lineTo(dx + closedWidth, dy + swingLift * 0.5);
  ctx.lineTo(dx + closedWidth, dy + dh - swingLift * 0.4);
  ctx.lineTo(dx, dy + dh);
  ctx.closePath();
  ctx.clip();

  // Vermilion-lacquer & ebony door body with rich mahogany woodgrain
  const doorGrad = ctx.createLinearGradient(dx, dy, dx + closedWidth, dy);
  doorGrad.addColorStop(0, '#581f18');
  doorGrad.addColorStop(0.45, '#411510');
  doorGrad.addColorStop(1, '#260b08');
  ctx.fillStyle = doorGrad;
  ctx.fillRect(dx, dy, dw, dh);

  // Subtle vertical lacquer woodgrain streaks across backroom door
  ctx.strokeStyle = 'rgba(18, 6, 4, 0.34)';
  ctx.lineWidth = 1.2;
  for (let gx = dx + 12; gx < dx + closedWidth - 8; gx += 16) {
    ctx.beginPath();
    ctx.moveTo(gx, dy + 6);
    ctx.lineTo(gx, dy + dh - 6);
    ctx.stroke();
  }

  // Upper carved lattice window panel inside door
  const insetX = dx + 16;
  const insetW = Math.max(12, closedWidth - 32);
  ctx.fillStyle = '#230b08';
  ctx.fillRect(insetX, dy + 18, insetW, 114);
  ctx.strokeStyle = '#7e3627';
  ctx.lineWidth = 3;
  ctx.strokeRect(insetX, dy + 18, insetW, 114);
  // Fretwork lines
  ctx.strokeStyle = 'rgba(238, 180, 98, 0.34)';
  ctx.lineWidth = 1.4;
  for (let gy = dy + 36; gy < dy + 130; gy += 22) {
    ctx.beginPath();
    ctx.moveTo(insetX + 4, gy);
    ctx.lineTo(insetX + insetW - 4, gy);
    ctx.stroke();
  }
  const midDoorX = insetX + insetW / 2;
  ctx.beginPath();
  ctx.moveTo(midDoorX, dy + 22);
  ctx.lineTo(midDoorX, dy + 128);
  ctx.stroke();

  // Lower deeply carved recessed lacquer relief panel with bevel highlights
  ctx.fillStyle = '#2a0d09';
  ctx.fillRect(insetX, dy + 150, insetW, 118);
  ctx.fillStyle = '#1b0705';
  ctx.fillRect(insetX + 8, dy + 158, Math.max(4, insetW - 16), 102);
  ctx.strokeStyle = 'rgba(232, 174, 92, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(insetX, dy + 150, insetW, 118);
  ctx.strokeStyle = 'rgba(246, 198, 114, 0.32)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(insetX + 8, dy + 158, Math.max(4, insetW - 16), 102);
  // Carved inner corner key-fret accents
  if (insetW > 42) {
    ctx.fillStyle = '#c89444';
    ctx.fillRect(insetX + 12, dy + 162, 6, 2);
    ctx.fillRect(insetX + insetW - 18, dy + 162, 6, 2);
    ctx.fillRect(insetX + 12, dy + 254, 6, 2);
    ctx.fillRect(insetX + insetW - 18, dy + 254, 6, 2);
  }

  // Heavy circular brass escutcheon plate & ring-pull
  const handleX = dx + closedWidth * 0.72;
  const handleY = dy + 164;
  const brass = ctx.createRadialGradient(handleX - 3, handleY - 3, 2, handleX, handleY, 16);
  brass.addColorStop(0, '#ffe29a');
  brass.addColorStop(0.55, '#bd8939');
  brass.addColorStop(1, '#5d3e14');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(handleX, handleY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f8d27d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(handleX, handleY + 12, 11, 0, Math.PI * 2);
  ctx.stroke();

  // Antique brass padlock if still locked
  if (!unlocked) {
    ctx.fillStyle = '#d49d45';
    drawRoundedRect(ctx, handleX - 11, handleY + 20, 22, 15, 3);
    ctx.fill();
    ctx.strokeStyle = '#fff0bc';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(handleX - 9, handleY + 22, 18, 11);
    ctx.fillStyle = '#2c1708';
    ctx.fillRect(handleX - 2, handleY + 25, 4, 6);
  }
  ctx.restore();

  // Light spill onto floor from beneath/open crack of Vault door
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const spillAlpha = 0.14 + openAmt * 0.34 + Math.sin(t * 2) * 0.02;
  const floorSpill = ctx.createLinearGradient(dx + dw, dy + dh - 10, dx - 110, 520);
  floorSpill.addColorStop(0, `rgba(110, 224, 212, ${spillAlpha})`);
  floorSpill.addColorStop(0.5, `rgba(245, 198, 114, ${spillAlpha * 0.55})`);
  floorSpill.addColorStop(1, 'rgba(60, 140, 140, 0)');
  ctx.fillStyle = floorSpill;
  ctx.beginPath();
  ctx.moveTo(dx + closedWidth - 4, dy + dh);
  ctx.lineTo(dx + dw, dy + dh);
  ctx.lineTo(dx + dw - 24, 536);
  ctx.lineTo(dx - 88 - openAmt * 60, 536);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function paintMahoganyCounterAndProps(ctx, state, t) {
  // 红木柜台: x:185..985, y:308..438
  const cx = 185;
  const cy = 308;
  const cw = 800;
  const ch = 130;

  ctx.save();
  // Deep cast shadow on timber floor under counter
  const floorShadow = ctx.createLinearGradient(0, cy + ch - 4, 0, cy + ch + 30);
  floorShadow.addColorStop(0, 'rgba(4, 2, 1, 0.78)');
  floorShadow.addColorStop(1, 'rgba(4, 2, 1, 0)');
  ctx.fillStyle = floorShadow;
  ctx.fillRect(cx - 12, cy + ch - 4, cw + 24, 34);

  // Countertop perspective surface (y: 308..392)
  const topGrad = ctx.createLinearGradient(0, cy, 0, cy + 84);
  topGrad.addColorStop(0, '#4d2616');
  topGrad.addColorStop(0.35, '#5f311c');
  topGrad.addColorStop(0.85, '#3d1d10');
  topGrad.addColorStop(1, '#261109');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy);
  ctx.lineTo(cx + cw - 12, cy);
  ctx.lineTo(cx + cw + 4, cy + 84);
  ctx.lineTo(cx - 4, cy + 84);
  ctx.closePath();
  ctx.fill();

  // Subtle horizontal polished mahogany woodgrain lines across countertop
  ctx.strokeStyle = 'rgba(24, 9, 4, 0.28)';
  ctx.lineWidth = 1.1;
  for (let wy = cy + 12; wy < cy + 78; wy += 12) {
    ctx.beginPath();
    ctx.moveTo(cx + 8, wy);
    ctx.bezierCurveTo(cx + cw * 0.33, wy + 2, cx + cw * 0.66, wy - 2, cx + cw - 8, wy);
    ctx.stroke();
  }

  // Warm lantern specular reflection across polished mahogany countertop
  const sheen = ctx.createRadialGradient(560, cy + 36, 16, 560, cy + 36, 320);
  sheen.addColorStop(0, 'rgba(255, 214, 134, 0.28)');
  sheen.addColorStop(0.55, 'rgba(235, 152, 66, 0.12)');
  sheen.addColorStop(1, 'rgba(235, 152, 66, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx, cy, cw, 84);

  // Beveled front edge trim of countertop
  ctx.fillStyle = '#2d150c';
  ctx.fillRect(cx - 6, cy + 82, cw + 12, 11);
  ctx.fillStyle = 'rgba(255, 210, 134, 0.42)';
  ctx.fillRect(cx - 4, cy + 82, cw + 8, 2.2);

  // Vertical carved mahogany front face (y: 393..438)
  const faceGrad = ctx.createLinearGradient(0, cy + 93, 0, cy + ch);
  faceGrad.addColorStop(0, '#32170d');
  faceGrad.addColorStop(0.5, '#251009');
  faceGrad.addColorStop(1, '#140804');
  ctx.fillStyle = faceGrad;
  ctx.fillRect(cx, cy + 93, cw, ch - 93);

  // Deep recessed carved lacquer panels with bevel shadows, inner gold molding & brass corner mounts
  const panelCount = 4;
  const pw = (cw - 50) / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const px = cx + 16 + i * (pw + 6);
    const py = cy + 99;
    const ph = 32;
    // Outer shadow recess
    ctx.fillStyle = '#140804';
    ctx.fillRect(px, py, pw, ph);
    // Inner raised carved medallion panel
    const innerG = ctx.createLinearGradient(px, py, px, py + ph);
    innerG.addColorStop(0, '#2e140b');
    innerG.addColorStop(1, '#1a0a05');
    ctx.fillStyle = innerG;
    ctx.fillRect(px + 5, py + 4, pw - 10, ph - 8);
    // Subtle mahogany woodgrain line inside panel
    ctx.strokeStyle = 'rgba(255, 198, 120, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 14);
    ctx.lineTo(px + pw - 8, py + 14);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(232, 174, 90, 0.44)';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(246, 200, 118, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 5, py + 4, pw - 10, ph - 8);

    // Gleaming brass corner brackets
    ctx.fillStyle = '#d9a44e';
    ctx.fillRect(px - 1, py - 1, 8, 2.5);
    ctx.fillRect(px - 1, py - 1, 2.5, 8);
    ctx.fillRect(px + pw - 7, py - 1, 8, 2.5);
    ctx.fillRect(px + pw - 1.5, py - 1, 2.5, 8);
    ctx.fillRect(px - 1, py + ph - 1.5, 8, 2.5);
    ctx.fillRect(px + pw - 7, py + ph - 1.5, 8, 2.5);
  }

  // --- Side Counter Prop Left: Carved Wooden Abacus (算盘) ---
  paintAbacus(ctx, 212, 338);

  // --- Side Counter Prop Right: Inkstone & Brush Rack ---
  paintInkstoneAndBrushes(ctx, 816, 330);

  // --- Focal Counter Object 1: 朱砂印盒 (seal_box: x:374, y:322, w:108, h:68) ---
  paintSealBox(ctx, 424, 356);

  // --- Focal Counter Object 2: 泛黄当票 (ticket: x:498, y:320, w:122, h:72) ---
  paintPawnTicketOnCounter(ctx, 558, 354, Boolean(state.flags && state.flags.cinnabarUsedOnTicket), t);

  // --- Focal Counter Object 3: 青白玉佩 (jade: x:640, y:316, w:118, h:76) ---
  paintJadePendantOnCounter(ctx, 698, 352, t);

  ctx.restore();
}

function paintAbacus(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 3, y + 4, 88, 34);
  ctx.fillStyle = '#2d160c';
  ctx.fillRect(x, y, 88, 34);
  ctx.strokeStyle = '#9a6834';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, 86, 32);
  // Divider bar
  ctx.fillStyle = '#5a321b';
  ctx.fillRect(x + 2, y + 11, 84, 3);
  // Rods & beads
  for (let i = 0; i < 8; i++) {
    const rx = x + 9 + i * 10;
    ctx.strokeStyle = '#8b6a48';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, y + 2);
    ctx.lineTo(rx, y + 32);
    ctx.stroke();

    ctx.fillStyle = '#d39a4b';
    ctx.beginPath();
    ctx.ellipse(rx, y + 6 + (i % 2) * 2, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(rx, y + 18 + (i % 3) * 3, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(rx, y + 27, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintInkstoneAndBrushes(ctx, x, y) {
  ctx.save();
  // She-slate inkstone
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  drawRoundedRect(ctx, x + 3, y + 14, 58, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#1e2124';
  drawRoundedRect(ctx, x, y + 10, 58, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#525860';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, x + 2, y + 12, 54, 30, 5);
  ctx.stroke();
  // Glossy ink pool
  ctx.fillStyle = '#090b0d';
  ctx.beginPath();
  ctx.ellipse(x + 24, y + 27, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 210, 235, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 20, y + 24, 6, 2.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Calligraphy brush resting diagonally
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(x + 42, y + 40);
  ctx.lineTo(x + 108, y + 18);
  ctx.stroke();
  ctx.fillStyle = '#171310';
  ctx.beginPath();
  ctx.moveTo(x + 42, y + 40);
  ctx.lineTo(x + 31, y + 44);
  ctx.lineTo(x + 39, y + 36);
  ctx.closePath();
  ctx.fill();

  // Small gleaming brass counter bell
  const bx = x + 122;
  const by = y + 34;
  const bellGrad = ctx.createRadialGradient(bx - 4, by - 8, 2, bx, by - 4, 15);
  bellGrad.addColorStop(0, '#fff0b2');
  bellGrad.addColorStop(0.55, '#c9933c');
  bellGrad.addColorStop(1, '#5c3c12');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.arc(bx, by, 13, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38210b';
  ctx.fillRect(bx - 15, by, 30, 4);
  ctx.fillStyle = '#ffe59c';
  ctx.beginPath();
  ctx.arc(bx, by - 14, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintSealBox(ctx, cx, cy) {
  ctx.save();
  // Soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 12, 34, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tilted blue-and-white porcelain lid resting behind-left
  ctx.fillStyle = '#dce4ea';
  ctx.beginPath();
  ctx.ellipse(cx - 24, cy - 10, 17, 11, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#305487';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx - 24, cy - 10, 13, 8, -0.35, 0, Math.PI * 2);
  ctx.stroke();

  // Main porcelain bowl body
  const bowlGrad = ctx.createLinearGradient(cx - 24, cy - 4, cx + 24, cy + 14);
  bowlGrad.addColorStop(0, '#eef2f5');
  bowlGrad.addColorStop(0.65, '#c4cfd8');
  bowlGrad.addColorStop(1, '#7a8a98');
  ctx.fillStyle = bowlGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d4e80';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6, 22, 11, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Vivid vermilion cinnabar paste inside
  const pasteGrad = ctx.createRadialGradient(cx - 4, cy - 1, 2, cx, cy + 1, 18);
  pasteGrad.addColorStop(0, '#ff6852');
  pasteGrad.addColorStop(0.55, '#d93829');
  pasteGrad.addColorStop(1, '#8c1710');
  ctx.fillStyle = pasteGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved brass-and-jade seal stick resting on right
  ctx.fillStyle = '#cfa052';
  ctx.fillRect(cx + 25, cy - 12, 12, 26);
  ctx.fillStyle = '#fff0bc';
  ctx.fillRect(cx + 27, cy - 10, 3, 22);
  ctx.fillStyle = '#b92b20';
  ctx.fillRect(cx + 25, cy + 11, 12, 3);
  ctx.restore();
}

function paintPawnTicketOnCounter(ctx, cx, cy, enhanced, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.07);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fillRect(-46, -24, 96, 54);

  // Aged mulberry paper pawn ticket
  const paper = ctx.createLinearGradient(-48, -26, 48, 26);
  paper.addColorStop(0, '#ecdab2');
  paper.addColorStop(0.55, '#d6bc8a');
  paper.addColorStop(1, '#b99964');
  ctx.fillStyle = paper;
  ctx.fillRect(-48, -26, 96, 52);

  // Red ruled frame inside ticket
  ctx.strokeStyle = 'rgba(155, 42, 30, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-42, -21, 84, 42);

  // Miniature calligraphic columns
  ctx.strokeStyle = 'rgba(42, 28, 18, 0.72)';
  ctx.lineWidth = 1.4;
  for (let col = -30; col <= 30; col += 12) {
    ctx.beginPath();
    ctx.moveTo(col, -16);
    ctx.lineTo(col, 14 - (Math.abs(col) % 9));
    ctx.stroke();
  }

  // Vermilion pawnshop stamp
  ctx.fillStyle = 'rgba(186, 38, 28, 0.85)';
  ctx.fillRect(-38, 4, 14, 14);
  ctx.strokeStyle = '#f3d8b8';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(-36, 6, 10, 10);

  // Brass paperweight bar across top-right corner
  const bar = ctx.createLinearGradient(16, -28, 42, -20);
  bar.addColorStop(0, '#f5d280');
  bar.addColorStop(1, '#9d6c26');
  ctx.fillStyle = bar;
  ctx.fillRect(14, -27, 32, 7);

  // Glowing crimson-gold hidden watermark if cinnabar was applied!
  if (enhanced) {
    const pulse = 0.65 + 0.35 * Math.sin(t * 3.4);
    ctx.save();
    const glow = ctx.createRadialGradient(4, 0, 4, 4, 0, 42);
    glow.addColorStop(0, `rgba(255, 92, 62, ${0.55 * pulse})`);
    glow.addColorStop(0.6, `rgba(255, 196, 92, ${0.26 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 92, 62, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-46, -25, 92, 50);

    ctx.font = `700 13px ${SERIF_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(218, 32, 20, ${0.85 + 0.15 * pulse})`;
    ctx.fillText('暗库 · 双鲤', 4, 1);
    ctx.restore();
  }

  ctx.restore();
}

function paintJadePendantOnCounter(ctx, cx, cy, t) {
  ctx.save();
  // Dark plum velvet appraisal cloth
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  drawRoundedRect(ctx, cx - 48, cy - 22, 96, 52, 6);
  ctx.fill();
  const cloth = ctx.createLinearGradient(cx - 48, cy - 24, cx + 48, cy + 28);
  cloth.addColorStop(0, '#361b2e');
  cloth.addColorStop(1, '#1e0e1b');
  ctx.fillStyle = cloth;
  drawRoundedRect(ctx, cx - 50, cy - 25, 96, 50, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 174, 98, 0.36)';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, cx - 47, cy - 22, 90, 44, 4);
  ctx.stroke();

  // Translucent celadon-jade glow beneath pendant
  const pulse = 0.72 + 0.28 * Math.sin(t * 2.5);
  const jadeGlow = ctx.createRadialGradient(cx - 8, cy, 4, cx - 8, cy, 34);
  jadeGlow.addColorStop(0, `rgba(165, 240, 212, ${0.42 * pulse})`);
  jadeGlow.addColorStop(1, 'rgba(130, 215, 190, 0)');
  ctx.fillStyle = jadeGlow;
  ctx.beginPath();
  ctx.arc(cx - 8, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted half-carp celadon jade pendant
  const jg = ctx.createLinearGradient(cx - 32, cy - 16, cx + 10, cy + 16);
  jg.addColorStop(0, '#eefbf5');
  jg.addColorStop(0.45, '#a6dec9');
  jg.addColorStop(1, '#589d88');
  ctx.fillStyle = jg;
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy + 6);
  ctx.bezierCurveTo(cx - 32, cy - 12, cx - 10, cy - 20, cx + 8, cy - 8);
  ctx.bezierCurveTo(cx + 14, cy - 2, cx + 8, cy + 14, cx - 10, cy + 15);
  ctx.bezierCurveTo(cx - 18, cy + 15, cx - 22, cy + 10, cx - 28, cy + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e7fbf2';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Carved carp eye & scale arcs
  ctx.fillStyle = '#2d5c4e';
  ctx.beginPath();
  ctx.arc(cx - 17, cy - 3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(45, 92, 78, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx - 8, cy, 5, -0.8, 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 2, cy + 1, 5, -0.8, 0.8);
  ctx.stroke();

  // Braided crimson silk tassel cord
  ctx.strokeStyle = '#c43227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy + 6);
  ctx.quadraticCurveTo(cx - 38, cy + 12, cx - 42, cy + 4);
  ctx.stroke();

  // Gleaming brass jeweler's loupe resting on right edge of cloth
  const lx = cx + 26;
  const ly = cy + 3;
  ctx.strokeStyle = '#e8ba62';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(lx, ly, 11, 0, Math.PI * 2);
  ctx.stroke();
  const lens = ctx.createRadialGradient(lx - 3, ly - 3, 1, lx, ly, 10);
  lens.addColorStop(0, 'rgba(235, 252, 255, 0.65)');
  lens.addColorStop(1, 'rgba(130, 188, 200, 0.22)');
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(lx, ly, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b98331';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lx + 8, ly + 8);
  ctx.lineTo(lx + 18, ly + 18);
  ctx.stroke();

  ctx.restore();
}

function paintTimberFloor(ctx, state) {
  // Foreground timber floorboards: y: 438..542
  const fy = 438;
  const fh = 104;

  const floorGrad = ctx.createLinearGradient(0, fy, 0, fy + fh);
  floorGrad.addColorStop(0, '#140b07');
  floorGrad.addColorStop(0.35, '#25140c');
  floorGrad.addColorStop(1, '#150b07');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, fy, 1280, fh);

  // Subtle horizontal board joints
  ctx.strokeStyle = 'rgba(6, 3, 2, 0.55)';
  ctx.lineWidth = 1.4;
  const rows = [454, 474, 498, 524];
  for (const ry of rows) {
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(1280, ry);
    ctx.stroke();
  }

  // Perspective plank seams converging toward vanishing point (640, 260)
  for (let i = -7; i <= 7; i++) {
    const bx = 640 + i * 115;
    const tx = 640 + i * 76;
    ctx.strokeStyle = 'rgba(8, 4, 2, 0.45)';
    ctx.beginPath();
    ctx.moveTo(tx, fy);
    ctx.lineTo(bx, fy + fh);
    ctx.stroke();
  }

  // Soft blue-indigo rainwater reflections on dark timber floorboards beneath moon-gate window!
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rainPool = ctx.createRadialGradient(132, 488, 12, 140, 492, 165);
  rainPool.addColorStop(0, state.ending ? 'rgba(235, 186, 124, 0.24)' : 'rgba(108, 178, 242, 0.28)');
  rainPool.addColorStop(0.55, state.ending ? 'rgba(182, 134, 86, 0.1)' : 'rgba(62, 126, 196, 0.14)');
  rainPool.addColorStop(1, 'rgba(32, 74, 130, 0)');
  ctx.fillStyle = rainPool;
  ctx.beginPath();
  ctx.ellipse(140, 492, 165, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shimmering wet plank specular streaks catching the cool moon-window light
  ctx.strokeStyle = state.ending ? 'rgba(255, 224, 168, 0.18)' : 'rgba(156, 214, 255, 0.24)';
  ctx.lineWidth = 1.4;
  const glints = [
    [54, 464, 138],
    [82, 482, 184],
    [42, 504, 152],
    [108, 520, 218],
  ];
  for (const [gx1, gy, gx2] of glints) {
    ctx.beginPath();
    ctx.moveTo(gx1, gy);
    ctx.lineTo(gx2, gy);
    ctx.stroke();
  }

  // Warm lantern reflection pools on polished wood floor
  const pools = [
    { x: 325, y: 486, rx: 145, ry: 32, a: 0.16 },
    { x: 560, y: 492, rx: 198, ry: 38, a: 0.19 },
    { x: 775, y: 486, rx: 145, ry: 30, a: 0.15 },
  ];
  for (const p of pools) {
    const g = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, p.rx);
    g.addColorStop(0, `rgba(255, 190, 96, ${p.a})`);
    g.addColorStop(1, 'rgba(255, 170, 70, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle damp rainwater footprints leading from left doorway/window toward counter
  ctx.fillStyle = 'rgba(135, 185, 225, 0.11)';
  const prints = [
    [138, 488, -0.2],
    [172, 476, 0.1],
    [206, 484, -0.15],
    [244, 472, 0.12],
  ];
  for (const [px, py, rot] of prints) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function paintHangingLanternsAndBeams(ctx, state, seed, t) {
  const lanterns = [
    { x: 295, topY: 78, len: 30, scale: 0.96, phase: 0.2 },
    { x: 542, topY: 84, len: 36, scale: 1.06, phase: 1.8 },
    { x: 745, topY: 78, len: 32, scale: 0.94, phase: 3.1 },
  ];

  for (const lan of lanterns) {
    const sway = Math.sin(t * 1.15 + lan.phase) * 0.032;
    const flicker = 0.94 + 0.06 * Math.sin(t * 5.2 + lan.phase * 2.3);

    // Volumetric warm amber light cone + lush radial lantern bloom halo
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lx = lan.x + Math.sin(sway) * 44;
    const ly = lan.topY + lan.len + 28 * lan.scale;

    // Wide soft atmospheric amber bloom halo around lantern body
    const bloom = ctx.createRadialGradient(lx, ly, 8, lx, ly, 168 * lan.scale);
    bloom.addColorStop(0, `rgba(255, 240, 178, ${0.46 * flicker})`);
    bloom.addColorStop(0.32, `rgba(255, 182, 76, ${0.24 * flicker})`);
    bloom.addColorStop(0.68, `rgba(218, 108, 28, ${0.09 * flicker})`);
    bloom.addColorStop(1, 'rgba(180, 76, 16, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(lx, ly, 168 * lan.scale, 0, Math.PI * 2);
    ctx.fill();

    const cone = ctx.createRadialGradient(lx, ly, 10, lx, ly + 100, 265 * lan.scale);
    cone.addColorStop(0, `rgba(255, 226, 152, ${0.38 * flicker})`);
    cone.addColorStop(0.35, `rgba(255, 170, 70, ${0.2 * flicker})`);
    cone.addColorStop(0.75, `rgba(218, 102, 28, ${0.07 * flicker})`);
    cone.addColorStop(1, 'rgba(200, 90, 20, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lx - 34, ly - 10);
    ctx.lineTo(lx + 34, ly - 10);
    ctx.lineTo(lx + 215 * lan.scale, 520);
    ctx.lineTo(lx - 215 * lan.scale, 520);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Hanging lantern body
    ctx.save();
    ctx.translate(lan.x, lan.topY);
    ctx.rotate(sway);
    ctx.scale(lan.scale, lan.scale);

    // Suspension chain
    ctx.strokeStyle = '#5f3b1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, lan.len);
    ctx.stroke();

    const bodyTop = lan.len;
    const bw = 40;
    const bh = 52;

    // Glowing silk lantern interior
    const silk = ctx.createRadialGradient(0, bodyTop + bh * 0.5, 4, 0, bodyTop + bh * 0.5, 32);
    silk.addColorStop(0, '#fff7d6');
    silk.addColorStop(0.45, '#ffbe59');
    silk.addColorStop(0.85, '#d46d22');
    silk.addColorStop(1, '#7a300d');
    ctx.fillStyle = silk;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.36, bodyTop + 6);
    ctx.lineTo(bw * 0.36, bodyTop + 6);
    ctx.lineTo(bw * 0.5, bodyTop + bh * 0.5);
    ctx.lineTo(bw * 0.36, bodyTop + bh - 6);
    ctx.lineTo(-bw * 0.36, bodyTop + bh - 6);
    ctx.lineTo(-bw * 0.5, bodyTop + bh * 0.5);
    ctx.closePath();
    ctx.fill();

    // Subtle ink plum-twig painted on silk panel
    ctx.strokeStyle = 'rgba(65, 28, 12, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, bodyTop + 34);
    ctx.quadraticCurveTo(0, bodyTop + 26, 8, bodyTop + 18);
    ctx.stroke();

    // Teak octagonal frame caps & ribs
    ctx.strokeStyle = '#2d160c';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, bodyTop + 6);
    ctx.lineTo(-10, bodyTop + bh - 6);
    ctx.moveTo(8, bodyTop + 6);
    ctx.lineTo(10, bodyTop + bh - 6);
    ctx.stroke();

    // Top & bottom carved wooden caps
    ctx.fillStyle = '#241109';
    ctx.fillRect(-16, bodyTop + 1, 32, 6);
    ctx.fillRect(-14, bodyTop + bh - 6, 28, 6);
    ctx.fillStyle = '#d49a45';
    ctx.fillRect(-14, bodyTop + 2, 28, 1.5);

    // Crimson silk tassel beneath lantern
    ctx.strokeStyle = '#c42d22';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, bodyTop + bh);
    ctx.lineTo(0, bodyTop + bh + 18);
    ctx.stroke();
    ctx.fillStyle = '#e4af52';
    ctx.beginPath();
    ctx.arc(0, bodyTop + bh + 4, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Floating golden dust motes drifting across the warm lantern cones
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const baseX = 210 + hash01(seed + 91, i * 3) * 760;
    const baseY = 120 + hash01(seed + 91, i * 3 + 1) * 320;
    const r = 0.8 + hash01(seed + 91, i * 3 + 2) * 1.6;
    const mx = baseX + Math.sin(t * 0.55 + i * 1.3) * 14;
    const my = baseY + Math.cos(t * 0.42 + i * 0.9) * 9;
    const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.1 + i));
    ctx.fillStyle = `rgba(255, 224, 152, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintAtmosphereFinish(ctx, state, seed) {
  // Subtle rice-paper / warm silk grain overlay
  const grain = getPaperGrainCanvas(seed);
  if (grain) {
    ctx.save();
    const pattern = ctx.createPattern(grain, 'repeat');
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 46, 1280, 496);
    }
    ctx.restore();
  }

  // Painterly chiaroscuro vignette framing the playable viewport
  const vig = ctx.createRadialGradient(640, 290, 320, 640, 290, 760);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.76, 'rgba(6, 3, 2, 0.16)');
  vig.addColorStop(1, 'rgba(4, 2, 1, 0.56)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 46, 1280, 496);
}

export function paintFrontHall(ctx, state = {}) {
  const seed = (state.seed || 1) | 0;
  const t = typeof state.time === 'number' ? state.time : 0;

  ctx.save();
  // Clip cleanly to scene viewport (y: 46..542)
  ctx.beginPath();
  ctx.rect(0, 46, 1280, 496);
  ctx.clip();

  paintBackWallAndBeams(ctx, state, seed, t);
  paintMoonWindow(ctx, state, seed, t);
  paintCurioShelf(ctx, state, t);
  paintBackDoor(ctx, state, t);
  paintTimberFloor(ctx, state);
  paintMahoganyCounterAndProps(ctx, state, t);
  paintHangingLanternsAndBeams(ctx, state, seed, t);
  paintAtmosphereFinish(ctx, state, seed);

  ctx.restore();
}

export { SERIF_FONT, SANS_FONT };
