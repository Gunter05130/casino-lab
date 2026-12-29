/* ================= UI ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NFC={},fm=(x,d=2)=>(NFC[d]||(NFC[d]=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:d}))).format(Math.abs(x)<1e-9?0:x);
const sg=(x,d=2)=>(x>1e-9?'+':x<-1e-9?'−':'')+fm(Math.abs(x),d);
const pc=(x,d=1)=>fm(x*100,d)+' %';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cls=x=>x>1e-9?'pos':x<-1e-9?'neg':'';
const store={get(k,d){try{const v=localStorage.getItem('casinolab.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('casinolab.'+k,JSON.stringify(v))}catch(e){}}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rngPlay=(()=>{try{const r=cryptoRng();r();return r}catch(e){return mulberry32(Date.now())}})();
const PAL=['#e8c55e','#ff7b72','#79c0ff','#7ee0a1','#f0a8ff','#ffb86b','#d0d7de','#56d4dd','#ff9ec7','#b6e36b'];
const kpi=(l,v,c='')=>`<div class="kpi"><span>${l}</span><b class="${c}">${v}</b></div>`;
const bar=(l,frac,txt,col)=>`<div class="br"><span>${l}</span><div class="tr"><div class="fl" style="width:${clamp(frac,0,1)*100}%;${col?'background:'+col:''}"></div></div><b>${txt}</b></div>`;
const nbHTML=n=>`<span class="nb ${colorOf(n)}">${n}</span>`;

/* ---------- état global ---------- */
const G={bank:store.get('bank',1000),log:store.get('log',[]),curve:store.get('curve',[store.get('bank',1000)])};
function setBank(v){G.bank=Math.round(v*100)/100;store.set('bank',G.bank);$('#hBank').textContent=fm(G.bank)}
function logPlay(e){e.t=Date.now();G.log.push(e);if(G.log.length>5000)G.log.splice(0,G.log.length-5000);store.set('log',G.log);
  G.curve.push(G.bank);if(G.curve.length>3000)G.curve.splice(0,G.curve.length-3000);store.set('curve',G.curve);smPlay(e.g,e.n);walletAfterPlay()}

/* ---------- graphiques SVG ---------- */
const charts=new Map();
const chartRO=new ResizeObserver(es=>{for(const e of es){const f=charts.get(e.target);if(f)f()}});
function draw(svg,f){charts.set(svg,f);chartRO.observe(svg);f()}
function niceTicks(lo,hi,n=5){const span=hi-lo||1,s0=span/n,mag=10**Math.floor(Math.log10(s0)),e=s0/mag;
  const st=(e>=7.5?10:e>=3.5?5:e>=1.5?2:1)*mag,t=[];for(let v=Math.ceil(lo/st)*st;v<=hi+st*1e-6;v+=st)t.push(+v.toFixed(10));return t}
function lineChart(svg,o){if(!svg||!svg.isConnected)return;const W=svg.clientWidth;if(!W)return;const H=svg.clientHeight||260;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const L=58,R=o.right||16,T=12,B=30;let lo=Infinity,hi=-Infinity;
  const acc=v=>{if(Number.isFinite(v)){if(v<lo)lo=v;if(v>hi)hi=v}};
  (o.lines||[]).forEach(l=>l.y.forEach(acc));if(o.band){o.band.lo.forEach(acc);o.band.hi.forEach(acc)}if(o.ref!=null)acc(o.ref);
  if(o.ymin!=null)lo=o.ymin;if(o.ymax!=null)hi=o.ymax;if(!(hi>lo)){hi=lo+1;lo-=1}
  const pad=(hi-lo)*.06;if(o.ymin==null)lo-=pad;if(o.ymax==null)hi+=pad;
  const n=Math.max(2,...(o.lines||[]).map(l=>l.y.length),o.band?o.band.lo.length:2);
  const X=i=>L+i/(n-1)*(W-L-R),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);let s='';
  const fy=o.fy||(v=>fm(v,0));
  for(const t of niceTicks(lo,hi,4))s+=`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="rgba(255,255,255,.1)"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${fy(t)}</text>`;
  const xm=o.xmax||n-1;for(const t of niceTicks(0,xm,Math.max(2,Math.floor(W/110))))s+=`<text x="${L+t/xm*(W-L-R)}" y="${H-8}" text-anchor="middle">${fm(t,0)}</text>`;
  if(o.xlab)s+=`<text x="${W-R}" y="${H-B-6}" text-anchor="end" opacity=".8">${esc(o.xlab)}</text>`;
  if(o.ref!=null)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(o.ref)}" y2="${Y(o.ref)}" stroke="#fff" stroke-dasharray="4 4" opacity=".55"/>`;
  if(o.band){const b=o.band,m=b.lo.length,XX=i=>L+i/(m-1)*(W-L-R);let d='M'+b.hi.map((v,i)=>XX(i)+' '+Y(v)).join('L')+'L'+b.lo.map((v,i)=>XX(i)+' '+Y(v)).reverse().join('L')+'Z';s+=`<path d="${d}" fill="${b.c||'#e8c55e'}" opacity=".18"/>`}
  for(const l of o.lines||[]){const m=l.y.length,XX=i=>L+i/(Math.max(1,m-1))*(W-L-R);
    s+=`<polyline fill="none" stroke="${l.c}" stroke-width="${l.w||2}" ${l.dash?'stroke-dasharray="5 4"':''} stroke-linejoin="round" points="${l.y.map((v,i)=>XX(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}"/>`;
    if(o.marks)for(const mk of o.marks)s+=`<circle cx="${X(mk.i)}" cy="${Y(mk.v)}" r="5" fill="${mk.c||'#fff'}"/>`}
  svg.innerHTML=s}
function histChart(svg,vals,o={}){const W=svg.clientWidth;if(!W||!vals.length)return;const H=svg.clientHeight||260;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const L=40,R=12,T=12,B=30;let lo=Math.min(...vals),hi=Math.max(...vals);if(hi===lo){hi+=1;lo-=1}
  let nb=o.bins||Math.min(40,Math.max(10,Math.floor(W/18))),w=(hi-lo)/nb;
  const u=[...new Set(vals.map(v=>Math.round(v*100)/100))].sort((a,b)=>a-b);let st=Infinity;for(let i=1;i<u.length;i++)st=Math.min(st,u[i]-u[i-1]);
  if(u.length<=600&&Number.isFinite(st)&&st>0){w=Math.max(st,Math.ceil(w/st-1e-9)*st);nb=Math.floor((hi-lo)/w+1e-9)+1;lo-=w/2;hi=lo+nb*w}
  const c=new Array(nb).fill(0);for(const v of vals)c[clamp(Math.floor((v-lo)/w),0,nb-1)]++;const mx=Math.max(...c);
  const X=v=>L+(v-lo)/(hi-lo)*(W-L-R),bw=(W-L-R)/nb;let s='';
  c.forEach((k,i)=>{const h=(H-T-B)*k/mx,x0=lo+i*w;s+=`<rect x="${X(x0)+1}" y="${H-B-h}" width="${Math.max(1,bw-2)}" height="${h}" rx="2" fill="${o.ref!=null&&x0+w/2<o.ref?'#ff7b72':'#e8c55e'}" opacity=".85"/>`});
  for(const t of niceTicks(lo,hi,Math.max(2,Math.floor(W/110))))s+=`<text x="${X(t)}" y="${H-8}" text-anchor="middle">${fm(t,0)}</text>`;
  if(o.ref!=null&&o.ref>=lo&&o.ref<=hi)s+=`<line x1="${X(o.ref)}" x2="${X(o.ref)}" y1="${T}" y2="${H-B}" stroke="#fff" stroke-dasharray="4 4"/><text x="${X(o.ref)+4}" y="${T+10}">${esc(o.refl||'')}</text>`;
  s+=`<text x="${L}" y="${T+10}">${esc(o.ylab||'')}</text>`;svg.innerHTML=s}

/* ---------- registre des stratégies ---------- */
const customs=()=>store.get('custom',[]);
function stratList(g){const base=g==='r'?RSTRAT:BSTRAT;const out=Object.entries(base).map(([id,d])=>({id,n:d.n,def:d}));
  for(const c of customs().filter(c=>c.game===g)){try{out.push({id:'u:'+c.id,n:c.name+' (perso)',def:compileCustom(c),custom:true})}catch(e){out.push({id:'u:'+c.id,n:c.name+' (erreur de code)',err:e.message,custom:true})}}return out}
function getDef(id){if(RSTRAT[id])return RSTRAT[id];if(BSTRAT[id])return BSTRAT[id];
  if(String(id).startsWith('u:')){const c=customs().find(x=>'u:'+x.id===id);if(c)return compileCustom(c)}return null}
const gameOf=id=>RSTRAT[id]?'r':BSTRAT[id]?'b':(customs().find(x=>'u:'+x.id===id)||{}).game;
function fillStratSelect(sel,g,withNone){const v=sel.value;const l=stratList(g);
  sel.innerHTML=(withNone?'<option value="">Aucune (jeu libre)</option>':'')+'<optgroup label="Stratégies connues">'+l.filter(x=>!x.custom).map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('')+'</optgroup>'+
  (l.some(x=>x.custom)?'<optgroup label="Mes stratégies">'+l.filter(x=>x.custom&&!x.err).map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('')+'</optgroup>':'');
  if([...sel.options].some(o=>o.value===v))sel.value=v}

/* ================= ROULETTE ================= */
const R0={mode:'plein',chip:10,sel:null,bets:new Map(),undo:[],last:null,spinning:false,hist:store.get('rhist',[]),wA:0,bA:0,assist:null,aBets:[]};
const CHIPS=[[1,'#d9d9d9','#222'],[5,'#c0392b'],[10,'#1f6fd1'],[25,'#1d8a4e'],[100,'#1b1b1b'],[500,'#7d3cbf']];
function chipsHTML(sel){return CHIPS.map(([v,bg,fg])=>`<button type="button" class="chip${v===sel?' on':''}" data-v="${v}" style="background:${bg};color:${fg||'#fff'}" aria-label="Jeton de ${v}">${v}</button>`).join('')}
function buildWheel(){const a=360/37,c=160,pt=(r,d)=>{const t=(d-90)*Math.PI/180;return[(c+r*Math.cos(t)).toFixed(2),(c+r*Math.sin(t)).toFixed(2)]};
  let s=`<defs><radialGradient id="gw" cx="50%" cy="40%"><stop offset="0" stop-color="#8a5529"/><stop offset="1" stop-color="#3b2010"/></radialGradient><radialGradient id="gc" cx="42%" cy="38%"><stop offset="0" stop-color="#f1d98a"/><stop offset="1" stop-color="#8a6420"/></radialGradient></defs>
  <circle cx="160" cy="160" r="159" fill="url(#gw)"/><circle cx="160" cy="160" r="151" fill="#24130a"/><g id="wRot">`;
  WHEEL.forEach((n,i)=>{const d0=i*a-a/2,d1=i*a+a/2,[x0,y0]=pt(146,d0),[x1,y1]=pt(146,d1),[x2,y2]=pt(98,d1),[x3,y3]=pt(98,d0);
    s+=`<path d="M${x0} ${y0}A146 146 0 0 1 ${x1} ${y1}L${x2} ${y2}A98 98 0 0 0 ${x3} ${y3}Z" fill="${n===0?'#1c8f50':REDS.has(n)?'#c42a2a':'#17181b'}" stroke="#d4b25a" stroke-width=".7"/>`;
    const [tx,ty]=pt(133,i*a);s+=`<text x="${tx}" y="${ty}" fill="#fff" font-size="11" font-weight="700" font-family="Inter,sans-serif" text-anchor="middle" dominant-baseline="central" transform="rotate(${(i*a).toFixed(2)} ${tx} ${ty})">${n}</text>`});
  s+=`<circle cx="160" cy="160" r="120" fill="none" stroke="#d4b25a" stroke-width="1"/><circle cx="160" cy="160" r="98" fill="url(#gc)"/><circle cx="160" cy="160" r="62" fill="#6b4715" opacity=".45"/>`;
  for(let k=0;k<4;k++){s+=`<rect x="156" y="78" width="8" height="164" rx="4" fill="#e9cf7d" transform="rotate(${k*45} 160 160)"/>`}
  s+=`<circle cx="160" cy="160" r="18" fill="#f3dd94" stroke="#8a6420" stroke-width="2"/></g><g id="bRot"><circle id="ball" cx="160" cy="7" r="6.5" fill="#fff" stroke="#999" stroke-width=".8"/></g>`;
  $('#wheel').innerHTML=s}
function animateSpin(n,dur){const a=360/37,i=WHEEL.indexOf(n),wr=$('#wRot'),br=$('#bRot'),ball=$('#ball');
  R0.wA+=720+Math.random()*360;const target=i*a+R0.wA,d=((R0.bA-target)%360+360)%360;R0.bA=R0.bA-1440-d;
  ball.style.transition='none';ball.style.transform='translateY(0)';ball.getBoundingClientRect();ball.style.transition='';
  wr.style.transition=`transform ${dur}ms cubic-bezier(.12,.6,.2,1)`;br.style.transition=`transform ${dur}ms cubic-bezier(.18,.55,.25,1)`;
  wr.style.transform=`rotate(${R0.wA}deg)`;br.style.transform=`rotate(${R0.bA}deg)`;
  setTimeout(()=>{ball.style.transform='translateY(44px)'},dur*.72);if(dur>0){for(const w of T3.wheels)w.spin(n,dur);t3Spin(n,dur)}}
function buildTable(){const cell=(k,lab,c,r,cc,rs,cs,vr,vc,vrs,vcs,vt)=>`<button type="button" class="rc ${c}${vt?' vt':''}" data-k="${k}" style="--r:${r};--c:${cc};--rs:${rs};--cs:${cs};--vr:${vr};--vc:${vc};--vrs:${vrs};--vcs:${vcs}">${lab}<span class="chipb" hidden></span></button>`;
  let h=cell('0','0','v',1,1,3,1,1,1,1,3);
  for(let n=1;n<=36;n++)h+=cell(n,n,colorOf(n),3-((n-1)%3),Math.ceil(n/3)+1,1,1,Math.ceil(n/3)+1,((n-1)%3)+1,1,1);
  ['c3','c2','c1'].forEach((k,i)=>h+=cell(k,'2:1','',i+1,14,1,1,14,3-i,1,1));
  ['d1','d2','d3'].forEach((k,i)=>h+=cell(k,['1re 12','2e 12','3e 12'][i],'',4,2+i*4,1,4,2+i*4,4,4,1,1));
  [['manque','1-18',''],['pair','Pair',''],['rouge','Rouge','r'],['noir','Noir','n'],['impair','Impair',''],['passe','19-36','']].forEach(([k,l,c],i)=>h+=cell(k,l,c,5,2+i*2,1,2,2+i*2,5,2,1,1));
  $('#rTable').innerHTML=h}
const rHint=t=>{$('#rHint').textContent=t};
function rAdd(list,silent){const lim=+$('#rLimit').value||1e9;const add=[];
  for(const b of list){const cur=R0.bets.get(b.k)||0;if(cur+b.amt>lim+1e-9){if(!silent)rHint(`Plafond de ${fm(lim)} par case atteint sur ${betDef(b.k).label}.`);continue}add.push(b)}
  if(!add.length)return false;for(const b of add)R0.bets.set(b.k,(R0.bets.get(b.k)||0)+b.amt);R0.undo.push(add);rRender();return true}
function rTotal(){let t=0;for(const v of R0.bets.values())t+=v;return t}
function rRender(){for(const el of $$('#rTable .rc')){const v=R0.bets.get(el.dataset.k),b=el.querySelector('.chipb');if(v){b.hidden=false;b.textContent=fm(v)}else b.hidden=true;el.classList.toggle('sel',R0.sel!=null&&el.dataset.k===String(R0.sel))}
  const comp=[...R0.bets].filter(([k])=>!OUT[k]&&k.includes('-'));
  $('#rBets').innerHTML=(comp.length?comp.map(([k,v])=>`<span>${esc(betDef(k).label)} : <b>${fm(v)}</b></span>`).join(''):'')+`<span>Total misé : <b class="gold">${fm(rTotal())}</b></span>`;
  $('#rSpin').disabled=R0.spinning;rAid();t3SyncR()}
