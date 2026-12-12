// Procedural Web Audio API foley synthesizer for TIDECRAFT (zero external audio files).

export function createAudioEngine() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({ freq = 440, endFreq = null, duration = 0.14, type = 'triangle', gain = 0.12, delay = 0 }) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst({ duration = 0.1, gain = 0.08, filterFreq = 1200 }) {
    const audio = ensureContext();
    if (!audio) return;
    const sampleRate = audio.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = audio.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = audio.createBufferSource();
    src.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const amp = audio.createGain();
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(audio.destination);
    src.start();
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playCardDraw() {
      playNoiseBurst({ duration: 0.07, gain: 0.05, filterFreq: 2100 });
      playTone({ freq: 520, endFreq: 740, duration: 0.07, type: 'sine', gain: 0.04 });
    },
    playCardSnap() {
      playTone({ freq: 300, endFreq: 520, duration: 0.09, type: 'triangle', gain: 0.11 });
      playNoiseBurst({ duration: 0.05, gain: 0.06, filterFreq: 1600 });
    },
    playStrike() {
      playNoiseBurst({ duration: 0.12, gain: 0.12, filterFreq: 900 });
      playTone({ freq: 220, endFreq: 72, duration: 0.16, type: 'sawtooth', gain: 0.13 });
    },
    playHull() {
      playTone({ freq: 340, endFreq: 510, duration: 0.16, type: 'triangle', gain: 0.1 });
      playTone({ freq: 680, endFreq: 680, duration: 0.12, type: 'sine', gain: 0.06, delay: 0.04 });
    },
    playTideShift() {
      playNoiseBurst({ duration: 0.22, gain: 0.08, filterFreq: 680 });
      playTone({ freq: 293, endFreq: 440, duration: 0.22, type: 'sine', gain: 0.09 });
      playTone({ freq: 440, endFreq: 587, duration: 0.24, type: 'triangle', gain: 0.07, delay: 0.07 });
    },
    playCrush() {
      playTone({ freq: 140, endFreq: 42, duration: 0.34, type: 'sawtooth', gain: 0.16 });
      playNoiseBurst({ duration: 0.24, gain: 0.14, filterFreq: 420 });
    },
    playCoin() {
      playTone({ freq: 988, endFreq: 1318, duration: 0.11, type: 'sine', gain: 0.09 });
      playTone({ freq: 1318, endFreq: 1568, duration: 0.14, type: 'triangle', gain: 0.07, delay: 0.06 });
    },
    playTurnEnd() {
      playTone({ freq: 392, endFreq: 262, duration: 0.18, type: 'triangle', gain: 0.09 });
    },
    playVictory() {
      const notes = [392, 494, 587, 784];
      notes.forEach((n, idx) => {
        playTone({ freq: n, duration: 0.28, type: 'triangle', gain: 0.1, delay: idx * 0.08 });
      });
    },
    playDefeat() {
      const notes = [311, 277, 233, 175];
      notes.forEach((n, idx) => {
        playTone({ freq: n, duration: 0.32, type: 'sawtooth', gain: 0.08, delay: idx * 0.1 });
      });
    },
  };
}
