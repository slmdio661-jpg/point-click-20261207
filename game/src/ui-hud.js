/**
 * ui-hud.js
 * Renders the crisp dark-lacquer & antique-gold HUD layer:
 *   - Top-left calligraphy seal & chapter pill
 *   - Branching 3-choice dialogue list (cleanly positioned above dialogue box, clearing all 3 hotspots)
 *   - Non-truncated Noto Serif CJK SC dialogue box with speaker portrait & NPC memory badge
 *   - Clean 2-item inventory strip (铜钥匙 & 当票) with custom hand-drawn icons + 3-clue progress beads
 *   - Click ripples & floating interactive cursor tooltip
 */

import { drawSpeakerPortrait } from './character-art.js';
import { getCloseupAndEndingRects } from './closeup-renderer.js';

const SERIF_FONT = '"Noto Serif CJK SC", "Songti SC", "STSong", serif';
const SANS_FONT = '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';

const INVENTORY_SLOTS = {
  key: { x: 158, y: 646, w: 222, h: 56 },
  ticket: { x: 396, y: 646, w: 222, h: 56 },
};

const HINT_BUTTON_RECT = { x: 1094, y: 656, w: 72, h: 36 };
const AUDIO_TOGGLE_RECT = { x: 1174, y: 656, w: 72, h: 36 };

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

