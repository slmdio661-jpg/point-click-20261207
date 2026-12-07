/**
 * shot-director.js
 * Composes every frame of 《深夜当铺 · 听雨典当行》 in true depth order
 * and configures 4 deterministic, dramatic, gallery-grade screenshot presets:
 *   - 'cover'    (1-cover.jpg)
 *   - 'dialogue' (2-dialogue.jpg)
 *   - 'puzzle'   (3-puzzle.jpg)
 *   - 'ending'   (4-ending.jpg)
 */

import {
  paintPawnshopBackdrop,
  paintPawnshopForeground,
  drawHotspotOverlays,
} from './scene-painter.js';
import {
  drawPawnbrokerSilhouette,
  drawYoungAppraiser,
} from './character-art.js';
import { renderCloseupOrEnding } from './closeup-renderer.js';
import { renderHudLayer } from './ui-hud.js';

function ensureBaseInventory(state) {
  if (!Array.isArray(state.inventory) || state.inventory.length < 2) {
    state.inventory = [
      { id: 'key', name: '铜钥匙', sub: '暗库旧匙', used: false },
      { id: 'ticket', name: '当票', sub: '甲午年旧契', used: false },
    ];
  }
}

/**
 * Configures a deterministic, distinct, contest-ready composition for each shot name.
 */
export function applyScreenshotPreset(state, shotName) {
  if (!state) return state;
  ensureBaseInventory(state);

  state.shotMode = shotName || 'cover';
  state.seed = state.seed || 1;
  state.flags = state.flags || {};
  state.ripples = [];
  state.hoveredChoice = -1;
  state.hoveredItem = null;
  state.hoveredControl = null;
  state.dialogueChoices = [];
  state.closeup = null;
  state.ending = null;
  state.selectedItem = null;
  state.doorOpenAmount = 0;
  state.unlockFlash = 0;

  if (shotName === 'dialogue') {
    state.time = 3.2;
    state.phase = 'dialogue';
    state.pawnbrokerPose = 'leaning';
    state.player = {
      ...(state.player || {}),
      x: 292,
      y: 472,
      targetX: 292,
      targetY: 472,
      facing: 1,
      walkPhase: 0,
      walking: false,
    };
    state.flags = {
      ...state.flags,
      inspectedTicket: true,
      triedDoorEarly: true,
      askedTicket: true,
    };
    state.hoveredHotspot = null;
    state.hoveredChoice = 1;
    state.cursor = { x: 760, y: 452, label: '', actionHint: '' };
    state.dialogue = {
      speaker: '典当人 · 沈素秋',
      portrait: 'shen',
      memoryBadge: '她记住了你的举动',
      text: '「你刚才先查了当票旧印，又偷试了后房门的铜锁——老掌柜的脾气，你倒学了七分。」',
    };
    state.dialogueChoices = [
      { id: 'ask_account', text: '追问十二年前霜降夜的旧账', memoryTag: '旧账线索' },
      { id: 'cipher_break', text: '点破当票暗语「双鲤归渊」', memoryTag: '暗语已识' },
      { id: 'ask_lock', text: '问她为何知晓暗库铜锁', memoryTag: '她记得你试过锁' },
    ];
    return state;
  }

  if (shotName === 'puzzle') {
    state.time = 5.4;
    state.phase = 'inspect';
    state.pawnbrokerPose = 'surprised';
    state.player = {
      ...(state.player || {}),
      x: 930,
      y: 472,
      targetX: 930,
      targetY: 472,
      facing: 1,
      walkPhase: 0,
      walking: false,
    };
    state.flags = {
      ...state.flags,
      inspectedTicket: true,
      inspectedJade: true,
      foundCarpMark: true,
      decodedCipher: true,
      knowsBackroomSecret: true,
      doorUnlocked: true,
    };
    state.selectedItem = 'key';
    state.hoveredHotspot = 'door';
    state.doorOpenAmount = 0.78;
    state.unlockFlash = 0.86;
    state.cursor = {
      x: 1036,
      y: 356,
      label: '铜钥匙 —— 开启后房门',
      actionHint: '以铜钥匙启开暗库铜锁',
    };
    state.closeup = {
      kind: 'jade',
      title: '青白双鲤玉佩 · 特写',
      subtitle: '放大镜细察 · 暗纹已现',
      highlightMark: '砚',
      lines: [
        '双鲤首尾相衔，裂纹处暗刻小篆「砚」字。',
        '与当票暗语「霜降听雨，双鲤归渊」严丝合缝。',
        '暗库铜锁已应声而开，旧簿近在咫尺。',
      ],
    };
    state.dialogue = {
      speaker: '年轻鉴定师 · 林砚',
      portrait: 'lin',
      memoryBadge: '谜团推进 3/3',
      text: '「咔哒——铜锁应声而开！暗库旧簿里，果然记着「双鲤归渊」的另一半下落。」',
    };
    return state;
  }

  if (shotName === 'ending') {
    state.time = 8.1;
    state.phase = 'ending';
    state.pawnbrokerPose = 'relieved';
    state.player = {
      ...(state.player || {}),
      x: 548,
      y: 474,
      targetX: 548,
      targetY: 474,
      facing: -1,
      walkPhase: 0,
      walking: false,
    };
    state.flags = {
      ...state.flags,
      inspectedTicket: true,
      inspectedJade: true,
      foundCarpMark: true,
      decodedCipher: true,
      knowsBackroomSecret: true,
      doorUnlocked: true,
    };
    state.doorOpenAmount = 0.56;
    state.unlockFlash = 0;
    state.hoveredHotspot = null;
    state.cursor = { x: 0, y: 0, label: '', actionHint: '' };
    state.ending = {
      id: 'return_jade',
      title: '真相揭晓 · 玉佩的主人',
      subtitle: '结局：物归原主',
      summary: '暗库旧契与双鲤合璧，十二年雨夜之约终于圆满。',
      durationText: '06:18',
      turns: 9,
      puzzlesText: '3/3 谜团',
    };
    state.dialogue = {
      speaker: '典当人 · 沈素秋',
      portrait: 'shen',
      memoryBadge: '双鲤合璧',
      text: '「十二年的雨停了。双鲤合璧，听雨当铺的旧约，今夜终于有了归处。」',
    };
    return state;
  }

  // Default: 'cover' — Panoramic, dramatic midnight pawnshop masterpiece!
  state.time = 1.4;
  state.phase = 'playing';
  state.pawnbrokerPose = 'calm';
  state.player = {
    ...(state.player || {}),
    x: 548,
    y: 474,
    targetX: 548,
    targetY: 474,
    facing: -1,
    walkPhase: 0,
    walking: false,
  };
  state.hoveredHotspot = 'jade';
  state.cursor = {
    x: 685,
    y: 454,
    label: '查看 · 青白玉佩',
    actionHint: '查看 · 青白玉佩',
  };
  state.dialogue = {
    speaker: '典当人 · 沈素秋',
    portrait: 'shen',
    memoryBadge: '',
    text: '「子时雨急。这枚青白双鲤玉佩，小掌柜可还认得当票上的旧印？」',
  };
  return state;
}

