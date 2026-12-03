# Cale une sortie GPX sur les routes de carte.json (map-matching de Viterbi) → course.json pour la balade libre.
# Sortie : points calés (x, y, tronçon, distance le long du tronçon depuis son nœud a), distance de chaque point GPS
# le long du tracé calé, fantôme (distance toutes les 5 s), virages (distance, angle). Usage : caler_course.py carte.json sortie.gpx course.json
import sys, json, math, re, heapq
carte, gpx, out = sys.argv[1:4]
C = json.load(open(carte)); LA0, LO0 = C['origine']
KY = 6371000 * math.pi / 180; KX = KY * math.cos(math.radians(LA0))
s = open(gpx).read()
P = [(float(a), float(b), t) for a, b, t in re.findall(r'<trkpt lat="([-\d.]+)" lon="([-\d.]+)">[\s\S]*?<time>([^<]+)</time>', s)]
from datetime import datetime
def ts(t): return datetime.fromisoformat(t.replace('Z', '+00:00')).timestamp()
T0 = ts(P[0][2]); G = [((lo - LO0) * KX, (la - LA0) * KY, ts(t) - T0) for la, lo, t in P]
E = C['aretes']; N = C['noeuds']
# segments + grille
segs = []; grille = {}
for i, e in enumerate(E):
    p = e['p']; acc = 0
    for k in range(0, len(p) - 2, 2):
        x1, y1, x2, y2 = p[k], p[k + 1], p[k + 2], p[k + 3]; l = math.hypot(x2 - x1, y2 - y1); segs.append((i, x1, y1, x2, y2, acc, l)); acc += l
        for gx in range(int(min(x1, x2) // 50) - 1, int(max(x1, x2) // 50) + 2):
            for gy in range(int(min(y1, y2) // 50) - 1, int(max(y1, y2) // 50) + 2): grille.setdefault((gx, gy), []).append(len(segs) - 1)
def candidats(x, y, R=30):
    best = {}
    for si in grille.get((int(x // 50), int(y // 50)), []):
        i, x1, y1, x2, y2, acc, l = segs[si]; u = 0 if l == 0 else max(0, min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (l * l)))
        px, py = x1 + (x2 - x1) * u, y1 + (y2 - y1) * u; d = math.hypot(px - x, py - y)
        if d <= R and (i not in best or d < best[i][0]): best[i] = (d, acc + u * l, px, py)
    return [(i, *v) for i, v in best.items()]
ADJ = {}
for i, e in enumerate(E): ADJ.setdefault(e['a'], []).append((e['b'], e['L'])); ADJ.setdefault(e['b'], []).append((e['a'], e['L']))
cache = {}
def dn(a, b, lim=600):
    if a == b: return 0
    k = (a, b)
    if k in cache: return cache[k]
    dist = {a: 0}; h = [(0, a)]; r = math.inf
    while h:
        d, n = heapq.heappop(h)
        if n == b: r = d; break
        if d > lim: break
        for m, l in ADJ.get(n, []):
            if d + l < dist.get(m, math.inf): dist[m] = d + l; heapq.heappush(h, (d + l, m))
    cache[k] = r; return r
def dnet(A, B):   # distance sur le réseau entre deux candidats (tronçon, s)
    ia, sa = A[0], A[2]; ib, sb = B[0], B[2]
    if ia == ib: return abs(sb - sa)
    ea, eb = E[ia], E[ib]
    return min(sa + dn(ea['a'], eb['a']) + sb, sa + dn(ea['a'], eb['b']) + eb['L'] - sb, ea['L'] - sa + dn(ea['b'], eb['a']) + sb, ea['L'] - sa + dn(ea['b'], eb['b']) + eb['L'] - sb)
# Viterbi sur un point GPS tous les ~10 m
idx = [0]; acc = 0
for k in range(1, len(G)):
    acc += math.hypot(G[k][0] - G[k - 1][0], G[k][1] - G[k - 1][1])
    if acc >= 10: idx.append(k); acc = 0
if idx[-1] != len(G) - 1: idx.append(len(G) - 1)
CAND = [candidats(G[k][0], G[k][1]) for k in idx]
cout = [[c[1] ** 2 / 50 for c in CAND[0]]]; prec = [[-1] * len(CAND[0])]
for t in range(1, len(idx)):
    a, b = idx[t - 1], idx[t]; dg = math.hypot(G[b][0] - G[a][0], G[b][1] - G[a][1]); row = []; pr = []
    for B in CAND[t]:
        best, bj = math.inf, -1
        for j, A in enumerate(CAND[t - 1]):
            if cout[-1][j] == math.inf: continue
            c = cout[-1][j] + abs(dnet(A, B) - dg) + (2 if A[0] != B[0] else 0)
            if c < best: best, bj = c, j
        row.append(best + B[1] ** 2 / 50); pr.append(bj)
    if not CAND[t] or min(row or [math.inf]) == math.inf: print('trou à', t); row = [0] * len(CAND[t]); pr = [-1] * len(CAND[t])
    cout.append(row); prec.append(pr)
j = min(range(len(cout[-1])), key=lambda q: cout[-1][q]); ch = []
for t in range(len(idx) - 1, -1, -1): ch.append(CAND[t][j]); j = prec[t][j]
ch.reverse()
# tracé calé : on relie les points calés en suivant les tronçons (chemin le plus court entre deux candidats)
def pts_troncon(i, s1, s2):   # points du tronçon i entre les distances s1 et s2 (dans le sens s1 → s2)
    e = E[i]; p = e['p']; L = []; acc = 0; out = []
    cum = [0]
    for k in range(0, len(p) - 2, 2): cum.append(cum[-1] + math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]))
    def at(sv):
        sv = max(0, min(cum[-1], sv))
        for k in range(len(cum) - 1):
            if cum[k + 1] >= sv:
                u = 0 if cum[k + 1] == cum[k] else (sv - cum[k]) / (cum[k + 1] - cum[k]); return (p[2 * k] + (p[2 * k + 2] - p[2 * k]) * u, p[2 * k + 1] + (p[2 * k + 3] - p[2 * k + 1]) * u)
        return (p[-2], p[-1])
    ks = [c for c in cum if min(s1, s2) < c < max(s1, s2)]
    if s2 < s1: ks = ks[::-1]
    for sv in [s1] + ks + [s2]: x, y = at(sv); out.append((x, y, i, sv))
    return out
def chemin_noeuds(a, b, lim=800):
    dist = {a: 0}; pr = {a: None}; h = [(0, a)]
    while h:
        d, n = heapq.heappop(h)
        if n == b: break
        if d > lim: return None
        for ei in [q for q, e in enumerate(E) if False]: pass
        for m, l in ADJ.get(n, []):
            if d + l < dist.get(m, math.inf): dist[m] = d + l; pr[m] = n; heapq.heappush(h, (d + l, m))
    if b not in pr: return None
    L = [b]
    while pr[L[-1]] is not None: L.append(pr[L[-1]])
    return L[::-1]
ARN = {}
for i, e in enumerate(E): ARN.setdefault((e['a'], e['b']), i); ARN.setdefault((e['b'], e['a']), i)
cale = []
for t in range(len(ch)):
    B = ch[t]
    if t == 0: cale.append((B[3], B[4], B[0], B[2])); continue
    A = ch[t - 1]
    if A[0] == B[0]: cale += pts_troncon(A[0], A[2], B[2])[1:]; continue
    ea, eb = E[A[0]], E[B[0]]; best = None
    for na, sa_fin in ((ea['a'], 0), (ea['b'], ea['L'])):
        for nb, sb_deb in ((eb['a'], 0), (eb['b'], eb['L'])):
            nn = chemin_noeuds(na, nb)
            if nn is None: continue
            L = abs(A[2] - sa_fin) + sum(E[ARN[(nn[q], nn[q + 1])]]['L'] for q in range(len(nn) - 1)) + abs(B[2] - sb_deb)
            if best is None or L < best[0]: best = (L, na, sa_fin, nn, nb, sb_deb)
    if not best: cale.append((B[3], B[4], B[0], B[2])); continue
    _, na, sa_fin, nn, nb, sb_deb = best
    cale += pts_troncon(A[0], A[2], sa_fin)[1:]
    for q in range(len(nn) - 1):
        i = ARN[(nn[q], nn[q + 1])]; e = E[i]; cale += pts_troncon(i, 0, e['L'])[1:] if e['a'] == nn[q] else pts_troncon(i, e['L'], 0)[1:]
    cale += pts_troncon(B[0], sb_deb, B[2])[1:]
# nettoyage : points trop proches
net = [cale[0]]
for c in cale[1:]:
    if math.hypot(c[0] - net[-1][0], c[1] - net[-1][1]) > 0.5: net.append(c)
cum = [0]
for k in range(1, len(net)): cum.append(cum[-1] + math.hypot(net[k][0] - net[k - 1][0], net[k][1] - net[k - 1][1]))
# fantôme : distance le long du tracé calé, toutes les 5 s (via les points de Viterbi, interpolés dans le temps)
dpt = []   # (temps, distance calée) pour chaque point de Viterbi
for t, k in enumerate(idx):
    B = ch[t]; bd, bq = 1e18, 0
    lo = 0 if not dpt else max(0, int(dpt[-1][2]))
    for q in range(lo, len(net)):
        d = (net[q][0] - B[3]) ** 2 + (net[q][1] - B[4]) ** 2
        if d < bd: bd, bq = d, q
        if q > lo + 400: break
    dpt.append((G[k][2], cum[bq], bq))
fant = []; tt = 0; j = 0
while tt <= dpt[-1][0]:
    while j < len(dpt) - 2 and dpt[j + 1][0] < tt: j += 1
    a, b = dpt[j], dpt[j + 1]; u = 0 if b[0] == a[0] else (tt - a[0]) / (b[0] - a[0]); fant.append(round(a[1] + (b[1] - a[1]) * max(0, min(1, u)), 1)); tt += 5
ecarts = [c[1] for c in ch]
res = {'nom': 'Ma course de Sainte-Suzanne (30/08)', 'pts': [[round(c[0], 1), round(c[1], 1), c[2], round(c[3], 1)] for c in net], 'fant': {'pas': 5, 'd': fant}, 'total': round(cum[-1], 1)}
json.dump(res, open(out, 'w'), separators=(',', ':'))
print('points GPS', len(G), 'calés', len(net), 'longueur calée', round(cum[-1]), 'm', 'écart moyen au GPS', round(sum(ecarts) / len(ecarts), 1), 'm, max', round(max(ecarts), 1), 'fantôme', len(fant) * 5, 's')
