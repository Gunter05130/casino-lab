/* ================= APPRENDRE : parcours débutant → avancé ================= */
/* petits visuels */
function mt(set){let s=`<div class="mt" role="img" aria-label="Tapis de roulette${set?' : numéros couverts en clair':''}"><span class="mtc v${set&&!set.has(0)?' off':''}" style="grid-column:1;grid-row:1/4">0</span>`;
  for(let n=1;n<=36;n++)s+=`<span class="mtc ${colorOf(n)}${set&&!set.has(n)?' off':''}" style="grid-column:${Math.ceil(n/3)+1};grid-row:${3-(n-1)%3}">${n}</span>`;return s+'</div>'}
const wsv=set=>`<div class="ws" role="img" aria-label="Ordre des numéros sur le cylindre">${WHEEL.map(n=>`<span class="mtc ${colorOf(n)}${set&&!set.has(n)?' off':''}">${n}</span>`).join('')}</div>`;
const rangeSet=(a,b)=>new Set([...Array(b-a+1)].map((_,i)=>a+i));
const numsOf=k=>new Set(betDef(k).nums);
const annSet=a=>new Set(ANN[a].b.flatMap(([k])=>betDef(k).nums));
const cd=s=>{const r=s.slice(0,-1),su=s.slice(-1);return{r,s:su,v:r==='A'?11:isNaN(+r)?10:+r}};
const hand=(...a)=>`<div class="cards">${a.map(x=>cardHTML(typeof x==='string'?cd(x):cardOf(x))).join('')}</div>`;
const keyBox=l=>`<div class="verdict"><b>À retenir</b><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
const tbl=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const ruinR=(B,G,p=18/37)=>{const r=(1-p)/p;return(1-r**B)/(1-r**(B+G))};
const NOO={dbl:false,split:false,surr:false};
function dealerBust(up){const R=BJ.rules;return bjEV([10,6],up,compMinus([10,6,up]),R,NOO).dealer[5]}
const upL=u=>u===11?'As':u;
const ACT_L={H:'Tirer',S:'Rester',D:'Doubler',P:'Séparer',R:'Abandonner'};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* générateurs de questions */
function choiceQ(q,opts,right,exp){const o=mix(opts);return{q,kind:'choice',choices:o.map((l,i)=>({v:String(i),l})),ans:String(o.indexOf(right)),exp}}
const RQ={
 announce(){const n=rint(1,36),c=colorOf(n)==='r'?'rouge':'noir',p=n%2?'impair':'pair',m=n<=18?'manque':'passe';
  const ok=`${n}, ${c}, ${p} et ${m}`,w=[`${n}, ${c==='rouge'?'noir':'rouge'}, ${p} et ${m}`,`${n}, ${c}, ${p==='pair'?'impair':'pair'} et ${m}`,`${n}, ${c}, ${p} et ${m==='manque'?'passe':'manque'}`];
  return choiceQ(`<p>La bille s’arrête sur le <b>${n}</b>. Quelle annonce du croupier est correcte ?</p>`,[ok,...mix(w).slice(0,2)],ok,`Le ${nbHTML(n)} est ${c}, ${p} et ${m} (${m==='manque'?'1 à 18':'19 à 36'}).`)},
 simple(){const ks=mix(['rouge','noir','pair','impair','manque','passe']).slice(0,3),n=Math.random()<.15?0:rint(1,36),w=ks.filter(k=>OUT[k].f(n));
  return{q:`<p>Vous misez sur <b>${ks.map(k=>OUT[k].l).join('</b>, <b>')}</b>. Le <b>${n}</b> sort. Combien de ces trois mises gagnent ?</p>`,kind:'num',ans:w.length,tol:0,
   exp:n===0?'Aucune : le zéro fait perdre toutes les chances simples (avec la partage, on récupère seulement la moitié de la mise).':`${nbHTML(n)} : ${ks.map(k=>`${OUT[k].l} ${OUT[k].f(n)?'gagne':'perd'}`).join(', ')}.`}},
 pay(){const t=pick([['un plein',35],['un cheval',17],['une transversale',11],['un carré',8],['un sixain',5],['une douzaine',2],['une colonne',2],['rouge',1],['pair',1]]),S=pick([1,2,5,10,20,25]);
  return{q:`<p>Vous misez <b>${S}</b> sur ${t[0]} et vous gagnez. Combien le croupier vous paie-t-il (le gain, sans compter votre mise) ?</p>`,kind:'num',ans:S*t[1],tol:0,
   exp:`${t[0][0].toUpperCase()+t[0].slice(1)} paie ${t[1]} pour 1 : ${S} × ${t[1]} = <b>${S*t[1]}</b>. Votre mise de ${S} vous est rendue en plus : vous récupérez ${S*(t[1]+1)} au total.`}},
 cover(){const k=Math.random(),r=rint(0,11)*3+1;let key,name;
  if(k<.2){key=String(rint(1,36));name='Plein'}else if(k<.4){const n=rint(1,33);key=Math.random()<.5&&n%3?n+'-'+(n+1):n+'-'+(n+3);name='Cheval'}
  else if(k<.6){key=`${r}-${r+1}-${r+2}`;name='Transversale'}else if(k<.8){const n=rint(0,10)*3+rint(1,2);key=`${n}-${n+1}-${n+3}-${n+4}`;name='Carré'}
  else{const s=rint(0,10)*3+1;key=[0,1,2,3,4,5].map(i=>s+i).join('-');name='Sixain'}
  const set=numsOf(key);return choiceQ(`<p>Une seule mise couvre les numéros en clair. Comment s’appelle-t-elle ?</p>${mt(set)}`,['Plein','Cheval','Transversale','Carré','Sixain'],name,
   `${set.size} numéro${set.size>1?'s':''} : c’est un <b>${name.toLowerCase()}</b>, payé ${betDef(key).pay} pour 1.`)},
 twoDoz(){const n=Math.random()<.12?0:rint(1,36),ans=n>=1&&n<=24?10:-20;
  return{q:`<p>Vous misez 10 sur la 1<sup>re</sup> douzaine et 10 sur la 2<sup>e</sup>. Le <b>${n}</b> sort. Quel est votre résultat net ?</p>`,kind:'num',ans,tol:0,
   exp:n===0?'Le zéro fait perdre les deux douzaines : −20.':n<=24?`La douzaine gagnante paie 2 × 10 = +20, l’autre perd 10 : net <b>+10</b>.`:'Le numéro est dans la 3e douzaine : les deux mises perdent, −20.'}},
 ann(){const n=rint(0,36),S={voisins:annSet('voisins'),tiers:annSet('tiers'),orphelins:annSet('orphelins')},L={voisins:'Voisins du zéro',tiers:'Tiers du cylindre',orphelins:'Orphelins'};
  const right=Object.keys(S).find(k=>S[k].has(n));
  return choiceQ(`<p>Dans quel secteur du cylindre se trouve le <b>${n}</b> ?</p>`,Object.values(L),L[right],`Le ${nbHTML(n)} fait partie des <b>${L[right]}</b>.${wsv(S[right])}`)},
 loss(){const S=pick([1,2,5,10]),N=pick([50,100,200,500]),ans=S*N/37;
  return{q:`<p>Vous misez <b>${S}</b> par tour pendant <b>${N}</b> tours. Quelle est votre perte moyenne attendue (arrondie) ?</p>`,kind:'num',ans,tol:Math.max(.6,ans*.03),
   exp:`Total misé : ${S} × ${N} = ${S*N}. Perte moyenne : ${S*N} × 2,70 % ≈ <b>${fm(ans,1)}</b>, quelles que soient les mises choisies.`}},
 streak(){const k=rint(3,8),p=(18/37)**k;
  return choiceQ(`<p>Quelle est la probabilité que les <b>${k}</b> prochains tours sortent tous rouges ?</p>`,[pc(p,2),pc(.5**k,2),pc(18/37,1),pc(k*18/37/10,1)],pc(p,2),
   `Les tours sont indépendants : (18/37)<sup>${k}</sup> = <b>${pc(p,2)}</b>. Le résultat ½<sup>${k}</sup> oublierait le zéro.`)},
 mart(){const k=rint(2,7);
  return{q:`<p>Martingale sur rouge, mise de départ 1. Vous venez de perdre <b>${k}</b> fois de suite. Combien misez-vous au tour suivant ?</p>`,kind:'num',ans:2**k,tol:0,
   exp:`La mise double à chaque perte : 1, 2, 4… soit 2<sup>${k}</sup> = <b>${2**k}</b>. Vous avez déjà perdu ${2**k-1} ; si vous gagnez ce coup, le bilan de la série sera +1 seulement.`}}};
function bjQ(gen,o,acts,title){return()=>{const R=BJ.rules,{pc,up}=gen(),ans=basic(pc,up,o,R),r=bjEV(pc,up,compMinus([...pc,up]),R,o);
  const ev=Object.entries(r.ev).filter(e=>acts.includes(e[0])&&Number.isFinite(e[1])).sort((a,b)=>b[1]-a[1]).map(([a,v])=>`${ACT_L[a]} ${sg(v*100,1)} %`).join(' · ');
  return{q:`<p>${title}</p><div class="row"><div><div class="note">Croupier</div>${hand(up)}</div><div><div class="note">Vous (${totTxt(pc.map(cardOf))})</div>${hand(...pc)}</div></div>`,
   kind:'choice',choices:acts.map(a=>({v:a,l:ACT_L[a]})),ans,exp:`Bonne réponse : <b>${ACT_L[ans]}</b>. Espérance exacte de chaque choix pour 1 € misé : ${ev}.`}}}
const two=()=>{let a,b;do{a=rint(2,10);b=rint(2,10)}while(a===b);return[a,b]};
const BQ={
 hand(){let cs,v;do{cs=[...Array(Math.random()<.55?2:3)].map(rCard);v=hv(cs.map(c=>c.v))}while(v.t>21||(cs.length===2&&v.t===21));
  return{q:`<p>Quelle est la valeur de cette main ? (Si un as peut compter 11 sans dépasser 21, donnez ce total.)</p><div class="cards">${cs.map(cardHTML).join('')}</div>`,kind:'num',ans:v.t,tol:0,
   exp:`${cs.map(c=>`${c.r} = ${c.v===11?'1 ou 11':c.v}`).join(', ')} → <b>${v.t}</b>${v.soft?` (main <b>souple</b> : l’as compte 11 ; on peut aussi dire « ${v.t-10} ou ${v.t} »)`:''}.`}},
 dealer(){const R=BJ.rules;let cs;const k=Math.random();
  if(k<.3)cs=[11,6];else if(k<.45)cs=[11,rint(2,5)];else{do{cs=two()}while(cs[0]+cs[1]<12||cs[0]+cs[1]>19)}
  const v=hv(cs),draw=v.t<17||(v.t===17&&v.soft&&R.h17);
  return choiceQ(`<p>Le croupier retourne sa carte cachée. Doit-il tirer une carte ? (Règle de cette table : il ${R.h17?'tire':'reste'} sur 17 souple.)</p>${hand(...cs)}`,['Il tire','Il reste'],draw?'Il tire':'Il reste',
   `Le croupier a ${totTxt(cs.map(cardOf))}${v.soft?' (souple)':''}. Il tire jusqu’à 17 au moins${v.soft&&v.t===17?`, et sur 17 souple il ${R.h17?'tire':'reste'} à cette table`:''} : il <b>${draw?'tire':'reste'}</b>. Il n’a aucun choix.`)},
 payb(){const R=BJ.rules,S=pick([10,20,30,50,100]),k=pick(['bj','win','push','lose','bust','dbust','bjpush']);
  const sc={bj:['Vous : As ♠, Roi ♥. Croupier : 10, 9.',S*R.bjPay,`Blackjack payé ${R.bjPay===1.5?'3 pour 2':'6 pour 5'} : ${S} × ${fm(R.bjPay)} = <b>+${fm(S*R.bjPay)}</b>.`],
   win:['Vous : 20. Croupier : 18.',S,`Gain normal à 1 pour 1 : <b>+${S}</b>.`],push:['Vous : 19. Croupier : 19.',0,'Égalité : la mise est rendue, résultat <b>0</b>.'],
   lose:['Vous : 17. Croupier : 20.',-S,`Vous perdez votre mise : <b>−${S}</b>.`],bust:['Vous tirez et arrivez à 24. Le croupier saute ensuite avec 25.',-S,`Vous avez sauté en premier : perdu, même si le croupier saute aussi. <b>−${S}</b>.`],
   dbust:['Vous restez sur 13. Le croupier a 16, tire un 8 et arrive à 24.',S,`Le croupier saute : toutes les mains encore en jeu gagnent. <b>+${S}</b>.`],bjpush:['Vous : As, Dame. Croupier : As, 10.',0,'Deux blackjacks : égalité, <b>0</b>.']}[k];
  return{q:`<p>Vous misez <b>${S}</b>. ${sc[0]} Quel est votre résultat net ?</p>`,kind:'num',ans:sc[1],tol:0,exp:sc[2]}},
 hs:bjQ(()=>{const up=rint(2,11);return Math.random()<.25?{pc:[11,rint(2,9)],up}:{pc:two(),up}},NOO,['H','S'],'Tirer ou rester ? (sans doubler ni séparer)'),
 dbl:bjQ(()=>{const up=rint(2,11),t=rint(8,11);let a=rint(2,Math.min(9,t-2));if(a*2===t)a--;return{pc:[a,t-a],up}},{dbl:true,split:false,surr:false},['H','S','D'],'Doubler, tirer ou rester ?'),
 pair:bjQ(()=>{const x=rint(2,11);return{pc:[x,x],up:rint(2,11)}},{dbl:true,split:true,surr:false},['P','H','S','D'],'Séparez-vous cette paire ?'),
 surr:bjQ(()=>{const up=pick([8,9,10,10,11,7]),t=rint(14,17);return{pc:[10,t-10],up}},{dbl:false,split:false,surr:true},['R','H','S'],'Abandonner, tirer ou rester ?'),
 soft:bjQ(()=>({pc:[11,rint(2,9)],up:rint(2,11)}),{dbl:true,split:false,surr:false},['H','S','D'],'Main souple : que faites-vous ?'),
 tc(){const rc=rint(-8,15),dl=pick([1,1.5,2,2.5,3,4,5]),ans=rc/dl;
  return{q:`<p>Running count <b>${sg(rc,0)}</b>, il reste environ <b>${fm(dl,1)}</b> jeux dans le sabot. Quel est le true count (une décimale) ?</p>`,kind:'num',ans,tol:.06,
   exp:`True count = running count ÷ jeux restants = ${sg(rc,0)} ÷ ${fm(dl,1)} = <b>${sg(ans,1)}</b>.`}},
 ramp(){const tc=rint(-2,7),ans=tc<2?1:tc===2?2:tc===3?4:tc===4?6:8;
  return{q:`<p>Vous suivez l’écart de mise de l’application : 1 unité jusqu’à TC +1, puis 2, 4, 6 et 8 unités à TC +2, +3, +4 et +5 ou plus. Le true count vaut <b>${sg(tc,0)}</b>. Combien d’unités misez-vous ?</p>`,kind:'num',ans,tol:0,
   exp:`À TC ${sg(tc,0)} : <b>${ans}</b> unité${ans>1?'s':''}. Sous +2 l’avantage reste au casino, on mise le minimum.`}},
 ins(){const D=BJ.rules.decks,p=16*D/(52*D-3);
  return choiceQ(`<p>Le croupier montre un As et vous propose l’assurance. Vous ne comptez pas les cartes. Que faites-vous ?</p>`,['Je refuse','Je la prends toujours','Je la prends si j’ai 20'],'Je refuse',
   `Sans information sur le sabot, la carte cachée est un 10 avec une probabilité d’environ ${pc(p)} ; l’assurance paie 2 pour 1, il faudrait plus de 33,3 %. Son espérance est de <b>${sg((3*p-1)*100,1)} %</b> : refusez-la.`)}};
const S_=(q,c,a,e)=>({q:`<p>${q}</p>`,c,a,e});

/* contenu des leçons */
const LEARN={r:[],b:[]};

const GLOSS={r:[['Cylindre','la roue où tourne la bille'],['Tapis','la grille où l’on pose les jetons'],['Plein, cheval, transversale, carré, sixain','mises sur 1, 2, 3, 4 ou 6 numéros'],['Douzaine, colonne','mises sur 12 numéros, payées 2 pour 1'],['Chances simples','rouge/noir, pair/impair, manque (1–18)/passe (19–36)'],['La partage','quand le zéro sort, la moitié des mises sur chances simples est rendue'],['Annonces','mises sur un secteur du cylindre (voisins du zéro, tiers, orphelins, jeu zéro)'],['Avantage de la maison','part moyenne gardée par le casino : 2,70 %']],
 b:[['Sabot','boîte contenant les jeux de cartes mélangés'],['Carte cachée','deuxième carte du croupier, face cachée'],['Main dure / souple','sans as compté 11 / avec un as compté 11'],['Sauter','dépasser 21, la main est perdue'],['Blackjack','As + 10 en deux cartes, payé 3 pour 2'],['Égalité (push)','même total que le croupier : mise rendue'],['S17 / H17','le croupier reste / tire sur 17 souple'],['Doubler, séparer, abandonner','options après les deux premières cartes'],['Running / true count','compte des cartes vues / ramené à un jeu restant'],['Pénétration','part du sabot distribuée avant le mélange']]};

/* état et rendu */
const LN={g:'r',lv:0,cur:null,done:{},Q:null};
const lvOf=(g,lv)=>LEARN[g][lv];
/* chaque niveau se termine par un bilan : toutes les cartes du niveau, puis douze questions graduées */
function lessonsOf(g,lv){const l=lvOf(g,lv);return[...l.L,{id:g+(lv+1)+'z',t:'Bilan du niveau',min:8,bilan:true,lead:`Tout ce que vous devez savoir par cœur au niveau ${l.n.toLowerCase()}, puis douze questions de difficulté croissante. Neuf bonnes réponses valident le niveau.`,s:()=>[],coeur:l.L.flatMap(x=>x.coeur||[]),quiz:null}]}
const isDone=id=>(LN.done[id]||0)>=(id.endsWith('z')?.75:.66);
function lnLevels(){$('#lnLv').innerHTML=LEARN[LN.g].map((l,i)=>{const ls=lessonsOf(LN.g,i),d=ls.filter(x=>isDone(x.id)).length;return`<button data-lv="${i}" class="${i===LN.lv?'on':''}">${l.n} <small>${d}/${ls.length}</small></button>`}).join('');
  $$('#lnGame button').forEach(b=>b.classList.toggle('on',b.dataset.g===LN.g))}
function lnList(){const ls=lessonsOf(LN.g,LN.lv);if(!ls.find(x=>x.id===LN.cur))LN.cur=(ls.find(x=>!isDone(x.id))||ls[0]).id;
  const tot=LEARN[LN.g].reduce((a,_,i)=>a+lessonsOf(LN.g,i).length,0),dn=LEARN[LN.g].reduce((a,_,i)=>a+lessonsOf(LN.g,i).filter(x=>isDone(x.id)).length,0);
  $('#lnProg').innerHTML=`<div class="row between"><span class="note">Progression ${{r:'roulette',b:'blackjack',p:'poker'}[LN.g]}</span><b>${dn} / ${tot}</b></div><div class="tr"><div class="fl" style="width:${dn/tot*100}%"></div></div>`;
  $('#lnList').innerHTML=ls.map((x,i)=>`<button class="sitem${x.id===LN.cur?' on':''}" data-id="${x.id}">${x.bilan?'★':i+1}. ${esc(x.t)}<small>${x.min} min${isDone(x.id)?' · ✓ validée':LN.done[x.id]!=null?' · à revoir':''}</small><span class="lnck">${isDone(x.id)?'✓':''}</span></button>`).join('');
  $('#lnGloss').innerHTML=`<summary>Lexique ${{r:'de la roulette',b:'du blackjack',p:'du poker'}[LN.g]}</summary><dl>${GLOSS[LN.g].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`}
function lnRender(){lnLevels();lnList();const ls=lessonsOf(LN.g,LN.lv),i=ls.findIndex(x=>x.id===LN.cur),x=ls[i],lv=lvOf(LN.g,LN.lv),b=$('#lnBody');
  b.classList.add('cl');b.innerHTML=clHTML(x,{g:{r:'Roulette',b:'Blackjack',p:'Poker'}[LN.g],n:lv.n,w:'Leçon',i:i+1,N:ls.length-(x.bilan?0:ls.some(y=>y.bilan)),pre:'lnS',quiz:'lnQuiz',first:i===0&&LN.lv===0,last:i===ls.length-1&&LN.lv===LEARN[LN.g].length-1});ceNb(b);clFit(b);lnQuizNew(x)}
function lnQuizNew(x){const ls=lessonsOf(LN.g,LN.lv),T=[...$('#lnBody').querySelectorAll('.ys>h3')].map(h=>h.lastChild.textContent),seuil=x.bilan?.75:.66;
  clQuiz({box:$('#lnQuiz'),pre:'lnS',bilan:x.bilan,seuil,sec:p=>T[p-1]||'',list:qBuild(x.bilan?qAll(ls):x.quiz,x.bilan?{1:3,2:6,3:3}:QN),redo:()=>lnQuizNew(x),
   done:r=>{LN.done[x.id]=Math.max(LN.done[x.id]||0,r);store.set('learn',LN.done);lnLevels();lnList();return r>=seuil}})}
function initLearn(){LN.done=store.get('learn',{});
  $('#lnGame').onclick=e=>{const b=e.target.closest('button');if(!b)return;LN.g=b.dataset.g;LN.lv=0;LN.cur=null;lnRender()};
  $('#lnLv').onclick=e=>{const b=e.target.closest('button');if(!b)return;LN.lv=+b.dataset.lv;LN.cur=null;lnRender()};
  $('#lnList').onclick=e=>{const b=e.target.closest('.sitem');if(!b)return;LN.cur=b.dataset.id;lnRender();if(innerWidth<860)$('#lnBody').scrollIntoView({behavior:RM?'auto':'smooth'})};
  $('#lnBody').addEventListener('click',e=>{const g=e.target.closest('[data-go]'),n=e.target.closest('[data-nav]');
    if(g){const h=g.dataset.go;if(kNav(h)){}else if(h.startsWith('tuto:')){S0.cur=h.slice(5);S0.f='all';$$('#sFilt button').forEach(x=>x.classList.toggle('on',x.dataset.f==='all'));renderTutoList();location.hash='#strategies'}else location.hash=h}
    if(n){const d=+n.dataset.nav,ls=lessonsOf(LN.g,LN.lv),i=ls.findIndex(x=>x.id===LN.cur)+d;
      if(i<0){LN.lv--;const p=lessonsOf(LN.g,LN.lv);LN.cur=p[p.length-1].id}else if(i>=ls.length){LN.lv++;LN.cur=lessonsOf(LN.g,LN.lv)[0].id}else LN.cur=ls[i].id;
      lnRender();$('#lnBody').scrollIntoView({behavior:RM?'auto':'smooth'})}})}
