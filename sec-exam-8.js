/* ============================================================================
   sec-exam-6.js — MITIHANI YA SEKONDARI KWA TEMPLATE YA SOMO (NECTA)            Toleo 7
   Toleo 7: kulinganisha kidato/somo kwa ukarimu (Form 1 = Kidato 1, Historia = History, herufi/nafasi), na ujumbe chini ya kitufe sasa unaonyesha thamani halisi za kidato/somo zisipolingana.
   Toleo 6: Physics Kidato 4 na Business Studies sasa zinapata mistari ya essay (aina 'structured' na 'structured-case-study').
   Toleo 5: kisanduku cha "Mistari ya essay" chini ya kitufe cha Tengeneza (40/60/80/120) na kitufe cha "Tumia" kinachopunguza/kuongeza mistari ya essay kwenye mtihani uliokwisha tengenezwa (bila kutengeneza upya). Aina 'structured' na 'structured-case-study' (Physics Kidato 4, Business Studies) sasa zinapata mistari ya essay. Mengine yote ni kama Toleo 4.
   Toleo 4: Section B (na kila swali la Hisabati) lina sehemu i, ii, iii zenye alama zake; chini ya kila sehemu kuna mistari ya nukta kwa mwanafunzi
   kuandika. Swali la jibu moja (define/explain/describe) = mistari 2-3; swali la majibu mengi (state two...) = (a), (b)... (idadi inatoka kwenye
   maneno ya swali, kukiwa na shaka = jibu moja). Hisabati: sehemu ya kazi chini ya kila sehemu. Section C (essay): mistari 60 (Kidato 1, 2),
   120 (Kidato 4). Idadi zote ziko juu ya faili (LINE_DOTS, ESSAY_LINES, MATH_LINES_PER_MARK). Inahitaji sec-exam-data-2.js.
   Toleo 3: sehemu inaonekana mara tu inapokamilika (si mwisho wa yote), uthibitisho laini wa idadi ya vipengele (hakuna kurudia bila sababu),
   AI inaombwa kufikiri kidogo (haraka zaidi). Inahitaji sec-exam-data-2.js.
   Toleo 2: subira ya kikomo cha maombi (inasubiri na kujaribu tena), pumziko kati ya sehemu, kuendelea sehemu zilizokamilika,
   Kidato 1 na 2 zinatumia FTNA, History ya FTNA imeongezwa. 
   Faili linalojitegemea: HALIBADILISHI msimbo wowote uliopo kwenye index.html.
   Ukiondoa mistari miwili ya <script> (sec-exam-data-2.js na sec-exam-4.js), app inarudi kama ilivyokuwa.
   Linahitaji: sec-exam-data-2.js (templates), na vitu vilivyopo tayari: generateMitihani, callClaude, examData, examMeta,
   mtWarning, mtShowWarning, renderExamEditor, mtNormSchool, mtSeedRandom, mtBuildVariantNote, mtApplySchoolHeader,
   mtRecentSave, currentNgazi, secT (hiari).
   Jinsi linavyofanya kazi:
   - Sekondari tu, na tu Kidato/somo lenye template kwenye sec-exam-data-2.js (sasa: Kidato 4 = CSEE 2022, Kidato 2 = FTNA 2026).
   - Muundo wa mtihani (papers, muda, sehemu, idadi ya maswali, alama) unatoka kwenye template ya somo — hakuna "Question Type"
     ya kuchagua na hakuna format moja ya masomo yote.
   - Kidato/somo lisilo na template (mf. Kidato 1 na 3, Civics/Commerce ya Kidato 2): generateMitihani ya awali inafanya kazi kama kawaida.
   - Primary Exam Generator, Azimio, Andalio, Notes, Firebase na malipo havigusiwi.
   - Practical paper haitengenezwi (inatajwa tu kwenye ujumbe); karatasi ya theory pekee ndiyo inatengenezwa.
   ========================================================================== */
