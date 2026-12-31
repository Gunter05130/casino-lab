/* ===================================================================
   COURS DE POKER : 21 leçons
   =================================================================== */
const pV=(h,b,o={})=>`<div class="yrow ybj"><div><b>${o.v||'Vos cartes'}</b>${pkH(h)}</div>${b?`<div><b>${o.b||'Cartes communes'}</b>${pkH(b)}</div>`:''}</div>${o.t?`<p>${o.t}</p>`:''}`;
const pDuel=(a,b,bd,ta,tb,c)=>`<div class="yrow ybj"><div><b>Vous</b>${pkH(a)}<p>${ta}</p></div><div><b>Adversaire</b>${pkH(b)}<p>${tb}</p></div><div><b>Cartes communes</b>${pkH(bd)}${c?`<p>${c}</p>`:''}</div></div>`;
/* la table vue de dessus, avec les six places */
function pTa(hl,cap){const S=[['BTN','Bouton',290,262],['SB','Petite blinde',112,262],['BB','Grosse blinde',44,150],['UTG','UTG',112,40],['HJ','HJ',290,40],['CO','CO',356,150]];
  return yFig(`<svg class="yco" viewBox="0 0 400 304" role="img" aria-label="Les six places de la table"><ellipse cx="200" cy="150" rx="150" ry="98" fill="#115a3e" stroke="#c28a00" stroke-width="5"/>${S.map(([k,n,x,y])=>{const on=!hl||hl.includes(k);return`<circle cx="${x}" cy="${y}" r="29" fill="${on?'#17261e':'#d8d2bf'}" stroke="#f4efe1" stroke-width="4"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="800" fill="${on?'#e8c55e':'#56665c'}">${k}</text>`}).join('')}<circle cx="262" cy="214" r="14" fill="#fff"/><text x="262" y="220" text-anchor="middle" font-size="16" font-weight="800" fill="#17261e">D</text><path d="M205 236 A 95 62 0 0 1 112 176" fill="none" stroke="#e8c55e" stroke-width="3" marker-end="url(#pfl)"/><defs><marker id="pfl" markerWidth="9" markerHeight="9" refX="5" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#e8c55e"/></marker></defs><text x="200" y="146" text-anchor="middle" font-size="17" fill="#f4efe1">sens du jeu :</text><text x="200" y="168" text-anchor="middle" font-size="17" fill="#f4efe1">vers la gauche</text></svg>`,cap)}
const pGr=(v,t)=>yFig(pkGrid(pkWCol(pkChart(v),'#2c7a50')),t);
const PCAT=['une carte haute','une paire','une double paire','un brelan','une quinte','une couleur','un full','un carré','une quinte flush'];
/* les dix combinaisons, de la plus forte à la plus faible */
const pHands=()=>`<ol class="yhd">${PKHANDS.map(([n,c,f])=>`<li><b>${n}</b><span>${f}</span>${pkH(c)}</li>`).join('')}</ol><p class="note">Le pourcentage : combien de fois on finit avec cette main, sur sept cartes.</p>`;
/* générateurs */
function pqCat(){let h,b,c;for(let k=0;k<200;k++){const d=pkDeal(7);h=d.slice(0,2);b=d.slice(2);c=pkEval7(h,b)>>20;if(c>=2||Math.random()<.12)break}const w=mix(PCAT.map((_,i)=>i).filter(i=>i!==c&&Math.abs(i-c)<=3)).slice(0,3);
  return Qc(`<p>Quelle est votre meilleure main ?</p><div class="yrow ybj"><div><b>Vous</b><div class="cards pkmini">${pkCardsH(h)}</div></div><div><b>Cartes communes</b><div class="cards pkmini">${pkCardsH(b)}</div></div></div>`,PCAT[c],w.map(i=>PCAT[i]),`${pkName(pkEval7(h,b))}. On prend les cinq meilleures cartes parmi les sept.`,1)}
function pqRank(){const a=rint(0,7),b=rint(a+1,8);return Qc('Laquelle est la plus forte ?',PCAT[b],[PCAT[a]],`Ordre : ${PCAT.slice(1).map(x=>x.replace(/^une? /,'')).join(', ')}.`,1)}
function pqBB(){const bb=pick([2,5,10]),n=pick([20,40,50,80,100,150]);return Qn(`<p>Blindes ${bb/2===2.5?'2':fm(bb/2,0)} / ${bb}. Vous avez <b>${n*bb}</b> jetons. Combien de BB cela fait-il ?</p>`,n,`${n*bb} ÷ ${bb} = <b>${n} BB</b>.`,0,1)}
function pqFrac(){const P=pick([40,60,80,100,120,200]),[t,f]=pick([['un tiers',1/3],['la moitié',.5],['les deux tiers',2/3],['les trois quarts',.75],['la totalité',1]]),v=P*f;return Qn(`<p>Le pot est de <b>${P}</b>. Vous voulez miser <b>${t}</b> du pot. Combien ? (à 3 jetons près)</p>`,v,`${P} × ${fm(f,2)} ≈ <b>${fm(v,0)}</b>.`,3,2)}
function pqMinR(){const bb=2,a=pick([5,6,7,8,10,12]);return Qn(`<p>Blindes 1 / 2. Un joueur relance à <b>${a}</b>. Quelle est la plus petite sur-relance permise (total) ?</p>`,2*a-bb,`Il a ajouté ${a} − 2 = ${a-bb}. Il faut ajouter au moins autant : ${a} + ${a-bb} = <b>${2*a-bb}</b>.`,0,3)}
function pqSide(){const a=pick([20,30,50,80]),m=pick([100,150,200]);return Qn(`<p>A est à tapis pour <b>${a}</b>. B et C mettent chacun <b>${m}</b>. Quel montant A peut-il gagner au maximum (sa mise comprise) ?</p>`,3*a,`A ne peut prendre que ${a} à chacun : 3 × ${a} = <b>${3*a}</b>. Le reste, 2 × ${m-a} = ${2*(m-a)}, se joue entre B et C.`,0,3)}
function pqNeedFold(){const P=pick([60,90,100,120,200]),f=pick([1/3,.5,1,2]),b=P*f;return Qn(`<p>Pot ${P}, vous bluffez <b>${fm(b,0)}</b> sans aucune chance de gagner si l’on vous paie. Quel pourcentage d’abandons vous faut-il ? (à 3 près)</p>`,b/(P+b)*100,`${fm(b,0)} ÷ (${P} + ${fm(b,0)}) = <b>${fm(b/(P+b)*100,0)} %</b>.`,3,3)}
function pqFlopSet(){const n=pick([10,20,50,100]);return Qn(`<p>Vous voyez <b>${n}</b> flops avec une petite paire. Combien de brelans (ou mieux) espérez-vous, environ ?</p>`,n*.118,`11,8 % des flops, soit 1 sur 8,5 : ${n} × 0,118 ≈ <b>${fm(n*.118,1)}</b>.`,Math.max(.6,n*.02))}
const pS=(q,h,b,r,w,e,p)=>()=>Qc(`<p>${q}</p>${pV(h,b)}`,r,w,e,p);

