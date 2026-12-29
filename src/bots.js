/* ================= BOTS : adversaires à la table (roulette et blackjack) ================= */
const BOT_NAMES=[['Léa','#e07a5f',1],['Marco','#3d85c6',0],['Inès','#8e6cc0',1],['Hugo','#2a9d8f',0],['Zoé','#c99a10',1]];
const BOT_PR={
 r:{prudent:'Prudente (mise fixe)',martingale:'Martingale',fibonacci:'Fibonacci',dalembert:'D’Alembert « le retard »',tendance:'Suit la tendance',audace:'Audacieuse (bold play)',stratege:'Stratège de tournoi'},
 b:{basique:'Stratégie de base',compteur:'Compteur Hi-Lo',martingale:'Martingale',novice:'Novice (ne saute jamais)',imitateur:'Imite le croupier',stratege:'Stratège de tournoi'}};
const BOT_TXT={
 r:{prudent:'2 unités sur une chance simple, toujours.',martingale:'Double après chaque perte pour tout récupérer d’un coup.',fibonacci:'Avance d’un cran de la suite après une perte, recule de deux après un gain.',
  dalembert:'Joue la couleur absente depuis le plus longtemps et ajoute une unité après chaque perte (croit au « retard », qui n’existe pas).',
  tendance:'Rejoue la dernière couleur sortie et le numéro le plus sorti récemment.',audace:'Bold play : mise juste ce qu’il faut pour doubler son tapis (ou dépasser le meneur en tournoi), la façon la plus probable d’atteindre un objectif.',
  stratege:'Petites mises au début ; en fin de tournoi, choisit la mise qui maximise sa probabilité de finir devant, en lisant les mises des autres.'},
 b:{basique:'Mise fixe et stratégie de base parfaite.',compteur:'Compte les cartes (Hi-Lo), mise de 1 à 8 unités selon le true count, applique les déviations Illustrious 18.',
  martingale:'Stratégie de base, mais double sa mise après chaque perte.',novice:'Ne tire jamais au-dessus de 11 : il ne saute jamais, mais perd beaucoup plus.',
  imitateur:'Joue comme le croupier : tire jusqu’à 17.',stratege:'Stratégie de base ; en fin de tournoi, ajuste sa mise et double plus souvent selon son retard sur le meneur.'}};
const BOT_DEF={r:[['prudent',false],['martingale',false],['stratege',true]],b:[['basique',false],['compteur',true],['stratege',true]]};
const SIDES=['rouge','noir','pair','impair','manque','passe'];
const FIBS=[1,1,2,3,5,8,13,21,34,55,89,144,233,377,610,987];
const SWITCH={r:['prudent','martingale','fibonacci','dalembert','tendance'],b:['basique','martingale','novice','imitateur']};
const BT={r:null,b:null};
const btCfgDef=g=>({mode:'tournoi',N:g==='r'?30:20,S:1000,k:3,list:BOT_DEF[g].map(([p,a])=>({p,a})).concat(g==='r'?[['dalembert',true],['tendance',false]].map(([p,a])=>({p,a})):[['novice',true],['imitateur',false]].map(([p,a])=>({p,a})))});
function btLoad(){for(const g of ['r','b']){const T=store.get('bots_'+g,null);BT[g]=T&&T.cfg?T:{on:false,cfg:btCfgDef(g),bots:[],round:0,pNet:0,ended:false}}}
const btSave=g=>store.set('bots_'+g,BT[g]);
const btLive=g=>BT[g]&&BT[g].on&&!BT[g].ended;
function btCap(g){const T=BT[g];return btLive(g)&&T.cfg.mode==='tournoi'?Math.max(0,T.cfg.S+T.pNet):Infinity}
function btNewBot(g,i,p,a,S){const [name,col,f]=BOT_NAMES[i];return{i,name,col,f,prof:p,cur:p,adapt:!!a,stack:S,peak:S,net:0,mem:{u:Math.max(1,Math.round(S/100)),side:SIDES[i%6],r20:[]},bets:[],last:null,th:'J’attends le premier tour.',tag:'',out:'',hands:[],res:'',hNet:0}}
function btStart(g){const T=BT[g],c=T.cfg;T.on=true;T.round=0;T.rot=Math.floor(Math.random()*60);T.pNet=0;T.ended=false;T.res=null;
  T.bots=c.list.slice(0,c.k).map((x,i)=>btNewBot(g,i,x.p,x.a,c.S));btSave(g);btRender(g)}
function btStop(g){BT[g].on=false;BT[g].bots=[];btSave(g);btRender(g);if(g==='b'&&typeof bjRender==='function')bjRender()}
const bdesc=bets=>bets&&bets.length?bets.map(x=>`${fm(x.amt)} sur ${betDef(x.k).label}`).join(' + '):'ne mise pas';
const sumAmt=bets=>bets.reduce((s,x)=>s+x.amt,0);
/* vecteur des gains nets sur les 37 numéros */
function netVec(bets,P){const v=new Float64Array(37);for(const x of bets||[]){const d=betDef(x.k);for(let n=0;n<37;n++)v[n]+=d.m[n]?x.amt*d.pay:(n===0&&P&&d.simple?-x.amt/2:-x.amt)}return v}
/* joueurs de la table vus par un bot : vous + les bots */
function btPlayers(g,T,youBets,youStake){const L=[{id:'you',name:'vous',stack:T.cfg.S+T.pNet,bets:youBets,stake:youStake,last:T.youLast||null}];
  for(const b of T.bots)L.push({id:b.i,name:b.name,stack:b.stack,bets:b.decided?b.bets:null,stake:b.decided?b.stake:null,last:b.last,out:!!b.out});return L}