(function(){
'use strict';
if(window.__secExamLoaded) return; window.__secExamLoaded = true;

var D = window.SEC_EXAM_TEMPLATES;
if(!D || !D.templates){ try{ console.warn('sec-exam: sec-exam-data-2.js haijapakia — generateMitihani ya awali inatumika.'); }catch(e){} return; }
/* ---- Vigezo vya mistari ya mwanafunzi (badilisha hapa tu) ---- */
var LINE_DOTS = 80;                                              /* urefu wa mstari wa nukta */
var ESSAY_LINES = { 'Kidato 1':60, 'Kidato 2':60, 'Kidato 4':120, 'default':60 };   /* mistari kwa essay ya Section C */
var ESSAY_OVERRIDE = 0;                                          /* inawekwa na kisanduku cha app; 0 = tumia ESSAY_LINES */
var MATH_LINES_PER_MARK = 2;                                     /* sehemu ya kazi ya Hisabati: mistari kwa kila alama ya swali */
var ESSAY_TYPES = ['essay','essay-or-structured','structured-essay','essay-structured-composition','structured','structured-case-study'];
var prev = window.generateMitihani;
if(typeof prev !== 'function'){ try{ console.warn('sec-exam: generateMitihani haipo.'); }catch(e){} return; }

function $(id){ return document.getElementById(id); }
function en(sw, e){ try{ return (typeof secT === 'function') ? secT(sw, e) : e; }catch(x){ return e; } }

/* ---------- Kutafuta template ---------- */
var INDEX = {};
/* Toleo 7: majina ya kidato/somo yanalinganishwa bila kujali herufi kubwa/ndogo, nafasi, "Form 1"/"Kidato cha 1", na majina mbadala ya somo (mf. "Historia" = History). */
function normS(s){ return String(s||'').toLowerCase().replace(/\s+/g,' ').trim(); }
var SUBJ_ALIAS = { 'historia':'history', 'historia ya tanzania':'historia ya tanzania na maadili', 'historia ya tanzania & maadili':'historia ya tanzania na maadili', 'hist':'history' };
function subjKey(s){ var n = normS(s); return SUBJ_ALIAS[n] || n; }
function gradeKey(g){ var m = /(\d+)/.exec(String(g||'')); return m ? ('Kidato ' + m[1]) : String(g||'').trim(); }
Object.keys(D.templates).forEach(function(k){ var t = D.templates[k]; INDEX[String(t.level).toLowerCase() + '|' + subjKey(t.appSubject)] = k; });
function isSecondary(){ try{ return currentNgazi === 'sekondari'; }catch(e){ return false; } }
function templateFor(grade, subject){
  if(!isSecondary()) return null;
  var level = D.formLevel[gradeKey(grade)] || D.formLevel[grade]; if(!level) return null;
  var id = INDEX[level + '|' + subjKey(subject)];
  return id ? D.templates[id] : null;
}
function theoryPaper(tpl){ var ps = tpl.rubric.papers, i; for(i=0;i<ps.length;i++) if(ps[i].kind === 'theory') return ps[i]; return null; }

/* ---------- Lugha na lebo ---------- */
var LBL = {
  en:{ section:'SECTION', marks:'Marks', time:'TIME', total:'TOTAL MARKS', hours:'Hours', minutes:'Minutes', questions:'QUESTIONS', form:'FORM',
       all:'Answer all questions', choose:function(n){ return 'Answer any ' + num(n,'en') + ' (' + n + ') question' + (n>1?'s':'') + ' only'; } },
  sw:{ section:'SEHEMU', marks:'Alama', time:'MUDA', total:'JUMLA YA ALAMA', hours:'Saa', minutes:'Dakika', questions:'MASWALI', form:'KIDATO',
       all:'Jibu maswali yote', choose:function(n){ return 'Jibu maswali ' + num(n,'sw') + ' (' + n + ') tu'; } }
};
function num(n, l){ var e=['zero','one','two','three','four','five'], s=['sifuri','moja','mbili','matatu','manne','matano']; return (l==='sw'?s:e)[n] || String(n); }
var ROM = ['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv','xv','xvi','xvii','xviii','xix','xx'];
function roman(i){ return ROM[i] || String(i+1); }
function gradeLabel(grade, l){ var m = /(\d+)/.exec(grade||''); var r = ['','I','II','III','IV','V','VI']; return m ? (l==='sw' ? ('KIDATO ' + m[1]) : ('FORM ' + r[+m[1]])) : String(grade||'').toUpperCase(); }
function timeText(min, l){
  if(!min) return ''; var h = Math.floor(min/60), m = min % 60, L = LBL[l];
  return l==='sw' ? (L.hours + ' ' + h + (m ? (' ' + L.minutes + ' ' + m) : '')) : (h + ' ' + L.hours + (m ? (' ' + m + ' ' + L.minutes) : ''));
}

/* ---------- Mpango wa mada (uzito wa ToS pale mada za mwalimu zinapolingana) ---------- */
var STOP = /^(and|the|of|for|with|from|into|their|using|use|demonstrate|demonstrating|understanding|mastery|basic|different|various|concepts?|principles?|about|that|this|are|its|kwa|na|ya|wa|za|katika|kuhusu)$/;
function toks(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\s]/g,' ').split(/\s+/).filter(function(w){ return w.length >= 4 && !STOP.test(w); }); }
function tosRows(tpl){
  var t = tpl.tableOfSpecifications;
  if(t.unit === 'topic'){ var tb = t.tables[0]; return (tb ? tb.rows : []).map(function(r){ return { name:r.topic, w:r.weightPercent }; }); }
  return t.rows.map(function(r){ return { name:r.competence, w:r.weightPercent }; });
}
function planTopics(tpl, text){
  var mine = String(text||'').split(/^\s*\[/.test(String(text||'')) ? /\n+/ : /[\n,;]+/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 1; });
  var rows = tosRows(tpl), out = [], matchedAny = false;
  mine.forEach(function(tp){
    var tk = toks(tp.replace(/^\[[^\]]*\]\s*/,'')), best = 0, hit = [];
    rows.forEach(function(r){
      var rk = toks(r.name), c = 0; tk.forEach(function(w){ if(rk.indexOf(w) >= 0) c++; });
      if(c > best){ best = c; hit = [r]; } else if(c === best && c > 0){ hit.push(r); }
    });
    var w = null;
    if(best > 0){ matchedAny = true; w = hit.reduce(function(a,r){ return a + (r.w || 0); }, 0) / hit.length; }
    out.push({ name:tp, w:w });
  });
  var known = out.filter(function(o){ return o.w != null; });
  var avg = known.length ? known.reduce(function(a,o){ return a + o.w; }, 0) / known.length : 1;
  out.forEach(function(o){ if(o.w == null) o.w = avg; });
  var sum = out.reduce(function(a,o){ return a + o.w; }, 0) || 1;
  out.forEach(function(o){ o.p = Math.round(o.w / sum * 100); });
  return { list: out, weighted: matchedAny };
}
function planText(plan){
  if(!plan.list.length) return '';
  return (plan.weighted ? 'Spread the questions across these topics roughly in proportion to the weights (weights come from the official Table of Specifications where a topic matched; otherwise an average weight is used):\n'
                        : 'Spread the questions evenly across these topics:\n') +
    plan.list.map(function(o){ return '- ' + o.name + (plan.weighted ? ' (about ' + o.p + '%)' : ''); }).join('\n');
}

