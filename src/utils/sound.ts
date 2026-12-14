let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainVal = 0.12) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + delay + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.02);
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.12, 'triangle', 0, 0.14); // C5
  playTone(659.25, 0.18, 'triangle', 0.08, 0.14); // E5
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone(220, 0.16, 'sawtooth', 0, 0.08);
  playTone(185, 0.22, 'sawtooth', 0.1, 0.08);
}

export function playCelebrationSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.12, 'triangle', 0, 0.12);
  playTone(659.25, 0.12, 'triangle', 0.09, 0.12);
  playTone(783.99, 0.14, 'triangle', 0.18, 0.12);
  playTone(1046.5, 0.3, 'triangle', 0.27, 0.14);
}

export function playFlipSound(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0.06, 'sine', 0, 0.06);
}