function btTop(c,b){const o=c.players.filter(p=>p.id!==b.i&&!p.out);if(!o.length)return null;return o.reduce((a,p)=>p.stack>a.stack?p:a)}
/* ordre de parole : bots fixes d'abord, puis bots adaptatifs dans un ordre qui tourne à chaque tour (comme le bouton d'un tournoi) */
function btOrder(L,r){const f=L.filter(b=>!b.adapt),a=L.filter(b=>b.adapt),k=a.length?r%a.length:0;return f.concat(a.slice(k),a.slice(0,k))}
const btLate=(c)=>c.mode==='tournoi'&&c.N-c.round<=Math.max(2,Math.ceil(c.N*.2));

/* ---------- roulette : décision d'un bot ---------- */
function rBase(b,c){const m=b.mem,u=m.u,side=m.side,lab=OUT[side].l;
  switch(b.cur){
  case 'martingale':{const a=m.mg||u;return[[{k:side,amt:a}],a>u?`Martingale : j’ai perdu, je double à ${fm(a)} sur ${lab} pour tout récupérer d’un coup.`:`Martingale : mise de base ${fm(a)} sur ${lab}.`]}
  case 'fibonacci':{const k=m.fk||0,a=FIBS[Math.min(k,FIBS.length-1)]*u;return[[{k:side,amt:a}],`Fibonacci, cran ${k+1} : ${fm(a)} sur ${lab}.`]}
  case 'dalembert':{const h=c.hist,since=col=>{for(let i=h.length-1;i>=0;i--)if(OUT[col].f(h[i]))return h.length-1-i;return h.length};
    const col=since('rouge')>=since('noir')?'rouge':'noir',s=since(col),a=(m.da||1)*u;
    return[[{k:col,amt:a}],`${OUT[col].l} n’est pas sorti depuis ${s} tour${s>1?'s':''} : je parie qu’il « doit » revenir (le cylindre n’a pas de mémoire, mais c’est mon style). Mise ${fm(a)}.`]}
  case 'tendance':{const h=c.hist.slice(-37),last=[...h].reverse().find(n=>n>0),col=last?(REDS.has(last)?'rouge':'noir'):'rouge';
    const f=new Array(37).fill(0);h.forEach(n=>f[n]++);let hot=h.length?h[h.length-1]:17;for(let n=0;n<37;n++)if(f[n]>f[hot])hot=n;
    return[[{k:col,amt:2*u},{k:String(hot),amt:u}],`Je suis la série : ${OUT[col].l} vient de sortir, je rejoue ${fm(2*u)} dessus, plus ${fm(u)} en plein sur le ${hot}${f[hot]>1?`, sorti ${f[hot]} fois sur les ${h.length} derniers tours`:''}.`]}
  case 'audace':{const top=c.mode==='tournoi'?btTop(c,b):null,tg=top&&top.stack>=b.stack?top.stack+1:2*c.S;
    if(b.stack>=tg){if(c.mode!=='tournoi')b.out='objectif atteint';return[[],`J’ai atteint mon objectif de ${fm(tg)} : je ne joue plus.`]}
    const a=Math.min(Math.floor(b.stack),Math.ceil(tg-b.stack));
    return[[{k:side,amt:a}],`Bold play : ${fm(a)} sur ${lab}, juste ce qu’il faut pour atteindre ${fm(tg)}. C’est la façon la plus probable d’y arriver, mais un seul coup peut me ruiner.`]}
  case 'prudent':return[[{k:side,amt:2*u}],`Mise fixe de ${fm(2*u)} sur ${lab}, quoi qu’il arrive.`];
  default:{const a=2*u;return[[{k:side,amt:a}],`Mise tranquille de ${fm(a)} sur ${lab}, j’observe la table.`]}}}
/* meilleure mise pour être devant « top » après ce tour : P(moi > lui) + ½ P(égalité) */
function rBest(b,c,top,oppBets,amounts){const P=c.P,st=b.stack,ov=netVec(oppBets,P),cov=new Uint8Array(37);
  for(const x of oppBets||[])for(const n of betDef(x.k).nums)cov[n]=1;
  const unc=[...Array(37).keys()].find(n=>n>0&&!cov[n]),cv=[...Array(37).keys()].find(n=>n>0&&cov[n]);
  const keys=[...SIDES,'d1','d2','d3','c1','c2','c3',...[unc,cv].filter(n=>n!=null).map(String)];
  const cands=[[[], 'none']];if(oppBets&&oppBets.length&&sumAmt(oppBets)<=st)cands.push([oppBets.map(x=>({k:x.k,amt:x.amt})),'mirror']);
  for(const k of keys){const p=betDef(k).pay;for(const a of new Set(amounts(p).map(a=>Math.floor(a)).filter(a=>a>=1&&a<=st)))cands.push([[{k,amt:a}],'bet'])}
  let best=null;for(const [bets,kind] of cands){const mv=netVec(bets,P);let s=0;for(let n=0;n<37;n++){const d=(st+mv[n])-(top.stack+ov[n]);s+=d>1e-9?1:Math.abs(d)<=1e-9?.5:0}
    const pr=s/37,tot=sumAmt(bets);if(!best||pr>best.pr+1e-9||(Math.abs(pr-best.pr)<=1e-9&&tot<best.tot))best={bets,kind,pr,tot}}
  return best}
