const ROUGE='#e5261f',MOD=[
{id:'mannequin',l:'A',nom:'Mannequin 3D',d:'Corps lisse en volume. Les muscles qui travaillent deviennent rouges. Tu peux le tourner.',c:'Le plus moderne. Demande un peu plus au téléphone.'},
{id:'ecorche',l:'B',nom:'Écorché 3D',d:'Tous les muscles sont visibles. Ceux qui travaillent sont rouge vif.',c:'Le plus précis pour apprendre les muscles.'},
{id:'sportif',l:'C',nom:'Sportif dessiné',d:'Un personnage en tenue, façon dessin. Tu choisis la couleur du tee-shirt.',c:'Le plus vivant. Léger.'},
{id:'silhouette',l:'D',nom:'Silhouette',d:'Une ombre foncée. Seuls les muscles qui travaillent sont en couleur.',c:'Très lisible de loin, même en petit.'},
{id:'trait',l:'E',nom:'Trait simple',d:'Un bonhomme en lignes. La partie qui travaille est rouge.',c:'Le plus léger. Parfait pour la montre.'}];
function vue(ex,yaw,W){const y=yaw*RAD,p=9*RAD,r=[Math.cos(y),0,-Math.sin(y)],d=[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)],u=V.x(d,r),k=W/ex.ech,c=[ex.cx,ex.cy,0],
 ox=V.d(c,r),oy=V.d(c,u);return{r,d,u,k,c,W,P:q=>[W/2+(V.d(q,r)-ox)*k,W/2-(V.d(q,u)-oy)*k,V.d(q,d)]}}
/* enveloppe de plusieurs ronds */
function env(g,R){const p=[];for(const[x,y,r]of R)for(let i=0;i<20;i++)p.push([x+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10)]);
 p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const f=q=>{const h=[];for(const c of q){while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(c[1]-h.at(-2)[1])-(h.at(-1)[1]-h.at(-2)[1])*(c[0]-h.at(-2)[0])<=0)h.pop();h.push(c)}h.pop();return h},
 h=f(p).concat(f(p.reverse()));g.beginPath();h.forEach((c,i)=>i?g.lineTo(...c):g.moveTo(...c));g.closePath()}
function sol(g,w,ex,J){const pts=[J.hip,J.epC,...J.c.flatMap(c=>[c.an,c.kn,c.ma[1]<.3?c.ma:c.kn])].map(p=>w.P([p[0],0,p[2]]));
 const x0=Math.min(...pts.map(p=>p[0]))-.08*w.k,x1=Math.max(...pts.map(p=>p[0]))+.12*w.k,y=w.P([0,0,0])[1];g.fillStyle='rgba(20,20,40,.16)';g.beginPath();g.ellipse((x0+x1)/2,y,(x1-x0)/2,.10*w.k,0,0,7);g.fill()}
