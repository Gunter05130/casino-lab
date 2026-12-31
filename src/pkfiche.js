/* ===================================================================
   POKER : LA FICHE DES MAINS
   Tout est calculé à partir des tableaux qui font jouer les robots (PK_RFI, PK_VS, PK_VS3, PSTRAT) :
   la fiche, les leçons, le coach et les adversaires disent donc la même chose.
   =================================================================== */
const FQP=['UTG','HJ','CO','BTN','SB'];
const FQN={UTG:'UTG',UTG1:'UTG+1',MP:'Milieu',LJ:'Lojack',HJ:'HJ',CO:'CO',BTN:'Bouton',SB:'Petite blinde',BB:'Grosse blinde'};
const FQB={UTG:5,HJ:4,CO:3,BTN:2,SB:1};
const FQAT={UTG:'en UTG',UTG1:'en UTG+1',MP:'au milieu',LJ:'au lojack',HJ:'au HJ',CO:'au CO',BTN:'au bouton',SB:'en petite blinde',BB:'en grosse blinde'};
const FQM={
 pktag:{n:'TAG',l:'TAG : serré-agressif, conseillé',d:'Peu de mains, mais toujours jouées en relançant. C’est la base : toutes les autres méthodes gagnantes partent de ce tableau.'},
 pkabc:{n:'ABC',l:'ABC : solide, sans bluff',d:'Les mêmes ouvertures que le TAG. Seule différence : on ne sur-relance jamais en bluff.'},
 pklag:{n:'LAG',l:'LAG : large-agressif',d:'Le tableau du TAG, avancé d’une place : en UTG on joue les mains du HJ, au HJ celles du CO. Plus rentable entre de bonnes mains, plus difficile après le flop.'},
 pkgto:{n:'GTO',l:'GTO : équilibré',d:'Les mêmes ouvertures que le TAG. Les sur-relances en bluff ne se font qu’une partie du temps, pour rester imprévisible.'},
 pkexploit:{n:'Exploitant',l:'Exploitant : s’adapte à chacun',d:'On part du tableau du TAG, puis on s’en écarte selon l’adversaire : plus large contre celui qui relance trop, plus serré contre celui qui ne relance jamais.'},
 pksss:{n:'Tapis court',l:'Tapis court : 20 BB ou moins',d:'Le tableau du TAG tant qu’il vous reste plus de 13 BB. En dessous, deux choix seulement : tout miser ou jeter.'},
 pkrock:{n:'Roc',l:'Roc : très serré',d:'Les mêmes très belles mains partout, sans tenir compte de la place. Peu de risques, peu de gains.'},
 pkfish:{n:'Payeur',l:'Payeur (calling station)',lose:1,d:'Il paie plus d’une main sur deux et ne relance presque jamais. À reconnaître, pas à imiter : misez cher vos bonnes mains, ne bluffez pas.'},
 pklimp:{n:'Limpeur',l:'Limpeur prudent',lose:1,d:'Il entre en payant la blinde, puis abandonne si le coup devient cher. Relancez-le avec vos bonnes mains.'},
 pkmaniac:{n:'Maniaque',l:'Maniaque (relance tout)',lose:1,d:'Il relance une main sur deux. Attendez une bonne main et laissez-le miser à votre place.'}};
const fqCh=m=>PSTRAT[m].pre==='chart';
const fqPc=x=>fm(x*100,1)+' %';
const fqTop=x=>{pkRankInit();const w=new Float32Array(169);for(let i=0;i<169;i++)if(pkTopPctOf(i)<=x+1e-9)w[i]=1;return w};
const FQ0=new Float32Array(169);
/* tableau d’ouverture d’une méthode à une place ; nine : table de neuf */
const fqOpen=(m,p,nine)=>{if(!fqCh(m))return fqTop(PSTRAT[m].pfr);if(nine&&PK_RFI9[p])return pkChart(PK_RFI9[p]);if(p==='LJ')p='UTG';return pkChart((PSTRAT[m].wide?PK_RFI_LAG:PK_RFI)[p]||'')};
const FQ9=['UTG','UTG1','MP','LJ','HJ','CO','BTN','SB'];
const fqPrev=(p,nine)=>{if(p==='SB')return'BTN';const L=nine?FQ9:FQP,k=L.indexOf(p);return k>0?L[k-1]:null};

/* couches de décision : [clé, titre, tableau] ; la première qui contient la main l’emporte */
function fqLay(m,sit,p,o={}){const S=PSTRAT[m],ch=fqCh(m);
  if(sit==='o'){
    if(m==='pksss'&&o.stk&&o.stk<=13)return[['v','Tout miser',fqTop(pkPushPct(o.stk,FQB[p],p))]];
    if(p==='BB')return[];
    if(!ch){const r=fqTop(S.pfr),v=S.limp?fqTop(S.vpip):FQ0;return[['r','Relancer',r],...(S.limp?[['l','Payer la blinde',v]]:[])]}
    const w=fqOpen(m,p,o.nine),q=fqPrev(p,o.nine),pr=q?fqOpen(m,q,o.nine):null;
    return pr&&p!=='SB'?[['r','Déjà jouée à la place d’avant',w.map((x,i)=>x&&pr[i]?1:0)],['n','Nouvelle ici',w.map((x,i)=>x&&!pr[i]?1:0)]]:[['r','Relancer',w]]}
  if(sit==='v'){if(!ch)return[['v','Sur-relancer',fqTop(S.three)],['c','Payer',fqTop(S.call)]];
    const V=PK_VS[o.op][p];return[['v','Sur-relancer pour gagner plus',pkChart(V[0])],...(S.b3?[['b',S.gto?'Sur-relancer en bluff, 7 fois sur 10':'Sur-relancer en bluff',pkChart(V[1])]]:[]),...(S.wide?[['b2','Sur-relancer en plus (style LAG)',fqTop(.1)]]:[]),['c','Payer',pkChart(V[2]||'')]]}
  if(sit==='3'){if(!ch)return[['v','Relancer encore',fqTop(S.three/3.5)],['c','Payer',fqTop(S.call/2.2)]];
    return[['v','Relancer encore pour gagner plus',pkChart(PK_VS3[0])],...(S.b3?[['b',S.gto?'Relancer encore en bluff, 1 fois sur 2':'Relancer encore en bluff',pkChart(PK_VS3[1])]]:[]),['c','Payer',pkChart(PK_VS3[2])]]}
  if(!ch){return[['r','Relancer',fqTop(S.pfr)],...(S.limp&&p!=='BB'?[['l','Payer la blinde',fqTop(S.vpip)]]:[])]}
  const iso=(S.wide?1.3:1)*pkRangePct(pkChart(PK_RFI[p==='BB'||p==='SB'?'CO':p]))*.6,ov=new Float32Array(169);
  PKCL.forEach((k,i)=>{if(k.t==='p'||(k.t==='s'&&k.hi-k.lo===1&&k.lo>=3))ov[i]=1});
  return[['v','Relancer pour isoler',fqTop(iso)],...(['CO','BTN','SB'].includes(p)?[['l','Payer la blinde, pour voir le flop',ov]]:[])]}
/* réduit les couches à des ensembles disjoints */
const fqCut=L=>{const seen=new Uint8Array(169);return L.map(([k,t,w])=>[k,t,Float32Array.from(w,(x,i)=>{if(!x||seen[i])return 0;seen[i]=1;return 1})])};
const FQC={r:['#2c7a50','#fff'],n:['#efc244','#201800'],v:['#a8241d','#fff'],b:['#f0a04b','#201800'],b2:['#f3c79a','#201800'],c:['#2c7a50','#fff'],l:['#2f6796','#fff']};
const fqCol=L=>i=>{for(const[k,,w]of L)if(w[i])return{bg:FQC[k][0],fg:FQC[k][1]};return{}};
const fqGrid=(L,o)=>pkGrid(fqCol(L),o);
const fqLeg=L=>`<div class="fql">${L.filter(([,,w])=>w.some(x=>x)).map(([k,t,w])=>`<span><i style="background:${FQC[k][0]}"></i>${t} <b>${fqPc(pkRangePct(w))}</b></span>`).join('')}<span><i class="x"></i>Jeter</span></div>`;

/* ---------- dire un tableau en mots ---------- */
const fqR=r=>PKR[r]==='T'?'10':PKR[r];
/* suites de cartes d’accompagnement présentes pour une carte haute : « KTs et mieux » */
function fqRun(w,hi,t){const on=[];for(let lo=hi-1;lo>=0;lo--)on.push([lo,w[pkLabIdx(PKR[hi]+PKR[lo]+t)]>0]);if(!on.some(x=>x[1]))return'';if(on.every(x=>x[1]))return on.length>1?'toutes':PKR[hi]+PKR[on[0][0]]+t;
  const R=[];for(let k=0;k<on.length;k++)if(on[k][1]){let j=k;while(j+1<on.length&&on[j+1][1])j++;const a=PKR[hi]+PKR[on[k][0]]+t,b=PKR[hi]+PKR[on[j][0]]+t;R.push(k===j?a:k===0?b+' et mieux':b+' à '+a);k=j}return R.join(', ')}
function fqPairs(w){const on=[];for(let r=12;r>=0;r--)on.push(w[(12-r)*14]>0);if(!on.some(x=>x))return'';if(on.every(x=>x))return'toutes, de 22 à AA';const R=[];for(let k=0;k<13;k++)if(on[k]){let j=k;while(j<12&&on[j+1])j++;const a=PKR[12-k]+PKR[12-k],b=PKR[12-j]+PKR[12-j];R.push(k===j?a:k===0?b+' et mieux':b+' à '+a);k=j}return R.join(', ')}
const fqSmall=(w,t,top)=>{const o=[];for(let h=top;h>0;h--){const r=fqRun(w,h,t);if(r)o.push(r==='toutes'?PKR[h]+'2'+t+' et mieux':r)}return o.join(', ')};
const FQH=[[12,'As'],[11,'Roi'],[10,'Dame'],[9,'Valet'],[8,'10']];
function fqFam(w){const z='<span class="mut">aucune</span>',cell=x=>x||z;
  return`<div class="fqf"><div class="p"><b>Paires</b><span>${cell(fqPairs(w))}</span></div><div class="h"><b>Plus haute carte</b><b>Assorties (s)</b><b>Dépareillées (o)</b></div>${FQH.map(([h,n])=>`<div><b>${n}</b><span>${cell(fqRun(w,h,'s'))}</span><span>${cell(fqRun(w,h,'o'))}</span></div>`).join('')}<div><b>9 et moins</b><span>${cell(fqSmall(w,'s',7))}</span><span>${cell(fqSmall(w,'o',7))}</span></div></div>`}
/* liste courte d’un paquet de mains */
function fqList(w){const o=[];const p=fqPairs(w);if(p)o.push(p.startsWith('toutes')?'toutes les paires':'paires : '+p);for(const t of['s','o'])for(let h=12;h>0;h--){const r=fqRun(w,h,t);if(r)o.push(r==='toutes'?(h===12?`tous les as ${t==='s'?'assortis':'dépareillés'}`:PKR[h]+'2'+t+' et mieux'):r)}return o.join(', ')}

