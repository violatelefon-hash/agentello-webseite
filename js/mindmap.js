/* Agentello – interaktive Mindmap (Stil wie im Dashboard). Benötigt js/three.min.js */
(function(){
var el=document.getElementById('mm3d');if(!el||!window.THREE)return;
var THREE=window.THREE,FIG=el.getAttribute('data-fig')||'';
var LEISE=matchMedia('(prefers-reduced-motion: reduce)').matches;
var SCHWACH=(navigator.hardwareConcurrency||8)<=4||matchMedia('(max-width:600px)').matches;
var A='#A27BFF';
/* Beispiel-Daten: fiktive Assistenten, keine echten Personen */
var D={mitte:{titel:'Mensch',zeile:''},gruppen:[
 {name:'Büro',pos:[-200,60,15],agenten:[
  ['E-Mail-Assistent','Sortiert Ihr Postfach und bereitet Antworten vor.',[-310,255,0]],
  ['Termin-Assistent','Termine und Fristen im Blick.',[-345,130,0]],
  ['Buchhaltungs-Assistent','Sortiert Belege und Rechnungen für den Steuerberater vor.',[-320,-110,0]]]},
 {name:'Robotics',pos:[200,60,-15],agenten:[
  ['Haushaltsroboter','Passende Roboter für Haus und Garten.',[310,255,0]],
  ['Industrieroboter','Roboter und Cobots für Betriebe.',[345,130,0]],
  ['Beratung und Auswahl','Welcher Roboter passt, inklusive Fördermitteln.',[320,-110,0]]]},
 {name:'Überblick',pos:[0,-195,10],agenten:[
  ['Daten-Automation','Überträgt Daten und bereitet Ihre Zahlen auf.',[-190,-345,0]],
  ['Firmen-Wissensbasis','Bündelt Ihr Firmenwissen und beantwortet Fragen.',[190,-345,0]]]}]};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var farbe=new THREE.Color(A),hell=farbe.clone().lerp(new THREE.Color('#ffffff'),.35);
var N=[],E=[];
var root={typ:'root',n:D.mitte.titel,r:D.mitte.zeile,pos:new THREE.Vector3(0,90,0)};N.push(root);
D.gruppen.forEach(function(g){var gk={typ:'grp',n:g.name,pos:new THREE.Vector3().fromArray(g.pos),par:root,kinder:[]};N.push(gk);E.push([root,gk]);
 g.agenten.forEach(function(a){var ak={typ:'ag',n:a[0],t:a[1],pos:new THREE.Vector3().fromArray(a[2]),gk:gk};gk.kinder.push(ak);N.push(ak);E.push([gk,ak])})});
(function(){var bb=new THREE.Box3();N.forEach(function(n){bb.expandByPoint(n.pos)});var c=bb.getCenter(new THREE.Vector3());N.forEach(function(n){n.pos.sub(c)})})();
N.forEach(function(n){n.start=n.pos.clone()});
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,1,6000),ren;
try{ren=new THREE.WebGLRenderer({antialias:!SCHWACH,alpha:false,powerPreference:SCHWACH?'low-power':'high-performance'})}catch(e){el.classList.add('ohne3d');return}
var MAT={glow:[],fig:[],dot:[],line:[],imp:[],star:[]};ren.setPixelRatio(Math.min(devicePixelRatio||1,SCHWACH?1.5:2));
el.appendChild(ren.domElement);
var lbls=document.createElement('div');lbls.className='lbls';el.appendChild(lbls);
var hin=document.createElement('div');hin.className='hinweis';el.appendChild(hin);
var HAND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0V12"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0V12"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-2.7l-3-4.5a1.5 1.5 0 0 1 2.4-1.8L8 15"/></svg>';
var T_AUS=HAND+'Klicken, um die Mindmap zu bewegen',T_AN='Ziehen dreht · Punkt ziehen verschiebt · Esc beendet';
hin.innerHTML=T_AUS;hin.style.display='none';el.style.cursor='default';el.style.touchAction='pan-y';
var zb=document.createElement('button');zb.type='button';zb.className='zurueck';zb.textContent='Zurücksetzen';el.appendChild(zb);zb.style.display='none';
/* Texturen */
function tex(art){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),m=64,g=x.createRadialGradient(m,m,0,m,m,m);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.16,'rgba(255,255,255,.95)');g.addColorStop(.3,'rgba(255,255,255,.45)');g.addColorStop(.55,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
/* Ganzes Logo-Männchen mit Pixeln, Körperachse mittig */
var FW=560;
function figTex(){var W=FW,H=540,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
 var lp=document.querySelector('#logo path'),p=new Path2D(lp?lp.getAttribute('d'):FIG),s=H*.86/1315,ox=W/2-1025.5*s,oy=(H-1315*s)/2-395*s;
 x.save();x.translate(ox,oy);x.scale(s,s);x.shadowColor='rgba(255,255,255,.9)';x.shadowBlur=14/s;x.fillStyle='#fff';x.fill(p,'evenodd');x.restore();
 return new THREE.CanvasTexture(c)}
var TX=tex();
var GR={root:200,grp:70,ag:52};
N.forEach(function(n){
 var g=GR[n.typ],s;
 if(n.typ==='root'){
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TX,color:farbe,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));MAT.glow.push(glow.material);
  glow.scale.set(g*1.9,g*1.9,1);glow.position.copy(n.pos);scene.add(glow);n.glow=glow;
  s=new THREE.Sprite(new THREE.SpriteMaterial({map:figTex(),color:hell,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));MAT.fig.push(s.material);
  s.scale.set(g*1.12*FW/540,g*1.12,1);var bk=new THREE.Sprite(new THREE.SpriteMaterial({map:TX,transparent:true,depthWrite:false,opacity:.92}));bk.scale.set(g*2.6,g*2.2,1);bk.position.copy(n.pos);bk.renderOrder=-1;scene.add(bk);MAT.back=[bk.material];n.bk=bk;
 }else{s=new THREE.Sprite(new THREE.SpriteMaterial({map:TX,color:farbe,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));MAT.dot.push(s.material)}
 if(n.typ!=='root')s.scale.set(g,g,1);
 s.position.copy(n.pos);scene.add(s);n.sp=s;n.gr=g;
 var d=document.createElement('div');d.className='lbl '+n.typ;
 d.innerHTML=n.typ==='grp'?'<b>'+esc(n.n)+'</b>':n.typ==='root'?'<b>'+esc(n.n)+'</b>'+(n.r?'<i>'+esc(n.r)+'</i>':''):'<b>'+esc(n.n)+'</b>';
 lbls.appendChild(d);n.el=d;
 if(n.typ==='ag'){var d2=document.createElement('div');d2.className='lbl desc';d2.textContent=n.t;lbls.appendChild(d2);n.el2=d2}});
/* Linien als sanfte Bögen */
var SEG=28;
E.forEach(function(e){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((SEG+1)*3),3));
 var l=new THREE.Line(g,new THREE.LineBasicMaterial({color:farbe,transparent:true,opacity:e[1].typ==='ag'?.3:.5,blending:THREE.AdditiveBlending,depthWrite:false}));
 scene.add(l);MAT.line.push(l.material);e.line=l;e.kurve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3())});
