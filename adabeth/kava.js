/* ADABETH: studio ya kava. Iwekwe baada ya injini.js */
(function(){
const RANGI={'Wino na dhahabu':['#16243d','#e7b54a'],'Kijani':['#14452f','#f2e3a0'],'Damu ya mzee':['#5c1a24','#f6d7a7'],'Bluu':['#0b4f8a','#ffffff'],'Nyeupe':['#ffffff','#16243d']};
const s=el('section');
s.innerHTML=`<h2>Kava</h2><label>Rangi</label><select id="k-r"></select>
<label>Kauli ya juu (si lazima)</label><input type="text" id="k-k" placeholder="Mpende mwanao, mpe Jipime">
<label>Picha (si lazima)</label><input type="file" id="k-f" accept="image/*">
<button id="k-ondoa">Ondoa picha</button>`;
$('ndani').append(s);
Object.keys(RANGI).forEach(x=>$('k-r').add(new Option(x,x)));
const st=el('style');document.head.append(st);
const mradi=()=>miradi.find(p=>String(p.id)===$('i-p').value);
function pamba(){
  const k=(mradi()||{}).kava||{},[nyuma,mbele]=RANGI[k.rangi]||RANGI['Wino na dhahabu'];
  st.textContent=`#chapa .kava{background:${nyuma};color:${mbele};border-color:${mbele};-webkit-print-color-adjust:exact;print-color-adjust:exact}
#chapa .kava::before{display:block;font-style:italic;content:${JSON.stringify((k.kauli||'').replace(/\s+/g,' '))}}`+
  (k.picha?`#chapa .kava::after{content:"";display:block;height:70mm;margin-top:16px;background:url(${k.picha}) center/contain no-repeat}`:'');
}
function jaza(){const k=(mradi()||{}).kava||{};$('k-r').value=k.rangi||'Wino na dhahabu';$('k-k').value=k.kauli||'';$('k-f').value='';pamba();}
async function weka(mpya){
  const p=mradi();if(!p)return alert('Kwanza hifadhi mradi.');
  p.kava=Object.assign({},p.kava,mpya);await andika('miradi',miradi);pamba();
}
$('k-r').onchange=()=>weka({rangi:$('k-r').value});
$('k-k').onchange=()=>weka({kauli:$('k-k').value});
$('k-ondoa').onclick=()=>{$('k-f').value='';weka({picha:''});};
$('k-f').onchange=async()=>{
  const f=$('k-f').files[0];if(!f)return;
  try{
    const img=await createImageBitmap(f),r=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=img.width*r;c.height=img.height*r;
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
    await weka({picha:c.toDataURL('image/jpeg',0.8)});
  }catch(e){alert('Picha haikusomeka.');}
};
$('i-p').addEventListener('change',jaza);
new MutationObserver(jaza).observe($('i-p'),{childList:true});
jaza();
})();
