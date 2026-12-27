'use strict';
/* ====================== تراجع / حفظ تلقائي ====================== */
function push() { undoStack.push(JSON.stringify(S)); if (undoStack.length > 100) undoStack.shift(); }
function undo() {
  if (!undoStack.length) return toast('لا يوجد ما يُتراجع عنه');
  S = mkState(JSON.parse(undoStack.pop())); changed(true);
}
function changed(noSave) {
  const area = f => f.rooms.reduce((t, r) => t + r.w * r.h, 0);
  const a = area(S.floors[S.cur]), all = S.floors.reduce((t, f) => t + area(f), 0);
  $('#area').textContent = 'المساحة ≈ ' + fmt(a) + ' م²' + (S.floors.length > 1 ? ' • الكل ' + fmt(all) + ' م²' : '');
  renderFloors();
  if (!noSave || true) { try { localStorage.setItem('homeplan_v1', JSON.stringify(S)); } catch (e) {} }
  hv = null; dirty();
}

