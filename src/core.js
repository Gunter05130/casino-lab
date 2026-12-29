/* ================= CORE : maths, roulette, blackjack, stratégies ================= */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cryptoRng(){const b=new Uint32Array(1);return()=>{crypto.getRandomValues(b);return b[0]/4294967296}}
function erf(x){const s=Math.sign(x);x=Math.abs(x);const t=1/(1+0.3275911*x);const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
function lgamma(x){const c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(x<0.5)return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-lgamma(1-x);
  x-=1;let a=c[0];const t=x+7.5;for(let i=1;i<9;i++)a+=c[i]/(x+i);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a)}
const lbinom=(n,k)=>lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1);
/* P(W >= k0), W ~ Binomiale(n,p) */
function binomGE(n,p,k0){if(k0<=0)return 1;if(k0>n)return 0;const lp=Math.log(p),lq=Math.log1p(-p),m=n*p;
  const term=k=>Math.exp(lbinom(n,k)+k*lp+(n-k)*lq);let s=0;
  if(k0>m){for(let k=k0;k<=n;k++){const t=term(k);s+=t;if(t<1e-17*s)break}return Math.min(1,s)}
  for(let k=k0-1;k>=0;k--){const t=term(k);s+=t;if(t<1e-17*s)break}return Math.max(0,1-s)}
/* survie du chi² (Wilson-Hilferty) */
function chi2sf(x,k){if(x<=0)return 1;const z=(Math.cbrt(x/k)-(1-2/(9*k)))/Math.sqrt(2/(9*k));return 1-Phi(z)}
function quant(sorted,q){if(!sorted.length)return 0;const i=(sorted.length-1)*q,lo=Math.floor(i),hi=Math.ceil(i);return sorted[lo]+(sorted[hi]-sorted[lo])*(i-lo)}

/* ---------- Roulette anglaise (un seul zéro) ---------- */
const REDS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const colorOf=n=>n===0?'v':REDS.has(n)?'r':'n';
const OUT={
  rouge:{l:'Rouge',f:n=>REDS.has(n)},noir:{l:'Noir',f:n=>n>0&&!REDS.has(n)},
  pair:{l:'Pair',f:n=>n>0&&n%2===0},impair:{l:'Impair',f:n=>n%2===1},
  manque:{l:'Manque 1-18',f:n=>n>=1&&n<=18},passe:{l:'Passe 19-36',f:n=>n>=19},
  d1:{l:'1re douzaine',f:n=>n>=1&&n<=12},d2:{l:'2e douzaine',f:n=>n>=13&&n<=24},d3:{l:'3e douzaine',f:n=>n>=25},
  c1:{l:'1re colonne',f:n=>n>0&&n%3===1},c2:{l:'2e colonne',f:n=>n>0&&n%3===2},c3:{l:'3e colonne',f:n=>n>0&&n%3===0}};
const SIMPLE=new Set(['rouge','noir','pair','impair','manque','passe']);
const NAMES={1:'Plein',2:'Cheval',3:'Transversale',4:'Carré',6:'Sixain'};
const BCACHE=new Map();
function betDef(k){let d=BCACHE.get(k);if(d)return d;let nums,label;
  if(OUT[k]){nums=[];for(let n=0;n<37;n++)if(OUT[k].f(n))nums.push(n);label=OUT[k].l}
  else{nums=String(k).split('-').map(Number);
    if(!nums.length||nums.some(n=>!Number.isInteger(n)||n<0||n>36)||!NAMES[nums.length])throw new Error('Mise invalide : '+k);
    label=NAMES[nums.length]+' '+nums.join('-')}
  const m=new Uint8Array(37);nums.forEach(n=>m[n]=1);
  d={k:String(k),nums,m,pay:36/nums.length-1,label,simple:SIMPLE.has(k)};BCACHE.set(d.k,d);return d}
function resolveR(bets,n,partage){let net=0;for(const b of bets){const d=betDef(b.k);
  if(d.m[n])net+=b.amt*d.pay;else if(n===0&&partage&&d.simple)net-=b.amt/2;else net-=b.amt}return net}
const ANN={
  voisins:{l:'Voisins du zéro',b:[['0-2-3',2],['4-7',1],['12-15',1],['18-21',1],['19-22',1],['25-26-28-29',2],['32-35',1]]},
  tiers:{l:'Tiers du cylindre',b:[['5-8',1],['10-11',1],['13-16',1],['23-24',1],['27-30',1],['33-36',1]]},
  orphelins:{l:'Orphelins',b:[['1',1],['6-9',1],['14-17',1],['17-20',1],['31-34',1]]},
  zero:{l:'Jeu zéro',b:[['0-3',1],['12-15',1],['26',1],['32-35',1]]}};
