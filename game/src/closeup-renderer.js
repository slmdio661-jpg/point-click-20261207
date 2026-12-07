/**
 * closeup-renderer.js
 * Renders museum-grade lacquer inlaid inspection close-ups (jade / ticket / vault)
 * and the Dawn Truth & Settlement Ending Banner, cleanly positioned so all 3 hotspots,
 * both characters, dialogue box, and inventory strip stay unobstructed.
 */

const SERIF_FONT = '"Noto Serif CJK SC", "Songti SC", "STSong", serif';
const SANS_FONT = '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';

const CLOSEUP_CARD = { x: 374, y: 42, w: 506, h: 214 };
const CLOSEUP_CLOSE_BTN = { x: 778, y: 52, w: 90, h: 26 };

const ENDING_CARD = { x: 376, y: 24, w: 528, h: 226 };
const ENDING_REPLAY_BTN = { x: 580, y: 204, w: 120, h: 34 };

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

function drawFiligreeCorners(ctx, x, y, w, h, color) {
  const s = 14;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 6 + s);
  ctx.lineTo(x + 6, y + 6);
  ctx.lineTo(x + 6 + s, y + 6);
  // Top-right
  ctx.moveTo(x + w - 6 - s, y + 6);
  ctx.lineTo(x + w - 6, y + 6);
  ctx.lineTo(x + w - 6, y + 6 + s);
  // Bottom-left
  ctx.moveTo(x + 6, y + h - 6 - s);
  ctx.lineTo(x + 6, y + h - 6);
  ctx.lineTo(x + 6 + s, y + h - 6);
  // Bottom-right
  ctx.moveTo(x + w - 6 - s, y + h - 6);
  ctx.lineTo(x + w - 6, y + h - 6);
  ctx.lineTo(x + w - 6, y + h - 6 - s);
  ctx.stroke();
  ctx.restore();
}

const NO_LINE_START = new Set(['。', '，', '、', '！', '？', '：', '；', '」', '』', '》', '）', '.', ',']);

