/* ===================================================================
   POKER : interface (table contre des bots, aide à la décision, outils, labo)
   =================================================================== */
const PKRK=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const pkC=c=>({r:PKRK[c>>2],s:PKSU[c&3]});
const pkCardH=c=>cardHTML(pkC(c));
const pkCardsH=cs=>cs.map(pkCardH).join('');
const PKAIDS=['pktag','pkgto','pkexploit','pklag','pkabc','pksss','pkrock'];
const PKSLOTS={1:[3],2:[2,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,4,5]};
const PK={cfg:null,T:null,H:null,busy:false,hero:null,aid:null,st:null,lastAdv:null,tool:'eq',view:'table',auto:null};
const pkPct=x=>fm(x*100,x<.1?1:0)+' %';

/* ---------- grille 13 × 13 des mains de départ ---------- */
function pkGrid(colOf,o={}){let s='<div class="pkgrid'+(o.small?' sm':'')+'"'+(o.id?` id="${o.id}"`:'')+'>';
  for(let i=0;i<169;i++){const k=PKCL[i],c=colOf(i)||{};s+=`<div class="pkg${i===o.hl?' hl':''}" data-c="${i}" style="${c.bg?'background:'+c.bg+';':''}${c.fg?'color:'+c.fg:''}" title="${k.lab}${c.t?' : '+esc(c.t):''}">${o.small?'':k.lab}${c.x?`<small>${c.x}</small>`:''}</div>`}
  return s+'</div>'}
const pkWCol=(w,col='#c7363a')=>i=>w[i]>0?{bg:w[i]>=1?col:`color-mix(in srgb, ${col} ${Math.round(w[i]*100)}%, #2a3a30)`,fg:'#fff'}:{};

/* ---------- configuration et état ---------- */
function pkCfgLoad(){PK.cfg={bl:2,buy:100,nb:5,field:'mix',custom:['pktag','pkfish','pkrock','pklag','pklimp'],show:false,speed:1,aid:'pktag',mode:'show',...store.get('pkcfg',{})};
  PK.st={hands:0,net:0,bbnet:0,vpip:0,pfr:0,dec:0,ok:0,won:0,sd:0,curve:[0],...store.get('pkst',{})}}
const pkSave=()=>{store.set('pkcfg',PK.cfg);store.set('pkst',PK.st)};
const PKBL=[[1,2],[2,5],[5,10],[10,20],[25,50]];
function pkBlinds(){const b=PKBL.find(x=>x[1]===PK.cfg.bl)||PKBL[0];return{sb:b[0],bb:b[1]}}
function pkFieldList(){const c=PK.cfg,f=c.field==='custom'?c.custom:PK_FIELDS[c.field]||PK_FIELDS.mix;return f.slice(0,c.nb)}
function pkSit(resume){const c=PK.cfg,{sb,bb}=pkBlinds(),buy=Math.round(c.buy*bb);
  const saved=store.get('pksit',null);let stack;
  if(saved&&saved.stack>0){stack=saved.stack}else{if(G.bank<buy){pkMsg(`<span class="neg">Capital insuffisant</span> : il faut ${fm(buy)} pour une cave de ${c.buy} BB à ${sb}/${bb}. Baissez les blindes ou la cave.`);return}setBank(G.bank-buy);stack=buy}
  const names=[...BOT_NAMES,['Yanis','#d1495b',0],['Clara','#6a994e',1]];const fl=pkFieldList();
  const seats=[{id:'hero',name:'Vous',hero:true,stack,col:'#e8c55e'}];
  fl.forEach((sid,k)=>{const nm=names[k%names.length];seats.push({id:'b'+k,name:nm[0],col:nm[1],strat:sid,stack:Math.round(bb*(PSTRAT[sid].buy||100)*(.8+Math.random()*.6))})});
  if(saved&&saved.seats&&saved.seats.length===seats.length)saved.seats.forEach((s,k)=>{if(k&&s.strat===seats[k].strat)seats[k].stack=s.stack});
  PK.T={sb,bb,btn:saved&&saved.btn!=null?saved.btn%seats.length:Math.floor(Math.random()*seats.length),seats,stats:{},trials:220,rnd:Math.random,hideStrat:true};
  PK.hero=seats[0];pkPersist();pkRender();if(!resume)pkNext()}
function pkPersist(){if(!PK.T){store.set('pksit',null);return}store.set('pksit',{stack:PK.hero.stack,btn:PK.T.btn,seats:PK.T.seats.map(s=>({strat:s.strat,stack:s.stack}))})}
function pkLeave(){if(!PK.T)return;if(PK.H&&!PK.H.done){pkMsg('Terminez la main en cours avant de quitter la table.');return}
  const s=PK.hero.stack;setBank(G.bank+s);G.curve.push(G.bank);store.set('curve',G.curve);try{walletAfterPlay()}catch(e){}
  PK.T=null;PK.H=null;store.set('pksit',null);pkRender();pkMsg(`Vous quittez la table avec ${fm(s)} : remis dans votre capital.`)}
function pkRebuy(){if(!PK.T||(PK.H&&!PK.H.done))return;const {bb}=pkBlinds(),buy=Math.round(PK.cfg.buy*bb),add=Math.max(0,buy-PK.hero.stack);if(!add){pkMsg('Votre tapis est déjà au niveau de la cave.');return}
  if(G.bank<add){pkMsg('<span class="neg">Capital insuffisant pour recaver.</span>');return}setBank(G.bank-add);PK.hero.stack+=add;pkPersist();pkRender();pkMsg(`Recave de ${fm(add)} : tapis remis à ${fm(PK.hero.stack)}.`)}

/* ---------- déroulement ---------- */
const pkDelay=()=>RM?0:[900,550,250][PK.cfg.speed]??550;
async function pkNext(){const T=PK.T;if(!T||PK.busy)return;clearTimeout(PK.auto);
  if(PK.hero.stack<=0){pkMsg('Vous n’avez plus de jetons : <b>recavez</b> ou quittez la table.');pkRender();return}
  /* les bots à court de jetons recavent */
  const {bb}=pkBlinds();T.seats.forEach(s=>{if(!s.hero&&s.stack<bb*30){s.stack=Math.round(bb*(PSTRAT[s.strat].buy||100));s.rebuy=true}});
  T.btn=(T.btn+1)%T.seats.length;pkPersist();
  PK.H=pkNewHand(T);PK.H.heroI=PK.H.ps.findIndex(p=>p.s.hero);PK.lastAdv=null;PK.fb='';pkMsg(`Main n° ${PK.st.hands+1} · blindes ${T.sb}/${T.bb} · vous êtes <b>${PK.H.ps[PK.H.heroI].pos}</b> (${PKPOSN[PK.H.ps[PK.H.heroI].pos]||''}).`);sfxPk('deal');pkRender();await pkRun()}
async function pkRun(){const H=PK.H;PK.busy=true;try{
  while(!H.done&&H.toAct!==H.heroI){await sleep(pkDelay());if(PK.H!==H)return;const j=H.toAct,s=H.ps[j].s,st=H.street,d=pkDecide(H,j,s.strat,{trials:T3trials()});pkApply(H,j,d.a,d.to);sfxPk(d.a);H.ps[j].why=d.why;pkRender();if(H.street!==st&&!H.done){await sleep(pkDelay()*.6);sfxPk('deal')}}
  }finally{PK.busy=false}
  if(H.done)pkEnd();else{pkAidCalc();pkRender()}}
