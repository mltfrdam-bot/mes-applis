# Tennis TV
Jeu de tennis devant la TV : la caméra suit le geste (MediaPipe Pose, sur l'appareil), un adversaire renvoie la balle.
Adresse : https://mltfrdam-bot.github.io/mes-applis/tennis/

- `src/` : code source. `geste.js` (analyse du mouvement), `partie.js` (règles et adversaire), `scene.js` (3D), `camera.js`, `main.js` (écrans).
- Fabriquer : `npm install && npm run build`, puis copier `dist/en-ligne/` dans `tennis/`. `dist/Tennis-TV.html` est la version en un seul fichier pour ordinateur.
- `enreg.js` : séance guidée et réglage automatique. `raquette.js` et `raquette-worker.js` : détection de la raquette (EfficientDet-Lite0).
- `film.js` : vidéo de la séance, gardée sur l’appareil.
- Vérifier : `npm test`, puis `node test/robot.cjs <dossier>` et `node test/gestes.cjs <dossier>` (Playwright).

## Montre Amazfit (facultative)
La mini-appli « Journal » de la montre (page « Jeu TV ») envoie chaque coup à l'appli Journal ESSAI, que le jeu lit sur `http://127.0.0.1:47130/jeu` : même téléphone obligatoire. La caméra renvoie la balle ; la montre confirme dans le bilan et peut lancer le départ. Test : `node test/deplacement.cjs <dossier>`.
