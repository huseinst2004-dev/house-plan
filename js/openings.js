'use strict';
/* ====================== وضع باب / شباك ====================== */
function placeOpening(type, wx, wy) {
  let best = null, bd = 1e9;
  for (const w of S.walls) {
    const L = wlen(w); if (L < 0.5) continue;
    const ux = (w.x2 - w.x1) / L, uy = (w.y2 - w.y1) / L;
    const a = (wx - w.x1) * ux + (wy - w.y1) * uy, t = clamp(a, 0, L);
    const d = Math.hypot(wx - (w.x1 + ux * t), wy - (w.y1 + uy * t));
    if (d < bd) { bd = d; best = { w, L, a }; }
  }
  if (!best || bd > 16 / view.s) return { err: 'اضغط على جدار' };
  const wd = Math.min(type === 'door' ? 0.9 : 1.2, best.L - 0.2);
  if (wd < 0.4) return { err: 'الجدار قصير جداً' };
  const pos = Math.round(clamp(best.a, wd / 2 + 0.1, best.L - wd / 2 - 0.1) * 20) / 20;
  const o = { id: 0, type, wall: best.w.id, pos, w: wd, st: 0 };
  if (S.openings.some(q => q.wall === o.wall && Math.abs(q.pos - o.pos) < (q.w + o.w) / 2)) return { err: 'المكان مشغول' };
  return { o };
}
function fixOpenings() {                        // بعد تعديل طول جدار
  S.openings = S.openings.filter(o => {
    const w = S.walls.find(x => x.id === o.wall); if (!w) return false;
    const L = wlen(w); if (L < o.w + 0.2) return false;
    o.pos = clamp(o.pos, o.w / 2 + 0.1, L - o.w / 2 - 0.1); return true;
  });
}