const T3trials=()=>220;
function pkHero(a,to){const H=PK.H;if(!H||H.done||H.toAct!==H.heroI||PK.busy)return;const adv=PK.lastAdv;
  if(adv&&PK.cfg.mode!=='off'){const o0=pkOpts(H,H.heroI),norm=x=>x==='b'?'r':(x==='k'||x==='c')&&o0.canCheck?'k':x;PK.st.dec++;const ok=norm(a)===norm(adv.a);if(ok)PK.st.ok++;
    PK.fb=(H.street?['','Au flop','Au turn','À la river'][H.street]:'Préflop')+' : '+(ok?`<span class="pos"><b>conforme</b></span> à la stratégie ${esc(PSTRAT[PK.cfg.aid].n)}.`:`<span class="neg"><b>écart</b></span> : la stratégie ${esc(PSTRAT[PK.cfg.aid].n)} conseillait « ${pkActTxt(adv,H)} » (${esc(adv.why)}).`);pkSave()}
  const st=H.street;pkApply(H,H.heroI,a,to);sfxPk(a);H.ps[H.heroI].why='';PK.aid=null;pkRender();pkRun()}
function pkEnd(){const H=PK.H,me=H.ps[H.heroI],{bb}=pkBlinds();PK.st.hands++;PK.st.net+=me.net;PK.st.bbnet+=me.net/bb;
  const pre=me.acts[0];if(pre.some(a=>a==='c'||a==='r'||a==='b')&&!(me.pos==='BB'&&pre.every(a=>a==='k')))PK.st.vpip++;if(pre.some(a=>a==='r'||a==='b'))PK.st.pfr++;
  if(me.net>0)PK.st.won++;if(H.shown&&!me.fold)PK.st.sd++;PK.st.curve.push(Math.round(PK.st.bbnet*10)/10);if(PK.st.curve.length>2000)PK.st.curve.splice(0,PK.st.curve.length-2000);
  pkPersist();pkSave();sfxPk(me.net>0?'win':'end');pkRender();
  const w=H.ps.filter(p=>p.won>0).map(p=>`${esc(p.name)} ${H.shown&&!p.fold?`(${esc(pkName(pkEval7(p.hole,H.board)).toLowerCase())})`:''} +${fm(p.won)}`).join(', ');
  pkMsg(`${me.net>0?`<span class="pos"><b>Vous gagnez ${fm(me.net)}</b></span>`:me.net<0?`<span class="neg"><b>Vous perdez ${fm(-me.net)}</b></span>`:'<b>Main nulle</b>'} · ${w}`);
  if(PK.cfg.autoNext)PK.auto=setTimeout(()=>{if(PK.H===H&&location.hash==='#poker')pkNext()},2600)}
function sfxPk(k){try{if(typeof sfx==='undefined')return;if(k==='deal')sfx.card();else if(k==='c'||k==='r'||k==='b')sfx.chip();else if(k==='win')sfx.win()}catch(e){}}
function pkActTxt(d,H){const o=pkOpts(H,H.toAct>=0?H.toAct:H.heroI);if(d.a==='f')return'se coucher';if(d.a==='k')return'checker';if(d.a==='c')return o.toCall>=PK.hero.stack&&o.toCall>0?'suivre à tapis':`suivre ${fm(o.toCall)}`;
  const to=Math.max(o.minTo,Math.min(o.maxTo,Math.round(d.to)));return(o.canCheck?'miser ':'relancer à ')+fm(to)+(to>=o.maxTo?' (tapis)':'')}

/* ---------- aide à la décision ---------- */
function pkAidCalc(){const H=PK.H,i=H.heroI,p=H.ps[i];if(PK.cfg.mode==='off'){PK.aid=null;PK.lastAdv=null;return}
  const d=pkDecide(H,i,PK.cfg.aid,{trials:900});PK.lastAdv=d;const o=pkOpts(H,i),pot=o.pot,cls=pkCls(p.hole[0],p.hole[1]);
  const A={d,o,cls,pos:p.pos};
  if(H.street>0){const e=pkHeroEq(H,i,2500);A.eq=e.eq;A.nOpp=e.n;A.made=pkEval7(p.hole,H.board);A.outs=pkOuts(p.hole,H.board);A.dr=pkDraws(p.hole,H.board);A.tx=pkTexture(H.board);
    const vsRand=pkEquity([p.hole,...H.ps.filter((q,j)=>j!==i&&!q.fold).map(()=>null)],H.board,1500);A.eqR=vsRand.eq[0]}
  A.need=o.toCall?o.toCall/(pot+o.toCall):0;A.spr=Math.min(p.st,...H.ps.filter((q,j)=>j!==i&&!q.fold).map(q=>q.st))/Math.max(1,pot);PK.aid=A}
function pkAidHTML(){const H=PK.H;if(!H)return'<p class="note">Asseyez-vous à la table : l’aide détaille chaque décision (équité, cote du pot, outs, conseil de la stratégie choisie).</p>';
  if(H.done||H.toAct!==H.heroI){const me=H.ps[H.heroI];return`<p class="note">${H.done?'Main terminée.':'Les adversaires parlent…'}</p>${me&&me.hole?`<p>Votre main : <b>${PKCL[pkCls(me.hole[0],me.hole[1])].lab}</b></p>`:''}${PK.fb?`<div class="fb">${PK.fb}</div>`:''}`}
  const A=PK.aid;if(!A)return'<p class="note">Aide désactivée.</p>';const k=PKCL[A.cls],hide=PK.cfg.mode==='hide',S=PSTRAT[PK.cfg.aid];let s='';
  s+=`<div class="kpis">${kpi('Position',A.pos)}${kpi('Main',k.lab)}${kpi('Pot',fm(A.o.pot))}${A.o.toCall?kpi('À payer',fm(A.o.toCall)):''}</div>`;
  if(H.street===0){const top=pkTopPctOf(A.cls);s+=`<p>${k.lab} fait partie du <b>top ${pkPct(top)}</b> des mains de départ (groupe de Sklansky ${PKSKL[A.cls]<9?PKSKL[A.cls]:'hors groupes'}).</p>`;
    const ch=pkAidChart(H,A);if(ch)s+=`<p class="note">${ch.t}</p>${pkGrid(ch.col,{hl:A.cls,small:true})}${ch.leg||''}`}
  else{s+=`<p><b>${esc(pkName(A.made))}</b>${A.dr.fd?' · tirage couleur':''}${A.dr.oe?' · tirage quinte par les deux bouts':A.dr.gut?' · tirage quinte ventral':''} · board ${A.tx.lab}</p>`;
    s+=bar('Équité vs ranges estimées',A.eq,pkPct(A.eq),'#e8c55e')+bar(`Équité vs ${A.nOpp>1?A.nOpp+' mains':'une main'} au hasard`,A.eqR,pkPct(A.eqR));
    if(A.o.toCall)s+=bar('Équité nécessaire (cote du pot)',A.need,pkPct(A.need),'#c7363a');
    if(A.outs&&A.outs.n){const unseen=52-2-H.board.length,c1=pkHitP(A.outs.n,unseen,1),c2=H.street===1?pkHitP(A.outs.n,unseen,2):null;
      s+=`<p class="note">${A.outs.n} out${A.outs.n>1?'s':''} pour améliorer (${Object.entries(A.outs.by).map(([c,l])=>`${l.length} pour ${PKCATP[c]}`).join(', ')}). Prochaine carte : ${pkPct(c1)} (règle du 2 : ≈ ${A.outs.n*2} %)${c2!=null?` · d’ici la river : ${pkPct(c2)} (règle du 4 : ≈ ${Math.min(100,A.outs.n*4)} %)`:''}.</p>`}
    s+=`<p class="note">SPR (tapis / pot) : ${fm(A.spr,1)}${A.spr<3?' → main « engagée » : avec une bonne paire, on va à tapis':A.spr>10?' → tapis profonds : prudence avec une seule paire':''}.</p>`}
  if(hide)s+=`<div class="sugg">Conseil masqué : décidez, puis comparez avec la stratégie ${esc(S.n)}.</div>`;
  else s+=`<div class="sugg">Conseil (${esc(S.n)}) : <b>${pkActTxt(A.d,H)}</b><br><span class="note">${esc(A.d.why||'')}</span></div>`;
  if(PK.fb)s+=`<div class="fb">${PK.fb}</div>`;return s}
