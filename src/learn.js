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
const LEARN={r:[
 {n:'Débutant',d:'Les règles et votre premier tour',L:[
  {id:'r11',t:'Le but du jeu et le matériel',min:3,body:()=>`<p>La roulette est un jeu de <b>pur hasard</b>. Un cylindre (la roue) contient <b>37 cases numérotées de 0 à 36</b>. Le croupier lance une bille ; vous pariez sur la case où elle va s’arrêter.</p>
   <ul><li><b>18 numéros rouges</b> et <b>18 numéros noirs</b> ;</li><li>un seul <b>zéro, vert</b> : il n’est ni rouge ni noir, ni pair ni impair. C’est lui qui donne l’avantage au casino.</li></ul>
   <p>Les mises se posent sur le <b>tapis</b>, une grille qui reprend les 37 numéros :</p>${mt()}
   <p>On mise avec des <b>jetons</b>. Ici l’argent est fictif : vous partez avec 1 000. L’onglet <b>Portefeuille</b> permet de mettre vos gains de côté ou de recommencer.</p>
   <p class="note">Roulette anglaise et roulette française ont un seul zéro. La roulette américaine en a deux (0 et 00), ce qui double presque l’avantage du casino. Cette application utilise un seul zéro.</p>`,
   keys:['37 cases : de 0 à 36.','18 rouges, 18 noirs, un zéro vert.','Chaque joueur parie contre le casino, pas contre les autres joueurs.'],
   quiz:[S_('Combien de cases compte la roue ?',['36','37','38'],'37','37 : les numéros 1 à 36 et le zéro.'),S_('Le zéro est…',['rouge','vert, ni rouge ni noir','noir'],'vert, ni rouge ni noir','Le zéro est vert : il ne compte ni comme rouge, ni comme noir, ni comme pair.'),
    S_('Contre qui jouez-vous ?',['Contre les autres joueurs','Contre le casino','Contre le croupier, qui choisit le numéro'],'Contre le casino','Chaque mise est un pari contre la banque. Le croupier ne choisit rien : la bille décide.')],go:[['Voir la table','#roulette']]},
  {id:'r12',t:'Le déroulement d’un tour',min:3,body:()=>`<ol class="steps"><li><b>« Faites vos jeux »</b> : vous posez vos jetons sur le tapis, autant que vous voulez, à plusieurs endroits si vous le souhaitez.</li>
   <li>Le croupier lance la bille dans le sens inverse de la rotation du cylindre.</li><li><b>« Rien ne va plus »</b> : plus aucune mise n’est acceptée.</li>
   <li>La bille s’arrête. Le croupier annonce le numéro et ses caractéristiques, par exemple : ${nbHTML(17)} « 17, noir, impair et manque ».</li>
   <li>Il ramasse les mises perdantes, puis paie les gagnantes. Une mise gagnante vous est <b>rendue avec son gain</b>.</li></ol>
   <p>Dans l’application : choisissez un jeton, cliquez sur une case du tapis, puis sur <b>Lancer</b>. Le résultat et votre nouveau solde s’affichent aussitôt.</p>`,
   keys:['On mise pendant « faites vos jeux », plus après « rien ne va plus ».','Une mise gagnante est rendue en plus de son gain.'],
   quiz:[S_('Pouvez-vous miser après « rien ne va plus » ?',['Oui, tant que la bille roule','Non'],'Non','Après l’annonce, plus aucune mise n’est acceptée.'),RQ.announce,RQ.announce],go:[['Jouer un tour','#roulette']]},
  {id:'r13',t:'Les chances simples',min:4,body:()=>`<p>Les mises les plus simples couvrent la moitié des numéros (sauf le zéro). Elles sont payées <b>1 pour 1</b> : vous misez 10, vous gagnez 10 et récupérez votre mise, soit 20.</p>
   ${tbl(['Mise','Numéros couverts'],[['Rouge / Noir','les 18 numéros de la couleur'],['Pair / Impair','2, 4… 36 / 1, 3… 35'],['Manque / Passe','1 à 18 / 19 à 36']])}
   <p>Par exemple, une mise sur <b>rouge</b> couvre ces numéros :</p>${mt(new Set([...REDS]))}
   <p><b>Le zéro fait perdre toutes les chances simples.</b> Avec la règle de <b>la partage</b> (case « Appliquer la partage » sous la table), vous récupérez la moitié de votre mise quand le zéro sort.</p>
   <p>Probabilité de gagner : 18 chances sur 37, soit <b>${pc(18/37)}</b>, un peu moins d’une fois sur deux.</p>`,
   keys:['Payées 1 pour 1, gagnent 18 fois sur 37 (48,6 %).','Le zéro les fait perdre (la moitié est rendue avec la partage).'],
   quiz:[RQ.simple,RQ.simple,S_('Vous misez 10 sur Passe et le 0 sort, sans la partage. Résultat ?',['−10','−5','0'],'−10','Le zéro fait perdre les chances simples. Avec la partage, vous auriez perdu 5 seulement.')]},
  {id:'r14',t:'Lire les paiements',min:4,body:()=>`<p>« Payé 35 pour 1 » signifie : vous gagnez <b>35 fois votre mise</b>, et votre mise vous est rendue. Moins une mise couvre de numéros, plus elle rapporte.</p>
   ${tbl(['Mise','Numéros','Paiement','Gain pour 10 misés'],[['Plein','1','35 pour 1','350'],['Cheval','2','17 pour 1','170'],['Transversale','3','11 pour 1','110'],['Carré','4','8 pour 1','80'],['Sixain','6','5 pour 1','50'],['Douzaine, colonne','12','2 pour 1','20'],['Chances simples','18','1 pour 1','10']])}
   <p>Moyen mnémotechnique : <b>paiement = 36 ÷ nombre de numéros − 1</b>. Un carré couvre 4 numéros : 36 ÷ 4 − 1 = 8.</p>`,
   keys:['Gain = mise × paiement, et la mise est rendue en plus.','Paiement = 36 ÷ numéros couverts − 1.'],quiz:[RQ.pay,RQ.pay,RQ.pay]},
  {id:'r15',t:'Votre premier tour, pas à pas',min:3,body:()=>`<ol class="steps"><li>Ouvrez l’onglet <b>Roulette</b>.</li><li>Choisissez un jeton de 1 ou de 5 sous le tapis.</li>
   <li>Cliquez sur la case <b>Rouge</b> : le jeton apparaît dessus. Recliquez pour ajouter un jeton.</li><li>Cliquez sur <b>Lancer</b> et regardez la bille.</li>
   <li>Lisez le résultat : numéro, gain ou perte, nouveau solde. Le panneau <b>Aide à la décision</b> vous montrait avant le lancer votre probabilité de gagner.</li></ol>
   <h3>Trois conseils de débutant</h3><ul><li><b>Fixez un budget</b> avant de jouer : la somme que vous acceptez de perdre. Et une durée.</li>
   <li><b>Misez petit</b> : 1 à 2 % du budget par tour. Avec 100, misez 1 ou 2, pas 20.</li>
   <li><b>Commencez par les chances simples</b> : elles gagnent presque une fois sur deux, vous verrez le jeu sans perdre trop vite. Aucune méthode ne garantit de gagner.</li></ul>`,
   keys:['Budget et durée décidés avant de jouer.','Mise de 1 à 2 % du budget.'],
   quiz:[S_('Quelle mise gagne le plus souvent ?',['Un plein','Rouge','Une douzaine'],'Rouge','Rouge couvre 18 numéros sur 37 (48,6 %), une douzaine 12 (32,4 %), un plein 1 (2,7 %).'),
    S_('Votre budget est de 100. Quelle mise par tour est raisonnable pour apprendre ?',['50','2','100'],'2','1 à 2 % du budget permet de jouer longtemps et de voir les hauts et les bas.')],go:[['Jouer mon premier tour','#roulette']]}]},
 {n:'Intermédiaire',d:'Toutes les mises et l’avantage du casino',L:[
  {id:'r21',t:'Les mises sur les numéros',min:5,body:()=>`<p>Ces mises « intérieures » se placent sur les numéros ou sur les lignes qui les séparent.</p>
   <div class="grid2"><div><h3>Plein : un numéro (35 pour 1)</h3><p>Jeton au centre de la case.</p>${mt(numsOf('17'))}</div><div><h3>Cheval : deux numéros voisins (17 pour 1)</h3><p>Jeton à cheval sur la ligne qui les sépare.</p>${mt(numsOf('17-20'))}</div>
   <div><h3>Transversale : une rangée de trois (11 pour 1)</h3><p>Jeton au bord de la rangée.</p>${mt(numsOf('16-17-18'))}</div><div><h3>Carré : quatre numéros (8 pour 1)</h3><p>Jeton au croisement des quatre cases.</p>${mt(numsOf('17-18-20-21'))}</div>
   <div><h3>Sixain : deux rangées voisines (5 pour 1)</h3><p>Jeton au bord, sur la ligne entre les deux rangées.</p>${mt(numsOf('13-14-15-16-17-18'))}</div></div>
   <p>Dans l’application, cliquez sur un numéro pour un plein. Pour les autres mises, choisissez le type de mise au-dessus du tapis puis cliquez sur les numéros.</p>`,
   keys:['Plein 35, cheval 17, transversale 11, carré 8, sixain 5.'],quiz:[RQ.cover,RQ.cover,S_('Combien de numéros couvre un carré ?',['3','4','6'],'4','Un carré couvre 4 numéros et paie 8 pour 1.')]},
  {id:'r22',t:'Douzaines et colonnes',min:4,body:()=>`<p>Douzaines et colonnes couvrent chacune <b>12 numéros</b> et paient <b>2 pour 1</b>.</p>
   <div class="grid2"><div><h3>Les douzaines</h3><p>1<sup>re</sup> : 1 à 12, 2<sup>e</sup> : 13 à 24, 3<sup>e</sup> : 25 à 36. Ici la 2<sup>e</sup> :</p>${mt(rangeSet(13,24))}</div>
   <div><h3>Les colonnes</h3><p>Une rangée entière du tapis, par exemple 1, 4, 7… 34 :</p>${mt(new Set([...Array(12)].map((_,i)=>1+3*i)))}</div></div>
   <p>On combine souvent deux douzaines : 24 numéros couverts. Si l’une gagne, vous touchez +2 sur elle et perdez 1 sur l’autre : <b>+1</b>. Sinon <b>−2</b>. Le zéro fait perdre les deux.</p>`,
   keys:['12 numéros, payées 2 pour 1.','Deux douzaines : +1 souvent, −2 parfois.'],quiz:[RQ.twoDoz,RQ.twoDoz,S_('Le 0 sort. Votre mise sur la 1re colonne…',['est perdue','est rendue','est à moitié rendue'],'est perdue','La partage ne s’applique qu’aux chances simples.')]},
  {id:'r23',t:'Pourquoi le casino gagne',min:5,body:()=>`<p>Imaginez que vous misiez 1 sur <b>chacun des 37 numéros</b>. Vous dépensez 37. Le numéro gagnant vous rapporte 35 + votre mise, soit 36. Vous perdez <b>1 sur 37 misés</b>, à chaque tour : c’est l’<b>avantage de la maison</b>, 1/37 = <b>2,70 %</b>.</p>
   <p>C’est vrai pour toutes les mises. Sur rouge : 18/37 × (+1) + 19/37 × (−1) = −1/37. Sur un plein : 1/37 × 35 − 36/37 × 1 = −1/37.</p>
   <div class="verdict"><b>Conséquence.</b> Sur 1 000 misés au total, vous perdez en moyenne 27, quelle que soit la combinaison de mises. À court terme le hasard domine et vous pouvez gagner ; plus vous jouez, plus votre résultat se rapproche de −2,70 % du total misé.</div>
   <p>Seule exception : la partage divise l’avantage par deux sur les chances simples (<b>1,35 %</b>).</p>`,
   keys:['Toutes les mises : −2,70 % du montant misé en moyenne.','Chances simples avec la partage : −1,35 %.'],
   quiz:[S_('Quelle mise a le plus petit avantage pour le casino, sans la partage ?',['Un plein','Rouge','Une douzaine','Toutes ont le même'],'Toutes ont le même','Toutes coûtent 2,70 % du montant misé en moyenne.'),RQ.loss,RQ.loss],go:[['Projection de mes pertes et gains','#rentabilite']]},
  {id:'r24',t:'Les annonces : jouer un secteur du cylindre',min:5,body:()=>{const A=k=>{const s=annSet(k),n=ANN[k].b.reduce((a,b)=>a+b[1],0);return`<h3>${ANN[k].l} : ${s.size} numéros, ${n} jetons</h3><p>${ANN[k].b.map(([b,c])=>`${c>1?c+' jetons':'1 jeton'} sur ${betDef(b).label.toLowerCase()}`).join(', ')}.</p>${wsv(s)}`};
   return`<p>Sur le cylindre, les numéros ne sont pas dans l’ordre (ligne ci-dessous). Les <b>annonces</b> couvrent un <b>secteur</b> de la roue avec un jeu de mises fixe. On les annonce au croupier, qui place les jetons.</p>${A('voisins')}${A('tiers')}${A('orphelins')}${A('zero')}
   <p>Dans l’application, choisissez « Annonces » au-dessus du tapis. Les annonces gardent le même avantage de 2,70 % : couvrir un secteur ne prédit rien.</p>`},
   keys:['Voisins du zéro : 17 numéros, 9 jetons.','Tiers : 12 numéros, 6 jetons. Orphelins : 8 numéros, 5 jetons.'],quiz:[RQ.ann,RQ.ann,S_('Combien de jetons faut-il pour jouer les voisins du zéro ?',['5','9','17'],'9','9 jetons pour 17 numéros : 2 sur 0-2-3, 2 sur le carré 25-26-28-29 et 5 chevaux.')]},
  {id:'r25',t:'Gérer son budget de jeu',min:5,body:()=>{const sd=2*Math.sqrt(100)*betStats([{k:'rouge',amt:1}]).sd;
   return`<p>Votre <b>budget</b> est la somme que vous acceptez de perdre. Trois règles :</p><ul><li><b>Unité</b> : 1 à 2 % du budget par mise.</li><li><b>Stop-loss</b> : vous arrêtez si vous avez perdu une somme fixée (par exemple la moitié du budget).</li>
   <li><b>Stop-win</b> : vous arrêtez si vous atteignez un gain fixé. Cela ne change pas l’espérance, mais vous évite de rendre vos gains.</li></ul>
   <h3>À quoi s’attendre</h3><p>Budget 200, mise de 2 sur rouge, 100 tours. Total misé : 200. Perte moyenne : 200 × 2,70 % = <b>5,40</b>. Écart-type : environ <b>${fm(sd,0)}</b>. Environ 95 % des sessions finissent entre <b>${sg(-5.4-1.96*sd,0)}</b> et <b>${sg(-5.4+1.96*sd,0)}</b>.</p>
   <p>Le hasard (±${fm(1.96*sd,0)}) pèse bien plus que l’avantage du casino (−5) sur une soirée. C’est pour cela qu’on peut gagner une soirée, et pourquoi on perd sur des centaines.</p>`},
   keys:['Unité 1–2 % du budget, stop-loss et stop-win décidés à l’avance.','Sur une soirée, le hasard domine ; sur la durée, l’avantage du casino gagne.'],
   quiz:[S_('Votre budget est de 300. Quelle unité de mise est conseillée ?',['3 à 6','30','100'],'3 à 6','1 à 2 % de 300.'),S_('Un stop-win…',['augmente l’espérance de gain','protège vos gains sans changer l’espérance','empêche de perdre'],'protège vos gains sans changer l’espérance','Aucune règle d’arrêt ne change l’espérance ; elle change la forme des résultats.')],go:[['Mon profil de risque','#profil'],['Projection Monte-Carlo','#rentabilite']]}]},
 {n:'Avancé',d:'Probabilités, systèmes et limites',L:[
  {id:'r31',t:'Hasard, séries et idées reçues',min:5,body:()=>`<p>Chaque lancer est <b>indépendant</b> : la bille n’a pas de mémoire. Après 6 noirs de suite, rouge a toujours 18 chances sur 37 (${pc(18/37)}).</p>
   <p>L’erreur inverse, croire qu’une couleur est « due », s’appelle le <b>sophisme du joueur</b>. La loi des grands nombres agit sur les <b>proportions</b>, pas sur les écarts : un numéro « en retard » ne rattrape rien.</p>
   ${tbl(['Événement','Probabilité'],[['5 rouges de suite à partir de maintenant',pc((18/37)**5,1)],['Au moins une série de 5 rouges en 300 tours','98,9 %'],['Au moins une série de 8 rouges en 300 tours','38,1 %'],['10 pertes de suite sur rouge',pc((19/37)**10,2)]])}
   <p>Une série de 5 est rare <b>à un instant donné</b>, mais presque certaine <b>sur une soirée</b>. Voir des séries ne prouve rien.</p>`,
   keys:['Les tours sont indépendants : pas de numéro « dû ».','Les longues séries sont normales sur une soirée.'],
   quiz:[S_('Noir est sorti 6 fois de suite. Probabilité que le prochain soit rouge ?',['Plus de 50 %','48,6 %','Moins de 48,6 %'],'48,6 %','18/37, comme à chaque tour.'),RQ.streak,RQ.streak]},
  {id:'r32',t:'Espérance, variance et écart-type',min:6,body:()=>{const rows=[10,100,1000,10000].map(n=>[fm(n,0),pc(binomGE(n,18/37,Math.floor(n/2)+1)),pc(binomGE(n,1/37,Math.floor(n/36)+1)),sg(-n/37,1)]);
   return`<p>L’<b>espérance</b> est le gain moyen par tour : la somme des gains possibles pondérés par leur probabilité. La <b>variance</b> mesure la dispersion autour de cette moyenne ; l’<b>écart-type</b> σ en est la racine carrée, dans la même unité que la mise.</p>
   ${tbl(['Mise de 1','Espérance','Écart-type'],[['Rouge','−0,027','≈ 1,00'],['Plein','−0,027','≈ 5,84']])}
   <p>Même espérance, risque très différent. Sur n tours, l’espérance vaut n × (−0,027) et l’écart-type σ√n : la perte moyenne grandit plus vite que l’écart-type, donc la probabilité d’être gagnant baisse avec le temps (calcul exact, loi binomiale) :</p>
   ${tbl(['Tours','Gagnant sur rouge','Gagnant sur un plein','Résultat moyen'],rows)}`},
   keys:['Espérance = moyenne ; écart-type = ampleur des écarts.','Plus on joue longtemps, plus la perte devient probable.'],
   quiz:[S_('Deux joueurs misent 10 par tour, l’un sur rouge, l’autre sur un plein. Qui perd le plus en moyenne ?',['Celui sur rouge','Celui sur le plein','Aucun : la même perte moyenne'],'Aucun : la même perte moyenne','Même espérance (−2,70 %) ; le joueur du plein a seulement des résultats beaucoup plus dispersés.'),
    S_('Sur 100 tours à 1 sur rouge, l’écart-type du résultat est d’environ…',['1','10','100'],'10','σ√n = 1 × √100 = 10.')],go:[['Les équations','#eq2']]},
  {id:'r33',t:'Les systèmes de mise : Martingale & co',min:5,body:()=>`<p>La <b>Martingale</b> double la mise après chaque perte pour récupérer tout d’un coup. Elle gagne 1 unité dans la plupart des séries… jusqu’à la série de pertes qui dépasse le budget ou la limite de table.</p>
   ${tbl(['Pertes de suite','Mise suivante','Déjà perdu','Probabilité de la série'],[3,6,8,10].map(k=>[k,2**k,2**k-1,pc((19/37)**k,2)]))}
   <p>Avec un budget de 1 023 unités, il faut 10 pertes pour tout perdre : ${pc((19/37)**10,2)} par série. C’est rare, mais cela coûte 1 023 quand les gains n’en rapportent qu’un.</p>
   <div class="verdict"><b>Théorème.</b> Aucune combinaison de mises successives ne rend positive l’espérance d’un jeu défavorable. Les progressions (Martingale, D’Alembert, Fibonacci, Paroli…) changent seulement la forme des résultats : beaucoup de petits gains et de rares grosses pertes, ou l’inverse.</div>`,
   keys:['Une progression ne change pas l’espérance (−2,70 % du total misé).','Elle déplace le risque : petits gains fréquents, grosse perte rare.'],
   quiz:[RQ.mart,S_('Une progression de mises peut-elle rendre l’espérance positive à la roulette ?',['Oui, si elle est bien choisie','Non, jamais','Oui, avec un gros budget'],'Non, jamais','C’est un théorème : seule la forme des gains et pertes change.')],
   go:[['Fiche Martingale','tuto:martingale'],['Comparer dans le Labo','#labo']]},
  {id:'r34',t:'Numéros « chauds » et biais du cylindre',min:4,body:()=>`<p>Un vrai cylindre peut avoir un défaut qui favorise quelques numéros. Pour le détecter, il faut des <b>milliers de tours</b> relevés et un test statistique (test du χ²). Sur quelques centaines de tours, des écarts importants sont normaux.</p>
   <p>Exemple : sur 100 tours, chaque numéro sort en moyenne 2,7 fois. Qu’un numéro sorte 5 ou 6 fois n’a rien d’anormal : la probabilité qu’<b>au moins un</b> numéro sorte 7 fois ou plus est élevée.</p>
   <p>Dans cette application, le tirage utilise le générateur aléatoire cryptographique du navigateur : <b>aucun biais</b>. Les statistiques « chauds et froids » de l’onglet Roulette ne sont que du hasard ; le test du χ² y est calculé pour vous le montrer.</p>`,
   keys:['Un biais réel ne se voit qu’après des milliers de tours.','Ici le tirage est parfaitement aléatoire.'],
   quiz:[S_('Le 23 est sorti 5 fois sur les 100 derniers tours (2,7 attendus). Est-ce la preuve d’un biais ?',['Oui','Non'],'Non','Ce genre d’écart est fréquent sur 100 tours.')],go:[['Le test du χ²','#eq14'],['Fiche biais','tuto:biais']]},
  {id:'r35',t:'Jouer pour un objectif : la mise audacieuse',min:4,body:()=>`<p>Supposons que vous vouliez absolument transformer 100 en 200. Chaque tour joué laisse au casino sa part de 2,70 %. La meilleure chance est donc de jouer <b>le moins de tours possible</b> :</p>
   ${tbl(['Façon de jouer (sur rouge)','Probabilité d’atteindre 200 avant 0'],[['Une seule mise de 100',pc(18/37)],['Mises de 20',pc(ruinR(5,5))],['Mises de 10',pc(ruinR(10,10))],['Mises de 1',pc(ruinR(100,100),2)]])}
   <p>C’est le résultat de Dubins et Savage (« bold play »). Il ne rend pas le jeu favorable : il réduit seulement la part prélevée par le casino. Jouer petit et longtemps, c’est payer pour le temps de jeu.</p>`,
   keys:['Pour un objectif précis : peu de mises, grosses.','Pour jouer longtemps : petites mises, mais la perte moyenne grandit avec le temps.'],
   quiz:[S_('Pour doubler 100 avec la meilleure probabilité, vous…',['misez 1 par tour','misez 100 en une fois sur rouge','misez 10 par tour sur un plein'],'misez 100 en une fois sur rouge','Un seul tour : 48,6 %. Avec des mises de 1, moins de 1 %.')],go:[['Fiche bold play','tuto:bold']]}]}],
b:[
 {n:'Débutant',d:'Les règles et vos premières mains',L:[
  {id:'b11',t:'Le but du jeu',min:3,body:()=>`<p>Au blackjack, vous jouez <b>contre le croupier</b>, pas contre les autres joueurs. Le but : obtenir un total de cartes <b>plus proche de 21</b> que le sien, <b>sans dépasser 21</b>.</p>
   <ul><li>Si vous dépassez 21, vous <b>sautez</b> : vous perdez aussitôt, même si le croupier saute ensuite. C’est l’origine de l’avantage du casino.</li>
   <li>Vous gagnez si votre total est supérieur à celui du croupier, ou si le croupier saute alors que vous êtes encore en jeu.</li><li>À total égal, c’est une <b>égalité</b> : votre mise est rendue.</li></ul>
   <div class="row"><div><div class="note">Croupier : 17</div>${hand('K♣','7♦')}</div><div><div class="note">Vous : 18, vous gagnez</div>${hand('10♥','8♠')}</div></div>`,
   keys:['Battre le croupier sans dépasser 21.','Celui qui saute le premier perd, même si l’autre saute ensuite.'],
   quiz:[S_('Vous avez 19, le croupier 20.',['Vous gagnez','Égalité','Vous perdez'],'Vous perdez','Le plus proche de 21 gagne.'),S_('Vous sautez avec 23, puis le croupier saute avec 22.',['Vous perdez','Égalité','Vous gagnez'],'Vous perdez','Vous avez sauté en premier : la mise est perdue avant que le croupier joue.'),
    S_('Vous avez 18, le croupier 18.',['Vous perdez','Égalité : mise rendue','Vous gagnez'],'Égalité : mise rendue','À total égal, la mise est rendue.')]},
  {id:'b12',t:'La valeur des cartes',min:4,body:()=>`${tbl(['Cartes','Valeur'],[['2 à 10','leur chiffre'],['Valet, Dame, Roi','10'],['As','1 ou 11, au choix le plus favorable']])}
   <p>Les couleurs (♠ ♥ ♦ ♣) ne comptent pas. On additionne les valeurs.</p>
   <div class="row"><div><div class="note">Dure : 15</div>${hand('9♠','6♥')}</div><div><div class="note">Souple : 7 ou 17</div>${hand('A♦','6♣')}</div><div><div class="note">Dure : 13 (l’as vaut 1)</div>${hand('A♠','5♥','7♣')}</div></div>
   <p>Une main est <b>souple</b> quand un as compte 11 sans dépasser 21 : vous ne pouvez pas sauter en tirant une carte, car l’as repasse à 1 si besoin. Sinon la main est <b>dure</b>.</p>`,
   keys:['Figures = 10, As = 1 ou 11.','Main souple : un as compte 11.'],quiz:[BQ.hand,BQ.hand,BQ.hand]},
  {id:'b13',t:'Le déroulement d’une main',min:4,body:()=>{const R=BJ.rules;return`<ol class="steps"><li>Vous posez votre <b>mise</b> avant la distribution.</li>
   <li>Vous recevez <b>deux cartes visibles</b>. Le croupier en prend une visible et ${R.enhc?'ne prend sa deuxième qu’après vous (règle européenne, réglage actuel)':'une <b>cachée</b>'}.</li>
   <li>${R.enhc?'Si le croupier fait blackjack à la fin, vous ne perdez que la mise de départ selon les règles de la table.':'S’il montre un As ou un 10, il vérifie s’il a blackjack ; si oui, la main s’arrête.'}</li>
   <li>Vous jouez : <b>tirer</b> une carte, autant de fois que vous voulez, ou <b>rester</b>. D’autres options (doubler, séparer, abandonner) viennent au niveau intermédiaire.</li>
   <li>Le croupier retourne sa carte et <b>tire obligatoirement jusqu’à 17 ou plus</b>. Ici il ${R.h17?'tire aussi sur 17 souple (H17)':'reste sur tous les 17, y compris souples (S17)'}. Il n’a aucun choix.</li><li>On compare et on paie.</li></ol>
   <p class="note">Règles actuelles de la table : ${R.decks} jeux, blackjack payé ${R.bjPay===1.5?'3 pour 2':'6 pour 5'}. Elles se modifient dans l’onglet Blackjack.</p>`},
   keys:['Le croupier joue en dernier, selon une règle fixe : il tire jusqu’à 17.','Vous décidez seul de tirer ou de rester.'],
   quiz:[BQ.dealer,BQ.dealer,S_('Le croupier a 15 et voit que vous avez 14. Peut-il choisir de rester ?',['Oui','Non, il doit tirer'],'Non, il doit tirer','Le croupier suit une règle fixe : il tire tant qu’il a moins de 17.')]},
  {id:'b14',t:'Le blackjack et les paiements',min:3,body:()=>{const R=BJ.rules;return`<p>Un <b>blackjack</b> est un As et une carte de valeur 10 <b>dans les deux premières cartes</b>. Il bat tous les autres 21.</p>${hand('A♠','K♥')}
   ${tbl(['Résultat','Paiement','Pour 10 misés'],[['Blackjack',R.bjPay===1.5?'3 pour 2':'6 pour 5',sg(10*R.bjPay)],['Main gagnante','1 pour 1','+10'],['Égalité','mise rendue','0'],['Main perdante','mise perdue','−10']])}
   <p>Après une séparation, As + 10 vaut 21 mais <b>pas</b> blackjack. Si vous et le croupier avez tous deux blackjack, c’est une égalité.</p>
   <p class="note">Évitez les tables qui paient le blackjack 6 pour 5 : l’avantage du casino augmente d’environ 1,4 point.</p>`},
   keys:['Blackjack = As + 10 en deux cartes, payé 3 pour 2.','Gain normal 1 pour 1, égalité = mise rendue.'],quiz:[BQ.payb,BQ.payb,BQ.payb]},
  {id:'b15',t:'Tirer ou rester : les règles du débutant',min:5,body:()=>`<p>Sans doubler ni séparer, quatre règles suffisent pour bien jouer :</p>
   <ol class="steps"><li><b>11 ou moins</b> : tirez toujours, vous ne pouvez pas sauter.</li><li><b>17 ou plus</b> (main dure) : restez toujours.</li>
   <li><b>12 à 16</b> : restez si le croupier montre <b>2 à 6</b>, tirez s’il montre <b>7 à As</b>. Exception : avec 12, tirez contre 2 et 3.</li>
   <li><b>Mains souples</b> : tirez jusqu’à A-6 (17 souple) ; avec A-7 (18), restez contre 2 à 8 et tirez contre 9, 10 ou As ; restez à 19 souple et plus.</li></ol>
   <p>Pourquoi ? Avec une petite carte visible, le croupier saute souvent ; inutile de prendre ce risque à sa place. Probabilité qu’il saute selon sa carte visible (calculée pour un sabot de ${BJ.rules.decks} jeux) :</p>
   <div class="bars">${[2,3,4,5,6,7,8,9,10,11].map(u=>{const p=dealerBust(u);return bar('Croupier '+upL(u),p/.5,pc(p),u<=6?'#7ee0a1':'#ff7b72')}).join('')}</div>
   <p class="note">Avec 10 ou As visible, probabilité sachant qu’il n’a pas blackjack.</p>`,
   keys:['≤ 11 : tirer. ≥ 17 : rester.','12–16 : rester contre 2–6, tirer contre 7–As (12 : tirer contre 2–3).'],quiz:[BQ.hs,BQ.hs,BQ.hs,BQ.hs],go:[['Jouer une main','#blackjack']]}]},
 {n:'Intermédiaire',d:'Doubler, séparer, abandonner : la stratégie de base',L:[
  {id:'b21',t:'Doubler',min:5,body:()=>{const R=BJ.rules,r=bjEV([6,5],6,compMinus([6,5,6]),R,{dbl:true,split:false,surr:false});
   return`<p><b>Doubler</b> : après vos deux premières cartes, vous doublez votre mise et recevez <b>une seule carte</b>. C’est intéressant quand vous avez de bonnes chances d’arriver à un bon total et que le croupier est faible.</p>
   <ul><li><b>11</b> : doublez contre 2 à 10${R.h17?' et contre As':''}.</li><li><b>10</b> : doublez contre 2 à 9.</li><li><b>9</b> : doublez contre 3 à 6.</li><li>Certaines mains souples aussi (leçon « Mains souples »).</li></ul>
   <div class="row"><div><div class="note">Croupier</div>${hand('6♣')}</div><div><div class="note">Vous : 11</div>${hand('6♥','5♠')}</div></div>
   <p>Espérance exacte pour 1 misé : tirer <b>${sg(r.ev.H*100,1)} %</b>, doubler <b>${sg(r.ev.D*100,1)} %</b>, rester ${sg(r.ev.S*100,1)} %. Doubler rapporte près de deux fois plus.</p>
   <p class="note">Ici on peut aussi doubler après une séparation${R.das?'':' (désactivé dans les règles actuelles)'}.</p>`},
   keys:['Doubler : mise × 2, une seule carte.','11 contre 2–10, 10 contre 2–9, 9 contre 3–6.'],quiz:[BQ.dbl,BQ.dbl,BQ.dbl]},
  {id:'b22',t:'Séparer une paire',min:5,body:()=>`<p>Avec deux cartes de même valeur, vous pouvez les <b>séparer</b> en deux mains, avec une deuxième mise égale. Chaque main reçoit une nouvelle carte et se joue séparément. Ici : jusqu’à 4 mains ; les As séparés ne reçoivent qu’une carte.</p>
   ${tbl(['Paire','Que faire'],[['A-A et 8-8','toujours séparer'],['10-10','jamais : 20 est déjà excellent'],['5-5','jamais : c’est un 10, doublez contre 2 à 9'],['9-9','séparer contre 2–6 et 8–9 ; rester contre 7, 10, As'],['7-7','séparer contre 2–7'],['6-6','séparer contre 2–6'],['2-2, 3-3','séparer contre 2–7'],['4-4','séparer contre 5–6 seulement']])}
   <p class="note">Ce tableau suppose qu’on peut doubler après séparation (règle actuelle : ${BJ.rules.das?'oui':'non'}).</p>`,
   keys:['Toujours séparer As et 8.','Jamais 10-10 ni 5-5.'],quiz:[BQ.pair,BQ.pair,BQ.pair]},
  {id:'b23',t:'Abandonner et l’assurance',min:5,body:()=>{const D=BJ.rules.decks,p=16*D/(52*D-3);return`<h3>Abandonner</h3>
   <p>Comme première décision, vous pouvez rendre votre main et récupérer <b>la moitié de la mise</b>. Utile seulement dans les pires situations :</p><ul><li><b>16</b> (sauf 8-8) contre 9, 10 ou As ;</li><li><b>15</b> contre 10.</li></ul>
   <p class="note">Disponible ici ${BJ.rules.surr&&!BJ.rules.enhc?'(activé)':'si vous l’activez dans les règles, avec carte cachée'}.</p>
   <h3>L’assurance</h3><p>Quand le croupier montre un As, il propose l’<b>assurance</b> : un pari de la moitié de votre mise sur le fait qu’il a blackjack, payé 2 pour 1.</p>
   <p>La carte cachée est un 10 avec une probabilité d’environ <b>${pc(p)}</b>. Pour que l’assurance soit rentable, il en faudrait plus d’un tiers (33,3 %). Son espérance est de <b>${sg((3*p-1)*100,1)} %</b> : <b>ne la prenez pas</b>, même avec un blackjack (« paiement égal », c’est la même chose).</p>`},
   keys:['Abandonner 16 contre 9–As et 15 contre 10.','Jamais d’assurance sans compter les cartes.'],quiz:[BQ.surr,BQ.surr,BQ.ins]},
  {id:'b24',t:'Les mains souples',min:5,body:()=>`<p>Une main souple ne peut pas sauter sur la carte suivante : on peut donc être plus agressif.</p>
   ${tbl(['Main','Que faire'],[['A-2, A-3','doubler contre 5–6, sinon tirer'],['A-4, A-5','doubler contre 4–6, sinon tirer'],['A-6','doubler contre 3–6, sinon tirer'],['A-7','doubler contre 3–6, rester contre 2, 7, 8, tirer contre 9, 10, As'],['A-8, A-9','rester']])}
   <p>Ne restez jamais sur 17 souple ou moins : le croupier fera souvent 17 ou plus, et vous ne risquez rien à tirer.</p>`,
   keys:['On ne reste jamais sur A-6.','A-7 : la main la plus piégeuse, dépend de la carte du croupier.'],quiz:[BQ.soft,BQ.soft,BQ.soft]},
  {id:'b25',t:'La stratégie de base complète',min:6,body:()=>`<p>La <b>stratégie de base</b> est la meilleure décision pour chaque main, calculée mathématiquement. Ce tableau est calculé pour les règles de la table de l’onglet Blackjack.</p>${chartBS()}
   <p>En la suivant parfaitement, l’avantage du casino tombe à environ <b>${fm(bjHouseEdge(BJ.rules),2)} %</b> avec ces règles : c’est l’un des jeux de casino les moins chers. Sans elle, en jouant « au feeling », on perd typiquement 2 à 5 %.</p>
   <p>Pour la mémoriser : apprenez d’abord les mains dures, puis les paires, puis les mains souples. À la table, le panneau <b>Aide à la décision</b> vous signale chaque écart.</p>`,
   keys:['La stratégie de base réduit l’avantage du casino à environ 0,5 %.','Elle ne le rend pas positif : il faut compter pour cela.'],
   quiz:[()=>exercise({id:'bjbase'}),()=>exercise({id:'bjbase'}),()=>exercise({id:'bjbase'}),()=>exercise({id:'bjbase'})],go:[['S’entraîner à la table','#blackjack'],['Fiche stratégie de base','tuto:bjbase']]}]},
 {n:'Avancé',d:'Comptage, mises et déviations',L:[
  {id:'b31',t:'Pourquoi le blackjack peut se battre',min:5,body:()=>`<p>À la roulette, chaque tour repart de zéro. Au blackjack, les cartes jouées <b>ne reviennent pas</b> dans le sabot avant le mélange : la composition change, et l’avantage avec elle.</p>
   <ul><li><b>Beaucoup de 10 et d’As restants</b> : plus de blackjacks (payés 3 pour 2 à vous, seulement la mise au croupier), le croupier saute plus souvent, les doubles réussissent mieux. Bon pour vous.</li>
   <li><b>Beaucoup de petites cartes (2 à 6)</b> : le croupier se refait facilement. Bon pour lui.</li></ul>
   <p>En gros, chaque point de <b>true count</b> Hi-Lo ajoute environ <b>0,5 %</b> à votre avantage. Parti d’environ −0,5 %, vous devenez favori vers un true count de +1 à +2.</p>`,
   keys:['Les cartes sorties changent les probabilités.','10 et As restants favorisent le joueur.'],
   quiz:[S_('Il reste beaucoup de 10 et d’As dans le sabot. Qui est avantagé ?',['Le joueur','Le croupier','Personne'],'Le joueur','Plus de blackjacks payés 3 pour 2 et plus de croupiers qui sautent.'),S_('Pourquoi le comptage ne marche-t-il pas à la roulette ?',['Le casino l’interdit','Chaque tour est indépendant du précédent','Il faut trop de calcul'],'Chaque tour est indépendant du précédent','La roulette n’a pas de mémoire : il n’y a rien à compter.')]},
  {id:'b32',t:'Compter avec Hi-Lo',min:6,body:()=>{const seq=['5♠','K♥','2♦','9♣','A♠','6♥','3♣'].map(cd);let rc=0;
   return`<p>Chaque carte vue reçoit une valeur :</p>${tbl(['Cartes','Valeur Hi-Lo'],[['2, 3, 4, 5, 6','+1'],['7, 8, 9','0'],['10, figures, As','−1']])}
   <p>Partez de 0 après le mélange et additionnez toutes les cartes vues (les vôtres, celles du croupier et des autres joueurs) : c’est le <b>running count</b>. Un sabot complet totalise 0.</p>
   <div class="cards">${seq.map(cardHTML).join('')}</div><p>${seq.map(c=>{rc+=HILO[c.v];return`${c.r} → ${sg(rc,0)}`}).join(' · ')}</p>
   <p>Astuce : comptez les cartes par paires qui s’annulent (un 5 et un Roi = 0). Entraînez-vous à compter un jeu de 52 cartes en moins de 30 secondes. Dans l’onglet Blackjack, cochez « Afficher » pour vérifier votre compte.</p>`},
   keys:['+1 pour 2–6, 0 pour 7–9, −1 pour 10–As.','Running count = somme depuis le mélange.'],quiz:[()=>exercise({id:'bjhilo'}),()=>exercise({id:'bjhilo'})],go:[['Fiche Hi-Lo','tuto:bjhilo']]},
  {id:'b33',t:'Le true count et la mise',min:6,body:()=>`<p>Un running count de +6 n’a pas le même poids avec 5 jeux restants qu’avec 1. On le divise par le nombre de jeux restants (estimé à l’œil sur le bac de défausse) : c’est le <b>true count</b>.</p>
   <p>Exemple : running count +6, 3 jeux restants → true count <b>+2</b>.</p>
   ${tbl(['True count','Avantage approx.','Mise (écart de l’application)'],[['+1 ou moins','≤ 0 %','1 unité'],['+2','≈ +0,5 %','2 unités'],['+3','≈ +1 %','4 unités'],['+4','≈ +1,5 %','6 unités'],['+5 et plus','≥ +2 %','8 unités']])}
   <p>Le <b>critère de Kelly</b> donne la mise idéale : bankroll × avantage ÷ variance (≈ 1,33). Avec 10 000 et +1 %, environ 75. Beaucoup de joueurs misent la moitié par prudence. Et l’assurance devient rentable à partir de true count +3.</p>`,
   keys:['True count = running count ÷ jeux restants.','On augmente la mise seulement quand le true count est positif.'],quiz:[BQ.tc,BQ.tc,BQ.ramp],go:[['Fiche Kelly','tuto:kelly'],['Équation du true count','#eq11']]},
  {id:'b34',t:'Les déviations : Illustrious 18',min:5,body:()=>`<p>À certains true counts, la meilleure décision change. Les plus rentables :</p>
   ${tbl(['Main','Croupier','Décision','À partir de'],[['Assurance','As','prendre','TC +3'],['16','10','rester (si pas d’abandon)','TC 0'],['15','10','rester','TC +4'],['10-10','5 / 6','séparer','TC +5 / +4'],['10','10 / As','doubler','TC +4'],['12','3 / 2','rester','TC +2 / +3'],['11','As','doubler','TC +1'],['9','2 / 7','doubler','TC +1 / +3'],['16','9','rester','TC +5'],['13','2','tirer','TC −1 ou moins'],['12','4','tirer','TC sous 0']])}
   <p>Avec l’abandon, quatre déviations s’ajoutent (« Fab 4 ») : abandonner 14 contre 10 à +3, 15 contre 10 dès 0, 15 contre 9 à +2, 15 contre As à +1.</p>`,
   keys:['Les déviations ajoutent environ 0,1 à 0,2 % à l’avantage.','Assurance et 16 contre 10 sont les plus importantes.'],quiz:[()=>exercise({id:'bji18'}),()=>exercise({id:'bji18'}),()=>exercise({id:'bji18'})],go:[['Fiche Illustrious 18','tuto:bji18']]},
  {id:'b35',t:'Compter en conditions réelles',min:5,body:()=>`<p>L’avantage d’un compteur est faible (0,5 à 1,5 %) et la variance énorme : l’écart-type d’une main vaut environ <b>1,15 mise</b>.</p>
   <p>Exemple : 100 mains à 10 avec +1 % d’avantage. Gain moyen : <b>+10</b>. Écart-type : 10 × 1,15 × √100 = <b>115</b>. Le hasard pèse dix fois plus que l’avantage : il faut des dizaines de milliers de mains et une bankroll de plusieurs centaines d’unités.</p>
   <ul><li>Compter de tête n’est généralement pas illégal, mais le casino peut refuser un joueur, limiter ses mises ou mélanger plus tôt.</li><li>Tout appareil électronique d’aide est interdit.</li>
   <li>Les mélangeurs continus, les tables à 6 pour 5 et une faible pénétration du sabot rendent le comptage inutile.</li></ul>
   <p>Pour vous rendre compte : comparez « Stratégie de base » et « Hi-Lo » dans le Labo, et regardez la probabilité de ruine.</p>`,
   keys:['Avantage faible, variance énorme : il faut beaucoup de mains et de capital.','Le casino peut refuser un compteur.'],
   quiz:[S_('Avantage +1 %, 100 mains à 10. Gain moyen ?',['+1','+10','+100'],'+10','100 × 10 × 1 % = +10.'),S_('Même situation. Écart-type du résultat ?',['≈ 11','≈ 115','≈ 1 150'],'≈ 115','10 × 1,15 × √100 ≈ 115 : le hasard domine largement.')],go:[['Comparer dans le Labo','#labo']]}]}]};
