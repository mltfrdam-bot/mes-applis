// ⌚ Noter (essais 98-99) : eau 10/15/20 cl et favoris du carnet, envoyés au Journal ESSAI par l'appli Zepp du téléphone.
// Écran sport : si une séance tourne dans le Journal, il s'ouvre tout seul (2 gros boutons : eau, gourde) ; les gorgées vont dans la séance.
// Sans téléphone à portée, les notes restent sur la montre (file d'attente) et partent au prochain contact.
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, deleteWidget, widget, prop, align, text_style } from '@zos/ui'
import { px } from '@zos/utils'
import { LocalStorage } from '@zos/storage'
import * as affichage from '@zos/display'
import * as capteurs from '@zos/sensor'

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
let pageSport = 0, score = null, commentaire = [], commentaireT = null
let fant = null, fantSigne = 0, sonde = null, fantTxt = {}
/* pages de l'écran sport selon le sport : fantôme pour les sorties GPS (marche, footing…), score pour le tennis */
function pagesSport() {
  const a = String((seance && seance.act) || ''), gpsAct = ['footing', 'marche', 'velo', 'vtt'].indexOf(a) >= 0
  const l = []
  if (gpsAct || fant) l.push('Fantome')
  l.push('Boire', 'Grignoter')
  if (!gpsAct) l.push('Score')
  return l
}
function vibrer(ms) { try { const V = capteurs.Vibrator; if (!V) return; const v = new V(); v.start(); setTimeout(() => { try { v.stop() } catch (e) {} }, ms || 300) } catch (e) {} }
function allureTxt(sKm) { if (!(sKm > 0) || sKm > 3600) return '--'; const m = Math.floor(sKm / 60), s = Math.round(sKm % 60); return m + ':' + (s < 10 ? '0' : '') + s + ' /km' }
function ecartTxt(sec) { const v = Math.round(Math.abs(sec)); return (sec >= 0 ? '+' : '-') + (v >= 60 ? Math.floor(v / 60) + ' min ' + (v % 60 < 10 ? '0' : '') + (v % 60) : v + ' s') }
/* l'appli revient toute seule au lever du poignet pendant une séance (sinon, cadran normal) */
function retourAuPoignet(oui) { try { if (affichage.setWakeUpRelaunch) affichage.setWakeUpRelaunch({ relaunch: !!oui }) } catch (e) {} }

/* ---------- score point par point (mêmes règles que le Journal) ---------- */
function scoreVide() { return { sets: [], cur: [0, 0], pts: [0, 0], stb: 0 } }
function scorePoint(sc, q) {
  const fin = (a, b) => sc.stb ? (a >= 10 || b >= 10) && Math.abs(a - b) >= 2 : ((a >= 6 || b >= 6) && Math.abs(a - b) >= 2) || a === 7 || b === 7
  const jeu = () => { sc.pts = [0, 0]; sc.cur[q]++; if (fin(sc.cur[0], sc.cur[1])) { sc.sets.push([sc.cur[0], sc.cur[1], sc.stb]); sc.cur = [0, 0]; sc.stb = 0 } }
  if (sc.stb) { jeu(); return }
  sc.pts[q]++
  const a = sc.pts[0], b = sc.pts[1], tb = sc.cur[0] === 6 && sc.cur[1] === 6
  if (tb ? (a >= 7 || b >= 7) && Math.abs(a - b) >= 2 : (a >= 4 || b >= 4) && Math.abs(a - b) >= 2) jeu()
}
function ptsTexte(sc) {
  if (sc.stb) return 'Super TB ' + sc.cur[0] + '-' + sc.cur[1]
  const a = sc.pts[0], b = sc.pts[1]
  if (sc.cur[0] === 6 && sc.cur[1] === 6) return 'TB ' + a + '-' + b
  if (a >= 3 && b >= 3) return a === b ? '40-40' : a > b ? 'AV moi' : 'AV adv'
  const P = ['0', '15', '30', '40']; return P[a] + '-' + P[b]
}
function setsTexte(sc) { const t = sc.sets.map((x) => x[0] + '-' + x[1]); t.push(sc.cur[0] + '-' + sc.cur[1]); return t.join('  ') }