function pkAidChart(H,A){const p=H.ps[H.heroI],pos=p.pos,nR=H.nR;
  if(nR===0&&H.limp===0&&pos!=='BB'){const w=pkChart(PK_RFI[pos]||PK_RFI.BTN);return{t:`Range d’ouverture ${pos} du TAG (${pkPct(pkRangePct(w))} des mains) : votre main est encadrée.`,col:pkWCol(w,'#2c9a50')}}
  if(nR===1&&H.agg>=0){const op=H.ps[H.agg],grp=['UTG','HJ'].includes(op.pos)?'E':'L',rel=pos==='BB'?'BB':pos==='SB'?'SB':'IP',V=PK_VS[grp][rel];
    const a=pkChart(V[0]),b=pkChart(V[1]),c=pkChart(V[2]||'');return{t:`Face à une ouverture ${op.pos} (${rel==='IP'?'vous parlez après lui':rel}) : rouge = 3-bet valeur, orange = 3-bet bluff, vert = suivre.`,col:i=>a[i]?{bg:'#c7363a',fg:'#fff'}:b[i]?{bg:'#d9822b',fg:'#fff'}:c[i]?{bg:'#2c9a50',fg:'#fff'}:{}}}
  if(nR===2){const a=pkChart(PK_VS3[0]),b=pkChart(PK_VS3[1]),c=pkChart(PK_VS3[2]);return{t:'Face à un 3-bet : rouge = 4-bet valeur, orange = 4-bet bluff, vert = suivre.',col:i=>a[i]?{bg:'#c7363a',fg:'#fff'}:b[i]?{bg:'#d9822b',fg:'#fff'}:c[i]?{bg:'#2c9a50',fg:'#fff'}:{}}}
  return null}

/* ---------- rendu de la table ---------- */
function pkMsg(h){const e=$('#pkMsg');if(e)e.innerHTML=h}
function pkRender(){if(!$('#pkTableW'))return;const T=PK.T,H=PK.H,c=PK.cfg;
  $('#pkSetup').hidden=!!T;$('#pkPlay').hidden=!T;$('#pkBankI').textContent=`Capital ${fm(G.bank)}`;
  if(!T){$('#pkFelt').innerHTML=`<div class="pkcenter"><p>Table de Texas Hold’em No-Limit.<br>Choisissez vos réglages puis asseyez-vous.</p></div>`;$('#pkAid').innerHTML=pkAidHTML();$('#pkActs').hidden=true;pkStatsR();return}
  const nb=T.seats.length-1,slots=[0,...PKSLOTS[nb]];let s='';
  T.seats.forEach((seat,k)=>{const p=H?H.ps.find(q=>q.s===seat):null,slot=slots[k],turn=H&&!H.done&&p&&H.ps.indexOf(p)===H.toAct;
    const show=p&&(seat.hero||(H.done&&H.shown&&!p.fold));const st=seat.hero?null:pkStatOf(T,{s:seat,name:seat.name});
    const cards=p&&p.hole&&!(p.fold&&!seat.hero)?(show?pkCardsH(p.hole):'<div class="card back"></div><div class="card back"></div>'):'';
    const isBtn=H?(H.n===2?H.ps.indexOf(p)===0:p&&p.pos==='BTN'):k===T.btn;
    s+=`<div class="pkseat s${slot}${p&&p.fold?' fold':''}${turn?' turn':''}${seat.hero?' hero':''}${p&&H.done&&p.won>0?' win':''}">
      <div class="pkcards">${cards}</div>
      <div class="pknm"><span class="bav" style="background:${seat.col}">${esc(seat.name[0])}</span><b>${esc(seat.name)}</b>${p?`<span class="pkpos">${p.pos}</span>`:''}${isBtn?'<span class="pkdb">D</span>':''}</div>
      <div class="pkst">${fm(p?p.st:seat.stack)}${p&&p.allin&&!p.fold?' · <b>tapis</b>':''}</div>
      ${!seat.hero&&(c.show||st)?`<div class="pkty">${c.show?esc(PSTRAT[seat.strat].n):'lu : '+pkTypeOf(st)}</div>`:''}
      ${p&&p.acts[H.street]&&p.acts[H.street].length&&!H.done?`<div class="pkla">${pkLastTxt(p,H)}</div>`:''}
      ${p&&H.done&&p.won>0?`<div class="pkla win">+${fm(p.won)}</div>`:''}
      ${p&&p.bet>0&&!H.done?`<div class="pkbet">${fm(p.bet)}</div>`:''}</div>`});
  const pot=H?pkPot(H):0;
  s+=`<div class="pkcenter"><div class="pkboard">${H?pkCardsH(H.board):''}${H?'<div class="card ghost"></div>'.repeat(5-H.board.length):''}</div><div class="pkpot">${H?`Pot ${fm(pot)}`:''}${H&&H.done&&H.pots?(n=>n>1?` · ${n} pots (pot principal + annexe${n>2?'s':''})`:'')(new Set(H.pots.map(q=>q.sig).filter(Boolean)).size):''}</div></div>`;
  $('#pkFelt').innerHTML=s;
  /* barre d'actions */
  const my=H&&!H.done&&H.toAct===H.heroI&&!PK.busy;$('#pkActs').hidden=false;
  ['#pkFold','#pkCall','#pkRaise','#pkAmt','#pkAmtN'].forEach(x=>$(x).disabled=!my);$$('#pkPre button').forEach(b=>b.disabled=!my);
  $('#pkNextB').hidden=!(H&&H.done)&&!!H;$('#pkLeaveB').disabled=!!(H&&!H.done);$('#pkRebuyB').disabled=!!(H&&!H.done);
  if(my){const o=pkOpts(H,H.heroI);$('#pkCall').textContent=o.canCheck?'Checker':o.toCall>=H.ps[H.heroI].st?`Suivre à tapis (${fm(o.toCall)})`:`Suivre ${fm(o.toCall)}`;
    $('#pkFold').textContent=o.canCheck?'Se coucher (inutile : checkez)':'Se coucher';$('#pkRaise').hidden=!o.canR;$('#pkAmtW').hidden=!o.canR;
    const a=$('#pkAmt');a.min=o.minTo;a.max=o.maxTo;a.step=1;if(!(+a.value>=o.minTo&&+a.value<=o.maxTo)||PK.amtFor!==H.hist.length){a.value=pkDefaultSize(H,o);PK.amtFor=H.hist.length}
    $('#pkAmtN').value=a.value;pkRaiseLbl();
    const cl=v=>Math.round(Math.max(o.minTo,Math.min(o.maxTo,v)));$('#pkPre').innerHTML=(H.street===0?[['2,5 BB',2.5*H.bb+H.limp*H.bb],['3 BB',3*H.bb+H.limp*H.bb],['3 × la relance',H.cur*3]].filter((x,k)=>H.nR===0?k<2:k===2):[['⅓ pot',1/3],['½ pot',.5],['⅔ pot',2/3],['Pot',1]].map(([l,f])=>[l,H.cur+f*(o.pot+o.toCall)])).map(([l,v])=>`<button class="sm" data-v="${cl(v)}">${l}</button>`).join('')+`<button class="sm" data-v="${o.maxTo}">Tapis</button>`}
  else{$('#pkCall').textContent='Checker / suivre';$('#pkRaise').hidden=false}
  $('#pkAid').innerHTML=pkAidHTML();$('#pkLog').innerHTML=H?H.log.slice(-14).map(l=>`<div>${esc(l)}</div>`).join(''):'';pkStatsR()}
