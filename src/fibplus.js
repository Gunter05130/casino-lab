/* ================= FIBONACCI+ : séries de pertes, calculs exacts, comparateur, backtest ================= */
const FXF=[1,1];while(FXF.length<40)FXF.push(FXF.at(-1)+FXF.at(-2));
const FX={run:0,done:false};
/* P(atteindre le cran k au cours d'une séquence) : système linéaire exact (élimination de Gauss) */
function fxReach(k,p=18/37){const q=1-p,n=k,M=[];
  for(let i=0;i<n;i++){const r=new Float64Array(n+1);r[i]=1;if(i+1>=k)r[n]+=q;else r[i+1]-=q;const j=Math.max(0,i-2);if(j>0)r[j]-=p;M.push(r)}
  for(let c=0;c<n;c++){let piv=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[piv][c]))piv=r;[M[c],M[piv]]=[M[piv],M[c]];
    for(let r=0;r<n;r++)if(r!==c){const f=M[r][c]/M[c][c];if(f)for(let x=c;x<=n;x++)M[r][x]-=f*M[c][x]}}
  return M[0][n]/M[0][0]}
/* P(au moins une série d'au moins r pertes consécutives en n lancers), q = probabilité de perdre un coup */
function fxRun(n,r,q=19/37){let v=new Float64Array(r+1);v[0]=1;
  for(let t=0;t<n;t++){const w=new Float64Array(r+1);w[r]=v[r];let s=0;for(let i=0;i<r;i++)s+=v[i];w[0]=s*(1-q);for(let i=0;i<r;i++)w[i+1]+=v[i]*q;v=w}
  return v[r]}
const fxPct=(x,d=1)=>x<5e-5&&x>0?'< 0,01 %':fm(x*100,x<.01?2:d)+' %';
function fxCran(){const u=+$('#fxU').value||10,B=+$('#fxB').value||1000;let h='<thead><tr><th>Cran</th><th>Mise</th><th>Dette en arrivant</th><th>En euros</th><th>Part du capital</th><th>Atteint dans une séquence</th><th>Une séquence sur …</th></tr></thead><tbody>';
  for(let k=1;k<=14;k++){const d=FXF[k+1]-1,pk=fxReach(k),e=d*u,over=e>=B;
    h+=`<tr${over?' class="neg"':''}><td>${k}</td><td>${fm(FXF[k],0)} u</td><td>${fm(d,0)} u</td><td>${fm(e,0)} €</td><td>${fm(e/B*100,0)} %</td><td>${fxPct(pk,2)}</td><td>${fm(1/pk,0)}</td></tr>`}
  $('#fxCran').innerHTML=h+'</tbody>'}
function fxRuns(){const n=clamp(Math.round(+$('#fxN').value||2200),1,100000);let h='<thead><tr><th>Série d’au moins</th><th>Probabilité sur '+fm(n,0)+' lancers</th><th>Dette Fibonacci après la série</th></tr></thead><tbody>';
  for(const r of [4,5,6,7,8,9,10,11,12,13,14,15,18,20]){const P=fxRun(n,r);h+=`<tr><td>${r} pertes</td><td>${fxPct(P)}</td><td>${fm(FXF[r+1]-1,0)} u</td></tr>`}
  $('#fxRuns').innerHTML=h+'</tbody>'}
function fxList(){return[['fibonacci','Fibonacci classique','#e8c55e'],['u:fibp4','Pause dès 4 pertes','#b48ae8'],['u:fibcc6','Coupe-circuit cran 6','#5ec8e8'],
  ['u:fibbouc','Bouclier','#7ee0a1'],['u:fibobj','Objectif (+5 u / −20 u)','#ff8a65'],['flat','Mise fixe','#bbbbbb']].filter(x=>getDef(x[0]))}
