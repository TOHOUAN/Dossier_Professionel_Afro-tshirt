# Afro T-Shirt V1 — Rapport de recette Studi

27 novembre 2026 · Site servi en HTTP sur la boucle locale · Chrome 158.0.8127.37 en profil temporaire isolé.

## Audit initial et corrections

| Écart reproduit avant modification | Cause dans la V1 initiale | Correction vérifiée |
| --- | --- | --- |
| Aucun CTA partenaire dans « Comment ça marche » | La section listait les étapes sans lien vers l’affiliation | CTA « Devenir partenaire » vers `nous-rejoindre.html#affiliation` |
| Aucun accès direct au catalogue depuis le hero | La bannière Boutique contenait seulement l’image | CTA « Nos produits » vers `#nos-produits` avec marge de défilement |
| Aucun CTA mission dans le hero À propos | Le hero s’arrêtait après le paragraphe d’introduction | CTA « Découvrir notre mission » vers `#about-mission-title` |
| Pied de page sans changement de couleur animé | La règle commune définissait le blanc au repos, sans état de survol ni transition | Beige `#E5D1AD`, transition de 250 ms et contour clavier. Contraste calculé de 13,09:1 sur `#0C0C0C` |
| Aucun filtre à cocher | Deux noms de catégories étaient affichés comme boutons désactivés. Aucune affectation par produit n’était documentée | Deux groupes accessibles, champs `collection` et `genres`, logique OU dans chaque groupe et ET entre les groupes, tri conservé, réinitialisation et état sans résultat |
| Aucun retour visuel explicite après l’ajout | Le panier actualisait le compteur et annonçait l’ajout dans une zone réservée aux lecteurs d’écran | Message visible, lien « Voir mon panier », annonce accessible et animation conditionnée à la préférence de mouvement. À 99 exemplaires, le message signale la limite |
| Simulation sans étape de livraison | Le bouton ouvrait directement le récapitulatif des articles | Panier, livraison, vérification et confirmation fictive intégrés à la même page |
| Aucun champ distinct pour le canal de promotion ou le produit envisagé dans Contact | Les formulaires existaient déjà et sélectionnaient le bon parcours, mais certains détails étaient obligatoires et les boutons indiquaient « Envoyer » | Champs ajoutés, obligations réduites et confirmation visuelle de validation locale |

L’audit a couvert les sept pages, le CSS partagé, les scripts du catalogue, des fiches et du panier, ainsi que les entrées Navigation et Contact. Le contrôle final des 195 références locales statiques a trouvé leurs fichiers et cibles d’ancre. Les quatre fiches et leurs liens associés ont été vérifiés dans Chrome. L’identifiant retiré `monument-dkr`, un identifiant inconnu et l’absence d’identifiant affichent les états de repli prévus.

## Fonctionnalités livrées

- Les quatre produits et leurs prix sont conservés. Après validation éditoriale, chaque produit est rattaché à la collection « Culture & Identité » et au genre « Mixte ». Ces deux filtres sont affichés. Femme, Homme et Enfant sont masqués tant qu’aucun produit ne leur est associé.
- Le panier conserve les identifiants, les tailles et les quantités en stockage local. Les totaux reposent toujours sur les prix du catalogue calculés en centimes.
- Les champs de livraison restent dans la page pendant les retours entre étapes. La validation HTML5 et JavaScript contrôle les champs requis et le format de l’email, affiche les erreurs associées aux champs et place le focus sur la première erreur. Le complément d’adresse reste facultatif.
- Le récapitulatif affiche les articles, le total fictif et les informations saisies. La confirmation efface les valeurs de livraison et vide le panier. La démonstration rappelle qu’aucune commande réelle, aucun paiement et aucun email n’ont été effectués.
- Le formulaire intercepte l’envoi et la politique `form-action 'none'` interdit sa soumission réseau. Les données de livraison ne figurent ni dans les stockages Web ni dans les preuves.

## Parcours Contact

