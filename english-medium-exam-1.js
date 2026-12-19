/* english-medium-exam-1.js — English Medium kwa Kutunga Mitihani, Marking Scheme na Tathmini ya Haraka (Shule ya Msingi: Awali–Darasa la 7)
   ------------------------------------------------------------------------------------------------
   - Component huru: inategemea english-medium-1.js (MsEM) na english-medium-data-1.js. Haiandiki upya kazi zozote zilizopo;
     inazifunika (wrap) tu pale English Medium imechaguliwa na darasa ni la Msingi.
   - Kiswahili Medium, Sekondari, Azimio na Andalio: HAVIGUSWI (kila wrapper inarudisha kazi ya asili bila mabadiliko).
   - Chaguo la lugha ni LILELILE la Azimio na Andalio (MsEM.medium / ms_medium); kiteuzi kinaongezwa kwenye fomu tatu za hapa.
   - Masomo ya Kiswahili, Kusoma, Kuandika, Kifaransa, Kiarabu, Kichina yanabaki kama yalivyo (orodha ya "keep" kwenye data).
   - Masomo mengine: AI inaelekezwa kuandika kila kitu kwa Kiingereza (njia ileile ya Sekondari — DIR_EN); lebo za hati zinapita secT/secSubj/secGrade.
   - Hisabati Darasa 5–7 (violezo vya programu): inahitaji violezo vya Kiingereza. Hadi window.EM_MATH7 itakapowekwa, English Medium
     inazuiwa kwa ujumbe wazi (badala ya kuchanganya lugha). Kiswahili Medium haibadiliki.
   - Kuzima: window.MS_EM_EXAM_DISABLED = true (au ondoa <script> ya faili hili). */