/* ---------- Maelezo ya aina za maswali (kwa AI tu — si chaguo la mwalimu) ---------- */
var QT = {
  'multiple-choice':'a multiple-choice question made of {n} items, each with options A, B, C and D and exactly one correct answer ({e} mark each)',
  'matching':'a matching-items question with {n} items: List A has {n} items, List B has exactly {n} lettered options (A, B, C, ...), one correct match per item ({e} mark each)',
  'short-answer':'a short-answer question worth {m} marks, made of sub-parts (key "parts"), each with its own "marks" that add up to exactly {m}; every part is one short task such as "Define ...", "State two ..." or "Explain ..."',
  'essay':'an essay question worth {m} marks (may have parts whose marks add up to exactly {m})',
  'structured':'a structured question worth {m} marks, with parts (a), (b), (c) ... whose marks add up to exactly {m}',
  'essay-or-structured':'an essay or structured question worth {m} marks (parts, if any, add up to exactly {m})',
  'structured-essay':'a structured essay question worth {m} marks (parts add up to exactly {m})',
  'essay-structured-composition':'an essay, structured or composition question worth {m} marks',
  'structured-case-study':'a structured question based on a short case study or project, worth {m} marks (parts add up to exactly {m})',
  'problem-solving':'a problem-solving / recording-of-transactions question worth {m} marks (parts add up to exactly {m})',
  'unspecified':'a question worth {m} marks (parts, if any, add up to exactly {m})'
};
function isMath(tpl){ return /^(041|043)$/.test(String(tpl.subjectCode)); }
function usesParts(tpl, q){ return !q.items && (isMath(tpl) || q.type === 'short-answer'); }
function qDesc(q, tpl){
  var t = (tpl && isMath(tpl) && !q.items) ? 'a mathematics question worth {m} marks, made of 2 to 4 sub-parts (key "parts"), each with its own "marks" that add up to exactly {m}' : (QT[q.type] || QT.unspecified);
  return t.replace(/\{n\}/g, q.items).replace(/\{e\}/g, q.marksEach).replace(/\{m\}/g, q.marks);
}

/* ---------- JSON ya AI ---------- */
function parseJson(raw){
  var s = String(raw||'').replace(/```json|```/g,'').trim(), i = s.indexOf('{'), j = s.lastIndexOf('}');
  if(i >= 0 && j > i) s = s.slice(i, j+1);
  try{ return JSON.parse(s); }catch(e){}
  try{ if(typeof mtEscapeControlChars === 'function') return JSON.parse(mtEscapeControlChars(s)); }catch(e){}
  return null;
}
function validSection(sp, data, tpl){
  /* Laini: rudia ombi tu kama JSON haisomeki au swali zima halipo. Vipengele pungufu/vilivyozidi vinashughulikiwa bila kurudia. */
  if(!data || !Array.isArray(data.questions) || data.questions.length < sp.questions.length) return false;
  for(var i=0;i<sp.questions.length;i++){
    var q = sp.questions[i], d = data.questions[i];
    if(!d) return false;
    if(q.items){ if(!Array.isArray(d.items) || !d.items.length) return false; }
    else if(usesParts(tpl, q)){ if(!Array.isArray(d.parts) || !d.parts.length) { if(!String(d.text||'').trim()) return false; } }
    else if(!String(d.text||'').trim()) return false;
  }
  return true;
}

