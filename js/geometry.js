'use strict';
/* ====================== أدوات هندسية ====================== */
function opGeom(o) {                          // موضع فتحة على جدارها
  const w = S.walls.find(x => x.id === o.wall); if (!w) return null;
  const L = wlen(w), ux = (w.x2 - w.x1) / L, uy = (w.y2 - w.y1) / L;
  const p = d => [w.x1 + ux * d, w.y1 + uy * d];
  return { w, L, ux, uy, A: p(o.pos - o.w / 2), B: p(o.pos + o.w / 2) };
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function hit(sx, sy) {                         // ما الذي تحت المؤشر؟ (فتحة > جدار > غرفة)
  const [x, y] = S2W(sx, sy), tol = 10 / view.s;
  for (const o of S.openings) {
    const g = opGeom(o); if (!g) continue;
    const a = (x - g.w.x1) * g.ux + (y - g.w.y1) * g.uy;
    const perp = Math.abs(-(x - g.w.x1) * g.uy + (y - g.w.y1) * g.ux);
    if (Math.abs(a - o.pos) <= o.w / 2 && perp <= tol + T / 2) return { kind: 'open', o };
  }
  for (let i = S.items.length - 1; i >= 0; i--) {
    const it = S.items[i], d = ITEMS[it.type]; if (!d) continue;
    const sw = (it.rot | 0) % 2, hw = (sw ? d.h : d.w) / 2, hh = (sw ? d.w : d.h) / 2;
    if (Math.abs(x - it.x) <= hw && Math.abs(y - it.y) <= hh) return { kind: 'item', it };
  }
  for (const w of S.walls) if (segDist(x, y, w.x1, w.y1, w.x2, w.y2) <= tol) return { kind: 'wall', w };
  for (let i = S.rooms.length - 1; i >= 0; i--) {
    const r = S.rooms[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { kind: 'room', r };
  }
  return null;
}
function endpoints() {
  const pts = [];
  S.walls.forEach(w => { pts.push([w.x1, w.y1], [w.x2, w.y2]); });
  return pts;
}
function nearPt(x, y, px) {                     // أقرب طرف جدار ضمن px بكسل
  let best = null, bd = px / view.s;
  for (const p of endpoints()) { const d = Math.hypot(p[0] - x, p[1] - y); if (d <= bd) { bd = d; best = p; } }
  return best;
}
function snapStart(w) {                         // نقطة البداية
  const e = nearPt(w[0], w[1], 10); if (e) return e.slice();
  return snapOn ? [snap(w[0]), snap(w[1])] : w.slice();
}
function wallEnd(a, w) {                        // نقطة النهاية مع قفل 90° عند تفعيل المغناطيس
  let b = w.slice();
  if (snapOn) {
    const dx = w[0] - a[0], dy = w[1] - a[1];
    b = Math.abs(dx) >= Math.abs(dy) ? [a[0] + snap(dx), a[1]] : [a[0], a[1] + snap(dy)];
  }
  const e = nearPt(b[0], b[1], 8);
  if (e && (!snapOn || Math.abs(e[0] - a[0]) < 1e-6 || Math.abs(e[1] - a[1]) < 1e-6)) b = e.slice();
  return b;
}
function gridPt(w) {                            // زاوية غرفة
  const e = nearPt(w[0], w[1], 8); if (e) return e.slice();
  return snapOn ? [snap(w[0]), snap(w[1])] : w.slice();
}
function addWall(x1, y1, x2, y2) {
  const eq = (a, b) => Math.abs(a - b) < 1e-6;
  if (S.walls.some(w => (eq(w.x1, x1) && eq(w.y1, y1) && eq(w.x2, x2) && eq(w.y2, y2)) ||
                        (eq(w.x1, x2) && eq(w.y1, y2) && eq(w.x2, x1) && eq(w.y2, y1)))) return;
  S.walls.push({ id: S.nid++, x1, y1, x2, y2 });
}

