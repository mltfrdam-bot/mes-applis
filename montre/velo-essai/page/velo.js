// ⌚ Extension d'entraînement « Journal » (essais 107-108) : une page de plus DANS la séance de la montre (tous les sports).
// Elle s'adapte à ce que le Journal ESSAI fait sur le téléphone (GET /etat toutes les 3 s) :
//  - 🚲 home-trainer : panneau en cours (vibre quand il change), 4 cases de la montre (FC, watts, cadence, temps), ligne Journal ;
//  - 👻 marche / footing avec fantôme : écart en m (vert devant, rouge derrière), arrivée prévue, allure limite, reste,
//    + 2 boutons boisson (5 cl par appui, rangés dans la séance comme le bouton boisson de la manette) ;
//  - autre séance : les 2 boutons boisson.
// Toutes les 2 min, un relevé « sonde » part au Journal (📋 de l'écran ⌚ Amazfit) : il dit ce que la montre mesure elle-même
// (getSportData : distance, temps…), utile pour savoir si un fantôme 100 % montre (sans téléphone) est possible.
// 1.2.0 (21/12/2026) : 👻 FANTÔME 100 % MONTRE. Quand le Journal a un fantôme, la montre le télécharge (GET /fantome) et le garde
// en mémoire ; elle le compare à SA distance et SON temps (getSportData), même sans téléphone. En haut : l'écart de la montre ;
// ligne « Tel » : l'écart du téléphone, pour comparer les deux. Relevé toutes les 30 s pendant un fantôme (renvoyé si le lien coupe).
// 1.3.0 (21/12/2026) : distance au metre (vitesse entre deux sauts de 10 m) ; fantome recu sans seance (bouton « ⌚ Montre » du Journal) ;
// la montre ENREGISTRE chaque sortie (distance + FC toutes les 5 s) et l'envoie au Journal (Historique, utilisable comme fantome) ;
// home-trainer : vitesse et distance du Journal sur la page (memes chiffres des 2 cotes).
// 1.4.0 (21/12/2026) : PLUSIEURS ECRANS (fleche > en bas, retour seul a l'ecran 1 apres 15 s) — marche/footing : fantome, details,
// boire, musique ; velo : cockpit, Journal, musique. Ecran MUSIQUE : pilote le lecteur du telephone (GET /musique). La sortie part
// au Journal des que la seance est en pause (et sa version complete a la fin).
// 1.4.1 : l'ecran Musique reste affiche (pas de retour seul) ; une seule sortie par seance meme si la page est rouverte.
// 2.0.0 (21/12/2026) : ECRANS EN CROIX. On touche le BORD de l'ecran pour aller de ce cote (bord oppose = retour au centre) :
//   centre = avance/retard (vert/rouge), arrivee prevue, allure limite — toucher le milieu = annonce vocale (musique en pause)
//   haut = encouragement + annonce ; gauche = sensation (5 boutons) + micro (dictee sur le telephone) ;
//   droite = alimentation (eau, erable, raisins +5) ; bas = musique. En velo : centre = cockpit, haut = Journal (km/h, km).
// 2.1.0 (22/12/2026) : TEST MONTRE. Quand le Journal est en test (r.test dans /etat), l'ecran affiche une fausse course et RIEN n'est
//   enregistre ; chaque bouton envoie aussi ce que la montre a affiche. Annonce et micro : la montre dit la vraie cause si ca rate.
// Textes sans accents, comme « Noter » (police de la montre).
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, deleteWidget, widget, prop, align, text_style, event, edit_widget_group_type, sport_data } from '@zos/ui'
import { px } from '@zos/utils'
import * as capteurs from '@zos/sensor'
import * as acces from '@zos/app-access'
import { LocalStorage } from '@zos/storage'
import { getDistanceUnit, DISTANCE_UNIT_IMPERIAL } from '@zos/settings'
import * as FM from '../utils/fantome'
import * as SO from '../utils/sortie'
import * as affichage from '@zos/display'
import * as CO from '../utils/coups'
import * as MU from '../utils/muscu'

// 🏋️ 2.3.0 (24/12/2026) : POMPES / MUSCU. Quand le Journal compte des repetitions (r.reps dans /etat), la page compte aussi, au poignet :
//   gros chiffre = montre, dessous ceinture et appuis ; GO / FIN lancent et finissent la serie sur le telephone ; - / OK / + valident.
//   Home-trainer : si le telephone ne repond plus, l'ecran velo RESTE (avant : le fantome prenait sa place) et le dit ; le releve note les coupures.
let rep = null, repR = null, repHor = null, repEnCours = false, repOrdre = 0, repVal = null, repEnvoiMs = 0, repMsg = '', repReste = [], repVide = false
let demN = 0, demVu = 0, ouvertMs = 0, htSeanceMs = 0
let htVuMs = 0, htGardeMs = 0, coupeMs = 0, quitteMs = 0, jal = []
function jaloner(t) { const d = new Date(); jal.push(t2(d.getHours()) + ':' + t2(d.getMinutes()) + ' ' + t); if (jal.length > 12) jal.shift() }
// 🎾 2.2.0 (22/12/2026) : TENNIS. Quand le Journal est en seance Tennis, la page compte coup droit / revers / service en direct.
//   Les capteurs ne sont PAS arretes quand on change de page ou que l'ecran s'eteint : on mesure si la montre les laisse tourner.
//   Corrige aussi la sortie en retard : l'ancienne part des que la montre donne son temps (meme sans distance), et toutes les 5 min.
// 2.5.0 (02/01/2027) : raisins 5 par 5 (2,5 g) et « Annuler » la derniere prise de la page.
// 2.4.1 (25/12/2026, 1er vrai tennis) : page quittee = minuteurs arretes, donc plus d'envoi. Maintenant les mesures des capteurs font aussi avancer l'envoi,
//   et les coups pas encore recus repartent des l'ouverture de la page, dans n'importe quel sport.
let laPage = null, cacheMs = 0
let ten = null, tenAcc = null, tenGyro = null, tenCap = '--', tenModele = null, tenVeilleChoix = false, tenDernier = 0
function lireJson(k) { try { const m = memo(); const t = m && m.getItem(k, ''); return t ? JSON.parse(t) : null } catch (e) { return null } }
function garderJson(k, v) { try { const m = memo(); if (m) m.setItem(k, v ? JSON.stringify(v) : '') } catch (e) {} }
function batterie() { try { const v = new capteurs.Battery().getCurrent(); return v >= 0 && v <= 100 ? v : null } catch (e) { return null } }
function ecranNormal() { try { if (affichage.resetDropWristScreenOff) affichage.resetDropWristScreenOff(); if (affichage.resetPalmScreenOff) affichage.resetPalmScreenOff(); if (affichage.setPageBrightTime) affichage.setPageBrightTime({ brightTime: 15000 }) } catch (e) {} }
function tenEcran(allume) {
  const tenVeille = allume ? false : tenVeilleChoix
  try { if (affichage.setPageBrightTime) affichage.setPageBrightTime({ brightTime: tenVeille ? 10000 : 600000 }) } catch (e) {}
  try { if (tenVeille) { if (affichage.resetDropWristScreenOff) affichage.resetDropWristScreenOff() } else if (affichage.pauseDropWristScreenOff) affichage.pauseDropWristScreenOff({ duration: 0 }) } catch (e) {}
  try { if (tenVeille) { if (affichage.resetPalmScreenOff) affichage.resetPalmScreenOff() } else if (affichage.pausePalmScreenOff) affichage.pausePalmScreenOff({ duration: 0 }) } catch (e) {}
}
function tenMesure() { if (!ten && !rep) return; let a = null, g = null; try { a = tenAcc ? tenAcc.getCurrent() : null; g = tenGyro ? tenGyro.getCurrent() : null } catch (e) {} const t = Date.now(); if (!ten) { MU.mesure(rep, t, a, g); return } CO.mesure(ten, t, a, g); if (ten.enPause && laPage && t - cacheMs >= 10000) { cacheMs = t; laPage.tenCache() } }
function tenDemarrer() {
  if (tenAcc || tenGyro) tenArreter()
  const haut = capteurs.FREQ_MODE_HIGH
  try { tenAcc = new capteurs.Accelerometer(); tenAcc.onChange(() => { if (!tenGyro) tenMesure() }); if (haut !== undefined) tenAcc.setFreqMode(haut); tenAcc.start() } catch (e) { tenAcc = null }
  try { tenGyro = new capteurs.Gyroscope(); tenGyro.onChange(tenMesure); if (haut !== undefined) tenGyro.setFreqMode(haut); tenGyro.start() } catch (e) { tenGyro = null }
  tenCap = (tenAcc ? 'a' : '-') + (tenGyro ? 'g' : '-')
}
function tenArreter() { try { if (tenGyro) { tenGyro.offChange(); tenGyro.stop() } } catch (e) {} try { if (tenAcc) { tenAcc.offChange(); tenAcc.stop() } } catch (e) {} tenAcc = tenGyro = null }