/* ---------- Prompt ya sehemu moja ---------- */
function sectionPrompt(tpl, paper, sp, ctx){
  var A = D.appendix, verbs = Object.keys(A.bloomVerbs).map(function(k){ return k + ': ' + A.bloomVerbs[k].slice(0,7).join(', '); }).join('; ');
  var spec = sp.questions.map(function(q){ return 'Question ' + q.no + ': ' + qDesc(q, tpl); }).join('\n');
  var schema = '{"questions":[' + sp.questions.map(function(q){
    if(q.type === 'multiple-choice') return '{"no":' + q.no + ',"instruction":"short instruction","items":[{"text":"stem\\nA. ...\\nB. ...\\nC. ...\\nD. ...","answer":"B"}]}';
    if(q.type === 'matching') return '{"no":' + q.no + ',"instruction":"short instruction that also lists ALL List B options as A. ... B. ...","items":[{"text":"List A item","answer":"C"}]}';
    if(usesParts(tpl, q)) return '{"no":' + q.no + ',"parts":[{"text":"one part, no numbering, no marks in the text","marks":2}],"answer":"marking guide labelled i, ii, iii with the marks of each part"}';
    return '{"no":' + q.no + ',"text":"full question text (use \\n for new lines)","answer":"marking guide that allocates the marks"}';
  }).join(',') + ']}';
  var langLine = ctx.lang === 'sw' ? 'Write everything in clear, standard Kiswahili (sanifu).' : 'Write everything in clear English.';
  var math = /Mathematics|Hisabati/i.test(tpl.subjectName) ? '\nUse plain-text mathematical notation (for example x^2, 3/4, sqrt(x)); do not use LaTeX; do not depend on diagrams.' : '\nDo not refer to diagrams, graphs or tables that are not written out in the question itself.';
  var seen = ctx.seen.length ? ('\nDo NOT repeat or paraphrase these questions already set in this paper:\n- ' + ctx.seen.slice(-25).join('\n- ')) : '';
  return 'You are a NECTA-style examination setter in Tanzania. Set SECTION ' + sp.id + ' of the ' + tpl.subjectName + ' examination for ' + ctx.gradeLabel + '.\n' +
    'The paper format is fixed by the official examination format (' + D.levelLabels[String(tpl.level).toLowerCase()] + ', subject ' + tpl.subjectCode + '). Follow it exactly: do not add, remove or merge questions and do not change the marks.\n\n' +
    'THIS SECTION (' + sp.marks + ' marks):\n' + spec + '\n\n' +
    'TOPICS THE TEACHER HAS TAUGHT (questions must come only from these):\n' + ctx.topics + '\n' + (ctx.plan ? (ctx.plan + '\n') : '') + '\n' +
    'QUALITY RULES: use only accurate subject knowledge; never invent statistics, dates, names or quotations; use Tanzanian and African contexts where suitable; ' +
    'start each question with a clear action verb (for example ' + verbs + '); avoid vague words such as ' + A.vagueWordsToAvoid.slice(0,10).join(', ') + ' and phrases such as "Write short notes". ' +
    'For questions made of "parts", put each part\'s marks only in its "marks" field (they must add up exactly to the question marks) and do NOT write marks, letters or numbers such as (a), (b), i, ii inside the part text: the system adds the numbering, the marks and the answer lines. Any other question that has sub-questions should label them (a), (b), (c) with marks in brackets adding up exactly to the question marks. Essay questions: write only the question itself.' + math + '\n' + langLine + seen + '\n\n' +
    'Reply with JSON ONLY (no markdown fences, no extra text) in exactly this shape, with one entry per question in the order above:\n' + schema + '\nMake sure the JSON is valid.';
}

/* ---------- Kuomba AI kwa subira (kikomo cha maombi / 429) ---------- */
var WAITS = [12000, 25000, 40000];
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function isLimit(err){ var m = String((err && err.message) || ''); return /kikomo|429|rate|limit|too many/i.test(m); }
async function ask(prompt, maxTok, progress){
  var i = 0;
  while(true){
    try{ return await callClaude(prompt, maxTok, { reasoning_effort:'low' }); }
    catch(err){
      if(!isLimit(err) || i >= WAITS.length) throw err;
      var sec = Math.round(WAITS[i] / 1000); i++;
      for(var left = sec; left > 0; left--){
        if(progress) progress(null, null, null, en('Kikomo cha maombi — inasubiri sekunde ', 'Rate limit reached — waiting seconds: ') + left);
        await sleep(1000);
      }
    }
  }
}

