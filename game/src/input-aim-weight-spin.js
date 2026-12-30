// makefun-curling-breakwater — keyboard and mouse: aim, weight, spin, sweep.
// Mouse height aims the line, the wheel trims weight, Q/E set the turn,
// SPACE delivers and then becomes the brush while the stone runs.
import { VIEW, clamp, pxToSheet } from './config-sheet.js';

export function attachInput(canvas, game) {
  let lastMouseX = 0, wiggle = 0;
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * VIEW.w / r.width, y: (e.clientY - r.top) * VIEW.h / r.height };
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    wiggle = Math.min(1, wiggle + Math.abs(p.x - lastMouseX) / 90); lastMouseX = p.x;
    if (game.state.phase === 'aim') {
      const sheet = pxToSheet(p.x, p.y);
      if (p.x < VIEW.panelX && p.y > 96 && p.y < 348) {
        game.state.aimAngle = clamp(Math.atan2(sheet.y, Math.max(4, sheet.x - 1.6)), -0.11, 0.11);
      }
      if (p.y >= 348 && p.x >= 42 && p.x <= 602) {           // drag on the weight meter
        game.state.weight = clamp(3.2 + (p.x - 42) / 560 * 5.2, 3.2, 8.4);
      }
    }
    game.input.mouseSweep = wiggle;
  });
  canvas.addEventListener('mousedown', (e) => {
    game.audio(); const p = toCanvas(e);
    if (p.x >= VIEW.panelX) { game.clickPanel(p.x, p.y); return; }
    if (game.state.phase === 'aim' && p.y < 348) game.deliver();
    else game.input.mouseDown = true;
  });
  window.addEventListener('mouseup', () => { game.input.mouseDown = false; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (game.state.phase === 'aim') game.state.weight = clamp(game.state.weight - Math.sign(e.deltaY) * 0.08, 3.2, 8.4);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    const s = game.state, k = e.key.toLowerCase();
    game.audio();
    if (k === ' ') { e.preventDefault(); if (s.phase === 'aim') game.deliver(); else game.input.keySweep = true; }
    if (k === 'q') s.spin = -1;
    if (k === 'e') s.spin = 1;
    if (k === 'w') s.spin = 0;
    if (k === 'arrowleft') s.aimAngle = clamp(s.aimAngle - 0.004, -0.11, 0.11);
    if (k === 'arrowright') s.aimAngle = clamp(s.aimAngle + 0.004, -0.11, 0.11);
    if (k === 'arrowup') s.weight = clamp(s.weight + 0.08, 3.2, 8.4);
    if (k === 'arrowdown') s.weight = clamp(s.weight - 0.08, 3.2, 8.4);
    if (['1', '2', '3', '4'].includes(k)) game.setCall(Number(k) - 1);
    if (k === 'r') game.restart();
    if (k === 'd') game.nextDrill();
    if (k === 'm') game.startMatch();
    if (k === 'enter' && s.phase === 'overlay') game.advanceOverlay();
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') game.input.keySweep = false; });
  setInterval(() => { wiggle *= 0.55; game.input.mouseSweep = wiggle; }, 90);
}
export function sweepPowerFromInput(input) {
  if (input.keySweep) return 1;
  if (input.mouseDown) return clamp(0.45 + input.mouseSweep, 0, 1);
  return 0;
}
