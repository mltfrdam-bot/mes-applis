/* Tests d'Atelier Panneaux, étapes 1 à 4. Lancer : node panneaux/tests/test.js [dossier des captures]
   Les parties sont indépendantes et tournent en même temps. */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const URL='file://'+path.resolve(__dirname,'../index.html'),CAP=process.argv[2]||'',PARTIE=process.argv[3];
const PARTIES=['passes','boite-auto','cadres','grilles','planche','structure','images','barres-plaque','barres-long','reprises-pousser','reprises-tirer','lames','hexagones','vagues','interface','ecrans','plaques','banque','lightbox','montages','retouche','table','projets','lot','pions','photophore','dxf','photo','paire','garder','hauteur','formes','banque-formes'];
let ok=0,ko=0;
const test=(n,c,d='')=>{c?ok++:(ko++,console.log('ÉCHEC',n,d));};
/* Relecteur de G-code indépendant de l'appli */
function lireNc(t){
  let x=0,y=0,S=0,m=5,g=0,F=0;const r={boucles:[],pire:0,z:false,sansF:false};let c=null;
  const l=t.trim().split('\n').map(s=>s.split(';')[0].trim()).filter(Boolean);
  for(const s of l){
    const G92=s.startsWith('G92');let bx=x,by=y,mv=false;
    for(const [,k,v] of s.matchAll(/([A-Z])(-?[\d.]+)/g)){const n=+v;
      if(k==='X'){bx=n;mv=true;}if(k==='Y'){by=n;mv=true;}if(k==='S')S=n;if(k==='M')m=n;if(k==='F')F=n;if(k==='Z')r.z=true;if(k==='G'&&(n===0||n===1))g=n;}
    if(!mv||G92)continue;
    if(g===0){r.pire=Math.max(r.pire,S);if(c)r.boucles.push(c);c=[[bx,by]];}
    else{if(!F)r.sansF=true;c.push([bx,by]);c.S=S;c.m=m;}
    x=bx;y=by;
  }
  if(c&&c.length>1)r.boucles.push(c);
  r.boucles=r.boucles.filter(b=>b.length>1);r.fin=l[l.length-1];r.retour=[x,y];r.lignes=l;return r;
}
const aire=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1];}return Math.abs(s/2);};
const segd=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],L=u*u+v*v,t=L?Math.max(0,Math.min(1,((p[0]-a[0])*u+(p[1]-a[1])*v)/L)):0;return Math.hypot(p[0]-a[0]-t*u,p[1]-a[1]-t*v);};
const boite=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
function ecartMini(ps){let m=1/0;const B=ps.map(boite);
  for(let i=0;i<ps.length;i++)for(let j=0;j<ps.length;j++){if(i===j)continue;
    const a=B[i],b=B[j];if(Math.max(a[0]-b[2],b[0]-a[2],a[1]-b[3],b[1]-a[3])>=m)continue;
    for(const p of ps[i])for(let k=0;k<ps[j].length;k++)m=Math.min(m,segd(p,ps[j][k],ps[j][(k+1)%ps[j].length]));}
  return m;}

if(!PARTIE){
  const {spawn}=require('child_process'),file=PARTIES.slice();let mauvais=0;
  const suivant=()=>new Promise(fin=>{const n=file.shift();if(!n)return fin();
    const c=spawn(process.execPath,[__filename,CAP,n],{stdio:'inherit'});c.on('close',k=>{if(k)mauvais++;suivant().then(fin);});});
  const places=Math.max(1,Math.min(PARTIES.length,require('os').cpus().length));
  Promise.all(Array.from({length:places},suivant)).then(()=>{console.log(mauvais?`${mauvais} partie(s) en échec`:'TOUT EST BON');process.exit(mauvais?1:0);});
}else (async()=>{
  const nav=await chromium.launch(),erreurs=[];
  const ouvrir=async o=>{const c=await nav.newContext({acceptDownloads:true,locale:'fr-FR',...o}),p=await c.newPage();
    p.on('pageerror',e=>erreurs.push(e.message));p.on('console',m=>m.type()==='error'&&erreurs.push(m.text()));
    p.on('request',q=>/^https?:/.test(q.url())&&erreurs.push('appel internet '+q.url()));await p.goto(URL);await p.waitForTimeout(200);return p;};
  const p=await ouvrir({viewport:{width:1280,height:800},hasTouch:true});

  // 1. Tous les motifs, plusieurs réglages
  const cas=[];
  for(const type of ['lames','hexagones','vagues'].filter(t=>t===PARTIE))for(const entiers of [true,false])for(const [rotation,dx,echelle] of [[0,0,100],[33,7,70]])
    for(const [origine,kerf] of [['coin',0.2],['centre',0.5],['coin',0]])cas.push({type,entiers,rotation,dx,echelle,origine,kerf,passes:kerf===0.5?2:1,miroir:rotation>0});
  for(const c of cas){
    const n=JSON.stringify(c);
    const r=await p.evaluate(c=>{const e=etatDepart();e.machine.bords=false;e.panneau.rayon=5;Object.assign(e.motif,{type:c.type,entiers:c.entiers,rotation:c.rotation,dx:c.dx,echelle:c.echelle,miroir:c.miroir});
      e.machine.origine=c.origine;e.decoupe.kerf=c.kerf;e.decoupe.passes=c.passes;
      const t=performance.now(),r=calculer(e),ms=performance.now()-t,nc=gcode(e,r),v=gcodeVide(e,r);
      return {nc,v,dxf:dxf(e,r),ms,relu:fichierPosition(e,r,0,'coupe').defauts,reluV:fichierPosition(e,r,0,'vide').defauts,trous:r.trous.map(t=>({n:t.nominal,type:t.type,c:t.coupe.length})),al:r.alertes};},c);
    const g=lireNc(r.nc),o=c.origine==='centre'?195:0,tr=r.trous;
    test('relecture '+n,!r.relu.length&&!r.reluV.length,r.relu+r.reluV);
    test('trous présents '+n,tr.length>8,tr.length);
    test('S0 à vide '+n,g.pire===0);test('M5 final '+n,g.fin==='M5');test('pas de Z '+n,!g.z&&!g.sansF);test('retour origine '+n,g.retour.join()==='0,0');
    test('G21 G90 M4 '+n,['G21','G90','M4 S0','G92 X0 Y0','G92.1'].every(x=>g.lignes.includes(x)));
    const bs=g.boucles.map(b=>{const tour=(b.length-1)/c.passes;const u=b.slice(0,tour).map(q=>[q[0]+o,q[1]+o]);u.S=b.S;u.m=b.m;u.ferme=b[b.length-1].join()===b[0].join()&&Number.isInteger(tour);return u;});
    test('boucles fermées, S900 '+n,bs.every(b=>b.ferme&&b.S===900&&b.m===4));
    test('une boucle par trou '+n,bs.length===tr.reduce((s,t)=>s+t.c,0)+1,bs.length+'/'+tr.length);
    const ext=bs.pop(),be=boite(ext),k=c.kerf/2;
    test('contour en dernier et agrandi '+n,Math.abs(be[0]+k)<.002&&Math.abs(be[2]-390-k)<.002&&Math.abs(be[1]+k)<.002&&Math.abs(be[3]-390-k)<.002,be);
    test('trous dans la zone '+n,bs.every(b=>{const q=boite(b);return q[0]>=0&&q[1]>=0&&q[2]<=390&&q[3]<=390;}));
    // Chaque trou est retrouvé une seule fois dans le G-code, réduit d'un demi-trait
    const cent=q=>{const b=boite(q);return [(b[0]+b[2])/2,(b[1]+b[3])/2];};const libres=bs.slice();let manque=0,mal=0;
    for(const t of tr){if(t.c!==1)continue;const ct=cent(t.n);let i=-1,d=1/0;libres.forEach((b,j)=>{const q=cent(b),z=Math.hypot(q[0]-ct[0],q[1]-ct[1]);if(z<d){d=z;i=j;}});
      if(d>1.5){manque++;continue;}const b=libres.splice(i,1)[0];
      const dist=b.map(q=>{let m=1/0;for(let j=0;j<t.n.length;j++)m=Math.min(m,segd(q,t.n[j],t.n[(j+1)%t.n.length]));return m;});
      if(aire(b)>aire(t.n)+1e-3||(k&&Math.min(...dist)<k-0.03))mal++;}
    test('aucun trou oublié '+n,manque===0,manque);test('kerf vers l’intérieur '+n,mal===0,mal);
    const mini=Math.min({lames:10,hexagones:8,vagues:10}[c.type]*c.echelle/100,6);
    if(c.rotation===0||c.type!=='lames'||c.entiers){const e=ecartMini(tr.map(t=>t.n));test('matière entre trous '+n,e>=mini-0.05,e);}
    const v=lireNc(r.v);test('contour à vide éteint '+n,v.pire===0&&!/M[34]/.test(r.v)&&!/S[1-9]/.test(r.v)&&v.fin==='M5');
    test('DXF '+n,(r.dxf.match(/^POLYLINE/gm)||[]).length===tr.filter(t=>t.type==='motif').length+1&&(r.dxf.match(/^CIRCLE/gm)||[]).length===4);
    test('rapide '+n,r.ms<1500,r.ms);
  }
  if(PARTIE.startsWith('reprises')){
  // Bandes en plusieurs positions : on remet les fichiers bout à bout, avec les seules cotes données à l'utilisateur
  const R=[];
  for(const type of ['lames','hexagones','vagues'])for(const sens of ['pousser','tirer'])for(const [origine,rotation,entiers,arrondi] of [['coin',0,true,'10'],['centre',30,true,'5'],['coin',0,false,'1']])R.push({type,sens,origine,rotation,entiers,arrondi});
  R.push({type:'lames',sens:'pousser',origine:'coin',rotation:0,entiers:true,arrondi:'10',longueur:900},{type:'lames',sens:'tirer',origine:'centre',rotation:12,entiers:false,arrondi:'10',longueur:2000});
  R.push({type:'hexagones',sens:'pousser',origine:'coin',rotation:0,entiers:true,arrondi:'10',contour:true},{type:'vagues',sens:'tirer',origine:'centre',rotation:0,entiers:true,arrondi:'5',contour:true});
  R.push({type:'hexagones',sens:'pousser',origine:'coin',rotation:0,entiers:true,arrondi:'10',viseur:true},{type:'hexagones',sens:'pousser',origine:'coin',rotation:0,entiers:true,arrondi:'10',serre:true});
  for(const c of R.filter(c=>PARTIE.endsWith(c.sens))){
    const n=JSON.stringify(c),r=await p.evaluate(c=>{
      const e=etatDepart();e.panneau.l=400;e.panneau.h=2440;Object.assign(e.motif,{type:c.type,rotation:c.rotation,entiers:c.entiers});Object.assign(e.reprises,{sens:c.sens,arrondi:c.arrondi});e.machine.origine=c.origine;
      if(c.longueur){e.lames.longueur=c.longueur;e.panneau.trous=false;}if(c.contour){e.panneau.l=390;e.panneau.h=1170;e.panneau.rayon=8;e.machine.bords=false;}if(c.viseur){e.machine.viseur='croix';e.machine.vx=12;e.machine.vy=-7;}if(c.serre)e.hexagones.matiere=5;
      const t=performance.now(),r=calculer(e),ms=performance.now()-t,P=r.positions;
      return {ms,H:e.panneau.h,hz:r.horsZone,al:r.alertes.map(a=>a.texte),mini:e.reprises.mini,trous:r.trous.map(t=>({n:t.nominal,c:t.coupe,g:!!t.grand})),contour:r.contourCoupe,
        pos:P.map((q,i)=>({f:fichierPosition(e,r,i,'coupe'),v:fichierPosition(e,r,i,'vide'),k:i&&P[i-1].croix.length?fichierPosition(e,r,i,'controle'):null,regle:coteRegle(e,q),gauche:coteGauche(q),nb:q.trous}))};},c);
    test('possible '+n,!r.hz,r.hz);const N=r.pos.length;
    test('nombre de positions '+n,c.contour?N<=4:N===7||(c.rotation&&N<=8)||(c.longueur&&N<=8),N);
    test('relecture '+n,r.pos.every(q=>!q.f.defauts.length&&!q.v.defauts.length&&(!q.k||!q.k.defauts.length)),r.pos.map(q=>q.f.defauts+q.v.defauts+(q.k?q.k.defauts:'')).join());
    const demi=c.origine==='centre'?195:0,v=c.viseur?[12,-7]:[0,0],trous=[],ouverts=[],croix=[];let dehors=0;
    r.pos.forEach((q,i)=>{
      const g=lireNc(q.f.texte),vers=z=>[z[0]+q.gauche,(c.sens==='pousser'?r.H-q.regle:q.regle)+z[1]];croix[i]=[];
      if(g.pire||g.fin!=='M5'||g.z)dehors++;
      for(const b of g.boucles){
        const w=boite(b),tol=c.contour?0.251:0.001;if(w[0]<-demi-tol||w[1]<-demi-tol||w[2]>390-demi+tol||w[3]>390-demi+tol)dehors++;
        const m=b.map(vers);m.pos=i;
        if(b.S===100){croix[i].push(m);if(b.length!==2)dehors++;}
        else if(b[0].join()===b[b.length-1].join()){m.pop();trous.push(m);}else ouverts.push(m);
      }
    });
    test('zone, S0, M5 '+n,dehors===0,dehors);
    // Chaque trou entier retrouvé une seule fois
    const cent=q=>{const b=boite(q);return [(b[0]+b[2])/2,(b[1]+b[3])/2];},libres=trous.slice(),pos=new Map();let manque=0;
    for(const t of r.trous)for(const k of t.g?[]:t.c){const a=cent(k),i=libres.findIndex(b=>{const z=cent(b);return Math.hypot(z[0]-a[0],z[1]-a[1])<0.01&&Math.abs(aire(b)-aire(k))<0.05;});if(i<0){manque++;continue;}pos.set(t,libres[i].pos);libres.splice(i,1);}
    test('chaque trou une seule fois '+n,manque===0&&libres.length===0,[manque,libres.length]);
    // Grands tracés et contour : les morceaux remis bout à bout recouvrent tout, sans rien ajouter
    const longs=[...r.trous.filter(t=>t.g).flatMap(t=>t.c),...(c.contour?[r.contour]:[])];
    test('tracés coupés seulement si besoin '+n,(ouverts.length>0)===(longs.length>0));
    if(longs.length){
      const segs=ouverts.flatMap(o=>o.slice(1).map((b,i)=>[o[i],b])),fer=longs.flatMap(o=>o.map((a,i)=>[a,o[(i+1)%o.length]]));let trou=0,plus=0;
      for(const [a,b] of fer){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(L/2);for(let i=0;i<=m;i++){const q=[a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m];if(!segs.some(s=>segd(q,s[0],s[1])<0.01))trou++;}}
      for(const s of segs)for(const q of s)if(!fer.some(z=>segd(q,z[0],z[1])<0.01))plus++;
      test('tracés longs complets '+n,!trou&&!plus,[trou,plus]);
      // Dépassement : à chaque jonction, deux positions couvrent bien 6 mm
      const tot=ouverts.reduce((s,o)=>s+o.slice(1).reduce((x,b,i)=>x+Math.hypot(b[0]-o[i][0],b[1]-o[i][1]),0),0),nom=fer.reduce((x,[a,b])=>x+Math.hypot(b[0]-a[0],b[1]-a[1]),0);
      test('dépassement présent '+n,tot-nom>=5.9*2,tot-nom);
    }
    // 2 mm d'erreur dans la pire direction entre deux positions
    const T=r.trous.map(t=>({n:t.n,p:t.g?-1:pos.get(t)})),B=T.map(t=>boite(t.n));let pire=1/0;
    for(let i=0;i<T.length;i++)for(let j=0;j<T.length;j++){if(i===j||(T[i].p===T[j].p&&T[i].p>=0))continue;const a=B[i],b=B[j];if(Math.max(a[0]-b[2],b[0]-a[2],a[1]-b[3],b[1]-a[3])>=Math.min(pire,12))continue;
      for(const q of T[i].n)for(let k=0;k<T[j].n.length;k++)pire=Math.min(pire,segd(q,T[j].n[k],T[j].n[(k+1)%T[j].n.length]));}
    const alerte=r.al.some(t=>/erreur de calage/.test(t));
    test('2 mm d’erreur : solide ou alerte '+n,(pire-2>=r.mini-0.02)!==alerte,[pire,alerte]);if(c.serre)test('alerte attendue '+n,alerte);
    // Croix : même point sur le bois dans le fichier de contrôle, et jamais dans un vide
    let faux=0,nbc=0;
    r.pos.forEach((q,i)=>{if(!q.k)return;const vers=z=>[z[0]+q.gauche,(c.sens==='pousser'?r.H-q.regle:q.regle)+z[1]],l=q.k.texte;
      const vus=c.viseur?[...l.matchAll(/G0 X(\S+) Y(\S+) S0\nG4 P5/g)].map(m=>vers([+m[1]+v[0],+m[2]+v[1]])):lireNc(l).boucles.map(cent).filter((_,j)=>j%2===0).map(vers);
      const graves=croix[i-1].map(cent).filter((z,j,a)=>a.findIndex(y=>Math.hypot(y[0]-z[0],y[1]-z[1])<0.02)===j);
      if(vus.length!==2||graves.length!==2)faux++;
      for(const z of vus){nbc++;if(!graves.some(y=>Math.hypot(y[0]-z[0],y[1]-z[1])<0.02))faux++;}
      for(const z of graves)for(const t of r.trous){const b=boite(t.n);if(z[0]<b[0]-5||z[0]>b[2]+5||z[1]<b[1]-5||z[1]>b[3]+5)continue;for(let k=0;k<t.n.length;k++)if(segd(z,t.n[k],t.n[(k+1)%t.n.length])<3)faux++;}});
    test('croix '+n,faux===0&&(nbc>0||r.al.some(t=>/croix/.test(t))),[faux,nbc,r.al]);
    if(c.viseur)test('décalage du viseur '+n,/G92 X-12 Y7/.test(r.pos[0].f.texte)&&/G0 X-12 Y7 S0\nG92.1\nM5/.test(r.pos[0].f.texte));
    test('avance arrondie '+n,r.pos.every((q,i)=>!i||Math.abs((q.regle-r.pos[i-1].regle)/+c.arrondi-Math.round((q.regle-r.pos[i-1].regle)/+c.arrondi))<1e-6));
    test('rapide '+n,r.ms<1500,r.ms);
  }
  }
  if(PARTIE==='structure'){
  // Les deux faces, tous les choix, relues dans le G-code
  const S=[];for(const arriere of ['miroir','decalee','pleine','aucune'])for(const passage of ['gravure','cachee','ecartee','tableaux'])S.push({arriere,passage,type:['hexagones','lames','vagues'][S.length%3],l:390,h:780,nv:S.length%2,nh:1});
  S.push({arriere:'miroir',passage:'tableaux',type:'hexagones',l:400,h:2440,nv:0,nh:3},{arriere:'decalee',passage:'gravure',type:'lames',l:400,h:2440,nv:1,nh:2,rotation:20},{arriere:'miroir',passage:'gravure',type:'vagues',l:390,h:780,nv:1,nh:1,mg:60,egales:false,v1:240,h1:300,sens:'tirer'},{arriere:'decalee',passage:'gravure',type:'hexagones',l:390,h:390,nv:0,nh:0});
  for(const c of S){
    const n=JSON.stringify(c),r=await p.evaluate(c=>{
      const e=etatDepart();Object.assign(e.panneau,{l:c.l,h:c.h,mh:35,mb:35,mg:c.mg||35,md:35});e.motif.type=c.type;e.motif.rotation=c.rotation||0;e.motif.entiers=!c.rotation;Object.assign(e.barres,{nv:c.nv,nh:c.nh,passage:c.passage});if(c.egales===false)Object.assign(e.barres,{egales:false,v1:c.v1,h1:c.h1});if(c.sens)e.reprises.sens=c.sens;
      Object.assign(e.structure,{actif:true,arriere:c.arriere});
      const t=performance.now(),F=['avant','arriere'].map(f=>{const r=calculer(e,f);return {face:r.face,hz:r.horsZone,al:r.alertes.map(a=>a.texte),vus:r.visibles.length,trous:r.trous.filter(t=>t.type==='motif').map(t=>t.nominal),vis:r.trous.filter(t=>t.type==='percage').map(t=>[t.cx,t.cy]),grav:r.gravures.reduce((a,g)=>a+g.traits.length,0),tubes:r.tubes,cle:r.cle,
        pos:r.positions.map((q,i)=>({f:fichierPosition(e,r,i,'coupe'),v:fichierPosition(e,r,i,'vide').defauts,z:q.zero}))};});
      return {F,ms:performance.now()-t,mil:milieux(e)};},c);
    const [A,B]=r.F,L=c.l;test('possible '+n,!A.hz&&!B.hz&&!A.vus&&!B.vus,[A.hz,B.hz,A.vus]);test('rapide '+n,r.ms<3000,r.ms);
    test('relecture 2 faces '+n,r.F.every(f=>f.pos.every(q=>(!q.f.defauts.length||q.f.defauts.join()==='aucune découpe')&&!q.v.length)),r.F.map(f=>f.pos.map(q=>q.f.defauts).join()));
    // Boucles découpées, remises dans le repère de la feuille
    const boucles=f=>f.pos.flatMap(q=>lireNc(q.f.texte).boucles.filter(b=>b.S===900).map(b=>boite(b.map(z=>[z[0]+q.z[0],z[1]+q.z[1]])))),cle=b=>b.map(x=>x.toFixed(1)).join(),a=boucles(A),b=boucles(B);
    const proche=(P,Q)=>P.length===Q.length&&P.every(x=>Q.some(y=>x.every((v,i)=>Math.abs(v-y[i])<0.01))),ret=x=>[L-x[2],x[1],L-x[0],x[3]];
    if(c.arriere==='miroir'){test('miroir exact dans le G-code '+n,a.length>10&&proche(a.map(ret),b),[a.length,b.length]);test('gravure miroir '+n,A.grav===B.grav);}
    if(c.arriere==='pleine')test('pleine : seulement les vis '+n,b.length===B.vis.length&&!B.trous.length&&!B.grav,[b.length,B.vis.length]);
    if(c.arriere==='decalee')test('décalée : différente '+n,!proche(a.map(ret),b)&&B.trous.length>5);
    if(c.arriere==='aucune')test('sans arrière '+n,B.face==='avant'&&proche(a,b));
    else{test('vis face à face '+n,A.vis.length>=8&&A.vis.length===B.vis.length&&A.vis.every(v=>B.vis.some(w=>Math.abs(L-w[0]-v[0])<1e-6&&Math.abs(w[1]-v[1])<1e-6)),[A.vis.length,B.vis.length]);
      test('cases « fait » séparées '+n,A.cle!==B.cle);test('noms des fichiers '+n,/_avant/.test(A.pos[0].f.nom)&&/_arriere/.test(B.pos[0].f.nom));}
    for(const f of r.F){
      const R=f.tubes.map(t=>t.r);
      test('tubes sans chevauchement, dans la feuille '+n,R.every((x,i)=>x[0]>=-.01&&x[1]>=-.01&&x[2]<=L+.01&&x[3]<=c.h+.01&&R.every((y,j)=>j<=i||Math.min(x[2],y[2])-Math.max(x[0],y[0])<.01||Math.min(x[3],y[3])-Math.max(x[1],y[1])<.01)));
      // Surface du cadre : calcul à la main
      const at=30*(2*c.h+(2+0)*(L-60)+c.nv*(c.h-60)+c.nh*(L-60-30*c.nv));test('longueurs des tubes '+n,Math.abs(f.tubes.reduce((s,t)=>s+t.l*30,0)-at)<1&&f.tubes.every(t=>Math.abs(Math.max(t.r[2]-t.r[0],t.r[3]-t.r[1])-t.l)<.06||t.l<=30));
      test('aucun trou devant un tube '+n,f.trous.every(t=>{const q=boite(t);return R.every(x=>Math.min(x[2],q[2])-Math.max(x[0],q[0])<.01||Math.min(x[3],q[3])-Math.max(x[1],q[1])<.01);}));
      test('vis au milieu d’un tube '+n,f.vis.every(v=>R.some(x=>(Math.abs((x[0]+x[2])/2-v[0])<.01&&v[1]>=x[1]&&v[1]<=x[3])||(Math.abs((x[1]+x[3])/2-v[1])<.01&&v[0]>=x[0]&&v[0]<=x[2]))));
      const ec=f.vis.map(v=>Math.min(...f.vis.filter(w=>w!==v).map(w=>Math.hypot(w[0]-v[0],w[1]-v[1]))));test('écart des vis '+n,Math.max(...ec)<=250.01&&Math.min(...ec)>40,[Math.min(...ec),Math.max(...ec)]);
    }
  }
  const di=await p.evaluate(()=>{
    const mk=g=>{const e=etatDepart();e.panneau.l=390;e.panneau.h=780;for(const k of ['mh','mb','mg','md'])e.panneau[k]=35;e.structure.actif=true;g(e);return e;},cases=e=>{const y=milieux(e).h[0],T=calculer(e).trous.filter(t=>t.type==='motif').map(t=>etendue([t.nominal]));return [T.filter(b=>b.y1<y),T.filter(b=>b.y0>y)].map(l=>l.map(b=>[b.x0,b.y0-(l[0].y0>y?y+20:35),b.x1,b.y1].map(v=>v.toFixed(1)).slice(0,2).join()).sort().join(' '));};
    const t=mk(e=>{e.barres.nh=1;e.barres.passage='tableaux';}),j=type=>mk(e=>{e.motif.type=type;e.structure.arriere='decalee';});
    const jour=type=>{const e=j(type),A=calculer(e),B=calculer(e,'arriere'),f=(r,m)=>r.trous.filter(t=>t.type==='motif').map(t=>versCl(m?t.nominal.map(q=>[390-q[0],q[1]]).reverse():t.nominal)),a=l=>Math.abs(l.reduce((s,c)=>s+aireCl(c),0));return a(booleen(CL.ClipType.ctIntersection,f(A),f(B,true)))/a(f(A));};
    const m20=mk(e=>{for(const k of ['mh','mb','mg','md'])e.panneau[k]=20;}),serre=mk(e=>{e.barres.nh=1;e.barres.egales=false;e.barres.h1=20;}),mil=milieux(mk(e=>{e.barres.nv=2;e.panneau.l=1000;}));
    return {cases:cases(t),jours:['lames','hexagones','vagues'].map(jour),m20:calculer(m20).visibles.length,serre:calculer(serre).alertes.map(a=>a.texte),ouv:[mil.v[0]-20-35,mil.v[1]-mil.v[0]-40,1000-35-mil.v[1]-20],
      deb:debiter([2440,2440,340,340,340,340,340],6000,2),long:debiter([7000,100],6000,2).trop};});
  test('tableaux : même dessin dans chaque case',di.cases[0]===di.cases[1]&&di.cases[0].split(' ').length>10,di.cases);
  test('décalage au mieux efficace',di.jours[0]<.35&&di.jours[1]<.6&&di.jours[2]<.35,di.jours);test('cadre visible signalé',di.m20>3);test('barre sur le cadre signalée',di.serre.some(t=>/touche un autre tube/.test(t)));
  test('ouvertures égales',Math.max(...di.ouv)-Math.min(...di.ouv)<.01,di.ouv);test('débit des tubes',di.deb.barres.length===2&&di.deb.barres.every(b=>b.reste>=-2)&&di.deb.barres.flatMap(b=>b.l).length===7&&di.long===1,JSON.stringify(di.deb));
  // Une case = une passe, pour plusieurs planches
  const cp=await p.evaluate(()=>{const R=[];for(const nh of [1,2,3,5])for(const [t,mg,marge] of [[20,20,0],[30,35,5]])for(const passage of ['ecartee','tableaux','gravure','cachee'])for(const actif of [true,false])for(const sens of ['pousser','tirer']){
    const e=etatDepart();e.panneau.l=400;for(const k of ['mh','mb','mg','md'])e.panneau[k]=mg;Object.assign(e.barres,{nh,largeur:t,marge,passage});e.structure.actif=actif;e.reprises.sens=sens;e.motif.entiers=false;
    const h=hauteurCases(e);e.panneau.h=h||100;const r=calculer(e),y=milieux(e).h,cas=new Map();for(const q of r.trous)if(q.type==='motif'){const c=y.filter(v=>v<q.nominal[0][1]).length;cas.set(c,(cas.get(c)||new Set()).add(q.pos));}
    R.push({n:JSON.stringify([nh,t,passage,actif,sens]),h,hz:r.horsZone,pos:r.positions.length,ok:cas.size===nh+1&&[...cas.values()].every(s=>s.size===1),faux:r.positions.flatMap((q,i)=>fichierPosition(e,r,i,'coupe').defauts),croix:r.positions.slice(0,-1).every(q=>q.croix.length===2)||(passage==='gravure'&&r.alertes.some(a=>/place pour les croix/.test(a.texte))),haut:h/(nh+1),nh});}return R;});
  for(const c of cp)test('une case = une passe '+c.n,c.h&&!c.hz&&c.pos===c.nh+1&&c.ok&&!c.faux.length&&c.croix&&c.haut>330,JSON.stringify(c));
  const pl=await p.evaluate(()=>{const e=etatDepart();e.panneau.l=400;e.panneau.h=1540;for(const k of ['mh','mb','mg','md'])e.panneau[k]=20;Object.assign(e.barres,{nh:3,largeur:20,marge:0,passage:'ecartee'});e.structure.actif=true;const f=()=>{const r=calculer(e),y=milieux(e).h,c={};for(const q of r.trous)if(q.type==='motif')(c[y.filter(v=>v<q.nominal[0][1]).length]??=new Set()).add(q.pos);return [Object.values(c).map(s=>s.size).join(),r.alertes.map(a=>a.texte).join()];};const a=f();e.panneau.h=2440;e.barres.passage='tableaux';return [a,f()];});
  test('case jamais coupée, même sans le bouton',pl[0][0]==='1,1,1,1',pl[0]);test('case trop haute signalée',/ne tiennent pas en une seule passe/.test(pl[1][1]),pl[1]);
  // Image répétée dans deux tableaux : un pont vaut pour les deux
  const pt=await p.evaluate(()=>{const e=etatDepart();e.panneau.h=780;e.panneau.trous=false;for(const k of ['mh','mb','mg','md'])e.panneau[k]=35;e.barres.nh=1;e.barres.passage='tableaux';e.structure.actif=true;e.motif.type='image';Object.assign(e.image,{l:100,h:100,c:[[10,10,90,10,90,90,10,90],[40,40,60,40,60,60,40,60]]});
    const n=(f)=>{const r=calculer(e,f);return [r.trous.length,r.tombent.length,r.ponts.length,r.trous.map(t=>t.aire.toFixed(0)).join()];},a=n('avant'),b=n('arriere');e.ponts.auto=false;const c=n('avant'),r=calculer(e,'arriere'),y=etendue([r.trous[0].nominal]);
    e.ponts.plus.push([...r.versDessin([y.x0,(y.y0+y.y1)/2]),...r.versDessin([y.x1,(y.y0+y.y1)/2])]);return {a,b,c,d:n('avant'),e:n('arriere')};});
  test('image en tableaux',pt.a[1]===0&&pt.a[2]===2&&pt.b[2]===2&&pt.c[1]===2&&pt.d[1]===0&&pt.e[1]===0&&pt.d[2]===2,JSON.stringify(pt));
  // Interface
  await p.getByText('Structure',{exact:true}).last().click();test('onglet caché au départ',!await p.locator('#ongletStructure').isVisible());
  await p.getByLabel('Panneau double sur cadre en tube').check();await p.waitForTimeout(700);
  test('marges adaptées',await p.evaluate(()=>etat.panneau.mg===35&&etat.panneau.retrait===15&&res.visibles.length===0&&autre&&autre.face==='arriere'));
  await p.click('#ongletStructure');await p.waitForTimeout(200);if(CAP)await p.screenshot({path:CAP+'/structure.png'});
  await p.click('#faceVue');await p.waitForTimeout(600);test('face arrière affichée',await p.evaluate(()=>res.face==='arriere'&&autre.face==='avant')&&await p.locator('#faceVue').textContent()==='Face arrière');
  await p.getByText('Fichiers',{exact:true}).click();await p.getByRole('button',{name:'G-code découpe'}).click();test('face dans la fenêtre',await p.getByText('arrière, vue de derrière').isVisible());
  const [fa]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'✓ Valider'}).click()]);test('fichier arrière',fa.suggestedFilename()==='Panneau_arriere.nc'&&/face arriere/.test(fs.readFileSync(await fa.path(),'utf8')),fa.suggestedFilename());
  await p.getByRole('button',{name:'DXF',exact:true}).click();const [fd]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'✓ Valider'}).click()]);test('DXF arrière',fd.suggestedFilename()==='Panneau_arriere.dxf');
  await p.getByLabel('Format').selectOption('400 x 2440');await p.waitForTimeout(700);await p.getByText('Reprises',{exact:true}).last().click();
  await p.getByLabel('Position 1 faite').check();await p.waitForTimeout(500);await p.click('#faceVue');await p.waitForTimeout(700);test('cases « fait » par face',!await p.getByLabel('Position 1 faite').isChecked()&&!await p.getByText('Le travail a changé').isVisible());
  await p.click('#faceVue');await p.waitForTimeout(600);test('cases gardées',await p.getByLabel('Position 1 faite').isChecked());
  await p.getByText('Liste des pièces',{exact:true}).click();await p.waitForTimeout(100);const li=await p.locator('#pieces').textContent();test('liste des pièces',/Montant22.?440/.test(li)&&/Traverse2340/.test(li)&&/Feuille arrière \(miroir\)/.test(li),li);
  await p.evaluate(()=>{window.print=()=>{window.imprime=1;};});await p.getByRole('button',{name:'Imprimer la liste'}).click();test('impression',await p.evaluate(()=>window.imprime===1&&document.querySelectorAll('#impression svg rect').length===4&&document.querySelectorAll('#impression tr').length>8));
  await p.evaluate(()=>{navigator.share=async o=>{window.envoi=o.text;};});await p.getByRole('button',{name:'Partager la liste'}).click();await p.waitForTimeout(100);test('partage',await p.evaluate(()=>/2 x Montant : 2.?440 mm/.test(window.envoi)&&!/undefined|NaN/.test(window.envoi)));
  await p.reload();await p.waitForTimeout(700);test('structure gardée après fermeture',await p.evaluate(()=>etat.structure.actif&&etat.marcheAr.faits[0]===true&&res.face==='avant'));
  await p.getByText('Structure',{exact:true}).last().click();await p.click('#ongletStructure');await p.getByLabel('Panneau double sur cadre en tube').uncheck();await p.waitForTimeout(500);test('structure retirée',await p.evaluate(()=>mode==='matiere'&&!res.tubes.length&&!res.double)&&!await p.locator('#faceVue').isVisible());
  }
  if(PARTIE==='images'){
  // Dessin d'essai aux dimensions connues : 700 x 700 points. Noir = bois.
  const formes=`<rect width="700" height="700" fill="#000"/><circle cx="175" cy="175" r="120" fill="#fff"/><circle cx="175" cy="175" r="50" fill="#000"/><rect x="400" y="60" width="240" height="240" fill="#fff"/><rect x="60" y="400" width="250" height="240" fill="#fff"/><rect x="60" y="518" width="250" height="4" fill="#000"/><rect x="400" y="400" width="240" height="240" fill="#fff"/><rect x="460" y="460" width="30" height="120" fill="#000"/><rect x="550" y="460" width="30" height="120" fill="#000"/>`;
  const svgT=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 700">${formes}</svg>`,rep=fs.mkdtempSync(path.join(require('os').tmpdir(),'panneaux-'));
  fs.writeFileSync(rep+'/essai.svg',svgT);fs.writeFileSync(rep+'/faux.png','pas une image');
  const png=await p.evaluate(async t=>{const i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(t);await i.decode();const c=document.createElement('canvas');c.width=c.height=700;c.getContext('2d').drawImage(i,0,0,700,700);return c.toDataURL('image/png').split(',')[1];},svgT);
  fs.writeFileSync(rep+'/essai.png',Buffer.from(png,'base64'));
  const vrai=(Math.PI*(120*120-50*50)+240*240+250*236+240*240-2*30*120)/(700*700)*350*350;
  /* Compte les morceaux de bois en coloriant un dessin en points : méthode indépendante de Clipper */
  const morceauxBois=(g)=>p.evaluate(g=>{
    const e=normaliser(etat),k=2;Object.assign(e.ponts,g.ponts||{});Object.assign(e.barres,g.barres||{});Object.assign(e.panneau,g.panneau||{});Object.assign(e.image,g.image||{});Object.assign(e.motif,g.motif||{});e.panneau.trous=false;
    const t0=performance.now(),r=calculer(e),ms=performance.now()-t0,w=e.panneau.l*k,h=e.panneau.h*k,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.scale(k,k);x.fillStyle='#000';
    for(const t of r.trous){x.beginPath();for(const q of [t.nominal,...(t.iles||[])]){q.forEach((z,i)=>i?x.lineTo(z[0],z[1]):x.moveTo(z[0],z[1]));x.closePath();}x.fill('evenodd');}
    const d=x.getImageData(0,0,w,h).data,vu=new Uint8Array(w*h),tailles=[];
    for(let s=0;s<w*h;s++){if(vu[s]||d[4*s]<200)continue;let n=0;const pile=[s];vu[s]=1;while(pile.length){const o=pile.pop();n++;const X=o%w;for(const v of [X?o-1:-1,X<w-1?o+1:-1,o-w,o+w])if(v>=0&&v<w*h&&!vu[v]&&d[4*v]>=200){vu[v]=1;pile.push(v);}}if(n>40)tailles.push(n/k/k);}
    return {tailles,ms,tombent:r.tombent.length,ponts:r.ponts.length,aire:r.trous.reduce((s,t)=>s+t.aire,0),grav:r.gravures.length,hz:r.horsZone,al:r.alertes.map(a=>a.niveau+a.texte),
      defauts:r.positions.flatMap((q,i)=>fichierPosition(e,r,i,'coupe').defauts),nc:r.positions.map((q,i)=>fichierPosition(e,r,i,'coupe').texte),n:r.trous.length,chemins:r.trous.reduce((s,t)=>s+t.coupe.length,0),pos:r.positions.length,mince:chercherMinces(e,r).map(g=>g[0])};},g);
  test('choix de fichier sans filtre, pour voir les dossiers',await p.locator('#fichierImage').getAttribute('accept')===null);
  const illu=await p.evaluate(async()=>{const s=await lireImage(new File(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><switch><foreignObject requiredExtensions="http://ns.adobe.com/AdobeIllustrator/10.0/" width="1" height="1"/><g><path d="M20 20h60v60h-60z"/></g></switch></svg>'],'a.svg',{type:''}));return [...s.dessin.getContext('2d').getImageData(s.l/2,s.h/2,1,1).data,...s.dessin.getContext('2d').getImageData(5,5,1,1).data];});test('SVG d’Illustrator lu',illu.join()==='0,0,0,255,255,255,255,255',illu);
  await p.setInputFiles('#fichierImage',rep+'/faux.png');await p.waitForTimeout(300);test('fausse image refusée',await p.getByRole('heading',{name:'Import impossible'}).isVisible());await p.getByRole('button',{name:'✓ Valider'}).click();
  for(const ext of ['png','svg']){
    await p.setInputFiles('#fichierImage',rep+'/essai.'+ext);await p.getByRole('heading',{name:'Régler l’image'}).waitFor();if(CAP&&ext==='png')await p.screenshot({path:CAP+'/import.png'});
    await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(600);
    const s=await morceauxBois({ponts:{auto:false}});
    test('surface exacte '+ext,Math.abs(s.aire/vrai-1)<0.01,[s.aire,vrai]);
    test('3 morceaux tombent sans pont '+ext,s.tombent===3&&s.tailles.length===4&&s.al.some(t=>/^rouge3 morceau/.test(t)),[s.tombent,s.tailles]);
    const b=await morceauxBois({});test('ponts : tout se tient '+ext,b.tombent===0&&b.tailles.length===1&&b.ponts===6,[b.tombent,b.tailles,b.ponts]);
    test('G-code image '+ext,!b.defauts.length&&b.nc.length===1&&lireNc(b.nc[0]).boucles.length===b.chemins,b.defauts);
    // Trait noir de 4 points = 2 mm : trop fin. Le reste ne l'est pas.
    test('trait fin repéré '+ext,b.mince.length===1&&boite(b.mince[0])[2]-boite(b.mince[0])[0]>115,b.mince.map(boite));
  }
  // Un morceau libre est coupé avant le vide qui l'entoure
  const lib=await morceauxBois({ponts:{auto:false}}),bl=lireNc(lib.nc[0]).boucles.map(boite);let ordreOk=0;
  bl.forEach((a,i)=>bl.forEach((b,j)=>{if(a[0]>b[0]&&a[1]>b[1]&&a[2]<b[2]&&a[3]<b[3]&&i<j)ordreOk++;}));test('morceaux libres coupés en premier',ordreOk===3,ordreOk);
  const un=await morceauxBois({ponts:{nombre:1}});test('un pont par morceau',un.ponts===3&&un.tailles.length===1,un.ponts);
  const ep=await morceauxBois({image:{epaissir:3}});test('épaissir enlève le trait fin',ep.mince.length===0&&ep.aire<lib.aire,ep.mince.length);
  // Grand morceau libre : attaché des deux côtés sur toute sa longueur
  const gm=await p.evaluate(()=>{const f=(g)=>{const e=etatDepart();e.panneau.l=400;e.panneau.h=1500;e.panneau.trous=false;e.motif.type='image';e.motif.finesse=0;Object.assign(e.image,{l:360,h:1460,c:[[0,0,360,0,360,1460,0,1460],[60,60,290,60,290,1400,60,1400]]});g(e);const r=calculer(e);
      return {y:r.ponts.map(q=>[q.s[0][0]<200?0:1,(q.s[0][1]+q.s[1][1])/2]),t:r.tombent.length,al:r.alertes.map(a=>a.texte).join(),d:r.positions.flatMap((q,i)=>fichierPosition(e,r,i,'coupe').defauts)};};
    return {a:f(()=>{}),c:f(e=>{e.ponts.auto=false;const r=calculer(e);e.ponts.plus=[[...r.versDessin([20,700]),...r.versDessin([80,700])]];}),s:f(e=>{e.ponts.tous=1000;})};});
  test('grand morceau attaché partout',!gm.a.t&&!gm.a.d.length&&[0,1].every(c=>{const y=gm.a.y.filter(q=>q[0]===c).map(q=>q[1]).sort((u,v)=>u-v);return y.length>=6&&y[0]<330&&y[y.length-1]>1170&&y.every((v,i)=>!i||v-y[i-1]<330);})&&!/un seul pont/.test(gm.a.al),JSON.stringify(gm.a));
  test('un seul pont signalé',!gm.c.t&&/un seul pont/.test(gm.c.al),JSON.stringify(gm.c));test('écart réglable',gm.s.y.length<gm.a.y.length);
  // Pont au doigt qui prolonge les bords : deux membres de 60 et 20 mm face à face, puis contre le cadre
  const epo=await p.evaluate(()=>{const f=(plus,g=()=>{},face)=>{const e=etatDepart();e.panneau.l=400;e.panneau.h=390;e.panneau.trous=false;e.motif.type='image';e.motif.finesse=0;e.ponts.auto=false;
      Object.assign(e.image,{l:360,h:350,c:[[0,0,360,0,360,350,0,350],[150,220,210,220,210,349,150,349],[180,1,200,1,200,160,180,160]]});e.panneau.h=390;g(e);const r0=calculer(e);
      e.ponts.plus=plus.map(([a,b])=>[...r0.versDessin(a),...r0.versDessin(b)]);const r=calculer(e,face);
      const bois=booleen(CL.ClipType.ctDifference,[versCl(r.contour)],r.trous.flatMap(t=>[t.nominal,...(t.iles||[])].map((c,i)=>{const q=versCl(c);if(CL.Clipper.Orientation(q)===(i>0))q.reverse();return q;})));
      const large=y=>etendue(booleen(CL.ClipType.ctIntersection,bois,[rect(100,y,300,y+0.2)]).map(versMm)),coupe=y=>{const b=large(y);return [b.x0,b.x1];};
      return {w:[245,225,210,190,145].map(coupe),f:r.ponts.map(q=>!!q.f),d:r.positions.length?r.positions.flatMap((q,i)=>fichierPosition(e,r,i,'coupe').defauts):[],g:r.gravures.length,t:r.tombent.length,aire:r.trous.reduce((s,t)=>s+t.aire,0)};};
    const m=[[[210,240],[210,180]]];return {a:f(m),droit:f(m,e=>{e.ponts.epouser=false;}),g:f(m,e=>{e.ponts.graver=true;}),dos:f(m,e=>{e.structure.actif=true;},'arriere'),dev:f(m,e=>{e.structure.actif=true;}),mur:f([[[20,100],[200,100]]])};});
  const larg=epo.a.w.map(([a,b])=>b-a);
  test('le pont prolonge les deux bords',Math.abs(larg[0]-60)<1&&Math.abs(larg[4]-20)<1&&larg.every((v,i)=>!i||v<=larg[i-1]+0.3)&&larg[2]>28&&larg[2]<56&&epo.a.f[0],JSON.stringify(epo.a));
  test('pont droit si décoché',!epo.droit.f[0]&&Math.abs(epo.droit.w[2][1]-epo.droit.w[2][0]-4)<0.1,JSON.stringify(epo.droit));
  test('pont suivi : fichiers justes',Object.values(epo).every(q=>!q.d.length),JSON.stringify(epo));test('pont suivi gravé',epo.g.g>=1);
  test('pont suivi : dos en miroir',Math.abs(epo.dos.aire-epo.dev.aire)<0.01&&epo.dos.w.every((q,i)=>Math.abs(q[0]-(400-epo.dev.w[i][1]))<0.05),JSON.stringify([epo.dos.w,epo.dev.w]));
  // Beaucoup de ponts au hasard : jamais de fichier faux, le bois ajouté ne fait rien tomber de plus
  const ha=await p.evaluate(()=>{let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647,garde=JSON.stringify(etat);let n=0;const faux=[];etat.panneau.trous=true;
    for(let k=0;k<150;k++){etat.ponts.plus=[];etat.ponts.largeur=[3,4,8][k%3];etat.ponts.graver=k%5===0;etat.barres.nh=k%4===3?1:0;etat.barres.passage=['gravure','ecartee'][k%2];calculMaintenant();const t0=res.tombent.length;
      for(let i=0;i<3;i++){toucherPont([al()*etat.panneau.l,al()*etat.panneau.h]);etat.ponts.moins=[];calculMaintenant();}
      n+=etat.ponts.plus.length;const d=res.positions.length?res.positions.flatMap((q,i)=>fichierPosition(etat,res,i,'coupe').defauts):[];
      const nan=res.ponts.some(q=>q.f&&q.f.flat().some(v=>!isFinite(v)));if(d.length||nan||res.tombent.length>t0)faux.push([k,d.slice(0,2),nan,t0,res.tombent.length]);}
    etat=normaliser(JSON.parse(garde));calculMaintenant();return {n,faux};});
  test('ponts au hasard',ha.n>100&&!ha.faux.length,JSON.stringify(ha).slice(0,600));
  // Cercle refait bien rond : trait tremblé et interrompu, avec un bras large qui ne doit pas bouger
  await p.evaluate(()=>{window.garde=JSON.stringify(etat);});
  const rondA=await p.evaluate(()=>{const base=()=>{const e=etatDepart();e.panneau.trous=false;e.motif.type='image';e.motif.finesse=0;e.ponts.auto=false;
      const cadre=[0,0,350,0,350,350,0,350],T=(d,s)=>{const l=[];const N=200;for(let i=0;i<=N;i++){const a=0.9+(2*Math.PI-1.1)*i/N,r=110+4*Math.sin(3*a)+1.5*Math.sin(11*a)+d;l.push([175+r*Math.cos(a),175+r*Math.sin(a)]);}return s?l.reverse():l;};
      const v=booleen(CL.ClipType.ctDifference,[versCl([[1,1],[349,1],[349,349],[1,349]])],[versCl([...T(4),...T(-4,1)]),versCl([[-5,160],[90,160],[90,200],[-5,200]])].map(c=>{if(!CL.Clipper.Orientation(c))c.reverse();return c;}));
      Object.assign(e.image,{l:350,h:350,c:v.map(c=>versMm(c).flat())});return e;};
    const profil=(e)=>{const r=calculer(e),c=[r.contour,...r.trous.flatMap(t=>[t.nominal,...(t.iles||[])])],R=[];const dans=q=>c.reduce((n,l)=>{let z=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if((l[i][1]>q[1])!==(l[j][1]>q[1])&&q[0]<(l[j][0]-l[i][0])*(q[1]-l[i][1])/(l[j][1]-l[i][1])+l[i][0])z=!z;return n+z;},0)%2===1;
      return {dans,d:r.positions.length?r.positions.flatMap((q,i)=>fichierPosition(e,r,i,'coupe').defauts):[],hz:r.horsZone,k:r.versDessin.k()};};
    const R={};for(const [n,g] of [['simple',()=>{}],['etire',e=>{e.panneau.h=378;e.image.cadrage='etirer';}],['copies',e=>{e.image.nx=2;e.panneau.l=390;}],['ecartee',e=>{e.barres.nh=1;e.barres.passage='ecartee';e.panneau.h=420;}],['tableaux',e=>{e.barres.nh=1;e.barres.passage='tableaux';e.panneau.h=760;}],['epais',e=>{e.image.epaissir=1;e.image.anneau=14;}]]){
      etat=normaliser(base());g(etat);valider(true);calculMaintenant();const v=q=>{const im=etat.image,L=im.nx*im.l+(im.nx-1)*im.ecart/100*im.l;return [q[0]-L/2,q[1]-im.h/2];};
      // Points approximatifs, décalés de quelques mm : du dessin vers le panneau en inversant versDessin
      const inverse=d=>{let q=[etat.panneau.l/2,n==='tableaux'?etat.panneau.h/4:etat.panneau.h/2];for(let i=0;i<60;i++){const z=res.versDessin(q),a=res.versDessin([q[0]+1,q[1]]),b=res.versDessin([q[0],q[1]+1]);q=[q[0]+(d[0]-z[0])/(a[0]-z[0]),q[1]+(d[1]-z[1])/(b[1]-z[1])*0.9];}return q;};
      const kk=res.versDessin.k(),pt=a=>inverse(v([175+107*Math.cos(a),175+107*Math.sin(a)]));
      changerModeRond(true);if(n==='simple'){const A=pt(-0.1),B=pt(1.2);etat.ponts.plus=[[...res.versDessin(A),...res.versDessin(B)],[...res.versDessin([25,60]),...res.versDessin([60,60])]];}
      for(const a of [1.2,2.4,4.5])toucherRond(pt(a));calculMaintenant();const c=etat.image.ronds[0],q=profil(etat),o={c,n:etat.image.ronds.length,plus:etat.ponts.plus.length,d:q.d,hz:q.hz,k:q.k};
      if(c&&['simple','epais','etire'].includes(n)){const P=(a,r)=>inverse(v([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)/q.k])),e=(etat.image.anneau?(14-0)/Math.hypot(...[0,1].map(i=>inverse(v([1,0]))[i]-inverse(v([0,0]))[i])):c[3])/2;let f=0;
        for(let i=0;i<180;i++){const a=i*Math.PI/90;if(Math.abs(a-Math.PI)<0.35)continue;for(const [r,w] of [[c[2],1],[c[2]+e-0.4,1],[c[2]-e+0.4,1],[c[2]+e+0.5,0],[c[2]-e-0.5,0]])if(q.dans(P(a,r))!==!!w){f++;(o.ou??=[]).push([i,+(r-c[2]).toFixed(2),w]);}}o.f=f;
        o.bras=[20,40,60,80].every(x=>q.dans(inverse(v([x,180]))))&&[20,40,55].every(x=>!q.dans(inverse(v([x,145]))));}
      if(n==='simple'){const s=JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).image.ronds)===JSON.stringify(etat.image.ronds);toucherRond(pt(2.4));o.garde=s;o.retire=etat.image.ronds.length;for(const a of [1,1.01,1.02])toucherRond([200+a,200]);o.rate=etat.image.ronds.length;}
      changerModeRond(false);R[n]=o;}
    return R;});
  for(const [n,o] of Object.entries(rondA)){test('cercle refait '+n,o.n===1&&!o.d.length&&!o.hz,JSON.stringify(o));if('f' in o)test('cercle parfait '+n,o.f===0&&o.bras,JSON.stringify(o));}
  test('cercle : ponts inutiles enlevés, les autres gardés',rondA.simple.plus===1&&rondA.simple.garde,JSON.stringify(rondA.simple));test('cercle : retour au dessin, et refus sans cercle',rondA.simple.retire===0&&rondA.simple.rate===0);
  await p.evaluate(()=>{etat=normaliser(JSON.parse(window.garde));valider(true);});await p.waitForTimeout(400);
  // Une image par case
  const ci=await p.evaluate(()=>{const car=(a,b)=>[a,a,b,a,b,b,a,b],D={l:100,h:100},A={...D,nom:'A',c:[car(10,90),car(40,60)]},B={...D,nom:'B',c:[car(20,80)]},C={...D,nom:'C',c:[car(5,45),car(55,95)]};
    const mk=(g=()=>{})=>{const e=etatDepart();e.panneau.l=400;e.panneau.trous=true;e.motif.type='image';e.motif.finesse=0;Object.assign(e.barres,{nh:3,largeur:20,marge:5,passage:'tableaux'});Object.assign(e.image,{...A,ronds:[]});e.panneau.h=hauteurCases(e);g(e);return e;};
    const own=(n,q,x={})=>({n,cadrage:'contenir',ronds:[],plus:[],moins:[],...q,...x});
    const f=(e,face)=>{const r=calculer(e,face);return {t:r.tableaux.sort((a,b)=>a.n-b.n).map(({n,r:b})=>[n,r.trous.filter(t=>t.type==='motif'&&t.b.x0>=b[0]-1&&t.b.x1<=b[2]+1&&t.b.y0>=b[1]-1&&t.b.y1<=b[3]+1).map(t=>Math.round(t.aire)).sort((x,y)=>x-y).join('+')]),y:r.tableaux.map(t=>t.r[1]),d:r.positions.flatMap((q,i)=>fichierPosition(e,r,i,'coupe').defauts),pos:r.positions.length,tb:r.tombent.length,al:r.alertes.map(a=>a.texte).join(),pt:r.ponts.length};};
    const base=f(mk()),m=mk(e=>{e.images=[own(2,B),own(4,C)];}),mix=f(m),R={base,mix};
    {const u=normaliser(JSON.parse(JSON.stringify(m))).images;R.garde=u.length===2&&u.every((q,i)=>['n','cadrage','nom','l','h','c','ronds','plus','moins'].every(k=>JSON.stringify(q[k])===JSON.stringify(m.images[i][k])));}
    R.sale=normaliser({images:[{n:0,...B},{n:2,l:1,h:1,c:'x'},null,{n:3,...B,cadrage:'zut',plus:[[1,2]],moins:3},{n:3,...C}]}).images;
    R.sans=f(mk(e=>{e.image.c=[];e.images=[own(1,B)];}));
    R.seul=f(mk(e=>{e.barres.passage='ecartee';e.images=[own(2,B)];}));R.seul0=f(mk(e=>{e.barres.passage='ecartee';}));
    R.cadre=f(mk(e=>{e.images=[own(2,B,{cadrage:'etirer'})];}));
    R.grille=f(mk(e=>{e.barres.nv=1;e.images=[own(2,B),own(3,C)];}));
    R.dev=f(mk(e=>{e.structure.actif=true;e.images=[own(2,B),own(4,C)];}));R.dos=f(mk(e=>{e.structure.actif=true;e.images=[own(2,B),own(4,C)];}),'arriere');
    // Ponts : chacun reste avec son image
    const e=mk(e=>{e.images=[own(2,A)];e.ponts.auto=false;}),r=calculer(e),milieu=n=>{const b=r.tableaux.find(t=>t.n===n).r;return [(b[0]+b[2])/2,(b[1]+b[3])/2];},sv=etat;
    etat=e;valider(true);calculMaintenant();const c2=milieu(2),c1=milieu(1);toucherPont([c2[0]-70,c2[1]]);calculMaintenant();R.p2=[etat.images[0].plus.length,etat.ponts.plus.length,res.ponts.length,res.tombent.length];
    toucherPont([c1[0]-70,c1[1]]);calculMaintenant();R.p1=[etat.images[0].plus.length,etat.ponts.plus.length,res.ponts.length,res.tombent.length];
    toucherPont([c2[0]-70,c2[1]]);calculMaintenant();R.p0=[etat.images[0].plus.length,etat.ponts.plus.length,res.ponts.length,res.tombent.length];
    etat=normaliser(JSON.parse(window.garde));valider(true);calculMaintenant();return R;});
  const cz=k=>ci[k].t.map(q=>q[1]);
  test('cases : chacune son image',cz('mix')[0]===cz('base')[0]&&cz('mix')[2]===cz('base')[2]&&cz('mix')[1]!==cz('base')[1]&&cz('mix')[3]!==cz('base')[3]&&cz('mix')[3].split('+').length===2&&cz('mix')[1].split('+').length===1,JSON.stringify(ci.mix));
  test('cases : fichiers justes',Object.values(ci).every(q=>!q.d||!q.d.length)&&ci.mix.pos===4&&ci.mix.tb===0,JSON.stringify(ci).slice(0,900));
  test('cases : numéros du haut vers le bas',ci.mix.y.every((v,i,l)=>!i||v<l[i-1])&&ci.grille.t.length===8);
  test('cases : sauvegarde relue et nettoyée',ci.garde&&ci.sale.length===1&&ci.sale[0].n===3&&ci.sale[0].cadrage==='contenir'&&!ci.sale[0].plus.length,JSON.stringify(ci.sale));
  test('cases : case vide signalée',/Case 2, 3, 4 : pas d’image/.test(ci.sans.al)&&cz('sans')[0]!==''&&cz('sans')[1]==='',ci.sans.al);
  test('cases : sans effet hors des tableaux',JSON.stringify(ci.seul)===JSON.stringify(ci.seul0));
  test('cases : cadrage propre',cz('cadre')[1]!==cz('mix')[1]&&cz('cadre')[0]===cz('mix')[0]);
  test('cases : au dos, mêmes images',JSON.stringify(ci.dev.t)===JSON.stringify(ci.dos.t),JSON.stringify([ci.dev.t,ci.dos.t]));
  test('cases : ponts gardés avec leur image',ci.p2.join()==='1,0,1,3'&&ci.p1.join()==='1,1,4,0'&&ci.p0.join()==='0,1,3,1',JSON.stringify([ci.p2,ci.p1,ci.p0]));
  const gp=await morceauxBois({ponts:{graver:true}});test('ponts gravés',gp.grav>=6&&!gp.defauts.length&&/S150 F6000/.test(gp.nc[0]),gp.grav);
  for(const passage of ['gravure','cachee','ecartee'])for(const cadrage of ['contenir','couvrir','etirer']){
    const v=await morceauxBois({barres:{nv:1,nh:1,passage},image:{cadrage},panneau:{h:380}});test(`barres et image ${passage} ${cadrage}`,!v.hz&&!v.defauts.length&&v.tailles.length===1&&v.tombent===0,[v.hz,v.defauts,v.tailles]);}
  for(const [nom,g] of [['étirée',{image:{cadrage:'etirer'}}],['répétée',{image:{nx:1,ny:6,ecart:5}}],['tournée',{image:{cadrage:'couvrir'},motif:{rotation:20}}],['barres',{image:{cadrage:'etirer'},barres:{nv:1,nh:3,passage:'ecartee'}}]]){
    const v=await morceauxBois({...g,panneau:{l:400,h:2440}});test('grande bande '+nom,!v.hz&&!v.defauts.length&&v.tailles.length===1&&v.tombent===0&&v.pos>=7&&v.ms<3000,[v.hz,v.defauts,v.tailles.length,v.pos,v.ms]);}
  // Motifs dessinés par l'appli : aucune fausse alerte de finesse
  for(const type of ['hexagones','lames','vagues'])test('pas de fausse alerte '+type,(await morceauxBois({motif:{type}})).mince.length===0);
  // Ponts au doigt : ajout, suivi du dessin, retrait, annulation
  const ec=q=>p.evaluate(q=>{const b=toile.getBoundingClientRect();return [b.left+vue.x+vue.k*q[0],b.top+vue.y-vue.k*q[1]];},q),toucher=async q=>{const z=await ec(q);await p.mouse.click(z[0],z[1]);await p.waitForTimeout(500);};
  await p.click('#modePonts');const n0=await p.evaluate(()=>res.ponts.length);
  await toucher([290,280]);test('pont ajouté au doigt',await p.evaluate(()=>res.ponts.length)===n0+1&&await p.evaluate(()=>etat.ponts.plus.length)===1);
  const av=await p.evaluate(()=>res.ponts.find(q=>!q.auto).s);await p.evaluate(()=>{etat.motif.echelle=80;valider();});await p.waitForTimeout(500);
  const apr=await p.evaluate(()=>res.ponts.find(q=>!q.auto).s);test('le pont suit le dessin',Math.abs(apr[0][0]-(195+(av[0][0]-195)*0.8))<0.05&&Math.abs(apr[0][1]-(195+(av[0][1]-195)*0.8))<0.05,[av,apr]);
  await p.click('#annuler');await p.waitForTimeout(400);
  await toucher([(av[0][0]+av[1][0])/2,(av[0][1]+av[1][1])/2]);test('pont enlevé au doigt',await p.evaluate(()=>etat.ponts.plus.length)===0);
  const au=await p.evaluate(()=>{const s=res.ponts.find(q=>q.auto).s;return [(s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2];});await toucher(au);
  test('pont automatique enlevé',await p.evaluate(()=>res.ponts.length)===n0-1&&await p.evaluate(()=>etat.ponts.moins.length)===1);
  await p.click('#annuler');await p.waitForTimeout(400);test('annuler un pont',await p.evaluate(()=>res.ponts.length)===n0);
  if(CAP)await p.screenshot({path:CAP+'/ponts.png'});
  // Fusion de deux images : placement, devant / derrière, espace, reprise, et dans une case
  await p.evaluate(()=>{window.garde=JSON.stringify(etat);});
  {const im=(nom,x)=>({name:nom+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>${x}</svg>`)}),carre=im('carre','<path d="M10 10h80v80h-80z"/>'),bague=im('bague','<path d="M20 20h60v60h-60z"/><path d="M40 40h20v20h-20z" fill="#fff"/>');
   const bt=n=>p.getByRole('button',{name:n}).last(),ok=async()=>{await bt('✓ Valider').click();await p.waitForTimeout(400);},second=async(b,f)=>{const [fc]=await Promise.all([p.waitForEvent('filechooser'),bt(b).click()]);await fc.setFiles(f);await p.waitForTimeout(400);},regle=(n,v)=>p.getByRole('slider',{name:n}).fill(String(v));
   // Surfaces de bois et nombre de morceaux du dessin obtenu, rapportés au grand côté
   const bilan=()=>p.evaluate(()=>{const i=etat.image,v=vectoriser(source,source.reglages),M=morceauxImage(v.f,v.l,v.h).L.filter(m=>m&&m.aire>50),g=Math.max(...['x','y'].map(k=>Math.max(...M.map(m=>m[k+'1']))-Math.min(...M.map(m=>m[k+'0']))+1));return {nom:i.nom,n:M.length,aire:M.reduce((s,m)=>s+m.aire,0)/g/g,L:(Math.max(...M.map(m=>m.x1))-Math.min(...M.map(m=>m.x0))+1)/g,H:(Math.max(...M.map(m=>m.y1))-Math.min(...M.map(m=>m.y0))+1)/g,c:i.c.length};});
   await p.setInputFiles('#fichierImage',carre);await p.waitForTimeout(400);await second('Ajouter une autre image',bague);await ok();
   const z=await p.locator('.compo').boundingBox(),q=Math.min(z.width,z.height),X=z.x+z.width/2,Y=z.y+z.height/2;
   await ok();await ok();const f1=await bilan();   // côte à côte : 0,9 de large chacun, centres à 0,7
   test('fusion : deux dessins en un',/carre \+ bague/.test(f1.nom)&&f1.n===1&&Math.abs(f1.L-1)<0.01&&Math.abs(f1.H-0.9/1.6)<0.01,JSON.stringify(f1));
   await bt('Régler l’image').click();await p.waitForTimeout(300);await bt('Replacer les images').click();await p.waitForTimeout(300);test('fusion : transparent d’office',!await p.getByLabel('Cacher ce qui est derrière').isChecked());await bt('Centrer sur l’autre').click();await regle('Taille',45);await p.getByLabel('Cacher ce qui est derrière').check();await ok();await ok();const f2=await bilan();
   test('fusion : devant, soudé, le vide reste ouvert',f2.n===1&&Math.abs(f2.aire-(1-(0.5/3)**2))<0.006&&f2.c===3,JSON.stringify(f2));
   await bt('Régler l’image').click();await p.waitForTimeout(300);await bt('Replacer les images').click();await p.waitForTimeout(300);await regle('Espace autour de l’image de devant',10);if(CAP)await p.screenshot({path:CAP+'/fusion.png'});await ok();await ok();const f3=await bilan();
   test('fusion : espace autour',f3.n===2&&f3.aire<f2.aire-0.03&&f3.aire>f2.aire-0.06,JSON.stringify(f3));
   await bt('Régler l’image').click();await p.waitForTimeout(300);await bt('Replacer les images').click();await p.waitForTimeout(300);await regle('Espace autour de l’image de devant',0);await p.getByLabel('Cacher ce qui est derrière').uncheck();await ok();await ok();const f4=await bilan();
   test('fusion : transparence',f4.n===1&&Math.abs(f4.aire-1)<0.006,JSON.stringify(f4));
   await bt('Régler l’image').click();await p.waitForTimeout(300);await bt('Replacer les images').click();await p.waitForTimeout(300);await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+q*.2,Y-q*.3,{steps:4});await p.mouse.up();await p.waitForTimeout(200);await ok();await ok();const f5=await bilan();
   test('fusion : glissé au doigt',f5.H>f5.L+0.01||f5.L<0.999||f5.aire<0.95,JSON.stringify(f5));
   await second('Fusionner avec une autre image',carre);await ok();await ok();await ok();const f6=await bilan();test('fusion : une troisième image',(f6.nom.match(/\+/g)||[]).length===2&&f6.c>0,f6.nom);
   // Plaques percées (dessin clair sur fond sombre) : les découpes se réunissent, le bois d'une plaque ne bouche pas l'autre
   {const noir=(nom,x)=>({name:nom+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#000"/>${x}</svg>`)}),A=noir('plaqueA','<path fill="#fff" d="M10 10h80v80h-80z"/><path d="M20 20h60v60h-60z"/>'),B=noir('plaqueB','<path fill="#fff" d="M45 10h10v80h-10z"/>'),D=noir('plaqueD','<path fill="#fff" d="M30 30h40v40h-40z"/>');
    const trous=()=>p.evaluate(()=>{calculMaintenant();const L=etat.image,v=vectoriser(source,source.reglages),M=v.M||morceauxImage(v.f,v.l,v.h);return {n:L.c.length,vide:1-M.L.reduce((t,m)=>t+(m?m.aire:0),0)/v.l/v.h,bois:M.L.filter(m=>m&&m.aire>50).length};}),piece=()=>p.getByRole('button',{name:/^Image \d$/}).count(),choix=()=>p.getByLabel('Les dessins fusionnés sont').inputValue();
    await p.setInputFiles('#fichierImage',A);await p.waitForTimeout(400);await second('Ajouter une autre image',B);await ok();
    test('fusion : plaque reconnue',await choix()==='d');
    await ok();await ok();const g1=await trous();test('fusion : les découpes des deux plaques sont là',g1.n===3&&g1.vide>0.1&&g1.vide<0.6,JSON.stringify(g1));
    const re=async()=>{await bt('Régler l’image').click();await p.waitForTimeout(300);await bt('Replacer les images').click();await p.waitForTimeout(300);};
    await re();await bt('Centrer sur l’autre').click();await ok();await ok();const g2=await trous();test('fusion : les découpes se soudent',g2.n===3&&g2.bois===3,JSON.stringify(g2));
    // Inverser puis remettre : rien ne bouge
    await re();const etatP=()=>p.locator('.compo').evaluate(c=>c.toDataURL());await p.waitForTimeout(200);const e0=await etatP();await bt('Inverser le bois').click();await p.waitForTimeout(200);const e1=await etatP();await bt('Inverser le bois').click();await p.waitForTimeout(200);const e2=await etatP();
    test('fusion : inverser une image se voit tout de suite',e0!==e1);test('fusion : inverser deux fois ne change rien',e0===e2);
    await p.getByLabel('Les dessins fusionnés sont').selectOption('b');await ok();await ok();const g3=await trous();test('fusion : en bois',Math.abs(g3.vide-(1-g2.vide))<0.12&&g3.bois<g2.bois,JSON.stringify([g2,g3]));
    // Troisième image depuis la fenêtre, puis abandon d'une quatrième, puis retrait
    await re();await p.getByLabel('Les dessins fusionnés sont').selectOption('d');await second('+ Ajouter une image',D);test('fusion : titre de la troisième',await p.getByRole('heading',{name:'Régler l’image 3'}).count()===1);await ok();
    test('fusion : trois images dans la fenêtre',await piece()===3&&await bt('Image 3').getAttribute('aria-pressed')==='true');if(CAP)await p.screenshot({path:CAP+'/fusion3.png'});
    await Promise.all([p.waitForEvent('filechooser'),bt('+ Ajouter une image').click()]);await p.evaluate(()=>$('fichierImage').dispatchEvent(new Event('cancel')));await p.waitForTimeout(300);test('fusion : choix abandonné, rien de perdu',await piece()===3);
    await second('+ Ajouter une image',B);await bt('Annuler et fermer').click();await p.waitForTimeout(300);test('fusion : réglage annulé, rien de perdu',await piece()===3);
    await bt('Enlever l’image choisie').click();await p.waitForTimeout(300);test('fusion : image enlevée',await piece()===2&&await bt('Enlever l’image choisie').count()===0);
    await ok();await ok();const g4=await trous();test('fusion : retour à deux images',g4.n===g2.n&&Math.abs(g4.vide-g2.vide)<0.01,JSON.stringify([g2,g4]));}
   // Images gardées séparées dans la fusion : retouche d'une seule, morceau déplacé ou copié, contour
   {const A=im('grand','<path d="M10 10h80v10h-80z"/><path d="M10 40h20v20h-20z"/><path d="M70 40h20v20h-20z"/>'),B=im('petit','<path d="M30 10h40v80h-40z"/>'),nb=async()=>{const g=await bilan();return g.n;},rt=()=>p.locator('canvas.retouche'),
      sur=async(P,cy)=>{const b=await rt().boundingBox(),k=Math.min(b.width/99.2,b.height/(cy===35?69.2:39.2))*0.97,X=x=>b.x+b.width/2+(x-50)*k,Y=y=>b.y+b.height/2+(y-cy)*k;await p.mouse.move(X(P[0][0]),Y(P[0][1]));await p.mouse.down();for(const [x,y] of P.slice(1))await p.mouse.move(X(x),Y(y),{steps:6});await p.mouse.up();await p.waitForTimeout(150);},
      re=async()=>{await bt('Régler l’image').click();await p.waitForTimeout(300);await bt('Replacer les images').click();await p.waitForTimeout(300);},ouvre=async(n)=>{await bt('Image '+n).click();await bt('Retoucher cette image').click();await p.waitForTimeout(300);await bt('Morceau').click();};
    await p.setInputFiles('#fichierImage',A);await p.waitForTimeout(400);await second('Ajouter une autre image',B);await ok();await bt('Centrer sur l’autre').click();await ok();await ok();const n0=await nb();test('séparées : départ, tout se chevauche',n0===1,n0);
    // Ouvrir puis valider sans geste : rien ne bouge
    const img=()=>p.locator('.compo').evaluate(c=>c.toDataURL());await re();await bt('Image 1').click();await p.waitForTimeout(150);const i0=await img();await ouvre(1);await ok();await p.waitForTimeout(200);test('séparées : retouche sans geste',await img()===i0);
    // Le trait du haut, chevauché par l'image 2, part seul
    await ouvre(1);if(CAP)await p.screenshot({path:CAP+'/separees.png'});test('séparées : autres images en transparence',await p.getByLabel(/Voir les autres/).isChecked());await sur([[15,15],[15,15]],35);await bt('Effacer ce morceau').click();await ok();await ok();await ok();
    const e1=await p.evaluate(()=>{const P=source.fusion.P;return P.slice().sort((a,b)=>a.no-b.no).map(q=>[q.l/q.h,q.t*q.h]);});test('séparées : une seule image changée',Math.abs(e1[0][0]-4)<0.05&&Math.abs(e1[1][0]-0.5)<0.01,JSON.stringify(e1));const n1=await nb();test('séparées : le reste est soudé comme avant',n1===1,n1);
    // Copier puis déplacer
    await re();await ouvre(1);await sur([[20,50],[20,50]],50);await bt('Le copier').click();await sur([[30,55],[55,50]],50);if(CAP)await p.screenshot({path:CAP+'/copier.png'});await bt('✓ Poser ici').click();await ok();await ok();await ok();
    const m=cy=>p.evaluate(cy=>{const q=source.fusion.P.find(q=>q.no===1),v=q.v,M=vectoriser({dessin:(()=>{const c=document.createElement('canvas');c.width=v.l;c.height=v.h;const x=c.getContext('2d');x.fillRect(0,0,v.l,v.h);x.beginPath();for(const c of v.c){for(let i=0;i<c.length;i+=2)x[i?'lineTo':'moveTo'](c[i],v.h-c[i+1]);x.closePath();}x.fillStyle='#fff';x.fill('evenodd');return c;})(),l:v.l,h:v.h,svg:true},REGL_NET(v.l,v.h)),K=morceauxImage(M.f,M.l,M.h);return K.L.filter(m=>m&&m.aire>400&&m.x1-m.x0<M.l*0.9).map(m=>[(m.x0+m.x1)/2/M.l*99.2+0.4,((m.y0+m.y1)/2-M.h/2)/M.l*99.2+cy].map(Math.round)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);},cy);
    const pres=(L,A)=>L.length===A.length&&L.every((q,i)=>Math.abs(q[0]-A[i][0])<2&&Math.abs(q[1]-A[i][1])<2),c1=await m(50);test('morceau copié',pres(c1,[[20,50],[50,50],[80,50]]),JSON.stringify(c1));
    await p.setInputFiles('#fichierImage',A);await p.waitForTimeout(400);await second('Ajouter une autre image',B);await ok();await ouvre(1);await sur([[20,50],[20,50]],35);await bt('Le déplacer').click();await sur([[30,50],[60,50]],35);await bt('✓ Poser ici').click();await bt('↶ Annuler le geste').click();await bt('↷ Refaire le geste').click();await ok();await ok();await ok();
    const c2=(await m(35)).filter(q=>q[1]>30);test('morceau déplacé',pres(c2,[[50,50],[80,50]]),JSON.stringify(c2));
    // Retoucher depuis le Motif : l'appli demande quelle image
    await bt('Retoucher l’image').click();await p.waitForTimeout(300);test('séparées : choix de l’image',await p.getByLabel('Quelle partie retoucher').locator('option').count()===3);await ok();test('séparées : retouche ouverte',/^Retoucher : grand/.test(await p.evaluate(()=>[...document.querySelectorAll('dialog')].pop().ariaLabel)));await ok();await bt('Annuler et fermer').click();
    // Contour d'une image seule, puis seconde image dans la fusion
    await p.setInputFiles('#fichierImage',B);await p.waitForTimeout(400);await bt('Faire son contour').click();await p.waitForTimeout(300);if(CAP)await p.screenshot({path:CAP+'/contour.png'});await ok();test('contour : image à part',await p.getByRole('button',{name:/^Image \d$/}).count()===2);await ok();await ok();
    const k=await bilan();test('contour : un trait séparé autour',k.n===2&&/^Contour petit/.test(k.nom),JSON.stringify(k));const e=await p.evaluate(()=>{const P=source.fusion.P,a=P.find(q=>q.no===1),b=P.find(q=>q.no===2);return {x:a.x-b.x,y:a.y-b.y,g:(b.t-a.t)/a.t/2};});test('contour : centré, écart juste',Math.abs(e.x)<0.003&&Math.abs(e.y)<0.003&&Math.abs(e.g-0.035)<0.004,JSON.stringify(e));}
   // Barres : chiffre, − et +, appui long, retour à l'origine
   {await p.setInputFiles('#fichierImage',im('barres','<path d="M20 20h60v60h-60z"/>'));await p.waitForTimeout(400);
    const B=n=>p.locator('dialog .glisse').filter({has:p.getByLabel(n)}),v=async n=>[await p.getByLabel(n).inputValue(),await B(n).locator('output').textContent()].join(),b=(n,t)=>B(n).getByRole('button',{name:t}),L='Lissage des contours',S='Seuil noir / blanc';
    test('barre : chiffre affiché',await v(L)==='1,1'&&!await b(L,/Origine : 1$/).isEnabled(),await v(L));await b(L,'+').click();await b(L,'+').click();await b(L,'−').click();test('barre : + et −',await v(L)==='2,2',await v(L));
    await p.getByLabel(L).fill('9');test('barre : le chiffre suit',await v(L)==='9,9');await b(L,/Origine/).click();test('barre : retour à l’origine',await v(L)==='1,1');
    await b(L,'−').click();test('barre : butée',await v(L)==='0,0'&&!await b(L,'−').isEnabled());await b(L,/Origine/).click();
    const s0=await v(S);await b(S,'+').click({delay:900});const s1=+(await v(S)).split(',')[0];test('barre : appui long',s1>=+s0.split(',')[0]+3,[s0,s1]);await b(S,/Automatique/).click();await p.waitForTimeout(250);test('barre : seuil automatique',await v(S)===s0&&!await b(S,/Automatique/).isEnabled(),[s0,await v(S)]);
    await p.getByLabel(L).fill('5');await ok();await bt('Régler l’image').click();await p.waitForTimeout(300);test('barre : origine gardée après validation',await v(L)==='5,5'&&/Origine : 1$/.test(await b(L,/Origine/).textContent()));
    test('barre : partout pareil',await p.evaluate(()=>[...document.querySelectorAll('dialog input[type=range]')].every(i=>i.closest('.barre'))));await ok();}
   // Plusieurs fichiers d'un coup : réglés un par un, puis fusionnés
   {const L=['un','deux','trois'].map(n=>im(n,'<path d="M20 20h60v60h-60z"/>')),titre=()=>p.evaluate(()=>[...document.querySelectorAll('dialog')].pop()?.ariaLabel),serie=async l=>{await p.setInputFiles('#fichierImage',l);await p.waitForTimeout(500);};
    await serie(L);const vus=[];for(let i=0;i<3;i++){vus.push(await titre());if(i===1)await p.getByLabel(/^Inverser/).last().check();if(i===0&&CAP)await p.screenshot({path:CAP+'/serie1.png'});await ok();await p.waitForTimeout(200);}
    test('série : une image après l’autre',vus.join()==='Régler l’image 1 sur 3,Régler l’image 2 sur 3,Régler l’image 3 sur 3',vus);test('série : fusion des trois',await titre()==='Fusionner 3 images');if(CAP)await p.screenshot({path:CAP+'/serie2.png'});
    await ok();await ok();test('série : dessin posé',await p.evaluate(()=>etat.image.nom)==='un + deux + trois');
    await serie(L);await bt('Annuler et fermer').click();await p.waitForTimeout(400);await ok();await ok();await p.waitForTimeout(200);test('série : une image laissée de côté',await titre()==='Fusionner deux images');await bt('Annuler et fermer').click();
    await serie([L[0],{name:'x.txt',mimeType:'text/plain',buffer:Buffer.from('rien')}]);await ok();await p.waitForTimeout(300);test('série : fichier illisible signalé',/Image 2/.test(await p.evaluate(()=>[...document.querySelectorAll('dialog')].map(d=>d.textContent).join())));
    await p.evaluate(()=>document.querySelectorAll('dialog').forEach(d=>d.remove()));
    for(const [f,m] of [[{name:'v.jpg',mimeType:'image/jpeg',buffer:Buffer.alloc(0)},/vide/],[{name:'p.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 x')},/PDF/],[{name:'h.heic',mimeType:'image/heic',buffer:Buffer.from('0000001866747970686569630000000068656963','hex')},/HEIC/]]){await p.setInputFiles('#fichierImage',f);await p.waitForTimeout(400);test('import refusé : raison '+m,m.test(await p.locator('dialog .rouge').last().textContent()));await bt('✓ Valider').click();}
    await serie([im('fin1','<path d="M20 20h60v60h-60z"/>')]);await ok();}
   // Dans une case, sans toucher à l'image principale
   const nomP=await p.evaluate(()=>{etat.panneau.l=390;etat.panneau.h=780;Object.assign(etat.barres,{nh:1,nv:0,passage:'tableaux'});poserCase(2,{cadrage:'contenir',...etat.image});valider(true);calculMaintenant();ouvrirCase(2);return etat.image.nom;});
   await second('Fusionner avec une autre image',bague);await ok();await ok();await ok();const f7=await p.evaluate(()=>[etat.image.nom,etat.images[0].nom,etat.images.length]);test('fusion dans une case',f7[0]===nomP&&/bague$/.test(f7[1])&&f7[2]===1,f7);
   // Choix de fichier abandonné : retour au réglage
   await p.setInputFiles('#fichierImage',carre);await p.waitForTimeout(300);await Promise.all([p.waitForEvent('filechooser'),bt('Ajouter une autre image').click()]);await p.evaluate(()=>$('fichierImage').dispatchEvent(new Event('cancel')));await p.waitForTimeout(300);
   test('fusion abandonnée : la première image revient',await p.getByRole('heading',{name:'Régler l’image'}).count()===1&&await p.evaluate(()=>baseFusion===null));await p.getByRole('button',{name:'Annuler et fermer'}).last().click();
   await p.evaluate(()=>{etat=normaliser(JSON.parse(window.garde));source=null;sourcesCases.clear();valider(true);});await p.waitForTimeout(400);}
  // Cadre à poignées, effacement d'un morceau et cadre collé au dessin (fond gris, feuille blanche, dessin, ombre)
  await p.evaluate(()=>{window.garde=JSON.stringify(etat);});
  await p.setInputFiles('#fichierImage',{name:'cadre.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#6b746d"/><rect x="20" y="20" width="160" height="160" fill="#fff"/><path d="M60 50h70v60l20 10-40 20-60-10z"/><rect x="70" y="160" width="60" height="6"/></svg>')});await p.waitForTimeout(500);
  const Av=p.getByLabel('Image d’origine, à recadrer'),Ap=p.getByLabel('Résultat, touche un morceau pour l’effacer'),lieu=(l,x,y)=>l.evaluate((c,[x,y])=>{c.scrollIntoView({block:'nearest'});const b=c.getBoundingClientRect(),q=Math.min(b.width/c.width,b.height/c.height);return [b.left+(b.width-c.width*q)/2+x*c.width*q,b.top+(b.height-c.height*q)/2+y*c.height*q];},[x,y]);
  const tirer=async(x0,y0,x1,y1)=>{const A=await lieu(Av,x0,y0),B=await lieu(Av,x1,y1);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move((A[0]+B[0])/2,(A[1]+B[1])/2);await p.mouse.move(...B);await p.mouse.up();await p.waitForTimeout(350);};
  const cadreVu=()=>Av.evaluate(c=>{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data,o=(X,Y)=>{const i=4*(Y*c.width+X);return d[i]>200&&d[i+1]>90&&d[i+1]<160&&d[i+2]<60;};let a=c.width,b=c.height,e=0,f=0;for(let y=0;y<c.height;y++){let n=0;for(let X=0;X<c.width;X++)if(o(X,y))n++;if(n>c.width*0.12){b=Math.min(b,y);f=Math.max(f,y);}}for(let X=0;X<c.width;X++){let n=0;for(let y=0;y<c.height;y++)if(o(X,y))n++;if(n>c.height*0.12){a=Math.min(a,X);e=Math.max(e,X);}}return [a/c.width,b/c.height,(e+1)/c.width,(f+1)/c.height];});
  const pres=(a,b,t=0.015)=>a.every((v,i)=>Math.abs(v-b[i])<t);
  await tirer(.12,.12,.88,.88);const k1=await cadreVu();test('cadre tracé',pres(k1,[.12,.12,.88,.88]),k1);
  await tirer(.88,.5,.8,.5);const k2=await cadreVu();test('cadre : poignée de côté',pres(k2,[.12,.12,.8,.88]),k2);
  await tirer(.12,.12,.15,.16);const k3=await cadreVu();test('cadre : poignée de coin',pres(k3,[.15,.16,.8,.88]),k3);
  await tirer(.4,.6,.45,.58);const k4=await cadreVu();test('cadre : déplacé',pres(k4,[.2,.14,.85,.86]),k4);
  await tirer(.2,.3,.13,.3);const k5=await cadreVu();test('cadre : côté pris hors poignée',pres(k5,[.13,.14,.85,.86]),k5);
  const versAp=(x,y)=>lieu(Ap,(x-k5[0])/(k5[2]-k5[0]),(y-k5[1])/(k5[3]-k5[1]));
  await p.mouse.click(...await versAp(.5,.815));await p.waitForTimeout(300);test('morceau effacé',await p.getByRole('button',{name:'Remettre les morceaux effacés'}).isVisible());
  await p.getByRole('button',{name:'Coller au dessin'}).click();await p.waitForTimeout(400);if(CAP)await p.screenshot({path:CAP+'/cadre.png'});
  await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(400);
  const co=await p.evaluate(()=>{const c=source.reglages.cadre;return [c.x0/source.l,c.y0/source.h,c.x1/source.l,c.y1/source.h];});test('cadre collé au dessin',pres(co,[.25,.25,.75,.7],0.0012),co);
  await p.evaluate(()=>reglerImage());await p.waitForTimeout(300);await p.getByRole('button',{name:'Remettre les morceaux effacés'}).click();await p.getByRole('button',{name:'Reprendre toute l’image'}).click();await p.waitForTimeout(200);await tirer(.12,.12,.88,.88);
  await p.getByRole('button',{name:'Coller au dessin'}).click();await p.waitForTimeout(300);await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(400);
  const c2=await p.evaluate(()=>{const c=source.reglages.cadre;return [c.x0/source.l,c.y0/source.h,c.x1/source.l,c.y1/source.h,source.reglages.effaces.length];});test('cadre collé, morceau remis',pres(c2.slice(0,4),[.25,.25,.75,.83],0.0012)&&c2[4]===0,c2);
  await p.evaluate(()=>{etat=normaliser(JSON.parse(window.garde));source=null;valider(true);});await p.waitForTimeout(400);
  // Images des cases, au doigt
  await p.click('#modePonts');await p.evaluate(()=>{window.garde=JSON.stringify(etat);});
  await p.evaluate(()=>{etat.panneau.h=780;etat.barres.nh=1;valider(true);});await p.waitForTimeout(500);
  await p.click('#modeCases');await p.waitForTimeout(500);
  const ouvrir=async n=>{const z=await p.evaluate(n=>{const q=res.tableaux.find(t=>t.n===n).r;return [(q[0]+q[2])/2,(q[1]+q[3])/2];},n);await toucher(z);};
  await ouvrir(2);const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.getByRole('button',{name:'Importer une image pour cette case'}).click()]);
  await fc.setFiles({name:'carre.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M20 20h60v60h-60z"/></svg>')});
  await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(600);
  const im1=await p.evaluate(()=>[etat.images.map(q=>q.n+q.nom).join(),etat.image.nom,etat.barres.passage]);test('case : image importée au doigt',im1[0]==='2carre.svg'&&im1[1]!=='carre.svg'&&im1[2]==='tableaux',im1);
  await ouvrir(2);test('case : image à régler',await p.getByRole('button',{name:'Régler cette image'}).count()===1);await p.getByLabel('Image de cette case').selectOption('0');await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(500);
  test('case : retour à l’image principale',await p.evaluate(()=>etat.images.length)===0);await p.click('#annuler');await p.waitForTimeout(400);test('case : annuler',await p.evaluate(()=>etat.images.length)===1);
  if(CAP)await p.screenshot({path:CAP+'/cases.png'});
  await p.click('#modeCases');await p.evaluate(()=>{etat=normaliser(JSON.parse(window.garde));valider(true);});await p.waitForTimeout(500);
  await p.reload();await p.waitForTimeout(400);test('image gardée après fermeture',await p.evaluate(()=>etat.motif.type==='image'&&etat.image.c.length>5&&res.trous.length>5));
  await p.evaluate(()=>{etat.panneau.l=300;valider();});await p.getByRole('button',{name:'Adapter le panneau à l’image'}).click();await p.waitForTimeout(400);test('panneau adapté',await p.evaluate(()=>etat.panneau.h)===300);
  // Recadrage et inversion
  await p.setInputFiles('#fichierImage',rep+'/essai.png');const cv=p.locator('dialog canvas').first();await cv.waitFor();await p.waitForTimeout(300);const bx=await cv.boundingBox(),q=Math.min(bx.width,bx.height),ox=bx.x+(bx.width-q)/2,oy=bx.y+(bx.height-q)/2;
  await p.mouse.move(ox+q*.52,oy+q*.02);await p.mouse.down();await p.mouse.move(ox+q*.97,oy+q*.47,{steps:3});await p.mouse.up();await p.waitForTimeout(500);await p.getByLabel('Inverser').check();await p.waitForTimeout(400);
  await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(600);
  const rc=await p.evaluate(()=>[etat.image.c.length,Math.abs(aireMm(etat.image.c.reduce((m,c)=>c.length>m.length?c:m,[]).reduce((r,v,i,a)=>i%2?r:[...r,[v,a[i+1]]],[])))/etat.image.l/etat.image.h]);
  test('recadrage et inversion',rc[0]===2,rc);
  fs.rmSync(rep,{recursive:true});
  }
  if(PARTIE==='planche'){
  await p.evaluate(()=>{window.garde=JSON.stringify(etat);});
  // Planche de plusieurs images : séparation, choix, une image par case
  {const bt=n=>p.getByRole('button',{name:n}).last(),pl=(nom,x)=>({name:nom+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">${x}</svg>`)});
   const six=(fond,bois,trait)=>pl('six',`<rect width="640" height="440" fill="${fond}"/>`+[0,1,2,3,4,5].map(i=>`<g transform="translate(${20+i%3*205} ${20+(i>2?205:0)})"><path d="M0 0h190v190h-190z" fill="${bois}"/><path d="M10 10h170v170h-170z" fill="${trait}"/><path d="M${40+i*8} 9h30v172h-30z" fill="${bois}"/></g>`).join(''));
   const ouvrir=async f=>{await p.evaluate(()=>{etat.motif.type='image';valider(true);});const [fc]=await Promise.all([p.waitForEvent('filechooser'),bt('Découper une planche d’images').click()]);await fc.setFiles(f);await p.waitForTimeout(500);};
   const vu=()=>p.evaluate(()=>{const I=etat.images;return {n:I.map(q=>q.n),c:I.map(q=>q.c.length),r:I.map(q=>q.l/q.h),x:I.map(q=>{const X=q.c.flatMap(c=>c.filter((_,i)=>i%2===0));return Math.min(...X.filter(v=>v>q.l*0.05))/q.l;}),b:[etat.barres.nh,etat.barres.nv,etat.barres.passage],h:etat.panneau.h,cases:res.tableaux.length,t:res.tombent.length};});
   await p.evaluate(()=>{etat.panneau.l=400;etat.barres.nh=etat.barres.nv=0;etat.images=[];valider(true);});await ouvrir(six('#111','#fff','#111'));
   test('planche : fond foncé, bois en blanc',await p.getByLabel('Le bois est en blanc').isChecked());if(CAP)await p.screenshot({path:CAP+'/planche.png'});
   await bt('✓ Valider').click();await p.waitForTimeout(700);const a=await vu();
   test('planche : six images, six cases',a.n.join()==='1,2,3,4,5,6'&&a.cases===6&&a.b.join()==='5,0,tableaux'&&a.t===0,JSON.stringify(a));
   test('planche : cadre enlevé et ordre de lecture',a.r.every(v=>Math.abs(v-1)<0.02)&&a.x.every((v,i)=>Math.abs(v-(30+i*8)/170)<0.02),JSON.stringify(a.x));
   // Fond blanc, et seulement 4 images sur 6 : la 2 et la 5 sont enlevées
   await ouvrir(six('#fff','#111','#fff'));test('planche : fond clair, bois en noir',!await p.getByLabel('Le bois est en blanc').isChecked());
   const toucher=async(x,y)=>{const c=p.getByLabel('Planche, touche');await c.evaluate(e=>e.scrollIntoView({block:'center'}));const z=await c.boundingBox(),k=Math.min(z.width/640,z.height/440);await p.mouse.click(z.x+z.width/2+(x-320)*k,z.y+z.height/2+(y-220)*k);};
   await toucher(320,115);await toucher(320,320);await bt('✓ Valider').click();await p.waitForTimeout(700);const b=await vu();
   test('planche : quatre images gardées',b.cases===4&&b.n.length===4&&b.x.every((v,i)=>Math.abs(v-(30+[0,2,3,5][i]*8)/170)<0.02),JSON.stringify(b));
   // Grille déjà prête de 2 x 2 : gardée ; image d'une case réglable ensuite
   await p.evaluate(()=>{etat.barres.nh=etat.barres.nv=1;etat.images=[];valider(true);});await ouvrir(six('#fff','#111','#fff'));await bt('Tout enlever').click();await bt('✓ Valider').click();
   test('planche vide refusée',await p.getByRole('heading',{name:'Découper une planche'}).count()===1);
   for(const [x,y] of [[115,115],[320,115],[525,115],[115,320]])await toucher(x,y);await bt('✓ Valider').click();await p.waitForTimeout(600);const d=await vu();test('planche : grille existante gardée',d.b[0]===1&&d.b[1]===1&&d.n.length===4,JSON.stringify(d.b));
   // Fusion de plusieurs images de la planche avant de valider
   {const fus=async L=>{await bt('Fusionner des images').click();for(const [x,y] of L)await toucher(x,y);await p.waitForTimeout(100);await bt(`Placer les ${L.length} images`).click();await p.waitForTimeout(500);},texte=()=>p.evaluate(()=>[...document.querySelectorAll('dialog .dcorps')].pop().textContent);
    await p.evaluate(()=>{etat.barres.nh=etat.barres.nv=0;etat.images=[];valider(true);});await ouvrir(six('#fff','#111','#fff'));
    await bt('Fusionner des images').click();await bt('Annuler la fusion').click();test('planche : fusion annulée sans rien changer',/6 case/.test(await texte()));
    await fus([[320,115],[115,115]]);test('planche : fenêtre de placement',await p.getByRole('heading',{name:'Fusionner deux images'}).count()===1);if(CAP)await p.screenshot({path:CAP+'/planche-fusion1.png'});
    await bt('✓ Valider').click();await p.waitForTimeout(300);test('planche : cinq cases après fusion de deux',/6 image\(s\) gardée\(s\) : 5 case/.test(await texte()));if(CAP)await p.screenshot({path:CAP+'/planche-fusion2.png'});
    await fus([[525,115],[115,320],[320,320]]);await bt('Centrer sur les autres').click();await p.getByRole('button',{name:'Annuler et fermer'}).last().click();test('planche : ✕ garde les choix',await bt('Placer les 3 images').isVisible());
    await bt('Placer les 3 images').click();await p.waitForTimeout(300);await bt('✓ Valider').click();await p.waitForTimeout(300);
    await bt('Case 1 : replacer').click();await p.waitForTimeout(300);await bt('✓ Valider').click();await p.waitForTimeout(300);
    await bt('✓ Valider').click();await p.waitForTimeout(800);const g=await vu();   // 2 images côte à côte, 3 images côte à côte, 1 seule
    test('planche : fusions de deux et de trois, trois cases',g.cases===3&&g.n.join()==='1,2,3'&&g.t===0&&Math.abs(g.r[0]-60/170)<0.02&&Math.abs(g.r[1]-90/170)<0.02&&Math.abs(g.r[2]-1)<0.02,JSON.stringify(g));
    await ouvrir(six('#fff','#111','#fff'));await fus([[115,115],[320,115]]);await bt('✓ Valider').click();await p.waitForTimeout(300);await bt('Séparer les fusions').click();test('planche : fusion séparée',/6 case/.test(await texte()));
    await bt('Tout enlever').click();await fus([[115,115],[320,115]]);await bt('✓ Valider').click();await p.waitForTimeout(300);await bt('✓ Valider').click();await p.waitForTimeout(400);
    test('planche : une seule fusion devient l’image principale',await p.getByRole('heading',{name:'Régler l’image',exact:true}).count()===1);await bt('✓ Valider').click();await p.waitForTimeout(500);test('planche : image principale posée',await p.evaluate(()=>/ \+ /.test(etat.image.nom)&&etat.image.c.length>0));}
   await p.evaluate(()=>{etat.barres.nh=etat.barres.nv=0;etat.images=[];valider(true);});await ouvrir(six('#fff','#111','#fff'));await toucher(115,115);await toucher(320,115);await p.getByLabel('Une plaque séparée par image').check();await bt('✓ Valider').click();await p.waitForTimeout(700);
   const pls=await p.evaluate(()=>[etat.plaques.nx,etat.plaques.ny,etat.images.length,res.positions.length,res.plaques.length,etat.panneau.h]);test('planche : plaques séparées',pls.join()==='1,4,4,4,4,1600',pls);
   await ouvrir(six('#fff','#111','#fff'));await p.getByLabel('Une plaque séparée par image').uncheck();await bt('✓ Valider').click();await p.waitForTimeout(700);test('planche : retour à une grande planche',await p.evaluate(()=>!etat.plaques.actif&&etat.images.length===6&&res.tableaux.length===6&&!res.plaques));
   // Cadres tracés à la main : même taille, coin choisi, déplacement, suppression
   {const toile=p.getByLabel('Planche, touche'),geste=async(a,b,cap)=>{await toile.evaluate(e=>e.scrollIntoView({block:'center'}));const z=await toile.boundingBox(),k=Math.min(z.width/640,z.height/440),P=([x,y])=>[z.x+z.width/2+(x-320)*k,z.y+z.height/2+(y-220)*k];await p.mouse.move(...P(a));await p.mouse.down();await p.mouse.move(...P(b),{steps:4});if(cap&&CAP)await p.screenshot({path:CAP+'/'+cap});await p.mouse.up();await p.waitForTimeout(60);},texte=()=>p.evaluate(()=>[...document.querySelectorAll('dialog .dcorps')].pop().textContent);
    const cadres=()=>p.evaluate(()=>[1,2,3,4,5,6].map(n=>{const s=sourcesCases.get(n);if(!s)return null;const c=s.reglages.cadre,k=640/s.l;return [c.x0,c.y0,c.x1-c.x0,c.y1-c.y0].map(v=>v*k);}).filter(Boolean)),pres=(a,b,t=3)=>a.length===b.length&&a.every((r,i)=>r.every((v,j)=>Math.abs(v-b[i][j])<t));
    await p.evaluate(()=>{etat.barres.nh=etat.barres.nv=0;etat.images=[];valider(true);});await ouvrir(six('#111','#fff','#111'));await bt('Découper moi-même').click();await p.getByLabel('Placer les autres cadres').uncheck();
    await geste([22,22],[24,24]);test('à la main : simple toucher sans cadre expliqué',/Glisse le doigt/.test(await p.locator('#info').textContent()));
    await geste([20,20],[210,210],'main1.png');await geste([225,20],[225,20]);await bt('◢ Bas droit').click();await geste([610,190],[620,210]);await p.getByLabel('Agrandir les dessins').uncheck();test('à la main : trois cadres',/3 image\(s\) gardée\(s\) : 3 case/.test(await texte()));
    await geste([525,115],[535,115]);await geste([525,115],[515,115]);await geste([630,430],[639,439]);await bt('Supprimer ce cadre').click();test('à la main : cadre supprimé',/3 image\(s\)/.test(await texte()));
    if(CAP)await p.screenshot({path:CAP+'/main2.png'});await bt('✓ Valider').click();await p.waitForTimeout(700);
    const c1=await cadres(),i1=await p.evaluate(()=>etat.images.map(q=>[q.l,q.h].join('x')));test('à la main : même taille et bon coin',pres(c1,[[20,20,190,190],[225,20,190,190],[430,20,190,190]])&&c1.every(r=>Math.abs(r[2]-c1[0][2])<1e-6&&Math.abs(r[3]-c1[0][3])<1e-6)&&new Set(i1).size===1,[JSON.stringify(c1),i1]);
    // Un coin tiré agrandit tous les cadres ; les flèches décalent ; la case décochée libère les tailles
    await ouvrir(six('#111','#fff','#111'));await bt('Découper moi-même').click();await p.getByLabel('Placer les autres cadres').uncheck();await geste([20,20],[160,160]);await bt('◤ Haut gauche').click();await geste([225,225],[225,225]);await geste([365,365],[415,415]);for(let i=0;i<4;i++)await bt('Décaler à droite').click();
    await p.getByLabel('Même taille pour tous').uncheck();await geste([430,20],[500,120]);await bt('Cadres terminés').click();await bt('✓ Valider').click();await p.waitForTimeout(700);const c2=await cadres();test('à la main : tous agrandis, puis taille libre',pres(c2,[[20,20,190,190],[225+4*640/900,225,190,190],[430,20,70,100]],4),JSON.stringify(c2));
    // Un cadre ne sort jamais de l'image ; un seul cadre devient l'image principale
    await ouvrir(six('#111','#fff','#111'));await bt('Découper moi-même').click();await p.getByLabel('Placer les autres cadres').uncheck();await geste([20,20],[210,210]);await bt('◤ Haut gauche').click();await geste([600,400],[630,430]);await p.getByLabel('Agrandir les dessins').uncheck();await bt('✓ Valider').click();await p.waitForTimeout(700);const c3=await cadres();test('à la main : cadre gardé dans l’image',pres(c3,[[20,20,190,190],[450,250,190,190]],4),JSON.stringify(c3));
    await ouvrir(six('#111','#fff','#111'));await bt('Découper moi-même').click();await p.getByLabel('Placer les autres cadres').uncheck();await geste([225,20],[415,210]);await bt('✓ Valider').click();await p.waitForTimeout(400);test('à la main : un seul cadre, image principale',await p.getByRole('heading',{name:'Régler l’image',exact:true}).count()===1);await bt('✓ Valider').click();await p.waitForTimeout(400);
    // Agrandir : même recadrage pour chaque couche, donc décalages entre couches gardés ; plaque à la taille voulue
    const couches=pl('couches','<rect width="640" height="440" fill="#222"/>'+[['M60 60h60v80h-60z'],['M80 90h50v30h-50z']].map((d,i)=>`<g transform="translate(${20+i*300} 20)"><path d="M0 0h200v200h-200z" fill="#fff"/><path d="${d}" fill="#222"/></g>`).join(''));
    const boites=()=>p.evaluate(()=>etat.images.map(q=>{const c=q.c.filter(c=>{const X=c.filter((_,i)=>i%2===0);return Math.max(...X)-Math.min(...X)<q.l*0.97;})[0],X=c.filter((_,i)=>i%2===0),Y=c.filter((_,i)=>i%2);return [Math.min(...X)/q.l,1-Math.max(...Y)/q.h,(Math.max(...X)-Math.min(...X))/q.l];}));
    for(const grand of [true,false]){
      await p.evaluate(()=>{etat.plaques.actif=false;etat.barres.nh=etat.barres.nv=0;etat.images=[];valider(true);});await ouvrir(couches);await bt('Découper moi-même').click();await p.getByLabel('Placer les autres cadres').uncheck();await geste([20,20],[220,220]);await bt('◤ Haut gauche').click();await geste([320,20],[320,20]);
      await p.getByLabel('Agrandir les dessins').setChecked(grand);test('plaque : taille cachée si inutile',!await p.getByLabel('Largeur de chaque plaque').isVisible());await p.getByLabel('Une plaque séparée par image').check();await p.getByLabel('Largeur de chaque plaque').fill('20');await bt('✓ Valider').click();test('plaque : taille refusée sans rien changer',await p.evaluate(()=>!etat.plaques.actif&&etat.plaques.l!==20));
      await p.getByLabel('Largeur de chaque plaque').fill('300');await p.getByLabel('Hauteur de chaque plaque').fill('350');if(CAP&&grand)await p.screenshot({path:CAP+'/agrandir.png'});await bt('✓ Valider').click();await p.waitForTimeout(700);
      const B=await boites(),z=grand?78:200,k=await p.evaluate(()=>[etat.plaques.l,etat.plaques.h,etat.images.length,res.plaques.length]);
      test('couches : agrandies ensemble, '+grand,k.join()==='300,350,2,2'&&Math.abs((B[1][0]-B[0][0])*z-20)<1.5&&Math.abs(B[0][2]*z-60)<1.5,[k,JSON.stringify(B)]);
      const v=await p.evaluate(()=>res.plaques.map(({r})=>JSON.stringify(r.trous.filter(t=>t.type!=='motif').map(t=>t.nominal.map(q=>q.map(x=>Math.round(x*10)))))));test('couches : mêmes trous de vis',v[0]===v[1]&&v[0].length>20,v.map(x=>x.slice(0,80)));
    }
    await ouvrir(couches);await bt('Découper moi-même').click();await p.getByLabel('Placer les autres cadres').uncheck();await geste([20,20],[220,220]);await bt('◤ Haut gauche').click();await geste([320,20],[320,20]);await p.getByLabel('Monter en lightbox (').check();test('planche en lightbox : réglages de plaque cachés',!await p.getByLabel('Une plaque séparée par image').isVisible()&&!await p.getByLabel('Largeur de chaque plaque').isVisible());await bt('✓ Valider').click();await p.waitForTimeout(700);
    const lb=await p.evaluate(()=>[mode,etat.lightbox.actif,etat.lightbox.n,etat.images.length,res.feuilles.length,res.bloque]);test('planche en lightbox',lb.join()==='lightbox,true,2,2,1,false',lb);await p.evaluate(()=>{quitterLightbox();valider(true);});await p.waitForTimeout(300);
    await p.evaluate(()=>{etat.plaques.actif=false;etat.plaques.l=etat.plaques.h=400;etat.images=[];etat.barres.nh=etat.barres.nv=0;etat.panneau.l=400;valider(true);});
    // Fusion de cadres faits à la main, puis retour à la recherche automatique
    await ouvrir(six('#111','#fff','#111'));await bt('Découper moi-même').click();await p.getByLabel('Placer les autres cadres').uncheck();await geste([20,20],[210,210]);await bt('◤ Haut gauche').click();await geste([225,20],[225,20]);await geste([430,20],[430,20]);await bt('Fusionner des images').click();await geste([115,115],[115,115]);await geste([320,115],[320,115]);await bt('Placer les 2 images').click();await p.waitForTimeout(400);await bt('✓ Valider').click();await p.waitForTimeout(300);test('à la main : fusion',/3 image\(s\) gardée\(s\) : 2 case/.test(await texte()));
    await bt('Recherche automatique').click();test('à la main : retour à l’automatique',/6 case/.test(await texte())&&await bt('Découper moi-même').isVisible());await bt('Annuler et fermer').click();}
   // Les autres cadres se placent tout seuls, les flèches déplacent d'un point
   {const toile=p.getByLabel('Planche, touche'),geste=async(a,b)=>{await toile.evaluate(e=>e.scrollIntoView({block:'center'}));const z=await toile.boundingBox(),k=Math.min(z.width/640,z.height/440),P=([x,y])=>[z.x+z.width/2+(x-320)*k,z.y+z.height/2+(y-220)*k];await p.mouse.move(...P(a));await p.mouse.down();await p.mouse.move(...P(b),{steps:4});await p.mouse.up();await p.waitForTimeout(150);},texte=()=>p.evaluate(()=>[...document.querySelectorAll('dialog .dcorps')].pop().textContent);
    const cadres=()=>p.evaluate(()=>[1,2,3,4,5,6,7].map(n=>{const s=sourcesCases.get(n);if(!s)return null;const c=s.reglages.cadre,k=640/s.l;return [c.x0,c.y0,c.x1-c.x0,c.y1-c.y0].map(v=>v*k);}).filter(Boolean)),vide=()=>p.evaluate(()=>{etat.barres.nh=etat.barres.nv=0;etat.images=[];sourcesCases.clear();valider(true);}),pres=(a,b,t=3)=>a.length===b.length&&a.every((r,i)=>r.every((v,j)=>Math.abs(v-b[i][j])<t));
    const grille=[0,1,2,3,4,5].map(i=>[18+i%3*205,17+(i>2?205:0),194,195]);
    for(const [nom,f] of [['fond foncé',six('#111','#fff','#111')],['fond clair',six('#fff','#111','#fff')]]){
      await vide();await ouvrir(f);await bt('Découper moi-même').click();await geste([18,17],[212,212]);test('cadres tout seuls : six trouvés, '+nom,/6 image\(s\)/.test(await texte()),(await texte()).slice(0,200));if(CAP)await p.screenshot({path:CAP+'/seuls.png'});await p.getByLabel('Agrandir les dessins').uncheck();await bt('✓ Valider').click();await p.waitForTimeout(700);const c=await cadres();test('cadres tout seuls : bien placés, '+nom,pres(c,grille),JSON.stringify(c));}
    // Place irrégulière et image manquante : rien d'inventé
    await vide();await ouvrir(pl('libre','<rect width="640" height="440" fill="#eee"/>'+[[30,40],[270,20],[460,230]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path fill-rule="evenodd" d="M0 0h150v180h-150zM8 8h134v164h-134z"/><circle cx="${60+i*12}" cy="90" r="${30+i*6}"/></g>`).join('')));await bt('Découper moi-même').click();await geste([28,38],[182,222]);await p.getByLabel('Agrandir les dessins').uncheck();await bt('✓ Valider').click();await p.waitForTimeout(700);{const c=await cadres();test('cadres tout seuls : places irrégulières',pres(c,[[28,38,154,184],[268,18,154,184],[458,228,154,184]]),JSON.stringify(c));}
    // Décocher les enlève ; un cadre posé à peu près se cale ; flèches ; replacer
    await vide();await ouvrir(six('#111','#fff','#111'));await bt('Découper moi-même').click();await geste([18,17],[212,212]);await p.getByLabel('Placer les autres cadres').uncheck();test('cadres tout seuls : décocher les enlève',/1 image\(s\)/.test(await texte()));await p.getByLabel('Placer les autres cadres').check();test('cadres tout seuls : recocher les remet',/6 image\(s\)/.test(await texte()));
    await geste([525,115],[525,115]);await bt('Supprimer ce cadre').click();await bt('◤ Haut gauche').click();await geste([433,21],[433,21]);test('cadre supprimé puis reposé au doigt',/6 image\(s\)/.test(await texte()));
    await geste([115,320],[115,320]);for(let i=0;i<5;i++)await bt('Décaler vers le bas').click();{await bt('Décaler à droite').scrollIntoViewIfNeeded();const z=await bt('Décaler à droite').boundingBox();await p.mouse.move(z.x+20,z.y+20);await p.mouse.down();await p.waitForTimeout(1000);await p.mouse.up();}
    if(CAP)await p.screenshot({path:CAP+'/fleches.png'});await p.getByLabel('Agrandir les dessins').uncheck();await bt('✓ Valider').click();await p.waitForTimeout(700);{const c=await cadres(),u=640/900;test('cadre posé à peu près : calé',Math.abs(c[2][0]-428)<2&&Math.abs(c[2][1]-17)<2,JSON.stringify(c[2]));test('flèches : cinq petits pas',Math.abs(c[3][1]-222-5*u)<2.2&&Math.abs(c[4][1]-222)<2.2,JSON.stringify(c));test('flèches : appui long',c[3][0]-18>3*u&&c[3][0]-18<16*u,c[3][0]);}
    await vide();await ouvrir(six('#111','#fff','#111'));await bt('Découper moi-même').click();await geste([18,17],[212,212]);await geste([320,115],[330,125]);await bt('Replacer les autres cadres').click();test('replacer les autres',/6 image\(s\)/.test(await texte()));await bt('Annuler et fermer').click();}
   // Images collées sans séparation : colonnes et lignes à la main
   await ouvrir(pl('colle','<rect width="640" height="440" fill="#fff"/><path d="M0 0L640 440M640 0L0 440M0 5H640M0 435H640" stroke="#000" stroke-width="12"/>'));await p.getByLabel('Colonnes',{exact:true}).last().selectOption('4');await p.getByLabel('Lignes',{exact:true}).last().selectOption('1');await bt('✓ Valider').click();await p.waitForTimeout(600);
   const e=await vu();test('planche : grille à la main',e.n.length===4&&e.r.every(v=>v<0.6),JSON.stringify(e));
   await p.evaluate(()=>{etat=normaliser(JSON.parse(window.garde));source=null;sourcesCases.clear();valider(true);});await p.waitForTimeout(400);}
  }
  if(PARTIE.startsWith('barres')){
  const long=PARTIE==='barres-long',C=[];
  for(const type of ['lames','hexagones','vagues'])for(const passage of ['gravure','cachee','ecartee'])for(const [entiers,nv,nh,style] of long?[[true,1,3,'hachures'],[false,0,2,'contour']]:[[true,1,0,'hachures'],[false,1,1,'contour'],[false,2,1,'hachures'],[false,0,1,'plein']])
    if(passage==='gravure'||style!=='plein')C.push({type,passage,entiers,nv,nh,style});
  if(long)C.push({type:'lames',passage:'gravure',entiers:true,nv:1,nh:1,style:'hachures',longueur:900},{type:'hexagones',passage:'gravure',entiers:true,nv:1,nh:1,style:'hachures',origine:'centre',sens:'tirer'});
  for(const c of C){
    const n=JSON.stringify(c),r=await p.evaluate(([c,long])=>{
      const mk=()=>{const e=etatDepart();if(long){e.panneau.l=400;e.panneau.h=2440;}e.motif.type=c.type;e.motif.entiers=c.entiers;e.motif.finesse=0;if(c.type==='hexagones')e.hexagones.taille=50;if(c.longueur)e.lames.longueur=c.longueur;if(c.origine)e.machine.origine=c.origine;if(c.sens)e.reprises.sens=c.sens;
        e.panneau.trous=false;Object.assign(e.barres,{nv:c.nv,nh:c.nh,passage:c.passage,style:c.style});return e;};
      const e=mk(),t=performance.now(),r=calculer(e),ms=performance.now()-t;
      // Référence sans barres ; pour « écartée », feuille réduite de la largeur des bandes
      const s=mk();s.barres.nv=s.barres.nh=0;if(c.passage==='ecartee'){s.panneau.l-=40*c.nv;s.panneau.h-=40*c.nh;}
      const z=calculer(s),a=l=>l.reduce((x,t)=>x+t.aire,0);
      return {ms,l:e.panneau.l,h:e.panneau.h,hz:r.horsZone,al:r.alertes.map(x=>x.texte),trous:r.trous.map(t=>({n:t.nominal,c:t.coupe,g:!!t.grand})),grav:r.gravures.map(g=>({n:g.nominal,t:g.traits})),aire:a(r.trous),ref:a(z.trous),refs:z.trous.map(t=>t.nominal),dureeG:r.mesures.dureeG,
        pos:r.positions.map((q,i)=>({f:fichierPosition(e,r,i,'coupe'),z:q.zero,k:q.croix})),dxf:dxf(e,r),mil:milieux(e)};},[c,long]);
    test('possible '+n,!r.hz,r.hz);test('trous '+n,r.trous.length>3,r.trous.length);
    test('relecture '+n,r.pos.every(q=>!q.f.defauts.length),r.pos.map(q=>q.f.defauts).join());
    // Aucun trou devant une barre (tube + 5 mm de chaque côté)
    const dans=r.trous.some(t=>{const b=boite(t.n);return r.mil.v.some(m=>b[2]>m-20+.002&&b[0]<m+20-.002)||r.mil.h.some(m=>b[3]>m-20+.002&&b[1]<m+20-.002);});
    test('rien de découpé devant les barres '+n,!dans);
    // Surfaces : rien de perdu, rien en trop
    const ag=r.grav.reduce((x,g)=>x+aire(g.n),0),tol=r.ref*0.002+2;
    if(c.passage==='gravure')test('découpe + gravure = dessin complet '+n,Math.abs(r.aire+ag-r.ref)<tol,[r.aire,ag,r.ref]);
    if(c.passage==='ecartee')test('écartée : image complète '+n,Math.abs(r.aire-r.ref)<tol&&!r.grav.length,[r.aire,r.ref]);
    if(c.passage==='cachee')test('cachée : partie du dessin masquée '+n,r.aire<r.ref-tol&&!r.grav.length,[r.aire,r.ref]);
    // G-code
    let lg=0,coupes=0,mal=0,dehors=0;const attendu=r.trous.reduce((x,t)=>x+(t.g?0:t.c.length),0);
    const pip=(q,P)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;};
    r.pos.forEach((q,pi)=>{const g=lireNc(q.f.texte);let coupe=false;if(g.pire||g.fin!=='M5')dehors++;
      g.boucles.forEach((b,bi)=>{
        if(b.S===150){if(coupe)mal++;for(let i=1;i<b.length;i++)lg+=Math.hypot(b[i][0]-b[i-1][0],b[i][1]-b[i-1][1]);
          // Un trait sur sept : son milieu est devant une barre et dans le dessin
          if(bi%7===0&&c.style!=='contour'){const m=[(b[0][0]+b[1][0])/2+q.z[0],(b[0][1]+b[1][1])/2+q.z[1]];
            if(!(r.mil.v.some(x=>Math.abs(m[0]-x)<=20.001)||r.mil.h.some(y=>Math.abs(m[1]-y)<=20.001)))dehors++;if(!r.refs.some(P=>pip(m,P)))dehors++;}}
        else if(b.S===900){coupe=true;if(b[0].join()===b[b.length-1].join())coupes++;}
        else if(b.S!==100)mal++;
      });});
    test('gravure avant découpe, à la bonne place '+n,!mal&&!dehors,[mal,dehors]);
    test('chaque trou découpé une fois '+n,coupes===attendu,[coupes,attendu]);
    const lt=r.grav.reduce((x,g)=>x+g.t.reduce((y,u)=>y+u.slice(1).reduce((w,b,i)=>w+Math.hypot(b[0]-u[i][0],b[1]-u[i][1]),0),0),0);
    test('toute la gravure, une seule fois '+n,Math.abs(lt-lg)<=lt*0.002+0.5&&(c.passage==='gravure')===(lg>0),[lt,lg]);
    const gb=r.grav.map(g=>boite(g.n));test('croix hors de la gravure '+n,r.pos.every(q=>q.k.every(z=>!r.grav.some((g,i)=>z[0]>gb[i][0]&&z[0]<gb[i][2]&&z[1]>gb[i][1]&&z[1]<gb[i][3]&&pip(z,g.n)))));
    test('DXF '+n,(r.dxf.match(/^POLYLINE\r\n8\r\nGRAVURE_MOTIF/gm)||[]).length===r.grav.length);
    test('rapide '+n,r.ms<2500,r.ms);
  }
  }
  if(PARTIE==='interface'){
  // 2. Cas limites
  const lim=await p.evaluate(()=>{const f=(g)=>{const e=etatDepart();g(e);const r=calculer(e);return {b:r.bloque,h:!!r.horsZone,n:r.trous.length,a:r.alertes.map(x=>x.texte)};};
    return {large:f(e=>{e.panneau.h=400;e.panneau.l=2440;}),fin:f(e=>{e.hexagones.taille=2;e.hexagones.matiere=.5;e.motif.echelle=10;}),bord:f(e=>{e.panneau.retrait=2;}),
      marges:f(e=>{e.panneau.mh=e.panneau.mb=200;}),centre:f(e=>{e.machine.origine='centre';e.decoupe.kerf=.5;}),mini:f(e=>{e.panneau.l=e.panneau.h=20;}),
      kerf:f(e=>{e.hexagones.taille=2;e.motif.echelle=20;e.hexagones.matiere=30;e.decoupe.kerf=.5;}),rond:f(e=>{e.panneau.rayon=500;e.motif.entiers=false;e.panneau.trous=false;})};});
  test('panneau couché refusé',lim.large.h&&lim.large.a.some(t=>/Hauteur/.test(t)));test('motif trop fin refusé',lim.fin.b);test('fixation au bord refusée',lim.bord.b);test('marges trop grandes',!lim.marges.b&&lim.marges.n===4);
  test('390 au centre accepté',!lim.centre.h);test('mini panneau sans plantage',lim.mini.b);test('trous plus fins que le trait signalés',lim.kerf.a.some(t=>/plus fin/.test(t)));test('panneau rond',lim.rond.n>20&&!lim.rond.b);
  const norm=await p.evaluate(()=>{const e=normaliser({panneau:{l:'x',h:1e9},motif:{type:'pirate'},matieres:[{nom:'<b>',puissance:1}]});return [e.panneau.l,e.panneau.h,e.motif.type,e.matieres.length];});
  test('sauvegarde abîmée réparée',norm.join()==='390,3000,hexagones,14',norm);

  // Réglages de départ : bords déjà coupés, coins droits
  const dep=await p.evaluate(()=>{const e=etatDepart(),r=calculer(e);return {nc:gcode(e,r),v:gcodeVide(e,r),d:dxf(e,r),n:r.trous.length,c:r.contour.length,relu:[...fichierPosition(e,r,0,'coupe').defauts,...fichierPosition(e,r,0,'vide').defauts]};});
  const gd=lireNc(dep.nc),bv=boite(lireNc(dep.v).boucles[0]);
  test('départ : trous seulement',gd.boucles.length===dep.n&&!/Contour/.test(dep.nc)&&!dep.relu.length&&gd.fin==='M5'&&gd.pire===0);
  test('départ : coins droits, contour à vide sur le bord exact',dep.c===4&&bv.join()==='0,0,390,390',bv);
  test('départ : DXF sans contour',!/8\r\nCONTOUR_EXT/.test(dep.d));
  await p.evaluate(()=>{const e=etatDepart();e.version=1;e.machine.bords=false;e.panneau.rayon=5;e.nom='Ancien';localStorage.setItem(CLE,JSON.stringify(e));});
  await p.reload();await p.waitForTimeout(200);
  test('ancien projet mis à jour',await p.evaluate(()=>etat.nom==='Ancien'&&etat.machine.bords&&etat.panneau.rayon===0));
  await p.evaluate(()=>{etat.nom='Panneau';valider();});await p.reload();await p.waitForTimeout(200);

  // 3. Interface : saisie, annuler, refaire, enregistrement
  const val=ch=>p.evaluate(c=>lire(etat,c),ch);
  await p.fill('#c-panneau-l','300,5');await p.keyboard.press('Enter');await p.waitForTimeout(150);test('virgule acceptée',await val('panneau.l')===300.5);
  await p.click('#annuler');test('annuler',await val('panneau.l')===390);await p.click('#refaire');test('refaire',await val('panneau.l')===300.5);
  await p.fill('#c-panneau-l','abc');await p.keyboard.press('Enter');test('texte refusé',await val('panneau.l')===300.5&&await p.inputValue('#c-panneau-l')==='300,5');
  await p.fill('#c-panneau-h','200');await p.getByLabel('Augmenter Marge haut').click();
  test('appui direct après saisie',await val('panneau.h')===200&&await val('panneau.mh')===21&&await val('panneau.md')===21);
  await p.reload();await p.waitForTimeout(200);test('enregistrement automatique',await val('panneau.h')===200);
  await p.getByLabel('Format').selectOption('390 x 390');
  // 4. Fichiers
  await p.getByText('Fichiers',{exact:true}).click();await p.getByText('Machine',{exact:true}).click();
  const recevoir=async(b,confirme=true)=>{await p.getByRole('button',{name:b,exact:true}).click();const [d]=await Promise.all([p.waitForEvent('download'),confirme?p.getByRole('button',{name:'✓ Valider'}).click():null]);return d;};
  await p.getByRole('button',{name:'G-code découpe'}).click();if(CAP)await p.screenshot({path:CAP+'/fenetre.png'});await p.getByLabel('Annuler et fermer').click();test('croix ferme',await p.locator('dialog').count()===0);
  const f1=await recevoir('G-code découpe');test('nom .nc',f1.suggestedFilename()==='Panneau.nc',f1.suggestedFilename());
  test('ASCII',/^[\x00-\x7f]*$/.test(fs.readFileSync(await f1.path(),'utf8')));
  const f2=await recevoir('Contour à vide');test('nom vide',f2.suggestedFilename()==='Panneau_contour_a_vide.nc');
  const f3=await recevoir('DXF');if(CAP)await f3.saveAs(CAP+'/essai.dxf');
  const js=p.waitForEvent('download');await p.getByRole('button',{name:'Sauvegarder (JSON)'}).click();const fj=await js;const chemin=path.join(CAP||require('os').tmpdir(),'essai.json');await fj.saveAs(chemin);
  await p.getByRole('button',{name:'Nouveau projet'}).last().click();await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(600);test('nouveau',await val('panneau.mh')===20);
  await p.setInputFiles('#fichier',chemin);await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(600);test('ouvrir JSON',await val('panneau.mh')===21);
  await p.getByRole('button',{name:'Nouvelle matière'}).click();await p.getByLabel('Nom de la matière').fill('Peuplier');await p.keyboard.press('Enter');test('nouvelle matière',await val('decoupe.matiere')==='Peuplier');
  await p.getByLabel('Augmenter Puissance',{exact:true}).click();await p.getByRole('button',{name:'Enregistrer dans cette matière'}).click();test('matière enregistrée',await p.evaluate(()=>etat.matieres.find(m=>m.nom==='Peuplier').puissance)===95);
  await p.getByLabel('Format').selectOption('400 x 2440');await p.waitForTimeout(400);await p.getByText('Reprises',{exact:true}).last().click();
  test('tableau de marche : 7 positions',await p.locator('#marche .fichiers').count()===7);
  await p.getByLabel('Position 1 faite').check();await p.waitForTimeout(400);test('case « fait »',await p.getByLabel('Position 1 faite').isChecked());
  const c2=p.locator('#marche .fichiers').nth(1);await c2.getByText('Contrôle').click();if(CAP)await p.screenshot({path:CAP+'/controle.png'});
  const [fc]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'✓ Valider'}).click()]);test('nom contrôle',fc.suggestedFilename()==='Panneau_pos2_sur_7_controle.nc',fc.suggestedFilename());
  const recus=[];p.on('download',d=>recus.push(d.suggestedFilename()));await p.getByRole('button',{name:'Tous les fichiers des positions'}).click();await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForTimeout(8000);
  test('tous les fichiers',recus.length===14&&recus[0]==='Panneau_pos1_sur_7_cadre.nc'&&recus.includes('Panneau_pos7_sur_7.nc'),recus);
  await p.locator('#c-hexagones-taille').fill('32');await p.keyboard.press('Enter');await p.waitForTimeout(500);test('travail changé signalé',await p.getByText('Le travail a changé').isVisible()&&!await p.getByLabel('Position 1 faite').isChecked());
  await p.click('#annuler');await p.waitForTimeout(500);test('annuler rend les cases « fait »',await p.getByLabel('Position 1 faite').isChecked());
  // Barres
  await p.getByLabel('Augmenter Barres verticales').click();await p.getByLabel('Augmenter Barres horizontales').click();await p.waitForTimeout(500);
  test('barres : gravure par défaut',await p.evaluate(()=>res.gravures.length>0&&res.mesures.dureeG>0));
  await p.getByLabel('Barres réparties régulièrement').uncheck();test('positions à la main',await p.inputValue('#c-barres-v1')==='200'&&await p.inputValue('#c-barres-h1')==='1220'&&!await p.locator('#c-barres-v2').isVisible());
  await p.fill('#c-barres-v1','150');await p.keyboard.press('Enter');await p.waitForTimeout(500);test('barre déplacée',await p.evaluate(()=>res.barres[0][0]===135));
  for(const v of ['cachee','ecartee']){await p.getByLabel('Devant une barre').selectOption(v);await p.waitForTimeout(400);test('sans gravure '+v,await p.evaluate(()=>!res.gravures.length)&&!await p.getByLabel('Style de gravure').isVisible());}
  await p.locator('#c-barres-nv').fill('0');await p.keyboard.press('Enter');await p.locator('#c-barres-nh').fill('0');await p.keyboard.press('Enter');await p.waitForTimeout(400);test('sans barre, options masquées',!await p.getByLabel('Devant une barre').isVisible());
  // Explications
  const muets=await p.evaluate(()=>[...Object.entries(CHAMPS).filter(([,c])=>!c[6]),...Object.entries(CHOIX).filter(([,c])=>!c[2]),...Object.entries(COCHES).filter(([,c])=>!c[1])].map(x=>x[0]));test('une explication par réglage',!muets.length,muets);
  await p.click('#aide');test('explications masquées',await p.locator('.aide:visible').count()===0);await p.click('#aide');test('explications affichées',await p.locator('.aide:visible').count()>10);
  // Grille, SVG, rapport
  await p.locator('summary',{hasText:'Grilles de test'}).click();await p.getByRole('button',{name:'G-code de la grille'}).click();const [fg]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'✓ Valider'}).click()]);
  const gg=lireNc(fs.readFileSync(await fg.path(),'utf8')),car=gg.boucles.filter(b=>b.length===5);
  test('grille : 25 carrés, bonnes puissances',car.length===25&&gg.pire===0&&gg.fin==='M5'&&[500,630,750,880,1000].every(s=>car.filter(b=>b.S===s).length===5),car.map(b=>b.S).join());
  await p.getByRole('button',{name:'SVG',exact:true}).click();const [fs2]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'✓ Valider'}).click()]);if(CAP)await fs2.saveAs(CAP+'/essai.svg');
  const sv=await p.evaluate(t=>{const d=new DOMParser().parseFromString(t,'image/svg+xml'),n=i=>d.getElementById(i).children.length;return [d.querySelector('parsererror')?1:0,d.documentElement.getAttribute('height'),n('CONTOUR_EXT'),n('DECOUPES_INT'),n('PERCAGES'),n('GRAVURE_REPERES'),res.trous.length];},fs.readFileSync(await fs2.path(),'utf8'));
  test('SVG',sv[0]===0&&sv[1]==='2440mm'&&sv[2]===0&&sv[3]===sv[6]-4&&sv[4]===4&&sv[5]===24,sv);
  await p.getByRole('button',{name:'DXF',exact:true}).click();const [fd]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'✓ Valider'}).click()]);if(CAP)await fd.saveAs(CAP+'/essai2440.dxf');
  test('rapport',await p.evaluate(()=>{const t=rapport();return /POSITIONS/.test(t)&&/panneau.h = 2440/.test(t)&&/7 : t=/.test(t);}));
  await p.locator('#c-panneau-l').fill('2440');await p.keyboard.press('Enter');await p.locator('#c-panneau-h').fill('400');await p.keyboard.press('Enter');await p.waitForTimeout(400);
  await p.getByRole('button',{name:'G-code découpe'}).click();test('export refusé',await p.getByRole('heading',{name:'Export refusé'}).isVisible());await p.getByRole('button',{name:'✓ Valider'}).click();
  await p.getByLabel('Format').selectOption('390 x 390');
  }
  // 5. Tailles d'écran et gestes
  // Banque d'images : ajout, réglages gardés, tri, suppression, sauvegarde
  if(PARTIE==='banque'){
    const c=await nav.newContext({viewport:{width:393,height:786},hasTouch:true,acceptDownloads:true}),neuve=async()=>{const p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);await p.evaluate(()=>{etat.motif.type='image';valider(true);});await p.waitForTimeout(400);return p;};
    let p=await neuve();const bt=n=>p.getByRole('button',{name:n}).last(),ok=async()=>{await bt('✓ Valider').click();await p.waitForTimeout(350);},att=t=>p.waitForTimeout(t||300),dit=()=>p.locator('#info').textContent();
    const svg=(n,x)=>({name:n+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>${x}</svg>`)}),carre=svg('Carré','<path d="M20 20h60v60h-60z"/>'),rond=svg('rond','<circle cx="50" cy="50" r="30"/>'),tri=svg('triangle','<path d="M10 90h80L50 10z"/>');
    const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=300;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,300,300);x.fillStyle='#000';x.fillRect(60,60,180,180);return c.toDataURL().split(',')[1];}),'base64');
    await bt('Ma banque d’images').click();test('banque vide',/vide/.test(await p.locator('dialog .dcorps').textContent())&&!await bt('Supprimer des images').isVisible());
    await p.setInputFiles('#fichierBanque',[carre,rond,tri,{name:'petite.png',mimeType:'image/png',buffer:png},{name:'credits.csv',mimeType:'text/csv',buffer:Buffer.from('a,b')},{...rond,name:'copie.svg'}]);await p.getByLabel('Catégorie',{exact:true}).last().fill('formes');await ok();await p.waitForFunction(()=>/ajoutée/.test($('info').textContent));
    test('banque : quatre images, doublon et texte refusés',await p.evaluate(()=>banque.length)===4&&/^4 .*1 déjà.*1 fichier/.test(await dit()),await dit());
    test('banque : message devant la fenêtre',await p.evaluate(()=>{const b=$('info').getBoundingClientRect();return $('info').matches(':popover-open')&&b.left>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&b.height<120;}));if(CAP)await p.screenshot({path:CAP+'/banque.png'});
    test('banque : photo trop petite signalée',await p.locator('.banque small').count()===1);test('banque : pas de débordement',await p.evaluate(()=>{const d=document.querySelector('dialog');return d.scrollWidth<=d.clientWidth;}));
    // Utiliser, régler, puis retrouver les réglages après fermeture de l'appli
    await bt('Utiliser Carré').click();await p.getByRole('heading',{name:'Régler l’image'}).waitFor();await bt('Coller au dessin').click();await p.getByLabel('Lissage des contours').fill('4');await ok();test('banque : image posée',await p.evaluate(()=>etat.image.nom==='Carré'&&etat.image.c.length===2));
    await p.close();p=await neuve();const g=await p.evaluate(()=>{const f=banque.find(f=>f.nom==='Carré');return [banque.length,f.reglages.lissage,Math.round(f.reglages.cadre.x0/f.l*100),Math.round(f.reglages.cadre.x1/f.l*100)];});test('banque : gardée avec ses réglages',g.join()==='4,4,20,80',g);
    await bt('Ma banque d’images').click();await bt('Utiliser Carré').click();await p.getByRole('heading',{name:'Régler l’image'}).waitFor();test('banque : réglages repris',await p.getByLabel('Lissage des contours').inputValue()==='4'&&!await p.getByRole('button',{name:'Garder dans ma banque'}).count());
    // Fusion : la deuxième image vient de la banque ; ✕ ramène à la première
    await bt('Ajouter une autre image').click();await p.getByRole('heading',{name:'Ma banque'}).waitFor();await bt('Annuler et fermer').click();await att();test('banque : ✕ ramène au réglage',await p.getByRole('heading',{name:'Régler l’image'}).count()===1);
    await bt('Ajouter une autre image').click();await bt('Utiliser rond').click();await p.getByRole('heading',{name:'Régler la deuxième image'}).waitFor();await ok();test('banque : fusion',await p.getByRole('heading',{name:'Fusionner deux images'}).count()===1);await ok();await ok();test('banque : fusion posée',await p.evaluate(()=>etat.image.nom==='Carré + rond'));
    await bt('Régler l’image').click();await bt('Garder dans ma banque').click();await p.waitForFunction(()=>banque.length===5);await ok();test('banque : fusion rangée',await p.evaluate(()=>banque.some(f=>f.nom==='Carré + rond')));
    // Case, puis fichier du téléphone sans le ranger
    await p.evaluate(()=>{etat.panneau.h=780;etat.barres.nh=1;etat.barres.passage='tableaux';valider(true);calculMaintenant();ouvrirCase(2);});await bt('Importer une image pour cette case').click();await bt('Utiliser triangle').click();await p.getByRole('heading',{name:'case 2'}).waitFor();await ok();test('banque : image dans une case',await p.evaluate(()=>etat.images.length===1&&etat.images[0].n===2&&etat.images[0].nom==='triangle'));
    await bt('Ma banque d’images').click();const [fc]=await Promise.all([p.waitForEvent('filechooser'),bt('Prendre un fichier sans le ranger').click()]);await fc.setFiles(svg('seul','<path d="M30 30h40v40h-40z"/>'));await p.getByRole('heading',{name:'Régler l’image'}).waitFor();await ok();test('banque : fichier non rangé',await p.evaluate(()=>banque.length===5&&etat.image.nom==='seul.svg'));
    // Importer va droit aux fichiers, même si la banque est pleine ; ouverte pour prendre une image, elle ne se ferme pas sans image
    {const [q]=await Promise.all([p.waitForEvent('filechooser'),bt('Importer une image ou un SVG').click()]);test('banque : importer ouvre les fichiers',q.isMultiple());await p.evaluate(()=>$('fichierImage').dispatchEvent(new Event('cancel')));}
    await p.evaluate(()=>choisirImage(0));await ok();test('banque : Valider sans image prévient',await p.getByRole('heading',{name:'Ma banque'}).count()===1&&/Touche d’abord/.test(await dit()));
    await bt('Prendre plusieurs images').click();await bt('Cocher rond').click();await bt('Cocher triangle').click();await bt('Prendre 2 image').click();await p.getByRole('heading',{name:'image 1 sur 2'}).waitFor();await ok();await ok();await p.getByRole('heading',{name:'Fusionner deux images'}).waitFor();await ok();await ok();test('banque : plusieurs images fusionnées',await p.evaluate(()=>/rond/.test(etat.image.nom)&&/triangle/.test(etat.image.nom)));
    // Nom, catégorie, favori, recherche
    await bt('Ma banque d’images').click();await bt('Modifier triangle').click();await p.getByLabel('Nom',{exact:true}).fill('Étoile');await p.getByLabel('Catégorie',{exact:true}).last().fill('ciel');await p.getByLabel('Favori').check();await ok();
    const noms=()=>p.locator('.banque .voir span').allTextContents();test('banque : favori en premier',(await noms())[0]==='★ Étoile',await noms());
    await p.getByLabel('Chercher dans la banque').fill('etoi');test('banque : recherche sans accent',(await noms()).length===1);await p.getByLabel('Chercher dans la banque').fill('');await p.getByLabel('Catégorie affichée').selectOption('formes');test('banque : catégorie',(await noms()).length===3,await noms());await p.getByLabel('Catégorie affichée').selectOption('');
    // Sauvegarde, suppression, reprise
    const [dl]=await Promise.all([p.waitForEvent('download'),bt('Sauvegarder ma banque').click()]),sauve=fs.readFileSync(await dl.path());
    await bt('Supprimer des images').click();await bt('Cocher rond').click();await bt('Cocher petite').click();await bt('Supprimer 2 image(s)').click();await bt('Annuler et fermer').click();test('banque : suppression annulée',await p.evaluate(()=>banque.length)===5);
    const avant=await p.evaluate(()=>JSON.stringify(etat));await bt('Supprimer 2 image(s)').click();await ok();await p.waitForFunction(()=>banque.length===3);test('banque : deux supprimées, projet intact',!(await noms()).some(n=>/^rond|petite/.test(n))&&await p.evaluate(()=>JSON.stringify(etat))===avant);
    await bt('Modifier Étoile').click();await bt('Supprimer de la banque').click();await ok();await p.waitForFunction(()=>banque.length===2);test('banque : supprimée depuis sa fiche',await p.getByRole('heading',{name:'Modifier l’image'}).count()===0);
    const n=await p.evaluate(async()=>[(await enBanque('readonly',a=>a.count())),(await enBanque('readonly',(a,b)=>b.count()))]);test('banque : fichiers vraiment effacés',n.join()==='2,2',n);
    await p.setInputFiles('#fichierSauveBanque',{name:'b.json',mimeType:'application/json',buffer:sauve});await p.waitForFunction(()=>banque.length===5);await att();const e=await p.evaluate(()=>{const f=banque[0];return [f.nom,f.favori,f.categorie,banque.find(x=>x.nom==='Carré').reglages.lissage];});test('banque : sauvegarde rouverte',e.join()==='Étoile,true,ciel,4'&&/3 image.*2 déjà/.test(await dit()),[e,await dit()]);
    await bt('Utiliser Étoile').click();await p.getByRole('heading',{name:'Régler l’image'}).waitFor();test('banque : image restaurée lisible',await p.getByText(/^2 contours/).count()===1);await bt('Annuler et fermer').click();
    await bt('Ma banque d’images').click();await p.setInputFiles('#fichierSauveBanque',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"app":"autre"}')});await p.getByRole('heading',{name:'Ouverture impossible'}).waitFor();await bt('Annuler et fermer').click();
    await p.setInputFiles('#fichierSauveBanque',{name:'y.json',mimeType:'application/json',buffer:Buffer.from('{"app":"atelier-panneaux-banque","images":[null,{"fichier":"zz"},{"nom":5,"svg":true,"fichier":"data:;base64,PHN2Zy8+","reglages":{"cadre":{"x0":"a"}}}]}')});await att(700);test('banque : fichier abîmé sans dégât',await p.evaluate(()=>banque.length>=5&&banque.every(f=>f.id>0&&typeof f.nom==='string')));
    test('banque : gros boutons',(await p.evaluate(()=>[...document.querySelectorAll('dialog button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<43).map(b=>b.textContent))).length===0);await c.close();
  }
  // Lightbox : rangement sur les feuilles, fichiers relus, aperçus, ordre des couches
  if(PARTIE==='lightbox'){
    const bt=n=>p.getByRole('button',{name:n}).last(),trou=i=>[[20+i*5,20,20+i*5,180-i*20,80,180-i*20,80,20]];
    await p.evaluate(L=>{etat.motif.type='image';L.forEach((c,i)=>poserCase(i+1,{cadrage:'contenir',nom:'c'+(i+1),l:100,h:200,c}));valider(true);calculMaintenant();window.garde=JSON.stringify(etat);activerLightbox(4);valider(true);calculMaintenant();},[0,1,2,3,4,5,6].map(trou));await p.waitForTimeout(400);
    for(const [feuille,par,n,entre,fl,fh] of [['30x30',4,4,1],['a4',4,4,1],['a3',4,4,1],['a3',4,4,0],['30x30',1,3,2],['30x30',6,7,1],['a4',2,5,0],['perso',4,4,1,390,600],['perso',3,3,1,500,250]]){
      const q=await p.evaluate(([feuille,par,n,entre,fl,fh])=>{Object.assign(etat.lightbox,{feuille,par,n,entre,fl:fl||300,fh:fh||300});valider(true);calculMaintenant();const F=t=>['coupe','vide'].map(g=>fichierPosition(t.e,t.r,0,g));
        return {bloque:res.bloque,l:etat.plaques.l,h:etat.plaques.h,k:etat.decoupe.kerf,trous:res.plaques.map(t=>t.r.trous.length),F:res.feuilles.map(f=>({L:f.L,H:f.H,n:f.pieces.length,cadres:f.pieces.filter(x=>x.cadre).length,passes:f.passes.map(t=>({f:F(t),n:f.pieces.filter(x=>x.tour===t.tour).length,tour:t.tour})),dxf:(dxf(f.e,f.r).match(/POLYLINE\r\n8\r\nCONTOUR_EXT/g)||[]).length,svg:(svg(f.e,f.r).match(/<path/g)||[]).length}))};},[feuille,par,n,entre,fl,fh]);
      const nom=`lightbox ${feuille} par ${par}, ${n} couches, ${entre} cadre(s)`,total=n+entre*(n-1);
      test(nom+' : toutes les pièces',!q.bloque&&q.F.reduce((a,f)=>a+f.n,0)===total&&q.F.reduce((a,f)=>a+f.cadres,0)===entre*(n-1)&&q.F.every(f=>f.n<=par),JSON.stringify(q.F.map(f=>f.n)));
      let vus=0,bon=true,dans=true,ecart=1/0,ordre=true,trous=0;
      for(const f of q.F)for(const t of f.passes){const [c,v]=t.f;if(c.defauts.length||v.defauts.length)bon=false;const r=lireNc(c.texte),B=r.boucles.map(boite),ext=B.map((b,i)=>i).filter(i=>Math.abs(B[i][2]-B[i][0]-q.l-q.k)<0.02&&Math.abs(B[i][3]-B[i][1]-q.h-q.k)<0.02);
        vus+=ext.length;trous+=B.length-ext.length;if(ext.length!==t.n)bon=false;ordre=ordre&&ext.every(i=>i>=B.length-ext.length);dans=dans&&B.every(b=>b[0]>=0&&b[1]>=0&&b[2]<=Math.min(f.L,390.3)&&b[3]<=390.3);
        for(const i of ext)for(const j of ext)if(i<j)ecart=Math.min(ecart,Math.max(B[i][0]-B[j][2],B[j][0]-B[i][2],B[i][1]-B[j][3],B[j][1]-B[i][3]));
        // chaque trou est dans une pièce
        for(let i=0;i<B.length;i++)if(!ext.includes(i)&&!ext.some(j=>B[i][0]>B[j][0]+1&&B[i][1]>B[j][1]+1&&B[i][2]<B[j][2]-1&&B[i][3]<B[j][3]-1))bon=false;
        test(nom+' : contour à vide éteint',lireNc(v.texte).pire===0&&!/S[1-9]/.test(v.texte));}
      test(nom+' : tours découpés en dernier, à la bonne taille',bon&&ordre&&vus===total,[vus,total]);test(nom+' : dans la feuille et la machine',dans);test(nom+' : pièces écartées',ecart>3.7,ecart);
      test(nom+' : 4 vis et un vide par pièce',trous===total*5&&q.trous.every(x=>x===5),[trous,total*5]);test(nom+' : DXF et SVG',q.F.every(f=>f.dxf===f.n&&f.svg===f.n*2),JSON.stringify(q.F.map(f=>[f.n,f.dxf,f.svg])));
      test(nom+' : demi-tour',q.F.every(f=>f.H>390?f.passes.length===2||f.n<par:f.passes.length===1),JSON.stringify(q.F.map(f=>f.passes.length)));
    }
    const imp=await p.evaluate(()=>{Object.assign(etat.lightbox,{feuille:'perso',fl:500,fh:500,par:4,n:4,entre:1});valider(true);calculMaintenant();const a=[res.bloque,res.alertes[res.alertes.length-1].texte];Object.assign(etat.lightbox,{feuille:'30x30'});valider(true);calculMaintenant();return [...a,res.bloque];});test('lightbox : feuille trop grande refusée',imp[0]&&/Feuille impossible/.test(imp[1])&&!imp[2],imp);
    // Écran
    await p.locator('[data-vue=lightbox]').click();await p.waitForTimeout(200);const point=()=>p.evaluate(()=>{const b=$('dessin');return [...b.getContext('2d').getImageData(b.width/2,b.height/2,1,1).data];}),e0=await point();await bt('Lumière').click();await p.waitForTimeout(150);const e1=await point();
    test('lightbox : lumière allumée',e1[0]+e1[1]>e0[0]+e0[1]+200,[e0,e1]);await p.locator('#curseur').evaluate(c=>{c.value=60;c.dispatchEvent(new Event('input'));});test('lightbox : couches écartées',await p.locator('#rang').textContent()==='60 %');if(CAP)await p.screenshot({path:CAP+'/lightbox.png'});
    test('lightbox : onglets',await p.locator('#onglets button:visible').allTextContents().then(l=>l.join()==='Matière,Lightbox,Feuilles'));await p.locator('[data-vue=feuilles]').click();await p.waitForTimeout(150);if(CAP)await p.screenshot({path:CAP+'/feuilles.png'});
    await bt('Reculer la couche 1').click();await p.waitForTimeout(200);test('lightbox : ordre des couches',await p.evaluate(()=>etat.images.map(q=>q.nom).join())==='c2,c1,c3,c4,c5,c6,c7');test('lightbox : bouts de liste',await bt('Avancer la couche 1').isDisabled()&&await bt('Reculer la couche 4').isDisabled());
    const [d]=await Promise.all([p.waitForEvent('download'),(async()=>{await p.locator('#sectionLightbox').getByRole('button',{name:'Découpe'}).first().click();await bt('✓ Valider').click();})()]);test('lightbox : fichier envoyé',/feuille_1\.nc$/.test(d.suggestedFilename()),d.suggestedFilename());
    // Gardée après rechargement, puis réglages d'avant retrouvés
    await p.reload();await p.waitForTimeout(400);test('lightbox : gardée',await p.evaluate(()=>etat.lightbox.actif&&res.feuilles.length===2&&etat.plaques.nx===4));
    const ret=await p.evaluate(()=>{const g=JSON.parse(window.garde||'null');etat.lightbox.actif=false;etat.plaques.actif=false;etat.panneau.l=390;etat.panneau.h=300;etat.barres.nv=0;etat.panneau.mh=20;etat.ponts.largeur=4;valider();calculMaintenant();activerLightbox(3);valider(true);calculMaintenant();const a=[etat.panneau.mh,etat.plaques.nx];quitterLightbox();valider(true);calculMaintenant();return [...a,etat.panneau.l,etat.panneau.h,etat.panneau.mh,etat.ponts.largeur,etat.plaques.actif,etat.barres.nv,mode,!!res.feuilles];});test('lightbox : réglages retrouvés',ret.join()==='12,3,390,300,20,4,false,0,matiere,false',ret);
    await p.waitForTimeout(300);test('lightbox : onglets revenus',await p.locator('#onglets button:visible').allTextContents().then(l=>/Usinage,Reprises/.test(l.join())&&!/Lightbox/.test(l.join())));
  }
  // Deux panneaux depuis la fusion : contour sur un second panneau, passage de l'un à l'autre, pose et reprise
  if(PARTIE==='paire'){
    const bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||300),titre=()=>p.evaluate(()=>[...document.querySelectorAll('dialog')].pop()?.ariaLabel),im=(nom,d)=>({name:nom+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>${d}</svg>`)}),
      A=im('heros','<path d="M20 20h60v20h-60zM20 60h60v20h-60z"/>'),B=im('autre','<circle cx="50" cy="50" r="25"/>'),ok=async()=>{await bt('✓ Valider').click();await att(500);},images=()=>p.locator('dialog').getByRole('button',{name:/^Image \d$/}).allTextContents(),toile=()=>p.locator('dialog .compo').evaluate(c=>c.toDataURL());
    await p.setInputFiles('#fichierImage',A);await att(500);await bt('Faire son contour').click();await att();await p.getByLabel('Où va le contour').selectOption('autre');if(CAP)await p.screenshot({path:CAP+'/paire0.png'});await ok();
    test('paire : le contour ouvre le second panneau',await titre()==='Panneau 2 sur 2'&&(await images()).join()==='Image 2',await titre());if(CAP)await p.screenshot({path:CAP+'/paire1.png'});
    const v1=await toile();await p.getByLabel('Voir l’autre panneau').uncheck();await att();test('paire : l’autre panneau en transparence',await toile()!==v1);await p.getByLabel('Voir l’autre panneau').check();
    await p.getByRole('slider',{name:'Taille',exact:true}).fill('80');await bt('Panneau 1').click();await att();test('paire : premier panneau',await titre()==='Panneau 1 sur 2'&&(await images()).join()==='Image 1'&&await p.getByRole('slider',{name:'Taille',exact:true}).inputValue()==='90');await bt('Panneau 2').click();await att();test('paire : réglage gardé en changeant de panneau',await p.getByRole('slider',{name:'Taille',exact:true}).inputValue()==='80');
    // Déplacer hors du panneau : les deux se rejoignent, puis on recommence par une copie
    await bt('Mettre sur le panneau 1').click();await att();test('paire : retour à un seul panneau',await titre()==='Fusionner deux images'&&(await images()).length===2);await bt('Mettre sur un second panneau').click();await att();test('paire : image envoyée',await titre()==='Panneau 2 sur 2');
    await bt('Panneau 1').click();await att();await bt('Copier sur le panneau 2').click();await att();test('paire : copie',(await images()).length===2&&await titre()==='Panneau 2 sur 2',await images());await bt('Enlever l’image choisie').click();await att();test('paire : copie enlevée',(await images()).length===1);
    await ok();const vu=()=>p.evaluate(()=>{calculMaintenant();const I=etat.images;return {n:I.map(q=>q.n).join(),c:I.map(q=>q.c.length),t:I.map(q=>q.l+'x'+q.h),noms:I.map(q=>q.nom),pl:etat.plaques.actif,lb:etat.lightbox.actif,f:res.plaques?res.plaques.length:0,def:res.plaques?res.positions.flatMap((_,i)=>fichierPosition(etat,res,i,'coupe').defauts).length:0,panneau:[etat.panneau.l,etat.panneau.h,etat.plaques.l,etat.plaques.h]};});
    let q=await vu();test('paire : deux plaques, même cadre',q.n==='1,2'&&q.pl&&!q.lb&&q.f===2&&q.t[0]===q.t[1]&&!q.def&&/^heros/.test(q.noms[0])&&/^Contour/.test(q.noms[1]),JSON.stringify(q));if(CAP)await p.screenshot({path:CAP+'/paire2.png'});
    // Reprise : une image de plus sur le panneau 1 seulement
    const avant=await p.evaluate(()=>etat.images.map(q=>JSON.stringify(q.c).length+q.nom));await p.evaluate(()=>{for(const d of document.querySelectorAll('#regl details'))d.open=true;});await bt('Modifier les deux panneaux').click();await att();test('paire : reprise',await titre()==='Panneau 1 sur 2');
    {const [f]=await Promise.all([p.waitForEvent('filechooser'),bt('+ Ajouter une image').click()]);await f.setFiles(B);await att(500);}await ok();test('paire : image ajoutée au panneau ouvert',await titre()==='Panneau 1 sur 2'&&(await images()).length===2,[await titre(),await images()]);await ok();
    q=await vu();test('paire : seul le panneau 1 a changé',q.n==='1,2'&&/autre/.test(q.noms[0])&&!/autre/.test(q.noms[1])&&q.c[0]>=2&&q.f===2,JSON.stringify([q,avant]));
    // En lightbox, puis reprise en gardant les couches ajoutées
    await bt('Modifier les deux panneaux').click();await att();await p.getByLabel('Les deux panneaux sont').selectOption('lightbox');await bt('Panneau 2').click();await att();await p.getByLabel('Les dessins fusionnés sont').selectOption('d');await ok();q=await vu();test('paire : lightbox de deux couches',q.lb&&q.n==='1,2'&&await p.evaluate(()=>etat.lightbox.n===2&&!res.bloque),JSON.stringify(q));if(CAP)await p.screenshot({path:CAP+'/paire3.png'});
    await p.evaluate(()=>{activerLightbox(3);poserCase(3,{...imageDe(etat,1),nom:'troisieme'});valider(true);});await p.evaluate(()=>modifierPaire());await att();{const a=await p.getByLabel('Les dessins fusionnés sont').inputValue();await bt('Panneau 2').click();await att();test('paire : rendu propre à chaque panneau',a==='b'&&await p.getByLabel('Les dessins fusionnés sont').inputValue()==='d',a);}await ok();q=await vu();test('paire : les autres couches restent',q.n==='1,2,3'&&q.noms[2]==='troisieme',JSON.stringify(q));
    {const x=await p.evaluate(()=>{const s=L=>JSON.stringify(L.map(q=>Object.keys(q).sort().filter(k=>k!=='px').map(k=>[k,q[k]])));const a=s(normaliser(JSON.parse(JSON.stringify(etat))).images),b=s(etat.images);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b||[a.slice(i-60,i+60),b.slice(i-60,i+60)];});test('paire : projet relu pareil',x===true,JSON.stringify(x));}
    // Panneau vide refusé ; images d'une case : pas de second panneau ; téléphone
    await p.setViewportSize({width:360,height:740});await p.evaluate(()=>modifierPaire());await att();const z=await p.evaluate(()=>{const d=document.querySelector('dialog');return [d.scrollWidth<=d.clientWidth+1,[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42)];});test('paire : téléphone',z.every(Boolean),z);await bt('Annuler et fermer').click();
    await p.evaluate(()=>{const P=[1,2].map(()=>pieceFusion({nom:'a',l:100,h:100,c:[[20,20,80,20,80,80,20,80]]}));composer(3,P);});await att();test('paire : pas dans une seule case',await p.getByRole('button',{name:/second panneau/}).count()===0);await bt('Annuler et fermer').click();
  }
  // Garder le dessin du projet dans la banque, même quand l'image d'origine n'est plus en mémoire
  if(PARTIE==='garder'){
    const c=await nav.newContext({viewport:{width:393,height:786},hasTouch:true}),bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||300);let p;const neuve=async()=>{p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);await att(500);await p.evaluate(()=>{for(const d of document.querySelectorAll('#regl details'))d.open=true;});};
    await neuve();await p.evaluate(()=>{etat.motif.type='image';valider(true);});await bt('Garder ce dessin dans ma banque').click();test('garder : sans image',/Importe d’abord/.test(await p.locator('#info').textContent()));
    // Plaque de 200 x 100 : un trou avec un îlot, un trou simple, un trou enlevé au doigt. Rien en mémoire vive
    await p.evaluate(()=>{const r=(x,y,l,h)=>[x,y,x+l,y,x+l,y+h,x,y+h];Object.assign(etat.image,{nom:'Portrait.png',l:200,h:100,c:[r(10,10,60,60),r(30,30,20,20),r(100,50,30,40),r(150,10,20,20)],ronds:[],px:0});etat.ponts.pleins=[[160-100,20-50]];source=null;valider(true);});await att();
    const e0=await p.evaluate(()=>JSON.stringify(etat));await bt('Garder ce dessin dans ma banque').click();test('garder : nom proposé',await p.getByLabel('Nom dans la banque').inputValue()==='Portrait modifié');if(CAP)await p.screenshot({path:CAP+'/garder.png'});await p.getByLabel('Nom dans la banque').fill('M. Portrait 2.0');await p.getByLabel('Catégorie',{exact:true}).fill('visages');await bt('✓ Valider').click();await att(600);
    test('garder : rangé',/rangé/.test(await p.locator('#info').textContent())&&await p.evaluate(()=>JSON.stringify(etat))===e0,await p.locator('#info').textContent());
    await bt('Garder ce dessin dans ma banque').click();await bt('✓ Valider').click();await att(600);test('garder : doublon signalé',/déjà/.test(await p.locator('#info').textContent())&&await p.evaluate(()=>banque.length)===1);
    // Appli fermée puis rouverte : le dessin repris est le même, sans le trou enlevé
    await p.close();await neuve();const q=await p.evaluate(async()=>{const f=banque[0],s=await lireBanque(f.id),v=vectoriser(s,s.reglages),B=v.c.map(l=>{const X=l.filter((_,i)=>i%2===0),Y=l.filter((_,i)=>i%2),k=200/v.l;return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)].map(z=>Math.round(z*k));}).sort((a,b)=>a[0]-b[0]);return {nom:f.nom,cat:f.categorie,B:B.map(b=>b.join()),r:v.l/v.h};});
    test('garder : dessin repris exact',q.nom==='M. Portrait 2.0'&&q.cat==='visages'&&q.B.join('/')==='10,10,70,70/30,30,50,50/100,50,130,90'&&Math.abs(q.r-2)<0.01,JSON.stringify(q));
    // Plusieurs cases : on choisit laquelle
    await p.evaluate(()=>{etat.image.c=[];etat.barres.nh=0;etat.barres.nv=1;etat.barres.passage='tableaux';poserCase(1,{cadrage:'contenir',nom:'un',l:50,h:50,c:[[10,10,40,10,40,40,10,40]]});poserCase(2,{cadrage:'contenir',nom:'deux',l:50,h:50,c:[[20,10,40,10,40,40]]});valider(true);});await att();await bt('Garder ce dessin dans ma banque').click();await p.getByLabel('Dessin à garder').selectOption('2');test('garder : le nom suit le choix',await p.getByLabel('Nom dans la banque').inputValue()==='deux modifié');await bt('✓ Valider').click();await att(600);test('garder : case choisie',await p.evaluate(()=>banque.length===2&&banque.some(f=>f.nom==='deux modifié')));
    const z=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);test('garder : téléphone',z);await c.close();
  }
  // Tableau en hauteur : une image, un panneau entier ; miroirs exacts, options, reprise
  if(PARTIE==='hauteur'){
    const c=await nav.newContext({viewport:{width:820,height:1180}}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);await p.waitForTimeout(400);
    const bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||400),ok=async()=>{await bt('✓ Valider').click();await att(900);},corps=()=>p.locator('dialog .dcorps').last().textContent(),
      image=(nom,fond,trait,h=230)=>({name:nom+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${h}"><rect width="100" height="${h}" fill="${fond}"/><g fill="${trait}"><circle cx="70" cy="30" r="14"/>${h>150?'<path d="M10 50C40 90 5 120 40 160S50 210 55 220C60 200 60 170 50 150S40 90 30 50z"/><path d="M60 60C95 100 60 130 85 170C95 130 100 90 80 55z"/>':'<path d="M5 60h90v15h-90z"/>'}</g></svg>`)}),
      ouvrir=async f=>{const [q]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#debut').getByRole('button',{name:'Tableau en hauteur'}).click()]);await q.setFiles(f);await att(900);};
    await p.evaluate(()=>{etat.nom='Ancien';valider(true);});await ouvrir(image('oiseau','#fff','#000'));test('hauteur : tout est réglé',/4 cadres de 390 x 390 mm : un panneau de 390 x 1560 mm/.test((await corps()).replace(/×/g,'x').replace(/(\d)\s(?=\d{3})/g,'$1')),await corps());if(CAP)await p.screenshot({path:CAP+'/hauteur.png'});await ok();
    const vu=()=>p.evaluate(()=>{calculMaintenant();const I=etat.image;return {nom:etat.nom,pan:[etat.panneau.l,etat.panneau.h].join('x'),im:[I.l,I.h].join('x'),nh:etat.barres.nh,pl:etat.plaques.actif?res.plaques.length:0,pos:res.positions.length,def:res.positions.flatMap((_,i)=>fichierPosition(etat,res,i,'coupe').defauts).length,bloque:!!res.bloque,trous:res.trous.length,
      hors:res.trous.filter(t=>t.type==='motif').filter(t=>{const b=etendue([t.nominal]);return b.x0<19.9||b.x1>etat.panneau.l-19.9||[1,2,3].some(i=>b.y0<390*i-19.9&&b.y1>390*i+19.9);}).length};});
    let q=await vu();test('hauteur : panneau prêt à découper',q.nom==='oiseau'&&q.pan==='390x1560'&&q.im==='350x1520'&&q.nh===3&&q.pos===4&&!q.def&&!q.bloque&&!q.hors&&q.trous>8,JSON.stringify(q));if(CAP)await p.screenshot({path:CAP+'/hauteur2.png'});
    test('hauteur : ancien projet gardé',await p.evaluate(async()=>(await fichesProjets()).some(f=>f.nom==='Ancien')));
    // Géométrie : haut = dessin d'origine, retournements symétriques, longueur totale juste
    const g=await p.evaluate(()=>{const L=[];for(const queue of [true,false])for(const n of [2,4,6]){const G={},o={...DEPART_HAUTEUR,n,queue},R=calculerHauteur(hauteur.s,o,G),E=G.E,k=2,cv=el('canvas',{width:R.l*k,height:R.T*k}),x=cv.getContext('2d',{willReadFrequently:true});x.setTransform(k,0,0,-k,0,R.T*k);x.beginPath();for(const l of R.image.c){for(let i=0;i<l.length;i+=2)x[i?'lineTo':'moveTo'](l[i],l[i+1]);x.closePath();}x.fill('evenodd');
        const d=x.getImageData(0,0,cv.width,cv.height).data,w=cv.width,row=y=>{const r=[];for(let i=0;i<w;i++)r.push(d[4*(Math.round(y*k)*w+i)+3]>127?1:0);return r;},ecart=(a,b)=>{const A=row(a),B=row(b);return A.reduce((t,v,i)=>t+(v!==B[i]),0);};
        const g=R.l*0.01,u=R.u0/100*E.h;let pire=0,tours=0;const {R:S}=trajetHauteur(E.h,R.T-(queue?2*g:g),u,R.auto,queue,390);let t=g;S.forEach(([a,b],i)=>{t+=Math.abs(b-a);if(i<S.length-1)tours++;});
        // symétrie autour du premier retournement, trouvé par l'appli
        const t1=g+S[0][1]-S[0][0];let mieux=1e9;for(let z=-4;z<=4;z+=0.5){let s=0;for(let j=3;j<40;j+=4)s+=ecart(t1+z-j,t1+z+j);mieux=Math.min(mieux,s/10);}
        L.push({queue,n,mieux,tours,long:Math.abs(t-(queue?R.T-g:R.T)),plein:row(R.T*0.6).some(v=>v)});}return L;});
    test('hauteur : miroirs exacts, tout est rempli',g.every(v=>v.mieux<8&&v.long<0.1&&v.plein&&(v.n===2||v.tours>=1)),JSON.stringify(g));
    // Refaire avec d'autres réglages : même projet
    const id=await p.evaluate(()=>projet);await p.evaluate(()=>{for(const d of document.querySelectorAll('#regl details'))d.open=true;});await bt('Refaire le tableau en hauteur').click();await att(800);await p.getByLabel('À découper',{exact:true}).selectOption('s');await p.getByLabel('Nombre de cadres').selectOption('3');await p.getByLabel('Le bas').selectOption('r');await att();await ok();q=await vu();
    test('hauteur : plaques séparées',q.pl===3&&q.pan==='390x1170'&&!q.def&&!q.bloque&&!q.hors,JSON.stringify(q));test('hauteur : relu pareil',await p.evaluate(()=>JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).image.c)===JSON.stringify(etat.image.c)));
    await bt('Refaire le tableau en hauteur').click();await att(800);test('hauteur : réglages retrouvés',await p.getByLabel('Nombre de cadres').inputValue()==='3');await p.getByLabel('Le dessin est').selectOption('b');await p.getByLabel('Motifs répétés').fill('3');await p.getByLabel('Taille de chaque cadre').fill('300');await att();await ok();q=await vu();test('hauteur : dessin en bois, cadres de 300',q.pan==='300x900'&&!q.bloque&&q.trous>3,JSON.stringify(q));
    await bt('Nouveau projet').click();await ok();test('hauteur : bouton caché ailleurs',!await bt('Refaire le tableau en hauteur').isVisible().catch(()=>false));
    // Fond foncé, image trop courte, image vide
    await ouvrir(image('nuit','#111','#fff'));await ok();const q2=await vu();test('hauteur : dessin clair sur fond foncé',q2.nom==='nuit'&&q2.trous>8&&!q2.hors,JSON.stringify(q2));
    await ouvrir(image('court','#fff','#000',90));test('hauteur : dessin trop court signalé',/peu haut/.test(await corps()));await ok();test('hauteur : court mais posé',(await vu()).pan==='390x1560');
    await ouvrir({name:'vide.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 20"><rect width="10" height="20" fill="#fff"/></svg>')});test('hauteur : image vide expliquée',/Aucun dessin/.test(await corps()));await bt('✓ Valider').click();test('hauteur : image vide refusée',await p.locator('dialog').count()===1);await bt('Annuler et fermer').click();
    await p.setViewportSize({width:360,height:740});await ouvrir(image('tel','#fff','#000'));const z=await p.evaluate(()=>{const d=document.querySelector('dialog');return [d.scrollWidth<=d.clientWidth+1,[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42)];});test('hauteur : téléphone',z.every(Boolean),z);await c.close();
  }
  // Tableau en hauteur, cadres du dessous : forme à main levée ou prise dans l'image, répétée au hasard
  if(PARTIE==='formes'){
    const c=await nav.newContext({viewport:{width:820,height:1180}}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);await p.waitForTimeout(400);
    const bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||350),ok=async()=>{await bt('✓ Valider').click();await att(700);},titre=()=>p.evaluate(()=>[...document.querySelectorAll('dialog')].pop()?.ariaLabel),corps=()=>p.locator('dialog .dcorps').last().textContent(),nbF=async()=>+((await corps()).match(/(\d+) forme\(s\) répétée/)||[0,0])[1],
      svg=(nom,x)=>({name:nom+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200"><rect width="100" height="200" fill="#fff"/>${x}</svg>`)}),IM=svg('base','<path d="M5 5h90v40h-90z"/><path d="M10 60l30 0l-15 50z"/><path d="M60 60h30v120h-30z"/><path d="M5 190h20v5h-20z"/>'),
      ouvrir=async f=>{const [q]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#debut').getByRole('button',{name:'Tableau en hauteur'}).click()]);await q.setFiles(f);await att(800);},
      sur=async P=>{const b=await p.evaluate(()=>{const c=[...document.querySelectorAll('dialog canvas')].pop();c.scrollIntoView({block:'center'});const b=c.getBoundingClientRect(),q=Math.min(b.width/c.width,b.height/c.height);return [b.left+(b.width-c.width*q)/2,b.top+(b.height-c.height*q)/2,c.width*q,c.height*q];}),A=P.map(([x,y])=>[b[0]+b[2]*x,b[1]+b[3]*y]);await p.mouse.move(...A[0]);await p.mouse.down();for(const q of A.slice(1))await p.mouse.move(...q,{steps:5});await p.mouse.up();await att(200);},image=()=>p.locator('dialog canvas').last().evaluate(c=>c.toDataURL());
    // Pose au hasard : dans les cadres, bois respecté, même tirage si on ne change rien
    const g=await p.evaluate(()=>{const N=normaliserForme(FORMES.feuille[1]),C=[[370,720],[760,1110]],L=[];for(const plus of [{},{fsens:'droit',fvarie:0},{ftaille:180,fecart:20},{ftaille:20,fecart:3},{fplein:30}]){const o={...DEPART_HAUTEUR,...plus},t=performance.now(),A=placerFormes(N,350,C,o),ms=performance.now()-t,B=placerFormes(N,350,C,o),D=placerFormes(N,350,C,{...o,graine:9}),F=A.map(p=>formePosee(N,p).map(versCl)),G=F.map(f=>decaler(f,o.fecart/2-0.05));
      let trop=0;for(let i=0;i<G.length;i++)for(let j=0;j<i;j++)if(Math.hypot(A[i].x-A[j].x,A[i].y-A[j].y)<o.ftaille*1.5+o.fecart&&booleen(CL.ClipType.ctIntersection,G[i],G[j]).length)trop++;
      const dehors=F.filter(f=>{const b=etendue(f.map(versMm));return b.x0<0||b.x1>350||!C.some(([a,z])=>b.y0>=a&&b.y1<=z);}).length;L.push({n:A.length,ms:Math.round(ms),trop,dehors,pareil:JSON.stringify(A)===JSON.stringify(B),autre:JSON.stringify(A)!==JSON.stringify(D),a:new Set(A.map(p=>p.a)).size,t:new Set(A.map(p=>p.t)).size});}return L;});
    test('formes : bois gardé, rien ne dépasse',g.every(v=>v.n>=2&&!v.trop&&!v.dehors&&v.pareil&&v.autre),JSON.stringify(g));test('formes : sens et tailles',g[0].a>5&&g[0].t>5&&g[1].a===1&&g[1].t===1&&g[4].n<g[0].n/2,JSON.stringify(g));test('formes : assez rapide',g.every(v=>v.ms<3000),g.map(v=>v.ms));
    test('main levée : pas de boucle entre deux points proches',await p.evaluate(()=>[[[0.2,0.2],[0.8,0.2],[0.8,0.8],[0.2,0.8],[0.2,0.25]],[[0.2,0.2],[0.21,0.2],[0.8,0.3],[0.79,0.31],[0.3,0.9]]].every(P=>contoursForme([{t:'forme',p:P}]).length===1&&CL.Clipper.SimplifyPolygons([versCl(courbeForme(P,true).map(q=>[q[0]*100,q[1]*100]))],CL.PolyFillType.pftNonZero).length===1)));
    // Annuler revient au miroir
    await ouvrir(IM);await p.getByLabel('Les cadres du dessous').selectOption('main');await att();test('main levée : un exemple d’abord',await titre()==='Dessin à main levée'&&/exemple/.test(await corps()));if(CAP)await p.screenshot({path:CAP+'/formes1.png'});await bt('Annuler et fermer').click();await att();test('main levée : ✕ ne change rien',await p.getByLabel('Les cadres du dessous').inputValue()==='miroir'&&await nbF()===0);
    // Dessiner : remplace l'exemple, trait en bois, points, annulation
    await p.getByLabel('Les cadres du dessous').selectOption('main');await att();const i0=await image();await sur([[0.5,0.5],[0.5,0.5]]);test('main levée : simple toucher sans effet',await image()===i0);
    await sur([[0.2,0.2],[0.8,0.2],[0.8,0.8],[0.2,0.8],[0.2,0.25]]);const i1=await image();test('main levée : le dessin remplace l’exemple',i1!==i0&&!/exemple\. Commence/.test(await corps()));await bt('Trait en bois').click();await sur([[0.5,0.1],[0.5,0.6]]);const i2=await image();test('main levée : trait en bois',i2!==i1);
    await bt('Modifier les points').click();await sur([[0.8,0.8],[0.95,0.95]]);const i3=await image();await bt('↶ Annuler le geste').click();await att(150);test('main levée : point déplacé puis annulé',i3!==await image());if(CAP)await p.screenshot({path:CAP+'/formes2.png'});
    await bt('Tout effacer').click();await bt('✓ Valider').click();test('main levée : vide refusé',await titre()==='Dessin à main levée');await bt('↶ Annuler le geste').click();await ok();const n1=await nbF();test('main levée : répétée',n1>10&&await titre()==='Tableau en hauteur',n1);
    // Aperçu : autre disposition, déplacer, tourner, enlever
    const a0=await image();await bt('Autre disposition').click();await att();test('aperçu : autre disposition',await image()!==a0);await bt('Cadre 2').click();await att(200);if(CAP)await p.screenshot({path:CAP+'/formes3.png'});
    const ou=()=>p.evaluate(()=>{const c=[...document.querySelectorAll('dialog canvas')].pop(),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;for(let y=Math.round(c.height*0.4);y<c.height;y++)for(let i=Math.round(c.width*0.3);i<c.width*0.7;i++){let n=0;for(let a=-12;a<=12;a+=4)for(let b=-12;b<=12;b+=4)if(d[4*((y+a)*c.width+i+b)+2]>240)n++;if(n===49)return [(i)/c.width,(y+10)/c.height];}});
    let q=await ou();const n2=await nbF();await sur([q,[q[0]+0.12,q[1]+0.1]]);test('aperçu : forme déplacée',await bt('Enlever cette forme').isVisible()&&await nbF()===n2);const b0=await image();await bt('Tourner cette forme').click();await att();test('aperçu : forme tournée',await image()!==b0);await bt('Enlever cette forme').click();await att();test('aperçu : forme enlevée',await nbF()===n2-1&&!await bt('Enlever cette forme').isVisible(),[n2,await nbF()]);
    await ok();await att(800);const vu=()=>p.evaluate(()=>{calculMaintenant();return {t:res.trous.filter(t=>t.type==='motif').length,def:res.positions.flatMap((_,i)=>fichierPosition(etat,res,i,'coupe').defauts).length,bloque:!!res.bloque,pan:[etat.panneau.l,etat.panneau.h].join('x'),relu:JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).image.c)===JSON.stringify(etat.image.c)};});let v=await vu();test('formes : panneau prêt',v.pan==='390x1560'&&!v.def&&!v.bloque&&v.relu&&v.t>=n2-1,JSON.stringify([v,n2]));if(CAP)await p.screenshot({path:CAP+'/formes4.png'});
    // Refaire : dessin et retouches retrouvés ; puis une forme prise dans l'image
    await p.evaluate(()=>{for(const d of document.querySelectorAll('#regl details'))d.open=true;});await bt('Refaire le tableau en hauteur').click();await att(800);test('formes : tout est retrouvé',await nbF()===n2-1&&await p.getByLabel('Les cadres du dessous').inputValue()==='main');
    await p.getByLabel('Les cadres du dessous').selectOption('image');await att(500);await bt('✓ Valider').click();test('image : rien de choisi, refusé',await titre()==='Prendre une forme dans l’image');
    // Repère : dessin de 90 x 190 dans une vue de 104 x (211+4)
    const E=(x,y)=>[(2+(x-5)*100/90)/104,(2+(y-5)*100/90)/(190*100/90+4)];await sur([E(25,75),E(25,75)]);test('image : morceau touché',/1 morceau/.test(await corps()));if(CAP)await p.screenshot({path:CAP+'/formes5.png'});await sur([E(25,75),E(25,75)]);test('image : morceau enlevé',/Touche un morceau du dessin/.test(await corps()));
    await sur([E(50,100),E(95,100),E(95,130),E(50,130),E(50,102)]);test('image : partie entourée',/1 morceau/.test(await corps()));await ok();const n3=await nbF(),forme=await p.evaluate(()=>1);test('image : forme répétée',n3>10,n3);
    await bt('Prendre une autre forme').click();await att(500);{const [f]=await Promise.all([p.waitForEvent('filechooser'),bt('Prendre dans une autre image').click()]);await f.setFiles(svg('rond','<circle cx="50" cy="100" r="40"/>'));await att(700);}await sur([[0.5,0.5],[0.5,0.5]]);await ok();await bt('Toujours').count();await p.getByLabel('Le premier cadre').selectOption('e');await p.getByLabel('Différence de taille').fill('0');await p.getByLabel('Taille des formes').fill('50');await att(700);await ok();await att(500);
    v=await vu();const ronds=await p.evaluate(()=>res.trous.filter(t=>t.type==='motif').map(t=>etendue([t.nominal])).filter(b=>b.y1<1150).every(b=>Math.abs(b.x1-b.x0-50)<0.6&&Math.abs(b.y1-b.y0-50)<0.6));test('image : forme d’une autre image, à la bonne taille',ronds&&!v.def&&!v.bloque,JSON.stringify(v));test('premier cadre : tout le dessin',await p.evaluate(()=>res.trous.filter(t=>t.type==='motif'&&etendue([t.nominal]).y0>1185).length)===4);
    // Retour au miroir, téléphone
    await bt('Refaire le tableau en hauteur').click();await att(700);await p.getByLabel('Les cadres du dessous').selectOption('miroir');await att(500);test('retour au miroir',await nbF()===0&&await p.getByLabel('Motifs répétés').isVisible());await bt('Annuler et fermer').click();
    await p.setViewportSize({width:360,height:740});await ouvrir(IM);await p.getByLabel('Les cadres du dessous').selectOption('main');await att();const z=()=>p.evaluate(()=>{const d=[...document.querySelectorAll('dialog')].pop();return d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42);});const z1=await z();await ok();test('formes : téléphone',z1&&await z());await c.close();
  }
  // Formes à répéter rangées dans la banque, reprises avec leurs points
  if(PARTIE==='banque-formes'){
    const c=await nav.newContext({viewport:{width:393,height:786}}),bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||400),ok=async()=>{await bt('✓ Valider').click();await att(700);},titre=()=>p.evaluate(()=>[...document.querySelectorAll('dialog')].pop()?.ariaLabel),info=()=>p.locator('#info').textContent(),nbF=async()=>+((await p.locator('dialog .dcorps').last().textContent()).match(/(\d+) forme\(s\) répétée/)||[0,0])[1],
      IM={name:'base.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200"><rect width="100" height="200" fill="#fff"/><path d="M5 5h90v40h-90z"/><path d="M20 60h60v130h-60z"/></svg>')};let p;
    const neuve=async()=>{p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);await att(500);},tableau=async()=>{const [q]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#debut').getByRole('button',{name:'Tableau en hauteur'}).click()]);await q.setFiles(IM);await att(800);},dessous=v=>p.getByLabel('Les cadres du dessous').selectOption(v);
    await neuve();await tableau();await dessous('banque');await att();test('banque vide expliquée',/vide/.test(await p.locator('dialog .dcorps').last().textContent()));await bt('Annuler et fermer').click();await att();test('banque vide : ✕ ne change rien',await titre()==='Tableau en hauteur'&&await p.getByLabel('Les cadres du dessous').inputValue()==='miroir');
    // Depuis la fenêtre de dessin
    await dessous('main');await att();await bt('Tout effacer').click();await bt('Garder dans ma banque').click();test('garder : rien de dessiné',/Dessine d’abord/.test(await info())&&await titre()==='Dessin à main levée');await bt('Feuille').click();await bt('Garder dans ma banque').click();if(CAP)await p.screenshot({path:CAP+'/bf1.png'});await p.getByLabel('Nom de la forme').fill('Feuille à moi');await ok();
    test('garder : rangée avec ses points',/rangée/.test(await info())&&await titre()==='Dessin à main levée'&&await p.evaluate(()=>banque.length===1&&banque[0].nom==='Feuille à moi'&&banque[0].categorie==='Mes formes'&&JSON.stringify(banque[0].forme)===JSON.stringify(formeValide(FORMES.feuille[1]))),await info());
    await bt('Garder dans ma banque').click();await ok();test('garder : doublon signalé',/déjà/.test(await info())&&await p.evaluate(()=>banque.length)===1);await bt('Annuler et fermer').click();await att();
    // Depuis le tableau : morceau d'image
    await dessous('image');await att(500);const b=await p.evaluate(()=>{const c=[...document.querySelectorAll('dialog canvas')].pop(),b=c.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height*0.7];});await p.mouse.click(...b);await ok();await bt('Garder dans ma banque').click();await p.getByLabel('Nom de la forme').fill('Bloc');await ok();test('garder : morceau d’image',await p.evaluate(()=>banque.length===2&&banque.some(f=>f.nom==='Bloc'&&f.forme[0].t==='poly')));await bt('Annuler et fermer').click();
    // Une image ordinaire en plus, puis appli rouverte
    await p.evaluate(async()=>{const s=await lireImage(new File(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="40"/></svg>'],'Rond.svg',{type:'image/svg+xml'}));await rangerImage(s,'divers');});await p.close();await neuve();await tableau();await dessous('banque');await att();
    const vues=()=>p.locator('dialog .banque .voir').count();test('reprendre : seulement les formes',await vues()===2);if(CAP)await p.screenshot({path:CAP+'/bf2.png'});await bt('Utiliser Feuille à moi').click();await att(900);const n=await nbF();test('reprendre : un toucher suffit',n>10&&await titre()==='Tableau en hauteur'&&await p.getByLabel('Les cadres du dessous').inputValue()==='main',n);test('banque : filtre remis comme avant',await p.evaluate(()=>filtre.categorie)==='');if(CAP)await p.screenshot({path:CAP+'/bf3.png'});
    await bt('Modifier la forme').click();await att();await bt('Modifier les points').click();test('reprendre : points modifiables',/Tire un rond/.test(await p.locator('dialog .dcorps').last().textContent()));await bt('Prendre dans ma banque').click();await att();await bt('Utiliser Bloc').click();await att(600);await ok();test('reprendre : depuis le dessin',await titre()==='Tableau en hauteur'&&await nbF()>5);
    // Image ordinaire : on choisit le morceau
    await dessous('banque');await att();await p.getByLabel('Catégorie affichée').selectOption('');await bt('Utiliser Rond').click();await att(700);test('reprendre : une image demande le morceau',await titre()==='Prendre une forme dans l’image');await p.locator('dialog canvas').last().click();await ok();test('reprendre : morceau posé',await nbF()>5&&await titre()==='Tableau en hauteur');await ok();await att(600);
    test('panneau prêt',await p.evaluate(()=>{calculMaintenant();return !res.bloque&&!res.positions.flatMap((_,i)=>fichierPosition(etat,res,i,'coupe').defauts).length&&[etat.panneau.l,etat.panneau.h].join()==='390,1560';}));
    // La forme rangée sert aussi d'image normale ; sauvegarde et relecture de la banque
    const v=await p.evaluate(async()=>{const s=await lireBanque(banque.find(f=>f.nom==='Bloc').id),v=vectoriser(s,s.reglages);return [v.c.length,v.l/v.h];});test('forme utilisable comme image',v[0]===1,v);
    await p.locator('#debut').getByRole('button',{name:'Ma banque'}).click();await att();test('banque : tout est montré',await vues()===3);const [dl]=await Promise.all([p.waitForEvent('download'),bt('Sauvegarder ma banque').click()]),J=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));const relire=async j=>p.evaluate(async t=>{for(const f of banque.slice())await enBanque('readwrite',(a,b)=>{a.delete(f.id);b.delete(f.id);});banque.length=0;await ouvrirSauveBanque(new File([t],'b.json'));return banque.map(f=>f.nom+':'+(f.forme?f.forme.length:0)).sort().join();},JSON.stringify(j));
    test('sauvegarde : formes relues',await relire(J)==='Bloc:1,Feuille à moi:2,Rond:0');for(const f of J.images)if(f.forme)f.forme=[{t:'forme',p:[[0,'x'],[1e9,2]]}];test('sauvegarde abîmée : sans danger',await relire(J)==='Bloc:0,Feuille à moi:0,Rond:0');
    test('téléphone : rien ne dépasse',await p.evaluate(()=>{const d=[...document.querySelectorAll('dialog')].pop();return d.scrollWidth<=d.clientWidth+1;}));await c.close();
  }
  // Grilles de test : une par matière, gravure et découpe
  if(PARTIE==='grilles'){
    const c=await nav.newContext({viewport:{width:412,height:900}}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);
    await p.locator('#debut').getByRole('button',{name:'Grilles de test'}).click();const choisir=async(n,v)=>{await p.getByLabel(n,{exact:true}).selectOption(v);await p.waitForTimeout(350);};
    for(const k of await p.evaluate(()=>Object.keys(GRILLES))){
      await choisir('Matière à tester',k);
      const q=await p.evaluate(k=>['decoupe','gravure','deux'].map(ph=>{const e=JSON.parse(JSON.stringify(etat));e.grille.phase=ph;return [false,true].flatMap(ch=>['coin','centre'].map(o=>{e.grille.chiffres=ch;e.machine.origine=o;const f=fichierGrille(e),M=GRILLES[k];return {nom:f.nom,d:f.defauts,l:f.g.l,h:f.g.h,b:f.g.blocs.map(b=>b.quoi).join(),t:f.texte,n:f.g.carres.length,mat:etat.matieres.some(m=>m.nom===M.nom),dt:f.g.duree};}));}).flat(),k);
      test('grilles : fichiers sûrs '+k,q.every(x=>!x.d.length&&x.l<=200&&x.h<=200&&x.mat&&x.dt<1500&&/^Grille_[A-Za-z0-9_]+\.nc$/.test(x.nom)),JSON.stringify(q.map(x=>[x.nom,x.d,x.l,x.h,x.dt])));
      test('grilles : phases '+k,/^p|fin/.test(k)?q.every(x=>x.b==='decoupe'):q[0].b==='decoupe'&&q[4].b==='gravure'&&q[8].b==='gravure,decoupe',q.map(x=>x.b));
    }
    await choisir('Matière à tester','p80');test('grilles : papier sans gravure',!await p.getByLabel('Phase',{exact:true}).isVisible()&&!await p.getByLabel('Écrire les chiffres').isChecked());
    test('grilles : rien à garder avant de choisir',await p.getByRole('button',{name:'Garder ce réglage'}).isDisabled());
    await p.getByRole('button',{name:'Découpe 45 % 2500 mm/min',exact:true}).click();if(CAP)await p.screenshot({path:CAP+'/grille_papier.png'});await p.getByRole('button',{name:'Garder ce réglage'}).click();await p.waitForTimeout(400);
    test('grilles : réglage gardé',await p.evaluate(()=>{const m=etat.matieres.find(m=>m.nom==='Papier 80 g');return m.teste&&m.puissance===45&&m.vitesse===2500&&etat.decoupe.matiere==='Papier 80 g'&&etat.decoupe.puissance===45;}));
    await choisir('Matière à tester','c2');await choisir('Phase','deux');const[d]=await Promise.all([p.waitForEvent('download'),(async()=>{await p.getByRole('button',{name:'G-code de la grille'}).click();await p.getByRole('button',{name:'✓ Valider'}).click();})()]);
    const x=fs.readFileSync(await d.path(),'utf8');test('grilles : fichier des deux phases',d.suggestedFilename()==='Grille_Carton_ep_2_gravure_et_decoupe.nc'&&x.indexOf('Gravure, colonnes')<x.indexOf('Decoupe, colonnes'),d.suggestedFilename());
    await p.locator('.apercu.grilles').scrollIntoViewIfNeeded();if(CAP)await p.screenshot({path:CAP+'/grille_carton.png'});
    // Départ, tour de la grille et test de placement
    test('grilles : départ montré',await p.locator('.apercu.grilles .depart').count()===1&&/coin avant gauche.*14 mm à droite et 8 mm/.test(await p.locator('details',{has:p.locator('.apercu.grilles')}).innerText()));
    const q2=await p.evaluate(()=>['coin','centre'].flatMap(o=>[['laser','eteint'],['laser','faible'],['croix','faible']].map(([v,t])=>{const e=JSON.parse(JSON.stringify(etat));Object.assign(e.machine,{origine:o,viseur:v,tour:t,vx:v==='croix'?12:0,vy:v==='croix'?-7:0});
      const g=grilleTest(e),a=fichierTour(e,g.l,g.h,'la grille'),b=fichierPlacement(e);return {o,v,t,d:[...a.defauts,...b.defauts],a:a.texte,b:b.texte,l:g.l,h:g.h};})));
    const bornes=x=>{let S=0,m=0,on=false;const X=[],Y=[];for(const l of x.split('\n')){if(/^M[345]/.test(l))on=!/^M5/.test(l);const s=l.match(/S(\d+)/);if(s)S=+s[1];if(on)m=Math.max(m,S);const c=l.match(/^G1 X(-?[\d.]+) Y(-?[\d.]+)/);if(c){X.push(+c[1]);Y.push(+c[2]);}}return {m,l:Math.max(...X)-Math.min(...X),h:Math.max(...Y)-Math.min(...Y),x:Math.min(...X),y:Math.min(...Y)};};
    test('grilles : tours sûrs',q2.every(z=>{const w=bornes(z.a);return !z.d.length&&w.l===z.l&&w.h===z.h&&w.m===(z.v==='laser'&&z.t==='faible'?10:0);}),JSON.stringify(q2.map(z=>[z.o,z.v,z.t,z.d,bornes(z.a)])));
    test('grilles : tour au même endroit que la grille',bornes(q2[0].a).x===0&&bornes(q2[3].a).x===-q2[3].l/2&&bornes(q2[2].a).x===-12&&bornes(q2[2].a).y===7);
    test('grilles : placement 100 x 60',q2.every(z=>{const w=bornes(z.b);return w.l===100&&w.h===60&&w.m===120;}));
    await p.locator('details',{has:p.locator('.apercu.grilles')}).getByLabel('Contour de vérification').selectOption('faible');await p.waitForTimeout(300);await p.locator('.apercu.grilles').scrollIntoViewIfNeeded();if(CAP)await p.locator('details',{has:p.locator('.apercu.grilles')}).screenshot({path:CAP+'/grille_tour.png'});
    await p.getByRole('button',{name:'Faire le tour de la grille'}).click();test('grilles : lunettes demandées',/lunettes/.test(await p.locator('dialog').innerText()));if(CAP)await p.screenshot({path:CAP+'/tour_fenetre.png'});
    const[dt]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'✓ Valider'}).click()]);test('grilles : fichier du tour',dt.suggestedFilename()==='Tour_86_x_145.nc',dt.suggestedFilename());
    const pan=await p.evaluate(()=>{const f=fichierPosition(etat,res,0,'vide');return [f.defauts.length,/M3 S0\nG1 [^\n]* S10 F3000/.test(f.texte)];});test('contour du panneau, point faible',pan[0]===0&&pan[1],JSON.stringify(pan));
    test('grilles : sauvegarde relue',await p.evaluate(()=>JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).grille)===JSON.stringify(etat.grille)));
    // Anciennes sauvegardes : valeurs jamais essayées remplacées, les tiennes gardées
    const anc=await p.evaluate(()=>{const f=(v,t,s)=>{const e=JSON.parse(JSON.stringify(etatDepart()));e.version=v;const m=e.matieres.find(m=>m.nom==='Carton ép. 1');Object.assign(m,{puissance:s,vitesse:1400,teste:t});e.decoupe=Object.assign({matiere:m.nom},extraire(m));e.grille.modele='fin';[e.grille.pmin,e.grille.pmax,e.grille.np,e.grille.vmin,e.grille.vmax,e.grille.nv]=[4,20,5,2000,6000,5];const n=normaliser(e),q=n.matieres.find(m=>m.nom==='Carton ép. 1');return [q.puissance,q.teste,n.decoupe.puissance,n.grille.pmax].join();};return [f(2,false,70),f(2,true,70),f(2,false,65),f(3,false,70)];});
    test('grilles : anciennes valeurs mises à jour',anc.join('|')==='90,true,90,40|70,true,70,40|65,false,65,40|70,false,70,20',anc);
    test('grilles : pas de débordement',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  // Tableau à cadres : une image de 3 cadres, une phase par cadre
  if(PARTIE==='cadres'){
    const c=await nav.newContext({viewport:{width:412,height:900}}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(15000);await p.goto(URL);
    const image=n=>p.evaluate(n=>{const c=document.createElement('canvas');c.width=500;c.height=40+n*380;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
      for(let i=0;i<n;i++){const y=30+i*380;x.fillStyle='#000';x.fillRect(70,y,360,360);x.fillStyle='#fff';x.fillRect(86,y+16,328,328);x.fillStyle='#000';for(let k=0;k<=i;k++)x.fillRect(130+k*90,y,30,360);x.fillRect(70,y+150+i*20,360,3);}return c.toDataURL().split(',')[1];},n);
    const charger=async(d,nom)=>{const [q]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#debut').getByRole('button',{name:'Tableau à cadres'}).click()]);await q.setFiles({name:nom,mimeType:'image/png',buffer:Buffer.from(d,'base64')});await p.waitForFunction(()=>document.querySelector('dialog'));await p.waitForTimeout(500);};
    const tab=()=>p.locator('#reglagesCadres').innerText(),taille=async(n,v)=>{await p.locator('dialog').getByLabel(n).fill(String(v));await p.locator('dialog').getByLabel(n).press('Tab');await p.waitForTimeout(1200);};
    await charger(await image(3),'bambou.png');let t=await tab();
    test('cadres : tableau des réglages',/390 et 780/.test(t)&&(t.match(/Phase \d/g)||[]).length===3,t);
    await taille('Hauteur de la feuille',1500);test('cadres : le nombre suit la hauteur',await p.locator('dialog').getByLabel('Nombre de cadres').inputValue()==='4');await p.locator('dialog').getByLabel('Nombre de cadres').selectOption('3');await p.waitForTimeout(900);t=await p.locator('dialog .dcorps').innerText();test('cadres : feuille trop haute signalée',/dépasse la zone/.test(t),t.slice(0,300));
    await taille('Hauteur de la feuille',1170);if(CAP)await p.screenshot({path:CAP+'/cadres.png'});
    await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForFunction(()=>etat.panneau.h===1170);await p.waitForTimeout(700);
    const r=await p.evaluate(()=>{const e=normaliser(JSON.parse(JSON.stringify(etat)));accorder(e);const u=calculer(e);return {n:res.positions.length,b:[etat.barres.nv,etat.barres.nh],t:res.positions.map(q=>q.t),croix:res.positions.map(q=>q.croix.length),tb:res.tombent.length,mi:res.minces.length,meme:u.cle===res.cle,
      cases:res.cases.map(([a,b])=>new Set(res.trous.filter(t=>t.type==='motif'&&t.b.y0>=a&&t.b.y1<=b).map(t=>t.pos)).size),motifs:res.positions.map((_,i)=>res.trous.filter(t=>t.type==='motif'&&t.pos===i).length),d:res.positions.flatMap((_,i)=>['coupe','vide',...(i?['controle']:[])].flatMap(g=>fichierPosition(etat,res,i,g).defauts))};});
    test('cadres : trois phases, deux barres',r.n===3&&r.b.join()==='0,2',JSON.stringify(r));test('cadres : croix à chaque reprise',r.croix.join()==='2,2,0',r.croix);test('cadres : une case par phase',r.cases.join()==='1,1,1',r.cases);
    test('cadres : ordre de haut en bas',r.motifs.join()==='4,6,8',r.motifs);test('cadres : rien ne tombe, rien de trop fin',!r.tb&&!r.mi,[r.tb,r.mi]);test('cadres : G-code relu',!r.d.length,r.d);test('cadres : sauvegarde identique',r.meme);
    // 390 x 2400 : 7 cadres avec 3 dessins
    await charger(await image(3),'long.png');await taille('Hauteur de la feuille',2400);t=await tab();test('cadres : 2400 en 7 phases',(t.match(/Phase \d/g)||[]).length===7,t);if(CAP)await p.screenshot({path:CAP+'/cadres7.png'});
    await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForFunction(()=>etat.panneau.h===2400);await p.waitForTimeout(900);
    const g=await p.evaluate(()=>{const X=n=>etat.images[n].c.flat().filter((_,i)=>i%2===0);return {n:res.positions.length,nh:etat.barres.nh,croix:res.positions.map(q=>q.croix.length),motifs:res.positions.map((_,i)=>res.trous.filter(t=>t.type==='motif'&&t.pos===i).length),tb:res.tombent.length,mi:res.minces.length,pareil:JSON.stringify(etat.images[0].c)===JSON.stringify(etat.images[6].c),mir:Math.abs(Math.min(...X(0))+Math.max(...X(3))-etat.images[0].l)<0.2&&JSON.stringify(etat.images[0].c)!==JSON.stringify(etat.images[3].c),d:res.positions.flatMap((_,i)=>['coupe','vide',...(i?['controle']:[])].flatMap(k=>fichierPosition(etat,res,i,k).defauts))};});
    test('cadres : 7 phases, 6 barres, croix partout',g.n===7&&g.nh===6&&g.croix.join()==='2,2,2,2,2,2,0',JSON.stringify(g));test('cadres : dessins répétés dans l’ordre',g.motifs.join()==='4,6,8,4,6,8,4'&&g.pareil&&g.mir,JSON.stringify(g));test('cadres : 2400 solide et relu',!g.tb&&!g.mi&&!g.d.length,JSON.stringify(g));
    // Dessins prêts : la tête en carton et le dragon en papier
    for(const [v,l,h,n,pu,vi,mat] of [['tete',380,334,1,90,1400,'Carton ép. 1'],['entier',390,2400,7,35,2000,'Papier ultra fin']]){
      await p.locator('#debut').getByRole('button',{name:'Dessins prêts'}).click();await p.getByLabel('Dessin',{exact:true}).selectOption(v);await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForFunction(h=>etat.panneau.h===h,h);await p.waitForTimeout(1200);if(CAP)await p.screenshot({path:CAP+'/dragon_'+v+'.png'});
      const g=await p.evaluate(()=>{const e=normaliser(JSON.parse(JSON.stringify(etat)));accorder(e);return {l:etat.panneau.l,n:res.positions.length,d:etat.decoupe,tb:res.tombent.length,mi:res.minces.length,b:etat.machine.bords,trous:res.trous.length,t:res.positions.map(q=>q.t),r:res.alertes.filter(a=>a.niveau==='rouge').map(a=>a.texte),meme:calculer(e).cle===res.cle,def:res.positions.flatMap((_,i)=>fichierPosition(etat,res,i,'coupe').defauts)};});
      test('dessins prêts : '+v,g.l===l&&g.n===n&&g.d.puissance===pu&&g.d.vitesse===vi&&g.d.matiere===mat&&g.b===(v==='entier')&&!g.tb&&!g.mi&&!g.r.length&&!g.def.length&&g.meme&&g.trous===(v==='tete'?49:227),JSON.stringify(g));
    }
    // Panneau en échelle : 7 cadres qui se touchent, image très haute
    const ech=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=3730;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,600,3730);x.fillStyle='#000';x.fillRect(30,30,540,3670);
      for(let i=0;i<7;i++){const y=60+i*520;x.fillStyle='#fff';x.fillRect(70,y,460,490);x.fillStyle='#000';for(let k=0;k<=i;k++)x.fillRect(100+k*60,y,24,490);}return c.toDataURL().split(',')[1];});
    await charger(ech,'echelle.png');await taille('Hauteur de la feuille',2400);await p.getByRole('button',{name:'✓ Valider'}).click();await p.waitForFunction(()=>etat.nom==='echelle');await p.waitForTimeout(900);
    const h=await p.evaluate(()=>{const e=normaliser(JSON.parse(JSON.stringify(etat)));accorder(e);return {haut:res.positions.length,m:res.positions.map((_,i)=>res.trous.filter(t=>t.type==='motif'&&t.pos===i).length),croix:res.positions.map(q=>q.croix.length),meme:calculer(e).cle===res.cle&&e.images.length===7};});
    test('cadres : panneau en échelle',h.haut===7&&h.m.join()==='2,3,4,5,6,7,8'&&h.croix.join()==='2,2,2,2,2,2,0'&&h.meme,JSON.stringify(h));
    await charger(await image(2),'deux.png');t=await tab();test('cadres : deux cadres',(t.match(/Phase \d/g)||[]).length===2&&/390 . 780/.test(t),t);
  }
  // Lightbox automatique : une planche de couches, tout se monte seul
  if(PARTIE==='boite-auto'){
    const c=await nav.newContext({viewport:{width:820,height:1180}}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(15000);await p.goto(URL);await p.waitForTimeout(400);
    const bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||400),titre=()=>p.evaluate(()=>[...document.querySelectorAll('dialog')].pop()?.ariaLabel),corps=()=>p.locator('dialog .dcorps').last().textContent();
    // Planche inventée : 5 couches de l'avant vers le fond, joints très fins, reflet, ombre, un peu de travers
    const planche=o=>p.evaluate(o=>{
      const P=230,G=o.colle?2:26,nx=3,m=30,W=nx*P+(nx-1)*G+2*m,H=2*P+G+2*m,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),bois=o.inverse?'#1c1c1c':'#ececec',vide=o.inverse?'#fff':'#141414';x.fillStyle=vide;x.fillRect(0,0,W,H);
      const D=[x=>{for(let i=0;i<9;i++)for(const [a,b] of [[20+i*22,24],[20+i*22,206],[24,20+i*22],[206,20+i*22]]){x.beginPath();x.arc(a,b,11,0,7);x.fill();}},x=>{x.fillRect(20,150,190,60);x.fillRect(110,70,12,90);},x=>{x.beginPath();x.moveTo(18,212);x.lineTo(18,150);x.lineTo(80,100);x.lineTo(212,160);x.lineTo(212,212);x.fill();},x=>{x.fillRect(18,110,194,102);x.fillRect(18,40,194,25);}];
      for(let k=0;k<5;k++){x.save();x.translate(m+(k%nx)*(P+G)+P/2,m+Math.floor(k/nx)*(P+G)+P/2);if(o.travers)x.rotate((k%2?1:-1)*0.006);x.translate(-P/2,-P/2);x.fillStyle=bois;x.fillRect(0,0,P,P);x.fillStyle=vide;
        if(k<4){x.fillRect(16,16,P-32,P-32);if(o.ombre&&k===1){const g=x.createLinearGradient(16,0,90,0);g.addColorStop(0,'#707070');g.addColorStop(1,'#141414');x.fillStyle=g;x.fillRect(16,16,P-32,P-32);}x.fillStyle=bois;D[k](x);}
        else{x.beginPath();x.arc(120,70,45,0,7);x.fill();if(o.ombre){const g=x.createLinearGradient(0,0,P,P);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,0,P,P);}}x.restore();}
      if(o.petit){const r=document.createElement('canvas');r.width=W/2;r.height=H/2;const y=r.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,W/2,H/2);return r.toDataURL().split(',')[1];}
      if(!o.couche)return c.toDataURL().split(',')[1];const r=document.createElement('canvas');r.width=H;r.height=W;const y=r.getContext('2d');y.translate(H,0);y.rotate(Math.PI/2);y.drawImage(c,0,0);return r.toDataURL().split(',')[1];},o);
    const charger=async f=>{const [q]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#debut').getByRole('button',{name:'Lightbox automatique'}).click()]);await q.setFiles(f);await p.waitForFunction(()=>document.querySelector('dialog'));await att(500);},png=async(nom,o)=>charger({name:nom+'.png',mimeType:'image/png',buffer:Buffer.from(await planche(o),'base64')});
    const ordre=()=>p.evaluate(()=>[...document.querySelectorAll('dialog [aria-label^="Avancer le dessin"]')].map(b=>b.ariaLabel.split(' ').pop()).join('')),vu=()=>p.evaluate(()=>{calculMaintenant();const G=etat.images.map(q=>CL.Clipper.SimplifyPolygons(q.c.map(z=>{const c=[];for(let i=0;i<z.length;i+=2)c.push([z[i]/q.l*100,z[i+1]/q.h*100]);return versCl(c);}),CL.PolyFillType.pftEvenOdd).reduce((a,z)=>a+aireCl(z),0)).map(a=>Math.round(Math.abs(a)/100));
      return {nom:etat.nom,n:etat.lightbox.n,im:etat.images.length,feuille:etat.lightbox.feuille,par:etat.lightbox.par,f:res.feuilles.length,l:etat.plaques.l,h:etat.plaques.h,bloque:!!res.bloque,def:res.feuilles.flatMap(f=>f.passes.flatMap(t=>fichierPosition(t.e,t.r,0,'coupe').defauts)).length,vides:G,larg:Math.max(...res.feuilles.map(f=>f.L)),mode,lumiere};}),valide=async()=>{await bt('✓ Valider').click();await att(1500);};
    // Vides attendus (en % du dessin sans le tour) : [68, 68, 65, 38, 14] à peu près, quel que soit l'éclairage
    await png('nette',{});const o1=await ordre();test('boîte : 5 couches, bon ordre',o1==='12345'&&/5 couches trouvées/.test(await corps()),o1);if(CAP)await p.screenshot({path:CAP+'/ba1.png'});await valide();const a=await vu();
    test('boîte : prête à découper',a.nom==='nette'&&a.n===5&&a.im===5&&!a.bloque&&!a.def&&a.mode==='lightbox'&&a.lumiere&&a.larg<=300,JSON.stringify(a));if(CAP)await p.screenshot({path:CAP+'/ba2.png'});
    await png('collee',{colle:true,travers:true,ombre:true});const o2=await ordre();await valide();const b=await vu();test('boîte : photo collée, de travers, avec reflet et ombre',o2==='12345'&&b.im===5&&b.vides.every((v,i)=>Math.abs(v-a.vides[i])<=6)&&!b.def,JSON.stringify([o2,a.vides,b.vides]));
    await png('foncee',{inverse:true});const o3=await ordre();await valide();const d=await vu();test('boîte : panneaux foncés sur fond blanc',o3==='12345'&&d.vides.every((v,i)=>Math.abs(v-a.vides[i])<=3),JSON.stringify([o3,d.vides]));
    // Couches de 115 points seulement : les petites dents du décor (1 à 2 points) restent, à la bonne taille
    await png('petite',{petit:true});const o4=await ordre();await valide();const f=await vu();test('boîte : petite image, détails gardés',o4==='12345'&&f.vides.every((v,i)=>Math.abs(v-a.vides[i])<=2)&&!f.def&&await p.evaluate(()=>etat.images[0].c.length)>=20,JSON.stringify([o4,a.vides,f.vides,await p.evaluate(()=>[etat.images[0].c.length,etat.images[0].px])]));test('boîte : finesse annoncée sur l’image d’origine',await p.evaluate(()=>etat.images[0].px)<=115);
    // Planche couchée : remise droite, puis bouton « Tourner »
    await png('couchee',{couche:true});test('boîte : planche remise droite',/remise droite/.test(await corps())&&await ordre()==='12345',await ordre());await bt('Tourner d’un quart').click();await att(800);test('boîte : tourner d’un quart',!!(await ordre()).length);for(let i=0;i<3;i++){await bt('Tourner d’un quart').click();await att(500);}
    // Ordre, retrait, tailles, montage
    await bt('Avancer le dessin 2').click();test('boîte : couche avancée',await ordre()==='21345',await ordre());await bt('Enlever le dessin 3').click();await att();test('boîte : couche enlevée',/4 couches/.test(await corps()));
    const T=await p.locator('dialog button',{hasText:'par feuille'}).allTextContents();test('boîte : tailles et conseil',T.length>=4&&T.filter(t=>/conseillé/.test(t)).length===1&&/^30/.test(T.find(t=>/conseillé/.test(t))),T);
    await p.getByLabel('Montage').last().selectOption('peignes');await att(500);await p.locator('dialog button',{hasText:/^A4, 1 par/}).click();const dit=await p.locator('dialog button[aria-pressed=true]',{hasText:'par feuille'}).textContent();await valide();const e=await vu(),dn=dit.replace(/,(?=\d)/g,'.').match(/tableau de ([\d.]+) . ([\d.]+) cm, (\d+)/);test('boîte : taille annoncée = taille découpée',e.im===4&&!e.bloque&&!e.def&&Math.abs(e.l-10*dn[1])<4&&Math.abs(e.h-10*dn[2])<4&&e.f===+dn[3],JSON.stringify([dit,e]));
    test('boîte : projet relu pareil',await p.evaluate(()=>JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).images.map(q=>q.c))===JSON.stringify(etat.images.map(q=>q.c))));test('boîte : anciens projets gardés',await p.evaluate(async()=>(await fichesProjets()).filter(f=>['nette','collee','foncee'].includes(f.nom)).length)===3);
    // Rien de reconnaissable : fenêtre de découpe à la main, lightbox déjà cochée ; ✕ ne change rien
    const nom=await p.evaluate(()=>etat.nom);await png('nette',{});await bt('Annuler et fermer').click();await att();test('boîte : ✕ ne change rien',await p.evaluate(()=>etat.nom)===nom);
    await charger({name:'rond.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="30"/></svg>')});await att(900);test('boîte : non trouvée, on passe à la main',await titre()==='Découper une planche d’images'&&await p.getByLabel('Monter en lightbox (couches superposées)').isChecked());await bt('Annuler et fermer').click();
    await p.setViewportSize({width:360,height:740});await png('tel',{});test('boîte : téléphone',await p.evaluate(()=>{const d=[...document.querySelectorAll('dialog')].pop();return d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42);}));if(CAP)await p.screenshot({path:CAP+'/ba3.png'});await c.close();
  }
  // Une passe par cadre sans changer la taille, proportions gardées, morceau pris dans une autre image
  if(PARTIE==='passes'){
    const c=await nav.newContext({viewport:{width:820,height:1180},acceptDownloads:true}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);const bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||350);
    const L=await p.evaluate(()=>{const O=[];for(const sens of ['pousser','tirer'])for(const origine of ['coin','centre'])for(const [n,h] of [[6,200],[6,250],[8,400],[7,264],[2,300]])for(const pas of ['cachee','ecartee','tableaux']){
      const e=normaliser({});e.panneau.l=300;e.panneau.h=n*h;Object.assign(e.barres,{nh:n-1,passage:pas,unepasse:true});e.reprises.sens=sens;e.machine.origine=origine;const r=calculer(e),y=milieux(e).h,C=new Map();for(const q of r.trous)if(q.type==='motif'){const k=y.filter(v=>v<q.b.y0).length;C.set(k,(C.get(k)||new Set()).add(q.pos));}
      const V=[...C.entries()].sort((a,b)=>a[0]-b[0]).map(q=>[...q[1]].join('/')),bon=Array.from({length:n},(_,i)=>sens==='pousser'?n-1-i:i);
      O.push([[sens,origine,n,h,pas].join(' '),r.positions.length===n&&V.join()===bon.join()&&!r.horsZone&&!r.positions.some((q,i)=>fichierPosition(e,r,i,'coupe').defauts.length)&&e.panneau.h===n*h,V.join()]);}return O;});
    test('une passe par cadre : '+L.length+' cas',L.every(q=>q[1]),L.filter(q=>!q[1]));
    test('une passe par cadre : cadres trop hauts signalés',await p.evaluate(()=>{const e=normaliser({});e.panneau.l=300;e.panneau.h=1500;Object.assign(e.barres,{nh:2,passage:'ecartee',unepasse:true});e.motif.type='image';Object.assign(e.image,{l:300,h:1500,c:[20,320,520,820,1020,1320].map((y,i)=>[50,y,250,y,250,y+160,50,y+160])});const r=calculer(e);return r.alertes.some(a=>/plus hautes que ta machine/.test(a.texte));}));
    // Finesse : barrettes et fentes à la bonne largeur, trait du laser compté
    await p.locator('summary',{hasText:'Grilles de test'}).click();await bt('Pièce de finesse').click();const [fd]=await Promise.all([p.waitForEvent('download'),bt('✓ Valider').click()]),f={nc:lireNc(fs.readFileSync(await fd.path(),'utf8'))};const k=await p.evaluate(()=>etat.decoupe.kerf),R=f.nc.boucles.filter(b=>b.length===5).map(b=>({x0:Math.min(...b.map(q=>q[0]))-k/2,x1:Math.max(...b.map(q=>q[0]))+k/2,y:Math.min(...b.map(q=>q[1]))})),bas=R.filter(r=>r.y<20).sort((a,b)=>a.x0-b.x0),haut=R.filter(r=>r.y>20).sort((a,b)=>a.x0-b.x0),al=v=>Math.round(v*100)/100;
    test('finesse : barrettes et fentes exactes',bas.slice(1).map((r,i)=>al(r.x0-bas[i].x1)).join()==='0.5,0.8,1,1.5,2,3'&&haut.map(r=>al(r.x1-r.x0)).join()==='0.5,0.8,1,1.5,2,3'&&f.nc.pire===0,[bas,haut].map(l=>l.length));
    // Le bouton ne change plus la taille
    const mm=async(id,v)=>{await p.locator('#c-'+id).fill(String(v));await p.keyboard.press('Enter');await att();},taille=()=>p.evaluate(()=>[etat.panneau.l,etat.panneau.h,res.positions.length]);
    await mm('panneau-l',300);await mm('panneau-h',1500);await mm('barres-nh',5);await bt('Une case = une passe').click();await att();const u=await taille();test('bouton : 6 cadres, 6 passes, taille gardée',u.join()==='300,1500,6'&&await p.getByLabel('Une passe par cadre').isChecked(),u);
    await mm('barres-nh',2);await bt('Une case = une passe').click();await att();const troph=await p.getByRole('heading',{name:'Cadres trop hauts'}).isVisible();await bt('Annuler et fermer').click();test('bouton : demande avant de changer la taille',troph&&(await taille())[1]===1500);
    await p.getByLabel('Une passe par cadre').uncheck();await att();test('option : se retire',await p.evaluate(()=>!etat.barres.unepasse));
    // Proportions
    await mm('barres-nh',6);await mm('panneau-l',390);await mm('panneau-h',2400);await p.getByLabel('Devant une barre').selectOption('tableaux');await att();const forme=()=>p.evaluate(()=>{const F=boisFixe(etat),q=etat.panneau;return (q.h-F.h)/(q.l-F.l);}),f0=await forme();
    await mm('panneau-l',300);test('sans l’option : la hauteur ne bouge pas',(await taille())[1]===2400);await mm('panneau-l',390);await p.getByLabel('Garder les proportions').check();await mm('panneau-l',300);const t1=await taille(),f1=await forme();
    test('proportions : la hauteur suit',Math.abs(f1/f0-1)<0.001&&t1[1]<1950&&t1[1]>1850,[t1,f0,f1]);await mm('panneau-h',2400);test('proportions : la largeur suit',Math.abs((await taille())[0]-390)<0.2,await taille());
    await mm('panneau-l',2000);test('proportions : hors limites refusé',Math.abs((await taille())[0]-390)<0.2);if(CAP)await p.screenshot({path:CAP+'/cad1.png'});
    // Adapter le panneau quand chaque case a son image
    const ad=await p.evaluate(()=>{etat.panneau.l=300;etat.panneau.h=2298;etat.motif.type='image';etat.image={...etat.image,nom:'t',l:100,h:80,c:[[20,20,80,20,80,60,20,60]]};valider(true);calculMaintenant();return 1;});await att();await bt('Adapter le panneau à l’image').click();await att();
    const ro=await p.evaluate(()=>{const F=boisFixe(etat),q=etat.panneau;return (q.h-F.h)/7/(q.l-F.l);});test('adapter : un dessin par case, pas étiré',ad&&Math.abs(ro-0.8)<0.003,ro);
    // Prendre une boule dans une autre image
    const img=(nom,corps)=>({name:nom,mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800"><rect width="400" height="400" fill="#fff"/>${corps}</svg>`)});
    const cadre='<path fill-rule="evenodd" d="M0 0H400V400H0ZM30 30V370H370V30Z"/>',prendre=async(clic,f)=>{const [fc]=await Promise.all([p.waitForEvent('filechooser'),clic()]);await fc.setFiles(f);await att(700);};
    await p.evaluate(()=>{localStorage.clear();});await p.reload();await att();await prendre(()=>bt('Importer une image').click(),img('six.svg',cadre+'<path d="M190 0h20v400h-20z"/>'));await bt('✓ Valider').click();await att();
    for(const inverse of [false,true]){
      if(inverse){await bt('Régler l’image').click();await att();await p.getByLabel(/Inverser/).last().check();await att();await bt('✓ Valider').click();await att();}
      const bois=()=>p.evaluate(()=>{const s=sourcePrincipale(),c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d');x.drawImage(s.dessin,0,0,400,400);const v=(a,b)=>{const n=x.getImageData(a,b,1,1).data[0]<128;return s.reglages.inverse?!n:n;};return {milieu:v(100,300),anneau:v(100,263),creux:v(100,280),dehors:v(100,250),coin:v(66,266),rond:v(300,100)};});
      const avant=await bois();await bt('Retoucher l’image').click();await att();await prendre(async()=>{await bt('Prendre dans une autre image').click();await att();if(CAP&&!inverse)await p.screenshot({path:CAP+'/cad2.png'});await bt('Une image de mon appareil ou de ma banque').click();},img('sept.svg','<circle cx="200" cy="200" r="40"/><circle cx="200" cy="200" r="30" fill="#fff"/><path d="M190 190h20v20h-20z"/>'));
      const cv=async()=>{const b=await p.locator('canvas.retouche').last().boundingBox(),k=Math.min(b.width,b.height)*0.97/800;return (x,y)=>[b.x+b.width/2+(x*2-400)*k,b.y+b.height/2+(y*2-400)*k];};let q=await cv();
      await p.mouse.move(...q(158,158));await p.mouse.down();await p.mouse.move(...q(200,200),{steps:4});await p.mouse.move(...q(242,242),{steps:4});await p.mouse.up();await att();if(CAP&&!inverse)await p.screenshot({path:CAP+'/cad3.png'});await bt('Copier en rond').click();await att();
      q=await cv();const un=await bt('✓ Poser ici').isVisible();await p.mouse.move(...q(200,200));await p.mouse.down();await p.mouse.move(...q(150,250),{steps:4});await p.mouse.move(...q(100,300),{steps:4});await p.mouse.up();await att();if(CAP&&!inverse)await p.screenshot({path:CAP+'/cad4.png'});
      await bt('✓ Poser ici').click();await att();const re=await bt('Coller le morceau copié').isVisible();if(CAP&&!inverse)await p.screenshot({path:CAP+'/cad5.png'});await bt('✓ Valider').click();await att();await bt('✓ Valider').click();await att();const apres=await bois();
      test('morceau : boule posée au bon endroit'+(inverse?', image inversée':''),un&&re&&apres.milieu&&apres.anneau&&!apres.creux&&apres.dehors===inverse&&apres.coin===avant.coin&&apres.rond===avant.rond,JSON.stringify([avant,apres,un,re]));
      if(!inverse)await bt('Annuler').click().catch(()=>{});await p.reload();await att();await p.evaluate(()=>localStorage.clear());await p.reload();await att();if(!inverse){await prendre(()=>bt('Importer une image').click(),img('six.svg',cadre+'<path d="M190 0h20v400h-20z"/>'));await bt('✓ Valider').click();await att();}
    }
    await prendre(()=>bt('Importer une image').click(),img('six.svg',cadre));await bt('✓ Valider').click();await att();await p.setViewportSize({width:360,height:740});await bt('Retoucher l’image').click();await att();await bt('Zone').click();const b=await p.locator('canvas.retouche').boundingBox();await p.mouse.move(b.x+40,b.y+40);await p.mouse.down();await p.mouse.move(b.x+140,b.y+140,{steps:4});await p.mouse.up();await att();await bt('Copier en rond').click();await att();
    await p.getByRole('slider',{name:'Taille du morceau'}).fill('200');await p.getByRole('slider',{name:'Tourner le morceau'}).fill('45');await att();if(CAP)await p.screenshot({path:CAP+'/cad6.png'});
    test('morceau : téléphone',await p.evaluate(()=>{const d=[...document.querySelectorAll('dialog')].pop();return d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42);}));await bt('Ne pas poser').click();await c.close();
  }

  // Gravure de photo : le fichier rejoué redonne exactement la trame, laser éteint partout ailleurs
  if(PARTIE==='photo'){
    const c=await nav.newContext({viewport:{width:820,height:1180},acceptDownloads:true}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);const bt=n=>p.getByRole('button',{name:n,exact:true}).last(),att=t=>p.waitForTimeout(t||300),dial=()=>p.locator('dialog').last();
    const base={l:30,pas:0.2,mode:'points',pmin:5,pmax:25,vitesse:6000,x:5,y:7,elan:4,lumiere:0,contraste:0,nettete:0,inverse:false,allerRetour:true,forme:'entiere'};
    for(const [nom,plus] of [['points',{}],['nuances',{mode:'nuances'}],['aller simple',{allerRetour:false}],['sans élan',{elan:0,mode:'nuances'}],['élan plus grand que le bord',{x:2,elan:10}],['inversé',{inverse:true,mode:'nuances',lumiere:10,contraste:20,nettete:40}],['viseur en croix',{croix:true}]]){
      const q=await p.evaluate(([base,plus])=>{
        const o={...base,...plus},e=JSON.parse(JSON.stringify(etat));if(plus.croix)Object.assign(e.machine,{viseur:'croix',vx:-20,vy:3});const w=150,h=90,g=new Float32Array(w*h);let z=5;for(let y=0;y<h;y++)for(let x=0;x<w;x++){z=(z*16807)%2147483647;g[y*w+x]=y>40&&y<50?1:x<20?0:Math.min(1,Math.max(0,x/w+(z/2147483647-0.5)*0.2));}
        const S=trameGravure(g,w,h,o,e.machine.smax),F=fichierGravure(e,'essai',{S,w,h},o);if(F.refus)return F;
        // On rejoue le fichier point par point
        const R=new Uint16Array(w*h);let X=0,Y=0,s=0,G=0,on=false,faux=0,dehors=0,minX=1e9,vit=new Set();
        for(let l of F.texte.split('\n')){l=l.replace(/;.*/,'').trim();if(!l||/^G92/.test(l))continue;const x0=X;let b=false;for(const m of l.split(' ')){const v=+m.slice(1);if(m==='G0')G=0;else if(m==='G1')G=1;else if(m[0]==='X'){X=v;b=true;}else if(m[0]==='Y'){Y=v;b=true;}else if(m[0]==='S')s=v;else if(m[0]==='F')vit.add(v);else if(m[0]==='M')on=v===4||v===3;}
          if(!b)continue;if(G===0&&s)faux++;if(G===1)minX=Math.min(minX,x0,X);if(G===1&&on&&s){const j=h-1-Math.round((Y-o.y)/o.pas-0.5),a=Math.round((Math.min(x0,X)-o.x)/o.pas),k=Math.round((Math.max(x0,X)-o.x)/o.pas);if(j<0||j>=h||a<0||k>w)dehors++;else for(let i=a;i<k;i++){if(R[j*w+i])faux++;R[j*w+i]=s;}}}
        let diff=0;for(let i=0;i<R.length;i++)if(R[i]!==S[i])diff++;const gauche=(()=>{let n=0;for(let y=0;y<h;y++)for(let x=0;x<20;x++)if(S[y*w+x])n++;return n/(20*h);})(),bande=S.subarray(41*w,50*w).filter(Boolean).length;
        return {diff,faux,dehors,minX,vit:[...vit],def:F.defauts,vide:F.vide.defauts,max:Math.max(...S),niveaux:new Set(S).size,rang:F.rang,gauche,bande,duree:F.duree};},[base,plus]);
      test('photo : fichier fidèle, '+nom,!q.refus&&q.diff===0&&q.faux===0&&q.dehors===0&&!q.def.length&&!q.vide.length,JSON.stringify(q));test('photo : puissance, '+nom,q.max<=250&&q.max>=200&&q.vit.join()==='6000'&&(plus.mode==='nuances'?q.niveaux>10:q.niveaux===2),JSON.stringify(q));
      if(!plus.inverse&&!plus.croix)test('photo : élan dans la zone, '+nom,Math.abs(q.minX-(base.x-(base.elan)))<0.01||plus.elan!==undefined&&q.minX>=-0.001,q.minX);if(!plus.inverse&&plus.mode!=='nuances')test('photo : blanc vide, noir plein, '+nom,q.bande<30&&q.gauche>0.8,JSON.stringify([q.bande,q.gauche]));
    }
    // Un gris moyen donne la moitié des points ; le rond laisse les coins vides
    test('photo : gris juste',await p.evaluate(b=>[0.2,0.5,0.8].every(v=>{const S=trameGravure(new Float32Array(10000).fill(v),100,100,b,1000);return Math.abs(S.filter(Boolean).length/10000-(1-v))<0.03;}),base));
    const r=await p.evaluate(b=>{const G=(o,w=100,h=100)=>fichierGravure(etat,'x',{S:new Uint16Array(w*h).fill(100),w,h},{...b,...o}),B=bandeGravure(etat,b);let n=0;const mixte=new Uint16Array(2200*1700);for(let i=0;i<mixte.length;i++)mixte[i]=i%2*100;return {large:G({pas:0.5},780,10).refus,blanc:fichierGravure(etat,'x',{S:new Uint16Array(100),w:10,h:10},b).refus,lourd:fichierGravure(etat,'x',{S:mixte,w:2200,h:1700},{...b,pas:0.15}).refus,ok:!G({}).refus,P:B.P,bdef:B.defauts,bl:B.l,bs:[...new Set([...B.texte.matchAll(/S(\d+)/g)].map(m=>+m[1]))].filter(Boolean).sort((a,b)=>a-b)};},base);
    test('photo : trop grande refusée',/Trop grand/.test(r.large)&&r.ok,r.large);test('photo : fichier trop lourd refusé',/trop lourd/.test(r.lourd),r.lourd);test('photo : toute blanche refusée',/Rien à graver/.test(r.blanc));test('photo : bande d’essai',!r.bdef.length&&r.P.length===10&&r.bs.join()===r.P.map(v=>v*10).join()&&Math.abs(r.bl-98)<1,JSON.stringify(r));
    // Par la fenêtre
    const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement('canvas');c.width=800;c.height=600;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,800,0);g.addColorStop(0,'#000');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,800,600);return c.toDataURL().split(',')[1];}),'base64'),e0=await p.evaluate(()=>JSON.stringify(etat));
    await p.evaluate(()=>{for(const d of document.querySelectorAll('#regl details'))d.open=true;});{const [f]=await Promise.all([p.waitForEvent('filechooser'),bt('Graver une photo').click()]);await f.setFiles({name:'Vacances été.png',mimeType:'image/png',buffer:png});}await att(900);
    test('photo : fenêtre',/environ/.test(await dial().textContent())&&/75/.test(await dial().locator('p').first().textContent()),await dial().locator('p').first().textContent());await dial().getByLabel('Cadrage',{exact:true}).selectOption('rond');await dial().getByLabel('Largeur (mm)').fill('60');await dial().getByLabel('Largeur (mm)').press('Enter');await att(400);test('photo : rond de 60',/^60 [x×] 60 mm/.test(await dial().locator('p').first().textContent()),await dial().locator('p').first().textContent());if(CAP)await p.screenshot({path:CAP+'/photo.png'});
    {const a=await p.evaluate(()=>photo.cx),b=await p.locator('canvas.compo').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+100);await p.mouse.down();await p.mouse.move(b.x+b.width/2+80,b.y+100,{steps:4});await p.mouse.up();await att();test('photo : le doigt déplace',await p.evaluate(()=>photo.cx)<a);}
    for(const [nom,fich] of [['Contour à vide','Vacances_ete_gravure_contour_a_vide.nc'],['Bande d’essai','Bande_d_essai_gravure.nc'],['Graver','Vacances_ete_gravure.nc']]){await bt(nom).click();await att(500);const [d]=await Promise.all([p.waitForEvent('download'),bt('✓ Valider').click()]);test('photo : '+nom,d.suggestedFilename()===fich,d.suggestedFilename());await att(200);}
    await bt('✓ Valider').click();await att();test('photo : le projet ne change pas',await p.evaluate(()=>JSON.stringify(etat))===e0);await p.setViewportSize({width:360,height:740});await bt('Graver une photo').click();await att(500);test('photo : réglages retrouvés',await dial().getByLabel('Largeur (mm)').inputValue()==='60');
    const z=await p.evaluate(()=>{const d=document.querySelector('dialog');return [d.scrollWidth<=d.clientWidth+1,[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42)];});test('photo : téléphone',z.every(Boolean),z);await dial().getByLabel('Largeur (mm)').fill('200');await dial().getByLabel('Largeur (mm)').press('Enter');await bt('Annuler et fermer').click();await bt('Graver une photo').click();await att(500);test('photo : ✕ ne garde rien',await dial().getByLabel('Largeur (mm)').inputValue()==='60');
    await p.evaluate(()=>localStorage.setItem(CLE_PHOTO,'{"l":"a","pas":-3,"forme":"x"}'));test('photo : mémoire abîmée',await p.evaluate(()=>{const o=lirePhoto();return o.l===100&&o.pas===0.05&&o.forme==='entiere';}));await c.close();
  }
  // Import DXF : entités, blocs, unités, calques, vraie taille
  if(PARTIE==='dxf'){
    const E=(t,...q)=>['0',t,...q.flat().map(String)].join('\n')+'\n',doc=(ent,{u=4,blocs=''}={})=>`0\nSECTION\n2\nHEADER\n`+(u===null?'':`9\n$INSUNITS\n70\n${u}\n`)+`0\nENDSEC\n0\nSECTION\n2\nBLOCKS\n${blocs}0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${ent}0\nENDSEC\n0\nEOF\n`,
      rect=(x,y,l,h,c='0')=>E('LWPOLYLINE',[8,c,90,4,70,1,10,x,20,y,10,x+l,20,y,10,x+l,20,y+h,10,x,20,y+h]),ligne=(a,b,c,d,q='0')=>E('LINE',[8,q,10,a,20,b,11,c,21,d]);
    const lire=(txt,force=0)=>p.evaluate(([t,f])=>{try{const D=lireDxf(t,f),R=bouclerDxf(D.S);return {n:R.B.length,ouverts:R.ouverts,aires:R.B.map(c=>Math.abs(aireCl(versCl(c)))).sort((a,b)=>a-b),b:etendue(R.B),calques:D.calques,unite:D.unite,ignores:D.ignores};}catch(e){return {err:e.message};}},[txt,force]),pres=(a,b,t=0.01)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(b));let q;
    q=await lire(doc(E('CIRCLE',[8,0,10,50,20,40,40,10])));test('dxf : cercle',q.n===1&&pres(q.aires[0],Math.PI*100,0.002)&&pres(q.b.x0,40)&&pres(q.b.y1,50),JSON.stringify(q));
    q=await lire(doc(ligne(0,0,30,0)+ligne(30,20,30,0)+ligne(30,20,0.04,20)+ligne(0,20,0,0)));test('dxf : lignes en désordre',q.n===1&&!q.ouverts&&pres(q.aires[0],600),JSON.stringify(q));
    q=await lire(doc(E('ARC',[8,0,10,0,20,0,40,10,50,0,51,180])+ligne(-10,0,10,0)));test('dxf : demi-rond',q.n===1&&pres(q.aires[0],Math.PI*50,0.003)&&pres(q.b.y1,10),JSON.stringify(q));
    q=await lire(doc(E('ARC',[8,0,10,0,20,0,40,10,50,270,51,90])+ligne(0,-10,0,10)));test('dxf : arc à cheval sur zéro',q.n===1&&pres(q.b.x1,10)&&pres(q.b.x0,0),JSON.stringify(q));
    q=await lire(doc(E('LWPOLYLINE',[8,0,70,1,10,0,20,0,42,1,10,20,20,0,42,1])));test('dxf : arrondis de polyligne',q.n===1&&pres(q.aires[0],Math.PI*100,0.003)&&pres(q.b.y0,-10)&&pres(q.b.y1,10),JSON.stringify(q));
    q=await lire(doc(E('POLYLINE',[8,0,66,1,70,1])+[[0,0],[40,0],[40,10],[0,10]].map(([x,y])=>E('VERTEX',[8,0,10,x,20,y])).join('')+E('SEQEND',[8,0])));test('dxf : ancienne polyligne',q.n===1&&pres(q.aires[0],400),JSON.stringify(q));
    q=await lire(doc(E('ELLIPSE',[8,0,10,5,20,5,11,0,21,20,40,0.5,41,0,42,6.283185307])));test('dxf : ellipse',q.n===1&&pres(q.aires[0],Math.PI*200,0.003)&&pres(q.b.y1,25)&&pres(q.b.x1,15),JSON.stringify(q));
    q=await lire(doc(E('SPLINE',[8,0,70,8,71,2,72,7,73,4,40,0,40,0,40,0,40,0.5,40,1,40,1,40,1,10,0,20,0,10,10,20,20,10,30,20,20,10,40,20,0])+ligne(40,0,0,0)));test('dxf : courbe',q.n===1&&pres(q.b.y1,20,0.05)&&q.aires[0]>400&&q.aires[0]<800,JSON.stringify(q));
    q=await lire(doc(E('INSERT',[8,'A',2,'B',10,100,20,50,41,2,42,2,50,90])+E('INSERT',[8,'A',2,'B',10,0,20,0,70,3,71,2,44,20,45,30]),{blocs:E('BLOCK',[8,0,2,'B',10,1,20,1])+rect(1,1,10,5)+E('ENDBLK',[8,0])}));test('dxf : blocs tournés et répétés',q.n===7&&pres(q.aires[6],200)&&pres(q.b.x1,100)&&pres(q.b.y1,70)&&q.calques.join()==='A',JSON.stringify(q));
    q=await lire(doc(rect(0,0,10,20),{u:5}));test('dxf : centimètres',pres(q.b.y1,200)&&q.unite===5);q=await lire(doc(rect(0,0,1,2),{u:1}));test('dxf : pouces',pres(q.b.y1,50.8));q=await lire(doc(rect(0,0,1,2),{u:null}),10);test('dxf : unité forcée',pres(q.b.y1,20)&&q.unite===0);
    q=await lire(doc(rect(0,0,50,50)+rect(0,0,50,50)+rect(10,10,5,5)+ligne(60,0,80,0)+E('TEXT',[8,0,1,'bonjour'])));test('dxf : doublon, trait ouvert, texte',q.n===2&&q.ouverts===1&&q.ignores.texte===1,JSON.stringify(q));
    q=await lire(doc(rect(0,0,50,50)).replace(/\n/g,'\r\n'));test('dxf : retours de Windows',q.n===1);q=await lire(doc(E('CIRCLE',[8,0,10,20,20,0,40,5,230,-1])));test('dxf : vu de dessous',pres(q.b.x0,-25),JSON.stringify(q));
    q=await lire('bonjour\nmonde\n');test('dxf : abîmé refusé',q.err==='dxf');
    // Notre propre export relu : mêmes trous, même taille
    q=await p.evaluate(()=>{etat.machine.bords=false;valider();calculMaintenant();const R=bouclerDxf(lireDxf(dxf(etat,res)).S),b=etendue(R.B),n=res.trous.length;return [R.B.length,n+1,b.x1-b.x0,b.y1-b.y0,etat.panneau.l,etat.panneau.h,R.ouverts];});test('dxf : notre export se relit',q[0]===q[1]&&pres(q[2],q[4],0.002)&&pres(q[3],q[5],0.002)&&!q[6],q);
    // Par la fenêtre : la feuille prend la taille du plan, les trous sont à leur place au centième
    const plan=doc(rect(10,20,200,150,'BORD')+E('CIRCLE',[8,'TROUS',10,60,20,60,40,10])+rect(120,60,40,30,'TROUS')+rect(130,70,20,10,'TROUS')+rect(40,140,20,5,'COTES')),mettre=async(nom,t)=>{await p.setInputFiles('#fichierImage',{name:nom,mimeType:'application/octet-stream',buffer:Buffer.from(t)});await p.waitForTimeout(500);},bt=n=>p.getByRole('button',{name:n}).last(),dial=()=>p.locator('dialog').last();
    await mettre('plan.dxf',plan);test('dxf : fenêtre',/Feuille : 200 x 150 mm/.test((await dial().textContent()).replace(/×/g,'x').replace(/\s/g,' ')),await dial().textContent());await dial().getByLabel('COTES').uncheck();if(CAP)await p.screenshot({path:CAP+'/dxf.png'});await bt('✓ Valider').click();await p.waitForTimeout(700);
    q=await p.evaluate(()=>{calculMaintenant();return {l:etat.panneau.l,h:etat.panneau.h,t:res.trous.map(t=>{const b=etendue([t.nominal]);return [b.x0,b.y0,b.x1,b.y1,(t.iles||[]).length].map(v=>+v.toFixed(2));}).sort((a,b)=>a[0]-b[0]),ponts:res.ponts.length,def:fichierPosition(etat,res,0,'coupe').defauts,relu:JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).image)===JSON.stringify(etat.image)};});
    test('dxf : taille et place exactes',q.l===200&&q.h===150&&pres(q.t[0][0],40)&&pres(q.t[0][1],30)&&pres(q.t[0][2],60)&&q.t.some(t=>pres(t[0],110)&&pres(t[1],40))&&!q.def.length&&q.relu,JSON.stringify(q));test('dxf : ponts pour le morceau du milieu',q.ponts>=2,q.ponts);
    // Pièces de bois à garder, puis dans une couche de lightbox, puis dans la table de travail
    await mettre('piece.dxf',doc(E('CIRCLE',[8,0,10,0,20,0,40,40])));await dial().getByLabel('Ce que le dessin représente').selectOption('p');await bt('✓ Valider').click();await p.waitForTimeout(700);q=await p.evaluate(()=>{calculMaintenant();return [etat.panneau.l,etat.panneau.h,res.ponts.length,res.trous.length];});test('dxf : pièce tenue par des ponts',q[0]===100&&q[1]===100&&q[2]>=2&&q[3]>=2,q);
    await p.evaluate(()=>{activerLightbox(2);valider(true);cibleImage=2;});await mettre('c.dxf',plan);test('dxf : mis à la taille de la couche',/taille de sa case/.test(await dial().textContent()));await bt('✓ Valider').click();await p.waitForTimeout(600);test('dxf : couche posée',await p.evaluate(()=>{calculMaintenant();return imageDe(etat,2).nom==='c'&&etat.lightbox.actif&&!res.bloque;}));
    await p.evaluate(()=>ouvrirTable());await p.waitForTimeout(400);const [f]=await Promise.all([p.waitForEvent('filechooser'),bt('+ Ajouter des images').click()]);await f.setFiles({name:'t.dxf',mimeType:'',buffer:Buffer.from(plan)});await p.waitForTimeout(700);await bt('✓ Valider').click();await p.waitForTimeout(500);test('dxf : sur la table de travail',await p.locator('dialog').getByRole('button',{name:/^\d\. t$/}).count()===1);await bt('Annuler et fermer').click();
    for(const [nom,t,m] of [['a.dwg','AC1027xxxxxxxxxxxxxxx',/DWG/],['b.dxf','AutoCAD Binary DXF\r\n',/binaire/],['c.dxf',doc(ligne(0,0,10,0)),/aucune forme fermée/],['d.dxf','rien',/abîmé/]]){await p.evaluate(()=>{cibleImage=0;baseFusion=null;});await mettre(nom,t);test('dxf : refus clair '+nom,m.test(await dial().textContent()),await dial().textContent());await bt('✓ Valider').click();await p.waitForTimeout(150);}
  }
  // Photophore : les dents se complètent aux coins, le fond entre dans ses fentes, tout tient sur les feuilles
  if(PARTIE==='photophore'){
    const bt=n=>p.getByRole('button',{name:n}).last();
    await p.evaluate(()=>{etat.motif.type='image';for(let i=0;i<4;i++)poserCase(i+1,{cadrage:'etirer',nom:'f'+(i+1),l:100,h:100,c:[[0,0,100,0,100,100,0,100]]});activerLightbox(3);valider(true);calculMaintenant();});
    await p.waitForTimeout(400);await p.getByLabel('Montage',{exact:true}).selectOption('photophore');await p.waitForTimeout(700);test('photophore : quatre faces',await p.evaluate(()=>etat.lightbox.n===4&&res.plaques.length===4&&!res.bloque));test('photophore : flamme déconseillée',await p.getByText('Bougie à LED seulement').isVisible());
    test('photophore : réglages des couches cachés',!await p.getByLabel('Nombre de couches',{exact:true}).isVisible()&&!await p.getByLabel('Nombre de crans',{exact:true}).isVisible()&&await p.getByLabel('Hauteur des dents',{exact:true}).isVisible());
    for(const [l,h,dent,fondH,ep,jeu,feuille] of [[100,120,12,8,3,0.1,'30x30'],[60,60,20,5,3,0,'a4'],[140,95,9,12,5,0.2,'a3'],[180,250,15,8,4,0.15,'a3'],[120,121,40,20,2,0.1,'30x30']]){
      const q=await p.evaluate(([l,h,dent,fondH,ep,jeu,feuille])=>{Object.assign(etat.lightbox,{phl:l,phh:h,dent,fondH,jeu,feuille});etat.decoupe.epaisseur=ep;valider(true);calculMaintenant();
        const F=res.plaques.map(t=>versCl(t.r.contour)),dans=(c,x,y)=>CL.Clipper.PointInPolygon({X:Math.round(x*U),Y:Math.round(y*U)},c)!==0,D=[];let deux=0,vide=0,total=0;
        // Coin entre une face et la suivante : à chaque hauteur, une seule des deux a du bois
        for(let i=0;i<4;i++)for(let y=0.05;y<h;y+=0.1){const a=dans(F[i],l-ep/2,y),b=dans(F[(i+1)%4],ep/2,y);total++;if(a&&b)deux++;if(!a&&!b)vide++;}
        const P=res.feuilles.flatMap(f=>f.pieces),fond=fondPhotophore(etat,l),B=etendue([fond.contour]),fe=res.plaques.map(t=>etendue([t.r.trous[t.r.trous.length-1].nominal])),tenon=fond.contour.filter(z=>Math.abs(z[1])<1e-6).map(z=>z[0]),motif=res.plaques.map(t=>etendue(t.r.trous.slice(0,-1).map(x=>x.nominal)));
        let chev=0;for(const f of res.feuilles){const C=f.r.contours.map(c=>decaler([versCl(c)],etat.lightbox.ecart/2-0.1));C.forEach((a,i)=>C.slice(i+1).forEach(b=>{chev+=booleen(CL.ClipType.ctIntersection,[...a],b).reduce((s,x)=>s+Math.abs(aireCl(x)),0);}));}
        return {bloque:res.bloque,deux,vide:vide/total,dents:dentsPhotophore(etat,h),noms:P.map(x=>x.nom).sort().join(),fond:[B.x1-B.x0,B.y1-B.y0],fe:fe.map(b=>[b.x1-b.x0,b.y1-b.y0,b.y0,(b.x0+b.x1)/2]),tenon:Math.max(...tenon)-Math.min(...tenon),motif,chev,def:res.feuilles.flatMap(f=>f.passes.flatMap(t=>['coupe','vide'].flatMap(g=>fichierPosition(t.e,t.r,0,g).defauts))),trous:P.map(x=>x.trous.length),plaqueCoupe:Math.abs(aireCl(versCl(res.plaques[0].r.contourCoupe)))>Math.abs(aireCl(F[0]))};},[l,h,dent,fondH,ep,jeu,feuille]);
      const nom=`photophore ${l}x${h}x${ep}`;test(nom+' : pièces',!q.bloque&&q.noms==='Face 1,Face 2,Face 3,Face 4,Fond'&&!q.def.length&&q.chev===0&&q.plaqueCoupe,JSON.stringify(q));
      test(nom+' : coins emboîtés',q.deux===0&&q.vide<=(q.dents.n-1)*jeu/h+0.01&&q.dents.n%2===1&&q.dents.n>=3,[q.deux,q.vide]);test(nom+' : fond dans ses fentes',q.fond.every(v=>Math.abs(v-l)<0.01)&&q.fe.every(f=>Math.abs(f[0]-q.tenon-jeu)<0.01&&Math.abs(f[1]-ep-jeu)<0.01&&Math.abs(f[2]-fondH)<0.01&&Math.abs(f[3]-l/2)<0.01),JSON.stringify([q.fe[0],q.tenon]));
      test(nom+' : dessin loin des dents et du fond',q.motif.every(b=>b.x0>=ep+4.9&&b.x1<=l-ep-4.9&&b.y0>=fondH+ep+jeu+4.9),JSON.stringify(q.motif[0]));
    }
    test('photophore : trop grand refusé',await p.evaluate(()=>{Object.assign(etat.lightbox,{phl:380,phh:380,feuille:'30x30'});valider();calculMaintenant();return res.bloque&&res.alertes.some(a=>/une face ne tient pas/.test(a.texte));}));test('photophore : trop étroit refusé',await p.evaluate(()=>{Object.assign(etat.lightbox,{phl:60,phh:100});etat.decoupe.epaisseur=5;valider();calculMaintenant();return res.bloque;}));
    await p.evaluate(()=>{Object.assign(etat.lightbox,{phl:100,phh:120,dent:12,fondH:8,jeu:0.1});etat.decoupe.epaisseur=3;poserCase(2,{cadrage:'contenir',nom:'losange',l:100,h:100,c:[[50,5,95,50,50,95,5,50]]});valider(true);calculMaintenant();mode='lightbox';majVue();recentrer();});await p.waitForTimeout(300);if(CAP)await p.screenshot({path:CAP+'/photophore.png'});
    // Tourner, allumer, puis passer dans un lot et rouvrir
    const pix=()=>p.evaluate(()=>toile.toDataURL().length);const a=await pix();await p.locator('#curseur').fill('30');await p.waitForTimeout(200);test('photophore : tourne',await p.locator('#rang').textContent()==='108°'&&await pix()!==a);
    test('photophore : dans un lot',await p.evaluate(()=>{const e=normaliser(JSON.parse(JSON.stringify(etat))),R=calculerLot({l:300,h:390,bord:5,ecart:4,tourner:true},[{nom:'P',n:1,e}],etat);return !R.refus&&R.feuilles.length===1&&R.feuilles[0].pieces.length===5;}));
    test('photophore : relu à l’identique',await p.evaluate(()=>JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).lightbox)===JSON.stringify(etat.lightbox)));test('photophore : vignette',await p.evaluate(()=>vignetteProjet().length>1000));
    await p.getByLabel('Montage',{exact:true}).selectOption('peignes');await p.waitForTimeout(500);test('photophore : retour aux peignes',await p.evaluate(()=>!res.bloque&&res.feuilles.flatMap(f=>f.pieces).filter(x=>/^Peigne/.test(x.nom)).length===2&&etat.lightbox.n===4));
  }
  // Pions : mêmes trous dans toutes les couches et les cadres, un trou décalé, pièce d'essai
  if(PARTIE==='pions'){
    await p.evaluate(()=>{etat.motif.type='image';for(let i=0;i<3;i++)poserCase(i+1,{cadrage:'contenir',nom:'c'+i,l:100,h:100,c:[[10+i*5,10,90,10,90,90,10+i*5,90]]});activerLightbox(3);valider(true);calculMaintenant();});
    const vis0=await p.evaluate(()=>res.plaques[0].r.trous.filter(t=>t.type==='percage').map(t=>[t.cx,t.cy,t.r]));test('pions : vis au départ',vis0.length===4&&vis0.every(t=>t[2]===1.5));
    for(const [D,jeu,cadre,ep] of [[5,0.1,10,3],[6,0,12,3],[4,-0.1,9,5],[8,0.3,14,3]]){
      const q=await p.evaluate(([D,jeu,cadre,ep])=>{Object.assign(etat.lightbox,{pions:true,pionD:D,pionJeu:jeu,cadre});Object.assign(etat.panneau,{mh:cadre+2,mb:cadre+2,mg:cadre+2,md:cadre+2});etat.decoupe.epaisseur=ep;valider(true);calculMaintenant();
        const P=res.feuilles.flatMap(f=>f.pieces),T=P.map(x=>x.trous.filter(t=>t.type==='percage').map(t=>[t.cx,t.cy,t.r].map(v=>+v.toFixed(3))).sort((a,b)=>a[0]-b[0]||a[1]-b[1]));let mini=1/0;
        for(const x of P)for(const t of x.trous.filter(t=>t.type==='percage'))for(const o of x.trous)if(o.type==='motif')for(const c of [o.nominal])mini=Math.min(mini,distancePoint([t.cx,t.cy],c)-t.r);
        const l=etat.plaques.l,h=etat.plaques.h,G=T[0],meme=f=>G.every(t=>G.some(o=>Math.hypot(f(t)[0]-o[0],f(t)[1]-o[1])<1));
        return {n:P.length,T,mini,bord:Math.min(...G.flatMap(t=>[t[0],t[1],l-t[0],h-t[1]].map(v=>v-t[2]))),retourne:meme(t=>[l-t[0],t[1]])||meme(t=>[t[0],h-t[1]])||meme(t=>[l-t[0],h-t[1]]),coupe:Math.max(...P[0].trous.filter(t=>t.type==='percage').map(t=>etendue(t.coupe).x1-etendue(t.coupe).x0)),k:etat.decoupe.kerf,bloque:res.bloque,def:res.feuilles.flatMap(f=>f.passes.flatMap(t=>fichierPosition(t.e,t.r,0,'coupe').defauts)),note:[...document.querySelectorAll('#sectionLightbox p')].map(x=>x.textContent).find(t=>/Il te faut/.test(t))};},[D,jeu,cadre,ep]);
      const nom=`pions ${D} mm`;test(nom+' : mêmes trous partout',!q.bloque&&!q.def.length&&q.n===5&&q.T.every(t=>JSON.stringify(t)===JSON.stringify(q.T[0]))&&q.T[0].length===4,JSON.stringify(q));test(nom+' : diamètre',Math.abs(q.T[0][0][2]*2-D-jeu)<0.002&&Math.abs(q.coupe-(D+jeu-q.k))<0.05,q.coupe);
      test(nom+' : bois autour',q.bord>=1.9&&q.mini>=1.8,[q.bord,q.mini]);test(nom+' : impossible à l’envers',!q.retourne);test(nom+' : longueur',q.note.includes(`longs de ${5*ep} mm`),q.note);
    }
    const E=await p.evaluate(()=>{etat.lightbox.pionD=5;valider();const t=pieceEssaiPions(etat),x=fichierPosition(t.e,t.r,0,'coupe'),z=t.r.positions[0].elements.filter(q=>q.type==='percage').map(q=>etendue([q.pts]));return {d:x.defauts,D:z.map(b=>+(b.x1-b.x0+etat.decoupe.kerf).toFixed(2)),e:z.slice(1).map((b,i)=>b.x0-z[i].x1),h:t.h,l:t.l,b:[z[0].x0,t.l-z[4].x1]};});test('pions : pièce d’essai',!E.d.length&&E.D.every((d,i)=>Math.abs(d-4.9-i*0.1)<0.03)&&E.e.every(v=>v>4)&&E.b.every(v=>v>4),JSON.stringify(E));
    test('pions : cadres trop étroits signalés',await p.evaluate(()=>{etat.lightbox.cadre=6;valider();calculMaintenant();return res.alertes.some(a=>/trop étroits pour des pions/.test(a.texte));}));
    test('pions : décoché, les vis reviennent',await p.evaluate(()=>{etat.lightbox.pions=false;etat.lightbox.cadre=10;etat.decoupe.epaisseur=3;Object.assign(etat.panneau,{mh:12,mb:12,mg:12,md:12});valider();calculMaintenant();return JSON.stringify(res.plaques[0].r.trous.filter(t=>t.type==='percage').map(t=>[t.cx,t.cy,t.r]));})===JSON.stringify(vis0));
    test('pions : sans effet sur les peignes',await p.evaluate(()=>{etat.lightbox.pions=true;etat.lightbox.montage='peignes';valider();calculMaintenant();return res.trous.every(t=>t.type!=='percage');}));
    if(CAP){await p.evaluate(()=>{etat.lightbox.montage='cadres';valider(true);calculMaintenant();mode='feuilles';vue.libre=false;majVue();recentrer();});await p.waitForTimeout(400);await p.screenshot({path:CAP+'/pions.png'});}
  }
  // Lot : plusieurs projets sur les mêmes feuilles
  if(PARTIE==='lot'){
    const c=await nav.newContext({viewport:{width:820,height:1180},acceptDownloads:true}),p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);const bt=n=>p.getByRole('button',{name:n}).last(),att=t=>p.waitForTimeout(t||300);
    // Rangement de rectangles au hasard : jamais de chevauchement, espace et bord tenus, tout tient dans la zone de la machine
    const h=await p.evaluate(()=>{let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647,D=[];let essais=0,nuls=0,feuilles=0,tours=0;
      for(let n=0;n<60;n++){
        const L=200+Math.round(al()*190),H=n%3?200+Math.round(al()*190):500+Math.round(al()*280),bord=2+Math.round(al()*8),e=1+Math.round(al()*8),tourner=n%2===0,mc={zx:390,zy:390},k=0.1,P=Array.from({length:3+Math.round(al()*30)},()=>({l:15+al()*120,h:15+al()*150})),F=rangerLot(P,L,H,bord,e,k,mc,tourner);
        essais++;if(!F){nuls++;continue;}feuilles+=F.length;const vus=[];
        for(const Q of F)Q.forEach((q,i)=>{vus.push(q.i);tours+=q.tour;const z=P[q.i];if(Math.abs((q.t?z.h:z.l)-q.l)>1e-9||q.t&&!tourner)D.push('taille');
          if(q.X<bord-1e-6||q.Y<bord-1e-6||q.X+q.l>L-bord+1e-6||q.Y+q.h>H-bord+1e-6)D.push('bord '+n);if(q.tour?H-q.Y+k>390+1e-6:q.Y+q.h+k>390+1e-6)D.push('zone '+n);
          for(const o of Q.slice(i+1))if(q.X<o.X+o.l+e-1e-6&&o.X<q.X+q.l+e-1e-6&&q.Y<o.Y+o.h+e-1e-6&&o.Y<q.Y+q.h+e-1e-6)D.push('touche '+n);});
        if(vus.sort((a,b)=>a-b).join()!==P.map((_,i)=>i).join())D.push('compte '+n);
      }return {D:D.slice(0,5),essais,nuls,feuilles,tours};});
    test('lot : 60 rangements au hasard',!h.D.length&&h.nuls===0&&h.tours>0,JSON.stringify(h));
    test('lot : rangement serré',await p.evaluate(()=>rangerLot(Array.from({length:4},()=>({l:143,h:143})),300,300,5,4,0.1,{zx:390,zy:390},true).length===1&&rangerLot(Array.from({length:6},()=>({l:90,h:137})),290,290,5,5,0.1,{zx:390,zy:390},true).length===1));
    // Quart de tour : même forme, jamais en miroir
    test('lot : quart de tour sans miroir',await p.evaluate(()=>{const f=[[0,0],[40,0],[40,10],[10,10],[10,30],[0,30]],q={contour:f,coupe:f,gravures:[],trous:[{type:'percage',cx:5,cy:25,r:1,nominal:[[4,24],[6,24],[5,26]],iles:[],coupe:[Object.assign([[4,24],[6,24],[5,26]],{ile:true})]}]},a=pieceLot(q),b=pieceLot(q,true),s=c=>Math.sign(aireCl(versCl(c)));
      return a.l===40&&b.l===30&&b.h===40&&s(a.contour)===s(b.contour)&&b.trous[0].cx===5&&b.trous[0].cy===5&&b.trous[0].coupe[0].ile===true&&Math.abs(aireCl(versCl(b.contour)))===Math.abs(aireCl(versCl(f)));}));
    // Trois projets : panneau percé, plaques avec face gravée, lightbox à peignes
    await p.evaluate(async()=>{
      etat.nom='Dessous';Object.assign(etat.panneau,{l:100,h:100,mh:10,mb:10,mg:10,md:10,retrait:6});etat.motif.echelle=40;valider(true);calculMaintenant();await garderProjet();
      await changerProjet(()=>etatDepart(),-1);etat.nom='Long';Object.assign(etat.panneau,{l:60,h:140,mh:12,mb:12,mg:12,md:12,retrait:6});etat.motif.echelle=30;valider(true);calculMaintenant();await garderProjet();
      await changerProjet(()=>etatDepart(),-1);etat.nom='Lampe';const im=l=>({cadrage:'contenir',nom:'i'+l,l:100,h:100,c:[[20,20,80,20,80,80,20,80]]});etat.motif.type='image';poserCase(1,im(1));poserCase(2,im(2));etat.lightbox.montage='peignes';activerLightbox(2);valider(true);calculMaintenant();await garderProjet();
      await changerProjet(()=>etatDepart(),-1);etat.nom='Grand';valider(true);calculMaintenant();await garderProjet();});
    const lot=(T,noms,plus)=>p.evaluate(async([T,noms,plus])=>{const L=await fichesProjets(),O=[];for(const [nom,n] of noms){const f=L.find(x=>x.nom===nom);O.push({nom,n,e:normaliser(JSON.parse(await enProjets('readonly',(_,b)=>b.get(f.id))))});}
      const base=JSON.parse(JSON.stringify(etat));if(plus&&plus.ep)base.decoupe.epaisseur=plus.ep;const R=calculerLot({l:300,h:300,bord:5,ecart:4,tourner:true,...T},O,base);if(R.refus)return {refus:R.refus};
      const F=R.feuilles,trait=base.decoupe.kerf/2;let chev=0,defauts=[],coupes=0;
      for(const f of F){const C=f.r.contours.map(c=>decaler([versCl(c)],1.9));C.forEach((a,i)=>C.slice(i+1).forEach(b=>{chev+=booleen(CL.ClipType.ctIntersection,a,b).reduce((s,x)=>s+Math.abs(aireCl(x)),0);}));for(const t of f.passes){for(const g of ['coupe','vide']){const x=fichierPosition(t.e,t.r,0,g);defauts.push(...x.defauts);if(g==='coupe')coupes+=t.r.positions[0].elements.filter(z=>z.type==='contour').length;}}}
      const enc=F.flatMap(f=>f.pieces).filter(q=>/^Couche/.test(q.nom)&&q.l>q.h-1).slice(0,1).map(q=>{const X=[],P=q.contour,y=2;P.forEach((a,i)=>{const b=P[(i+1)%P.length];if((a[1]>y)!==(b[1]>y))X.push(a[0]);});X.sort((a,b)=>a-b);return X.length===6?X[2]-X[1]:null;});
      return {n:F.length,chev,defauts,coupes,pieces:F.map(f=>f.pieces.map(q=>q.objet+' '+q.nom)).flat().sort(),notes:R.notes,passes:F.map(f=>f.passes.length),noms:F.flatMap(f=>f.passes.map(t=>nomFichier(t.e,t.r))),trous:F.map(f=>f.r.trous.length).reduce((a,b)=>a+b,0),enc,dxf:dxf(F[0].e,F[0].r).length};},[T,noms,plus]);
    let q=await lot({},[['Dessous',6],['Long',4],['Lampe',1]]);test('lot : trois projets',q.n===2&&q.pieces.length===14&&q.coupes===14&&q.pieces.filter(x=>x==='Lampe Peigne').length===2&&q.pieces.filter(x=>/^Lampe Couche/.test(x)).length===2,JSON.stringify(q));
    test('lot : pièces séparées',q.chev<1e-3,q.chev);test('lot : fichiers relus sans défaut',!q.defauts.length,q.defauts);test('lot : DXF rempli',q.dxf>5000);const un=(await lot({},[['Dessous',1]])).trous;test('lot : aucun trou perdu',(await lot({},[['Dessous',5]])).trous===5*un&&un>10,un);
    q=await lot({h:600},[['Dessous',12],['Long',6]]);test('lot : feuille longue, deux côtés',!q.defauts.length&&q.passes[0]===2&&/cote_A/.test(q.noms[0])&&/cote_B/.test(q.noms[1])&&q.coupes===18&&q.chev<1e-3,JSON.stringify(q.noms));
    const e3=await lot({},[['Lampe',1]]),e5=await lot({},[['Lampe',1]],{ep:5});test('lot : encoches à l’épaisseur du lot',Math.abs(e5.enc[0]-e3.enc[0]-2)<0.02&&/prévu en 3 mm/.test(e5.notes.join()),JSON.stringify([e3.enc,e5.enc,e5.notes]));
    q=await lot({},[['Dessous',1],['Grand',1]]);test('lot : trop grand refusé',/Grand.*ne tient pas/.test(q.refus),q.refus);q=await lot({},[['Dessous',99],['Long',99],['Dessous',99]]);test('lot : trop de pièces refusé',/Trop de pièces/.test(q.refus));q=await lot({l:500,h:500},[['Dessous',1]]);test('lot : feuille trop large refusée',/trop large/.test(q.refus));q=await lot({h:1000},[['Dessous',1]]);test('lot : feuille trop longue refusée',/trop longue/.test(q.refus));
    // Fenêtre : ajouter, compter, exporter, retrouver le lot
    const etat0=await p.evaluate(()=>JSON.stringify(etat));const ouvrir=async()=>{await p.locator('#debut').getByRole('button',{name:'Mes projets'}).click();await att();await bt('Lot : plusieurs projets sur une feuille').click();await att(500);};
    await ouvrir();await bt('Mettre dans le lot Dessous').click();await bt('Mettre dans le lot Lampe').click();await bt('Un de plus : Dessous').click();await att(1500);test('lot : fenêtre',/1 feuille\(s\), 6 pièces/.test(await p.locator('dialog').textContent())&&await p.locator('dialog canvas.feuille').count()===1,await p.locator('dialog').textContent());
    await bt('Découper').click();await att();const [d]=await Promise.all([p.waitForEvent('download'),bt('✓ Valider').click()]);test('lot : fichier',d.suggestedFilename()==='Lot_feuille_1.nc',d.suggestedFilename());await att();
    await p.locator('dialog').getByLabel('Largeur de la feuille').fill('80');await p.locator('dialog').getByLabel('Largeur de la feuille').press('Enter');await att(700);test('lot : refus affiché, plus d’export',/ne tient pas/.test(await p.locator('dialog .alerte.rouge').textContent())&&!await bt('Tous les fichiers de découpe').isVisible().catch(()=>false));await p.locator('dialog').getByLabel('Largeur de la feuille').fill('300');await p.locator('dialog').getByLabel('Largeur de la feuille').press('Enter');await att(700);
    if(CAP)await p.screenshot({path:CAP+'/lot1.png'});await bt('✓ Valider').click();await att();test('lot : ne change pas le projet affiché',await p.evaluate(()=>JSON.stringify(etat))===etat0);
    await p.setViewportSize({width:360,height:740});await ouvrir();await att(1200);test('lot : retrouvé',await p.locator('dialog output').allTextContents().then(l=>l.join())==='2,1');const z=await p.evaluate(()=>{const d=document.querySelector('dialog');return [d.scrollWidth<=d.clientWidth+1,[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42)];});test('lot : téléphone',z.every(Boolean),z);if(CAP)await p.screenshot({path:CAP+'/lot_360.png'});
    await bt('Un de moins : Lampe').click();await att(900);test('lot : enlevé, revient au choix',await bt('Mettre dans le lot Lampe').isVisible()&&/2 pièces/.test(await p.locator('dialog').textContent()));await bt('Annuler et fermer').click();await ouvrir();test('lot : ✕ ne garde rien',(await p.locator('dialog output').allTextContents()).join()==='2,1');await bt('Annuler et fermer').click();
    await p.evaluate(()=>{localStorage.setItem(CLE_LOT,'{"l":"x","objets":[{"id":999,"n":2},null,{"id":1.5}]}');});await ouvrir();test('lot : mémoire abîmée',/Touche un projet/.test(await p.locator('dialog').textContent()));await c.close();
  }
  // Mes projets : rangement, ouverture, suivi des changements, copie, suppression, sauvegarde de tous
  if(PARTIE==='projets'){
    const c=await nav.newContext({viewport:{width:820,height:1180},hasTouch:true,acceptDownloads:true}),neuve=async()=>{const p=await c.newPage();p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);await p.waitForTimeout(400);return p;};
    let p=await neuve();const bt=n=>p.getByRole('button',{name:n}).last(),att=t=>p.waitForTimeout(t||300),ok=async()=>{await bt('✓ Valider').click();await att(500);},liste=()=>p.evaluate(async()=>(await fichesProjets()).map(f=>f.nom).sort().join()),val=c=>p.evaluate(c=>lire(etat,c),c),regler=(c,v)=>p.evaluate(([c,v])=>{ecrire(etat,c,v);valider(true);},[c,v]),
      ouvrir=async()=>{await p.locator('#debut').getByRole('button',{name:'Mes projets'}).click();await att();},garde=id=>p.evaluate(async id=>JSON.parse(await enProjets('readonly',(_,b)=>b.get(id))),id);
    // Un dessin de départ inchangé n'encombre pas la liste
    const neuf=async()=>{await p.locator('#debut').getByRole('button',{name:'Nouveau projet'}).click();await ok();};
    await neuf();test('projets : départ non rangé',await liste()==='');
    // Un dessin commencé est rangé quand on repart de zéro, même sans l'avoir demandé
    await regler('panneau.mh',33);await regler('panneau.l',300);const un=await p.evaluate(()=>JSON.stringify(etat));await neuf();
    test('projets : ancien dessin rangé',await liste()==='Panneau'&&await val('panneau.mh')===20);test('projets : historique neuf',await p.locator('#annuler').isDisabled());
    await regler('panneau.mh',44);await ouvrir();test('projets : proposé au rangement',await bt('Garder le dessin affiché').isVisible());await bt('Garder le dessin affiché').click();await att(500);test('projets : nom libre',await liste()==='Panneau,Panneau 2'&&await p.evaluate(()=>etat.nom)==='Panneau 2'&&!await bt('Garder le dessin affiché').isVisible(),await liste());
    test('projets : affiché en vert',await p.locator('.banque .ouvert').count()===1&&/Panneau 2/.test(await p.locator('.banque .ouvert').textContent()));
    test('projets : vignettes',await p.evaluate(()=>[...document.querySelectorAll('.banque img')].every(i=>i.naturalWidth===200)));if(CAP)await p.screenshot({path:CAP+'/projets.png'});
    await p.getByRole('button',{name:'Ouvrir Panneau',exact:true}).click();await att(600);test('projets : rouvert à l’identique',await p.evaluate(()=>JSON.stringify(etat))===un);
    // Les changements suivent seuls, même après fermeture
    await regler('panneau.mh',35);await att(1700);const id1=await p.evaluate(()=>projet);test('projets : changement suivi',(await garde(id1)).panneau.mh===35);
    await regler('panneau.mh',36);await p.reload();await att(600);test('projets : même projet après fermeture',await p.evaluate(()=>projet)===id1&&await val('panneau.mh')===36);
    await regler('panneau.mh',37);await ouvrir();await bt('Ouvrir Panneau 2').click();await att(600);test('projets : dernier changement gardé en changeant',(await garde(id1)).panneau.mh===37&&await val('panneau.mh')===44&&await p.evaluate(()=>etat.nom)==='Panneau 2');
    await p.locator('#annuler').isDisabled().then(v=>test('projets : Annuler ne mélange pas',v));await att(1700);test('projets : l’autre n’a pas bougé',(await garde(id1)).panneau.mh===37&&(await garde(id1)).nom==='Panneau');
    // Renommer, copier, supprimer
    await ouvrir();await p.getByRole('button',{name:'Modifier Panneau',exact:true}).click();await p.getByLabel('Nom du projet').fill('Tête');await ok();test('projets : renommé',await liste()==='Panneau 2,Tête'&&(await garde(id1)).nom==='Tête');
    await bt('Modifier Panneau 2').click();await p.getByLabel('Nom du projet').fill('Essai');await ok();await att();test('projets : affiché renommé',await p.evaluate(()=>etat.nom)==='Essai'&&await liste()==='Essai,Tête',await liste());
    await bt('Modifier Tête').click();await bt('Faire une copie').click();await att(500);test('projets : copie',await liste()==='Essai,Tête,Tête 2',await liste());
    await bt('Ouvrir Tête 2').click();await att(600);await regler('panneau.mh',50);await att(1700);test('projets : copie indépendante',(await garde(id1)).panneau.mh===37&&await p.evaluate(()=>etat.nom)==='Tête 2');
    await ouvrir();await bt('Modifier Tête 2').click();await bt('Supprimer ce projet').click();await ok();test('projets : affiché supprimé, dessin gardé à l’écran',await liste()==='Essai,Tête'&&await val('panneau.mh')===50&&await p.evaluate(()=>projet)===0);
    // Tous les projets dans un fichier, puis remis sur un autre appareil
    const [d]=await Promise.all([p.waitForEvent('download'),bt('Sauvegarder tous mes projets').click()]),che=await d.path();await bt('Annuler et fermer').click();await neuf();test('projets : supprimé ne revient pas',await liste()==='Essai,Tête',await liste());
    const c2=await nav.newContext({viewport:{width:360,height:740}}),p2=await c2.newPage();p2.on('pageerror',e=>erreurs.push(e.message));await p2.goto(URL);await p2.waitForTimeout(300);await p2.setInputFiles('#fichier',{name:'x.json',mimeType:'application/json',buffer:require('fs').readFileSync(che)});await p2.waitForTimeout(800);
    test('projets : remis ailleurs',await p2.evaluate(async()=>(await fichesProjets()).map(f=>f.nom+!!f.vignette).sort().join())==='Essaitrue,Têtetrue');await p2.locator('#debut').getByRole('button',{name:'Mes projets'}).click();await p2.waitForTimeout(300);
    const z=await p2.evaluate(()=>{const d=document.querySelector('dialog');return [d.scrollWidth<=d.clientWidth+1,[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42)];});test('projets : téléphone',z.every(Boolean),z);if(CAP)await p2.screenshot({path:CAP+'/projets_360.png'});await c2.close();
    // Ouvrir une sauvegarde JSON devient un projet de plus ; un fichier faux ne change rien
    await p.setInputFiles('#fichier',{name:'a.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...JSON.parse(un),nom:'Venu'}))});await att();await ok();await att(500);test('projets : JSON rangé',await liste()==='Essai,Tête,Venu'&&await p.evaluate(()=>etat.nom)==='Venu',await liste());
    await p.evaluate(()=>ajouterProjets([{etat:{app:'autre'}},null,{etat:null}]).catch(()=>{throw 0;}));test('projets : illisibles refusés',await liste()==='Essai,Tête,Venu');
    // Lightbox : table de travail et images retrouvées telles quelles
    await p.evaluate(()=>{const e=l=>({cadrage:'contenir',nom:'i'+l,l:100,h:100,c:[[20,20,80,20,80,80,20,80]]});etat.motif.type='image';poserCase(1,e(1));poserCase(2,e(2));activerLightbox(2);valider(true);calculMaintenant();});await att(300);const lb=await p.evaluate(()=>JSON.stringify(etat));await ouvrir();await bt('Ouvrir Essai').click();await att(600);test('projets : lightbox quittée',await p.evaluate(()=>mode==='matiere'&&!etat.lightbox.actif));
    await ouvrir();if(CAP)await p.screenshot({path:CAP+'/projets2.png'});await bt('Ouvrir Venu').click();await att(700);const tri=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);test('projets : lightbox retrouvée',tri(await p.evaluate(()=>etat))===tri(JSON.parse(lb))&&await p.evaluate(()=>mode==='lightbox'&&res.feuilles.length>0));
    // Chrome refuse d'enregistrer : on peut quand même repartir, et Annuler ramène le dessin
    await p.evaluate(()=>{enProjets=async()=>{throw new Error('plein');};});await regler('panneau.rayon',5);await neuf();test('projets : refus de Chrome, rien de perdu',!await val('lightbox.actif')&&!await p.locator('#annuler').isDisabled());await p.locator('#annuler').click();await att(400);test('projets : Annuler ramène le dessin',await p.evaluate(()=>etat.nom)==='Venu'&&await val('lightbox.actif'));
    await c.close();
  }
  // Table de travail : mêmes proportions pour toutes les couches, finition sur pied, sauvegarde, reprise
  if(PARTIE==='table'){
    const bt=n=>p.getByRole('button',{name:n}).last(),im=(nom,x)=>({name:nom+'.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>${x}</svg>`)}),att=t=>p.waitForTimeout(t||300),ok=async t=>{await bt('✓ Valider').click();await att(t||500);},
      choisir=(n,v)=>p.getByLabel(n).selectOption(v),taper=async(n,v)=>{const i=p.getByLabel(n);await i.fill(String(v));await i.press('Enter');await att(100);},ouvrir=async()=>{await bt('Table de travail').click();await att(500);},prendre=async(nom,F)=>{const [f]=await Promise.all([p.waitForEvent('filechooser'),bt(nom).click()]);await f.setFiles(F);await att(500);for(let i=0;i<[F].flat().length;i++)await ok();},
      titre=()=>p.evaluate(()=>[...document.querySelectorAll('dialog')].pop()?.ariaLabel),calme=()=>p.evaluate(()=>{if(aAttendre())calculMaintenant();});
    const anneau=im('anneau','<path d="M10 10h80v80h-80zM30 30v40h40v-40z"/>'),bonhomme=im('bonhomme','<path d="M40 10h20v80h-20z"/><path d="M45 20h10v10h-10z" fill="#fff"/><path d="M45 60h10v20h-10z" fill="#fff"/>');
    await ouvrir();test('table : vide au départ',await titre()==='Table de travail'&&/vide/.test(await p.locator('dialog').textContent()));
    await prendre('+ Ajouter des images',[anneau,bonhomme]);test('table : deux images, deux couches',await titre()==='Table de travail'&&await p.locator('dialog').getByRole('button',{name:/^[12]\. /}).count()===2);
    await bt('1. anneau').click();await taper('Largeur de l’image en cm','32');test('table : hauteur liée',await p.getByLabel('Hauteur de l’image en cm').inputValue()==='32');
    await bt('2. bonhomme').click();await taper('Hauteur de l’image en cm','20');test('table : largeur liée',await p.getByLabel('Largeur de l’image en cm').inputValue()==='5');if(CAP)await p.screenshot({path:CAP+'/table1.png'});
    // Un doigt déplace, puis « Centrer » et « Poser en bas »
    {const b=await p.locator('.compo.table').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2+60,b.y+b.height/2,{steps:4});await p.mouse.up();await bt('Centrer').click();}
    await ok(1200);await calme();
    const etendues=()=>p.evaluate(()=>res.plaques.map(t=>{const b=etendue(t.r.trous.flatMap(x=>[x.nominal,...(x.iles||[])]));return {...b,n:t.r.trous.length,l:etat.plaques.l,h:etat.plaques.h};}));
    const L=await p.evaluate(()=>({actif:etat.lightbox.actif,n:etat.lightbox.n,m:etat.lightbox.montage,noms:etat.images.map(q=>q.nom),t:etat.images.map(q=>[q.l,q.h]).join(),
      bois:etat.images.map(q=>{const f=[];const X=[],Y=[];q.c.forEach(l=>{for(let i=0;i<l.length;i+=2)if(l[i]>20&&l[i]<q.l-20&&l[i+1]>20&&l[i+1]<q.h-20){X.push(l[i]/q.l*40);Y.push(l[i+1]/q.h*40);}});return [Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y),(Math.max(...X)+Math.min(...X))/2,(Math.max(...Y)+Math.min(...Y))/2];})}));
    test('table : lightbox de deux couches',L.actif&&L.n===2&&L.m==='cadres'&&/anneau/.test(L.noms[0])&&/bonhomme/.test(L.noms[1]),JSON.stringify(L.noms));
    test('table : chaque image garde sa taille',Math.abs(L.bois[0][0]-32)<0.15&&Math.abs(L.bois[1][1]-20)<0.15&&Math.abs(L.bois[1][0]-5)<0.15&&new Set(L.t.match(/\d+,\d+/g)).size===1,JSON.stringify(L));
    test('table : tout est centré',L.bois.every(b=>Math.abs(b[2]-20)<0.1&&Math.abs(b[3]-20)<0.1),JSON.stringify(L.bois));
    // Fermer l'appli, la rouvrir : les images sont encore séparées
    const table=()=>p.evaluate(()=>JSON.stringify(etat.table&&[etat.table.l,etat.table.couches,etat.table.pieces.map(q=>[q.nom,q.x,q.y,Math.round(q.t),q.r,q.m,q.couche,q.c.length])])),t0=await table();
    test('table : relue sans perte',await p.evaluate(()=>JSON.stringify(normaliser(JSON.parse(JSON.stringify(etat))).table)===JSON.stringify(etat.table)));
    await att(900);await p.reload();await att(900);test('table : gardée après fermeture',await table()===t0);
    await ouvrir();test('table : rouverte avec ses images',await p.locator('dialog').getByRole('button',{name:/^[12]\. /}).count()===2);await ok(1200);await calme();test('table : rouvrir et valider ne change rien',await table()===t0,[t0,await table()]);
    // Sur pied : la silhouette, son bord, la patte et la barre tiennent d'un seul morceau, et tous les trous sont dedans
    await ouvrir();await bt('2. bonhomme').click();await choisir('Finition de la couche','pied');await ok(1200);
    for(const montage of ['peignes','pince','plateau','socle'])for(const [rendu,feuille] of [['d','30x30'],['b','a4']]){
      const q=await p.evaluate(([montage,rendu,feuille])=>{
        Object.assign(etat.lightbox,{montage,feuille});const T=tableDepuisProjet();T.couches[1].rendu=rendu;T.couches[1].fin='pied';const pose=poserTable(T);calculMaintenant();const t=res.plaques[1],C=versCl(t.r.contour),o=boiteOuverte(etat),l=etat.plaques.l,tr=t.r.trous.map(x=>versCl(x.nominal));
        const hors=booleen(CL.ClipType.ctDifference,tr,decaler([C],-etat.lightbox.tour+0.4)).reduce((s,c)=>s+Math.abs(aireCl(c)),0),im=imageDe(etat,2),k=t.r.versDessin.k(),D=q=>{const z=t.r.versDessin(q);return [z[0]+im.l/2,z[1]+im.h/2];},F=etendue(im.forme.map(l=>{const z=[];for(let i=0;i<l.length;i+=2)z.push([l[i],l[i+1]]);return z;}));
        const haut=Math.max(...t.r.contour.map(z=>z[1])),dess=D([l/2,haut-etat.lightbox.tour]);
        return {pose,bloque:res.bloque,n:tr.length,hors,aire:Math.abs(aireCl(C)),sommet:Math.abs(dess[1]-F.y1),dedans:X=>0,enc:o.X(l).map(x=>CL.Clipper.PointInPolygon({X:Math.round(x*U),Y:Math.round(1.5*U)},C)),defauts:res.feuilles.flatMap(f=>f.passes.flatMap(z=>fichierPosition(z.e,z.r,0,'coupe').defauts)),plein:l*etat.plaques.h,tombent:res.tombent.length};
      },[montage,rendu,feuille]);
      const nom=`pied ${montage} ${rendu}`;test(nom+' : posé',q.pose!==false&&!q.bloque&&!q.defauts.length&&!q.tombent,JSON.stringify(q));test(nom+' : trous dans la silhouette',q.n>=2&&q.hors<0.5,q.hors);test(nom+' : silhouette à sa place',q.sommet<8,q.sommet);
      test(nom+' : seulement la silhouette',q.aire<q.plein*0.5);test(nom+' : encoches ou pattes',q.enc.every(z=>montage==='socle'?z:!z),q.enc);
    }
    if(CAP){await p.evaluate(()=>{etat.lightbox.montage='peignes';valider(true);calculMaintenant();mode='feuilles';vue.libre=false;majVue();recentrer();});await att(400);await p.screenshot({path:CAP+'/table_pied.png'});}
    // Fermée par ✕ : rien ne change, et la reprise est proposée
    const a0=await p.evaluate(()=>JSON.stringify(etat));await ouvrir();await bt(/^1\. /).click();await taper('Largeur de l’image en cm','10');await bt('Annuler et fermer').click();await att();test('table : ✕ ne change rien',await p.evaluate(()=>JSON.stringify(etat))===a0);
    await ouvrir();await bt(/^1\. /).click();test('table : reprise après ✕',await p.getByLabel('Largeur de l’image en cm').inputValue()==='10');await bt('Revenir au dessin posé').click();await att(500);await bt(/^1\. /).click();test('table : retour au dessin posé',await p.getByLabel('Largeur de l’image en cm').inputValue()==='32');
    // Un ancien « Épaissir les traits » ne gonfle plus le dessin de la table
    const ep=()=>p.evaluate(()=>{if(aAttendre())calculMaintenant();return [etat.image.epaissir,!!etat.table.gonfle];}),coche=()=>p.getByLabel('Garder les traits comme sur la table'),net0=await p.evaluate(()=>{calculMaintenant();return JSON.stringify(res.plaques.map(t=>t.r.trous.map(x=>x.nominal)));});
    await bt('Annuler et fermer').click();test('table : pas de case si rien n’est épaissi',await coche().count()===0);await p.evaluate(()=>{brouillon=null;etat.image.epaissir=3;valider(true);});await att(400);
    test('table : le gonflement se voit',await p.evaluate(()=>{if(aAttendre())calculMaintenant();return JSON.stringify(res.plaques.map(t=>t.r.trous.map(x=>x.nominal)));})!==net0);
    await ouvrir();test('table : prévenu du gonflement',await coche().isChecked());await coche().uncheck();await ok(1000);test('table : gonflement voulu gardé',String(await ep())==='3,true',await ep());
    await ouvrir();test('table : choix retenu',!await coche().isChecked());await coche().check();await ok(1000);test('table : traits comme sur la table',String(await ep())==='0,false',await ep());
    await p.evaluate(()=>{etat.image.epaissir=2;valider();});await att(500);await bt('Remettre les traits d’origine').click();await att(400);test('table : bouton des traits d’origine',String(await ep())==='0,false'&&!await bt('Remettre les traits d’origine').isVisible().catch(()=>false));
    await ouvrir();await bt(/^1\. /).click();
    // Ordre des couches, dans la table puis dans la section Lightbox
    await bt('Reculer la couche').click();test('table : couche reculée',/^2\. anneau/.test(await p.locator('dialog button[aria-pressed=true]').first().textContent()));await ok(1200);
    const ordre=()=>p.evaluate(()=>etat.table.pieces.slice().sort((a,b)=>a.couche-b.couche).map(q=>q.nom.slice(0,3)).join()+'/'+etat.images.map(q=>q.nom.slice(0,3)).join());test('table : ordre posé',await ordre()==='bon,ann/bon,ann',await ordre());await p.evaluate(()=>echangerCouches(1,2));test('table : suit l’échange des couches',await ordre()==='ann,bon/ann,bon',await ordre());
    // Retouche et contour restent dans la couche ; deux images dans une même couche
    await ouvrir();await bt(/^2\. bon/).click();await bt('Faire son contour').click();await att(400);await ok(500);test('table : contour dans la même couche',await p.locator('dialog').getByRole('button',{name:/^2\. /}).count()===2);
    await choisir('Couche de l’image','+');await att(200);test('table : nouvelle couche',await p.getByRole('button',{name:/^3\. Contour/}).count()===1);await bt('Retoucher cette image').click();await att(400);test('table : retouche',/^Retoucher : Contour/.test(await titre()));await ok(500);test('table : retour de retouche',await titre()==='Table de travail'&&await p.getByRole('button',{name:/^3\. Contour/}).count()===1);
    await bt('Enlever l’image').click();test('table : couche vide retirée',await p.locator('dialog').getByRole('button',{name:/^\d\. /}).count()===2);await bt('Annuler et fermer').click();await p.evaluate(()=>{brouillon=null;});
    // Image d'une couche changée ailleurs : la table la reprend
    await p.evaluate(()=>{poserCase(1,{...JSON.parse(JSON.stringify(imageDe(etat,2))),forme:undefined,nom:'autre'});valider(true);});await ouvrir();test('table : couche changée ailleurs',await p.getByRole('button',{name:/^1\. autre/}).count()===1);await bt('Annuler et fermer').click();
    // Fusion en cours : ses images arrivent séparées
    await p.evaluate(()=>{brouillon=null;etat.table=null;quitterLightbox();etat.images=[];valider(true);});await p.setInputFiles('#fichierImage',[anneau,bonhomme]);await att(500);await ok();await ok();await ok();await ok(800);await ouvrir();test('table : reprend une fusion',await p.locator('dialog').getByRole('button',{name:/^[12]\. /}).count()===2);await bt('Annuler et fermer').click();
    // « Nouveau projet », en haut : plus rien de l'ancien dessin
    await p.evaluate(()=>{etat.image.epaissir=3;valider();});await att(400);await p.locator('#debut').getByRole('button',{name:'Nouveau projet'}).click();await ok(900);
    test('nouveau projet : tout est parti',await p.evaluate(()=>!etat.table&&!etat.image.epaissir&&!etat.images.length&&!etat.image.c.length&&!etat.lightbox.actif&&!etat.plaques.actif&&!source&&!sourcesCases.size));await ouvrir();test('nouveau projet : table vide',/vide/.test(await p.locator('dialog').textContent())&&await p.locator('dialog').getByRole('button',{name:/^\d\. /}).count()===0);await bt('Annuler et fermer').click();if(CAP)await p.screenshot({path:CAP+'/debut.png'});
    for(const [w,h] of [[360,740],[820,1180]]){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>{etat.image.epaissir=3;valider();});await att(400);await ouvrir();const z=await p.evaluate(()=>{const d=document.querySelector('dialog');return [d.scrollWidth<=d.clientWidth+1,[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42)];});test('table : écran '+w,z.every(Boolean),z);if(CAP)await p.screenshot({path:`${CAP}/table_${w}.png`});await bt('Annuler et fermer').click();}
  }
  // Import en premier, retouche au doigt, trous enlevés, finesse de l'image, couche « cadre seul »
  if(PARTIE==='retouche'){
    const bt=n=>p.getByRole('button',{name:n,exact:true}).last(),svg=(nom,d,l=400)=>({name:nom,mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${l}" height="${l}"><rect width="400" height="400" fill="#fff"/><path d="${d}" fill="#000"/></svg>`)});
    const png=async(l,d)=>({name:'photo.png',mimeType:'image/png',buffer:Buffer.from(await p.evaluate(([l,d])=>{const c=document.createElement('canvas');c.width=c.height=l;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,l,l);x.scale(l/400,l/400);x.fillStyle='#000';x.fill(new Path2D(d));return c.toDataURL().split(',')[1];},[l,d]),'base64')});
    const D='M0 0H400V400H0ZM60 60V340H180V60ZM220 60V340H340V60Z';   // plaque noire, deux fenêtres blanches
    const prendre=async(clic,f)=>{const [fc]=await Promise.all([p.waitForEvent('filechooser'),clic()]);await fc.setFiles(f);await p.waitForTimeout(500);};
    const trous=()=>p.evaluate(()=>{if(aAttendre())calculMaintenant();return res.trous.filter(t=>t.type==='motif').map(t=>t.aire);}),fini=()=>p.waitForTimeout(350);
    // Bouton d'import : premier bouton des réglages, visible sans défiler, sur tous les écrans
    for(const [w,h] of [[1280,800],[820,1180],[393,851],[360,640]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);
      const q=await p.evaluate(()=>{const b=[...document.querySelectorAll('#regl button')].find(b=>b.offsetParent),r=b.getBoundingClientRect();return {t:b.textContent,bas:r.bottom,h:r.height,H:innerHeight,large:document.documentElement.scrollWidth<=innerWidth};});
      test(`import en premier ${w}`,q.t==='Importer une image'&&q.bas<q.H&&q.h>=44&&q.large,JSON.stringify(q));if(CAP)await p.screenshot({path:`${CAP}/debut_${w}.png`});}
    await p.setViewportSize({width:1280,height:800});
    await prendre(()=>bt('Importer une image').click(),await png(1200,D));await bt('✓ Valider').click();await fini();
    const T0=await trous();test('import depuis le haut',T0.length===2&&await p.evaluate(()=>etat.motif.type==='image'),T0);
    // Finesse
    const note=()=>p.evaluate(()=>{const q=[...document.querySelectorAll('#regl p')].find(x=>/1 point de l’image/.test(x.textContent));return q&&!q.closest('[hidden]')?q.className+' | '+q.textContent:'';}),mm=()=>p.evaluate(()=>qualiteImages()[0]);
    const q1=await mm(),larg=await p.evaluate(()=>etat.panneau.l-etat.panneau.mg-etat.panneau.md);test('finesse : bonne',Math.abs(q1.mm-larg/1200)<0.002&&/^note.*assez fine/.test(await note()),JSON.stringify(q1)+await note());
    await p.evaluate(()=>{etat.motif.rotation=90;valider();calculMaintenant();});test('finesse : image tournée',Math.abs((await mm()).mm-larg/1200)<0.002);await p.evaluate(()=>{etat.motif.rotation=0;etat.image.nx=2;valider();calculMaintenant();});test('finesse : deux copies',Math.abs((await mm()).mm-larg/2400)<0.002,JSON.stringify(await mm()));await p.evaluate(()=>{etat.image.nx=1;valider();calculMaintenant();});
    await prendre(()=>bt('Importer une image').click(),await png(150,D));await bt('✓ Valider').click();await fini();test('finesse : trop petite',/orange.*trop petite/.test(await note()),await note());
    await prendre(()=>bt('Importer une image').click(),svg('net.svg',D));await bt('✓ Valider').click();await fini();test('finesse : rien pour un SVG',await note()==='');
    // Trou enlevé au doigt, puis remis
    await prendre(()=>bt('Importer une image').click(),await png(1200,D));await bt('✓ Valider').click();await fini();
    const nc=()=>p.evaluate(()=>gcode(etat,res)),nc0=await nc(),toucher=async(x,y)=>{const b=await p.evaluate(([x,y])=>{const r=toile.getBoundingClientRect(),L=etat.panneau.l,H=etat.panneau.h;return [r.left+vue.x+vue.k*L*x,r.top+vue.y-vue.k*H*y];},[x,y]);await p.mouse.click(...b);await p.waitForTimeout(250);};
    await p.locator('#modeTrous').click();await toucher(0.3,0.5);let t=await trous();test('trou enlevé',t.length===1&&await p.evaluate(()=>res.bouches.length)===1,t);test('trou enlevé : plus découpé',lireNc(await nc()).boucles.length===lireNc(nc0).boucles.length-1);
    if(CAP)await p.screenshot({path:CAP+'/trous.png'});await toucher(0.5,0.5);test('trou : le bois ne compte pas',(await trous()).length===1&&await p.evaluate(()=>etat.ponts.pleins.length)===1);
    await p.reload();await p.waitForTimeout(400);test('trou enlevé : gardé',(await trous()).length===1);await p.locator('#modeTrous').click();await toucher(0.3,0.5);test('trou remis à l’identique',await nc()===nc0);await p.locator('#annuler').click();await fini();test('trou : annuler',(await trous()).length===1);await p.locator('#refaire').click();await fini();
    test('modes séparés',await p.evaluate(()=>{changerModePonts(true);const a=[modePonts,modeTrous];changerModeTrous(true);const b=[modePonts,modeTrous];changerModeTrous(false);return [a,b].join();})==='true,false,false,true');
    // Un trou qui contient un morceau tenu par des ponts : chaque part se rebouche, les ponts inutiles partent
    const il=await p.evaluate(()=>{const e=etatDepart();e.motif.type='image';Object.assign(e.image,{l:100,h:100,nom:'x',c:[[10,10,90,10,90,90,10,90],[30,30,30,70,70,70,70,30]]});const a=calculer(e),m=a.trous.filter(t=>t.type==='motif'),d=a.versDessin;
      for(const t of m){let q=null;const b=etendue([t.nominal]);for(let i=1;i<40&&!q;i++)for(let j=1;j<40&&!q;j++){const z=[b.x0+(b.x1-b.x0)*i/40,b.y0+(b.y1-b.y0)*j/40];if(CL.Clipper.PointInPolygon({X:z[0]*U,Y:z[1]*U},versCl(t.nominal))===1&&!(t.iles||[]).some(l=>CL.Clipper.PointInPolygon({X:z[0]*U,Y:z[1]*U},versCl(l))))q=z;}e.ponts.pleins.push(d(q));}
      const b=calculer(e);return [m.length,a.ponts.length,b.trous.filter(t=>t.type==='motif').length,b.ponts.length,b.bouches.length,b.tombent.length];});test('trous et ponts',il[0]>1&&il[1]>1&&il[2]===0&&il[3]===0&&il[4]===il[0]&&il[5]===0,il);
    // Face arrière et plaques séparées
    const autres=await p.evaluate(()=>{const e=JSON.parse(JSON.stringify(etat));e.ponts.pleins=[];const g=calculer(e),z=g.trous.filter(t=>t.type==='motif')[0],b=etendue([z.nominal]);e.ponts.pleins=[g.versDessin([(b.x0+b.x1)/2,(b.y0+b.y1)/2])];e.structure.actif=true;const av=calculer(e,'avant'),ar=calculer(e,'arriere'),B=r=>etendue(r.trous.filter(t=>t.type==='motif').map(t=>t.nominal)),m=(o,L)=>o.x0+B(ar).x1-L;
      const f={...e,structure:{...e.structure,actif:false},plaques:{...e.plaques,actif:true,nx:2,ny:1,l:200,h:200},images:[{...JSON.parse(JSON.stringify(e.image)),n:2,cadrage:'contenir',plus:[],moins:[],pleins:[]}]};f.panneau={...e.panneau,l:400,h:200};const pl=assembler(f);
      return {av:av.trous.filter(t=>t.type==='motif').length,ar:ar.trous.filter(t=>t.type==='motif').length,m:m(B(av),e.panneau.l),pl:pl.plaques.map(t=>t.r.trous.filter(t=>t.type==='motif').length).join(),b:pl.bouches.map(b=>b.n).join()};});
    test('trou enlevé : deux faces',autres.av===1&&autres.ar===1&&Math.abs(autres.m)<0.05,JSON.stringify(autres));test('trou enlevé : une seule plaque',autres.pl==='1,2'&&autres.b==='0',JSON.stringify(autres));
    // Retouche : pinceau, gomme, zone, annuler, origine
    const c=p.locator('canvas.retouche'),sur=async pts=>{const b=await c.boundingBox(),k=Math.min(b.width,b.height)*0.97,ox=b.x+(b.width-k)/2,oy=b.y+(b.height-k)/2,P=pts.map(([x,y])=>[ox+k*x/400,oy+k*y/400]);await p.mouse.move(...P[0]);await p.mouse.down();for(const q of P.slice(1))await p.mouse.move(...q,{steps:8});await p.mouse.up();await p.waitForTimeout(60);};
    const ouvrirR=async()=>{await bt('Retoucher l’image').click();await p.waitForTimeout(250);},okR=async()=>{await bt('✓ Valider').click();await p.waitForTimeout(350);await bt('✓ Valider').click();await fini();},A0=(await trous()).sort((a,b)=>a-b);
    await p.evaluate(()=>{source=null;});await ouvrirR();if(CAP)await p.screenshot({path:CAP+'/retouche.png'});test('retouche sans image d’origine',await c.isVisible());await okR();const A1=(await trous()).sort((a,b)=>a-b);test('retouche sans geste : même dessin',A1.length===2&&A1.every((v,i)=>Math.abs(v/A0[i]-1)<0.01),[A0,A1]);
    test('retouche : finesse gardée',Math.abs((await mm()).mm-larg/1200)<0.01,JSON.stringify(await mm()));
    await prendre(()=>bt('Importer une image').click(),await png(1200,D));await bt('✓ Valider').click();await fini();
    await ouvrirR();await bt('Pinceau').click();await sur([[50,200],[190,200]]);await okR();t=await trous();test('pinceau : coupe un trou en deux',t.length===3,t);
    await ouvrirR();await bt('Gomme').click();await sur([[170,120],[230,120]]);await okR();t=await trous();test('gomme : relie deux trous',t.length===2,t);
    await ouvrirR();await bt('Zone').click();await sur([[45,45],[200,370]]);test('zone : choix montré',await bt('Effacer la zone').isVisible());await bt('Garder seulement la zone').click();await bt('↶ Annuler le geste').click();await bt('↷ Refaire le geste').click();await bt('↶ Annuler le geste').click();await okR();t=await trous();test('zone : geste annulé',t.length===2,t);
    await ouvrirR();await bt('Zone').click();await sur([[205,45],[355,370]]);await bt('Effacer la zone').click();await okR();const Z=await trous();test('zone effacée : devient du vide',Z.length<=2&&Z.reduce((a,b)=>a+b,0)>t.reduce((a,b)=>a+b,0)*1.05,[t,Z]);
    await ouvrirR();await bt('Image d’origine').click();await okR();t=(await trous()).sort((a,b)=>a-b);test('image d’origine retrouvée',t.length===2&&t.every((v,i)=>Math.abs(v/A0[i]-1)<0.01),[A0,t]);
    // Morceau entier : touché, ajouté, encadré, gardé seul ; le fond ne se prend pas
    await ouvrirR();await bt('Morceau').click();await sur([[20,20],[20,20]]);test('morceau : le fond ne se prend pas',/fond/.test(await p.locator('#info').textContent())&&!await bt('Effacer ce morceau').isEnabled());
    await sur([[120,200],[120,200]]);test('morceau : pris en entier',await bt('Effacer ce morceau').isEnabled());if(CAP)await p.screenshot({path:CAP+'/morceau.png'});await sur([[120,200],[120,200]]);test('morceau : touché deux fois, rendu',!await bt('Effacer ce morceau').isEnabled());
    {const h=(await c.boundingBox()).y;await sur([[120,200],[120,200]]);test('morceau : l’image ne bouge pas sous le doigt',(await c.boundingBox()).y===h);await bt('Ne rien prendre').click();}
    await sur([[50,50],[360,350]]);test('morceau : pris au cadre',await p.getByRole('button',{name:'Effacer les 2 morceaux'}).isVisible());await bt('Ne rien prendre').click();
    await sur([[120,200],[120,200]]);await bt('Effacer ce morceau').click();await okR();t=await trous();test('morceau effacé',t.length===1&&Math.abs(t[0]/A0[0]-1)<0.01,[A0,t]);
    await ouvrirR();await bt('Image d’origine').click();await bt('Morceau').click();await sur([[280,200],[280,200]]);await bt('Garder seulement ceux-là').click();await bt('↶ Annuler le geste').click();await bt('↷ Refaire le geste').click();await okR();t=await trous();test('morceau gardé seul',t.length===1&&Math.abs(t[0]/A0[0]-1)<0.01,[A0,t]);
    await ouvrirR();await bt('Image d’origine').click();await okR();
    // Fermer sans valider ne change rien
    const e0=await p.evaluate(()=>JSON.stringify(etat));await ouvrirR();await sur([[100,100],[300,300]]);await p.getByRole('button',{name:'Annuler et fermer'}).last().click();await fini();test('retouche fermée : rien ne change',await p.evaluate(()=>JSON.stringify(etat))===e0&&await p.locator('dialog').count()===0);
    await bt('Régler l’image').click();await p.waitForTimeout(200);await bt('Retoucher au doigt').click();await p.waitForTimeout(200);await p.getByRole('button',{name:'Annuler et fermer'}).last().click();await p.waitForTimeout(200);test('retouche depuis les réglages : retour',await bt('Coller au dessin').isVisible());await p.getByRole('button',{name:'Annuler et fermer'}).last().click();
    // Deux doigts : agrandir, sans dessiner
    await ouvrirR();const deux=await c.evaluate(c=>{const b=c.getBoundingClientRect(),ev=(t,id,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:b.left+x,clientY:b.top+y,bubbles:true}));c.setPointerCapture=()=>{};ev('pointerdown',11,200,150);ev('pointerdown',12,260,150);ev('pointermove',12,320,150);ev('pointerup',11,200,150);ev('pointerup',12,320,150);return [...document.querySelectorAll('dialog button')].find(b=>/Annuler le geste/.test(b.textContent)).disabled;});test('deux doigts : pas de trait',deux);await p.getByRole('button',{name:'Annuler et fermer'}).last().click();
    // Lightbox : cadre seul, import dans une couche
    await p.evaluate(()=>{const c=JSON.parse(JSON.stringify(etat.image));for(const n of [1,2,3])poserCase(n,{...c,cadrage:'contenir'});activerLightbox(3);valider(true);calculMaintenant();ouvrirCase(2);});
    await p.getByLabel('Image de cette case').selectOption('cadre');await bt('✓ Valider').click();await fini();
    const cs=await p.evaluate(()=>{const r=res.plaques[1].r,t=r.trous.filter(t=>t.type==='motif'),b=etendue(t.map(t=>t.nominal)),q=res.plaques[1].e.panneau;return {n:t.length,b:[b.x0-q.mg,b.y0-q.mb,q.l-q.md-b.x1,q.h-q.mh-b.y1].map(v=>Math.abs(v)<0.01).join(),d:res.feuilles.flatMap(f=>f.passes.flatMap(t=>fichierPosition(t.e,t.r,0,'coupe').defauts)).length,tombe:res.tombent.length,bloque:res.bloque};});
    test('couche cadre seul',cs.n===1&&cs.b==='true,true,true,true'&&!cs.d&&!cs.tombe&&!cs.bloque,JSON.stringify(cs));if(CAP){await p.evaluate(()=>{mode='lightbox';majVue();});await p.screenshot({path:CAP+'/cadre_seul.png'});}
    await bt('Importer une image').click();await p.getByLabel('Où va l’image',{exact:true}).selectOption('3');await prendre(()=>bt('✓ Valider').click(),svg('trois.svg','M0 0H400V400H0ZM100 100V300H300V100Z'));await bt('✓ Valider').click();await fini();test('import dans une couche',await p.evaluate(()=>etat.lightbox.actif&&imageDe(etat,3).nom==='trois.svg'&&imageDe(etat,2).nom==='Cadre seul'));
    await bt('Importer une image').click();await p.getByLabel('Où va l’image',{exact:true}).selectOption('seul');await prendre(()=>bt('✓ Valider').click(),svg('seule.svg','M0 0H400V400H0ZM100 100V300H300V100Z'));await bt('✓ Valider').click();await fini();test('import : retour au panneau simple',await p.evaluate(()=>!etat.lightbox.actif&&etat.image.nom==='seule.svg'&&res.trous.some(t=>t.type==='motif')));
    // Téléphone : la fenêtre de retouche tient à l'écran
    await p.setViewportSize({width:360,height:740});await p.waitForTimeout(150);await bt('Retoucher l’image').click();await p.waitForTimeout(250);const tel=await p.evaluate(()=>{const d=document.querySelector('dialog'),c=d.querySelector('canvas').getBoundingClientRect();return [d.scrollWidth<=d.clientWidth+1,c.height>250,[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=42)];});test('retouche : téléphone',tel.every(Boolean),tel);if(CAP)await p.screenshot({path:CAP+'/retouche_tel.png'});
  }
  // Lightbox ouverte : peignes et socles. On relit les fichiers et on vérifie que tout s'emboîte.
  if(PARTIE==='montages'){
    const bt=n=>p.getByRole('button',{name:n}).last();
    await p.evaluate(()=>{etat.motif.type='image';for(let i=0;i<5;i++)poserCase(i+1,{cadrage:'etirer',nom:'c'+(i+1),l:100,h:100,c:[[0,0,0,99,99,99,99,0]]});activerLightbox(4);valider(true);calculMaintenant();});
    // Croisements d'un tracé avec une ligne horizontale (ou verticale) : largeurs successives bois, vide, bois…
    const coupe=(P,v,k=1)=>{const X=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length];if((a[k]>v)!==(b[k]>v))X.push(a[1-k]+(b[1-k]-a[1-k])*(v-a[k])/(b[k]-a[k]));});return X.sort((a,b)=>a-b);},vides=X=>X.slice(1,-1).reduce((l,x,i)=>(i%2||l.push([x,X[i+2]]),l),[]);
    for(const montage of ['peignes','pince','plateau','socle'])for(const [feuille,n,crans,pas,jeu,ep,fond] of [['30x30',4,8,10,0.1,3,false],['a4',4,6,12,0.2,3,true],['a3',5,12,9,0,3.2,true]]){
      const q=await p.evaluate(([montage,feuille,n,crans,pas,jeu,ep,fond])=>{Object.assign(etat.lightbox,{montage,feuille,n,crans,pas,jeu,fond,egal:true});etat.decoupe.epaisseur=ep;valider(true);calculMaintenant();
        return {bloque:res.bloque,l:etat.plaques.l,h:etat.plaques.h,k:etat.decoupe.kerf,H:etat.lightbox.haut,Z:cransCouches(etat),vis:res.trous.filter(t=>t.type==='percage').length,mot:res.plaques.map(t=>etendue(t.r.trous.map(x=>x.nominal).flat().length?t.r.trous.map(x=>x.nominal):[[[0,0]]])),
          F:res.feuilles.map(f=>({P:f.pieces.map(x=>({nom:x.nom,X:x.X,Y:x.Y,l:x.l,h:x.h,tour:x.tour,c:x.contour,t:x.trous.length})),L:f.L,H:f.H,besoin:f.besoin,T:f.passes.map(t=>({tour:t.tour,...fichierPosition(t.e,t.r,0,'coupe'),vide:fichierPosition(t.e,t.r,0,'vide').defauts}))}))};},[montage,feuille,n,crans,pas,jeu,ep,fond]);
      const nom=`montage ${montage} ${feuille} ${ep} mm`,P=q.F.flatMap(f=>f.P),w=ep+jeu,nb=x=>P.filter(z=>z.nom===x).length,C=P.filter(z=>/^Couche|^Fond/.test(z.nom)),R=P.filter(z=>/^Peigne/.test(z.nom)),pres=(a,b,t=0.02)=>Math.abs(a-b)<t;
      test(nom+' : pièces',!q.bloque&&C.length===n+(fond?1:0)&&R.length===({peignes:2,pince:3,plateau:2,socle:0})[montage]&&nb('Socle')===(montage==='plateau'?1:0)&&P.filter(z=>/^Socle /.test(z.nom)).length===(montage==='socle'?3:0)&&q.vis===0,P.map(z=>z.nom));
      // Encoches des couches et des peignes : largeur du bois plus le jeu, profondeurs qui se complètent
      let encoches=[];if(montage!=='socle'){
        encoches=C.map(z=>vides(coupe(z.c,2)));test(nom+' : deux encoches par couche',encoches.every(v=>v.length===2&&v.every(([a,b])=>pres(b-a,w))&&pres((v[0][0]+v[0][1])/2,q.l*0.2)&&pres((v[1][0]+v[1][1])/2,q.l*0.8)),JSON.stringify(encoches[0]));
        const y0=montage==='plateau'?ep:0,N=Math.max(crans,n+(fond?1:0)),profil=z=>z.l>z.h?z.c:z.c.map(a=>[a[1],z.l-a[0]]);
        test(nom+' : crans du peigne',R.every(z=>{const v=vides(coupe(profil(z),y0+q.H-2));return v.length===N&&v.every(([a,b],i)=>pres(b-a,w)&&(!i||pres(a-v[i-1][0],pas)));}));
        const pr=z=>Math.min(...profil(z).filter(a=>a[1]>y0+1&&a[1]<y0+q.H-1).map(a=>a[1]))-y0,pc=z=>Math.max(...z.c.filter(a=>a[1]<q.h/2&&a[1]>1).map(a=>a[1]));
        test(nom+' : posé à plat',R.every(z=>pr(z)<=q.H/2)&&C.every(z=>pc(z)>=q.H/2&&pc(z)-pr(R[0])<0.6),[pr(R[0]),pc(C[0])]);
        if(montage==='pince')test(nom+' : encoche du haut',C.every(z=>{const v=vides(coupe(z.c,q.h-2));return v.length===1&&pres(v[0][1]-v[0][0],w)&&pres((v[0][0]+v[0][1])/2,q.l/2);}));
        if(montage==='plateau')test(nom+' : tenons du peigne',R.every(z=>{const v=coupe(profil(z),ep/2),d=Math.max(8,Math.max(z.l,z.h)*0.15);return v.length===4&&pres(v[1]-v[0],d)&&pres(v[3]-v[2],d);})&&P.find(z=>z.nom==='Socle').t===4);
      }else{const t=C.map(z=>coupe(z.c,ep));test(nom+' : pattes et fentes',t.every(v=>v.length===4&&pres(v[1]-v[0],v[3]-v[2])&&pres((v[0]+v[1])/2,q.l*0.2))&&P.filter(z=>z.t===2*Math.max(crans,n+(fond?1:0))).length===2&&P.filter(z=>/^Socle /.test(z.nom)&&!z.t).length===1,JSON.stringify(t[0]));}
      const bas=montage==='socle'?2*ep+6:q.H/2+4;test(nom+' : dessin loin des encoches',q.mot.every((b,i)=>i>=n||b.y0>=bas-0.05)&&(montage!=='pince'||q.mot.every((b,i)=>i>=n||b.y1<=q.h-q.H/2-3.9)),JSON.stringify(q.mot[0]));
      // Fichiers : chaque pièce entière, compensée du trait, dans la machine, sans toucher sa voisine
      let bon=true,vus=0,ecart=1/0;
      for(const f of q.F){for(const t of f.T){if(t.defauts.length||t.vide.length)bon=false;const B=lireNc(t.texte).boucles.map(boite),E=[];
        for(const z of f.P.filter(z=>z.tour===t.tour)){const X=z.tour?f.L-z.X-z.l:z.X,Y=z.tour?f.H-z.Y-z.h:z.Y,i=B.findIndex(b=>pres(b[0],X-q.k/2,0.03)&&pres(b[1],Y-q.k/2,0.03)&&pres(b[2],X+z.l+q.k/2,0.03)&&pres(b[3],Y+z.h+q.k/2,0.03));if(i<0)bon=false;else{vus++;E.push(B[i]);}}
        for(let i=0;i<E.length;i++)for(let j=0;j<i;j++)ecart=Math.min(ecart,Math.max(E[i][0]-E[j][2],E[j][0]-E[i][2],E[i][1]-E[j][3],E[j][1]-E[i][3]));}
        if(f.P.some(z=>z.X+z.l>f.besoin[0]||z.Y+z.h>f.besoin[1]))bon=false;}
      test(nom+' : fichiers',bon&&vus===P.length,[vus,P.length]);test(nom+' : pièces écartées',ecart>3.7,ecart);test(nom+' : crans montrés',q.Z[0]===0&&new Set(q.Z).size===q.Z.length&&q.Z[q.Z.length-1]===Math.max(crans,q.Z.length)-1,q.Z);
    }
    // Alertes
    const al=o=>p.evaluate(o=>{Object.assign(etat.lightbox,{montage:'peignes',feuille:'30x30',n:4,crans:8,pas:10,jeu:0.1,fond:false,egal:true},o.lb);etat.decoupe.epaisseur=o.ep||3;valider(true);calculMaintenant();return res.bloque+' '+res.alertes.map(a=>a.texte).join(' | ');},o);
    test('montage : crans trop serrés',/^true.*trop serrés/.test(await al({lb:{pas:5}})));test('montage : matière trop fine',/^true.*trop fine/.test(await al({lb:{},ep:0.2})));test('montage : trop profond',/^true.*trop grand/.test(await al({lb:{crans:20,pas:20}})));
    test('montage : même cran',/^false.*même cran/.test(await al({lb:{egal:false,c1:1,c2:1,c3:4,c4:6}})));test('montage : ordre des crans',/^false.*passe devant/.test(await al({lb:{egal:false,c1:5,c2:1,c3:6,c4:7}})));test('montage : sans alerte de montage',!/cran|Matière|montage/.test(await al({lb:{}})));
    // Écran : choix du montage, crans à la main, vue de côté, pièce d'essai
    await p.waitForTimeout(400);await p.getByLabel('Montage',{exact:true}).selectOption('plateau');await p.waitForTimeout(400);test('montage : vue de côté',await p.evaluate(()=>mode==='lightbox'&&ecartVue===45)&&/De côté/.test(await p.locator('#nomCurseur').textContent()));
    test('montage : réglages utiles',await p.getByText('Nombre de crans',{exact:true}).isVisible()&&!await p.getByText('Cadres entre deux couches',{exact:true}).isVisible()&&!await p.getByText('Couche 1 : cran',{exact:true}).isVisible());
    await p.getByLabel('Couches réparties régulièrement').uncheck();await p.waitForTimeout(300);test('montage : crans à la main',await p.getByText('Couche 4 : cran',{exact:true}).isVisible()&&!await p.getByText('Couche 5 : cran',{exact:true}).isVisible()&&await p.evaluate(()=>[1,2,3,4].map(i=>etat.lightbox['c'+i]).join())==='1,3,6,8');if(CAP)await p.screenshot({path:CAP+'/montage.png'});
    const cle=()=>p.evaluate(()=>res.feuilles.map(f=>f.passes.map(t=>fichierPosition(t.e,t.r,0,'coupe').texte)).join()),a=await cle();await p.evaluate(()=>{etat.lightbox.c2=2;valider();calculMaintenant();});test('montage : changer de cran ne change pas la découpe',await cle()===a);
    const [d]=await Promise.all([p.waitForEvent('download'),(async()=>{await bt('Pièce d’essai des encoches').click();await bt('✓ Valider').click();})()]),t=fs.readFileSync(await d.path(),'utf8'),b=lireNc(t).boucles;
    const e=vides(coupe(b[0].slice(0,-1),20)),k=await p.evaluate(()=>etat.decoupe.kerf);test('pièce d’essai : cinq encoches',b.length===1&&e.length===5&&e.every(([x,y],i)=>Math.abs(y-x-(3+i*0.1-k))<0.02),JSON.stringify(e));
  }
  // Plaques séparées : chaque fichier est celui d'une vraie petite plaque, et l'ensemble est leur assemblage
  if(PARTIE==='plaques'){
    const p=await nav.newPage({viewport:{width:833,height:1250},acceptDownloads:true});p.on('pageerror',e=>erreurs.push(e.message));p.setDefaultTimeout(9000);await p.goto(URL);await p.waitForTimeout(300);
    const cas=[];for(const [l,h] of [[400,400],[300,390],[400,650],[250,900]])for(const cadre of [false,true])for(const sens of ['pousser','tirer'])for(const origine of ['coin','centre'])cas.push({l,h,cadre,sens,origine,type:['image','hexagones','lames','vagues'][cas.length%4],nx:1+cas.length%3,ny:2});
    for(const c of cas){
      const r=await p.evaluate(c=>{
        const e=etatDepart(),D=(n,x)=>({n,cadrage:'contenir',nom:'i'+n,l:100,h:100,ronds:[],plus:n===2?[[-40,0,-20,0]]:[],moins:[],c:[[5,5,95,5,95,95,5,95],[30,30,70+x,30,70+x,70,30,70]]});
        Object.assign(e.plaques,{actif:true,l:c.l,h:c.h,nx:c.nx,ny:c.ny});e.motif.type=c.type;e.reprises.sens=c.sens;e.machine.origine=c.origine;Object.assign(e.image,{l:100,h:100,nom:'base',c:[[20,20,80,20,50,80]]});e.images=[D(1,0),D(2,10)];
        if(c.cadre){e.structure.actif=true;Object.assign(e.panneau,{mh:35,mb:35,mg:35,md:35,retrait:8});}accorder(e);
        const sortie=f=>{const R=calculer(e,f),N=c.nx*c.ny,tr={};for(const t of R.trous){const pl=R.positions[Math.max(0,t.pos)].plaque;tr[pl]=(tr[pl]||0)+1;}
          // Une plaque seule, faite à la main dans un projet ordinaire, doit donner les mêmes trous
          const seule=JSON.parse(JSON.stringify(e));Object.assign(seule.plaques,{actif:false});Object.assign(seule.panneau,{l:c.l,h:c.h});Object.assign(seule.barres,{nv:0,nh:0});if(c.type==='image'){const m=e.images[0];Object.assign(seule.image,{l:m.l,h:m.h,c:m.c});}seule.images=[];const s=!c.cadre?calculer(seule):null;
          const ec=[];R.positions.forEach((q,i)=>{const P=R.plaques[q.plaque-1],z=P.r.positions[q.pos];q.ordre.forEach((t,k)=>t.pts.forEach((v,j)=>ec.push(Math.hypot(v[0]-P.X-z.ordre[k].pts[j][0],v[1]-P.Y-z.ordre[k].pts[j][1]))));});
          const dans=R.positions.every(q=>{const P=R.plaques[q.plaque-1];return q.ordre.every(t=>t.pts.every(v=>v[0]>P.X&&v[0]<P.X+c.l&&v[1]>P.Y&&v[1]<P.Y+c.h));});
          const o=R.plaques.map(t=>[t.n,t.X,t.Y]),tubes=R.tubes.map(t=>t.r),vis=R.trous.filter(t=>t.type==='percage');
          return {n:R.positions.length,pl:new Set(R.positions.map(q=>q.plaque)).size,N,ec:Math.max(...ec),dans,o,nc:R.positions.map((q,i)=>{const f=fichierPosition(e,R,i,'coupe'),v=fichierPosition(e,R,i,'vide'),k=i&&R.positions[i-1].croix.length?fichierPosition(e,R,i,'controle'):null;return {nom:f.nom,t:f.texte,d:[...f.defauts,...v.defauts,...(k?k.defauts:[])],g:q.gauche,r:q.regle};}),
            tb:R.tombent.length,hz:R.horsZone,al:R.alertes.map(a=>a.texte),bl:R.bloque,meme:s&&s.trous.filter(t=>t.type==='motif').map(t=>t.aire.toFixed(3)).join()===R.plaques[0].r.trous.filter(t=>t.type==='motif').map(t=>t.aire.toFixed(3)).join(),
            surTube:vis.every(v=>tubes.some(b=>v.cx-v.r>=b[0]&&v.cx+v.r<=b[2]&&v.cy-v.r>=b[1]&&v.cy+v.r<=b[3])),vis:vis.length,visibles:R.visibles.length,aires:R.plaques.map(t=>t.r.trous.filter(x=>x.type==='motif').reduce((a,x)=>a+x.aire,0).toFixed(1)),dess:[1,2].map(n=>{const P=R.plaques[n-1];return P?R.versDessin.n([P.X+c.l/2,P.Y+c.h/2]):n;})};};
        return {avant:sortie('avant'),arriere:c.cadre?sortie('arriere'):null};},c);
      const n=JSON.stringify(c),a=r.avant;
      test('plaques : toutes présentes '+n,a.pl===a.N&&!a.hz&&!a.bl&&a.tb===0,JSON.stringify([a.pl,a.N,a.hz,a.al]));test('plaques : assemblage exact '+n,a.ec<1e-6&&a.dans,a.ec);
      test('plaques : relecture '+n,a.nc.every(f=>!f.d.length),JSON.stringify(a.nc.map(f=>f.d)));
      test('plaques : noms '+n,new Set(a.nc.map(f=>f.nom)).size===a.n&&a.nc.every(f=>/_plaque_\d+/.test(f.nom)),a.nc.map(f=>f.nom));
      if(c.h<=400)test('plaques : une seule passe '+n,a.n===a.N,a.n);
      const lus=a.nc.map(f=>lireNc(f.t)),P=lus.flatMap(l=>l.boucles.flat()),X=P.map(q=>q[0]),Y=P.map(q=>q[1]);
      test('plaques : dans la zone de 390 '+n,Math.max(...X)-Math.min(...X)<=390&&Math.max(...lus.map(l=>{const y=l.boucles.flat().map(q=>q[1]);return y.length?Math.max(...y)-Math.min(...y):0;}))<=390&&(c.origine==='centre'?Math.max(...P.flat().map(Math.abs))<=195:Math.min(...P.flat())>=0&&Math.max(...P.flat())<=390));
      if(!c.cadre)test('plaques : comme un projet d’une seule plaque '+n,a.meme);
      else{test('plaques : vis sur les tubes, cadre caché '+n,a.surTube&&a.vis>=4*a.N&&!a.visibles,[a.vis,a.visibles]);
        const b=r.arriere;test('plaques : arrière en miroir '+n,b.ec<1e-6&&b.nc.every(f=>!f.d.length)&&b.o.every((o,i)=>Math.abs(o[1]-(c.nx*c.l-c.l-a.o[i][1]))<1e-6&&o[2]===a.o[i][2])&&b.aires.join()===a.aires.join()&&b.surTube,JSON.stringify([a.aires,b.aires]));}
      test('plaques : image de chacune '+n,a.dess.join()==='1,2',a.dess);
    }
    // Dans l'appli : case à cocher, tailles, ponts au doigt, enregistrement, fichiers
    const bt=n=>p.getByRole('button',{name:n}).last(),et=()=>p.evaluate(()=>({l:etat.panneau.l,h:etat.panneau.h,nx:etat.plaques.nx,ny:etat.plaques.ny,b:[etat.barres.nv,etat.barres.nh],n:res.plaques?res.plaques.length:0})),att=()=>p.waitForTimeout(350);
    await p.evaluate(()=>{etat=etatDepart();etat.motif.type='image';Object.assign(etat.image,{l:100,h:100,nom:'base',c:[[5,5,95,5,95,95,5,95],[30,30,70,30,70,70,30,70]]});valider(true);for(const d of document.querySelectorAll('details'))d.open=true;});await att();
    await p.getByLabel('Plaques séparées',{exact:true}).check();await att();let s=await et();test('plaques : activées',s.n===2&&s.l===400&&s.h===800,JSON.stringify(s));
    await p.fill('#c-plaques-nx','2');await p.keyboard.press('Enter');await p.fill('#c-plaques-ny','3');await p.keyboard.press('Enter');await att();s=await et();test('plaques : 2 x 3',s.n===6&&s.l===800&&s.h===1200&&s.b.join()==='1,2',JSON.stringify(s));
    test('plaques : réglages en double cachés',!await p.locator('#c-panneau-l').isVisible()&&!await p.locator('#c-barres-nh').isVisible()&&!await bt('Une case = une passe').isVisible()&&await p.locator('#c-panneau-mh').isVisible());
    await p.fill('#c-plaques-ny','11');await p.keyboard.press('Enter');await att();s=await et();test('plaques : limite de 3 m',s.ny===7&&s.h===2800,JSON.stringify(s));await p.fill('#c-plaques-ny','3');await p.keyboard.press('Enter');await att();
    // Un pont sur l'image d'une plaque ne touche pas les autres
    const po=await p.evaluate(()=>{poserCase(5,etat.image);valider();calculMaintenant();const a=res.ponts.length,q=res.plaques[4];vue.k=1;toucherPont([q.X+90,q.Y+90]);calculMaintenant();return [res.ponts.length-a,etat.images[0].plus.length,etat.ponts.plus.length];});test('plaques : pont dans une seule',po.join()==='1,1,0',po);
    const pp=await p.evaluate(()=>{const a=res.ponts.length,q=res.plaques[0];toucherPont([q.X+90,q.Y+90]);calculMaintenant();return res.ponts.length-a;});test('plaques : pont sur l’image commune',pp===5,pp);
    if(CAP)await p.screenshot({path:CAP+'/plaques.png'});
    const rec=await p.evaluate(()=>{const e=normaliser(JSON.parse(JSON.stringify(etat)));accorder(e);const r=calculer(e);return r.cle===res.cle&&r.ponts.length===res.ponts.length&&e.images.length===1&&JSON.stringify(e.plaques)===JSON.stringify(etat.plaques);});test('plaques : sauvegarde relue à l’identique',rec);
    const L=[];p.on('download',d=>L.push(d.suggestedFilename()));await bt('Tous les fichiers des plaques').click();await bt('✓ Valider').click();await p.waitForTimeout(4300);test('plaques : sept fichiers',L.length===7&&[1,2,3,4,5,6].every(n=>L.includes(`Panneau_plaque_${n}.nc`))&&L.includes('Panneau_plaque_1_cadre.nc'),L);
    L.length=0;await bt('DXF').click();await bt('✓ Valider').click();await p.waitForTimeout(3300);test('plaques : un DXF par plaque',L.length===6&&L.every(n=>/plaque_\d\.dxf$/.test(n)),L);
    await p.getByLabel('Plaque 2 faite').check();await att();test('plaques : cochée faite',await p.getByLabel('Plaque 2 faite').isChecked());
    for(const m of ['Reprises','Usinage','Matière'])await p.locator('#onglets button',{hasText:m}).click();
    await p.getByLabel('Panneau double sur cadre en tube').check();await p.waitForTimeout(900);const pi=await p.evaluate(()=>[pieces().lignes.map(l=>l.slice(1,4).join(' ')).join('|'),etat.panneau.retrait]);test('plaques : liste des pièces',/Plaque avant 6 400 x 400 x 3/.test(pi[0])&&pi[1]===8,JSON.stringify(pi));
    await p.getByLabel('Plaques séparées',{exact:true}).uncheck();await att();s=await et();test('plaques : arrêtées, une seule feuille',s.n===0&&s.h===1200,JSON.stringify(s));await p.locator('#annuler').click();await att();test('plaques : annuler les remet',(await et()).n===6);
  }
  if(PARTIE==='ecrans')
  for(const [nom,w,h] of [['tablette',1280,800],['telephone',393,786]]){
    const q=await ouvrir({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});
    test('pas de débordement '+nom,await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&$('regl').scrollWidth<=$('regl').clientWidth));
    const cdp=await q.context().newCDPSession(q),b=await q.locator('#dessin').boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height/2;
    const k0=await q.evaluate(()=>[vue.k,vue.x]);
    const t=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((z,id)=>({x:z[0],y:z[1],id}))});
    await t('touchStart',[[cx,cy]]);await t('touchMove',[[cx+30,cy]]);await t('touchMove',[[cx+40,cy]]);await t('touchEnd',[]);
    const k1=await q.evaluate(()=>[vue.k,vue.x]);test('déplacer au doigt '+nom,k1[0]===k0[0]&&Math.abs(k1[1]-k0[1]-40)<17,k1[1]-k0[1]);
    await t('touchStart',[[cx-30,cy],[cx+30,cy]]);await t('touchMove',[[cx-45,cy],[cx+45,cy]]);await t('touchMove',[[cx-60,cy],[cx+60,cy]]);await t('touchEnd',[]);
    const k2=await q.evaluate(()=>vue.k);test('zoomer à deux doigts '+nom,k2/k1[0]>1.8&&k2/k1[0]<2.2,k2/k1[0]);
    await q.waitForTimeout(400);   // Chrome ignore un appui collé à la fin d'un zoom
    await q.tap('#recentrer');test('recentrer '+nom,await q.waitForFunction(k=>Math.abs(vue.k-k)<1e-6,k0[0],{timeout:5000}).then(()=>true,()=>false));
    await q.evaluate(()=>{etat.structure.actif=true;valider();});await q.waitForTimeout(500);await q.tap('#ongletStructure');test('structure sans débordement '+nom,await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&$('regl').scrollWidth<=$('regl').clientWidth));if(CAP)await q.screenshot({path:`${CAP}/${nom}_structure.png`});await q.evaluate(()=>{etat.structure.actif=false;valider();});await q.waitForTimeout(400);
    for(const m of ['hexagones','lames','vagues']){await q.getByLabel('Motif',{exact:true}).selectOption(m);await q.waitForTimeout(250);if(CAP)await q.screenshot({path:`${CAP}/${nom}_${m}.png`});}
    await q.tap('[data-vue=usinage]');await q.waitForTimeout(250);if(CAP)await q.screenshot({path:`${CAP}/${nom}_usinage.png`});
    await q.getByLabel('Format').selectOption('400 x 2440');await q.tap('[data-vue=reprises]');await q.waitForTimeout(500);if(CAP)await q.screenshot({path:`${CAP}/${nom}_rep0.png`});
    await q.getByText('Reprises',{exact:true}).last().tap();await q.locator('#marche').scrollIntoViewIfNeeded();await q.evaluate(()=>{$('curseur').value=3;$('curseur').oninput({target:$('curseur')});document.querySelector('#marche').scrollIntoView();});await q.waitForTimeout(300);if(CAP)await q.screenshot({path:`${CAP}/${nom}_rep3.png`});
    test('tableau sans débordement '+nom,await q.evaluate(()=>$('regl').scrollWidth<=$('regl').clientWidth&&$('marche').scrollWidth<=$('marche').clientWidth));
    const petits=await q.evaluate(()=>[...document.querySelectorAll('button,summary,select')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<43).map(b=>b.textContent));test('gros boutons '+nom,!petits.length,petits);
  }
  test('aucune erreur ni appel internet',!erreurs.length,erreurs.join(' | '));
  await nav.close();console.log(`${PARTIE} : ${ok} contrôles réussis, ${ko} échec(s)`);process.exit(ko?1:0);
})();