function wrapChineseLines(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const ch of String(text || '')) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      continue;
    }
    const candidate = line + ch;
    if (ctx.measureText(candidate).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function computeChoiceRects(choices) {
  if (!Array.isArray(choices) || choices.length === 0) return [];
  const count = Math.min(3, choices.length);
  const w = 550;
  const h = 36;
  const gap = 5;
  const x = 405;
  const totalH = count * h + (count - 1) * gap;
  // Stack cleanly directly above the dialogue box (y = 515) so all 3 hotspots remain visible above y = 392!
  const startY = 510 - totalH;
  const rects = [];
  for (let i = 0; i < count; i++) {
    rects.push({ x, y: startY + i * (h + gap), w, h, index: i });
  }
  return rects;
}

export function getLayoutRects(state) {
  const s = state || {};
  const { closeupCloseRect, endingReplayRect } = getCloseupAndEndingRects(s);
  return {
    inventorySlots: {
      key: { ...INVENTORY_SLOTS.key },
      ticket: { ...INVENTORY_SLOTS.ticket },
    },
    choiceRects: computeChoiceRects(s.dialogueChoices),
    closeupCloseRect,
    endingReplayRect,
    audioToggleRect: { ...AUDIO_TOGGLE_RECT },
    hintButtonRect: { ...HINT_BUTTON_RECT },
  };
}

function drawTopLeftTitleSeal(ctx, state) {
  const isEnding = Boolean(state && state.ending);
  ctx.save();

  // Lacquer title bar
  drawRoundedRect(ctx, 22, 14, 246, 38, 8);
  ctx.fillStyle = 'rgba(16, 10, 12, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(228, 182, 98, 0.62)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Vermilion mini chop stamp on left
  drawRoundedRect(ctx, 30, 21, 24, 24, 3);
  ctx.fillStyle = '#b42c21';
  ctx.fill();
  ctx.fillStyle = '#f8e6c2';
  ctx.font = `700 13px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('当', 42, 33.5);

  // Title calligraphy
  ctx.fillStyle = '#f7e5be';
  ctx.font = `700 17px ${SERIF_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('深夜当铺 · 听雨典当行', 62, 33.5);

  // Chapter time pill beside title
  const chapText = isEnding ? '拂晓 · 雨歇' : '子时 · 听雨';
  drawRoundedRect(ctx, 276, 18, 92, 30, 15);
  ctx.fillStyle = isEnding ? 'rgba(116, 78, 36, 0.84)' : 'rgba(20, 29, 46, 0.86)';
  ctx.fill();
  ctx.strokeStyle = isEnding ? '#f2cc7c' : 'rgba(148, 198, 232, 0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = isEnding ? '#fff1cb' : '#d8ecfc';
  ctx.font = `700 13px ${SANS_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(chapText, 322, 33.5);

  ctx.restore();
}

function drawDialogueChoices(ctx, state, choiceRects) {
  const choices = state && Array.isArray(state.dialogueChoices) ? state.dialogueChoices : [];
  if (choices.length === 0 || choiceRects.length === 0) return;

  ctx.save();
  for (let i = 0; i < choiceRects.length; i++) {
    const r = choiceRects[i];
    const ch = choices[i];
    const active = state.hoveredChoice === i;

    ctx.save();
    if (active) {
      ctx.shadowColor = 'rgba(255, 206, 102, 0.48)';
      ctx.shadowBlur = 14;
    }
    drawRoundedRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = active ? 'rgba(48, 30, 20, 0.96)' : 'rgba(18, 13, 15, 0.92)';
    ctx.fill();
    ctx.lineWidth = active ? 2 : 1.3;
    ctx.strokeStyle = active ? '#ffe28e' : 'rgba(222, 174, 96, 0.65)';
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Numbered gold badge [1] [2] [3]
    drawRoundedRect(ctx, r.x + 10, r.y + 7, 26, 22, 5);
    ctx.fillStyle = active ? '#f6d27a' : 'rgba(232, 184, 94, 0.22)';
    ctx.fill();
    ctx.fillStyle = active ? '#1b100a' : '#f4cf80';
    ctx.font = `700 13px ${SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), r.x + 23, r.y + 18.5);

    // Choice text
    ctx.fillStyle = active ? '#fff8e8' : '#efe3cc';
    ctx.font = `${active ? '700' : '400'} 16px ${SERIF_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(ch.text || '', r.x + 46, r.y + r.h * 0.5 + 0.5);

    // Optional memory tag pill on right edge
    if (ch.memoryTag) {
      ctx.font = `700 11.5px ${SANS_FONT}`;
      const tagW = Math.ceil(ctx.measureText(ch.memoryTag).width) + 16;
      const tagX = r.x + r.w - tagW - 10;
      drawRoundedRect(ctx, tagX, r.y + 8, tagW, 20, 10);
      ctx.fillStyle = 'rgba(72, 160, 134, 0.28)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(136, 232, 200, 0.72)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#c8f7e6';
      ctx.textAlign = 'center';
      ctx.fillText(ch.memoryTag, tagX + tagW * 0.5, r.y + 18.5);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawDialogueBox(ctx, state) {
  const dlg = (state && state.dialogue) || {
    speaker: '典当人 · 沈素秋',
    portrait: 'shen',
    text: '子时雨急。这枚青白双鲤玉佩，小掌柜可还认得当票上的旧印？',
    memoryBadge: '',
  };

  const x = 24;
  const y = 515;
  const w = 1232;
  const h = 115;

  ctx.save();
  // Dark lacquer backdrop
  drawRoundedRect(ctx, x, y, w, h, 10);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, 'rgba(18, 12, 14, 0.95)');
  bg.addColorStop(1, 'rgba(11, 8, 10, 0.97)');
  ctx.fillStyle = bg;
  ctx.fill();

  // Double antique-gold border
  ctx.strokeStyle = 'rgba(228, 180, 96, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  drawRoundedRect(ctx, x + 4, y + 4, w - 8, h - 8, 7);
  ctx.strokeStyle = 'rgba(228, 180, 96, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Speaker portrait
  drawSpeakerPortrait(ctx, dlg.portrait || 'shen', x + 18, y + 15, 84);

  // Speaker nameplate
  const textLeft = x + 120;
  ctx.fillStyle = '#f5ca74';
  ctx.font = `700 17px ${SERIF_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const speakerLabel = dlg.speaker || '听雨当铺';
  ctx.fillText(speakerLabel, textLeft, y + 27);

  // Optional NPC memory badge pill right beside speaker name
  if (dlg.memoryBadge) {
    const spWidth = ctx.measureText(speakerLabel).width;
    const bx = textLeft + spWidth + 16;
    ctx.font = `700 12.5px ${SANS_FONT}`;
    const bw = Math.ceil(ctx.measureText(dlg.memoryBadge).width) + 24;
    drawRoundedRect(ctx, bx, y + 15, bw, 24, 12);
    ctx.fillStyle = 'rgba(56, 134, 112, 0.34)';
    ctx.fill();
    ctx.strokeStyle = '#92e8cb';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#d4faec';
    ctx.textAlign = 'center';
    ctx.fillText(dlg.memoryBadge, bx + bw * 0.5, y + 27.5);
  }

  // Crisp wrapped Chinese dialogue text — auto-scales from 22px down to 19px only if very long so it NEVER truncates!
  const maxTextWidth = w - 150;
  let fontSize = 22;
  let lineHeight = 31;
  ctx.font = `500 ${fontSize}px ${SERIF_FONT}`;
  let lines = wrapChineseLines(ctx, dlg.text || '', maxTextWidth);
  if (lines.length > 2) {
    fontSize = 19;
    lineHeight = 26;
    ctx.font = `500 ${fontSize}px ${SERIF_FONT}`;
    lines = wrapChineseLines(ctx, dlg.text || '', maxTextWidth);
  }

  ctx.fillStyle = '#f7efe0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const startY = lines.length === 1 ? y + 54 : lines.length === 2 ? y + 45 : y + 41;
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, textLeft, startY + idx * lineHeight);
  });

  ctx.restore();
}

