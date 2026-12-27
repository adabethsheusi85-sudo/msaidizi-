/* exam-quality.js — Toleo 3 (mahali pa kasoro; machaguo ya "A:" hayahesabiwi): ukaguzi + historia ya maswali + kutunga upya mara moja ukikataliwa. */
(function(){
'use strict';
if (window.__examQuality) return; window.__examQuality = true;

var clean = function(t){ return String(t||'').split('\n').filter(function(l){ return !/\.{8,}/.test(l); }).join('\n'); };
var words = function(t){ return String(t).toLowerCase().replace(/\(\s*\d+\s*(alama|marks?)\s*\)/g,' ').replace(/[^a-z0-9\u00c0-\u024f]+/g,' ').trim().split(' ').filter(Boolean); };
var stem = function(t){ return clean(t).split(/\n?\s*\bA[.)]\s|\n\s*A\s*:\s/)[0]; };
/* Mahali pa swali: "Sehemu A, swali la 1(ii)" */
function place(sec, si, q, qi){
  var n = String(sec.number || sec.title || (si+1)), m = /^([A-Z])\.(\d+)$/.exec(n);
  var h = /(?:^|—\s*)(\d+)\.\s/.exec(String(sec.heading || ''));
  var base = m ? 'Sehemu ' + m[1] + ', swali la ' + m[2] : 'Sehemu ' + n + (h ? ', swali la ' + h[1] : '');
  return base + (q.roman ? '(' + q.roman + ')' : ', kipengele na. ' + (qi+1));
}
var spot = {};   /* sentensi ya swali -> mahali lilipo */
var nums = function(w){ return w.filter(function(x){ return /\d/.test(x); }).sort().join(','); };
function similar(a, b){
  var A = new Set(a), B = new Set(b), n = 0; A.forEach(function(x){ if (B.has(x)) n++; });
  return n / (A.size + B.size - n || 1);
}

function check(exam){
  var out = [], list = [];
  (exam.sections||[]).forEach(function(sec, si){
    var name = sec.number || sec.title || sec.heading || (si+1), sum = 0;
    (sec.questions||[]).forEach(function(q, qi){
      var marks = parseFloat(q.marks) || 0; sum += marks;
      var where = place(sec, si, q, qi);
      if (!String(q.text||'').trim()) { out.push(where + ': swali ni tupu.'); return; }
      if (!marks) return;                      /* mstari wa maelekezo */
      var t = clean(q.text), w = words(stem(q.text)), full = words(t).join(' ');
      var opts = t.match(/(^|\s)[A-E][.):]\s+[^\n]*?(?=\s+[A-E][.):]\s|\n|$)/g);
      if (opts && /(^|\s)A[.):]\s/.test(t)) {
        var vals = opts.map(function(o){ return words(o.replace(/^\s*[A-E][.):]/,'')).join(' '); });
        if (vals.length < 4) out.push(where + ': chaguo ni ' + vals.length + ' tu.');
        if (new Set(vals).size < vals.length) out.push(where + ': chaguo za majibu zinajirudia.');
      }
      list.forEach(function(p){
        if (p.full === full) out.push(where + ': limerudia swali la ' + p.where + '.');
        else if (w.length >= 5 && p.w.length >= 5 && nums(w) === nums(p.w) && similar(w, p.w) >= 0.75) out.push(where + ': linafanana sana na ' + p.where + '.');
      });
      list.push({ w:w, full:full, where:where });
    });
    var m = /^\s*(\d+)\s*(Marks|Alama)/i.exec(sec.note||'');
    if (m) {
      var want = +m[1], choice = /any|only|\btu\b/i.test(sec.note);
      if (choice ? sum < want : sum !== want) out.push('Sehemu ' + name + ': alama za maswali ni ' + sum + ', zinatakiwa ' + want + '.');
    }
  });
  if (!String(exam.answerKey||'').trim()) out.push('Mwongozo wa majibu haupo.');
  else {
    var q = (String(exam.answerKey).match(/^[ivxl]+\.\s*\?\s*$/gim)||[]).length;
    if (q) out.push('Majibu ' + q + ' hayajawekwa (yanaonyesha "?").');
  }
  return out;
}

