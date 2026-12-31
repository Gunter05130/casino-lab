/* ===================================================================
   POKER (Texas Hold'em No-Limit) : moteur
   cartes 0..51 : rang = c>>2 (0 = deux … 12 = As), couleur = c&3
   =================================================================== */
const PKR='23456789TJQKA',PKSU=['♠','♥','♦','♣'],PKRN=['2','3','4','5','6','7','8','9','10','V','D','R','A'];
const PKCAT=['Carte haute','Paire','Double paire','Brelan','Quinte','Couleur','Full','Carré','Quinte flush'];
const PKCATP=['carte haute','une paire','une double paire','un brelan','une quinte','une couleur','un full','un carré','une quinte flush'];
const PKRW=['deux','trois','quatre','cinq','six','sept','huit','neuf','dix','valet','dame','roi','as'],PKRWP=['deux','trois','quatre','cinq','six','sept','huit','neuf','dix','valets','dames','rois','as'];
const PKCNT=new Int8Array(13);
function pkPc(x){x=x-((x>>1)&0x5555);x=(x&0x3333)+((x>>2)&0x3333);x=(x+(x>>4))&0x0f0f;return(x+(x>>8))&0x1f}
function pkStraight(m){const x=(m<<1)|((m>>12)&1);for(let h=13;h>=4;h--)if(((x>>(h-4))&31)===31)return h-1;return-1}
function pkKick(m,n,pos){let v=0;for(let r=12;r>=0&&n>0;r--)if(m>>r&1){v|=r<<pos;pos-=4;n--}return v}
/* valeur d'une main de 5 à 7 cartes : plus grand = meilleur ; catégorie = v>>20 */
function pkEval(cs,n){n=n||cs.length;PKCNT.fill(0);let s0=0,s1=0,s2=0,s3=0,all=0;
  for(let i=0;i<n;i++){const c=cs[i],r=c>>2,b=1<<r;PKCNT[r]++;all|=b;const s=c&3;if(s===0)s0|=b;else if(s===1)s1|=b;else if(s===2)s2|=b;else s3|=b}
  let fm=0;if(pkPc(s0)>=5)fm=s0;else if(pkPc(s1)>=5)fm=s1;else if(pkPc(s2)>=5)fm=s2;else if(pkPc(s3)>=5)fm=s3;
  if(fm){const sf=pkStraight(fm);if(sf>=0)return 8<<20|sf<<16}
  let q=-1,t1=-1,t2=-1,p1=-1,p2=-1;
  for(let r=12;r>=0;r--){const k=PKCNT[r];if(k===4)q=r;else if(k===3){if(t1<0)t1=r;else if(t2<0)t2=r}else if(k===2){if(p1<0)p1=r;else if(p2<0)p2=r}}
  if(q>=0)return 7<<20|q<<16|pkKick(all&~(1<<q),1,12);
  if(t1>=0&&(t2>=0||p1>=0))return 6<<20|t1<<16|Math.max(t2,p1)<<12;
  if(fm)return 5<<20|pkKick(fm,5,16);
  const st=pkStraight(all);if(st>=0)return 4<<20|st<<16;
  if(t1>=0)return 3<<20|t1<<16|pkKick(all&~(1<<t1),2,12);
  if(p2>=0)return 2<<20|p1<<16|p2<<12|pkKick(all&~(1<<p1)&~(1<<p2),1,8);
  if(p1>=0)return 1<<20|p1<<16|pkKick(all&~(1<<p1),3,12);
  return pkKick(all,5,16)}