/**
 * Renders one complete 1280×720 frame in strict painter's depth order:
 * 1. Midnight walls, moon-gate window, curio shelf, backroom door, floorboards
 * 2. 典当人 · 沈素秋 (behind the counter)
 * 3. Rosewood pawnshop counter, props, 当票, 玉佩, overhead silk lanterns & dust motes
 * 4. Luminous hotspot halos & diegetic tags (当票, 玉佩, 后房门)
 * 5. 年轻鉴定师 · 林砚 (foreground character)
 * 6. Inlaid Close-up Inspection Card OR Dawn Truth Ending Banner
 * 7. HUD layer: top-left seal, dialogue choices, dialogue box, 2-item inventory strip, ripples, cursor tooltip
 */
export function renderPawnshopFrame(ctx, state) {
  ctx.save();
  ctx.clearRect(0, 0, 1280, 720);

  // Solid base fill behind lower HUD area
  ctx.fillStyle = '#090709';
  ctx.fillRect(0, 0, 1280, 720);

  // Layer 1: Architectural backdrop, window, shelf, door, floorboards
  paintPawnshopBackdrop(ctx, state);

  // Layer 2: Shen Suqiu standing behind left-center counter
  drawPawnbrokerSilhouette(ctx, state);

  // Layer 3: Rosewood counter, banker's lamp, 当票, 玉佩, hanging lanterns & volumetric light
  paintPawnshopForeground(ctx, state);

  // Layer 4: Luminous hotspot outlines & crisp diegetic tags
  drawHotspotOverlays(ctx, state);

  // Layer 5: Lin Yan in foreground
  drawYoungAppraiser(ctx, state);

  // Layer 6: Close-up card or Ending settlement banner
  renderCloseupOrEnding(ctx, state);

  // Layer 7: Top title seal, choices, dialogue box, 2-item inventory strip, ripples, tooltip
  renderHudLayer(ctx, state);

  ctx.restore();
}
