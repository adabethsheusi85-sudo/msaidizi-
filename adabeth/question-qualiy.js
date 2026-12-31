/* ADABETH: ukaguzi huru wa ubora. Unasoma data tu, haubadilishi maswali. Iwekwe baada ya injini.js */
(function(){
const s=el('section');
s.innerHTML='<h2>Ukaguzi wa ubora</h2><button id="q-kagua">Kagua maswali</button><div id="q-ripoti"></div>';
$('ndani').append(s);
const SW=/\b(na|ya|wa|kwa|ni|katika|taja|eleza|fafanua|jadili|gani|ipi|nini|zifuatazo|yafuatayo|kati)\b/gi,EN=/\b(the|of|is|are|which|what|and|explain|describe|following|with)\b/gi;
const ACHA=new Set('na ya wa kwa ni la za cha the of is are a an in to which what taja eleza gani ipi nini'.split(' '));
const safi=t=>String(t).toLowerCase().replace(/[^\p{L}\p{N} ]+/gu,' ').split(/\s+/).filter(w=>w&&!ACHA.has(w));
const fanana=(a,b)=>{const A=new Set(a),B=new Set(b),n=[...A].filter(w=>B.has(w)).length;return n/((A.size+B.size-n)||1);};
const SOMO=t=>/bio/i.test(t)?'Biolojia':/phy|fizi/i.test(t)?'Fizikia':/chem|kemia/i.test(t)?'Kemia':/geo|jiog/i.test(t)?'Jiografia':'';
function kagua(p){
  const lugha=$('i-lugha').value,q=p.maswali||[];
  const matokeo=q.map((x,i)=>{
    const F=[],W=[],a=x.aina||(x.c.length?'kuchagua':'mafupi'),j=String(x.j||'').trim();
    if(!String(x.s||'').trim())F.push('Swali ni tupu');
    if(!j)F.push('Jibu halipo');
    if(a==='kuchagua'){
      const nne=t=>String(t).toLowerCase().replace(/\s+/g,' ').trim(),c=x.c.map(o=>nne(o.replace(/^\s*[A-D][.)]/,'')));
      if(c.length!==4||c.some(o=>!o))F.push('Chaguzi si nne kamili');
      else if(new Set(c).size<4)F.push('Chaguzi zinajirudia');
      const h=(j.match(/^\(?([A-D])\b/)||[])[1];
      if(!h)F.push('Jibu halina herufi A–D');
      else{const t=nne(j.replace(/^\(?[A-D][.):]?/,''));if(t&&c.length===4&&t!==c['ABCD'.indexOf(h)])W.push('Maneno ya jibu hayalingani na chaguo '+h);}
    }
    if(a==='kuoanisha'&&(!x.k||!x.h||x.k.length!==x.h.length))F.push('Vipengele vya kuoanisha havilingani');
    if(a==='mchoro'&&window.MaktabaMichoro){const m=window.MaktabaMichoro.orodha().find(m=>m.id===x.dia);if(!m||m.somo!==SOMO(p.somo))F.push('Mchoro si wa somo hili');}
    const maandishi=[x.s,...(x.c||[]),...(x.k||[]),...(x.h||[]),j].join(' ');
    if(a!=='mchoro'){
      if(!/kiswahili|english|kiingereza/i.test(p.somo)&&(maandishi.match(lugha==='English'?SW:EN)||[]).length>=2)W.push('Lugha inaonekana kuchanganywa');
      if(/\d/.test(x.s)&&/\d/.test(j))W.push('Swali la namba: hakiki hesabu na vizio');
      const tok=safi(x.s),muundo=tok.join(' ').replace(/\d+/g,'#');
      for(let n=0;n<i;n++){
        const y=q[n];if(y.aina==='mchoro')continue;const t2=safi(y.s),sim=fanana(tok,t2);
        if(safi(x.s+' '+(x.c||[]).join(' ')+(x.k||[]).join(' ')).join(' ')===safi(y.s+' '+(y.c||[]).join(' ')+(y.k||[]).join(' ')).join(' ')){F.push('Nakala ya swali '+(n+1));break;}
        if(a!=='kuoanisha'&&(sim>=0.75||muundo===t2.join(' ').replace(/\d+/g,'#')||(sim>=0.45&&safi(j).join(' ')===safi(y.j).join(' ')))){W.push('Linafanana na swali '+(n+1));break;}
      }
    }
    return {i,x,F,W};
  });
  return {matokeo,mada:p.mada.map(m=>[m,q.filter(x=>x.mada===m).length])};
}
function ripoti(){
  const p=miradi.find(p=>String(p.id)===$('i-p').value),o=$('q-ripoti');o.textContent='';
  if(!p||!(p.maswali||[]).length){o.textContent='Hakuna maswali ya kukagua.';return 0;}
  const r=kagua(p),F=r.matokeo.filter(m=>m.F.length),W=r.matokeo.filter(m=>!m.F.length&&m.W.length);
  o.append(el('p','Yaliyokaguliwa '+r.matokeo.length+' · PASS '+(r.matokeo.length-F.length-W.length)+' · WARNING '+W.length+' · FAIL '+F.length));
  [...F,...W].forEach(m=>o.append(el('div',(m.F.length?'FAIL':'WARNING')+' swali '+(m.i+1)+': '+[...m.F,...m.W].join('; ')+' — '+m.x.s.slice(0,70),'kitabu')));
  r.mada.forEach(([m,n])=>o.append(el('div',m+': '+n+(!n?' (haina maswali)':r.mada.length>2&&n>r.matokeo.length/2?' (imezidi)':''))));
  return F.length;
}
$('q-kagua').onclick=ripoti;
/* Lango la ubora: FAIL inazuia PDF */
document.addEventListener('click',e=>{if(e.target.id==='i-pdf'&&ripoti()){e.stopPropagation();$('i-uj').textContent='PDF imezuiwa: rekebisha au futa maswali yenye FAIL (angalia Ukaguzi wa ubora).';}},true);
})();
