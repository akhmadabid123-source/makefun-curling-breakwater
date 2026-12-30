// makefun-curling-breakwater — the tide table: ice speed and curl change every end.
// Ebb ice runs quicker and curls more; flood ice is heavy and holds its line.
// The skip who reads the tide gauge calls the right weight; the one who does not, does not.
const TIDE_TABLE = [
  { level: -1, label: 'EBB', note: 'ice quickening' },
  { level: -2, label: 'LOW EBB', note: 'slick, big curl' },
  { level: -1, label: 'EBB', note: 'ice quickening' },
  { level: 0, label: 'SLACK', note: 'true ice' },
  { level: 1, label: 'FLOOD', note: 'ice heavying' },
  { level: 2, label: 'HIGH FLOOD', note: 'heavy, holds line' },
  { level: 1, label: 'FLOOD', note: 'ice heavying' },
  { level: 0, label: 'SLACK', note: 'true ice' },
];
export function tideForEnd(endNumber) {
  const t = TIDE_TABLE[(endNumber - 1) % TIDE_TABLE.length];
  return {
    ...t,
    frictionScale: 1 + t.level * 0.05,   // flood = more friction, ebb = less
    curlScale: 1 - t.level * 0.13,       // ebb curls up to 26% more
    speedPct: Math.round(-t.level * 5),  // headline number for the gauge
    curlPct: Math.round(-t.level * 13),
  };
}
export function tideGaugeText(tide) {
  const speed = tide.speedPct === 0 ? 'true weight' : `${tide.speedPct > 0 ? '+' : ''}${tide.speedPct}% run`;
  const curl = tide.curlPct === 0 ? 'true curl' : `${tide.curlPct > 0 ? '+' : ''}${tide.curlPct}% curl`;
  return `${tide.label} · ${speed} · ${curl}`;
}
export function drawWeightForTide(tide, baseFriction, travel) {
  // v = sqrt(2 a d): the exact release speed that stops `travel` metres out on this ice.
  return Math.sqrt(2 * baseFriction * tide.frictionScale * travel);
}