function rAdapt(b,c,bets){const S=c.S,st=b.stack,m=b.mem,u=m.u;
  if(c.mode==='tournoi'){const top=btTop(c,b);if(!top)return null;const rem=c.N-c.round,late=btLate(c);
    const known=!!top.bets,opp=top.bets||top.last||[];const who=top.id==='you'?'vous':top.name;
    if(st>top.stack){const gap=st-top.stack;
      if(late){const r=rBest(b,c,top,opp,p=>[u,gap/2,gap/(p+1),st]);
        const why=r.kind==='none'?`je ne mise pas : même si ${known?`la mise de ${who} (${bdesc(opp)})`:`${who}`} passe, je resterais devant dans ${pc(r.pr)} des cas`:
          r.kind==='mirror'?`je copie exactement la mise de ${who} (${bdesc(opp)}) : quoi qu’il sorte, l’écart reste le même`:`je joue ${bdesc(r.bets)}`;
        return[r.bets,`Je mène de ${fm(gap)} sur ${who} avec ${rem} tour${rem>1?'s':''} à jouer : ${why}. Probabilité d’être encore devant après ce tour : ${pc(r.pr)}${known?'':' (estimée sur sa dernière mise)'}.`,'défend']}
      return[[{k:m.side,amt:u}],`Je suis en tête (${fm(gap)} d’avance sur ${who}) : je joue petit pour ne rien rendre.`,'prudence']}
    const need=top.stack-st+1;
    if(late){const r=rBest(b,c,top,opp,p=>[need/p,(need+sumAmt(opp)*2)/p,st,u]);
      return[r.bets,`Il reste ${rem} tour${rem>1?'s':''} et ${who} ${top.id==='you'?'avez':'a'} ${fm(need-1)} de plus que moi. Je joue ${bdesc(r.bets)}${opp.length?`, à l’opposé de ${bdesc(opp)}`:''} : c’est la mise qui me donne le plus de chances de passer devant (${pc(r.pr)}).`,'attaque']}
    if(need>.25*S)return[[{k:m.side,amt:Math.min(Math.floor(st),5*u)}],`Je suis à ${fm(need-1)} de ${who} : j’augmente mes mises pour créer de l’écart avant la fin.`,'pression'];
    return null}
  if(st>=1.5*S){b.out=`${b.f?'partie':'parti'} avec ${sg(st-S)}`;return[[],`J’ai gagné 50 % : je me lève de table avec mes gains. Rester ne ferait que rendre l’argent à la maison, en moyenne.`,'part']}
  if(st<=.25*S)return[[{k:m.side,amt:Math.max(1,Math.floor(st/50))}],`Il ne me reste que ${fm(st)} : mode survie, mises minimales.`,'survie'];
  const tot=sumAmt(bets);
  if((b.cur==='martingale'||b.cur==='fibonacci'||b.cur==='dalembert')&&tot>.15*st){m.mg=u;m.fk=0;m.da=1;
    return[[{k:m.side,amt:u}],`Ma progression demande ${fm(tot)}, plus de 15 % de ce qui me reste : je la coupe et j’accepte la perte.`,'coupe']}
  const s=m.r20.reduce((a,x)=>a+x,0);
  if(m.r20.length>=20&&s<-.1*S&&!(m.cool>0)&&SWITCH.r.includes(b.cur)){const L=SWITCH.r.filter(x=>x!==b.cur),nx=L[Math.floor(Math.random()*L.length)],old=b.cur;
    b.cur=nx;m.cool=25;m.mg=u;m.fk=0;m.da=1;m.r20=[];const [nb]=rBase(b,c);
    return[nb,`« ${BOT_PR.r[old]} » m’a coûté ${fm(-s)} sur 20 tours : je passe à « ${BOT_PR.r[nx]} ». (Changer de méthode ne change pas l’espérance, mais ça me rassure.)`,'change']}
  if(st>=1.25*S)return[bets.map(x=>({k:x.k,amt:Math.max(1,Math.floor(x.amt/2))})),`Je suis à ${sg(st-S)} : je divise mes mises par deux pour protéger le gain.`,'protège'];
  return null}
function rDecide(b,c){b.decided=true;if(b.out||b.stack<1){b.bets=[];if(!b.out&&b.stack<1){b.out=b.f?'ruinée':'ruiné';b.th='Je n’ai plus de jetons.'}return}
  let [bets,th]=rBase(b,c),tag='';
  if(b.adapt){const r=rAdapt(b,c,bets);if(r){[bets,th,tag]=r}}
  bets=bets.map(x=>({k:x.k,amt:Math.max(1,Math.round(x.amt))}));let tot=sumAmt(bets);
  if(tot>b.stack){const f=Math.floor(b.stack)/tot;bets=bets.map(x=>({k:x.k,amt:Math.floor(x.amt*f)})).filter(x=>x.amt>=1);th+=` Je n’ai plus que ${fm(b.stack)} : je mise ce qui me reste.`}
  b.bets=bets;b.th=th;b.tag=tag||(b.adapt?'':'fixe')}
function rAfter(b,net){const m=b.mem,u=m.u;b.stack=Math.round((b.stack+net)*100)/100;b.net+=net;b.peak=Math.max(b.peak,b.stack);b.lastNet=net;
  if(b.bets.length)b.last=b.bets;
  if(b.bets.length){if(b.cur==='martingale')m.mg=net>0?u:(m.mg||u)*2;
    if(b.cur==='fibonacci')m.fk=net>0?Math.max(0,(m.fk||0)-2):(m.fk||0)+1;
    if(b.cur==='dalembert')m.da=net>0?Math.max(1,(m.da||1)-1):(m.da||1)+1}
  m.r20.push(net);if(m.r20.length>20)m.r20.shift();if(m.cool>0)m.cool--}