const GLOSS={r:[['Cylindre','la roue où tourne la bille'],['Tapis','la grille où l’on pose les jetons'],['Plein, cheval, transversale, carré, sixain','mises sur 1, 2, 3, 4 ou 6 numéros'],['Douzaine, colonne','mises sur 12 numéros, payées 2 pour 1'],['Chances simples','rouge/noir, pair/impair, manque (1–18)/passe (19–36)'],['La partage','quand le zéro sort, la moitié des mises sur chances simples est rendue'],['Annonces','mises sur un secteur du cylindre (voisins du zéro, tiers, orphelins, jeu zéro)'],['Avantage de la maison','part moyenne gardée par le casino : 2,70 %']],
 b:[['Sabot','boîte contenant les jeux de cartes mélangés'],['Carte cachée','deuxième carte du croupier, face cachée'],['Main dure / souple','sans as compté 11 / avec un as compté 11'],['Sauter','dépasser 21, la main est perdue'],['Blackjack','As + 10 en deux cartes, payé 3 pour 2'],['Égalité (push)','même total que le croupier : mise rendue'],['S17 / H17','le croupier reste / tire sur 17 souple'],['Doubler, séparer, abandonner','options après les deux premières cartes'],['Running / true count','compte des cartes vues / ramené à un jeu restant'],['Pénétration','part du sabot distribuée avant le mélange']]};

