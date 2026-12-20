// ⌚ Noter (essais 98-99) : eau 10/15/20 cl et favoris du carnet, envoyés au Journal ESSAI par l'appli Zepp du téléphone.
// Écran sport : si une séance tourne dans le Journal, il s'ouvre tout seul (2 gros boutons : eau, gourde) ; les gorgées vont dans la séance.
// Sans téléphone à portée, les notes restent sur la montre (file d'attente) et partent au prochain contact.
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, deleteWidget, widget, prop, align, text_style } from '@zos/ui'
import { px } from '@zos/utils'
import { LocalStorage } from '@zos/storage'

// Mémoire de la montre (droit device:os.local_storage) avec un miroir en mémoire vive : rien ne plante si elle manque
let ls = null
try { ls = new LocalStorage() } catch (e) { ls = null }
const vive = {}
function lire(k, d) { if (k in vive) return vive[k]; try { const v = ls ? ls.getItem(k) : undefined; const r = v === undefined || v === null || v === '' ? d : JSON.parse(v); vive[k] = r; return r } catch (e) { return d } }
function ecrire(k, v) { vive[k] = v; try { if (ls) ls.setItem(k, JSON.stringify(v)) } catch (e) {} }
function jourDe(ms) { const d = new Date(ms); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() }
function deux(n) { return (n < 10 ? '0' : '') + n }
function chrono(ms) { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? h + ':' + deux(m) : m + ' min' }
const NOMS = { tennis: 'Tennis', footing: 'Footing', marche: 'Marche', velo: 'Velo', ht: 'Home-trainer', vtt: 'VTT', muscu: 'Muscu', pompes: 'Pompes', vrd: 'Chantier' }
function nomAct(a) { a = String(a || ''); return NOMS[a] || (a && a.length < 14 && a.indexOf('-') < 0 ? a.charAt(0).toUpperCase() + a.slice(1) : 'Seance') }
const NOM_GOURDE = { erable: 'Erable', sucre: 'Sucre-sel', eau: 'Gourde' }

let vue = [], statut = null, eauTxt = null, titreSport = null, totalSport = null
let page = 0, envoiEnCours = false, minuteur = null, horloge = null, mode = 'normal', seance = null
const favBtn = []
const GORGEE = 50   // 5 cl par appui pendant le sport

