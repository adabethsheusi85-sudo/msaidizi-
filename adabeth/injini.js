

/* ADABETH: injini ya kitabu. Moduli huru; inatumia $, el, miradi, andika, M za index.html */
(function(){
const DIBAJI='Kitabu hiki kimeandaliwa kumsaidia mwanafunzi kufanya mazoezi na kujipima. Mzazi na mwalimu wanahimizwa kufuatilia kazi yake.';
const MAELEKEZO='1. Soma kila swali kwa makini.\n2. Jibu maswali yote kwenye daftari lako.\n3. Hakiki majibu yako mwishoni mwa kitabu.';
document.head.append(el('style',`#chapa{background:#fff;color:#000;max-width:720px;margin:auto;padding:14px;font:12pt/1.5 Georgia,serif}
#chapa .uk{margin-bottom:28px}#chapa h2,#chapa h3{break-after:avoid}#chapa .mstari{border-bottom:1px solid #777;height:9mm}#chapa img{display:block;max-width:100%;max-height:170mm;margin:8px auto}#chapa table{width:100%;border-collapse:collapse}#chapa td{border:1px solid #555;padding:6px;vertical-align:top}#chapa .kava{text-align:center;border:4px double #16243d;padding:40px 12px}
#chapa li{break-inside:avoid;margin-bottom:12px}#chapa p{white-space:pre-line}#injini textarea{width:100%;font:inherit;padding:10px}
@media print{body{background:#fff}body>header,body>main{display:none!important}#chapa{max-width:none;padding:0}#chapa .uk{margin:0}#chapa .mwisho{break-after:page}#chapa .majibu{break-before:page}#chapa .kava{padding-top:30mm}}`));
const s=el('section');s.id='injini';
s.innerHTML=`<h2>Andaa kitabu</h2>
<label>Mradi</label><select id="i-p"></select>
<label>Aina</label><select id="i-aina"><option>Jipime</option><option>Jiandae na Mtihani</option></select>
<details id="i-ziada"><summary><b>Mada za madarasa mengine</b></summary><div id="i-zbox"></div></details>
<label>Mada ya maswali unayoongeza</label><select id="i-mada"></select>
<label>Lugha</label><select id="i-lugha"><option>Kiswahili</option><option>English</option></select>
<label>Aina ya maswali</label><select id="i-muundo"><option>Kuchagua (A-D)</option><option>Majibu mafupi</option><option>Maelezo</option><option>Kuoanisha</option><option>Mchanganyiko</option></select>
<label>Maswali kwa kila mada</label><select id="i-idadi"><option>10</option><option>20</option><option>30</option></select>
<button id="i-tunga">Tunga kwa AI (mada iliyochaguliwa)</button><button id="i-zote">Tunga mada zote</button>
<label>Swali la mchoro (mada iliyochaguliwa juu)</label><select id="i-mchoro"></select>
<button id="i-pakia">Fungua maktaba</button><button id="i-wekam">Ongeza mchoro</button>
<p id="i-muj" role="status"></p>
<div id="i-orodha"></div>
<label>Utangulizi</label><textarea id="i-dib" rows="4"></textarea>
<label>Maelekezo kwa mwanafunzi</label><textarea id="i-mae" rows="4"></textarea>
<div id="i-seti"><label>Idadi ya mitihani</label><input type="text" id="i-n" inputmode="numeric" value="5">
<label>Maswali kwa kila mtihani</label><input type="text" id="i-k" inputmode="numeric" value="20"></div>
<label class="c"><input type="checkbox" id="i-sawa"><span>Nimehakiki maswali na majibu</span></label>
<button id="i-ona">Onyesha kitabu</button><button class="k" id="i-pdf">Chapa / Hifadhi PDF</button>
<p id="i-uj" role="status"></p>`;
$('ndani').append(s);
const chapa=el('div');chapa.id='chapa';document.body.append(chapa);
const mradi=()=>miradi.find(p=>String(p.id)===$('i-p').value);
const ujumbe=t=>$('i-uj').textContent=t;
const hifadhi=()=>andika('miradi',miradi);
const safi=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');

function miradiUpya(){
  const sel=$('i-p'),zamani=sel.value;sel.textContent='';
  miradi.forEach(p=>sel.add(new Option(p.jina,p.id)));
  if(miradi.some(p=>String(p.id)===zamani))sel.value=zamani;
  fungua();
}
const DIB_EN='This book is designed to help students practise and assess their understanding. Parents and teachers are encouraged to follow their progress.';
const MAE_EN='1. Read each question carefully.\n2. Answer all questions.\n3. Check your answers at the end of the book.';
/* Sekondari: English, isipokuwa masomo yanayofundishwa kwa Kiswahili */
const lughaYa=p=>/english|kiingereza/i.test(p.somo)?'English':/kiswahili/i.test(p.somo)?'Kiswahili':p.lugha||(p.darasa.startsWith('Kidato')&&!/historia ya tanzania/i.test(p.somo)?'English':'Kiswahili');
const en=()=>$('i-lugha').value==='English';
function jazaMaelezo(){
  const p=mradi()||{},chagua=(z,sw,e)=>!z||z===sw||z===e?(en()?e:sw):z;
  $('i-dib').value=chagua(p.dibaji,DIBAJI,DIB_EN);$('i-mae').value=chagua(p.maelekezo,MAELEKEZO,MAE_EN);
}
function fungua(){
  const p=mradi();chapa.textContent='';$('i-sawa').checked=false;
    $('i-aina').value=(p&&p.aina)||'Jipime';
  $('i-lugha').value=p?lughaYa(p):'Kiswahili';$('i-lugha').disabled=!!p&&/english|kiingereza|kiswahili/i.test(p.somo);jazaMaelezo();
  $('i-seti').hidden=$('i-aina').value==='Jipime';madaUpya();orodha();
}
const jiandae=()=>$('i-aina').value!=='Jipime';
/* Jiandae na Mtihani: mada za madarasa yaliyotangulia huongezwa (ufunguo "Darasa: mada") */
const mz=p=>[...p.mada,...(jiandae()?(p.ziada||[]).filter(z=>!z.startsWith(p.darasa+': ')):[])];
const namba=g=>+g.replace(/\D/g,''),kundi=g=>g.split(' ')[0];
function orodhaMadaUI(){const p=mradi(),sel=$('i-mada'),z=sel.value;sel.textContent='';(p?mz(p):[]).forEach(m=>sel.add(new Option(m,m)));if(p&&mz(p).includes(z))sel.value=z;}
function madaUpya(){
  const p=mradi(),box=$('i-zbox');box.textContent='';$('i-ziada').hidden=!p||!jiandae();orodhaMadaUI();
  if(!p||!jiandae())return;
  Object.keys(M).filter(g=>kundi(g)===kundi(p.darasa)&&namba(g)<namba(p.darasa)).sort((a,b)=>namba(a)-namba(b)).forEach(g=>{
    const k=((M[g]||{})[p.somo]||{}).k||[];if(!k.length)return;
    const f=el('fieldset');f.append(el('legend',g));
    k.forEach(u=>(u.m||[]).forEach(m=>{
      const key=g+': '+m.n+' '+m.j,l=el('label','','c'),c=el('input');c.type='checkbox';c.checked=(p.ziada||[]).includes(key);
      c.onchange=async()=>{p.ziada=(p.ziada||[]).filter(x=>x!==key);if(c.checked)p.ziada.push(key);await hifadhi();orodhaMadaUI();};
      l.append(c,el('span',m.n+' '+m.j));f.append(l);
    }));
    box.append(f);
  });
  if(!box.children.length)box.append(el('p','Hakuna mada za somo hili kwenye madarasa ya nyuma.'));
}
function orodha(){
  const o=$('i-orodha'),p=mradi();o.textContent='';
  const q=(p&&p.maswali)||[];
  o.append(el('p','Maswali: '+q.length));
  q.forEach((x,i)=>{
    const d=el('div','','kitabu');
    d.append(el('div',(halali(x)?'':'⚠ ')+'['+ainaYa(x)+'] '+(x.aina==='mchoro'?swaliLaMchoro(x):x.s)),el('small','Jibu: '+(x.j||'halijawekwa')),el('br'));
    const h=el('button','Hariri'),f=el('button','Futa');
    if(x.aina==='mchoro'||x.aina==='kuoanisha')h.hidden=true;
    h.onclick=async()=>{const t=prompt('Swali | chaguo... | Jibu',[x.s,...x.c,x.j].join(' | '));if(!t)return;Object.assign(x,changanua(t));$('i-sawa').checked=false;await hifadhi();orodha();};
    f.onclick=async()=>{if(!confirm('Futa swali hili?'))return;p.maswali.splice(i,1);await hifadhi();orodha();};
    d.append(h,f);
    if(x.aina!=='mchoro'){const u=el('button','Tunga upya');u.onclick=()=>tungaUpya(p,x,d,u);d.append(u);}
    if(x.zamani){const z=el('button','Rudisha la awali');z.onclick=async()=>{p.maswali[i]=x.zamani;$('i-sawa').checked=false;chapa.textContent='';await hifadhi();orodha();};d.append(z);}
    o.append(d);
  });
}
/* TUNGA UPYA: pendekezo moja; halibadilishi kitu bila KUBALI */
async function tungaUpya(p,x,d,b){
  const aina=ainaYa(x),[muundo,idadi]={kuchagua:['Kuchagua (A-D)',5],mafupi:['Majibu mafupi',3],maelezo:['Maelezo',1],kuoanisha:['Kuoanisha',1]}[aina];
  const mada=x.mada,ziada=(p.ziada||[]).includes(mada),lugha=$('i-lugha').value;
  const alama=y=>safi(y.s+(y.c||[]).join()+(y.k||[]).join());
  const maandishi=y=>[y.s,...(y.c||[]),...(y.k||[]).map((k,i)=>k+' = '+((y.h||[])[i]||'')),'Jibu: '+(y.j||'')].join('\n');
  b.disabled=true;ujumbe('AI inatunga swali mbadala…');
  try{
    const r=await seva('/tunga',{lugha,darasa:ziada?mada.split(': ')[0]:p.darasa,somo:p.somo,mada:ziada?mada.slice(mada.indexOf(': ')+2):mada,muundo,idadi,epuka:p.maswali.filter(y=>y.mada===mada).map(y=>y.k?y.k.join('; '):y.s).slice(-30)});
    const j=await r.json();if(!r.ok)throw new Error(j.error||'Hitilafu '+r.status);
    let n=(j.maswali||[]).map(y=>Object.assign({},y,{aina,mada})).find(y=>halali(y)&&!p.maswali.some(z=>alama(z)===alama(y)));
    if(!n)throw new Error('AI haikutoa swali jipya linalofaa. Jaribu tena.');
    const box=el('div','','kitabu'),maelezo=el('div'),K=el('button','Kubali'),T=el('button','Kataa'),H=el('button','Hariri');
    const chora=()=>{maelezo.textContent='PENDEKEZO JIPYA\n'+maandishi(n);maelezo.style.whiteSpace='pre-wrap';};
    const amua=async kubali=>{
      const i=p.maswali.indexOf(x);if(i<0)return orodha();
      (p.historia=p.historia||[]).push({zamani:x,mpya:n,kubali,tarehe:new Date().toISOString()});
      if(kubali){p.maswali[i]=Object.assign({},n,{zamani:x});$('i-sawa').checked=false;chapa.textContent='';}
      await hifadhi();orodha();ujumbe(kubali?'Swali limebadilishwa. Kagua maswali tena.':'Pendekezo limekataliwa.');
    };
    K.onclick=()=>{if(!halali(n))return ujumbe('Swali hili halijakamilika. Lihariri kwanza.');amua(true);};
    T.onclick=()=>amua(false);
    H.hidden=aina==='kuoanisha';
    H.onclick=()=>{const t=prompt('Swali | chaguo... | Jibu',[n.s,...(n.c||[]),n.j].join(' | '));if(!t)return;n=Object.assign({},n,changanua(t));chora();};
    chora();box.append(maelezo,K,T,H);d.append(box);ujumbe('Linganisha, kisha Kubali au Kataa.');
  }catch(e){ujumbe(e.message);b.disabled=false;}
}
function changanua(mstari){
  const v=mstari.split('|').map(t=>t.trim());
  return {s:v[0],c:v.slice(1,-1),j:v.length>1?v[v.length-1]:''};
}
/* Injini ya utunzi: AI kupitia adabeth-seva, mafungu ya maswali 10 */
async function tunga(madaZote){
  const p=mradi();if(!p)return ujumbe('Kwanza hifadhi mradi hapo juu.');
  const orodhaMada=madaZote?mz(p):[$('i-mada').value],lengo=+$('i-idadi').value,vitufe=[$('i-tunga'),$('i-zote')];
  p.maswali=p.maswali||[];vitufe.forEach(v=>v.disabled=true);
  let jumla=0;
  try{
    const M2={'Kuchagua (A-D)':'kuchagua','Majibu mafupi':'mafupi','Maelezo':'maelezo','Kuoanisha':'kuoanisha'},chaguo=$('i-muundo').value;
    const mpango=chaguo==='Mchanganyiko'?[['Kuchagua (A-D)',5],['Majibu mafupi',3],['Maelezo',1],['Kuoanisha',1]]:[[chaguo,chaguo==='Kuoanisha'?2:10]];
    for(const mada of orodhaMada){
      for(let fungu=0;fungu<lengo/10;fungu++)for(const [muundo,idadi] of mpango){
        ujumbe('AI inatunga '+muundo+': '+mada+' (yameongezwa '+jumla+')');
        const r=await seva('/tunga',{lugha:$('i-lugha').value,darasa:(p.ziada||[]).includes(mada)?mada.split(': ')[0]:p.darasa,somo:p.somo,mada:(p.ziada||[]).includes(mada)?mada.slice(mada.indexOf(': ')+2):mada,muundo,idadi,epuka:p.maswali.filter(x=>x.mada===mada).map(x=>x.k?x.k.join('; '):x.s).slice(-30)});
        const j=await r.json();if(!r.ok)throw new Error(j.error||'Hitilafu '+r.status);
        j.maswali.forEach(x=>{
          if(!halali(Object.assign({},x,{aina:M2[muundo]})))return;
          const alama=y=>safi(y.s+y.c.join()+(y.k||[]).join());
          if(p.maswali.some(y=>alama(y)===alama(x)))return;
          p.maswali.push(Object.assign({},x,{aina:M2[muundo],mada}));jumla++;
        });
        await hifadhi();$('i-sawa').checked=false;orodha();
      }
    }
    ujumbe('AI imeongeza maswali '+jumla+'. Yahakiki kabla ya kuchapa.');
  }catch(e){ujumbe('Imesimama baada ya maswali '+jumla+': '+e.message);}
  vitufe.forEach(v=>v.disabled=false);
}
$('i-tunga').onclick=()=>tunga(false);
$('i-zote').onclick=()=>tunga(true);
/* Injini ya mpangilio: Jipime = sura kwa mada; Jiandae = seti za mada mchanganyiko bila kurudia swali */
function panga(p){
  const q=(p.maswali||[]).filter(halali),makundi=mz(p).map(m=>({m,q:q.filter(x=>x.mada===m)}));
  if($('i-aina').value==='Jipime')return {sehemu:makundi.filter(g=>g.q.length).map(g=>({jina:g.m,q:g.q}))};
  const n=+$('i-n').value,k=+$('i-k').value,foleni=makundi.map(g=>[...g.q]),mchanganyiko=[];
  if(!(n>0&&k>0))return {kosa:'Andika idadi sahihi ya mitihani na maswali.'};
  while(foleni.some(f=>f.length))foleni.forEach(f=>{if(f.length)mchanganyiko.push(f.shift());});
  if(mchanganyiko.length<n*k)return {kosa:'Yanahitajika maswali '+n*k+', yapo '+mchanganyiko.length+'.'};
  return {sehemu:Array.from({length:n},(_,i)=>({jina:(en()?'Examination ':'Mtihani wa ')+(i+1),q:mchanganyiko.slice(i*k,(i+1)*k)}))};
}
function jenga(){
  const p=mradi();chapa.textContent='';
  if(!p||!(p.maswali||[]).length){ujumbe('Hakuna maswali bado.');return false;}
  const r=panga(p);if(r.kosa){ujumbe(r.kosa);return false;}
  const T=(sw,e)=>en()?e:sw;
  const uk=(c)=>{const d=el('div','',c?'uk '+c:'uk');chapa.append(d);return d;};
  const kava=uk('kava mwisho');
  kava.append(el('h1',p.jina),el('h2',T($('i-aina').value,jiandae()?'Prepare for the Examination':'Test Yourself')),el('p',p.somo+'\n'+T(p.darasa,p.darasa.replace(/Kidato cha (\d)/,(m,n)=>'Form '+['One','Two','Three','Four'][n-1]).replace('Darasa la','Standard'))),el('p','ADABETH EDUCATIONAL PUBLICATIONS\n'+T('Vitabu Bora, Maarifa Bora, Elimu Bora.','Better Books, Better Knowledge, Better Education.')));
  uk('mwisho').append(el('h2',p.jina),el('p',T('Mtayarishaji','Author')+': Adabeth Sheusi\n'+T('Mchapishaji','Publisher')+': Adabeth Educational Publications\n© '+new Date().getFullYear()+' '+T('Haki zote zimehifadhiwa.','All rights reserved.')));
  uk().append(el('h2',T('Utangulizi','Introduction')),el('p',$('i-dib').value));
  uk().append(el('h2',T('Maelekezo','Instructions')),el('p',$('i-mae').value));
  const y=uk('mwisho'),ol=el('ol');r.sehemu.forEach(g=>ol.append(el('li',g.jina)));ol.append(el('li',T('Majibu','Answers')));y.append(el('h2',T('Yaliyomo','Contents')),ol);
  r.sehemu.forEach(g=>{
    const d=uk();d.append(el('h2',g.jina));kwaAina(d,g.q,swali);
  });
  const a=uk('majibu');a.append(el('h2',T('Majibu','Answers')));
  r.sehemu.forEach(g=>{a.append(el('h2',g.jina));kwaAina(a,g.q,x=>{const li=el('li',x.aina==='mchoro'?'':x.j||'(halijawekwa)');if(x.aina==='mchoro')chiniYaMchoro(li,x.dia,true);return li;});});
  const bila=r.sehemu.flatMap(g=>g.q).filter(x=>!x.j).length,tupu=mz(p).filter(m=>!p.maswali.some(x=>x.mada===m)).length;
  const mabaya=p.maswali.filter(x=>!halali(x)).length;
  ujumbe('Ukaguzi: yaliyokataliwa kwa kuvunja sheria '+mabaya+' (yana alama ⚠ kwenye orodha), maswali bila majibu '+bila+', mada bila maswali '+tupu+'.');
  return !bila;
}
const picha={};
const somoLa=t=>/bio/i.test(t)?['Biolojia']:/phy|fizi/i.test(t)?['Fizikia']:/chem|kemia/i.test(t)?['Kemia']:/geo|jiog|jamii/i.test(t)?['Jiografia']:/sayansi|science/i.test(t)?['Biolojia','Fizikia','Kemia']:[];
const img=src=>{const i=el('img');i.src=src;return i;};
const ainaYa=x=>x.aina||(x.c.length?'kuchagua':'mafupi');
/* Kila aina ina mpangilio wake */
function halali(x){
  const a=ainaYa(x),herufi=/^\s*\(?[A-E](\)|\.|:|\s*$)/,chaguzi=/\bA[.)]\s[\s\S]+\bB[.)]\s/;
  if(a==='kuchagua')return x.c.length===4&&/^\s*\(?[A-D]\b/.test(x.j);
  if(a==='mafupi')return !herufi.test(x.j)&&!chaguzi.test(x.s);
  if(a==='maelezo')return !herufi.test(x.j)&&!chaguzi.test(x.s)&&x.j.length>=80;
  return true;
}
const SEHEMU=[['kuchagua','Maswali ya kuchagua','Multiple Choice'],['kuoanisha','Kuoanisha','Matching Items'],['mafupi','Majibu mafupi','Short Answer Questions'],['maelezo','Maswali ya maelezo','Essay Questions'],['mchoro','Michoro','Diagrams']];
/* Kila aina ina sehemu yake; namba zinaendelea, na majibu yanafuata mpangilio huo huo */
function kwaAina(lengo,q,fanya){
  let namba=1,h=0;
  SEHEMU.forEach(([a,sw,e])=>{
    const z=q.filter(x=>ainaYa(x)===a);if(!z.length)return;
    const l=el('ol');l.start=namba;namba+=z.length;z.forEach(x=>l.append(fanya(x)));
    lengo.append(el('h3',(en()?'Section ':'Sehemu ')+String.fromCharCode(65+h++)+': '+(en()?e:sw)),l);
  });
}
function swali(x){
  const a=ainaYa(x),li=el('li',a==='mchoro'?swaliLaMchoro(x):x.s),mistari=n=>{for(let i=0;i<n;i++)li.append(el('div','','mstari'));};
  if(a==='kuchagua')x.c.forEach(c=>li.append(el('div',c)));
  else if(a==='kuoanisha'){const t=el('table');x.k.forEach((k,i)=>{const tr=el('tr');tr.append(el('td',(i+1)+'. '+k),el('td',String.fromCharCode(65+i)+'. '+x.h[i]),el('td','   '));t.append(tr);});li.append(t);}
  else if(a==='mchoro')chiniYaMchoro(li,x.dia,false);
  else mistari(a==='maelezo'?10:2);
  return li;
}
/* Michoro: maktaba ya app (maktaba-michoro.js), inapakiwa inapohitajika tu */
let maktaba;
const script=src=>new Promise((ok,no)=>{const c=el('script');c.src=src;c.onload=ok;c.onerror=()=>{c.remove();no(new Error(src));};document.head.append(c);});
/* picha: maktaba-michoro.js; lebo za Kiswahili na English: michoro-mtihani.js (D na EN) */
const lebaTayari=async()=>{
  if(window.MichoroMitihani)return;
  /* inasoma D na EN moja kwa moja; michoro-mtihani.js haihitaji kuhaririwa */
  const r=await fetch('../michoro-mtihani.js',{cache:'no-store'});
  if(!r.ok)throw new Error('michoro-mtihani.js haipo kwenye folder kuu');
  const t=await r.text(),a=t.indexOf('var D'),b=t.indexOf('function maktaba');
  if(a<0||b<a)throw new Error('michoro-mtihani.js haikusomeka');
  window.MichoroMitihani=new Function(t.slice(a,b)+';return {D:D,EN:typeof EN==="undefined"?{}:EN};')();
};
/* Google Translate isibadilishe lugha ya app */
document.documentElement.setAttribute('translate','no');document.documentElement.classList.add('notranslate');
const pakia=()=>maktaba||(maktaba=(async()=>{
  if(!window.MaktabaMichoro)await script('maktaba-michoro.js');
  await lebaTayari();
})().catch(e=>{maktaba=null;throw e;}));
const enYa=id=>{const M2=window.MichoroMitihani,e=M2&&M2.EN[id];return e&&e.p.length===M2.D[id].p.length?e:null;};
const jinaLa=(id,sw)=>{const e=en()&&enYa(id);return e?e.neno.charAt(0).toUpperCase()+e.neno.slice(1):sw;};
const swaliLaMchoro=x=>en()&&enYa(x.dia)?'Study the diagram and name the numbered parts: '+jinaLa(x.dia):x.s;
async function chora(id){
  if(picha[id])return;
  await pakia();
  const L=window.MaktabaMichoro,m=await(L.pakia?L.pakia(id):L.pata(id)),img0=new Image();
  await new Promise((ok,no)=>{img0.onload=ok;img0.onerror=no;img0.src=m.src;});
  const s=1000/Math.max(m.upana,m.urefu),W=m.upana*s,H=m.urefu*s,P=110,R=24,G=56;
  const z=window.MichoroMitihani.D[id].p.map((a,i)=>({a,i})).sort((x,y)=>x.a[1]-y.a[1]||x.a[0]-y.a[0]);
  z.forEach((o,n)=>o.n=n+1);
  const pande=[z.filter(o=>o.a[0]<.5),z.filter(o=>o.a[0]>=.5)],juu=Math.max(H,Math.max(pande[0].length,pande[1].length)*G);
  pande.forEach(q=>{
    let chini=R;q.forEach(o=>{o.y=Math.max(o.a[1]*H,chini);chini=o.y+G;});
    let dari=juu-R;for(let i=q.length-1;i>=0;i--){q[i].y=Math.min(q[i].y,dari);dari=q[i].y-G;}
  });
  const c=document.createElement('canvas');c.width=Math.round(W+2*P);c.height=Math.round(juu);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img0,P,0,W,H);
  pande.forEach((q,kulia)=>q.forEach(o=>{
    const px=P+o.a[0]*W,py=o.a[1]*H,lx=kulia?c.width-R-4:R+4;
    x.strokeStyle=x.fillStyle='#000';x.lineWidth=2;x.beginPath();x.moveTo(lx,o.y);x.lineTo(px,py);x.stroke();
    x.beginPath();x.arc(px,py,5,0,7);x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(lx,o.y,R,0,7);x.fill();x.stroke();
    x.fillStyle='#000';x.font='bold 26px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(o.n,lx,o.y);
  }));
  picha[id]={src:c.toDataURL('image/png'),mpangilio:z.map(o=>o.i)};
}
/* mistari ya kujibia au majibu, kwa namba zilizo kwenye mchoro */
function chiniYaMchoro(li,id,majibu){
  const d=picha[id];if(!d)return li.append(el('p','(Mchoro haujapakiwa)'));
  li.append(img(d.src));
  const e=en()&&enYa(id),D=window.MichoroMitihani.D[id];
  d.mpangilio.forEach((i,n)=>li.append(el('div',(n+1)+'. '+(majibu?(e?e.p[i]:D.p[i][2]):''),majibu?'':'mstari')));
}
async function andaaPicha(){try{for(const x of (mradi()&&mradi().maswali)||[])if(x.aina==='mchoro')await chora(x.dia);return true;}catch(e){ujumbe('Mchoro umeshindikana. Hakikisha maktaba-michoro.js imo kwenye folder ya adabeth na michoro-mtihani.js iko folder kuu.');return false;}}
const mujumbe=t=>$('i-muj').textContent=t;
/* Mchoro unaitwa kwa somo lake tu */
function jazaMichoro(){
  const L=window.MaktabaMichoro,D=window.MichoroMitihani.D,m=$('i-mchoro'),zamani=m.value;
  const somo=(mradi()||{}).somo||'',masomo=somoLa(somo),sayansi=masomo.length>1;
  m.textContent='';
  L.orodha().filter(x=>D[x.id]&&D[x.id].p&&(!en()||enYa(x.id))&&(masomo.includes(x.somo)||sayansi&&/^(mzunguko_wa_maji|udongo_tabaka|mfumo_jua|kupatwa|kipima_mvua)$/.test(x.id)))
    .forEach(x=>m.add(new Option(jinaLa(x.id,x.jina),x.id)));
  if([...m.options].some(o=>o.value===zamani))m.value=zamani;
  mujumbe(m.length?'Michoro '+m.length+' ya somo hili. Chagua mmoja, kisha gusa Ongeza mchoro.':'Hakuna mchoro wenye lebo kwa somo hili.');
}
$('i-pakia').onclick=async()=>{
  mujumbe('Inafungua maktaba… subiri.');
  try{
    await pakia();const L=window.MaktabaMichoro,A=window.MichoroMitihani,m=$('i-mchoro');m.textContent='';
    jazaMichoro();
  }catch(e){mujumbe('Imeshindikana kufungua: '+e.message);}
};
$('i-wekam').onclick=async()=>{
  const p=mradi(),id=$('i-mchoro').value;if(!p)return mujumbe('Kwanza hifadhi mradi.');
  if(!id)return mujumbe('Gusa Fungua maktaba kwanza.');
  p.maswali=p.maswali||[];
  if(p.maswali.some(x=>x.dia===id))return mujumbe('Mchoro huu umeshaongezwa.');
  p.maswali.push({aina:'mchoro',dia:id,s:'Chunguza mchoro kisha taja sehemu zilizoonyeshwa kwa namba: '+window.MaktabaMichoro.pata(id).jina,c:[],j:'Angalia mchoro wenye majibu',mada:$('i-mada').value});
  await hifadhi();$('i-sawa').checked=false;orodha();mujumbe('Mchoro umeongezwa kwenye kitabu.');
};
async function weka(){const p=mradi();if(!p)return;Object.assign(p,{aina:$('i-aina').value,lugha:$('i-lugha').value,dibaji:$('i-dib').value,maelekezo:$('i-mae').value});await hifadhi();}
$('i-p').onchange=()=>{fungua();if($('i-mchoro').length)jazaMichoro();};
$('i-lugha').onchange=async()=>{
  const p=mradi();if(!p)return;p.lugha=$('i-lugha').value;jazaMaelezo();$('i-sawa').checked=false;
  if($('i-mchoro').length)jazaMichoro();
  orodha();if(chapa.childElementCount)jenga();
  await hifadhi();
  if((p.maswali||[]).some(x=>x.aina!=='mchoro'))ujumbe('Michoro imebadilika lugha. Maswali ya maandishi yaliyokwisha tungwa hayatafsiriwi; yatunge upya.');
};
$('i-aina').onchange=()=>{$('i-seti').hidden=!jiandae();chapa.textContent='';madaUpya();};
$('i-ona').onclick=async()=>{await weka();if(await andaaPicha())jenga();chapa.scrollIntoView();};
$('i-pdf').onclick=async()=>{
  await weka();if(!await andaaPicha())return;if(!jenga())return ujumbe('Haijakamilika: hakikisha maswali yapo na yote yana majibu. '+$('i-uj').textContent);
  if(!$('i-sawa').checked)return ujumbe('Weka alama ya "Nimehakiki" kwanza.');
  const ukubwa=mradi().ukubwa;let st=$('i-page');if(!st){st=el('style');st.id='i-page';document.head.append(st);}
  st.textContent='@page{size:'+ukubwa+';margin:14mm;@bottom-center{content:counter(page)}}';
  window.print();
};
new MutationObserver(miradiUpya).observe($('orodha'),{childList:true});
miradiUpya();
lebaTayari().then(orodha).catch(()=>{});
})();

