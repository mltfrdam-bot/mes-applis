/* Tests d'Atelier Panneaux, étape 1. Lancer : node panneaux/tests/test.js [dossier des captures]
   Les parties sont indépendantes et tournent en même temps. */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const URL='file://'+path.resolve(__dirname,'../index.html'),CAP=process.argv[2]||'',PARTIE=process.argv[3];
const PARTIES=['lames','hexagones','vagues','interface','ecrans'];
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
      return {nc,v,dxf:dxf(e,r),ms,relu:relire(nc,e,r,false),reluV:relire(v,e,r,true),trous:r.trous.map(t=>({n:t.nominal,type:t.type,c:t.coupe.length})),al:r.alertes};},c);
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
  if(PARTIE==='interface'){
  // 2. Cas limites
  const lim=await p.evaluate(()=>{const f=(g)=>{const e=etatDepart();g(e);const r=calculer(e);return {b:r.bloque,h:!!r.horsZone,n:r.trous.length,a:r.alertes.map(x=>x.texte)};};
    return {grand:f(e=>{e.panneau.h=2440;e.panneau.l=400;}),fin:f(e=>{e.hexagones.taille=2;e.hexagones.matiere=.5;e.motif.echelle=10;}),bord:f(e=>{e.panneau.retrait=2;}),
      marges:f(e=>{e.panneau.mh=e.panneau.mb=200;}),centre:f(e=>{e.machine.origine='centre';e.decoupe.kerf=.5;}),mini:f(e=>{e.panneau.l=e.panneau.h=20;}),
      kerf:f(e=>{e.hexagones.taille=2;e.motif.echelle=20;e.hexagones.matiere=30;e.decoupe.kerf=.5;}),rond:f(e=>{e.panneau.rayon=500;e.motif.entiers=false;e.panneau.trous=false;})};});
  test('grand panneau : pas de G-code',lim.grand.h);test('motif trop fin refusé',lim.fin.b);test('fixation au bord refusée',lim.bord.b);test('marges trop grandes',!lim.marges.b&&lim.marges.n===4);
  test('390 au centre accepté',!lim.centre.h);test('mini panneau sans plantage',lim.mini.b);test('trous plus fins que le trait signalés',lim.kerf.a.some(t=>/plus fin/.test(t)));test('panneau rond',lim.rond.n>20&&!lim.rond.b);
  const norm=await p.evaluate(()=>{const e=normaliser({panneau:{l:'x',h:1e9},motif:{type:'pirate'},matieres:[{nom:'<b>',puissance:1}]});return [e.panneau.l,e.panneau.h,e.motif.type,e.matieres.length];});
  test('sauvegarde abîmée réparée',norm.join()==='390,3000,hexagones,6',norm);

  // Réglages de départ : bords déjà coupés, coins droits
  const dep=await p.evaluate(()=>{const e=etatDepart(),r=calculer(e);return {nc:gcode(e,r),v:gcodeVide(e,r),d:dxf(e,r),n:r.trous.length,c:r.contour.length,relu:[...relire(gcode(e,r),e,r,false),...relire(gcodeVide(e,r),e,r,true)]};});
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
  await p.getByRole('button',{name:'Nouveau projet'}).click();await p.getByRole('button',{name:'✓ Valider'}).click();test('nouveau',await val('panneau.mh')===20);
  await p.setInputFiles('#fichier',chemin);await p.getByRole('button',{name:'✓ Valider'}).click();test('ouvrir JSON',await val('panneau.mh')===21);
  await p.getByRole('button',{name:'Nouvelle matière'}).click();await p.getByLabel('Nom de la matière').fill('Peuplier');await p.keyboard.press('Enter');test('nouvelle matière',await val('decoupe.matiere')==='Peuplier');
  await p.getByLabel('Augmenter Puissance',{exact:true}).click();await p.getByRole('button',{name:'Enregistrer dans cette matière'}).click();test('matière enregistrée',await p.evaluate(()=>etat.matieres.find(m=>m.nom==='Peuplier').puissance)===95);
  await p.getByLabel('Format').selectOption('400 x 2440');await p.getByRole('button',{name:'G-code découpe'}).click();test('export refusé',await p.getByRole('heading',{name:'Export refusé'}).isVisible());await p.getByRole('button',{name:'✓ Valider'}).click();
  await p.getByLabel('Format').selectOption('390 x 390');
  }
  // 5. Tailles d'écran et gestes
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
    await q.tap('#recentrer');test('recentrer '+nom,await q.waitForFunction(k=>Math.abs(vue.k-k)<1e-6,k0[0],{timeout:5000}).then(()=>true,()=>false));
    for(const m of ['hexagones','lames','vagues']){await q.getByLabel('Motif',{exact:true}).selectOption(m);await q.waitForTimeout(250);if(CAP)await q.screenshot({path:`${CAP}/${nom}_${m}.png`});}
    await q.tap('[data-vue=usinage]');await q.waitForTimeout(250);if(CAP)await q.screenshot({path:`${CAP}/${nom}_usinage.png`});
    const petits=await q.evaluate(()=>[...document.querySelectorAll('button,summary,select')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<43).map(b=>b.textContent));test('gros boutons '+nom,!petits.length,petits);
  }
  test('aucune erreur ni appel internet',!erreurs.length,erreurs.join(' | '));
  await nav.close();console.log(`${PARTIE} : ${ok} contrôles réussis, ${ko} échec(s)`);process.exit(ko?1:0);
})();
