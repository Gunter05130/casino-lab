/* ================= COURS DE PROBABILITÉS (1/2) : Seconde, Première, Terminale ================= */
const PCOURS=[
/* ======================= NIVEAU 1 : SECONDE ======================= */
{n:'1 · Bases (Seconde)',d:'Le vocabulaire et les premiers calculs : univers, événements, probabilité, fréquences.',L:[
 {id:'p01',t:'Expérience aléatoire, univers, événements',min:12,body:()=>`${pObj(['Savoir décrire une expérience aléatoire par son univers Ω.','Traduire une phrase en événement, et les mots « et », « ou », « non » en opérations sur les ensembles.'])}
  <p>Les probabilités servent à raisonner rigoureusement sur le hasard. Avant tout calcul, il faut <b>décrire précisément</b> l’expérience : c’est là que se commettent la plupart des erreurs, même chez les joueurs expérimentés.</p>
  ${pD('Expérience aléatoire et univers','Une <b>expérience aléatoire</b> est une expérience dont on connaît tous les résultats possibles, sans pouvoir prédire lequel se produira. Chaque résultat possible est une <b>issue</b>. L’ensemble de toutes les issues est l’<b>univers</b>, noté Ω (oméga).')}
  ${pE('Trois univers','<ul><li>Un tour de roulette européenne : Ω = {0, 1, 2, …, 36}, 37 issues.</li><li>Lancer un dé : Ω = {1, 2, 3, 4, 5, 6}.</li><li>Deux lancers de pièce, en notant l’ordre : Ω = {PP, PF, FP, FF}, 4 issues.</li></ul>')}
  ${pD('Événement','Un <b>événement</b> est une partie de Ω, c’est-à-dire un ensemble d’issues. On dit que l’événement A <b>est réalisé</b> si l’issue obtenue appartient à A. Un événement qui ne contient qu’une issue est un <b>événement élémentaire</b>. ∅ est l’événement <b>impossible</b>, Ω l’événement <b>certain</b>.')}
  ${pE('À la roulette','« Rouge » est l’événement R = {1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36} (18 issues). « 1re douzaine » est D = {1, …, 12}. Le zéro n’appartient ni à « rouge », ni à « noir », ni à « pair » : c’est tout l’avantage du casino.')}
  <h3>Opérations sur les événements</h3>
  ${pTab(['Notation','Se lit','Réalisé quand…','Roulette'],[['Ā','contraire de A (« non A »)','A n’est pas réalisé','contraire de rouge = noir ou zéro'],['A ∩ B','A inter B (« A et B »)','A et B sont réalisés tous les deux','rouge et pair : {12, 14, 16, 18, 30, 32, 34, 36}'],['A ∪ B','A union B (« A ou B »)','au moins l’un des deux est réalisé','rouge ou 1re douzaine'],['A ∩ B = ∅','A et B incompatibles','ils ne peuvent pas arriver ensemble','rouge et noir']])}
  ${pA('En mathématiques, « ou » est <b>inclusif</b> : « A ou B » est réalisé aussi quand les deux le sont. Et le contraire de « rouge » n’est pas « noir » : c’est « noir ou zéro ».')}
  ${pM('Bien poser un problème','<ol><li>Écrire l’univers Ω (ou au moins compter ses issues).</li><li>Écrire chaque événement en extension ou par une phrase précise.</li><li>Traduire « et » en ∩, « ou » en ∪, « ne … pas » en contraire, « au moins un » en contraire de « aucun ».</li></ol>')}
  ${pT('Lois de De Morgan','Le contraire de « A ou B » est « non A et non B » : <span class="pfi">(A ∪ B)‾ = Ā ∩ B̄</span>. Le contraire de « A et B » est « non A ou non B » : <span class="pfi">(A ∩ B)‾ = Ā ∪ B̄</span>.')}
  ${pP('Une issue n’est pas dans A ∪ B exactement quand elle n’est ni dans A ni dans B, donc quand elle est dans Ā et dans B̄. La seconde loi s’obtient en appliquant la première à Ā et B̄ puis en prenant le contraire.')}
  ${pX([[1,'On lance un dé. A = « le résultat est pair », B = « le résultat est au moins 4 ». Écrire A, B, A ∩ B, A ∪ B et Ā.','A = {2, 4, 6} ; B = {4, 5, 6} ; A ∩ B = {4, 6} ; A ∪ B = {2, 4, 5, 6} ; Ā = {1, 3, 5}.'],
   [1,'À la roulette, les événements « pair » et « 1re douzaine » sont-ils incompatibles ?','Non : 2, 4, 6, 8, 10 et 12 sont à la fois pairs et dans la 1re douzaine. Incompatible veut dire intersection vide.'],
   [2,'On joue trois tours de roulette. Traduire « au moins un rouge » à l’aide de l’événement R<sub>i</sub> = « rouge au tour i », puis son contraire.','« Au moins un rouge » = R<sub>1</sub> ∪ R<sub>2</sub> ∪ R<sub>3</sub>. Par De Morgan, son contraire est R̄<sub>1</sub> ∩ R̄<sub>2</sub> ∩ R̄<sub>3</sub> : « aucun rouge sur les trois tours ».']])}`,
  keys:['Ω = ensemble des issues ; un événement est une partie de Ω.','« et » = ∩, « ou » (inclusif) = ∪, « non » = contraire.','Contraire de « au moins un » = « aucun ».'],quiz:['pr_univ','pr_univ','pr_incomp',MQc('À la roulette, quel est le contraire de « rouge » ?',[['a','noir'],['b','noir ou zéro'],['c','pair']],'b','Le zéro n’est ni rouge ni noir : Ā = noir ∪ {0}.'),MQc('Le contraire de « au moins un six en 3 lancers » est :',[['a','aucun six'],['b','exactement un six'],['c','au plus un six']],'a','Le contraire de « au moins un » est « aucun ».')]},

 {id:'p02',t:'Probabilité sur un univers fini',min:12,body:()=>`${pObj(['Connaître la définition d’une loi de probabilité.','Savoir reconnaître (et ne pas inventer) une situation d’équiprobabilité.'])}
  ${pD('Loi de probabilité','Sur un univers fini Ω = {ω<sub>1</sub>, …, ω<sub>n</sub>}, une <b>loi de probabilité</b> associe à chaque issue un nombre p<sub>i</sub> tel que <b>0 ≤ p<sub>i</sub> ≤ 1</b> et <b>p<sub>1</sub> + p<sub>2</sub> + … + p<sub>n</sub> = 1</b>. La probabilité d’un événement A est la <b>somme des probabilités des issues qui le composent</b>.')}
  ${pD('Équiprobabilité','Quand toutes les issues ont la même probabilité (dé équilibré, roulette non truquée, cartes bien mélangées), chacune vaut 1/n et :')}
  ${pF(`P(A) = ${fr('nombre d’issues favorables','nombre total d’issues')} = ${fr('Card(A)','Card(Ω)')}`)}
  ${pE('Roulette',`P(rouge) = ${fr(18,37)} ≈ 48,6 % ; P(1re douzaine) = ${fr(12,37)} ≈ 32,4 % ; P(17) = ${fr(1,37)} ≈ 2,7 %.`)}
  ${pA('L’équiprobabilité se <b>justifie</b>, elle ne se décrète pas. Avec deux dés, les 11 sommes possibles (2 à 12) <b>ne sont pas</b> équiprobables : il faut raisonner sur les 36 couples (dé 1, dé 2), qui eux le sont.')}
  ${pTab(['Somme','Couples (dé 1, dé 2)','Probabilité'],[[2,'1-1','1/36'],[3,'1-2, 2-1','2/36'],[4,'1-3, 2-2, 3-1','3/36'],[5,'1-4, 2-3, 3-2, 4-1','4/36'],[6,'1-5, 2-4, 3-3, 4-2, 5-1','5/36'],[7,'1-6, 2-5, 3-4, 4-3, 5-2, 6-1','<b>6/36</b>'],[8,'2-6, 3-5, 4-4, 5-3, 6-2','5/36'],[9,'3-6, 4-5, 5-4, 6-3','4/36'],[10,'4-6, 5-5, 6-4','3/36'],[11,'5-6, 6-5','2/36'],[12,'6-6','1/36']])}
  ${pE('L’erreur de d’Alembert','En 1754, le mathématicien d’Alembert affirmait qu’en lançant deux fois une pièce, il y a trois cas (« 0, 1 ou 2 piles ») donc 1/3 chacun. Faux : il y a 4 issues équiprobables PP, PF, FP, FF, donc P(exactement un pile) = 2/4 = 1/2.')}
  ${pM('Modéliser','Rendre les objets <b>discernables</b> (dé rouge et dé bleu, carte 1 et carte 2), lister les issues équiprobables, puis compter. Si un dessin ou un tableau est possible, faites-le.')}
  ${pX([[1,'Une urne contient 3 jetons rouges, 5 noirs et 2 verts. On tire un jeton. Probabilité qu’il soit noir ? qu’il ne soit pas vert ?',`10 jetons équiprobables. P(noir) = 5/10 = 0,5. P(non vert) = 8/10 = 0,8.`],
   [2,'Avec deux dés, quelle somme a la plus grande probabilité ? Que vaut-elle ?','La somme 7 : 6 couples sur 36 (1-6, 2-5, 3-4, 4-3, 5-2, 6-1), soit 1/6 ≈ 16,7 %.'],
   [2,'Une loi sur Ω = {a, b, c} vérifie p(a) = 2p(b) et p(c) = 3p(b). Trouver la loi.','p(b) + 2p(b) + 3p(b) = 1, donc p(b) = 1/6, p(a) = 1/3, p(c) = 1/2.'],
   [3,'Au casino, on parie que la somme de trois dés vaut 10. Combien de triplets ordonnés y mènent ? Quelle probabilité ?','On compte les triplets (a, b, c) de {1…6} de somme 10 : il y en a 27 (vérifiable par tableau ou programme). P = 27/216 = 1/8 = 12,5 %. La somme 9, qui a « autant de décompositions » en nombres non ordonnés, n’a que 25 triplets : c’est le problème posé à Galilée par des joueurs italiens.']])}`,
  keys:['Une loi de probabilité : nombres entre 0 et 1, de somme 1.','Équiprobabilité : P(A) = favorables / possibles.','Rendre les objets discernables avant de compter.'],quiz:['pr_dice','pr_dice','pr_univ',MQc('En lançant 2 pièces, P(exactement un pile) vaut :',[['a','1/3'],['b','1/2'],['c','1/4']],'b','4 issues équiprobables PP, PF, FP, FF : 2 favorables sur 4.'),'pr_dice']},

 {id:'p03',t:'Calculer avec les événements',min:12,body:()=>`${pObj(['Utiliser les formules du contraire et de la réunion.','Choisir le bon chemin de calcul (direct ou par le contraire).'])}
  ${pT('Propriétés fondamentales','Pour tous événements A et B :<ul><li>0 ≤ P(A) ≤ 1, P(∅) = 0, P(Ω) = 1 ;</li><li><b>P(Ā) = 1 − P(A)</b> ;</li><li><b>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</b> ;</li><li>si A et B sont incompatibles : P(A ∪ B) = P(A) + P(B) ;</li><li>si A ⊂ B alors P(A) ≤ P(B).</li></ul>')}
  ${pP('A et Ā sont incompatibles et leur réunion est Ω, donc P(A) + P(Ā) = P(Ω) = 1. Pour la réunion : A ∪ B est la réunion disjointe de A et de B ∖ A, et B est la réunion disjointe de B ∖ A et de A ∩ B. Donc P(A ∪ B) = P(A) + P(B ∖ A) = P(A) + P(B) − P(A ∩ B). On retire l’intersection parce qu’elle a été comptée deux fois.')}
  ${pE('Rouge ou 1re douzaine','Rouges de la 1re douzaine : 1, 3, 5, 7, 9, 12, soit 6 numéros. P(R ∪ D) = 18/37 + 12/37 − 6/37 = 24/37 ≈ 64,9 %. En additionnant sans retirer, on trouverait 30/37 : faux.')}
  ${pM('Passer par le contraire','Dès qu’apparaît « au moins un », calculez la probabilité de « aucun », puis faites 1 − … . C’est presque toujours plus court.')}
  ${pE('Au moins un 6 en 4 lancers','P(aucun 6) = (5/6)<sup>4</sup> ≈ 0,482, donc P(au moins un 6) ≈ 51,8 %. Ce calcul utilise aussi l’indépendance des lancers, que l’on verra en Première.')}
  ${pX([[1,'P(A) = 0,4, P(B) = 0,5, P(A ∩ B) = 0,1. Calculer P(A ∪ B), P(Ā) et P(Ā ∩ B̄).','P(A ∪ B) = 0,4 + 0,5 − 0,1 = 0,8. P(Ā) = 0,6. Par De Morgan, Ā ∩ B̄ est le contraire de A ∪ B : 1 − 0,8 = 0,2.'],
   [2,'À la roulette, calculer P(pair ou noir).','Noirs pairs : 2, 4, 6, 8, 10, 20, 22, 24, 26, 28 : 10 numéros. P = 18/37 + 18/37 − 10/37 = 26/37 ≈ 70,3 %.'],
   [2,'Peut-on avoir P(A) = 0,7, P(B) = 0,6 et A, B incompatibles ?','Non : on aurait P(A ∪ B) = 1,3 > 1. Deux événements de probabilités dont la somme dépasse 1 ont forcément une intersection non vide : P(A ∩ B) ≥ 0,3.'],
   [3,'Montrer que P(A ∩ B) ≥ P(A) + P(B) − 1 (inégalité de Bonferroni).','P(A ∪ B) ≤ 1, donc P(A) + P(B) − P(A ∩ B) ≤ 1, d’où le résultat. Application : si 70 % des clients d’un casino jouent à la roulette et 60 % au blackjack, au moins 30 % jouent aux deux.']])}`,
  keys:['P(Ā) = 1 − P(A).','P(A ∪ B) = P(A) + P(B) − P(A ∩ B).','« Au moins un » : passer par le contraire.'],quiz:['pr_union','pr_inter','pr_atleast','pr_union','pr_atleast']},

 {id:'p04',t:'Fréquences, simulation et loi des grands nombres',min:10,body:()=>`${pObj(['Distinguer probabilité (théorique) et fréquence (observée).','Comprendre la fluctuation d’échantillonnage et l’ordre de grandeur 1/√n.'])}
  ${pD('Fréquence','Si un événement s’est produit k fois sur n répétitions, sa <b>fréquence</b> est f = k/n. Elle varie d’une série à l’autre : c’est la <b>fluctuation d’échantillonnage</b>.')}
  ${pT('Loi des grands nombres (version intuitive)','Quand on répète un grand nombre de fois la même expérience, de façon indépendante, la fréquence d’un événement <b>se rapproche</b> de sa probabilité.')}
  ${pT('Ordre de grandeur de la fluctuation','Pour un échantillon de taille n (n ≥ 25) et une probabilité p entre 0,2 et 0,8, la fréquence tombe dans l’intervalle <b>[p − 1/√n ; p + 1/√n]</b> dans environ 95 % des cas.')}
  ${pE('Le rouge sur une soirée','Sur n = 100 tours, f(rouge) est entre 48,6 % ± 10 points, soit entre 39 % et 59 %, environ 95 fois sur 100. Sur 10 000 tours : 48,6 % ± 1 point. Voir 60 % de rouges sur 100 tours n’a donc rien d’anormal ; sur 10 000 tours, ce serait un signe de roue biaisée.')}
  ${pA('La loi des grands nombres dit que la <b>proportion</b> converge, pas que les écarts se « compensent ». Après 10 noirs de suite, la roue ne « doit » rien : l’excès de noirs est simplement dilué par les milliers de tours suivants. Croire le contraire, c’est l’<b>erreur du joueur</b>.')}
  <p>Le cours « Loi des grands nombres et courbe en cloche » de l’onglet <b>Maths du joueur</b> montre cette convergence sur un graphique animé.</p>
  ${pX([[1,'Sur 200 lancers d’une pièce, on obtient 112 piles. Calculer la fréquence et l’intervalle de fluctuation à 95 %. Conclure.','f = 0,56. Intervalle : 0,5 ± 1/√200 ≈ 0,5 ± 0,071, soit [0,429 ; 0,571]. f est dedans : rien d’anormal.'],
   [2,'Combien de tours faut-il pour que l’intervalle de fluctuation de la fréquence du rouge ait une demi-largeur de 2 points ?','1/√n = 0,02, donc √n = 50 et n = 2 500 tours.'],
   [3,'Un casino teste sa roue : sur 3 700 tours, le 17 sort 130 fois. Est-ce suspect ?','p = 1/37 ≈ 0,027 est hors de [0,2 ; 0,8], la formule simple ne s’applique pas. On utilise l’écart-type du chapitre sur la loi binomiale : E = 100, σ = √(3 700 × 1/37 × 36/37) ≈ 9,9. 130 est à 3 écarts-types de la moyenne : très suspect (moins de 0,3 % de chances au hasard).']])}`,
  keys:['Fréquence = observée ; probabilité = théorique.','Fluctuation à 95 % : environ ± 1/√n.','La proportion converge ; les écarts ne se compensent pas.'],quiz:[MQn('Sur 400 tours, demi-largeur de l’intervalle de fluctuation à 95 % (en points de %) ?',5,0.1,'1/√400 = 1/20 = 0,05, soit 5 points.','5 points'),'pr_mem',MQc('Après 1 000 tours, il y a eu 30 rouges de plus que prévu. Après 1 000 000 de tours, en moyenne, cet excédent :',[['a','reste en moyenne de 30, et sa part relative devient négligeable'],['b','est compensé par des noirs'],['c','double']],'a','Les tours futurs sont indépendants : en moyenne ils n’ajoutent ni ne retirent rien. Seule la proportion converge.'),MQn('Combien de tours pour une fluctuation de ± 1 point (à 95 %) ?',10000,0,'1/√n = 0,01 ⇒ n = 10 000.'),'pr_mem']},

 {id:'p05',t:'Tableaux à double entrée et arbres',min:10,body:()=>`${pObj(['Organiser les données dans un tableau croisé ou un arbre.','Dénombrer les issues d’une expérience en deux étapes.'])}
  <p>Quand une expérience a <b>deux critères</b> ou <b>deux étapes</b>, deux outils évitent presque toutes les erreurs.</p>
  ${pM('Tableau à double entrée','Les lignes portent un critère, les colonnes l’autre ; chaque case compte les individus qui vérifient les deux. Les totaux en marge donnent chaque critère seul.')}
  ${pTab(['','Gagne','Perd','Total'],[['Martingale','18','32','50'],['Mise fixe','12','38','50'],['Total','30','70','100']])}
  <p>On choisit une séance au hasard parmi ces 100 : P(martingale et gagne) = 18/100 ; P(gagne) = 30/100. Et si l’on sait que la séance a été jouée en martingale, la probabilité qu’elle soit gagnante devient 18/50 : c’est une <b>probabilité conditionnelle</b>, objet du niveau suivant.</p>
  ${pM('Arbre de dénombrement','Chaque niveau représente une étape ; chaque chemin, une issue. Le nombre d’issues est le produit des nombres de branches : c’est le <b>principe multiplicatif</b>.')}
  ${pE('Deux tours de roulette, couleur seulement','Chaque tour donne R, N ou 0 : l’arbre a 3 × 3 = 9 chemins. Mais ces chemins ne sont pas équiprobables (R vaut 18/37, 0 vaut 1/37) : pour les probabilités, on pondère les branches (arbres pondérés, niveau suivant).')}
  ${pX([[1,'Dans un club de 60 joueurs, 25 jouent au poker, 40 à la roulette et 10 aux deux. Combien ne jouent à aucun des deux ? Probabilité qu’un membre tiré au hasard joue à exactement un jeu ?','Poker ou roulette : 25 + 40 − 10 = 55. Aucun : 5. Exactement un : 55 − 10 = 45, probabilité 45/60 = 0,75.'],
   [2,'On lance un dé puis une pièce. Combien d’issues ? Probabilité d’obtenir un nombre pair et pile ?','6 × 2 = 12 issues équiprobables. Favorables : (2, P), (4, P), (6, P), soit 3/12 = 1/4.'],
   [2,'Un menu propose 3 entrées, 4 plats, 2 desserts. Combien de menus complets ? Si l’on peut sauter l’entrée et/ou le dessert ?','3 × 4 × 2 = 24. Avec l’option « rien » pour l’entrée et le dessert : 4 × 4 × 3 = 48.']])}`,
  keys:['Tableau croisé : deux critères, totaux en marge.','Arbre : une issue = un chemin ; nombre d’issues = produit des branches.'],quiz:['pr_table','pr_table','pr_table','pr_crible',MQn('On lance 3 pièces puis un dé. Nombre d’issues ?',48,0,'2 × 2 × 2 × 6 = 48.')]},

 {id:'p06',t:'Pièges classiques et grands problèmes historiques',min:12,body:()=>`${pObj(['Reconnaître les erreurs de raisonnement les plus fréquentes.','Refaire les calculs qui ont fondé la théorie des probabilités, nés… au jeu.'])}
  <p>La théorie des probabilités est née au XVII<sup>e</sup> siècle de questions de joueurs. Refaire ces calculs est le meilleur entraînement.</p>
  ${pE('Le chevalier de Méré (1654)','Le chevalier gagnait en pariant « au moins un 6 en 4 lancers d’un dé », et perdait en pariant « au moins un double 6 en 24 lancers de deux dés ». Il croyait les deux paris équivalents (4/6 = 24/36). Pascal et Fermat ont calculé :<ul><li>1 − (5/6)<sup>4</sup> ≈ <b>51,8 %</b> : favorable ;</li><li>1 − (35/36)<sup>24</sup> ≈ <b>49,1 %</b> : défavorable.</li></ul>La règle de trois « 4/6 = 24/36 » est fausse : les probabilités de « au moins un » ne sont pas proportionnelles au nombre d’essais.')}
  ${pE('Le problème des partis (1654)','Deux joueurs misent 32 pistoles chacun ; le premier à 3 manches gagne. La partie s’arrête à 2 manches contre 1. Comment partager les 64 pistoles ? Pascal : si la manche suivante était jouée, A gagnerait (et prendrait tout) avec probabilité 1/2, sinon on serait à 2–2 et il aurait la moitié. A doit recevoir 64 × (1/2 + 1/2 × 1/2) = <b>48 pistoles</b>. C’est la première utilisation de l’<b>espérance</b>.')}
  ${pE('Le paradoxe des anniversaires','Dans un groupe de 23 personnes, la probabilité que deux aient le même anniversaire dépasse 50 %. Cela paraît énorme parce qu’on pense « quelqu’un né le même jour que <i>moi</i> », alors qu’il y a C(23, 2) = 253 <i>paires</i> de personnes.')}
  <div class="panel"><div class="row between"><b>Simulateur : anniversaires</b><span class="note">n = <b id="pBdNv">23</b></span></div><input type="range" id="pBdN" min="2" max="80" value="23" style="width:100%"><div id="pBdR"></div></div>
  ${pTab(['Piège','Exemple','Correction'],[['Issues non équiprobables','« 2 dés : 11 sommes, donc 1/11 chacune »','Raisonner sur les 36 couples'],['Règle de trois sur « au moins un »','« 1 chance sur 37 par tour, donc 37 tours = certitude »','1 − (36/37)<sup>37</sup> ≈ 63,7 %'],['Erreur du joueur','« Le rouge est en retard »','Tours indépendants : toujours 18/37'],['Oublier le zéro','« Rouge : 1 chance sur 2 »','18/37 = 48,6 %'],['Confondre P(A | B) et P(B | A)','« 99 % des tricheurs sont détectés, donc un détecté triche à 99 % »','Formule de Bayes (Première)']])}
  ${pX([[1,'Probabilité qu’un numéro donné sorte au moins une fois en 37 tours ? en 100 tours ?','1 − (36/37)<sup>37</sup> ≈ 63,7 % ; 1 − (36/37)<sup>100</sup> ≈ 93,5 %.'],
   [2,'Combien de lancers d’un dé faut-il pour que « au moins un 6 » dépasse 90 % ?','On veut (5/6)<sup>n</sup> < 0,1, soit n > ln(0,1)/ln(5/6) ≈ 12,6. Il faut 13 lancers.'],
   [3,'Problème des partis : la partie se joue en 4 manches gagnantes et s’arrête à 3–1. Partage équitable de 64 pistoles ?','B doit gagner 3 manches de suite pour l’emporter : probabilité 1/8. A doit recevoir 64 × 7/8 = 56 pistoles, B 8 pistoles.']])}`,
  after:()=>pBdayInit(),keys:['Méré : 51,8 % contre 49,1 %, la règle de trois est fausse.','Partage équitable = espérance de gain.','23 personnes suffisent pour un anniversaire commun à plus de 50 %.'],quiz:['pr_bday','pr_atleast',MQn('Partie en 3 manches gagnantes arrêtée à 2–1 : part du meneur sur 64 pistoles ?',48,0,'64 × (1/2 + 1/4) = 48.'),'pr_dice','pr_atleast']},
]},

/* ======================= NIVEAU 2 : PREMIÈRE ======================= */
{n:'2 · Conditionnement (Première)',d:'Probabilités conditionnelles, arbres pondérés, Bayes, indépendance, variables aléatoires et espérance.',L:[
 {id:'p11',t:'Probabilités conditionnelles',min:12,body:()=>`${pObj(['Connaître la définition de P<sub>A</sub>(B) et la lire dans un tableau.','Utiliser la formule des probabilités composées.'])}
  <p>Une information change les probabilités. Si un croupier vous dit « le numéro sorti est rouge », la probabilité que ce soit le 32 passe de 1/37 à 1/18.</p>
  ${pD('Probabilité conditionnelle','Soit A un événement de probabilité non nulle. La probabilité de B <b>sachant</b> A est')}
  ${pF(`P<sub>A</sub>(B) = ${fr('P(A ∩ B)','P(A)')}`)}
  <p>On la note aussi P(B | A). C’est la proportion de B <b>à l’intérieur</b> de A : on restreint l’univers à A.</p>
  ${pE('Roulette',`P<sub>rouge</sub>(pair) = P(rouge et pair) / P(rouge) = ${fr('8/37','18/37')} = ${fr(8,18)} ≈ 44,4 %. Les rouges pairs sont 12, 14, 16, 18, 30, 32, 34, 36.`)}
  ${pT('Formule des probabilités composées','P(A ∩ B) = P(A) × P<sub>A</sub>(B).')}
  ${pE('Deux as d’affilée',`On tire deux cartes sans remise. P(as puis as) = ${fr(4,52)} × ${fr(3,51)} = ${fr(12,2652)} = ${fr(1,221)} ≈ 0,45 %. C’est exactement la probabilité de recevoir une paire d’as au Texas Hold’em.`)}
  ${pA('P<sub>A</sub>(B) et P<sub>B</sub>(A) sont en général <b>très différents</b>. P(roi | carte habillée) = 4/12 = 1/3, mais P(carte habillée | roi) = 1.')}
  ${pT('P<sub>A</sub> est une probabilité','Pour A fixé, B ↦ P<sub>A</sub>(B) vérifie toutes les règles : P<sub>A</sub>(B̄) = 1 − P<sub>A</sub>(B), P<sub>A</sub>(B ∪ C) = P<sub>A</sub>(B) + P<sub>A</sub>(C) − P<sub>A</sub>(B ∩ C), etc.')}
  ${pX([[1,'Dans un jeu de 52 cartes, on tire une carte. Calculer P(cœur | rouge) et P(rouge | cœur).','P(cœur | rouge) = (13/52)/(26/52) = 1/2. P(rouge | cœur) = 1.'],
   [2,'Au poker, vous avez deux cœurs. Le flop montre deux cœurs. Probabilité que le turn soit un cœur ?','Cartes inconnues : 52 − 5 = 47. Cœurs restants : 13 − 4 = 9. P = 9/47 ≈ 19,1 %. C’est une probabilité conditionnelle : elle tient compte de ce que vous voyez.'],
   [3,'On tire 3 cartes sans remise. Probabilité que les trois soient des piques ?','Composées en chaîne : (13/52)(12/51)(11/50) = 1 716/132 600 ≈ 1,29 %. C’est la probabilité qu’un flop soit monocolore pique ; toutes couleurs confondues : 4 × 1,29 % ≈ 5,2 %.']])}`,
  keys:['P<sub>A</sub>(B) = P(A ∩ B)/P(A) : on se restreint à A.','P(A ∩ B) = P(A) P<sub>A</sub>(B).','P<sub>A</sub>(B) ≠ P<sub>B</sub>(A) en général.'],quiz:['pr_cond','pr_table','pr_cond','pr_table',MQn('On tire 2 cartes sans remise. Probabilité qu’elles soient toutes deux des rois (en %, à 0,01 près) ?',100/221,0.01,'(4/52)(3/51) = 1/221 ≈ 0,45 %.','0,45 %')]},

 {id:'p12',t:'Arbres pondérés et probabilités totales',min:12,body:()=>`${pObj(['Construire et lire un arbre pondéré.','Appliquer la formule des probabilités totales.'])}
  ${pM('Règles des arbres pondérés','<ol><li>Sur chaque branche, on écrit une <b>probabilité conditionnelle</b> (sachant le chemin déjà parcouru).</li><li>La somme des branches issues d’un même nœud vaut 1.</li><li>La probabilité d’un chemin est le <b>produit</b> des probabilités le long du chemin.</li><li>La probabilité d’un événement est la <b>somme</b> des chemins qui y mènent.</li></ol>')}
  <div class="ptree"><div>A <small>(0,3)</small><div>B <small>P<sub>A</sub>(B) = 0,8</small> → 0,3 × 0,8 = 0,24</div><div>B̄ <small>0,2</small> → 0,06</div></div><div>Ā <small>(0,7)</small><div>B <small>P<sub>Ā</sub>(B) = 0,1</small> → 0,7 × 0,1 = 0,07</div><div>B̄ <small>0,9</small> → 0,63</div></div></div>
  <p>Ici P(B) = 0,24 + 0,07 = 0,31.</p>
  ${pD('Partition (système complet)','Des événements A<sub>1</sub>, …, A<sub>n</sub> forment une <b>partition</b> de Ω s’ils sont deux à deux incompatibles, de probabilités non nulles, et si leur réunion est Ω. Exemple : {A, Ā}.')}
  ${pT('Formule des probabilités totales','Si A<sub>1</sub>, …, A<sub>n</sub> forment une partition de Ω, pour tout événement B :')}
  ${pF('P(B) = P(A<sub>1</sub>) P<sub>A<sub>1</sub></sub>(B) + … + P(A<sub>n</sub>) P<sub>A<sub>n</sub></sub>(B)')}
  ${pP('B est la réunion disjointe des B ∩ A<sub>i</sub>, donc P(B) = Σ P(B ∩ A<sub>i</sub>) = Σ P(A<sub>i</sub>) P<sub>A<sub>i</sub></sub>(B) par les probabilités composées.')}
  ${pE('Blackjack : la carte cachée','Le croupier montre un 6. Sa carte cachée vaut 10 (10, valet, dame, roi) avec probabilité 4/13 environ, sinon autre chose. On peut décomposer son risque de dépasser 21 selon cette carte : c’est la formule des probabilités totales, appliquée en cascade pour obtenir le tableau des « busts » de la Fiche mémo (≈ 42 % avec un 6).')}
  ${pX([[1,'Une urne A contient 3 rouges et 2 noirs, une urne B 1 rouge et 4 noirs. On choisit une urne à pile ou face puis une boule. Probabilité de tirer rouge ?','P(R) = 1/2 × 3/5 + 1/2 × 1/5 = 2/5.'],
   [2,'Un joueur joue en martingale 40 % de ses séances (gagnantes à 70 %) et en mise fixe sinon (gagnantes à 35 %). Probabilité qu’une séance soit gagnante ?','0,4 × 0,7 + 0,6 × 0,35 = 0,28 + 0,21 = 0,49.'],
   [3,'On tire successivement deux cartes sans remise. Probabilité que la deuxième soit un as ?','Partition selon la 1re carte : P = (4/52)(3/51) + (48/52)(4/51) = (12 + 192)/2 652 = 204/2 652 = 1/13. Même probabilité que pour la 1re carte : par symétrie, chaque position a la même loi.']])}`,
  keys:['Branches = probabilités conditionnelles ; nœud : somme 1.','Chemin = produit ; événement = somme des chemins.','Probabilités totales : P(B) = Σ P(A<sub>i</sub>) P<sub>A<sub>i</sub></sub>(B).'],quiz:['pr_total','pr_total','pr_total',MQn('On tire 2 cartes sans remise. Probabilité que la 2e soit un cœur (en %, à 0,1 près) ?',25,0.15,'Par symétrie (ou probabilités totales) : 13/52 = 25 %.','25 %'),'pr_cond']},

 {id:'p13',t:'Inverser le conditionnement : formule de Bayes',min:14,body:()=>`${pObj(['Calculer P<sub>B</sub>(A) à partir de P<sub>A</sub>(B).','Comprendre les faux positifs et le problème de Monty Hall.'])}
  ${pT('Formule de Bayes','Si P(A) et P(B) sont non nulles :')}
  ${pF(`P<sub>B</sub>(A) = ${fr('P(A) × P<sub>A</sub>(B)','P(B)')} = ${fr('P(A) P<sub>A</sub>(B)','P(A) P<sub>A</sub>(B) + P(Ā) P<sub>Ā</sub>(B)')}`)}
  ${pP('P(A ∩ B) = P(B) P<sub>B</sub>(A) = P(A) P<sub>A</sub>(B). On divise par P(B), que l’on développe par les probabilités totales.')}
  ${pE('Le détecteur de tricheurs','1 % des joueurs trichent. Un logiciel repère 99 % des tricheurs, mais accuse à tort 5 % des honnêtes. Un joueur est accusé (événement D) :')}
  ${pF(`P<sub>D</sub>(T) = ${fr('0,01 × 0,99','0,01 × 0,99 + 0,99 × 0,05')} = ${fr('0,0099','0,0594')} ≈ <b>16,7 %</b>`)}
  <p>Cinq accusés sur six sont innocents ! La rareté des tricheurs (la <b>probabilité a priori</b>) l’emporte sur la précision du test. C’est exactement le raisonnement qui fait progresser au poker : une grosse relance est-elle une main forte ? Tout dépend de la fréquence a priori des mains fortes dans la range de l’adversaire.</p>
  ${pE('Monty Hall','Trois portes, une voiture derrière l’une. Vous choisissez une porte ; l’animateur, qui sait où est la voiture, ouvre une autre porte, perdante, et vous propose de changer. Faut-il changer ? <b>Oui</b> : en changeant, vous gagnez exactement quand votre premier choix était faux, soit 2 fois sur 3.')}
  <div class="panel"><b>Simulateur : Monty Hall</b><div class="row" style="margin-top:8px"><button class="sm" id="pMoK">Jouer en gardant</button><button class="sm" id="pMoS">Jouer en changeant</button><button class="sm pri" id="pMoM">1 000 parties de chaque</button></div><div id="pMoR"></div></div>
  ${pA('Si l’animateur ouvrait une porte <b>au hasard</b> (et tombait par chance sur une chèvre), changer ne donnerait plus que 1/2. L’information dépend de la façon dont elle a été produite : c’est le cœur de Bayes.')}
  ${pX([[2,'Une roue sur 100 est truquée et sort le rouge avec probabilité 0,6 (au lieu de 18/37). Sur une roue tirée au hasard, on observe un rouge. Probabilité que la roue soit truquée ?','P(T | R) = 0,01 × 0,6 / (0,01 × 0,6 + 0,99 × 18/37) = 0,006 / (0,006 + 0,4816) ≈ 1,23 %. Un seul tour n’apprend presque rien : il faut des milliers de tours.'],
   [2,'Problème des deux enfants : une famille a deux enfants dont au moins un garçon. Probabilité que les deux soient des garçons ?','Issues équiprobables GG, GF, FG, FF ; on sait « au moins un garçon » : {GG, GF, FG}. P = 1/3, et non 1/2.'],
   [3,'Au poker, votre adversaire relance avec AA, KK ou AK dans 90 % des cas où il les a, et avec tout le reste de ses 1 326 combinaisons dans 2 % des cas. Probabilité qu’il ait AA, KK ou AK sachant qu’il relance ?','Combinaisons : AA 6, KK 6, AK 16, soit 28. Reste : 1 298. P = 28 × 0,9 / (28 × 0,9 + 1 298 × 0,02) = 25,2 / (25,2 + 25,96) ≈ 49,3 %.']])}`,
  after:()=>pMontyInit(),keys:['P<sub>B</sub>(A) = P(A) P<sub>A</sub>(B) / P(B).','Un test précis sur un événement rare donne beaucoup de faux positifs.','L’information dépend de la façon dont elle est produite (Monty Hall).'],quiz:['pr_bayes','pr_monty','pr_bayes','pr_rangeb','pr_bayes']},

 {id:'p14',t:'Indépendance',min:12,body:()=>`${pObj(['Définir et tester l’indépendance de deux événements.','Ne plus confondre indépendants et incompatibles.'])}
  ${pD('Événements indépendants','A et B sont <b>indépendants</b> si <b>P(A ∩ B) = P(A) × P(B)</b>. Si P(A) ≠ 0, cela équivaut à P<sub>A</sub>(B) = P(B) : savoir que A est réalisé ne change pas la probabilité de B.')}
  ${pT('Contraires','Si A et B sont indépendants, alors A et B̄, Ā et B, Ā et B̄ le sont aussi.')}
  ${pP('P(A ∩ B̄) = P(A) − P(A ∩ B) = P(A) − P(A)P(B) = P(A)(1 − P(B)) = P(A)P(B̄).')}
  ${pE('Roulette',`Rouge et pair : P(R ∩ P) = 8/37 ≈ 0,216 ; P(R)P(P) = (18/37)² ≈ 0,237. Pas indépendants (de peu). Rouge et 1re douzaine : 6/37 ≈ 0,162 contre (18/37)(12/37) ≈ 0,158 : pas indépendants non plus. L’indépendance se <b>vérifie</b> par le calcul.`)}
  ${pA('<b>Incompatibles ≠ indépendants.</b> Deux événements incompatibles de probabilités non nulles sont toujours <b>dépendants</b> : si l’un arrive, l’autre est impossible.')}
  ${pD('Épreuves indépendantes','Des expériences sont <b>indépendantes</b> si le résultat de l’une n’influence pas les autres : tours de roulette successifs, lancers de dé. On multiplie alors les probabilités le long des chemins de l’arbre.')}
  ${pE('Séries noires',`P(10 noirs ou zéros de suite) = (19/37)<sup>10</sup> ≈ 0,13 %. Rare sur 10 tours donnés, mais sur une soirée de 300 tours il y a des centaines de « fenêtres » de 10 tours : une telle série arrive alors dans environ 17 % des soirées. C’est ce qui tue les martingales.`)}
  ${pA('Au blackjack, les cartes successives <b>ne sont pas indépendantes</b> (tirage sans remise dans le sabot). C’est précisément ce qui rend le comptage de cartes possible, alors qu’aucune stratégie ne peut exploiter le passé à la roulette.')}
  ${pX([[1,'P(A) = 0,5, P(B) = 0,4, P(A ∪ B) = 0,7. A et B sont-ils indépendants ?','P(A ∩ B) = 0,5 + 0,4 − 0,7 = 0,2 = 0,5 × 0,4 : oui.'],
   [2,'On lance deux dés. A = « le premier est pair », B = « la somme est paire ». Indépendants ?','P(A) = 1/2, P(B) = 1/2, A ∩ B = « les deux sont pairs », de probabilité 1/4 = P(A)P(B). Oui.'],
   [3,'Un joueur gagne une manche avec probabilité p, indépendamment. Probabilité de gagner au moins une manche sur n ? Pour p = 0,1, combien de manches pour dépasser 50 % ?','1 − (1 − p)<sup>n</sup>. On veut 0,9<sup>n</sup> < 0,5 : n > ln 0,5 / ln 0,9 ≈ 6,6, donc n = 7.']])}`,
  keys:['Indépendants : P(A ∩ B) = P(A)P(B).','Incompatibles (probas > 0) ⇒ dépendants.','Roulette : tours indépendants ; blackjack : cartes dépendantes.'],quiz:['pr_indep','pr_indep','pr_indunion','pr_incomp','pr_indep']},

 {id:'p15',t:'Variables aléatoires et loi de probabilité',min:10,body:()=>`${pObj(['Définir une variable aléatoire et déterminer sa loi.','Écrire les événements {X = a}, {X ≤ a}.'])}
  ${pD('Variable aléatoire','Une <b>variable aléatoire réelle</b> X est une fonction qui associe un nombre réel à chaque issue de Ω. Typiquement : votre <b>gain</b> à l’issue d’un tour.')}
  ${pD('Loi de X','Donner la <b>loi</b> de X, c’est donner toutes ses valeurs x<sub>1</sub>, …, x<sub>k</sub> et les probabilités P(X = x<sub>i</sub>). La somme de ces probabilités vaut 1.')}
  ${pE('Mise de 10 € sur un plein','X = gain net. Si le numéro sort : +350 € ; sinon −10 €.')}
  ${pTab(['x<sub>i</sub>','−10','+350'],[['P(X = x<sub>i</sub>)','36/37','1/37']])}
  ${pE('Mise de 2 € sur les colonnes 1 et 3 (votre étape 2)','Gain net +2 € si le numéro est dans une des deux colonnes (24 numéros), −4 € sinon (colonne 2 ou zéro, 13 numéros).')}
  ${pTab(['x<sub>i</sub>','−4','+2'],[['P(X = x<sub>i</sub>)','13/37','24/37']])}
  ${pD('Fonction de répartition','F(x) = P(X ≤ x). Elle est croissante, part de 0 et arrive à 1. Pour une variable à valeurs entières : P(X = k) = F(k) − F(k − 1).')}
  ${pM('Déterminer une loi','<ol><li>Lister les valeurs possibles de X.</li><li>Pour chaque valeur, décrire l’événement {X = x<sub>i</sub>} et calculer sa probabilité.</li><li>Vérifier que la somme vaut 1.</li></ol>')}
  ${pX([[1,'On lance deux dés et X = le plus grand des deux résultats. Donner la loi de X.','P(X ≤ k) = (k/6)², donc P(X = k) = (k² − (k − 1)²)/36 = (2k − 1)/36 : 1/36, 3/36, 5/36, 7/36, 9/36, 11/36 pour k = 1 à 6.'],
   [2,'Un joueur mise 1 € sur rouge, et s’il perd il mise 2 € une dernière fois. X = gain net. Loi de X ?','Gagne au 1er tour : +1 (p = 18/37). Perd puis gagne : −1 + 2 = +1 (p = 19/37 × 18/37). Perd deux fois : −3 (p = (19/37)²). Donc P(X = 1) = 1 − (19/37)² ≈ 0,736 et P(X = −3) ≈ 0,264.'],
   [2,'Au blackjack simplifié, X = valeur de la première carte (as = 11, figures = 10). Loi de X ?','P(X = k) = 4/52 = 1/13 pour k = 2 à 9 et k = 11 ; P(X = 10) = 16/52 = 4/13.']])}`,
  keys:['Variable aléatoire = nombre associé à chaque issue (souvent un gain).','Loi = valeurs + probabilités, de somme 1.','F(x) = P(X ≤ x).'],quiz:[MQn('Mise de 5 € sur un cheval (2 numéros, payé 17 pour 1). Probabilité du gain +85 € (en %, à 0,1 près) ?',200/37,0.15,'2 numéros sur 37 : 5,4 %.','5,4 %'),MQn('X = max de deux dés. P(X = 6) en % (à 0,1 près) ?',1100/36,0.15,'11/36 ≈ 30,6 %.','30,6 %'),'pr_esp',MQn('Mise de 4 € sur pair. Valeur de X quand le zéro sort ?',-4,0,'Le zéro n’est pas pair : la mise est perdue, X = −4 (hors règle de la partage).'),MQc('F(x) = P(X ≤ x) est toujours :',[['a','croissante'],['b','décroissante'],['c','constante']],'a','Plus x augmente, plus l’événement {X ≤ x} est grand.')]},

 {id:'p16',t:'Espérance, variance, écart-type',min:15,body:()=>`${pObj(['Calculer E(X), V(X), σ(X).','Utiliser la linéarité et la formule de König-Huygens.'])}
  ${pD('Espérance','E(X) = x<sub>1</sub>p<sub>1</sub> + x<sub>2</sub>p<sub>2</sub> + … + x<sub>k</sub>p<sub>k</sub>. C’est la <b>moyenne à long terme</b> des valeurs de X (loi des grands nombres). Un jeu est <b>équitable</b> si E(gain) = 0, <b>favorable</b> si E > 0.')}
  ${pE('Plein à 10 €',`E = 350 × ${fr(1,37)} − 10 × ${fr(36,37)} = ${fr('350 − 360','37')} = −${fr(10,37)} ≈ −0,27 €, soit −2,7 % de la mise.`)}
  ${pE('Colonnes 1 + 3, 2 € + 2 €',`E = 2 × ${fr(24,37)} − 4 × ${fr(13,37)} = ${fr('48 − 52','37')} = −${fr(4,37)} ≈ −0,11 €, soit −2,7 % des 4 € engagés. Même pourcentage : à la roulette, toutes les mises ont la même espérance relative.`)}
  ${pD('Variance et écart-type','V(X) = E[(X − E(X))²] = Σ p<sub>i</sub>(x<sub>i</sub> − E(X))². L’écart-type σ(X) = √V(X) mesure la <b>dispersion</b> autour de la moyenne, dans la même unité que X (en euros).')}
  ${pT('Formule de König-Huygens','V(X) = E(X²) − E(X)².')}
  ${pP('E[(X − m)²] = E[X² − 2mX + m²] = E(X²) − 2mE(X) + m² = E(X²) − m², avec m = E(X).')}
  ${pT('Linéarité et changement d’échelle','Pour tous réels a et b : <b>E(aX + b) = aE(X) + b</b> et <b>V(aX + b) = a²V(X)</b>, donc σ(aX + b) = |a| σ(X).')}
  ${pE('Doubler sa mise','Miser 20 € au lieu de 10 € sur rouge double l’espérance (perte moyenne × 2) et double l’écart-type : le risque relatif ne change pas.')}
  ${pTab(['Mise de 1 € sur…','E(gain)','σ(gain)'],[['Chance simple (18 numéros)','−0,027 €','≈ 1,00 €'],['Douzaine (12)','−0,027 €','≈ 1,40 €'],['Sixain (6)','−0,027 €','≈ 2,21 €'],['Plein (1)','−0,027 €','≈ 5,84 €']])}
  <p>Même espérance, risques très différents : l’écart-type, pas l’espérance, distingue les mises de la roulette.</p>
  ${pX([[1,'X vaut 10 avec probabilité 0,2, 0 avec probabilité 0,5 et −5 avec probabilité 0,3. Calculer E(X) et V(X).','E = 2 − 1,5 = 0,5. E(X²) = 100 × 0,2 + 25 × 0,3 = 27,5. V = 27,5 − 0,25 = 27,25 ; σ ≈ 5,22.'],
   [2,'Vérifier l’écart-type d’un plein à 1 € : X = 35 (p = 1/37) ou −1 (p = 36/37).','E = −1/37. E(X²) = (1 225 + 36)/37 = 1 261/37 ≈ 34,08. V ≈ 34,08 − 0,0007 ≈ 34,08 ; σ ≈ 5,84.'],
   [3,'Un jeu rapporte G € avec probabilité p et coûte 1 € sinon. Pour quelle valeur de G est-il équitable ? Application p = 1/37.','E = Gp − (1 − p) = 0 ⇔ G = (1 − p)/p. Pour p = 1/37 : G = 36. Le casino paie 35 : la différence d’un jeton est son avantage, 1/37 ≈ 2,7 %.']])}`,
  keys:['E(X) = Σ x<sub>i</sub>p<sub>i</sub> : moyenne à long terme.','V(X) = E(X²) − E(X)², σ = √V.','E(aX + b) = aE(X) + b ; σ(aX + b) = |a|σ(X).'],quiz:['pr_esp','pr_var','pr_lin','pr_fair','pr_lin'],go:[['Entraînement : espérance express','drill:ev']]},
]},

/* ======================= NIVEAU 3 : TERMINALE ======================= */
{n:'3 · Dénombrement et lois (Terminale)',d:'Combinatoire, loi binomiale, sommes de variables, concentration, loi géométrique et lois à densité.',L:[
 {id:'p21',t:'Dénombrement : listes, arrangements, permutations',min:14,body:()=>`${pObj(['Choisir le bon modèle de comptage : avec ou sans ordre, avec ou sans répétition.','Connaître n^k, n!, n!/(n − k)!.'])}
  ${pT('Principe multiplicatif','Si un choix se fait en k étapes successives avec n<sub>1</sub>, n<sub>2</sub>, …, n<sub>k</sub> possibilités, le nombre total de choix est n<sub>1</sub> × n<sub>2</sub> × … × n<sub>k</sub>.')}
  ${pD('k-uplets (listes)','Le nombre de suites ordonnées de k éléments d’un ensemble à n éléments, <b>répétitions permises</b>, est <b>n<sup>k</sup></b>. Exemple : 37<sup>3</sup> = 50 653 suites possibles de trois tours de roulette.')}
  ${pD('Arrangements','Le nombre de suites ordonnées de k éléments <b>distincts</b> pris parmi n est')}
  ${pF(`n × (n − 1) × … × (n − k + 1) = ${fr('n!','(n − k)!')}`)}
  ${pD('Permutations et factorielle','Le nombre de façons d’ordonner n objets est <b>n! = n × (n − 1) × … × 2 × 1</b> (et 0! = 1). Exemple : 52! ≈ 8 × 10<sup>67</sup> ordres possibles d’un jeu de cartes, bien plus que le nombre d’atomes de la Terre.')}
  ${pT('Parties d’un ensemble','Un ensemble à n éléments a <b>2<sup>n</sup></b> parties (pour chaque élément : dedans ou dehors).')}
  ${pTab(['Situation','Ordre ?','Répétition ?','Nombre'],[['Codes, tours de roulette successifs','oui','oui','n<sup>k</sup>'],['Podium, tirage successif sans remise','oui','non','n!/(n − k)!'],['Ordonner tout','oui','non','n!'],['Main de cartes, groupe','non','non','C(n, k) (chapitre suivant)']])}
  ${pM('Anagrammes avec lettres répétées','On divise par les permutations des lettres identiques : ROULETTE (8 lettres, T × 2, E × 2) a 8!/(2! 2!) = 10 080 anagrammes.')}
  ${pX([[1,'Combien de façons de distribuer les cartes 1, 2, 3 aux joueurs Nord, Est, Sud (une chacun) ?','3! = 6.'],
   [2,'Combien de suites de 5 tours de roulette ne contiennent aucun zéro ? Quelle probabilité ?','36<sup>5</sup> suites sur 37<sup>5</sup> : (36/37)<sup>5</sup> ≈ 87,2 %.'],
   [2,'Une table de 6 places : combien de placements de 6 joueurs ? Si A et B veulent être côte à côte (rangée) ?','6! = 720. Côte à côte : on « colle » A et B en un bloc (2 ordres), on place 5 unités : 2 × 5! = 240.'],
   [3,'Combien de résultats de 3 tours de roulette contiennent au moins deux fois le même numéro ?','Total 37<sup>3</sup> = 50 653 ; tous distincts : 37 × 36 × 35 = 46 620. Au moins une répétition : 4 033, soit ≈ 8,0 %.']])}`,
  keys:['Avec ordre et répétition : n<sup>k</sup>.','Avec ordre sans répétition : n!/(n − k)!.','n objets : n! ordres ; 2<sup>n</sup> parties.'],quiz:['pr_arr','pr_anag','pr_arr','pr_anag','pr_univ']},

 {id:'p22',t:'Combinaisons et coefficients binomiaux',min:15,body:()=>`${pObj(['Calculer C(n, k) et utiliser ses propriétés.','Compter les mains au poker.'])}
  ${pD('Combinaisons','Une <b>combinaison</b> de k éléments parmi n est une partie à k éléments (sans ordre). Leur nombre se note '+bi('n','k')+' (« k parmi n ») :')}
  ${pF(`${bi('n','k')} = ${fr('n!','k! (n − k)!')} = ${fr('n(n − 1)…(n − k + 1)','k!')}`)}
  ${pP('Chaque partie à k éléments donne k! suites ordonnées. Donc (nombre de parties) × k! = n!/(n − k)!.')}
  ${pT('Propriétés',`<ul><li>${bi('n',0)} = ${bi('n','n')} = 1, ${bi('n',1)} = n ;</li><li>Symétrie : ${bi('n','k')} = ${bi('n','n − k')} (choisir ceux qu’on garde = choisir ceux qu’on laisse) ;</li><li><b>Relation de Pascal</b> : ${bi('n','k')} + ${bi('n','k + 1')} = ${bi('n + 1','k + 1')} ;</li><li>Somme : ${bi('n',0)} + ${bi('n',1)} + … + ${bi('n','n')} = 2<sup>n</sup>.</li></ul>`)}
  ${pP(`Pascal : parmi les parties à k + 1 éléments de {1, …, n + 1}, celles qui contiennent n + 1 sont ${bi('n','k')} (on choisit les k autres), celles qui ne le contiennent pas sont ${bi('n','k + 1')}.`)}
  ${pT('Formule du binôme de Newton',`(a + b)<sup>n</sup> = Σ<sub>k=0</sub><sup>n</sup> ${bi('n','k')} a<sup>k</sup> b<sup>n−k</sup>.`)}
  <h3>Les nombres du poker</h3>
  ${pTab(['Objet','Calcul','Nombre'],[['Mains de départ Hold’em','C(52, 2)','1 326'],['Combinaisons d’une paire (AA)','C(4, 2)','6'],['Combinaisons de AK (16 dont 4 assorties)','4 × 4','16'],['Flops quand on a 2 cartes','C(50, 3)','19 600'],['Mains de 5 cartes','C(52, 5)','2 598 960']])}
  ${pE('Probabilité d’une paire servie',`Il y a 13 rangs × 6 combinaisons = 78 paires sur 1 326 mains : ${fr(78,1326)} = ${fr(1,17)} ≈ 5,9 %, soit une main sur 17.`)}
  ${pX([[1,'Calculer C(10, 3) et C(10, 7).','10 × 9 × 8 / 6 = 120 ; par symétrie C(10, 7) = 120.'],
   [2,'Probabilité de recevoir deux cartes assorties (même couleur) au Hold’em ?','4 × C(13, 2) = 4 × 78 = 312 sur 1 326 : 312/1 326 = 4/17 ≈ 23,5 %.'],
   [2,'Combien de mains de 5 cartes contiennent exactement 2 as ?','C(4, 2) × C(48, 3) = 6 × 17 296 = 103 776, soit ≈ 4,0 % des 2 598 960 mains.'],
   [3,'Démontrer que Σ k C(n, k) = n 2<sup>n−1</sup>.','On utilise k C(n, k) = n C(n − 1, k − 1) (choisir un comité de k puis son président = choisir le président puis k − 1 autres). Donc Σ k C(n, k) = n Σ C(n − 1, k − 1) = n 2<sup>n−1</sup>.']])}`,
  keys:['C(n, k) = n!/(k!(n − k)!) : parties sans ordre.','Symétrie, Pascal, somme = 2<sup>n</sup>.','1 326 mains de départ ; 6 par paire ; 16 par main non appariée.'],quiz:['pr_comb','pr_combpk','pr_pascal','pr_combpk','pr_comb'],go:[['Entraînement : combinatoire','drill:combi']]},

 {id:'p23',t:'Schéma de Bernoulli et loi binomiale',min:15,body:()=>`${pObj(['Reconnaître un schéma de Bernoulli.','Calculer P(X = k) pour une loi binomiale.'])}
  ${pD('Épreuve et loi de Bernoulli','Une <b>épreuve de Bernoulli</b> n’a que deux issues : succès (probabilité p) et échec (1 − p). La variable qui vaut 1 en cas de succès et 0 sinon suit la <b>loi de Bernoulli</b> B(p) : E = p, V = p(1 − p).')}
  ${pD('Schéma de Bernoulli','Répéter n fois, de façon <b>indépendante</b>, la même épreuve de Bernoulli. X = nombre de succès suit la <b>loi binomiale</b> B(n, p).')}
  ${pT('Loi binomiale',`Pour k = 0, 1, …, n : <span class="pfi">P(X = k) = ${bi('n','k')} p<sup>k</sup> (1 − p)<sup>n−k</sup></span>.`)}
  ${pP(`Un chemin de l’arbre avec exactement k succès a pour probabilité p<sup>k</sup>(1 − p)<sup>n−k</sup> (indépendance). Il y a autant de tels chemins que de façons de placer les k succès parmi les n épreuves : ${bi('n','k')}.`)}
  ${pE('10 tours sur rouge','X ~ B(10 ; 18/37). P(X = 5) = 252 × (18/37)<sup>5</sup>(19/37)<sup>5</sup> ≈ 24,5 %. P(X ≥ 3) = 1 − P(X = 0) − P(X = 1) − P(X = 2) ≈ 93,5 %.')}
  ${pM('Reconnaître une binomiale','Trois conditions : (1) n répétitions, (2) deux issues à chaque fois avec la même probabilité p, (3) indépendance. Tirer des cartes <b>sans remise</b> ne convient pas (ce sera la loi hypergéométrique, niveau 4).')}
  <div class="panel"><b>Explorateur de la loi binomiale</b><div class="fields" style="margin-top:8px"><label>n = <b id="pBiNv">10</b><input type="range" id="pBiN" min="1" max="200" value="10"></label><label>p = <b id="pBiPv">0,49</b><input type="range" id="pBiP" min="0" max="1" step="0.01" value="0.49"></label></div><div id="pBiR"></div></div>
  ${pX([[1,'On lance 4 dés. Probabilité d’obtenir exactement deux 6 ?','C(4, 2)(1/6)²(5/6)² = 6 × 25/1 296 = 150/1 296 ≈ 11,6 %.'],
   [2,'Un joueur de poker a 20 % de chances de remporter chaque tournoi, indépendamment. Sur 10 tournois, probabilité d’en gagner au moins 2 ?','1 − 0,8<sup>10</sup> − 10 × 0,2 × 0,8<sup>9</sup> = 1 − 0,107 − 0,268 ≈ 62,4 %.'],
   [3,'Sur 37 tours, probabilité qu’un numéro donné sorte exactement une fois ? au moins deux fois ?','X ~ B(37 ; 1/37). P(X = 1) = 37 × (1/37)(36/37)<sup>36</sup> ≈ 37,3 %. P(X = 0) ≈ 36,3 %. P(X ≥ 2) ≈ 26,4 %.']])}`,
  after:()=>pBinInit(),keys:['Bernoulli : succès/échec ; E = p, V = p(1 − p).','B(n, p) : n épreuves indépendantes identiques.','P(X = k) = C(n, k) p<sup>k</sup>(1 − p)<sup>n−k</sup>.'],quiz:['pr_bin','pr_binge','pr_bin','pr_binge','pr_bin']},

 {id:'p24',t:'Espérance et variance de la loi binomiale',min:12,body:()=>`${pObj(['Connaître E = np et V = np(1 − p).','Savoir si un résultat observé est normal ou exceptionnel.'])}
  ${pT('Loi binomiale','Si X ~ B(n, p) : <b>E(X) = np</b>, <b>V(X) = np(1 − p)</b>, σ(X) = √(np(1 − p)).')}
  ${pP('X est la somme de n variables de Bernoulli indépendantes X<sub>1</sub> + … + X<sub>n</sub>. Les espérances s’ajoutent : n × p. Les variances aussi, grâce à l’indépendance (chapitre suivant) : n × p(1 − p).')}
  ${pE('1 000 tours, rouge','E = 1 000 × 18/37 ≈ 486,5 ; σ = √(1 000 × 18/37 × 19/37) ≈ 15,8. Environ 95 % des séries de 1 000 tours donnent entre 455 et 518 rouges (± 2σ).')}
  ${pM('Juger un écart','Calculer z = (observé − np)/σ. |z| < 2 : banal. 2 < |z| < 3 : inhabituel. |z| > 3 : très rare (moins de 3 chances sur 1 000) — suspect.')}
  ${pE('Un numéro « chaud »','Sur 370 tours, le 17 sort 18 fois. E = 10, σ = √(370 × 1/37 × 36/37) ≈ 3,12. z = (18 − 10)/3,12 ≈ 2,6 : inhabituel, mais sur 37 numéros, il est normal qu’un ou deux aient un z de cet ordre. Le numéro n’est pas « chaud » ; c’est un effet de sélection.')}
  ${pA('L’écart absolu à la moyenne grandit comme √n, la fréquence s’en rapproche comme 1/√n. Les deux affirmations sont vraies en même temps.')}
  ${pX([[1,'X ~ B(200 ; 0,3). Calculer E(X) et σ(X).','E = 60 ; V = 42 ; σ ≈ 6,48.'],
   [2,'Sur 3 700 tours, combien de zéros attend-on ? Avec quel écart-type ? 120 zéros est-il suspect ?','E = 100 ; σ = √(3 700 × 1/37 × 36/37) ≈ 9,86. z = 20/9,86 ≈ 2,03 : à la limite de l’inhabituel, pas encore une preuve.'],
   [3,'Combien de tours faut-il pour que le nombre de rouges observé soit, à ± 2σ, à moins de 1 % de la proportion théorique ?','On veut 2√(p(1 − p)/n) ≤ 0,01, soit n ≥ 40 000 × p(1 − p) ≈ 40 000 × 0,25 = 10 000 tours.']])}`,
  keys:['E = np ; σ = √(np(1 − p)).','z = (observé − np)/σ : au-delà de 3, c’est suspect.','Écart absolu en √n, fréquence en 1/√n.'],quiz:['pr_binE','pr_binE','pr_binE',MQn('X ~ B(100 ; 0,5). Écart-type ?',5,0,'√(100 × 0,25) = 5.'),MQc('Sur 370 tours, un numéro sort 30 fois (attendu 10, σ ≈ 3,1). C’est :',[['a','très suspect (z > 6)'],['b','banal'],['c','impossible']],'a','z = 20/3,1 ≈ 6,4 : la roue est très probablement biaisée.')]},

 {id:'p25',t:'Sommes de variables aléatoires',min:14,body:()=>`${pObj(['Utiliser E(X + Y) = E(X) + E(Y) en toute circonstance.','Savoir quand les variances s’ajoutent ; étudier la moyenne d’un échantillon.'])}
  ${pT('Linéarité de l’espérance','Pour toutes variables X et Y (même dépendantes) : <b>E(X + Y) = E(X) + E(Y)</b> et E(aX) = aE(X).')}
  ${pD('Variables indépendantes','X et Y sont indépendantes si, pour toutes valeurs x et y, P(X = x et Y = y) = P(X = x) P(Y = y).')}
  ${pT('Variance d’une somme','Si X et Y sont <b>indépendantes</b> : <b>V(X + Y) = V(X) + V(Y)</b>. (Sans indépendance, il faut ajouter 2Cov(X, Y) : niveau 4.)')}
  ${pA('Ce sont les <b>variances</b> qui s’ajoutent, pas les écarts-types : σ(X + Y) = √(σ(X)² + σ(Y)²) ≤ σ(X) + σ(Y).')}
  ${pD('Échantillon et moyenne','Un <b>échantillon</b> de taille n est une suite X<sub>1</sub>, …, X<sub>n</sub> de variables indépendantes de même loi (espérance μ, écart-type σ). Sa <b>moyenne</b> est M<sub>n</sub> = (X<sub>1</sub> + … + X<sub>n</sub>)/n.')}
  ${pT('Somme et moyenne d’un échantillon','S<sub>n</sub> = X<sub>1</sub> + … + X<sub>n</sub> : E(S<sub>n</sub>) = nμ et σ(S<sub>n</sub>) = σ√n. Moyenne : E(M<sub>n</sub>) = μ et <b>σ(M<sub>n</sub>) = σ/√n</b>.')}
  ${pE('100 mises de 10 € sur rouge','μ = −10/37 ≈ −0,27 € par coup, σ ≈ 10 €. Total : E = −27 €, σ = 10 × √100 = 100 €. Le hasard (± 100 €) écrase l’avantage de la maison (−27 €) sur une soirée… mais sur 10 000 coups : E = −2 703 €, σ = 1 000 € : la maison gagne presque à coup sûr.')}
  ${pE('Pourquoi le casino ne craint rien','Avec un million de mises de 10 € par mois, E = −270 270 € pour les joueurs, σ ≈ 10 000 €. Le résultat du casino est connu d’avance à quelques pour cent près. Le joueur vit dans le « σ », le casino dans le « E ».')}
  ${pX([[1,'X et Y indépendantes, E(X) = 2, V(X) = 4, E(Y) = −1, V(Y) = 9. Calculer E(X + Y), V(X + Y), E(3X − 2Y), V(3X − 2Y).','E(X + Y) = 1 ; V = 13. E(3X − 2Y) = 6 + 2 = 8 ; V = 9 × 4 + 4 × 9 = 72.'],
   [2,'On lance 100 dés. Espérance et écart-type de la somme ?','Un dé : μ = 3,5, V = 35/12 ≈ 2,92. Somme : E = 350, σ = √(100 × 35/12) ≈ 17,1.'],
   [3,'Un joueur mise 1 € sur chacun des 37 numéros à chaque tour. Calculer l’espérance et la variance de son gain par tour. Commenter.','Il gagne toujours exactement 36 − 37 = −1 € : E = −1, V = 0. Les 37 gains individuels sont fortement dépendants (un seul gagne) : leurs variances ne s’ajoutent pas, la dépendance a supprimé tout le risque… et laissé toute la perte.']])}`,
  keys:['E(X + Y) = E(X) + E(Y), toujours.','V(X + Y) = V(X) + V(Y) si indépendantes.','σ(somme) = σ√n ; σ(moyenne) = σ/√n.'],quiz:['pr_sum','pr_sum','pr_mean','pr_mean',MQn('X, Y indépendantes, σ(X) = 3, σ(Y) = 4. σ(X + Y) ?',5,0,'√(9 + 16) = 5 (et non 7).')]},

 {id:'p26',t:'Concentration et loi des grands nombres',min:14,body:()=>`${pObj(['Énoncer et appliquer l’inégalité de Bienaymé-Tchebychev.','Démontrer la loi faible des grands nombres.'])}
  ${pT('Inégalité de Bienaymé-Tchebychev','Pour toute variable X d’espérance μ et de variance V, et tout δ > 0 :')}
  ${pF(`P(|X − μ| ≥ δ) ≤ ${fr('V(X)','δ²')}`)}
  ${pP('Notons A = {|X − μ| ≥ δ}. On a (X − μ)² ≥ δ² sur A, et (X − μ)² ≥ 0 partout. Donc V(X) = E[(X − μ)²] ≥ δ² P(A). (Démonstration générale au niveau 4 via l’inégalité de Markov.)')}
  ${pE('Une loi quelconque','Avec δ = 2σ : P(|X − μ| ≥ 2σ) ≤ 1/4. Avec δ = 3σ : ≤ 1/9. C’est valable pour <b>toute</b> loi, donc pessimiste : pour une loi en cloche, la vraie probabilité est 5 % et 0,3 %.')}
  ${pT('Inégalité de concentration','Pour la moyenne M<sub>n</sub> d’un échantillon (espérance μ, variance V) : P(|M<sub>n</sub> − μ| ≥ δ) ≤ V/(nδ²).')}
  ${pT('Loi faible des grands nombres','Pour tout δ > 0, P(|M<sub>n</sub> − μ| ≥ δ) tend vers 0 quand n tend vers l’infini.')}
  ${pP('Le majorant V/(nδ²) tend vers 0.')}
  ${pE('Combien de tours pour « voir » l’avantage de la maison ?','Mise de 1 € sur rouge : μ ≈ −0,027, V ≈ 1. Pour que le gain moyen par tour soit négatif avec au moins 95 % de certitude par Bienaymé-Tchebychev, il suffit que V/(nμ²) ≤ 0,05, soit n ≥ 1/(0,05 × 0,027²) ≈ 27 400 tours. (Le TCL, plus précis, donne ≈ 3 700.)')}
  ${pX([[1,'X a pour espérance 50 et écart-type 5. Minorer P(40 < X < 60).','P(|X − 50| ≥ 10) ≤ 25/100 = 0,25, donc P(40 < X < 60) ≥ 0,75.'],
   [2,'Combien de lancers d’une pièce pour que la fréquence de pile soit entre 0,45 et 0,55 avec probabilité au moins 0,9 (Bienaymé-Tchebychev) ?','V = 0,25 ; on veut 0,25/(n × 0,05²) ≤ 0,1, soit n ≥ 1 000.'],
   [3,'Montrer que, pour un joueur qui mise 1 € sur rouge à chaque tour, P(être gagnant après n tours) tend vers 0.','Être gagnant signifie M<sub>n</sub> ≥ 0, donc M<sub>n</sub> − μ ≥ |μ| = 1/37. Par l’inégalité de concentration, P ≤ V/(n/37²) → 0.']])}`,
  keys:['P(|X − μ| ≥ δ) ≤ V/δ², pour toute loi.','Pour une moyenne : ≤ V/(nδ²).','La moyenne converge vers μ : le joueur finit perdant.'],quiz:['pr_bt','pr_bt','pr_mean',MQn('Majorant de Bienaymé-Tchebychev pour P(|X − μ| ≥ 3σ) ?',1/9,0.002,'σ²/(9σ²) = 1/9 ≈ 0,111.'),'pr_bt']},

 {id:'p27',t:'Loi géométrique : le temps d’attente',min:12,body:()=>`${pObj(['Connaître la loi géométrique et son espérance 1/p.','Démontrer l’absence de mémoire et en tirer les conséquences au casino.'])}
  ${pD('Loi géométrique','On répète une épreuve de Bernoulli de paramètre p jusqu’au premier succès. X = rang du premier succès suit la loi géométrique G(p) :')}
  ${pF('P(X = k) = (1 − p)<sup>k−1</sup> p, pour k = 1, 2, 3, …')}
  ${pT('Caractéristiques','P(X > k) = (1 − p)<sup>k</sup> ; <b>E(X) = 1/p</b> ; V(X) = (1 − p)/p².')}
  ${pE('Temps d’attente au casino','<ul><li>Un numéro plein : en moyenne 37 tours d’attente.</li><li>Une douzaine : 37/12 ≈ 3,1 tours.</li><li>Un 6 au dé : 6 lancers.</li></ul>')}
  ${pT('Absence de mémoire','Pour tous entiers m et n : <span class="pfi">P(X > m + n | X > m) = P(X > n)</span>.')}
  ${pP('P(X > m + n | X > m) = P(X > m + n)/P(X > m) = (1 − p)<sup>m+n</sup>/(1 − p)<sup>m</sup> = (1 − p)<sup>n</sup> = P(X > n).')}
  <p>Traduction : si le 23 n’est pas sorti depuis 150 tours, le temps qu’il reste à attendre a <b>exactement</b> la même loi qu’au début. Il n’y a pas de numéro « en retard ». La loi géométrique est la seule loi à valeurs entières qui a cette propriété.</p>
  ${pE('Martingale',`La martingale perd tout si la première victoire arrive au-delà de la mise maximale. Avec 6 niveaux de mise possibles (1, 2, 4, 8, 16, 32), P(X > 6) = (19/37)<sup>6</sup> ≈ 1,8 % par série : rare, mais une soirée compte des dizaines de séries.`)}
  ${pX([[1,'X ~ G(1/6). Calculer P(X = 3) et P(X > 10).','P(X = 3) = (5/6)²(1/6) = 25/216 ≈ 11,6 %. P(X > 10) = (5/6)<sup>10</sup> ≈ 16,2 %.'],
   [2,'Combien de tours en moyenne faut-il attendre pour voir un zéro ? Quelle est la probabilité d’attendre plus de 100 tours ?','37 tours en moyenne. P(X > 100) = (36/37)<sup>100</sup> ≈ 6,5 %.'],
   [3,'Démontrer que E(X) = 1/p (on admet que Σ k x<sup>k−1</sup> = 1/(1 − x)² pour |x| < 1).','E(X) = Σ k (1 − p)<sup>k−1</sup> p = p × 1/(1 − (1 − p))² = p/p² = 1/p.']])}`,
  keys:['P(X = k) = (1 − p)<sup>k−1</sup>p ; E = 1/p.','P(X > k) = (1 − p)<sup>k</sup>.','Absence de mémoire : aucun numéro n’est « en retard ».'],quiz:['pr_geo','pr_mem','pr_geo','pr_geo','pr_mem']},

 {id:'p28',t:'Lois à densité : uniforme, exponentielle, normale',min:14,body:()=>`${pObj(['Comprendre une loi continue définie par une densité.','Utiliser la loi uniforme, la loi exponentielle et les valeurs clés de la loi normale.'])}
  ${pD('Densité','Une variable X est <b>à densité</b> f (fonction positive d’intégrale 1) si, pour tous a ≤ b, <span class="pfi">P(a ≤ X ≤ b) = ∫<sub>a</sub><sup>b</sup> f(t) dt</span>. Conséquence : P(X = a) = 0 pour chaque a ; seuls les intervalles ont une probabilité.')}
  ${pD('Loi uniforme sur [a ; b]','f(t) = 1/(b − a) sur [a ; b]. P(c ≤ X ≤ d) = (d − c)/(b − a) ; E(X) = (a + b)/2. Exemple : la position d’arrêt de la bille sur la roue, en degrés, est uniforme sur [0 ; 360[.')}
  ${pD('Loi exponentielle de paramètre λ','f(t) = λe<sup>−λt</sup> pour t ≥ 0. P(X > t) = e<sup>−λt</sup> ; E(X) = 1/λ. C’est le « temps d’attente » continu ; elle est <b>sans mémoire</b> comme la loi géométrique.')}
  ${pE('Attente d’un gros gain','Si les jackpots d’une machine arrivent en moyenne toutes les 50 heures (λ = 1/50), P(attendre plus de 100 heures) = e<sup>−2</sup> ≈ 13,5 %. Et après 80 heures sans jackpot, l’attente restante a la même loi qu’au départ.')}
  ${pD('Loi normale','La loi normale N(μ, σ²) a la densité « en cloche » f(t) = 1/(σ√(2π)) e<sup>−(t−μ)²/(2σ²)</sup>. Si X ~ N(μ, σ²), alors Z = (X − μ)/σ ~ N(0, 1) : on <b>centre et on réduit</b>.')}
  ${pTab(['Intervalle','Probabilité'],[['μ ± σ','≈ 68,3 %'],['μ ± 1,96 σ','95 %'],['μ ± 2 σ','≈ 95,4 %'],['μ ± 3 σ','≈ 99,7 %']])}
  <p>La loi normale est partout parce qu’une somme de nombreuses petites contributions indépendantes est approximativement normale : c’est le théorème central limite (niveau 5). Les résultats de vos soirées en sont un exemple.</p>
  ${pX([[1,'X uniforme sur [0 ; 60] (minute d’arrivée d’un joueur). P(15 ≤ X ≤ 25) ? E(X) ?','10/60 = 1/6 ; E = 30.'],
   [2,'Montrer que la loi exponentielle est sans mémoire.','P(X > s + t | X > s) = e<sup>−λ(s+t)</sup>/e<sup>−λs</sup> = e<sup>−λt</sup> = P(X > t).'],
   [2,'Le résultat d’une soirée suit approximativement N(−27 ; 100²) (en euros). Probabilité de finir gagnant ?','P(X > 0) = P(Z > 0,27) ≈ 39 %.'],
   [3,'Démontrer que E(X) = 1/λ pour la loi exponentielle (intégration par parties).','E(X) = ∫<sub>0</sub><sup>+∞</sup> tλe<sup>−λt</sup> dt = [−te<sup>−λt</sup>]<sub>0</sub><sup>+∞</sup> + ∫<sub>0</sub><sup>+∞</sup> e<sup>−λt</sup> dt = 0 + 1/λ.']])}`,
  keys:['Densité : probabilité = aire sous la courbe ; P(X = a) = 0.','Uniforme : longueur/longueur totale ; exponentielle : P(X > t) = e<sup>−λt</sup>.','Normale : 68 % à ± σ, 95 % à ± 1,96 σ, 99,7 % à ± 3 σ.'],quiz:['pr_unif','pr_expo','pr_norm','pr_norm','pr_expo']},
]},
];