/* un tour de roulette pour les bots (n est tiré avant mais les bots ne le voient pas) */
function rDecideAll(T,youBets,P,hist){const c={S:T.cfg.S,N:T.cfg.N,round:T.round,mode:T.cfg.mode,P,hist};
  for(const b of T.bots)b.decided=false;
  const order=btOrder(T.bots,T.round+(T.rot||0));
  for(const b of order){c.players=btPlayers('r',T,youBets);rDecide(b,c)}}
function rRoundCore(T,n,youBets,P,hist,pre){if(!pre)rDecideAll(T,youBets,P,hist);
  for(const b of T.bots)rAfter(b,b.bets.length?resolveR(b.bets,n,P):0)}
/* les bots posent leurs jetons pendant que la bille tourne (avant le résultat) */
function btPreR(youBets,P){const T=BT.r;if(!btLive('r'))return;rDecideAll(T,youBets,P,R0.hist.slice(-60));T.pre=true}
function btRoundR(n,youBets,P){const T=BT.r;if(!btLive('r'))return;
  rRoundCore(T,n,youBets,P,R0.hist.slice(0,-1).slice(-60),T.pre);T.pre=false;
  const yn=youBets.length?resolveR(youBets,n,P):0;T.pNet=Math.round((T.pNet+yn)*100)/100;if(youBets.length)T.youLast=youBets;T.youNet=yn;
  T.round++;btEndCheck('r');btSave('r');btRender('r')}

/* ---------- blackjack : mise et jeu d'un bot ---------- */
const bPlayMode=b=>b.cur==='compteur'?'dev':b.cur==='novice'&&!b.mem.learned?'nobust':b.cur==='imitateur'&&!b.mem.learned?'mimic':'basic';
function bDecide(b,c){b.decided=true;b.aggr=false;b.hands=[];b.ins=0;b.res='';b.hNet=0;
  if(b.out||b.stack<1){b.stake=0;if(!b.out&&b.stack<1){b.out=b.f?'ruinée':'ruiné';b.th='Je n’ai plus de jetons.'}return}
  const m=b.mem,u=m.u,S=c.S,st=b.stack,tc=c.tc;let a,th,tag='';
  switch(b.cur){
   case 'compteur':{const k=tc<2?1:tc<3?2:tc<4?4:8;a=k*u;th=`True count ${sg(tc,1)} : je mise ${k} unité${k>1?'s':''} (${fm(a)}).`;break}
   case 'martingale':{a=m.mg||u;th=a>u?`J’ai perdu : je double à ${fm(a)}.`:`Mise de base ${fm(a)}.`;break}
   case 'novice':th=m.learned?'J’applique maintenant la stratégie de base.':'Je ne tire jamais au-dessus de 11, comme ça je ne saute pas.';a=2*u;break;
   case 'imitateur':th=m.learned?'J’applique maintenant la stratégie de base.':'Je joue comme le croupier : je tire jusqu’à 17.';a=2*u;break;
   default:a=2*u;th=b.cur==='stratege'?`Mise tranquille de ${fm(a)}, j’observe la table.`:`Mise fixe de ${fm(a)}, stratégie de base.`}
  if(b.adapt){
    if(b.cur==='compteur'&&tc<=-1&&!(c.mode==='tournoi'&&btLate(c))){a=0;th=`Le sabot est défavorable (true count ${sg(tc,1)}) : je saute cette main, comme un vrai compteur.`;tag='attend'}
    else if(c.mode==='tournoi'){const top=btTop(c,b);if(top){const late=btLate(c),rem=c.N-c.round,who=top.id==='you'?'vous':top.name;
      if(st>top.stack){const gap=st-top.stack;
        if(late){const os=top.stake!=null?top.stake:(top.last||u);
          if(top.stake===0||gap>2.5*os){a=u;th=`Je mène de ${fm(gap)} sur ${who} : même un gros coup ne suffit pas à me rattraper, je mise le minimum.`}
          else{a=Math.min(st,os);th=`Je mène de ${fm(gap)} : je mise comme ${who} (${fm(os)}). Avec le même croupier, nos résultats bougent souvent ensemble et l’écart tient mieux.`}tag='défend'}
        else{a=u;th=`Je suis en tête (${fm(gap)} d’avance sur ${who}) : je joue petit.`;tag='prudence'}}
      else{const need=top.stack-st+1;
        if(late){a=Math.min(Math.floor(st),Math.max(u,Math.ceil(need/(rem>1?2:1))));b.aggr=true;tag='attaque';
          th=`Il reste ${rem} main${rem>1?'s':''} et ${who} ${top.id==='you'?'avez':'a'} ${fm(need-1)} de plus que moi : je mise ${fm(a)} et je doublerai dès que possible.`}
        else if(need>.25*S){a=Math.min(st,5*u);th=`Je suis à ${fm(need-1)} de ${who} : j’augmente mes mises.`;tag='pression'}}}}
    else{
      if(st>=1.5*S){b.out=`${b.f?'partie':'parti'} avec ${sg(st-S)}`;b.stake=0;b.th='J’ai gagné 50 % : je me lève de table avec mes gains.';b.tag='part';return}
      if(st<=.25*S){a=Math.max(1,Math.floor(st/50));th=`Il ne me reste que ${fm(st)} : mises minimales.`;tag='survie'}
      else if(b.cur==='martingale'&&a>.15*st){m.mg=u;a=u;th='La martingale devient trop chère : je la coupe et j’accepte la perte.';tag='coupe'}
      else if((b.cur==='novice'||b.cur==='imitateur')&&!m.learned&&(m.hands||0)>=25){m.learned=true;th='J’ai observé 25 mains : je passe à la stratégie de base, elle perd beaucoup moins.';tag='apprend'}
      else{const s=m.r20.reduce((x,y)=>x+y,0);
        if(m.r20.length>=20&&s<-.1*S&&!(m.cool>0)&&b.cur==='martingale'){b.cur='basique';m.cool=25;m.r20=[];a=2*u;th=`La martingale m’a coûté ${fm(-s)} sur 20 mains : je repasse en mise fixe.`;tag='change'}
        else if(st>=1.25*S){a=Math.max(1,Math.floor(a/2));th+=` Je suis à ${sg(st-S)} : je divise ma mise par deux.`;tag='protège'}}}}
  a=Math.min(Math.floor(st),Math.max(0,Math.round(a)));b.stake=a;b.th=th;b.tag=tag||(b.adapt?'':'fixe')}
