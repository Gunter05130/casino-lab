/* ================= TUTORIELS ================= */
const TUTOS=[
{id:'flat',g:'r',fam:'Référence',risk:1,n:'Mise fixe (flat betting)',sim:'flat',
 sum:'Toujours la même mise sur la même chance. C’est la base de comparaison de toutes les autres stratégies.',
 steps:['Fixez une unité égale à 1 à 2 % de votre bankroll (10 € pour 500 à 1 000 €).','Choisissez une chance simple (rouge, pair, manque…) et misez 1 unité.','Que vous gagniez ou perdiez, misez de nouveau exactement 1 unité.','Arrêtez-vous au stop-loss ou à l’objectif fixés avant de commencer.'],
 math:'Perte attendue = 2,70 % du total misé ; écart-type ≈ 1 unité × √tours. Après 100 tours à 10 € : −27 € en moyenne, ±100 € à un écart-type, 35,5 % de chances d’être gagnant.',
 pro:['Volatilité la plus faible','Durée de jeu maximale pour un budget donné','Résultat facile à prévoir'],con:['Pas de gros gain rapide','Perte lente mais certaine à long terme'],
 verdict:'Le point de référence honnête : aucune progression ne fait mieux en espérance.'},
{id:'martingale',g:'r',fam:'Progression négative',risk:5,n:'Martingale classique',sim:'martingale',
 sum:'Doubler la mise après chaque perte pour récupérer toutes les pertes plus une unité au premier gain.',
 steps:['Misez 1 unité sur une chance simple.','Si vous perdez, doublez : 2, 4, 8, 16, 32… unités.','Dès que vous gagnez, vous récupérez toutes les pertes plus 1 unité : revenez à 1 unité.','Calculez à l’avance combien de doublements votre bankroll et le plafond de table permettent.','Si la série perdante dépasse ce nombre, acceptez la perte et arrêtez : ne rachetez jamais.'],
 math:'E[série] = 1 − (38/37)ⁿ < 0. Avec 1 000 € et 10 € d’unité, 6 mises sont possibles (10 à 320 €, 630 € au total). Six pertes d’affilée, probabilité (19/37)⁶ ≈ 1,8 % par série, coûtent 630 € : environ une série sur 55.',
 pro:['Très forte probabilité d’un petit gain sur une courte session','Simple à appliquer'],con:['Pertes catastrophiques rares mais inévitables','Bloquée par le plafond de table','Mise moyenne élevée, donc perte attendue élevée'],
 verdict:'Transforme beaucoup de petits gains en une grosse perte occasionnelle. Espérance inchangée : −2,70 % du total misé.'},
{id:'grande',g:'r',fam:'Progression négative',risk:5,n:'Grande martingale',sim:'grande',
 sum:'Après une perte, doubler et ajouter une unité, pour gagner plus d’une unité par série.',
 steps:['Misez 1 unité.','Après une perte : mise suivante = 2 × mise précédente + 1 (1, 3, 7, 15, 31, 63…).','Après un gain, revenez à 1 unité : la série rapporte autant d’unités que de coups joués.','Fixez le nombre maximal de paliers : la progression monte plus vite que la martingale.'],
 math:'Mises de 2ⁿ⁺¹ − 1 unités : le capital nécessaire grimpe plus vite que pour la martingale classique. Même espérance (−2,70 % du misé), risque de ruine plus élevé.',
 pro:['Gain par série plus élevé'],con:['Atteint la bankroll ou le plafond un palier plus tôt','Pertes rares encore plus lourdes'],
 verdict:'Plus de gain par série, plus de risque, même espérance négative.'},
{id:'paroli',g:'r',fam:'Progression positive',risk:2,n:'Paroli (anti-martingale)',sim:'paroli',
 sum:'Doubler après chaque gain pour profiter des séries, revenir à 1 unité après une perte ou après 3 gains.',
 steps:['Misez 1 unité sur une chance simple.','Si vous gagnez, laissez le gain : la mise double (2 unités, puis 4).','Après 3 gains consécutifs, encaissez 7 unités et revenez à 1 unité.','Après toute perte, revenez à 1 unité : vous ne perdez jamais plus d’une unité par séquence.'],
 math:'Réussir 3 gains d’affilée : (18/37)³ ≈ 11,5 %, pour +7 unités. Sinon −1 unité. Espérance par séquence : 7 × 0,115 − 0,885 ≈ −0,08 unité, soit toujours −2,70 % du misé.',
 pro:['Risque limité à 1 unité par séquence','Profite des séries sans les prédire'],con:['Les séries de 3 gains sont rares (environ 1 sur 9)','Espérance identique à la mise fixe'],
 verdict:'Une des progressions les plus raisonnables : le risque reste borné.'},
{id:'dalembert',g:'r',fam:'Progression négative douce',risk:3,n:'D’Alembert',sim:'dalembert',
 sum:'Ajouter 1 unité après une perte, retirer 1 unité après un gain. Repose sur l’idée fausse d’un « équilibre » des résultats.',
 steps:['Misez 1 unité sur une chance simple.','Après une perte : +1 unité.','Après un gain : −1 unité (jamais en dessous de 1).','Quand gains et pertes s’équilibrent, vous êtes gagnant d’autant d’unités que de gains.','Fixez un plafond (par exemple 10 unités) pour éviter l’emballement.'],
 math:'Si gains et pertes sont en nombre égal, le bénéfice vaut ½ unité par paire de coups. Avec p = 18/37, les pertes dépassent les gains d’environ 2,7 % des coups et la mise moyenne dérive vers le haut. Espérance : −2,70 % du misé.',
 pro:['Progression lente, sans explosion','Courbe régulière sur de courtes sessions'],con:['Fondée sur le sophisme de l’équilibre','Les longues dérives négatives font grimper la mise'],
 verdict:'Moins violente que la martingale, mais sans aucun avantage.'},
{id:'contredal',g:'r',fam:'Progression positive douce',risk:2,n:'Contre-d’Alembert',sim:'contredal',
 sum:'L’inverse du d’Alembert : +1 unité après un gain, −1 unité après une perte.',
 steps:['Misez 1 unité.','Après un gain : +1 unité.','Après une perte : −1 unité (minimum 1).','Arrêtez la montée à un objectif fixé (par exemple 5 gains nets).'],
 math:'Les pertes sont amorties quand on perd, les gains amplifiés quand on gagne. Espérance identique : −2,70 % du misé.',
 pro:['Risque contenu','Exploite les séries favorables'],con:['Un gain suivi d’une perte efface souvent le bénéfice'],
 verdict:'Profil de risque proche de la mise fixe, avec un peu plus de dispersion.'},
{id:'fibonacci',g:'r',fam:'Progression négative',risk:4,n:'Fibonacci',sim:'fibonacci',
 sum:'Suivre la suite 1, 1, 2, 3, 5, 8, 13… : avancer d’un cran après une perte, reculer de deux après un gain.',
 steps:['Écrivez la suite : 1, 1, 2, 3, 5, 8, 13, 21, 34, 55…','Commencez à 1 unité.','Après une perte, passez au terme suivant.','Après un gain, reculez de deux termes.','Le cycle se termine quand vous revenez au début, avec environ une unité de gain.'],
 math:'La suite croît comme φⁿ (φ ≈ 1,618), moins vite que la martingale (2ⁿ) mais sans limite. 10 pertes d’affilée coûtent 143 unités et la mise suivante est de 89 unités.',
 pro:['Moins brutale que la martingale','Un gain efface les deux dernières pertes'],con:['Les longues séries négatives restent ruineuses','Récupération lente après une mauvaise passe'],
 verdict:'Une martingale ralentie : même destin à long terme.'},
{id:'labouchere',g:'r',fam:'Progression négative',risk:4,n:'Labouchère (montante américaine)',sim:'labouchere',
 sum:'Une liste de nombres fixe l’objectif ; on mise la somme du premier et du dernier, on raye en cas de gain, on ajoute en cas de perte.',
 steps:['Écrivez une liste, par exemple 1-2-3-4 (objectif : 10 unités).','Misez la somme du premier et du dernier nombre (1 + 4 = 5 unités).','Gain : rayez ces deux nombres.','Perte : ajoutez le montant perdu à la fin de la liste.','Liste vide : l’objectif est atteint, recommencez.'],
 math:'Chaque gain raye 2 nombres, chaque perte en ajoute 1 : il suffit de gagner un peu plus d’un coup sur trois. Mais les mises enflent vite en série négative et la liste peut devenir impossible à finir. Espérance : −2,70 % du misé.',
 pro:['Objectif clair','Tolère plus de pertes que de gains'],con:['Les mises s’envolent en mauvaise série','Ruine rare mais lourde'],
 verdict:'Même profil que la martingale : souvent un petit gain, parfois une grosse perte.'},
{id:'contrelab',g:'r',fam:'Progression positive',risk:3,n:'Contre-Labouchère',sim:'contrelab',
 sum:'On ajoute après un gain et on raye après une perte, pour viser les longues séries favorables.',
 steps:['Liste 1-2-3-4, mise = premier + dernier.','Gain : ajoutez la mise gagnée à la fin de la liste.','Perte : rayez le premier et le dernier nombre.','Liste vide : petite perte, recommencez. Liste trop longue (10 nombres) : encaissez et recommencez.'],
 math:'Beaucoup de petites pertes, quelques gros gains. Espérance : −2,70 % du misé.',
 pro:['Pertes plafonnées par séquence','Profite pleinement des bonnes séries'],con:['Taux de séquences perdantes élevé'],
 verdict:'Le miroir de la Labouchère : risque borné, gains rares.'},
{id:'oscar',g:'r',fam:'Progression positive',risk:3,n:'Oscar’s Grind',sim:'oscar',
 sum:'Chaque séquence vise exactement +1 unité : on n’augmente la mise qu’après un gain, jamais au-delà du nécessaire.',
 steps:['Misez 1 unité.','Après une perte, gardez la même mise.','Après un gain, ajoutez 1 unité, sauf si cela dépasse ce qu’il faut pour finir la séquence à +1.','Dès que la séquence est à +1 unité, recommencez à 1.'],
 math:'La plupart des séquences finissent à +1, mais certaines s’enlisent longtemps avec des mises croissantes. Espérance : −2,70 % du misé.',
 pro:['Courbe de gain très régulière','La mise ne monte pas après une perte'],con:['Séquences parfois interminables','Perte importante si la session s’arrête au mauvais moment'],
 verdict:'Très lissée, mais pas gagnante.'},
{id:'s1326',g:'r',fam:'Progression positive',risk:2,n:'Système 1-3-2-6',sim:'s1326',
 sum:'Un cycle de quatre mises de 1, 3, 2 et 6 unités après chaque gain ; retour à 1 dès une perte.',
 steps:['Misez 1 unité.','Gain : misez 3 unités.','Gain : misez 2 unités (un bénéfice est déjà sécurisé).','Gain : misez 6 unités, puis revenez à 1.','Toute perte : revenez à 1 unité.'],
 math:'Cycle complet : +12 unités avec probabilité (18/37)⁴ ≈ 5,6 %. Le pire cycle coûte 2 unités. Espérance : −2,70 % du misé.',
 pro:['Risque par cycle limité à 2 unités','Sécurise un gain dès le 3e coup'],con:['Les cycles complets sont rares'],
 verdict:'Une progression positive prudente.'},
{id:'jamesbond',g:'r',fam:'Couverture',risk:3,n:'James Bond',sim:'jamesbond',
 sum:'Une combinaison fixe de 20 unités qui couvre 25 numéros : 14 sur Passe, 5 sur le sixain 13-18 et 1 sur le zéro.',
 steps:['Misez 14 unités sur 19-36 (Passe).','Misez 5 unités sur le sixain 13-14-15-16-17-18.','Misez 1 unité en plein sur le 0.','Résultats : 19-36 → +8 ; 13-18 → +10 ; 0 → +16 ; 1-12 → −20.','Répétez la même combinaison à chaque tour.'],
 math:'Probabilité de gagner un tour : 25/37 ≈ 67,6 %. Une perte (12/37) coûte 20 unités. Espérance : (18×8 + 6×10 + 16 − 12×20)/37 = −0,54 unité par tour, soit −2,70 % de 20.',
 pro:['Gagne deux tours sur trois','Facile à mémoriser'],con:['Grosse mise par tour (20 unités)','Une perte efface 2 à 3 gains'],
 verdict:'Fréquence de gain élevée, espérance identique.'},
{id:'voisins',g:'r',fam:'Annonce',risk:2,n:'Voisins du zéro',sim:'voisins',
 sum:'Une annonce de 9 jetons qui couvre les 17 numéros voisins du zéro sur le cylindre, de 22 à 25.',
 steps:['Annoncez « voisins du zéro » ou placez 9 jetons.','2 jetons sur la transversale 0-2-3.','1 jeton sur chaque cheval : 4-7, 12-15, 18-21, 19-22, 32-35.','2 jetons sur le carré 25-26-28-29.','Le secteur couvre 17 numéros sur 37 (46 %).'],
 math:'Gain net : +15 jetons sur 0, 2 ou 3 ; +9 sur les 14 autres numéros du secteur ; −9 sinon. Espérance : (3×15 + 14×9 − 20×9)/37 = −9/37 jeton par tour (−2,70 %).',
 pro:['Couvre un secteur entier du cylindre','Fréquence de gain proche d’une chance simple'],con:['Aucun avantage : le cylindre est aléatoire'],
 verdict:'Élégante, mais neutre mathématiquement.'},
{id:'tiers',g:'r',fam:'Annonce',risk:2,n:'Tiers du cylindre',sim:'tiers',
 sum:'Six chevaux couvrant les 12 numéros opposés au zéro sur le cylindre, de 27 à 33.',
 steps:['Placez 6 jetons à cheval : 5-8, 10-11, 13-16, 23-24, 27-30, 33-36.','Chaque numéro couvert rapporte 17 − 5 = +12 jetons nets.','Sinon vous perdez 6 jetons.'],
 math:'Probabilité 12/37 ≈ 32,4 %. Espérance : (12×12 − 25×6)/37 = −6/37 jeton par tour (−2,70 %).',
 pro:['Gain net régulier de +12'],con:['Perd deux tours sur trois'],verdict:'Équivalent à une douzaine répartie sur le cylindre.'},
{id:'orphelins',g:'r',fam:'Annonce',risk:2,n:'Orphelins',sim:'orphelins',
 sum:'Les 8 numéros entre voisins et tiers : 1 plein et 4 chevaux, soit 5 jetons.',
 steps:['1 jeton plein sur le 1.','1 jeton sur chaque cheval : 6-9, 14-17, 17-20, 31-34.','Le 1 et le 17 (couvert deux fois) rapportent +31 ; les 6 autres numéros +13 ; sinon −5.'],
 math:'Probabilité 8/37 ≈ 21,6 %. Espérance : (2×31 + 6×13 − 29×5)/37 = −5/37 jeton par tour (−2,70 %).',
 pro:['Petite mise, gains variés'],con:['Gagne environ une fois sur cinq'],verdict:'Neutre : même espérance que tout le reste.'},
{id:'zero',g:'r',fam:'Annonce',risk:3,n:'Jeu zéro',sim:'zero',
 sum:'Petite annonce de 4 jetons sur les 7 numéros les plus proches du zéro : 12, 35, 3, 26, 0, 32, 15.',
 steps:['Cheval 0-3, cheval 12-15, plein 26, cheval 32-35.','Le 26 rapporte +32 jetons ; un numéro d’un cheval +14.','Sinon −4 jetons.'],
 math:'Probabilité 7/37 ≈ 18,9 %. Espérance : (32 + 6×14 − 30×4)/37 = −4/37 jeton (−2,70 %).',
 pro:['Mise faible'],con:['Volatilité élevée'],verdict:'Neutre.'},
{id:'douzaines',g:'r',fam:'Couverture et progression',risk:5,n:'Martingale des deux douzaines',sim:'douzaines',
 sum:'Couvrir deux douzaines (24 numéros) et tripler les mises après chaque perte.',
 steps:['Misez 1 unité sur chacune des deux douzaines qui ne sont pas sorties au dernier tour.','Gain (24/37 ≈ 65 %) : +1 unité, revenez à 1.','Perte : multipliez les deux mises par 3 (3, 9, 27, 81).','Une perte au palier 81 réinitialise la progression : la série a coûté 2 + 6 + 18 + 54 + 162 = 242 unités.'],
 math:'+1 unité dans 65 % des coups, mais cinq pertes d’affilée ((13/37)⁵ ≈ 0,53 %) coûtent 242 unités. Espérance : −2,70 % du misé.',
 pro:['Gagne presque toujours sur une courte session'],con:['Krach rare et violent','Exige une bankroll énorme'],verdict:'Une martingale déguisée.'},
{id:'finales',g:'r',fam:'Numéros pleins',risk:4,n:'Finales en plein',sim:'finales',
 sum:'Jouer en plein tous les numéros qui finissent par le même chiffre, par exemple la finale 7 : 7, 17, 27.',
 steps:['Choisissez une finale (0 à 6 : 4 numéros ; 7 à 9 : 3 numéros).','Placez 1 jeton plein sur chaque numéro de la finale.','Finale 7 : gain +33 ou perte −3 jetons.'],
 math:'Probabilité 3/37 ≈ 8,1 %, gain +33, sinon −3. Volatilité élevée, espérance −2,70 %.',
 pro:['Gros gains ponctuels'],con:['Longues séries de pertes'],verdict:'Volatil et neutre.'},
{id:'andrucci',g:'r',fam:'Analyse de l’historique',risk:4,n:'Andrucci (numéros chauds)',sim:'andrucci',
 sum:'Observer les 37 derniers tours et jouer en plein le numéro le plus sorti, en supposant un biais du cylindre.',
 steps:['Relevez au moins 37 tours (le panneau de statistiques le fait pour vous).','Repérez le numéro le plus fréquent.','Misez 1 unité en plein dessus pendant une durée limitée (par exemple 30 tours).','Changez de numéro si un autre devient plus chaud.'],
 math:'Sur un cylindre équilibré, le numéro le plus sorti en 37 tours garde 1 chance sur 37 au tour suivant. 37 tours sont bien trop peu pour détecter un biais (voir le test du χ²).',
 pro:['Exploiterait un vrai biais mécanique, s’il existait'],con:['Les biais sont détectés et corrigés par les casinos','Volatilité du plein'],verdict:'Sur un cylindre sain : du hasard pur.'},
{id:'retard',g:'r',fam:'Sophisme du joueur',risk:5,n:'Chasse aux retards',sim:'retard',ex:[2,4,6,8,10,13,15,1,24,26,3,11],
 sum:'Attendre une série (par exemple 5 noirs) puis miser sur la couleur opposée en doublant, en croyant qu’elle est « due ».',
 steps:['Observez sans miser jusqu’à 5 résultats identiques d’affilée.','Misez 1 unité sur l’autre couleur.','En cas de perte, doublez (jusqu’à 6 fois).','Après un gain, recommencez à observer.'],
 math:'P(rouge après 5 noirs) = 18/37, exactement comme avant. Attendre ne change rien : c’est une martingale qui joue moins souvent. Espérance : −2,70 % du misé.',
 pro:['Joue peu de tours'],con:['Repose sur une erreur de raisonnement','Mêmes krachs que la martingale'],verdict:'Le cylindre n’a pas de mémoire.'},
{id:'bold',g:'r',fam:'Mise optimale pour un objectif',risk:5,n:'Bold play (tout ou rien)',sim:'bold',
 sum:'Pour atteindre un objectif dans un jeu défavorable, miser le maximum nécessaire en un minimum de coups.',
 steps:['Fixez un objectif (par exemple doubler la bankroll).','Misez ce qu’il manque pour l’atteindre, ou toute la bankroll si c’est moins.','Arrêtez dès que l’objectif est atteint ou la bankroll perdue.'],
 math:'Théorème de Dubins et Savage : c’est la stratégie qui maximise la probabilité d’atteindre l’objectif. Doubler en un coup sur rouge : 48,6 %. En jouant 1 % de la bankroll par coup : environ 0,45 %.',
 pro:['Probabilité maximale d’atteindre l’objectif','Exposition minimale à l’avantage de la maison'],con:['Aucune durée de jeu','Tout peut être perdu en un coup'],verdict:'Contre-intuitif mais prouvé : si l’on veut un objectif, il faut jouer gros et court.'},
{id:'biais',g:'r',fam:'Analyse physique',risk:3,n:'Recherche de biais du cylindre',sim:null,
 sum:'Relever des milliers de tours pour trouver un cylindre mécaniquement défectueux, comme Joseph Jagger à Monte-Carlo en 1873.',
 steps:['Relevez les résultats d’une même table, sur des milliers de tours.','Calculez le χ² et la fréquence de chaque numéro (onglet Roulette, panneau χ²).','Un numéro n’est suspect qu’au-delà de 3 écarts-types sur un grand échantillon.','Si un biais est confirmé, misez en proportion de l’avantage réel (critère de Kelly).'],
 math:'Pour qu’un plein soit rentable, il doit sortir plus d’une fois sur 36 au lieu d’une sur 37 (+2,8 %). Confirmer un tel écart à 3 écarts-types demande environ 400 000 tours. Les cylindres modernes sont contrôlés, et une roulette électronique ne peut pas être biaisée ainsi.',
 pro:['La seule approche qui a historiquement battu la roulette'],con:['Quasi impossible aujourd’hui'],verdict:'Historique, mais obsolète.'},
{id:'kelly',g:'m',fam:'Gestion de bankroll',risk:1,n:'Critère de Kelly',sim:'bjkelly',
 sum:'La mise qui maximise la croissance à long terme du capital : une fraction de la bankroll proportionnelle à l’avantage.',
 steps:['Calculez votre avantage e (positif seulement au blackjack en comptant).','Fraction à miser : f* = e / σ² (≈ e / 1,33 au blackjack).','Mise = f* × bankroll ; recalculez après chaque main.','Jouez ½ Kelly pour diviser la volatilité par deux en ne perdant qu’un quart de la croissance.','Si e ≤ 0 (toute la roulette, blackjack à TC bas) : mise minimale ou aucune mise.','Dans le Labo, « Kelly ½ (Hi-Lo) » mise ½ × bankroll × e / 1,33 avec e = −avantage maison + 0,5 % × TC, et la mise minimale quand e ≤ 0.'],
 math:'Roulette : f* < 0 sur toutes les mises, Kelly dit de ne pas jouer. Blackjack à TC +4 avec 0,5 % d’avantage maison : e ≈ 1,5 %, f* ≈ 1,1 % de la bankroll.',
 pro:['Croissance optimale prouvée','Ne mène jamais à la ruine en théorie'],con:['Inapplicable quand l’avantage est négatif','Très volatil en Kelly plein'],verdict:'L’outil des joueurs professionnels, inutile à la roulette.'},
{id:'stoploss',g:'m',fam:'Gestion de bankroll',risk:1,n:'Stop-loss, stop-win et unité',sim:'flat',
 sum:'Des règles d’arrêt et une unité adaptée ne changent pas l’espérance, mais contrôlent la durée de jeu et la pire perte.',
 steps:['Budget de session = l’argent que vous acceptez de perdre entièrement.','Unité = 1 à 2 % du budget pour une longue session, 5 % pour une courte.','Stop-loss : arrêtez à −50 % du budget, sans exception.','Stop-win : arrêtez à +30 à +50 % ; mettez de côté la moitié de tout gain.','Limitez la durée : la perte attendue est proportionnelle au nombre de mises.'],
 math:'Le théorème d’arrêt optimal garantit qu’aucune règle d’arrêt n’améliore l’espérance ; elles changent seulement la forme de la distribution des résultats. Testez-les avec les champs stop-loss et objectif du Labo.',
 pro:['Protège le budget','Évite de « se refaire »'],con:['Ne crée aucun avantage'],verdict:'Indispensable, quelle que soit la stratégie.'},
{id:'partage',g:'m',fam:'Règles du jeu',risk:1,n:'La partage et la prison',sim:'flat',
 sum:'Quand le zéro sort, les mises sur chances simples sont divisées par deux (partage) ou « emprisonnées » pour le tour suivant.',
 steps:['Vérifiez si la table applique la règle du zéro (fréquent en France sur la roulette française, plus rare sur l’anglaise).','Privilégiez les chances simples sur ces tables.','Cochez « La partage » à la table ou dans le Labo pour mesurer l’effet.'],
 math:'L’avantage de la maison sur les chances simples passe de 2,70 % à 1,35 % : la perte attendue est divisée par deux, à jeu égal.',
 pro:['Divise la perte attendue par deux'],con:['Uniquement sur les chances simples'],verdict:'La meilleure « stratégie » de roulette : choisir la bonne table.'},
{id:'bjbase',g:'b',fam:'Décisions optimales',risk:1,n:'Stratégie de base',sim:'bjbase',extra:'chart',
 sum:'La décision mathématiquement optimale pour chaque main, selon votre total et la carte visible du croupier. Elle ramène l’avantage de la maison à environ 0,3 à 0,6 %.',
 steps:['Identifiez votre main : dure (aucun As compté 11), souple (un As compté 11) ou paire.','Repérez la carte visible du croupier (2 à As).','Lisez la case du tableau : T tirer, R rester, D doubler, P séparer, A abandonner.','Entraînez-vous à la table avec le conseil masqué : le jeu signale chaque écart.','Retenez d’abord les règles clés : toujours séparer As et 8, jamais les 10 ni les 5 ; rester sur 13 à 16 contre 2 à 6 ; rester sur 12 contre 4 à 6.'],
 math:'Calculée par énumération exhaustive (Baldwin et coll. en 1956, puis Thorp). Jouer « au feeling » coûte typiquement 2 à 5 % de plus. Le tableau ci-dessous suit les règles choisies dans l’onglet Blackjack.',
 pro:['Divise l’avantage de la maison par 5 à 10','Aucun matériel, totalement légale'],con:['Reste légèrement perdante sans comptage'],verdict:'Le socle obligatoire de toute stratégie de blackjack.'},
{id:'bjcarte',g:'b',fam:'Décisions optimales',risk:1,n:'Carte de stratégie 6 jeux (S17 / H17)',sim:'bjbase',extra:'carte',
 sum:'La carte de poche des joueurs : la stratégie de base pour 6 jeux, double après séparation, sans abandon, en version « le croupier reste sur 17 souple » et « le croupier tire sur 17 souple ». Seules 3 cases changent entre les deux.',
 steps:['Avant de vous asseoir, lisez la règle imprimée sur le tapis : « reste sur tous les 17 » (S17) ou « tire sur 17 souple » (H17). Prenez la carte correspondante.','Classez votre main : paire, main souple (un As compté 11) ou main dure.','Croisez la ligne de votre main avec la colonne de la carte visible du croupier.','D : doublez, ou tirez si le double n’est plus permis. Dr : doublez, ou restez si le double n’est plus permis.','En H17, retenez les 3 changements : 11 contre As on double, A,7 contre 2 et A,8 contre 6 on double (sinon on reste).','Entraînez-vous à la table avec la carte ouverte : la case de votre main s’y allume à chaque décision.'],
 math:'Chaque case est la décision d’espérance maximale pour un sabot de 6 jeux, calculée par analyse combinatoire. Le moteur du jeu produit exactement cette carte pour ces règles, vérifiée case par case. Le passage de S17 à H17 coûte au joueur environ 0,2 point d’avantage, même en jouant parfaitement.',
 pro:['Se lit en quelques secondes, tolérée dans la plupart des casinos','Les deux variantes de table courantes en un coup d’œil'],con:['Ne vaut que pour ces règles : avec l’abandon ou un autre nombre de jeux, quelques cases changent','Reste légèrement perdante sans comptage'],
 verdict:'La meilleure façon d’apprendre la stratégie de base : jouez avec la carte, puis sans, jusqu’à ne plus faire d’écart.'},
{id:'bjhilo',g:'b',fam:'Comptage de cartes',risk:2,n:'Comptage Hi-Lo',sim:'bjhilo',extra:'count',
 sum:'Suivre le rapport entre petites et grosses cartes restantes, et miser davantage quand le sabot est riche en 10 et en As.',
 steps:['Comptez +1 pour chaque 2, 3, 4, 5, 6 ; 0 pour 7, 8, 9 ; −1 pour chaque 10, figure ou As.','Le total depuis le mélange est le running count (RC).','Divisez par le nombre de jeux restants : true count (TC) = RC / jeux restants.','Misez 1 unité si TC < 2, puis 2, 4, 6 et 8 unités à TC 2, 3, 4 et 5 ou plus.','Prenez l’assurance seulement si TC ≥ +3.','Affichez le comptage à la table pour vous vérifier.'],
 math:'Chaque point de TC vaut environ +0,5 % pour le joueur. Avec un écart de 1 à 8 sur 6 jeux à 75 % de pénétration, l’avantage global se situe vers +0,2 à +0,5 % du total misé (mesurez-le dans le Labo). Compter est légal, mais un casino peut refuser un joueur.',
 pro:['Avantage réel et prouvé','Fonctionne de tête'],con:['Gain faible, variance énorme','Écarts de mise repérables par le casino'],verdict:'La seule méthode grand public qui renverse l’avantage.'},
{id:'bji18',g:'b',fam:'Comptage : écarts de jeu',risk:2,n:'Illustrious 18 et Fab 4',sim:'bji18',
 sum:'Les 18 écarts à la stratégie de base qui apportent l’essentiel du gain lié au jeu des mains, plus 4 abandons.',
 steps:['Assurance : la prendre si TC ≥ +3 (l’écart le plus rentable).','16 contre 10 : rester si TC ≥ 0. 15 contre 10 : rester si TC ≥ +4.','10-10 contre 5 : séparer si TC ≥ +5 ; contre 6 : si TC ≥ +4.','Doubler 10 contre 10 et 10 contre As si TC ≥ +4 ; 11 contre As si TC ≥ +1 ; 9 contre 2 si TC ≥ +1 ; 9 contre 7 si TC ≥ +3.','Rester sur 12 contre 2 si TC ≥ +3, sur 12 contre 3 si TC ≥ +2, sur 16 contre 9 si TC ≥ +5.','Tirer quand le TC baisse : 12 contre 4 si TC < 0 ; 12 contre 5 si TC ≤ −2 ; 12 contre 6 et 13 contre 2 si TC ≤ −1 ; 13 contre 3 si TC ≤ −2.','Fab 4 (abandon) : 14 contre 10 si TC ≥ +3 ; 15 contre 10 si TC ≥ 0 ; 15 contre 9 si TC ≥ +2 ; 15 contre As si TC ≥ +1.'],
 math:'Liste popularisée par Don Schlesinger (Blackjack Attack). Ces quelques indices captent l’essentiel du gain possible des écarts de jeu, pour un effort de mémoire raisonnable.',
 pro:['Gain supplémentaire mesurable','Seulement 22 indices à retenir'],con:['Exige un true count exact'],verdict:'Le complément naturel du Hi-Lo.'},
{id:'bjko',g:'b',fam:'Comptage non équilibré',risk:2,n:'Knock-Out (KO)',sim:'bjko',
 sum:'Comme le Hi-Lo mais le 7 compte +1 : plus besoin de convertir en true count.',
 steps:['+1 pour 2 à 7, 0 pour 8 et 9, −1 pour 10 et As.','Départ du compte : 4 − 4 × nombre de jeux (−20 avec 6 jeux).','Au-dessus du compte clé (environ −4 avec 6 jeux), l’avantage devient favorable : augmentez la mise.','Au pivot (+4), misez le maximum.','Assurance si le compte atteint +3.'],
 math:'Créé par Vancura et Fuchs (Knock-Out Blackjack, 1998). Un peu moins précis que le Hi-Lo pour les écarts de jeu, mais bien plus simple en conditions réelles.',
 pro:['Pas de division mentale'],con:['Moins efficace pour les écarts de jeu'],verdict:'Le meilleur rapport simplicité / efficacité.'},
{id:'bjomega',g:'b',fam:'Comptage de niveau 2',risk:2,n:'Omega II',sim:'bjomega',extra:'count',
 sum:'Système équilibré de niveau 2 de Bryce Carlson : plus précis que le Hi-Lo, avec un compte annexe des As.',
 steps:['+1 pour 2, 3 et 7 ; +2 pour 4, 5 et 6 ; 0 pour 8 et As ; −1 pour 9 ; −2 pour 10 et figures.','Tenez à part le nombre d’As sortis (compte annexe) : l’As vaut 0 dans le compte principal.','True count = running count / jeux restants. Les valeurs étant environ doublées, un TC Omega de +4 correspond à peu près à un TC Hi-Lo de +2.','Mise : 1 unité sous TC +4, puis 2, 4, 6 et 8 unités à TC +4, +6, +8 et +10.','Ajustez avec le compte annexe : un excès d’As restants justifie une mise plus forte.'],
 math:'Corrélation de mise ≈ 0,92, efficacité de jeu ≈ 0,67, meilleure que le Hi-Lo pour les écarts de jeu. Dans le Labo, la rampe utilise TC / 2, sans compte annexe des As ni écarts de jeu : c’est une approximation qui sous-estime le système.',
 pro:['Plus précis pour jouer les mains','Équilibré : true count direct'],con:['Deux comptes à tenir','Gain marginal faible face à un Hi-Lo parfait'],verdict:'Pour joueurs déjà parfaits au Hi-Lo.'},
{id:'bjzen',g:'b',fam:'Comptage de niveau 2',risk:2,n:'Zen Count',sim:'bjzen',extra:'count',
 sum:'Système équilibré de niveau 2 présenté par Arnold Snyder (Blackbelt in Blackjack) : l’As compte −1, donc pas de compte annexe.',
 steps:['+1 pour 2, 3 et 7 ; +2 pour 4, 5 et 6 ; 0 pour 8 et 9 ; −1 pour l’As ; −2 pour 10 et figures.','Running count depuis le mélange, puis true count = RC / jeux restants.','Un TC Zen de +4 correspond à peu près à un TC Hi-Lo de +2.','Mise : 1 unité sous TC +4, puis 2, 4, 6 et 8 unités à TC +4, +6, +8 et +10.'],
 math:'Corrélation de mise ≈ 0,96, efficacité de jeu ≈ 0,63. Dans le Labo, la rampe utilise TC / 2 sans écarts de jeu : approximation prudente du système réel.',
 pro:['Très bonne corrélation de mise','Un seul compte'],con:['Valeurs à deux niveaux, plus lentes à additionner'],verdict:'Un excellent compromis entre précision et effort.'},
{id:'bjsys',g:'b',fam:'Comptage',risk:2,n:'Autres systèmes de comptage',sim:null,extra:'count',
 sum:'Hi-Opt I et II, Omega II, Zen, Wong Halves, Red Seven : plus précis mais plus difficiles à tenir.',
 steps:['Choisissez un système dans le tableau ci-dessous.','Maîtrisez d’abord le Hi-Lo : la différence de gain entre systèmes est faible.','Les systèmes de niveau 2 ou 3 demandent souvent un compte annexe des As pour la mise.','Entraînez-vous à compter un jeu complet en moins de 25 secondes.'],
 math:'BC (corrélation de mise) et PE (efficacité de jeu) : valeurs approximatives publiées (Griffin, Wong). Plus le niveau est élevé, plus les erreurs de comptage coûtent cher.',
 pro:['Gains marginaux supplémentaires'],con:['Charge mentale nettement plus forte'],verdict:'Rarement utile face à un Hi-Lo parfaitement maîtrisé.'},
{id:'bjwong',g:'b',fam:'Comptage et sélection de table',risk:2,n:'Wonging (jeu à l’affût)',sim:'bjwong',
 sum:'Compter une table sans jouer, n’entrer que lorsque le true count devient favorable, puis partir quand il retombe.',
 steps:['Observez une table en comptant, sans miser.','Entrez dès que TC ≥ +1.','Misez selon l’écart Hi-Lo et appliquez les écarts de jeu.','Quittez la table dès que le TC redescend sous +1, ou au mélange.'],
 math:'Élimine la plupart des mains jouées en désavantage : l’avantage par unité misée dépasse souvent +1 %. Technique de Stanford Wong, souvent contrée par la règle « pas d’entrée en cours de sabot ».',
 pro:['Meilleur avantage par main jouée'],con:['Très repérable','Peu de mains jouées par heure'],verdict:'Redoutable quand le casino le permet.'},
{id:'bjmimic',g:'b',fam:'Erreur classique',risk:3,n:'Imiter le croupier',sim:'bjmimic',
 sum:'Tirer jusqu’à 17 comme le croupier, sans jamais doubler ni séparer.',
 steps:['Tirez tant que votre total est inférieur à 17.','Restez à 17 ou plus.','Ne doublez pas, ne séparez pas.'],
 math:'Le joueur saute en premier et perd même si le croupier saute ensuite. L’avantage de la maison monte autour de 5,5 %, à peine compensé par le paiement 3:2 du blackjack.',
 pro:['Aucune mémorisation'],con:['Environ 10 fois plus coûteux que la stratégie de base'],verdict:'À éviter : la démonstration de l’utilité de la stratégie de base.'},
{id:'bjnobust',g:'b',fam:'Erreur classique',risk:3,n:'Ne jamais sauter',sim:'bjnobust',
 sum:'Rester dès 12 en main dure pour ne jamais dépasser 21.',
 steps:['Main dure de 12 ou plus : restez.','Main souple : tirez jusqu’à 18.','Pas de double ni de séparation.'],
 math:'Laisse trop souvent le croupier gagner avec 17 à 21. Avantage de la maison de l’ordre de 4 à 6 % selon les variantes.',
 pro:['Jamais de main sautée'],con:['Perd beaucoup contre les cartes fortes du croupier'],verdict:'Une fausse prudence très coûteuse.'},
{id:'bjins',g:'b',fam:'Pari annexe',risk:2,n:'Assurance systématique',sim:'bjins',
 sum:'Prendre l’assurance (ou « even money ») chaque fois que le croupier montre un As.',
 steps:['Quand le croupier montre un As, payez la moitié de votre mise en assurance.','Si le croupier a blackjack, l’assurance paie 2 pour 1.','Sinon l’assurance est perdue et la main continue.'],
 math:'Rentable seulement si plus d’un tiers des cartes restantes valent 10. Sabot neuf : 30,8 %, soit une espérance de −7,7 % sur l’assurance. Ne la prenez qu’à TC ≥ +3.',
 pro:['Réduit la variance d’une main'],con:['Pari perdant sans comptage'],verdict:'Refusez-la, sauf en comptant.'},
{id:'bjmart',g:'b',fam:'Progression négative',risk:5,n:'Martingale au blackjack',sim:'bjmart',
 sum:'Doubler la mise après chaque main perdue. Les doubles et séparations rendent les montants encore plus volatils.',
 steps:['Jouez la stratégie de base avec 1 unité.','Après une main perdue, doublez ; après une égalité, gardez la mise.','Après un gain, revenez à 1 unité.','Prévoyez qu’un double ou une séparation en fin de progression demande encore plus de capital.'],
 math:'L’espérance par unité misée reste celle de la stratégie de base (environ −0,5 %), mais la ruine rare est très lourde, comme à la roulette.',
 pro:['Petits gains fréquents'],con:['Krachs inévitables'],verdict:'Même défaut qu’à la roulette.'},
{id:'bjparoli',g:'b',fam:'Progression positive',risk:2,n:'Paroli au blackjack',sim:'bjparoli',
 sum:'Doubler après un gain, jusqu’à 3 gains d’affilée, avec la stratégie de base.',
 steps:['1 unité, stratégie de base.','Gain : doublez (2, puis 4 unités).','Après 3 gains ou toute perte : revenez à 1.'],
 math:'Un blackjack payé 3:2 ou un double gagné accélère la progression. Espérance par unité misée inchangée.',
 pro:['Risque borné'],con:['Aucun avantage'],verdict:'Raisonnable pour varier les sessions.'},
{id:'bj1326',g:'b',fam:'Progression positive',risk:2,n:'1-3-2-6 au blackjack',sim:'bj1326',
 sum:'Le cycle 1-3-2-6 appliqué aux mains gagnées.',
 steps:['Misez 1, puis 3, 2 et 6 unités après chaque gain.','Revenez à 1 après le 4e gain ou à la première perte.','Les égalités ne font pas avancer le cycle.'],
 math:'Même logique qu’à la roulette : risque par cycle limité, espérance celle de la stratégie de base.',
 pro:['Gain sécurisé en cours de cycle'],con:['Cycles complets rares'],verdict:'Prudent.'},
{id:'bjdal',g:'b',fam:'Progression négative douce',risk:3,n:'D’Alembert au blackjack',sim:'bjdal',
 sum:'+1 unité après une perte, −1 après un gain, avec la stratégie de base.',
 steps:['Commencez à 1 unité.','Perte : +1 unité ; gain : −1 unité (minimum 1).','Plafonnez la mise (par exemple 10 unités).'],
 math:'Le blackjack a environ 42 % de mains gagnées, 49 % de perdues et 9 % d’égalités : la mise dérive vers le haut. Espérance inchangée.',
 pro:['Progression douce'],con:['Dérive à la hausse'],verdict:'Neutre en espérance.'},
{id:'bjoscar',g:'b',fam:'Progression positive',risk:3,n:'Oscar’s Grind au blackjack',sim:'bjoscar',
 sum:'Viser +1 unité par séquence en n’augmentant qu’après un gain.',
 steps:['1 unité, stratégie de base.','Perte : même mise.','Gain : +1 unité, sans dépasser ce qu’il faut pour finir à +1.','Séquence à +1 : recommencez.'],
 math:'Les blackjacks 3:2 et les doubles bouclent certaines séquences plus vite. Espérance inchangée.',
 pro:['Courbe lissée'],con:['Séquences longues possibles'],verdict:'Neutre en espérance.'},
{id:'bjtrack',g:'b',fam:'Techniques avancées',risk:3,n:'Shuffle tracking et séquençage des As',sim:null,
 sum:'Suivre des paquets de cartes riches en 10 ou en As à travers un mélange manuel imparfait.',
 steps:['Repérez dans la défausse les zones riches en grosses cartes.','Suivez leur position pendant le mélange manuel.','Coupez pour placer ce paquet en jeu et augmentez les mises quand il arrive.','Séquençage des As : mémorisez la carte qui précède un As pour anticiper sa sortie.'],
 math:'Gains potentiels supérieurs au comptage, mais exige un mélange manuel prévisible : inopérant avec les mélangeurs automatiques et en ligne.',
 pro:['Avantage parfois élevé'],con:['Très difficile','Presque impossible aujourd’hui'],verdict:'Réservé aux experts, sur des tables devenues rares.'},
{id:'bjteam',g:'b',fam:'Comptage en équipe',risk:2,n:'Jeu en équipe (Big Player)',sim:null,
 sum:'Des compteurs misent le minimum sur plusieurs tables et appellent un « gros joueur » quand le compte est élevé.',
 steps:['Les éclaireurs comptent chaque table en misant le minimum.','Quand le TC est favorable, un signal discret appelle le Big Player.','Le Big Player mise gros sans jamais miser petit : aucun écart de mise visible.','La bankroll est commune, ce qui réduit le risque de ruine de chacun.'],
 math:'Popularisé par Ken Uston, puis par l’équipe du MIT. Augmente le volume joué en avantage et mutualise la variance.',
 pro:['Plus d’heures jouées en avantage','Discrétion des écarts de mise'],con:['Organisation lourde','Confiance indispensable'],verdict:'La version industrielle du comptage.'}
];
const COUNTS=[
 ['Hi-Lo',[1,1,1,1,1,0,0,0,-1,-1],'Équilibré, niveau 1','0,97','0,51'],
 ['KO',[1,1,1,1,1,1,0,0,-1,-1],'Non équilibré, niveau 1','0,98','0,55'],
 ['Hi-Opt I',[0,1,1,1,1,0,0,0,-1,0],'Équilibré, niveau 1','0,88','0,61'],
 ['Hi-Opt II',[1,1,2,2,1,1,0,0,-2,0],'Équilibré, niveau 2','0,91','0,67'],
 ['Omega II',[1,1,2,2,2,1,0,-1,-2,0],'Équilibré, niveau 2','0,92','0,67'],
 ['Zen',[1,1,2,2,2,1,0,0,-2,-1],'Équilibré, niveau 2','0,96','0,63'],
 ['Wong Halves',[0.5,1,1,1.5,1,0.5,0,-0.5,-1,-1],'Équilibré, niveau 3','0,99','0,56'],
 ['Red Seven',[1,1,1,1,1,'½',0,0,-1,-1],'Non équilibré (7 rouges +1)','0,98','0,54']];

