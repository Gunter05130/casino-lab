# Casino Lab

Entraînement à la roulette, au blackjack et au poker avec des jetons virtuels : cours, quiz, stratégies et simulations. Aucune mise réelle.

**Application : https://gunter05130.github.io/casino-lab/**

- iPhone (Safari) : Partager → « Sur l'écran d'accueil »
- Android (Chrome) : menu ⋮ → « Installer l'application »

Elle fonctionne hors ligne après la première ouverture. La progression reste dans le navigateur de chaque appareil ; « Sauvegarder ou transférer ma progression », en bas de page, permet de la déplacer.

## Organisation

- `src/` : le code source
- `docs/` : l'application construite, servie par GitHub Pages

## Construire

```
npm install
python3 build_app.py
```

Bibliothèques embarquées : Three.js et KaTeX (MIT), polices Inter et Bodoni Moda (OFL).