/* ---------- les aide-mémoire ---------- */
const FQK={UTG:['10','98','Q','AJ'],HJ:['9','76','J','AT'],CO:['8','54','10','A8']};
const FQX={UTG:'Aucune exception.',HJ:'Aucune exception.',CO:'En plus : K7s, K6s, et trois mains assorties avec un trou : 97s, 86s, 75s.'};
const fqCode=p=>`<div class="fqk"><div><small>Assorties, les deux cartes à partir du</small><b>${FQK[p][0]}</b></div><div><small>Suites assorties jusqu’à</small><b>${FQK[p][1]}</b></div><div><small>Dépareillées, les deux cartes à partir de</small><b>${FQK[p][2]}</b></div><div><small>As dépareillé jusqu’à</small><b>${FQK[p][3]}</b></div></div>`;
const FQMEM={
 UTG:'Deux belles cartes assorties (10 ou plus), deux dames ou plus dépareillées, et AJ.',
 HJ:'Tout descend d’une carte : le 10 devient 9, la dame devient valet, AJ devient AT.',
 CO:'Encore une carte de moins : 8 pour les assorties, 10 pour les dépareillées. Deux cartes de 10 ou plus se jouent toujours.',
 BTN:'Tous les as, tous les rois assortis. Dépareillées : deux cartes de 8 ou plus, sauf Q8 et J8, avec 87 en prime. Assorties : Q4, J6, T6, puis 96, 85, 74.',
 SB:'Comme au bouton, un cran plus haut. Dépareillées : deux cartes de 9 ou plus. Assorties : Q5, J7, T7.',
 BB:'Personne n’a relancé : vous voyez le flop gratuitement. On ne jette jamais une main gratuite.'};
/* pourquoi cette main est dedans ou dehors */
function fqWhy(i,p,m='pktag'){const k=PKCL[i],w=fqOpen(m,p),on=w[i]>0,at=FQAT[p];
  if(k.t==='p')return'Toutes les paires s’ouvrent, à toutes les places.';
  if(k.t==='s'&&k.hi===12)return'Tous les as assortis s’ouvrent, à toutes les places.';
  const r=fqRun(w,k.hi,k.t),nm=(k.hi===12?'l’as dépareillé':k.t==='s'?`${PKR[k.hi]} et une carte assortie`:`${PKR[k.hi]} et une carte dépareillée`);
  let s=r?`${at[0].toUpperCase()+at.slice(1)}, avec ${nm}, on joue ${r==='toutes'?'tout':r}.`:`${at[0].toUpperCase()+at.slice(1)}, on ne joue aucune main de ce type (${nm}).`;
  if(m==='pktag'&&FQK[p]){const c=FQK[p];s+=k.t==='o'?` Repère : deux cartes à partir de ${c[2]}, et l’as jusqu’à ${c[3]}.`:k.hi-k.lo===1?` Repère : suites assorties jusqu’à ${c[1]}.`:` Repère : assorties à partir du ${c[0]}.${p==='CO'&&on&&k.lo<6?' Celle-ci fait partie des exceptions du CO.':''}`}
  return s}

/* ================= QUIZ ================= */
const fqCards=i=>{const c=pick(PKCOMBOS[i]);return`<div class="cards pkmini">${pkCardsH(c[0]>>2>=c[1]>>2?c:[c[1],c[0]])}</div>`};
/* mains à la frontière : une voisine (même type) n’a pas la même réponse */
const fqEdge=w=>{const o=[[],[]];PKCL.forEach((k,i)=>{const r=Math.floor(i/13),c=i%13;for(const[a,b]of[[r,c+1],[r,c-1],[r+1,c],[r-1,c]]){if(a<0||b<0||a>12||b>12)continue;const j=a*13+b;if(PKCL[j].t===k.t&&(w[j]>0)!==(w[i]>0)){o[w[i]>0?1:0].push(i);break}}});return o};
const FQS={get(){return store.get('pkfiche',{})},set(f){const s=FQS.get();f(s);store.set('pkfiche',s)}};
/* une main ratée revient plus souvent, jusqu’à deux bonnes réponses */
const fqMiss=(key,q)=>{q.on=ok=>FQS.set(s=>{s.miss=s.miss||{};const n=s.miss[key]||0;if(ok){if(n<=1)delete s.miss[key];else s.miss[key]=n-1}else s.miss[key]=2});return q};
/* 1. relancer ou jeter */
function fqqOpen(o={}){return()=>{const m=o.m||'pktag';let p=pick(o.pos||FQP),i=null;
  if(m==='pktag'&&!o.pos&&Math.random()<.4){const ms=Object.keys(FQS.get().miss||{}).filter(x=>x.startsWith('o:'));if(ms.length){const[,a,l]=pick(ms).split(':');p=a;i=pkLabIdx(l)}}
  const w=fqOpen(m,p);if(i==null){const E=fqEdge(w),r=Math.random();i=pick(E[r<.5?1:0])}const on=w[i]>0,k=PKCL[i];
  const q=qNorm(Qc(`<p>${m==='pktag'?'':`Méthode <b>${FQM[m].n}</b>. `}Personne n’a relancé. Vous êtes <b>${FQAT[p]}</b>.</p>${fqCards(i)}`,on?'Je relance':'Je jette',[on?'Je jette':'Je relance'],`<b>${k.lab} : ${on?'on relance':'on jette'}.</b> ${fqWhy(i,p,m)}`,o.part));return m==='pktag'?fqMiss(`o:${p}:${k.lab}`,q):q}}
/* 2. à partir de quelle place ? */
const FQF=['Dès UTG','À partir du HJ','À partir du CO','Seulement au bouton','Jamais'];
function fqqFirst(part){return()=>{const T=['UTG','HJ','CO','BTN'].map(p=>fqOpen('pktag',p)),f=i=>{const k=T.findIndex(w=>w[i]>0);return k<0?4:k},t=rint(0,4);pkRankInit();const pool=PKCL.map((_,i)=>i).filter(i=>f(i)===t&&(t<4||pkTopPctOf(i)<.72)&&(t>0||PKCL[i].t!=='p'));const i=pick(pool),k=PKCL[i];
  return Qc(`<p>Personne n’a relancé. À partir de quelle place ouvre-t-on <b>${k.lab}</b> ?</p>${fqCards(i)}`,FQF[t],FQF.filter((_,j)=>j!==t),t===4?`${k.lab} n’est dans aucun des quatre tableaux. ${fqWhy(i,'BTN')}`:`${fqWhy(i,FQP[t])}${t?' '+(T[t-1][i]?'':`Une place plus tôt, elle n’y est pas encore.`):''}`,part)}}
/* 3. l’intrus */
function fqqOdd(part){return()=>{const p=pick(FQP),w=fqOpen('pktag',p),E=fqEdge(w),inv=Math.random()<.5,a=pick(E[inv?1:0]),b=mix(E[inv?0:1]).slice(0,3);
  return Qc(`<p>Vous êtes <b>${FQAT[p]}</b>, personne n’a relancé. ${inv?'Quelle est la <b>seule</b> main à ouvrir ?':'Trois de ces mains s’ouvrent. Laquelle faut-il <b>jeter</b> ?'}</p>`,PKCL[a].lab,b.map(i=>PKCL[i].lab),`<b>${PKCL[a].lab}.</b> ${fqWhy(a,p)}`,part)}}
/* 4. réciter les repères */
function fqqCode(part){return()=>{const p=pick(['UTG','HJ','CO']),c=FQK[p],x=rint(0,4),P3=['UTG','HJ','CO'],at=FQAT[p];
  if(x===0)return Qc(`Vous êtes ${at}. Vos deux cartes sont assorties, sans as et sans se suivre. À partir de quelle carte joue-t-on ?`,'Les deux à '+c[0]+' ou plus',P3.filter(q=>q!==p).map(q=>'Les deux à '+FQK[q][0]+' ou plus'),`L’escalier des assorties : 10 en UTG, 9 au HJ, 8 au CO. ${p==='CO'?FQX.CO:''}`,part);
  if(x===1)return Qc(`Vous êtes ${at}. Quelle est la plus petite suite assortie que l’on ouvre ?`,c[1]+'s',P3.filter(q=>q!==p).map(q=>FQK[q][1]+'s'),'Le compte à rebours : 98 en UTG, 76 au HJ, 54 au CO.',part);
  if(x===2)return Qc(`Vous êtes ${at} avec un as dépareillé. Jusqu’où descend-on ?`,'Jusqu’à '+c[3]+'o',[...P3.filter(q=>q!==p).map(q=>'Jusqu’à '+FQK[q][3]+'o'),'Tous les as'],'L’as dépareillé : AJ en UTG, AT au HJ, A8 au CO, tous au bouton et en petite blinde.',part);
  if(x===3)return Qc(`Vous êtes ${at}. Deux cartes dépareillées, sans as. À partir de quelle carte joue-t-on ?`,'Les deux à '+c[2]+' ou plus',P3.filter(q=>q!==p).map(q=>'Les deux à '+FQK[q][2]+' ou plus'),'L’escalier des dépareillées : dame en UTG, valet au HJ, 10 au CO.',part);
  const z=pick(FQP),v={UTG:'15 %',HJ:'20 %',CO:'28 %',BTN:'46 %',SB:'40 %'};return Qc(`Quelle part des mains ouvre-t-on ${FQAT[z]} ?`,'environ '+v[z],mix(FQP.filter(q=>q!==z)).slice(0,3).map(q=>'environ '+v[q]),'À retenir dans l’ordre : 15, 20, 28, 46, puis 40 en petite blinde.',part)}}
/* 5. face à une relance */
const FQR=['Je sur-relance','Je paie','Je jette'];
function fqVsQ(op,me,i,intro,part,m='pktag'){const L=fqCut(fqLay(m,'v',me,{op})),f=L.find(([,,w])=>w[i]),k=PKCL[i],a=!f?2:f[0]==='c'?1:0,V=L.map(([,t,w])=>w.some(x=>x)?`<b>${t}</b> : ${fqList(w)}.`:'').filter(Boolean).join(' ');
  return Qc(`${intro}${fqCards(i)}`,FQR[a],FQR.filter((_,j)=>j!==a),`<b>${k.lab} : ${a===2?'on jette':a===1?'on paie':f[0]==='v'?'on sur-relance pour gagner plus':'on sur-relance en bluff'}.</b> ${V}`,part)}
const FQE={E:['UTG','HJ'],L:['CO','BTN']};
function fqPickVs(op,me){const L=fqCut(fqLay('pktag','v',me,{op})),t=rint(0,3),Z=['v','b','c'].map(k=>L.find(x=>x[0]===k));if(t<3&&Z[t]&&Z[t][2].some(x=>x))return pick(PKCL.map((_,i)=>i).filter(i=>Z[t][2][i]));const all=new Float32Array(169);L.forEach(([,,w])=>w.forEach((x,i)=>{if(x)all[i]=1}));return pick(fqEdge(all)[0])}
function fqqVs(part,ops=['E','L']){return()=>{const op=pick(ops),who=pick(FQE[op]),me=pick(['IP','SB','BB']),i=fqPickVs(op,me),pl=me==='IP'?(who==='BTN'?'CO':who):who,opn=me==='IP'&&who==='BTN'?'CO':who,mine=me==='IP'?pick(FQP.slice(FQP.indexOf(opn)+1,4)):me;
  return fqVsQ(op,me,i,`<p><b>${opn==='BTN'?'Le bouton':opn}</b> relance à 2,5 BB, les autres jettent. Vous êtes <b>${FQAT[mine]}</b>.</p>`,part)}}