/* ---------- effet sur l'espérance ---------- */
const EVSAME=['flat','martingale','grande','paroli','dalembert','contredal','fibonacci','labouchere','contrelab','oscar','s1326','jamesbond','voisins','tiers','orphelins','zero','douzaines','finales','andrucci','retard','bold','stoploss','bjmart','bjparoli','bj1326','bjdal','bjoscar'];
const EVMAP={partage:'better',bjbase:'better',bjcarte:'better',bjhilo:'better',bji18:'better',bjko:'better',bjomega:'better',bjzen:'better',bjsys:'better',bjwong:'better',bjtrack:'better',bjteam:'better',
  bjmimic:'worse',bjnobust:'worse',bjins:'worse',kelly:'size',biais:'cond'};EVSAME.forEach(i=>EVMAP[i]='same');
TUTOS.forEach(t=>{t.ev=EVMAP[t.id]||'same'});
const EVLAB={same:['Ne change pas l’espérance','evs'],better:['Améliore l’espérance','evb'],worse:['Dégrade l’espérance','evw'],size:['Ne change pas l’avantage, optimise la mise','evz'],cond:['Utile seulement si un biais réel existe','evz']};
const EVSHORT={same:'Inchangée',better:'Améliorée',worse:'Dégradée',size:'Avantage inchangé',cond:'Conditionnelle'};
function evText(t){if(t.ev==='same')return t.g==='b'?'Cette stratégie ne modifie pas l’espérance : la perte attendue par euro misé reste celle de la stratégie de base (environ 0,3 à 0,6 %). Elle change seulement la répartition des gains et des pertes.':'Cette stratégie ne modifie pas l’espérance : la perte attendue reste 2,70 % de chaque euro misé (1,35 % sur chances simples avec la partage), quel que soit l’ordre ou la taille des mises. C’est le théorème d’arrêt optimal.';
  if(t.ev==='better')return t.id==='partage'?'Choisir une table avec la partage divise réellement par deux la perte attendue sur les chances simples.':(t.id==='bjbase'||t.id==='bjcarte')?'Par rapport au jeu intuitif, la stratégie de base réduit réellement la perte attendue, sans toutefois la rendre positive.':'Cette technique déplace réellement l’avantage en faveur du joueur, à condition d’être appliquée sans erreur.';
  if(t.ev==='worse')return'Cette façon de jouer augmente la perte attendue par rapport à la stratégie de base.';
  if(t.ev==='size')return'Kelly ne crée aucun avantage : il dimensionne les mises quand un avantage existe déjà, et recommande de ne pas miser sinon.';
  return'Sur un cylindre équilibré, rien ne change. L’espérance ne devient positive que si un biais mécanique réel est démontré.'}
