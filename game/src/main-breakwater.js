// makefun-curling-breakwater — Breakwater Curling Club, the game itself.
// Eight ends against the Night Ferry skip on a harbour sheet whose ice speed
// and curl change with the tide. Call the shot, set the weight, read the
// curl, then sweep to bend the line home. Hammer and last stone decide ends.
import { SHEET, VIEW, TEAMS, clamp } from './config-sheet.js';
import { makeStone, releaseStone, stepStoneSlide, resolveStoneCollisions, stoneOutOfPlay, simulateShotPath } from './physics-stone-slide.js';
import { scoreEnd, nextHammerTeam, countShotStone, endSummaryLine, isGuardStone } from './house-scoring-ends.js';
import { chooseAiShot, aiSweepDecision, gradeCalledShot } from './ai-skip-strategy.js';
import { BrushTrail, drawBroom } from './sweeping-brush-trail.js';
import { drawHarbourBackdrop, drawSheetIce, drawStone, drawTrajectoryPreview } from './render-sheet-house.js';
import { drawHudScoreboard, drawSidePanel, drawBottomMeters, drawEndSummaryOverlay } from './render-hud-scoreboard.js';
import { attachInput, sweepPowerFromInput } from './input-aim-weight-spin.js';
import { newMatchState, startEnd, startDrill, callForIndex, matchWinner } from './match-state-machine.js';
import { DRILLS, drillSetup, scoreDrillStone } from './drills-draw-takeout.js';
import { tideForEnd } from './tide-ice-conditions.js';
import { ensureAudio, setStoneRumble, playStoneClack, playEndChime } from './audio-stone-ice.js';

