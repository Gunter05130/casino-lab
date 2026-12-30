/* ===================================================================
   POKER : déroulement d'une main de No-Limit Hold'em, stratégies, simulation
   =================================================================== */
/* Profils de jeu. pre : 'chart' = tableaux par position ; 'pct' = pourcentages de mains.
   Paramètres postflop : valT/raiseT = seuils d'équité (par adversaire) pour miser/relancer, cbet/semi/bluff = fréquences,
   callAdj = tolérance pour suivre, size = taille de mise (fraction du pot), trap = fréquence de slowplay, station = suit avec toute paire ou tirage */
const PSTRAT={
  pkabc:{n:'ABC (solide, sans bluff)',pre:'chart',wide:0,b3:false,P:{valT:.6,raiseT:.82,cbet:.55,semi:.2,bluff:0,callAdj:-.02,size:.66,trap:0,implied:.04}},
  pktag:{n:'TAG (serré-agressif)',pre:'chart',wide:0,b3:true,P:{valT:.58,raiseT:.8,cbet:.68,semi:.55,bluff:.12,callAdj:0,size:.66,trap:.1,implied:.05}},
  pklag:{n:'LAG (large-agressif)',pre:'chart',wide:1,b3:true,P:{valT:.55,raiseT:.74,cbet:.82,semi:.75,bluff:.3,callAdj:.03,size:.7,trap:.1,implied:.07,barrel:.55}},
  pkgto:{n:'Équilibré (inspiré GTO)',pre:'chart',wide:0,b3:true,gto:true,P:{valT:.57,raiseT:.78,cbet:.72,semi:.6,bluff:.2,callAdj:.02,size:.6,trap:.15,implied:.05,mdf:true}},
  pkexploit:{n:'Exploitant (adaptatif)',pre:'chart',wide:0,b3:true,exploit:true,P:{valT:.58,raiseT:.8,cbet:.68,semi:.55,bluff:.14,callAdj:0,size:.66,trap:.1,implied:.05}},
  pksss:{n:'Short stack (20 BB)',pre:'chart',wide:0,b3:false,buy:20,P:{valT:.56,raiseT:.72,cbet:.6,semi:.35,bluff:.05,callAdj:.02,size:.66,trap:0,implied:0}},
  pkrock:{n:'Roc (serré-passif)',pre:'pct',vpip:.1,pfr:.07,call:.06,three:.025,P:{valT:.7,raiseT:.9,cbet:.45,semi:.05,bluff:0,callAdj:-.08,size:.5,trap:.3,implied:.06}},
  pkfish:{n:'Calling station (large-passif)',pre:'pct',vpip:.55,pfr:.05,call:.45,three:.02,limp:true,P:{valT:.72,raiseT:.92,cbet:.25,semi:.05,bluff:.03,callAdj:.12,size:.5,trap:.3,implied:.1,station:true}},
  pklimp:{n:'Limpeur prudent',pre:'pct',vpip:.32,pfr:.06,call:.22,three:.02,limp:true,P:{valT:.66,raiseT:.88,cbet:.35,semi:.15,bluff:.02,callAdj:.03,size:.55,trap:.25,implied:.08}},
  pkmaniac:{n:'Maniaque (hyper-agressif)',pre:'pct',vpip:.62,pfr:.5,call:.3,three:.25,P:{valT:.45,raiseT:.6,cbet:.95,semi:.9,bluff:.55,callAdj:.08,size:1,trap:0,implied:.05,barrel:.8}},
  pkrandom:{n:'Au hasard (aucune stratégie)',pre:'rand',P:{}}};
const PK_FIELDS={mix:['pkfish','pkrock','pktag','pklag','pklimp'],fish:['pkfish','pkfish','pklimp','pkfish','pklimp'],reg:['pktag','pktag','pklag','pkgto','pkexploit'],tough:['pkgto','pklag','pktag','pkexploit','pkmaniac']};
const PK_FIELDN={mix:'Table mixte (2 récréatifs, 1 roc, 1 TAG, 1 LAG)',fish:'Table facile (récréatifs passifs)',reg:'Table de réguliers',tough:'Table difficile (réguliers agressifs + maniaque)'};