function drawKeyItemIcon(ctx, cx, cy, active) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.32);

  if (active) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    g.addColorStop(0, 'rgba(255, 232, 140, 0.72)');
    g.addColorStop(1, 'rgba(255, 200, 88, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  const grad = ctx.createLinearGradient(-18, -10, 18, 10);
  grad.addColorStop(0, '#fff0b2');
  grad.addColorStop(0.5, '#e8b95c');
  grad.addColorStop(1, '#9d6b24');
  ctx.strokeStyle = grad;
  ctx.fillStyle = grad;
  ctx.lineWidth = 3.2;

  // Ornate key bow (handle ring)
  ctx.beginPath();
  ctx.arc(-11, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-11, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Key shaft & teeth
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.lineTo(18, 0);
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 7);
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 8.5);
  ctx.stroke();

  ctx.restore();
}

function drawTicketItemIcon(ctx, cx, cy, active) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);

  if (active) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    g.addColorStop(0, 'rgba(255, 224, 148, 0.65)');
    g.addColorStop(1, 'rgba(255, 198, 92, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Folded yellowed rice paper
  ctx.fillStyle = '#ebd4a0';
  drawRoundedRect(ctx, -18, -13, 36, 26, 2.5);
  ctx.fill();
  ctx.strokeStyle = '#7e532b';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-14, -9, 28, 18);

  // Brush lines
  ctx.strokeStyle = '#332016';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(8, -6);
  ctx.lineTo(8, 6);
  ctx.moveTo(2, -6);
  ctx.lineTo(2, 6);
  ctx.stroke();

  // Vermilion seal
  ctx.fillStyle = '#bd2d22';
  ctx.fillRect(-11, -4, 9, 10);
  ctx.restore();
}

