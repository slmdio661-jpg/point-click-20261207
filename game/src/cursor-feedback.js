import { HOTSPOTS, HOTSPOT_ORDER } from './story-data.js';

const WALK_SPEED = 460;
const WALK_MIN_X = 190;
const WALK_MAX_X = 965;
const INSTANT_ARRIVE_DIST = 42;

export function findHotspotAt(x, y) {
  for (const id of HOTSPOT_ORDER) {
    const hs = HOTSPOTS[id];
    if (!hs) continue;
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
      return hs;
    }
  }
  return null;
}

export function buildCursorHint(state, x, y) {
  const hs = findHotspotAt(x, y);
  if (!hs) {
    if (state.selectedItem === 'key') {
      return { label: '铜钥匙', actionHint: '点选目标使用铜钥匙（右键或 Esc 取消）' };
    }
    if (state.selectedItem === 'ticket') {
      return { label: '当票', actionHint: '点选目标出示或比对当票' };
    }
    return { label: '', actionHint: '' };
  }

  if (state.selectedItem === 'key') {
    if (hs.id === 'door') {
      return {
        label: '铜钥匙 —— 开启后房门',
        actionHint: state.flags.doorUnlocked ? '查探已启暗库' : '以铜钥匙启开暗库铜锁',
      };
    }
    return {
      label: `铜钥匙 —— ${hs.name}`,
      actionHint: `尝试在${hs.name}上使用铜钥匙`,
    };
  }

  if (state.selectedItem === 'ticket') {
    if (hs.id === 'pawnbroker') {
      return {
        label: '当票 —— 出示给沈素秋',
        actionHint: '将甲午年旧当票递给沈素秋查验',
      };
    }
    if (hs.id === 'jade') {
      return {
        label: '当票 —— 比对青白玉佩',
        actionHint: '对照当票暗语与双鲤玉佩断纹',
      };
    }
    return {
      label: `当票 —— ${hs.name}`,
      actionHint: `以甲午年当票查验${hs.name}`,
    };
  }

  if (hs.id === 'pawnbroker') {
    return { label: '交谈 · 沈素秋', actionHint: '与典当人对话追问线索' };
  }
  if (hs.id === 'door') {
    return {
      label: state.flags.doorUnlocked ? '查探 · 听雨暗库' : '查看 · 雕花后房门',
      actionHint: state.flags.doorUnlocked ? '查探暗库原契与另半玉鲤' : '察看后房门铜锁',
    };
  }
  if (hs.id === 'window') {
    return { label: '远望 · 雨夜月洞窗', actionHint: '观望窗外夜雨墨竹' };
  }
  return { label: `查看 · ${hs.tag}`, actionHint: `细察${hs.name}` };
}

export function spawnClickRipple(state, x, y, color = '#e8c27a') {
  if (!state.ripples) state.ripples = [];
  state.ripples.push({
    x,
    y,
    radius: 5,
    maxRadius: 34,
    alpha: 0.95,
    color,
  });
  if (state.ripples.length > 8) {
    state.ripples.splice(0, state.ripples.length - 8);
  }
}

export function startAppraiserWalk(state, targetX, onArrive = null) {
  const clampedX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, targetX));
  const dx = clampedX - state.player.x;
  if (Math.abs(dx) > 4) {
    state.player.facing = dx >= 0 ? 1 : -1;
  }

  if (Math.abs(dx) <= INSTANT_ARRIVE_DIST) {
    state.player.targetX = clampedX;
    state.player.walking = false;
    state.player.onArrive = null;
    if (typeof onArrive === 'function') {
      onArrive();
    }
    return;
  }

  state.player.targetX = clampedX;
  state.player.walking = true;
  state.player.onArrive = typeof onArrive === 'function' ? onArrive : null;
}

export function stepAppraiserWalk(state, dt) {
  const stepDt = Math.max(0, Math.min(0.05, dt || 0));

  if (state.player.walking) {
    const dx = state.player.targetX - state.player.x;
    const step = WALK_SPEED * stepDt;
    if (Math.abs(dx) <= step) {
      state.player.x = state.player.targetX;
      state.player.walking = false;
      state.player.walkPhase = 0;
      const cb = state.player.onArrive;
      state.player.onArrive = null;
      if (typeof cb === 'function') {
        cb();
      }
    } else {
      state.player.x += Math.sign(dx) * step;
      state.player.facing = dx >= 0 ? 1 : -1;
      state.player.walkPhase += stepDt * 12;
    }
  } else {
    state.player.walkPhase = 0;
  }

  // Smoothly animate backroom door swinging ajar
  const targetOpen = Number(state.doorTargetOpen || 0);
  if (Math.abs(state.doorOpenAmount - targetOpen) > 0.002) {
    const rate = Math.min(1, stepDt * 3.8);
    state.doorOpenAmount += (targetOpen - state.doorOpenAmount) * rate;
  } else {
    state.doorOpenAmount = targetOpen;
  }

  // Fade unlock golden keyhole flash smoothly
  if (state.unlockFlash > 0) {
    state.unlockFlash = Math.max(0, state.unlockFlash - stepDt * 0.9);
  }

  // Advance and prune click ripples
  if (state.ripples && state.ripples.length > 0) {
    for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
      const r = state.ripples[i];
      r.radius += stepDt * 92;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
        state.ripples.splice(i, 1);
      }
    }
  }
}