/* positions selon le nombre de joueurs ; ps[0] = premier après le bouton */
function pkPosNames(n){if(n===2)return['BTN','BB'];const mid=['UTG','HJ','CO'].slice(3-(n-3));return['SB','BB',...mid,'BTN']}
/* ---------- état d'une main ---------- */
function pkNewHand(T){const seats=T.seats.filter(s=>s&&s.stack>0&&!s.out),n=seats.length;if(n<2)return null;
  /* ordre : à partir du siège après le bouton */
  const order=[];for(let k=1;k<=T.seats.length;k++){const s=T.seats[(T.btn+k)%T.seats.length];if(s&&s.stack>0&&!s.out)order.push(s)}
  let ps=order.map(s=>({s,name:s.name,st:s.stack,start:s.stack,bet:0,tot:0,fold:false,allin:false,acted:false,ra:true,hole:null,acts:[[],[],[],[]],pos:''}));
  if(n===2){/* tête-à-tête : le bouton est petite blinde */ps=[ps[1],ps[0]]}
  const names=pkPosNames(n);ps.forEach((p,i)=>p.pos=names[i]);
  const rnd=T.rnd||Math.random,deck=pkShuffle(pkDeck(),rnd);
  const H={T,ps,n,deck,dp:0,board:[],street:0,cur:0,minR:T.bb,sb:T.sb,bb:T.bb,nR:0,limp:0,agg:-1,lastAgg:-1,log:[],done:false,res:null,hist:[]};
  ps.forEach(p=>p.hole=[deck[H.dp++],deck[H.dp++]]);
  const sbI=0,bbI=1;pkPut(H,sbI,Math.min(T.sb,ps[sbI].st));pkPut(H,bbI,Math.min(T.bb,ps[bbI].st));H.cur=T.bb;
  H.log.push(`${ps[sbI].name} poste la petite blinde (${T.sb}), ${ps[bbI].name} la grosse (${T.bb}).`);
  H.toAct=n===2?0:2%n;H.toAct=pkNextFrom(H,H.toAct,true);return H}
function pkPut(H,i,a){const p=H.ps[i];a=Math.min(a,p.st);p.st-=a;p.bet+=a;p.tot+=a;if(p.st<=0)p.allin=true;return a}
const pkPot=H=>H.ps.reduce((s,p)=>s+p.tot,0);
const pkLive=H=>H.ps.filter(p=>!p.fold);
const pkCanAct=p=>!p.fold&&!p.allin;
function pkNeeds(H,p){return pkCanAct(p)&&(!p.acted||p.bet<H.cur)}
/* prochain joueur qui doit parler, à partir de i (inclus si incl) */
function pkNextFrom(H,i,incl){const n=H.n;for(let k=incl?0:1;k<=n;k++){const j=(i+k)%n;if(pkNeeds(H,H.ps[j]))return j}return-1}
/* options légales */
function pkOpts(H,i){const p=H.ps[i],toCall=Math.min(H.cur-p.bet,p.st),others=H.ps.filter((q,j)=>j!==i&&pkCanAct(q)).length;
  const canR=p.ra&&p.st>toCall&&others>0,minTo=Math.min(H.cur+H.minR,p.bet+p.st),maxTo=p.bet+p.st;
  /* pot que ce joueur peut réellement gagner : à tapis pour moins, le surplus adverse ne compte pas */
  const pot=toCall>0&&toCall===p.st?H.ps.reduce((s,q)=>s+Math.min(q.tot,p.tot+toCall),0):pkPot(H);return{toCall,canCheck:toCall===0,canR,minTo,maxTo,pot}}
const PKACTN={f:'se couche',k:'checke',c:'suit',r:'relance',b:'mise'};
/* applique une action : a = 'f' | 'k' | 'c' | 'r' (to = montant total misé sur ce tour) */
function pkApply(H,i,a,to){const p=H.ps[i],o=pkOpts(H,i);let txt='';
  if(a==='k'&&!o.canCheck)a='c';if(a==='r'&&!o.canR)a=o.canCheck?'k':'c';
  if(a==='f'){if(o.canCheck)a='k';else{p.fold=true;txt='se couche'}}
  if(a==='k'){txt='checke'}
  if(a==='c'){const x=pkPut(H,i,o.toCall);txt=p.allin?`suit à tapis (${x})`:`suit ${x}`}
  if(a==='r'){to=Math.max(o.minTo,Math.min(o.maxTo,Math.round(to)));const before=H.cur,raise=to-before,wasBet=before===0||(H.street===0&&false);
    pkPut(H,i,to-p.bet);const full=raise>=H.minR;
    if(full){H.minR=raise;H.ps.forEach((q,j)=>{if(j!==i){q.acted=false;q.ra=true}})}else H.ps.forEach((q,j)=>{if(j!==i&&q.bet<to){if(q.acted)q.ra=false;q.acted=false}});
    H.cur=Math.max(H.cur,to);H.lastAgg=i;if(H.street===0){H.nR++;H.agg=i}
    txt=(before===0?'mise ':'relance à ')+to+(p.allin?' (tapis)':'');a=before===0?'b':'r'}
  if(H.street===0&&a==='c'&&H.nR===0)H.limp++;
  p.acted=true;p.acts[H.street].push(a);H.hist.push({i,a,st:H.street,to:p.bet,pot:pkPot(H)});H.log.push(`${p.name} ${txt}.`);
  pkAdvance(H,i);return a}