const annBets=(a,u)=>ANN[a].b.map(([k,c])=>({k,amt:c*u}));
/* distribution exacte d'un ensemble de mises sur les 37 issues */
function betStats(bets,partage){let m=0,m2=0;for(let n=0;n<37;n++){const x=resolveR(bets,n,partage);m+=x/37;m2+=x*x/37}return{mean:m,var:m2-m*m,sd:Math.sqrt(Math.max(0,m2-m*m))}}

/* ---------- Progressions génériques ---------- */
const FIB=[1,1,2,3,5,8,13,21,34,55,89,144,233,377,610,987,1597,2584,4181,6765,10946];
function Prog(c){let lvl=1,fi=0,wins=0;
  const ap=(r)=>{const op=r[0],v=+r[1]||0;switch(op){
    case'reset':lvl=1;fi=0;break;case'mul':lvl*=v||2;break;case'add':lvl+=v||1;break;
    case'sub':lvl=Math.max(1,lvl-(v||1));break;case'muladd':lvl=lvl*2+(v||1);break;
    case'fibUp':fi=Math.min(FIB.length-1,fi+(v||1));lvl=FIB[fi];break;
    case'fibDown':fi=Math.max(0,fi-(v||2));lvl=FIB[fi];break}};
  return{get lvl(){return lvl},upd(net){
    if(net>0){wins++;ap(c.win);if(c.resetWins&&wins>=c.resetWins){lvl=1;fi=0;wins=0}}
    else if(net<0){wins=0;ap(c.loss)}
    if(c.cap&&lvl>c.cap){if(c.capMode==='reset'){lvl=1;fi=0}else lvl=c.cap}}}}
const progR=c=>P=>{const pr=Prog(c);return{bets:()=>[{k:P.chance||'rouge',amt:P.unit*pr.lvl}],after:r=>pr.upd(r.net)}};
const flatR=list=>P=>({bets:()=>list.map(([k,c])=>({k,amt:c*P.unit})),after(){}});

const RSTRAT={
  flat:{n:'Mise fixe',make:progR({loss:['same'],win:['same']})},
  martingale:{n:'Martingale',make:progR({loss:['mul',2],win:['reset']})},
  grande:{n:'Grande martingale',make:progR({loss:['muladd',1],win:['reset']})},
  paroli:{n:'Paroli',make:progR({loss:['reset'],win:['mul',2],resetWins:3})},
  dalembert:{n:"D'Alembert",make:progR({loss:['add',1],win:['sub',1]})},
  contredal:{n:"Contre-d'Alembert",make:progR({loss:['sub',1],win:['add',1]})},
  fibonacci:{n:'Fibonacci',make:progR({loss:['fibUp',1],win:['fibDown',2]})},
  labouchere:{n:'Labouchère',make:P=>{let L;const init=()=>{L=[1,2,3,4]};init();
    const cur=()=>{if(!L.length)init();return L.length===1?L[0]:L[0]+L[L.length-1]};
    return{bets:()=>[{k:P.chance||'rouge',amt:P.unit*cur()}],after:r=>{const b=cur();
      if(r.net>0){L=L.length<=2?[]:L.slice(1,-1);if(!L.length)init()}else if(r.net<0)L.push(b)}}}},
  contrelab:{n:'Contre-Labouchère',make:P=>{let L;const init=()=>{L=[1,2,3,4]};init();
    const cur=()=>{if(!L.length)init();return L.length===1?L[0]:L[0]+L[L.length-1]};
    return{bets:()=>[{k:P.chance||'rouge',amt:P.unit*cur()}],after:r=>{const b=cur();
      if(r.net>0){L.push(b);if(L.length>10)init()}else if(r.net<0){L=L.length<=2?[]:L.slice(1,-1);if(!L.length)init()}}}}},
  oscar:{n:"Oscar's Grind",make:P=>{let b=1,sp=0;return{bets:()=>[{k:P.chance||'rouge',amt:P.unit*b}],after:r=>{
    if(!r.net)return;sp+=r.net/P.unit;if(r.net>0){if(sp>=1-1e-9){sp=0;b=1}else b=Math.max(1,Math.min(b+1,Math.ceil(1-sp)))}}}}},
  s1326:{n:'1-3-2-6',make:P=>{const s=[1,3,2,6];let i=0;return{bets:()=>[{k:P.chance||'rouge',amt:P.unit*s[i]}],after:r=>{if(r.net>0)i=(i+1)%4;else if(r.net<0)i=0}}}},
  jamesbond:{n:'James Bond',make:flatR([['passe',14],['13-14-15-16-17-18',5],['0',1]])},
  voisins:{n:'Voisins du zéro',make:P=>({bets:()=>annBets('voisins',P.unit),after(){}})},
  tiers:{n:'Tiers du cylindre',make:P=>({bets:()=>annBets('tiers',P.unit),after(){}})},
  orphelins:{n:'Orphelins',make:P=>({bets:()=>annBets('orphelins',P.unit),after(){}})},
  zero:{n:'Jeu zéro',make:P=>({bets:()=>annBets('zero',P.unit),after(){}})},
  douzaines:{n:'Martingale des 2 douzaines',make:P=>{let lvl=1;return{bets:c=>{const n=c.hist.length?c.hist[c.hist.length-1]:0;const dz=n>0?Math.ceil(n/12):3;
    return['d1','d2','d3'].filter((_,i)=>i+1!==dz).map(k=>({k,amt:P.unit*lvl}))},after:r=>{if(r.net>0)lvl=1;else if(r.net<0){lvl*=3;if(lvl>81)lvl=1}}}}},
  finales:{n:'Finales en plein (7)',make:flatR([['7',1],['17',1],['27',1]])},
  andrucci:{n:'Andrucci (numéro chaud)',make:P=>({bets:c=>{const h=c.hist.slice(-37),cnt=new Array(37).fill(0);let best=17,bc=0;
    for(const n of h){cnt[n]++;if(cnt[n]>bc){bc=cnt[n];best=n}}return[{k:String(best),amt:P.unit}]},after(){}})},
  retard:{n:'Chasse aux retards',make:P=>{let lvl=0,col=null;return{bets:c=>{
    if(!col){const L=5,h=c.hist;if(h.length>=L){const l=h.slice(-L).map(colorOf);if(l[0]!=='v'&&l.every(x=>x===l[0])){col=l[0]==='r'?'noir':'rouge';lvl=1}}}
    return col?[{k:col,amt:P.unit*lvl}]:[]},after:r=>{if(!col||!r.net)return;if(r.net>0)col=null;else{lvl*=2;if(lvl>32)col=null}}}}},
  bold:{n:'Bold play (tout ou rien)',make:P=>({bets:c=>{const goal=P.bank0+(P.tp||P.bank0),need=goal-c.bank;
    return need<=0?[]:[{k:P.chance||'rouge',amt:Math.min(c.bank,need)}]},after(){}})}
};

