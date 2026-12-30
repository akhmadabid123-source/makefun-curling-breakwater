// makefun-curling-breakwater — the Night Ferry skip: reads the house, calls a shot.
// Draw when the house is empty or guarded, take out a counting stone it can see,
// freeze to its own shot stone, guard a lead late, peel guards when behind.
import { SHEET, clamp, dist } from './config-sheet.js';
import { countShotStone, isGuardStone, stoneInHouse } from './house-scoring-ends.js';
import { BASE_FRICTION } from './physics-stone-slide.js';
import { drawWeightForTide } from './tide-ice-conditions.js';

function gauss(rng) { return (rng() + rng() + rng() - 1.5) / 1.5; }
function aimAt(tx, ty, spin, tide) {
  // Aim off for the curl the stone will take on the way down this tide's ice.
  const travel = tx - SHEET.hackX;
  const curlDrift = spin * 0.62 * tide.curlScale * clamp(travel / 19, 0.4, 1.1);
  return Math.atan2((ty - curlDrift) - 0, travel);
}
export function chooseAiShot(state, rng) {
  const me = 1, stones = state.stones.filter(s => !s.out);
  const shot = countShotStone(stones);
  const myGuards = stones.filter(s => s.team === me && isGuardStone(s));
  const theirGuards = stones.filter(s => s.team !== me && isGuardStone(s));
  const stonesLeft = state.stonesLeft[me];
  const behind = state.score[me] < state.score[0];
  const lateEnd = state.end >= 6;
  let call = 'DRAW', tx = SHEET.teeX, ty = 0, extra = 0;
  if (shot && shot.team !== me && dist(shot.x, shot.y, SHEET.teeX, 0) < 1.1 && stonesLeft >= 1) {
    call = theirGuards.length && shot.x > SHEET.teeX - 0.4 ? 'FREEZE' : 'TAKEOUT';
    tx = shot.x; ty = shot.y; extra = call === 'TAKEOUT' ? 1.9 : 0.55;
    if (call === 'FREEZE') { tx = shot.x - 0.62; }
  } else if (shot && shot.team === me && lateEnd && !behind && myGuards.length === 0 && stonesLeft > 1) {
    call = 'GUARD'; tx = SHEET.teeX - 3.1; ty = shot.y * 0.7;
  } else if (theirGuards.length >= 2 && behind && stonesLeft > 2) {
    const g = theirGuards[0]; call = 'TAKEOUT'; tx = g.x; ty = g.y; extra = 2.1;   // peel the guard
  } else if (shot && shot.team === me && stonesLeft === 1) {
    call = 'DRAW'; tx = SHEET.teeX + 0.5; ty = shot.y > 0 ? -0.55 : 0.55;          // draw for two
  } else if (stones.filter(stoneInHouse).length === 0 && stonesLeft > 4 && state.hammerTeam === me) {
    call = 'GUARD'; tx = SHEET.teeX - 3.3; ty = rng() < 0.5 ? -0.5 : 0.5;          // set the end up
  }
  const spin = ty > 0.15 ? -1 : ty < -0.15 ? 1 : (rng() < 0.5 ? 1 : -1);
  const travel = Math.hypot(tx - SHEET.hackX, ty) + extra;
  const speed = Math.sqrt(2 * BASE_FRICTION * state.tide.frictionScale * travel) + (call === 'TAKEOUT' ? 0.9 : 0);
  const skip = state.aiSkip;
  return {
    call, spin,
    aimAngle: aimAt(tx, ty, spin, state.tide) + gauss(rng) * skip.aimNoise,
    speed: speed + gauss(rng) * skip.weightNoise,
    target: { x: tx, y: ty },
    sweepPlan: call === 'DRAW' || call === 'FREEZE' ? 'hold' : 'none',
  };
}
export function aiSweepDecision(state, stone) {
  // The Ferry sweepers judge the line: sweep a draw that is dying short.
  const speed = Math.hypot(stone.vx, stone.vy);
  const willReach = stone.x + (speed * speed) / (2 * BASE_FRICTION * state.tide.frictionScale);
  return willReach < SHEET.teeX - 0.4 && speed > 0.6 ? 0.9 : 0;
}
export function gradeCalledShot(call, before, afterStone, stones) {
  if (!afterStone || afterStone.out) return { made: false, label: 'missed' };
  const d = dist(afterStone.x, afterStone.y, SHEET.teeX, 0);
  if (call === 'DRAW') return d < 1.0 ? { made: true, label: 'drawn to the four-foot' } : { made: d < 1.83, label: 'in the house' };
  if (call === 'GUARD') return isGuardStone(afterStone) ? { made: true, label: 'guard set' } : { made: false, label: 'no guard' };
  if (call === 'TAKEOUT') return afterStone.hitSomething ? { made: true, label: 'stone removed' } : { made: false, label: 'whiffed' };
  if (call === 'FREEZE') return d < 1.4 ? { made: true, label: 'frozen on' } : { made: false, label: 'not frozen' };
  return { made: false, label: '' };
}
export { drawWeightForTide };