/* 6. on me sur-relance */
function fqq3(part){return()=>{const L=fqCut(fqLay('pktag','3','')),ip=Math.random()<.5,t=rint(0,3),pool=t<3?PKCL.map((_,i)=>i).filter(i=>L[t][2][i]):PKCL.map((_,i)=>i).filter(i=>fqOpen('pktag','CO')[i]&&!L.some(([,,w])=>w[i])),i=pick(pool),k=PKCL[i],f=L.find(([,,w])=>w[i]),pay=f&&f[0]==='c'&&(ip||k.t==='p'),a=!f?2:f[0]==='c'?(pay?1:2):0,R=['Je relance encore','Je paie','Je jette'];
  return Qc(`<p>Vous avez ouvert <b>au CO</b>. ${ip?'La <b>grosse blinde</b> sur-relance : après le flop, vous parlerez en dernier.':'Le <b>bouton</b> sur-relance : après le flop, vous parlerez en premier.'}</p>${fqCards(i)}`,R[a],R.filter((_,j)=>j!==a),`<b>${k.lab}.</b> On relance encore avec QQ, KK, AA, AK, et en bluff avec A5s, A4s. On paie avec JJ et TT, et si l’on parle en dernier avec AQs, AJs, KQs, QJs, JTs. Le reste se jette, même une main que l’on a ouverte.`,part)}}
/* 7. la situation complète : il faut d’abord reconnaître dans quel cas on est */
function fqqMix(part){return()=>{const x=Math.random();if(x<.35){const p=pick(FQP),w=fqOpen('pktag',p),i=pick(fqEdge(w)[rint(0,1)]),on=w[i]>0,b=FQP.slice(0,FQP.indexOf(p));return Qc(`<p>${b.length?(b.length>1?b.slice(0,-1).map(z=>z==='BTN'?'le bouton':z).join(', ')+' et '+(b[b.length-1]==='BTN'?'le bouton':b[b.length-1])+' jettent':'UTG jette')+'. ':''}C’est à vous, <b>${FQAT[p]}</b>${b.length?'':' : vous parlez en premier'}.</p>${fqCards(i)}`,on?`Je relance à ${p==='SB'?'3':'2,5'} BB`:'Je jette',[on?'Je jette':`Je relance à ${p==='SB'?'3':'2,5'} BB`,'Je paie la blinde'],`<b>${PKCL[i].lab}.</b> ${fqWhy(i,p)} On ne se contente jamais de payer la blinde quand personne n’est entré.`,part)}
  if(x<.75)return fqqVs(part)();if(x<.9)return fqq3(part)();
  const n=rint(1,2),L=fqCut(fqLay('pktag','l','BTN')),i=pick(PKCL.map((_,i)=>i).filter(i=>L[0][2][i])),a=3+n;return Qc(`<p>${n===1?'Un joueur a':'Deux joueurs ont'} simplement <b>payé la blinde</b>. Vous êtes <b>au bouton</b>.</p>${fqCards(i)}`,`Je relance à ${a} BB`,['Je relance à 2,5 BB','Je paie la blinde'],`Belle main contre des joueurs faibles : on relance à 3 BB, plus 1 BB par joueur déjà entré. Ici 3 + ${n} = <b>${a} BB</b>.`,part)}}
/* 8. comparer les méthodes */
function fqqMeth(part){return()=>{const x=Math.random();
  if(x<.4){const p=pick(['UTG','HJ','CO']),t=fqOpen('pktag',p),l=fqOpen('pklag',p),k=pick([0,1,1,2]),pool=k===0?fqEdge(t)[1]:k===1?PKCL.map((_,i)=>i).filter(i=>l[i]&&!t[i]):fqEdge(l)[0],i=pick(pool),A=['Le TAG et le LAG','Le LAG seulement','Aucun des deux'];return Qc(`<p>Personne n’a relancé. Qui ouvre <b>${PKCL[i].lab}</b> ${FQAT[p]} ?</p>${fqCards(i)}`,A[k],A.filter((_,j)=>j!==k),`Le LAG joue ${FQAT[p]} les mains que le TAG joue une place plus tard. ${fqWhy(i,p)}`,part)}
  if(x<.7){const m=pick(['pktag','pklag','pkrock','pkfish','pkmaniac']),v={pktag:'joue 22 mains sur 100 et en relance 18',pklag:'joue 30 mains sur 100 et en relance 26',pkrock:'joue 10 mains sur 100 et en relance 7',pkfish:'joue 55 mains sur 100 et n’en relance que 5',pkmaniac:'joue 62 mains sur 100 et en relance 50'};return Qc(`Un joueur ${v[m]}. Quel est son style ?`,FQM[m].n,mix(['pktag','pklag','pkrock','pkfish','pkmaniac'].filter(z=>z!==m)).slice(0,3).map(z=>FQM[z].n),FQM[m].d,part)}
  return pick([Qc('ABC et TAG ouvrent les mêmes mains. Où est la différence ?','L’ABC ne sur-relance jamais en bluff',['L’ABC joue plus de mains','L’ABC ne relance jamais'],'A5s contre une relance : le TAG sur-relance parfois, l’ABC non.',part),Qc('Vous avez 10 BB et personne n’a relancé. Méthode « tapis court » :','Tout miser ou jeter',['Relancer à 2,5 BB','Payer la blinde'],'À 10 BB, une relance de 2,5 BB engage déjà un quart du tapis. Autant mettre toute la pression d’un coup.',part),Qc('A5s, un joueur ouvre au bouton, vous êtes en grosse blinde. Que fait la méthode GTO ?','Elle sur-relance 7 fois sur 10',['Elle sur-relance toujours','Elle ne sur-relance jamais'],'Mélanger les réponses empêche l’adversaire de deviner votre main.',part),Qc('Le roc relance. Que faites-vous avec une main moyenne ?','Je jette',['Je paie','Je sur-relance en bluff'],'Il ne relance que 7 mains sur 100 : il a presque toujours mieux.',part)])}}

const FQQ=[
 {id:'code',lv:1,t:'Réciter les repères',d:'Les trois escaliers, sans regarder.',g:()=>[fqqCode()]},
 {id:'open',lv:1,t:'Relancer ou jeter ?',d:'Une place, une main. Seulement des mains à la limite.',g:()=>[fqqOpen()]},
 {id:'first',lv:2,t:'À partir de quelle place ?',d:'Une main : où commence-t-on à la jouer ?',g:()=>[fqqFirst()]},
 {id:'odd',lv:2,t:'Trouver l’intrus',d:'Quatre mains, une seule ne suit pas la règle.',g:()=>[fqqOdd()]},
 {id:'grid',lv:2,t:'Remplir le tableau',d:'Une grille vide à compléter de mémoire.'},
 {id:'vs',lv:3,t:'Quelqu’un a relancé',d:'Sur-relancer, payer ou jeter.',g:()=>[fqqVs()]},
 {id:'mix',lv:3,t:'Comme à la table',d:'Toutes les situations mélangées.',g:()=>[fqqMix()]},
 {id:'meth',lv:3,t:'Comparer les méthodes',d:'TAG, LAG, roc, payeur : qui joue quoi ?',g:()=>[fqqMeth()]}];
