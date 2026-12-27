'use strict';
/* ====================== قائمة الأثاث ====================== */
Object.keys(ITEMS).forEach(k => {
  const d = ITEMS[k], b = document.createElement('button'), cn = document.createElement('canvas');
  cn.width = cn.height = 96; cn.style.cssText = 'width:48px;height:48px';
  drawItem(cn.getContext('2d'), { type: k, x: 0, y: 0, rot: 0 }, { s: Math.min(80 / d.w, 80 / d.h), ox: 48, oy: 48 }, 1);
  b.dataset.k = k; b.innerHTML = '<span>' + d.n + '</span><small>' + d.w + '×' + d.h + '</small>'; b.prepend(cn);
  b.onclick = () => { furnType = k; document.querySelectorAll('#palette button').forEach(x => x.classList.toggle('on', x === b)); };
  if (k === furnType) b.classList.add('on');
  $('#palette').appendChild(b);
});

