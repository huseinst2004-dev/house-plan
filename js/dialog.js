'use strict';
/* ====================== نافذة الإدخال ====================== */
let dlgRes = null;
function ask({ title, value = '', num = false, chips = null, confirm = false }) {
  return new Promise(res => {
    dlgRes = res;
    $('#dt').textContent = title;
    const inp = $('#di'); inp.style.display = confirm ? 'none' : '';
    inp.value = value; inp.inputMode = num ? 'decimal' : 'text'; inp.dir = num ? 'ltr' : 'rtl';
    const ch = $('#chips'); ch.innerHTML = '';
    (chips || []).forEach(c => {
      const b = document.createElement('button'); b.textContent = c;
      b.onclick = () => { inp.value = c; closeDlg(c); }; ch.appendChild(b);
    });
    $('#dlg').hidden = false;
    if (!confirm) setTimeout(() => { inp.focus(); inp.select(); }, 30);
    $('#dlg').dataset.confirm = confirm ? '1' : '';
  });
}
function closeDlg(val) { $('#dlg').hidden = true; const r = dlgRes; dlgRes = null; if (r) r(val); }
$('#dok').onclick = () => closeDlg($('#dlg').dataset.confirm ? true : $('#di').value);
$('#dcancel').onclick = () => closeDlg(null);
$('#di').addEventListener('keydown', e => { if (e.key === 'Enter') $('#dok').click(); });
$('#dlg').addEventListener('pointerdown', e => { if (e.target.id === 'dlg') closeDlg(null); });
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1600); }