const PKSTREET=['Préflop','Flop','Turn','River'];
function pkAdvance(H,i){const live=pkLive(H);if(live.length===1){pkFinish(H);return}
  const nx=pkNextFrom(H,i,false);if(nx>=0){H.toAct=nx;return}
  /* fin du tour d'enchères */
  H.ps.forEach(p=>{p.bet=0;p.acted=false;p.ra=true});H.cur=0;H.minR=H.bb;
  const able=live.filter(pkCanAct).length;
  if(H.street===3){pkFinish(H);return}
  if(able<=1){while(H.board.length<5){H.board.push(H.deck[H.dp++])}H.street=3;H.runout=true;pkFinish(H);return}
  H.street++;const k=H.street===1?3:1;for(let j=0;j<k;j++)H.board.push(H.deck[H.dp++]);
  H.log.push(`— ${PKSTREET[H.street]} : ${H.board.map(pkCardTxt).join(' ')}`);
  H.toAct=pkNextFrom(H,H.n===2?1:0,true);if(H.toAct<0)pkAdvance(H,i)}
/* abattage et pots secondaires */
function pkFinish(H){H.done=true;H.toAct=-1;const live=pkLive(H),won=new Array(H.n).fill(0);let shown=false;
  if(live.length===1){const w=H.ps.indexOf(live[0]);won[w]=pkPot(H);H.log.push(`${live[0].name} remporte ${won[w]}.`)}
  else{shown=true;while(H.board.length<5)H.board.push(H.deck[H.dp++]);const val=H.ps.map(p=>p.fold?-1:pkEval7(p.hole,H.board));
    const lv=[...new Set(H.ps.map(p=>p.tot))].filter(x=>x>0).sort((a,b)=>a-b);let prev=0,last=null;H.pots=[];
    for(const L of lv){let amt=0;H.ps.forEach(p=>amt+=Math.max(0,Math.min(p.tot,L)-prev));const el=H.ps.map((p,j)=>j).filter(j=>!H.ps[j].fold&&H.ps[j].tot>=L);
      let win;if(!el.length)win=last||[H.ps.indexOf(live[0])];else{const b=Math.max(...el.map(j=>val[j]));win=el.filter(j=>val[j]===b)}last=win;
      const sh=Math.floor(amt/win.length);win.forEach(j=>won[j]+=sh);let rem=amt-sh*win.length;for(let k=0;rem>0;k++,rem--)won[win[k%win.length]]++;
      H.pots.push({amt,win,sig:el.length>1?el.join(','):''});prev=L}
    H.ps.forEach((p,j)=>{if(won[j]>0)H.log.push(`${p.name} remporte ${won[j]} avec ${pkName(val[j]).toLowerCase()}.`)})}
  H.ps.forEach((p,j)=>{p.won=won[j];p.net=won[j]-p.tot;p.s.stack=p.st+won[j]});H.shown=shown;H.res=won;
  pkTrack(H)}

/* ---------- statistiques d'adversaires (pour la stratégie exploitante et l'aide) ---------- */
function pkTrack(H){const S=H.T.stats||(H.T.stats={});H.ps.forEach((p,j)=>{const k=p.s.id||p.name,s=S[k]||(S[k]={h:0,vpip:0,pfr:0,bet:0,call:0,cbF:0,cbFold:0,wtsd:0,saw:0,three:0,threeOpp:0});s.h++;
  const pre=p.acts[0];if(pre.some(a=>a==='c'||a==='r'||a==='b')&&!(p.pos==='BB'&&pre.every(a=>a==='k')))s.vpip++;if(pre.some(a=>a==='r'||a==='b'))s.pfr++;
  for(let st=1;st<4;st++)for(const a of p.acts[st]){if(a==='b'||a==='r')s.bet++;else if(a==='c')s.call++}
  if(p.acts[1].length||(!p.fold&&H.board.length>=3))s.saw++;if(H.shown&&!p.fold)s.wtsd++;
  const cb=H.hist.find(x=>x.st===1&&(x.a==='b')&&x.i===H.agg);if(cb&&j!==H.agg){const mine=H.hist.filter(x=>x.st===1&&x.i===j&&H.hist.indexOf(x)>H.hist.indexOf(cb));if(mine.length){s.cbF++;if(mine[0].a==='f')s.cbFold++}}})}
