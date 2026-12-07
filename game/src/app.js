/**
 * 深夜当铺 · 听雨典当行 — 主入口启动器、主渲染管线、确定性截图模式与自动化接口
 */

import * as CharacterPainter from './character-painter.js';
import * as CloseupPainter from './closeup-painter.js';
import { handleDialogueSelection } from './dialogue-system.js';
import { createInitialGameState } from './game-state.js';
import { paintFrontHall } from './hall-painter.js';
import * as HudRenderer from './hud-renderer.js';
import { bindInputController } from './input-controller.js';
import {
  closeCloseup,
  enterVaultRoom,
  interactHotspot,
  returnToFrontHall,
  triggerHint,
  useInventoryItem,
} from './puzzle-engine.js';
import { applyShotPreset } from './shot-composer.js';
import { createSoundEngine } from './sound-engine.js';
import * as VaultPainter from './vault-painter.js';

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const rawSeed = Number.parseInt(params.get('seed') || '1', 10);
  const seed = Number.isFinite(rawSeed) && rawSeed > 0 ? rawSeed : 1;
  const shot = params.get('shot');
  return { seed, shot: shot ? shot.trim() : null };
}

function advanceSimulation(state, dt) {
  state.time += dt;
  if (state.phase !== 'ending') {
    state.elapsedSec += dt;
  }

  // 角色平滑步行插值
  const p = state.player;
  const dx = p.targetX - p.x;
  const dy = p.targetY - p.y;
  const dist = Math.hypot(dx, dy);
  const walkSpeed = 290;
  if (dist > 2) {
    const step = Math.min(dist, walkSpeed * dt);
    p.x += (dx / dist) * step;
    p.y += (dy / dist) * step;
    p.moving = true;
    p.walkCycle += dt * 9.5;
  } else {
    p.x = p.targetX;
    p.y = p.targetY;
    p.moving = false;
  }

  // 门扉、照影光路、檀木匣平滑过渡
  const doorTarget = state.flags.doorUnlocked ? 1 : state.doorTargetOpen;
  state.doorOpenAmount += (doorTarget - state.doorOpenAmount) * Math.min(1, dt * 6);

  const beamTarget = state.flags.mirrorBeamLit ? 1 : 0;
  state.beamIntensity += (beamTarget - state.beamIntensity) * Math.min(1, dt * 5);

  const boxTarget = state.flags.boxOpened ? 1 : 0;
  state.boxOpenAmount += (boxTarget - state.boxOpenAmount) * Math.min(1, dt * 6);

  // 顶部反馈光条倒计时
  if (state.actionFlash) {
    state.actionFlash.timer += dt;
    if (state.actionFlash.timer >= state.actionFlash.duration) {
      state.actionFlash = null;
    }
  }

  // 点击水波纹推进
  if (state.ripples.length > 0) {
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      state.ripples[i].age += dt;
      if (state.ripples[i].age >= state.ripples[i].maxAge) {
        state.ripples.splice(i, 1);
      }
    }
  }
}

function paintSceneFrame(ctx, state) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // 1. 房间主体绘制（前堂 / 后房暗库）
  if (state.room === 'vault_room') {
    const drawVault = VaultPainter.paintVaultRoom || VaultPainter.paintVault;
    if (typeof drawVault === 'function') drawVault(ctx, state);
  } else {
    paintFrontHall(ctx, state);
  }

  // 2. 人物立绘与前景角色（沈素秋 + 林砚）
  if (typeof CharacterPainter.paintCharacters === 'function') {
    CharacterPainter.paintCharacters(ctx, state);
  } else {
    if (typeof CharacterPainter.paintShenSuqiu === 'function') {
      CharacterPainter.paintShenSuqiu(ctx, state);
    }
    if (typeof CharacterPainter.paintLinYan === 'function') {
      CharacterPainter.paintLinYan(ctx, state);
    }
  }

  // 3. 交互 HUD（顶栏、热点徽章、对话栏、四格道具栏、线索抽屉、水波纹）
  const drawHud = HudRenderer.paintHud || HudRenderer.renderHud;
  if (typeof drawHud === 'function') {
    drawHud(ctx, state);
  }

  // 4. 物件细检特写面板
  if (state.phase === 'closeup' && state.closeup) {
    const drawCloseup =
      CloseupPainter.paintCloseupOverlay ||
      CloseupPainter.paintCloseup ||
      CloseupPainter.paintCloseupModal;
    if (typeof drawCloseup === 'function') {
      const hudLayout =
        typeof HudRenderer.getHudLayout === 'function' ? HudRenderer.getHudLayout(state) : {};
      drawCloseup(ctx, state, hudLayout);
    }
  }

  // 5. 三结局终幕卷轴画面
  if (state.phase === 'ending' && state.ending) {
    const drawEnding = CloseupPainter.paintEndingOverlay || CloseupPainter.paintEndingScreen;
    if (typeof drawEnding === 'function') {
      drawEnding(ctx, state);
    }
  }

  // 6. 在最顶层绘制手绘游标与语境提示胶囊（含确定性截图模式下 cursor.visibleInShot）
  if (typeof HudRenderer.paintCustomCursor === 'function') {
    HudRenderer.paintCustomCursor(ctx, state);
  }
}

function bootstrapGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { seed, shot } = readUrlParams();
  const audio = createSoundEngine();
  let state = createInitialGameState(seed);

  function syncGlobals() {
    window.__GAME_STATE__ = state;
  }

  function restartGame() {
    state = createInitialGameState(seed);
    syncGlobals();
    audio.playLanternBell();
    return state;
  }

  // 确定性截图模式：立即套用预设并渲染单帧，不启动漂移动画循环
  if (shot) {
    state.shotMode = shot;
    if (typeof applyShotPreset === 'function') {
      applyShotPreset(state, shot);
    }
    paintSceneFrame(ctx, state);
    syncGlobals();
    window.__MIDNIGHT_READY__ = true;
    return;
  }

  // 交互游玩模式：绑定键鼠控制、暴露可复现测试接口并启动渲染循环
  bindInputController({
    canvas,
    getState: () => state,
    audio,
    onRestart: restartGame,
  });

  window.__GAME_API__ = {
    getState: () => state,
    interact: (hotspotId) => interactHotspot(state, hotspotId, audio),
    useItem: (itemId, hotspotId) => useInventoryItem(state, itemId, hotspotId, audio),
    chooseOption: (index) => handleDialogueSelection(state, index, audio),
    closeCloseup: () => closeCloseup(state, audio),
    switchRoom: (targetRoom) => {
      if (targetRoom === 'vault_room') return enterVaultRoom(state, audio);
      if (targetRoom === 'front_hall') return returnToFrontHall(state, audio);
      return state.room === 'front_hall'
        ? enterVaultRoom(state, audio)
        : returnToFrontHall(state, audio);
    },
    triggerHint: () => triggerHint(state, audio),
    restart: () => restartGame(),
  };

  syncGlobals();
  window.__MIDNIGHT_READY__ = true;

  let lastTimestamp = performance.now();
  function animationLoop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
    lastTimestamp = now;
    advanceSimulation(state, dt);
    paintSceneFrame(ctx, state);
    window.requestAnimationFrame(animationLoop);
  }
  paintSceneFrame(ctx, state);
  window.requestAnimationFrame(animationLoop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapGame);
} else {
  bootstrapGame();
}
