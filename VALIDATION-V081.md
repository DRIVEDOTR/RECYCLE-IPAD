# V0.8.1 — Collection photographique

## Changement visuel

Les sept anciens décors dessinés ont été remplacés par sept images créées au rendu photoréaliste : chalet chaleureux, village alpin enneigé, forêt féerique, Noël émeraude et or, aurores boréales, ondulations liquides et Nouvel An sur un lac. Il s’agit d’images générées, pas de photographies documentaires de lieux identifiés.

Les images originales sont conservées dans le dossier local `output/imagegen`. Le site utilise des JPEG de 1280 × 960 pixels, sans besoin d’un service externe d’images. La galerie charge des miniatures séparées de 320 × 240 pixels. Une seule grande image est utilisée à la fois pour l’animation ; les scènes ne sont pas toutes préchargées.

## Animation et cadrans

Les mouvements sont discrets : légère réfraction du feu photographié, neige, scintillement de certaines lumières, déplacement local des aurores et des reflets, ondulations du liquide et fins filaments des feux d’artifice. Le décor reste une image photographique animée par zones ; ce n’est pas une vidéo ni une simulation physique complète.

Les cadrans analogiques assortis ont un fond transparent et des aiguilles fines pour laisser voir le décor. La position des horloges change selon la composition. Les 15 styles classiques restent disponibles. Les animations restent limitées à environ 12,5 images/s (8 en mode doux), avec un Canvas limité à 1024 pixels sur son plus grand côté. Réduction des animations, masquage de page, sortie du plein écran et diaporama arrêtent la boucle.

## Vérifications exécutées

- Tous les scripts des deux pages analysés avec Acorn 8.15.0 en mode ES5 : réussite.
- Identité des deux pages générées : réussite.
- Conservation exacte des 15 définitions des styles et du code des modules non liés aux horloges, comparés à la base précédente : réussite.
- Sauvegarde des nouveaux réglages : le jeu de données de test existant, y compris les clés inconnues, est conservé.
- Exécution simulée des 14 compositions avec trois intensités, et arrêt des tâches à chaque sortie : réussite.
- Tests des chargements d’images tardifs, d’un changement rapide de scène et d’une fin de chargement après fermeture : aucune reprise intempestive de l’animation.
- Présence des sept JPEG et des sept miniatures : vérifiée.
- Dans le navigateur local : les 14 compositions chargent leur image et s’ouvrent sans erreur de démarrage, avec des cadrans contenus dans l’écran de 1024 × 768.
- Inspection visuelle des sept ambiances intégrées et d’un cadran transparent en portrait 768 × 1024.

## Publication

Le workflow existant conserve les données météo des trois villes et copie désormais aussi le dossier `assets` vers GitHub Pages. Les données utilisateur restent dans la même clé locale `legacy-home-v02` ; aucune photo personnelle, note ou préférence locale n’est envoyée sur GitHub.

## Limites

Aucun test physique sur iPad 2 / iOS 9.3.5 n’a été réalisé. Les vérifications de syntaxe ES5 et les tests dans un navigateur actuel ne garantissent pas la fluidité ni l’autonomie de l’appareil. Les liens Calendrier, Musique, AirPlay et les équipements connectés conservent leurs limites existantes.

Les prompts et la provenance des images figurent dans `assets/wallpapers/PROMPTS.json`. Les fichiers `scripts/living.js`, `scripts/living.css` et `scripts/integrate.py` restent les sources de la génération des deux pages. Commande de contrôle : `node tests/check.js /chemin/vers/acorn.js`.
