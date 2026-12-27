'use strict';
/* ====================== الحالة ====================== */
// كل الإحداثيات بالمتر. الجدران: نقطتان. الفتحات (أبواب/شبابيك): تتبع جداراً وتُحدد بموضع (pos) على امتداده.
// الحالة: قائمة طوابق، وكل طابق له جدرانه وفتحاته وغرفه وأثاثه. S.walls وغيرها تشير للطابق الحالي.
const FLOOR_NAMES = ['الطابق الأرضي', 'الطابق الأول', 'الطابق الثاني', 'الطابق الثالث', 'الطابق الرابع', 'الطابق الخامس'];
function mkState(d) {
  d = d || {};
  let floors = d.floors;
  if (!Array.isArray(floors) || !floors.length)       // ملفات قديمة بدون طوابق
    floors = [{ name: FLOOR_NAMES[0], walls: d.walls || [], openings: d.openings || [], rooms: d.rooms || [], items: d.items || [] }];
  floors.forEach((f, i) => { f.name = f.name || FLOOR_NAMES[i] || 'طابق ' + (i + 1); ['walls', 'openings', 'rooms', 'items'].forEach(k => f[k] = f[k] || []); });
  const st = { floors, cur: clampIdx(d.cur | 0, floors.length), nid: d.nid || 1 };
  ['walls', 'openings', 'rooms', 'items'].forEach(k =>
    Object.defineProperty(st, k, { get() { return st.floors[st.cur][k]; }, set(v) { st.floors[st.cur][k] = v; }, enumerable: false }));
  return st;
}
const clampIdx = (i, n) => Math.max(0, Math.min(n - 1, i));
let S = mkState();
let view = { s: 50, ox: 0, oy: 0 };          // s = بكسل لكل متر
let tool = 'wall', snapOn = true, halfGrid = false;
let pv = null, hv = null;                    // معاينة الرسم / عنصر مُظلَّل
const T = 0.15;                              // سماكة الجدار (م)
const STEP = 0.1;                            // خطوة المغناطيس (م)
const undoStack = [];
const ROOMC = ['#e8f1ea', '#f5ece0', '#e6eef5', '#f3e8ee', '#eef0df', '#e9e6f3'];
const INK = '#3d4a55', PAPER = '#fbfaf6', ACC = '#2f7d6d';