function bbCommit(b){return b.hands.reduce((s,h)=>s+h.bet,0)+(b.ins||0)}
function bbDeal(){const T=BT.b;if(!btLive('b'))return;for(const b of T.bots){b.decided=false;b.hands=[];b.res='';b.hNet=0}
  const c={S:T.cfg.S,N:T.cfg.N,round:T.round,mode:T.cfg.mode,tc:bjTC()};
  const order=btOrder(T.bots,T.round+(T.rot||0));
  for(const b of order){c.players=btPlayers('b',T,null,BJ.stake);bDecide(b,c)}
  for(const b of T.bots)if(b.stake>0)b.hands=[{cards:[bjDraw(),bjDraw()],bet:b.stake,sp:false,done:false,surr:false}]}
function bbIns(){const T=BT.b;if(!btLive('b'))return;const tc=bjTC();
  for(const b of T.bots)if(b.hands.length&&b.cur==='compteur'&&tc>=3&&bbCommit(b)+b.hands[0].bet/2<=b.stack){b.ins=b.hands[0].bet/2;b.th+=` True count ${sg(tc,1)} : je prends l’assurance.`}}
function bbPlay(b){const R=BJ.rules,up=BJ.dealer[0].v;
  for(let i=0;i<b.hands.length;i++){const h=b.hands[i];
    while(!h.done){const cs=vals(h.cards),v=hv(cs);if(v.t>=21){h.done=true;break}
      const two=h.cards.length===2,free=b.stack-bbCommit(b)>=h.bet-1e-9;
      const o={dbl:two&&(!h.sp||R.das)&&free,split:two&&h.cards[0].v===h.cards[1].v&&b.hands.length<4&&free,surr:two&&!h.sp&&b.hands.length===1&&R.surr&&!R.enhc};
      let a=b.aggr&&o.dbl&&((!v.soft&&v.t>=8&&v.t<=11)||(v.soft&&v.t>=13&&v.t<=18))?'D':decide(bPlayMode(b),cs,up,o,R,bjTC());
      if((a==='D'&&!o.dbl)||(a==='P'&&!o.split)||(a==='R'&&!o.surr))a=v.t<17?'H':'S';
      if(a==='H')h.cards.push(bjDraw());else if(a==='S')h.done=true;
      else if(a==='D'){h.bet*=2;h.cards.push(bjDraw());h.done=true}
      else if(a==='R'){h.surr=true;h.done=true}
      else if(a==='P'){const c=h.cards.pop(),nh={cards:[c,bjDraw()],bet:h.bet,sp:true,done:false,surr:false};h.sp=true;h.cards.push(bjDraw());b.hands.splice(i+1,0,nh);if(c.v===11)h.done=nh.done=true}}}}
/* places autour de la table (0 = à gauche du croupier, 3 = vous) ; les bots à votre droite jouent avant vous, les autres après */
const BJSEAT=[1,5,0,6,2,4];
function bbPlayAll(part){if(!btLive('b'))return;BT.b.bots.forEach((b,i)=>{const s=BJSEAT[i];if(!part||(part==='first'&&s<3)||(part==='last'&&s>3))bbPlay(b)})}
const bbNat=(b,h)=>b.hands.length===1&&!h.sp&&h.cards.length===2&&hv(vals(h.cards)).t===21;
function bbLive(){if(!btLive('b'))return false;return BT.b.bots.some(b=>b.hands.some(h=>!h.surr&&!bbNat(b,h)&&hv(vals(h.cards)).t<=21))}
function bbSettle(){const T=BT.b;if(!btLive('b'))return;const R=BJ.rules,dv=hv(vals(BJ.dealer)),dBJ=BJ.dealer.length===2&&dv.t===21;
  for(const b of T.bots){let net=0;const rs=[];
    if(b.ins)net+=dBJ?2*b.ins:-b.ins;
    for(const h of b.hands){const t=hv(vals(h.cards)).t;
      if(h.surr){net-=h.bet/2;rs.push('abandon')}else if(bbNat(b,h)){net+=dBJ?0:h.bet*R.bjPay;rs.push(dBJ?'égalité':'blackjack !')}
      else if(dBJ){net-=h.bet;rs.push('perdu')}else if(t>21){net-=h.bet;rs.push('sauté')}else if(dv.t>21||t>dv.t){net+=h.bet;rs.push('gagné')}else if(t<dv.t){net-=h.bet;rs.push('perdu')}else rs.push('égalité')}
    b.hNet=net;b.res=rs.join(', ');const m=b.mem,u=m.u;
    if(b.hands.length){m.hands=(m.hands||0)+1;b.last=b.stake;if(b.cur==='martingale')m.mg=net>0?u:net<0?(m.mg||u)*2:(m.mg||u);m.r20.push(net);if(m.r20.length>20)m.r20.shift();if(m.cool>0)m.cool--}
    b.stack=Math.round((b.stack+net)*100)/100;b.net+=net;b.peak=Math.max(b.peak,b.stack)}
  T.pNet=Math.round((T.pNet+BJ.net)*100)/100;T.youLast=BJ.stake;T.youNet=BJ.net;T.round++;btEndCheck('b');btSave('b');btRender('b')}

