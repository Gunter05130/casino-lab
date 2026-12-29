/* ================= MATHS DU POKER : situations aléatoires, quiz, calculateurs, navigation ================= */
const kq=(q,ans,tol,exp,txt)=>({q,kind:'num',ans,tol,exp,ansTxt:txt});
const kqc=(q,ch,ans,exp)=>({q,kind:'choice',choices:xS(ch).map(c=>({v:String(c[0]),l:c[1]})),ans:String(ans),exp});
const kqp=(q,p,exp,tol=1,d=1)=>kq(q,p*100,tol,exp,kPc(p,d));
const kp=s=>`<p>${s}</p>`;
const kCs=l=>`<div class="row kscards">${l.map(([lab,cs])=>`<div><div class="note">${lab}</div><div class="cards pkmini">${pkCardsH(cs)}</div></div>`).join('')}</div>`;
const kTxt=cs=>kc(cs.map(pkCardTxt).join(' '));
const kf=(x,d=1)=>fm(x,d);
const kn=x=>fm(x,Number.isInteger(Math.round(x*100)/100)?0:Math.round(x*10)===x*10?1:2);
const kPotQ=l=>kPot(l.map(([a,b])=>[a,typeof b==='number'?kf(b,Number.isInteger(b)?0:1):b]));
/* outs de quinte ou de couleur (cartes qui donnent au moins une quinte, sans qu’elle soit entièrement au board) */
function kOutsSF(h,b){const used=new Set([...h,...b]);if((pkEval7(h,b)>>20)>=4)return null;const o=[];
 for(let c=0;c<52;c++){if(used.has(c))continue;const nb=[...b,c];if((pkEval7(h,nb)>>20)>=4&&!(nb.length>=5&&(pkEval(nb,5)>>20)>=4))o.push(c)}return o}
function kDrawType(h,b,n){const fd=pkDraws(h,b).fd;if(fd&&n===9)return'Couleur';if(fd&&n===12)return'Couleur + quinte ventrale';if(fd&&n===15)return'Couleur + quinte par les deux bouts';if(!fd&&n===4)return'Quinte ventrale';if(!fd&&n===8)return'Quinte à 8 outs (deux bouts ou double ventrale)';return null}
function kDealDraw(bn,typed){for(let k=0;k<4000;k++){const d=pkDeal(2+bn),h=d.slice(0,2),b=d.slice(2),o=kOutsSF(h,b);if(!o||o.length<4||o.length>15)continue;const t=kDrawType(h,b,o.length);if(typed&&!t)continue;return{h,b,o,t}}
 const h=pkParseCards('Ah 7h'),b=pkParseCards(bn===4?'Kh 9h 2c 4s':'Kh 9h 2c'),o=kOutsSF(h,b);return{h,b,o,t:'Couleur'}}
const kStreet=()=>pick([{k:'t',n:46,lab:'au turn',one:true,desc:'Au turn (une carte à venir)'},{k:'f1',n:47,lab:'au flop',one:true,desc:'Au flop, l’adversaire a encore des jetons (vous n’achetez que le turn)'},{k:'f2',n:47,lab:'au flop',one:false,desc:'Au flop, à tapis (turn et river garantis)'}]);
const kChance=(o,s)=>s.one?o/s.n:kP2(o);
const kChTxt=(o,s)=>s.one?`${o} ÷ ${s.n} = ${kPc(o/s.n)}`:`1 − ${47-o}/47 × ${46-o}/46 = ${kPc(kP2(o))}`;
const kSizes=[[.25,'¼ du pot'],[1/3,'⅓ du pot'],[.5,'½ pot'],[2/3,'⅔ du pot'],[.75,'¾ du pot'],[1,'le pot'],[1.5,'1,5 × le pot'],[2,'2 × le pot']];
const kRndPot=()=>pick([20,30,40,45,50,60,75,80,90,100,120,150,200,240,300]);
const kRound=x=>Math.max(1,Math.round(x));
/* 4 propositions bien espacées autour de la bonne réponse c (toujours terminé) */
function kOpts(c,lo=3,hi=97,gap=8){const o=[c];for(let t=0;t<400&&o.length<4;t++){const x=rint(Math.max(lo,c-35),Math.min(hi,c+35));if(o.every(y=>Math.abs(y-x)>=gap))o.push(x)}for(let x=lo;x<=hi&&o.length<4;x++)if(o.every(y=>Math.abs(y-x)>=gap))o.push(x);return o}

