// ⌚ Noter (essais 98-99) : eau 10/15/20 cl et favoris du carnet, envoyés au Journal ESSAI par l'appli Zepp du téléphone.
// Écran sport : si une séance tourne dans le Journal, il s'ouvre tout seul (2 gros boutons : eau, gourde) ; les gorgées vont dans la séance.
// Page Santé (1.6.0) : dernière page des favoris (bouton « < » depuis la 1re) → poids et tension, rangés dans le carnet.
// Annuler (1.7.0) : après une eau ou un favori, page à part pendant 3 s (gros bouton rouge) ; pendant le sport et à la page Santé, petit bouton en bas.
// 1.7.1 (02/01/2027) : raisins 5 par 5 (plus de « +10 »).
// Sans téléphone à portée, les notes restent sur la montre (file d'attente) et partent au prochain contact.
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, deleteWidget, widget, prop, align, text_style, event } from '@zos/ui'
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
function nb1(v, court) { const t = (Math.round(Number(v) * 10) / 10).toFixed(1); return (court ? t.replace('.0', '') : t).replace('.', ',') }
function deux(n) { return (n < 10 ? '0' : '') + n }
function chrono(ms) { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? h + ':' + deux(m) : m + ' min' }
const NOMS = { tennis: 'Tennis', footing: 'Footing', marche: 'Marche', velo: 'Velo', ht: 'Home-trainer', vtt: 'VTT', muscu: 'Muscu', pompes: 'Pompes', vrd: 'Chantier' }
function nomAct(a) { a = String(a || ''); return NOMS[a] || (a && a.length < 14 && a.indexOf('-') < 0 ? a.charAt(0).toUpperCase() + a.slice(1) : 'Seance') }
const NOM_GOURDE = { erable: 'Erable', sucre: 'Sucre-sel', eau: 'Gourde' }

