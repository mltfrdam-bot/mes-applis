// 🎾 Coups 1.0.0 (22/12/2026) : enregistre le mouvement brut du poignet pendant des gestes guidés par vibration, puis l'envoie au Journal ESSAI.
// 1.1.0 « Jouer » : pas de vibration, la montre reconnaît et compte les coups en direct ; elle envoie un paquet tous les 10 coups ou toutes les minutes.
// Une série à la fois : enregistrée en mémoire, envoyée par petits paquets, effacée seulement quand le téléphone a tout confirmé.
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, deleteWidget, widget, prop, align, text_style } from '@zos/ui'
import { px } from '@zos/utils'
import * as affichage from '@zos/display'
import * as capteurs from '@zos/sensor'
import { LocalStorage } from '@zos/storage'
import * as SE from '../../utils/series'
import * as RE from '../../utils/reconnaitre'

let vue = [], serie = 0, etat = 'pret', debut = 0, liste = [], rang = 0, minuteur = null
let mem = null, n = 0, nG = 0, nA = 0, dernier = -1, trou = 0, gyro = null, acc = null, gros = null, petit = null, envoye = 0, essais = 0, lienTxt = ''
const faits = {}

/* ---------- 1.1.0 : mode Jouer ---------- */
let ls = null
try { ls = new LocalStorage() } catch (e) { ls = null }
function lire(k, d) { try { const v = ls ? ls.getItem(k) : undefined; return v === undefined || v === null || v === '' ? d : JSON.parse(v) } catch (e) { return d } }
function ecrire(k, v) { try { if (ls) ls.setItem(k, JSON.stringify(v)) } catch (e) {} }
let J = null, modele = lire('modele', null), veille = lire('veille', false), enVol = false, volNo = 0, finDemandee = 0, zones = {}
function batterie() { try { const v = new capteurs.Battery().getCurrent(); return v >= 0 && v <= 100 ? v : null } catch (e) { return null } }
/* ce qui doit survivre si la montre ferme l'appli : les totaux et les paquets pas encore confirmés (sans la forme des gestes, trop lourde) */
function garderJ() { if (J) ecrire('jouer', { debut: J.debut, tot: J.tot, k: J.k, bat0: J.bat0, noir: J.noir, trou: J.trou, reprises: J.reprises, vu: Date.now(), fin: J.fin, file: J.file.map((p) => Object.assign({}, p, { l: p.l.map((x) => x.slice(0, 5)) })), cours: J.cours.map((x) => x.slice(0, 5)) }) }
function mesureJ() {
  if (!J || J.fin) return
  const t = Date.now() - J.debut
  if (J.der >= 0) { const d = t - J.der; if (d < SE.PAS_MIN) return; if (d > J.trou) J.trou = d; if (d > 1000) J.noir += d }
  J.der = t; J.n++
  let a = null, g = null
  try { a = acc ? acc.getCurrent() : null; g = gyro ? gyro.getCurrent() : null } catch (e) {}
  const c = RE.mesure(J.re, t, a, g)
  if (!c) return
  J.tot[c.code]++; J.dernier = c.code
  J.cours.push([c.t, c.code, c.pic, c.sur, c.dist].concat(c.v))
  if (J.cours.length >= 10) paquetJ()
}
function paquetJ(fin) {
  if (!J.cours.length && !fin && J.k > 0) return
  J.file.push({ k: J.k++, l: J.cours, fin: !!fin }); J.cours = []; J.dPaquet = Date.now(); garderJ()
}

