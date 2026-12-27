// 🎾 2.2.0 (22/12/2026) — comptage des coups pendant une seance Tennis (calculs seuls, testes hors montre : activite/tests/test-tennis-ext.js).
// Meme paquets « coupL » que l'appli Coups, avec en plus : mesures recues par tranche de 30 s, trous des capteurs, pauses de la page.
import * as RE from './reconnaitre'
const PAS_MIN = 15, TRANCHE = 30000
// Accelerometre fige (27/12/2026) : le bras tourne (gyroscope) mais l'acceleration ne change plus du tout depuis 3 s. Au repos, une valeur fixe est normale.
const FIGE = 3000, RELANCE = 10000, BOUGE = 60, BOUGE_N = 5

export function nouveau(seance, now, modele, bat) {
  return { seance, debut: now, tot: { D: 0, R: 0, S: 0, A: 0 }, k: 0, att: [], cours: [], bat0: bat, noir: 0, trou: 0, reprises: 0, trous: [], pauses: [], m: [], ma: [], figes: [], relances: 0, der: now, n: 0, dPaquet: now, re: RE.nouveau(modele) }
}
/** page detruite puis rouverte : on continue la meme partie, le temps perdu est note */
export function reprendre(g, now, modele) { const c = Object.assign({}, g, { re: RE.nouveau(modele), n: 0, dPaquet: now, ma: g.ma || [], figes: g.figes || [], relances: g.relances || 0, av: null, at: 0, ab: 0, fige: 0, dRel: 0 }); c.reprises++; trou(c, now, 'page fermee'); c.der = now; return c }
function trou(c, now, quoi) { const d = now - c.der; if (d > c.trou) c.trou = d; if (d > 1000) { c.noir += d; if (c.trous.length < 60) c.trous.push([Math.round((c.der - c.debut) / 1000), Math.round(d / 1000), quoi]) } }

/** l'acceleration change-t-elle encore ? ma = nombre de changements par tranche de 30 s ; figes = [debut s, duree s] */
function suivreAcc(c, now, i, a, g) {
  const s = a ? a.x + ',' + a.y + ',' + a.z : ''
  if (a && s !== c.av) { finFige(c, now); c.av = s; c.at = now; c.ab = 0; while (c.ma.length <= i && c.ma.length < 720) c.ma.push(0); if (i < 720) c.ma[i]++; return }
  if (!c.at) c.at = now
  if (g && Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z) > BOUGE) c.ab++
  if (!c.fige && c.ab >= BOUGE_N && now - c.at >= FIGE) c.fige = c.at
}
function finFige(c, now) { if (c.fige && c.figes.length < 60) c.figes.push([Math.round((c.fige - c.debut) / 1000), Math.round((now - c.fige) / 1000)]); c.fige = 0; c.dRel = 0 }
/** faut-il relancer l'accelerometre ? 0 = non, 1 = lui seul, 2 = les deux capteurs (la 1re relance n'a pas suffi) ; un essai toutes les 10 s */
export function aRelancer(c, now) { if (!c.fige || (c.dRel && now - c.dRel < RELANCE)) return 0; const r = c.dRel ? 2 : 1; c.dRel = now; c.relances++; return r }

/** une mesure des capteurs ; rend le coup reconnu ou null */
export function mesure(c, now, a, g) {
  const d = now - c.der
  if (c.n && d < PAS_MIN) return null
  trou(c, now, c.enPause ? 'autre page' : 'capteurs')
  c.der = now; c.n++
  const i = Math.floor((now - c.debut) / TRANCHE); while (c.m.length <= i && c.m.length < 720) c.m.push(0); if (i < 720) c.m[i]++
  suivreAcc(c, now, i, a, g)
  const x = RE.mesure(c.re, now - c.debut, a, g)
  if (!x) return null
  c.tot[x.code]++; c.cours.push([x.t, x.code, x.pic, x.sur, x.dist].concat(x.v))
  return x
}
/** quoi : 1 page quittee, 0 retour, 2 et 3 = reglage de l'ecran */
export function pause(c, now, quoi) { if (quoi === 0 && c.n) { trou(c, now, 'page quittee ou ecran eteint'); c.der = now } if (quoi < 2) c.enPause = quoi === 1; if (c.pauses.length < 60) c.pauses.push([Math.round((now - c.debut) / 1000), quoi]) }

/** met un paquet en attente ; fin = seance terminee */
export function paquet(c, now, infos, fin) {
  if (fin) trou(c, now, 'capteurs')
  const n = Object.assign({ id: 'coupL-' + c.debut + '-' + c.k, t: c.debut, type: 'coupL', serie: 'libre', k: c.k, l: c.cours, fin: fin ? now : 0, tot: Object.assign({}, c.tot), noir: c.noir, trou: c.trou, reprises: c.reprises, trous: c.trous.slice(), pauses: c.pauses.slice(), m: c.m.slice(), ma: c.ma.slice(), figes: c.fige ? c.figes.concat([[Math.round((c.fige - c.debut) / 1000), Math.round((now - c.fige) / 1000)]]) : c.figes.slice(), relances: c.relances, src: (c.re && c.re.m.src) || 0, ext: 1 }, infos)
  c.k++; c.cours = []; c.dPaquet = now; c.att.push(n)
  if (c.att.length > 40) c.att.slice(0, c.att.length - 40).forEach((p) => { p.l = p.l.map((x) => x.slice(0, 5)) })
  return n
}
export function recu(c, ids) { const n = c.att.length; c.att = c.att.filter((p) => ids.indexOf(p.id) < 0); return c.att.length !== n }
/** ce qui est garde dans la memoire de la montre (sans la forme des gestes) */
// 2.4.1 : le releve des capteurs est repete dans chaque paquet : on ne le garde que dans le dernier de chaque partie (memoire legere)
export function aGarder(c) { const court = (l) => l.map((x) => x.slice(0, 5)); return Object.assign({}, c, { re: null, cours: court(c.cours), att: c.att.map((p, i) => Object.assign({}, p, { l: court(p.l) }, c.att[i + 1] && c.att[i + 1].t === p.t ? { m: [], ma: [], figes: [], trous: [], pauses: [] } : {})) }) }
