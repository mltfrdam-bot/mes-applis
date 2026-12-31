// Le monde autour de la route : relief, mer, ciel, végétation, maisons
const U={t:{value:0},cam:{value:new T.Vector3()},br:{value:bruit},sol:{value:V(0,1,0)},solC:{value:new T.Color()},haut:{value:new T.Color()},bas:{value:new T.Color()},nu:{value:.5},mer:{value:new T.Vector4(1,0,0,0)},photo:{value:bruit},pu:{value:new T.Vector2()},pv:{value:new T.Vector3()},reel:{value:new T.Vector2()}};
let ter=null; // relief courant
function relief(c){
  const P=c.P,n=P.length,CE=80,H=new Map();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,mn=1e9,sx=0,sz=0;
  for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);mn=Math.min(mn,p.y);sx+=p.x/n;sz+=p.z/n}
  const seg=[];for(let i=0;i<n-(c.boucle?0:1);i+=2){const a=P[i],b=P[c.boucle?(i+2>=n?0:i+2):Math.min(n-1,i+2)];const s=[a.x,a.z,a.y,b.x-a.x,b.z-a.z,b.y-a.y];s.l=s[3]*s[3]+s[4]*s[4]||1;seg.push(s);const k=Math.floor(a.x/CE)*65536+Math.floor(a.z/CE);H.has(k)?H.get(k).push(s):H.set(k,[s])}
  // côté mer = là où la route est la plus basse
  let mx=0,mz=0;for(const p of P){const w=Math.exp(-(p.y-mn)/12);mx+=(p.x-sx)*w;mz+=(p.z-sz)*w}let l=Math.hypot(mx,mz);if(l<1){mx=1;mz=0;l=1}mx/=l;mz/=l;
  let co=-1e9;for(const p of P)co=Math.max(co,p.x*mx+p.z*mz);co+=c.style=='littoral'?62:240;const mer=mn<130;
  U.mer.value.set(mx,mz,co,mer?1:0);
  const M=3400,ext=Math.max(x1-x0,z1-z0)+2*M,G=Math.max(64,ext/170),nx=Math.ceil((x1-x0+2*M)/G)+1,nz=Math.ceil((z1-z0+2*M)/G)+1,B=new Float32Array(nx*nz),D=new Float32Array(nx*nz),q=[],pas=Math.max(1,Math.ceil(n/450));
  for(let i=0;i<n;i+=pas)q.push(P[i].x,P[i].z,P[i].y);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0-M+i*G,z=z0-M+j*G;let s=0,w=0,d=1e12;for(let k=0;k<q.length;k+=3){const a=q[k]-x,b=q[k+1]-z,e=a*a+b*b;if(e<d)d=e;const f=1/((e+400)*Math.sqrt(e+400));s+=q[k+2]*f;w+=f}B[j*nx+i]=s/w;D[j*nx+i]=Math.sqrt(d)}
  const bi=(A,x,z)=>{let u=clamp((x-x0+M)/G,0,nx-1.001),v=clamp((z-z0+M)/G,0,nz-1.001);const i=u|0,j=v|0;u-=i;v-=j;const k=j*nx+i;return mix(mix(A[k],A[k+1],u),mix(A[k+nx],A[k+nx+1],u),v)};
  const mont={littoral:620,vallon:430,montagne:1050}[c.style],gr=(P[0].y*13|0)%50;
  const R={d:0,ch:0,mer,mn,x0:x0-M,z0:z0-M,G,nx,nz,
    h(x,z){const X=Math.floor(x/CE),Z=Math.floor(z/CE);let d=1e9,e=0,s=0,w=0;
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=H.get((X+a)*65536+Z+b);if(L)for(const g of L){const px=x-g[0],pz=z-g[1],t=clamp((px*g[3]+pz*g[4])/g.l,0,1),ax=px-t*g[3],az=pz-t*g[4],q=ax*ax+az*az,y=g[2]+t*g[5],f=1/((q+1)*(q+1));s+=y*f;w+=f;if(q<d){d=q;e=y}}}
      d=Math.sqrt(d);const b=bi(B,x,z),dc=bi(D,x,z);let h=b;if(d<78)h=mix(mix(e-.22,s/w,ss(10,30,d)),b,ss(40,78,d));
      const dd=d<78?d:Math.max(78,dc);R.d=dd;R.ch=0;
      const a=ss(12,90,dd);if(a>0)h+=(fbm(x*.011+gr,z*.011,4)-.47)*22*a;
      const c0=x*mx+z*mz-co;let inl=mer?ss(100,-1700,c0):1;
      if(dd>200)h+=ss(200,1700,dd)*inl*(ridge(x*.00062+gr,z*.00062)*mont*1.5+ridge(x*.0031,z*.0031,3)*90);
      if(mer){const k=c0+(fbm(x*.004,z*.004,3)-.5)*150;h=mix(h,Math.min(h,mix(3.2,-16,ss(0,140,k))),ss(-75,5,k)*ss(13,48,dd))}
      if(h>3&&dd>17)R.ch=ss(.55,.6,vn(x*.0065+gr,z*.0065+4));return h}};
  return R}
