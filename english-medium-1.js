/* english-medium-1.js — English Medium kwa Azimio la Kazi na Andalio la Somo (Shule ya Msingi: Awali–Darasa la 7)
   ------------------------------------------------------------------------------------------------
   - Hakuna AI, hakuna API key, hakuna gharama: tafsiri inatoka kwenye jedwali la ndani (english-medium-data-1.js).
   - Component huru: haibadilishi JSON ya asili (MTAALA_TIE), wala Internal Generators. Inatoa NAKALA iliyotafsiriwa.
   - Kuzima: weka  window.MS_EM_DISABLED = true  (au ondoa <script> mbili za faili hili); mfumo unarudi kama ulivyokuwa.
   - Kiswahili Medium: kila kitu kinarudisha thamani ileile ya asili (hakuna mabadiliko).
   - Masomo yasiyotafsiriwa: Kiswahili, Kusoma, Kuandika, Kifaransa, Kiarabu, Kichina (yanabaki kama yalivyo);
     English/Kiingereza: maudhui yanabaki Kiingereza, lakini lebo za hati zinakuwa Kiingereza. */
(function(){
  'use strict';
  var D = window.MS_EM_DATA || null;
  var LS_MED = 'ms_medium';
  var cacheMem = {};            // key -> { rec, missing }
  var cacheStore = null;        // nakala ya localStorage (rec zilizotafsiriwa)
  var LS_CACHE = null;

  function off(){ return window.MS_EM_DISABLED === true || !D || !D.tr; }
  function hash(s){ var h = 5381; for(var i = 0; i < s.length; i++){ h = ((h << 5) + h + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }
  function init(){
    if(off()) return;
    LS_CACHE = 'ms_em_cache_' + D.version + '_' + hash(JSON.stringify(D.tr));
    try{ cacheStore = JSON.parse(localStorage.getItem(LS_CACHE) || '{}') || {}; }catch(e){ cacheStore = {}; }
  }
  function saveStore(){ try{ localStorage.setItem(LS_CACHE, JSON.stringify(cacheStore)); }catch(e){} }

  function medium(){ try{ return localStorage.getItem(LS_MED) === 'en' ? 'en' : 'sw'; }catch(e){ return 'sw'; } }
  function setMedium(m){ try{ localStorage.setItem(LS_MED, m === 'en' ? 'en' : 'sw'); }catch(e){} }
  function isPrimary(g){ return /^Darasa la (Awali|[1-7])$/.test(String(g || '').trim()); }
  function norm(s){ return String(s).replace(/\s+/g, ' ').trim(); }
  function inList(list, s){ s = norm(s).toLowerCase(); return (list || []).some(function(x){ return x.toLowerCase() === s; }); }
  // 'keep' = somo linabaki kama lilivyo; 'english' = maudhui ni Kiingereza tayari; 'tr' = linatafsiriwa
  function subjKind(subject){
    if(inList(D.keep, subject)) return 'keep';
    if(inList(D.english, subject)) return 'english';
    return 'tr';
  }
  function active(grade){ return !off() && medium() === 'en' && isPrimary(grade); }

  /* ---------- Tafsiri ya rekodi moja (nakala; asili haiguswi) ---------- */
  function tx(s, miss){
    if(typeof s !== 'string') return s;
    var t = D.tr[s]; if(t === undefined) t = D.tr[norm(s)];
    if(t === undefined){ miss.push(s); return s; }
    return t;
  }
  function sameShape(a, b, key, inC){
    if(a === null || b === null) return a === b;
    if(Array.isArray(a)){
      if(!Array.isArray(b) || a.length !== b.length) return false;
      for(var i = 0; i < a.length; i++){ if(!sameShape(a[i], b[i], key, key === 'c')) return false; }
      return true;
    }
    if(typeof a === 'object'){
      if(typeof b !== 'object') return false;
      var ka = Object.keys(a), kb = Object.keys(b);
      if(ka.length !== kb.length) return false;
      for(var j = 0; j < ka.length; j++){ var k = ka[j]; if(!(k in b) || !sameShape(a[k], b[k], k, false)) return false; }
      return true;
    }
    if(typeof a === 'string') return (key === 'j' || inC) ? typeof b === 'string' : a === b;   // maandishi ya maudhui tu ndiyo yanaweza kutofautiana
    return a === b;
  }
  function translateRec(rec){
    var cl = JSON.parse(JSON.stringify(rec)), miss = [];
    (cl.k || []).forEach(function(mk){
      mk.j = tx(mk.j, miss);
      (mk.m || []).forEach(function(mn){
        mn.j = tx(mn.j, miss);
        if(Array.isArray(mn.c)) mn.c = mn.c.map(function(c){ return tx(c, miss); });
      });
    });
    if(!sameShape(rec, cl, '', false)){ try{ console.warn('english-medium: muundo wa JSON haulingani; tafsiri imekataliwa.'); }catch(e){} return null; }
    return { rec: cl, missing: miss.length };
  }
  function getTr(grade, recKey, rec){
    var key = grade + '|' + recKey;
    if(cacheMem[key]) return cacheMem[key];
    var st = cacheStore && cacheStore[key];
    if(st && st.rec && sameShape(rec, st.rec, '', false)){ cacheMem[key] = st; return st; }
    var r = translateRec(rec); if(!r) return null;
    cacheMem[key] = r;
    if(cacheStore){ cacheStore[key] = r; saveStore(); }
    return r;
  }

  /* ---------- Majina ya kuonyesha ---------- */
  function gradeLabel(grade, subject){ if(!active(grade)) return null; if(subject && subjKind(subject) === 'keep') return null; return D.grades[norm(grade)] || null; }
  function subjectLabel(subject, grade){
    if(!active(grade)) return null;
    if(subjKind(subject) === 'keep') return null;
    return D.subjects[norm(subject)] || null;
  }

  /* ---------- API kwa Azimio ---------- */
  // Inarudisha null (=hali ya kawaida) au { rec, lang, subject, grade, missing }
  function route(grade, subject, recKey, rec){
    if(!active(grade) || !rec) return null;
    var k = subjKind(recKey || subject); if(k === 'keep') return null;
    var out = rec, missing = 0;
    if(k === 'tr'){ var t = getTr(grade, recKey || subject, rec); if(!t) return null; out = t.rec; missing = t.missing; }
    return { rec: out, lang: 'en', subject: D.subjects[norm(subject)] || D.subjects[norm(recKey)] || subject, grade: D.grades[norm(grade)] || grade, missing: missing };
  }
  var HEADERS = ['Main Competence','Specific Competence','Teaching Activities','Learning Activities','Month','Week','Periods',
    'Teaching & Learning Methods','Teaching & Learning Resources','Assessment Tools','References','Remarks'];
  function headers(){ return HEADERS.slice(); }
  function labels(){ return { school:'Name of School', teacher:'Name of Teacher', docId:'Document ID', grade:'Class', subject:'Subject', period:'Period', year:'Year', title:'Scheme of Work' }; }
  function scope(lay){
    return lay.junior
      ? 'Term One and Term Two up to ' + lay.cap.nameEn + ', week 2 (then national examination preparation — ' + lay.cap.examEn + ')'
      : 'Term One and Term Two (one continuous scheme)';
  }
  function textHead(o){
    return 'SCHEME OF WORK — ' + String(o.subject).toUpperCase() + '\n\nName of School: ' + o.school + '\nName of Teacher: ' + o.teacher +
      (o.docId ? '\nDocument ID: ' + o.docId : '') + '\nClass: ' + o.grade + '    Subject: ' + o.subject + '    Period: ' + o.scope + '    Year: ' + o.year + '\n\n';
  }
  function note(c){
    var n = '', jr = c.jr, lay = c.lay;
    if(jr){
      n += 'Official TIE syllabus: all topics and activities are distributed across all teaching weeks of ' +
        (lay.junior ? 'this period (up to ' + lay.cap.nameEn + ', week 2)' : 'the year') + ' in syllabus order. The examination week and closing week of each term are set aside (no topics) — fill in their dates in the calendar table above.';
      if(c.g5Hist) n += ' Internal check before display: passed ✓ (' + jr.totalActs + '/' + jr.totalActs + ' syllabus activities present in order, no extra rows).';
      n += jr.check.ok
        ? ' Strict-rule check: passed ✓ (' + jr.totalActs + '/' + jr.totalActs + ' activities placed, ' + jr.check.rowsChecked + ' rows filled except Remarks, ' + jr.check.distinctM + ' different methods).'
        : ' Strict-rule check warning: ' + (jr.check.problems || []).join('; ') + '.';
      if(jr.overloaded) n += ' Warning: the syllabus needs ' + jr.needed + ' periods but this scheme has only ' + jr.capacity + ' (' + jr.teachWeeks + ' weeks × ' + c.rec.w + ' periods per week). All topics are still placed within the scheme period, but some weeks carry more activities than the available periods.';
      else if(!jr.hasCap) n += ' Note: the number of periods per week is not set in this syllabus data, so period sufficiency could not be checked.';
      if(jr.overflow) n += ' Warning: the calendar has no teaching weeks (' + jr.teachWeeks + '); ' + jr.overflow + ' sub-topics did not get a week.';
    }
    if(!c.plan) n += ' The term calendar is incomplete — fill in the dates in the calendar table above so that Month, Week and Mid-term arrange themselves.';
    if(c.missing) n += ' Note: ' + c.missing + ' syllabus line(s) have no English translation yet and are shown in Kiswahili.';
    return n.trim();
  }

  /* ---------- API kwa Andalio ---------- */
  function andalio(grade, subject){
    if(!active(grade) || subjKind(subject) === 'keep') return null;
    return { lang: 'en', subject: D.subjects[norm(subject)] || subject, grade: D.grades[norm(grade)] || grade };
  }
  function tieRec(grade, subject, recKey, rec){
    if(!active(grade) || !rec || subjKind(recKey || subject) !== 'tr') return rec;
    var t = getTr(grade, recKey || subject, rec); return t ? t.rec : rec;
  }

  /* ---------- Ukaguzi wa ndani (kwa majaribio): kila mstari wa Msingi una tafsiri? ---------- */
  function audit(tie){
    var res = { records: 0, strings: 0, missing: [], badShape: [] };
    Object.keys(tie).forEach(function(g){
      if(!isPrimary(g)) return;
      Object.keys(tie[g]).forEach(function(s){
        if(subjKind(s) !== 'tr') return;
        res.records++;
        var r = translateRec(tie[g][s]);
        if(!r){ res.badShape.push(g + '|' + s); return; }
        var miss = []; var cnt = 0;
        (tie[g][s].k || []).forEach(function(mk){ cnt++; tx(mk.j, miss); (mk.m || []).forEach(function(mn){ cnt++; tx(mn.j, miss); (mn.c || []).forEach(function(c){ cnt++; tx(c, miss); }); }); });
        res.strings += cnt; miss.forEach(function(m){ res.missing.push(g + '|' + s + '|' + m); });
      });
    });
    return res;
  }

  /* ---------- Kiteuzi cha lugha (mara moja; kinatumika kwa Azimio na Andalio) ---------- */
  function mount(){
    if(off()) return;
    var targets = [
      { btn: 'az_btn', sel: 'em_sel_az', wrap: 'em_wrap_az', grade: 'az_grade' },
      { btn: 'an_btn', sel: 'em_sel_an', wrap: 'em_wrap_an', grade: 'an_grade' }
    ];
    targets.forEach(function(t){
      if(document.getElementById(t.wrap)) return;
      var b = document.getElementById(t.btn); if(!b || !b.parentNode) return;
      var w = document.createElement('div'); w.className = 'field'; w.id = t.wrap; w.style.display = 'none';
      w.innerHTML = '<label>Lugha ya kufundishia / Medium of instruction</label>' +
        '<select id="' + t.sel + '"><option value="sw">Kiswahili Medium</option><option value="en">English Medium</option></select>';
      b.parentNode.insertBefore(w, b);
      w.querySelector('select').addEventListener('change', function(){ setMedium(this.value); sync(); });
      var g = document.getElementById(t.grade);
      if(g) g.addEventListener('change', sync);
    });
    sync();
    setInterval(sync, 1500);   // darasa linaweza kubadilishwa na programu bila tukio la 'change'
  }
  var lastSig = '';
  function sync(){
    var m = medium();
    [['em_sel_az','em_wrap_az','az_grade'], ['em_sel_an','em_wrap_an','an_grade']].forEach(function(a){
      var s = document.getElementById(a[0]), w = document.getElementById(a[1]), g = document.getElementById(a[2]);
      if(s && s.value !== m) s.value = m;
      if(w) w.style.display = (g && isPrimary(g.value)) ? '' : 'none';
    });
    var sig = m + '|' + ((document.getElementById('an_grade') || {}).value || '') + '|' + ((document.getElementById('an_subject') || {}).value || '');
    if(sig !== lastSig){
      lastSig = sig;
      try{ if(typeof lpRefreshTopicList === 'function') lpRefreshTopicList(); }catch(e){}
      try{ if(typeof lpRefreshKipengeleList === 'function') lpRefreshKipengeleList(); }catch(e){}
      try{ if(typeof syncAndalioHeader === 'function' && document.getElementById('lp_class')) syncAndalioHeader(); }catch(e){}
    }
  }

  init();
  window.MsEM = { medium: medium, setMedium: setMedium, isPrimary: isPrimary, active: active, route: route, headers: headers, labels: labels,
    scope: scope, textHead: textHead, note: note, andalio: andalio, tieRec: tieRec, gradeLabel: gradeLabel, subjectLabel: subjectLabel, audit: audit, sync: sync };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
