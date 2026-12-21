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

const SONDES = ['distance', 'duration', 'speed', 'pace', 'cadence', 'heart_rate', 'power']   // les 2 dernières ne sont pas dans la doc
const NOMS = { distance: 'dist', duration: 'temps', speed: 'vit', pace: 'allure', cadence: 'cad', heart_rate: 'fc', power: 'W' }
const GORGEE = 50
const NOM_GOURDE = { erable: 'Erable', sucre: 'Sucre-sel', eau: 'Gourde' }

let vue = [], w = {}, mode = ''
let horloge = null, nTour = 0, enCours = false
let dernierPn = null, dernierPnT = 0, pnRecuMs = 0
let lienOk = 0, lienKo = 0, dernierDelai = 0, derniereErreur = ''
let sonde = {}, journalVu = ''
let fantSigne = 0, fantNom = ''
let seanceDebut = 0, bu = 0, gourde = 'eau'
let file = [], envoiEnCours = false
let koSuite = 0, telF = null, telVuMs = 0
let fantM = null, chargeEnCours = false, chargeMsg = ''     // 👻 fantôme gardé dans la montre
let mSec = null, mD = null, mHist = [], mArrivee = 0, mEtat = null, mLuMs = 0
let memoire = null
let confirmeRef = null
let affin = {}, mKmh = 0, enr = null, actTel = '', htVu = false, nEnr = 0, fcCapteur = null
function memo() { if (!memoire) { try { memoire = new LocalStorage() } catch (e) { memoire = null } } return memoire }
function imperial() { try { return getDistanceUnit() === DISTANCE_UNIT_IMPERIAL } catch (e) { return false } }
function chargerMemo() { try { const m = memo(); const t = m && m.getItem('fantome', ''); const F = t ? JSON.parse(t) : null; if (FM.valide(F)) fantM = F } catch (e) {} }
function fcMontre() { try { if (!fcCapteur && capteurs.HeartRate) fcCapteur = new capteurs.HeartRate(); const v = fcCapteur ? fcCapteur.getCurrent() : 0; return v > 30 && v < 230 ? v : 0 } catch (e) { return 0 } }
function garderEnr() { try { const m = memo(); if (m) m.setItem('enr', enr ? JSON.stringify(enr) : '') } catch (e) {} }
function lireEnr() { try { const m = memo(); const t = m && m.getItem('enr', ''); return t ? JSON.parse(t) : null } catch (e) { return null } }
function enAttente() { try { const m = memo(); const t = m && m.getItem('sorties', ''); return t ? JSON.parse(t) : [] } catch (e) { return [] } }
function garderAttente(l) { try { const m = memo(); if (m) m.setItem('sorties', JSON.stringify(l.slice(-5))) } catch (e) {} }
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
      chargerMemo()
      enr = lireEnr()                                                     // sortie en cours (page refermee puis rouverte)
      enAttente().forEach((n) => { if (!file.some((x) => x.id === n.id)) file.push(n) })   // sorties pas encore recues par le Journal
      this.dessiner('attente')
      sonder()
      this.lireMontre()
      this.demander()
      this.lancer()
    },
    onResume() { this.lancer(); this.demander() },
    onPause() { this.arreter() },
    onDestroy() { this.arreter(); this.finirSortie() },
    // fin de la seance de la montre : la sortie part au Journal (et reste gardee jusqu'a ce qu'il confirme)
    finirSortie() {
      if (!enr) return
      const n = htVu ? null : SO.note(enr, actTel, imperial() ? 'miles' : 'km')
      enr = null; garderEnr()
      if (!n) return
      const l = enAttente().filter((x) => x.id !== n.id); l.push(n); garderAttente(l)
      file.push(n); this.envoyer()
    },
    lancer() {
      if (horloge) return
      horloge = setInterval(() => {
        nTour++
        this.demander()
        if (file.length) this.envoyer()
        if (nTour % 4 === 0) sonder()                // toutes les 12 s
        this.lireMontre()                            // 👻 distance et temps de la montre (fantôme montre)
        if (nTour % (mode === 'fantome' ? 10 : 40) === 0) this.envoyerSonde()    // 30 s pendant un fantôme, sinon 2 min
        this.majPied()
      }, 3000)
    },
    arreter() { if (horloge) { try { clearInterval(horloge) } catch (e) {} horloge = null } },

    // ---------- écrans ----------
    vider() { vue.forEach((x) => { try { deleteWidget(x) } catch (e) {} }); vue = []; w = {} },
    dessiner(m) {
      if (m === mode) return
      this.vider(); mode = m
      if (m === 'velo') this.ecranVelo()
      else if (m === 'fantome') this.ecranFantome()
      else if (m === 'boire') this.ecranBoire()
      else { w.titre = T(40, 150, 400, 70, 40, 0xffffff, 'Journal'); w.sous = T(60, 230, 360, 80, 26, 0x9e9e9e, 'Connexion au telephone...', true) }
      w.pied = T(90, 404, 300, 52, 17, 0x9e9e9e, '', true)
      this.majPied()
    },
    ecranVelo() {
      w.panneau = T(40, 70, 400, 72, 46, 0xffd600, 'Panneau : ...')
      w.panneau.addEventListener(event.CLICK_DOWN, () => { vibrer(60); this.demander() })
      w.depuis = T(60, 140, 360, 34, 22, 0x9e9e9e, '')
      const liste = [
        { t: sport_data.HR, x: 62, y: 178, c: 0xff5252 },
        { t: sport_data.DEVICE_POWER, x: 242, y: 178, c: 0xffd54f },
        { t: sport_data.DEVICE_CADENCE, x: 62, y: 272, c: 0x4fc3f7 },
        { t: sport_data.DURATION_NET, x: 242, y: 272, c: 0xffffff },
      ]
      liste.forEach((d, i) => {
        try {
          vue.push(createWidget(widget.SPORT_DATA, {
            x: px(d.x), y: px(d.y), w: px(176), h: px(88),
            edit_id: i + 1, category: edit_widget_group_type.SPORTS, default_type: d.t,
            text_size: px(40), text_color: d.c, sub_text_visible: true, sub_text_size: px(20), sub_text_color: 0x9e9e9e,
            rect_visible: true, line_color: 0x424242,
          }))
        } catch (e) { T(d.x, d.y, 176, 88, 20, 0xff5252, 'case ' + (i + 1) + ' : erreur') }
      })
      w.journal = T(40, 362, 400, 40, 30, 0x80deea, 'Journal : ...')
    },
    ecranFantome() {
      w.source = T(90, 56, 300, 28, 22, 0x9e9e9e, '')
      w.ecart = T(60, 82, 360, 72, 62, 0xffffff, '--')
      w.ecart.addEventListener(event.CLICK_DOWN, () => { vibrer(60); this.demander() })
      w.sous = T(50, 152, 380, 32, 24, 0xcccccc, '')
      w.prev = T(40, 184, 400, 36, 28, 0xffd54f, '')
      w.tel = T(40, 220, 400, 36, 28, 0x80deea, '')
      w.reste = T(50, 256, 380, 32, 22, 0xcccccc, '')
      this.boutonsBoire(292, 70, 30)
    },
    ecranBoire() {
      w.titre = T(60, 74, 360, 44, 32, 0xffffff, 'Seance')
      this.boutonsBoire(130, 200, 40)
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
      if (enCours) return
      enCours = true
      const t0 = Date.now()
      let fini = false
      setTimeout(() => { if (!fini) { fini = true; enCours = false; lienKo++; derniereErreur = 'pas de reponse (5 s)'; this.sansTel() } }, 5000)
      try {
        this.request({ method: 'etat' })
          .then((r) => {
            if (fini) return
            fini = true; enCours = false; dernierDelai = Date.now() - t0
            if (!r || r.ok === false) { lienKo++; derniereErreur = (r && r.err) || 'reponse vide'; this.sansTel(); return }
            lienOk++; koSuite = 0
            this.afficher(r)
          })
          .catch((e) => { if (fini) return; fini = true; enCours = false; lienKo++; derniereErreur = 'Zepp : ' + ((e && e.message) || e); this.sansTel() })
      } catch (e) { fini = true; enCours = false; lienKo++; derniereErreur = 'request : ' + ((e && e.message) || e); this.sansTel() }
    },
    // 👻 téléphone injoignable 2 fois de suite : si la montre a un fantôme et une séance qui tourne, elle continue seule
    sansTel() {
      koSuite++
      if (koSuite >= 2) { telF = null; if (fantM && mSec > 0) { this.dessiner('fantome'); this.afficherFantome(null) } }
      this.majPied()
    },
    afficher(r) {
      if (r.fref && (!fantM || fantM.ref !== r.fref)) this.chargerFantome(r.fref)
      else if (r.fref && fantM && fantM.ref === r.fref && confirmeRef !== r.fref) this.confirmer()   // deja en memoire : le dire au Journal
      if (!r.seance && fantM && mSec > 0) { telF = null; this.dessiner('fantome'); this.afficherFantome(null); this.majPied(); return }
      if (!r.seance) {
        this.dessiner('attente')
        if (mSec > 0) { ecrire(w.titre, 'Sortie montre'); ecrire(w.sous, 'Enregistree : ' + kmTxt(mD || 0) + (fantM ? '' : '\nPas de fantome') ) }
        else { ecrire(w.titre, 'Pas de seance'); ecrire(w.sous, fantM ? 'Fantome pret : ' + kmTxt(fantM.dist) + '\nLance la seance sur la montre' : 'Lance la seance dans le Journal sur le telephone') }
        this.majPied(); return
      }
      if (r.debut && r.debut !== seanceDebut) { seanceDebut = r.debut; bu = 0 }
      actTel = r.act || ''; if (r.ht) htVu = true
      if (r.gourde && r.gourde !== gourde) { gourde = r.gourde; if (mode === 'fantome' || mode === 'boire') { mode = ''; } }
      if (r.ht) { this.dessiner('velo'); this.afficherVelo(r.ht) }
      else if (r.f || r.gps || (fantM && mSec > 0)) { telF = r.f || null; if (r.f) telVuMs = Date.now(); this.dessiner('fantome'); this.afficherFantome(r.f || null) }
      else { this.dessiner('boire'); ecrire(w.titre, String(r.act || 'Seance')) }
      ecrire(w.bu, 'Bu : ' + bu / 10 + ' cl')
      this.majPied()
    },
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
        ecrire(w.tel, ''); ecrire(w.reste, '')
        journalVu = 'gps sans fantome'; return
      }
      const devant = haut.m >= 0
      if (!haut.fini) { const sg = devant ? 1 : -1; if (fantSigne && sg !== fantSigne) vibrer(sg > 0 ? 200 : 600); fantSigne = sg }
      ecrire(w.ecart, (devant ? '+' : '-') + Math.abs(haut.m) + ' m'); couleur(w.ecart, devant ? 0x66bb6a : 0xef5350)
      ecrire(w.sous, (devant ? 'devant' : 'derriere') + ', soit ' + ecartTxt(haut.s).replace('+', '').replace('-', ''))
      let limite = ''
      if (m && mArrivee) { ecrire(w.prev, 'Arrivee : ' + ecartTxt(m.s)); couleur(w.prev, m.s >= 0 ? 0x66bb6a : 0xef5350) }
      else if (haut.fini) { ecrire(w.prev, 'Fantome arrive'); couleur(w.prev, 0xffd54f) }
      else if (haut.prev) {
        ecrire(w.prev, 'Arrivee : ' + ecartTxt(haut.prev.e)); couleur(w.prev, haut.prev.e >= 0 ? 0x66bb6a : 0xef5350)
        limite = haut.prev.tenir > 0 ? ' . limite ' + allureTxt(haut.prev.tenir).replace(' /km', '') : ''
      } else { ecrire(w.prev, 'Prevision dans 30 s'); couleur(w.prev, 0xffd54f) }
      // ligne de comparaison : l'autre source
      if (m) ecrire(w.tel, f ? 'Tel : ' + (f.m >= 0 ? '+' : '-') + Math.abs(f.m) + ' m . ' + kmTxt(f.d || 0) : 'Tel : absent' + (telVuMs ? ' (vu il y a ' + duree(Date.now() - telVuMs) + ')' : ''))
      else ecrire(w.tel, fantM ? (mSec > 0 ? 'Montre : distance illisible' : 'Montre : seance pas lancee') : 'Montre : ' + (chargeMsg || 'fantome pas recu'))
      const reste = Math.max(0, (haut.total || 0) - (haut.d || 0))
      ecrire(w.reste, 'Reste ' + kmTxt(reste) + limite)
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
      lire('duration', (v) => { const s = FM.lireDuree(v); if (s !== null) { if (mSec !== null && s + 5 < mSec) { mHist = []; mArrivee = 0; fantSigne = 0; affin = {}; this.finirSortie() } mSec = s } })
      lire('speed', (v) => { const k = parseFloat(String(v === undefined ? '' : v).replace(',', '.')); if (k >= 0) mKmh = imperial() ? k * 1.609344 : k })
      lire('distance', (v) => {
        const d = FM.lireDistance(v, imperial()); if (d === null) return
        mD = SO.affiner(affin, d, mKmh, Date.now(), imperial()); mLuMs = Date.now()
        this.enregistrer(); this.calculMontre()
      })
    },
    // la sortie de la montre : une lecture de plus (trous combles en ligne droite)
    enregistrer() {
      if (!(mSec > 0) || mD === null || htVu) return
      if (!enr) enr = SO.nouvelle(Date.now() - mSec * 1000)
      SO.ajouter(enr, mSec, mD, fcMontre())
      if (++nEnr % 10 === 0) garderEnr()                                    // gardee toutes les 30 s environ
    },
    calculMontre() {
      if (!fantM || !(mSec > 0) || mD === null) { mEtat = null; return }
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
      file.push({ id: 'ext-' + t, t, type: 'boisson', k, ml: GORGEE })
      bu += GORGEE
      ecrire(w.bu, 'Bu : ' + bu / 10 + ' cl')
      this.envoyer()
    },
    envoyer() {
      if (envoiEnCours || !file.length) return
      envoiEnCours = true
      const iS = file.findIndex((n) => n.type === 'sortie')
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
            if (recus.some((id) => String(id).indexOf('sortie-') === 0)) { garderAttente(enAttente().filter((x) => recus.indexOf(x.id) < 0)); vibrer(150) }
            this.majPied()
          })
          .catch(() => { fini = true; envoiEnCours = false })
      } catch (e) { fini = true; envoiEnCours = false }
    },
    envoyerSonde() {
      const fant = mode === 'fantome' ? ' . FANTOME montre ' + (mEtat ? mEtat.m + ' m / ' + mEtat.s + ' s, ' + Math.round(mD || 0) + ' m en ' + mSec + ' s' + (imperial() ? ' (miles)' : ' (km)') : fantM ? 'en memoire (' + fantM.dist + ' m) sans calcul' : 'aucun') + ' . tel ' + (telF ? telF.m + ' m, ' + (telF.d || 0) + ' m en ' + (telF.sec || 0) + ' s' : 'absent') : ''
      const sortieTxt = enr ? ' . sortie montre ' + enr.d.length + ' pts, ' + (enr.d[enr.d.length - 1] || 0) + ' m' : ''
      const texte = 'ecran ' + mode + fant + sortieTxt + ' . lien ' + lienOk + ' ok / ' + lienKo + ' rates (' + dernierDelai + ' ms) . montre : ' + sondeTxt() + ' . Journal : ' + (journalVu || '-') + (dernierPn ? ' . panneau ' + dernierPn : '') + (bu ? ' . bu ' + bu / 10 + ' cl' : '')
      const t = Date.now()
      file.push({ id: 'sonde-' + t, t, type: 'sonde', texte })      // dans la file : renvoyé quand le lien revient
      if (file.length > 80) file.splice(0, file.length - 80)
      this.envoyer()
    },
  }),
)
