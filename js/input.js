'use strict';
/* ====================== التفاعل (ماوس + لمس) ====================== */
const ptrs = new Map(); let act = null, gest = null, spaceDown = false;
const HINTS = {
  furn: 'اختر عنصراً ثم اضغط لوضعه • اسحبه لتحريكه • اضغط عليه لتدويره',
  wall: 'اسحب لرسم جدار • نقرتان على جدار لتعديل طوله',
  door: 'اضغط على جدار لوضع باب • اضغط على الباب لعكس الفتح',
  window: 'اضغط على جدار لوضع شباك',
  room: 'اسحب لرسم غرفة جاهزة • نقرتان على غرفة لتسميتها',
  erase: 'اضغط على أي عنصر لحذفه'
};
function setTool(t) {
  tool = t; pv = null; hv = null; act = null;
  document.querySelectorAll('.tool[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  $('#hint').textContent = HINTS[t];
  $('#palette').hidden = t !== 'furn';
  cv.style.cursor = t === 'erase' ? 'pointer' : 'crosshair'; dirty();
}
const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId);
  const p = pos(e); ptrs.set(e.pointerId, p);
  if (ptrs.size === 2) {                                       // إصبعان: تكبير وتحريك
    act = null; pv = null;
    const [a, b] = [...ptrs.values()];
    gest = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, s: view.s, ox: view.ox, oy: view.oy };
    dirty(); return;
  }
  if (ptrs.size > 2) return;
  if (e.button === 1 || e.button === 2 || spaceDown) { act = { t: 'pan', sx: p.x, sy: p.y, ox: view.ox, oy: view.oy }; return; }
  const w = S2W(p.x, p.y);
  if (tool === 'wall') { const a = snapStart(w); act = { t: 'wall', a }; pv = { type: 'wall', a, b: a }; }
  else if (tool === 'room') { const a = gridPt(w); act = { t: 'room', a }; pv = { type: 'room', a, b: a }; }
  else if (tool === 'furn' && (() => { const h = hit(p.x, p.y); return h && h.kind === 'item' ? (act = { t: 'move', it: h.it, sx: p.x, sy: p.y, dx: h.it.x - w[0], dy: h.it.y - w[1], moved: false, snap: JSON.stringify(S) }, true) : false; })()) { /* سحب عنصر */ }
  else act = { t: 'click', sx: p.x, sy: p.y, ox: view.ox, oy: view.oy, moved: false };
  dirty();
});

cv.addEventListener('pointermove', e => {
  const p = pos(e);
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, p);
  if (gest && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, ns = clamp(gest.s * d / gest.d, 8, 400);
    const wx = (gest.cx - gest.ox) / gest.s, wy = (gest.cy - gest.oy) / gest.s;
    view.s = ns; view.ox = cx - wx * ns; view.oy = cy - wy * ns; dirty(); return;
  }
  const w = S2W(p.x, p.y);
  if (act) {
    if (act.t === 'click' && Math.hypot(p.x - act.sx, p.y - act.sy) > 6) act.t = 'pan';  // سحب فوق أداة نقرية = تحريك
    if (act.t === 'pan') { view.ox = act.ox + p.x - act.sx; view.oy = act.oy + p.y - act.sy; hv = null; pv = null; }
    else if (act.t === 'wall') pv = { type: 'wall', a: act.a, b: wallEnd(act.a, w) };
    else if (act.t === 'room') pv = { type: 'room', a: act.a, b: gridPt(w) };
    else if (act.t === 'move') {
      if (!act.moved) { if (Math.hypot(p.x - act.sx, p.y - act.sy) < 5) return; act.moved = true; undoStack.push(act.snap); }
      act.it.x = fq(w[0] + act.dx); act.it.y = fq(w[1] + act.dy);
    }
    dirty(); return;
  }
  if (e.pointerType === 'touch') return;                      // لا يوجد "تمرير" باللمس
  // معاينة بدون ضغط
  hv = null; pv = null;
  if (tool === 'wall' || tool === 'room') pv = { type: 'dot', a: tool === 'wall' ? snapStart(w) : gridPt(w) };
  else if (tool === 'erase') hv = hit(p.x, p.y);
  else if (tool === 'furn') { const h = hit(p.x, p.y); if (h && h.kind === 'item') hv = null; else pv = { type: 'item', it: { type: furnType, x: fq(w[0]), y: fq(w[1]), rot: 0 } }; }
  else { const r = placeOpening(tool, w[0], w[1]); if (r.o) pv = { type: 'open', o: r.o }; }
  dirty();
});