const PKE7=new Int32Array(7);
function pkEval7(h,b){PKE7[0]=h[0];PKE7[1]=h[1];for(let i=0;i<b.length;i++)PKE7[2+i]=b[i];return pkEval(PKE7,2+b.length)}
/* nom d'une main, ex. « Paire de rois », « Quinte au valet » */
function pkName(v){const c=v>>20,a=(v>>16)&15,b=(v>>12)&15,D=w=>(w==='as'?'d’':'de ')+w,A=w=>w==='as'?'à l’as':w==='dame'?'à la dame':'au '+w;
  if(c===8)return a===12?'Quinte flush royale':`Quinte flush ${a===3?'au cinq':A(PKRW[a])}`;if(c===7)return`Carré ${D(PKRWP[a])}`;if(c===6)return`Full aux ${PKRWP[a]} par les ${PKRWP[b]}`;
  if(c===5)return`Couleur ${A(PKRW[a])}`;if(c===4)return`Quinte ${a===3?'au cinq':A(PKRW[a])}`;if(c===3)return`Brelan ${D(PKRWP[a])}`;
  if(c===2)return`Double paire ${PKRWP[a]} et ${PKRWP[b]}`;if(c===1)return`Paire ${D(PKRWP[a])}`;return`Hauteur ${PKRW[a]==='as'?'as':PKRW[a]}`}
const pkCardTxt=c=>PKR[c>>2]+'shdc'[c&3];
function pkParseCard(s){s=String(s).trim();if(!s)return-1;let r=s.slice(0,-1).toUpperCase(),u=s.slice(-1).toLowerCase();if(r==='10')r='T';if(r==='V')r='J';if(r==='D')r='Q';if(r==='R')r='K';
  const ri=PKR.indexOf(r),ui='shdc♠♥♦♣pckt'.indexOf(u);if(ri<0||ui<0)return-1;return ri*4+(ui%4)}
function pkParseCards(s){return String(s||'').replace(/,/g,' ').split(/\s+/).filter(Boolean).flatMap(x=>{if(x.length===4&&!/10/.test(x))return[x.slice(0,2),x.slice(2)];return[x]}).map(pkParseCard)}

/* ---------- 169 mains de départ ---------- */
/* grille 13 × 13 : ligne/colonne 0 = As ; au-dessus de la diagonale = assorties, en dessous = dépareillées */
const pkCls=(a,b)=>{const ra=a>>2,rb=b>>2,hi=Math.max(ra,rb),lo=Math.min(ra,rb);if(ra===rb)return(12-hi)*14;if((a&3)===(b&3))return(12-hi)*13+(12-lo);return(12-lo)*13+(12-hi)};
const PKCL=[...Array(169)].map((_,i)=>{const r=Math.floor(i/13),c=i%13,hi=12-Math.min(r,c),lo=12-Math.max(r,c);const t=r===c?'p':r<c?'s':'o';return{i,hi,lo,t,lab:PKR[hi]+PKR[lo]+(t==='p'?'':t),n:t==='p'?6:t==='s'?4:12}});
const pkLabIdx=l=>{l=l.trim().toUpperCase();const hi=PKR.indexOf(l[0]),lo=PKR.indexOf(l[1]);if(hi<0||lo<0)return-1;if(hi===lo)return(12-hi)*14;const H=Math.max(hi,lo),L=Math.min(hi,lo),t=(l[2]||'').toLowerCase();return t==='s'?(12-H)*13+(12-L):(12-L)*13+(12-H)};
/* combinaisons concrètes d'une classe */
const PKCOMBOS=PKCL.map(k=>{const o=[];for(let s1=0;s1<4;s1++)for(let s2=0;s2<4;s2++){if(k.t==='p'&&s2<=s1)continue;if(k.t==='s'&&s1!==s2)continue;if(k.t==='o'&&s1===s2)continue;o.push([k.hi*4+s1,k.lo*4+s2])}return o});
/* notation des ranges : "22+, A2s+, KTs+, AJo+, KQo, 76s, T9s-65s" */
function pkRange(str){const w=new Float32Array(169);for(let tok of String(str).split(',')){tok=tok.trim();if(!tok)continue;let f=1;const m=tok.match(/^(.*?)(?::([\d.]+))?$/);tok=m[1].trim();if(m[2])f=+m[2];
  const T=tok.toUpperCase();const plus=T.endsWith('+');const base=plus?T.slice(0,-1):T;
  if(base.includes('-')){const[a,b]=base.split('-');const ia=PKR.indexOf(a[0]),ja=PKR.indexOf(a[1]),ib=PKR.indexOf(b[0]),jb=PKR.indexOf(b[1]),t=(a[2]||'').toLowerCase();
    if(ia===ja){for(let r=Math.min(ia,ib);r<=Math.max(ia,ib);r++)w[(12-r)*14]=f}
    else if(ia===ib){for(let r=Math.min(ja,jb);r<=Math.max(ja,jb);r++)w[pkLabIdx(PKR[ia]+PKR[r]+t)]=f}
    else{const d=ia-ja;for(let r=Math.min(ja,jb);r<=Math.max(ja,jb);r++)w[pkLabIdx(PKR[r+d]+PKR[r]+t)]=f}continue}
  const hi=PKR.indexOf(base[0]),lo=PKR.indexOf(base[1]),t=(tok[2]||'').toLowerCase();if(hi<0||lo<0)continue;
  if(hi===lo){if(plus)for(let r=hi;r<=12;r++)w[(12-r)*14]=f;else w[(12-hi)*14]=f;continue}
  const H=Math.max(hi,lo),L=Math.min(hi,lo),ts=t?[t]:['s','o'];
  for(const tt of ts){if(plus)for(let r=L;r<H;r++)w[pkLabIdx(PKR[H]+PKR[r]+tt)]=f;else w[pkLabIdx(PKR[H]+PKR[L]+tt)]=f}}return w}