function evTagFor(id){const t=TUTOS.find(x=>x.sim===id&&x.g!=='m')||TUTOS.find(x=>x.sim===id);if(t)return t.ev;
  const c=(typeof customs==='function'?customs():[]).find(x=>'u:'+x.id===id);if(!c)return'same';
  if(c.game==='r')return'same';if(c.play==='mimic'||c.play==='nobust')return'worse';if(c.count&&c.count!=='none'||c.play==='dev')return'better';return'same'}

/* ---------- exercices interactifs ---------- */
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const PROG_R=new Set(['martingale','grande','paroli','dalembert','contredal','fibonacci','labouchere','contrelab','oscar','s1326','douzaines']);
const FIXED_R=new Set(['jamesbond','voisins','tiers','orphelins','zero','finales']);
const PROG_B=new Set(['bjmart','bjparoli','bj1326','bjdal','bjoscar']);
const CNT_EX={bjhilo:'hilo',bjwong:'hilo',bjko:'ko',bjomega:'omega',bjzen:'zen',bjtrack:'hilo',bjteam:'hilo'};
const CNTV={hilo:HILO,ko:KOV,omega:OMEGA,zen:ZEN},CNTN={hilo:'Hi-Lo',ko:'KO',omega:'Omega II',zen:'Zen'};
const ACTN={H:'Tirer',S:'Rester',D:'Doubler',P:'Séparer',R:'Abandonner'};
const rCard=()=>{const r=pick(['A','2','3','4','5','6','7','8','9','10','J','Q','K']);return{r,s:pick(['♠','♥','♦','♣']),v:r==='A'?11:isNaN(+r)?10:+r}};
const cardOf=v=>({r:v===11?'A':v===10?pick(['10','J','Q','K']):String(v),s:pick(['♠','♥','♦','♣']),v});
function exRows(rows,head){return`<div class="scroll"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`}
function compMinus(cs){const c=new Array(12).fill(0);for(let v=2;v<=9;v++)c[v]=24;c[10]=96;c[11]=24;for(const v of cs)c[v]--;return c}
function bjChoiceEx(mode,title,Rx,force){const R=Rx||BJ.rules;let up=rint(2,11);let pc;const k=Math.random();
  if(k<.2){const x=rint(2,11);pc=[x,x]}else if(k<.45)pc=[11,rint(2,9)];else{do{pc=[rint(2,10),rint(2,10)]}while(pc[0]===pc[1])}
  if(force){pc=force.pc;up=force.up}
  const o={dbl:true,split:pc[0]===pc[1],surr:R.surr&&!R.enhc},tc=mode==='dev'?rint(-3,6):0;
  const ans=decide(mode,pc,up,o,R,tc),r=bjEV(pc,up,compMinus([...pc,up]),R,o);
  const ch=['H','S','D'].concat(o.split?['P']:[],o.surr?['R']:[]);
  return{q:`<p>${title}</p><div class="row"><div><div class="note">Croupier</div><div class="cards">${cardHTML(cardOf(up))}</div></div><div><div class="note">Vous (${totTxt(pc.map(cardOf))})</div><div class="cards">${pc.map(v=>cardHTML(cardOf(v))).join('')}</div></div></div>${mode==='dev'?`<p>True count : <b>${sg(tc,0)}</b></p>`:''}`,
    kind:'choice',choices:ch.map(a=>({v:a,l:ACTN[a]})),ans,
    exp:`Bonne réponse : <b>${ACTN[ans]}</b>${mode==='dev'&&ans!==basic(pc,up,o,R)?` (la stratégie de base dirait ${ACTN[basic(pc,up,o,R)]} : l’écart s’applique à ce true count)`:''}. Espérances exactes pour 1 € : ${Object.entries(r.ev).filter(e=>e[1]!=null).map(([a,v])=>ACTN[a]+' '+sg(v*100,1)+' %').join(' · ')}.`}}