/* état et rendu */
const LN={g:'r',lv:0,cur:null,done:{},Q:null};
const lvOf=(g,lv)=>LEARN[g][lv];
function lessonsOf(g,lv){const L=lvOf(g,lv).L;return[...L,{id:g+(lv+1)+'z',t:'Bilan du niveau',min:5,bilan:true,body:()=>`<p>Huit questions tirées au hasard dans les leçons du niveau ${lvOf(g,lv).n.toLowerCase()}. Réussissez-en au moins 6 pour valider le niveau.</p>`,keys:null,quiz:null}]}
const isDone=id=>(LN.done[id]||0)>=(id.endsWith('z')?.75:.66);
function lnLevels(){$('#lnLv').innerHTML=LEARN[LN.g].map((l,i)=>{const ls=lessonsOf(LN.g,i),d=ls.filter(x=>isDone(x.id)).length;return`<button data-lv="${i}" class="${i===LN.lv?'on':''}">${l.n} <small>${d}/${ls.length}</small></button>`}).join('');
  $$('#lnGame button').forEach(b=>b.classList.toggle('on',b.dataset.g===LN.g))}
function lnList(){const ls=lessonsOf(LN.g,LN.lv);if(!ls.find(x=>x.id===LN.cur))LN.cur=(ls.find(x=>!isDone(x.id))||ls[0]).id;
  const tot=LEARN[LN.g].reduce((a,_,i)=>a+lessonsOf(LN.g,i).length,0),dn=LEARN[LN.g].reduce((a,_,i)=>a+lessonsOf(LN.g,i).filter(x=>isDone(x.id)).length,0);
  $('#lnProg').innerHTML=`<div class="row between"><span class="note">Progression ${{r:'roulette',b:'blackjack',p:'poker'}[LN.g]}</span><b>${dn} / ${tot}</b></div><div class="tr"><div class="fl" style="width:${dn/tot*100}%"></div></div>`;
  $('#lnList').innerHTML=ls.map((x,i)=>`<button class="sitem${x.id===LN.cur?' on':''}" data-id="${x.id}">${x.bilan?'★':i+1}. ${esc(x.t)}<small>${x.min} min${isDone(x.id)?' · ✓ validée':LN.done[x.id]!=null?' · à revoir':''}</small><span class="lnck">${isDone(x.id)?'✓':''}</span></button>`).join('');
  $('#lnGloss').innerHTML=`<summary>Lexique ${{r:'de la roulette',b:'du blackjack',p:'du poker'}[LN.g]}</summary><dl>${GLOSS[LN.g].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`}
