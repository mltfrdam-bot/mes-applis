// ⌚ Vélo essai (essai 106) : extension d'entraînement pour « Vélo d'intérieur » sur l'Amazfit Active Max.
// Une page de plus DANS la séance de la montre. Elle montre :
//  - en haut : le dernier panneau passé dans le Journal ESSAI (« V6 », « EFFORT 1 min V8 »…), la montre vibre quand il change ;
//  - au milieu : 4 cases mesurées par la montre elle-même (FC, watts, cadence, temps) ;
//  - en bas : ce que le Journal voit (watts / cadence du KICKR, FC de la H10, vitesse VTT) et l'état du lien.
// But de l'essai : savoir ce que la montre donne en direct et si le lien avec le Journal tient pendant une séance.
// Toucher le panneau = redemander tout de suite. Toutes les 2 min, un relevé « sonde » est envoyé au Journal (📋 de l'écran ⌚ Amazfit).
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, widget, prop, align, text_style, event, edit_widget_group_type, sport_data } from '@zos/ui'
import { px } from '@zos/utils'
import * as capteurs from '@zos/sensor'
import * as acces from '@zos/app-access'

const SONDES = ['cadence', 'speed', 'distance', 'duration', 'heart_rate', 'power']   // les 2 dernières ne sont pas dans la doc : on regarde si ça répond
const NOMS = { cadence: 'cad', speed: 'vit', distance: 'dist', duration: 'temps', heart_rate: 'fc', power: 'W' }

let txtPanneau = null, txtDepuis = null, txtJournal = null, txtEtat = null
let horloge = null, nTour = 0
let dernierPn = null, dernierPnT = 0, pnRecuMs = 0
let lienOk = 0, lienKo = 0, dernierDelai = 0, derniereErreur = ''
let sonde = {}
let enCours = false

function vibrer(ms) { try { const V = capteurs.Vibrator; if (!V) return; const v = new V(); v.start(); setTimeout(() => { try { v.stop() } catch (e) {} }, ms || 300) } catch (e) {} }
function t2(n) { return n < 10 ? '0' + n : '' + n }
function duree(ms) { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + t2(s % 60) }
function ecrire(w, t) { try { if (w) w.setProperty(prop.TEXT, t) } catch (e) {} }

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
function sondeTxt() {
  if (sonde.absent) return sonde.absent
  return SONDES.map((k) => NOMS[k] + ' ' + (sonde[k] === undefined ? '…' : sonde[k])).join(' · ')
}

function cases() {
  // 4 cases dessinées par la montre elle-même (données de sa propre séance). Écran rond 480 : on reste dans le cercle.
  const liste = [
    { t: sport_data.HR, x: 62, y: 178, c: 0xff5252 },
    { t: sport_data.DEVICE_POWER, x: 242, y: 178, c: 0xffd54f },
    { t: sport_data.DEVICE_CADENCE, x: 62, y: 272, c: 0x4fc3f7 },
    { t: sport_data.DURATION_NET, x: 242, y: 272, c: 0xffffff },
  ]
  liste.forEach((d, i) => {
    try {
      createWidget(widget.SPORT_DATA, {
        x: px(d.x), y: px(d.y), w: px(176), h: px(88),
        edit_id: i + 1, category: edit_widget_group_type.SPORTS, default_type: d.t,
        text_size: px(40), text_color: d.c,
        sub_text_visible: true, sub_text_size: px(20), sub_text_color: 0x9e9e9e,
        rect_visible: true, line_color: 0x424242,
      })
    } catch (e) {
      createWidget(widget.TEXT, { x: px(d.x), y: px(d.y), w: px(176), h: px(88), text: 'case ' + (i + 1) + ' : erreur', text_size: px(20), color: 0xff5252, align_h: align.CENTER_H, align_v: align.CENTER_V })
    }
  })
}