let vue = [], statut = null, eauTxt = null, titreSport = null, totalSport = null
let enVol = []   // notes en train de partir : trop tard pour les retirer de la file, il faut envoyer une annulation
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
        envoiEnCours = false; enVol = []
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
    onDestroy() { if (this.annulT) { clearTimeout(this.annulT); this.annulT = null } if (horloge) { clearInterval(horloge); horloge = null } if (minuteur) { clearTimeout(minuteur); minuteur = null } },
    w(type, o) { const x = createWidget(type, o); vue.push(x); return x },
    vider() { this.fermerMesure(); this.fermerAnnuler(); vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; favBtn.length = 0; totalSport = null; titreSport = null; fantTxt = {}; if (this.clavier) { this.clavier.touches.forEach((t) => { [t.r, t.l].forEach((x) => { try { deleteWidget(x) } catch (e) {} }) }); this.clavier = null }; if (sonde) { clearInterval(sonde); sonde = null } if (horloge) { clearInterval(horloge); horloge = null } },
    dessiner(m) {
      this.vider(); mode = m
      if (m === 'sport') this.dessinerSport(); else if (m === 'clavier') this.dessinerClavier(); else this.dessinerNormal()
    },

    /* ---------- ⌨ essai 103 : clavier sans boutons, la touche choisie est celle dont le centre est le plus proche du doigt ---------- */
    dessinerClavier() {
      const C = { mode: 'chiffres', texte: '', n: 0, somme: 0, loin: 0, touches: [] }
      this.clavier = C
      const fond = this.w(widget.FILL_RECT, { x: 0, y: 0, w: px(480), h: px(480), color: 0x000000 })
      C.ecran = this.w(widget.TEXT, { x: px(70), y: px(40), w: px(340), h: px(56), text: '', text_size: px(34), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V })
      C.info = this.w(widget.TEXT, { x: px(70), y: px(92), w: px(340), h: px(30), text: 'Touche une touche', text_size: px(20), color: 0x999999, align_h: align.CENTER_H, align_v: align.CENTER_V })
      this.dessinerTouches()
      const toucher = (info) => this.toucheClavier(info)
      try { fond.addEventListener(event.CLICK_DOWN, toucher) } catch (e) { C.info.setProperty(prop.TEXT, 'Toucher non dispo : ' + ((e && e.message) || e)) }
    },
    dessinerTouches() {
      const C = this.clavier
      C.touches.forEach((t) => { [t.r, t.l].forEach((x) => { try { deleteWidget(x) } catch (e) {} }) })
      C.touches = []
      const ajout = (k, lib, x, y, w, h, coul) => {
        const r = createWidget(widget.FILL_RECT, { x: px(x), y: px(y), w: px(w), h: px(h), radius: px(10), color: coul || 0x37474f })
        const l = createWidget(widget.TEXT, { x: px(x), y: px(y), w: px(w), h: px(h), text: lib, text_size: px(h > 60 ? 36 : 24), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V })
        const t = { k, cx: x + w / 2, cy: y + h / 2, w, h, r, l, coul: coul || 0x37474f }
        C.touches.push(t)
        ;[r, l].forEach((z) => { try { z.addEventListener(event.CLICK_DOWN, (info) => this.toucheClavier(info, t)) } catch (e) {} })
      }
      if (C.mode === 'chiffres') {
        const L = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], [',', '0', 'eff']]
        L.forEach((ligne, j) => ligne.forEach((k, i) => ajout(k, k === 'eff' ? '<-' : k, 78 + i * 110, 118 + j * 76, 104, 70, k === 'eff' ? 0x6d4c41 : null)))
        ajout('abc', 'ABC', 120, 424, 118, 46, 0x283593); ajout('ok', 'OK', 242, 424, 118, 46, 0x2e7d32)
      } else {
        const L = ['AZERTYUIOP', 'QSDFGHJKLM', "WXCVBN'"]
        L.forEach((ligne, j) => { const n = ligne.length, w = 42, x0 = 240 - (n * w + (n - 1) * 2) / 2; ligne.split('').forEach((k, i) => ajout(k, k, x0 + i * (w + 2), 146 + j * 62, w, 58)) })
        ajout('eff', '<-', 354, 270, 66, 58, 0x6d4c41)
        ajout('123', '123', 76, 336, 96, 58, 0x283593); ajout(' ', 'espace', 176, 336, 128, 58); ajout('ok', 'OK', 308, 336, 96, 58, 0x2e7d32)
      }
    },
    toucheClavier(info, t0) {
      const C = this.clavier; if (!C || !info) return
      let x = Number(info.x), y = Number(info.y); if (!(x >= 0) || !(y >= 0)) return
      // touché sur une touche : si la position semble relative à la touche, on la remet en position d'écran
      if (t0 && !(Math.abs(x - px(t0.cx)) < px(t0.w) && Math.abs(y - px(t0.cy)) < px(t0.h))) { x += px(t0.cx - t0.w / 2); y += px(t0.cy - t0.h / 2) }
      let best = null, dmin = 1e9
      C.touches.forEach((t) => { const d = Math.hypot(x - px(t.cx), y - px(t.cy)); if (d < dmin) { dmin = d; best = t } })
      if (!best) return
      const taille = Math.max(px(best.w), px(best.h))
      if (dmin > taille * 1.2) { C.loin++; C.info.setProperty(prop.TEXT, 'Trop loin d\'une touche (' + Math.round(dmin) + ' px)'); return }
      C.n++; C.somme += dmin
      try { best.r.setProperty(prop.COLOR, 0xffb300); setTimeout(() => { try { best.r.setProperty(prop.COLOR, best.coul) } catch (e) {} }, 150) } catch (e) {}
      const k = best.k
      if (k === 'eff') C.texte = C.texte.slice(0, -1)
      else if (k === 'abc' || k === '123') { C.mode = k === 'abc' ? 'lettres' : 'chiffres'; this.dessinerTouches() }
      else if (k === 'ok') { this.noter({ type: 'clavier', texte: C.texte, n: C.n, ecart: C.n ? Math.round(C.somme / C.n) : 0, loin: C.loin }, 'Essai clavier envoye'); this.dessiner('normal'); return }
      else C.texte += k
      C.ecran.setProperty(prop.TEXT, C.texte || ' ')
      C.info.setProperty(prop.TEXT, (k.length === 1 ? '"' + k + '"' : k) + ' a ' + Math.round(dmin) + ' px du centre')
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
      else this.w(widget.BUTTON, { x: px(150), y: px(442), w: px(180), h: px(34), radius: px(17), normal_color: 0x37474f, press_color: 0x263238, text: 'Clavier (essai)', text_size: px(22), click_func: () => this.dessiner('clavier') })
    },
    favs() { return lire('favs', []) },
    afficherFavs() {
      const F = this.favs(), nbPages = this.nbPages()
      if (page >= nbPages) page = 0
      favBtn.forEach((b) => { try { deleteWidget(b) } catch (e) {} vue = vue.filter((x) => x !== b) })
      favBtn.length = 0
      if (page === nbPages - 1) { this.pageSante(); this.afficherAttente(); return }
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
    nbPages() { return Math.max(1, Math.ceil(this.favs().length / 4)) + 1 },   // la dernière = Santé

    /* ---------- 🩺 1.6.0 : page Santé (poids, tension) ---------- */
    pageSante() {
      const M = lire('mes', {}), p = M.poids, t = M.tension
      favBtn.push(this.w(widget.BUTTON, { x: px(48), y: px(194), w: px(186), h: px(174), radius: px(26), normal_color: 0x00695c, press_color: 0x004d40, text: 'Poids\n' + (p ? nb1(p.kg) + ' kg' : '--'), text_size: px(36), click_func: () => this.mesurer('poids', 1) }))
      favBtn.push(this.w(widget.BUTTON, { x: px(246), y: px(194), w: px(186), h: px(174), radius: px(26), normal_color: 0x6a1b9a, press_color: 0x4a148c, text: 'Tension\n' + (t ? t.sys + '/' + t.dia : '--'), text_size: px(36), click_func: () => this.mesurer('tension', 1) }))
    },
    fermerMesure() {
      const E = this.ed; if (!E) return; this.ed = null
      E.W.concat(E.V).forEach((x) => { try { deleteWidget(x) } catch (e) {} })
      try { if (affichage.resetPageBrightTime) affichage.resetPageBrightTime() } catch (e) {}
    },
    /* une valeur se choisit en la touchant ; les 4 boutons la changent. Tension : 3 mesures au plus, « Suivant » pour s'arrêter avant */
    mesurer(quoi, n, info) {
      this.fermerMesure()
      const M = lire('mes', {}), tens = quoi === 'tension', d = M[quoi] || (tens ? { sys: 120, dia: 80, pouls: 0 } : { kg: 60 })
      const E = this.ed = { quoi, n, W: [], V: [], i: 0, v: tens ? [d.sys, d.dia, d.pouls || 0] : [d.kg] }
      try { if (affichage.setPageBrightTime) affichage.setPageBrightTime({ brightTime: 120000 }) } catch (e) {}   // l'écran reste allumé pendant la mesure (2 min)
      const mettre = (type, o) => { const x = createWidget(type, o); E.W.push(x); return x }
      const texte = (x, y, w, h, t, s, c) => mettre(widget.TEXT, { x: px(x), y: px(y), w: px(w), h: px(h), text: t, text_size: px(s), color: c, align_h: align.CENTER_H, align_v: align.CENTER_V })
      mettre(widget.FILL_RECT, { x: 0, y: 0, w: px(480), h: px(480), color: 0x000000 })
      texte(108, 38, 264, 46, tens ? 'Tension ' + n + '/3' : 'Poids', 32, 0xffd54f)
      E.info = texte(100, 392, 280, 44, info || '', 24, 0xcccccc)
      ;(tens ? [-10, -1, 1, 10] : [-1, -0.1, 0.1, 1]).forEach((k, j) => mettre(widget.BUTTON, { x: px(24 + j * 110), y: px(212), w: px(102), h: px(92), radius: px(24), normal_color: 0x424242, press_color: 0x616161, text: (k > 0 ? '+' : '-') + nb1(Math.abs(k), true), text_size: px(36), click_func: () => this.changer(k) }))
      mettre(widget.BUTTON, { x: px(58), y: px(316), w: px(174), h: px(70), radius: px(35), normal_color: 0x37474f, press_color: 0x263238, text: n > 1 ? 'Suivant' : 'Retour', text_size: px(30), click_func: () => { this.fermerMesure(); if (mode === 'normal') this.afficherFavs() } })
      mettre(widget.BUTTON, { x: px(248), y: px(316), w: px(174), h: px(70), radius: px(35), normal_color: 0x2e7d32, press_color: 0x1b5e20, text: 'OK', text_size: px(36), click_func: () => this.validerMesure() })
      this.valeurs()
    },
    valeurs() {
      const E = this.ed; if (!E) return
      E.V.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); E.V = []
      const bt = (x, w, t, s, i) => E.V.push(createWidget(widget.BUTTON, { x: px(x), y: px(92), w: px(w), h: px(110), radius: px(22), normal_color: E.i === i ? 0x1565c0 : 0x263238, press_color: 0x0d47a1, text: t, text_size: px(s), click_func: () => { E.i = i; this.valeurs() } }))
      if (E.quoi === 'poids') bt(90, 300, nb1(E.v[0]) + ' kg', 60, 0)
      else ['Haut', 'Bas', 'Pouls'].forEach((l, i) => bt(50 + i * 129, 122, l + '\n' + (E.v[i] || '--'), 36, i))
    },
    changer(k) {
      const E = this.ed; if (!E) return
      const B = E.quoi === 'poids' ? [[25, 250]] : [[60, 260], [30, 160], [30, 220]], b = B[E.i]
      const v = E.quoi === 'tension' && E.i === 2 && !E.v[2] ? 60 : Math.round((E.v[E.i] + k) * 10) / 10   // pouls vide : le 1er appui met 60
      E.v[E.i] = Math.min(b[1], Math.max(b[0], v)); this.valeurs()
    },
    validerMesure() {
      const E = this.ed; if (!E) return
      const tens = E.quoi === 'tension', v = E.v
      if (tens && v[1] >= v[0]) { E.info.setProperty(prop.TEXT, 'Bas plus petit que haut'); return }
      const M = Object.assign({}, lire('mes', {})), val = tens ? { sys: v[0], dia: v[1], pouls: v[2] } : { kg: v[0] }
      this.mesAvant = { quoi: E.quoi, n: E.n, val: M[E.quoi] || null }
      M[E.quoi] = val; ecrire('mes', M)
      const lib = tens ? v[0] + '/' + v[1] : nb1(v[0]) + ' kg'
      vibrer(100)
      const haute = tens && (v[0] >= 180 || v[1] >= 110)
      if (tens && E.n < 3) this.mesurer('tension', E.n + 1, haute ? 'Tres haute : refais' : 'Note : ' + lib)
      else { this.fermerMesure(); if (mode === 'normal') this.afficherFavs() }
      this.noter(Object.assign({ type: tens ? 'tension' : 'poids' }, val), lib)   // après l'écran suivant : « Annuler » reste visible par-dessus
    },
    tourner(sens) { const n = this.nbPages(); page = (page + sens + n) % n; this.afficherFavs() },
    favori(i) { const f = this.favs()[page * 4 + i]; if (!f) { this.chargerFavoris(); return } this.quantite(f) },
    /* ⌚ essai 103 : après un favori, 3 s pour ajuster la quantité avec − / + (sans rien toucher : quantité habituelle) */
    quantite(f) {
      const u = f.u || '', base = Number(f.q) || 1
      const pas = u === 'g' || u === 'ml' ? (base >= 100 ? 10 : 5) : (base < 1 ? 0.25 : 0.5)
      let q = base, fini = false, minut = null
      this.dessus = true
      const unite = (x) => u === 'portion' ? 'portion' + (x > 1 ? 's' : '') : u
      const lib = (x) => (x === base && f.lib ? f.lib : f.nom + ' ' + String(x).replace('.', ',') + ' ' + unite(x))
      const W = []
      const fermer = () => {
        if (fini) return; fini = true; if (minut) clearTimeout(minut)
        W.forEach((x) => { try { deleteWidget(x) } catch (e) {} })
        this.dessus = false
        this.noter({ type: 'fav', fid: f.id, nom: f.nom, q, lib: lib(q) }, lib(q))
      }
      const relancer = () => { if (minut) clearTimeout(minut); minut = setTimeout(fermer, 3000) }
      W.push(createWidget(widget.FILL_RECT, { x: 0, y: 0, w: px(480), h: px(480), color: 0x000000 }))
      W.push(createWidget(widget.TEXT, { x: px(50), y: px(60), w: px(380), h: px(80), text: f.nom, text_size: px(34), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP }))
      const val = createWidget(widget.TEXT, { x: px(50), y: px(150), w: px(380), h: px(80), text: '', text_size: px(56), color: 0xffd54f, align_h: align.CENTER_H, align_v: align.CENTER_V }); W.push(val)
      const maj = () => val.setProperty(prop.TEXT, String(q).replace('.', ',') + ' ' + unite(q))
      W.push(createWidget(widget.BUTTON, { x: px(50), y: px(245), w: px(180), h: px(110), radius: px(26), normal_color: 0x424242, press_color: 0x616161, text: '-', text_size: px(60), click_func: () => { q = Math.max(pas, Math.round((q - pas) * 100) / 100); maj(); relancer() } }))
      W.push(createWidget(widget.BUTTON, { x: px(250), y: px(245), w: px(180), h: px(110), radius: px(26), normal_color: 0x424242, press_color: 0x616161, text: '+', text_size: px(60), click_func: () => { q = Math.round((q + pas) * 100) / 100; maj(); relancer() } }))
      W.push(createWidget(widget.BUTTON, { x: px(140), y: px(370), w: px(200), h: px(70), radius: px(35), normal_color: 0x2e7d32, press_color: 0x1b5e20, text: 'OK', text_size: px(36), click_func: () => fermer() }))
      maj(); relancer()
    },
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
      b(142, 84, 'Raisins\n+5', 'raisins', 2.5, 5)      // 1.7.1 : un appui = 5 raisins, partout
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
      statut.setProperty(prop.TEXT, n ? n + ' en attente' : mode === 'normal' ? (page === this.nbPages() - 1 ? 'Sante' : F.length ? (page + 1) + '/' + this.nbPages() : 'Favoris : ouvre le Journal') : '')
    },
    fermerAnnuler() {
      if (this.annulT) { clearTimeout(this.annulT); this.annulT = null }
      ;(this.annulW || []).forEach((x) => { try { deleteWidget(x) } catch (e) {} }); this.annulW = []
      this.annulPage = false
    },
    /* favoris arrivés du téléphone pendant une page posée par-dessus : redessinés seulement après, sinon ils passent devant */
    favsEnRetard() { if (this.aRedessiner && mode === 'normal' && !this.ed && !this.dessus && !this.annulPage) { this.aRedessiner = false; this.afficherFavs() } },
    /* 1.7.0 : page à part pendant 3 s après une eau ou un favori ; « OK » la ferme tout de suite */
    pageAnnuler(note, lib) {
      this.fermerAnnuler(); this.annulPage = true
      const fin = () => { this.fermerAnnuler(); this.favsEnRetard() }
      this.annulW = [
        createWidget(widget.FILL_RECT, { x: 0, y: 0, w: px(480), h: px(480), color: 0x000000 }),
        createWidget(widget.TEXT, { x: px(60), y: px(50), w: px(360), h: px(110), text: 'Note : ' + lib, text_size: px(34), color: 0xffffff, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP }),
        createWidget(widget.BUTTON, { x: px(50), y: px(175), w: px(380), h: px(160), radius: px(40), normal_color: 0xc62828, press_color: 0x8e0000, text: 'Annuler', text_size: px(56), click_func: () => { this.annuler(note, lib); this.favsEnRetard() } }),
        createWidget(widget.BUTTON, { x: px(140), y: px(360), w: px(200), h: px(70), radius: px(35), normal_color: 0x2e7d32, press_color: 0x1b5e20, text: 'OK', text_size: px(36), click_func: fin }),
      ]
      this.annulT = setTimeout(fin, 3000)
    },
    /* ⌚ essai 104 : petit « Annuler » pendant 6 s (sport : les appuis +5 cl peuvent se suivre ; santé : la mesure suivante est déjà là) */
    proposerAnnuler(note, lib) {
      if (mode === 'normal' && (note.type === 'eau' || note.type === 'fav')) { this.pageAnnuler(note, lib); return }
      this.fermerAnnuler()
      this.annulW = [createWidget(widget.BUTTON, { x: px(140), y: px(446), w: px(200), h: px(32), radius: px(16), normal_color: 0xc62828, press_color: 0x8e0000, text: 'Annuler ' + String(lib).slice(0, 12), text_size: px(20), click_func: () => this.annuler(note, lib) })]
      this.annulT = setTimeout(() => this.fermerAnnuler(), 6000)
    },
    annuler(note, lib) {
      this.fermerAnnuler()
      // compteurs de la montre remis comme avant
      if (note.type === 'eau') { const j = lire('eauJour', {}); if (j.jour === jourDe(note.t)) ecrire('eauJour', { jour: j.jour, ml: Math.max(0, j.ml - note.ml) }); this.majEau() }
      if (note.type === 'boisson') { const bu = lire('sportBu', {}); ecrire('sportBu', { debut: bu.debut, ml: Math.max(0, (bu.ml || 0) - note.ml) }); this.majSport() }
      let suite = {}
      if (note.type === 'poids' || note.type === 'tension') {   // valeur d'avant remise ; tension : on refait la même mesure
        suite = note.type === 'poids' ? { kg: note.kg } : { sys: note.sys, dia: note.dia }
        const A = this.mesAvant, M = Object.assign({}, lire('mes', {}))
        if (A && A.quoi === note.type) { if (A.val) M[A.quoi] = A.val; else delete M[A.quoi]; ecrire('mes', M) }
        if (this.ed && this.ed.quoi === 'tension' && note.type === 'tension') this.mesurer('tension', A ? A.n : 1, 'Annule : ' + lib); else if (!this.ed && mode === 'normal') this.afficherFavs()
      }
      const file = lire('file', [])
      if (enVol.indexOf(note.id) < 0 && file.some((x) => x.id === note.id)) { ecrire('file', file.filter((x) => x.id !== note.id)); this.dire('Annule : ' + lib, 2500); return }   // pas encore parti : rien à envoyer
      this.noter(Object.assign({ type: 'annuler', ref: note.t, k: note.type }, suite), 'Annule : ' + lib, true)
    },
    noter(n, lib, sansAnnuler) {
      const t = n.tp || Date.now(), note = Object.assign({ id: 'm' + Date.now() + '-' + Math.floor(Math.random() * 1000), t }, n)
      const file = lire('file', []).slice(); file.push(note); ecrire('file', file.slice(-300))
      if (n.type === 'eau') { const j = lire('eauJour', {}), auj = jourDe(t); ecrire('eauJour', { jour: auj, ml: (j.jour === auj ? j.ml : 0) + n.ml }); this.majEau() }
      this.dire('OK ' + lib, 2500)
      if (!sansAnnuler && ['eau', 'fav', 'boisson', 'ravito', 'poids', 'tension'].indexOf(n.type) >= 0) this.proposerAnnuler(note, lib)
      this.envoyer()
    },
    envoyer() {
      if (envoiEnCours) return
      const file = lire('file', [])
      if (!file.length) return
      envoiEnCours = true
      const lot = file.slice(0, 20); enVol = lot.map((x) => x.id)
      this.request({ method: 'notes', params: { notes: lot } })
        .then((r) => {
          envoiEnCours = false; enVol = []
          const recus = (r && r.recus) || []
          const reste = lire('file', []).filter((x) => recus.indexOf(x.id) < 0)
          ecrire('file', reste)
          if (!recus.length) { this.dire('Journal ferme ? ' + reste.length + ' gardee(s)', 3000); return }
          if (reste.length) this.envoyer(); else this.afficherAttente()
        })
        .catch(() => { envoiEnCours = false; enVol = []; this.dire('Pas de telephone : ' + lire('file', []).length + ' gardee(s)', 3000) })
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
            if (nouveau) { pageSport = 0; if (!this.ed) this.dessiner('sport') }
          } else if (r && r.seance === false) {
            const avait = !!seance
            seance = null; ecrire('seance', null); score = null; retourAuPoignet(false)
            if (avait && !this.ed) this.dessiner('normal')
          }
        })
        .catch(() => {})
    },
    chargerFavoris() {
      this.request({ method: 'favoris' })
        .then((r) => {
          if (!r) return
          // dernières mesures du carnet, sauf si une mesure de la montre est encore en route
          if (r.mes && !lire('file', []).some((x) => x.type === 'poids' || x.type === 'tension' || x.type === 'annuler')) ecrire('mes', r.mes)
          if (r.favs && r.favs.length) ecrire('favs', r.favs)
          this.aRedessiner = true; this.favsEnRetard()
        })
        .catch(() => {})
    },
  }),
)