const KX={
/* ----- niveau 1 ----- */
kx_conv(){const t=rint(0,2);
 if(t===0){const p=pick([.5,.4,1/3,.25,.2,1/6,.125,.1,.08]);const c=(1-p)/p;return kq(kp(`Une chance de <b>${kPc(p)}</b> correspond à quelle cote « contre 1 » ?`),c,Math.max(.05,c*.02),kSt([`Réussites : ${kPc(p)} ; échecs : ${kPc(1-p)}.`,`Cote = échecs ÷ réussites = ${kf((1-p)*100)} ÷ ${kf(p*100)} = <b>${kf(c,2)} contre 1</b>.`]),kf(c,2)+' contre 1')}
 if(t===1){const c=pick([1,1.5,2,2.5,3,4,4.2,5,6,7,9,11,19]);const p=1/(c+1);return kqp(kp(`Un tirage est à <b>${kf(c,1)} contre 1</b>. Quelle est sa probabilité (en %) ?`),p,kSt([`Sur ${kf(c,1)} + 1 = ${kf(c+1,1)} essais, une réussite.`,`p = 1 ÷ ${kf(c+1,1)} = <b>${kPc(p)}</b>.`]),.5)}
 const o=rint(2,15),n=pick([46,47]),c=(n-o)/o;return kq(kp(`Il vous reste <b>${o} outs</b> parmi <b>${n}</b> cartes inconnues. Quelle est votre cote « contre 1 » pour la prochaine carte ?`),c,Math.max(.05,c*.02),kSt([`Briques : ${n} − ${o} = ${n-o}.`,`Cote = briques ÷ outs = ${n-o} ÷ ${o} = <b>${kf(c,2)} contre 1</b>.`,`En pourcentage : ${o} ÷ ${n} = ${kPc(o/n)}.`]),kf(c,2)+' contre 1')},
kx_pot(){const bl=pick([[.5,1],[1,2],[2,5],[5,10]]),r=bl[1]*pick([2.5,3,4]),k=rint(0,2),t=rint(0,1);const pre=bl[0]+bl[1]+r*(k+2);
 const ctx=`Blindes ${kn(bl[0])}/${kn(bl[1])}. Un joueur relance à ${kn(r)}, ${k===0?'personne ne suit avant vous':k===1?'un joueur suit':'deux joueurs suivent'}, vous suivez, les blindes se couchent.`;
 if(t===0)return kq(kp(`${ctx} Quel est le pot au flop ?`),pre,.01,kSt([`Blindes abandonnées (elles restent dans le pot) : ${kn(bl[0]+bl[1])}.`,`Relance + ${k+1} suivi${k?'s':''} : ${k+2} × ${kn(r)} = ${kn(r*(k+2))}.`,`Pot au flop : <b>${kn(pre)}</b>.`]),kn(pre));
 const B=Math.round(pre*pick([.33,.5,.66,.75,1])*2)/2,fin=pre+2*B;
 return kq(kp(`${ctx} Au flop, le relanceur mise ${kn(B)} et les autres se couchent. Quel sera le pot final si vous payez ?`),fin,.01,kSt([`Pot au flop : ${kn(bl[0]+bl[1])} + ${k+2} × ${kn(r)} = ${kn(pre)}.`,`+ sa mise ${kn(B)} + votre paiement ${kn(B)}.`,`Pot final : <b>${kn(fin)}</b>. Prix : ${kn(B)} ÷ ${kn(fin)} = ${kPc(B/fin)}.`]),kn(fin))},
kx_potcote(){const P=kRndPot(),[b]=pick(kSizes),B=kRound(P*b),c=(P+B)/B,t=rint(0,1);
 if(t===0)return kq(kp(`Le pot contient <b>${P}</b>, l’adversaire mise <b>${B}</b>. Quelle cote « contre 1 » le pot vous offre-t-il ?`),c,.05,kSt([`Gain possible : ${P} + ${B} = ${P+B}. Risque : ${B}.`,`Cote du pot : ${P+B} ÷ ${B} = <b>${kf(c,2)} contre 1</b>.`,`Équité nécessaire : 1 ÷ (${kf(c,2)} + 1) = ${kPc(1/(c+1))}.`]),kf(c,2)+' contre 1');
 return kqp(kp(`Le pot vous offre <b>${kf(c,1)} contre 1</b>. Quelle équité minimale vous faut-il (en %) ?`),1/(c+1),kSt([`Seuil = 1 ÷ (cote + 1) = 1 ÷ ${kf(c+1,1)} = <b>${kPc(1/(c+1))}</b>.`]),.6)},
kx_need(){const P=kRndPot(),[b,lab]=pick(kSizes),B=kRound(P*b),t=rint(0,2);
 if(t<2){const n=B/(P+2*B);return kqp(kPotQ([['Pot','<b>'+P+'</b>'],['Mise adverse',`<b>${B}</b> (${lab})`]])+kp('Quelle équité minimale vous faut-il pour payer (en %) ?'),n,kSt([`À payer : ${B}. Pot final : ${P} + ${B} + ${B} = ${P+2*B}.`,`Équité nécessaire = ${B} ÷ ${P+2*B} = <b>${kPc(n)}</b>.`,`Raccourci : mise de ${lab} → ${kPc(b/(1+2*b))}.`]))}
 const e=pick([.15,.2,.25,.3,.35,.4]),bb=e/(1-2*e);return kqp(kp(`Vous avez <b>${kPc(e,0)}</b> d’équité. Quelle est la plus grosse mise (en % du pot) que vous pouvez payer sans perdre d’argent ?`),bb,kSt([`Il faut b ÷ (1 + 2b) = ${kf(e,2)}.`,`b = ${kf(e,2)} × (1 + 2b) ⇔ b (1 − ${kf(2*e,2)}) = ${kf(e,2)} ⇔ b = ${kf(e,2)} ÷ ${kf(1-2*e,2)} = <b>${kPc(bb,0)} du pot</b>.`]),2,0)},
kx_raise(){const P=kRndPot(),x=kRound(P*pick([.33,.5,.66,.75])),y=Math.round(x*pick([2.5,3,3.5,4])),C=y-x,fin=P+x+y+C,n=C/fin;
 return kqp(kp(`Pot <b>${P}</b>. Vous misez <b>${x}</b>, votre adversaire relance à <b>${y}</b>. Quelle équité vous faut-il pour payer (en %) ?`),n,kSt([`Vous avez déjà mis ${x} : il reste ${y} − ${x} = <b>${C}</b> à payer.`,`Pot final : ${P} + ${x} + ${y} + ${C} = ${fin}.`,`Équité nécessaire : ${C} ÷ ${fin} = <b>${kPc(n)}</b>.`]))},
kx_multi(){const P=kRndPot(),B=kRound(P*pick([.33,.5,.75,1])),k=rint(1,3),fin=P+B*(k+2),n=B/fin,h=B/(P+2*B);
 return kqp(kp(`Pot <b>${P}</b>. Un joueur mise <b>${B}</b> et ${k} joueur${k>1?'s':''} pa${k>1?'ient':'ie'} avant vous. Vous êtes le dernier à parler. Équité nécessaire pour payer (en %) ?`),n,kSt([`Pot avant votre décision : ${P} + ${B} × ${k+1} = ${P+B*(k+1)}.`,`Pot final : + ${B} = ${fin}.`,`Équité nécessaire : ${B} ÷ ${fin} = <b>${kPc(n)}</b> (en tête-à-tête : ${kPc(h)}).`,`Attention : vos ${kPc(n)} doivent battre ${k+1} mains.`]))},
/* ----- outs ----- */
kx_drawtype(){const street=pick([3,4]),D=kDealDraw(street,true);const n=street===3?47:46,t=rint(0,1);
 const qc=kCs([['Vous',D.h],[street===3?'Flop':'Turn',D.b]]);
 if(t===0)return{q:`<p>Combien d’outs (cartes qui donnent une quinte ou une couleur) avez-vous ?</p>${qc}`,kind:'num',ans:D.o.length,tol:0,ansTxt:String(D.o.length),
  exp:kSt([`Type de tirage : <b>${D.t}</b>.`,`Outs : ${D.o.map(pkCardTxt).map(kc).join(' ')} → <b>${D.o.length}</b>.`,`Probabilité pour la prochaine carte : ${D.o.length} ÷ ${n} = ${kPc(D.o.length/n)}.`])};
 const L=['Couleur','Quinte ventrale','Quinte à 8 outs (deux bouts ou double ventrale)','Couleur + quinte ventrale','Couleur + quinte par les deux bouts'];
 return{q:`<p>Quel est ce tirage ?</p>${qc}`,kind:'choice',choices:L.map(l=>({v:l,l})),ans:D.t,exp:kSt([`<b>${D.t}</b> : ${D.o.length} outs (${D.o.map(pkCardTxt).map(kc).join(' ')}).`,'Repères : couleur 9, deux bouts 8, ventrale 4, couleur + ventrale 12, couleur + deux bouts 15.'])}},
kx_outsdeal(){const street=pick([3,3,4]),D=kDealDraw(street,false),n=street===3?47:46;
 return{q:`<p>Comptez vos outs pour une quinte ou une couleur.</p>${kCs([['Vous',D.h],[street===3?'Flop':'Turn',D.b]])}`,kind:'num',ans:D.o.length,tol:0,ansTxt:String(D.o.length),
  exp:kSt([`Outs : ${D.o.map(pkCardTxt).map(kc).join(' ')} → <b>${D.o.length}</b>${D.t?` (${D.t.toLowerCase()})`:''}.`,street===3?`Turn seul : ${kPc(D.o.length/47)} ; d’ici la river (à tapis) : ${kPc(kP2(D.o.length))}.`:`River : ${D.o.length} ÷ 46 = ${kPc(D.o.length/46)}.`])}},
kx_outsvs(){for(let k=0;k<3000;k++){const d=pkDeal(7),h=d.slice(0,2),v=d.slice(2,4),b=d.slice(4);const hv=pkEval7(h,b),vv=pkEval7(v,b);if(hv>=vv||(vv>>20)>3)continue;
  const used=new Set(d),win=[];for(let c=0;c<52;c++){if(used.has(c))continue;if(pkEval7(h,[...b,c])>pkEval7(v,[...b,c]))win.push(c)}if(win.length<2||win.length>16)continue;
  const sf=kOutsSF(h,b)||[],dirty=sf.filter(c=>!win.includes(c));
  return{q:`<p>Les cartes sont retournées (tapis au flop). Combien de cartes au turn vous font passer devant ?</p>${kCs([['Vous',h],['Adversaire',v],['Flop',b]])}`,kind:'num',ans:win.length,tol:0,ansTxt:String(win.length),
   exp:kSt([`Maintenant : vous avez ${pkName(hv).toLowerCase()}, l’adversaire ${pkName(vv).toLowerCase()}.`,`Cartes gagnantes : ${win.map(pkCardTxt).map(kc).join(' ')} → <b>${win.length}</b>.`,dirty.length?`Out${dirty.length>1?'s':''} sale${dirty.length>1?'s':''} : ${dirty.map(pkCardTxt).map(kc).join(' ')} complète${dirty.length>1?'nt':''} votre tirage mais donne${dirty.length>1?'nt':''} mieux à l’adversaire.`:'Aucun out sale ici.',`Ici on connaît ses cartes : il reste 45 inconnues. P(passer devant au turn) = ${win.length} ÷ 45 = ${kPc(win.length/45)}.`])}}return KX.kx_outsdeal()},
kx_dirty(){const T=[
 ['Vous avez un tirage couleur (9 outs). L’adversaire a un brelan et une des cartes de votre couleur apparie le board.',8,'Cette carte vous donne la couleur mais lui donne un full : 9 − 1 = 8 outs propres.'],
 ['Vous avez une quinte par les deux bouts (8 outs). Le board a deux cœurs et l’adversaire a deux cœurs en main.',6,'Les deux cartes de cœur de vos outs lui donnent la couleur : 8 − 2 = 6 outs propres.'],
 ['Vous avez deux cartes hautes (6 outs). L’adversaire a souvent une paire moyenne, mais il peut aussi avoir le même as que vous avec un meilleur kicker : vous estimez que les 3 cartes d’un des deux rangs ne vous font gagner qu’une fois sur deux.',4.5,'Les 3 cartes du rang douteux comptent à moitié : 3 + 1,5 = 4,5 outs.'],
 ['Vous avez un tirage couleur + quinte ventrale (12 outs). L’adversaire a un brelan ; deux de vos cartes de couleur apparient le board.',10,'12 − 2 = 10 outs propres (et le board peut encore s’apparier à la river).']];
 const [q,a,e]=pick(T);return kq(kp(`${q} Combien d’outs propres comptez-vous ?`),a,.01,kSt([e]),kf(a,a%1?1:0))},
kx_prob(){const o=rint(2,17),s=kStreet(),p=kChance(o,s);
 return kqp(kp(`${s.desc}. Vous avez <b>${o} outs</b>. Probabilité de toucher (en %) ?`),p,kSt([s.one?`Une seule carte compte : ${kChTxt(o,s)}.`:`Passer par le contraire : rater deux fois = ${47-o}/47 × ${46-o}/46 = ${kf((47-o)*(46-o)/2162,3)}.`,s.one?`Règle du 2 : ${2*o} %.`:`Toucher : 1 − ${kf((47-o)*(46-o)/2162,3)} = <b>${kPc(p)}</b>. Règle du 4 : ${4*o} %${o>8?` (corrigée : ${4*o-(o-8)} %)`:''}.`]),1)},
kx_rule(){const o=rint(4,16),two=Math.random()<.5,r=two?(o>8?4*o-(o-8):4*o):2*o,ex=two?kP2(o):o/46,t=rint(0,1);
 if(t===0)return kq(kp(`Vous avez <b>${o} outs</b> ${two?'au flop, à tapis (deux cartes à venir)':'au turn'}. Que donne la règle du ${two?'4 (corrigée au-delà de 8 outs)':'2'}, en % ?`),r,.5,kSt([two?`${o} × 4 = ${4*o}${o>8?` ; correction : − (${o} − 8) = ${r}`:''} → <b>${r} %</b>.`:`${o} × 2 = <b>${r} %</b>.`,`Valeur exacte : ${kPc(ex)}.`]),r+' %');
 const d=r-ex*100;return kqc(kp(`${o} outs ${two?'au flop à tapis':'au turn'} : la règle ${two?'du 4 corrigée':'du 2'} donne ${r} %. Par rapport à la valeur exacte, elle…`),[['s','surestime'],['u','sous-estime'],['e','tombe pile (à 0,5 point près)']],Math.abs(d)<.5?'e':d>0?'s':'u',kSt([`Exact : ${kPc(ex)} ; règle : ${r} % ; écart ${kf(d,1)} point${Math.abs(d)>=2?'s':''}.`,two?'La règle du 4 brute surestime quand les outs sont nombreux (double comptage) : d’où la correction.':'La règle du 2 sous-estime légèrement : chaque out vaut 1/46 ≈ 2,17 %.'].concat()))},
kx_onetwo(){const T=[['Vous êtes à tapis au flop.','2'],['Au flop, l’adversaire mise un tiers du pot ; il lui reste 150 BB.','1'],['Au turn, vous devez payer une mise.','1'],['Au flop, l’adversaire part à tapis.','2'],['Au flop, l’adversaire mise et il ne lui restera que 2 BB derrière, qu’il misera au turn quoi qu’il arrive.','2']];const [s,a]=pick(T),o=pick([4,8,9,12,15]);
 const p1=o/47,p2=kP2(o);return kqc(kp(`${s} Vous avez ${o} outs. Quelle probabilité utiliser pour la décision du moment ?`),[['1',`${kPc(p1)} (une carte)`],['2',`${kPc(p2)} (deux cartes)`],['3',`${kPc(o/46)} (une carte sur 46)`]],a,kSt([a==='2'?'Vous verrez le turn et la river sans autre décision (ou presque) : deux cartes.':'Une nouvelle décision vous attend après le turn : vous n’achetez qu’une carte.',`Donc <b>${a==='2'?kPc(p2):kPc(p1)}</b>.`]))},
/* ----- décider ----- */
kx_decide(){let o,s,P,B,need,ch;for(let k=0;k<60;k++){o=pick([4,8,9,12,15]);s=kStreet();P=kRndPot();B=kRound(P*pick(kSizes)[0]);need=B/(P+2*B);ch=kChance(o,s);if(Math.abs(ch-need)>.025)break}
 const nm={4:'une quinte ventrale',8:'une quinte par les deux bouts',9:'un tirage couleur',12:'un tirage couleur + ventrale',15:'un tirage couleur + deux bouts'}[o],ok=ch>need;
 return kqc(kPotQ([['Pot',P],['Mise adverse',B],['À payer',B]])+kp(`${s.desc}. Vous avez ${nm} (${o} outs). Sans tenir compte des gains futurs, que faites-vous ?`),[['c','Payer'],['f','Se coucher']],ok?'c':'f',
  kSt([`Prix : ${B} ÷ ${P+2*B} = ${kPc(need)}.`,`Chances : ${kChTxt(o,s)}.`,`${kPc(ch)} ${ok?'&gt;':'&lt;'} ${kPc(need)} → <b>${ok?'payer':'se coucher'}</b>.`,`EV(payer) = ${kf(ch,3)} × ${P+B} − ${kf(1-ch,3)} × ${B} = ${sg(ch*(P+B)-(1-ch)*B,1)}.`]))},
kx_decide2(){const street=pick([3,4]),D=kDealDraw(street,false),o=D.o.length;let P,B,need,ch;const s=street===4?{n:46,one:true}:pick([{n:47,one:true},{n:47,one:false}]);
 for(let k=0;k<60;k++){P=kRndPot();B=kRound(P*pick(kSizes)[0]);need=B/(P+2*B);ch=kChance(o,s);if(Math.abs(ch-need)>.025)break}const ok=ch>need;
 return{q:`${kCs([['Vous',D.h],[street===3?'Flop':'Turn',D.b]])}${kPotQ([['Pot',P],['Mise adverse',B]])}<p>${street===4?'Une carte à venir.':s.one?'L’adversaire a encore beaucoup de jetons.':'L’adversaire est à tapis.'} Vous supposez qu’il a une paire et que vos outs de quinte ou de couleur sont propres. Payer ?</p>`,kind:'choice',choices:xS([{v:'c',l:'Payer'},{v:'f',l:'Se coucher'}]),ans:ok?'c':'f',
  exp:kSt([`Outs : ${D.o.map(pkCardTxt).map(kc).join(' ')} → ${o}.`,`Chances : ${kChTxt(o,s)}.`,`Prix : ${B} ÷ ${P+2*B} = ${kPc(need)}.`,`<b>${ok?'Payer':'Se coucher'}</b> (EV : ${sg(ch*(P+B)-(1-ch)*B,1)}).`])}},
kx_cmpcote(){const o=pick([4,8,9,12]),n=46,hc=(n-o)/o,pc=pick([2,2.5,3,4,5,6,8,10,12]);const ok=pc>=hc;
 return kqc(kp(`Le pot vous offre <b>${kf(pc,1)} contre 1</b>. Au turn, vous avez ${o} outs. Faut-il payer (sans gains futurs) ?`),[['c','Payer'],['f','Se coucher']],ok?'c':'f',kSt([`Cote de la main : ${n-o} briques ÷ ${o} outs = ${kf(hc,1)} contre 1.`,`Cote du pot ${kf(pc,1)} ${ok?'≥':'&lt;'} cote de la main ${kf(hc,1)} → <b>${ok?'payer':'se coucher'}</b>.`,`En % : il faut ${kPc(1/(pc+1))}, vous avez ${kPc(o/n)}.`]))},
kx_ev(){const P=kRndPot(),B=kRound(P*pick(kSizes)[0]),t=rint(0,1);let e,src;if(t===0){const o=pick([4,8,9,12,15]);e=o/46;src=`${o} outs au turn (${o}/46 = ${kPc(e)})`}else{e=pick([.2,.25,.3,.35,.4,.45,.55,.6,.7]);src=`${kPc(e,0)} d’équité`}
 const ev=e*(P+B)-(1-e)*B;return kq(kPotQ([['Pot',P],['Mise adverse',B],['À payer',B]])+kp(`Vous avez ${src}. Quelle est l’espérance de payer (en jetons) ?`),ev,Math.max(1,Math.abs(ev)*.03),kSt([`Gain moyen : ${kf(e,3)} × (${P} + ${B}) = ${kf(e*(P+B),1)}.`,`Perte moyenne : ${kf(1-e,3)} × ${B} = ${kf((1-e)*B,1)}.`,`EV = <b>${sg(ev,1)}</b> → ${ev>0?'payer rapporte':'payer coûte'} en moyenne.`]),sg(ev,1))},
kx_ev100(){const P=kRndPot(),B=kRound(P*pick(kSizes)[0]),o=pick([8,9,12]),e=o/46,ev=e*(P+B)-(1-e)*B;
 return kq(kPotQ([['Pot',P],['Mise adverse',B]])+kp(`Au turn avec ${o} outs, vous payez <b>100 fois</b> cette mise. Résultat total attendu (en jetons) ?`),ev*100,Math.max(30,Math.abs(ev*100)*.03),kSt([`Sur 100 fois : vous touchez ${kf(100*e,1)} fois (+${P+B} chacune) = +${kf(100*e*(P+B),0)}.`,`Vous ratez ${kf(100*(1-e),1)} fois (−${B}) = −${kf(100*(1-e)*B,0)}.`,`Total : <b>${sg(100*ev,0)}</b>, soit ${sg(ev,1)} par décision.`]),sg(100*ev,0))},
kx_evsign(){let P,B,e,ev;for(let k=0;k<50;k++){P=kRndPot();B=kRound(P*pick(kSizes)[0]);e=pick([.12,.15,.18,.2,.22,.25,.28,.3,.33,.36,.4,.45]);ev=e*(P+B)-(1-e)*B;if(Math.abs(ev)>P*.02)break}
 return kqc(kPotQ([['Pot',P],['Mise adverse',B]])+kp(`Vous avez ${kPc(e,0)} de chances de gagner. Payer a une espérance…`),[['p','positive'],['n','négative']],ev>0?'p':'n',kSt([`Prix : ${B} ÷ ${P+2*B} = ${kPc(B/(P+2*B))}.`,`EV = ${kf(e,2)} × ${P+B} − ${kf(1-e,2)} × ${B} = <b>${sg(ev,1)}</b>.`]))},
kx_impl(){const turn=Math.random()<.6,o=pick([4,8,9,12]),n=turn?46:47,p=o/n,P=kRndPot(),B=kRound(P*pick([.5,.66,.75,1])),X=(1-p)*B/p-(P+B);
 return kq(kPotQ([['Pot',P],['Mise adverse',B],['À payer',B]])+kp(`${turn?'Au turn':'Au flop (une carte achetée)'}, vous avez ${o} outs. Combien devez-vous gagner <b>en plus</b>, en moyenne, quand vous touchez, pour que payer soit rentable ?`),Math.max(0,X),Math.max(3,Math.abs(X)*.05),
  kSt([`p = ${o}/${n} = ${kf(p,3)}.`,`Gain total nécessaire quand on touche : (1 − p) × ${B} ÷ p = ${kf((1-p)*B/p,1)}.`,`Déjà au milieu : ${P+B}.`,X>0?`X ≥ <b>${kf(X,0)}</b>.`:`X ≤ 0 : les cotes directes suffisent déjà, pas besoin de gains futurs.`]),kf(Math.max(0,X),0))},
kx_setmine(){const r=pick([2.5,3,3.5,4,5,6]),pot=1.5+r,p=.1176,X=(1-p)*r/p-pot,t=rint(0,1);
 if(t===0)return kq(kp(`Avec une petite paire, vous payez <b>${kf(r,1)} BB</b> pour voir le flop (il y a ${kf(pot,1)} BB au milieu). Vous touchez un brelan 11,8 % du temps. Combien de BB faut-il gagner en plus, en moyenne, à chaque brelan ?`),X,Math.max(.6,X*.04),kSt([`(1 − 0,118) × ${kf(r,1)} ÷ 0,118 = ${kf((1-p)*r/p,1)}.`,`Moins ce qui est déjà au milieu : ${kf(pot,1)}.`,`X ≈ <b>${kf(X,1)} BB</b>.`]),kf(X,1)+' BB');
 const S=pick([20,30,40,60,80,100,150]),ok=S>=15*r;return kqc(kp(`Vous payez <b>${kf(r,1)} BB</b> avec une petite paire pour toucher un brelan. Les tapis effectifs font <b>${S} BB</b>. Selon la règle des 15-20, est-ce raisonnable ?`),[['o','Oui'],['n','Non']],ok?'o':'n',kSt([`Il faut des tapis d’au moins 15 à 20 fois le paiement : ${kf(15*r,0)} à ${kf(20*r,0)} BB.`,`${S} BB ${ok?'≥':'&lt;'} ${kf(15*r,0)} BB → <b>${ok?'oui':'non'}</b>.`]))},
kx_implq(){const T=[['Vous avez une double ventrale sur un board sans couleur, tapis profonds, contre un joueur qui a une paire haute.','b'],['Votre tirage couleur est évident : la quatrième carte de la couleur arrivera au board.','m'],['Il ne reste que 5 BB derrière à l’adversaire.','m'],['Vous tirez à une petite couleur (au 6) contre un joueur serré qui met beaucoup d’argent.','i'],['Vous touchez un brelan caché avec une petite paire, tapis de 150 BB.','b'],['Vous avez roi-sept sur un board roi-huit-trois et l’adversaire relance gros.','i'],['Vous tirez à la quinte par le bas alors qu’une quinte plus haute est possible avec une seule carte.','i'],['L’adversaire est prudent et se couche dès que le board devient dangereux.','m']];
 const [q,a]=pick(T);return kqc(kp(`${q} Les cotes implicites sont plutôt…`),[['b','bonnes'],['m','mauvaises (peu à gagner en plus)'],['i','inversées (vous risquez de perdre plus)']],a,kSt([{b:'Vous gagnerez souvent beaucoup quand vous touchez : <b>bonnes</b>.',m:'Il y aura peu à gagner en plus quand vous touchez : <b>mauvaises</b>.',i:'Quand vous touchez, vous pouvez quand même être battu et perdre un gros pot : <b>inversées</b>.'}[a]]))},
kx_bluff(){const P=kRndPot(),[b,lab]=pick(kSizes),B=kRound(P*b),f=B/(P+B);
 return kqp(kp(`Pot <b>${P}</b>. Vous bluffez <b>${B}</b> (${lab}) sans aucune chance de gagner si l’on vous paie. Quelle fréquence d’abandon minimale faut-il (en %) ?`),f,kSt([`Vous risquez ${B} pour gagner ${P}.`,`Seuil : ${B} ÷ (${P} + ${B}) = <b>${kPc(f)}</b>.`]))},
kx_bluffev(){const P=kRndPot(),B=kRound(P*pick(kSizes)[0]),f=pick([.2,.3,.35,.4,.5,.6,.7]),ev=f*P-(1-f)*B;
 return kq(kp(`Pot <b>${P}</b>. Vous bluffez <b>${B}</b> ; l’adversaire se couche ${kPc(f,0)} du temps et gagne toujours quand il paie. Espérance du bluff (en jetons) ?`),ev,Math.max(1,Math.abs(ev)*.03),kSt([`Il se couche : ${kf(f,2)} × ${P} = ${kf(f*P,1)}.`,`Il paie : ${kf(1-f,2)} × ${B} = ${kf((1-f)*B,1)} perdus.`,`EV = <b>${sg(ev,1)}</b> (seuil d’abandons : ${kPc(B/(P+B))}).`]),sg(ev,1))},
kx_semi(){const P=kRndPot(),S=kRound(P*pick([1,1.5,2,2.5,3])),f=pick([.1,.2,.3,.4,.5]),e=pick([.2,.25,.3,.35,.4,.45,.5,.55]),called=e*(P+2*S)-S,ev=f*P+(1-f)*called;
 return kq(kp(`Pot <b>${P}</b>. Vous partez à tapis pour <b>${S}</b> avec un tirage. L’adversaire se couche ${kPc(f,0)} du temps ; quand il paie, votre équité est de ${kPc(e,0)}. Espérance du tapis (en jetons) ?`),ev,Math.max(1,Math.abs(ev)*.03),
  kSt([`S’il se couche : ${kf(f,2)} × ${P} = ${kf(f*P,1)}.`,`S’il paie : pot final ${P} + 2 × ${S} = ${P+2*S} ; gain moyen ${kf(e,2)} × ${P+2*S} − ${S} = ${sg(called,1)} ; pondéré : ${kf(1-f,2)} × ${sg(called,1)} = ${sg((1-f)*called,1)}.`,`EV = <b>${sg(ev,1)}</b>.`]),sg(ev,1))},
/* ----- équité et ranges ----- */
kx_eqpre(){pkRankInit();let i,j;do{i=Math.floor(Math.random()*169);j=Math.floor(Math.random()*169)}while(i===j||(pkTopPctOf(i)>.45&&Math.random()<.7)||(pkTopPctOf(j)>.5&&Math.random()<.6));
 const e=pkEqHH(i,j),c=Math.round(e*100),o=kOpts(c,3,97,8)
 const a=PKCL[i],b=PKCL[j],why=a.t==='p'&&b.t==='p'?'paire contre paire : la plus haute ≈ 80 %':a.t==='p'&&b.lo>a.hi?'paire contre deux cartes plus hautes ≈ 55 %':(a.hi===b.hi||a.hi===b.lo||a.lo===b.hi||a.lo===b.lo)&&a.t!=='p'&&b.t!=='p'?'une carte en commun : la main au meilleur kicker domine (≈ 70 %)':'deux cartes contre deux cartes : 55 à 65 % pour la plus haute';
 return{q:`<p>Tapis avant le flop : <b>${a.lab}</b> contre <b>${b.lab}</b>. Équité de ${a.lab} ?</p>`,kind:'choice',choices:xS([...o].map(v=>({v:String(v),l:v+' %'}))),ans:String(c),exp:kSt([`${a.lab} : <b>${c} %</b>.`,`Repère : ${why}.`])}},
kx_eqflop(){for(let k=0;k<400;k++){const d=pkDeal(7),h=d.slice(0,2),v=d.slice(2,4),b=d.slice(4);const hv=pkEval7(h,b),vv=pkEval7(v,b);if((hv>>20)<1&&!(kOutsSF(h,b)||[]).length)continue;
  const r=pkEquity([h,v],b,1),e=r.eq[0];if(e<.12||e>.88)continue;const c=Math.round(e*100),o=kOpts(c,3,97,9)
  const sf=kOutsSF(h,b)||[];
  return{q:`<p>Tapis au flop. Quelle est votre équité ?</p>${kCs([['Vous',h],['Adversaire',v],['Flop',b]])}`,kind:'choice',choices:xS([...o].map(x=>({v:String(x),l:x+' %'}))),ans:String(c),
   exp:kSt([`Vous : ${pkName(hv).toLowerCase()} ; adversaire : ${pkName(vv).toLowerCase()}.`,hv>vv?'Vous êtes devant : votre équité est 100 % moins ses chances de vous rattraper.':`Vous êtes derrière${sf.length?` avec ${sf.length} outs de quinte ou de couleur (≈ ${kPc(kP2(sf.length),0)} à tapis)`:''}.`,`Calcul exact (990 turns et rivers possibles) : <b>${kPc(e)}</b>.`])}}return KX.kx_eqpre()},
kx_rangecount(){const G=[[()=>{const r=rint(0,10);return[PKR[r]+PKR[r]+'+',(13-r)*6,`${13-r} paires × 6`]}],
  [()=>{const r=rint(0,10);return['A'+PKR[r]+'s+',(12-r)*4,`${12-r} mains assorties × 4`]},()=>{const r=rint(7,10);return['A'+PKR[r]+'o+',(12-r)*12,`${12-r} mains dépareillées × 12`]},()=>['AK',16,'4 × 4']],
  [()=>['KQo',12,'12 combinaisons dépareillées'],()=>['KQs',4,'4 assorties'],()=>['T9s-65s',20,'5 connecteurs × 4'],()=>{const r=rint(8,10);return['K'+PKR[r]+'s+',(11-r)*4,`${11-r} mains × 4`]}]];
 const parts=xS(G).slice(0,rint(2,3)).map(g=>pick(g)());const tot=parts.reduce((a,p)=>a+p[1],0),t=rint(0,1),str=parts.map(p=>p[0]).join(', ');
 if(t===0)return kq(kp(`Combien de combinaisons contient la range <b>${str}</b> ?`),tot,0,kSt([...parts.map(p=>`${p[0]} : ${p[2]} = ${p[1]}.`),`Total : <b>${tot}</b>.`]),String(tot));
 return kq(kp(`Quelle part de toutes les mains (en %) représente la range <b>${str}</b> ?`),tot/1326*100,.15,kSt([...parts.map(p=>`${p[0]} : ${p[1]} combinaisons.`),`Total ${tot} ÷ 1 326 = <b>${kPc(tot/1326,2)}</b>.`]),kPc(tot/1326,2))},
kx_rangepct(){const P=['UTG','HJ','CO','BTN','SB'],p=pick(P),w=pkChart(PK_RFI[p]),x=pkRangePct(w),o=kOpts(Math.round(x*100),4,69,5)
 return{q:`<p>Range d’ouverture ${p} (6 joueurs) : <i>${esc(PK_RFI[p])}</i>. Quelle part des mains cela représente-t-il ?</p>`,kind:'choice',choices:xS([...o].map(v=>({v:String(v),l:v+' %'}))),ans:String(Math.round(x*100)),exp:kSt([`En combinaisons : ${kf(x*1326,0)} sur 1 326.`,`Soit <b>${kPc(x,0)}</b>. Plus on parle tard, plus la range s’élargit.`])}},
kx_narrow(){const p0=pick([.08,.1,.12,.15,.2,.25,.3,.4]),f1=pick([.4,.5,.6,.7,.8]),f2=pick([.3,.4,.5,.6]),x=p0*f1*f2,t=rint(0,1);
 const q=`Un joueur relance ${kPc(p0,0)} de ses mains préflop. Il mise ${kPc(f1,0)} de ces mains au flop, puis ${kPc(f2,0)} de celles-là au turn.`;
 if(t===0)return kq(kp(`${q} Quelle part de ses mains de départ (en %) lui reste-t-il au turn ?`),x*100,.1,kSt([`${kPc(p0,0)} × ${kf(f1,2)} = ${kPc(p0*f1,2)}.`,`× ${kf(f2,2)} = <b>${kPc(x,2)}</b>.`]),kPc(x,2));
 return kq(kp(`${q} Combien de combinaisons lui reste-t-il au turn (environ) ?`),x*1326,Math.max(1,x*1326*.03),kSt([`Part restante : ${kPc(p0,0)} × ${kf(f1,2)} × ${kf(f2,2)} = ${kPc(x,2)}.`,`× 1 326 = <b>${kf(x*1326,0)}</b> combinaisons.`]),kf(x*1326,0))},
kx_combo(){const d=pkDeal(7),h=d.slice(0,2),b=d.slice(2,2+rint(3,5)),dead=new Set([...h,...b]);const ranks=[...new Set(b.map(c=>c>>2))],t=rint(0,2);
 const cnt=r=>[0,1,2,3].filter(s=>!dead.has(r*4+s)).length,nm=r=>PKRN[r];let q,a,e;
 if(t===0){const r=pick(ranks),n=cnt(r);a=n*(n-1)/2;q=`Combien de combinaisons de brelan de <b>${nm(r)}</b> (paire de ${nm(r)} en main) l’adversaire peut-il avoir ?`;e=[`${nm(r)} encore inconnus : ${n} (on retire ceux du board et les vôtres).`,`C(${n}, 2) = <b>${a}</b>.`]}
 else if(t===1){const r1=pick(ranks),others=[...Array(13).keys()].filter(r=>r!==r1),r2=pick(others),n1=cnt(r1),n2=cnt(r2);a=n1*n2;q=`Combien de combinaisons de <b>${nm(Math.max(r1,r2))}-${nm(Math.min(r1,r2))}</b> (assorties et dépareillées) l’adversaire peut-il avoir ?`;e=[`${nm(r1)} inconnus : ${n1} ; ${nm(r2)} inconnus : ${n2}.`,`${n1} × ${n2} = <b>${a}</b>.`]}
 else{const r=pick([...Array(13).keys()].filter(x=>!ranks.includes(x))),n=cnt(r);a=n*(n-1)/2;q=`Combien de combinaisons de <b>paire de ${nm(r)}</b> en main l’adversaire peut-il avoir ?`;e=[`${nm(r)} inconnus : ${n}${n<4?' (vous en tenez)':''}.`,`C(${n}, 2) = <b>${a}</b>.`]}
 return{q:`${kCs([['Vous',h],['Board',b]])}<p>${q}</p>`,kind:'num',ans:a,tol:0,ansTxt:String(a),exp:kSt(e)}},
kx_combo2(){const d=pkDeal(5),h=d.slice(0,2),b=d.slice(2),dead=new Set(d),ranks=[...new Set(b.map(c=>c>>2))],cnt=r=>[0,1,2,3].filter(s=>!dead.has(r*4+s)).length,t=rint(0,1);
 if(t===0){const per=ranks.map(r=>[r,cnt(r)*(cnt(r)-1)/2]),a=per.reduce((x,p)=>x+p[1],0);return{q:`${kCs([['Vous',h],['Flop',b]])}<p>Combien de combinaisons de <b>brelan</b> (paire en main qui touche le board) l’adversaire peut-il avoir au total ?</p>`,kind:'num',ans:a,tol:0,ansTxt:String(a),exp:kSt([...per.map(([r,n])=>`${PKRN[r]} : ${cnt(r)} inconnus → C(${cnt(r)}, 2) = ${n}.`),`Total : <b>${a}</b>.`])}}
 if(ranks.length<2)return KX.kx_combo();const pr=[];for(let i=0;i<ranks.length;i++)for(let j=i+1;j<ranks.length;j++)pr.push([ranks[i],ranks[j]]);const a=pr.reduce((x,[r1,r2])=>x+cnt(r1)*cnt(r2),0);
 return{q:`${kCs([['Vous',h],['Flop',b]])}<p>Combien de combinaisons de <b>double paire</b> (deux cartes en main qui touchent deux rangs différents du flop) l’adversaire peut-il avoir ?</p>`,kind:'num',ans:a,tol:0,ansTxt:String(a),exp:kSt([...pr.map(([r1,r2])=>`${PKRN[Math.max(r1,r2)]}-${PKRN[Math.min(r1,r2)]} : ${cnt(r1)} × ${cnt(r2)} = ${cnt(r1)*cnt(r2)}.`),`Total : <b>${a}</b>.`])}},
kx_vbratio(){const V=rint(6,30),Bl=rint(2,16),e=Bl/(V+Bl),t=rint(0,1);
 if(t===0)return kqp(kp(`À la river, la range de mise adverse contient <b>${V}</b> combinaisons qui vous battent et <b>${Bl}</b> bluffs. Votre main bat tous les bluffs. Quelle est votre équité (en %) ?`),e,kSt([`Équité = bluffs ÷ total = ${Bl} ÷ ${V+Bl} = <b>${kPc(e)}</b>.`]),.6);
 const P=kRndPot(),B=kRound(P*pick(kSizes)[0]),need=B/(P+2*B),ok=e>=need;return kqc(kp(`Range de mise adverse : ${V} value, ${Bl} bluffs. Pot ${P}, mise ${B}. Votre bluff-catcher doit-il payer ?`),[['c','Payer'],['f','Se coucher']],ok?'c':'f',kSt([`Équité : ${Bl} ÷ ${V+Bl} = ${kPc(e)}.`,`Prix : ${B} ÷ ${P+2*B} = ${kPc(need)}.`,`<b>${ok?'Payer':'Se coucher'}</b>.`]))},
kx_wavg(){const n=rint(2,4),G=[...Array(n)].map(()=>[pick([3,4,6,8,9,12,16]),pick([10,15,20,25,30,40,50,60,70,75,80,85])]),N=G.reduce((a,g)=>a+g[0],0),S=G.reduce((a,g)=>a+g[0]*g[1],0),e=S/N;
 return kq(kp(`Range adverse découpée en catégories : ${G.map(([c,x])=>`${c} combinaisons contre lesquelles vous avez ${x} %`).join(' ; ')}. Quelle est votre équité (en %) ?`),e,.5,kSt([`Somme pondérée : ${G.map(([c,x])=>`${c} × ${x}`).join(' + ')} = ${S}.`,`Total des combinaisons : ${N}.`,`Équité = ${S} ÷ ${N} = <b>${kf(e,1)} %</b>.`]),kf(e,1)+' %')},
kx_eqrange(){const R=[['QQ+, AK','très serrée (2,6 %)'],['TT+, AQ+','serrée'],['88+, AJ+, KQ','assez serrée'],['55+, A8+, KJ+','moyenne'],['22+, A2+, KT+, QJ','large']],H=['AKo','AQo','AJs','KQo','JJ','TT','77','A5s','KJs','QJs','T9s'];
 const [rs,rl]=pick(R),hl=pick(H),e=pkEqVsRange(pkLabIdx(hl),pkRange(rs)),t=rint(0,1);
 if(t===0){const c=Math.round(e*100),o=kOpts(c,4,96,7)
  return{q:`<p>Tapis préflop. Vous avez <b>${hl}</b> ; l’adversaire pousse la range « <b>${rs}</b> » (${rl}). Votre équité ?</p>`,kind:'choice',choices:xS([...o].map(x=>({v:String(x),l:x+' %'}))),ans:String(c),exp:kSt([`Moyenne pondérée de vos équités contre chaque main de la range (bloqueurs compris) : <b>${c} %</b>.`,'Plus la range est serrée, plus elle contient de mains qui vous dominent.'])}}
 const need=pick([.35,.4,.42,.45,.48]),ok=e>=need;return{q:`<p>Vous avez <b>${hl}</b>. L’adversaire part à tapis avec « <b>${rs}</b> ». Il vous faut ${kPc(need,0)} pour payer. Payer ?</p>`,kind:'choice',choices:xS([{v:'c',l:'Payer'},{v:'f',l:'Se coucher'}]),ans:ok?'c':'f',exp:kSt([`Équité de ${hl} contre cette range : ${kPc(e,0)}.`,`${kPc(e,0)} ${ok?'≥':'&lt;'} ${kPc(need,0)} → <b>${ok?'payer':'se coucher'}</b>.`])}},
kx_bc(){const V=rint(8,30),Bl=rint(2,16),P=kRndPot(),B=kRound(P*pick(kSizes)[0]),e=Bl/(V+Bl),ev=e*(P+B)-(1-e)*B;
 return kq(kp(`River : pot <b>${P}</b>, l’adversaire mise <b>${B}</b>. Sa range : ${V} combinaisons de value, ${Bl} bluffs. Votre main ne bat que les bluffs. Espérance de payer (en jetons) ?`),ev,Math.max(1,Math.abs(ev)*.04),kSt([`Équité : ${Bl} ÷ ${V+Bl} = ${kPc(e)}.`,`EV = ${kf(e,3)} × ${P+B} − ${kf(1-e,3)} × ${B} = <b>${sg(ev,1)}</b> → ${ev>0?'payer':'se coucher'}.`]),sg(ev,1))},
kx_bcneed(){const V=rint(6,30),P=kRndPot(),[b,lab]=pick(kSizes),B=kRound(P*b),p=B/(P+2*B),n=V*p/(1-p);
 return kq(kp(`River : pot ${P}, mise adverse ${B} (${lab}). Il a <b>${V}</b> combinaisons de value. Combien de combinaisons de bluff lui faut-il, au minimum, pour que payer avec un bluff-catcher soit rentable ?`),n,Math.max(.3,n*.04),kSt([`Prix : ${B} ÷ ${P+2*B} = ${kPc(p)}.`,`Bluffs ≥ value × prix ÷ (1 − prix) = ${V} × ${kf(p,3)} ÷ ${kf(1-p,3)} = <b>${kf(n,1)}</b>.`]),kf(n,1))},
kx_mdf(){const P=kRndPot(),[b,lab]=pick(kSizes),B=kRound(P*b),m=P/(P+B),t=rint(0,1);
 if(t===0)return kqp(kp(`Pot ${P}, l’adversaire mise ${B} (${lab}). Quelle part minimale de votre range devez-vous défendre (MDF, en %) ?`),m,kSt([`MDF = ${P} ÷ (${P} + ${B}) = <b>${kPc(m)}</b>.`,`Son bluff a besoin de ${kPc(1-m)} d’abandons : vous en laissez au plus autant.`]));
 const N=rint(20,80);return kq(kp(`Pot ${P}, mise adverse ${B}. Votre range contient ${N} combinaisons. Combien devez-vous en continuer au minimum (MDF) ?`),N*m,1,kSt([`MDF = ${P} ÷ ${P+B} = ${kPc(m)}.`,`${N} × ${kf(m,3)} = <b>${kf(N*m,1)}</b> combinaisons.`]),kf(N*m,0))},
kx_bluffratio(){const [b,lab]=pick(kSizes),r=b/(1+2*b),t=rint(0,1);
 if(t===0)return kqp(kp(`Vous misez <b>${lab}</b> à la river avec une range polarisée. Quelle part de bluffs (en %) rend l’adversaire indifférent ?`),r,kSt([`Part de bluffs = b ÷ (1 + 2b) = ${kf(b,2)} ÷ ${kf(1+2*b,2)} = <b>${kPc(r)}</b>.`,'C’est exactement l’équité dont il a besoin pour payer.']));
 const V=rint(8,30),n=V*r/(1-r);return kq(kp(`Vous avez <b>${V}</b> combinaisons de value et misez ${lab}. Combien de bluffs ajouter pour être à l’équilibre ?`),n,Math.max(.4,n*.04),kSt([`Part de bluffs : ${kPc(r)}.`,`Bluffs = ${V} × ${kf(r,3)} ÷ ${kf(1-r,3)} = <b>${kf(n,1)}</b>.`]),kf(n,1))},
kx_exploit(){const T=[['bluffe beaucoup moins que l’équilibre','f','Se coucher plus souvent avec vos bluff-catchers'],['paie presque toutes les mises','v','Ne plus bluffer et miser gros pour la valeur'],['se couche trop souvent face aux mises','b','Bluffer davantage'],['bluffe beaucoup plus que l’équilibre','c','Payer plus large']];
 const [d,a]=pick(T);return kqc(kp(`Votre adversaire ${d}. Quel ajustement est le plus rentable ?`),T.map(x=>[x[1],x[2]]),a,kSt([`Contre un adversaire qui ${d} : <b>${T.find(x=>x[1]===a)[2].toLowerCase()}</b>.`,'L’équilibre protège contre un bon joueur ; contre un joueur déséquilibré, on l’exploite.']))},
kx_valuesize(){const P=100;let S;for(let k=0;k<50;k++){const a=pick([.55,.6,.65,.7,.75]),b=a-pick([.1,.15,.2]),c=b-pick([.1,.15,.2]);S=[[50,a],[100,b],[200,Math.max(.05,c)]];const ev=S.map(([x,p])=>x*p).sort((x,y)=>y-x);if(ev[0]-ev[1]>3)break}
 const ev=S.map(([x,p])=>x*p),best=ev.indexOf(Math.max(...ev));return kqc(kp(`River, pot 100, vous avez la meilleure main. Il paie une mise de 50 ${kPc(S[0][1],0)} du temps, une mise de 100 ${kPc(S[1][1],0)} du temps, une mise de 200 ${kPc(S[2][1],0)} du temps. Quelle mise rapporte le plus ?`),S.map(([x],i)=>[i,`${x}`]),best,kSt([...S.map(([x,p])=>`${x} : ${kf(p,2)} × ${x} = ${kf(x*p,1)}.`),`Meilleure mise : <b>${S[best][0]}</b>.`]))},
kx_full(){const t=rint(0,2);
 if(t===0){const D=kDealDraw(3,false),o=D.o.length,e=kP2(o),P=kRndPot(),S=kRound(P*pick([.8,1,1.5,2,2.5])),ev=e*(P+S)-(1-e)*S;
  return{q:`${kCs([['Vous',D.h],['Flop',D.b]])}${kPotQ([['Pot',P],['Tapis adverse',S]])}<p>L’adversaire, qui a une paire, part à tapis. Vos outs de quinte ou de couleur sont propres. Espérance de payer (en jetons) ?</p>`,kind:'num',ans:ev,tol:Math.max(1.5,Math.abs(ev)*.04),ansTxt:sg(ev,1),
   exp:kSt([`Outs : ${D.o.map(pkCardTxt).map(kc).join(' ')} → ${o}.`,`À tapis : deux cartes → 1 − ${47-o}/47 × ${46-o}/46 = ${kPc(e)}.`,`Prix : ${S} ÷ ${P+2*S} = ${kPc(S/(P+2*S))}.`,`EV = ${kf(e,3)} × ${P+S} − ${kf(1-e,3)} × ${S} = <b>${sg(ev,1)}</b> → ${ev>0?'payer':'se coucher'}.`])}}
 if(t===1){const D=kDealDraw(4,false),o=D.o.length,p=o/46,P=kRndPot(),B=kRound(P*pick([.5,.66,.75,1])),X=(1-p)*B/p-(P+B);
  return{q:`${kCs([['Vous',D.h],['Turn',D.b]])}${kPotQ([['Pot',P],['Mise adverse',B]])}<p>Combien faut-il gagner <b>en plus</b> à la river, en moyenne quand vous touchez, pour que payer soit rentable ?</p>`,kind:'num',ans:Math.max(0,X),tol:Math.max(3,Math.abs(X)*.05),ansTxt:kf(Math.max(0,X),0),
   exp:kSt([`Outs : ${o} (${D.o.map(pkCardTxt).map(kc).join(' ')}) → p = ${o}/46 = ${kPc(p)}.`,`Gain total nécessaire : ${kf(1-p,3)} × ${B} ÷ ${kf(p,3)} = ${kf((1-p)*B/p,1)}.`,X>0?`Moins les ${P+B} déjà au milieu : X ≥ <b>${kf(X,0)}</b>.`:'Les cotes directes suffisent : X = 0.'])}}
 const V=rint(10,28),Bl=rint(3,14),P=kRndPot(),B=kRound(P*pick(kSizes)[0]),e=Bl/(V+Bl),need=B/(P+2*B),nb=V*need/(1-need),ok=e>=need;
 return kqc(kp(`River. Pot ${P}, mise adverse ${B}. Vous comptez ${V} combinaisons de value et ${Bl} de bluff dans sa range. Avec un bluff-catcher, et en sachant qu’il vous faut au moins ${kf(nb,1)} bluffs pour payer…`),[['c','Payer'],['f','Se coucher']],ok?'c':'f',kSt([`Prix : ${kPc(need)} ; équité : ${Bl} ÷ ${V+Bl} = ${kPc(e)}.`,`Bluffs nécessaires : ${V} × ${kf(need,3)} ÷ ${kf(1-need,3)} = ${kf(nb,1)} ; il en a ${Bl}.`,`<b>${ok?'Payer':'Se coucher'}</b>${Math.abs(Bl-nb)<2?' — décision serrée : la solidité de votre lecture compte plus que le calcul.':'.'}`]))}
};
Object.assign(MG,KX);

