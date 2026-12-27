/* michoro-mtihani.js (majaribio): mada ikilingana, swali la mwisho linakuwa la mchoro; mchoro unakaa chini ya swali. Bila AI. */
(function(){
'use strict';
var D = {
 moyo:{re:/\bmoyo\b|mzunguko wa damu/i, neno:'moyo', p:[[.47,.10,'Aota'],[.72,.27,'Ateri ya mapafu'],[.25,.20,'Vena kava'],[.21,.52,'Atiria ya kulia'],[.82,.47,'Atiria ya kushoto'],[.34,.74,'Ventrikali ya kulia'],[.74,.72,'Ventrikali ya kushoto']]},
 jicho:{re:/\bjicho\b|\bmacho\b/i, neno:'jicho', p:[[.05,.50,'Konea'],[.20,.47,'Lenzi'],[.135,.375,'Irisi'],[.55,.125,'Sklera'],[.45,.80,'Retina'],[.92,.65,'Neva ya optiki']]},
 saketi:{re:/saketi|umeme/i, neno:'saketi ya umeme', p:[[.50,.16,'Balbu'],[.50,.92,'Betri (seli)'],[.965,.64,'Swichi (imefungwa)'],[.03,.66,'Waya wa kuunganisha']]},
 seli_mmea:{re:/seli (ya|za) (mmea|mimea)/i, neno:'seli ya mmea', p:[[.11,.62,'Ukuta wa seli'],[.865,.70,'Utando wa seli'],[.29,.40,'Kiini'],[.60,.48,'Vakuoli'],[.82,.51,'Kloroplasti'],[.29,.645,'Saitoplazimu']]},
 mzunguko_wa_maji:{re:/mzunguko wa maji/i, neno:'mzunguko wa maji', p:[[.75,.48,'Mvukizo'],[.76,.27,'Utoneshaji (mawingu)'],[.24,.33,'Mvua'],[.42,.62,'Mtiririko wa juu ya ardhi'],[.28,.82,'Maji ya ardhini'],[.68,.74,'Bahari au ziwa']]}
};
function maktaba(){
  if (window.MaktabaMichoro) return Promise.resolve();
  return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = 'maktaba-michoro.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
}
function svg(m, parts){
  var W = m.upana, H = m.urefu, P = Math.round(W*0.25), f = Math.round((W+2*P)/22), L = 'ABC';
  var s = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+(W+2*P)+' '+H+'" width="'+(W+2*P)+'" height="'+H+'"><rect width="100%" height="100%" fill="#fff"/><image x="'+P+'" y="0" width="'+W+'" height="'+H+'" href="'+m.src+'" xlink:href="'+m.src+'"/>';
  var last = {};
  parts.map(function(a,i){ return {a:a, l:L[i]}; }).sort(function(x,y){ return x.a[1]-y.a[1]; }).forEach(function(o){
    var right = o.a[0] >= .5, px = P + o.a[0]*W, py = o.a[1]*H, lx = right ? W+2*P-f*1.2 : f*1.2;
    var ly = Math.max(py, (last[right]||0) + f*2.2, f); last[right] = ly;
    s += '<line x1="'+lx+'" y1="'+ly+'" x2="'+px+'" y2="'+py+'" stroke="#000" stroke-width="3"/><circle cx="'+px+'" cy="'+py+'" r="6"/><circle cx="'+lx+'" cy="'+ly+'" r="'+f+'" fill="#fff" stroke="#000" stroke-width="3"/><text x="'+lx+'" y="'+(ly+f*0.38)+'" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="'+f+'">'+o.l+'</text>';
  });
  return s + '</svg>';
}
async function weka(exam, topics, subject){
  if (!/sayansi|biolojia|fizikia|jiografia/i.test(subject) || !/MWONGOZO/i.test(exam.answerKey||'')) return false;
  /* App inaamua yenyewe: inasoma mada NA maswali yaliyotungwa, inachukua mchoro unaotajwa zaidi */
  var zote = [topics];
  (exam.sections||[]).forEach(function(s){ (s.questions||[]).forEach(function(x){ zote.push(String(x.text||'')); }); });
  var alama = function(k){ return zote.filter(function(t){ return D[k].re.test(t); }).length; };
  var id = Object.keys(D).filter(alama).sort(function(a,b){ return alama(b) - alama(a); })[0];
  if (!id) return false;
  var sec = null, q = null;
  (exam.sections||[]).forEach(function(s){ (s.questions||[]).forEach(function(x){ if (parseFloat(x.marks) > 0) { sec = s; q = x; } }); });
  if (!q) return false;
  await maktaba();
  var m = window.MaktabaMichoro.pata(id); if (!m) return false;
  var n = Math.min(3, Math.max(2, Math.round(q.marks)));
  var parts = D[id].p.slice().sort(function(){ return Math.random()-0.5; }).slice(0, n);
  var names = n === 2 ? 'A na B' : 'A, B na C', fid = 'mk_' + id + '_' + Date.now();
  q.text = 'Chunguza mchoro wa ' + D[id].neno + ' ulio hapa chini, kisha taja sehemu zilizoandikwa ' + names + '.';
  exam.figs = exam.figs || {}; exam.figs[fid] = { id:fid, svg:svg(m, parts), model:null, title:m.jina };
  q.figs = [fid]; q.figOpt = {}; q.figOpt[fid] = { pos:'after', size:'m' };
  exam.answerKey += '\n\nSWALI LA MCHORO (Sehemu ' + sec.number + ' ' + (q.roman||'') + ') - linachukua nafasi ya jibu lililoandikwa juu:\n' +
    parts.map(function(p,i){ return 'ABC'[i] + ' = ' + p[2]; }).join('\n');
  return true;
}
var prev = window.generateMitihani;
if (typeof prev !== 'function') return;
window.generateMitihani = async function(){
  var before = typeof examData !== 'undefined' ? examData : null;
  await prev.apply(this, arguments);
  if (typeof examData === 'undefined' || !examData || examData === before) return;
  try {
    var v = function(i){ return (document.getElementById(i)||{}).value || ''; };
    var warn = document.querySelector('#mt_output .mt-warn');
    if (await weka(examData, v('mt_topics'), v('mt_subject'))) { renderExamEditor(); if (warn) document.getElementById('mt_output').prepend(warn); }
  } catch(e) { console.log('michoro-mtihani:', e && e.message); }
};
})();
