/**
 * Pure Web Audio API micro-sounds (no external audio assets).
 */

let ctx = null;

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(freq, duration, type = 'sine', gainPeak = 0.06, delay = 0, freqEnd = null) {
  const c = ensureCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind, enabled) {
  if (!enabled) return;
  switch (kind) {
    case 'click':
      playTone(520, 0.055, 'triangle', 0.035, 0, 380);
      break;
    case 'note':
      playTone(660, 0.07, 'sine', 0.03, 0, 720);
      break;
    case 'slot':
      playTone(440, 0.065, 'triangle', 0.04, 0, 510);
      break;
    case 'verify_ok':
      playTone(392, 0.19, 'sine', 0.055, 0);
      playTone(494, 0.22, 'sine', 0.05, 0.055);
      playTone(587.33, 0.28, 'sine', 0.055, 0.11);
      break;
    case 'verify_fail':
      playTone(170, 0.14, 'triangle', 0.06, 0, 125);
      playTone(145, 0.18, 'triangle', 0.05, 0.07, 108);
      break;
    case 'unlock':
      playTone(329.63, 0.24, 'sine', 0.055, 0);
      playTone(440, 0.24, 'sine', 0.055, 0.08);
      playTone(554.37, 0.26, 'sine', 0.055, 0.16);
      playTone(659.25, 0.42, 'sine', 0.06, 0.24);
      break;
    default:
      break;
  }
}
