# V0.8 Living Clocks — 4 décembre 2026

## Implémentation

Sept décors dessinés et animés localement en Canvas 2D : Noël chaleureux, village de Noël, Noël féerique, Noël élégant, aurores boréales, ondulations modernes, Nouvel An 2027. Chaque décor propose un affichage digital et un cadran analogique adaptés à sa palette. Les quinze styles antérieurs restent accessibles, seuls ou associés à un décor via « Mon style parmi les 15 modèles ».

Le sapin facetté, ses cadeaux et le traîneau proviennent du ZIP KIT-ANIMATIONS de l’utilisateur. Le SVG a été allégé : retrait des filtres, halos multiples et variables CSS. Le moteur WebGL de 593 Ko n’est pas chargé. Les autres décors sont des illustrations procédurales, et non les photographies d’inspiration de la conversation.

Les pages restent autonomes, sans dépendance d’exécution, police distante, abonnement ou matériel ajouté. Le Canvas est limité à 1024 × 768 et environ 15 images/s (10 en mode doux). L’animation s’arrête à la sortie du plein écran, dans le diaporama, lorsque le document est masqué et lors de pagehide. Le réglage système de réduction des animations est respecté au chargement.

La clé locale `legacy-home-v02` et toutes les données existantes sont conservées. Les réglages Living Clocks ajoutent uniquement des propriétés à cet objet. La luminosité assombrit le décor et ne pilote pas le rétroéclairage matériel. L’affichage météo reste alimenté par les données existantes de Saint-Jorioz, sans température inventée. Les trois villes et leur actualisation sont conservées.

## Vérifications automatiques exécutées

- Analyse de tous les scripts livrés avec Acorn 8.15.0 en mode `ecmaVersion: 5` : réussie.
- Identité des deux pages `index.html` et `ipad.html` : réussie.
- Comparaison exacte des quinze définitions de styles et du code des autres modules avec la version GitHub initiale : réussie.
- Sauvegarde des nouveaux réglages sur un jeu de données de test contenant photos, agenda, favoris musicaux, jardin et clés inconnues : données préservées.
- Exécution simulée des sept scènes, deux cadrans et trois intensités : réussie.
- Annulation des tâches d’animation à chaque sortie, en page masquée, pagehide, mode photos et mode classique : réussie.

La simulation vérifie la logique ; elle ne mesure ni les performances du GPU ni celles de Safari.

Commande : `node tests/check.js /chemin/vers/acorn.js`. Sans argument, les contrôles de régression et de logique restent exécutables avec Node uniquement.

## Vérifications dans le navigateur local

- Ouverture des quatorze combinaisons sans erreur de démarrage.
- Date et météo masquables, secondes visibles sur demande ; préférences conservées après rechargement.
- Contrôle visuel du Noël chaleureux digital, du Nouvel An analogique et des aurores analogiques.
- Contrôle des limites des sept cadrans analogiques dans une fenêtre de 1024 × 768 : aucun cadran coupé après correction du placement.
- Ouverture des modules existants ; météo des trois villes disponible lors du contrôle.

## Limites

Aucun test physique sur iPad 2 / iOS 9.3.5 n’a été réalisé. La syntaxe ES5 et les API choisies visent cet environnement ; fluidité, autonomie, chauffe et comportement exact de Safari restent à valider sur l’appareil. Les liens Calendrier, Musique, AirPlay et les équipements connectés n’ont pas été testés physiquement. Leur comportement et leurs limites antérieurs sont conservés.

## Sources de développement

`tests/baseline.html` est la page précédente conservée pour vérifier les régressions. `python3 scripts/integrate.py` reconstruit les deux pages à partir de cette base et des sources `scripts/living.js`, `scripts/living.css`, `scripts/kit-assets.json`. Le workflow GitHub Pages existant peut publier ces pages sans changement.