/* ---------- Blackjack ---------- */
const HILO=[0,0,1,1,1,1,1,0,0,0,-1,-1];
const KOV=[0,0,1,1,1,1,1,1,0,0,-1,-1];
const OMEGA=[0,0,1,1,2,2,2,1,0,-1,-2,0];
const ZEN=[0,0,1,1,2,2,2,1,0,0,-2,-1];
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function newShoe(D,pen,rng){const c=new Int8Array(52*D);let i=0;for(let d=0;d<D*4;d++){for(let v=2;v<=9;v++)c[i++]=v;for(let k=0;k<4;k++)c[i++]=10;c[i++]=11}
  const S={c,pos:0,rc:0,ko:4-4*D,om:0,zen:0,D,cut:Math.floor(c.length*pen)};shuffle(c,rng);return S}
function reshoe(S,rng){shuffle(S.c,rng);S.pos=0;S.rc=0;S.ko=4-4*S.D;S.om=0;S.zen=0}
const shoeCtx=(S,bank)=>{const dl=Math.max(.25,(S.c.length-S.pos)/52);return{bank,dl,tc:S.rc/dl,rc:S.rc,ko:S.ko,om:S.om,zen:S.zen}};
function hv(cs){let t=0,a=0;for(const v of cs){t+=v;if(v===11)a++}while(t>21&&a){t-=10;a--}return{t,soft:a>0}}
function basic(cs,up,o,R){
  const v=hv(cs),pair=cs.length===2&&cs[0]===cs[1],das=R.das,E=R.enhc;
  if(pair&&o.split){const c=cs[0];let s=false;
    if(c===11)s=!(E&&up===11);else if(c===8)s=!(E&&up>=10);else if(c===9)s=up<=9&&up!==7;
    else if(c===7)s=up<=7;else if(c===6)s=das?up<=6:up>=3&&up<=6;else if(c===4)s=das&&(up===5||up===6);
    else if(c===2||c===3)s=das?up<=7:up>=4&&up<=7;if(s)return'P'}
  const t=v.t;
  if(o.surr&&!v.soft){if(t===16&&up>=9)return'R';if(t===15&&(up===10||(R.h17&&up===11)))return'R';if(R.h17&&t===17&&up===11)return'R'}
  if(v.soft){
    if(t>=20)return'S';
    if(t===19)return R.h17&&up===6&&o.dbl?'D':'S';
    if(t===18){if(up>=(R.h17?2:3)&&up<=6)return o.dbl?'D':'S';return up<=8?'S':'H'}
    if(t===17)return o.dbl&&up>=3&&up<=6?'D':'H';
    if(t>=15)return o.dbl&&up>=4&&up<=6?'D':'H';
    if(t>=13)return o.dbl&&up>=5&&up<=6?'D':'H';
    return'H'}
  if(t>=17)return'S';
  if(t>=13)return up<=6?'S':'H';
  if(t===12)return up>=4&&up<=6?'S':'H';
  if(t===11)return o.dbl&&(up<=9||(up===10&&!E)||(up===11&&R.h17&&!E))?'D':'H';
  if(t===10)return o.dbl&&up<=9?'D':'H';
  if(t===9)return o.dbl&&up>=3&&up<=6?'D':'H';
  return'H'}
