'use strict';
/* ====================== تعديل طول جدار ====================== */
// تحريك نقطة مع الجدران المتصلة بها؛ الجدران المتعامدة مع الحركة تنزلق كاملة لتبقى الزوايا 90°
function moveChain(x0, y0, dx, dy) {
  const eps = 1e-6, moved = [], q = [[x0, y0]];
  const same = (ax, ay, bx, by) => Math.abs(ax - bx) < eps && Math.abs(ay - by) < eps;
  while (q.length) {
    const [px, py] = q.pop();
    if (moved.some(m => same(m[0], m[1], px, py))) continue;
    moved.push([px, py]);
    S.walls.forEach(w => {
      const a = same(w.x1, w.y1, px, py), b = same(w.x2, w.y2, px, py);
      if (!a && !b) return;
      const h = Math.abs(w.y1 - w.y2) < eps, v = Math.abs(w.x1 - w.x2) < eps;
      if ((h && Math.abs(dy) > eps && Math.abs(dx) < eps) || (v && Math.abs(dx) > eps && Math.abs(dy) < eps))
        q.push(a ? [w.x2, w.y2] : [w.x1, w.y1]);
    });
  }
  const isM = (x, y) => moved.some(m => same(m[0], m[1], x, y));
  S.walls.forEach(w => {
    const a = isM(w.x1, w.y1), b = isM(w.x2, w.y2);
    if (a) { w.x1 += dx; w.y1 += dy; }
    if (b) { w.x2 += dx; w.y2 += dy; }
  });
  S.rooms.forEach(r => {                        // الغرفة = أصغر مستطيل يحيط بزواياها بعد الحركة
    const cs = [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]]
      .map(c => isM(c[0], c[1]) ? [c[0] + dx, c[1] + dy] : c);
    const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]);
    r.x = Math.min(...xs); r.y = Math.min(...ys);
    r.w = Math.max(...xs) - r.x; r.h = Math.max(...ys) - r.y;
  });
}
async function editWall(w) {
  const L = wlen(w);
  const v = await ask({ title: 'طول الجدار (متر)', value: fmt(L), num: true });
  if (v == null) return;
  const n = parseFloat(String(v).replace(',', '.').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (!(n >= 0.1 && n <= 200)) return toast('رقم غير صحيح');
  push();
  const ux = (w.x2 - w.x1) / L, uy = (w.y2 - w.y1) / L;
  moveChain(w.x2, w.y2, ux * n - (w.x2 - w.x1), uy * n - (w.y2 - w.y1));
  fixOpenings(); changed();
}
async function editRoom(r) {
  const v = await ask({ title: 'اسم الغرفة', value: r.name, chips: ['استقبال', 'غرفة نوم', 'مطبخ', 'حمام', 'صالة', 'ممر', 'مجلس'] });
  if (v == null || !v.trim()) return;
  push(); r.name = v.trim(); changed();
}

