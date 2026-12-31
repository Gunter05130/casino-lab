/* ===================================================================
   PROBABILITÉS et MATHS DU POKER : introduction sans formule, usage à la table,
   par cœur / à comprendre / inutile, et présentation commune des cours.
   need : 'P:p13' vise le parcours Probabilités (ses identifiants recoupent ceux du poker)
   =================================================================== */
const vBin=(n,k,p)=>{let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c*p**k*(1-p)**(n-k)};
const vHi=(n,p,a,b,on=()=>'')=>yHi([...Array(b-a+1)].map((_,i)=>[a+i,vBin(n,a+i,p),on(a+i)]));
const vRg=(a,b)=>[...Array(b-a+1)].map((_,i)=>a+i);
const vD1=new Set(vRg(1,12)),vRD=new Set([...REDS].filter(n=>n<=12));

const VP={
p01:{lead:'Avant de calculer une chance, il faut savoir de quoi l’on parle. Ce cours apprend à traduire une phrase de joueur en quelque chose que l’on peut compter.',
 idee:()=>yP('Vous dites « je gagne si c’est rouge ». Traduisons : sur les 37 cases, lesquelles vous font gagner ? Il y en a 18. Votre phrase est devenue une <b>liste de cases</b>. C’est tout le secret : <b>un événement, c’est une liste</b>.')
  +yFig(yWh(new Set([...REDS]),{c:['18 cases','« rouge »']}),'La phrase « c’est rouge », vue comme une liste.')
  +yP('Trois petits mots permettent ensuite de fabriquer de nouvelles listes :')
  +yDef([['et','Les cases qui sont dans les <b>deux</b> listes. « Rouge et de 1 à 12 » : 6 cases.'],['ou','Les cases qui sont dans <b>au moins une</b> des deux. « Rouge ou de 1 à 12 » : 24 cases.'],['ne … pas','Toutes les autres. « Pas rouge » : 19 cases, car le zéro compte.']])
  +yP('Les symboles ∩, ∪ et Ā du cours ne sont que des abréviations de ces trois mots.'),
 tb:[['Je dis ma mise en une phrase','« Rouge, ou première douzaine. »'],['Je compte les cases gagnantes','24.'],['Et les autres ?','37 − 24 = 13. Le zéro est toujours dedans.']],
 coeur:[['A ∩ B','A <b>et</b> B'],['A ∪ B','A <b>ou</b> B (ou les deux)'],['Ā','pas A'],['Contraire de « au moins un »','aucun']],comp:['Un événement est une liste de résultats.','Le contraire de rouge est « noir ou zéro ».'],sans:['Le nom des lois de De Morgan : retenez l’idée, « pas (A ou B) » veut dire « ni A, ni B ».'],
 nx:'Les listes sont faites. Reste à leur donner un poids.'},
p02:{lead:'« Favorables sur possibles » : tout le monde connaît cette règle. Peu de gens savent quand elle est fausse. C’est l’objet de ce cours.',need:[['P:p01','Un événement est une liste']],
 idee:()=>yP('Imaginez 100 € de sable à répartir sur tous les résultats possibles. Plus un résultat est probable, plus son tas est gros. En tout, il y a toujours 100 : <b>la somme des chances fait 100 %</b>.')
  +yP('Avec un seul dé, les six tas sont égaux. Avec la <b>somme</b> de deux dés, non :')+yFig(yHi(vRg(2,12).map(n=>[n,6-Math.abs(7-n),n===7?'on':'']),{f:v=>v}),'Nombre de façons d’obtenir chaque somme, sur 36. Le 7 a six fois plus de sable que le 2.')
  +yWhy('Pourquoi le 7 gagne',yP('Imaginez un dé rouge et un dé bleu. Pour faire 2, une seule façon : 1 et 1. Pour faire 7 : 1-6, 2-5, 3-4, 4-3, 5-2, 6-1. Six façons. Colorer les dés permet de voir que 3-4 et 4-3 sont deux résultats différents.')),
 tb:[['Mes cas ont-ils tous la même chance ?','Une case de roulette, une carte, une face : oui. Une somme, un nombre de piles : non.'],['Oui','Favorables ÷ possibles.'],['Non','Je descends d’un cran, jusqu’à des cas égaux.']],
 coeur:[['Cas égaux','favorables ÷ possibles'],['Toutes les chances','leur somme fait 1'],['Somme de 7 avec deux dés','6 sur 36']],comp:['On colore les objets pour ne pas confondre deux résultats différents.'],
 nx:'On sait peser une liste. Comment peser « A ou B » sans rien compter deux fois ?'},
p03:{lead:'Deux raccourcis pour ne jamais tout recompter : enlever ce qui est en double, et passer par le contraire.',need:[['P:p02','Peser un événement']],
 idee:()=>yP('Vous couvrez rouge et la première douzaine. Combien de numéros gagnants ? 18 + 12 = 30 ? Regardez le tapis :')
  +yFig(yTa({on:new Set([...REDS,...vD1]),onb:['rouge','d1']}),'24 numéros allumés, pas 30.')
  +yP('Les six numéros rouges de 1 à 12 ont été comptés <b>deux fois</b> : une fois comme rouges, une fois comme petits. On les retire une fois : 18 + 12 − 6 = 24.')
  +yP('Deuxième raccourci : quand une question est longue, posez la question inverse. « Au moins un six en quatre lancers » cache quatre situations différentes. « Aucun six » n’en cache qu’une.'),
 tb:[['J’entends « ou »','J’additionne, puis je retire ce qui est dans les deux.'],['J’entends « au moins un »','Je calcule « aucun », et j’enlève de 100 %.'],['Je dépasse 100 % ?','J’ai compté des cas en double.']],
 coeur:[['P(A ou B)','P(A) + P(B) − P(A et B)'],['P(pas A)','1 − P(A)'],['« Au moins un »','1 − P(aucun)']],comp:['On retire l’intersection parce qu’elle a été comptée deux fois.'],sans:['L’inégalité de Bonferroni de l’exercice 3.'],
 nx:'Voilà pour la théorie. Et si l’on joue pour de vrai, retrouve-t-on ces nombres ?'},
p04:{lead:'La théorie dit 48,6 % de rouges. Votre soirée en a donné 57. Qui a raison ? Les deux, et ce cours montre pourquoi.',need:[['P:p02','La probabilité'],['m15','Le hasard n’a pas de mémoire']],
 idee:()=>yP('La <b>probabilité</b> est une promesse sur le long terme. La <b>fréquence</b> est ce que vous avez vu. Sur peu de tours, elles peuvent être très différentes. Voici la place normale de la fréquence du rouge, 95 fois sur 100 :')
  +yTb(['Tours joués','Entre…','et…'],[['25','29 %','69 %'],['100','39 %','59 %'],['400','44 %','54 %'],['10 000','47,6 %','49,6 %']])
  +yP('L’entonnoir se resserre, mais <b>lentement</b> : pour deux fois plus de précision, il faut quatre fois plus de tours.')
  +yMen('la marge normale',yP('Racine du nombre de tours, puis « 1 sur ce nombre ». 100 tours : racine 10, donc un dixième, 10 points. 400 tours : un vingtième, 5 points.')),
 tb:[['Le panneau montre 65 % de rouges sur 20 tours','Marge : 1 ÷ 4,5 = 22 points. Parfaitement normal.'],['Je veux juger une roue','Il me faut des milliers de tours, pas une soirée.']],
 coeur:[['Marge à 95 %','1 ÷ √n'],['100 tours','± 10 points'],['400 tours','± 5 points'],['Deux fois plus précis','4 fois plus de tours']],comp:['La proportion se rapproche, les écarts ne sont pas rattrapés.'],
 nx:'Quand un jeu se déroule en deux temps, un dessin évite la plupart des erreurs.'},
p05:{lead:'Un tableau ou un arbre : deux dessins très simples qui remplacent des pages de calcul.',need:[['P:p01','Et, ou, pas']],
 idee:()=>yP('Vos carnets montrent 100 séances. Une question comme « gagne-t-on plus en martingale ? » semble confuse. Rangez les séances dans un tableau, et la réponse se lit :')
  +yTb(['','Gagne','Perd','Total'],[['Martingale','18','32','50'],['Mise fixe','12','38','50'],['Total','30','70','100']])
  +yP('Chaque séance tombe dans <b>une seule case</b>. Il suffit de remplir quelques cases, les autres se déduisent par soustraction.')
  +yP('L’arbre sert quand il y a un <b>ordre</b> : d’abord ceci, puis cela. Chaque chemin raconte une histoire complète. Trois branches, puis trois branches : 3 × 3 = 9 histoires.')
  +yWhy('Pourquoi multiplier les branches ?',yP('Parce que chaque choix de départ ouvre toutes les suites. Trois tenues et deux paires de chaussures : pour chacune des trois tenues, deux possibilités.')),
 tb:[['Deux critères en même temps','Tableau.'],['Deux étapes l’une après l’autre','Arbre.'],['Au poker','Préflop, flop, turn, river : un arbre de décisions.']],
 coeur:[['Nombre de chemins','On multiplie les branches']],comp:['Tableau pour deux critères, arbre pour deux étapes.'],
 nx:'Vous avez les outils. Voyons les questions qui ont piégé les plus grands esprits.'},
p06:{lead:'Les probabilités sont nées en 1654, d’un joueur qui perdait sans comprendre pourquoi. Ses questions restent les meilleures.',need:[['P:p03','Au moins un']],
 idee:()=>yP('Le chevalier de Méré raisonnait ainsi : « un 6 a une chance sur six, donc en quatre lancers j’ai 4/6. Un double 6 a une chance sur 36, donc en 24 lancers j’ai 24/36, pareil. » Or, il gagnait au premier jeu et perdait au second.')
  +yFig(yBa([['Un 6 en 4 lancers',51.8,'51,8 %'],['Un double 6 en 24',49.1,'49,1 %'],['Un double 6 en 25',50.6,'50,6 %']],1),'La vraie chance de chaque pari.')
  +yWhy('Où est l’erreur ?',yP('Il additionnait les chances. Avec sa méthode, sept lancers donneraient 7/6, plus que la certitude ! Additionner compte en double les parties où le 6 sort plusieurs fois. Il lui manquait <b>un seul lancer</b> pour passer du bon côté.')),
 tb:[['Je m’apprête à additionner des chances','Je vérifie : sept essais donneraient-ils plus de 100 % ?'],['Quelqu’un me propose un pari « évident »','Je refuse, ou je calcule le contraire.'],['On doit arrêter une partie','Le partage juste suit les chances de chacun de gagner la suite.']],
 coeur:[['Un 6 en 4 lancers','51,8 %'],['Anniversaire commun à 23','un peu plus de 50 %']],comp:['Des essais répétés ne s’additionnent pas.'],sans:['Les pistoles de Pascal, sauf pour le plaisir.'],
 nx:'Niveau suivant : que devient une chance quand on vous donne un indice ?'},

p11:{lead:'Le croupier annonce « rouge » avant de dire le numéro. Vos chances d’avoir le 32 viennent de doubler. Voici le calcul derrière ce frisson.',need:[['P:p05','Lire un tableau'],['m23','Une information change tout']],
 idee:()=>yP('Au départ, 37 cases sont possibles. On vous dit « rouge ». Les 19 autres cases n’existent plus :')
  +yRow(['Avant : 1 sur 37',yWh(new Set([32]),{c:['1 / 37','le 32']})],['Après « rouge » : 1 sur 18',yWh(new Set([...REDS]),{ball:32,c:['1 / 18','le 32']})])
  +yP('Rien n’a changé dans la roue. Ce qui a changé, c’est la <b>liste des cas encore possibles</b>. Calculer « sachant que », c’est compter comme d’habitude, mais dans un monde plus petit.')
  +yP('L’écriture P<sub>A</sub>(B) se lit « chance de B <b>sachant</b> A ». Le petit A en bas est l’indice que vous avez reçu.'),
 tb:[['Quel indice ai-je ?','Il devient mon nouveau total.'],['Parmi ces cas, combien me vont ?','Je divise par le nouveau total.'],['Au poker, au flop','L’indice, ce sont les 5 cartes visibles : total 47.']],
 coeur:[['P<sub>A</sub>(B)','P(A et B) ÷ P(A)'],['P(A et B)','P(A) × P<sub>A</sub>(B)'],['Deux as','1 sur 221']],comp:['Un indice raye des cas.','« B sachant A » et « A sachant B » sont deux questions différentes.'],
 nx:'Quand les indices s’enchaînent, on les range dans un arbre avec des chances sur les branches.'},
p12:{lead:'Multiplier le long d’un chemin, additionner les chemins. Avec ces deux gestes, on résout presque tout.',need:[['P:p11','Sachant que'],['P:p05','Dessiner un arbre']],
 idee:()=>yP('Vous jouez 100 séances : 40 en martingale, 60 en mise fixe. La martingale gagne 70 % des séances, la mise fixe 35 %. Combien de séances gagnées en tout ? Suivez les 100 séances :')
  +ySt([['Les 40 en martingale','40 × 70 % = 28 gagnées'],['Les 60 en mise fixe','60 × 35 % = 21 gagnées'],['En tout','28 + 21 = 49 sur 100']])
  +yP('Vous venez d’utiliser la « formule des probabilités totales ». Chaque multiplication suit un <b>chemin</b>, l’addition <b>réunit</b> les chemins qui mènent au même endroit.')
  +yWhy('Pourquoi pas (70 + 35) ÷ 2 ?',yP('Cela donnerait 52,5 %. Mais les deux groupes n’ont pas la même taille : la mise fixe compte davantage, puisqu’on la joue plus souvent.'))
  +yP('Attention : gagner souvent ne veut pas dire gagner de l’argent. La martingale gagne plus de séances, et perd plus gros les autres.'),
 tb:[['Je coupe en cas simples','« S’il a une main forte… s’il bluffe… »'],['Une chance pour chaque cas','Leur total fait 100 %.'],['Je multiplie, puis j’additionne','C’est ainsi que l’on estime ses chances contre un adversaire.']],
 coeur:[['Un chemin','On multiplie'],['Plusieurs chemins','On additionne'],['Branches d’un même nœud','Total 1']],comp:['C’est une moyenne où chaque cas a son poids.'],
 nx:'Et si l’on connaît la fin de l’histoire, peut-on retrouver le début ?'},
p13:{lead:'Il vient de relancer. A-t-il vraiment une main forte ? Bayes répond à cette question, et la réponse est souvent moins inquiétante qu’on ne croit.',need:[['P:p12','Les chemins d’un arbre'],['m23','Imaginer 100 personnes']],
 idee:()=>yP('Un logiciel repère 99 % des tricheurs. Il vous accuse. Êtes-vous presque sûrement un tricheur ? Prenons 10 000 joueurs, dont 1 % triche :')
  +ySt([['100 tricheurs','99 sont accusés'],['9 900 honnêtes','495 sont accusés à tort','5 % d’erreurs.'],['En tout','594 accusés, dont 99 tricheurs','99 ÷ 594 = 17 %']])
  +yFig(yDo([[.167,'g0','vrais tricheurs'],[.833,'g4','innocents accusés à tort']]),'Cent joueurs accusés par le logiciel.')
  +yP('Les innocents sont si nombreux que même un petit taux d’erreur en accuse beaucoup. Voilà toute la formule de Bayes : <b>parmi ceux qui montrent l’indice, combien ont la cause ?</b>'),
 tb:[['Combien au départ ?','Les grosses mains sont rares.'],['Qui montre cet indice ?','Les grosses mains, <b>et</b> les bluffs.'],['Quelle part ?','Bonnes ÷ toutes celles qui misent ainsi.']],
 coeur:[['Bayes en mots','Cause et indice ÷ tous ceux qui ont l’indice'],['Monty Hall','Changer gagne 2 fois sur 3']],comp:['Un indice fiable ne suffit pas quand la cause est rare.','La façon dont on obtient l’information compte.'],sans:['La grande fraction : refaites le calcul avec 10 000 personnes.'],
 nx:'Certains indices ne changent rien du tout. Il faut savoir les reconnaître.'},
p14:{lead:'« Le rouge est sorti, donc… » Donc rien. Deux événements sont indépendants quand l’un n’apprend rien sur l’autre.',need:[['P:p11','Sachant que'],['m15','Pas de mémoire']],
 idee:()=>yP('Posez-vous une seule question : <b>si l’on me dit que A est arrivé, est-ce que je change mon estimation de B ?</b>')
  +yTb(['On me dit…','Ma chance de…','Change ?'],[['rouge au tour précédent','rouge maintenant','<b>non</b>, 48,6 %'],['ma première carte est un as','un deuxième as','<b>oui</b>, 7,7 % puis 5,9 %'],['le numéro est rouge','il est pair','<b>oui</b>, un peu : 48,6 % puis 44,4 %'],['le numéro est rouge','il est noir','<b>oui</b>, impossible']])
  +yWhy('La dernière ligne trompe tout le monde',yP('Rouge et noir « n’ont rien à voir », donc indépendants ? Au contraire : si l’un arrive, l’autre est impossible. C’est la dépendance la plus forte qui soit. <b>Incompatible</b> n’est pas <b>indépendant</b>.')),
 tb:[['Le passé change-t-il les cartes ou les cases ?','Roulette : non. Cartes : oui.'],['Non','Je multiplie les chances sans rien ajuster.'],['Oui','J’enlève les cartes vues avant de calculer.']],
 coeur:[['Indépendants','P(A et B) = P(A) × P(B)'],['Dix « pas rouge » de suite','0,13 % sur dix tours'],['La même série en 300 tours','environ 17 %']],comp:['Indépendant : l’un n’apprend rien sur l’autre.','Incompatible : l’un empêche l’autre.'],
 nx:'Au casino, ce qui compte à la fin est un nombre : votre gain. Donnons-lui un nom.'},
p15:{lead:'Vos gains sont des nombres décidés par le hasard. On appelle cela une variable aléatoire, et c’est bien plus simple que son nom.',need:[['P:p02','Donner un poids à chaque cas']],
 idee:()=>yP('Vous posez 10 € sur le 17. Deux fins possibles :')+yTwo(['36 fois sur 37','−10 €','vous perdez la mise','bad'],['1 fois sur 37','+350 €','35 fois la mise'])
  +yP('Ce petit tableau « combien, et à quelle fréquence » s’appelle la <b>loi</b> de votre gain. On note le gain X, simplement parce qu’il faut bien lui donner un nom. « P(X = 350) = 1/37 » se lit « la chance de gagner 350 € est de 1 sur 37 ».')
  +yMen('écrire la loi de n’importe quelle mise',yP('Comptez les numéros gagnants. Douzaine : 12 cas à +2 mises, 25 cas à −1. Deux douzaines : 24 cas à +1 mise, 13 cas à −2.')),
 tb:[['Quels résultats en euros ?','Rarement plus de deux ou trois.'],['À quelle fréquence ?','Je compte les cases.'],['Le total fait-il 37 ?','Sinon, j’ai oublié le zéro.']],
 coeur:[['Loi d’un gain','Combien, et à quelle fréquence']],comp:['X n’est que le nom donné au résultat.'],sans:['La fonction de répartition, utile seulement pour la suite théorique.'],
 nx:'Avec ce tableau, deux nombres résument une mise : sa moyenne et ses secousses.'},
p16:{lead:'L’espérance dit combien une mise coûte. L’écart-type dit combien elle secoue. Presque tout le reste du casino tient dans ces deux nombres.',need:[['P:p15','La loi d’un gain'],['m31','L’espérance'],['m33','L’écart-type']],
 idee:()=>yP('Jouez 37 fois 10 € sur le 17, avec une chance parfaitement moyenne :')
  +ySt([['Une victoire','+350 €'],['Trente-six défaites','−360 €'],['Bilan','−10 € en 37 tours','soit −0,27 € par tour']])
  +yP('C’est l’<b>espérance</b>. Remarquez qu’elle est la même à rouge : 18 victoires (+180), 19 défaites (−190), bilan −10 €.')
  +yFig(yBa([['Rouge',1,'1 mise'],['Douzaine',1.4,'1,4 mise'],['Sixain',2.21,'2,2 mises'],['Numéro',5.84,'5,8 mises']]),'La secousse habituelle d’un seul tour. Le prix, lui, est identique.')
  +yWhy('Pourquoi mettre les écarts au carré ?',yP('Si l’on faisait la moyenne des écarts, les + et les − s’annuleraient toujours, et l’on trouverait zéro. Au carré, tout devient positif. La racine, à la fin, ramène à des euros.')),
 tb:[['Combien me coûte ce jeu ?','Mise × 2,7 % à la roulette.'],['Combien va-t-il secouer ?','Rouge : ma mise. Numéro : 6 fois ma mise.'],['Je double ma mise','Je double le coût <b>et</b> les secousses.']],
 coeur:[['E(X)','Somme de valeur × chance'],['V(X)','E(X²) − E(X)²'],['σ','√V'],['Jeu équitable','E = 0']],comp:['Même espérance ne veut pas dire même risque.'],sans:['Le nom de König-Huygens.'],
 nx:'Pour aller plus loin, il faut savoir compter de très grands nombres de cas.'},

p21:{lead:'52 cartes se rangent de tellement de façons que chaque mélange que vous faites n’a sans doute jamais existé. Apprenons à compter cela.',need:[['P:p05','Multiplier les branches'],['m22','Compter les combinaisons']],
 idee:()=>yP('Deux questions suffisent pour choisir la bonne méthode :')
  +yQs([['L’ordre compte-t-il ?','Tiercé dans l’ordre : oui. Deux cartes en main : non.'],['Peut-on reprendre le même ?','Numéro de roulette : oui, le 17 peut ressortir. Carte : non.']])
  +yRow(['On peut reprendre',yOp('37 × 37 × 37','trois tours de roulette')],['On ne peut pas',yOp('52 × 51 × 50','trois cartes, l’une après l’autre')])
  +yP('Le symbole <b>n!</b> (« factorielle ») abrège une descente : 5! = 5 × 4 × 3 × 2 × 1 = 120. C’est le nombre de façons de ranger 5 livres. Première place : 5 choix, la deuxième : 4, et ainsi de suite.')
  +yWhy('Pourquoi 0! vaut 1',yP('Combien de façons de ranger une étagère vide ? Une seule : ne rien faire.')),
 tb:[['À la table','Vous ne ferez pas ces calculs. Mais savoir que les ordres possibles sont innombrables protège d’une idée fausse : reconnaître une « suite » de la roulette.']],
 coeur:[['Avec reprise, k fois','nᵏ'],['Ranger n objets','n!'],['5!','120']],comp:['Une place après l’autre, en multipliant les choix.'],sans:['La valeur de 52!.'],
 nx:'Et quand l’ordre ne compte pas, comme pour une main de poker ?'},
p22:{lead:'Vos deux cartes n’ont pas d’ordre. Compter sans ordre demande une seule étape de plus : effacer les doublons.',need:[['P:p21','Compter dans l’ordre'],['m22','1 326 mains']],
 idee:()=>yP('Quatre amis, A, B, C, D. Combien de duos ? Dans l’ordre : 4 × 3 = 12. Mais « A puis B » et « B puis A » sont le même duo. Chaque duo a été compté 2 fois : 12 ÷ 2 = <b>6</b>.')
  +yOp('AB, AC, AD, BC, BD, CD','les 6 duos : c’est aussi le nombre de façons d’avoir deux as')
  +yP('Avec des trios, chaque groupe est compté 3 × 2 × 1 = 6 fois : on divise par 6. Voilà pourquoi la formule divise par k!.')
  +yWhy('Lire le symbole',yP('Le grand nombre entre parenthèses, n au-dessus de k, se lit « <b>k parmi n</b> » et s’écrit aussi C(n, k). « 2 parmi 52 » : 1 326.')),
 tb:[['Une paire précise','6 combinaisons.'],['Deux cartes différentes','16, dont 4 assorties.'],['Une de ces cartes est visible ?','Paire : 3. Deux cartes : 12.']],
 coeur:[['Main de départ','1 326'],['Paire','6'],['AK','16 = 4 + 12'],['C(n, 2)','n × (n − 1) ÷ 2']],comp:['On compte dans l’ordre, puis on divise par les ordres identiques.'],sans:['Le binôme de Newton et la relation de Pascal, pour jouer.'],
 nx:'On sait compter les chemins. Utilisons-le pour répéter une expérience.'},
p23:{lead:'Dix tours sur rouge. Combien de victoires ? Cinq, probablement… mais seulement une fois sur quatre.',need:[['P:p22','k parmi n'],['P:p14','Tours indépendants']],
 idee:()=>yP('Voici toutes les fins possibles de dix tours sur rouge :')+yFig(vHi(10,18/37,0,10,k=>k===5?'on':''),'Nombre de rouges en dix tours.')
  +yP('Pour calculer une barre, par exemple « exactement 2 rouges sur 3 tours », on se pose deux questions :')
  +ySt([['Quelle chance pour UNE façon ?','rouge, rouge, pas rouge','0,486 × 0,486 × 0,514 = 12,2 %'],['Combien de façons ?','3','RRN, RNR, NRR : « 2 parmi 3 ».'],['Résultat','3 × 12,2 = 36,5 %']])
  +yP('La formule du cours dit exactement cela : <b>nombre de façons × chance d’une façon</b>.'),
 tb:[['Est-ce toujours la même chance ?','Roulette : oui. Cartes sans remise : non, autre loi.'],['Je veux un ordre de grandeur','Moyenne : tours × chance. La formule reste à la maison.']],
 coeur:[['Loi binomiale','façons × pᵏ × (1 − p)ⁿ⁻ᵏ'],['Conditions','même chance, essais indépendants']],comp:['Le résultat le plus probable reste souvent peu probable : 5 rouges sur 10, seulement 24,5 %.'],
 nx:'Calculer chaque barre est long. Deux nombres suffisent à décrire tout le graphique.'},
p24:{lead:'40 rouges sur 100. Malchance, ou roue truquée ? Un calcul de cinq secondes tranche.',need:[['P:p23','La loi binomiale'],['P:p16','Espérance et écart-type']],
 idee:()=>yP('100 tours : on attend 48,6 rouges, avec un écart habituel de 5. Où tombe votre 40 ?')+yFig(vHi(100,18/37,36,62,k=>k===40?'dn':Math.abs(k-48.6)<=5?'on':'').replace(/<b>[^<]*<\/b>/g,'').replace(/<span>(\d+)<\/span>/g,(m,k)=>k%4===0?m:'<span></span>'),'De 36 à 62 rouges. En foncé : la zone habituelle. En rouge : 40.')
  +ySt([['L’écart','48,6 − 40 = 8,6'],['En « écarts habituels »','8,6 ÷ 5 = 1,7'],['Verdict','moins de 2 : normal']])
  +yP('Ce nombre d’écarts se note <b>z</b>. Il permet de juger n’importe quel résultat avec la même règle.'),
 tb:[['Combien attendait-on ?','Tours × chance.'],['Écart habituel','Rouge ou noir : moitié de la racine du nombre de tours.'],['Moins de 2 écarts','Rien à dire.'],['Plus de 3','Là, c’est suspect.']],
 coeur:[['Moyenne','n × p'],['Écart-type','√(n × p × (1 − p))'],['Moins de 2 écarts','Banal'],['Plus de 3','Suspect']],comp:['Sur 37 numéros, il y en a toujours un qui paraît « chaud ».'],
 nx:'Une soirée est une somme de petits paris. Comment s’additionnent leurs hasards ?'},
p25:{lead:'Pourquoi le casino dort-il tranquille, et vous non ? Parce que les moyennes s’ajoutent plus vite que les secousses.',need:[['P:p16','Variance'],['m33','La racine du nombre de tours']],
 idee:()=>yP('Mise de 10 € sur rouge. Comparez ce qui grandit :')+yTb(['Coups','Moyenne','Secousse','Qui domine ?'],[['1','−0,27 €','10 €','le hasard'],['100','−27 €','100 €','le hasard'],['10 000','−2 703 €','1 000 €','<b>le casino</b>'],['1 000 000','−270 270 €','10 000 €','<b>le casino</b>']])
  +yP('100 fois plus de coups : la moyenne est multipliée par 100, la secousse par 10 seulement.')
  +yWhy('Pourquoi si peu ?',yP('Parce que les bonnes et les mauvaises surprises se compensent en partie. Imaginez 100 personnes tirant une corde au hasard, chacune d’un côté : la corde bouge, mais pas de 100 mètres. En pratique, elle bouge d’environ √100 = 10.')),
 tb:[['Ma soirée','Mise × √tours : la secousse normale.'],['Ma moyenne','Mise × tours × 2,7 %.'],['Couvrir plusieurs cases','Moins de secousses, même prix.']],
 coeur:[['E(X + Y)','E(X) + E(Y), toujours'],['V(X + Y)','V(X) + V(Y), si indépendantes'],['σ de n coups','σ × √n']],comp:['Les écarts-types ne s’ajoutent pas, les variances oui.'],
 nx:'Peut-on prouver que le long terme gagne toujours ? Oui, et sans rien savoir du jeu.'},
p26:{lead:'La loi des grands nombres n’est pas une opinion : elle se démontre. Et la démonstration est étonnamment courte.',need:[['P:p25','Moyenne et secousse'],['P:p04','La fréquence se rapproche']],
 idee:()=>yP('Une classe de 30 élèves a 10 de moyenne. Combien peuvent avoir 20 ? Pas trop : chaque 20 doit être compensé par un 0. <b>Des valeurs très éloignées de la moyenne sont forcément rares</b>, sinon la moyenne des écarts serait plus grande.')
  +yP('L’inégalité du cours chiffre cette idée. À plus de 2 écarts-types : au maximum 1 fois sur 4. À plus de 3 : au maximum 1 fois sur 9. Et cela pour <b>n’importe quel</b> jeu.')
  +yTb(['À plus de…','Garanti pour tout jeu','En vrai, pour une cloche'],[['2 écarts','25 % au plus','5 %'],['3 écarts','11 % au plus','0,3 %']])
  +yP('Elle est prudente, donc peu précise. C’est le prix d’une règle qui marche partout.'),
 tb:[['À quoi cela sert-il ?','À une certitude : sur assez de tours, un jeu défavorable finit perdant. Aucune exception à chercher.']],
 coeur:[['À plus de 2 écarts','1 sur 4 au maximum']],comp:['Les valeurs éloignées sont rares, par construction de la moyenne.','La moyenne de beaucoup d’essais se colle à l’espérance.'],sans:['La formule avec δ et n, sauf pour un examen.'],
 nx:'Combien de temps attendre avant le premier succès ?'},
p27:{lead:'Votre numéro ne sort pas. Combien de temps encore ? La réponse est toujours la même, et elle déplaît : 37 tours en moyenne.',need:[['P:p14','Tours indépendants'],['m16','Au moins une fois']],
 idee:()=>yP('Vous attendez le 17. Voici la chance qu’il soit <b>encore absent</b> après un certain nombre de tours :')+yFig(yBa([10,26,37,74,111,150].map(n=>['Après '+n+' tours',(36/37)**n*100,mPc((36/37)**n,0)])),'')
  +yP('Plus d’un joueur sur trois attend encore après 37 tours. Et ceux-là en ont encore 37 à attendre, en moyenne.')
  +yWhy('Moyenne de 37, mais la moitié attend moins de 26',yP('Quelques attentes interminables tirent la moyenne vers le haut. Comme dans un café où un milliardaire entre : la richesse moyenne explose, personne d’autre n’est plus riche.')),
 tb:[['Une fois sur combien ?','C’est l’attente moyenne.'],['Une chance sur deux','Ce nombre × 0,7.'],['J’attends déjà depuis 100 tours','Je l’oublie. L’attente recommence à zéro.']],
 coeur:[['Attente moyenne','1 ÷ p'],['Toujours rien après k essais','(1 − p)ᵏ'],['Un numéro','37 tours en moyenne']],comp:['Sans mémoire : avoir attendu ne rapproche pas.'],
 nx:'Jusqu’ici, on comptait des cas. Et quand le résultat peut être n’importe quel nombre ?'},
p28:{lead:'Une durée, un angle, un total de soirée : ces nombres glissent sans cran. Pour eux, la chance devient une surface.',need:[['P:p24','La forme en cloche'],['m34','68 %, 95 %']],
 idee:()=>yP('Quelle est la chance d’attendre <b>exactement</b> 3,000000… minutes ? Zéro : il y a une infinité de durées possibles. En revanche, « entre 3 et 4 minutes » a un sens. On remplace donc les barres par une courbe, et <b>la chance est la surface sous la courbe</b>.')
  +yFig(yHi([['−3σ',.0214],['−2σ',.1359],['−1σ',.3413,'on'],['+1σ',.3413,'on'],['+2σ',.1359],['+3σ',.0214]]),'La plus célèbre : la loi normale, découpée en tranches d’un écart-type.')
  +yDef([['Uniforme','Tout se vaut. La bille s’arrête n’importe où sur le cercle.'],['Exponentielle','Une attente sans mémoire. La plupart sont courtes, quelques-unes très longues.'],['Normale','Une somme de nombreux petits hasards. Vos soirées.']])
  +yWhy('« Centrer et réduire »',yP('C’est répondre à : « à combien d’écarts-types de la moyenne suis-je ? » On enlève la moyenne, on divise par l’écart. Une même règle sert alors partout.')),
 tb:[['Ma soirée est une cloche','Centre : la perte moyenne. Largeur : mise × √tours.'],['Moins d’un écart','2 soirées sur 3.'],['Moins de deux','19 sur 20.']],
 coeur:[['± 1 σ','68 %'],['± 2 σ','95 %'],['± 3 σ','99,7 %']],comp:['Chance = surface sous la courbe.'],sans:['La formule de la densité normale et les intégrales, pour jouer.'],
 nx:'La suite est de niveau prépa. Elle démontre ce que vous savez déjà. Vous pouvez passer directement au niveau 6 si seul le jeu vous intéresse.'},

p31:{lead:'Trois mises se chevauchent. Comment compter sans doublon ? On ajoute, on retire, on rajoute.',need:[['P:p03','Retirer les doublons']],theo:1,
 idee:()=>yP('100 joueurs : 45 à la roulette, 40 au blackjack, 35 au poker. Total 120, plus que 100 : certains jouent à plusieurs jeux.')
  +ySt([['On ajoute tout','45 + 40 + 35 = 120'],['On retire les doubles','− 15 − 10 − 12 = 83','Ceux qui jouent à deux jeux ont été comptés deux fois.'],['On rajoute les triples','+ 5 = 88','Comptés 3 fois, puis retirés 3 fois : ils avaient disparu.']])
  +yP('Voilà tout le « crible » : plus, moins, plus. Avec quatre ensembles, encore un moins. L’écriture avec Σ ne dit rien d’autre.'),
 coeur:[['Crible','+ les simples, − les doubles, + les triples'],['Personne n’a son manteau','environ 37 %']],comp:['Un élément compté 3 fois puis retiré 3 fois doit être remis une fois.'],sans:['L’écriture générale avec les Σ.'],
 tb:[['Usage à la table','Couvrir plusieurs mises qui se chevauchent : je compte les cases sur le tapis, c’est plus rapide.']],
 nx:'Même idée d’enchaînement, cette fois pour les « sachant que ».'},
p32:{lead:'Un inconnu relance. Prudent, normal ou agressif ? Bayes avec trois groupes au lieu de deux : le principe des logiciels de suivi.',need:[['P:p13','Bayes avec deux groupes']],theo:1,
 idee:()=>yP('Imaginez 1 000 mains jouées par des inconnus de cette table :')
  +yTb(['Type','Sur 1 000','Relance','Relances vues'],[['Prudent','500','5 %','25'],['Régulier','300','12 %','36'],['Agressif','200','30 %','<b>60</b>'],['Total','1 000','','121']])
  +yP('Sur 121 relances, 60 viennent d’agressifs : 49,6 %. Ils n’étaient que 20 % au départ. <b>Une seule relance a plus que doublé</b> notre estimation.')
  +yWhy('Et s’il relance encore ?',yP('On recommence, en partant des nouvelles proportions : 21 % de prudents, 30 % de réguliers, 50 % d’agressifs. Après deux relances, on arrive à 76 % d’agressifs.')),
 tb:[['Combien de chaque type au départ ?','La plupart des joueurs de casino paient trop et relancent peu.'],['Qui ferait cela le plus souvent ?','Son poids augmente.'],['Je garde un doute','Une observation ne suffit pas.']],
 coeur:[['Bayes à plusieurs groupes','Part du groupe ÷ total des parts']],comp:['Chaque observation devient le point de départ de la suivante.'],sans:['La distinction « deux à deux » et « mutuelle », sauf pour un examen.'],
 nx:'Les cartes ne se remettent pas dans le paquet : elles ont leur propre loi.'},
p33:{lead:'Quelle chance de voir un as au flop ? Les cartes ne reviennent pas dans le paquet, il faut donc une loi faite pour elles.',need:[['P:p22','k parmi n'],['P:p23','La loi binomiale']],theo:1,
 idee:()=>yP('Vous n’avez pas d’as. Il en reste 4 parmi 50 inconnues. Trois cartes tombent. Quelle chance d’en voir au moins un ?')
  +ySt([['Rater la première','46 sur 50 = 92 %'],['Rater la deuxième','45 sur 49 = 91,8 %'],['Rater la troisième','44 sur 48 = 91,7 %'],['Tout rater','77,4 %'],['Voir un as','22,6 %','près d’un flop sur quatre']])
  +yP('La « loi hypergéométrique » donne le même résultat en comptant des combinaisons. Son nom est affreux, son idée non : <b>bonnes mains ÷ toutes les mains</b>.')+pV('Ks Kh','Ah 8c 3d',{t:'Avec une paire de rois, un as tombe au flop près d’une fois sur quatre. Ne soyez pas surpris.'}),
 tb:[['J’ai une paire de rois','Un as au flop : 23 %.'],['J’ai deux cartes assorties','Tirage couleur au flop : 11 %. Couleur faite : moins de 1 %.'],['J’ai une paire','Brelan ou mieux : 12 %.']],
 coeur:[['Un as au flop (sans en avoir)','23 %'],['Tirage couleur au flop','11 %'],['Brelan ou mieux au flop','11,8 %']],comp:['Sans remise, chaque tirage change le suivant.'],sans:['La variance de cette loi.'],
 nx:'Et quand deux quantités varient ensemble ?'},
p34:{lead:'Deux résultats lus en même temps, dans un même tableau. C’est l’outil qui permet de voir s’ils sont liés.',need:[['P:p05','Tableau à double entrée'],['P:p15','Loi d’un gain']],theo:1,
 idee:()=>yP('Un tour de roulette, deux questions : rouge ? pair ? Les 37 cases se rangent ainsi :')+yTb(['','Pair','Pas pair','Total'],[['Rouge','8','10','18'],['Pas rouge','10','9','19'],['Total','18','19','37']])
  +yP('Les totaux au bord s’appellent les lois <b>marginales</b> (elles sont dans la marge). Une ligne lue seule donne la loi <b>conditionnelle</b> : parmi les 18 rouges, 8 pairs, soit 44 %.')
  +yP('Pour savoir si les deux sont liés, comparez : 44 % de pairs chez les rouges, 49 % en général. Pas pareil, donc liés, un tout petit peu.')
  +yWhy('Le « transfert », en clair',yP('Pour la moyenne des carrés, inutile de chercher la loi des carrés. Mettez simplement chaque valeur au carré, en gardant sa chance.')),
 coeur:[['Loi marginale','Total d’une ligne ou d’une colonne'],['E(f(X))','Somme de f(valeur) × chance']],comp:['Liés : une ligne n’a pas les mêmes proportions que le total.'],sans:['Les notations avec double Σ.'],
 tb:[['Usage à la table','Au poker, « type de main » et « taille de mise » forment ce tableau : quelles mains, chez lui, misent gros ?']],
 nx:'Mesurons maintenant la force de ce lien par un seul nombre.'},
p35:{lead:'Miser rouge et noir en même temps supprime presque tout le risque… et garde toute la perte. Un seul nombre l’explique : la corrélation.',need:[['P:p34','Deux quantités ensemble'],['P:p25','Additionner les variances']],theo:1,
 idee:()=>yP('1 € sur rouge et 1 € sur noir :')+yTwo(['36 fois sur 37','0 €','l’un rembourse l’autre'],['Au zéro','−2 €','les deux perdent','bad'])
  +yP('Quand l’un gagne, l’autre perd. Leur <b>corrélation</b> vaut −0,95. Elle va de −1 (toujours opposés) à +1 (toujours ensemble), et 0 signifie « aucune tendance commune ».')
  +yFig(yBa([['Un seul pari, 2 €',2,'2 €'],['Rouge et noir, 1 € + 1 €',.32,'0,32 €']]),'Secousse d’un tour. La perte moyenne reste la même : 5,4 centimes.')
  +yP('Des paris opposés se calment, des paris semblables s’amplifient. Couvrir une douzaine et la colonne qui la croise secoue davantage que deux douzaines.'),
 tb:[['Je combine des mises','Opposées : calme. Superposées : secousses.'],['Est-ce moins cher ?','Jamais. 2,7 % du total misé.']],
 coeur:[['V(X + Y)','V(X) + V(Y) + 2 × Cov'],['Corrélation','Entre −1 et +1'],['Rouge et noir','−0,95']],comp:['Combiner change la secousse, pas le prix.','Corrélation nulle ne veut pas dire « aucun lien ».'],sans:['La démonstration par le discriminant.'],
 nx:'Que peut-on garantir quand on ne connaît que la moyenne ?'},
p36:{lead:'Vous perdez 30 € par soirée en moyenne. Quelle chance d’en perdre 300 ? Sans rien savoir d’autre, on peut déjà répondre « pas plus d’une fois sur dix ».',need:[['P:p26','Loin de la moyenne, c’est rare']],theo:1,
 idee:()=>yP('Raisonnez sur 10 soirées à 30 € de perte en moyenne : 300 € perdus en tout. Combien de soirées à 300 € peuvent s’y cacher ? <b>Une seule</b>, au maximum, et les neuf autres seraient à zéro. Donc au plus 1 sur 10. C’est l’inégalité de Markov, entière.')
  +yOp('chance de dépasser a ≤ moyenne ÷ a','30 ÷ 300 = 10 %')
  +yP('Bienaymé-Tchebychev applique la même idée aux <b>écarts au carré</b>, ce qui tient compte des secousses et donne une limite plus serrée.')
  +yWhy('Pourquoi seulement des nombres positifs ?',yP('Avec des nombres négatifs, d’énormes gains pourraient cacher d’énormes pertes. La limite n’existerait plus.')),
 coeur:[['Markov','P(X ≥ a) ≤ moyenne ÷ a']],comp:['Une moyenne limite à elle seule le nombre de cas extrêmes.'],sans:['La démonstration avec l’indicatrice.'],
 tb:[['Usage à la table','Une borne de bon sens : des pertes dix fois supérieures à ma moyenne arrivent au plus une fois sur dix.']],
 nx:'Niveau suivant : quand le nombre de résultats possibles est infini.'},

p41:{lead:'Un événement rare, et beaucoup d’occasions : jackpot, numéro qui sort cinq fois, appel au standard. Une seule loi pour tous.',need:[['P:p23','La loi binomiale'],['P:p16','Espérance']],theo:1,
 idee:()=>yP('En 37 tours, chaque numéro sort <b>une fois en moyenne</b>. En réalité, voici ce que font les 37 numéros :')
  +yFig(yHi(vRg(0,4).map(k=>[k+(k>1?' fois':' fois'),vBin(37,k,1/37),k===0?'dn':'']).concat([['5 et +',1-vRg(0,4).reduce((a,k)=>a+vBin(37,k,1/37),0)]])),'Part des numéros selon leur nombre de sorties, en 37 tours.')
  +yP('Environ 13 numéros ne sortent pas, 14 sortent une fois, 10 sortent plusieurs fois. Les numéros « chauds » et « froids » du panneau ne sont que cela.')
  +yP('La loi de Poisson donne ces proportions à partir d’un seul nombre : la moyenne, notée λ (« lambda »).')
  +yMen('le plus utile',yP('Si un événement arrive une fois en moyenne, il n’arrive <b>pas du tout</b> 37 % du temps. Deux fois en moyenne : pas du tout 14 %. Trois fois : 5 %.')),
 coeur:[['Attendu 1 fois, n’arrive pas','37 %'],['Attendu 2 fois, n’arrive pas','14 %'],['Attendu 3 fois, n’arrive pas','5 %']],comp:['Une dispersion énorme est normale pour les événements rares.'],sans:['La formule avec e et k!, si vous retenez les trois nombres ci-dessus.'],
 tb:[['Combien de fois en moyenne ?','Essais × chance.'],['Chance de rien','1 : 37 %, 2 : 14 %, 3 : 5 %.']],
 nx:'Combien de temps pour voir deux rouges de suite ? Il faut un nouveau truc.'},
p42:{lead:'Combien de tours pour voir les 37 numéros ? 155 en moyenne. Une astuce élégante permet de trouver ce genre de réponse.',need:[['P:p27','Attendre un succès'],['P:p12','Découper en cas']],theo:1,
 idee:()=>yP('Vous voulez voir sortir tous les numéros. Au début, c’est rapide : chaque numéro est nouveau. À la fin, il n’en manque qu’un, et il faut 37 tours en moyenne pour lui seul.')
  +yFig(yBa([['1er numéro',1,'1 tour'],['19e',37/19,'1,9 tour'],['30e',37/8,'4,6 tours'],['35e',37/3,'12 tours'],['36e',18.5,'18,5 tours'],['37e',37,'37 tours']]),'Attente moyenne de chaque nouveau numéro.')
  +yP('On additionne toutes ces attentes : 155 tours. L’idée générale : <b>couper un problème en étapes dont on connaît la réponse</b>.')
  +yWhy('« Conditionner au premier pas »',yP('Pour « deux rouges de suite », on regarde seulement le prochain tour. Rouge : on est à mi-chemin. Pas rouge : retour à la case départ, avec un tour de perdu. Cette phrase donne une équation, et l’équation donne 6,3 tours.')),
 coeur:[['Deux rouges de suite','6,3 tours en moyenne'],['Les 37 numéros','155 tours']],comp:['On regarde un seul pas, puis on se retrouve devant un problème déjà connu.'],
 tb:[['Usage à la table','Un numéro absent après 100 tours est banal : il faut 155 tours, en moyenne, pour les voir tous.']],
 nx:'Un outil de calcul pur, à présent. Curieux seulement.'},
p43:{lead:'Ranger toute une loi dans une seule expression. C’est un tour de magie de mathématicien, sans usage à la table.',need:[['P:p25','Additionner des hasards']],theo:1,
 idee:()=>yP('Prenez un dé. Écrivez une étiquette par face : t¹, t², … t⁶. Le petit nombre en haut est le résultat, et on divise par 6.')
  +yOp('(t + t² + t³ + t⁴ + t⁵ + t⁶) ÷ 6')+yP('Multipliez cette expression par elle-même. Les exposants s’additionnent : t³ × t⁴ = t⁷. Autrement dit, <b>multiplier les expressions additionne les dés</b>. En développant, t⁷ apparaît 6 fois : la chance du 7 est 6/36.')
  +yWhy('À quoi bon ?',yP('Compter les sommes de deux dés à la main est facile. Pour dix dés, c’est impossible à la main, mais une machine multiplie des expressions en un instant.')),
 coeur:[['Idée','L’exposant est le résultat, le coefficient est sa chance']],comp:['Multiplier les expressions revient à additionner les hasards.'],sans:['Tout ce cours, si vous ne visez pas un examen.'],
 tb:[['Usage à la table','Aucun. Passez sans regret.']],
 nx:'Le suivant, en revanche, décrit exactement vos stratégies.'},
p44:{lead:'Votre stratégie passe d’une étape à l’autre selon les résultats. Il existe un outil fait exactement pour cela.',need:[['P:p12','Les arbres'],['P:p14','Tours indépendants']],theo:1,
 idee:()=>yP('Pensez à un jeu de l’oie. Où vous irez dépend seulement de <b>la case où vous êtes</b>, pas du chemin suivi. C’est une chaîne de Markov.')
  +yP('Votre « Cycle 4 étapes » est ainsi : à l’étape 1, vous avancez si vous gagnez, sinon vous restez. Après des milliers de tours, on sait quelle part du temps se passe à chaque étape :')
  +(()=>{const a=1,b=18/37,c=b*24/37,d=c*24/37,s=a+b+c+d;return yFig(yBa([a,b,c,d].map((v,i)=>['Étape '+(i+1),v/s*100,mPc(v/s,0)])),'Part du temps passée à chaque étape, à long terme.')})()
  +yP('Cette répartition finale s’appelle la <b>loi stationnaire</b>. Elle ne dépend pas de l’étape de départ.'),
 coeur:[['Chaîne de Markov','La suite ne dépend que de la case présente']],comp:['À long terme, le point de départ est oublié.'],sans:['Les matrices : l’application les calcule.'],
 tb:[['Combien de temps à la grosse mise ?','C’est la question à poser à toute progression.'],['Coût moyen','Mise moyenne × 2,7 %.']],
 nx:'Une marche au hasard avec un mur de chaque côté : c’est votre capital.'},
p45:{lead:'100 € en poche, objectif 200. Une grosse mise ou cent petites ? Le calcul complet, après l’intuition vue en maths du joueur.',need:[['m36','La ruine'],['P:p42','Regarder un seul pas'],['P:p44','Marche au hasard']],theo:1,
 idee:()=>yP('Imaginez un couloir. À gauche, la ruine. À droite, votre objectif. Chaque coup vous déplace d’un pas. Le sol penche <b>légèrement à gauche</b> : c’est l’avantage du casino.')
  +yFig(yBa([['1 pas de 100 €',48.6,'48,6 %'],['5 pas de 20 €',43.3,'43,3 %'],['10 pas de 10 €',36.8,'36,8 %'],['50 pas de 2 €',6.3,'6,3 %']]),'Chance d’atteindre 200 € en partant de 100 €.')
  +yP('Peu de grands pas : la pente n’a pas le temps d’agir. Beaucoup de petits pas : on glisse, presque sûrement.')
  +yP('La formule du cours chiffre cette pente avec r = 19/18, le rapport entre perdre et gagner.'),
 tb:[['Je veux doubler et partir','Un seul gros coup est le moins mauvais. 48,6 %, donc perdant plus d’une fois sur deux.'],['Je veux passer une soirée','Petites mises, budget accepté d’avance.']],
 coeur:[['Jeu équitable','Capital ÷ objectif'],['Doubler en un coup','48,6 %'],['Doubler en mises de 1/10','36,8 %']],comp:['Plus on joue de coups, plus la pente agit.'],sans:['La formule avec r : le calculateur la fait.'],
 nx:'Pourquoi la même cloche apparaît-elle partout ?'},
p46:{lead:'Dés, roulette, tailles humaines, erreurs de mesure : toujours la même cloche. Ce théorème dit pourquoi, et permet de juger vos résultats.',need:[['P:p28','La loi normale'],['P:p25','Sommes de hasards'],['m44','Suis-je gagnant ?']],theo:1,
 idee:()=>yP('Un dé : toutes les faces se valent, graphique plat. Deux dés : une pointe au milieu. Cinq dés : déjà une cloche.')
  +yRow(['Un dé',yHi(vRg(1,6).map(k=>[k,1/6]))],['Deux dés',yHi(vRg(2,12).map(n=>[n,(6-Math.abs(7-n))/36])).replace(/<b>[^<]*<\/b>/g,'')])
  +yP('Plus on additionne de hasards, plus le milieu gonfle, car de plus en plus de chemins y mènent. <b>Peu importe le jeu de départ.</b>')
  +yP('Conséquence pratique : autour d’un résultat observé, on peut tracer une <b>fourchette</b> qui contient la vérité 95 fois sur 100. Moyenne observée, plus ou moins 2 écarts.'),
 tb:[['Ma fourchette','Résultat ± 2 × écart ÷ √n.'],['Zéro est dedans ?','Je ne peux rien conclure.']],
 coeur:[['Fourchette à 95 %','± 1,96 écart-type de la moyenne'],['Pour ± 1 point sur le rouge','environ 9 600 tours']],comp:['Une somme de nombreux hasards forme toujours une cloche.'],sans:['L’intégrale du théorème.'],
 nx:'Dernier niveau : utiliser tout cela pour bien jouer.'},

p51:{lead:'Des siècles de joueurs ont cherché le bon système. En quatre lignes, on démontre qu’il n’existe pas.',need:[['m32','L’avantage de la maison'],['m35','Les martingales'],['P:p25','Les moyennes s’ajoutent']],
 idee:()=>yP('Imaginez que chaque jeton posé sur le tapis paie une petite taxe : 2,7 centimes par euro. Vous pouvez poser vos jetons dans l’ordre que vous voulez, doubler, attendre, changer de couleur. <b>Aucun jeton n’échappe à la taxe.</b>')
  +ySt([['Votre système choisit la mise','4, 8, 16… selon le passé'],['La roue ignore le passé','chaque euro perd 2,7 centimes en moyenne'],['On additionne','taxe totale = 2,7 % de tout ce que vous avez posé']])
  +yWhy('« Mais je m’arrête quand je gagne ! »',yP('Vous choisissez alors <b>quand</b> regarder votre compte, pas ce qu’il contient. Les soirs où le gain ne vient pas, vous continuez à payer la taxe. Le théorème d’arrêt dit que la moyenne ne bouge pas.')),
 tb:[['On me vante un système','Combien mise-t-il au total ? × 2,7 %.'],['Je veux perdre moins','Je mise moins, ou moins souvent. Rien d’autre.'],['Où chercher un avantage ?','Là où le passé informe : blackjack, poker.']],
 coeur:[['Perte moyenne','1/37 du total misé'],['Un système change…','la forme, pas la moyenne']],comp:['La mise dépend du passé, la roue non : on ne peut pas viser les bons tours.'],sans:['Le vocabulaire « surmartingale » et « temps d’arrêt ».'],
 nx:'Tournons-nous vers un jeu où le calcul rapporte.'},
p52:{lead:'D’où viennent les 42 % d’une paire et les 0,2 % d’une couleur ? Comptons chaque main de poker, une fois pour toutes.',need:[['P:p22','k parmi n'],['p12','Les mains du poker']],
 idee:()=>yP('Pour compter une main, construisez-la comme une recette. Le full, trois cartes d’un rang et deux d’un autre :')+pHandRow()
  +ySt([['Le rang du brelan','13 choix'],['Ses trois cartes parmi quatre','4 choix','C’est celle qu’on laisse.'],['Le rang de la paire','12 choix','Il en reste douze.'],['Ses deux cartes','6 choix'],['En tout','13 × 4 × 12 × 6 = 3 744','sur 2 598 960 mains : 1 sur 694']])
  +yP('Moins une main a de façons d’exister, plus elle bat les autres. C’est <b>uniquement</b> la rareté qui a fixé le classement.')
  +yWhy('Avec sept cartes, tout change',yP('Au Hold’em, on choisit les cinq meilleures parmi sept. Les belles mains deviennent bien plus fréquentes : un full 2,6 % du temps au lieu de 0,14 %.')),
 tb:[['Les nombres qui servent','Ceux du deuxième tableau : 5,9 %, 11,8 %, 35 %, 31,5 %, 16,5 %.'],['Le premier tableau','Pour comprendre le classement, pas pour jouer.']],
 coeur:[['Paire servie','1 sur 17'],['Brelan ou mieux au flop','11,8 %'],['9 outs, deux cartes','35 %'],['8 outs','31,5 %'],['4 outs','16,5 %']],comp:['Une main rare bat une main fréquente.'],sans:['Les nombres de mains à cinq cartes.'],
 nx:'Vous comptez vos cartes. Comptons maintenant les siennes.'},
p53:{lead:'Un bon joueur ne devine pas une main : il tient une liste, et raye des lignes à chaque mise.',need:[['P:p13','Bayes'],['P:p22','6, 16 et 12 combinaisons'],['p31','Les listes de mains']],
 idee:()=>yP('Le mot <b>range</b> désigne la liste des mains qu’il peut avoir. Le flop est As 7 2. Voici sa liste, puis ce qu’elle devient quand il mise au turn :')
  +yTb(['Ses mains','Au flop','Il miserait…','Au turn'],[['Brelans','9','toujours','9'],['A-K','12','toujours','12'],['A-Q','12','1 fois sur 2','6'],['K-Q','16','1 fois sur 4','4'],['Total','49','','31']])
  +yFig(yBa([['Rien (K-Q), avant',33,'33 %'],['Rien (K-Q), après',13,'13 %'],['Brelan, avant',18,'18 %'],['Brelan, après',29,'29 %']]),'Une seule mise, et les proportions basculent.')
  +yP('Vous n’avez rien « deviné ». Vous avez multiplié chaque ligne par la fréquence à laquelle il miserait, puis refait les parts.'),
 tb:[['Avant le flop','Quelle liste, selon sa position ?'],['À chaque mise','Quelles mains feraient cela ? Je raye, ou je divise.'],['À la fin','Combien me battent, combien je bats ?']],
 coeur:[['Paire / AK','6 / 16'],['Une carte visible','Paire 3, AK 12'],['Bluffs pour payer un demi-pot','25 %']],comp:['Chaque action multiplie les lignes de sa liste.'],
 nx:'Et si l’adversaire fait le même calcul sur vous ?'},
p54:{lead:'Vous bluffez trop, il paie. Pas assez, il se couche. Il existe un dosage où il ne peut plus rien faire. Trouvons-le.',need:[['m42','L’équilibre'],['p32','Mélanger ses mises']],
 idee:()=>yP('Pot de 100, vous misez 100. Il hésite. Avec combien de bluffs son hésitation est-elle parfaite ? Regardez ce qu’il gagne et perd s’il paie à chaque fois :')
  +yTb(['Vos mises','Il gagne','Il perd','Bilan pour lui'],[['1 bluff, 5 bonnes','200','500','−300 : il jette'],['<b>1 bluff, 2 bonnes</b>','<b>200</b>','<b>200</b>','<b>0 : égal</b>'],['1 bluff, 1 bonne','200','100','+100 : il paie']])
  +yP('Au milieu, un bluff pour deux bonnes mains, payer et se coucher se valent. On dit qu’il est <b>indifférent</b>. Il ne peut plus vous exploiter, quel que soit son choix.')
  +yWhy('Pourquoi chercher son indifférence, et pas mon gain ?',yP('Parce que toute préférence de sa part serait une bonne réponse contre vous. Lui retirer toute bonne réponse est votre meilleure protection.')),
 tb:[['Bon adversaire','Mise du pot : un tiers de bluffs. Demi-pot : un quart.'],['Il se couche trop','Je bluffe davantage.'],['Il paie trop','Je ne bluffe plus.']],
 coeur:[['Bluffs, mise du pot','1 sur 3'],['Bluffs, demi-pot','1 sur 4'],['Défense, mise du pot','50 %'],['Défense, demi-pot','67 %']],comp:['On règle ses fréquences pour rendre l’autre indifférent.'],
 nx:'Vous avez un avantage. Combien miser ?'},
p55:{lead:'Un pari favorable peut vous ruiner si vous misez trop. Voici la limite exacte, et sa démonstration.',need:[['m41','Kelly'],['m36','Le risque de ruine']],
 idee:()=>yP('Vous gagnez 60 % du temps, payé 1 pour 1. Vous misez à chaque fois une part de votre capital. Après 100 paris « normaux », 60 gagnés et 40 perdus, vos 100 € deviennent :')
  +yFig(yBa([5,10,20,30,40].map(f=>{const v=100*(1+f/100)**60*(1-f/100)**40;return['Part misée : '+f+' %',v,fm(v,0)+' €']}),2),'')
  +yP('Le sommet est à 20 %. Au-delà, vous misez plus et gagnez <b>moins</b>. À 40 %, vous finissez avec <b>moins</b> qu’au départ, malgré 60 victoires sur 100.')
  +yWhy('Pourquoi un logarithme dans la formule ?',yP('Parce que les paris se multiplient au lieu de s’additionner. Le logarithme est l’outil qui transforme des multiplications en additions, plus faciles à étudier.')),
 tb:[['Chance de gagner − chance de perdre','60 − 40 = 20 %.'],['J’en prends la moitié','10 %. Mon estimation est peut-être trop belle.'],['Au poker','Je compte en caves : 30 au moins.']],
 coeur:[['Kelly','p − q ÷ b'],['Deux fois Kelly','Croissance nulle'],['En pratique','La moitié']],comp:['Les pertes en pourcentage pèsent plus que les gains.'],sans:['La dérivée et le développement limité.'],
 nx:'Tout est en place pour l’examen final.'},
p56:{lead:'Six niveaux, trente-huit cours. Avant l’examen, voici ce qui doit rester dans dix ans.',
 idee:()=>yDef([['La roulette','Imbattable. Aucun ordre de mises n’y change rien. C’est un loisir à 2,7 %.'],['Le blackjack','Presque équitable avec la bonne stratégie. Battable en comptant, difficilement.'],['Le poker','Battable, car vos adversaires se trompent. Le calcul y rapporte vraiment.']])
  +yP('Et cinq idées, sans une seule formule :')+yUl(['Une chance parle du long terme, pas du prochain coup.','Un indice raye des cas, il ne donne pas une certitude.','« Au moins un » se calcule par « aucun ».','La moyenne grandit plus vite que les secousses.','Une décision se juge sur ses chances, pas sur son résultat.']),
 tb:[['L’examen','12 questions, tous niveaux. Gardez un papier.'],['Moins de 9 sur 12 ?','Notez les sujets ratés, relisez seulement ces cours.']],
 comp:['Seule une information sur la suite crée un avantage.'],nx:'Continuez avec « Maths du poker », ou dix questions par jour dans l’onglet Entraînement.'}
};
function pHandRow(){return pV('Kh Kd','Ks 8c 8h',{t:'Un full : trois rois et deux 8.'})}