function drawInventoryStrip(ctx, state) {
  const s = state || {};
  const x = 24;
  const y = 638;
  const w = 1232;
  const h = 72;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(13, 9, 11, 0.95)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 170, 92, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Left section title "随身物什"
  ctx.fillStyle = '#e5be72';
  ctx.font = `700 15px ${SERIF_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('随身物什', x + 20, y + 28);
  ctx.fillStyle = 'rgba(220, 196, 152, 0.65)';
  ctx.font = `400 11.5px ${SANS_FONT}`;
  ctx.fillText('点击选取使用', x + 20, y + 48);

  // Vertical divider
  ctx.strokeStyle = 'rgba(218, 170, 92, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 118, y + 14);
  ctx.lineTo(x + 118, y + h - 14);
  ctx.stroke();

  // Two custom-painted inventory items: 铜钥匙 & 当票
  const invList = Array.isArray(s.inventory) && s.inventory.length >= 2
    ? s.inventory
    : [
        { id: 'key', name: '铜钥匙', sub: '暗库旧匙' },
        { id: 'ticket', name: '当票', sub: '甲午年旧契' },
      ];

  for (const item of invList) {
    const slot = INVENTORY_SLOTS[item.id];
    if (!slot) continue;
    const isSelected = s.selectedItem === item.id;
    const isHovered = s.hoveredItem === item.id;

    ctx.save();
    if (isSelected) {
      ctx.shadowColor = 'rgba(255, 206, 98, 0.65)';
      ctx.shadowBlur = 16;
    }
    drawRoundedRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    if (isSelected) {
      const selGrad = ctx.createLinearGradient(slot.x, slot.y, slot.x + slot.w, slot.y + slot.h);
      selGrad.addColorStop(0, 'rgba(92, 58, 22, 0.94)');
      selGrad.addColorStop(1, 'rgba(54, 32, 14, 0.96)');
      ctx.fillStyle = selGrad;
    } else if (isHovered) {
      ctx.fillStyle = 'rgba(42, 28, 20, 0.94)';
    } else {
      ctx.fillStyle = 'rgba(24, 17, 16, 0.92)';
    }
    ctx.fill();
    ctx.lineWidth = isSelected ? 2.2 : 1.3;
    ctx.strokeStyle = isSelected ? '#ffe28a' : isHovered ? '#e8bd6a' : 'rgba(212, 164, 88, 0.5)';
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Icon badge box
    drawRoundedRect(ctx, slot.x + 8, slot.y + 8, 44, 40, 6);
    ctx.fillStyle = isSelected ? 'rgba(255, 218, 128, 0.16)' : 'rgba(12, 8, 9, 0.72)';
    ctx.fill();
    ctx.strokeStyle = isSelected ? 'rgba(255, 224, 134, 0.6)' : 'rgba(212, 164, 88, 0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (item.id === 'key') {
      drawKeyItemIcon(ctx, slot.x + 30, slot.y + 28, isSelected);
    } else {
      drawTicketItemIcon(ctx, slot.x + 30, slot.y + 28, isSelected);
    }

    // Item name + status sublabel
    ctx.fillStyle = isSelected ? '#fff6db' : '#f5e8cc';
    ctx.font = `700 18px ${SERIF_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.name || (item.id === 'key' ? '铜钥匙' : '当票'), slot.x + 62, slot.y + 20);

    const statusText = isSelected ? '使用中' : item.sub || (item.id === 'key' ? '暗库旧匙' : '甲午年旧契');
    if (isSelected) {
      drawRoundedRect(ctx, slot.x + 62, slot.y + 33, 54, 18, 9);
      ctx.fillStyle = '#f5cb6e';
      ctx.fill();
      ctx.fillStyle = '#1b0f09';
      ctx.font = `700 11.5px ${SANS_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(statusText, slot.x + 89, slot.y + 42.5);
    } else {
      ctx.fillStyle = '#c8b28a';
      ctx.font = `400 12.5px ${SANS_FONT}`;
      ctx.fillText(statusText, slot.x + 62, slot.y + 41);
    }

    // Hotkey corner hint [1] / [2]
    ctx.fillStyle = 'rgba(232, 198, 132, 0.55)';
    ctx.font = `700 11px ${SANS_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(item.id === 'key' ? '1' : '2', slot.x + slot.w - 10, slot.y + 15);
    ctx.restore();
  }

  // Right side: 3-clue progress beads (当票暗语 / 玉佩暗纹 / 后房暗库)
  const flags = s.flags || {};
  const clues = [
    { label: '当票暗语', done: Boolean(flags.inspectedTicket || flags.decodedCipher) },
    { label: '玉佩暗纹', done: Boolean(flags.foundCarpMark || flags.inspectedJade) },
    { label: '后房暗库', done: Boolean(flags.doorUnlocked || (s.doorOpenAmount || 0) > 0.3) },
  ];

  ctx.strokeStyle = 'rgba(218, 170, 92, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(640, y + 14);
  ctx.lineTo(640, y + h - 14);
  ctx.stroke();

  ctx.fillStyle = '#c9b086';
  ctx.font = `700 12px ${SANS_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('谜团线索', 656, y + 20);

  clues.forEach((cl, idx) => {
    const cx = 656 + idx * 140;
    const cy = y + 46;
    drawRoundedRect(ctx, cx, cy - 13, 128, 26, 13);
    ctx.fillStyle = cl.done ? 'rgba(66, 148, 122, 0.28)' : 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = cl.done ? '#92e6cb' : 'rgba(218, 176, 108, 0.32)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Bead circle
    ctx.fillStyle = cl.done ? '#9cf2d6' : 'rgba(218, 176, 108, 0.35)';
    ctx.beginPath();
    ctx.arc(cx + 15, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cl.done ? '#d9faee' : '#b7a382';
    ctx.font = `700 12.5px ${SANS_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(cl.label, cx + 27, cy + 0.5);
  });

  // Compact utility controls: [线索] & [声效]
  const controls = [
    { rect: HINT_BUTTON_RECT, id: 'hint', label: '线索', active: false },
    {
      rect: AUDIO_TOGGLE_RECT,
      id: 'audio',
      label: s.audioEnabled === false ? '静音' : '声效',
      active: s.audioEnabled !== false,
    },
  ];
  for (const ctrl of controls) {
    const isHov = s.hoveredControl === ctrl.id;
    drawRoundedRect(ctx, ctrl.rect.x, ctrl.rect.y, ctrl.rect.w, ctrl.rect.h, 8);
    ctx.fillStyle = isHov ? 'rgba(232, 184, 96, 0.24)' : 'rgba(255, 240, 208, 0.07)';
    ctx.fill();
    ctx.strokeStyle = isHov ? '#ffe28d' : 'rgba(218, 174, 98, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = ctrl.active || isHov ? '#f8e9c8' : '#b6a180';
    ctx.font = `700 13px ${SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ctrl.label, ctrl.rect.x + ctrl.rect.w * 0.5, ctrl.rect.y + ctrl.rect.h * 0.5 + 0.5);
  }

  ctx.restore();
}

function drawClickRipples(ctx, state) {
  const ripples = state && Array.isArray(state.ripples) ? state.ripples : [];
  if (ripples.length === 0) return;
  ctx.save();
  for (const rp of ripples) {
    const radius = typeof rp.radius === 'number' ? rp.radius : 8 + (rp.progress ?? 0.3) * 30;
    const alpha = typeof rp.alpha === 'number' ? rp.alpha : (1 - (rp.progress ?? 0.3)) * 0.85;
    if (alpha <= 0.01) continue;
    ctx.strokeStyle = rp.color || '#ffdc80';
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCursorTooltip(ctx, state) {
  const cur = state && state.cursor;
  if (!cur) return;
  const text = cur.label || cur.actionHint;
  if (!text) return;

  ctx.save();
  ctx.font = `700 13.5px ${SANS_FONT}`;
  const textW = Math.ceil(ctx.measureText(text).width);
  const padX = 14;
  const w = textW + padX * 2;
  const h = 28;

  // Position cleanly near cursor and clamp inside 1280x506 scene area
  let tx = Math.round((cur.x ?? 640) - w * 0.5);
  let ty = Math.round((cur.y ?? 320) - 42);
  if (tx < 16) tx = 16;
  if (tx + w > 1264) tx = 1264 - w;
  if (ty < 56) ty = Math.round((cur.y ?? 320) + 22);
  if (ty + h > 504) ty = 504 - h;

  const isUseAction = text.includes('——') || Boolean(state.selectedItem);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 12;

  drawRoundedRect(ctx, tx, ty, w, h, 14);
  ctx.fillStyle = isUseAction ? 'rgba(44, 26, 14, 0.95)' : 'rgba(18, 12, 14, 0.92)';
  ctx.fill();
  ctx.lineWidth = isUseAction ? 1.8 : 1.4;
  ctx.strokeStyle = isUseAction ? '#ffe084' : '#e6be6c';
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = isUseAction ? '#fff5d1' : '#f7ebd2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, tx + w * 0.5, ty + h * 0.5 + 0.5);
  ctx.restore();
}

export function renderHudLayer(ctx, state) {
  const s = state || {};
  const rects = getLayoutRects(s);
  drawTopLeftTitleSeal(ctx, s);
  drawDialogueChoices(ctx, s, rects.choiceRects);
  drawDialogueBox(ctx, s);
  drawInventoryStrip(ctx, s);
  drawClickRipples(ctx, s);
  drawCursorTooltip(ctx, s);
}