/* Illustrious 18 + Fab 4 (Hi-Lo, indices arrondis) */
function deviation(cs,up,o,R,tc){
  const v=hv(cs);if(v.soft)return null;const t=v.t,pair=cs.length===2&&cs[0]===cs[1];
  if(pair&&o.split){if(cs[0]===10){if(up===5&&tc>=5)return'P';if(up===6&&tc>=4)return'P';return null}if(cs[0]!==5)return null}
  if(o.surr){if(t===14&&up===10&&tc>=3)return'R';if(t===15&&up===10)return tc>=0?'R':'H';if(t===15&&up===9&&tc>=2)return'R';if(t===15&&up===11&&tc>=1)return'R'}
  if(t===16&&up===10&&!o.surr)return tc>=0?'S':'H';
  if(t===15&&up===10&&tc>=4)return'S';
  if(o.dbl){if(t===10&&up===10&&tc>=4)return'D';if(t===11&&up===11&&tc>=1)return'D';if(t===9&&up===2&&tc>=1)return'D';if(t===10&&up===11&&tc>=4)return'D';if(t===9&&up===7&&tc>=3)return'D'}
  if(t===12&&up===3&&tc>=2)return'S';if(t===12&&up===2&&tc>=3)return'S';if(t===16&&up===9&&tc>=5)return'S';
  if(t===13&&up===2&&tc<=-1)return'H';if(t===12&&up===4&&tc<0)return'H';if(t===12&&up===5&&tc<=-2)return'H';
  if(t===12&&up===6&&tc<=-1)return'H';if(t===13&&up===3&&tc<=-2)return'H';
  return null}
function decide(mode,cs,up,o,R,tc){const v=hv(cs);
  if(mode==='mimic')return v.t<17?'H':'S';
  if(mode==='nobust')return v.soft?(v.t<18?'H':'S'):(v.t>=12?'S':'H');
  if(mode==='dev'){const d=deviation(cs,up,o,R,tc);if(d)return d}
  return basic(cs,up,o,R)}
function bjRound(S,R,bet,st,rng){
  const raw=()=>{if(S.pos>=S.c.length)reshoe(S,rng);return S.c[S.pos++]};
  const cnt=v=>{S.rc+=HILO[v];S.ko+=KOV[v];S.om+=OMEGA[v];S.zen+=ZEN[v]};
  const dr=()=>{const v=raw();cnt(v);return v};
  const tc=()=>S.rc/Math.max(.25,(S.c.length-S.pos)/52);
  const p=[dr()],d=[dr()];p.push(dr());let hole=R.enhc?0:raw();
  const up=d[0];let net=0,wag=bet,ins=0;
  if(up===11&&st.ins&&st.ins(shoeCtx(S,0))){ins=bet/2;wag+=ins}
  const pBJ=p[0]+p[1]===21;
  if(!R.enhc){const dBJ=up+hole===21;
    if(ins)net+=dBJ?ins*2:-ins;
    if(dBJ&&(up===11||up===10)){cnt(hole);return{net:net+(pBJ?0:-bet),wag}}
    if(pBJ){cnt(hole);return{net:net+bet*R.bjPay,wag}}}
  else if(pBJ){hole=dr();const dBJ=up+hole===21;if(ins)net+=dBJ?ins*2:-ins;return{net:net+(dBJ?0:bet*R.bjPay),wag}}
  const H=[{c:p,b:bet,sp:false}];
  for(let i=0;i<H.length;i++){const h=H[i];if(h.ace)continue;
    for(;;){if(hv(h.c).t>=21)break;const two=h.c.length===2;
      const o={dbl:two&&(!h.sp||R.das),split:two&&h.c[0]===h.c[1]&&H.length<4,surr:two&&!h.sp&&H.length===1&&R.surr&&!R.enhc};
      const a=decide(st.play,h.c,up,o,R,tc());
      if(a==='R'){h.sr=true;break}if(a==='S')break;
      if(a==='D'){wag+=h.b;h.b*=2;h.c.push(dr());break}
      if(a==='P'){const c2=h.c.pop(),nh={c:[c2],b:h.b,sp:true};h.sp=true;wag+=h.b;h.c.push(dr());nh.c.push(dr());H.splice(i+1,0,nh);if(c2===11){h.ace=nh.ace=true;break}continue}
      h.c.push(dr())}}
  if(R.enhc)hole=dr();else cnt(hole);d.push(hole);
  const dBJ=R.enhc&&d[0]+d[1]===21;
  if(ins&&R.enhc)net+=dBJ?ins*2:-ins;
  let dv=hv(d);const live=H.some(h=>!h.sr&&hv(h.c).t<=21);
  if(live&&!dBJ){while(dv.t<17||(R.h17&&dv.t===17&&dv.soft)){d.push(dr());dv=hv(d)}}
  for(const h of H){if(h.sr){net-=h.b/2;continue}const t=hv(h.c).t;
    if(t>21||dBJ){net-=h.b;continue}if(dv.t>21||t>dv.t)net+=h.b;else if(t<dv.t)net-=h.b}
  return{net,wag}}
