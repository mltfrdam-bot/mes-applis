#!/usr/bin/env python3
"""🛒 Base Open Food Facts « France » compacte pour le carnet (hors ligne).
Lit l'export CSV d'Open Food Facts (tabulations, gzip) sur l'entrée standard ou un fichier,
garde les produits vendus en France ou à La Réunion qui ont au moins énergie + glucides + protéines + lipides,
et écrit un TSV compact, trié par nom (gzip) :
code, nom, nom_normalisé, marque, quantité, ml(1/0), reunion(1/0), kcal, glucides, sucres, lipides, satures, proteines, fibres, sel  (pour 100 g ou 100 ml),
nutriscore (a à e, vide si inconnu), nova (1 à 4, vide si inconnu)
Usage : python3 off_france.py export.csv.gz sortie.tsv.gz   (marche aussi dans Termux)"""
import gzip, sys, unicodedata, re, io

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def num(v, maxi):
    try:
        x = float(v.replace(",", "."))
    except Exception:
        return None
    if x != x or x < 0 or x > maxi:
        return None
    return x

def f(x):
    return "" if x is None else ("%g" % round(x, 2))

def main(src, dst):
    sortie, vus, lus = [], set(), 0
    with gzip.open(src, "rt", encoding="utf-8", errors="replace", newline="") as fh:
        tete = fh.readline().rstrip("\n").split("\t")
        ix = {k: i for i, k in enumerate(tete)}
        def col(r, k):
            i = ix.get(k)
            return r[i] if i is not None and i < len(r) else ""
        for ligne in fh:
            lus += 1
            r = ligne.rstrip("\n").split("\t")
            pays = col(r, "countries_tags")
            if "en:france" not in pays and "en:reunion" not in pays:
                continue
            nom = col(r, "product_name").strip() or col(r, "generic_name").strip()
            code = col(r, "code").strip()
            if not nom or not code.isdigit():
                continue
            kc = num(col(r, "energy-kcal_100g"), 950)
            if kc is None:
                kj = num(col(r, "energy_100g"), 4000)
                kc = kj / 4.184 if kj is not None else None
            g, p, l = num(col(r, "carbohydrates_100g"), 100), num(col(r, "proteins_100g"), 100), num(col(r, "fat_100g"), 100)
            if kc is None or g is None or p is None or l is None:
                continue
            calc = 4 * g + 4 * p + 9 * l
            if calc > 0 and abs(calc - kc) > max(40, kc * 0.5):
                continue  # chiffres incohérents
            if code in vus:
                continue
            vus.add(code)
            marque = col(r, "brands").split(",")[0].strip()
            qte = col(r, "quantity").strip()[:20]
            ml = 1 if re.search(r"\d\s*(ml|cl|dl|l|litres?)\b", qte.lower()) else 0
            reu = 1 if "en:reunion" in pays else 0
            nom = re.sub(r"\s+", " ", nom)[:80]
            ns = col(r, "nutriscore_grade").strip().lower()
            ns = ns if ns in ("a", "b", "c", "d", "e") else ""
            nova = col(r, "nova_group").strip()[:1]
            nova = nova if nova in ("1", "2", "3", "4") else ""
            sortie.append((norm(nom + " " + marque), "\t".join([code, nom, norm(nom + " " + marque), marque[:30], qte, str(ml), str(reu), f(kc), f(g),
                f(num(col(r, "sugars_100g"), 100)), f(l), f(num(col(r, "saturated-fat_100g"), 100)), f(p), f(num(col(r, "fiber_100g"), 100)), f(num(col(r, "salt_100g"), 100)), ns, nova])))
    sortie.sort(key=lambda x: x[0])
    with gzip.open(dst, "wt", encoding="utf-8", compresslevel=9) as out:
        out.write("#off-france\t%d\tv2\n" % len(sortie))
        for _, t in sortie:
            out.write(t.replace("\n", " ") + "\n")
    print("lus : %d, gardés : %d" % (lus, len(sortie)))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
