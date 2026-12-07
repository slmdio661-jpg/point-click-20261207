// Hand-painted Canvas 2D closeup inspection overlays for Midnight Pawnshop v2.
// Supports kinds: 'ticket', 'jade', 'ledger', 'vault_box', 'deed'.

const SERIF_FONT = "'Noto Serif CJK SC', 'Songti SC', 'STSong', serif";
const SANS_FONT = "'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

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
  const out = [];
  for (const para of paragraphs) {
    let line = '';
    for (const ch of para) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        out.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function paintTicketCloseup(ctx, x, y, w, h, state, closeup, t) {
  const enhanced = Boolean(closeup.enhanced || (state.flags && state.flags.cinnabarUsedOnTicket));
  const px = x + 28;
  const py = y + 26;
  const pw = w - 56;
  const ph = h - 52;

  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(px + 6, py + 8, pw, ph);

  // Aged mulberry paper
  const paper = ctx.createLinearGradient(px, py, px + pw, py + ph);
  paper.addColorStop(0, '#efe0be');
  paper.addColorStop(0.55, '#dec596');
  paper.addColorStop(1, '#c3a470');
  ctx.fillStyle = paper;
  ctx.fillRect(px, py, pw, ph);

  // Traditional vermilion double border
  ctx.strokeStyle = '#9e2b20';
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 12, py + 12, pw - 24, ph - 24);
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 17, py + 17, pw - 34, ph - 34);

  // Header band
  ctx.fillStyle = '#8b241b';
  ctx.font = `700 18px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('听 雨 典 当 行 · 当 票', px + pw / 2, py + 38);
  ctx.strokeStyle = 'rgba(158, 43, 32, 0.55)';
  ctx.beginPath();
  ctx.moveTo(px + 24, py + 54);
  ctx.lineTo(px + pw - 24, py + 54);
  ctx.stroke();

  // Vertical calligraphy columns
  const cols = [
    '甲午年霜降夜立',
    '寄当青白半鲤玉一枚',
    '凭双鲤暗印启库赎取',
    '逾期廿载仍守原约',
  ];
  ctx.fillStyle = '#2d1e12';
  ctx.font = `600 15px ${SERIF_FONT}`;
  cols.forEach((col, cIdx) => {
    const cx = px + pw - 42 - cIdx * 48;
    for (let i = 0; i < col.length; i++) {
      ctx.fillText(col[i], cx, py + 80 + i * 22);
    }
  });

  // Vermilion shop chop seal at bottom-left
  ctx.fillStyle = 'rgba(186, 36, 26, 0.88)';
  ctx.fillRect(px + 30, py + ph - 78, 42, 42);
  ctx.strokeStyle = '#f6dfbc';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(px + 34, py + ph - 74, 34, 34);
  ctx.fillStyle = '#f8e3c4';
  ctx.font = `700 13px ${SERIF_FONT}`;
  ctx.fillText('听雨', px + 51, py + ph - 62);
  ctx.fillText('信印', px + 51, py + ph - 46);

  // Luminous cinnabar hidden watermark if revealed!
  if (enhanced) {
    const pulse = 0.72 + 0.28 * Math.sin(t * 3.4);
    const glow = ctx.createRadialGradient(px + pw * 0.52, py + ph * 0.58, 8, px + pw * 0.52, py + ph * 0.58, 108);
    glow.addColorStop(0, `rgba(255, 88, 56, ${0.42 * pulse})`);
    glow.addColorStop(0.6, `rgba(255, 198, 92, ${0.18 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 88, 56, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(px + 18, py + 58, pw - 36, ph - 76);

    ctx.save();
    ctx.translate(px + pw * 0.54, py + ph * 0.62);
    ctx.rotate(-0.18);
    ctx.strokeStyle = `rgba(206, 34, 22, ${0.85 * pulse})`;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -84, -32, 168, 64, 6);
    ctx.stroke();
    ctx.fillStyle = `rgba(196, 26, 18, ${0.92 * pulse})`;
    ctx.font = `700 20px ${SERIF_FONT}`;
    ctx.fillText('子时坤位 · 暗库启', 0, -6);
    ctx.font = `600 14px ${SERIF_FONT}`;
    ctx.fillText('【朱砂显影暗语】', 0, 18);
    ctx.restore();
  }
  ctx.restore();
}