function pkStatOf(T,p){const s=T.stats&&T.stats[p.s.id||p.name];if(!s||s.h<12)return null;const af=(s.bet)/(s.call||1);return{h:s.h,vpip:s.vpip/s.h,pfr:s.pfr/s.h,af,fcb:s.cbF>=4?s.cbFold/s.cbF:null,wtsd:s.saw?s.wtsd/s.saw:0}}
function pkTypeOf(st){if(!st)return'inconnu';if(st.vpip>.42&&st.af<1.3)return'calling station';if(st.vpip>.42&&st.af>=2.2)return'maniaque';if(st.vpip<.16)return'roc (très serré)';if(st.vpip<.28&&st.pfr/st.vpip>.6)return'TAG';if(st.vpip>=.28&&st.pfr/st.vpip>.6)return'LAG';return'passif'}

/* ---------- aide à la décision : estimation de la range adverse ---------- */
function pkOppRange(H,j){const p=H.ps[j],st=pkStatOf(H.T,p),pre=p.acts[0];let pct;
  /* on ne connaît pas la stratégie adverse : statistiques observées, sinon valeurs moyennes */
  const vp=st?st.vpip:.28,pf=st?Math.max(.03,st.pfr):.18;
  if(pre.some(a=>a==='r'||a==='b')){const nr=pre.filter(a=>a==='r'||a==='b').length;pct=nr>=2?Math.max(.025,pf*.2):H.nR>=2&&H.agg===j?Math.max(.04,pf*.35):pf}
  else if(pre.includes('c'))pct=Math.max(vp,.06);else pct=1;
  return pkTop(Math.min(1,Math.max(.02,pct)))}
const pkStratVpip=id=>{const s=PSTRAT[id];return s.pre==='pct'?s.vpip:s.pre==='rand'?.6:s.buy?.18:s.wide?.32:.23};
const pkStratPfr=id=>{const s=PSTRAT[id];return s.pre==='pct'?s.pfr:s.pre==='rand'?.3:s.wide?.27:.19};
/* niveau d'une main sur le board : 0 rien, 1 petite paire / tirage, 2 top paire ou gros tirage, 3 double paire ou mieux */
function pkLevel(h,b){if(b.length<3)return 1;const v=pkEval7(h,b),c=v>>20,bc=pkEval(b,b.length)>>20;
  if(c>=2&&c>bc)return c>=3?3:(((v>>16)&15)>=Math.max(...b.map(x=>x>>2))?3:2.5);
  if(c===1&&bc===0){const pr=(v>>16)&15,top=Math.max(...b.map(x=>x>>2));return pr>=top?2:1}
  const d=pkDraws(h,b);if(d.fd&&(d.oe||d.gut))return 2;if(d.fd||d.oe)return 1.5;if(d.gut)return .8;return 0}
/* fonctions d'acceptation pour rétrécir la range selon les mises postflop */
function pkNeedOf(H,j){const p=H.ps[j];let need=0;for(let st=1;st<=H.street;st++)for(const a of p.acts[st]){if(a==='b')need=Math.max(need,1);if(a==='r')need=Math.max(need,2);if(a==='c'&&st<H.street)need=Math.max(need,.8)}
  if(!need)return null;const st=pkStatOf(H.T,p);let bl=need>=2?.12:.25;
  /* un adversaire très agressif bluffe plus souvent : sa range de mise est moins forte */
  if(st){const k=Math.max(0,Math.min(1,(st.af-2)/5+(st.pfr-.2)));bl=Math.min(.65,bl+k*.45)}
  return{need,bl}}
function pkAcceptFor(H,j,rnd){const a=pkNeedOf(H,j);return a&&((h,b)=>rnd()<a.bl||pkLevel(h,b)>=a.need)}
/* équité du joueur i contre les ranges estimées des adversaires encore en jeu */
function pkHeroEq(H,i,trials,rnd=Math.random){const opp=[],acc=[];H.ps.forEach((p,j)=>{if(j===i||p.fold)return;opp.push({w:pkOppRange(H,j)});acc.push(pkAcceptFor(H,j,rnd))});
  const r=pkEquity([H.ps[i].hole,...opp],H.board,trials,rnd,[null,...acc]);return{eq:r.eq[0],n:opp.length}}

