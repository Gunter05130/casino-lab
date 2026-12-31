/* ===================================================================
   POKER : coach de table (1/2) — calculs d'une décision
   Tout part de ce qu'un joueur peut savoir : ses cartes, le board, les mises et les statistiques observées.
   =================================================================== */
const cp=(x,d=0)=>fm(x*100,d)+'\u00a0%';
/* chance qu'une main adverse continue face à une mise de s × pot : niveau de main, taille, profil observé
   (coefficients relevés sur les décisions des bots de l'application) */
const coAdj=st=>{const t=pkTypeOf(st);return t==='calling station'?-.14:t==='passif'?-.12:t==='roc (très serré)'?.06:0};
function coCont(L,s,a){const x=s-.33,f=L<.8?.5+.27*x+a:L<1?.17+.55*x+a:L<1.5?.12+.28*x+a:L<2?.06+a/3:.02+.03*x;return 1-Math.max(.01,Math.min(.95,f))}
/* préflop : part de sa range avec laquelle un joueur continue face à une relance à « to » */
function coContPre(H,j,to){const q=H.ps[j],st=pkStatOf(H.T,q),v=st?st.vpip:.28,big=Math.min(1.25,Math.sqrt((H.nR?3*H.cur:3*H.bb)/Math.max(H.bb,to)));
  if(H.agg===j)return Math.max(.2,Math.min(.95,.5*big-coAdj(st)*1.2));
  if(H.nR===0&&q.acts[0].includes('c'))return Math.max(.2,Math.min(.95,.62*big-coAdj(st)*1.2));
  if(H.nR>0)return Math.max(.03,Math.min(.6,(q.acts[0].includes('c')?.45:v*.3)*big));
  return Math.max(.06,Math.min(.75,(v*.8+(q.pos==='BB'?.14:0))*big))}
/* range adverse pondérée, combinaison par combinaison */
function coRange(H,j,dead){const w=pkOppRange(H,j),a=H.street?pkNeedOf(H,j):null,b=H.board,L=[];let tot=0,raw=0;
  for(let i=0;i<169;i++){if(!w[i])continue;for(const h of PKCOMBOS[i]){if(b.includes(h[0])||b.includes(h[1]))continue;const lv=b.length>=3?pkLevel(h,b):1,x=w[i]*(a?(lv>=a.need?1:a.bl):1);raw+=x;if(dead.has(h[0])||dead.has(h[1]))continue;L.push({h,i,lv,w:x,e:0,now:0});tot+=x}}
  return{j,p:H.ps[j],st:pkStatOf(H.T,H.ps[j]),w,a,L,tot,raw,pct:pkRangePct(w)}}
/* équité du joueur contre chaque combinaison (exacte au turn et à la river, tirages répartis au flop) */
function coEqEach(hole,b,R){const L=R.L,live=[];const used=new Set([...hole,...b]);for(let c=0;c<52;c++)if(!used.has(c))live.push(c);
  if(b.length<3){const c=pkCls(hole[0],hole[1]);for(const x of L)x.e=pkEqHH(c,x.i);return}
  const run=[];if(b.length===5)run.push([]);else if(b.length===4)live.forEach(c=>run.push([c]));else{for(let x=0;x<live.length;x++)for(let y=x+1;y<live.length;y++)run.push([live[x],live[y]]);pkShuffle(run,Math.random)}
  const B=run.map(r=>[...b,...r]),me=B.map(z=>pkEval7(hole,z)),now=pkEval7(hole,b),per=b.length===3?Math.max(24,Math.ceil(26000/Math.max(1,L.length))):run.length;let k=0;
  for(const x of L){let s=0,n=0;for(let t=0;t<per&&t<run.length;t++){const q=(k+t)%run.length,r=run[q];if(r.length&&(r[0]===x.h[0]||r[0]===x.h[1]||r[1]===x.h[0]||r[1]===x.h[1]))continue;const o=pkEval7(x.h,B[q]);s+=me[q]>o?1:me[q]===o?.5:0;n++}
    k+=b.length===3?per:0;x.e=n?s/n:.5;const o=pkEval7(x.h,b);x.now=now>o?1:now===o?.5:0}}
const coAvg=(L,f,g)=>{let s=0,n=0;for(const x of L){const w=g?x.w*g(x):x.w;s+=w*f(x);n+=w}return n?s/n:0};
/* outs contre la range : parmi les mains qui nous battent, quelle carte nous fait passer devant ? */
function coOuts(hole,b,R){const used=new Set([...hole,...b]),bad=R.L.filter(x=>x.now===0),cat=pkEval7(hole,b)>>20,o={clean:[],dirty:[],fake:[],risk:0};let rs=0,rn=0;
  for(let c=0;c<52;c++){if(used.has(c))continue;const B=[...b,c],v=pkEval7(hole,B);let s=0,n=0;for(const x of bad){if(x.h[0]===c||x.h[1]===c)continue;const q=pkEval7(x.h,B);s+=x.w*(v>q?1:v===q?.5:0);n+=x.w}
    const a=n?s/n:0;if(a>=.8)o.clean.push(c);else if(a>=.45)o.dirty.push(c);else if((v>>20)>cat&&(v>>20)>(B.length===5?pkEval(B,5)>>20:0)&&!pkBoardPairUp(b,c))o.fake.push(c);if(a>=.45){rs+=1-a;rn++}}
  o.adj=o.clean.length+o.dirty.length/2;o.risk=rn?rs/rn:0;return o}
