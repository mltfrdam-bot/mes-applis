// Fabrique une route : par le générateur, ou à partir d'un GPX. Résultat : points tous les 5 m.
const PAS=5;
function genere(o){
  const r=rng(o.graine),n=720,tw=Math.PI*2,ph=[...Array(12)].map(()=>r()*tw),k=o.virages/10,pts=[];
  for(let i=0;i<n;i++){const a=i/n*tw;let R=1+.22*Math.cos(2*a+ph[0])+.13*Math.cos(3*a+ph[1])+k*(.07*Math.cos(5*a+ph[2])+.05*Math.cos(8*a+ph[3]));pts.push([Math.cos(a)*R,Math.sin(a)*R])}
  const len=p=>p.reduce((s,q,i)=>{const e=p[(i+1)%p.length];return s+Math.hypot(e[0]-q[0],e[1]-q[1])},0);
  const cible=o.km*1000;let e=cible/len(pts),L=[];
  for(let t=0;t<4;t++){ // ajoute les lacets en travers de la route, puis ajuste la longueur
    L=pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n];let x=b[0]-a[0],y=b[1]-a[1];const l=Math.hypot(x,y);x/=l;y/=l;
      const s=i/n,W=Math.max(3,Math.round(cible/330)),env=ss(.42,.62,vn(s*7+o.graine%97,3.3))*ss(0,.03,s)*ss(1,.97,s),A=env*k*62*Math.sin(s*tw*W);return[p[0]*e-y*A,p[1]*e+x*A]});
    e*=cible/len(L)}
  // altitude = fonction douce de la position : cohérente partout
  const s=(o.graine%1000)*3.7,rr=cible/tw,dir=ph[5],cx=Math.cos(dir),cz=Math.sin(dir),pente={littoral:.35,vallon:.5,montagne:1.5}[o.style],bosse={littoral:.7,vallon:1.1,montagne:.45}[o.style];
  let P=L.map(([x,z])=>{const u=(x*cx+z*cz)/rr;return{x,z,y:ss(-.9,1.5,u)*pente+(fbm(x/rr*1.7+s,z/rr*1.7-s,2))*bosse}});
  P=echant(P,true);lisse(P,'y',14,true);
  let d=0,mn=1e9;for(let i=1;i<P.length;i++)d+=Math.max(0,P[i].y-P[i-1].y);
  let f=o.den/Math.max(d,1e-6),mx=0;for(let i=1;i<P.length;i++)mx=Math.max(mx,Math.abs(P[i].y-P[i-1].y)/PAS);
  f=Math.min(f,.15/mx);for(const p of P){p.y*=f;mn=Math.min(mn,p.y)}
  for(const p of P)p.y+=9-mn;
  let q=0;P.forEach((p,i)=>{if(p.y<P[q].y)q=i});q=(q-50+P.length)%P.length;P=[...P.slice(q),...P.slice(0,q)]; // départ près du point bas
  return finit(P,true,o.style)}
function echant(p,b){const q=b?[...p,p[0]]:p,o=[];let reste=0;
  for(let i=0;i<q.length-1;i++){const a=q[i],c=q[i+1],l=Math.hypot(c.x-a.x,c.z-a.z);let t=reste;while(t<l){const u=t/l;o.push({x:mix(a.x,c.x,u),y:mix(a.y,c.y,u),z:mix(a.z,c.z,u)});t+=PAS}reste=t-l}
  return o}