async function endPtr(e, cancel) {
  const p = pos(e); ptrs.delete(e.pointerId);
  if (gest) { if (ptrs.size < 2) gest = null; act = null; return; }
  const a = act; act = null; if (!a || cancel) { pv = null; dirty(); return; }
  const w = S2W(p.x, p.y);
  if (a.t === 'wall') {
    const b = wallEnd(a.a, w); pv = null;
    if (Math.hypot(b[0] - a.a[0], b[1] - a.a[1]) >= 0.2) { push(); addWall(a.a[0], a.a[1], b[0], b[1]); changed(); }
  } else if (a.t === 'room') {
    const b = gridPt(w); pv = null;
    const x = Math.min(a.a[0], b[0]), y = Math.min(a.a[1], b[1]), rw = Math.abs(b[0] - a.a[0]), rh = Math.abs(b[1] - a.a[1]);
    if (rw >= 0.5 && rh >= 0.5) {
      push();
      const r = { id: S.nid++, name: 'غرفة ' + (S.rooms.length + 1), x, y, w: rw, h: rh };
      S.rooms.push(r);
      addWall(x, y, x + rw, y); addWall(x + rw, y, x + rw, y + rh); addWall(x + rw, y + rh, x, y + rh); addWall(x, y + rh, x, y);
      changed();
      const nm = await ask({ title: 'اسم الغرفة', value: r.name, chips: ['استقبال', 'غرفة نوم', 'مطبخ', 'حمام', 'صالة', 'ممر', 'مجلس'] });
      if (nm && nm.trim()) { r.name = nm.trim(); changed(true); }
    }
  } else if (a.t === 'move') {
    if (a.moved) changed(); else { push(); a.it.rot = ((a.it.rot | 0) + 1) % 4; changed(); }
  } else if (a.t === 'click') onClick(p);
  dirty();
}
cv.addEventListener('pointerup', e => endPtr(e, false));
cv.addEventListener('pointercancel', e => endPtr(e, true));
cv.addEventListener('pointerleave', e => { if (!act && e.pointerType !== 'touch') { pv = null; hv = null; dirty(); } });

function onClick(p) {
  const w = S2W(p.x, p.y);
  if (tool === 'erase') {
    const h = hit(p.x, p.y); if (!h) return;
    push();
    if (h.kind === 'wall') { S.walls = S.walls.filter(x => x !== h.w); S.openings = S.openings.filter(o => o.wall !== h.w.id); }
    else if (h.kind === 'open') S.openings = S.openings.filter(o => o !== h.o);
    else if (h.kind === 'item') S.items = S.items.filter(i => i !== h.it);
    else S.rooms = S.rooms.filter(r => r !== h.r);
    changed();
  } else if (tool === 'furn') {
    push(); S.items.push({ id: S.nid++, type: furnType, x: fq(w[0]), y: fq(w[1]), rot: 0 }); changed();
  } else if (tool === 'door' || tool === 'window') {
    const h = hit(p.x, p.y);
    if (tool === 'door' && h && h.kind === 'open' && h.o.type === 'door') { push(); h.o.st = ((h.o.st | 0) + 1) % 4; changed(); return; } // عكس الفتح
    const r = placeOpening(tool, w[0], w[1]);
    if (r.err) return toast(r.err);
    push(); r.o.id = S.nid++; S.openings.push(r.o); changed();
  }
}
cv.addEventListener('dblclick', e => {                       // نقر مزدوج: تعديل
  const p = pos(e), h = hit(p.x, p.y); if (!h) return;
  if (h.kind === 'room') editRoom(h.r);
  else if (h.kind === 'wall') editWall(h.w);
  else if (h.kind === 'open' && h.o.type === 'door' && tool !== 'door') { push(); h.o.st = ((h.o.st | 0) + 1) % 4; changed(); }
});

function zoomAt(f, cx, cy) {
  const ns = clamp(view.s * f, 8, 400), wx = (cx - view.ox) / view.s, wy = (cy - view.oy) / view.s;
  view.s = ns; view.ox = cx - wx * ns; view.oy = cy - wy * ns; dirty();
}
cv.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e); zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y); }, { passive: false });
function fit() {
  const W = cv.clientWidth, H = cv.clientHeight;
  let b = bounds(); if (!b) { view = { s: 50, ox: W / 2 - 5 * 50, oy: H / 2 - 4 * 50 - 30 }; return dirty(); }
  const pad = 1.5, bw = b.x1 - b.x0 + pad * 2, bh = b.y1 - b.y0 + pad * 2;
  const s = clamp(Math.min(W / bw, (H - 110) / bh), 8, 120);
  view.s = s; view.ox = W / 2 - (b.x0 + b.x1) / 2 * s; view.oy = (H - 80) / 2 - (b.y0 + b.y1) / 2 * s; dirty();
}
function bounds() {
  const xs = [], ys = [];
  S.walls.forEach(w => { xs.push(w.x1, w.x2); ys.push(w.y1, w.y2); });
  S.rooms.forEach(r => { xs.push(r.x, r.x + r.w); ys.push(r.y, r.y + r.h); });
  if (!xs.length) return null;
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