const VK={
k01:{lead:'Trois nombres décident de tout : ce que vous pouvez gagner, ce que vous payez, et vos chances. Apprenez d’abord à les lire.',need:[['p18','Blindes, pot et tapis'],['m11','Fractions et cotes']],
 tb:[['J’annonce le pot à chaque tour','Dans ma tête : 15, puis 25…'],['Il mise','Pot + sa mise : ce que je peux gagner.'],['J’ajoute mon paiement','C’est le pot final.']],
 coeur:[['Ce que je gagne','Pot + sa mise'],['Pot final','Pot + sa mise + mon paiement'],['3 contre 1','1 fois sur 4, 25 %'],['4 contre 1','1 fois sur 5, 20 %']],comp:['La cote compte les échecs pour une réussite.'],sans:['Les cotes décimales, sauf pour les paris sportifs.'],nx:'Vous savez lire la table. Combien faut-il gagner pour que payer vaille la peine ?'},
k02:{lead:'Il mise 50 dans un pot de 100. Il vous faut 25 % de chances. D’où sort ce nombre, et comment le trouver en trois secondes ?',need:[['k01','Le pot final'],['p21','Le prix à payer']],
 tb:[['Combien de fois le milieu contient-il mon paiement ?','150 et 50 : trois fois.'],['J’ajoute 1','Une chance sur quatre.'],['Je traduis','25 %.']],
 coeur:[['¼ de pot','17 %'],['⅓ de pot','20 %'],['½ pot','25 %'],['¾ de pot','30 %'],['Pot','33 %'],['2 pots','40 %']],comp:['Le prix est la part du pot final que vous apportez.','Les jetons déjà mis ne sont plus à vous.'],sans:['La formule b ÷ (1 + 2b).'],nx:'Le prix est connu. Il faut maintenant vos chances.'},
k03:{lead:'Compter les cartes qui vous sauvent semble facile. C’est pourtant là que se cachent les erreurs les plus chères.',need:[['p22','Les outs'],['p12','Les mains du poker']],
 tb:[['Quelles cartes me donnent la meilleure main ?','Je les nomme : « les dames et les 7 ».'],['Une carte comptée deux fois ?','Je la retire.'],['Une carte qui l’aide aussi ?','Je la retire, ou je la compte à moitié.']],
 coeur:[['Couleur','9'],['Deux bouts','8'],['Deux cartes hautes','6'],['Ventrale','4'],['Paire vers brelan','2'],['Couleur + deux bouts','15']],comp:['Un out ne vaut que s’il vous donne la meilleure main.'],nx:'Neuf cartes vous sauvent. Cela fait quelle chance ?'},
k04:{lead:'De « 9 cartes » à « 20 % », puis à « 35 % ». Le calcul exact, le raccourci, et l’erreur qui coûte le plus d’argent aux débutants.',need:[['k03','Compter ses outs'],['m16','Passer par « aucun »']],
 tb:[['Mes outs × 2','Pour la prochaine carte.'],['× 4 seulement à tapis','Sinon, il faudra payer encore.'],['Plus de 8 outs, × 4 ?','Je retire (outs − 8).']],
 coeur:[['9 outs','20 % / 35 %'],['8 outs','17 % / 31,5 %'],['4 outs','9 % / 16,5 %'],['15 outs','33 % / 54 %'],['Brelan ou mieux au flop','11,8 %, 2 sur 17']],comp:['Pour deux cartes, on calcule d’abord « tout rater ».'],sans:['La table complète : elle est là pour vérifier.'],nx:'Le prix d’un côté, vos chances de l’autre. Il ne reste qu’à comparer.'},
k05:{lead:'Tout ce qui précède se résume à comparer deux nombres. Voici la méthode, toujours dans le même ordre.',need:[['k02','Le prix'],['k04','Mes chances']],s1:'La méthode',
 tb:[['Prix','25 %.'],['Chances','20 %.'],['Je compare','20 est plus petit que 25 : non, sauf bonne raison.'],['Une bonne raison ?','Il lui reste beaucoup, et il paiera si je touche.']],
 coeur:[['Couleur au turn','20 % : payer jusqu’au tiers du pot'],['Deux bouts au turn','17 % : jusqu’au quart'],['Ventrale au turn','9 % : presque jamais']],comp:['Quand c’est serré, l’erreur coûte peu.'],nx:'Bonne ou mauvaise décision, oui. Mais de combien ?'},
k06:{lead:'Vous payez, vous perdez. Était-ce une erreur ? L’espérance répond, et elle ne regarde pas le résultat.',need:[['k05','Comparer prix et chances'],['m31','L’espérance']],s1:'L’idée et la formule',
 tb:[['Pendant la main','Le signe suffit : chances au-dessus du prix, je paie.'],['Après la main','(Mes chances − le prix) × pot final : ce que l’erreur a coûté.']],
 coeur:[['Se coucher','0'],['Espérance de payer','(chances − prix) × pot final']],comp:['Une décision se juge à sa moyenne.'],sans:['La formule longue : le raccourci donne exactement le même nombre.'],nx:'Parfois, le prix est mauvais et il faut payer quand même. Pourquoi ?'},
k07:{lead:'Le prix ne regarde que maintenant. Mais quand votre carte tombe, l’adversaire paie souvent encore. Combien faut-il en attendre ?',need:[['k04','Le brelan : 11,8 %'],['k06','L’espérance'],['p18','Compter en BB']],s1:'Le gain futur',
 tb:[['Tirage au turn, prix trop cher','Couleur : je dois ramasser 4 fois mon paiement. Deux bouts : 5 fois. Ventrale : 11 fois.'],['Je retire ce qui est au milieu','Le reste doit venir de lui.'],['Petite paire avant le flop','Lui reste-t-il 15 à 20 fois mon paiement ?'],['Ma main touchée peut-elle perdre ?','Alors je ne compte aucun gain futur.']],
 coeur:[['Petite paire','15 à 20 fois le paiement derrière'],['Couleur','4 fois'],['Deux bouts','5 fois'],['Ventrale','11 fois']],comp:['Un tirage caché rapporte plus qu’un tirage évident.'],sans:['La formule avec X.'],nx:'Et quand c’est vous qui misez ?'},
k08:{lead:'Miser donne deux façons de gagner : il se couche, ou vous touchez. C’est ce qui rend les bons joueurs agressifs.',need:[['k06','L’espérance'],['p25','Le bluff']],
 tb:[['Combien de fois doit-il se coucher ?','Demi-pot : 1 sur 3. Pot : 1 sur 2.'],['Ai-je un tirage ?','Il en faut bien moins.'],['Peut-il se coucher ?','S’il paie toujours, je garde mes bluffs.']],
 coeur:[['Bluff demi-pot','33 % d’abandons'],['Bluff deux tiers','40 %'],['Bluff pot','50 %']],comp:['Un semi-bluff gagne de deux façons.'],sans:['La formule complète du semi-bluff.'],nx:'Jusqu’ici, vos chances venaient des outs. Et quand vous avez déjà une main ?'},

k09:{lead:'L’équité est votre part du gâteau si l’on retournait toutes les cartes maintenant. Une dizaine de repères suffisent.',need:[['k04','Outs et chances'],['p15','Hauteurs et kickers']],s1:'La définition',
 tb:[['Paire contre deux cartes hautes','Pile ou face, léger avantage à la paire.'],['Grosse paire contre petite','4 fois sur 5.'],['Même as, meilleur kicker','3 fois sur 4.'],['Tirage contre main faite','Mes outs.']],
 coeur:[['Paire contre deux hautes','55 / 45'],['Grosse paire contre petite','82 / 18'],['AK contre AQ','74 / 26'],['Deux hautes contre deux basses','64 / 36'],['KK contre AK','70 / 30']],comp:['L’équité suppose que personne ne mise plus.'],nx:'Le problème : vous ne voyez pas ses cartes.'},
k10:{lead:'« Il a sûrement les as. » Les bons joueurs ne pensent pas ainsi. Ils tiennent une liste, et la raccourcissent.',need:[['p31','Les listes de mains'],['m22','6, 4 et 12']],
 tb:[['D’où relance-t-il ?','Premier à parler : liste courte. Bouton : longue.'],['Que ferait-il avec chaque main ?','Je raye ce qui ne colle pas.'],['Ce qui reste','Fort, moyen, rien : trois paquets.']],
 coeur:[['Paire','6'],['Assortie','4'],['Dépareillée','12'],['Toutes les mains','1 326']],comp:['Chaque action raccourcit la liste.'],sans:['Le pourcentage exact de chaque liste.'],nx:'Vos propres cartes disent quelque chose des siennes.'},
k11:{lead:'Si vous tenez un as, il en a moins. Cette évidence permet de payer et de bluffer mieux que tout le monde.',need:[['k10','Les listes de mains']],
 tb:[['Quelles mains me battent ?','Mes cartes en empêchent-elles ?'],['Oui','Payer devient plus tentant.'],['Je veux bluffer','Je préfère tenir une carte des mains qui paieraient.']],
 coeur:[['Paire, une carte visible','3'],['Paire, deux visibles','1'],['AK, un as visible','12'],['Brelan avec le tableau','3']],comp:['Une carte visible ne peut pas être dans sa main.'],nx:'Des listes et des tailles : on peut calculer ses vraies chances.'},
k12:{lead:'Contre certaines de ses mains vous êtes favori, contre d’autres non. Vos vraies chances sont la moyenne, avec le bon poids.',need:[['k11','Compter les combinaisons'],['k09','Les repères d’équité'],['m43','La moyenne pondérée']],s1:'La moyenne, avec les bons poids',
 tb:[['Trois paquets sur 10','Me battent, serré, je bats.'],['Leur valeur au flop','20, 50, 80.'],['Départ à 50','± 3 points par dixième.']],
 coeur:[['Paquets au flop','20 / 50 / 80'],['À la river','0 / 100 : seuls ses bluffs comptent']],comp:['Un paquet compte selon sa taille.','Se tromper de liste coûte plus que se tromper de calcul.'],sans:['Les tableaux à deux décimales.'],nx:'On assemble le tout.'},
k13:{lead:'Liste, taille, chances, prix, solidité. Cinq questions, une décision, même à la river avec une main moyenne.',need:[['k12','Chances contre une liste'],['k02','Le prix']],s1:'La méthode',
 tb:[['Avec quoi mise-t-il pour de vrai ?','10 combinaisons, disons.'],['Combien de bluffs me faut-il ?','Demi-pot : 3. Pot : 5.'],['Les a-t-il ?','Je cherche les tirages ratés.'],['Et s’il bluffe deux fois moins ?','Si ma décision tient, elle est solide.']],
 coeur:[['Bluffs pour 10 bonnes mains, demi-pot','3 ou 4'],['Mise du pot','5'],['2 fois le pot','7']],comp:['Une bonne décision survit à une petite erreur de lecture.'],nx:'Et de son côté, combien devrait-il bluffer ?'},
k14:{lead:'Combien de mains défendre, combien de bluffs mélanger ? Voici les fréquences qui vous mettent à l’abri, et quand les abandonner.',need:[['k13','Les bluffs nécessaires'],['m42','L’équilibre']],s1:'Deux questions en miroir',
 tb:[['Il me surprend toujours avec des bluffs','Je défends la moitié de mes mains contre une mise du pot.'],['Je mise gros à la river','Un bluff pour deux bonnes mains.'],['Il ne bluffe jamais','J’oublie ces fréquences, je me couche.']],
 coeur:[['Demi-pot','Bluffs 25 %, défense 67 %'],['Pot','Bluffs 33 %, défense 50 %'],['2 pots','Bluffs 40 %, défense 33 %']],comp:['Contre un joueur qui a un défaut, on vise le défaut.'],nx:'Six mains complètes pour tout mettre en pratique.'},
k15:{lead:'Six mains, du début à la fin. Cachez la réponse, décidez, puis comparez. C’est ici que tout se met en place.',need:[['k05','Prix et chances'],['k13','Décider contre une liste']],s1:'Mode d’emploi',
 tb:[['À chaque carte','Je refais les deux nombres.'],['Je note mes erreurs','Mauvais calcul, ou mauvaise lecture ?']],
 comp:['Prix, chances et liste changent à chaque carte.'],nx:'Tout cela en dix secondes ? Le niveau suivant montre ce que l’on garde vraiment.'},

k16:{lead:'Personne ne calcule une espérance complète à la table. Voici ce que l’on fait vraiment, et ce que l’on garde pour chez soi.',need:[['k05','La méthode en 4 étapes']],s1:'Avant de commencer',coeur:[['À la table','Prix, chances, comparaison'],['Plus de 5 points d’écart','C’est décidé']],comp:['Là où la précision manque, elle compte peu.'],nx:'L’espérance, en une seule multiplication.'},
k17:{lead:'Quatre nombres et trois opérations deviennent une seule multiplication. Et le résultat est exact.',need:[['k06','L’espérance'],['k02','Le pot final']],s1:'La formule longue',
 tb:[['Marge','Chances − prix : 40 − 25 = 15.'],['10 % du pot final','20.'],['J’ajuste','15 % : 20 + 10 = 30.']],
 coeur:[['Espérance de payer','Marge × pot final']],comp:['Payer, c’est acheter une part du pot.'],nx:'Les nombres à connaître tiennent sur une petite carte.'},
k18:{lead:'Vingt nombres remplacent presque tous les calculs. Une petite table à la fois, en une semaine.',need:[['k02','Les prix'],['k04','Les chances'],['k07','Les gains futurs']],s1:'Pourquoi apprendre par cœur',
 coeur:[['½ pot','25 %'],['Pot','33 %'],['Couleur, 1 carte','20 %'],['Deux bouts, 1 carte','17 %'],['Ventrale, 1 carte','9 %'],['Couleur : ramasser','4 fois'],['Deux bouts','5 fois'],['Ventrale','11 fois']],comp:['Chaque nombre a été expliqué dans un cours : revenez-y si l’un vous semble tombé du ciel.'],nx:'Il manque un nombre : vos chances quand vous avez déjà une main.'},
k19:{lead:'Vous avez une paire. Il mise. Vos chances ? Trois paquets et une addition, en dix secondes.',need:[['k12','Chances contre une liste']],s1:'Trois paquets',
 tb:[['Départ : 50 %',''],['Sur 10 mains, combien me dominent ?','6 : − 18.'],['Combien je domine ?','2 : + 6.'],['Résultat','38 %, contre le prix.']],
 coeur:[['Flop','20 / 50 / 80, 3 points par dixième'],['Turn','10 / 50 / 90, 4 points'],['River','0 / 100, 5 points']],comp:['Plus il reste de cartes, plus une main dominée peut se sauver.'],nx:'Avant le flop, le raisonnement est encore différent.'},
k22:{lead:'« 20,6 % × 86 % = 17,8 % ». D’où sortent ces nombres du coach, et comment les retrouver sans lui ?',need:[['k09','L’équité'],['p18','BB et tapis']],s1:'La question',
 tb:[['La marche de ma main','70, 60, 50, 40, 35 ou 30.'],['Le relanceur','Très serré : − 10 ou − 5. Très large : + 5.'],['Deux adversaires','Les deux tiers.'],['Dépareillée et mal placé','Un quart en moins.']],
 coeur:[['Paire de dix ou mieux','70'],['AK, AQ','60'],['66 à 99, AJ, AT','50'],['Petite paire, as faible','40'],['Autres assorties','35'],['Le reste','30']],comp:['On abandonne parfois une main qui aurait gagné : on n’encaisse pas toute sa part.'],nx:'À vous de miser, maintenant.'},
k20:{lead:'Quand c’est à vous de miser, une seule question compte : se couchera-t-il assez souvent ?',need:[['k08','Bluff et semi-bluff']],s1:'La question à se poser',
 tb:[['A-t-il de quoi payer ?','Une belle paire ne se couche presque jamais.'],['Ai-je un tirage ?','Alors un abandon sur dix suffit presque.'],['Deux adversaires ?','Je n’ose que mes bonnes mains.']],
 coeur:[['Rien, demi-pot','33 %'],['Rien, pot','50 %'],['Couleur, demi-pot','9 %']],comp:['On bluffe d’abord avec ses tirages.'],nx:'Une main entière, en temps réel.'},
k21:{lead:'Une main de bout en bout, au rythme de la table. Puis un programme pour ne plus avoir besoin d’aide.',need:[['k16','Ce que l’on calcule vraiment'],['k18','L’aide-mémoire']],s1:'La main',
 tb:[['Avant le flop','La mémoire.'],['Après','Prix, chances, comparaison.'],['La main est finie','Une erreur ? Je la note, je passe.']],coeur:[['Avancer à l’étape suivante','8 bonnes réponses sur 10']],comp:['Un seul groupe de calculs à la fois.'],nx:'Installez-vous à la table de poker, le coach en mode quiz.'}
};

