# Carte légère pour l'Atelier 3D (balade libre) à partir d'un export Overpass (JSON, out geom) et du relief Copernicus GLO-30.
# Coordonnées locales en mètres (x est, y nord) autour d'une origine ; altitudes au sol estimées (minimum local du relief,
# pour enlever arbres et toits que mesure Copernicus). Usage : python3 faire_carte.py osm.json dem.tif sortie.json
import sys, json, math
import numpy as np, rasterio
from scipy.ndimage import minimum_filter, uniform_filter
osm, demf, out = sys.argv[1:4]
E = json.load(open(osm))['elements']
LA0, LO0 = -20.925, 55.62
KY = 6371000 * math.pi / 180; KX = KY * math.cos(math.radians(LA0))
xy = lambda la, lo: (round((lo - LO0) * KX, 1), round((la - LA0) * KY, 1))
d = rasterio.open(demf); w = rasterio.windows.from_bounds(55.57, -20.97, 55.67, -20.88, d.transform)
A = d.read(1, window=w).astype(float); T = d.window_transform(w)
A = uniform_filter(minimum_filter(A, size=3), size=3)          # « sol » approché puis adouci
def alt(la, lo):
    c, r = ~T * (lo, la); c -= .5; r -= .5; i, j = int(math.floor(r)), int(math.floor(c)); fr, fc = r - i, c - j
    i = max(0, min(A.shape[0] - 2, i)); j = max(0, min(A.shape[1] - 2, j))
    return float(A[i, j] * (1 - fr) * (1 - fc) + A[i, j + 1] * (1 - fr) * fc + A[i + 1, j] * fr * (1 - fc) + A[i + 1, j + 1] * fr * fc)
ROUTES = {'residential': 1, 'service': 1, 'track': 1, 'secondary': 3, 'tertiary': 2, 'unclassified': 1, 'trunk': 4, 'trunk_link': 2,
          'secondary_link': 2, 'tertiary_link': 2, 'living_street': 1, 'cycleway': 1, 'primary': 3, 'primary_link': 2, 'road': 1}
ways = [e for e in E if e['type'] == 'way' and e.get('tags', {}).get('highway') in ROUTES and len(e.get('geometry', [])) >= 2]
compte = {}
for e in ways:
    for n in e['nodes']: compte[n] = compte.get(n, 0) + 1
ids = {}; noeuds = []
def nid(n, g):
    if n not in ids: ids[n] = len(noeuds); x, y = xy(g['lat'], g['lon']); noeuds.append([x, y, round(alt(g['lat'], g['lon']), 1)])
    return ids[n]
aretes = []
for e in ways:
    t = e['tags']; typ = t['highway']; geo = e['geometry']; nds = e['nodes']; deb = 0
    for k in range(1, len(nds)):
        if k == len(nds) - 1 or compte.get(nds[k], 0) > 1:
            pts = []
            for q in range(deb, k + 1):
                x, y = xy(geo[q]['lat'], geo[q]['lon']); pts += [x, y]
            # altitude tous les ~10 m le long du tronçon
            L = 0; seg = []
            for q in range(deb, k): 
                a, b = geo[q], geo[q + 1]; l = math.hypot((b['lon'] - a['lon']) * KX, (b['lat'] - a['lat']) * KY); seg.append(l); L += l
            n10 = max(1, round(L / 10)); al = []
            for s in range(n10 + 1):
                dd = L * s / n10; q = deb; acc = 0
                while q < k - 1 and acc + seg[q - deb] < dd: acc += seg[q - deb]; q += 1
                f = 0 if seg[q - deb] == 0 else (dd - acc) / seg[q - deb]; a, b = geo[q], geo[q + 1]
                al.append(round(alt(a['lat'] + (b['lat'] - a['lat']) * f, a['lon'] + (b['lon'] - a['lon']) * f), 1))
            aretes.append({'a': nid(nds[deb], geo[deb]), 'b': nid(nds[k], geo[k]), 't': typ, 'n': t.get('name', '')[:40], 'p': pts, 'z': al, 'L': round(L, 1),
                           **({'pont': 1} if t.get('bridge') else {}), **({'voies': int(t['lanes'])} if t.get('lanes', '').isdigit() else {}), **({'sens': 1} if t.get('oneway') == 'yes' else {})})
            deb = k
# panneaux et ralentisseurs
pts = []
for e in E:
    if e['type'] != 'node': continue
    t = e.get('tags', {}); h = t.get('highway'); tc = t.get('traffic_calming')
    k = 'stop' if h == 'stop' else 'cedez' if h == 'give_way' else 'feux' if h == 'traffic_signals' else 'pieton' if h == 'crossing' else 'dos' if tc in ('bump', 'hump', 'table', 'cushion') else None
    if k: x, y = xy(e['lat'], e['lon']); pts.append([k, x, y])
# bâtiments
bat = []
for e in E:
    if e['type'] != 'way' or 'building' not in e.get('tags', {}) or len(e.get('geometry', [])) < 4: continue
    g = e['geometry']; P = []
    for p in g[:-1]: x, y = xy(p['lat'], p['lon']); P += [int(round(x)), int(round(y))]
    la = sum(p['lat'] for p in g) / len(g); lo = sum(p['lon'] for p in g) / len(g)
    lv = e['tags'].get('building:levels', ''); lv = int(lv) if lv.isdigit() else 0
    bat.append([P, round(alt(la, lo)), lv])
# eau / mer : la mer = relief à 0 ; on garde les zones d'eau et de forêt
zones = []
for e in E:
    if e['type'] != 'way': continue
    t = e.get('tags', {}); k = 'eau' if t.get('natural') == 'water' or t.get('landuse') in ('basin', 'reservoir') else 'bois' if t.get('natural') == 'wood' or t.get('landuse') == 'forest' else None
    if k and len(e.get('geometry', [])) >= 4: zones.append([k, [int(round(v)) for p in e['geometry'] for v in xy(p['lat'], p['lon'])]])
res = {'origine': [LA0, LO0], 'source': '© contributeurs OpenStreetMap (ODbL) · Copernicus GLO-30', 'noeuds': noeuds, 'aretes': aretes, 'points': pts, 'batiments': bat, 'zones': zones}
json.dump(res, open(out, 'w'), separators=(',', ':'))
print(len(noeuds), 'noeuds', len(aretes), 'tronçons', round(sum(a['L'] for a in aretes) / 1000, 1), 'km', len(pts), 'points', len(bat), 'bâtiments', len(zones), 'zones')