function linien(){E.forEach(function(e){var a=e[0].pos,b=e[1].pos,k=e.kurve;k.v0.copy(a);k.v2.copy(b);
 var mid=a.clone().add(b).multiplyScalar(.5),len=a.distanceTo(b),au=mid.clone();if(au.lengthSq()<1)au.set(0,1,0);
 k.v1.copy(mid.add(au.normalize().multiplyScalar(len*.18)));
 var p=e.line.geometry.attributes.position;for(var i=0;i<=SEG;i++){var v=k.getPoint(i/SEG);p.setXYZ(i,v.x,v.y,v.z)}p.needsUpdate=true;e.line.geometry.computeBoundingSphere()})}
linien();
/* Impulse: wandern von der Mitte nach außen */
var IMP=[];if(!LEISE)E.forEach(function(e,i){var s=new THREE.Sprite(new THREE.SpriteMaterial({map:TX,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9}));
 var g=e[1].typ==='ag'?11:16;s.scale.set(g,g,1);scene.add(s);MAT.imp.push(s.material);IMP.push({e:e,s:s,t:(i*.37)%1,v:e[1].typ==='ag'?.22:.3})});
/* Sterne */
(function(){var k=SCHWACH?160:420,p=new Float32Array(k*3),q=11;function r(){return(q=(q*16807)%2147483647)/2147483647}
 for(var i=0;i<k;i++){var th=r()*Math.PI*2,ph=Math.acos(2*r()-1),d=1300+r()*1500;p[i*3]=d*Math.sin(ph)*Math.cos(th);p[i*3+1]=d*Math.cos(ph);p[i*3+2]=d*Math.sin(ph)*Math.sin(th)}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
 var pm=new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:.55,depthWrite:false});MAT.star.push(pm);var stp=new THREE.Points(g,pm);stp.renderOrder=-2;scene.add(stp)})();
