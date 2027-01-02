// ⌚ Mini-appli « Journal » 1.8.0 (02/01/2027) : TENNIS, MUSCU, FANTOME, BOIRE, sans lancer de sport Zepp (la COROS enregistre le sport).
//  - Tennis : comptage coup droit / revers / service, ecran TOUJOURS allume (1.0.1 : « s'eteint » mettait l'appli en pause, 1 coup compte sur 47) ; paquets « coupL » comme l'appli Coups et l'extension.
//    1.0.2 : accelerometre fige (le bras tourne, l'acceleration ne change plus) = capteur relance, et ecrit dans le rapport.
//    1.0.3 : combo, le bouton FIN devient SUIVANT quand un exercice s'enchaine sans repos.
//    1.1.0 : « Pas » pendant le tennis = apprentissage guide des deplacements (pas chasses, avant-arriere, sur place) ;
//    la montre donne les tops (note « coup », serie « pieds »), le telephone apprend avec la ceinture et le Pod 2 (N.deplApprendre).
//    1.2.0 : bouton « Tests » pendant le tennis. Terrain = trajets de longueur connue (Parti / Arrive) pour juger le Pod 2 ; Mes coups = 20 gestes
//    du meme coup avec de vraies balles, le telephone refait le modele (N.coupsApprendre) et la montre le relit.
//  - Muscu : le telephone commande la serie (GET /etat → reps), la montre envoie ses mesures, GO / FIN / -1 OK +1.
//  - Fantome : chiffres du telephone (GPS du Journal), donc telephone sur soi.
//    1.3.0 : footing, marche, course au salon = ecran allume du debut a la fin (meme methode que le tennis ; avant, « veille » eteignait
//    l'ecran apres 10 s et la montre fermait l'appli). Page quittee quand meme = elle se rouvre seule ; coupures notees (note « sonde »).
//    1.4.0 : ressenti au poignet. Muscu : difficulte de la serie apres OK, pendant le repos ; tennis : effort de la seance apres Fin.
//    Un appui = une note « ressenti », gardee dans la montre jusqu'a ce que le telephone confirme.
//    1.5.0 : page Tennis = total des coups en tres gros et cardio en direct (droits et revers restent enregistres). Cardio : ceinture H10 par le
//    telephone (fc, fcAge, fcMax dans /etat), sinon capteur de la montre, lance seulement quand la ceinture manque. Plus de 15 s = « - ».
//    1.6.0 : ecran allume, retour tout seul et coupures pour TOUS les sports (muscu, pompes et tennis aussi ; avant, la muscu s'eteignait
//    apres 10 minutes). Cause de chaque coupure, numero de version a l'accueil et dans le rapport, glissement du doigt ignore pendant un sport.
//    1.7.0 : tout ce que faisait « Noter » : eau 10/15/20 cl, favoris du carnet (Manger), poids et tension (Sante), score du tennis, cacahuetes.
//    1.8.0 : page « Jeu TV » pour le jeu Tennis TV : chaque coup part tout de suite, et « pret » quand le bras est a l'horizontale. Rien n'est garde.
//  - Boire : pendant un sport, eau, erable, raisins 5 par 5, cacahuetes 3 par 3 ; hors sport, eau 10/15/20 cl. Une prise peut etre annulee.
// Une seance lancee sur le telephone ouvre la bonne page toute seule (une fois). Textes sans accents (police de la montre).
// Les calculs sont dans utils/ : copies identiques de montre/velo-essai/utils (egalite testee par activite/tests/test-montre-journal.js).
import { BasePage } from '@zeppos/zml/base-page'
import * as geste from '@zos/interaction'
import { createWidget, deleteWidget, widget, prop, align, text_style } from '@zos/ui'
import { px } from '@zos/utils'
import * as affichage from '@zos/display'
import * as capteurs from '@zos/sensor'
import * as alarme from '@zos/alarm'
import { LocalStorage } from '@zos/storage'
import * as CO from '../../utils/coups'
import * as MU from '../../utils/muscu'
import * as SC from '../../utils/score'
import * as RE from '../../utils/reconnaitre'
import * as PR from '../../utils/pret'

const VERT = 0x2e7d32, GRIS = 0x37474f, ROUGE = 0xc62828, BLEU = 0x1565c0, ORANGE = 0xb45f00, VIOLET = 0x6a1b9a, BRUN = 0x795548, SARCELLE = 0x00695c
const REPRISE = 4 * 3600e3, GORGEE = 50

let ls = null
try { ls = new LocalStorage() } catch (e) { ls = null }
function lire(k, d) { try { const v = ls ? ls.getItem(k) : undefined; return v === undefined || v === null || v === '' ? d : JSON.parse(v) } catch (e) { return d } }
function ecrire(k, v) { try { if (ls) ls.setItem(k, JSON.stringify(v)) } catch (e) {} }

let page = null, ecran = 'accueil', retour = 'accueil', vue = [], w = {}, cle = ''
let minuteur = null, battu = 0, modele = lire('modele', null)
// lien avec le telephone
let demEnCours = false, demMs = 0, demNo = 0, ko = 0, vuTel = false, etat = null, autoVu = 0
let file = lire('file', []), coupsFile = lire('coupsFile', []), envoiEnCours = false, envoiMs = 0, envoiNo = 0, envoiApres = 0
// tennis
let ten = null, tenFinDem = 0, tenBilan = null, tenArretTel = 0, finPour = 0, tenGarde = 0
// muscu
let rep = null, R = null, repVal = null, repOrdre = 0, repMsg = '', repEnvoi = false, repEnvoiMs = 0, repReste = [], repOk = null, repDit = ''
// ressenti : memes choix que sur le telephone (N.DIFF et N.RESSENTI dans activite/noyau.js)
const DIFFS = ['Tres facile', 'Facile', 'Moyen', 'Difficile', 'Tres difficile'], EFFORTS = ['Tres facile', 'Facile', 'Moyen', 'Dur', 'A fond'], TEINTES = [0x2e7d32, 0x558b2f, 0x8a6d00, 0xb45f00, 0xc62828]
let choixMs = 0
// 🎮 jeu Tennis TV : { re, pr, der, n, dit, quand, att : messages a envoyer, enc, encMs, no, ko }
let jeu = null
// fantome, boisson
let signe = 0, dernierePrise = null, boireMs = 0
let acc = null, gyro = null
// cardio : cT = derniere mesure de la ceinture, mT = du capteur de la montre (heure de la montre)
const FC_VIEUX = 15000, FC_COUL = [0x8fb3e0, 0x6fd08a, 0xf0c54d, 0xff944a, 0xff6050]
let coeur = null, cV = 0, cT = 0, mV = 0, mT = 0, fcMax = 185
const VERSION = '1.8.0'
// seance suivie (« course » : tous les sports depuis 1.6.0) : { debut, act, vu : dernier mot du telephone, der : page vue vivante, pause, n, l : coupures }
const COURSES = ['footing', 'marche', 'salon'], COUPURE = 5000, PERDU = 30 * 60000
let toucheMs = 0      // dernier bouton de la montre touche
let course = null, courseArret = 0, courseGarde = 0, lumiereMs = 0

// 1.7.0, repris de « Noter » : favoris et mesures du carnet, score du tennis
const TROIS = 3000                       // 3 s pour changer la quantite, annuler ou dire comment le point est gagne
let pageFav = 0, sportBu = false, no = 0 // no : change quand il faut redessiner la meme page
let qte = null                           // { f, q, pas, ms } : quantite d'un favori
let fait = null                          // { n : note, lib, ms, apres } : page « Note » avec Annuler
let mes = null                           // { quoi, n, i, v, info } : poids ou tension
let match = null, pt = null              // match = { debut, sc, hist } ; pt = { q, t } : point qui attend son « comment »
function virgule(v) { return String(v).replace('.', ',') }
function nb1(v, court) { const t = (Math.round(Number(v) * 10) / 10).toFixed(1); return virgule(court ? t.replace('.0', '') : t) }