/* ---------- décision d'une stratégie ---------- */
function pkPosRel(H,i,j){/* i parle-t-il après j postflop ? */const o=k=>H.n===2?(k===0?1:0):k;return o(i)>o(j)}
function pkDecide(H,i,id,opt={}){const S=PSTRAT[id]||PSTRAT.pktag,p=H.ps[i],o=pkOpts(H,i),rnd=opt.rnd||H.T.rnd||Math.random;
  if(S.pre==='rand'){const x=rnd();if(o.canCheck)return x<.3&&o.canR?{a:'r',to:o.minTo+Math.floor(rnd()*(o.maxTo-o.minTo)*.3),why:'au hasard'}:{a:'k',why:'au hasard'};return x<.4?{a:'f',why:'au hasard'}:x<.8||!o.canR?{a:'c',why:'au hasard'}:{a:'r',to:o.minTo,why:'au hasard'}}
  if(H.street===0)return pkPre(H,i,S,o,rnd);return pkPost(H,i,S,o,rnd,opt)}
const PKVAL3={E:{},L:{}};
function pkPre(H,i,S,o,rnd){const p=H.ps[i],cls=pkCls(p.hole[0],p.hole[1]),bb=H.bb,pos=p.pos,eff=Math.min(p.st+p.bet,Math.max(...H.ps.filter((q,j)=>j!==i&&!q.fold).map(q=>q.st+q.bet)))/bb;
  const top=x=>pkTopPctOf(cls)<=x+1e-9,inR=s=>!!pkChart(s)[cls],R=(to,why)=>({a:'r',to:Math.round(to),why}),C=why=>({a:o.canCheck?'k':'c',why}),F=why=>o.canCheck?{a:'k',why}:{a:'f',why};
  const nR=H.nR,openTo=pos==='SB'?3*bb:2.5*bb,facing=H.cur/bb;
  /* tapis court : pousser ou se coucher */
  if(eff<=13&&nR<=1){const behind=H.ps.filter((q,j)=>!q.fold&&!q.acted&&j!==i).length;
    if(nR===0){const pct=Math.min(1,(S.wide?1.3:1)*pkPushPct(eff,behind,pos));return top(pct)?R(o.maxTo,`tapis court (${fm(eff,0)} BB) : pousser le top ${fm(pct*100,0)} %`):F(`tapis court : hors du top ${fm(pct*100,0)} % de poussée`)}
    const cp=Math.max(.04,Math.min(.5,.35*(o.toCall/bb<=eff/2?1.4:1)*(S.pre==='pct'?S.call*3:1)));return top(cp)?R(o.maxTo,`tapis court : relancer à tapis le top ${fm(cp*100,0)} %`):F('tapis court : main trop faible pour s’engager')}
  if(S.pre==='pct'){
    if(nR===0){if(top(S.pfr))return R(openTo+H.limp*bb,`ouvre le top ${fm(S.pfr*100,0)} %`);if(pos==='BB')return C('option de la BB : check');if(top(S.vpip)&&S.limp)return C(`entre en limpant (top ${fm(S.vpip*100,0)} %)`);return F('main hors de sa range')}
    if(nR===1){const sc=Math.min(1,3/Math.max(2,facing));if(top(S.three))return R(H.cur*3.2,`3-bet avec le top ${fm(S.three*100,0)} %`);if(top(S.call*sc)||(o.toCall<=bb*.5&&top(S.vpip)))return C(`suit avec le top ${fm(S.call*sc*100,0)} %`);return F('trop faible pour suivre la relance')}
    if(top(S.three/3.5))return R(o.toCall/p.st>.35?o.maxTo:H.cur*2.3,'relance encore avec ses meilleures mains');if(top(S.call/2.2)||o.toCall<=bb)return C('suit la sur-relance');return F('se couche face à la sur-relance')}
  /* stratégies à tableaux */
  const widen=S.wide||0;
  if(nR===0){if(H.limp===0){const key=widen?{UTG:'HJ',HJ:'CO',CO:'BTN',BTN:'BTN',SB:'BTN',BB:'BB'}[pos]:pos;
      if(pos==='BB')return C('tout le monde a limpé ou s’est couché : check');
      const ok=key==='BTN'&&widen?top(.58):inR(PK_RFI[key]||PK_RFI.BTN)||(H.n===2&&top(.8));
      return ok?R(openTo,`main dans la range d’ouverture ${pos} (${fm(pkRangePct(pkChart(PK_RFI[key]||PK_RFI.BTN))*100,0)} % des mains)`):F(`hors de la range d’ouverture ${pos}`)}
    const iso=(widen?1.3:1)*pkRangePct(pkChart(PK_RFI[pos==='BB'?'CO':pos==='SB'?'CO':pos]||PK_RFI.CO))*.6;
    if(top(iso))return R((3+H.limp)*bb,`isole ${H.limp} limpeur${H.limp>1?'s':''} avec le top ${fm(iso*100,0)} %`);
    if(pos==='BB')return C('check derrière les limpeurs');
    if((pos==='BTN'||pos==='CO'||pos==='SB')&&(PKCL[cls].t==='p'||(PKCL[cls].t==='s'&&PKCL[cls].hi-PKCL[cls].lo===1&&PKCL[cls].lo>=3)))return C('sur-limpe en position avec une main spéculative');return F('main trop faible derrière des limpeurs')}
  const opener=H.ps[H.agg]||H.ps[0],grp=['UTG','HJ'].includes(opener.pos)?'E':'L',rel=pos==='BB'?'BB':pos==='SB'?'SB':'IP',V=PK_VS[grp][rel];
  if(nR===1){const callers=H.ps.filter((q,j)=>j!==H.agg&&!q.fold&&q.acts[0].includes('c')).length;const big=facing>4.5;
    const v3=inR(V[0]),b3=S.b3&&inR(V[1])&&(S.gto?rnd()<.7:true)&&!big,lag3=widen&&top(.1);
    /* ouvreur très large (statistiques observées) : on défend et on sur-relance plus large */
    const ost=pkStatOf(H.T,opener);if(ost&&ost.pfr>.28&&!big){const k=S.exploit?1:.7;if(top(Math.min(.14,ost.pfr*.3*k)))return R((rel==='IP'?3:3.8)*H.cur+callers*H.cur,`3-bet contre un ouvreur très large (${opener.name} relance ${fm(ost.pfr*100,0)} % des mains)`);
      if(top(Math.min(.45,ost.pfr*.85*k))&&(rel!=='SB'))return C(`défend plus large contre un ouvreur très large (${fm(ost.pfr*100,0)} % de relances)`)}
    const size=(rel==='IP'?3:3.8)*H.cur+callers*H.cur;
    if(v3||b3||lag3)return R(size,v3?'3-bet pour la valeur':b3?`3-bet bluff (${opener.pos} ouvre, main avec bloqueur ou jouable)`:'3-bet large (style LAG)');
    if(V[2]&&inR(V[2])&&!(big&&PKCL[cls].t!=='p'&&!top(.08)))return C(callers?'suit en multijoueur (main qui joue bien)':'suit l’ouverture : main jouable');
    if(pos==='BB'&&o.toCall<=bb*1.6&&top(.45))return C('défend la grosse blinde (très bonne cote)');
    return F(`hors des ranges de défense contre ${opener.pos}`)}
  const iWas=H.agg!==i&&p.acts[0].some(a=>a==='r'||a==='b');
  if(nR===2){const ip=H.n===2?i===0:pkPosRel(H,i,H.agg);const v4=inR(PK_VS3[0]),b4=S.b3&&inR(PK_VS3[1])&&(S.gto?rnd()<.5:true);
    const sz=o.toCall/p.st>.33?o.maxTo:H.cur*(ip?2.3:2.6);
    if(v4||b4)return R(sz,v4?'4-bet pour la valeur':'4-bet bluff (bloqueur à l’as)');
    if(p.acts[0].some(a=>a==='r'||a==='b')&&inR(PK_VS3[2])&&(ip||PKCL[cls].t==='p'))return C('suit le 3-bet (main forte mais pas assez pour 4-bet)');
    const tst=pkStatOf(H.T,H.ps[H.agg]);if(tst&&tst.pfr>.28&&p.acts[0].some(a=>a==='r'||a==='b')&&top(Math.min(.12,tst.pfr*.25*(S.exploit?1.2:1))))return C(`suit le 3-bet d’un joueur hyper-agressif (${fm(tst.pfr*100,0)} % de relances)`);
    if(o.toCall<=bb*2)return C('suit (mise minuscule)');return F('se couche face au 3-bet')}
  if(inR('QQ+, AKs, AKo')||(widen&&inR('JJ, AQs')))return o.toCall>=p.st*.4?C('suit le tapis avec une main premium'):R(o.maxTo,'5-bet à tapis avec une main premium');
  if(o.toCall<=p.st*.15&&inR('TT+, AQs+'))return C('suit la sur-relance');return F('se couche face au 4-bet')}
