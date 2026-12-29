/* ================= ANALYSE D'UNE STRATÉGIE PERSO : historique réel + simulation longue ================= */
const PZS_CODE=`// Passe + zéro + sixains : 22 jetons d'une unité par coup
//   18 sur Passe (19 à 36), 1 sur le zéro,
//   1 sur chacun des sixains 19-24, 25-30 et 31-36.
// Après un coup gagnant, on ne joue pas le tour suivant.
// Après une perte, on rejoue tout de suite.
if (etat.dernierGain > 0) return [];
const u = etat.unite;
return [
  { cible: 'passe', mise: 18 * u },
  { cible: '0', mise: u },
  { cible: '19-20-21-22-23-24', mise: u },
  { cible: '25-26-27-28-29-30', mise: u },
  { cible: '31-32-33-34-35-36', mise: u }
];`;
const P7C_CODE=`// 7 pleins + colonnes 1 et 3 : 25 jetons d'une unité, mise fixe à chaque tour
//   1 sur chacun des numéros 0, 5, 11, 17, 23, 29 et 35,
//   9 sur la 1re colonne (1, 4, 7… 34) et 9 sur la 3e colonne (3, 6, 9… 36).
const u = etat.unite;
return [
  ...[0, 5, 11, 17, 23, 29, 35].map(n => ({ cible: String(n), mise: u })),
  { cible: 'c1', mise: 9 * u },
  { cible: 'c3', mise: 9 * u }
];`;
const FIBP_CODE=K=>`// Fibonacci avec pause dès ${K} pertes
// Suite des mises : 1, 1, 2, 3, 5, 8, 13, 21… unités.
// Perte : on avance d'un cran. Gain : on recule de deux crans.
// Dès qu'on est à ${K} crans ou plus (mise de ${[1,1,2,3,5,8,13,21,34][K]} unités ou plus),
// on laisse passer un lancer avant chaque mise.
// Revenu sous ${K} crans (mise de ${[1,1,2,3,5,8,13,21,34][K-1]} ou moins), on remise à chaque lancer.
// La chance jouée est celle choisie dans l'assistant ou le Labo (rouge par défaut).
const K = ${K};
const F = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765, 10946];
const m = etat.memo;
if (m.cran === undefined) { m.cran = 0; m.enPause = false; m.aJoue = false; }
if (m.aJoue) {                       // résultat de la dernière mise jouée
  if (etat.dernierGain > 0) m.cran = Math.max(0, m.cran - 2);
  else if (etat.dernierGain < 0) m.cran = Math.min(F.length - 1, m.cran + 1);
  m.aJoue = false;
}
if (m.cran >= K && !m.enPause) { m.enPause = true; return []; }   // lancer de pause
m.enPause = false; m.aJoue = true;
return [{ cible: etat.chance, mise: F[m.cran] * etat.unite }];`;
const FIBCC_CODE=K=>`// Fibonacci « coupe-circuit » au cran ${K}
// Suite des mises : 1, 1, 2, 3, 5, 8, 13, 21… unités.
// Perte : on avance d'un cran. Gain : on recule de deux crans.
// Si une série de pertes nous amène au cran ${K}, on accepte la perte de la séquence
// (${[1,1,2,3,5,8,13,21,34,55,89][K+1]-1} unités au plus) et on repart à 1 unité.
// La perte d'une séquence est ainsi plafonnée : fini les mises qui s'envolent.
const K = ${K};
const F = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765, 10946];
const m = etat.memo;
if (m.cran === undefined) { m.cran = 0; m.aJoue = false; }
if (m.aJoue) {
  if (etat.dernierGain > 0) m.cran = Math.max(0, m.cran - 2);
  else if (etat.dernierGain < 0) m.cran = m.cran + 1;
  if (m.cran >= K) m.cran = 0;           // coupe-circuit : on encaisse la perte, on repart à zéro
  m.aJoue = false;
}
m.aJoue = true;
return [{ cible: etat.chance, mise: F[m.cran] * etat.unite }];`;
const FIBBOUC_CODE=`// Fibonacci « Bouclier » : coupe-circuit au cran 6 + unité proportionnelle au capital
// 1) Suite des mises 1, 1, 2, 3, 5, 8 unités ; perte : un cran de plus, gain : deux crans de moins.
// 2) Au cran 6 (5 pertes nettes), on accepte la perte (20 unités au plus) et on repart à 1 unité.
// 3) L'unité est recalculée au début de chaque séquence : même pourcentage du capital
//    qu'au départ (unité de départ / capital de départ). Après des pertes, les mises
//    rétrécissent d'elles-mêmes ; après des gains, elles grandissent.
const K = 6;
const F = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
const m = etat.memo;
if (m.cran === undefined) { m.cran = 0; m.aJoue = false; m.u = etat.unite; }
if (m.aJoue) {
  if (etat.dernierGain > 0) m.cran = Math.max(0, m.cran - 2);
  else if (etat.dernierGain < 0) m.cran = m.cran + 1;
  if (m.cran >= K) m.cran = 0;
  m.aJoue = false;
}
if (m.cran === 0) m.u = Math.max(1, Math.floor(etat.bankroll * etat.unite / etat.bankrollInitiale));
m.aJoue = true;
return [{ cible: etat.chance, mise: F[m.cran] * m.u }];`;
const FIBOBJ_CODE=`// Fibonacci « Objectif » : Fibonacci classique + objectif de séance + stop-loss dur
// Suite des mises 1, 1, 2, 3, 5, 8, 13… unités ; perte : un cran de plus, gain : deux crans de moins.
// On s'arrête dès que la séance gagne OBJECTIF unités.
// On ne peut jamais perdre plus de STOP unités : la mise est réduite au reste autorisé,
// et la séance s'arrête quand ce reste est épuisé.
// Réglages conseillés : OBJECTIF 5 et STOP 20 → environ 76 % de séances gagnantes,
// 77,8 % avec la partage (le maximum théorique, celui du jeu audacieux, est 78,5 %).
// Changez-les ci-dessous pour un autre profil (ex. 10 et 30 : environ 70 % de séances gagnantes).
const OBJECTIF = 5, STOP = 20;
const F = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765, 10946];
const m = etat.memo, u = etat.unite;
if (m.cran === undefined) { m.cran = 0; m.aJoue = false; }
if (m.aJoue) {
  if (etat.dernierGain > 0) m.cran = Math.max(0, m.cran - 2);
  else if (etat.dernierGain < 0) m.cran = Math.min(F.length - 1, m.cran + 1);
  m.aJoue = false;
}
const resultat = etat.bankroll - etat.bankrollInitiale;
if (resultat >= OBJECTIF * u) return null;                 // objectif atteint : on arrête
const reste = etat.bankroll - (etat.bankrollInitiale - STOP * u);
if (reste < 1) return null;                                // stop-loss atteint : on arrête
m.aJoue = true;
return [{ cible: etat.chance, mise: Math.min(F[m.cran] * u, reste) }];`;
const OBJ1PC_CODE=`// Objectif 1 % par centaine
// Palier = capital de jeu arrondi à la centaine inférieure (100 € au minimum).
// Objectif d'un cycle = 1 % du palier : 1 € de 100 à 199 €, 2 € de 200 à 299 €, etc.
// Au début d'un cycle, on fixe la cible : capital actuel + objectif.
// Chaque mise vaut ce qu'il manque pour atteindre la cible si elle gagne (chance simple, payée 1 pour 1).
//   Exemple à 100 € : cible 101 €, on mise 1 €. Perdu (99 €) : on mise 2 €. Perdu (97 €) : 4 €…
// Dès que la cible est atteinte, nouveau cycle avec l'objectif du palier du moment
//   (à 165 € on vise toujours 1 €, à 200 € on vise 2 €).
// Si le capital ne suffit plus pour la mise nécessaire, on mise tout ce qui reste.
const m = etat.memo;
const palier = Math.max(100, Math.floor(etat.bankroll / 100) * 100);
if (m.cible === undefined || etat.bankroll >= m.cible - 1e-9) {
  m.objectif = palier / 100;
  m.cible = etat.bankroll + m.objectif;
}
const mise = Math.round((m.cible - etat.bankroll) * 100) / 100;
return [{ cible: etat.chance, mise: Math.min(mise, etat.bankroll) }];`;
const OBJ1PC_PAUSE_CODE=`// Objectif 1 % par centaine + pause en série (stratégie de TEST)
// Identique à « Objectif 1 % par centaine », mais après PAUSE pertes d'affilée,
// on arrête de miser et on regarde la roulette tourner jusqu'à voir un gain (rouge si vous jouez rouge),
// puis on reprend la progression là où elle en était.
// Les calculs et backtests (onglet Fibonacci+, section 3) montrent que cette pause
// ne change pas le risque de chaque mise jouée : la bille n'a pas de mémoire.
// Elle sert à le vérifier vous-même dans le Labo, sur les mêmes tirages que la version sans pause.
const PAUSE = 4;
const m = etat.memo;
if (m.aJoue && etat.dernierGain < 0) m.pertes = (m.pertes || 0) + 1;
if (m.aJoue && etat.dernierGain > 0) m.pertes = 0;
if (m.enPause) {                                   // on observe sans miser
  const n = etat.historique[etat.historique.length - 1];
  if (n !== undefined && gagnant(n)) { m.enPause = false; m.pertes = 0; }
  else { m.aJoue = false; return []; }
}
const palier = Math.max(100, Math.floor(etat.bankroll / 100) * 100);
if (m.cible === undefined || etat.bankroll >= m.cible - 1e-9) {
  m.objectif = palier / 100; m.cible = etat.bankroll + m.objectif; m.pertes = 0;
}
if (m.pertes >= PAUSE) { m.enPause = true; m.aJoue = false; return []; }
m.aJoue = true;
const mise = Math.round((m.cible - etat.bankroll) * 100) / 100;
return [{ cible: etat.chance, mise: Math.min(mise, etat.bankroll) }];

function gagnant(n) {
  const rouges = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  if (n === 0) return false;
  switch (etat.chance) {
    case 'rouge': return rouges.includes(n);
    case 'noir': return !rouges.includes(n);
    case 'pair': return n % 2 === 0;
    case 'impair': return n % 2 === 1;
    case 'manque': return n <= 18;
    default: return n >= 19;
  }
}`;
const C4E_CODE=(FIB,CUT=false)=>`// Cycle 4 étapes ${CUT===1?'(mise fixe à l’étape 1)':CUT?'(martingale 4-8-16 puis on accepte la perte)':FIB?'(étape 1 en Fibonacci)':'(martingale puis Fibonacci)'}
// L'unité est la mise de l'étape 1 (4 € dans l'exemple : bankroll 100 €, unité 4 €).
// Étape 1 : 1 unité sur la chance choisie (rouge par défaut).
${CUT===1?`//   Mise fixe : toujours 1 unité (4 €), même après plusieurs pertes.
//   Dès qu'une mise de l'étape 1 passe, on passe à l'étape 2 (les pertes d'avant sont acceptées).`:CUT?`//   Perte : martingale, on double : 4 €, 8 €, 16 €.
//   Si les 3 mises sont perdues (−28 €), on accepte la perte : nouveau cycle, retour à 4 €.
//   Si l'une passe, le cycle est à +1 unité (+4 €) : étape 2.`:FIB?`//   Tant que l'étape 1 n'est pas validée, on suit Fibonacci (1, 1, 2, 3, 5, 8… unités) :
//   perte = un cran de plus, gain = deux crans de moins.
//   L'étape 1 est validée dès que le cycle est à +1 unité (+4 €).`:`//   Perte : martingale, on double (4 € puis 8 €).
//   Après 2 pertes de suite (−12 €), on passe en Fibonacci avec une unité
//   Fibonacci de 4 unités (16 €) : 16, 16, 32, 48, 80… Perte = un cran de plus,
//   gain = deux crans de moins. L'étape 1 est validée dès que le cycle est à +1 unité (+4 €).`}
// Étape 2 : ½ unité sur la 1re colonne + ½ unité sur la 3e colonne (2 € + 2 €).
//   Gagné : +½ unité, étape 3. Perdu (2e colonne ou zéro) : retour à l'étape 1.
// Étape 3 : ½ unité sur la 1re douzaine + ½ unité sur la 3e douzaine.
//   Gagné : étape 4. Perdu : retour à l'étape 1 (+½ unité sécurisée sur le cycle).
// Étape 4 : 1 unité sur pair. Gagné : tour complet (+3 unités). Perdu : +1 unité sécurisée.
//   Dans les deux cas, nouveau cycle à l'étape 1.
// Mode défensif : dès que la bankroll tombe à 50 % de la bankroll initiale ou moins
//   (50 € sur 100 €), on ne joue plus que ½ unité sur la 1re douzaine + ½ unité
//   sur la 3e douzaine (2 € + 2 €) à chaque tour. Revenu au-dessus du seuil,
//   on repart sur un nouveau cycle à l'étape 1 (${CUT===1?'le cycle en cours est abandonné':CUT?'la martingale en cours est abandonnée':'la martingale ou le Fibonacci en cours est abandonné'}).
const SEUIL_DEFENSE = 0.5;       // part de la bankroll initiale (0 pour désactiver)
const FIB_ETAPE1 = ${FIB};        // true : Fibonacci dès la première perte
${CUT?`const COUPE_CIRCUIT = ${CUT};         // ${CUT===1?'1 : mise fixe (mettre 3 pour la martingale 4-8-16)':'mises de martingale avant d’accepter la perte (4, 8, 16)'}
`:`const PERTES_MARTINGALE = 2;     // pertes en martingale avant de passer en Fibonacci
`}${CUT?'':`const UNITE_FIB = ${FIB?1:4};    // unité Fibonacci, en unités (4 × 4 € = 16 €)
`}const CHANCE_ETAPE4 = 'pair';    // ou 'impair'
const F = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181];
const u = etat.unite, m = etat.memo;
const nouveauCycle = () => { m.etape = 1; m.cycle = 0; m.pertes = 0; m.fib = FIB_ETAPE1; m.cran = 0; };
if (m.etape === undefined) { nouveauCycle(); m.aJoue = false; m.defense = false; }
if (m.aJoue && m.defense) m.aJoue = false;   // le dernier coup était défensif : il ne compte pas dans le cycle
if (etat.bankroll <= SEUIL_DEFENSE * etat.bankrollInitiale + 1e-9) {
  m.defense = true;
  return [{ cible: 'd1', mise: u / 2 }, { cible: 'd3', mise: u / 2 }];
}
if (m.defense) { m.defense = false; nouveauCycle(); }
if (m.aJoue) {
  const g = etat.dernierGain;
  m.cycle += g;
  if (m.etape === 1) {
    if (m.fib) {
      m.cran = g > 0 ? Math.max(0, m.cran - 2) : Math.min(F.length - 1, m.cran + 1);
      if (m.cycle >= u - 1e-9) m.etape = 2;
    } else if (g > 0) m.etape = 2;
${CUT?`    else if (++m.pertes >= COUPE_CIRCUIT) nouveauCycle();   // ${CUT===1?'perte acceptée, on rejoue 1 unité':'4-8-16 perdus : on accepte la perte'}
`:`    else if (++m.pertes >= PERTES_MARTINGALE) { m.fib = true; m.cran = 0; }
`}  } else if (m.etape === 2 || m.etape === 3) {
    if (g > 0) m.etape++; else nouveauCycle();
  } else nouveauCycle();
}
m.aJoue = true;
if (m.etape === 1) {
  const mise = ${CUT?'u * Math.pow(2, m.pertes)':'m.fib ? F[m.cran] * UNITE_FIB * u : u * Math.pow(2, m.pertes)'};
  return [{ cible: etat.chance, mise }];
}
if (m.etape === 2) return [{ cible: 'c1', mise: u / 2 }, { cible: 'c3', mise: u / 2 }];
if (m.etape === 3) return [{ cible: 'd1', mise: u / 2 }, { cible: 'd3', mise: u / 2 }];
return [{ cible: CHANCE_ETAPE4, mise: u }];`;
const MROT_CODE=`// Martingale tournante sur les chances simples
// Mise de base : 1 unité (5 € dans l'exemple).
// Perte : on double la mise et on reste sur la même chance.
// Gain : on revient à 1 unité et on passe à la chance suivante :
//   rouge → pair → manque (1-18) → noir → impair → passe (19-36) → rouge…
// Le zéro fait perdre toutes ces mises.
const ORDRE = ['rouge', 'pair', 'manque', 'noir', 'impair', 'passe'];
const PERTES_MAX = 0;   // 0 : martingale sans limite ; ex. 4 : on accepte la perte après 4 mises perdues
const m = etat.memo, u = etat.unite;
if (m.i === undefined) { m.i = 0; m.pertes = 0; m.aJoue = false; }
if (m.aJoue) {
  if (etat.dernierGain > 0) { m.pertes = 0; m.i = (m.i + 1) % ORDRE.length; }
  else if (etat.dernierGain < 0) {
    m.pertes++;
    if (PERTES_MAX > 0 && m.pertes >= PERTES_MAX) m.pertes = 0;
  }
}
m.aJoue = true;
return [{ cible: ORDRE[m.i], mise: u * Math.pow(2, m.pertes) }];`;
const FROT_CODE=`// Fibonacci tournant sur les chances simples
// Suite des mises : 1, 1, 2, 3, 5, 8, 13, 21… unités.
// Perte : on avance d'un cran et on reste sur la même chance.
// Gain : on recule de deux crans.
// La chance est validée, et on passe à la suivante, quand :
//   - le premier coup de la série gagne (on est en gain d'une unité), ou
//   - un gain nous ramène au premier 1 de la suite (retour à la mise de base).
// Ordre des chances : rouge → pair → manque (1-18) → noir → impair → passe (19-36) → rouge…
const ORDRE = ['rouge', 'pair', 'manque', 'noir', 'impair', 'passe'];
const VALIDER_SUR_SOLDE = false;  // true : il faut en plus que la série soit revenue à 0 € ou mieux
const F = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181];
const m = etat.memo, u = etat.unite;
if (m.i === undefined) { m.i = 0; m.cran = 0; m.serie = 0; m.aJoue = false; }
if (m.aJoue) {
  const g = etat.dernierGain;
  m.serie += g;
  if (g > 0) {
    m.cran = Math.max(0, m.cran - 2);
    if (m.cran === 0 && (!VALIDER_SUR_SOLDE || m.serie >= -1e-9)) {
      m.i = (m.i + 1) % ORDRE.length; m.serie = 0;
    }
  } else if (g < 0) m.cran = Math.min(F.length - 1, m.cran + 1);
}
m.aJoue = true;
return [{ cible: ORDRE[m.i], mise: F[m.cran] * u }];`;
const FROT2_CODE=K=>`// Fibonacci tournant avec changement de chance dans les séries de pertes${K===1?' (variante : changement à chaque perte dès 5 unités)':''}
// Suite des mises : 1, 1, 2, 3, 5, 8, 13, 21… unités.
// Perte : on avance d'un cran. Gain : on recule de deux crans (ex. gain à 8 → on mise 3).
// Ordre des chances : rouge → pair → manque (1-18) → noir → impair → passe (19-36) → rouge…
// 3e douzaine : après le 19-36, on la joue (à la mise de base, jamais pendant une remontée)
//   seulement si l'on a 2 unités de plus que la somme où l'on était avant la dernière série de pertes
//   (au départ : la bankroll initiale). Sinon on revient directement au rouge.
//   Si la douzaine perd, la remontée Fibonacci se fait sur la chance suivante (rouge).
// On passe à la chance suivante :
//   - quand un gain nous ramène à la mise de base (1 unité) : premier coup gagné,
//     ou série rattrapée (ex. 106 € sur noir, perte, perte, gain → retour à 106 €) ;
//   - quand une perte nous fait atteindre 5 unités (on garde le cran du Fibonacci) ;
${K===1?`//   - puis, tant que la mise est d'au moins 5 unités, à chaque nouvelle perte.`:`//   - puis, tant que la mise est d'au moins 5 unités, toutes les 2 pertes consécutives.`}
// Après un gain sans retour à la mise de base, on reste sur la même chance.
const ORDRE = ['rouge', 'pair', 'manque', 'noir', 'impair', 'passe'];
const DOUZAINE_SI_BENEFICE = 2;  // bénéfice (en unités) au-dessus de la somme d’avant les pertes ; 0 pour ne jamais jouer la douzaine
const SEUIL = 5;                 // mise (en unités) à partir de laquelle on change de chance dans les pertes
const PERTES_POUR_CHANGER = ${K};   // au-delà du seuil : nombre de pertes consécutives avant de changer
const F = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765];
const m = etat.memo, u = etat.unite;
const suivante = () => {
  m.k = 0;
  if (m.i < ORDRE.length - 1) { m.i++; return; }
  if (m.i === ORDRE.length - 1 && DOUZAINE_SI_BENEFICE > 0 && m.cran === 0
      && etat.bankroll - m.ref >= DOUZAINE_SI_BENEFICE * u - 1e-9) { m.i = ORDRE.length; return; }
  m.i = 0;   // après la 3e douzaine (ou sans elle) : retour au rouge
};
if (m.i === undefined) { m.i = 0; m.cran = 0; m.k = 0; m.aJoue = false; m.ref = etat.bankroll; }
if (m.aJoue) {
  const g = etat.dernierGain;
  if (g > 0) {
    m.cran = Math.max(0, m.cran - 2); m.k = 0;
    if (m.cran === 0) suivante();                        // retour à la mise de base : chance validée
  } else if (g < 0) {
    if (m.cran === 0) m.ref = etat.bankroll - g;         // somme d’avant la série de pertes
    const avant = F[m.cran];
    const surDouzaine = m.i === ORDRE.length;
    m.cran = Math.min(F.length - 1, m.cran + 1);
    const apres = F[m.cran];
    if (apres >= SEUIL) {
      if (avant < SEUIL) suivante();                      // on atteint 5 unités : on change
      else if (++m.k >= PERTES_POUR_CHANGER) suivante();  // au-delà : toutes les ${K} perte${K>1?'s':''}
    }
    if (surDouzaine && m.i === ORDRE.length) { m.i = 0; m.k = 0; }  // pas de remontée sur la douzaine
  }
}
m.aJoue = true;
const cible = m.i < ORDRE.length ? ORDRE[m.i] : 'd3';
return [{ cible, mise: F[m.cran] * u }];`;
const SEEDS=[['seedPZS','pzs','Passe + zéro + sixains',PZS_CODE],['seedP7C','p7c','7 pleins + colonnes 1 et 3',P7C_CODE],
  ...[4,5,6,7,8].map(K=>['seedFibP'+K,'fibp'+K,`Fibonacci, pause dès ${K} pertes`,FIBP_CODE(K)]),
  ['seedFibObj','fibobj','Fibonacci Objectif (+5 u / −20 u)',FIBOBJ_CODE],['seedFibBouc','fibbouc','Fibonacci Bouclier (coupe-circuit 6 + unité proportionnelle)',FIBBOUC_CODE],
  ['seedFibCC6','fibcc6','Fibonacci coupe-circuit cran 6',FIBCC_CODE(6)],
  ['seedObj1pc','obj1pc','Objectif 1 % par centaine',OBJ1PC_CODE],
  ['seedObj1pcP','obj1pcp','Objectif 1 % par centaine + pause en série (test)',OBJ1PC_PAUSE_CODE],
  ['seedC4E','c4e','Cycle 4 étapes (martingale puis Fibonacci 16 €, défense à 50 %)',C4E_CODE(false)],['seedC4F','c4f','Cycle 4 étapes (étape 1 en Fibonacci, défense à 50 %)',C4E_CODE(true)],
  ['seedC4C','c4c','Cycle 4 étapes (martingale 4-8-16 puis perte acceptée, défense à 50 %)',C4E_CODE(false,3)],
  ['seedC4M','c4m','Cycle 4 étapes (mise fixe 4 € à l’étape 1, défense à 50 %)',C4E_CODE(false,1)],
  ['seedMRot','mrot','Martingale tournante (rouge → pair → manque → noir → impair → passe)',MROT_CODE],
  ['seedFRot','frot','Fibonacci tournant (rouge → pair → manque → noir → impair → passe)',FROT_CODE],
  ['seedFRot2','frot2','Fibonacci tournant + changement dans les pertes (5 u, puis toutes les 2 pertes)',FROT2_CODE(2)],
  ['seedFRot3','frot3','Fibonacci tournant + changement à chaque perte dès 5 u',FROT2_CODE(1)]];
function labFibSol(){L0.game='r';L0.sel.r=new Set(['fibonacci',...['fibp4','fibcc6','fibbouc','fibobj'].map(k=>'u:'+k).filter(id=>getDef(id))]);labRenderList();location.hash='#labo'}
function labFibCompare(){L0.game='r';L0.sel.r=new Set(['fibonacci',...[4,5,6,7,8].map(K=>'u:fibp'+K).filter(id=>getDef(id))]);labRenderList();location.hash='#labo'}
function seedPerso(){const l=customs();let ch=false;
  if(!store.get('seedFRotDz',false)){for(const c of l)if((c.id==='frot2'||c.id==='frot3')&&c.code&&!c.code.includes('m.ref')){c.code=FROT2_CODE(c.id==='frot2'?2:1);ch=true}store.set('seedFRotDz',true)}
  if(!store.get('seedC4Def',false)){for(const c of l)if((c.id==='c4e'||c.id==='c4f')&&c.code&&!c.code.includes('SEUIL_DEFENSE')){c.code=C4E_CODE(c.id==='c4f');c.name=c.id==='c4f'?'Cycle 4 étapes (étape 1 en Fibonacci, défense à 50 %)':'Cycle 4 étapes (martingale puis Fibonacci 16 €, défense à 50 %)';ch=true}store.set('seedC4Def',true)}
  for(const[flag,id,name,code]of SEEDS){if(store.get(flag,false))continue;
    if(!l.some(c=>c.id===id))l[id==="pzs"?"unshift":"push"]({id,name,game:'r',mode:'code',target:'rouge',wait:0,play:'basic',count:'none',ins:'never',spread:8,
      loss:['same',1],win:['same',1],resetWins:0,cap:0,capMode:'stay',rules:[],firstOnly:false,useCode:true,code});
    store.set(flag,true);ch=true}
  if(ch)store.set('custom',l)}
const rangesTxt=ns=>{const s=[...ns].sort((a,b)=>a-b),o=[];for(let i=0;i<s.length;){let j=i;while(j+1<s.length&&s[j+1]===s[j]+1)j++;o.push(j>i+1?`${s[i]} à ${s[j]}`:j>i?`${s[i]}, ${s[j]}`:`${s[i]}`);i=j+1}return o.join(', ')};
const betsKey=bs=>bs.map(b=>b.k+':'+(+b.amt).toFixed(4)).sort().join('|');
/* panier de la stratégie : ses mises au premier coup, pour 1 unité */
function basketOf(def){const s=def.make({unit:1,bank:1e9,bank0:1e9,chance:'rouge',tp:0,sl:0,spread:8});const b=s.bets({bank:1e9,hist:[]});
  if(!b||!b.length)return null;const T=b.reduce((a,x)=>a+x.amt,0);
  const cats=new Map();for(let n=0;n<37;n++){const v=Math.round(resolveR(b,n,false)*1e6)/1e6;if(!cats.has(v))cats.set(v,[]);cats.get(v).push(n)}
  const vP=new Set();for(let n=0;n<37;n++){vP.add(Math.round(resolveR(b,n,false)*1e6)/1e6);vP.add(Math.round(resolveR(b,n,true)*1e6)/1e6)}
  return{b,T,cats:[...cats].sort((a,c)=>c[0]-a[0]).map(([v,ns])=>({v,ns,set:new Set(ns),lab:rangesTxt(ns)})),vals:vP,st:betStats(b,false)}}
function catOf(B,e,u){if(e.x!=null)return B.cats.findIndex(c=>c.set.has(e.x));
  let i=B.cats.findIndex(c=>Math.abs(e.n-c.v*u)<1e-6);if(i<0){for(let n=0;n<37;n++)if(Math.abs(e.n-resolveR(B.b,n,true)*u)<1e-6){i=B.cats.findIndex(c=>c.set.has(n));break}}return i}
function matchE(B,e){if(e.g!=='r'||!(e.w>0))return 0;const u=e.w/B.T;if(Math.abs(u*100-Math.round(u*100))>1e-6)return 0;
  if(e.b&&e.b!==betsKey(B.b.map(x=>({k:x.k,amt:x.amt*u}))))return 0;
  for(const v of B.vals)if(Math.abs(e.n-v*u)<1e-6)return u;return 0}
function anHistory(){const id=$('#anStrat').value,def=getDef(id),box=$('#anHist');if(!def){box.innerHTML='<p class="note">Choisissez une stratégie de roulette.</p>';return}
  let B;try{B=basketOf(def)}catch(e){box.innerHTML=`<p class="neg">Erreur dans la stratégie : ${esc(e.message)}</p>`;return}
  if(!B){box.innerHTML='<p class="note">Cette stratégie ne mise rien au premier coup : impossible de reconnaître ses mises dans l’historique.</p>';return}
  const L=G.log.filter(e=>e.g==='r'),first=L.findIndex(e=>matchE(B,e));
  const comp=`<p>Mises reconnues (pour 1 unité) : ${B.b.map(x=>`<b>${fm(x.amt)}</b> sur ${esc(betDef(x.k).label.toLowerCase())}`).join(', ')}, soit <b>${fm(B.T)}</b> par coup.</p>
   ${tbl(['Numéro sorti','Probabilité','Résultat du coup'],B.cats.map(c=>[c.lab,pc(c.ns.length/37),`<span class="${cls(c.v)}">${sg(c.v)}</span>`]))}
   <p class="note">Espérance par coup : ${sg(B.st.mean)} unité (${sg(B.st.mean/B.T*100,2)} % de la mise), écart-type ${fm(B.st.sd)}. Probabilité qu’un coup soit gagnant : ${pc(B.cats.filter(c=>c.v>0).reduce((a,c)=>a+c.ns.length,0)/37)}.</p>`;
  if(first<0){box.innerHTML=comp+`<p class="note">Aucun coup de cette stratégie trouvé dans vos ${fm(L.length,0)} mises de roulette enregistrées. Les coups sont reconnus à leur montant total (un multiple de ${fm(B.T)}) et à leur résultat.</p>`;return}
  const M=[],oth=[];for(let i=first;i<L.length;i++){const u=matchE(B,L[i]);if(u)M.push({e:L[i],u,c:catOf(B,L[i],u)});else oth.push(L[i])}
  const n=M.length,W=M.reduce((a,m)=>a+m.e.w,0),N=M.reduce((a,m)=>a+m.e.n,0),E=M.reduce((a,m)=>a+m.u*B.st.mean,0),V=M.reduce((a,m)=>a+m.u*m.u*B.st.var,0),z=V?(N-E)/Math.sqrt(V):0;
  const cnt=B.cats.map(()=>0);M.forEach(m=>{if(m.c>=0)cnt[m.c]++});
  let cum=0,peak=0,mdd=0,st=0,mst=0,ex=0;const curve=[0],exp=[0];
  for(const m of M){cum+=m.e.n;ex+=m.u*B.st.mean;if(cum>peak)peak=cum;if(peak-cum>mdd)mdd=peak-cum;st=m.e.n<0?st+1:0;if(st>mst)mst=st;curve.push(cum);exp.push(ex)}
  const t0=M[0].e.t,t1=M[n-1].e.t,d=t=>t?new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'?';
  const chi=B.cats.reduce((a,c,i)=>{const e=n*c.ns.length/37;return a+(e>0?(cnt[i]-e)**2/e:0)},0),pchi=chi2sf(chi,B.cats.length-1);
  /* respect de la règle (lancers enregistrés depuis l'ajout du suivi) */
  const Q=store.get('rseq',[]);let wN=0,wOk=0,lN=0,lOk=0;
  for(let i=0;i+1<Q.length;i++){const[,w,r]=Q[i];if(!(w>0))continue;const u=w/B.T;if(![...B.vals].some(v=>Math.abs(r-v*u)<1e-6))continue;const nx=Q[i+1];
    if(r>0){wN++;if(!(nx[1]>0))wOk++}else if(r<0){lN++;if(nx[1]>0)lOk++}}
  box.innerHTML=comp+`<h3>Vos ${fm(n,0)} coups joués avec cette stratégie</h3><p class="note">Du ${d(t0)} au ${d(t1)}. Coups reconnus à leur montant et à leur résultat${oth.length?` ; ${fm(oth.length,0)} autres mises de roulette faites dans la même période sont exclues`:''}.</p>
   <div class="kpis">${kpi('Coups joués',fm(n,0))}${B.cats.map((c,i)=>kpi(`Sortis ${c.lab.length>14?'('+sg(c.v)+')':c.lab}`,`${fm(cnt[i],0)} · ${pc(n?cnt[i]/n:0)}`)).join('')}${kpi('Total misé',fm(W))}
    ${kpi('Résultat réel',sg(N),cls(N))}${kpi('Résultat attendu',sg(E),cls(E))}${kpi('Avantage réalisé',sg(N/W*100,2)+' %',cls(N))}${kpi('Plus forte baisse',fm(mdd))}${kpi('Plus longue série de pertes',fm(mst,0)+' coups')}</div>
   <p>${tbl(['Numéro sorti','Observé','Attendu'],B.cats.map((c,i)=>[c.lab,`${fm(cnt[i],0)} (${pc(n?cnt[i]/n:0)})`,`${fm(n*c.ns.length/37,1)} (${pc(c.ns.length/37)})`]))}</p>
   <div class="verdict"><b>Lecture.</b> Votre résultat est ${Math.abs(z)<1?'tout à fait dans la norme':z>0?'meilleur que la moyenne':'moins bon que la moyenne'} : écart de <b>${sg(z,2)} écart-type</b> par rapport à l’attendu. ${z>0?`Un joueur sur ${fm(1/Math.max(1e-9,1-Phi(z)),0)} environ ferait au moins aussi bien par pur hasard.`:`Environ ${pc(Phi(z))} des joueurs feraient moins bien par pur hasard.`}
    Fréquences des numéros : ${pchi>.05?'compatibles avec une roue parfaitement équilibrée':'inhabituelles'} (test du χ², p = ${fm(pchi,3)}). ${n<300?'Avec moins de 300 coups, ces écarts sont surtout du hasard.':''}</div>
   <p class="mut">Votre règle (ne pas rejouer après un gain, rejouer tout de suite après une perte) : ${wN+lN?`respectée ${fm(wOk,0)} fois sur ${fm(wN,0)} après un gain et ${fm(lOk,0)} fois sur ${fm(lN,0)} après une perte.`:'son suivi commence avec vos prochains lancers (les lancers sans mise n’étaient pas enregistrés avant).'}</p>
   <h3>Résultat cumulé, coup après coup</h3><svg id="anCurveH" class="chart"></svg><p class="note">En or : votre résultat réel. En pointillés : le résultat moyen attendu (−2,70 % du misé).</p>`;
  draw($('#anCurveH'),()=>lineChart($('#anCurveH'),{lines:[{y:exp,c:'#fff',w:1.4,dash:true},{y:curve,c:'#e8c55e',w:2.4}],ref:0,xlab:'coups joués'}))}
/* simulation longue */
const AN={run:0};
async function anSim(){const id=$('#anStrat').value,def=getDef(id);if(!def)return;
  const N=clamp(Math.round(+$('#anN').value||10000),10,5e6),Mr=clamp(Math.round(+$('#anM').value||1),1,10000),B0=+$('#anBank').value||0,u=+$('#anU').value||1,P=$('#anPart').checked,seed=Math.round(+$('#anSeed').value||1);
  if(N*Mr>2e7){$('#anStat').textContent=`Trop de calcul : lancers × répétitions doit rester sous 20 millions (ici ${fm(N*Mr,0)}).`;return}
  const run=++AN.run,K=Math.min(N,500),fin=new Float64Array(Mr),t0=performance.now();let ruinN=0,tot=0,first=null,errMsg=null;$('#anRun').disabled=true;
  for(let r=0;r<Mr;r++){let s;try{s=def.make({unit:u,bank:B0||1e12,bank0:B0||1e12,chance:'rouge',tp:0,sl:0,partage:P})}catch(e){errMsg=e.message;break}
    const rng=mulberry32(seed*100003+r*7919),hist=[];let net=0,wag=0,exv=0,pl=0,sk=0,win=0,los=0,z0=0,peak=0,mdd=0,st=0,mst=0,ruin=false,stop=false,i=0;
    const cv=r===0?new Float64Array(K+1):null,ce=r===0?new Float64Array(K+1):null;
    for(;i<N;i++){let bets;try{bets=s.bets({bank:(B0||1e12)+net,hist})}catch(e){errMsg=e.message;break}
      if(bets===null){stop=true;break}let t=0;for(const b of bets)t+=b.amt;
      if(B0&&t>B0+net+1e-9){ruin=true;break}
      const n=Math.floor(rng()*37),res=t>0?resolveR(bets,n,P):0;net+=res;wag+=t;for(const b of bets)exv-=b.amt*(P&&betDef(b.k).simple?1/74:1/37);
      if(t>0){pl++;if(res>0){win++;st=0}else if(res<0){los++;st++;if(st>mst)mst=st}if(n===0)z0++}else sk++;
      if(net>peak)peak=net;if(peak-net>mdd)mdd=peak-net;hist.push(n);if(hist.length>60)hist.shift();s.after({net:res,num:n,bets});
      if(cv){const k=Math.floor((i+1)*K/N);if(k>Math.floor(i*K/N)){cv[k]=net;ce[k]=exv}}
      if((i&16383)===16383){if(run!==AN.run){$('#anRun').disabled=false;return}$('#anProg').style.width=((r+i/N)/Mr*100)+'%';await sleep(0)}}
    if(errMsg)break;fin[r]=net;if(ruin)ruinN++;tot+=i;
    if(r===0)first={net,wag,exv,pl,sk,win,los,z0,mdd,mst,peak,ruin,stop,spins:i,cv:[...cv].slice(0,Math.floor(i*K/N)+1),ce:[...ce].slice(0,Math.floor(i*K/N)+1)};
    if(Mr>1&&r%Math.max(1,Math.floor(2e5/N))===0){$('#anProg').style.width=((r+1)/Mr*100)+'%';await sleep(0);if(run!==AN.run){$('#anRun').disabled=false;return}}}
  $('#anRun').disabled=false;$('#anProg').style.width='100%';
  if(errMsg){$('#anOut').innerHTML=`<p class="neg">Erreur dans la stratégie : ${esc(errMsg)}</p>`;return}
  const f=first,edge=f.wag?f.net/f.wag:0;
  $('#anStat').textContent=`${fm(tot,0)} lancers simulés en ${fm((performance.now()-t0)/1000,1)} s.`;
  let html=`<h3>${Mr>1?'Première simulation : ':''}${fm(f.spins,0)} lancers${f.ruin?' (ruine : la bankroll ne couvre plus la mise)':f.stop?' (règle d’arrêt atteinte)':''}</h3>
   <div class="kpis">${kpi('Coups joués',`${fm(f.pl,0)} · ${pc(f.spins?f.pl/f.spins:0)}`)}${kpi('Tours sans mise',fm(f.sk,0))}${kpi('Coups gagnés',`${fm(f.win,0)} · ${pc(f.pl?f.win/f.pl:0)}`)}${kpi('Coups perdus',fm(f.los,0))}
    ${kpi('Total misé',fm(f.wag,0))}${kpi('Résultat net',sg(f.net,0),cls(f.net))}${kpi('Attendu (théorie)',sg(f.exv,0),'neg')}${kpi('Avantage réalisé',sg(edge*100,2)+' %',cls(edge))}
    ${kpi('Plus forte baisse',fm(f.mdd,0),'neg')}${kpi('Plus haut atteint',sg(f.peak,0))}${kpi('Plus longue série de pertes',fm(f.mst,0)+' coups')}</div>
   <svg id="anCurve" class="chart"></svg><p class="note">Résultat cumulé (or) et perte moyenne attendue (pointillés). La plus forte baisse est la bankroll qu’il aurait fallu pour traverser cette simulation sans être ruiné.</p>`;
  if(Mr>1){const s=[...fin].sort((a,b)=>a-b),mean=s.reduce((a,b)=>a+b,0)/Mr;
    html+=`<h3>Sur ${fm(Mr,0)} simulations de ${fm(N,0)} lancers</h3><div class="kpis">${kpi('Finissent gagnantes',pc(s.filter(x=>x>0).length/Mr),'')}${B0?kpi('Ruinées',pc(ruinN/Mr),ruinN?'neg':''):''}${kpi('Résultat moyen',sg(mean,0),cls(mean))}${kpi('Médiane',sg(quant(s,.5),0),cls(quant(s,.5)))}
     ${kpi('5 % pires que',sg(quant(s,.05),0),'neg')}${kpi('5 % meilleures que',sg(quant(s,.95),0))}${kpi('Pire',sg(s[0],0),'neg')}${kpi('Meilleure',sg(s[Mr-1],0))}</div><svg id="anHistS" class="chart"></svg>`}
  html+=`<div class="verdict"><b>À savoir.</b> Chaque coup joué perd en moyenne 2,70 % de sa mise (1,35 % sur la part jouée en chances simples si la partage est appliquée), quelle que soit la combinaison. Ne pas rejouer après un gain ne change rien à cette moyenne : les tours sont indépendants, cela réduit seulement le nombre de coups joués (et donc la perte totale, proportionnellement). Plus il y a de lancers, plus le résultat se rapproche de la ligne pointillée.</div>`;
  $('#anOut').innerHTML=html;
  draw($('#anCurve'),()=>lineChart($('#anCurve'),{lines:[{y:f.ce,c:'#fff',w:1.4,dash:true},{y:f.cv,c:'#e8c55e',w:2.2}],ref:0,xmax:f.spins,xlab:'lancers',right:40}));
  if(Mr>1)draw($('#anHistS'),()=>histChart($('#anHistS'),[...fin],{ref:0,refl:'0',ylab:'simulations'}))}
function anFill(){const sel=$('#anStrat'),v=sel.value,l=stratList('r').filter(x=>x.custom&&!x.err);
  sel.innerHTML=l.length?l.map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join(''):'<option value="">Aucune stratégie de roulette enregistrée</option>';
  if([...sel.options].some(o=>o.value===v))sel.value=v;else if(l.some(x=>x.id==='u:pzs'))sel.value='u:pzs'}
function anShow(){anFill();anHistory()}
function initPerso(){anFill();$("#lFibP").onclick=labFibCompare;$("#lFibS").onclick=labFibSol;$('#anStrat').onchange=()=>{anHistory();$('#anOut').innerHTML=''};$('#anRun').onclick=anSim;$('#anRefresh').onclick=anHistory}