/* Avantage maison approximatif (ajustements publiés type Wizard of Odds) */
function bjHouseEdge(R){let e=0.42;e+={1:-0.54,2:-0.22,4:-0.06,6:0,8:0.03}[R.decks]??0;
  if(R.h17)e+=0.22;if(!R.das)e+=0.14;if(R.surr&&!R.enhc)e-=0.08;if(R.enhc)e+=0.11;
  if(R.bjPay===1.2)e+=1.39;else if(R.bjPay===1)e+=2.27;return e}

const ramp=(tc,u,sp)=>tc<2?u:u*Math.min(sp,tc<3?2:tc<4?4:tc<5?6:8);
const progB=(c,play='basic',ins=()=>false)=>P=>{const pr=Prog(c);return{play,ins,bet:()=>P.unit*pr.lvl,after:r=>pr.upd(r.net)}};
const BSTRAT={
  bjbase:{n:'Stratégie de base',make:progB({loss:['same'],win:['same']})},
  bjhilo:{n:'Hi-Lo écart 1-8',make:P=>({play:'basic',ins:c=>c.tc>=3,bet:c=>ramp(Math.floor(c.tc),P.unit,P.spread||8),after(){}})},
  bji18:{n:'Hi-Lo + Illustrious 18',make:P=>({play:'dev',ins:c=>c.tc>=3,bet:c=>ramp(Math.floor(c.tc),P.unit,P.spread||8),after(){}})},
  bjwong:{n:'Wonging (affût TC ≥ 1)',make:P=>({play:'dev',ins:c=>c.tc>=3,bet:c=>c.tc<1?0:ramp(Math.floor(c.tc),P.unit,P.spread||8),after(){}})},
  bjko:{n:'Knock-Out (KO)',make:P=>{const sp=P.spread||8;return{play:'basic',ins:c=>c.ko>=3,bet:c=>c.ko<-4?P.unit:c.ko>=4?P.unit*sp:P.unit*Math.round(1+(sp-1)*(c.ko+4)/8),after(){}}}},
  bjomega:{n:'Omega II écart 1-8',make:P=>({play:'basic',ins:()=>false,bet:c=>ramp(Math.floor(c.om/c.dl/2),P.unit,P.spread||8),after(){}})},
  bjzen:{n:'Zen écart 1-8',make:P=>({play:'basic',ins:()=>false,bet:c=>ramp(Math.floor(c.zen/c.dl/2),P.unit,P.spread||8),after(){}})},
  bjkelly:{n:'Kelly ½ (Hi-Lo)',make:P=>{const he=bjHouseEdge(P.R||{decks:6,das:true,bjPay:1.5});return{play:'dev',ins:c=>c.tc>=3,
    bet:c=>{const e=(-he+0.5*c.tc)/100;if(e<=0)return P.unit;return Math.max(P.unit,Math.round(c.bank*e/1.33*0.5/P.unit)*P.unit)},after(){}}}},
  bjmimic:{n:'Imiter le croupier',make:progB({loss:['same'],win:['same']},'mimic')},
  bjnobust:{n:'Ne jamais sauter',make:progB({loss:['same'],win:['same']},'nobust')},
  bjins:{n:'Assurance systématique',make:progB({loss:['same'],win:['same']},'basic',()=>true)},
  bjmart:{n:'Martingale (base)',make:progB({loss:['mul',2],win:['reset']})},
  bjparoli:{n:'Paroli (base)',make:progB({loss:['reset'],win:['mul',2],resetWins:3})},
  bj1326:{n:'1-3-2-6 (base)',make:P=>{const s=[1,3,2,6];let i=0;return{play:'basic',ins:()=>false,bet:()=>P.unit*s[i],after:r=>{if(r.net>0)i=(i+1)%4;else if(r.net<0)i=0}}}},
  bjdal:{n:"D'Alembert (base)",make:progB({loss:['add',1],win:['sub',1]})},
  bjoscar:{n:"Oscar's Grind (base)",make:P=>{let b=1,sp=0;return{play:'basic',ins:()=>false,bet:()=>P.unit*b,after:r=>{
    if(!r.net)return;sp+=r.net/P.unit;if(sp>=1-1e-9){sp=0;b=1}else if(r.net>0)b=Math.max(1,Math.min(b+1,Math.ceil(1-sp)))}}}}
};