Page(
  BasePage({
    build() {
      try {
        envoiEnCours = false
        seance = lire('seance', null)
        if (seance && Date.now() - (seance.vu || 0) > 4 * 3600e3) seance = null   // séance trop ancienne : oubliée
        this.dessiner(seance ? 'sport' : 'normal')
        this.envoyer()
        this.chargerEtat()
        this.chargerFavoris()
      } catch (e) {
        createWidget(widget.TEXT, { x: px(40), y: px(120), w: px(400), h: px(240), text: 'Erreur : ' + ((e && e.message) || e), text_size: px(26), color: 0xff8080, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP })
      }
    },
    onDestroy() { if (horloge) { clearInterval(horloge); horloge = null } if (minuteur) { clearTimeout(minuteur); minuteur = null } },
    w(type, o) { const x = createWidget(type, o); vue.push(x); return x },
    vider() { vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; favBtn.length = 0; if (horloge) { clearInterval(horloge); horloge = null } },
    dessiner(m) {
      this.vider(); mode = m
      if (m === 'sport') this.dessinerSport(); else this.dessinerNormal()
    },

    /* ---------- écran normal : eau + favoris ---------- */
    dessinerNormal() {
      eauTxt = this.w(widget.TEXT, { x: px(80), y: px(28), w: px(320), h: px(44), text: '', text_size: px(28), color: 0x7ec8ff, align_h: align.CENTER_H, align_v: align.CENTER_V })
      ;[100, 150, 200].forEach((ml, i) => {
        this.w(widget.BUTTON, { x: px(48 + i * 132), y: px(80), w: px(120), h: px(100), radius: px(26), normal_color: 0x1565c0, press_color: 0x0d47a1, text: ml / 10 + ' cl', text_size: px(36), click_func: () => this.noter({ type: 'eau', ml }, 'Eau ' + ml / 10 + ' cl') })
      })
      this.w(widget.BUTTON, { x: px(96), y: px(380), w: px(80), h: px(56), radius: px(28), normal_color: 0x424242, press_color: 0x616161, text: '<', text_size: px(34), click_func: () => this.tourner(-1) })
      this.w(widget.BUTTON, { x: px(304), y: px(380), w: px(80), h: px(56), radius: px(28), normal_color: 0x424242, press_color: 0x616161, text: '>', text_size: px(34), click_func: () => this.tourner(1) })
      statut = this.w(widget.TEXT, { x: px(176), y: px(376), w: px(128), h: px(64), text: '', text_size: px(22), color: 0xcccccc, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP })
      this.afficherFavs()
      this.majEau()
      if (seance) this.w(widget.BUTTON, { x: px(150), y: px(442), w: px(180), h: px(34), radius: px(17), normal_color: 0xb45f00, press_color: 0x8a4800, text: 'Sport', text_size: px(24), click_func: () => this.dessiner('sport') })
    },
    favs() { return lire('favs', []) },
    afficherFavs() {
      const F = this.favs(), nbPages = Math.max(1, Math.ceil(F.length / 4))
      if (page >= nbPages) page = 0
      favBtn.forEach((b) => { try { deleteWidget(b) } catch (e) {} vue = vue.filter((x) => x !== b) })
      favBtn.length = 0
      for (let i = 0; i < 4; i++) {
        const f = F[page * 4 + i]
        const b = this.w(widget.BUTTON, {
          x: px(i % 2 === 0 ? 48 : 246), y: px(194 + Math.floor(i / 2) * 92), w: px(186), h: px(82), radius: px(20),
          normal_color: f ? 0x2e7d32 : 0x333333, press_color: 0x1b5e20, text: f ? String(f.lib || f.nom).slice(0, 14) : '-', text_size: px(26),
          click_func: () => this.favori(i),
        })
        favBtn.push(b)
      }
      this.afficherAttente()
    },
    tourner(sens) { const n = Math.max(1, Math.ceil(this.favs().length / 4)); page = (page + sens + n) % n; this.afficherFavs() },
    favori(i) { const f = this.favs()[page * 4 + i]; if (!f) { this.chargerFavoris(); return } this.noter({ type: 'fav', fid: f.id, nom: f.nom, q: f.q, lib: f.lib }, f.lib || f.nom) },
    majEau() { if (mode !== 'normal' || !eauTxt) return; const j = lire('eauJour', {}); const ml = j.jour === jourDe(Date.now()) ? j.ml : 0; eauTxt.setProperty(prop.TEXT, 'Eau notee ici : ' + ml / 10 + ' cl') },

    /* ---------- écran sport : 2 gros boutons, temps de séance, total bu ---------- */
    dessinerSport() {
      const g = NOM_GOURDE[(seance && seance.gourde) || 'eau'] || 'Gourde'
      titreSport = this.w(widget.TEXT, { x: px(70), y: px(30), w: px(340), h: px(50), text: '', text_size: px(32), color: 0xffb74d, align_h: align.CENTER_H, align_v: align.CENTER_V })
      this.w(widget.BUTTON, { x: px(40), y: px(95), w: px(196), h: px(200), radius: px(30), normal_color: 0x1565c0, press_color: 0x0d47a1, text: 'Eau\n+5 cl', text_size: px(44), click_func: () => this.boire('eau') })
      this.w(widget.BUTTON, { x: px(244), y: px(95), w: px(196), h: px(200), radius: px(30), normal_color: 0xb45f00, press_color: 0x8a4800, text: g + '\n+5 cl', text_size: px(40), click_func: () => this.boire('gourde') })
      totalSport = this.w(widget.TEXT, { x: px(60), y: px(305), w: px(360), h: px(50), text: '', text_size: px(32), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V })
      statut = this.w(widget.TEXT, { x: px(80), y: px(355), w: px(320), h: px(40), text: '', text_size: px(24), color: 0xcccccc, align_h: align.CENTER_H, align_v: align.CENTER_V })
      this.w(widget.BUTTON, { x: px(140), y: px(400), w: px(200), h: px(52), radius: px(26), normal_color: 0x424242, press_color: 0x616161, text: 'Repas / eau', text_size: px(26), click_func: () => this.dessiner('normal') })
      this.majSport()
      horloge = setInterval(() => this.majSport(), 15000)
      this.afficherAttente()
    },
    majSport() {
      if (mode !== 'sport' || !seance) return
      titreSport.setProperty(prop.TEXT, nomAct(seance.act) + ' - ' + chrono(Date.now() - seance.debut))
      const bu = lire('sportBu', {}), ml = bu.debut === seance.debut ? bu.ml : 0
      totalSport.setProperty(prop.TEXT, 'Bu : ' + ml / 10 + ' cl')
    },
    boire(k) {
      const bu = lire('sportBu', {}), d = seance ? seance.debut : 0
      ecrire('sportBu', { debut: d, ml: (bu.debut === d ? bu.ml : 0) + GORGEE })
      this.noter({ type: 'boisson', k, ml: GORGEE }, (k === 'eau' ? 'Eau' : 'Gourde') + ' +5 cl')
      this.majSport()
    },

    /* ---------- commun : file d'attente, envoi, état, favoris ---------- */
    dire(t, ms) {
      if (minuteur) { clearTimeout(minuteur); minuteur = null }
      if (statut) statut.setProperty(prop.TEXT, t)
      if (ms) minuteur = setTimeout(() => { minuteur = null; this.afficherAttente() }, ms)
    },
    afficherAttente() {
      if (!statut) return
      const n = lire('file', []).length, F = this.favs()
      statut.setProperty(prop.TEXT, n ? n + ' en attente' : mode === 'normal' ? (F.length ? (page + 1) + '/' + Math.max(1, Math.ceil(F.length / 4)) : 'Favoris : ouvre le Journal') : '')
    },
    noter(n, lib) {
      const t = Date.now(), note = Object.assign({ id: 'm' + t + '-' + Math.floor(Math.random() * 1000), t }, n)
      const file = lire('file', []).slice(); file.push(note); ecrire('file', file.slice(-300))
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
          if (reste.length) this.envoyer(); else this.afficherAttente()
        })
        .catch(() => { envoiEnCours = false; this.dire('Pas de telephone : ' + lire('file', []).length + ' gardee(s)', 3000) })
    },
    chargerEtat() {
      this.request({ method: 'etat' })
        .then((r) => {
          if (r && r.seance) {
            const nouveau = !seance || seance.debut !== r.debut
            seance = { act: r.act, debut: r.debut, gourde: r.gourde, vu: Date.now() }
            ecrire('seance', seance)
            if (nouveau || mode === 'sport') this.dessiner('sport')
          } else if (r && r.seance === false) {
            const avait = !!seance
            seance = null; ecrire('seance', null)
            if (avait) this.dessiner('normal')
          }
        })
        .catch(() => {})
    },
    chargerFavoris() {
      this.request({ method: 'favoris' })
        .then((r) => { if (r && r.favs && r.favs.length) { ecrire('favs', r.favs); if (mode === 'normal') this.afficherFavs() } })
        .catch(() => {})
    },
  }),
)