const SONDES = ['distance', 'duration', 'speed', 'pace', 'cadence', 'heart_rate', 'power', 'hr', 'heartRate', 'heart']   // 1.4.1 : autres noms essayes pour la FC   // les 2 dernières ne sont pas dans la doc
const NOMS = { distance: 'dist', duration: 'temps', speed: 'vit', pace: 'allure', cadence: 'cad', heart_rate: 'fc', power: 'W', hr: 'hr', heartRate: 'heartRate', heart: 'heart' }
const GORGEE = 50
const NOM_GOURDE = { erable: 'Erable', sucre: 'Sucre-sel', eau: 'Gourde' }

let vue = [], w = {}, mode = ''
let horloge = null, nTour = 0, enCours = false
let dernierPn = null, dernierPnT = 0, pnRecuMs = 0
let lienOk = 0, lienKo = 0, dernierDelai = 0, derniereErreur = ''
let sonde = {}, journalVu = ''
let fantSigne = 0, fantNom = ''
let seanceDebut = 0, bu = 0, gourde = 'eau'
let file = [], envoiEnCours = false, envoiMs = 0, demMs = 0
let koSuite = 0, telF = null, telVuMs = 0
let fantM = null, chargeEnCours = false, chargeMsg = ''     // 👻 fantôme gardé dans la montre
let mSec = null, mD = null, mHist = [], mArrivee = 0, mEtat = null, mLuMs = 0
let memoire = null
let confirmeRef = null
let prise = null      // derniere prise, pour « Annuler »
let cote = 'c', ecranMs = 0, raisins = 0, sensLib = '', cleVue = '', dernierHt = null, attTitre = '', attSous = '', musEtat = null, musMsg = ''
let secPrec = -1, arretTours = 0, envoyePause = 0
const OPPOSE = { h: 'b', b: 'h', g: 'd', d: 'g' }
const NOMS_COTE = { h: 'Encouragement', b: 'Musique', g: 'Sensation', d: 'Manger / boire' }
const SENS = [['Tres facile', 0x2e7d32], ['Facile', 0x558b2f], ['Moyen', 0xf9a825], ['Dur', 0xef6c00], ['Tres dur', 0xc62828]]
let affin = {}, mKmh = 0, enr = null, actTel = '', htVu = false, nEnr = 0, fcCapteur = null
function memo() { if (!memoire) { try { memoire = new LocalStorage() } catch (e) { memoire = null } } return memoire }
function imperial() { try { return getDistanceUnit() === DISTANCE_UNIT_IMPERIAL } catch (e) { return false } }
function chargerMemo() { try { const m = memo(); const t = m && m.getItem('fantome', ''); const F = t ? JSON.parse(t) : null; if (FM.valide(F)) fantM = F } catch (e) {} }
let fcSource = ''
function fcMontre() {
  try { if (!fcCapteur && capteurs.HeartRate) fcCapteur = new capteurs.HeartRate(); const v = fcCapteur ? fcCapteur.getCurrent() : 0; if (v > 30 && v < 230) { fcSource = 'capteur'; return v } } catch (e) {}
  for (const k of ['heart_rate', 'hr', 'heartRate', 'heart']) { const v = parseFloat(sonde[k]); if (v > 30 && v < 230) { fcSource = k; return v } }   // 1.4.1 : sinon la FC lue par getSportData
  fcSource = 'aucune'; return 0
}
// 🧪 test : { debut, fin } donne par le Journal ; une seance de montre commencee pendant le test n'est jamais enregistree, meme test fini
let test = null, sessTest = false, actionMs = 0
function enTest() { return !!test && Date.now() < test.fin }
function garderTest() { try { const m = memo(); if (m) m.setItem('test', test ? JSON.stringify(test) : '') } catch (e) {} }
function lireTest() { try { const m = memo(); const t = m && m.getItem('test', ''); return t ? JSON.parse(t) : null } catch (e) { return null } }
function seanceDeTest(sec) { return sessTest || (!!test && SO.pendantTest(test, Date.now() - sec * 1000)) }
function garderEnr() { try { const m = memo(); if (m) m.setItem('enr', enr ? JSON.stringify(enr) : '') } catch (e) {} }
function lireEnr() { try { const m = memo(); const t = m && m.getItem('enr', ''); return t ? JSON.parse(t) : null } catch (e) { return null } }
function enAttente() { try { const m = memo(); const t = m && m.getItem('sorties', ''); return t ? JSON.parse(t) : [] } catch (e) { return [] } }
function garderAttente(l) { try { const m = memo(); if (m) m.setItem('sorties', JSON.stringify(l.slice(-5))) } catch (e) {} }
// 2.3.1 : le fantome n'a de sens que dehors : la montre donne une distance, et cette seance n'est pas un home-trainer
function dehors() { return mSec > 0 && mD !== null && !htVu && !(htSeanceMs && Date.now() - mSec * 1000 < htSeanceMs) }
function kmTxt(m) { return (Math.max(0, m) / 1000).toFixed(2).replace('.', ',') + ' km' }

function vibrer(ms) { try { const V = capteurs.Vibrator; if (!V) return; const v = new V(); v.start(); setTimeout(() => { try { v.stop() } catch (e) {} }, ms || 300) } catch (e) {} }
function t2(n) { return n < 10 ? '0' + n : '' + n }
function duree(ms) { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + t2(s % 60) }
function ecrire(x, t) { try { if (x) x.setProperty(prop.TEXT, t) } catch (e) {} }
function couleur(x, c) { try { if (x) x.setProperty(prop.COLOR, c) } catch (e) {} }
function allureTxt(sKm) { if (!(sKm > 0) || sKm > 3600) return '--'; const m = Math.floor(sKm / 60), s = Math.round(sKm % 60); return m + ':' + t2(s) + ' /km' }
function ecartTxt(sec) { const v = Math.round(Math.abs(sec)); return (sec >= 0 ? '+' : '-') + (v >= 60 ? Math.floor(v / 60) + ' min ' + t2(v % 60) : v + ' s') }

function sonder() {
  const fn = acces && acces.getSportData
  if (typeof fn !== 'function') { sonde = { absent: 'getSportData absent' }; return }
  SONDES.forEach((k) => {
    try {
      const ok = fn({ type: k }, (r) => {
        try {
          if (!r || r.code !== 0) { sonde[k] = 'code ' + (r && r.code); return }
          const l = JSON.parse(r.data); const o = (l && l[0]) || {}
          let v = o[k]; if (v === undefined) { const cles = Object.keys(o).filter((c) => c !== 'name'); v = cles.length ? o[cles[0]] : '?' }
          sonde[k] = String(v)
        } catch (e) { sonde[k] = 'err' }
      })
      if (ok === false && sonde[k] === undefined) sonde[k] = 'refus'
    } catch (e) { sonde[k] = 'exc' }
  })
}
function sondeTxt() { return sonde.absent || SONDES.map((k) => NOMS[k] + ' ' + (sonde[k] === undefined ? '...' : sonde[k])).join(' . ') }

function T(x, y, wd, h, taille, c, texte, wrap) {
  const o = { x: px(x), y: px(y), w: px(wd), h: px(h), text: texte || '', text_size: px(taille), color: c, align_h: align.CENTER_H, align_v: wrap ? align.TOP : align.CENTER_V }
  if (wrap) o.text_style = text_style.WRAP
  const r = createWidget(widget.TEXT, o); vue.push(r); return r
}

