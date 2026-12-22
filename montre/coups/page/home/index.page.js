// 🎾 Coups 1.0.0 (22/12/2026) : enregistre le mouvement brut du poignet pendant des gestes guidés par vibration, puis l'envoie au Journal ESSAI.
// Une série à la fois : enregistrée en mémoire, envoyée par petits paquets, effacée seulement quand le téléphone a tout confirmé.
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, deleteWidget, widget, prop, align, text_style } from '@zos/ui'
import { px } from '@zos/utils'
import * as affichage from '@zos/display'
import * as capteurs from '@zos/sensor'
import * as SE from '../../utils/series'

let vue = [], serie = 0, etat = 'pret', debut = 0, liste = [], rang = 0, minuteur = null
let mem = null, n = 0, nG = 0, nA = 0, dernier = -1, trou = 0, gyro = null, acc = null, gros = null, petit = null, envoye = 0, essais = 0, lienTxt = ''
const faits = {}

function vibrer(ms) { try { const V = capteurs.Vibrator; if (!V) return; const v = new V(); v.start(); setTimeout(() => { try { v.stop() } catch (e) {} }, ms || 200) } catch (e) {} }
function vibrerN(k) { for (let i = 0; i < k; i++) setTimeout(() => vibrer(k === 1 ? 250 : 130), i * 260) }
function rester(oui) {
  try { if (affichage.setPageBrightTime) affichage.setPageBrightTime({ brightTime: oui ? 600000 : 20000 }) } catch (e) {}
  try { if (oui && affichage.pauseDropWristScreenOff) affichage.pauseDropWristScreenOff({ duration: 0 }); if (!oui && affichage.resetDropWristScreenOff) affichage.resetDropWristScreenOff() } catch (e) {}
  try { if (oui && affichage.pausePalmScreenOff) affichage.pausePalmScreenOff({ duration: 0 }); if (!oui && affichage.resetPalmScreenOff) affichage.resetPalmScreenOff() } catch (e) {}
}

function surMesure() {
  const t = Date.now() - debut
  nG++
  if (dernier >= 0 && t - dernier < SE.PAS_MIN) return
  if (dernier >= 0 && t - dernier > trou) trou = t - dernier
  let a = null, g = null
  try { a = acc ? acc.getCurrent() : null } catch (e) {}
  try { g = gyro ? gyro.getCurrent() : null } catch (e) {}
  dernier = t
  n = SE.ajouter(mem, n, t, a, g)
}
function surAcc() { nA++; if (!gyro) { nG--; surMesure() } }
function demarrerCapteurs() {
  const haut = capteurs.FREQ_MODE_HIGH
  try { acc = new capteurs.Accelerometer(); acc.onChange(surAcc); if (haut !== undefined) acc.setFreqMode(haut); acc.start() } catch (e) { acc = null }
  try { gyro = new capteurs.Gyroscope(); gyro.onChange(surMesure); if (haut !== undefined) gyro.setFreqMode(haut); gyro.start() } catch (e) { gyro = null }
}
function arreterCapteurs() {
  try { if (gyro) { gyro.offChange(surMesure); gyro.stop() } } catch (e) {}
  try { if (acc) { acc.offChange(surAcc); acc.stop() } } catch (e) {}
}