function t2(n) { return n < 10 ? '0' + n : '' + n }
function duree(ms) { const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' + t2(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + t2(s % 60) }
function batterie() { try { const v = new capteurs.Battery().getCurrent(); return v >= 0 && v <= 100 ? v : null } catch (e) { return null } }
function vibrer(ms) { try { const V = capteurs.Vibrator; if (!V) return; const v = new V(); v.start(); setTimeout(() => { try { v.stop() } catch (e) {} }, ms || 200) } catch (e) {} }
function jour() { const d = new Date(Date.now()); return d.getFullYear() + '-' + t2(d.getMonth() + 1) + '-' + t2(d.getDate()) }
function appel(nom, v) { try { if (affichage[nom]) affichage[nom](v) } catch (e) {} }
/** 'allume' : l'ecran reste allume ; 'veille' : il s'eteint, l'appli revient au lever du poignet ; '' : normal */
let ecranMode = ''
function lumiere(m) {
  ecranMode = m; lumiereMs = Date.now()
  appel('setWakeUpRelaunch', { relaunch: m === 'allume' || m === 'veille' })
  if (m === 'allume') { appel('setPageBrightTime', { brightTime: 21600000 }); appel('pauseDropWristScreenOff', { duration: 0 }); appel('pausePalmScreenOff', { duration: 0 }) }
  else { appel('setPageBrightTime', { brightTime: m === 'veille' ? 10000 : m === 'mesure' ? 120000 : 20000 }); appel('resetDropWristScreenOff'); appel('resetPalmScreenOff') }
}

/* ---------- ecran allume pendant la course, retour tout seul, coupures ---------- */
function heureS(t) { const d = new Date(t); return t2(d.getHours()) + ':' + t2(d.getMinutes()) + ':' + t2(d.getSeconds()) }
function courseEcrire(now) { courseGarde = now; ecrire('course', course) }
/** quoi : ce que la page a vu en partant ('p' en pause, 'f' fermee, 'b' bouton touche juste avant) ; vide = partie sans prevenir. */
const CAUSES = { p: 'ecran eteint ou alerte de la montre', f: 'page fermee par la montre', b: 'bouton de la montre touche', a: 'quittee depuis l\'accueil' }
function courseCoupure(de, a) { course.n++; if (course.l.length < 40) course.l.push([de, Math.round((a - de) / 1000), course.quoi || '']) }
function courseDepart(q) { course.quoi = Date.now() - toucheMs < 2500 ? 'b' : ecran === 'accueil' ? 'a' : q }
/** Une seance commence : on suit la page jusqu'a la fin. mini = lancee sur la montre, sans le telephone. */
function courseDebut(debut, act, mini) { const n = Date.now(); course = { debut, act, vu: n, der: n, pause: 0, quoi: '', n: 0, l: [] }; if (mini) course.mini = 1; courseArret = 0; courseEcrire(n) }
/** La page etait partie depuis « der » : une coupure de plus. */
function courseVivante(now) {
  const de = course.pause || course.der
  if (now - de >= COUPURE) courseCoupure(de, now)
  course.pause = 0; course.quoi = ''; course.der = now; courseEcrire(now)
}
function courseTexte(c) { return 'mini-appli Journal ' + VERSION + ' . ' + c.act + ' . ecran quitte : ' + (c.n ? c.n + ' fois (' + c.l.map((x) => heureS(x[0]) + ' pendant ' + x[1] + ' s, ' + (CAUSES[x[2]] || 'appli arretee net ou montre en veille')).join(' ; ') + ')' : 'jamais') }
/** Rouvre la page dans quelques secondes (seulement si une course tourne encore). */
function retourSeul() { try { const id = alarme.set({ url: 'page/home/index.page', delay: 5 }); if (id) ecrire('alarme', id) } catch (e) {} }
function retourAnnuler() { const id = lire('alarme', 0); if (!id) return; try { alarme.cancel(id) } catch (e) {} ecrire('alarme', 0) }

/* ---------- 👟 apprentissage des pas ---------- */
const PAS = [['Pas chasses', 'De cote, gauche puis droite'], ['Avant - arriere', 'Cours devant, puis recule'], ['Sur place', 'Petits pas, sans avancer']]
const PAS_MS = 20000, PAS_PAUSE = 5000
let pas = null, podVu = null          // pas = { dep, i, tops } ; podVu : le telephone recoit le Pod (null = pas encore demande)

/* ---------- 📐 test Terrain (codes : TERRAIN dans activite/noyau.js) et 🎾 mes vrais coups ---------- */
const TER = [['m', 'Marche', '1 tour du terrain\nsur la ligne du double'], ['c', 'Petite course', '1 tour du terrain\nsur la ligne du double'], ['l', 'Pas chasses', 'Ligne de fond (double)\n2 allers-retours'], ['x', 'Pas croises', 'Ligne de fond (double)\n2 allers-retours'],
  ['a', 'Avant - arriere', 'Fond > ligne de service\n4 allers-retours'], ['d', 'Departs rapides', 'Fond > ligne de service\n4 fois, stop aux lignes'], ['s', 'Sur place', 'Petits pas, 20 secondes']]
const TER_PAUSE = 3500, TER_SUR = 20000
const VRAIS = { D: ['vraidroit', 'Coups droits', 20], R: ['vrairevers', 'Revers', 20], S: ['vraiservice', 'Services', 10] }, VRAI_MIN = 8
let ter = null, terBilan = 0            // ter = { dep, i, top (0 = pas parti), fin, faits: [{ c, de, a }] }
let app = null, appBilan = null, modRelire = []       // app = { c, dep, l: [[t, pic, forme…]…] }

/* ---------- capteurs (tennis ou muscu) ---------- */
function surMesure() {
  const t = Date.now()
  let a = null, g = null
  try { a = acc ? acc.getCurrent() : null; g = gyro ? gyro.getCurrent() : null } catch (e) {}
  if (ten) { const x = CO.mesure(ten, t, a, g); if (x && ((pas && pas.dep) || ter)) { ten.tot[x.code]--; ten.cours.pop() } else if (x && app && app.l.length < VRAIS[app.c][2]) { app.l.push([Math.round(x.t), x.pic].concat(x.v)); vibrer(50) } }   // pendant l'apprentissage des pas, un geste du bras n'est pas un coup
  else if (rep) MU.mesure(rep, t, a, g)
  else if (jeu && page) page.jeuMesure(t, a, g)
  if (page && t - battu > 1500) page.battre()      // ecran eteint : si la montre arrete le minuteur, les mesures prennent le relais
}
function surAcc() { if (!gyro) surMesure() }
function capteursOui() {
  capteursNon()
  const haut = capteurs.FREQ_MODE_HIGH
  try { acc = new capteurs.Accelerometer(); acc.onChange(surAcc); if (haut !== undefined) acc.setFreqMode(haut); acc.start() } catch (e) { acc = null }
  try { gyro = new capteurs.Gyroscope(); gyro.onChange(surMesure); if (haut !== undefined) gyro.setFreqMode(haut); gyro.start() } catch (e) { gyro = null }
}
/** 1 = accelerometre seul, 2 = les deux capteurs */
function relancer(r) {
  if (r === 2) { capteursOui(); return }
  try { if (acc) { acc.offChange(surAcc); acc.stop() } } catch (e) {}
  try { acc = new capteurs.Accelerometer(); acc.onChange(surAcc); if (capteurs.FREQ_MODE_HIGH !== undefined) acc.setFreqMode(capteurs.FREQ_MODE_HIGH); acc.start() } catch (e) { acc = null }
}
function capteursNon() {
  try { if (gyro) { gyro.offChange(surMesure); gyro.stop() } } catch (e) {}
  try { if (acc) { acc.offChange(surAcc); acc.stop() } } catch (e) {}
  acc = gyro = null
}
/* ---------- cardio : le capteur de la montre ne fait que garder un nombre, rien n'est dessine ici (le comptage des coups passe avant) ---------- */
function surCoeur() { try { const v = coeur.getCurrent(); if (v > 30 && v < 230) { mV = v; mT = Date.now() } } catch (e) {} }
function coeurOui() { if (coeur) return; try { coeur = new capteurs.HeartRate(); coeur.onCurrentChange(surCoeur) } catch (e) { coeur = null } }
function coeurNon() { try { if (coeur) coeur.offCurrentChange(surCoeur) } catch (e) {} coeur = null; mV = mT = 0 }
/** { v, src } : la ceinture d'abord, sinon la montre ; v = 0 si rien depuis 15 s */
function cardio(now) { return cV && now - cT <= FC_VIEUX ? { v: cV, src: 'ceinture' } : mV && now - mT <= FC_VIEUX ? { v: mV, src: 'montre' } : { v: 0, src: '' } }
function fcCouleur(v) { const x = v / fcMax; return FC_COUL[x >= 0.9 ? 4 : x >= 0.8 ? 3 : x >= 0.7 ? 2 : x >= 0.6 ? 1 : 0] }
function cap() { return (acc ? 'a' : '-') + (gyro ? 'g' : '-') }

/* ---------- petits outils d'ecran ---------- */
function T(x, y, l, h, taille, c, texte, plis) { const o = { x: px(x), y: px(y), w: px(l), h: px(h), text: texte || '', text_size: px(taille), color: c, align_h: align.CENTER_H, align_v: align.CENTER_V }; if (plis) o.text_style = text_style.WRAP; const r = createWidget(widget.TEXT, o); vue.push(r); return r }
function B(x, y, l, h, taille, c, texte, f) { const r = createWidget(widget.BUTTON, { x: px(x), y: px(y), w: px(l), h: px(h), radius: px(Math.min(30, h / 2)), normal_color: c, press_color: 0x616161, text: texte, text_size: px(taille), click_func: f }); vue.push(r); return r }
function dire(x, t) { try { if (x) x.setProperty(prop.TEXT, t) } catch (e) {} }
function teinte(x, c) { try { if (x) x.setProperty(prop.COLOR, c) } catch (e) {} }
function somme(t) { return t.D + t.R + t.S + t.A }

Page(
  BasePage({
    build() {
      try {
        page = this; ecran = 'accueil'; cle = ''; retourAnnuler()
        try { geste.onKey({ callback: () => { toucheMs = Date.now(); return false } }) } catch (e) {}                                    // on note l'heure, le bouton marche comme d'habitude
        try { geste.onGesture({ callback: () => (!!course || !!jeu) && ecran !== 'accueil' }) } catch (e) {}      // pendant un sport, glisser le doigt (ou la manche) ne ferme plus la page
        const g = lire('ten', null); course = lire('course', null)
        if (g && Date.now() - g.der < REPRISE) { ten = CO.reprendre(g, Date.now(), modele); ten.enPause = false; if (course) courseVivante(Date.now()); capteursOui(); lumiere('allume'); ecran = 'tennis' }
        else {
          if (g) this.verser(g)
          if (course && Date.now() - course.vu >= PERDU) this.courseFin()
          if (course && course.act === 'tennis') this.courseFin()
          if (course) { courseVivante(Date.now()); autoVu = course.debut; ecran = course.act === 'muscu' ? 'muscu' : 'fantome'; lumiere('allume') } else lumiere('')
        }
        this.dessiner(); this.modele(); this.carnet()
        if (!minuteur) minuteur = setInterval(() => this.battre(), 1000)
        this.battre()
      } catch (e) { T(40, 120, 400, 240, 26, 0xff8080, 'Erreur : ' + ((e && e.message) || e), true) }
    },
    onResume() { if (ten && ten.enPause) CO.pause(ten, Date.now(), 0); if (course) { courseVivante(Date.now()); lumiere('allume') } this.battre() },
    onPause() { this.finirChoix(); if (ten) { CO.pause(ten, Date.now(), 1); this.garderTen() } if (course && !course.pause) { courseDepart('p'); course.pause = Date.now(); courseEcrire(course.pause) } },
    onDestroy() {
      if (minuteur) { clearInterval(minuteur); minuteur = null }
      this.testsSauver(); this.finirChoix(); jeu = null
      if (ten) { this.garderTen(); ten = null } pas = null
      if (rep) this.repFin()
      capteursNon(); coeurNon(); page = null
      if (ecranMode !== 'veille') lumiere('')          // en veille, l'appli doit revenir au lever du poignet
      if (course) { const now = Date.now(); if (!course.pause) { course.der = now; courseDepart('f') } else if (course.quoi === 'p') course.quoi = 'f'; courseEcrire(now); if (ecran !== 'accueil') { appel('setWakeUpRelaunch', { relaunch: true }); retourSeul() } }   // quittee depuis l'accueil : c'est voulu
    },

    /* une fois par seconde (minuteur, ou mesures des capteurs si le minuteur dort) */
    battre() {
      const now = Date.now(); battu = now
      if (course && !course.pause) {
        if (now - course.der >= COUPURE) courseVivante(now); else course.der = now
        if (now - courseGarde >= 5000) courseEcrire(now)
        if (now - lumiereMs >= 240000) lumiere('allume')
        if (ten) course.vu = now
        if (now - course.vu >= PERDU) this.courseFin()
      }
      if (ten) this.tenTic(now)
      if (pas) this.pasTic(now)
      if (ter) this.terTic(now)
      if (app && app.l.length >= VRAIS[app.c][2]) this.appFin()
      if (modRelire.length && now >= modRelire[0]) { modRelire.shift(); this.modele() }
      if (jeu) { this.jeuEnvoyer(now); if (now - lumiereMs >= 240000) lumiere('allume') }
      if (rep) { if (rep.actif) MU.paquet(rep, now, false); this.repLive() } else this.repVider()
      this.envoyer(now)
      if (now - demMs >= (rep ? 900 : 2900)) this.demander(now)
      if (qte && now - qte.ms >= TROIS) this.qteFin()
      if (pt && now - pt.ms >= TROIS) this.ptFin('')
      if (fait && now - fait.ms >= TROIS) this.faitFin()
      if (ecran === 'boire' && retour !== 'accueil' && now - boireMs > 10000) this.aller(retour)
      this.maj()
    },

    /* ---------- lien ---------- */
    modele() { try { this.request({ method: 'coups' }).then((r) => { if (r && r.modele && r.modele.ref) { modele = r.modele; ecrire('modele', modele); if (ten && ten.re.m.src !== modele.src) ten.re.m = modele } }).catch(() => {}) } catch (e) {} },
    demander(now) {
      if (demEnCours && now - demMs < 9000) return
      demEnCours = true; demMs = now; const no = ++demNo
      const rate = () => { if (no !== demNo) return; demEnCours = false; ko++; this.maj() }
      setTimeout(() => { if (demEnCours) rate() }, 6000)
      try { this.request({ method: 'etat' }).then((r) => { if (no < demNo) return; demEnCours = false; if (!r || r.ok === false) { ko++; this.maj(); return } ko = 0; vuTel = true; this.recevoir(r) }).catch(rate) } catch (e) { rate() }
    },
    recevoir(r) {
      if (r.test) return                                 // 🧪 Test montre : c'est pour la page dans le sport Zepp
      const now = Date.now(), tennis = !!r.seance && r.act === 'tennis'
      if (jeu && r.seance) this.jeuFin()                 // une vraie seance passe avant le jeu
      etat = r; if (r.reps) { r.reps.lu = now }
      if (r.fcMax > 100) fcMax = r.fcMax
      if (r.fc > 30 && r.fcAge >= 0) { cV = r.fc; cT = now - r.fcAge }
      // Tennis : la partie suit la seance du telephone
      if (tennis) {
        tenArretTel = 0
        if (ten && ten.seance && ten.seance !== r.debut) this.tenFin(false)
        if ((ecran === 'pas' && !pas || ecran === 'terrain' && (!ter || !ter.top)) && podVu !== true) this.podDemander()
        if (ten && !ten.seance) ten.seance = r.debut
        else if (!ten && finPour !== r.debut) { this.tenDebut(r.debut); if (!this.saisie()) this.aller('tennis') }
      } else if (ten && (ten.seance || r.reps) && ++tenArretTel >= 2) { this.tenFin(false); if (!r.reps) this.aller('effort') }   // 2 reponses de suite : la seance du telephone est vraiment finie
      if (r.reps && !ten) this.repSuivre(r.reps, now)
      else if (rep) { this.repFin(); vibrer(400); if (ecran === 'muscu') cle = '' }
      const f = !!(r.f || r.gps || COURSES.indexOf(r.act) >= 0) && !r.ht && !r.reps
      if (r.seance && (ten ? tennis : f || r.reps)) {
        courseArret = 0; if (course && course.mini) { course.debut = r.debut; course.mini = 0 }
        if (course && course.debut !== r.debut) this.courseFin()
        if (!course) { courseDebut(r.debut, r.reps ? 'muscu' : r.act || ''); cle = '' }
        course.vu = now
      } else if (course && !ten && ++courseArret >= 2) { const m = course.act === 'muscu'; this.courseFin(); if (!m) vibrer(400) }   // 2 reponses de suite, comme au tennis
      if (r.seance && r.debut !== autoVu && !ten && !this.saisie()) { if (r.reps) { autoVu = r.debut; this.aller('muscu') } else if (f) { autoVu = r.debut; signe = 0; this.aller('fantome') } }
      if (f && r.f && !r.f.fini) { const s = r.f.m >= 0 ? 1 : -1; if (signe && s !== signe) vibrer(s > 0 ? 200 : 600); signe = s }
      this.scoreSuivre(r)
      this.dessiner(); this.maj()
    },
    /** Seance finie : l'ecran redevient normal, les coupures partent dans le rapport. */
    courseFin() {
      const c = course; course = null; courseArret = 0; ecrire('course', null); retourAnnuler()
      if (c.pause) { const s = Math.round((Date.now() - c.pause) / 1000); if (s * 1000 >= COUPURE) { c.n++; c.l.push([c.pause, s, c.quoi]) } }
      file.push({ id: 'mj-e-' + c.debut, t: Date.now(), type: 'sonde', texte: courseTexte(c) }); ecrire('file', file)
      if (!ten && !rep) lumiere('')
      if (ecran === 'fantome') { ecran = 'accueil'; cle = '' }
    },
    // les coups et les autres notes partent separement (le telephone ne les range pas au meme endroit)
    envoyer(now) {
      if ((envoiEnCours && now - envoiMs < 9000) || now < envoiApres) return
      const p = file.length ? file.slice(0, 10) : ten && ten.att.length ? ten.att.slice(0, 1) : coupsFile.slice(0, 1)
      if (!p.length) return
      envoiEnCours = true; envoiMs = now; const no = ++envoiNo
      const rate = () => { if (no !== envoiNo) return; envoiEnCours = false; envoiApres = Date.now() + 4000 }
      try {
        this.request({ method: 'notes', params: { notes: p.map((x) => (x.type === 'ressenti' ? Object.assign({ env: now }, x) : x)) } }).then((r) => {
          const ids = (r && r.recus) || []
          if (ids.length) {                              // meme une reponse tardive compte : c'est bien arrive
            const n = file.length, c = coupsFile.length
            file = file.filter((x) => ids.indexOf(x.id) < 0); if (file.length !== n) ecrire('file', file)
            coupsFile = coupsFile.filter((x) => ids.indexOf(x.id) < 0); if (coupsFile.length !== c) ecrire('coupsFile', coupsFile)
            if (ten && CO.recu(ten, ids)) this.garderTen()
          }
          if (no !== envoiNo) return
          if (!ids.length) { rate(); return }
          envoiEnCours = false; this.maj(); this.envoyer(Date.now())
        }).catch(rate)
      } catch (e) { rate() }
    },
    enAttente() { return file.length + coupsFile.length + (ten ? ten.att.length : 0) },
    noter(n) { file.push(n); file = file.slice(-300); ecrire('file', file); this.envoyer(Date.now()) },

    /* ---------- ecrans ---------- */
    aller(e) { if (e === 'boire' && ecran !== 'boire') { if (ecran !== 'note') sportBu = false; retour = ecran; boireMs = Date.now(); dernierePrise = null } ecran = e; this.dessiner(); this.maj() },
    dessiner() {
      const c = [ecran, ecran === 'muscu' ? (rep && R ? R.ph + !!R.cb + this.repDemande() : 'non') : '', ecran === 'accueil' ? !!ten + '' + !!rep : '', ecran === 'boire' ? !!dernierePrise + '/' + this.boireSport() : '', no, ecran === 'pas' ? (pas ? pas.i : 'non') : '', ecran === 'terrain' ? (ter ? ter.i + '/' + !!ter.top + '/' + ter.faits.length : 'non') : '', ecran === 'coups' ? (app ? app.c : 'non') : ''].join('|')
      if (c === cle) return
      cle = c; vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; w = {}
      if (!ten && !rep) { const m = course || jeu ? 'allume' : ecran === 'fantome' ? 'veille' : ecran === 'mesure' ? 'mesure' : ''; if (m !== ecranMode) lumiere(m) }
      this['v_' + ecran]()
    },
    maj() { const f = this['m_' + ecran]; if (f && vue.length) f.call(this, Date.now()) },
    lien() { return ko >= 2 ? 'Telephone absent' : vuTel ? 'Telephone OK' : 'Je cherche le telephone' },

    v_accueil() {
      w.lien = T(90, 34, 300, 34, 26, 0x9e9e9e, ''); w.aide = T(80, 68, 320, 32, 22, 0x9e9e9e, '')
      B(62, 104, 172, 88, 32, VERT, ten ? 'Tennis\nen cours' : 'Tennis', () => this.versTennis()); B(246, 104, 172, 88, 32, ORANGE, 'Muscu', () => this.aller('muscu'))
      B(62, 198, 172, 88, 32, VIOLET, 'Fantome', () => this.aller('fantome')); B(246, 198, 172, 88, 32, BLEU, 'Boire', () => this.aller('boire'))
      B(62, 292, 172, 88, 32, BRUN, 'Manger', () => { pageFav = 0; this.carnet(); this.aller('manger') }); B(246, 292, 172, 88, 32, SARCELLE, 'Sante', () => { this.carnet(); this.aller('sante') })
      B(140, 386, 200, 46, 26, VERT, 'Jeu TV', () => this.jeuDebut())
      w.att = T(130, 433, 220, 22, 18, 0x9e9e9e, ''); T(165, 454, 150, 20, 16, 0x9e9e9e, 'Version ' + VERSION)
    },
    m_accueil() {
      dire(w.lien, this.lien()); teinte(w.lien, ko >= 2 ? 0xffb300 : vuTel ? 0x81c784 : 0x9e9e9e)
      dire(w.aide, ko >= 2 ? 'Ouvre Zepp et le Journal' : ''); const n = this.enAttente(); dire(w.att, n ? n + ' en attente' : '')
    },

    /* ---------- 🎮 jeu Tennis TV : rien n'est garde, un coup trop vieux est jete ---------- */
    jeuDebut() { if (ten || rep || course) { this.aller(ten ? 'tennis' : rep ? 'muscu' : 'fantome'); return } jeu = { re: RE.nouveau(modele), pr: PR.nouveau(), der: 0, n: 0, dit: '', quand: 0, att: [], enc: false, encMs: 0, no: 0, ko: 0 }; capteursOui(); this.aller('jeu') },
    jeuFin() { jeu = null; capteursNon(); if (ecran === 'jeu') this.aller('accueil') },
    jeuMesure(t, a, g) {
      if (t - jeu.der < 15) return
      jeu.der = t
      const c = RE.mesure(jeu.re, t, a, g)
      if (c) { jeu.n++; jeu.dit = { D: 'Coup droit', R: 'Revers', S: 'Service', A: 'Autre geste' }[c.code]; jeu.quand = t; jeu.att.push({ k: 'coup', t: c.t, c: c.code, pic: c.pic, sur: c.sur }) }
      const p = PR.mesure(jeu.pr, t, a, g)
      if (p) { jeu.dit = 'Pret'; jeu.quand = t; jeu.att.push({ k: 'pret', t }); vibrer(60) }
      if (c || p) { this.jeuEnvoyer(t); this.maj() }
    },
    jeuEnvoyer(now) {
      const j = jeu; j.att = j.att.filter((x) => now - x.t < 6000)
      if (!j.att.length || (j.enc && now - j.encMs < 3000)) return
      j.enc = true; j.encMs = now; const no = ++j.no, ev = j.att; j.att = []
      const fini = (bon) => { if (no !== j.no) return; j.enc = false; j.ko = bon ? 0 : j.ko + 1; if (jeu === j) { this.maj(); if (j.att.length) this.jeuEnvoyer(Date.now()) } }
      try { this.request({ method: 'jeu', params: { env: Date.now(), ev } }).then((r) => fini(!!(r && r.ok))).catch(() => fini(false)) } catch (e) { fini(false) }
    },
    v_jeu() {
      T(130, 40, 220, 40, 30, 0x9e9e9e, 'Jeu TV'); w.dit = T(40, 96, 400, 90, 52, 0xffffff, ''); w.nb = T(60, 190, 360, 50, 34, 0xffd54f, ''); w.info = T(60, 246, 360, 70, 24, 0x9e9e9e, '', true)
      B(140, 334, 200, 80, 34, 0x8e2424, 'Arreter', () => this.jeuFin())
    },
    m_jeu(now) {
      if (!jeu) return
      dire(w.dit, jeu.dit && now - jeu.quand < 4000 ? jeu.dit : 'Bras en place'); dire(w.nb, jeu.n + (jeu.n > 1 ? ' coups' : ' coup'))
      const mal = !gyro || !acc ? 'Capteurs refuses' : jeu.ko || ko >= 2 ? 'Telephone absent. Ouvre Zepp et le Journal' : ''
      dire(w.info, mal || 'Avant-bras a l\'horizontale, immobile, pour demarrer'); teinte(w.info, mal ? 0xffb300 : 0x9e9e9e)
    },

    /* ---------- 🎾 tennis ---------- */
    versTennis() { if (rep) { this.aller('muscu'); return } if (!ten) this.tenDebut(etat && etat.seance && etat.act === 'tennis' ? etat.debut : 0); this.aller('tennis') },
    tenDebut(seance) { ten = CO.nouveau(seance || 0, Date.now(), modele, batterie()); tenFinDem = 0; tenArretTel = 0; capteursOui(); if (course && course.debut !== seance) this.courseFin(); if (!course) courseDebut(seance || Date.now(), 'tennis', !seance); lumiere('allume'); vibrer(300); this.tenPaquet(false) },
    tenPaquet(fin) { CO.paquet(ten, Date.now(), { bat: [ten.bat0, batterie()], veille: false, cap: cap(), ext: 0, mini: 1 }, fin); this.garderTen() },
    garderTen() { if (ten) { tenGarde = Date.now(); ecrire('ten', CO.aGarder(ten)) } },
    // une partie finie ou trop vieille : ses coups partent quand le telephone repond
    verser(g) { if (g.cours && g.cours.length) CO.paquet(g, g.der, { bat: [g.bat0, null], veille: false, cap: 'ag', ext: 0, mini: 1 }, false); coupsFile = coupsFile.concat(CO.aGarder(g).att).slice(-200); ecrire('coupsFile', coupsFile); ecrire('ten', null) },
    tenTic(now) {
      if (tenFinDem && now - tenFinDem > 4000) tenFinDem = 0
      if (now - cT <= FC_VIEUX - 5000) { if (coeur) coeurNon() } else if (!coeur && now - ten.debut > 4000) coeurOui()      // ceinture absente depuis 10 s : capteur de la montre
      const rel = CO.aRelancer(ten, now); if (rel) relancer(rel)
      if (ten.cours.length >= 10 || now - ten.dPaquet >= 60000) this.tenPaquet(false)
      else if (ten.cours.length && now - tenGarde > 15000) this.garderTen()
      if (Math.floor((now - ten.debut) / 1000) % 240 === 0) lumiere('allume')
    },
    tenFin(main) {
      if (main) finPour = ten.seance || (etat && etat.seance && etat.act === 'tennis' ? etat.debut : 0)
      this.testsSauver(); pas = null; this.tenPaquet(true); capteursNon(); coeurNon(); tenBilan = { tot: Object.assign({}, ten.tot), ms: Date.now() - ten.debut, seance: ten.seance || finPour || 0, de: ten.debut }
      const g = ten; ten = null; this.verser(g); if (course) this.courseFin(); lumiere(''); vibrer(600); this.envoyer(Date.now())
    },
    v_tennis() {
      w.temps = T(130, 24, 220, 34, 26, 0x9e9e9e, '')
      w.tot = T(50, 54, 380, 138, 136, 0xffffff, '0'); w.nom = T(80, 190, 320, 30, 26, 0x9e9e9e, 'coups')
      w.fc = T(90, 222, 300, 90, 88, 0x9e9e9e, '-'); w.src = T(110, 310, 260, 26, 20, 0x9e9e9e, '')
      B(72, 340, 80, 68, 24, BLEU, 'Boire', () => this.aller('boire')); B(157, 340, 80, 68, 24, VERT, 'Score', () => this.aller('score')); B(242, 340, 80, 68, 24, GRIS, 'Tests', () => this.aller(ter ? 'terrain' : app ? 'coups' : pas ? 'pas' : 'tests'))
      B(327, 340, 80, 68, 26, 0x8e2424, 'Fin', () => { if (!ten) return; if (!tenFinDem) { tenFinDem = Date.now(); this.maj(); return } this.tenFin(true); this.aller('effort') })
      w.info = T(115, 416, 250, 28, 20, 0x9e9e9e, '')
    },
    m_tennis(now) {
      if (!ten) return
      dire(w.temps, duree(now - ten.debut)); dire(w.tot, String(somme(ten.tot)))
      dire(w.nom, tenFinDem ? 'Touche encore Fin' : 'coups'); teinte(w.nom, tenFinDem ? 0xffb300 : 0x9e9e9e)
      const c = cardio(now); dire(w.fc, c.v ? String(c.v) : '-'); teinte(w.fc, c.v ? fcCouleur(c.v) : 0x9e9e9e); dire(w.src, c.v ? 'Cardio . ' + c.src : 'Cardio : rien recu')
      const mal = !gyro ? 'Capteurs refuses' : ten.n === 0 && now - ten.debut > 5000 ? 'Capteurs muets' : now - ten.der > 5000 ? 'Capteurs arretes' : ten.fige ? 'Capteur relance' : ''
      dire(w.info, mal || (ko >= 2 ? 'Telephone absent, je garde' : ten.att.length > 2 ? ten.att.length + ' envois en attente' : ten.seance ? 'Lie au telephone' : 'Lance Tennis au tel.')); teinte(w.info, mal || !ten.seance ? 0xffb300 : 0x9e9e9e)
    },
    /* ---------- tests ---------- */
    v_tests() {
      T(130, 36, 220, 44, 34, 0xffffff, 'Tests')
      B(80, 92, 320, 84, 34, VERT, 'Terrain (Pod 2)', () => { podVu = null; this.podDemander(); this.aller('terrain') }); B(80, 186, 320, 84, 34, ORANGE, 'Mes coups', () => this.aller('coups'))
      B(80, 280, 320, 70, 28, VIOLET, 'Mes pas (court)', () => this.versPas()); B(150, 366, 180, 60, 26, GRIS, 'Retour', () => this.aller('tennis'))
    },
    // un test interrompu (seance finie, appli fermee) : ce qui est fait part quand meme
    testsSauver() { if (ter) this.terEnvoyer(); ter = null; if (app && app.l.length >= VRAI_MIN) this.appEnvoyer(); app = null },

    /* ---------- 📐 terrain ---------- */
    terPartir() { const n = Date.now(); if (!ten || !ten.seance) return; if (!ter) ter = { dep: n, i: 0, top: 0, fin: 0, faits: [] }; if (ter.fin && n - ter.fin < TER_PAUSE) return; ter.top = Math.max(1, n - ter.dep); vibrer(400); this.dessiner(); this.maj() },
    terArriver() { if (!ter || !ter.top) return; const n = Date.now(); ter.faits.push({ c: TER[ter.i][0], de: ter.top, a: n - ter.dep }); ter.top = 0; ter.fin = n; vibrer(200); this.terSuite() },
    terSuite() { ter.i++; if (ter.i >= TER.length) this.terStop(); else { this.dessiner(); this.maj() } },
    terRefaire() { if (!ter || ter.top) return; const d = ter.faits.pop(); if (d) ter.i = TER.findIndex((x) => x[0] === d.c); this.dessiner(); this.maj() },
    terPasser() { if (!ter) ter = { dep: Date.now(), i: 0, top: 0, fin: 0, faits: [] }; ter.top = 0; this.terSuite() },
    terStop() { const n = ter ? ter.faits.length : 0; if (n) this.terEnvoyer(); ter = null; terBilan = n; if (n) vibrer(900); this.aller(n ? 'terrainFini' : 'tennis'); this.envoyer(Date.now()) },
    terEnvoyer() { const f = ter.faits; if (!f.length) return; coupsFile.push({ id: 'terrain-' + ter.dep, t: ter.dep, type: 'coup', serie: 'terrain', k: 0, nk: 1, d: [], codes: f.map((x) => x.c).join(''), tops: f.map((x) => x.de), fins: f.map((x) => x.a), duree: f[f.length - 1].a, mini: 1 }); ecrire('coupsFile', coupsFile) },
    terTic(now) { if (ter.top && TER[ter.i][0] === 's' && now - ter.dep - ter.top >= TER_SUR) this.terArriver() },
    v_terrain() {
      const i = ter ? ter.i : 0, x = TER[i], va = !!(ter && ter.top)
      T(140, 26, 200, 34, 26, 0x9e9e9e, i + 1 + ' / ' + TER.length); T(40, 60, 400, 54, 42, 0xffd54f, x[1])
      if (va) { w.nb = T(90, 116, 300, 116, 96, 0xffffff, ''); if (x[0] !== 's') B(70, 238, 340, 104, 46, ROUGE, 'Arrive', () => this.terArriver()); else T(60, 260, 360, 40, 30, 0x81c784, 'Continue') }
      else { T(40, 116, 400, 80, 27, 0xffffff, x[2], true); w.info = T(50, 198, 380, 34, 25, 0x9e9e9e, ''); B(70, 238, 340, 104, 46, VERT, 'Parti', () => this.terPartir()) }
      if (!va && ter && ter.faits.length) B(84, 354, 96, 60, 22, GRIS, 'Refaire', () => this.terRefaire())
      if (!va) B(192, 354, 96, 60, 22, GRIS, 'Passer', () => this.terPasser())
      B(300, 354, 96, 60, 22, 0x8e2424, 'Arreter', () => this.terStop())
    },
    m_terrain(now) {
      if (ter && ter.top) { const e = now - ter.dep - ter.top; dire(w.nb, String(TER[ter.i][0] === 's' ? Math.max(0, Math.ceil((TER_SUR - e) / 1000)) : Math.floor(e / 1000))); return }
      const lie = ten && ten.seance, att = ter && ter.fin && now - ter.fin < TER_PAUSE
      dire(w.info, !lie ? 'Lance Tennis au telephone' : att ? 'Reste immobile' : podVu === null ? 'Je cherche le Pod...' : podVu ? 'Pod OK' : 'Pod absent'); teinte(w.info, lie && podVu && !att ? 0x81c784 : 0xffb300)
    },
    v_terrainFini() { T(90, 70, 300, 56, 40, 0x81c784, 'C\'est fini'); T(50, 140, 380, 130, 28, 0xffffff, terBilan + (terBilan > 1 ? ' exercices gardes.' : ' exercice garde.') + '\nLe resultat est dans le bilan,\nsur le telephone', true); B(130, 300, 220, 84, 36, VERT, 'OK', () => this.aller('tennis')) },

    /* ---------- 🎾 mes coups, avec de vraies balles ---------- */
    appPartir(c) { if (!ten) return; app = { c, dep: Date.now(), l: [] }; vibrer(400); this.dessiner(); this.maj() },
    appEnvoyer() {
      const s = VRAIS[app.c][0], l = app.l, nk = Math.ceil(l.length / 10)
      for (let k = 0; k < nk; k++) coupsFile.push({ id: s + '-' + app.dep + '-' + k, t: app.dep, type: 'coup', serie: s, k, nk, d: [].concat(...l.slice(k * 10, k * 10 + 10)), codes: app.c, mini: 1 })
      ecrire('coupsFile', coupsFile); const n = Date.now(); modRelire = [n + 20000, n + 45000, n + 90000]
    },
    appFin() { if (!app) return; const n = app.l.length, ok = n >= VRAI_MIN; if (ok) this.appEnvoyer(); appBilan = { c: app.c, n, ok }; app = null; vibrer(900); this.aller('coupsFini'); this.envoyer(Date.now()) },
    v_coups() {
      if (!app) {
        T(100, 34, 280, 40, 30, 0xffffff, 'Quel coup ?'); T(60, 74, 360, 60, 22, 0xcfd8dc, 'Vraies balles, un seul\ntype de coup a la fois', true)
        B(80, 138, 320, 68, 32, VERT, '20 coups droits', () => this.appPartir('D')); B(80, 214, 320, 68, 32, BLEU, '20 revers', () => this.appPartir('R')); B(80, 290, 320, 68, 32, ORANGE, '10 services', () => this.appPartir('S')); B(150, 368, 180, 58, 26, GRIS, 'Retour', () => this.aller('tennis')); return
      }
      T(60, 40, 360, 48, 36, 0xffd54f, VRAIS[app.c][1]); w.nb = T(60, 92, 360, 130, 110, 0xffffff, ''); w.info = T(60, 222, 360, 34, 24, 0x9e9e9e, '')
      B(80, 266, 152, 80, 32, GRIS, '-1', () => { app.l.pop(); vibrer(40); this.maj() }); B(248, 266, 152, 80, 32, VERT, 'Fini', () => { if (app && app.l.length >= VRAI_MIN) this.appFin(); else this.maj() }); B(150, 358, 180, 62, 26, 0x8e2424, 'Arreter', () => { app = null; this.aller('tennis') })
    },
    m_coups() { if (!app) return; dire(w.nb, app.l.length + ' / ' + VRAIS[app.c][2]); dire(w.info, app.l.length < VRAI_MIN ? 'Au moins ' + VRAI_MIN : '-1 = geste en trop') },
    v_coupsFini() {
      const b = appBilan || { c: 'D', n: 0, ok: false }
      T(60, 60, 360, 56, 38, b.ok ? 0x81c784 : 0xffb300, VRAIS[b.c][1]); T(50, 122, 380, 110, 28, 0xffffff, b.n + ' gestes envoyes.\nLe tri se refait tout seul', true)
      B(80, 246, 320, 80, 34, ORANGE, 'Autre coup', () => this.aller('coups')); B(150, 342, 180, 70, 32, VERT, 'OK', () => this.aller('tennis'))
    },

    /* ---------- 👟 apprendre mes pas : 5 s pour se placer, puis 20 s de chaque ; il suffit de le faire une fois ---------- */
    versPas() { podVu = null; if (!pas) this.podDemander(); this.aller('pas') },
    podDemander() { try { this.request({ method: 'coups' }).then((r) => { podVu = !!(r && r.ok && r.seance && r.pod); this.maj() }).catch(() => { podVu = false; this.maj() }) } catch (e) { podVu = false } },
    pasPartir() { if (!ten || !ten.seance) return; pas = { dep: Date.now(), i: -1, tops: [], actif: false }; vibrer(100); this.dessiner(); this.maj() },
    pasTic(now) {
      const t = now - pas.dep, i = Math.floor(t / (PAS_MS + PAS_PAUSE)), actif = t - i * (PAS_MS + PAS_PAUSE) >= PAS_PAUSE
      if (i >= PAS.length) { this.pasFin(); return }
      if (actif && !pas.actif) { pas.tops[i] = t; vibrer(500) } else if (!actif && pas.actif) vibrer(150)
      pas.actif = actif; if (i !== pas.i) { pas.i = i; this.dessiner() }
    },
    pasFin() {
      const p = pas; pas = null; vibrer(900)
      const tops = PAS.map((x, i) => (p.tops[i] === undefined ? PAS_PAUSE + i * (PAS_MS + PAS_PAUSE) : p.tops[i]))
      coupsFile.push({ id: 'pieds-' + p.dep, t: p.dep, type: 'coup', serie: 'pieds', k: 0, nk: 1, d: [], ms: PAS_MS, duree: PAS.length * (PAS_MS + PAS_PAUSE), n: 0, tops, codes: '123', etapes: ['Pas chasses', 'Avant-arriere', 'Sur place'], mini: 1 }); ecrire('coupsFile', coupsFile)
      if (ecran === 'pas') this.aller('pasFini'); this.envoyer(Date.now())
    },
    v_pas() {
      if (!pas) {
        T(100, 44, 280, 40, 28, 0xffffff, 'Apprendre mes pas'); T(50, 92, 380, 130, 26, 0xcfd8dc, '3 x 20 secondes\nPod au pied, ceinture mise\nFais de la place', true)
        w.info = T(60, 226, 360, 34, 26, 0x9e9e9e, ''); B(90, 270, 300, 84, 38, VERT, 'Partir', () => this.pasPartir()); B(150, 366, 180, 60, 26, GRIS, 'Retour', () => this.aller('tennis')); return
      }
      const x = PAS[Math.max(0, pas.i)]
      T(140, 34, 200, 34, 26, 0x9e9e9e, Math.max(0, pas.i) + 1 + ' / ' + PAS.length); T(40, 74, 400, 56, 44, 0xffd54f, x[0]); T(40, 130, 400, 36, 25, 0xcfd8dc, x[1])
      w.nb = T(90, 168, 300, 130, 116, 0xffffff, ''); w.info = T(70, 300, 340, 40, 30, 0x9e9e9e, ''); B(150, 356, 180, 66, 28, 0x8e2424, 'Arreter', () => { pas = null; this.aller('tennis') })
    },
    m_pas(now) {
      if (!pas) { const lie = ten && ten.seance; dire(w.info, !lie ? 'Lance Tennis au telephone' : podVu === null ? 'Je cherche le Pod...' : podVu ? 'Pod OK' : 'Pod absent'); teinte(w.info, lie && podVu ? 0x81c784 : 0xffb300); return }
      const t = (now - pas.dep) % (PAS_MS + PAS_PAUSE); dire(w.nb, String(Math.ceil(((t < PAS_PAUSE ? PAS_PAUSE : PAS_PAUSE + PAS_MS) - t) / 1000))); teinte(w.nb, t < PAS_PAUSE ? 0xffd54f : 0x81c784); dire(w.info, t < PAS_PAUSE ? 'Place-toi' : 'Continue')
    },
    v_pasFini() { T(90, 70, 300, 56, 40, 0x81c784, 'C\'est fini'); T(50, 140, 380, 130, 28, 0xffffff, 'Continue ton tennis.\nLe resultat est dans le bilan,\nsur le telephone', true); B(130, 300, 220, 84, 36, VERT, 'OK', () => this.aller('tennis')) },

    /* ---------- ressenti : cinq gros boutons, un seul appui ---------- */
    choix(noms, passer, f) {
      choixMs = Date.now(); const sur = (g) => () => { if (Date.now() - choixMs < 500) return; g() }      // le doigt qui vient de toucher OK ne repond pas a la place
      noms.forEach((t, i) => B(i === 0 || i === 4 ? 76 : 50, 72 + i * 62, i === 0 || i === 4 ? 328 : 380, 56, 32, TEINTES[i], t, sur(() => f(i))))
      B(160, 386, 160, 48, 24, GRIS, 'Passer', sur(passer))
    },
    v_effort() {
      w.titre = T(110, 26, 260, 40, 27, 0xffd54f, 'Effort du tennis ?')
      this.choix(EFFORTS, () => this.aller('tennisFin'), (v) => {
        const b = tenBilan, n = Date.now(); vibrer(80)
        if (b) this.noter({ id: 'mj-r-' + n, t: n, type: 'ressenti', k: 'effort', v, debut: b.seance, de: b.de, fin: b.de + b.ms })
        this.aller('tennisFin')
      })
    },
    v_tennisFin() {
      const t = tenBilan ? tenBilan.tot : { D: 0, R: 0, S: 0, A: 0 }
      T(90, 44, 300, 50, 38, 0x81c784, 'Termine')
      T(50, 100, 380, 150, 30, 0xffffff, 'Coups droits ' + t.D + '\nRevers ' + t.R + '\nServices ' + t.S + ' . Autres ' + t.A, true)
      w.tot = T(70, 254, 340, 40, 30, 0xffd54f, 'Total ' + somme(t) + (tenBilan ? ' en ' + duree(tenBilan.ms) : '')); w.info = T(60, 296, 360, 32, 22, 0x9e9e9e, '')
      B(130, 342, 220, 76, 34, GRIS, 'OK', () => this.aller('accueil'))
    },
    m_tennisFin() { const n = coupsFile.length; dire(w.info, n ? 'Envoi en cours, reste ' + n : 'Tout est sur le telephone'); teinte(w.info, n ? 0xffb300 : 0x81c784) },

    /* ---------- 🏋️ muscu : le telephone commande la serie ---------- */
    repSuivre(r, now) {
      if (repOk && r.ph === 'valide' && r.ser === repOk && !r.cb) { r.ph = 'repos'; r.dd = 1 } else if (r.ph !== 'valide') repOk = null      // le telephone n'a pas encore range le OK
      if (rep && rep.debut !== r.debut) this.repFin()
      if (!rep) { rep = MU.nouveau(r.debut); R = null; repVal = null; capteursOui(); lumiere('allume'); vibrer(200) }
      const avant = R; R = r
      const quoi = MU.suivre(rep, now, r); if (quoi) vibrer(quoi === 'debut' ? 150 : 400)
      if (!avant || avant.ph !== r.ph || avant.ser !== r.ser) { if (r.ph !== 'valide' || !avant || avant.ser !== r.ser) repVal = null; if (ecran === 'boire' && r.ph === 'serie') { ecran = 'muscu' } }
      if (avant && avant.ph === 'repos' && r.ph === 'repos' && r.cible && avant.repos < r.cible && r.repos >= r.cible) vibrer(700)
      this.repLive()
    },
    repFin() { if (!rep) return; const n = Date.now(); if (rep.actif) MU.paquet(rep, n, true); repReste = repReste.concat(rep.paquets).slice(-400); rep = null; R = null; repOk = null; repOrdre = 0; repMsg = ''; repEnvoi = false; if (!ten) { capteursNon(); if (!course) lumiere('') } this.repVider() },
    repEnvoyer(p, bon) {
      if (repEnvoi && Date.now() - repEnvoiMs < 6000) return
      repEnvoi = true; const t0 = repEnvoiMs = Date.now()
      const fin = (ok) => { if (ok) bon(); if (repEnvoiMs !== t0) return; repEnvoi = false; if (ok) { if (rep) this.repLive(); else this.repVider() } }
      try { this.request({ method: 'reps', params: p }).then((x) => fin(!!(x && x.ok))).catch(() => fin(false)) } catch (e) { fin(false) }
    },
    repLive() { if (repReste.length) { this.repVider(); return } if (rep && rep.paquets.length) { const moi = rep, p = rep.paquets[0]; this.repEnvoyer(p, () => { moi.paquets = moi.paquets.filter((x) => x !== p); repReste = repReste.filter((x) => x !== p) }) } },
    repVider() { if (repReste.length) { const p = repReste[0]; this.repEnvoyer(p, () => { repReste = repReste.filter((x) => x !== p) }) } },
    repValeur() { return repVal !== null ? repVal : R ? R.v || 0 : 0 },
    repPm(d) { vibrer(40); repVal = Math.max(1, this.repValeur() + d); this.maj() },
    repDire(o, v) {
      const t0 = Date.now(); if (repOrdre && t0 - repOrdre < 2500) return
      repOrdre = t0; vibrer(80); repMsg = '...'; this.maj()
      const fin = (ok) => { if (repOrdre !== t0) return; repOrdre = 0; repMsg = ok ? '' : 'Rate : refais'; if (!ok) vibrer(600); else if (o === 'val') { repVal = null; if (R && R.ph === 'valide' && !R.cb) { repOk = R.ser; R = Object.assign({}, R, { ph: 'repos', v, dd: 1 }); this.dessiner() } } this.maj(); if (ok) { demEnCours = false; this.demander(Date.now()) } }
      try { this.request({ method: 'action', params: { a: 'reps', t: JSON.stringify({ o, v: v === undefined ? null : v, ser: R ? R.ser : 0, id: 'r' + t0 }) } }).then((r) => fin(!!(r && r.ok))).catch(() => fin(false)) } catch (e) { fin(false) }
    },
    /** La serie dont il faut demander la difficulte ('' = aucune) : pendant le repos, tant que ni la montre ni le telephone n'a repondu. */
    repDemande() { return R && R.ph === 'repos' && R.dd && R.ser && repDit !== rep.debut + '/' + R.ser ? R.ser : '' },
    v_muscu() {
      if (rep && R && this.repDemande()) {
        w.titre = T(110, 26, 260, 40, 27, 0xffd54f, '')
        const debut = rep.debut, ser = R.ser
        this.choix(DIFFS, () => { repDit = debut + '/' + ser; this.dessiner(); this.maj() }, (v) => { const n = Date.now(); repDit = debut + '/' + ser; vibrer(80); this.noter({ id: 'mj-r-' + n, t: n, type: 'ressenti', k: 'serie', v, debut, ser }); this.dessiner(); this.maj() })
        return
      }
      const bas = () => { B(100, 382, 134, 54, 26, BLEU, 'Boire', () => this.aller('boire')); B(246, 382, 134, 54, 26, GRIS, 'Accueil', () => this.aller('accueil')) }
      if (!rep || !R) { T(90, 70, 300, 50, 40, 0xffffff, 'Muscu'); T(50, 140, 380, 130, 30, 0xffd54f, 'Demarre Pompes ou Muscu\nsur le telephone', true); w.info = T(70, 290, 340, 34, 24, 0x9e9e9e, ''); bas(); return }
      w.exo = T(100, 20, 280, 36, 26, 0xffd54f, ''); w.serie = T(70, 56, 340, 32, 24, 0x9e9e9e, ''); w.nb = T(100, 88, 280, 118, 108, 0xffffff, '0'); w.sous = T(50, 206, 380, 34, 26, 0x80deea, '')
      if (R.ph === 'valide') { B(58, 246, 104, 100, 44, GRIS, '-1', () => this.repPm(-1)); B(172, 246, 136, 100, 44, VERT, 'OK', () => this.repDire('val', this.repValeur())); B(318, 246, 104, 100, 44, GRIS, '+1', () => this.repPm(1)) }
      else if (R.ph === 'serie') B(80, 246, 320, 100, 48, R.cb ? VERT : ROUGE, R.cb ? 'SUIVANT' : 'FIN', () => this.repDire('fin'))
      else if (R.ph === 'duree') T(60, 270, 360, 40, 26, 0x9e9e9e, 'Chrono sur le telephone')
      else B(80, 246, 320, 100, 48, VERT, 'GO', () => this.repDire('go'))
      w.info = T(70, 348, 340, 30, 22, 0x9e9e9e, ''); bas()
    },
    m_muscu(now) {
      if (!rep || !R) { dire(w.info, this.lien()); return }
      const nb = (v) => (v === null || v === undefined || v < 0 ? '--' : String(v)), repos = (R.repos || 0) + (now - R.lu)
      if (w.titre) { dire(w.titre, 'Repos ' + duree(repos) + (R.cible ? ' / ' + duree(R.cible) : '')); teinte(w.titre, R.cible && repos >= R.cible ? 0x66bb6a : 0xffd54f); return }
      dire(w.exo, String(R.exo || 'Muscu').slice(0, 20)); dire(w.serie, 'Serie ' + (R.no || 1) + (R.sp ? '/' + R.sp : '') + (R.tot ? ' . total ' + R.tot : ''))
      if (R.ph === 'valide') { dire(w.nb, String(this.repValeur())); teinte(w.nb, 0xffd54f); dire(w.sous, 'Montre ' + nb(R.m) + ' . Ceint. ' + nb(R.c) + ' . App. ' + nb(R.t)) }
      else if (R.ph === 'serie') { dire(w.nb, String(R.m > 0 ? R.m : 0)); teinte(w.nb, 0xffffff); dire(w.sous, R.cb ? 'Puis ' + String(R.cb).slice(0, 18) : 'Ceinture ' + nb(R.c) + ' . Appuis ' + nb(R.t)) }
      else if (R.ph === 'repos') { dire(w.nb, duree(repos)); teinte(w.nb, R.cible && repos >= R.cible ? 0x66bb6a : 0x9e9e9e); dire(w.sous, 'Repos' + (R.cible ? ' / ' + duree(R.cible) : '') + (R.cb ? ' . puis ' + String(R.cb).slice(0, 12) : ' . fait ' + nb(R.v))) }
      else { dire(w.nb, '0'); teinte(w.nb, 0x9e9e9e); dire(w.sous, 'GO au debut de la serie') }
      dire(w.info, repMsg || (ko >= 3 ? 'Telephone absent' : !acc ? 'Capteurs refuses' : rep.nm === 0 ? 'Capteurs muets' : rep.paquets.length > 3 ? 'Envoi en retard ' + rep.paquets.length : 'Capteurs OK'))
    },

    /* ---------- 👻 fantome : les chiffres viennent du telephone ---------- */
    v_fantome() {
      w.nom = T(110, 24, 260, 36, 24, 0x9e9e9e, 'Fantome'); w.ecart = T(40, 66, 400, 116, 92, 0xffffff, '--'); w.sous = T(40, 182, 400, 44, 32, 0xffffff, '')
      w.prev = T(40, 232, 400, 44, 32, 0xffd54f, ''); w.limite = T(40, 278, 400, 40, 30, 0xffffff, ''); w.reste = T(60, 320, 360, 36, 26, 0x9e9e9e, '')
      B(100, 366, 134, 62, 28, BLEU, 'Boire', () => this.aller('boire')); B(246, 366, 134, 62, 28, GRIS, 'Accueil', () => this.aller('accueil'))
    },
    m_fantome() {
      const f = etat && etat.seance && etat.f, abs = ko >= 2
      const ec = (s) => { const v = Math.round(Math.abs(s)); return v >= 60 ? Math.floor(v / 60) + ' min ' + t2(v % 60) : v + ' s' }
      const sal = etat && etat.seance && etat.salon
      if (sal && !abs) { /* course au salon : tours et distance du Pod */
        dire(w.ecart, String(sal.t)); teinte(w.ecart, 0xffffff); dire(w.sous, 'tours'); teinte(w.sous, 0xffffff)
        dire(w.prev, (sal.d / 1000).toFixed(2).replace('.', ',') + ' km'); teinte(w.prev, 0x66bb6a); dire(w.limite, sal.ok ? '' : 'Pod absent ou coupe'); dire(w.reste, ''); return
      }
      if (!f || abs) {
        dire(w.ecart, '--'); teinte(w.ecart, 0x9e9e9e); dire(w.limite, ''); dire(w.reste, '')
        dire(w.sous, abs ? 'Telephone absent' : etat && etat.seance && etat.gps ? 'Pas encore d\'ecart' : 'Demarre ta course'); teinte(w.sous, 0xffd54f)
        dire(w.prev, abs ? 'Garde-le sur toi' : etat && etat.seance && etat.gps ? '' : 'sur le telephone'); teinte(w.prev, 0xffd54f); return
      }
      const c = f.m >= 0 ? 0x66bb6a : 0xef5350
      dire(w.ecart, (f.m >= 0 ? '+' : '-') + Math.abs(f.m) + ' m'); teinte(w.ecart, c); dire(w.sous, (f.m >= 0 ? 'devant' : 'derriere') + ' . ' + ec(f.s)); teinte(w.sous, c)
      if (f.fini) { dire(w.prev, 'Fantome arrive'); teinte(w.prev, 0xffd54f) }
      else if (f.prev) { dire(w.prev, 'Arrivee : ' + (f.prev.e >= 0 ? '+' : '-') + ec(f.prev.e)); teinte(w.prev, f.prev.e >= 0 ? 0x66bb6a : 0xef5350) }
      else { dire(w.prev, 'Prevision bientot'); teinte(w.prev, 0xffd54f) }
      const l = f.prev && !f.fini ? Math.round(f.prev.tenir) : 0
      dire(w.limite, l > 0 && l < 3600 ? 'Limite ' + Math.floor(l / 60) + ':' + t2(l % 60) + ' /km' : ''); dire(w.reste, 'Reste ' + (Math.max(0, (f.total || 0) - (f.d || 0)) / 1000).toFixed(2).replace('.', ',') + ' km')
    },

    /* ---------- 💧 boire ---------- */
    buCle() { return etat && etat.seance && etat.debut ? 's' + etat.debut : jour() },
    bu() { const b = lire('bu', null), k = this.buCle(); return b && b.cle === k ? b : { cle: k, ml: 0, r: 0, c: 0 } },
    buPlus(n, s) { const b = this.bu(), c = n.k === 'cacahuetes' ? 'c' : 'r'; b.ml = Math.max(0, b.ml + s * (n.ml || 0)); b[c] = Math.max(0, (b[c] || 0) + s * (n.n || 0)); ecrire('bu', b) },
    prendre(n) {
      const t = Date.now(); vibrer(80); boireMs = t
      dernierePrise = Object.assign({ id: 'mj-' + t + '-' + n.k, t }, n); this.buPlus(n, 1); this.noter(dernierePrise); this.dessiner(); this.maj()
    },
    annuler() {
      const n = dernierePrise; if (!n) return
      dernierePrise = null; boireMs = Date.now(); vibrer(80); this.buPlus(n, -1)
      if (!envoiEnCours && file.some((x) => x.id === n.id)) { file = file.filter((x) => x.id !== n.id); ecrire('file', file) }        // pas encore partie
      else this.noter({ id: 'mj-a-' + n.t, t: Date.now(), type: 'annuler', ref: n.t, k: n.type })
      this.dessiner(); this.maj()
    },
    /** Un sport tourne (ou on l'a demande) : gorgees de la seance ; sinon, eau de la journee. */
    boireSport() { return !!(sportBu || course || ten || rep || (etat && etat.seance)) },
    v_boire() {
      w.bu = T(90, 26, 300, 36, 28, 0x90caf9, '')
      if (!this.boireSport()) {
        ;[100, 150, 200].forEach((ml, i) => B(48 + i * 132, 96, 120, 130, 34, BLEU, ml / 10 + ' cl', () => this.eau(ml)))
        B(90, 246, 300, 76, 28, GRIS, 'Pendant le sport', () => { sportBu = true; this.dessiner(); this.maj() })
        B(150, 340, 180, 70, 28, GRIS, 'Retour', () => this.aller(retour)); w.info = T(130, 418, 220, 28, 20, 0x9e9e9e, ''); return
      }
      B(62, 76, 172, 124, 32, BLEU, 'Eau\n+5 cl', () => this.prendre({ type: 'boisson', k: 'eau', ml: GORGEE })); B(246, 76, 172, 124, 32, ORANGE, 'Erable\n+5 cl', () => this.prendre({ type: 'boisson', k: 'erable', ml: GORGEE }))
      B(62, 210, 172, 124, 32, VIOLET, 'Raisins\n+5', () => this.prendre({ type: 'ravito', k: 'raisins', q: 2.5, n: 5 })); B(246, 210, 172, 124, 28, BRUN, 'Cacahuetes\n+3', () => this.prendre({ type: 'ravito', k: 'cacahuetes', q: 2.1, n: 3 }))
      if (dernierePrise) { B(90, 348, 146, 66, 26, 0x8e2424, 'Annuler', () => this.annuler()); B(244, 348, 146, 66, 26, GRIS, 'Retour', () => { dernierePrise = null; this.aller(retour) }) } else B(150, 348, 180, 66, 28, GRIS, 'Retour', () => this.aller(retour))
      w.info = T(130, 418, 220, 28, 20, 0x9e9e9e, '')
    },
    m_boire() {
      const b = this.bu(), e = lire('eauJour', {})
      dire(w.bu, this.boireSport() ? 'Bu ' + b.ml / 10 + ' cl' + (b.r ? ' . ' + b.r + ' raisin' + (b.r > 1 ? 's' : '') : '') + (b.c ? ' . ' + b.c + ' cac.' : '') : 'Eau notee ici : ' + (e.jour === jour() ? e.ml / 10 : 0) + ' cl')
      dire(w.info, file.length ? file.length + ' en attente' : dernierePrise ? 'Note !' : '')
    },

    /* ---------- 1.7.0 : ce que faisait la mini-appli « Noter » ---------- */
    saisie() { return ecran === 'mesure' || ecran === 'quantite' || ecran === 'note' },
    refaire() { no++; this.dessiner(); this.maj() },
    /** Favoris et dernieres mesures du carnet. Les mesures ne sont pas remplacees si une mesure de la montre est encore en route. */
    carnet() {
      try {
        this.request({ method: 'favoris' }).then((r) => {
          if (!r || r.ok === false) return
          if (r.mes && !file.some((x) => x.type === 'poids' || x.type === 'tension' || x.type === 'annuler')) ecrire('mes', r.mes)
          if (r.favs && r.favs.length) ecrire('favs', r.favs)
          if (ecran === 'manger' || ecran === 'sante') this.refaire()
        }).catch(() => {})
      } catch (e) {}
    },
    /** La page part : ce qui attendait un dernier appui est note tel quel, rien n'est perdu. */
    finirChoix() { [() => qte && this.qteFin(), () => pt && this.ptFin(''), () => fait && this.faitFin()].forEach((f) => { try { f() } catch (e) {} }) },
    /** Note, puis page « Annuler » pendant 3 s ; ensuite on va a « apres ». */
    noterPage(n, lib, apres, avant) {
      const t = Date.now(), x = Object.assign({ id: 'mj-' + t + '-' + Math.floor(Math.random() * 1000), t }, n)
      vibrer(80); if (n.type === 'eau') this.eauPlus(n.ml); fait = { n: x, lib, ms: t, apres, avant }; this.noter(x); ecran = 'note'; this.refaire()
    },
    faitFin() { const f = fait; fait = null; if (f && ecran === 'note') f.apres() },
    faitAnnuler() {
      const f = fait; if (!f) return
      fait = null; vibrer(80); const n = f.n
      if (n.type === 'eau') this.eauPlus(-n.ml)
      if (f.avant) f.avant()
      if (!envoiEnCours && file.some((x) => x.id === n.id)) { file = file.filter((x) => x.id !== n.id); ecrire('file', file) }        // pas encore partie
      else this.noter(Object.assign({ id: 'mj-a-' + n.t, t: Date.now(), type: 'annuler', ref: n.t, k: n.type }, n.type === 'poids' ? { kg: n.kg } : n.type === 'tension' ? { sys: n.sys, dia: n.dia } : {}))
      if (n.type !== 'tension') f.apres()
    },
    v_note() {
      T(60, 50, 360, 110, 34, 0xffffff, 'Note : ' + (fait ? fait.lib : ''), true)
      B(50, 175, 380, 160, 56, ROUGE, 'Annuler', () => this.faitAnnuler()); B(140, 356, 200, 70, 36, VERT, 'OK', () => this.faitFin())
    },
    // eau de la journee
    eauPlus(ml) { const e = lire('eauJour', {}), j = jour(); ecrire('eauJour', { jour: j, ml: Math.max(0, (e.jour === j ? e.ml : 0) + ml) }) },
    eau(ml) { const ou = retour; this.noterPage({ type: 'eau', ml }, 'Eau ' + ml / 10 + ' cl', () => { this.aller('boire'); retour = ou }) },

    // favoris du carnet, 4 par page
    v_manger() {
      const F = lire('favs', []), n = Math.max(1, Math.ceil(F.length / 4)); if (pageFav >= n) pageFav = 0
      T(90, 34, 300, 36, 28, 0xbcaaa4, 'Manger'); w.info = T(90, 70, 300, 28, 20, 0x9e9e9e, '')
      if (!F.length) T(60, 130, 360, 160, 30, 0xffffff, 'Pas encore de favoris.\nOuvre le Journal\nsur le telephone', true)
      F.slice(pageFav * 4, pageFav * 4 + 4).forEach((f, i) => B(i % 2 ? 246 : 48, 106 + Math.floor(i / 2) * 118, 186, 108, 28, VERT, String(f.lib || f.nom).slice(0, 14), () => this.favori(f)))
      if (n > 1) { B(74, 346, 84, 62, 34, GRIS, '<', () => { pageFav = (pageFav + n - 1) % n; this.refaire() }); B(322, 346, 84, 62, 34, GRIS, '>', () => { pageFav = (pageFav + 1) % n; this.refaire() }) }
      B(166, 346, 148, 62, 28, GRIS, 'Retour', () => this.aller('accueil')); w.pages = T(180, 412, 120, 28, 20, 0x9e9e9e, n > 1 ? (pageFav + 1) + ' / ' + n : '')
    },
    m_manger() { dire(w.info, file.length ? file.length + ' en attente' : '') },
    favori(f) { const u = f.u || '', q = Number(f.q) || 1; qte = { f, q, base: q, pas: u === 'g' || u === 'ml' ? (q >= 100 ? 10 : 5) : q < 1 ? 0.25 : 0.5, ms: Date.now() }; this.aller('quantite') },
    qteTxt() { const u = qte.f.u || ''; return virgule(qte.q) + ' ' + (u === 'portion' ? 'portion' + (qte.q > 1 ? 's' : '') : u) },
    qtePlus(s) { if (!qte) return; qte.q = Math.max(qte.pas, Math.round((qte.q + s * qte.pas) * 100) / 100); qte.ms = Date.now(); this.maj() },
    qteFin() { const x = qte, f = x.f, lib = x.q === x.base && f.lib ? f.lib : f.nom + ' ' + this.qteTxt(); qte = null; this.noterPage({ type: 'fav', fid: f.id, nom: f.nom, q: x.q, lib }, lib, () => this.aller('manger')) },
    v_quantite() {
      T(50, 50, 380, 84, 34, 0xffffff, qte ? qte.f.nom : '', true); w.q = T(50, 145, 380, 80, 56, 0xffd54f, '')
      B(50, 240, 180, 110, 60, GRIS, '-', () => this.qtePlus(-1)); B(250, 240, 180, 110, 60, GRIS, '+', () => this.qtePlus(1)); B(140, 364, 200, 68, 36, VERT, 'OK', () => { if (qte) this.qteFin() })
    },
    m_quantite() { if (qte) dire(w.q, this.qteTxt()) },

    // poids et tension
    v_sante() {
      const M = lire('mes', {}), p = M.poids, t = M.tension
      T(90, 44, 300, 40, 30, 0x80cbc4, 'Sante')
      B(48, 106, 186, 200, 34, SARCELLE, 'Poids\n' + (p ? nb1(p.kg) + ' kg' : '--'), () => this.mesurer('poids', 1)); B(246, 106, 186, 200, 34, VIOLET, 'Tension\n' + (t ? t.sys + '/' + t.dia : '--'), () => this.mesurer('tension', 1))
      B(150, 334, 180, 70, 28, GRIS, 'Retour', () => this.aller('accueil'))
    },
    mesurer(quoi, n, info) {
      const M = lire('mes', {}), d = M[quoi] || (quoi === 'tension' ? { sys: 120, dia: 80, pouls: 0 } : { kg: 60 })
      mes = { quoi, n, i: 0, info: info || '', v: quoi === 'tension' ? [d.sys, d.dia, d.pouls || 0] : [d.kg] }; ecran = 'mesure'; this.refaire()
    },
    v_mesure() {
      if (!mes) return
      const E = mes, tens = E.quoi === 'tension', actif = (i) => (E.i === i ? BLEU : 0x263238)
      T(108, 38, 264, 46, 32, 0xffd54f, tens ? 'Tension ' + E.n + '/3' : 'Poids'); w.info = T(100, 392, 280, 44, 24, 0xcccccc, E.info)
      if (tens) ['Haut', 'Bas', 'Pouls'].forEach((l, i) => B(50 + i * 129, 92, 122, 110, 36, actif(i), l + '\n' + (E.v[i] || '--'), () => { E.i = i; this.refaire() }))
      else T(90, 92, 300, 110, 60, 0xffffff, nb1(E.v[0]) + ' kg')
      ;(tens ? [-10, -1, 1, 10] : [-1, -0.1, 0.1, 1]).forEach((k, j) => B(24 + j * 110, 212, 102, 92, 36, GRIS, (k > 0 ? '+' : '-') + nb1(Math.abs(k), true), () => this.changer(k)))
      B(58, 316, 174, 70, 30, GRIS, E.n > 1 ? 'Fini' : 'Retour', () => { mes = null; this.aller('sante') }); B(248, 316, 174, 70, 36, VERT, 'OK', () => this.validerMesure())
    },
    changer(k) {
      const E = mes; if (!E) return
      const b = (E.quoi === 'poids' ? [[25, 250]] : [[60, 260], [30, 160], [30, 220]])[E.i]
      const v = E.quoi === 'tension' && E.i === 2 && !E.v[2] ? 60 : Math.round((E.v[E.i] + k) * 10) / 10        // pouls vide : le 1er appui met 60
      E.v[E.i] = Math.min(b[1], Math.max(b[0], v)); this.refaire()
    },
    validerMesure() {
      const E = mes; if (!E) return
      const tens = E.quoi === 'tension', v = E.v
      if (tens && v[1] >= v[0]) { E.info = 'Bas plus petit que haut'; this.refaire(); return }
      const M = Object.assign({}, lire('mes', {})), val = tens ? { sys: v[0], dia: v[1], pouls: v[2] } : { kg: v[0] }, vieux = M[E.quoi] || null
      M[E.quoi] = val; ecrire('mes', M); mes = null
      const lib = tens ? v[0] + '/' + v[1] : nb1(v[0]) + ' kg', haute = tens && (v[0] >= 180 || v[1] >= 110)
      this.noterPage(Object.assign({ type: E.quoi }, val), lib, () => { if (tens && E.n < 3) this.mesurer('tension', E.n + 1, haute ? 'Tres haute : refais' : 'Note : ' + lib); else this.aller('sante') },
        () => { const A = Object.assign({}, lire('mes', {})); if (vieux) A[E.quoi] = vieux; else delete A[E.quoi]; ecrire('mes', A); if (tens) this.mesurer('tension', E.n, 'Annule : ' + lib) })
    },

    // score du tennis, point par point. Celui du telephone fait foi, sauf si des points de la montre sont encore en route.
    scoreCle() { return ten ? ten.seance || ten.debut : 0 },
    scoreLire() { const g = match || lire('match', null), k = this.scoreCle(); if (g && ten && (g.debut === k || g.debut === ten.debut)) { g.debut = k; return (match = g) } return (match = null) },
    scoreEcrire() { ecrire('match', match) },
    scoreSuivre(r) {
      if (!ten || !r.seance || r.act !== 'tennis') return
      this.scoreLire()
      if (pt || file.some((x) => x.type === 'pt' || x.type === 'ptx' || x.type === 'match')) return
      const s = r.score && r.score.match ? { sets: r.score.sets || [], cur: r.score.cur || [0, 0], pts: r.score.pts || [0, 0], stb: r.score.stb || 0 } : null
      if (JSON.stringify(s) === JSON.stringify(match && match.sc)) return
      match = s ? { debut: this.scoreCle(), sc: s, hist: [] } : null; this.scoreEcrire(); if (ecran === 'score') no++
    },
    v_score() {
      const m = this.scoreLire(), bas = () => B(246, 366, 134, 58, 26, GRIS, 'Retour', () => this.aller(ten ? 'tennis' : 'accueil'))
      if (!m) { T(60, 70, 360, 150, 28, 0xffffff, 'Pas de match en cours.\nCommence-le sur le telephone\n(noms) ou ici.', true); B(110, 240, 260, 90, 36, VERT, 'Commencer', () => this.matchDebut()); B(150, 360, 180, 62, 28, GRIS, 'Retour', () => this.aller(ten ? 'tennis' : 'accueil')); return }
      T(60, 48, 360, 44, 34, 0xffffff, SC.setsTexte(m.sc)); T(60, 94, 360, 90, 72, 0xffd54f, SC.ptsTexte(m.sc))
      B(40, 196, 196, 156, 40, VERT, 'Point\nmoi', () => this.point(0)); B(244, 196, 196, 156, 40, ROUGE, 'Point\nadv', () => this.point(1))
      B(100, 366, 134, 58, 26, GRIS, 'Annuler', () => this.pointAnnuler()); bas()
    },
    matchDebut() { if (!ten) return; const t = Date.now(); match = { debut: this.scoreCle(), sc: SC.scoreVide(), hist: [] }; this.scoreEcrire(); this.noter({ id: 'mj-m-' + t, t, type: 'match' }); this.refaire() },
    point(q) {
      const m = this.scoreLire(); if (!m || pt) return
      m.hist.push(JSON.stringify(m.sc)); m.hist = m.hist.slice(-30); SC.scorePoint(m.sc, q); this.scoreEcrire(); vibrer(50)
      pt = { q, t: Date.now(), ms: Date.now() }; ecran = 'point'; this.refaire()
    },
    /** comment : 'gagnant', 'faute', 'ace', 'df' ou '' (rien choisi en 3 s) */
    ptFin(c) { const p = pt; if (!p) return; pt = null; this.noter({ id: 'mj-p-' + p.t, t: p.t, type: 'pt', qui: p.q, c: c || '' }); if (ecran === 'point') this.aller('score') },
    v_point() {
      const q = pt ? pt.q : 0
      T(60, 40, 360, 50, 30, 0xffd54f, (q ? 'Point adv' : 'Point moi') + ' : comment ?')
      ;(q ? [['Gagnant adv', 'gagnant'], ['Ma faute', 'faute'], ['Ace adv', 'ace'], ['Ma double', 'df']] : [['Gagnant', 'gagnant'], ['Faute adv', 'faute'], ['Ace', 'ace'], ['Double adv', 'df']])
        .forEach((c, i) => B(i % 2 ? 244 : 40, 100 + Math.floor(i / 2) * 130, 196, 120, 32, GRIS, c[0], () => this.ptFin(c[1])))
      B(140, 364, 200, 62, 28, 0x616161, 'Autre', () => this.ptFin(''))
    },
    pointAnnuler() { const m = this.scoreLire(); if (!m || !m.hist.length) return; const t = Date.now(); m.sc = JSON.parse(m.hist.pop()); this.scoreEcrire(); this.noter({ id: 'mj-x-' + t, t, type: 'ptx' }); this.refaire() },
  }),
)