function barre2(g,w,b,c1,c2,O){const it=[],R=.2,cu=w.P(b);
 const disc=(z,col)=>{const p=w.P([b[0],b[1],z]);g.beginPath();const n=24;for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,q=w.P([b[0]+R*Math.cos(a),b[1]+R*Math.sin(a),z]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.closePath();g.fillStyle=col;g.fill();if(O){g.lineWidth=O;g.strokeStyle='#15172b';g.stroke()}
  g.beginPath();g.arc(p[0],p[1],.03*w.k,0,7);g.fillStyle='#cfd3da';g.fill()};
 const lig=(z1,z2)=>{const p=w.P([b[0],b[1],z1]),q=w.P([b[0],b[1],z2]);g.lineCap='round';g.strokeStyle=c2;g.lineWidth=.028*w.k;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};
 const n=w.d[2]>0?1:-1;it.push({z:-9,f:()=>{lig(-n*.62,-n*.5);disc(-n*.54,c1);disc(-n*.5,c1)}},{z:cu[2]+(w.d[0]>0?.02:-.02),f:()=>lig(-.5,.5)},{z:9,f:()=>{disc(n*.5,c1);disc(n*.54,c1);lig(n*.55,n*.62)}});return it}
function plat(st,g,W,ex,J,w,o){const S=segs(J),P=w.P,k=w.k,M=muscles(J,S).filter(m=>o.mus&&ex.mus.includes(m.n)),I=[],C=(p,r)=>{const q=P(p);return[q[0],q[1],r*k]},prof=(...p)=>p.reduce((a,q)=>a+P(q)[2],0)/p.length;
 const tr='#15172b',peau='#c98a5e',peau2='#b87a50',sil='#20233f',lw=.022*k;
 const forme=(L)=>{/* L: [ronds, couleur] : contour puis remplissage */for(const[R]of L){env(g,R);g.lineWidth=st=='sportif'?lw:lw*.8;g.strokeStyle=st=='sportif'?tr:o.fond;g.lineJoin='round';g.stroke()}for(const[R,c]of L){env(g,R);g.fillStyle=st=='sportif'?c:sil;g.fill();}};
 const musc=(f)=>{for(const m of M.filter(f)){const mi=V.mix(m.a,m.b,.5),ax=pt(m.seg,[0,V.d(V.s(mi,m.seg.o),m.seg.y),0]),dd=V.d(V.n(V.s(mi,ax)),w.d);if(dd<-.45)continue;
  g.globalAlpha=(st=='sportif'?.9:1)*Math.min(1,(dd+.45)/.4);const a=C(m.a,m.r*.62),b=C(m.b,m.r*.5),c=C(mi,m.r*.86);env(g,[a,b,c]);g.fillStyle=ROUGE;g.fill();
  env(g,[C(V.mix(m.a,m.b,.2),m.r*.18),C(V.mix(m.a,m.b,.7),m.r*.14)]);g.fillStyle='#ff8a70';g.globalAlpha*=.75;g.fill();g.globalAlpha=1}};
 S.m.forEach((m,i)=>{const c=J.c[i],loin=c.s*Math.sign(w.d[2])<0,p=loin?peau2:peau,sh=loin?o.short2:o.short,te=loin?o.tee2:o.tee,mk=V.mix(c.h,c.kn,.62),mb=V.mix(c.e,c.co,.55),so=V.mix(c.kn,c.an,.72);
  I.push({z:prof(c.h,c.kn,c.an)+c.s*Math.sign(w.d[2])*.05,f:()=>{const mol=pt(m.ti,[-.018,.13,0]),tal=V.a(c.an,V.a(V.m(m.ti.y,.035),V.m(V.n(V.s(c.pt,c.an)),-.035)));
   forme([[[C(c.kn,.054),C(mol,.056),C(c.an,.036)],p],[[C(so,.041),C(c.an,.038)],'#fff'],[[C(mk,.066),C(c.kn,.055)],p],[[C(c.h,.093),C(mk,.077)],sh],[[C(c.an,.043),C(tal,.036),C(c.pt,.032)],'#fff']]);
   if(st=='sportif'){env(g,[C(tal,.03),C(V.mix(c.an,c.pt,.55),.026)]);g.fillStyle=ROUGE;g.fill()}
   musc(q=>q.s==c.s&&['cu','ti'].includes(q.g))}});
  I.push({z:prof(c.e,c.co,c.ma)+c.s*Math.sign(w.d[2])*.10,f:()=>{forme([[[C(c.ma,.036),C(V.a(c.ma,V.m(m.av.y,.055)),.028)],p],[[C(c.co,.040),C(V.mix(c.co,c.ma,.3),.042),C(c.ma,.027)],p],[[C(mb,.046),C(c.co,.040)],p],[[C(c.e,.064),C(mb,.054)],te]]);musc(q=>q.s==c.s&&['br','av'].includes(q.g))}})});
 I.push({z:prof(J.hip,J.epC),f:()=>{const e=J.c.map(c=>C(V.mix(c.e,J.epC,.18),.066)),h=J.c.map(c=>C(V.a(c.h,V.m(S.ba.y,.03)),.088)),v=[-1,1].map(s=>C(pt(S.ba,[0,.17,s*.06]),.095)),t=[-1,1].map(s=>C(pt(S.ht,[.03,.12,s*.08]),.105));
  forme([[[C(J.epC,.05),C(V.a(J.cou,V.m(S.te.y,.05)),.05)],peau],[[...h,...v],o.tee],[[...h,...[-1,1].map(s=>C(pt(S.ba,[0,.05,s*.07]),.085))],o.short],[[...e,...t,...v],o.tee]]);musc(q=>['ba','ht'].includes(q.g))}});
 I.push({z:prof(J.tete)+.03,f:()=>{const T=(x,y,z)=>pt(S.te,[x,y,z]),R=[C(T(-.012,.15,0),.088),C(T(.03,.09,0),.062),C(T(.045,.045,0),.036)];
  if(st!='sportif'){forme([[R]]);return}
  forme([[R,peau]]);env(g,R);g.save();g.clip();const y=T;env(g,[C(y(-.05,.21,0),.07),C(y(.03,.235,0),.05),C(y(-.10,.13,0),.05)]);g.fillStyle='#2b1d17';g.fill();g.restore();
  const n=Math.sign(w.d[2])||1,av=V.d(S.te.x,w.d);const or=C(T(-.012,.105,n*.075),.02);env(g,[or]);g.fillStyle=peau2;g.fill();
  if(av>-.3){for(const s of av>.35?[-1,1]:[n]){env(g,[C(T(.083,.125,s*.032),.0095)]);g.fillStyle=tr;g.fill()}
   env(g,[C(T(.092,.095,.0),.012)]);g.fillStyle=peau2;g.fill();const a=P(T(.078,.055,-.02)),b=P(T(.078,.055,.02));g.strokeStyle=tr;g.lineWidth=.009*k;g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}});
 if(J.barre)I.push(...barre2(g,w,J.barre,st=='sportif'?'#343a55':sil,st=='sportif'?'#8f97a8':sil,st=='sportif'?lw*.6:0));
 I.sort((a,b)=>a.z-b.z).forEach(i=>i.f())}
function trait(g,W,ex,J,w,o){const k=w.k,P=w.P,enc='#15172b',act=o.mus?ex.mus:[],on=(...n)=>n.some(x=>act.includes(x)),lig=(pts,c,l=.05)=>{g.strokeStyle=c;g.lineWidth=l*k;g.lineCap=g.lineJoin='round';g.beginPath();pts.map(P).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
 const L=[],n=Math.sign(w.d[2]);J.c.forEach((c,i)=>{const lo=c.s*n<0,e=lo?'#7a6a2c':enc,z=c.s*n,ps=on('psoas')&&i==0;
  L.push([z,()=>{lig([c.h,c.kn,c.an,c.pt],e);if(on('quadriceps','ischios')||ps)lig([c.h,c.kn],ROUGE,.062);if(on('mollets'))lig([c.kn,c.an],ROUGE,.062)}],[z*1.1,()=>{lig([J.epC,c.e,c.co,c.ma],e);if(on('biceps','triceps'))lig([c.e,c.co],ROUGE,.062)}])});
 L.push([0,()=>{lig([J.c[0].h,J.c[1].h],enc);lig([J.hip,J.ventre,J.epC,J.cou],enc,.056);if(on('abdominaux'))lig([J.hip,J.ventre,V.mix(J.ventre,J.epC,.4)],ROUGE,.068);if(on('pectoraux'))lig([V.mix(J.ventre,J.epC,.3),J.epC],ROUGE,.068);
  if(on('fessiers')){const p=P(J.hip);g.fillStyle=ROUGE;g.beginPath();g.arc(p[0],p[1],.06*k,0,7);g.fill()}const t=P(J.tete);g.beginPath();g.arc(t[0],t[1],.098*k,0,7);g.fillStyle=o.fond;g.fill();g.strokeStyle=enc;g.lineWidth=.045*k;g.stroke()}]);
 if(J.barre)L.push(...barre2(g,w,J.barre,enc,enc,0).map(b=>[b.z,b.f]));L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]())}
/* --- 3D --- */
let T3;function init3(){if(T3!==undefined)return T3;try{const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(1);R.setSize(720,720,false);
 const s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,20);s.add(new THREE.HemisphereLight(0xffffff,0xd8a93a,.62));const l=new THREE.DirectionalLight(0xffffff,.85);l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-1.6,right:1.6,top:1.8,bottom:-1.6});l.shadow.radius=5;l.shadow.normalBias=.02;s.add(l,l.target);
 const f=new THREE.DirectionalLight(0xffffff,.25);s.add(f);const so=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShadowMaterial({opacity:.2}));so.rotation.x=-Math.PI/2;so.receiveShadow=true;s.add(so);T3={R,s,cam,l,f,g:{}}}catch(e){T3=null}return T3}