- **Affiliation** — « Nous rejoindre » → `#affiliation` → « Déposer ma candidature » → `contact.html?objet=affiliation`. Le titre identifie la candidature. Le formulaire demande le nom, l’email, l’activité principale, le canal de promotion et une présentation. Structure, téléphone, localisation, site et audience sont facultatifs.
- **Projet textile** — « Nous rejoindre » → `#projet-textile` → « Lancer un projet textile » → `contact.html?objet=projet-textile`. Le titre identifie le projet. Le formulaire demande le nom, l’email, le type de projet et une description du besoin. Produit envisagé, quantité estimée, téléphone, organisation et date sont facultatifs. Lorsqu’elle est renseignée, la quantité doit être un entier positif.
- **Contact général** — `contact.html` ou objet inconnu. Les champs et obligations du formulaire général sont conservés.
- Les trois formulaires utilisent les contrôles HTML5 et les messages associés aux champs. Une erreur ramène le focus au premier champ invalide. La réussite est affichée dans une zone d’état et la confirmation disparaît à la prochaine modification. La soumission est interceptée en JavaScript et interdite par `form-action 'none'`. Les champs nommés par parcours et la fonction appelée après validation préparent le point de raccordement à la future API de candidatures.

## Fichiers

| Intervention | Fichiers |
| --- | --- |
| Pages modifiées | `index.html`, `boutique.html`, `a-propos.html`, `panier.html`, `contact.html` |
| CSS et scripts modifiés | `style.css`, `js/produits-data.js`, `js/boutique.js`, `js/produit.js`, `js/panier.js`, `js/panier-page.js`, `js/contact.js` |
| Suites mises à jour pour le parcours V1 | `tests/panier-v1.js`, `tests/responsive.js` |
| Livrables créés | Ce rapport, seize résultats JSON et sept captures préfixés `recette-v1-` dans `preuves/` |

Les rapports et preuves antérieurs sont conservés comme historique.

## Résultats de recette

| Exécution | Réussis | Échoués | Couverture |
| --- | ---: | ---: | --- |
| [Panier et non-régression](preuves/recette-v1-panier-v1.json) | 69 | 0 | Quantités, suppression, persistance, stockage indisponible ou corrompu, mise à jour entre deux pages, retours, validation, effacement, tri, fiches et formulaires Contact |
| [Responsive et navigation](preuves/recette-v1-responsive.json) | 342 | 0 | 19 états aux largeurs de 320 à 1440 px, dont 375, 768 et 1440 px. Contrôles supplémentaires en paysage et zoom CSS à 200 % |
| [Scénarios Chrome](preuves/recette-v1-navigateur.json) | 36 | 0 | CTA, survol et focus du footer, touches Tab, Entrée et Échap, ajout depuis les deux entrées, mouvement réduit, quatre fiches, filtres avec données fictives, rechargement, observation des requêtes et erreurs console |
| [Contact et candidatures](preuves/recette-v1-contact.json) | 98 | 0 | Liens réels activés au clavier, objet, titre, labels, erreurs, champs facultatifs, confirmation, absence de requête et de modification des stockages à 375, 768 et 1440 px |

Les 545 contrôles réussis comprennent des assertions qui se recouvrent. Les vérifications des groupes de filtres ont utilisé des affectations fictives dans une iframe isolée, uniquement en mémoire. Elles couvrent le OU dans chaque groupe, le ET entre les deux groupes, le tri combiné, la réinitialisation et l’absence de résultat. Les premières mesures Chrome avaient produit 11 faux échecs dus à l’injection des touches, à la mesure du survol avant la fin du défilement et à l’ordre de comparaison des liens associés. La suite a été relancée avec ces vérifications corrigées. La recette Contact a également été relancée avec le cache de Chrome désactivé après le chargement d’une version précédemment mise en cache.

Le scénario de référence a confirmé **2 Éléphants à 35 € + 1 YA FOYE à 45 € = 115 €**. Chrome n’a observé aucune requête pendant la saisie, la vérification et la confirmation de ce scénario, ni erreur console ou exception JavaScript pendant la suite dédiée.

Pour rejouer les suites depuis la racine du projet, lancer `python3 -m http.server 8765 --bind 127.0.0.1` et ouvrir `/tests/panier-v1.html?auto=1` puis `/tests/responsive.html?auto=1` dans un profil isolé.

### Captures et état initial

- [Reproduction avant intervention](preuves/recette-v1-audit-initial.json)
- [Ajout depuis la boutique à 1440 px](preuves/recette-v1-ajout-boutique.png)
- [Formulaire de livraison au clavier à 375 px](preuves/recette-v1-livraison-mobile.png)
- [Confirmation fictive à 768 px et total de 115 €](preuves/recette-v1-confirmation.png)
- [Validation locale d’une candidature à l’affiliation à 375 px](preuves/recette-v1-contact-affiliation.png)
- [Validation locale d’une demande de projet textile à 768 px](preuves/recette-v1-contact-projet-textile.png)

