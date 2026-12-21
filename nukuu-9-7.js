/* ============================================================================
   nukuu.js — NUKUU ZA SOMO (Preview tu)            Toleo 1
   Faili linalojitegemea: HALIBADILISHI msimbo wowote uliopo kwenye index.html.
   Ukiondoa mstari wa <script src="nukuu.js"></script>, app inarudi kama ilivyokuwa.
   Linatumia vitu vilivyopo tayari: showView, titles, callClaude, MTAALA_TIE,
   PH_PROXY_URL, PH_MODELS, firebase, currentNgazi, primaryGrades, secondaryGrades, __msLic, getSecLang.
   Njia 1: AI kutoka mtaala (TIE).   Njia 2: picha za kurasa -> maandishi -> AI inapanga.
   Toleo 9-7: Vipengele vya mwalimu (kimoja kwa mstari, kwa mpangilio wake) vinatumika badala ya AI kupanga vichwa; kitufe cha kugawanya vipengele vya mtaala, kusoma orodha ya vipengele kutoka picha ya kitabu, maandishi ya rejea (hiari), kanuni kali za kutobuni, ukaguzi wa mwisho wa vipengele vyote.
   Toleo 9-6: Sekondari, masomo ya mahesabu tu (Hisabati, Fizikia, Kemia, Bookkeeping, Commerce n.k.): kila kipengele kina mifano yake ndani (3-4, hatua kwa hatua), sehemu ya mwisho ya mifano inabaki na mifano 2-3 ya pamoja, na vipengele hadi 9 (badala ya 6). Masomo mengine ya Sekondari hayajabadilika.
   Toleo 9-5: Nukuu za Msingi (mtaala) sasa zinatengenezwa kwa awamu kama Sekondari: kila kipengele cha mada ndogo ni sehemu yake (maelezo, mifano 4-6, zoezi); mwalimu anachagua vipengele (kimoja, vichache au vyote) na idadi ya siku kwa kila kipengele; vikichaguliwa vyote kunaongezwa Utangulizi, Muhtasari na Maswali. Mada isiyo na vipengele (iliyoandikwa mwenyewe) inabaki kama zamani. Sekondari haijaguswa.
   Toleo 9-4: Nukuu za Msingi zinafuata chaguo la Kiswahili Medium / English Medium (MsEM, ms_medium): kiteuzi cha lugha, mada kuu/ndogo zilizotafsiriwa (MsEM.tieRec), agizo la lugha kwa AI, na kiolesura kwa Kiingereza. Sekondari na Kiswahili Medium hazibadiliki.
   Toleo 9-3: prompt za Sekondari (Utangulizi bila Key Terms, vichwa bila namba za AI, mifano kulingana na somo, maswali ya viwango, mtazamo wa Tanzania/Afrika), namba za vichwa na orodha ya tarehe za kuhakiki.
   Toleo 9-2: uvumilivu wa kikomo (auto-retry), kugundua kukatika + kukamilisha, kumbukumbu ya awamu,
   mpango wa vichwa kwa mada zisizo na vipengele, ufuatiliaji wa sehemu, ukaguzi wa mwisho, namba za maswali.
   ========================================================================== */
