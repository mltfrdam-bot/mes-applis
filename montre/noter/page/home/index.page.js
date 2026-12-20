// ⌚ Noter (essai 97) : eau 10/15/20 cl et favoris du carnet, envoyés au Journal ESSAI par l'appli Zepp du téléphone.
// Sans téléphone à portée, les notes restent sur la montre (file d'attente) et partent au prochain contact.
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, deleteWidget, widget, prop, align, text_style } from '@zos/ui'
import { px } from '@zos/utils'
import { LocalStorage } from '@zos/storage'

// Mémoire de la montre ; si elle n'est pas disponible, on garde en mémoire vive (rien ne plante)
let ls = null
try { ls = new LocalStorage() } catch (e) { ls = null }
const vive = {}
function lire(k, d) { if (k in vive) return vive[k]; try { const v = ls ? ls.getItem(k) : undefined; const r = v === undefined || v === null || v === '' ? d : JSON.parse(v); vive[k] = r; return r } catch (e) { return d } }
function ecrire(k, v) { vive[k] = v; try { if (ls) ls.setItem(k, JSON.stringify(v)) } catch (e) {} }
function texteBouton(b, t) { try { b.setProperty(prop.MORE, { text: t }) } catch (e) { try { b.setProperty(prop.TEXT, t) } catch (e2) {} } }
function jourDe(ms) { const d = new Date(ms); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() }

let statut = null, eauTxt = null, page = 0, envoiEnCours = false, minuteur = null
const favBtn = []
let flecheG = null, flecheD = null

Page(
  BasePage({
    build() {
      try { this.construire() } catch (e) {
        createWidget(widget.TEXT, { x: px(40), y: px(120), w: px(400), h: px(240), text: 'Erreur : ' + ((e && e.message) || e), text_size: px(26), color: 0xff8080, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP })
      }
    },
    construire() {
      favBtn.length = 0; page = 0; envoiEnCours = false
      eauTxt = createWidget(widget.TEXT, { x: px(80), y: px(28), w: px(320), h: px(44), text: '', text_size: px(28), color: 0x7ec8ff, align_h: align.CENTER_H, align_v: align.CENTER_V })
      const eaux = [100, 150, 200]
      eaux.forEach((ml, i) => {
        createWidget(widget.BUTTON, {
          x: px(48 + i * 132), y: px(80), w: px(120), h: px(100), radius: px(26),
          normal_color: 0x1565c0, press_color: 0x0d47a1, text: ml / 10 + ' cl', text_size: px(36),
          click_func: () => this.noter({ type: 'eau', ml }, 'Eau ' + ml / 10 + ' cl'),
        })
      })
      flecheG = createWidget(widget.BUTTON, { x: px(96), y: px(380), w: px(80), h: px(56), radius: px(28), normal_color: 0x424242, press_color: 0x616161, text: '<', text_size: px(34), click_func: () => this.tourner(-1) })
      flecheD = createWidget(widget.BUTTON, { x: px(304), y: px(380), w: px(80), h: px(56), radius: px(28), normal_color: 0x424242, press_color: 0x616161, text: '>', text_size: px(34), click_func: () => this.tourner(1) })
      statut = createWidget(widget.TEXT, { x: px(176), y: px(376), w: px(128), h: px(64), text: '', text_size: px(22), color: 0xcccccc, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP })
      this.afficher()
      this.majEau()
      this.envoyer()
      this.chargerFavoris()
    },
    favs() { return lire('favs', []) },
    afficher() {
      const F = this.favs(), nbPages = Math.max(1, Math.ceil(F.length / 4))
      if (page >= nbPages) page = 0
      // les boutons sont refaits à chaque page : leur texte est donné à la création (plus sûr que de le changer après)
      favBtn.forEach((b) => { try { deleteWidget(b) } catch (e) {} })
      favBtn.length = 0
      for (let i = 0; i < 4; i++) {
        const f = F[page * 4 + i]
        favBtn.push(createWidget(widget.BUTTON, {
          x: px(i % 2 === 0 ? 48 : 246), y: px(194 + Math.floor(i / 2) * 92), w: px(186), h: px(82), radius: px(20),
          normal_color: f ? 0x2e7d32 : 0x333333, press_color: 0x1b5e20, text: f ? String(f.lib || f.nom).slice(0, 14) : '-', text_size: px(26),
          click_func: () => this.favori(i),
        }))
      }
      this.dire(F.length ? (page + 1) + '/' + nbPages : 'Favoris : ouvre le Journal')
    },
    tourner(sens) { const n = Math.max(1, Math.ceil(this.favs().length / 4)); page = (page + sens + n) % n; this.afficher() },
    favori(i) { const f = this.favs()[page * 4 + i]; if (!f) { this.chargerFavoris(); return } this.noter({ type: 'fav', fid: f.id, nom: f.nom, q: f.q, lib: f.lib }, f.lib || f.nom) },
    dire(t, ms) {
      if (minuteur) { clearTimeout(minuteur); minuteur = null }
      statut.setProperty(prop.TEXT, t)
      if (ms) minuteur = setTimeout(() => { minuteur = null; this.afficherAttente() }, ms)
    },
    afficherAttente() { const n = lire('file', []).length; const F = this.favs(); statut.setProperty(prop.TEXT, n ? n + ' en attente' : F.length ? (page + 1) + '/' + Math.max(1, Math.ceil(F.length / 4)) : '') },
    majEau() { const j = lire('eauJour', {}); const ml = j.jour === jourDe(Date.now()) ? j.ml : 0; eauTxt.setProperty(prop.TEXT, 'Eau notee ici : ' + ml / 10 + ' cl') },
    noter(n, lib) {
      const t = Date.now(), note = Object.assign({ id: 'm' + t + '-' + Math.floor(Math.random() * 1000), t }, n)
      const file = lire('file', []); file.push(note); ecrire('file', file.slice(-200))
      if (n.type === 'eau') { const j = lire('eauJour', {}), auj = jourDe(t); ecrire('eauJour', { jour: auj, ml: (j.jour === auj ? j.ml : 0) + n.ml }); this.majEau() }
      this.dire('OK ' + lib, 2500)
      this.envoyer()
    },
    envoyer() {
      if (envoiEnCours) return
      const file = lire('file', [])
      if (!file.length) return
      envoiEnCours = true
      this.request({ method: 'notes', params: { notes: file.slice(0, 20) } })
        .then((r) => {
          envoiEnCours = false
          const recus = (r && r.recus) || []
          const reste = lire('file', []).filter((x) => recus.indexOf(x.id) < 0)
          ecrire('file', reste)
          if (!recus.length) { this.dire('Journal ferme ? ' + reste.length + ' gardee(s)', 3000); return }
          if (reste.length && recus.length) this.envoyer(); else this.afficherAttente()
        })
        .catch(() => { envoiEnCours = false; this.dire('Pas de telephone : ' + lire('file', []).length + ' gardee(s)', 3000) })
    },
    chargerFavoris() {
      this.request({ method: 'favoris' })
        .then((r) => { if (r && r.favs && r.favs.length) { ecrire('favs', r.favs); this.afficher() } })
        .catch(() => {})
    },
  }),
)
