// Vrai paysage autour d'une trace GPX : relief (AWS Terrain Tiles) et photo satellite (Sentinel-2, EOX).
// Mêmes sources que gpx-terrain (MIT, github.com/whidrubeld/gpx-terrain).
const URL_RELIEF=(z,x,y)=>`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
const URL_PHOTO=(z,x,y)=>`https://tiles.maps.eox.at/wmts?layer=s2cloudless_3857&style=default&tilematrixset=g&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fjpeg&TileMatrix=${z}&TileCol=${x}&TileRow=${y}`;
const Z_FIN=13,Z_LOIN=11,MARGE=9000,COULOIR=1500; // mètres autour de la trace
const RAD=Math.PI/180,mercX=lo=>(lo+180)/360,mercY=la=>.5-Math.log(Math.tan(Math.PI/4+la*RAD/2))/(2*Math.PI);

async function imageTuile(url){
  for(let essai=0;;essai++){const ab=new AbortController(),h=setTimeout(()=>ab.abort(),15000);
    try{const r=await fetch(url,{signal:ab.signal});if(!r.ok)throw Error(r.status);return await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'})}
    catch(e){if(essai)return null}finally{clearTimeout(h)}}}
// Quelques téléchargements à la fois
async function parLots(L,n,f){let i=0;await Promise.all([...Array(Math.min(n,L.length))].map(async()=>{while(i<L.length)await f(L[i++])}))}

// Télécharge tout ce qu'il faut autour du circuit c. avance(0..1). Rejette si le relief est indisponible.
async function chargeReel(c,avance){
  const{la0,lo0,kx}=c.geo,KZ=110574,la=z=>la0-z/KZ,lo=x=>lo0+x/kx;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of c.P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
  if(Math.max(Math.abs(la(z0)),Math.abs(la(z1)))>80)throw Error('hors carte');
  const t=(v,z)=>Math.floor(v*2**z),num=(z,x,y)=>x*2**z+y,A=[],vu=new Set();
  const M=MARGE+600;for(let X=t(mercX(lo(x0-M)),Z_LOIN);X<=t(mercX(lo(x1+M)),Z_LOIN);X++)for(let Y=t(mercY(la(z0-M)),Z_LOIN);Y<=t(mercY(la(z1+M)),Z_LOIN);Y++)A.push([Z_LOIN,X,Y]);
  c.P.forEach((p,i)=>{if(i%40&&i!=c.P.length-1)return;for(const a of[-COULOIR,0,COULOIR])for(const b of[-COULOIR,0,COULOIR]){const X=t(mercX(lo(p.x+a)),Z_FIN),Y=t(mercY(la(p.z+b)),Z_FIN),k=num(Z_FIN,X,Y);if(!vu.has(k)){vu.add(k);A.push([Z_FIN,X,Y])}}});
  // photo : une seule grande image qui couvre toute la zone
  const mx0=mercX(lo(x0-MARGE)),mx1=mercX(lo(x1+MARGE)),my0=mercY(la(z0-MARGE)),my1=mercY(la(z1+MARGE));
  let zp=13;while(Math.max(mx1-mx0,my1-my0)*256*2**zp>3072)zp--;
  const ech=256*2**zp,W=Math.round((mx1-mx0)*ech),H=Math.round((my1-my0)*ech),B=[];
  for(let X=t(mx0,zp);X<=t(mx1,zp);X++)for(let Y=t(my0,zp);Y<=t(my1,zp);Y++)B.push([X,Y]);
  let fait=0;const total=A.length+B.length,un=()=>avance&&avance(++fait/total);
  const D={[Z_LOIN]:new Map(),[Z_FIN]:new Map()},dc=toile(256,256,()=>{}),dg=dc.getContext('2d',{willReadFrequently:true});let manque=0;
  const lisRelief=parLots(A,8,async([z,X,Y])=>{const im=await imageTuile(URL_RELIEF(z,X,Y));un();if(!im){if(z==Z_LOIN)manque++;return}
    dg.drawImage(im,0,0);im.close();const d=dg.getImageData(0,0,256,256).data,o=new Float32Array(65536);for(let i=0;i<65536;i++)o[i]=d[i*4]*256+d[i*4+1]+d[i*4+2]/256-32768;D[z].set(num(z,X,Y),o)});
  const ph=document.createElement('canvas');ph.width=W;ph.height=H;const pg=ph.getContext('2d');let recus=0,rates=0;
  const lisPhoto=parLots(B,8,async([X,Y])=>{const im=rates>5&&!recus?null:await imageTuile(URL_PHOTO(zp,X,Y));un();if(!im){rates++;return}recus++;pg.drawImage(im,Math.round(X*256-mx0*ech),Math.round(Y*256-my0*ech));im.close()});
  await Promise.all([lisRelief,lisPhoto]);if(manque)throw Error('relief indisponible');

  // altitude : lissage quadratique sur 3 × 3 mesures ; niveau fin si présent, sinon niveau large
  const lit=z=>{const S=D[z],n=256*2**z;let ck=-1,ct=null;const px=(i,j)=>{const k=num(z,i>>8,j>>8);if(k!=ck){ck=k;ct=S.get(k)}return ct?ct[(j&255)*256+(i&255)]:NaN};
    return(mx,my)=>{const u=mx*n-.5,v=my*n-.5,i=Math.round(u),j=Math.round(v),a=u-i,b=v-j,ax=.5*(.5-a)**2,bx=.75-a*a,cx=.5*(.5+a)**2,ay=.5*(.5-b)**2,by=.75-b*b,cy=.5*(.5+b)**2;
      const L=J=>ax*px(i-1,J)+bx*px(i,J)+cx*px(i+1,J);return ay*L(j-1)+by*L(j)+cy*L(j+1)}};
  const fin=lit(Z_FIN),large=lit(Z_LOIN),alti=(a,o)=>{const x=mercX(o),y=mercY(a);let h=fin(x,y);if(h!==h)h=large(x,y);return h===h?h:0};
  let eau=0,nb=0;for(const o of D[Z_LOIN].values())for(let i=0;i<65536;i+=16){nb++;if(o[i]==0||o[i]<-8)eau++} // en mer : 0 exact, ou fonds marins

  const R={alti,h:(x,z)=>alti(la(z),lo(x)),lat:la0,mer:eau>nb*.02,tropical:Math.abs(la0)<24,photo:null,foret:null};
  if(recus>B.length*.8){
    const tex=new T.CanvasTexture(ph);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;R.photo=tex;
    // passage mètres → image : exact en x, quadratique en z (projection de Mercator)
    const s=1/Math.cos(la0*RAD)/360,dv=(my1-my0);R.pu=[(mercX(lo0)-mx0)/(mx1-mx0),1/kx/360/(mx1-mx0)];
    R.pv=[(mercY(la0)-my0)/dv,s/KZ/dv,-.5*s*Math.tan(la0*RAD)*RAD/KZ/KZ/dv];
    // forêts : zones vert sombre de la photo
    const w=Math.min(1024,W),h=Math.round(w*H/W),d=toile(w,h,g=>g.drawImage(ph,0,0,w,h)).getContext('2d').getImageData(0,0,w,h).data;
    R.foret=(x,z)=>{const u=clamp((R.pu[0]+R.pu[1]*x)*w|0,0,w-1),v=clamp((R.pv[0]+R.pv[1]*z+R.pv[2]*z*z)*h|0,0,h-1),k=(v*w+u)*4,r=d[k],g=d[k+1],b=d[k+2];return g>=r-2&&g>=b?ss(105,60,r*.3+g*.6+b*.1):0}}
  return R}

// Même interface que relief() : hauteur du sol, distance à la route (d), zone inventée ou non
function reliefReel(c){
  const P=c.P,n=P.length,CE=80,S=new Map(),V0=c.reel;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,mn=1e9;
  for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);mn=Math.min(mn,p.y)}
  for(let i=0;i<n-(c.boucle?0:1);i+=2){const a=P[i],b=P[c.boucle?(i+2>=n?0:i+2):Math.min(n-1,i+2)],s=[a.x,a.z,a.y,b.x-a.x,b.z-a.z,b.y-a.y];s.l=s[3]*s[3]+s[4]*s[4]||1;const k=Math.floor(a.x/CE)*65536+Math.floor(a.z/CE);S.has(k)?S.get(k).push(s):S.set(k,[s])}
  // Les altitudes du GPX et du relief diffèrent : on décale le sol près de la route, puis l'écart s'efface avec la distance.
  const base=c.leve>30?c.leve:0,q=[],pas=Math.max(1,Math.ceil(n/450));for(let i=0;i<n;i+=pas)q.push([P[i].x,P[i].z,P[i].y-V0.h(P[i].x,P[i].z)-base]);
  const med=q.map(e=>e[2]).sort((a,b)=>a-b)[q.length>>1];for(const e of q)e[2]=clamp(e[2],med-30,med+30); // tunnels et ponts : pas de montagne déformée
  const G=Math.max(80,Math.max(x1-x0,z1-z0)/220+2*MARGE/220),X0=x0-MARGE,Z0=z0-MARGE,nx=Math.ceil((x1-x0+2*MARGE)/G)+1,nz=Math.ceil((z1-z0+2*MARGE)/G)+1,C=new Float32Array(nx*nz),D=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+i*G,z=Z0+j*G;let s=0,w=0,d=1e12;for(const e of q){const a=e[0]-x,b=e[1]-z,r=a*a+b*b;if(r<d)d=r;const f=1/((r+400)*Math.sqrt(r+400));s+=e[2]*f;w+=f}d=Math.sqrt(d);C[j*nx+i]=s/w*ss(3500,300,d);D[j*nx+i]=d}
  const bi=(A,x,z)=>{let u=clamp((x-X0)/G,0,nx-1.001),v=clamp((z-Z0)/G,0,nz-1.001);const i=u|0,j=v|0,k=j*nx+i;u-=i;v-=j;return mix(mix(A[k],A[k+1],u),mix(A[k+nx],A[k+nx+1],u),v)};
  U.mer.value.set(0,0,-2500,V0.mer?1:0); // pas de lagon inventé : mer du large
  const R={d:0,ch:0,mer:V0.mer,mn,reel:V0,x0:X0,z0:Z0,G,nx,nz,cime:V0.tropical?2700:clamp(2200-(Math.abs(V0.lat)-46)*75,200,2400),
    h(x,z){const X=Math.floor(x/CE),Z=Math.floor(z/CE);let d=1e9,e=0,s=0,w=0,lim=1e9;
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=S.get((X+a)*65536+Z+b);if(L)for(const g of L){const px=x-g[0],pz=z-g[1],t=clamp((px*g[3]+pz*g[4])/g.l,0,1),ax=px-t*g[3],az=pz-t*g[4],r=ax*ax+az*az,y=g[2]+t*g[5],f=1/((r+1)*(r+1));s+=y*f;w+=f;if(r<d){d=r;e=y}if(r<900)lim=Math.min(lim,y-.22+Math.max(0,Math.sqrt(r)-8)*1.3)}}
      d=Math.sqrt(d);const g=V0.h(x,z);let h=g+base+bi(C,x,z)*(R.mer?ss(-1,8,g):1);
      if(R.mer)h-=4*ss(1.2,0,g)+60*ss(.2,0,g); // fond marin bien sous l'eau, sinon il scintille au loin
      const dd=d<78?d:Math.max(78,bi(D,x,z));h+=(fbm(x*.03,z*.03,3)-.5)*1.6*ss(12,40,dd);
      if(d<50)h=mix(mix(e-.22,s/w,ss(9,20,d)),h,ss(16,50,d));
      R.d=dd;return Math.min(h,lim)}}; // lim : dans les lacets, le talus ne recouvre jamais la route du dessous
  return R}