/* ---------- fin de tournoi et classement ---------- */
function btRank(T){const L=[{you:true,name:'Vous',stack:T.cfg.S+T.pNet,col:'#e8c55e'},...T.bots.map(b=>({b,name:b.name,stack:b.stack,col:b.col}))];return L.sort((x,y)=>y.stack-x.stack)}
function btEndCheck(g){const T=BT[g];if(T.cfg.mode!=='tournoi'||T.round<T.cfg.N)return;T.ended=true;
  const L=btRank(T),rank=L.findIndex(x=>x.you)+1;T.res={rank,of:L.length,top:L[0].name,ts:L[0].stack};
  const H=store.get('tournois',[]);H.push({g,t:Date.now(),N:T.cfg.N,S:T.cfg.S,rank,of:L.length,you:T.cfg.S+T.pNet});if(H.length>300)H.shift();store.set('tournois',H)}

/* ---------- affichage ---------- */
const bav=(name,col)=>`<span class="bav" style="background:${col}">${esc(name[0])}</span>`;
function btStatus(g){const T=BT[g];if(!T.on)return 'Aucun adversaire à la table';const c=T.cfg,u=g==='r'?'tour':'main';
  return c.mode==='tournoi'?(T.ended?`Tournoi terminé · ${c.N} ${u}s`:`Tournoi · ${u} ${Math.min(T.round+1,c.N)} sur ${c.N} · ${fm(c.S)} jetons au départ`):`Partie libre · ${T.round} ${u}${T.round>1?'s':''} joué${g==='b'?'e':''}${T.round>1?'s':''}`}
function btBoard(g){const T=BT[g];if(!T.on)return`<p class="note">Personne d’autre à la table. Ouvrez « Réglages des adversaires » pour inviter de 1 à 5 bots, en tournoi ou en partie libre.</p>`;
  const c=T.cfg,L=btRank(T);let h='';
  if(T.ended&&T.res){const H=store.get('tournois',[]).filter(x=>x.g===g),w=H.filter(x=>x.rank===1).length;
    h+=`<div class="sugg"><b>${T.res.rank===1?'Vous gagnez le tournoi !':`Tournoi terminé : ${esc(T.res.top)} gagne avec ${fm(T.res.ts)} jetons.`}</b> Vous finissez ${T.res.rank===1?'1er':T.res.rank+'e'} sur ${T.res.of}. Vos tournois ${g==='r'?'de roulette':'de blackjack'} : ${H.length} joué${H.length>1?'s':''}, ${w} gagné${w>1?'s':''} (${pc(w/H.length,0)}). <button class="sm" id="${g}BtAgain" type="button">Rejouer un tournoi</button></div>`}
  h+=`<div class="scroll"><table class="stack bttab"><thead><tr><th>#</th><th>Joueur</th><th>Jetons</th><th>Résultat</th><th>${g==='r'?'Mise de ce tour':'Dernière main'}</th><th>Réflexion</th></tr></thead><tbody>`;
  L.forEach((x,i)=>{const b=x.b,res=x.stack-c.S;
    if(x.you){const yb=g==='r'?(T.youLast?bdesc(T.youLast):'—'):(T.youLast?fm(T.youLast):'—');
      h+=`<tr class="btyou"><td data-l="#">${i+1}</td><td data-l="Joueur">${bav('Vous','#e8c55e')} <b>Vous</b></td><td data-l="Jetons">${fm(x.stack)}</td><td data-l="Résultat" class="${cls(res)}">${sg(res)}</td><td data-l="Mise">${yb}${T.youNet!=null&&T.round?` <span class="${cls(T.youNet)}">(${sg(T.youNet)})</span>`:''}</td><td data-l="Réflexion" class="mut">—</td></tr>`;return}
    const bet=g==='r'?bdesc(b.bets)+(b.lastNet!=null&&T.round?` <span class="${cls(b.lastNet)}">(${sg(b.lastNet)})</span>`:''):(b.stake?`${fm(b.stake)}${b.res?` · ${esc(b.res)} <span class="${cls(b.hNet)}">(${sg(b.hNet)})</span>`:''}`:'ne joue pas');
    h+=`<tr${b.out?' class="btout"':''}><td data-l="#">${i+1}</td><td data-l="Joueur">${bav(b.name,b.col)} <b>${esc(b.name)}</b><div class="note">${esc(BOT_PR[g][b.cur])}${b.cur!==b.prof?` (au départ : ${esc(BOT_PR[g][b.prof])})`:''} · ${b.adapt?'<span class="gold">s’adapte</span>':'stratégie fixe'}${b.tag&&b.tag!=='fixe'?` · <b>${esc(b.tag)}</b>`:''}${b.out?` · ${esc(b.out)}`:''}</div></td><td data-l="Jetons">${fm(b.stack)}</td><td data-l="Résultat" class="${cls(res)}">${sg(res)}</td><td data-l="Mise">${bet}</td><td data-l="Réflexion" class="btth">${esc(b.th||'')}</td></tr>`});
  h+='</tbody></table></div>';
  if(c.mode==='tournoi'&&!T.ended)h+=`<p class="note">Vos jetons de tournoi : <b>${fm(Math.max(0,c.S+T.pNet))}</b>. Vos mises sont limitées à ce montant pendant le tournoi. Vos gains et pertes s’appliquent aussi à votre capital de jeu.</p>`;
  return h}
function btRender(g){const st=$('#'+g+'BtSt');if(!st)return;st.textContent=btStatus(g);$('#'+g+'BtBoard').innerHTML=btBoard(g);
  const a=$('#'+g+'BtAgain');if(a)a.onclick=()=>btStart(g);if(g==='b')bbSeats()}
