/* ================= COURS DE PROBABILITÉS : explications détaillées « Comprendre » (2/2) ================= */
Object.assign(PWHY,{
/* ---------- NIVEAU 4 ---------- */
p31:[
 ['Espace probabilisé fini',{t:'pourquoi seulement deux règles',
  idee:'Toute la théorie repose sur deux règles de bon sens : <b>le tout vaut 1</b>, et <b>pour deux morceaux qui ne se chevauchent pas, on additionne</b>. Tout le reste en découle.',
  pk:'<p>C’est comme un budget : la somme totale est fixée (1), et si vous dépensez dans deux postes séparés, la dépense totale est la somme des deux. À partir de là, on démontre par exemple que P(Ā) = 1 − P(A) : A et Ā sont deux postes séparés qui forment le tout, donc P(A) + P(Ā) = 1.</p>',
  ret:'Axiomes : P(Ω) = 1 ; P(A ∪ B) = P(A) + P(B) si A et B sont disjoints.'}],
 ['Formule du crible pour trois événements',{t:'ajouter, retirer, rajouter',
  idee:'On additionne les trois zones, on retire les chevauchements deux à deux (comptés deux fois), puis on <b>rajoute</b> le centre, qu’on vient de retirer une fois de trop.',
  pk:'<p>Suivez une personne qui est dans les trois groupes A, B et C (le centre du dessin à trois cercles) :</p>'+pWl(['Dans P(A) + P(B) + P(C), elle est comptée <b>3 fois</b>.','Dans − P(A ∩ B) − P(A ∩ C) − P(B ∩ C), elle est retirée <b>3 fois</b>. Elle est maintenant comptée 0 fois : elle a disparu !','Le + P(A ∩ B ∩ C) la rajoute <b>1 fois</b>. Elle est comptée exactement une fois, comme il faut.'])+'<p>Une personne qui n’est que dans A et B : comptée 2 fois, retirée 1 fois (dans A ∩ B) : comptée 1 fois. ✔ Chaque personne finit comptée exactement une fois.</p>',
  ex:pWl(['Club de 100 joueurs : 45 roulette, 40 blackjack, 35 poker.','Additionner : 45 + 40 + 35 = 120 (plus que 100 : on compte des gens plusieurs fois).','Retirer les doubles : 15 (roulette + blackjack) + 10 (roulette + poker) + 12 (blackjack + poker) = 37. Il reste 83.','Rajouter les 5 qui jouent aux trois : 88 joueurs jouent à au moins un jeu ; 12 ne jouent à rien.']),
  ret:'Crible : + les simples, − les doubles, + les triples, − les quadruples…'}],
 ['au moins une rencontre',{t:'pourquoi 63 %, quel que soit le nombre de joueurs',
  idee:'Chaque joueur a 1 chance sur n de récupérer son manteau, et il y a n joueurs : en moyenne, <b>exactement une</b> personne récupère le sien, quel que soit n. D’où une probabilité qui se stabilise.',
  pk:'<p>Le nombre de « rencontres » a une moyenne de 1 (n joueurs × 1/n, par linéarité de l’espérance). Quand n est grand, chaque rencontre est rare et presque indépendante des autres : le nombre de rencontres suit à peu près une loi de Poisson de moyenne 1 (niveau 5). Or, pour une Poisson de moyenne 1, P(0) = e<sup>−1</sup> ≈ 36,8 %. Donc P(au moins une) ≈ 63,2 %.</p>',
  ex:pWl(['3 joueurs : sur les 6 façons de rendre les manteaux, 2 seulement ne rendent à personne le sien. P(aucune rencontre) = 2/6 ≈ 33,3 %.','5 joueurs : 44 façons sur 120, ≈ 36,7 %.','1 000 joueurs : ≈ 36,8 %. Le résultat ne bouge presque plus dès 6 joueurs.']),
  ret:'P(personne ne récupère son bien) → 1/e ≈ 36,8 %.'}]
],
p32:[
 ['∩ An) =',{t:'mettre le paquet à jour à chaque carte',
  idee:'On enchaîne les probabilités <b>sachant tout ce qui précède</b> : à chaque étape, on tient compte de ce qui vient de se passer.',
  ex:pWl(['Flop entièrement pique (3 cartes, sans rien savoir d’autre).','1re carte pique : 13 piques sur 52 → 13/52 = 25 %.','2e carte pique, <b>sachant</b> que la 1re l’était : il reste 12 piques sur 51 → 12/51 ≈ 23,5 %.','3e : 11 piques sur 50 → 22 %.','Produit : 0,25 × 0,235 × 0,22 ≈ <b>1,29 %</b>. Chaque facteur est une probabilité conditionnelle : c’est la formule des probabilités composées en chaîne.']),
  ret:'P(A₁ et A₂ et … ) = P(A₁) × P(A₂ sachant A₁) × P(A₃ sachant A₁ et A₂) × …'}],
 ['PB(Aj) =',{t:'Bayes avec plusieurs causes possibles',
  idee:'Même principe qu’en Première, avec plus de deux cas : <b>poids de chaque cause × chance qu’elle produise l’indice</b>, puis on ramène le total à 100 %.',
  lire:[['A<sub>1</sub>, …, A<sub>n</sub>','les causes possibles (types de joueurs, mains…)'],['P(A<sub>j</sub>)','la fréquence de la cause j avant d’avoir vu quoi que ce soit (a priori)'],['P<sub>A<sub>j</sub></sub>(B)','la chance que la cause j produise l’indice B (vraisemblance)'],['le dénominateur','la somme de tous les « poids × vraisemblance » : la probabilité totale de B']],
  ex:'<p>Imaginons 1 000 adversaires inconnus, qui ont tous la même main :</p>'+pTab(['Type','Nombre','Relance','Relanceurs'],[['Prudent','500','5 %','25'],['Régulier','300','12 %','36'],['Agressif','200','30 %','60'],['Total','1 000','','121']])+'<p>Sur 121 joueurs qui relancent, 60 sont agressifs : P(agressif | relance) = 60/121 ≈ <b>49,6 %</b>. Une seule relance a fait passer l’agressif de 20 % à presque 50 %.</p>',
  ret:'P(cause | indice) = (fréquence × vraisemblance de la cause) ÷ (somme pour toutes les causes).'}],
 ['Indépendance mutuelle',{t:'pourquoi « deux à deux » ne suffit pas',
  idee:'Deux événements pris séparément peuvent ne rien dire sur un troisième, alors que les deux <b>ensemble</b> le déterminent complètement.',
  ex:pWl(['Deux pièces. A = « 1re pièce pile », B = « 2e pièce pile », C = « les deux pièces sont identiques ».','Savoir A seul ne dit rien sur C (si la 1re est pile, C dépend encore de la 2e, une chance sur deux). Même chose pour B seul.','Mais savoir A <b>et</b> B (pile-pile) dit avec certitude que C est vrai !','Donc A, B et C sont indépendants deux à deux, mais pas « tous ensemble ». Pour l’indépendance mutuelle, il faut vérifier toutes les combinaisons, y compris les trois à la fois.']),
  ret:'Indépendance mutuelle : la formule produit doit marcher pour tous les sous-groupes.'}]
],
p33:[
 ['Loi hypergéométrique',{t:'la loi des cartes',
  idee:'On compte les mains qui ont exactement k « gagnants » : on choisit <b>quels gagnants</b>, puis <b>quels perdants</b>, et on divise par le nombre total de mains.',
  lire:[['N','nombre total d’objets (cartes inconnues)'],['K','nombre d’objets « gagnants » parmi eux (les as, les cœurs, vos outs)'],['n','nombre d’objets tirés (3 pour un flop)'],[bi('K','k'),'façons de choisir les k gagnants'],[bi('N − K','n − k'),'façons de choisir les n − k autres, parmi les non-gagnants'],[bi('N','n'),'nombre total de tirages possibles']],
  ex:pWl(['Vous n’avez pas d’as. Chance qu’il y ait <b>exactement un</b> as au flop ? N = 50 cartes inconnues, K = 4 as, n = 3.','Choisir l’as : C(4, 1) = 4 façons.','Choisir les 2 autres cartes parmi les 46 non-as : C(46, 2) = 1 035 façons.','Flops possibles : C(50, 3) = 19 600.','P = 4 × 1 035 / 19 600 = 4 140 / 19 600 ≈ <b>21,1 %</b>.']),
  piege:'Utiliser la binomiale pour des cartes. Elle supposerait qu’on remet la carte dans le paquet après l’avoir vue.',
  ret:'P(X = k) = (façons de choisir les gagnants) × (façons de choisir le reste) ÷ (tous les tirages).'}],
 ['Espérance de l’hypergéométrique',{t:'chaque carte a sa chance',
  idee:'Chaque carte tirée a, à elle seule, K/N chances d’être gagnante. Avec n cartes, on attend n × K/N gagnants, exactement comme avec remise.',
  ex:pWl(['Nombre moyen d’as au flop (sans as en main) : chacune des 3 cartes est un as avec probabilité 4/50.','Moyenne : 3 × 4/50 = <b>0,24 as</b> par flop.','Les cartes ne sont pas indépendantes (un as en 1re position rend un as en 2e moins probable), mais la linéarité de l’espérance s’en moque.']),
  ret:'E = n × K/N, avec ou sans remise. Seule la variance change.'}]
],
p34:[
 ['Loi conjointe et marginales',{t:'un tableau croisé de probabilités',
  idee:'La loi conjointe, c’est le tableau croisé du niveau 1, mais avec des probabilités. Les lois « marginales » sont les totaux écrits… dans la marge du tableau (d’où leur nom).',
  ex:pWl(['Dans le tableau rouge/pair : la case (X = 1, Y = 1) donne P(rouge et pair) = 8/37.','La loi de X seul (rouge ou non) se lit dans la colonne de droite : on additionne chaque ligne.','La loi de Y seul se lit dans la dernière ligne : on additionne chaque colonne.','À l’inverse, connaître les deux marges ne suffit pas pour reconstituer l’intérieur du tableau, sauf si X et Y sont indépendantes.']),
  ret:'Marginale = somme d’une ligne ou d’une colonne de la loi conjointe.'}],
 ['Théorème de transfert',{t:'pas besoin de la nouvelle loi',
  idee:'Pour trouver la moyenne de f(X), on applique f à chaque valeur de X, puis on fait la moyenne avec les <b>mêmes probabilités</b>. Inutile de chercher d’abord la loi de f(X).',
  ex:pWl(['X = numéro sorti à la roulette (0 à 36, chacun 1/37). Vous misez 1 € sur la 3e douzaine : votre gain est f(X), avec f(x) = +2 si x ≥ 25, et −1 sinon.','Transfert : E(f(X)) = Σ f(x) × 1/37 = (12 × 2 + 25 × (−1))/37 = (24 − 25)/37 = <b>−1/37</b>.','Autre exemple : E(X²) pour un dé = (1 + 4 + 9 + 16 + 25 + 36)/6 = 91/6. On met chaque valeur au carré, on garde les probabilités 1/6.']),
  ret:'E(f(X)) = Σ f(x<sub>i</sub>) P(X = x<sub>i</sub>).'}],
 ['Espérance d’un produit',{t:'pourquoi il faut l’indépendance',
  idee:'La moyenne d’un produit n’est le produit des moyennes que si les deux variables ne sont pas liées.',
  ex:pWl(['Contre-exemple : X vaut +1 ou −1 (pile ou face) et Y = X (la même variable).','E(X) = E(Y) = 0, donc E(X)E(Y) = 0.','Mais XY = X² = 1 toujours, donc E(XY) = 1 ≠ 0.','Ici X et Y sont complètement liées : quand l’une est grande, l’autre aussi, et le produit est toujours positif.']),
  ret:'Indépendantes ⇒ E(XY) = E(X)E(Y). Sans indépendance, l’écart s’appelle la covariance.'}]
],
p35:[
 ['Covariance',{t:'« montent-ils ensemble ? »',
  idee:'La covariance mesure si deux gains ont tendance à être <b>au-dessus de leur moyenne en même temps</b> (positive) ou <b>l’un au-dessus quand l’autre est en dessous</b> (négative).',
  pk:'<p>On multiplie les deux écarts à la moyenne. Les deux au-dessus, ou les deux en dessous : le produit est positif. L’un au-dessus et l’autre en dessous : il est négatif. La covariance est la moyenne de ces produits : elle dit quel cas domine.</p>',
  ex:pTab(['Numéro sorti','Gain rouge (1 €)','Gain noir (1 €)','Produit des gains'],[['rouge (18 fois sur 37)','+1','−1','−1'],['noir (18 fois sur 37)','−1','+1','−1'],['zéro (1 fois sur 37)','−1','−1','+1']])+'<p>Presque toujours, quand l’une des mises gagne, l’autre perd : covariance fortement négative (≈ −0,95). Seul le zéro les fait aller dans le même sens (perdre ensemble).</p>',
  ret:'Cov(X, Y) = E(XY) − E(X)E(Y) : positive = ensemble, négative = en sens contraire.'}],
 ['Variance d’une somme',{t:'le terme 2Cov, comme dans (a + b)²',
  idee:'Le risque d’un total, ce sont les deux risques séparés <b>plus un terme de « liaison »</b>. Liées positivement, les mises s’amplifient ; liées négativement, elles se neutralisent.',
  pk:'<p>C’est l’identité (a + b)² = a² + b² + 2ab appliquée aux écarts à la moyenne : les a² et b² donnent les deux variances, le 2ab moyen donne 2Cov.</p>',
  ex:pWl(['1 € sur rouge et 1 € sur noir au même tour.','V(rouge) ≈ 1 et V(noir) ≈ 1 : sans la covariance, on trouverait un risque total de 2.','2Cov ≈ 2 × (−0,947) ≈ −1,89.','V(total) ≈ 1 + 1 − 1,89 ≈ <b>0,105</b> : presque plus de risque ! Le total vaut 0 € (36 fois sur 37) ou −2 € (sur le zéro).','Le risque a fondu, mais pas l’espérance : −2/37 ≈ −0,054 €, soit toujours 2,7 % des 2 € misés.']),
  ret:'V(X + Y) = V(X) + V(Y) + 2Cov(X, Y).'}],
 ['Coefficient de corrélation',{t:'une covariance sans unité',
  idee:'La covariance dépend de l’unité (euros, centimes…). En la divisant par les deux écarts-types, on obtient un nombre <b>entre −1 et 1</b> qu’on peut comparer d’un problème à l’autre.',
  ex:pTab(['ρ','Lecture','Exemple'],[['+1','évoluent exactement ensemble','une mise et la même mise doublée'],['proche de 0','pas de lien « en ligne droite »','deux tours de roulette différents'],['−0,95','presque exactement opposés','rouge contre noir au même tour'],['−1','parfaitement opposés','pile/face à 1 € pour vous et pour votre adversaire']]),
  piege:'ρ = 0 ne veut pas dire « aucun lien » : Y = X² est entièrement déterminée par X, avec pourtant ρ = 0 si X est symétrique.',
  ret:'ρ = Cov/(σ<sub>X</sub>σ<sub>Y</sub>), toujours entre −1 et 1.'}]
],
p36:[
 ['Inégalité de Markov',{t:'une grosse valeur est forcément rare',
  idee:'Si la moyenne est petite, une très grosse valeur ne peut pas être fréquente : sinon, elle ferait à elle seule monter la moyenne.',
  pk:'<p>Dans une entreprise, le salaire moyen est de 2 000 €. Quelle part, au plus, des salariés peut gagner 10 000 € ou plus ? Si c’était plus de 1/5, ces salariés apporteraient déjà plus de 1/5 × 10 000 = 2 000 € à la moyenne, alors que les autres ne peuvent pas avoir de salaire négatif. Donc au plus <b>1/5 = 2 000/10 000</b>. C’est exactement E(X)/a.</p>',
  lire:[['X ≥ 0','la variable doit être positive (sinon des valeurs négatives pourraient compenser)'],['a','le seuil « grosse valeur »'],['E(X)/a','le plafond de la proportion qui dépasse a']],
  ret:'X ≥ 0 : P(X ≥ a) ≤ E(X)/a.'}],
 ['Bienaymé-Tchebychev (démonstration générale)',{t:'Markov appliquée aux écarts',
  idee:'Bienaymé-Tchebychev, c’est Markov appliquée à une variable bien choisie : le <b>carré de l’écart</b> à la moyenne, qui est toujours positif et dont la moyenne est la variance.',
  ex:pWl(['Être à plus de δ de la moyenne, c’est la même chose qu’avoir un écart au carré plus grand que δ².','Markov sur (X − μ)² avec le seuil δ² : P ≤ E((X − μ)²)/δ² = V(X)/δ².','Une seule idée (Markov), deux inégalités.']),
  ret:'Tchebychev = Markov sur (X − μ)².'}]
],
/* ---------- NIVEAU 5 ---------- */
p41:[
 ['E(X) = V(X) = λ',{t:'compter des événements rares',
  idee:'La loi de Poisson compte des événements <b>rares</b> qui ont <b>beaucoup d’occasions</b> d’arriver (jackpots, numéros précis, accidents). Un seul nombre la décrit : λ, le nombre moyen d’événements.',
  lire:[['λ','le nombre moyen d’événements sur la période'],['e<sup>−λ</sup>','la chance qu’il n’y ait aucun événement'],['λ<sup>k</sup>','k événements, chacun « pesant » λ'],['k!','l’ordre dans lequel ils arrivent ne compte pas']],
  ex:'<p>Un numéro donné, sur 37 tours : en moyenne 1 sortie (λ = 1).</p>'+pTab(['Sorties','Poisson e<sup>−1</sup>/k!','Exact (binomiale)'],[['0','36,8 %','36,3 %'],['1','36,8 %','37,3 %'],['2','18,4 %','18,6 %'],['3','6,1 %','6,0 %'],['4 ou plus','1,9 %','1,8 %']])+'<p>L’approximation est excellente. Et elle montre qu’en 37 tours, un numéro ne sort pas du tout une fois sur trois : rien d’anormal à voir des numéros « froids ».</p>',
  ret:'P(X = k) = e<sup>−λ</sup>λ<sup>k</sup>/k! ; moyenne et variance valent λ.'}],
 ['Approximation de la binomiale',{t:'pourquoi la binomiale devient Poisson',
  idee:'Beaucoup d’essais, une toute petite chance à chacun : seule compte la <b>moyenne</b> np. Le détail (n et p séparément) n’a presque plus d’importance.',
  ex:pWl(['Jackpot 1 fois sur 5 000 par partie, 10 000 parties : λ = 10 000/5 000 = 2.','Binomiale exacte : P(aucun jackpot) = (1 − 1/5 000)<sup>10 000</sup>.','Comme (1 − λ/n)<sup>n</sup> est très proche de e<sup>−λ</sup> quand n est grand, on trouve ≈ e<sup>−2</sup> ≈ 13,5 %.','Même résultat avec 1 000 000 de parties à 1/500 000 : seul λ = 2 compte.']),
  ret:'n grand, p petit : B(n, p) ≈ Poisson(np).'}],
 ['Somme de Poisson',{t:'deux sources d’événements rares',
  idee:'Deux sources indépendantes d’événements rares, c’est une seule source dont le rythme est la <b>somme</b> des deux rythmes.',
  ex:pWl(['La machine A donne en moyenne 2 jackpots par jour, la machine B en donne 3.','Nombre total de jackpots dans la salle : Poisson de moyenne 5.','P(aucun jackpot dans la journée) = e<sup>−5</sup> ≈ 0,7 %.']),
  ret:'Poisson(λ) + Poisson(μ) indépendantes = Poisson(λ + μ).'}]
],
p42:[
 ['Formule de l’espérance totale',{t:'la moyenne des moyennes',
  idee:'La moyenne générale est la moyenne des moyennes de chaque groupe, pondérée par la taille des groupes.',
  ex:pWl(['Une classe : 40 % de filles avec une moyenne de 14, 60 % de garçons avec une moyenne de 11.','Moyenne de la classe : 0,4 × 14 + 0,6 × 11 = 5,6 + 6,6 = <b>12,2</b>.','Au casino : séances courtes (40 %, −5 € en moyenne) et longues (60 %, −20 €) : 0,4 × (−5) + 0,6 × (−20) = −14 €.']),
  ret:'E(X) = Σ P(cas) × E(X dans ce cas).'}],
 ['Deux rouges de suite',{t:'résoudre les équations pas à pas',
  idee:'On ne sait pas calculer l’attente d’un coup. Mais on sait dire ce qui se passe <b>après un tour</b> : on écrit cette relation, et on résout comme une équation.',
  pk:'<p>E<sub>0</sub> : attente moyenne en partant de rien. E<sub>1</sub> : attente moyenne quand on vient de voir un rouge. Le « 1 + » dans chaque équation, c’est le tour qu’on vient de jouer.</p>'+pWl(['Depuis rien : on joue un tour (1). Rouge (p) : on passe en situation « 1 rouge ». Sinon (q) : retour à zéro. D’où E<sub>0</sub> = 1 + pE<sub>1</sub> + qE<sub>0</sub>.','Depuis « 1 rouge » : on joue un tour. Rouge : c’est gagné, plus rien à attendre. Sinon : retour à zéro. D’où E<sub>1</sub> = 1 + qE<sub>0</sub>.','On remplace E<sub>1</sub> dans la première : E<sub>0</sub> = 1 + p(1 + qE<sub>0</sub>) + qE<sub>0</sub>, soit E<sub>0</sub>(1 − pq − q) = 1 + p.','Or 1 − q − pq = p − pq = p(1 − q) = p². Donc E<sub>0</sub> = (1 + p)/p².','Avec p = 18/37 : (1 + 0,486)/0,237 ≈ <b>6,28 tours</b>.']),
  ret:'Conditionner au premier pas : « 1 + ce qui reste à attendre selon ce qui vient de sortir ».'}]
],
p43:[
 ['Fonction génératrice',{t:'ranger toute une loi dans un polynôme',
  idee:'On écrit la loi comme un polynôme : le nombre devant t<sup>k</sup> est P(X = k). Le « t » est juste une <b>étiquette</b> qui indique la valeur.',
  ex:pWl(['Un dé : G(t) = (1/6)t + (1/6)t² + … + (1/6)t<sup>6</sup>. Le coefficient de t<sup>4</sup> est 1/6 = P(X = 4).','Le tour de magie : quand on multiplie t<sup>a</sup> × t<sup>b</sup>, on obtient t<sup>a+b</sup>. Les exposants s’additionnent, exactement comme les résultats de deux dés.','Deux pièces (1 = pile) : (1/2 + t/2)² = 1/4 + (1/2)t + (1/4)t². On lit : 0 pile avec 1/4, 1 pile avec 1/2, 2 piles avec 1/4.','C’est pour cela que la fonction génératrice d’une somme de variables indépendantes est le produit des fonctions génératrices.']),
  ret:'G(t) = Σ P(X = k) t<sup>k</sup> ; somme indépendante = produit des G.'}],
 ['Moments',{t:'pourquoi dériver donne la moyenne',
  idee:'Dériver t<sup>k</sup> fait « descendre » l’exposant k devant : k t<sup>k−1</sup>. En t = 1, il reste Σ k P(X = k), c’est-à-dire la moyenne.',
  ex:pWl(['Dé : G(t) = (t + t² + … + t<sup>6</sup>)/6.','G′(t) = (1 + 2t + 3t² + … + 6t<sup>5</sup>)/6.','G′(1) = (1 + 2 + 3 + 4 + 5 + 6)/6 = 21/6 = <b>3,5</b>, la moyenne d’un dé.']),
  ret:'E(X) = G′(1).'}]
],
p44:[
 ['Chaîne de Markov',{t:'seul le présent compte',
  idee:'Pour prédire l’étape suivante, il suffit de connaître l’<b>état actuel</b> : la façon dont on y est arrivé n’apporte rien de plus.',
  pk:'<p>Dans une martingale, l’état, c’est « combien de pertes de suite en cours ». Pour savoir ce qui se passe au tour suivant, peu importe ce qui est arrivé il y a 50 tours : seul le niveau actuel de mise compte. C’est une chaîne de Markov.</p>',
  lire:[['p<sub>ij</sub>','la chance de passer de l’état i à l’état j en une étape'],['ligne i de la matrice','toutes les destinations possibles depuis i : leur somme vaut 1'],['colonne j','toutes les façons d’arriver en j']],
  ret:'Chaîne de Markov : demain ne dépend que d’aujourd’hui ; la matrice se lit « de la ligne vers la colonne ».'}],
 ['Évolution de la loi',{t:'pourquoi on multiplie par la matrice',
  idee:'Pour être dans l’état j demain, il faut être quelque part aujourd’hui et passer en j : c’est la formule des probabilités totales, écrite pour tous les états à la fois.',
  ex:pWl(['Chaîne à deux états, P = [[0,7 ; 0,3] ; [0,4 ; 0,6]]. On part de l’état 1 : loi (1 ; 0).','Après 1 pas : (0,7 ; 0,3).','Après 2 pas, pour être en 1 : (être en 1 et y rester) ou (être en 2 et passer en 1) = 0,7 × 0,7 + 0,3 × 0,4 = <b>0,61</b>. Pour être en 2 : 0,7 × 0,3 + 0,3 × 0,6 = 0,39.','C’est exactement le produit (0,7 ; 0,3) × P.']),
  ret:'Loi de demain = loi d’aujourd’hui × matrice.'}],
 ['Loi stationnaire',{t:'l’équilibre des flux',
  idee:'La loi stationnaire, c’est la répartition qui ne bouge plus : autant de monde entre dans chaque état qu’il n’en sort.',
  ex:pWl(['Une ville de 1 000 joueurs passe d’un casino à l’autre chaque soir. Du casino 1, 30 % partent au casino 2 ; du 2, 40 % partent au 1.','Équilibre : les départs de 1 vers 2 égalent les départs de 2 vers 1 : π<sub>1</sub> × 0,3 = π<sub>2</sub> × 0,4.','Avec π<sub>1</sub> + π<sub>2</sub> = 1 : π<sub>1</sub> = 4/7 ≈ 571 joueurs, π<sub>2</sub> = 3/7 ≈ 429 joueurs.','Vérification : 571 × 0,3 ≈ 171 partent du 1, et 429 × 0,4 ≈ 171 partent du 2. Les flux s’équilibrent, la répartition ne change plus.']),
  ret:'π = πP : à long terme, π<sub>i</sub> = la part du temps passée dans l’état i.'}]
],
p45:[
 ['si p ≠ q',{t:'partir du cas équitable',
  idee:'Dans un jeu équitable, votre chance d’atteindre l’objectif est simplement <b>votre part de l’argent en jeu</b> : a/N. Dans un jeu défavorable, chaque coup joué vous en retire un peu.',
  lire:[['a','votre capital de départ, en mises'],['N','l’objectif, en mises'],['r = q/p','le rapport « chance de perdre / chance de gagner » : 19/18 ≈ 1,056 au rouge'],['u<sub>a</sub>','la chance d’atteindre N avant 0']],
  pk:'<p><b>Le cas équitable.</b> En moyenne, votre capital ne bouge pas. Quand vous vous arrêtez, vous avez soit N (avec probabilité u), soit 0 : la moyenne finale vaut N × u. Elle doit valoir votre capital de départ a, donc u = a/N. Avec 100 € et un objectif de 200 €, c’est 50 %, quelle que soit la mise.</p><p><b>Le cas défavorable.</b> Chaque coup a un petit coût moyen. Plus il y a de coups avant d’atteindre 0 ou N, plus ce coût s’accumule : la puissance r<sup>a</sup> traduit cette usure, qui devient énorme quand on joue beaucoup de petits coups.</p>',
  ex:pTab(['Pour passer de 100 € à 200 € au rouge','Coups (a → N)','Équitable','Roulette réelle'],[['Mise de 100 €','1 → 2','50 %','48,6 %'],['Mise de 20 €','5 → 10','50 %','43,3 %'],['Mise de 10 €','10 → 20','50 %','36,8 %'],['Mise de 2 €','50 → 100','50 %','6,3 %']]),
  ret:'Équitable : a/N. Défavorable : plus on fractionne, plus on joue de coups, plus la chance s’effondre.'}],
 ['Durée moyenne',{t:'pourquoi a(N − a)',
  idee:'Au hasard, on s’éloigne de son point de départ d’environ √n après n coups. Pour parcourir une distance d, il faut donc de l’ordre de d² coups.',
  ex:pWl(['Pile ou face à 10 € avec 100 €, objectif 200 € : a = 10, N = 20.','Durée moyenne : 10 × 10 = <b>100 coups</b>.','Avec des mises de 1 € (a = 100, N = 200) : 100 × 100 = 10 000 coups. Dix fois plus petit en mise, cent fois plus long.']),
  ret:'Jeu équitable : durée moyenne a(N − a).'}]
],
p46:[
 ['→ ∫',{t:'la cloche qui sort de n’importe quoi',
  idee:'Additionnez beaucoup de petits hasards indépendants : la forme du total devient une <b>cloche</b>, quelle que soit la forme de chaque petit hasard.',
  pk:'<p>Regardez des dés : un seul dé donne une loi plate (chaque face 1/6). Deux dés : un triangle (le 7 est le plus fréquent). Cinq dés : déjà une cloche presque parfaite. Le simulateur ci-dessous le montre. La raison : les totaux du milieu peuvent être obtenus de très nombreuses façons, les totaux extrêmes d’une seule.</p>',
  lire:[['S<sub>n</sub>','la somme des n résultats'],['nμ','sa moyenne'],['σ√n','son écart-type'],['(S<sub>n</sub> − nμ)/(σ√n)','l’écart à la moyenne, en nombre d’écarts-types (le z)'],['∫ … e<sup>−x²/2</sup>','l’aire sous la cloche standard : on la lit dans une table']],
  ex:pWl(['1 000 mises de 10 € au rouge. Par mise : μ ≈ −0,27 €, σ ≈ 10 €.','Total : moyenne 1 000 × (−0,27) = −270 €, écart-type 10 × √1 000 ≈ 316 €.','Finir gagnant, c’est avoir un total > 0, soit un écart de +270 € = 270/316 ≈ 0,855 écart-type au-dessus de la moyenne.','Table de la loi normale : P(Z > 0,855) ≈ <b>19,6 %</b>. Environ une soirée sur cinq.']),
  ret:'Somme de n coups ≈ loi normale de moyenne nμ et d’écart-type σ√n.'}],
 ['Intervalle de confiance d’une proportion',{t:'du résultat observé vers la vraie valeur',
  idee:'Le TCL dit où tombe la fréquence quand on connaît p. L’intervalle de confiance fait le chemin <b>inverse</b> : à partir de la fréquence observée, il donne une zone où se trouve probablement le vrai p.',
  lire:[['f','la fréquence observée'],['√(f(1 − f)/n)','l’écart-type d’une fréquence sur n essais'],['1,96','le nombre d’écarts-types qui couvre 95 % de la cloche']],
  ex:pWl(['Sur 100 tours, 55 rouges : f = 0,55.','Écart-type : √(0,55 × 0,45/100) ≈ 0,0497.','Marge : 1,96 × 0,0497 ≈ 0,0975.','Intervalle : [45,3 % ; 64,8 %]. Il contient 48,6 % : 55 rouges sur 100 ne prouvent <b>rien</b> contre la roue.']),
  ret:'IC à 95 % : f ± 1,96 √(f(1 − f)/n). Pour diviser la marge par 2, il faut 4 fois plus d’essais.'}]
],
/* ---------- NIVEAU 6 ---------- */
p51:[
 ['E(gain total)',{t:'une taxe de 2,7 % sur chaque euro posé',
  idee:'Chaque euro que vous posez sur la table perd en moyenne 2,7 centimes, <b>peu importe quand, où et pourquoi</b> vous le posez. Votre perte moyenne ne dépend donc que du <b>total misé</b>.',
  lire:[['E(gain total)','votre résultat moyen sur la séance'],['1/37','la part que garde le casino sur chaque euro misé (≈ 2,7 %)'],['E(somme totale misée)','le total moyen de toutes vos mises, gagnantes ou perdantes']],
  pk:'<p>Pourquoi 1/37 ? Sur un plein, si les 37 numéros étaient payés « au juste prix », un gain rapporterait 36 fois la mise. Le casino ne paie que 35 : il garde 1 mise sur 37. Pour toutes les autres mises, c’est la même proportion (toutes sont calculées comme si le zéro n’existait pas).</p><p>Une progression (martingale, Fibonacci…) change <b>quand</b> vous misez beaucoup, mais chaque euro reste taxé à 2,7 %. Elle ne peut que changer le <b>total</b> misé, et donc la perte moyenne… dans le mauvais sens si elle fait miser plus.</p>',
  ex:pWl(['Séance 1 : mise fixe de 5 € pendant 100 tours. Total misé 500 € ; perte moyenne 500/37 ≈ <b>13,5 €</b>.','Séance 2 : martingale, 100 tours, avec en moyenne 9 € par tour. Total misé 900 € ; perte moyenne ≈ <b>24,3 €</b>.','La martingale gagne <b>plus souvent</b> de petites sommes, mais perd plus en moyenne, parce qu’elle fait miser davantage.']),
  piege:'Juger une méthode sur son <b>taux de séances gagnantes</b>. Une méthode peut gagner 9 séances sur 10 et perdre quand même en moyenne : la 10e efface tout, et un peu plus.',
  ret:'Perte moyenne = 2,7 % de tout ce que vous misez, quelle que soit la méthode.'}],
 ['Théorème d’arrêt (Doob)',{t:'s’arrêter au bon moment ne suffit pas',
  idee:'Choisir <b>quand s’arrêter</b> (« je pars dès que je suis gagnant ») ne crée pas d’avantage : on transforme beaucoup de petits gains en de rares grosses pertes.',
  ex:pWl(['Vous avez 100 €, vous misez 10 € sur rouge et vous partez dès que vous êtes à +10 € (ou ruiné).','Chance de réussir : ≈ 88,3 %, et vous repartez avec +10 €.','Chance d’échouer : ≈ 11,7 %, et vous perdez 100 €.','Moyenne : 0,883 × 10 − 0,117 × 100 ≈ 8,83 − 11,70 = <b>−2,87 €</b>. L’arrêt « intelligent » rend la séance agréable (presque 9 fois sur 10 gagnante), mais toujours perdante en moyenne.']),
  ret:'Aucune règle d’arrêt ne rend positif un jeu défavorable.'}]
],
p52:[
 ['Règle du 4 et du 2',{t:'d’où viennent ces 2 % par out',
  idee:'Avec 47 cartes inconnues après le flop, chaque « out » (carte qui vous fait gagner) a environ <b>1 chance sur 47 ≈ 2 %</b> de tomber à la carte suivante. Avec deux cartes à venir, on double environ : 4 %.',
  ex:pWl(['Tirage couleur au flop : 13 cœurs − 4 visibles = 9 outs.','Une carte (turn) : 9/47 ≈ 19,1 %. Règle du 2 : 9 × 2 = 18 %. Très proche.','Deux cartes (turn et river) : exact 1 − (38/47 × 37/46) ≈ 35,0 %. Règle du 4 : 9 × 4 = 36 %.','Pourquoi la règle surestime un peu : en doublant, on compte deux fois les cas où les <b>deux</b> cartes sont des outs. C’est encore la règle de trois sur « au moins un ».']),
  ret:'Outs × 2 % pour une carte, outs × 4 % pour deux cartes (un peu trop haut si plus de 8 outs).'}],
 ['Compter une catégorie',{t:'le full, pas à pas',
  idee:'On compte en deux temps : <b>quels rangs</b>, puis <b>quelles couleurs</b> pour chaque rang, en multipliant tout.',
  ex:pWl(['Full = un brelan + une paire, par exemple R R R 7 7.','Rang du brelan : 13 choix. Couleurs des 3 cartes parmi 4 : C(4, 3) = 4.','Rang de la paire : 12 choix (pas le même que le brelan). Couleurs : C(4, 2) = 6.','Total : 13 × 4 × 12 × 6 = <b>3 744</b> fulls.','Pourquoi 13 × 12 et non C(13, 2) = 78 ? Parce que les deux rangs n’ont pas le même rôle : « rois par les 7 » n’est pas « 7 par les rois ». Pour deux paires, au contraire, les deux rangs jouent le même rôle : on utilise C(13, 2).']),
  ret:'Rangs × couleurs ; ordre des rangs seulement s’ils ont des rôles différents.'}]
],
p53:[
 ['Bayes sur une range',{t:'peser chaque main, puis ramener à 100 %',
  idee:'Chaque main possible reçoit un <b>poids</b> = nombre de combinaisons × fréquence à laquelle l’adversaire fait cette action avec elle. On divise ensuite par la somme des poids.',
  lire:[['P(h)','la part de la main h dans la range, proportionnelle à son nombre de combinaisons'],['P(a | h)','la fréquence de l’action a (miser, relancer…) avec la main h'],['le produit','le poids de la main h une fois l’action vue'],['÷ la somme','pour que les nouvelles probabilités fassent 100 %']],
  ex:pTab(['Main','Combinaisons','Mise au turn','Poids'],[['Brelans (AA, 77, 22)','9','100 %','9'],['AK','12','100 %','12'],['AQ','12','50 %','6'],['KQ','16','25 %','4'],['Total','49','','31']])+'<p>Après la mise : P(brelan) = 9/31 ≈ 29 % (contre 18 % avant), P(KQ) = 4/31 ≈ 13 % (contre 33 % avant). L’action a déplacé le poids vers les mains fortes.</p>',
  ret:'Nouvelle probabilité d’une main ∝ combinaisons × fréquence de l’action.'}]
],
p54:[
 ['Principe d’indifférence',{t:'pourquoi on ne mélange que des options égales',
  idee:'Si une option rapportait plus qu’une autre, on la jouerait <b>toujours</b>. On ne mélange deux actions que si elles rapportent exactement autant : c’est ce qui fixe les bonnes fréquences.',
  ex:pWl(['River, pot de 100 €, l’adversaire mise 100 €. Vous avez une main qui ne bat que ses bluffs.','Payer : vous risquez 100 € pour gagner 200 € (le pot + sa mise). Il vous faut gagner au moins 100/300 = <b>1/3</b> du temps.','Côté adversaire : pour que vous soyez indifférent, il doit bluffer exactement 1/3 du temps dans sa mise. Formule : B/(P + 2B) = 100/300.','Côté défense (MDF) : son bluff risque 100 € pour gagner 100 €. Il est rentable s’il passe plus d’une fois sur deux. Pour le rendre indifférent, vous devez payer au moins P/(P + B) = 100/200 = <b>50 %</b> du temps.']),
  ret:'À l’équilibre, chaque action mélangée a la même espérance.'}]
],
p55:[
 ['f* = p − q/b',{t:'miser une fraction égale à son avantage',
  idee:'Pour faire grossir son capital le plus vite possible à long terme, on mise une fraction du capital qui correspond, en gros, à son <b>avantage</b> : ni tout (un seul échec vous ruine), ni trop peu (vous grossissez lentement).',
  lire:[['p','la chance de gagner le pari'],['q = 1 − p','la chance de le perdre'],['b','le paiement : on gagne b € pour 1 € misé'],['f*','la fraction du capital à miser à chaque pari']],
  pk:'<p>Le capital se <b>multiplie</b> à chaque pari : ×(1 + f) si on gagne, ×(1 − f) si on perd. Or un gain puis une perte de même taille ne s’annulent pas : +20 % puis −20 % donne 1,2 × 0,8 = 0,96, soit <b>−4 %</b>. Plus on mise gros, plus ce frottement est fort.</p>',
  ex:'<p>Pari gagné à 60 %, payé 1 pour 1 (avantage 20 %, donc f* = 0,6 − 0,4 = 20 %). Sur 10 paris typiques (6 gagnés, 4 perdus), le capital est multiplié par :</p>'+pTab(['Fraction misée','Calcul','Capital final'],[['10 %','1,1<sup>6</sup> × 0,9<sup>4</sup>','× 1,16'],['20 % (Kelly)','1,2<sup>6</sup> × 0,8<sup>4</sup>','× 1,22 (le meilleur)'],['30 %','1,3<sup>6</sup> × 0,7<sup>4</sup>','× 1,16'],['50 %','1,5<sup>6</sup> × 0,5<sup>4</sup>','× 0,71 : perte, malgré un pari gagnant !']])+'<p>À la roulette, p − q est négatif : f* = 0. La meilleure fraction est de ne rien miser.</p>',
  ret:'f* = p − q/b ; au-delà de 2 f*, le capital décroît même avec un avantage.'}],
 ['RdR ≈',{t:'avantage × capital ÷ volatilité',
  idee:'Le risque de ruine dépend d’un seul nombre : 2μB/σ², qui compare votre <b>coussin</b> (le capital B, multiplié par l’avantage μ) à la <b>violence des variations</b> (σ²).',
  lire:[['μ','votre gain moyen par période (votre avantage)'],['σ','l’écart-type par période (la violence des variations)'],['B','votre capital (bankroll)'],['e<sup>−2μB/σ²</sup>','la probabilité de tomber un jour à zéro']],
  ex:pWl(['Joueur de poker : μ = 5 bb/100 mains, σ = 100 bb/100 mains.','Bankroll 2 000 bb : 2 × 5 × 2 000/10 000 = 2 → risque e<sup>−2</sup> ≈ 13,5 %.','Bankroll doublée, 4 000 bb : exposant 4 → e<sup>−4</sup> ≈ 1,8 %.','Doubler le capital ne divise pas le risque par 2 : il le <b>met au carré</b> (0,135² ≈ 0,018). C’est pour cela que quelques caves de plus changent tout.']),
  piege:'Si μ ≤ 0 (jeu perdant, comme la roulette), l’exposant n’est plus négatif : le risque de ruine est de 100 %, quelle que soit la bankroll.',
  ret:'RdR ≈ e<sup>−2μB/σ²</sup> : doubler le capital met le risque au carré.'}]
]
});

/* Insère les encadrés « Comprendre » dans le HTML d’une leçon. */
function pEnrich(id,html){const L=PWHY[id];if(!L)return html;const T=document.createElement('template');T.innerHTML=html;const kids=[...T.content.children],used=new Set(),last=new Map();
 for(const [a,o] of L){const e=kids.find(k=>!used.has(k)&&!k.classList.contains('pex')&&k.textContent.includes(a));if(!e){console.warn('Ancre introuvable',id,a);continue}
  const d=document.createElement('div');d.innerHTML=pW(o);const box=d.firstElementChild;let at=last.get(e)||e;if(!last.has(e)&&at.nextElementSibling&&at.nextElementSibling.classList.contains('pproof'))at=at.nextElementSibling;at.after(box);last.set(e,box)}
 return T.innerHTML}
const pWcount=id=>(PWHY[id]||[]).length;
