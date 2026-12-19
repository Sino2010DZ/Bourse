# 6. L'application Mac : votre vrai fond d'écran à travers le verre

Un site web ne peut pas voir le bureau de l'ordinateur : le navigateur peint toujours un
fond derrière la page. Pour obtenir la vraie transparence de macOS, le projet contient une
petite **application Mac native** (dossier `mac/`) :

- la fenêtre n'a pas de fond ; son arrière-plan est le **verre natif de macOS**
  (`NSGlassEffectView` — Liquid Glass — sur macOS 26 Tahoe, `NSVisualEffectView` avant) ;
- le site Tradevantage s'affiche par-dessus, en **mode transparent** : votre fond d'écran
  est visible à travers toute l'application ;
- les liens externes s'ouvrent dans votre navigateur.

> ⚠️ **Honnêteté** : ce code a été écrit dans un environnement Linux, où AppKit n'existe pas.
> Sa syntaxe a été vérifiée avec Swift 6.2, mais il **n'a pas encore été compilé ni lancé sur un
> Mac**. Si la compilation affiche une erreur, copiez-la à Claude : elle se corrige vite.

## Construire l'app (une seule fois, environ 2 minutes)

1. Ouvrez **Terminal** (⌘ + Espace, tapez « Terminal »).
2. Installez les outils d'Apple si ce n'est pas déjà fait : `xcode-select --install`
3. Dans le dossier du projet :
   ```bash
   bash mac/build.sh
   ```
4. L'app est créée dans `mac/build/Tradevantage.app`. Glissez-la dans **Applications**.
   La première fois : clic droit → **Ouvrir** → **Ouvrir**.

## Quelle adresse l'app affiche-t-elle ?

Par défaut `http://localhost:5173` : lancez d'abord le site en local
(`Demarrer-Mac.command`). Pour afficher le site en ligne, menu **Tradevantage →
Adresse du site…** (⌘ ,) et collez votre adresse `…pages.dev`. Elle est mémorisée.

## Ce que fait le « mode application Mac » côté site

Le site reconnaît l'app (ou l'adresse `?shell=mac`) et :
- n'affiche plus de fond d'écran simulé : c'est le vrai bureau qui apparaît ;
- laisse de la place en haut à gauche pour les trois boutons de la fenêtre ;
- garde toutes les fonctions et tous les réglages d'Apparence.
