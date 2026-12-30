// makefun-curling-breakwater — sweeping: brush trail, broom, and line-bend readout.
// Sweeping is the second shot: it carries the stone farther and holds it
// straighter, so the player watches the dotted line bend as they brush.
import { sheetToPx } from './config-sheet.js';

export class BrushTrail {
  constructor() { this.points = []; }
  clear() { this.points = []; }
  add(x, y, power) {
    this.points.push({ x, y, power, age: 0 });
    if (this.points.length > 420) this.points.shift();
  }
  age(dt) { for (const p of this.points) p.age += dt; this.points = this.points.filter(p => p.age < 6); }
  draw(ctx) {
    for (const p of this.points) {
      const { px, py } = sheetToPx(p.x, p.y);
      const fade = Math.max(0, 1 - p.age / 6);
      ctx.fillStyle = `rgba(120,200,215,${0.30 + 0.55 * p.power * fade})`;
      ctx.beginPath(); ctx.ellipse(px, py, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(70,140,160,${0.35 * fade})`;
      ctx.beginPath(); ctx.moveTo(px - 10, py - 3); ctx.lineTo(px + 10, py + 3); ctx.stroke();
    }
  }
}
export function drawBroom(ctx, stone, power, time) {
  if (power <= 0.02) return;
  const { px, py } = sheetToPx(stone.x, stone.y);
  const wiggle = Math.sin(time * 34) * 7;
  const bx = px + 20, by = py + wiggle;
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx + 26, by - 30); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = '#c8402a';
  ctx.beginPath(); ctx.ellipse(bx, by, 15, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = -2; i <= 2; i++) { ctx.fillRect(bx - 12 + i * 6, by + 3, 3, 6); }
  ctx.fillStyle = '#0b2530'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SWEEP!', bx + 4, by - 38);
}
export function sweepBendMetres(sweptMetres) {
  // How much extra ice the brush bought, shown live so sweeping feels earned.
  return (sweptMetres * 0.42).toFixed(1);
}
