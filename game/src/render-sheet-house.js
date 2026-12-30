// makefun-curling-breakwater — the sheet from above: harbour quay, ice, house, stones.
// The venue is a working breakwater: moored hulls and rope lights frame the ice,
// but the rings, lines and granite stay readable at a glance.
import { SHEET, VIEW, TEAMS, sheetToPx } from './config-sheet.js';

export function drawHarbourBackdrop(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#0e3444'); g.addColorStop(1, '#08222e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#123f52';                                   // harbour water below the quay
  ctx.fillRect(0, VIEW.sheetY + 6 * VIEW.scale + 6, VIEW.panelX - 8, 8);
  for (let i = 0; i < 26; i++) {                               // water glints
    const x = (i * 173 + Math.sin(time * 0.7 + i) * 6) % (VIEW.panelX - 20);
    ctx.fillStyle = 'rgba(140,210,225,0.35)'; ctx.fillRect(14 + x, VIEW.sheetY + 6 * VIEW.scale + 8, 16, 2);
  }
  for (let i = 0; i < 18; i++) {                               // rope lights along the quay
    const x = 30 + i * 52, y = VIEW.sheetY - 8 + Math.sin(i * 1.7) * 2;
    ctx.fillStyle = i % 2 ? '#ffd98a' : '#ffb26b';
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  drawMooredHull(ctx, 120, 66, '#7a3b2a'); drawMooredHull(ctx, 760, 62, '#27586e');
}
function drawMooredHull(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x - 52, y); ctx.lineTo(x + 52, y); ctx.lineTo(x + 34, y + 13); ctx.lineTo(x - 34, y + 13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(230,240,245,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 26); ctx.stroke();
  ctx.fillStyle = 'rgba(240,246,248,0.9)';
  ctx.beginPath(); ctx.moveTo(x + 2, y - 25); ctx.lineTo(x + 2, y - 2); ctx.lineTo(x + 24, y - 2); ctx.closePath(); ctx.fill();
}
export function drawSheetIce(ctx) {
  const x0 = VIEW.sheetX, y0 = VIEW.sheetY, w = SHEET.length * VIEW.scale, h = 6 * VIEW.scale;
  const ice = ctx.createLinearGradient(x0, y0, x0 + w, y0);
  ice.addColorStop(0, '#eef7f9'); ice.addColorStop(0.55, '#dceef4'); ice.addColorStop(1, '#e8f4f8');
  ctx.fillStyle = ice; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(90,150,170,0.25)'; ctx.lineWidth = 1;   // pebbled ice texture
  for (let i = 0; i < 90; i++) {
    const px = x0 + ((i * 97) % w), py = y0 + ((i * 61) % h);
    ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#2a6b84'; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, w, h);
  const line = (sx, colour, width) => {
    const { px } = sheetToPx(sx, 0);
    ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(px, y0); ctx.lineTo(px, y0 + h); ctx.stroke();
  };
  line(SHEET.nearHogX, '#c8402a', 4); line(SHEET.farHogX, '#c8402a', 4);   // hog lines
  line(SHEET.backX, '#2a6b84', 3); line(SHEET.teeX, 'rgba(42,107,132,0.55)', 2);
  const c = sheetToPx(SHEET.hackX, 0);                                     // the hack
  ctx.fillStyle = '#33424a'; ctx.fillRect(c.px - 14, c.py - 16, 8, 32);
  ctx.fillStyle = '#5a6d76'; ctx.fillRect(c.px - 14, c.py - 16, 8, 6); ctx.fillRect(c.px - 14, c.py + 10, 8, 6);
  ctx.fillStyle = '#2a6b84'; ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOG', sheetToPx(SHEET.farHogX, 0).px, y0 + 14);
  ctx.fillText('BACK', sheetToPx(SHEET.backX, 0).px, y0 + 14);
  const midY = y0 + h / 2;
  ctx.strokeStyle = 'rgba(42,107,132,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(x0, midY); ctx.lineTo(x0 + w, midY); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(42,107,132,0.55)'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('24 m HARBOUR SHEET · HACK → HOUSE', x0 + 16, y0 + 22);
  ctx.fillText('centre line', x0 + 16, midY - 8);
  drawHouseRings(ctx);
}
export function drawHouseRings(ctx) {
  const { px, py } = sheetToPx(SHEET.teeX, 0), s = VIEW.scale;
  const ring = (r, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(px, py, r * s, 0, Math.PI * 2); ctx.fill(); };
  ring(SHEET.houseR, '#1d5f8a'); ring(SHEET.ring8R, '#f2f6f8'); ring(SHEET.ring4R, '#c8402a'); ring(SHEET.buttonR, '#f2f6f8');
  ctx.strokeStyle = 'rgba(11,37,48,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(px, py, SHEET.houseR * s, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#0b2530'; ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('BUTTON', px, py + SHEET.houseR * s + 15);
}
export function drawStone(ctx, stone, isShot) {
  if (stone.out) return;
  const { px, py } = sheetToPx(stone.x, stone.y), r = SHEET.stoneR * VIEW.scale, team = TEAMS[stone.team];
  ctx.fillStyle = 'rgba(20,50,65,0.28)';
  ctx.beginPath(); ctx.ellipse(px + 3, py + 4, r, r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(px - 4, py - 5, 2, px, py, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.65, team.granite); g.addColorStop(1, '#9fb2ba');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a6d76'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = team.handle; ctx.lineWidth = 4.6; ctx.lineCap = 'round';   // the handle, turning with spin
  const a = stone.angle || 0;
  ctx.beginPath(); ctx.moveTo(px - Math.cos(a) * r * 0.55, py - Math.sin(a) * r * 0.55);
  ctx.lineTo(px + Math.cos(a) * r * 0.55, py + Math.sin(a) * r * 0.55); ctx.stroke();
  ctx.fillStyle = team.dark; ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill();
  if (stone.marked) {
    ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 2.6; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(px, py, r + 5, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  if (isShot) {
    ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, r + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8a5a10'; ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SHOT', px, py - r - 12);
  }
}
export function drawTrajectoryPreview(ctx, path, rest, hit) {
  ctx.fillStyle = 'rgba(200,64,42,0.85)';
  path.forEach((p, i) => {
    if (i % 2) return;
    const { px, py } = sheetToPx(p.x, p.y);
    ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
  });
  const r = sheetToPx(rest.x, rest.y);
  ctx.strokeStyle = hit ? '#c8402a' : '#1d7a4c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(r.px, r.py, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = hit ? '#c8402a' : '#1d7a4c'; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(hit ? 'CONTACT' : 'RESTS HERE', r.px - 6, r.py - 20);
}
