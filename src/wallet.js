/* ================= PORTEFEUILLE : capital de jeu + cagnotte ================= */
let W=null;
const WT={depart:'Départ',retrait:'Mis de côté',auto:'Mis de côté (automatique)',seance:'Mis de côté (fin de séance)',remise:'Remis en jeu',apport:'Apport d’argent',reset:'Nouveau départ'};
function wLoad(){W=store.get('wallet',null);
  if(!W){W={cag:0,apports:1000,mv:[{t:Date.now(),type:'depart',amt:1000,bank:1000,cag:0}],pts:[[G.bank,0]],peak:Math.max(1000,G.bank),auto:{on:false,ref:1000,pal:200,pct:50}};
    if(Math.abs(G.bank-1000)>.005)W.note=`Votre capital était de ${fm(G.bank)} à l’ouverture du portefeuille : le résultat de vos parties précédentes (${sg(G.bank-1000)}) est compté dans le résultat de jeu.`;wSave()}}
const wSave=()=>store.set('wallet',W);
const wTotal=()=>G.bank+W.cag;
function wHeader(){const e=$('#hCag');if(e&&W)e.textContent=fm(W.cag)}
function wPoint(){W.pts.push([G.bank,W.cag]);if(W.pts.length>3000)W.pts.splice(0,W.pts.length-3000);const t=wTotal();if(t>W.peak)W.peak=t}
function wBusy(){return R0.spinning||!['bet','done'].includes(BJ.phase)}
function wMove(type,amt,extra){amt=Math.round(amt*100)/100;W.mv.push({t:Date.now(),type,amt,bank:G.bank,cag:W.cag,...extra});if(W.mv.length>2000)W.mv.splice(1,W.mv.length-2000);wPoint();wSave();wHeader()}
/* appelé après chaque partie (roulette ou blackjack) */
function walletAfterPlay(){if(!W)return;const a=W.auto;
  if(a.on&&a.pal>0&&G.bank>=a.ref+a.pal){const x=Math.floor((G.bank-a.ref)*a.pct/100);if(x>0){setBank(G.bank-x);W.cag+=x;wMove('auto',x);return}}
  wPoint();if(W.pts.length%20===0)wSave()}
function wMsg(t,ok){const m=$('#wMsg');m.innerHTML=`<span class="${ok?'pos':'neg'}">${t}</span>`}
function wAmt(sel){const v=parseFloat(String($(sel).value).replace(/\s/g,'').replace(',','.'));return Number.isFinite(v)&&v>0?Math.round(v*100)/100:0}
function wOut(v){if(wBusy())return wMsg('Attendez la fin du tour ou de la main en cours.');if(!v)return wMsg('Indiquez un montant.');if(v>G.bank+1e-9)return wMsg(`Vous n’avez que ${fm(G.bank)} sur le capital de jeu.`);
  setBank(G.bank-v);W.cag+=v;wMove('retrait',v);wMsg(`${fm(v)} mis de côté dans la cagnotte.`,true);wRender()}
function wIn(v){if(wBusy())return wMsg('Attendez la fin du tour ou de la main en cours.');if(!v)return wMsg('Indiquez un montant.');if(v>W.cag+1e-9)return wMsg(`La cagnotte ne contient que ${fm(W.cag)}.`);
  const last=G.log.slice(-5),chase=last.length>=3&&last.reduce((a,e)=>a+e.n,0)<0;
  W.cag-=v;setBank(G.bank+v);wMove('remise',v,{chase});wMsg(`${fm(v)} remis sur le capital de jeu.${chase?' Attention : vous venez de perdre, c’est souvent le moment où l’on cherche à se refaire.':''}`,!chase);wRender()}
