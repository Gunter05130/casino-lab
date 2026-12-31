/* version fd9427135b : ouverture immédiate depuis le cache, la page se recharge ou propose la mise à jour */
const C='casinolab-fd9427135b',V='fd9427135b',F=['manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
 /* la page livrée doit être celle de cette version ; sinon l'installation échoue et sera retentée */
 let ok=false;for(const u of ['./?v='+V,'./']){const r=await fetch(u,{cache:'reload'});if(r.ok&&(await r.clone().text()).includes(V)){await c.put('./',new Response(await r.blob(),{headers:{'content-type':'text/html; charset=utf-8'}}));ok=true;break}}
 if(!ok){await caches.delete(C);throw Error('page pas encore à jour')}
 await c.addAll(F.map(u=>new Request(u,{cache:'reload'})))}).then(()=>self.skipWaiting())));
/* une fenêtre restée sur une ancienne copie, qui ne répond pas, est rechargée */
const vieux=async()=>{for(const w of await self.clients.matchAll({type:'window'})){const m=new MessageChannel();const t=setTimeout(()=>w.navigate(w.url).catch(()=>{}),2500);m.port1.onmessage=()=>clearTimeout(t);w.postMessage('version',[m.port2])}};
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('casinolab-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>{vieux()})));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