function rAid(){const bets=[...R0.bets].map(([k,amt])=>({k,amt})),tot=rTotal();
  if(!tot){$('#rAid').innerHTML='<p class="note">Placez des mises : leurs probabilités, leur espérance et leur risque s’affichent ici avant de lancer. Vous pouvez aussi lancer la bille sans miser, pour observer : le numéro entre dans l’historique, votre solde ne bouge pas.</p>';return}
  const P=$('#rPartage').checked,st=betStats(bets,P),m=new Map();for(let n=0;n<37;n++){const x=Math.round(resolveR(bets,n,P)*100)/100;m.set(x,(m.get(x)||0)+1)}
  const outs=[...m].sort((a,b)=>b[0]-a[0]),pw=outs.filter(o=>o[0]>0).reduce((a,o)=>a+o[1],0)/37,pd=pReach(G.bank,G.bank,st.mean,st.var);
  $('#rAid').innerHTML=`<div class="kpis">${kpi('Gagner ce tour',pc(pw))}${kpi('Espérance',sg(st.mean),'neg')}${kpi('Écart-type',fm(st.sd))}${kpi('Variance',fm(st.var,1))}${kpi('Avantage maison',pc(-st.mean/tot,2))}${kpi('Doubler le solde avant la ruine',pc(pd,1),pd<.5?'neg':'')}</div>
   <div class="bars">${outs.map(([x,c])=>bar(`${sg(x)} (${c} n°)`,c/37/Math.max(...outs.map(o=>o[1]/37)),pc(c/37),x>0?'#7ee0a1':x<0?'#ff7b72':'#9aa0a6')).join('')}</div>
   <p class="note">Ces mises ne changent pas l’espérance : la maison garde ${pc(-st.mean/tot,2)} de ce qui est misé, quelle que soit la combinaison.</p>`}
function rClick(e){const el=e.target.closest('.rc');if(!el||R0.spinning)return;const k=el.dataset.k,c=R0.chip;
  if(OUT[k])return rAdd([{k,amt:c}]);const n=+k;
  if(R0.mode==='plein')return rAdd([{k:String(n),amt:c}]);
  if(n===0)return rHint('Le zéro se joue en plein ou dans une annonce.');
  if(R0.mode==='trans'){const s=n-((n-1)%3);return rAdd([{k:[s,s+1,s+2].join('-'),amt:c}])}
  if(R0.mode==='sixain'){const s=Math.min(31,n-((n-1)%3));return rAdd([{k:[0,1,2,3,4,5].map(i=>s+i).join('-'),amt:c}])}
  if(R0.mode==='carre'){if(n%3===0||n>32)return rHint('Carré : cliquez le plus petit des quatre numéros (pas sur la rangée du haut, ni après 32).');return rAdd([{k:[n,n+1,n+3,n+4].join('-'),amt:c}])}
  if(R0.mode==='cheval'){if(R0.sel==null){R0.sel=n;rHint('Cheval : cliquez un numéro voisin de '+n+'.');return rRender()}
    const a=Math.min(R0.sel,n),b=Math.max(R0.sel,n);R0.sel=null;
    if(!(b-a===3||(b-a===1&&a%3!==0))){rRender();return rHint('Ces deux numéros ne sont pas voisins sur le tapis.')}
    rHint('Cheval '+a+'-'+b+' placé.');return rAdd([{k:a+'-'+b,amt:c}])}}
function colName(n){return n===0?'zéro':(REDS.has(n)?'rouge':'noir')+', '+(n%2?'impair':'pair')+', '+(n<=18?'manque':'passe')}
async function rSpin(auto){if(R0.spinning)return false;const bets=[...R0.bets].map(([k,amt])=>({k,amt})),tot=rTotal();
  if(tot>G.bank+1e-9){rHint('Solde insuffisant pour cette mise.');return false}
  if(tot>btCap('r')+1e-9){rHint(`Tournoi : il ne vous reste que ${fm(btCap('r'))} jetons de tournoi.`);return false}
  const n=Math.floor(rngPlay()*37);btPreR(bets,$('#rPartage').checked);
  if(!auto){R0.spinning=true;rRender();$('#rResult').textContent='Rien ne va plus…';const d=RM?0:(T3.on&&T3.g==='r'?7200:4300);animateSpin(n,d);await sleep(d+(RM?30:450));R0.spinning=false}
  rSettle(n,bets,tot,auto);return true}
function rSeq(n,w,r){const q=store.get('rseq',[]);q.push([n,w,Math.round(r*100)/100]);if(q.length>20000)q.splice(0,q.length-20000);store.set('rseq',q);evSpin('r')}
function rSettle(n,bets,tot,auto){const P=$('#rPartage').checked;
  if(!tot){R0.hist.push(n);if(R0.hist.length>5000)R0.hist.shift();store.set('rhist',R0.hist);rSeq(n,0,0);btRoundR(n,[],P);
    if(R0.assist)R0.assist.after({net:0,num:n,bets:[]});
    $('#rResult').innerHTML=`${nbHTML(n)} ${colName(n)} · <span class="mut">lancer sans mise</span>`;
    for(const el of $$('#rTable .rc'))el.classList.toggle('hit',el.dataset.k===String(n));
    if(!auto)t3AfterR(n,[]);if(!auto){rRender();rStats();aSuggest()}return}
  const net=resolveR(bets,n,P),st=betStats(bets,P),before=G.bank;
  setBank(G.bank+net);logPlay({g:'r',w:tot,n:net,ev:st.mean,v:st.var,bk:before,x:n,b:betsKey(bets)});rSeq(n,tot,net);
  R0.hist.push(n);if(R0.hist.length>5000)R0.hist.shift();store.set('rhist',R0.hist);btRoundR(n,bets,P);
  if(R0.assist){const sn=resolveR(R0.aBets,n,P);R0.assist.after({net:sn,num:n,bets:R0.aBets})}
  if(!auto)t3AfterR(n,bets);R0.last=new Map(R0.bets);R0.bets.clear();R0.undo=[];
  $('#rResult').innerHTML=`${nbHTML(n)} ${colName(n)} · <span class="${cls(net)}">${net>=0?'gain':'perte'} ${sg(net)}</span>`;
  for(const el of $$('#rTable .rc'))el.classList.toggle('hit',el.dataset.k===String(n));
  if(!auto){rRender();rStats();aSuggest()}}
function rHistRender(){$('#rHist').innerHTML=R0.hist.slice(-18).reverse().map(nbHTML).join('')}
function rStats(){rHistRender();const h=R0.hist,N=h.length;
  if(!N){$('#rDist').innerHTML='<p class="note">Lancez quelques tours pour voir la répartition.</p>';$('#rHot').innerHTML='';$('#rChi').innerHTML='<p class="note">Aucun tour enregistré.</p>'}
  else{const cnt=k=>h.filter(n=>OUT[k].f(n)).length,z=h.filter(n=>n===0).length;
    const rows=[['Rouge','rouge',18],['Noir','noir',18],['Pair','pair',18],['Impair','impair',18],['Manque','manque',18],['Passe','passe',18],['1re douzaine','d1',12],['2e douzaine','d2',12],['3e douzaine','d3',12]];
    $('#rDist').innerHTML=`<p class="note">${N} tours · attendu entre parenthèses</p>`+bar('Zéro',z/N/(3/37),`${pc(z/N)} (2,7 %)`,'#1c8f50')+rows.map(([l,k,m])=>{const f=cnt(k)/N;return bar(l,f/(m/37)/2,`${pc(f)} (${pc(m/37)})`,k==='rouge'?'#dc3b3b':k==='noir'?'#9aa0a6':'')}).join('');
    const c=new Array(37).fill(0),last=new Array(37).fill(-1);h.forEach((n,i)=>{c[n]++;last[n]=i});
    const hot=[...c.keys()].sort((a,b)=>c[b]-c[a]).slice(0,6),cold=[...c.keys()].sort((a,b)=>(last[a]-last[b])).slice(0,6);
    $('#rHot').innerHTML=`<p class="mut" style="margin:0 0 6px">Les plus sortis</p><div class="row">${hot.map(n=>`<span>${nbHTML(n)} <small>${c[n]}×</small></span>`).join('')}</div>
     <p class="mut" style="margin:12px 0 6px">Les plus en retard</p><div class="row">${cold.map(n=>`<span>${nbHTML(n)} <small>${last[n]<0?'jamais':N-1-last[n]+' tours'}</small></span>`).join('')}</div>
     <p class="note" style="margin-top:10px">Un numéro « en retard » a toujours 1 chance sur 37 au prochain tour.</p>`;
    const E=N/37,x2=c.reduce((s,o)=>s+(o-E)**2/E,0),p=chi2sf(x2,36);
    $('#rChi').innerHTML=`<div class="kpis">${kpi('χ² (36 ddl)',fm(x2,1))}${kpi('p-valeur',fm(p,3),p<0.05?'neg':'pos')}</div>
     <p>${N<185?`Échantillon trop petit (${N} tours) : il faut au moins 185 tours, idéalement plusieurs milliers.`:p<0.01?'Écart très significatif : sur un vrai cylindre, à surveiller sur un échantillon plus grand.':p<0.05?'Écart significatif à 5 % : cela arrive une fois sur vingt par pur hasard.':'Aucun biais détecté : les fréquences sont compatibles avec un cylindre équilibré.'}</p><p class="note">Seuil critique à 5 % : χ² > 51,0.</p>`}
  draw($('#rCurve'),()=>lineChart($('#rCurve'),{lines:[{y:G.curve.length>1?G.curve:[G.bank,G.bank],c:'#e8c55e',w:2.2}],ref:G.curve[0],xlab:'parties jouées',fy:v=>fm(v,0)}))}
/* assistant */
function aInit(){const id=$('#aStrat').value;if(!id){R0.assist=null;R0.aBets=[];smStart('r',0,'');$('#aSugg').textContent='Choisissez une stratégie pour recevoir la mise conseillée à chaque tour.';return}
  const def=getDef(id);if(!def){R0.assist=null;return}
  const unit=smUnit('r',+$('#aUnit').value||10);smStart('r',unit,def.n||$('#aStrat').selectedOptions[0]?.textContent||'');
  try{R0.assist=def.make({unit,chance:$('#aChance').value,bank:G.bank,bank0:G.bank,tp:G.bank,partage:$('#rPartage').checked})}catch(e){$('#aSugg').textContent='Erreur : '+e.message;R0.assist=null;return}
  aSuggest()}
function aEnd(why){const o=smEnd('r',why);if(o&&o.restart){aInit();return}const e=SM.r.st||{};
  R0.aBets=[];R0.stopped=true;smStatus('r');$('#aSugg').innerHTML=`<b>Séance terminée.</b> ${e.reason==='sl'?'Le stop-loss protège votre capital : faites une pause avant de relancer.':e.reason==='tp'?'Bravo, objectif atteint.':''} <button class="sm" id="aNew">Nouvelle séance</button>`;$('#aNew').onclick=aInit}
function aEvEnd(why){R0.aBets=[];R0.stopped=true;$('#aSugg').innerHTML=evEnd('r',why);smStatus('r');$('#rEvNew2').onclick=()=>evNew('r')}
function aSuggest(){if(!R0.assist)return;{const ev=evCheck('r');if(ev)return aEvEnd(ev)}if(smEnded('r'))return aEnd('');if(smOn('r')){const why=smCheck('r');if(why)return aEnd(why)}
  try{const bb=R0.assist.bets({bank:G.bank,hist:R0.hist.slice(-60)});if(bb===null){if(smOn('r'))return aEnd('strat');R0.aBets=[];R0.stopped=true;$('#aSugg').innerHTML='<b>La stratégie s’arrête ici</b> (règle d’arrêt atteinte). Rechoisissez-la pour recommencer.';return}R0.stopped=false;R0.aBets=bb.map(b=>({k:String(b.k),amt:Math.round(b.amt*100)/100})).filter(b=>b.amt>0);
    const al=smAllow('r'),tt=R0.aBets.reduce((a,b)=>a+b.amt,0);if(al<Infinity&&tt>0){if(al<.01)return aEnd('sl');if(tt>al){const f=al/tt;R0.aBets=R0.aBets.map(b=>({k:b.k,amt:Math.floor(b.amt*f*100)/100})).filter(b=>b.amt>0)}}}catch(e){$('#aSugg').textContent='Erreur : '+e.message;R0.aBets=[];return}
  smStatus('r');
  const tot=R0.aBets.reduce((s,b)=>s+b.amt,0);
  $('#aSugg').innerHTML=R0.aBets.length?`Prochaine mise : <b>${R0.aBets.length>4?R0.aBets.length+' mises':R0.aBets.map(b=>fm(b.amt)+' sur '+esc(betDef(b.k).label)).join(', ')}</b> · total <b class="gold">${fm(tot)}</b>${tot>G.bank?' <span class="neg">(supérieur au solde)</span>':''}`:'La stratégie attend : ne misez pas ce tour-ci (lancez quand même pour faire avancer l’historique).'}
function aPlace(){if(!R0.assist)return rHint('Choisissez d’abord une stratégie.');R0.bets.clear();R0.undo=[];if(R0.aBets.length)rAdd(R0.aBets.map(b=>({...b})));else rRender()}
async function aAuto(N){if(!R0.assist)return rHint('Choisissez d’abord une stratégie.');let done=0;
  for(let i=0;i<N;i++){aSuggest();if(R0.stopped){rHint(SM.ev.r&&SM.ev.r.ended?'Limite de soirée atteinte.':'La stratégie a atteint sa règle d’arrêt.');break}R0.bets.clear();R0.undo=[];
    if(!R0.aBets.length){const n=Math.floor(rngPlay()*37);R0.hist.push(n);rSeq(n,0,0);btRoundR(n,[],$('#rPartage').checked);R0.assist.after({net:0,num:n,bets:[]});done++;continue}
    const tot=R0.aBets.reduce((s,b)=>s+b.amt,0);if(tot>G.bank+1e-9){rHint('Arrêt : solde insuffisant pour la mise conseillée.');break}
    if(tot>btCap('r')+1e-9){rHint('Arrêt : la mise conseillée dépasse vos jetons de tournoi.');break}
    const lim=+$('#rLimit').value||1e9;if(R0.aBets.some(b=>b.amt>lim)){rHint('Arrêt : la mise conseillée dépasse le plafond de table.');break}
    for(const b of R0.aBets)R0.bets.set(b.k,(R0.bets.get(b.k)||0)+b.amt);await rSpin(true);done++}
  store.set('rhist',R0.hist);rRender();rStats();aSuggest();if(done)rHint(done+' tours joués automatiquement.')}