DataWidget(
  BasePage({
    build() {
      chargerMemo(); tenModele = lireJson('coupsModele'); tenVeilleChoix = !!lireJson('coupsVeille'); tenDernier = lireJson('coupsFin') || 0; test = lireTest(); sessTest = enTest()
      ouvertMs = Date.now(); htVuMs = lireJson('htVuMs') || 0; htSeanceMs = lireJson('htSeanceMs') || 0; if (quitteMs) { jaloner('page rouverte apres ' + Math.round((Date.now() - quitteMs) / 1000) + ' s'); quitteMs = 0 }
      enr = lireEnr()                                                     // sortie en cours (page refermee puis rouverte)
      laPage = this; this.tenReste()
      enAttente().forEach((n) => { if (!file.some((x) => x.id === n.id)) file.push(n) })   // sorties pas encore recues par le Journal
      this.dessiner('attente')
      sonder()
      this.lireMontre()
      this.demander()
      this.lancer()
    },
    onResume() { if (quitteMs) { const s = Math.round((Date.now() - quitteMs) / 1000); if (s > 2) jaloner('ecran eteint ou autre page ' + s + ' s'); quitteMs = 0 }
      if (rep) tenEcran(true); if (ten && ten.enPause) CO.pause(ten, Date.now(), 0); this.lancer(); this.demander() },
    onPause() { quitteMs = Date.now(); if (rep) return; if (ten) { cacheMs = Date.now(); CO.pause(ten, Date.now(), 1); garderJson('coupsT', CO.aGarder(ten)); return } this.arreter() },   // 🎾 au tennis on laisse tourner, pour voir
    // 1.4.1 : la page est detruite aussi quand on change de page sur la montre : on garde la sortie EN COURS (meme debut),
    // on envoie juste ce qu'on a ; elle continue a la reouverture (avant : nouvelle sortie a chaque fois = doublons)
    onDestroy() { quitteMs = Date.now(); this.arreter(); this.repArreter(); laPage = null; if (ten) { this.tenPaquet(false); garderJson('coupsT', CO.aGarder(ten)); this.tenFile(ten.att); this.envoyer(); tenArreter(); ten = null } if (enr) { garderEnr(); this.envoyerSortie() } },
    // fin de la seance de la montre : la sortie part au Journal (et reste gardee jusqu'a ce qu'il confirme)
    finirSortie() {
      if (!enr) return
      this.envoyerSortie()
      enr = null; garderEnr()
    },
    // la sortie (en entier jusqu'ici) part au Journal ; une version plus longue remplacera la precedente
    envoyerSortie() {
      const n = htVu || !enr ? null : SO.note(enr, actTel, imperial() ? 'miles' : 'km')
      if (!n) return
      n.id = 'sortie-' + n.debut + '-' + n.d.length
      const l = enAttente().filter((x) => x.debut !== n.debut); l.push(n); garderAttente(l)
      file = file.filter((x) => !(x.type === 'sortie' && x.debut === n.debut)); file.push(n); this.envoyer()
    },
    lancer() {
      if (horloge) return
      horloge = setInterval(() => {
        nTour++
        this.demander()
        this.tenTic()
        if (nTour % 100 === 0 && enr && enr.d.length > envoyePause) { envoyePause = enr.d.length; this.envoyerSortie() }   // 2.2.0 : toutes les 5 min
        if (file.length) this.envoyer()
        this.repVider()
        if (nTour % 4 === 0) sonder()                // toutes les 12 s
        this.majAttente()
        this.lireMontre()                            // 👻 distance et temps de la montre (fantôme montre)
        if (cote !== 'c' && cote !== 'b' && cote !== 'g' && Date.now() - ecranMs > 15000) { cote = 'c'; this.dessiner(mode) }   // retour seul au centre (pas depuis Musique ni Sensation)
        // seance en pause (temps fige 9 s) : la sortie part tout de suite (la fin la completera)
        if (mSec > 0 && mSec === secPrec) arretTours++; else { arretTours = 0; secPrec = mSec }
        if (arretTours === 3 && enr && enr.d.length > envoyePause) { envoyePause = enr.d.length; this.envoyerSortie() }
        if (nTour % (mode === 'fantome' ? 10 : 40) === 0 && !(sessTest && !enTest())) this.envoyerSonde()    // 30 s pendant un fantôme, sinon 2 min
        this.majPied()
      }, 3000)
    },
    arreter() { if (horloge) { try { clearInterval(horloge) } catch (e) {} horloge = null } },

    // ---------- écrans ----------
    vider() { vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; w = {} },
    dessiner(m) {
      if (m !== mode) cote = 'c'
      const cle = m + ':' + cote
      if (cle === cleVue) return
      this.vider(); mode = m; cleVue = cle
      if (cote === 'c') { if (m === 'velo') this.ecranVelo(); else if (m === 'reps') this.ecranReps(); else if (m === 'tennis') this.ecranTennis(); else if (m === 'fantome') this.ecranFantome(); else this.ecranAttente() }
      else if (cote === 'h') { if (m === 'velo') this.ecranJournal(); else this.ecranHaut() }
      else if (cote === 'g') this.ecranSensation()
      else if (cote === 'd') this.ecranManger()
      else this.ecranMusique()
      this.bords()
      w.pied = null
      this.majPied()
      this.reafficher()
    },
    // les 4 bords : au centre, chacun mene a son ecran ; sur un cote, seul le bord oppose (retour au centre)
    bords() {
      const Z = { h: [90, 2, 300, 66], b: [90, 414, 300, 64], g: [0, 90, 64, 300], d: [416, 90, 64, 300] }
      const fl = { h: '^', b: 'v', g: '<', d: '>' }
      Object.keys(Z).forEach((k) => {
        if (mode === 'reps' && cote === 'c' && (k === 'h' || k === 'b' || k === 'g')) return   // 🏋️ GO / FIN prend la place du bas ; reste : boire a droite
        let vers = null, txt = ''
        if (cote === 'c') { vers = k; txt = k === 'h' || k === 'b' ? fl[k] + ' ' + (mode === 'velo' && k === 'h' ? 'Journal' : NOMS_COTE[k]) : fl[k] }
        else if (OPPOSE[cote] === k) { vers = 'c'; txt = k === 'h' || k === 'b' ? fl[k] + ' Retour' : fl[k] }
        if (!vers) return
        const z = Z[k]
        vue.push(createWidget(widget.BUTTON, { x: px(z[0]), y: px(z[1]), w: px(z[2]), h: px(z[3]), radius: px(20), normal_color: 0x000000, press_color: 0x37474f, color: 0x9e9e9e, text: txt, text_size: px(k === 'h' || k === 'b' ? 24 : 34), click_func: () => this.aller(vers) }))
      })
    },
    aller(v) { vibrer(40); cote = v; ecranMs = Date.now(); this.dessiner(mode); if (w.musEtat) this.musique('etat') },
    // remet les dernieres valeurs sur l'ecran qui vient d'etre dessine
    reafficher() {
      if (mode === 'fantome') this.afficherFantome(telF)
      else if (mode === 'velo' && dernierHt) this.afficherVelo(dernierHt)
      else if (mode === 'tennis') this.majTennis()
      else if (mode === 'reps') this.majReps()
      else if (mode === 'attente') this.majAttente()
      ecrire(w.bu, 'Bu ' + bu / 10 + ' cl' + (raisins ? ' . ' + raisins + ' raisin' + (raisins > 1 ? 's' : '') : ''))
      this.afficherMusique(); this.majEncourage()
    },
    ecranAttente() { w.titre = T(70, 120, 340, 70, 40, 0xffffff, 'Journal'); w.sous = T(70, 195, 340, 150, 28, 0x9e9e9e, 'Connexion au telephone...', true) },
    // 2.3.1 : l'ecran d'attente dit toujours la verite sur le lien (avant : l'ancien texte restait quand ca coupait)
    majAttente() {
      if (mode !== 'attente' || !w.titre) return
      const s = Math.round((Date.now() - ouvertMs) / 1000)
      if (koSuite >= 2 || (!lienOk && s > 10)) {
        const jf = /HTTP|Unable|refus|fail|ECONN/i.test(derniereErreur) && derniereErreur.indexOf('Zepp') < 0
        ecrire(w.titre, 'Telephone absent'); couleur(w.titre, 0xef5350)
        ecrire(w.sous, (jf ? 'Zepp repond, mais pas le Journal. Ouvre le Journal' : 'Zepp ne repond pas. Ouvre Zepp sur le telephone') + '\nJ\'essaie encore... ' + s + ' s')
      } else if (!lienOk) { ecrire(w.titre, 'Connexion...'); couleur(w.titre, 0xffb300); ecrire(w.sous, 'Au telephone, ' + s + ' s') }
      else { ecrire(w.titre, attTitre || 'Telephone OK'); couleur(w.titre, attTitre === 'Telephone OK' || !attTitre ? 0x66bb6a : 0xffffff); ecrire(w.sous, attSous || 'Je lis la seance...') }
    },
    ecranDetails() {
      w.prev = T(20, 70, 440, 64, 46, 0xffd54f, '')
      w.reste = T(20, 140, 440, 56, 40, 0xffffff, '')
      w.limite = T(20, 200, 440, 56, 40, 0x80deea, '')
      w.allure = T(20, 260, 440, 56, 36, 0xbdbdbd, '')
    },
    ecranJournal() {
      w.jkmh = T(66, 84, 348, 90, 76, 0x80deea, '--')
      w.jdist = T(66, 176, 348, 70, 58, 0xffffff, '--')
      w.jw = T(66, 248, 348, 40, 28, 0xffd54f, '')
      w.aide = T(90, 300, 300, 30, 20, 0x616161, 'Touche = annonce')
      ;[w.jkmh, w.jdist, w.jw, w.aide].forEach((x) => { try { x.addEventListener(event.CLICK_DOWN, () => this.annoncer()) } catch (e) {} })
    },
    ecranMusique() {
      T(90, 72, 300, 34, 26, 0x9e9e9e, 'Musique du telephone')
      w.musEtat = T(30, 106, 420, 40, 30, 0xffffff, '...')
      const B = (x, y, wd, h, t, c, col) => vue.push(createWidget(widget.BUTTON, { x: px(x), y: px(y), w: px(wd), h: px(h), radius: px(26), normal_color: col || 0x1565c0, press_color: 0x0d47a1, text: t, text_size: px(40), click_func: () => { vibrer(50); this.musique(c) } }))
      B(36, 152, 130, 110, '|<<', 'prec'); B(175, 152, 130, 110, '> ||', 'pp', 0x2e7d32); B(314, 152, 130, 110, '>>|', 'suiv')
      B(90, 274, 140, 70, 'vol -', 'vmoins', 0x455a64); B(250, 274, 140, 70, 'vol +', 'vplus', 0x455a64)
    },
    afficherMusique() {
      if (!w.musEtat) return
      if (musMsg && !musEtat) { ecrire(w.musEtat, musMsg); return }
      ecrire(w.musEtat, !musEtat ? '...' : musEtat.ok === false ? 'Telephone : ' + (musEtat.err || 'pas de reponse') : (musEtat.joue ? 'Lecture' : 'Pause') + ' . vol ' + musEtat.vol + '/' + musEtat.max)
    },
    musique(c) {
      ecranMs = Date.now()
      try {
        this.request({ method: 'musique', params: { c } })
          .then((r) => { musEtat = r || { ok: false }; this.afficherMusique() })
          .catch(() => { musEtat = { ok: false, err: 'pas de reponse' }; this.afficherMusique(); if (c !== 'etat') this.essai('musique', false, c + ' : pas de reponse', ecranMs) })
      } catch (e) { musEtat = { ok: false, err: 'request' }; this.afficherMusique() }
    },
    ecranVelo() {
      w.panneau = T(66, 72, 348, 56, 40, 0xffd600, 'Panneau : ...')
      w.panneau.addEventListener(event.CLICK_DOWN, () => { vibrer(60); this.demander() })
      w.depuis = T(90, 126, 300, 26, 20, 0x9e9e9e, '')
      const liste = [
        { t: sport_data.HR, x: 66, y: 154, c: 0xff5252 },
        { t: sport_data.DEVICE_POWER, x: 242, y: 154, c: 0xffd54f },
        { t: sport_data.DEVICE_CADENCE, x: 66, y: 248, c: 0x4fc3f7 },
        { t: sport_data.DURATION_NET, x: 242, y: 248, c: 0xffffff },
      ]
      liste.forEach((d, i) => {
        try {
          vue.push(createWidget(widget.SPORT_DATA, {
            x: px(d.x), y: px(d.y), w: px(172), h: px(88),
            edit_id: i + 1, category: edit_widget_group_type.SPORTS, default_type: d.t,
            text_size: px(40), text_color: d.c, sub_text_visible: true, sub_text_size: px(20), sub_text_color: 0x9e9e9e,
            rect_visible: true, line_color: 0x424242,
          }))
        } catch (e) { T(d.x, d.y, 176, 88, 20, 0xff5252, 'case ' + (i + 1) + ' : erreur') }
      })
    },
    ecranFantome() {
      const ann = () => this.annoncer()
      w.ecart = T(66, 76, 348, 96, 84, 0xffffff, '--')
      w.sous = T(66, 170, 348, 40, 30, 0xdddddd, '')
      w.prev = T(66, 214, 348, 46, 36, 0xffd54f, '')
      w.limite = T(66, 262, 348, 46, 34, 0x80deea, '')
      w.tel = T(66, 312, 348, 34, 24, 0x9e9e9e, '')
      w.aide = T(90, 350, 300, 30, 20, 0x616161, 'Touche = annonce')
      ;[w.ecart, w.sous, w.prev, w.limite, w.tel, w.aide].forEach((x) => { try { x.addEventListener(event.CLICK_DOWN, ann) } catch (e) {} })
    },
    // ---------- 🏋️ 2.3.0 : pompes, muscu ----------
    ecranReps() {
      w.rT = T(90, 14, 300, 40, 26, 0xffd54f, ''); w.rS = T(70, 52, 340, 34, 24, 0x9e9e9e, '')
      w.rN = T(110, 86, 260, 130, 118, 0xffffff, '0'); w.rA = T(60, 218, 360, 36, 28, 0x80deea, '')
      const B = (x, wd, t, col, f) => { const b = createWidget(widget.BUTTON, { x: px(x), y: px(262), w: px(wd), h: px(110), radius: px(30), normal_color: col, press_color: 0x212121, text: t, text_size: px(44), click_func: f }); vue.push(b); return b }
      const ph = repR ? repR.ph : ''
      if (ph === 'valide') { B(58, 104, '-1', 0x455a64, () => this.repPm(-1)); B(172, 136, 'OK', 0x2e7d32, () => this.repDire('val', this.repValeur())); B(318, 104, '+1', 0x455a64, () => this.repPm(1)) }
      else if (ph === 'serie') B(90, 300, 'FIN', 0xc62828, () => this.repDire('fin'))
      else if (ph === 'duree') T(60, 290, 360, 40, 26, 0x9e9e9e, 'Chrono sur le telephone')
      else B(90, 300, 'GO', 0x2e7d32, () => this.repDire('go'))
      w.rI = T(80, 380, 320, 32, 22, 0x9e9e9e, '')
    },
    repValeur() { return repVal !== null ? repVal : repR ? repR.v || 0 : 0 },
    repPm(d) { vibrer(40); repVal = Math.max(1, this.repValeur() + d); this.majReps() },
    repDire(o, v) {
      if (repOrdre && Date.now() - repOrdre < 2500) return
      const t0 = repOrdre = Date.now(); vibrer(80); repMsg = '...'; this.majReps()
      this.action('reps', JSON.stringify({ o, v: v === undefined ? null : v, ser: repR ? repR.ser : 0, id: 'r' + t0 }), (r) => {
        const ok = !!(r && r.ok); repOrdre = 0; repMsg = ok ? '' : 'Rate : refais'; if (!ok) vibrer(600)
        if (ok && o === 'val') repVal = null
        this.majReps(); this.repTic()
      })
    },
    majReps() {
      if (!w.rN || !rep || !repR) return
      const R = repR, nb = (v) => v === null || v === undefined || v < 0 ? '--' : String(v)
      ecrire(w.rT, String(R.exo || 'Muscu').slice(0, 20)); ecrire(w.rS, 'Serie ' + (R.no || 1) + (R.sp ? '/' + R.sp : '') + (R.tot ? ' . total ' + R.tot : ''))
      if (R.ph === 'valide') { ecrire(w.rN, String(this.repValeur())); couleur(w.rN, 0xffd54f); ecrire(w.rA, 'Montre ' + nb(R.m) + ' . Ceint. ' + nb(R.c) + ' . App. ' + nb(R.t)) }
      else if (R.ph === 'serie') { ecrire(w.rN, String(R.m > 0 ? R.m : 0)); couleur(w.rN, 0xffffff); ecrire(w.rA, 'Ceinture ' + nb(R.c) + ' . Appuis ' + nb(R.t)) }
      else if (R.ph === 'repos') { ecrire(w.rN, duree(R.repos + (Date.now() - R.lu))); couleur(w.rN, R.cible && R.repos + (Date.now() - R.lu) >= R.cible ? 0x66bb6a : 0x9e9e9e); ecrire(w.rA, 'Repos' + (R.cible ? ' / ' + duree(R.cible) : '') + ' . fait ' + nb(R.v)) }
      else { ecrire(w.rN, '0'); couleur(w.rN, 0x9e9e9e); ecrire(w.rA, 'GO au debut de la serie') }
      ecrire(w.rI, repMsg || (koSuite >= 3 ? 'Telephone absent' : !tenAcc ? 'Capteurs refuses' : rep.nm === 0 ? 'Capteurs muets' : R.ph === 'serie' && rep.noir > 1000 ? 'Capteurs arretes ' + Math.round(rep.noir / 1000) + ' s' : rep.paquets.length > 3 ? 'Envoi en retard ' + rep.paquets.length : 'Capteurs OK'))
    },
    // l'etat recu du Journal pendant une seance de repetitions
    reps(r) {
      const R = r.reps, now = Date.now(); telF = null; R.lu = now
      if (rep && rep.debut !== R.debut) this.repArreter()
      if (!rep) { rep = MU.nouveau(R.debut); tenDemarrer(); tenEcran(true); vibrer(200); repVal = null; if (!repHor) repHor = setInterval(() => this.repTic(), 1000) }
      const avant = repR; repR = R
      const quoi = MU.suivre(rep, now, R); if (quoi) vibrer(quoi === 'debut' ? 150 : 400)
      if (!avant || avant.ph !== R.ph || avant.ser !== R.ser) { if (R.ph !== 'valide' || !avant || avant.ser !== R.ser) repVal = null; cleVue = ''; if (R.ph === 'serie' || R.ph === 'valide') cote = 'c' }
      if (avant && avant.ph === 'repos' && R.ph === 'repos' && R.cible && avant.repos < R.cible && R.repos >= R.cible) vibrer(700)
      this.dessiner('reps'); this.majReps()
      if (quoi === 'fin') this.repLive()
    },
    // toutes les secondes : etat du telephone, comptage (toutes les 2 s), resultat, puis les mesures brutes pendant le repos
    repTic() {
      if (!rep) return
      const now = Date.now(); this.demander()
      if (rep.actif) MU.paquet(rep, now, false)          // 2.4.0 : une fois par seconde, sans calcul
      this.repLive(); if (mode === 'reps') this.majReps()
    },
    repLive() {
      if (!rep || !rep.paquets.length || (repEnCours && Date.now() - repEnvoiMs < 6000)) return
      const p = rep.paquets[0]; repEnCours = true; const t0 = repEnvoiMs = Date.now()
      const fin = (ok) => { if (repEnvoiMs !== t0) return; repEnCours = false; if (ok && rep) { rep.paquets = rep.paquets.filter((x) => x !== p); if (rep.paquets.length) this.repLive() } }
      try { this.request({ method: 'reps', params: p }).then((r) => fin(!!(r && r.ok))).catch(() => fin(false)) } catch (e) { fin(false) }
    },
    repArreter() {
      if (!rep) return
      if (repHor) { try { clearInterval(repHor) } catch (e) {} repHor = null }
      if (rep.paquets.length) { repReste = repReste.concat(rep.paquets).slice(-400); this.repVider() }
      rep = null; repR = null; repOrdre = 0; repMsg = ''; repEnCours = false; tenArreter(); ecranNormal(); cleVue = ''; cote = 'c'
    },
    // les dernieres mesures brutes partent meme quand la seance est finie
    repVider() {
      if (!repReste.length || repVide) return
      const p = repReste[0]; repVide = true
      try { this.request({ method: 'reps', params: p }).then((r) => { repVide = false; if (r && r.ok) { repReste = repReste.filter((x) => x !== p); this.repVider() } }).catch(() => { repVide = false }) } catch (e) { repVide = false }
    },
    // ---------- 🎾 2.2.0 : tennis ----------
    ecranTennis() {
      const cel = (x, y, nom, c) => { T(x, y, 170, 28, 22, c, nom); return T(x, y + 26, 170, 70, 60, 0xffffff, '0') }
      w.tD = cel(68, 74, 'Coup droit', 0x81c784); w.tR = cel(242, 74, 'Revers', 0x64b5f6); w.tS = cel(68, 176, 'Service', 0xffd54f); w.tA = cel(242, 176, 'Autres', 0x9e9e9e)
      w.tT = T(70, 280, 340, 36, 26, 0xffffff, ''); w.tI = T(70, 316, 340, 28, 20, 0x9e9e9e, '')
      vue.push(createWidget(widget.BUTTON, { x: px(110), y: px(350), w: px(260), h: px(56), radius: px(28), normal_color: 0x37474f, press_color: 0x616161, text: tenVeilleChoix ? 'Ecran : s\'eteint' : 'Ecran : allume', text_size: px(26), click_func: () => { tenVeilleChoix = !tenVeilleChoix; garderJson('coupsVeille', tenVeilleChoix); if (ten) CO.pause(ten, Date.now(), tenVeilleChoix ? 2 : 3); tenEcran(); cleVue = ''; this.dessiner('tennis') } }))
    },
    majTennis() {
      if (!ten || !w.tD) return
      ecrire(w.tD, String(ten.tot.D)); ecrire(w.tR, String(ten.tot.R)); ecrire(w.tS, String(ten.tot.S)); ecrire(w.tA, String(ten.tot.A))
      ecrire(w.tT, 'Total ' + (ten.tot.D + ten.tot.R + ten.tot.S + ten.tot.A) + ' . ' + duree(Date.now() - ten.debut))
      ecrire(w.tI, tenCap.indexOf('g') < 0 ? 'Capteurs refuses par la montre' : ten.n === 0 && Date.now() - ten.debut > 5000 ? 'Capteurs muets' : ten.noir > 1000 ? 'Capteurs arretes ' + Math.round(ten.noir / 1000) + ' s' : ten.att.length > 2 ? ten.att.length + ' envois en attente' : 'Capteurs OK')
      couleur(w.tI, tenCap.indexOf('g') < 0 || ten.noir > 1000 ? 0xffb300 : 0x9e9e9e)
    },
    tennis(r) {
      actTel = 'tennis'; telF = null
      if (r.debut && r.debut !== seanceDebut) { seanceDebut = r.debut; bu = 0 }
      if (r.gourde && r.gourde !== gourde) gourde = r.gourde
      if (enr && enr.debut > r.debut - 600000) { enr = null; garderEnr() }                 // la seance Tennis est deja dans le Journal : pas de « sortie » en double
      if (ten && ten.seance !== r.debut) this.tenFin()
      if (!ten) {
        const g = lireJson('coupsT'), now = Date.now()
        if (g && g.seance === r.debut) ten = CO.reprendre(g, now, tenModele)
        else { ten = CO.nouveau(r.debut, now, tenModele, batterie()); if (g && g.att && g.att.length) { ten.att = g.att.slice(); this.tenFile(g.att) } }   // 2.4.1 : les coups d'avant restent gardes jusqu'a ce que le Journal les confirme
        tenDemarrer(); tenEcran(); vibrer(200); if (ten.k === 0) this.tenPaquet(false)
        try { this.request({ method: 'coups' }).then((x) => { if (x && x.modele && x.modele.ref) { tenModele = x.modele; garderJson('coupsModele', tenModele); if (ten && x.modele.src !== ten.re.m.src) ten.re.m = x.modele } }).catch(() => {}) } catch (e) {}
      }
      this.dessiner('tennis'); this.majTennis(); this.majPied()
    },
    tenFile(l) { l.forEach((p) => { if (!file.some((x) => x.id === p.id)) file.push(p) }) },
    // 2.4.1 : a l'ouverture, les coups d'une partie precedente partent tout de suite (avant : seulement au tennis suivant)
    tenReste() {
      if (ten) return
      const g = lireJson('coupsT'); if (!g || !g.att) return
      if (g.cours && g.cours.length) { CO.paquet(g, Date.now(), { bat: [g.bat0, null], veille: tenVeilleChoix, cap: g.cap || 'ag' }, false); garderJson('coupsT', CO.aGarder(g)) }
      this.tenFile(g.att)
    },
    // page cachee : appele par les mesures des capteurs, toutes les 10 s
    tenCache() { this.tenTic(); if (file.length) this.envoyer(); this.demander() },
    tenPaquet(fin) { if (ten) ten.cap = tenCap; if (ten) CO.paquet(ten, Date.now(), { bat: [ten.bat0, batterie()], veille: tenVeilleChoix, cap: tenCap }, fin) },
    tenTic() {
      if (!ten) return
      const now = Date.now()
      if (ten.cours.length >= 10 || now - ten.dPaquet >= 60000) { this.tenPaquet(false); garderJson('coupsT', CO.aGarder(ten)) }
      if (!tenVeilleChoix && nTour % 80 === 0) tenEcran()
      ten.att.slice(0, 3).forEach((p) => { if (!file.some((x) => x.id === p.id)) file.push(p) })
      if (mode === 'tennis') this.majTennis()
    },
    // la seance Tennis du telephone est finie : dernier paquet, capteurs arretes
    tenFin() {
      if (!ten) return
      this.tenPaquet(true); tenArreter(); ten.att.forEach((p) => { if (!file.some((x) => x.id === p.id)) file.push(p) })
      garderJson('coupsT', CO.aGarder(ten)); ten = null; tenDernier = Date.now(); garderJson('coupsFin', tenDernier); actTel = ''; vibrer(400); cleVue = ''; this.envoyer()
      ecranNormal()
    },
    ecranHaut() {
      w.encour = T(70, 80, 340, 150, 34, 0xffffff, '', true)
      w.resume = T(70, 232, 340, 40, 28, 0x9e9e9e, '')
      vue.push(createWidget(widget.BUTTON, { x: px(120), y: px(282), w: px(240), h: px(100), radius: px(30), normal_color: 0x2e7d32, press_color: 0x1b5e20, text: 'Annonce', text_size: px(40), click_func: () => this.annoncer() }))
      this.majEncourage()
    },
    ecranSensation() {
      SENS.forEach((x, i) => vue.push(createWidget(widget.BUTTON, { x: px(70), y: px(76 + i * 60), w: px(236), h: px(54), radius: px(20), normal_color: x[1], press_color: 0x212121, text: x[0], text_size: px(28), click_func: () => this.sentir(i) })))
      vue.push(createWidget(widget.BUTTON, { x: px(314), y: px(136), w: px(96), h: px(180), radius: px(30), normal_color: 0xb71c1c, press_color: 0x7f0000, text: 'Micro', text_size: px(28), click_func: () => this.dicter() }))
      w.sens = T(70, 378, 340, 30, 22, 0xbdbdbd, sensLib ? 'Note : ' + sensLib : '')
    },
    ecranManger() {
      const B = (y, t, col, f) => vue.push(createWidget(widget.BUTTON, { x: px(100), y: px(y), w: px(280), h: px(78), radius: px(28), normal_color: col, press_color: 0x212121, text: t, text_size: px(36), click_func: f }))
      B(66, 'Eau +5 cl', 0x1565c0, () => this.boire('eau'))
      B(150, 'Erable +5 cl', 0xb45f00, () => this.boire('erable'))
      B(234, 'Raisins +5', 0x6a1b9a, () => this.grignoter())
      vue.push(createWidget(widget.BUTTON, { x: px(150), y: px(320), w: px(180), h: px(54), radius: px(26), normal_color: 0x8e2424, press_color: 0x212121, text: 'Annuler', text_size: px(26), click_func: () => this.annulerPrise() }))
      w.bu = T(90, 378, 300, 30, 24, 0x90caf9, ''); this.direBu()
    },
    ecranBoire() {
      w.titre = T(60, 60, 360, 44, 32, 0xffffff, 'Boire')
      this.boutonsBoire(110, 196, 44)
    },
    boutonsBoire(y, h, taille) {
      const g = NOM_GOURDE[gourde] || 'Gourde'
      vue.push(createWidget(widget.BUTTON, { x: px(62), y: px(y), w: px(174), h: px(h), radius: px(24), normal_color: 0x1565c0, press_color: 0x0d47a1, text: 'Eau\n+5 cl', text_size: px(taille), click_func: () => this.boire('eau') }))
      vue.push(createWidget(widget.BUTTON, { x: px(244), y: px(y), w: px(174), h: px(h), radius: px(24), normal_color: 0xb45f00, press_color: 0x8a4800, text: g + '\n+5 cl', text_size: px(taille), click_func: () => this.boire('gourde') }))
      w.bu = T(90, y + h + 2, 300, 26, 22, 0x90caf9, 'Bu : 0 cl')
    },
    majPied() {
      const lien = lienKo && !lienOk ? 'Lien : ' + derniereErreur : 'Lien ' + lienOk + ' ok / ' + lienKo + ' rates . ' + dernierDelai + ' ms'
      ecrire(w.pied, lien + (file.length ? ' . ' + file.length + ' en attente' : '') + '\n' + sondeTxt())
      if (dernierPn) ecrire(w.depuis, 'depuis ' + duree(Date.now() - pnRecuMs))
    },

    // ---------- lien avec le Journal ----------
    demander() {
      if (enCours && Date.now() - demMs < 9000) return   // 2.4.1 : page cachee, le minuteur qui libere l'envoi est arrete aussi
      enCours = true; demMs = Date.now()
      const t0 = Date.now(), num = ++demN
      let fini = false, tard = false
      // 2.3.1 : au demarrage, on redemande plus vite ; une reponse tardive est gardee (Zepp met parfois plus de 5 s a se reveiller)
      setTimeout(() => { if (!fini) { tard = fini = true; enCours = false; lienKo++; derniereErreur = 'pas de reponse'; this.sansTel() } }, lienOk ? 5000 : 3000)
      try {
        this.request({ method: 'etat' })
          .then((r) => {
            if (fini && !tard) return
            if (tard) { tard = false; if (num < demVu || !r || r.ok === false) return; lienOk++; koSuite = 0; coupeMs = 0; this.majAttente(); if (!enCours) this.demander(); return }   // le lien marche : on redemande un etat frais
            demVu = num; fini = true; enCours = false; dernierDelai = Date.now() - t0
            if (!r || r.ok === false) { lienKo++; derniereErreur = (r && r.err) || 'reponse vide'; this.sansTel(); return }
            lienOk++; if (koSuite >= 2 && coupeMs) jaloner('telephone absent ' + Math.round((Date.now() - coupeMs) / 1000) + ' s'); koSuite = 0; coupeMs = 0
            this.afficher(r)
          })
          .catch((e) => { if (fini) return; fini = true; enCours = false; lienKo++; derniereErreur = 'Zepp : ' + ((e && e.message) || e); this.sansTel() })
      } catch (e) { fini = true; enCours = false; lienKo++; derniereErreur = 'request : ' + ((e && e.message) || e); this.sansTel() }
    },
    // 👻 téléphone injoignable 2 fois de suite : si la montre a un fantôme et une séance qui tourne, elle continue seule
    sansTel() {
      koSuite++
      if (koSuite === 2) coupeMs = Date.now()
      if (rep) { this.majReps(); this.majPied(); return }
      // 🚲 2.3.0 : au home-trainer, l'ecran velo reste (FC, watts, cadence et temps viennent de la montre)
      if (koSuite >= 2 && (mode === 'velo' || (mSec > 0 && Date.now() - htVuMs < 600000))) { telF = null; htVu = true; this.dessiner('velo'); ecrire(w.panneau, 'Telephone absent'); this.majPied(); return }
      if (koSuite >= 2) { telF = null; if (fantM && !ten && dehors() && !enTest() && !sessTest) { this.dessiner('fantome'); this.afficherFantome(null) }
        else if (!ten && mode === 'fantome' && !dehors()) this.dessiner('attente') }
      this.majAttente(); this.majPied()
    },
    afficher(r) {
      this.suivreTest(r.test || null)
      if (sessTest && !r.test && !r.seance) {
        telF = null; attTitre = 'Test fini'; attSous = 'Rien n\'est garde.\nRapport : Journal, ecran Amazfit'
        this.dessiner('attente'); ecrire(w.titre, attTitre); ecrire(w.sous, attSous); this.majPied(); return
      }
      if (r.seance && r.act === 'tennis' && !r.test) { this.tennis(r); return }
      if (ten) this.tenFin()
      if (r.reps && !r.test) { this.reps(r); return }
      if (rep) { this.repArreter(); vibrer(400) }
      if (r.fnon && fantM && String(fantM.ref) === String(r.fnon) && String(r.fref || '') !== String(r.fnon)) { fantM = null; mEtat = null; garderJson('fantome', null) }   // « Retirer » dans le Journal
      if (r.fref && (!fantM || fantM.ref !== r.fref)) this.chargerFantome(r.fref)
      else if (r.fref && fantM && fantM.ref === r.fref && confirmeRef !== r.fref) this.confirmer()   // deja en memoire : le dire au Journal
      if (!r.seance && htVuMs) { htVuMs = 0; garderJson('htVuMs', null) }
      if (!r.seance && fantM && dehors()) { telF = null; this.dessiner('fantome'); this.afficherFantome(null); this.majPied(); return }
      if (!r.seance) {
        if (htVu || (htSeanceMs && mSec > 0 && Date.now() - mSec * 1000 < htSeanceMs)) { attTitre = 'Velo'; attSous = 'La seance du telephone est finie' }
        else if (dehors()) { attTitre = 'Sortie montre'; attSous = 'Enregistree : ' + kmTxt(mD || 0) + (fantM ? '' : '\nPas de fantome') }
        else { attTitre = 'Telephone OK'; attSous = 'Demarre la seance sur le telephone' }
        this.dessiner('attente'); this.majAttente()
        this.majPied(); return
      }
      if (r.debut && r.debut !== seanceDebut) { seanceDebut = r.debut; bu = 0 }
      actTel = r.act || ''; if (r.ht) { htVu = true; htVuMs = Date.now(); if (htVuMs - htGardeMs > 30000) { htGardeMs = htVuMs; htSeanceMs = htVuMs; garderJson('htVuMs', htVuMs); garderJson('htSeanceMs', htSeanceMs) } }
      if (r.gourde && r.gourde !== gourde) { gourde = r.gourde; cleVue = '' }
      if (r.ht) { dernierHt = r.ht; this.dessiner('velo'); this.afficherVelo(r.ht) }
      else if (r.f || r.gps || (fantM && dehors())) { telF = r.f || null; if (r.f) telVuMs = Date.now(); this.dessiner('fantome'); this.afficherFantome(r.f || null) }
      else { this.dessiner('boire'); ecrire(w.titre, String(r.act || 'Seance')) }
      ecrire(w.bu, 'Bu : ' + bu / 10 + ' cl')
      this.majPied()
    },
    // 🧪 debut ou fin du test (dit par le Journal)
    suivreTest(t) {
      if (t && (!test || test.debut !== t.debut)) {
        test = { debut: t.debut, fin: t.fin }; garderTest(); bu = 0; raisins = 0; vibrer(300)
        if (enr && SO.pendantTest(test, enr.debut)) { enr = null; garderEnr() }            // les 1res secondes, avant de savoir que c'est un test
        else if (enr) { this.envoyerSortie(); enr = null; garderEnr() }                    // une vraie sortie tournait : elle part au Journal
        mEtat = null; sessTest = true; this.majTest()
      } else if (!t && test && test.fin > Date.now()) { test.fin = Date.now(); garderTest() }
    },
    majTest() { if (enTest()) { ecrire(w.tel, 'TEST . rien n\'est garde'); couleur(w.tel, 0xffb300) } },
    // ce que la montre a affiche apres un appui (pour le rapport du test)
    essai(q, ok, r, t0) {
      if (!enTest()) return
      const t = Date.now(); file.push({ id: 'ext-e-' + t + '-' + q, t, type: 'essai', test: true, q, ok: ok ? 1 : 0, r, ms: t - t0 }); this.envoyer()
    },
    noter(n) { if (enTest()) n.test = true; file.push(n) },
    afficherVelo(ht) {
      if (ht.pn) {
        if (ht.pn !== dernierPn || ht.pnT !== dernierPnT) {
          if (dernierPn !== null || dernierPnT !== 0) vibrer(/effort|sprint/i.test(ht.pn) ? 700 : 350)
          dernierPn = ht.pn; dernierPnT = ht.pnT; pnRecuMs = ht.pnT || Date.now()
        }
        ecrire(w.panneau, ht.pn)
      } else ecrire(w.panneau, ht.v ? 'Vitesse ' + ht.v : 'Pas de panneau')
      const b = []
      if (ht.w !== undefined && ht.w >= 0) b.push(ht.w + ' W')
      if (ht.cad !== undefined && ht.cad >= 0) b.push(ht.cad + ' tr')
      if (ht.v) b.push('V' + ht.v)
      if (ht.fc) b.push('FC ' + ht.fc)
      journalVu = b.join(' . ')
      // 1.3.0 : memes chiffres que le Journal (vitesse et distance du VTT virtuel) ; la distance est celle a taper si Zepp la demande a la fin
      if (ht.dv !== undefined) { ecrire(w.jkmh, ht.kmh !== undefined ? String(Number(ht.kmh).toFixed(1)).replace('.', ',') + ' km/h' : '--'); ecrire(w.jdist, kmTxt(ht.dv)) }
      ecrire(w.jw, b.join(' . '))
      if (ht.dv !== undefined) ecrire(w.journal, (ht.kmh !== undefined ? String(ht.kmh.toFixed ? ht.kmh.toFixed(1) : ht.kmh).replace('.', ',') + ' km/h . ' : '') + kmTxt(ht.dv) + (ht.w >= 0 ? ' . ' + ht.w + ' W' : ''))
      else ecrire(w.journal, 'Journal : ' + (b.length ? journalVu : 'KICKR muet'))
    },
    // f = fantôme du téléphone (ou null). En haut : celui de la montre s'il est calculé, sinon celui du téléphone.
    afficherFantome(f) {
      const m = mEtat
      const haut = m || f
      ecrire(w.source, m ? 'Fantome MONTRE' : f ? 'Fantome TELEPHONE' : 'Fantome')
      if (!haut) {
        ecrire(w.ecart, '--'); couleur(w.ecart, 0xffffff)
        ecrire(w.sous, fantM ? 'Fantome en memoire : ' + kmTxt(fantM.dist) : 'Pas de fantome')
        ecrire(w.prev, fantM ? 'Lance la seance sur la montre' : chargeMsg || 'Choisis-le sur le telephone'); couleur(w.prev, 0xffd54f)
        ecrire(w.tel, ''); ecrire(w.reste, ''); ecrire(w.limite, ''); ecrire(w.allure, '')
        journalVu = 'gps sans fantome'; return
      }
      const devant = haut.m >= 0
      if (!haut.fini) { const sg = devant ? 1 : -1; const change = fantSigne && sg !== fantSigne; if (change) vibrer(sg > 0 ? 200 : 600); fantSigne = sg
        if (change && cote !== 'b' && cote !== 'g' && cote !== 'c') { cote = 'c'; this.dessiner('fantome'); return } }
      ecrire(w.ecart, (devant ? '+' : '-') + Math.abs(haut.m) + ' m'); couleur(w.ecart, devant ? 0x66bb6a : 0xef5350)
      ecrire(w.sous, (devant ? 'devant' : 'derriere') + ' . ' + ecartTxt(haut.s).replace('+', '').replace('-', '')); couleur(w.sous, devant ? 0x66bb6a : 0xef5350)
      this.majEncourage()
      let limite = ''
      if (m && mArrivee) { ecrire(w.prev, 'Arrivee : ' + ecartTxt(m.s)); couleur(w.prev, m.s >= 0 ? 0x66bb6a : 0xef5350) }
      else if (haut.fini) { ecrire(w.prev, 'Fantome arrive'); couleur(w.prev, 0xffd54f) }
      else if (haut.prev) {
        ecrire(w.prev, 'Arrivee : ' + ecartTxt(haut.prev.e)); couleur(w.prev, haut.prev.e >= 0 ? 0x66bb6a : 0xef5350)
        limite = haut.prev.tenir > 0 ? 'Limite ' + allureTxt(haut.prev.tenir) : ''
      } else { ecrire(w.prev, 'Prevision dans 30 s'); couleur(w.prev, 0xffd54f) }
      // ligne de comparaison : l'autre source
      if (m) ecrire(w.tel, f ? 'Tel ' + (f.m >= 0 ? '+' : '-') + Math.abs(f.m) + ' m' : 'Tel absent')
      else ecrire(w.tel, fantM ? (mSec > 0 ? 'Montre : distance illisible' : 'Montre : seance pas lancee') : 'Montre : ' + (chargeMsg || 'fantome pas recu'))
      this.majTest()
      const reste = Math.max(0, (haut.total || 0) - (haut.d || 0))
      ecrire(w.reste, 'Reste ' + kmTxt(reste)); ecrire(w.limite, limite)
      ecrire(w.allure, mKmh > 0.5 ? 'Allure ' + allureTxt(3600 / mKmh) : '')
      journalVu = (f ? 'tel ' + f.m + ' m (' + (f.d || 0) + ' m en ' + (f.sec || 0) + ' s)' : 'tel absent') + (m ? ' . montre ' + m.m + ' m (' + m.d + ' m en ' + m.sec + ' s)' : '')
    },

    // ---------- 👻 fantôme 100 % montre ----------
    chargerFantome(ref) {
      if (chargeEnCours) return
      chargeEnCours = true; chargeMsg = 'telechargement...'
      let fini = false
      setTimeout(() => { if (!fini) { fini = true; chargeEnCours = false; chargeMsg = 'telechargement rate' } }, 10000)
      try {
        this.request({ method: 'fantome' })
          .then((F) => {
            if (fini) return
            fini = true; chargeEnCours = false
            if (!FM.valide(F)) { chargeMsg = 'fantome refuse : ' + ((F && F.err) || 'illisible'); return }
            fantM = { ref: F.ref, nom: F.nom, pas: F.pas, temps: F.temps, dist: F.dist, prof: F.prof }
            mHist = []; mArrivee = 0; mEtat = null; chargeMsg = ''
            try { const mm = memo(); if (mm) mm.setItem('fantome', JSON.stringify(fantM)) } catch (e) { chargeMsg = 'pas garde en memoire' }
            vibrer(120); this.confirmer()
          })
          .catch(() => { fini = true; chargeEnCours = false; chargeMsg = 'telechargement rate' })
      } catch (e) { fini = true; chargeEnCours = false; chargeMsg = 'telechargement rate' }
    },
    // 1.3.1 : dit au Journal que le fantome est garde dans la montre (bouton « ⌚ Recu ✅ »)
    confirmer() {
      if (!fantM) return
      confirmeRef = fantM.ref
      const t = Date.now(); file.push({ id: 'fantrecu-' + fantM.ref + '-' + t, t, type: 'fantRecu', ref: fantM.ref }); this.envoyer()
    },
    lireMontre() {
      const fn = acces && acces.getSportData
      if (typeof fn !== 'function') return
      const lire = (k, quoi) => {
        try { fn({ type: k }, (r) => { try { if (r && r.code === 0) { const o = (JSON.parse(r.data) || [])[0] || {}; quoi(o[k]) } } catch (e) {} }) } catch (e) {}
      }
      lire('duration', (v) => { const s = FM.lireDuree(v); if (s !== null) { if (mSec !== null && s + 5 < mSec) { mHist = []; mArrivee = 0; fantSigne = 0; affin = {}; sessTest = false; this.finirSortie() } else if (enr && enr.dern && s + 5 < enr.dern.s) this.finirSortie(); mSec = s } })
      lire('speed', (v) => { const k = parseFloat(String(v === undefined ? '' : v).replace(',', '.')); if (k >= 0) mKmh = imperial() ? k * 1.609344 : k })
      lire('distance', (v) => {
        const d = FM.lireDistance(v, imperial()); if (d === null) return
        mD = SO.affiner(affin, d, mKmh, Date.now(), imperial()); mLuMs = Date.now()
        this.enregistrer(); this.calculMontre()
      })
    },
    // la sortie de la montre : une lecture de plus (trous combles en ligne droite)
    enregistrer() {
      if (!(mSec > 0) || mD === null || htVu || ten || rep || actTel === 'tennis' || Date.now() - mSec * 1000 < tenDernier || enTest() || seanceDeTest(mSec)) return
      if (enr && enr.dern && mSec + 5 < enr.dern.s) { this.envoyerSortie(); enr = null }   // nouvelle seance sur la montre : l'ancienne sortie part, on repart a zero
      if (!enr) enr = SO.nouvelle(Math.round((Date.now() - mSec * 1000) / 1000) * 1000)
      SO.ajouter(enr, mSec, mD, fcMontre())
      if (++nEnr % 10 === 0) garderEnr()                                    // gardee toutes les 30 s environ
    },
    calculMontre() {
      if (!fantM || !(mSec > 0) || mD === null || enTest() || seanceDeTest(mSec)) { mEtat = null; return }
      const last = mHist[mHist.length - 1]
      if (!last || mSec > last.s) { mHist.push({ s: mSec, d: mD }); if (mHist.length > 40) mHist.shift() }
      if (!mArrivee && mD >= fantM.dist) mArrivee = mSec
      mEtat = mArrivee ? FM.etat(fantM, mArrivee, fantM.dist, []) : FM.etat(fantM, mSec, mD, mHist)
      if (mode === 'fantome') this.afficherFantome(telF)
    },

    // ---------- boisson ----------
    boire(k) {
      vibrer(80)
      const t = Date.now()
      prise = { id: 'ext-' + t, t, type: 'boisson', k, ml: GORGEE }; this.noter(prise)
      bu += GORGEE
      this.direBu()
      ecranMs = Date.now()
      this.envoyer()
    },
    grignoter() {
      vibrer(80); raisins += 5; ecranMs = Date.now()
      const t = Date.now(); prise = { id: 'ext-r-' + t, t, type: 'ravito', k: 'raisins', q: 2.5, n: 5 }; this.noter(prise)
      this.direBu()
      this.envoyer()
    },
    direBu() { ecrire(w.bu, 'Bu ' + bu / 10 + ' cl' + (raisins ? ' . ' + raisins + ' raisin' + (raisins > 1 ? 's' : '') : '')) },
    /** Retire la derniere prise : pas encore partie = enlevee ici ; sinon le telephone la retire. */
    annulerPrise() {
      const n = prise; if (!n) return
      prise = null; vibrer(80); ecranMs = Date.now(); if (n.type === 'ravito') raisins = Math.max(0, raisins - n.n); else bu = Math.max(0, bu - n.ml)
      if (!envoiEnCours && file.some((x) => x.id === n.id)) file = file.filter((x) => x.id !== n.id)
      else this.noter({ id: 'ext-a-' + n.t, t: Date.now(), type: 'annuler', ref: n.t, k: n.type })
      this.direBu(); this.envoyer()
    },
    sentir(i) {
      vibrer(80); sensLib = SENS[i][0]
      const t = Date.now(); this.noter({ id: 'ext-s-' + t, t, type: 'sensation', v: i + 1, lib: sensLib })
      ecrire(w.sens, 'Note : ' + sensLib); this.envoyer()
    },
    dicter() {
      if (Date.now() - actionMs < 8000) return                       // un appui a la fois : on attend la reponse du telephone
      const t0 = actionMs = Date.now()
      vibrer(120); ecrire(w.sens, 'J\'ouvre le micro...')
      this.action('note', '', (r) => {
        actionMs = 0; const ok = !!(r && r.ok), t = ok ? 'Parle. Finis par « termine »' : 'Rate : ' + ((r && r.err) || 'pas de reponse')
        vibrer(ok ? 120 : 600); ecrire(w.sens, t); this.essai('micro', ok, t, t0)
      })
    },
    action(a, t, fin) {
      try {
        this.request({ method: 'action', params: { a, t } })
          .then((r) => { if (fin) fin(r) })
          .catch(() => { if (fin) fin({ ok: false, err: 'pas de reponse' }) })
      } catch (e) { if (fin) fin({ ok: false, err: 'request' }) }
    },
    // le recap lu par le telephone (musique en pause pendant la phrase)
    recapTxt() {
      if (mode === 'tennis' && ten) { const t = ten.tot; return t.D + ' coups droits, ' + t.R + ' revers, ' + t.S + ' services.' }
      if (mode === 'velo' && dernierHt) { const h = dernierHt; return (h.kmh !== undefined ? Math.round(h.kmh) + ' kilometres heure. ' : '') + (h.dv !== undefined ? (h.dv / 1000).toFixed(1).replace('.', ',') + ' kilometres. ' : '') + (h.w >= 0 ? h.w + ' watts. ' : '') + (h.fc ? 'Coeur ' + h.fc + '.' : '') }
      const e = mEtat || telF
      if (!e) return mD ? (mD / 1000).toFixed(2).replace('.', ',') + ' kilometres.' : 'Pas encore de mesure.'
      const mm = (sec) => { const v = Math.abs(Math.round(sec)), n = Math.floor(v / 60); return v >= 60 ? n + (n > 1 ? ' minutes ' : ' minute ') + (v % 60 ? v % 60 : '') : v + ' secondes' }
      let t = Math.abs(e.m) + ' metres ' + (e.m >= 0 ? 'devant' : 'derriere') + ', soit ' + mm(e.s) + '. '
      if (e.prev) t += 'Arrivee prevue ' + mm(e.prev.e) + (e.prev.e >= 0 ? " d'avance. " : ' de retard. ') + (e.prev.tenir > 0 ? 'Allure limite ' + Math.floor(e.prev.tenir / 60) + ' ' + (e.prev.tenir % 60) + '.' : '')
      else if (e.fini) t += 'Fantome arrive.'
      return t
    },
    annoncer() {
      if (Date.now() - actionMs < 8000) return
      const t0 = actionMs = Date.now()
      vibrer(60); ecranMs = Date.now()
      ecrire(w.aide || w.resume, 'Annonce...')
      this.action('dire', this.recapTxt(), (r) => {
        actionMs = 0; const ok = !!(r && r.ok), t = ok ? 'Annonce faite' : 'Rate : ' + ((r && r.err) || 'telephone absent')
        if (!ok) vibrer(600)
        ecrire(w.aide || w.resume, t); this.essai('annonce', ok, t, t0)
      })
    },
    majEncourage() {
      if (!w.encour) return
      const e = mEtat || telF
      let t = 'Belle sortie, continue comme ca !'
      if (e) {
        if (e.fini) t = e.m >= 0 ? 'Fantome battu, bravo !' : 'Fantome arrive. Termine fort !'
        else if (e.m >= 0) t = e.prev && e.prev.e < 0 ? 'Devant, mais il revient. Garde ton rythme !' : 'Tu tiens le fantome. Garde ce rythme !'
        else t = e.m > -30 ? 'Il est tout pres. Accroche-toi !' : 'Respire, relance doucement. Chaque metre compte.'
      }
      ecrire(w.encour, t)
      ecrire(w.resume, e ? (e.m >= 0 ? '+' : '-') + Math.abs(e.m) + ' m . ' + kmTxt(e.d || mD || 0) : kmTxt(mD || 0))
    },
    envoyer() {
      if (!file.length || (envoiEnCours && Date.now() - envoiMs < 9000)) return
      envoiEnCours = true; envoiMs = Date.now()
      const iS = file.findIndex((n) => n.type === 'sortie' || n.type === 'coupL')
      const paquet = iS === 0 ? [file[0]] : file.slice(0, iS > 0 ? Math.min(iS, 20) : 20)   // une sortie (grosse) part seule
      let fini = false
      setTimeout(() => { if (!fini) { fini = true; envoiEnCours = false } }, 8000)
      try {
        this.request({ method: 'notes', params: { notes: paquet } })
          .then((r) => {
            if (fini) return
            fini = true; envoiEnCours = false
            const recus = (r && r.recus) || []
            file = file.filter((n) => recus.indexOf(n.id) < 0)
            if (recus.some((id) => String(id).indexOf('coupL-') === 0)) { if (ten) { if (CO.recu(ten, recus)) garderJson('coupsT', CO.aGarder(ten)) } else { const g = lireJson('coupsT'); if (g && g.att && CO.recu(g, recus)) garderJson('coupsT', g) } if (file.length) setTimeout(() => this.envoyer(), 50) }
            if (recus.some((id) => String(id).indexOf('sortie-') === 0)) { garderAttente(enAttente().filter((x) => recus.indexOf(x.id) < 0)); vibrer(150); musMsg = 'Sortie recue par le Journal' }
            this.majPied()
          })
          .catch(() => { fini = true; envoiEnCours = false })
      } catch (e) { fini = true; envoiEnCours = false }
    },
    envoyerSonde() {
      const fant = mode === 'fantome' ? ' . FANTOME montre ' + (mEtat ? mEtat.m + ' m / ' + mEtat.s + ' s, ' + Math.round(mD || 0) + ' m en ' + mSec + ' s' + (imperial() ? ' (miles)' : ' (km)') : fantM ? 'en memoire (' + fantM.dist + ' m) sans calcul' : 'aucun') + ' . tel ' + (telF ? telF.m + ' m, ' + (telF.d || 0) + ' m en ' + (telF.sec || 0) + ' s' : 'absent') : ''
      const sortieTxt = enr ? ' . sortie montre ' + enr.d.length + ' pts, ' + (enr.d[enr.d.length - 1] || 0) + ' m, FC ' + (enr.fc[enr.fc.length - 1] || 0) + ' (' + fcSource + ')' : ''
      const texte = 'ecran ' + mode + fant + sortieTxt + ' . lien ' + lienOk + ' ok / ' + lienKo + ' rates (' + dernierDelai + ' ms) . montre : ' + sondeTxt() + ' . Journal : ' + (journalVu || '-') + (dernierPn ? ' . panneau ' + dernierPn : '') + (bu ? ' . bu ' + bu / 10 + ' cl' : '') + (jal.length ? ' . coupures : ' + jal.join(', ') : '')
      const t = Date.now()
      this.noter({ id: 'sonde-' + t, t, type: 'sonde', texte })      // dans la file : renvoyé quand le lien revient
      if (file.length > 80) file.splice(0, file.length - 80)
      this.envoyer()
    },
  }),
)