Page(
  BasePage({
    build() {
      try { etat = 'pret'; rester(true); this.dessiner(); this.lien() } catch (e) { this.w(widget.TEXT, { x: px(40), y: px(120), w: px(400), h: px(240), text: 'Erreur : ' + ((e && e.message) || e), text_size: px(26), color: 0xff8080, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP }) }
    },
    onDestroy() { if (minuteur) { clearInterval(minuteur); minuteur = null } if (etat === 'course') arreterCapteurs(); rester(false) },
    w(type, o) { const x = createWidget(type, o); vue.push(x); return x },
    t(y, h, taille, coul, text) { return this.w(widget.TEXT, { x: px(40), y: px(y), w: px(400), h: px(h), text, text_size: px(taille), color: coul, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP }) },
    b(x, y, l, h, taille, coul, text, f) { return this.w(widget.BUTTON, { x: px(x), y: px(y), w: px(l), h: px(h), radius: px(h / 2), normal_color: coul, press_color: 0x616161, text, text_size: px(taille), click_func: f }) },
    vider() { vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; gros = petit = null },

    dessiner() {
      this.vider()
      const s = SE.SERIES[serie]
      if (etat === 'fini') {
        this.t(70, 60, 40, 0x81c784, 'C\'est fini !'); this.t(140, 110, 28, 0xffffff, 'Sur le telephone : Copier le rapport')
        this.b(110, 280, 260, 70, 30, 0x37474f, 'Recommencer', () => { serie = 0; etat = 'pret'; this.dessiner() }); return
      }
      if (etat === 'course') { this.t(44, 44, 28, 0x9e9e9e, s.nom); gros = this.t(110, 190, 54, 0xffffff, 'Place-toi'); petit = this.t(310, 50, 34, 0xffd54f, ''); this.b(160, 384, 160, 60, 28, 0x8e2424, 'Stop', () => this.stop(true)); return }
      if (etat === 'envoi') { this.t(80, 60, 34, 0xffffff, s.nom); gros = this.t(160, 90, 34, 0xffd54f, 'Envoi...'); petit = this.t(260, 60, 24, 0x9e9e9e, 'Garde le telephone pres de toi'); return }
      if (etat === 'rate') {
        this.t(70, 50, 32, 0xff8a80, 'Pas envoye'); this.t(124, 110, 24, 0xffffff, lienTxt || 'Ouvre le Journal sur le telephone')
        this.b(90, 250, 300, 76, 32, 0x2e7d32, 'Renvoyer', () => this.envoyer()); this.b(120, 344, 240, 60, 26, 0x37474f, 'Refaire la serie', () => { etat = 'pret'; this.dessiner() }); return
      }
      this.t(40, 36, 24, 0x9e9e9e, (serie + 1) + '/' + SE.SERIES.length + (faits[s.id] ? '  deja fait' : ''))
      this.t(80, 60, 42, 0xffffff, s.nom); this.t(142, 74, 24, 0xcfd8dc, s.aide)
      this.b(90, 226, 300, 96, 42, 0x2e7d32, 'Partir', () => this.partir())
      petit = this.t(326, 40, 22, 0x9e9e9e, lienTxt)
      this.b(110, 374, 110, 62, 32, 0x37474f, '<', () => { serie = (serie + SE.SERIES.length - 1) % SE.SERIES.length; this.dessiner() })
      this.b(260, 374, 110, 62, 32, 0x37474f, '>', () => { serie = (serie + 1) % SE.SERIES.length; this.dessiner() })
    },
    lien() {
      this.request({ method: 'coups' }).then((r) => { lienTxt = r && r.ok ? (r.ouvert ? 'Telephone pret' + (r.pod ? ', Pod relie' : '') : 'Ouvre l\'enregistreur du Journal') : 'Journal pas trouve'; if (etat === 'pret' && petit) petit.setProperty(prop.TEXT, lienTxt) })
        .catch(() => { lienTxt = 'Telephone pas trouve'; if (etat === 'pret' && petit) petit.setProperty(prop.TEXT, lienTxt) })
    },

    partir() {
      if (etat !== 'pret') return
      if (!mem) mem = SE.memoire()
      n = nG = nA = trou = rang = 0; dernier = -1; liste = SE.tops(SE.SERIES[serie]); debut = Date.now(); etat = 'course'
      this.dessiner(); demarrerCapteurs()
      minuteur = setInterval(() => this.tic(), 50)
    },
    tic() {
      if (etat !== 'course') return
      const s = SE.SERIES[serie], t = Date.now() - debut
      if (t > 3000 && n === 0) { this.stop(true); lienTxt = 'Capteurs muets (' + (gyro ? 'g' : '-') + (acc ? 'a' : '-') + ')'; etat = 'rate'; this.dessiner(); return }
      if (rang < liste.length && t >= liste[rang].t) {
        const x = liste[rang]; x.reel = t; rang++
        vibrerN(x.coups); gros.setProperty(prop.TEXT, x.texte); petit.setProperty(prop.TEXT, rang + ' / ' + liste.length)
      } else if (rang === 0) petit.setProperty(prop.TEXT, String(Math.ceil((liste[0].t - t) / 1000)))
      if (t >= SE.duree(s)) this.stop(false)
    },
    stop(annule) {
      if (minuteur) { clearInterval(minuteur); minuteur = null }
      arreterCapteurs()
      if (annule) { etat = 'pret'; this.dessiner(); return }
      vibrer(700); this.envoyer()
    },

    envoyer() { etat = 'envoi'; envoye = 0; essais = 0; this.dessiner(); this.suivant() },
    suivant() {
      if (etat !== 'envoi') return
      const s = SE.SERIES[serie], nk = SE.paquets(n)
      if (envoye >= nk) { faits[s.id] = true; vibrer(150); if (serie === SE.SERIES.length - 1) etat = 'fini'; else { serie++; etat = 'pret' } this.dessiner(); this.lien(); return }
      const k = envoye, id = 'coup-' + debut + '-' + k
      const note = { id, t: debut, type: 'coup', serie: s.id, k, nk, d: SE.paquet(mem, n, k) }
      if (k === 0) { note.ms = s.ms; note.duree = SE.duree(s); note.n = n; note.nG = nG; note.nA = nA; note.trou = trou; note.tops = liste.map((x) => x.reel || x.t); note.codes = liste.map((x) => x.code).join(''); note.etapes = s.etapes || [] }
      const rate = (m) => { if (etat !== 'envoi' || envoye !== k) return; if (++essais < 4) { setTimeout(() => this.suivant(), 1200); return } lienTxt = m; etat = 'rate'; vibrer(500); this.dessiner() }
      this.request({ method: 'notes', params: { notes: [note] } }).then((r) => {
        if (etat !== 'envoi' || envoye !== k) return
        if (r && r.recus && r.recus.indexOf(id) >= 0) { envoye++; essais = 0; gros.setProperty(prop.TEXT, 'Envoi ' + Math.round((envoye / nk) * 100) + ' %'); this.suivant() } else rate((r && r.err) || 'Journal pas trouve : ouvre-le')
      }).catch(() => rate('Telephone pas trouve'))
    },
  }),
)