const pkRangePct=w=>{let n=0;for(let i=0;i<169;i++)n+=w[i]*PKCL[i].n;return n/1326};
function pkRangeTxt(w){/* écriture compacte (approximative) */const out=[];for(let i=0;i<169;i++)if(w[i]>=.5)out.push(PKCL[i].lab);return out.join(', ')}

/* ---------- équité préflop tête-à-tête précalculée (169 × 169, ±0,5 %) ---------- */
let PKEQ=null;
function pkEqInit(){if(PKEQ)return;const raw=atob(PK_EQ_B64),tri=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)tri[i]=raw.charCodeAt(i);
  PKEQ=new Float32Array(169*169);let k=0;for(let i=0;i<169;i++)for(let j=i;j<169;j++){const e=tri[k++]/250;PKEQ[i*169+j]=e;PKEQ[j*169+i]=1-e}for(let i=0;i<169;i++)PKEQ[i*170]=.5}
const pkEqHH=(i,j)=>{pkEqInit();return PKEQ[i*169+j]};
/* compatibilité moyenne : nombre de combinaisons de j encore possibles quand on tient une combinaison de i */
let PKCOMP=null;
function pkCompInit(){if(PKCOMP)return;PKCOMP=new Float32Array(169*169);for(let i=0;i<169;i++)for(let j=0;j<169;j++){let s=0;for(const a of PKCOMBOS[i])for(const b of PKCOMBOS[j])if(a[0]!==b[0]&&a[0]!==b[1]&&a[1]!==b[0]&&a[1]!==b[1])s++;PKCOMP[i*169+j]=s/PKCOMBOS[i].length}}
/* équité d'une classe contre une range (pondérée, avec retrait des cartes) */
function pkEqVsRange(i,w){pkEqInit();pkCompInit();let s=0,n=0;for(let j=0;j<169;j++){if(!w[j])continue;const c=PKCOMP[i*169+j]*w[j];s+=c*PKEQ[i*169+j];n+=c}return n?s/n:.5}
/* classement des 169 mains (équité contre une main au hasard) */
let PKRANK=null,PKRANKPOS=null;
function pkRankInit(){if(PKRANK)return;const all=new Float32Array(169).fill(1),e=PKCL.map(k=>pkEqVsRange(k.i,all));PKRANK=[...Array(169).keys()].sort((a,b)=>e[b]-e[a]);PKRANKPOS=new Int16Array(169);PKRANK.forEach((c,p)=>PKRANKPOS[c]=p);PKRANK.eqR=e}
const PKTOPC={};function pkTop(pct){const k=pct.toFixed(4);if(PKTOPC[k])return PKTOPC[k];pkRankInit();const w=new Float32Array(169);let n=0;const lim=pct*1326;for(const c of PKRANK){if(n>=lim-1e-9)break;w[c]=1;n+=PKCL[c].n}return PKTOPC[k]=w}
const pkTopPctOf=i=>{pkRankInit();let n=0;for(const c of PKRANK){n+=PKCL[c].n;if(c===i)return n/1326}return 1};