function pkLastTxt(p,H){const a=p.acts[H.street].slice(-1)[0];return a==='f'?'Couché':a==='k'?'Check':a==='c'?(p.allin?'Suit (tapis)':'Suit'):a==='b'?(p.allin?'Tapis':'Mise'):p.allin?'Tapis':'Relance'}
function pkDefaultSize(H,o){if(H.street===0)return Math.round(Math.max(o.minTo,Math.min(o.maxTo,H.nR===0?2.5*H.bb+H.limp*H.bb:H.cur*3)));return Math.round(Math.max(o.minTo,Math.min(o.maxTo,o.canCheck?o.pot*.66:H.cur*3)))}
function pkRaiseLbl(){const H=PK.H;if(!H||H.done)return;const o=pkOpts(H,H.heroI),v=+$('#pkAmt').value;$('#pkRaise').textContent=(o.canCheck?'Miser ':'Relancer à ')+fm(v)+(v>=o.maxTo?' (tapis)':'')}
function pkStatsR(){const s=PK.st,el=$('#pkStats');if(!el)return;const {bb}=pkBlinds();
  el.innerHTML=`<div class="kpis">${kpi('Mains jouées',s.hands)}${kpi('Résultat',sg(s.net),cls(s.net))}${kpi('BB / 100 mains',s.hands?sg(s.bbnet/s.hands*100,1):'—',cls(s.bbnet))}${kpi('VPIP / PFR',s.hands?pc(s.vpip/s.hands,0)+' / '+pc(s.pfr/s.hands,0):'—')}${kpi('Décisions conformes',s.dec?pc(s.ok/s.dec,0):'—')}</div>
   ${s.hands>=20?`<p class="note">VPIP = part des mains où vous mettez de l’argent volontairement ; PFR = part des mains relancées préflop. Un TAG est vers 20-25 % / 16-20 %.${s.vpip/s.hands>.35?' <b>Vous jouez beaucoup de mains</b> : c’est la première fuite des débutants.':''}</p>`:''}
   ${s.curve.length>3?'<svg class="chart" id="pkCurve" style="height:170px"></svg>':''}<button class="sm" id="pkReset">Remettre les statistiques à zéro</button>`;
  if(s.curve.length>3)draw($('#pkCurve'),()=>lineChart($('#pkCurve'),{lines:[{y:s.curve,c:'#e8c55e',w:2}],ref:0,xlab:'mains',fy:v=>fm(v,0)+' BB'}));
  $('#pkReset').onclick=()=>{PK.st={hands:0,net:0,bbnet:0,vpip:0,pfr:0,dec:0,ok:0,won:0,sd:0,curve:[0]};pkSave();pkStatsR()}}