function bbSeats(){const el=$('#bjBots');if(!el)return;const T=BT.b;
  if(!T.on||!T.bots.length){el.innerHTML='';el.hidden=true;return}el.hidden=false;
  el.innerHTML=T.bots.map(b=>`<div class="bseat${b.out?' btout':''}"><div class="bsh">${bav(b.name,b.col)} <b>${esc(b.name)}</b> <span>${fm(b.stack)}</span></div>
    ${b.hands.length?b.hands.map(h=>`<div class="cards">${h.cards.map(cardHTML).join('')}</div><div class="bsi">${totTxt(h.cards)} · mise ${fm(h.bet)}</div>`).join(''):`<div class="bsi">${b.out?esc(b.out):b.decided?'ne joue pas cette main':'attend la distribution'}</div>`}
    ${b.res?`<div class="bsi"><b class="${cls(b.hNet)}">${esc(b.res)} ${sg(b.hNet)}</b></div>`:''}</div>`).join('')}
function btCfgHTML(g){const u=g==='r'?'tours':'mains';return `<details class="smp" id="${g}BtCfg"><summary>Réglages des adversaires</summary>
  <div class="fields">
   <label>Mode<select id="${g}BtMode"><option value="tournoi">Tournoi (classement à la fin)</option><option value="libre">Partie libre</option></select></label>
   <label>Nombre de ${u} du tournoi<input id="${g}BtN" type="number" min="5" max="500" step="5"></label>
   <label>Jetons de départ de chacun<input id="${g}BtS" type="number" min="100" step="100"></label>
   <label>Nombre de bots<select id="${g}BtK">${[1,2,3,4,5].map(k=>`<option>${k}</option>`).join('')}</select></label>
  </div>
  <div id="${g}BtList"></div>
  <div class="row"><button class="pri" id="${g}BtGo" type="button">Installer les bots et commencer</button><button class="sm" id="${g}BtOff" type="button">Retirer les bots</button>${g==='r'?'<button class="sm" id="rBtSim" type="button">Simuler 2 000 parties entre ces bots</button>':''}</div>
  <div id="${g}BtSimOut"></div>
  <details class="fx"><summary>Comment jouent les bots</summary>
   <ul>${Object.keys(BOT_PR[g]).map(k=>`<li><b>${BOT_PR[g][k]}</b> : ${BOT_TXT[g][k]}</li>`).join('')}</ul>
   <p><b>Ordre de parole</b> : les bots à stratégie fixe misent d’abord, puis les bots qui s’adaptent, dans un ordre qui tourne à chaque ${g==='r'?'tour':'main'} comme le « bouton » des vrais tournois. Miser en dernier est un avantage : on voit les mises des autres. Les bots voient toujours votre mise avant de choisir la leur.</p>
   <p><b>Stratégie fixe</b> : le bot applique sa méthode quoi qu’il arrive. <b>S’adapte</b> : il réagit à ce qui se passe.</p>
   <ul><li>En partie libre, il coupe une progression devenue trop chère (plus de 15 % de son tapis), passe en mode survie sous 25 % de son tapis de départ, réduit ses mises à +25 % et se lève de table à +50 %. Si sa méthode perd plus de 10 % en 20 ${u}, il en change.${g==='b'?' Le compteur saute les mains quand le true count est négatif. Le novice et l’imitateur apprennent la stratégie de base après 25 mains.':''}</li>
   <li>En tournoi, il regarde le classement, le nombre de ${u} restants et ${g==='r'?'les mises déjà posées par les autres joueurs (y compris les vôtres). Dans les derniers 20 % du tournoi, il calcule pour chaque mise possible la probabilité exacte, sur les 37 numéros, de se retrouver devant le meneur (ou de le rester), et choisit la meilleure : copier la mise du poursuivant quand il mène, jouer à l’opposé du meneur quand il est derrière.':'votre mise. En tête, il mise comme son poursuivant pour que les résultats restent liés au même croupier ; derrière, il mise ce qu’il faut pour revenir et double plus souvent.'}</li></ul>
   <p>Aucun bot ne bat l’avantage de la maison : sur la durée, tous perdent en moyenne. En tournoi, en revanche, on ne cherche pas à gagner le plus d’argent mais à finir premier, et là l’adaptation change vraiment les chances de victoire.${g==='r'?' La simulation ci-dessus permet de le vérifier.':''}</p>
  </details>
 </details>`}
function btListHTML(g){const c=BT[g].cfg;return c.list.slice(0,c.k).map((x,i)=>`<div class="btrow">${bav(BOT_NAMES[i][0],BOT_NAMES[i][1])} <b>${BOT_NAMES[i][0]}</b>
   <select id="${g}BtP${i}" aria-label="Style de ${BOT_NAMES[i][0]}">${Object.keys(BOT_PR[g]).map(k=>`<option value="${k}"${k===x.p?' selected':''}>${BOT_PR[g][k]}</option>`).join('')}</select>
   <label class="chk"><input type="checkbox" id="${g}BtA${i}"${x.a?' checked':''}> s’adapte</label></div>`).join('')}
function btFill(g){const c=BT[g].cfg;$('#'+g+'BtMode').value=c.mode;$('#'+g+'BtN').value=c.N;$('#'+g+'BtS').value=c.S;$('#'+g+'BtK').value=c.k;$('#'+g+'BtN').disabled=c.mode!=='tournoi';$('#'+g+'BtList').innerHTML=btListHTML(g)}
function btRead(g){const c=BT[g].cfg;c.mode=$('#'+g+'BtMode').value;c.N=clamp(Math.round(+$('#'+g+'BtN').value||30),5,500);c.S=clamp(Math.round(+$('#'+g+'BtS').value||1000),100,1e7);c.k=clamp(+$('#'+g+'BtK').value||3,1,5);
  for(let i=0;i<5;i++){const p=$('#'+g+'BtP'+i),a=$('#'+g+'BtA'+i);if(p)c.list[i]={p:p.value,a:a.checked}}btSave(g);btFill(g)}