/* ---------- quiz sans répétition : 2 échauffements, 5 approfondissements, 1 défi ---------- */
const KQX={k01:{n:['kx_conv','kx_pot','kx_potcote'],d:['kx_pot']},k02:{n:['kx_need','kx_raise','kx_multi','kx_potcote'],d:['kx_raise','kx_multi']},
 k03:{n:['kx_drawtype','kx_outsdeal','kx_dirty','kx_outsvs'],d:['kx_outsvs']},k04:{n:['kx_prob','kx_rule','kx_onetwo'],d:['kx_onetwo','kx_prob']},
 k05:{n:['kx_decide','kx_decide2','kx_cmpcote','kx_need'],d:['kx_decide2']},k06:{n:['kx_ev','kx_ev100','kx_evsign'],d:['kx_full']},
 k07:{n:['kx_impl','kx_setmine','kx_implq'],d:['kx_impl','kx_full']},k08:{n:['kx_bluff','kx_semi','kx_bluffev'],d:['kx_semi']},
 k09:{n:['kx_eqpre','kx_eqflop','kx_outsvs'],d:['kx_eqflop']},k10:{n:['kx_rangecount','kx_rangepct','kx_narrow'],d:['kx_narrow','kx_rangecount']},
 k11:{n:['kx_combo','kx_combo2','kx_vbratio'],d:['kx_combo2']},k12:{n:['kx_wavg','kx_eqrange','kx_bc'],d:['kx_eqrange']},
 k13:{n:['kx_bc','kx_bcneed','kx_eqrange','kx_full'],d:['kx_full']},k14:{n:['kx_mdf','kx_bluffratio','kx_exploit'],d:['kx_bluffratio','kx_bcneed']},
 k15:{n:['kx_full','kx_valuesize','kx_decide2','kx_semi','kx_bc','kx_impl'],d:['kx_full']}};
