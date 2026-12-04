# V0.9.1 — animations et grand cadre photo — 4 décembre 2026

## Animations et placements

- Nuit boréale : déformation lente du ciel photographique en 128 bandes fines, fondu avant les montagnes fixes, ondulations des reflets dans l’eau.
- Soie de nuit : déplacement ondulatoire des détails photographiques en 128 bandes fines.
- Ambre & feu et forêt : jusqu’à 60 points lumineux détectés dans la photographie, pulsations plus marquées et étoiles ponctuelles. La cheminée conserve son animation de flammes V0.9.
- Émeraude & or : mouvement local des deux flammes de bougies, halo chaud et étoiles sur les décorations.
- Minuit 2027 : 14 bouquets de particules, 10 sur le profil conservateur iPad, 7 si la charge impose une réduction ; fusées, traînées courbes, particules réparties dans le bouquet, extinctions et reflets. Ces nombres sont des paramètres du moteur, pas une mesure de performance.
- Père Noël, pain d’épice et bonhomme de neige agrandis dans la parade et ajoutés à la forêt. Leurs positions suivent le recadrage en portrait.
- Horloge Ambre & feu décalée vers la gauche ; horloges Village et Parade remontées, avec un placement adapté aux cadrans analogiques et au portrait.

Les huit ambiances, leurs seize versions digitale/analogique, les quinze styles classiques, les réglages et le budget de rendu adaptatif sont conservés. Les animations s’arrêtent hors du mode plein écran et lorsque la page est masquée.

## Cadre photo : capacité, définition et transitions

L’ancien album limité à douze photos est remplacé par un album local de **1 000 photos maximum**, sous réserve du quota et de l’espace du navigateur. Les nouvelles images sont enregistrées dans IndexedDB, base `recycle-ipad-photos`, séparément des réglages. Le démarrage lit seulement les métadonnées ; le diaporama conserve deux images de transition, plus l’aperçu du module. Les images sont importées et préparées une par une.

Les anciennes photos de `legacy-home-v02` sont copiées vers le nouvel album ; leur copie d’origine est conservée. Les notes, favoris musique, jardin, météo des trois villes et autres données ne sont pas effacés. Les suppressions de photos migrées ne sont pas annulées au prochain chargement. Les deux écritures image/métadonnées sont validées dans une seule transaction. Une erreur de quota laisse les imports précédemment validés en place.

| Réglage | Limite ou comportement |
| --- | --- |
| Import | JPEG ou PNG, 20 Mio par fichier, 24 mégapixels avant traitement |
| Grand album, par défaut | Jusqu’à 1 024 px sur le plus grand côté ; compression puis réduction éventuelle jusqu’à 640 px, cible d’environ 42 Ko par image, sans garantie de taille exacte |
| Détaillé | Jusqu’à 1 536 px sur le plus grand côté, compression JPEG ; aucune petite image n’est agrandie |
| Affichage maximal iPad 2 | 1 024 × 768 px paysage, 768 × 1 024 px portrait ; l’interface de Safari peut réduire la surface disponible |
| Cadrage | Photo entière par défaut, ou remplissage avec recadrage |
| Transitions | Fondu enchaîné, glissement doux, zoom doux, sans effet ; durée de transition 1,4 s |
| Durée d’une photo | 5, 10, 20, 30 ou 60 secondes |

Les effets et le cadrage sont mémorisés. Les transitions s’arrêtent en quittant le plein écran ou en masquant la page ; la préférence système de réduction des animations supprime la transition. Les photos ne sont pas envoyées sur un serveur. Conserver les originaux : le stockage d’un navigateur n’est pas une sauvegarde permanente. Le code livré utilise ES5, les transactions/cursors IndexedDB et des ArrayBuffer, sans dépendance d’exécution ajoutée.

## Vérifications des animations

`node tests/check.js /chemin/vers/acorn.js` : réussite. Analyse de tous les scripts livrés en ES5, identité des deux pages, conservation des quinze styles et comparaison des modules non concernés avec la base, sauvegarde sans perte des données inconnues, seize compositions et trois intensités, sortie/masquage et chargements tardifs, absence de boucle d’animation doublée et réduction de charge simulée.

Dans le navigateur actuel : seize compositions ouvertes à 1 024 × 768, sans erreur JavaScript relevée ; inspection des aurores, de la soie, des feux d’artifice, bougies, étoiles, lumières des sapins, personnages et placements ; parade analogique inspectée à 768 × 1 024.

## Vérifications du cadre photo

`node tests/photos.js /chemin/vers/fake-indexeddb` : réussite avec fake-indexeddb 6.2.9, utilisé seulement pour les tests. Migration sans suppression des originaux, 1 000 écritures et refus de la 1 001e, lecture des métadonnées sans charger les images, récupération binaire individuelle, suppression persistante après réouverture, panne de quota simulée avec transaction annulée, échec d’allocation Canvas signalé une fois sans blocage de l’import.

Dans le navigateur actuel : import réel d’un lot de trois JPEG via le sélecteur de fichiers, lecture et persistance après rechargement, vérification des quatre transitions en plein écran. Base complétée avec 997 petites photos de test à **1 000 photos, environ 19,3 Mio** ; consultation de la photo 1 000 après rechargement, refus explicite d’un import supplémentaire sans modification du nombre. Le fichier `tests/photo-fixture.html` est limité à localhost et exclu du site publié.

Après l’optimisation de poids : nouveau lot de trois images importé sur une origine locale distincte. Exemples enregistrés en Grand album : 640 × 480, 38–39 Ko ; exemple Détaillé : 1 280 × 960, 208 Ko. Ce sont des images de test publiques du projet, aucune photo personnelle n’a été publiée.

## Limites de validation et reproduction

**Aucun test physique sur iPad 2 / iOS 9.3.5.** La syntaxe et les mécanismes sont prévus pour cet environnement ; la fluidité réelle, la mémoire disponible, la durée d’un import de 1 000 originaux et le quota de l’ancien Safari restent à mesurer sur l’appareil. Le test de 1 000 petites images vérifie la capacité logique et le stockage du navigateur actuel ; il ne garantit pas la même capacité sur un iPad donné. L’album doit être importé sur l’iPad qui l’affiche, dans la même origine et le même navigateur.

Le ZIP `/mnt/data/KIT-ANIMATIONS.zip` n’est pas accessible dans cet environnement. Les fonds photographiques et planches V0.8.1/V0.9 déjà présents sont réutilisés. Aucun abonnement ni matériel n’est ajouté.

Sources : `scripts/living.js`, `scripts/living.css`, `scripts/photos.js`, `scripts/photos.css`. `python3 scripts/integrate.py` reconstruit les deux pages à partir de `tests/baseline.html`. La publication GitHub Pages existante conserve les trois fichiers météo et les ressources visuelles. Références de conception : [transactions IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction), [validation d’une transaction](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event).