function exercise(t){if(t.g==='p')return pkExercise(t);const id=t.id,sim=t.sim;
  if(PROG_R.has(id)){const s=RSTRAT[id].make({unit:1,chance:'rouge'}),L=rint(3,6),hist=[],rows=[];
    for(let i=0;i<L;i++){const bets=s.bets({bank:1e6,hist}),n=Math.floor(Math.random()*37),net=resolveR(bets,n,false);
      rows.push(`<tr><td>${i+1}</td><td>${fm(bets.reduce((a,b)=>a+b.amt,0))}</td><td>${nbHTML(n)}</td><td class="${cls(net)}">${sg(net)}</td></tr>`);hist.push(n);s.after({net,num:n,bets})}
    const nb=s.bets({bank:1e6,hist}),ans=nb.reduce((a,b)=>a+b.amt,0);
    return{q:`<p>Unité = 1, mise ${id==='douzaines'?'sur deux douzaines':'sur rouge'}. Voici les premiers tours :</p>${exRows(rows,['Tour','Mise totale','Numéro','Résultat'])}<p>Combien misez-vous au total au tour suivant (en unités) ?</p>`,kind:'num',ans,tol:.01,
      exp:`Réponse : ${fm(ans)} unité(s)${nb.length>1?' : '+nb.map(b=>fm(b.amt)+' sur '+betDef(b.k).label).join(', '):''}.`}}
  if(FIXED_R.has(id)){const bets=RSTRAT[id].make({unit:1}).bets({hist:[]}),cov=[...new Set(bets.flatMap(b=>betDef(b.k).nums))];
    const n=Math.random()<.65?pick(cov):rint(0,36),ans=resolveR(bets,n,false);
    return{q:`<p>Mises de la stratégie, en unités : ${bets.map(b=>b.amt+' sur '+betDef(b.k).label).join(', ')}.</p><p>Le ${nbHTML(n)} sort. Quel est votre résultat net (en unités) ?</p>`,kind:'num',ans,tol:.01,
      exp:`Résultat net : ${sg(ans)} unités. ${bets.filter(b=>betDef(b.k).m[n]).map(b=>b.amt+' × '+betDef(b.k).pay+' gagnés sur '+betDef(b.k).label).join(', ')||'Aucune mise gagnante'} ; les autres mises sont perdues.`}}
  if(PROG_B.has(id)){const s=BSTRAT[id].make({unit:1}),L=rint(3,6),rows=[];
    for(let i=0;i<L;i++){const b=s.bet({tc:0,bank:1e6}),x=Math.random(),o=x<.43?1:x<.91?-1:0;s.after({net:o*b});rows.push(`<tr><td>${i+1}</td><td>${fm(b)}</td><td>${o>0?'Gagnée':o<0?'Perdue':'Égalité'}</td></tr>`)}
    const ans=s.bet({tc:0,bank:1e6});
    return{q:`<p>Unité = 1, stratégie de base. Voici les dernières mains :</p>${exRows(rows,['Main','Mise','Résultat'])}<p>Quelle est votre prochaine mise (en unités) ?</p>`,kind:'num',ans,tol:.01,exp:`Réponse : ${fm(ans)} unité(s).`}}
  if(CNT_EX[id]||id==='bjsys'){const sys=CNT_EX[id]||pick(['omega','zen']),cards=[...Array(rint(10,14))].map(rCard),ans=cards.reduce((a,c)=>a+CNTV[sys][c.v],0),dl=pick([1.5,2,2.5,3,4]);
    return{q:`<p>Système <b>${CNTN[sys]}</b>${sys==='ko'?' (partez de 0 pour l’exercice)':''}. Comptez ces cartes :</p><div class="cards">${cards.map(cardHTML).join('')}</div><p>Quel est le running count ?</p>`,kind:'num',ans,tol:.01,
      exp:`Running count : ${sg(ans,0)} (${cards.map(c=>c.r+' '+sg(CNTV[sys][c.v],0)).join(', ')}).${sys==='ko'?'':` Avec ${fm(dl,1)} jeux restants, le true count vaudrait ${sg(ans/dl,1)}.`}`}}
  if(id==='bjbase'||id==='bjmimic'||id==='bjnobust')return bjChoiceEx('basic','Quelle est la décision de la stratégie de base ?');
  if(id==='bjcarte'){const h17=Math.random()<.5,R=BSRULE(h17),f=Math.random()<.3?pick([{pc:[9,2],up:11},{pc:[11,7],up:2},{pc:[11,8],up:6},{pc:[11,7],up:pick([3,4,5,6])}]):null;
    return bjChoiceEx('basic',`Table ${h17?'<b>H17</b> (le croupier tire sur 17 souple)':'<b>S17</b> (le croupier reste sur 17 souple)'}, 6 jeux, sans abandon : que dit la carte ?`,R,f)}
  if(id==='bji18')return bjChoiceEx('dev','Quelle est la bonne décision, écarts Illustrious 18 et Fab 4 compris ?');
  if(id==='bjins'){const tc=rint(-2,6);return{q:`<p>Le croupier montre un As. Le true count Hi-Lo vaut <b>${sg(tc,0)}</b>. Prenez-vous l’assurance ?</p>`,kind:'choice',choices:[{v:'y',l:'Oui'},{v:'n',l:'Non'}],ans:tc>=3?'y':'n',
    exp:`L’assurance n’est rentable que si plus d’un tiers des cartes restantes valent 10, soit environ TC ≥ +3. Ici : ${tc>=3?'oui':'non'}.`}}
  if(id==='kelly'){const B=rint(10,60)*500,tc=rint(2,7),e=(-0.5+0.5*tc)/100,ans=B*e/1.33;
    return{q:`<p>Bankroll : ${fm(B)} €. Avantage maison : 0,5 %. True count : +${tc}. Quelle est la mise de Kelly complet (en €) ?</p>`,kind:'num',ans,tol:Math.max(2,ans*.04),
      exp:`e = −0,5 % + 0,5 % × ${tc} = ${fm(e*100,1)} %. f* = e / 1,33 = ${fm(e/1.33*100,2)} %. Mise = ${fm(ans,0)} € (½ Kelly : ${fm(ans/2,0)} €).`}}
  if(id==='andrucci'){let h,x;do{x=rint(0,36);h=[...Array(17)].map(()=>rint(0,36));h.push(x,x,x);h.sort(()=>Math.random()-.5)}while(h.some(n=>n!==x&&h.filter(m=>m===n).length>=3));
    return{q:`<p>Voici les derniers tours :</p><div class="row">${h.map(nbHTML).join('')}</div><p>Quel numéro la méthode Andrucci vous fait-elle jouer ?</p>`,kind:'num',ans:x,tol:0,exp:`Le ${x}, sorti 3 fois. Sa probabilité au prochain tour reste 1/37 ≈ 2,70 %.`}}
  if(id==='retard'){const k=rint(4,9);return{q:`<p>Le noir vient de sortir ${k} fois de suite. Quelle est la probabilité que le prochain numéro soit rouge ?</p>`,kind:'choice',
    choices:[{v:'a',l:'18/37 ≈ 48,6 %'},{v:'b',l:'Plus de 50 %'},{v:'c',l:`1 − (19/37)^${k}`}],ans:'a',exp:'Les tours sont indépendants : 18/37, exactement comme avant la série.'}}
  if(id==='bold'){const B=rint(2,9)*100,G=rint(B/100+1,16)*100;const ans=Math.min(B,G-B);
    return{q:`<p>Vous avez ${fm(B)} € et visez un solde de ${fm(G)} €. Combien misez-vous sur rouge selon le bold play ?</p>`,kind:'num',ans,tol:.01,exp:`Mise = min(bankroll, objectif − bankroll) = ${fm(ans)} €.`}}
  if(id==='flat'){const seq=[...Array(8)].map(()=>rint(0,36)),ans=seq.reduce((a,n)=>a+resolveR([{k:'rouge',amt:1}],n,false),0);
    return{q:`<p>1 unité sur rouge à chaque tour. Résultats :</p><div class="row">${seq.map(nbHTML).join('')}</div><p>Résultat net (en unités) ?</p>`,kind:'num',ans,tol:.01,exp:`${seq.filter(n=>REDS.has(n)).length} rouges gagnés, ${seq.filter(n=>!REDS.has(n)).length} perdus : ${sg(ans)}.`}}
  if(id==='stoploss'){const p=pick([1,2,4,5]),sl=pick([30,50]),ans=sl/p;
    return{q:`<p>Unité = ${p} % du budget, stop-loss à −${sl} %. En mise fixe, combien de pertes nettes avant d’atteindre le stop-loss ?</p>`,kind:'num',ans,tol:.01,exp:`${sl} / ${p} = ${fm(ans)} pertes nettes.`}}
  if(id==='partage'){const X=rint(1,10)*10,k=pick(['rouge','d2']),ans=k==='rouge'?-X/2:-X;
    return{q:`<p>Table avec la partage. Vous misez ${X} € sur ${k==='rouge'?'rouge':'la 2e douzaine'} et le 0 sort. Résultat net ?</p>`,kind:'num',ans,tol:.01,exp:k==='rouge'?`La partage rend la moitié des chances simples : ${sg(ans)} €.`:`La partage ne concerne que les chances simples : ${sg(ans)} €.`}}
  if(id==='biais'){const N=pick([3700,7400,18500]),O=Math.round(N/37*(1+pick([.05,.1,.15,.2]))),z=(O-N/37)/Math.sqrt(N/37*36/37);
    return{q:`<p>Sur ${fm(N,0)} tours, le 17 est sorti ${O} fois. De combien d’écarts-types s’écarte-t-il de l’attendu (1 décimale) ?</p>`,kind:'num',ans:z,tol:.15,
      exp:`Attendu N/37 = ${fm(N/37,0)}, σ = √(N·p·q) = ${fm(Math.sqrt(N/37*36/37),1)}. z = ${fm(z,2)}. ${z<3?'Pas assez pour conclure à un biais.':'Suspect : à confirmer sur un échantillon indépendant.'}`}}
  return null}