function kQuizBuild(x){const seen=new Set(store.get('kqSeen',[])),added=[];
 const mk=(k,lvl)=>{let q;for(let t=0;t<20;t++){q=mGen(k);if(!seen.has(pFP(q)))break}const fp=pFP(q);seen.add(fp);added.push(fp);return Object.assign({},q,{lvl})};
 const take=(pool,n)=>{const out=[];let bag=[];while(out.length<n&&pool.length){if(!bag.length)bag=xS(pool);out.push(bag.pop())}return out};
 const B=KQX[x.id]||{n:x.quiz,d:x.quiz};const warm=take([...new Set(x.quiz)],2);
 const list=[...warm.map(k=>mk(k,'Échauffement')),...take(B.n,5).map(k=>mk(k,'Approfondissement')),mk(pick(B.d),'Défi')];
 store.set('kqSeen',[...seen].slice(-600));return list}
MDRILLS.splice(MDRILLS.length-1,0,{id:'kpoker',n:'Situations de poker',d:'Cotes du pot, outs, EV, équité, ranges, bluffs : des situations toujours nouvelles, corrigées pas à pas.',g:Object.keys(KX)});

/* ---------- calculateurs intégrés aux cours ---------- */
const kNum=id=>{const v=+($('#'+id)||{}).value;return Number.isFinite(v)?Math.max(0,v):0};
const kBar=(l,p,c)=>`<div class="kbar"><span>${l}</span><div class="tr"><div class="fl" style="width:${Math.min(100,p*100)}%;${c?`background:${c}`:''}"></div></div><b>${kPc(p)}</b></div>`;
function kBind(ids,f){ids.forEach(i=>{const e=$('#'+i);if(e)e.oninput=f});f()}
function kCalcPot(){kBind(['kPoP','kPoB','kPoC'],()=>{const P=kNum('kPoP'),B=kNum('kPoB'),C=kNum('kPoC'),fin=P+B+C,n=fin?C/fin:0;const r=$('#kPoR');if(!r)return;
 r.innerHTML=`<p>Pot final si vous payez : <b>${kf(fin,1)}</b> · gain possible : <b>${kf(P+B,1)}</b> · risque : <b>${kf(C,1)}</b></p>${kBar('Équité nécessaire',n)}<p class="note">Cote du pot : ${C?kf((P+B)/C,2):'–'} contre 1. Si vos chances de gagner dépassent ${kPc(n)}, payer rapporte à long terme.</p>`})}
