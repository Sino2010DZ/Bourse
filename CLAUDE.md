# Tradevantage — mémoire du projet pour Claude

## Qui et comment
- Propriétaire : débutant, francophone (Suisse), sur **MacBook Air**. Toujours répondre **en français
  simple**, avec des étapes concrètes. Il aime travailler « en autonomie » : agir, tester, puis faire un rapport.
- Ne jamais prétendre avoir testé ce qui ne l'a pas été. Ne pas toucher aux clés API.
- Travailler sur une branche, tester, puis fusionner dans `main` (`main` est publié automatiquement).

## Le produit
Plateforme web (PWA) de suivi de bourse « Tradevantage » : actions/ETF US, Suisse (SIX), Europe, cryptos.
FR/EN. Design « Liquid Glass » (verre réglable, 5 préréglages, Dynamic Island par défaut, fond « Bleu nuit »).
Tout est gratuit pour l'instant (`ALL_FEATURES_FREE = true` dans `src/config.ts`).

## Technique
- React 19 + Vite + TypeScript, React Router 7 (`createBrowserRouter`, transitions `viewTransition`).
- Données de marché : **widgets gratuits TradingView** (affichage seulement). Prix côté serveur : EODHD
  (désactivé tant que `EODHD_API_KEY` est absent). Change : BCE via `api.frankfurter.dev`.
- Comptes / base : Supabase (pas encore branché) — `supabase/migrations/001_init.sql` puis `002_notes.sql`.
- Fonctions serveur : `netlify/functions/*` (réutilisées par Cloudflare via `functions/`).
- Paiement Stripe codé mais en sommeil ; AdSense en sommeil.
- App Mac native (vraie transparence) : `mac/` (Swift, **jamais encore compilée** — `bash mac/build.sh`).

## Où se trouve quoi
- `src/glass/` moteur Liquid Glass · `src/styles/global.css` tout le style
- `src/pages/` écrans · `src/components/` composants · `src/lib/` logique pure (testée)
- `src/i18n/messages/fr.ts` (référence) et `en.ts` (mêmes clés, vérifié par TypeScript et les tests)
- `docs/` guides en français pour le propriétaire

## Commandes
```bash
npm install
npm run dev            # http://localhost:5173 (garder ce port : les données du navigateur y sont liées)
npm test               # tests unitaires + base de données
npm run test:e2e       # tests navigateur (ordinateur + iPhone)
npm run build:netlify  # tests + construction + contrôle anti-fuite de clés
```
Toujours vérifier que `npx tsc -b` passe avant de publier (une construction ratée ne se voit pas sinon).

## Fonctionnalités notables
Horloge mondiale des bourses, radiographie du portefeuille, effet du franc suisse (cours BCE historiques),
journal de thèse + pare-feu émotionnel, briefing vocal, projection d'épargne, comparaison de valeurs,
sauvegarde/restauration + export CSV, ⌘K, menus contextuels, accessibilité macOS.

## Limites connues
- Un site ne voit pas le fond d'écran du bureau (d'où l'app `mac/`).
- Le graphique en bougies TradingView ne peut pas être transparent.
- Pas de jours fériés dans les horaires des bourses.
