{
const cv=$('vue');let ren;try{ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){$('attente').firstChild.textContent="Ce navigateur n'affiche pas la 3D";throw e}
let ratio=Math.min(devicePixelRatio||1,1.6);ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.15,16000);sc.fog=new T.FogExp2('#cfe0e4',.00016);
const sol=new T.DirectionalLight('#fff',3);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:320});sol.shadow.bias=-.0004;sol.shadow.normalBias=.05;sc.add(sol,sol.target);const amb=new T.HemisphereLight('#fff','#6b6a45',1.3);sc.add(amb);
const monde=new Monde(sc),moi=new Cycliste(sc,{maillot:'#f4f3ee',acc:'#d8321f',cadre:'#d8321f',casque:'#f4f3ee',peau:'#a8704c',chaus:'#f4f3ee',lat:1.55});
const autres=[['#1b8a97','#f2c94c','#12262b',1.25,.985,14],['#f2c94c','#12262b','#f4f3ee',2.35,1.01,-9],['#7a2f52','#f4f3ee','#7a2f52',1.7,1.0,34]].map(([m,a,c,lat,k,s0],i)=>{const o=new Cycliste(sc,{maillot:m,acc:a,cadre:c,casque:a,peau:['#6f4630','#d9a27c','#8a5a3c'][i],chaus:'#1c2023',lat,k});o.s0=s0;return o});
const E={graine:4127,style:'littoral',lum:'matin',pays:'reel',w:180,vit:1,vue:0,pause:matchMedia('(prefers-reduced-motion:reduce)').matches,s:0,v:7,kg:84};let c=null;
const CLE='velo-reel-1';let mem={};try{mem=JSON.parse(localStorage.getItem(CLE))||{}}catch(e){}
for(const k of['graine','style','lum','w','pays'])if(mem[k]!=null)E[k]=mem[k];for(const k of['dist','den','vir'])if(mem[k]!=null)$(k).value=mem[k];
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify({graine:E.graine,style:E.style,lum:E.lum,w:E.w,pays:E.pays,dist:$('dist').value,den:$('den').value,vir:$('vir').value,gpx:E.gpx||null}))}catch(e){}};
const fr=(n,d=0)=>n.toFixed(d).replace('.',',');
function lumiere(){const l=LUM[E.lum]||LUM.matin,d=V(...l.s).normalize();U.sol.value.copy(d);U.solC.value.set(l.c);U.haut.value.set(l.h);U.bas.value.set(l.b);U.nu.value=l.n;sol.color.set(l.c);sol.intensity=l.i;amb.color.set(l.h).lerp(new T.Color('#fff'),.45);amb.intensity=l.a;sc.fog.color.set(l.b).lerp(new T.Color(l.h),.18)}
function taille(){const w=cv.clientWidth,h=cv.clientHeight;ren.setPixelRatio(ratio);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?66:54;cam.updateProjectionMatrix();dessine()}
const COL=g=>g<.01?'#8fb9bd':g<.04?'#00798a':g<.07?'#e8a317':g<.1?'#e0661c':'#b81f14';
let fond=null;
function dessine(){if(!c)return;const p=$('profil'),k=2,w=p.clientWidth*k,h=p.clientHeight*k;p.width=w;p.height=h;let mn=1e9,mx=-1e9;for(const q of c.P){mn=Math.min(mn,q.y);mx=Math.max(mx,q.y)}const e=Math.max(mx-mn,25),n=c.P.length;fond=toile(w,h,g=>{for(let x=0;x<w;x+=3){const q=c.P[Math.min(n-1,x/w*n|0)],y=14+(q.y-mn)/e*(h-34);g.fillStyle=COL(q.g);g.fillRect(x,h-y,3,y)}});
  const m=$('carte'),W=m.clientWidth*k;m.width=m.height=W;let a=1e9,b=-1e9,u=1e9,v=-1e9;for(const q of c.P){a=Math.min(a,q.x);b=Math.max(b,q.x);u=Math.min(u,q.z);v=Math.max(v,q.z)}const f=(W-32)/Math.max(b-a,v-u,1);c.xy=q=>[W/2+(q.x-(a+b)/2)*f,W/2+(q.z-(u+v)/2)*f];
  c.plan=toile(W,W,g=>{g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#00798a';g.beginPath();c.P.forEach((q,i)=>{if(i%4==0)g.lineTo(...c.xy(q))});if(c.boucle)g.closePath();g.stroke()});marque()}
function marque(){if(!fond)return;const p=$('profil'),g=p.getContext('2d'),x=E.s/c.long*p.width;g.clearRect(0,0,p.width,p.height);g.drawImage(fond,0,0);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x,0,p.width-x,p.height);g.fillStyle='#12262b';g.fillRect(x-2,0,4,p.height);
  const m=$('carte'),h=m.getContext('2d'),q=c.xy(c.at(E.s));h.clearRect(0,0,m.width,m.width);h.drawImage(c.plan,0,0);h.fillStyle='#d8321f';h.strokeStyle='#fff';h.lineWidth=4;h.beginPath();h.arc(q[0],q[1],10,0,7);h.fill();h.stroke()}
const chiffres=()=>{const p=c.at(E.s);$('mv').textContent=fr(E.v*3.6);$('mp').textContent=fr(p.g*100,1);$('md').textContent=fr(E.s/1000,1)+' / '+fr(c.long/1000,1);$('ma').textContent=fr(p.y)};
const pauseR=()=>new Promise(r=>setTimeout(r,16));let travail=0;
async function construit(fab,msg){const moi_=++travail,at=$('attente'),b=at.querySelector('i');b.style.setProperty('--p','8%');at.hidden=false;await pauseR();await pauseR();let n;try{n=await fab(v=>{if(moi_==travail)b.style.setProperty('--p',8+27*v+'%')})}catch(e){if(moi_!=travail)return;titre('Construction du circuit');at.hidden=!!c;$('msg').textContent=e.message;return false}
  if(moi_!=travail){if(n.reel&&n.reel.photo)n.reel.photo.dispose();return}titre('Construction du circuit');if(c&&c.reel&&c.reel.photo)c.reel.photo.dispose();
  c=n;cam.far=c.reel?30000:16000;cam.near=c.reel?.3:.15;$('credit').hidden=!c.reel;$('credit').textContent=c.reel?'Relief Mapzen / AWS'+(c.reel.photo?' · Photo Sentinel-2 cloudless 2016, EOX':''):'';E.s=c.boucle?4:2;E.v=7;autres.forEach(o=>o.s=E.s+o.s0);await pauseR();monde.charge(c);b.style.setProperty('--p','35%');await pauseR();
  let r=1,t=0;while(r){const p=c.at(E.s);r=monde.maj(p.x,p.z,60);t=Math.max(t,r);b.style.setProperty('--p',35+60*(1-r/(t||1))+'%');await pauseR();if(moi_!=travail)return}
  premier=true;taille();image(0);chiffres();at.hidden=true;$('msg').textContent=msg?msg():'';$('bilan').textContent=`Circuit actuel : ${fr(c.long/1000,1)} km, ${fr(c.dp)} m de montée, pente maximale ${fr(Math.max(...c.P.map(p=>p.g))*100)} %.${c.geo?'':' Les pentes sont limitées à 15 %, donc la montée peut être plus faible que demandée.'}`;garde();return true}
const gene=()=>{E.gpx=null;return construit(()=>genere({graine:E.graine,style:E.style,km:+$('dist').value,den:+$('den').value,virages:+$('vir').value}))};
const titre=t=>$('attente').firstChild.textContent=t;
// GPX : trace, puis vrai paysage si demandé. Sans réseau, on garde le paysage inventé.
const fabGPX=t=>async p=>{let k=lisGPX(t);if(E.pays!='reel'||k.invente)return k;titre('Téléchargement du vrai relief');
  try{const r=await chargeReel(k,p);if(k.sansAlt)k=lisGPX(t,r.alti);k.reel=r;if(!r.photo)k.note+='Photo satellite indisponible : sol dessiné. '}catch(e){console.warn(e);k.note+='Vrai relief indisponible (réseau ?) : paysage inventé. '}return k};
const gpx=t=>construit(fabGPX(t),()=>(c.note||'')+`Parcours recréé : ${fr(c.long/1000,1)} km, ${fr(c.dp)} m de montée.`).then(k=>{if(k){E.gpx=t.length<2.5e6?t:null;garde();$('feuille').hidden=true}});
let premier=true;const oeil=V(0,0,0),vise=V(0,0,0),a1=V(0,0,0),a2=V(0,0,0);
function image(dt){U.t.value+=dt;
  const av=E.pause?0:dt*E.vit;if(av>0){const n=Math.ceil(av/.05),h=av/n;for(let i=0;i<n;i++){const p=c.at(E.s),f=E.w*.97/Math.max(E.v,1.5)-E.kg*9.81*(Math.sin(Math.atan(p.g))+.0045)-.21*E.v*E.v;E.v=clamp(E.v+f/E.kg*h,1.4,19);E.s+=E.v*h;if(E.s>=c.long)E.s-=c.long-(c.boucle?0:2)}}
  const v=E.pause?0:E.v,p=moi.place(c,E.s,v,av/Math.sqrt(E.vit)*1);
  for(const o of autres){let d=o.s-E.s;if(d>c.long/2)d-=c.long;if(d<-c.long/2)d+=c.long;const vo=v*o.k*(d>40?.93:d<-22?1.08:1);o.s=(o.s+vo*av+c.long)%c.long;o.g.visible=Math.abs(d)<400&&!(E.vue==2&&d<0&&d>-4);o.place(c,o.s,vo,av/Math.sqrt(E.vit))}
  const lx=p.x-p.tz*1.55,lz=p.z+p.tx*1.55;
  if(E.vue==0){const b=c.at(Math.max(0,E.s)),q=c.at(E.s+7);a1.set(lx-b.tx*4.7-b.tz*.75,p.y+2.15-p.g*4.7,lz-b.tz*4.7+b.tx*.75);a2.set(mix(lx,q.x-q.tz*1.4,.8),mix(p.y,q.y,.8)+1.12,mix(lz,q.z+q.tx*1.4,.8))}
  else if(E.vue==1){a1.set(lx-p.tz*-3.4+p.tx*1.9,p.y+1.25,lz+p.tx*-3.4+p.tz*1.9);a2.set(lx-p.tx*.1,p.y+.92,lz-p.tz*.1)}
  else if(E.vue==2){const q=c.at(E.s+14);a1.set(lx+p.tx*.36,p.y+1.62,lz+p.tz*.36);a2.set(q.x-q.tz*1.3,q.y+.9,q.z+q.tx*1.3)}
  else{const a=U.t.value*.05;a1.set(p.x+Math.cos(a)*34,p.y+17,p.z+Math.sin(a)*34);a2.set(p.x,p.y+1,p.z)}
  if(E.vue!=2)a1.y=Math.max(a1.y,ter.h(a1.x,a1.z)+.9);
  const k=premier||E.vue==2?1:1-Math.exp(-dt*(E.vue==0?9*E.vit:14*E.vit));oeil.lerp(a1,k);vise.lerp(a2,k);premier=false;cam.position.copy(oeil);cam.lookAt(vise);
  U.cam.value.copy(cam.position);sol.target.position.set(p.x+p.tx*24,p.y,p.z+p.tz*24);sol.position.copy(sol.target.position).addScaledVector(U.sol.value,150);
  monde.maj(p.x,p.z,5);ren.render(sc,cam)}
let der=0,cpt=0,lent=0,mes=0;function boucle(t){requestAnimationFrame(boucle);if(!c||!$('attente').hidden||document.hidden){der=t;return}const dt=Math.min((t-der)/1000,.1);der=t;if(!dt)return;image(dt);
  if(++cpt%8==0){chiffres();marque()}mes+=dt;lent++;if(lent==50){const m=mes/50;if(m>.027&&ratio>.75){ratio=Math.max(.7,ratio*.85);taille()}lent=0;mes=0}}
// commandes
const presse=(id,k,f)=>{const m=()=>$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==E[k]));$(id).onclick=e=>{const v=e.target.dataset.v;if(!v)return;E[k]=v;m();f(v)};m()};
const sorties=()=>{$('odist').textContent=$('dist').value+' km';$('oden').textContent=$('den').value+' m';$('ovir').textContent=$('vir').value+' / 10'};
presse('style','style',v=>{$('den').value={littoral:18,vallon:30,montagne:55}[v]*$('dist').value;$('vir').value={littoral:4,vallon:5,montagne:9}[v];sorties()});presse('lum','lum',()=>{lumiere();garde()});
presse('pays','pays',()=>{garde();if(E.gpx)gpx(E.gpx)});
$('exemple').onclick=async()=>{$('msg').textContent='Chargement…';try{const r=await fetch('exemples/stelvio.gpx');if(!r.ok)throw 0;gpx(await r.text())}catch(e){$('msg').textContent="L'exemple n'a pas pu être chargé."}};
for(const k of['dist','den','vir'])$(k).oninput=sorties;sorties();
const watts=d=>{E.w=clamp(E.w+d,60,600);$('wt').textContent=E.w;garde()};watts(0);$('wm').onclick=()=>watts(-20);$('wp').onclick=()=>watts(20);
const vp=()=>$('pause').textContent=E.pause?'Rouler':'Pause';vp();$('pause').onclick=()=>{E.pause=!E.pause;vp()};
const NV=['Vue arrière','Vue côté','Vue guidon','Vue drone'],nv=()=>$('cam').textContent=NV[E.vue];nv();$('cam').onclick=()=>{E.vue=(E.vue+1)%4;premier=true;nv()};
$('vit').onclick=()=>{E.vit={1:3,3:8,8:1}[E.vit];$('vit').textContent='×'+E.vit};
$('ouvre').onclick=()=>{$('feuille').hidden=false};$('ferme').onclick=()=>{$('feuille').hidden=true};
$('gen').onclick=()=>{E.graine=Math.random()*99999|0;$('feuille').hidden=true;gene()};
$('gpx').onchange=async e=>{const f=e.target.files[0];if(f)gpx(await f.text());e.target.value=''};
$('colle').oninput=e=>{const t=e.target.value;if(/<\/gpx>\s*$/.test(t)){e.target.value='';gpx(t)}};
$('copie').onclick=()=>{navigator.clipboard.writeText(versGPX(c)).then(()=>$('msg').textContent='Circuit copié.',()=>$('msg').textContent='La copie a été refusée par le navigateur.')};
const saute=e=>{const r=$('profil').getBoundingClientRect();E.s=clamp((e.clientX-r.left)/r.width,0,.999)*c.long;autres.forEach(o=>o.s=(E.s+o.s0+c.long)%c.long);premier=true;marque()};$('profil').onpointerdown=saute;
new ResizeObserver(taille).observe(cv);lumiere();
window.velo={E,image,cam,ren,get c(){return c},gpx,versGPX,genere,lisGPX,lumiere,refait:gene,monde};
(mem.gpx?construit(fabGPX(mem.gpx)).then(k=>{if(k)E.gpx=mem.gpx;else return gene()}):gene()).then(()=>{if(!window.ESSAI)requestAnimationFrame(boucle)});
}
