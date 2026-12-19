# 7. Le design « Liquid Glass »

Toute l'interface est faite d'une seule matière : du verre posé sur votre fond d'écran.

## Où se trouve quoi

| Fichier | Rôle |
|---|---|
| `src/glass/settings.ts` | Les 10 réglages du verre, les 5 préréglages et leur conversion en variables CSS |
| `src/glass/GlassContext.tsx` | Applique et mémorise les réglages ; fond d'écran choisi |
| `src/glass/spring.ts` | Courbes « ressort » physiques (comme les animations Apple), calculées une fois |
| `src/glass/pointerLight.ts` | Reflet qui suit la souris sur la plaque survolée |
| `src/glass/shell.ts` | Détecte l'application Mac native (vrai fond d'écran) |
| `src/styles/global.css` | Le rendu du verre (`.glass`), les capsules, les animations |
| `src/components/AppearancePanel.tsx` | Paramètres → Apparence |

## Le verre, couche par couche

1. **Flou + saturation + luminosité** de ce qui est derrière (`backdrop-filter`).
2. **Teinte** incolore (blanc en clair, graphite en sombre) dont l'opacité suit le réglage *Transparence*.
3. **Lumière zénithale** : le haut de chaque plaque capte plus de lumière.
4. **Bordure de réfraction** : un anneau d'un demi-pixel, plus lumineux en haut à gauche.
5. **Reflet mobile** : une lueur qui glisse sous la souris, sur la plaque survolée uniquement.
6. **Distorsion optique** (Chrome, Edge, Arc) : léger effet de lentille sur les grandes surfaces.
7. **Ombres** douces dont la profondeur suit le réglage *Ombres*.

## Les 5 préréglages

| Préréglage | Caractère |
|---|---|
| **Dynamic Island** (par défaut) | Verre très clair, flou marqué, bordures fines et lumineuses |
| Crystal Clear | Transparence maximale |
| Apple Liquid Glass | Équilibre du verre natif d'Apple |
| Frosted Glass | Verre dépoli, doux |
| Midnight Glass | Verre sombre (impose le texte clair) |

Tout réglage est appliqué instantanément et enregistré sur l'appareil.

## Fluidité (objectif 60 images/s)

- Aucune animation permanente au repos : le verre n'est jamais recalculé pour rien.
- Les animations n'utilisent que `transform` et `opacity` (calculés par la carte graphique).
- Le reflet est une couche séparée déplacée par la carte graphique : le verre n'est pas redessiné.
- Les transitions entre pages utilisent l'API native *View Transitions* du navigateur.
- Le chiffre du portefeuille « roule » vers sa nouvelle valeur ; les capsules glissent avec un ressort.

## Accessibilité (réglages macOS / iOS respectés)

- *Réduire les animations* → plus aucun mouvement (et réglage *Animations* à 0 pour le forcer).
- *Réduire la transparence* → verre opaque, sans flou ni distorsion.
- *Augmenter le contraste* → texte et bordures renforcés.

## Limites honnêtes

- **Fond d'écran** : un site ne voit pas le bureau. Choisissez votre propre image
  (Paramètres → Apparence → *Utiliser mon fond d'écran*), ou utilisez l'application Mac
  (voir [6-APP-MAC.md](6-APP-MAC.md)) pour voir le vrai bureau.
- **Graphique en bougies** : TradingView ne permet pas de le rendre transparent ; il est
  présenté comme un écran encastré. Le graphique panoramique de l'accueil, lui, est transparent.
