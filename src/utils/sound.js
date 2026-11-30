let audioCtx = null;
let soundEnabled = true;

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
}

function getCtx() {
  if (!soundEnabled || typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, duration = 0.08, type = "triangle", gainVal = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playButtonClick() {
  tone(520, 0.05, "triangle", 0.05);
}

export function playLockToggle(locked) {
  tone(locked ? 680 : 420, 0.06, "square", 0.04);
}

export function playDiceRoll() {
  tone(220, 0.04, "triangle", 0.06, 0);
  tone(310, 0.04, "triangle", 0.05, 0.045);
  tone(270, 0.05, "triangle", 0.06, 0.09);
}

export function playChipHit(step = 0) {
  tone(460 + Math.min(step, 10) * 45, 0.09, "sine", 0.07);
}

export function playMultHit(step = 0) {
  tone(330 + Math.min(step, 10) * 55, 0.11, "triangle", 0.08);
}

export function playXMultHit() {
  tone(523.25, 0.12, "sawtooth", 0.05, 0);
  tone(659.25, 0.14, "triangle", 0.06, 0.05);
  tone(783.99, 0.18, "sine", 0.07, 0.1);
}

export function playCash() {
  tone(987.77, 0.08, "sine", 0.07, 0);
  tone(1318.51, 0.16, "sine", 0.07, 0.07);
}

export function playBlindWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => tone(n, 0.16, "triangle", 0.08, i * 0.09));
}

export function playGameOver() {
  const notes = [392.0, 349.23, 311.13, 261.63];
  notes.forEach((n, i) => tone(n, 0.22, "sawtooth", 0.05, i * 0.14));
}