(function(){
  'use strict';
  if(window.MS_EM_EXAM_DISABLED === true) return;

  var VIEWS = {
    mitihani: { g: 'mt_grade', s: 'mt_subject', btn: 'mt_btn' },
    marking:  { g: 'mk_grade', s: 'mk_subject', btn: 'mk_btn' },
    tathmini: { g: 'ta_grade', s: 'ta_subject', btn: 'ta_btn' }
  };
  var KEEP_FALLBACK = ['kiswahili','kusoma','kuandika','kifaransa','kiarabu','kichina'];

  function EM(){ return window.MsEM || null; }
  function curView(){ try{ return (typeof currentView !== 'undefined') ? currentView : ''; }catch(e){ return ''; } }
  function norm(s){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function isKeep(subject){
    var s = norm(subject).toLowerCase();
    var list = (window.MS_EM_DATA && window.MS_EM_DATA.keep) || [];
    for(var i = 0; i < list.length; i++){ if(String(list[i]).toLowerCase() === s) return true; }
    return KEEP_FALLBACK.indexOf(s) >= 0 && !list.length;
  }

  // Muktadha wa sasa: { grade, subject, view } kama English Medium inatumika kwenye fomu iliyo wazi; vinginevyo null
  function ctx(){
    var M = EM(); if(!M || !window.MS_EM_DATA) return null;
    var v = VIEWS[curView()]; if(!v) return null;
    var g = document.getElementById(v.g), s = document.getElementById(v.s);
    if(!g || !s) return null;
    if(!M.active(g.value)) return null;
    return { grade: g.value, subject: s.value, view: curView() };
  }
  // Muktadha ambapo maudhui na lebo ni Kiingereza (si masomo ya "keep")
  function ctxEn(){ var c = ctx(); return (c && !isKeep(c.subject)) ? c : null; }

  /* ---------- 1) Lebo za hati: secT / secSubj / secGrade ---------- */
  var _secT = window.secT, _secSubj = window.secSubj, _secGrade = window.secGrade;
  window.secT = function(sw, en){
    try{ if(ctxEn()) return en; }catch(e){}
    return (typeof _secT === 'function') ? _secT(sw, en) : sw;
  };
  window.secSubj = function(v){
    try{
      var c = ctxEn();
      if(c && norm(v) === norm(c.subject)){ var l = EM().subjectLabel(v, c.grade); if(l) return l; }
    }catch(e){}
    return (typeof _secSubj === 'function') ? _secSubj(v) : v;
  };
  window.secGrade = function(g){
    try{
      var c = ctxEn();
      if(c && norm(g) === norm(c.grade)){ var l = EM().gradeLabel(g, c.subject); if(l) return l; }
    }catch(e){}
    return (typeof _secGrade === 'function') ? _secGrade(g) : g;
  };

  /* ---------- 2) Agizo la lugha kwa AI (njia ileile ya Sekondari) ---------- */
  var DIR_EN = '\n\n[LANGUAGE OVERRIDE — HIGHEST PRIORITY] The teacher is working in English Medium (primary school). Write ALL of your output in clear, simple English suitable for the pupils\' level: every question, instruction, option, heading, note, rubric, marking guide and the complete answer key — even if the instructions above are written in Kiswahili or ask for Kiswahili. Keep the required JSON keys, JSON structure and markdown structure exactly as specified; only the human-readable text values and headings must be in English (for example use "SECTION" instead of "SEHEMU", "Marks" instead of "Alama", "ANSWER KEY" instead of "MWONGOZO WA MAJIBU", "SUBJECT" instead of "SOMO", "TIME" instead of "MUDA", and write the class as "Standard 1…7" instead of "Darasa la …"). Tanzanian names and places may stay as they are. Do not mix languages inside the document.';
  function dirFor(c){
    var subj = (EM().subjectLabel(c.subject, c.grade)) || c.subject;
    var grd = (EM().gradeLabel(c.grade, c.subject)) || c.grade;
    return DIR_EN + ' The subject in English is "' + subj + '" and the class is "' + grd + '": use exactly these names in titles and headings, in the form "SUBJECT — CLASS" (never "SOMO:" or "DARASA").';
  }
  var _cc = window.callClaude;
  if(typeof _cc === 'function'){
    window.callClaude = async function(prompt, maxTokens, extra){
      var c = null; try{ c = ctxEn(); }catch(e){}
      if(!c) return _cc.call(this, prompt, maxTokens, extra);
      var DIR = dirFor(c);
      var oldNote = window.MT_VARIANT_NOTE;
      if(oldNote) window.MT_VARIANT_NOTE = oldNote + DIR;   // note ya toleo huongezwa mwishoni na callClaude
      try{ return await _cc.call(this, prompt + DIR, maxTokens, extra); }
      finally{ window.MT_VARIANT_NOTE = oldNote; }
    };
  }

  /* ---------- 3) Hisabati Darasa 5–7 (violezo vya programu) ---------- */
  var _m7 = window.generateMath7Exam;
  if(typeof _m7 === 'function'){
    window.generateMath7Exam = async function(topics, gradeNum){
      var c = null; try{ c = ctxEn(); }catch(e){}
      if(!c) return _m7.apply(this, arguments);
      if(typeof window.EM_MATH7 === 'function') return window.EM_MATH7(topics, gradeNum);
      throw new Error('Hisabati ya Darasa la 5–7 kwa English Medium bado haijaandaliwa (violezo vya Kiingereza vinaandaliwa). Chagua Kiswahili Medium kwa sasa');
    };
  }

  /* ---------- 4) Kiteuzi cha lugha kwenye fomu tatu (chaguo moja kwa mfumo mzima) ---------- */
  function sync(){
    var M = EM(); if(!M) return;
    var m = M.medium();
    Object.keys(VIEWS).forEach(function(k){
      var v = VIEWS[k];
      var s = document.getElementById('em_sel_' + k), w = document.getElementById('em_wrap_' + k), g = document.getElementById(v.g);
      if(s && s.value !== m) s.value = m;
      if(w) w.style.display = (g && M.isPrimary(g.value)) ? '' : 'none';
    });
  }
  function mount(){
    var M = EM(); if(!M || !window.MS_EM_DATA) return;
    Object.keys(VIEWS).forEach(function(k){
      var v = VIEWS[k], id = 'em_wrap_' + k;
      if(document.getElementById(id)) return;
      var b = document.getElementById(v.btn); if(!b || !b.parentNode) return;
      var w = document.createElement('div'); w.className = 'field'; w.id = id; w.style.display = 'none';
      w.innerHTML = '<label>Lugha ya kufundishia / Medium of instruction</label>' +
        '<select id="em_sel_' + k + '"><option value="sw">Kiswahili Medium</option><option value="en">English Medium</option></select>';
      b.parentNode.insertBefore(w, b);
      w.querySelector('select').addEventListener('change', function(){ M.setMedium(this.value); try{ M.sync(); }catch(e){} sync(); });
      var g = document.getElementById(v.g); if(g) g.addEventListener('change', sync);
    });
    sync();
    setInterval(sync, 1500);   // darasa linaweza kubadilishwa na programu bila tukio la 'change'
  }
  window.MsEMExam = { ctx: ctx, sync: sync, isKeep: isKeep };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
