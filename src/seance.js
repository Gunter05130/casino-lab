/* ================= GESTION DE SÉANCE AUTOMATIQUE (roulette et blackjack) ================= */
const SM_DEF={on:false,uMode:'fixe',uPct:1,tpOn:false,tp:5,tpT:'u',slOn:false,sl:20,slT:'u',hard:true,sweep:50,next:true,nextSL:false,evOn:false,evSpins:100,evSL:2,evLoss:0,evMin:0};
/* réglages recommandés, appliqués automatiquement quand on choisit la stratégie */
const SM_PRESET={'u:fibobj':{cfg:{on:true,uMode:'pct',uPct:1,tpOn:true,tp:5,tpT:'u',slOn:true,sl:20,slT:'u',hard:true,sweep:50,next:true,nextSL:false,evOn:true,evSpins:100,evSL:2,evLoss:0,evMin:0},partage:true,
  txt:'Réglages recommandés appliqués : unité 1 % du capital, objectif +5 u, stop-loss dur −20 u, 50 % de chaque séance gagnante en cagnotte, partage activée, fin de soirée après 100 lancers ou 2 stop-loss.'},
 'u:obj1pc':{cfg:{on:true,uMode:'fixe',uPct:1,tpOn:true,tp:5,tpT:'pct',slOn:true,sl:20,slT:'pct',hard:true,sweep:50,next:true,nextSL:false,evOn:true,evSpins:100,evSL:2,evLoss:0,evMin:0},partage:true,
  txt:'Réglages recommandés appliqués : objectif +5 % du capital, stop-loss dur −20 % (aucune série ne peut coûter plus), 50 % de chaque séance gagnante en cagnotte, partage activée, fin de soirée après 100 lancers ou 2 stop-loss.'}};
SM_PRESET['u:obj1pcp']=SM_PRESET['u:obj1pc'];
const SMR={END:{tp:'objectif atteint',sl:'stop-loss atteint',strat:'arrêt prévu par la stratégie',chg:'interrompue (réglages ou stratégie changés)',soiree:'fin de soirée'},
 EV:{spins:'nombre maximal de lancers atteint',sl:'nombre maximal de stop-loss atteint',loss:'perte maximale de la soirée atteinte',time:'durée maximale atteinte'}};
const SM={r:{cfg:null,st:null},b:{cfg:null,st:null},hist:null,ev:{r:null,b:null},evHist:null};
function smLoad(){const s=store.get('seance',{});for(const g of ['r','b'])SM[g].cfg={...SM_DEF,...(s[g]||{})};SM.hist=store.get('seances',[]);SM.ev={r:null,b:null,...store.get('soiree',{})};SM.evHist=store.get('soirees',[])}
const smSave=()=>store.set('seance',{r:SM.r.cfg,b:SM.b.cfg});
const smOn=g=>SM[g].cfg&&SM[g].cfg.on;
const smEnded=g=>{const s=SM[g].st;return smOn(g)&&s&&s.ended?s:null};
function smUnit(g,base){const c=SM[g].cfg;return smOn(g)&&c.uMode==='pct'?Math.max(1,Math.floor(G.bank*c.uPct/100)):base}
const smAmt=(g,v,t)=>{const s=SM[g].st;return t==='pct'?s.start*v/100:v*s.unit};
function smStart(g,unit,strat){const S=SM[g];if(S.st&&!S.st.ended&&S.st.plays>0)smRecord(g,'chg',0);
  if(!smOn(g)){S.st=null;smStatus(g);return}
  S.st={n:SM.hist.filter(h=>h.g===g).length+1,start:G.bank,res:0,unit,plays:0,ended:false,strat};smStatus(g)}
function smPlay(g,net){evNet(g,net);const s=SM[g]&&SM[g].st;if(!s||s.ended)return;s.res+=net;s.plays++}
function smCheck(g){const S=SM[g],c=S.cfg,s=S.st;if(!s||s.ended)return null;
  if(c.tpOn&&s.res>=smAmt(g,c.tp,c.tpT)-1e-9)return'tp';
  if(c.slOn&&s.res<=-smAmt(g,c.sl,c.slT)+1e-9)return'sl';return null}
