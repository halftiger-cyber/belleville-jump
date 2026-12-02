// Tiny synthesized sound effects (no audio files needed).
let ctx = null;

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(from, to, dur, { type = 'square', vol = 0.12, delay = 0 } = {}) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function melody(notes, step, opts) {
  notes.forEach((f, i) => tone(f, f, step * 1.4, { ...opts, delay: i * step }));
}

export const sfx = {
  jump: () => tone(280, 640, 0.16, { vol: 0.08 }),
  doubleJump: () => tone(520, 1100, 0.14, { type: 'triangle', vol: 0.14 }),
  coin: () => { tone(988, 988, 0.07, { vol: 0.07 }); tone(1319, 1319, 0.25, { vol: 0.07, delay: 0.07 }); },
  stomp: () => tone(420, 90, 0.14, { type: 'triangle', vol: 0.3 }),
  bump: () => tone(160, 80, 0.09, { type: 'triangle', vol: 0.3 }),
  die: () => melody([494, 440, 392, 330, 262], 0.12, { type: 'square', vol: 0.08 }),
  win: () => melody([523, 659, 784, 1047, 784, 1047], 0.11, { vol: 0.08 }),
  oneUp: () => melody([659, 784, 1319, 1047, 1175, 1568], 0.08, { vol: 0.07 }),
};