/* ---------- Historia: maswali ya mitihani iliyopita (kwenye simu/kompyuta hii) ---------- */
function units(exam){
  var a = [];
  (exam.sections||[]).forEach(function(sec, si){ (sec.questions||[]).forEach(function(q, qi){
    if (!(parseFloat(q.marks) > 0)) return;
    stem(q.text).split('\n').forEach(function(l){
      l = l.replace(/^\s*\(?([ivx]+|[a-z]|\d+)[.)]\s*/i,'').trim();
      if (words(l).length >= 4) { l = l.slice(0,90); a.push(l); spot[l] = place(sec, si, q, qi); }
    });
  }); });
  return a;
}
var hkey = function(g,s){ return 'eq_hist|' + g + '|' + s; };
function load(k){ try { return JSON.parse(localStorage.getItem(k)) || []; } catch(e){ return []; } }
function save(k, a){ try { localStorage.setItem(k, JSON.stringify(a.slice(0,200))); } catch(e){} }
function repeats(exam, hist){
  var h = hist.map(words);
  return units(exam).filter(function(u){
    var w = words(u);
    return h.some(function(p){ return nums(w) === nums(p) && similar(w,p) >= 0.75; });
  });
}
/* Maneno mafupi (kuoanisha, wingi n.k.): neno 1-3 */
function terms(exam){
  var a = [];
  (exam.sections||[]).forEach(function(sec){ (sec.questions||[]).forEach(function(q){
    if (!(parseFloat(q.marks) > 0)) return;
    var t = stem(q.text).replace(/[._]{3,}|\[\s*\]|\(\s*\)/g,' ').trim();
    var w = words(t);
    if (w.length >= 1 && w.length <= 3 && !/\d/.test(t)) a.push(w.join(' '));
  }); });
  return a;
}
/* Kuoanisha (Kiingereza, A.4): badilisha swali hilo PEKEE ikiwa neno limerudiwa au limenakiliwa kwenye mfano */
var termOf = function(q){ return words(String(q.text||'').replace(/\[\s*\]/g,'')).join(' '); };
async function fixMatch(exam, old, ask, cat){
  var sec = (exam.sections||[]).filter(function(x){ return x.number === 'A.4' && /Match the items/i.test(x.heading||''); })[0];
  if (!sec || typeof ask !== 'function') return;
  var items = sec.questions.filter(function(q){ return parseFloat(q.marks) > 0; });
  var banned = old.concat(['waiter']);
  if (!items.some(function(q){ return banned.indexOf(termOf(q)) >= 0; })) return;
  try {
    var raw = await ask('Return ONLY valid JSON: {"pairs":[{"term":"...","def":"..."}],"extra":"..."}. Tanzanian primary-school English matching question: exactly '
      + items.length + ' NEW terms (1-2 words) from the category "' + cat + '", each with one short, clear, different definition, plus one "extra" definition matching none. Do NOT use these terms: '
      + banned.concat(items.map(termOf)).slice(0,80).join(', ') + '.', 1200);
    var j = JSON.parse(String(raw).replace(/```json|```/g,'').trim()), seen = {};
    var pairs = (j.pairs||[]).filter(function(x){
      if (!x || !x.term || !x.def) return false;
      var t = words(x.term).join(' '), d = words(x.def).join(' ');
      if (!t || banned.indexOf(t) >= 0 || seen['t'+t] || seen['d'+d]) return false;
      seen['t'+t] = seen['d'+d] = 1; return true;
    }).slice(0, items.length);
    if (pairs.length < items.length || !j.extra || seen['d' + words(j.extra).join(' ')]) return;
    var defs = pairs.map(function(x){ return String(x.def); }).concat([String(j.extra)]).sort(function(){ return Math.random() - 0.5; });
    var L = 'ABCDEFGH';
    var head = sec.questions.filter(function(q){ return /^LIST B/.test(q.text||''); })[0];
    var keyRe = /(SECTION A\.4\s+\(Q4\)\n)[\s\S]*?(?=\nSECTION B\.5)/;
    if (!head || !keyRe.test(exam.answerKey||'')) return;
    head.text = 'LIST B\n' + defs.map(function(d, i){ return L[i] + '. ' + d; }).join('\n');
    items.forEach(function(q, i){ q.text = pairs[i].term + '   [      ]'; });
    exam.answerKey = exam.answerKey.replace(keyRe, function(m, h){
      return h + pairs.map(function(x, i){ return items[i].roman + '. ' + L[defs.indexOf(String(x.def))] + '  (' + x.term + ')\n'; }).join('');
    });
  } catch(e) { console.log('fixMatch:', e.message); }
}

var CATS = ['places and buildings','tools and their uses','animals and their homes','containers','things in a classroom','means of transport','foods and drinks','sports and games','family relationships','collective nouns','opposites','weather and seasons','parts of the body','occupations'];
window.ExamQuality = { check: check, units: units, repeats: repeats, terms: terms };

