/* Squelette 3D commun : tous les avatars jouent les mêmes mouvements */
const V={a:(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],s:(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],m:(p,k)=>[p[0]*k,p[1]*k,p[2]*k],
 d:(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],l:p=>Math.hypot(...p),n:p=>V.m(p,1/(Math.hypot(...p)||1)),
 x:(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],mix:(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)};
const L={cuisse:.43,tibia:.43,bras:.30,avant:.27},RAD=Math.PI/180,lerp=(a,b,t)=>a+(b-a)*t;
function ik(A,B,l1,l2,pole){let d=V.s(B,A),D=Math.min(V.l(d),l1+l2-.002),u=V.n(d),a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a)),
 p=V.n(V.s(pole,V.m(u,V.d(pole,u))));return[V.a(V.a(A,V.m(u,a)),V.m(p,h)),V.a(A,V.m(u,D))]}
const dir=a=>[Math.sin(a*RAD),Math.cos(a*RAD),0],nor=a=>[Math.cos(a*RAD),-Math.sin(a*RAD),0];
const EX=[
{id:'squat',nom:'Squat barre',type:'Musculation',yaw:38,cx:.02,cy:.86,ech:2.0,mus:['quadriceps','fessiers'],txt:'Quadriceps et fessiers',barre:1,
 p:t=>({hip:[lerp(-.02,-.30,t),lerp(.925,.47,t)],tor:lerp(5,40,t),bend:0,tete:lerp(0,16,t),cou:[-.05,-.05],pied:[[-.05,.08],[-.05,.08]],pz:.17,main:s=>[-.085,-.07,.36],mainTor:1,coude:[-.6,-1,.1],genou:[1,.2,.25]})},
{id:'curl',nom:'Biceps barre',type:'Musculation',yaw:66,cx:.08,cy:.88,ech:2.0,mus:['biceps'],txt:'Biceps',barre:1,
 p:t=>{const a=lerp(12,140,t);return{hip:[0,.93],tor:1,bend:0,tete:0,pied:[[-.03,.08],[-.03,.08]],pz:.12,mainEp:[.03+.27*Math.sin(a*RAD),-.298-.27*Math.cos(a*RAD),.02],coude:[-1,-.1,.15],genou:[1,0,0]}}},
{id:'pompes',nom:'Pompes',type:'Renforcement',yaw:28,cx:.78,cy:.40,ech:1.95,mus:['pectoraux','triceps','épaules'],txt:'Pectoraux, triceps et avant des épaules',
 p:t=>{const a=lerp(17.8,3.4,t),d=dir(90-a),k=[0,.17,0],h=V.a(k,V.m(d,.856));return{hip:h,tor:90-a,bend:0,tete:-14,pied:[[0,.17],[0,.17]],pz:.08,pointe:[.05,-.16,0],mainAbs:[1.28,.05,.29],coude:[-1,.3,.55],genou:[0,-1,0]}}},
{id:'abdos',nom:'Relevés de buste',type:'Renforcement',yaw:24,cx:.02,cy:.42,ech:1.75,mus:['abdominaux'],txt:'Abdominaux',tapis:[-.85,.7],
 p:t=>({hip:[0,.12],tor:lerp(-87,-6,t),bend:lerp(0,16,Math.sin(Math.PI*Math.min(1,t*1.0))*.7+t*.3),tete:lerp(4,18,Math.min(1,t*3)),pied:[[.46,.08],[.46,.08]],pz:.10,main:s=>[.07,.16,.115],mainTor:1,coude:[.25,.1,1],genou:[.3,1,0]})},
{id:'ischios',nom:'Flexion avant',type:'Étirement',yaw:-32,cx:.10,cy:.86,ech:2.0,mus:['ischios','mollets'],txt:'Arrière des cuisses et mollets',
 p:t=>({hip:[lerp(0,-.13,t),lerp(.93,.915,t)],tor:lerp(2,122,t),bend:lerp(0,14,t),tete:lerp(0,12,t),pied:[[-.03,.08],[-.03,.08]],pz:.10,mainEp:[lerp(.05,-.10,t),-.545,.01],coude:[-1,.2,.3],genou:[1,0,0]})},
{id:'psoas',nom:'Fente au sol',type:'Étirement',yaw:34,cx:-.08,cy:.60,ech:1.75,mus:['psoas'],txt:'Avant de la hanche, jambe arrière',tapis:[-.85,.7],
 p:t=>({hip:[lerp(-.22,.02,t),lerp(.48,.375,t)],tor:lerp(2,-7,t),bend:0,tete:lerp(0,4,t),pied:[[-.70,.08],[.32,.08]],pz:.11,plat:1,mainHip:[-.10,.08,.15],coude:[-.7,0,1],genou:[[.65,-.77,0],[.7,.7,0]]})}];
