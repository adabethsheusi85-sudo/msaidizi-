/* michoro-mtihani.js (majaribio): mada ikilingana, swali la mwisho linakuwa la mchoro; mchoro unakaa chini ya swali. Bila AI. */
(function(){
'use strict';
var D = {
 janga_volkano:{re:/volkano (kulipuka|ulipuka)|mlipuko wa volkano/i, neno:'mlipuko wa volkano', nini:'Mlipuko wa volkano'},
 janga_maporomoko:{re:/maporomoko ya ardhi/i, neno:'maporomoko ya ardhi', nini:'Maporomoko ya ardhi'},
 janga_mafuriko:{re:/mafuriko/i, neno:'mafuriko', nini:'Mafuriko'},
 janga_moto:{re:/moto (wa )?(msitu|porini)/i, neno:'moto wa msituni', nini:'Moto wa msituni'},
 janga_tsunami:{re:/tsunami/i, neno:'tsunami', nini:'Tsunami'},
 janga_ukame:{re:/\bukame\b/i, neno:'ukame', nini:'Ukame'},
 janga_kimbunga:{re:/kimbunga/i, neno:'kimbunga', nini:'Kimbunga'},
 janga_theluji:{re:/maporomoko ya theluji/i, neno:'maporomoko ya theluji', nini:'Maporomoko ya theluji'},
 janga_mtambao:{re:/mtambao/i, neno:'mtambao wa udongo', nini:'Mtambao wa udongo'},
 volkano_muundo:{re:/volkano/i, neno:'muundo wa volkano', p:[[.50,.15,'Majivu na gesi'],[.50,.41,'Kreta'],[.50,.60,'Bomba kuu'],[.35,.60,'Bomba la pembeni'],[.50,.94,'Chemba ya magma']]},
 udongo_tabaka:{re:/tabaka (za|la) udongo/i, neno:'tabaka za udongo', p:[[.22,.33,'Udongo wa juu'],[.22,.57,'Udongo wa chini'],[.40,.75,'Miamba iliyovunjika'],[.40,.92,'Mwamba mama']]},
 kipima_mvua:{re:/kipima ?mvua/i, neno:'kipima mvua', p:[[.38,.27,'Faneli'],[.39,.52,'Chupa ya kukusanyia'],[.52,.72,'Maji ya mvua'],[.30,.45,'Silinda ya nje']]},
 kupatwa:{re:/kupatwa kwa jua/i, neno:'kupatwa kwa jua', p:[[.20,.22,'Jua'],[.63,.22,'Mwezi'],[.89,.22,'Dunia']]},
 ngozi:{re:/\bngozi\b/i, neno:'ngozi', p:[[.50,.17,'Unywele'],[.08,.40,'Epidemisi'],[.64,.73,'Tezi ya jasho'],[.45,.55,'Tezi ya mafuta'],[.33,.76,'Shina la unywele'],[.60,.93,'Tabaka la mafuta']]},
 ubongo:{re:/\bubongo\b/i, neno:'ubongo', p:[[.25,.12,'Serebramu'],[.75,.66,'Serebelamu'],[.54,.75,'Shina la ubongo']]},
 mifupa:{re:/\bmifupa\b|\bfuvu\b/i, neno:'mfumo wa mifupa', p:[[.50,.04,'Fuvu'],[.40,.28,'Mbavu'],[.36,.44,'Nyonga'],[.34,.60,'Mfupa wa paja'],[.25,.28,'Mfupa wa mkono wa juu']]},
 seli_mnyama:{re:/seli (ya|za) (mnyama|wanyama)/i, neno:'seli ya mnyama', p:[[.96,.50,'Utando wa seli'],[.50,.43,'Kiini'],[.69,.20,'Mitokondria'],[.34,.65,'Saitoplazimu']]},
 mbegu:{re:/\bmbegu\b|uotaji/i, neno:'mbegu ya maharage', p:[[.08,.50,'Gamba la mbegu (testa)'],[.21,.26,'Plumula'],[.37,.60,'Radiko'],[.20,.60,'Kotiledoni']]},
 neuroni:{re:/neuron|seli (ya|za) neva/i, neno:'seli ya neva', p:[[.14,.15,'Dendraiti'],[.31,.35,'Kiini'],[.59,.52,'Akzoni'],[.83,.85,'Miisho ya akzoni']]},
 figo:{re:/\bfigo\b|mkojo/i, neno:'mfumo wa mkojo', p:[[.08,.20,'Figo'],[.33,.62,'Ureta'],[.50,.79,'Kibofu cha mkojo'],[.50,.95,'Urethra']]},
 mmengenyo:{re:/mmeng.?enyo|\btumbo\b|utumbo/i, neno:'mfumo wa mmeng’enyo wa chakula', p:[[.51,.33,'Umio'],[.14,.50,'Ini'],[.74,.52,'Tumbo'],[.09,.75,'Utumbo mpana'],[.47,.76,'Utumbo mwembamba']]},
 mapafu:{re:/mapafu|upumuaji/i, neno:'mfumo wa upumuaji', p:[[.50,.06,'Zoloto'],[.50,.27,'Koo la hewa (trakea)'],[.54,.47,'Bronkasi'],[.11,.72,'Pafu']]},
 sikio:{re:/\bsikio\b|masikio/i, neno:'sikio', p:[[.06,.30,'Sikio la nje (pina)'],[.36,.53,'Mfereji wa sikio'],[.57,.51,'Kiwambo cha sikio'],[.84,.48,'Koklea']]},
 ua:{re:/\bua\b|\bmaua\b|uchavushaji/i, neno:'ua', p:[[.12,.30,'Petali'],[.26,.33,'Chavulio'],[.50,.135,'Stigma'],[.50,.62,'Ovari'],[.18,.72,'Sepali']]},
 jino:{re:/\bjino\b|\bmeno\b/i, neno:'jino', p:[[.50,.08,'Enameli'],[.30,.24,'Dentini'],[.50,.37,'Pulpa'],[.10,.40,'Ufizi']]},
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
  var W = m.upana, H = m.urefu, P = parts.length ? Math.round(W*0.14) : 0, f = Math.round((W+2*P)/26), L = 'ABC';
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
  if (!/sayansi|biolojia|fizikia|jiografia|maarifa ya jamii/i.test(subject)) return false;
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
  var nini = D[id].nini, parts = nini ? [] : D[id].p.slice().sort(function(){ return Math.random()-0.5; }).slice(0, n);
  var names = n === 2 ? 'A na B' : 'A, B na C', fid = 'mk_' + id + '_' + Date.now();
  q.text = nini ? 'Chunguza mchoro ulio hapa chini, kisha taja janga linaloonyeshwa.' : 'Chunguza mchoro wa ' + D[id].neno + ' ulio hapa chini, kisha taja sehemu zilizoandikwa ' + names + '.';
  exam.figs = exam.figs || {}; exam.figs[fid] = { id:fid, svg:svg(m, parts), model:null, title:nini ? 'Mchoro' : m.jina };
  q.figs = [fid]; q.figOpt = {}; q.figOpt[fid] = { pos:'after', size: m.urefu > m.upana*1.1 ? 'l' : 'f' };
  exam.answerKey += '\n\nSWALI LA MCHORO (Sehemu ' + sec.number + ' ' + (q.roman||'') + ') - linachukua nafasi ya jibu lililoandikwa juu:\n' +
    (nini ? nini : parts.map(function(p,i){ return 'ABC'[i] + ' = ' + p[2]; }).join('\n'));
  return true;
}
function ujumbe(box, t){ var d = document.createElement('div'); d.className = 'mt-warn'; d.textContent = t; box.prepend(d); }
var prev = window.generateMitihani;
if (typeof prev !== 'function') return;
window.generateMitihani = async function(){
  var before = typeof examData !== 'undefined' ? examData : null;
  await prev.apply(this, arguments);
  if (typeof examData === 'undefined' || !examData || examData === before) return;
  try {
    var v = function(i){ return (document.getElementById(i)||{}).value || ''; };
    var warn = document.querySelector('#mt_output .mt-warn');
    var sw = /sayansi|jiografia|maarifa ya jamii|biolojia|fizikia/i.test(v('mt_subject'));
    var sawa = await weka(examData, v('mt_topics'), v('mt_subject'));
    if (sawa) renderExamEditor();
    var box = document.getElementById('mt_output');
    if (warn && sawa) box.prepend(warn);
    if (sw) ujumbe(box, sawa ? 'MCHORO: umewekwa kwenye swali la mwisho.' : 'MCHORO: haukuwekwa; hakuna swali linalolingana na michoro iliyopo.');
  } catch(e) { ujumbe(document.getElementById('mt_output'), 'MCHORO: hitilafu - ' + (e && e.message || 'maktaba-michoro.js haikupatikana')); }
};
})();