/* ---------- Toleo jipya kila unapobonyeza, hata shule na toleo vikiwa vilevile ---------- */
if (typeof window.mtSeedRandom === 'function') {
  var seed = window.mtSeedRandom;
  window.mtSeedRandom = function(school, version, grade, subject){ return seed(school, version + '|' + Date.now(), grade, subject); };
}

var active = null;   /* inajazwa wakati mtihani unatungwa tu */
if (typeof window.callClaude === 'function') {
  var ai = window.callClaude;
  window.callClaude = function(prompt, maxTokens, extra){
    if (active) {
      prompt += '\n\nTOLEO JIPYA NA. ' + active.id + '. Tunga maswali mapya: badilisha dhana ndogo, mifano na namna ya kuuliza. Kila swali lipime jambo tofauti.';
      prompt = prompt.replace('(for example an occupation, or a word from the topics)', '(words from the topics; if the topics do not fix the words, use this category: ' + active.cat + ')');
      if (active.words.length) prompt += '\nDo NOT use any of these words as a term or item (they were in earlier papers): ' + active.words.join(', ') + '.';
      if (active.avoid.length) prompt += '\nMARUFUKU kurudia au kugeuza maneno ya maswali haya:\n- ' + active.avoid.join('\n- ');
    }
    return ai.call(this, prompt, maxTokens, extra);
  };
}
var pick = function(a, n){ return a.slice().sort(function(){ return (Date.now(), crypto.getRandomValues(new Uint8Array(1))[0] - 128); }).slice(0, n); };

function show(box, issues, redone){
  var d = document.createElement('div');
  d.className = 'mt-warn'; d.style.whiteSpace = 'pre-line';
  d.textContent = (redone ? 'Mtihani wa kwanza ulikuwa na kasoro, umetungwa upya.\n' : '') + (issues.length
    ? 'UKAGUZI: HAUJAPITA. Rekebisha kasoro ' + issues.length + ' kabla ya kutumia:\n• ' + issues.slice(0,15).join('\n• ')
    : 'UKAGUZI: hakuna marudio wala kasoro za alama zilizogunduliwa. Bado thibitisha usahihi wa majibu.');
  box.insertBefore(d, box.firstChild);
}

var prev = window.generateMitihani;
if (typeof prev !== 'function') return;
window.generateMitihani = async function(){
  var self = this, args = arguments, box = document.getElementById('mt_output');
  var val = function(id){ var e = document.getElementById(id); return e ? e.value : ''; };
  var key = hkey(val('mt_grade'), val('mt_subject')), hist = load(key);
  var tkey = 'eq_terms|' + key, old = load(tkey), turn = (load('eq_turn')[0] || 0) + 1;
  save('eq_turn', [turn]);
  async function run(avoid){
    var before = typeof examData !== 'undefined' ? examData : null;
    var active_cat = CATS[turn % CATS.length];
    active = { id: Date.now() % 100000, avoid: avoid, words: old.slice(0, 60), cat: active_cat };
    try { await prev.apply(self, args); } finally { active = null; }
    var ok = typeof examData !== 'undefined' && examData && examData !== before && !box.querySelector('.error-box');
    if (!ok) return null;
    var snap = examData;
    await fixMatch(snap, old, ai, active_cat);
    if (typeof renderExamEditor === 'function') renderExamEditor();
    var rep = repeats(examData, hist), issues = check(examData);
    rep.forEach(function(u){ issues.push(spot[u] + ': limetoka kwenye mtihani uliopita: "' + u.slice(0,60) + '"'); });
    var again = terms(examData).filter(function(t){ return old.indexOf(t) >= 0; });
    (examData.sections||[]).forEach(function(sec, si){ (sec.questions||[]).forEach(function(q, qi){
      if (parseFloat(q.marks) > 0 && again.indexOf(termOf(q)) >= 0) issues.push(place(sec, si, q, qi) + ': neno "' + termOf(q) + '" limetoka kwenye mtihani uliopita.');
    }); });
    return { exam: examData, issues: issues, rep: rep, again: again, total: units(examData).length };
  }
  var first = await run(pick(hist, 25));
  if (!first) return;
  var best = first, redone = false;
  var inside = check(first.exam).some(function(x){ return /limerudia|linafanana|chaguo|tupu/.test(x); });
  if (inside || first.again.length >= 3 || (first.rep.length >= 3 && first.rep.length >= first.total * 0.2)) {
    var again = await run(first.rep.concat(units(first.exam)).slice(0,30));
    if (again && again.issues.length < first.issues.length) { best = again; redone = true; }
    examData = best.exam; renderExamEditor();
  }
  show(box, best.issues, redone);
  save(key, units(best.exam).concat(hist));
  save(tkey, terms(best.exam).concat(old));
};
})();