function lnRender(){lnLevels();lnList();const ls=lessonsOf(LN.g,LN.lv),i=ls.findIndex(x=>x.id===LN.cur),x=ls[i],lv=lvOf(LN.g,LN.lv);let body;
  try{body=x.body()}catch(e){body=`<p class="neg">Erreur d’affichage : ${esc(e.message)}</p>`}
  const go=(x.go||[]).map(([l,h])=>`<button class="sm" data-go="${h}">${l}</button>`).join('');
  $('#lnBody').innerHTML=`<div class="row between"><span class="tag">${{r:'Roulette',b:'Blackjack',p:'Poker'}[LN.g]} · ${lv.n}</span><span class="note">Leçon ${i+1} sur ${ls.length} · ${x.min} min</span></div>
   <h2 style="margin-top:8px">${esc(x.t)}</h2><div class="lsn">${body}</div>${x.keys?keyBox(x.keys):''}<div class="panel ex lsn" id="lnQuiz"></div>
   ${go?`<div class="row">${go}</div>`:''}<div class="row between" style="margin-top:14px"><button data-nav="-1"${i===0&&LN.lv===0?' disabled':''}>← Précédente</button><button class="pri" data-nav="1"${i===ls.length-1&&LN.lv===2?' disabled':''}>Suivante →</button></div>`;
  lnQuizNew(x)}
