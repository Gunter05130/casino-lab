"""Version installable et hors ligne : tout est embarqué dans docs/index.html (KaTeX, polices), plus manifeste, service worker, icônes."""
import base64,hashlib,json,os,re,subprocess
R=os.path.dirname(os.path.abspath(__file__))+'/';N=R+'node_modules/';O=R+'docs/'
subprocess.check_call(['python3',R+'build.py']);os.makedirs(O,exist_ok=True)
rd=lambda f:open(f,encoding='utf-8').read()
b64=lambda f:'data:font/woff2;base64,'+base64.b64encode(open(f,'rb').read()).decode()
p=rd(R+'index.html')
def sub(a,b):
    global p
    assert p.count(a)==1,a[:80]
    p=p.replace(a,b)
K=N+'katex/dist/'
css=re.sub(r'src:url\(fonts/([\w-]+)\.woff2\) format\("woff2"\)[^}]*',lambda m:f'src:url({b64(K+"fonts/"+m[1]+".woff2")}) format("woff2")',rd(K+'katex.min.css'))
assert 'url(fonts/' not in css
F=N+'@fontsource-variable/'
uni='unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
css=f'''@font-face{{font-family:Inter;font-weight:100 900;font-display:swap;src:url({b64(F+"inter/files/inter-latin-wght-normal.woff2")}) format("woff2");{uni}}}
@font-face{{font-family:"Bodoni Moda";font-weight:400 900;font-display:swap;src:url({b64(F+"bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2")}) format("woff2");{uni}}}
'''+css
p,n=re.subn(r'<link rel="preconnect"[^\n]*\n<link href="https://fonts\.googleapis[^\n]*\n<link rel="stylesheet" href="https://cdnjs[^\n]*\n',lambda m:'''<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b231b">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Casino Lab">
<script>if(location.protocol.startsWith('http')){for(const [r,h] of [['manifest','manifest.webmanifest'],['apple-touch-icon','icone-180.png'],['icon','icone-192.png']]){const l=document.createElement('link');l.rel=r;l.href=h;document.head.append(l)}
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='version'&&e.ports[0])e.ports[0].postMessage('__BUILD__')});
if('serviceWorker'in navigator)addEventListener('load',()=>{const S=navigator.serviceWorker,old=!!S.controller,t0=Date.now();let reg,used=false,last=0,seen=false;
for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{used=true},{once:true,capture:true});
/* nouvelle version prête : rechargée d'elle-même au démarrage, proposée par un bandeau si l'on joue déjà */
const jeu=()=>/^#(roulette|blackjack|poker)/.test(location.hash),nv=()=>new Promise(k=>{const m=new MessageChannel();m.port1.onmessage=e=>k(e.data);setTimeout(k,1500);S.controller?S.controller.postMessage('v',[m.port2]):k()});
S.addEventListener('controllerchange',async()=>{if(!old||seen||await nv()==='__BUILD__'||seen)return;seen=true;if(!used&&Date.now()-t0<60000)return location.reload();
/* hors d'une table de jeu, elle se recharge dès que la fenêtre est quittée puis reprise */
const auto=()=>{if(!jeu())location.reload()};addEventListener('focus',auto);document.addEventListener('visibilitychange',auto);
const d=document.createElement('div');d.className='majbar';d.setAttribute('role','status');d.innerHTML='<span>Une nouvelle version est prête.</span><button class="pri">Mettre à jour</button><button class="sm">Plus tard</button>';
const [a,b]=d.querySelectorAll('button');a.onclick=()=>location.reload();b.onclick=()=>d.remove();document.body.append(d)});
const look=f=>{if(!reg||!f&&Date.now()-last<60000)return Promise.resolve();last=Date.now();return reg.update()};
S.register('sw.js',{updateViaCache:'none'}).then(r=>{reg=r;last=Date.now()}).catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)look().catch(()=>{})});addEventListener('focus',()=>look().catch(()=>{}));setInterval(()=>look().catch(()=>{}),1800000);
const v=document.getElementById('appVer'),b=document.createElement('button');b.className='sm';b.textContent='Vérifier les mises à jour';b.style.marginLeft='10px';const m=document.createElement('span');m.setAttribute('role','status');m.style.marginLeft='10px';
b.onclick=()=>{m.textContent='Vérification…';look(true).then(()=>{m.textContent=reg&&(reg.installing||reg.waiting)?'Nouvelle version trouvée, installation…':seen?'Nouvelle version prête.':'Vous avez la dernière version.'}).catch(()=>{m.textContent='Impossible de vérifier : pas de connexion.'})};if(v)v.append(b,m);
navigator.storage?.persist?.().catch(()=>{})})}
else addEventListener('DOMContentLoaded',()=>{const v=document.getElementById('appVer');if(v)v.insertAdjacentHTML('beforeend','. Ce fichier ne se met pas à jour tout seul : <a href="https://gunter05130.github.io/casino-lab/">ouvrir la version toujours à jour</a>.')})</script>
<style>'''+css+'</style>\n',p);assert n==1
p=re.sub(r'<meta name="claude:search"[^\n]*\n','',p)
J='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/'
for u,f in ((J+'katex.min.js','katex.min.js'),(J+'contrib/auto-render.min.js','contrib/auto-render.min.js')):
    js=rd(K+f);assert '</script' not in js;sub(f'<script src="{u}"></script>','<script>'+js+'</script>')
v=hashlib.sha256(p.encode()).hexdigest()[:10];p=p.replace('__BUILD__',v);assert v in p
open(O+'index.html','w',encoding='utf-8').write(p);open(O+'version.txt','w').write(v+'\n')
json.dump({'name':'Casino Lab','short_name':'Casino Lab','description':'Entraînement roulette, blackjack et poker avec des jetons virtuels','lang':'fr','start_url':'./','scope':'./','id':'./','display':'standalone','background_color':'#0b231b','theme_color':'#0b231b',
 'icons':[{'src':f'icone-{s}.png','sizes':f'{s}x{s}','type':'image/png','purpose':u} for s in (192,512) for u in ('any','maskable')]},open(O+'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
open(O+'sw.js','w').write('''/* version '''+v+''' : ouverture immédiate depuis le cache, la page se recharge ou propose la mise à jour */
const C='casinolab-'''+v+'''',V='''+repr(v)+''',F=['manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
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
''')
open(O+'.nojekyll','w').close()
print('app',v,len(p))