function lisse(P,k,n,b){for(let t=0;t<2;t++){const v=P.map(p=>p[k]),m=v.length;for(let i=0;i<m;i++){let s=0,w=0;for(let j=-n;j<=n;j++){const q=b?(i+j+m)%m:i+j;if(q<0||q>=m)continue;const g=n+1-Math.abs(j);s+=v[q]*g;w+=g}P[i][k]=s/w}}}
// alti(lat, lon) : relief réel, utilisé quand le GPX ne contient pas les altitudes
function lisGPX(txt,alti){
  const x=new DOMParser().parseFromString(txt.trim(),'text/xml');let t=[...x.getElementsByTagNameNS('*','trkpt')];if(t.length<2)t=[...x.getElementsByTagNameNS('*','rtept')];
  let sans=0;const g=t.map(e=>{const a=e.getElementsByTagNameNS('*','ele')[0],y=a?parseFloat(a.textContent):NaN;if(!isFinite(y))sans++;return{la:parseFloat(e.getAttribute('lat')),lo:parseFloat(e.getAttribute('lon')),y}}).filter(p=>isFinite(p.la)&&isFinite(p.lo));
  if(g.length<2)throw Error("Je ne trouve pas de trace dans ce fichier. Vérifie que c'est bien un GPX.");
  const sansAlt=sans>g.length/2;if(sansAlt&&alti)for(const p of g)p.y=alti(p.la,p.lo);
  let der=30;for(const p of g)if(isFinite(p.y)){der=p.y;break}for(const p of g){if(isFinite(p.y))der=p.y;else p.y=der}
  const la0=g[0].la,lo0=g[0].lo,kx=111320*Math.cos(la0*Math.PI/180);
  let P=g.map(p=>({x:(p.lo-lo0)*kx,z:-(p.la-la0)*110574,y:p.y})),note=!sansAlt?'':alti?'Ce GPX ne contient pas les altitudes : je les prends sur le relief réel. ':'Ce GPX ne contient pas les altitudes : route à plat. ';
  P=P.filter((p,i)=>!i||Math.hypot(p.x-P[i-1].x,p.z-P[i-1].z)>.5);P=echant(P,false);
  if(P.length<20)throw Error('Cette trace est trop courte (moins de 100 m).');
  if(P.length>8000){P=P.slice(0,8000);note+='Trace longue : je garde les 40 premiers km. '}
  const a=P[0],b=P[P.length-1],bo=P.length>200&&Math.hypot(a.x-b.x,a.z-b.z)<60;
  if(bo){const m=Math.min(60,P.length>>2),dy=b.y-a.y;for(let i=0;i<m;i++)P[P.length-1-i].y-=dy*(1-i/m)}
  lisse(P,'x',2,bo);lisse(P,'z',2,bo);lisse(P,'y',sansAlt?30:9,bo);P=echant(P,bo);
  for(const n of[18,30])if(P.some((p,i)=>i&&Math.abs(p.y-P[i-1].y)>.25*PAS))lisse(P,'y',n,bo); // altitudes bruitées
  // passages au même endroit (aller-retour) : même hauteur
  const H=new Map(),cle=(x,z)=>Math.floor(x/14)+','+Math.floor(z/14),D=new Float32Array(P.length),F=new Uint8Array(P.length);
  P.forEach((p,i)=>{let best=196,q=-1;const X=Math.floor(p.x/14),Z=Math.floor(p.z/14);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const j of H.get((X+u)+','+(Z+v))||[]){if(i-j<16)continue;const d=(P[j].x-p.x)**2+(P[j].z-p.z)**2;if(d<best){best=d;q=j}}
    if(q>=0){D[i]=P[q].y+D[q]-p.y;F[i]=1}const c=cle(p.x,p.z);H.has(c)?H.get(c).push(i):H.set(c,[i])});
  for(let i=1;i<P.length;i++)if(!F[i])D[i]=D[i-1]*.95;for(let i=P.length-2;i>=0;i--)if(!F[i]&&Math.abs(D[i+1]*.95)>Math.abs(D[i]))D[i]=D[i+1]*.95;
  P.forEach((p,i)=>p.y+=D[i]);
  let mx=0;for(const p of P)mx=Math.max(mx,p.y);const mn=Math.min(...P.map(p=>p.y));if(mn<5)for(const p of P)p.y+=5-mn;
  const c=finit(P,bo,mx-mn>350?'montagne':mn<60?'littoral':'vallon');c.note=note;c.geo={la0,lo0,kx};c.leve=mn<5?5-mn:0;c.sansAlt=sansAlt;c.invente=/creator="Generateur de circuit"/.test(txt);return c}
function finit(P,boucle,style){const n=P.length;let dp=0;
  for(let i=0;i<n;i++){const a=P[boucle?(i+n-2)%n:Math.max(0,i-2)],b=P[boucle?(i+2)%n:Math.min(n-1,i+2)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,p=P[i];p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;p.g=(b.y-a.y)/l}
  lisse(P,'g',3,boucle);for(let i=1;i<n;i++)dp+=Math.max(0,P[i].y-P[i-1].y);
  const long=(boucle?n:n-1)*PAS;
  return{P,boucle,style,long,dp,at(s,o={}){s=boucle?((s%long)+long)%long:clamp(s,0,long-.01);const f=s/PAS,i=Math.floor(f),t=f-i,a=P[i],b=P[(i+1)%n];for(const k of['x','y','z','tx','tz','g'])o[k]=mix(a[k],b[k],t);return o}}}
function versGPX(c){const la=-21.1,lo=55.5,k=111320*Math.cos(la*Math.PI/180);return'<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Generateur de circuit" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Circuit</name><trkseg>\n'+c.P.filter((_,i)=>i%3==0).map(p=>`<trkpt lat="${(la-p.z/110574).toFixed(6)}" lon="${(lo+p.x/k).toFixed(6)}"><ele>${p.y.toFixed(1)}</ele></trkpt>`).join('\n')+'\n</trkseg></trk></gpx>'}
