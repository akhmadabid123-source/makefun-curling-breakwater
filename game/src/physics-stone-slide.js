// makefun-curling-breakwater — stone physics: slide friction, spin curl, collisions.
// Curl grows as the stone slows (the late break is the whole game), sweeping
// cuts friction and straightens the curl, so a swept stone visibly bends its line.
import { SHEET, clamp } from './config-sheet.js';

export const BASE_FRICTION = 0.52;      // m/s^2 on slack-tide ice
export const CURL_ACCEL = 0.034;        // lateral m/s^2 at full break (~0.7 m of curl on a draw)
export const RESTITUTION = 0.93;        // granite on granite

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: 0, moving: false, out: false, hitSomething: false, sweptMetres: 0 };
}
export function releaseStone(stone, aimAngle, speed, spin) {
  stone.vx = Math.cos(aimAngle) * speed;
  stone.vy = Math.sin(aimAngle) * speed;
  stone.spin = spin; stone.moving = true; stone.hitSomething = false; stone.sweptMetres = 0;
}
export function stepStoneSlide(stone, dt, tide, sweepPower) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed <= 0.001) { stone.moving = false; stone.vx = 0; stone.vy = 0; return; }
  const ux = stone.vx / speed, uy = stone.vy / speed;
  const sweepCut = 1 - 0.45 * sweepPower;                    // sweeping polishes the path
  const friction = BASE_FRICTION * tide.frictionScale * sweepCut;
  const lateBreak = clamp(1.55 - speed / 4.2, 0.25, 1.5);    // curl bites late
  const curl = stone.spin * CURL_ACCEL * tide.curlScale * lateBreak * (1 - 0.68 * sweepPower);
  stone.vx += (-ux * friction - uy * curl) * dt;             // curl acts across the line
  stone.vy += (-uy * friction + ux * curl) * dt;
  const newSpeed = Math.hypot(stone.vx, stone.vy);
  if (newSpeed < friction * dt * 1.4) { stone.vx = 0; stone.vy = 0; stone.moving = false; }
  stone.x += stone.vx * dt; stone.y += stone.vy * dt;
  stone.angle += stone.spin * dt * 1.7;
  if (sweepPower > 0) stone.sweptMetres += newSpeed * dt * sweepPower;
}
export function resolveStoneCollisions(stones, onHit) {
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
    if (a.out || b.out) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = SHEET.stoneR * 2;
    if (d === 0 || d >= min) continue;
    const nx = dx / d, ny = dy / d, push = (min - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;     // closing speed along the normal
    if (rel <= 0) continue;
    const impulse = rel * (1 + RESTITUTION) / 2;              // equal masses share the blow
    a.vx -= impulse * nx; a.vy -= impulse * ny;
    b.vx += impulse * nx; b.vy += impulse * ny;
    a.moving = b.moving = true; a.hitSomething = b.hitSomething = true;
    if (onHit) onHit(a, b, rel);
  }
}
export function stoneOutOfPlay(stone) {
  if (stone.x > SHEET.backX + SHEET.stoneR) return 'through the house';
  if (Math.abs(stone.y) > SHEET.halfWidth - 0.12) return 'off the side';
  if (stone.x < 0.2) return 'back at the hack';
  return null;
}
export function simulateShotPath(x, y, aimAngle, speed, spin, tide, stones) {
  // The dotted preview line: the same integrator the real stone will use.
  const ghost = makeStone(-1, x, y); releaseStone(ghost, aimAngle, speed, spin);
  const path = [{ x, y }]; let hit = null;
  for (let t = 0; t < 900 && ghost.moving; t++) {
    stepStoneSlide(ghost, 1 / 60, tide, 0);
    if (t % 6 === 0) path.push({ x: ghost.x, y: ghost.y });
    for (const s of stones) {
      if (!s.out && Math.hypot(s.x - ghost.x, s.y - ghost.y) < SHEET.stoneR * 2) { hit = s; break; }
    }
    if (hit || stoneOutOfPlay(ghost)) break;
  }
  path.push({ x: ghost.x, y: ghost.y });
  return { path, rest: { x: ghost.x, y: ghost.y }, hit };
}
