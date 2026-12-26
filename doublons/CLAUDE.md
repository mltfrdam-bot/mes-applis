# Appli Android « Doublons » : directives

## But
Trouver les photos et vidéos en double sur le téléphone et la tablette, puis mettre les copies en trop à la corbeille.

## Organisation
- Répondre en français, avec des phrases courtes.
- Travailler dans le dépôt `mltfrdam-bot/mes-applis`, sur la branche `apk-doublons`.
- Ne toucher ni à `main`, ni aux autres applis.
- Reprendre la méthode de compilation et de signature des autres APK.
- Ne jamais mettre la clé, les photos ou les données de l'utilisateur dans le dépôt : il est public.
- Présenter un plan court. Attendre l'accord avant de coder.

## Sécurité (obligatoire)
1. Aucune permission Internet dans l'appli.
2. Jamais de suppression définitive : utiliser la corbeille d'Android (`MediaStore.createTrashRequest`).
3. « Identique » = même taille, même empreinte SHA-256, puis comparaison octet par octet.
4. Garder toujours au moins 1 fichier par groupe. Bloquer l'action si tout le groupe est coché.
5. Juste avant la mise à la corbeille, vérifier que le fichier gardé existe, s'ouvre et n'a pas changé. Sinon, annuler pour ce groupe.
6. Un fichier illisible ou en cours d'écriture n'est jamais sélectionné.
7. Avant l'action, afficher le nombre de fichiers, la place gagnée et une confirmation.
8. Garder un historique : date, nom, dossier, taille, fichier gardé. Ajouter un bouton « Restaurer » tant que le fichier est dans la corbeille.

## Détection
- Onglet 1 « Identiques » : copies exactes. Sélection automatique autorisée.
- Onglet 2 « Ressemblants » : photos compressées (WhatsApp), redimensionnées, rafales. Jamais de sélection automatique : l'utilisateur choisit lui-même. À faire en version 2.

## Sélection automatique
- Un bouton coche les copies en trop et garde 1 fichier par groupe.
- Ordre pour choisir le fichier gardé : favori, puis dossier protégé, puis dossier Appareil photo (DCIM), puis fichier le plus ancien.
- L'utilisateur peut changer cet ordre et le fichier gardé.
- L'utilisateur peut protéger des dossiers (exemple : photos de chantier). Rien n'y est jamais coché.

## Écran
- Mode clair, style classique, tableau façon Excel, gros boutons.
- Colonnes : miniature, nom, dossier, date, taille, garder / corbeille.
- Un appui sur la miniature ouvre les fichiers côte à côte.
- L'analyse affiche sa progression. Elle peut être mise en pause et reprise.
- Garder les empreintes en mémoire pour accélérer l'analyse suivante.
- Bouton « Copier le rapport » pour l'envoyer à Claude.

## Étapes (attendre l'accord après chacune)
1. Analyse seule, sans aucune mise à la corbeille.
2. Corbeille et restauration, testées sur des copies créées exprès.
3. Sélection automatique.
4. Onglet « Ressemblants ».

## Tests
Écrire des tests pour chaque règle de sécurité. Donner l'APK seulement si tous les tests passent.