function wrapTextLines(ctx, text, maxWidth) {
  const lines = [];
  let current = '';
  for (const ch of String(text || '')) {
    if (ch === '\n') {
      lines.push(current);
      current = '';
      continue;
    }
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      // Kinsoku: never leave lone closing punctuation at start of next line
      if (NO_LINE_START.has(ch)) {
        lines.push(test);
        current = '';
      } else {
        lines.push(current);
        current = ch;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawJadeLoupeArt(ctx, cx, cy, r, highlightMark) {
  ctx.save();
  // Deep crimson velvet recessed backdrop inside brass loupe
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const bg = ctx.createRadialGradient(cx - 12, cy - 14, 10, cx, cy, r);
  bg.addColorStop(0, '#5a161c');
  bg.addColorStop(0.68, '#280a0e');
  bg.addColorStop(1, '#120507');
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.clip();

  // Ethereal celadon radiance behind pendant
  const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, r * 0.92);
  aura.addColorStop(0, 'rgba(182, 250, 226, 0.45)');
  aura.addColorStop(0.55, 'rgba(92, 204, 174, 0.16)');
  aura.addColorStop(1, 'rgba(92, 204, 174, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Outer carved celadon-white circular bi-disc (双鲤玉佩)
  const jadeGrad = ctx.createRadialGradient(cx - 18, cy - 20, 6, cx, cy, 52);
  jadeGrad.addColorStop(0, '#f4fffb');
  jadeGrad.addColorStop(0.4, '#bcecd9');
  jadeGrad.addColorStop(0.8, '#6bb7a0');
  jadeGrad.addColorStop(1, '#316b5d');
  ctx.fillStyle = jadeGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8fff7';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Center jade perforation
  ctx.fillStyle = '#330b10';
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9f8ec';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Carved twin-carp swirling relief motifs
  ctx.strokeStyle = 'rgba(24, 68, 58, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 32, -Math.PI * 0.85, -Math.PI * 0.08);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 32, Math.PI * 0.15, Math.PI * 0.92);
  ctx.stroke();

  // Carp tail flourishes & eye dots
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(cx - 26, cy - 18, 2.4, 0, Math.PI * 2);
  ctx.arc(cx + 26, cy + 18, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Golden luminous hairline fracture across lower-right rim
  ctx.strokeStyle = '#ffe082';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx + 10, cy + 10);
  ctx.lineTo(cx + 22, cy + 25);
  ctx.lineTo(cx + 35, cy + 34);
  ctx.stroke();

  // Glowing engraved secret character 「砚」 on upper-right rim
  const markChar = highlightMark || '砚';
  ctx.save();
  ctx.shadowColor = '#ffe484';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#fff5cc';
  ctx.font = `700 17px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(markChar, cx + 27, cy - 19);
  ctx.restore();

  // Subtle magnifying glass specular sheen
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 9, Math.PI * 1.12, Math.PI * 1.48);
  ctx.stroke();
  ctx.restore();

  // Heavy engraved brass loupe bezel
  const rimGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rimGrad.addColorStop(0, '#f7d887');
  rimGrad.addColorStop(0.5, '#a8762c');
  rimGrad.addColorStop(1, '#f0c66c');
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(42, 24, 10, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 3.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawTicketCloseupArt(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.04);
  const w = 136;
  const h = 112;
  const grad = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
  grad.addColorStop(0, '#f4e4bd');
  grad.addColorStop(0.65, '#dfc58a');
  grad.addColorStop(1, '#c3a05f');
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = '#6f4224';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-w * 0.5 + 7, -h * 0.5 + 7, w - 14, h - 14);

  // Poetic cipher columns
  ctx.fillStyle = '#2d1c14';
  ctx.font = `700 14px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const col1 = ['霜', '降', '听', '雨'];
  const col2 = ['双', '鲤', '归', '渊'];
  col1.forEach((ch, i) => ctx.fillText(ch, 34, -32 + i * 21));
  col2.forEach((ch, i) => ctx.fillText(ch, 10, -32 + i * 21));

  // Vermilion seal stamp
  ctx.fillStyle = '#b92d22';
  ctx.fillRect(-52, 6, 36, 36);
  ctx.strokeStyle = '#f3ddb0';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-49, 9, 30, 30);
  ctx.fillStyle = '#f6e4bc';
  ctx.font = `700 12px ${SERIF_FONT}`;
  ctx.fillText('听雨', -34, 18);
  ctx.fillText('典当', -34, 32);
  ctx.restore();
}

function drawVaultCloseupArt(ctx, cx, cy) {
  ctx.save();
  // Warm golden illuminated lacquer box + antique ledger
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 74);
  glow.addColorStop(0, 'rgba(255, 224, 138, 0.55)');
  glow.addColorStop(1, 'rgba(255, 190, 88, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fill();

  // Blue thread-bound original ledger
  ctx.fillStyle = '#1f3348';
  drawRoundedRect(ctx, cx - 64, cy - 52, 86, 104, 4);
  ctx.fill();
  ctx.strokeStyle = '#e5be6d';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#efe0bc';
  ctx.fillRect(cx - 48, cy - 38, 22, 68);
  ctx.fillStyle = '#241814';
  ctx.font = `700 12px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ['暗', '库', '原', '契'].forEach((ch, i) => ctx.fillText(ch, cx - 37, cy - 26 + i * 16));

  // Matching half of twin-carp jade glowing beside ledger
  const jx = cx + 34;
  const jy = cy + 6;
  const jGrad = ctx.createRadialGradient(jx - 6, jy - 8, 4, jx, jy, 34);
  jGrad.addColorStop(0, '#f3fffb');
  jGrad.addColorStop(0.55, '#9ce2ca');
  jGrad.addColorStop(1, '#3d8270');
  ctx.fillStyle = jGrad;
  ctx.beginPath();
  ctx.arc(jx, jy, 30, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8fff7';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawReunitedJadeEmblem(ctx, cx, cy, r) {
  ctx.save();
  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.9);
  aura.addColorStop(0, 'rgba(182, 250, 228, 0.72)');
  aura.addColorStop(0.5, 'rgba(246, 206, 118, 0.34)');
  aura.addColorStop(1, 'rgba(246, 206, 118, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  const jGrad = ctx.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, r);
  jGrad.addColorStop(0, '#f4fffb');
  jGrad.addColorStop(0.45, '#b6ebd8');
  jGrad.addColorStop(0.85, '#64b29c');
  jGrad.addColorStop(1, '#2f6a5b');
  ctx.fillStyle = jGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffe599';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#201312';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function getCloseupAndEndingRects(state) {
  const s = state || {};
  return {
    closeupCloseRect: s.closeup && !s.ending ? { ...CLOSEUP_CLOSE_BTN } : null,
    endingReplayRect: s.ending ? { ...ENDING_REPLAY_BTN } : null,
  };
}

export function renderCloseupOrEnding(ctx, state) {
  const s = state || {};

  // Priority 1: Ending Truth & Settlement Banner
  if (s.ending) {
    const end = s.ending;
    const { x, y, w, h } = ENDING_CARD;

    ctx.save();
    // Soft shadow under banner
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;

    const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
    bgGrad.addColorStop(0, 'rgba(26, 16, 15, 0.96)');
    bgGrad.addColorStop(1, 'rgba(14, 10, 12, 0.95)');
    drawRoundedRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.strokeStyle = '#e8bf6a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232, 191, 106, 0.32)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x + 5, y + 5, w - 10, h - 10, 7);
    ctx.stroke();
    drawFiligreeCorners(ctx, x, y, w, h, '#f4d484');

    // Reunited twin-carp jade emblem on left
    drawReunitedJadeEmblem(ctx, x + 56, y + 58, 25);

    // Main title & subtitle badge
    ctx.fillStyle = '#ffe5a3';
    ctx.font = `700 24px ${SERIF_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(end.title || '真相揭晓 · 玉佩的主人', x + 98, y + 40);

    // Subtitle pill
    const subText = end.subtitle || '结局：物归原主';
    ctx.font = `700 13.5px ${SANS_FONT}`;
    const subW = Math.max(132, Math.ceil(ctx.measureText(subText).width) + 24);
    drawRoundedRect(ctx, x + 98, y + 60, subW, 24, 12);
    ctx.fillStyle = 'rgba(72, 152, 128, 0.28)';
    ctx.fill();
    ctx.strokeStyle = '#92e6cb';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#cef8e8';
    ctx.textAlign = 'center';
    ctx.fillText(subText, x + 98 + subW * 0.5, y + 72.5);

    // Short atmospheric summary line (if provided)
    if (end.summary) {
      ctx.fillStyle = '#e7d8bc';
      ctx.font = `400 13.5px ${SERIF_FONT}`;
      ctx.textAlign = 'left';
      const maxSummaryW = w - 118;
      const wrapped = wrapTextLines(ctx, end.summary, maxSummaryW);
      if (wrapped[0]) {
        ctx.fillText(wrapped[0], x + 98, y + 101);
      }
    }

    // Crisp 3-column settlement strip (cleanly separated above Replay button!)
    const stripX = x + 22;
    const stripY = y + 116;
    const stripW = w - 44;
    const stripH = 52;
    drawRoundedRect(ctx, stripX, stripY, stripW, stripH, 7);
    ctx.fillStyle = 'rgba(255, 224, 156, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 191, 106, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const cols = [
      { label: '今夜用时', value: end.durationText || '06:18' },
      { label: '对谈回合', value: `${end.turns ?? 9} 轮` },
      { label: '解开谜团', value: end.puzzlesText || '3/3 谜团' },
    ];
    const colW = stripW / 3;
    cols.forEach((col, i) => {
      const cxCol = stripX + colW * (i + 0.5);
      if (i > 0) {
        ctx.strokeStyle = 'rgba(232, 191, 106, 0.28)';
        ctx.beginPath();
        ctx.moveTo(stripX + colW * i, stripY + 9);
        ctx.lineTo(stripX + colW * i, stripY + stripH - 9);
        ctx.stroke();
      }
      ctx.fillStyle = '#c5ad82';
      ctx.font = `400 12px ${SANS_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(col.label, cxCol, stripY + 16);
      ctx.fillStyle = '#fff1cc';
      ctx.font = `700 17px ${SERIF_FONT}`;
      ctx.fillText(col.value, cxCol, stripY + 36);
    });

    // Replay button [再玩一次]
    const btn = ENDING_REPLAY_BTN;
    const isHover = s.hoveredControl === 'replay';
    drawRoundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 16);
    const btnGrad = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
    btnGrad.addColorStop(0, isHover ? '#f6d47f' : '#d5a34d');
    btnGrad.addColorStop(1, isHover ? '#c98e35' : '#946624');
    ctx.fillStyle = btnGrad;
    ctx.fill();
    ctx.strokeStyle = '#fff0c2';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#1b0f0a';
    ctx.font = `700 15px ${SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('再玩一次', btn.x + btn.w * 0.5, btn.y + btn.h * 0.5 + 0.5);

    ctx.restore();
    return;
  }

  // Priority 2: Inspection Close-up Inlaid Card (jade | ticket | vault)
  if (!s.closeup) return;
  const cu = s.closeup;
  const { x, y, w, h } = CLOSEUP_CARD;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;

  const cardGrad = ctx.createLinearGradient(x, y, x, y + h);
  cardGrad.addColorStop(0, 'rgba(24, 15, 16, 0.96)');
  cardGrad.addColorStop(1, 'rgba(13, 9, 12, 0.95)');
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const isJade = cu.kind === 'jade';
  ctx.strokeStyle = isJade ? '#95e2c7' : '#e4b964';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawFiligreeCorners(ctx, x, y, w, h, isJade ? '#b8f4de' : '#f4d382');

  // Left artwork medallion
  const artCx = x + 94;
  const artCy = y + h * 0.5 + 2;
  if (cu.kind === 'ticket') {
    drawTicketCloseupArt(ctx, artCx, artCy);
  } else if (cu.kind === 'vault') {
    drawVaultCloseupArt(ctx, artCx, artCy);
  } else {
    drawJadeLoupeArt(ctx, artCx, artCy, 68, cu.highlightMark || '砚');
  }

  // Right text details (generous 304px width + 13.5px body so zero orphan wraps occur!)
  const tx = x + 184;
  const maxTextW = w - 202;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Subtitle pill
  const sub = cu.subtitle || (cu.kind === 'ticket' ? '当票细察' : cu.kind === 'vault' ? '暗库原契' : '放大镜细察');
  ctx.fillStyle = isJade ? '#9ce8ce' : '#f2c872';
  ctx.font = `700 12px ${SANS_FONT}`;
  ctx.fillText(sub, tx, y + 32);

  // Title
  ctx.fillStyle = '#fff2d2';
  ctx.font = `700 20px ${SERIF_FONT}`;
  ctx.fillText(cu.title || '青白双鲤玉佩', tx, y + 58);

  // Divider hairline
  ctx.strokeStyle = 'rgba(232, 191, 106, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(tx, y + 78);
  ctx.lineTo(x + w - 18, y + 78);
  ctx.stroke();

  // Crisp inspection notes (zero orphan characters)
  ctx.fillStyle = '#efe3cb';
  ctx.font = `400 13.5px ${SERIF_FONT}`;
  const rawLines = Array.isArray(cu.lines) && cu.lines.length > 0
    ? cu.lines
    : ['质地温润如脂，双鲤首尾相衔。', '裂纹旁暗刻小篆「砚」字，恰与旧印呼应。'];
  let lineY = y + 102;
  for (const item of rawLines) {
    const wrapped = wrapTextLines(ctx, item, maxTextW);
    for (const wl of wrapped) {
      if (lineY > y + h - 18) break;
      ctx.fillText(wl, tx, lineY);
      lineY += 26;
    }
  }

  // Close button [关闭特写 ×]
  const cBtn = CLOSEUP_CLOSE_BTN;
  const closeHover = s.hoveredControl === 'close' || s.hoveredControl === 'closeCloseup';
  drawRoundedRect(ctx, cBtn.x, cBtn.y, cBtn.w, cBtn.h, 13);
  ctx.fillStyle = closeHover ? 'rgba(236, 186, 94, 0.28)' : 'rgba(255, 236, 196, 0.1)';
  ctx.fill();
  ctx.strokeStyle = closeHover ? '#ffe494' : 'rgba(232, 191, 106, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#f8ebd0';
  ctx.font = `700 12.5px ${SANS_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('关闭特写 ×', cBtn.x + cBtn.w * 0.5, cBtn.y + cBtn.h * 0.5 + 0.5);

  ctx.restore();
}