/* Farben an Hell/Dunkel der Seite anpassen, Hintergrund = Seitenfarbe */
function seitenFarbe(){var e=el;while(e){var c=getComputedStyle(e).backgroundColor;if(c&&c!=='transparent'&&!/rgba\(.*,\s*0\)$/.test(c))return c;e=e.parentElement}return '#ffffff'}
function thema(){var bg=new THREE.Color(seitenFarbe()),dunkel=bg.getHSL({}).l<.5,AD=dunkel?THREE.AdditiveBlending:THREE.NormalBlending;
 var akz=new THREE.Color(dunkel?'#A27BFF':'#7C3AED');ren.setClearColor(bg,1);el.classList.toggle('hell',!dunkel);
 function set(a,f){a.forEach(function(m){f(m);m.blending=AD;m.needsUpdate=true})}
 set(MAT.glow,function(m){m.color.copy(akz);m.opacity=dunkel?.55:.22});
 set(MAT.fig,function(m){m.color.copy(dunkel?akz.clone().lerp(new THREE.Color('#fff'),.35):akz)});
 set(MAT.dot,function(m){m.color.copy(akz)});
 set(MAT.line,function(m){m.color.copy(akz)});
 set(MAT.imp,function(m){m.color.copy(dunkel?new THREE.Color('#fff'):akz)});
 (MAT.back||[]).forEach(function(m){m.color.copy(bg);m.blending=THREE.NormalBlending;m.needsUpdate=true});
 set(MAT.star,function(m){m.color.copy(dunkel?new THREE.Color('#fff'):akz);m.opacity=dunkel?.55:.35})}
thema();new MutationObserver(function(){setTimeout(thema,30)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){setTimeout(thema,30)});
/* Kamera auf Kugelbahn */
var ex=0,ey=0,ez=0;N.forEach(function(n){ex=Math.max(ex,Math.abs(n.pos.x)+110);ey=Math.max(ey,Math.abs(n.pos.y)+30);ez=Math.max(ez,Math.abs(n.pos.z))});
var K={th:0,ph:Math.PI/2-.08,d:0,d0:0};
function passend(){var w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;cam.aspect=w/h;cam.updateProjectionMatrix();
 var f=Math.tan(cam.fov*Math.PI/360),fx=f*cam.aspect;K.d0=Math.max(ex/fx,ey/f)*1.04+ez;if(!K.d)K.d=K.d0;ren.setSize(w,h,false);ren.domElement.style.width=w+'px';ren.domElement.style.height=h+'px'}
function kamera(){K.th=Math.max(-.3,Math.min(.3,K.th));K.ph=Math.max(Math.PI/2-.3,Math.min(Math.PI/2+.2,K.ph));K.d=Math.max(K.d0*.35,Math.min(K.d0*2.2,K.d));
 cam.position.set(K.d*Math.sin(K.ph)*Math.sin(K.th),K.d*Math.cos(K.ph),K.d*Math.sin(K.ph)*Math.cos(K.th));cam.lookAt(0,0,0)}
passend();kamera();
var v3=new THREE.Vector3();
function schild(){var w=el.clientWidth,h=el.clientHeight;
 N.forEach(function(n){v3.copy(n.pos).project(cam);var vis=v3.z<1&&v3.z>-1;n.sx=(v3.x+1)/2*w;n.sy=(1-v3.y)/2*h;
  var dist=cam.position.distanceTo(n.pos);n.px=n.gr*(h/(2*Math.tan(cam.fov*Math.PI/360)*dist));
  if(!vis){n.el.style.display='none';if(n.el2)n.el2.style.display='none';return}n.el.style.display='';
  var off=n.px*(n.typ==='root'?.58:.24)+4;
  var y=n.typ==='grp'?n.sy-n.el.offsetHeight/2:n.typ==='ag'?n.sy-off-n.el.offsetHeight:n.sy+off;
  if(n.el2){n.el2.style.display='';n.el2.style.transform='translate('+n.sx.toFixed(1)+'px,'+(n.sy+off).toFixed(1)+'px) translate(-50%,0)';n.el2.style.zIndex=String(1000-Math.round(cam.position.distanceTo(n.pos)/4))}
  n.el.style.transform='translate('+n.sx.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,0)';
  n.el.style.zIndex=String(1000-Math.round(dist/4))})}
/* Bedienung: erst nach Klick */
var aktiv=false,sicht=true,lauf=!LEISE,benutzt=false;
function an(){return;if(aktiv)return;aktiv=true;benutzt=true;el.classList.add('aktiv');hin.innerHTML=T_AN;lauf=false;el.focus({preventScroll:true})}
function aus(){if(!aktiv)return;aktiv=false;el.classList.remove('aktiv','zieht');hin.innerHTML=T_AUS}
var ray=new THREE.Raycaster();
function treffer(cx,cy){var r=el.getBoundingClientRect(),x=cx-r.left,y=cy-r.top,best=null,bd=1e9;
 N.forEach(function(n){if(n.el.style.display==='none')return;var d=Math.hypot(n.sx-x,n.sy-y);if(d<Math.max(14,n.px*.3)&&d<bd){bd=d;best=n}});return best}