/* ---------- Stratégies personnalisées ---------- */
function targetBets(t,hist,u){const l=hist&&hist.length?hist[hist.length-1]:-1;
  if(t==='follow')t=l>0?(REDS.has(l)?'rouge':'noir'):'rouge';else if(t==='opposite')t=l>0?(REDS.has(l)?'noir':'rouge'):'noir';
  if(ANN[t])return annBets(t,u);if(String(t).startsWith('n:'))return t.slice(2).split(',').map(x=>x.trim()).filter(Boolean).map(k=>({k,amt:u}));return[{k:t,amt:u}]}
const lastN=c=>c.hist&&c.hist.length?c.hist[c.hist.length-1]:-1;
const CONDS={always:()=>true,win:s=>s.fresh&&s.last>0,loss:s=>s.fresh&&s.last<0,push:s=>s.fresh&&s.last===0,
  lstreak:(s,k)=>s.fresh&&s.lS>=k,wstreak:(s,k)=>s.fresh&&s.wS>=k,
  bankLt:(s,k,c,P)=>c.bank<P.bank0*k/100,bankGt:(s,k,c,P)=>c.bank>P.bank0*k/100,
  profitGe:(s,k,c,P)=>(c.bank-P.bank0)/P.unit>=k,lossGe:(s,k,c,P)=>(P.bank0-c.bank)/P.unit>=k,lvlGe:(s,k)=>s.lvl>=k,roundGe:(s,k)=>s.round>=k,
  lastRed:(s,k,c)=>{const n=lastN(c);return n>0&&REDS.has(n)},lastBlack:(s,k,c)=>{const n=lastN(c);return n>0&&!REDS.has(n)},lastZero:(s,k,c)=>lastN(c)===0,
  sameColor:(s,k,c)=>{const h=c.hist||[];if(k<1||h.length<k)return false;const l=h.slice(-k).map(colorOf);return l[0]!=='v'&&l.every(x=>x===l[0])},
  tcGe:(s,k,c)=>c.tc>=k,tcLt:(s,k,c)=>c.tc<k};
const ACTS={mul:(s,v)=>{s.lvl*=v},add:(s,v)=>{s.lvl+=v},sub:(s,v)=>{s.lvl=Math.max(1,s.lvl-v)},set:(s,v)=>{s.lvl=Math.max(0,v)},reset:s=>{s.lvl=1},
  skip:(s,v,o)=>{o.skip=true},stop:(s,v,o)=>{o.stop=true},target:(s,v,o,r)=>{o.target=r.t}};
function ruleEngine(cfg,P){const rules=(cfg.rules||[]).filter(r=>CONDS[r.c]&&ACTS[r.a]),cap=+cfg.cap||0;
  const s={lvl:1,wS:0,lS:0,last:0,fresh:false,round:0};
  return{s,ev(c){const o={};for(const r of rules){if(CONDS[r.c](s,+r.k||0,c,P)){ACTS[r.a](s,+r.v||0,o,r);if(cfg.firstOnly)break}}
      s.fresh=false;if(cap&&s.lvl>cap)s.lvl=cap;s.round++;return o},
    upd(net){s.fresh=true;s.last=net;if(net>0){s.wS++;s.lS=0}else if(net<0){s.lS++;s.wS=0}}}}