function kCalcOuts(){kBind(['kOuN'],()=>{const o=+($('#kOuN')||{}).value||9;const v=$('#kOuV');if(v)v.textContent=o;const r=$('#kOuR');if(!r)return;
 r.innerHTML=`${kBar('Flop → turn (1 carte sur 47)',o/47)}${kBar('Turn → river (1 carte sur 46)',o/46)}${kBar('Flop → river (2 cartes, à tapis)',kP2(o),'var(--ok)')}<p class="note">Règle du 2 : ${2*o} % · règle du 4 : ${4*o} %${o>8?` (corrigée : ${4*o-(o-8)} %)`:''} · cote au turn : ${kf((46-o)/o,1)} contre 1.</p>`})}
function kCalcDecide(){kBind(['kDeP','kDeB','kDeO','kDeS'],()=>{const P=kNum('kDeP'),B=kNum('kDeB'),o=Math.min(25,Math.round(kNum('kDeO'))),s=($('#kDeS')||{}).value||'t';const r=$('#kDeR');if(!r)return;
 const ch=s==='t'?o/46:s==='f1'?o/47:kP2(o),need=P+2*B?B/(P+2*B):0,ev=ch*(P+B)-(1-ch)*B,X=ch>0?(1-ch)*B/ch-(P+B):Infinity,d=ch-need;
 r.innerHTML=`${kBar('Prix (équité nécessaire)',need,'var(--bad)')}${kBar('Vos chances',ch,'var(--ok)')}<p><b class="${d>=0?'pos':'neg'}">${Math.abs(d)<.02?'Décision serrée : les ajustements (gains futurs, outs sales) tranchent.':d>0?'Payer est rentable.':'Payer n’est pas rentable sur les cotes directes.'}</b> EV(payer) = ${sg(ev,1)}${s!=='f2'&&X>0?` · gain futur nécessaire pour compenser : ${Number.isFinite(X)?kf(X,0):'∞'}`:''}.</p>`})}