## Recette complémentaire du catalogue validé

Les 28 contrôles dédiés ont réussi sur Chrome à 375, 768 et 1440 px. Les filtres « Culture & Identité » et « Mixte » affichent chacun les quatre produits, seuls ou combinés. Le tri fonctionne dans les deux sens avec les filtres actifs. La réinitialisation décoche les deux cases, conserve le tri et rend le focus au premier filtre précédemment coché. Le résultat est distinct des suites précédentes qui utilisaient des affectations fictives. [Résultats sur le catalogue réel](preuves/recette-v1-filtres-catalogue.json)

## Recette complémentaire des tailles

- Les quatre modèles proposent XS, S, M, L, XL et XXL. Le catalogue partage une liste de variantes dont la disponibilité vaut `null`, prête à recevoir une valeur métier lorsque l’API et la base de données seront disponibles. Les prix, identifiants, noms et images sont conservés.
- Le groupe Taille est combiné aux groupes Collection et Genre avec une logique ET. Plusieurs tailles cochées forment une sélection OU. Le tri par prix reste indépendant de la réinitialisation des filtres.
- La boutique et les fiches demandent une taille à chaque première sélection, sans valeur par défaut. Un ajout sans taille affiche une erreur reliée au sélecteur et place le focus dessus. Les tailles sont présentées comme des options de simulation, avec une disponibilité commerciale à confirmer.
- Le stockage conserve `id`, `size` et `quantity`. Une ligne par combinaison produit et taille permet d’ajuster ou de supprimer chaque variante indépendamment. Les anciennes lignes valides sans taille sont retirées avec un avis visible qui reste affiché pendant la session de l’onglet. Les entrées invalides sont écartées et les variantes valides conservées.
- Les tailles apparaissent dans le panier, le récapitulatif et le bilan fictif. Le scénario contrôlé avec deux Éléphants en M et un en XL totalise **105 €**. Chrome n’a observé aucune requête pendant la simulation.

| Exécution après l’ajout des tailles | Réussis | Échoués |
| --- | ---: | ---: |
| [Panier et migration](preuves/recette-v1-tailles-panier-v1.json) | 77 | 0 |
| [Responsive et navigation](preuves/recette-v1-tailles-responsive.json) | 342 | 0 |
| [Filtres, clavier et simulation](preuves/recette-v1-tailles-navigateur.json) | 29 | 0 |

Le premier passage responsive a révélé un débordement du sélecteur au zoom CSS à 200 %. Le dimensionnement de la grille et du sélecteur a été ajusté avant la relance. Avec les quatre produits réels, toutes les tailles proposées correspondent aux quatre modèles. Un catalogue fictif chargé uniquement en mémoire a permis de distinguer les résultats du OU entre tailles, du ET entre groupes et du cas sans résultat. Aucun stock réel n’a servi à la recette.

## Dernière recette — catalogue simplifié et fiches produit

Cette version remplace les filtres et sélecteurs de taille précédemment présents en Boutique. Les résultats historiques ci-dessus décrivent les versions testées à leur date.

- **Boutique** — chaque carte présente le visuel, le nom, le prix et le lien « Voir le produit ». L’image, le nom et le lien ouvrent la même fiche. Les filtres Collection et Genre, le compteur, le tri par prix et la réinitialisation restent opérationnels.
- **Fiche** — visuel à gauche et informations à droite sur grand écran. Sur mobile, le visuel précède les informations. Des boutons radio XS à XXL, un champ Quantité et un bouton d’ajout permettent de choisir la variante. En cas d’erreur, le contrôle concerné reçoit le focus. Les sections Détails du produit et Livraison utilisent des panneaux natifs. La coupe, les conditions, les délais et les frais restent à confirmer.
- **Panier** — les quatre articles passent à **45 €**. Les lignes enregistrent l’identifiant, le nom, le prix, l’image, la quantité et la taille. La lecture reconstruit les champs produit depuis le catalogue courant, y compris pour les variantes déjà enregistrées. Les anciennes lignes sans taille continuent de suivre la migration documentée ci-dessus. Trois Éléphants en S totalisent **135 €**.