const mat=(c,r=.55)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r});
function tour(pts){/* profil lissé [hauteur, rayon] */const c=new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(p[1],p[0]))).getPoints(36);return new THREE.LatheGeometry(c.map(p=>new THREE.Vector2(Math.max(.0005,p.x),p.y)),28)}
function corps3(st){const G=new THREE.Group(),A={},ec=st=='ecorche',B=mat(ec?'#ead9c6':'#dfe4ee',.5),J2=mat(ec?'#ead9c6':'#5b647c',.45),add=(n,geo,m,sx=1,sz=1)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData={sx,sz};G.add(o);(A[n]=A[n]||[]).push(o);return o};
 const am=ec?.84:1,q=p=>tour(p.map(([y,r])=>[y,r*am]));
 const cu=q([[-.07,.0],[-.05,.055],[0,.083],[.1,.084],[.25,.069],[.38,.053],[.43,.05],[.47,.03],[.48,0]]),ti=q([[-.045,0],[-.03,.036],[.02,.05],[.12,.057],[.25,.042],[.38,.032],[.43,.034],[.46,.02],[.465,0]]),
 br=q([[-.055,0],[-.045,.03],[0,.056],[.1,.05],[.2,.043],[.3,.037],[.33,.02],[.335,0]]),av=q([[-.035,0],[-.02,.027],[.04,.041],[.12,.036],[.24,.024],[.27,.024],[.285,0]]),
 ht=tour([[-.14,0],[-.12,.08],[-.04,.128],[.08,.155],[.17,.168],[.235,.12],[.265,.06],[.275,0]]),ba=tour([[-.13,0],[-.115,.07],[-.04,.142],[.04,.145],[.13,.122],[.22,.12],[.28,.08],[.29,0]]),
 co=q([[0,.055],[.04,.05],[.09,.05],[.12,.05]]),sp=new THREE.SphereGeometry(1,28,20);
 for(const i of[0,1]){add('cu'+i,cu,B);add('ti'+i,ti,B);add('br'+i,br,B);add('av'+i,av,B);add('ge'+i,sp,J2);add('ce'+i,sp,J2);add('ma'+i,sp,ec?B:J2);add('pi'+i,sp,ec?B:J2);add('ta'+i,sp,ec?B:J2);add('ep'+i,sp,ec?B:J2)}
 add('ht',ht,B,.72,1.0);add('ba',ba,B,.78,1.02);add('co',co,B);add('te',sp,B);add('mt',sp,B);
 const M=[];const n=MUS.length*2,gris=mat('#c9857a',.6),rg=new THREE.MeshStandardMaterial({color:new THREE.Color(ROUGE).convertSRGBToLinear(),roughness:.45,emissive:0x7a0800,emissiveIntensity:.5});
 for(let i=0;i<n;i++){const o=new THREE.Mesh(sp,gris);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;G.add(o);M.push(o)}
 const pl=new THREE.Group(),fer=mat('#8f97a8',.3),fo=mat('#262b40',.5),cyl=(r,h,z,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,40),m);o.rotation.x=Math.PI/2;o.position.z=z;o.castShadow=true;pl.add(o)};cyl(.014,1.3,0,fer);for(const s of[-1,1]){cyl(.2,.035,s*.5,fo);cyl(.2,.035,s*.542,fo);cyl(.03,.06,s*.58,fer)}G.add(pl);
 return{G,A,M,gris,rg,pl,ec}}