function paintJadeCloseup(ctx, x, y, w, h, t) {
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.save();
  // Deep plum velvet cushion backdrop
  const velvet = ctx.createRadialGradient(cx, cy, 18, cx, cy, 180);
  velvet.addColorStop(0, '#442038');
  velvet.addColorStop(1, '#180a14');
  ctx.fillStyle = velvet;
  ctx.fillRect(x, y, w, h);

  // Celadon halo behind jade pendant
  const pulse = 0.8 + 0.2 * Math.sin(t * 2.6);
  const halo = ctx.createRadialGradient(cx - 10, cy - 10, 12, cx - 10, cy - 10, 118);
  halo.addColorStop(0, `rgba(180, 248, 224, ${0.42 * pulse})`);
  halo.addColorStop(1, 'rgba(100, 195, 175, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx - 10, cy - 10, 118, 0, Math.PI * 2);
  ctx.fill();

  // Braided crimson silk tassel cord
  ctx.strokeStyle = '#c83428';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + 44);
  ctx.quadraticCurveTo(cx - 106, cy + 78, cx - 96, cy + 124);
  ctx.stroke();
  ctx.fillStyle = '#e5b254';
  ctx.beginPath();
  ctx.arc(cx - 98, cy + 104, 6, 0, Math.PI * 2);
  ctx.fill();

  // Magnified translucent celadon-white half-carp jade pendant
  const jg = ctx.createLinearGradient(cx - 86, cy - 86, cx + 62, cy + 72);
  jg.addColorStop(0, '#f4fff9');
  jg.addColorStop(0.45, '#a6e0ca');
  jg.addColorStop(0.85, '#599f89');
  jg.addColorStop(1, '#316254');
  ctx.fillStyle = jg;
  ctx.beginPath();
  ctx.moveTo(cx - 64, cy + 42);
  ctx.bezierCurveTo(cx - 92, cy - 38, cx - 22, cy - 104, cx + 52, cy - 62);
  ctx.bezierCurveTo(cx + 88, cy - 38, cx + 76, cy + 48, cx + 10, cy + 68);
  ctx.bezierCurveTo(cx - 26, cy + 78, cx - 44, cy + 60, cx - 64, cy + 42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ecfff7';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Carved carp scales & eye
  ctx.fillStyle = '#255245';
  ctx.beginPath();
  ctx.arc(cx - 34, cy - 26, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(37, 82, 69, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(cx - 4 + i * 16, cy - 6 + i * 5, 16, -0.9, 0.9);
    ctx.stroke();
  }

  // Gleaming brass jeweler's loupe magnifying the hidden engraved character 「砚」!
  const lx = cx + 44;
  const ly = cy + 28;
  // Loupe handle
  ctx.strokeStyle = '#9c6c28';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(lx + 36, ly + 36);
  ctx.lineTo(lx + 78, ly + 78);
  ctx.stroke();

  // Magnified lens interior
  ctx.save();
  ctx.beginPath();
  ctx.arc(lx, ly, 46, 0, Math.PI * 2);
  ctx.clip();
  const lensGrad = ctx.createRadialGradient(lx - 10, ly - 10, 4, lx, ly, 48);
  lensGrad.addColorStop(0, '#ebfff6');
  lensGrad.addColorStop(0.65, '#9edec8');
  lensGrad.addColorStop(1, '#4c8f7b');
  ctx.fillStyle = lensGrad;
  ctx.fillRect(lx - 48, ly - 48, 96, 96);

  // Micro-engraved character 「砚」 illuminated inside the loupe!
  ctx.font = `700 42px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#183f35';
  ctx.shadowColor = 'rgba(255, 240, 180, 0.9)';
  ctx.shadowBlur = 8;
  ctx.fillText('砚', lx, ly + 2);
  ctx.shadowBlur = 0;
  ctx.restore();

  // Brass loupe rim & glass reflection
  ctx.strokeStyle = '#f2c86c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(lx, ly, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(lx, ly, 38, Math.PI * 1.1, Math.PI * 1.48);
  ctx.stroke();
  ctx.restore();
}


function paintLedgerCloseup(ctx, x, y, w, h) {
  const bx = x + 18;
  const by = y + 40;
  const bw = w - 36;
  const bh = h - 80;

  ctx.save();
  // Dark wooden table surface
  ctx.fillStyle = '#162428';
  ctx.fillRect(x, y, w, h);

  // Open thread-bound indigo book cover
  ctx.fillStyle = '#1e3347';
  drawRoundedRect(ctx, bx - 6, by - 6, bw + 12, bh + 12, 6);
  ctx.fill();

  // Left and right yellowed paper spreads
  const pageGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
  pageGrad.addColorStop(0, '#e3cfa3');
  pageGrad.addColorStop(0.47, '#cfb584');
  pageGrad.addColorStop(0.5, '#8c724b');
  pageGrad.addColorStop(0.53, '#d7bf8e');
  pageGrad.addColorStop(1, '#e8d5ad');
  ctx.fillStyle = pageGrad;
  ctx.fillRect(bx, by, bw, bh);

  // Vermilion ledger column lines
  ctx.strokeStyle = 'rgba(164, 48, 34, 0.45)';
  ctx.lineWidth = 1;
  for (let lx = bx + 24; lx < bx + bw; lx += 28) {
    if (Math.abs(lx - (bx + bw / 2)) < 10) continue;
    ctx.beginPath();
    ctx.moveTo(lx, by + 18);
    ctx.lineTo(lx, by + bh - 18);
    ctx.stroke();
  }
  ctx.strokeRect(bx + 10, by + 16, bw / 2 - 18, bh - 32);
  ctx.strokeRect(bx + bw / 2 + 8, by + 16, bw / 2 - 18, bh - 32);

  // Calligraphic ledger entries
  ctx.fillStyle = '#2d1e12';
  ctx.font = `700 14px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  const entries = [
    { col: bx + bw - 32, text: '甲午年秘账底册' },
    { col: bx + bw - 62, text: '沈氏托孤立契' },
    { col: bx + bw - 92, text: '铜镜引油灯之光' },
    { col: bx + 104, text: '照影壁龛显坤位' },
    { col: bx + 64, text: '双鲤合契启檀匣' },
  ];
  for (const e of entries) {
    for (let i = 0; i < e.text.length; i++) {
      ctx.fillText(e.text[i], e.col, by + 40 + i * 24);
    }
  }

  // Crimson brush highlight circle around key clue
  ctx.strokeStyle = '#c82d20';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(bx + bw - 92, by + 122, 18, 92, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Silk bookmark ribbon
  ctx.fillStyle = '#b92b20';
  ctx.fillRect(bx + bw / 2 - 4, by - 4, 8, bh + 22);
  ctx.restore();
}


function paintVaultBoxCloseup(ctx, x, y, w, h, state, t) {
  const cx = x + w / 2;
  const cy = y + h / 2 + 12;
  const pulse = 0.8 + 0.2 * Math.sin(t * 2.8);

  ctx.save();
  // Teal-gold vault glow background
  const bg = ctx.createRadialGradient(cx, cy - 16, 16, cx, cy, 190);
  bg.addColorStop(0, '#2a4542');
  bg.addColorStop(1, '#0b181d');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Open sandalwood box outer frame
  ctx.fillStyle = '#3c1b12';
  drawRoundedRect(ctx, x + 24, y + 52, w - 48, h - 94, 8);
  ctx.fill();
  ctx.strokeStyle = '#d9a450';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, x + 24, y + 52, w - 48, h - 94, 8);
  ctx.stroke();

  // Crimson silk velvet box interior
  ctx.fillStyle = '#5e1717';
  drawRoundedRect(ctx, x + 36, y + 64, w - 72, h - 118, 5);
  ctx.fill();

  // Radiant golden-celadon aura around reunited twin jade carp!
  const aura = ctx.createRadialGradient(cx, cy - 22, 10, cx, cy - 22, 102);
  aura.addColorStop(0, `rgba(218, 255, 236, ${0.62 * pulse})`);
  aura.addColorStop(0.55, `rgba(255, 214, 122, ${0.32 * pulse})`);
  aura.addColorStop(1, 'rgba(110, 215, 195, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy - 22, 102, 0, Math.PI * 2);
  ctx.fill();

  // Reunited Twin Celadon Jade Carp (yin-yang circle!)
  const jg = ctx.createLinearGradient(cx - 58, cy - 78, cx + 58, cy + 32);
  jg.addColorStop(0, '#f4fff9');
  jg.addColorStop(0.5, '#9ce0c8');
  jg.addColorStop(1, '#4c947e');
  ctx.fillStyle = jg;
  ctx.strokeStyle = '#eefff7';
  ctx.lineWidth = 2;

  // Left carp
  ctx.beginPath();
  ctx.arc(cx - 4, cy - 22, 54, Math.PI * 0.58, Math.PI * 1.58);
  ctx.quadraticCurveTo(cx + 12, cy - 48, cx - 2, cy - 22);
  ctx.quadraticCurveTo(cx - 18, cy + 6, cx - 18, cy + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right carp
  ctx.beginPath();
  ctx.arc(cx + 4, cy - 22, 54, -Math.PI * 0.42, Math.PI * 0.58);
  ctx.quadraticCurveTo(cx - 12, cy + 4, cx + 2, cy - 22);
  ctx.quadraticCurveTo(cx + 18, cy - 50, cx + 18, cy - 72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Folded 1894 Original Deed peeking at bottom of box
  ctx.fillStyle = '#ead5ab';
  ctx.fillRect(x + 54, y + h - 102, w - 108, 34);
  ctx.strokeStyle = '#992d21';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 58, y + h - 98, w - 116, 26);
  ctx.fillStyle = '#332012';
  ctx.font = `700 13px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    state.flags && state.flags.deedVerified ? '甲午原契 · 朱砂已验印' : '甲午原契 · 待朱砂验印',
    cx,
    y + h - 85
  );
  ctx.restore();
}


function paintDeedCloseup(ctx, x, y, w, h, state, t) {
  const verified = Boolean(state.flags && state.flags.deedVerified);
  const px = x + 22;
  const py = y + 22;
  const pw = w - 44;
  const ph = h - 44;

  ctx.save();
  // Unfurled deed scroll
  const paper = ctx.createLinearGradient(px, py, px, py + ph);
  paper.addColorStop(0, '#f0e1bf');
  paper.addColorStop(1, '#cca972');
  ctx.fillStyle = paper;
  ctx.fillRect(px, py, pw, ph);

  // Wooden scroll rods top & bottom
  ctx.fillStyle = '#381d10';
  ctx.fillRect(px - 8, py - 6, pw + 16, 10);
  ctx.fillRect(px - 8, py + ph - 4, pw + 16, 10);
  ctx.fillStyle = '#d4a152';
  ctx.fillRect(px - 10, py - 5, 5, 8);
  ctx.fillRect(px + pw + 5, py - 5, 5, 8);
  ctx.fillRect(px - 10, py + ph - 3, 5, 8);
  ctx.fillRect(px + pw + 5, py + ph - 3, 5, 8);

  // Title & clauses
  ctx.strokeStyle = '#8b281e';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(px + 12, py + 14, pw - 24, ph - 28);

  ctx.fillStyle = '#7e2017';
  ctx.font = `700 18px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('甲 午 托 孤 原 契', px + pw / 2, py + 42);

  ctx.fillStyle = '#2d1e12';
  ctx.font = `600 13.5px ${SERIF_FONT}`;
  const lines = [
    '立契人：沈氏清秋、听雨掌柜林守谦',
    '寄托沈家遗孤林砚，分执双鲤玉佩为凭',
    '若逢风波未歇，凭原契与朱砂信印相认',
    '听雨暗库所藏账目，悉归双鲤合契之人',
  ];
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, px + pw / 2, py + 84 + idx * 34);
  });

  // Glowing vermilion cinnabar verification seal when verified!
  if (verified) {
    const pulse = 0.8 + 0.2 * Math.sin(t * 3.2);
    ctx.save();
    ctx.translate(px + pw / 2, py + ph - 74);
    ctx.fillStyle = `rgba(208, 36, 24, ${0.9 * pulse})`;
    ctx.fillRect(-34, -34, 68, 68);
    ctx.strokeStyle = '#ffebc8';
    ctx.lineWidth = 2;
    ctx.strokeRect(-29, -29, 58, 58);
    ctx.fillStyle = '#fff0d2';
    ctx.font = `700 16px ${SERIF_FONT}`;
    ctx.fillText('朱砂', 0, -9);
    ctx.fillText('验印', 0, 14);
    ctx.restore();
  }
  ctx.restore();
}


export function paintCloseupOverlay(ctx, state = {}, layout = {}) {
  const closeup = state.closeup;
  if (!closeup) return;
  const t = typeof state.time === 'number' ? state.time : 0;

  ctx.save();
  // Subtle dimming veil over scene viewport only (leaves top bar & bottom HUD crisp!)
  ctx.fillStyle = 'rgba(6, 5, 8, 0.58)';
  ctx.fillRect(0, 46, 1280, 496);

  const cardX = 260;
  const cardY = 62;
  const cardW = 760;
  const cardH = 452;

  // Deep shadow beneath inspection card
  ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
  drawRoundedRect(ctx, cardX + 8, cardY + 10, cardW, cardH, 10);
  ctx.fill();

  // Ornate dark lacquer card base
  const bg = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  bg.addColorStop(0, '#1f1510');
  bg.addColorStop(1, '#120c09');
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 10);
  ctx.fill();

  // Antique gold double frame
  ctx.strokeStyle = '#d9a552';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, cardX + 1, cardY + 1, cardW - 2, cardH - 2, 9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246, 210, 136, 0.32)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, cardX + 7, cardY + 7, cardW - 14, cardH - 14, 6);
  ctx.stroke();

  // Left custom illustration chamber (x: 288, y: 98, w: 320, h: 380)
  const artX = 288;
  const artY = 98;
  const artW = 320;
  const artH = 380;
  ctx.save();
  drawRoundedRect(ctx, artX, artY, artW, artH, 6);
  ctx.clip();
  ctx.fillStyle = '#140d0a';
  ctx.fillRect(artX, artY, artW, artH);

  switch (closeup.kind) {
    case 'ticket':
      paintTicketCloseup(ctx, artX, artY, artW, artH, state, closeup, t);
      break;
    case 'jade':
      paintJadeCloseup(ctx, artX, artY, artW, artH, t);
      break;
    case 'ledger':
      paintLedgerCloseup(ctx, artX, artY, artW, artH);
      break;
    case 'vault_box':
      paintVaultBoxCloseup(ctx, artX, artY, artW, artH, state, t);
      break;
    case 'deed':
      paintDeedCloseup(ctx, artX, artY, artW, artH, state, t);
      break;
    default:
      paintJadeCloseup(ctx, artX, artY, artW, artH, t);
      break;
  }
  ctx.restore();

  // Gold rim around illustration chamber
  ctx.strokeStyle = 'rgba(218, 168, 86, 0.6)';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, artX, artY, artW, artH, 6);
  ctx.stroke();

  // Right parchment-toned literary inspection panel
  const textX = 632;
  const textY = 108;
  const textW = 362;

  // Subtitle pill
  if (closeup.subtitle) {
    ctx.font = `600 13px ${SANS_FONT}`;
    const subW = Math.min(textW, ctx.measureText(closeup.subtitle).width + 24);
    ctx.fillStyle = 'rgba(218, 162, 76, 0.18)';
    drawRoundedRect(ctx, textX, textY, subW, 24, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 182, 98, 0.55)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, textX, textY, subW, 24, 12);
    ctx.stroke();
    ctx.fillStyle = '#f2ca7e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(closeup.subtitle, textX + 12, textY + 12.5);
  }

  // Title
  ctx.font = `700 25px ${SERIF_FONT}`;
  ctx.fillStyle = '#faf0d7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(closeup.title || '旧物细察', textX, textY + 34);

  // Decorative divider
  ctx.strokeStyle = 'rgba(224, 174, 92, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(textX, textY + 72);
  ctx.lineTo(textX + textW, textY + 72);
  ctx.stroke();

  // Highlight discovery badge pill if present
  let cursorY = textY + 88;
  const highlightText = closeup.highlight || closeup.highlightMark;
  if (highlightText) {
    ctx.fillStyle = 'rgba(186, 46, 32, 0.28)';
    drawRoundedRect(ctx, textX, cursorY, textW, 36, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 176, 92, 0.72)';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, textX, cursorY, textW, 36, 6);
    ctx.stroke();
    ctx.font = `600 14px ${SANS_FONT}`;
    ctx.fillStyle = '#ffd98c';
    ctx.textBaseline = 'middle';
    ctx.fillText(`★ ${highlightText}`, textX + 12, cursorY + 18.5);
    cursorY += 50;
  }

  // Wrapped literary inspection paragraphs (ZERO truncation!)
  ctx.font = `400 16.5px ${SERIF_FONT}`;
  ctx.fillStyle = '#efe2c6';
  ctx.textBaseline = 'top';
  const rawLines = Array.isArray(closeup.lines)
    ? closeup.lines
    : closeup.text
      ? [closeup.text]
      : [];

  for (const para of rawLines) {
    const wrapped = wrapTextLines(ctx, para, textW);
    for (const ln of wrapped) {
      if (cursorY > cardY + cardH - 52) break;
      ctx.fillText(ln, textX, cursorY);
      cursorY += 26;
    }
    cursorY += 8;
  }

  // Bottom subtle tip
  if (closeup.hint) {
    ctx.font = `500 13px ${SANS_FONT}`;
    ctx.fillStyle = '#c9a66b';
    ctx.fillText(closeup.hint, textX, cardY + cardH - 36);
  }

  // Close button matching layout.closeupClose ({ x: 924, y: 74, w: 82, h: 30 })
  const closeRect = (layout && layout.closeupClose) || { x: 924, y: 74, w: 82, h: 30 };
  ctx.fillStyle = 'rgba(42, 24, 16, 0.94)';
  drawRoundedRect(ctx, closeRect.x, closeRect.y, closeRect.w, closeRect.h, 5);
  ctx.fill();
  ctx.strokeStyle = '#e0ae5c';
  ctx.lineWidth = 1.4;
  drawRoundedRect(ctx, closeRect.x, closeRect.y, closeRect.w, closeRect.h, 5);
  ctx.stroke();
  ctx.font = `600 12.5px ${SANS_FONT}`;
  ctx.fillStyle = '#faebd0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('关闭 [Esc]', closeRect.x + closeRect.w / 2, closeRect.y + closeRect.h / 2 + 0.5);

  ctx.restore();
}

export const paintCloseup = paintCloseupOverlay;
export const paintCloseupModal = paintCloseupOverlay;

