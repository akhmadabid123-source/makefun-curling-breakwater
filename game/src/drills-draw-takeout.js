// makefun-curling-breakwater — practice drills beside the match.
// Three measured drills: draw weight, the takeout ladder, guard-and-freeze.
// Each is scored out of 25 so a player can feel their weight improve.
import { SHEET } from './config-sheet.js';

export const DRILLS = [
  { id: 'draw', name: 'DRAW WEIGHT', stones: 5, blurb: 'Five draws. Button = 5, four-foot = 3, house = 1.' },
  { id: 'takeout', name: 'TAKEOUT LADDER', stones: 5, blurb: 'Remove the marked stone. Roll to shot = bonus.' },
  { id: 'freeze', name: 'GUARD & FREEZE', stones: 5, blurb: 'Guard, then freeze to it. Touching = 5.' },
];
export function drillSetup(drillId, makeStone) {
  const stones = [];
  if (drillId === 'takeout') {
    const target = makeStone(1, SHEET.teeX - 0.25, 0.3); target.marked = true; stones.push(target);
    stones.push(makeStone(1, SHEET.teeX + 0.9, -0.8));
  }
  if (drillId === 'freeze') {
    const guard = makeStone(0, SHEET.teeX - 3.0, 0.1); guard.marked = true; stones.push(guard);
    stones.push(makeStone(1, SHEET.teeX + 0.2, -0.2));
  }
  return stones;
}
export function scoreDrillStone(drillId, stone, stones) {
  if (!stone || stone.out) return 0;
  const d = Math.hypot(stone.x - SHEET.teeX, stone.y);
  if (drillId === 'draw') return d < 0.35 ? 5 : d < 0.61 ? 3 : d < 1.83 ? 1 : 0;
  if (drillId === 'takeout') {
    const marked = stones.find(s => s.marked);
    const removed = !marked || marked.out;
    return (removed ? 4 : 0) + (removed && d < 1.2 ? 1 : 0);
  }
  if (drillId === 'freeze') {
    const guard = stones.find(s => s.marked);
    if (!guard) return 0;
    const gap = Math.hypot(stone.x - guard.x, stone.y - guard.y);
    return gap < 0.75 ? 5 : gap < 1.2 ? 3 : gap < 1.8 ? 1 : 0;
  }
  return 0;
}
