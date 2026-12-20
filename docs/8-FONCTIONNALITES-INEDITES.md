# 8. Fonctionnalités inédites

Six fonctionnalités qu'on ne trouve pas, réunies, dans les logiciels de visualisation de
marchés habituels (TradingView, Apple Bourse, Yahoo Finance…). Toutes utilisent des
**données réelles** : vos positions, les horaires officiels des bourses et les cours de
référence de la Banque centrale européenne.

| Fonctionnalité | Où | Ce qui la rend unique |
|---|---|---|
| **Horloge mondiale des bourses** | Marchés, Accueil | Anneau de 24 h dans *votre* fuseau : sessions de 7 places (Sydney → New York), chevauchements, compte à rebours avant ouverture/fermeture, heure d'été gérée |
| **Radiographie du portefeuille** | Portefeuille | Score de diversification 0–100 (concentration, régions, devises), « équivaut à N lignes de même poids », constats factuels en français clair |
| **Effet du franc suisse** | Portefeuille | Isole ce que le *seul* taux de change a fait à vos achats en devises, au cours BCE du jour d'achat |
| **Journal de thèse** | Page de chaque valeur, Accueil | Pourquoi vous suivez la valeur, objectif, date de revue ; rappels des revues sur l'accueil |
| **Pare-feu émotionnel** | Retrait d'une valeur, vente d'une position | Relit votre thèse écrite à froid et impose 3 secondes de recul avant de confirmer |
| **Briefing vocal façon JARVIS** | Accueil | Un résumé parlé : marchés ouverts, prochaine ouverture, portefeuille, alertes, revues |
| **Projection d'épargne** | Portefeuille | Trois scénarios hypothétiques réglables, intérêts composés, graphique en direct |

## Détails

### Horloge mondiale des bourses
Bourses : ASX (Sydney), TSE (Tokyo), HKEX (Hong Kong), SIX (Zurich), Xetra (Francfort),
LSE (Londres), NYSE (New York). Les arcs verts sont les séances ouvertes ; l'aiguille bleue
est l'heure actuelle. Les jours fériés ne sont pas pris en compte.

### Radiographie du portefeuille
- *Concentration* : nombre effectif de lignes (inverse de l'indice de Herfindahl).
- *Régions* : Suisse, États-Unis, Europe, crypto. *Devises* : CHF, USD, EUR, GBP…
- Constats signalés : ligne > 25 %, région > 70 %, crypto > 15 %, devises étrangères > 50 %,
  moins de 5 lignes. Indicateur pédagogique, jamais un conseil.

### Effet du franc suisse
Pour chaque position en devise avec une date d'achat : capital investi converti en CHF au cours
BCE du jour d'achat, comparé au cours d'aujourd'hui. Les cours historiques sont gardés sur
l'appareil après le premier téléchargement (ils ne changent jamais).

### Journal de thèse et pare-feu émotionnel
- Les notes sont enregistrées sur l'appareil (invité) ou dans Supabase (compte), table
  `investment_notes` : exécutez `supabase/migrations/002_notes.sql` après `001_init.sql`.
- Retirer une valeur qui a une thèse, ou vendre n'importe quelle position, ouvre le pare-feu :
  « Garder » est sélectionné par défaut, « Retirer quand même » s'active après 3 secondes.

### Briefing vocal
Synthèse vocale du navigateur, sans envoi de données. En anglais, une voix britannique est
choisie si l'appareil en possède une.

### Projection d'épargne
Capital de départ (ou « Partir de mon portefeuille »), épargne mensuelle, durée (1–40 ans),
trois rendements annuels hypothétiques réglables (0–12 %). Réglages mémorisés sur l'appareil.

## Améliorations suivantes

| Amélioration | Où |
|---|---|
| **Comparer deux valeurs** sur le même graphique (en %), lien partageable (`?vs=`) | Page d'une valeur → *Comparer* |
| **Modifier une position** (quantité, prix, date d'achat) | Portefeuille → crayon |
| **Sauvegarde / restauration** de toutes vos données, sans doublons | Paramètres → Mes données |
| **Export du portefeuille en tableur** (Excel suisse : « ; » et virgule décimale, total en CHF) | Paramètres → Mes données |
| **Chargement paresseux** des graphiques et actualités : ils ne se chargent qu'en approchant de l'écran | Partout |
| **Mise à jour en un double-clic** sur Mac | `Mettre-a-jour-Mac.command` |
