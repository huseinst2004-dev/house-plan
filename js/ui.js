'use strict';
/* ====================== الأزرار ====================== */
document.querySelectorAll('.tool[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));
$('#bUndo').onclick = undo;
$('#bClear').onclick = async () => {
  if (!S.walls.length && !S.rooms.length) return;
  if (await ask({ title: 'مسح كل المخطط؟', confirm: true })) { push(); S = { walls: [], openings: [], rooms: [], items: [], nid: 1 }; changed(); fit(); }
};
$('#bSnap').onclick = e => { snapOn = !snapOn; e.currentTarget.classList.toggle('on', snapOn); toast(snapOn ? 'المغناطيس مفعّل' : 'المغناطيس متوقف'); };
$('#bHalf').onclick = e => { halfGrid = !halfGrid; e.currentTarget.classList.toggle('on', halfGrid); dirty(); };
$('#zIn').onclick = () => zoomAt(1.3, cv.clientWidth / 2, cv.clientHeight / 2);
$('#zOut').onclick = () => zoomAt(1 / 1.3, cv.clientWidth / 2, cv.clientHeight / 2);
$('#zFit').onclick = fit;

function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('#bPng').onclick = () => {                                   // تصدير صورة
  const b = bounds(); if (!b) return toast('لا يوجد رسم للتصدير');
  const sc = 80, pad = 1.5, W = Math.ceil((b.x1 - b.x0 + pad * 2) * sc), H = Math.ceil((b.y1 - b.y0 + pad * 2) * sc + 40);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  render(x, W, H, { s: sc, ox: (pad - b.x0) * sc, oy: (pad - b.y0) * sc }, false);
  x.fillStyle = '#33414b'; x.font = 'bold 18px "Segoe UI",Tahoma,Arial'; x.textAlign = 'right'; x.textBaseline = 'middle';
  x.fillText('المساحة الإجمالية ≈ ' + fmt(S.rooms.reduce((t, r) => t + r.w * r.h, 0)) + ' م²', W - 16, H - 20);
  x.textAlign = 'left'; x.font = '13px "Segoe UI",Tahoma,Arial'; x.fillStyle = '#7b8a94'; x.fillText('المربع الكبير = 1 م', 16, H - 20);
  c.toBlob(bl => download(bl, 'مخطط-المنزل.png'));
};
$('#bSave').onclick = () => download(new Blob([JSON.stringify(S)], { type: 'application/json' }), 'مشروع-المنزل.json');
$('#bLoad').onclick = () => $('#file').click();
$('#file').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (!Array.isArray(d.walls) || !Array.isArray(d.rooms) || !Array.isArray(d.openings)) throw 0;
      push(); S = { walls: d.walls, openings: d.openings, rooms: d.rooms, items: d.items || [], nid: d.nid || 1000 }; changed(); fit();
    } catch (x) { toast('ملف غير صالح'); }
  };
  rd.readAsText(f); e.target.value = '';
};
window.addEventListener('keydown', e => {
  if (!$('#dlg').hidden) { if (e.key === 'Escape') closeDlg(null); return; }
  if (e.code === 'Space') { spaceDown = true; e.preventDefault(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  if (e.key === 'Escape') { act = null; pv = null; dirty(); }
});
window.addEventListener('keyup', e => { if (e.code === 'Space') spaceDown = false; });
window.addEventListener('resize', resize);