function lnQuizNew(x){const ls=lessonsOf(LN.g,LN.lv);let qs=x.bilan?mix(ls.filter(y=>!y.bilan).flatMap(y=>y.quiz)).slice(0,8):x.quiz;
  const norm=q=>{try{q=typeof q==='function'?q():q;return q.kind?q:{q:q.q,kind:'choice',choices:q.c.map((l,i)=>({v:String(i),l})),ans:String(q.c.indexOf(q.a)),exp:q.e}}catch(e){return null}};
  LN.Q={x,list:qs.map(norm).filter(Boolean),i:0,ok:0,done:false};lnQuiz()}
function lnQuiz(){const Q=LN.Q,b=$('#lnQuiz');if(!Q||!b)return;const n=Q.list.length;
  if(Q.i>=n){const r=Q.ok/n,id=Q.x.id,prev=LN.done[id];LN.done[id]=Math.max(prev||0,r);store.set('learn',LN.done);const ok=isDone(id);
    b.innerHTML=`<h3 style="margin:0 0 6px">Résultat : ${Q.ok} / ${n}</h3><p>${ok?`<span class="pos"><b>${Q.x.bilan?'Niveau validé.':'Leçon validée.'}</b></span> ${Q.x.bilan?'Vous pouvez passer au niveau suivant.':'Passez à la leçon suivante.'}`:`<span class="neg"><b>Pas encore.</b></span> Relisez la leçon et réessayez : les questions changent à chaque fois.`}</p><button id="lnRe" class="sm">Refaire le quiz</button>`;
    $('#lnRe').onclick=()=>lnQuizNew(Q.x);lnLevels();lnList();return}
  const x=Q.list[Q.i];
  b.innerHTML=`<div class="row between"><h3 style="margin:0">${Q.x.bilan?'Bilan':'Quiz'} · question ${Q.i+1} sur ${n}</h3><span class="note">${Q.ok} bonne${Q.ok>1?'s':''} réponse${Q.ok>1?'s':''}</span></div>${x.q.startsWith('<')?x.q:`<p>${x.q}</p>`}
   ${x.kind==='num'?`<div class="row"><input id="lnIn" inputmode="decimal" style="max-width:180px" placeholder="Votre réponse" aria-label="Votre réponse"><button id="lnChk" class="pri">Vérifier</button></div>`:`<div class="row">${x.choices.map(c=>`<button class="lnC" data-v="${esc(c.v)}">${esc(c.l)}</button>`).join('')}</div>`}
   <div class="fb" id="lnFb" aria-live="polite"></div><button id="lnNext" class="sm" hidden>${Q.i<n-1?'Question suivante':'Voir le résultat'}</button>`;
  const check=v=>{if(Q.done)return;const ok=x.kind==='num'?Math.abs(v-x.ans)<=(x.tol||0)+1e-9:v===x.ans;Q.done=true;if(ok)Q.ok++;
    if(x.kind!=='num')b.querySelectorAll('.lnC').forEach(c=>{c.disabled=true;if(c.dataset.v===x.ans)c.classList.add('pri')});
    $('#lnFb').innerHTML=`<span class="${ok?'pos':'neg'}"><b>${ok?'Exact.':'Pas tout à fait.'}</b></span> ${x.exp}`;$('#lnNext').hidden=false;$('#lnNext').focus()};
  if(x.kind==='num'){const go=()=>{const v=parseFloat(String($('#lnIn').value).replace(/\s/g,'').replace(',','.').replace('−','-'));if(Number.isFinite(v))check(v);else $('#lnFb').textContent='Entrez un nombre.'};
    $('#lnChk').onclick=go;$('#lnIn').onkeydown=e=>{if(e.key==='Enter')go()}}
  else b.querySelectorAll('.lnC').forEach(c=>c.onclick=()=>check(c.dataset.v));
  $('#lnNext').onclick=()=>{Q.i++;Q.done=false;lnQuiz()}}
