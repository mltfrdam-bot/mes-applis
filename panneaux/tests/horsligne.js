/* Test : ouverture sans internet et mise à jour depuis le site. Lancer : node panneaux/tests/horsligne.js */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
let ko=0,ajout='';const test=(n,c)=>{console.log(c?'ok   ':'ÉCHEC',n);if(!c)ko++;};
const srv=http.createServer((q,r)=>{
  const n=q.url.split('?')[0].replace('/mes-applis/panneaux/','')||'index.html',f=path.join(__dirname,'..',path.basename(n));
  if(!q.url.startsWith('/mes-applis/panneaux/')||!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':n.endsWith('.js')?'text/javascript':n.endsWith('.json')?'application/json':n.endsWith('.png')?'image/png':'text/html; charset=utf-8','Cache-Control':'max-age=600'});
  r.end(n==='index.html'?fs.readFileSync(f,'utf8')+ajout:fs.readFileSync(f));
});
srv.listen(0,async()=>{
  const url=`http://localhost:${srv.address().port}/mes-applis/panneaux/`,b=await chromium.launch(),c=await b.newContext(),p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(e.message));
  await p.goto(url);await p.evaluate(async()=>{await caches.open('autre-appli');await navigator.serviceWorker.ready;});
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  const cdp=await c.newCDPSession(p),fiche=await cdp.send('Page.getAppManifest'),inst=(await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(x=>x.errorId!=='in-incognito');
  test('installable '+JSON.stringify([fiche.errors,inst]),fiche.url.endsWith('manifest.json')&&!fiche.errors.length&&!inst.length);
  await p.evaluate(()=>{etat.panneau.l=333;valider();});
  ajout='<i id="neuf"></i>';await p.reload();test('nouvelle version prise dès l’ouverture',await p.locator('#neuf').count()===1);
  srv.closeAllConnections();await new Promise(k=>srv.close(k));
  for(const u of [url,url+'index.html',url+'?x=1']){await p.goto(u);test('s’ouvre sans internet '+u.split('panneaux/')[1],await p.evaluate(()=>etat.panneau.l===333&&res.trous.length>10));}
  test('réglages gardés sans alerte',await p.getByText('Enregistrement automatique impossible').count()===0);
  test('réserve des autres applis intacte',await p.evaluate(()=>caches.has('autre-appli')));
  test('aucune erreur',!err.length);await b.close();process.exit(ko?1:0);
});