LEARN.p=[
{n:'Débutant',d:'Les règles, le vocabulaire et les premières bonnes habitudes',L:[

{id:'p11',t:'Le but du jeu',min:6,lead:'Au poker, vous ne jouez pas contre le casino. Vous jouez contre les autres joueurs, et c’est ce qui change tout : ici, bien jouer peut rapporter.',
 obj:['Expliquer les deux façons de gagner un coup.','Former une main de cinq cartes parmi sept.','Dire pourquoi un bon joueur peut gagner sur la durée.'],
 s:()=>[
 ['Un coup, c’est un tas de jetons à prendre',yP('Tout au long du coup, les joueurs mettent des jetons au milieu de la table : c’est le <b>pot</b>. À la fin, un joueur le ramasse. Il n’y a que deux façons de l’obtenir :')
  +yRow(['Avoir la meilleure main',yP('On montre les cartes, la plus forte combinaison gagne.')],['Rester le dernier',yP('Vous misez, et tous les autres abandonnent. Vous gagnez <b>sans montrer vos cartes</b>.')])
  +yWhy('Ce que cela implique',yP('À la roulette, vous attendez un résultat. Ici, vous pouvez gagner avec de mauvaises cartes si l’adversaire croit que vous en avez de bonnes. Miser est une façon de parler, et parfois de mentir.'))],
 ['Deux cartes à vous, cinq pour tous',yP('La variante la plus jouée, celle de l’application, s’appelle <b>Texas Hold’em No-Limit</b>. Vous recevez deux cartes que vous seul voyez. Cinq cartes sont ensuite posées au milieu, visibles de tous : on les appelle les <b>cartes communes</b>, ou le <b>board</b>.')
  +pV('Ah Kh','Qh Jh 4c 9s Th')
  +yP('Votre main est la meilleure combinaison de <b>cinq</b> cartes parmi ces sept. Ici : as, roi, dame, valet et 10 de cœur. C’est la plus belle main du jeu. Le 4 et le 9 ne servent à rien, on les oublie.')],
 ['Et si nous avons les mêmes cartes ?',yP('Les cartes communes appartiennent à tout le monde. Seules vos deux cartes font la différence.')
  +pDuel('Ac 7d','Kc 7s','7h 9d 2c 4s Jh','paire de 7, as','paire de 7, roi','Les deux ont une paire de 7')
  +yP('Même paire ! On regarde alors la carte la plus haute à côté : votre as bat son roi. Cette carte qui départage s’appelle le <b>kicker</b>. Vous allez la rencontrer sans cesse.')],
 ['Où est l’argent ?',yP('Le casino ne joue pas. Il prélève une petite part de chaque pot, souvent autour de 5 % avec un maximum : c’est le <b>rake</b>. Le reste passe des joueurs qui se trompent souvent vers ceux qui se trompent moins.')
  +yTwo(['Roulette','avantage au casino','aucune décision ne le change','bad'],['Poker','avantage au meilleur joueur','à condition de battre aussi le rake']) +yP('Dans l’application, l’argent est fictif et il n’y a pas de rake.')]],
 tb:{l:[['Regardez vos deux cartes une seule fois','Mémorisez-les. Les regarder à nouveau donne des indices aux autres.'],['Cherchez vos cinq meilleures cartes','Parmi sept, pas plus.'],['Demandez-vous toujours','Est-ce que je veux gagner en montrant ma main, ou en les faisant partir ?']]},
 err:[['Croire qu’il faut utiliser ses deux cartes.','Non : on peut en utiliser deux, une, ou aucune. Si le board seul est la meilleure main, tout le monde partage.'],['Attendre seulement de bonnes cartes.','Beaucoup de coups se gagnent sans montrer sa main.']],
 coeur:[['Le pot','Les jetons au milieu'],['Le board','Les 5 cartes communes'],['Ma main','Les 5 meilleures cartes sur 7'],['Le kicker','La carte qui départage'],['Gagner','Meilleure main, ou dernier resté']],
 comp:['Le poker récompense les décisions, pas seulement les cartes.'],
 nx:'« Meilleure combinaison » : encore faut-il savoir laquelle bat laquelle.',
 quiz:{1:[Qc('Contre qui jouez-vous ?','Les autres joueurs',['Le casino','Le donneur'],'Le casino organise et prélève sa part.',4),Qc('Combien de cartes forment votre main finale ?','5',['2','7'],'Les cinq meilleures parmi sept.',2),Qc('Tous les adversaires abandonnent. Que gagnez-vous ?','Tout le pot, sans montrer',['Rien','La moitié du pot'],'C’est la deuxième façon de gagner.',1)],
  2:[()=>Qc(`<p>Qui gagne ?</p>${pDuel('Kd 9c','Kh Qs','Ks 5d 3c 8h 2s','','')}`,'L’adversaire',['Vous','Partage'],'Deux paires de rois. À côté : dame contre 9. Son kicker est meilleur.',3),pqCat,Qc('Les cinq cartes communes forment la meilleure main possible pour vous et votre adversaire.','Partage du pot',['Le premier à miser gagne','Le casino garde le pot'],'Vous avez tous les deux les mêmes cinq cartes.',2),Qc('Avec 5 % de rake, un pot de 80 vous laisse…','76',['75','80','84'],'80 × 5 % = 4.',4)],
  3:[()=>Qc(`<p>Qui gagne ?</p>${pDuel('Ac 3d','Ah 9s','As Kd Qh Jc 7d','','')}`,'Partage',['Vous','L’adversaire'],'Chacun prend A A K Q J : cinq cartes. Ni le 3 ni le 9 n’entrent dans la main.',3),Qc('Deux joueurs de force identique jouent longtemps l’un contre l’autre, avec rake. À la fin…','les deux perdent un peu',['les deux sont à zéro','le plus chanceux garde tout'],'Personne n’a d’avantage, mais le rake est prélevé sur chaque pot.',4)]},go:[['Voir la table','#poker']]},

{id:'p12',t:'Le classement des mains',min:8,need:[['p11','Cinq cartes sur sept']],lead:'Dix combinaisons, un seul principe : plus c’est rare, plus c’est fort.',
 obj:['Réciter le classement sans hésiter.','Départager deux mains de même sorte.','Lire votre main sur un board, en une seconde.'],
 s:()=>[
 ['De la plus forte à la plus faible',pHands()
  +yWhy('Pourquoi la couleur bat la quinte',yP('Parce qu’elle est plus rare : 3,0 % contre 4,6 % sur sept cartes. Tout l’ordre vient de là. En cas de doute, demandez-vous laquelle des deux on voit le moins souvent.'))],
 ['Les retenir facilement',yQs([['Les familles de cartes identiques','Paire, double paire, brelan (3), full (3 + 2), carré (4). Plus il y a de cartes identiques, plus c’est fort.'],['Les cartes qui se suivent','Quinte : 5 cartes de suite, couleurs mélangées. L’as peut être tout en haut (10 V D R A) ou tout en bas (A 2 3 4 5), jamais au milieu.'],['Les cartes de même couleur','Couleur : 5 cartes du même signe, dans n’importe quel ordre.']])
  +yOp('paire < double paire < brelan < quinte < couleur < full < carré','au-dessus : la quinte flush, une quinte d’une seule couleur')],
 ['Même sorte de main : qui gagne ?',yDef([['Deux paires','La plus haute paire d’abord, puis la seconde, puis le kicker.'],['Deux quintes','Celle qui monte le plus haut.'],['Deux couleurs','La carte la plus haute de la couleur, puis la suivante.'],['Deux fulls','Le brelan le plus haut.']])
  +yP('Les signes n’ont aucune valeur : une couleur à cœur ne bat pas une couleur à pique. Si les cinq cartes sont de même hauteur, on partage.')
  +pDuel('Ks 4s','Ah 9s','Qs 8s 2s 9d 9c','couleur au roi','brelan de 9','Trois piques')
  +yP('Votre couleur gagne. Mais voyez la paire de 9 au milieu : s’il avait eu dame-9 au lieu de as-9, il aurait un full (trois 9 et deux dames), et vous perdriez.')],
 ['Lire un board dangereux',yP('Habituez-vous à regarder ce que <b>les autres</b> peuvent avoir :')
  +yTb(['Le board montre','Attention à'],[['Une paire','full et carré possibles'],['3 cartes du même signe','couleur possible'],['3 cartes proches (8 9 V)','quinte possible']])]],
 tb:{l:[['Trois cartes du même signe au milieu ?','Une couleur est possible.'],['Une paire au milieu ?','Un full est possible.'],['Trois cartes proches ?','Une quinte est possible.'],['Rien de tout cela ?','Alors la meilleure main possible est un brelan.']],ex:yP('Ces trois questions prennent deux secondes. Elles évitent l’erreur la plus chère : payer un gros pot avec une main battue par un full qu’on n’avait pas vu.')},
 err:[['Croire que « deux paires » contient trois paires.','Une main a cinq cartes : la troisième paire ne compte pas.'],['Compter une quinte R A 2 3 4.','L’as est en haut ou en bas, il ne fait pas le pont.']],
 coeur:[['L’ordre','Paire, double paire, brelan, quinte, couleur, full, carré, quinte flush'],['Full','Brelan + paire'],['Quinte contre couleur','La couleur gagne'],['Couleur contre full','Le full gagne'],['Les signes départagent ?','Jamais']],
 comp:['L’ordre suit la rareté.','Un board pairé rend le full possible.'],sans:['Les pourcentages exacts de chaque main.'],
 nx:'Avant de distribuer, il faut qu’il y ait quelque chose à gagner. C’est le rôle des blindes.',
 quiz:{1:[pqRank,pqRank,pqCat],2:[pqCat,pqCat,pkQ('winner'),pkQ('winner'),()=>Qc(`<p>Quelle main bat toutes les autres sur ce board ?</p>${pkH('Kd 9s 9h 5c 2d')}`,'le carré de 9',['la couleur','la quinte','le full aux rois'],'Une paire au milieu : full et carré sont possibles. Il n’y a ni trois cartes d’un même signe, ni trois cartes proches.',4)],
  3:[pkQ('winner'),()=>Qc(`<p>Qui gagne ?</p>${pDuel('Jc Js','Qd 8d','Jd 8h 8c 3s Qh','','')}`,'Vous',['L’adversaire','Partage'],'Vous : valets par les 8 (J J J 8 8). Lui : 8 par les dames (8 8 8 Q Q). Le brelan le plus haut gagne.',3),()=>Qc(`<p>Qui gagne ?</p>${pDuel('Ad 2c','6s Kh','3h 4d 5c 9s 9h','','')}`,'Vous',['L’adversaire','Partage'],'A 2 3 4 5 : quinte au 5, l’as compte en bas. Lui n’a que la paire de 9 du board.',2)]},go:[['Fiche : les mains','tuto:pkhands']]},

{id:'p13',t:'Les blindes, le bouton, les places',min:8,need:[['p11','Le pot']],lead:'Où l’on est assis compte autant que ce que l’on a en main. Pour comprendre pourquoi, il faut savoir qui parle quand.',
 obj:['Placer les blindes et le bouton.','Dire qui parle en premier et en dernier, à chaque tour.','Expliquer pourquoi parler en dernier est un avantage.'],
 s:()=>[
 ['Des jetons obligatoires',yP('Si personne n’était forcé de miser, tout le monde attendrait deux as. Deux joueurs déposent donc une mise obligatoire avant de voir leurs cartes : la <b>petite blinde</b> et la <b>grosse blinde</b>, qui vaut le double.')
  +yP('« Blindes 1 / 2 » signifie : petite blinde 1 jeton, grosse blinde 2 jetons. La grosse blinde s’écrit <b>BB</b> (de l’anglais « big blind »), la petite <b>SB</b> (« small blind »).')],
 ['Le bouton tourne',pTa(null,'Le jeton D marque le bouton. La petite blinde est à sa gauche, la grosse blinde juste après.')
  +yP('Le jeton marqué D, le <b>bouton</b>, désigne le donneur. À chaque coup, il avance d’une place vers la gauche : chacun paie donc les blindes à tour de rôle.')
  +yDef([['UTG','« Under the gun », sous le feu : le premier à parler au début. La pire place.'],['HJ, CO','« Hijack » et « cutoff » : les deux places avant le bouton.'],['BTN','Le bouton : la meilleure place.'],['SB, BB','Les blindes : elles ont déjà payé, mais parlent en premier ensuite.']])],
 ['Qui parle quand ?',yTb(['Moment','Premier','Dernier'],[['Avant les cartes communes','UTG','la grosse blinde'],['Ensuite, à chaque tour','le premier à gauche du bouton','<b>le bouton</b>']])
  +yP('Le bouton parle en dernier trois fois sur quatre dans un coup. On dit qu’il « a la <b>position</b> ».')
  +yWhy('Pourquoi c’est si précieux',yP('Imaginez un achat où tous les autres annoncent leur prix avant vous. Parler en dernier, c’est cela : vous savez déjà qui est faible, qui est fort, et combien cela coûte. Avec les mêmes cartes, on gagne plus au bouton que partout ailleurs.'))],
 ['À deux joueurs',yP('En tête-à-tête, une exception : le bouton est aussi la petite blinde. Il parle en premier avant les cartes communes, puis en dernier.')]],
 tb:{l:[['Où est le jeton D ?','Repérez-le avant de regarder vos cartes.'],['Combien de joueurs parleront après moi ?','Peu : je peux jouer plus de mains. Beaucoup : prudence.'],['Est-ce mon tour de payer ?','Posez votre blinde sans attendre qu’on la réclame.']]},
 err:[['Jouer pareil à toutes les places.','La même main peut être bonne au bouton et mauvaise en UTG.'],['Défendre sa blinde « parce que l’argent est à moi ».','Une fois posé, cet argent appartient au pot. Il ne vous appartient plus.']],
 coeur:[['SB, BB','Petite et grosse blinde'],['BB vaut','2 × SB'],['Bouton','Parle en dernier : meilleure place'],['UTG','Parle en premier : pire place'],['Ordre des places','UTG, HJ, CO, BTN, SB, BB']],
 comp:['Parler en dernier, c’est décider avec plus d’informations.'],
 nx:'Chacun a sa place et ses deux cartes. Suivons maintenant un coup, du début à la fin.',
 quiz:{1:[Qc('Blindes 5 / 10. La grosse blinde vaut…','10',['5','15'],'Le double de la petite.',1),Qc('Quelle est la meilleure place ?','Le bouton',['UTG','La petite blinde'],'Il parle en dernier après les cartes communes.',3),Qc('Où se trouve la petite blinde ?','Juste à gauche du bouton',['Juste à droite du bouton','En face'],'Puis vient la grosse blinde.',2)],
  2:[Qc('Avant les cartes communes, qui parle en premier à six joueurs ?','UTG',['Le bouton','La petite blinde'],'Les blindes ont déjà misé : c’est le joueur suivant.',3),Qc('Le bouton abandonne. Après les cartes communes, qui parle en dernier parmi HJ, CO et BB ?','CO',['HJ','BB'],'Le joueur encore présent le plus proche du bouton, à sa droite.',3),Qc('Au coup suivant, la grosse blinde devient…','petite blinde',['bouton','UTG'],'Le bouton avance d’un cran, chacun recule d’une place par rapport à lui.',2),Qc('Six joueurs, blindes 1 / 2. Combien coûtent les blindes sur un tour complet ?','3',['2','6','12'],'On paie une fois 1 et une fois 2 en six coups.',1)],
  3:[Qc('En tête-à-tête, qui parle en dernier après les cartes communes ?','Le bouton (petite blinde)',['La grosse blinde'],'Le bouton garde sa position à tous les tours sauf le premier.',4),Qc('Vous êtes SB, un adversaire est au bouton. Pendant tout le coup, vous…','parlez avant lui après les cartes communes',['parlez après lui à chaque tour'],'La petite blinde est « hors de position » : c’est pour cela qu’on y joue peu de mains.',3)]},go:[['Fiche : la position','tuto:pkpos']]},

{id:'p15',t:'Un coup, du début à la fin',min:8,need:[['p13','Les blindes et l’ordre de parole']],lead:'Quatre tours de mise, cinq cartes révélées en trois fois. Suivons un vrai coup, jeton par jeton.',
 obj:['Nommer les quatre moments d’un coup.','Suivre la taille du pot au fil des mises.','Savoir quand on montre ses cartes.'],
 s:()=>[
 ['Les quatre moments',ySt([['Préflop','vos 2 cartes','Un premier tour de mise.'],['Flop','3 cartes communes','Un deuxième tour. C’est le grand tournant : vous voyez 5 cartes sur 7.'],['Turn','1 carte de plus','Un troisième tour, souvent avec des mises plus grosses.'],['River','la dernière carte','Dernier tour. Votre main ne changera plus.'],['Abattage','on montre','S’il reste au moins deux joueurs, la meilleure main gagne.']])
  +yP('Un coup peut s’arrêter à tout moment, dès qu’il ne reste qu’un joueur. C’est même le cas le plus fréquent.')],
 ['Un exemple complet',yP('Blindes 1 / 2. Vous êtes au bouton avec roi-dame de pique. Tous abandonnent jusqu’à vous.')
  +ySt([['Préflop','vous montez à 5','La petite blinde abandonne, la grosse blinde paie. Pot : 5 + 5 + 1 = <b>11</b>.'],['Flop',pkH('Ks 8h 3c'),'Vous avez une paire de rois. L’adversaire passe. Vous misez 5, il paie. Pot : <b>21</b>.'],['Turn',pkH('5d'),'Il passe. Vous misez 14, il paie. Pot : <b>49</b>.'],['River',pkH('2s'),'Il passe. Vous misez 25, il paie. Pot : <b>99</b>.'],['Abattage','roi-dame contre roi-10','Même paire de rois : votre dame bat son 10. Vous ramassez 99, dont 49 étaient à vous.']])
  +yWhy('Regardez la taille du pot',yP('11, 21, 49, 99 : il double presque à chaque tour. Une petite erreur préflop devient chère à la river. C’est la raison pour laquelle les bons joueurs sont si exigeants au départ.'))],
 ['Quand finit un tour de mise ?',yP('Quand tous les joueurs encore présents ont mis <b>la même somme</b>, ou ont passé. Si quelqu’un augmente, chacun doit à nouveau répondre.')]],
 tb:{l:[['Annoncez le moment dans votre tête','« Flop, pot 11 ». Suivre le pot dès le début évite de le recompter à la river.'],['Attendez votre tour','Agir trop tôt donne une information gratuite, et énerve la table.'],['À l’abattage','Posez vos deux cartes face visible. Ne les jetez jamais avant qu’on vous donne le pot.']]},
 err:[['Croire que la mise est récupérée en abandonnant.','Tout jeton posé reste au milieu.'],['Oublier les blindes dans le pot.','La petite blinde qui abandonne laisse 1 : 5 + 5 + 1.']],
 coeur:[['Flop','3 cartes'],['Turn','4e carte'],['River','5e carte'],['Tours de mise','4 au maximum'],['Fin d’un tour','Mises égales, ou tout le monde a passé']],
 comp:['Le pot grossit très vite : les décisions du début pèsent lourd.'],
 nx:'« Passe », « paie », « monte » : voyons les cinq gestes exacts, et la règle de la relance minimale.',
 quiz:{1:[Qc('Combien de cartes au flop ?','3',['1','5'],'Puis une au turn, une à la river.',1),Qc('Quel est le dernier tour de mise ?','La river',['Le turn','Le flop'],'Après la cinquième carte commune.',1),pqCat],
  2:[()=>{const r=pick([5,6,7]);return Qn(`<p>Blindes 1 / 2. Le bouton monte à ${r}, la petite blinde abandonne, la grosse blinde paie. Pot au flop ?</p>`,2*r+1,`${r} + ${r} + 1 = <b>${2*r+1}</b>.`,0,2)},()=>{const P=pick([11,20,30]),b=pick([5,10,15]);return Qn(`<p>Pot de ${P} au flop. Un joueur mise ${b}, un autre paie. Pot au turn ?</p>`,P+2*b,`${P} + ${b} + ${b} = <b>${P+2*b}</b>.`,0,2)},pkQ('winner'),Qc('Au flop, tous les joueurs passent. Que se passe-t-il ?','On distribue le turn',['Le coup est annulé','On montre les cartes'],'Personne n’a misé : on continue gratuitement.',3)],
  3:[Qn('Pot 20 au flop. Chaque tour, un joueur mise la moitié du pot et l’autre paie. Quel est le pot final après la river ?',160,'20 → 40 → 80 → 160. Miser la moitié et être payé double le pot.',0,2),pkQ('winner')]}},

{id:'p14',t:'Parler : checker, miser, payer, relancer, se coucher',min:8,need:[['p15','Les tours de mise']],lead:'Cinq actions, et deux ou trois règles que tout le monde découvre à ses dépens la première fois à une vraie table.',
 obj:['Choisir l’action permise dans chaque situation.','Calculer une relance minimale.','Éviter les fautes d’étiquette qui coûtent des jetons.'],
 s:()=>[
 ['Personne n’a misé',yDef([['Checker','Passer son tour sans payer. On reste dans le coup.'],['Miser','Mettre des jetons le premier, au moins une grosse blinde.']])+yP('Ne vous couchez jamais quand vous pouvez checker : voir la suite est gratuit.')],
 ['Quelqu’un a misé',yDef([['Se coucher','« Fold » : vous rendez vos cartes. Vous perdez ce que vous avez déjà mis, rien de plus.'],['Payer','« Call », suivre : vous mettez la même somme.'],['Relancer','« Raise » : vous mettez davantage, et les autres doivent répondre.'],['Tapis','« All-in » : vous misez tous vos jetons.']])],
 ['La relance minimale',yOp('la nouvelle relance ajoute au moins autant que la précédente')
  +ySt([['Blindes 1 / 2','la mise en cours est 2'],['Un joueur relance à 6','il a ajouté 4','6 − 2 = 4.'],['Vous voulez sur-relancer','au moins 6 + 4 = 10','Vous pouvez mettre plus, jusqu’à tout votre tapis.']])
  +yP('En pratique, on relance bien au-dessus de ce minimum : environ <b>trois fois</b> la relance adverse.')],
 ['Les noms des relances',yP('Avant le flop, on compte les mises. La grosse blinde est la première. La première relance est la deuxième mise ; relancer par-dessus est la troisième, d’où le nom <b>3-bet</b>. Ensuite vient le 4-bet.')
  +yTb(['Action','Nom','Exemple'],[['Grosse blinde','1re mise','2'],['Première relance','ouverture, ou « open »','5'],['Sur-relance','3-bet','16'],['Encore','4-bet','38']])
  +yP('Payer juste la grosse blinde sans relancer s’appelle <b>limper</b>. On verra pourquoi c’est rarement bon.')]],
 tb:{t:'À une vraie table',l:[['Parlez avant de toucher vos jetons','« Relance à 15 » : votre parole vous engage et évite tout malentendu.'],['Un seul jeton de grosse valeur sans parler ?','C’est un simple « payer ». Pour relancer, il faut l’annoncer.'],['Un seul mouvement','Poser des jetons en deux fois (« string bet ») n’est pas permis : seul le premier compte.'],['Checker','Tapotez la table.'],['Ne commentez pas le coup','Surtout si vous n’y êtes plus.']]},
 err:[['Se coucher sans mise à payer.','Checkez : c’est gratuit.'],['Dire « je paie… et je relance ».','« Je paie » vous engage déjà. La relance sera refusée.']],
 coeur:[['Checker','Possible seulement sans mise'],['Relance minimale','Ajouter autant que la précédente'],['3-bet','Relancer une relance'],['Limper','Payer juste la BB'],['Relance usuelle','3 × la mise adverse']],
 comp:['Se coucher coûte zéro jeton de plus.'],
 nx:'5, 16, 38 jetons : c’est beaucoup ou peu ? Tout dépend des blindes. Il est temps d’apprendre à compter comme les joueurs.',
 quiz:{1:[Qc('Personne n’a misé et votre main est mauvaise.','Checker',['Se coucher','Relancer'],'Gratuit : aucune raison d’abandonner.',1),Qc('Un joueur mise 10. Pouvez-vous checker ?','Non',['Oui'],'Il faut payer, relancer ou se coucher.',2),Qc('« Fold » veut dire…','se coucher',['payer','relancer'],'On rend ses cartes.',2)],
  2:[pqMinR,pqMinR,Qc('Sans rien dire, vous posez un seul jeton de 25 devant une mise de 10.','Vous payez 10',['Vous relancez à 25','C’est interdit'],'Un seul gros jeton sans annonce vaut « payer ».',3),Qc('Blindes 1 / 2. Ouverture à 5, puis relance à 16. Comment appelle-t-on ce 16 ?','un 3-bet',['un 4-bet','un limp'],'1re mise : la blinde ; 2e : 5 ; 3e : 16.',4)],
  3:[Qn('Blindes 5 / 10. Ouverture à 25, 3-bet à 80. Plus petit 4-bet permis ?',135,'Il a ajouté 80 − 25 = 55. 80 + 55 = 135.',0,3),Qc('Au flop, le pot est de 30. Un joueur mise 10, un autre relance à 30. Plus petite sur-relance ?','50',['40','60'],'La relance a ajouté 20 : 30 + 20 = 50.',3)]}},

{id:'p18',t:'Compter en BB et en pots, et les tapis',min:9,need:[['p13','BB : la grosse blinde'],['p14','Miser et relancer']],lead:'« J’ouvre à 2,5 BB, il me reste 97 BB. » Les joueurs ne parlent presque jamais en euros. Voici pourquoi, et comment faire.',
 obj:['Convertir n’importe quelle somme en BB.','Exprimer une mise en part du pot.','Partager un pot quand un joueur est à tapis.'],
 s:()=>[
 ['La BB, l’unité de mesure',yP('200 jetons, est-ce un gros tapis ? Avec des blindes 1 / 2, oui : 100 grosses blindes. Avec 50 / 100, non : deux coups et c’est fini. On divise donc tout par la grosse blinde.')
  +yOp('nombre de BB = jetons ÷ grosse blinde','200 ÷ 2 = 100 BB. 200 ÷ 100 = 2 BB')
  +yWhy('L’intérêt',yP('Un conseil donné en BB marche à toutes les tables. « Ouvrez à 2,5 BB » veut dire 5 jetons en 1 / 2, et 25 jetons en 5 / 10. Vous n’apprenez la règle qu’une fois.'))
  +yP('Le montant de départ habituel est de <b>100 BB</b> : on l’appelle une <b>cave</b>.')],
 ['Avant le flop en BB, ensuite en pots',yP('Après le flop, la BB ne dit plus grand-chose : ce qui compte est la taille de la mise <b>par rapport au pot</b>. Miser 20 dans un pot de 20 fait peur ; miser 20 dans un pot de 200, non.')
  +yTb(['Mise','Dans un pot de 60','Effet'],[['⅓ du pot','20','petite, facile à payer'],['½ pot','30','standard'],['⅔ du pot','40','forte'],['le pot','60','très forte'],['plus que le pot','90','« overbet »']])
  +yMen('les fractions',yP('La moitié : évident. Un tiers : divisez par 3, arrondissez. Deux tiers : la moitié, plus un peu. Pot de 47 : moitié 23, tiers 15, deux tiers 30.'))],
 ['Quand un joueur n’a plus assez',yP('On ne peut jamais vous obliger à partir parce que vous manquez de jetons. Vous mettez tout, et vous restez jusqu’au bout. Mais vous ne pouvez gagner sur chacun <b>que ce que vous avez mis</b>.')
  +ySt([['A est à tapis pour 50','B et C mettent 200 chacun'],['Pot principal','3 × 50 = 150','Les trois joueurs peuvent le gagner.'],['Pot annexe','2 × 150 = 300','Réservé à B et C.'],['Résultat','A gagne au plus 150','S’il a la meilleure main, il prend 150. Le deuxième meilleur prend 300.']])],
 ['Le tapis effectif',yP('Vous avez 300 BB, votre adversaire 40. Combien pouvez-vous perdre contre lui ? 40. Le <b>tapis effectif</b> est toujours le plus petit des deux. C’est lui qu’il faut regarder avant de décider.')]],
 tb:{l:[['Avant le coup','Combien de BB ai-je ? Et les joueurs derrière moi ?'],['Le tapis effectif','Le plus petit des deux.'],['Une mise arrive','Quelle part du pot ? Un tiers, la moitié, tout ?'],['Suivez le pot','Après chaque tour : pot + 2 × la mise payée.']]},
 err:[['Comparer une mise à son propre tapis.','Comparez-la au pot : c’est lui que vous pouvez gagner.'],['Croire qu’un petit tapis doit abandonner.','Il joue pour sa part du pot.']],
 coeur:[['Nombre de BB','Jetons ÷ grosse blinde'],['Une cave','100 BB'],['Après le flop, on mesure en','Parts du pot'],['Tapis effectif','Le plus petit des deux'],['Pot principal à trois','3 × le plus petit tapis']],
 comp:['Une mise n’est grosse ou petite que par rapport au pot.'],
 nx:'Vous connaissez toutes les règles. Première vraie décision stratégique : quelles mains jouer ?',
 quiz:{1:[pqBB,pqBB,pqFrac],2:[pqFrac,pqFrac,pqSide,()=>{const a=pick([60,120,250]),b=pick([35,80,180]);return Qn(`<p>Vous avez ${a} BB, votre seul adversaire ${b} BB. Tapis effectif, en BB ?</p>`,Math.min(a,b),`Le plus petit : <b>${Math.min(a,b)} BB</b>.`,0,4)},pqBB],
  3:[pqSide,Qn('Blindes 2 / 4. Vous ouvrez à 2,5 BB, la grosse blinde paie, la petite blinde abandonne. Pot au flop, en jetons ?',22,'2,5 × 4 = 10 chacun, plus la petite blinde : 10 + 10 + 2 = 22.',0,1),Qn('A tapis 40, B tapis 100, C met 100. A a la meilleure main, B la deuxième. Combien B ramasse-t-il ?',120,'Pot principal 3 × 40 = 120 pour A. Pot annexe 2 × 60 = 120 pour B.',0,3)]},go:[['Aller plus loin : les chiffres de la table','mcours:k01']]},

{id:'p16',t:'Quelles mains jouer ?',min:10,need:[['p13','Les places'],['p11','Le kicker'],['p18','Compter en BB']],lead:'La première erreur du débutant est de jouer trop de mains. La bonne nouvelle : c’est aussi la plus facile à corriger.',
 obj:['Lire un tableau de mains de départ.','Savoir quoi ouvrir selon votre place.','Reconnaître une main dominée.'],
 s:()=>[
 ['Écrire une main en trois signes',yDef([['AKs','As et roi du même signe. « s » pour « suited », <b>assorti</b>.'],['AKo','As et roi de signes différents. « o » pour « offsuit », <b>dépareillé</b>.'],['QQ','Une paire de dames.'],['T, J, Q, K, A','10, valet, dame, roi, as.'],['ATs+','A-10 assorti et mieux : ATs, AJs, AQs, AKs.']])],
 ['Ce que valent les mains',yP('Mettons chaque main face à une main tirée au hasard, à tapis, et comptons les victoires :')
  +yBa([['AA',85.2,'85 %'],['KK',82.4,'82 %'],['AKo',65.3,'65 %'],['KJo',60.6,'61 %'],['T9s',54.1,'54 %'],['22',50.3,'50 %'],['72o',34.6,'35 %']])
  +yP('Même la pire main gagne une fois sur trois. C’est justement le piège : elle gagne assez souvent pour vous donner de mauvais souvenirs, et trop peu pour vous rapporter.')
  +yWhy('Alors pourquoi ne pas jouer KJo partout ?',yP('Parce que votre adversaire n’a pas une main au hasard. Il a <b>choisi</b> de jouer. S’il ouvre depuis UTG, KJo ne gagne plus que 40 fois sur 100.'))],
 ['La main dominée',pDuel('Kd Js','Ah Kc','Ks 8d 4c 7h 2s','paire de rois, valet','paire de rois, as','Vous touchez… et perdez')
  +yP('Vous partagez une carte, et l’autre est plus petite que la sienne : votre main est <b>dominée</b>. KJo contre AKo ne gagne que 26 fois sur 100. Pire : quand le roi arrive, vous êtes content, et vous perdez un gros pot.')],
 ['Votre place décide',yFig(yBa([['UTG',15.5,'15 %'],['HJ',19.8,'20 %'],['CO',27.6,'28 %'],['Bouton',45.7,'46 %'],['Petite blinde',40.3,'40 %']],3),'Part des mains à ouvrir quand personne n’a encore relancé, à six joueurs.')
  +yP('Moins il reste de joueurs après vous, moins l’un d’eux risque d’avoir une très bonne main. Voici ce que l’on joue depuis UTG :')
  +pGr(PK_RFI.UTG,'Vert : à ouvrir. En diagonale, les paires. Au-dessus, les mains assorties ; au-dessous, les dépareillées.')
  +yP('Et depuis le bouton :')+pGr(PK_RFI.BTN,'Presque une main sur deux.')],
 ['Entrer en relançant',yOp('ouvrez à 2,5 BB, ou jetez','ne payez pas simplement la blinde')
  +yP('Relancer donne deux chances de gagner : tout le monde abandonne et vous prenez les blindes, ou vous jouez un pot en ayant montré de la force. Payer ne donne que la seconde.')]],
 tb:{l:[['Quelqu’un a-t-il déjà relancé ?','Si oui, soyez bien plus exigeant (leçon dédiée au niveau suivant).'],['Quelle est ma place ?','UTG : belles mains seulement. Bouton : presque une sur deux.'],['Ma main','Paire, as assorti, deux figures : souvent oui. Petite carte dépareillée : non.'],['Je relance à 2,5 BB, ou je jette','Sans milieu.']],ex:yP('<b>Pour démarrer sans tableau :</b> toutes les paires, tous les as assortis, et deux cartes de 10 ou plus. Retirez KTo, QTo, QJo et JTo dans les premières places.')},
 err:[['« J’ai une figure, je joue. »','K7o ou Q5o sont des machines à perdre : dominées, et sans possibilité de belle main.'],['Jouer par ennui.','Jeter 75 à 80 % de ses mains est normal. Regardez jouer les autres en attendant.'],['Surestimer « assorti ».','Être assorti n’ajoute que 2 à 4 % de chances. Une mauvaise main assortie reste mauvaise.']],
 coeur:[['s / o','Assorti / dépareillé'],['UTG','15 % des mains'],['Bouton','46 % des mains'],['Ouverture','2,5 BB'],['Main dominée','Environ 25 % de chances'],['Total conseillé','20 à 25 % des mains jouées']],
 comp:['Plus il reste de joueurs après vous, plus il faut être exigeant.','Une main qui touche mais finit deuxième coûte cher.'],sans:['Les grilles case par case. Commencez par la règle simple.'],
 nx:'Vous avez tout pour vous asseoir. Installons votre première partie.',
 quiz:{1:[Qc('« QJs », c’est…','dame-valet du même signe',['dame-valet de signes différents','une paire'],'s comme suited, assorti.',1),Qc('Où joue-t-on le plus de mains ?','Au bouton',['UTG','HJ'],'46 % contre 15 % en UTG.',4),pkQ('rfi')],
  2:[pkQ('rfi'),pkQ('rfi'),pS('Vous êtes UTG à six joueurs. Que faites-vous ?','Kd 9s','','Je jette',['Je relance à 2,5 BB','Je paie la blinde'],'K9o n’est pas dans les mains d’UTG : souvent dominée.',4),pS('Vous êtes au bouton, tous ont abandonné. Que faites-vous ?','Ac 6d','','Je relance à 2,5 BB',['Je jette','Je paie la blinde'],'Tous les as s’ouvrent au bouton.',4)],
  3:[pkQ('equityq'),Qc('Pourquoi AJo est-elle risquée contre une relance UTG ?','Elle est souvent dominée par AK, AQ ou battue par une grosse paire',['Elle ne peut pas faire de quinte','Elle est assortie'],'C’est la main typique qui touche un as et perd un gros pot.',3),pkQ('rfi')]},go:[['Fiche : mains de départ','tuto:pkstart'],['Tous les tableaux','pktool:charts']]},

{id:'p17',t:'Votre première partie',min:8,need:[['p16','Quelles mains jouer']],lead:'Un plan simple pour vos cent premières mains, puis une vraie table. Le but n’est pas de gagner : c’est d’installer de bonnes habitudes.',
 obj:['Régler la table de l’application.','Jouer avec un plan pour le flop.','Savoir vous comporter dans un vrai casino.'],
 s:()=>[
 ['Régler la table',ySt([['Blindes 1 / 2, cave de 100 BB','200 jetons'],['Une table facile, 5 adversaires','des joueurs qui paient trop'],['Coach sur « Afficher »','les 20 premières mains','Lisez chaque explication.'],['Puis « M’interroger »','les 80 suivantes','Vous répondez avant de voir. C’est là qu’on progresse.']])],
 ['Un plan minimal pour le flop',yP('Vous n’avez pas encore appris les cotes ni les tirages. En attendant, trois cas suffisent :')
  +yQs([['J’ai une paire avec la plus haute carte du flop, ou mieux','Je mise la moitié du pot. J’ai probablement la meilleure main.'],['J’ai une petite paire, ou une possibilité de couleur ou de quinte','Je checke. Si la mise est petite, je peux payer une fois.'],['Je n’ai rien','Je checke, et je me couche si l’on mise.']])
  +yWhy('Pourquoi abandonner si souvent',yP('Deux cartes différentes ne font une paire (ou mieux) au flop qu’<b>une fois sur trois</b>. Rater est normal. La faute n’est pas de rater, c’est de payer ensuite « pour voir ».'))],
 ['Regarder ses statistiques',yDef([['VPIP','La part des mains où vous mettez volontairement de l’argent. Visez <b>20 à 25 %</b>.'],['PFR','La part des mains où vous relancez avant le flop. Elle doit suivre de près : <b>16 à 21 %</b>.']])
  +yP('Un VPIP de 45 % avec un PFR de 5 % est le portrait exact du joueur perdant : il joue trop de mains, et les joue en payant. L’application affiche ces deux chiffres sous la table.')],
 ['Dans un vrai casino',yUl(['On s’inscrit au comptoir de la salle de poker, puis on attend qu’une place se libère.','On achète une cave, souvent entre 50 et 100 BB. Commencez par la plus petite limite.','On ne montre ni ne commente ses cartes tant que le coup n’est pas fini.','On laisse un petit pourboire au donneur dans certains pays. En France, regardez ce que font les autres.','Une partie en vrai donne 25 à 30 mains par heure. Prévoyez de la patience.'])]],
 tb:{l:[['Avant de m’asseoir','Combien suis-je prêt à perdre ce soir ? Une ou deux caves, pas plus.'],['Les 30 premières minutes','Belles mains seulement. J’observe qui joue tout, qui ne joue rien.'],['À chaque main','Place, main, relancer ou jeter.'],['Une grosse perte me met en colère ?','Je me lève dix minutes.']]},
 err:[['Vouloir se refaire en montant de limite.','C’est la façon la plus rapide de perdre un budget.'],['Juger sa soirée au résultat.','Une soirée ne contient que 100 à 150 mains. La chance y décide presque tout.']],
 coeur:[['VPIP visé','20 à 25 %'],['PFR visé','16 à 21 %'],['Toucher une paire au flop','1 fois sur 3'],['Mains par heure en vrai','25 à 30']],
 comp:['Au début, on gagne surtout en évitant les mauvaises situations.'],
 nx:'Le niveau Intermédiaire remplace « je paie si c’est petit » par un vrai calcul : le prix, vos chances, la comparaison.',
 quiz:{1:[Qc('Que mesure le VPIP ?','Les mains où je mets de l’argent volontairement',['Mon gain par heure','Mes victoires'],'Visez 20 à 25 %.',3),Qc('Au flop, vous n’avez rien et on vous mise dessus.','Je me couche',['Je paie pour voir','Je fais tapis'],'Vous raterez deux flops sur trois : c’est normal.',2),pkQ('rfi')],
  2:[pS('Vous avez ouvert au bouton, la grosse blinde a payé et checke. Que faites-vous ?','Ac Qd','Qh 7s 3d','Miser la moitié du pot',['Checker','Faire tapis'],'Plus haute paire, excellent kicker : misez.',2),pS('La grosse blinde mise le pot. Que faites-vous ?','Js Td','Ah 7c 3d','Se coucher',['Payer','Relancer'],'Rien touché, aucune possibilité sérieuse.',2),pkQ('reads'),Qc('Votre VPIP est de 48 %, votre PFR de 6 %. Que corriger d’abord ?','Jouer moins de mains, et relancer celles que je joue',['Relancer tout','Rien'],'Trop de mains, trop de « payer ».',3)],
  3:[Qn('Vous jouez 4 heures en vrai, 28 mains par heure, VPIP 25 %. Combien de mains allez-vous jouer ?',28,'4 × 28 = 112 mains, dont un quart : 28.',1,4),pkQ('rfi')]},go:[['Jouer','#poker'],['Fiche : jouer serré et agressif','tuto:pktag']]}]},

{n:'Intermédiaire',d:'Le prix, vos chances, et les raisons de miser',L:[

{id:'p23',t:'Position et initiative',min:8,need:[['p13','Qui parle en dernier'],['p16','Ouvrir en relançant']],lead:'Deux avantages invisibles gagnent plus de pots que les bonnes cartes. Et vous choisissez vous-même si vous les avez.',
 obj:['Reconnaître si vous avez la position et l’initiative.','Adapter votre jeu aux quatre situations.','Comprendre pourquoi payer est souvent faible.'],
 s:()=>[
 ['Deux questions avant le flop',yQs([['Qui parlera en dernier ?','Celui-là a la <b>position</b>. Il voit l’autre agir avant de décider.'],['Qui a relancé en dernier ?','Celui-là a l’<b>initiative</b>. Il a annoncé une bonne main, et l’autre a reculé.']])
  +yWhy('Pourquoi l’initiative paie',yP('Deux cartes différentes ratent le flop deux fois sur trois. Les deux joueurs ont donc souvent… rien. Dans ce cas, celui qui a raconté l’histoire la plus forte mise, et l’autre abandonne.'))],
 ['Les quatre situations',yTb(['','Avec initiative','Sans initiative'],[['<b>En position</b>','la meilleure : misez souvent','confortable : payez, observez'],['<b>Hors position</b>','correcte : misez vos bonnes mains','la pire : évitez-la']])
  +yP('Payer une relance depuis la petite blinde vous place dans la pire case. Vous verrez que cette place préfère sur-relancer ou jeter.')],
 ['Un même coup, deux places',pV('Ah Ts','Kc 7d 2s')
  +yRow(['Vous parlez en dernier',yP('L’adversaire checke : il n’a sans doute pas de roi. Vous misez un tiers du pot, il abandonne souvent.')],['Vous parlez en premier',yP('Vous ne savez rien. Si vous misez et qu’il paie, vous êtes perdu au turn. Si vous checkez, il peut miser et vous faire partir.')])
  +yP('Mêmes cartes, même flop. La place seule a changé la valeur de la main.')]],
 tb:{l:[['Avant de payer une relance','Serai-je en position ? Sinon, il me faut une main nettement meilleure.'],['Tout le monde s’est couché jusqu’au bouton ?','J’élargis : les blindes seront hors de position tout le coup.'],['J’ai l’initiative et il checke','Je mise souvent, même sans avoir touché.']]},
 err:[['Payer une relance hors de position « pour voir le flop ».','Vous verrez surtout des flops ratés, sans savoir quoi faire.'],['Miser hors de position sans raison.','Vous ne savez pas encore ce qu’il a. Checker donne des informations.']],
 coeur:[['Position','Parler en dernier'],['Initiative','Avoir relancé en dernier'],['La pire situation','Hors position, sans initiative'],['Rater le flop','2 fois sur 3']],
 comp:['Quand personne n’a rien, celui qui a l’initiative gagne le pot.'],
 nx:'Que faire quand l’initiative est à un autre, qui vient de relancer avant vous ?',
 quiz:{1:[Qc('Vous êtes au bouton contre la grosse blinde. Qui a la position ?','Vous',['La grosse blinde'],'Le bouton parle en dernier après le flop.',1),Qc('Vous payez une relance. Qui a l’initiative ?','Le relanceur',['Vous'],'Le dernier à avoir relancé.',1),pkQ('rfi')],
  2:[pkQ('rfi'),Qc('CO relance, vous payez au bouton. Votre situation ?','En position, sans initiative',['Hors position, avec initiative','En position, avec initiative'],'Vous parlerez en dernier, mais c’est lui qui a relancé.',2),Qc('UTG relance, vous avez KTo en petite blinde.','Se coucher',['Payer'],'Hors de position, sans initiative, et souvent dominé.',2),pS('Vous avez ouvert au bouton. La grosse blinde checke. Pot 5,5 BB.','Ah Ts','Kc 7d 2s','Miser environ 2 BB',['Checker et abandonner ensuite','Miser 15 BB'],'Position, initiative, flop que l’adversaire a souvent raté : une petite mise suffit.',3)],
  3:[Qc('Vous et votre adversaire ratez le flop 2 fois sur 3 chacun, indépendamment. Combien de fois personne n’a rien ?','44 %',['33 %','67 %','22 %'],'2/3 × 2/3 = 4/9 = 44 %. Presque un flop sur deux appartient à celui qui osera miser.',1),pkQ('rfi')]},go:[['Fiche : ouvrir selon sa place','tuto:pkrfi']]},

{id:'p27',t:'Face à une relance : jeter, payer, sur-relancer',min:9,need:[['p23','Position, initiative'],['p14','Le 3-bet']],lead:'Quelqu’un relance avant vous. Votre belle main d’il y a dix secondes vaut-elle encore quelque chose ?',
 obj:['Trier vos mains en trois tas.','Choisir la taille d’un 3-bet.','Réagir quand on vous sur-relance.'],
 s:()=>[
 ['Votre main n’a pas changé, son adversaire si',yP('Vous avez AQo. Contre une main au hasard, c’est superbe. Mais voyons selon ce que l’adversaire montre :')
  +yBa([['Il ouvre au bouton (46 % des mains)',61.8,'62 %'],['Il ouvre en UTG (15 %)',52.8,'53 %'],['Il sur-relance (3 %)',28.2,'28 %']])
  +yP('Plus il est exigeant, moins vos chances sont bonnes. La question n’est donc pas « ma main est-elle belle ? », mais « est-elle belle <b>contre les mains qu’il jouerait ainsi</b> ? ».')],
 ['Trois tas',yTb(['Tas','Mains, contre UTG ou HJ','Mains, contre CO ou bouton'],[['<b>Sur-relancer</b>','QQ, KK, AA, AK','10-10 et plus, AQ, AK'],['<b>Payer en position</b>','22 à JJ, AQ, KQs, JTs…','22 à 99, AJ, KTs, T9s…'],['<b>Jeter</b>','tout le reste','tout le reste']])
  +yWhy('Pourquoi payer avec 55 ?',yP('Pas pour gagner avec une paire de 5. Pour toucher un <b>brelan</b> au flop, bien caché, qui peut rapporter un gros pot. Cela n’arrive que <b>11,8 %</b> du temps, une fois sur 8,5. Il faut donc que vous puissiez gagner beaucoup : comptez au moins 15 fois le prix payé dans les tapis.'))
  +yP('À la petite blinde, le tas « payer » disparaît presque : hors de position, sur-relancez ou jetez.')],
 ['La taille d’un 3-bet',yOp('en position : 3 × sa relance. Hors position : 4 ×','il ouvre à 2,5 BB : 7,5 BB au bouton, 10 BB depuis les blindes')
  +yP('On met plus hors de position, pour gagner tout de suite et éviter de jouer la suite à l’aveugle.')],
 ['Si c’est vous que l’on sur-relance',yTb(['Votre main','Réponse'],[['QQ, KK, AA, AK','sur-relancer encore (4-bet), prêt à tout miser'],['TT, JJ, AQs, AJs, KQs','payer, de préférence en position'],['Le reste','jeter sans regret']])
  +yP('Abandonner AJo ou 66 après avoir ouvert n’est pas une faiblesse. Vous perdez 2,5 BB pour éviter d’en perdre 30.')]],
 tb:{l:[['Qui a relancé ?','UTG : méfiance. Bouton : il peut avoir une main sur deux.'],['Mon tas ?','Sur-relancer, payer, jeter.'],['Serai-je en position ?','Non : je paie beaucoup moins.'],['La taille','3 fois en position, 4 fois sinon.']]},
 err:[['Payer avec AJo ou KQo contre UTG.','Les mains typiquement dominées.'],['Sur-relancer seulement AA et KK.','Tout le monde abandonnera, et vous ne serez jamais payé. AK et QQ en font partie.'],['Payer un 3-bet avec une petite paire.','Le prix est trois fois plus gros : le brelan ne le rembourse plus.']],
 coeur:[['À sur-relancer toujours','QQ, KK, AA, AK'],['3-bet en position','3 × l’ouverture'],['3-bet hors position','4 × l’ouverture'],['Brelan au flop avec une paire','11,8 %, 1 fois sur 8,5'],['Payer une petite paire','S’il reste 15 fois le prix']],
 comp:['Une main vaut quelque chose seulement face aux mains adverses.'],sans:['La liste complète du tas « payer ».'],
 nx:'Après le flop, une mise pose toujours la même question : est-ce que cela vaut le prix ?',
 quiz:{1:[Qc('KK, un joueur a ouvert.','Sur-relancer',['Payer','Jeter'],'Toujours.',2),Qc('Brelan au flop avec 66 : environ…','1 fois sur 8,5',['1 fois sur 3','1 fois sur 20'],'11,8 %.',2),()=>{const o=pick([2,2.5,3]);return Qn(`<p>Il ouvre à ${fm(o,1)} BB, vous sur-relancez en position. À combien, en BB ?</p>`,3*o,`3 × ${fm(o,1)} = <b>${fm(3*o,1)} BB</b>.`,.6,3)}],
  2:[pkQ('vsopen'),pkQ('vsopen'),pqFlopSet,pS('UTG ouvre. Vous êtes en petite blinde. Que faites-vous ?','Kc Jd','','Jeter',['Payer','Sur-relancer'],'KJo n’a que 40 % contre une ouverture UTG, et vous seriez hors de position.',2)],
  3:[pkQ('vsopen'),Qc('Il ouvre à 3 BB, il lui reste 25 BB. Vous avez 44. Payer pour le brelan ?','Non, il n’y a pas assez à gagner',['Oui, toujours avec une paire'],'25 ÷ 3 = 8 fois le prix. Il en faudrait 15.',2),pS('Vous avez ouvert au CO, le bouton sur-relance. Que faites-vous ?','Ac Jd','','Jeter',['Payer','Tout miser'],'AJo est souvent dominée par AQ, AK et les grosses paires.',4)]},go:[['Fiche : le 3-bet','tuto:pk3bet'],['D’où vient ce 11,8 %','mcours:k22']]},

{id:'p21',t:'Le prix : les cotes du pot',min:10,need:[['p18','Une mise en part du pot'],['p11','Le pot']],lead:'On vous demande 50 pour rester. Est-ce cher ? Tout dépend de ce qu’il y a à gagner. Cette leçon vous apprend à lire un prix.',
 obj:['Calculer le prix d’une mise en pourcentage.','Expliquer d’où vient la formule.','Connaître trois prix par cœur, ce qui suffit presque toujours.'],
 s:()=>[
 ['Le problème, en jetons',yP('Il y a 100 au milieu. L’adversaire mise 50. Vous devez mettre 50 pour continuer.')
  +ySt([['Si vous gagnez','+150','Les 100 du milieu et ses 50.'],['Si vous perdez','−50','Votre paiement.']])
  +yP('Vous risquez 50 pour gagner 150. Vous pouvez donc vous tromper trois fois pour une réussite, et être quitte :')
  +yTb(['Coup','Résultat'],[['Perdu','−50'],['Perdu','−50'],['Perdu','−50'],['Gagné','+150'],['<b>Total</b>','<b>0</b>']])
  +yP('Une réussite sur quatre : <b>25 %</b>. C’est le prix. Si vous gagnez plus souvent, payer rapporte. Moins souvent, payer coûte.')],
 ['La formule',yOp('prix = ce que je paie ÷ le pot une fois que j’ai payé','50 ÷ (100 + 50 + 50) = 50 ÷ 200 = 25 %')
  +yWhy('Pourquoi mon paiement est-il dans le total ?',yP('Parce qu’il sera au milieu lui aussi. Dans ces 200 jetons, 50 viennent de vous : vous achetez un quart du pot. Il est donc juste d’exiger un quart des victoires. Oublier votre propre paiement est l’erreur la plus répandue.'))],
 ['Trois prix à connaître',yTb(['Il mise','Prix à payer','Pour s’en souvenir'],[['⅓ du pot','<b>20 %</b>','1 sur 5'],['½ pot','<b>25 %</b>','1 sur 4'],['⅔ du pot','<b>29 %</b>','un peu moins d’un tiers'],['le pot','<b>33 %</b>','1 sur 3'],['2 × le pot','<b>40 %</b>','2 sur 5']])
  +yP('Remarquez : même une mise énorme ne demande jamais 50 %. Vous partagez toujours l’argent déjà présent.')
  +yMen('n’importe quel montant',yP('Comparez à la moitié du pot. Il mise 18 dans 40 : presque la moitié, donc presque 25 %. Cela suffit, personne ne calcule 18 ÷ 76 à table.'))],
 ['Ce que le prix ne dit pas',yP('Le prix ne dit pas si vous allez gagner. Il fixe la <b>barre</b>. Il reste à savoir si vous passez au-dessus : ce sont vos chances, sujet de la prochaine leçon.')]],
 tb:{l:[['Quelle part du pot mise-t-il ?','Un tiers, la moitié, tout.'],['Je lis le prix','20, 25, 33 %.'],['Je le garde en tête','« Il me faut une fois sur quatre. »'],['Ensuite','Je cherche mes chances.']]},
 err:[['Diviser par le pot avant de payer.','50 ÷ 150 = 33 % : faux. Votre paiement compte : 50 ÷ 200.'],['« J’ai déjà mis 80, je ne peux plus partir. »','Ces 80 sont au pot. Ils comptent dans ce que vous pouvez gagner, pas dans ce que vous risquez.']],
 coeur:[['Prix','À payer ÷ pot après avoir payé'],['⅓ de pot','20 %'],['½ pot','25 %'],['Pot','33 %']],
 comp:['Le prix dit combien de fois il faut gagner pour être quitte.'],sans:['Les prix des tailles rares : arrondissez.'],
 nx:'La barre est posée. Combien de cartes vous font passer au-dessus ?',
 quiz:{1:['kx_need',Qc('Il mise la moitié du pot. Prix ?','25 %',['33 %','50 %','20 %'],'1 sur 4.',3),Qc('Il mise le pot. Prix ?','33 %',['50 %','25 %'],'1 sur 3.',3)],
  2:['kx_need',pkQ('odds'),'kx_need',pkQ('odds')],
  3:['kx_raise','kx_multi',Qc('Pot 60, il mise 20, un autre joueur paie 20. Quel est votre prix ?','17 %',['20 %','25 %','33 %'],'20 ÷ (60 + 20 + 20 + 20) = 20 ÷ 120 = 17 %. Chaque joueur qui paie rend le vôtre moins cher.',2)]},go:[['Fiche : cotes du pot','tuto:pkodds']]},

{id:'p22',t:'Vos chances : compter ses outs',min:11,need:[['p21','Le prix'],['p12','Le classement des mains']],lead:'Une carte manque, et vous avez une superbe main. Combien de fois arrive-t-elle ? Une multiplication par 2 ou par 4 répond.',
 obj:['Compter les cartes qui vous sauvent.','Les transformer en pourcentage, de tête.','Décider : payer ou se coucher.'],
 s:()=>[
 ['Un out, c’est une carte qui vous fait gagner',pV('Ah 5h','Kh 9h 4c')
  +ySt([['Il y a 13 cœurs dans le paquet'],['Vous en voyez 4','deux dans votre main, deux au flop'],['Il en reste 9','<b>9 outs</b>','Chacun vous donne une couleur.']])
  +yP('Le même raisonnement donne les autres tirages :')
  +yTb(['Vous attendez','Outs','Exemple'],[['Une couleur','<b>9</b>','4 cartes du même signe'],['Une quinte par les deux bouts','<b>8</b>','7 8 9 10 : quatre 6 et quatre valets'],['Une quinte par le milieu','<b>4</b>','7 8 10 V : quatre 9'],['Deux cartes plus hautes que le board','<b>6</b>','AK sur 9 5 2'],['Un brelan avec une paire','<b>2</b>','66 : deux 6']])],
 ['De « 9 cartes » à un pourcentage',yP('Au turn, vous avez vu 6 cartes. Il en reste 46 inconnues, dont 9 bonnes :')
  +yOp('9 ÷ 46 = 19,6 %')+yP('Diviser par 46 à table, personne ne le fait. Mais 1 ÷ 46 vaut environ 2 %. D’où le raccourci :')
  +yOp('une carte à venir : outs × 2','9 × 2 = 18 %, pour 19,6 % en réalité')
  +yOp('deux cartes à venir, et plus rien à payer : outs × 4','9 × 4 = 36 %, pour 35 % en réalité')
  +yWhy('Attention au × 4',yP('Il suppose que vous verrez <b>les deux</b> cartes pour ce prix. Or au flop, après avoir payé, on vous demandera souvent de payer encore au turn. Utilisez donc × 2, sauf si l’un des deux est à tapis.'))],
 ['La décision',ySt([['Le prix','il mise 20 dans 60 : 20 %'],['Mes chances','9 outs × 2 = 18 %, plutôt 19 à 20 %'],['La comparaison','presque égal','S’il lui reste des jetons que vous pouvez gagner en touchant, payez. Sinon, c’est neutre.']])
  +pDuel('Js Td','Ad Kc','Kh 9c 8s','quinte par les deux bouts : 8 outs','paire de rois')
  +yP('Il mise la moitié du pot : prix 25 %. Vos chances sur une carte : 16 à 17 %. C’est trop cher, sauf si vous pouvez gagner beaucoup après.')],
 ['Les outs qui n’en sont pas',yP('Une carte qui améliore votre main peut aussi améliorer la sienne. Vous attendez une quinte, mais deux cœurs sont au milieu : la carte de cœur vous donne la quinte, et peut-être une couleur à lui. On dit que cet out est <b>sale</b>.')
  +yMen('la prudence',yP('Retirez un ou deux outs quand le board est dangereux. 8 outs deviennent 6 ou 7.'))]],
 tb:{l:[['Qu’est-ce que j’attends ?','Couleur 9, quinte 8, milieu 4.'],['Certaines cartes sont-elles dangereuses ?','J’en retire une ou deux.'],['Je multiplie par 2','Par 4 seulement si quelqu’un est à tapis au flop.'],['Je compare au prix','Au-dessus : je paie. Nettement en dessous : je me couche.']]},
 err:[['Compter × 4 à chaque flop.','C’est la première cause de paiements trop chers.'],['Compter deux fois la même carte.','Couleur et quinte : 9 + 8 − 2 = 15, car deux cartes font les deux à la fois.']],
 coeur:[['Tirage couleur','9 outs'],['Quinte par les deux bouts','8 outs'],['Quinte par le milieu','4 outs'],['Une carte à venir','Outs × 2'],['Deux cartes, à tapis','Outs × 4']],
 comp:['× 2 vient de 1 ÷ 46, à peu près 2 %.','On compare toujours ses chances au prix.'],
 nx:'Vous savez répondre à une mise. Voyons maintenant comment miser vous-même, à commencer par le flop.',
 quiz:{1:[Qc('Quatre cartes du même signe : combien d’outs pour la couleur ?','9',['13','4','8'],'13 − 4.',1),pkQ('rule24'),Qc('Vous avez 7 8 et le flop est 9 10 R. Combien d’outs pour la quinte ?','8',['4','9'],'Quatre 6 et quatre valets.',1)],
  2:[pkQ('outs'),pkQ('rule24'),'kx_decide',pkQ('outs')],
  3:['kx_decide2','kx_dirty',pS('Au flop. Combien d’outs pour une couleur ou une quinte ?','9h 8h','Th 7h 2c','15',['17','9','8'],'9 cœurs, plus quatre 6 et quatre valets, moins le 6 et le valet de cœur déjà comptés : 9 + 8 − 2.',1)]},go:[['Fiche : outs','tuto:pkouts']]},

{id:'p24',t:'Miser au flop : lire le board',min:9,need:[['p23','L’initiative'],['p18','Une mise en part du pot']],lead:'Vous avez relancé, on vous a payé, le flop tombe. Faut-il miser à nouveau ? La réponse est écrite sur les trois cartes.',
 obj:['Distinguer un board sec d’un board humide.','Choisir entre petite mise, grosse mise et check.','Comprendre pourquoi une petite mise suffit souvent.'],
 s:()=>[
 ['Continuer son histoire',yP('Miser au flop après avoir relancé préflop s’appelle un <b>c-bet</b> (« continuation bet »). Il marche pour une raison déjà vue : l’adversaire a raté deux fois sur trois.')
  +yTwo(['Vous misez ⅓ du pot','25 %','d’abandons suffisent pour être quitte'],['Il a raté le flop','67 %','du temps, s’il n’avait pas de paire'])
  +yWhy('D’où vient ce 25 % ?',yP('Pot 60, vous misez 20. S’il abandonne une fois, vous gagnez 60. S’il paie et que vous perdez, cela vous coûte 20. Une réussite rembourse trois échecs : une sur quatre.'))],
 ['Sec ou humide',`<div class="yrow ybj"><div><b>Sec</b>${pkH('Kc 7d 2s')}<p>Signes différents, cartes éloignées. Rien ne peut vraiment changer.</p></div><div><b>Humide</b>${pkH('Jh Th 9c')}<p>Deux cœurs, trois cartes qui se suivent. Presque tout le monde a quelque chose.</p></div></div>`
  +yQs([['Deux cartes ou plus du même signe ?','Un tirage couleur est possible.'],['Des cartes proches ?','Un tirage quinte est possible.'],['Une paire au milieu ?','Il reste moins de cartes pour toucher : plutôt sec.']])],
 ['La taille qui convient',yTb(['Board','Mise','Raison'],[['Sec','⅓ du pot, souvent','Il a touché ou non. Payer cher n’apporte rien'],['Humide','⅔ du pot, moins souvent','Faire payer les tirages'],['Humide, et je n’ai rien','je checke','On sera trop souvent payé']])
  +yMen('faire payer un tirage',yP('Il attend une couleur : 9 outs, 19 % par carte. À ⅓ du pot, on lui demande 20 % : il est presque à l’équilibre. À ⅔, on lui demande 29 % : il se trompe s’il paie.'))],
 ['À plusieurs adversaires',yP('Contre un joueur, il rate 67 % du temps. Contre trois, <b>tous</b> ratent seulement 0,67 × 0,67 × 0,67 = 30 % du temps. Misez alors presque uniquement vos vraies mains.')]],
 tb:{l:[['Combien d’adversaires ?','Un : je peux miser souvent. Trois : seulement avec une vraie main.'],['Signes et suites','Sec ou humide ?'],['Sec','Un tiers du pot.'],['Humide','Deux tiers avec une bonne main ou un bon tirage, sinon check.'],['Il me paie','Au turn, je recommence le raisonnement. Je ne mise pas par habitude.']]},
 err:[['Miser à chaque flop, toujours la même somme.','Les adversaires attentifs vous paieront ou vous relanceront.'],['Miser petit avec une belle main sur un board humide.','Vous offrez aux tirages le prix dont ils ont besoin.']],
 coeur:[['C-bet','Miser au flop après avoir relancé'],['Board sec','⅓ du pot, souvent'],['Board humide','⅔ du pot, moins souvent'],['Bluff à ⅓ du pot','25 % d’abandons suffisent'],['À trois adversaires','Presque jamais de bluff']],
 comp:['On mise plus cher quand l’adversaire peut encore s’améliorer.'],
 nx:'Petite ou grosse, chaque mise doit avoir un but. Il n’y en a que deux.',
 quiz:{1:[()=>Qc(`<p>Ce flop est plutôt…</p>${pkH('Qs 7d 2c')}`,'sec',['humide'],'Trois signes, cartes éloignées.',2),()=>Qc(`<p>Ce flop est plutôt…</p>${pkH('9h 8h 6c')}`,'humide',['sec'],'Deux cœurs et des cartes proches.',2),Qc('Un c-bet, c’est…','miser au flop après avoir relancé avant',['relancer une mise au flop','checker'],'« Continuation bet ».',1)],
  2:[pkQ('texture'),pkQ('texture'),pS('Vous avez relancé, un seul joueur a payé et checke. Que faites-vous ?','As Qc','Kd 7h 2c','Miser un tiers du pot',['Miser tout le pot','Checker toujours'],'Board sec, initiative : petite mise.',3),pS('Vous avez relancé, un joueur a payé et checke. Que faites-vous ?','Js Jd','Th 9h 4c','Miser les deux tiers',['Miser un dixième du pot','Se coucher'],'Paire plus haute que le board, beaucoup de tirages à faire payer.',3),pS('Vous avez relancé, trois joueurs ont payé et checkent. Que faites-vous ?','Ac Kd','Jh Ts 8h','Checker',['Miser les deux tiers','Faire tapis'],'Trois adversaires, board très humide, et vous n’avez rien.',4)],
  3:[pqNeedFold,Qc('Deux adversaires sans paire. Quelle chance que les deux aient raté le flop ?','environ 45 %',['67 %','33 %'],'0,67 × 0,67 = 45 %.',4),pkQ('texture')]},go:[['Fiche : le c-bet','tuto:pkcbet'],['Fiche : lire un board','tuto:pktexture']]},

{id:'p25',t:'Pourquoi miser : valeur, bluff, semi-bluff',min:10,need:[['p22','Outs et prix'],['p24','La taille des mises']],lead:'Avant de pousser des jetons, une seule question : qui va payer, et qui va partir ? Si vous n’avez pas la réponse, ne misez pas.',
 obj:['Donner un but à chaque mise.','Calculer si un bluff est rentable.','Choisir les bonnes mains pour bluffer.'],
 s:()=>[
 ['Les deux seules raisons',yRow(['Pour la valeur',yP('Des mains <b>moins bonnes</b> vont payer. Vous avez as-roi, le flop est A 8 3 : il paiera avec as-dame, as-10, as-9. Quelques mains vous battent, mais les plus faibles sont bien plus nombreuses.')],['En bluff',yP('Des mains <b>meilleures</b> vont partir. Vous n’avez rien, il a une petite paire, il abandonne.')])
  +yWhy('Et avec une main moyenne ?',yP('Vous avez la deuxième paire. Si vous misez gros, les mains plus faibles partent et les plus fortes paient : vous obtenez l’inverse de ce que vous vouliez. Une main moyenne préfère checker, ou payer une petite mise.'))],
 ['Le bluff en chiffres',yP('Pot 100, vous bluffez 50.')
  +yOp('abandons nécessaires = mise ÷ (pot + mise)','50 ÷ 150 = 33 %')
  +yTb(['Mise','Abandons nécessaires'],[['⅓ du pot','25 %'],['½ pot','33 %'],['le pot','50 %'],['2 × le pot','67 %']])
  +yP('Attention, ce tableau ressemble à celui du prix, mais les nombres diffèrent. Quand vous <b>payez</b>, votre paiement compte aussi dans ce que vous gagnez. Quand vous <b>misez</b>, vous ne risquez que votre mise, et vous gagnez le pot tel qu’il était.')],
 ['Le semi-bluff : le meilleur des deux',pV('Ah 5h','Kh 9h 4c')
  +yP('Vous n’avez rien encore, mais 9 outs. Misez : soit il part, soit il paie et vous touchez une couleur 19 % du temps à la carte suivante. Deux façons de gagner valent mieux qu’une.')
  +yOp('misez vos tirages, jetez vos mains sans avenir')],
 ['Contre qui ?',yTb(['Adversaire','Valeur','Bluff'],[['Il paie tout','grosse et souvent','<b>jamais</b>'],['Il abandonne beaucoup','plus petite','souvent'],['Il sait jouer','équilibrée','surtout des semi-bluffs']])]],
 tb:{l:[['Je veux miser : pourquoi ?','« Pour que … paie » ou « pour que … parte ». Je dois pouvoir finir la phrase.'],['Si je bluffe','Moitié du pot : partira-t-il plus d’une fois sur trois ?'],['Ai-je des outs ?','Oui : bluff bien meilleur.'],['Paie-t-il tout ?','Alors aucun bluff, et mes bonnes mains misent plus cher.']]},
 err:[['Miser « pour savoir où j’en suis ».','C’est cher, et la réponse est souvent trompeuse.'],['Bluffer un joueur qui paie tout.','La faute la plus coûteuse des joueurs qui viennent d’apprendre à bluffer.'],['Avoir peur de miser la river avec une bonne main.','C’est la mise la plus rentable du poker, et la plus oubliée.']],
 coeur:[['Valeur','Des mains moins bonnes paient'],['Bluff','Des mains meilleures partent'],['Bluff à ½ pot','33 % d’abandons'],['Bluff au pot','50 % d’abandons'],['Semi-bluff','Miser un tirage'],['Joueur qui paie tout','Zéro bluff']],
 comp:['Une main moyenne n’a en général pas de raison de miser.'],
 nx:'Vous avez de quoi gagner. Mais pas ce soir forcément, ni ce mois-ci : c’est la variance.',
 quiz:{1:[Qc('Miser pour que des mains plus faibles paient, c’est…','miser pour la valeur',['bluffer','semi-bluffer'],'La source principale de gains.',1),Qc('Bluff de la moitié du pot. Abandons nécessaires ?','33 %',['25 %','50 %'],'1 sur 3.',2),Qc('Contre un joueur qui paie tout…','je ne bluffe jamais',['je bluffe plus','je checke toujours'],'Et je mise plus cher mes bonnes mains.',4)],
  2:[pqNeedFold,pkQ('bluffbe'),pS('River, il checke. Que faites-vous ?','Ks Qs','Kd 8h 3c 5d 2s','Miser pour la valeur',['Checker','Se coucher'],'Rois plus faibles, 8, petites paires : beaucoup de mains peuvent payer.',1),pS('River, il checke. Votre tirage a raté. Il paie presque tout. Que faites-vous ?','Jh Th','Kh 8h 3c 5d 2s','Checker et perdre peu',['Bluffer le pot'],'On ne bluffe pas quelqu’un qui paie tout.',4)],
  3:['kx_semi',pkQ('bluffbe'),'kx_bluffev']},go:[['Fiche : miser pour la valeur','tuto:pkvalue'],['Fiche : bluffer','tuto:pkbluff']]},

{id:'p26',t:'Hasard, budget et colère',min:9,need:[['p25','Une bonne décision peut perdre'],['p18','Une cave, 100 BB'],['r32','L’écart habituel']],lead:'Un excellent joueur peut perdre pendant des semaines. S’il ne le sait pas d’avance, il change de jeu, monte de limite, et finit par perdre pour de bon.',
 obj:['Mesurer la place de la chance.','Calculer combien de caves garder.','Reconnaître la colère avant qu’elle ne coûte.'],
 s:()=>[
 ['Gagner, c’est combien ?',yP('On mesure un joueur en <b>BB gagnées pour 100 mains</b>. Un très bon joueur fait +5 : en blindes 1 / 2, dix jetons pour cent mains. C’est tout.')
  +yP('Les secousses, elles, sont énormes : l’écart habituel sur 100 mains est d’environ <b>90 BB</b>, presque une cave.')
  +yFig(yCo(.05,9,10000,{u:'mains',h:300}),'Un bon joueur à +5 BB pour 100 mains, sur 10 000 mains. Résultat en BB.')],
 ['Combien de temps le hasard cache-t-il la vérité ?',yFig(yBa([[1000],[5000],[10000],[30000],[100000]].map(([n])=>{const p=normCdf(-5/(90/Math.sqrt(n/100)));return[fm(n,0)+' mains',p*100,pc(p,0)]})),'Chance qu’un bon joueur (+5) soit <b>perdant</b> après ce nombre de mains.')
  +yP('Après 10 000 mains, plus d’un bon joueur sur quatre est encore perdant. En vrai, à 28 mains par heure, 10 000 mains représentent <b>350 heures</b>.')],
 ['Le budget qui permet de tenir',yOp('gardez 30 caves pour la limite que vous jouez','blindes 1 / 2 : cave de 200, il faut 6 000')
  +yP('Cet argent réservé au jeu s’appelle la <b>bankroll</b>. Pour un joueur de loisir, elle peut être plus petite, à une condition : que la perdre en entier ne change rien à votre vie.')
  +yTb(['Il vous reste','Décision'],[['30 caves et plus','vous jouez cette limite'],['Moins de 20 caves','vous descendez d’une limite'],['En tournoi','100 inscriptions : les secousses y sont pires']])],
 ['Le tilt',yP('Le <b>tilt</b> est le moment où l’on joue pour se calmer et non pour gagner. Il arrive après un coup perdu avec la meilleure main.')
  +yUl(['Vous payez « parce que ça suffit ».','Vous jouez des mains que vous auriez jetées une heure plus tôt.','Vous regardez vos pertes plutôt que vos cartes.'])
  +yWhy('Le coup perdu était souvent bien joué',yP('AA contre KK perd 18 fois sur 100. Quand cela arrive, vous n’avez fait aucune erreur : vous avez tiré l’une des 18. Demandez-vous seulement : « rejouerais-je pareil ? » Si oui, c’est une bonne main.'))]],
 tb:{l:[['Avant','Ma limite : deux caves. Je n’en apporte pas plus.'],['Pendant','Un coup cruel ? Je saute trois mains, je respire.'],['Un des trois signes ?','Je me lève.'],['Après','Je note deux décisions difficiles, pas le montant gagné.']]},
 err:[['« Je gagne depuis un mois, je suis prêt à monter. »','Un mois en vrai représente 2 000 mains. La chance suffit à l’expliquer.'],['Changer de stratégie après trois mauvaises soirées.','Vérifiez vos décisions, pas vos résultats.']],
 coeur:[['Très bon joueur','+5 BB pour 100 mains'],['Écart habituel','90 BB pour 100 mains'],['Bankroll','30 caves'],['Descendre de limite','Sous 20 caves'],['AA contre KK','82 / 18']],
 comp:['Le résultat d’une soirée ne dit presque rien de votre niveau.'],sans:['Les pourcentages exacts par nombre de mains.'],
 nx:'Le niveau Avancé change de point de vue : on ne regarde plus ses cartes, mais toutes celles que l’autre peut avoir.',
 quiz:{1:[pkQ('bank'),Qc('Très bon joueur : combien gagne-t-il pour 100 mains ?','environ 5 BB',['50 BB','une cave'],'Très peu, comparé à des secousses de 90 BB.',1),Qc('Vous perdez avec AA contre KK, à tapis avant le flop.','Bien joué, malchance',['Il fallait jeter AA'],'82 % de chances : on rejoue pareil.',4)],
  2:[pkQ('bank'),Qc('Votre bankroll passe de 30 à 18 caves. Que faites-vous ?','Je descends d’une limite',['Je continue','Je monte pour me refaire'],'Sous 20 caves, on descend.',3),Qc('2 000 mains, +30 BB pour 100 mains. Que conclure ?','Pas grand-chose encore',['Je suis un génie','Je dois monter'],'Trop peu de mains : la chance domine.',2),pkQ('bank')],
  3:[pkQ('variance'),pkQ('variance'),Qn('Écart habituel de 90 BB pour 100 mains. Quel est-il pour 2 500 mains, en BB ?',450,'2 500 mains = 25 paquets de 100. √25 = 5, et 5 × 90 = 450.',5,1)]},go:[['Fiche : bankroll','tuto:pkbank'],['Calculateur de variance','pktool:var']]}]},

{n:'Avancé',d:'Raisonner sur toutes les mains possibles, équilibrer, exploiter',L:[

{id:'p31',t:'Penser en « ranges »',min:10,need:[['p27','Une main vaut selon l’adversaire'],['p16','Lire un tableau de mains']],lead:'« Je le mets sur as-roi » est une devinette. Un bon joueur garde toute la liste, et raye des mains à chaque action.',
 obj:['Construire la liste de mains d’un adversaire.','La réduire tour après tour.','Estimer vos chances contre toute la liste.'],
 s:()=>[
 ['La liste s’appelle une range',yP('Une <b>range</b> est l’ensemble des mains qu’un joueur peut avoir, compte tenu de ce qu’il a fait. Elle commence large et se rétrécit.')
  +pGr(PK_RFI.CO,'Un joueur sérieux ouvre au CO : 28 % des mains. Voilà votre point de départ, avant même le flop.')],
 ['Rayer des mains',pV('Js Jd','Kh 8c 3d 5s',{t:'Il a ouvert au CO, vous avez payé au bouton. Il mise au flop, puis encore au turn.'})
  +ySt([['Préflop','toute la grille','Paires, as assortis, grosses cartes.'],['Il mise au flop','presque tout reste','Beaucoup de joueurs misent ici par habitude.'],['Il mise encore au turn','la liste se vide','Restent : AK, KQ, KJ, 88, 33, AA, et quelques bluffs.'],['Et vous ?','vos valets ne battent que les bluffs','Ils étaient excellents au départ. Ils sont devenus une main moyenne.']])
  +yWhy('Pourquoi ne pas choisir une seule main ?',yP('Parce que vous vous tromperiez presque toujours, et surtout parce que votre décision dépend des <b>proportions</b>. Si, dans sa liste, une main sur trois est un bluff, vous avez 33 % de chances. Voilà un nombre que l’on peut comparer à un prix.'))],
 ['Vos chances contre une liste',yBa([['TT contre une ouverture UTG',60.7,'61 %'],['TT contre QQ+, AK',36.5,'36 %'],['AQo contre une ouverture bouton',61.8,'62 %'],['AQo contre JJ+, AK',28.2,'28 %']])
  +yP('La même main passe de favorite à perdante. On appelle ces chances l’<b>équité</b> : votre part moyenne du pot si l’on allait à l’abattage.')
  +yMen('la méthode des trois paquets',yP('Triez sa liste en trois : les mains qui me battent, celles que je bats, les tirages. Estimez la taille de chacun. Vous avez votre équité à dix points près, ce qui suffit.'))]],
 tb:{l:[['Sa place','UTG 15 %, bouton 46 % : liste de départ.'],['Chaque action','« Jouerait-il ainsi avec cette main ? » Sinon, je la raye.'],['Trois paquets','Me battent, je bats, tirages.'],['Je compare au prix','Comme toujours.']],ex:yP('Entraînez-vous quand vous êtes hors du coup : devinez la liste, puis regardez l’abattage.')},
 err:[['Rajouter des mains au turn.','Une main rayée ne revient pas. S’il n’aurait pas ouvert 94o, il ne peut pas avoir deux paires, 9 et 4.'],['Attribuer votre propre façon de jouer.','Demandez-vous ce que <b>lui</b> ferait.']],
 coeur:[['Range','Toutes les mains possibles d’un joueur'],['Équité','Ma part moyenne du pot'],['Une action','Réduit la liste, jamais l’inverse'],['Trois paquets','Me battent, je bats, tirages']],
 comp:['On décide contre une liste, pas contre une main.'],
 nx:'Dans une liste, toutes les mains n’ont pas le même poids : as-roi est presque trois fois plus fréquent qu’une paire de rois.',
 quiz:{1:[Qc('Une range, c’est…','toutes les mains qu’un joueur peut avoir',['sa meilleure main','sa position'],'Une liste, pas une devinette.',1),Qc('Quelle ouverture a la range la plus large ?','Le bouton',['UTG','HJ'],'46 % des mains.',1),'kx_rangepct'],
  2:['kx_narrow',pkQ('equityq'),'kx_eqrange',Qc('Un joueur très serré mise au flop, au turn et à la river. Sa range est…','surtout très forte',['large','surtout des bluffs'],'Trois mises d’un joueur prudent : presque aucune main faible ne reste.',2)],
  3:['kx_narrow','kx_eqrange',pkQ('reads')]},go:[['Fiche : ranges','tuto:pkranges']]},

{id:'p32',t:'Compter les combinaisons',min:9,need:[['p31','Une liste de mains']],lead:'Combien de façons d’avoir AA ? Et AK ? La réponse change vos décisions à la river.',
 obj:['Retenir 6, 4 et 12, et savoir d’où ils viennent.','Retirer les cartes déjà visibles.','Utiliser une carte « bloquante ».'],
 s:()=>[
 ['6, 4 et 12',yDef([['Une paire : 6','Quatre as dans le paquet. On en choisit deux : ♠♥, ♠♦, ♠♣, ♥♦, ♥♣, ♦♣. Six façons.'],['Une main assortie : 4','AKs : une façon par signe.'],['Une main dépareillée : 12','AKo : 4 as × 4 rois = 16 façons, moins les 4 assorties.']])
  +yP('Il y a en tout <b>1 326</b> mains de départ : 52 × 51 ÷ 2.')
  +yBa([['AA',6,'6'],['AKs',4,'4'],['AKo',12,'12'],['AK en tout',16,'16']],3)
  +yP('Quand un joueur peut avoir « AA ou AK », il a AK presque trois fois plus souvent.')],
 ['Les cartes visibles changent le compte',pV('Ac Qd','As 8h 3c')
  +ySt([['Combien d’as restent ?','4 − 2 = 2','Un dans votre main, un au flop.'],['Il a AA ?','1 façon','au lieu de 6.'],['Il a AK ?','2 as × 4 rois = 8 façons','au lieu de 16.'],['Il a 88 ?','3 façons','un 8 est sur la table.']])
  +yWhy('Une carte bloquante',yP('Votre as rend les grosses mains adverses plus rares : on dit qu’il les <b>bloque</b>. C’est pour cela qu’on sur-relance parfois en bluff avec A5s plutôt qu’avec 76s. Avec un as en main, l’adversaire a AA deux fois moins souvent, et AK un quart de fois moins.'))],
 ['À la river : un vrai calcul',yP('Il mise tout. Vous pensez qu’il a soit un brelan de 8 ou de 3, soit AK, soit un tirage raté.')
  +ySt([['Il vous bat','88 : 3, 33 : 3, AK : 8','14 façons.'],['Vous le battez','tirages ratés, disons 6 façons'],['Vos chances','6 ÷ 20 = 30 %'],['Son prix','il mise le pot : 33 %'],['Décision','légèrement trop cher : se coucher']])
  +yP('Comptez-vous les façons au jeton près à une vraie table ? Non. Mais « il a deux fois plus de bonnes mains que de bluffs » se calcule, et cela suffit.')]],
 tb:{l:[['Une paire précise','6 façons, 3 si une carte est visible.'],['Une main comme AK','16 façons, 12 si vous tenez un as.'],['Je compte les deux paquets','Me battent : ? Je bats : ?'],['Je compare au prix','Au pot : il me faut 1 bluff pour 2 bonnes mains.']]},
 err:[['Donner le même poids à AA et AK.','6 contre 16.'],['Oublier les cartes du board.','Un 8 au milieu divise les brelans de 8 par deux.']],
 coeur:[['Paire','6 façons'],['Assortie','4 façons'],['Dépareillée','12 façons'],['Paire, une carte visible','3 façons'],['Toutes les mains','1 326']],
 comp:['Vos propres cartes renseignent sur les siennes.'],
 nx:'Si l’on sait compter les bluffs adverses, on peut aussi régler les siens. Voici l’idée d’équilibre.',
 quiz:{1:[pkQ('combos'),Qc('Combien de façons d’avoir JTs ?','4',['12','6','16'],'Une par signe.',1),pkQ('combos')],
  2:['kx_combo',pkQ('combos'),'kx_combo','kx_bc'],3:['kx_combo2','kx_bc','kx_wavg']},go:[['Fiche : bloqueurs','tuto:pkblockers']]},

{id:'p33',t:'L’équilibre : se défendre et bluffer juste',min:11,need:[['p25','Abandons nécessaires à un bluff'],['p21','Le prix']],lead:'Et si votre adversaire connaissait votre stratégie ? L’équilibre est la façon de jouer qu’on ne peut pas punir, même en la connaissant.',
 obj:['Calculer combien de fois se défendre.','Calculer combien de bluffs mélanger.','Savoir quand s’éloigner volontairement de l’équilibre.'],
 s:()=>[
 ['Si vous abandonnez trop',yP('Il mise le pot, 100 dans 100. Son bluff est rentable si vous partez plus d’une fois sur deux. Si vous partez 60 % du temps, il gagne de l’argent <b>avec n’importe quelles cartes</b>.')
  +yP('Pour l’en empêcher, il faut continuer assez souvent :')
  +yOp('défense minimale = pot ÷ (pot + mise)','100 ÷ 200 = 50 %')
  +yWhy('D’où vient-elle ?',yP('C’est simplement le contraire du calcul du bluff. Il a besoin de « mise ÷ (pot + mise) » abandons. Vous gardez donc tout le reste. Les deux additionnés font 100 %. On la note <b>MDF</b>, « minimum defense frequency ».'))],
 ['Si vous bluffez trop, ou jamais',yP('Inversons les rôles : vous misez le pot à la river. Son prix est de 33 %. Si un tiers de vos mises sont des bluffs, payer ou partir lui rapporte <b>exactement la même chose</b> : il ne peut plus bien choisir.')
  +yTb(['Vous misez','Part de bluffs','En clair','Il doit défendre'],[['½ pot','25 %','1 bluff, 3 bonnes mains','67 %'],['¾ pot','30 %','3 bluffs, 7 bonnes mains','57 %'],['pot','33 %','1 bluff, 2 bonnes mains','50 %'],['2 × pot','40 %','2 bluffs, 3 bonnes mains','33 %']])
  +yP('La part de bluffs est <b>son prix</b>. Vous connaissez déjà ces nombres : 25, 33, 40 %.')],
 ['L’équilibre n’est pas le meilleur jeu',yRow(['Équilibré (« GTO »)',yP('Personne ne peut vous exploiter. Utile contre un inconnu ou un très bon joueur.')],['Exploitant',yP('Vous visez la faute de l’autre. Plus rentable, mais vous vous découvrez.')])
  +yDef([['Il abandonne trop','Bluffez plus que l’équilibre.'],['Il paie trop','Ne bluffez plus, misez vos bonnes mains plus cher.'],['Il ne bluffe jamais','Quand il mise gros, partez, même si la défense minimale dit de rester.']])
  +yP('À la plupart des tables, les gens paient trop et bluffent trop peu. L’équilibre sert de point de repère : on sait <b>de combien</b> on s’en écarte, et pourquoi.')]],
 tb:{l:[['On mise la moitié du pot sur moi','Je garde les deux tiers de mes mains.'],['On mise le pot','Je garde la meilleure moitié.'],['Je mise le pot à la river','Un bluff pour deux bonnes mains.'],['Je connais l’adversaire ?','J’oublie l’équilibre et je vise sa faute.']]},
 err:[['Payer « à cause de la MDF » contre un joueur qui ne bluffe jamais.','Elle protège contre des bluffs. S’il n’y en a pas, elle ne protège de rien.'],['Bluffer avec n’importe quoi.','On choisit des mains qui bloquent ses bonnes mains, et sans valeur à l’abattage.']],
 coeur:[['Défense minimale','Pot ÷ (pot + mise)'],['Contre ½ pot','67 %'],['Contre le pot','50 %'],['Bluffs, mise du pot','1 pour 2 bonnes mains'],['Bluffs, ½ pot','1 pour 3 bonnes mains']],
 comp:['À l’équilibre, l’adversaire gagne autant en payant qu’en partant.','On s’écarte de l’équilibre pour punir une faute.'],
 nx:'Pourquoi miser tantôt un tiers, tantôt deux fois le pot ? La forme de votre liste de mains décide.',
 quiz:{1:[pkQ('mdf'),Qc('Il mise le pot. Quelle part de mes mains garder ?','50 %',['33 %','67 %'],'100 ÷ 200.',1),Qc('River, vous misez le pot. Combien de bluffs pour deux bonnes mains ?','1',['2','0'],'33 % de bluffs.',2)],
  2:[pkQ('mdf'),pkQ('bluffratio'),'kx_exploit',pkQ('bluffratio')],3:['kx_vbratio','kx_exploit','kx_mdf']},go:[['Un jeu à trois cartes pour comprendre','tuto:pkakq']]},

{id:'p34',t:'La taille des mises et le tapis restant',min:9,need:[['p33','Bluffs et bonnes mains'],['p24','Board sec ou humide'],['p18','Tapis effectif']],lead:'La taille d’une mise raconte quelque chose. Et la taille des tapis dit jusqu’où une main peut aller.',
 obj:['Associer une taille à une forme de liste.','Calculer le SPR et l’utiliser.','Prévoir les trois mises dès le flop.'],
 s:()=>[
 ['Deux formes de listes',yRow(['Polarisée',yP('Des mains <b>très fortes</b> et des <b>bluffs</b>, rien entre les deux. Elle mise gros.')],['Condensée',yP('Surtout des mains <b>moyennes</b>. Elle mise petit, ou checke.')])
  +yWhy('Pourquoi ?',yP('Une main très forte veut un gros pot. Un bluff veut faire peur. Les deux aiment les grosses mises. Une main moyenne, elle, gagne surtout contre des mains faibles : si la mise est grosse, celles-ci partent.'))],
 ['Choisir sa taille',yTb(['Situation','Taille'],[['Board sec, j’ai relancé avant','⅓ du pot, souvent'],['Board humide, bonne main','⅔ au pot'],['River, main très forte ou bluff','le pot et plus'],['Main moyenne','check, ou petite mise']])
  +yP('Utilisez la <b>même taille</b> pour vos bonnes mains et vos bluffs. Si vous misez gros seulement avec de belles mains, tout le monde le verra en une heure.')],
 ['Le SPR : jusqu’où aller ?',yOp('SPR = tapis effectif ÷ pot, au flop','« stack to pot ratio »')
  +yTb(['Coup','Pot','Tapis','SPR'],[['Ouverture payée','5,5 BB','97 BB','18'],['Avec un 3-bet','16 BB','92 BB','6'],['Avec un 4-bet','45 BB','78 BB','2']])
  +pkExtra({extra:'spr'}).replace(/<h3>.*?<\/h3>/,'')
  +yP('Une paire d’as avec un SPR de 2 : tout miser est évident. Avec un SPR de 18, se faire payer 97 BB avec une seule paire est presque toujours une mauvaise nouvelle.')],
 ['Prévoir les trois mises',yP('Vous voulez mettre tout le tapis au milieu à la river ? Il faut commencer au flop. Pot de 6, tapis de 97, mises de ⅔ :')
  +ySt([['Flop','4','Pot 14.'],['Turn','9','Pot 32.'],['River','21','Pot 74. Il vous reste encore 63 !']])
  +yP('Avec une très grande main, il faut donc miser plus gros plus tôt.')]],
 tb:{l:[['Au flop, je divise','Tapis ÷ pot. Moins de 3 : une bonne paire suffit. Plus de 13 : il faut bien mieux.'],['Ma main est…','très forte ou nulle : gros. Moyenne : petit ou check.'],['Même taille','pour la valeur et pour le bluff.']]},
 err:[['Choisir la taille selon la force de sa main.','C’est le signe le plus facile à lire.'],['Miser trois fois un tiers avec un brelan.','Vous gagnerez un petit pot avec une très grande main.']],
 coeur:[['Polarisée','Très fort ou bluff : grosse mise'],['Condensée','Moyen : petite mise'],['SPR','Tapis effectif ÷ pot au flop'],['SPR sous 3','Plus haute paire : prêt à tout miser'],['SPR après une ouverture','environ 18']],
 comp:['Le tapis restant décide combien vaut une paire.'],
 nx:'L’équilibre, la taille, les listes : tout cela sert surtout à une chose, profiter des fautes précises des gens assis en face.',
 quiz:{1:[pkQ('spr'),Qc('Une range polarisée contient…','des mains très fortes et des bluffs',['des mains moyennes'],'Rien entre les deux.',1),pkQ('spr')],
  2:[pkQ('spr'),pS('SPR de 2. Il fait tapis. Que faites-vous ?','As Kd','Kh 9c 4s','Payer',['Se coucher'],'Plus haute paire, meilleur kicker, tapis court : on ne part pas.',3),pS('SPR de 18. Il relance trois fois de suite, à chaque tour, un joueur très prudent. Que vaut votre main ?','As Kd','Kh 9c 4s 5d 2h','Elle est probablement battue',['Elle est sûrement la meilleure'],'Un joueur prudent ne met pas 97 BB avec moins de deux paires.',3),'kx_valuesize'],
  3:[Qn('Pot de 10, tapis de 130. Vous misez le pot au flop, au turn et à la river, toujours payé. Combien avez-vous mis en tout ?',130,'10, puis 30, puis 90 : total 130. Trois mises du pot vident un tapis de 13 fois le pot.',0,4),pkQ('bluffratio')]},go:[['Fiche : ranges polarisées','tuto:pkpolar'],['Fiche : taille des mises','tuto:pkbetsizing']]},

{id:'p36',t:'Exploiter les profils',min:9,need:[['p17','VPIP et PFR'],['p33','S’écarter de l’équilibre'],['p25','Valeur et bluff']],lead:'La plus grande part de vos gains vient des fautes des autres. Cinq profils, une faute principale chacun, une réponse simple.',
 obj:['Classer un adversaire en vingt minutes.','Connaître la réponse à chaque profil.','Observer sans statistiques, à une vraie table.'],
 s:()=>[
 ['Trois chiffres',yDef([['VPIP','Combien de mains il joue.'],['PFR','Combien il relance avant le flop. L’écart avec le VPIP, ce sont les mains où il se contente de payer.'],['Facteur d’agression (AF)','(mises + relances) ÷ paiements, après le flop. 1 ou moins : passif. 3 et plus : agressif.']])],
 ['Les cinq profils',yTb(['Profil','VPIP / PFR','Sa faute','Votre réponse'],[['<b>Le roc</b>','9 / 7','abandonne trop','volez ses blindes, partez s’il relance'],['<b>Le solide</b> (TAG)','22 / 18','peu de fautes','évitez-le, sauf en position'],['<b>L’agressif</b> (LAG)','32 / 27','bluffe beaucoup','payez plus, tendez des pièges'],['<b>La « station »</b>','50 / 5','paie tout','grosses mises de valeur, zéro bluff'],['<b>Le maniaque</b>','60 / 50','mise tout','laissez-le miser à votre place']])
  +yWhy('La « calling station », votre meilleure cliente',yP('Elle ne vous croit jamais. Ne cherchez pas à la convaincre : misez vos bonnes paires trois fois de suite, plus cher que d’habitude, et renoncez à tout bluff. La plupart des tables amicales sont remplies de ce profil.'))],
 ['Sans statistiques, à une vraie table',yP('En casino, personne n’affiche de chiffres. Mais vingt minutes suffisent :')
  +yQs([['Joue-t-il une main sur deux ?','Il joue trop : station ou maniaque.'],['Relance-t-il ou paie-t-il ?','Il paie : station. Il relance : agressif.'],['Qu’a-t-il montré à l’abattage ?','L’information la plus sûre. Une petite paire à la river ? Il paie tout.'],['Joue-t-il à peine ?','Un roc. S’il se réveille, partez.']])],
 ['Combien de mains avant de conclure ?',yP('Le VPIP devient fiable vers 50 mains, le facteur d’agression bien plus tard. Avant, restez proche d’un jeu solide et n’ajustez que légèrement. Et réévaluez : une station qui vient de perdre gros peut devenir un maniaque.')]],
 tb:{l:[['Tour 1 et 2','Je note pour chacun : joue peu, joue beaucoup.'],['Il paie ou il relance ?','Je complète le profil.'],['Avant chaque mise','« Contre lui, est-ce que je bluffe ? »'],['Il change de comportement','Je recommence l’observation.']]},
 err:[['Bluffer la station « pour lui apprendre ».','Elle n’apprendra pas, et cela vous coûtera un tapis.'],['Punir le maniaque en jouant comme lui.','Attendez une vraie main : il paiera la note tout seul.']],
 coeur:[['Paie tout','Valeur, jamais de bluff'],['Abandonne trop','Bluffer plus'],['Bluffe trop','Payer plus'],['Roc qui relance','Partir'],['VPIP fiable','vers 50 mains']],
 comp:['Chaque profil a une faute principale. On la vise, elle seule.'],
 nx:'Dernière leçon : les tournois, où un jeton gagné ne vaut plus un jeton perdu.',
 quiz:{1:[pkQ('reads'),Qc('VPIP 55 %, PFR 4 %. Quel réglage ?','Miser gros pour la valeur, sans bluff',['Bluffer souvent','Payer toutes ses mises'],'Il paie tout.',2),pkQ('reads')],
  2:[pkQ('reads'),pkQ('reads'),Qc('Un roc (VPIP 9 %) sur-relance votre ouverture. Vous avez JJ.','Me coucher, le plus souvent',['Faire tapis','Sur-relancer'],'Sa liste : QQ, KK, AA, AK. Vos valets sont presque toujours derrière ou à pile ou face.',2),'kx_exploit'],
  3:[Qc('Un joueur a montré à la river une paire de 4 après avoir payé trois mises. Que changez-vous ?','Je mise ma deuxième paire pour la valeur, plus de bluff',['Je bluffe davantage','Rien'],'S’il paie avec une paire de 4, même une main moyenne mérite d’être payée.',3),'kx_exploit',pkQ('reads')]},go:[['Fiche : jeu exploitant','tuto:pkexploit'],['Comparer dans le Labo','#labo']]},

{id:'p35',t:'Les tournois : tapis court et bulle',min:11,need:[['p18','Compter en BB'],['p31','Équité'],['p21','Comparer au prix']],lead:'En tournoi, les blindes montent, les tapis fondent, et l’on ne peut pas racheter de jetons. Deux idées suffisent à éviter les grandes fautes.',
 obj:['Savoir quand ne plus jouer que « tapis ou rien ».','Comprendre pourquoi un jeton perdu coûte plus qu’un jeton gagné.','Adapter votre jeu près des places payées.'],
 s:()=>[
 ['Un tapis qui fond',yP('Vous avez 3 000 jetons. Avec des blindes 50 / 100, c’est 30 BB. Une heure plus tard, en 200 / 400, les mêmes jetons ne font plus que 7,5 BB. À cela s’ajoute souvent l’<b>ante</b>, une petite mise obligatoire de tous les joueurs.')
  +yDef([['Le M','Jetons ÷ coût d’un tour complet (petite blinde + grosse blinde + toutes les antes). C’est le nombre de tours que vous pouvez attendre.']])
  +yTb(['M','Zone','Façon de jouer'],[['Plus de 20','verte','normale'],['10 à 20','jaune','plus agressive'],['6 à 10','orange','première relance décisive'],['Moins de 6','rouge','tapis ou se coucher']])],
 ['Tapis ou rien',yP('À 10 BB, ouvrir à 2,5 BB puis abandonner coûte un quart de votre tapis. Mieux vaut tout miser d’un coup : l’adversaire doit deviner, et vous gagnez souvent les blindes sans vous battre. C’est le <b>push or fold</b>.')
  +yFig(yBa([[5],[8],[10],[12],[15]].map(([S])=>{const r=pkNash(S);return[S+' BB',r.pushPct*100,pc(r.pushPct,0)]})),'Seul contre la grosse blinde, depuis la petite : part des mains à mettre à tapis.')
  +yP('Ces nombres viennent d’un équilibre de <b>Nash</b> : une façon de jouer que l’adversaire ne peut pas punir. À 10 BB, tous les as, tous les rois et toutes les paires partent à tapis.')
  +yMen('sans tableau',yP('À 10 BB ou moins, seul contre la grosse blinde : tapis avec un as, un roi, une paire, ou deux cartes assorties qui se suivent. Avec trois joueurs ou plus derrière vous, soyez bien plus exigeant : une bonne paire, ou un as avec une grosse carte.'))],
 ['Un jeton gagné vaut moins qu’un jeton perdu',yP('Quatre joueurs, 5 000 jetons chacun, trois places payées : 50, 30 et 20 % des gains. Chacun vaut donc <b>25 %</b> des gains. Vous pouvez jouer tout votre tapis à pile ou face. Bonne idée ?')
  +yTwo(['Vous perdez','25 % → 0 %','−25'],['Vous gagnez','25 % → 38,3 %','+13,3 seulement'])
  +yP('Vous avez doublé vos jetons, mais pas votre valeur : le premier prix ne représente que 50 %, on ne peut pas gagner plus.')
  +yOp('équité nécessaire : 25 ÷ 38,3 = 65 %','et non 50 %')
  +yWhy('Le nom de ce calcul',yP('On l’appelle <b>ICM</b>. Il transforme des jetons en part des gains, en calculant la chance de chacun de finir premier, deuxième ou troisième. Vous n’avez pas à le faire de tête : retenez l’ordre de grandeur, 60 à 65 % près des places payées.'))],
 ['La bulle',yP('La <b>bulle</b> est le moment où il ne reste qu’un joueur à éliminer avant les gains. Tout le monde a peur de sortir :')
  +yTb(['Votre tapis','Votre jeu'],[['Très gros','attaquez les tapis moyens, ils ne peuvent pas répondre'],['Moyen','évitez le gros tapis, attendez que le petit saute'],['Très petit','cherchez une occasion correcte avant que les blindes ne vous mangent']])]],
 tb:{l:[['Combien de BB ?','Plus de 20 : normal. 10 ou moins : tapis ou rien.'],['Combien de joueurs après moi ?','Peu : j’élargis.'],['Places payées proches ?','J’exige 60 à 65 % pour payer un tapis.'],['Qui a peur ?','Les tapis moyens. J’attaque leurs blindes.']]},
 err:[['Payer un tapis à la bulle avec AJo « parce que c’est bon ».','Contre une liste normale, vous avez 50 à 55 %. Il en faut 65.'],['Attendre les as avec 5 BB.','Les blindes vous éliminent d’abord. Une main correcte aujourd’hui vaut mieux que des as jamais venus.']],
 coeur:[['Tapis ou rien','À partir de 10 BB et moins'],['M','Jetons ÷ coût d’un tour'],['Bulle','Un éliminé avant les gains'],['Pour payer un tapis à la bulle','environ 65 %'],['À 10 BB, seul contre la BB','58 % des mains à tapis']],
 comp:['Doubler ses jetons ne double pas ses gains.','Mettre la pression vaut mieux que la subir.'],sans:['Les tableaux de Nash et le calcul de l’ICM.'],
 nx:'Vous avez fait le tour. Rejouez des mains avec le coach en mode « M’interroger », puis approfondissez les calculs dans « Maths du poker ».',
 quiz:{1:[Qc('À 8 BB, tous se sont couchés jusqu’à vous en petite blinde. Vous avez A4o.','Tapis',['Payer','Se coucher'],'Tous les as partent à tapis sous 10 BB.',2),pkQ('push'),()=>{const b=pick([200,400,1000]),n=pick([6,8,12,20,25]);return Qn(`<p>Blindes ${b/2} / ${b}. Vous avez ${fm(n*b,0)} jetons. Combien de BB ?</p>`,n,`${fm(n*b,0)} ÷ ${b} = <b>${n}</b>.`,0,1)}],
  2:[pkQ('push'),pkQ('push'),pkQ('mratio'),pkQ('icm')],
  3:[pkQ('icm'),pkQ('mratio'),Qc('Bulle, quatre tapis égaux, trois payés. On fait tapis sur vous. Vous estimez vos chances à 58 %.','Se coucher',['Payer'],'Il en faut environ 65.',3)]},go:[['Fiche : tapis ou rien','tuto:pkpushfold'],['Fiche : ICM','tuto:pkicm'],['Calculateur','pktool:push']]}]}
];
