/**
 * 深夜当铺 · 听雨典当行 — 纯离线 Web Audio 程序化音效引擎
 * 在无头浏览器或 AudioContext 被挂起时自动静默容错，绝不抛出异常。
 */

function createAudioContextSafe() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try {
    return new Ctx();
  } catch {
    return null;
  }
}

export function createSoundEngine() {
  let ctx = null;

  function ensureReady() {
    if (!ctx) ctx = createAudioContextSafe();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({
    freq = 440,
    endFreq = freq,
    duration = 0.14,
    type = 'sine',
    gain = 0.08,
    delay = 0,
  }) {
    const audio = ensureReady();
    if (!audio) return;
    try {
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const env = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + Math.min(0.015, duration * 0.25));
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(env);
      env.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // 忽略静音或受限环境异常
    }
  }

  function playNoiseBurst({ duration = 0.08, gain = 0.05, filterFreq = 1400, delay = 0 }) {
    const audio = ensureReady();
    if (!audio) return;
    try {
      const sampleCount = Math.max(1, Math.floor(audio.sampleRate * duration));
      const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate);
      const channel = buffer.getChannelData(0);
      let noiseSeed = (Math.imul(sampleCount, 2654435761) ^ Math.floor(filterFreq)) >>> 0 || 1;
      for (let i = 0; i < sampleCount; i++) {
        noiseSeed = (Math.imul(noiseSeed, 1664525) + 1013904223) >>> 0;
        const sample = (noiseSeed / 2147483648) - 1;
        channel[i] = sample * (1 - i / sampleCount);
      }
      const now = audio.currentTime + delay;
      const src = audio.createBufferSource();
      src.buffer = buffer;

      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(1.4, now);

      const env = audio.createGain();
      env.gain.setValueAtTime(gain, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(env);
      env.connect(audio.destination);
      src.start(now);
      src.stop(now + duration + 0.01);
    } catch {
      // 忽略受限环境异常
    }
  }

  return {
    playWoodTap() {
      playTone({ freq: 210, endFreq: 115, duration: 0.075, type: 'triangle', gain: 0.09 });
      playNoiseBurst({ duration: 0.035, gain: 0.025, filterFreq: 900 });
    },

    playPaperRustle() {
      playNoiseBurst({ duration: 0.13, gain: 0.045, filterFreq: 2400 });
      playNoiseBurst({ duration: 0.09, gain: 0.03, filterFreq: 3200, delay: 0.05 });
    },

    playCinnabarStamp() {
      playTone({ freq: 145, endFreq: 72, duration: 0.11, type: 'sine', gain: 0.12 });
      playNoiseBurst({ duration: 0.06, gain: 0.04, filterFreq: 1100, delay: 0.01 });
      playTone({ freq: 528, endFreq: 528, duration: 0.24, type: 'sine', gain: 0.045, delay: 0.08 });
    },

    playJadeChime() {
      playTone({ freq: 1046, endFreq: 1038, duration: 0.42, type: 'sine', gain: 0.065 });
      playTone({ freq: 1568, endFreq: 1560, duration: 0.34, type: 'sine', gain: 0.04, delay: 0.04 });
    },

    playMirrorResonance() {
      playTone({ freq: 392, endFreq: 396, duration: 0.55, type: 'sine', gain: 0.07 });
      playTone({ freq: 784, endFreq: 788, duration: 0.48, type: 'triangle', gain: 0.045, delay: 0.06 });
      playTone({ freq: 1175, endFreq: 1175, duration: 0.42, type: 'sine', gain: 0.035, delay: 0.12 });
    },

    playKeyUnlock() {
      playTone({ freq: 620, endFreq: 480, duration: 0.07, type: 'square', gain: 0.04 });
      playTone({ freq: 860, endFreq: 740, duration: 0.09, type: 'triangle', gain: 0.055, delay: 0.08 });
      playTone({ freq: 440, endFreq: 260, duration: 0.12, type: 'triangle', gain: 0.06, delay: 0.17 });
    },

    playDoorCreak() {
      playTone({ freq: 180, endFreq: 255, duration: 0.28, type: 'sawtooth', gain: 0.032 });
      playTone({ freq: 245, endFreq: 145, duration: 0.3, type: 'triangle', gain: 0.04, delay: 0.16 });
    },

    playLanternBell() {
      playTone({ freq: 659, endFreq: 655, duration: 0.5, type: 'sine', gain: 0.055 });
      playTone({ freq: 988, endFreq: 982, duration: 0.45, type: 'sine', gain: 0.04, delay: 0.07 });
      playTone({ freq: 1318, endFreq: 1312, duration: 0.42, type: 'sine', gain: 0.03, delay: 0.14 });
    },
  };
}
