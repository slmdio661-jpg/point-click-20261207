/**
 * scene-painter.js
 * Pure Canvas 2D hand-painted Chinese midnight pawnshop ("深夜当铺 · 听雨典当行")
 * and luminous diegetic hotspot overlays. Zero external assets or network URLs.
 */

const SERIF_FONT = '"Noto Serif CJK SC", "Songti SC", "STSong", serif';
const SANS_FONT = '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';

const CORE_HOTSPOTS = [
  {
    id: 'ticket',
    label: '当票',
    x: 380,
    y: 318,
    w: 120,
    h: 72,
    anchorX: 440,
    anchorY: 354,
    tagX: 440,
    tagY: 294,
    tone: 'gold',
  },
  {
    id: 'jade',
    label: '玉佩',
    x: 585,
    y: 312,
    w: 120,
    h: 76,
    anchorX: 645,
    anchorY: 350,
    tagX: 645,
    tagY: 288,
    tone: 'jade',
  },
  {
    id: 'door',
    label: '后房门',
    x: 1015,
    y: 175,
    w: 165,
    h: 275,
    anchorX: 1098,
    anchorY: 312,
    tagX: 1098,
    tagY: 150,
    tone: 'gold',
  },
];

const SECONDARY_HOTSPOTS = [
  { id: 'pawnbroker', label: '沈素秋', x: 205, y: 145, w: 165, h: 220, tagX: 288, tagY: 132 },
  { id: 'shelf', label: '博古架', x: 735, y: 110, w: 235, h: 210, tagX: 852, tagY: 96 },
  { id: 'window', label: '月洞雨窗', x: 52, y: 82, w: 148, h: 175, tagX: 126, tagY: 70 },
];

