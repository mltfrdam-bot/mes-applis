// ⌚ Mini-appli « Journal » : tourne dans l'appli Zepp du téléphone. Passe les demandes de la montre au Journal ESSAI,
// à l'intérieur du téléphone (127.0.0.1:47130). Rien ne part sur Internet.
import { BaseSideService } from '@zeppos/zml/base-side'

const ADRESSES = ['http://127.0.0.1:47130', 'http://localhost:47130']

function corps(r) {
  let b = r && r.body
  if (typeof b === 'string') { try { b = JSON.parse(b) } catch (e) { b = {} } }
  return b || {}
}

AppSideService(
  BaseSideService({
    onInit() {},
    onRun() {},
    onDestroy() {},
    onRequest(req, res) {
      if (req.method === 'notes') this.appel('post', '/montre', { notes: req.params.notes }, 0, [], res)
      else if (req.method === 'jeu') this.appel('post', '/jeu', req.params, 0, [], res)   // 🎮 1.8.0 : jeu Tennis TV
      else if (req.method === 'favoris') this.appel('get', '/favoris', null, 0, [], res)
      else if (req.method === 'reps') this.appel('post', '/reps', req.params, 0, [], res)   // 🏋️ 2.3.0 : comptage au poignet
      else if (req.method === 'coups') this.appel('get', '/coups', null, 0, [], res)   // 🎾 2.2.0 : modele des gestes
      else if (req.method === 'etat') this.appel('get', '/etat?j=1', null, 0, [], res)
      else if (req.method === 'action') this.appel('get', '/action?a=' + encodeURIComponent((req.params && req.params.a) || '') + '&t=' + encodeURIComponent((req.params && req.params.t) || ''), null, 0, [], res)   // 2.0.0 : annonce / dictee
      else if (req.method === 'musique') this.appel('get', '/musique?c=' + encodeURIComponent((req.params && req.params.c) || 'etat'), null, 0, [], res)   // 🎵 1.4.0
      else if (req.method === 'fantome') this.appel('get', '/fantome', null, 0, [], res)   // 👻 1.2.0 : fantôme à garder dans la montre
    },
    appel(methode, chemin, donnees, i, erreurs, res) {
      if (i >= ADRESSES.length) { res(null, { ok: false, err: erreurs.join(' | '), recus: [], favs: [] }); return }
      const o = { method: methode, url: ADRESSES[i] + chemin, headers: { 'Content-Type': 'application/json' } }
      if (donnees) o.body = JSON.stringify(donnees)
      this.fetch(o)
        .then((r) => {
          if (r && r.status >= 200 && r.status < 300) res(null, corps(r))
          else { erreurs.push('HTTP ' + (r && r.status)); this.appel(methode, chemin, donnees, i + 1, erreurs, res) }
        })
        .catch((e) => { erreurs.push(String((e && e.message) || e)); this.appel(methode, chemin, donnees, i + 1, erreurs, res) })
    },
  }),
)