function kCalcEV(){kBind(['kEvP','kEvB','kEvE'],()=>{const P=kNum('kEvP'),B=kNum('kEvB'),e=Math.min(100,kNum('kEvE'))/100,ev=e*(P+B)-(1-e)*B;const r=$('#kEvR');if(!r)return;
 r.innerHTML=`<p>EV(payer) = ${kf(e,3)} × ${kf(P+B,0)} − ${kf(1-e,3)} × ${kf(B,0)} = <b class="${ev>=0?'pos':'neg'}">${sg(ev,1)}</b></p><p class="note">Sur 100 fois : ${kf(100*e,1)} victoires (+${kf(100*e*(P+B),0)}) et ${kf(100*(1-e),1)} défaites (−${kf(100*(1-e)*B,0)}) → ${sg(100*ev,0)}. Seuil : ${kPc(P+2*B?B/(P+2*B):0)}.</p>`})}

/* ---------- navigation : ouvrir un chapitre ou un outil ---------- */
function kNav(h){
 if(h.startsWith('kmath:')){const id=h.slice(6);mSwitch('poker');const lv=KCOURS.findIndex(l=>l.L.some(x=>x.id===id));if(lv>=0){MM.lv=lv;MM.cur=id}if(location.hash==='#maths')mShow();else location.hash='#maths';scrollTo(0,0);return true}
 if(h.startsWith('pktool:')){if(!PK.cfg)pkCfgLoad();PK.view='tools';PK.tool=h.slice(7);if(location.hash==='#poker')pkShow();else location.hash='#poker';scrollTo(0,0);return true}
 return false}
/* liens depuis les leçons de poker existantes */
(()=>{const add=(id,l)=>{for(const g of LEARN.p)for(const x of g.L)if(x.id===id){x.go=[...(x.go||[]),...l]}};
 add('p21',[['Cours détaillé : les cotes du pot','kmath:k02'],['Comparer pour décider','kmath:k05']]);add('p22',[['Cours détaillé : compter ses outs','kmath:k03'],['Des outs à la probabilité','kmath:k04']]);
 add('p25',[['Cours détaillé : EV d’un bluff','kmath:k08']]);add('p31',[['Cours détaillé : penser en ranges','kmath:k10'],['Équité contre une range','kmath:k12']]);
 add('p32',[['Cours détaillé : combinatoire et bloqueurs','kmath:k11']]);add('p33',[['Cours détaillé : MDF et bluffs','kmath:k14']]);
 for(const l of MCOURS)for(const x of l.L){if(x.id==='m24')x.go=[...(x.go||[]),['Cours détaillé : outs et probabilités','kmath:k03']];if(x.id==='m43')x.go=[...(x.go||[]),['Cours détaillé : équité contre une range','kmath:k12']];if(x.id==='m46')x.go=[...(x.go||[]),['Maths du poker : mains commentées','kmath:k15']]}})();