// ---------- sol
const matSol=(loin)=>{const m=new T.MeshStandardMaterial({roughness:.96,metalness:0});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uB:U.br,uCam:U.cam,uMer:U.mer,uPhoto:U.photo,uPu:U.pu,uPv:U.pv,uReel:U.reel});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aD;varying vec2 vD;varying vec3 vW,vNw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;vW=position;vNw=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uB,uPhoto;uniform vec3 uCam,uPv;uniform vec4 uMer;uniform vec2 uPu,uReel;varying vec2 vD;varying vec3 vW,vNw;')
  .replace('#include <color_fragment>',`${loin?'if(distance(vW.xz,uCam.xz)<900.)discard;':''}
   vec4 a=texture2D(uB,vW.xz*.0031),b=texture2D(uB,vW.xz*.021),c=texture2D(uB,vW.xz*.17);float pente=1.-normalize(vNw).y;
   vec3 herbe=mix(vec3(.105,.2,.032),vec3(.29,.31,.075),smoothstep(.35,.68,a.r*.6+b.g*.4))*(.62+.8*c.b);
   vec3 foret=mix(vec3(.028,.085,.022),vec3(.075,.15,.035),b.r)*(.45+1.1*c.b);
   herbe=mix(herbe,foret,smoothstep(35.,170.,vD.x)*smoothstep(.3,.5,a.g+.12));
   herbe=mix(herbe,vec3(.2,.29,.06)*(.7+.6*c.r),vD.y*.8);
   vec3 strates=mix(vec3(.12,.1,.085),vec3(.27,.21,.165),texture2D(uB,vec2(vW.y*.012,vW.x*.0012+vW.z*.0015)).r*.7+c.g*.4);
   float ro=smoothstep(.2,.42,pente+(b.b-.5)*.22);herbe=mix(herbe,strates*(.55+.8*c.b),ro);
   float bord=1.-smoothstep(4.6,7.2,vD.x+(c.r-.5)*4.);herbe=mix(herbe,vec3(.29,.225,.15)*(.6+.8*c.b),bord*.85);
   if(uMer.w>.5){vec3 sable=mix(vec3(.62,.52,.36),vec3(.75,.66,.5),c.r);sable*=mix(.5,1.,smoothstep(.1,1.3,vW.y));herbe=mix(herbe,sable,smoothstep(4.2,2.6,vW.y+(b.g-.5)*2.5)*(1.-ro*.8));}
   if(uReel.x>0.){float al=vW.y+(a.r-.5)*260.;vec3 alpage=mix(vec3(.17,.19,.07),strates*1.3,smoothstep(uReel.y+150.,uReel.y+750.,al));
    float haut=smoothstep(uReel.y-150.,uReel.y+150.,al);herbe=mix(herbe,alpage*(.6+.8*c.b),haut*(1.-ro)*(1.-bord*.85));
    float neige=smoothstep(uReel.y+700.,uReel.y+1000.,al)*(1.-smoothstep(.35,.6,pente));if(uReel.x<1.5)herbe=mix(herbe,vec3(.78,.82,.88),neige);
    if(uReel.x>1.5){vec2 q=vec2(uPu.x+uPu.y*vW.x,uPv.x+uPv.y*vW.z+uPv.z*vW.z*vW.z);vec3 ph=texture2D(uPhoto,vec2(q.x,1.-q.y)).rgb*1.35;ph*=.8+.4*c.b;
     herbe=mix(herbe,ph,smoothstep(9.,30.,vD.x)*mix(.45,.96,smoothstep(40.,420.,distance(vW,uCam))));}}
   diffuseColor.rgb=herbe;`)
  .replace('#include <normal_fragment_maps>',loin?'':`float ds=1.-smoothstep(20.,120.,distance(vW,uCam));if(ds>0.){vec2 e=vec2(.006,0.),q=vW.xz*.17;float n0=c.b;vec3 dn=vec3(n0-texture2D(uB,q+e.xy).b,0.,n0-texture2D(uB,q+e.yx).b);normal=normalize(normal+(viewMatrix*vec4(dn,0.)).xyz*2.2*ds);}`)};
  m.customProgramCacheKey=()=>'sol'+loin;return m};
const mSol=matSol(false),mLoin=matSol(true),CH=128;
function maille(R,ox,oz,n,pas,jupe){const w=n+3,H=new Float32Array(w*w),A=new Float32Array(w*w*2);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){const k=j*w+i;H[k]=R.h(ox+(i-1)*pas,oz+(j-1)*pas);A[k*2]=R.d;A[k*2+1]=R.ch}
  const P=new Float32Array(w*w*3),N=new Float32Array(w*w*3),D=new Float32Array(w*w*2);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){const a=clamp(i,1,n+1),b=clamp(j,1,n+1),k=(j*w+i)*3,q=b*w+a,bo=a!=i||b!=j;P[k]=ox+(a-1)*pas;P[k+1]=H[q]-(bo?jupe:0);P[k+2]=oz+(b-1)*pas;const nx=H[q-1]-H[q+1],nz=H[q-w]-H[q+w],l=Math.hypot(nx,2*pas,nz);N[k]=nx/l;N[k+1]=2*pas/l;N[k+2]=nz/l;D[(j*w+i)*2]=A[q*2];D[(j*w+i)*2+1]=A[q*2+1]}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('aD',new T.BufferAttribute(D,2));g.setIndex(indices(w));return g}