/* ---------- assemblage ---------- */
function vCut(html,first,last){const T=document.createElement('template');T.innerHTML=html;T.content.querySelectorAll('.pobj,.keybox').forEach(e=>e.remove());
  const S=[];let cur=null;const open=t=>S.push(cur=[t,document.createElement('div')]);
  for(const e of[...T.content.childNodes]){if(e.nodeType===3&&!e.textContent.trim())continue;if(e.nodeName==='H3'){open(e.innerHTML.replace(/^\s*\d+\.\s*/,''));continue}if(!cur)open(first);cur[1].append(e)}
  return S.map(([t,d])=>[t,d.innerHTML]).filter(x=>x[1].trim())}
const vObj=b=>{const T=document.createElement('template');T.innerHTML=b;return[...T.content.querySelectorAll('.pobj li')].map(l=>l.innerHTML)};
[[PCOURS,VP,1],[KCOURS,VK,0]].forEach(([C,V,pr])=>C.forEach(l=>l.L.forEach(x=>{const v=V[x.id];if(!v)return;const{idee,tb,s1,theo,...r}=v;Object.assign(x,r);
  if(tb)x.tb={t:theo&&/^Usage/.test(tb[0][0])?'Et à la table ?':undefined,l:tb};if(theo)x.theo=1;
  const body=x.body;Object.defineProperty(x,'obj',{get:()=>{const o=vObj(body());return o.length?o:null}});if(pr)x.min+=2*pWcount(x.id)+2;
  x.s=()=>[...(idee?[[x.id==='p56'?'Ce qui doit rester':'L’idée, sans formule',idee()]]:[]),...vCut(pr?pEnrich(x.id,body()):body(),s1||(pr?'Le cours, pas à pas':'Pour commencer'))]})));