function compileCustom(cfg){
  const mode=cfg.mode||(cfg.useCode?'code':'prog');
  if(mode==='rules'){
    if(cfg.game==='b'){const sp=+cfg.spread||8;return{n:cfg.name,custom:true,make:P=>{const E=ruleEngine(cfg,P);let placed=false;
      return{play:cfg.play||'basic',ins:c=>cfg.ins==='always'||(cfg.ins==='tc3'&&c.tc>=3),
        bet:c=>{const o=E.ev(c);if(o.stop)return null;if(o.skip||E.s.lvl<=0){placed=false;return 0}placed=true;let b=P.unit*E.s.lvl;
          if(cfg.count==='hilo')b*=ramp(Math.floor(c.tc),1,sp);if(cfg.count==='wong'){if(c.tc<1){placed=false;return 0}b*=ramp(Math.floor(c.tc),1,sp)}return b},
        after:r=>{if(placed)E.upd(r.net)}}}}}
    return{n:cfg.name,custom:true,make:P=>{const E=ruleEngine(cfg,P);let placed=false;
      return{bets:c=>{const o=E.ev(c);if(o.stop)return null;if(o.skip||E.s.lvl<=0){placed=false;return[]}placed=true;return targetBets(o.target||cfg.target||'rouge',c.hist,P.unit*E.s.lvl)},
        after:r=>{if(placed)E.upd(r.net)}}}}}
  if(mode==='code'&&cfg.code&&cfg.code.trim()){
    const fn=new Function('etat','"use strict";\n'+cfg.code);
    if(cfg.game==='b')return{n:cfg.name,custom:true,make:P=>{const memo={};let last=0,tour=0;
      return{play:cfg.play||'basic',ins:c=>cfg.ins==='always'||(cfg.ins==='tc3'&&c.tc>=3),
        bet:c=>{const v=fn({bankroll:c.bank,bankrollInitiale:P.bank0,unite:P.unit,dernierGain:last,tour:tour++,memo,tc:c.tc,rc:c.rc});
          const x=+v;if(!Number.isFinite(x))throw new Error('La fonction doit renvoyer un nombre (la mise).');return Math.max(0,x)},
        after:r=>{last=r.net}}}};
    return{n:cfg.name,custom:true,make:P=>{const memo={};let last=0,tour=0;
      return{bets:c=>{const v=fn({bankroll:c.bank,bankrollInitiale:P.bank0,unite:P.unit,chance:P.chance||'rouge',historique:c.hist.slice(),dernierGain:last,tour:tour++,memo});
        if(v===null)return null;if(!v)return[];const arr=Array.isArray(v)?v:[v],out=[];
        for(const b of arr){const k=String(b.cible??b.k),a=+(b.mise??b.amt);if(!Number.isFinite(a)||a<=0)continue;
          if(ANN[k])out.push(...annBets(k,a));else{betDef(k);out.push({k,amt:a})}}return out},
        after:r=>{last=r.net}}}}}
  const pc={loss:cfg.loss||['same'],win:cfg.win||['same'],resetWins:+cfg.resetWins||0,cap:+cfg.cap||0,capMode:cfg.capMode||'stay'};
  if(cfg.game==='b'){const sp=+cfg.spread||8;return{n:cfg.name,custom:true,make:P=>{const pr=Prog(pc);
    return{play:cfg.play||'basic',ins:c=>cfg.ins==='always'||(cfg.ins==='tc3'&&c.tc>=3),
      bet:c=>{let b=P.unit*pr.lvl;if(cfg.count==='hilo')b=b*ramp(Math.floor(c.tc),1,sp);if(cfg.count==='wong')b=c.tc<1?0:b*ramp(Math.floor(c.tc),1,sp);return b},
      after:r=>pr.upd(r.net)}}}}
  return{n:cfg.name,custom:true,make:P=>{const pr=Prog(pc);let active=!(+cfg.wait>0),placed=false;
    const tgt=c=>{const t=cfg.target||'rouge',h=c.hist,l=h.length?h[h.length-1]:-1;
      if(t==='follow')return l>0?(REDS.has(l)?'rouge':'noir'):'rouge';
      if(t==='opposite')return l>0?(REDS.has(l)?'noir':'rouge'):'noir';return t};
    return{bets:c=>{placed=false;const t=tgt(c),u=P.unit*pr.lvl;
      if(!active){const w=+cfg.wait;if(!ANN[t]&&c.hist.length>=w){const d=betDef(t.startsWith('n:')?t.slice(2).split(',')[0]:t);
        if(c.hist.slice(-w).every(n=>!d.m[n]))active=true}if(!active)return[]}
      placed=true;return targetBets(t,c.hist,u)},
      after:r=>{if(!placed)return;pr.upd(r.net);if(+cfg.wait>0&&r.net>0)active=false}}}}}

/* ---------- Simulateurs de session ---------- */
function simSessionR(def,P,rng,path){
  const s=def.make(P);let bank=P.bank,peak=bank,mdd=0,wag=0,t=0,ruined=false;const hist=[];
  for(;t<P.rounds;t++){
    if(P.sl&&bank<=P.bank-P.sl)break;if(P.tp&&bank>=P.bank+P.tp)break;
    if(bank<P.minBet){ruined=true;break}
    const bets=s.bets({bank,hist});if(bets===null)break;let tot=0;
    for(const b of bets){b.amt=Math.min(b.amt,P.limit);tot+=b.amt}
    if(tot>bank){const f=bank/tot;for(const b of bets)b.amt*=f;tot=bank}
    const n=Math.floor(rng()*37);const net=tot>0?resolveR(bets,n,P.partage):0;
    bank+=net;wag+=tot;if(bank>peak)peak=bank;if(peak-bank>mdd)mdd=peak-bank;
    hist.push(n);if(hist.length>60)hist.shift();s.after({net,num:n,bets});
    if(path)path[t]=bank}
  if(bank<P.minBet)ruined=true;
  if(path)for(let i=t;i<P.rounds;i++)path[i]=bank;
  return{final:bank,wag,mdd,ruined,rounds:t}}
