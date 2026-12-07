// The Keeper's Last Night — sound, synthesized live with WebAudio: no
// audio files, nothing fetched. A soft wind beds the night; clicks, picks
// and the lamp's lighting are short tones. The context starts on the
// player's first click, as browsers require.
export function makeAudio() {
  let ctx = null;
  let wind = null;
  let unlocked = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const amp = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function startWind() {
    const c = ensure();
    if (!c || wind) return;
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + (Math.random() * 2 - 1) * 0.04) * 0.98;
      data[i] = last * 0.6;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const amp = c.createGain();
    amp.gain.value = 0.05;
    src.connect(filter).connect(amp).connect(c.destination);
    src.start();
    wind = src;
  }

  return {
    unlock() {
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume();
      if (!unlocked) { unlocked = true; startWind(); }
    },
    play(name) {
      if (!ctx) return;
      if (name === 'step') tone(340, 0.07, 'sine', 0.08);
      else if (name === 'select') tone(660, 0.09, 'triangle', 0.1);
      else if (name === 'act') { tone(520, 0.1, 'triangle', 0.1); tone(780, 0.14, 'triangle', 0.08, 0.07); }
      else if (name === 'begin') { tone(392, 0.3, 'sine', 0.1); tone(523, 0.4, 'sine', 0.1, 0.12); }
      else if (name === 'pickup') { tone(880, 0.12, 'triangle', 0.1); tone(1174, 0.2, 'triangle', 0.09, 0.08); }
      else if (name === 'unlock') { tone(220, 0.25, 'sawtooth', 0.06, 0, 440); tone(660, 0.2, 'triangle', 0.08, 0.18); }
      else if (name === 'lit') {
        tone(523, 0.25, 'sine', 0.12);
        tone(659, 0.25, 'sine', 0.12, 0.15);
        tone(784, 0.5, 'sine', 0.14, 0.3);
        tone(1046, 0.7, 'sine', 0.1, 0.45);
      }
    },
  };
}
