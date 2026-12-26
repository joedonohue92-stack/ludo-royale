import { DAILY_WHEEL_SEGMENTS, WHEEL_SPIN_MS, WHEEL_SPIN_TURNS } from '../../shared/catalog';

type SoundKind =
  | 'click'
  | 'roll'
  | 'wheel'
  | 'rattle'
  | 'land'
  | 'six'
  | 'move'
  | 'turn'
  | 'capture'
  | 'win'
  | 'lose'
  | 'coin'
  | 'prize'
  | 'deal';

let enabled = true;
let ctx: AudioContext | null = null;

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

function getContext(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  audio: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  options: { type?: OscillatorType; gain?: number; slideTo?: number } = {}
): void {
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const start = audio.currentTime + startOffset;
  const peak = options.gain ?? 0.045;
  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(frequency, start);
  if (options.slideTo) osc.frequency.exponentialRampToValueAtTime(options.slideTo, start + duration);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(audio.destination);
  osc.onended = () => {
    osc.disconnect();
    amp.disconnect();
  };
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

/** A short filtered noise burst. Gives dry clicks and clacks instead of hiss. */
function noiseBurst(
  audio: AudioContext,
  startOffset: number,
  duration: number,
  frequency: number,
  q: number,
  gain: number
): void {
  const frames = Math.max(1, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, frames, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    const decay = Math.pow(1 - i / frames, 2.4);
    data[i] = (Math.random() * 2 - 1) * decay;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const amp = audio.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(audio.destination);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    amp.disconnect();
  };
  source.start(audio.currentTime + startOffset);
}

/** One wooden dice knock: a bright dry clack plus a small low thump. */
function clack(
  audio: AudioContext,
  startOffset: number,
  gain: number,
  frequency: number,
  thump: number
): void {
  noiseBurst(audio, startOffset, 0.05, frequency, 3.2, gain);
  tone(audio, thump, startOffset, 0.055, {
    type: 'triangle',
    gain: gain * 0.45,
    slideTo: thump * 0.62
  });
}

export function playSound(kind: SoundKind): void {
  const audio = getContext();
  if (!audio) return;
  if (audio.state === 'running') {
    scheduleSound(audio, kind);
    return;
  }
  // Phone browsers park the audio context while it is idle. Resume it first, then
  // play, so a sound like a second wheel spin is not dropped.
  try {
    void audio
      .resume()
      .then(() => {
        if (enabled && ctx === audio) scheduleSound(audio, kind);
      })
      .catch(() => undefined);
  } catch {
    // Sound is a small extra. Never let it break play.
  }
}

/** One axis of a cubic-bezier curve, from 0 to 1. */
function bezier(s: number, a: number, b: number): number {
  return 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
}

/** Rotor progress (0..1) at a point in the spin (0..1), for CSS cubic-bezier(0.1, 0.78, 0.06, 1). */
function wheelEase(time: number): number {
  let lo = 0;
  let hi = 1;
  for (let step = 0; step < 20; step += 1) {
    const s = (lo + hi) / 2;
    if (bezier(s, 0.1, 0.06) < time) lo = s;
    else hi = s;
  }
  return bezier((lo + hi) / 2, 0.78, 1);
}

/** The point in the spin (0..1) when the rotor reaches `progress` (0..1). */
function wheelTimeAt(progress: number): number {
  let lo = 0;
  let hi = 1;
  for (let step = 0; step < 18; step += 1) {
    const mid = (lo + hi) / 2;
    if (wheelEase(mid) < progress) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Plays one sound on an audio context that is running. */
function scheduleSound(audio: AudioContext, kind: SoundKind): void {
  try {
    switch (kind) {
      case 'click':
        tone(audio, 620, 0, 0.045, { type: 'triangle', gain: 0.022 });
        break;
      case 'roll':
      case 'rattle': {
        // Three short rattles, each a pair of quick clacks, matching the
        // three shakes of the die over 0.45s.
        const hits = [0, 0.05, 0.15, 0.2, 0.3, 0.35];
        hits.forEach((offset, i) => {
          const gain = 0.09 - i * 0.01;
          const pitch = 1040 + ((i * 197) % 560);
          const thump = 170 + ((i * 43) % 85);
          clack(audio, offset, gain, pitch, thump);
        });
        noiseBurst(audio, 0.02, 0.38, 420, 0.7, 0.02);
        break;
      }
      case 'wheel': {
        // Prize wheel: a bright whoosh, then peg ticks for the whole spin. The ticks
        // follow the rotor's ease, so they blur at the start and slow down to the stop.
        tone(audio, 300, 0, 0.55, { type: 'sine', gain: 0.035, slideTo: 740 });
        noiseBurst(audio, 0.02, 0.32, 2500, 0.8, 0.02);
        const spin = WHEEL_SPIN_MS / 1000;
        const pegs = Math.round((WHEEL_SPIN_TURNS + 0.5) * DAILY_WHEEL_SEGMENTS.length);
        let lastTick = -1;
        for (let peg = 1; peg <= pegs; peg += 1) {
          const at = wheelTimeAt(peg / pegs) * spin;
          if (at - lastTick < 0.04) continue;
          lastTick = at;
          tone(audio, 630 + (peg % 3) * 90, at, 0.035, {
            type: 'triangle',
            gain: 0.038 - 0.014 * (at / spin)
          });
        }
        // The wheel settles under the pointer.
        tone(audio, 150, spin - 0.02, 0.12, { type: 'triangle', gain: 0.06, slideTo: 105 });
        break;
      }
      case 'land':
        clack(audio, 0, 0.13, 920, 150);
        clack(audio, 0.045, 0.075, 1280, 185);
        break;
      case 'six': {
        // A six is the star roll: three quick knocks, a fast rising fanfare, a bright chord and sparkle.
        clack(audio, 0, 0.15, 900, 150);
        clack(audio, 0.045, 0.12, 1080, 168);
        clack(audio, 0.09, 0.1, 1280, 185);
        [659, 784, 988, 1175, 1319, 1568].forEach((f, i) => {
          const offset = 0.07 + i * 0.052;
          tone(audio, f, offset, 0.24, { type: 'triangle', gain: 0.068 });
          tone(audio, f * 2, offset + 0.012, 0.2, { type: 'sine', gain: 0.03 });
        });
        [1319, 1568, 1976].forEach((f, i) =>
          tone(audio, f, 0.42 + i * 0.03, 0.46, { type: 'triangle', gain: 0.06 })
        );
        tone(audio, 988, 0.42, 0.5, { type: 'sine', gain: 0.045 });
        [1976, 2349, 2637, 3136, 2349, 2794].forEach((f, i) => {
          tone(audio, f, 0.5 + i * 0.055, 0.14, { type: 'sine', gain: 0.026 });
        });
        noiseBurst(audio, 0.08, 0.55, 6500, 0.75, 0.034);
        tone(audio, 98, 0.03, 0.22, { type: 'sine', gain: 0.07, slideTo: 62 });
        break;
      }
      case 'move':
        tone(audio, 520, 0, 0.07, { type: 'sine', gain: 0.035, slideTo: 660 });
        break;
      case 'turn':
        // Clear, strong hand-over cue: a low knock and a bright two-note call.
        clack(audio, 0, 0.15, 760, 120);
        noiseBurst(audio, 0.01, 0.24, 1700, 0.8, 0.035);
        tone(audio, 392, 0.02, 0.17, { type: 'triangle', gain: 0.08, slideTo: 440 });
        tone(audio, 587, 0.15, 0.2, { type: 'triangle', gain: 0.09 });
        tone(audio, 880, 0.15, 0.26, { type: 'sine', gain: 0.055 });
        break;
      case 'capture': {
        // A token is sent home: a big smack, a falling slide whistle, a thud and a cheeky fall fanfare.
        noiseBurst(audio, 0, 0.12, 900, 1.3, 0.13);
        tone(audio, 150, 0, 0.2, { type: 'sine', gain: 0.1, slideTo: 52 });
        tone(audio, 900, 0.03, 0.46, { type: 'triangle', gain: 0.075, slideTo: 170 });
        tone(audio, 620, 0.08, 0.52, { type: 'sawtooth', gain: 0.032, slideTo: 88 });
        noiseBurst(audio, 0.52, 0.16, 420, 1.1, 0.11);
        clack(audio, 0.52, 0.17, 230, 78);
        tone(audio, 90, 0.52, 0.26, { type: 'sine', gain: 0.09, slideTo: 46 });
        // Wah-wah-waaah on the way back to base.
        tone(audio, 392, 0.68, 0.2, { type: 'sawtooth', gain: 0.05, slideTo: 330 });
        tone(audio, 330, 0.9, 0.24, { type: 'sawtooth', gain: 0.052, slideTo: 294 });
        tone(audio, 294, 1.16, 0.5, { type: 'sawtooth', gain: 0.058, slideTo: 196 });
        tone(audio, 147, 1.16, 0.5, { type: 'triangle', gain: 0.045, slideTo: 98 });
        break;
      }
      case 'coin':
        tone(audio, 988, 0, 0.09, { type: 'triangle', gain: 0.05 });
        tone(audio, 1319, 0.07, 0.18, { type: 'triangle', gain: 0.05 });
        break;
      case 'prize':
        // Prize fanfare with a pour of coins.
        [523, 659, 784, 1047, 1319].forEach((f, i) =>
          tone(audio, f, 0.02 + i * 0.085, 0.32, { type: 'triangle', gain: 0.075 })
        );
        [1047, 1319, 1568].forEach((f, i) =>
          tone(audio, f, 0.48 + i * 0.06, 0.42, { type: 'sine', gain: 0.055 })
        );
        for (let i = 0; i < 16; i += 1) {
          const offset = 0.2 + i * 0.075 + ((i * 37) % 23) / 1000;
          const freq = 1720 + ((i * 271) % 1250);
          tone(audio, freq, offset, 0.09, { type: 'triangle', gain: 0.034 });
          tone(audio, freq * 1.5, offset + 0.028, 0.11, { type: 'sine', gain: 0.028 });
        }
        noiseBurst(audio, 0.16, 0.6, 5200, 0.8, 0.022);
        break;
      case 'deal':
        tone(audio, 392, 0, 0.1, { type: 'triangle', gain: 0.04 });
        tone(audio, 523, 0.08, 0.12, { type: 'triangle', gain: 0.04 });
        break;
      case 'win':
        [523, 659, 784, 1047].forEach((f, i) => tone(audio, f, i * 0.1, 0.28, { type: 'triangle', gain: 0.055 }));
        break;
      case 'lose':
        [392, 330, 262].forEach((f, i) => tone(audio, f, i * 0.14, 0.3, { type: 'sine', gain: 0.045 }));
        break;
    }
  } catch {
    // Sound is a small extra. Never let it break play.
  }
}