/* part de l'équité réellement encaissée quand il reste des mises à jouer (repères usuels, préflop) */
/* détail : [ce qui compte, points, pourquoi] ; la somme donne la part encaissée, plafonnée à 105 % */
function coRealL(H,i,agg){const k=PKCL[pkCls(...H.ps[i].hole)],ip=agg>=0&&pkPosRel(H,i,agg),l=[k.t==='p'?(k.hi>=8?['Grosse paire',1,'Déjà forte sans aucune aide : vous l’abandonnez rarement.']:['Petite ou moyenne paire',.88,'Souvent dépassée par une carte plus haute au flop : vous l’abandonnez parfois alors qu’elle était encore devant.']):k.t==='s'?['Deux cartes assorties',.92,'La possibilité d’une couleur vous permet de rester plus souvent dans le coup.']:['Deux cartes dépareillées',.78,'Elles touchent rarement une main solide. Vous abandonnez souvent, y compris des coups que vous auriez gagnés.']];
  if(k.hi-k.lo<=2&&k.lo>=3)l.push(['Cartes proches l’une de l’autre',.04,'Elles forment plus facilement une quinte.']);
  if(k.hi===12&&k.lo>=9)l.push(['As avec une grosse carte',.1,'Quand l’as ou l’autre carte tombe, vous avez souvent la meilleure paire.']);
  l.push(ip?['Vous parlez après le relanceur',.08,'Vous voyez ce qu’il fait avant de décider. Vous abandonnez moins à tort.']:['Vous ne parlez pas en dernier',-.06,'Vous décidez sans savoir ce qui va suivre. Il pourra vous faire abandonner une main gagnante.']);return l}
const coReal=(H,i,agg)=>Math.min(1.05,coRealL(H,i,agg).reduce((s,x)=>s+x[1],0));
/* la même estimation, de tête : échelle de mains, ajustement, adversaires, part encaissée */
const COLAD=[[70,'Paire de dix ou mieux'],[60,'As-roi, as-dame'],[50,'Paire de six à neuf, as-valet, as-dix'],[40,'Petite paire, as faible, deux cartes de dix à roi'],[35,'Autres mains assorties'],[30,'Tout le reste']];
const coLad=k=>k.t==='p'?(k.hi>=8?0:k.hi>=4?2:3):k.hi===12?(k.lo>=10?1:k.lo>=8?2:3):k.lo>=8?3:k.t==='s'?4:5;
function coTeteC(k,pct,n,ip){const g=coLad(k),b=COLAD[g][0],adj=pct<.1?(b>=50?-10:-5):pct>.3?5:0,m=n<2?1:n===2?2/3:.5,soft=k.t!=='o'||(k.hi===12&&k.lo>=9),r=soft?(ip?1:.9):(ip?.9:.75);return{g,b,adj,n,m,r,soft,ip,raw:(b+adj)*m,est:(b+adj)*m*r}}
/* application à la main en cours : lignes [intitulé, raison, résultat après cette étape] */
function coTete(X){const T=coTeteC(PKCL[X.cls],X.R.pct,X.n,X.H.agg>=0&&pkPosRel(X.H,X.i,X.H.agg)),n0=x=>fm(x,0),l=[[ceLab(PKCL[X.cls]),`Marche « ${COLAD[T.g][1].toLowerCase()} »`,n0(T.b)]];let v=T.b;
  if(T.adj){v+=T.adj;l.push([T.adj<0?'Relanceur très serré':'Relanceur très large',`${sg(T.adj,0)} points`,n0(v)])}
  if(T.n>1){v*=T.m;l.push([`${T.n} adversaires`,T.n===2?'On garde les deux tiers':'On garde la moitié',n0(v)])}
  if(!X.allin){v*=T.r;l.push([`${T.soft?'Main facile à jouer':'Cartes dépareillées'}, ${T.ip?'vous parlez après lui':'vous ne parlez pas en dernier'}`,T.r===1?'On garde tout':T.r===.9?'On enlève un dixième':'On enlève un quart',n0(v)])}
  return{l,est:v}}
