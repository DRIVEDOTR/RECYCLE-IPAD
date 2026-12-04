# V0.9.2 — 4 décembre 2026

## Photos

Le diaporama avance toutes les cinq secondes. Le fondu enchaîné reste sélectionnable et mémorisé. En plein écran, la photo seule est visible : l’heure, la date, la météo, la légende et le bouton sont masqués. Un toucher ramène directement à l’accueil. L’import conserve le traitement par lot et l’album local de 1 000 photos, sous réserve du quota Safari.

Safari iOS 9 n’expose pas à une page web les albums de Photos par leur nom. L’utilisateur peut ouvrir un album dans le sélecteur système et choisir plusieurs images au cours d’une sélection, puis lancer l’import automatique. Si ce sélecteur ne propose pas de sélection globale, plusieurs lots s’ajoutent au même cadre. L’app ne prétend pas pouvoir sélectionner tout un album iOS d’un seul geste.

## Horloges

Scintillement plus marqué et plus de points lumineux sur les thèmes avec guirlandes, dont village et parade. Le ciel boréal animé est limité aux 400 premiers pixels de la photographie de référence, avec fondu avant la ligne des montagnes. Les reflets animés du lac ont été supprimés dans ce thème. Le lac de Minuit 2027 ne subit plus qu’un déplacement inférieur à un pixel. Pain d’épice et bonhomme de neige sont rapprochés du centre du chemin dans la parade et posés plus bas avec une ombre au sol renforcée. Les chiffres digitaux disposent d’une ombre étagée, de reflets et d’un relief adapté aux cadrans chauds ou froids.

## Météo

L’accueil et l’écran Météo font défiler Saint-Jorioz, Montréal et Copenhague toutes les vingt secondes. La page affiche lever et coucher du soleil dans le fuseau de chaque ville lorsque les nouvelles prévisions sont disponibles. La requête Open-Meteo et le flux de publication GitHub demandent désormais `sunrise` et `sunset`. Les codes météorologiques choisissent un décor photographique existant avec teinte adaptée parmi huit conditions : soleil, éclaircies, brouillard, pluie, forte pluie, orage, neige et forte neige. Les photographies sont réutilisées ; certaines ne représentent pas littéralement la condition affichée. Les modèles météo restent des prévisions, pas des observations locales.

## Agenda

Un export `.ics` iCloud peut être importé localement, sans transmettre les événements ni demander le mot de passe. Un jour choisi affiche ses événements en grands caractères. Les rendez-vous sauvegardés dans cet export sont conservés sur l’iPad ; une nouvelle importation actualise la copie. Le parseur lit jusqu’à 500 événements simples, sans expansion des récurrences ni synchronisation automatique. Une page Safari iOS 9 ne possède pas l’accès EventKit utilisé par les applications natives ; les liens existants vers Calendrier restent accessibles. Le calendrier iCloud n’a pas été connecté à un compte réel pendant les tests.

## Vérification

- Scripts livrés analysés en ES5 avec Acorn, 15 styles classiques et autres modules conservés, 16 variantes d’horloge et cycle de dessin vérifiés : `node tests/check.js /chemin/vers/acorn.js`.
- Stockage des 1 000 photos, migration et transaction en cas d’erreur : `node tests/photos.js /chemin/vers/fake-indexeddb`.
- Huit catégories météo, lever/coucher et événements ICS par date : `node tests/extra.js`.
- Navigateur actuel : lever/coucher affichés pour Saint-Jorioz ; import ICS présenté ; photo seule en plein écran ; toucher ramenant à l’accueil ; aucune erreur JavaScript relevée.
- Aucun essai physique sur iPad 2 / iOS 9.3.5. Le comportement précis du sélecteur Photos et la fluidité doivent y être observés.

Sources officielles : [Open-Meteo](https://open-meteo.com/en/docs), [Apple EventKit](https://developer.apple.com/documentation/eventkit), [sélection des photos dans Safari iOS](https://developer.apple.com/forums/thread/826732).
