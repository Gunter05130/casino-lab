/* version e000f186ce : ouverture immédiate depuis le cache, la page se recharge ou propose la mise à jour */
const C='casinolab-e000f186ce',V='e000f186ce',F=['manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
 /* la page livrée doit être celle de cette version ; sinon l'installation échoue et sera retentée */
 let ok=false;for(const u of ['./?v='+V,'./']){const r=await fetch(u,{cache:'reload'});if(r.ok&&(await r.clone().text()).includes(V)){await c.put('./',new Response(await r.blob(),{headers:{'content-type':'text/html; charset=utf-8'}}));ok=true;break}}
 if(!ok){await caches.delete(C);throw Error('page pas encore à jour')}
 await c.addAll(F.map(u=>new Request(u,{cache:'reload'})))}).then(()=>self.skipWaiting())));
/* une fenêtre restée sur une ancienne copie, qui ne répond pas, est rechargée */
const vieux=async()=>{for(const w of await self.clients.matchAll({type:'window'})){const m=new MessageChannel();const t=setTimeout(()=>w.navigate(w.url).catch(()=>{}),2500);m.port1.onmessage=()=>clearTimeout(t);w.postMessage('version',[m.port2])}};
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('casinolab-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>{vieux()})));
self.addEventListener('message',e=>{if(e.data==='v'&&e.ports[0])e.ports[0].postMessage(V)});
/* à l'ouverture : une version plus récente est-elle en ligne ? si oui on la sert tout de suite ; hors ligne ou trop lent, on sert la copie gardée */
const neuf=async()=>{try{const s=t=>({cache:'no-store',signal:AbortSignal.timeout(t)}),v=(await(await fetch('version.txt?'+Date.now(),s(1500))).text()).trim();if(!/^[0-9a-f]{10}$/.test(v)||v===V)return;
 const r=await fetch('./?v='+v,s(6000)),b=await r.text();if(r.ok&&b.includes(v))return new Response(b,{headers:{'content-type':'text/html; charset=utf-8'}})}catch(e){}};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/version.txt'))return;
 if(e.request.mode==='navigate')return e.respondWith(neuf().then(n=>n||caches.open(C).then(c=>c.match('./'))).then(r=>r||fetch(e.request)));
 e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