function ebenePunkt(cx,cy,eb){var r=el.getBoundingClientRect(),m=new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);
 ray.setFromCamera(m,cam);var p=new THREE.Vector3();return ray.ray.intersectPlane(eb,p)?p:null}
var zeiger=new Map(),zug=null,pinch=null;
el.addEventListener('pointerdown',function(ev){
 if(!aktiv)return;
 el.setPointerCapture(ev.pointerId);zeiger.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
 if(zeiger.size===2){var ab=Array.from(zeiger.values());pinch={d:Math.hypot(ab[0].x-ab[1].x,ab[0].y-ab[1].y),k:K.d};zug=null;return}
 var n=treffer(ev.clientX,ev.clientY);zug={x:ev.clientX,y:ev.clientY,n:n,weg:0};
 if(n){var nrm=new THREE.Vector3();cam.getWorldDirection(nrm);zug.ebene=new THREE.Plane().setFromNormalAndCoplanarPoint(nrm,n.pos);zug.p0=ebenePunkt(ev.clientX,ev.clientY,zug.ebene);
  var menge=n.typ==='grp'?[n].concat(n.kinder):n.typ==='root'?N:[n];zug.menge=menge.map(function(m){return{m:m,s:m.pos.clone()}})}
 el.classList.add('zieht')});
el.addEventListener('pointermove',function(ev){
 if(!aktiv)return;if(zeiger.has(ev.pointerId))zeiger.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
 if(pinch&&zeiger.size===2)return;
 if(!zug)return;var dx=ev.clientX-zug.x,dy=ev.clientY-zug.y;zug.x=ev.clientX;zug.y=ev.clientY;zug.weg+=Math.abs(dx)+Math.abs(dy);
 if(zug.n&&zug.ebene){if(zug.weg<4)return;var p=ebenePunkt(ev.clientX,ev.clientY,zug.ebene);if(!p||!zug.p0)return;var dl=p.sub(zug.p0);
  zug.menge.forEach(function(o){o.m.pos.copy(o.s).add(dl);o.m.sp.position.copy(o.m.pos);if(o.m.glow)o.m.glow.position.copy(o.m.pos)});linien()}
 else{K.th-=dx*.0055;K.ph-=dy*.0045;kamera()}});
function los(ev){zeiger.delete(ev.pointerId);if(zeiger.size<2)pinch=null;zug=null;el.classList.remove('zieht')}
el.addEventListener('pointerup',los);el.addEventListener('pointercancel',los);
el.addEventListener('wheel',function(ev){if(!aktiv)return;return},{passive:false});
el.addEventListener('keydown',function(ev){if(ev.key==='Escape')aus()});
document.addEventListener('pointerdown',function(ev){if(aktiv&&!el.contains(ev.target))aus()},true);
zb.addEventListener('pointerdown',function(ev){ev.stopPropagation()});
zb.addEventListener('click',function(ev){ev.stopPropagation();N.forEach(function(n){n.pos.copy(n.start);n.sp.position.copy(n.pos);if(n.glow)n.glow.position.copy(n.pos)});linien();K.th=0;K.ph=Math.PI/2-.08;K.d=K.d0;kamera()});
if('IntersectionObserver' in window)new IntersectionObserver(function(es){sicht=es[0].isIntersecting},{rootMargin:'120px'}).observe(el);
if('ResizeObserver' in window)new ResizeObserver(function(){passend();kamera()}).observe(el);
el.addEventListener('pointerleave',function(){if(!aktiv&&!LEISE&&!benutzt)lauf=true});
var alt=performance.now(),uhr=0;
function frame(jetzt){requestAnimationFrame(frame);var dt=Math.min(.05,(jetzt-alt)/1000);alt=jetzt;if(!sicht)return;
 if(lauf){uhr+=dt;K.th=Math.sin(uhr*.12)*.12;K.ph=Math.PI/2-.08+Math.sin(uhr*.09)*.04;kamera()}
 IMP.forEach(function(o){o.t=(o.t+dt*o.v)%1;o.s.position.copy(o.e.kurve.getPoint(o.t));o.s.material.opacity=.95*Math.sin(o.t*Math.PI)});
 if(!LEISE&&root.sp){var pu=Math.sin(jetzt/1000*Math.PI*2/3);root.sp.scale.set(root.gr*1.12*FW/540*(1+.025*pu),root.gr*1.12*(1+.025*pu),1);if(root.glow)root.glow.material.opacity=.55+.07*pu}
 ren.render(scene,cam);schild()}
requestAnimationFrame(frame);
})();