function coCtx(H,oppSel){const i=H.heroI,p=H.ps[i],o=pkOpts(H,i),b=H.board,dead=new Set(p.hole),st=H.street;
  const X={H,i,p,o,b,st,bb:H.bb,hole:p.hole,cls:pkCls(...p.hole),pos:p.pos,P:o.pot,C:o.toCall,F:o.pot+o.toCall,need:o.toCall?o.toCall/(o.pot+o.toCall):0};
  X.opps=H.ps.map((q,j)=>j).filter(j=>j!==i&&!H.ps[j].fold).map(j=>coRange(H,j,dead));X.n=X.opps.length;
  const ag=st===0?H.agg:H.hist.filter(h=>h.st===st&&(h.a==='b'||h.a==='r')&&h.i!==i).map(h=>h.i).pop();
  X.R=X.opps.find(r=>r.j===oppSel)||X.opps.find(r=>r.j===(ag??-1))||X.opps.find(r=>r.j===H.agg)||X.opps.slice().sort((x,y)=>x.pct-y.pct)[0];
  for(const r of X.opps)coEqEach(p.hole,b,r);X.eqHU=coAvg(X.R.L,x=>x.e);
  X.eq=X.n===1?X.eqHU:st?pkHeroEq(H,i,6000).eq:pkEquity([p.hole,...X.opps.map(r=>({w:r.w}))],[],5000).eq[0];
  X.eqRnd=st?pkEquity([p.hole,null],b,3000).eq[0]:pkEqVsRange(X.cls,new Float32Array(169).fill(1));
  const rest=X.opps.filter(r=>r.p.st>0).length;X.allin=X.C>0&&(p.st<=X.C||!rest);X.effR=Math.max(0,Math.min(p.st-X.C,Math.max(0,...X.opps.map(r=>r.p.st))));
  X.spr=Math.min(p.st,Math.max(...X.opps.map(r=>r.p.st+r.p.bet)))/Math.max(1,X.P);
  X.real=st===0&&X.C&&!X.allin?coReal(H,i,H.agg):1;X.eqU=Math.min(1,X.eq*X.real);X.mar=X.eqU-X.need;X.ev=X.mar*X.F;
  if(st){X.made=pkEval7(p.hole,b);X.dr=pkDraws(p.hole,b);X.tx=pkTexture(b);X.behind=coAvg(X.R.L,x=>x.now===0?1:0);X.ahead=coAvg(X.R.L,x=>x.now===1?1:0)}
  X.unseen=52-2-b.length;
  if(st===1||st===2){X.outs=coOuts(p.hole,b,X.R);X.draw=X.behind>=.35&&X.outs.adj>=2;X.p1=X.outs.adj/X.unseen;X.p2=st===1?1-(1-X.p1)*(1-Math.min(1,X.outs.adj/(X.unseen-1))):X.p1;X.pT=X.allin&&st===1?X.p2:X.p1}
  /* dernière mise adverse : risque pris et pot visé */
  const hi=H.hist,ks=hi.map((h,k)=>k).filter(k=>hi[k].st===st&&(hi[k].a==='b'||hi[k].a==='r')&&hi[k].i!==i),kk=ks[ks.length-1];
  if(st&&X.C&&kk!=null){const pot0=hi[kk-1].pot;X.agR=hi[kk].pot-pot0;X.agP=pot0;X.agI=hi[kk].i;X.mdf=pot0/(pot0+X.agR)}
  X.canBet=o.canR&&X.opps.every(r=>r.p.st>0);return X}
/* effet d'une mise (ou relance) à « to » : abandons, équité quand on est payé, espérance sur ce tour */
function coBet(X,to){const {H,p,P}=X,most=Math.max(...X.opps.map(r=>r.p.bet+r.p.st)),t=Math.min(to,most),risk=t-p.bet,s=(t-H.cur)/Math.max(1,P+X.C);let f=1;const M=X.R;
  let g=null;if(X.st){for(const r of X.opps){const a=coAdj(r.st);f*=1-coAvg(r.L,x=>coCont(x.lv,s,a))}const a=coAdj(M.st);g=x=>coCont(x.lv,s,a)}
  else{pkRankInit();for(const r of X.opps)f*=1-coContPre(H,r.j,t);const lim=coContPre(H,M.j,t),ord=M.L.slice().sort((x,y)=>PKRANKPOS[x.i]-PKRANKPOS[y.i]);let n=0;const keep=new Set();for(const x of ord){if(n>=lim*M.tot)break;keep.add(x);n+=x.w}g=x=>keep.has(x)?1:0}
  const eC=coAvg(M.L,x=>x.e,g),add=Math.max(0,Math.min(t,M.p.bet+M.p.st)-M.p.bet),pot=P+risk+add,called=eC*pot-risk;
  return{to:t,risk,s,f,eC,pot,add,called,ev:f*P+(1-f)*called,be:risk/(risk+P),seuil:called>=0?0:-called/(P-called)}}
const coTo=(X,fr)=>Math.round(Math.max(X.o.minTo,Math.min(X.o.maxTo,X.H.cur+fr*(X.P+X.C))));
