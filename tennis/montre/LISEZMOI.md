# Tennis TV, appli de montre (Amazfit Active Max, Zepp OS 5)
Portée au poignet de la raquette, elle envoie deux messages :
- `{type:"pret", age}` : avant-bras à l'horizontale et immobile 0,8 s, pour démarrer le jeu ;
- `{type:"frappe", age, rot, acc}` : rotation maximale (degrés/s) et accélération maximale (g). `age` = retard en ms.

Chemin : montre -> appli Zepp du téléphone -> `POST http://<adresse>:8765/evt` -> relais -> `http://127.0.0.1:8765/flux` (EventSource) -> jeu ouvert avec `?montre=1`.

État : analyse testée (`npm test`), configuration conforme au schéma officiel. Pas encore construite avec `zeus build`, ni essayée sur une vraie montre. Le relais reste à faire. `appId` est provisoire.
