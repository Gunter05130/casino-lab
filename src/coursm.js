/* ===================================================================
   COURS « MATHS DU JOUEUR » : 28 cours
   =================================================================== */
const mPc=(x,d=1)=>fm(x*100,d)+' %';
/* générateurs */
const mqGain=()=>{const n=pick([100,200,300,500]),m=pick([5,10,20]);return Qn(`<p>${n} tours à ${m} € sur rouge. Résultat moyen, en euros ? (à 2 près)</p>`,-n*m/37,`${n} × ${m} = ${fm(n*m,0)} € misés, dont 2,7 % perdus : <b>−${fm(n*m/37,0)} €</b>.`,2,2)};
const mqEc=()=>{const n=pick([25,100,400,900]),m=pick([1,2,5,10]);return Qn(`<p>${n} tours à ${m} € sur rouge. Écart habituel autour de la moyenne, en euros ?</p>`,m*Math.sqrt(n),`${m} × √${n} = ${m} × ${Math.sqrt(n)} = <b>${m*Math.sqrt(n)} €</b>.`,.5,2)};
const mqSans=()=>{const[t,a,b,e]=pick([['deux as de suite',4/52,3/51,'4/52 × 3/51 : il reste 3 as sur 51 cartes.'],['deux cœurs de suite',13/52,12/51,'13/52 × 12/51.'],['deux figures (V, D, R) de suite',12/52,11/51,'12/52 × 11/51.']]);return Qn(`<p>On tire deux cartes d’un paquet neuf. Chance d’obtenir <b>${t}</b>, en % ?</p>`,a*b*100,`${e} Résultat : <b>${mPc(a*b,2)}</b>.`,.35,2)};
const mqKel=()=>{const p=pick([.52,.53,.55,.6]),C=pick([500,1000,2000]);return Qn(`<p>Pari payé 1 pour 1, gagné ${mPc(p,0)} du temps. Capital ${fm(C,0)} €. Mise de Kelly complète, en euros ?</p>`,(2*p-1)*C,`Avantage : ${fm(p*100,0)} − ${fm((1-p)*100,0)} = ${fm((2*p-1)*100,0)} %. ${fm(C,0)} × ${fm((2*p-1)*100,0)} % = <b>${fm((2*p-1)*C,0)} €</b>.`,1,2)};
const mqBay=()=>{const a=pick([20,30,40]),x=pick([60,80,90]),y=pick([10,20,30]),n1=a*x/100,n2=(100-a)*y/100;return Qn(`<p>À cette table, ${a} joueurs sur 100 bluffent souvent. Un bluffeur mise gros ${x} fois sur 100, un prudent ${y} fois sur 100. Quelqu’un mise gros. Chance que ce soit un bluffeur, en % ?</p>`,n1/(n1+n2)*100,`Sur 100 joueurs : ${a} × ${x} % = ${fm(n1,1)} bluffeurs et ${100-a} × ${y} % = ${fm(n2,1)} prudents misent gros. ${fm(n1,1)} ÷ ${fm(n1+n2,1)} = <b>${fm(n1/(n1+n2)*100,0)} %</b>.`,2,3)};
const mqMoyR=()=>{const[t,g,p]=pick([['Un dé : vous gagnez 5 € sur un 6, vous perdez 1 € sinon',5,1/6],['Une pièce : pile +3 €, face −2 €',null,0],['Une carte : cœur +2 €, sinon −1 €',2,1/4],['Un dé : 5 ou 6 gagne 3 €, sinon −1 €',3,1/3]]);const v=g===null?.5:p*g-(1-p);return Qn(`<p>${t}. Résultat moyen par partie, en euros ?</p>`,v,`Chaque résultat × sa chance, puis on additionne : <b>${sg(v,2)} €</b>.`,.02,2)};