(function(){
'use strict';
if(window.__nukuuLoaded) return; window.__nukuuLoaded = true;

var MAX_PHOTOS = 15, MAX_CHUNK = 3000, MAX_CHUNKS = 20, MAX_SRC = 70000;
var LS_DRAFT = 'nukuu_draft_v1';
var st = { mode:'mtaala', ngazi:'msingi', plan:[], out:[], idx:0, running:false, stop:false, meta:null, photoBusy:false, stat:[], part:{}, review:null, kind:'mtaala', sel:{ tk:'', n:0, on:[], days:[] } };

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function xml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function lsGet(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){ return {}; } }
function lsSet(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function who(){ try{ var u=firebase.auth().currentUser; return (u && (u.displayName||u.email)) || ''; }catch(e){ return ''; } }

/* ---------- Lugha ya maudhui ---------- */
function nkLang(ngazi, subject, grade){
  var s = String(subject||'').toLowerCase();
  if(ngazi === 'msingi'){
    if(/english|kiingereza/.test(s)) return 'en';
    try{ if(grade && window.MsEM && window.MsEM.andalio(grade, subject)) return 'en'; }catch(e){}   // English Medium (Msingi); Kiswahili/Kusoma/Kuandika n.k. zinabaki 'sw'
    return 'sw';
  }
  if(s === 'kiswahili' || s === 'historia ya tanzania na maadili') return 'sw';
  return 'en';
}

/* ---------- Mtaala ---------- */
function nkRecRaw(grade, subject){
  var map = { 'History ya Tanzania na Maadili':'Historia ya Tanzania na Maadili', 'Sayansi na Teknolojia':'Sayansi' };
  var key = map[subject] || subject;
  try{ return (MTAALA_TIE[grade] && MTAALA_TIE[grade][key]) || null; }catch(e){ return null; }
}
/* Rekodi ya mtaala: English Medium (Msingi) inapata nakala iliyotafsiriwa; vinginevyo rekodi ya asili (hakuna mabadiliko). */
function nkRec(grade, subject){
  var rec = nkRecRaw(grade, subject);
  try{
    if(rec && st.ngazi === 'msingi' && window.MsEM){
      var map = { 'History ya Tanzania na Maadili':'Historia ya Tanzania na Maadili', 'Sayansi na Teknolojia':'Sayansi' };
      return window.MsEM.tieRec(grade, subject, map[subject] || subject, rec) || rec;
    }
  }catch(e){}
  return rec;
}
function nkTopicOptions(rec){
  var out = [];
  if(!rec || !rec.k) return out;
  rec.k.forEach(function(k, ki){
    var group = { label:(k.n||'')+' '+(k.j||''), items:[] };
    (k.m||[]).forEach(function(m, mi){ group.items.push({ v: ki+'|'+mi, label:(m.n||'')+' '+(m.j||'') }); });
    if(group.items.length) out.push(group);
  });
  return out;
}

/* ---------- Kujenga mpango wa maombi ---------- */
var RULES = 'Kanuni: tumia maarifa sahihi tu; USIBUNI takwimu, tarehe, majina wala nukuu usizozijua kwa uhakika (ukiwa na shaka, andika kwa ujumla). ' +
  'Tumia umbizo rahisi: "## " kwa vichwa, "- " kwa orodha, **neno** kwa msisitizo. Usiandike maneno ya mazungumzo kwa mtumiaji; toa nukuu yenyewe tu. ' +
  'Kichwa cha sehemu kiwe "## " kikifuatwa na jina lake tu: bila namba, bila neno "Kipengele"/"Section"/"Sehemu". Usiandike Utangulizi, Muhtasari, Maneno Muhimu au Maswali isipokuwa pale umeagizwa hasa; usiandike muhtasari wa sehemu ndani ya sehemu.';
var L = {
  sw:{ title:'Nukuu za Somo', draft:'Rasimu iliyotengenezwa na AI — mwalimu ahakiki usahihi kabla ya kutumia darasani.', intro:'Utangulizi', examples:'Mifano na Matumizi', summary:'Muhtasari', keys:'Maneno Muhimu', questions:'Maswali ya Kujipima', answers:'Majibu', main:'Maelezo Makuu', concepts:'Dhana Kuu', detail:'Maelezo ya Kina', uses:'Matumizi na Umuhimu', lobj:'Lengo la Kipindi', lexp:'Maelezo', lex:'Mifano', lpra:'Zoezi', day:'Siku ya' },
  en:{ title:'Lesson Notes', draft:'AI-generated draft — the teacher should verify accuracy before using it in class.', intro:'Introduction', examples:'Examples and Applications', summary:'Summary', keys:'Key Terms', questions:'Review Questions', answers:'Answers', main:'Main Explanation', concepts:'Key Concepts', detail:'Detailed Explanation', uses:'Applications and Importance', lobj:'Lesson Objective', lexp:'Explanation', lex:'Worked Examples', lpra:'Exercise', day:'Day' }
};
function langLine(l){ return l==='en' ? 'Write EVERYTHING in English, including every heading and label; do not use any Swahili words.' : 'Andika kila kitu kwa Kiswahili sanifu, ikiwemo vichwa vyote.'; }
function nkSocial(sub){ return /history|historia|geography|jiografia|civics|uraia|maarifa ya jamii|social/i.test(String(sub||'')); }
function nkCtxLine(c){
  return nkSocial(c.subject) ? 'Mtazamo: tumia muktadha wa Tanzania na Afrika Mashariki (mf. Tanganyika, Afrika) pale mada inaruhusu, kwa kuzingatia mtaala wa Tanzania; usiongeze mada zilizo nje ya mada ndogo hii.\n' : '';
}
function nkFid(c){
  if(st.mode !== 'mtaala') return '';
  var f = 'UAMINIFU KWA MTAALA: eleza KIPENGELE KILICHOTAJWA tu. Usiunganishe na vipengele vingine, usibadili jina lake, usiongeze vipengele visivyotajwa na usibuni mpangilio mpya. ' +
    'Mambo mahususi ya Tanzania (majina ya sheria, taasisi au viongozi, tarehe, idadi, takwimu, mikoa): kama huna uhakika kamili, usiyaandike; eleza kwa ujumla na weka mstari \"[HAKIKI]: ...\" mwishoni mwa sehemu ukieleza kinachohitaji kuhakikiwa na mwalimu.\n';
  if(c.ref) f += 'MAANDISHI YA REJEA kutoka kwa mwalimu (chanzo kikuu cha ukweli; tumia sehemu zinazohusu kipengele hiki tu, na usiongeze ukweli mahususi usio humo):\n\"\"\"\n' + c.ref + '\n\"\"\"\n';
  return f;
}
function hdr(c){
  return 'Wewe ni mwalimu mzoefu wa ' + c.subject + ' nchini Tanzania. Unaandaa NUKUU ZA SOMO kwa wanafunzi wa ' + c.grade + ', kufuata mtaala wa TIE.\n' +
    'Somo: ' + c.subject + '\nMada kuu: ' + (c.main||'—') + '\nMada ndogo: ' + (c.sub||'—') + '\n' + langLine(c.lang) + '\n' + nkCtxLine(c) + RULES + '\n' + nkFid(c) +
    (c.extra ? 'Maelekezo ya ziada ya mwalimu: ' + c.extra + '\n' : '');
}
function planMtaala(c){
  var p = [], T = L[c.lang] || L.sw;
  if(c.ngazi === 'msingi'){
    p.push({ title:'Nukuu', max:2200, prompt: hdr(c) +
      'Andika nukuu fupi na rahisi kwa umri wa ' + c.grade + ' (maneno 350–500, sentensi fupi) zenye sehemu hizi, kwa vichwa hivi hasa: "## ' + T.intro + '" (sentensi 2–3), "## ' + T.main + '" (pointi/aya fupi), "## ' + T.examples + '" (mifano 2–3), "## ' + T.summary + '" (pointi 3–5), "## ' + T.questions + '" (maswali 5, bila majibu).' +
      (c.items.length ? '\nVipengele vya mtaala vya kufunika: ' + c.items.join('; ') : '') });
    return p;
  }
  p.push({ title:T.intro, max:1400, prompt: hdr(c) + 'Andika "## ' + T.intro + '": umuhimu wa mada na malengo ya kujifunza (pointi 4–6). Usiweke maneno muhimu (key terms) hapa; yatatolewa mwishoni. Maneno 150–250.' });
  var calcS = /hisabati|math|fizikia|physics|kemia|chemistry|bookkeeping|accounts|commerce|biashara/i.test(String(c.subject || ''));
  var items = c.items.slice(0, c.mine ? 15 : (calcS ? 9 : 6));
  if(items.length){
    items.forEach(function(it, i){
      p.push({ title:String(it).slice(0, 50), item:true, max:(calcS ? 3200 : 2600), prompt: hdr(c) +
        'Andika maelezo ya kina ya sehemu hii: "' + it + '". Anza na kichwa "## ' + it + '" (jina hili tu). ' + (calcS
          ? 'Usiandike Utangulizi, Muhtasari wala Maswali. Eleza dhana, kanuni au fomula kwa mtiririko (maneno 250–400), ukitumia vichwa vidogo na orodha pale inapofaa. Kisha malizia na kichwa kidogo "### ' + T.lex + '" chenye mifano 3–4 ya kipengele hiki tu, iliyopangwa kutoka rahisi hadi ngumu, kila mmoja ukitatuliwa hatua kwa hatua (andika kila hatua na sababu yake, na jibu la mwisho). Mifano iwe ya kipengele hiki tu.'
          : 'Usiandike Utangulizi, Mifano, Muhtasari wala Maswali. Eleza dhana, hatua au sababu kwa mtiririko, ukitumia vichwa vidogo na orodha pale inapofaa. Maneno 350–500.') });
    });
  }else{
    [T.concepts, T.detail, T.uses].forEach(function(t){
      p.push({ title:t, max:2600, prompt: hdr(c) + 'Andika sehemu ya "## ' + t + '" ya nukuu hii kwa kina (maneno 350–500), kwa vichwa vidogo na orodha pale inapofaa.' });
    });
  }
  var calc = /hisabati|math|fizikia|physics|kemia|chemistry|bookkeeping|accounts|commerce|biashara/i.test(c.subject);
  p.push({ title:T.examples, max:2000, prompt: hdr(c) + (calc
    ? 'Andika "## ' + T.examples + '": mifano 2–3 ya PAMOJA, yenye mchanganyiko wa vipengele vya mada hii (swali moja linaweza kuhitaji kanuni zaidi ya moja), iliyoelezwa hatua kwa hatua. USIRUDIE mifano iliyokwishaandikwa ndani ya vipengele; mifano mipya tu.'
    : 'Andika "## ' + T.examples + '": visa/matukio halisi 4 (case studies) vinavyotumia maudhui ya sehemu zilizotangulia' + (nkSocial(c.subject) ? ', angalau kimoja cha Tanzania/Afrika' : '') + '. Kila kimoja kiwe na kichwa kidogo ("### ") na aya fupi ya sentensi 3–5: tukio, sababu, matokeo na umuhimu. Usitumie muundo wa "Step 1–5" wala marudio ya maelezo ya awali.' + (c.mine ? ' Tumia vipengele vilivyoandikwa na mwalimu pekee; usianzishe mada mpya.' : '')) });
  p.push({ title:T.summary, max:1200, prompt: hdr(c) + 'Andika "## ' + T.summary + '" wa mada hii (pointi 6–8) na "## ' + T.keys + '" (orodha fupi).' });
  p.push({ title:T.questions, max:1800, prompt: hdr(c) + 'Andika "## ' + T.questions + '": maswali 8: 3 ya chaguo (kukumbuka; visumbufu viaminike, visiwe vya wazi), 3 ya majibu mafupi (kuelewa/kutumia) na 2 ya maelezo (kuchambua/kutathmini)' + (nkSocial(c.subject) ? '; angalau swali 1 la muktadha wa Tanzania/Afrika' : '') + ', kisha "## ' + T.answers + '" yenye majibu mafupi sahihi.' });
  return p;
}
/* ---------- Msingi (9-5): nukuu kwa awamu — kila kipengele (na kila siku) ni sehemu yake ---------- */
function nkHeads2(text){
  var h = [];
  String(text || '').split('\n').forEach(function(l){ var m = l.trim().match(/^##\s+(.*)$/); if(m) h.push(m[1].replace(/\*\*/g, '').trim()); });
  return h;
}
/* Kipengele chenye siku nyingi: AI inapanga majina mafupi ya lengo la kila siku (rahisi -> ngumu) kabla ya kuandika */
async function nkDayPlan(c, item, d, onWait){
  var raw = await nkAI(hdr(c) + 'Kipengele cha mtaala: "' + item + '" kitafundishwa kwa siku ' + d + ' kwa wanafunzi wa ' + c.grade + '. Gawa kipengele hiki katika siku ' + d + ', kwa mpangilio wa ngazi kutoka rahisi hadi ngumu, kila siku ikijengwa juu ya iliyotangulia; siku ya mwisho iwe ya matumizi na marudio. ' +
    'Andika jina fupi la lengo la kila siku (maneno 3–8), mstari mmoja kwa kila siku, bila namba, bila alama, bila maelezo. Mistari iwe hasa ' + d + '.', 300, onWait);
  var out = [];
  String(raw || '').split('\n').forEach(function(l){
    var x = l.replace(/^[\s\-*•#]+/, '').replace(/^\d+[.)]\s*/, '').replace(/^(siku( ya)?|day)\s*\d+\s*[:.\-–)]*\s*/i, '').replace(/\*\*/g, '').replace(/[:.;\s]+$/, '').trim();
    if(x.length >= 3 && x.length <= 90) out.push(x);
  });
  return out.slice(0, d);
}
function planMsingi(c){
  var p = [], T = L[c.lang] || L.sw, sel = c.ph.sel, full = c.ph.full, math = /hisabati|math/i.test(String(c.subject || ''));
  var names = sel.map(function(x){ return x.item; });
  if(full){
    p.push({ title:T.intro, max:1000, prompt: hdr(c) + 'Andika "## ' + T.intro + '": utangulizi mfupi (sentensi 3–4) unaoeleza mada hii inahusu nini na kwa nini ni muhimu, kisha malengo 3–4 ya kujifunza kwa orodha fupi. Vipengele vitakavyofundishwa: ' + names.join('; ') + '. Maneno 80–150, sentensi fupi na rahisi kwa umri wa ' + c.grade + '.' });
  }
  sel.forEach(function(s){
    var d = s.days, ladder = '', k;
    if(d > 1 && s.titles && s.titles.length){ ladder = s.titles.map(function(x, i){ return (i + 1) + ') ' + x; }).join('; '); }
    for(k = 1; k <= d; k++){
      var tt = (s.titles && s.titles[k - 1]) || '', head = s.item + (d > 1 ? ' — ' + T.day + ' ' + k + (tt ? ': ' + tt : '') : ''), day = '';
      if(d > 1){
        day = '\nKipengele hiki kinafundishwa kwa siku ' + d + (ladder ? ' kwa mpango huu: ' + ladder : ', kwa ngazi kutoka rahisi hadi ngumu') + '. Unaandika SIKU YA ' + k + ' TU' + (tt ? ' (' + tt + ')' : '') + '. ' +
          'Jenga juu ya siku zilizotangulia kwa sentensi moja ya marudio, USIRUDIE mifano yake, na usiingie kwenye ngazi za siku zinazofuata' + (k === d ? '; siku hii ni ya matumizi na marudio (matatizo ya maisha halisi)' : '') + '.';
      }
      p.push({ title:head.slice(0, 70), item:true, nonum:true, max:2600, prompt: hdr(c) +
        'Andika nukuu ya kufundishia ya kipengele hiki cha mtaala: "' + s.item + '". Ni nukuu ya mwalimu wa ' + c.grade + ': lugha rahisi, sentensi fupi, hatua kwa hatua.' + day +
        '\nAnza na kichwa "## ' + head + '" (kichwa hiki tu), kisha tumia vichwa vidogo hivi hasa, kwa mpangilio huu: ' +
        '"### ' + T.lobj + '" (sentensi 1–2: mwanafunzi atakachoweza kufanya mwisho wa kipindi), ' +
        '"### ' + T.lexp + '" (maelezo rahisi hatua kwa hatua; maneno 120–200), ' +
        '"### ' + T.lex + '" (' + (math ? 'mifano 5–6 iliyopangwa kutoka rahisi hadi ngumu, kila mmoja ukitatuliwa hatua kwa hatua; ' : 'mifano 4–6 kutoka rahisi hadi ngumu, kila mmoja na ufafanuzi mfupi; ') + 'tumia maisha ya mtoto wa Tanzania: soko, shamba, shule, nyumbani), ' +
        '"### ' + T.lpra + '" (maswali 4–5 ya mazoezi, bila majibu). ' +
        'Usiandike Utangulizi, Muhtasari wala Maswali ya Kujipima; hivyo huandikwa kando.' });
    }
  });
  if(full){
    p.push({ title:T.summary, max:1200, prompt: hdr(c) + 'Andika "## ' + T.summary + '" wa mada nzima (pointi 4–6 fupi, kila kipengele kikiguswa) na "## ' + T.keys + '" (maneno 4–6 muhimu yenye maana fupi). Sentensi fupi na rahisi.' });
    p.push({ title:T.questions, max:1800, prompt: hdr(c) + 'Andika "## ' + T.questions + '": maswali 8 ya jumla ya mada nzima yanayogusa vipengele vyote (4 ya kuchagua jibu sahihi, 4 ya majibu mafupi), kwa lugha rahisi; kisha "## ' + T.answers + '" yenye majibu sahihi mafupi.' });
  }
  return p;
}

function nkChunks(text){
  var paras = String(text||'').split(/\n{2,}/), out = [], cur = '';
  paras.forEach(function(p){
    p = p.trim(); if(!p) return;
    while(p.length > MAX_CHUNK){ if(cur){ out.push(cur); cur=''; } out.push(p.slice(0, MAX_CHUNK)); p = p.slice(MAX_CHUNK); }
    if((cur + '\n\n' + p).length > MAX_CHUNK && cur){ out.push(cur); cur = p; } else { cur = cur ? cur + '\n\n' + p : p; }
  });
  if(cur) out.push(cur);
  return out;
}
function planPicha(c, text){
  var chunks = nkChunks(text), p = [];
  var cut = chunks.length > MAX_CHUNKS;
  chunks.slice(0, MAX_CHUNKS).forEach(function(ch, i){
    p.push({ title:'Sehemu ' + (i+1), max:3200, prompt:
      'Maandishi haya yametoka kwenye picha za kurasa za kitabu/karatasi ya mwalimu (yanaweza kuwa na makosa madogo ya kusoma). Yapange kuwa nukuu safi za wanafunzi wa ' + c.grade + ' (' + c.subject + '): ' +
      'tumia vichwa ("## "), orodha na aya fupi; sahihisha makosa ya wazi ya herufi pekee; USIONDOE maudhui na USIONGEZE ukweli mpya nje ya maandishi haya. ' +
      'Andika kwa lugha ileile ya maandishi. Toa nukuu tu, bila maelezo yako.' + (c.extra ? '\nMaelekezo ya ziada ya mwalimu: ' + c.extra : '') + '\n\nMaandishi:\n"""\n' + ch + '\n"""' });
  });
  p.push({ title:'Muhtasari na Maswali', max:2200, prompt:
    'Kutokana na maandishi haya ya somo la ' + c.subject + ' (' + c.grade + '), andika muhtasari (pointi 5–8), kisha maswali ya kujipima (maswali 8 ya aina mbalimbali) na majibu mafupi. Kila sehemu iwe na kichwa cha "## ". ' +
    'Vichwa viwe kwa lugha ileile ya maandishi: kama ni Kiingereza tumia "Summary", "Review Questions", "Answers"; kama ni Kiswahili tumia "Muhtasari", "Maswali ya Kujipima", "Majibu". ' +
    'Tumia maudhui ya maandishi haya tu; usibuni ukweli. Andika kwa lugha ileile ya maandishi.\n\nMaandishi:\n"""\n' + text.slice(0, 6000) + '\n"""' });
  return { plan:p, cut:cut };
}

/* ---------- Kuita AI (kupitia callClaude iliyopo) ---------- */
async function nkAI(prompt, max, onWait){
  var lastErr, tries = 0, rate = 0;
  while(true){
    var saved = window.MT_VARIANT_NOTE; window.MT_VARIANT_NOTE = null;   // usiingize maelekezo ya Mitihani
    try{ return await callClaude(prompt, max, { reasoning_effort:'low' }); }
    catch(e){
      lastErr = e;
      var m = String((e && e.message) || e);
      if(/ingia|401|403/i.test(m)) break;   // makosa haya hayarudiwi
      if(/kikomo|limit|429|subiri/i.test(m)){   // kikomo cha muda mfupi: subiri kisha jaribu tena yenyewe (hadi mara 5)
        if(++rate > 5) break;
        await nkWait(2 + rate * 2, onWait);   // sekunde 4, 6, 8, 10, 12
        continue;
      }
      if(++tries >= 2) break;
    }
    finally{ window.MT_VARIANT_NOTE = saved; }
  }
  throw lastErr;
}

/* ---------- Kusoma picha ---------- */
function nkLoadImg(blob){
  var url = URL.createObjectURL(blob);
  return new Promise(function(res, rej){
    var i = new Image();
    i.onload = function(){ URL.revokeObjectURL(url); res(i); };
    i.onerror = function(){ URL.revokeObjectURL(url); rej(new Error('img')); };
    i.src = url;
  }).catch(function(){ return createImageBitmap(blob); });
}
async function nkToDataUrl(file){
  var src, W, H;
  try{ src = await nkLoadImg(file); }
  catch(e){
    // HEIC/HEIF (simu nyingi): badilisha kuwa JPG kwa kutumia zana zilezile za 'Soma Matokeo kwa Picha'
    var kind = ''; try{ kind = window.phSniff ? await window.phSniff(file) : ''; }catch(e1){}
    var isHeic = kind === 'heic' || /hei[cf]/i.test(String(file.type||'') + ' ' + String(file.name||''));
    if(!isHeic || !window.phLoadHeic) throw new Error('Picha haisomeki. Tumia picha ya JPG au PNG.');
    try{
      var h = await window.phLoadHeic();
      var out = await Promise.race([
        h({ blob:file, toType:'image/jpeg', quality:0.92 }),
        new Promise(function(_, no){ setTimeout(function(){ no(new Error('muda')); }, 60000); })
      ]);
      var blob = Array.isArray(out) ? out[0] : out;
      if(!blob || !blob.size) throw new Error('tupu');
      src = await nkLoadImg(blob);
    }catch(e2){
      throw new Error('Kubadilisha picha ya HEIC kumeshindwa (inahitaji intaneti mara ya kwanza). Jaribu tena au tumia JPG.');
    }
  }
  W = src.naturalWidth || src.width; H = src.naturalHeight || src.height;
  var sc = Math.min(1, 1800 / Math.max(W, H)), cv = document.createElement('canvas');
  cv.width = Math.round(W * sc); cv.height = Math.round(H * sc);
  cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', 0.85);
}
var OCR_PROMPT = 'Soma maandishi YOTE kwenye picha ya ukurasa huu wa kitabu/karatasi, kama yalivyo, kwa mpangilio wa kusoma. ' +
  'Rudisha maandishi tu bila maelezo yako. Vichwa vya habari vianze na "## ". Sehemu isiyosomeka andika [haisomeki]. Usiongeze chochote kisichokuwepo kwenye picha.';
async function nkVision(dataUrl, promptText){
  if(typeof PH_PROXY_URL === 'undefined' || !PH_PROXY_URL) throw new Error('Anwani ya seva (PH_PROXY_URL) haijawekwa.');
  var auth; try{ auth = await firebase.auth().currentUser.getIdToken(); }catch(e){ throw new Error('Hujaingia. Toka (log out) kisha ingia tena.'); }
  var models = (typeof PH_MODELS !== 'undefined' && PH_MODELS.length) ? PH_MODELS : [];
  var res, detail = '';
  for(var i=0; i<models.length; i++){
    var body = { model:models[i], temperature:0, max_tokens:3000,
      messages:[{ role:'user', content:[{ type:'text', text:(promptText || OCR_PROMPT) }, { type:'image_url', image_url:{ url:dataUrl } }] }] };
    var ctl = new AbortController(), tm = setTimeout(function(){ ctl.abort(); }, 90000);
    try{ res = await fetch(PH_PROXY_URL, { method:'POST', signal:ctl.signal, headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + auth }, body:JSON.stringify(body) }); }
    catch(e){ clearTimeout(tm); throw new Error(e && e.name === 'AbortError' ? 'Kusoma picha kumechelewa sana. Jaribu tena.' : 'Imeshindwa kuunganisha na seva. Angalia mtandao.'); }
    clearTimeout(tm);
    if(res.ok) break;
    try{ detail = (await res.text()).replace(/\s+/g,' ').slice(0,200); }catch(e){}
    if(res.status !== 404 && res.status !== 410 && res.status !== 400) break;
  }
  if(!res || !res.ok){
    var s = res ? res.status : 0;
    if(s === 401 || s === 403) throw new Error('Hujaingia au huna ruhusa. Toka (log out), ingia tena kisha jaribu.');
    if(s === 429) throw new Error('Kikomo cha maombi kimefikiwa. Subiri kidogo kisha jaribu tena.');
    throw new Error('Hitilafu ya seva' + (s ? ' ' + s : '') + (detail ? ' — ' + detail : ''));
  }
  var data = await res.json();
  var txt = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  txt = txt.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  if(!txt) throw new Error('Hakuna maandishi yaliyosomwa kwenye picha hii.');
  return txt;
}

/* ---------- Markdown nyepesi -> HTML salama ---------- */
function nkMd(text){
  var lines = esc(text).split('\n'), html = '', list = '';
  function inl(s){ return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function close(){ if(list){ html += '</' + list + '>'; list = ''; } }
  lines.forEach(function(l){
    var t = l.trim(), m;
    if(!t) return;   // mstari mtupu haukati orodha ya vitone; orodha inafungwa na mstari wa aina nyingine
    if((m = t.match(/^#{1,4}\s+(.*)$/))){ close(); html += '<h3>' + inl(m[1]) + '</h3>'; return; }
    if((m = t.match(/^[-*•]\s+(.*)$/))){ if(list !== 'ul'){ close(); html += '<ul>'; list = 'ul'; } html += '<li>' + inl(m[1]) + '</li>'; return; }
    // vipengele vya namba: namba inaandikwa wazi (si <ol>) ili ziendelee kufuatana hata kukiwa na mistari katikati (a, b, c, d)
    if((m = t.match(/^(\d+)[.)]\s+(.*)$/))){ close(); html += '<p class="nk-n"><strong>' + m[1] + '.</strong> ' + inl(m[2]) + '</p>'; return; }
    close(); html += '<p>' + inl(t) + '</p>';
  });
  close(); return html;
}

/* ---------- Uvumilivu wa kikomo, kugundua kukatika, kumbukumbu ya awamu, ukaguzi wa mwisho ---------- */
var NK_STOPW = /^(of|the|and|or|to|in|on|a|an|for|with|by|from|as|at|that|which|was|were|is|are|its|their|his|her|na|ya|wa|kwa|za|la|cha|vya|katika|au|ili|pia)$/i;
function nkSleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function nkStopErr(){ var e = new Error('stopped'); e.nkStop = true; return e; }
async function nkPause(ms){ var t = 0; while(t < ms){ if(st.stop) return; await nkSleep(250); t += 250; } }
async function nkWait(sec, onWait){
  for(var s = sec; s > 0; s--){ if(st.stop) throw nkStopErr(); if(onWait) onWait(s); await nkSleep(1000); }
  if(st.stop) throw nkStopErr();
}
function nkWaitMsg(s){ status('Kikomo cha maombi: inasubiri sekunde ' + s + ' kisha inaendelea yenyewe…'); }

/* Jibu linaonekana limekatika? (kichwa mwishoni, ** haijafungwa, sentensi inaishia na neno la kuunganisha, n.k.) */
function nkLooksCut(text){
  var t = String(text || '').replace(/\s+$/, '');
  if(!t) return true;
  var lines = t.split('\n'), last = '', i;
  for(i = lines.length - 1; i >= 0; i--){ if(lines[i].trim()){ last = lines[i].trim(); break; } }
  if(/^#{1,4}\s+/.test(last)) return true;
  if(/^\*\*[^*]+\*\*:?$/.test(last)) return true;
  if(((t.match(/\*\*/g) || []).length % 2) === 1) return true;
  var isItem = /^([-*•]|\d+[.)])\s+/.test(last);
  var plain = last.replace(/^([-*•]|\d+[.)])\s+/, '').replace(/\*\*/g, '').trim();
  if(!plain) return true;
  var tok = plain.split(/\s+/).pop(), lw = /\d/.test(tok) ? '' : tok.replace(/[^A-Za-z\u00C0-\u024F']/g, '');
  if(lw && NK_STOPW.test(lw) && !/[.!?]["”')]*$/.test(plain)) return true;
  if(/[,;:(]$/.test(plain)) return true;
  if(!isItem && !/^[a-eA-E][.)]\s/.test(plain) && plain.length >= 40 && !/[.!?:)"”’'»*]$/.test(plain)) return true;
  return false;
}
/* Kuunganisha sehemu iliyokatika na muendelezo: mstari wa mwisho ulioandikwa upya unachukua nafasi ya ule uliokatika */
function nkJoin(a, b){
  a = String(a || '').replace(/\s+$/, ''); b = String(b || '').replace(/^\s+/, '');
  if(!b) return a;
  var lines = a.split('\n'), li = lines.length - 1;
  while(li >= 0 && !lines[li].trim()) li--;
  if(li < 0) return b;
  function norm(s){ return String(s).toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]+/g, ' ').trim(); }
  var key = norm(lines[li]).slice(0, 25);
  if(key.length >= 8 && norm(b).indexOf(key) === 0){
    var head = lines.slice(0, li).join('\n').replace(/\s+$/, '');
    return (head ? head + '\n\n' : '') + b;
  }
  if(/^(#{1,4}\s|[-*•]\s|\d+[.)]\s)/.test(b)) return a + '\n\n' + b;
  return a + ' ' + b;
}
function nkHeads(text){
  var h = [];
  String(text || '').split('\n').forEach(function(l){
    var t = l.trim(), m;
    if((m = t.match(/^#{1,4}\s+(.*)$/))) h.push(m[1].replace(/\*\*/g, '').trim());
    else if((m = t.match(/^\*\*([^*]{3,80})\*\*:?$/))) h.push(m[1].trim());
  });
  return h;
}
/* Kumbukumbu ya awamu: kila sehemu inapata muundo mzima, vichwa vilivyokwisha andikwa na mwisho wa sehemu iliyotangulia */
function nkCtx(i){
  var p = st.plan[i], n = st.plan.length;
  if(!p || n < 2 || st.kind === 'picha') return '';
  var names = st.plan.map(function(x){ return x ? x.title : ''; }).filter(Boolean), done = [], k;
  for(k = 0; k < i; k++){ if(st.out[k]) done = done.concat((st.meta && (st.meta.ph || st.meta.calc)) ? nkHeads2(st.out[k]) : nkHeads(st.out[k])); }
  var c = '\n\nMUUNDO WA NUKUU HII (sehemu zote, kwa mpangilio): ' + names.join(' → ') + '.\nUNAANDIKA SASA: sehemu ya ' + (i + 1) + ' tu (' + p.title + ').';
  if(i > 0){
    if(st.meta && (st.meta.ph || st.meta.calc)) c += '\nVichwa vidogo vya kila kipengele (Lengo, Maelezo, Mifano, Zoezi) hurudiwa kwa kila kipengele: viandike tena kama ulivyoagizwa, lakini USIRUDIE maudhui yaliyokwishaandikwa.';
    if(done.length) c += '\nVichwa vilivyokwisha andikwa (USIVIRUDIE): ' + done.slice(-40).join('; ') + '.';
    var prev = String(st.out[i - 1] || '').replace(/\s+$/, '');
    if(prev) c += '\nMwisho wa sehemu iliyotangulia (kwa mtiririko tu, usiurudie):\n"""\n' + prev.slice(-350) + '\n"""';
    c += '\nUsirudie Utangulizi, maelezo, mifano wala maswali yaliyokwishaandikwa; ukihitaji kurejea jambo la awali, litaje kwa sentensi moja kisha endelea na jipya. Usipunguze kina wala urefu ulioagizwa hapo juu.';
  }
  c += '\nUkiwa na shaka na tarehe, takwimu au jina, liandike kwa ujumla; au weka mstari wa pekee mwishoni mwa sehemu ukianza na "[HAKIKI]: " ukielezea jambo hilo ili mwalimu alihakiki.';
  return c;
}
function nkContPrompt(i, txt){
  var p = st.plan[i];
  return p.prompt + nkCtx(i) + '\n\nSEHEMU HII ILIKATIKA KWA UKOMO WA UREFU. Mwisho wa maandishi yaliyokwishaandikwa:\n"""\n' + String(txt).slice(-1500) +
    '\n"""\nENDELEA: anza kwa kuandika upya mstari wa mwisho ulio hapo juu kuanzia mwanzo wake (neno kwa neno), kisha endelea mbele. USIRUDIE chochote kilicho kabla ya mstari huo. ' +
    'Usianze Utangulizi wala kichwa kipya cha sehemu; kamilisha sehemu hii kama ilivyoagizwa mwanzoni, kisha simama. Toa maandishi ya kuendelea tu.';
}
/* Mada isiyo na vipengele: AI inapanga vichwa 3–6 kwanza, kisha kila kichwa kinakuwa sehemu yake */
async function nkOutline(c, onWait){
  var raw = await nkAI(hdr(c) + (c.items.length ? 'Vipengele vya mtaala vinavyopaswa kufunikwa ndani ya mgawanyo: ' + c.items.join('; ') + '.\n' : '') + (nkSocial(c.subject) ? 'Jumuisha kipengele kinachohusu Tanzania/Afrika Mashariki pale mada inaruhusu. ' : '') + 'Gawa mada hii ndogo katika vipengele vya kufundisha, kwa mpangilio wa kimantiki; kila kipengele kiwe na kazi yake na kisirudie kingine. ' +
    'Idadi ilingane na upana wa mada: mada nyembamba vipengele 3, mada pana hadi 6. Usijumuishe Utangulizi, Mifano, Muhtasari wala Maswali (hivyo huongezwa baadaye). ' +
    'Andika kichwa kimoja kwa kila mstari, bila namba, bila alama, bila maelezo.', 500, onWait);
  var seen = {}, out = [];
  String(raw || '').split('\n').forEach(function(l){
    var s = l.replace(/^[\s\-*•#]+/, '').replace(/^\d+[.)]\s*/, '').replace(/\*\*/g, '').replace(/[:.;\s]+$/, '').trim(), key = s.toLowerCase();
    if(s.length < 4 || s.length > 90 || seen[key]) return;
    if(/^(introduction|utangulizi|examples?|mifano|summary|muhtasari|review questions|maswali|answers|majibu|key terms|maneno muhimu)\b/i.test(s)) return;
    seen[key] = 1; out.push(s);
  });
  return out.slice(0, 6);
}
/* Ukaguzi wa mwisho: kuunganisha, kupanga namba za maswali/majibu, kuondoa marudio YALIYOFANANA KABISA, kukusanya [HAKIKI], maonyo */
function nkFinalize(){
  var m = st.meta || {};
  var rep = { review:[], warn:[], info:[], cut:false };
  var out = st.out.map(function(o){ return o == null ? o : String(o); });
  out = out.map(function(o){
    if(!o) return o;
    return o.split('\n').filter(function(l){
      var x = l.match(/^[\s\-*•]*\[HAKIKI\]:?\s*(.*)$/i);
      if(x){ if(x[1]) rep.review.push(x[1].trim()); return false; }
      return true;
    }).join('\n');
  });
  var seen = {}, removed = 0, mode = '', cnt = { q:0, a:0 }, hcount = {}, hlabel = {};
  out = out.map(function(o, oi){
    if(!o) return o;
    var res = [], numbered = false, pl = st.plan[oi], isItem = !!(pl && pl.item && !pl.nonum);
    o.split('\n').forEach(function(l){
      var t = l.trim(), hm = t.match(/^#{1,4}\s+(.*)$/);
      if(hm){
        var h = hm[1].replace(/\*\*/g, '').trim();
        h = h.replace(/^(kipengele|section|part|sehemu)\s*\d*\s*[:.\-–]\s*/i, '').replace(/^\d+\s*[:.)]\s+/, '').replace(/^[:.\-–]\s*/, '').trim() || h;
        if(/^##\s/.test(t) && isItem && !numbered){ numbered = true; h = oi + '. ' + h; l = '## ' + h; }
        else if(/^##\s/.test(t)){ l = '## ' + h; }
        var hk = h.toLowerCase();
        mode = /^(review questions|maswali|questions)/i.test(h) ? 'q' : (/^(answers|majibu)/i.test(h) ? 'a' : '');
        if(mode) cnt[mode] = 0;
        if(!(st.meta && (st.meta.ph || st.meta.calc)) || /^##\s/.test(t)){ hcount[hk] = (hcount[hk] || 0) + 1; hlabel[hk] = h; }
        res.push(l); return;
      }
      var im = t.match(/^(\d+)[.)]\s+(.*)$/);
      if(mode && im){ cnt[mode]++; res.push(cnt[mode] + '. ' + im[2]); return; }
      if(!mode){
        var core = t.replace(/^([-*•]|\d+[.)])\s+/, '').replace(/\*\*/g, '').toLowerCase().replace(/\s+/g, ' ');
        if(core.length >= 60){ if(seen[core]){ removed++; return; } seen[core] = 1; }
      }
      res.push(l);
    });
    return res.join('\n');
  });
  if(removed) rep.info.push(T('Marudio yaliyofanana kabisa yaliondolewa: ' + removed));
  var dup = Object.keys(hcount).filter(function(k){ return hcount[k] > 1; }).map(function(k){ return hlabel[k] + ' (×' + hcount[k] + ')'; });
  if(dup.length) rep.warn.push(T('Vichwa vilivyojirudia (hakiki kama ni marudio): ' + dup.join('; ')));
  out.forEach(function(o, i){
    var p = st.plan[i];
    if(!p) return;
    if(!o || !String(o).trim()){ rep.warn.push(T('Sehemu ' + (i + 1) + ' haikupata maudhui — hakiki.')); rep.cut = true; return; }
    if(nkLooksCut(o)){ rep.cut = true; rep.warn.push(T('Sehemu ya "' + p.title + '" inaonekana kukatika mwishoni — hakiki.')); }
  });
  var firstH = '';
  for(var i = 0; i < out.length && !firstH; i++){ var hs = nkHeads(out[i]); if(hs.length) firstH = hs[0]; }
  if(firstH && !(st.meta && st.meta.noIntro) && !/^(introduction|utangulizi)/i.test(firstH)) rep.warn.push(T('Hati haianzi na Introduction/Utangulizi — hakiki.'));
  if(cnt.q && cnt.a && cnt.q !== cnt.a) rep.warn.push(T('Maswali ' + cnt.q + ' lakini majibu ' + cnt.a + ' — hakiki.'));
  var seenD = {}; rep.dates = [];
  out.forEach(function(o){
    if(!o) return;
    String(o).split('\n').forEach(function(l){
      var t = l.trim(); if(!t || /^#{1,4}\s/.test(t)) return;
      t.replace(/\*\*/g, '').split(/[.!?]\s+/).forEach(function(sn){
        if(/\b(1[5-9]\d\d|20\d\d)\b/.test(sn)){
          var x = sn.replace(/^([-*•]|\d+[.)])\s+/, '').trim().slice(0, 120), k = x.toLowerCase();
          if(x.length > 15 && !seenD[k] && rep.dates.length < 30){ seenD[k] = 1; rep.dates.push(x); }
        }
      });
    });
  });
  nkCheckMine(rep, out);
  st.out = out; st.review = rep;
  return rep;
}
function renderReview(){
  var el = $('nk_review'); if(!el) return;
  var r = st.review;
  if(!r){ el.innerHTML = ''; el.classList.add('hidden'); return; }
  function ul(a){ return '<ul>' + a.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  var h = '<h3>' + esc(T('Ukaguzi wa mwisho')) + '</h3>';
  if(!r.warn.length && !r.review.length) h += '<p>' + esc(T('Hakuna tatizo la muundo lililoonekana. Bado mwalimu ahakiki usahihi wa maudhui.')) + '</p>';
  if(r.warn.length) h += '<p class="nk-rv-t">' + esc(T('Maonyo')) + '</p>' + ul(r.warn);
  if(r.review.length) h += '<p class="nk-rv-t">' + esc(T('Taarifa za kuhakikiwa na mwalimu')) + '</p>' + ul(r.review);
  if(r.dates && r.dates.length) h += '<p class="nk-rv-t">' + esc(T('Tarehe na miaka ya kuhakiki (linganisha na chanzo kinachoaminika)')) + '</p>' + ul(r.dates);
  if(r.info.length) h += ul(r.info);
  el.innerHTML = h; el.classList.remove('hidden');
}
function paintProg(){
  var el = $('nk_prog'); if(!el) return;
  var n = st.plan.length;
  if(n < 2 || !st.plan[0]){ el.innerHTML = ''; return; }
  var rows = '', done = 0, i;
  for(i = 0; i < n; i++){
    if(!st.plan[i]) continue;
    var s = st.stat[i] || 'pending', lab, ic;
    if(s === 'done'){ lab = 'Imekamilika'; ic = '✔'; done++; }
    else if(s === 'cutfinal'){ lab = 'Imekatika (hakiki)'; ic = '⚠'; done++; }
    else if(s === 'cut'){ lab = 'Imekatika — inakamilishwa'; ic = '⏳'; }
    else if(s === 'progress'){ lab = 'Inaendelea'; ic = '⏳'; }
    else { lab = 'Inasubiri'; ic = '○'; }
    rows += '<div class="nk-pr ' + s + '">' + ic + ' ' + esc(T('Sehemu')) + ' ' + (i + 1) + ': ' + esc(st.plan[i].title) + ' — ' + esc(T(lab)) + '</div>';
  }
  var f = '';
  if(!st.running && st.idx > 0 && st.idx < n && st.plan[st.idx - 1]) f = '<div class="nk-pr-f">' + esc(T('Sehemu ya "' + st.plan[st.idx - 1].title + '" imekamilika. Bonyeza "Endelea" kuzalisha sehemu inayofuata.')) + '</div>';
  el.innerHTML = '<div class="nk-pr-h">' + esc(T('Sehemu zilizokamilika')) + ': ' + done + '/' + n + '</div>' + rows + f;
}

/* ---------- Kiolesura ---------- */
var CSS = '#view-nukuu .nk-tabs{display:flex;gap:8px;margin-bottom:14px}' +
'.nk-tab{flex:1;padding:10px 8px;border-radius:8px;border:1px solid rgba(244,239,225,.3);background:transparent;color:var(--chalk);font:600 13px "Helvetica Neue",Arial,sans-serif;cursor:pointer}' +
'.nk-tab.on{border-color:var(--amber);color:var(--amber);background:rgba(217,147,47,.12)}' +
'.nk-btn{padding:11px 16px;border-radius:8px;border:1px solid var(--amber);background:var(--amber);color:var(--board-dark);font:700 13.5px "Helvetica Neue",Arial,sans-serif;cursor:pointer;margin:0 8px 8px 0}' +
'.nk-btn.sec{background:transparent;color:var(--chalk);border-color:rgba(244,239,225,.35)}' +
'.nk-btn:disabled{opacity:.5;cursor:not-allowed}' +
'.nk-status{font:12.5px "Helvetica Neue",Arial,sans-serif;color:var(--sage);margin:10px 0;line-height:1.5}' +
'.nk-status.err{color:#f0b3a6}' +
'.nk-paper{position:relative;background:var(--paper);color:var(--ink);border-radius:8px;padding:22px 20px;min-height:220px;overflow:hidden}' +
'.nk-paper.nk-locked{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
'.nk-tools{display:flex;flex-wrap:wrap;margin-bottom:4px}' +
'.nk-wm{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:2}' +
'.nk-body{position:relative;z-index:1;font:15px/1.65 Georgia,serif}' +
'.nk-body h2{margin:0 0 4px;font-size:19px}.nk-body h3{margin:18px 0 6px;font-size:16px;color:var(--amber-dark)}' +
'.nk-body ul,.nk-body ol{margin:6px 0 10px 20px;padding:0}.nk-body p{margin:6px 0}' +
'.nk-meta{font:12px "Helvetica Neue",Arial,sans-serif;color:var(--muted);margin-bottom:10px}' +
'.nk-note{font:11.5px "Helvetica Neue",Arial,sans-serif;color:var(--muted);margin-top:18px;border-top:1px solid var(--paper-line);padding-top:8px}' +
'.nk-empty{font:13px "Helvetica Neue",Arial,sans-serif;color:var(--muted)}' +
'.nk-saved{margin-top:16px;border-top:1px solid rgba(244,239,225,.15);padding-top:12px}' +
'.nk-saved h3{margin:0 0 4px;font:700 14px "Helvetica Neue",Arial,sans-serif;color:var(--amber)}' +
'.nk-saved .nk-sub{font:12px "Helvetica Neue",Arial,sans-serif;color:var(--sage);margin:0 0 8px}' +
'.nk-saved .nk-empty{color:var(--sage)}' +
'.nk-saved-item{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid rgba(244,239,225,.1);font:13px "Helvetica Neue",Arial,sans-serif;color:var(--chalk)}' +
'.nk-saved-t span{color:var(--sage);font-size:12px}' +
'.nk-prog{font:12px "Helvetica Neue",Arial,sans-serif;color:var(--sage);margin:6px 0 10px;line-height:1.6}.nk-prog:empty{display:none}' +
'.nk-pr-h{font-weight:700;color:var(--chalk);margin-bottom:2px}.nk-pr.progress,.nk-pr.cut{color:var(--amber)}.nk-pr.pending{opacity:.6}.nk-pr-f{margin-top:6px;color:var(--chalk)}' +
'.nk-review{margin-top:14px;padding:12px 14px;border-radius:8px;border:1px solid rgba(244,239,225,.2);font:12.5px/1.55 "Helvetica Neue",Arial,sans-serif;color:var(--chalk)}' +
'.nk-review h3{margin:0 0 6px;font:700 14px "Helvetica Neue",Arial,sans-serif;color:var(--amber)}.nk-review ul{margin:4px 0 8px 18px;padding:0}.nk-rv-t{margin:8px 0 2px;font-weight:700}' +
'.nk-body .nk-n{padding-left:22px;text-indent:-22px}' +
'.nk-it-h{font:700 13px "Helvetica Neue",Arial,sans-serif;color:var(--amber);margin:2px 0 6px}.nk-it-tools{margin-bottom:4px}' +
'.nk-it{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(244,239,225,.1);font:13px/1.4 "Helvetica Neue",Arial,sans-serif;color:var(--chalk)}' +
'.nk-it label{flex:1;display:flex;gap:8px;align-items:flex-start;margin:0;cursor:pointer}.nk-it input[type=checkbox]{margin-top:2px;flex:none;width:auto}' +
'.nk-it .nk-d{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--sage);white-space:nowrap}.nk-it .nk-d input{width:52px;padding:5px;border-radius:6px;border:1px solid rgba(244,239,225,.3);background:transparent;color:var(--chalk)}' +
'@media print{#view-nukuu:not(.nk-lic) .nk-paper{display:none!important}#view-nukuu:not(.nk-lic)::before{content:"Nukuu ni za Preview tu — kuchapisha kunahitaji leseni.";display:block;padding:20px;font:16px Arial,sans-serif}}';

var HTML = '<div class="layout"><div class="panel">' +
'<div class="nk-tabs"><button type="button" class="nk-tab on" id="nk_ng_msingi">Shule ya Msingi</button><button type="button" class="nk-tab" id="nk_ng_sek">Sekondari</button></div>' +
'<div class="nk-tabs"><button type="button" class="nk-tab on" id="nk_tab_mtaala">📚 Kutoka mtaala</button><button type="button" class="nk-tab" id="nk_tab_picha">📷 Kutoka picha</button></div>' +
'<div class="row2"><div class="field"><label>Darasa/Kidato</label><select id="nk_grade"></select></div><div class="field"><label>Somo</label><select id="nk_subject"></select></div></div>' +
'<div class="field hidden" id="nk_em_wrap"><label>Lugha ya kufundishia / Medium of instruction</label><select id="nk_em_sel"><option value="sw">Kiswahili Medium</option><option value="en">English Medium</option></select></div>' +
'<div class="field"><label>Mada ndogo (kutoka mtaala wa TIE)</label><select id="nk_topic"></select></div>' +
'<div class="field"><label>…au andika mada mwenyewe (hiari)</label><input id="nk_topic_txt" type="text" placeholder="mfano: Vita vya Maji Maji"></div>' +
'<div id=\"nk_my_wrap\"><div class=\"field\"><label>Vipengele vyako (hiari): kimoja kwa mstari, kwa mpangilio wa kufundisha</label><textarea id=\"nk_my_items\" rows=\"6\" placeholder=\"mfano:&#10;Tetemeko la ardhi&#10;Volkano&#10;Maporomoko ya ardhi\"></textarea></div>' +
'<div class=\"nk-it-tools\"><button type=\"button\" class=\"nk-btn sec\" id=\"nk_my_split\">✂️ Gawanya vipengele vya mtaala</button><button type=\"button\" class=\"nk-btn sec\" id=\"nk_my_photo\">📷 Soma vipengele kutoka picha</button><button type=\"button\" class=\"nk-btn sec\" id=\"nk_my_clear\">🗑️ Futa orodha</button><input id=\"nk_my_file\" type=\"file\" accept=\"image/*\" multiple style=\"display:none\"></div>' +
'<p class=\"hint\">Ukiandika vipengele hapa, nukuu itaandikwa kipengele kimoja kimoja kwa mpangilio huohuo, bila AI kuunganisha wala kuongeza vipengele. Mada isiyo na vipengele inahitaji uziandike. Unaweza kuongeza \" | 2\" mwishoni mwa mstari (Msingi) kuonyesha idadi ya siku.</p>' +
'<div class=\"field\"><label>Maandishi ya rejea (hiari)</label><textarea id=\"nk_ref\" rows=\"4\" placeholder=\"Bandika maandishi kutoka kitabu cha kiada; AI itatumia hayo kama chanzo kikuu cha ukweli.\"></textarea></div></div>' +
'<div id="nk_items_wrap" class="hidden"><div class="nk-it-h">Vipengele vya kutengeneza</div><div class="nk-it-tools"><button type="button" class="nk-btn sec" id="nk_it_all">Chagua vyote</button><button type="button" class="nk-btn sec" id="nk_it_none">Ondoa vyote</button></div><div id="nk_items"></div>' +
'<p class="hint">Weka tiki kwenye vipengele unavyotaka. "Siku" = idadi ya siku utakazofundisha kipengele hicho; nukuu hugawanywa kwa ngazi, kutoka rahisi hadi ngumu. Ukichagua vyote, nukuu hujumuisha Utangulizi, Muhtasari na Maswali; ukichagua baadhi tu, unapata vipengele vilivyochaguliwa tu.</p></div>' +
'<div id="nk_photo_box" class="hidden"><div class="field"><label>Picha za kurasa (hadi ' + MAX_PHOTOS + ' kwa kila upakiaji)</label><input id="nk_files" type="file" accept="image/*" multiple></div>' +
'<button type="button" class="nk-btn sec" id="nk_read">📷 Soma picha</button><button type="button" class="nk-btn sec" id="nk_clear">🗑️ Futa maandishi</button>' +
'<div class="field"><label>Maandishi yaliyosomwa (yahakiki na urekebishe kabla ya kutengeneza)</label><textarea id="nk_src" rows="8" placeholder="Maandishi ya picha yataonekana hapa. Unaweza kuongeza kurasa zaidi hata siku nyingine; yanahifadhiwa kwenye simu hii."></textarea></div>' +
'<p class="hint" id="nk_srcinfo"></p></div>' +
'<div class="field"><label>Maelekezo ya ziada (hiari)</label><textarea id="nk_extra" placeholder="mfano: eleza kwa mifano ya Tanzania"></textarea></div>' +
'<button type="button" class="nk-btn" id="nk_go">⚡ Tengeneza Nukuu</button><button type="button" class="nk-btn sec hidden" id="nk_stop">⏹ Simamisha</button><button type="button" class="nk-btn sec hidden" id="nk_resume">▶ Endelea</button>' +
'<div class="nk-status" id="nk_status"></div><div class="nk-prog" id="nk_prog"></div>' +
'<p class="hint">Wenye leseni wanaweza kupakua Word na kunakili; wasio na leseni wanaona <b>Preview</b> tu. Ni rasimu ya AI: mwalimu ahakiki kabla ya kutumia darasani.</p></div>' +
'<div class="output-panel" style="background:transparent;box-shadow:none"><div class="nk-tools"><button type="button" class="nk-btn" id="nk_dl">⬇️ Pakua Word</button><button type="button" class="nk-btn sec" id="nk_copy">📋 Nakili</button></div><div class="nk-paper nk-locked" id="nk_paper"><div class="nk-wm" id="nk_wm"></div><div class="nk-body" id="nk_body"><p class="nk-empty">Chagua somo na mada kisha bonyeza "Tengeneza Nukuu".</p></div></div>' +
'<div class="nk-review hidden" id="nk_review"></div>' +
'<div class="nk-saved"><h3>Nukuu Zilizohifadhiwa</h3><p class="nk-sub">Nukuu huhifadhiwa kiotomatiki kwenye simu/kivinjari hiki tu. Ukifuta data ya kivinjari zitapotea.</p><div id="nk_saved_list"></div></div></div></div>';

function status(msg, isErr){ var s = $('nk_status'); if(!s) return; s.textContent = msg || ''; s.className = 'nk-status' + (isErr ? ' err' : ''); }
function setBusy(b){
  st.running = b;
  $('nk_go').disabled = b; $('nk_read').disabled = b || st.photoBusy;
  $('nk_stop').classList.toggle('hidden', !b);
  if(b) $('nk_resume').classList.add('hidden');
}
function paintWatermark(){
  var w = who(), t = 'PREVIEW — Msaidizi wa Mwalimu' + (w ? ' · ' + w : '');
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="230"><text x="20" y="130" transform="rotate(-24 280 115)" font-family="Arial" font-size="17" font-weight="700" fill="#000" fill-opacity="0.11">' + xml(t) + '</text></svg>';
  $('nk_wm').style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}
function lic(){ try{ var l = window.__msLic && window.__msLic(); return !!(l && l.licensed); }catch(e){ return false; } }
function applyLic(){
  var on = lic(), v = $('view-nukuu'), pp = $('nk_paper'), wm = $('nk_wm');
  if(v) v.classList.toggle('nk-lic', on);
  if(pp) pp.classList.toggle('nk-locked', !on);
  if(wm) wm.style.display = on ? 'none' : 'block';
  var dl = $('nk_dl'); if(dl) dl.textContent = on ? '⬇️ Pakua Word' : '🔒 Pakua Word (leseni)';
}
function render(){
  applyLic();
  var m = st.meta || {}, T = L[m.lang] || L.sw, h = '';
  if(!st.out.length){ $('nk_body').innerHTML = '<p class="nk-empty">Chagua somo na mada kisha bonyeza "Tengeneza Nukuu".</p>'; return; }
  h += '<h2>' + esc(T.title) + ' — ' + esc(m.subject) + '</h2><div class="nk-meta">' + esc(m.grade) + (m.topic ? ' · ' + esc(m.topic) : '') + '</div>';
  st.out.forEach(function(o){ if(o) h += nkMd(o); });
  if(st.idx >= st.plan.length) h += '<div class="nk-note">' + esc(T.draft) + '</div>';
  $('nk_body').innerHTML = h;
}
function download(){
  if(!st.out.length){ status('Tengeneza nukuu kwanza kabla ya kupakua.', true); return; }
  if(!lic()){ alert(T('Kupakua Nukuu kunahitaji leseni ya malipo ya Msaidizi wa Mwalimu. Preview inapatikana kwa majaribio.')); return; }
  if(st.running){ status('Subiri uzalishaji ukamilike kabla ya kupakua.', true); return; }
  if(((st.plan.length && st.idx < st.plan.length) || (st.review && st.review.cut)) && !confirm(T('Nukuu hii haijakamilika au ina sehemu zilizokatika. Pakua hata hivyo?'))) return;
  if(typeof domToDocxParagraphs !== 'function' || typeof downloadDocxParagraphs !== 'function'){ alert(T('Zana ya Word haijapakia. Pakia ukurasa upya (una mtandao?) kisha jaribu tena.')); return; }
  var m = st.meta || {};
  try{ downloadDocxParagraphs(domToDocxParagraphs($('nk_body')), 'Nukuu_' + (m.subject||'') + '_' + (m.topic||m.grade||''), null); }
  catch(e){ alert(T('Imeshindikana kutengeneza Word: ' + ((e && e.message) || e))); }
}
function copyText(){
  if(!st.out.length){ status('Tengeneza nukuu kwanza kabla ya kunakili.', true); return; }
  if(!lic()){ alert(T('Kunakili Nukuu kunahitaji leseni ya malipo ya Msaidizi wa Mwalimu.')); return; }
  var t = $('nk_body').innerText;
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(function(){ status('Nukuu imenakiliwa ✔'); }, function(){ status('Imeshindwa kunakili.', true); }); }
  else status('Kivinjari hiki hakiruhusu kunakili.', true);
}

/* ---------- Mada, maandishi ya picha, rasimu ---------- */
function curTopic(){
  var g = $('nk_grade').value, sb = $('nk_subject').value;
  var rec = nkRec(g, sb), raw = nkRecRaw(g, sb), sel = $('nk_topic').value, txt = $('nk_topic_txt').value.trim();
  var r = { main:'', sub:'', items:[], label:'', key:'' };   // key = jina la asili (Kiswahili) kwa rasimu, ili lugha ibadilike bila kupoteza maandishi
  if(txt){ r.sub = txt; r.label = txt; r.key = txt; return r; }
  if(rec && sel){
    var p = sel.split('|'), k = rec.k[+p[0]], m = k && k.m && k.m[+p[1]];
    if(k && m){
      r.main = (k.n||'') + ' ' + (k.j||''); r.sub = (m.n||'') + ' ' + (m.j||''); r.items = (m.c||[]).slice(); r.label = r.sub.trim();
      var rk = raw && raw.k && raw.k[+p[0]], rm = rk && rk.m && rk.m[+p[1]];
      r.key = rm ? ((rm.n||'') + ' ' + (rm.j||'')).trim() : r.label;
    }
  }
  return r;
}
/* ---------- 9-7: Vipengele vya mwalimu ---------- */
var nkMine = [];
function nkMyItems(){
  var el = $('nk_my_items'); if(!el || st.mode !== 'mtaala') return [];
  var seen = {}, out = [];
  String(el.value || '').split('\n').forEach(function(l){
    var d = 1, x = String(l).replace(/\u00a0/g, ' ').trim(), m = x.match(/\s*\|\s*(\d{1,2})\s*$/);
    if(m){ d = Math.min(10, Math.max(1, parseInt(m[1], 10) || 1)); x = x.slice(0, m.index).trim(); }
    x = x.replace(/^[\s\-*•·]+/, '').replace(/^\d+[.)]\s+/, '').replace(/\s+/g, ' ').trim();
    if(x.length < 2) return;
    if(x.length > 140) x = x.slice(0, 140);
    var k = x.toLowerCase(); if(seen[k]) return; seen[k] = 1; out.push({ item:x, days:d });
  });
  return out.slice(0, 15);
}
/* Kigawanya kisicho na AI: \"... (mfano a, b na c)\" -> mistari tofauti */
function nkSplitItems(items){
  var out = [];
  (items || []).forEach(function(it){
    var x = String(it || '').trim(), m = x.match(/^(.*?)\s*\(\s*(?:mfano|mifano|mf\.?|e\.g\.?|for example|such as|including|ikiwemo|kama)\s*[:\-]?\s*([^)]*)\)\s*(.*)$/i);
    if(!m){ if(x) out.push(x); return; }
    var base = (m[1] + ' ' + m[3]).replace(/\s+/g, ' ').replace(/[:.\s]+$/, '').trim();
    var parts = m[2].split(/\s*[,;]\s*|\s+(?:na|and)\s+/i).map(function(z){ return z.trim(); }).filter(function(z){ return z.length > 1; });
    if(parts.length < 2){ out.push(x); return; }
    parts.forEach(function(z){ out.push(base + ': ' + z); });
  });
  return out;
}
function nkMyChange(){ try{ nkRenderItems(); }catch(e){} }
function nkMySplit(){
  var t = curTopic(), list = nkSplitItems(t.items || []);
  if(!list.length){ status('Chagua mada ndogo kutoka mtaala kwanza (au andika vipengele mwenyewe).', true); return; }
  var el = $('nk_my_items');
  if(el.value.trim() && !confirm(T('Orodha iliyopo itabadilishwa. Endelea?'))) return;
  el.value = list.join('\n'); nkMyChange();
  status(T('Vipengele vimegawanywa. Hariri, ongeza au panga upya kulingana na unavyofundisha, kisha bonyeza \"Tengeneza Nukuu\".'));
}
var LIST_PROMPT = 'Hii ni picha ya ukurasa wa kitabu cha kiada au muhtasari (yaliyomo au vichwa vya mada). Orodhesha vichwa vya mada ndogo/vipengele vinavyoonekana, kwa mpangilio uleule wa ukurasa, kimoja kwa mstari, bila maelezo yako. ' +
  'Nakili kama vilivyoandikwa; usibuni wala usiongeze chochote. Kama hakuna orodha ya vipengele kwenye picha, andika neno moja tu: HAKUNA.';
async function nkMyPhoto(ev){
  var files = Array.prototype.slice.call((ev && ev.target && ev.target.files) || []).slice(0, 4);
  if(!files.length) return;
  var btn = $('nk_my_photo'); btn.disabled = true;
  var added = 0, bad = 0, lastErr = '';
  for(var i = 0; i < files.length; i++){
    status('Inasoma picha ' + (i + 1) + ' kati ya ' + files.length + '…');
    try{
      var txt = await nkVision(await nkToDataUrl(files[i]), LIST_PROMPT), lines = [];
      String(txt || '').split('\n').forEach(function(l){
        var x = l.replace(/^[\s#\-*•·]+/, '').replace(/^\d+(\.\d+)*[.)]?\s+/, '').replace(/[\s.…_·\-]{2,}\d{1,3}\s*$/, '').replace(/\*\*/g, '').trim();
        if(x.length >= 3 && x.length <= 140 && !/^hakuna\b/i.test(x)) lines.push(x);
      });
      if(lines.length){ var el = $('nk_my_items'); el.value = (el.value.trim() ? el.value.replace(/\s+$/, '') + '\n' : '') + lines.join('\n'); added += lines.length; }
    }catch(e){ bad++; var raw = (e && e.message) || String(e); lastErr = T(raw); if(/ingia|kikomo/i.test(raw)) break; }
  }
  btn.disabled = false; ev.target.value = ''; nkMyChange();
  if(bad && !added) status(lastErr || 'Imeshindwa kusoma picha.', true);
  else if(!added) status('Hakuna orodha ya vipengele iliyoonekana kwenye picha. Jaribu picha ya yaliyomo ya mada, au andika mwenyewe.', true);
  else status('Vipengele ' + added + ' vimesomwa ✔ Hakiki orodha: futa visivyohusika na upange kama unavyofundisha, kisha bonyeza \"Tengeneza Nukuu\".' + (bad ? ' (picha ' + bad + ' zimeshindikana)' : ''));
}
function nkCheckMine(rep, out){
  if(!(st.meta && st.meta.mine) || !nkMine.length) return;
  function nz(z){ return String(z || '').toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]+/g, ' ').trim(); }
  var heads = []; out.forEach(function(o){ heads = heads.concat(nkHeads2(o)); });
  var hz = heads.map(nz), last = -1, miss = [], order = false;
  nkMine.forEach(function(it){
    var k = nz(it).slice(0, 30), at = -1, j;
    for(j = 0; j < hz.length; j++){ if(k && hz[j].indexOf(k) >= 0){ at = j; break; } }
    if(at < 0) miss.push(it); else { if(at < last) order = true; last = Math.max(last, at); }
  });
  if(miss.length) rep.warn.push(T('Vipengele visivyoonekana kama vichwa kwenye nukuu (hakiki): ' + miss.join('; ')));
  if(order) rep.warn.push(T('Mpangilio wa vipengele kwenye nukuu hauendani na orodha yako — hakiki.'));
}

/* ---------- Msingi (9-5): kuchagua vipengele na siku ---------- */
function nkItemsEligible(){
  if(nkMyItems().length) return false;
  if(st.ngazi !== 'msingi' || st.mode !== 'mtaala') return false;
  var tx = $('nk_topic_txt'); if(tx && tx.value.trim()) return false;
  var t = curTopic(); return !!(t.sub && t.items && t.items.length);
}
function nkRenderItems(){
  var wrap = $('nk_items_wrap'), box = $('nk_items'); if(!wrap || !box) return;
  if(!nkItemsEligible()){ wrap.classList.add('hidden'); return; }
  var t = curTopic(), tk = $('nk_grade').value + '|' + $('nk_subject').value + '|' + $('nk_topic').value, n = t.items.length;
  if(st.sel.tk !== tk || st.sel.n !== n){ st.sel = { tk:tk, n:n, on:t.items.map(function(){ return true; }), days:t.items.map(function(){ return 1; }) }; }
  var h = '';
  t.items.forEach(function(it, i){
    h += '<div class="nk-it"><label><input type="checkbox" data-i="' + i + '"' + (st.sel.on[i] ? ' checked' : '') + '><span>' + esc(it) + '</span></label>' +
      '<span class="nk-d"><span>Siku</span><input type="number" min="1" max="10" data-d="' + i + '" value="' + (st.sel.days[i] || 1) + '"></span></div>';
  });
  box.innerHTML = h; wrap.classList.remove('hidden');
}
function nkItemsChange(e, final){
  var el = e && e.target; if(!el || !el.hasAttribute) return;
  if(el.hasAttribute('data-i')){ st.sel.on[+el.getAttribute('data-i')] = !!el.checked; return; }
  if(el.hasAttribute('data-d')){
    var v = parseInt(el.value, 10); if(!(v >= 1)) v = 1; if(v > 10) v = 10;
    st.sel.days[+el.getAttribute('data-d')] = v;
    if(final) el.value = v;
  }
}
function draftKey(){ return [$('nk_grade').value, $('nk_subject').value, curTopic().key].join('|'); }
function loadDraft(){ var d = lsGet(LS_DRAFT)[draftKey()]; $('nk_src').value = (d && d.text) || ''; srcInfo(); }
function saveDraft(pagesAdded){
  var all = lsGet(LS_DRAFT), k = draftKey(), d = all[k] || { pages:0 };
  d.text = $('nk_src').value; d.pages = (d.pages||0) + (pagesAdded||0); all[k] = d; lsSet(LS_DRAFT, all); srcInfo();
}
function srcInfo(){
  var d = lsGet(LS_DRAFT)[draftKey()], n = $('nk_src').value.length;
  $('nk_srcinfo').textContent = n ? ('Maandishi: herufi ' + n + (d && d.pages ? ' · kurasa zilizosomwa: ' + d.pages : '') + '. Yamehifadhiwa kwenye simu hii.') : 'Hakuna maandishi bado.';
}
/* ---------- English Medium (Msingi): kiteuzi cha lugha na majina ya kuonyesha ---------- */
function nkEmOn(){ try{ return st.ngazi === 'msingi' && !!window.MsEM && window.MsEM.medium() === 'en' && window.MS_EM_DISABLED !== true && !!window.MS_EM_DATA; }catch(e){ return false; } }
function nkGradeText(g){ if(!nkEmOn()) return g; try{ return window.MsEM.gradeLabel(g, null) || g; }catch(e){ return g; } }
function nkSubjText(sub, g){ if(!nkEmOn()) return sub; try{ return window.MsEM.subjectLabel(sub, g) || sub; }catch(e){ return sub; } }
function nkSyncEm(){
  var w = $('nk_em_wrap'), s = $('nk_em_sel'); if(!w || !s) return;
  var avail = false;
  try{ avail = st.ngazi === 'msingi' && !!window.MsEM && window.MS_EM_DISABLED !== true && !!window.MS_EM_DATA && window.MsEM.isPrimary($('nk_grade').value); }catch(e){}
  w.classList.toggle('hidden', !avail);
  try{ if(avail && s.value !== window.MsEM.medium()) s.value = window.MsEM.medium(); }catch(e){}
}
function nkRelabel(){
  var g = $('nk_grade'), s = $('nk_subject'); if(!g || !s) return;
  Array.prototype.forEach.call(g.options, function(o){ o.text = nkGradeText(o.value); });
  Array.prototype.forEach.call(s.options, function(o){ o.text = nkSubjText(o.value, g.value); });
}
function nkApplyMedium(){
  try{
    nkSyncEm(); nkRelabel();
    var tp = $('nk_topic'), keep = tp.value; fillTopics();
    try{ if(keep) tp.value = keep; }catch(e){}
    nkRenderItems();
    if(window.__nkI18nRefresh) window.__nkI18nRefresh();
    updateTitle();
  }catch(e){}
}
function fillTopics(){
  var rec = nkRec($('nk_grade').value, $('nk_subject').value), sel = $('nk_topic');
  sel.innerHTML = '';
  var groups = nkTopicOptions(rec);
  if(!groups.length){ sel.appendChild(new Option('— Mtaala wa somo hili bado haujaingizwa; andika mada hapa chini —', '')); nkRenderItems(); return; }
  sel.appendChild(new Option('— Chagua mada ndogo —', ''));
  groups.forEach(function(g){ var og = document.createElement('optgroup'); og.label = g.label; g.items.forEach(function(i){ og.appendChild(new Option(i.label, i.v)); }); sel.appendChild(og); });
  nkRenderItems();
}
function nkGrades(){ return st.ngazi === 'msingi' ? primaryGrades : secondaryGrades; }
function nkSubjects(grade){
  if(st.ngazi === 'msingi') return primarySubjectsByGrade[grade] || primarySubjectsByGrade['Darasa la 7'];
  var n = parseInt(String(grade||'').replace(/\D/g,''), 10) || 1;
  if(n >= 5) return secondaryALevelSubjects;
  return n <= 2 ? secondaryOLevelSubjects.concat(typeof SECONDARY_2023_EXTRA_SUBJECTS !== 'undefined' ? SECONDARY_2023_EXTRA_SUBJECTS : []) : secondaryOLevelSubjects;
}
function fillSubjects(){ var s = $('nk_subject'); s.innerHTML = ''; var gv = $('nk_grade').value; nkSubjects(gv).forEach(function(x){ s.appendChild(new Option(nkSubjText(x, gv), x)); }); fillTopics(); loadDraft(); nkSyncEm(); }
function refresh(){
  var g = $('nk_grade'); g.innerHTML = '';
  nkGrades().forEach(function(x){ g.appendChild(new Option(nkGradeText(x), x)); });
  fillSubjects();
}
function nkSetNgazi(n){
  st.ngazi = n;
  $('nk_ng_msingi').classList.toggle('on', n === 'msingi'); $('nk_ng_sek').classList.toggle('on', n === 'sekondari');
  refresh(); updateTitle();
  if(window.__nkI18nRefresh) window.__nkI18nRefresh();
}
function setMode(m){
  st.mode = m;
  $('nk_tab_mtaala').classList.toggle('on', m === 'mtaala'); $('nk_tab_picha').classList.toggle('on', m === 'picha');
  $('nk_photo_box').classList.toggle('hidden', m !== 'picha'); try{ $('nk_my_wrap').classList.toggle('hidden', m === 'picha'); }catch(e){} nkRenderItems();
}

/* ---------- Kuhifadhi nukuu (kiotomatiki, kwenye kivinjari hiki) ---------- */
var LS_SAVED = 'nukuu_saved_v1', SAVED_MAX = 30;
function savedGet(){ try{ var a = JSON.parse(localStorage.getItem(LS_SAVED) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function savedPut(a){ try{ localStorage.setItem(LS_SAVED, JSON.stringify(a)); return true; }catch(e){ return false; } }
function autosave(){
  if(!st.meta || !st.meta.id || !st.out.length) return;
  var rec = { id:st.meta.id, grade:st.meta.grade, subject:st.meta.subject, topic:st.meta.topic, lang:st.meta.lang,
    out:st.out.slice(), done:st.idx >= st.plan.length, savedAt:new Date().toISOString() };
  var list = savedGet(), i = list.findIndex(function(x){ return x.id === rec.id; });
  if(i >= 0) list[i] = rec; else list.unshift(rec);
  if(list.length > SAVED_MAX) list.length = SAVED_MAX;
  var dropped = 0;
  while(!savedPut(list)){
    if(list.length <= 1){ status('Nafasi ya kuhifadhi imejaa; nukuu hii haikuhifadhiwa. Futa nukuu za zamani.', true); return; }
    list.pop(); dropped++;
  }
  if(dropped) status('Nafasi ya kuhifadhi imejaa — nukuu za zamani zaidi zimeondolewa.', true);
  renderSaved();
}
function renderSaved(){
  var box = $('nk_saved_list'); if(!box) return;
  var list = savedGet(), en = isEnNk(st.ngazi), h = '';
  if(!list.length){ box.innerHTML = '<p class="nk-empty">Hakuna nukuu zilizohifadhiwa bado.</p>'; return; }
  list.forEach(function(r){
    var d = ''; try{ d = new Date(r.savedAt).toLocaleDateString(en ? 'en-GB' : 'sw-TZ'); }catch(e){}
    h += '<div class="nk-saved-item"><div class="nk-saved-t"><b>' + esc(r.subject) + '</b> — ' + esc(r.grade) + '<br><span>' + esc(r.topic || '') + ' · ' + esc(d) + (r.done ? '' : ' · <i>Haijakamilika</i>') + '</span></div>' +
      '<div><button type="button" class="nk-btn sec" data-act="open" data-id="' + esc(r.id) + '">📂 Fungua</button><button type="button" class="nk-btn sec" data-act="del" data-id="' + esc(r.id) + '">🗑️ Futa</button></div></div>';
  });
  box.innerHTML = h;
}
function savedClick(e){
  var b = e.target && e.target.closest ? e.target.closest('button[data-act]') : null; if(!b) return;
  var id = b.getAttribute('data-id'), list = savedGet();
  if(b.getAttribute('data-act') === 'del'){
    if(!confirm(T('Futa nukuu hii iliyohifadhiwa?'))) return;
    savedPut(list.filter(function(x){ return x.id !== id; })); renderSaved(); return;
  }
  var r = list.filter(function(x){ return x.id === id; })[0]; if(!r) return;
  if(st.running){ status('Subiri nukuu inayotengenezwa imalize kwanza.', true); return; }
  nkMine = []; st.meta = { id:r.id, grade:r.grade, subject:r.subject, topic:r.topic, lang:r.lang };
  st.out = r.out.slice(); st.plan = r.out.map(function(){ return null; }); if(!r.done) st.plan.push(null); st.idx = r.out.length;
  st.stat = r.out.map(function(){ return 'done'; }); st.part = {}; st.review = null; renderReview();
  $('nk_resume').classList.add('hidden'); render(); paintProg(); status('');
  try{ $('nk_paper').scrollIntoView({ behavior:'smooth', block:'start' }); }catch(x){}
}

/* ---------- Vitendo ---------- */
async function readPhotos(){
  var files = Array.prototype.slice.call($('nk_files').files || []);
  if(!files.length){ status('Chagua picha kwanza.', true); return; }
  var warn = '';
  if(files.length > MAX_PHOTOS){ files = files.slice(0, MAX_PHOTOS); warn = ' (zimechukuliwa picha ' + MAX_PHOTOS + ' za kwanza; zilizobaki pakia mara nyingine)'; }
  st.photoBusy = true; $('nk_read').disabled = true;
  var ok = 0, bad = 0, lastErr = '';
  for(var i=0; i<files.length; i++){
    status('Inasoma picha ' + (i+1) + ' kati ya ' + files.length + '…' + warn);
    try{
      var txt = await nkVision(await nkToDataUrl(files[i]));
      var cur = $('nk_src').value;
      if((cur + txt).length > MAX_SRC){ status('Maandishi yamefika kikomo (herufi ' + MAX_SRC + '). Tengeneza nukuu kwanza, kisha endelea na kurasa zingine.', true); break; }
      $('nk_src').value = (cur ? cur + '\n\n' : '') + txt; ok++; saveDraft(1);
    }catch(e){ bad++; var raw = (e && e.message) || String(e); lastErr = T(raw); if(/ingia|kikomo/i.test(raw)) break; }
  }
  $('nk_files').value = ''; st.photoBusy = false; $('nk_read').disabled = st.running;
  if(bad) status('Picha ' + ok + ' zimesomwa, ' + bad + ' zimeshindikana: ' + lastErr + ' ' + warn, true);
  else status('Picha ' + ok + ' zimesomwa ✔ Hakiki maandishi kisha bonyeza "Tengeneza Nukuu".' + warn);
}
async function run(from){
  st.stop = false; setBusy(true);
  var n = st.plan.length;
  try{
    for(var i = from; i < n; i++){
      if(st.stop){ status('Imesimamishwa. Bonyeza "Endelea" kuendelea.'); $('nk_resume').classList.remove('hidden'); return; }
      var p = st.plan[i], txt = st.out[i];
      if(!p){ status('Nukuu hii iliyohifadhiwa haiwezi kuendelezwa. Bonyeza "Tengeneza Nukuu" kuanza upya.', true); return; }
      st.stat[i] = 'progress'; paintProg();
      if(!txt || !st.part[i]){
        status('Inatengeneza sehemu ' + (i+1) + ' kati ya ' + n + ' (' + p.title + ')… usifunge ukurasa');
        txt = await nkAI(p.prompt + nkCtx(i), p.max, nkWaitMsg);
        st.out[i] = txt; st.part[i] = true; render();
      }
      var guard = 0;
      while(nkLooksCut(txt) && guard < 2){   // sehemu imekatika: ikamilishe pale pale badala ya kuanza upya
        guard++;
        st.stat[i] = 'cut'; paintProg();
        status('Sehemu ' + (i+1) + ' (' + p.title + ') imekatika — inakamilishwa…');
        await nkPause(3000); if(st.stop) throw nkStopErr();
        var more = await nkAI(nkContPrompt(i, txt), p.max, nkWaitMsg);
        txt = nkJoin(txt, more); st.out[i] = txt; render();
      }
      st.part[i] = false;
      st.stat[i] = nkLooksCut(txt) ? 'cutfinal' : 'done';
      st.idx = i + 1; render(); autosave(); paintProg();
      if(i < n - 1){
        status('Sehemu ya "' + p.title + '" imekamilika ✔ (' + (i+1) + '/' + n + '). Inaendelea na sehemu inayofuata…');
        await nkPause(3000);   // pumziko fupi ili kikomo cha maombi kisifikiwe
      }
    }
    var rep = nkFinalize(); render(); autosave(); renderReview();
    if(rep.warn.length) status('Imekamilika, lakini kuna maonyo ' + rep.warn.length + ' kwenye ukaguzi (chini ya nukuu). Yahakiki kabla ya kutumia.', true);
    else status('Imekamilika ✔ Hii ni Preview ya rasimu; ihakiki.');
  }catch(e){
    if(e && e.nkStop) status('Imesimamishwa. Bonyeza "Endelea" kuendelea.');
    else status('⚠️ ' + T((e && e.message) || e) + ' — sehemu zilizokamilika zimebaki; bonyeza "Endelea" kujaribu tena.', true);
    $('nk_resume').classList.remove('hidden');
  }finally{ setBusy(false); paintProg(); }
}
async function start(){
  if(st.running) return;
  var grade = $('nk_grade').value, subject = $('nk_subject').value, t = curTopic();
  var lang0 = nkLang(st.ngazi, subject, grade), emLab = (lang0 === 'en' && nkEmOn());
  var c = { grade:(emLab ? nkGradeText(grade) : grade), subject:(emLab ? nkSubjText(subject, grade) : subject), ngazi:st.ngazi, lang:lang0, main:t.main, sub:t.sub, items:t.items, extra:$('nk_extra').value.trim() };
  st.kind = st.mode;
  if(st.mode === 'mtaala'){
    if(!t.sub){ status('Chagua mada ndogo kutoka mtaala au andika mada.', true); return; }
    var my = nkMyItems(); nkMine = [];
    c.ref = (($('nk_ref') && $('nk_ref').value) || '').trim().slice(0, 6000);
    if(my.length){ c.items = my.map(function(x){ return x.item; }); c.mine = true; nkMine = c.items.slice(); }
    else if(!c.items.length || (c.ngazi === 'sekondari' && c.items.length < 3)){
      status('Mada hii haina vipengele vya mtaala vya kutosha. Andika vipengele vyake kimoja kwa mstari (kwa mpangilio wa kufundisha) kwenye sanduku la \"Vipengele vyako\", kisha bonyeza Tengeneza Nukuu.', true); return;
    }
    if(c.ngazi === 'sekondari' && c.items.length < 3 && !c.mine){   // mada bila vipengele (au vipengele chini ya 3): panga vichwa kwanza (kinga dhidi ya marudio)
      st.stop = false; setBusy(true); status('Inapanga vichwa vya mada…');
      try{ var heads = await nkOutline(c, nkWaitMsg); if(heads.length >= 3) c.items = heads; }
      catch(e){ if(e && e.nkStop){ setBusy(false); status('Imesimamishwa.'); return; } }   // makosa mengine: tumia mpango wa kawaida
      setBusy(false);
    }
    if(c.ngazi === 'msingi' && c.items.length >= 1 && (c.mine || !$('nk_topic_txt').value.trim())){   // 9-5: msingi kwa awamu (kipengele kimoja kimoja)
      var okSel = !c.mine && st.sel && st.sel.n === c.items.length, ph = [], z;
      for(z = 0; z < c.items.length; z++){
        if(c.mine){ ph.push({ item:c.items[z], days:my[z].days || 1 }); continue; }
        if(!okSel || st.sel.on[z]) ph.push({ item:c.items[z], days:okSel ? Math.min(10, Math.max(1, parseInt(st.sel.days[z], 10) || 1)) : 1 });
      }
      if(!ph.length){ status('Chagua angalau kipengele kimoja.', true); return; }
      if(ph.some(function(x){ return x.days > 1; })){
        st.stop = false; setBusy(true); status('Inapanga siku za vipengele…');
        try{ for(z = 0; z < ph.length; z++){ if(ph[z].days > 1) ph[z].titles = await nkDayPlan(c, ph[z].item, ph[z].days, nkWaitMsg); } }
        catch(e){ if(e && e.nkStop){ setBusy(false); status('Imesimamishwa.'); return; } }   // makosa mengine: siku zitapangwa bila majina
        setBusy(false);
      }
      c.ph = { sel:ph, full:ph.length === c.items.length };
    }
    st.plan = c.ph ? planMsingi(c) : planMtaala(c);
  }else{
    var text = $('nk_src').value.trim();
    if(text.length < 200){ status('Soma picha kwanza (au andika/bandika maandishi ya kutosha) kabla ya kutengeneza.', true); return; }
    var r = planPicha(c, text); st.plan = r.plan;
    if(r.cut) status('Maandishi ni marefu: sehemu ' + MAX_CHUNKS + ' za kwanza tu ndizo zitatengenezwa.');
  }
  st.out = []; st.idx = 0; st.stat = []; st.part = {}; st.review = null; renderReview();
  st.meta = { id:String(Date.now()), grade:c.grade, subject:c.subject, topic:t.label + (c.ph && !c.ph.full ? ' — ' + c.ph.sel.map(function(x){ return x.item; }).join(', ').slice(0, 80) : ''), lang:c.lang, calc:!!(c.ngazi === 'sekondari' && /hisabati|math|fizikia|physics|kemia|chemistry|bookkeeping|accounts|commerce|biashara/i.test(String(c.subject || ''))), ph:!!c.ph, mine:!!c.mine, noIntro:!!(c.ph && !c.ph.full) };
  render(); paintProg(); run(0);
}

/* Uchunguzi: fungua tovuti kwa anwani ikiishia ?nkdiag=1 kuona hali ya nukuu.js kwenye skrini (wateja hawaoni). */
var NKDIAG = false; try{ NKDIAG = location.search.indexOf('nkdiag') >= 0; }catch(e){}
function nkDiag(txt, ok){
  if(!NKDIAG || !document.body) return;
  var el = document.getElementById('nk-diag');
  if(!el){ el = document.createElement('div'); el.id = 'nk-diag'; el.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483647;padding:6px 10px;font:12px/1.4 Arial,sans-serif;color:#fff;'; document.body.appendChild(el); }
  el.style.background = ok ? '#1b7f3b' : '#b00020'; el.textContent = txt;
}
var NK = { card:null, view:null, style:null, booted:false, tries:0 };
function missingGlobals(){
  var m = [];
  function chk(n, ok){ try{ if(!ok()) m.push(n); }catch(e){ m.push(n); } }
  chk('showView', function(){ return typeof showView === 'function'; });
  chk('callClaude', function(){ return typeof callClaude === 'function'; });
  chk('MTAALA_TIE', function(){ return typeof MTAALA_TIE !== 'undefined'; });
  chk('primaryGrades', function(){ return typeof primaryGrades !== 'undefined'; });
  chk('secondaryGrades', function(){ return typeof secondaryGrades !== 'undefined'; });
  chk('primarySubjectsByGrade', function(){ return typeof primarySubjectsByGrade !== 'undefined'; });
  chk('secondaryOLevelSubjects', function(){ return typeof secondaryOLevelSubjects !== 'undefined'; });
  chk('secondaryALevelSubjects', function(){ return typeof secondaryALevelSubjects !== 'undefined'; });
  chk('titles', function(){ return typeof titles === 'object'; });
  return m;
}
function placeCard(grid){
  var anchor = null;
  grid.querySelectorAll('.task-card').forEach(function(c){ if(/showView\('andalio'\)/.test(c.getAttribute('onclick') || '')) anchor = c; });
  if(anchor && anchor.nextSibling) grid.insertBefore(NK.card, anchor.nextSibling); else grid.appendChild(NK.card);
}
/* Kinga: app ikijenga upya Dashibodi na kuondoa kadi/skrini, zinarudishwa zenyewe. */
function ensure(){
  try{
    if(!NK.booted) return;
    var wrap = document.querySelector('.wrap'), grid = document.querySelector('#view-dashboard .card-grid');
    if(!wrap || !grid) return;
    if(!document.getElementById('view-nukuu')) wrap.appendChild(NK.view);
    if(!document.getElementById('nk_card')) placeCard(grid);
    if(!document.getElementById('nk-css')) document.head.appendChild(NK.style);
  }catch(e){}
}
function boot(){
  var miss = missingGlobals();
  if(miss.length){ window.__nukuuDiag = { booted:false, missing:miss }; return false; }
  var wrap = document.querySelector('.wrap'), grid = document.querySelector('#view-dashboard .card-grid');
  if(!wrap || !grid){ window.__nukuuDiag = { booted:false, missing:['.wrap / #view-dashboard .card-grid'] }; return false; }
  var style = document.createElement('style'); style.id = 'nk-css'; style.textContent = CSS; document.head.appendChild(style); NK.style = style;

  titles.nukuu = 'Nukuu za Somo';
  var view = document.createElement('div'); view.id = 'view-nukuu'; view.className = 'hidden'; view.innerHTML = HTML; wrap.appendChild(view); NK.view = view;

  var card = document.createElement('div'); card.className = 'task-card'; card.id = 'nk_card'; NK.card = card;
  card.innerHTML = '<div class="icon">📖</div><h3>Nukuu za Somo</h3><p>Nukuu za mada: AI kutoka mtaala wa TIE, au piga picha kurasa za kitabu/karatasi upate nukuu safi (Preview).</p>';
  card.addEventListener('click', function(){ st.ngazi = (typeof currentNgazi === 'string' && currentNgazi === 'sekondari') ? 'sekondari' : 'msingi'; updateTitle(); showView('nukuu'); nkSetNgazi(st.ngazi); renderSaved(); setMode(st.mode); paintWatermark(); applyLic(); });
  placeCard(grid);

  $('nk_grade').addEventListener('change', fillSubjects);
  $('nk_subject').addEventListener('change', function(){ fillTopics(); loadDraft(); });
  $('nk_topic').addEventListener('change', function(){ loadDraft(); nkRenderItems(); });
  $('nk_topic_txt').addEventListener('input', function(){ loadDraft(); nkRenderItems(); });
  $('nk_em_sel').addEventListener('change', function(){ try{ if(window.MsEM){ window.MsEM.setMedium(this.value); try{ window.MsEM.sync(); }catch(e){} } }catch(e){} nkApplyMedium(); });
  $('nk_src').addEventListener('input', function(){ saveDraft(0); });
  $('nk_tab_mtaala').addEventListener('click', function(){ setMode('mtaala'); });
  $('nk_tab_picha').addEventListener('click', function(){ setMode('picha'); });
  $('nk_read').addEventListener('click', readPhotos);
  $('nk_clear').addEventListener('click', function(){ if(!$('nk_src').value || confirm(T('Futa maandishi yote ya mada hii?'))){ $('nk_src').value = ''; var a = lsGet(LS_DRAFT); delete a[draftKey()]; lsSet(LS_DRAFT, a); srcInfo(); } });
  $('nk_ng_msingi').addEventListener('click', function(){ nkSetNgazi('msingi'); });
  $('nk_ng_sek').addEventListener('click', function(){ nkSetNgazi('sekondari'); });
  $('nk_dl').addEventListener('click', download);
  $('nk_copy').addEventListener('click', copyText);
  $('nk_go').addEventListener('click', start);
  $('nk_my_items').addEventListener('input', nkMyChange);
  $('nk_my_split').addEventListener('click', nkMySplit);
  $('nk_my_photo').addEventListener('click', function(){ $('nk_my_file').click(); });
  $('nk_my_file').addEventListener('change', nkMyPhoto);
  $('nk_my_clear').addEventListener('click', function(){ $('nk_my_items').value = ''; nkMyChange(); });
  $('nk_items').addEventListener('input', function(e){ nkItemsChange(e, false); });
  $('nk_items').addEventListener('change', function(e){ nkItemsChange(e, true); });
  $('nk_it_all').addEventListener('click', function(){ st.sel.on = st.sel.on.map(function(){ return true; }); nkRenderItems(); });
  $('nk_it_none').addEventListener('click', function(){ st.sel.on = st.sel.on.map(function(){ return false; }); nkRenderItems(); });
  $('nk_stop').addEventListener('click', function(){ st.stop = true; status('Inasimamisha baada ya sehemu hii…'); });
  $('nk_resume').addEventListener('click', function(){ if(!st.running && st.idx < st.plan.length){ $('nk_resume').classList.add('hidden'); run(st.idx); } });
  $('nk_saved_list').addEventListener('click', savedClick); renderSaved();
  var paper = $('nk_paper');
  ['copy','cut','contextmenu','dragstart','selectstart'].forEach(function(ev){ paper.addEventListener(ev, function(e){ if(!lic()) e.preventDefault(); }); });
  NK.booted = true; window.__nukuuDiag = { booted:true, missing:[] };
  return true;
}

/* ---------- Tafsiri ya Kiingereza (Sekondari + English): Nukuu na Zana za Kuchora ---------- */
var MC_DICT = {"✨ Chora Kiotomatiki": "✨ Draw Automatically", "Uwanja": "Canvas", "⤢ Panua Uwanja": "⤢ Expand Canvas", "✋ Sogeza": "✋ Pan", "☝ Chagua": "☝ Select", "Punguza mwonekano": "Zoom out", "Kuza mwonekano": "Zoom in", "Rudi kwenye mwonekano wa kawaida": "Reset to normal view", "Ongeza nafasi chini": "Add space below", "⬍ Ongeza urefu": "⬍ Increase height", "Ongeza nafasi kulia": "Add space to the right", "⬌ Ongeza upana": "⬌ Increase width", "💾 Hifadhi": "💾 Save", "▲ Ficha zana": "▲ Hide tools", "Umbo": "Shapes", "☝️ Chagua": "☝️ Select", "▭ Mstatili": "▭ Rectangle", "◻ Mraba": "◻ Square", "◯ Mduara": "◯ Circle", "⬭ Duaradufu": "⬭ Ellipse", "△ Pembetatu": "△ Triangle", "⬠ Poligoni": "⬠ Polygon", "✎ Poligoni huru": "✎ Freehand polygon", "✔ Maliza": "✔ Finish", "Mistari": "Lines", "╱ Mstari": "╱ Line", "➝ Mshale": "➝ Arrow", "∠ Pembe": "∠ Angle", "✏️ Kalamu": "✏️ Pen", "〰 Mto": "〰 River", "🛣 Barabara": "🛣 Road", "↔ Kipimo": "↔ Dimension", "Maandishi": "Text", "🔤 Maandishi": "🔤 Text", "🏷 Lebo + mstari": "🏷 Label + line", "▭ Kisanduku": "▭ Box", "◇ Uamuzi": "◇ Decision", "⬬ Mwanzo/Mwisho": "⬬ Start/End", "Alama": "Symbols", "Ramani / Jiografia": "Maps / Geography", "Dira (K, KS, M, MG)": "Compass (N, S, E, W)", "Mshale wa Kaskazini": "North arrow", "Gridi ya latitudo/longitudo": "Latitude/longitude grid", "Gridi ya koordinati (x,y)": "Coordinate grid (x,y)", "Mlima": "Mountain", "Mji": "Town", "Kijiji": "Village", "Shule": "School", "Hospitali": "Hospital", "Alama ya mahali": "Location marker", "Ziwa": "Lake", "Sayansi": "Science", "Bika (beaker)": "Beaker", "Chupa ya koniko": "Conical flask", "Mrija wa majaribio": "Test tube", "Kipimajoto": "Thermometer", "📍 Weka alama": "📍 Place symbol", "Picha": "Images", "🖼️ Ingiza Picha kutoka Gallery": "🖼️ Insert Image from Gallery", "✂ Kata": "✂ Crop", "↺ Rudisha ukataji": "↺ Undo crop", "Rangi/Unene": "Colour/Thickness", "Mstari": "Line", "Jaza": "Fill", "Unene": "Thickness", "Kitone": "Dashed", "Herufi": "Font size", "Pande": "Sides", "Hariri": "Edit", "↶ Tendua": "↶ Undo", "↷ Rudia": "↷ Redo", "＋ Kubwa": "＋ Larger", "－ Ndogo": "－ Smaller", "✎ Hariri maandishi": "✎ Edit text", "⧉ Nakili": "⧉ Duplicate", "⬆ Mbele": "⬆ Bring forward", "⬇ Nyuma": "⬇ Send backward", "🗑 Futa": "🗑 Delete", "🧹 Futa Yote": "🧹 Clear All", "Karatasi": "Paper", "Mlalo 800×600": "Landscape 800×600", "Mlalo mpana 800×400": "Wide landscape 800×400", "Mraba 600×600": "Square 600×600", "Wima 600×800": "Portrait 600×800", "Wima mrefu 800×1200": "Tall portrait 800×1200", "Mlalo mkubwa 1200×800": "Large landscape 1200×800", "Wima kubwa 1000×1400": "Large portrait 1000×1400", "Mraba mkubwa 1200×1200": "Large square 1200×1200", "Mrefu sana 800×1800": "Extra tall 800×1800", "Gridi": "Grid", "Namba": "Numbers", "Nata kwenye gridi": "Snap to grid", "Hatua": "Step", "Pikseli ngapi ni sentimita 1 kwa mistari ya kipimo": "How many pixels equal 1 centimetre for dimension lines", "px kwa cm": "px per cm", "Faili": "File", "Jina la mchoro": "Drawing name", "Aina ya mchoro": "Drawing type", "Aina: —": "Type: —", "Jiometria": "Geometry", "Hisabati": "Mathematics", "Sayansi na viumbe": "Science and living things", "Vifaa na mashine": "Equipment and machines", "Picha zangu (Gallery)": "My images (Gallery)", "Nyingine": "Other", "💾 Hifadhi kama Mpya": "💾 Save as New", "📄 Mpya": "📄 New", "🖨️ Chapisha": "🖨️ Print", "✔ Tumia kwenye mtihani": "✔ Use in exam", "Ramani za kufundishia ni michoro rahisi unayochora mwenyewe; mfumo huu hauna data ya ramani sahihi za maeneo yote.": "Teaching maps are simple drawings that you draw yourself; this system has no accurate map data for all areas.", "Maktaba ya Michoro na Picha Zangu": "My Drawings and Images Library", "🔍 Tafuta kwa jina": "🔍 Search by name", "Zote": "All", "🖼️ Zenye picha": "🖼️ With images", "✏️ Zilizochorwa tu": "✏️ Drawn only", "⬇️ Nakala rudufu (.json)": "⬇️ Backup (.json)", "⬆️ Rejesha (.json)": "⬆️ Restore (.json)", "📌 Michoro na picha huhifadhiwa": "📌 Drawings and images are saved", "ndani ya kivinjari cha kifaa hiki tu": "only inside this device's browser", "(hakuna seva). Ukifuta data ya kivinjari, ukibadili simu au kivinjari, vitapotea. Bonyeza \"Nakala rudufu\" mara kwa mara na uhifadhi faili hilo mahali salama (mf. WhatsApp, Drive au kompyuta).": "(no server). If you clear the browser data, or change phone or browser, they will be lost. Press \"Backup\" regularly and keep that file somewhere safe (e.g. WhatsApp, Drive or a computer).", "Mfumo huu hauthibitishi usahihi wa kisayansi au wa kijiografia wa ramani na michoro — mwalimu athibitishe kabla ya kuitumia kwenye mtihani.": "This system does not verify the scientific or geographic accuracy of maps and drawings — the teacher should verify before using them in an exam.", "Maelekezo ya mchoro, mf: Chora mraba wenye kila upande wa sentimita 5. / Chora duara lenye kipenyo cha sentimita 8. / Chora pembetatu yenye msingi sentimita 6 na kimo sentimita 4.": "Drawing instructions, e.g.: Draw a square with each side 5 centimetres. / Draw a circle with a diameter of 8 centimetres. / Draw a triangle with a base of 6 centimetres and a height of 4 centimetres.", "⤡ Rudi Ukubwa wa Kawaida": "⤡ Back to Normal Size", "▼ Onyesha zana": "▼ Show tools", "✔ Weka mabadiliko kwenye mtihani": "✔ Apply changes to the exam", "✔ Tumia kwenye swali/mtihani": "✔ Use in question/exam", "Zana za Kuchora (Offline)": "Drawing Tools (Offline)", "Chora maumbo, ramani rahisi, michoro ya sayansi na chati, au ingiza picha kutoka Gallery — bila intaneti. Hifadhi na utumie kwenye maswali na mitihani.": "Draw shapes, simple maps, science diagrams and charts, or insert images from the Gallery — without internet. Save and use them in questions and exams.", "Alama imewekwa. Kwa gridi ya latitudo/longitudo, bonyeza \"Hariri maandishi\" kubadilisha namba. Ni kiolezo cha kufundishia, si ramani sahihi ya eneo.": "Symbol placed. For the latitude/longitude grid, press \"Edit text\" to change the numbers. It is a teaching template, not an accurate map of the area.", "Chagua picha kwanza kwa \"☝ Chagua\", kisha bonyeza \"✂ Kata\".": "First select the image with \"☝ Select\", then press \"✂ Crop\".", "Inasoma picha…": "Reading image…", "Kisanduku kiko nje ya picha au ni kidogo mno — jaribu tena ndani ya picha.": "The box is outside the image or too small — try again inside the image.", "Pembe imewekwa. \"Hariri maandishi\" hukuwezesha kuiita (mf. x) badala ya digrii.": "Angle placed. \"Edit text\" lets you name it (e.g. x) instead of degrees.", "Picha hii haijakatwa.": "This image has not been cropped.", "Picha ni ya aina ya HEIC/HEIF. Inabadilishwa kuwa JPG… (sekunde 5–30; usifunge ukurasa)": "The image is HEIC/HEIF. Converting to JPG… (5–30 seconds; do not close the page)", "Sasa gusa mahali pa kuweka lebo.": "Now tap where to place the label.", "⏳ AI inatengeneza mchoro, subiri sekunde chache…": "⏳ AI is creating the drawing, wait a few seconds…", "⚠️ AI haikuweza kutengeneza mchoro unaotumika. Jaribu tena au tumia maelekezo mafupi zaidi.": "⚠️ AI could not create a usable drawing. Try again or use shorter instructions.", "⚠️ Andika kwanza maelekezo ya mchoro, mf. \"Chora mraba wenye kila upande wa sentimita 5.\"": "⚠️ First type the drawing instructions, e.g. \"Draw a square with each side 5 centimetres.\"", "✓ Picha imeingizwa. Iburute kuisogeza; duara jeupe kubadilisha ukubwa (uwiano unabaki); \"✂ Kata\" kukata; kisha tumia Maandishi, Mshale au Lebo juu yake. Hifadhi ukimaliza.": "✓ Image inserted. Drag it to move it; use the white circle to resize (proportions are kept); \"✂ Crop\" to crop; then use Text, Arrow or Label on top of it. Save when you finish.", "✓ Picha imekatwa. Bonyeza \"↺ Rudisha ukataji\" kurudisha sehemu zilizokatwa.": "✓ Image cropped. Press \"↺ Undo crop\" to restore the cropped parts.", "✓ Ukataji umerudishwa.": "✓ Crop restored."};
var NK_DICT = {"Vipengele vyako (hiari): kimoja kwa mstari, kwa mpangilio wa kufundisha": "Your topics (optional): one per line, in teaching order", "✂️ Gawanya vipengele vya mtaala": "✂️ Split curriculum items", "📷 Soma vipengele kutoka picha": "📷 Read topics from a photo", "🗑️ Futa orodha": "🗑️ Clear list", "Maandishi ya rejea (hiari)": "Reference text (optional)", "Bandika maandishi kutoka kitabu cha kiada; AI itatumia hayo kama chanzo kikuu cha ukweli.": "Paste text from the textbook; the AI will use it as the main source of facts.", "Ukiandika vipengele hapa, nukuu itaandikwa kipengele kimoja kimoja kwa mpangilio huohuo, bila AI kuunganisha wala kuongeza vipengele. Mada isiyo na vipengele inahitaji uziandike. Unaweza kuongeza \" | 2\" mwishoni mwa mstari (Msingi) kuonyesha idadi ya siku.": "If you write topics here, the notes are written one topic at a time in the same order, without the AI merging or adding topics. A topic with no items needs you to write them. You can add \" | 2\" at the end of a line (Primary) to set the number of days.", "Tarehe na miaka ya kuhakiki (linganisha na chanzo kinachoaminika)": "Dates and years to verify (check against a reliable source)", "Nukuu za Somo": "Lesson Notes", "Nukuu za mada: AI kutoka mtaala wa TIE, au piga picha kurasa za kitabu/karatasi upate nukuu safi (Preview).": "Notes by topic: AI from the TIE curriculum, or photograph pages of a book/paper to get clean notes (Preview).", "Shule ya Msingi": "Primary School", "Sekondari": "Secondary", "📚 Kutoka mtaala": "📚 From curriculum", "📷 Kutoka picha": "📷 From photos", "Darasa/Kidato": "Class/Form", "Somo": "Subject", "Hisabati": "Mathematics", "Historia ya Tanzania na Maadili": "Tanzanian History and Ethics", "Mada ndogo (kutoka mtaala wa TIE)": "Sub-topic (from the TIE curriculum)", "…au andika mada mwenyewe (hiari)": "…or type your own topic (optional)", "mfano: Vita vya Maji Maji": "e.g. The Maji Maji War", "Picha za kurasa (hadi 15 kwa kila upakiaji)": "Page photos (up to 15 per upload)", "📷 Soma picha": "📷 Read photos", "🗑️ Futa maandishi": "🗑️ Clear text", "Maandishi yaliyosomwa (yahakiki na urekebishe kabla ya kutengeneza)": "Text read from photos (check and correct before generating)", "Maandishi ya picha yataonekana hapa. Unaweza kuongeza kurasa zaidi hata siku nyingine; yanahifadhiwa kwenye simu hii.": "Text from the photos will appear here. You can add more pages even on another day; it is saved on this phone.", "Maelekezo ya ziada (hiari)": "Extra instructions (optional)", "mfano: eleza kwa mifano ya Tanzania": "e.g. explain with examples from Tanzania", "⚡ Tengeneza Nukuu": "⚡ Generate Notes", "⏹ Simamisha": "⏹ Stop", "▶ Endelea": "▶ Continue", "Wenye leseni wanaweza kupakua Word na kunakili; wasio na leseni wanaona": "Licensed users can download Word and copy; unlicensed users see", "tu. Ni rasimu ya AI: mwalimu ahakiki kabla ya kutumia darasani.": "only. This is an AI draft: the teacher should verify it before using it in class.", "⬇️ Pakua Word": "⬇️ Download Word", "🔒 Pakua Word (leseni)": "🔒 Download Word (licence)", "📋 Nakili": "📋 Copy", "Chagua somo na mada kisha bonyeza \"Tengeneza Nukuu\".": "Choose a subject and topic, then press \"Generate Notes\".", "— Chagua mada ndogo —": "— Choose a sub-topic —", "— Mtaala wa somo hili bado haujaingizwa; andika mada hapa chini —": "— The curriculum for this subject is not added yet; type a topic below —", "Chagua picha kwanza.": "Choose photos first.", "Imesimamishwa. Bonyeza \"Endelea\" kuendelea.": "Stopped. Press \"Continue\" to carry on.", "Imekamilika ✔ Hii ni Preview ya rasimu; ihakiki.": "Completed ✔ This is a draft Preview; please verify it.", "Chagua mada ndogo kutoka mtaala au andika mada.": "Choose a sub-topic from the curriculum or type a topic.", "Soma picha kwanza (au andika/bandika maandishi ya kutosha) kabla ya kutengeneza.": "Read photos first (or type/paste enough text) before generating.", "Inasimamisha baada ya sehemu hii…": "Stopping after this section…", "Hakuna maandishi bado.": "No text yet.", "Nukuu imenakiliwa ✔": "Notes copied ✔", "Imeshindwa kunakili.": "Copy failed.", "Kivinjari hiki hakiruhusu kunakili.": "This browser does not allow copying.", "Tengeneza nukuu kwanza kabla ya kupakua.": "Generate notes first before downloading.", "Tengeneza nukuu kwanza kabla ya kunakili.": "Generate notes first before copying.", "Picha haisomeki. Tumia picha ya JPG au PNG.": "The image cannot be read. Use a JPG or PNG image.", "Kubadilisha picha ya HEIC kumeshindwa (inahitaji intaneti mara ya kwanza). Jaribu tena au tumia JPG.": "Converting the HEIC image failed (needs internet the first time). Try again or use a JPG.", "Hakuna maandishi yaliyosomwa kwenye picha hii.": "No text was read from this image.", "Kikomo cha maombi kimefikiwa. Subiri kidogo kisha jaribu tena.": "The request limit has been reached. Wait a bit and try again.", "Hujaingia au huna ruhusa. Toka (log out), ingia tena kisha jaribu.": "You are not signed in or lack permission. Log out, sign in again, then try.", "Hujaingia. Toka (log out) kisha ingia tena.": "You are not signed in. Log out, then sign in again.", "Kusoma picha kumechelewa sana. Jaribu tena.": "Reading the image took too long. Try again.", "Imeshindwa kuunganisha na seva. Angalia mtandao.": "Could not connect to the server. Check your network.", "Kupakua Nukuu kunahitaji leseni ya malipo ya Msaidizi wa Mwalimu. Preview inapatikana kwa majaribio.": "Downloading notes requires a paid licence of Msaidizi wa Mwalimu. Preview is available for trial.", "Kunakili Nukuu kunahitaji leseni ya malipo ya Msaidizi wa Mwalimu.": "Copying notes requires a paid licence of Msaidizi wa Mwalimu.", "Zana ya Word haijapakia. Pakia ukurasa upya (una mtandao?) kisha jaribu tena.": "The Word tool has not loaded. Reload the page (are you online?) and try again.", "Futa maandishi yote ya mada hii?": "Delete all the text for this topic?", "Kidato 1": "Form I", "Kidato 2": "Form II", "Kidato 3": "Form III", "Kidato 4": "Form IV", "Kidato 5": "Form V", "Kidato 6": "Form VI", "Darasa la 1": "Standard 1", "Darasa la 2": "Standard 2", "Darasa la 3": "Standard 3", "Darasa la 4": "Standard 4", "Darasa la 5": "Standard 5", "Darasa la 6": "Standard 6", "Darasa la 7": "Standard 7", "Darasa la Awali": "Pre-Primary"};

NK_DICT['Nukuu Zilizohifadhiwa'] = 'Saved Notes';
NK_DICT['Nukuu huhifadhiwa kiotomatiki kwenye simu/kivinjari hiki tu. Ukifuta data ya kivinjari zitapotea.'] = 'Notes are saved automatically on this phone/browser only. If you clear the browser data they will be lost.';
NK_DICT['Hakuna nukuu zilizohifadhiwa bado.'] = 'No saved notes yet.';
NK_DICT['📂 Fungua'] = '📂 Open'; NK_DICT['🗑️ Futa'] = '🗑️ Delete'; NK_DICT['Haijakamilika'] = 'Incomplete';
NK_DICT['Futa nukuu hii iliyohifadhiwa?'] = 'Delete this saved note?';
NK_DICT['Subiri nukuu inayotengenezwa imalize kwanza.'] = 'Wait for the notes being generated to finish first.';
NK_DICT['Nafasi ya kuhifadhi imejaa; nukuu hii haikuhifadhiwa. Futa nukuu za zamani.'] = 'Storage is full; these notes were not saved. Delete old notes.';
NK_DICT['Nafasi ya kuhifadhi imejaa — nukuu za zamani zaidi zimeondolewa.'] = 'Storage is full — the oldest saved notes were removed.';
NK_DICT['Subiri uzalishaji ukamilike kabla ya kupakua.'] = 'Wait for generation to finish before downloading.';
NK_DICT['Nukuu hii haijakamilika au ina sehemu zilizokatika. Pakua hata hivyo?'] = 'These notes are incomplete or have cut-off sections. Download anyway?';
NK_DICT['Imesimamishwa.'] = 'Stopped.'; NK_DICT['Inapanga vichwa vya mada…'] = 'Planning the topic headings…';
NK_DICT['Nukuu hii iliyohifadhiwa haiwezi kuendelezwa. Bonyeza "Tengeneza Nukuu" kuanza upya.'] = 'These saved notes cannot be continued. Press "Generate Notes" to start again.';
NK_DICT['Sehemu'] = 'Section'; NK_DICT['Sehemu zilizokamilika'] = 'Completed sections'; NK_DICT['Imekamilika'] = 'Completed'; NK_DICT['Inaendelea'] = 'In progress'; NK_DICT['Inasubiri'] = 'Pending';
NK_DICT['Imekatika — inakamilishwa'] = 'Cut off — being completed'; NK_DICT['Imekatika (hakiki)'] = 'Cut off (please check)';
NK_DICT['Ukaguzi wa mwisho'] = 'Final check'; NK_DICT['Maonyo'] = 'Warnings'; NK_DICT['Taarifa za kuhakikiwa na mwalimu'] = 'Items for the teacher to verify';
NK_DICT['Hakuna tatizo la muundo lililoonekana. Bado mwalimu ahakiki usahihi wa maudhui.'] = 'No structural problem was found. The teacher should still verify the accuracy of the content.';
NK_DICT['Hati haianzi na Introduction/Utangulizi — hakiki.'] = 'The document does not start with an Introduction — please check.';
NK_DICT['Lugha ya kufundishia / Medium of instruction'] = 'Medium of instruction';
NK_DICT['Vipengele vya kutengeneza'] = 'Components to generate'; NK_DICT['Chagua vyote'] = 'Select all'; NK_DICT['Ondoa vyote'] = 'Clear all'; NK_DICT['Siku'] = 'Days';
NK_DICT['Weka tiki kwenye vipengele unavyotaka. "Siku" = idadi ya siku utakazofundisha kipengele hicho; nukuu hugawanywa kwa ngazi, kutoka rahisi hadi ngumu. Ukichagua vyote, nukuu hujumuisha Utangulizi, Muhtasari na Maswali; ukichagua baadhi tu, unapata vipengele vilivyochaguliwa tu.'] = 'Tick the components you want. "Days" = the number of days you will teach that component; the notes are split into levels, from easy to hard. If you select all, the notes include an Introduction, Summary and Questions; if you select only some, you get just the selected components.';
NK_DICT['Chagua angalau kipengele kimoja.'] = 'Choose at least one component.'; NK_DICT['Inapanga siku za vipengele…'] = 'Planning the days for each component…';
var MC_PATS = [
  [/^Nukta (\d+) kati ya 3 imewekwa\.$/, 'Point $1 of 3 placed.'],
  [/^Uwanja sasa ni (.+)\. Mchoro wako haujaguswa\.$/, 'The canvas is now $1. Your drawing was not touched.'],
  [/^✓ Mchoro umetengenezwa kwa AI \((\d+) vipengele\)\. Angalia usahihi wa sayansi\/majina, uhariri kwa zana za mkono, kisha bonyeza "Hifadhi"\.$/, '✓ Drawing created with AI ($1 elements). Check the scientific accuracy and names, edit with the manual tools, then press "Save".'],
  [/^✓ Mchoro umetengenezwa \((\d+) (?:maumbo|umbo), (.+) px kwa cm, bila AI\)\. Unaweza kuuhariri kwa zana za mkono, kisha bonyeza "Hifadhi"\.(.*)$/, '✓ Drawing created ($1 shape(s), $2 px per cm, no AI). You can edit it with the manual tools, then press "Save".$3']
];
var NK_PATS = [
  [/^Inasoma picha (\d+) kati ya (\d+)… \(zimechukuliwa picha (\d+) za kwanza; zilizobaki pakia mara nyingine\)$/, 'Reading photo $1 of $2… (the first $3 photos were taken; upload the rest another time)'],
  [/^Inasoma picha (\d+) kati ya (\d+)…$/, 'Reading photo $1 of $2…'],
  [/^Picha (\d+) zimesomwa ✔ Hakiki maandishi kisha bonyeza "Tengeneza Nukuu"\.(.*)$/, '$1 photos read ✔ Check the text, then press "Generate Notes".$2'],
  [/^Picha (\d+) zimesomwa, (\d+) zimeshindikana: (.*)$/, '$1 photos read, $2 failed: $3'],
  [/^Maandishi yamefika kikomo \(herufi (\d+)\)\. Tengeneza nukuu kwanza, kisha endelea na kurasa zingine\.$/, 'The text has reached the limit ($1 characters). Generate the notes first, then continue with other pages.'],
  [/^Inatengeneza sehemu (\d+) kati ya (\d+) \((.*)\)… usifunge ukurasa$/, 'Generating section $1 of $2 ($3)… do not close the page'],
  [/^⚠️ (.*) — sehemu zilizokamilika zimebaki; bonyeza "Endelea" kujaribu tena\.$/, '⚠️ $1 — the completed sections are kept; press "Continue" to try again.'],
  [/^Maandishi ni marefu: sehemu (\d+) za kwanza tu ndizo zitatengenezwa\.$/, 'The text is long: only the first $1 sections will be generated.'],
  [/^Maandishi: herufi (\d+) · kurasa zilizosomwa: (\d+)\. Yamehifadhiwa kwenye simu hii\.$/, 'Text: $1 characters · pages read: $2. Saved on this phone.'],
  [/^Maandishi: herufi (\d+)\. Yamehifadhiwa kwenye simu hii\.$/, 'Text: $1 characters. Saved on this phone.'],
  [/^Imeshindikana kutengeneza Word: (.*)$/, 'Failed to create the Word file: $1'],
  [/^Kikomo cha maombi: inasubiri sekunde (\d+) kisha inaendelea yenyewe…$/, 'Request limit reached: waiting $1 seconds, then continuing automatically…'],
  [/^Sehemu (\d+) \((.*)\) imekatika — inakamilishwa…$/, 'Section $1 ($2) was cut off — completing it…'],
  [/^Sehemu ya "(.*)" imekamilika ✔ \((\d+)\/(\d+)\)\. Inaendelea na sehemu inayofuata…$/, 'Section "$1" completed ✔ ($2/$3). Continuing with the next section…'],
  [/^Sehemu ya "(.*)" imekamilika\. Bonyeza "Endelea" kuzalisha sehemu inayofuata\.$/, 'The section "$1" is complete. Press "Continue" to generate the next section.'],
  [/^Imekamilika, lakini kuna maonyo (\d+) kwenye ukaguzi \(chini ya nukuu\)\. Yahakiki kabla ya kutumia\.$/, 'Completed, but there are $1 warnings in the final check (below the notes). Please review them before use.'],
  [/^Sehemu ya "(.*)" inaonekana kukatika mwishoni — hakiki\.$/, 'The section "$1" appears to be cut off at the end — please check.'],
  [/^Sehemu (\d+) haikupata maudhui — hakiki\.$/, 'Section $1 received no content — please check.'],
  [/^Maswali (\d+) lakini majibu (\d+) — hakiki\.$/, '$1 questions but $2 answers — please check.'],
  [/^Vichwa vilivyojirudia \(hakiki kama ni marudio\): (.*)$/, 'Repeated headings (check whether they are repetitions): $1'],
  [/^Marudio yaliyofanana kabisa yaliondolewa: (\d+)$/, 'Exact duplicate lines removed: $1']
];

/* Lugha ya sasa kama mfumo wa app: English inatumika kwa Sekondari tu. */
function curLang(){ try{ return (typeof window.getSecLang === 'function' && window.getSecLang()) || localStorage.getItem('mw_sec_lang') || 'sw'; }catch(e){ return 'sw'; } }
function isEn(ngazi){ return ngazi === 'sekondari' && curLang() === 'en'; }
function isEnNk(ngazi){
  if(ngazi === 'msingi'){ try{ return !!window.MsEM && window.MsEM.medium() === 'en' && window.MS_EM_DISABLED !== true && !!window.MS_EM_DATA; }catch(e){ return false; } }
  return isEn(ngazi);
}
function dashNgazi(){ try{ return typeof currentNgazi === 'string' ? currentNgazi : 'msingi'; }catch(e){ return 'msingi'; } }
function trLookup(raw, D, P){
  var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(String(raw)), core = m[2].replace(/\s+/g, ' ');
  if(!core) return null;
  if(Object.prototype.hasOwnProperty.call(D, core)) return m[1] + D[core] + m[3];
  for(var i = 0; i < P.length; i++){ if(P[i][0].test(core)) return m[1] + core.replace(P[i][0], P[i][1]) + m[3]; }
  return null;
}
function T(sw){ try{ if(!isEnNk(st.ngazi)) return sw; var r = trLookup(sw, NK_DICT, NK_PATS); return r === null ? sw : r; }catch(e){ return sw; } }
var TRN = window.WeakMap ? new WeakMap() : null, TRA = window.WeakMap ? new WeakMap() : null;
function trApply(root, D, P, on){
  if(!root || !TRN) return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, nodes = [];
  while((n = w.nextNode())) nodes.push(n);
  nodes.forEach(function(t){
    var par = t.parentNode; if(!par) return;
    var tag = par.tagName;
    if(tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    if(tag === 'OPTION' && !par.hasAttribute('value')) return;   // thamani ya option isibadilike
    var rec = TRN.get(t);
    if(on){
      var base = (rec && t.nodeValue === rec.t) ? rec.o : t.nodeValue, tr = trLookup(base, D, P);
      if(tr !== null && tr !== t.nodeValue){ TRN.set(t, { o:base, t:tr }); t.nodeValue = tr; }
    }else if(rec){
      if(t.nodeValue === rec.t) t.nodeValue = rec.o;
      TRN.delete(t);
    }
  });
  Array.prototype.forEach.call(root.querySelectorAll('[title],[placeholder],optgroup[label]'), function(el){
    ['title', 'placeholder', 'label'].forEach(function(a){
      if(a === 'label' && el.tagName !== 'OPTGROUP') return;
      if(!el.hasAttribute(a)) return;
      var rc = TRA.get(el) || {}, r = rc[a], cur = el.getAttribute(a);
      if(on){
        var b = (r && cur === r.t) ? r.o : cur, x = trLookup(b, D, P);
        if(x !== null && x !== cur){ rc[a] = { o:b, t:x }; TRA.set(el, rc); el.setAttribute(a, x); }
      }else if(r){ if(cur === r.t) el.setAttribute(a, r.o); delete rc[a]; }
    });
  });
}
function updateTitle(){
  try{
    titles.nukuu = isEnNk(st.ngazi) ? 'Lesson Notes' : 'Nukuu za Somo';
    if(typeof currentView !== 'undefined' && currentView === 'nukuu'){ var pt = $('pageTitle'); if(pt) pt.textContent = titles.nukuu; }
  }catch(e){}
}
function i18nInit(){
  var roots = [
    { sel:'#view-michoro', D:MC_DICT, P:MC_PATS, on:function(){ return isEn(dashNgazi()); } },
    { sel:'#view-dashboard .task-card[onclick*="mcOpenFresh"]', D:MC_DICT, P:MC_PATS, on:function(){ return isEn(dashNgazi()); } },
    { sel:'#nk_card', D:NK_DICT, P:NK_PATS, on:function(){ return isEnNk(dashNgazi()); } },
    { sel:'#view-nukuu', D:NK_DICT, P:NK_PATS, on:function(){ return isEnNk(st.ngazi); } }
  ];
  function run(r){ var el = document.querySelector(r.sel); if(el){ try{ trApply(el, r.D, r.P, r.on()); }catch(e){} } }
  window.__nkI18nRefresh = function(){ roots.forEach(run); };
  roots.forEach(function(r){
    var el = document.querySelector(r.sel);
    if(el && window.MutationObserver){
      var tm = null;
      new MutationObserver(function(){ if(tm || !r.on()) return; tm = setTimeout(function(){ tm = null; run(r); }, 0); }).observe(el, { childList:true, subtree:true });
    }
  });
  ['ngaziMsingi', 'ngaziSekondari', 'secLangSw', 'secLangEn'].forEach(function(id){
    var b = document.getElementById(id);
    if(b) b.addEventListener('click', function(){ setTimeout(window.__nkI18nRefresh, 60); });
  });
  window.__nkI18nRefresh();
}

/* ---------- Marekebisho ya onyesho: Azimio la Sekondari — "Hisabati" -> "Mathematics" ----------
   Hubadilisha MANENO YA KUONYESHA tu kwenye jibu la Azimio (kichwa, Somo, kitabu rejea, nakala ya maandishi).
   Haigusi msimbo wa Azimio, Worker, wala data inayotumwa kwa seva. Linatumika tu: Kidato + Hisabati + maudhui ya Kiingereza. */
function azMathFix(){
  var out = document.getElementById('az_output');
  if(!out || !window.MutationObserver) return;
  var busy = false;
  function applies(){
    try{
      if(typeof azLastMeta === 'undefined' || !azLastMeta) return false;
      if(!/^\s*hisabati\s*$/i.test(azLastMeta.subject || '')) return false;
      if(!/^\s*kidato/i.test(azLastMeta.grade || '')) return false;
      return typeof azLangFor === 'function' ? azLangFor(azLastMeta.subject, azLastMeta.grade, null) === 'en' : true;
    }catch(e){ return false; }
  }
  function toEn(t){ return String(t).replace(/HISABATI/g, 'MATHEMATICS').replace(/\bHisabati\b/g, 'Mathematics'); }
  function fix(){
    if(busy || !applies()) return;
    busy = true;
    try{
      var w = document.createTreeWalker(out, NodeFilter.SHOW_TEXT, null), n, list = [];
      while((n = w.nextNode())){ if(/hisabati/i.test(n.nodeValue)) list.push(n); }
      list.forEach(function(t){ t.nodeValue = toEn(t.nodeValue); });
      var h = document.getElementById('az_headLabel'); if(h) h.textContent = toEn(h.textContent);
      if(typeof lastTextByOutput === 'object' && lastTextByOutput && lastTextByOutput['az_output']) lastTextByOutput['az_output'] = toEn(lastTextByOutput['az_output']);
      azLastMeta.subject = 'Mathematics'; azLastMeta.title = toEn(azLastMeta.title || '');
    }catch(e){}
    busy = false;
  }
  new MutationObserver(fix).observe(out, { childList:true, subtree:true });
}

if(window.__NK_TEST__){ window.__nk = { nkMyItems:nkMyItems, nkSplitItems:nkSplitItems, planMsingi:planMsingi, planMtaala:planMtaala, hdr:hdr, nkFinalize:nkFinalize, setMine:function(a){ nkMine = a; }, autosave:autosave, savedGet:savedGet, renderSaved:renderSaved, _st:st, trApply:trApply, trLookup:trLookup, NK_DICT:NK_DICT, NK_PATS:NK_PATS, MC_DICT:MC_DICT, MC_PATS:MC_PATS, azMathFix:azMathFix, nkMd:nkMd, nkChunks:nkChunks, planMtaala:planMtaala, planMsingi:planMsingi, nkDayPlan:nkDayPlan, nkRenderItems:nkRenderItems, nkHeads2:nkHeads2, planPicha:planPicha, nkLang:nkLang, nkTopicOptions:nkTopicOptions, nkLooksCut:nkLooksCut, nkJoin:nkJoin, nkFinalize:nkFinalize, nkCtx:nkCtx, nkAI:nkAI, nkOutline:nkOutline, run:run, start:start, paintProg:paintProg, renderReview:renderReview }; }
function ready(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
function bootRetry(){
  var ok = false, err = '';
  if(NK.tries === 0) nkDiag('nukuu.js imepakia ✔ (toleo 9-6) — inaanzisha kadi…', true);
  try{ ok = boot() === true; }catch(e){ err = String((e && e.message) || e); console.warn('nukuu.js haikuanza:', e); }
  if(ok){ nkDiag('✔ Nukuu imeanza: kadi (nk_card) imeundwa kwenye Dashibodi.', true); }
  else{
    var ms = (window.__nukuuDiag && window.__nukuuDiag.missing) || [];
    nkDiag('✖ Nukuu bado haijaanza (jaribio ' + (NK.tries + 1) + '/15). ' + (err ? 'Kosa: ' + err + '. ' : '') + (ms.length ? 'Vinavyokosekana kwenye app: ' + ms.join(', ') : ''), false);
  }
  if(!ok && ++NK.tries < 15){ setTimeout(bootRetry, 1000); return; }   // app inaweza kuchelewa kupakia vitu vyake
  try{ i18nInit(); }catch(e){ console.warn('i18n:', e); }
  if(!ok) console.warn('nukuu.js: kipengele hakijaanzishwa. Vinavyokosekana:', (window.__nukuuDiag && window.__nukuuDiag.missing) || []);
  setInterval(ensure, 2000);
  var lastEm = '';   // chaguo la lugha linaweza kubadilishwa kwenye Azimio/Andalio/Mitihani: sawazisha Nukuu
  setInterval(function(){ try{ if(!NK.booted) return; var sig = (window.MsEM ? window.MsEM.medium() : 'sw') + '|' + dashNgazi(); if(sig !== lastEm){ lastEm = sig; nkApplyMedium(); } }catch(e){} }, 1000);
}
ready(function(){ try{ azMathFix(); }catch(e){ console.warn('azMathFix:', e); } bootRetry(); });
})();
