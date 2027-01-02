import { Partie, trajectoire, FILET, NIVEAUX } from '../src/partie.js';
import { Geste } from '../src/geste.js';
import assert from 'node:assert';
let seed=1; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// trajectoires : passent le filet, rebondissent où prévu, hauteur de frappe jouable
let hs=[];
for(const k in NIVEAUX)for(let i=0;i<300;i++){const p=new Partie({niveau:k,rnd});p.tick(0);p.tick(1.6);assert.equal(p.phase,'versJoueur');
 const b=p.balle,bp=b.pos(b.t0+b.T);assert(bp.y<0.1);assert(b.pos(b.t0+b.tn).y>FILET);hs.push(p.contact.y)}
hs.sort((a,b)=>a-b);console.log('hauteur de frappe min/méd/max',hs[0].toFixed(2),hs[hs.length>>1].toFixed(2),hs.at(-1).toFixed(2));
// matchs simulés avec un joueur automatique, précision variable
for(const k in NIVEAUX)for(const prec of[.04,.09,.2]){let g=0,ech=0,dur=0,pts=0,ok=0,n=0;for(let m=0;m<60;m++){
 const p=new Partie({niveau:k,rnd,evt:(e)=>{if(e==='point')pts++}});let t=0,vu=null,fr;
 while(!p.fini&&t<7200){t+=1/60;p.tick(t);if(p.phase==='versJoueur'){if(vu!==p.balle){vu=p.balle;fr=p.tc+.1+(rnd()+rnd()+rnd()-1.5)*prec*1.6;p.pas=p.N.gain?p.besoin/p.N.gain:0}
  if(fr&&t>=fr){p.frappe({t:fr,cote:p.cote,vitesse:8+rnd()*6,montee:rnd()},t);fr=0}}}
 assert(p.fini);g+=p.fini==='gagne';ech=Math.max(ech,p.st.echangeMax);dur+=t;ok+=p.st.cd.ok+p.st.rv.ok;n+=p.st.cd.n+p.st.rv.n}
 console.log(k,'précision',prec,'victoires',Math.round(g/60*100)+'%','réussite',Math.round(ok/n*100)+'%','échange max',ech,'durée',Math.round(dur/60/60)+'min','pts/match',Math.round(pts/60))}
// gestes synthétiques
const corps=(x,y,cx=.5)=>{const p=Array.from({length:33},()=>({x:cx,y:.5,visibility:1}));p[0].y=.2;p[11]={x:cx+.05,y:.3};p[12]={x:cx-.05,y:.3};p[23]={x:cx+.04,y:.55};p[24]={x:cx-.04,y:.55};
 p[16]={x:cx-x*.25/1.333,y:.3-y*.25};p[15]={x:cx,y:.45};return p};
const joue=(pts,fps,main=1)=>{const g=new Geste({main}),out=[];const T=pts.at(-1)[0];for(let t=0;t<T;t+=1/fps){let i=pts.findIndex(p=>p[0]>t);const a=pts[i-1],b=pts[i],k=(t-a[0])/(b[0]-a[0]),s=k*k*(3-2*k);
 const r=g.ajoute(corps(a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s),1.333,t);if(r)out.push(r)}return out};
const cd=[[0,.1,-.5],[.5,.1,-.5],[1,1.3,-.5],[1.2,1.3,-.6],[1.45,-.8,.3],[1.7,-.9,.3],[2.3,.1,-.5],[3,.1,-.5]];
const rv=[[0,.1,-.5],[.5,.1,-.5],[1,-.9,-.5],[1.2,-.9,-.6],[1.45,1.2,.3],[1.7,1.2,.3],[2.3,.1,-.5],[3,.1,-.5]];
for(const f of[24,30,60])for(const[n,g]of[['cd',cd],['rv',rv]]){const r=joue(g,f);assert.equal(r.length,1,n+f+JSON.stringify(r));assert.equal(r[0].cote,n);assert(Math.abs(r[0].t-1.325)<.08);assert(r[0].montee>.35)}
console.log('gestes OK');
// préparation : la main traverse en bas vers l'arrière, puis la vraie frappe. Une seule frappe, la bonne.
const boucle=[[0,.1,-.5],[.5,1.1,-.5],[.7,0,-.7],[.95,1.2,-.9],[1.2,-.5,.1],[2,-.5,.1]];
for(const f of[15,21,30,60]){const r=joue(boucle,f);assert.equal(r.length,1,f+JSON.stringify(r));assert(r[0].t>1&&r[0].t<1.2,String(r[0].t))}
// coupé volontaire : part de haut, finit en bas
for(const f of[21,60]){const r=joue([[0,.1,-.5],[.5,1.1,.3],[.8,1.1,.3],[1.05,-.7,-.6],[2,-.7,-.6]],f);assert.equal(r.length,1);assert(r[0].montee<-.3)}
console.log('préparation ignorée OK');
