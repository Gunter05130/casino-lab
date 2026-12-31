/* ===================================================================
   COURS : mise en page et briques communes aux parcours « Apprendre » et « Maths du joueur »
   Leçon : {id,t,min,lead,need:[[id,texte]],obj:[…],s:()=>[[titre,html]…],coeur:[[question,réponse]…],comp:[…],sans:[…],
            tb:{t,l:[[titre,texte]…],ex},err:[…],nx,quiz:{1:[…],2:[…],3:[…]},go}
   =================================================================== */
/* ---------- texte ---------- */
const yP=(...a)=>a.map(s=>`<p>${s}</p>`).join('');
const yOp=(s,sub)=>`<div class="yop"><div>${s}</div>${sub?`<small>${sub}</small>`:''}</div>`;
const ySt=l=>ceSt(l);
const yEx=(t,h)=>`<div class="yex"><b class="yet">${t}</b>${h}</div>`;
const yWhy=(t,h)=>`<div class="ywhy"><b class="yet">${t}</b>${h}</div>`;
const yMen=(t,h)=>`<div class="ymen"><b class="yet">De tête : ${t}</b>${h}</div>`;
const yUl=l=>`<ul class="ceno">${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const yDef=l=>`<dl class="ydef">${l.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const yTb=(h,r,hl)=>ceTab(h,r,hl);
const yBa=(l,hl)=>ceBars(l,hl);
const yDo=l=>ceDots(l);
const yTwo=(...l)=>`<div class="ytwo">${l.map(([t,b,s,c])=>`<div class="${c||''}"><span>${t}</span><b>${b}</b><small>${s}</small></div>`).join('')}</div>`;
const yFig=(h,cap)=>`<figure class="yfig">${h}${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
const yRow=(...a)=>`<div class="yrow">${a.map(([t,h])=>`<div><b>${t}</b>${h}</div>`).join('')}</div>`;
const yNarrow=()=>innerWidth<700;

/* ---------- le cylindre, dessiné case par case ---------- */
function yWh(on,o={}){const R=196,r1=150,r2=118,st=2*Math.PI/37,C={r:'#b9272d',n:'#1b1c1f',v:'#12834a'};
  const P=(r,a)=>`${(200+r*Math.sin(a)).toFixed(1)} ${(200-r*Math.cos(a)).toFixed(1)}`;let s='';
  WHEEL.forEach((n,i)=>{const a=(i-.5)*st,b=(i+.5)*st,k=!on||on.has(n),m=i*st;
    s+=`<path d="M${P(R,a)}A${R} ${R} 0 0 1 ${P(R,b)}L${P(r1,b)}A${r1} ${r1} 0 0 0 ${P(r1,a)}Z" fill="${C[colorOf(n)]}" stroke="#f4efe1" stroke-width="1.2" opacity="${k?1:.16}"/><text x="200" y="33" transform="rotate(${(i*360/37).toFixed(2)} 200 200)" text-anchor="middle" font-size="16.5" font-weight="700" fill="${k?'#fff':'#17261e'}" opacity="${k?1:.45}">${n}</text>`;
    if(on&&k)s+=`<path d="M${P(r1-4,a)}A${r1-4} ${r1-4} 0 0 1 ${P(r1-4,b)}L${P(r2+18,b)}A${r2+18} ${r2+18} 0 0 0 ${P(r2+18,a)}Z" fill="#c28a00"/>`;
    if(o.ball===n)s+=`<circle cx="${(200+162*Math.sin(m)).toFixed(1)}" cy="${(200-162*Math.cos(m)).toFixed(1)}" r="8" fill="#fff" stroke="#17261e" stroke-width="1.5"/>`});
  const t=o.c||[];return`<svg class="ywh" viewBox="0 0 400 400" role="img" aria-label="${o.a||'Cylindre de roulette'}">${s}<circle cx="200" cy="200" r="${on?126:142}" fill="#fff"/>${t.map((x,i)=>`<text x="200" y="${200+(i-(t.length-1)/2)*30+8}" text-anchor="middle" font-size="${i?18:30}" font-weight="${i?500:800}" fill="${i?'#56665c':'#125a3d'}">${x}</text>`).join('')}</svg>`}

/* ---------- le tapis, avec les jetons posés à l’endroit exact ---------- */
/* o.on : Set des numéros gagnants ; o.ch : [[mise, texte]] ; o.crop : [premier, dernier] pour un gros plan */
function yTa(o={}){const V=!o.crop&&yNarrow(),[A,B]=o.crop||[1,36],cA=Math.ceil(A/3)-1,cB=Math.ceil(B/3);
  const su=V?31:o.crop?74:42,sv=V?74:o.crop?62:46,sx=V?52:40,H=3*sv,C={r:'#b9272d',n:'#1b1c1f',v:'#12834a'},full=!o.crop;
  /* u le long du tapis, v en travers (0 = rangée 1, 4, 7…) ; W place un rectangle */
  const L0=full?2*sx:0,zu=full?(V?40:44):0,U=c=>zu+(c-(full?0:cA))*su;
  const box=(u0,u1,v0,v1)=>V?[L0+v0,u0,v1-v0,u1-u0]:[u0,(full?6:4)+H-v1,u1-u0,v1-v0];
  const cell=(u0,u1,v0,v1,f,t,op,rot,fs,cls)=>{const[x,y,w,h]=box(u0,u1,v0,v1),X=x+w/2,Y=y+h/2;return`<rect x="${x+1}" y="${y+1}" width="${w-2}" height="${h-2}" rx="5" fill="${f}" opacity="${op}"${cls||''}/><text x="${X}" y="${Y}" dy=".35em" text-anchor="middle" font-size="${fs||17}" font-weight="700" fill="#fff" opacity="${op<1?.45:1}"${rot?` transform="rotate(-90 ${X} ${Y})"`:''}>${t}</text>`};
  const on=o.on,op=n=>!on||on.has(n)?1:.2;let s='';
  if(full)s+=cell(0,zu,0,H,C.v,'0',op(0));
  for(let n=cA*3+1;n<=cB*3;n++){const c=Math.ceil(n/3)-1,r=(n-1)%3;s+=cell(U(c),U(c+1),r*sv,(r+1)*sv,C[colorOf(n)],n,op(n),0,o.crop?20:17)}
  const pos={};
  if(full){const g='#1c6a4b',ob=o.onb||[],oo=k=>on||ob.length?(ob.includes(k)?1:.35):1,e=U(12),cw=V?34:46;
    [['c1',0],['c2',1],['c3',2]].forEach(([k,r])=>{s+=cell(e,e+cw,r*sv,(r+1)*sv,g,'2 : 1',oo(k),0,14);pos[k]=[e+cw/2,(r+.5)*sv]});
    [['d1','1re douzaine'],['d2','2e douzaine'],['d3','3e douzaine']].forEach(([k,t],i)=>{s+=cell(U(i*4),U(i*4+4),-sx,0,g,t,oo(k),V,14);pos[k]=[U(i*4+2),-sx/2]});
    [['manque','1 à 18'],['pair','Pair'],['rouge','Rouge'],['noir','Noir'],['impair','Impair'],['passe','19 à 36']].forEach(([k,t],i)=>{s+=cell(U(i*2),U(i*2+2),-2*sx,-sx,k==='rouge'?C.r:k==='noir'?C.n:g,t,oo(k),V,14);pos[k]=[U(i*2+1),-1.5*sx]})}
  const at=k=>{if(pos[k])return pos[k];const N=String(k).split('-').map(Number),q=N.map(n=>n===0?[zu/2,1.5*sv]:[U(Math.ceil(n/3)-1)+su/2,((n-1)%3+.5)*sv]);
    const Z=N.includes(0);let u=q.reduce((a,x)=>a+x[0],0)/q.length,v=q.reduce((a,x)=>a+x[1],0)/q.length;
    if(!Z&&(N.length===3||N.length===6))v=0;if(Z&&N.length===2){u=zu;v=q[1][1]}if(Z&&N.length===3){u=zu;const m=N.filter(Boolean);v=((m[0]-1)%3+1)*sv}return[u,v]};
  (o.ch||[]).forEach(([k,t])=>{const[u,v]=at(k),X=V?L0+v:u,Y=V?u:(full?6:4)+H-v;s+=`<g><circle cx="${X}" cy="${Y}" r="${o.crop?16:14}" fill="#e8c55e" stroke="#fff" stroke-width="2.5"/><circle cx="${X}" cy="${Y}" r="${o.crop?11:9.5}" fill="none" stroke="#7a5b00" stroke-dasharray="3 3"/><text x="${X}" y="${Y}" dy=".35em" text-anchor="middle" font-size="13" font-weight="800" fill="#201800">${t||''}</text></g>`});
  const lu=full?U(12)+(V?34:46):(cB-cA)*su,lv=H+(full?2*sx:0),w=V?lv:lu,h=V?lu:lv+(full?6:20);
  return`<svg class="yta${V?' v':''}${o.crop?' c':''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${o.a||'Tapis de roulette'}">${s}</svg>`}

/* ---------- couloir du hasard : moyenne et écart habituel au fil des coups ---------- */
function yCo(mu,sd,N,o={}){const w=560,h=o.h||270,x=n=>54+n/N*(w-70),M=Math.max(2*sd*Math.sqrt(N)+Math.abs(mu*N),1),y=v=>h/2-v/M*(h/2-22);
  const pt=f=>[...Array(41)].map((_,i)=>{const n=N*i/40;return`${x(n).toFixed(1)},${y(f(n)).toFixed(1)}`}),up=k=>n=>mu*n+k*sd*Math.sqrt(n);
  const band=(k,c)=>`<polygon points="${pt(up(k)).join(' ')} ${pt(up(-k)).reverse().join(' ')}" fill="${c}"/>`,st=M>800?500:M>300?200:M>120?100:M>60?50:M>24?20:10;let g='';
  for(let v=-Math.floor(M/st)*st;v<=M;v+=st)g+=`<line x1="54" x2="${w-16}" y1="${y(v)}" y2="${y(v)}" stroke="#17261e" opacity="${v?.12:.55}"/><text x="48" y="${y(v)+5}" text-anchor="end" font-size="15" fill="#56665c">${v?sg(v,0):'0'}</text>`;
  return`<svg class="yco" viewBox="0 0 ${w} ${h+26}" role="img" aria-label="${o.a||'Résultat possible selon le nombre de coups'}">${band(2,'#cfdcc4')}${band(1,'#a9c199')}${g}<polyline points="${pt(n=>mu*n).join(' ')}" fill="none" stroke="#b3422e" stroke-width="3"/>${[0,.25,.5,.75,1].map(k=>`<text x="${x(N*k)}" y="${h+20}" text-anchor="${k===1?'end':'middle'}" font-size="15" fill="#56665c">${fm(N*k,0)}${k===1?' '+(o.u||'coups'):''}</text>`).join('')}</svg>
   <div class="celg"><span><i style="background:#b3422e"></i>résultat moyen</span><span><i style="background:#a9c199"></i>2 fois sur 3</span><span><i style="background:#cfdcc4"></i>19 fois sur 20</span></div>`}

/* ---------- histogramme ---------- */
const yHi=(l,o={})=>{const m=Math.max(...l.map(x=>x[1]));return`<div class="yhi" role="img" aria-label="${o.a||'Histogramme'}">${l.map(([n,v,c])=>`<div><b>${o.f?o.f(v):v>=.0005?fm(v*100,v<.1?1:0)+' %':'0'}</b><i class="${c||''}" style="height:${Math.max(1,v/m*100)}%"></i><span>${n}</span></div>`).join('')}</div>`};

/* ---------- questions à se poser, dans l’ordre ---------- */
const yQs=l=>`<ol class="yqs">${l.map(([q,a])=>`<li><b>${q}</b><span>${a}</span></li>`).join('')}</ol>`;

/* ---------- questions de quiz ---------- */
/* Qc(question, bonne réponse, [autres], explication, partie à relire) ; Qn(question, nombre, explication, tolérance, partie) */
const Qc=(q,r,w,e,p)=>({y:1,q,r,w,e,p}),Qn=(q,a,e,t=0,p)=>({q:q.startsWith('<')?q:`<p>${q}</p>`,kind:'num',ans:a,tol:t,exp:e,p});
function qNorm(q){try{if(typeof q==='string')q=mGen(q);if(typeof q==='function')q=q();if(!q)return null;
  if(q.y){const n=x=>parseFloat(String(x).replace(/<[^>]+>/g,'').replace(/[\s  +]/g,'').replace('−','-').replace(',','.')),all=[q.r,...q.w],num=all.every(x=>Number.isFinite(n(x))),o=num?[...all].sort((a,b)=>n(a)-n(b)):mix(all);
    return{q:q.q.startsWith('<')?q.q:`<p>${q.q}</p>`,kind:'choice',choices:o.map((l,i)=>({v:String(i),l})),ans:String(o.indexOf(q.r)),exp:q.e,p:q.p}}
  if(q.kind)return q;return{q:q.q,kind:'choice',choices:q.c.map((l,i)=>({v:String(i),l})),ans:String(q.c.indexOf(q.a)),exp:q.e}}catch(e){return null}}
const QLV={1:'Échauffement',2:'En situation',3:'Défi'},QN={1:3,2:4,3:2};
/* tire les questions d’une leçon, de la plus simple à la plus difficile, sans répétition */
function qBuild(z,N=QN){if(Array.isArray(z))z={2:z};const L=[],seen=new Set();for(const k of[1,2,3]){const pool=mix(z[k]||[]);let c=0;
    for(let g=0;g<4&&c<N[k];g++)for(const f of pool){if(c>=N[k])break;if(g&&typeof f==='object')continue;const q=qNorm(f);if(!q||seen.has(q.q))continue;seen.add(q.q);q.lv=k;L.push(q);c++}}return L}
const qAll=ls=>{const o={1:[],2:[],3:[]};for(const y of ls){if(!y.quiz)continue;if(Array.isArray(y.quiz))o[2].push(...y.quiz);else for(const k of[1,2,3])o[k].push(...(y.quiz[k]||[]).map(f=>()=>{const q=qNorm(f);if(q)q.L=y.t;return q}))}return o};

/* ---------- déroulé du quiz (cours nouvelle formule) ---------- */
/* o : {box, list, bilan, seuil, done(r) → validé ?, redo(), sec(i), nb} */
function clQuiz(o){const S={i:0,ok:0,res:[],lock:false},b=o.box,n=o.list.length;
  const head=x=>`<div class="yqh"><h3>${o.bilan?'Bilan':'Quiz'} <span>${QLV[x.lv]||''}</span></h3><div class="yqd" aria-label="Question ${S.i+1} sur ${n}">${o.list.map((q,i)=>`<i class="l${q.lv}${i<S.i?S.res[i]?' ok':' no':i===S.i?' on':''}"></i>`).join('')}</div></div>`;
  const end=()=>{const r=S.ok/n,ok=o.done(r),miss=o.list.filter((q,i)=>!S.res[i]),by=[1,2,3].map(k=>{const t=o.list.map((q,i)=>[q,i]).filter(([q])=>q.lv===k);return[k,t.filter(([,i])=>S.res[i]).length,t.length]}).filter(x=>x[2]);
    const parts=o.bilan?[...new Set(miss.map(q=>q.L).filter(Boolean))]:[...new Set(miss.map(q=>q.p).filter(Boolean))].sort();
    b.innerHTML=`<div class="yqh"><h3>${ok?(o.bilan?'Niveau validé':'Leçon validée'):'Pas encore'}</h3><b class="yqs0">${S.ok} / ${n}</b></div><div class="yqr">${by.map(([k,a,t])=>`<div><span>${QLV[k]}</span><b>${a} / ${t}</b></div>`).join('')}</div>
     <p>${ok?(miss.length?'C’est acquis. Il reste un point à revoir pour être complet.':'Sans faute. Refaites ce quiz dans quelques jours : c’est ce qui fixe la mémoire.'):`Il faut ${Math.ceil(o.seuil*n-1e-9)} bonnes réponses. Relisez les parties indiquées puis recommencez : les questions changent.`}</p>
     ${parts.length?`<div class="yqp"><b>À relire</b>${parts.map(p=>o.bilan?`<span>${esc(p)}</span>`:`<button class="sm" data-sec="${p}">Partie ${p}${o.sec?' : '+esc(o.sec(p)):''}</button>`).join('')}</div>`:''}<button class="pri" data-redo>Refaire avec de nouvelles questions</button>`;
    b.querySelector('[data-redo]').onclick=o.redo;b.querySelectorAll('[data-sec]').forEach(z=>z.onclick=()=>{const t=document.getElementById(o.pre+z.dataset.sec);t&&t.scrollIntoView({behavior:RM?'auto':'smooth'})});ceNb(b)};
  const show=()=>{if(S.i>=n)return end();const x=o.list[S.i];S.lock=false;
    b.innerHTML=`${head(x)}<div class="yqq">${x.q}</div>${x.kind==='num'?`<div class="row yqi"><input inputmode="decimal" placeholder="Votre réponse" aria-label="Votre réponse" autocomplete="off"><button class="pri" data-chk>Vérifier</button></div>`:`<div class="yqc">${x.choices.map(c=>`<button data-v="${esc(c.v)}">${esc(c.l)}</button>`).join('')}</div>`}<div class="yqf" aria-live="polite"></div>`;ceNb(b);
    const f=b.querySelector('.yqf'),check=v=>{if(S.lock)return;S.lock=true;const ok=x.kind==='num'?Math.abs(v-x.ans)<=(x.tol||0)+1e-9:v===x.ans;S.res[S.i]=ok;if(ok)S.ok++;if(x.on)x.on(ok);
      b.querySelectorAll('.yqc button').forEach(c=>{c.disabled=true;if(c.dataset.v===x.ans)c.classList.add('good');else if(c.dataset.v===v)c.classList.add('bad')});b.querySelectorAll('.yqi *').forEach(z=>z.disabled=true);
      f.innerHTML=`<div class="yqe ${ok?'ok':'no'}"><b>${ok?'Exact.':x.kind==='num'?`Pas tout à fait : la réponse est ${mAnsTxt(x)}.`:'Pas tout à fait.'}</b> ${x.exp||''}</div><button class="pri" data-next>${S.i<n-1?'Question suivante':'Voir le résultat'}</button>`;ceNb(f);
      const nb=f.querySelector('[data-next]');nb.onclick=()=>{S.i++;show();const t=b.getBoundingClientRect().top;if(t<60)b.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'})};nb.focus({preventScroll:true})};
    if(x.kind==='num'){const i=b.querySelector('input'),go=()=>{const v=mParse(i.value);if(Number.isFinite(v))check(v);else f.innerHTML='<p>Entrez un nombre (la virgule et le point sont acceptés).</p>'};b.querySelector('[data-chk]').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()}}
    else b.querySelectorAll('.yqc button').forEach(c=>c.onclick=()=>check(c.dataset.v))};
  show()}

/* ---------- page de cours ---------- */
/* retrouve n’importe quel cours par son identifiant : [onglet, titre, lien] */
function clFind(id){if(id.startsWith('P:')){id=id.slice(2);for(const l of PCOURS)for(const x of l.L)if(x.id===id)return{t:x.t,h:'mcours:'+id,w:'Probabilités'};return null}
  for(const g in LEARN)for(const l of LEARN[g])for(const x of l.L)if(x.id===id)return{t:x.t,h:'lecon:'+id,w:{r:'Roulette',b:'Blackjack',p:'Poker'}[g]};
  for(const[C,w]of[[MCOURS,'Maths du joueur'],[PCOURS,'Probabilités'],[KCOURS,'Maths du poker']])for(const l of C)for(const x of l.L)if(x.id===id)return{t:x.t,h:'mcours:'+id,w};return null}
function clHTML(x,m){let S;try{S=x.s?x.s():[['Le cours',x.body()]]}catch(e){S=[['Erreur',`<p class="neg">Erreur d’affichage : ${esc(e.message)}</p>`]]}
  const need=(x.need||[]).map(([id,t])=>{const f=clFind(id);return f?`<button data-go="${f.h}"><b>${t}</b><small>${f.w} : ${esc(f.t)}</small></button>`:''}).join('');
  const go=(x.go||[]).map(([l,h])=>`<button class="sm" data-go="${h}">${l}</button>`).join(''),c=x.coeur||[];
  return`<header class="yh"><div class="yhk"><span>${m.g} · ${m.n}</span><span>${m.w} ${m.i} sur ${m.N} · ${x.min} min</span></div><h2>${esc(x.t)}</h2>${x.lead?`<p>${x.lead}</p>`:''}${x.theo?'<small class="yth">Niveau prépa : facultatif si seul le jeu vous intéresse.</small>':''}</header>
  <div class="yb lsn">${need?`<div class="yneed"><h3>À connaître avant de commencer</h3><div>${need}</div></div>`:''}
  ${x.obj?`<div class="yobj"><h3>À la fin, vous saurez</h3><ul class="ceno">${x.obj.map(o=>`<li>${o}</li>`).join('')}</ul></div>`:''}
  ${S.map(([t,h],i)=>`<section class="ys" id="${m.pre}${i+1}"><h3><i>${i+1}</i>${t}</h3>${h}</section>`).join('')}
  ${x.tb?`<section class="ytb"><h3>${x.tb.t||'À la table, de tête'}</h3><ol>${x.tb.l.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>${x.tb.ex?`<div class="ytx">${x.tb.ex}</div>`:''}</section>`:''}
  ${x.err?`<section class="yerr"><h3>Les erreurs classiques</h3>${x.err.map(([a,b])=>`<div><b>${a}</b><p>${b}</p></div>`).join('')}</section>`:''}
  ${c.length||x.comp||x.sans?`<section class="ymem"><h3>Ce qu’il faut garder</h3>${c.length?`<div class="ymc"><div class="ymh"><b>À savoir par cœur</b><button class="sm" data-hide aria-pressed="false">Cacher pour me tester</button></div><div class="yfl">${c.map(([a,b])=>`<button class="yfc" data-fc><span>${a}</span><b>${b}</b></button>`).join('')}</div></div>`:''}
   ${x.comp?`<div class="ymb"><b>À comprendre, sans réciter</b>${yUl(x.comp)}</div>`:''}${x.sans?`<div class="ymb"><b>Inutile à retenir</b>${yUl(x.sans)}</div>`:''}</section>`:''}
  <div class="yq" id="${m.quiz}"></div>${x.nx?`<p class="ynx"><b>La suite.</b> ${x.nx}</p>`:''}${go?`<div class="row ygo">${go}</div>`:''}
  <div class="row between ynav"><button data-nav="-1"${m.first?' disabled':''}>← ${m.prev||'Précédente'}</button><button class="pri" data-nav="1"${m.last?' disabled':''}>${m.next||'Suivante'} →</button></div></div>`}
/* sur téléphone, un tableau trop large devient une liste de fiches, une par ligne */
function clFit(b){if(innerWidth>600)return;b.querySelectorAll('.tblw,.scroll').forEach(w=>{const t=w.querySelector('table');if(!t||t.closest('.pkgrid')||t.matches('.stack,.clst')||w.scrollWidth<=w.clientWidth+2||t.rows.length<2)return;
  const H=[...t.rows[0].cells].map(c=>c.textContent);t.classList.add('clst');[...t.rows].slice(1).forEach(r=>[...r.cells].forEach((c,i)=>{c.dataset.l=H[i]||'';if(i)c.innerHTML='<span>'+c.innerHTML+'</span>'}))})}
document.addEventListener('toggle',e=>{const c=e.target.closest&&e.target.closest('.cl');if(c)clFit(c)},true);
/* cartes mémoire : cacher les réponses, puis toucher pour vérifier */
document.addEventListener('click',e=>{const h=e.target.closest('[data-hide]'),f=e.target.closest('[data-fc]');
  if(h){const w=h.closest('.ymc'),on=!w.classList.contains('hid');w.classList.toggle('hid',on);h.setAttribute('aria-pressed',on);h.textContent=on?'Tout montrer':'Cacher pour me tester';w.querySelectorAll('.yfc').forEach(c=>c.classList.remove('vu'))}
  else if(f&&f.closest('.hid'))f.classList.toggle('vu')});
