import { BaseSideService } from '@zeppos/zml/base-side'
import { settingsLib } from '@zeppos/zml/base-side'

// Le téléphone transmet au relais qui tourne sur l'appareil où s'affiche le jeu.
AppSideService(BaseSideService({
  onInit() {},
  onRequest(req, res) {
    if (req.method !== 'evt') return res(null, { ok: false })
    const ip = (settingsLib.getItem('adresse') || '').replace(/[^0-9.]/g, '')
    if (!ip) return res(null, { ok: false })
    fetch({ url: `http://${ip}:8765/evt`, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req.params), timeout: 2000 })
      .then((r) => res(null, { ok: r.status >= 200 && r.status < 300 }))
      .catch(() => res(null, { ok: false }))
  },
  onRun() {},
  onDestroy() {},
}))
