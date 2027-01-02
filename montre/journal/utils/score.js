// Score du tennis, point par point (repris de la mini-appli « Noter », memes regles que le Journal).
export function scoreVide() { return { sets: [], cur: [0, 0], pts: [0, 0], stb: 0 } }
export function scorePoint(sc, q) {
  const fin = (a, b) => sc.stb ? (a >= 10 || b >= 10) && Math.abs(a - b) >= 2 : ((a >= 6 || b >= 6) && Math.abs(a - b) >= 2) || a === 7 || b === 7
  const jeu = () => { sc.pts = [0, 0]; sc.cur[q]++; if (fin(sc.cur[0], sc.cur[1])) { sc.sets.push([sc.cur[0], sc.cur[1], sc.stb]); sc.cur = [0, 0]; sc.stb = 0 } }
  if (sc.stb) { jeu(); return }
  sc.pts[q]++
  const a = sc.pts[0], b = sc.pts[1], tb = sc.cur[0] === 6 && sc.cur[1] === 6
  if (tb ? (a >= 7 || b >= 7) && Math.abs(a - b) >= 2 : (a >= 4 || b >= 4) && Math.abs(a - b) >= 2) jeu()
}
export function ptsTexte(sc) {
  if (sc.stb) return 'Super TB ' + sc.cur[0] + '-' + sc.cur[1]
  const a = sc.pts[0], b = sc.pts[1]
  if (sc.cur[0] === 6 && sc.cur[1] === 6) return 'TB ' + a + '-' + b
  if (a >= 3 && b >= 3) return a === b ? '40-40' : a > b ? 'AV moi' : 'AV adv'
  const P = ['0', '15', '30', '40']; return P[a] + '-' + P[b]
}
export function setsTexte(sc) { const t = sc.sets.map((x) => x[0] + '-' + x[1]); t.push(sc.cur[0] + '-' + sc.cur[1]); return t.join('  ') }
