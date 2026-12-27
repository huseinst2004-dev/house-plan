'use strict';
/* ====================== الرسم ====================== */
let isDirty = false;
function dirty() { if (!isDirty) { isDirty = true; requestAnimationFrame(() => { isDirty = false; draw(); }); } }
function resize() {
  const d = window.devicePixelRatio || 1, r = cv.getBoundingClientRect();
  cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); dirty();
}
function draw() { render(ctx, cv.clientWidth, cv.clientHeight, view, true); }

function pill(c, text, cx, cy, font, color, placed, force) {   // نص بخلفية بيضاء مع تفادي التداخل
  c.font = font; const tw = c.measureText(text).width, th = parseInt(font.match(/\d+/)[0]) + 6;
  const r = { x: cx - tw / 2 - 4, y: cy - th / 2, w: tw + 8, h: th };
  if (!force && placed.some(p => r.x < p.x + p.w && r.x + r.w > p.x && r.y < p.y + p.h && r.y + r.h > p.y)) return false;
  placed.push(r);
  c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath();
  if (c.roundRect) c.roundRect(r.x, r.y, r.w, r.h, 6); else c.rect(r.x, r.y, r.w, r.h);
  c.fill(); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cx, cy + 1);
  return true;
}

function drawOpening(c, o, v, alpha) {
  const g = opGeom(o); if (!g) return;
  const s = v.s, X = x => x * s + v.ox, Y = y => y * s + v.oy;
  c.save(); c.globalAlpha = alpha; c.lineCap = 'butt';
  c.strokeStyle = PAPER; c.lineWidth = T * s + 3;                 // قصّ الجدار
  c.beginPath(); c.moveTo(X(g.A[0]), Y(g.A[1])); c.lineTo(X(g.B[0]), Y(g.B[1])); c.stroke();
  const nx = -g.uy, ny = g.ux;
  if (o.type === 'door') {
    const st = o.st | 0, hA = !(st & 1), H = hA ? g.A : g.B, O = hA ? g.B : g.A, sd = (st & 2) ? -1 : 1;
    const dx = nx * sd, dy = ny * sd;
    c.strokeStyle = INK; c.lineWidth = 2;                         // ورقة الباب
    c.beginPath(); c.moveTo(X(H[0]), Y(H[1])); c.lineTo(X(H[0] + dx * o.w), Y(H[1] + dy * o.w)); c.stroke();
    const a0 = Math.atan2(O[1] - H[1], O[0] - H[0]), a1 = Math.atan2(dy, dx);
    let df = a1 - a0; while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI;
    c.strokeStyle = '#7b8a94'; c.lineWidth = 1;                   // قوس الفتح
    c.beginPath(); c.arc(X(H[0]), Y(H[1]), o.w * s, a0, a1, df < 0); c.stroke();
  } else {
    c.strokeStyle = '#e0f0f8'; c.lineWidth = T * s;
    c.beginPath(); c.moveTo(X(g.A[0]), Y(g.A[1])); c.lineTo(X(g.B[0]), Y(g.B[1])); c.stroke();
    c.strokeStyle = '#3d6f8f'; c.lineWidth = 1.5;
    [-0.4, 0, 0.4].forEach(k => {
      c.beginPath();
      c.moveTo(X(g.A[0] + nx * T * k), Y(g.A[1] + ny * T * k)); c.lineTo(X(g.B[0] + nx * T * k), Y(g.B[1] + ny * T * k)); c.stroke();
    });
  }
  c.restore();
}