MCOURS.push(
{n:'Fondations',d:'La chance, comment l’écrire, comment la combiner',L:[

{id:'m13',t:'Qu’est-ce qu’une probabilité ?',min:7,lead:'Une probabilité ne prédit pas le prochain coup. Elle dit ce qui se passe quand on recommence longtemps. Tout le reste découle de cette idée.',
 obj:['Calculer une chance en comptant des cas.','Dire ce qu’elle promet, et ce qu’elle ne promet pas.','Éviter le piège des cas inégaux.'],
 s:()=>[
 ['Compter les cas',yP('Un dé a six faces, aucune n’est favorisée. Une seule est un 6. On écrit :')+yOp('chance = cas favorables ÷ cas possibles','le 6 : 1 ÷ 6. Un nombre pair : 3 ÷ 6. Rouge à la roulette : 18 ÷ 37')
  +yFig(yWh(new Set([...REDS]),{c:['18 / 37','rouge']}),'37 cases, 18 rouges, 18 noires, et le zéro.')
  +yP('Le résultat est toujours entre 0 (impossible) et 1 (certain).')],
 ['Ce que cela veut dire en vrai',yP('« Une chance sur six » ne signifie pas qu’en six lancers, le 6 sort une fois. En six lancers, il ne sort <b>aucune</b> fois 33 fois sur 100. La promesse porte sur le long terme :')
  +yTb(['Lancers','Nombre de 6 habituel','En proportion'],[['60','7 à 13','11 à 22 %'],['600','91 à 109','15 à 18 %'],['60 000','9 909 à 10 091','16,5 à 16,8 %']])
  +yP('Plus on joue, plus la <b>proportion</b> se rapproche de 1/6, soit 16,7 %.')
  +yWhy('À quoi sert-elle alors ?',yP('À prendre de bonnes décisions. Vous ne savez pas ce qui sortira, mais vous savez quel choix gagne le plus souvent. C’est exactement ce que fait un assureur : il ignore qui aura un accident, et gagne sa vie quand même.'))],
 ['Le piège des cas inégaux',yP('« Soit je gagne, soit je perds, donc une chance sur deux. » Non : les deux cas ne sont pas <b>également probables</b>. Avec deux dés, le total 7 et le total 2 ne se valent pas :')
  +yHi([2,3,4,5,6,7,8,9,10,11,12].map(n=>[n,(6-Math.abs(7-n))/36,n===7?'on':'']))
  +yP('Il y a six façons de faire 7 (1-6, 2-5, 3-4, et l’inverse), et une seule de faire 2. Avant de diviser, vérifiez que vos cas ont tous la même chance.')]],
 tb:{l:[['Combien de cas en tout ?','37 cases, 52 cartes, 46 cartes inconnues…'],['Combien me vont ?','Je les compte.'],['Tous aussi probables ?','Sinon, je compte plus finement.']]},
 err:[['« 1 chance sur 6 : je l’aurai en six coups. »','Seulement 67 fois sur 100.'],['Croire qu’un événement rare est impossible.','Une chance sur 1 000 arrive… une fois sur 1 000.']],
 coeur:[['Chance','Cas favorables ÷ cas possibles'],['Impossible / certain','0 / 1'],['Rouge','18 sur 37']],comp:['La probabilité parle du long terme, pas du prochain coup.','Les cas doivent être également probables.'],
 nx:'Une même chance s’écrit de trois façons. Passer de l’une à l’autre est un réflexe indispensable.',
 quiz:{1:['simple_prob','simple_prob','simple_prob'],2:['simple_prob','complement',Qc('Un numéro n’est pas sorti en 37 tours. Est-ce surprenant ?','Non, cela arrive plus d’une fois sur trois',['Oui, il aurait dû sortir','Oui, la roue est truquée'],'« 1 sur 37 » ne garantit rien sur 37 tours.',2),Qc('Avec deux dés, quel total est le plus fréquent ?','7',['6','8','12'],'Six façons de l’obtenir.',3),Qc('« Demain il pleut ou non : 50 % ». Où est l’erreur ?','Les deux cas ne sont pas également probables',['Il faut trois cas','Il n’y en a pas'],'Deux possibilités ne font pas une chance sur deux.',3)],
  3:[Qn('Deux dés. Chance que le total soit 10 ou plus, en % ?',100/6,'10 : 3 façons, 11 : 2, 12 : 1. Total 6 sur 36 = 16,7 %.',.6,3),Qc('Une pièce donne 6 fois face sur 10. Est-elle truquée ?','On ne peut pas le dire',['Oui','Non, c’est certain'],'Un tel écart arrive très souvent sur 10 lancers.',2)]}},

{id:'m11',t:'Fractions, pourcentages et cotes',min:8,need:[['m13','Une chance']],lead:'18/37, 48,6 %, « 1,06 contre 1 » : c’est la même chance. Les casinos parlent en cotes, les cours en pourcentages, votre cerveau en « une fois sur… ».',
 obj:['Passer d’une écriture à l’autre.','Retenir les dix conversions utiles.','Comparer une cote et une chance.'],
 s:()=>[
 ['De la fraction au pourcentage',yP('« Pour cent » veut dire « sur cent parties ». 18/37, c’est : sur 100 tours, combien ? On divise, puis on multiplie par 100.')+yOp('18 ÷ 37 × 100 = 48,6 %')
  +yMen('sans machine',yP('Cherchez une fraction voisine que vous connaissez. 9/46 est proche de 9/45, donc 1/5, donc 20 %. Réponse exacte : 19,6 %.'))],
 ['La cote : perdu contre gagné',yP('« 3 contre 1 » signifie : <b>trois échecs pour une réussite</b>. Sur quatre essais, un seul est bon.')
  +yFig(yDo([[.25,'g0','réussites'],[.75,'g4','échecs']]),'3 contre 1 : trois fois plus d’échecs que de réussites.')
  +yOp('de la cote au pourcentage : 1 ÷ (cote + 1)','3 contre 1 : 1 ÷ 4 = 25 %')
  +yWhy('Pourquoi + 1 ?',yP('Parce que la cote ne compte que les échecs. Pour avoir le total des essais, il faut ajouter la réussite. L’oublier est l’erreur classique : 3 contre 1 n’est pas 33 %.'))],
 ['Le tableau à connaître',yTb(['Une fois sur…','Pourcentage','Cote'],[['2','50 %','1 contre 1'],['3','33 %','2 contre 1'],['4','25 %','3 contre 1'],['5','20 %','4 contre 1'],['6','17 %','5 contre 1'],['8','12,5 %','7 contre 1'],['10','10 %','9 contre 1'],['20','5 %','19 contre 1']])
  +yP('Entre deux lignes, estimez. 28 % est entre une fois sur trois et une fois sur quatre.')],
 ['Payé contre vraie cote',yP('Quand un casino dit « payé 35 contre 1 », comparez avec la <b>vraie</b> cote. Un numéro : 36 échecs pour 1 réussite, donc 36 contre 1. On vous paie 35. La différence est le bénéfice du casino.')]],
 tb:{l:[['Une cote ?','J’ajoute 1 : 4 contre 1, donc une fois sur 5, donc 20 %.'],['Un pourcentage ?','Je cherche « une fois sur combien ».'],['On me paie moins que la vraie cote ?','Le pari est mauvais.']]},
 err:[['« 2 contre 1 = 50 %. »','C’est 1 sur 3 : 33 %.'],['Confondre « 35 contre 1 » et « 35 pour 1 ».','« Contre » : on vous rend aussi la mise. « Pour » : la mise est comprise.']],
 coeur:[['1 sur 3','33 %, 2 contre 1'],['1 sur 4','25 %, 3 contre 1'],['1 sur 5','20 %, 4 contre 1'],['Cote vers chance','1 ÷ (cote + 1)']],comp:['La cote compare les échecs aux réussites.'],sans:['Les décimales. 19,6 % ou 20 %, la décision est la même.'],
 nx:'Reste à calculer vite. Quelques astuces suffisent pour tout faire de tête à la table.',go:[['S’entraîner : conversions','drill:conv']],
 quiz:{1:['frac_to_pct','pct_to_odds','odds_to_pct'],2:['frac_to_pct','odds_to_pct','pct_to_odds','odds_to_pct','frac_to_pct'],3:[Qc('Pari payé 4 contre 1, vraie chance 18 %. Bon pari ?','Non',['Oui'],'4 contre 1 demande 20 % pour être quitte.',4),Qc('Pari payé 6 contre 1, vraie chance 1 sur 6. Bon pari ?','Oui',['Non'],'La vraie cote est 5 contre 1 : on vous paie davantage.',4),'odds_to_pct']}},

{id:'m12',t:'Calculer de tête à la table',min:8,need:[['m11','Les pourcentages']],lead:'Personne ne vous demandera 17,3 % de 846. On vous demandera « environ combien ? », en trois secondes, avec du bruit autour.',
 obj:['Prendre n’importe quel pourcentage à partir de 10 %.','Multiplier par 35 et par 1,5.','Savoir quand arrondir.'],
 s:()=>[
 ['Tout part de 10 %',yP('Prendre 10 %, c’est déplacer la virgule d’un cran : 10 % de 80 font 8. Le reste se construit :')
  +ySt([['5 %','la moitié de 10 %','4'],['20 %','deux fois 10 %','16'],['15 %','10 % + 5 %','12'],['25 %','la moitié de la moitié','80, 40, 20'],['1 %','deux crans','0,8']])
  +yP('Perte moyenne à la roulette, 2,7 % : prenez 3 % et retirez un peu. Pour 400 € : 12, donc environ 11 €.')],
 ['Les trois multiplications du casino',yDef([['× 35, un numéro','× 36 moins × 1, ou × 30 plus × 5. Pour 7 € : 210 + 35 = 245.'],['× 1,5, le blackjack','La mise plus sa moitié. 30 € : 45.'],['× 17, un cheval','× 10, + × 7. Pour 5 € : 50 + 35 = 85.']])],
 ['Diviser sans diviser',yP('Le prix au poker est une division. Comparez au lieu de calculer : 22 à payer pour un pot final de 90 ? Un quart de 90 est 22,5. Donc 25 %, tout juste.')
  +yMen('encadrer',yP('Un tiers de 90 est 30, un quart 22,5, un cinquième 18. Placez votre nombre entre les deux repères les plus proches. C’est toujours assez précis.'))],
 ['Quand arrondir ?',yP('Vos estimations sur l’adversaire se trompent souvent de 5 à 10 points. Un calcul à 0,1 % près n’apporte rien. Arrondissez <b>dans le sens prudent</b> : vos chances vers le bas, le prix vers le haut.')]],
 tb:{l:[['Un pourcentage','10 %, puis je double, je coupe, j’ajoute.'],['Une division','Je compare au tiers, au quart, au cinquième.'],['Très serré ?','Le choix importe peu. Je décide et je passe à la suite.']]},
 err:[['Chercher la valeur exacte.','Le temps perdu se voit, et n’améliore rien.'],['Ajouter des pourcentages successifs.','Perdre 50 % puis gagner 50 % ne ramène pas au départ : 100, 50, 75.']],
 coeur:[['× 35','× 30 + × 5'],['× 1,5','Mise + moitié'],['25 %','Moitié de la moitié'],['2,7 %','3 %, un peu moins']],comp:['Encadrer suffit presque toujours.'],
 nx:'Vous savez écrire et calculer une chance. Comment en combiner plusieurs ?',go:[['S’entraîner : calcul mental','drill:mental']],
 quiz:{1:['pct_of','mul35','bj32'],2:['pct_of','payout','pleins','mul35','chips'],3:['pleins','payout',Qn('Un capital de 200 € perd 20 %, puis gagne 20 %. Combien reste-t-il ?',192,'200 → 160 → 192. Il manque 8 €.',.01,4)]}},

{id:'m14',t:'Le contraire, le « et », le « ou »',min:9,need:[['m13','Compter des cas']],lead:'Trois opérations couvrent la plupart des questions du casino : on retire de 1, on multiplie, ou on additionne. Encore faut-il choisir la bonne.',
 obj:['Utiliser le contraire comme raccourci.','Savoir pourquoi « et » multiplie.','Additionner sans compter deux fois.'],
 s:()=>[
 ['Le contraire : 1 moins la chance',yP('Rouge sort 48,6 % du temps. Donc « pas rouge » : 100 − 48,6 = 51,4 %. Simple, et souvent plus rapide que le calcul direct.')+yOp('chance du contraire = 1 − chance')],
 ['« Et » : on multiplie',yP('Rouge <b>et encore</b> rouge, deux tours de suite. Prenez 100 joueurs :')
  +ySt([['Premier tour','environ 49 gagnent'],['Deuxième tour','la moitié environ de ces 49','49 × 48,6 % ≈ 24.'],['Bilan','24 sur 100','0,486 × 0,486 = 23,7 %']])
  +yWhy('Pourquoi multiplier ?',yP('Parce que le deuxième tri s’applique seulement à ceux qui ont passé le premier. On prend une part <b>d’une part</b>. C’est aussi pour cela que le résultat est toujours plus petit que chaque chance seule : exiger deux choses est plus difficile qu’en exiger une.'))
  +yP('Condition : le premier résultat ne doit pas changer le second. C’est vrai à la roulette, faux avec des cartes qu’on ne remet pas.')],
 ['« Ou » : on additionne… sans doublon',yP('Miser sur le 7 <b>ou</b> sur le 12 : 1/37 + 1/37. Aucun problème, une bille ne tombe que dans une case.')
  +yP('Miser sur rouge <b>ou</b> sur la première douzaine :')+yFig(yTa({on:new Set([...Array(36)].map((_,i)=>i+1).filter(n=>REDS.has(n)||n<=12)),onb:['rouge','d1']}),'')
  +ySt([['Rouge','18 numéros'],['Première douzaine','12 numéros'],['Comptés deux fois','6 numéros','Les rouges de 1 à 12.'],['En tout','18 + 12 − 6 = 24','24 sur 37 = 64,9 %']])],
 ['Choisir la bonne opération',yTb(['Phrase','Opération'],[['« ne … pas »','1 − chance'],['« et », « puis », « tous »','multiplier'],['« ou », « l’un des »','additionner, retirer les doublons'],['« au moins un »','le contraire (cours suivant)']])]],
 tb:{l:[['Je dis la phrase à voix basse','« et », « ou », « pas ».'],['Le résultat est-il logique ?','« Et » doit diminuer, « ou » doit augmenter.']]},
 err:[['Additionner pour « et ».','Deux rouges de suite : 48,6 + 48,6 = 97 % ? Absurde.'],['Oublier les doublons.','Rouge ou 1re douzaine : 24 numéros, pas 30.']],
 coeur:[['Contraire','1 − chance'],['Et (indépendants)','Multiplier'],['Ou','Additionner − doublons']],comp:['« Et » donne une part d’une part.'],
 nx:'« Le premier résultat ne change pas le second » : c’est l’idée la plus mal comprise de tout le casino.',
 quiz:{1:['complement','complement','or_excl'],2:['and_indep','or_incl','and_indep','or_excl','complement'],3:['or_incl','and_indep',Qn('Trois paris gagnés chacun 50 % du temps. Chance de gagner les trois, en % ?',12.5,'0,5 × 0,5 × 0,5 = 12,5 %.',.1,2)]}},

{id:'m15',t:'Le hasard n’a pas de mémoire',min:8,need:[['m14','Multiplier les chances']],lead:'Dix rouges de suite. La main vous démange de miser noir. Cette envie a coûté plus d’argent aux joueurs que toutes les erreurs de calcul réunies.',
 obj:['Distinguer « dix rouges de suite » et « un dixième rouge ».','Reconnaître les longues séries comme normales.','Savoir quand le passé compte vraiment.'],
 s:()=>[
 ['Deux questions que l’on confond',yTwo(['Avant de commencer','0,07 %','dix rouges de suite'],['Après neuf rouges','48,6 %','un rouge de plus'])
  +yP('La série entière est rare. Mais une fois neuf rouges sortis, la partie rare est <b>derrière vous</b>. Il ne reste qu’un tour ordinaire, avec 18 cases rouges sur 37.')
  +yWhy('La roue ne peut pas savoir',yP('Comment ferait-elle ? Aucune case ne s’agrandit, la bille ne garde pas de liste. Pour qu’une couleur soit « due », il faudrait un mécanisme. Il n’y en a pas.'))],
 ['Les séries sont normales',yP('Quand on demande à quelqu’un d’inventer 100 tirages, il n’ose presque jamais écrire 6 fois la même couleur. Le vrai hasard le fait tout le temps. Essayez :')
  +`<div class="panel"><div class="row between"><b>100 tours de roulette</b><button class="sm pri" id="mSimS">Lancer 100 tours</button></div><div id="mSimR" class="note">Cliquez pour simuler.</div></div>`],
 ['Et la loi des grands nombres ?',yP('« Il faut bien que cela s’équilibre ! » Non. Après 10 rouges, supposons 1 000 tours ordinaires : environ 486 rouges. Total 496 sur 1 010, soit 49,1 %. La proportion est revenue près de 48,6 % <b>sans qu’aucun noir ne vienne compenser</b>. Les dix rouges ont été noyés, pas rattrapés.')],
 ['Quand le passé compte',yTb(['Jeu','Mémoire ?'],[['Roulette, dés, machines','non'],['Blackjack, entre deux mélanges','<b>oui</b> : les cartes sorties manquent'],['Poker, dans un coup','<b>oui</b> : vous voyez des cartes'],['Loto','non']])]],
 tb:{l:[['Une série impressionnante ?','Je me demande : « qu’est-ce qui a changé dans la roue ? » Rien.'],['Le panneau des derniers numéros','Je l’ignore. Il est là pour me faire miser.'],['Des cartes ?','Là, je regarde ce qui est sorti.']]},
 err:[['« Noir est en retard. »','Un retard suppose un horaire.'],['« Rouge est en forme. »','Même erreur, à l’envers.']],
 coeur:[['Après 9 rouges, chance du rouge','48,6 %'],['Jeux sans mémoire','Roulette, dés, machines'],['Jeu avec mémoire','Blackjack avant mélange']],comp:['Les écarts se diluent, ils ne se compensent pas.'],
 nx:'« Au moins une fois ce soir » : une question qui revient partout, et qui se résout par le contraire.',
 quiz:{1:['fallacy',Qc('Le 17 n’est pas sorti depuis 200 tours. Sa chance au prochain ?','1 sur 37',['Bien plus','Bien moins'],'Toujours la même.',1),Qc('Quel jeu a une mémoire ?','Le blackjack, avant le mélange',['La roulette','Les dés'],'Les cartes sorties ne reviennent pas.',4)],
  2:['fallacy','and_indep','fallacy',Qc('Sur 100 tours, voir 6 fois de suite la même couleur est…','très courant',['très rare','impossible'],'La plupart des soirées en contiennent.',2),Qc('Votre voisin mise noir « parce que rouge est sorti 7 fois ». Sa chance de gagner ?','48,6 %',['70 %','30 %'],'La même que d’habitude. Son raisonnement est faux, sa mise n’est ni pire ni meilleure.',1)],
  3:['streak','streak',Qc('Dix rouges, puis 1 000 tours normaux. L’écart « rouges en trop » a-t-il disparu ?','Non, il est seulement dilué',['Oui, des noirs l’ont compensé'],'La proportion se rapproche de 48,6 %, l’écart en nombre demeure.',3)]}},

{id:'m16',t:'« Au moins une fois »',min:7,need:[['m14','Le contraire et le « et »']],lead:'Combien de tours pour voir sortir votre numéro ? La méthode directe est un cauchemar. Le contraire donne la réponse en une ligne.',
 obj:['Résoudre tout « au moins une fois ».','Éviter l’addition qui dépasse 100 %.','Estimer combien d’essais il faut.'],
 s:()=>[
 ['Pourquoi ne pas additionner',yP('Un 6 en quatre lancers : 4 × 1/6 = 67 % ? Et en sept lancers : 7/6 = 117 % ! Une chance ne dépasse jamais 100 %. L’erreur : on a compté plusieurs fois les parties où le 6 sort deux ou trois fois.')],
 ['Le détour par « jamais »',yP('« Au moins une fois » a un seul contraire : « jamais ». Et « jamais » est facile, c’est « raté <b>et</b> raté <b>et</b> raté… ».')
  +ySt([['Rater un lancer','5/6 = 83,3 %'],['Rater les quatre','0,833 × 0,833 × 0,833 × 0,833 = 48,2 %'],['Au moins un 6','100 − 48,2 = 51,8 %']])
  +yOp('au moins une fois = 1 − (chance de rater)ⁿ','n est le nombre d’essais')],
 ['Votre numéro, ce soir',yBa([10,26,37,60,100,150].map(n=>[n+' tours',(1-(36/37)**n)*100,mPc(1-(36/37)**n,0)]))
  +yP('Après 37 tours, il est sorti seulement 64 fois sur 100. Pour dépasser une chance sur deux, il faut 26 tours. Pour 95 %, il en faut 110.')
  +yMen('combien d’essais pour une chance sur deux ?',yP('Multipliez « une fois sur… » par <b>0,7</b>. Un numéro : 37 × 0,7 = 26. Un brelan au flop, 1 sur 8,5 : 6 flops.'))],
 ['Ce que cela ne dit pas',yP('« 95 % de chances qu’il sorte en 110 tours » ne rend pas le pari rentable : vous aurez payé 110 mises. Et si 60 tours ont déjà été perdus, vous repartez de zéro (cours précédent).')]],
 tb:{l:[['J’entends « au moins une »','Je pense « jamais ».'],['Petites chances, peu d’essais','L’addition donne une idée correcte, un peu trop haute.'],['Une chance sur deux','« Une fois sur… » × 0,7.']]},
 err:[['37 tours, donc sûr.','64 %, pas 100.'],['Croire que l’attente rapproche du succès.','Chaque tour repart à 1 sur 37.']],
 coeur:[['Au moins une fois','1 − (rater)ⁿ'],['Un numéro en 37 tours','64 %'],['Pour 50 %','« Une fois sur… » × 0,7']],comp:['Le contraire de « au moins une » est « aucune ».'],
 nx:'Jusqu’ici, chaque essai repartait de zéro. Avec les cartes, ce n’est plus vrai.',
 quiz:{1:['atleast',Qc('Un 6 au moins une fois en trois lancers : quelle est la première étape ?','Calculer la chance de rater trois fois',['3 × 1/6','1/6 × 1/6 × 1/6'],'On passe par « jamais ».',2),Qc('Contraire de « au moins un as » ?','Aucun as',['Exactement un as','Tous des as'],'« Jamais ».',2),'complement'],2:['atleast','atleast','atleast',Qc('Un événement a 1 chance sur 20. Nombre d’essais pour une chance sur deux ?','14',['10','20','40'],'20 × 0,7 = 14.',3)],3:['compare','atleast',Qn('Un événement a 1 chance sur 10. Combien d’essais pour dépasser une chance sur deux ?',7,'10 × 0,7 = 7. Vérification : 0,9 multiplié 7 fois par lui-même = 47,8 % de tout rater.',0,3)]}}]},

{n:'Probabilités des jeux',d:'Cartes, combinaisons, et nouvelles informations',L:[

{id:'m21',t:'Les cartes : tirer sans remettre',min:8,need:[['m14','Multiplier pour « et »'],['m15','Jeux avec mémoire']],lead:'Chaque carte qui sort change les suivantes. On multiplie toujours, mais le nombre du dessous diminue.',
 obj:['Calculer deux tirages de cartes de suite.','Savoir quelles cartes retirer du compte.','Retrouver les probabilités de départ au poker.'],
 s:()=>[
 ['Un paquet qui maigrit',yP('Quelle chance de recevoir deux as ?')
  +ySt([['Première carte','4 as sur 52','7,7 %'],['Deuxième carte','3 as sur 51','Il manque un as, et il manque une carte.'],['Les deux','4/52 × 3/51 = 0,45 %','une fois sur 221']])
  +yP('Si l’on remettait la première carte, on aurait 4/52 × 4/52 = 0,59 %. Sans remise, c’est plus rare : le premier as a pris une place.')],
 ['Quelles cartes retirer ?',yOp('uniquement celles que vous voyez')
  +yP('Au flop, vous voyez vos 2 cartes et les 3 du milieu : 52 − 5 = <b>47</b> inconnues. Les cartes des autres joueurs ? Vous ne les voyez pas, donc elles restent dans les inconnues.')
  +yWhy('Pourtant, elles ne sont plus dans le paquet !',yP('C’est vrai, mais vous ne savez pas lesquelles. Une carte dans la main du voisin et une carte au fond du paquet sont, pour vous, exactement aussi mystérieuses. Votre carte peut être dans l’une ou dans l’autre avec la même chance.'))],
 ['Les départs au poker',yP('Première carte : n’importe laquelle. Toute la question porte sur la deuxième, parmi 51 :')
  +yTb(['Vous voulez','Bonnes cartes','Chance'],[['Une paire','3 sur 51','5,9 %, 1 sur 17'],['Deux cartes assorties','12 sur 51','23,5 %, 1 sur 4'],['Une paire d’as','','0,45 %, 1 sur 221']])
  +yMen('la première carte est gratuite',yP('Pour « deux cartes pareilles », ne calculez pas la première : elle va toujours. Un seul calcul au lieu de deux.'))]],
 tb:{l:[['Combien de cartes ai-je vues ?','Préflop 2, flop 5, turn 6.'],['Combien en reste-t-il ?','50, 47, 46.'],['Combien sont bonnes ?','Je divise, ou × 2.']]},
 err:[['Garder 52 en bas à chaque étape.','Une carte de moins à chaque tirage.'],['Retirer les cartes supposées des adversaires.','On ne retire que ce qu’on voit.']],
 coeur:[['Cartes inconnues au flop','47'],['Au turn','46'],['Recevoir une paire','1 fois sur 17'],['Deux as','1 fois sur 221']],comp:['Une carte non vue compte comme une carte du paquet.'],
 nx:'Pour les mains plus complexes, multiplier devient long. Il vaut mieux compter les combinaisons.',
 quiz:{1:['noreplace','noreplace',Qc('Au turn, combien de cartes inconnues ?','46',['52','47','44'],'52 − 6.',2)],2:['noreplace',mqSans,mqSans,'pk_rule24'],3:[mqSans,Qc('Cinq adversaires ont jeté leurs cartes sans les montrer. Au flop, combien d’inconnues pour vous ?','47',['37','42'],'Vous ne les avez pas vues : elles restent inconnues.',2),Qn('Chance de recevoir AK (n’importe lesquels), en % ?',1.207,'8 cartes possibles en premier (as ou roi) : 8/52, puis 4 sur 51 : 1,2 %.',.1,3)]}},

{id:'m22',t:'Compter les combinaisons',min:9,need:[['m21','Un paquet qui maigrit']],lead:'Combien de mains de départ existe-t-il au poker ? Combien de grilles au loto ? Une seule recette, en deux étapes.',
 obj:['Compter avec, puis sans l’ordre.','Comprendre pourquoi on divise.','Retrouver 1 326, 6, 4 et 12.'],
 s:()=>[
 ['Étape 1 : compter dans l’ordre',yP('Première carte : 52 choix. Deuxième : 51. En tout 52 × 51 = 2 652 façons de recevoir deux cartes, l’une après l’autre.')
  +`<div class="yrow ybj"><div><b>Un ordre</b>${pkH('As Kh')}</div><div><b>L’autre</b>${pkH('Kh As')}</div></div>`+`<p class="note">Deux ordres, une seule main.</p>`],
 ['Étape 2 : effacer l’ordre',yP('As puis roi, ou roi puis as : c’est la même main. Chaque main a été comptée 2 fois. On divise :')+yOp('2 652 ÷ 2 = 1 326 mains de départ')
  +yWhy('Et avec cinq cartes ?',yP('Cinq cartes se rangent de 5 × 4 × 3 × 2 × 1 = 120 façons : première place 5 choix, deuxième 4, et ainsi de suite. On divise donc par 120. Ce produit se note <b>5!</b> et se lit « factorielle 5 ».'))
  +yOp('C(n, k) = n × (n−1) × … (k nombres) ÷ k!','le nombre de façons de choisir k objets parmi n, sans ordre')],
 ['Les trois nombres du poker',yDef([['Une paire','Choisir 2 as parmi 4 : 4 × 3 ÷ 2 = <b>6</b>.'],['Assortie','AK du même signe : <b>4</b>, un par signe.'],['Dépareillée','4 as × 4 rois − 4 assorties = <b>12</b>.']])],
 ['Le loto, pour voir grand',yP('5 numéros parmi 49, et 1 numéro chance parmi 10 :')
  +yOp('1 906 884 × 10 = 19 068 840 grilles')+yP('En jouant une grille à chaque tirage, trois fois par semaine, il faudrait en moyenne plus de <b>120 000 ans</b>. Compter permet aussi de savoir quand ne pas jouer.')]],
 tb:{l:[['L’ordre compte-t-il ?','Des cartes en main : non.'],['Paire, assortie, dépareillée','6, 4, 12.'],['Une carte est visible ?','La paire passe de 6 à 3.']]},
 err:[['Oublier de diviser.','On compterait chaque main plusieurs fois.'],['Diviser par le nombre de cartes.','Pour 5 cartes, c’est 120, pas 5.']],
 coeur:[['Mains de départ','1 326'],['Paire / assortie / dépareillée','6 / 4 / 12'],['Ranger 3 objets','3! = 6 façons']],comp:['On compte dans l’ordre, puis on efface l’ordre en divisant.'],sans:['Les grands nombres du loto.'],
 nx:'Compter aide aussi à répondre à une question plus subtile : que devient une chance quand on apprend quelque chose ?',
 quiz:{1:['pk_combos',Qc('De combien de façons ranger 4 livres ?','24',['4','16','12'],'4 × 3 × 2 × 1.',2),'combin'],2:['combin','pk_combos','combin','pk_combos'],3:['combin','pk_combos',Qn('Six joueurs. Combien de duels (paires de joueurs) différents ?',15,'6 × 5 ÷ 2 = 15.',0,2)]}},

{id:'m23',t:'Quand une information change tout',min:11,need:[['m13','Cas favorables ÷ cas possibles'],['m21','Cartes vues']],lead:'Le croupier montre un as. Un inconnu mise gros. À chaque information, vos chances changent. Voici comment les mettre à jour sans se tromper.',
 obj:['Calculer une chance « sachant que ».','Retourner une information avec 100 personnes imaginaires.','Éviter l’erreur qui trompe même les médecins.'],
 s:()=>[
 ['« Sachant que » : on réduit le monde',yP('Un numéro est sorti, on vous dit qu’il est <b>rouge</b>. Quelle chance que ce soit le 7 ? Les 19 autres cases n’existent plus. Il reste 18 cas : 1 sur 18, au lieu de 1 sur 37.')
  +yOp('chance de A sachant B = cas où A et B ÷ cas où B')
  +yP('Apprendre quelque chose, c’est rayer des cas. Le reste du calcul ne change pas.')],
 ['L’ordre de la phrase compte',yTwo(['Sachant « as », c’est rouge ?','50 %','2 as rouges sur 4'],['Sachant « rouge », c’est un as ?','8 %','2 as sur 26 rouges'])
  +yP('Les deux phrases se ressemblent, les réponses n’ont rien à voir. Confondre les deux est l’erreur la plus répandue avec les probabilités.')],
 ['Retourner l’information : 100 personnes',yP('À votre table, 30 joueurs sur 100 paient presque tout, 70 sont prudents. À la river, les premiers paient 80 fois sur 100, les autres 30 fois sur 100. Un inconnu vient de payer. Quel type est-ce ?')
  +ySt([['Imaginez 100 joueurs','30 payeurs, 70 prudents'],['Qui paie ?','24 payeurs, 21 prudents','30 × 80 % = 24. 70 × 30 % = 21.'],['Parmi les 45 qui ont payé','24 ÷ 45 = 53 %','de « payeurs »']])
  +yFig(yBa([['Avant',30,'30 %'],['Après avoir payé une fois',53,'53 %'],['Après avoir payé deux fois',75.3,'75 %']]),'Votre opinion sur l’inconnu, information après information.')
  +yWhy('C’est la formule de Bayes',yP('Elle fait peur en symboles, mais la voilà : on imagine 100 personnes, on garde celles qui collent à l’observation, on compte. Une observation ne donne pas une certitude, elle <b>déplace</b> une opinion.'))],
 ['Le piège du point de départ',yP('Un test repère 99 % des tricheurs, et accuse à tort 1 % des innocents. Un joueur sur 1 000 triche. Le test vous accuse. Coupable ?')
  +ySt([['Sur 100 000 joueurs','100 tricheurs, 99 900 innocents'],['Accusés','99 tricheurs et 999 innocents'],['Vraiment coupable','99 ÷ 1 098 = 9 %']])
  +yP('Neuf pour cent ! Quand une chose est rare au départ, même un très bon indice ne suffit pas.')]],
 tb:{l:[['Mon opinion de départ','Combien de joueurs sont ainsi, en général ?'],['L’observation','Qui, dans chaque groupe, agirait comme cela ?'],['J’imagine 100 joueurs','Je garde ceux qui collent.'],['Je déplace mon avis','Un peu, pas complètement.']]},
 err:[['« Il a relancé, donc il a les as. »','Les as sont si rares au départ (1 sur 221) qu’il a presque toujours autre chose.'],['Oublier le point de départ.','C’est le piège du test.']],
 coeur:[['A sachant B','Cas « A et B » ÷ cas « B »'],['Retourner une information','Imaginer 100 personnes']],comp:['Une information raye des cas.','Une observation déplace une opinion, sans la remplacer.'],
 nx:'Appliquons tout cela à la question la plus fréquente du poker : combien de cartes me sauvent ?',
 quiz:{1:['cond','cond',Qc('On vous dit que la carte est une figure (V, D, R). Chance que ce soit un roi ?','33 %',['8 %','25 %'],'4 rois sur 12 figures.',1)],2:['cond',mqBay,'bayes',mqBay],3:['bayes',mqBay,Qc('Indice excellent, mais phénomène très rare. Conclusion ?','Rester prudent, la chance peut rester faible',['C’est presque certain'],'Neuf pour cent dans l’exemple du test.',4)]}},

{id:'m24',t:'Vos outs, et la règle du 2 et du 4',min:8,need:[['m21','47 et 46 cartes inconnues'],['m16','Au moins une fois']],lead:'Pourquoi multiplier par 2 ? Pourquoi par 4 ? Vous avez maintenant tout ce qu’il faut pour le démontrer.',
 obj:['Retrouver la règle au lieu de la croire.','Savoir où elle se trompe.','L’utiliser au bon moment.'],
 s:()=>[
 ['Un out',yP('Un <b>out</b> est une carte qui vous donne la main gagnante. Quatre cœurs visibles, il en reste 9 dans le paquet : 9 outs.')+pV('Ah 5h','Kh 9h 4c')],
 ['Pourquoi × 2',yP('Une carte à venir, 46 inconnues. Chaque out vaut 1/46, soit 2,17 %. On arrondit à 2.')
  +yOp('9 outs : 9 × 2 = 18 %, exact 19,6 %')+yP('La règle est toujours un peu <b>pessimiste</b>. Au-delà de 6 outs, ajoutez 1 point.')],
 ['Pourquoi × 4',yP('Deux cartes à venir : « au moins une » bonne. On passe par « jamais » :')
  +ySt([['Rater le turn','38 sur 47 = 80,9 %'],['Rater la river','37 sur 46 = 80,4 %'],['Rater les deux','65 %'],['Réussir','100 − 65 = 35 %','La règle : 9 × 4 = 36 %.']])
  +yTb(['Outs','× 4','Exact'],[4,6,8,9,12,15].map(o=>[o,o*4+' %',mPc(pkHitP(o,47,2),0)]))
  +yWhy('Pourquoi se trompe-t-elle à 15 ?',yP('Parce qu’elle additionne, et compte deux fois les cas où l’on touche au turn <b>et</b> à la river. Plus il y a d’outs, plus ces doublons pèsent. Correction : au-delà de 8 outs, retirez « outs − 8 ». Pour 15 : 60 − 7 = 53, exact 54.'))],
 ['Lequel utiliser ?',yOp('× 2 presque toujours','× 4 seulement si plus personne ne peut miser après')]],
 tb:{l:[['Mes outs','9, 8, 4…'],['Après cette carte, faudra-t-il encore payer ?','Oui : × 2. Non (à tapis) : × 4.'],['Je compare au prix','20, 25, 33 %.']]},
 err:[['× 4 à chaque flop.','Vous payez pour une carte, vous comptez deux cartes.'],['Compter des outs qui aident aussi l’autre.','Retirez-les.']],
 coeur:[['1 out','≈ 2 % par carte'],['9 outs, une carte','≈ 19 %'],['9 outs, deux cartes','35 %'],['8 outs, deux cartes','31 %']],comp:['× 4 est « au moins une fois », simplifié.'],
 nx:'Au blackjack aussi, tout se joue sur des cartes restantes. Mais le croupier, lui, n’a pas le choix.',go:[['S’entraîner : outs','drill:outs'],['Fiche : outs','tuto:pkouts']],
 quiz:{1:['pk_rule24','pk_outs',Qc('Combien d’outs pour une quinte par les deux bouts ?','8',['4','9'],'Quatre cartes de chaque côté.',1)],2:['pk_rule24','pk_outs','kx_onetwo','pk_rule24'],3:['kx_rule','kx_prob','kx_onetwo']}},

{id:'m25',t:'Les probabilités du blackjack',min:9,need:[['m21','Tirer sans remise'],['m23','Une information change tout']],lead:'Pourquoi le croupier saute-t-il 42 fois sur 100 avec un 6 ? Suivons ses cartes, comme sur un arbre.',
 obj:['Expliquer les chances de sauter.','Calculer votre propre risque.','Voir pourquoi compter les cartes fonctionne.'],
 s:()=>[
 ['Votre risque de sauter',yP('Vous avez 16. Il vous faut un 5 ou moins. Sautent : 6, 7, 8, 9, 10, valet, dame, roi. Huit rangs sur treize :')+yOp('(total − 8) ÷ 13','16 : 8 ÷ 13 = 62 %. 12 : 4 ÷ 13 = 31 %')],
 ['Celui du croupier',yP('Il montre un 6. On suit chaque carte cachée possible, puis chaque tirage, jusqu’à 17 ou plus. L’ordinateur suit tous les chemins et additionne :')
  +yFig(yHi([['17',.166],['18',.107],['19',.107],['20',.102],['21',.097],['saute',.421,'on']]),'Croupier avec un 6 visible, 6 jeux.')
  +yFig(yHi([['17',.122],['18',.122],['19',.122],['20',.367],['21',.038],['saute',.229,'on']]),'Croupier avec un 10 visible, sans blackjack.')
  +yP('Avec un 10, il finit à 20 plus d’une fois sur trois. D’où la règle : contre un 10, un petit total est condamné.')],
 ['Le sabot qui change',yP('Six jeux : 96 cartes valent 10, sur 312, soit 30,8 %. Supposons que beaucoup de petites sont sorties, et qu’il reste 104 cartes dont 40 valent 10 : 38,5 %. Tout ce qui dépend des 10 bascule en votre faveur.')
  +yDef([['True count','Compte Hi-Lo ÷ jeux restants. C’est une mesure simple de cette richesse (cours de blackjack avancé).']])],
 ['L’assurance, vérifiée',yP('Elle paie 2 pour 1 : il faut une chance sur trois. Il y a 96 cartes valant 10 sur 309 inconnues : 31,1 %. Pas assez. À 40 sur 104, en revanche, elle deviendrait bonne.')]],
 tb:{l:[['Mon risque','Total moins 8, sur 13.'],['Le sien','Faible : environ 40 %. Fort : environ 25 %.'],['Assurance ?','Non, sauf si je compte.']]},
 err:[['« Le croupier a toujours un 10 caché. »','31 fois sur 100 seulement.'],['Oublier que vous jouez en premier.','Si les deux sautent, vous perdez.']],
 coeur:[['Cartes valant 10','31 %'],['Risque avec 16','62 %'],['Croupier 5 ou 6','42 % de sauter'],['Croupier 10','23 %'],['Assurance bonne si','plus d’un 10 sur 3 cartes']],comp:['Le sabot a une mémoire, donc les chances varient.'],
 nx:'Dernière question de ce niveau : en 100 essais, combien de réussites faut-il attendre ?',go:[['S’entraîner : blackjack','drill:bj'],['Leçon : la carte du croupier','lecon:b16']],
 quiz:{1:['bj_bust',Qc('Quelle carte visible fait le plus sauter le croupier ?','6',['9','10','As'],'Environ 42 fois sur 100.',2),Qc('Part des cartes valant 10 ?','31 %',['25 %','8 %','40 %'],'4 rangs sur 13.',1)],2:['tc','insurance','bj_bust','tc',Qc('Vous avez 16 : combien de rangs vous font sauter ?','8',['6','7','9'],'16 − 8 = 8 rangs : de 6 à 10, puis valet, dame, roi.',1)],3:['insurance',Qc('Il reste 52 cartes, dont 20 valent 10. L’assurance est-elle bonne ?','Oui',['Non'],'20 ÷ 52 = 38,5 %, plus d’un tiers.',4),'tc','cond']}},

{id:'m26',t:'Combien de fois ? La loi binomiale',min:10,need:[['m16','Répéter un essai'],['m22','Compter les combinaisons']],lead:'Votre numéro sort « en moyenne » une fois en 37 tours. Mais zéro fois ? Deux fois ? Cinq ? La réponse complète tient dans un graphique.',
 obj:['Lire une répartition de résultats.','Comprendre chaque morceau de la formule.','Utiliser moyenne et écart habituel à la place.'],
 s:()=>[
 ['Toutes les possibilités, d’un coup',`<div class="panel"><div class="fields"><label>Nombre de tours<input id="mBiN" type="number" value="37" min="1" max="400"></label><label>Mise<select id="mBiP"><option value="${18/37}">Rouge (18/37)</option><option value="${12/37}">Douzaine (12/37)</option><option value="${1/37}" selected>Plein (1/37)</option></select></label></div><div id="mBiR"></div></div>`
  +yP('Avec un plein sur 37 tours : jamais 36 %, une fois 37 %, deux fois 19 %. Essayez ensuite « rouge » sur 100 tours : une belle cloche apparaît.')],
 ['D’où vient la formule',yP('Prenons trois tours, et cherchons « exactement deux rouges ». Il y a trois façons : RRN, RNR, NRR.')
  +ySt([['Une façon précise','0,486 × 0,486 × 0,514 = 12,2 %','« et » : on multiplie.'],['Combien de façons ?','3','C(3, 2) : choisir quels tours sont gagnés.'],['Au total','3 × 12,2 = 36,5 %']])
  +yOp('nombre de façons × chance d’une façon','C(n, k) × pᵏ × (1 − p)ⁿ⁻ᵏ')
  +yWhy('Lire les symboles',yP('n : nombre d’essais. k : nombre de réussites voulu. p : chance de réussir un essai. pᵏ : « réussir k fois ». (1 − p)ⁿ⁻ᵏ : « rater toutes les autres ».'))],
 ['À la table : moyenne et écart',yP('Personne ne calcule cette formule de tête. Deux nombres la résument :')
  +yOp('moyenne = n × p','100 tours sur rouge : 48,6')+yOp('écart habituel = √(n × p × (1 − p))','√(100 × 0,486 × 0,514) = 5')
  +yP('Les deux tiers des soirées donnent entre 44 et 54 rouges ; 19 sur 20 entre 39 et 59.')
  +yMen('pour rouge ou noir',yP('L’écart est la <b>moitié de la racine</b> du nombre de tours. 100 tours : 5. 400 tours : 10.'))]],
 tb:{l:[['Moyenne','Essais × chance.'],['Écart (chances proches de ½)','Moitié de la racine.'],['Mon résultat est à moins de 2 écarts ?','Rien d’anormal.']]},
 err:[['« 40 rouges sur 100, la roue est truquée. »','40 est à moins de 2 écarts de 48,6. Normal.'],['Oublier le nombre de façons.','RRN n’est qu’un des trois cas.']],
 coeur:[['Moyenne','n × p'],['Écart, rouge ou noir','√n ÷ 2'],['Deux tiers des cas','Moyenne ± 1 écart'],['19 sur 20','Moyenne ± 2 écarts']],comp:['Nombre de façons × chance d’une façon.'],sans:['La formule complète : comprenez-la, l’application la calcule.'],
 nx:'Vous savez combien de fois on gagne. Il reste la question d’argent : combien cela rapporte ?',go:[['Équation : binomiale','#eq3']],
 quiz:{1:['binmean','binmean',Qc('400 tours sur rouge. Écart habituel du nombre de rouges ?','10',['20','5','40'],'√400 ÷ 2.',3)],2:['binsd','binom','binmean','binsd'],3:['binom','binom',Qc('100 tours, 62 rouges. Que penser ?','Surprenant : plus de 2,5 écarts',['Normal','Impossible'],'(62 − 48,6) ÷ 5 = 2,7. Cela arrive moins d’une fois sur 100.',3)]}}]},

{n:'Espérance et risque',d:'Ce que l’on gagne en moyenne, et combien cela secoue',L:[

{id:'m31',t:'L’espérance : le prix d’une décision',min:9,need:[['m13','Le long terme'],['m14','Chances']],lead:'Un seul nombre permet de comparer une mise à la roulette, un bluff et une assurance. On l’appelle l’espérance, et ce n’est qu’une moyenne.',
 obj:['Calculer une espérance en imaginant 100 parties.','Juger une décision, pas un résultat.','Reconnaître un pari gagnant.'],
 s:()=>[
 ['Jouer 100 fois dans sa tête',yP('On lance un dé. Un 6 vous rapporte 4 €, sinon vous perdez 1 €. Faut-il jouer ? Imaginez 600 parties :')
  +ySt([['100 fois un 6','100 × 4 = +400 €'],['500 fois autre chose','500 × 1 = −500 €'],['Bilan','−100 € en 600 parties','soit −0,17 € par partie']])
  +yP('Vous gagnerez certaines fois. Mais chaque partie vous coûte en moyenne 17 centimes. C’est cela, l’<b>espérance</b>, notée E, ou <b>EV</b> au poker.')],
 ['Le raccourci',yOp('E = somme de (chance × gain)','(1/6 × 4) − (5/6 × 1) = −0,17')
  +yTb(['Mise de 1 €','Calcul','Espérance'],[['Rouge','18/37 × 1 − 19/37 × 1','−0,027'],['Un numéro','1/37 × 35 − 36/37 × 1','−0,027'],['Blackjack, bien joué','','−0,005'],['Payer 50 pour un pot de 150, 30 % de chances','0,3 × 150 − 0,7 × 50','<b>+10</b>']])
  +yWhy('Le mot est trompeur',yP('L’espérance n’est pas ce que l’on « espère » gagner. C’est souvent un résultat impossible : aucun lancer ne donne −0,17 €. C’est une moyenne, le prix juste d’une décision répétée.'))],
 ['Une bonne décision peut perdre',yP('Le dernier exemple rapporte +10 en moyenne, et <b>perd 70 fois sur 100</b>. Si vous jugez vos choix d’après le résultat, vous abandonnerez vos meilleures décisions.')
  +yTwo(['Bonne décision, coup perdu','à refaire','la moyenne finit par payer'],['Mauvaise décision, coup gagné','à ne pas refaire','le hasard vous a remercié','bad'])]],
 tb:{l:[['Combien je gagne, combien je perds ?','Les deux montants.'],['À quelle fréquence ?','J’imagine 10 parties.'],['Plus ou moins ?','3 × 150 = 450 contre 7 × 50 = 350 : je joue.']]},
 err:[['« J’ai gagné, donc j’avais raison. »','Un seul résultat ne prouve rien.'],['Regarder seulement la fréquence des gains.','Gagner 9 fois sur 10 est ruineux si la dixième coûte tout.']],
 coeur:[['Espérance','Somme de chance × gain'],['Toute mise à la roulette','−2,7 %'],['Bon pari','E positive']],comp:['On juge une décision sur sa moyenne, pas sur son résultat.'],
 nx:'D’où vient ce −2,7 % commun à presque toutes les mises de la roulette ? De l’écart entre deux cotes.',go:[['Équation : espérance','#eq1'],['S’entraîner : espérance','drill:ev']],
 quiz:{1:[mqMoyR,'ev_game',Qc('Un pari gagne 90 % du temps 1 €, et perd 10 % du temps 20 €. Bon pari ?','Non',['Oui'],'0,9 − 2 = −1,10 € par partie.',2)],2:['ev_game',mqMoyR,'ev_roulette','pk_ev'],3:['pk_ev','kx_ev100','ev_game']}},

{id:'m32',t:'L’avantage de la maison',min:8,need:[['m31','L’espérance'],['m11','La vraie cote']],lead:'Le casino ne triche pas : il paie un peu moins que le prix juste, à chaque fois. Apprenez à lire cette petite différence.',
 obj:['Trouver le paiement juste d’un pari.','Mesurer l’avantage du casino.','Prévoir le coût d’une soirée.'],
 s:()=>[
 ['Le paiement juste',yP('Un numéro perd 36 fois pour 1 réussite. Un jeu parfaitement équitable paierait donc 36 contre 1. Le casino paie 35.')
  +yFig(yBa([['Prix juste',36,'36'],['Payé en vrai',35,'35']],1),'')+yOp('avantage = ce qui manque ÷ nombre de cas','1 ÷ 37 = 2,70 %')],
 ['Comparer les jeux',yBa([['Blackjack, bien joué',.5,'0,5 %'],['Baccara, banque',1.06,'1,06 %'],['Roulette, partage du zéro',1.35,'1,35 %'],['Roulette européenne',2.7,'2,70 %'],['Roulette américaine',5.26,'5,26 %'],['Assurance au blackjack',6.8,'6,8 %'],['Machines à sous',10,'5 à 15 %']],0)
  +yP('Sauf mention contraire, c’est la part gardée sur <b>chaque euro misé</b>, pas sur votre budget.')],
 ['Le coût d’une soirée',yOp('perte moyenne = avantage × total misé')
  +ySt([['40 tours à 10 €','400 € misés'],['Perte moyenne','400 × 2,7 % = 11 €'],['En quatre heures','43 €','160 tours, 1 600 € misés.']])
  +yWhy('Vous misez plus que ce que vous avez',yP('Avec 100 € en poche, on peut miser 1 600 € dans une soirée, car on rejoue ses gains. C’est ce total qui compte. Voilà comment un avantage de 2,7 % finit par vider une poche entière.'))]],
 tb:{l:[['La vraie cote ?','Échecs contre réussites.'],['Combien paie-t-on ?','Moins : je connais le coût.'],['Tours × mise × avantage','C’est le prix de ma soirée.']]},
 err:[['« 2,7 % de mes 100 €, je risque 2,70 €. »','2,7 % de tout ce que vous misez, tour après tour.'],['Croire qu’une méthode change l’avantage.','Elle change la forme des résultats, pas leur moyenne.']],
 coeur:[['Roulette européenne','2,70 %'],['Avec partage','1,35 %'],['Américaine','5,26 %'],['Coût','Avantage × total misé']],comp:['Le bénéfice du casino vient des paiements trop courts.'],
 nx:'Deux jeux au même prix peuvent secouer très différemment. Cela aussi se mesure.',
 quiz:{1:['fair_payout','house_edge',Qc('Un pari gagne 1 fois sur 5. Paiement juste ?','4 contre 1',['5 contre 1','3 contre 1'],'Quatre échecs pour une réussite.',1)],2:['ev_series','house_edge',mqGain,'fair_payout'],3:['house_edge',mqGain,Qc('Pari payé 8 contre 1, une chance sur 10. Avantage du casino ?','10 %',['1 %','20 %'],'Sur 10 parties : +8 − 9 = −1, soit 10 %.',1)]}},

{id:'m33',t:'L’écart-type : mesurer les secousses',min:9,need:[['m31','L’espérance'],['m26','L’écart habituel']],lead:'Rouge et un numéro plein coûtent pareil. Pourtant, l’un donne une soirée calme et l’autre des montagnes russes. Voici le nombre qui les distingue.',
 obj:['Comprendre l’écart-type sans formule.','Le calculer sur une soirée avec une racine.','Choisir un jeu selon son tempérament.'],
 s:()=>[
 ['La distance habituelle à la moyenne',yTb(['Mise de 1 €','Résultats possibles','Écart-type'],[['Rouge','−1 ou +1','<b>1</b>'],['Une douzaine','−1 ou +2','<b>1,4</b>'],['Un numéro','−1 ou +35','<b>5,8</b>']])
  +yP('L’<b>écart-type</b> (noté σ, « sigma ») répond à : « de combien s’éloigne-t-on, d’habitude, de la moyenne ? ». Même espérance partout, −0,027 €, mais un numéro secoue presque six fois plus.')
  +yWhy('Comment le calcule-t-on ?',yP('Pour chaque résultat, on prend sa distance à la moyenne, on la met au carré (pour que les − ne s’annulent pas avec les +), on fait la moyenne, puis on prend la racine pour revenir en euros. La moyenne des carrés s’appelle la <b>variance</b>.'))],
 ['Pourquoi une racine sur plusieurs parties',yP('Sur 100 tours, la secousse n’est pas 100 fois plus grande, mais <b>10 fois</b>. Pourquoi ? Parce que gains et pertes se compensent en partie. Ce sont les variances qui s’ajoutent, et la racine revient à la fin.')
  +yOp('écart total = écart d’un tour × √n','rouge à 10 €, 100 tours : 10 × 10 = 100 €')
  +yFig(yCo(-.027,1,400,{u:'tours'}),'Rouge à 1 €. La zone s’élargit de moins en moins vite, la moyenne descend tout droit.')],
 ['Qui gagne à la fin : la droite ou la racine ?',yTb(['Tours (1 € sur rouge)','Moyenne','Écart habituel'],[['100','−2,70','10'],['1 000','−27','32'],['10 000','−270','100'],['100 000','−2 700','316']])
  +yP('Au début, le hasard domine : on peut très bien gagner. Vers 1 400 tours, les deux se valent. Ensuite, la moyenne écrase tout.')]],
 tb:{l:[['Racine du nombre de tours','100 : 10. 200 : 14. 400 : 20.'],['Fois ma mise','Fois 1,4 sur une douzaine, 6 sur un numéro.'],['C’est ma secousse normale','Mon budget doit pouvoir en supporter deux.']]},
 err:[['Multiplier par n au lieu de √n.','Vous surestimez énormément.'],['Croire qu’une faible secousse est plus rentable.','Le prix est le même.']],
 coeur:[['σ rouge','1'],['σ douzaine','1,4'],['σ numéro','5,8'],['Sur n tours','σ × √n']],comp:['La moyenne grandit comme n, les secousses comme √n.'],
 nx:'Avec une moyenne et un écart, on peut presque tout prévoir, grâce à une courbe célèbre.',go:[['Équation : variance','#eq2']],
 quiz:{1:[mqEc,Qc('Quelle mise secoue le plus ?','Un numéro',['Rouge','Une douzaine'],'σ = 5,8.',1),mqEc],2:['sd_sum',mqEc,'binsd','sd_sum'],3:['sd_sum',Qc('Moyenne −270 €, écart habituel 100 €. Être gagnant est…','très rare',['courant','impossible'],'Il faudrait 2,7 écarts dans le bon sens : moins de 4 fois sur 1 000.',3),'sd_sum']}},

{id:'m34',t:'La courbe en cloche et le long terme',min:10,need:[['m33','Moyenne et écart-type']],lead:'Prenez 2 000 soirées, rangez les résultats en tas : une cloche apparaît. Toujours la même, à la roulette comme au blackjack.',
 obj:['Lire une courbe en cloche.','Estimer vos chances de finir gagnant.','Comprendre ce que « long terme » veut dire.'],
 s:()=>[
 ['Voir la cloche apparaître',`<div class="panel"><div class="row between"><b>2 000 soirées de 100 tours à 10 € sur rouge</b><button class="sm pri" id="mTcl">Simuler</button></div><div id="mTclR"></div></div>`
  +yWhy('Pourquoi cette forme ?',yP('Pour perdre 500 €, il faut presque tout rater : très peu de chemins y mènent. Pour finir près de zéro, il y a des milliards de chemins, mêlant gains et pertes. Le milieu est haut parce qu’il y a plus de façons d’y arriver. Ce résultat s’appelle le <b>théorème central limite</b>.'))],
 ['Les trois repères',yFig(yHi([['−3σ',.0214],['−2σ',.1359],['−1σ',.3413,'on'],['+1σ',.3413,'on'],['+2σ',.1359],['+3σ',.0214]]),'Part des soirées dans chaque tranche, en écarts-types autour de la moyenne.')
  +yTb(['Distance à la moyenne','Part des soirées'],[['moins de 1 σ','68 %, deux sur trois'],['moins de 2 σ','95 %, 19 sur 20'],['moins de 3 σ','99,7 %']])
  +yP('100 tours à 10 € sur rouge : moyenne −27 €, écart 100 €. Deux soirées sur trois finissent donc entre −127 et +73 €.')],
 ['Vos chances de finir gagnant',yBa([['100 tours',35.6,'36 %'],['1 000 tours',18.8,'19 %'],['10 000 tours',.34,'0,3 %']])
  +yP('Le casino, lui, est du bon côté de la même courbe : il joue des millions de tours. Le long terme est sa maison.')],
 ['La loi des grands nombres',`<div class="panel"><div class="row between"><b>Part de rouge sur 5 000 tours, cinq joueurs</b><button class="sm pri" id="mLln">Relancer</button></div><svg class="chart" id="mLlnC" style="height:220px"></svg><p class="note">Pointillé : 48,65 %.</p></div>`
  +yP('Les cinq courbes se rejoignent. Attention : c’est la <b>proportion</b> qui se stabilise. L’écart en <b>nombre</b> de rouges, lui, continue de grandir.')]],
 tb:{l:[['Moyenne','Mise × tours × 2,7 %.'],['Écart','Mise × √tours.'],['Fourchette','Moyenne ± 2 écarts : mon résultat y sera 19 fois sur 20.']]},
 err:[['« Sur le long terme, je me referai. »','C’est l’inverse : le long terme rapproche de la moyenne, qui est négative.'],['Croire qu’un résultat à 1 écart est exceptionnel.','Une soirée sur trois le dépasse.']],
 coeur:[['± 1 σ','68 %'],['± 2 σ','95 %'],['Gagnant après 100 tours (rouge)','36 %'],['Après 10 000','0,3 %']],comp:['Le milieu est haut parce que plus de chemins y mènent.','La proportion se stabilise, pas le compte.'],
 nx:'Certains croient échapper à cette courbe en doublant après chaque perte. Regardons.',go:[['Équation : théorème central limite','#eq4']],
 quiz:{1:[Qc('Part des résultats à moins de 2 écarts-types ?','95 %',['68 %','50 %'],'19 sur 20.',2),mqEc,mqGain],2:['ci95','pwin','ci95',mqGain],3:['pwin','pwin','ci95']}},

{id:'m35',t:'Les séries, et le piège des martingales',min:9,need:[['m16','Au moins une fois'],['m32','L’avantage ne change pas']],lead:'Doubler après chaque perte gagne presque tous les soirs. C’est exact. Et c’est précisément ce qui la rend dangereuse.',
 obj:['Calculer la chance d’une longue série.','Voir la perte cachée d’une montante.','Répondre à « ça marche, je l’ai testé ».'],
 s:()=>[
 ['Doubler, et doubler encore',yTb(['Perte n°','Mise','Perdu en tout'],[1,2,3,4,5,6,7,8].map(k=>[k,2**(k-1)+' €',(2**k-1)+' €']))
  +yP('Chaque victoire rattrape tout et laisse 1 €. Huit pertes : 255 € perdus, et il faudrait miser 256 € pour continuer. La table ou votre portefeuille dit stop.')],
 ['Une série de huit, est-ce rare ?',yTwo(['Sur huit tours précis','0,5 %','(19/37)⁸'],['Au cours d’une longue soirée','bien plus','car il y a des centaines de départs possibles','bad'])
  +`<div class="panel"><div class="fields"><label>Nombre de tours joués<input id="mStN" type="number" value="200" min="10" max="5000"></label><label>Pertes de suite<input id="mStK" type="number" value="8" min="2" max="20"></label></div><div id="mStR"></div></div>`],
 ['Le vrai bilan',yP('Une montante limitée à huit coups, départ à 1 € :')
  +ySt([['99,5 % du temps','+1 €'],['0,5 % du temps','−255 €'],['En moyenne','0,995 − 1,233 = −0,24 € par montante']])
  +yWhy('Aucun ordre de mises ne peut gagner',yP('Chaque euro posé perd 2,7 centimes en moyenne, qu’il soit le premier ou le huitième d’une montante. Additionner des nombres négatifs donne toujours un nombre négatif. Une progression ne fait que <b>déplacer</b> les pertes : moins souvent, mais plus grosses.'))],
 ['« Je l’ai testé, ça marche »',yP('Tester vingt soirées montre souvent dix-huit gains. C’est la forme du piège : on voit les petits gains, pas encore la perte qui les efface tous. Le Labo joue des milliers de séances et montre la fin de l’histoire.')]],
 tb:{l:[['Quel est mon plus gros coup possible ?','2 multiplié par lui-même : 8 pertes, 256.'],['Puis-je le perdre ?','Sinon, je ne commence pas.'],['Je fixe la fin avant','Nombre de paliers et perte maximale.']]},
 err:[['« Huit de suite n’arrive jamais. »','Regardez le calculateur avec 500 tours.'],['Passer à la table au maximum plus élevé.','Vous repoussez la perte, et vous l’agrandissez.']],
 coeur:[['Perte après k doublages','2ᵏ − 1'],['Huit pertes','255 mises'],['Effet sur l’espérance','Aucun']],comp:['Une montante change la forme des résultats, pas leur moyenne.'],
 nx:'Une dernière question sur l’argent : avec quelle somme commencer, et quand s’arrêter ?',go:[['Équation : martingale','#eq6'],['Leçon : les montantes','lecon:r33']],
 quiz:{1:[()=>{const k=pick([4,5,6,7]);return Qn(`<p>Martingale à 1 €. Perte totale après ${k} défaites de suite, en euros ?</p>`,2**k-1,`2 multiplié ${k} fois par lui-même, moins 1 : <b>${2**k-1}</b>.`,0,1)},Qc('Une martingale change l’espérance…','pas du tout',['un peu','beaucoup'],'−2,7 % de chaque euro misé.',3),'fallacy'],2:['martingale','streak','martingale','streak'],3:['streak',Qc('Un ami a gagné 19 soirées sur 20 avec sa montante, 20 € à chaque fois. La vingtième a coûté 600 €. Bilan ?','−220 €',['+380 €','−580 €'],'19 × 20 − 600 = −220.',4),'martingale']}},

{id:'m36',t:'La ruine et la taille du capital',min:10,need:[['m34','Le hasard et la moyenne'],['m35','Une fin fixée à l’avance']],lead:'Vous avez 100 €, vous en voulez 200. Une grosse mise, ou cent petites ? La réponse surprend presque tout le monde.',
 obj:['Comprendre pourquoi petit à petit est pire quand le jeu est défavorable.','Estimer le risque de tout perdre quand il est favorable.','Dimensionner un capital.'],
 s:()=>{const f=(b,g)=>1-ruinR(b,g);return[
 ['Doubler 100 € à la roulette',yBa([['Une mise de 100 €',f(1,1)*100,mPc(f(1,1))],['Des mises de 20 €',f(5,5)*100,mPc(f(5,5))],['Des mises de 10 €',f(10,10)*100,mPc(f(10,10))],['Des mises de 5 €',f(20,20)*100,mPc(f(20,20))],['Des mises de 1 €',f(100,100)*100,mPc(f(100,100))]],0)
  +yWhy('Pourquoi les petites mises perdent',yP('Avec cent petites mises, vous passez des heures à la table et la moyenne négative a tout le temps d’agir. Avec une seule, vous ne payez le prix qu’une fois. Contre un jeu défavorable, <b>le temps est votre ennemi</b>.'))
  +yP('Cela ne veut pas dire qu’il faut tout miser ! Les petites mises achètent du temps de jeu, ce qui est très bien si c’est votre but. Elles ne sont simplement pas un moyen de gagner.')],
 ['Quand le jeu est favorable, tout s’inverse',yP('Un bon joueur de poker ou un compteur de cartes a la moyenne avec lui. Le temps devient son allié, à condition de <b>survivre</b> au début.')
  +yOp('risque de ruine = exp(−2 × gain moyen × capital ÷ σ²)','exp : une fonction qui rapproche de zéro très vite')
  +yBa([[10],[20],[30],[40]].map(([c])=>{const r=Math.exp(-2*.05*c*100/81);return[c+' caves',r*100,mPc(r,r<.01?1:0)]}))
  +yP('Bon joueur de poker : +5 BB pour 100 mains, écart 90. Avec 10 caves, il se ruine près de 3 fois sur 10. Avec 30, moins de 3 fois sur 100.')],
 ['Ce qu’il faut retenir de la formule',yUl(['Doubler le capital <b>met le risque au carré</b> : 29 % devient 8 %.','Doubler l’avantage a le même effet.','Doubler les secousses est terrible : elles comptent au carré, il faut quatre fois plus de capital.'])]]},
 tb:{l:[['Le jeu m’est-il favorable ?','Sinon, je paie un loisir : budget fixe.'],['Je veux que cela dure ?','Petites mises, beaucoup de tours.'],['J’ai un avantage ?','30 caves au poker, 500 unités au blackjack.']]},
 err:[['« Petites mises, donc sans danger. »','0,4 % de chances de doubler avec des mises de 1 €.'],['Jouer favorable, avec trop peu.','Un bon joueur ruiné ne profite jamais de son avantage.']],
 coeur:[['Jeu défavorable','Le temps joue contre vous'],['Jeu favorable','Le temps joue pour vous'],['Poker','30 caves'],['Doubler le capital','Risque au carré']],comp:['Il faut survivre pour que la moyenne se voie.'],sans:['La formule exponentielle.'],
 nx:'Les maths sont en place. L’adversaire suivant est plus redoutable : votre propre cerveau.',go:[['Équation : ruine du joueur','#eq5']],
 quiz:{1:[Qc('Roulette, 100 € à doubler. Meilleure chance ?','Tout en une fois',['En 20 mises','En 100 mises'],'Moins de tours, moins de prix payé.',1),'pk_bank',Qc('Contre un jeu défavorable, le temps est…','contre vous',['avec vous'],'Chaque tour coûte.',1)],2:['ruin_cmp','pk_bank','ror','ruin_cmp'],3:['ror','ror',Qc('Risque de ruine 20 % avec un capital donné. Avec le double ?','4 %',['10 %','40 %'],'0,2 × 0,2 = 0,04.',3)]}}]},

{n:'Le joueur complet',d:'Les pièges de l’esprit, l’argent, le choix des tables, et savoir s’arrêter',L:[

{id:'m51',t:'Les biais qui font perdre',min:9,need:[['m15','Pas de mémoire'],['m31','Juger une décision']],lead:'Connaître les probabilités ne protège pas. Même les mathématiciens tombent dans ces sept pièges, surtout à deux heures du matin.',
 obj:['Nommer les sept pièges.','Les reconnaître chez vous, sur le moment.','Avoir une parade pour chacun.'],
 s:()=>[
 ['Les pièges sur le hasard',yDef([['Le sophisme du joueur','« Noir est dû. » La roue n’a pas de mémoire.'],['La main chaude','« Je suis en veine. » Vos gains passés ne changent pas le prochain tour.'],['L’illusion de contrôle','Choisir ses numéros, souffler sur les dés. Le geste rassure, il ne change rien.'],['Le presque gagné','La bille s’arrête à côté du 17. C’est une perte comme une autre, mais elle donne envie de rejouer.']])],
 ['Les pièges sur l’argent',yDef([['Le coût déjà payé','« J’ai mis trop pour abandonner. » Ce qui est au pot n’est plus à vous.'],['La poursuite des pertes','Perdre 100 € fait environ deux fois plus mal que gagner 100 € ne fait plaisir. D’où l’envie de se refaire, coûte que coûte.'],['L’argent du casino','« Je joue avec leurs gains. » Non : un gain est à vous dès qu’il est dans votre poche.']])
  +yWhy('Pourquoi le cerveau fait cela',yP('Il a appris à chercher des causes partout, parce que c’est utile dans la vie courante. Un bruit dans l’herbe a une cause. Une série de rouges, non. Au casino, ce réflexe tourne à vide, et il coûte.'))],
 ['La mémoire arrange les choses',yP('On se souvient des grosses victoires et des malchances injustes, rarement des petites pertes banales. C’est pourquoi tant de joueurs se disent « à peu près à l’équilibre ». La seule parade : <b>noter</b> chaque séance, date et montant. Dix secondes, et l’illusion disparaît.')]],
 tb:{l:[['J’ai envie d’augmenter ma mise. Pourquoi ?','Si la réponse parle du passé, je ne le fais pas.'],['« Si j’arrivais maintenant, jouerais-je ce coup ? »','La meilleure question contre le coût déjà payé.'],['Je note mon résultat','Même quand il fait mal.']]},
 err:[['Croire qu’on est immunisé.','Savoir le nom d’un piège ne suffit pas. Il faut une règle décidée avant.']],
 coeur:[['Parade au coût déjà payé','« Et si j’arrivais maintenant ? »'],['Parade à la mémoire','Noter chaque séance'],['Perdre 100 €','Fait 2 fois plus mal que gagner 100 € ne plaît']],comp:['Le cerveau cherche des causes là où il n’y en a pas.'],
 nx:'La meilleure défense contre soi-même est un budget décidé à froid.',
 quiz:{1:['bias','bias','fallacy'],2:['bias','bias',Qc('Vous perdez 200 €. Quelle pensée est un piège ?','Je double pour revenir à zéro',['Mon budget est atteint, j’arrête','Je note ma perte'],'La poursuite des pertes.',2),Qc('« J’ai déjà mis 150 dans ce pot. » Que fait cette phrase dans votre décision ?','Rien, elle n’y a pas sa place',['Elle oblige à payer','Elle justifie un bluff'],'Seuls comptent le prix restant et vos chances.',2)],
  3:[Qc('Deux joueurs : A a perdu 100 €, puis regagné 100 €. B n’a pas joué. En moyenne, A se sent…','plus mal que B',['aussi bien','mieux'],'La douleur de la perte pèse plus que le plaisir du gain.',2),'bias','bias']}},

{id:'m52',t:'Budget, mise, séance',min:9,need:[['m33','La secousse d’une soirée'],['m32','Le coût d’une soirée'],['m51','Décider à froid']],lead:'Trois nombres écrits avant d’entrer valent mieux que toute la volonté du monde une fois assis.',
 obj:['Fixer un budget qui ne vous manquera pas.','En déduire une mise.','Choisir un point d’arrêt utile.'],
 s:()=>[
 ['Dans cet ordre',ySt([['Le budget du mois','ce que vous pourriez brûler sans conséquence','Après le loyer, l’épargne et les autres loisirs.'],['Le budget de la soirée','le mois ÷ nombre de sorties'],['La mise','le budget de la soirée ÷ 50','200 € : 4 € par tour.'],['La durée','fixée aussi']])
  +yWhy('Pourquoi 50 ?',yP('Une soirée de 160 tours sur rouge secoue d’environ 13 mises, et coûte 4 mises en moyenne. Deux grosses secousses plus le coût font 30. Avec 50 mises, vous jouez presque toujours jusqu’à la fin prévue. Avec 10, votre soirée peut durer un quart d’heure.'))],
 ['Limite de perte, limite de gain',yTb(['Règle','Ce qu’elle fait','Ce qu’elle ne fait pas'],[['Limite de perte','protège le reste de votre argent','n’améliore pas vos chances'],['Limite de gain','fait repartir gagnant certains soirs','ne rend pas le jeu gagnant'],['Limite de temps','réduit le total misé, donc le coût','']])
  +yP('Seule la limite de <b>temps</b> diminue réellement la perte moyenne : moins de tours, moins d’euros misés. Les autres choisissent la forme de vos soirées.')],
 ['Rendre la limite solide',yUl(['Entrez avec le budget en espèces, laissez la carte à la maison ou au vestiaire.','Convertissez une seule fois.','Mettez de côté chaque gain qui dépasse votre objectif, dans une autre poche.','Dites votre limite à quelqu’un. On triche moins quand on l’a dite à voix haute.'])]],
 tb:{l:[['Budget ÷ 50','C’est ma mise. Je ne la monte pas.'],['Une alarme','À l’heure prévue, je regarde où j’en suis.'],['Budget fini ?','La soirée aussi. Je peux regarder les autres jouer.']]},
 err:[['Décider de la limite en cours de route.','On la décide toujours plus haut.'],['Retirer de l’argent sur place.','Si vous êtes devant le distributeur, la limite n’existe plus.']],
 coeur:[['Mise','Budget ÷ 50'],['Ce qui réduit vraiment le coût','Moins de tours'],['Limite de perte','Protège, n’améliore pas']],comp:['Une limite n’a de valeur que fixée avant.'],
 nx:'Votre budget est prêt. À quelle table va-t-il durer le plus longtemps ?',go:[['Portefeuille','#portefeuille']],
 quiz:{1:[()=>{const b=pick([100,150,250,300,500]);return Qn(`<p>Budget de soirée : ${b} €. Mise conseillée par tour, en euros ?</p>`,b/50,`${b} ÷ 50 = <b>${fm(b/50,0)} €</b>.`,.5,1)},Qc('Qu’est-ce qui diminue vraiment la perte moyenne ?','Jouer moins de tours',['Une limite de gain','Changer de table'],'La perte suit le total misé.',2),'session'],2:['session','session','ev_series',mqGain],3:['session',Qc('Vous atteignez votre limite de perte en 20 minutes. Bonne conclusion ?','Ma mise était trop grosse pour mon budget',['Il fallait continuer','La table était froide'],'Moins de 50 mises : soirée courte.',1),'session']}},

{id:'m53',t:'Choisir ses jeux et ses tables',min:8,need:[['m32','L’avantage de la maison'],['m52','Budget et mise']],lead:'À mise égale, une heure peut coûter 1 € ou 50. Ce choix-là se fait debout, en trente secondes, avant de sortir un jeton.',
 obj:['Comparer deux tables en coût par heure.','Lire les règles qui comptent.','Reconnaître les jeux chers.'],
 s:()=>[
 ['Le coût par heure',yOp('tours par heure × mise × avantage')
  +yTb(['À 5 € la mise','Tours / h','Avantage','Coût / h'],[['Blackjack, bien joué','70','0,5 %','<b>1,75 €</b>'],['Roulette, partage','40','1,35 %','<b>2,70 €</b>'],['Roulette européenne','40','2,70 %','<b>5,40 €</b>'],['Blackjack 6 pour 5','70','1,9 %','<b>6,65 €</b>'],['Roulette américaine','40','5,26 %','<b>10,50 €</b>'],['Machine à sous (1 €)','600','8 %','<b>48 €</b>']])
  +yP('La machine demande pourtant une mise cinq fois plus petite. C’est la <b>vitesse</b> qui coûte.')],
 ['Que regarder ?',yDef([['Roulette','Un seul zéro. Et demandez si les mises simples sont partagées ou « en prison » sur le zéro : le prix est divisé par deux.'],['Blackjack','Payé 3 pour 2. Puis : croupier qui reste à 17, double après séparation.'],['Poker','Le niveau des joueurs compte plus que tout. Cherchez une table où l’on parle, où l’on rit, et où l’on paie beaucoup.'],['À éviter','Paris annexes, assurances, loteries, machines très rapides.']])],
 ['Le minimum de la table',yP('Une table à 10 € minimum avec 200 € en poche, c’est 20 mises : trop court. Mieux vaut une règle un peu moins bonne à 5 € qu’une excellente table que votre budget ne supporte pas.')]],
 tb:{l:[['Le minimum','Mon budget contient-il 50 fois ce minimum ?'],['La règle clé','Un zéro ? 3 pour 2 ?'],['La vitesse','Table pleine : moins de tours, c’est tant mieux.'],['Un doute ?','Je regarde dix minutes avant de m’asseoir.']]},
 err:[['« Petite mise, donc petit coût. »','À 600 tours par heure, non.'],['Choisir la table selon les numéros sortis.','Lisez les règles, pas le panneau.']],
 coeur:[['Coût par heure','Tours × mise × avantage'],['Roulette','Un zéro, avec partage'],['Blackjack','3 pour 2'],['Le plus cher à l’heure','Machines à sous']],comp:['La vitesse coûte autant que l’avantage.'],
 nx:'Il reste le chapitre le plus important, et le plus court.',
 quiz:{1:['gamechoice',Qc('Quel jeu coûte le plus cher à l’heure, à budget modeste ?','La machine à sous',['La roulette européenne','Le blackjack bien joué'],'La vitesse : des centaines de parties par heure.',1),Qc('La règle à chercher à la roulette ?','Un seul zéro, avec partage',['Deux zéros','Un maximum élevé'],'1,35 % sur les chances simples.',2)],2:['gamechoice','house_edge',()=>{const m=pick([5,10,20]);return Qn(`<p>Roulette européenne, 40 tours par heure à ${m} €. Coût moyen d’une heure, en euros ?</p>`,40*m*.027,`40 × ${m} × 2,7 % = <b>${fm(40*m*.027,1)} €</b>.`,1,1)},Qc('Même mise, même avantage. Qui perd le plus en une heure ?','Celui qui joue le plus vite',['Celui qui joue le plus lentement','Pareil'],'Plus de tours, donc plus d’argent misé.',1),'gamechoice'],3:['gamechoice',Qc('200 € en poche. Table A : 5 € minimum, 2,7 %. Table B : 25 € minimum, 1,35 %. Laquelle ?','A',['B'],'À B, vous n’avez que 8 mises : la soirée peut finir en dix minutes, et chaque tour coûte 34 centimes contre 13.',3),Qn('Machine : 500 parties par heure à 0,50 €, avantage 10 %. Coût par heure, en euros ?',25,'500 × 0,5 × 10 % = 25 €.',.5,1),'house_edge']}},

{id:'m54',t:'Jouer de façon responsable',min:6,need:[['m52','Budget, mise, séance'],['m31','L’espérance']],lead:'Les maths disent une chose simple : sur la durée, presque tous les jeux de casino coûtent de l’argent. Le jeu est un loisir payant. Il doit le rester.',
 obj:['Reconnaître les signaux d’alerte.','Avoir trois règles simples.','Savoir à qui parler.'],
 s:()=>[
 ['Les signaux d’alerte',yUl(['Je joue pour <b>me refaire</b>, plus pour m’amuser.','Je mens sur le temps ou l’argent.','J’emprunte, ou j’utilise l’argent d’autre chose.','Je pense au jeu quand je devrais penser à autre chose.','J’augmente les mises pour ressentir la même chose.'])
  +yP('Un seul suffit pour s’arrêter quelques semaines, et en parler.')],
 ['Trois règles',yQs([['Un budget de loisir','Comme pour un concert : l’argent est dépensé en entrant.'],['Jamais pour résoudre un problème d’argent','L’espérance est négative. Elle ne peut qu’aggraver le problème.'],['Jamais triste, en colère ou après avoir bu','Ce sont les moments où l’on oublie les deux premières.']])
  +yWhy('Pourquoi en parler dans un cours de maths ?',yP('Parce que les calculs de ce parcours peuvent donner un sentiment de maîtrise. Comprendre la roulette ne la rend pas gagnante. Le savoir et l’accepter est la meilleure protection.'))],
 ['Se faire aider',yP('En France, <b>Joueurs Info Service</b> répond au <b>09 74 75 13 13</b>, tous les jours de 8 h à 2 h, de façon anonyme et sans surcoût. Les proches peuvent appeler aussi.')
  +yP('On peut aussi demander à être interdit de jeux, gratuitement, auprès de l’Autorité nationale des jeux. La mesure vaut pour les casinos et les sites autorisés, trois ans au minimum.')
  +yP('Ailleurs, chaque pays a son service : votre médecin saura vous orienter.')]],
 tb:{l:[['Avant d’entrer','Je me demande comment je me sens.'],['Pendant','M’amusé-je encore ? Sinon, je pars.'],['Après','Je ne calcule pas comment récupérer. C’était le prix du billet.']]},
 err:[['Attendre une grosse perte pour réagir.','Les signaux arrivent bien avant.']],
 coeur:[['Joueurs Info Service','09 74 75 13 13'],['Le signal principal','Jouer pour se refaire']],comp:['Comprendre un jeu ne le rend pas gagnant.'],
 nx:'Le dernier niveau s’adresse aux situations où vous avez un avantage : comment l’exploiter sans se ruiner.',
 quiz:{1:[Qc('Quel comportement est un signal d’alerte ?','Augmenter ses mises pour se refaire',['Fixer un budget avant de jouer','Partir à l’heure prévue'],'Le signal principal.',1),Qc('L’argent du jeu doit être…','un budget de loisir',['celui du loyer, si je suis sûr de moi','emprunté puis rendu'],'Déjà dépensé en entrant.',2),Qc('Jouer peut-il résoudre un problème d’argent ?','Non',['Oui, avec une bonne méthode','Oui, avec de la chance'],'L’espérance est négative.',2)],
  2:[Qc('Un ami emprunte pour jouer. Que faire ?','En parler avec lui et proposer Joueurs Info Service',['Lui prêter davantage','Lui apprendre la martingale'],'L’appel est anonyme, et ouvert aux proches.',3),Qc('Vous êtes en colère après une dispute. Aller au casino ?','Non, pas ce soir',['Oui, ça détend'],'Le moment où les règles lâchent.',2),Qc('Vous perdez tout votre budget en une heure. Et maintenant ?','La soirée de jeu est finie',['Je retire un peu','Je joue les jetons d’un ami'],'C’était le prix prévu.',2),Qc('Après ce parcours, la roulette est-elle devenue gagnante ?','Non, je la comprends seulement mieux',['Oui'],'−2,7 %, quoi qu’on fasse.',2)],
  3:[Qc('Lequel de ces joueurs prend le moins de risques pour sa vie ?','Il perd 40 € par mois, prévus, et note tout',['Il gagne en ce moment et augmente ses mises','Il joue peu, mais avec l’argent des courses'],'Le montant compte moins que la place qu’il prend.',1),Qc('« Je suis presque revenu à zéro, encore une heure. » Quel mécanisme ?','La poursuite des pertes',['L’espérance positive','La loi des grands nombres'],'On ne joue plus pour s’amuser, mais pour effacer.',1)]}}]},

{n:'Avancé',d:'Exploiter un avantage : combien miser, combien bluffer, quand conclure',L:[

{id:'m41',t:'Kelly : combien miser quand on est favori',min:10,need:[['m31','Espérance positive'],['m36','Le risque de ruine']],lead:'Vous avez enfin un avantage. Miser trop peu gaspille l’occasion, miser trop ruine. Il existe une mise idéale, et elle se calcule en une ligne.',
 obj:['Calculer la mise de Kelly.','Comprendre pourquoi trop miser fait perdre un gagnant.','Adopter le demi-Kelly.'],
 s:()=>[
 ['Une pièce truquée en votre faveur',yP('Elle tombe sur pile 55 fois sur 100, et l’on vous paie 1 pour 1. Vous avez 1 000 €. Combien miser à chaque lancer ? Tout ? Une seule face et c’est fini. Un euro ? Vous serez vieux avant d’être riche.')
  +yOp('Kelly, payé 1 pour 1 : chance de gagner − chance de perdre','55 − 45 = 10 % du capital, soit 100 €')
  +yP('Après chaque lancer, on recalcule sur le nouveau capital : on mise moins quand on perd, plus quand on gagne.')],
 ['Trop miser perd, même avec l’avantage',yFig(yBa([[5],[10],[15],[20],[30]].map(([f])=>{const g=(.55*Math.log(1+f/100)+.45*Math.log(1-f/100))*100;return['Miser '+f+' %',(Math.exp(g)-1)*100,sg((Math.exp(g)-1)*100,0)+' %']}),1),'Évolution typique du capital après 100 lancers, avec 55 % de chances.')
  +yWhy('D’où vient cette chute ?',yP('Des pertes en pourcentage. Perdre 30 % puis gagner 30 % : 100, 70, 91. Vous avez perdu 9 % avec un gain et une perte égaux. Plus la mise est grosse, plus cet effet mange votre avantage. À deux fois Kelly, il le mange entièrement.'))],
 ['La formule générale',yOp('mise = (gain × chance − chance de perdre) ÷ gain','payé 3 contre 1, 30 % de chances : (3 × 0,3 − 0,7) ÷ 3 = 6,7 %')
  +yP('Si le résultat est nul ou négatif, la mise idéale est <b>zéro</b>. À la roulette : 48,6 − 51,4 = −2,7. Kelly dit : ne jouez pas.')],
 ['Dans la vraie vie : la moitié',yTb(['Vous misez','Croissance obtenue','Secousses'],[['Kelly','100 %','très fortes'],['<b>Demi-Kelly</b>','<b>75 %</b>','deux fois moindres'],['Quart de Kelly','44 %','faibles']])
  +yP('On garde les trois quarts de la croissance avec la moitié des secousses. Et surtout, vous <b>ne connaissez jamais exactement</b> votre avantage. Se croire meilleur qu’on n’est conduit à miser trop. La moitié protège de cette erreur.')]],
 tb:{l:[['Ai-je un avantage ?','Sans certitude : je ne mise pas.'],['De combien ?','Chance de gagner − chance de perdre, pour un pari payé 1 pour 1.'],['J’en prends la moitié','55 / 45 : 5 % du capital.'],['Mon capital a changé','Ma mise aussi.']]},
 err:[['Utiliser Kelly à la roulette.','Le résultat est négatif : zéro.'],['Augmenter après des gains en gardant la même part.','C’est correct ! L’erreur est d’augmenter la <b>part</b>.']],
 coeur:[['Kelly à 1 pour 1','Gagner − perdre'],['Deux fois Kelly','Croissance nulle'],['En pratique','La moitié'],['Sans avantage','0']],comp:['Perdre 30 % puis gagner 30 % ne ramène pas au départ.'],
 nx:'Au poker, l’avantage dépend de l’adversaire. Et s’il s’adapte à vous ?',go:[['Équation : Kelly','#eq9'],['Fiche : Kelly','tuto:kelly']],
 quiz:{1:[mqKel,'kelly',Qc('Avantage négatif. Mise de Kelly ?','0',['1 %','la moitié du capital'],'On ne joue pas.',3)],2:['kelly',mqKel,'kelly',mqKel],3:['kelly',Qc('Kelly conseille 8 %, mais votre estimation est incertaine. Bonne mise ?','environ 4 %',['8 %','16 %'],'Demi-Kelly.',4),Qc('Capital 100. Perte de 50 %, puis gain de 50 %. Résultat ?','75',['100','50','125'],'100, 50, 75.',2)]}},

{id:'m42',t:'La théorie des jeux : être imprévisible',min:10,need:[['m31','L’espérance'],['p25','Le bluff en chiffres']],lead:'À pierre-feuille-ciseaux, quelle est la meilleure stratégie ? Aucune des trois. La meilleure est un dosage. Le poker fonctionne pareil.',
 obj:['Comprendre l’idée d’équilibre.','La retrouver sur un exemple simple.','L’appliquer au bluff et à la défense.'],
 s:()=>[
 ['Le jeu des trois signes',yP('Si vous jouez « pierre » trop souvent, l’autre jouera « feuille ». Chaque habitude se paie. La seule façon de ne donner aucune prise : un tiers de chaque, au hasard.')
  +yDef([['Équilibre de Nash','Une situation où personne ne peut améliorer son résultat en changeant seul de stratégie.']])
  +yWhy('Et si l’autre joue mal ?',yP('S’il joue toujours pierre, un tiers de chaque ne vous fait rien gagner de plus. L’équilibre <b>protège</b>, il ne punit pas. Pour punir, il faut le quitter : jouer feuille, et accepter d’être prévisible à votre tour.'))],
 ['Rendre l’autre indifférent',yP('À la river, vous misez 100 dans un pot de 100. Combien de bluffs mélanger ? Cherchons le dosage où payer et partir se valent <b>pour lui</b>.')
  +ySt([['S’il paie et que c’est un bluff','il gagne 200'],['S’il paie et que c’est une bonne main','il perd 100'],['L’équilibre','1 bluff pour 2 bonnes mains','200 × 1 = 100 × 2']])
  +yP('Un tiers de bluffs : c’est exactement son prix, 33 %. Quoi qu’il fasse, il ne peut plus vous exploiter.')],
 ['Le côté défenseur',yP('Vu de l’autre côté : il faut payer assez souvent pour que votre bluff ne soit pas automatique.')+yOp('défense minimale = pot ÷ (pot + mise)','mise du pot : 50 %. Demi-pot : 67 %')
  +yTb(['Mise','Bluffs','Défense'],[['½ pot','25 %','67 %'],['pot','33 %','50 %'],['2 × pot','40 %','33 %']])],
 ['Au hasard, mais comment ?',yP('Un humain est mauvais pour tirer au hasard. À la table, utilisez quelque chose d’extérieur : la trotteuse d’une montre (de 0 à 20 secondes : bluff, un tiers du temps), ou le signe de vos cartes. Mais n’y pensez que contre de bons joueurs.')]],
 tb:{l:[['Bon adversaire, ou inconnu ?','Je reste près de l’équilibre.'],['Il a une faute claire ?','Je quitte l’équilibre pour elle.'],['Mise du pot à la river','Un bluff pour deux bonnes mains.']]},
 err:[['Croire que l’équilibre gagne le maximum.','Il gagne le <b>plus sûr</b>, pas le plus.'],['Bluffer « de temps en temps » à l’humeur.','Vos humeurs ont des habitudes, et elles se lisent.']],
 coeur:[['Équilibre','Personne n’améliore en changeant seul'],['Mise du pot','33 % de bluffs, 50 % de défense'],['½ pot','25 % de bluffs, 67 % de défense']],comp:['L’équilibre protège, l’écart exploite.'],
 nx:'Pour décider en face d’une liste de mains, il faut une moyenne pondérée. Le calcul est simple.',go:[['Fiche : jouer équilibré','tuto:pkgto'],['Jeu à trois cartes','tuto:pkakq']],
 quiz:{1:['pk_mdf',Qc('Pierre-feuille-ciseaux : stratégie d’équilibre ?','Un tiers de chaque',['Toujours pierre','Ce qui a gagné la dernière fois'],'Aucune habitude à punir.',1),'pk_bluffratio'],2:['pk_mdf','pk_bluffratio','pk_bluffbe','kx_mdf'],3:['kx_vbratio','kx_exploit','kx_bluffratio']}},

{id:'m43',t:'Vos chances contre une liste de mains',min:9,need:[['m22','6, 4 et 12 combinaisons'],['m23','Raisonner sur des groupes']],lead:'Il a peut-être une paire, peut-être un tirage, peut-être rien. Vos vraies chances sont la moyenne de tous ces cas, chacun à son poids.',
 obj:['Faire une moyenne pondérée.','Pondérer par le nombre de combinaisons.','Le faire de tête avec trois paquets.'],
 s:()=>[
 ['Une moyenne, mais juste',yP('Contre ses grosses mains, vous gagnez 20 % du temps. Contre ses mains faibles, 80 %. En moyenne 50 % ? Seulement s’il a les deux <b>aussi souvent</b>. S’il a trois grosses mains pour une faible :')
  +ySt([['Sur 4 mains','3 × 20 % + 1 × 80 % = 140 %'],['En moyenne','140 ÷ 4 = 35 %']])+yOp('somme de (nombre de mains × chances) ÷ nombre total de mains')],
 ['Avec de vraies mains',yP('Vous avez deux dames. Il fait tapis avant le flop. Vous pensez : AA, KK, ou AK.')
  +yTb(['Sa main','Combinaisons','Vos chances'],[['AA','6','19 %'],['KK','6','18 %'],['AK','16','56 %']])
  +yOp('(6 × 19 + 6 × 18 + 16 × 56) ÷ 28 = 40 %')
  +yWhy('AK sauve votre main',yP('Il y a seize façons d’avoir AK, et douze seulement d’avoir AA ou KK. Beaucoup de joueurs « voient » les as partout, parce qu’ils s’en souviennent. Compter remet les choses à leur place.'))],
 ['La méthode des trois paquets',yMen('trois paquets',yP('Me battent (j’ai environ 10 à 20 %), je bats (environ 80 à 90 %), tirages (environ 65 à 70 %). Donnez une taille à chacun, faites la moyenne.'))
  +yP('Exemple : 5 mains me battent, 3 que je bats, 2 tirages. (5 × 15 + 3 × 85 + 2 × 65) ÷ 10 = 46 %. S’il demande 33 %, on paie sans hésiter.')]],
 tb:{l:[['Trois paquets','Taille de chacun, sur 10.'],['Mes chances','15, 85, 65.'],['La moyenne','Contre le prix.']]},
 err:[['Donner le même poids à chaque main.','AK compte 16, AA compte 6.'],['Ajouter des bluffs qu’il ne ferait pas.','Contre un joueur prudent, le paquet « je bats » est presque vide.']],
 coeur:[['Chances contre une liste','Moyenne pondérée'],['AK / une paire','16 / 6 combinaisons'],['Trois paquets','15 %, 85 %, 65 %']],comp:['Le poids d’une main est son nombre de combinaisons.'],
 nx:'Vous décidez bien, croyez-vous. Comment le savoir avec certitude ?',
 quiz:{1:['pk_equityq','pk_combos','kx_wavg'],2:['range_eq','kx_wavg','range_eq','pk_equityq'],3:['kx_eqrange','range_eq','kx_wavg']}},

{id:'m44',t:'Suis-je vraiment gagnant ?',min:10,need:[['m34','68 %, 95 %'],['m33','Écart-type et racine']],lead:'Un mois de gains, c’est peut-être du talent, peut-être de la chance. Les statistiques savent dire à quel point on peut y croire.',
 obj:['Calculer une fourchette autour de votre résultat.','Savoir combien de parties il faut.','Ne plus être trompé par une bonne série.'],
 s:()=>[
 ['Une fourchette, pas un chiffre',yP('Vous avez gagné 8 BB pour 100 mains, sur 10 000 mains. Votre <b>vrai</b> niveau ? Il se trouve très probablement dans une fourchette :')
  +ySt([['Écart sur 100 mains','90 BB'],['Nombre de paquets de 100','100','10 000 ÷ 100.'],['Précision de la moyenne','90 ÷ √100 = 9'],['Fourchette à 95 %','8 ± 2 × 9 : de −10 à +26']])
  +yP('La fourchette contient des nombres négatifs : on <b>ne peut pas</b> affirmer que vous êtes gagnant. C’est ce qu’on appelle un intervalle de confiance.')
  +yWhy('Pourquoi diviser par la racine ?',yP('Le résultat total s’écarte comme √n. Mais votre moyenne est le total divisé par n. √n ÷ n, c’est 1 ÷ √n. Donc, pour être deux fois plus précis, il faut <b>quatre fois plus</b> de parties.'))],
 ['Combien de mains ?',yBa([[1000],[10000],[50000],[100000],[200000]].map(([n])=>[fm(n,0)+' mains',1.96*90/Math.sqrt(n/100),'± '+fm(1.96*90/Math.sqrt(n/100),0)+' BB']))
  +yP('Pour un joueur à +5, il faut environ 125 000 mains avant que la fourchette ne passe entièrement au-dessus de zéro. En vrai, à 28 mains par heure, cela fait plus de 4 000 heures.')],
 ['Alors, comment progresser ?',yP('En jugeant les <b>décisions</b>. Une décision se vérifie tout de suite : le prix, les chances, la comparaison. C’est ce que mesurent le coach du poker et la table de blackjack. Vingt décisions revues valent mieux que mille résultats.')],
 ['Tester une méthode',yP('Vingt méthodes de roulette, testées sur 1 000 tours : l’une finira nettement gagnante, <b>par hasard</b>. Si vous ne montrez que celle-là, elle a l’air géniale. C’est ainsi que se vendent les systèmes miracles. Demandez toujours combien d’autres ont été essayés.')]],
 tb:{l:[['Mon résultat','Je le note, avec le nombre de mains.'],['Moins de 50 000 mains ?','Je ne conclus rien.'],['Je revois','deux décisions par soirée.']]},
 err:[['« 3 mois gagnants, je quitte mon travail. »','La fourchette contient encore zéro.'],['Montrer la meilleure méthode sur vingt.','La chance en produit toujours une.']],
 coeur:[['Fourchette à 95 %','Moyenne ± 2 × écart ÷ √n'],['Deux fois plus précis','4 fois plus de parties'],['Poker : pour conclure','plus de 100 000 mains']],comp:['On juge des décisions, le résultat est trop bruyant.'],
 nx:'En tournoi, même les jetons ne valent plus leur valeur. Un dernier outil pour cela.',go:[['Équation : test du chi²','#eq14'],['Calculateur de variance','pktool:var']],
 quiz:{1:[Qc('Pour être deux fois plus précis, il faut…','4 fois plus de parties',['2 fois plus','10 fois plus'],'La précision suit la racine.',1),'sample','ci95'],2:['sample','ci95','pk_variance','sample'],3:['pk_variance',Qc('Fourchette à 95 % : de −3 à +9 BB pour 100 mains. Conclusion ?','On ne peut pas encore dire',['Gagnant','Perdant'],'Elle contient zéro.',1),'pk_variance']}},

{id:'m45',t:'Ce que vaut un jeton en tournoi',min:9,need:[['m31','L’espérance'],['p35','La bulle']],lead:'Dans un tournoi, 10 000 jetons ne valent pas deux fois 5 000 jetons. Ce fait étrange change la moitié des décisions.',
 obj:['Transformer des jetons en part des gains.','Refaire un calcul simple.','Décider près des places payées.'],
 s:()=>{const A=pkICM([5000,3000,2000],[50,30,20]),n=x=>fm(x,1);return[
 ['Le modèle, en une idée',yP('Votre chance de finir premier est votre <b>part des jetons</b>. Trois joueurs : 5 000, 3 000 et 2 000. Le premier gagne donc 50 % du temps. Pour la deuxième place, on enlève le vainqueur et on recommence avec les tapis restants.')
  +ySt([['Le petit tapis finit premier','2 000 ÷ 10 000 = 20 %'],['Deuxième, si le gros gagne (50 %)','2 000 ÷ 5 000 = 40 %','soit 20 % du temps'],['Deuxième, si le moyen gagne (30 %)','2 000 ÷ 7 000 = 29 %','soit 9 % du temps'],['Le reste','troisième : 51 %']])
  +yOp('0,20 × 50 + 0,29 × 30 + 0,51 × 20 ≈ '+n(A[2])+' % des gains','alors qu’il n’a que 20 % des jetons')],
 ['Jetons et argent',yTb(['Joueur','Part des jetons','Part des gains'],[['Gros','50 %',n(A[0])+' %'],['Moyen','30 %',n(A[1])+' %'],['Petit','20 %',n(A[2])+' %']])
  +yWhy('Le gros tapis vaut moins, le petit vaut plus',yP('Le premier prix est plafonné à 50 % : avec tous les jetons, on ne gagne pas 100 % des gains. À l’inverse, le petit tapis touche au moins 20 % simplement en restant assis.'))],
 ['La conséquence',yP('Perdre 1 000 jetons vous coûte <b>plus</b> que gagner 1 000 jetons ne vous rapporte. Les coups à pile ou face, corrects en partie normale, deviennent mauvais près des places payées.')
  +yOp('à la bulle, à tapis égaux : il faut 65 % pour payer','et non 50 %')
  +yP('Celui qui <b>mise</b> profite de cette peur, celui qui <b>paie</b> la subit. D’où la règle : misez largement, payez étroitement.')]]},
 tb:{l:[['Places payées proches ?','J’exige 60 à 65 % pour payer.'],['Un joueur plus petit va sauter ?','J’attends.'],['Mon tapis fait peur ?','Je mise souvent.']]},
 err:[['Jouer un tournoi comme une partie normale.','Près des gains, c’est l’erreur la plus chère.'],['Trop attendre avec un tout petit tapis.','Les blindes finissent le travail.']],
 coeur:[['Chance de finir premier','Part des jetons'],['Payer à la bulle','60 à 65 %'],['Gros tapis','Vaut moins que sa part de jetons']],comp:['Un jeton perdu coûte plus qu’un jeton gagné ne rapporte.'],sans:['Le calcul complet : l’application le fait.'],
 nx:'Il est temps de tout rassembler en une seule méthode.',go:[['Calculateur ICM','pktool:icm'],['Fiche : ICM','tuto:pkicm']],
 quiz:{1:['pk_icm',Qc('Vous avez 30 % des jetons. Chance de finir premier, selon le modèle ?','30 %',['33 %','50 %'],'La part des jetons.',1),'pk_icm'],2:['pk_icm','pk_mratio','pk_push','pk_mratio'],3:['pk_push','pk_icm','pk_mratio']}},

{id:'m46',t:'Synthèse : quatre questions pour toute décision',min:9,need:[['m31','Espérance'],['m33','Secousses'],['m41','Taille de mise'],['m51','Les biais']],lead:'Vingt-huit cours tiennent en quatre questions, dans cet ordre. Elles marchent à la roulette, au blackjack, au poker, et souvent ailleurs.',
 obj:['Appliquer les quatre questions à n’importe quelle mise.','Repérer celle que vous oubliez.','Mener une décision complète de bout en bout.'],
 s:()=>[
 ['Les quatre questions',yQs([['Quelles sont mes chances ?','Compter les cas, les outs, la liste de mains.'],['Que rapporte cette décision en moyenne ?','Chance × gain, moins chance × perte.'],['De combien cela secoue-t-il ?','Écart × racine du nombre de coups.'],['Quelle part de mon argent ?','Avantage : demi-Kelly. Pas d’avantage : budget de loisir, ou rien.']])],
 ['Trois mises, une même grille',yTb(['','Rouge, 10 €','Double 11 contre 6','Tirage couleur'],[['Chances','48,6 %','bien au-dessus de 50 %','19 % par carte'],['En moyenne','−0,27 €','+68 % de la mise','selon le prix'],['Secousse','1 mise','2 mises','le pot'],['Décision','loisir','toujours','payer sous 20 %']])],
 ['Un cas complet',pV('Ah 5h','Kh 9h 4c 2d',{t:'Pot 120. Il mise 40. Il lui reste 200. Vous avez l’impression qu’il a un roi.'})
  +ySt([['Chances','9 outs × 2 = 18 %, plutôt 19,6 %'],['Prix','40 ÷ 200 = 20 %'],['En moyenne','presque zéro, tout de suite','Mais si le cœur arrive, il paiera souvent encore un peu.'],['Secousse','40, bien moins qu’une cave'],['Décision','payer']])
  +yWhy('Et la petite voix ?',yP('« J’ai perdu les trois derniers tirages, celui-ci doit rentrer » ou « je n’ai jamais de chance » n’ont aucune place dans ces cinq lignes. C’est à cela que sert une méthode.'))]],
 tb:{l:[['Chances','2 secondes.'],['Moyenne','2 secondes : au-dessus ou en dessous du prix ?'],['Secousse et mise','Décidées avant la séance.'],['J’agis','Et je ne regrette pas le résultat.']]},
 err:[['Sauter la deuxième question.','« J’ai 40 % de chances » ne dit pas si le pari est bon.'],['Oublier la quatrième.','C’est elle qui ruine les bons joueurs.']],
 coeur:[['Les quatre questions','Chances, moyenne, secousse, mise'],['Sans avantage','Budget de loisir, ou rien']],comp:['Chaque question a son cours. Revenez-y dès qu’une vous échappe.'],
 nx:'Vous avez terminé. Pour garder tout cela, dix questions mélangées par jour dans l’onglet Entraînement valent mieux qu’une heure par mois.',
 quiz:{1:['simple_prob','ev_roulette','frac_to_pct'],2:['pk_odds','compare','ev_game',mqEc,'kx_decide'],3:['kelly','streak','kx_decide2','atleast']}}]}
);
for(const n of MCOURS)for(const x of n.L)if(MAFT[x.id])x.after=MAFT[x.id];
