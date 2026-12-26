/* Msingi wa maktaba: vitu na zana za kuchora SVG */
window.Studio={vitu:{},makundi:[],
kundi:function(n,k){this.makundi.push([n,k]);},
R:function(x,y,w,h,f){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>';},
D:function(x,y,r,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';},
H:function(d,f){return '<path d="'+d+'" fill="'+f+'"/>';},
L:function(d){return '<path d="'+d+'" fill="none"/>';},
E2:function(x,y,a,b,f){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>';}
};

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
Object.assign(O,{
mkulima:['Mkulima',120,200,'#2e86c1',function(C){return '<path d="M45 125L35 190H50L60 145L70 190H85L75 125Z" fill="#555"/><path d="M40 65Q60 55 80 65L75 128H45Z" fill="'+C+'"/><path d="M42 72L18 115M78 72L102 112" fill="none"/><circle cx="60" cy="40" r="19" fill="#c68642"/><path d="M26 30H94M42 29Q45 6 60 6T78 29Z" fill="#d9b35f"/>';}],
jembe:['Jembe',120,200,'#8d5a2b',function(C){return '<path d="M25 190L85 25L97 30L37 194Z" fill="'+C+'"/><path d="M80 18L104 27L75 75L45 60Z" fill="#888"/>';}],
mahindi:['Mahindi',120,200,'#3f9142',function(C){return '<path d="M57 195V30H65V195Z" fill="'+C+'"/><path d="M58 150Q10 120 8 165Q30 130 58 165ZM64 120Q112 90 114 140Q95 105 64 135ZM58 80Q15 45 12 95Q32 62 58 95ZM63 60Q105 20 108 70Q90 45 63 74Z" fill="'+C+'"/><ellipse cx="76" cy="108" rx="11" ry="27" transform="rotate(22 76 108)" fill="#f4c430"/><path d="M61 32L45 8M61 32V4M61 32L77 8" fill="none"/>';}],
trekta:['Trekta',220,150,'#c0392b',function(C){return '<path d="M55 75V15H125L140 70H200V112H55Z" fill="'+C+'"/><path d="M68 27H116L126 68H68Z" fill="#d6eaf8"/><path d="M170 70V35H180V70Z" fill="#555"/><circle cx="62" cy="105" r="40" fill="#333"/><circle cx="62" cy="105" r="17" fill="#ddd"/><circle cx="184" cy="120" r="25" fill="#333"/><circle cx="184" cy="120" r="9" fill="#ddd"/>';}]
});
S.kundi('Kilimo',['mkulima', 'jembe', 'mahindi', 'trekta']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
O.meza=['Meza',200,120,'#b07a43',function(C){return R(25,30,14,85,C)+R(161,30,14,85,C)+R(10,18,180,18,C);},0.2];
O.kiti=['Kiti',100,160,'#b07a43',function(C){return R(15,10,12,145,C)+R(27,25,50,14,C)+R(72,90,12,65,C)+R(15,80,72,14,C);},0.25];
O.ubao=['Ubao',260,180,'#2f5d46',function(C){return R(10,10,240,130,C)+R(10,140,240,9,'#b07a43')+R(35,149,9,28,'#b07a43')+R(216,149,9,28,'#b07a43');},0.45];
O.kitabu=['Kitabu',160,110,'#c0392b',function(C){return '<path d="M5 25Q45 5 80 25Q115 5 155 25V100Q115 80 80 100Q45 80 5 100Z" fill="'+C+'"/><path d="M14 22Q48 8 80 27Q112 8 146 22V86Q112 72 80 90Q48 72 14 86ZM80 27V90M26 36L68 40M26 52L68 56M92 40L134 36M92 56L134 52" fill="#fff"/>';},0.12];
function mtu(c0,nywele,zaidi){return function(C){return H('M45 125L38 190H52L60 145L68 190H82L75 125Z','#444')+H('M40 65Q60 55 80 65L76 128H44Z',C||c0)+L('M42 72L22 118M78 72L100 110')+D(60,40,19,'#8d5a2b')+H(nywele,'#222')+zaidi();};}
O.mwalimu=['Mwalimu',120,200,'#7d3c98',mtu('#7d3c98','M41 36Q42 14 60 17T79 36Q60 25 41 36Z',function(){return R(92,100,22,28,'#fff');}),0.4];
O.mwanafunzi=['Mwanafunzi',120,200,'#f4f6f7',mtu('#f4f6f7','M42 32Q48 14 60 19T78 32Z',function(){return R(10,108,24,26,'#1f618d');}),0.28];
S.kundi('Darasa',['mwalimu','mwanafunzi','meza', 'kiti', 'ubao', 'kitabu']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
O.kitanda=['Kitanda',240,130,'#5b8db8',function(C){return R(8,15,16,110,'#8d5a2b')+R(216,55,16,70,'#8d5a2b')+R(24,75,192,30,C)+'<rect x="30" y="55" width="55" height="22" rx="9" fill="#fff"/>';},0.3];
O.kabati=['Kabati',130,200,'#a86f3d',function(C){return R(10,10,110,170,C)+'<path d="M65 10V180M55 85V105M75 85V105" fill="none"/>'+R(18,180,10,16,C)+R(102,180,10,16,C);},0.45];
O.sufuria=['Sufuria',160,110,'#aab2b8',function(C){return '<path d="M30 40H130V88Q130 102 114 102H46Q30 102 30 88Z" fill="'+C+'"/><path d="M30 55H6M130 55H154" fill="none"/><path d="M25 40Q80 8 135 40Z" fill="'+C+'"/><circle cx="80" cy="20" r="7" fill="#333"/>';},0.14];
S.kundi('Nyumbani',['kitanda', 'kabati', 'sufuria']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
O.gari=['Gari',220,110,'#2e86c1',function(C){return H('M10 80V55L45 50L70 18H145L175 50L210 58V80Z',C)+H('M75 26H105V50H56ZM113 26H140L163 50H113Z','#d6eaf8')+D(55,82,22,'#333')+D(55,82,9,'#ddd')+D(168,82,22,'#333')+D(168,82,9,'#ddd');},0.22];
O.baiskeli=['Baiskeli',200,120,'#c0392b',function(C){return D(42,80,34,'none')+D(158,80,34,'none')+'<path d="M42 80L75 40H140L100 80ZM75 40L100 80M140 40L158 80M75 40L68 25M140 40L134 18H152" fill="none" stroke="'+C+'" stroke-width="6"/>'+H('M55 22H82V28H62Z','#333')+D(100,80,8,'#333');},0.2];
S.kundi('Usafiri',['gari', 'baiskeli']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
O.nyumba=['Nyumba',220,180,'#e0b070',function(C){return R(30,75,160,95,C)+H('M10 80L110 12L210 80Z','#a93226')+R(92,110,36,60,'#6e4a2a')+R(45,100,32,30,'#d6eaf8')+R(143,100,32,30,'#d6eaf8');},0.4];
O.mti=['Mti',160,200,'#3f9142',function(C){return H('M70 195L74 100H86L92 195Z','#8d5a2b')+H('M80 10Q125 5 128 45Q160 70 130 105Q110 135 80 115Q45 135 28 102Q0 70 34 48Q38 8 80 10Z',C);},0.45];
O.mlima=['Mlima',300,160,'#8d8f6a',function(C){return H('M5 155L105 20L160 95L200 55L295 155Z',C)+H('M82 51L105 20L127 50L113 45L104 56L95 45Z','#fff');},0.4];
O.mto=['Mto',300,140,'#5dade2',function(C){return H('M5 20C90 0 110 70 190 60S270 80 295 95V130C240 105 210 100 160 98S80 45 5 55Z',C);},0.3];
S.kundi('Mazingira',['nyumba', 'mti', 'mlima', 'mto']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
O.ngombe=["Ng’ombe",240,160,'#a0673c',function(C){return R(55,95,14,58,C)+R(80,95,14,55,C)+R(145,95,14,55,C)+R(170,95,14,58,C)+L('M45 60Q15 80 22 125')+E2(115,75,75,42,C)+H('M172 45L200 30L228 55L225 82L205 88L180 70Z',C)+L('M195 33Q185 12 170 14M208 37Q215 14 232 16')+E2(216,77,14,11,'#e8b4a0')+D(203,52,3,'#222')+E2(105,117,18,10,'#e8b4a0');},0.3];
O.mbuzi=['Mbuzi',200,160,'#d8cfc0',function(C){return R(50,90,10,63,C)+R(70,90,10,60,C)+R(120,90,10,60,C)+R(138,90,10,63,C)+L('M42 68L25 48')+E2(95,80,57,30,C)+H('M135 72L145 35L170 30L188 55L172 66L160 55L148 90Z',C)+L('M150 34Q140 8 118 12M162 31Q158 8 140 4M178 64L174 85')+D(166,43,3,'#222');},0.22];
O.kuku=['Kuku',150,140,'#d9822b',function(C){return L('M65 105V132L52 136M65 132L76 136M88 105V132L76 136M88 132L100 136')+H('M15 30Q35 65 70 62Q90 60 92 35Q105 10 122 30L120 55Q128 110 80 110Q30 112 15 30Z',C)+H('M122 32L142 40L121 47Z','#f4c430')+H('M96 22Q96 6 106 16Q112 2 118 20Z','#c0392b')+D(110,32,3,'#222')+L('M50 78Q70 100 98 78');},0.15];
S.kundi('Wanyama',['ngombe', 'mbuzi', 'kuku']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
O.beaker=['Beaker',120,150,'#aed6f1',function(C){return '<path d="M22 70H98V132Q98 140 90 140H30Q22 140 22 132Z" fill="'+C+'" stroke="none"/>'+L('M12 10L22 18V132Q22 140 30 140H90Q98 140 98 132V10M22 70H98M75 40H98M82 55H98M75 90H98M82 105H98');},0.2];
O.testtube=['Test tube',60,170,'#a9dfbf',function(C){return '<path d="M18 85H42V142Q42 160 30 160Q18 160 18 142Z" fill="'+C+'" stroke="none"/>'+L('M18 12V142Q18 160 30 160Q42 160 42 142V12M12 12H48M18 85H42');},0.25];
O.thermometer=['Thermometer',60,200,'#c0392b',function(C){return '<path d="M20 20Q20 8 30 8Q40 8 40 20V152Q52 160 50 175Q46 194 30 194Q14 194 10 175Q8 160 20 152Z" fill="#fff"/>'+D(30,173,13,C)+R(26,80,8,85,C)+L('M40 40H50M40 65H50M40 90H50M40 115H50M40 140H50');},0.35];
S.kundi('Sayansi',['beaker', 'testtube', 'thermometer']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L,E2=S.E2;
function mtu(shati,suruali,zaidi){return function(C){return '<path d="M45 125L38 190H52L60 145L68 190H82L75 125Z" fill="'+suruali+'"/>'+H('M40 65Q60 55 80 65L78 135H42Z',C||shati)+L('M42 72L22 120M78 72L98 120')+D(60,40,19,'#8d5a2b')+H('M41 36Q43 15 60 18T79 36Q60 24 41 36Z','#222')+zaidi();};}
O.daktari=['Daktari',120,200,'#ffffff',mtu('#ffffff','#555',function(){return L('M50 62Q50 100 66 100T72 66')+D(66,103,6,'#888');}),0.38];
O.mgonjwa=['Mgonjwa',120,200,'#a9dfbf',mtu('#a9dfbf','#a9dfbf',function(){return '';}),0.35];
O.kitandah=['Kitanda cha hospitali',240,140,'#aed6f1',function(C){return L('M15 20V118M225 55V118M15 95H225')+R(20,68,200,22,C)+'<rect x="25" y="50" width="50" height="20" rx="8" fill="#fff"/>'+D(30,126,9,'#333')+D(210,126,9,'#333');},0.3];
S.kundi('Hospitali',['daktari', 'mgonjwa', 'kitandah']);
})(window.Studio);

(function(S){
var O=S.vitu,R=S.R,D=S.D,H=S.H,L=S.L;
O.kompyuta=['Kompyuta',220,170,'#555555',function(C){return R(15,10,190,120,C)+R(27,22,166,96,'#d6eaf8')+R(98,130,24,25,C)+R(65,153,90,12,C);},0.3];
O.kibodi=['Kibodi',240,90,'#d5d8dc',function(C){var k='';for(var r=0;r<3;r++)for(var i=0;i<11;i++)k+=R(14+i*19.5+r*3,14+r*18,14,13,'#fff');return R(5,5,230,80,C)+k+R(70,68,100,11,'#fff');},0.14];
O.mouse=['Mouse',80,130,'#d5d8dc',function(C){return H('M40 30C70 30 72 55 72 85S60 125 40 125S8 115 8 85S10 30 40 30Z',C)+L('M40 30V68M8 68H72M40 30Q40 12 62 5')+R(35,40,10,18,'#555');},0.18];
O.printa=['Printa',200,160,'#aab2b8',function(C){return R(55,8,90,55,'#fff')+R(15,55,170,65,C)+R(45,100,110,52,'#fff')+L('M62 118H138M62 134H138')+D(163,72,6,'#27ae60');},0.25];
O.router=['Router',200,120,'#34495e',function(C){return L('M40 70L25 10M160 70L175 10')+R(15,68,170,38,C)+D(45,87,5,'#2ecc71')+D(68,87,5,'#2ecc71')+D(91,87,5,'#f1c40f')+L('M80 45Q100 28 120 45M68 30Q100 2 132 30');},0.22];
O.simu=['Simu',90,170,'#222222',function(C){return R(8,5,74,160,C)+R(15,22,60,122,'#d6eaf8')+D(45,155,6,'#888')+L('M35 13H55');},0.25];
S.kundi('TEHAMA',['kompyuta','kibodi','mouse','printa','router','simu']);
})(window.Studio);

/* Msaidizi Smart Drawing Studio (hatua 1): kuzungusha + maktaba ya kilimo. Offline. */
(function(){
if(!window.mcKiungo||!window.Studio) return;
with(window.mcKiungo){
var P='stroke="#222" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
/* C = rangi inayoweza kubadilishwa */
var O=Studio.vitu;

T_OK.push('obj');
function center(e){var b=bbox(e);return [b.x+b.w/2,b.y+b.h/2];}
function turn(e,s){var c=center(e);return e.rot?'<g transform="rotate('+e.rot+' '+c[0]+' '+c[1]+')">'+s+'</g>':s;}
var bbox0=bbox; bbox=function(e){return e.t==='obj'?{x:e.x,y:e.y,w:e.w,h:e.h}:bbox0(e);};
var elSvg0=elSvg; elSvg=function(e,ed){
  if(e.t!=='obj') return turn(e,elSvg0(e,ed));
  var o=O[e.kind]; if(!o) return '';
  return turn(e,'<svg x="'+e.x+'" y="'+e.y+'" width="'+e.w+'" height="'+e.h+'" viewBox="0 0 '+o[1]+' '+o[2]+'" preserveAspectRatio="none" overflow="visible"><g '+P+'>'+o[4](colOk(e.fill)||o[3])+'</g></svg>');
};
var handles0=handles; handles=function(e){
  var h=e.t==='obj'?[{k:'br',x:e.x+e.w,y:e.y+e.h}]:handles0(e);
  if(!e.rot) return h;
  var c=center(e),a=e.rot*Math.PI/180;
  return h.map(function(q){var x=q.x-c[0],y=q.y-c[1];return {k:q.k,x:c[0]+x*Math.cos(a)-y*Math.sin(a),y:c[1]+x*Math.sin(a)+y*Math.cos(a)};});
};
var setHandle0=setHandle; setHandle=function(e,k,p){
  if(e.rot){var c=center(e),a=-e.rot*Math.PI/180,x=p.x-c[0],y=p.y-c[1];p={x:c[0]+x*Math.cos(a)-y*Math.sin(a),y:c[1]+x*Math.sin(a)+y*Math.cos(a)};}
  if(e.t==='obj'){var r=e.h/e.w,w=Math.max(30,p.x-e.x,(p.y-e.y)/r);e.w=w;e.h=w*r;}else setHandle0(e,k,p);
};
var clean0=clean; clean=function(m){
  var out=clean0(m); if(!out) return out;
  out.els.forEach(function(c){var s=m.els.find(function(e){return e&&e.id===c.id;}); if(s&&+s.rot) c.rot=+s.rot%360;});
  return out;
};
function zungusha(d){var e=cur(); if(!e){hint('Chagua object kwanza.');return;} push(); e.rot=((e.rot||0)+d+360)%360; render();}
function weka(k){
  var o=O[k],h=Math.min(MC.h,MC.w)*(o[5]||(k==='trekta'?0.25:0.35)),w=h*o[1]/o[2],wr=$('mc_wrap'),s=$('mc_svg');
  var x=(wr.scrollLeft+wr.clientWidth/2)/(s.getBoundingClientRect().width||1)*MC.w-w/2, y=(wr.scrollTop+wr.clientHeight/2)/(s.getBoundingClientRect().height||1)*MC.h-h/2;
  commit({id:uid(),t:'obj',kind:k,x:Math.max(0,Math.min(MC.w-w,x)),y:Math.max(0,Math.min(MC.h-h,y)),w:w,h:h,stroke:'#222',fill:'',sw:2});
  render(); syncUI();
}
function btn(row,t,f){var b=document.createElement('button');b.type='button';b.className='mc-t';b.textContent=t;b.onclick=f;row.appendChild(b);}
var q=document.querySelector('.mc-quick'); if(!q) return;
var row=document.createElement('div'); row.className='mc-row'; q.after(row);
Studio.makundi.forEach(function(g){
  var d=document.createElement('details'),s=document.createElement('summary'),r=document.createElement('div');
  s.textContent=g[0];r.className='mc-row';d.append(s,r);row.before(d);
  g[1].forEach(function(k){btn(r,'＋ '+O[k][0],function(){weka(k);});});
});
btn(row,'↺ Zungusha',function(){zungusha(-15);}); btn(row,'↻ Zungusha',function(){zungusha(15);});
/* hatua 2: chagua nyingi, groups, layers, copy/paste, kifutio */
var MULTI=false,ERASE=false,clip=[];
MC.multi=[];
function ids(){return !MC.sel?[]:(MC.multi.indexOf(MC.sel)>=0?MC.multi:[MC.sel]);}
function picked(){var s=ids();return MC.els.filter(function(e){return s.indexOf(e.id)>=0;});}
function mates(e){return e.g?MC.els.filter(function(x){return x.g===e.g;}).map(function(x){return x.id;}):[e.id];}
function choose(a){MC.multi=a;MC.sel=a.length?a[a.length-1]:null;syncUI();render();}
function copies(list){var map={};return JSON.parse(JSON.stringify(list)).map(function(e){e.id=uid();if(e.g)e.g=map[e.g]||(map[e.g]=uid());mv(e,20,20);return e;});}
function add(list){if(!list.length)return;push();var c=copies(list);MC.els=MC.els.concat(c);choose(c.map(function(e){return e.id;}));}
var onDown1=onDown; onDown=function(ev){
  if(MC.tool!=='select'||(ev.target.closest&&ev.target.closest('[data-h]'))) return onDown1(ev);
  var t=ev.target.closest&&ev.target.closest('[data-id]'), e=t&&MC.els.find(function(x){return x.id===t.dataset.id;});
  if(!e){if(!MULTI&&!ERASE)choose([]);return;}
  ev.preventDefault();
  var m=mates(e),s=ids();
  if(ERASE){push();MC.els=MC.els.filter(function(x){return m.indexOf(x.id)<0;});return choose([]);}
  if(MULTI){var on=s.indexOf(e.id)>=0;s=s.filter(function(i){return m.indexOf(i)<0;});choose(on?s:s.concat(m));}
  else if(s.indexOf(e.id)<0) choose(m);
  if(ids().indexOf(e.id)>=0){var p=pointer(ev);MC.sel=e.id;MC.draw={k:'m',px:p.x,py:p.y,pushed:false};}
};
var onMove1=onMove; onMove=function(ev){
  var d=MC.draw;
  if(!d||d.k!=='m'||MC.tool!=='select') return onMove1(ev);
  var p=pointer(ev); if(!d.pushed){if(Math.hypot(p.x-d.px,p.y-d.py)<2)return;push();d.pushed=true;}
  picked().forEach(function(e){mv(e,p.x-d.px,p.y-d.py);}); d.px=p.x;d.py=p.y;render();
};
window.mcDel=function(){var s=ids();if(!s.length)return;push();MC.els=MC.els.filter(function(e){return s.indexOf(e.id)<0;});choose([]);};
window.mcDup=function(){add(picked());};
function order(front){var p=picked();if(!p.length)return;push();var rest=MC.els.filter(function(e){return p.indexOf(e)<0;});MC.els=front?rest.concat(p):p.concat(rest);render();}
window.mcFront=function(){order(true);}; window.mcBack=function(){order(false);};
function step(d){var p=picked();if(!p.length)return;push();var a=MC.els,list=d>0?p.slice().reverse():p;list.forEach(function(e){var i=a.indexOf(e),j=i+d;if(a[j]&&p.indexOf(a[j])<0){a[i]=a[j];a[j]=e;}});render();}
zungusha=function(d){
  var p=picked();if(!p.length){hint('Chagua object kwanza.');return;}push();
  var c=p.map(center),ox=c.reduce(function(n,q){return n+q[0];},0)/c.length,oy=c.reduce(function(n,q){return n+q[1];},0)/c.length,a=d*Math.PI/180;
  p.forEach(function(e,i){var x=c[i][0]-ox,y=c[i][1]-oy;mv(e,ox+x*Math.cos(a)-y*Math.sin(a)-c[i][0],oy+x*Math.sin(a)+y*Math.cos(a)-c[i][1]);e.rot=((e.rot||0)+d+360)%360;});
  render();
};
var clean1=clean; clean=function(m){var o=clean1(m);if(o)o.els.forEach(function(c){var s=m.els.find(function(e){return e&&e.id===c.id;});if(s&&s.g)c.g=String(s.g).replace(/\W/g,'');});return o;};
var row2=document.createElement('div');row2.className='mc-row';row.after(row2);
var panel=document.createElement('details');panel.innerHTML='<summary>Layers (juu = mbele)</summary><div></div>';row2.after(panel);
function toggle(label,get,set){btn(row2,label,function(){set(!get());setTool('select');Array.from(row2.children).forEach(function(b){if(b.f)b.classList.toggle('on',b.f());});});row2.lastChild.f=get;}
toggle('☑ Chagua nyingi',function(){return MULTI;},function(v){MULTI=v;ERASE=false;});
toggle('🧽 Kifutio',function(){return ERASE;},function(v){ERASE=v;MULTI=false;});
btn(row2,'Vyote',function(){setTool('select');choose(MC.els.map(function(e){return e.id;}));});
btn(row2,'🔗 Unganisha',function(){var p=picked();if(p.length<2){hint('Chagua angalau object 2.');return;}push();var g=uid();p.forEach(function(e){e.g=g;});render();});
btn(row2,'Tenganisha',function(){var p=picked();if(!p.length)return;push();p.forEach(function(e){delete e.g;});choose([MC.sel]);});
btn(row2,'Copy',function(){clip=JSON.parse(JSON.stringify(picked()));hint('Vimenakiliwa: '+clip.length);});
btn(row2,'Paste',function(){add(clip);});
btn(row2,'▲ Panda',function(){step(1);}); btn(row2,'▼ Shuka',function(){step(-1);});
var render1=render; render=function(){
  render1();var s=$('mc_svg');if(!s)return;var p=picked();
  if(p.length>1){s.querySelectorAll('[data-h]').forEach(function(h){h.remove();});
    p.forEach(function(e){var b=bbox(e);s.insertAdjacentHTML('beforeend',turn(e,'<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" fill="none" stroke="#e67e22" stroke-width="3" stroke-dasharray="6 4" style="pointer-events:none"/>'));});}
  var box=panel.lastChild;box.textContent='';var sel=ids();
  MC.els.slice().reverse().forEach(function(e){var i=MC.els.indexOf(e)+1;btn(box,(sel.indexOf(e.id)>=0?'✔ ':'')+i+'. '+(O[e.kind]?O[e.kind][0]:e.t)+(e.g?' 🔗':''),function(){setTool('select');choose(mates(e));});});
};
}
})();
