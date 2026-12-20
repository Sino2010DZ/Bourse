# Prompt de reprise (à coller dans une session Claude locale)

Tu reprends le projet **Tradevantage**, dans ce dossier (clone de github.com/Sino2010DZ/Bourse).
Lis d'abord `CLAUDE.md`, `README.md` et `docs/`. Réponds-moi toujours en français simple :
je suis débutant. Travaille en autonomie, teste tout, et termine par un rapport honnête.
Ne prétends jamais avoir testé ce que tu n'as pas testé, et ne touche pas aux clés API.

## Ce qui existe déjà

**Le produit** : une plateforme de suivi de bourse (PWA installable sur iPhone, Mac, PC) pour
actions et ETF des États-Unis, de la Suisse (SIX), d'Europe, et pour les cryptos. En français et
en anglais. Tout est gratuit pour l'instant (`ALL_FEATURES_FREE = true` dans `src/config.ts`).
Le Premium payant (Stripe) et la publicité (AdSense) sont codés mais en sommeil.

**La technique** : React 19, Vite, TypeScript, React Router 7. Les graphiques, cours et
actualités viennent des widgets gratuits de TradingView. Les taux de change viennent de la BCE
(frankfurter.dev). Supabase (comptes et base) n'est pas encore branché : les fichiers sont
`supabase/migrations/001_init.sql` puis `002_notes.sql`. Les fonctions serveur sont dans
`netlify/functions`, réutilisées par Cloudflare via `functions/`. Le site est hébergé sur
Cloudflare Pages, relié à GitHub : chaque push sur `main` est publié.

**Le design « Liquid Glass »** :
- moteur dans `src/glass/` : 10 réglages, 5 préréglages, Dynamic Island par défaut ;
- fond « Bleu nuit » par défaut ;
- reflet qui suit la souris (couche séparée, déplacée par la carte graphique) ;
- capsules de navigation animées par un ressort, transitions entre pages ;
- accessibilité macOS respectée (réduire les animations, la transparence, augmenter le contraste) ;
- panneau Paramètres → Apparence, avec fond d'écran personnel possible.

**Les pages** : Accueil (portefeuille en CHF, graphique panoramique, indices, favoris,
répartition, actualités, horloge), Marchés, Liste de suivi, Portefeuille, Graphiques
(page de chaque valeur), Actualités, Alertes, Calendrier économique et Paramètres.
On trouve aussi la recherche universelle ⌘K, les menus au clic droit, et la barre d'onglets
avec feuille « Plus » sur iPhone.

**Les fonctionnalités inédites** :
1. Horloge mondiale des bourses : anneau de 24 h, 7 places, heure d'été gérée.
2. Radiographie du portefeuille : score de diversification et constats factuels.
3. Effet du franc suisse : impact du change sur les achats en devises, au cours BCE historique.
4. Journal de thèse et pare-feu émotionnel : relit la thèse et impose 3 secondes avant de vendre.
5. Briefing vocal façon JARVIS : synthèse vocale en français ou en anglais.
6. Projection d'épargne : trois scénarios hypothétiques.
7. Comparaison de deux valeurs sur le même graphique (`?vs=`).
8. Modification des positions.
9. Sauvegarde et restauration des données, export du portefeuille en tableur (CSV suisse).
10. Chargement des widgets seulement à l'approche de l'écran.

**L'app Mac native** (`mac/`, Swift) : une fenêtre dont le fond est le vrai verre de macOS
(NSGlassEffectView ou NSVisualEffectView), avec le site affiché en transparent par-dessus.
Le site passe en mode transparent quand il reçoit `?shell=mac`.
⚠️ Cette app n'a **jamais été compilée** : seule sa syntaxe a été vérifiée.

**Les scripts** : `Demarrer-Mac.command`, `Demarrer-Windows.bat`, `Mettre-a-jour-Mac.command`.

**Les tests** : 95 tests unitaires, base de données comprise (`npm test`), et 85 tests dans un
vrai navigateur (`npm run test:e2e`). Lance aussi `npm run build:netlify` (contrôle anti-fuite
de clés), et vérifie toujours que `npx tsc -b` passe.

## Ce que je te demande maintenant (sur mon Mac)
1. Lance l'app en local (`npm install`, puis `npm run dev`, sur le port 5173 : mes données
   sont liées à cette adresse) et vérifie qu'elle fonctionne.
2. Compile l'app Mac native (`bash mac/build.sh`), corrige les erreurs de compilation s'il y en a,
   lance-la et fais des captures pour vérifier que mon vrai fond d'écran est visible.
3. Étudie mon app `/Applications/Dynamic Island.app` (onglet Bourse) **sans la modifier**, et
   rapproche le préréglage « Dynamic Island » de son rendu réel.
4. Continue d'améliorer la fluidité et le design. Teste à chaque étape, travaille sur une
   branche, fusionne dans `main` quand tout est vert, puis fais-moi un rapport.