/* ---------- Mistari ya mwanafunzi ---------- */
var DOTS = new Array(LINE_DOTS + 1).join('.'), SLOT = new Array(LINE_DOTS - 3).join('.');
function linesBlock(n){ var a = [], i; for(i = 0; i < n; i++) a.push(DOTS); return a.join('\n'); }
function slotsBlock(n, per){ var a = [], i, k; for(i = 0; i < n; i++){ a.push('(' + String.fromCharCode(97 + i) + ') ' + SLOT); for(k = 1; k < per; k++) a.push(DOTS); } return a.join('\n'); }
var NUMW = { two:2, three:3, four:4, five:5, six:6, '2':2, '3':3, '4':4, '5':5, '6':6, mbili:2, mawili:2, matatu:3, mitatu:3, watatu:3, manne:4, minne:4, wanne:4, matano:5, mitano:5, watano:5, sita:6 };
var SHORT_V = /^(state|list|mention|name|identify|give|write down|taja|orodhesha|toa|andika|bainisha)$/i;
var VERB_RX = new RegExp('\\b(state|list|mention|name|identify|give|write down|outline|explain|describe|discuss|justify|taja|orodhesha|toa|andika|bainisha|eleza|fafanua|jadili)\\b[^.?;:]{0,45}?\\b(two|three|four|five|six|[2-6]|mbili|mawili|matatu|mitatu|watatu|manne|minne|wanne|matano|mitano|watano|sita)\\b', 'i');
/* Idadi ya majibu inatoka kwenye maneno ya swali; kukiwa na shaka = jibu moja. */
function detectCount(text){ var m = VERB_RX.exec(String(text||'')); if(!m) return { n:1, short:false }; return { n: NUMW[m[2].toLowerCase()] || 1, short: SHORT_V.test(m[1]) }; }
function buildSingle(tpl, q, d, ctx, warns){
  var lang = ctx.lang;
  if(usesParts(tpl, q)){
    var parts = (Array.isArray(d.parts) ? d.parts : []).filter(function(p){ return p && String(p.text||'').trim(); });
    if(!parts.length && String(d.text||'').trim()) parts = [{ text: d.text, marks: q.marks }];
    var sum = 0, bad = false;
    parts.forEach(function(p){ var m = parseFloat(p.marks); if(isFinite(m) && m > 0) sum += m; else bad = true; });
    if(bad || sum !== q.marks) warns.push('Question ' + q.no + ': part marks do not add up to ' + q.marks + ' — please check.');
    var math = isMath(tpl), work = q.marks * MATH_LINES_PER_MARK;
    var out = parts.map(function(p, k){
      var pm = parseFloat(p.marks), has = isFinite(pm) && pm > 0, body;
      var head = roman(k) + '. ' + String(p.text).replace(/^\s*(\(?[a-z]\)|\(?[ivx]+\)?[.)])\s*/i, '').trim() + (has ? ' (' + pm + ' ' + (lang === 'sw' ? 'alama' : 'marks') + ')' : '');
      if(math){ var n = (sum > 0 && has) ? Math.round(work * pm / sum) : Math.round(work / parts.length); body = linesBlock(Math.max(2, n)); }
      else { var c = detectCount(p.text); body = c.n >= 2 ? slotsBlock(c.n, c.short ? 1 : 2) : linesBlock((has ? pm : 2) <= 2 ? 2 : 3); }
      return head + '\n' + body;
    });
    return { text: out.join('\n\n'), seen: parts[0] ? String(parts[0].text) : '' };
  }
  var t = String(d.text||'').trim();
  if(ESSAY_TYPES.indexOf(q.type) >= 0) t += '\n\n' + linesBlock(ESSAY_OVERRIDE || ESSAY_LINES[ctx.grade] || ESSAY_LINES['default']);
  return { text: t, seen: t };
}

/* ---------- Kutengeneza sehemu moja ---------- */
async function genSection(tpl, paper, sp, ctx, progress){
  var data = null, tries = 0, warn = '';
  while(tries < 2){
    tries++;
    var raw = await ask(sectionPrompt(tpl, paper, sp, ctx), sp.questions.length > 4 ? 4600 : 3800, progress);
    data = parseJson(raw);
    if(validSection(sp, data, tpl)) { warn = ''; break; }
    warn = 'Section ' + sp.id + ' did not come back complete; please check it or press Generate again.';
    if(!data) data = null;
  }
  if(!data || !Array.isArray(data.questions)) throw new Error('Section ' + sp.id + ' failed');
  var L = LBL[ctx.lang], rows = [], ans = [], shortW = [];
  sp.questions.forEach(function(q, qi){
    var d = data.questions[qi] || {};
    if(q.items){
      rows.push({ roman:'', text: q.no + '. ' + String(d.instruction||'').trim(), marks:0 });
      ans.push('Question ' + q.no);
      if((d.items||[]).length < q.items) shortW.push('Question ' + q.no + ' has ' + (d.items||[]).length + ' of ' + q.items + ' items — add the missing ones manually or press Generate again.');
      (d.items||[]).slice(0, q.items).forEach(function(it, k){
        rows.push({ roman: roman(k), text: String(it.text||'').trim(), marks: q.marksEach });
        ans.push(roman(k) + '. ' + String(it.answer||'?').trim().toUpperCase().slice(0,3));
        ctx.seen.push(String(it.text||'').split('\n')[0].slice(0,80));
      });
    } else {
      var bs = buildSingle(tpl, q, d, ctx, shortW);
      rows.push({ roman: String(q.no), text: bs.text, marks: q.marks });
      ans.push('Question ' + q.no + ' (' + q.marks + ' ' + L.marks.toLowerCase() + ')\n' + String(d.answer||'').trim());
      ctx.seen.push(String(bs.seen||'').replace(/\s+/g,' ').slice(0,80));
    }
  });
  var rule = sp.answerRule === 'all' ? L.all : L.choose(sp.choose);
  var extra = (sp.compulsoryQuestions ? (ctx.lang==='sw' ? ' (swali la kwanza ni la lazima)' : ' (the first question is compulsory)') : '');
  var sec = (sp.id === '-')
    ? { heading: L.questions + ' ' + sp.questions[0].no + '–' + sp.questions[sp.questions.length-1].no, note: sp.marks + ' ' + L.marks, questions: rows }
    : { number: sp.id, label: L.section, title: '', note: sp.marks + ' ' + L.marks + ' — ' + rule + extra, questions: rows };
  var head = (sp.id === '-') ? L.questions : (L.section + ' ' + sp.id);
  return { sec: sec, key: head + '\n' + ans.join('\n'), warn: (warn ? warn + ' ' : '') + shortW.join(' ') };
}

