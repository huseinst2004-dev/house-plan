'use strict';
/* ====================== تراجع / حفظ تلقائي ====================== */
function push() { undoStack.push(JSON.stringify(S)); if (undoStack.length > 100) undoStack.shift(); }
function undo() {
  if (!undoStack.length) return toast('لا يوجد ما يُتراجع عنه');
  S = mkState(JSON.parse(undoStack.pop())); changed(true);
}
function changed(noSave) {
  const a = S.rooms.reduce((t, r) => t + r.w * r.h, 0);
  $('#area').textContent = 'المساحة ≈ ' + fmt(a) + ' م²';
  if (!noSave || true) { try { localStorage.setItem('homeplan_v1', JSON.stringify(S)); } catch (e) {} }
  hv = null; dirty();
}