/* ---------- groupes de Sklansky ---------- */
const PK_SKL=['AA, KK, QQ, JJ, AKs','TT, AQs, AJs, KQs, AKo','99, JTs, QJs, KJs, ATs, AQo','T9s, KQo, 88, QTs, 98s, J9s, AJo, KTs','77, 87s, Q9s, T8s, KJo, QJo, JTo, 76s, 97s, A9s-A2s, 65s','66, ATo, 55, 86s, KTo, QTo, 54s, K9s, J8s, 75s','44, J9o, 64s, T9o, 53s, 33, 98o, 43s, 22, K8s-K2s, T7s, Q8s','87o, A9o, Q9o, 76o, 42s, 32s, 96s, 85s, J8o, J7s, 65o, 54o, 74s, K9o, T8o'];
const PKSKL=(()=>{const g=new Int8Array(169).fill(9);PK_SKL.forEach((s,k)=>{const w=pkRange(s);for(let i=0;i<169;i++)if(w[i]&&g[i]===9)g[i]=k+1});return g})();

/* ---------- tableaux préflop (cash game 6 joueurs, 100 BB) ---------- */
const PKPOS6=['UTG','HJ','CO','BTN','SB','BB'];
const PKPOSN={UTG:'Under the gun (premier de parole)',HJ:'Hijack',CO:'Cutoff',BTN:'Bouton',SB:'Petite blinde',BB:'Grosse blinde',MP:'Milieu de table',EP:'Début de table'};
const PK_RFI={UTG:'22+, A2s+, KTs+, QTs+, JTs, T9s, 98s, AJo+, KQo',HJ:'22+, A2s+, K9s+, Q9s+, J9s+, T9s, 98s, 87s, 76s, ATo+, KJo+, QJo',
  CO:'22+, A2s+, K6s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, A8o+, KTo+, QTo+, JTo',
  BTN:'22+, A2s+, K2s+, Q4s+, J6s+, T6s+, 96s+, 85s+, 74s+, 64s+, 53s+, 43s, A2o+, K8o+, Q9o+, J9o+, T8o+, 98o, 87o',
  SB:'22+, A2s+, K2s+, Q5s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 54s, A2o+, K9o+, Q9o+, J9o+, T9o'};
/* style LAG : le tableau du TAG, une place plus loin ; au bouton, son propre tableau */
const PK_RFI_LAG={UTG:PK_RFI.HJ,HJ:PK_RFI.CO,CO:PK_RFI.BTN,BTN:'22+, A2s+, K2s+, Q2s+, J4s+, T6s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A2o+, K5o+, Q8o+, J8o+, T8o+, 97o+, 87o, 76o',SB:PK_RFI.BTN};
/* table de 9 joueurs : trois places de plus au début ; ensuite, les mêmes tableaux qu'à 6 */
const PK_RFI9={UTG:'55+, A9s+, KTs+, QTs+, JTs, AQo+',UTG1:'44+, A8s+, KTs+, QTs+, JTs, AJo+',MP:'22+, A5s+, KTs+, QTs+, JTs, T9s, AJo+'};
/* face à une ouverture : [3-bet valeur, 3-bet bluff, suivre] selon la position de l'ouvreur (E = UTG/HJ, L = CO/BTN/SB) et la nôtre (IP, SB, BB) */
const PK_VS={E:{IP:['QQ+, AKs, AKo','A5s-A4s','22-JJ, AQs-ATs, KQs-KJs, QJs, JTs, T9s, 98s, AQo'],SB:['QQ+, AKs, AKo','A5s','JJ-99, AQs, AJs, KQs'],BB:['QQ+, AKs, AKo','A5s-A3s','22-JJ, A2s-AQs, K9s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, 54s, AJo-AQo, KJo+, QJo']},
  L:{IP:['TT+, AQs+, AKo, AQo','A5s-A2s, K9s, 76s, 65s','22-99, AJs-A6s, KTs+, QTs+, J9s+, T9s, 98s, 87s, AJo, KQo'],SB:['99+, ATs+, KQs, AJo+, KQo','A5s-A2s, K9s-KTs, QTs, JTs, 76s, 65s',''],
     BB:['TT+, AJs+, KQs, AQo+','A5s-A2s, K8s-K6s, Q9s, J9s, 86s, 75s, 64s','22-99, A6s-ATs, K2s-KJs, Q2s-QJs, J5s-JTs, T6s-T9s, 96s+, 85s+, 74s+, 63s+, 53s+, 43s, A2o-AJo, K7o+, Q8o+, J8o+, T8o+, 98o, 87o']}};
