'use strict';
/* ====================== الحالة ====================== */
// كل الإحداثيات بالمتر. الجدران: نقطتان. الفتحات (أبواب/شبابيك): تتبع جداراً وتُحدد بموضع (pos) على امتداده.
let S = { walls: [], openings: [], rooms: [], items: [], nid: 1 };
let view = { s: 50, ox: 0, oy: 0 };          // s = بكسل لكل متر
let tool = 'wall', snapOn = true, halfGrid = false;
let pv = null, hv = null;                    // معاينة الرسم / عنصر مُظلَّل
const T = 0.15;                              // سماكة الجدار (م)
const STEP = 0.1;                            // خطوة المغناطيس (م)
const undoStack = [];
const ROOMC = ['#e8f1ea', '#f5ece0', '#e6eef5', '#f3e8ee', '#eef0df', '#e9e6f3'];
const INK = '#3d4a55', PAPER = '#fbfaf6', ACC = '#2f7d6d';

