// makefun-curling-breakwater — match state: ends, hammer, turns, drills.
// One state object the renderers read; every transition is a named function
// so the source outline reads like the rulebook it implements.
import { MATCH, AI_SKIPS, SHOT_CALLS, seededRandom } from './config-sheet.js';
import { tideForEnd } from './tide-ice-conditions.js';

export function newMatchState(seed) {
  const state = {
    mode: 'match', phase: 'aim', phaseLabel: 'YOUR STONE — call it, then deliver',
    end: 1, score: [0, 0], endScores: [], hammerTeam: 0, turnTeam: 1,
    stones: [], stonesLeft: [MATCH.stonesPerTeam, MATCH.stonesPerTeam], deliveries: 0,
    aimAngle: 0, weight: 4.45, spin: 1, call: 'DRAW',
    tide: tideForEnd(1), aiSkip: AI_SKIPS[1], overlay: null, activeStone: null,
    message: 'End 1: you hold the hammer, so the Ferry throws first. Read the tide gauge.',
    stats: { thrown: 0, made: 0, takeouts: 0, draws: 0, guards: 0, swept: 0 },
    drillId: 'draw', drillName: 'DRAW WEIGHT', drillScore: 0, drillStonesLeft: 5,
    rng: seededRandom(seed || 20261230), time: 0, aiTimer: 0, settleTimer: 0,
  };
  startEnd(state, 1, 0);
  return state;
}
export function startEnd(state, endNumber, hammerTeam) {
  state.end = endNumber; state.hammerTeam = hammerTeam;
  state.tide = tideForEnd(endNumber);
  state.stones = []; state.deliveries = 0; state.activeStone = null; state.overlay = null;
  state.stonesLeft = [MATCH.stonesPerTeam, MATCH.stonesPerTeam];
  state.turnTeam = hammerTeam === 0 ? 1 : 0;               // hammer throws last
  state.phase = state.turnTeam === 0 ? 'aim' : 'ai-think';
  state.aiTimer = 1.1;
  state.phaseLabel = state.turnTeam === 0 ? 'YOUR STONE — hammer in hand' : 'FERRY TO THROW FIRST';
}
export function startDrill(state, drill) {
  state.mode = 'drill'; state.drillId = drill.id; state.drillName = drill.name;
  state.drillScore = 0; state.drillStonesLeft = drill.stones; state.stones = [];
  state.turnTeam = 0; state.phase = 'aim'; state.overlay = null; state.activeStone = null;
  state.phaseLabel = `${drill.name} — ${drill.stones} stones`;
  state.message = drill.blurb;
}
export function callForIndex(i) { return SHOT_CALLS[i]; }
export function matchWinner(state) {
  if (state.score[0] === state.score[1]) return -1;
  return state.score[0] > state.score[1] ? 0 : 1;
}