/* pourcentage de poussée à tapis court (approximation des équilibres multijoueurs) */
function pkPushPct(S,behind,pos){if(behind<=1&&(pos==='SB'||pos==='BTN')){const r=pkNash(Math.max(1,Math.min(20,Math.round(S*2)/2)),220);return r.pushPct}
  return Math.min(1,Math.max(.03,.9/(behind+.5)*Math.pow(10/Math.max(3,S),.9)*.55))}

function pkPost(H,i,S,o,rnd,opt){const p=H.ps[i],P={...S.P},trials=opt.trials||(H.T.trials||120);
  const opp=H.ps.filter((q,j)=>j!==i&&!q.fold),n=opp.length,pot=o.pot,b=H.board,street=H.street;
  /* adaptation (stratégie exploitante) */
  let note='';if(S.exploit){const tg=H.lastAgg>=0&&H.lastAgg!==i?H.ps[H.lastAgg]:opp[0],st=pkStatOf(H.T,tg);if(st){const ty=pkTypeOf(st);
    if(ty==='calling station'){P.bluff=0;P.semi*=.4;P.valT-=.07;P.size+=.15;note=` (contre ${tg.name}, calling station : pas de bluff, valeur fine)`}
    else if(ty==='roc (très serré)'){P.cbet=.92;P.bluff*=1.6;P.callAdj-=.08;note=` (contre ${tg.name}, très serré : il se couche souvent)`}
    else if(ty==='maniaque'){P.callAdj+=.08;P.trap=.35;P.bluff*=.5;note=` (contre ${tg.name}, maniaque : on le laisse bluffer)`}
    if(st.fcb!=null&&st.fcb>.6){P.cbet=1;note+=note?'':` (${tg.name} abandonne ${fm(st.fcb*100,0)} % des c-bets)`}}}
  const {eq}=opt.eq!=null?opt:pkHeroEq(H,i,trials,rnd),r=Math.pow(Math.max(eq,1e-4),1/Math.max(1,n)),lvl=pkLevel(p.hole,b),d=pkDraws(p.hole,b),draw=(d.fd||d.oe)&&street<3;
  const tx=pkTexture(b),ip=opp.every(q=>pkPosRel(H,i,H.ps.indexOf(q)));const pf=x=>fm(x*100,0)+' %';
  const betTo=f=>Math.max(o.minTo,Math.min(o.maxTo,Math.round(f*pot)));
  const info={eq,r,lvl};
  if(o.canCheck){
    if(r>=P.valT){if(r>.9&&street<3&&rnd()<P.trap)return{a:'k',why:`slowplay : main très forte (équité ${pf(eq)}), on laisse l’adversaire miser`,...info};
      const f=P.mdf?(tx&&tx.wet>=2?.75:.5):street===3&&r>.85?Math.max(P.size,.8):P.size;return{a:'r',to:betTo(f),why:`mise de valeur : équité ${pf(eq)} contre la range estimée${note}`,...info}}
    if(H.agg===i&&street===1&&H.hist.every(x=>x.st<1||x.a==='k')){let f=P.cbet*(n>1?.5:1)*(tx&&tx.wet>=3?.7:tx&&tx.wet===0?1.15:1);
      if(rnd()<f){const sz=P.mdf?(tx&&tx.wet<=1?.33:.66):tx&&tx.wet<=1?.4:P.size;return{a:'r',to:betTo(sz),why:`continuation bet (relanceur préflop, board ${tx?tx.lab:''})${note}`,...info}}}
    if(H.lastAgg===i&&street>1&&street<3&&n===1&&P.barrel&&rnd()<P.barrel*(draw?1.3:.7))return{a:'r',to:betTo(P.size),why:'deuxième barrel : on garde l’initiative',...info};
    if(draw&&rnd()<P.semi*(n>1?.5:1))return{a:'r',to:betTo(P.size),why:`semi-bluff avec ${d.fd?'un tirage couleur':'un tirage quinte'} (équité ${pf(eq)})${note}`,...info};
    if(street===3&&r<.3&&n===1&&rnd()<P.bluff*(ip?1:.6))return{a:'r',to:betTo(P.mdf?.75:P.size),why:`bluff à la river : la main ne gagne presque jamais à l’abattage${note}`,...info};
    if(ip&&n===1&&street<3&&H.hist.filter(x=>x.st===street).every(x=>x.a==='k')&&rnd()<P.bluff*.6)return{a:'r',to:betTo(.4),why:'mise en position quand l’adversaire montre de la faiblesse (stab)',...info};
    return{a:'k',why:`check : équité ${pf(eq)}, pas assez pour miser${note}`,...info}}
  const need=o.toCall/(pot+o.toCall),impl=draw?P.implied*Math.min(1,p.st/(pot+1)):0;
  if(o.canR&&r>=P.raiseT){if(r>.92&&street<3&&rnd()<P.trap)return{a:'c',why:`main très forte : on suit pour piéger (équité ${pf(eq)})`,...info};
    const to=Math.max(H.cur*3,H.cur+pot*.8);return{a:'r',to:to>=(p.st+p.bet)*.55?o.maxTo:to,why:`relance pour la valeur : équité ${pf(eq)}${note}`,...info}}
  if(o.canR&&draw&&rnd()<P.semi*.35&&n===1)return{a:'r',to:Math.max(H.cur*3,H.cur+pot*.7),why:`semi-bluff en relance avec un tirage (fold equity + ${pf(eq)} d’équité)`,...info};
  if(o.canR&&n===1&&street<3&&rnd()<P.bluff*.15&&lvl<1)return{a:'r',to:H.cur*3,why:'relance bluff',...info};
  const adj=P.callAdj+(P.mdf?.03:0);
  if(eq+adj+impl>=need)return{a:'c',why:`suivre : équité ${pf(eq)}${impl?` + cotes implicites`:''} ≥ cote du pot ${pf(need)}${note}`,...info};
  if(P.station&&(lvl>=1||draw)&&o.toCall<=pot*1.2)return{a:'c',why:'suit avec une paire ou un tirage (calling station)',...info};
  return{a:'f',why:`se coucher : équité ${pf(eq)} < cote du pot ${pf(need)}${note}`,...info}}

