// ⌚ Lien essai (essai 95) : tourne dans l'appli Zepp du téléphone. Poste la note au Journal ESSAI,
// qui écoute à l'intérieur du téléphone (127.0.0.1:47130). Rien ne part sur Internet.
import { BaseSideService } from '@zeppos/zml/base-side'

const ADRESSES = ['http://127.0.0.1:47130/montre', 'http://localhost:47130/montre']

AppSideService(
  BaseSideService({
    onInit() {},
    onRun() {},
    onDestroy() {},
    onRequest(req, res) {
      if (req.method !== 'envoyer') return
      this.essayer(req.params, 0, [], res)
    },
    essayer(note, i, erreurs, res) {
      if (i >= ADRESSES.length) {
        res(null, { ok: false, err: erreurs.join(' | ') })
        return
      }
      this.fetch({
        method: 'post',
        url: ADRESSES[i],
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
      })
        .then((r) => {
          if (r && r.status >= 200 && r.status < 300) res(null, { ok: true, via: ADRESSES[i] })
          else {
            erreurs.push('HTTP ' + (r && r.status))
            this.essayer(note, i + 1, erreurs, res)
          }
        })
        .catch((e) => {
          erreurs.push(String((e && e.message) || e))
          this.essayer(note, i + 1, erreurs, res)
        })
    },
  }),
)