function fxScatter(svg,pts){const W=svg.clientWidth||600,H=300;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);const L=52,R=16,T=14,B=40;
  const xmax=Math.max(.05,...pts.map(p=>p.x))*1.12,X=v=>L+v/xmax*(W-L-R),Y=v=>T+(1-v)*(H-T-B);let s='';
  for(const t of [0,.25,.5,.75,1])s+=`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="rgba(255,255,255,.1)"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${t*100} %</text>`;
  for(const t of niceTicks(0,xmax,4))if(t<=xmax)s+=`<text x="${X(t)}" y="${H-22}" text-anchor="middle">${fm(t*100,0)} %</text>`;
  s+=`<text x="${(L+W-R)/2}" y="${H-5}" text-anchor="middle" opacity=".8">Risque : probabilité de perdre au moins 30 % du capital →</text><text x="${L+4}" y="${T+10}" opacity=".8">↑ séances gagnantes</text>`;
  const placed=[];for(const p of [...pts].sort((a,b)=>b.y-a.y)){const px=X(p.x),py=Y(p.y),right=px>W*.6;let ly=py+4;
    while(placed.some(q=>Math.abs(q.y-ly)<15&&Math.abs(q.x-px)<180))ly+=16;placed.push({x:px,y:ly});
    s+=`<circle cx="${px}" cy="${py}" r="7" fill="${p.c}"/><text x="${px+(right?-11:11)}" y="${ly}" text-anchor="${right?'end':'start'}" style="fill:${p.c}">${esc(p.n)}</text>`}
  svg.innerHTML=s}
async function fxCompare(){const B=Math.max(10,+$('#fxCB').value||1000),u=Math.max(1,+$('#fxCU').value||10),N=clamp(Math.round(+$('#fxCN').value||200),10,5000),
  M=clamp(Math.round(+$('#fxCM').value||10000),500,50000),Lm=Math.max(1,+$('#fxCL').value||1e9),seed=Math.round(+$('#fxCS').value||1),part=$('#fxCP').checked;
  const list=fxList(),run=++FX.run,res=[];$('#fxCRun').disabled=true;const t0=performance.now();
  for(let k=0;k<list.length;k++){const [id,name,c]=list[k],def=getDef(id),fin=new Float64Array(M);let W=0,ru=0,dd=0;
    for(let s=0;s<M;s++){const P={bank:B,bank0:B,unit:u,rounds:N,sl:0,tp:0,limit:Lm,minBet:1,chance:'rouge',partage:part,spread:8};
      const r=simSessionR(def,P,mulberry32(seed*100003+s*7919),null);fin[s]=r.final-B;W+=r.wag;if(r.ruined)ru++;dd+=r.mdd;
      if((s&255)===255){$('#fxCProg').style.width=((k+s/M)/list.length*100)+'%';await sleep(0);if(run!==FX.run){$('#fxCRun').disabled=false;return}}}
    const sorted=Float64Array.from(fin).sort();let G=0,pos=0,l30=0,l50=0;for(const v of fin){G+=v;if(v>0)pos++;if(v<=-.3*B)l30++;if(v<=-.5*B)l50++}
    res.push({name,c,E:G/M,pos:pos/M,l30:l30/M,l50:l50/M,ru:ru/M,q5:sorted[Math.floor(.05*M)],worst:sorted[0],W:W/M,dd:dd/M,edge:W?G/W:0})}
  $('#fxCRun').disabled=false;$('#fxCProg').style.width='100%';
  $('#fxCStat').textContent=`${fm(M*list.length,0)} séances en ${fm((performance.now()-t0)/1000,1)} s, mêmes tirages pour toutes les stratégies.`;
  let h='<div class="scroll"><table class="stack"><thead><tr><th>Stratégie</th><th>Séances gagnantes</th><th>Perd ≥ 30 %</th><th>Perd ≥ 50 %</th><th>Ruine</th><th>5 % pires ≤</th><th>Pire séance</th><th>Misé moyen</th><th>Résultat moyen</th><th>Avantage réalisé</th></tr></thead><tbody>';
  for(const r of res)h+=`<tr><td data-l="Stratégie"><span style="color:${r.c}">●</span> ${esc(r.name)}</td><td data-l="Gagnantes">${fxPct(r.pos)}</td><td data-l="Perd ≥ 30 %">${fxPct(r.l30)}</td><td data-l="Perd ≥ 50 %">${fxPct(r.l50)}</td><td data-l="Ruine">${fxPct(r.ru)}</td><td data-l="5 % pires ≤">${fm(r.q5,0)} €</td><td data-l="Pire séance">${fm(r.worst,0)} €</td><td data-l="Misé moyen">${fm(r.W,0)} €</td><td data-l="Résultat moyen" class="${r.E<0?'neg':'pos'}">${fm(r.E,2)} €</td><td data-l="Avantage réalisé">${fm(r.edge*100,2)} %</td></tr>`;
  h+=`</tbody></table></div><p class="note">Avantage théorique : ${part?'−1,35 %':'−2,70 %'} de chaque euro misé, pour toutes. Les écarts de la dernière colonne sont du bruit de simulation : ils se resserrent quand on augmente le nombre de séances.</p><svg id="fxSc" class="chart" style="height:300px;margin-top:10px"></svg>`;
  $('#fxCOut').innerHTML=h;fxScatter($('#fxSc'),res.map(r=>({x:r.l30,y:r.pos,c:r.c,n:r.name.replace(/ \(.*\)/,'')})))}
