// makefun-curling-breakwater — synthesized ice audio, no files, no network.
// Granite rumble while a stone runs, a clack on contact, brush hiss sweeping.
let ctx = null, rumbleGain = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 1.2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    rumbleGain = ctx.createGain(); rumbleGain.gain.value = 0;
    src.connect(filter).connect(rumbleGain).connect(ctx.destination); src.start();
  } catch (e) { ctx = null; }
}
export function setStoneRumble(speed, sweeping) {
  if (!ctx || !rumbleGain) return;
  rumbleGain.gain.setTargetAtTime(Math.min(0.16, speed * 0.022 + (sweeping ? 0.05 : 0)), ctx.currentTime, 0.08);
}
export function playStoneClack(strength) {
  if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = 'triangle'; osc.frequency.value = 190 + Math.min(300, strength * 90);
  gain.gain.setValueAtTime(Math.min(0.3, 0.08 + strength * 0.08), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
  osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.15);
}
export function playEndChime(good) {
  if (!ctx) return;
  [good ? 523 : 330, good ? 784 : 262].forEach((f, i) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = f;
    gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.16);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + i * 0.16); osc.stop(ctx.currentTime + i * 0.16 + 0.42);
  });
}