/* ---------- outils ---------- */
function pkTools(){const t=PK.tool,el=$('#pkToolB');$$('#pkToolT button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  if(t==='eq')el.innerHTML=pkToolEq();if(t==='odds')el.innerHTML=pkToolOdds();if(t==='charts')el.innerHTML=pkToolCharts();if(t==='push')el.innerHTML=pkToolPush();if(t==='icm')el.innerHTML=pkToolICM();if(t==='var')el.innerHTML=pkToolVar();
  pkToolBind(t)}
function pkToolEq(){return`<h3>Calculateur d’équité</h3><p class="note">Pour chaque joueur : deux cartes (ex. <code>As Kd</code>, <code>10h 10c</code>), une range (ex. <code>JJ+, AKs, AQo+</code>) ou laissez vide pour une main au hasard. Board facultatif (0, 3, 4 ou 5 cartes). Couleurs : s = pique, h = cœur, d = carreau, c = trèfle.</p>
  <div class="fields" id="pkEqP">${[['As Ks'],['QQ'],[''],['']].map((v,k)=>`<label>Joueur ${k+1}<input data-k="${k}" value="${v[0]}" placeholder="${k<2?'':'(vide = absent)'}"></label>`).join('')}</div>
  <label>Board<input id="pkEqB" placeholder="ex. Qh 7c 2s"></label>
  <div class="row"><button class="pri" id="pkEqGo">Calculer</button><button id="pkEqRand">Exemple au hasard</button></div><div id="pkEqR"></div>
  <details class="panel" style="margin-top:10px"><summary>Éditeur de range (cliquez les cases puis copiez la range dans un joueur)</summary><div id="pkEqG">${pkGrid(()=>({}),{})}</div><p class="note" id="pkEqGt"></p><div class="row"><button class="sm" id="pkEqGp">Mettre dans le joueur 2</button><button class="sm" id="pkEqGc">Vider</button></div></details>`}
function pkToolOdds(){return`<h3>Cotes du pot et outs</h3><div class="grid2" style="gap:14px"><div><div class="fields"><label>Pot avant la mise adverse<input id="pkOdP" type="number" value="100"></label><label>Mise adverse à payer<input id="pkOdB" type="number" value="50"></label></div><div id="pkOdR"></div></div>
  <div><div class="fields"><label>Nombre d’outs<input id="pkOuN" type="number" value="9" min="1" max="25"></label><label>Moment<select id="pkOuS"><option value="1">Sur le flop (2 cartes à venir)</option><option value="2">Sur le turn (1 carte)</option></select></label></div><div id="pkOuR"></div></div></div>
  <h3>Outs courants</h3><div class="scroll"><table><thead><tr><th>Tirage</th><th>Outs</th><th>Flop → river</th><th>Turn → river</th></tr></thead><tbody>${[['Tirage couleur',9],['Quinte par les deux bouts',8],['Couleur + quinte par les deux bouts',15],['Couleur + quinte ventrale',12],['Quinte ventrale',4],['Deux overcards',6],['Paire → brelan (set)',2],['Double paire → full',4],['Une overcard',3]].map(([n,o])=>`<tr><td>${n}</td><td>${o}</td><td>${pkPct(pkHitP(o,47,2))}</td><td>${pkPct(pkHitP(o,46,1))}</td></tr>`).join('')}</tbody></table></div>
  <h3>Mes outs sur un board</h3><div class="fields"><label>Ma main<input id="pkOmH" value="Ah 5h"></label><label>Board (3 ou 4 cartes)<input id="pkOmB" value="Kh 9h 4c"></label></div><button id="pkOmGo">Compter</button><div id="pkOmR"></div>`}
function pkToolCharts(){const opts=[['rfi:UTG','Ouverture UTG'],['rfi:HJ','Ouverture HJ'],['rfi:CO','Ouverture CO'],['rfi:BTN','Ouverture bouton'],['rfi:SB','Ouverture petite blinde'],['vs:E:IP','Contre une ouverture UTG/HJ, en position'],['vs:E:BB','Contre une ouverture UTG/HJ, depuis la BB'],['vs:L:IP','Contre une ouverture CO/BTN, en position'],['vs:L:SB','Contre une ouverture CO/BTN, depuis la SB'],['vs:L:BB','Contre une ouverture CO/BTN, depuis la BB'],['vs3','Face à un 3-bet'],['skl','Groupes de Sklansky'],['rank','Classement des 169 mains']];
  return`<h3>Tableaux préflop (cash game, 6 joueurs, 100 BB)</h3><label>Tableau<select id="pkChSel">${opts.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label><div id="pkChR"></div>`}
function pkChartView(v){const leg=(l)=>`<div class="bsleg">${l.map(([c,t])=>`<span><i style="background:${c};color:#fff">&nbsp;</i>${t}</span>`).join('')}</div>`;
  if(v.startsWith('rfi:')){const pos=v.slice(4),w=pkChart(PK_RFI[pos]);return`<p>${PKPOSN[pos]} : on ouvre (relance à 2,5 BB${pos==='SB'?', 3 BB depuis la petite blinde':''}) <b>${pkPct(pkRangePct(w))}</b> des mains, on jette le reste. Pas de limp.</p>${pkGrid(pkWCol(w,'#2c9a50'))}<p class="note">Range : ${esc(PK_RFI[pos])}</p>`}
  if(v.startsWith('vs:')){const[,g,r]=v.split(':'),V=PK_VS[g][r],a=pkChart(V[0]),b=pkChart(V[1]),c=pkChart(V[2]||'');
    return`${pkGrid(i=>a[i]?{bg:'#c7363a',fg:'#fff'}:b[i]?{bg:'#d9822b',fg:'#fff'}:c[i]?{bg:'#2c9a50',fg:'#fff'}:{})}${leg([['#c7363a',`3-bet valeur (${pkPct(pkRangePct(a))})`],['#d9822b',`3-bet bluff (${pkPct(pkRangePct(b))})`],['#2c9a50',`Suivre (${pkPct(pkRangePct(c))})`]])}<p class="note">${r==='SB'?'Depuis la petite blinde, le TAG joue « 3-bet ou se coucher » : suivre hors de position avec la BB derrière coûte cher.':r==='BB'?'Depuis la grosse blinde, on a déjà investi 1 BB et on obtient une bonne cote : la défense est large.':'En position, on peut suivre davantage : on parlera en dernier après le flop.'}</p>`}
  if(v==='vs3'){const a=pkChart(PK_VS3[0]),b=pkChart(PK_VS3[1]),c=pkChart(PK_VS3[2]);return`${pkGrid(i=>a[i]?{bg:'#c7363a',fg:'#fff'}:b[i]?{bg:'#d9822b',fg:'#fff'}:c[i]?{bg:'#2c9a50',fg:'#fff'}:{})}${leg([['#c7363a','4-bet valeur'],['#d9822b','4-bet bluff (bloqueur à l’as)'],['#2c9a50','Suivre (de préférence en position)']])}`}
  if(v==='skl'){const cols=['#7a1020','#b8433f','#d9822b','#e2b955','#8db255','#2c9a50','#2f7f9e','#3d6fd0'];return`${pkGrid(i=>PKSKL[i]<9?{bg:cols[PKSKL[i]-1],fg:'#fff',x:PKSKL[i]}:{})}${leg(cols.map((c,k)=>[c,'Groupe '+(k+1)]))}<p class="note">David Sklansky a classé les mains en 8 groupes. Règle historique : en début de table, groupes 1-2 (voire 3) ; au milieu, jusqu’à 4 ; en fin de table, jusqu’à 5-6.</p>`}
  pkRankInit();return`${pkGrid(i=>{const t=pkTopPctOf(i);return{bg:`hsl(${Math.round(120-t*120)},55%,${30+t*10}%)`,fg:'#fff',x:Math.round(t*100)}})}<p class="note">Chiffre = la main fait partie du top X % (classement par équité contre une main au hasard). Ce classement sert aux ranges « top X % ».</p>`}
function pkToolPush(){return`<h3>Push or fold : équilibre de Nash en tête-à-tête</h3><p class="note">Petite blinde contre grosse blinde, sans ante. La petite blinde pousse tapis ou se couche ; la grosse blinde suit ou se couche. Calcul exact sur les 169 mains (équités préflop précalculées, retrait des cartes), par jeu fictif.</p>
  <label>Tapis effectif : <b id="pkPuSv">10</b> BB<input id="pkPuS" type="range" min="1" max="20" step=".5" value="10"></label><div id="pkPuR"></div>
  <h3>Jusqu’à combien de BB pousser chaque main ?</h3><button id="pkPuT">Calculer le tableau (1 à 20 BB)</button><div id="pkPuTR"></div>`}
function pkToolICM(){return`<h3>Calculateur ICM (modèle de Malmuth-Harville)</h3><p class="note">L’ICM convertit des tapis de tournoi en espérance de gain réel. Un jeton perdu vaut plus qu’un jeton gagné : il faut donc plus d’équité pour s’engager près des places payées.</p>
  <div class="fields"><label>Tapis (séparés par des virgules)<input id="pkIcS" value="5000, 3000, 1500, 500"></label><label>Prix (en % ou montants)<input id="pkIcP" value="50, 30, 20"></label></div><button class="pri" id="pkIcGo">Calculer</button><div id="pkIcR"></div>`}
function pkToolVar(){return`<h3>Variance, taux de gain et bankroll</h3><div class="fields"><label>Taux de gain (BB/100)<input id="pkVaW" type="number" value="5" step=".5"></label><label>Écart-type (BB/100)<input id="pkVaS" type="number" value="90"></label><label>Nombre de mains<input id="pkVaN" type="number" value="20000"></label><label>Bankroll (en caves de 100 BB)<input id="pkVaB" type="number" value="25"></label></div><button class="pri" id="pkVaGo">Calculer</button><div id="pkVaR"></div>`}
function pkToolBind(t){
  if(t==='eq'){const go=()=>{const ins=[...$$('#pkEqP input')],pl=[],lab=[];for(const x of ins){const v=x.value.trim();if(!v&&+x.dataset.k>=2)continue;if(!v){pl.push(null);lab.push('Au hasard');continue}
      const cs=pkParseCards(v);if(cs.length===2&&cs.every(c=>c>=0)){pl.push(cs);lab.push(cs.map(pkCardTxt).join(' '))}else{const w=pkRange(v);if(pkRangePct(w)>0){pl.push({w});lab.push(`${v} (${pkPct(pkRangePct(w))})`)}else{$('#pkEqR').innerHTML=`<p class="neg">Joueur ${+x.dataset.k+1} : saisie non reconnue.</p>`;return}}}
      const b=$('#pkEqB').value.trim()?pkParseCards($('#pkEqB').value):[];if(b.some(c=>c<0)||[0,3,4,5].indexOf(b.length)<0){$('#pkEqR').innerHTML='<p class="neg">Board : 0, 3, 4 ou 5 cartes valides.</p>';return}
      const known=[...b,...pl.filter(Array.isArray).flat()];if(new Set(known).size!==known.length){$('#pkEqR').innerHTML='<p class="neg">Une même carte apparaît deux fois.</p>';return}
      const t0=performance.now(),r=pkEquity(pl,b,30000);
      $('#pkEqR').innerHTML=`<div class="bars">${pl.map((p,k)=>bar(esc(lab[k]),r.eq[k],pkPct(r.eq[k]))).join('')}</div><p class="note">${r.exact?`Calcul exact (${fm(r.n)} boards)`:`Monte-Carlo, ${fm(r.n)} donnes (précision ≈ ±${fm(100/Math.sqrt(r.n),1)} pt)`} · égalités : ${pl.map((p,k)=>pkPct(r.tie[k])).join(' / ')} · ${fm(performance.now()-t0,0)} ms</p>`};
    $('#pkEqGo').onclick=go;$('#pkEqRand').onclick=()=>{const d=pkShuffle(pkDeck(),Math.random);$$('#pkEqP input')[0].value=pkCardTxt(d[0])+' '+pkCardTxt(d[1]);$$('#pkEqP input')[1].value=pkCardTxt(d[2])+' '+pkCardTxt(d[3]);$('#pkEqB').value=d.slice(4,7).map(pkCardTxt).join(' ');go()};
    const gw=new Float32Array(169);const gr=()=>{$('#pkEqG').innerHTML=pkGrid(pkWCol(gw,'#c7363a'));$('#pkEqGt').textContent=`${pkRangeTxt(gw)||'(vide)'} — ${pkPct(pkRangePct(gw))} des mains`};
    $('#pkEqG').onclick=e=>{const c=e.target.closest('[data-c]');if(!c)return;gw[+c.dataset.c]=gw[+c.dataset.c]?0:1;gr()};$('#pkEqGc').onclick=()=>{gw.fill(0);gr()};$('#pkEqGp').onclick=()=>{$$('#pkEqP input')[1].value=pkRangeTxt(gw);go()};go()}
  if(t==='odds'){const od=()=>{const P=+$('#pkOdP').value,B=+$('#pkOdB').value;if(!(P>=0&&B>0))return;const need=B/(P+2*B);
      $('#pkOdR').innerHTML=`<div class="kpis">${kpi('Pot final si vous suivez',fm(P+2*B))}${kpi('Cote',`${fm((P+B)/B,1)} contre 1`)}${kpi('Équité nécessaire',pkPct(need))}</div><p class="note">Vous payez ${fm(B)} pour gagner ${fm(P+B)} : il faut gagner au moins ${pkPct(need)} des fois pour que suivre soit rentable (sans compter les cotes implicites). Pour un bluff de l’adversaire, sa mise doit réussir ${pkPct(B/(P+B))} du temps pour être rentable.</p>`};
    const ou=()=>{const n=+$('#pkOuN').value,s=+$('#pkOuS').value;if(!(n>0))return;const ex=s===1?pkHitP(n,47,2):pkHitP(n,46,1),ex1=s===1?pkHitP(n,47,1):null,ru=Math.min(1,n*(s===1?4:2)/100);
      $('#pkOuR').innerHTML=`<div class="kpis">${kpi('Probabilité exacte',pkPct(ex))}${kpi(`Règle du ${s===1?4:2}`,pkPct(ru))}${ex1!=null?kpi('Turn seulement',pkPct(ex1)):''}</div><p class="note">${s===1?`Sur le flop, 47 cartes inconnues : P = 1 − (${47-n}/47 × ${46-n}/46). Attention : la règle du 4 suppose que vous verrez les deux cartes ; si l’adversaire mise encore au turn, comptez plutôt la règle du 2 carte par carte.`:`Sur le turn, 46 cartes inconnues : P = ${n}/46.`}</p>`};
    ['#pkOdP','#pkOdB'].forEach(x=>$(x).oninput=od);['#pkOuN','#pkOuS'].forEach(x=>$(x).oninput=ou);od();ou();
    $('#pkOmGo').onclick=()=>{const h=pkParseCards($('#pkOmH').value),b=pkParseCards($('#pkOmB').value);if(h.length!==2||h.some(c=>c<0)||b.length<3||b.length>4||b.some(c=>c<0)){$('#pkOmR').innerHTML='<p class="neg">Saisie invalide.</p>';return}
      const o=pkOuts(h,b),un=52-2-b.length;$('#pkOmR').innerHTML=`<p>Main actuelle : <b>${pkName(pkEval7(h,b))}</b>. ${o.n} carte${o.n>1?'s':''} améliore${o.n>1?'nt':''} votre main : ${Object.entries(o.by).map(([c,l])=>`<b>${PKCATP[c]}</b> avec ${l.map(pkCardTxt).join(' ')}`).join(' ; ')||'aucune'}.</p><p class="note">Probabilité de toucher : ${pkPct(pkHitP(o.n,un,1))} à la prochaine carte${b.length===3?`, ${pkPct(pkHitP(o.n,un,2))} d’ici la river`:''}. Méfiez-vous des outs « sales » : une carte qui vous donne une couleur peut aussi donner un full à l’adversaire si le board est pairé.</p>`};$('#pkOmGo').click()}
  if(t==='charts'){const f=()=>{$('#pkChR').innerHTML=pkChartView($('#pkChSel').value)};$('#pkChSel').onchange=f;f()}
  if(t==='push'){const f=()=>{const S=+$('#pkPuS').value;$('#pkPuSv').textContent=fm(S,1);const r=pkNash(S);
      $('#pkPuR').innerHTML=`<div class="grid2" style="gap:12px"><div><h4>Petite blinde : pousser ${pkPct(r.pushPct)}</h4>${pkGrid(pkWCol(r.push.map(x=>x>=.5?1:0),'#c7363a'))}</div><div><h4>Grosse blinde : suivre ${pkPct(r.callPct)}</h4>${pkGrid(pkWCol(r.call.map(x=>x>=.5?1:0),'#3d6fd0'))}</div></div>
       <p class="note">À ${fm(S,1)} BB, pousser avec n’importe quelle main de la grille rouge est rentable (et inexploitable) contre une BB qui suit avec la grille bleue. Moins le tapis est profond, plus on pousse large : la blinde et la mise forcée pèsent plus lourd par rapport au tapis.</p>`};
    $('#pkPuS').oninput=f;f();
    $('#pkPuT').onclick=async()=>{const el=$('#pkPuTR'),mx=new Float32Array(169);for(let S=1;S<=20;S++){el.innerHTML=`<p class="note">Calcul… ${S} / 20</p>`;await sleep(0);const r=pkNash(S,300);for(let i=0;i<169;i++)if(r.push[i]>=.5)mx[i]=S}
      el.innerHTML=pkGrid(i=>({bg:mx[i]>=20?'#7a1020':mx[i]>=10?'#c7363a':mx[i]>=5?'#d9822b':mx[i]>0?'#e2b955':'',fg:mx[i]?'#fff':'',x:mx[i]>=20?'20+':mx[i]?fm(mx[i]):''}))+'<p class="note">Chiffre = tapis maximal (en BB) jusqu’auquel la petite blinde pousse cette main à l’équilibre. Inspiré des tableaux de Sklansky-Chubukov, mais à l’équilibre de Nash (la BB suit correctement).</p>'}}
  if(t==='icm'){$('#pkIcGo').onclick=()=>{const st=$('#pkIcS').value.split(/[,; ]+/).map(Number).filter(x=>x>0),pay=$('#pkIcP').value.split(/[,; ]+/).map(Number).filter(x=>x>=0);if(st.length<2||!pay.length||st.length>10){$('#pkIcR').innerHTML='<p class="neg">2 à 10 tapis, au moins un prix.</p>';return}
      const ev=pkICM(st,pay),tot=st.reduce((a,b)=>a+b,0),pt=pay.slice(0,st.length).reduce((a,b)=>a+b,0);
      $('#pkIcR').innerHTML=`<div class="scroll"><table><thead><tr><th>Joueur</th><th>Tapis</th><th>% des jetons</th><th>Espérance ICM</th><th>% du prize pool</th></tr></thead><tbody>${st.map((s,k)=>`<tr><td>${k+1}</td><td>${fm(s)}</td><td>${pkPct(s/tot)}</td><td>${fm(ev[k],2)}</td><td>${pkPct(ev[k]/pt)}</td></tr>`).join('')}</tbody></table></div><p class="note">Le gros tapis vaut moins que sa part de jetons, le petit tapis plus : c’est pour cela qu’à la bulle les petits tapis doivent se battre et les moyens éviter les gros coups.</p>`};$('#pkIcGo').click()}
  if(t==='var'){$('#pkVaGo').onclick=()=>{const w=+$('#pkVaW').value,s=+$('#pkVaS').value,n=+$('#pkVaN').value,B=+$('#pkVaB').value*100;const m=w*n/100,sd=s*Math.sqrt(n/100),pl=normCdf(-m/sd),wr=w/100,s1=s/10,ror=wr>0?Math.exp(-2*wr*B/(s1*s1)):1;
      const paths=[...Array(12)].map(()=>{let x=0;const y=[0];const st=Math.max(1,Math.floor(n/150));for(let k=0;k<n;k+=st){x+=wr*st+s1*Math.sqrt(st)*gaussR();y.push(x)}return y});
      $('#pkVaR').innerHTML=`<div class="kpis">${kpi('Gain attendu',sg(m,0)+' BB')}${kpi('Intervalle à 95 %',`${sg(m-1.96*sd,0)} à ${sg(m+1.96*sd,0)} BB`)}${kpi('Probabilité d’être perdant',pkPct(pl))}${kpi('Risque de ruine',pkPct(ror))}</div><svg class="chart" id="pkVaC"></svg>
       <p class="note">12 trajectoires possibles pour le même joueur (même taux de gain). Le risque de ruine suit la formule R = exp(−2·w·B/σ²), avec w et σ par main. Pour un risque de 5 %, il faut ${wr>0?fm(-Math.log(.05)*s1*s1/(2*wr)/100,0)+' caves':'une bankroll infinie (taux de gain négatif)'}.</p>`;
      draw($('#pkVaC'),()=>lineChart($('#pkVaC'),{lines:paths.map((y,k)=>({y,c:`hsl(${k*30},60%,60%)`,w:1.3})),ref:0,xmax:n,xlab:'mains',fy:v=>fm(v,0)+' BB'}))};$('#pkVaGo').click()}}
const gaussR=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
function normCdf(x){const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p}

/* ---------- vue Poker ---------- */
function pkShow(){if(!PK.cfg)pkCfgLoad();$$('#pkTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===PK.view));$('#pkTableV').hidden=PK.view!=='table';$('#pkToolsV').hidden=PK.view!=='tools';
  if(PK.view==='tools')pkTools();else{pkSetupR();pkRender();if(PK.T&&!PK.H)pkNext()}}
function pkSetupR(){const c=PK.cfg,el=$('#pkSetupF');if(!el)return;const opt=(v,l,cur)=>`<option value="${v}"${String(v)===String(cur)?' selected':''}>${l}</option>`;
  el.innerHTML=`<label>Blindes<select id="pkCBl">${PKBL.map(b=>opt(b[1],`${b[0]} / ${b[1]}`,c.bl)).join('')}</select></label>
   <label>Cave (en grosses blindes)<select id="pkCBuy">${[20,40,60,100,150,200].map(x=>opt(x,`${x} BB`,c.buy)).join('')}</select></label>
   <label>Adversaires<select id="pkCNb">${[1,2,3,4,5].map(x=>opt(x,x===1?'1 (tête-à-tête)':x+' bots',c.nb)).join('')}</select></label>
   <label>Type de table<select id="pkCF">${Object.keys(PK_FIELDN).map(k=>opt(k,PK_FIELDN[k],c.field)).join('')}${opt('custom','Personnalisée',c.field)}</select></label>
   <div id="pkCCust" ${c.field==='custom'?'':'hidden'}>${[0,1,2,3,4].map(k=>`<label>Bot ${k+1}<select data-k="${k}">${Object.keys(PSTRAT).map(s=>opt(s,PSTRAT[s].n,c.custom[k])).join('')}</select></label>`).join('')}</div>
   <p class="note">Cave : ${fm(c.buy*pkBlinds().bb)} prélevés sur votre capital (${fm(G.bank)}).</p>`;
  $('#pkCBl').onchange=e=>{c.bl=+e.target.value;pkSave();pkSetupR()};$('#pkCBuy').onchange=e=>{c.buy=+e.target.value;pkSave();pkSetupR()};$('#pkCNb').onchange=e=>{c.nb=+e.target.value;pkSave()};
  $('#pkCF').onchange=e=>{c.field=e.target.value;pkSave();pkSetupR()};$$('#pkCCust select').forEach(s=>s.onchange=()=>{c.custom[+s.dataset.k]=s.value;pkSave()});
  $('#pkAidS').innerHTML=PKAIDS.map(s=>opt(s,PSTRAT[s].n,c.aid)).join('');$('#pkAidM').value=c.mode;$('#pkShowS').checked=c.show;$('#pkAutoN').checked=!!c.autoNext;$('#pkSpeed').value=c.speed}
function initPoker(){pkCfgLoad();
  $('#pkTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;PK.view=b.dataset.t;pkShow()};
  $('#pkToolT').onclick=e=>{const b=e.target.closest('button');if(!b)return;PK.tool=b.dataset.t;pkTools()};
  $('#pkSitB').onclick=()=>pkSit();$('#pkLeaveB').onclick=pkLeave;$('#pkRebuyB').onclick=pkRebuy;$('#pkNextB').onclick=()=>{PK.fb='';pkNext()};
  $('#pkFold').onclick=()=>pkHero('f');$('#pkCall').onclick=()=>{const o=pkOpts(PK.H,PK.H.heroI);pkHero(o.canCheck?'k':'c')};$('#pkRaise').onclick=()=>pkHero('r',+$('#pkAmt').value);
  $('#pkAmt').oninput=()=>{$('#pkAmtN').value=$('#pkAmt').value;pkRaiseLbl()};$('#pkAmtN').onchange=()=>{$('#pkAmt').value=$('#pkAmtN').value;$('#pkAmtN').value=$('#pkAmt').value;pkRaiseLbl()};
  $('#pkPre').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#pkAmt').value=b.dataset.v;$('#pkAmtN').value=b.dataset.v;pkRaiseLbl()};
  $('#pkAidS').onchange=e=>{PK.cfg.aid=e.target.value;pkSave();if(PK.H&&!PK.H.done&&PK.H.toAct===PK.H.heroI){pkAidCalc();pkRender()}};
  $('#pkAidM').onchange=e=>{PK.cfg.mode=e.target.value;pkSave();if(PK.H&&!PK.H.done&&PK.H.toAct===PK.H.heroI){pkAidCalc();pkRender()}};
  $('#pkShowS').onchange=e=>{PK.cfg.show=e.target.checked;pkSave();pkRender()};$('#pkAutoN').onchange=e=>{PK.cfg.autoNext=e.target.checked;pkSave()};$('#pkSpeed').onchange=e=>{PK.cfg.speed=+e.target.value;pkSave()};
  document.addEventListener('keydown',e=>{if(location.hash!=='#poker'||e.target.matches('input,select,textarea'))return;const k=e.key.toLowerCase(),H=PK.H;
    if(H&&!H.done&&H.toAct===H.heroI&&!PK.busy){if(k==='f')$('#pkFold').click();else if(k==='c'||k==='k')$('#pkCall').click();else if(k==='r'&&!$('#pkRaise').hidden)$('#pkRaise').click()}
    else if((k===' '||k==='enter')&&PK.T&&(!H||H.done)){e.preventDefault();$('#pkNextB').click()}});
  /* reprise d'une table en cours */
  if(store.get('pksit',null))pkSit(true);else pkRender()}

/* ---------- Labo : simulation de stratégies de poker ---------- */
const LP={sel:new Set(['pktag','pkgto','pkexploit','pklag','pkfish','pkmaniac']),field:'mix',hands:10000,trials:60,seed:2026,run:0,res:null};
function lpRender(){const el=$('#lPk');if(!el)return;
  $('#lpList').innerHTML=Object.keys(PSTRAT).map(id=>`<label class="chk"><input type="checkbox" data-id="${id}"${LP.sel.has(id)?' checked':''}> ${esc(PSTRAT[id].n)}</label>`).join('');
  $('#lpField').innerHTML=Object.keys(PK_FIELDN).map(k=>`<option value="${k}"${k===LP.field?' selected':''}>${PK_FIELDN[k]}</option>`).join('');$('#lpHands').value=LP.hands;$('#lpTrials').value=LP.trials;$('#lpSeed').value=LP.seed}
async function lpRun(){const ids=[...LP.sel];if(!ids.length){$('#lpStatus').textContent='Cochez au moins une stratégie.';return}const run=++LP.run,field=PK_FIELDS[LP.field],N=LP.hands,res=[];
  $('#lpRes').innerHTML='';const t0=performance.now();
  for(let k=0;k<ids.length;k++){const r=pkSimCand(ids[k],field,N,LP.seed,LP.trials);for(;;){const fin=r(300);$('#lpProg').style.width=((k+(r.res.h/N))/ids.length*100)+'%';$('#lpStatus').textContent=`${PSTRAT[ids[k]].n} : ${fm(r.res.h)} / ${fm(N)} mains`;await sleep(0);if(LP.run!==run)return;if(fin)break}res.push(r.res)}
  LP.res={res,field:LP.field,N};$('#lpStatus').textContent=`Terminé en ${fm((performance.now()-t0)/1000,1)} s.`;lpShow()}
function lpShow(){const R=LP.res;if(!R)return;const cols=['#e8c55e','#4b7fd1','#c7363a','#2c9a50','#d9822b','#8e6cc0','#2a9d8f','#e07a5f','#9aa','#c99a10','#6a994e'];
  const rows=R.res.map((r,k)=>{const s=pkSimSummary(r),st=r.st,sig=Math.abs(s.bb100)>s.ci;const need=s.bb100>0?-Math.log(.05)*(s.sd100/10)**2/(2*s.bb100/100)/100:null;
    return`<tr><td><span style="color:${cols[k%cols.length]}">●</span> ${esc(PSTRAT[r.id].n)}</td><td class="${cls(s.bb100)}"><b>${sg(s.bb100,1)}</b></td><td>± ${fm(s.ci,1)}</td><td>${fm(s.sd100,0)}</td><td>${pc(st.vpip/st.h,0)}</td><td>${pc(st.pfr/st.h,0)}</td><td>${fm(st.bet/(st.call||1),1)}</td><td>${st.saw?pc(st.wtsd/st.saw,0):'—'}</td><td>${sig?(s.bb100>0?'<span class="pos">gagnante</span>':'<span class="neg">perdante</span>'):'non significatif'}</td><td>${need?fm(need,0)+' caves':'—'}</td></tr>`}).join('');
  $('#lpRes').innerHTML=`<div class="panel"><h3>Résultats : ${fm(R.N)} mains par stratégie, ${esc(PK_FIELDN[R.field])}</h3>
   <div class="scroll"><table><thead><tr><th>Stratégie</th><th>BB/100</th><th>IC 95 %</th><th>Écart-type BB/100</th><th>VPIP</th><th>PFR</th><th>AF</th><th>WTSD</th><th>Verdict</th><th>Bankroll (ruine 5 %)</th></tr></thead><tbody>${rows}</tbody></table></div>
   <svg class="chart" id="lpChart"></svg><p class="note">Courbes : gains cumulés en grosses blindes. Chaque stratégie joue au même siège contre le même champ, avec les mêmes cartes (nombres aléatoires communs), tapis remis à 100 BB à chaque main (20 BB pour le short stack). BB/100 = gain moyen pour 100 mains. AF = (mises + relances) / suivis après le flop. WTSD = part des flops vus qui vont à l’abattage. Une stratégie n’est « gagnante » que si l’intervalle de confiance exclut 0 : au poker, la variance est énorme et il faut des dizaines de milliers de mains pour conclure.</p></div>`;
  draw($('#lpChart'),()=>lineChart($('#lpChart'),{lines:R.res.map((r,k)=>({y:r.cum,c:cols[k%cols.length],w:2})),ref:0,xmax:R.N,xlab:'mains',fy:v=>fm(v,0)+' BB'}))}
function initPkLab(){if(!$('#lPk'))return;lpRender();
  $('#lpList').onchange=e=>{const c=e.target.closest('input');if(!c)return;c.checked?LP.sel.add(c.dataset.id):LP.sel.delete(c.dataset.id)};
  $('#lpField').onchange=e=>LP.field=e.target.value;$('#lpHands').onchange=e=>LP.hands=Math.max(500,Math.min(100000,+e.target.value||10000));$('#lpTrials').onchange=e=>LP.trials=+e.target.value;$('#lpSeed').onchange=e=>LP.seed=+e.target.value||1;
  $('#lpRun').onclick=lpRun;$('#lpStop').onclick=()=>{LP.run++;$('#lpStatus').textContent='Arrêté.'}}