function btPanel(g){return `<div class="row between"><h3 style="margin:0">Adversaires</h3><span class="note" id="${g}BtSt"></span></div><div id="${g}BtBoard"></div>${btCfgHTML(g)}`}

/* ---------- simulation de parties entre bots (roulette) ---------- */
function btSimR(cfg,M,P){const k=cfg.k,list=cfg.list.slice(0,k),win=new Float64Array(k),fin=new Float64Array(k),ruin=new Float64Array(k),gain=new Float64Array(k),left=new Float64Array(k);
  const N=cfg.mode==='tournoi'?cfg.N:Math.max(cfg.N,100);
  for(let s=0;s<M;s++){const T={cfg:{...cfg,N},round:0,rot:Math.floor(Math.random()*60),pNet:0,bots:list.map((x,i)=>btNewBot('r',i,x.p,x.a,cfg.S))},hist=[];
    const ghost={id:'you'};
    for(let t=0;t<N;t++){const n=Math.floor(Math.random()*37);
      const c={S:cfg.S,N,round:t,mode:cfg.mode,P,hist:hist.slice(-60)};for(const b of T.bots)b.decided=false;
      const order=btOrder(T.bots,T.round+(T.rot||0));
      for(const b of order){c.players=T.bots.map(o=>({id:o.i,name:o.name,stack:o.stack,bets:o.decided?o.bets:null,last:o.last,out:!!o.out}));rDecide(b,c)}
      for(const b of T.bots)rAfter(b,b.bets.length?resolveR(b.bets,n,P):0);hist.push(n);T.round++}
    const mx=Math.max(...T.bots.map(b=>b.stack)),w=T.bots.filter(b=>b.stack===mx);
    T.bots.forEach((b,i)=>{fin[i]+=b.stack;if(b.stack<1)ruin[i]++;if(b.stack>cfg.S)gain[i]++;if(b.out&&b.out.startsWith('parti'))left[i]++;if(b.stack===mx)win[i]+=1/w.length})}
  return list.map((x,i)=>({x,win:win[i]/M,fin:fin[i]/M,ruin:ruin[i]/M,gain:gain[i]/M,left:left[i]/M,N}))}
async function btSimRun(){btRead('r');const cfg=BT.r.cfg,out=$('#rBtSimOut'),M=2000;out.innerHTML='<p class="note">Simulation en cours…</p>';await sleep(20);
  const t0=performance.now(),R=btSimR(cfg,M,$('#rPartage').checked),dt=(performance.now()-t0)/1000,T=cfg.mode==='tournoi';
  const fair=1/cfg.k,se=Math.sqrt(fair*(1-fair)/M);
  out.innerHTML=`<div class="scroll"><table class="stack"><thead><tr><th>Bot</th><th>Style</th><th>${T?'Victoires':'Finit en gain'}</th><th>Jetons moyens à la fin</th><th>Ruiné</th>${T?'':'<th>S’est levé avec +50 %</th>'}</tr></thead><tbody>${R.map((r,i)=>`<tr><td data-l="Bot">${bav(BOT_NAMES[i][0],BOT_NAMES[i][1])} ${BOT_NAMES[i][0]}</td><td data-l="Style">${esc(BOT_PR.r[r.x.p])} · ${r.x.a?'s’adapte':'fixe'}</td><td data-l="${T?'Victoires':'En gain'}"><b>${pc(T?r.win:r.gain)}</b></td><td data-l="Jetons moyens" class="${cls(r.fin-cfg.S)}">${fm(r.fin)}</td><td data-l="Ruiné">${pc(r.ruin)}</td>${T?'':`<td data-l="Levé">${pc(r.left)}</td>`}</tr>`).join('')}</tbody></table></div>
   <p class="note">${M} ${T?`tournois de ${cfg.N} tours`:`parties libres de ${R[0].N} tours`} entre ces bots seuls (${fm(dt,1)} s), avec ${fm(cfg.S)} jetons chacun${$('#rPartage').checked?' et la partage':''}. ${T?`Si personne n’avait d’avantage, chacun gagnerait ${pc(fair)} des tournois (± ${pc(2*se)} d’erreur d’échantillonnage). Un écart plus grand vient du style de jeu, pas du hasard.`:'En partie libre, la moyenne des jetons de tous les bots baisse : aucun style ne bat le zéro. Les styles changent seulement la forme du risque.'}</p>`}

function initBots(){btLoad();const rp=$('#rBotsP'),bp=$('#bBotsP');if(!rp||!bp)return;rp.innerHTML=btPanel('r');bp.innerHTML=btPanel('b');
  for(const g of ['r','b']){btFill(g);btRender(g);const cfg=$('#'+g+'BtCfg');
    cfg.addEventListener('change',e=>{if(e.target.closest('#'+g+'BtList')||e.target.id.startsWith(g+'Bt'))btRead(g)});
    $('#'+g+'BtGo').onclick=()=>{btRead(g);btStart(g);if(g==='b')bjRender();if(g==='r')rHint('Les bots sont à la table. Lancez la bille : ils misent à chaque tour, avec ou sans vous.')};
    $('#'+g+'BtOff').onclick=()=>btStop(g)}
  $('#rBtSim').onclick=btSimRun}