DataWidget(
  BasePage({
    build() {
      // Bande du haut (heure / batterie) : 68 px sur l'écran rond 480
      txtPanneau = createWidget(widget.TEXT, {
        x: px(40), y: px(70), w: px(400), h: px(72),
        text: 'Panneau : ...', text_size: px(46), color: 0xffd600,
        align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.ELLIPSIS,
      })
      txtPanneau.addEventListener(event.CLICK_DOWN, () => { vibrer(60); this.demander() })
      txtDepuis = createWidget(widget.TEXT, {
        x: px(60), y: px(140), w: px(360), h: px(34),
        text: '', text_size: px(22), color: 0x9e9e9e, align_h: align.CENTER_H, align_v: align.CENTER_V,
      })
      cases()
      txtJournal = createWidget(widget.TEXT, {
        x: px(50), y: px(364), w: px(380), h: px(34),
        text: 'Journal : ...', text_size: px(24), color: 0x80deea, align_h: align.CENTER_H, align_v: align.CENTER_V,
      })
      txtEtat = createWidget(widget.TEXT, {
        x: px(90), y: px(398), w: px(300), h: px(62),
        text: '', text_size: px(17), color: 0x9e9e9e, align_h: align.CENTER_H, align_v: align.TOP, text_style: text_style.WRAP,
      })
      sonder()
      this.demander()
      this.lancer()
    },
    onResume() { this.lancer(); this.demander() },
    onPause() { this.arreter() },
    onDestroy() { this.arreter() },
    lancer() {
      if (horloge) return
      horloge = setInterval(() => {
        nTour++
        this.demander()
        if (nTour % 5 === 0) sonder()               // toutes les 10 s
        if (nTour % 60 === 0) this.envoyerSonde()  // toutes les 2 min
        this.majTextes()
      }, 2000)
    },
    arreter() { if (horloge) { try { clearInterval(horloge) } catch (e) {} horloge = null } },
    majTextes() {
      if (dernierPn) ecrire(txtDepuis, 'depuis ' + duree(Date.now() - pnRecuMs))
      ecrire(txtEtat, (lienKo && !lienOk ? 'Lien : ' + derniereErreur : 'Lien ' + lienOk + ' ok / ' + lienKo + ' ratés · ' + dernierDelai + ' ms') + '\n' + sondeTxt())
    },
    demander() {
      if (enCours) return
      enCours = true
      const t0 = Date.now()
      let fini = false
      setTimeout(() => { if (!fini) { fini = true; enCours = false; lienKo++; derniereErreur = 'pas de réponse (5 s)'; this.majTextes() } }, 5000)
      try {
        this.request({ method: 'etat' })
          .then((r) => {
            if (fini) return
            fini = true; enCours = false
            dernierDelai = Date.now() - t0
            if (!r || r.ok === false) { lienKo++; derniereErreur = (r && r.err) || 'réponse vide'; this.majTextes(); return }
            lienOk++
            this.afficher(r)
          })
          .catch((e) => { if (fini) return; fini = true; enCours = false; lienKo++; derniereErreur = 'Zepp : ' + ((e && e.message) || e); this.majTextes() })
      } catch (e) { fini = true; enCours = false; lienKo++; derniereErreur = 'request : ' + ((e && e.message) || e); this.majTextes() }
    },
    afficher(r) {
      if (!r.seance) { ecrire(txtPanneau, 'Pas de séance'); ecrire(txtDepuis, 'Lance le home-trainer dans le Journal'); ecrire(txtJournal, 'Journal : en attente'); this.majTextes(); return }
      const ht = r.ht
      if (!ht) { ecrire(txtPanneau, r.act || 'Séance'); ecrire(txtDepuis, 'Pas de home-trainer'); ecrire(txtJournal, 'Journal : séance ' + (r.act || '')); this.majTextes(); return }
      if (ht.pn) {
        if (ht.pn !== dernierPn || ht.pnT !== dernierPnT) {
          if (dernierPn !== null || dernierPnT !== 0) vibrer(/effort|sprint/i.test(ht.pn) ? 700 : 350)
          dernierPn = ht.pn; dernierPnT = ht.pnT; pnRecuMs = ht.pnT || Date.now()
        }
        ecrire(txtPanneau, ht.pn)
      } else ecrire(txtPanneau, ht.v ? 'Vitesse ' + ht.v : 'Pas de panneau')
      const bouts = []
      if (ht.w !== undefined && ht.w >= 0) bouts.push(ht.w + ' W')
      if (ht.cad !== undefined && ht.cad >= 0) bouts.push(ht.cad + ' tr')
      if (ht.v) bouts.push('V' + ht.v)
      if (ht.fc) bouts.push('FC ' + ht.fc)
      ecrire(txtJournal, 'Journal : ' + (bouts.length ? bouts.join(' · ') : 'KICKR muet'))
      this.journalVu = bouts.join(' · ')
      this.majTextes()
    },
    envoyerSonde() {
      const texte = 'lien ' + lienOk + ' ok / ' + lienKo + ' ratés (' + dernierDelai + ' ms) · montre : ' + sondeTxt() + ' · Journal : ' + (this.journalVu || '-') + (dernierPn ? ' · panneau ' + dernierPn : '')
      const t = Date.now()
      try { this.request({ method: 'notes', params: { notes: [{ id: 'sonde-' + t, t, type: 'sonde', texte }] } }).catch(() => {}) } catch (e) {}
    },
  }),
)
