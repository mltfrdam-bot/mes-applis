# 🎮 Essai Guidon

Le téléphone accroché au guidon sert de manette, la tablette (ou le PC, la télé) d'écran.
Circuit : un anneau de 150 m de rayon, 4 routes vers un rond-point central, 4 intersections. Une bille avance seule ; le guidon la dirige.

## Lancer (sur la tablette, dans Termux → Debian)

```
mkdir -p ~/guidon && cd ~/guidon
curl -LO https://raw.githubusercontent.com/mltfrdam-bot/mes-applis/apk-activite-test/guidon-essai/relais.js
curl -LO https://raw.githubusercontent.com/mltfrdam-bot/mes-applis/apk-activite-test/guidon-essai/guidon.html
node relais.js
```

Sur le téléphone (Manette) : « 🚲 Connecter le KICKR » (Bluetooth de Chrome) ; la bille roule alors à la vitesse du KICKR.

Le relais affiche les deux adresses à ouvrir dans Chrome (tablette : https://localhost:8443 ; téléphone : https://<adresse Wi-Fi de la tablette>:8443).
Chrome dit « Connexion non privée » : « Paramètres avancés » → « Continuer » (certificat d'essai : le https est obligatoire pour que Chrome donne le capteur de mouvement).

Aucun module à installer, rien ne sort sur Internet : tout passe par le Wi-Fi de la maison.