const canvas = document.getElementById('sheet-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const trail = new BrushTrail();
let drillIndex = 0;

const game = {
  state: newMatchState(Number(params.get('seed')) || 20261230),
  input: { mouseDown: false, keySweep: false, mouseSweep: 0 },
  audio: ensureAudio,
  setCall(i) { this.state.call = callForIndex(i); this.state.message = `Called: ${this.state.call}. Now set weight and turn to match it.`; },
  clickPanel(x, y) {
    const bx = x - VIEW.panelX - 16, by = y - VIEW.sheetY - 124;
    if (bx >= 0 && by >= 0 && by < 88) this.setCall((bx > 140 ? 1 : 0) + (by > 44 ? 2 : 0));
  },
  restart() { this.state = newMatchState(20261230 + Math.floor(Math.random() * 9999)); trail.clear(); },
  startMatch() { this.restart(); },
  nextDrill() {
    drillIndex = (drillIndex + 1) % DRILLS.length;
    startDrill(this.state, DRILLS[drillIndex]); resetDrillStones(this.state); trail.clear();
  },
  deliver() { deliverStone(this.state, this.state.aimAngle, this.state.weight, this.state.spin, this.state.call); },
  advanceOverlay() { advanceAfterEnd(this.state); },
};
attachInput(canvas, game);

function resetDrillStones(state) {
  state.stones = state.drillId === 'draw' ? state.stones.filter(s => !s.out) : drillSetup(state.drillId, makeStone);
}
function snapshotStones(state) {
  return state.stones.map(s => ({ ref: s, x: s.x, y: s.y, out: s.out, team: s.team, guard: isGuardStone(s) }));
}
function deliverStone(state, aimAngle, speed, spin, call) {
  if (state.phase !== 'aim' && state.phase !== 'ai-think') return;
  const team = state.mode === 'drill' ? 0 : state.turnTeam;
  state.beforeShot = snapshotStones(state);
  const stone = makeStone(team, SHEET.hackX, 0);
  stone.call = call;
  releaseStone(stone, aimAngle, speed, spin);
  state.stones.push(stone); state.activeStone = stone;
  state.deliveries++; state.phase = 'sliding';
  if (state.mode === 'match') state.stonesLeft[team]--;
  state.phaseLabel = team === 0 ? 'STONE RUNNING — HOLD SPACE / MOUSE TO SWEEP!' : 'FERRY STONE RUNNING…';
  trail.clear();
}
function aiDeliver(state) {
  const shot = chooseAiShot(state, state.rng);
  state.message = `Ferry skip calls ${shot.call.toLowerCase()}${state.stonesLeft[1] === 0 ? ' with the hammer stone' : ''}.`;
  deliverStone(state, shot.aimAngle, shot.speed, shot.spin, shot.call);
}
function settleStone(state) {
  const stone = state.activeStone;
  setStoneRumble(0, false);
  if (stone && !stone.out && !stone.hitSomething && stone.x < SHEET.farHogX && state.mode === 'match') {
    stone.out = true; state.message = 'Hogged — the stone never crossed the far hog line and comes off.';
  }
  applyFreeGuardRule(state, stone);
  if (state.mode === 'drill') return settleDrillStone(state, stone);
  if (stone && stone.team === 0) gradePlayerStone(state, stone);
  if (state.stonesLeft[0] === 0 && state.stonesLeft[1] === 0) return finishEnd(state);
  state.turnTeam = state.turnTeam === 0 ? 1 : 0;
  state.phase = state.turnTeam === 0 ? 'aim' : 'ai-think';
  state.aiTimer = 1.15;
  state.phaseLabel = state.turnTeam === 0
    ? (state.stonesLeft[0] === 1 && state.hammerTeam === 0 ? 'HAMMER STONE — the end is yours to take' : 'YOUR STONE — call it, then deliver')
    : 'FERRY TO THROW';
}
function applyFreeGuardRule(state, stone) {
  if (!stone || state.mode !== 'match' || state.deliveries > 4 || !state.beforeShot) return;
  for (const snap of state.beforeShot) {
    if (snap.team !== stone.team && snap.guard && snap.ref.out) {
      snap.ref.x = snap.x; snap.ref.y = snap.y; snap.ref.out = false; snap.ref.vx = snap.ref.vy = 0;
      stone.out = true;
      state.message = 'Free guard zone: that guard comes back, and the shooter comes off.';
    }
  }
}
function gradePlayerStone(state, stone) {
  const grade = gradeCalledShot(stone.call, state.beforeShot, stone, state.stones);
  state.stats.thrown++; if (grade.made) state.stats.made++;
  if (stone.call === 'TAKEOUT' && grade.made) state.stats.takeouts++;
  if (stone.call === 'DRAW' && grade.made) state.stats.draws++;
  if (stone.call === 'GUARD' && grade.made) state.stats.guards++;
  state.stats.swept += stone.sweptMetres;
  state.message = `${stone.call} ${grade.made ? 'made' : 'missed'} — ${grade.label}.` +
    (stone.sweptMetres > 0.4 ? ` The brush bought ${(stone.sweptMetres * 0.42).toFixed(1)} m.` : '');
}
function settleDrillStone(state, stone) {
  const pts = scoreDrillStone(state.drillId, stone, state.stones);
  state.drillScore += pts; state.drillStonesLeft--;
  state.message = pts > 0 ? `+${pts} — ${state.drillName.toLowerCase()} weight is dialled in.` : 'No score. Read the tide, reset the weight.';
  if (state.drillStonesLeft <= 0) {
    state.phase = 'overlay';
    state.overlay = { title: `${state.drillName} ${state.drillScore}/25`, line: state.drillScore >= 18 ? 'Skip-grade weight.' : 'The tide table rewards another set.', hint: 'ENTER for the match · D for the next drill' };
    playEndChime(state.drillScore >= 15);
    return;
  }
  if (state.drillId !== 'draw') resetDrillStones(state);
  state.phase = 'aim'; state.phaseLabel = `${state.drillName} — ${state.drillStonesLeft} stones left`;
}
function finishEnd(state) {
  const result = scoreEnd(state.stones);
  state.endScores[state.end - 1] = [0, 0];
  if (!result.blank) { state.score[result.team] += result.points; state.endScores[state.end - 1][result.team] = result.points; }
  state.pendingHammer = nextHammerTeam(result, state.hammerTeam);
  state.phase = 'overlay';
  const last = state.end >= 8;
  state.overlay = {
    title: result.blank ? `END ${state.end} BLANKED` : `${TEAMS[result.team].name} +${result.points}`,
    line: `${endSummaryLine(state.end, result, TEAMS.map(t => t.name))}  Score ${state.score[0]} — ${state.score[1]}.`,
    hint: last ? 'ENTER — final result' : `ENTER — end ${state.end + 1}, ${TEAMS[state.pendingHammer].name} holds the hammer`,
  };
  playEndChime(result.team === 0);
}
function advanceAfterEnd(state) {
  if (state.mode === 'drill') { game.startMatch(); return; }
  if (state.end >= 8) {
    const winner = matchWinner(state);
    if (!state.matchDone) {
      state.matchDone = true;
      state.overlay = {
        title: winner === -1 ? 'MATCH TIED' : `${TEAMS[winner].name} WINS`,
        line: `Final ${state.score[0]} — ${state.score[1]} over 8 ends. Called shots ${state.stats.made}/${state.stats.thrown}.`,
        hint: 'ENTER — play the return match on the next tide',
      };
      return;
    }
    game.restart(); return;
  }
  startEnd(state, state.end + 1, state.pendingHammer ?? state.hammerTeam);
  state.message = `End ${state.end}: ${TEAMS[state.hammerTeam].name} has hammer and last stone.`;
}
function stepGame(state, dt) {
  state.time += dt; trail.age(dt);
  if (state.phase === 'ai-think') {
    state.aiTimer -= dt; if (state.aiTimer <= 0) aiDeliver(state);
  }
  if (state.phase !== 'sliding') return;
  const stone = state.activeStone;
  const sweep = !stone ? 0 : stone.team === 0 ? sweepPowerFromInput(game.input) : aiSweepDecision(state, stone);
  state.sweepPower = sweep;
  for (let sub = 0; sub < 3; sub++) {
    for (const s of state.stones) if (!s.out && s.moving) stepStoneSlide(s, dt / 3, state.tide, s === stone ? sweep : 0);
    resolveStoneCollisions(state.stones, (a, b, rel) => { if (rel > 0.25) playStoneClack(rel); });
    for (const s of state.stones) if (!s.out && stoneOutOfPlay(s)) { s.out = true; s.moving = false; }
  }
  if (stone && sweep > 0.05 && stone.moving) trail.add(stone.x + 0.55, stone.y, sweep);
  if (stone) setStoneRumble(Math.hypot(stone.vx, stone.vy), sweep > 0.05);
  if (!state.stones.some(s => !s.out && s.moving)) settleStone(state);
}
function render(state) {
  drawHarbourBackdrop(ctx, state.time);
  drawHudScoreboard(ctx, state);
  drawSheetIce(ctx);
  trail.draw(ctx);
  if (state.phase === 'aim') {
    const preview = simulateShotPath(SHEET.hackX, 0, state.aimAngle, state.weight, state.spin, state.tide, state.stones);
    drawTrajectoryPreview(ctx, preview.path, preview.rest, preview.hit);
    const ready = makeStone(state.mode === 'drill' ? 0 : state.turnTeam, SHEET.hackX, 0);
    drawStone(ctx, ready, false);
  }
  const shot = countShotStone(state.stones);
  for (const s of state.stones) drawStone(ctx, s, s === shot);
  if ((state.phase === 'sliding' || state.phase === 'shot') && state.activeStone) {
    drawBroom(ctx, state.activeStone, state.sweepPower || 0, state.time);
  }
  drawSidePanel(ctx, state);
  drawBottomMeters(ctx, state);
  drawEndSummaryOverlay(ctx, state);
}
// Deterministic screenshot states: the game's own render of real match moments.
function presetShot(name) {
  const s = game.state;
  const put = (team, x, y, marked) => { const st = makeStone(team, x, y); st.angle = x; st.marked = !!marked; s.stones.push(st); return st; };
  if (name === 'cover' || name === 'sweep') {
    s.end = 4; s.tide = tideForEnd(4); s.score = [4, 3]; s.endScores = [[2, 0], [0, 2], [2, 0], [0, 1]];
    s.hammerTeam = 0; s.stonesLeft = [2, 2]; s.call = 'DRAW'; s.weight = 4.5; s.spin = 1;
    put(1, SHEET.teeX - 0.35, 0.42); put(0, SHEET.teeX + 0.28, -0.3); put(0, SHEET.teeX - 0.95, -0.85);
    put(1, SHEET.teeX + 1.05, 0.75); put(0, SHEET.teeX - 3.15, 0.25); put(1, SHEET.teeX - 2.7, -0.95);
    put(1, SHEET.teeX + 1.55, -0.5);
    const running = put(0, 15.9, 0.55); running.angle = 2.1;
    s.activeStone = running; s.phase = 'shot'; s.sweepPower = 1;
    s.phaseLabel = 'SWEEPING IT HOME — brush bends the line'; s.stats = { thrown: 7, made: 5, takeouts: 2, draws: 3, guards: 1, swept: 4.3 };
    s.message = 'End 4, hammer in hand: draw curling to shot, brush holding it straight.';
    for (let i = 0; i < 26; i++) trail.add(11.5 + i * 0.19, 0.95 - i * 0.016, 0.55 + (i % 5) / 6);
    trail.points.forEach((p, i) => { p.age = (26 - i) * 0.09; });
  } else if (name === 'aim') {
    s.end = 2; s.tide = tideForEnd(2); s.score = [2, 0]; s.endScores = [[2, 0]]; s.hammerTeam = 1; s.stonesLeft = [5, 4];
    s.call = 'TAKEOUT'; s.weight = 6.4; s.spin = -1; s.aimAngle = 0.012;
    put(1, SHEET.teeX - 0.2, 0.25); put(0, SHEET.teeX + 0.75, -0.65); put(1, SHEET.teeX - 3.0, -0.35);
    put(0, SHEET.teeX - 2.55, 0.8); put(1, SHEET.teeX + 1.3, 0.55);
    s.phase = 'aim'; s.phaseLabel = 'TAKEOUT CALLED — contact marked'; s.stats = { thrown: 3, made: 2, takeouts: 1, draws: 1, guards: 1, swept: 1.9 };
    s.message = 'Ferry sits shot behind a guard. Takeout weight, in-turn, through the port.';
  } else if (name === 'score') {
    s.end = 6; s.tide = tideForEnd(6); s.score = [6, 4]; s.endScores = [[2, 0], [0, 2], [1, 0], [0, 1], [3, 0], [0, 1]];
    s.hammerTeam = 0; s.stonesLeft = [0, 0]; s.call = 'FREEZE'; s.weight = 4.8;
    put(0, SHEET.teeX - 0.18, 0.12); put(0, SHEET.teeX + 0.55, -0.42); put(0, SHEET.teeX - 0.8, -0.7);
    put(1, SHEET.teeX + 1.15, 0.6); put(1, SHEET.teeX - 2.9, 0.3); put(0, SHEET.teeX - 3.3, -0.55);
    s.phase = 'overlay';
    s.overlay = { title: 'BREAKWATER +3', line: 'End 6: three counting, hammer stolen. Score 6 — 4.', hint: 'ENTER — end 7, Night Ferry holds the hammer' };
    s.phaseLabel = 'END 6 SCORED';
    s.message = 'Three red stones count. The steal flips the hammer.'; s.stats = { thrown: 11, made: 8, takeouts: 3, draws: 4, guards: 2, swept: 6.1 };
  } else if (name === 'drill') {
    startDrill(s, DRILLS[1]); resetDrillStones(s);
    s.drillScore = 9; s.drillStonesLeft = 3; s.call = 'TAKEOUT'; s.weight = 6.5; s.spin = 1; s.aimAngle = -0.006;
    s.phase = 'aim'; s.phaseLabel = 'TAKEOUT LADDER — remove the marked stone';
    s.message = 'Drill 2 of 3: peel the marked Ferry stone and roll to shot for the bonus.';
  }
}
if (params.get('shot')) {
  presetShot(params.get('shot'));
  document.getElementById('controls-help').style.display = 'none';
  document.getElementById('breakwater-app').style.padding = '0';
  canvas.style.width = '1280px'; canvas.style.border = 'none'; canvas.style.borderRadius = '0';
}
let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  if (game.state.phase !== 'shot') stepGame(game.state, dt);
  render(game.state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
