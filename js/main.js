'use strict';
/* ====================== بدء التشغيل ====================== */
try { const d = JSON.parse(localStorage.getItem('homeplan_v1')); if (d && d.walls) { S = d; S.items = S.items || []; } } catch (e) {}
resize(); setTool('wall'); changed(true); fit();
