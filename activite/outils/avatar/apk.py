import re,base64,json
H='/home/claude/hd/';O='/home/claude/mes-applis/activite/avatar/'
r=open('/home/claude/av/rig.js').read();st=open('/home/claude/av/styles.js').read()
r=re.sub(r"const EX=\[.*?\n(?=/\* s=\+1)","",r,flags=re.S);r=r[:r.index('/* s=+1 côté')]+r[r.index('/* Repère d'):r.index('/* Muscles :')]
v=re.search(r"function vue.*?\n.*?\n",st).group(0);p=st[st.index('/* 0→1→0'):]
c=open(H+'corps.js').read();meta=re.search(r'const CORPS=(\{.*?\});const CORPSZ',c,re.S).group(1);z=re.search(r'CORPSZ="([^"]+)"',c).group(1)
open(O+'corps.bin','wb').write(base64.b64decode(z))
a=open(H+'anat.js').read()
def s(x,y):
    global a
    assert x in a,x;a=a.replace(x,y)
s("const b=Uint8Array.from(atob(CORPSZ),c=>c.charCodeAt(0)),d=await new Response(new Blob([b]).stream()","const rep=await fetch(DOSSIER+'corps.bin');if(!rep.ok)throw new Error('fichier corps.bin absent');const d=await new Response((await rep.blob()).stream()")
s("R.outputEncoding=THREE.sRGBEncoding;","if('outputColorSpace' in R)R.outputColorSpace='srgb';else R.outputEncoding=THREE.sRGBEncoding;")
s("R.physicallyCorrectLights=false;","")
for q in("0xfffaf4,1.55","0xeef3ff,.35","0xffffff,.75"):s(q,q+"*LK")
a=re.sub(r"color:(0x[0-9a-f]{6})",r"color:hx(\1)",a)
s("k.shadow.mapSize.set(2048,2048)","k.shadow.mapSize.set(1536,1536)")
pg=open(H+'page.html').read()
i=pg.index("/* noms : [nom");j=pg.index("const N=CORPS.N;");lab=pg[i:j].replace("const L={","const LN={")
i2=pg.index("/* point d'accroche");j2=pg.index("const Z={cx:0");anc=pg[i2:j2].replace("N.indexOf","CORPS.N.indexOf").replace("of L[k]","of LN[k]").replace("console.log('caché',k,n,F.length);","")
et=pg[pg.index("const etiq=()=>"):pg.index("const des=()=>")];ne=re.search(r"const NEUTRE_=.*?\n",pg).group(0);to=pg[pg.index("const toucher=r=>"):pg.index("window.T=")]
out="""/* 🧍 Avatar anatomique (essai du 24/12/2026) : corps en 3D qui montre l'exercice et les muscles qui travaillent.
   Modèles : muscles et peau d'après Z-Anatomy (CC BY-SA 4.0), os d'après BodyParts3D, © DBCLS (CC BY 4.0) ; voir avatar/LICENCES.txt.
   Le corps (corps.bin) est fabriqué par activite/outils/avatar/ (exp.py, peau.py, pack.py). Il faut three.min.js avant. */
(function(){"use strict";let DOSSIER='avatar/';const LK=+THREE.REVISION>=155?Math.PI:1,hx=h=>new THREE.Color((h>>16&255)/255,(h>>8&255)/255,(h&255)/255);
const CORPS="""+meta+";\n"+r+v+p+a+"\n"+lab+ne+"""
const cle=s=>String(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,' ').trim();
const AUTRES={'curl biceps barre':'Biceps barre','fentes':'Fentes haltères','planche':'Gainage','squat goblet':'Goblet squat','rowing buste penche':'Rowing barre','rowing haltere':'Rowing un bras','releves de jambes':'Relevés de jambes suspendu','fentes bulgares':'Squat bulgare'};
const trouve=nom=>{const k=cle(nom);return EXA.find(e=>cle(e.nom)==k||cle(AUTRES[k])==cle(e.nom))||null};
/* un seul moteur 3D pour toute l'appli, rendu 60 s après la fermeture */
let M=null,rendre=null;
function lacher(){if(!M)return;const m=M;M=null;try{m.S.R.dispose();m.S.R.forceContextLoss()}catch(e){}}
async function moteur(W,H){clearTimeout(rendre);if(M&&M.W==W&&M.H==H)return M;lacher();const S=studio(W,H),B=await corps(),Ha=materiel();S.s.add(B.M,Ha.G);const m={S,B,Ha,W,H,anc:null};S.R.domElement.addEventListener('webglcontextlost',()=>{if(M==m)M=null});M=m;return m}
function reperes(B){"""+anc+"""return anc}
/* affiche l'avatar dans un élément. o.exo : nom de l'exercice, ou rien pour la planche des muscles */
async function monter(div,o){o=o||{};let E=o.exo?EXA.indexOf(trouve(o.exo)):-1;const dpr=Math.min(2.5,window.devicePixelRatio||1),W=Math.min(960,Math.max(480,Math.round(Math.min(560,div.clientWidth||360)*dpr))),H=E<0?Math.round(W*1.25):W;
 div.innerHTML='<div style="position:relative"><canvas width="'+W+'" height="'+H+'" style="width:100%;display:block;touch-action:pan-y;background:#fff;border-radius:10px" role="img" aria-label="Avatar"></canvas><p class="avAtt" style="position:absolute;left:0;right:0;top:42%;margin:0;text-align:center">Chargement de l\\'avatar…</p></div><p class="avLeg" style="text-align:center;min-height:26px;margin:4px 0 8px;font-size:17px"></p><div class="chips avBout" style="justify-content:center"></div>';
 const c=div.querySelector('canvas'),g=c.getContext('2d'),leg=div.querySelector('.avLeg'),bout=div.querySelector('.avBout'),att=div.querySelector('.avAtt'),t0=performance.now();await new Promise(r=>setTimeout(r,40));let m;try{m=await moteur(W,H)}catch(e){att.textContent='L\\'avatar ne peut pas s\\'afficher : '+e.message;return null}
 if(!c.isConnected)return null;att.remove();const prep=performance.now()-t0,{S,B,Ha}=m,N=CORPS.N;let mode='f',noms=true,sel=-1,yaw=E<0?90:EXA[E].yaw,pau=false,v=1,ph=0,last=0,sale=true,duree=[],leger=false;if(E<0&&!m.anc)m.anc=reperes(B);const anc=m.anc||{},Z={cx:0,cy:.865,ech:1.50},ray=new THREE.Raycaster();
"""+et.replace("L[mode]","LN[mode]").replace("205","W*.2135").replace("600 32px Barlow,system-ui,sans-serif","'+'600 '+Math.round(W/30)+'px system-ui,sans-serif").replace("*33","*(W/29)").replace("+16;","+W/60;")+"""
 const des=()=>{if(m!==M){if(!M)throw new Error('3D perdue');return}if(E<0){Ha.G.visible=false;B.mains('');S.so.position.x=.03;S.so.scale.set(.85,.95,1);B.uG.value=0;B.pose(NEUTRE_);S.vue({...vue(Z,yaw,W),ech:Z.ech,ra:H/W});S.go()}else scene6(S,B,Ha,EXA[E],phase(ph,EXA[E]),yaw,H/W);
  g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(S.R.domElement,0,0);if(E<0&&noms&&Math.abs(yaw-(mode=='f'?90:-90))<25)etiq()};
 """+to+"""
 const chip=(k,t,on)=>'<button type="button" class="chip" data-av="'+k+'" aria-pressed="'+!!on+'" style="min-height:48px;font-size:16px">'+t+'</button>';
 const maj=()=>{if(E<0)B.un(sel);else B.act(EXA[E].mus,EXA[E].coteMus);leg.textContent='';const b=document.createElement('b');b.style.color='#c4160c';if(E<0){if(sel>1){b.textContent=N[sel];leg.append(b)}else leg.textContent='Touche un muscle pour voir son nom.'}else{b.textContent=EXA[E].txt;leg.append(EXA[E].type=='Étirement'?'Étire : ':'Travaille : ',b)}
  bout.innerHTML=E<0?chip('f','Face',mode=='f')+chip('d','Dos',mode=='d')+chip('n','Noms',noms):chip('p',pau?'▶ Reprendre':'⏸ Pause',pau)+chip('l','🐢 Ralenti',v<1);sale=true};
 bout.addEventListener('click',e=>{const k=e.target.dataset.av;if(!k)return;if(k=='f'||k=='d'){mode=k;sel=-1;yaw=k=='f'?90:-90}else if(k=='n')noms=!noms;else if(k=='p')pau=!pau;else if(k=='l')v=v<1?1:.4;maj()});
 let gx=null,bo=0;c.onpointerdown=e=>{gx=e.clientX;bo=0;try{c.setPointerCapture(e.pointerId)}catch(x){}};c.onpointermove=e=>{if(gx===null)return;const d=e.clientX-gx;bo+=Math.abs(d);if(bo<6)return;yaw=((yaw-d*.6+540)%360)-180;gx=e.clientX;sale=true};c.onpointercancel=()=>gx=null;
 c.onpointerup=e=>{const t=gx!==null&&bo<6;gx=null;if(!t||E>=0)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;let k=-1;if(noms)for(const q of LN[mode])if(q.box&&x*W>=q.box[0]&&x*W<=q.box[2]&&y*H>=q.box[1]&&y*H<=q.box[3])k=N.indexOf(q[0]);
  if(k<0){S.cam.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(x*2-1,1-y*2),S.cam);const Q=toucher(ray.ray);if(Q>1)k=Q}sel=k==sel?-1:k;maj()};
 /* mesure de la fluidité ; trop lent : ombres portées coupées */
 const alleger=()=>{if(leger)return;leger=true;S.R.shadowMap.enabled=false;S.s.traverse(q=>{if(q.isMesh)q.material.needsUpdate=true});duree=[]};
 const boucle=t=>{if(!c.isConnected){clearTimeout(rendre);rendre=setTimeout(lacher,60000);return}requestAnimationFrame(boucle);const dt=last?t-last:16;last=t;if(document.hidden||m!==M)return;if(E>=0&&!pau){ph+=Math.min(100,dt)/1000*v;sale=true;if(dt<1000){duree.push(dt);if(duree.length>90)duree.shift();if(duree.length==90&&!leger&&duree.reduce((a,b)=>a+b)/90>50)alleger()}}if(sale){sale=false;try{des()}catch(e){leg.textContent='L\\'avatar s\\'est arrêté : '+e.message}}};
 maj();des();if(!Avatar.sansBoucle)requestAnimationFrame(boucle);
 return{rapport(){const s=duree.slice().sort((a,b)=>a-b),q=s.length?duree.reduce((a,b)=>a+b)/s.length:0;let gpu='?';try{const x=S.R.getContext(),d=x.getExtension('WEBGL_debug_renderer_info');gpu=x.getParameter(d?d.UNMASKED_RENDERER_WEBGL:x.RENDERER)}catch(e){}
   return'🧍 Avatar — '+(E<0?'planche des muscles':EXA[E].nom)+'\\nImages par seconde : '+(q?Math.round(1000/q):'pas mesuré')+(s.length?' (la plus lente : '+Math.round(s[s.length-1])+' ms)':'')+'\\nTemps de préparation : '+(prep/1000).toFixed(1).replace('.',',')+' s\\nTaille : '+W+' × '+H+(leger?'\\nVersion allégée (sans ombres portées)':'')+'\\nPuce graphique : '+gpu},voir:(t,y)=>{ph=t;if(y!=null)yaw=y;des()}}}
const Avatar={a:nom=>!!trouve(nom),liste:()=>EXA.map(e=>e.nom),monter,sansBoucle:false};if(typeof window!=='undefined')window.Avatar=Avatar;if(typeof module!=='undefined'&&module.exports)module.exports={Avatar,EXA,CORPS,poseA,mats}})();
"""
open(O+'avatar.js','w').write(out)
open(O+'LICENCES.txt','w').write("""Avatar anatomique — sources et licences

Muscles et peau : Z-Anatomy, « The libre 3D atlas of anatomy », licence CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).
  Fichiers MuscularSystem100.fbx et Regions of human body100.fbx, dépôt https://github.com/LluisV/Z-Anatomy (branche PC-Version).
Os : BodyParts3D, © The Database Center for Life Science, licence CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/),
  version allégée du dépôt https://github.com/ashemag/human-atlas.
Modifications : muscles allégés, épaissis, recolorés, attachés à un squelette animé ; peau reconstruite (tête, mains fermées, pieds).
Le corps modifié (corps.bin) est partagé sous la même licence CC BY-SA 4.0.
""")