function fxBacktest(){const H=R0.hist.slice();if(H.length<30){$('#fxBOut').innerHTML='<p class="note">Il faut au moins 30 lancers enregistrés. Lancez la bille dans l’onglet <a href="#roulette">Roulette</a> (avec ou sans mise), puis revenez ici.</p>';return}
  const B=Math.max(10,+$('#fxBB').value||1000),u=Math.max(1,+$('#fxBU').value||10),N=Math.max(10,Math.round(+$('#fxBN').value||200)),part=$('#fxBP').checked,prop=$('#fxBPr').checked;
  const res=[],lines=[];
  for(const [id,name,c] of fxList()){const def=getDef(id);let bank=B,pos=0,ses=0,won=0,W=0,peak=B,mdd=0;const curve=[B];
    while(pos<H.length&&bank>=1){const rounds=Math.min(N,H.length-pos);let k=pos;const rng=()=>(H[k++]+.5)/37;
      const P={bank,bank0:bank,unit:prop?Math.max(1,Math.floor(u*bank/B)):u,rounds,sl:0,tp:0,limit:1e9,minBet:1,chance:'rouge',partage:part,spread:8},path=new Array(rounds);
      const r=simSessionR(def,P,rng,path);for(let i=0;i<r.rounds;i++){curve.push(path[i]);if(path[i]>peak)peak=path[i];if(peak-path[i]>mdd)mdd=peak-path[i]}
      W+=r.wag;ses++;if(r.final>bank+1e-9)won++;bank=r.final;pos+=Math.max(1,r.rounds);if(r.rounds===0)curve.push(bank)}
    res.push({name,c,bank,ses,won,W,mdd,used:pos});lines.push({y:curve,c})}
  let h=`<div class="scroll"><table class="stack"><thead><tr><th>Stratégie</th><th>Capital final</th><th>Résultat</th><th>Séances</th><th>Séances gagnantes</th><th>Misé</th><th>Plus forte baisse</th><th>Lancers utilisés</th></tr></thead><tbody>`;
  for(const r of res)h+=`<tr><td data-l="Stratégie"><span style="color:${r.c}">●</span> ${esc(r.name)}</td><td data-l="Capital final">${fm(r.bank,0)} €</td><td data-l="Résultat" class="${r.bank<B?'neg':'pos'}">${r.bank>=B?'+':''}${fm(r.bank-B,0)} €</td><td data-l="Séances">${r.ses}</td><td data-l="Gagnantes">${r.ses?fxPct(r.won/r.ses,0):'—'}</td><td data-l="Misé">${fm(r.W,0)} €</td><td data-l="Plus forte baisse">${fm(r.mdd,0)} €</td><td data-l="Lancers">${fm(Math.min(r.used,H.length),0)} / ${fm(H.length,0)}</td></tr>`;
  h+=`</tbody></table></div><svg id="fxBC" class="chart" style="margin-top:10px"></svg><p class="note">Un seul historique ne prouve rien : c’est un seul tirage parmi des milliards possibles. Le comparateur au-dessus donne la vraie distribution des résultats. Une stratégie ruinée s’arrête, sa courbe reste à plat.</p>`;
  $('#fxBOut').innerHTML=h;const L=Math.max(...lines.map(l=>l.y.length));lines.forEach(l=>{while(l.y.length<L)l.y.push(l.y.at(-1))});
  lineChart($('#fxBC'),{lines,ref:B,xlab:'lancers',right:40})}
function fxShow(){fxCran();fxRuns();fxSeries();$('#fxHN').textContent=fm(R0.hist.length,0)}
function initFib(){['#fxU','#fxB'].forEach(s=>$(s).oninput=fxCran);$('#fxN').oninput=fxRuns;$('#fxCRun').onclick=fxCompare;$('#fxBRun').onclick=fxBacktest;$('#fxSr').onchange=fxSeries;$('#fxMemSim').onclick=fxMemSim;$('#fxMemMine').onclick=fxMemMine}
/* ---------- séries : temps d'attente exact et mémoire de la bille ---------- */
function fxFirstRun(r,N,q=19/37){const p=1-q;let v=new Float64Array(r);v[0]=1;const f=new Float64Array(N+1);
  for(let t=1;t<=N;t++){const w=new Float64Array(r);let s=0;for(let i=0;i<r;i++)s+=v[i];w[0]=s*p;for(let i=0;i<r-1;i++)w[i+1]=v[i]*q;f[t]=v[r-1]*q;v=w}return f}