Page(
  BasePage({
    build() {
      try {
        envoiEnCours = false
        seance = lire('seance', null)
        if (seance && Date.now() - (seance.vu || 0) > 4 * 3600e3) seance = null   // séance trop ancienne : oubliée
        const sg = lire('score', null); score = seance && sg && sg.debut === seance.debut ? sg.sc : null
        if (!seance) retourAuPoignet(false)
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
    vider() { vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; favBtn.length = 0; totalSport = null; titreSport = null; fantTxt = {}; if (sonde) { clearInterval(sonde); sonde = null } if (horloge) { clearInterval(horloge); horloge = null } },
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

    /* ---------- écran sport : 3 pages (Boire, Grignoter, Score), temps de séance ---------- */
    dessinerSport() {
      retourAuPoignet(true)
      titreSport = this.w(widget.TEXT, { x: px(70), y: px(24), w: px(340), h: px(44), text: '', text_size: px(28), color: 0xffb74d, align_h: align.CENTER_H, align_v: align.CENTER_V })
      const P = pagesSport(); if (pageSport >= P.length) pageSport = 0
      const nom = P[pageSport]
      if (nom === 'Fantome') this.pageFantome(); else if (nom === 'Boire') this.pageBoire(); else if (nom === 'Grignoter') this.pageGrignoter(); else this.pageScore()
      statut = this.w(widget.TEXT, { x: px(150), y: px(396), w: px(180), h: px(48), text: '', text_size: px(22), color: 0xcccccc, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP })
      this.w(widget.BUTTON, { x: px(66), y: px(392), w: px(80), h: px(56), radius: px(28), normal_color: 0x424242, press_color: 0x616161, text: '<', text_size: px(34), click_func: () => { const n = pagesSport().length; pageSport = (pageSport + n - 1) % n; this.dessiner('sport') } })
      this.w(widget.BUTTON, { x: px(334), y: px(392), w: px(80), h: px(56), radius: px(28), normal_color: 0x424242, press_color: 0x616161, text: '>', text_size: px(34), click_func: () => { const n = pagesSport().length; pageSport = (pageSport + 1) % n; this.dessiner('sport') } })
      this.majSport()
      horloge = setInterval(() => this.majSport(), 15000)
      this.dire(nom === 'Fantome' ? 'Fantome' : nom, 1500)
      if (nom === 'Fantome') sonde = setInterval(() => this.chargerEtat(), 10000)
    },
    pageFantome() {
      const T = (y, h, taille, coul) => this.w(widget.TEXT, { x: px(50), y: px(y), w: px(380), h: px(h), text: '', text_size: px(taille), color: coul, align_h: align.CENTER_H, align_v: align.CENTER_V })
      fantTxt.ecart = T(70, 80, 64, 0xffffff)
      fantTxt.sous = T(150, 40, 28, 0xcccccc)
      fantTxt.prev = T(198, 50, 32, 0xffd54f)
      fantTxt.tenir = T(252, 50, 32, 0x7ec8ff)
      fantTxt.reste = T(306, 40, 28, 0xcccccc)
      fantTxt.note = T(346, 40, 22, 0x999999)
      this.majFantome()
    },
    majFantome() {
      if (!fantTxt.ecart) return
      const f = fant
      if (!f) { fantTxt.ecart.setProperty(prop.TEXT, '--'); fantTxt.sous.setProperty(prop.TEXT, 'Pas de fantome'); fantTxt.prev.setProperty(prop.TEXT, ''); fantTxt.tenir.setProperty(prop.TEXT, ''); fantTxt.reste.setProperty(prop.TEXT, 'Choisis-le sur le telephone'); return }
      const devant = f.m >= 0
      fantTxt.ecart.setProperty(prop.TEXT, (devant ? '+' : '-') + Math.abs(f.m) + ' m'); try { fantTxt.ecart.setProperty(prop.COLOR, devant ? 0x66bb6a : 0xef5350) } catch (e) {}
      fantTxt.sous.setProperty(prop.TEXT, (devant ? 'devant' : 'derriere') + ', soit ' + ecartTxt(f.s).replace('+', '').replace('-', ''))
      if (f.fini) { fantTxt.prev.setProperty(prop.TEXT, 'Fantome arrive'); fantTxt.tenir.setProperty(prop.TEXT, ''); }
      else if (f.prev) {
        fantTxt.prev.setProperty(prop.TEXT, 'Arrivee : ' + ecartTxt(f.prev.e)); try { fantTxt.prev.setProperty(prop.COLOR, f.prev.e >= 0 ? 0x66bb6a : 0xef5350) } catch (e) {}
        fantTxt.tenir.setProperty(prop.TEXT, f.prev.tenir > 0 ? 'Limite : ' + allureTxt(f.prev.tenir) : 'Fantome trop loin')
      } else { fantTxt.prev.setProperty(prop.TEXT, 'Prevision dans 30 s'); fantTxt.tenir.setProperty(prop.TEXT, '') }
      const reste = Math.max(0, (f.total || 0) - (f.d || 0))
      fantTxt.reste.setProperty(prop.TEXT, 'Reste ' + (reste / 1000).toFixed(2).replace('.', ',') + ' km')
      fantTxt.note.setProperty(prop.TEXT, 'Limite = allure la plus lente pour finir devant')
    },
    pageBoire() {
      const g = NOM_GOURDE[(seance && seance.gourde) || 'eau'] || 'Gourde'
      this.w(widget.BUTTON, { x: px(40), y: px(80), w: px(196), h: px(200), radius: px(30), normal_color: 0x1565c0, press_color: 0x0d47a1, text: 'Eau\n+5 cl', text_size: px(44), click_func: () => this.boire('eau') })
      this.w(widget.BUTTON, { x: px(244), y: px(80), w: px(196), h: px(200), radius: px(30), normal_color: 0xb45f00, press_color: 0x8a4800, text: g + '\n+5 cl', text_size: px(40), click_func: () => this.boire('gourde') })
      totalSport = this.w(widget.TEXT, { x: px(60), y: px(288), w: px(360), h: px(44), text: '', text_size: px(30), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V })
      this.w(widget.BUTTON, { x: px(140), y: px(336), w: px(200), h: px(50), radius: px(25), normal_color: 0x424242, press_color: 0x616161, text: 'Repas / eau', text_size: px(26), click_func: () => { retourAuPoignet(false); this.dessiner('normal') } })
    },
    pageGrignoter() {
      const b = (x, y, t, k, q, n) => this.w(widget.BUTTON, { x: px(x), y: px(y), w: px(196), h: px(140), radius: px(26), normal_color: k === 'raisins' ? 0x6a1b9a : 0x8d6e63, press_color: 0x333333, text: t, text_size: px(40), click_func: () => this.noter({ type: 'ravito', k, q, n }, t.replace('\n', ' ')) })
      b(40, 84, 'Raisins\n+5', 'raisins', 2.5, 5)
      b(244, 84, 'Raisins\n+10', 'raisins', 5, 10)
      b(142, 234, 'Cacahuetes\n+3', 'cacahuetes', 2.1, 3)
    },
    pageScore() {
      if (!score) {
        this.w(widget.TEXT, { x: px(60), y: px(90), w: px(360), h: px(150), text: 'Pas de match en cours.\nCommence-le sur le telephone (noms) ou ici.', text_size: px(28), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP })
        this.w(widget.BUTTON, { x: px(110), y: px(260), w: px(260), h: px(90), radius: px(30), normal_color: 0x2e7d32, press_color: 0x1b5e20, text: 'Commencer', text_size: px(36), click_func: () => { score = scoreVide(); ecrire('score', { debut: seance && seance.debut, sc: score }); this.noter({ type: 'match' }, 'Match'); this.dessiner('sport') } })
        return
      }
      this.w(widget.TEXT, { x: px(60), y: px(70), w: px(360), h: px(44), text: setsTexte(score), text_size: px(34), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V })
      this.w(widget.TEXT, { x: px(60), y: px(116), w: px(360), h: px(76), text: ptsTexte(score), text_size: px(64), color: 0xffd54f, align_h: align.CENTER_H, align_v: align.CENTER_V })
      this.w(widget.BUTTON, { x: px(40), y: px(200), w: px(196), h: px(130), radius: px(26), normal_color: 0x2e7d32, press_color: 0x1b5e20, text: 'Point\nmoi', text_size: px(40), click_func: () => this.point(0) })
      this.w(widget.BUTTON, { x: px(244), y: px(200), w: px(196), h: px(130), radius: px(26), normal_color: 0xc62828, press_color: 0x8e0000, text: 'Point\nadv', text_size: px(40), click_func: () => this.point(1) })
      this.w(widget.BUTTON, { x: px(160), y: px(338), w: px(160), h: px(48), radius: px(24), normal_color: 0x424242, press_color: 0x616161, text: 'Annuler', text_size: px(26), click_func: () => this.annulerPoint() })
    },
    point(q) {
      const avant = JSON.stringify(score); scorePoint(score, q)
      const hist = lire('scoreHist', []).slice(-30); hist.push(avant); ecrire('scoreHist', hist)
      ecrire('score', { debut: seance && seance.debut, sc: score })
      this.dessiner('sport')
      this.demanderComment(q)
    },
    /* juste après le point : comment ? (3 s pour choisir, sinon le point part sans détail) */
    demanderComment(q) {
      const t = Date.now(), note = { type: 'pt', qui: q, c: '' }
      const fermer = (c) => {
        if (commentaireT) { clearTimeout(commentaireT); commentaireT = null }
        commentaire.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); commentaire = []
        if (note.envoye) return; note.envoye = true; note.c = c || ''
        this.noter({ type: 'pt', qui: q, c: note.c, tp: t }, (q ? 'Point adv' : 'Point moi') + (c ? ' (' + c + ')' : ''))
      }
      const fond = createWidget(widget.FILL_RECT, { x: 0, y: 0, w: px(480), h: px(480), color: 0x000000 }); commentaire.push(fond)
      commentaire.push(createWidget(widget.TEXT, { x: px(60), y: px(40), w: px(360), h: px(50), text: (q ? 'Point adv' : 'Point moi') + ' : comment ?', text_size: px(30), color: 0xffd54f, align_h: align.CENTER_H, align_v: align.CENTER_V }))
      const choix = q ? [['Gagnant adv', 'gagnant'], ['Ma faute', 'faute'], ['Ace adv', 'ace'], ['Ma double', 'df']] : [['Gagnant', 'gagnant'], ['Faute adv', 'faute'], ['Ace', 'ace'], ['Double adv', 'df']]
      choix.forEach((c, i) => commentaire.push(createWidget(widget.BUTTON, { x: px(i % 2 === 0 ? 40 : 244), y: px(100 + Math.floor(i / 2) * 130), w: px(196), h: px(120), radius: px(24), normal_color: 0x37474f, press_color: 0x263238, text: c[0], text_size: px(32), click_func: () => fermer(c[1]) })))
      commentaire.push(createWidget(widget.BUTTON, { x: px(140), y: px(370), w: px(200), h: px(60), radius: px(30), normal_color: 0x424242, press_color: 0x616161, text: 'Autre', text_size: px(28), click_func: () => fermer('') }))
      commentaireT = setTimeout(() => fermer(''), 3000)
    },
    annulerPoint() {
      const hist = lire('scoreHist', []).slice(); if (!hist.length) { this.dire('Rien a annuler', 1500); return }
      try { score = JSON.parse(hist.pop()) } catch (e) { return }
      ecrire('scoreHist', hist); ecrire('score', { debut: seance && seance.debut, sc: score })
      this.noter({ type: 'ptx' }, 'Point annule')
      this.dessiner('sport')
    },
    majSport() {
      if (mode !== 'sport' || !seance) return
      titreSport.setProperty(prop.TEXT, nomAct(seance.act) + ' - ' + chrono(Date.now() - seance.debut))
      if (totalSport) { const bu = lire('sportBu', {}), ml = bu.debut === seance.debut ? bu.ml : 0; totalSport.setProperty(prop.TEXT, 'Bu : ' + ml / 10 + ' cl') }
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
      const t = n.tp || Date.now(), note = Object.assign({ id: 'm' + Date.now() + '-' + Math.floor(Math.random() * 1000), t }, n)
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
            const avaitFant = !!fant
            fant = r.f || null
            if (fant && !fant.fini) { const sg = fant.m >= 0 ? 1 : -1; if (fantSigne && sg !== fantSigne) { vibrer(sg > 0 ? 200 : 600); this.dire(sg > 0 ? 'Tu passes devant !' : 'Le fantome passe devant', 3000) } fantSigne = sg }
            if (mode === 'sport') { if (!avaitFant && fant) { this.dessiner('sport') } else this.majFantome() }
            // score : celui du Journal fait foi, sauf si des points de la montre sont encore en route
            const enRoute = lire('file', []).some((x) => x.type === 'pt' || x.type === 'ptx' || x.type === 'match')
            if (!enRoute) { const s2 = r.score && r.score.match ? { sets: r.score.sets || [], cur: r.score.cur || [0, 0], pts: r.score.pts || [0, 0], stb: r.score.stb || 0 } : null; if (JSON.stringify(s2) !== JSON.stringify(score)) { score = s2; ecrire('score', { debut: r.debut, sc: score }); ecrire('scoreHist', []); if (mode === 'sport' && pageSport === 2) this.dessiner('sport') } }
            if (nouveau) { pageSport = 0; this.dessiner('sport') }
          } else if (r && r.seance === false) {
            const avait = !!seance
            seance = null; ecrire('seance', null); score = null; retourAuPoignet(false)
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