function trois(st,W,ex,J,w,o){const t=init3();if(!t)return null;const c=t.g[st]||(t.g[st]=corps3(st));for(const k in t.g)t.s.remove(t.g[k].G);t.s.add(c.G);const S=segs(J),X=new THREE.Matrix4();
 const met=(o3,b,p=[0,0,0],s=[1,1,1])=>{const q=pt(b,p);X.set(b.x[0]*s[0],b.y[0]*s[1],b.z[0]*s[2],q[0],b.x[1]*s[0],b.y[1]*s[1],b.z[1]*s[2],q[1],b.x[2]*s[0],b.y[2]*s[1],b.z[2]*s[2],q[2],0,0,0,1);o3.matrix.copy(X)},A=c.A,f=c.ec?.86:1;
 S.m.forEach((m,i)=>{const C=J.c[i];met(A['cu'+i][0],m.cu);met(A['ti'+i][0],m.ti);met(A['br'+i][0],m.br);met(A['av'+i][0],m.av);
  met(A['ge'+i][0],m.ti,[.004,0,0],[.054*f,.056*f,.053*f]);met(A['ce'+i][0],m.av,[0,0,0],[.041*f,.043*f,.041*f]);met(A['ep'+i][0],m.br,[0,0,0],[.061*f,.061*f,.061*f]);
  met(A['ma'+i][0],m.av,[.004,.315,0],[.021,.058,.038]);const pb=base(C.an,C.pt,[0,1,0]);met(A['pi'+i][0],pb,[-.012,.075,0],[.034,.115,.043]);met(A['ta'+i][0],m.ti,[-.004,.43,0],[.041,.045,.038])});
 met(A.ht[0],S.ht,[0,0,0],[.72,1,1]);met(A.ba[0],S.ba,[0,0,0],[.78,1,1.02]);met(A.co[0],base(J.epC,J.cou,nor(J.a2)),[-.005,-.02,0]);met(A.te[0],S.te,[-.008,.13,0],[.098,.108,.08]);met(A.mt[0],S.te,[.02,.085,0],[.07,.088,.062]);
 const ms=muscles(J,S);c.M.forEach((o3,i)=>{const m=ms[i];if(!m){o3.visible=false;return}const on=o.mus&&ex.mus.includes(m.n);o3.visible=c.ec||on;if(!o3.visible)return;o3.material=on?c.rg:c.gris;const l=V.l(V.s(m.b,m.a))/2+m.r*.55,b=base(V.mix(m.a,m.b,.5),m.b,m.seg.x),e=c.ec?1:.98;met(o3,b,[0,0,0],[m.r*e*(on?1.04:1),l,m.r*e*(on?1.04:1)])});
 c.pl.visible=!!J.barre;if(J.barre)c.pl.position.set(...J.barre);
 const h=ex.ech/2;Object.assign(t.cam,{left:-h,right:h,top:h,bottom:-h});t.cam.updateProjectionMatrix();t.cam.position.set(...V.a(w.c,V.m(w.d,8)));t.cam.lookAt(...w.c);
 const lp=V.a(V.m(w.d,2.4),V.a(V.m(w.r,-1.7),[0,4,0]));t.l.target.position.set(...w.c);t.l.position.set(...V.a(w.c,lp));t.f.position.set(...V.a(V.m(w.r,3),V.m(w.d,-1)));
 const s=Math.min(720,W);t.R.setViewport(0,0,s,s);t.R.setScissor(0,0,s,s);t.R.setScissorTest(true);t.R.setClearColor(0,0);t.R.render(t.s,t.cam);return[t.R.domElement,s]}
