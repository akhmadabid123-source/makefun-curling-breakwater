// makefun-curling-breakwater — scoreboard in the sport's own spirit.
// End-by-end board with hammer marks, stones in hand, tide gauge, shot call,
// weight zones and the live message line: everything a skip reads at a glance.
import { VIEW, TEAMS, WEIGHT_ZONES, SHOT_CALLS, clamp } from './config-sheet.js';
import { tideGaugeText } from './tide-ice-conditions.js';
import { sweepBendMetres } from './sweeping-brush-trail.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = '#0f3a4c'; ctx.strokeStyle = '#2a6b84'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.stroke();
}
export function drawHudScoreboard(ctx, state) {
  ctx.fillStyle = '#0b2530'; ctx.fillRect(0, 0, VIEW.w, 96);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a';
  ctx.font = '900 27px Georgia, serif'; ctx.fillText('BREAKWATER', 22, 34);
  ctx.fillStyle = '#bfe0ea'; ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('CURLING CLUB · read the tide, sweep the line', 22, 55);
  ctx.fillStyle = '#e8f4f8'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(state.mode === 'drill' ? `DRILL · ${state.drillName}` : `END ${state.end} OF 8`, 22, 80);
  drawEndByEndBoard(ctx, state, 330, 10);
  drawTeamScore(ctx, state, 0, 806, 10); drawTeamScore(ctx, state, 1, 946, 10);
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 20px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(state.mode === 'drill' ? `${state.drillScore}/25` : `${state.score[0]} — ${state.score[1]}`, 1118, 88);
}
function drawEndByEndBoard(ctx, state, x, y) {
  panel(ctx, x, y, 452, 76);
  ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (let e = 1; e <= 8; e++) {
    const cx = x + 58 + (e - 1) * 46;
    ctx.fillStyle = e === state.end ? '#ffd98a' : '#8fb8c8'; ctx.fillText(String(e), cx, y + 18);
    for (let t = 0; t < 2; t++) {
      const v = state.endScores[e - 1] && state.endScores[e - 1][t];
      ctx.fillStyle = v ? '#ffffff' : '#5f8698';
      ctx.fillText(v ? String(v) : '·', cx, y + 40 + t * 20);
    }
  }
  ctx.textAlign = 'left'; ctx.fillStyle = TEAMS[0].handle; ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText(TEAMS[0].short, x + 8, y + 40);
  ctx.fillStyle = '#7db8d8'; ctx.fillText(TEAMS[1].short, x + 8, y + 60);
}
function drawTeamScore(ctx, state, team, x, y) {
  panel(ctx, x, y, 128, 76);
  ctx.fillStyle = TEAMS[team].handle; ctx.fillRect(x + 10, y + 10, 16, 16);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(TEAMS[team].short, x + 32, y + 23);
  ctx.font = '900 30px system-ui, sans-serif'; ctx.fillText(String(state.score[team]), x + 12, y + 62);
  if (state.hammerTeam === team && state.mode === 'match') {
    ctx.fillStyle = '#ffd98a'; ctx.font = '900 13px system-ui, sans-serif';
    ctx.fillText('🔨 HAMMER', x + 52, y + 44);
    ctx.font = '700 11px system-ui, sans-serif'; ctx.fillText('last stone', x + 52, y + 60);
  }
  for (let i = 0; i < 8; i++) {                                   // stones still in hand
    ctx.fillStyle = i < state.stonesLeft[team] ? TEAMS[team].handle : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(x + 58 + (i % 4) * 16, y + 16 + Math.floor(i / 4) * 0, 0.1, 0, 7); ctx.fill();
  }
}
export function drawSidePanel(ctx, state) {
  const x = VIEW.panelX, y = VIEW.sheetY;
  panel(ctx, x, y, 304, 368);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('TIDE GAUGE', x + 16, y + 28);
  ctx.fillStyle = '#e8f4f8'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(tideGaugeText(state.tide), x + 16, y + 52);
  for (let i = -2; i <= 2; i++) {                                  // gauge posts
    const gx = x + 34 + (i + 2) * 58, on = i === state.tide.level;
    ctx.fillStyle = on ? '#ffd98a' : '#2a6b84'; ctx.fillRect(gx, y + 66, 34, 12);
    ctx.fillStyle = on ? '#0b2530' : '#bfe0ea'; ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(i === 0 ? 'SLK' : (i > 0 ? '+' : '') + i, gx + 17, y + 76);
  }
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('CALL THE SHOT  [1-4]', x + 16, y + 112);
  SHOT_CALLS.forEach((call, i) => {
    const bx = x + 16 + (i % 2) * 140, by = y + 124 + Math.floor(i / 2) * 44;
    ctx.fillStyle = state.call === call ? '#c8402a' : '#17495f';
    ctx.strokeStyle = '#7db8d8'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(bx, by, 130, 36, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} ${call}`, bx + 65, by + 23);
  });
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('SKIP’S LEDGER', x + 16, y + 238);
  ctx.fillStyle = '#e8f4f8'; ctx.font = '700 14px system-ui, sans-serif';
  const pct = state.stats.thrown ? Math.round(100 * state.stats.made / state.stats.thrown) : 0;
  ctx.fillText(`Called shots made: ${state.stats.made}/${state.stats.thrown} (${pct}%)`, x + 16, y + 262);
  ctx.fillText(`Takeouts ${state.stats.takeouts} · Draws ${state.stats.draws} · Guards ${state.stats.guards}`, x + 16, y + 284);
  ctx.fillText(`Brush bought +${sweepBendMetres(state.stats.swept)} m of ice`, x + 16, y + 306);
  ctx.fillStyle = '#8fb8c8'; ctx.font = '700 12.5px system-ui, sans-serif';
  wrapText(ctx, state.message, x + 16, y + 328, 272, 15);
}
function wrapText(ctx, text, x, y, maxW, lh) {
  const words = String(text).split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}
export function drawBottomMeters(ctx, state) {
  const y = 348; panel(ctx, 24, y, 912, 124);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText('WEIGHT — the speed you set is the shot you play', 42, y + 26);
  const mx = 42, mw = 560, lo = 3.2, hi = 8.4;
  WEIGHT_ZONES.forEach((z, i) => {
    const zx = mx + (z.speed - lo) / (hi - lo) * mw;
    ctx.fillStyle = ['#2a6b84', '#1d7a4c', '#7a9a2a', '#c8a13a', '#c8402a', '#8f2a1a'][i];
    ctx.fillRect(zx - 31, y + 38, 62, 22);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(z.name, zx, y + 53);
  });
  const nx = mx + clamp((state.weight - lo) / (hi - lo), 0, 1) * mw;   // needle
  ctx.fillStyle = '#ffffff'; ctx.beginPath();
  ctx.moveTo(nx, y + 64); ctx.lineTo(nx - 8, y + 80); ctx.lineTo(nx + 8, y + 80); ctx.closePath(); ctx.fill();
  ctx.font = '900 16px system-ui, sans-serif'; ctx.fillText(`${state.weight.toFixed(2)} m/s`, nx, y + 100);
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8f4f8'; ctx.font = '800 15px system-ui, sans-serif';
  const spinLabel = state.spin > 0 ? 'OUT-TURN ↻ curls right' : state.spin < 0 ? 'IN-TURN ↺ curls left' : 'NO TURN — straight';
  ctx.fillText(`SPIN [Q/E]: ${spinLabel}`, 640, y + 52);
  ctx.fillText(`AIM: ${(state.aimAngle * 180 / Math.PI).toFixed(1)}°  (mouse / ← →)`, 640, y + 76);
  ctx.fillStyle = state.phase === 'aim' ? '#7dd87d' : '#ffd98a'; ctx.font = '900 14.5px system-ui, sans-serif';
  wrapText(ctx, state.phaseLabel, 640, y + 92, 282, 17);
  ctx.fillStyle = '#8fb8c8'; ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('SPACE deliver · hold SPACE/mouse + wiggle to sweep · D drills · M match · R restart', 42, y + 116);
}
export function drawEndSummaryOverlay(ctx, state) {
  if (!state.overlay) return;
  ctx.fillStyle = 'rgba(8,34,46,0.72)'; ctx.fillRect(0, 96, VIEW.panelX - 8, 252);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 34px Georgia, serif';
  ctx.fillText(state.overlay.title, 470, 190);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(state.overlay.line, 470, 226);
  ctx.fillStyle = '#bfe0ea'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(state.overlay.hint, 470, 256);
}
