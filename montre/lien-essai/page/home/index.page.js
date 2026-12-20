// ⌚ Lien essai (essai 95) : un bouton qui envoie « eau 20 cl » au Journal ESSAI, par l'appli Zepp du téléphone.
import { BasePage } from '@zeppos/zml/base-page'
import { createWidget, widget, prop, align, text_style } from '@zos/ui'
import { px } from '@zos/utils'

let etat = null

Page(
  BasePage({
    build() {
      createWidget(widget.TEXT, {
        x: px(40), y: px(50), w: px(400), h: px(60),
        text: 'Lien essai', text_size: px(36), color: 0xffffff,
        align_h: align.CENTER_H, align_v: align.CENTER_V,
      })
      createWidget(widget.BUTTON, {
        x: px(90), y: px(140), w: px(300), h: px(120), radius: px(60),
        normal_color: 0x1565c0, press_color: 0x0d47a1,
        text: 'Eau 20 cl', text_size: px(44),
        click_func: () => this.envoyer(),
      })
      etat = createWidget(widget.TEXT, {
        x: px(50), y: px(285), w: px(380), h: px(160),
        text: 'Touche le bouton bleu', text_size: px(28), color: 0xcccccc,
        align_h: align.CENTER_H, align_v: align.TOP, text_style: text_style.WRAP,
      })
    },
    envoyer() {
      etat.setProperty(prop.TEXT, 'Envoi...')
      this.request({ method: 'envoyer', params: { quoi: 'eau', cl: 20, t: Date.now() } }, { timeout: 20000 })
        .then((r) => etat.setProperty(prop.TEXT, r && r.ok ? 'OK : recu par le Journal' : 'Erreur : ' + ((r && r.err) || 'pas de reponse')))
        .catch((e) => etat.setProperty(prop.TEXT, 'Erreur Zepp : ' + ((e && e.message) || e)))
    },
  }),
)