/* ---------- Kichwa na maelekezo (yanatokana na rubric ya PDF, si ubunifu) ---------- */
function buildHeader(tpl, paper, grade, lang, subjectLabel){
  var L = LBL[lang], ids = paper.sections.filter(function(s){ return s.id !== '-'; }).map(function(s){ return s.id; });
  var lines = [ subjectLabel.toUpperCase(), gradeLabel(grade, lang) + '     ' + L.time + ': ' + timeText(paper.durationMinutes, lang).toUpperCase() + '     ' + L.total + ': ' + paper.totalMarks ];
  var ins = [];
  if(lang === 'sw'){
    if(ids.length) ins.push('Karatasi hii ina sehemu ' + ids.join(', ') + ' zenye jumla ya maswali ' + paper.questionsTotal + '.');
    paper.sections.forEach(function(s){
      if(s.id === '-') return;
      ins.push('Sehemu ' + s.id + ': ' + (s.answerRule === 'all' ? 'jibu maswali yote' : 'jibu maswali ' + num(s.choose,'sw') + ' (' + s.choose + ') tu' + (s.compulsoryQuestions ? ', swali la kwanza ni la lazima' : '')) + ' (alama ' + s.marks + ').');
    });
    if(!ids.length) ins.push('Jibu maswali yote.');
  } else {
    if(ids.length) ins.push('This paper consists of sections ' + ids.join(', ') + ' with a total of ' + paper.questionsTotal + ' questions.');
    paper.sections.forEach(function(s){
      if(s.id === '-') return;
      ins.push('Section ' + s.id + ': ' + (s.answerRule === 'all' ? 'answer all questions' : 'answer ' + num(s.choose,'en') + ' (' + s.choose + ') question' + (s.choose>1?'s':'') + (s.compulsoryQuestions ? '; the first question is compulsory' : '')) + ' (' + s.marks + ' marks).');
    });
    if(!ids.length) ins.push('Answer all questions. Each question carries ' + paper.sections[0].questions[0].marks + ' marks.');
  }
  var notes = (tpl.rubric.notesFromPdf || []).join(' ');
  if(/mathematical tables/i.test(notes)) ins.push(lang==='sw' ? 'Majedwali ya hisabati na kikokotoo kisichopangika vinaruhusiwa.' : 'Mathematical tables and non-programmable calculators may be used.');
  else if(/calculator/i.test(notes)) ins.push(lang==='sw' ? 'Kikokotoo kisichopangika kinaruhusiwa.' : 'Non-programmable calculators may be used.');
  return { lines: lines, instructions: ins, assessorTable: false };
}

/* ---------- Kujenga mtihani mzima ---------- */
var RES = null;   /* sehemu zilizokamilika: zikikatika katikati, kubonyeza tena kunaendelea pale ulipoishia */
function assemble(tpl, paper, grade, lang, subjectLabel, done){
  return {
    header: buildHeader(tpl, paper, grade, lang, subjectLabel),
    examTitle: subjectLabel.toUpperCase() + ' — ' + gradeLabel(grade, lang),
    sections: done.map(function(x){ return x.sec; }),
    answerKey: done.map(function(x){ return x.key; }).join('\n\n')
  };
}
async function buildExam(tpl, grade, subject, topics, progress, key, onPartial){
  var paper = theoryPaper(tpl); if(!paper) throw new Error('Template haina theory paper');
  var lang = tpl.language === 'sw' ? 'sw' : 'en';
  var sl = (typeof secSubj === 'function') ? secSubj(subject) : subject;
  var subjectLabel = lang === 'sw' ? subject : (sl && sl !== subject ? sl : tpl.subjectName);
  if(lang === 'en' && /^Hisabati$/i.test(subject)) subjectLabel = 'Mathematics';
  var plan = planTopics(tpl, topics);
  if(!RES || RES.key !== key) RES = { key: key, done: [], seen: [], warns: [] };
  var ctx = { grade: grade, lang: lang, topics: topics, plan: planText(plan), gradeLabel: gradeLabel(grade, lang === 'sw' ? 'sw' : 'en'), seen: RES.seen };
  var i, sp;
  if(RES.done.length && onPartial) onPartial(assemble(tpl, paper, grade, lang, subjectLabel, RES.done));
  for(i = RES.done.length; i < paper.sections.length; i++){
    sp = paper.sections[i];
    if(progress) progress(sp.id === '-' ? '' : sp.id, i, paper.sections.length);
    if(i > 0) await sleep(1500);   /* nafasi kidogo kati ya maombi */
    var r = await genSection(tpl, paper, sp, ctx, progress);
    RES.done.push(r); if(r.warn) RES.warns.push(r.warn);
    if(onPartial && i < paper.sections.length - 1) onPartial(assemble(tpl, paper, grade, lang, subjectLabel, RES.done));
  }
  var warns = RES.warns.slice();
  var others = tpl.rubric.papers.filter(function(p){ return p.kind !== 'theory'; });
  if(others.length) warns.push('Note: the format also has ' + others.map(function(p){ return p.id + ' ' + p.name; }).join(', ') + ' — only the theory paper is generated here.');
  var exam = assemble(tpl, paper, grade, lang, subjectLabel, RES.done);
  RES = null;
  return { exam: exam, warning: warns.join(' ') };
}