function initLearn(){LN.done=store.get('learn',{});
  $('#lnGame').onclick=e=>{const b=e.target.closest('button');if(!b)return;LN.g=b.dataset.g;LN.lv=0;LN.cur=null;lnRender()};
  $('#lnLv').onclick=e=>{const b=e.target.closest('button');if(!b)return;LN.lv=+b.dataset.lv;LN.cur=null;lnRender()};
  $('#lnList').onclick=e=>{const b=e.target.closest('.sitem');if(!b)return;LN.cur=b.dataset.id;lnRender();if(innerWidth<860)$('#lnBody').scrollIntoView({behavior:RM?'auto':'smooth'})};
  $('#lnBody').addEventListener('click',e=>{const g=e.target.closest('[data-go]'),n=e.target.closest('[data-nav]');
    if(g){const h=g.dataset.go;if(kNav(h)){}else if(h.startsWith('tuto:')){S0.cur=h.slice(5);S0.f='all';$$('#sFilt button').forEach(x=>x.classList.toggle('on',x.dataset.f==='all'));renderTutoList();location.hash='#strategies'}else location.hash=h}
    if(n){const d=+n.dataset.nav,ls=lessonsOf(LN.g,LN.lv),i=ls.findIndex(x=>x.id===LN.cur)+d;
      if(i<0){LN.lv--;const p=lessonsOf(LN.g,LN.lv);LN.cur=p[p.length-1].id}else if(i>=ls.length){LN.lv++;LN.cur=lessonsOf(LN.g,LN.lv)[0].id}else LN.cur=ls[i].id;
      lnRender();$('#lnBody').scrollIntoView({behavior:RM?'auto':'smooth'})}})}
