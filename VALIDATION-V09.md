# V0.9 Living Clocks — 4 décembre 2026

## Thèmes prêts à l’emploi

L’écran principal Horloge propose huit compositions : Ambre & feu, Village sous la neige, La forêt enchantée, Émeraude & or, Nuit boréale, Soie de nuit, Minuit 2027, La parade de Noël. Chaque carte ouvre directement sa version digitale ou analogique. Il n’est plus nécessaire de combiner plusieurs listes de réglages. Les détails et les quinze styles classiques sont repliés par défaut.

Choisir une composition enregistre ses réglages recommandés : luminosité 95 %, animation automatique, date et météo visibles, secondes masquées. Les éventuels ajustements restent accessibles dans « Ajuster les détails ». Les anciennes préférences sont lues sans effacement au chargement ; les réglages recommandés ne sont appliqués qu’au choix explicite d’une composition.

## Animation

La photographie demeure dans un calque natif net ; le Canvas transparent ne redessine que les effets. Le chalet utilise une nouvelle version de la photo, avec des braises conservées et sans flamme fixe. Une planche de seize images de flammes est animée avec interpolation et variations de hauteur, avec une lumière et de fines étincelles coordonnées.

La neige utilise trois profondeurs, des tailles et vitesses différentes, un vent lent et des particules pré-rendues. Dans le chalet, elle reste cantonnée à la fenêtre. Les scintillements sont calés sur les points lumineux détectés dans la photo lors du chargement. Aurores, ondulations et reflets conservent leurs détails photographiques.

La parade inclut des figurines texturées de Père Noël, pain d’épice et bonhomme de neige, un petit sapin, des boules oscillantes et le passage d’un traîneau avec ses rennes. Les figures utilisent des textures générées et de petites articulations en Canvas, pas un modèle 3D temps réel. Leurs positions sont adaptées au recadrage portrait pour rester visibles. Le traîneau apparaît aussi ponctuellement dans le village et la forêt.

## Cadrans

Les nouveaux cadrans SVG utilisent un cerclage biseauté, des dégradés métalliques, un verre teinté, des reflets et des aiguilles facettées. Ils donnent une impression de volume avec du dessin 2D et sans WebGL. Couleurs, typographie et finition sont adaptées à chaque composition. Les aiguilles sont interpolées avec les millisecondes lorsque l’animation fonctionne. L’heure digitale est masquée en mode analogique. Les affichages digitaux utilisent une typographie et des ombres de relief assorties.

## Budget de rendu

La boucle utilise requestAnimationFrame avec un repli sur setTimeout. Elle vise au maximum 30 dessins/s. Le profil iPad sous iOS 9 commence de façon conservatrice : effets limités à 768 pixels sur le plus grand côté, au maximum 20 dessins/s et moins de flocons. Si le coût du dessin dépasse le seuil plusieurs fois, le moteur réduit encore sa charge à 640 pixels et 15 dessins/s. La photo de fond conserve sa résolution. Ces valeurs sont des limites programmées, pas des performances mesurées sur l’iPad.

La boucle est annulée à la sortie du plein écran, au masquage de la page, lors de pagehide et lorsque la réduction des animations est demandée. Un chargement tardif ne peut pas redémarrer une animation après fermeture. Les deux planches d’effets ne sont chargées que pour les thèmes concernés. Leurs copies décodées et de petits calques de travail sont réutilisés ; aucun calque n’est recréé à chaque image.

## Vérifications exécutées

- Analyse de tous les scripts livrés avec Acorn 8.15.0, ecmaVersion 5 : réussite.
- Identité des deux pages et conservation des quinze définitions des styles classiques : réussite.
- Comparaison exacte du code des autres modules, dont les trois villes météo, avec la base : réussite.
- Exécution simulée des seize compositions, des intensités et des sorties : réussite.
- Conservation d’un jeu de données local contenant photos, notes, jardin, musique et propriétés inconnues : réussite.
- Sélection d’un thème en un geste, restauration des réglages recommandés et annulation de la modification si l’enregistrement échoue : réussite.
- Annulation des tâches en page masquée et après sortie, chargements d’images périmés et reprise contrôlée : réussite.
- Adaptation à un coût de dessin simulé et absence de doublon de boucle requestAnimationFrame : réussite.
- Navigateur actuel, fenêtre de 1024 × 768 : seize compositions ouvertes sans erreur de démarrage, cadrans contenus dans l’écran et heure digitale masquée pour chaque version analogique.
- Inspection visuelle du feu animé, des cadrans en relief, des figures nettes, de la parade en portrait 768 × 1024 et du retour aux styles classiques.

## Limites de validation

Aucun test physique sur iPad 2 / iOS 9.3.5 n’a été réalisé. Fluidité, consommation, autonomie et rendu exact de l’ancien Safari restent à valider sur l’appareil. Les mécanismes de réduction de charge n’apportent pas une garantie de fréquence d’affichage. Les fonctions natives Calendrier, Musique, AirPlay et les équipements connectés conservent leurs limites précédentes.

## Visuels et reproduction

Les nouveaux visuels ont été créés avec l’outil de génération d’images intégré, puis préparés en JPEG et PNG compatibles avec iOS 9. Les images originales restent dans le dossier local `output/imagegen`. Les fichiers utilisés par le site sont :

- `assets/wallpapers/cozy-v09.jpg` et sa miniature ;
- `assets/animation/fire-v09.png` ;
- `assets/animation/christmas-v09.png`.

Les descriptions de création sont conservées dans `assets/animation/PROMPTS-V09.json`, et les empreintes des fichiers dans `assets/animation/manifest-v09.json`. Les fonds antérieurs approuvés restent présents. Les nouveaux fichiers représentent environ 1,17 Mo.

Les sources sont `scripts/living.js`, `scripts/living.css` et `scripts/integrate.py`. Vérification : `node tests/check.js /chemin/vers/acorn.js`. Les données utilisateur restent dans la clé `legacy-home-v02` ; aucune photo personnelle ni note n’a été publiée.