/* ---------- Kitufe cha Tengeneza Mtihani (wrapper) ---------- */
async function runTemplate(tpl, grade, subject){
  var topics = ($('mt_topics').value || '').trim();
  var school = mtNormSchool(($('mt_school') || {}).value);
  var version = (($('mt_version') || {}).value) || '';
  var btn = $('mt_btn'), output = $('mt_output'), copyBtn = $('mt_copyBtn'), printBtn = $('mt_printBtn'), docxBtn = $('mt_docxBtn'), bankBtn = $('mt_bankBtn');
  if(!topics){ output.innerHTML = '<div class="error-box">Tafadhali jaza mada zilizofundishwa.</div>'; return; }
  var label = btn.textContent, restore = null;
  btn.disabled = true; btn.textContent = 'Inatengeneza...';
  [copyBtn, printBtn, docxBtn, bankBtn].forEach(function(b){ if(b) b.classList.add('hidden'); });
  output.innerHTML = '<div class="loading"><span id="sx_prog">' + en('Inatengeneza mtihani', 'Generating the exam') + '</span><br><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>';
  var lastP = '';
  function banner(){ return '<div class="loading" id="sx_banner" style="padding:10px 0"><span id="sx_prog">' + lastP + '</span><br><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>'; }
  function progress(id, i, n, msg){
    if(!msg) lastP = en('Inatengeneza sehemu ', 'Generating section ') + (id || (i+1)) + ' (' + (i+1) + '/' + n + ')…';
    var el = $('sx_prog'); if(el) el.textContent = msg || lastP;
  }
  function onPartial(exam){
    examData = exam; mtApplySchoolHeader(examData, school, version);
    renderExamEditor();
    output.insertAdjacentHTML('afterbegin', banner());
  }
  try{
    mtWarning = '';
    try{ localStorage.setItem('mt_school', school); }catch(e){}
    if(school || version) restore = mtSeedRandom(school, version, grade, subject);
    window.MT_VARIANT_NOTE = mtBuildVariantNote(school, version, grade, subject);
    window.MT_AI_USED = false;
    var r = await buildExam(tpl, grade, subject, topics, progress, [tpl.id, grade, subject, topics, school, version].join('|'), onPartial);
    examData = r.exam; mtWarning = r.warning || '';
    mtApplySchoolHeader(examData, school, version);
    if(window.MT_AI_USED) mtRecentSave(grade, subject, examData);
    $('mt_headLabel').textContent = examData.examTitle || subject;
    renderExamEditor(); mtShowWarning();
    [copyBtn, printBtn, docxBtn].forEach(function(b){ if(b) b.classList.remove('hidden'); });
    try{ examMeta = { darasa: grade, somo: subject, mada: topics }; if(bankBtn) bankBtn.classList.remove('hidden'); }catch(e){}
  }catch(err){
    var keepHtml = (RES && RES.done.length) ? output.innerHTML.replace(/<div class="loading" id="sx_banner"[\s\S]*?<\/div>/, '') : '';
    output.innerHTML = '<div class="error-box">Samahani, imeshindikana kutengeneza mtihani (' + String((err && err.message) || '').replace(/</g,'&lt;') + '). Jaribu tena.' + (RES && RES.done.length ? '<br>' + en('Sehemu zilizokamilika zimehifadhiwa na zinaonekana hapa chini — bonyeza "Tengeneza Mtihani" tena kuendelea.', 'Completed sections are kept and shown below — press "Generate" again to continue.') : '') + '</div>' + keepHtml;
  }finally{
    if(restore) restore();
    window.MT_VARIANT_NOTE = ''; window.MT_AI_USED = false;
    btn.disabled = false; btn.textContent = label;
  }
}

window.generateMitihani = async function(){
  var g = $('mt_grade'), s = $('mt_subject');
  var tpl = (g && s) ? templateFor(g.value, s.value) : null;
  if(!tpl) return prev.apply(this, arguments);
  return runTemplate(tpl, g.value, s.value);
};