| Suite Chrome locale | Réussis | Échoués |
| --- | ---: | ---: |
| [Panier, migration et non-régression](preuves/recette-v1-fiche-panier-v1.json) | 77 | 0 |
| [Responsive et navigation](preuves/recette-v1-fiche-responsive.json) | 342 | 0 |
| [Catalogue, fiche et clavier](preuves/recette-v1-fiche-navigateur.json) | 13 | 0 |

La recette dédiée a contrôlé les mises en page à 375, 768 et 1440 px, l’ouverture de la fiche au clavier, le choix de taille aux flèches, l’erreur sans taille, la tabulation vers la quantité et l’ajout au panier. Chrome n’a relevé aucune erreur console dans cette suite. [Capture mobile](preuves/recette-v1-fiche-375.png) · [Capture desktop](preuves/recette-v1-fiche-1440.png)

## Dernière recette — avis de migration et messages visibles

**Cause et reproduction.** Le script partagé `js/panier.js` lit `afro-tshirt.panier.v1` lors de l’initialisation du compteur et lors des changements de stockage. Une ligne valide de l’ancien format sans taille déclenchait le nettoyage et activait le marqueur `afro-tshirt.panier.v1.migration-tailles` dans `sessionStorage`. Ce marqueur ne disparaissait pas après lecture. Le script injectait la bannière sur toutes les pages et la réaffichait lors des navigations et rechargements de l’onglet. La reproduction initiale a confirmé la bannière visible sur Boutique puis Contact après le nettoyage des données.

- L’ancien marqueur est retiré. Une nouvelle migration persistée crée un avis à lire, consommé dès son affichage au-dessus des étapes du panier. Seul le panier peut créer cet avis. Les tailles et quantités des variantes valides sont conservées. Les anciennes lignes sans taille ne reçoivent aucune taille par défaut.
- Les formulaires Contact utilisent le bouton « Vérifier le formulaire » et annoncent clairement le caractère local de leur validation. L’invitation à utiliser des informations fictives a été retirée. Le choix du formulaire par URL, les validations et la confirmation restent en place.
- Les textes du panier retirent les références internes de version, la mention « démonstration » et les redondances. La simulation indique explicitement qu’elle ne déclenche ni commande réelle, ni paiement, ni email. Les avertissements sur la perte possible du panier temporaire restent visibles uniquement là où le panier peut être modifié.
- Fichiers de cette intervention — `js/panier.js`, `js/panier-page.js`, `contact.html`, `panier.html`, `tests/panier-v1.js` et le présent rapport.

| Suite Chrome locale | Réussis | Échoués |
| --- | ---: | ---: |
| [Panier et migration](preuves/recette-v1-messages-panier-v1.json) | 79 | 0 |
| [Responsive et navigation](preuves/recette-v1-messages-responsive.json) | 342 | 0 |
| [Trois formulaires Contact](preuves/recette-v1-messages-contact.json) | 98 | 0 |
| [Avis, navigation et messages](preuves/recette-v1-messages-navigateur.json) | 17 | 0 |

L’avis en attente est propre à l’onglet. Si le stockage de session est indisponible, une migration sur le panier peut encore être signalée sur cette page. Un avis détecté ailleurs ne peut alors être reporté à la prochaine navigation.

## Limites et suites

- La recette a été exécutée sur Chrome en local. Safari, Firefox, un appareil mobile physique et un lecteur d’écran n’ont pas fait l’objet d’une recette manuelle. L’accessibilité a été vérifiée au clavier et par inspection des états et attributs associés.
- La future API et la base de données prendront en charge le catalogue enrichi, les stocks, le calcul des frais et taxes, l’enregistrement des commandes, le paiement et les emails transactionnels, ainsi que la réception et l’enregistrement des candidatures et demandes de contact.

## Compétences démontrables au jury

- HTML sémantique et accessible avec groupes de filtres, labels, messages d’erreur reliés et progression du parcours.
- CSS responsive avec contraste mesuré, repères clavier et animation adaptée à la préférence de mouvement.
- JavaScript natif pour transformer les données, rendre les composants, gérer les événements et coordonner les étapes d’une simulation.
- Persistance locale bornée au panier, traitement des erreurs de stockage et minimisation des données de livraison.
- Audit reproductible, recette fonctionnelle, tests de non-régression et collecte de preuves.

**État de préparation** — V1 prête pour une démonstration Studi en local sur Chrome avec le catalogue actuel et le parcours de simulation documenté.
