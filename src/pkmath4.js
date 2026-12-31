/* ================= MATHS DU POKER : niveau 5, passer du calcul au réflexe de table ================= */
const kNeedF=(s,e)=>{const L=s-e*(1+2*s);return L>0?L/(1+L):0};
KCOURS.push(
{n:'Niveau 5 · À la table',d:'Ce qu’on calcule vraiment pendant une main, ce qu’on arrondit, et ce qu’on laisse pour après la partie.',L:[
{id:'k16',t:'Que calcule-t-on vraiment pendant une main ?',min:12,body:()=>{kN=0;return`
<p>Personne ne calcule une espérance complète en dix secondes, même chez les très bons joueurs. Ils ont fait ces calculs chez eux, des centaines de fois, et en ont gardé des <b>réflexes</b>. À la table, il ne reste que deux nombres à trouver et une comparaison à faire.</p>
<h3>Trois tiroirs</h3>
${pTab(['Pendant la main','À la louche','Chez soi, après'],[
['Le prix à payer','Les gains futurs (cotes implicites)','L’espérance exacte'],
['Vos chances (outs × 2 ou × 4)','La part d’abandons (fold equity)','Les combinaisons une par une'],
['La comparaison des deux','L’équité contre une range, en trois paquets','La taille de mise idéale']])}
<p>Le premier tiroir suffit pour la plupart des décisions. Le deuxième sert quand la comparaison est serrée. Le troisième sert à construire les réflexes des deux autres.</p>
<h3>Pourquoi des nombres approximatifs suffisent</h3>
<p>Prenez un prix de 25 % et des chances de 38 %. Si vous vous trompez de 5 points et trouvez 33 %, la décision ne change pas : vous payez. Une erreur ne coûte cher que si les deux nombres sont proches. Or, quand ils sont proches, payer et se coucher rapportent presque la même chose. <b>Les cas où la précision manque sont aussi ceux où elle compte le moins.</b></p>
<h3>La routine en quatre questions</h3>
${kSt(['<b>Quel est le prix ?</b> Combien de fois le milieu contient-il ce que je paie ? 3 fois → 1 chance sur 4 → 25 %.','<b>Quelles sont mes chances ?</b> Je suis derrière : outs × 2 (ou × 4 à tapis au flop). J’ai déjà une main : trois paquets, 20, 50 et 80 % (chapitre 4 de ce niveau).','<b>Lequel est le plus grand ?</b> Plus de 5 points d’écart : c’est décidé.','<b>C’est serré ?</b> Je regarde ce qui penche : position, tapis restants, adversaire qui paie trop ou qui ne bluffe jamais.'])}
${kSit({t:'La routine au turn',h:'Ah 6h',b:'Kh 9h 4c 2s',ctx:kPot([['Pot','60'],['Mise adverse','30'],['À payer','30'],['Tapis restants','150']]),q:'Payer ou se coucher ?',s:['Prix : il y a 90 au milieu, soit 3 fois 30. Une chance sur 4 → <b>25 %</b>.','Chances : 9 cœurs × 2 = <b>18 %</b> (calcul exact : 19,6 %).','Le prix est plus grand de 7 points. Sur ce seul critère, on se couche.','Ajustement : la couleur à l’as gagne presque toujours, et il reste 150 derrière. Couleur : × 4. Il faut gagner 4 × 30 = 120, il y a déjà 90. Il manque <b>30</b>.'],c:'<b>Payer</b> : gagner 30 de plus sur un tapis de 150, avec la meilleure couleur, est réaliste.'})}
${kSit({t:'Même prix, autre main',h:'Jd Td',b:'Ks Qh 4c 2s',ctx:kPot([['Pot','60'],['Mise adverse','60'],['À payer','60'],['Tapis restants','70']]),q:'Payer ou se coucher ?',s:['Prix : 120 au milieu, soit 2 fois 60. Une chance sur 3 → <b>33 %</b>.','Chances : 8 outs × 2 = <b>16 %</b>.','Ajustement : deux bouts, × 5. Il faut gagner 300, il y a 120. Il manque 180, et il ne reste que 70 derrière.'],c:'<b>Se coucher</b>. Trois secondes ont suffi : 33 contre 16, l’écart est énorme.'})}
<div class="keybox"><h3>Et avant le flop ?</h3><p>Presque aucun calcul : le chapitre 5 de ce niveau donne une estimation rapide pour les cas douteux. Pour le reste, on apprend un tableau de mains par position. C’est du travail de mémoire, fait chez soi, qui libère votre attention pour le reste de la main.</p></div>
`},keys:['À la table : le prix, les chances, la comparaison.','Un écart de plus de 5 points : la décision est prise.','Quand c’est serré, l’erreur coûte peu.','L’espérance exacte se travaille chez soi.'],
 quiz:['kx_fprice','kx_fgo','kx_fprice'],go:[['Jouer avec les quatre aides essentielles','pkcoach:base:show'],['Me faire interroger pendant la partie','pkcoach:base:quiz']]},

{id:'k17',t:'L’espérance de tête : une seule multiplication',min:12,body:()=>{kN=0;return`
<p>La formule complète demande quatre nombres et trois opérations :</p>
<p class="cobig">Espérance = chances de gagner × gain − chances de perdre × mise</p>
<p>Impossible sous pression. Mais elle se simplifie, et le résultat est <b>exactement le même</b>.</p>
<h3>Le raccourci : marge × pot final</h3>
<p class="cobig">Espérance de payer = (vos chances − le prix) × pot final</p>
<p><b>Pourquoi ça marche.</b> Imaginez que payer, c’est acheter une part du pot final. Avec 40 % de chances sur un pot final de 200, votre part vaut 80. Vous avez payé 50, soit 25 % de ce même pot. Vous avez donc acheté 40 % d’un gâteau pour le prix de 25 %. La différence, 15 % de 200, vous revient : <b>+30</b>.</p>
${kSt(['Vérification avec la formule longue : 0,40 × 150 − 0,60 × 50.','= 60 − 30 = <b>+30</b>. C’est bien le même nombre.'])}
<h3>Le faire en deux secondes</h3>
<p>Vous connaissez déjà le prix et vos chances. Il reste à prendre un pourcentage du pot final. Le plus simple : <b>10 % du pot final</b>, puis on ajuste. Marge de 5 points : la moitié. Marge de 20 points : le double.</p>
${kSit({t:'L’espérance en deux secondes',h:'As Ks',b:'Qs 7s 2d',ctx:`${kPot([['Pot','80'],['Tapis adverse','60'],['À payer','60']])}Il est à tapis. Vous pensez qu’il a une paire de dames.`,q:'Que vaut votre paiement ?',s:['Prix : 140 ÷ 60, un peu plus de 2 fois. Environ 1 chance sur 3,3 → <b>30 %</b>.','Chances : 9 piques + 6 cartes hautes = 15 outs, à tapis : 15 × 4 = 60, moins 7 = <b>53 %</b>.','Marge : 23 points. Pot final : 80 + 60 + 60 = 200.','10 % de 200 = 20, donc 23 points ≈ <b>+46</b>.'],c:'<b>Payer</b>, pour environ 46 jetons gagnés en moyenne.'})}
${kSit({t:'Une petite erreur coûte peu',ctx:kPot([['Pot','50'],['Mise adverse','25'],['À payer','25']])+'Vos chances sont de 23 %.',q:'Combien coûte un paiement ici ?',s:['Prix : 25 ÷ 100 = 25 %.','Marge : −2 points.','Pot final : 100. Espérance : <b>−2</b>.'],c:'Une erreur de 2 jetons. À la table, ne perdez pas une minute sur ce genre de décision.'})}
<h3>À quoi sert le signe</h3>
<p>Pendant la main, vous n’avez besoin que du <b>signe</b> : chances au-dessus du prix, l’espérance est positive. Le montant sert ensuite, quand vous revoyez vos mains, à repérer les erreurs qui coûtent vraiment cher : celles où la marge est grande <b>et</b> le pot est gros.</p>
`},keys:['EV de payer = marge × pot final.','Le signe de la marge suffit pour décider.','Prenez 10 % du pot final, puis ajustez.','Une erreur coûte cher si la marge et le pot sont grands.'],
 quiz:['kx_fmarge','kx_fprice','kx_fmarge'],go:[['Calculer l’espérance pendant une partie','pkcoach:base:quiz'],['Revoir l’espérance complète','kmath:k06']]},

{id:'k18',t:'L’aide-mémoire : trois petites tables à savoir par cœur',min:12,body:()=>{kN=0;return`
<p>Une vingtaine de nombres remplacent presque tous les calculs. Apprenez une table à la fois, puis passez à la suivante quand elle sort sans réfléchir.</p>
<h3>1. Le prix, selon la mise adverse</h3>
${pTab(['Il mise','Le milieu contient','Il vous faut'],[[.25,'¼ du pot'],[1/3,'⅓ du pot'],[.5,'½ pot'],[2/3,'⅔ du pot'],[1,'le pot'],[2,'2 fois le pot']].map(([b,l])=>[l,`${kf((1+b)/b,1)} fois votre paiement`,`<b>${kPc(b/(1+2*b),0)}</b>`]))}
<p>Méthode de secours pour n’importe quelle mise : comptez combien de fois le milieu contient ce que vous payez, ajoutez 1, et prenez « 1 chance sur ce nombre ». Trois fois → 1 sur 4.</p>
<h3>2. Les chances, selon le tirage</h3>
${pTab(['Tirage','Outs','1 carte','2 cartes, à tapis'],[['Ventrale',4],['Deux cartes hautes',6],['Deux bouts',8],['Couleur',9],['Couleur + ventrale',12],['Couleur + deux bouts',15]].map(([l,o])=>[l,o,`<b>${kPc(o/46,0)}</b>`,kPc(kP2(o),0)]))}
<h3>3. Le multiplicateur des gains futurs</h3>
<p>Quand le prix direct est trop élevé, demandez-vous combien il faut ramasser au total quand la bonne carte tombe. C’est un simple multiple de ce que vous payez.</p>
${pTab(['Tirage','Il faut ramasser','Si vous payez 20'],[['Ventrale, 4 outs',4,'11'],['Deux bouts, 8 outs',8,'5'],['Couleur, 9 outs',9,'4'],['Couleur + ventrale, 12 outs',12,'3'],['Couleur + deux bouts, 15 outs',15,'2']].map(([l,o,m])=>[l,`<b>${m} fois</b> votre paiement`,`${m*20}`]))}
<p>Retirez ensuite ce qui est déjà au milieu. Le reste, c’est ce qu’il doit encore vous donner.</p>
<p><b>D’où vient ce multiple ?</b> Avec 9 outs sur 46 cartes, vous ratez 37 fois et réussissez 9 fois. Chaque réussite doit rembourser 37 ÷ 9, soit environ 4 échecs.</p>
${kSit({t:'Le multiplicateur en action',h:'8c 7c',b:'9d 6s Kh 2c',ctx:kPot([['Pot','40'],['Mise adverse','20'],['À payer','20'],['Tapis restants','200']]),q:'Le prix direct est trop cher. Les gains futurs suffisent-ils ?',s:['Prix : 60 ÷ 20 = 3 fois → 25 %. Chances : 8 × 2 = 16 %. Trop cher de 9 points.','Deux bouts : × 5. Il faut ramasser 5 × 20 = 100.','Au milieu : 60. Il manque <b>40</b>.','Il reste 200 derrière et votre quinte est bien cachée.'],c:'<b>Payer</b> contre quelqu’un qui paie volontiers à la river. <b>Se coucher</b> contre un joueur qui abandonne dès qu’une carte dangereuse tombe.'})}
<h3>Comment les apprendre</h3>
${pWu(['Jour 1 et 2 : la table des prix. Entraînez-vous avec les exercices « Réflexes de table ».','Jour 3 et 4 : les tirages. Annoncez le tirage et ses outs à chaque flop, même quand vous êtes couché.','Jour 5 et 6 : les multiplicateurs.','Ensuite : dix minutes de quiz pendant la partie, avec 15 secondes par question.'])}
`},keys:['½ pot 25 %, ⅔ 29 %, pot 33 %.','Ventrale 4, deux bouts 8, couleur 9 outs.','Couleur × 4, deux bouts × 5, ventrale × 11.','Une table à la fois.'],
 quiz:['kx_fprice','kx_fmult','kx_drawtype'],go:[['M’entraîner aux tirages pendant la partie','pkcoach:tir:quiz'],['Revoir les cotes implicites','kmath:k07']]},

{id:'k19',t:'L’équité contre une range en dix secondes',min:14,body:()=>{kN=0;return`
<p>Le calcul exact compare votre main à des dizaines de combinaisons. À la table, rangez ses mains possibles en <b>trois paquets</b> et donnez à chacun une valeur ronde.</p>
${pTab(['Paquet','Exemples si vous avez une bonne paire','Votre équité'],[['Il me domine','Double paire, brelan, paire plus haute','<b>20 %</b>'],['C’est serré','Gros tirage, main proche de la vôtre','<b>50 %</b>'],['Je le domine','Paire plus basse, petit tirage, bluff','<b>80 %</b>']])}
<p>On estime la taille de chaque paquet, puis on fait la moyenne. Pour aller vite, partez de <b>50 %</b> et ajustez : chaque dixième de sa range qui vous domine enlève 3 points, chaque dixième que vous dominez en ajoute 3.</p>
<p><b>Pourquoi 3 points ?</b> Entre 50 et 80, il y a 30 points d’écart. Un dixième de 30, c’est 3. Même chose entre 50 et 20.</p>
${kSit({t:'Trois paquets',h:'Ad Qc',b:'Qh 8s 5s',ctx:`${kPot([['Pot','40'],['Mise adverse','40'],['À payer','40']])}Il peut avoir un brelan ou une double paire (2 fois sur 10), un gros tirage (3 fois sur 10), une dame plus faible, une petite paire ou un bluff (5 fois sur 10).`,q:'Quelle est votre équité, et payez-vous ?',s:['Départ : 50 %.','Il domine dans 2 dixièmes : −6.','Vous dominez dans 5 dixièmes : +15.','Total : <b>59 %</b>. Avec la formule : 0,2 × 20 + 0,3 × 50 + 0,5 × 80 = 4 + 15 + 40 = 59.','Prix : le pot → 33 %.'],c:'<b>Payer</b>, avec une grande marge.'})}
<h3>Les valeurs changent à chaque carte</h3>
<p>Plus il reste de cartes à venir, plus la main dominée peut se sauver. Au turn, elle n’a plus qu’une chance : les paquets s’écartent.</p>
${pTab(['Moment','Il me domine','Serré','Je le domine','Par dixième'],[['Flop','20 %','50 %','80 %','<b>3 points</b>'],['Turn','10 %','50 %','90 %','<b>4 points</b>'],['River','0 %','50 %','100 %','<b>5 points</b>']])}
<p>3, 4, 5 : un point de plus à chaque carte. Ces valeurs ont été vérifiées sur des centaines de situations de l’application. L’estimation tombe en général à 3 ou 4 points du calcul exact, parfois à 15 dans un cas particulier.</p>
<h3>À la river, encore plus simple</h3>
<p>Il n’y a plus de carte à venir : soit vous gagnez, soit vous perdez. Avec une main moyenne, vous ne battez que ses bluffs. La question devient : <b>« bluffe-t-il plus souvent que le prix ? »</b></p>
${kSit({t:'Attraper un bluff',h:'Jc Js',b:'Kd 8h 4s 3c 2d',ctx:kPot([['Pot','100'],['Mise adverse','50'],['À payer','50']])+'Vous pensez qu’il a un roi ou mieux, ou rien.',q:'Combien de fois doit-il bluffer pour que vous payiez ?',s:['Prix d’un demi-pot : <b>25 %</b>.','Vous gagnez exactement quand il bluffe.','Il faut donc un bluff au moins <b>1 fois sur 4</b>.'],c:'Payez contre un joueur agressif, couchez-vous contre un joueur qui ne bluffe jamais. Aucun autre calcul n’est utile.'})}
<h3>Où l’estimation se trompe</h3>
${pWu(['On oublie des mains : après chaque mise adverse, demandez-vous ce qu’il aurait checké.','On compte le paquet « il me domine » trop petit parce qu’on aime sa main.','À plusieurs adversaires, la moyenne ne marche plus : il faut battre tout le monde. Enlevez au moins 10 à 15 points par joueur en plus.'])}
`},keys:['Trois paquets au flop : 20, 50 et 80 %.','Départ 50, puis 3 points par dixième au flop, 4 au turn, 5 à la river.','À la river : bluffe-t-il plus souvent que le prix ?','Joueurs en plus : enlevez 10 à 15 points chacun.'],
 quiz:['kx_f3pack','kx_f3pack','kx_fprice'],go:[['M’entraîner aux ranges pendant la partie','pkcoach:rng:quiz'],['Revoir l’équité contre une range','kmath:k12']]},

{id:'k22',t:'Vos chances réelles avant le flop, et la part que vous encaissez',min:15,body:()=>{kN=0;return`
<p>Le coach affiche parfois « 20,6 % × 86 % = 17,8 % ». Ce chapitre explique les deux nombres, puis donne une méthode pour trouver le résultat <b>de tête, en dix secondes</b>.</p>
<h3>Deux nombres différents</h3>
<p><b>L’équité brute</b> répond à : « si on retournait toutes les cartes maintenant et qu’on laissait venir les cinq cartes du milieu, combien de fois gagnerais-je ? »</p>
<p><b>Vos chances réelles</b> répondent à : « combien de fois vais-je vraiment ramasser le pot ? » C’est moins, car il reste trois tours de mise.</p>
<p>Imaginez 100 billets de loterie, dont 30 gagnants. On vous demande de payer plusieurs fois avant le tirage, et vous jetez parfois un billet avant la fin. Si 5 des billets jetés étaient gagnants, vous n’encaissez que 25 lots. Au poker, jeter le billet, c’est vous coucher face à une mise.</p>
${kSt(['Équité brute : 30 victoires sur 100.','Vous vous couchez dans 5 de ces coups.','Il reste 25 victoires : vous encaissez 25 ÷ 30 = <b>83 %</b> de votre part.'])}
<h3>Qui encaisse bien, qui encaisse mal ?</h3>
${pTab(['Ce qui compte','Effet','Pourquoi'],[
['Cartes assorties, ou paire','Bon','Vous savez vite si vous avez touché, ou vous gardez un tirage pour rester dans le coup'],
['Cartes dépareillées','Mauvais','Elles donnent souvent une paire fragile, difficile à défendre face à trois mises'],
['Parler après le relanceur','Bon','Vous voyez ce qu’il fait avant de décider, et vous voyez parfois une carte gratuite'],
['Ne pas parler en dernier','Mauvais','Vous décidez à l’aveugle, et il peut vous pousser dehors'],
['Être à tapis','Vous gardez 100 %','Plus personne ne peut vous faire abandonner']])}
<h3>La méthode de tête</h3>
<h4>1. L’échelle : votre point de départ</h4>
<p>Vos chances contre <b>un</b> joueur ordinaire qui relance. Six marches à retenir :</p>
<div class="klad">${COLAD.map(([v,l])=>`<div><b>${v}</b><i style="width:${v}%"></i><span>${l}</span></div>`).join('')}</div>
<h4>2. Le relanceur</h4>
<p>Un joueur <b>très serré</b>, qui relance moins d’une main sur dix, a surtout de très bonnes cartes. Enlevez 10 sur les trois premières marches, 5 sur les autres. Un joueur <b>très large</b>, qui relance plus de 3 mains sur 10 : ajoutez 5.</p>
<h4>3. Le nombre d’adversaires</h4>
${pTab(['Adversaires','Vous gardez','Exemple avec 45 %'],[['1','tout','45 %'],['2','<b>les deux tiers</b>','30 %'],['3','<b>la moitié</b>','environ 22 %']])}
<h4>4. La part que vous encaissez</h4>
${pTab(['Votre main','Vous parlez après lui','Vous ne parlez pas en dernier'],[['Paire, assorties, ou as avec valet et mieux','<b>tout</b>','<b>un dixième en moins</b>'],['Autres cartes dépareillées','<b>un dixième en moins</b>','<b>un quart en moins</b>']])}
<p>Un dixième, c’est facile : 30 devient 27. Pour un quart, prenez la moitié de la moitié : 40 devient 30.</p>
${kSit({t:'Petite main contre un joueur serré',h:'Kd 9c',ctx:kPot([['Au milieu','8'],['À payer','5'],['Pot final','13']])+'Un joueur qui ne relance que 7 % de ses mains a mis 5. Vous êtes au bouton : vous parlerez après lui.',q:'Vos chances réelles, et payez-vous ?',s:['Échelle : roi-neuf dépareillés, tout le reste → 30.','Très serré : −5 → 25.','Dépareillées, mais vous parlez après lui : un dixième en moins → <b>environ 23 %</b>. (Calcul complet : 27 %.)','Prix : 5 ÷ 13 = <b>38 %</b>.'],c:'<b>Se coucher</b>. Il manque une quinzaine de points : même une estimation approximative suffit.'})}
${kSit({t:'Défendre sa grosse blinde',h:'8s 7s',ctx:kPot([['Au milieu','8'],['À payer','3'],['Pot final','11']])+'Le bouton relance à 5 avec beaucoup de mains, environ 35 %. Vous avez déjà mis 2, et vous parlerez avant lui après le flop.',q:'Le prix est-il bon ?',s:['Échelle : autre main assortie → 35.','Très large : +5 → 40.','Assorties, mais vous ne parlez pas en dernier : un dixième en moins → <b>36 %</b>. (Calcul complet : 35 %.)','Prix : 3 ÷ 11 = <b>27 %</b>.'],c:'<b>Payer</b>. Votre blinde déjà posée rend le prix très bas.'})}
${kSit({t:'Deux adversaires',h:'Ac 5d',ctx:kPot([['Au milieu','15'],['À payer','4'],['Pot final','19']])+'Un joueur ordinaire relance à 6, un autre suit. Vous êtes à la grosse blinde.',q:'L’as suffit-il ?',s:['Échelle : as faible → 40.','Deux adversaires : les deux tiers → 27.','Dépareillées et vous ne parlez pas en dernier : un quart en moins → <b>20 %</b>. (Calcul complet : 16 %.)','Prix : 4 ÷ 19 = <b>21 %</b>.'],c:'De tête, c’est serré : on suit alors le tableau de sa position. Le calcul complet dit <b>se coucher</b>. L’as faible est souvent dominé par un as plus fort.'})}
${kSit({t:'À tapis, on garde tout',h:'Ah Qc',ctx:kPot([['Au milieu','27'],['À payer','22'],['Pot final','49']])+'Le bouton pousse ses 24 jetons avec environ 35 % de ses mains. Vous êtes à la grosse blinde.',q:'Quelle étape faut-il sauter ?',s:['Échelle : as-dame → 60.','Très large : +5 → <b>65 %</b>. (Calcul complet : 62 %.)','Il est à tapis : aucune mise à venir. <b>On saute l’étape 4.</b>','Prix : 22 ÷ 49 = <b>45 %</b>.'],c:'<b>Payer</b>, avec une grande marge.'})}
<h3>Et après le flop ?</h3>
<p>On change de méthode. Avec un tirage : outs × 2. Compter une seule carte, au lieu de × 4, est déjà une façon prudente de tenir compte des mises à venir. Avec une main faite : les trois paquets du chapitre précédent.</p>
<h3>Est-ce fiable ?</h3>
<p>Nous avons comparé cette méthode au calcul complet de l’application, pour toutes les mains de départ. L’erreur moyenne est de <b>moins de 3 points</b>, et elle reste sous 6 points neuf fois sur dix. Quand vos chances et le prix sont séparés de plus de 5 points, la décision est la même presque à chaque fois.</p>
${pWu(['Elle sous-estime beaucoup les as et les rois servis. Peu importe : avec eux, vous relancez, vous ne calculez pas un prix.','Le calcul complet repose lui-même sur des repères d’expérience pour la part encaissée. Il donne un ordre de grandeur.'])}
<div class="keybox"><h3>À une vraie table</h3><p>Avant le flop, commencez toujours par le <b>tableau de votre position</b> : c’est de la mémoire, pas du calcul. Cette méthode sert quand le tableau hésite, quand le prix est inhabituel, ou à la grosse blinde.</p></div>
`},keys:['Chances réelles = équité brute × part encaissée.','Échelle : 70, 60, 50, 40, 35, 30.','Deux adversaires : les deux tiers. Trois : la moitié.','Dépareillées et mal placé : un quart en moins. À tapis : on garde tout.'],
 quiz:['kx_freal','kx_freal','kx_fprice'],go:[['M’entraîner pendant la partie','pkcoach:base:quiz'],['Revoir l’équité','kmath:k09']]},

{id:'k20',t:'Miser et bluffer sans calculatrice',min:13,body:()=>{kN=0;return`
<p>Quand c’est à vous de miser, une seule question : <b>« combien de fois doit-il se coucher ? »</b> La réponse dépend de la taille de la mise et de vos chances quand il paie.</p>
<h3>Abandons nécessaires</h3>
${pTab(['Votre mise','Rien en main','Ventrale (9 %)','Couleur (20 %)','Gros tirage (33 %)'],[[.5,'½ pot'],[2/3,'⅔ du pot'],[1,'Pot']].map(([s,l])=>[l,...[0,.09,.2,.33].map(e=>`<b>${kPc(kNeedF(s,e),0)}</b>`)]))}
<p>Regardez la colonne « Couleur ». Une mise d’un demi-pot n’a besoin que d’un abandon sur onze environ. Voilà pourquoi on bluffe d’abord <b>avec ses tirages</b>, et rarement avec rien. Le calcul suppose une seule carte à venir et aucune autre mise ensuite.</p>
<h3>Estimer s’il va se coucher</h3>
${pTab(['Il a probablement…','Il se couche'],[['Rien du tout','Souvent, plus d’une fois sur deux'],['Une petite paire','Parfois, selon la taille de la mise'],['Une belle paire ou mieux','Presque jamais']])}
<p>Puis corrigez selon la personne. Un joueur qui paie tout : pas de bluff. Deux adversaires ou plus : les abandons se multiplient. Si chacun se couche une fois sur deux, les deux ne se couchent ensemble qu’une fois sur quatre.</p>
${kSit({t:'Semi-bluff au turn',h:'Qs Js',b:'As 8s 4d 3h',ctx:kPot([['Pot','60'],['Votre mise envisagée','30']])+'Il a checké deux fois. Vous pensez qu’il lâche environ une fois sur trois.',q:'Faut-il miser ?',s:['Demi-pot avec un tirage couleur : il faut environ <b>9 %</b> d’abandons.','Vous en attendez 33 %.'],c:'<b>Miser</b>. Aucun calcul d’espérance n’était nécessaire : 33 est très au-dessus de 9.'})}
${kSit({t:'Bluff à la river',h:'Qs Js',b:'As 8s 4d 3h 2c',ctx:kPot([['Pot','120'],['Votre mise envisagée','80']])+'Le tirage est raté. Contre ce joueur, vous estimez 25 % d’abandons.',q:'Faut-il bluffer ?',s:['⅔ du pot, sans aucune chance de gagner si on vous paie : il faut <b>40 %</b>.','Vous en attendez 25 %.'],c:'<b>Checker</b>, et perdre le minimum.'})}
<h3>Miser une bonne main</h3>
<p>Quand vous êtes presque sûr d’être devant, comparez simplement <b>taille × fréquence de paiement</b>. 50 payé 6 fois sur 10 vaut 30. 100 payé 4 fois sur 10 vaut 40. Contre quelqu’un qui paie facilement, la grosse mise l’emporte presque toujours.</p>
<p>Les bots de l’application se couchent rarement après le flop, comme beaucoup de joueurs amateurs. Contre eux : peu de bluffs purs, et des mises plus grosses avec vos bonnes mains.</p>
`},keys:['Bluff pur : ½ pot 33 %, ⅔ 40 %, pot 50 %.','Un tirage couleur divise ce besoin presque par deux, ou plus.','Un joueur qui paie tout : zéro bluff.','Bonne main : taille × fréquence de paiement.'],
 quiz:['kx_ffold','kx_ffold','kx_valuesize'],go:[['M’entraîner à miser pendant la partie','pkcoach:mis:quiz'],['Revoir l’EV d’un bluff','kmath:k08']]},

{id:'k21',t:'Une main complète en temps réel, et votre programme',min:15,body:()=>{kN=0;return`
<p>Une seule main, du début à la fin, avec ce qu’on se dit vraiment dans sa tête. Essayez de répondre avant d’ouvrir chaque solution, en moins de quinze secondes.</p>
<p>Blindes 1/2, tapis de 200. Le cutoff relance à 6. Vous êtes au bouton avec ${kc('Js Ts')}.</p>
${kSit({t:'Avant le flop',h:'Js Ts',ctx:'Le cutoff relance à 6, personne d’autre n’est entré.',q:'Que faites-vous, et quel calcul faites-vous ?',s:['« J-10 assortis, au bouton, contre une ouverture de fin de parole : c’est dans mon tableau. »','Aucun calcul.'],c:'<b>Suivre</b>. Les blindes se couchent, le pot est de 15.'})}
${kSit({t:'Flop',h:'Js Ts',b:'9s 8d 2s',ctx:kPot([['Pot','15'],['Mise adverse','10'],['À payer','10']]),q:'Le prix, vos chances, votre décision ?',s:['« 25 au milieu, je paie 10 : 2,5 fois. 1 sur 3,5, un peu moins de <b>30 %</b>. »','« Couleur et deux bouts : 15 outs. Une carte : <b>30 %</b>. »','« À égalité sur une seule carte, et j’en verrai souvent deux, en position. »'],c:'<b>Continuer</b>. Suivre et relancer sont tous les deux bons. Ici vous suivez, le pot passe à 35.'})}
${kSit({t:'Turn',h:'Js Ts',b:'9s 8d 2s 3h',ctx:kPot([['Pot','35'],['Mise adverse','25'],['À payer','25'],['Tapis après paiement','159']]),q:'Rien n’est tombé. Payez-vous encore ?',s:['« 60 au milieu, je paie 25 : 2,4 fois. <b>29 %</b>. »','« 15 outs × 2 : <b>30 %</b>. » (exact : 32,6 %)','« C’est payé tout juste, et il reste 159 derrière : tout ce que je gagne après est du bonus. »'],c:'<b>Payer</b>. Le pot passe à 85.'})}
${kSit({t:'River',h:'Js Ts',b:'9s 8d 2s 3h Qc',ctx:kPot([['Pot','85'],['Tapis restants','159']])+'Vous avez la quinte, la meilleure main possible. Il checke. Vous pensez qu’il paie 40 six fois sur dix, 85 quatre fois sur dix, 159 deux fois sur dix.',q:'Combien misez-vous ?',s:['« 40 × 6 dixièmes = 24. »','« 85 × 4 dixièmes = <b>34</b>. »','« 159 × 2 dixièmes ≈ 32. »'],c:'<b>Miser le pot</b>. Contre un joueur qui paie tout, vous iriez à tapis.'})}
<div class="keybox"><h3>Le compte</h3><p>Quatre décisions, une dizaine de petits calculs, jamais une formule complète.</p></div>
<h3>Votre programme</h3>
${pTab(['Étape','Ce que vous faites','Vous passez à la suite quand…'],[
['1. Observer','Une vingtaine de mains, l’essentiel affiché. Lisez la ligne « À la table » de chaque aide.','Vous savez d’où vient chaque nombre'],
['2. Répondre','Le coach vous interroge sur l’essentiel, sans limite de temps.','8 bonnes réponses sur 10'],
['3. Accélérer','Même quiz, 30 secondes par question, puis 15.','8 sur 10 en 15 secondes'],
['4. Élargir','Tirages, puis ranges, puis mises. Un groupe à la fois.','8 sur 10 dans chaque groupe'],
['5. Voler seul','Coach coupé pendant une partie. Puis rejouez avec les aides et comparez.','Vos décisions ne changent plus'],])}
<p>Dans « Choisir mes aides », vous réglez le temps par question. « Vos résultats par calcul » montre ce qui résiste, et un bouton relance le quiz sur ces seuls points.</p>
<p class="note">Dans la plupart des clubs et sur les sites en ligne, l’aide d’un logiciel pendant une vraie partie est interdite. Ce coach sert à s’entraîner ici, pour ne plus en avoir besoin ailleurs.</p>
`},keys:['Avant le flop : la mémoire. Après : prix, chances, comparaison.','Observer, répondre, accélérer, élargir, jouer seul.','Un groupe de calculs à la fois.','8 bonnes réponses sur 10 avant d’avancer.'],
 quiz:['kx_fgo','kx_fprice','kx_fmarge'],go:[['Étape 1 : observer','pkcoach:base:show'],['Étape 2 : me faire interroger','pkcoach:base:quiz'],['Étape 5 : jouer sans coach','pkcoach:base:off']]}
]});