function wDep(v){if(!v)return wMsg('Indiquez un montant.');if(wBusy())return wMsg('Attendez la fin du tour ou de la main en cours.');setBank(G.bank+v);W.apports+=v;wMove('apport',v);wMsg(`Apport de ${fm(v)} ajouté au capital de jeu. Il compte comme de l’argent sorti de votre poche.`,true);wRender()}
let wResetArm=0;
function wReset(){const v=wAmt('#wStart')||1000;if(wBusy())return wMsg('Attendez la fin du tour ou de la main en cours.');
  if(Date.now()-wResetArm>6000){wResetArm=Date.now();$('#wReset').textContent='Cliquez encore pour confirmer';return wMsg(`Le capital et la cagnotte vont repartir de ${fm(v)} et 0. Votre historique de parties est conservé.`)}
  wResetArm=0;$('#wReset').textContent='Recommencer';setBank(v);W.cag=0;W.apports=v;W.peak=v;W.note='';W.pts=[[v,0]];W.mv.push({t:Date.now(),type:'reset',amt:v,bank:v,cag:0});wSave();wHeader();
  G.curve=[v];store.set('curve',G.curve);if(typeof aInit==='function')aInit();wMsg(`Nouveau départ avec ${fm(v)}.`,true);wRender()}
function wRender(){if(!W)return;const T=wTotal(),res=T-W.apports,a=W.auto,ref=a.ref;
  const mv=W.mv,ret=mv.filter(m=>m.type==='retrait'||m.type==='auto'||m.type==='seance'),rem=mv.filter(m=>m.type==='remise'),chase=rem.filter(m=>m.chase);
  const sumA=l=>l.reduce((s,m)=>s+m.amt,0),dd=W.peak-T;
  $('#wK').innerHTML=kpi('Capital de jeu',fm(G.bank))+kpi('Cagnotte',fm(W.cag),'pos')+kpi('Patrimoine total',fm(T))+kpi('Argent apporté',fm(W.apports))+kpi('Résultat de jeu',sg(res),cls(res))+kpi('Part à l’abri',pc(T>0?W.cag/T:0))+kpi('Plus haut patrimoine',fm(W.peak))+kpi('Repli depuis le plus haut',fm(dd),dd>0?'neg':'');
  const ben=Math.max(0,G.bank-ref);$('#wBen').textContent=ben>0?`Bénéfice au-dessus de ${fm(ref)} : ${fm(ben)}.`:`Pas de bénéfice au-dessus de ${fm(ref)} pour l’instant.`;
  $('#wOutAll').disabled=$('#wOutHalf').disabled=ben<=0;$('#wInAll').disabled=W.cag<=0;
  /* réflexes */
  const tips=[];
  if(chase.length)tips.push(`<b class="neg">Remises pour se refaire : ${chase.length}.</b> ${chase.length>1?'Ces remises ont':'Cette remise a'} été faite${chase.length>1?'s':''} juste après des pertes. C’est le réflexe le plus coûteux : la cagnotte sert à protéger les gains, pas à financer la suite d’une mauvaise série. Décidez des remises à froid, par exemple une fois par semaine.`);
  else if(rem.length)tips.push('<b class="pos">Aucune remise après une série de pertes.</b> Vos remises en jeu ont été décidées à froid.');
  if(res>0&&W.cag<res*.3)tips.push(`<b>Vos gains sont encore exposés.</b> Vous êtes en bénéfice de ${fm(res)} mais seulement ${fm(W.cag)} est à l’abri. Une règle simple : mettre de côté la moitié de chaque gain dès qu’il dépasse 20 % du capital de départ.`);
  if(res>0&&W.cag>=res*.3)tips.push(`<b class="pos">Gains sécurisés.</b> ${pc(Math.min(1,W.cag/res))} de votre bénéfice est dans la cagnotte.`);
  if(res<0)tips.push(`<b>Vous êtes en perte de ${fm(-res)}.</b> Fixez-vous une limite (par exemple la moitié de l’argent apporté) au-delà de laquelle vous arrêtez sans rien remettre.`);
  if(W.apports>(W.mv.find(m=>m.type==='depart'||m.type==='reset')?.amt||1000)&&mv.some(m=>m.type==='apport'))tips.push('<b>Apports supplémentaires.</b> Chaque apport augmente ce que vous pouvez perdre. Un vrai budget de jeu se décide une fois, à l’avance.');
  if(!a.on)tips.push('<b>Astuce :</b> activez la mise de côté automatique pour verrouiller une partie des gains sans y penser.');
  $('#wSkill').innerHTML=`<div class="kpis">${kpi('Mises de côté',`${ret.length} · ${fm(sumA(ret))}`)}${kpi('Remises en jeu',`${rem.length} · ${fm(sumA(rem))}`)}${kpi('Remises après des pertes',String(chase.length),chase.length?'neg':'pos')}</div><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul>
   <p class="note">Mettre de côté ne change pas l’espérance du jeu (−2,70 % de ce qui est misé à la roulette) : cela limite seulement ce que vous pouvez perdre. Ce qui est dans la cagnotte ne peut plus être perdu.</p>${W.note?`<p class="note">${esc(W.note)}</p>`:''}`;
  $('#wJournal').innerHTML=`<table class="stack"><thead><tr><th>Date</th><th>Mouvement</th><th>Montant</th><th>Capital après</th><th>Cagnotte après</th></tr></thead><tbody>${mv.slice(-100).reverse().map(m=>`<tr><td>${new Date(m.t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td>${WT[m.type]||m.type}${m.chase?' <span class="neg">après des pertes</span>':''}</td><td>${m.type==='remise'?'−':m.type==='depart'||m.type==='reset'?'':'+'}${fm(m.amt)}${m.type==='remise'?' (cagnotte)':''}</td><td>${fm(m.bank)}</td><td>${fm(m.cag)}</td></tr>`).join('')}</tbody></table>`;
  $('#wSeances').innerHTML=smHistHTML()+evHistHTML();
  const P=W.pts;draw($('#wChart'),()=>lineChart($('#wChart'),{lines:[{y:P.map(p=>p[1]),c:'#7ee0a1',w:2},{y:P.map(p=>p[0]),c:'#79c0ff',w:1.8},{y:P.map(p=>p[0]+p[1]),c:'#e8c55e',w:2.6}],ref:W.apports,xlab:'parties et mouvements'}))}
function wAutoRead(){W.auto={on:$('#wAuto').checked,ref:+$('#wRef').value||1000,pal:Math.max(1,+$('#wPal').value||200),pct:clamp(+$('#wPct').value||50,1,100)};wSave();
  $('#wAutoTxt').textContent=W.auto.on?`Actif : dès que le capital atteint ${fm(W.auto.ref+W.auto.pal)}, ${fm(W.auto.pct,0)} % du bénéfice au-dessus de ${fm(W.auto.ref)} part dans la cagnotte.`:'Désactivé.'}
function initWallet(){wLoad();wHeader();const a=W.auto;$('#wAuto').checked=a.on;$('#wRef').value=a.ref;$('#wPal').value=a.pal;$('#wPct').value=a.pct;$('#wAutoTxt').textContent='';
  ['#wAuto','#wRef','#wPal','#wPct'].forEach(s=>$(s).addEventListener('change',()=>{wAutoRead();wRender()}));if(a.on)wAutoRead();
  $('#wOutBtn').onclick=()=>wOut(wAmt('#wOutV'));$('#wInBtn').onclick=()=>wIn(wAmt('#wInV'));$('#wDepBtn').onclick=()=>wDep(wAmt('#wDepV'));
  $('#wOutAll').onclick=()=>wOut(Math.max(0,G.bank-W.auto.ref));$('#wOutHalf').onclick=()=>wOut(Math.floor(Math.max(0,G.bank-W.auto.ref)*50)/100);$('#wInAll').onclick=()=>wIn(W.cag);
  $('#wReset').onclick=wReset}