const IX={};function indices(w){if(!IX[w]){const I=[];for(let j=0;j<w-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}IX[w]=new T.BufferAttribute(new Uint32Array(I),1)}return IX[w]}
// ---------- ciel et mer
const GL_CIEL=`uniform vec3 uSol,uSolC,uHaut,uBas;uniform float uNu,uT;uniform sampler2D uB;
vec3 ciel(vec3 d){float h=max(d.y,0.);vec3 c=mix(uBas,uHaut,pow(smoothstep(0.,.62,h),.62));float s=max(dot(d,uSol),0.);c+=uSolC*(pow(s,7.)*.16+pow(s,60.)*.22);return c;}`;
const uCiel={uSol:U.sol,uSolC:U.solC,uHaut:U.haut,uBas:U.bas,uNu:U.nu,uT:U.t,uB:U.br};
const mCiel=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:uCiel,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
 fragmentShader:GL_CIEL+`varying vec3 d;void main(){vec3 r=normalize(d),c=ciel(r);c+=uSolC*smoothstep(.9994,.9998,dot(r,uSol))*7.;
 if(r.y>.015){vec2 p=r.xz/(r.y+.13)*.075+vec2(uT*.0006,0.);float n=texture2D(uB,p).r*.6+texture2D(uB,p*2.7+.3).g*.27+texture2D(uB,p*7.).b*.13;float m=smoothstep(.5,.68,n);float o=texture2D(uB,p+uSol.xz*.018).r*.65+texture2D(uB,p*2.7+.3).g*.3;vec3 bl=mix(uBas*.72+uHaut*.1,vec3(1.)*.9+uSolC*.3,smoothstep(.68,.4,o));c=mix(c,bl,m*uNu*smoothstep(.015,.16,r.y));}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const mMer=new T.ShaderMaterial({uniforms:{...uCiel,uMer:U.mer,uFog:{value:.00013}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:GL_CIEL+`uniform vec4 uMer;uniform float uFog;varying vec3 w;void main(){vec3 v=cameraPosition-w;float di=length(v);v/=di;
 vec2 p=w.xz;float f=1./(1.+di*.004);vec3 a=texture2D(uB,p*.013+uT*vec2(.006,.004)).rgb,b=texture2D(uB,p*.047-uT*vec2(.009,.005)).rgb,c=texture2D(uB,p*.0021+uT*.0006).rgb;
 vec2 g=(a.rg-.5)*.34+(b.gb-.5)*.3;vec3 n=normalize(vec3(g.x*f,1.,g.y*f));
 float k=dot(p,uMer.xy)-uMer.z+(c.r-.5)*170.;float large=smoothstep(330.,560.,k);
 vec3 fond=mix(vec3(.09,.43,.40),vec3(.02,.27,.33),smoothstep(60.,330.,k));fond*=.75+.5*c.g;fond=mix(fond,vec3(.006,.06,.135),large);fond*=.35+.65*clamp(uSol.y*2.2,0.,1.);
 float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 col=mix(fond,ciel(r),fr*.85);
 col+=uSolC*pow(max(dot(r,uSol),0.),420.)*3.;
 float recif=smoothstep(36.,0.,abs(k-345.-sin(uT*.35+c.b*20.)*12.))*smoothstep(.42,.62,b.b*.5+a.r*.6);
 float riv=smoothstep(26.,0.,abs(k-34.-sin(uT*.5+c.g*24.)*9.))*smoothstep(.44,.6,b.r*.6+a.g*.5);col=mix(col,vec3(.95)*(.35+.65*clamp(uSol.y*2.5,0.,1.)),max(recif*.9,riv*.6));
 col=mix(col,ciel(normalize(vec3(-v.x,.02,-v.z))),1.-exp(-uFog*uFog*di*di));gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const LUM={matin:{s:[.55,.42,.5],c:'#ffdfb0',i:3.5,h:'#3f86bd',b:'#c9dfe6',a:2.1,n:.75},jour:{s:[.42,.85,.35],c:'#fff3dd',i:4,h:'#1f6fb8',b:'#bfdcE8',a:2.2,n:.85},soir:{s:[.72,.17,.42],c:'#ff9a4d',i:3.6,h:'#476a9e',b:'#f3b888',a:1.7,n:.9}};
// ---------- feuillages
const feuT=decoupe(256,256,(g,w)=>{const r=rng(5);for(let i=0;i<620;i++){const a=r()*6.28,d=Math.sqrt(r())*108,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,l=110+r()*145|0;g.fillStyle=`rgb(${l},${l},${l*.9|0})`;g.save();g.translate(x,y);g.rotate(r()*6.28);g.beginPath();g.ellipse(0,0,10+r()*7,4+r()*2.5,0,0,7);g.fill();g.restore()}});
const palT=decoupe(128,256,(g)=>{const r=rng(8);g.lineCap='round';for(let i=0;i<64;i++){const y=250-i*3.75,l=58*Math.sin(Math.min(1,(i+5)/20)*1.57)*(1-Math.pow(i/66,5)*.75);for(const s of[-1,1]){const c=120+r()*120|0;g.strokeStyle=`rgb(${c},${c},${c*.8|0})`;g.lineWidth=3.4;g.beginPath();g.moveTo(64,y);g.quadraticCurveTo(64+s*l*.5,y-16,64+s*l,y-18+r()*8);g.stroke()}}g.strokeStyle='#ddd59a';g.lineWidth=4;g.beginPath();g.moveTo(64,256);g.lineTo(64,10);g.stroke()});
const herT=decoupe(256,128,(g)=>{const r=rng(3);for(let i=0;i<80;i++){const x=16+r()*224,h=45+r()*78,b=(r()-.5)*50,c=120+r()*130|0;g.fillStyle=`rgb(${c},${c},${c*.75|0})`;g.beginPath();g.moveTo(x-3.5,128);g.quadraticCurveTo(x+b*.2,128-h*.6,x+b,128-h);g.quadraticCurveTo(x+b*.2+4,128-h*.5,x+3.5,128);g.fill()}});
const canT=decoupe(256,256,(g)=>{const r=rng(6);for(let i=0;i<15;i++){const x=14+i*16+r()*8;g.strokeStyle=`rgb(${150+r()*50|0},${140+r()*40|0},100)`;g.lineWidth=5;g.beginPath();g.moveTo(x,256);g.lineTo(x+r()*8-4,80);g.stroke()}for(let i=0;i<190;i++){const x=r()*256,y=60+r()*175,s=r()<.5?-1:1,l=28+r()*42,c=125+r()*125|0;g.strokeStyle=`rgb(${c},${c},${c*.6|0})`;g.lineWidth=2.5+r()*2.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*l*.35,y-l*1.15,x+s*l,y-l*.35);g.stroke()}});
function feuillage(map,vent,cast=true){const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.42,roughness:.85});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz;float vv=max(position.y,0.);vv=vv*vv*${vent.toFixed(4)};transformed.x+=(sin(uT*1.7+ip.x*.21+ip.z*.17+position.z)+.4*sin(uT*4.3+ip.x+position.x*2.))*vv;transformed.z+=cos(uT*1.3+ip.z*.3)*vv*.6;`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};m.customProgramCacheKey=()=>'f'+vent;return m}
function carte(w,h,p,rx,ry,c0,c1,rg){const g=new T.PlaneGeometry(w,h).toNonIndexed();g.rotateX(rx);g.rotateY(ry);g.translate(p.x,p.y,p.z);return g}
// boule de feuillage : cartes, normales vers l'extérieur, ombre au cœur
function houppier(n,R,H,y0,taille,graine){const r=rng(graine),L=[];for(let i=0;i<n;i++){const a=i*2.4+r()*.5,u=1-2*(i+.5)/n,q=Math.sqrt(1-u*u),k=.62+.38*r(),p=V(Math.cos(a)*q*R*k,y0+u*H*k,Math.sin(a)*q*R*k),g=carte(taille*(.8+r()*.5),taille*(.8+r()*.5),p,(r()-.5)*2.2,a+(r()-.5));
    const P=g.attributes.position,N=g.attributes.normal,C=new Float32Array(P.count*3);for(let j=0;j<P.count;j++){const v=V(P.getX(j)/R,(P.getY(j)-y0)/H,P.getZ(j)/R),l=v.length(),s=clamp(.38+l*.42+v.y*.24,.25,1.12);v.y+=.35;v.normalize();N.setXYZ(j,v.x,v.y,v.z);C.set([s,s,s],j*3)}g.setAttribute('color',new T.BufferAttribute(C,3));L.push([g])}return L}
const tronc=(h,r,c)=>{const L=[[tige(V(0,-1,0),V(.15*h*.2,h*.55,0),r,r*.7,6),c]];for(let i=0;i<4;i++){const a=i*1.6+.4;L.push([tige(V(.15*h*.2,h*.5,0),V(Math.cos(a)*h*.36,h*.86,Math.sin(a)*h*.36),r*.5,r*.18,4),c])}return fusion(L)};
function palmier(n,seg){const F=[],Tn=[],pt=t=>V(t*t*1.5,t*8.2,0);for(let i=0;i<seg;i++)Tn.push([tige(pt(i/seg).add(V(0,i?0:-1,0)),pt((i+1)/seg),.21-.09*i/seg,.2-.09*(i+1)/seg,6),i%2?'#8c7b66':'#7a6a57']);const o=pt(1);if(seg>3)for(let i=0;i<5;i++)Tn.push([boule(.15,o.x+Math.cos(i*1.26)*.22,o.y-.22,Math.sin(i*1.26)*.22,1,1.2,1,6),'#6f7a2c']);
  const r=rng(4);for(let i=0;i<n;i++){const a=i/n*6.283+r()*.3,up=.75-(i%3)*.5,L=3.3+r()*.5,S=5,P=[],N=[],C=[],Uv=[],ix=[];for(let k=0;k<=S;k++){const t=k/S,x=Math.sin(Math.min(1.5,t*1.25))*L*.88,y=up*t*2.1-t*t*2.7,w=.62*(1-.25*t);for(const s of[-1,0,1]){P.push(o.x+Math.cos(a)*x-Math.sin(a)*s*w,o.y+y-Math.abs(s)*.24,Math.sin(a)*x+Math.cos(a)*s*w);const v=V(Math.cos(a)*.45,1,Math.sin(a)*.45).normalize();N.push(v.x,v.y,v.z);const c=.62+.5*t;C.push(c,c,c);Uv.push(.5+s*.5,t)}if(k<S)for(const s of[0,1]){const q=k*3+s;ix.push(q,q+1,q+3,q+1,q+4,q+3)}}const g=new T.BufferGeometry();for(const[k,v,m]of[['position',P,3],['normal',N,3],['color',C,3],['uv',Uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,m));g.setIndex(ix);F.push([g])}
  return{f:fusion(F),t:fusion(Tn)}}
function touffe(w,h,n){const L=[];for(let i=0;i<n;i++){const g=carte(w,h,V(0,h/2-.05,0),0,i*Math.PI/n),P=g.attributes.position,N=g.attributes.normal,C=new Float32Array(P.count*3);for(let j=0;j<P.count;j++){N.setXYZ(j,0,1,0);const s=P.getY(j)>h/2?1.1:.42;C.set([s,s,s],j*3)}g.setAttribute('color',new T.BufferAttribute(C,3));L.push([g])}return fusion(L)}
function filao(n){const L=[],r=rng(9);for(let i=0;i<n;i++){const t=i/n,a=i*2.4,R=1.9*(1-t*.85),g=carte(2.6*(1-t*.6),2.3*(1-t*.4),V(Math.cos(a)*R*.55,1.8+t*8.5,Math.sin(a)*R*.55),(r()-.5)*.9,a),P=g.attributes.position,N=g.attributes.normal,C=new Float32Array(P.count*3);for(let j=0;j<P.count;j++){const v=V(P.getX(j),.9,P.getZ(j)).normalize(),s=clamp(.4+Math.hypot(P.getX(j),P.getZ(j))*.32,.3,1.05);N.setXYZ(j,v.x,v.y,v.z);C.set([s,s,s],j*3)}g.setAttribute('color',new T.BufferAttribute(C,3));L.push([g])}return fusion(L)}
const mTronc=new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),mF=feuillage(feuT,.0011),mP=feuillage(palT,.0016),mH=feuillage(herT,.16),mC=feuillage(canT,.011);
class Lot{constructor(sc,parts,max,ombre){this.m=parts.map(([g,m,teinte])=>{const i=new T.InstancedMesh(g,m,max);i.frustumCulled=false;i.castShadow=ombre;i.receiveShadow=true;i.instanceMatrix.setUsage(T.DynamicDrawUsage);if(teinte){i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max*3),3)}sc.add(i);return i});this.max=max;this.n=0}
  zero(){this.n=0}
  met(x,y,z,s,r,c,sy=s){if(this.n>=this.max)return;const k=this.n++,co=Math.cos(r),si=Math.sin(r);for(const m of this.m){const a=m.instanceMatrix.array,o=k*16;a[o]=co*s;a[o+1]=0;a[o+2]=-si*s;a[o+3]=0;a[o+4]=0;a[o+5]=sy;a[o+6]=0;a[o+7]=0;a[o+8]=si*s;a[o+9]=0;a[o+10]=co*s;a[o+11]=0;a[o+12]=x;a[o+13]=y;a[o+14]=z;a[o+15]=1;if(m.instanceColor)m.instanceColor.array.set(c,k*3)}}
  fin(){for(const m of this.m){m.count=this.n;m.visible=this.n>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}
// ---------- route
const routT=(()=>{const t=new T.CanvasTexture(toile(512,512,(g,w,h)=>{const r=rng(2);g.clearRect(0,0,w,h);
  const X=m=>(m+5.5)/11*w;for(let i=0;i<30000;i++){const s=r()<.5?-1:1,m=s*(3.35+Math.pow(r(),1.5)*1.95),c=105+r()*80|0;g.fillStyle=`rgb(${c},${c*.86|0},${c*.68|0})`;g.beginPath();g.arc(X(m),r()*h,1.2+r()*2.2,0,7);g.fill()}
  g.fillStyle='#53555a';g.fillRect(X(-3.45),0,X(3.45)-X(-3.45),h);for(let i=0;i<26000;i++){const c=58+r()*62|0;g.fillStyle=`rgba(${c},${c},${c+3},.55)`;g.fillRect(X(-3.45)+r()*(X(3.45)-X(-3.45)),r()*h,1.6,1.6)}
  for(const m of[-1.75,1.75]){const q=g.createLinearGradient(X(m-1.1),0,X(m+1.1),0);q.addColorStop(0,'rgba(30,30,34,0)');q.addColorStop(.5,'rgba(30,30,34,.22)');q.addColorStop(1,'rgba(30,30,34,0)');g.fillStyle=q;g.fillRect(X(m-1.1),0,X(m+1.1)-X(m-1.1),h)}
  g.fillStyle='#e9e8e0';g.fillRect(X(-3.18),0,6,h);g.fillRect(X(3.08),0,6,h);g.fillRect(X(-.07),0,7,h*.38);
  for(let i=0;i<900;i++){g.fillStyle='rgba(85,86,90,.5)';g.fillRect([X(-3.18),X(3.08),X(-.07)][i%3]+r()*7,r()*h,2,2)}}));t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
const mRoute=new T.MeshStandardMaterial({map:routT,roughness:.88,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
function routeMesh(c){const n=c.P.length,m=c.boucle?n+1:n,o=[-5.5,-3.5,0,3.5,5.5],yy=[-.42,0,.05,0,-.42],P=[],N=[],Uv=[],I=[];for(let i=0;i<m;i++){const p=c.P[i%n];o.forEach((d,k)=>{P.push(p.x-p.tz*d,p.y+yy[k]+.02,p.z+p.tx*d);const l=Math.hypot(1,p.g);N.push(-p.tx*p.g/l,1/l,-p.tz*p.g/l);Uv.push((d+5.5)/11,i*PAS/10)});if(i<m-1)for(let k=0;k<4;k++){const a=i*5+k;I.push(a,a+1,a+5,a+1,a+6,a+5)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));g.setIndex(I);const r=new T.Mesh(g,mRoute);r.receiveShadow=true;r.frustumCulled=false;return r}
// ---------- maisons créoles, glissières, bornes
function caseCreole(mur,toit,vol){const L=[[boite(8,6,6,0,-1.4,0),'#8d8578'],[boite(7.6,3,5.4,0,3.1,-.1),mur],[boite(8.4,.14,1.9,0,1.66,3.6),'#b9a98d']];
  const P=[],a=4.5,b=3.6,y=4.5,h=6.5,r=2,q=(...v)=>P.push(...v);const A=[-a,y,b],B=[a,y,b],C=[a,y,-b],D=[-a,y,-b],E=[-r,h,0],F=[r,h,0];for(const[u,v,w]of[[A,B,F],[A,F,E],[B,C,F],[C,D,E],[C,E,F],[D,A,E]])q(...u,...v,...w);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();L.push([g,toit],[boite(8.8,.1,2.1,0,4.28,4.2).applyMatrix4(new T.Matrix4()),toit]);
  for(const x of[-4,-1.35,1.35,4])L.push([boite(.14,2.7,.14,x,3,4.9),'#fff']);L.push([boite(8.3,.09,.07,0,2.6,4.9),'#fff']);for(let i=0;i<34;i++){const x=-4.1+i*.248;L.push([new T.ConeGeometry(.13,.3,4).rotateX(Math.PI).translate(x,4.1,5.2),'#fff']);if(Math.abs(x)>1.3)L.push([boite(.04,.85,.04,x,2.15,4.9),'#fff'])}
  L.push([boite(1.1,2.2,.1,0,2.75,2.62),vol]);for(const x of[-2.5,2.5]){L.push([boite(1.05,1.35,.08,x,3.05,2.62),'#26343a'],[boite(.5,1.45,.12,x-.8,3.05,2.66),vol],[boite(.5,1.45,.12,x+.8,3.05,2.66),vol])}
  for(const s of[-1,1])L.push([boite(.1,1.3,1.1,s*3.83,3.05,0),'#26343a'],[boite(.14,1.4,.5,s*3.85,3.05,.8),vol],[boite(.14,1.4,.5,s*3.85,3.05,-.8),vol]);
  L.push([boite(1.6,.5,1.6,0,1.2,5.2),'#a39a8a'],[boite(1.6,.5,.9,0,.8,5.9),'#a39a8a']);return fusion(L)}
const COUL=[['#f2c94c','#b5402f','#fff'],['#7cc4c4','#9aa3a5','#fff'],['#f3efe4','#b5402f','#1c7f8c'],['#e88f74','#a7adad','#fff8ea']];
function panneau(l,w,h,txt,fond,encre){const t=new T.CanvasTexture(toile(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=fond;g.fillRect(0,0,W,H);g.fillStyle=encre;g.textAlign='center';g.textBaseline='middle';g.font=`700 ${H*l}px "Barlow Semi Condensed",Arial,sans-serif`;g.fillText(txt,W/2,H*.54)}));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.6}))}
class Monde{
  constructor(sc){this.sc=sc;const s=new T.Mesh(new T.SphereGeometry(10,32,20),mCiel);s.frustumCulled=false;s.renderOrder=-1;sc.add(s);
    this.mer=new T.Mesh(new T.CircleGeometry(14000,48).rotateX(-Math.PI/2),mMer);sc.add(this.mer);this.blocs=new Map();this.pl=new Map();this.tuiles=new Map();this.fixe=null;
    const p=palmier(13,6),pl=palmier(7,2);
    this.lots={arbre:new Lot(sc,[[fusion(houppier(46,3.6,2.5,6,2.9,11)),mF,1],[tronc(6.4,.3,'#5d4c3c'),mTronc]],420,true),arbreL:new Lot(sc,[[fusion(houppier(11,2.9,2,5.7,5,12)),mF,1]],5200,false),
      palme:new Lot(sc,[[p.f,mP,1],[p.t,mTronc]],260,true),palmeL:new Lot(sc,[[pl.f,mP,1],[pl.t,mTronc]],900,false),filao:new Lot(sc,[[filao(30),mF,1],[fusion([[tige(V(0,-1,0),V(0,9,0),.2,.05,5),'#4e4238']]),mTronc]],300,true),
      buis:new Lot(sc,[[fusion(houppier(14,1,.75,.5,1.25,21)),mF,1]],1600,true),herbe:new Lot(sc,[[touffe(1.25,.52,2),mH,1]],11000,false),canne:new Lot(sc,[[touffe(3,3.1,2),mC,1]],8000,false)};
    this.maisons=COUL.map(c=>new Lot(sc,[[caseCreole(...c),new T.MeshStandardMaterial({vertexColors:true,roughness:.8})]],90,true));
    this.rail=new Lot(sc,[[fusion([[boite(.05,.3,5.06,0,.62,0),'#c9ced0'],[boite(.09,.08,5.06,-.01,.62,0),'#aeb4b7'],[boite(.12,1.2,.12,.09,.2,0),'#8d9497']]),new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.35})]],3000,true)}
  charge(c){const sc=this.sc;for(const b of this.blocs.values()){sc.remove(b.m);b.m.geometry.dispose()}this.blocs.clear();this.pl.clear();this.tuiles.clear();
    if(this.fixe){sc.remove(this.fixe);this.fixe.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map&&o.material!==mRoute){o.material.map.dispose();o.material.dispose()}})}
    this.c=c;this.dx=1e9;const R=this.R=ter=c.reel?reliefReel(c):relief(c),F=this.fixe=new T.Group();sc.add(F);this.mer.visible=R.mer;F.add(routeMesh(c));
    U.reel.value.set(c.reel?c.reel.photo?2:1:0,R.cime||0);if(c.reel&&c.reel.photo){U.photo.value=c.reel.photo;U.pu.value.set(...c.reel.pu);U.pv.value.set(...c.reel.pv)}else U.photo.value=bruit;
    sc.fog.density=c.reel?.000075:.00016;mMer.uniforms.uFog.value=c.reel?.000075:.00013;
    const W=Math.max(R.nx,R.nz)-1,l=new T.Mesh(maille(R,R.x0,R.z0,W,R.G,0),mLoin);l.frustumCulled=false;F.add(l);
    // villages, glissières
    this.exclu=[];for(const m of this.maisons)m.zero();this.rail.zero();const P=c.P,n=P.length;let hi=0;
    for(let i=6;i<n-6;i++){const p=P[i];for(const s of[-1,1]){const nx=-p.tz*s,nz=p.tx*s;
        if(!c.reel&&i%5==(s>0?0:2)&&(vn(i*.012+3,c.long*.01)>.6||i<60&&i>8)&&Math.abs(p.g)<.07){const d=13.5+h2(i,s)*4,x=p.x+nx*d,z=p.z+nz*d,y=R.h(x,z);if(R.d>12&&y>3&&Math.abs(y-p.y)<2.2){const xr=Math.atan2(-nx,-nz);this.maisons[hi++*7%4].met(x,y-.85,z,1,xr);this.exclu.push([x,z])}}
        else if(p.y-R.h(p.x+nx*17,p.z+nz*17)>3.2&&R.d>9){const x=p.x+nx*4.6,z=p.z+nz*4.6;R.h(x,z);if(R.d>4)this.rail.met(x,p.y,z,1,Math.atan2(p.tx,p.tz)+(s>0?Math.PI:0),null)}}}
    for(const m of this.maisons)m.fin();this.rail.fin();
    const pose=(o,p,d,h,dos)=>{o.position.set(p.x-p.tz*d,p.y+h,p.z+p.tx*d);o.rotation.y=Math.atan2(-p.tx,-p.tz)+(dos||0);F.add(o)};
    for(let k=1;k*1000<c.long-100;k++){const p=c.at(k*1000),g=new T.Group(),b=new T.Mesh(boite(.62,1,.3,0,.5,0),new T.MeshStandardMaterial({color:'#f4f1e6',roughness:.8})),t=new T.Mesh(new T.CylinderGeometry(.31,.31,.3,20,1,false,-Math.PI/2,Math.PI).rotateX(-Math.PI/2).translate(0,1,0),new T.MeshStandardMaterial({color:'#e8b321',roughness:.7,side:2}));const a=panneau(.62,.56,.4,k+' km','#f4f1e6','#12262b');a.position.set(0,.68,.156);b.castShadow=t.castShadow=true;g.add(b,t,a);pose(g,p,4.7,-.25)}
    const dep=(s,txt)=>{const p=c.at(s),g=new T.Group(),m=new T.MeshStandardMaterial({color:'#d8321f',roughness:.55});for(const x of[-5.2,5.2]){const q=new T.Mesh(boite(.8,6,.8,x,2.6,0),m);q.castShadow=true;g.add(q)}const h=new T.Mesh(boite(11.2,1.5,.8,0,6,0),m);h.castShadow=true;g.add(h);for(const s of[1,-1]){const a=panneau(.72,9.6,1.15,txt,'#d8321f','#ffffff');a.position.set(0,6,s*.41);if(s<0)a.rotation.y=Math.PI;g.add(a)}pose(g,p,0,0)};
    dep(30,c.boucle?'DÉPART  ARRIVÉE':'DÉPART');if(!c.boucle)dep(c.long-20,'ARRIVÉE')}
  plante(X,Z){const k=X*65536+Z;let L=this.pl.get(k);if(L)return L;L=[];const r=rng(X*7919+Z*104729+17),R=this.R;
    for(let i=0;i<74;i++){const x=(X+r())*CH,z=(Z+r())*CH,q=r(),q2=r(),q3=r(),y=R.h(x,z),d=R.d;if(d<8.5||y<2.6||R.ch>.3&&d>17)continue;const e=R.h(x+3,z);if(Math.abs(e-y)>3.2)continue;if(this.exclu.some(m=>(m[0]-x)**2+(m[1]-z)**2<90))continue;
      const V=R.reel,f=V&&V.foret?V.foret(x,z):fbm(x*.007,z*.007,2);if(f<.44&&(d>30||V)&&q3<(V?.9:.75)||V&&y>R.cime-q2*250)continue;let t,c,s=.75+q2*.6;const cote=R.mer&&y<22&&(!V||V.tropical);
      if(V&&!V.tropical){const sapin=y>R.cime*.45+q2*500;t=q<.12&&d<60?'buis':sapin?'filao':'arbre';c=t=='filao'?[.05,.13+q3*.05,.05]:[.09+q3*.09,.2+q3*.1,.045];if(d<11&&t!='buis')continue;L.push([t,x,y-.1,z,s,r()*6.28,c]);continue}
      if(cote&&q<.5){t='palme';c=[.3+q3*.1,.42,.1]}else if(cote&&q<.68||y>500&&q<.5){t='filao';c=[.13,.24+q3*.05,.09]}else if(q<.75&&q>.68&&d<60){t='buis';c=q3<.35?[.75,.09,.28]:[.2,.36,.07];s=.8+q2*.8}
      else if(q>.87&&y<600&&d<200){t='arbre';c=[.95,.1+q3*.07,.02];s*=.95}else{t='arbre';const v=q3;c=[.11+v*.15,.25+v*.13,.045+v*.03]}
      if(d<11&&t!='buis'){continue}L.push([t,x,y-.1,z,s,r()*6.28,c])}
    this.pl.set(k,L);return L}
  tuile(X,Z){const k=X*65536+Z;let L=this.tuiles.get(k);if(L)return L;L={h:[],c:[]};const R=this.R,r=rng(X*31337+Z*7331),S=16;R.h((X+.5)*S,(Z+.5)*S);const d0=R.d;
    if(d0<34)for(let i=0;i<215;i++){const x=(X+r())*S,z=(Z+r())*S,a=r(),b=r(),y=R.h(x,z);if(R.d<4.7+b*1.3||R.d>30||y<3||R.ch>.6&&R.d>18)continue;const v=r();if(R.reel&&y>R.cime){if(v<.55)L.h.push(x,y,z,.5+b*.5,a*6.28,.22+v*.2,.22+v*.12,.08)}else L.h.push(x,y,z,.7+b*.9,a*6.28,.2+v*.17,.33+v*.1,.07)}
    for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=(X+(i+.5+r()*.4)/7)*S,z=(Z+(j+.5+r()*.4)/7)*S,y=R.h(x,z);if(R.ch<.5||y<3||R.d<18||this.exclu.some(m=>(m[0]-x)**2+(m[1]-z)**2<80))continue;const v=r();L.c.push(x,y,z,.85+v*.3,r()*6.28,.29+v*.1,.43+v*.06,.1)}
    this.tuiles.set(k,L);return L}
  maj(x,z,budget){const R=this.R,cx=Math.floor(x/CH),cz=Math.floor(z/CH),v=[];let reste=0;
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const X=cx+i,Z=cz+j,d=Math.hypot((X+.5)*CH-x,(Z+.5)*CH-z);if(d>1090)continue;const lod=d<290?0:1,b=this.blocs.get(X*65536+Z);if(!b||b.lod>lod||b.lod<lod&&d>380)v.push([d,X,Z,lod])}
    v.sort((a,b)=>a[0]-b[0]);const t0=performance.now();for(const[d,X,Z,lod]of v){if(performance.now()-t0>budget){reste++;continue}const k=X*65536+Z,o=this.blocs.get(k);if(o){this.sc.remove(o.m);o.m.geometry.dispose()}const m=new T.Mesh(maille(R,X*CH,Z*CH,lod?8:32,lod?16:4,lod?10:3),mSol);m.receiveShadow=true;this.sc.add(m);this.blocs.set(k,{m,lod,X,Z})}
    for(const[k,b]of this.blocs)if(Math.hypot((b.X+.5)*CH-x,(b.Z+.5)*CH-z)>1260){this.sc.remove(b.m);b.m.geometry.dispose();this.blocs.delete(k)}
    if((x-this.dx)**2+(z-this.dz)**2>100||this.dx>1e8){this.dx=x;this.dz=z;this.vegetation(x,z)}
    this.mer.position.set(x,0,z);return reste}
  vegetation(x,z){const l=this.lots;for(const k in l)l[k].zero();const cx=Math.floor(x/CH),cz=Math.floor(z/CH);
    for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const X=cx+i,Z=cz+j,d=Math.hypot((X+.5)*CH-x,(Z+.5)*CH-z);if(d>760)continue;for(const[t,a,y,b,s,r,c]of this.plante(X,Z)){const e=Math.hypot(a-x,b-z),f=ss(760,640,e);if(f<=0)continue;if(t=='buis'){if(e<220)l.buis.met(a,y,b,s*ss(220,170,e),r,c)}else if(t=='filao'){if(e<500)l.filao.met(a,y,b,s*ss(500,420,e),r,c)}else l[e<135?t:t+'L'].met(a,y,b,s*f,r,c)}}
    const S=16,tx=Math.floor(x/S),tz=Math.floor(z/S);for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){const d=Math.hypot(i,j)*S;if(d>128)continue;const t=this.tuile(tx+i,tz+j);if(d<66)for(let k=0;k<t.h.length;k+=8){const h=t.h,s=h[k+3]*ss(62,42,Math.hypot(h[k]-x,h[k+2]-z));if(s>.05)l.herbe.met(h[k],h[k+1],h[k+2],s,h[k+4],h.slice(k+5,k+8))}
      for(let k=0;k<t.c.length;k+=8){const h=t.c,s=h[k+3]*ss(125,95,Math.hypot(h[k]-x,h[k+2]-z));if(s>.05)l.canne.met(h[k],h[k+1],h[k+2],h[k+3],h[k+4],h.slice(k+5,k+8),s)}}
    if(this.tuiles.size>1500)this.tuiles.clear();if(this.pl.size>600)this.pl.clear();for(const k in l)l[k].fin()}}
