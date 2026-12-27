'use strict';
/* ====================== الطوابق ====================== */
// شريط تبويبات: أرضي / أول / ... مع زر + لإضافة طابق. نقر مزدوج على الطابق لإعادة تسميته.
function renderFloors() {
  const bar = $('#floors'); bar.innerHTML = '';
  S.floors.forEach((f, i) => {
    const b = document.createElement('button');
    b.className = 'fl' + (i === S.cur ? ' on' : ''); b.textContent = f.name;
    b.onclick = () => setFloor(i);
    b.ondblclick = () => renameFloor(i);
    bar.appendChild(b);
  });
  const add = document.createElement('button'); add.className = 'fl add'; add.textContent = '+ طابق'; add.onclick = addFloor; bar.appendChild(add);
  if (S.floors.length > 1) {
    const del = document.createElement('button'); del.className = 'fl del'; del.textContent = '🗑'; del.title = 'حذف هذا الطابق'; del.onclick = removeFloor; bar.appendChild(del);
  }
}
function setFloor(i) {
  if (i === S.cur) return;
  S.cur = i; pv = null; hv = null; act = null; changed(true); fit();
}
function addFloor() {
  push();
  const n = S.floors.length;
  S.floors.push({ name: FLOOR_NAMES[n] || 'طابق ' + (n + 1), walls: [], openings: [], rooms: [], items: [] });
  S.cur = n; changed(); fit();
  toast('الطابق السابق يظهر باهتاً كدليل للرسم');
}
async function renameFloor(i) {
  const v = await ask({ title: 'اسم الطابق', value: S.floors[i].name, chips: ['الطابق الأرضي', 'الطابق الأول', 'الطابق الثاني', 'السطح', 'القبو'] });
  if (v == null || !v.trim()) return;
  push(); S.floors[i].name = v.trim(); changed();
}
async function removeFloor() {
  if (S.floors.length < 2) return;
  if (!await ask({ title: 'حذف «' + S.floors[S.cur].name + '» بكل محتوياته؟', confirm: true })) return;
  push(); S.floors.splice(S.cur, 1); S.cur = clampIdx(S.cur, S.floors.length); changed(); fit();
}
