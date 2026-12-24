/* mada-mchanganyiko-1.js — mada za madarasa mengine kwenye Kutunga Mitihani (msingi na sekondari).
   Ukiondoa <script> yake, app inarudi kama ilivyokuwa. */
(function(){
  'use strict';
  var extras = [];   /* {grade, text} */
  var ALIAS = {'Sayansi na Teknolojia':'Sayansi','History ya Tanzania na Maadili':'Historia ya Tanzania na Maadili','Kiingereza':'English'};
  function $(id){ return document.getElementById(id); }
  function el(tag, text){ var e = document.createElement(tag); if(text !== undefined) e.textContent = text; return e; }
  function rec(grade, subject){
    if(typeof MTAALA_TIE === 'undefined' || !MTAALA_TIE[grade]) return null;
    var g = MTAALA_TIE[grade], key = g[subject] ? subject : (ALIAS[subject] || subject), r = g[key] || null;
    return (window.MsEM && r) ? MsEM.tieRec(grade, subject, key, r) : r;
  }
  /* Mada zote, kila moja na darasa lake */
  function compose(baseGrade, baseText, list){
    var base = String(baseText || '').split(/[\n;]+/);
    if(base.length === 1) base = base[0].split(',');
    return base.map(function(t){ return t.trim(); }).filter(Boolean)
      .map(function(t){ return '[' + baseGrade + '] ' + t; })
      .concat(list.map(function(x){ return '[' + x.grade + '] ' + x.text; }))
      .join('\n');
  }
  function note(baseGrade){
    return '\n\nMIXED-CLASS TOPICS: each topic is prefixed with its class in [brackets]. Spread the questions across ALL listed topics, including those from other classes, ' +
      'without changing the paper format, number of questions or marks. Keep the difficulty at the level of ' + baseGrade + '. Do not repeat questions. ' +
      'Never print the [class] labels in the exam.';
  }

  /* Somo la pili kwenye Sehemu B (swali la 5 na 6), kipengele kimoja kimoja */
  var PAIRS = {'Maarifa ya Jamii':'Stadi za Kazi', 'Jiografia na Mazingira':'Sanaa na Michezo'};
  var SLOTS = ['5(i)','5(ii)','5(iii)','6(i)','6(ii)','6(iii)'], MAX = 5;
  var picks = [], pairBox, pairRows, addBtn;   /* {slot, text} */
  function partner(){
    var m = String($('mt_grade').value).match(/^Darasa la ([567])$/);
    return m ? PAIRS[$('mt_subject').value] || '' : '';
  }
  function topicsOf(subject){
    var r = rec($('mt_grade').value, subject), out = [];
    if(r) r.k.forEach(function(mk){ mk.m.forEach(function(mn){ mn.c.forEach(function(t){ out.push(t); }); }); });
    return out;
  }
  function pairNote(main, other, rows){
    return '\n\nSECOND SUBJECT: this is one paper combining "' + main + '" and "' + other + '" (show both in the SOMO header line). Sections B.5 and B.6 are questions 5 and 6. ' +
      'ONLY these items come from "' + other + '", each on its given topic:\n' +
      rows.map(function(r){ return '- question ' + r.slot + ': ' + r.text; }).join('\n') +
      '\nExactly ' + rows.length + ' item(s) from "' + other + '" in the whole paper; every other item is "' + main + '". Keep the same sections, item count and marks, and match the marking key to this.';
  }
  function drawPicks(){
    pairRows.textContent = '';
    var topics = topicsOf(partner());
    picks.forEach(function(p, i){
      var row = el('div'); row.style.cssText = 'border:1px solid #ccc;border-radius:8px;padding:6px;margin:6px 0';
      var slot = el('select');
      SLOTS.forEach(function(x){
        if(x === p.slot || !picks.some(function(q){ return q.slot === x; })) slot.appendChild(new Option('Kipengele ' + x, x));
      });
      slot.value = p.slot; slot.onchange = function(){ p.slot = slot.value; drawPicks(); };
      var text = el('input'); text.type = 'text'; text.value = p.text; text.placeholder = 'Mada ya ' + partner();
      text.oninput = function(){ p.text = text.value; };
      row.appendChild(slot);
      if(topics.length){
        var choose = el('select'); choose.appendChild(new Option('— Chagua mada —', ''));
        topics.forEach(function(t){ choose.appendChild(new Option(t, t)); });
        choose.onchange = function(){ if(choose.value){ p.text = choose.value; text.value = choose.value; } };
        row.appendChild(choose);
      }
      var del = el('button', '✕ Ondoa'); del.type = 'button';
      del.onclick = function(){ picks.splice(i, 1); drawPicks(); };
      row.appendChild(text); row.appendChild(del); pairRows.appendChild(row);
    });
    addBtn.disabled = picks.length >= MAX;
    addBtn.textContent = '➕ Ongeza swali la ' + partner() + ' (' + picks.length + '/' + MAX + ')';
  }
  function resetPair(){
    picks = [];
    pairBox.style.display = partner() ? '' : 'none';
    if(partner()) drawPicks();
  }

  var box, chips, gradeSel, unitSel, list, input;
  function drawChips(){
    chips.textContent = '';
    extras.forEach(function(x, i){
      var row = el('div'); row.style.cssText = 'display:flex;gap:8px;align-items:flex-start;margin:4px 0';
      var del = el('button', '✕'); del.type = 'button'; del.setAttribute('aria-label', 'Ondoa mada');
      del.onclick = function(){ extras.splice(i, 1); drawChips(); drawList(); };
      row.appendChild(del); row.appendChild(el('span', '[' + x.grade + '] ' + x.text));
      chips.appendChild(row);
    });
  }
  function find(grade, text){
    for(var i = 0; i < extras.length; i++) if(extras[i].grade === grade && extras[i].text === text) return i;
    return -1;
  }
  function add(grade, text){ if(grade && text && find(grade, text) < 0){ extras.push({grade:grade, text:text}); drawChips(); } }
  function drawList(){
    list.textContent = '';
    var r = rec(gradeSel.value, $('mt_subject').value);
    if(!r || unitSel.value === '') return;
    r.k[+unitSel.value].m.forEach(function(mn){
      list.appendChild(el('strong', mn.n + ' ' + mn.j));
      mn.c.forEach(function(text){
        var lb = el('label'), c = el('input'), g = gradeSel.value;
        lb.style.cssText = 'display:flex;gap:8px;margin:4px 0';
        c.type = 'checkbox'; c.style.width = 'auto'; c.checked = find(g, text) >= 0;
        c.onchange = function(){ if(c.checked) add(g, text); else { var i = find(g, text); if(i >= 0){ extras.splice(i, 1); drawChips(); } } };
        lb.appendChild(c); lb.appendChild(el('span', text)); list.appendChild(lb);
      });
    });
  }
  function drawUnits(){
    unitSel.textContent = ''; list.textContent = '';
    var r = rec(gradeSel.value, $('mt_subject').value);
    unitSel.appendChild(new Option(r ? '— Chagua mada kuu —' : 'Hakuna orodha; andika mada hapa chini', ''));
    if(r) r.k.forEach(function(m, i){ unitSel.appendChild(new Option(m.n + ' ' + m.j, String(i))); });
  }
  function reset(){
    extras = [];
    var base = $('mt_grade').value, prefix = String(base).split(' ')[0];
    gradeSel.textContent = '';
    gradeSel.appendChild(new Option('— Chagua darasa lingine —', ''));
    Object.keys(typeof MTAALA_TIE === 'undefined' ? {} : MTAALA_TIE)
      .filter(function(g){ return g !== base && g.split(' ')[0] === prefix && /\d/.test(g); }).sort()
      .forEach(function(g){ gradeSel.appendChild(new Option(g, g)); });
    drawUnits(); drawChips(); resetPair();
  }
  function init(){
    var area = $('mt_topics'); if(!area) return;
    var wrap = area.closest('.field');
    box = el('details'); box.className = 'field';
    box.appendChild(el('summary', '➕ Ongeza mada kutoka darasa lingine'));
    gradeSel = el('select'); unitSel = el('select'); list = el('div'); chips = el('div');
    input = el('input'); input.type = 'text'; input.placeholder = 'Au andika mada ya darasa hilo';
    var btn = el('button', 'Ongeza'); btn.type = 'button';
    btn.onclick = function(){ if(gradeSel.value && input.value.trim()){ add(gradeSel.value, input.value.trim()); input.value = ''; } };
    [gradeSel, unitSel, list, input, btn].forEach(function(e){ box.appendChild(e); });
    wrap.parentNode.insertBefore(box, wrap.nextSibling);
    wrap.parentNode.insertBefore(chips, box.nextSibling);
    pairBox = el('div'); pairBox.className = 'field'; pairRows = el('div');
    addBtn = el('button'); addBtn.type = 'button';
    addBtn.onclick = function(){
      var free = SLOTS.filter(function(x){ return !picks.some(function(q){ return q.slot === x; }); });
      if(picks.length < MAX){ picks.push({slot:free[0], text:''}); drawPicks(); }
    };
    pairBox.appendChild(pairRows); pairBox.appendChild(addBtn);
    wrap.parentNode.insertBefore(pairBox, chips.nextSibling);
    gradeSel.onchange = drawUnits; unitSel.onchange = drawList;
    ['mt_grade','mt_subject'].forEach(function(id){
      var s = $(id), later = function(){ setTimeout(reset, 0); };
      s.addEventListener('change', later);
      new MutationObserver(later).observe(s, {childList:true});
    });
    reset();

    var prevGen = window.generateMitihani;
    window.generateMitihani = async function(){
      var other = partner(), rows = other ? picks.filter(function(p){ return p.text.trim(); }) : [];
      if(!extras.length && !rows.length) return prevGen.apply(this, arguments);   /* kama zamani */
      var base = $('mt_grade').value, main = $('mt_subject').value, original = area.value, prevAI = window.callClaude;
      var wrapped = function(prompt, maxTokens, extra){ return prevAI.call(this, prompt + (extras.length ? note(base) : '') + (rows.length ? pairNote(main, other, rows) : ''), maxTokens, extra); };
      if(extras.length && original.trim()) area.value = compose(base, original, extras);
      window.callClaude = wrapped;
      try{ return await prevGen.apply(this, arguments); }
      finally{ area.value = original; if(window.callClaude === wrapped) window.callClaude = prevAI; }
    };
  }
  window.MadaMchanganyiko = { compose:compose };
  if(typeof document !== 'undefined'){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); }
})();