/* ---------- Ujumbe mdogo chini ya kitufe: format inayotumika ---------- */
var lastNote = null;
function noteText(){
  if(!isSecondary()) return '';
  var g = $('mt_grade'), s = $('mt_subject'); if(!g || !s) return '';
  var tpl = templateFor(g.value, s.value);
  if(!tpl) return en('Hakuna format ya NECTA kwa Kidato/somo hili kwenye faili za chanzo — jenereta ya kawaida inatumika.', 'No NECTA format for this form/subject in the source files — the standard generator is used.') + ' [kidato="' + g.value + '", somo="' + s.value + '"' + (isSecondary() ? '' : ', ngazi=' + (function(){ try{ return currentNgazi; }catch(e){ return '?'; } })()) + ']';
  var tos = tpl.status.tableOfSpecifications;
  return en('Format ya NECTA inayotumika: ', 'NECTA format in use: ') + D.levelLabels[String(tpl.level).toLowerCase()] + ' — ' + tpl.subjectCode + ' ' + tpl.subjectName +
    (tos === 'verified-from-pdf' ? '' : en(' (ToS imepangwa kwa idadi — haijathibitishwa kikamilifu)', ' (ToS aligned by count — not fully verified)'));
}
function updateNote(){
  try{
    var btn = $('mt_btn'); if(!btn) return;
    var el = $('sec_tpl_note');
    if(!el){ el = document.createElement('div'); el.id = 'sec_tpl_note'; el.style.cssText = 'font-size:12px;margin-top:8px;opacity:.85;line-height:1.4;'; btn.parentNode.insertBefore(el, btn.nextSibling); }
    var t = noteText(); if(t === lastNote) return; lastNote = t; el.textContent = t; el.style.display = t ? '' : 'none';
  }catch(e){}
}

/* ---------- Mistari ya essay: kisanduku + kitufe cha kurekebisha mtihani uliokwisha ---------- */
function resizeEssayLines(n){
  var changed = 0;
  try{
    (examData.sections || []).forEach(function(sec){
      (sec.questions || []).forEach(function(q){
        var t = String(q.text || ''), ls = t.split('\n'), end = ls.length, st;
        while(end > 0 && /^\.{20,}$/.test(ls[end-1].trim())) end--;
        st = end;
        if(ls.length - st >= 15){                    /* mfululizo mrefu wa mistari = essay */
          var out = ls.slice(0, st), i; for(i = 0; i < n; i++) out.push(DOTS);
          q.text = out.join('\n'); changed++;
        }
      });
    });
  }catch(e){}
  return changed;
}
function addEssayControl(){
  try{
    var note = $('sec_tpl_note'); if(!note || $('sec_essay_ctl')) return;
    var w = document.createElement('div'); w.id = 'sec_essay_ctl';
    w.style.cssText = 'font-size:13px;margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;';
    w.innerHTML = '<span>' + en('Mistari ya essay:', 'Essay lines:') + '</span>' +
      '<select id="sec_essay_sel" style="padding:4px;"><option value="0">' + en('Kawaida', 'Default') + '</option><option value="30">30</option><option value="40">40</option><option value="60">60</option><option value="80">80</option><option value="100">100</option><option value="120">120</option></select>' +
      '<button type="button" id="sec_essay_btn" style="padding:4px 10px;">' + en('Tumia kwenye mtihani huu', 'Apply to this exam') + '</button><span id="sec_essay_msg"></span>';
    note.parentNode.insertBefore(w, note.nextSibling);
    $('sec_essay_sel').addEventListener('change', function(){ ESSAY_OVERRIDE = parseInt(this.value, 10) || 0; });
    $('sec_essay_btn').addEventListener('click', function(){
      var n = parseInt($('sec_essay_sel').value, 10) || 0, m = $('sec_essay_msg');
      if(!n){ m.textContent = en('Chagua idadi ya mistari kwanza.', 'Pick a number of lines first.'); return; }
      if(typeof examData === 'undefined' || !examData || !examData.sections){ m.textContent = en('Tengeneza mtihani kwanza.', 'Generate an exam first.'); return; }
      var c = resizeEssayLines(n);
      if(c){ renderExamEditor(); m.textContent = en('Imekamilika: mistari ' + n, 'Done: ' + n + ' lines'); }
      else m.textContent = en('Hakuna essay iliyopatikana.', 'No essay found.');
    });
  }catch(e){}
}

function boot(){
  updateNote(); addEssayControl();
  ['mt_grade','mt_subject'].forEach(function(id){ var el = $(id); if(el) el.addEventListener('change', function(){ setTimeout(updateNote, 30); }); });
  setInterval(function(){ try{ if(currentView === 'mitihani'){ updateNote(); addEssayControl(); } }catch(e){} }, 1000);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

window.SecExam = { version:4, _setWaits:function(a){ WAITS = a; }, templateFor:templateFor, planTopics:planTopics, templates:D.templates };
})();
