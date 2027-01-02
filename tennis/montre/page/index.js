import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, widget, align, text_style, prop } from '@zos/ui'
import { Accelerometer, Gyroscope, FREQ_MODE_HIGH, Vibrator } from '@zos/sensor'
import { setPageBrightTime, pauseDropWristScreenOff, resetDropWristScreenOff } from '@zos/display'
import { Detecteur } from '../utils/detecteur'

Page(BasePage({
  state: { n: 0 },
  build() {
    const ligne = (y, h, taille, couleur, text) => createWidget(widget.TEXT, { x: 50, y, w: 380, h, text_size: taille, color: couleur, align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP, text })
    ligne(60, 50, 34, 0xffd21f, 'Tennis TV')
    this.haut = ligne(125, 110, 38, 0xffffff, 'Bras à l’horizontale pour démarrer')
    this.bas = ligne(245, 80, 30, 0xb8c4d6, 'Aucune frappe')
    this.lien = ligne(335, 60, 26, 0xb8c4d6, '')
    setPageBrightTime({ brightTime: 3600000 })
    pauseDropWristScreenOff({ duration: 0 })
    this.vib = new Vibrator()
    this.det = new Detecteur((m) => this.evenement(m))
    this.a = new Accelerometer(); this.g = new Gyroscope()
    this.surG = () => this.det.ajoute(Date.now(), this.a.getCurrent(), this.g.getCurrent())
    this.a.setFreqMode(FREQ_MODE_HIGH); this.g.setFreqMode(FREQ_MODE_HIGH)
    this.g.onChange(this.surG); this.a.start(); this.g.start()
  },
  evenement(m) {
    if (m.type === 'pret') { this.haut.setProperty(prop.TEXT, 'Prêt !'); this.vib.start([{ type: this.vib.getType().GENTLE_SHORT }], 1) }
    else { this.state.n++; this.haut.setProperty(prop.TEXT, `${m.rot} °/s`); this.bas.setProperty(prop.TEXT, `Frappe ${this.state.n} : ${m.acc} g`) }
    const { t, ...reste } = m
    this.request({ method: 'evt', params: { ...reste, age: Date.now() - t } })
      .then((r) => this.lien.setProperty(prop.TEXT, r && r.ok ? 'Jeu connecté' : 'Jeu non connecté'))
      .catch(() => this.lien.setProperty(prop.TEXT, 'Téléphone non connecté'))
  },
  onDestroy() {
    if (this.g) { this.g.offChange(this.surG); this.g.stop(); this.a.stop() }
    resetDropWristScreenOff()
  },
}))