/* somme qu'on peut encore perdre avant le stop-loss (Infinity si pas de stop dur) */
function smAllow(g){const S=SM[g],c=S.cfg,s=S.st;let a=Infinity;if(s&&!s.ended&&c.slOn&&c.hard)a=smAmt(g,c.sl,c.slT)+s.res;
  const e=evOn(g)?evGet(g):null;if(e&&!e.ended&&c.evLoss>0)a=Math.min(a,e.bank0*c.evLoss/100+e.res);return a===Infinity?a:Math.floor(a*100+1e-6)/100}
function smRecord(g,reason,sweep){const s=SM[g].st;SM.hist.push({g,n:s.n,t:Date.now(),strat:s.strat,start:s.start,res:Math.round(s.res*100)/100,plays:s.plays,sweep,reason});
  if(SM.hist.length>1000)SM.hist.splice(0,SM.hist.length-1000);store.set('seances',SM.hist)}
/* fin de séance : mise en cagnotte, journal, et indique s'il faut enchaîner */
function smEnd(g,reason){const S=SM[g],c=S.cfg,s=S.st;if(!s||s.ended)return null;s.ended=true;S.note='';
  if(reason==='strat'&&s.res<=0)reason=s.res<0?'sl':'strat';s.reason=reason;
  let x=0;if(s.res>0&&c.sweep>0&&W){x=Math.min(Math.floor(s.res*c.sweep/100),Math.floor(G.bank));if(x>0){setBank(G.bank-x);W.cag+=x;wMove('seance',x,{n:s.n});wHeader()}}
  smRecord(g,reason,x);const ev=evOn(g)?evGet(g):null;if(ev&&!ev.ended){ev.ses++;if(reason==='sl')ev.sl++;evSave()}
  const restart=s.plays>0&&c.next&&(s.res>0||reason==='tp'||c.nextSL);
  S.last=`Séance ${s.n} terminée (${SMR.END[reason]||reason}) : <b class="${cls(s.res)}">${sg(s.res)}</b> en ${s.plays} coup${s.plays>1?'s':''}${x>0?`, <b class="pos">${fm(x)}</b> mis en cagnotte`:''}.`;
  return{restart,res:s.res,x,reason}}
function smStatus(g){const el=$('#'+g+'SMs');if(!el)return;const S=SM[g],c=S.cfg,s=S.st,evl=evLine(g);
  if(!smOn(g)){el.innerHTML=evl;$('#'+g+'SMsum').textContent='Gestion de séance automatique : désactivée'+(evOn(g)?' · limite de soirée active':'');return}
  const parts=[],evd=evOn(g)&&evGet(g).ended;if(s&&!s.ended&&!evd){parts.push(`<b>Séance ${s.n}</b> · résultat <b class="${cls(s.res)}">${sg(s.res)}</b> · unité ${fm(s.unit)}`);
    if(c.tpOn)parts.push(`objectif ${sg(smAmt(g,c.tp,c.tpT))}`);if(c.slOn){const a=smAmt(g,c.sl,c.slT);parts.push(`stop −${fm(a)} (reste ${fm(Math.max(0,a+s.res))})`)}}
  el.innerHTML=evl+(parts.length?parts.join(' · '):'')+(S.last?`<div>${S.last}</div>`:'')+(S.note?`<div class="gold">${S.note}</div>`:'');
  $('#'+g+'SMsum').textContent='Gestion de séance automatique : active'+(c.uMode==='pct'?` · unité ${fm(c.uPct)} % du capital`:'')+(c.tpOn?` · objectif +${fm(c.tp)}${c.tpT==='u'?' u':' %'}`:'')+(c.slOn?` · stop −${fm(c.sl)}${c.slT==='u'?' u':' %'}`:'')+(c.sweep?` · ${fm(c.sweep)} % en cagnotte`:'')+(c.evOn?' · limite de soirée':'')}
