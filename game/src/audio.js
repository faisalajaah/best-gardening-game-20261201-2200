// Synthesized sound: no audio files, no network. A tiny WebAudio synth plays
// short blips for planting, watering, harvesting and coins, a jingle when a day
// ends, and a quiet pentatonic music loop. Everything is guarded: if the browser
// blocks audio, the game plays on silently.

const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function createAudio() {
  let context = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let noteIndex = 0;

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      musicGain = context.createGain();
      musicGain.gain.value = 0.12;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when) {
    if (!context || muted) return;
    try {
      const start = when ?? context.currentTime;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol || 0.3, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    } catch {
      // Audio is decoration; never let it break the game.
    }
  }

  function noise(dur, vol) {
    if (!context || muted) return;
    try {
      const len = Math.floor(context.sampleRate * dur);
      const buffer = context.createBuffer(1, len, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = context.createBufferSource();
      src.buffer = buffer;
      const gain = context.createGain();
      gain.gain.value = vol || 0.2;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
    } catch {
      // Audio is decoration; never let it break the game.
    }
  }

  function startMusic() {
    if (!context || musicTimer) return;
    musicTimer = window.setInterval(() => {
      if (muted || document.hidden) return;
      const step = noteIndex % 8;
      noteIndex += 1;
      if (step === 0 || step === 3 || step === 5) {
        tone(NOTES[step % NOTES.length] / 2, 0.9, 'triangle', 0.5);
      }
      if (step % 2 === 0) tone(NOTES[(step + 2) % NOTES.length], 0.4, 'sine', 0.25);
    }, 320);
  }

  return {
    /** Call from the first user gesture; browsers need one before audio runs. */
    unlock() {
      if (ensure() && context.state === 'suspended') context.resume().catch(() => {});
      startMusic();
    },
    play(name) {
      if (!ensure()) return;
      if (name === 'plant') tone(392, 0.12, 'triangle', 0.35);
      else if (name === 'water') noise(0.35, 0.25);
      else if (name === 'harvest') { tone(659.25, 0.12, 'sine', 0.35); tone(880, 0.18, 'sine', 0.3, context.currentTime + 0.08); }
      else if (name === 'coin') { tone(1046.5, 0.1, 'square', 0.18); tone(1318.5, 0.16, 'square', 0.15, context.currentTime + 0.07); }
      else if (name === 'error') tone(160, 0.18, 'sawtooth', 0.2);
      else if (name === 'hoe') noise(0.15, 0.3);
      else if (name === 'spray') noise(0.25, 0.2);
      else if (name === 'fertilize') tone(523.25, 0.2, 'triangle', 0.3);
      else if (name === 'day') {
        tone(523.25, 0.15, 'triangle', 0.3);
        tone(659.25, 0.15, 'triangle', 0.3, context.currentTime + 0.12);
        tone(783.99, 0.3, 'triangle', 0.3, context.currentTime + 0.24);
      } else if (name === 'quest') {
        tone(880, 0.12, 'sine', 0.3);
        tone(1046.5, 0.12, 'sine', 0.3, context.currentTime + 0.1);
        tone(1318.5, 0.25, 'sine', 0.3, context.currentTime + 0.2);
      }
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