/* ---------- simulation (Labo) ----------
   chaque stratégie candidate joue au siège 0 contre le même champ, avec les mêmes cartes (nombres aléatoires communs) ;
   tapis remis à 100 BB à chaque main ; résultat en BB pour 100 mains */
function pkSimCand(id,field,hands,seed,trials,onChunk){const rnd=pkRng(seed),T={sb:1,bb:2,btn:0,rnd,trials,stats:{},seats:[]};
  const mk=(sid,k)=>({id:'s'+k,name:k?PSTRAT[sid].n:'Candidat',strat:sid,stack:0});T.seats=[mk(id,0),...field.map((f,k)=>mk(f,k+1))];const drnd=rnd;
  const res={id,net:0,cum:[],sq:0,vpip:0,pfr:0,saw:0,wtsd:0,wsd:0,h:0,field:new Float64Array(field.length)};let h=0;
  const step=Math.max(1,Math.floor(hands/60));
  const run=function(lim){for(;h<hands&&lim-->0;h++){
    T.seats.forEach(s=>{const sid=s.strat;s.stack=T.bb*(PSTRAT[sid].buy||100)});T.btn=h%T.seats.length;T.rnd=pkRng(seed*7919+h*104729+1);
    const H=pkNewHand(T);T.rnd=drnd;while(!H.done){const j=H.toAct,s=H.ps[j].s,dcs=pkDecide(H,j,s.strat,{rnd,trials});pkApply(H,j,dcs.a,dcs.to)}
    const me=H.ps.find(p=>p.s===T.seats[0]),bbN=me.net/T.bb;res.net+=bbN;res.sq+=bbN*bbN;res.h++;
    T.seats.slice(1).forEach((s,k)=>{const q=H.ps.find(p=>p.s===s);if(q)res.field[k]+=q.net/T.bb});
    if(h%step===0)res.cum.push(res.net)}
    if(h>=hands){const st=T.stats.s0;res.st=st;res.cum.push(res.net)}return h>=hands};run.res=res;run.T=T;return run}
function pkSimSummary(r){const n=r.h,m=r.net/n,sd=Math.sqrt(Math.max(0,r.sq/n-m*m));return{bb100:m*100,sd100:sd*10,ci:1.96*sd*10/Math.sqrt(n/100),n}}