function smPanel(g){const p=g+'sm';return `<details class="smp" id="${g}SMd"><summary id="${g}SMsum">Gestion de séance automatique</summary>
  <p class="note">S’applique à la stratégie choisie ci-dessus. Une <b>séance</b> commence quand vous choisissez la stratégie. Elle s’arrête à l’objectif ou au stop-loss, met de côté une part du gain, puis peut enchaîner une nouvelle séance avec une unité recalculée.</p>
  <label class="chk"><input type="checkbox" id="${p}On"> Activer la gestion de séance</label>
  <div class="fields">
   <label>Unité<select id="${p}UM"><option value="fixe">Fixe (champ Unité)</option><option value="pct">% du capital de jeu</option></select></label>
   <label>% du capital par unité<input id="${p}UP" type="number" min="0.1" max="50" step="0.1"></label>
   <div class="smf"><label class="smh"><input type="checkbox" id="${p}TO"> Objectif de séance</label><span class="smin"><input id="${p}TP" type="number" min="0.1" step="0.1" aria-label="Objectif"><select id="${p}TT" aria-label="Unité de l’objectif"><option value="u">unités</option><option value="pct">% du capital</option></select></span></div>
   <div class="smf"><label class="smh"><input type="checkbox" id="${p}SO"> Stop-loss</label><span class="smin"><input id="${p}SL" type="number" min="0.1" step="0.1" aria-label="Stop-loss"><select id="${p}ST" aria-label="Unité du stop-loss"><option value="u">unités</option><option value="pct">% du capital</option></select></span></div>
   <label>Part du gain mise en cagnotte (%)<input id="${p}SW" type="number" min="0" max="100" step="5"></label>
  </div>
  <label class="chk"><input type="checkbox" id="${p}HD"> Stop dur : la mise est réduite pour ne jamais dépasser le stop-loss</label>
  <label class="chk"><input type="checkbox" id="${p}NX"> Enchaîner automatiquement une nouvelle séance après une séance gagnante</label>
  <label class="chk"><input type="checkbox" id="${p}NS"> Enchaîner aussi après un stop-loss (déconseillé)</label>
  <div class="smev"><h4>Limite de soirée</h4>
   <label class="chk"><input type="checkbox" id="${p}EO"> Activer la limite de soirée</label>
   <div class="fields">
    <label>${g==='r'?'Lancers':'Mains'} max (0 = sans limite)<input id="${p}EN" type="number" min="0" step="10"></label>
    <label>Stop-loss de séance max (0 = sans limite)<input id="${p}ES" type="number" min="0" step="1"></label>
    <label>Perte max de la soirée, % du capital (0 = aucune)<input id="${p}EL" type="number" min="0" max="100" step="5"></label>
    <label>Durée max en minutes (0 = aucune)<input id="${p}EM" type="number" min="0" step="15"></label>
   </div>
   <div class="row"><button class="sm" id="${g}EvNew" type="button">Commencer une nouvelle soirée</button></div>
   <p class="note">La soirée commence au premier ${g==='r'?'lancer':'coup'} et compte ${g==='r'?'tous les lancers de la roulette, avec ou sans mise':'toutes les mains jouées'}. Quand une limite est atteinte, l’assistant arrête de conseiller des mises jusqu’à ce que vous commenciez une nouvelle soirée. La perte maximale s’applique « en dur » : la mise est réduite pour ne jamais la dépasser. Une soirée repart à zéro d’elle-même après 6 heures sans jouer.</p>
  </div>
  <p class="note">Les unités de l’objectif et du stop-loss sont celles de la séance. Le % du capital se calcule sur le capital de jeu au début de la séance. Le résultat d’une séance compte toutes vos mises jouées pendant celle-ci. La cagnotte se gère dans l’onglet <a href="#portefeuille">Portefeuille</a>.</p>
 </details><div class="note smst" id="${g}SMs"></div>`}
const SMF=[['On','on','c'],['UM','uMode','s'],['UP','uPct','n'],['TO','tpOn','c'],['TP','tp','n'],['TT','tpT','s'],['SO','slOn','c'],['SL','sl','n'],['ST','slT','s'],['SW','sweep','n'],['HD','hard','c'],['NX','next','c'],['NS','nextSL','c'],['EO','evOn','c'],['EN','evSpins','n'],['ES','evSL','n'],['EL','evLoss','n'],['EM','evMin','n']];
function smFill(g){const c=SM[g].cfg;for(const [id,k,t] of SMF){const e=$('#'+g+'sm'+id);if(t==='c')e.checked=!!c[k];else e.value=c[k]}
  $('#'+g+'smUP').disabled=c.uMode!=='pct';smStatus(g)}