/* s=+1 côté z+, s=-1 côté z- */
function pose(ex,t){const o=ex.p(t),hip=[o.hip[0],o.hip[1],0],a1=o.tor-o.bend,a2=o.tor+o.bend,ventre=V.a(hip,V.m(dir(a1),.24)),epC=V.a(ventre,V.m(dir(a2),.26)),
 at=a2+o.tete,cou=V.a(epC,V.m(dir(lerp(a2,at,.5)),.09)),tete=V.a(V.a(cou,V.m(dir(at),.115)),V.m(nor(at),.018));
 const J={hip,ventre,epC,cou,tete,a1,a2,at,c:[]};
 [1,-1].forEach((s,i)=>{const h=V.a(hip,[0,0,s*.095]),f=o.pied[i],A=[f[0],f[1],s*o.pz];let g=Array.isArray(o.genou[0])?o.genou[i]:o.genou;g=[g[0],g[1],g[2]*s];
  const[kn,an]=ik(h,A,L.cuisse,L.tibia,g),e=V.a(V.a(epC,V.m(dir(a2),-.045)),[0,0,s*.19]);let H;const z=v=>[v[0],v[1],v[2]*s];
  if(o.mainTor){const v=o.main(s);H=V.a(V.a(V.a(epC,V.m(nor(a2),v[0])),V.m(dir(a2),v[1])),[0,0,v[2]*s])}
  else if(o.mainEp)H=V.a(e,z(o.mainEp));else if(o.mainAbs)H=z(o.mainAbs);else H=V.a([hip[0],hip[1],0],z(o.mainHip));
  const[co,ma]=ik(e,H,L.bras,L.avant,z(o.coude));let pt=o.pointe||(o.plat&&!i?[-.15,-.05,0]:[.17,-.045,s*.03]);
  J.c.push({s,h,kn,an,pt:V.a(an,pt),e,co,ma,g,fc:V.m(z(o.coude),-1)})});
 if(ex.barre){const m=V.mix(J.c[0].ma,J.c[1].ma,.5);J.barre=[m[0],m[1],0]}return J}
/* Repère d'un segment : y le long, x devant */
function base(A,B,front){const y=V.n(V.s(B,A));let x=V.s(front,V.m(y,V.d(front,y)));if(V.l(x)<1e-3)x=V.x(y,[0,0,1]);x=V.n(x);return{o:A,x,y,z:V.x(x,y)}}
const pt=(b,p)=>V.a(b.o,V.a(V.a(V.m(b.x,p[0]),V.m(b.y,p[1])),V.m(b.z,p[2])));
/* Muscles : [nom, segment, début, fin, rayon, aplatissement] ; z multiplié par le côté */
const MUS=[['quadriceps','cu',[.035,.06,.028],[.028,.39,.022],.048],['quadriceps','cu',[.035,.08,-.026],[.026,.40,-.02],.044],
['ischios','cu',[-.035,.06,.022],[-.026,.40,.022],.044],['ischios','cu',[-.035,.06,-.024],[-.026,.40,-.02],.042],
['mollets','ti',[-.028,.03,.018],[-.022,.24,.012],.038],['mollets','ti',[-.028,.03,-.018],[-.022,.23,-.012],.036],
['fessiers','ba',[-.065,.07,.075],[-.06,-.07,.085],.078],['psoas','cu',[.045,-.07,-.005],[.045,.14,-.01],.04],
['abdominaux','ba',[.082,.02,.033],[.092,.27,.036],.036],['obliques','ba',[.03,.04,.115],[.03,.24,.125],.045],
['pectoraux','ht',[.085,.165,.045],[.055,.195,.15],.062],['dorsaux','ht',[-.075,.02,.06],[-.06,.18,.12],.06],['trapèzes','ht',[-.05,.18,.03],[-.02,.255,.11],.045],
['épaules','br',[.012,-.03,0],[.008,.10,0],.056],['biceps','br',[.022,.08,0],[.016,.27,0],.034],['triceps','br',[-.022,.06,0],[-.016,.26,0],.036],
['avant-bras','av',[0,.02,.008],[0,.17,0],.036]];
function segs(J){const S=[],ht=base(J.ventre,J.epC,nor(J.a2)),ba=base(J.hip,J.ventre,nor(J.a1));S.ht=ht;S.ba=ba;
 S.te=base(J.cou,V.a(J.cou,dir(J.at)),nor(J.at));S.m=J.c.map(c=>({s:c.s,cu:base(c.h,c.kn,c.g),ti:base(c.kn,c.an,V.m(c.g,1)),br:base(c.e,c.co,c.fc),av:base(c.co,c.ma,c.fc)}));return S}
function muscles(J,S){const R=[];for(const m of S.m)for(const[n,g,a,b,r]of MUS){if(n=='psoas'&&m.s<0)continue;const B=g=='ht'||g=='ba'?S[g]:m[g],k=(g=='ht'||g=='ba')?m.s*Math.sign(B.z[2]||1):1;
 R.push({n,a:pt(B,[a[0],a[1],a[2]*k]),b:pt(B,[b[0],b[1],b[2]*k]),r,s:m.s,g,seg:B})}return R}