function simSessionB(def,P,rng,path){
  const R=P.R,S=newShoe(R.decks,R.pen,rng),s=def.make(P);let bank=P.bank,peak=bank,mdd=0,wag=0,t=0,ruined=false;
  const sit={play:'basic',ins:null};
  for(;t<P.rounds;t++){
    if(P.sl&&bank<=P.bank-P.sl)break;if(P.tp&&bank>=P.bank+P.tp)break;
    if(bank<P.minBet){ruined=true;break}
    if(S.pos>=S.cut)reshoe(S,rng);
    let b=s.bet(shoeCtx(S,bank));if(b===null)break;b=Math.min(b,P.limit);
    if(b>bank)b=bank;
    if(!(b>0)){bjRound(S,R,1,sit,rng);if(path)path[t]=bank;continue}
    const r=bjRound(S,R,b,s,rng);bank+=r.net;wag+=r.wag;if(bank>peak)peak=bank;if(peak-bank>mdd)mdd=peak-bank;
    s.after(r);if(path)path[t]=bank}
  if(bank<P.minBet)ruined=true;
  if(path)for(let i=t;i<P.rounds;i++)path[i]=bank;
  return{final:bank,wag,mdd,ruined,rounds:t}}

/* ---------- Espérance exacte de chaque action (composition du sabot, tirages indépendants) ---------- */
function bjEV(pc,up,comp,R,o){let tot=0;for(let v=2;v<=11;v++)tot+=comp[v];const p=new Array(12).fill(0);for(let v=2;v<=11;v++)p[v]=comp[v]/tot;
  const add=(t,s,c)=>{let a=(s?1:0)+(c===11?1:0),t2=t+c;while(t2>21&&a>0){t2-=10;a--}return[t2,a>0]};
  const dm=new Map(),dd=(t,s)=>{const k=t*2+(s?1:0);let m=dm.get(k);if(m)return m;m=new Float64Array(7);
    if(t>21)m[5]=1;else if(t>=17&&!(R.h17&&t===17&&s))m[t-17]=1;
    else for(let c=2;c<=11;c++){if(!p[c])continue;const[t2,s2]=add(t,s,c),r=dd(t2,s2);for(let i=0;i<7;i++)m[i]+=p[c]*r[i]}
    dm.set(k,m);return m};
  const D=new Float64Array(7),peek=!R.enhc&&(up===10||up===11);let norm=0;
  for(let c=2;c<=11;c++)if(p[c]&&!(peek&&up+c===21))norm+=p[c];
  for(let c=2;c<=11;c++){if(!p[c]||(peek&&up+c===21))continue;const q=p[c]/norm;if(up+c===21){D[6]+=q;continue}
    const[t2,s2]=add(up,up===11,c),r=dd(t2,s2);for(let i=0;i<7;i++)D[i]+=q*r[i]}
  const stand=t=>{if(t>21)return-1;let e=D[5]-D[6];for(let d=17;d<=21;d++){const q=D[d-17];e+=t>d?q:t<d?-q:0}return e};
  const bm=new Map(),best=(t,s)=>{if(t>21)return-1;const k=t*2+(s?1:0);let v=bm.get(k);if(v!==undefined)return v;v=t>=21?stand(t):Math.max(stand(t),hit(t,s));bm.set(k,v);return v};
  const hit=(t,s)=>{let e=0;for(let c=2;c<=11;c++){if(!p[c])continue;const[t2,s2]=add(t,s,c);e+=p[c]*best(t2,s2)}return e};
  const dbl=(t,s)=>{let e=0;for(let c=2;c<=11;c++){if(!p[c])continue;const[t2]=add(t,s,c);e+=p[c]*stand(t2)}return 2*e};
  const v=hv(pc);let pBust=0;for(let c=2;c<=11;c++)if(p[c]&&add(v.t,v.soft,c)[0]>21)pBust+=p[c];
  const ev={S:stand(v.t),H:v.t<21?hit(v.t,v.soft):null,D:o.dbl?dbl(v.t,v.soft):null,R:o.surr?-0.5:null,P:null};
  if(o.split){const c=pc[0];let e=0;for(let x=2;x<=11;x++){if(!p[x])continue;const[t2,s2]=add(c,c===11,x);
    e+=p[x]*(c===11?stand(t2):Math.max(best(t2,s2),R.das?dbl(t2,s2):-9))}ev.P=2*e}
  let bestA='S';for(const a of['H','D','P','R'])if(ev[a]!=null&&ev[a]>ev[bestA]+1e-12)bestA=a;
  let W=D[5],T=0,L=D[6];for(let d=17;d<=21;d++){const q=D[d-17];if(v.t>d)W+=q;else if(v.t===d)T+=q;else L+=q}
  if(v.t>21){W=0;T=0;L=1}
  return{ev,best:bestA,pBust,dealer:D,W,T,L,peek}}
/* probabilité d'atteindre +G avant −B (mouvement brownien avec dérive μ, variance σ² par coup) */
function pReach(B,G,mu,s2){if(Math.abs(mu)<1e-12)return B/(B+G);const a=-2*mu/s2;
  if(a>0)return Math.exp(-a*G)*(-Math.expm1(-a*B))/(-Math.expm1(-a*(B+G)));return Math.expm1(a*B)/Math.expm1(a*(B+G))}
