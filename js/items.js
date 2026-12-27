'use strict';
/* ====================== الأثاث والصحيات ====================== */
// كل عنصر: الاسم، الأبعاد (م)، ودالة رسم في إحداثيات محلية مركزها (0,0) والأعلى = الخلف
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const el = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); };
const FS = c => { c.fill(); c.stroke(); };
const ITEMS = {
  sink:  { n: 'مغسلة', w: .6, h: .45, d(c) { rr(c, -.3, -.225, .6, .45, .04); FS(c); el(c, 0, .03, .2, .14); FS(c); el(c, 0, -.15, .025, .025); FS(c); } },
  bath:  { n: 'باثتوب', w: 1.7, h: .75, d(c) { rr(c, -.85, -.375, 1.7, .75, .06); FS(c); rr(c, -.78, -.31, 1.56, .62, .25); FS(c); el(c, -.62, 0, .03, .03); FS(c); } },
  shower:{ n: 'شاور', w: .9, h: .9, d(c) { rr(c, -.45, -.45, .9, .9, .02); FS(c); c.beginPath(); c.moveTo(-.45, -.45); c.lineTo(.45, .45); c.moveTo(.45, -.45); c.lineTo(-.45, .45); c.stroke(); el(c, 0, 0, .07, .07); FS(c); } },
  toilet:{ n: 'مرحاض', w: .4, h: .7, d(c) { rr(c, -.18, -.35, .36, .17, .03); FS(c); el(c, 0, .08, .17, .25); FS(c); } },
  ksink: { n: 'حوض مطبخ', w: 1.2, h: .6, d(c) { rr(c, -.6, -.3, 1.2, .6, .03); FS(c); rr(c, -.52, -.2, .5, .42, .05); FS(c); rr(c, .02, -.2, .45, .42, .05); FS(c); el(c, 0, -.25, .025, .025); FS(c); } },
  stove: { n: 'موقد', w: .6, h: .6, d(c) { rr(c, -.3, -.3, .6, .6, .02); FS(c); [[-.14, -.14], [.14, -.14], [-.14, .14], [.14, .14]].forEach(p => { el(c, p[0], p[1], .08, .08); FS(c); }); } },
  fridge:{ n: 'ثلاجة', w: .7, h: .7, d(c) { rr(c, -.35, -.35, .7, .7, .03); FS(c); c.beginPath(); c.moveTo(-.35, -.12); c.lineTo(.35, -.12); c.stroke(); rr(c, .22, -.28, .05, .12, .02); FS(c); } },
  table: { n: 'طاولة طعام', w: 1.6, h: .9, d(c) { rr(c, -.8, -.45, 1.6, .9, .04); FS(c); rr(c, -.72, -.37, 1.44, .74, .03); c.stroke(); } },
  chair: { n: 'كرسي', w: .45, h: .45, d(c) { rr(c, -.2, -.14, .4, .36, .05); FS(c); rr(c, -.22, -.22, .44, .08, .03); c.fillStyle = '#c9c2b0'; FS(c); } },
  bed:   { n: 'سرير', w: 1.6, h: 2, d(c) { rr(c, -.8, -1, 1.6, 2, .04); FS(c); rr(c, -.7, -.9, .6, .35, .06); FS(c); rr(c, .1, -.9, .6, .35, .06); FS(c); c.beginPath(); c.moveTo(-.8, -.3); c.lineTo(.8, -.3); c.stroke(); } },
  sofa:  { n: 'كنبة', w: 1.9, h: .85, d(c) { rr(c, -.95, -.425, 1.9, .85, .08); FS(c); rr(c, -.95, -.425, 1.9, .22, .06); c.fillStyle = '#e4dfd2'; FS(c); rr(c, -.95, -.425, .2, .85, .06); FS(c); rr(c, .75, -.425, .2, .85, .06); FS(c); } },
  stairs:{ n: 'درج', w: 1, h: 2.8, d(c) {                       // درج مستقيم: السهم يشير لاتجاه الصعود
    rr(c, -.5, -1.4, 1, 2.8, .02); FS(c);
    c.beginPath(); for (let y = -1.4 + .28; y < 1.4 - .01; y += .28) { c.moveTo(-.5, y); c.lineTo(.5, y); } c.stroke();
    c.beginPath(); c.moveTo(0, 1.15); c.lineTo(0, -1.1); c.moveTo(-.09, -.95); c.lineTo(0, -1.1); c.lineTo(.09, -.95); c.stroke(); } }
};
let furnType = 'chair';
const fq = v => snapOn ? Math.round(v * 20) / 20 : v;
function drawItem(c, it, v, alpha) {
  const d = ITEMS[it.type]; if (!d) return;
  c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
  c.translate(it.x * v.s + v.ox, it.y * v.s + v.oy); c.rotate((it.rot | 0) * Math.PI / 2); c.scale(v.s, v.s);
  c.fillStyle = '#fff'; c.strokeStyle = '#5b6b76'; c.lineWidth = 1.6 / v.s; c.lineJoin = 'round';
  d.d(c); c.restore();
}

const $ = s => document.querySelector(s);
const cv = $('#cv'), ctx = cv.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => String(Math.round(n * 100) / 100);
const wlen = w => Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
const snap = v => Math.round(v / STEP) * STEP;
const S2W = (x, y) => [(x - view.ox) / view.s, (y - view.oy) / view.s];