/* face à un 3-bet : [4-bet valeur, 4-bet bluff, suivre] */
const PK_VS3=['QQ+, AKs, AKo','A5s, A4s','JJ-TT, AQs, AJs, KQs, QJs, JTs'];
const pkW=s=>pkRange(s);
const PKCH={};function pkChart(k){return PKCH[k]||(PKCH[k]=pkW(k))}

/* ---------- tirage aléatoire ---------- */
function pkRng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pkShuffle(d,rnd){for(let i=d.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
const pkDeck=()=>[...Array(52).keys()];

/* ---------- équité par Monte-Carlo (ou énumération exacte quand c'est rapide) ----------
   joueurs : soit [c1,c2] connues, soit {w:Float32Array(169)} = range, soit null = main au hasard ; board : 0 à 5 cartes */
function pkEquity(players,board,trials=3000,rnd=Math.random,accept){const n=players.length,res=new Float64Array(n),tie=new Float64Array(n);board=board||[];
  const dead=new Uint8Array(52);for(const c of board)dead[c]=1;for(const p of players)if(Array.isArray(p)){dead[p[0]]=1;dead[p[1]]=1}
  const live=[];for(let c=0;c<52;c++)if(!dead[c])live.push(c);
  const allKnown=players.every(p=>Array.isArray(p)),need=5-board.length;
  /* énumération exacte : joueurs connus et au plus 2 cartes à venir */
  if(allKnown&&need<=2){const B=board.slice(),hv=new Int32Array(n);let cnt=0;
    const evalB=()=>{let best=-1,nb=0;for(let i=0;i<n;i++){hv[i]=pkEval7(players[i],B);if(hv[i]>best){best=hv[i];nb=1}else if(hv[i]===best)nb++}for(let i=0;i<n;i++)if(hv[i]===best){if(nb===1)res[i]++;else tie[i]+=1/nb}cnt++};
    if(need===0)evalB();else if(need===1){for(const c of live){B[4]=c;evalB()}}else for(let a=0;a<live.length;a++)for(let b=a+1;b<live.length;b++){B[3]=live[a];B[4]=live[b];evalB()}
    return{eq:[...res].map((v,i)=>(v+tie[i])/cnt),win:[...res].map(v=>v/cnt),tie:[...tie].map(v=>v/cnt),n:cnt,exact:true}}
  const hands=players.map(p=>Array.isArray(p)?p:[0,0]),B=new Array(5),hv=new Int32Array(n),used=new Uint8Array(52);let cnt=0;
  const lists=players.map(p=>p&&!Array.isArray(p)&&p.w?pkComboList(p.w):null);
  for(let t=0;t<trials;t++){used.set(dead);let ok=true;
    for(let i=0;i<n;i++){const p=players[i];if(Array.isArray(p))continue;let tries=0,h;
      for(;;){if(lists[i]){const L=lists[i],k=pkPick(L,rnd);h=L.c[k]}else{h=[live[Math.floor(rnd()*live.length)],live[Math.floor(rnd()*live.length)]]}
        if(h[0]!==h[1]&&!used[h[0]]&&!used[h[1]]&&(!accept||!accept[i]||accept[i](h,board)))break;if(++tries>60){ok=false;break}}
      if(!ok)break;hands[i]=h;used[h[0]]=1;used[h[1]]=1}
    if(!ok)continue;
    for(let k=0;k<board.length;k++)B[k]=board[k];for(let k=board.length;k<5;k++){let c;do c=live[Math.floor(rnd()*live.length)];while(used[c]);used[c]=1;B[k]=c}
    let best=-1,nb=0;for(let i=0;i<n;i++){hv[i]=pkEval7(hands[i],B);if(hv[i]>best){best=hv[i];nb=1}else if(hv[i]===best)nb++}
    for(let i=0;i<n;i++)if(hv[i]===best){if(nb===1)res[i]++;else tie[i]+=1/nb}cnt++}
  cnt=cnt||1;return{eq:[...res].map((v,i)=>(v+tie[i])/cnt),win:[...res].map(v=>v/cnt),tie:[...tie].map(v=>v/cnt),n:cnt,exact:false}}
const PKCLCACHE=new WeakMap();
function pkComboList(w){let L=PKCLCACHE.get(w);if(L)return L;const c=[],cw=[];let s=0;for(let i=0;i<169;i++)if(w[i]>0)for(const h of PKCOMBOS[i]){c.push(h);s+=w[i];cw.push(s)}L={c,cw,s};PKCLCACHE.set(w,L);return L}
function pkPick(L,rnd){const x=rnd()*L.s;let lo=0,hi=L.cw.length-1;while(lo<hi){const m=(lo+hi)>>1;if(L.cw[m]<x)lo=m+1;else hi=m}return lo}

/* ---------- tirages et outs ---------- */
function pkDraws(h,b){const all=[...h,...b];let rm=0;const sc=[0,0,0,0],hm=[0,0,0,0];for(const c of all){rm|=1<<(c>>2);sc[c&3]++}for(const c of h)hm[c&3]++;
  const fd=b.length<5&&sc.some((n,s)=>n===4&&hm[s]>0),bdf=b.length===3&&sc.some((n,s)=>n===3&&hm[s]>0);
  const x=(rm<<1)|((rm>>12)&1);let oe=false,gut=0;
  if(b.length<5){for(let lo=0;lo<=9;lo++){const w=(x>>lo)&31;if(pkPc(w)===4){if(w===15||w===30){if(lo+5<=13&&lo>0)oe=true;else gut++}else gut++}}}
  const made=pkEval7(h,b),onBoard=b.length>=5?pkEval(b,5):-1;
  return{fd,bdf,oe:oe&&pkStraight(rm)<0,gut:pkStraight(rm)<0&&!oe&&gut>0,made}}
/* cartes qui améliorent la main du joueur (en utilisant au moins une de ses cartes) */
function pkOuts(h,b){if(b.length<3||b.length>=5)return null;const used=new Set([...h,...b]),cur=pkEval7(h,b),cat=cur>>20,by={};let n=0;
  for(let c=0;c<52;c++){if(used.has(c))continue;const nb=[...b,c],v=pkEval7(h,nb),vc=v>>20,bc=nb.length>=5?pkEval(nb,5)>>20:-1;
    if(vc>cat&&vc>=2&&!(bc>=vc)&&!(vc===2&&cat===1&&pkBoardPairUp(b,c))){n++;(by[vc]=by[vc]||[]).push(c)}}
  return{n,by,cat}}
const pkBoardPairUp=(b,c)=>b.some(x=>x>>2===c>>2);
/* probabilité exacte de toucher au moins un out */
const pkHitP=(outs,unseen,cards)=>cards===1?outs/unseen:1-((unseen-outs)/unseen)*((unseen-1-outs)/(unseen-1));

/* ---------- texture du board ---------- */
function pkTexture(b){if(b.length<3)return null;const rs=b.map(c=>c>>2).sort((a,c)=>c-a),ss=[0,0,0,0];b.forEach(c=>ss[c&3]++);const mx=Math.max(...ss),paired=new Set(rs).size<rs.length;
  let rm=0;rs.forEach(r=>rm|=1<<r);const x=(rm<<1)|((rm>>12)&1);let conn=0;for(let lo=0;lo<=9;lo++)conn=Math.max(conn,pkPc((x>>lo)&31));
  const wet=(mx>=3?2:mx===2?1:0)+(conn>=3?2:conn===2&&b.length===3?1:0);const high=rs[0]>=9;
  const lab=mx>=3?'monocolore':wet>=3?'très coordonné (humide)':wet>=2?'coordonné':paired?'pairé et sec':'sec';return{wet,mx,conn,paired,high,lab,top:rs[0]}}

/* ---------- ICM (Malmuth-Harville) ---------- */
function pkICM(stacks,pay){const n=stacks.length,tot=stacks.reduce((a,b)=>a+b,0),ev=new Float64Array(n);const P=pay.slice(0,n);
  const memo=new Map();
  function rec(mask,place,prob){if(place>=P.length||prob<1e-12)return;let rest=0;for(let i=0;i<n;i++)if(!(mask>>i&1))rest+=stacks[i];if(rest<=0)return;
    for(let i=0;i<n;i++){if(mask>>i&1)continue;const p=prob*stacks[i]/rest;ev[i]+=p*P[place];rec(mask|1<<i,place+1,p)}}
  if(n<=10)rec(0,0,1);return[...ev]}

/* ---------- push/fold tête-à-tête : équilibre de Nash par jeu fictif ----------
   S = tapis effectif en grosses blindes ; SB pousse ou se couche ; BB suit ou se couche ; sans ante */
const PKNASH={};
function pkNash(S,iters=400){iters=Math.max(iters,400);const key=S.toFixed(2);if(PKNASH[key])return PKNASH[key];pkEqInit();pkCompInit();
  const push=new Float64Array(169).fill(1),call=new Float64Array(169).fill(.3);
  for(let it=1;it<=iters;it++){const a=1/(it+1);
    /* meilleure réponse de la BB à la range de poussée moyenne */
    for(let j=0;j<169;j++){let s=0,n=0;for(let i=0;i<169;i++){if(!push[i])continue;const c=PKCOMP[j*169+i]*push[i];s+=c*PKEQ[j*169+i];n+=c}
      const br=n&&(s/n)*2*S-S>-1?1:0;call[j]+=a*(br-call[j])}
    /* meilleure réponse de la SB à la range de suivi moyenne */
    for(let i=0;i<169;i++){let cs=0,ce=0,tot=0;for(let j=0;j<169;j++){const c=PKCOMP[i*169+j];tot+=c;if(!call[j])continue;cs+=c*call[j];ce+=c*call[j]*PKEQ[i*169+j]}
      const pf=(tot-cs)/tot,ev=pf*1+(cs/tot)*((cs?ce/cs:0)*2*S-S);push[i]+=a*((ev>-.5?1:0)-push[i])}}
  const r={S,push:Float32Array.from(push),call:Float32Array.from(call)};r.pushPct=pkRangePct(r.push.map(x=>x>=.5?1:0));r.callPct=pkRangePct(r.call.map(x=>x>=.5?1:0));PKNASH[key]=r;return r}
/* espérance (en BB) de pousser la classe i contre une range de suivi w, tapis S */
function pkPushEV(i,w,S){pkEqInit();pkCompInit();let cs=0,ce=0,tot=0;for(let j=0;j<169;j++){const c=PKCOMP[i*169+j];tot+=c;if(!w[j])continue;cs+=c*w[j];ce+=c*w[j]*PKEQ[i*169+j]}return(tot-cs)/tot*1+(cs/tot)*((cs?ce/cs:0)*2*S-S)}