function initRoulette(){buildWheel();buildTable();$('#rChips').innerHTML=chipsHTML(R0.chip);
  $('#rChips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;R0.chip=+b.dataset.v;$('#rChips').innerHTML=chipsHTML(R0.chip)};
  $('#rMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;R0.mode=b.dataset.m;R0.sel=null;$$('#rMode button').forEach(x=>x.classList.toggle('on',x===b));
    rHint({plein:'Cliquez un numéro.',cheval:'Cliquez deux numéros voisins.',trans:'Cliquez un numéro : sa rangée de 3 est jouée.',carre:'Cliquez le plus petit numéro du carré.',sixain:'Cliquez un numéro : sa rangée et la suivante sont jouées.'}[R0.mode]);rRender()};
  $('#rTable').onclick=rClick;
  $$('[data-ann]').forEach(b=>b.onclick=()=>{if(!R0.spinning)rAdd(annBets(b.dataset.ann,R0.chip))});
  $('#rUndo').onclick=()=>{const l=R0.undo.pop();if(!l)return;for(const b of l){const v=(R0.bets.get(b.k)||0)-b.amt;if(v>1e-9)R0.bets.set(b.k,v);else R0.bets.delete(b.k)}rRender()};
  $('#rClear').onclick=()=>{R0.bets.clear();R0.undo=[];R0.sel=null;rRender()};
  $('#rRebet').onclick=()=>{if(R0.last&&!R0.bets.size)rAdd([...R0.last].map(([k,amt])=>({k,amt})))};
  $('#rDouble').onclick=()=>{if(R0.bets.size)rAdd([...R0.bets].map(([k,amt])=>({k,amt})))};
  $('#rSpin').onclick=()=>rSpin(false);
  $('#rReset').onclick=()=>{location.hash='#portefeuille'};
  $('#rPartage').checked=store.get('partage',false);$('#rPartage').onchange=()=>{store.set('partage',$('#rPartage').checked);rAid()};
  fillStratSelect($('#aStrat'),'r',true);['#aChance','#aUnit'].forEach(s=>$(s).onchange=aInit);$('#aStrat').onchange=()=>{smPreset('r',$('#aStrat').value);aInit()};
  $('#aPlace').onclick=aPlace;$('#aAuto10').onclick=()=>aAuto(10);$('#aAuto100').onclick=()=>aAuto(100);
  rRender();rStats()}

/* ================= BLACKJACK ================= */
const SUITS=['♠','♥','♦','♣'],RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const BJ={shoe:[],pos:0,cut:0,rc:0,ko:0,phase:'bet',stake:store.get('bjstake',10),chip:10,dealer:[],hole:null,holeShown:false,hands:[],idx:0,ins:0,net:0,wag:0,
  stats:store.get('bjstats',{dec:0,ok:0}),rules:store.get('bjrules',{decks:6,h17:false,das:true,surr:true,enhc:false,bjPay:1.5,pen:0.75}),assist:null};
function bjNewShoe(){const a=[];for(let d=0;d<BJ.rules.decks;d++)for(const s of SUITS)for(const r of RANKS)a.push({r,s,v:r==='A'?11:isNaN(+r)?10:+r});
  shuffle(a,rngPlay);BJ.shoe=a;BJ.pos=0;BJ.cut=Math.floor(a.length*BJ.rules.pen);BJ.rc=0;BJ.ko=4-4*BJ.rules.decks;BJ.om=0;BJ.zen=0}
function bjDraw(hidden){if(BJ.pos>=BJ.shoe.length)bjNewShoe();const c=BJ.shoe[BJ.pos++];c.q=BJ.q=(BJ.q||0)+1;if(!hidden)bjCount(c);return c}
function bjCount(c){BJ.rc+=HILO[c.v];BJ.ko+=KOV[c.v];BJ.om+=OMEGA[c.v];BJ.zen+=ZEN[c.v]}
const bjCtx=()=>({bank:G.bank,dl:decksLeft(),tc:bjTC(),rc:BJ.rc,ko:BJ.ko,om:BJ.om,zen:BJ.zen});
function unseen(){const c=new Array(12).fill(0);for(let i=BJ.pos;i<BJ.shoe.length;i++)c[BJ.shoe[i].v]++;if(BJ.hole&&!BJ.holeShown)c[BJ.hole.v]++;return c}
const vals=cs=>cs.map(c=>c.v);
const decksLeft=()=>Math.max(.25,(BJ.shoe.length-BJ.pos)/52);
const bjTC=()=>BJ.rc/decksLeft();
const cardHTML=c=>`<div class="card${c.s==='♥'||c.s==='♦'?' rd':''}" aria-label="${c.r} ${c.s}"><div class="tl">${c.r}<i>${c.s}︎</i></div><div class="ct">${c.s}︎</div></div>`;
const totTxt=cs=>{const v=hv(vals(cs));return v.soft&&v.t<21?(v.t-10)+' / '+v.t:String(v.t)};
const ACT={H:'Tirer',S:'Rester',D:'Doubler',P:'Séparer',R:'Abandonner'};
function committed(){return BJ.hands.reduce((s,h)=>s+h.bet,0)+BJ.ins}
function bjOpts(){const h=BJ.hands[BJ.idx],R=BJ.rules,two=h.cards.length===2,extra=committed()+h.bet<=Math.min(G.bank,btCap('b'))+1e-9;
  return{dbl:two&&(!h.sp||R.das)&&extra,split:two&&h.cards[0].v===h.cards[1].v&&BJ.hands.length<4&&extra,surr:two&&!h.sp&&BJ.hands.length===1&&R.surr&&!R.enhc}}
const advMode=()=>$('#bAdvMode').value==='dev'?'dev':'basic';
function bjMsg(t){$('#bjMsg').innerHTML=t}
function bjDeal(){if(BJ.phase!=='bet'&&BJ.phase!=='done')return;const b=BJ.stake;
  if(!(b>0))return bjMsg('Choisissez une mise avec les jetons.');if(b>G.bank+1e-9)return bjMsg('Solde insuffisant.');if(b>btCap('b')+1e-9)return bjMsg(`Tournoi : il ne vous reste que ${fm(btCap('b'))} jetons de tournoi.`);
  let note='';if(BJ.pos>=BJ.cut){bjNewShoe();note='Nouveau sabot mélangé. '}
  BJ.betTC=bjTC();store.set('bjstake',b);$('#bFb').textContent='';
  const p1=bjDraw(),d1=bjDraw(),p2=bjDraw();BJ.dealer=[d1];BJ.hole=BJ.rules.enhc?null:bjDraw(true);BJ.holeShown=false;
  BJ.hands=[{cards:[p1,p2],bet:b,sp:false,done:false,res:''}];BJ.idx=0;BJ.ins=0;BJ.net=0;BJ.wag=b;BJ.insDone=false;bbDeal();BJ.qDeal=BJ.q;
  if(d1.v===11){BJ.phase='ins';bjMsg(note+'Le croupier montre un As : assurance ?');bjRender();return}
  bjMsg(note);bjAfterIns()}
function bjInsure(take){if(BJ.phase!=='ins')return;const tc=bjTC(),adv=advMode()==='dev'&&tc>=3;
  if(take){const x=BJ.hands[0].bet/2;if(committed()+x>Math.min(G.bank,btCap('b'))+1e-9){bjMsg('Solde insuffisant pour l’assurance.');take=false}else{BJ.ins=x;BJ.wag+=x}}
  bjRecord(take===adv,adv?'Prendre l’assurance':'Refuser l’assurance');bjAfterIns()}
function revealHole(){if(BJ.hole&&!BJ.holeShown){BJ.holeShown=true;bjCount(BJ.hole);BJ.dealer.push(BJ.hole)}}
function bjAfterIns(){const R=BJ.rules,up=BJ.dealer[0].v,pv=vals(BJ.hands[0].cards),pBJ=pv[0]+pv[1]===21,h=BJ.hands[0];if(up===11)bbIns();
  if(!R.enhc){const dBJ=up+BJ.hole.v===21;if(BJ.ins)BJ.net+=dBJ?BJ.ins*2:-BJ.ins;
    if(dBJ){revealHole();h.res=pBJ?'Égalité : deux blackjacks':'Blackjack du croupier';BJ.net+=pBJ?0:-h.bet;return bjFinish()}
    if(pBJ){h.res='Blackjack !';BJ.net+=h.bet*R.bjPay;h.fixed=true;bbPlayAll();if(bbLive())return bjDealer();revealHole();return bjFinish()}}
  else if(pBJ){bbPlayAll();BJ.hole=bjDraw();BJ.holeShown=true;BJ.dealer.push(BJ.hole);const dBJ=up+BJ.hole.v===21;if(BJ.ins)BJ.net+=dBJ?BJ.ins*2:-BJ.ins;BJ.insDone=true;
    h.res=dBJ?'Égalité : deux blackjacks':'Blackjack !';BJ.net+=dBJ?0:h.bet*R.bjPay;h.fixed=true;if(!dBJ&&bbLive())return bjDealer();return bjFinish()}
  BJ.phase='play';bbPlayAll('first');bjAdvance()}
function bjRecord(ok,advTxt){BJ.stats.dec++;if(ok)BJ.stats.ok++;store.set('bjstats',BJ.stats);
  $('#bFb').innerHTML=ok?'<span class="pos">Décision conforme.</span>':`<span class="neg">Écart : la stratégie recommandait « ${esc(advTxt)} ».</span>`}
function bjAct(a){if(BJ.phase!=='play')return;const h=BJ.hands[BJ.idx],o=bjOpts();
  if((a==='D'&&!o.dbl)||(a==='P'&&!o.split)||(a==='R'&&!o.surr))return;
  const adv=decide(advMode(),vals(h.cards),BJ.dealer[0].v,o,BJ.rules,bjTC());bjRecord(a===adv,ACT[adv]);
  if(a==='H')h.cards.push(bjDraw());
  else if(a==='S')h.done=true;
  else if(a==='D'){BJ.wag+=h.bet;h.bet*=2;h.cards.push(bjDraw());h.done=true}
  else if(a==='R'){h.surr=true;h.done=true}
  else if(a==='P'){const c=h.cards.pop(),nh={cards:[c],bet:h.bet,sp:true,done:false,res:''};h.sp=true;BJ.wag+=h.bet;h.cards.push(bjDraw());nh.cards.push(bjDraw());BJ.hands.splice(BJ.idx+1,0,nh);if(c.v===11){h.done=nh.done=true}}
  bjAdvance()}
function bjAdvance(){while(BJ.idx<BJ.hands.length){const h=BJ.hands[BJ.idx];if(!h.done&&hv(vals(h.cards)).t>=21)h.done=true;if(!h.done)break;BJ.idx++}
  if(BJ.idx>=BJ.hands.length)bjDealer();else bjRender()}
async function bjDealer(){BJ.phase='dealer';const R=BJ.rules;bbPlayAll('last');
  if(R.enhc){if(!BJ.holeShown){BJ.hole=bjDraw();BJ.holeShown=true;BJ.dealer.push(BJ.hole)}}else revealHole();
  bjRender();await sleep(RM?0:420);
  const dBJ=R.enhc&&BJ.dealer[0].v+BJ.dealer[1].v===21;if(BJ.ins&&R.enhc&&!BJ.insDone)BJ.net+=dBJ?BJ.ins*2:-BJ.ins;
  const live=BJ.hands.some(h=>!h.fixed&&!h.surr&&hv(vals(h.cards)).t<=21)||bbLive();let dv=hv(vals(BJ.dealer));
  if(live&&!dBJ){while(dv.t<17||(R.h17&&dv.t===17&&dv.soft)){BJ.dealer.push(bjDraw());dv=hv(vals(BJ.dealer));bjRender();await sleep(RM?0:420)}}
  for(const h of BJ.hands){if(h.fixed)continue;const t=hv(vals(h.cards)).t;
    if(h.surr){BJ.net-=h.bet/2;h.res='Abandon (−½)'}else if(t>21){BJ.net-=h.bet;h.res='Sauté'}else if(dBJ){BJ.net-=h.bet;h.res='Blackjack du croupier'}
    else if(dv.t>21){BJ.net+=h.bet;h.res='Gagné : le croupier saute'}else if(t>dv.t){BJ.net+=h.bet;h.res='Gagné'}else if(t<dv.t){BJ.net-=h.bet;h.res='Perdu'}else h.res='Égalité'}
  bjFinish()}
function bjFinish(){BJ.phase='done';const before=G.bank,b=BJ.hands[0]?.bet||BJ.stake;setBank(G.bank+BJ.net);
  const e=(-bjHouseEdge(BJ.rules)+0.5*BJ.betTC)/100,b0=BJ.stake;logPlay({g:'b',w:BJ.wag,n:BJ.net,ev:b0*e,v:1.33*b0*b0,bk:before});bbSettle();
  if(BJ.assist)BJ.assist.after({net:BJ.net});
  bjMsg(`<span class="${cls(BJ.net)}">${BJ.net>0?'Gain':BJ.net<0?'Perte':'Égalité'} ${sg(BJ.net)}</span>`);bjRender();bSuggest()}
function bjRender(){const R=BJ.rules,ph=BJ.phase;
  $('#dCards').innerHTML=BJ.dealer.map(cardHTML).join('')+(BJ.hole&&!BJ.holeShown&&ph!=='bet'?'<div class="card back" aria-label="Carte cachée"></div>':'');
  $('#dTot').textContent=BJ.dealer.length?'· '+totTxt(BJ.dealer):'';
  $('#pHands').innerHTML=BJ.hands.map((h,i)=>`<div class="hand${ph==='play'&&i===BJ.idx?' act':''}"><div class="cards">${h.cards.map(cardHTML).join('')}</div>
    <div class="info">Total <b>${totTxt(h.cards)}</b> · mise ${fm(h.bet)}${h.res?` · <b>${esc(h.res)}</b>`:''}</div></div>`).join('');
  const play=ph==='play',o=play?bjOpts():{};
  $('#bHit').disabled=$('#bStand').disabled=!play;$('#bDbl').disabled=!o.dbl;$('#bSplit').disabled=!o.split;$('#bSurr').disabled=!o.surr;
  $('#bIns').hidden=$('#bNoIns').hidden=ph!=='ins';
  $('#bDeal').disabled=!(ph==='bet'||ph==='done');$('#bjStake').textContent=fm(BJ.stake);
  $('#bjArc').textContent=`Le blackjack paie ${R.bjPay===1.5?'3 pour 2':R.bjPay===1.2?'6 pour 5':'1 pour 1'} · Le croupier ${R.h17?'tire sur 17 souple':'reste sur tous les 17'}${R.enhc?' · Sans carte cachée':''}`;
  const tc=bjTC(),he=bjHouseEdge(R),show=$('#bShowCnt').checked;
  $('#bCnt').innerHTML=show?`<div><b>${sg(BJ.rc,0)}</b><span>Running count</span></div><div><b>${fm(decksLeft(),1)}</b><span>Jeux restants</span></div><div><b>${sg(tc,1)}</b><span>True count</span></div>`:'<div style="grid-column:1/-1" class="note">Comptage masqué : comptez de tête puis vérifiez.</div>';
  $('#bEdge').textContent=show?`Avantage estimé du joueur à la prochaine main : ${sg(-he+0.5*tc,2)} %`:'';
  let adv='—';
  if($('#bAdvMode').value==='off')adv='Conseil masqué : jouez, le jeu vous dira si vous vous écartez de la stratégie.';
  else if(ph==='play'){const h=BJ.hands[BJ.idx];adv=`Main ${BJ.hands.length>1?(BJ.idx+1)+' ':''}: <b>${ACT[decide(advMode(),vals(h.cards),BJ.dealer[0].v,o,R,tc)]}</b>`}
  else if(ph==='ins')adv=advMode()==='dev'&&tc>=3?'<b>Prendre l’assurance</b> (TC ≥ +3)':'<b>Refuser l’assurance</b>';
  else adv='En attente de la distribution.';
  $('#bAdv').innerHTML=adv;bjAid(ph,o,tc,he);bjCarte(ph,o);
  $('#bAcc').textContent=BJ.stats.dec?`Décisions conformes : ${BJ.stats.ok} sur ${BJ.stats.dec} (${pc(BJ.stats.ok/BJ.stats.dec,0)})`:'';
  $('#rHE').textContent=`Avantage de la maison estimé : ${fm(he,2)} % avec la stratégie de base.`;bbSeats();t3SyncBJ()}
function bjHL(ph,o){if(ph!=='play'||$('#bAdvMode').value==='off')return null;const h=BJ.hands[BJ.idx];if(!h)return null;return{key:bsKey(vals(h.cards),o.split),up:BJ.dealer[0].v}}
function bjCarteNote(ph,o){const hl=bjHL(ph,o);if(!hl)return'';const R=BJ.rules,h=BJ.hands[BJ.idx],row=BSROWS.flatMap(x=>x[1]).find(r=>r[2]===hl.key);if(!row)return'';
  const c=bsCode(row[1],hl.up,R,{dbl:true,split:hl.key[0]==='p',surr:R.surr&&!R.enhc}),act=basic(vals(h.cards),hl.up,o,R),main={Ds:'D',Rs:'R'}[c]||c;if(main===act)return'';
  const n=h.cards.length,why=main==='R'?(n>2?'l’abandon n’est possible que sur les 2 premières cartes, avant de tirer':h.sp?'on ne peut pas abandonner après une séparation':'l’abandon n’est pas disponible ici'):
    main==='D'?(n>2?'on ne peut doubler que sur les 2 premières cartes':h.sp&&!R.das?'cette table n’autorise pas le double après séparation':'votre capital ne couvre pas le double de la mise'):
    main==='P'?(BJ.hands.length>=4?'on ne peut pas séparer plus de 3 fois':'votre capital ne couvre pas une deuxième mise'):'ce choix n’est pas disponible';
  return`<p class="bsnote">La case dit « ${BSN[c]} », mais ${why} : <b>${ACT[act]}</b>${main==='R'||main==='D'?` (la partie « sinon » de la case)`:''}.</p>`}
function bjCarte(ph,o){const d=$('#bCarteD');if(!d||!d.open)return;const R=BJ.rules,hl=bjHL(ph,o);
  $('#bCarte').innerHTML=`<div class="bsfelt bsmini"><p class="bsrules">${bsRulesTxt(R)}</p>${bsGrid(R,{hl})}${bjCarteNote(ph,o)}${bsLegend(R)}</div>${$('#bAdvMode').value==='off'?'<p class="note">Conseil masqué : la case de votre main n’est pas surlignée.</p>':''}`}
function bjAid(ph,o,tc,he){const el=$('#bAid');if($('#bAdvMode').value==='off'){el.innerHTML='';return}const R=BJ.rules;
  if(ph==='play'){const h=BJ.hands[BJ.idx],r=bjEV(vals(h.cards),BJ.dealer[0].v,unseen(),R,o),bs=basic(vals(h.cards),BJ.dealer[0].v,o,R);
    const D=r.dealer,dl=[['17',D[0]],['18',D[1]],['19',D[2]],['20',D[3]],['21',D[4]],['Saute',D[5]]].concat(R.enhc?[['Blackjack',D[6]]]:[]);
    el.innerHTML=`<table class="aid"><thead><tr><th>Action</th><th>Espérance pour 1 €</th></tr></thead><tbody>${['S','H','D','P','R'].filter(a=>r.ev[a]!=null).sort((a,b)=>r.ev[b]-r.ev[a]).map(a=>`<tr class="${a===r.best?'best':''}"><td>${ACT[a]}${a===r.best?' (meilleure)':''}${a===bs&&a!==r.best?' (stratégie de base)':''}</td><td class="${cls(r.ev[a])}">${sg(r.ev[a]*100,1)} %</td></tr>`).join('')}</tbody></table>
     <div class="kpis">${r.ev.H!=null?kpi('Sauter en tirant 1 carte',pc(r.pBust)):''}${kpi('Le croupier saute',pc(D[5]))}${kpi('Si vous restez : gagner',pc(r.W))}${kpi('égalité / perdre',pc(r.T)+' / '+pc(r.L))}</div>
     <p class="note" style="margin:4px 0">Total final du croupier${r.peek?' (sachant qu’il n’a pas blackjack)':''} :</p><div class="bars">${dl.map(([l,q])=>bar(l,q/.45,pc(q))).join('')}</div>
     ${bs!==r.best?`<p class="note">La composition actuelle du sabot fait préférer « ${ACT[r.best]} » à la stratégie de base (« ${ACT[bs]} »), écart de ${fm((r.ev[r.best]-r.ev[bs])*100,2)} point(s).</p>`:''}`;return}
  if(ph==='ins'){const c=unseen(),n=c.reduce((a,b)=>a+b,0),p10=c[10]/n,e=3*p10-1;
    el.innerHTML=`<div class="kpis">${kpi('Cartes de valeur 10 restantes',pc(p10))}${kpi('Espérance de l’assurance',sg(e*100,1)+' %',cls(e))}</div><p class="note">E = 2·P(10) − (1 − P(10)) : rentable seulement si P(10) &gt; 1/3.</p>`;return}
  const st=BJ.stake||0,e=(-he+0.5*tc)/100,mu=st*e,s2=1.33*st*st;
  el.innerHTML=st>0?`<div class="kpis">${kpi('Avantage prochaine main',sg(e*100,2)+' %',cls(e))}${kpi('Espérance de la mise',sg(mu))}${kpi('Écart-type',fm(Math.sqrt(s2)))}${kpi(e>0?'Mise ½ Kelly':'Kelly',e>0?fm(G.bank*e/1.33/2,0):'ne pas miser')}${kpi('Doubler le solde avant la ruine',pc(pReach(G.bank,G.bank,mu,s2),1))}${e>0?kpi('Risque de ruine (à vie)',pc(Math.exp(-2*mu*G.bank/s2),1)):''}</div>`:'<p class="note">Choisissez une mise pour voir son espérance et son risque.</p>'}
function bInit(){const id=$('#bStrat').value,def=getDef(id);BJ.assist=null;if(!def){smStart('b',0,'');return}
  const unit=smUnit('b',+$('#bUnit').value||10);smStart('b',unit,def.n||'');
  try{BJ.assist=def.make({unit,spread:8,bank:G.bank,bank0:G.bank,R:BJ.rules})}catch(e){$('#bBetSugg').textContent='Erreur : '+e.message;return}bSuggest()}
function bEnd(why){const o=smEnd('b',why);if(o&&o.restart){bInit();return}BJ.sugg=0;smStatus('b');const e=SM.b.st||{};
  $('#bBetSugg').innerHTML=`<b>Séance terminée.</b> ${e.reason==='sl'?'Le stop-loss protège votre capital : faites une pause.':e.reason==='tp'?'Objectif atteint.':''} <button class="sm" id="bNew">Nouvelle séance</button>`;$('#bNew').onclick=bInit}
function bEvEnd(why){BJ.sugg=0;$('#bBetSugg').innerHTML=evEnd('b',why);smStatus('b');$('#bEvNew2').onclick=()=>evNew('b')}
function bSuggest(){if(!BJ.assist)return;{const ev=evCheck('b');if(ev)return bEvEnd(ev)}if(smEnded('b'))return bEnd('');if(smOn('b')){const why=smCheck('b');if(why)return bEnd(why)}let b;try{b=BJ.assist.bet(bjCtx());if(b===null){if(smOn('b'))return bEnd('strat');$('#bBetSugg').innerHTML='<b>La stratégie s’arrête ici</b> (règle d’arrêt atteinte).';BJ.sugg=0;return}
    const al=smAllow('b');if(al<Infinity&&b>0){if(al<.01)return bEnd('sl');b=Math.min(b,al)}smStatus('b')}catch(e){$('#bBetSugg').textContent='Erreur : '+e.message;return}
  BJ.sugg=Math.round(b*100)/100;$('#bBetSugg').innerHTML=b>0?`Mise conseillée : <b class="gold">${fm(b)}</b> (TC ${sg(bjTC(),1)})`:'Ne jouez pas cette main : attendez un meilleur compte.'}
function bjRulesUI(){const R=BJ.rules;$('#rDecks').value=R.decks;$('#rPay').value=R.bjPay;$('#rPen').value=R.pen;$('#rH17').checked=R.h17;$('#rDas').checked=R.das;$('#rSurr').checked=R.surr;$('#rEnhc').checked=R.enhc}
function initBJ(){$('#bjChips').innerHTML=chipsHTML(BJ.chip);
  $('#bjChips').onclick=e=>{const b=e.target.closest('.chip');if(!b||!(BJ.phase==='bet'||BJ.phase==='done'))return;if(BJ.phase==='done'){BJ.phase='bet';BJ.stake=0}BJ.chip=+b.dataset.v;BJ.stake+=BJ.chip;bjRender()};
  $('#bClr').addEventListener('click',()=>bjRender());
  $('#bClr').onclick=()=>{if(BJ.phase==='bet'||BJ.phase==='done'){BJ.phase='bet';BJ.stake=0;bjRender()}};
  $('#bDeal').onclick=bjDeal;$('#bHit').onclick=()=>bjAct('H');$('#bStand').onclick=()=>bjAct('S');$('#bDbl').onclick=()=>bjAct('D');$('#bSplit').onclick=()=>bjAct('P');$('#bSurr').onclick=()=>bjAct('R');
  $('#bIns').onclick=()=>bjInsure(true);$('#bNoIns').onclick=()=>bjInsure(false);
  $('#bShowCnt').onchange=bjRender;$('#bAdvMode').onchange=bjRender;$('#bCarteD').ontoggle=bjRender;
  fillStratSelect($('#bStrat'),'b');$('#bStrat').value='bjhilo';$('#bStrat').onchange=()=>{smPreset('b',$('#bStrat').value);bInit()};$('#bUnit').onchange=bInit;
  $('#bUseSugg').onclick=()=>{if(BJ.sugg>0&&(BJ.phase==='bet'||BJ.phase==='done')){BJ.phase='bet';BJ.stake=BJ.sugg;bjRender()}};
  bjRulesUI();
  ['#rDecks','#rPay','#rPen','#rH17','#rDas','#rSurr','#rEnhc'].forEach(s=>$(s).onchange=()=>{
    BJ.rules={decks:+$('#rDecks').value,bjPay:+$('#rPay').value,pen:+$('#rPen').value,h17:$('#rH17').checked,das:$('#rDas').checked,surr:$('#rSurr').checked,enhc:$('#rEnhc').checked};
    store.set('bjrules',BJ.rules);if(BJ.phase==='bet'||BJ.phase==='done'){bjNewShoe();BJ.dealer=[];BJ.hands=[];bjMsg('Règles appliquées, nouveau sabot.')}bjRender();bInit()});
  document.addEventListener('keydown',e=>{if(location.hash!=='#blackjack'||e.target.matches('input,select,textarea'))return;const k=e.key.toLowerCase();
    const m={t:'H',r:'S',d:'D',s:'P',a:'R'};if(m[k]&&BJ.phase==='play')bjAct(m[k]);else if(k===' '&&(BJ.phase==='bet'||BJ.phase==='done')){e.preventDefault();bjDeal()}});
  bjNewShoe();bjRender();bInit()}

/* ================= TUTORIELS ================= */
const S0={f:'all',q:'',cur:'flat'};
const riskHTML=r=>`<span class="risk" aria-label="Risque ${r} sur 5">${[1,2,3,4,5].map(i=>`<i class="${i<=r?'f':''}"></i>`).join('')}</span>`;
const SEQ=[4,11,3,26,0,8,12,21,19,33,30,15];
function exampleR(t){const def=RSTRAT[t.sim];if(!def)return'';const P={unit:10,chance:'rouge',bank:1000,bank0:1000,tp:500};let s=def.make(P),bank=1000;const hist=[],seq=t.ex||SEQ;
  const rows=seq.map((n,i)=>{const bets=s.bets({bank,hist})||[],tot=bets.reduce((a,b)=>a+b.amt,0),net=resolveR(bets,n,false);bank+=net;hist.push(n);s.after({net,num:n,bets});
    const txt=!bets.length?'aucune (observation)':bets.length>3?`${bets.length} mises (${fm(tot)})`:bets.map(b=>fm(b.amt)+' '+betDef(b.k).label).join(' + ');
    return`<tr><td>${i+1}</td><td>${nbHTML(n)}</td><td>${esc(txt)}</td><td class="${cls(net)}">${sg(net)}</td><td>${fm(bank)}</td></tr>`}).join('');
  return`<h3>Exemple calculé (unité 10, bankroll 1 000)</h3><div class="scroll"><table class="stack"><thead><tr><th>Tour</th><th>Numéro</th><th>Mises</th><th>Résultat</th><th>Solde</th></tr></thead><tbody>${rows}</tbody></table></div>`}
function exampleB(t){const def=BSTRAT[t.sim];if(!def)return'';const rng=mulberry32(77),R={...BJ.rules},S=newShoe(R.decks,R.pen,rng);S.pos=Math.floor(S.c.length*.4);
  for(let i=0;i<S.pos;i++){S.rc+=HILO[S.c[i]];S.ko+=KOV[S.c[i]];S.om+=OMEGA[S.c[i]];S.zen+=ZEN[S.c[i]]}
  const s=def.make({unit:10,spread:8,bank:1000,bank0:1000});let bank=1000,rows='';
  for(let i=0;i<12;i++){const cx=shoeCtx(S,bank),tc=cx.tc,b=s.bet(cx);
    if(!(b>0)){bjRound(S,R,1,{play:'basic'},rng);rows+=`<tr><td>${i+1}</td><td>${sg(tc,1)}</td><td>0 (attente)</td><td>—</td><td>${fm(bank)}</td></tr>`;continue}
    const r=bjRound(S,R,b,s,rng);bank+=r.net;s.after(r);rows+=`<tr><td>${i+1}</td><td>${sg(tc,1)}</td><td>${fm(b)}</td><td class="${cls(r.net)}">${sg(r.net)}</td><td>${fm(bank)}</td></tr>`}
  return`<h3>Exemple simulé : 12 mains en milieu de sabot (unité 10)</h3><div class="scroll"><table class="stack"><thead><tr><th>Main</th><th>True count</th><th>Mise</th><th>Résultat</th><th>Solde</th></tr></thead><tbody>${rows}</tbody></table></div>`}
/* ===== Carte de stratégie de base (rendu commun : stratégies, table, mode 3D) ===== */
const BSL={H:'T',S:'R',D:'D',Ds:'Dr',P:'P',R:'A',Rs:'Ar'},BSN={H:'Tirer',S:'Rester',D:'Doubler, sinon tirer',Ds:'Doubler, sinon rester',P:'Séparer',R:'Abandonner, sinon tirer',Rs:'Abandonner, sinon rester'},BSUP=[2,3,4,5,6,7,8,9,10,11];
const BSROWS=[['Mains dures',[['5–8',[5,3],'h8'],['9',[5,4],'h9'],['10',[6,4],'h10'],['11',[9,2],'h11'],['12',[10,2],'h12'],['13',[10,3],'h13'],['14',[10,4],'h14'],['15',[10,5],'h15'],['16',[10,6],'h16'],['17+',[10,7],'h17']]],
  ['Mains souples',[2,3,4,5,6,7,8,9].map(x=>['A,'+x,[11,x],'s'+(11+x)])],['Paires',[2,3,4,5,6,7,8,9,10,11].map(x=>[x===11?'A,A':x===10?'10,10':x+','+x,[x,x],'p'+x])]];
function bsCode(cs,u,R,o){const a=basic(cs,u,o,R);if(a==='D'&&basic(cs,u,{...o,dbl:false},R)==='S')return'Ds';if(a==='R'&&basic(cs,u,{...o,surr:false},R)==='S')return'Rs';return a}
function bsKey(cs,canSplit){const v=hv(cs);if(cs.length===2&&cs[0]===cs[1]&&canSplit)return'p'+cs[0];if(v.soft&&v.t>=13&&v.t<=20)return's'+v.t;if(v.soft)return'h17';return'h'+Math.min(17,Math.max(8,v.t))}
function bsGrid(R,opt={}){const surr=R.surr&&!R.enhc,hl=opt.hl,diff=opt.diff;
  const head=`<div class="h"></div>`+BSUP.map(u=>`<div class="h">${u===11?'A':u}</div>`).join('');
  return BSROWS.map(([ti,rows])=>`<p class="bsT">${ti}</p><div class="bsc bsc2">${head}${rows.map(([lab,cs,key])=>{const o={dbl:true,split:key[0]==='p',surr};
    return`<div class="h">${lab}</div>`+BSUP.map(u=>{const a=bsCode(cs,u,R,o),d=diff&&bsCode(cs,u,diff,{...o,surr:diff.surr&&!diff.enhc})!==a,h=hl&&hl.key===key&&hl.up===u;
      return`<div class="b${a}${d?' bsdiff':''}${h?' bshl':''}" title="${lab} contre ${u===11?'As':u} : ${BSN[a]}">${BSL[a]}</div>`}).join('')}).join('')}</div>`).join('')}
function bsLegend(R){return`<div class="bsleg"><span><i class="bH">T</i>Tirer</span><span><i class="bS">R</i>Rester</span><span><i class="bD">D</i>Doubler, sinon tirer</span><span><i class="bDs">Dr</i>Doubler, sinon rester</span><span><i class="bP">P</i>Séparer</span>${R&&R.surr&&!R.enhc?'<span><i class="bR">A</i>Abandonner, sinon tirer</span>'+(R.h17?'<span><i class="bRs">Ar</i>Abandonner, sinon rester</span>':''):''}</div>`}
function bsRulesTxt(R){return`${R.decks} jeu${R.decks>1?'x':''} · ${R.h17?'le croupier tire sur 17 souple (H17)':'le croupier reste sur 17 souple (S17)'} · ${R.das?'double après séparation':'pas de double après séparation'} · ${R.surr&&!R.enhc?'abandon autorisé':'sans abandon'}${R.enhc?' · sans carte cachée':''}`}
function chartBS(){const R=BJ.rules;return`<h3>Tableau de la stratégie de base</h3><div class="bsfelt"><p class="bsrules">${bsRulesTxt(R)}</p>${bsGrid(R)}${bsLegend(R)}</div>
   <p class="note">Le tableau suit les règles choisies dans l’onglet Blackjack. La fiche « Carte de stratégie 6 jeux (S17 / H17) » montre les deux variantes côte à côte.</p>`}
const BSRULE=h17=>({decks:6,das:true,surr:false,enhc:false,h17,bjPay:1.5,pen:.75});
function chartCarte(){const RS=BSRULE(false),RH=BSRULE(true),eS=bjHouseEdge(RS),eH=bjHouseEdge(RH);
  return`<h3>La carte : 6 jeux · double après séparation · sans abandon</h3>
   <div class="bsfelt"><div class="bspair"><div><h4>Le croupier <b>reste</b> sur 17 souple</h4><p class="bsrules">S17 · avantage de la maison ≈ ${fm(eS,2)} %</p>${bsGrid(RS,{diff:RH})}</div>
    <div><h4>Le croupier <b class="neg">tire</b> sur 17 souple</h4><p class="bsrules">H17 · avantage de la maison ≈ ${fm(eH,2)} %</p>${bsGrid(RH,{diff:RS})}</div></div>${bsLegend(RS)}
    <p class="bsrules">Cases entourées : les seules différences entre les deux tables.</p></div>
   <h3>Les 3 cases qui changent</h3><div class="scroll"><table><thead><tr><th>Votre main</th><th>Croupier</th><th>Table S17</th><th>Table H17</th><th>Pourquoi</th></tr></thead><tbody>
    <tr><td>11 dur</td><td>As</td><td>Tirer</td><td>Doubler</td><td>En H17 le croupier finit plus souvent par sauter ou faire un petit total : doubler devient rentable.</td></tr>
    <tr><td>A,7 (18 souple)</td><td>2</td><td>Rester</td><td>Doubler, sinon rester</td><td>Le 2 du croupier se renforce moins en S17 ; en H17 il tire sur ses 17 souples et saute un peu plus.</td></tr>
    <tr><td>A,8 (19 souple)</td><td>6</td><td>Rester</td><td>Doubler, sinon rester</td><td>Le 6 est la carte la plus faible du croupier ; en H17 il l’est encore plus.</td></tr></tbody></table></div>
   <h3>Comment la lire en 3 secondes</h3><ul><li><b>Paire ?</b> Regardez d’abord le bloc « Paires » (As et 8 : toujours séparer, 10 et 5 : jamais).</li><li><b>Un As compté 11 ?</b> Bloc « Mains souples » (A,7 = 18 souple).</li><li><b>Sinon</b>, bloc « Mains dures » selon votre total.</li><li><b>Dr</b> : si le double n’est plus possible (3 cartes ou plus), vous <b>restez</b> ; <b>D</b> : vous <b>tirez</b>.</li></ul>
   <p class="note">Correspondance avec les cartes anglaises : H = T (tirer), S = R (rester), D = D, Ds = Dr, P = P. Cette carte est exactement celle que calcule le moteur du jeu pour ces règles : vérifiée case par case (S17 et H17).</p>
   <div class="row"><button class="pri" data-carte="s17" type="button">Jouer à une table S17 avec cette carte</button><button data-carte="h17" type="button">Jouer à une table H17</button></div>`}
function countTable(){return`<h3>Valeurs des systèmes de comptage</h3><div class="scroll"><table><thead><tr><th>Système</th>${['2','3','4','5','6','7','8','9','10','A'].map(x=>`<th>${x}</th>`).join('')}<th>Type</th><th>BC</th><th>PE</th></tr></thead><tbody>
  ${COUNTS.map(([n,v,t,bc,pe])=>`<tr><td>${n}</td>${v.map(x=>`<td>${typeof x==='number'?(x>0?'+':'')+fm(x,1):x}</td>`).join('')}<td>${t}</td><td>${bc}</td><td>${pe}</td></tr>`).join('')}</tbody></table></div>`}
function renderTutoList(){const q=S0.q.toLowerCase();const l=TUTOS.filter(t=>(S0.f==='all'||t.g===S0.f)&&(!q||(t.n+' '+t.fam+' '+t.sum).toLowerCase().includes(q)));
  $('#sList').innerHTML=l.map(t=>`<button type="button" class="sitem${t.id===S0.cur?' on':''}" data-id="${t.id}"><span>${esc(t.n)}</span><small>${t.g==='r'?'Roulette':t.g==='b'?'Blackjack':t.g==='p'?'Poker':'Gestion'} · ${esc(t.fam)}</small>${riskHTML(t.risk)}</button>`).join('')||'<p class="note">Aucun résultat.</p>'}
function renderTuto(){const t=TUTOS.find(x=>x.id===S0.cur)||TUTOS[0];if(t.g==='p'){$('#sDetail').innerHTML=pkTutoHTML(t);newEx(t);return}const g=t.g==='r'?'Roulette':t.g==='b'?'Blackjack':'Gestion';
  const ex=t.sim&&RSTRAT[t.sim]&&t.g!=='m'?exampleR(t):t.sim&&BSTRAT[t.sim]?exampleB(t):'';
  $('#sDetail').innerHTML=`<div class="row" style="margin-bottom:8px"><span class="tag">${g}</span><span class="tag">${esc(t.fam)}</span><span class="tag">Risque ${riskHTML(t.risk)}</span></div>
   <h2>${esc(t.n)}</h2><p><span class="${EVLAB[t.ev][1]}">${EVLAB[t.ev][0]}</span></p><p style="font-size:17px">${esc(t.sum)}</p>
   <h3>Tutoriel pas à pas</h3><ol class="steps">${t.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
   ${t.extra==='chart'?chartBS():''}${t.extra==='carte'?chartCarte():''}${t.extra==='count'?countTable():''}${ex}
   <h3 style="margin-top:14px">Les maths</h3><p>${esc(t.math)}</p>
   <div class="grid2" style="gap:12px"><div><h3>Points forts</h3><ul>${t.pro.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>Limites et risques</h3><ul>${t.con.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>
   <div class="verdict"><b>Effet sur l’espérance.</b> ${esc(evText(t))}<br><b>Verdict.</b> ${esc(t.verdict)}</div>
   <div class="panel ex" id="exBox"></div>
   <div class="row">${t.sim?`<button class="pri" data-go="labo" data-sim="${t.sim}">Tester dans le Labo</button><button data-go="table" data-sim="${t.sim}">Utiliser à la table</button>`:''}${t.id==='biais'?'<a class="btn" style="display:inline-grid;place-items:center" href="#roulette">Voir le test χ² de vos tours</a>':''}</div>`;newEx(t)}
const EX={cur:null,ok:0,n:0,done:false};
function newEx(t){EX.done=false;try{EX.cur=exercise(t)}catch(e){EX.cur=null}renderEx()}
function renderEx(){const b=$('#exBox');if(!b)return;const x=EX.cur;if(!x){b.hidden=true;return}b.hidden=false;
  b.innerHTML=`<div class="row between"><h3 style="margin:0">Exercice interactif</h3><span class="note">${EX.n?`Réussis : ${EX.ok} sur ${EX.n}`:''}</span></div>${x.q}
   ${x.kind==='num'?`<div class="row"><input id="exIn" inputmode="decimal" style="max-width:180px" placeholder="Votre réponse"><button id="exChk" class="pri">Vérifier</button></div>`:`<div class="row">${x.choices.map(c=>`<button class="exC" data-v="${c.v}">${esc(c.l)}</button>`).join('')}</div>`}
   <div class="fb" id="exFb"></div><button id="exNew" class="sm" style="margin-top:6px">Nouvel exercice</button>`;
  const check=v=>{if(EX.done)return;const ok=x.kind==='num'?Math.abs(v-x.ans)<=x.tol+1e-9:v===x.ans;EX.done=true;EX.n++;if(ok)EX.ok++;
    $('#exFb').innerHTML=`<span class="${ok?'pos':'neg'}"><b>${ok?'Exact.':'Pas tout à fait.'}</b></span> ${x.exp}`;b.querySelector('.note').textContent=`Réussis : ${EX.ok} sur ${EX.n}`};
  if(x.kind==='num'){const go=()=>{const v=parseFloat(String($('#exIn').value).replace(/\s/g,'').replace(',','.').replace('−','-'));if(Number.isFinite(v))check(v);else $('#exFb').textContent='Entrez un nombre.'};
    $('#exChk').onclick=go;$('#exIn').onkeydown=e=>{if(e.key==='Enter')go()}}
  else b.querySelectorAll('.exC').forEach(c=>c.onclick=()=>check(c.dataset.v));
  $('#exNew').onclick=()=>newEx(TUTOS.find(t=>t.id===S0.cur)||TUTOS[0])}
function initTutos(){renderTutoList();renderTuto();
  $('#sList').onclick=e=>{const b=e.target.closest('.sitem');if(!b)return;S0.cur=b.dataset.id;renderTutoList();renderTuto();if(innerWidth<860)$('#sDetail').scrollIntoView({behavior:RM?'auto':'smooth'})};
  $('#sFilt').onclick=e=>{const b=e.target.closest('button');if(!b)return;S0.f=b.dataset.f;$$('#sFilt button').forEach(x=>x.classList.toggle('on',x===b));renderTutoList()};
  $('#sSearch').oninput=e=>{S0.q=e.target.value;renderTutoList()};
  $('#sDetail').onclick=e=>{const pg=e.target.closest('[data-pkgo]');if(pg){pkGo(pg);return}const cb=e.target.closest('[data-carte]');if(cb){$('#rDecks').value='6';$('#rDas').checked=true;$('#rSurr').checked=false;$('#rEnhc').checked=false;$('#rH17').checked=cb.dataset.carte==='h17';$('#rH17').onchange();$('#bAdvMode').value='basic';$('#bCarteD').open=true;location.hash='#blackjack';bjRender();return}
    const b=e.target.closest('[data-go]');if(!b)return;const id=b.dataset.sim,g=gameOf(id);
    if(b.dataset.go==='labo'){L0.game=g;L0.sel[g]=new Set(g==='r'?['flat',id]:['bjbase',id]);if(['stoploss'].includes(S0.cur)){$('#lSL').value=500;$('#lTP').value=300}if(S0.cur==='partage')$('#lPartage').checked=true;location.hash='#labo';labRenderList();}
    else if(g==='r'){fillStratSelect($('#aStrat'),'r',true);$('#aStrat').value=id;aInit();location.hash='#roulette'}
    else{fillStratSelect($('#bStrat'),'b');$('#bStrat').value=id;bInit();location.hash='#blackjack'}}}

/* ================= RENTABILITÉ ================= */
const CBETS=[{l:'Plein (1 numéro)',b:[['17',1]]},{l:'Cheval (2 numéros)',b:[['17-20',1]]},{l:'Transversale (3)',b:[['16-17-18',1]]},{l:'Carré (4)',b:[['17-18-20-21',1]]},{l:'Sixain (6)',b:[['13-14-15-16-17-18',1]]},
  {l:'Douzaine ou colonne (12)',b:[['d2',1]]},{l:'Chance simple (18)',b:[['rouge',1]]},{l:'Voisins du zéro (9 jetons)',a:'voisins'},{l:'Tiers du cylindre (6 jetons)',a:'tiers'},{l:'Orphelins (5 jetons)',a:'orphelins'},{l:'Jeu zéro (4 jetons)',a:'zero'},{l:'James Bond (20 unités)',b:[['passe',14],['13-14-15-16-17-18',5],['0',1]]}];
function cBetsFor(i,stake){const c=CBETS[i],raw=c.a?ANN[c.a].b:c.b,chips=raw.reduce((s,x)=>s+x[1],0);return raw.map(([k,n])=>({k,amt:stake*n/chips}))}
function pGain(i,stake,N,partage){const bets=cBetsFor(i,stake),st=betStats(bets,partage);
  if(bets.length===1&&!(partage&&betDef(bets[0].k).simple)){const d=betDef(bets[0].k);return binomGE(N,d.nums.length/37,Math.floor(N/(d.pay+1))+1)}
  const m=N*st.mean,s=Math.sqrt(N)*st.sd;return 1-Phi(-m/s)}
function calcR(){const i=+$('#cBet').value,S=+$('#cStake').value||1,N=Math.max(1,Math.round(+$('#cN').value||1)),sph=+$('#cSph').value||40,P=$('#cPartage').checked;
  const bets=cBetsFor(i,S),st=betStats(bets,P);let pw=0,best=-Infinity;for(let n=0;n<37;n++){const x=resolveR(bets,n,P);if(x>0)pw++;if(x>best)best=x}
  const m=N*st.mean,sd=Math.sqrt(N)*st.sd,pg=pGain(i,S,N,P);
  $('#cOut').innerHTML=`<div class="kpis">${kpi('Gagner un tour',pc(pw/37))}${kpi('Gain max par tour',sg(best))}${kpi('Espérance par tour',sg(st.mean),'neg')}${kpi('Écart-type par tour',fm(st.sd))}
   ${kpi(`Résultat moyen (${N} tours)`,sg(m),'neg')}${kpi('Écart-type total',fm(sd))}${kpi('Être gagnant à la fin',pc(pg),pg<0.5?'neg':'pos')}${kpi('Intervalle à 95 %',`${sg(m-1.96*sd,0)} à ${sg(m+1.96*sd,0)}`)}
   ${kpi('Durée',fm(N/sph,1)+' h')}${kpi('Coût horaire moyen',sg(st.mean*sph))}</div>
   <p class="note">Avantage de la maison : ${pc(-st.mean/S,2)} du misé. ${bets.length===1&&!(P&&betDef(bets[0].k).simple)?'Probabilité exacte (loi binomiale).':'Probabilité par approximation normale (théorème central limite).'}</p>`;
  const max=Math.max(200,N*2),K=60,xs=[...Array(K)].map((_,j)=>Math.max(1,Math.round(max*(j+1)/K))),ys=xs.map(n=>pGain(i,S,n,P)*100);
  draw($('#cCurve'),()=>lineChart($('#cCurve'),{lines:[{y:[pGain(i,S,1,P)*100,...ys],c:'#e8c55e',w:2.4}],ref:50,ymin:0,ymax:100,xmax:max,xlab:'tours',fy:v=>fm(v,0)+' %'}))}
function calcB(){const R=BJ.rules,he=bjHouseEdge(R),S=+$('#cbStake').value||1,hph=+$('#cbHph').value||70,H=+$('#cbH').value||1,tc=+$('#cbTC').value||0;
  const e=(-he+0.5*tc)/100,n=hph*H,m=n*S*e,sd=1.15*S*Math.sqrt(n);
  $('#cbRules').textContent=`Règles de l’onglet Blackjack : ${R.decks} jeux, ${R.h17?'H17':'S17'}, ${R.das?'double après séparation':'pas de double après séparation'}, ${R.surr&&!R.enhc?'abandon, ':''}${R.enhc?'sans carte cachée, ':''}blackjack ${R.bjPay===1.5?'3:2':R.bjPay===1.2?'6:5':'1:1'}. Avantage maison estimé : ${fm(he,2)} %.`;
  $('#cbOut').innerHTML=`<div class="kpis">${kpi('Avantage joueur',sg(e*100,2)+' %',cls(e))}${kpi('Espérance par main',sg(S*e))}${kpi(`Résultat moyen (${fm(n,0)} mains)`,sg(m),cls(m))}${kpi('Écart-type de la session',fm(sd,0))}
   ${kpi('Être gagnant à la fin',pc(Phi(m/sd)),Phi(m/sd)<.5?'neg':'pos')}${kpi('Gain ou perte par heure',sg(hph*S*e))}${e>0?kpi('N0 (mains)',fm(1.33/e/e,0))+kpi('Mise Kelly',pc(e/1.33,2)+' de la bankroll'):''}</div>
   <p class="note">σ ≈ 1,15 mise par main ; chaque point de true count ≈ +0,5 %.</p>`;
  const tcs=[-3,-2,-1,0,1,2,3,4,5,6];$('#cbTCbars').innerHTML=tcs.map(t=>{const v=-he+0.5*t;return bar('TC '+sg(t,0),Math.abs(v)/3.5,sg(v,2)+' %',v<0?'#ff7b72':'#7ee0a1')}).join('')}
function calcM(){const b=+$('#mBase').value||1,lim=+$('#mLimit').value||1,B=+$('#mBank').value||1,N=+$('#mN').value||1,q=19/37;
  let m=0;while(m<40&&b*(2**(m+1)-1)<=B&&b*2**m<=lim)m++;
  if(!m){$('#mOut').innerHTML='<p class="neg">La bankroll ne couvre même pas la première mise.</p>';return}
  const qm=q**m,loss=b*(2**m-1),es=b*(1-(2*q)**m),len=(1-qm)/(1-q),S=N/len,pk=1-(1-qm)**S;
  $('#mOut').innerHTML=`<div class="kpis">${kpi('Mises possibles',m+' ('+fm(b)+' → '+fm(b*2**(m-1))+')')}${kpi('Série gagnée',pc(1-qm,2),'pos')}${kpi('Série perdue',pc(qm,3),'neg')}${kpi('Perte si série perdue',sg(-loss),'neg')}
   ${kpi('Espérance par série',sg(es),'neg')}${kpi(`Au moins un krach en ${N} tours`,pc(pk),'neg')}${kpi('Résultat moyen',sg(S*es),'neg')}${kpi('Séries jouées',fm(S,0))}</div>
   <p class="note">Il faut gagner ${fm(loss/b,0)} séries pour compenser une seule série perdue, alors qu’on en perd une sur ${fm(1/qm,0)}.</p>`}
function boldP(x,p,d=0){if(x<=0)return 0;if(x>=1)return 1;if(d>50)return x;return x<=.5?p*boldP(2*x,p,d+1):p+(1-p)*boldP(2*x-1,p,d+1)}
function ruinP(i,N,p){const r=(1-p)/p;if(Math.abs(r-1)<1e-12)return i/N;const lr=Math.log(r);return Math.exp((i-N)*lr)*(-Math.expm1(-i*lr))/(-Math.expm1(-N*lr))}
function calcG(){const B=+$('#gBank').value||1,goal=+$('#gGoal').value||1,u=+$('#gUnit').value||1,p=18/37,q=1-p,i=Math.max(1,Math.round(B/u)),N=Math.max(i+1,Math.round((B+goal)/u));
  const pf=ruinP(i,N,p),pb=boldP(B/(B+goal),p),pfair=i/N,dur=i/(q-p)-N/(q-p)*(1-((q/p)**Math.min(i,700)))/(1-((q/p)**Math.min(N,700)));
  $('#gOut').innerHTML=`<div class="bars">${bar('Jeu juste (sans zéro)',pfair,pc(pfair),'#9aa0a6')}${bar('Mise fixe de '+fm(u),pf,pc(pf,2))}${bar('Bold play',pb,pc(pb),'#7ee0a1')}</div>
   <div class="kpis">${kpi('Durée moyenne (mise fixe)',fm(Number.isFinite(dur)?dur:0,0)+' coups')}${kpi('Ruine (mise fixe)',pc(1-pf,1),'neg')}</div>
   <p class="note">Plus la mise est petite, plus l’avantage de la maison a le temps d’agir. Formule exacte de la ruine du joueur et récurrence de Dubins-Savage.</p>`}
function calcK(){const B=+$('#kB').value||1,W=+$('#kW').value,Sd=+$('#kS').value||1,mu=W/100,s2=Sd*Sd/100;
  if(!(mu>0)){$('#kOut').innerHTML='<p class="neg">Avec un gain moyen nul ou négatif, le risque de ruine est de 100 % à long terme.</p>';return}
  const ror=Math.exp(-2*mu*B/s2),need=r=>-s2*Math.log(r)/(2*mu);
  $('#kOut').innerHTML=`<div class="kpis">${kpi('Risque de ruine',pc(ror,2),ror>.05?'neg':'pos')}${kpi('N0',fm(s2/mu/mu,0)+' mains')}${kpi('Bankroll pour 5 %',fm(need(.05),0)+' u.')}${kpi('Bankroll pour 1 %',fm(need(.01),0)+' u.')}</div>`}
function myStats(){const L=G.log;if(!L.length){$('#myStats').innerHTML='<p class="note">Jouez quelques tours de roulette ou mains de blackjack : vos résultats réels seront comparés ici à l’espérance mathématique.</p>';return}
  const part=g=>{const l=g?L.filter(x=>x.g===g):L;const w=l.reduce((s,x)=>s+x.w,0),n=l.reduce((s,x)=>s+x.n,0),ev=l.reduce((s,x)=>s+x.ev,0),v=l.reduce((s,x)=>s+x.v,0);return{c:l.length,w,n,ev,sd:Math.sqrt(v)}};
  const a=part(),z=a.sd>0?(a.n-a.ev)/a.sd:0,rr=part('r'),bb=part('b');
  $('#myStats').innerHTML=`<div class="kpis">${kpi('Parties',fm(a.c,0))}${kpi('Total misé',fm(a.w))}${kpi('Résultat réel',sg(a.n),cls(a.n))}${kpi('Résultat attendu',sg(a.ev),cls(a.ev))}${kpi('Écart-type',fm(a.sd))}${kpi('Votre chance (z)',sg(z,2)+' σ',cls(z))}</div>
   <p>${Math.abs(z)<1?'Vos résultats sont dans la norme : la variance explique tout.':z>0?`Vous êtes ${fm(z,1)} écart-type au-dessus de l’espérance : plus chanceux qu’environ ${pc(Phi(z),0)} des joueurs ayant misé la même chose. Ce surplus n’est pas durable.`:`Vous êtes ${fm(-z,1)} écart-type sous l’espérance : moins chanceux qu’environ ${pc(Phi(-z),0)} des joueurs. Ce n’est pas une raison pour augmenter les mises.`}</p>
   <div class="scroll"><table><thead><tr><th>Jeu</th><th>Parties</th><th>Misé</th><th>Réel</th><th>Attendu</th><th>Avantage réalisé</th></tr></thead><tbody>
   ${[['Roulette',rr],['Blackjack',bb]].map(([l,x])=>x.c?`<tr><td>${l}</td><td>${fm(x.c,0)}</td><td>${fm(x.w)}</td><td class="${cls(x.n)}">${sg(x.n)}</td><td>${sg(x.ev)}</td><td>${x.w?sg(x.n/x.w*100,2)+' %':'—'}</td></tr>`:'').join('')}</tbody></table></div>`}
function initCalc(){$('#cBet').innerHTML=CBETS.map((c,i)=>`<option value="${i}"${i===6?' selected':''}>${c.l}</option>`).join('');
  ['#cBet','#cStake','#cN','#cSph','#cPartage'].forEach(s=>$(s).addEventListener('input',calcR));
  ['#cbStake','#cbHph','#cbH','#cbTC'].forEach(s=>$(s).addEventListener('input',calcB));
  ['#mBase','#mLimit','#mBank','#mN'].forEach(s=>$(s).addEventListener('input',calcM));
  ['#gBank','#gGoal','#gUnit'].forEach(s=>$(s).addEventListener('input',calcG));
  ['#kB','#kW','#kS'].forEach(s=>$(s).addEventListener('input',calcK));
  $('#hClear').onclick=()=>{G.log=[];store.set('log',[]);myStats();mcDefaults()}
  $('#mcBet').innerHTML=CBETS.map((c,i)=>`<option value="${i}"${i===6?' selected':''}>${c.l}</option>`).join('');
  $('#mcGame').onchange=()=>{MC.touched=false;mcDefaults()};['#mcStake','#mcBank'].forEach(x=>$(x).addEventListener('input',()=>{MC.touched=true}));$('#mcRun').onclick=mcGo}
function showCalc(){myStats();mcDefaults();calcR();calcB();calcM();calcG();calcK()}

/* ================= PROFIL ================= */
let pTimer=0;
function profile(){const f=$('#pForm'),q=k=>+(f.querySelector(`[name=${k}]:checked`)||{value:0}).value;
  const B=+$('#pBank').value||1,bet=+$('#pBet').value||1,goal=+$('#pGoal').value||0,hrs=+$('#pHours').value||1,game=$('#pGame').value;
  const r=bet/B;let sc=q('q1')+q('q2')+q('q3')+q('q4')+q('q5')+(r<.01?0:r<.03?2:r<.1?5:8)+(goal/B>1?4:goal/B>.5?2:0);
  const score=Math.round(clamp(sc/36*100,0,100));
  const P=score<25?['Prudent','#7ee0a1']:score<50?['Équilibré','#e8c55e']:score<75?['Dynamique','#ffb86b']:['Spéculatif','#ff7b72'];
  const flags=[];if(q('q1')===9)flags.push('Vous jouez de l’argent dont vous avez besoin.');if(q('q3')===6)flags.push('Vous augmentez les mises pour vous refaire : c’est le mécanisme principal des pertes incontrôlées.');if(q('q5')===5)flags.push('Vous jouez presque tous les jours.');
  const rph=game==='r'?40:70,n=Math.round(rph*hrs),edge=game==='r'?1/37:bjHouseEdge(BJ.rules)/100,sd1=game==='r'?1:1.15;
  const el=-bet*n*edge,sds=bet*sd1*Math.sqrt(n),pwin=game==='r'?binomGE(n,18/37,Math.floor(n/2)+1):1-Phi(-el/sds);
  const i=Math.max(1,Math.round(B/bet)),Nn=Math.max(i+1,Math.round((B+goal)/bet)),pr=goal>0?ruinP(i,Nn,game==='r'?18/37:0.495):0,pb=goal>0?boldP(B/(B+goal),18/37):0;
  const rec={Prudent:['1 % du budget','30 %','20 %','Mise fixe, Oscar’s Grind, contre-d’Alembert ; au blackjack, stratégie de base'],
    'Équilibré':['2 % du budget','50 %','30 %','Paroli, 1-3-2-6, d’Alembert plafonné ; au blackjack, base + Hi-Lo'],
    Dynamique:['3 à 5 % du budget','50 %','50 %','James Bond, annonces, Paroli ; au blackjack, Hi-Lo avec écart de mise'],
    'Spéculatif':['ce que vous acceptez de perdre en une fois','100 % (budget = perte acceptée)','100 %','Bold play si un objectif précis compte ; évitez la martingale, qui cache le risque']}[P[0]];
  $('#pOut').innerHTML=`<h2 style="color:${P[1]}">Profil ${P[0]}</h2><div class="gauge"><i style="left:calc(${score}% - 2px)"></i></div><p class="mut" style="margin-top:-14px">Score de risque : ${score} / 100</p>
   ${flags.length?`<div class="verdict" style="border-color:#ff7b72;background:rgba(255,123,114,.1)"><b>Signaux d’alerte.</b> ${flags.map(esc).join(' ')} Si le jeu devient difficile à contrôler : Joueurs Info Service, 09 74 75 13 13.</div>`:''}
   <h3>Recommandations</h3><div class="kpis">${kpi('Unité conseillée',rec[0])}${kpi('Stop-loss',rec[1])}${kpi('Stop-win',rec[2])}${kpi('Votre mise',pc(r)+' du budget',r>.05?'neg':'')}</div>
   <p><b>Stratégies adaptées :</b> ${rec[3]}.</p>
   <h3>Votre session prévue (${n} ${game==='r'?'tours':'mains'})</h3>
   <div class="kpis">${kpi('Perte attendue',sg(el),'neg')}${kpi('Écart-type',fm(sds,0))}${kpi('Session gagnante',pc(pwin),pwin<.5?'neg':'pos')}${kpi('Pire cas probable (5 %)',sg(el-1.645*sds,0),'neg')}</div>
   ${goal>0?`<div class="bars">${bar('Objectif atteint, mise fixe',pr,pc(pr,1))}${bar('Objectif atteint, bold play',pb,pc(pb,1),'#7ee0a1')}</div><p class="note">Probabilité d’atteindre +${fm(goal)} avant de perdre ${fm(B)}, sur chances simples${game==='b'?' (approximation pour le blackjack)':''}.</p>`:''}`;
  const L=G.log;if(L.length<10){$('#pBehav').innerHTML='<p class="note">Jouez au moins 10 parties pour obtenir une analyse de votre comportement réel : taille des mises, réaction aux pertes, façon de vous arrêter.</p>';return}
  const pct=L.map(x=>x.w/Math.max(1,x.bk)),avg=pct.reduce((a,b)=>a+b,0)/pct.length,mx=Math.max(...pct);
  const ws=L.map(x=>x.w),mw=ws.reduce((a,b)=>a+b,0)/ws.length,cv=Math.sqrt(ws.reduce((a,b)=>a+(b-mw)**2,0)/ws.length)/mw;
  let aL=0,nL=0,aW=0,nW=0,a2=0,n2=0,st=0;
  for(let k=1;k<L.length;k++){const p=L[k-1];st=p.n<0?st+1:0;if(p.n<0){aL+=L[k].w;nL++}else if(p.n>0){aW+=L[k].w;nW++}if(st>=2){a2+=L[k].w;n2++}}
  const ch=nL&&nW?(aL/nL)/(aW/nW):1,ch2=n2?(a2/n2)/mw:1;
  const S=[];let cur=null;for(const x of L){if(!cur||(x.t&&cur.lt&&x.t-cur.lt>20*60e3)){cur={l:[]};S.push(cur)}cur.l.push(x);if(x.t)cur.lt=x.t}
  const ss=S.map(o=>{const l=o.l,s0=l[0].bk;let b=s0,pk=s0;for(const x of l){b=x.bk+x.n;if(b>pk)pk=b}return{n:l.length,net:b-s0,give:pk-b,up:pk>s0,afterLoss:l[l.length-1].n<0}});
  const loss=ss.filter(x=>x.net<0).length/ss.length,aft=ss.filter(x=>x.afterLoss).length/ss.length,gv=ss.filter(x=>x.up),give=gv.length?gv.reduce((a,x)=>a+x.give,0)/gv.length:0;
  const tips=[];
  if(ch>1.3||ch2>1.3)tips.push(`<b>Poursuite des pertes.</b> Après deux pertes d’affilée, vous misez ${fm(ch2,2)} fois votre mise moyenne, et après une perte ${fm(ch,2)} fois plus qu’après un gain. C’est le schéma de la « refaite » : il augmente la volatilité sans changer l’espérance.`);
  else tips.push('<b>Pas de poursuite des pertes.</b> Vos mises restent stables après une perte : comportement discipliné.');
  if(avg>.05)tips.push(`<b>Taille des mises.</b> En moyenne ${pc(avg)} du solde par partie : au-delà de 5 %, une mauvaise série vide vite la bankroll.`);
  else tips.push(`<b>Taille des mises.</b> En moyenne ${pc(avg)} du solde, raisonnable${mx>.2?`, mais votre plus grosse mise a atteint ${pc(mx)} du solde : un seul coup de ce type peut effacer une longue série de gains`:''}.`);
  if(gv.length&&give>0)tips.push(`<b>Arrêt.</b> Dans les sessions où vous avez été gagnant, vous avez rendu en moyenne ${fm(give,0)} depuis votre plus haut avant de vous arrêter. Un stop-win (par exemple : arrêter si le gain retombe de moitié) protège ces gains.`);
  if(aft>.6)tips.push(`<b>Fin de session.</b> ${pc(aft)} de vos sessions se terminent juste après une perte : vous jouez souvent jusqu’à épuisement ou jusqu’à ce qu’une perte vous arrête.`);
  $('#pBehav').innerHTML=`<div class="kpis">${kpi('Parties analysées',fm(L.length,0))}${kpi('Sessions détectées',fm(ss.length,0))}${kpi('Mise moyenne',pc(avg)+' du solde',avg>.05?'neg':'')}${kpi('Mise la plus forte',pc(mx)+' du solde',mx>.2?'neg':'')}
   ${kpi('Variabilité des mises',fm(cv,2),cv>1?'neg':'')}${kpi('Mise après 2 pertes ÷ moyenne',fm(ch2,2)+' ×',ch2>1.3?'neg':'pos')}${kpi('Sessions finies en perte',pc(loss),loss>.6?'neg':'')}${kpi('Gains rendus avant l’arrêt',fm(give,0))}</div>
   <ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul><p class="note">Une session = parties séparées de moins de 20 minutes.</p>`}
function initProfile(){$('#pForm').addEventListener('input',()=>{clearTimeout(pTimer);pTimer=setTimeout(profile,120)});$('#pForm').onsubmit=e=>e.preventDefault()}

/* ================= LABO ================= */
const L0={game:'r',sel:{r:new Set(['flat','martingale','paroli','dalembert','fibonacci']),b:new Set(['bjbase','bjhilo','bji18','bjkelly','bjmimic'])},run:0,res:null,view:0};
function labRenderList(){const g=L0.game;$$('#lGame button').forEach(b=>b.classList.toggle('on',b.dataset.g===g));$('#lPk').hidden=g!=='p';$('#lRB').hidden=g==='p';if(g==='p'){lpRender();return}$('#lRopts').hidden=g!=='r';$('#lBopts').hidden=g!=='b';
  const l=stratList(g);$('#lList').innerHTML=l.map(s=>`<label class="chk"><input type="checkbox" value="${s.id}" ${L0.sel[g].has(s.id)?'checked':''} ${s.err?'disabled':''}> ${esc(s.n)}</label>`).join('');
  $('#lCount').textContent=L0.sel[g].size+' sélectionnée(s)'}
function labParams(){const g=L0.game;const P={bank:+$('#lBank').value||1000,unit:+$('#lUnit').value||10,rounds:clamp(Math.round(+$('#lRounds').value||300),10,5000),sl:+$('#lSL').value||0,tp:+$('#lTP').value||0,limit:+$('#lLimit').value||1e9,
  partage:$('#lPartage').checked,chance:$('#lChance').value,spread:+$('#lSpread').value||8,R:{...BJ.rules}};P.bank0=P.bank;P.minBet=Math.min(1,P.unit);return P}
/* moteur Monte-Carlo partagé */
async function mcRun(def,sim,P,NS,K,seed,onProg,stale){const r={fin:new Float64Array(NS),wag:0,mdd:0,ruin:0,tp:0,rounds:0,pts:new Float32Array(NS*K),err:null};const path=new Float32Array(P.rounds);
  for(let s=0;s<NS;s++){if(stale())return null;
    try{const o=sim(def,{...P},mulberry32(seed*100003+s*7919),path);r.fin[s]=o.final;r.wag+=o.wag;r.mdd+=o.mdd;r.rounds+=o.rounds;if(o.ruined)r.ruin++;if(P.tp&&o.final>=P.bank+P.tp)r.tp++;
      for(let k=0;k<K;k++)r.pts[s*K+k]=path[Math.min(P.rounds-1,Math.round((k+1)/K*P.rounds)-1)]}catch(e){r.err=e.message;break}
    if(s%60===59){onProg((s+1)/NS);await sleep(0)}}
  return r}
function mcSum(r,NS,P){const f=[...r.fin].sort((a,b)=>a-b),mean=f.reduce((a,b)=>a+b,0)/NS-P.bank;
  return{mean,med:quant(f,.5)-P.bank,p5:quant(f,.05)-P.bank,p95:quant(f,.95)-P.bank,worst:f[0]-P.bank,best:f[NS-1]-P.bank,win:f.filter(x=>x>P.bank+1e-9).length/NS,ruin:r.ruin/NS,tp:r.tp/NS,mdd:r.mdd/NS,wag:r.wag/NS,edge:r.wag?mean*NS/r.wag:0,rounds:r.rounds/NS}}
function fanOf(r,NS,K,bank){const lo=[bank],hi=[bank],md=[bank],mn=[bank],col=new Float32Array(NS);
  for(let k=0;k<K;k++){let s2=0;for(let s=0;s<NS;s++){col[s]=r.pts[s*K+k];s2+=col[s]}col.sort();lo.push(quant(col,.1));hi.push(quant(col,.9));md.push(quant(col,.5));mn.push(s2/NS)}return{lo,hi,md,mn}}
function drawFan(svg,r,NS,K,P,c,xl){const f=fanOf(r,NS,K,P.bank);draw(svg,()=>lineChart(svg,{band:{lo:f.lo,hi:f.hi,c},lines:[{y:f.md,c,w:2.4},{y:f.mn,c:'#fff',w:1.4,dash:true}],ref:P.bank,xmax:P.rounds,xlab:xl}))}
async function labRun(){const g=L0.game,ids=[...L0.sel[g]].filter(id=>getDef(id));if(!ids.length){$('#lStatus').textContent='Cochez au moins une stratégie.';return}
  const P=labParams(),NS=clamp(Math.round(+$('#lSess').value||10000),10,50000),seed=Math.round(+$('#lSeed').value||1),K=Math.min(P.rounds,120),run=++L0.run;
  const res=[],sim=g==='r'?simSessionR:simSessionB,t0=performance.now();$('#lRun').disabled=true;
  for(let si=0;si<ids.length;si++){const id=ids[si],n=stratList(g).find(x=>x.id===id)?.n||id;
    const r=await mcRun(getDef(id),sim,P,NS,K,seed,f=>{$('#lProg').style.width=((si+f)/ids.length*100)+'%';$('#lStatus').textContent=`${n} : ${Math.round(f*NS)} / ${NS} sessions`},()=>run!==L0.run);
    if(!r){$('#lRun').disabled=false;return}r.id=id;r.n=n;res.push(r)}
  $('#lProg').style.width='100%';$('#lStatus').textContent=`${ids.length} stratégie(s) × ${fm(NS,0)} sessions, mêmes tirages pour toutes, en ${fm((performance.now()-t0)/1000,1)} s.`;$('#lRun').disabled=false;
  L0.res={res,P,NS,K,g};L0.view=0;labShow()}
function labShow(){const{res,P,NS,K,g}=L0.res;
  const rows=res.map((r,i)=>r.err?{r,i,err:r.err}:{r,i,ev:evTagFor(r.id),...mcSum(r,NS,P)});
  const ok=rows.filter(x=>!x.err),best=[...ok].sort((a,b)=>b.win-a.win)[0],lowR=[...ok].sort((a,b)=>a.ruin-b.ruin)[0],hiM=[...ok].sort((a,b)=>b.mean-a.mean)[0];
  const sel=Math.min(L0.view,res.length-1),cur=res[sel],xl=g==='r'?'tours':'mains',col=i=>PAL[i%PAL.length];
  $('#lRes').innerHTML=`<div class="panel"><h2>${best?`${esc(best.r.n)} gagne le plus souvent (${pc(best.win)} des sessions)`:'Résultats'}</h2>
   <p>${g==='r'?'<span class="evs">Aucune ne change l’espérance</span> Toutes ces stratégies rendent environ 2,70 % du total misé à la maison (colonne « Avantage réalisé ») : elles ne changent que la forme du risque. Un meilleur taux de sessions gagnantes se paie par des pertes plus lourdes quand elles arrivent.':'Au blackjack, seuls le jeu des mains et le comptage modifient l’avantage réalisé ; les progressions de mise ne le changent pas.'}
   ${hiM?` Meilleur résultat moyen : ${esc(hiM.r.n)} (${sg(hiM.mean,0)}).`:''}${lowR?` Ruine la plus rare : ${esc(lowR.r.n)} (${pc(lowR.ruin)}).`:''}</p>
   <div class="scroll"><table class="stack"><thead><tr><th>Stratégie</th><th>Espérance</th><th>Gain moyen</th><th>Médiane</th><th>Sessions gagnantes</th><th>Objectif atteint</th><th>Ruine</th><th>Pire session</th><th>Pire 5 %</th><th>Repli max moyen</th><th>Misé moyen</th><th>Avantage réalisé</th></tr></thead><tbody>
   ${rows.map(x=>x.err?`<tr><td><span style="color:${col(x.i)}">●</span> ${esc(x.r.n)}</td><td colspan="11" class="neg">Erreur : ${esc(x.err)}</td></tr>`:`<tr><td><span style="color:${col(x.i)}">●</span> ${esc(x.r.n)}</td><td><span class="${EVLAB[x.ev][1]}" style="font-size:12px;padding:2px 8px">${EVSHORT[x.ev]}</span></td><td class="${cls(x.mean)}">${sg(x.mean,0)}</td><td class="${cls(x.med)}">${sg(x.med,0)}</td><td>${pc(x.win)}</td><td>${P.tp?pc(x.tp):'—'}</td><td class="${x.ruin>.05?'neg':''}">${pc(x.ruin)}</td><td class="neg">${sg(x.worst,0)}</td><td>${sg(x.p5,0)}</td><td>${fm(x.mdd,0)}</td><td>${fm(x.wag,0)}</td><td class="${cls(x.edge)}">${sg(x.edge*100,2)} %</td></tr>`).join('')}</tbody></table></div>
   <p class="note">Avantage réalisé = gain total ÷ total misé. Les petits écarts autour de −2,70 % sont dus au hasard de l’échantillon ; plus de sessions les réduisent.</p></div>
   <div class="grid2" style="margin-top:18px"><div class="panel"><h3>Sessions gagnantes</h3><div class="bars">${ok.map(x=>bar(esc(x.r.n),x.win,pc(x.win),col(x.i))).join('')}</div>
     <h3 style="margin-top:14px">Probabilité de ruine</h3><div class="bars">${ok.map(x=>bar(esc(x.r.n),x.ruin,pc(x.ruin),col(x.i))).join('')}</div>
     <h3 style="margin-top:14px">Gain moyen par session</h3><div class="bars">${ok.map(x=>bar(esc(x.r.n),Math.abs(x.mean)/Math.max(1,...ok.map(y=>Math.abs(y.mean))),sg(x.mean,0),x.mean<0?'#ff7b72':'#7ee0a1')).join('')}</div></div>
    <div class="panel"><h3>Bankroll médiane au fil des ${xl}</h3><svg id="lMed" class="chart"></svg><p class="note">Ligne pointillée : bankroll de départ.</p></div></div>
   <div class="panel" style="margin-top:18px"><div class="row between"><h3 style="margin:0">Détail d’une stratégie</h3><select id="lView" style="width:auto">${res.map((r,i)=>`<option value="${i}"${i===sel?' selected':''}>${esc(r.n)}</option>`).join('')}</select></div>
    <div class="grid2" style="margin-top:10px"><div><p class="mut">Éventail des bankrolls : 10e à 90e centile, médiane et moyenne (pointillés)</p><svg id="lFan" class="chart"></svg></div><div><p class="mut">Distribution des bankrolls finales</p><svg id="lHist" class="chart"></svg></div></div></div>`;
  $('#lView').onchange=e=>{L0.view=+e.target.value;labShow()};
  draw($('#lMed'),()=>lineChart($('#lMed'),{lines:res.filter(r=>!r.err).map(r=>({y:fanOf(r,NS,K,P.bank).md,c:col(res.indexOf(r)),w:2.2})),ref:P.bank,xmax:P.rounds,xlab:xl}));
  if(!cur.err){drawFan($('#lFan'),cur,NS,K,P,col(sel),xl);draw($('#lHist'),()=>histChart($('#lHist'),[...cur.fin],{ref:P.bank,refl:'départ',ylab:'sessions'}))}}
/* projection Monte-Carlo de la page Rentabilité */
const MC={run:0,touched:false};
function mcDefaults(){const g=$('#mcGame').value;$('#mcBetL').hidden=g!=='r';const l=G.log.filter(x=>x.g===g);
  if(!MC.touched){$('#mcBank').value=Math.max(1,Math.round(G.bank));if(l.length)$('#mcStake').value=Math.max(1,Math.round(l.reduce((a,x)=>a+x.w,0)/l.length))}
  $('#mcHint').textContent=l.length?`D’après votre historique : ${l.length} parties de ${g==='r'?'roulette':'blackjack'}, mise moyenne ${fm(l.reduce((a,x)=>a+x.w,0)/l.length)}, solde actuel ${fm(G.bank)}.`:`Pas encore d’historique de ${g==='r'?'roulette':'blackjack'} : valeurs par défaut. Jouez quelques parties pour partir de vos vraies mises.`}
async function mcGo(){const g=$('#mcGame').value,i=+$('#mcBet').value,stake=+$('#mcStake').value||1,run=++MC.run;
  const P={bank:+$('#mcBank').value||1000,unit:stake,rounds:clamp(Math.round(+$('#mcRounds').value||200),10,5000),sl:+$('#mcSL').value||0,tp:+$('#mcTP').value||0,limit:1e12,partage:$('#cPartage').checked,R:{...BJ.rules}};
  P.bank0=P.bank;P.minBet=Math.min(1,stake);const NS=clamp(Math.round(+$('#mcSess').value||10000),1000,50000),K=Math.min(P.rounds,120);
  const def=g==='r'?{make:p=>({bets:()=>cBetsFor(i,p.unit),after(){}})}:BSTRAT.bjbase;$('#mcRun').disabled=true;const t0=performance.now();
  const r=await mcRun(def,g==='r'?simSessionR:simSessionB,P,NS,K,Date.now()%1e6,f=>{$('#mcProg').style.width=f*100+'%'},()=>run!==MC.run);$('#mcRun').disabled=false;if(!r)return;
  $('#mcProg').style.width='100%';const x=mcSum(r,NS,P),edge=g==='r'?-betStats(cBetsFor(i,1),P.partage).mean:bjHouseEdge(P.R)/100;
  $('#mcOut').innerHTML=`<div class="kpis">${kpi('Sessions gagnantes',pc(x.win),x.win<.5?'neg':'pos')}${kpi('Ruine',pc(x.ruin),x.ruin>.05?'neg':'')}${P.tp?kpi('Objectif atteint',pc(x.tp)):''}${kpi('Gain moyen',sg(x.mean,0),cls(x.mean))}${kpi('Médiane',sg(x.med,0),cls(x.med))}
   ${kpi('5 % des sessions pires que',sg(x.p5,0),'neg')}${kpi('5 % meilleures que',sg(x.p95,0),'pos')}${kpi('Pire session',sg(x.worst,0),'neg')}${kpi('Misé moyen',fm(x.wag,0))}${kpi('Avantage réalisé',sg(x.edge*100,2)+' %',cls(x.edge))}</div>
   <p class="note">${fm(NS,0)} sessions simulées en ${fm((performance.now()-t0)/1000,1)} s. Théorie : perte attendue = misé × ${pc(edge,2)} = ${sg(-x.wag*edge,0)} par session, contre ${sg(x.mean,0)} simulés.</p>`;
  $('#mcCharts').hidden=false;drawFan($('#mcFan'),r,NS,K,P,'#e8c55e',g==='r'?'tours':'mains');draw($('#mcHist'),()=>histChart($('#mcHist'),[...r.fin],{ref:P.bank,refl:'départ',ylab:'sessions'}))}
function initLab(){$('#lGame').onclick=e=>{const b=e.target.closest('button');if(!b)return;L0.game=b.dataset.g;labRenderList()};
  $('#lList').onchange=e=>{const c=e.target;if(c.type!=='checkbox')return;c.checked?L0.sel[L0.game].add(c.value):L0.sel[L0.game].delete(c.value);$('#lCount').textContent=L0.sel[L0.game].size+' sélectionnée(s)'};
  $('#lRun').onclick=labRun;$('#lStop').onclick=()=>{L0.run++;$('#lRun').disabled=false;$('#lStatus').textContent='Simulation arrêtée.'};labRenderList()}

/* ================= MES STRATÉGIES ================= */
const TPL={r:`// etat : bankroll, bankrollInitiale, unite, historique (numéros sortis),
//        dernierGain, tour, memo (objet conservé entre les tours)
// Renvoyez une liste de mises : [{ cible: 'rouge', mise: 10 }], [] pour passer, null pour arrêter.
// Cibles : rouge, noir, pair, impair, manque, passe, d1 d2 d3, c1 c2 c3,
//   un numéro '17', un cheval '17-20', une transversale '16-17-18',
//   un carré '17-18-20-21', un sixain '13-14-15-16-17-18',
//   ou une annonce : voisins, tiers, orphelins, zero (mise par jeton).
const m = etat.memo;
if (m.niveau === undefined) m.niveau = 1;
if (etat.bankroll < etat.bankrollInitiale * 0.7) return null;
if (etat.dernierGain < 0) m.niveau = Math.min(m.niveau * 2, 16);
else if (etat.dernierGain > 0) m.niveau = 1;
const dernier = etat.historique[etat.historique.length - 1];
const cible = dernier > 0 && dernier <= 18 ? 'passe' : 'manque';
return [{ cible, mise: etat.unite * m.niveau }];`,
b:`// etat : bankroll, bankrollInitiale, unite, dernierGain, tour, memo,
//        tc (true count Hi-Lo), rc (running count)
// Renvoyez la mise de la prochaine main (0 = ne pas jouer).
// Le jeu des mains et l'assurance suivent les menus ci-dessus.
if (etat.tc >= 4) return etat.unite * 8;
if (etat.tc >= 2) return etat.unite * 3;
return etat.unite;`};
const RC=[['loss','le dernier coup est perdu'],['win','le dernier coup est gagné'],['push','le dernier coup est nul','b'],['lstreak','pertes de suite ≥',0,1],['wstreak','gains de suite ≥',0,1],
 ['lossGe','perte de session ≥ (unités)',0,1],['profitGe','gain de session ≥ (unités)',0,1],['bankLt','bankroll < (% du départ)',0,1],['bankGt','bankroll > (% du départ)',0,1],
 ['lvlGe','niveau de mise ≥',0,1],['roundGe','numéro du coup ≥',0,1],['lastRed','le dernier numéro est rouge','r'],['lastBlack','le dernier numéro est noir','r'],['lastZero','le zéro vient de sortir','r'],
 ['sameColor','même couleur sur les k derniers tours','r',1],['tcGe','true count ≥','b',1],['tcLt','true count <','b',1],['always','toujours']];
const RA=[['mul','multiplier le niveau par',0,1],['add','ajouter au niveau',0,1],['sub','retirer du niveau',0,1],['set','fixer le niveau à',0,1],['reset','revenir au niveau 1'],['skip','ne pas miser ce coup'],['stop','arrêter la session'],['target','miser ce coup sur','r',0,1]];
const RTG=[['rouge','Rouge'],['noir','Noir'],['pair','Pair'],['impair','Impair'],['manque','Manque'],['passe','Passe'],['d1','1re douzaine'],['d2','2e douzaine'],['d3','3e douzaine'],['follow','la dernière couleur'],['opposite','l’autre couleur'],['voisins','Voisins'],['tiers','Tiers'],['orphelins','Orphelins'],['zero','Jeu zéro']];
const PRESETS={r:[['Progression + stop-loss et stop-win',[{c:'lossGe',k:30,a:'stop'},{c:'profitGe',k:20,a:'stop'},{c:'loss',a:'add',v:1},{c:'win',a:'reset'}],false],
  ['Martingale',[{c:'loss',a:'mul',v:2},{c:'win',a:'reset'}],false],['D’Alembert',[{c:'loss',a:'add',v:1},{c:'win',a:'sub',v:1}],false],
  ['Paroli (3 gains)',[{c:'wstreak',k:3,a:'reset'},{c:'win',a:'mul',v:2},{c:'loss',a:'reset'}],true],['Contre une série de 3 couleurs',[{c:'sameColor',k:3,a:'target',t:'opposite'},{c:'always',a:'skip'}],true]],
 b:[['Écart de mise selon le true count',[{c:'tcGe',k:4,a:'set',v:8},{c:'tcGe',k:2,a:'set',v:3},{c:'always',a:'set',v:1}],true],['Martingale',[{c:'loss',a:'mul',v:2},{c:'win',a:'reset'}],false],
  ['Arrêt à ±30 unités',[{c:'lossGe',k:30,a:'stop'},{c:'profitGe',k:30,a:'stop'}],false]]};
let C0={edit:null,rules:PRESETS.r[0][1].map(r=>({...r}))};
function rulesRender(){const g=$('#fGame').value,opt=(l,v)=>l.filter(x=>!x[2]||x[2]===g).map(x=>`<option value="${x[0]}"${x[0]===v?' selected':''}>${x[1]}</option>`).join('');
  $('#fRules').innerHTML=C0.rules.map((r,i)=>{const c=RC.find(x=>x[0]===r.c)||RC[0],a=RA.find(x=>x[0]===r.a)||RA[0],vis=b=>b?'':'hidden';
    return`<div class="rule" data-i="${i}"><div class="rl"><b>SI</b><select data-f="c" aria-label="Condition">${opt(RC,r.c)}</select><input data-f="k" type="number" value="${r.k??1}" ${vis(c[3])} aria-label="Valeur de la condition"></div><div class="rl"><b>ALORS</b><select data-f="a" aria-label="Action">${opt(RA,r.a)}</select><input data-f="v" type="number" step="0.5" value="${r.v??1}" ${vis(a[3])} aria-label="Valeur de l’action"><select data-f="t" ${vis(a[4])} aria-label="Cible">${RTG.map(x=>`<option value="${x[0]}"${x[0]===r.t?' selected':''}>${x[1]}</option>`).join('')}</select></div><button type="button" class="sm rx" data-del="${i}">Retirer la règle</button></div>`}).join('')||'<p class="note">Aucune règle : la mise reste à 1 unité.</p>';
  $('#fPreset').innerHTML='<option value="">Charger un exemple…</option>'+PRESETS[g].map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')}
function cMode(){return $('#fMode').value}
function cRead(){const g=$('#fGame').value,t=$('#fTarget').value,mode=cMode();
  return{id:C0.edit||Date.now().toString(36),name:$('#fName').value.trim()||'Sans nom',game:g,mode,target:t==='nums'?'n:'+$('#fNums').value:t,wait:+$('#fWait').value||0,
   play:$('#fPlay').value,count:$('#fCount').value,ins:$('#fIns').value,spread:+$('#fSpread').value||8,
   loss:[$('#fLoss').value,+$('#fLossV').value],win:[$('#fWin').value,+$('#fWinV').value],resetWins:+$('#fResetW').value||0,cap:mode==='rules'?+$('#fRCap').value||0:+$('#fCap').value||0,capMode:$('#fCapMode').value,
   rules:C0.rules.map(r=>({...r})),firstOnly:$('#fFirst').checked,useCode:mode==='code',code:$('#fCode').value}}
function cFill(c){C0.edit=c.id;$('#fName').value=c.name;$('#fGame').value=c.game;$('#fMode').value=c.mode||(c.useCode?'code':'prog');const isN=String(c.target).startsWith('n:');$('#fTarget').value=isN?'nums':c.target||'rouge';if(isN)$('#fNums').value=c.target.slice(2);
  $('#fWait').value=c.wait||0;$('#fPlay').value=c.play||'basic';$('#fCount').value=c.count||'none';$('#fIns').value=c.ins||'never';$('#fSpread').value=c.spread||8;
  $('#fLoss').value=c.loss[0];$('#fLossV').value=c.loss[1];$('#fWin').value=c.win[0];$('#fWinV').value=c.win[1];$('#fResetW').value=c.resetWins||0;$('#fCap').value=c.cap||0;$('#fRCap').value=c.cap||0;$('#fCapMode').value=c.capMode||'stay';
  C0.rules=(c.rules||[]).map(r=>({...r}));$('#fFirst').checked=!!c.firstOnly;$('#fCode').value=c.code||'';cToggle()}
function cToggle(){const g=$('#fGame').value,m=cMode();$('#fR').hidden=g!=='r';$('#fB').hidden=g!=='b';$('#fNumsL').hidden=$('#fTarget').value!=='nums';
  $('#fProg').hidden=m!=='prog';$('#fWaitL').hidden=m!=='prog';$('#fRulesBox').hidden=m!=='rules';$('#fCodeBox').hidden=m!=='code';
  if(m==='rules')rulesRender();
  $('#fCodeHelp').textContent=g==='r'?'Le code reçoit « etat » et renvoie la liste des mises du tour. Il remplace la cible ci-dessus.':'Le code reçoit « etat » et renvoie la mise. Le jeu des mains et l’assurance suivent les menus.'}
function cValidate(c){const def=compileCustom(c);const P={unit:10,bank:1000,bank0:1000,tp:500,chance:'rouge',spread:8,rounds:30,limit:1e9,minBet:1,R:{...BJ.rules}};
  (c.game==='r'?simSessionR:simSessionB)(def,P,mulberry32(1),null);return def}
function cPreview(c){let def;try{def=cValidate(c)}catch(e){$('#cPrev').innerHTML=`<p class="neg">Erreur : ${esc(e.message)}</p>`;return false}
  let rows='';
  if(c.game==='r'){const s=def.make({unit:10,chance:'rouge',bank:1000,bank0:1000,tp:500});let bank=1000;const hist=[];
    for(let i=0;i<SEQ.length;i++){const n=SEQ[i],bets=s.bets({bank,hist});if(bets===null){rows+=`<tr><td>${i+1}</td><td colspan="4">Règle d’arrêt : fin de la session</td></tr>`;break}
      const tot=bets.reduce((a,b)=>a+b.amt,0),net=resolveR(bets,n,false);bank+=net;hist.push(n);s.after({net,num:n,bets});
      rows+=`<tr><td>${i+1}</td><td>${nbHTML(n)}</td><td>${!bets.length?'aucune':bets.length>3?bets.length+' mises ('+fm(tot)+')':esc(bets.map(b=>fm(b.amt)+' '+betDef(b.k).label).join(' + '))}</td><td class="${cls(net)}">${sg(net)}</td><td>${fm(bank)}</td></tr>`}
    $('#cPrev').innerHTML=`<table class="stack"><thead><tr><th>Tour</th><th>Numéro</th><th>Mises</th><th>Résultat</th><th>Solde</th></tr></thead><tbody>${rows}</tbody></table>`}
  else{const rng=mulberry32(77),R={...BJ.rules},S=newShoe(R.decks,R.pen,rng),s=def.make({unit:10,spread:8,bank:1000,bank0:1000,R});let bank=1000;
    for(let i=0;i<12;i++){const cx=shoeCtx(S,bank),b=s.bet(cx);if(b===null){rows+=`<tr><td>${i+1}</td><td colspan="4">Règle d’arrêt : fin de la session</td></tr>`;break}
      if(!(b>0)){bjRound(S,R,1,{play:'basic'},rng);rows+=`<tr><td>${i+1}</td><td>${sg(cx.tc,1)}</td><td>0</td><td>—</td><td>${fm(bank)}</td></tr>`;continue}
      const r=bjRound(S,R,b,s,rng);bank+=r.net;s.after(r);rows+=`<tr><td>${i+1}</td><td>${sg(cx.tc,1)}</td><td>${fm(b)}</td><td class="${cls(r.net)}">${sg(r.net)}</td><td>${fm(bank)}</td></tr>`}
    $('#cPrev').innerHTML=`<table class="stack"><thead><tr><th>Main</th><th>True count</th><th>Mise</th><th>Résultat</th><th>Solde</th></tr></thead><tbody>${rows}</tbody></table>`}
  return true}
function cList(){const l=customs();$('#cList').innerHTML=l.length?l.map(c=>`<div class="citem"><b>${esc(c.name)}</b><span class="tag">${c.game==='r'?'Roulette':'Blackjack'} · ${{rules:'règles',prog:'progression',code:'code'}[c.mode||(c.useCode?'code':'prog')]}</span>
  <button class="sm" data-a="edit" data-id="${esc(c.id)}">Modifier</button><button class="sm" data-a="dup" data-id="${esc(c.id)}">Dupliquer</button>${c.game==='r'?`<button class="sm" data-a="an" data-id="${esc(c.id)}">Analyser</button>`:''}<button class="sm" data-a="lab" data-id="${esc(c.id)}">Labo</button><button class="sm" data-a="del" data-id="${esc(c.id)}">Supprimer</button></div>`).join(''):'<p class="note">Aucune stratégie enregistrée. Remplissez le formulaire puis « Enregistrer ».</p>'}
function cSave(){const c=cRead();if(!cPreview(c)){$('#fMsg').textContent='Corrigez l’erreur avant d’enregistrer.';return null}
  const l=customs(),i=l.findIndex(x=>x.id===c.id);if(i>=0)l[i]=c;else l.push(c);store.set('custom',l);C0.edit=c.id;cList();refreshSelects();$('#fMsg').textContent=`« ${c.name} » enregistrée dans ce navigateur.`;return c}
function refreshSelects(){fillStratSelect($('#aStrat'),'r',true);fillStratSelect($('#bStrat'),'b');labRenderList();anFill()}
function initCustom(){cToggle();['#fGame','#fTarget','#fMode'].forEach(s=>$(s).addEventListener('change',()=>{if(s==='#fGame'){const g=$('#fGame').value;C0.rules=PRESETS[g][0][1].map(r=>({...r}));$('#fFirst').checked=PRESETS[g][0][2]}cToggle()}));
  $('#cForm').onsubmit=e=>{e.preventDefault();cSave()};
  $('#fTpl').onclick=()=>{$('#fCode').value=TPL[$('#fGame').value];cPreview(cRead())};
  $('#fAddRule').onclick=()=>{C0.rules.push({c:'loss',k:1,a:'mul',v:2,t:'rouge'});rulesRender();cPreview(cRead())};
  $('#fPreset').onchange=e=>{const p=PRESETS[$('#fGame').value][+e.target.value];if(!p)return;C0.rules=p[1].map(r=>({...r}));$('#fFirst').checked=p[2];if(!$('#fName').value.trim()||$('#fName').value==='Ma progression')$('#fName').value=p[0];rulesRender();cPreview(cRead())};
  $('#fRules').addEventListener('change',e=>{const row=e.target.closest('.rule');if(!row)return;const r=C0.rules[+row.dataset.i],f=e.target.dataset.f;if(!f)return;
    r[f]=f==='k'||f==='v'?+e.target.value:e.target.value;if(f==='c'||f==='a')rulesRender()});
  $('#fRules').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;C0.rules.splice(+b.dataset.del,1);rulesRender();cPreview(cRead())});
  $('#fNew').onclick=()=>{C0.edit=null;$('#fName').value='Nouvelle stratégie';$('#fMode').value='rules';const g=$('#fGame').value;C0.rules=PRESETS[g][0][1].map(r=>({...r}));$('#fFirst').checked=PRESETS[g][0][2];$('#fCode').value='';cToggle();$('#fMsg').textContent='';cPreview(cRead())};
  $('#fTest').onclick=()=>{const c=cSave();if(!c)return;L0.game=c.game;L0.sel[c.game]=new Set(c.game==='r'?['flat','martingale','u:'+c.id]:['bjbase','bjhilo','u:'+c.id]);labRenderList();location.hash='#labo'};
  $('#cForm').addEventListener('change',e=>{if(e.target.id!=='fName')cPreview(cRead())});
  $('#cList').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=customs(),c=l.find(x=>x.id===b.dataset.id);if(!c)return;
    if(b.dataset.a==='edit'){cFill(c);cPreview(c);$('#fMsg').textContent='Modification de « '+c.name+' ».'}
    if(b.dataset.a==='dup'){const d={...c,id:Date.now().toString(36),name:c.name+' (copie)'};l.push(d);store.set('custom',l);cList();refreshSelects()}
    if(b.dataset.a==='del'){store.set('custom',l.filter(x=>x.id!==c.id));if(C0.edit===c.id)C0.edit=null;cList();refreshSelects();$('#fMsg').textContent='« '+c.name+' » supprimée.'}
    if(b.dataset.a==='an'){anFill();$('#anStrat').value='u:'+c.id;anHistory();$('#anOut').innerHTML='';$('#vAn').scrollIntoView({behavior:RM?'auto':'smooth'})}
    if(b.dataset.a==='lab'){L0.game=c.game;L0.sel[c.game]=new Set(c.game==='r'?['flat','martingale','u:'+c.id]:['bjbase','bjhilo','u:'+c.id]);labRenderList();location.hash='#labo'}};
  $('#fFirst').checked=PRESETS.r[0][2];cList();cPreview(cRead())}

