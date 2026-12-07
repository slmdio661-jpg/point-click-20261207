// Hand-painted Canvas 2D painter for Room 2: Hidden Vault (后房 · 听雨暗库)
// Distinct antique jade-teal & cedar-slate nocturnal chiaroscuro with blazing golden optical mirror beam.

const SERIF_FONT = "'Noto Serif CJK SC', 'Songti SC', 'STSong', serif";

let cachedVaultGrain = null;
let cachedVaultSeed = null;

function hash01(seed, n) {
  let x = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((n | 0) + 1, 0xc2b2ae35);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = x ^ (x >>> 12);
  return ((x >>> 0) % 100000) / 100000;
}

function getVaultGrain(seed) {
  const s = ((seed || 1) + 73) | 0;
  if (cachedVaultGrain && cachedVaultSeed === s) return cachedVaultGrain;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  for (let i = 0; i < 640; i++) {
    const x = hash01(s, i * 3) * 256;
    const y = hash01(s, i * 3 + 1) * 256;
    const bright = hash01(s, i * 3 + 2) > 0.5;
    g.fillStyle = bright ? 'rgba(186, 238, 232, 0.036)' : 'rgba(5, 12, 16, 0.05)';
    g.fillRect(x, y, 1.5, 1.5);
  }
  cachedVaultGrain = c;
  cachedVaultSeed = s;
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

function paintVaultWallsAndMasonry(ctx, state, seed, t) {
  const isDawn = Boolean(state.ending);

  // Deep slate-cedar & antique jade-teal stone masonry backdrop
  const wallGrad = ctx.createLinearGradient(0, 46, 0, 444);
  if (isDawn) {
    wallGrad.addColorStop(0, '#12222b');
    wallGrad.addColorStop(0.35, '#1d363e');
    wallGrad.addColorStop(0.75, '#17292f');
    wallGrad.addColorStop(1, '#0c161a');
  } else {
    wallGrad.addColorStop(0, '#08151a');
    wallGrad.addColorStop(0.35, '#112930');
    wallGrad.addColorStop(0.76, '#0d2026');
    wallGrad.addColorStop(1, '#071115');
  }
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 46, 1280, 398);

  // Carved stone ashlar blocks pattern
  ctx.strokeStyle = 'rgba(4, 10, 14, 0.45)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 8; row++) {
    const ry = 92 + row * 44;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(1280, ry);
    ctx.stroke();

    const offset = (row % 2) * 48;
    for (let x = offset; x < 1280; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, ry);
      ctx.lineTo(x, ry + 44);
      ctx.stroke();

      // Subtle cool jade highlight on stone edges
      ctx.strokeStyle = 'rgba(130, 212, 206, 0.04)';
      ctx.beginPath();
      ctx.moveTo(x + 2, ry + 2);
      ctx.lineTo(x + 92, ry + 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(4, 10, 14, 0.45)';
    }
  }

  // Dark carved cedar vertical vault ribs
  const ribs = [206, 360, 616, 906, 1212];
  for (const rx of ribs) {
    const rw = 18;
    const rg = ctx.createLinearGradient(rx, 0, rx + rw, 0);
    rg.addColorStop(0, '#091014');
    rg.addColorStop(0.4, '#243033');
    rg.addColorStop(0.8, '#162024');
    rg.addColorStop(1, '#070c0f');
    ctx.fillStyle = rg;
    ctx.fillRect(rx, 46, rw, 398);
    ctx.strokeStyle = 'rgba(138, 218, 210, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx + 2, 46);
    ctx.lineTo(rx + 2, 444);
    ctx.stroke();
  }

  // Upper vaulted timber lintel beam
  ctx.fillStyle = '#0c181d';
  ctx.fillRect(0, 46, 1280, 32);
  ctx.fillStyle = 'rgba(128, 208, 200, 0.18)';
  ctx.fillRect(0, 77, 1280, 1.5);

  // Subtle carved stone plaque in upper-left arch: 听雨暗库 · 甲午封存
  ctx.save();
  ctx.fillStyle = 'rgba(11, 24, 28, 0.85)';
  drawRoundedRect(ctx, 224, 56, 124, 24, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 216, 208, 0.35)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 224, 56, 124, 24, 3);
  ctx.stroke();
  ctx.font = `600 12px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#a4dfd6';
  ctx.fillText('听雨暗库 · 秘藏', 286, 68.5);
  ctx.restore();

  // Subtle ambient teal-moon bounce on stone wall
  const ambient = ctx.createRadialGradient(720, 210, 40, 720, 210, 460);
  ambient.addColorStop(0, isDawn ? 'rgba(244, 198, 132, 0.15)' : 'rgba(94, 194, 188, 0.18)');
  ambient.addColorStop(1, 'rgba(10, 24, 30, 0)');
  ctx.fillStyle = ambient;
  ctx.fillRect(0, 46, 1280, 398);

  // Faint wall moisture streaks
  ctx.strokeStyle = 'rgba(100, 180, 186, 0.05)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const mx = 230 + hash01(seed + 19, i * 2) * 940;
    const my = 86 + hash01(seed + 19, i * 2 + 1) * 140;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx, my + 75);
    ctx.stroke();
  }
}

function paintClerestorySkylight(ctx, state, seed, t) {
  // High rain-streaked clerestory skylight: x: 472..786, y: 46..102
  const sx = 472;
  const sy = 46;
  const sw = 314;
  const sh = 56;
  const isDawn = Boolean(state.ending);

  ctx.save();
  // Recessed stone arch opening
  ctx.fillStyle = '#071014';
  drawRoundedRect(ctx, sx - 6, sy, sw + 12, sh + 6, 8);
  ctx.fill();

  // Sky glass interior
  ctx.save();
  drawRoundedRect(ctx, sx, sy + 2, sw, sh - 2, 6);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
  if (isDawn) {
    skyGrad.addColorStop(0, '#5a6d7c');
    skyGrad.addColorStop(0.45, '#cfa06e');
    skyGrad.addColorStop(1, '#ffe4a8');
  } else {
    skyGrad.addColorStop(0, '#102938');
    skyGrad.addColorStop(0.55, '#255264');
    skyGrad.addColorStop(1, '#589ea4');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(sx, sy, sw, sh);

  // Diagonal rain streaks on skylight glass (gentle golden mist at dawn)
  const drops = isDawn ? 12 : 34;
  ctx.lineWidth = 1.1;
  for (let i = 0; i < drops; i++) {
    const rx = sx + hash01(seed + 41, i * 3) * (sw + 30);
    const speed = 70 + hash01(seed + 41, i * 3 + 1) * 55;
    const phase = (hash01(seed + 41, i * 3 + 2) * 120 + t * speed) % (sh + 24);
    const ry = sy - 10 + phase;
    ctx.strokeStyle = isDawn ? 'rgba(255, 240, 200, 0.34)' : 'rgba(196, 244, 244, 0.5)';
    ctx.beginPath();
    ctx.moveTo(rx - phase * 0.25, ry);
    ctx.lineTo(rx - phase * 0.25 - 4, ry + 13);
    ctx.stroke();
  }

  // Iron-and-wood transom mullions
  ctx.strokeStyle = '#112228';
  ctx.lineWidth = 4;
  for (let gx = sx + 52; gx < sx + sw; gx += 52) {
    ctx.beginPath();
    ctx.moveTo(gx, sy);
    ctx.lineTo(gx, sy + sh);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(sx, sy + sh * 0.54);
  ctx.lineTo(sx + sw, sy + sh * 0.54);
  ctx.stroke();
  ctx.restore();

  // Rim highlight along skylight sill
  ctx.fillStyle = isDawn ? 'rgba(255, 226, 162, 0.55)' : 'rgba(148, 232, 226, 0.45)';
  ctx.fillRect(sx, sy + sh + 1, sw, 2.5);

  // Wide diagonal volumetric skylight beam slicing down across the vault
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const shaft = ctx.createLinearGradient(sx + sw * 0.45, sy + sh, sx + sw * 0.9, 524);
  if (isDawn) {
    // Unmistakable warm golden-amber morning sunbeams breaking through the skylight!
    shaft.addColorStop(0, 'rgba(255, 228, 152, 0.46)');
    shaft.addColorStop(0.45, 'rgba(255, 200, 114, 0.28)');
    shaft.addColorStop(0.8, 'rgba(242, 162, 78, 0.14)');
    shaft.addColorStop(1, 'rgba(235, 148, 64, 0)');
  } else {
    shaft.addColorStop(0, 'rgba(128, 226, 220, 0.22)');
    shaft.addColorStop(0.55, 'rgba(84, 176, 178, 0.1)');
    shaft.addColorStop(1, 'rgba(40, 110, 118, 0)');
  }
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(sx + 6, sy + sh);
  ctx.lineTo(sx + sw - 6, sy + sh);
  ctx.lineTo(sx + sw + 195, 526);
  ctx.lineTo(sx + 56, 526);
  ctx.closePath();
  ctx.fill();

  // Distinct layered morning sun-ray bands & upper warm bloom during dawn ending!
  if (isDawn) {
    const dawnBloom = ctx.createRadialGradient(sx + sw * 0.5, sy + sh, 12, sx + sw * 0.5, sy + sh + 40, 290);
    dawnBloom.addColorStop(0, 'rgba(255, 236, 176, 0.45)');
    dawnBloom.addColorStop(0.5, 'rgba(255, 198, 108, 0.18)');
    dawnBloom.addColorStop(1, 'rgba(240, 150, 62, 0)');
    ctx.fillStyle = dawnBloom;
    ctx.fillRect(sx - 180, sy, sw + 420, 380);

    // Individual mullion-sliced golden sun shafts cutting diagonally down
    for (let ray = 0; ray < 4; ray++) {
      const rx1 = sx + 18 + ray * 74;
      const rx2 = rx1 + 42;
      const rayGrad = ctx.createLinearGradient(rx1, sy + sh, rx1 + 145, 510);
      rayGrad.addColorStop(0, 'rgba(255, 240, 184, 0.28)');
      rayGrad.addColorStop(0.6, 'rgba(255, 206, 118, 0.14)');
      rayGrad.addColorStop(1, 'rgba(245, 174, 82, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rx1, sy + sh);
      ctx.lineTo(rx2, sy + sh);
      ctx.lineTo(rx2 + 160, 526);
      ctx.lineTo(rx1 + 122, 526);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.restore();
}

function paintReturnDoorway(ctx, state, t) {
  // Far-left 返回前堂: x:46, y:164, w:138, h:284
  const dx = 46;
  const dy = 164;
  const dw = 138;
  const dh = 284;
  const flicker = 0.94 + 0.06 * Math.sin(t * 4.2);

  ctx.save();
  // Carved stone-and-timber arched doorway surround
  ctx.fillStyle = '#0c191e';
  ctx.beginPath();
  ctx.moveTo(dx - 10, dy + dh);
  ctx.lineTo(dx - 10, dy + 42);
  ctx.quadraticCurveTo(dx + dw / 2, dy - 26, dx + dw + 10, dy + 42);
  ctx.lineTo(dx + dw + 10, dy + dh);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 176, 98, 0.32)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Warm amber lantern-lit interior of Room 1 visible through the arch!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx, dy + dh);
  ctx.lineTo(dx, dy + 44);
  ctx.quadraticCurveTo(dx + dw / 2, dy - 12, dx + dw, dy + 44);
  ctx.lineTo(dx + dw, dy + dh);
  ctx.closePath();
  ctx.clip();

  const warmHall = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
  warmHall.addColorStop(0, '#572812');
  warmHall.addColorStop(0.45, '#b66424');
  warmHall.addColorStop(0.8, '#6e3415');
  warmHall.addColorStop(1, '#2d140a');
  ctx.fillStyle = warmHall;
  ctx.fillRect(dx, dy, dw, dh);

  // Radiant golden lantern glimpse inside Room 1
  const lanGlow = ctx.createRadialGradient(dx + 58, dy + 92, 6, dx + 58, dy + 110, 125);
  lanGlow.addColorStop(0, `rgba(255, 240, 178, ${0.88 * flicker})`);
  lanGlow.addColorStop(0.45, `rgba(255, 168, 68, ${0.48 * flicker})`);
  lanGlow.addColorStop(1, 'rgba(180, 78, 22, 0)');
  ctx.fillStyle = lanGlow;
  ctx.fillRect(dx, dy, dw, dh);

  // Miniature hanging lantern silhouette inside the doorway
  ctx.fillStyle = '#3a1a0c';
  ctx.fillRect(dx + 56, dy + 10, 2, 42);
  ctx.fillStyle = '#ffd782';
  drawRoundedRect(ctx, dx + 44, dy + 50, 26, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#4a210f';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, dx + 44, dy + 50, 26, 36, 8);
  ctx.stroke();

  // Swung-open mahogany door edge on left jamb
  ctx.fillStyle = '#33140e';
  ctx.fillRect(dx, dy + 24, 16, dh - 24);
  ctx.strokeStyle = '#d49a4c';
  ctx.lineWidth = 1;
  ctx.strokeRect(dx + 2, dy + 32, 12, dh - 44);
  ctx.restore();

  // Small gilded plaque above doorway: 前堂灯火
  ctx.fillStyle = '#1d100a';
  drawRoundedRect(ctx, dx + 20, dy - 30, dw - 40, 24, 3);
  ctx.fill();
  ctx.strokeStyle = '#d9a452';
  ctx.lineWidth = 1.4;
  drawRoundedRect(ctx, dx + 20, dy - 30, dw - 40, 24, 3);
  ctx.stroke();
  ctx.font = `700 13px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8d48c';
  ctx.fillText('前 堂 灯 火', dx + dw / 2, dy - 17.5);

  // Warm amber spill wedge across left vault flagstones
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const spill = ctx.createLinearGradient(dx + dw * 0.5, dy + dh - 20, dx + dw + 220, 530);
  spill.addColorStop(0, `rgba(255, 178, 78, ${0.34 * flicker})`);
  spill.addColorStop(0.55, `rgba(220, 126, 44, ${0.15 * flicker})`);
  spill.addColorStop(1, 'rgba(180, 90, 24, 0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(dx, dy + dh);
  ctx.lineTo(dx + dw, dy + dh);
  ctx.lineTo(dx + dw + 215, 540);
  ctx.lineTo(dx - 16, 540);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function paintArchiveCabinet(ctx, state) {
  // Center-left 甲午账柜: x:386, y:112, w:214, h:242
  const cx = 386;
  const cy = 112;
  const cw = 214;
  const ch = 242;
  const ledgerRead = Boolean(state.flags && state.flags.readSecretLedger);

  ctx.save();
  // Cast shadow
  ctx.fillStyle = 'rgba(3, 8, 10, 0.6)';
  ctx.fillRect(cx + 8, cy + 8, cw, ch + 84);

  // Lower solid cedar base pedestal under drawers
  ctx.fillStyle = '#121b1e';
  ctx.fillRect(cx + 4, cy + ch - 4, cw - 8, 92);
  ctx.strokeStyle = 'rgba(128, 198, 190, 0.14)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(cx + 10, cy + ch + 4, cw - 20, 74);

  // Main blackened-elm apothecary archive cabinet body
  const cabGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy);
  cabGrad.addColorStop(0, '#1e282a');
  cabGrad.addColorStop(0.5, '#263234');
  cabGrad.addColorStop(1, '#141d1f');
  ctx.fillStyle = cabGrad;
  ctx.fillRect(cx, cy, cw, ch);

  // Ornate top cornice
  ctx.fillStyle = '#2d393a';
  ctx.fillRect(cx - 8, cy - 8, cw + 16, 12);
  ctx.fillStyle = 'rgba(186, 224, 218, 0.25)';
  ctx.fillRect(cx - 6, cy - 7, cw + 12, 2);

  // 4 columns x 5 rows of apothecary ledger drawers
  const cols = 4;
  const rows = 5;
  const pad = 10;
  const dw = (cw - pad * 2 - (cols - 1) * 5) / cols;
  const dh = (ch - pad * 2 - (rows - 1) * 5) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = cx + pad + c * (dw + 5);
      const dy = cy + pad + r * (dh + 5);
      const isOpenDrawer = r === 2 && (c === 1 || c === 2);

      if (isOpenDrawer && c === 2) continue; // Merged wide open drawer across cols 1-2
      if (isOpenDrawer && c === 1) {
        // Pulled-out secret 1894 ledger drawer with scrolls spilling out!
        const wideW = dw * 2 + 5;
        const pull = ledgerRead ? 16 : 9;
        // Dark drawer interior recess
        ctx.fillStyle = '#091012';
        ctx.fillRect(dx, dy, wideW, dh);

        // Spilling parchment scrolls & red-ribboned 1894 bound ledger
        ctx.fillStyle = '#d9c192';
        ctx.fillRect(dx + 8, dy + 4, wideW - 22, dh - 6);
        ctx.fillStyle = '#263d52';
        ctx.fillRect(dx + 14, dy + 2, 42, dh - 2);
        // Crimson bookmark ribbon draped over front edge
        ctx.fillStyle = '#c43125';
        ctx.fillRect(dx + 40, dy + 8, 5, dh + pull + 8);

        // Pulled drawer front plate
        ctx.fillStyle = '#2f3d3e';
        ctx.fillRect(dx - 2, dy + pull, wideW + 4, dh - 4);
        ctx.strokeStyle = '#d4a353';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(dx - 1, dy + pull + 1, wideW + 2, dh - 6);

        // Glowing brass pull ring + ivory tag 甲午·霜降
        ctx.fillStyle = '#ead8b2';
        ctx.fillRect(dx + 14, dy + pull + 6, wideW - 28, 15);
        ctx.font = `700 10px ${SERIF_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#7e1e15';
        ctx.fillText('甲午 · 霜降', dx + wideW / 2, dy + pull + 13.5);
        continue;
      }

      // Standard closed drawer face
      ctx.fillStyle = '#182326';
      ctx.fillRect(dx, dy, dw, dh);
      ctx.strokeStyle = 'rgba(130, 188, 184, 0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx + 0.5, dy + 0.5, dw - 1, dh - 1);

      // Miniature ivory paper label
      ctx.fillStyle = 'rgba(220, 206, 174, 0.65)';
      ctx.fillRect(dx + dw * 0.24, dy + 6, dw * 0.52, 8);

      // Antique brass drawer pull
      ctx.strokeStyle = '#b98b44';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dx + dw / 2, dy + dh * 0.66, 5, 0, Math.PI);
      ctx.stroke();
    }
  }

  // Brass corner clasps on cabinet frame
  ctx.fillStyle = '#b98b44';
  ctx.fillRect(cx, cy, 12, 4);
  ctx.fillRect(cx, cy, 4, 12);
  ctx.fillRect(cx + cw - 12, cy, 12, 4);
  ctx.fillRect(cx + cw - 4, cy, 4, 12);

  ctx.restore();
}

function paintAltarLampAndSandalwoodBox(ctx, state, t) {
  // Pedestal altar: x:596..864, y:336..458
  // 双鲤檀木匣: x:636, y:294, w:188, h:112
  const ax = 596;
  const ay = 342;
  const aw = 268;
  const ah = 114;
  const boxOpen = Math.max(0, Math.min(1, state.boxOpenAmount || 0));
  const deedVerified = Boolean(state.flags && state.flags.deedVerified);
  const flicker = 0.92 + 0.08 * Math.sin(t * 7.2);

  ctx.save();
  // Altar floor shadow
  ctx.fillStyle = 'rgba(2, 6, 8, 0.72)';
  ctx.beginPath();
  ctx.ellipse(ax + aw / 2, ay + ah + 4, aw * 0.54, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved sandalwood altar legs & lower apron
  ctx.fillStyle = '#211410';
  ctx.fillRect(ax + 14, ay + 24, 18, ah - 22);
  ctx.fillRect(ax + aw - 32, ay + 24, 18, ah - 22);
  ctx.fillStyle = '#2b1913';
  ctx.fillRect(ax + 10, ay + 16, aw - 20, 26);
  ctx.strokeStyle = 'rgba(222, 166, 84, 0.34)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(ax + 18, ay + 22, aw - 36, 14);

  // Altar tabletop perspective surface
  const topGrad = ctx.createLinearGradient(ax, ay - 8, ax, ay + 24);
  topGrad.addColorStop(0, '#44261a');
  topGrad.addColorStop(0.5, '#351c13');
  topGrad.addColorStop(1, '#20100a');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(ax + 8, ay - 6);
  ctx.lineTo(ax + aw - 8, ay - 6);
  ctx.lineTo(ax + aw + 4, ay + 20);
  ctx.lineTo(ax - 4, ay + 20);
  ctx.closePath();
  ctx.fill();

  // Antique woven teal-and-gold altar runner draped down center
  ctx.fillStyle = '#1b474c';
  ctx.fillRect(ax + 68, ay - 6, 132, 92);
  ctx.strokeStyle = '#d7a552';
  ctx.lineWidth = 2;
  ctx.strokeRect(ax + 74, ay - 4, 120, 84);

  // --- Bronze Lotus Oil Lamp (青铜长明灯) on left side of altar (x: 618, y: 276) ---
  const lx = 618;
  const ly = 276;

  // Warm radial glow around oil lamp
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const lampHalo = ctx.createRadialGradient(lx, ly, 4, lx, ly, 165);
  lampHalo.addColorStop(0, `rgba(255, 240, 178, ${0.72 * flicker})`);
  lampHalo.addColorStop(0.32, `rgba(255, 176, 68, ${0.34 * flicker})`);
  lampHalo.addColorStop(0.7, `rgba(218, 108, 28, ${0.1 * flicker})`);
  lampHalo.addColorStop(1, 'rgba(180, 80, 20, 0)');
  ctx.fillStyle = lampHalo;
  ctx.beginPath();
  ctx.arc(lx, ly, 165, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Patinated bronze stand
  const bronzeGrad = ctx.createLinearGradient(lx - 14, ly, lx + 14, ay + 6);
  bronzeGrad.addColorStop(0, '#c69a55');
  bronzeGrad.addColorStop(0.5, '#685942');
  bronzeGrad.addColorStop(1, '#34362e');
  ctx.fillStyle = bronzeGrad;
  // Base saucer
  ctx.beginPath();
  ctx.ellipse(lx, ay + 6, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stem
  ctx.fillRect(lx - 3.5, ly + 16, 7, ay - ly - 10);
  // Lotus oil bowl
  ctx.beginPath();
  ctx.moveTo(lx - 18, ly + 12);
  ctx.quadraticCurveTo(lx, ly + 24, lx + 18, ly + 12);
  ctx.lineTo(lx + 12, ly + 6);
  ctx.lineTo(lx - 12, ly + 6);
  ctx.closePath();
  ctx.fill();

  // Blazing golden flame teardrop
  const flameH = 22 + Math.sin(t * 9.5) * 2.5;
  const flameGrad = ctx.createRadialGradient(lx, ly - 4, 2, lx, ly - 4, 18);
  flameGrad.addColorStop(0, '#ffffff');
  flameGrad.addColorStop(0.38, '#fff0a4');
  flameGrad.addColorStop(0.78, '#ff982e');
  flameGrad.addColorStop(1, 'rgba(235, 84, 18, 0)');
  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(lx, ly + 8);
  ctx.bezierCurveTo(lx - 10, ly + 2, lx - 6, ly - 10, lx, ly - flameH);
  ctx.bezierCurveTo(lx + 6, ly - 10, lx + 10, ly + 2, lx, ly + 8);
  ctx.closePath();
  ctx.fill();

  // --- Ornate Twin-Carp Sandalwood Box (双鲤檀木匣) ---
  const bx = 668;
  const by = 306;
  const bw = 152;
  const bh = 68;

  // Soft golden-celadon radiance rising from inside box when opening/open!
  if (boxOpen > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const boxGlow = ctx.createRadialGradient(bx + bw / 2, by + 16, 6, bx + bw / 2, by + 8, 120 * (0.5 + 0.5 * boxOpen));
    boxGlow.addColorStop(0, `rgba(218, 255, 236, ${0.65 * boxOpen})`);
    boxGlow.addColorStop(0.45, `rgba(255, 214, 122, ${0.38 * boxOpen})`);
    boxGlow.addColorStop(1, 'rgba(110, 215, 195, 0)');
    ctx.fillStyle = boxGlow;
    ctx.beginPath();
    ctx.arc(bx + bw / 2, by + 10, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Open hinged sandalwood lid tilted behind box
  if (boxOpen > 0.04) {
    const lidH = 18 + boxOpen * 34;
    ctx.fillStyle = '#331710';
    ctx.beginPath();
    ctx.moveTo(bx + 6, by + 6);
    ctx.lineTo(bx + bw - 6, by + 6);
    ctx.lineTo(bx + bw - 14, by + 6 - lidH);
    ctx.lineTo(bx + 14, by + 6 - lidH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d9a452';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Crimson velvet lining visible inside opened lid
    ctx.fillStyle = '#6c1c1a';
    ctx.beginPath();
    ctx.moveTo(bx + 12, by + 4);
    ctx.lineTo(bx + bw - 12, by + 4);
    ctx.lineTo(bx + bw - 18, by + 10 - lidH);
    ctx.lineTo(bx + 18, by + 10 - lidH);
    ctx.closePath();
    ctx.fill();

    // Contents glowing inside the opened box: other half celadon jade carp + 1894 Original Deed
    // 1894 Original Deed parchment
    ctx.fillStyle = '#ead6ad';
    ctx.fillRect(bx + 20, by - 4 - boxOpen * 6, 62, 22);
    ctx.strokeStyle = '#8b683b';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 20, by - 4 - boxOpen * 6, 62, 22);
    // Miniature calligraphic strokes
    ctx.fillStyle = '#3a291a';
    ctx.fillRect(bx + 28, by - 1 - boxOpen * 6, 3, 14);
    ctx.fillRect(bx + 36, by - 1 - boxOpen * 6, 3, 12);
    ctx.fillRect(bx + 44, by - 1 - boxOpen * 6, 3, 14);

    // Bright vermilion cinnabar stamp on deed when verified!
    if (deedVerified) {
      ctx.fillStyle = '#e02f22';
      ctx.fillRect(bx + 56, by - 1 - boxOpen * 6, 16, 15);
      ctx.strokeStyle = '#ffe5b8';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 58, by + 1 - boxOpen * 6, 12, 11);
    }

    // Matching celadon-white jade carp gleaming on right side of interior
    const jx = bx + 110;
    const jy = by + 4 - boxOpen * 5;
    const jg = ctx.createRadialGradient(jx - 3, jy - 3, 2, jx, jy, 18);
    jg.addColorStop(0, '#f4fff9');
    jg.addColorStop(0.5, '#9ce0c8');
    jg.addColorStop(1, '#4b8f7b');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.ellipse(jx, jy, 18, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8fff5';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Main sandalwood box body
  const boxGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
  boxGrad.addColorStop(0, '#4f2418');
  boxGrad.addColorStop(0.55, '#391810');
  boxGrad.addColorStop(1, '#210d08');
  ctx.fillStyle = boxGrad;
  drawRoundedRect(ctx, bx, by + 6, bw, bh - 6, 4);
  ctx.fill();

  // Closed lid rim when boxOpen is small
  if (boxOpen <= 0.15) {
    ctx.fillStyle = '#5e2c1d';
    drawRoundedRect(ctx, bx - 3, by, bw + 6, 14, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 202, 118, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Brass corner bindings & twin-carp relief medallion clasp
  ctx.strokeStyle = '#d49d49';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, bx + 2, by + 8, bw - 4, bh - 10, 3);
  ctx.stroke();

  const claspX = bx + bw / 2;
  const claspY = by + 26;
  const medGrad = ctx.createRadialGradient(claspX - 3, claspY - 3, 2, claspX, claspY, 17);
  medGrad.addColorStop(0, '#fff0b8');
  medGrad.addColorStop(0.55, '#cf973f');
  medGrad.addColorStop(1, '#684414');
  ctx.fillStyle = medGrad;
  ctx.beginPath();
  ctx.arc(claspX, claspY, 15, 0, Math.PI * 2);
  ctx.fill();
  // Engraved twin-carp yin-yang curves on clasp
  ctx.strokeStyle = '#3a2208';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(claspX - 3, claspY, 6, Math.PI * 0.6, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(claspX + 3, claspY, 6, -Math.PI * 0.4, Math.PI * 0.9);
  ctx.stroke();

  ctx.restore();
}

function paintMirrorNicheAndOpticalBeam(ctx, state, seed, t) {
  // Far-right 照影壁龛: x:938, y:126, w:228, h:238
  const nx = 938;
  const ny = 126;
  const nw = 228;
  const nh = 238;
  const beam = Math.max(0, Math.min(1, state.beamIntensity || 0));
  const mirrorPlaced = beam > 0.05 || Boolean(state.flags && state.flags.mirrorBeamLit);

  const lampOriginX = 618;
  const lampOriginY = 272;
  const mirrorX = nx + 42;
  const mirrorY = ny + 148;
  const muralX = nx + 132;
  const muralY = ny + 96;

  ctx.save();
  // Outer carved stone niche pilasters & arch
  ctx.fillStyle = '#09151a';
  drawRoundedRect(ctx, nx - 6, ny - 6, nw + 12, nh + 14, 12);
  ctx.fill();
  ctx.strokeStyle = beam > 0.1 ? 'rgba(255, 224, 134, 0.52)' : 'rgba(128, 206, 200, 0.28)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, nx - 6, ny - 6, nw + 12, nh + 14, 12);
  ctx.stroke();

  // Recessed dark basalt stone mural chamber
  const nicheGrad = ctx.createRadialGradient(muralX, muralY, 16, muralX, muralY, 155);
  if (beam > 0.05) {
    nicheGrad.addColorStop(0, `rgba(116, 86, 36, ${0.42 + 0.45 * beam})`);
    nicheGrad.addColorStop(0.55, '#172b30');
    nicheGrad.addColorStop(1, '#081317');
  } else {
    nicheGrad.addColorStop(0, '#13282e');
    nicheGrad.addColorStop(1, '#071216');
  }
  ctx.fillStyle = nicheGrad;
  drawRoundedRect(ctx, nx + 4, ny + 4, nw - 8, nh - 8, 8);
  ctx.fill();

  // Stone niche ledge at bottom
  ctx.fillStyle = '#1b3137';
  ctx.fillRect(nx - 10, ny + nh - 4, nw + 20, 14);
  ctx.fillStyle = 'rgba(160, 232, 226, 0.25)';
  ctx.fillRect(nx - 8, ny + nh - 3, nw + 16, 2);

  // --- Carved Basalt Twin-Carp & Bagua Constellation Relief ---
  ctx.save();
  ctx.translate(muralX, muralY);
  const pulse = 0.85 + 0.15 * Math.sin(t * 3.8);

  // Base dim stone engraving (always subtly visible)
  const reliefStroke = beam > 0.05
    ? `rgba(255, 226, 132, ${(0.25 + 0.75 * beam * pulse).toFixed(3)})`
    : 'rgba(130, 198, 194, 0.26)';

  // Outer compass ring & 8-trigram ticks
  ctx.strokeStyle = reliefStroke;
  ctx.lineWidth = beam > 0.05 ? 2.2 : 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 45, Math.sin(a) * 45);
    ctx.lineTo(Math.cos(a) * 55, Math.sin(a) * 55);
    ctx.stroke();
  }

  // Intertwined Twin-Carp engraving (双鲤相向)
  ctx.lineWidth = beam > 0.05 ? 2.6 : 1.5;
  // Upper-left carp arc
  ctx.beginPath();
  ctx.moveTo(-26, 6);
  ctx.bezierCurveTo(-30, -24, 6, -34, 24, -14);
  ctx.bezierCurveTo(10, -6, -6, -12, -14, 4);
  ctx.closePath();
  ctx.stroke();
  if (beam > 0.05) {
    ctx.fillStyle = `rgba(255, 224, 128, ${(0.22 * beam * pulse).toFixed(3)})`;
    ctx.fill();
  }

  // Lower-right carp arc
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.bezierCurveTo(30, 24, -6, 34, -24, 14);
  ctx.bezierCurveTo(-10, 6, 6, 12, 14, -4);
  ctx.closePath();
  ctx.stroke();
  if (beam > 0.05) {
    ctx.fillStyle = `rgba(255, 224, 128, ${(0.22 * beam * pulse).toFixed(3)})`;
    ctx.fill();
  }

  // Luminous golden constellation glow + inscription 子时坤位 when mirror beam hits!
  if (beam > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 86);
    aura.addColorStop(0, `rgba(255, 248, 198, ${(0.72 * beam * pulse).toFixed(3)})`);
    aura.addColorStop(0.45, `rgba(255, 196, 82, ${(0.4 * beam).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.fill();

    // Concentric optical diffraction rings
    ctx.strokeStyle = `rgba(255, 236, 168, ${(0.42 * beam).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 68 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Glowing etched glyphs beneath mural
    ctx.font = `700 13px ${SERIF_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(255, 236, 166, ${(0.95 * beam).toFixed(3)})`;
    ctx.shadowColor = 'rgba(255, 180, 50, 0.9)';
    ctx.shadowBlur = 10;
    ctx.fillText('子时坤位 · 双鲤相向', 0, 74);
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  // --- Bronze Mirror Bracket on lower-left lip of niche ---
  ctx.fillStyle = '#5c4628';
  ctx.fillRect(mirrorX - 18, ny + nh - 26, 36, 22);
  ctx.strokeStyle = '#c8984c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(mirrorX, mirrorY + 10, 16, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  if (mirrorPlaced) {
    // Mounted Antique Bronze Mirror gleaming intensely at the beam junction
    ctx.save();
    ctx.translate(mirrorX, mirrorY);
    ctx.rotate(-0.28);
    const rim = ctx.createLinearGradient(-16, -24, 16, 24);
    rim.addColorStop(0, '#fff0b8');
    rim.addColorStop(0.5, '#c48f3e');
    rim.addColorStop(1, '#5d3e14');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    const glass = ctx.createLinearGradient(-10, -18, 10, 18);
    glass.addColorStop(0, '#ffffff');
    glass.addColorStop(0.45, '#ffeaab');
    glass.addColorStop(1, '#84b9b0');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Extra bright specular highlight glint along chased bronze mirror rim
    ctx.strokeStyle = 'rgba(255, 252, 224, 0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13.5, 23.5, 0, -Math.PI * 0.72, -Math.PI * 0.18);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5, -17, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- BREATHTAKING GOLDEN OPTICAL LIGHT BEAM (Oil Lamp -> Mirror -> Niche Mural!) ---
  if (beam > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const shimmer = 0.9 + 0.1 * Math.sin(t * 5.6);

    // Segment 1: Oil lamp (618, 272) -> Mounted bronze mirror (mirrorX, mirrorY)
    drawOpticalRay(ctx, lampOriginX, lampOriginY, mirrorX, mirrorY, 22, 10, beam * shimmer);

    // Segment 2: Reflected bright beam from mirror (mirrorX, mirrorY) -> Twin-Carp Mural (muralX, muralY)
    drawOpticalRay(ctx, mirrorX, mirrorY, muralX, muralY, 16, 48, beam * shimmer);

    // Brilliant specular star flare right on the bronze mirror surface!
    const flare = ctx.createRadialGradient(mirrorX, mirrorY, 2, mirrorX, mirrorY, 44);
    flare.addColorStop(0, `rgba(255, 255, 240, ${(0.95 * beam).toFixed(3)})`);
    flare.addColorStop(0.35, `rgba(255, 214, 108, ${(0.58 * beam).toFixed(3)})`);
    flare.addColorStop(1, 'rgba(255, 174, 52, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(mirrorX, mirrorY, 44, 0, Math.PI * 2);
    ctx.fill();

    // Cross flare lines on mirror
    ctx.strokeStyle = `rgba(255, 248, 206, ${(0.8 * beam).toFixed(3)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(mirrorX - 24, mirrorY);
    ctx.lineTo(mirrorX + 24, mirrorY);
    ctx.moveTo(mirrorX, mirrorY - 24);
    ctx.lineTo(mirrorX, mirrorY + 24);
    ctx.stroke();

    // Golden sparkling motes & twinkling 4-point micro-stars dancing along both ray segments!
    for (let i = 0; i < 42; i++) {
      const u = (hash01(seed + 131, i * 2) + t * 0.08) % 1;
      const onSecond = i % 3 === 0;
      const x1 = onSecond ? mirrorX : lampOriginX;
      const y1 = onSecond ? mirrorY : lampOriginY;
      const x2 = onSecond ? muralX : mirrorX;
      const y2 = onSecond ? muralY : mirrorY;
      const spread = (hash01(seed + 131, i * 2 + 1) - 0.5) * (onSecond ? 32 : 20);
      const px = x1 + (x2 - x1) * u + Math.sin(t * 2.4 + i) * 4;
      const py = y1 + (y2 - y1) * u + spread + Math.cos(t * 2.1 + i) * 3;
      const rad = 1.2 + hash01(seed + 131, i * 3) * 2.0;
      const twinkle = 0.65 + 0.35 * Math.sin(t * 4.5 + i * 1.9);
      ctx.fillStyle = `rgba(255, 246, 196, ${(0.88 * beam * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling 4-point diamond glint on every 4th mote
      if (i % 4 === 0) {
        const starR = 4.5 + rad * 1.4;
        ctx.strokeStyle = `rgba(255, 250, 214, ${(0.75 * beam * twinkle).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px - starR, py);
        ctx.lineTo(px + starR, py);
        ctx.moveTo(px, py - starR);
        ctx.lineTo(px, py + starR);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawOpticalRay(ctx, x1, y1, x2, y2, w1, w2, intensity) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  // Outer soft volumetric amber cone
  const gradOuter = ctx.createLinearGradient(x1, y1, x2, y2);
  gradOuter.addColorStop(0, `rgba(255, 224, 128, ${(0.42 * intensity).toFixed(3)})`);
  gradOuter.addColorStop(0.55, `rgba(255, 198, 92, ${(0.28 * intensity).toFixed(3)})`);
  gradOuter.addColorStop(1, `rgba(255, 214, 118, ${(0.34 * intensity).toFixed(3)})`);
  ctx.fillStyle = gradOuter;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * w1, y1 + ny * w1);
  ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
  ctx.lineTo(x2 - nx * w2, y2 - ny * w2);
  ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
  ctx.closePath();
  ctx.fill();

  // Bright golden-white inner optical core
  const gradCore = ctx.createLinearGradient(x1, y1, x2, y2);
  gradCore.addColorStop(0, `rgba(255, 252, 225, ${(0.82 * intensity).toFixed(3)})`);
  gradCore.addColorStop(0.5, `rgba(255, 232, 148, ${(0.64 * intensity).toFixed(3)})`);
  gradCore.addColorStop(1, `rgba(255, 240, 172, ${(0.72 * intensity).toFixed(3)})`);
  ctx.fillStyle = gradCore;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * (w1 * 0.28), y1 + ny * (w1 * 0.28));
  ctx.lineTo(x2 + nx * (w2 * 0.24), y2 + ny * (w2 * 0.24));
  ctx.lineTo(x2 - nx * (w2 * 0.24), y2 - ny * (w2 * 0.24));
  ctx.lineTo(x1 - nx * (w1 * 0.28), y1 - ny * (w1 * 0.28));
  ctx.closePath();
  ctx.fill();
}

function paintFlagstoneFloor(ctx, state) {
  // Slate flagstone floor: y: 438..542
  const fy = 438;
  const fh = 104;
  const isDawn = Boolean(state.ending);

  const floorGrad = ctx.createLinearGradient(0, fy, 0, fy + fh);
  floorGrad.addColorStop(0, '#091519');
  floorGrad.addColorStop(0.42, '#13262c');
  floorGrad.addColorStop(1, '#091317');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, fy, 1280, fh);

  // Flagstone masonry grid
  ctx.strokeStyle = 'rgba(3, 8, 10, 0.65)';
  ctx.lineWidth = 1.6;
  const rows = [458, 484, 514];
  for (const ry of rows) {
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(1280, ry);
    ctx.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    const bx = 640 + i * 138;
    const tx = 640 + i * 94;
    ctx.beginPath();
    ctx.moveTo(tx, fy);
    ctx.lineTo(bx, fy + fh);
    ctx.stroke();
  }

  // Skylight & altar reflection pool on stone flagstones
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const pool = ctx.createRadialGradient(730, 488, 16, 730, 488, 250);
  if (isDawn) {
    pool.addColorStop(0, 'rgba(255, 214, 138, 0.22)');
    pool.addColorStop(1, 'rgba(240, 178, 92, 0)');
  } else {
    pool.addColorStop(0, 'rgba(116, 212, 206, 0.16)');
    pool.addColorStop(1, 'rgba(70, 150, 150, 0)');
  }
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(730, 488, 250, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintVaultAtmosphere(ctx, state, seed, t) {
  const isDawn = Boolean(state.ending);

  // Floating silver-teal (or lush golden dawn!) dust motes
  ctx.save();
  const moteCount = isDawn ? 64 : 36;
  for (let i = 0; i < moteCount; i++) {
    const inDawnShaft = isDawn && i >= 32;
    const bx = inDawnShaft
      ? 490 + hash01(seed + 157, i * 3) * 440
      : 160 + hash01(seed + 157, i * 3) * 980;
    const by = inDawnShaft
      ? 96 + hash01(seed + 157, i * 3 + 1) * 390
      : 92 + hash01(seed + 157, i * 3 + 1) * 380;
    const r = (inDawnShaft ? 1.3 : 0.8) + hash01(seed + 157, i * 3 + 2) * (inDawnShaft ? 2.1 : 1.5);
    const mx = bx + Math.sin(t * 0.5 + i * 1.2) * 14;
    const my = by + Math.cos(t * 0.4 + i * 0.8) * 8;
    const a = (inDawnShaft ? 0.34 : 0.18) + 0.36 * (0.5 + 0.5 * Math.sin(t * 2.0 + i));
    ctx.fillStyle = isDawn
      ? `rgba(255, 232, 158, ${a.toFixed(3)})`
      : `rgba(154, 236, 228, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle grain texture
  const grain = getVaultGrain(seed);
  if (grain) {
    ctx.save();
    const pattern = ctx.createPattern(grain, 'repeat');
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 46, 1280, 496);
    }
    ctx.restore();
  }

  // Deep vault vignette framing
  const vig = ctx.createRadialGradient(640, 290, 330, 640, 290, 770);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.75, 'rgba(4, 10, 14, 0.18)');
  vig.addColorStop(1, 'rgba(3, 8, 11, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 46, 1280, 496);
}

export function paintVaultRoom(ctx, state = {}) {
  const seed = (state.seed || 1) | 0;
  const t = typeof state.time === 'number' ? state.time : 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 46, 1280, 496);
  ctx.clip();

  paintVaultWallsAndMasonry(ctx, state, seed, t);
  paintClerestorySkylight(ctx, state, seed, t);
  paintReturnDoorway(ctx, state, t);
  paintArchiveCabinet(ctx, state);
  paintFlagstoneFloor(ctx, state);
  paintAltarLampAndSandalwoodBox(ctx, state, t);
  paintMirrorNicheAndOpticalBeam(ctx, state, seed, t);
  paintVaultAtmosphere(ctx, state, seed, t);

  ctx.restore();
}