function seededNoise(seed, index) {
  let x = Math.imul((seed | 0) + 1013904223, 1664525) ^ Math.imul(index + 1, 2246822519);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawWallsAndArchitecture(ctx, dawnFactor) {
  // Deep midnight indigo-lacquer back wall, warming subtly at dawn
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 460);
  if (dawnFactor > 0.01) {
    wallGrad.addColorStop(0, '#131626');
    wallGrad.addColorStop(0.42, '#221b26');
    wallGrad.addColorStop(0.82, '#2b1e1d');
    wallGrad.addColorStop(1, '#1b1212');
  } else {
    wallGrad.addColorStop(0, '#0a0d17');
    wallGrad.addColorStop(0.38, '#14121b');
    wallGrad.addColorStop(0.78, '#1e1516');
    wallGrad.addColorStop(1, '#130c0d');
  }
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 1280, 456);

  // Subtle vertical wood paneling & aged wallpaper texture
  for (let x = 0; x < 1280; x += 48) {
    ctx.fillStyle = x % 96 === 0 ? 'rgba(255, 220, 170, 0.018)' : 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(x, 42, 2, 412);
  }

  // Carved horizontal wainscot dado rail
  ctx.fillStyle = '#241512';
  ctx.fillRect(0, 318, 1280, 136);
  ctx.fillStyle = '#392119';
  ctx.fillRect(0, 314, 1280, 7);
  ctx.fillStyle = 'rgba(235, 185, 110, 0.16)';
  ctx.fillRect(0, 315, 1280, 1.5);

  // Subtle geometric lattice screen behind left-center wall
  ctx.save();
  ctx.strokeStyle = 'rgba(130, 88, 52, 0.16)';
  ctx.lineWidth = 1.5;
  for (let gx = 220; gx <= 710; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx, 60);
    ctx.lineTo(gx, 314);
    ctx.stroke();
  }
  for (let gy = 86; gy <= 290; gy += 44) {
    ctx.beginPath();
    ctx.moveTo(220, gy);
    ctx.lineTo(710, gy);
    ctx.stroke();
  }
  // Traditional fretwork medallions at center back wall
  ctx.strokeStyle = 'rgba(218, 165, 92, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(365, 88, 250, 185);
  ctx.strokeRect(375, 98, 230, 165);
  ctx.restore();

  // Hanging calligraphy plaque on back wall ("听雨典当")
  ctx.save();
  const px = 420;
  const py = 104;
  const pw = 148;
  const ph = 46;
  const plaqueGrad = ctx.createLinearGradient(px, py, px, py + ph);
  plaqueGrad.addColorStop(0, '#2a1510');
  plaqueGrad.addColorStop(1, '#160a08');
  ctx.fillStyle = plaqueGrad;
  drawRoundedRect(ctx, px, py, pw, ph, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(216, 168, 92, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216, 168, 92, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 4, py + 4, pw - 8, ph - 8);
  ctx.fillStyle = 'rgba(241, 206, 138, 0.72)';
  ctx.font = `700 20px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('听 雨 典 当', px + pw * 0.5, py + ph * 0.52);
  ctx.restore();

  // Heavy overhead ceiling timber rafters & carved brackets
  const beamGrad = ctx.createLinearGradient(0, 0, 0, 56);
  beamGrad.addColorStop(0, '#120a09');
  beamGrad.addColorStop(0.65, '#251410');
  beamGrad.addColorStop(1, '#140b09');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(0, 0, 1280, 44);
  ctx.fillStyle = 'rgba(235, 178, 102, 0.22)';
  ctx.fillRect(0, 42, 1280, 2);

  // Structural vertical pillars
  const pillars = [0, 206, 712, 982, 1252];
  for (const pilX of pillars) {
    const pilW = pilX === 0 || pilX === 1252 ? 28 : 22;
    const pGrad = ctx.createLinearGradient(pilX, 0, pilX + pilW, 0);
    pGrad.addColorStop(0, '#100807');
    pGrad.addColorStop(0.45, '#331c15');
    pGrad.addColorStop(0.7, '#22120e');
    pGrad.addColorStop(1, '#0d0605');
    ctx.fillStyle = pGrad;
    ctx.fillRect(pilX, 36, pilW, 420);
    // Brass corner bracket at top of pillar
    ctx.fillStyle = 'rgba(212, 162, 84, 0.35)';
    ctx.fillRect(pilX + 2, 46, pilW - 4, 6);
  }
}

function drawMoonGateWindow(ctx, state, dawnFactor) {
  const cx = 126;
  const cy = 170;
  const radius = 72;
  const t = state.time || 0;
  const seed = state.seed || 1;

  ctx.save();
  // Outer carved circular wood molding
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 11, 0, Math.PI * 2);
  const frameGrad = ctx.createRadialGradient(cx - 10, cy - 10, radius - 4, cx, cy, radius + 14);
  frameGrad.addColorStop(0, '#4f2c1f');
  frameGrad.addColorStop(0.65, '#2c1711');
  frameGrad.addColorStop(1, '#120807');
  ctx.fillStyle = frameGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(222, 172, 96, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Clip inside circular moon-gate window
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  // Sky backdrop: midnight indigo rain OR soft amber-rose dawn in ending
  const skyGrad = ctx.createLinearGradient(cx, cy - radius, cx, cy + radius);
  if (dawnFactor > 0.01) {
    skyGrad.addColorStop(0, '#1f2e4f');
    skyGrad.addColorStop(0.45, '#524f74');
    skyGrad.addColorStop(0.75, '#c98862');
    skyGrad.addColorStop(1, '#f4cf8d');
  } else {
    skyGrad.addColorStop(0, '#0a162a');
    skyGrad.addColorStop(0.55, '#132743');
    skyGrad.addColorStop(1, '#1e3958');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Misty moon / dawn sun glow
  const moonX = dawnFactor > 0.01 ? cx + 12 : cx - 18;
  const moonY = dawnFactor > 0.01 ? cy + 28 : cy - 22;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 58);
  if (dawnFactor > 0.01) {
    moonHalo.addColorStop(0, 'rgba(255, 238, 192, 0.92)');
    moonHalo.addColorStop(0.4, 'rgba(246, 182, 108, 0.5)');
    moonHalo.addColorStop(1, 'rgba(246, 182, 108, 0)');
  } else {
    moonHalo.addColorStop(0, 'rgba(232, 244, 255, 0.88)');
    moonHalo.addColorStop(0.32, 'rgba(155, 198, 238, 0.34)');
    moonHalo.addColorStop(1, 'rgba(92, 148, 205, 0)');
  }
  ctx.fillStyle = moonHalo;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.beginPath();
  ctx.arc(moonX, moonY, dawnFactor > 0.01 ? 16 : 18, 0, Math.PI * 2);
  ctx.fillStyle = dawnFactor > 0.01 ? '#fff1cb' : '#e6f2ff';
  ctx.fill();

  // Distant ink-wash rooftop eaves outside window
  ctx.fillStyle = dawnFactor > 0.01 ? 'rgba(34, 28, 42, 0.72)' : 'rgba(7, 15, 27, 0.84)';
  ctx.beginPath();
  ctx.moveTo(cx - radius - 4, cy + 54);
  ctx.quadraticCurveTo(cx - 20, cy + 36, cx + 18, cy + 44);
  ctx.quadraticCurveTo(cx + 52, cy + 30, cx + radius + 4, cy + 48);
  ctx.lineTo(cx + radius + 4, cy + radius + 4);
  ctx.lineTo(cx - radius - 4, cy + radius + 4);
  ctx.closePath();
  ctx.fill();

  // Ink-wash bamboo stalks & leaves swaying outside
  const sway = Math.sin(t * 1.1) * 2.5;
  ctx.strokeStyle = dawnFactor > 0.01 ? 'rgba(28, 24, 34, 0.78)' : 'rgba(6, 14, 24, 0.86)';
  ctx.lineWidth = 3;
  const stalks = [
    { x0: cx + 34, x1: cx + 22 + sway, y0: cy + radius + 4, y1: cy - 42 },
    { x0: cx + 52, x1: cx + 44 + sway * 1.2, y0: cy + radius + 4, y1: cy - 26 },
    { x0: cx - 54, x1: cx - 40 + sway * 0.8, y0: cy + radius + 4, y1: cy - 12 },
  ];
  for (const s of stalks) {
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) * 0.5 + 4, (s.y0 + s.y1) * 0.5, s.x1, s.y1);
    ctx.stroke();
  }
  // Bamboo leaf clusters
  const leaves = [
    [cx + 25 + sway, cy - 24, -0.5, 22],
    [cx + 26 + sway, cy - 16, -0.85, 19],
    [cx + 30 + sway, cy - 4, -0.35, 21],
    [cx + 42 + sway, cy + 6, -0.65, 20],
    [cx - 42 + sway * 0.8, cy + 4, 0.5, 20],
    [cx - 46 + sway * 0.8, cy + 16, 0.8, 17],
  ];
  ctx.fillStyle = dawnFactor > 0.01 ? 'rgba(30, 26, 36, 0.8)' : 'rgba(5, 12, 22, 0.9)';
  for (const [lx, ly, ang, len] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -4, len, 0);
    ctx.quadraticCurveTo(len * 0.5, 4, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  // Slanted silver rain streaks (lighter & fading during dawn ending)
  const rainCount = dawnFactor > 0.01 ? 8 : 34;
  ctx.strokeStyle = dawnFactor > 0.01 ? 'rgba(255, 232, 190, 0.28)' : 'rgba(198, 226, 255, 0.42)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < rainCount; i++) {
    const rx = cx - radius + seededNoise(seed + 11, i) * radius * 2;
    const ry =
      cy -
      radius +
      ((seededNoise(seed + 29, i) * radius * 2 + t * 145) % (radius * 2 + 24)) -
      12;
    const len = 14 + seededNoise(seed + 41, i) * 14;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - len * 0.28, ry + len);
    ctx.stroke();
  }

  // Traditional wooden lattice bars inside circular window
  ctx.strokeStyle = '#24130f';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy + 20);
  ctx.lineTo(cx + radius, cy + 20);
  ctx.moveTo(cx - 24, cy - radius);
  ctx.lineTo(cx - 24, cy + radius);
  ctx.moveTo(cx + 26, cy - radius);
  ctx.lineTo(cx + 26, cy + radius);
  ctx.stroke();

  // Delicate inner rim light
  ctx.strokeStyle = dawnFactor > 0.01 ? 'rgba(255, 215, 145, 0.45)' : 'rgba(162, 206, 245, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Diagonal moonlight or dawn sunbeam spilling into the room
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beamGrad = ctx.createLinearGradient(cx, cy, cx + 260, cy + 310);
  if (dawnFactor > 0.01) {
    beamGrad.addColorStop(0, 'rgba(255, 205, 128, 0.34)');
    beamGrad.addColorStop(0.55, 'rgba(244, 178, 96, 0.14)');
    beamGrad.addColorStop(1, 'rgba(244, 178, 96, 0)');
  } else {
    beamGrad.addColorStop(0, 'rgba(130, 176, 232, 0.16)');
    beamGrad.addColorStop(0.6, 'rgba(92, 138, 198, 0.06)');
    beamGrad.addColorStop(1, 'rgba(92, 138, 198, 0)');
  }
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 46, cy + 48);
  ctx.lineTo(cx + 58, cy - 36);
  ctx.lineTo(cx + 390, 495);
  ctx.lineTo(cx + 68, 495);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCurioShelf(ctx, state) {
  const x = 738;
  const y = 112;
  const w = 230;
  const h = 204;
  const t = state.time || 0;

  ctx.save();
  // Recessed dark interior behind mahogany shelf
  const backGrad = ctx.createLinearGradient(x, y, x, y + h);
  backGrad.addColorStop(0, '#120908');
  backGrad.addColorStop(1, '#1d0f0d');
  ctx.fillStyle = backGrad;
  ctx.fillRect(x, y, w, h);

  // Outer carved mahogany frame
  ctx.strokeStyle = '#4e291c';
  ctx.lineWidth = 7;
  ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
  ctx.strokeStyle = 'rgba(218, 166, 92, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  // Staggered traditional Duobaoge (博古架) dividers
  ctx.fillStyle = '#452318';
  // Horizontal shelves
  ctx.fillRect(x + 6, y + 66, 132, 6);
  ctx.fillRect(x + 132, y + 92, 92, 6);
  ctx.fillRect(x + 6, y + 138, 114, 6);
  ctx.fillRect(x + 114, y + 150, 110, 6);
  // Vertical partitions
  ctx.fillRect(x + 132, y + 6, 6, 138);
  ctx.fillRect(x + 74, y + 66, 6, 76);
  ctx.fillRect(x + 114, y + 138, 6, 60);

  // Warm rim highlights on shelf tops
  ctx.fillStyle = 'rgba(242, 192, 114, 0.25)';
  ctx.fillRect(x + 6, y + 66, 132, 1.5);
  ctx.fillRect(x + 132, y + 92, 92, 1.5);
  ctx.fillRect(x + 6, y + 138, 114, 1.5);
  ctx.fillRect(x + 114, y + 150, 110, 1.5);

  // Niche 1 (top-left): Celadon porcelain vase + scroll jar
  const vx = x + 46;
  const vy = y + 66;
  const vaseGrad = ctx.createLinearGradient(vx - 14, vy - 46, vx + 14, vy);
  vaseGrad.addColorStop(0, '#9bd0c2');
  vaseGrad.addColorStop(0.5, '#599488');
  vaseGrad.addColorStop(1, '#294d48');
  ctx.fillStyle = vaseGrad;
  ctx.beginPath();
  ctx.moveTo(vx - 6, vy - 44);
  ctx.lineTo(vx + 6, vy - 44);
  ctx.bezierCurveTo(vx + 4, vy - 30, vx + 16, vy - 24, vx + 13, vy - 8);
  ctx.lineTo(vx + 9, vy);
  ctx.lineTo(vx - 9, vy);
  ctx.lineTo(vx - 13, vy - 8);
  ctx.bezierCurveTo(vx - 16, vy - 24, vx - 4, vy - 30, vx - 6, vy - 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(235, 255, 248, 0.45)';
  ctx.fillRect(vx - 6, vy - 30, 3, 18);

  // Rolled scrolls beside vase
  ctx.fillStyle = '#c8aa78';
  ctx.fillRect(x + 88, y + 26, 10, 40);
  ctx.fillStyle = '#a48454';
  ctx.fillRect(x + 101, y + 32, 10, 34);
  ctx.fillStyle = '#7f241d';
  ctx.fillRect(x + 88, y + 42, 23, 4);

  // Niche 2 (top-right): Bronze incense burner (铜香炉) with curling smoke
  const bx = x + 180;
  const by = y + 92;
  ctx.fillStyle = '#9b743c';
  ctx.beginPath();
  ctx.ellipse(bx, by - 14, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#624520';
  ctx.fillRect(bx - 13, by - 7, 4, 7);
  ctx.fillRect(bx + 9, by - 7, 4, 7);
  ctx.strokeStyle = '#d6ac66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx - 18, by - 18, 4, 0, Math.PI * 2);
  ctx.arc(bx + 18, by - 18, 4, 0, Math.PI * 2);
  ctx.stroke();

  // Delicate incense smoke curl
  ctx.strokeStyle = 'rgba(218, 228, 236, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx, by - 25);
  ctx.bezierCurveTo(
    bx - 10 + Math.sin(t * 1.4) * 4,
    by - 42,
    bx + 12 + Math.cos(t * 1.1) * 4,
    by - 58,
    bx - 2,
    by - 76
  );
  ctx.stroke();

  // Niche 3 (mid-left): Red-gold folding fan on display stand
  const fx = x + 40;
  const fy = y + 132;
  ctx.fillStyle = '#b9874c';
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.arc(fx, fy, 26, Math.PI * 1.15, Math.PI * 1.85);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#472515';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Niche 4 (mid-center): Dark clay teapot
  ctx.fillStyle = '#7c3f28';
  ctx.beginPath();
  ctx.ellipse(x + 104, y + 124, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a35d3f';
  ctx.beginPath();
  ctx.arc(x + 104, y + 112, 4, 0, Math.PI * 2);
  ctx.fill();

  // Niche 5 (mid-right): Stacked antique blue-bound pawn ledgers
  const books = [
    { y: y + 138, w: 68, h: 11, c: '#233447' },
    { y: y + 126, w: 62, h: 11, c: '#3d2224' },
    { y: y + 115, w: 56, h: 10, c: '#2a3d38' },
  ];
  for (const bk of books) {
    ctx.fillStyle = bk.c;
    ctx.fillRect(x + 146, bk.y, bk.w, bk.h);
    ctx.fillStyle = 'rgba(236, 212, 165, 0.55)';
    ctx.fillRect(x + 152, bk.y + 3, 18, 4);
  }

  // Bottom niches: lacquer box + jade-colored plate
  ctx.fillStyle = '#5a1d19';
  ctx.fillRect(x + 24, y + 168, 66, 28);
  ctx.strokeStyle = '#d4a152';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 27, y + 171, 60, 22);
  ctx.fillStyle = '#89b9aa';
  ctx.beginPath();
  ctx.arc(x + 168, y + 176, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#385c54';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawBackroomDoor(ctx, state) {
  const dx = 1015;
  const dy = 175;
  const dw = 165;
  const dh = 275;
  const openAmt = Math.max(0, Math.min(1, state.doorOpenAmount || 0));
  const flash = Math.max(0, Math.min(1, state.unlockFlash || 0));

  ctx.save();
  // Doorway outer lintel & stone threshold
  ctx.fillStyle = '#1b0e0b';
  ctx.fillRect(dx - 12, dy - 14, dw + 24, dh + 18);
  ctx.strokeStyle = 'rgba(218, 164, 88, 0.38)';
  ctx.lineWidth = 2;
  ctx.strokeRect(dx - 11, dy - 13, dw + 22, dh + 16);

  // Small vertical wooden plaque ("听雨暗库") tucked right beside top frame
  ctx.fillStyle = '#25110d';
  ctx.fillRect(dx - 30, dy + 16, 20, 82);
  ctx.strokeStyle = 'rgba(216, 166, 90, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(dx - 30, dy + 16, 20, 82);
  ctx.fillStyle = '#e7c27c';
  ctx.font = `700 13px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = ['听', '雨', '暗', '库'];
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, dx - 20, dy + 31 + idx * 17);
  });

  // Inner Vault Interior (visible as soon as door swings ajar)
  if (openAmt > 0.01) {
    const vaultGrad = ctx.createRadialGradient(
      dx + dw * 0.42,
      dy + dh * 0.46,
      14,
      dx + dw * 0.45,
      dy + dh * 0.5,
      180
    );
    vaultGrad.addColorStop(0, '#fff2c2');
    vaultGrad.addColorStop(0.32, '#eab152');
    vaultGrad.addColorStop(0.7, '#7d441b');
    vaultGrad.addColorStop(1, '#241109');
    ctx.fillStyle = vaultGrad;
    ctx.fillRect(dx, dy, dw, dh);

    // Stacked old ledgers & glowing jade box inside vault
    ctx.fillStyle = '#472515';
    ctx.fillRect(dx + 12, dy + 112, 118, 8);
    ctx.fillRect(dx + 12, dy + 190, 118, 8);
    // Ledger stacks
    const ledgerCols = ['#2a394b', '#522622', '#3a4b40', '#4f3522'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ledgerCols[i % ledgerCols.length];
      ctx.fillRect(dx + 18 + i * 16, dy + 68 + (i % 2) * 8, 13, 44 - (i % 2) * 8);
    }
    // Glowing lacquer jade box on lower shelf
    ctx.fillStyle = '#6c1f19';
    ctx.fillRect(dx + 24, dy + 154, 62, 36);
    ctx.strokeStyle = '#f6d27a';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(dx + 26, dy + 156, 58, 32);
    // Ethereal jade radiance from box
    const jadeGlow = ctx.createRadialGradient(dx + 55, dy + 168, 4, dx + 55, dy + 168, 44);
    jadeGlow.addColorStop(0, 'rgba(182, 248, 224, 0.85)');
    jadeGlow.addColorStop(0.5, 'rgba(116, 220, 188, 0.35)');
    jadeGlow.addColorStop(1, 'rgba(116, 220, 188, 0)');
    ctx.fillStyle = jadeGlow;
    ctx.fillRect(dx + 6, dy + 120, 100, 96);
  } else {
    ctx.fillStyle = '#120807';
    ctx.fillRect(dx, dy, dw, dh);
  }

  // Swinging carved wooden door leaf (hinged on right edge dx + dw)
  const leafScaleX = Math.max(0.2, 1 - openAmt * 0.72);
  const leafW = dw * leafScaleX;
  const leafX = dx + dw - leafW;
  const skewY = openAmt * 14;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(leafX, dy - skewY * 0.4);
  ctx.lineTo(dx + dw, dy);
  ctx.lineTo(dx + dw, dy + dh);
  ctx.lineTo(leafX, dy + dh + skewY * 0.5);
  ctx.closePath();

  const doorGrad = ctx.createLinearGradient(leafX, dy, dx + dw, dy);
  doorGrad.addColorStop(0, '#3e2017');
  doorGrad.addColorStop(0.5, '#2b140e');
  doorGrad.addColorStop(1, '#1d0d0a');
  ctx.fillStyle = doorGrad;
  ctx.fill();
  ctx.strokeStyle = '#5c3322';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Carved inset panels on door leaf
  const padX = Math.max(6, 14 * leafScaleX);
  ctx.strokeStyle = 'rgba(210, 158, 86, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(leafX + padX, dy + 18, Math.max(8, leafW - padX * 2), 96);
  ctx.strokeRect(leafX + padX, dy + 132, Math.max(8, leafW - padX * 2), 124);

  // Decorative carved lattice crossbars inside upper panel
  if (leafW > 50) {
    ctx.strokeStyle = 'rgba(195, 142, 74, 0.22)';
    ctx.lineWidth = 1.2;
    const midX = leafX + leafW * 0.5;
    ctx.beginPath();
    ctx.moveTo(midX, dy + 22);
    ctx.lineTo(midX, dy + 110);
    ctx.moveTo(leafX + padX + 4, dy + 66);
    ctx.lineTo(leafX + leafW - padX - 4, dy + 66);
    ctx.stroke();
  }

  // Brass door studs along top and bottom rails
  const studCount = 4;
  ctx.fillStyle = '#d3a252';
  for (let i = 0; i < studCount; i++) {
    const sx = leafX + padX + ((leafW - padX * 2) * (i + 0.5)) / studCount;
    ctx.beginPath();
    ctx.arc(sx, dy + 10, 2.4, 0, Math.PI * 2);
    ctx.arc(sx, dy + 123, 2.4, 0, Math.PI * 2);
    ctx.arc(sx, dy + 265, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Circular brass door knocker plate & ring
  const kx = leafX + leafW * 0.44;
  const ky = dy + 168;
  ctx.fillStyle = '#c49040';
  ctx.beginPath();
  ctx.ellipse(kx, ky, Math.max(6, 14 * leafScaleX), 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2ce7c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(kx, ky + 10, Math.max(5, 11 * leafScaleX), 11, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Heavy antique brass padlock (铜锁) on left latch
  const lockX = leafX + Math.max(8, 16 * leafScaleX);
  const lockY = dy + 150;
  ctx.strokeStyle = '#e5be6d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (openAmt > 0.15) {
    // Shackle popped open
    ctx.arc(lockX + 3, lockY - 12, 8, Math.PI * 1.1, Math.PI * 2.1);
  } else {
    ctx.arc(lockX, lockY - 8, 7, Math.PI, Math.PI * 2);
  }
  ctx.stroke();
  const lockGrad = ctx.createLinearGradient(lockX - 11, lockY - 6, lockX + 11, lockY + 18);
  lockGrad.addColorStop(0, '#f3d07c');
  lockGrad.addColorStop(0.55, '#bd8938');
  lockGrad.addColorStop(1, '#75501c');
  ctx.fillStyle = lockGrad;
  drawRoundedRect(ctx, lockX - 11, lockY - 6, 22, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#24140a';
  ctx.beginPath();
  ctx.arc(lockX, lockY + 3, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(lockX - 1.3, lockY + 4, 2.6, 6);
  ctx.restore();

  // Golden vault light spill across right floorboards when door opens
  if (openAmt > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const spill = ctx.createLinearGradient(dx + 40, dy + dh * 0.45, dx - 180, 515);
    spill.addColorStop(0, `rgba(255, 218, 126, ${0.46 * openAmt})`);
    spill.addColorStop(0.55, `rgba(244, 174, 78, ${0.22 * openAmt})`);
    spill.addColorStop(1, 'rgba(244, 174, 78, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx + dw * 0.72, dy + 16);
    ctx.lineTo(dx + dw * 0.5, 515);
    ctx.lineTo(dx - 195, 515);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Radiant unlock flash & golden star sparkles around keyhole
  if (flash > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const fx = dx + 28;
    const fy = dy + 150;
    const burst = ctx.createRadialGradient(fx, fy, 4, fx, fy, 115 * flash + 25);
    burst.addColorStop(0, `rgba(255, 250, 215, ${0.95 * flash})`);
    burst.addColorStop(0.32, `rgba(255, 206, 98, ${0.65 * flash})`);
    burst.addColorStop(1, 'rgba(255, 180, 62, 0)');
    ctx.fillStyle = burst;
    ctx.beginPath();
    ctx.arc(fx, fy, 140, 0, Math.PI * 2);
    ctx.fill();

    // 8 crisp star rays
    ctx.strokeStyle = `rgba(255, 240, 178, ${0.88 * flash})`;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + 0.2;
      const len = i % 2 === 0 ? 64 * flash : 38 * flash;
      ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.4;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(ang) * 8, fy + Math.sin(ang) * 8);
      ctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawFloorboards(ctx, dawnFactor) {
  const floorGrad = ctx.createLinearGradient(0, 444, 0, 524);
  floorGrad.addColorStop(0, dawnFactor > 0.01 ? '#291a14' : '#1b110d');
  floorGrad.addColorStop(0.5, dawnFactor > 0.01 ? '#20130f' : '#140c0a');
  floorGrad.addColorStop(1, '#0d0706');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 444, 1280, 80);

  // Horizontal plank seams
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 1.2;
  for (const py of [456, 472, 492, 512]) {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(1280, py);
    ctx.stroke();
  }

  // Perspective plank joints
  ctx.strokeStyle = 'rgba(255, 206, 134, 0.06)';
  for (let i = -3; i <= 11; i++) {
    const topX = 640 + i * 95;
    const botX = 640 + i * 124;
    ctx.beginPath();
    ctx.moveTo(topX, 444);
    ctx.lineTo(botX, 524);
    ctx.stroke();
  }

  // Warm overhead lantern specular reflection pool on polished floorboards
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const refGrad = ctx.createRadialGradient(545, 482, 20, 545, 482, 340);
  refGrad.addColorStop(0, 'rgba(235, 165, 86, 0.14)');
  refGrad.addColorStop(1, 'rgba(235, 165, 86, 0)');
  ctx.fillStyle = refGrad;
  ctx.fillRect(140, 444, 820, 78);
  ctx.restore();
}

function drawCounterAndProps(ctx, state) {
  const t = state.time || 0;

  ctx.save();
  // Traditional pawnshop carved wooden arch & side brass grille framing Shen Suqiu cleanly
  // (open center appraisal archway so her collar, shawl, and face are 100% unobstructed!)
  ctx.fillStyle = '#291510';
  ctx.fillRect(154, 152, 12, 166);
  ctx.fillRect(358, 152, 11, 166);
  ctx.fillRect(150, 146, 224, 10);
  ctx.fillStyle = 'rgba(222, 174, 96, 0.28)';
  ctx.fillRect(150, 146, 224, 2);
  // Subtle flanking vertical brass bars along the outer edges only
  ctx.strokeStyle = 'rgba(205, 158, 86, 0.48)';
  ctx.lineWidth = 2.2;
  for (const bx of [178, 194, 344]) {
    ctx.beginPath();
    ctx.moveTo(bx, 156);
    ctx.lineTo(bx, 312);
    ctx.stroke();
  }

  // Heavy rosewood counter tabletop (perspective trapezoid)
  const topGrad = ctx.createLinearGradient(0, 306, 0, 396);
  topGrad.addColorStop(0, '#5a2f20');
  topGrad.addColorStop(0.5, '#411f16');
  topGrad.addColorStop(1, '#28110c');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(164, 308);
  ctx.lineTo(906, 308);
  ctx.lineTo(932, 394);
  ctx.lineTo(138, 394);
  ctx.closePath();
  ctx.fill();

  // Painterly rosewood grain streaks & subtle warm lacquer reflections on tabletop
  ctx.save();
  ctx.strokeStyle = 'rgba(246, 198, 128, 0.08)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const gy = 318 + i * 12;
    const inset = (6 - i) * 3.5;
    ctx.beginPath();
    ctx.moveTo(166 - inset * 0.4, gy);
    ctx.bezierCurveTo(380, gy - 2 + (i % 2) * 3, 660, gy + 2 - (i % 2) * 3, 904 + inset * 0.4, gy);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(14, 5, 4, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const gy = 324 + i * 16;
    ctx.beginPath();
    ctx.moveTo(175, gy);
    ctx.bezierCurveTo(420, gy + 3, 680, gy - 2, 895, gy + 1);
    ctx.stroke();
  }
  ctx.restore();

  // Warm polished wood highlight lip along counter front edge
  ctx.fillStyle = '#673725';
  ctx.fillRect(138, 392, 794, 7);
  ctx.fillStyle = 'rgba(250, 206, 132, 0.44)';
  ctx.fillRect(140, 392, 790, 2);

  // Carved front apron of counter
  const frontGrad = ctx.createLinearGradient(0, 399, 0, 458);
  frontGrad.addColorStop(0, '#311710');
  frontGrad.addColorStop(1, '#160907');
  ctx.fillStyle = frontGrad;
  ctx.fillRect(146, 399, 778, 57);

  // Three carved rosewood relief panels with antique brass corner flourishes
  for (let i = 0; i < 3; i++) {
    const px = 172 + i * 252;
    ctx.strokeStyle = 'rgba(218, 164, 86, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, 408, 224, 38);
    ctx.strokeStyle = 'rgba(218, 164, 86, 0.16)';
    ctx.strokeRect(px + 6, 413, 212, 28);
    // Corner brass ornaments
    ctx.fillStyle = 'rgba(232, 184, 96, 0.45)';
    ctx.fillRect(px + 2, 410, 6, 6);
    ctx.fillRect(px + 216, 410, 6, 6);
    ctx.fillRect(px + 2, 438, 6, 6);
    ctx.fillRect(px + 216, 438, 6, 6);
  }

  // Cast shadow beneath counter onto floorboards
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fillRect(136, 454, 800, 12);

  // --- Counter Props (non-hotspot atmospheric details) ---
  // Open antique pawn ledger on far left of counter
  ctx.save();
  ctx.fillStyle = '#24313f';
  ctx.fillRect(198, 336, 118, 44);
  ctx.fillStyle = '#dfd1b0';
  ctx.fillRect(204, 340, 51, 36);
  ctx.fillRect(259, 340, 51, 36);
  ctx.strokeStyle = 'rgba(92, 66, 44, 0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(212 + i * 11, 345);
    ctx.lineTo(212 + i * 11, 371);
    ctx.moveTo(267 + i * 11, 345);
    ctx.lineTo(267 + i * 11, 371);
    ctx.stroke();
  }
  ctx.restore();

  // Warm glowing brass & emerald-glass banker's lamp between ticket & jade (x = 536)
  const lx = 536;
  const ly = 326;
  // Lamp pool on tabletop
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const lampPool = ctx.createRadialGradient(lx, ly + 22, 14, lx, ly + 26, 175);
  lampPool.addColorStop(0, 'rgba(255, 218, 134, 0.44)');
  lampPool.addColorStop(0.55, 'rgba(235, 165, 72, 0.18)');
  lampPool.addColorStop(1, 'rgba(235, 165, 72, 0)');
  ctx.fillStyle = lampPool;
  ctx.beginPath();
  ctx.ellipse(lx, ly + 26, 175, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brass base & curved stem
  ctx.fillStyle = '#b9863a';
  ctx.beginPath();
  ctx.ellipse(lx, ly, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d7a855';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 3);
  ctx.quadraticCurveTo(lx + 4, ly - 32, lx, ly - 48);
  ctx.stroke();
  // Emerald glass shade
  const shadeGrad = ctx.createLinearGradient(lx - 26, ly - 64, lx + 26, ly - 44);
  shadeGrad.addColorStop(0, '#2a775f');
  shadeGrad.addColorStop(0.5, '#59b592');
  shadeGrad.addColorStop(1, '#1d5342');
  ctx.fillStyle = shadeGrad;
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly - 42);
  ctx.quadraticCurveTo(lx, ly - 70, lx + 26, ly - 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 178, 0.92)';
  ctx.fillRect(lx - 18, ly - 43, 36, 4);

  // Brass balance scale (小铜秤) on right side of counter
  const sx = 790;
  const sy = 368;
  ctx.fillStyle = '#8b622c';
  ctx.beginPath();
  ctx.ellipse(sx, sy, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8aa58';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 2);
  ctx.lineTo(sx, sy - 46);
  ctx.moveTo(sx - 30, sy - 42);
  ctx.lineTo(sx + 30, sy - 46);
  ctx.stroke();
  // Scale pans
  ctx.strokeStyle = 'rgba(222, 180, 102, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(sx - 30, sy - 42);
  ctx.lineTo(sx - 38, sy - 20);
  ctx.moveTo(sx - 30, sy - 42);
  ctx.lineTo(sx - 22, sy - 20);
  ctx.moveTo(sx + 30, sy - 46);
  ctx.lineTo(sx + 22, sy - 24);
  ctx.moveTo(sx + 30, sy - 46);
  ctx.lineTo(sx + 38, sy - 24);
  ctx.stroke();
  ctx.fillStyle = '#cda04d';
  ctx.beginPath();
  ctx.ellipse(sx - 30, sy - 19, 11, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(sx + 30, sy - 23, 11, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inkstone & brush on far right of counter
  ctx.fillStyle = '#23262c';
  ctx.beginPath();
  ctx.ellipse(868, 356, 20, 11, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e1116';
  ctx.beginPath();
  ctx.ellipse(865, 356, 12, 6, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9a6838';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(846, 376);
  ctx.lineTo(894, 366);
  ctx.stroke();

  // =========================================================================
  // HOTSPOT 1 PAINTED ART: 泛黄当票 (ticket: x 380..500, y 318..390)
  // =========================================================================
  ctx.save();
  ctx.translate(440, 354);
  ctx.rotate(-0.08);
  // Subtle drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(-46, -24, 94, 54);
  // Aged yellowed rice paper
  const paperGrad = ctx.createLinearGradient(-48, -26, 48, 28);
  paperGrad.addColorStop(0, '#f3e2b7');
  paperGrad.addColorStop(0.55, '#e2c98d');
  paperGrad.addColorStop(1, '#c8a667');
  ctx.fillStyle = paperGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -26);
  ctx.lineTo(36, -26);
  ctx.lineTo(46, -15);
  ctx.lineTo(46, 26);
  ctx.lineTo(-48, 26);
  ctx.closePath();
  ctx.fill();
  // Folded top-right corner
  ctx.fillStyle = '#b48f50';
  ctx.beginPath();
  ctx.moveTo(36, -26);
  ctx.lineTo(36, -15);
  ctx.lineTo(46, -15);
  ctx.closePath();
  ctx.fill();
  // Inner ink border & vertical brush calligraphy lines
  ctx.strokeStyle = 'rgba(116, 62, 34, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-42, -20, 82, 40);
  ctx.strokeStyle = 'rgba(42, 26, 18, 0.78)';
  ctx.lineWidth = 1.8;
  for (const colX of [24, 12, 0, -12]) {
    ctx.beginPath();
    ctx.moveTo(colX, -14);
    ctx.lineTo(colX, 14);
    ctx.stroke();
  }
  // Vermilion-red pawnshop seal stamp
  ctx.fillStyle = '#b92d22';
  ctx.fillRect(-36, -6, 16, 18);
  ctx.strokeStyle = '#f2d9aa';
  ctx.lineWidth = 1;
  ctx.strokeRect(-33.5, -3.5, 11, 13);
  ctx.restore();

  // =========================================================================
  // HOTSPOT 2 PAINTED ART: 青白双鲤玉佩 (jade: x 585..705, y 312..388)
  // =========================================================================
  ctx.save();
  const jx = 645;
  const jy = 352;
  // Deep crimson velvet cushion pad with gold trim
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(jx + 2, jy + 10, 48, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  const velvetGrad = ctx.createRadialGradient(jx - 8, jy - 4, 8, jx, jy + 2, 48);
  velvetGrad.addColorStop(0, '#8d1e24');
  velvetGrad.addColorStop(0.65, '#591117');
  velvetGrad.addColorStop(1, '#31080c');
  ctx.fillStyle = velvetGrad;
  ctx.beginPath();
  ctx.ellipse(jx, jy + 4, 46, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 186, 98, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Crimson silk tassel ribbon curving off cushion
  ctx.strokeStyle = '#c4322b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(jx + 18, jy + 2);
  ctx.quadraticCurveTo(jx + 44, jy + 10, jx + 50, jy + 26);
  ctx.stroke();

  // Soft celadon aura around the twin-carp jade pendant
  const jadePulse = 0.78 + Math.sin(t * 2.4) * 0.22;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const jadeAura = ctx.createRadialGradient(jx, jy - 2, 4, jx, jy - 2, 38);
  jadeAura.addColorStop(0, `rgba(182, 250, 228, ${0.52 * jadePulse})`);
  jadeAura.addColorStop(0.55, `rgba(98, 206, 176, ${0.24 * jadePulse})`);
  jadeAura.addColorStop(1, 'rgba(98, 206, 176, 0)');
  ctx.fillStyle = jadeAura;
  ctx.beginPath();
  ctx.arc(jx, jy - 2, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Luminous celadon-white circular jade bi-disc with twin-carp relief
  const jadeGrad = ctx.createRadialGradient(jx - 6, jy - 8, 2, jx, jy - 2, 24);
  jadeGrad.addColorStop(0, '#effdf7');
  jadeGrad.addColorStop(0.45, '#b6e9d7');
  jadeGrad.addColorStop(0.82, '#69b39d');
  jadeGrad.addColorStop(1, '#377363');
  ctx.fillStyle = jadeGrad;
  ctx.beginPath();
  ctx.ellipse(jx, jy - 2, 24, 15, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e6fff6';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Inner aperture of jade pendant
  ctx.fillStyle = '#5f1318';
  ctx.beginPath();
  ctx.ellipse(jx, jy - 2, 6, 3.6, -0.05, 0, Math.PI * 2);
  ctx.fill();
  // Carved twin-carp arcs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(jx, jy - 2, 15, 9, -0.05, 0.3, Math.PI * 0.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(jx, jy - 2, 15, 9, -0.05, Math.PI * 1.3, Math.PI * 1.92);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawLanternsAndAtmosphere(ctx, state, dawnFactor) {
  const t = state.time || 0;
  const seed = state.seed || 1;
  const lanterns = [
    { x: 278, y: 84, r: 22, swayPhase: 0.4, scale: 1.0 },
    { x: 582, y: 74, r: 25, swayPhase: 1.9, scale: 1.12 },
    { x: 956, y: 86, r: 22, swayPhase: 3.1, scale: 0.96 },
  ];

  // Volumetric light cones + warm chiaroscuro glow behind & around lanterns
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const lan of lanterns) {
    const flicker = 0.92 + Math.sin(t * 2.8 + lan.swayPhase) * 0.08;
    const cone = ctx.createRadialGradient(lan.x, lan.y + 8, 12, lan.x, lan.y + 115, 265 * lan.scale);
    cone.addColorStop(0, `rgba(255, 198, 108, ${0.38 * flicker})`);
    cone.addColorStop(0.4, `rgba(232, 132, 56, ${0.18 * flicker})`);
    cone.addColorStop(0.75, `rgba(176, 76, 32, ${0.07 * flicker})`);
    cone.addColorStop(1, 'rgba(176, 76, 32, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.arc(lan.x, lan.y + 85, 265 * lan.scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Physical ornate vermilion-and-amber silk lanterns
  for (const lan of lanterns) {
    const sway = Math.sin(t * 0.9 + lan.swayPhase) * 3;
    ctx.save();
    ctx.translate(lan.x + sway * 0.4, lan.y);

    // Hanging cord from ceiling rafter
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-sway * 0.4, -lan.y + 38);
    ctx.lineTo(0, -lan.r - 8);
    ctx.stroke();

    // Top & bottom dark bronze caps
    ctx.fillStyle = '#2d1710';
    ctx.fillRect(-11, -lan.r - 8, 22, 6);
    ctx.fillRect(-10, lan.r + 1, 20, 6);
    ctx.fillStyle = '#d6a452';
    ctx.fillRect(-11, -lan.r - 4, 22, 2);
    ctx.fillRect(-10, lan.r + 1, 20, 2);

    // Silk lantern body
    const bodyGrad = ctx.createRadialGradient(0, -2, 3, 0, 0, lan.r * 1.25);
    bodyGrad.addColorStop(0, '#fff4cc');
    bodyGrad.addColorStop(0.45, '#f6a846');
    bodyGrad.addColorStop(0.82, '#c84824');
    bodyGrad.addColorStop(1, '#7d2015');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, lan.r * 0.9, lan.r * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle silk bamboo ribs
    ctx.strokeStyle = 'rgba(120, 32, 16, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, lan.r * 0.48, lan.r * 1.1, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Crimson & gold hanging tassel
    ctx.strokeStyle = '#b92d22';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, lan.r + 7);
    ctx.quadraticCurveTo(sway * 0.7, lan.r + 22, sway * 1.1, lan.r + 36);
    ctx.stroke();
    ctx.fillStyle = '#e7bd66';
    ctx.beginPath();
    ctx.arc(0, lan.r + 11, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Drifting golden dust motes in the lantern beams (deterministic from seed + time)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const moteCount = 34;
  for (let i = 0; i < moteCount; i++) {
    const baseX = 110 + seededNoise(seed + 7, i) * 1060;
    const baseY = 75 + seededNoise(seed + 19, i) * 395;
    const driftX = Math.sin(t * 0.45 + i * 1.7) * 10;
    const driftY = Math.cos(t * 0.35 + i * 2.1) * 7;
    const r = 1.1 + seededNoise(seed + 31, i) * 1.6;
    const alpha = (0.28 + Math.sin(t * 1.8 + i) * 0.18) * (dawnFactor > 0.01 ? 1.25 : 1);
    ctx.fillStyle = dawnFactor > 0.01
      ? `rgba(255, 232, 168, ${Math.min(0.85, alpha)})`
      : `rgba(255, 212, 128, ${Math.max(0.12, alpha)})`;
    ctx.beginPath();
    ctx.arc(baseX + driftX, baseY + driftY, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle atmospheric vignette framing the top and edges (keeps scene moody & cinema-grade)
  const vig = ctx.createRadialGradient(640, 270, 320, 640, 270, 760);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, dawnFactor > 0.01 ? 'rgba(18, 12, 10, 0.34)' : 'rgba(6, 5, 10, 0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 520);
}

/**
 * Paints the complete midnight pawnshop background and mid-ground props (y = 0..520).
 * Note: Pawnbroker (behind counter) should be drawn right between background and counter
 * via `paintPawnshopBackdrop` / `paintPawnshopForeground` OR via `paintMidnightPawnshop`
 * when called standalone. We expose both so `shot-director.js` gets true depth layering!
 */
export function paintPawnshopBackdrop(ctx, state) {
  const dawnFactor = state && state.ending ? 1 : 0;
  drawWallsAndArchitecture(ctx, dawnFactor);
  drawMoonGateWindow(ctx, state || {}, dawnFactor);
  drawCurioShelf(ctx, state || {});
  drawBackroomDoor(ctx, state || {});
  drawFloorboards(ctx, dawnFactor);
}

export function paintPawnshopForeground(ctx, state) {
  const dawnFactor = state && state.ending ? 1 : 0;
  drawCounterAndProps(ctx, state || {});
  drawLanternsAndAtmosphere(ctx, state || {}, dawnFactor);
}

export function paintMidnightPawnshop(ctx, state) {
  paintPawnshopBackdrop(ctx, state);
  paintPawnshopForeground(ctx, state);
}

function drawDiegeticTag(ctx, x, y, text, tone, emphasized, stemTargetY) {
  ctx.save();
  ctx.font = `700 14px ${SANS_FONT}`;
  const metrics = ctx.measureText(text);
  const padX = 12;
  const w = Math.max(54, Math.ceil(metrics.width) + padX * 2);
  const h = 25;
  const left = Math.round(x - w * 0.5);
  const top = Math.round(y - h * 0.5);

  const isJade = tone === 'jade';
  const strokeColor = emphasized
    ? isJade
      ? '#aefae1'
      : '#ffe28d'
    : isJade
      ? 'rgba(136, 232, 200, 0.9)'
      : 'rgba(242, 198, 106, 0.9)';
  const bgColor = emphasized ? 'rgba(26, 17, 13, 0.95)' : 'rgba(16, 11, 12, 0.88)';

  // Delicate stem connecting tag pill to hotspot
  if (typeof stemTargetY === 'number' && stemTargetY > top + h) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = emphasized ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x, top + h);
    ctx.lineTo(x, stemTargetY);
    ctx.stroke();

    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(x, stemTargetY, emphasized ? 3.2 : 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle glow behind emphasized tag
  if (emphasized) {
    ctx.shadowColor = isJade ? 'rgba(126, 240, 202, 0.7)' : 'rgba(255, 204, 102, 0.72)';
    ctx.shadowBlur = 12;
  }

  drawRoundedRect(ctx, left, top, w, h, 12);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = emphasized ? 2 : 1.4;
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  ctx.shadowBlur = 0;

  // Small diamond accent dot
  ctx.fillStyle = strokeColor;
  ctx.beginPath();
  ctx.arc(left + 9, y, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = emphasized ? '#fff8e6' : '#f7ebd2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 3, y + 0.5);
  ctx.restore();
}

export function drawHotspotOverlays(ctx, state) {
  const s = state || {};
  const t = s.time || 0;
  const hovered = s.hoveredHotspot || null;
  const selected = s.selectedItem || null;

  // 1. Always render the 3 core hotspots (当票, 玉佩, 后房门) with luminous outlines & crisp diegetic tags
  for (const hs of CORE_HOTSPOTS) {
    const isHovered = hovered === hs.id;
    const isKeyTarget = selected === 'key' && hs.id === 'door';
    const isTicketTarget = selected === 'ticket' && (hs.id === 'ticket' || hs.id === 'jade');
    const emphasized = isHovered || isKeyTarget || isTicketTarget;
    const pulse = 0.72 + Math.sin(t * 2.6 + (hs.id === 'jade' ? 1.4 : hs.id === 'door' ? 2.6 : 0)) * 0.28;
    const isJade = hs.tone === 'jade';

    ctx.save();
    // Soft radiant halo around hotspot region
    const haloColor = isJade
      ? `rgba(126, 236, 200, ${emphasized ? 0.92 : 0.48 * pulse})`
      : `rgba(248, 200, 102, ${emphasized ? 0.95 : 0.5 * pulse})`;

    ctx.shadowColor = isJade ? 'rgba(110, 236, 196, 0.78)' : 'rgba(255, 196, 86, 0.8)';
    ctx.shadowBlur = emphasized ? 18 : 10;
    ctx.strokeStyle = haloColor;
    ctx.lineWidth = emphasized ? 2.6 : 1.7;

    if (hs.id === 'door') {
      drawRoundedRect(ctx, hs.x + 2, hs.y + 2, hs.w - 4, hs.h - 4, 8);
      ctx.stroke();
      // Extra padlock glint ring when closed or targeted by key
      if (isKeyTarget || (s.doorOpenAmount || 0) < 0.2) {
        ctx.beginPath();
        ctx.arc(hs.x + 24, hs.y + 150, emphasized ? 22 : 16, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 224, 130, ${emphasized ? 0.95 : 0.58 * pulse})`;
        ctx.lineWidth = emphasized ? 2.4 : 1.5;
        ctx.stroke();
      }
    } else {
      drawRoundedRect(ctx, hs.x + 4, hs.y + 4, hs.w - 8, hs.h - 8, 12);
      ctx.stroke();
    }

    // Subtle corner brackets on active/hovered hotspot
    if (emphasized) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = isJade ? 'rgba(146, 244, 212, 0.12)' : 'rgba(255, 214, 124, 0.11)';
      ctx.fill();
    }
    ctx.restore();

    const stemTargetY = hs.id === 'door' ? hs.y + 2 : hs.y + 4;
    drawDiegeticTag(ctx, hs.tagX, hs.tagY, hs.label, hs.tone, emphasized, stemTargetY);
  }

  // 2. Subtle hover highlight for secondary hotspots (pawnbroker, shelf, window)
  if (hovered) {
    const sec = SECONDARY_HOTSPOTS.find((item) => item.id === hovered);
    if (sec) {
      ctx.save();
      ctx.strokeStyle = 'rgba(246, 206, 128, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      drawRoundedRect(ctx, sec.x, sec.y, sec.w, sec.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      drawDiegeticTag(ctx, sec.tagX, sec.tagY, sec.label, 'gold', true, sec.y);
    }
  }
}
