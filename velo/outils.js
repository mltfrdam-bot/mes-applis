// Petits outils : hasard, bruit, textures dessinées, fusion de formes
const T=THREE,$=i=>document.getElementById(i);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function h2(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)}
function fbm(x,y,o=4){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x,y);t+=a;a*=.5;const q=x*1.6-y*1.2;y=x*1.2+y*1.6+7.3;x=q+3.1}return s/t}
function ridge(x,y,o=5){let s=0,a=.5,t=0,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(vn(x,y)*2-1);n*=n;s+=a*n*w;t+=a;w=clamp(n*1.6,0,1);a*=.5;const q=x*1.6-y*1.2;y=x*1.2+y*1.6+5.7;x=q+1.9}return s/t}
function toile(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
// Texture découpée : la couleur moyenne remplit le vide, pour éviter les liserés noirs
function decoupe(w,h,f){
  const c=toile(w,h,f),d=c.getContext('2d').getImageData(0,0,w,h).data,o=new Uint8Array(d.length);let r=0,g=0,b=0,n=0;
  for(let i=0;i<d.length;i+=4)if(d[i+3]>128){r+=d[i];g+=d[i+1];b+=d[i+2];n++}
  r/=n;g/=n;b/=n;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,k=((h-1-y)*w+x)*4,p=d[i+3]>40;o[k]=p?d[i]:r;o[k+1]=p?d[i+1]:g;o[k+2]=p?d[i+2]:b;o[k+3]=d[i+3]}
  const t=new T.DataTexture(o,w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
// Bruit répétable pour les shaders
const bruit=(()=>{const N=256,o=new Uint8Array(N*N*4);
  const p=(x,y,f,s)=>{x*=f/N;y*=f/N;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const H=(a,b)=>h2((a%f)+s*91,(b%f)+s*37);return mix(mix(H(i,j),H(i+1,j),u),mix(H(i,j+1),H(i+1,j+1),u),v)};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;for(let c=0;c<4;c++){let s=0,a=.5,f=c<2?4:16;for(let i=0;i<5&&f<=128;i++){s+=a*p(x,y,f,c+1+i*7);a*=.5;f*=2}o[k+c]=clamp(s/(1-a*2+.0001)*255*1.0,0,255)}}
  const t=new T.DataTexture(o,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t})();
// Fusionne des morceaux [géométrie, couleur] en une seule forme colorée
function fusion(l){let n=0;l=l.map(([g,c])=>{g=g.index?g.toNonIndexed():g;n+=g.attributes.position.count;return[g,c]});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;const q=new T.Color();
  for(const[g,c]of l){const m=g.attributes.position.count;P.set(g.attributes.position.array.subarray(0,m*3),k*3);N.set(g.attributes.normal.array.subarray(0,m*3),k*3);if(g.attributes.uv)U.set(g.attributes.uv.array.subarray(0,m*2),k*2);
    if(g.attributes.color)C.set(g.attributes.color.array.subarray(0,m*3),k*3);else{q.set(c);for(let i=0;i<m;i++)C.set([q.r,q.g,q.b],(k+i)*3)}k+=m}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(U,2));return g}
const V=(x,y,z)=>new T.Vector3(x,y,z);
function tige(a,b,r,r2=r,n=8){const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),n,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g}
const boite=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const boule=(r,x,y,z,sx=1,sy=1,sz=1,n=12)=>new T.SphereGeometry(r,n,Math.round(n*.7)).scale(sx,sy,sz).translate(x,y,z);
