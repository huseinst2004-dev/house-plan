'use strict';
/* ====================== بدء التشغيل ====================== */
try { const d = JSON.parse(localStorage.getItem('homeplan_v1')); if (d && (d.walls || d.floors)) S = mkState(d); } catch (e) {}
resize(); setTool('wall'); changed(true); fit();