/* dix questions différentes tirées d’un exercice */
const fqBuild=(gs,n,lv)=>{const L=[],seen=new Set();for(let g=0;g<n*40&&L.length<n;g++){const q=qNorm(pick(gs));if(!q)continue;const k=q.q.replace(/<div class="cards.*?<\/div>\s*$/s,'')+q.exp;if(seen.has(k))continue;seen.add(k);q.lv=lv;L.push(q)}return L};

/* ================= PAGE : fiche, aide-mémoire, quiz ================= */
const FQ={tab:'fiche',m:'pktag',sit:'o',pos:'ALL',op:'E',me:'IP',nine:false,stk:20,q:null,gp:'UTG',gs:null};
const FQSIT=[['o','Personne n’a relancé'],['v','Quelqu’un a relancé'],['3','On me sur-relance'],['l','Des joueurs ont payé']];
const fqBtn=(k,v,t,on,c='')=>`<button data-fq="${k}:${v}" class="${on?'on ':''}${c}" aria-pressed="${!!on}">${t}</button>`;
function fqHTML(){return`<header class="yh"><h2>Fiche des mains</h2><p>Quelles mains jouer, à quelle place, dans quelle situation. Commencez par le TAG.</p></header><div class="yb fq">
  <div class="fqs" role="group" aria-label="Partie de la fiche">${[['fiche','La fiche'],['memo','Aide-mémoire'],['quiz','Quiz']].map(([k,t])=>fqBtn('tab',k,t,FQ.tab===k)).join('')}</div><div id="fqB"></div></div>`}
function fqShow(){const b=$('#fqB');if(!b)return;$$('.fqs [data-fq^="tab:"]').forEach(x=>{const on=x.dataset.fq==='tab:'+FQ.tab;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  b.innerHTML=FQ.tab==='fiche'?fqFiche():FQ.tab==='memo'?fqMemo():fqQuiz();ceNb(b);clFit(b)}
function fqFiche(){const m=FQ.m,M=FQM[m],ch=fqCh(m),sit=FQ.sit,op=k=>`<option value="${k}"${k===m?' selected':''}>${FQM[k].l}</option>`,nineOK=ch&&!PSTRAT[m].wide&&m!=='pksss'&&sit==='o',nine=nineOK&&FQ.nine;
  let P=[],h='';
  if(sit==='o')P=ch?(nine?FQ9:FQP).concat('BB'):[];if(sit==='l')P=ch?['HJ','CO','BTN','SB','BB']:[];
  let p=FQ.pos;if(p!=='ALL'&&!P.includes(p))p=FQ.pos=sit==='o'?'ALL':P[1]||'ALL';if(sit==='l'&&p==='ALL')p=FQ.pos=P[1]||'ALL';
  const pc=z=>{const w=z==='BB'?0:pkRangePct(m==='pksss'&&FQ.stk<=13?fqTop(pkPushPct(FQ.stk,FQB[z],z)):fqOpen(m,z,nine));return w?fm(Math.floor(w*100+.46),0)+' %':'gratuit'};
  h=`<div class="fqc"><label>Méthode<select id="fqMeth"><optgroup label="Méthodes à jouer">${Object.keys(FQM).filter(k=>!FQM[k].lose).map(op).join('')}</optgroup><optgroup label="Styles à reconnaître chez les autres">${Object.keys(FQM).filter(k=>FQM[k].lose).map(op).join('')}</optgroup></select></label><p>${M.d}</p></div>
   <div class="fqs w" role="group" aria-label="Situation">${FQSIT.map(([k,t])=>fqBtn('sit',k,t,sit===k)).join('')}</div>`;
  if(m==='pksss'&&sit==='o')h+=`<div class="fqr"><b>Votre tapis</b><div class="fqs">${[[20,'plus de 13 BB'],[13,'13 BB'],[10,'10 BB'],[6,'6 BB']].map(([v,t])=>fqBtn('stk',v,t,FQ.stk===v)).join('')}</div></div>`;
  if(nineOK)h+=`<div class="fqr"><b>Joueurs à la table</b><div class="fqs">${fqBtn('nine',0,'6 joueurs',!nine)}${fqBtn('nine',1,'9 joueurs',nine)}</div></div>`;
  if(P.length)h+=`<div class="fqp" role="group" aria-label="Votre place">${(sit==='o'?['ALL']:[]).concat(P).map(z=>`<button data-fq="pos:${z}" class="${p===z?'on':''}" aria-pressed="${p===z}"><b>${z==='ALL'?'Toutes':FQN[z].replace('Petite blinde','SB').replace('Grosse blinde','BB')}</b>${sit==='o'?`<small>${z==='ALL'?'vue d’ensemble':pc(z)}</small>`:''}</button>`).join('')}</div>`;
  if(sit==='v'&&ch)h+=`<div class="fqr"><b>Qui a relancé ?</b><div class="fqs">${fqBtn('op','E','UTG ou HJ',FQ.op==='E')}${fqBtn('op','L','CO, bouton ou SB',FQ.op==='L')}</div></div><div class="fqr"><b>Où êtes-vous ?</b><div class="fqs">${fqBtn('me','IP','Après lui',FQ.me==='IP')}${fqBtn('me','SB','Petite blinde',FQ.me==='SB')}${fqBtn('me','BB','Grosse blinde',FQ.me==='BB')}</div></div>`;
  if(!ch)return h+fqOne(m,sit,sit==='o'?'UTG':'BTN',{})+`<p class="note">Ce style ne regarde pas sa place : ses mains sont les mêmes partout.</p>`;
  if(sit==='o'&&p==='ALL')return h+fqAll(m,nine);
  return h+fqOne(m,sit,sit==='v'?FQ.me:p,{op:FQ.op,nine,stk:m==='pksss'?FQ.stk:0})}
/* vue d’ensemble : un petit tableau par place, puis tout en mots */
function fqAll(m,nine){const P=nine?FQ9:FQP,push=m==='pksss'&&FQ.stk<=13,W=P.map(p=>push?fqTop(pkPushPct(FQ.stk,FQB[p],p)):fqOpen(m,p,nine)),L=P.map(p=>fqLay(m,'o',p,{nine,stk:push?FQ.stk:0})),R=[['Paires',w=>fqPairs(w)],['As assorti',w=>fqRun(w,12,'s')],['As dépareillé',w=>fqRun(w,12,'o')],['Roi assorti',w=>fqRun(w,11,'s')],['Roi dépareillé',w=>fqRun(w,11,'o')],['Dame assortie',w=>fqRun(w,10,'s')],['Dame dépareillée',w=>fqRun(w,10,'o')],['Valet assorti',w=>fqRun(w,9,'s')],['Valet dépareillé',w=>fqRun(w,9,'o')],['10 et moins, assortis',w=>fqSmall(w,'s',8)],['10 et moins, dépareillés',w=>fqSmall(w,'o',8)]];
  const sh=x=>x?x.replace(/, de 22 à AA/,'').replace(/ et mieux/g,'+'):'–';
  return`<h3>${FQM[m].n}, ${push?`tout miser avec ${FQ.stk} BB`:'les mains à ouvrir'}</h3><p>${push?'Personne n’a relancé : tout miser avec ces mains, jeter les autres.':`Personne n’a relancé : <b>relancez à 2,5 BB</b> (3 BB en petite blinde) avec ces mains, jetez les autres. Touchez une place pour voir son tableau en grand.`}</p>
   <div class="fqa">${P.map((p,k)=>`<button data-fq="pos:${p}"><span><b>${FQN[p]}</b> ${fqPc(pkRangePct(W[k]))}</span>${fqGrid(L[k],{small:true})}</button>`).join('')}</div>${push?'':fqLeg([['r','Jouée aussi à la place d’avant',FQ0.map(()=>1)],['n','Nouvelle à cette place',FQ0.map(()=>1)]]).replace(/ <b>100 %<\/b>/g,'')}
   <h3>Tout en mots</h3><p class="note">Le « + » veut dire « et mieux » : KTs+ se lit KTs, KJs, KQs. T veut dire 10, s assorti, o dépareillé.</p>
   <div class="fqw">${R.map(([t,f])=>`<div><b>${t}</b><dl>${(()=>{const o=[];P.forEach((p,k)=>{const v=sh(f(W[k])),z=o[o.length-1];if(z&&z[1]===v)z[0].push(p);else o.push([[p],v])});return o.map(([a,v])=>`<div><dt>${a.length===P.length?'Partout':a.map(q=>FQN[q].replace('Petite blinde','SB')).join(', ')}</dt><dd>${v}</dd></div>`).join('')})()}</dl></div>`).join('')}</div>`}
function fqOne(m,sit,p,o){const L=fqCut(fqLay(m,sit,p,o)),S=PSTRAT[m],ch=fqCh(m),all=Float32Array.from(FQ0,(_,i)=>L.some(([,,w])=>w[i])?1:0),tot=pkRangePct(all);
  if(sit==='o'&&p==='BB')return`<h3>Grosse blinde, personne n’a relancé</h3><p>Tout le monde a jeté : vous gagnez sans jouer. Si quelqu’un a payé la blinde, regardez « Des joueurs ont payé » : relancez vos belles mains, et checkez les autres. <b>On ne jette jamais une main gratuite.</b></p><p>Votre vrai travail à cette place, c’est de vous défendre : regardez « Quelqu’un a relancé ».</p>`;
  const push=sit==='o'&&m==='pksss'&&o.stk<=13,at=FQAT[p],T={o:push?`Tout miser ${at} avec ${o.stk} BB`:ch?`Ouvrir ${at}`:'Quand personne n’a relancé',v:ch?`${o.op==='E'?'UTG ou HJ':'CO, bouton ou petite blinde'} a relancé, vous êtes ${p==='IP'?'assis après':at}`:'Quand quelqu’un a relancé','3':'Vous avez ouvert, on vous sur-relance',l:ch?`Des joueurs ont payé la blinde, vous êtes ${at}`:'Quand des joueurs ont payé la blinde'}[sit];
  const act={o:push?'Mettez tout votre tapis avec ces mains, jetez les autres.'+(p==='SB'?'':' Valeur approchée et prudente.'):ch?`Relancez à ${p==='SB'?'3':'2,5'} BB avec ces mains, jetez les autres.`:'',v:ch?`Sur-relance : ${p==='IP'?'3 fois sa mise (2,5 BB devient 7,5 BB)':'presque 4 fois sa mise (2,5 BB devient 9,5 BB)'}.`:'','3':ch?'Sa relance multipliée par 2,3 si vous parlez en dernier, par 2,6 sinon. Payez les paires JJ et TT partout ; les autres mains vertes seulement si vous parlez en dernier après le flop.':'',l:ch?'Relancez à 3 BB, plus 1 BB par joueur déjà entré.'+(p==='BB'?' Sinon, checkez : le flop est gratuit.':''):''}[sit];
  let mem='';
  if(sit==='o'&&ch&&!push){if(m==='pklag')mem=p==='BTN'?'Au bouton, le LAG a son propre tableau : tous les as, les rois et les dames assortis, et un peu plus de la moitié des mains.':`Ce sont exactement les mains du TAG ${p==='SB'?'au bouton':FQAT[FQP[FQP.indexOf(p)+1]]}.`;else if(o.nine&&PK_RFI9[p])mem={UTG:'Huit joueurs derrière vous : on enlève les petites paires et les petits as assortis. Dépareillées : AK et AQ seulement.',UTG1:'Comme en UTG, avec 44, A8s et AJo en plus.',MP:'Presque l’UTG d’une table de six : toutes les paires, les as assortis dès A5s, et pas de KQo.'}[p];else mem=(p==='LJ'?'Cinq joueurs derrière vous : c’est exactement l’UTG d’une table de six. ':'')+FQMEM[p==='LJ'?'UTG':p]}
  if(sit==='v'&&ch)mem=o.op==='E'?(p==='IP'?'Sur-relance : « les quatre grandes », AA, KK, QQ, AK. Payer : les autres paires, et les belles cartes assorties qui se touchent presque.':p==='SB'?'Les quatre grandes, et presque rien d’autre : vous parlerez en premier.':'Les quatre grandes pour sur-relancer. Pour payer : toutes les autres paires, tous les autres as assortis, et les suites assorties.'):(p==='IP'?'Sur-relance : « 10 et dame », c’est-à-dire TT et mieux, AQ et mieux. Payer : le reste des paires et des belles assorties.':p==='SB'?'En petite blinde contre une relance tardive, on ne paie jamais : sur-relancer ou jeter.':'La place où l’on paie le plus : vous avez déjà mis 1 BB et vous parlez en dernier avant le flop.');
  if(sit==='3'&&ch)mem='Les quatre grandes, encore : AA, KK, QQ, AK. Avec les autres, on paie JJ, TT et les plus belles assorties, ou l’on jette.';
  if(sit==='l'&&ch)mem='Seulement le haut de votre tableau, environ 6 mains sur 10 de celles que vous ouvririez. L’argent vient du joueur faible : relancez plus cher.';
  const out=sit==='o'&&ch&&!push?fqEdge(all)[0].map(i=>PKCL[i]).sort((a,b)=>b.hi+b.lo-a.hi-a.lo).slice(0,7).map(k=>k.lab):null;
  return`<h3>${T}</h3><p><b class="fqn">${fqPc(tot)}</b> des mains, soit environ ${fm(Math.max(1,tot*20),0)} sur 20. ${act}</p><div class="fqg"><div>${fqGrid(L)}${fqLeg(L)}<p class="note">Diagonale : les paires. Au-dessus : assorties (s). En dessous : dépareillées (o). T veut dire 10.</p></div><div>
   ${mem?`<div class="ymen"><b class="yet">Pour s’en souvenir</b><p>${mem}</p>${m==='pktag'&&sit==='o'&&FQK[p==='LJ'?'UTG':p]?fqCode(p==='LJ'?'UTG':p)+(p==='CO'?`<p>${FQX.CO}</p>`:''):''}</div>`:''}
   ${sit==='o'&&!L.some(x=>x[0]==='l')?fqFam(all):L.filter(([,,w])=>w.some(x=>x)).map(([k,t,w])=>`<div class="fqd"><b><i style="background:${FQC[k][0]}"></i>${t}</b><p>${fqList(w)}</p></div>`).join('')}
   ${out&&out.length?`<p class="fqo"><b>Juste en dehors, à jeter :</b> ${out.join(', ')}</p>`:''}</div></div>`}

/* ---------- aide-mémoire ---------- */
const fqStairs=()=>`<div class="fqe">${[['Assorties','Les deux cartes à partir de…',['10','9','8']],['Suites assorties','La plus petite que l’on ouvre',['98','76','54']],['Dépareillées','Les deux cartes à partir de…',['Q','J','10']],['As dépareillé','Le plus petit que l’on ouvre',['AJ','AT','A8']]].map(([t,d,l])=>`<div><h4>${t}</h4><small>${d}</small><ol>${l.map((x,i)=>`<li style="--k:${i}"><b>${x}</b><span>${['UTG','HJ','CO'][i]}</span></li>`).join('')}</ol></div>`).join('')}</div>`;
const fqCardsMemo=l=>`<div class="ymc"><div class="ymh"><b>À savoir par cœur</b><button class="sm" data-hide aria-pressed="false">Cacher pour me tester</button></div><div class="yfl">${l.map(([a,b])=>`<button class="yfc" data-fc><span>${a}</span><b>${b}</b></button>`).join('')}</div></div>`;
const FQCO=[['Partout','Toutes les paires, tous les as assortis'],['Assorties : UTG, HJ, CO','10, 9, 8'],['Suites assorties : UTG, HJ, CO','98, 76, 54'],['Dépareillées : UTG, HJ, CO','Q, J, 10'],['As dépareillé : UTG, HJ, CO','AJ, AT, A8'],['Exceptions du CO','K7s, K6s, 97s, 86s, 75s']];
const FQCO2=[['UTG ou HJ relance : sur-relancer','AA, KK, QQ, AK'],['CO ou bouton relance : sur-relancer','TT et mieux, AQ et mieux'],['Les mains de bluff','A5s et A4s'],['Petite blinde contre CO ou bouton','Sur-relancer ou jeter, jamais payer'],['On me sur-relance','AA, KK, QQ, AK : encore. JJ, TT : payer']];
function fqMemo(){return`<h3>Tout le TAG en quatre escaliers</h3><p>Le socle ne change jamais : <b>toutes les paires et tous les as assortis</b>, à toutes les places. Pour le reste, chaque place descend d’une marche.</p>${fqStairs()}
  <p><b>Exceptions, au CO seulement :</b> K7s et K6s, et trois assorties avec un trou au milieu, 97s, 86s et 75s.</p>
  <h3>Bouton et petite blinde</h3><p>On y joue presque une main sur deux. Il est plus court de retenir les limites basses.</p>
  ${yTb(['','Bouton','Petite blinde'],[['As et roi assorti','tous','tous'],['As dépareillé','tous','tous'],['Dame, valet, 10 assortis','Q4, J6, T6','Q5, J7, T7'],['Petites assorties','96, 85, 74, 64, 53, 43','96, 85, 75, 64, 54'],['Dépareillées','deux cartes de 8 ou plus, sauf Q8 et J8, plus 87','deux cartes de 9 ou plus']])}
  <div class="ymem">${fqCardsMemo(FQCO)}</div><h3>Quand quelqu’un a relancé</h3><p>La question n’est plus « ma main est-elle belle ? », mais « bat-elle les mains qu’il relance ? ». Moins il joue de mains, plus il faut être exigeant.</p><div class="ymem">${fqCardsMemo(FQCO2)}</div>
  <h3>Les autres méthodes en une phrase</h3><dl class="ydef">${[['ABC','Le TAG, sans jamais sur-relancer en bluff.'],['LAG','Le TAG, avancé d’une place.'],['GTO','Le TAG, avec des bluffs une partie du temps seulement.'],['Exploitant','Le TAG, élargi contre celui qui relance trop, resserré contre celui qui ne relance jamais.'],['Tapis court','Le TAG au-dessus de 13 BB. En dessous : tout miser ou jeter.'],['Roc',`Les 7 % de mains les plus fortes, partout : ${fqList(fqTop(.07))}.`]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <h3>À la table, en trois secondes</h3>${yQs([['Quelqu’un a-t-il déjà relancé ?','Oui : prenez le tableau « face à une relance ». Non : continuez.'],['Paire ou as assorti ?','Oui : relancez, où que vous soyez. Non : continuez.'],['Assortie ou dépareillée ?','Prenez l’escalier qui correspond, à la marche de votre place.'],['Ma plus petite carte passe-t-elle ?','Oui : relancez à 2,5 BB. Non : jetez.']])}
  <div class="row ygo"><button class="pri" data-fq="tab:quiz">M’entraîner</button><button data-fqgo="lecon:p2b">La leçon qui explique ces repères</button></div>`}

/* ---------- quiz ---------- */
function fqQuiz(){const B=FQS.get(),best=B.best||{},ms=Object.keys(B.miss||{});
  return`<div id="fqQ"><h3>Choisissez un exercice</h3><p>Du plus simple au plus difficile. Une main ratée revient plus souvent, jusqu’à ce que vous la sachiez.</p>${[1,2,3].map(l=>`<h4>${QLV[l]}</h4><div class="fqx">${FQQ.filter(q=>q.lv===l).map(q=>`<button data-fq="quiz:${q.id}"><b>${q.t}</b><span>${q.d}</span>${best[q.id]!=null?`<small>Meilleur score : ${Math.round(best[q.id]*100)} %</small>`:''}</button>`).join('')}</div>`).join('')}
   ${ms.length?`<h4>Vos mains à revoir</h4><p>${ms.slice(0,12).map(x=>{const[,p,l]=x.split(':');return`${l} ${FQAT[p]}`}).join(', ')}${ms.length>12?'…':''}</p>`:''}</div>`}
const fqBest=(id,r)=>FQS.set(s=>{s.best=s.best||{};s.best[id]=Math.max(s.best[id]||0,r)});
function fqRunQ(id){const q=FQQ.find(x=>x.id===id),b=$('#fqB');if(id==='grid')return fqGridQ();
  b.innerHTML=`<p><button class="sm" data-fq="tab:quiz">← Tous les exercices</button></p><h3>${q.t}</h3><div class="yq" id="fqQz"></div>`;
  clQuiz({box:$('#fqQz'),pre:'fq',seuil:.8,list:fqBuild(q.g(),10,q.lv),redo:()=>fqRunQ(id),done:r=>{fqBest(id,r);return r>=.8}})}
function fqGridQ(){const b=$('#fqB');FQ.gs=new Uint8Array(169);
  b.innerHTML=`<p><button class="sm" data-fq="tab:quiz">← Tous les exercices</button></p><h3>Remplir le tableau du TAG</h3><div class="fqr"><b>Place</b><div class="fqs">${FQP.map(p=>fqBtn('gp',p,FQN[p].replace('Petite blinde','SB'),FQ.gp===p)).join('')}</div></div>
   <p>Touchez toutes les mains que vous ouvrez <b>${FQAT[FQ.gp]}</b>. Vous pouvez aussi glisser le doigt ou la souris. Le socle est déjà posé : paires et as assortis.</p><div class="fqgq">${pkGrid(()=>({}),{id:'fqGr'})}</div><p id="fqGn" class="note" aria-live="polite"></p><div class="row"><button class="pri" data-fq="gok:1">Vérifier</button><button data-fq="gp:${FQ.gp}">Recommencer</button></div><div id="fqGo" aria-live="polite"></div>`;
  PKCL.forEach((k,i)=>{if(k.t==='p'||(k.t==='s'&&k.hi===12))FQ.gs[i]=2});FQ.gd=false;fqGPaint()}
function fqGPaint(){$$('#fqGr .pkg').forEach((e,i)=>{const s=FQ.gs[i];e.style.background=s?FQC.r[0]:'';e.style.color=s?'#fff':''});let n=0;FQ.gs.forEach((s,i)=>{if(s)n+=PKCL[i].n});const z=$('#fqGn');if(z)z.textContent=`Vous avez choisi ${fqPc(n/1326)} des mains. Objectif : ${fqPc(pkRangePct(fqOpen('pktag',FQ.gp)))}.`}
function fqGCheck(){const w=fqOpen('pktag',FQ.gp),miss=[],ex=[];FQ.gd=true;let ok=0,tot=0;$$('#fqGr .pkg').forEach((e,i)=>{const s=FQ.gs[i],r=w[i]>0;if(s===2)return;if(r)tot++;if(s&&r)ok++;if(r&&!s){miss.push(PKCL[i].lab);e.style.background=FQC.n[0];e.style.color=FQC.n[1]}if(s&&!r){ex.push(PKCL[i].lab);e.style.background=FQC.v[0];e.style.color='#fff'}});
  const r=Math.max(0,ok-ex.length)/tot;fqBest('grid',r);$('#fqGo').innerHTML=`<div class="yqe ${r>=.8?'ok':'no'}"><b>${ok} mains trouvées sur ${tot}${ex.length?`, ${ex.length} en trop`:''}.</b> ${miss.length||ex.length?`${miss.length?`Oubliées (en jaune) : ${miss.join(', ')}. `:''}${ex.length?`En trop (en rouge) : ${ex.join(', ')}.`:''}`:'Tableau parfait.'}</div><div class="ymen"><b class="yet">Pour s’en souvenir</b><p>${FQMEM[FQ.gp]}${FQ.gp==='CO'?' '+FQX.CO:''}</p></div>`}
function fqBind(root){if(root.dataset.fqb)return;root.dataset.fqb=1;
  root.addEventListener('change',e=>{if(e.target.id==='fqMeth'){FQ.m=e.target.value;if(FQ.sit==='o')FQ.pos='ALL';fqShow();$('#fqMeth').focus()}});
  let drag=null;const cell=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);return t&&t.closest('#fqGr .pkg')},put=c=>{const i=+c.dataset.c;if(FQ.gs[i]!==2&&FQ.gs[i]!==drag){FQ.gs[i]=drag;fqGPaint()}};
  root.addEventListener('pointerdown',e=>{const c=e.target.closest('#fqGr .pkg');if(!c||FQ.gd)return;drag=FQ.gs[+c.dataset.c]?0:1;put(c);if(e.pointerId!=null&&c.hasPointerCapture&&c.hasPointerCapture(e.pointerId))c.releasePointerCapture(e.pointerId)});
  root.addEventListener('pointermove',e=>{if(drag==null)return;const c=cell(e);if(c)put(c)});for(const t of['pointerup','pointercancel'])addEventListener(t,()=>drag=null);
  root.addEventListener('click',e=>{const g=e.target.closest('[data-fqgo]');if(g)return kNav(g.dataset.fqgo);const b=e.target.closest('[data-fq]');if(!b)return;const[k,v]=b.dataset.fq.split(':');
    if(k==='tab')FQ.tab=v;else if(k==='quiz')return fqRunQ(v),$('#fqB').scrollIntoView({block:'start'});else if(k==='gp'){FQ.gp=v;return fqGridQ()}else if(k==='gok')return fqGCheck();else if(k==='nine'){FQ.nine=v==='1';FQ.pos='ALL'}else if(k==='stk')FQ.stk=+v;else FQ[k]=v;
    fqShow();const f=root.querySelector(`[data-fq="${b.dataset.fq}"]`);if(f)f.focus({preventScroll:true})})}
/* ouverture directe : pktool:fiche, fiche:memo, fiche:quiz, fiche:pklag… */
function fqOpenAt(v){if(['memo','quiz','fiche'].includes(v))FQ.tab=v;else if(FQM[v]){FQ.tab='fiche';FQ.m=v;FQ.sit='o';FQ.pos='ALL'}kNav('pktool:fiche')}

/* ================= LEÇONS ================= */
const fqF=(p,cap,m='pktag')=>{const L=fqLay(m,'o',p);return yFig(fqGrid(L)+fqLeg(L),cap)};
const fqNew=p=>fqList(fqLay('pktag','o',p).find(x=>x[0]==='n')[2]);
const fqVF=(op,me)=>{const L=fqCut(fqLay('pktag','v',me,{op}));return yFig(fqGrid(L)+fqLeg(L))};
{const go=(...l)=>l,add=(after,...n)=>{for(const g of LEARN.p){const k=g.L.findIndex(x=>x.id===after);if(k>=0)return g.L.splice(k+1,0,...n)}};
add('p23',
{id:'p2a',t:'Le TAG : vos mains, place par place',min:14,need:[['p16','Lire un tableau de mains'],['p23','La position'],['p18','Compter en BB']],lead:'Voici la méthode de base, celle dont partent toutes les autres. Six places, six listes de mains, et surtout la raison de chacune.',
 obj:['Expliquer ce que veut dire « serré-agressif ».','Dire quelles mains s’ouvrent à chaque place, et pourquoi.','Adapter ces listes à une table de neuf joueurs.'],
 s:()=>[
 ['Serré et agressif',yP('TAG vient de l’anglais <i>tight-aggressive</i>, serré-agressif. Deux mots, deux habitudes :')
  +yRow(['Serré',yP('Vous jouez peu de mains, environ 22 sur 100. Vous arrivez donc au flop avec de meilleures cartes que les autres.')],['Agressif',yP('Quand vous jouez, vous <b>relancez</b>. Vous pouvez gagner parce que vous avez la meilleure main, ou parce que tout le monde abandonne.')])
  +yP('Toute cette leçon répond à un seul cas : <b>personne n’a encore relancé, c’est à vous</b>. On dit alors que vous <b>ouvrez</b>.')
  +yOp('ouvrir = relancer à 2,5 BB','3 BB en petite blinde. Sinon, jeter. On ne paie jamais simplement la blinde.')],
 ['Une seule question : combien de joueurs derrière vous ?',yP('Vous ne connaissez pas leurs cartes, mais vous savez combien ils sont. Plus ils sont nombreux, plus l’un d’eux risque d’avoir une très belle main. Prenons les 5 % de mains les plus fortes :')
  +yBa([5,4,3,2,1].map((n,i)=>[`${n} derrière (${FQP[i]})`,(1-.95**n)*100,fm((1-.95**n)*100,0)+' %']))
  +yEx('D’où vient ce 23 %',ySt([['Un joueur n’a pas une telle main','95 %','100 − 5.'],['Aucun des cinq ne l’a','0,95 × 0,95 × 0,95 × 0,95 × 0,95 ≈ 77 %'],['Au moins un l’a','100 − 77 = 23 %']]))
  +yP('En UTG, une fois sur quatre environ, quelqu’un a de quoi vous faire mal. Au bouton, c’est une fois sur dix. Voilà toute l’explication des tableaux qui suivent.')],
 ['Le socle : ce qui se joue partout',yP('Deux familles s’ouvrent à <b>toutes</b> les places :')
  +pGr('22+, A2s+','Toutes les paires (en diagonale) et tous les as assortis (première ligne) : 9,5 % des mains.')
  +yRow(['Pourquoi toutes les paires',yP('Même 22 peut toucher un brelan bien caché. Cela arrive au flop 11,8 % du temps, une fois sur 8,5, et rapporte alors souvent un gros pot.')],['Pourquoi tous les as assortis',yP('Ils peuvent faire la <b>plus haute couleur possible</b>. A2o, lui, n’a pas cette chance : il perd contre tous les autres as.')])],
 ['UTG : 15 % des mains',yP('Vous parlez en premier, cinq joueurs attendent. Au socle, on ajoute seulement de belles cartes :')
  +fqF('UTG','Le tableau complet en UTG.')
  +yUl(['<b>Assorties :</b> les deux cartes à 10 ou plus, puis T9s et 98s.','<b>Dépareillées :</b> AK, AQ, AJ et KQ. C’est tout.'])
  +yWhy('Pourquoi KQo oui, et KJo non',yP('Ceux qui vous paieront ici ont surtout de grosses paires, AK et AQ. KJo partage souvent une carte avec eux, en moins bien : elle est dominée. KQo est la dernière à s’en sortir.'))],
 ['HJ : 20 % des mains',yP('Un joueur de moins derrière vous. On ajoute, en jaune :')+fqF('HJ','En vert, ce que l’on jouait déjà en UTG. En jaune, les nouvelles.')
  +yOp(fqNew('HJ'),'Les nouvelles mains du HJ')+yP('Remarquez la logique : les limites avancent d’<b>une seule case</b>. KTs devient K9s, AJo devient ATo.')],
 ['CO : 28 % des mains',yP('Il ne reste que le bouton et les blindes. On commence à ouvrir pour prendre les blindes, pas seulement pour nos cartes.')+fqF('CO')
  +yOp(fqNew('CO'),'Les nouvelles mains du CO')+yP('Repère simple : au CO, <b>deux cartes de 10 ou plus se jouent toujours</b>, assorties ou non.')],
 ['Bouton : 46 % des mains',yP('La meilleure place : deux adversaires seulement, et vous parlerez en dernier après le flop. Près d’une main sur deux devient jouable.')+fqF('BTN')
  +yOp('tous les as · tous les rois assortis','et presque tout ce qui est assorti et assez proche')
  +yP('Encore à jeter au bouton : les petites cartes dépareillées (J7o, 76o), et les assorties trop éloignées (Q3s, J5s, 83s).')],
 ['Petite blinde : 40 % des mains',yP('Un seul adversaire, la grosse blinde. On joue donc beaucoup. Mais un peu <b>moins</b> qu’au bouton, car vous parlerez en premier pendant tout le coup.')+fqF('SB')
  +yP('Relancez à <b>3 BB</b> au lieu de 2,5 : la grosse blinde a déjà misé 1 BB, il faut lui rendre le flop plus cher.')
  +yWhy('Et la grosse blinde ?',yP('Si tout le monde a jeté, vous ramassez le pot sans jouer. Si quelqu’un a relancé, c’est un autre tableau : la leçon « face à une relance » en parle.'))],
 ['À neuf joueurs, comme souvent au casino',yP('Un casino réunit souvent neuf joueurs, pas six. Rien à réapprendre : il y a simplement <b>trois places de plus au début</b>. Comptez les joueurs derrière vous.')
  +yTb(['Derrière vous','Place','Mains à ouvrir'],[['8','UTG',PK_RFI9.UTG],['7','UTG+1',PK_RFI9.UTG1],['6','Milieu',PK_RFI9.MP],['5','Lojack','le tableau UTG de cette leçon'],['4, 3, 2, 1','HJ, CO, bouton, SB','aucun changement']])
  +yP('Plus il y a de monde derrière, plus on retire : d’abord KQo et les plus petits as assortis, ensuite les plus petites paires, enfin AJo.')]],
 tb:{l:[['Quelqu’un a-t-il relancé ?','Si oui, ce tableau ne sert plus.'],['Combien de joueurs derrière moi ?','5, 4, 3, 2 ou 1 : c’est ma place.'],['Paire ou as assorti ?','Je relance, sans réfléchir.'],['Sinon, ma main est-elle dans ma liste ?','Je relance à 2,5 BB, ou je jette.']],ex:yP('<b>Un doute ?</b> Jetez. À la limite du tableau, la différence de gain est minuscule. Une erreur d’une case ne coûte presque rien ; jouer Q6o en UTG, si.')},
 err:[['Jouer les mains du bouton en UTG.','« J’ai déjà gagné avec K8o. » Oui, avec deux joueurs derrière, pas cinq.'],['Payer la blinde « pour voir ».','Vous laissez les autres entrer pour presque rien, et vous perdez la chance de gagner tout de suite.'],['Garder ce tableau après une relance.','AJo s’ouvre en UTG, mais se jette souvent face à une relance d’UTG.']],
 coeur:[['Partout','Toutes les paires, tous les as assortis'],['UTG','15 % des mains'],['HJ','20 %'],['CO','28 %'],['Bouton','46 %'],['Petite blinde','40 %, à 3 BB'],['5 joueurs derrière moi','Tableau UTG, à six comme à neuf']],
 comp:['Moins il reste de joueurs derrière vous, plus vous pouvez jouer de mains.','Chaque place ajoute des mains à la précédente, sans jamais en retirer, jusqu’au bouton.'],sans:['Le nombre exact de combinaisons.','Les cases une par une : la leçon suivante donne un moyen bien plus rapide.'],
 nx:'Cinq tableaux, cela semble long à retenir. En réalité, quatre petits escaliers suffisent.',
 quiz:{1:[Qc('Que veut dire « ouvrir » ?','Être le premier à relancer',['Payer la blinde','Miser au flop'],'Personne n’a relancé avant vous.',1),fqqOpen({pos:['UTG'],part:4}),Qc('Quelles mains s’ouvrent à toutes les places ?','Les paires et les as assortis',['Toutes les figures','Toutes les mains assorties'],'C’est le socle : 9,5 % des mains.',3),fqqOpen({pos:['BTN'],part:7})],
  2:[fqqOpen({pos:['HJ'],part:5}),fqqOpen({pos:['CO'],part:6}),fqqOpen({pos:['UTG'],part:4}),fqqOpen({pos:['SB'],part:8}),Qc('Table de neuf : vous avez cinq joueurs derrière vous. Quel tableau utilisez-vous ?','Celui d’UTG à six',['Celui du HJ','Un tableau spécial, à neuf joueurs'],'Seul compte le nombre de joueurs derrière vous.',9)],
  3:[fqqFirst(6),fqqOdd(7),Qc('Pourquoi ouvre-t-on moins en petite blinde qu’au bouton, avec un adversaire de moins ?','Parce que l’on parle en premier après le flop',['Parce que la blinde est plus chère','Parce que les cartes sont moins bonnes'],'La position compense largement un adversaire de plus.',8)]},
 go:go(['La fiche complète','pktool:fiche'],['Le TAG en détail','tuto:pktag'])},

{id:'p2b',t:'Retenir ces mains sans tableau',min:11,need:[['p2a','Les mains du TAG par place']],lead:'Personne n’apprend cinq grilles de 169 cases. On retient quatre petits escaliers, et le reste se retrouve tout seul.',
 obj:['Réciter les quatre escaliers.','Retrouver n’importe quelle main en trois secondes.','Suivre un programme d’une semaine pour ne plus oublier.'],
 s:()=>[
 ['Ce que vous savez déjà',yP('Le socle ne bouge pas : <b>toutes les paires, tous les as assortis</b>. Avec cela, vous connaissez déjà plus de la moitié du tableau UTG.')
  +yP('Il reste trois familles : les assorties sans as, les suites assorties, les dépareillées. Pour chacune, une limite qui <b>descend d’une marche à chaque place</b>.')],
 ['Escalier 1, les assorties : 10, 9, 8',yOp('UTG : 10 · HJ : 9 · CO : 8','Les deux cartes doivent être au moins à cette hauteur')
  +yRow(['K9s en UTG',yP('Le 9 est sous le 10 : <b>on jette</b>.')],['K9s au HJ',yP('Les deux cartes sont à 9 ou plus : <b>on relance</b>.')],['J8s au CO',yP('Les deux sont à 8 ou plus : <b>on relance</b>.')])
  +yMen('le compte à rebours',yP('« Dix, neuf, huit » : comme avant un décollage. Plus on approche du bouton, plus on approche du départ.'))],
 ['Escalier 2, les suites assorties : 98, 76, 54',yP('Une <b>suite assortie</b>, ce sont deux cartes qui se suivent, du même signe : 98s, 76s. Elles font des quintes et des couleurs que personne ne voit venir.')
  +yOp('UTG : 98 · HJ : 76 · CO : 54','La plus petite que l’on ouvre ; toutes celles au-dessus se jouent aussi')
  +yMen('lisez les chiffres à la suite',yP('<b>9 8 7 6 5 4</b>. Deux chiffres pour UTG, deux pour le HJ, deux pour le CO. Impossible de se tromper d’ordre.'))],
 ['Escalier 3, les dépareillées : dame, valet, 10',yOp('UTG : Q · HJ : J · CO : 10','Les deux cartes au moins à cette hauteur')
  +yP('En UTG, deux cartes à la dame ou plus : AK, AQ, KQ. Au HJ, le valet entre : AJ, KJ, QJ. Au CO, le 10 : toutes les paires de belles cartes se jouent.')
  +yMen('la famille descend l’escalier',yP('La dame arrive la première, le valet la suit, le 10 ferme la marche.'))],
 ['Escalier 4, l’as dépareillé : AJ, AT, A8',yP('L’as est la plus haute carte : il a droit à <b>un peu plus</b> que l’escalier précédent.')+yOp('UTG : AJ · HJ : AT · CO : A8','Au bouton et en petite blinde : tous les as')
  +yP('En UTG et au HJ, c’est exactement une carte sous l’escalier 3 : la dame donne AJ, le valet donne AT. Au CO, deux cartes : le 10 donne A9 et A8.')],
 ['Les quatre ensemble',yFig(fqStairs(),'UTG, HJ, CO : chaque ligne descend.')
  +yP('Ces repères redonnent <b>exactement</b> les tableaux UTG et HJ. Au CO, il manque seulement cinq mains, à savoir à part :')+yOp('K7s, K6s · 97s, 86s, 75s','Le roi descend plus bas ; et trois assorties ont le droit à un trou au milieu')],
 ['Cinq exemples, comme à la table',ySt([['Q9s au HJ','relancer','Assortie, escalier 1 : au HJ, 9 ou plus. Oui.'],['KJo en UTG','jeter','Dépareillée, escalier 3 : en UTG, dame ou plus. Le valet est trop bas.'],['65s au HJ','jeter','Suite assortie, escalier 2 : au HJ, on s’arrête à 76.'],['A9o au CO','relancer','As dépareillé, escalier 4 : jusqu’à A8.'],['33 en UTG','relancer','Une paire : le socle, partout.']])],
 ['Bouton et petite blinde : les limites basses',yP('On y joue presque une main sur deux. Retenez où l’on <b>s’arrête</b> :')
  +yTb(['','Bouton','Petite blinde'],[['As ; roi assorti','tous','tous'],['Q, J, 10 assortis','jusqu’à Q4, J6, T6','jusqu’à Q5, J7, T7'],['Petites assorties','96, 85, 74, 64, 53, 43','96, 85, 75, 64, 54'],['Dépareillées sans as','8 ou plus, sauf Q8 et J8, plus 87','9 ou plus']])
  +yMen('deux codes de trois chiffres',yP('Bouton : <b>4-6-6</b> (Q4, J6, T6). Petite blinde : <b>5-7-7</b> (Q5, J7, T7), un de plus partout. Pour les dépareillées : 8 au bouton, 9 en petite blinde.'))],
 ['Une semaine pour ne plus oublier',yP('On retient en <b>essayant de se rappeler</b>, pas en relisant. Cinq minutes par jour suffisent :')
  +yQs([['Jours 1 et 2','Le socle et UTG. Quiz « Réciter les repères ».'],['Jours 3 et 4','Ajoutez le HJ et le CO. Quiz « Relancer ou jeter ? ».'],['Jour 5','Bouton et petite blinde. Quiz « Remplir le tableau ».'],['Jours 6 et 7','Tout mélangé, avec « Comme à la table ». Puis une vraie partie contre les robots.']])
  +yP('Une main ratée revient plus souvent dans le quiz, jusqu’à ce que vous la sachiez.')]],
 tb:{l:[['Paire ou as assorti ?','Je relance.'],['Assortie ?','Se suivent-elles ? 98, 76, 54. Sinon 10, 9, 8.'],['Dépareillée ?','Q, J, 10. Avec un as : AJ, AT, A8.'],['Je regarde ma plus petite carte','Elle passe la marche : 2,5 BB. Sinon, je jette.']],ex:yP('<b>Astuce de vrai joueur :</b> entraînez-vous même quand vous avez jeté. Regardez votre main, dites la réponse dans votre tête : vous répétez trente fois par heure sans risquer un jeton.')},
 err:[['Confondre assorties et suites assorties.','T8s n’est pas une suite : il y a un trou. En UTG elle se jette, alors que T9s se joue.'],['Oublier que les deux cartes doivent passer.','K5s au CO : le roi passe, le 5 non.'],['Tout apprendre le même jour.','Une place à la fois : le tableau suivant repose sur le précédent.']],
 coeur:FQCO.concat([['Bouton : Q, J, 10 assortis','4-6-6 : Q4, J6, T6'],['Petite blinde : Q, J, 10 assortis','5-7-7 : Q5, J7, T7'],['Dépareillées, bouton puis SB','8 ou plus, puis 9 ou plus']]),
 comp:['Les limites descendent parce qu’il reste moins de joueurs derrière vous.','C’est toujours la plus petite des deux cartes qui décide.'],sans:['Les grilles elles-mêmes.'],
 nx:'Vous savez ouvrir. Mais souvent, quelqu’un relance avant vous, et la liste change complètement.',
 quiz:{1:[fqqCode(6),fqqCode(6),fqqCode(6)],2:[fqqOpen({pos:['UTG','HJ','CO'],part:7}),fqqFirst(6),fqqOdd(6),fqqOpen({part:7}),fqqFirst(6)],3:[fqqOdd(8),fqqOpen({pos:['BTN','SB'],part:8}),fqqFirst(8)]},
 go:go(['L’aide-mémoire sur une page','fiche:memo'],['Tous les quiz','fiche:quiz'])});

add('p27',
{id:'p2r',t:'Le TAG face à une relance : les listes à retenir',min:11,need:[['p27','Trois tas : jeter, payer, sur-relancer'],['p2b','Les mains à ouvrir']],lead:'La leçon précédente donnait le principe. Voici les listes exactes, avec de quoi les garder en tête.',
 obj:['Distinguer un relanceur serré d’un relanceur large.','Réciter les mains à sur-relancer dans les deux cas.','Savoir quoi faire depuis chaque blinde.'],
 s:()=>[
 ['Deux adversaires, pas cinq',yP('Inutile d’avoir un tableau par place adverse. On les range en deux groupes :')
  +yTwo(['Il relance en UTG ou au HJ','Serré','15 à 20 % des mains : il a presque toujours du solide.'],['Il relance au CO, au bouton ou en petite blinde','Large','28 à 46 % des mains : il a souvent peu de chose.'])
  +yP('Contre un relanceur serré, vous jouez peu. Contre un large, vous vous défendez davantage.')],
 ['Contre un serré : les quatre grandes',yOp('AA, KK, QQ, AK','On sur-relance toujours, à toutes les places')+fqVF('E','IP')
  +yP('Assis après lui, on paie aussi les autres paires, AQ, et les belles assorties : ATs, AJs, KJs, KQs, QJs, JTs, T9s, 98s.')
  +yMen('partez de ce que vous savez déjà',yP('C’est la liste d’ouverture d’UTG, <b>moins les plus fragiles</b> : on enlève les as assortis de A9s à A2s, KTs, QTs, AJo et KQo. Il reste A5s et A4s, pour une raison bien précise que l’on voit plus bas.'))],
 ['Contre un large : 10 et dame',yOp('TT et mieux · AQ et mieux','On sur-relance')+fqVF('L','IP')
  +yP('Il ouvre deux ou trois fois plus de mains : vos paires de 10 et de valets, et AQ, sont maintenant devant. On paie avec 22 à 99, AJ, KQ, et les assorties qui se suivent.')],
 ['En petite blinde : sur-relancer ou jeter',yP('Vous parlerez en premier après le flop, et la grosse blinde peut encore entrer. Payer est donc rarement une bonne idée.')+fqVF('L','SB')
  +yOp('99 et mieux · ATs et mieux · AJo et mieux · KQ','Contre un large : on sur-relance, on ne paie jamais')
  +yP('Contre un serré, une petite exception : JJ, TT, 99, AQs, AJs et KQs peuvent payer.')],
 ['En grosse blinde : la place où l’on paie le plus',yP('Vous avez déjà mis 1 BB. Pour une ouverture à 2,5 BB, il ne manque que 1,5 BB :')
  +ySt([['Le pot avant votre paiement','2,5 + 0,5 + 1 = 4 BB','Sa relance, la petite blinde, votre blinde.'],['Ce que vous ajoutez','1,5 BB'],['Votre prix','1,5 ÷ (4 + 1,5) = 27 %','Il suffit de gagner un peu plus d’une fois sur quatre.']])
  +fqVF('L','BB')+yMen('contre un large',yP('On joue <b>tous les as, tous les rois assortis, toutes les dames assorties</b>, et la plupart des cartes proches. Contre un serré, réduisez : les paires, les as assortis, les assorties à partir de K9, Q9, J9, T8, les suites, et les belles dépareillées : AQ, AJ, KQ, KJ, QJ.'))],
 ['Pourquoi A5s, et pas A9s ?',yP('Sur-relancer seulement avec les quatre grandes serait trop facile à lire. On ajoute donc quelques <b>bluffs</b>. Les meilleurs sont A5s et A4s :')
  +yUl(['<b>Votre as en retire un aux autres.</b> Il reste trois as au lieu de quatre : l’adversaire a deux fois moins souvent AA, et moins souvent AK.','<b>S’il paie, vous n’êtes pas perdu.</b> A5s peut faire la plus haute couleur, et une quinte avec 2, 3, 4.','<b>Vous ne gâchez rien.</b> A5s est trop faible pour payer, alors que AQs gagne déjà de l’argent en payant.'])],
 ['Si l’on vous sur-relance',yTb(['Votre main','Réponse'],[['AA, KK, QQ, AK','Relancer encore, prêt à tout miser'],['A5s, A4s','Relancer encore en bluff, de temps en temps'],['JJ, TT','Payer'],['AQs, AJs, KQs, QJs, JTs','Payer si vous parlez en dernier, sinon jeter'],['Le reste','Jeter']])
  +yP('Les quatre grandes reviennent toujours. C’est <b>la</b> liste à savoir par cœur.')],
 ['Des joueurs ont seulement payé la blinde',yP('On les appelle des <b>limpeurs</b>. Ils ont en général des mains moyennes : c’est une bonne nouvelle.')+yOp('3 BB + 1 BB par joueur déjà entré','Un limpeur : 4 BB. Deux limpeurs : 5 BB.')
  +yP('Faites-le avec le haut de votre tableau, environ six mains sur dix de celles que vous ouvririez. Au CO, au bouton et en petite blinde, payez la blinde avec les petites paires et les suites assorties : si vous touchez, plusieurs joueurs vous paieront.')]],
 tb:{l:[['Qui a relancé ?','UTG ou HJ : serré. Après : large.'],['Ma main est-elle dans les quatre grandes ?','Oui : je sur-relance, toujours.'],['Contre un large, TT ou AQ ?','Je sur-relance aussi.'],['Suis-je en petite blinde ?','Je ne paie pas.'],['Sinon','Je paie si ma main est belle et que je parle après lui. Je jette le reste.']]},
 err:[['Payer AJo contre UTG.','Il a AQ, AK ou une grosse paire bien trop souvent.'],['Payer en petite blinde « parce que c’est moitié prix ».','Vous jouerez tout le coup en parlant le premier.'],['Défendre toutes ses grosses blindes.','27 % de chances paraissent faciles à trouver, mais sans position vous n’en réalisez pas toujours la totalité.']],
 coeur:FQCO2.concat([['Contre des limpeurs','3 BB + 1 BB par joueur entré'],['Prix de la grosse blinde face à 2,5 BB','27 %']]),
 comp:['Ce n’est pas votre main qui change, ce sont celles d’en face.','Un bon bluff bloque les meilleures mains adverses et garde une chance de s’améliorer.'],sans:['La liste complète de la grosse blinde contre un large : retenez l’idée, la fiche fait le reste.'],
 nx:'Avant le flop, tout est en place. Une fois le flop tombé, il faut savoir lire un prix.',
 quiz:{1:[Qc('Quelles sont « les quatre grandes » ?','AA, KK, QQ, AK',['AA, KK, QQ, JJ','AA, KK, AK, AQ'],'On les sur-relance toujours.',2),Qc('Qui relance avec les mains les plus fortes ?','UTG',['Le bouton','La petite blinde'],'15 % des mains contre 46 % au bouton.',1),fqqVs(2,['E'])],
  2:[fqqVs(2,['E']),fqqVs(3,['L']),fqq3(7),fqqVs(3),()=>{const n=rint(1,3);return Qn(`<p><b>${n}</b> joueur${n>1?'s ont':' a'} simplement payé la blinde. Vous avez AQ. À combien de BB relancez-vous ?</p>`,3+n,`3 + ${n} = <b>${3+n} BB</b>.`,0,8)}],
  3:[fqqMix(2),fqqMix(3),fqq3(7),Qc('Pourquoi A5s fait-elle un meilleur bluff que 72o ?','Elle bloque AA et AK, et peut s’améliorer si l’on est payé',['Elle est plus forte que QQ','Elle est plus facile à jeter'],'Bloquer, et garder une chance.',6)]},
 go:go(['Voir ces tableaux','fiche:pktag'],['Quiz','fiche:quiz'],['Fiche : le 3-bet','tuto:pk3bet'])});

add('p26',
{id:'p2s',t:'Les autres méthodes : ce qui change dans les mains',min:11,need:[['p2a','Le TAG, place par place'],['p2r','Face à une relance'],['p17','VPIP et PFR']],lead:'LAG, ABC, GTO, exploitant, tapis court, roc : ces noms impressionnent. Pour les mains de départ, chacun se résume à une seule différence avec le TAG.',
 obj:['Dire en une phrase ce que chaque méthode change.','Choisir celle qui vous convient.','Reconnaître les styles perdants à leur façon d’entrer.'],
 s:()=>[
 ['D’abord, la carte',yTb(['Méthode','Mains à ouvrir','Ce qui change'],[['<b>TAG</b>','15 à 46 % selon la place','la base'],['<b>ABC</b>','les mêmes','aucun bluff'],['<b>GTO</b>','les mêmes','des bluffs, une partie du temps'],['<b>Exploitant</b>','les mêmes au départ','s’adapte à chaque adversaire'],['<b>LAG</b>','20 à 54 %','le TAG avancé d’une place'],['<b>Tapis court</b>','les mêmes, puis tout ou rien','sous 13 BB : tout miser ou jeter'],['<b>Roc</b>','7 %, partout','ne regarde pas sa place']])
  +yP('Quatre méthodes sur sept ouvrent donc <b>exactement</b> les mêmes mains. Apprendre le TAG, c’est déjà les connaître presque toutes.')],
 ['LAG : avancez d’une place',yP('LAG vient de <i>loose-aggressive</i>, large-agressif. Il relance davantage de mains.')
  +yOp('en UTG, les mains du HJ · au HJ, celles du CO · au CO, celles du bouton','Et 54 % des mains au bouton')+fqF('UTG','Le LAG en UTG : c’est le tableau du TAG au HJ.','pklag')
  +yMen('imaginez un joueur de moins',yP('Pour jouer LAG, faites comme si un joueur derrière vous venait de quitter la table.'))
  +yWhy('Est-ce mieux ?',yP('Dans nos simulations de 20 000 mains, LAG et TAG gagnent autant, à la marge d’erreur près. Mais les gains et les pertes du LAG varient plus fort, et il se retrouve plus souvent au flop avec une main moyenne. À essayer quand le TAG est devenu facile.'))],
 ['ABC : le TAG sans bluff',yP('Mêmes ouvertures. Face à une relance, on enlève les bluffs : A5s et A4s ne sur-relancent plus. Contre des joueurs qui paient tout, c’est même préférable : on ne bluffe pas quelqu’un qui ne jette jamais.')],
 ['GTO : parfois oui, parfois non',yP('GTO signifie <i>game theory optimal</i>, le jeu d’équilibre. L’idée : ne jamais être prévisible. Avec A5s, il sur-relance <b>sept fois sur dix</b>, et jette ou paie sinon.')
  +yMen('la trotteuse',yP('Comment jouer au hasard, de tête ? Regardez une montre. Trotteuse entre 0 et 42 secondes : je sur-relance. Après : non. 42 sur 60, cela fait bien 70 %.'))
  +yP('Les ouvertures sont celles du TAG : ici, « GTO » est une version simplifiée. Les logiciels spécialisés calculent des tableaux un peu différents pour chaque situation.')],
 ['Exploitant : on s’adapte',yTb(['L’adversaire…','Vous…'],[['relance plus de 28 % des mains','payez et sur-relancez plus large'],['ne relance que de très belles mains','jetez vos mains moyennes'],['jette toujours sa grosse blinde','ouvrez encore plus au bouton'],['paie tout','ne bluffez plus, misez cher vos bonnes mains']])+yP('Sans information sur lui, revenez au TAG. S’écarter sans raison, c’est se tromper.')],
 ['Tapis court : sous 13 BB, tout ou rien',yP('Avec 10 BB, relancer à 2,5 BB engage déjà un quart de votre tapis. Autant tout mettre : les autres doivent alors tout risquer, eux aussi.')
  +yBa(FQP.map(p=>{const x=pkPushPct(10,FQB[p],p);return[FQN[p].replace('Petite blinde','SB'),x*100,fm(x*100,0)+' %']}))+yP('Part des mains avec lesquelles l’application mise tout, à 10 BB. Le calcul est exact en petite blinde. Aux autres places, ce sont des valeurs approchées et prudentes : un logiciel d’équilibre miserait tout un peu plus souvent.')
  +yP('Au-dessus de 13 BB, on garde le tableau du TAG.')],
 ['Le roc, et ceux qu’il faut reconnaître',yTb(['Style','Mains jouées','Mains relancées','Votre réponse'],[['Roc','10 %','7 %','volez ses blindes, partez s’il relance'],['Payeur','55 %','5 %','ne bluffez pas, misez cher'],['Limpeur','32 %','6 %','relancez-le'],['Maniaque','62 %','50 %','attendez une bonne main, laissez-le miser']])
  +yP('Leur point commun : ils jouent <b>les mêmes mains à toutes les places</b>. C’est cela, plus que leurs cartes, qui leur coûte de l’argent.')]],
 tb:{l:[['Par défaut','TAG.'],['Table très facile, on me paie tout','ABC : j’enlève les bluffs.'],['Table qui jette trop','LAG : j’avance d’une place.'],['Moins de 13 BB','Tout miser ou jeter.']]},
 err:[['Passer au LAG parce que l’on s’ennuie.','On n’élargit pas pour se distraire, mais parce que la table jette trop.'],['Mélanger deux méthodes dans la même soirée, sans le décider.','Choisissez avant de vous asseoir, et changez pour une raison précise.']],
 coeur:[['ABC','TAG sans bluff'],['LAG','TAG avancé d’une place'],['GTO','TAG avec des bluffs 7 fois sur 10'],['Exploitant','TAG adapté à l’adversaire'],['Tapis court','Sous 13 BB : tout miser ou jeter'],['Roc','7 % des mains, partout']],
 comp:['Toutes les bonnes méthodes tiennent compte de la place. Aucune mauvaise ne le fait.'],sans:['Les pourcentages exacts de chaque style.'],
 nx:'Le niveau suivant apprend à deviner les mains adverses, à partir de ces mêmes tableaux.',
 quiz:{1:[Qc('Que faut-il changer au TAG pour jouer LAG ?','Prendre le tableau de la place suivante',['Ne garder que les paires','Payer au lieu de relancer'],'On avance d’une place.',2),Qc('L’ABC, c’est le TAG…','sans les bluffs',['avec plus de mains','sans relancer'],'Mêmes ouvertures, aucun bluff.',3),fqqMeth(1)],2:[fqqMeth(2),fqqMeth(7),fqqMeth(1),fqqOpen({m:'pklag',pos:['UTG','HJ','CO'],part:2})],3:[fqqMeth(2),fqqOpen({m:'pklag',pos:['UTG','HJ','CO','SB'],part:2}),fqqMeth(6)]},
 go:go(['Comparer sur la fiche','fiche:pklag'],['Tester dans le Labo','#labo'])});
const lk=(id,...l)=>{for(const g of LEARN.p)for(const x of g.L)if(x.id===id)x.go=[...l,...(x.go||[])]};
lk('p16',['La fiche des mains','pktool:fiche']);lk('p27',['Voir les tableaux','pktool:fiche']);lk('p36',['Les mains de chaque style','fiche:pkfish'])}