function fxSeries(){const r=+$('#fxSr').value||7,q=19/37,p=1-q,E=(1-q**r)/(p*q**r),N=Math.ceil(E*4);const f=fxFirstRun(r,N);
  let c=0,med=0,q10=0,q90=0;const haz=[];for(let t=1;t<=N;t++){const surv=1-c;haz.push(surv>1e-12?f[t]/surv:0);c+=f[t];if(!q10&&c>=.1)q10=t;if(!med&&c>=.5)med=t;if(!q90&&c>=.9)q90=t}
  $('#fxSk').innerHTML=kpi('Lancer le plus probable',String(r))+kpi('Médiane',fm(med,0)+' lancers')+kpi('Moyenne',fm(E,0)+' lancers')+kpi('80 % des cas entre',`${q10} et ${q90}`)+kpi('Risque par lancer ensuite',fm(haz[haz.length-1]*100,3)+' %');
  const M=Math.min(N,Math.ceil(q90*1.3)),fy=Array.from(f.slice(1,M+1),x=>x*100),hy=haz.slice(0,M).map(x=>x*100);
  draw($('#fxSc2'),()=>lineChart($('#fxSc2'),{lines:[{y:fy,c:'#e8c55e',w:2},{y:hy,c:'#79c0ff',w:1.6,dash:true}],ymin:0,fy:v=>fm(v,2)+' %',xlab:'lancers',right:40}))}
/* compte P(perte au coup suivant | k pertes juste avant) en jouant rouge */
function fxMemCount(nums,acc){let run=acc.run||0;for(const n of nums){const loss=!REDS.has(n),k=Math.min(run,12);acc.n[k]++;if(loss)acc.l[k]++;run=loss?run+1:0}acc.run=run;return acc}
function fxMemTable(acc,title){let h=`<p><b>${title}</b></p><div class="scroll"><table><thead><tr><th>Pertes qui précèdent</th><th>Lancers observés</th><th>Perte au coup suivant</th><th>Marge (95 %)</th><th>Dans la marge ?</th></tr></thead><tbody>`;
  for(let k=0;k<=10;k++){const n=acc.n[k];if(!n){h+=`<tr><td>${k}</td><td>0</td><td>—</td><td>—</td><td>—</td></tr>`;continue}const P=acc.l[k]/n,ci=1.96*Math.sqrt(19/37*18/37/n);
    h+=`<tr><td>${k}</td><td>${fm(n,0)}</td><td>${fm(P*100,2)} %</td><td>± ${fm(ci*100,2)}</td><td class="${Math.abs(P-19/37)<=ci?'pos':'neg'}">${Math.abs(P-19/37)<=ci?'oui':'non'}</td></tr>`}
  return h+'</tbody></table></div><p class="note">Théorie : 51,35 % à chaque ligne. Sur 11 lignes, il est normal qu’environ une ligne sorte de la marge par hasard.</p>'}
async function fxMemSim(){const btn=$('#fxMemSim');btn.disabled=true;const acc={n:new Float64Array(13),l:new Float64Array(13),run:0},T=1e7,buf=new Uint32Array(16384),lim=Math.floor(4294967296/37)*37;let done=0;
  while(done<T){crypto.getRandomValues(buf);const nums=[];for(let i=0;i<buf.length&&done<T;i++){if(buf[i]>=lim)continue;nums.push(buf[i]%37);done++}fxMemCount(nums,acc);
    if(done%(1<<20)<16384){$('#fxMemOut').innerHTML=`<p class="note">${fm(done/1e6,1)} millions de lancers…</p>`;await sleep(0)}}
  $('#fxMemOut').innerHTML=fxMemTable(acc,'10 millions de lancers tirés à l’instant par le générateur du jeu');btn.disabled=false}
function fxMemMine(){const H=R0.hist;if(H.length<50){$('#fxMemOut').innerHTML='<p class="note">Il faut au moins 50 lancers enregistrés dans l’onglet Roulette.</p>';return}
  $('#fxMemOut').innerHTML=fxMemTable(fxMemCount(H,{n:new Float64Array(13),l:new Float64Array(13)}),`Vos ${fm(H.length,0)} derniers lancers`)+'<p class="note">Avec peu de lancers, les lignes du bas reposent sur très peu de cas : la marge est large.</p>'}
