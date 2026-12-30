// makefun-curling-breakwater — sheet geometry and match constants.
// A 24 m harbour short-sheet: hack at x=1.6, house centre (the button) at x=20.6.
export const SHEET = {
  length: 24, halfWidth: 3, hackX: 1.6, nearHogX: 5.4, farHogX: 17.8,
  teeX: 20.6, backX: 22.55, houseR: 1.83, ring8R: 1.22, ring4R: 0.61, buttonR: 0.17,
  stoneR: 0.30, centreY: 0,
};
export const VIEW = { w: 1280, h: 480, sheetX: 24, sheetY: 104, scale: 38, panelX: 952 };
export const MATCH = { ends: 8, stonesPerTeam: 8, freeGuardStones: 4 };
export const TEAMS = [
  { id: 'you', name: 'BREAKWATER', short: 'BRK', granite: '#f4f1e8', handle: '#c8402a', dark: '#8f2a1a' },
  { id: 'ai', name: 'NIGHT FERRY', short: 'FRY', granite: '#e9edf2', handle: '#1d5f8a', dark: '#123f5c' },
];
export const WEIGHT_ZONES = [
  { name: 'GUARD', speed: 4.0 }, { name: 'DRAW', speed: 4.45 }, { name: 'HACK', speed: 4.9 },
  { name: 'BOARD', speed: 5.4 }, { name: 'TAKEOUT', speed: 6.4 }, { name: 'PEEL', speed: 7.6 },
];
export const SHOT_CALLS = ['DRAW', 'GUARD', 'TAKEOUT', 'FREEZE'];
export const AI_SKIPS = [
  { name: 'Club skip', aimNoise: 0.020, weightNoise: 0.16 },
  { name: 'Provincial skip', aimNoise: 0.011, weightNoise: 0.09 },
  { name: 'Champion skip', aimNoise: 0.006, weightNoise: 0.05 },
];
export function sheetToPx(x, y) {
  return { px: VIEW.sheetX + x * VIEW.scale, py: VIEW.sheetY + (y + SHEET.halfWidth) * VIEW.scale };
}
export function pxToSheet(px, py) {
  return { x: (px - VIEW.sheetX) / VIEW.scale, y: (py - VIEW.sheetY) / VIEW.scale - SHEET.halfWidth };
}
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