function vibrer(ms) { try { const V = capteurs.Vibrator; if (!V) return; const v = new V(); v.start(); setTimeout(() => { try { v.stop() } catch (e) {} }, ms || 200) } catch (e) {} }
function vibrerN(k) { for (let i = 0; i < k; i++) setTimeout(() => vibrer(k === 1 ? 250 : 130), i * 260) }
function rester(oui) {
  if (oui === 'veille') {   // écran libre de s'éteindre ; l'appli revient au lever du poignet
    try { if (affichage.setPageBrightTime) affichage.setPageBrightTime({ brightTime: 10000 }); if (affichage.resetDropWristScreenOff) affichage.resetDropWristScreenOff(); if (affichage.resetPalmScreenOff) affichage.resetPalmScreenOff(); if (affichage.setWakeUpRelaunch) affichage.setWakeUpRelaunch({ relaunch: true }) } catch (e) {}
    return
  }
  try { if (!oui && affichage.setWakeUpRelaunch) affichage.setWakeUpRelaunch({ relaunch: false }) } catch (e) {}
  try { if (affichage.setPageBrightTime) affichage.setPageBrightTime({ brightTime: oui ? 600000 : 20000 }) } catch (e) {}
  try { if (oui && affichage.pauseDropWristScreenOff) affichage.pauseDropWristScreenOff({ duration: 0 }); if (!oui && affichage.resetDropWristScreenOff) affichage.resetDropWristScreenOff() } catch (e) {}
  try { if (oui && affichage.pausePalmScreenOff) affichage.pausePalmScreenOff({ duration: 0 }); if (!oui && affichage.resetPalmScreenOff) affichage.resetPalmScreenOff() } catch (e) {}
}