function render(c, W, H, v, ui) {
  const s = v.s, X = x => x * s + v.ox, Y = y => y * s + v.oy;
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H);

  // الغرف (تعبئة)
  S.rooms.forEach((r, i) => { c.fillStyle = ROOMC[i % ROOMC.length]; c.fillRect(X(r.x), Y(r.y), r.w * s, r.h * s); });

  // الورقة البيانية: المربع الكبير = 1م (يتكيّف مع التصغير)
  const x0 = -v.ox / s, x1 = (W - v.ox) / s, y0 = -v.oy / s, y1 = (H - v.oy) / s;
  let major = 1; for (const m of [1, 2, 5, 10, 20, 50, 100]) { major = m; if (m * s >= 16) break; }
  const lines = (step, color, lw, skipFn) => {
    c.strokeStyle = color; c.lineWidth = lw; c.beginPath();
    for (let k = Math.floor(x0 / step); k * step <= x1; k++) { if (skipFn && skipFn(k)) continue; const px = Math.round(X(k * step)) + .5; c.moveTo(px, 0); c.lineTo(px, H); }
    for (let k = Math.floor(y0 / step); k * step <= y1; k++) { if (skipFn && skipFn(k)) continue; const py = Math.round(Y(k * step)) + .5; c.moveTo(0, py); c.lineTo(W, py); }
    c.stroke();
  };
  if (halfGrid && major === 1 && s >= 30) lines(0.5, 'rgba(120,130,140,.13)', 1, k => k % 2 === 0);
  lines(major, 'rgba(120,130,140,.28)', 1);
  lines(major * 5, 'rgba(90,100,110,.34)', 1.3);

  // دليل: جدران الطابق السابق باهتة أسفل الطابق الحالي
  if (ui && S.cur > 0) {
    c.save(); c.lineCap = 'square'; c.strokeStyle = 'rgba(120,135,150,.35)'; c.lineWidth = Math.max(3, T * s);
    c.beginPath(); S.floors[S.cur - 1].walls.forEach(w => { c.moveTo(X(w.x1), Y(w.y1)); c.lineTo(X(w.x2), Y(w.y2)); }); c.stroke(); c.restore();
  }

  // الجدران
  c.lineCap = 'square'; c.lineJoin = 'miter'; c.strokeStyle = INK; c.lineWidth = Math.max(3, T * s);
  c.beginPath(); S.walls.forEach(w => { c.moveTo(X(w.x1), Y(w.y1)); c.lineTo(X(w.x2), Y(w.y2)); }); c.stroke();
  S.openings.forEach(o => drawOpening(c, o, v, 1));
  S.items.forEach(it => drawItem(c, it, v, 1));

  // النصوص: الغرف أولاً ثم أبعاد الجدران (الأطول أولاً) مع تفادي التداخل
  const placed = [];
  S.rooms.forEach(r => {
    const cx = X(r.x + r.w / 2), cy = Y(r.y + r.h / 2), big = r.w * s > 90 && r.h * s > 50;
    const area = fmt(r.w * r.h) + ' م²';
    if (big) {
      pill(c, r.name, cx, cy - 10, 'bold 15px "Segoe UI",Tahoma,Arial', '#1f2d36', placed, true);
      pill(c, area, cx, cy + 12, '13px "Segoe UI",Tahoma,Arial', ACC, placed, true);
    } else pill(c, r.name + ' ' + area, cx, cy, '12px "Segoe UI",Tahoma,Arial', '#1f2d36', placed, true);
  });
  if (S.walls.length) {
    let mx = 0, my = 0; S.walls.forEach(w => { mx += (w.x1 + w.x2) / 2; my += (w.y1 + w.y2) / 2; });
    mx /= S.walls.length; my /= S.walls.length;                    // مركز المخطط: الأبعاد تُوضع للخارج
    [...S.walls].sort((a, b) => wlen(b) - wlen(a)).forEach(w => {
      const L = wlen(w); if (L * s < 34) return;
      const ux = (w.x2 - w.x1) / L, uy = (w.y2 - w.y1) / L, nx = -uy, ny = ux;
      const mxw = (w.x1 + w.x2) / 2, myw = (w.y1 + w.y2) / 2;
      const sg = (nx * (mxw - mx) + ny * (myw - my)) >= 0 ? 1 : -1;
      const txt = fmt(L) + ' م', font = '12px "Segoe UI",Tahoma,Arial';
      c.font = font; const tw = c.measureText(txt).width + 8, th = 18;
      const off = Math.max(3, T * s) / 2 + 4 + Math.abs(nx) * tw / 2 + Math.abs(ny) * th / 2;
      pill(c, txt, X(mxw) + nx * sg * off, Y(myw) + ny * sg * off, font, '#4a5a66', placed, false);
    });
  }

  if (!ui) return;

  // تظليل العنصر تحت الممحاة
  if (hv) {
    c.save(); c.strokeStyle = 'rgba(192,80,77,.75)'; c.fillStyle = 'rgba(192,80,77,.15)'; c.lineCap = 'round';
    if (hv.kind === 'wall') { c.lineWidth = T * s + 6; c.beginPath(); c.moveTo(X(hv.w.x1), Y(hv.w.y1)); c.lineTo(X(hv.w.x2), Y(hv.w.y2)); c.stroke(); }
    else if (hv.kind === 'open') { const g = opGeom(hv.o); if (g) { c.lineWidth = T * s + 6; c.beginPath(); c.moveTo(X(g.A[0]), Y(g.A[1])); c.lineTo(X(g.B[0]), Y(g.B[1])); c.stroke(); } }
    else if (hv.kind === 'item') {
      const d = ITEMS[hv.it.type], sw = (hv.it.rot | 0) % 2, w = sw ? d.h : d.w, h = sw ? d.w : d.h;
      c.lineWidth = 3; c.fillRect(X(hv.it.x - w / 2), Y(hv.it.y - h / 2), w * s, h * s); c.strokeRect(X(hv.it.x - w / 2), Y(hv.it.y - h / 2), w * s, h * s);
    }
    else { c.lineWidth = 3; c.fillRect(X(hv.r.x), Y(hv.r.y), hv.r.w * s, hv.r.h * s); c.strokeRect(X(hv.r.x), Y(hv.r.y), hv.r.w * s, hv.r.h * s); }
    c.restore();
  }

  // معاينة الرسم
  const pl = [];
  if (pv) {
    c.save();
    if (pv.type === 'dot') {
      c.fillStyle = ACC; c.beginPath(); c.arc(X(pv.a[0]), Y(pv.a[1]), 4, 0, 7); c.fill();
    } else if (pv.type === 'wall') {
      const [a, b] = [pv.a, pv.b], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      c.strokeStyle = ACC; c.globalAlpha = .75; c.lineCap = 'square'; c.lineWidth = Math.max(3, T * s);
      c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); c.stroke(); c.globalAlpha = 1;
      c.fillStyle = ACC; [a, b].forEach(p => { c.beginPath(); c.arc(X(p[0]), Y(p[1]), 4, 0, 7); c.fill(); });
      if (L > 0.05) {
        const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, sg = ny > 0 || (ny === 0 && nx > 0) ? -1 : 1;
        pill(c, fmt(L) + ' م', X((a[0] + b[0]) / 2) + nx * sg * 26, Y((a[1] + b[1]) / 2) + ny * sg * 22, 'bold 14px "Segoe UI",Tahoma,Arial', ACC, pl, true);
      }
    } else if (pv.type === 'room') {
      const x = Math.min(pv.a[0], pv.b[0]), y = Math.min(pv.a[1], pv.b[1]), w = Math.abs(pv.b[0] - pv.a[0]), h = Math.abs(pv.b[1] - pv.a[1]);
      c.fillStyle = 'rgba(47,125,109,.12)'; c.strokeStyle = ACC; c.lineWidth = 2; c.setLineDash([6, 4]);
      c.fillRect(X(x), Y(y), w * s, h * s); c.strokeRect(X(x), Y(y), w * s, h * s); c.setLineDash([]);
      if (w > 0.05 || h > 0.05) pill(c, fmt(w) + ' × ' + fmt(h) + ' = ' + fmt(w * h) + ' م²', X(x + w / 2), Y(y + h / 2), 'bold 14px "Segoe UI",Tahoma,Arial', ACC, pl, true);
    } else if (pv.type === 'open') drawOpening(c, pv.o, v, .6);
    else if (pv.type === 'item') drawItem(c, pv.it, v, .6);
    c.restore();
  }

  // رسالة البداية
  if (!S.walls.length && !S.rooms.length && !pv) {
    c.fillStyle = 'rgba(51,65,75,.45)'; c.textAlign = 'center'; c.font = '16px "Segoe UI",Tahoma,Arial';
    c.fillText('اختر أداة من الأسفل ثم اسحب على الورقة', W / 2, H / 2 - 60);
    c.font = '13px "Segoe UI",Tahoma,Arial';
    c.fillText('تحريك الورقة: الزر الأيمن للفأرة أو إصبعان • التكبير: العجلة أو إصبعان', W / 2, H / 2 - 36);
  }
}

