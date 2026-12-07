// Hand-painted Canvas 2D HUD, glowing hotspot beacons, 4-item inventory strip,
// dialogue box + memory badge, branching choices, ending settlement banner, and custom cursor.

import { paintCharacterPortrait } from './character-painter.js';
import { formatElapsedTime, getCurrentRoomHotspots } from './game-state.js';

const SERIF_FONT = "'Noto Serif CJK SC', 'Songti SC', 'STSong', serif";
const SANS_FONT = "'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

const DEFAULT_INVENTORY = [
  { id: 'key', name: '铜钥匙', subtitle: '后房暗库匙', owned: false, used: false },
  { id: 'ticket', name: '泛黄当票', subtitle: '甲午旧票', owned: false, used: false },
  { id: 'cinnabar', name: '朱砂印泥', subtitle: '青花印盒', owned: false, used: false },
  { id: 'mirror', name: '古铜镜', subtitle: '照影铜镜', owned: false, used: false },
];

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

function wrapTextLines(ctx, text, maxWidth) {
  if (!text) return [];
  const paragraphs = String(text).split('\n');
  const lines = [];
  for (const para of paragraphs) {
    let cur = '';
    for (const ch of para) {
      const next = cur + ch;
      if (ctx.measureText(next).width > maxWidth && cur.length > 0) {
        lines.push(cur);
        cur = ch;
      } else {
        cur = next;
      }
    }
    if (cur) lines.push(cur);
  }
  return lines;
}

export function getHudLayout(state = {}) {
  const inv = Array.isArray(state.inventory) && state.inventory.length >= 4
    ? state.inventory.slice(0, 4)
    : DEFAULT_INVENTORY;

  const inventorySlots = inv.map((item, i) => ({
    index: i,
    id: item.id,
    x: 806 + i * 111,
    y: 572,
    w: 104,
    h: 126,
  }));

  const choices = Array.isArray(state.dialogueChoices) ? state.dialogueChoices : [];
  const n = choices.length;
  const startY = 536 - n * 52;
  const choiceBoxes = choices.map((choice, i) => ({
    index: i,
    id: choice.id || `choice_${i}`,
    choice,
    x: 432,
    y: startY + i * 52,
    w: 530,
    h: 44,
  }));

  const doorUnlocked = Boolean(state.flags && state.flags.doorUnlocked);

  return {
    topButtons: {
      roomToggle: { x: 816, y: 8, w: 136, h: 30, visible: doorUnlocked },
      hint: { x: 960, y: 8, w: 94, h: 30, visible: true },
      clues: { x: 1062, y: 8, w: 98, h: 30, visible: true },
      replay: { x: 1168, y: 8, w: 94, h: 30, visible: true },
    },
    dialogueBox: { x: 24, y: 548, w: 756, h: 156 },
    inventoryPanel: { x: 794, y: 548, w: 462, h: 156 },
    inventorySlots,
    choiceBoxes,
    choiceCards: choiceBoxes,
    closeupPanel: { x: 260, y: 62, w: 760, h: 452 },
    closeupClose: { x: 924, y: 74, w: 82, h: 30 },
    clueDrawer: { x: 874, y: 54, w: 388, h: 472 },
    clueDrawerClose: { x: 1188, y: 60, w: 62, h: 28 },
    endingReplay: { x: 356, y: 68, w: 88, h: 26 },
  };
}

// Compute smart non-overlapping pill position for each hotspot across both rooms
function getHotspotLabelPos(hs, state, layout) {
  const cx = hs.x + hs.w / 2;
  let lx = cx;
  let ly = hs.y - 16;

  // Hand-tuned editorial placements so zero labels overlap in Room 1 or Room 2
  const overrides = {
    window: { x: 122, y: 268 },
    rain_window: { x: 122, y: 268 },
    shen: { x: 286, y: 144 },
    pawnbroker: { x: 286, y: 144 },
    seal_box: { x: 424, y: 404 },
    ticket: { x: 558, y: 298 },
    jade: { x: 704, y: 404 },
    shelf: { x: 882, y: 84 },
    curio_shelf: { x: 882, y: 84 },
    door: { x: 1108, y: 114 },
    back_door: { x: 1108, y: 114 },
    vault_door: { x: 1108, y: 114 },
    back_to_hall: { x: 115, y: 122 },
    return_hall: { x: 115, y: 122 },
    front_door: { x: 115, y: 122 },
    vault_shen: { x: 286, y: 222 },
    shen_vault: { x: 286, y: 222 },
    archive_cabinet: { x: 493, y: 98 },
    ledger_cabinet: { x: 493, y: 98 },
    sandalwood_box: { x: 742, y: 416 },
    vault_box: { x: 742, y: 416 },
    mirror_stand: { x: 1052, y: 112 },
    mirror_niche: { x: 1052, y: 112 },
  };

  if (overrides[hs.id]) {
    lx = overrides[hs.id].x;
    ly = overrides[hs.id].y;
  }

  // Avoid dialogue choice stack cleanly (Shot 2)
  if (layout.choiceBoxes.length > 0) {
    const topChoiceY = layout.choiceBoxes[0].y;
    if (lx > 410 && lx < 980 && ly > topChoiceY - 22 && ly < 538) {
      if (hs.id === 'seal_box') {
        lx = 368;
        ly = 318;
      } else if (hs.id === 'ticket') {
        lx = 558;
        ly = 294;
      } else if (hs.id === 'jade') {
        lx = 716;
        ly = 294;
      } else {
        ly = Math.max(76, topChoiceY - 24);
      }
    }
  }

  // Avoid ending settlement banner cleanly (Shot 4: banner is x:340..940, y:56..252)
  if (state.ending) {
    if (lx > 322 && lx < 958 && ly > 48 && ly < 268) {
      if (hs.id === 'archive_cabinet' || hs.id === 'ledger_cabinet') {
        lx = 493;
        ly = 282;
      } else {
        ly = 278;
      }
    }
  }

  lx = Math.max(66, Math.min(1214, lx));
  ly = Math.max(66, Math.min(520, ly));
  return { x: lx, y: ly };
}

