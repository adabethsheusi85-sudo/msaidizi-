/* ADABETH: injini ya kitabu. Moduli huru; inatumia $, el, miradi, andika, M za index.html */
(function(){
const DIBAJI='Kitabu hiki kimeandaliwa kumsaidia mwanafunzi kufanya mazoezi na kujipima. Mzazi na mwalimu wanahimizwa kufuatilia kazi yake.';
const MAELEKEZO='1. Soma kila swali kwa makini.\n2. Jibu maswali yote kwenye daftari lako.\n3. Hakiki majibu yako mwishoni mwa kitabu.';
document.head.append(el('style',`#chapa{background:#fff;color:#000;max-width:720px;margin:auto;padding:14px;font:12pt/1.5 Georgia,serif}
#chapa .uk{margin-bottom:28px}#chapa .kava{text-align:center;border:4px double #16243d;padding:40px 12px}
#chapa li{break-inside:avoid;margin-bottom:12px}#chapa p{white-space:pre-line}#injini textarea{width:100%;font:inherit;padding:10px}
@media print{body{background:#fff}body>header,body>main{display:none!important}#chapa{max-width:none;padding:0}#chapa .uk{break-after:page;margin:0}#chapa .uk:last-child{break-after:auto}#chapa .kava{padding-top:30mm}}`));
const s=el('section');s.id='injini';
s.innerHTML=`<h2>Andaa kitabu</h2>
<label>Mradi</label><select id="i-p"></select>
<label>Aina</label><select id="i-aina"><option>Jipime</option><option>Jiandae na Mtihani</option></select>
<label>Mada ya maswali unayoongeza</label><select id="i-mada"></select>
<label>Aina ya maswali</label><select id="i-muundo"><option>Kuchagua (A-D)</option><option>Majibu mafupi</option><option>Maelezo</option></select>
<label>Maswali kwa kila mada</label><select id="i-idadi"><option>10</option><option>20</option><option>30</option></select>
<button id="i-tunga">Tunga kwa AI (mada iliyochaguliwa)</button><button id="i-zote">Tunga mada zote</button>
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
function fungua(){
  const p=mradi();chapa.textContent='';$('i-sawa').checked=false;
  $('i-mada').textContent='';(p?p.mada:[]).forEach(m=>$('i-mada').add(new Option(m,m)));
  $('i-aina').value=(p&&p.aina)||'Jipime';
  $('i-dib').value=(p&&p.dibaji)||DIBAJI;$('i-mae').value=(p&&p.maelekezo)||MAELEKEZO;
  $('i-seti').hidden=$('i-aina').value==='Jipime';orodha();
}
function orodha(){
  const o=$('i-orodha'),p=mradi();o.textContent='';
  const q=(p&&p.maswali)||[];
  o.append(el('p','Maswali: '+q.length));
  q.forEach((x,i)=>{
    const d=el('div','','kitabu');
    d.append(el('div',x.s),el('small','Jibu: '+(x.j||'halijawekwa')),el('br'));
    const h=el('button','Hariri'),f=el('button','Futa');
    h.onclick=async()=>{const t=prompt('Swali | chaguo... | Jibu',[x.s,...x.c,x.j].join(' | '));if(!t)return;Object.assign(x,changanua(t));$('i-sawa').checked=false;await hifadhi();orodha();};
    f.onclick=async()=>{if(!confirm('Futa swali hili?'))return;p.maswali.splice(i,1);await hifadhi();orodha();};
    d.append(h,f);o.append(d);
  });
}
function changanua(mstari){
  const v=mstari.split('|').map(t=>t.trim());
  return {s:v[0],c:v.slice(1,-1),j:v.length>1?v[v.length-1]:''};
}
/* Injini ya utunzi: AI kupitia adabeth-seva, mafungu ya maswali 10 */
async function tunga(madaZote){
  const p=mradi();if(!p)return ujumbe('Kwanza hifadhi mradi hapo juu.');
  const orodhaMada=madaZote?p.mada:[$('i-mada').value],lengo=+$('i-idadi').value,vitufe=[$('i-tunga'),$('i-zote')];
  p.maswali=p.maswali||[];vitufe.forEach(v=>v.disabled=true);
  let jumla=0;
  try{
    for(const mada of orodhaMada){
      for(let fungu=0;fungu<lengo/10;fungu++){
        ujumbe('AI inatunga: '+mada+' (yameongezwa '+jumla+')');
        const r=await seva('/tunga',{darasa:p.darasa,somo:p.somo,mada,muundo:$('i-muundo').value,idadi:10,epuka:p.maswali.filter(x=>x.mada===mada).map(x=>x.s).slice(-30)});
        const j=await r.json();if(!r.ok)throw new Error(j.error||'Hitilafu '+r.status);
        j.maswali.forEach(x=>{
          if(p.maswali.some(y=>safi(y.s+y.c.join())===safi(x.s+x.c.join())))return;
          p.maswali.push({s:x.s,c:x.c,j:x.j,mada});jumla++;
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
  const q=p.maswali||[],makundi=p.mada.map(m=>({m,q:q.filter(x=>x.mada===m)}));
  if($('i-aina').value==='Jipime')return {sehemu:makundi.filter(g=>g.q.length).map(g=>({jina:g.m,q:g.q}))};
  const n=+$('i-n').value,k=+$('i-k').value,foleni=makundi.map(g=>[...g.q]),mchanganyiko=[];
  if(!(n>0&&k>0))return {kosa:'Andika idadi sahihi ya mitihani na maswali.'};
  while(foleni.some(f=>f.length))foleni.forEach(f=>{if(f.length)mchanganyiko.push(f.shift());});
  if(mchanganyiko.length<n*k)return {kosa:'Yanahitajika maswali '+n*k+', yapo '+mchanganyiko.length+'.'};
  return {sehemu:Array.from({length:n},(_,i)=>({jina:'Mtihani wa '+(i+1),q:mchanganyiko.slice(i*k,(i+1)*k)}))};
}
function jenga(){
  const p=mradi();chapa.textContent='';
  if(!p||!(p.maswali||[]).length){ujumbe('Hakuna maswali bado.');return false;}
  const r=panga(p);if(r.kosa){ujumbe(r.kosa);return false;}
  const uk=(c)=>{const d=el('div','',c?'uk '+c:'uk');chapa.append(d);return d;};
  const kava=uk('kava');
  kava.append(el('h1',p.jina),el('h2',$('i-aina').value),el('p',p.darasa+'\n'+p.somo),el('p','ADABETH EDUCATIONAL PUBLICATIONS\nVitabu Bora, Maarifa Bora, Elimu Bora.'));
  uk().append(el('h2',p.jina),el('p','Mtayarishaji: Adabeth Sheusi\nMchapishaji: Adabeth Educational Publications\n© '+new Date().getFullYear()+' Haki zote zimehifadhiwa.'));
  uk().append(el('h2','Utangulizi'),el('p',$('i-dib').value));
  uk().append(el('h2','Maelekezo'),el('p',$('i-mae').value));
  const y=uk(),ol=el('ol');r.sehemu.forEach(g=>ol.append(el('li',g.jina)));ol.append(el('li','Majibu'));y.append(el('h2','Yaliyomo'),ol);
  r.sehemu.forEach(g=>{
    const d=uk(),l=el('ol');d.append(el('h2',g.jina),l);
    g.q.forEach(x=>{const li=el('li',x.s);x.c.forEach(c=>li.append(el('div',c)));l.append(li);});
  });
  const a=uk();a.append(el('h2','Majibu'));
  r.sehemu.forEach(g=>{const l=el('ol');g.q.forEach(x=>l.append(el('li',x.j||'(halijawekwa)')));a.append(el('h3',g.jina),l);});
  const bila=r.sehemu.flatMap(g=>g.q).filter(x=>!x.j).length,tupu=p.mada.filter(m=>!p.maswali.some(x=>x.mada===m)).length;
  ujumbe('Ukaguzi: maswali bila majibu '+bila+', mada bila maswali '+tupu+'.');
  return !bila;
}
async function weka(){const p=mradi();if(!p)return;Object.assign(p,{aina:$('i-aina').value,dibaji:$('i-dib').value,maelekezo:$('i-mae').value});await hifadhi();}
$('i-p').onchange=fungua;
$('i-aina').onchange=()=>{$('i-seti').hidden=$('i-aina').value==='Jipime';chapa.textContent='';};
$('i-ona').onclick=async()=>{await weka();jenga();chapa.scrollIntoView();};
$('i-pdf').onclick=async()=>{
  await weka();if(!jenga())return ujumbe('Haijakamilika: hakikisha maswali yapo na yote yana majibu. '+$('i-uj').textContent);
  if(!$('i-sawa').checked)return ujumbe('Weka alama ya "Nimehakiki" kwanza.');
  const ukubwa=mradi().ukubwa;let st=$('i-page');if(!st){st=el('style');st.id='i-page';document.head.append(st);}
  st.textContent='@page{size:'+ukubwa+';margin:14mm;@bottom-center{content:counter(page)}}';
  window.print();
};
new MutationObserver(miradiUpya).observe($('orodha'),{childList:true});
miradiUpya();
})();