/* ================= ROUTEUR ================= */
const VIEWS=['apprendre','maths','roulette','blackjack','poker','portefeuille','strategies','rentabilite','profil','equations','labo','mes-strategies','fibonacci'];let katexDone=false;
function route(){const h=location.hash.slice(1),isEq=/^eq\d+$/.test(h),v=VIEWS.includes(h)?h:isEq?'equations':G.log.length?'roulette':'apprendre';
  $$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));
  if(v==='apprendre')lnRender();if(v==='portefeuille')wRender();if(v==='mes-strategies')anShow();if(v==='fibonacci')fxShow();if(v==='roulette')rStats();if(v==='blackjack')bjRender();if(v==='poker')pkShow();if(v==='maths')mShow();if(v==='rentabilite')showCalc();if(v==='profil')profile();if(v==='strategies')renderTuto();
  if(v==='equations'&&!katexDone&&window.renderMathInElement){katexDone=true;try{renderMathInElement($('#v-equations'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})}catch(e){}}
  if(isEq){const el=document.getElementById(h);if(el)el.scrollIntoView()}else window.scrollTo(0,0)}
function start(data){if(data&&Number.isFinite(data.bank))G.bank=data.bank;setBank(G.bank);
  seedPerso();initWallet();initSeance();initBots();initT3();initLearn();initRoulette();initBJ();initTutos();initCalc();initProfile();initLab();initPoker();initPkLab();initMaths();initCustom();initPerso();initFib();initSauvegarde();
  addEventListener('hashchange',route);route()}
window.claude?.hot?.snapshot?.(()=>({bank:G.bank}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