function surMesure() {
  if (etat === 'jouer') { mesureJ(); return }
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
      try {
        etat = 'pret'; serie = 0
        const g = lire('jouer', null)
        if (g && Date.now() - g.vu < 4 * 3600e3 && (!g.fin || g.file.length)) { this.reprendreJ(g); this.lien(); return }
        rester(true); this.dessiner(); this.lien()
      } catch (e) { this.w(widget.TEXT, { x: px(40), y: px(120), w: px(400), h: px(240), text: 'Erreur : ' + ((e && e.message) || e), text_size: px(26), color: 0xff8080, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP }) }
    },
    onDestroy() { if (minuteur) { clearInterval(minuteur); minuteur = null } if (etat === 'course' || etat === 'jouer') arreterCapteurs(); if (etat === 'jouer') { garderJ(); if (veille) return } rester(false) },
    w(type, o) { const x = createWidget(type, o); vue.push(x); return x },
    t(y, h, taille, coul, text) { return this.w(widget.TEXT, { x: px(40), y: px(y), w: px(400), h: px(h), text, text_size: px(taille), color: coul, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP }) },
    b(x, y, l, h, taille, coul, text, f) { return this.w(widget.BUTTON, { x: px(x), y: px(y), w: px(l), h: px(h), radius: px(h / 2), normal_color: coul, press_color: 0x616161, text, text_size: px(taille), click_func: f }) },
    vider() { vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; gros = petit = null },

    dessiner() {
      this.vider()
      const s = SE.SERIES[serie]
      if (etat === 'jouer') { this.dessinerJ(); return }
      if (etat === 'finJ') { this.dessinerFinJ(); return }
      if (etat === 'fini') {
        this.t(70, 60, 40, 0x81c784, 'C\'est fini !'); this.t(140, 110, 28, 0xffffff, 'Sur le telephone : Copier le rapport')
        this.b(110, 280, 260, 70, 30, 0x37474f, 'Recommencer', () => { serie = 1; etat = 'pret'; this.dessiner() }); return
      }
      if (etat === 'course') { this.t(44, 44, 28, 0x9e9e9e, s.nom); gros = this.t(110, 190, 54, 0xffffff, 'Place-toi'); petit = this.t(310, 50, 34, 0xffd54f, ''); this.b(160, 384, 160, 60, 28, 0x8e2424, 'Stop', () => this.stop(true)); return }
      if (etat === 'envoi') { this.t(80, 60, 34, 0xffffff, s.nom); gros = this.t(160, 90, 34, 0xffd54f, 'Envoi...'); petit = this.t(260, 60, 24, 0x9e9e9e, 'Garde le telephone pres de toi'); return }
      if (etat === 'rate') {
        this.t(70, 50, 32, 0xff8a80, 'Pas envoye'); this.t(124, 110, 24, 0xffffff, lienTxt || 'Ouvre le Journal sur le telephone')
        this.b(90, 250, 300, 76, 32, 0x2e7d32, 'Renvoyer', () => this.envoyer()); this.b(120, 344, 240, 60, 26, 0x37474f, 'Refaire la serie', () => { etat = 'pret'; this.dessiner() }); return
      }
      if (s.id === 'libre') {
        this.t(44, 56, 42, 0xffffff, s.nom); this.t(100, 40, 24, 0xcfd8dc, s.aide)
        this.b(90, 156, 300, 96, 42, 0x2e7d32, 'Partir', () => this.partirJ())
        this.b(90, 266, 300, 56, 24, 0x37474f, veille ? 'Ecran : s\'eteint' : 'Ecran : reste allume', () => { veille = !veille; ecrire('veille', veille); this.dessiner() })
        petit = this.t(326, 40, 22, 0x9e9e9e, lienTxt)
        this.b(110, 374, 260, 62, 26, 0x37474f, 'Series >', () => { serie = 1; this.dessiner() }); return
      }
      this.t(40, 36, 24, 0x9e9e9e, serie + '/' + (SE.SERIES.length - 1) + (faits[s.id] ? '  deja fait' : ''))
      this.t(80, 60, 42, 0xffffff, s.nom); this.t(142, 74, 24, 0xcfd8dc, s.aide)
      this.b(90, 226, 300, 96, 42, 0x2e7d32, 'Partir', () => this.partir())
      petit = this.t(326, 40, 22, 0x9e9e9e, lienTxt)
      this.b(110, 374, 110, 62, 32, 0x37474f, '<', () => { serie = (serie + SE.SERIES.length - 1) % SE.SERIES.length; this.dessiner() })
      this.b(260, 374, 110, 62, 32, 0x37474f, '>', () => { serie = (serie + 1) % SE.SERIES.length; this.dessiner() })
    },
    lien() {
      this.request({ method: 'coups' }).then((r) => { if (r && r.modele && r.modele.ref) { modele = r.modele; ecrire('modele', modele) } lienTxt = r && r.ok ? (r.seance ? 'Seance en cours' + (r.pod ? ', Pod relie' : ', Pod absent') : r.ouvert ? 'Telephone pret' + (r.pod ? ', Pod relie' : '') : 'Demarre le Tennis du Journal') : 'Journal pas trouve'; if (etat === 'pret' && petit) petit.setProperty(prop.TEXT, lienTxt) })
        .catch(() => { lienTxt = 'Telephone pas trouve'; if (etat === 'pret' && petit) petit.setProperty(prop.TEXT, lienTxt) })
    },

    /* ---------- 1.1.0 : Jouer ---------- */
    partirJ() {
      if (etat !== 'pret') return
      J = { debut: Date.now(), tot: { D: 0, R: 0, S: 0, A: 0 }, k: 0, file: [], cours: [], bat0: batterie(), noir: 0, trou: 0, reprises: 0, der: -1, n: 0, re: RE.nouveau(modele), dPaquet: Date.now(), fin: 0, dernier: '' }
      vibrer(300); this.lancerJ()
    },
    reprendreJ(g) {
      J = Object.assign({}, g, { der: -1, n: 0, re: RE.nouveau(modele), dPaquet: Date.now(), dernier: '', cours: g.cours || [], reprises: g.reprises + 1 })
      if (J.fin) { etat = 'finJ'; rester(true); this.dessiner(); minuteur = setInterval(() => this.ticJ(), 1000); return }
      J.noir += Math.max(0, Date.now() - g.vu); this.lancerJ()
    },
    lancerJ() { etat = 'jouer'; finDemandee = 0; rester(veille ? 'veille' : true); this.dessiner(); demarrerCapteurs(); garderJ(); minuteur = setInterval(() => this.ticJ(), 1000) },
    dessinerJ() {
      this.t(26, 34, 24, 0x9e9e9e, ''); zones.temps = vue[vue.length - 1]
      const cel = (x, y, nom, coul) => { this.w(widget.TEXT, { x: px(x), y: px(y), w: px(170), h: px(30), text: nom, text_size: px(24), color: coul, align_h: align.CENTER_H, align_v: align.CENTER_V }); return this.w(widget.TEXT, { x: px(x), y: px(y + 28), w: px(170), h: px(80), text: '0', text_size: px(70), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V }) }
      zones.D = cel(62, 72, 'Coup droit', 0x81c784); zones.R = cel(248, 72, 'Revers', 0x64b5f6); zones.S = cel(62, 200, 'Service', 0xffd54f); zones.A = cel(248, 200, 'Autres', 0x9e9e9e)
      petit = this.t(322, 34, 22, 0x9e9e9e, '')
      zones.fin = this.b(130, 366, 220, 72, 30, 0x8e2424, 'Fin', () => this.finJ()); this.majJ()
    },
    majJ() {
      if (etat !== 'jouer' || !zones.D) return
      const s = Math.floor((Date.now() - J.debut) / 1000), z = (v) => (v < 10 ? '0' : '') + v
      ;['D', 'R', 'S', 'A'].forEach((c) => zones[c].setProperty(prop.TEXT, String(J.tot[c])))
      zones.temps.setProperty(prop.TEXT, (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + z(Math.floor(s / 60) % 60) + ':' + z(s % 60))
      if (petit) petit.setProperty(prop.TEXT, finDemandee ? 'Touche encore Fin pour arreter' : (J.n === 0 || !gyro) && s > 4 ? 'Capteurs muets' : J.file.length > 2 ? J.file.length + ' envois en attente' : 'Total ' + (J.tot.D + J.tot.R + J.tot.S + J.tot.A))
    },
    ticJ() {
      if (!J) return
      const now = Date.now()
      if (finDemandee && now - finDemandee > 4000) finDemandee = 0
      if (etat === 'jouer') { if (now - J.dPaquet > 60000 || J.k === 0) paquetJ(); if (!veille && Math.floor((now - J.debut) / 1000) % 240 === 0) rester(true); this.majJ() }
      if (J.file.length && !enVol && now >= (J.attendre || 0)) this.envoyerJ()
    },
    finJ() {   // deux appuis : un frottement de manche n'arrête rien
      if (!finDemandee) { finDemandee = Date.now(); this.majJ(); return }
      arreterCapteurs(); J.fin = Date.now(); J.bat1 = batterie(); paquetJ(true); garderJ(); etat = 'finJ'; rester(true); vibrer(600); this.dessiner(); J.attendre = 0; this.ticJ()
    },
    dessinerFinJ() {
      const t = J.tot
      this.t(40, 50, 36, 0x81c784, 'Termine')
      this.t(96, 130, 30, 0xffffff, 'Droits ' + t.D + '   Revers ' + t.R + '\nServices ' + t.S + '   Autres ' + t.A)
      petit = this.t(236, 60, 24, 0xffd54f, J.file.length ? 'Envoi...' : 'Tout est sur le telephone')
      if (!J.file.length) this.b(120, 320, 240, 72, 30, 0x37474f, 'OK', () => { if (minuteur) { clearInterval(minuteur); minuteur = null } J = null; ecrire('jouer', null); etat = 'pret'; serie = 0; this.dessiner(); this.lien() })
      else this.b(110, 320, 260, 72, 28, 0x2e7d32, 'Renvoyer', () => { J.attendre = 0; enVol = false; this.ticJ() })
    },
    envoyerJ() {
      const p = J.file[0], moi = J, id = 'coupL-' + J.debut + '-' + p.k
      enVol = true; const no = ++volNo; setTimeout(() => { if (enVol && volNo === no) { enVol = false; moi.attendre = Date.now() + 5000 } }, 12000)   // réponse perdue
      const note = { id, t: J.debut, type: 'coupL', serie: 'libre', k: p.k, l: p.l, fin: p.fin ? J.fin : 0, tot: J.tot, bat: [J.bat0, J.bat1 === undefined ? batterie() : J.bat1], noir: J.noir, trou: J.trou, reprises: J.reprises, veille, src: J.re.m.src || 0 }
      const rate = (m) => { enVol = false; moi.attendre = Date.now() + 5000; if (etat === 'finJ' && petit) petit.setProperty(prop.TEXT, m) }
      this.request({ method: 'notes', params: { notes: [note] } }).then((r) => {
        enVol = false
        if (J !== moi) return
        if (r && r.recus && r.recus.indexOf(id) >= 0) { J.file = J.file.filter((x) => x.k !== p.k); garderJ(); if (etat === 'finJ' && !J.file.length) { vibrer(200); this.dessiner() } else if (J.file.length) this.envoyerJ() } else rate('Ouvre le Journal sur le telephone')
      }).catch(() => rate('Telephone trop loin, je reessaie'))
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