function smRead(g){const c=SM[g].cfg;for(const [id,k,t] of SMF){const e=$('#'+g+'sm'+id);c[k]=t==='c'?e.checked:t==='n'?Math.max(0,+e.value||0):e.value}
  c.uPct=clamp(c.uPct||1,.1,50);c.sweep=clamp(c.sweep,0,100);c.evLoss=clamp(c.evLoss,0,100);for(const k of ['evSpins','evSL','evMin'])c[k]=Math.round(c[k]);if(!(c.tp>0))c.tp=SM_DEF.tp;if(!(c.sl>0))c.sl=SM_DEF.sl;smSave();smFill(g)}
function smPreset(g,id){const P=SM_PRESET[id];SM[g].note='';if(!P)return;SM[g].cfg={...SM_DEF,...P.cfg};smSave();smFill(g);
  if(P.partage&&g==='r')$('#rPartage').checked=true;SM[g].note=P.txt;$('#'+g+'SMd').open=true}
function initSeance(){smLoad();$('#aSM').innerHTML=smPanel('r');$('#bSM').innerHTML=smPanel('b');
  for(const g of ['r','b']){smFill(g);for(const [id] of SMF)$('#'+g+'sm'+id).addEventListener('change',()=>{smRead(g);SM[g].note='';if(g==='r')aInit();else bInit()});
    $('#'+g+'EvNew').onclick=()=>evNew(g)}}
