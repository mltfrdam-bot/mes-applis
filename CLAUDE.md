# Journal ESSAI (Journal d'activité) : consignes pour Claude

Ce fichier concerne l'APK Android « Journal ESSAI », sur la branche `apk-activite-test`.

## Parler à l'utilisateur
- Toujours en français simple. Il ne lit pas l'anglais.
- Phrases courtes. Une action par étape.

## Règles non négociables
1. **Aucune donnée perdue, jamais.** Toute migration = sauvegarde + fusion + liste de ce qui a été ajouté.
2. **Ne pas toucher** à `main`, à `apk-activite`, ni au dossier `android/` (squats).
3. **Idée nouvelle** : la présenter en 2-3 lignes et attendre l'accord avant de coder.
4. **Dépôt public** : jamais de données personnelles, de santé, de séances ni de tracés GPS. Cela vaut aussi pour les tests, les messages de commit et les captures. Dans les tests : données inventées.
5. **Écrans** : mode clair, style classique, tableaux façon Excel, le moins d'appuis possible.
6. **Rapports** : chaque rapport à renvoyer à Claude a un bouton 📋 Copier.
7. **Tests** : les lancer tous avant chaque envoi. L'APK est fabriquée par GitHub Actions, pas dans la session.
8. **Envoi** : demander l'accord avant tout envoi sur `apk-activite-test`, car cela peut publier une APK.
9. **Regex Java** : jamais le drapeau `U` (`(?U)`, `UNICODE_CHARACTER_CLASS`). Android le refuse et l'appli plante.

## Où se trouve quoi
| Chemin | Rôle |
| --- | --- |
| `docs/cahier-des-charges-apk-activite.md` | Cahier des charges. La version de cette branche est la plus récente. |
| `activite/index.html` | Tous les écrans (une seule page). |
| `activite/noyau.js` | Calculs, fusion, historique. Sans écran, donc testable avec Node. Exporté sous le nom `N`. |
| `activite/avatar/` | Avatar 3D : mouvements, muscles, vignettes. |
| `activite/outils/` | Outils de fabrication de l'avatar et de lecture des mesures brutes. |
| `activite/donnees-integrees.js` | Anciennes séances reprises de la v31. Ne rien y ajouter. |
| `activite/tests/` | Tests, un fichier par sujet. |
| `android-activite/` | Partie Android en Java (`fr.mesapplis.activite`) et ses tests `tests/Essai*.java`. |
| `montre/journal/` | Mini-appli de la montre Amazfit (Zepp OS). |
| `atelier3d/` | `route3d.js` et `balade.js` sont copiés dans l'APK. |

## Comment ça marche
- Une page web (WebView) affiche les écrans. Le Java fait le GPS, le Bluetooth, la voix et les fichiers.
- La page appelle le Java par `window.AndroidApp`, toujours à travers l'objet `Pont` de `index.html`. Côté Java : `@JavascriptInterface` dans `MainActivity.java`.
- `ServiceSeance.java` : service de premier plan (ceinture H10, GPS, séance écran éteint).
- **Données** : `base.json` dans le téléphone, copie d'avant dans `base.json.prec`. On écrit avec `sauver()`, on ajoute avec `N.fusionner`. Une écriture refusée doit être signalée, jamais ignorée.
- **Séance de répétitions en cours** : objet `REPS`, écrit à chaque appui dans `reps-en-cours.json`. L'appli reprend si elle est fermée.
- **Écran de séance** : `vueReps()` le dessine, `majReps()` le met à jour, `repsZone()` reçoit l'appui.
- **Comptage** : trois sources (`t` appuis, `c` ceinture, `m` montre). `N.rcCompter` calcule la ceinture et la montre. Les mesures sont lues toutes les 250 ms.
- « Journal ESSAI » a ses propres données et s'installe à côté de la vraie appli.

## Tests
Depuis la racine du dépôt :

```bash
unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
for f in activite/tests/test-*.js; do node "$f" >/tmp/t.log 2>&1 && echo "OK $f" || { echo "ECHEC $f"; tail -5 /tmp/t.log; }; done
```

- Il faut Node et Java 17 ou plus.
- Sans le `unset`, `test-lecteur.js` échoue dans une session cloud (message de Java en trop). Ce n'est pas un bug de l'appli.
- `test-seances.js` échoue au 31/12/2026 : le texte attendu n'a pas le `|` final. Il n'est pas lancé par GitHub.
- Tout nouveau test s'ajoute aussi dans `.github/workflows/apk-activite-test.yml`.

## Fabrication et publication
- `.github/workflows/apk-activite-test.yml` : tests, APK signée, puis pré-version `activite-essai-<n°>`.
- Elle part à chaque envoi sur `apk-activite-test` qui modifie `activite/`, `android-activite/` ou ce fichier de fabrication.
- Un envoi qui ne modifie que `CLAUDE.md` ou `docs/` ne publie pas d'APK. L'accord reste obligatoire.
- Un nouveau fichier de `activite/` ou `atelier3d/` doit être ajouté à l'étape « Copier l'appli dans l'APK », sinon il manque dans l'APK.
- Après un envoi : vérifier que la fabrication a réussi, puis donner le numéro d'essai et ce qui change en 3-5 lignes.
- Clé de signature : ne jamais la modifier ni afficher son mot de passe.
