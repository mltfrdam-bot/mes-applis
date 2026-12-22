/* Atelier Panneaux : ouverture sans internet.
   Avec internet : la dernière version est prise sur le site, puis gardée.
   Sans internet, ou si le réseau est trop lent : la version gardée s'ouvre. */
const RESERVE='atelier-panneaux-1',PAGE=new URL('./',self.location).href;
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(RESERVE).then(c=>c.add(new Request(PAGE,{cache:'reload'}))));
});
// Le site est partagé avec les autres applis : on n'efface que nos anciennes réserves
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(n=>Promise.all(n.filter(x=>x.startsWith('atelier-panneaux-')&&x!==RESERVE).map(x=>caches.delete(x))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=e.request.url.split(/[?#]/)[0];
  if(e.request.mode!=='navigate'||(u!==PAGE&&u!==PAGE+'index.html'))return;
  const reseau=fetch(PAGE,{cache:'no-cache'}).then(async r=>{
    if(!r.ok)throw new Error('site indisponible');
    const c=await caches.open(RESERVE);await c.put(PAGE,r.clone());return r;
  });
  e.waitUntil(reseau.catch(()=>{}));
  e.respondWith((async()=>{
    const garde=await (await caches.open(RESERVE)).match(PAGE);
    if(!garde)return reseau;
    return Promise.race([reseau.catch(()=>garde),new Promise(ok=>setTimeout(()=>ok(garde),4000))]);
  })());
});