function smHistHTML(){const H=(SM.hist||[]).slice().reverse();if(!H.length)return'<p class="note">Aucune séance gérée automatiquement pour l’instant. Activez la gestion de séance dans l’assistant de la roulette ou du blackjack.</p>';
  const done=H.filter(h=>h.reason!=='chg'),won=done.filter(h=>h.res>0),tot=done.reduce((a,h)=>a+h.res,0),sw=H.reduce((a,h)=>a+(h.sweep||0),0);
  return `<div class="kpis">${kpi('Séances terminées',String(done.length))}${kpi('Séances gagnantes',done.length?pc(won.length/done.length):'—')}${kpi('Résultat cumulé',sg(tot),cls(tot))}${kpi('Mis en cagnotte',fm(sw),'pos')}</div>
   <div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Jeu</th><th>Stratégie</th><th>Coups</th><th>Résultat</th><th>En cagnotte</th><th>Fin</th></tr></thead><tbody>${H.slice(0,60).map(h=>`<tr><td data-l="Date">${new Date(h.t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td data-l="Jeu">${h.g==='r'?'Roulette':'Blackjack'}</td><td data-l="Stratégie">${esc(h.strat||'')}</td><td data-l="Coups">${h.plays}</td><td data-l="Résultat" class="${cls(h.res)}">${sg(h.res)}</td><td data-l="En cagnotte">${h.sweep?fm(h.sweep):'—'}</td><td data-l="Fin">${SMR.END[h.reason]||h.reason}</td></tr>`).join('')}</tbody></table></div>`}

/* ---------- limite de soirée ---------- */
const evOn=g=>SM[g].cfg&&SM[g].cfg.evOn;
const evSave=()=>store.set('soiree',{r:SM.ev.r,b:SM.ev.b});
function evGet(g){let e=SM.ev[g];
  if(e&&!e.ended&&Date.now()-(e.last||e.t0)>6*3600e3){evArchive(g,e,'pause');e=null}
  if(e&&e.ended&&Date.now()-(e.t1||e.last||e.t0)>6*3600e3)e=null;
  if(!e){e=SM.ev[g]={t0:Date.now(),last:Date.now(),bank0:G.bank,spins:0,ses:0,sl:0,res:0,ended:false};evSave()}return e}
function evArchive(g,e,reason){if(e.spins>0){SM.evHist.push({g,t0:e.t0,t1:e.t1||e.last||Date.now(),spins:e.spins,ses:e.ses,sl:e.sl,res:Math.round(e.res*100)/100,bank0:e.bank0,reason});
  if(SM.evHist.length>300)SM.evHist.splice(0,SM.evHist.length-300);store.set('soirees',SM.evHist)}}
function evSpin(g){if(!evOn(g))return;const e=evGet(g);if(e.ended)return;e.spins++;e.last=Date.now();evSave()}
function evNet(g,net){if(!evOn(g))return;const e=evGet(g);if(e.ended)return;e.res+=net;e.last=Date.now();if(g==='b')e.spins++;evSave()}
function evCheck(g){if(!evOn(g))return null;const c=SM[g].cfg,e=evGet(g);if(e.ended)return e.reason;
  if(c.evSpins>0&&e.spins>=c.evSpins)return'spins';if(c.evSL>0&&e.sl>=c.evSL)return'sl';
  if(c.evLoss>0&&e.res<=-e.bank0*c.evLoss/100+0.01)return'loss';if(c.evMin>0&&Date.now()-e.t0>=c.evMin*60e3)return'time';return null}
/* fin de soirée : termine la séance en cours, archive, renvoie le message */
function evEnd(g,why){const e=evGet(g),S=SM[g];
  if(!e.ended){if(S.st&&!S.st.ended){if(S.st.plays>0)smEnd(g,'soiree');else S.st.ended=true}
    e.ended=true;e.reason=why;e.t1=Date.now();evSave();evArchive(g,e,why)}
  const min=Math.round(((e.t1||Date.now())-e.t0)/60000);
  return `<b>Soirée terminée</b> (${why==='spins'&&g==='b'?'nombre maximal de mains atteint':SMR.EV[why]||why}) : ${e.spins} ${g==='r'?'lancers':'mains'}, ${e.ses} séance${e.ses>1?'s':''}, résultat <b class="${cls(e.res)}">${sg(e.res)}</b> en ${min} min. C’est le moment de vraiment s’arrêter. <button class="sm" id="${g}EvNew2" type="button">Commencer une nouvelle soirée</button>`}
function evNew(g){const e=SM.ev[g];if(e&&!e.ended&&e.spins>0){e.t1=Date.now();evArchive(g,e,'new')}SM.ev[g]=null;evSave();evGet(g);SM[g].last='';if(g==='r')aInit();else bInit();smStatus(g)}
function evLine(g){if(!evOn(g))return'';const c=SM[g].cfg,e=evGet(g),min=Math.round((Date.now()-e.t0)/60000),u=g==='r'?'lancers':'mains',p=[];
  p.push(`${e.spins}${c.evSpins>0?' / '+c.evSpins:''} ${u}`);if(c.evSL>0)p.push(`stop-loss ${e.sl} / ${c.evSL}`);
  p.push(`résultat <b class="${cls(e.res)}">${sg(e.res)}</b>${c.evLoss>0?` (limite −${fm(e.bank0*c.evLoss/100)})`:''}`);p.push(`${min}${c.evMin>0?' / '+c.evMin:''} min`);
  return `<div class="${e.ended?'neg':''}"><b>Soirée${e.ended?' terminée':''}</b> · ${p.join(' · ')}</div>`}
function evHistHTML(){const H=(SM.evHist||[]).slice().reverse();if(!H.length)return'';
  const R={spins:'lancers ou mains max',sl:'stop-loss max',loss:'perte max',time:'durée max',new:'nouvelle soirée lancée',pause:'reprise après une longue pause'};
  return `<h4 style="margin:16px 0 8px">Soirées</h4><div class="scroll"><table class="stack"><thead><tr><th>Début</th><th>Jeu</th><th>Durée</th><th>Lancers / mains</th><th>Séances</th><th>Stop-loss</th><th>Résultat</th><th>Fin</th></tr></thead><tbody>${H.slice(0,40).map(h=>`<tr><td data-l="Début">${new Date(h.t0).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td data-l="Jeu">${h.g==='r'?'Roulette':'Blackjack'}</td><td data-l="Durée">${Math.round((h.t1-h.t0)/60000)} min</td><td data-l="Lancers">${h.spins}</td><td data-l="Séances">${h.ses}</td><td data-l="Stop-loss">${h.sl}</td><td data-l="Résultat" class="${cls(h.res)}">${sg(h.res)}</td><td data-l="Fin">${R[h.reason]||h.reason}</td></tr>`).join('')}</tbody></table></div>`}
