// makefun-curling-breakwater — house scoring, hammer, and end bookkeeping.
// Only the team closest to the button scores, one point per stone inside the
// opponent's best. The team that scores gives up the hammer; a blank end keeps it.
import { SHEET, dist } from './config-sheet.js';

export function stoneDistanceToButton(stone) { return dist(stone.x, stone.y, SHEET.teeX, SHEET.centreY); }
export function stoneInHouse(stone) { return !stone.out && stoneDistanceToButton(stone) <= SHEET.houseR + SHEET.stoneR; }
export function countShotStone(stones) {
  const inHouse = stones.filter(stoneInHouse).sort((a, b) => stoneDistanceToButton(a) - stoneDistanceToButton(b));
  return inHouse.length ? inHouse[0] : null;
}
export function scoreEnd(stones) {
  const inHouse = stones.filter(stoneInHouse).sort((a, b) => stoneDistanceToButton(a) - stoneDistanceToButton(b));
  if (!inHouse.length) return { team: -1, points: 0, counting: [], blank: true };
  const winner = inHouse[0].team;
  const counting = [];
  for (const s of inHouse) { if (s.team !== winner) break; counting.push(s); }
  return { team: winner, points: counting.length, counting, blank: false };
}
export function nextHammerTeam(result, hammerTeam) {
  if (result.blank) return hammerTeam;                 // blank end: hammer stays
  return result.team === 0 ? 1 : 0;                    // scorer throws first next end
}
export function isGuardStone(stone) {
  return !stone.out && stone.x > SHEET.farHogX - 3.4 && stone.x < SHEET.teeX - SHEET.houseR && Math.abs(stone.y) < 1.5;
}
export function freeGuardViolation(before, after, deliveriesSoFar) {
  // First four stones: an opponent guard may not be removed from play.
  if (deliveriesSoFar > 4) return null;
  for (const s of before) {
    if (isGuardStone(s) && (s.out || Math.abs(s.y) > SHEET.halfWidth - 0.12 || s.x > SHEET.backX)) return s;
  }
  return null;
}
export function endSummaryLine(endNumber, result, teamNames) {
  if (result.blank) return `End ${endNumber} blanked — hammer stays put.`;
  return `End ${endNumber}: ${teamNames[result.team]} scores ${result.points}.`;
}
