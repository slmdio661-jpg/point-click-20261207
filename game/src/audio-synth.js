export function createPawnshopAudio() {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function playTone({
    freq = 440,
    endFreq = null,
    duration = 0.16,
    type = 'sine',
    gainPeak = 0.08,
    delay = 0,
  }) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Headless or restricted audio contexts silently no-op
    }
  }

  function playWoodTap() {
    playTone({ freq: 210, endFreq: 115, duration: 0.09, type: 'triangle', gainPeak: 0.09 });
    playTone({ freq: 420, endFreq: 190, duration: 0.05, type: 'sine', gainPeak: 0.04, delay: 0.01 });
  }

  function playPaperRustle() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    try {
      const duration = 0.14;
      const sampleCount = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
      const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let seed = 0x51a7;
      for (let i = 0; i < sampleCount; i += 1) {
        seed = (seed * 16807) % 2147483647;
        const n = (seed / 2147483647) * 2 - 1;
        const env = Math.sin((i / sampleCount) * Math.PI);
        data[i] = n * env * 0.28;
      }
      const src = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      src.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 1.6;
      gain.gain.value = 0.09;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start();
    } catch {
      // Safe no-op
    }
  }

  function playJadeChime() {
    playTone({ freq: 880, endFreq: 874, duration: 0.38, type: 'sine', gainPeak: 0.07 });
    playTone({ freq: 1320, endFreq: 1312, duration: 0.32, type: 'sine', gainPeak: 0.045, delay: 0.04 });
    playTone({ freq: 1760, endFreq: 1750, duration: 0.26, type: 'sine', gainPeak: 0.025, delay: 0.08 });
  }

  function playKeyUnlock() {
    playTone({ freq: 340, endFreq: 520, duration: 0.08, type: 'square', gainPeak: 0.045 });
    playTone({ freq: 520, endFreq: 680, duration: 0.11, type: 'triangle', gainPeak: 0.06, delay: 0.09 });
    playTone({ freq: 784, endFreq: 780, duration: 0.35, type: 'sine', gainPeak: 0.065, delay: 0.18 });
  }

  function playLanternBell() {
    playTone({ freq: 659.25, endFreq: 655, duration: 0.28, type: 'sine', gainPeak: 0.05 });
    playTone({ freq: 987.77, endFreq: 982, duration: 0.22, type: 'sine', gainPeak: 0.03, delay: 0.03 });
  }

  return {
    setEnabled(next) {
      enabled = Boolean(next);
    },
    isEnabled() {
      return enabled;
    },
    playWoodTap,
    playPaperRustle,
    playJadeChime,
    playKeyUnlock,
    playLanternBell,
  };
}