export function paintHotspotOverlays(ctx, state = {}, hotspots = []) {
  const t = typeof state.time === 'number' ? state.time : 0;
  const room = state.room || 'front_hall';
  const layout = getHudLayout(state);
  const pulse = 0.55 + 0.45 * Math.sin(t * 3.0);

  ctx.save();
  // Clip to playable scene viewport
  ctx.beginPath();
  ctx.rect(0, 46, 1280, 496);
  ctx.clip();

  if (Array.isArray(hotspots)) {
    for (const hs of hotspots) {
      if (!hs || hs.hidden || hs.enabled === false) continue;
      const isHovered = state.hoveredHotspot === hs.id;
      const accent = room === 'front_hall'
        ? (isHovered ? '#ffe08a' : '#f2bd66')
        : (isHovered ? '#ffe28c' : '#8ae4d8');

      // Subtle glowing interactive corner brackets around hotspot bounding box
      const bx = hs.x;
      const by = hs.y;
      const bw = hs.w;
      const bh = hs.h;
      const corner = Math.min(16, bw * 0.22, bh * 0.22);

      if (isHovered) {
        ctx.fillStyle = room === 'front_hall'
          ? 'rgba(255, 206, 108, 0.14)'
          : 'rgba(136, 236, 224, 0.15)';
        drawRoundedRect(ctx, bx, by, bw, bh, 8);
        ctx.fill();
      }

      ctx.strokeStyle = isHovered
        ? accent
        : room === 'front_hall'
          ? `rgba(246, 198, 108, ${(0.34 + 0.22 * pulse).toFixed(3)})`
          : `rgba(138, 232, 220, ${(0.36 + 0.24 * pulse).toFixed(3)})`;
      ctx.lineWidth = isHovered ? 2.4 : 1.5;

      // 4 crisp bracket corners
      ctx.beginPath();
      ctx.moveTo(bx, by + corner);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + corner, by);

      ctx.moveTo(bx + bw - corner, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw, by + corner);

      ctx.moveTo(bx + bw, by + bh - corner);
      ctx.lineTo(bx + bw, by + bh);
      ctx.lineTo(bx + bw - corner, by + bh);

      ctx.moveTo(bx + corner, by + bh);
      ctx.lineTo(bx, by + bh);
      ctx.lineTo(bx, by + bh - corner);
      ctx.stroke();

      // Pulsing golden/jade beacon diamond at hotspot focal center
      const dotX = hs.beaconX != null ? hs.beaconX : bx + bw / 2;
      const dotY = hs.beaconY != null ? hs.beaconY : by + bh * 0.5;
      const ringR = (isHovered ? 12 : 8.5) + pulse * 3.5;

      ctx.strokeStyle = isHovered
        ? 'rgba(255, 232, 146, 0.85)'
        : room === 'front_hall'
          ? `rgba(255, 208, 118, ${(0.45 * pulse).toFixed(3)})`
          : `rgba(146, 240, 228, ${(0.5 * pulse).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dotX, dotY, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = isHovered ? '#fff4c4' : accent;
      ctx.beginPath();
      ctx.arc(dotX, dotY, isHovered ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Crisp readable Chinese hotspot label pill
      const label = hs.tag || hs.label || hs.name || hs.id;
      const pos = getHotspotLabelPos(hs, state, layout);
      ctx.font = `600 13.5px ${SANS_FONT}`;
      const textW = ctx.measureText(label).width;
      const pillW = textW + 26;
      const pillH = 26;
      const px = pos.x - pillW / 2;
      const py = pos.y - pillH / 2;

      // Soft shadow beneath pill
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      drawRoundedRect(ctx, px + 1.5, py + 2, pillW, pillH, 13);
      ctx.fill();

      // Pill body
      ctx.fillStyle = isHovered
        ? 'rgba(46, 26, 12, 0.94)'
        : room === 'front_hall'
          ? 'rgba(20, 12, 8, 0.86)'
          : 'rgba(10, 24, 29, 0.88)';
      drawRoundedRect(ctx, px, py, pillW, pillH, 13);
      ctx.fill();

      ctx.strokeStyle = isHovered
        ? '#ffe082'
        : room === 'front_hall'
          ? 'rgba(235, 184, 96, 0.72)'
          : 'rgba(130, 226, 214, 0.76)';
      ctx.lineWidth = isHovered ? 2 : 1.3;
      drawRoundedRect(ctx, px, py, pillW, pillH, 13);
      ctx.stroke();

      // Tiny glowing status pip left of label text
      ctx.fillStyle = isHovered ? '#ffe694' : accent;
      ctx.beginPath();
      ctx.arc(px + 10, py + pillH / 2, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isHovered ? '#fff8df' : '#f7ebd2';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, px + 18, py + pillH / 2 + 0.5);
    }
  }

  // Click ripples
  if (Array.isArray(state.ripples)) {
    for (const rp of state.ripples) {
      const maxAge = rp.maxAge || 0.9;
      const prog = Math.max(0, Math.min(1, (rp.age || 0) / maxAge));
      const alpha = (1 - prog) * 0.9;
      const rad = 10 + prog * 46;
      ctx.strokeStyle = rp.color || '#ffe082';
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 2.4 * (1 - prog * 0.5);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rad * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Electric instant-feedback actionFlash burst banner (supports both live count-up & shot presets!)
  if (state.actionFlash && state.actionFlash.text) {
    const af = state.actionFlash;
    let alpha = 1;
    if (typeof af.duration === 'number' && af.duration > 0) {
      const rem = af.duration - (af.timer || 0);
      if (rem <= 0) alpha = 0;
      else alpha = Math.min(1, rem / 0.45);
    } else if (typeof af.timer === 'number') {
      alpha = af.timer <= 0 ? 0 : Math.min(1, af.timer / 0.4);
    }
    if (alpha > 0.01) {
      const fx = Math.max(190, Math.min(1090, af.x != null ? af.x : 640));
      const fy = Math.max(82, Math.min(460, af.y != null ? af.y : 84));
      const toneColors = {
        gold: '#ffe082',
        jade: '#8be8da',
        cinnabar: '#ff8a6b',
        info: '#e6d4a8',
      };
      const color = af.color || toneColors[af.tone] || '#ffe082';

      ctx.save();
      ctx.globalAlpha = alpha;

      // Radiant golden starburst rays behind the banner
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const burst = ctx.createRadialGradient(fx, fy, 4, fx, fy, 96);
      burst.addColorStop(0, 'rgba(255, 248, 206, 0.72)');
      burst.addColorStop(0.45, 'rgba(255, 204, 92, 0.34)');
      burst.addColorStop(1, 'rgba(255, 170, 50, 0)');
      ctx.fillStyle = burst;
      ctx.beginPath();
      ctx.arc(fx, fy, 96, 0, Math.PI * 2);
      ctx.fill();

      // Starburst needles
      ctx.strokeStyle = 'rgba(255, 238, 174, 0.65)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + t * 0.6;
        const r1 = 24;
        const r2 = i % 2 === 0 ? 74 : 52;
        ctx.beginPath();
        ctx.moveTo(fx + Math.cos(a) * r1, fy + Math.sin(a) * r1);
        ctx.lineTo(fx + Math.cos(a) * r2, fy + Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing calligraphy toast pill
      ctx.font = `700 16px ${SERIF_FONT}`;
      const tw = ctx.measureText(af.text || '').width;
      const bw = tw + 38;
      const bh = 36;
      ctx.fillStyle = 'rgba(28, 18, 9, 0.94)';
      drawRoundedRect(ctx, fx - bw / 2, fy - bh / 2, bw, bh, 18);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      drawRoundedRect(ctx, fx - bw / 2, fy - bh / 2, bw, bh, 18);
      ctx.stroke();

      ctx.fillStyle = '#fff5d1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255, 186, 56, 0.75)';
      ctx.shadowBlur = 8;
      ctx.fillText(`✦ ${af.text}`, fx, fy + 1);
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  }

  ctx.restore();
}

// Hand-painted rich icons inside the 4 bottom inventory slots
function paintInventoryIcon(ctx, itemId, cx, cy, owned, active, t) {
  ctx.save();
  ctx.translate(cx, cy);
  if (!owned) {
    ctx.globalAlpha = 0.28;
  }

  if (active && owned) {
    const pulse = 0.8 + 0.2 * Math.sin(t * 3.5);
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    halo.addColorStop(0, `rgba(255, 226, 134, ${0.46 * pulse})`);
    halo.addColorStop(1, 'rgba(255, 184, 68, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  if (itemId === 'key') {
    // Ornate antique Chinese brass key
    ctx.rotate(-0.42);
    const kg = ctx.createLinearGradient(-24, -10, 24, 10);
    kg.addColorStop(0, '#fff0b2');
    kg.addColorStop(0.5, '#d59d44');
    kg.addColorStop(1, '#7c5218');
    ctx.strokeStyle = kg;
    ctx.fillStyle = kg;
    // Cloud-scroll bow ring
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(-14, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-14, 0, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    // Shank & decorative collar
    ctx.fillRect(-4, -2.5, 28, 5);
    ctx.fillRect(12, 2, 4.5, 9);
    ctx.fillRect(19, 2, 4.5, 11);
    // Specular glint
    ctx.fillStyle = '#fff9de';
    ctx.fillRect(-1, -1.6, 20, 1.5);
  } else if (itemId === 'ticket') {
    // Aged mulberry pawn ticket with crimson seal chop
    ctx.rotate(-0.08);
    const pg = ctx.createLinearGradient(-22, -26, 22, 26);
    pg.addColorStop(0, '#f3e3bd');
    pg.addColorStop(0.6, '#d8bc88');
    pg.addColorStop(1, '#b1915b');
    ctx.fillStyle = pg;
    ctx.fillRect(-20, -24, 40, 48);
    ctx.strokeStyle = '#9e2b20';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-16, -20, 32, 40);
    // Miniature vertical calligraphy strokes
    ctx.strokeStyle = '#2d1e12';
    ctx.lineWidth = 1.6;
    for (const x of [-9, -1, 7, 12]) {
      ctx.beginPath();
      ctx.moveTo(x, -14);
      ctx.lineTo(x, 8);
      ctx.stroke();
    }
    // Red chop seal
    ctx.fillStyle = '#c82b20';
    ctx.fillRect(-13, 6, 11, 11);
    ctx.strokeStyle = '#f8e0be';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-11, 8, 7, 7);
  } else if (itemId === 'cinnabar') {
    // Open blue-and-white porcelain box brimming with vermilion cinnabar paste
    // Tilted lid behind
    ctx.fillStyle = '#dfe7ed';
    ctx.beginPath();
    ctx.ellipse(-12, -13, 13, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e548a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Porcelain bowl
    const bg = ctx.createLinearGradient(-22, -4, 22, 18);
    bg.addColorStop(0, '#f0f5f8');
    bg.addColorStop(0.65, '#c1ced8');
    bg.addColorStop(1, '#798b9b');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(2, 6, 21, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a4d80';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(2, 8, 19, 10, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Rich vermilion paste
    const vg = ctx.createRadialGradient(-2, 1, 2, 2, 3, 16);
    vg.addColorStop(0, '#ff6e54');
    vg.addColorStop(0.55, '#d93626');
    vg.addColorStop(1, '#8c1710');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.ellipse(2, 3, 15.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brass seal stick
    ctx.fillStyle = '#dfb05a';
    ctx.fillRect(17, -14, 7, 22);
    ctx.fillStyle = '#c82b20';
    ctx.fillRect(17, 5, 7, 3);
  } else if (itemId === 'mirror') {
    // Ornate circular antique bronze mirror with chased rim & crimson tassel
    // Tassel
    ctx.strokeStyle = '#c83226';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(11, 18);
    ctx.quadraticCurveTo(18, 26, 13, 30);
    ctx.stroke();
    // Chased bronze rim
    const rim = ctx.createLinearGradient(-22, -22, 22, 22);
    rim.addColorStop(0, '#fff0b8');
    rim.addColorStop(0.45, '#c6903d');
    rim.addColorStop(1, '#5d3d14');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(0, -2, 22, 0, Math.PI * 2);
    ctx.fill();
    // Inner reflective silver-teal face
    const face = ctx.createLinearGradient(-16, -18, 16, 14);
    face.addColorStop(0, '#f4fffc');
    face.addColorStop(0.45, '#99c4bc');
    face.addColorStop(1, '#446863');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(0, -2, 16.5, 0, Math.PI * 2);
    ctx.fill();
    // Diagonal optical gleam
    ctx.strokeStyle = 'rgba(255, 255, 245, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(6, -15);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 242, 195, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(10, -7);
    ctx.stroke();
  }
  ctx.restore();
}

function paintTopBar(ctx, state, layout) {
  const room = state.room || 'front_hall';
  const flags = state.flags || {};

  // Deep lacquered top bar (y: 0..46)
  const barGrad = ctx.createLinearGradient(0, 0, 0, 46);
  barGrad.addColorStop(0, '#18100c');
  barGrad.addColorStop(1, '#0d0907');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, 1280, 46);

  // Antique gold bottom hairline
  ctx.fillStyle = 'rgba(218, 166, 82, 0.55)';
  ctx.fillRect(0, 45, 1280, 1.5);

  // Red wax lantern emblem + Literary Title
  ctx.fillStyle = '#b92c20';
  drawRoundedRect(ctx, 16, 10, 26, 26, 4);
  ctx.fill();
  ctx.strokeStyle = '#f2c874';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, 18, 12, 22, 22, 3);
  ctx.stroke();
  ctx.font = `700 14px ${SERIF_FONT}`;
  ctx.fillStyle = '#fae7c5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('典', 29, 23.5);

  ctx.font = `700 19px ${SERIF_FONT}`;
  ctx.fillStyle = '#f7e6c4';
  ctx.textAlign = 'left';
  ctx.fillText('深夜当铺 · 听雨典当行', 52, 24);

  // Room badge pill
  const isVault = room === 'vault_room';
  const roomLabel = isVault ? '后房 · 听雨暗库' : '前堂 · 听雨当铺';
  ctx.fillStyle = isVault ? 'rgba(24, 72, 76, 0.85)' : 'rgba(92, 50, 18, 0.82)';
  drawRoundedRect(ctx, 294, 9, 148, 28, 14);
  ctx.fill();
  ctx.strokeStyle = isVault ? '#7ee0d4' : '#e8b35e';
  ctx.lineWidth = 1.3;
  drawRoundedRect(ctx, 294, 9, 148, 28, 14);
  ctx.stroke();
  ctx.font = `600 13px ${SANS_FONT}`;
  ctx.fillStyle = isVault ? '#cffaf4' : '#ffe9bc';
  ctx.textAlign = 'center';
  ctx.fillText(roomLabel, 368, 23.5);

  // Progress counters pill: 谜团 X/6 · 线索 Y/7 · 记忆 Z
  const puzzlesSolved = typeof state.puzzlesSolved === 'number' ? state.puzzlesSolved : 0;
  const cluesFound = typeof state.cluesFound === 'number'
    ? state.cluesFound
    : Array.isArray(state.clues)
      ? state.clues.length
      : 0;
  const memories = typeof flags.memoryTriggeredCount === 'number' ? flags.memoryTriggeredCount : 0;

  ctx.fillStyle = 'rgba(28, 20, 15, 0.88)';
  drawRoundedRect(ctx, 454, 9, 274, 28, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 168, 86, 0.36)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 454, 9, 274, 28, 14);
  ctx.stroke();
  ctx.font = `500 12.5px ${SANS_FONT}`;
  ctx.fillStyle = '#e7d2a8';
  ctx.textAlign = 'center';
  ctx.fillText(`谜团 ${puzzlesSolved}/6  ·  线索 ${cluesFound}/7  ·  记忆 ${memories}处`, 591, 23.5);

  // Top action buttons
  const btns = [
    {
      key: 'roomToggle',
      rect: layout.topButtons.roomToggle,
      label: isVault ? '← 返回前堂' : '前往听雨暗库 →',
      accent: isVault ? '#f2bd66' : '#7ee0d4',
    },
    { key: 'hint', rect: layout.topButtons.hint, label: '线索提示', accent: '#e0ae5c' },
    { key: 'clues', rect: layout.topButtons.clues, label: '账簿线索', accent: '#e0ae5c' },
    { key: 'replay', rect: layout.topButtons.replay, label: '再玩一次', accent: '#c98f50' },
  ];

  for (const b of btns) {
    if (!b.rect || !b.rect.visible) continue;
    const hovered = state.hoveredButton === b.key;
    ctx.fillStyle = hovered ? 'rgba(72, 46, 22, 0.95)' : 'rgba(32, 22, 16, 0.9)';
    drawRoundedRect(ctx, b.rect.x, b.rect.y, b.rect.w, b.rect.h, 6);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ffe394' : b.accent;
    ctx.lineWidth = hovered ? 1.8 : 1.2;
    drawRoundedRect(ctx, b.rect.x, b.rect.y, b.rect.w, b.rect.h, 6);
    ctx.stroke();
    ctx.font = `600 12.5px ${SANS_FONT}`;
    ctx.fillStyle = hovered ? '#fff8df' : '#f4e4c4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.rect.x + b.rect.w / 2, b.rect.y + b.rect.h / 2 + 0.5);
  }
}

function paintBottomDock(ctx, state, layout) {
  const t = typeof state.time === 'number' ? state.time : 0;

  // Deep lacquered dock backdrop (y: 540..720)
  const dockGrad = ctx.createLinearGradient(0, 540, 0, 720);
  dockGrad.addColorStop(0, '#120b08');
  dockGrad.addColorStop(1, '#090605');
  ctx.fillStyle = dockGrad;
  ctx.fillRect(0, 540, 1280, 180);

  // Gold horizontal divider above dock
  ctx.fillStyle = 'rgba(218, 166, 82, 0.58)';
  ctx.fillRect(0, 540, 1280, 1.8);

  // === LEFT: Dialogue Box ===
  const db = layout.dialogueBox;
  const dlgBg = ctx.createLinearGradient(db.x, db.y, db.x, db.y + db.h);
  dlgBg.addColorStop(0, '#1e140f');
  dlgBg.addColorStop(1, '#120b08');
  ctx.fillStyle = dlgBg;
  drawRoundedRect(ctx, db.x, db.y, db.w, db.h, 8);
  ctx.fill();

  ctx.strokeStyle = '#cfa052';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, db.x + 0.5, db.y + 0.5, db.w - 1, db.h - 1, 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246, 206, 132, 0.22)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, db.x + 5, db.y + 5, db.w - 10, db.h - 10, 5);
  ctx.stroke();

  const dlg = state.dialogue || {
    speaker: '沈素秋',
    portrait: 'shen',
    pose: 'calm',
    text: '「子时雨急，听雨典当行的灯还亮着。」',
    memoryBadge: '',
  };

  // Portrait bust frame (auto-infer from speaker when dlg.portrait is omitted)
  const portX = db.x + 14;
  const portY = db.y + 16;
  const portW = 96;
  const portH = 124;
  const speakerName = dlg.speaker || '旁白';
  const inferredPortrait = dlg.portrait
    || (speakerName.includes('沈') ? 'shen' : speakerName.includes('林') ? 'lin' : 'narrator');
  const portPose = dlg.pose || dlg.portraitMood || state.pawnbrokerPose || 'calm';
  paintCharacterPortrait(ctx, inferredPortrait, portX, portY, portW, portH, portPose, t);

  // Speaker Name
  const textX = portX + portW + 18;
  const headerY = db.y + 20;
  ctx.font = `700 20px ${SERIF_FONT}`;
  ctx.fillStyle = '#f5cb78';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(speakerName, textX, headerY);

  // Golden-Crimson Memory Badge Pill beside speaker name!
  if (dlg.memoryBadge) {
    const nameW = ctx.measureText(speakerName).width;
    const badgeX = textX + nameW + 14;
    const badgeY = headerY - 1;
    ctx.font = `600 12.5px ${SANS_FONT}`;
    const badgeText = dlg.memoryBadge;
    const maxBadgeW = db.x + db.w - badgeX - 16;
    const badgeW = Math.min(maxBadgeW, ctx.measureText(badgeText).width + 22);

    const badgeGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY);
    badgeGrad.addColorStop(0, 'rgba(176, 38, 28, 0.92)');
    badgeGrad.addColorStop(1, 'rgba(128, 30, 20, 0.92)');
    ctx.fillStyle = badgeGrad;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, 25, 12.5);
    ctx.fill();
    ctx.strokeStyle = '#ffd67c';
    ctx.lineWidth = 1.3;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, 25, 12.5);
    ctx.stroke();

    ctx.fillStyle = '#fff3cf';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, badgeX + 11, badgeY + 13);
  }

  // Subtle decorative divider under speaker row
  ctx.strokeStyle = 'rgba(222, 174, 92, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(textX, headerY + 30);
  ctx.lineTo(db.x + db.w - 18, headerY + 30);
  ctx.stroke();

  // Untruncated auto-wrapped Chinese dialogue text!
  const bodyMaxW = db.x + db.w - textX - 20;
  let fontSize = 19;
  let lineHeight = 27;
  ctx.font = `400 ${fontSize}px ${SERIF_FONT}`;
  let lines = wrapTextLines(ctx, dlg.text || '', bodyMaxW);
  if (lines.length > 3) {
    fontSize = 17.5;
    lineHeight = 24;
    ctx.font = `400 ${fontSize}px ${SERIF_FONT}`;
    lines = wrapTextLines(ctx, dlg.text || '', bodyMaxW);
  }

  ctx.fillStyle = '#f8efd9';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const bodyStartY = headerY + 38;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, textX, bodyStartY + idx * lineHeight);
  });

  // === RIGHT: 4-Item Inventory Strip ===
  const ip = layout.inventoryPanel;
  const invBg = ctx.createLinearGradient(ip.x, ip.y, ip.x, ip.y + ip.h);
  invBg.addColorStop(0, '#1b120d');
  invBg.addColorStop(1, '#100a07');
  ctx.fillStyle = invBg;
  drawRoundedRect(ctx, ip.x, ip.y, ip.w, ip.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#cfa052';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, ip.x + 0.5, ip.y + 0.5, ip.w - 1, ip.h - 1, 8);
  ctx.stroke();

  // Strip header
  ctx.font = `700 13.5px ${SERIF_FONT}`;
  ctx.fillStyle = '#f2c874';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('随身旧物 · 4件', ip.x + 14, ip.y + 14);

  ctx.font = `400 11px ${SANS_FONT}`;
  ctx.fillStyle = '#bfa276';
  ctx.textAlign = 'right';
  ctx.fillText('选中道具点击场景使用', ip.x + ip.w - 14, ip.y + 14);

  const items = Array.isArray(state.inventory) && state.inventory.length >= 4
    ? state.inventory.slice(0, 4)
    : DEFAULT_INVENTORY;

  layout.inventorySlots.forEach((slot, idx) => {
    const item = items[idx] || DEFAULT_INVENTORY[idx];
    const owned = Boolean(item.owned);
    const used = Boolean(item.used);
    const selected = owned && (state.selectedItem === item.id || Boolean(item.activeGlow));
    const hovered = state.hoveredItem === item.id || state.hoveredSlot === item.id;

    // Slot card base
    ctx.fillStyle = selected
      ? 'rgba(72, 44, 16, 0.92)'
      : owned
        ? (hovered ? 'rgba(46, 30, 18, 0.92)' : 'rgba(28, 19, 13, 0.9)')
        : 'rgba(16, 11, 9, 0.72)';
    drawRoundedRect(ctx, slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();

    // Glowing golden border when selected or activeGlow
    ctx.strokeStyle = selected
      ? '#ffe082'
      : owned
        ? (hovered ? '#f4c772' : 'rgba(210, 160, 82, 0.52)')
        : 'rgba(130, 102, 66, 0.25)';
    ctx.lineWidth = selected ? 2.4 : 1.2;
    drawRoundedRect(ctx, slot.x, slot.y, slot.w, slot.h, 6);
    ctx.stroke();

    // Hand-painted rich item icon
    paintInventoryIcon(ctx, item.id, slot.x + slot.w / 2, slot.y + 44, owned, selected, t);

    // Item name & subtitle
    ctx.font = `700 13.5px ${SERIF_FONT}`;
    ctx.fillStyle = owned ? (selected ? '#fff5d1' : '#f4e4c4') : 'rgba(182, 158, 126, 0.45)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.name || DEFAULT_INVENTORY[idx].name, slot.x + slot.w / 2, slot.y + 92);

    ctx.font = `400 11px ${SANS_FONT}`;
    ctx.fillStyle = owned ? '#c9ad7e' : 'rgba(155, 132, 102, 0.4)';
    const sub = item.shortTag || item.subtitle || DEFAULT_INVENTORY[idx].subtitle;
    ctx.fillText(owned ? sub : '待获取', slot.x + slot.w / 2, slot.y + 111);

    // Status micro-badge (Selected or Used)
    if (selected) {
      ctx.fillStyle = '#e5a73b';
      drawRoundedRect(ctx, slot.x + slot.w - 42, slot.y + 4, 38, 17, 4);
      ctx.fill();
      ctx.font = `700 10px ${SANS_FONT}`;
      ctx.fillStyle = '#201106';
      ctx.fillText('已选中', slot.x + slot.w - 23, slot.y + 13);
    } else if (used && owned) {
      ctx.fillStyle = 'rgba(34, 98, 86, 0.92)';
      drawRoundedRect(ctx, slot.x + slot.w - 42, slot.y + 4, 38, 17, 4);
      ctx.fill();
      ctx.strokeStyle = '#8ae4d4';
      ctx.lineWidth = 0.8;
      drawRoundedRect(ctx, slot.x + slot.w - 42, slot.y + 4, 38, 17, 4);
      ctx.stroke();
      ctx.font = `600 10px ${SANS_FONT}`;
      ctx.fillStyle = '#d6fff7';
      ctx.fillText('已使用', slot.x + slot.w - 23, slot.y + 13);
    }
  });
}

function paintDialogueChoices(ctx, state, layout) {
  if (!layout.choiceBoxes.length || state.closeup) return;

  ctx.save();
  for (const box of layout.choiceBoxes) {
    const ch = box.choice;
    const isHover = state.hoveredChoice === box.index || state.hoveredChoice === box.id || Boolean(ch.highlighted);

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    drawRoundedRect(ctx, box.x + 3, box.y + 4, box.w, box.h, 8);
    ctx.fill();

    // Lacquer card fill
    const bg = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y);
    if (isHover) {
      bg.addColorStop(0, 'rgba(66, 36, 18, 0.96)');
      bg.addColorStop(1, 'rgba(42, 22, 12, 0.95)');
    } else {
      bg.addColorStop(0, 'rgba(26, 16, 12, 0.94)');
      bg.addColorStop(1, 'rgba(18, 12, 9, 0.93)');
    }
    ctx.fillStyle = bg;
    drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 8);
    ctx.fill();

    ctx.strokeStyle = isHover ? '#ffe082' : 'rgba(222, 172, 88, 0.72)';
    ctx.lineWidth = isHover ? 2.2 : 1.4;
    drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 8);
    ctx.stroke();

    // Numbered antique gold badge (1, 2, 3)
    ctx.fillStyle = isHover ? '#f4c25e' : '#b88336';
    drawRoundedRect(ctx, box.x + 11, box.y + 9, 26, 26, 5);
    ctx.fill();
    ctx.font = `700 14px ${SANS_FONT}`;
    ctx.fillStyle = '#1b0f06';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(box.index + 1), box.x + 24, box.y + 22.5);

    // Right tag pill (朱砂记忆 / 试锁记忆 / 立场抉择 / 结局抉择)
    let tagReserved = 14;
    if (ch.tag) {
      ctx.font = `600 11.5px ${SANS_FONT}`;
      const tw = ctx.measureText(ch.tag).width + 18;
      const tx = box.x + box.w - tw - 11;
      const ty = box.y + 10;
      const isMem = ch.tagType === 'memory' || ch.tag.includes('记忆');
      const isEnd = ch.tagType === 'ending' || ch.tag.includes('结局');
      ctx.fillStyle = isMem
        ? 'rgba(176, 38, 28, 0.9)'
        : isEnd
          ? 'rgba(148, 96, 22, 0.92)'
          : 'rgba(24, 78, 82, 0.9)';
      drawRoundedRect(ctx, tx, ty, tw, 24, 12);
      ctx.fill();
      ctx.strokeStyle = isMem ? '#ffca7a' : isEnd ? '#ffe694' : '#8be6da';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, tx, ty, tw, 24, 12);
      ctx.stroke();

      ctx.fillStyle = '#fff5dc';
      ctx.textAlign = 'center';
      ctx.fillText(ch.tag, tx + tw / 2, ty + 12.5);
      tagReserved = tw + 24;
    }

    // Choice label text (auto-scales smoothly so even long ending choices never truncate!)
    const labelMaxW = box.w - 50 - tagReserved;
    let labelSize = 15;
    ctx.font = `600 ${labelSize}px ${SERIF_FONT}`;
    const rawLabel = ch.label || ch.text || '';
    while (labelSize > 11.5 && ctx.measureText(rawLabel).width > labelMaxW) {
      labelSize -= 0.75;
      ctx.font = `600 ${labelSize}px ${SERIF_FONT}`;
    }
    ctx.fillStyle = isHover ? '#fff8df' : '#f4e6c8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(rawLabel, box.x + 48, box.y + box.h / 2 + 0.5);
  }
  ctx.restore();
}

function paintClueDrawer(ctx, state, layout) {
  if (!state.showClueDrawer) return;
  const x = 874;
  const y = 54;
  const w = 388;
  const h = 472;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  drawRoundedRect(ctx, x + 5, y + 6, w, h, 8);
  ctx.fill();

  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, 'rgba(24, 16, 12, 0.96)');
  bg.addColorStop(1, 'rgba(14, 10, 8, 0.96)');
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4a152';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, x, y, w, h, 8);
  ctx.stroke();

  ctx.font = `700 18px ${SERIF_FONT}`;
  ctx.fillStyle = '#f5cb78';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('听雨账簿 · 已获线索', x + 18, y + 24);

  // Close button
  const cb = layout.clueDrawerClose;
  ctx.fillStyle = 'rgba(48, 28, 18, 0.95)';
  drawRoundedRect(ctx, cb.x, cb.y, cb.w, cb.h, 5);
  ctx.fill();
  ctx.strokeStyle = '#e0ae5c';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, cb.x, cb.y, cb.w, cb.h, 5);
  ctx.stroke();
  ctx.font = `600 12px ${SANS_FONT}`;
  ctx.fillStyle = '#f8e9cc';
  ctx.textAlign = 'center';
  ctx.fillText('关闭', cb.x + cb.w / 2, cb.y + cb.h / 2 + 0.5);

  ctx.strokeStyle = 'rgba(218, 168, 86, 0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 46);
  ctx.lineTo(x + w - 14, y + 46);
  ctx.stroke();

  const clues = Array.isArray(state.clues) ? state.clues : [];
  let cy = y + 62;
  if (clues.length === 0) {
    ctx.font = `400 14.5px ${SERIF_FONT}`;
    ctx.fillStyle = '#bfa57d';
    ctx.textAlign = 'left';
    ctx.fillText('暂未记录线索，点击柜台旧物或与沈素秋交谈。', x + 18, cy);
  } else {
    for (const c of clues) {
      if (cy > y + h - 34) break;
      const title = typeof c === 'string' ? c : (c.title || c.label || '');
      const detail = typeof c === 'string' ? '' : (c.summary || c.detail || c.text || '');
      ctx.fillStyle = '#c83426';
      ctx.beginPath();
      ctx.arc(x + 24, cy + 7, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `700 14.5px ${SERIF_FONT}`;
      ctx.fillStyle = '#f6e3bf';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(title, x + 36, cy);
      cy += 21;

      if (detail) {
        ctx.font = `400 13px ${SANS_FONT}`;
        ctx.fillStyle = '#cfb78f';
        const wrapped = wrapTextLines(ctx, detail, w - 54);
        for (const ln of wrapped) {
          if (cy > y + h - 22) break;
          ctx.fillText(ln, x + 36, cy);
          cy += 18;
        }
      }
      cy += 10;
    }
  }
  ctx.restore();
}

function paintEndingBanner(ctx, state) {
  const ending = state.ending;
  if (!ending) return;

  // Sleek upper-center banner (x: 340, y: 56, w: 600, h: 196) — NEVER hides characters, hotspots, dialogue, or inventory!
  const x = 340;
  const y = 56;
  const w = 600;
  const h = 196;

  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  drawRoundedRect(ctx, x + 5, y + 7, w, h, 10);
  ctx.fill();

  // Translucent dark lacquer & dawn-gold gradient card
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, 'rgba(26, 18, 14, 0.93)');
  bg.addColorStop(0.55, 'rgba(18, 16, 18, 0.92)');
  bg.addColorStop(1, 'rgba(14, 22, 24, 0.94)');
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fill();

  // Double antique-gold border
  ctx.strokeStyle = '#ebc06c';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, x + 1, y + 1, w - 2, h - 2, 9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 226, 152, 0.32)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, x + 6, y + 6, w - 12, h - 12, 6);
  ctx.stroke();

  // Top subtitle & ending-type badge row (supports both ENDING_CATALOG and shot-composer shapes)
  const mainTitle = ending.banner || ending.title || '真相揭晓 · 听雨终章';
  const subtitle = ending.banner ? (ending.title || ending.subtitle || '结局达成') : (ending.subtitle || '结局达成');
  const badge = ending.badge || '终章结算';
  const summaryText = ending.summary || (Array.isArray(ending.paragraphs) ? ending.paragraphs[0] : '') || '';

  // Optional replay button inside banner during live play (matches layout.endingReplay)
  if (!state.shotMode) {
    const rb = { x: 356, y: 68, w: 88, h: 26 };
    const rHover = state.hoveredButton === 'replay';
    ctx.fillStyle = rHover ? 'rgba(84, 52, 22, 0.96)' : 'rgba(38, 24, 15, 0.9)';
    drawRoundedRect(ctx, rb.x, rb.y, rb.w, rb.h, 5);
    ctx.fill();
    ctx.strokeStyle = rHover ? '#ffe694' : '#d4a152';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, rb.x, rb.y, rb.w, rb.h, 5);
    ctx.stroke();
    ctx.font = `600 11.5px ${SANS_FONT}`;
    ctx.fillStyle = '#faf0d7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('再入雨夜', rb.x + rb.w / 2, rb.y + rb.h / 2 + 0.5);
  }

  ctx.font = `600 12.5px ${SANS_FONT}`;
  const subW = ctx.measureText(subtitle).width + 20;
  const badW = ctx.measureText(badge).width + 20;
  const rowTotalW = subW + badW + 10;
  const rowX = x + (w - rowTotalW) / 2;

  ctx.fillStyle = 'rgba(176, 44, 32, 0.88)';
  drawRoundedRect(ctx, rowX, y + 14, subW, 23, 11.5);
  ctx.fill();
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, rowX, y + 14, subW, 23, 11.5);
  ctx.stroke();
  ctx.fillStyle = '#fff2d0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subtitle, rowX + subW / 2, y + 26);

  ctx.fillStyle = 'rgba(30, 76, 80, 0.9)';
  drawRoundedRect(ctx, rowX + subW + 10, y + 14, badW, 23, 11.5);
  ctx.fill();
  ctx.strokeStyle = '#8ee4d6';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, rowX + subW + 10, y + 14, badW, 23, 11.5);
  ctx.stroke();
  ctx.fillStyle = '#d6fff7';
  ctx.fillText(badge, rowX + subW + 10 + badW / 2, y + 26);

  // Red traditional seal stamp on top-right corner of banner
  ctx.fillStyle = '#b92b20';
  ctx.fillRect(x + w - 42, y + 16, 24, 24);
  ctx.strokeStyle = '#f8e0be';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + w - 39, y + 19, 18, 18);
  ctx.font = `700 13px ${SERIF_FONT}`;
  ctx.fillStyle = '#fce8c8';
  ctx.fillText('终', x + w - 30, y + 28.5);

  // Calligraphic Gold Ending Title
  ctx.font = `700 28px ${SERIF_FONT}`;
  const titleGrad = ctx.createLinearGradient(x, y + 46, x, y + 84);
  titleGrad.addColorStop(0, '#fff5d1');
  titleGrad.addColorStop(0.55, '#f4c56a');
  titleGrad.addColorStop(1, '#cf8f34');
  ctx.fillStyle = titleGrad;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 6;
  ctx.fillText(mainTitle, x + w / 2, y + 66);
  ctx.shadowBlur = 0;

  // Concise wrapped 1-2 line literary summary
  ctx.font = `400 14.5px ${SERIF_FONT}`;
  ctx.fillStyle = '#f2e4c8';
  const sumLines = wrapTextLines(ctx, summaryText, w - 56);
  sumLines.slice(0, 2).forEach((ln, idx) => {
    ctx.fillText(ln, x + w / 2, y + 100 + idx * 20);
  });

  // 4 Crisp Stat Chips across bottom of banner
  const durationVal = ending.durationText || formatElapsedTime(state.elapsedSec || 0);
  const turnsVal = ending.turns != null ? ending.turns : (state.dialogueTurns || 12);
  const stats = [
    { label: '用时', value: durationVal },
    { label: '对话轮数', value: `${turnsVal}轮` },
    { label: '解开谜团', value: ending.puzzlesText || `${state.puzzlesSolved || 6}/6` },
    { label: '记忆触发', value: ending.memoriesText || `${(state.flags && state.flags.memoryTriggeredCount) || 5}处` },
  ];
  const chipW = 132;
  const chipH = 38;
  const gap = 10;
  const startX = x + (w - (chipW * 4 + gap * 3)) / 2;
  const chipY = y + h - 50;

  stats.forEach((st, i) => {
    const cx = startX + i * (chipW + gap);
    ctx.fillStyle = 'rgba(34, 24, 16, 0.92)';
    drawRoundedRect(ctx, cx, chipY, chipW, chipH, 6);
    ctx.fill();
    ctx.strokeStyle = i === 2 ? '#ffe082' : 'rgba(222, 174, 92, 0.5)';
    ctx.lineWidth = i === 2 ? 1.5 : 1;
    drawRoundedRect(ctx, cx, chipY, chipW, chipH, 6);
    ctx.stroke();

    ctx.font = `500 10.5px ${SANS_FONT}`;
    ctx.fillStyle = '#c8aa7a';
    ctx.fillText(st.label, cx + chipW / 2, chipY + 11.5);

    ctx.font = `700 14px ${SANS_FONT}`;
    ctx.fillStyle = i === 2 ? '#ffe694' : '#fbf0d8';
    ctx.fillText(st.value, cx + chipW / 2, chipY + 27.5);
  });

  ctx.restore();
}

export function paintHud(ctx, state = {}, hotspots = null) {
  const layout = getHudLayout(state);
  const activeHotspots = Array.isArray(hotspots) ? hotspots : getCurrentRoomHotspots(state);

  paintHotspotOverlays(ctx, state, activeHotspots);
  paintTopBar(ctx, state, layout);
  paintBottomDock(ctx, state, layout);
  paintDialogueChoices(ctx, state, layout);
  paintEndingBanner(ctx, state);
  paintClueDrawer(ctx, state, layout);

  // In deterministic shot mode, paint posed interactive cursor whenever explicitly requested!
  if (state.shotMode && state.cursor && state.cursor.visibleInShot) {
    paintCustomCursor(ctx, state);
  }
}

export function paintCustomCursor(ctx, state = {}) {
  const cursor = state.cursor || state.pointer;
  if (!cursor) return;
  if (state.shotMode && !cursor.visibleInShot) return;
  if (!state.shotMode && !cursor.inside && !cursor.visible) return;

  const px = cursor.x;
  const py = cursor.y;
  const mode = cursor.mode || 'default';
  const active = Boolean(
    cursor.visibleInShot ||
    state.hoveredHotspot ||
    state.hoveredChoice >= 0 ||
    state.hoveredButton ||
    state.hoveredItem ||
    state.hoveredSlot
  );

  ctx.save();
  // Luminous target halo around cursor tip (distinct gold for 'use', warm ivory-gold for 'inspect')
  if (active || state.selectedItem) {
    const isUse = mode === 'use' || Boolean(state.selectedItem);
    const halo = ctx.createRadialGradient(px, py, 2, px, py, 22);
    halo.addColorStop(0, isUse ? 'rgba(255, 232, 138, 0.52)' : 'rgba(255, 218, 134, 0.36)');
    halo.addColorStop(1, 'rgba(255, 190, 72, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isUse ? '#ffe484' : 'rgba(255, 222, 142, 0.88)';
    ctx.lineWidth = isUse ? 2 : 1.6;
    ctx.beginPath();
    ctx.arc(px, py, isUse ? 14 : 12, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Crisp hand-painted antique-brass & dark-lacquer stylus pointer with drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.beginPath();
  ctx.moveTo(px + 2, py + 3);
  ctx.lineTo(px + 19, py + 15);
  ctx.lineTo(px + 10, py + 17);
  ctx.lineTo(px + 5, py + 25);
  ctx.closePath();
  ctx.fill();

  const ptrGrad = ctx.createLinearGradient(px, py, px + 16, py + 20);
  ptrGrad.addColorStop(0, '#fff4cc');
  ptrGrad.addColorStop(0.5, '#e8b658');
  ptrGrad.addColorStop(1, '#7c5018');
  ctx.fillStyle = '#1b110a';
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + 17, py + 12);
  ctx.lineTo(px + 8.5, py + 14.5);
  ctx.lineTo(px + 3.5, py + 22.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ptrGrad;
  ctx.lineWidth = 2.1;
  ctx.stroke();

  // Bright tip jewel highlight
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(px + 1.5, py + 2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // High-contrast floating hover label pill next to cursor ("a cursor that says what answers back")
  const tip = cursor.label || cursor.tooltip || state.cursorTooltip || '';
  if (tip) {
    ctx.font = `700 13px ${SANS_FONT}`;
    const isUse = mode === 'use';
    const prefix = isUse ? '✦ ' : mode === 'inspect' ? '◎ ' : mode === 'talk' ? '◈ ' : '';
    const fullTip = `${prefix}${tip}`;
    const tw = ctx.measureText(fullTip).width + 24;
    const th = 29;
    // Flip to left of cursor if close to right canvas border so zero clipping!
    const tx = px + 22 + tw > 1266 ? Math.max(16, px - tw - 14) : px + 20;
    const ty = Math.max(54, Math.min(506, py - 8));

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    drawRoundedRect(ctx, tx + 2, ty + 3, tw, th, 7);
    ctx.fill();

    // Rich dark lacquer pill fill
    const pillBg = ctx.createLinearGradient(tx, ty, tx, ty + th);
    pillBg.addColorStop(0, isUse ? 'rgba(54, 34, 12, 0.96)' : 'rgba(24, 16, 11, 0.96)');
    pillBg.addColorStop(1, 'rgba(14, 9, 7, 0.96)');
    ctx.fillStyle = pillBg;
    drawRoundedRect(ctx, tx, ty, tw, th, 7);
    ctx.fill();

    ctx.strokeStyle = isUse ? '#ffe484' : '#f0be64';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, tx, ty, tw, th, 7);
    ctx.stroke();

    ctx.fillStyle = '#fff6dc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(fullTip, tx + 12, ty + th / 2 + 0.5);
  }
  ctx.restore();
}
