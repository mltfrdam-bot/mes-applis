# Programme Windows « Doublons » : directives

Changement du 26/12/2026 : l'utilisateur le veut sur PC (Windows 10 ou 11), et non sur Android.
Photos sur le PC ou un disque dur externe. Pas d'appareil branché en USB : il n'y a pas de corbeille par ce câble.

## But
Trouver les photos et vidéos en double sur le PC, puis mettre les copies en trop à la corbeille.

## Organisation
- Répondre en français, avec des phrases courtes.
- Travailler dans le dépôt `mltfrdam-bot/mes-applis`, sur la branche `pc-doublons`.
- Ne toucher ni à `main`, ni aux autres applis.
- Fabrication par GitHub (`.github/workflows/doublons.yml`), publiée dans Releases (tag `doublons-pc`). La clé Android ne sert pas ici.
- Ne jamais mettre la clé, les photos ou les données de l'utilisateur dans le dépôt : il est public.
- Présenter un plan court. Attendre l'accord avant de coder.

## Sécurité (obligatoire)
1. Aucun code réseau dans le programme. Un test contrôle le `.exe`.
2. Jamais de suppression définitive : utiliser la corbeille de Windows. Bloquer l'action là où Windows supprimerait sans corbeille (clé USB, disque réseau, fichier trop gros).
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
- Ordre pour choisir le fichier gardé : favori, puis dossier protégé, puis dossier Appareil photo (DCIM), puis fichier le plus ancien. Les favoris se marquent dans l'appli.
- L'utilisateur peut changer cet ordre et le fichier gardé.
- L'utilisateur peut protéger des dossiers (exemple : photos de chantier). Rien n'y est jamais coché.

## Écran
- Mode clair, style classique, tableau façon Excel, gros boutons.
- Colonnes : miniature, nom, dossier, date, taille, garder / corbeille.
- Un clic sur la miniature ouvre les fichiers côte à côte.
- L'analyse affiche sa progression. Elle peut être mise en pause et reprise.
- Garder les empreintes en mémoire pour accélérer l'analyse suivante.
- Bouton « Copier le rapport » pour l'envoyer à Claude.

## Étapes (attendre l'accord après chacune)
1. Analyse seule, sans aucune mise à la corbeille.
2. Corbeille et restauration, testées sur des copies créées exprès.
3. Sélection automatique.
4. Onglet « Ressemblants ».

## Tests
Écrire des tests pour chaque règle de sécurité. Donner le programme seulement si tous les tests passent.

## Technique
- `app/Noyau` : moteur, sans écran. `app/Ecran` : fenêtres WinForms. `tests` : essais.
- .NET Framework 4.8, déjà présent dans Windows : un seul petit `.exe`, rien à installer.
- Essayer sous Linux : `dotnet build tests -c Release && dotnet test tests -c Release -f net8.0 --no-build`. Les tests de `tests/Windows` tournent chez GitHub.
- Les fichiers OneDrive « en ligne seulement » sont laissés de côté, pour ne pas les télécharger.
- Deux noms pour un même fichier physique (lien) ne sont jamais un doublon.
- `app/Windows/Corbeille.cs` est le seul endroit qui déplace un fichier. Un test le vérifie dans le `.exe`.
- Chaque fichier est noté dans l'historique avant d'être déplacé.
- Le fichier gardé est comparé octet par octet et verrouillé pendant l'action.

## Avancement
- Étape 1 : faite, essayée sur les vraies photos le 27/12/2026 (8 402 fichiers, 434 groupes, 331 Mo en trop).
- Étape 2 : codée, à essayer par l'utilisateur.
- Étape 3, à proposer : beaucoup de copies ont la même date, donc ajouter un ordre de préférence des dossiers. Ne rien cocher automatiquement quand les noms sont différents.