function dessine(st,g,W,ex,t,o){const J=pose(ex,t),w=vue(ex,o.yaw??ex.yaw,W);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);g.fillStyle=o.fond;g.fillRect(0,0,W,W);
 if(st=='mannequin'||st=='ecorche'){const r=trois(st,W,ex,J,w,o);if(r)g.drawImage(r[0],0,720-r[1],r[1],r[1],0,0,W,W);else{g.fillStyle='#15172b';g.font=W*.05+'px sans-serif';g.textAlign='center';g.fillText('3D non disponible ici',W/2,W/2)}return}
 sol(g,w,ex,J);if(st=='trait')trait(g,W,ex,J,w,o);else plat(st,g,W,ex,J,w,o)}
const TEES=[['Bleu','#1f5eea','#174abb'],['Blanc','#ffffff','#dcdfe6'],['Noir','#2a2d3d','#1b1d2a'],['Vert','#12966a','#0c7452']];
const opt=(i=0)=>({mus:true,fond:'#ffd23f',tee:TEES[i][1],tee2:TEES[i][2],short:'#2b3050',short2:'#1f233d'});
/* 0→1→0 avec petite pause en bas et en haut */
function phase(s,ex){const lent=ex.type=='Étirement',D=lent?6:3.2,x=(s%D)/D,e=v=>v*v*(3-2*v);return x<.08?0:x<.44?e((x-.08)/.36):x<(lent?.64:.5)?1:x<(lent?.94:.92)?1-e((x-(lent?.64:.5))/(lent?.30:.42)):0}
