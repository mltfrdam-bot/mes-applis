/* Journal d'activité (APK) — le cœur, sans écran : données, import du Hub, fusion, descriptif, lignes de l'historique.
   Chargé par index.html, et testé seul par tests/test-noyau.js (node).
   Règle n° 1 : aucune donnée perdue. Une fusion n'écrase jamais rien, et dit tout ce qu'elle a ajouté. */
(function (g) {
"use strict";
const Integre = (typeof module !== "undefined" && module.exports) ? require("./donnees-integrees.js") : g.DonneesIntegrees;

const FORMAT = "journal-activite";
const CLE_COURSES = "footing-courses";
/* clés du Journal dans le Hub (v31) */
const CLES_HUB = ["footing-courses", "act-courante", "acts-perso", "acts-masquees", "pompes-journee", "pompes-jour-opt", "pompes-opt", "pompes-encours",
  "pompes-det-niveau", "pompes-det-log", "h10-rec", "impact-reglage", "impact-essais", "fant-opt", "frac-opt"];
const CLES_LISTES = ["conges", "coros-nuits", "notes-plus-tard", "adversaires", "seance-evts", "acts-perso", "acts-masquees", "acts-supprimees", "sas-direct", "echauffements", "materiel-usage", "pompes-det-log", "impact-essais", "ftp-hist", "seances-ht", "parcours-ht", "enr-annules", "vfc-tests", "sorties-prevues", "te-coros", "jours-incomplets", "calories-rep", "amazfit-jours", "coros-vfc"];   // listes : on complète (ftp-hist : essai 40, seances-ht : essai 41)
const CLES_EN_COURS = ["pompes-journee", "pompes-encours", "h10-rec"];                    // séance non terminée dans le Hub

/* ===== Anciennes pompes (Carnet + journée du 30/08/2025) =====
   02/01/2027 : elles passent du code de l'appli à la base du téléphone (réglage « pompes-anciennes », donc dans la sauvegarde et la fusion).
   Tant que la copie n'existe pas, on lit encore donnees-integrees.js. Ce fichier sera retiré quand la copie sera confirmée. */
const CLE_ANCIENNES = "pompes-anciennes";
const anciennesOk = (a) => !!(a && Array.isArray(a.carnet) && a.carnet.every(x => x && x.nom && Array.isArray(x.tl)) && a.jour && Array.isArray(a.jour.tl) && Array.isArray(a.jour.cut) && Array.isArray(a.jour.offs));
function anciennesCopie(base) { try { const a = JSON.parse((base && base.reglages && base.reglages[CLE_ANCIENNES]) || "null"); return anciennesOk(a) ? a : null; } catch (e) { return null; } }
function anciennes(base) { return anciennesCopie(base) || (Integre ? { carnet: Integre.CARNET_POMPES, jour: Integre.JOUR_3008 } : { carnet: [], jour: null }); }
/* copie dans la base ; rend true si elle vient d'être faite (jamais refaite, jamais écrasée) */
function anciennesGarder(base) { if (anciennesCopie(base) || !Integre) return false; const a = { carnet: Integre.CARNET_POMPES, jour: Integre.JOUR_3008 }; if (!anciennesOk(a)) return false; base.reglages[CLE_ANCIENNES] = JSON.stringify(a); return true; }
function anciennesTxt(base) { const a = anciennesCopie(base); if (!a) return ""; return pl(a.carnet.length, "séance") + " du Carnet (" + nb(a.carnet.reduce((s, x) => s + x.tl.length, 0)) + " pompes) + journée du 30/08/2025 (" + nb(a.jour.tl.length) + " pompes)"; }

/* ===== Activités ===== */
const ACTS = [["footing", "🏃", "Course"], ["tennis", "🎾", "Tennis"], ["pompes", "💪", "Pompes"], ["muscu", "🏋️", "Muscu"], ["velo", "🚴", "Vélo"], ["marche", "🚶", "Marche"], ["salon", "🏠", "Course au salon"], ["ht", "🚲", "Home-trainer"]];
function actInfo(a) { const x = ACTS.find(y => y[0] === a); if (x) return { id: a, icone: x[1], nom: x[2] };
  if (a === "chantier") return { id: a, icone: "🏗️", nom: "Chantier" }; return { id: a, icone: "✳️", nom: String(a || "Activité") }; }
function actNom(a) { const i = actInfo(a); return i.icone + " " + i.nom; }
function lireListe(v) { try { const l = JSON.parse(v || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function toutesActs(base) { const l = ACTS.map(x => x[0]), sup = lireListe(base.reglages["acts-supprimees"]); lireListe(base.reglages["acts-perso"]).forEach(a => { if (typeof a === "string" && a && !l.includes(a) && !sup.includes(a)) l.push(a); }); return l; }
/* 🗑 (1.17) une activité créée par l'utilisateur : retirée de la liste. Ses séances restent dans l'Historique.
   Elle est aussi notée dans « acts-supprimees » pour qu'une vieille sauvegarde fusionnée ne la fasse pas revenir. */
const actPerso = (base, a) => !ACTS.some(x => x[0] === a) && toutesActs(base).includes(a);
function actSupprimer(base, a) { if (!actPerso(base, a)) return false; const R = base.reglages;
  R["acts-perso"] = JSON.stringify(lireListe(R["acts-perso"]).filter(x => x !== a)); R["acts-masquees"] = JSON.stringify(lireListe(R["acts-masquees"]).filter(x => x !== a));
  const sup = lireListe(R["acts-supprimees"]); if (!sup.includes(a)) sup.push(a); R["acts-supprimees"] = JSON.stringify(sup);
  if (R["act-courante"] === a) R["act-courante"] = actsVisibles(base)[0] || "tennis"; return true; }
function actRecreer(base, a) { const R = base.reglages; R["acts-supprimees"] = JSON.stringify(lireListe(R["acts-supprimees"]).filter(x => x !== a)); }
/* ➜ une activité devient un exercice de Muscu (fiche créée, ajouté à l'enchaînement) */
function actVersExo(base, a) { if (!actSupprimer(base, a)) return null; const e = exoAjouter(base, a); if (!e) return null; const p = programmeLire(base); if (!p.includes(e.nom)) { p.push(e.nom); programmeEcrire(base, p); } return e; }
/* 🗑 un exercice (sauf les pompes) : retiré de la liste et de l'enchaînement. Ses séances restent dans l'Historique. */
function exoSupprimer(base, nom) { if (nom === "Pompes") return false; const l = exosLire(base), i = l.findIndex(x => x.nom === nom); if (i < 0) return false; l.splice(i, 1); exosEcrire(base, l);
  programmeEcrire(base, lireListe(base.reglages["muscu-programme"]).filter(x => x !== nom)); return true; }
const CLES_SUPPR = ["exos", "pompes-opt", "muscu-programme", "acts-perso", "acts-masquees", "acts-supprimees", "act-courante"];
/* photo des réglages touchés, pour « Annuler » pendant 10 s */
function photoReglages(base) { const o = {}; CLES_SUPPR.forEach(k => { o[k] = base.reglages[k]; }); return o; }
function remettreReglages(base, o) { CLES_SUPPR.forEach(k => { if (o[k] === undefined) delete base.reglages[k]; else base.reglages[k] = o[k]; }); }
function actsVisibles(base) { const m = lireListe(base.reglages["acts-masquees"]); return toutesActs(base).filter(a => !m.includes(a)); }

/* ===== Dates et durées : toujours à l'heure de La Réunion ===== */
const TZ = "Indian/Reunion";
const f = (o) => new Intl.DateTimeFormat("fr-FR", Object.assign({ timeZone: TZ }, o));
const F_JOUR = f({ weekday: "short", day: "2-digit", month: "2-digit" }), F_JOURAN = f({ weekday: "short", day: "2-digit", month: "2-digit", year: "2-digit" });
const F_DATE = f({ day: "2-digit", month: "2-digit", year: "numeric" }), F_H = f({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), F_HS = f({ hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
const F_AN = f({ year: "numeric" });
const annee = (t) => F_AN.format(new Date(t));
function jourCourt(t, ref) { return annee(t) === annee(ref == null ? Date.now() : ref) ? F_JOUR.format(new Date(t)) : F_JOURAN.format(new Date(t)); }
const dateFr = (t) => F_DATE.format(new Date(t));
const heure = (t) => F_H.format(new Date(t));
const heureS = (t) => F_HS.format(new Date(t));
const dateHeure = (t) => dateFr(t) + " " + heure(t);
function horodatage(t) { const p = {}; f({ year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(t)).forEach(x => p[x.type] = x.value);
  return p.year + "-" + p.month + "-" + p.day + "_" + p.hour + "h" + p.minute; }
const reunion = (an, mois, jour, h, min) => Date.UTC(an, mois - 1, jour, h - 4, min);   // La Réunion = UTC+4, sans heure d'été
const gm = (s) => { s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const hm = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + " h " + String(m).padStart(2, "0") : m + " min"; };
const s1 = (ms) => (ms / 1000).toFixed(1).replace(".", ",");
const mmss = (ms) => { const s = ms / 1000, m = Math.floor(s / 60); return m + ":" + (s % 60).toFixed(1).padStart(4, "0").replace(".", ","); };
const v1 = (x) => x.toFixed(1).replace(".", ",");
const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const pl = (n, mot, plur) => n + " " + (n > 1 ? (plur || mot + "s") : mot);

/* ===== Libellé d'une note (repris de la v31) ===== */
const NOMS5 = { 1: "Très facile", 2: "Facile", 3: "Normal", 4: "J'accélère", 5: "À fond" };
const DIFF = ["😌 Très facile", "🙂 Facile", "😐 Moyen", "😤 Difficile", "🥵 Très difficile"];
function libelle(x) {
  if (x.frac) { const q = x.frac; return "⏱ Répét. " + q.rep + " — " + (q.mode === "dist" ? q.cible + " m en " + mmss(q.temps) : s1(q.temps) + " s, " + Math.round(q.dist) + " m") +
    (q.dur ? " — dur à " + s1(q.dur.t) + " s / " + Math.round(q.dur.d) + " m" : " — bonnes sensations") +
    (q.acc ? " — accélère à " + s1(q.acc.t) + " s / " + Math.round(q.acc.d) + " m" + (q.dur ? "" : " (double appui)") : q.dur ? " — n'a pas pu réaccélérer" : "") +
    (q.rpe ? " — ressenti " + q.rpe : "") + (q.fcMax ? " — FC moy " + q.fcMoy + " / max " + q.fcMax : ""); }
  if (x.tr) return "🧭 " + x.tr + (x.sens ? " — " + x.sens : "") + (x.dom ? " — " + x.dom : "") + (x.zone ? " (" + x.zone + ")" : "");
  if (x.boire) return "💧 Boisson : " + x.boire; if (x.manger) return "🍎 Manger : " + x.manger; if (x.arret) return "⏸ Arrêt : " + x.arret;
  if (x.douleur) return "⚠️ Douleur : " + x.douleur; if (x.sensLibre) return "Sensation : " + x.sensLibre;
  if (x.h10rec) { const R = x.h10rec, r = R.res || {}, g = gpsBilan(R), avecH10 = (R.l || []).length > 0;
    if (R.velo) return "🚲 Home-trainer : " + veloResume(R.velo).join(" · ") + (r.fcMoy ? ", ❤️ moy " + r.fcMoy + " / max " + r.fcMax : "");
    if (R.importe && g) return "⌚ " + R.importe.montre + " : " + (g.ok ? kmTxt(g.dist) + " en " + chrono(g.temps) + " (" + g.allure + ")" : "aucune position") + (r.fcMoy ? ", ❤️ moy " + r.fcMoy + " / max " + r.fcMax : "");
    return (g ? "🛰 " + (g.ok ? kmTxt(g.dist) + " en " + chrono(g.temps) + " (" + g.allure + ")" : "GPS : aucune position reçue") + (avecH10 ? " — " : "") : "") +
      (avecH10 || !g ? "📡 H10 : " + hm(r.duree || 0) + ", actif " + hm(r.actif || 0) + ", " + (r.pics || 0) + " impacts" + (r.fcMoy ? ", ❤️ moy " + r.fcMoy + " / max " + r.fcMax : "") : ""); }
  if (x.pjour) return "📅 Journée pompes : " + x.pjour.res;
  if (x.reps) return "🏋️ " + x.reps.exo + " : " + x.reps.res + " (séries " + (x.reps.series || []).join("-") + (x.reps.reposMoy ? ", repos moyen " + gm(x.reps.reposMoy) : "") + ")";
  if (x.pompes && x.pompes.diffs) return "👻 Pompes : " + x.pompes.res + " — " + (x.pompes.series || []).map((n, i) => n + (x.pompes.diffs[i] != null && DIFF[x.pompes.diffs[i]] ? DIFF[x.pompes.diffs[i]].split(" ")[0] : "")).join(" ");
  if (x.pompes) return "👻 Pompes : " + x.pompes.res + " (séries " + (x.pompes.series || []).join("-") + (x.pompes.reposMoy ? ", repos moyen " + gm(x.pompes.reposMoy) : "") + ")";
  if (x.ghost) return "👻 Contre « " + x.ghost.contre + " » — " + x.ghost.res;
  if (x.fracDebut) return "⏱ Début fractionné : " + x.fracDebut; if (x.fracFin) return "⏱ Fin fractionné";
  if (x.n) return NOMS5[x.n] || String(x.n); if (x.km) return "📍 Km " + x.km; if (x.rep) return "📍 Repère " + x.rep;
  return (x.voix ? "🎤 " : "📝 ") + (x.note || ""); }

/* ===== Base de l'appli ===== */
function baseVide() { return { format: FORMAT, version: 1, courses: [], reglages: {}, imports: [], corbeille: [] }; }
function baseValide(b) { return !!b && typeof b === "object" && b.format === FORMAT && Array.isArray(b.courses) && !!b.reglages && typeof b.reglages === "object"; }
function normaliser(b) { if (!Array.isArray(b.imports)) b.imports = []; if (!Array.isArray(b.corbeille)) b.corbeille = []; b.courses.forEach(c => { if (!Array.isArray(c.notes)) c.notes = []; }); return b; }

/* écriture stable d'une valeur (clés triées) : sert à savoir si deux éléments sont identiques */
function stable(v) { if (v === null || typeof v !== "object") return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
  return "{" + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ":" + stable(v[k])).join(",") + "}"; }
const TYPES = ["pompes", "reps", "pjour", "h10rec", "ghost", "frac", "tr", "boire", "manger", "arret", "douleur", "sensLibre", "fracDebut", "fracFin", "n", "km", "rep", "note"];
function typeNote(n) { return TYPES.find(k => n[k] != null) || "autre"; }
const idSeance = (c) => String(c.id != null ? c.id : c.debut);

/* ===== Lecture d'une sauvegarde du Hub =====
   Le Journal n'a pas d'identifiant fixe dans le Hub : on le reconnaît à sa clé « footing-courses ». */
function extraireHub(sv) { const journaux = []; const don = sv.donnees || {};
  Object.keys(don).forEach(id => { const ls = (don[id] || {}).localStorage || {}; if (typeof ls[CLE_COURSES] !== "string") return;
    const a = (sv.applis || []).find(x => x.id === id) || {}; journaux.push({ id, nom: a.nom || id, version: a.version != null ? String(a.version) : "", localStorage: ls }); });
  return { type: "hub", creeeLe: sv.creeeLe || "", hub: sv.hub || "", journaux }; }

/* Transforme les données d'un Journal du Hub en « paquet » à fusionner.
   Décision de l'utilisateur (12/11/2026) : la tuile « Muscu » du Hub, c'était les pompes → ces séances passent en « Pompes »
   (l'activité d'origine reste notée dans actOrigine). */
function paquetDepuisHub(j) { const ls = j.localStorage || {}; let courses;
  try { courses = JSON.parse(ls[CLE_COURSES] || "[]"); } catch (e) { throw new Error("L'historique du Journal est illisible dans ce fichier."); }
  if (!Array.isArray(courses)) throw new Error("L'historique du Journal est illisible dans ce fichier.");
  let muscu = 0;
  courses.forEach(c => { if (c.id == null) c.id = c.debut; if (!Array.isArray(c.notes)) c.notes = [];
    if (c.act === "muscu") { c.act = "pompes"; c.actOrigine = "muscu"; muscu++; }
    c.notes.forEach(n => { if (n.h10rec && n.h10rec.act === "muscu") { n.h10rec.act = "pompes"; n.h10rec.actOrigine = "muscu"; } }); });
  const reglages = {}; Object.keys(ls).forEach(k => { if (k !== CLE_COURSES && typeof ls[k] === "string") reglages[k] = ls[k]; });
  if (reglages["act-courante"] === "muscu") reglages["act-courante"] = "pompes";
  return { courses, reglages, muscu }; }

/* ===== Fusion : ajoute ce qui manque, n'écrase jamais =====
   Séances reconnues par leur identifiant, notes par leur heure + leur type. Rejouable : un 2e import n'ajoute rien. */
function fusionner(base, paquet) {
  const b = { seances: { aj: 0, pres: 0 }, notes: { aj: 0, pres: 0, diff: 0 }, reglages: { aj: 0, pres: 0, completes: 0, diff: 0 }, seancesAj: [], notesAj: [], cles: [] };
  const index = new Map(); base.courses.forEach(c => index.set(idSeance(c), c));
  const jetees = clesCorbeille(base); b.corbeille = 0;   // ce que l'utilisateur a supprimé n'est jamais remis par une fusion
  (paquet.courses || []).forEach(c => { const cur = index.get(idSeance(c));
    if (!cur) { const copie = JSON.parse(JSON.stringify(c)); if (!Array.isArray(copie.notes)) copie.notes = [];
      const avant = copie.notes.length; copie.notes = copie.notes.filter(n => !jetees.has(cleCorbeille(idSeance(copie), n))); b.corbeille += avant - copie.notes.length; if (avant && !copie.notes.length) return;
      base.courses.push(copie); index.set(idSeance(copie), copie);
      b.seances.aj++; b.seancesAj.push(copie); copie.notes.forEach(n => { b.notes.aj++; b.notesAj.push({ c: copie, n }); }); return; }
    b.seances.pres++; let ajout = false;
    (c.notes || []).forEach(n => { if (jetees.has(cleCorbeille(idSeance(cur), n))) { b.corbeille++; return; } const memes = cur.notes.filter(x => x.t === n.t && typeNote(x) === typeNote(n));
      if (!memes.length) { const copie = JSON.parse(JSON.stringify(n)); cur.notes.push(copie); b.notes.aj++; b.notesAj.push({ c: cur, n: copie }); ajout = true; }
      else if (memes.some(x => stable(x) === stable(n))) b.notes.pres++;
      else { b.notes.pres++; b.notes.diff++; } });
    if (ajout) cur.notes.sort((x, y) => x.t - y.t);
    ["close", "actOrigine", "cardio"].forEach(k => { if (cur[k] == null && c[k] != null) cur[k] = c[k]; }); });
  base.courses.sort((x, y) => (x.debut || 0) - (y.debut || 0));
  Object.keys(paquet.reglages || {}).forEach(k => { const v = paquet.reglages[k], cur = base.reglages[k];
    if (cur == null) { base.reglages[k] = v; b.reglages.aj++; b.cles.push([k, "ajouté"]); return; }
    if (cur === v) { b.reglages.pres++; b.cles.push([k, "déjà là"]); return; }
    if (CLES_LISTES.includes(k)) { let a, e; try { a = JSON.parse(cur); e = JSON.parse(v); } catch (x) { a = null; }
      if (Array.isArray(a) && Array.isArray(e)) { const vus = new Set(a.map(stable)); let n = 0; e.forEach(x => { if (!vus.has(stable(x))) { a.push(x); vus.add(stable(x)); n++; } });
        if (n) { base.reglages[k] = JSON.stringify(a); b.reglages.completes++; b.cles.push([k, "complété (+" + n + ")"]); } else { b.reglages.pres++; b.cles.push([k, "déjà là"]); } return; } }
    b.reglages.diff++; b.cles.push([k, "différent : valeur actuelle gardée"]); });
  return b; }

/* ===== Inventaire d'un lot de notes ===== */
function trousH10(R) { const l = R.l || [], t = []; let prec = 0; l.forEach(x => { if (x[0] - prec > 60) t.push({ a: prec, duree: x[0] - prec }); prec = x[0]; }); return t; }
function testsDe(n) { let k = 0; const compte = (x) => { if (x && x.polar != null) k++; };
  if (n.pompes && n.pompes.test) n.pompes.test.forEach(compte); if (n.pjour && n.pjour.seances) n.pjour.seances.forEach(z => (z.test || []).forEach(compte)); return k; }
function inventaire(seances, notes) { const r = { seances: seances.length, vides: seances.filter(c => !(c.notes || []).length), notes: notes.length, pompesN: 0, pompes: 0, journeesN: 0, journees: 0, h10: 0, h10Sec: 0, tests: 0, fantomes: 0, fracs: 0 };
  notes.forEach(({ n }) => {
    if (n.pompes) { r.pompesN++; r.pompes += n.pompes.total != null ? n.pompes.total : (n.pompes.tl || []).length; }
    if (n.pjour) { r.journeesN++; r.journees += n.pjour.total != null ? n.pjour.total : (n.pjour.tl || []).length; }
    if (n.h10rec) { r.h10++; r.h10Sec += (n.h10rec.l || []).length; }
    r.tests += testsDe(n); if (n.ghost) r.fantomes++; if (n.frac) r.fracs++; });
  return r; }
const paires = (courses) => [].concat(...courses.map(c => (c.notes || []).map(n => ({ c, n }))));

/* ===== Lignes de l'Historique =====
   Une ligne par séance. Un enregistrement H10 a sa propre ligne, rangée dans SON activité et à SON heure de début
   (dans la v31, il pouvait se retrouver dans la séance d'une autre activité). Les séances vides ne sont pas affichées. */
function seriesDe(tl) { const l = []; let c = null; (tl || []).forEach((t, i) => { if (!c || t - tl[i - 1] > 5) { c = []; l.push(c); } c.push(t); }); return l.map(x => x.length); }
function detailNote(n) { return heure(n.t) + " — " + libelle(n) + (n.fc ? " ❤️" + n.fc : ""); }
function ligneH10(c, n) { const R = n.h10rec, r = R.res || {}, tr = trousH10(R), total = tr.reduce((a, x) => a + x.duree, 0), g = gpsBilan(R), avecH10 = (R.l || []).length > 0 && !R.importe, S = salonBilan(R);
  const V = R.velo, res = V ? veloResume(V) : g ? (g.ok ? [kmTxt(g.dist), g.allure] : ["GPS : aucune position"]) : S ? (S.ok ? [kmTxt(S.dist) + " (Pod)", pl(S.tours, "tour"), S.allure] : ["Pod absent"]) : ["H10", pl(r.pics || 0, "impact")]; if (r.fcMoy) res.push("❤️ " + r.fcMoy + " / " + r.fcMax); if (g && avecH10) res.push(pl(r.pics || 0, "impact")); if (R.importe) res.push("⌚ " + R.importe.montre); if (R.echaufInclus) res.push("🔥 échauffement compté"); { const c = chargeR(R); if (c != null) res.push("📈 " + chargeEntTxt(c)); }
  const alerte = tr.length ? "⚠️ " + pl(tr.length, "trou") + " (" + Math.round(total / 60) + " min)" : (R.coupe ? "⚠️ enregistrement coupé" : "");
  const det = [detailNote(n)]; tr.forEach(x => det.push("⚠️ trou de " + v1(x.duree / 60) + " min à " + heure((R.debut || n.t) + x.a * 1000)));
  (R.deconnexions || []).forEach(x => det.push("ceinture perdue " + dureeCourte(x[1]) + " à " + heure((R.debut || n.t) + x[0] * 1000)));
  if (R.coupures) det.push(pl(R.coupures, "reprise") + " après fermeture de l'appli");
  if (S && S.ok && S.kms.length) det.push("Par km : " + S.kms.map(k => (k.partiel ? "reste " + k.d + " m en " : "") + chrono(k.t)).join(" · "));
  if (g && g.ok) { if (g.kms.length) det.push("Par km : " + g.kms.map(k => (k.partiel ? "reste " + k.d + " m en " : "") + chrono(k.t)).join(" · ")); if (g.tours.length) det.push("Mes tours : " + g.tours.map(k => k.n + ") " + kmTxt(k.d) + " en " + chrono(k.t)).join(" · ")); }
  return avecRessenti({ id: "h" + idSeance(c) + "-" + n.t, t: R.debut || n.t, act: R.act || c.act || "footing", duree: g ? Math.max(g.duree, r.duree || 0) : (S ? Math.max(r.duree || 0, Math.round(((R.fin || R.debut) - R.debut) / 1000)) : r.duree || (R.l || []).length), pompes: 0, dist: g && g.ok ? g.dist : S && S.ok ? S.dist : 0, resultat: res.join(" · "), alerte, source: "", detail: det, trous: tr, ref: { c, n } }, n); }
/* ===== ⏳ Sas de départ (1.18) : préparation avant la séance, échauffement gardé à part =====
   « sas-direct » : activités qui démarrent sans préparation. « echauffements » : un résumé par échauffement
   { act, debut, fin, fc: [une valeur toutes les 5 s], impacts }, relié à la séance qui commence dans les 15 min. */
const sasDirect = (base, act) => lireListe(base.reglages["sas-direct"]).includes(act);
function sasDirectRegler(base, act, oui) { const l = lireListe(base.reglages["sas-direct"]).filter(x => x !== act); if (oui) l.push(act); base.reglages["sas-direct"] = JSON.stringify(l); }
function echauffementNoter(base, e) { if (!e || !(e.fin > e.debut) || e.fin - e.debut < 20000) return null;
  const x = { act: String(e.act || ""), debut: Math.round(e.debut), fin: Math.round(e.fin), fc: (e.fc || []).filter(v => v > 0).slice(-1440).map(Math.round), impacts: Math.max(0, Math.round(e.impacts || 0)) };
  const l = lireListe(base.reglages["echauffements"]); l.push(x); base.reglages["echauffements"] = JSON.stringify(l.slice(-400)); return x; }
function echauffementPour(liste, R) { if (!R || !R.debut || R.echaufInclus) return null; const l = Array.isArray(liste) ? liste : []; let m = null;
  l.forEach(e => { const ec = R.debut - e.fin; if (ec >= -5000 && ec <= 15 * 60000 && (!m || e.fin > m.fin)) m = e; }); return m; }
function echauffementTxt(e) { if (!e) return ""; const fc = e.fc || [], s = Math.round((e.fin - e.debut) / 1000);
  return "Échauffement avant la séance : " + gm(s) + (fc.length ? " · ❤️ moy " + Math.round(fc.reduce((a, v) => a + v, 0) / fc.length) + " / max " + Math.max(...fc) : "") + (e.impacts ? " · " + pl(e.impacts, "impact") : "") + " (pas compté dans la séance : ➕ dans l'Historique pour l'ajouter)"; }
function avecEchauffement(x, e) { if (!e) return x; x.echauf = e; x.resultat += " · 🔥 échauffement " + gm(Math.round((e.fin - e.debut) / 1000)); x.detail.unshift("🔥 " + echauffementTxt(e)); return x; }
/* ➕ Échauffement compté dans la séance (essai 72, validé le 11/12/2026 : séance démarrée en retard).
   Les mesures de l'échauffement (FC toutes les 5 s, impacts en total) deviennent des secondes NÉGATIVES avant le départ :
   le début de la séance ne bouge pas (fichiers et liens gardés), on peut tout retirer (↩). Impacts répartis à parts égales. */
function echauffementInclure(base, R) { if (!R || R.echaufInclus || R.importe) return null; const e = echauffementPour(lireListe(base.reglages["echauffements"]), R); if (!e) return null;
  const fc = (e.fc || []).filter(v => v > 0), sec = Math.round((e.fin - e.debut) / 1000), fin0 = Math.round((e.fin - R.debut) / 1000), n = fc.length * 5; if (!n) return null;
  const imp = Math.max(0, e.impacts || 0), L = [];
  for (let i = 0; i < n; i++) { const s0 = Math.min(-1, fin0 - n + i); L.push([s0, fc[Math.floor(i / 5)], 0, 0, Math.floor((i + 1) * imp / n) - Math.floor(i * imp / n)]); }
  const reel = (R.l || []).filter(x => x[0] >= 0), tous = L.concat(reel), r = Object.assign({}, R.res || {}), fcs = tous.map(x => x[1]).filter(v => v > 0);
  R.echaufInclus = { debut: e.debut, fin: e.fin, sec, mesures: n, impacts: imp, resAvant: R.res || {}, le: Date.now() };
  r.pics = (r.pics || 0) + imp; r.duree = (r.duree || reel.length) + sec; if (fcs.length) { r.fcMoy = Math.round(fcs.reduce((a, v) => a + v, 0) / fcs.length); r.fcMax = Math.max(...fcs); }
  R.res = r; R.l = tous; return { sec, mesures: n, impacts: imp }; }
function echauffementRetirer(R) { if (!R || !R.echaufInclus) return false; R.l = (R.l || []).filter(x => x[0] >= 0); R.res = R.echaufInclus.resAvant || {}; delete R.echaufInclus; return true; }
function echaufInclusTxt(R) { const E = R && R.echaufInclus; if (!E) return ""; return "🔥 Échauffement de " + gm(E.sec) + " compté dans la séance (" + pl(E.impacts, "impact") + ", FC toutes les 5 s" + (E.mesures < E.sec - 30 ? " sur les " + gm(E.mesures) + " gardées" : "") + ")"; }
/* ===== 🧰 Suivi du matériel (1.19) : cordage, balles, baskets, home-trainer… =====
   Réglage « materiel » : [{ id, nom, icone, acts, seuilH (heures, 0 = aucun), seuilKm, debut, enService, plusTop, histo, alerte }].
   Les compteurs se recalculent à partir de l'Historique : séances des activités reliées depuis « debut ».
   « materiel-usage » (liste fusionnée) : au démarrage d'une séance, le matériel en service ce jour-là { t, act, ids }. */
const MAT_MODELES = { cordage: { nom: "Cordage raquette", icone: "🎾", acts: ["tennis"], seuilH: 30, seuilKm: 0 }, balles: { nom: "Balles", icone: "🟡", acts: ["tennis"], seuilH: 0, seuilKm: 0 },
  baskets: { nom: "Baskets", icone: "👟", acts: ["footing", "marche"], seuilH: 0, seuilKm: 600 }, ht: { nom: "Home-trainer", icone: "🚲", acts: ["ht"], seuilH: 0, seuilKm: 0 }, autre: { nom: "Matériel", icone: "🧰", acts: [], seuilH: 0, seuilKm: 0 } };
const MAT_ICONES = ["🎾", "🟡", "👟", "🚲", "🏸", "🧢", "🩳", "🎒", "⌚", "🧰"];
const matCompte = (x) => ({ t: Math.round(Number(x.t) || 0), sec: Math.round(Number(x.sec) || 0), imp: Math.round(Number(x.imp) || 0), m: Math.round(Number(x.m) || 0) });
function matLire(base) { return lireListe(base.reglages["materiel"]).filter(x => x && x.id && x.nom).map(x => ({ id: String(x.id), nom: String(x.nom).slice(0, 40), icone: typeof x.icone === "string" && x.icone.length <= 8 ? x.icone : "🧰",
    acts: Array.isArray(x.acts) ? x.acts.filter(a => typeof a === "string") : [], seuilH: Math.max(0, Number(x.seuilH) || 0), seuilKm: Math.max(0, Number(x.seuilKm) || 0), debut: Number(x.debut) || 0, cree: Number(x.cree) || 0, enService: x.enService !== false,
    plusTop: x.plusTop ? matCompte(x.plusTop) : null, histo: Array.isArray(x.histo) ? x.histo.map(h => ({ debut: Number(h.debut) || 0, fin: Number(h.fin) || 0, sec: Math.round(h.sec || 0), imp: Math.round(h.imp || 0), m: Math.round(h.m || 0), n: Math.round(h.n || 0), plusTop: h.plusTop ? matCompte(h.plusTop) : null })) : [], alerte: Number(x.alerte) || 0 })); }
const matEcrire = (base, l) => { base.reglages["materiel"] = JSON.stringify(l); };
function matAjouter(base, modele, nom, debut) { const M = MAT_MODELES[modele] || MAT_MODELES.autre, l = matLire(base), id = "m" + Date.now().toString(36) + l.length;
  const e = { id, nom: String(nom || M.nom).trim().slice(0, 40) || M.nom, icone: M.icone, acts: M.acts.slice(), seuilH: M.seuilH, seuilKm: M.seuilKm, debut: Number(debut) || Date.now(), cree: Date.now(), enService: true, plusTop: null, histo: [], alerte: 0 };
  l.push(e); matEcrire(base, l); return e; }
function matRegler(base, id, ch) { const l = matLire(base), e = l.find(x => x.id === id); if (!e) return null;
  if (ch.nom != null && String(ch.nom).trim()) e.nom = String(ch.nom).trim().slice(0, 40); if (ch.icone != null && MAT_ICONES.includes(ch.icone)) e.icone = ch.icone;
  if (ch.act != null) { const i = e.acts.indexOf(ch.act); if (i >= 0) e.acts.splice(i, 1); else e.acts.push(ch.act); }
  if (ch.seuilH != null) e.seuilH = Math.min(2000, Math.max(0, Math.round(Number(ch.seuilH) * 2) / 2)); if (ch.seuilKm != null) e.seuilKm = Math.min(20000, Math.max(0, Math.round(Number(ch.seuilKm))));
  if (ch.debut != null && Number(ch.debut) > 0) { e.debut = Number(ch.debut); e.alerte = 0; } if (ch.enService != null) e.enService = !!ch.enService;
  if (ch.seuilH != null || ch.seuilKm != null) e.alerte = 0; matEcrire(base, l); return e; }
function matSupprimer(base, id) { const l = matLire(base), i = l.findIndex(x => x.id === id); if (i < 0) return false; l.splice(i, 1); matEcrire(base, l); return true; }
function matUsageNoter(base, act, t) { const ids = matLire(base).filter(x => x.enService && x.acts.includes(act)).map(x => x.id); const l = lireListe(base.reglages["materiel-usage"]); l.push({ t: Math.round(t), act, ids }); base.reglages["materiel-usage"] = JSON.stringify(l.slice(-600)); }
/* une ligne d'Historique compte-t-elle pour ce matériel ? (activité reliée, depuis sa date, et en service ce jour-là si on le sait) */
function matCompteLigne(e, x, usages, fin) { if (!x.t || x.t < e.debut || (fin && x.t >= fin) || !e.acts.includes(x.act) || x.journee) return false;
  const deb = x.ref && x.ref.n && x.ref.n.h10rec ? x.ref.n.h10rec.debut : x.t, u = usages.find(v => v.act === x.act && Math.abs(deb - v.t) <= 180000);
  /* le « matériel du jour » n'est pris en compte que si ce matériel existait déjà dans l'appli à ce moment-là
     (sinon une séance jouée avant d'ajouter les baskets ou le cordage, mais après « Depuis le », n'était jamais comptée) */
  return u && u.t >= matCree(e) ? (u.ids || []).includes(e.id) : true; }
function matCree(e) { if (e.cree) return e.cree; const t = parseInt(String(e.id || "").substr(1, 8), 36); return t > 1.6e12 && t < 4e12 ? t : 0; }
function matCompteur(base, e, lignes, fin) { const L = lignes || lignesHistorique(base), U = lireListe(base.reglages["materiel-usage"]), c = { sec: 0, imp: 0, m: 0, n: 0 };
  L.forEach(x => { if (x.doublon || !matCompteLigne(e, x, U, fin)) return; c.n++; c.sec += x.duree || 0; c.m += x.dist || 0; c.imp += x.ref && x.ref.n && x.ref.n.h10rec ? ((x.ref.n.h10rec.res || {}).pics || 0) : 0; }); c.sec = Math.round(c.sec); c.m = Math.round(c.m); return c; }
const matDepasse = (e, c) => (e.seuilH > 0 && c.sec >= e.seuilH * 3600) || (e.seuilKm > 0 && c.m >= e.seuilKm * 1000);
function matUsageTxt(e, c) { return [hm(c.sec) + (e.seuilH ? " / " + String(e.seuilH).replace(".", ",") + " h" : ""), c.imp ? nb(c.imp) + " impacts" : "", c.m || e.seuilKm ? kmTxt(c.m) + (e.seuilKm ? " / " + e.seuilKm + " km" : "") : "", pl(c.n, "séance")].filter(Boolean).join(" · "); }
function matNeuf(base, id, maintenant) { const l = matLire(base), e = l.find(x => x.id === id); if (!e) return null; const c = matCompteur(base, e, null, maintenant);
  e.histo.push({ debut: e.debut, fin: maintenant, sec: c.sec, imp: c.imp, m: c.m, n: c.n, plusTop: e.plusTop }); e.debut = maintenant; e.plusTop = null; e.alerte = 0; matEcrire(base, l); return e; }
function matPlusTop(base, id, maintenant) { const l = matLire(base), e = l.find(x => x.id === id); if (!e) return null; const c = matCompteur(base, e); e.plusTop = { t: maintenant, sec: c.sec, imp: c.imp, m: c.m }; matEcrire(base, l); return e; }
/* seuil proposé : moyenne des moments « plus au top » (au moins 2), arrondie à la demi-heure en dessous */
function matSuggestion(e) { const l = e.histo.map(h => h.plusTop).concat(e.plusTop ? [e.plusTop] : []).filter(p => p && p.sec > 0); if (l.length < 2) return null;
  const moy = l.reduce((a, p) => a + p.sec, 0) / l.length; return { n: l.length, moy, seuilH: Math.max(0.5, Math.floor(moy / 1800) / 2) }; }
/* alertes à envoyer : seuil dépassé pour la première fois sur ce cycle (« alerte » = début du cycle déjà prévenu) */
function matAlertesNouvelles(base) { const l = matLire(base), L = lignesHistorique(base), r = []; l.forEach(e => { const c = matCompteur(base, e, L); if (matDepasse(e, c) && e.alerte !== e.debut) { e.alerte = e.debut; r.push({ e, c }); } });
  if (r.length) matEcrire(base, l); return r; }
function matBilan(base, R) { const L = lignesHistorique(base), x = L.find(y => y.ref && y.ref.n && y.ref.n.h10rec && y.ref.n.h10rec.debut === R.debut); if (!x) return [];
  const U = lireListe(base.reglages["materiel-usage"]); return matLire(base).filter(e => matCompteLigne(e, x, U)).map(e => { const c = matCompteur(base, e, L); return { e, c, depasse: matDepasse(e, c) }; }); }
/* la note qui porte le ressenti d'une ligne : la note H10, sinon la première note d'exercice, sinon la première note */
const noteRessenti = (x) => { const r = x.ref || {}; return r.n || (r.notes ? (r.notes.find(n => n.ressenti) || r.notes.find(n => n.reps || n.pompes) || r.notes[0]) : null); };
function avecRessenti(x, n) { const rs = n && n.ressenti; if (!rs) return x; x.ressenti = rs; const Q = RESSENTI[0]; if (rs.effort != null) x.resultat += " · 💬 " + ressentiMot(Q, rs.effort).toLowerCase();
  const ch = chargeRessentie(rs, x.duree); x.detail.push("💬 " + ressentiTxt(rs) + (ch != null ? " · charge ressentie " + ch : "")); return x; }
function ligneSeance(c, notes) { const act = c.act || "footing", t = c.debut || notes[0].t; let duree = Math.max(0, (notes[notes.length - 1].t - t) / 1000), pompes = 0, res;
  const P = notes.filter(n => n.pompes), J = notes.filter(n => n.pjour), G = notes.filter(n => n.ghost), X = notes.filter(n => n.reps);
  if (X.length) { /* séance de plusieurs exercices (enchaînement) : un résumé par exercice, dans l'ordre */
    const E = notes.filter(n => n.reps || n.pompes).map(n => n.reps || Object.assign({ exo: "Pompes" }, n.pompes)); pompes = P.reduce((a, n) => a + (n.pompes.total || 0), 0);
    const fin = notes[notes.length - 1].t, fcs = [].concat(...E.map(e => (e.fcs || []).map(x => x[1]).filter(Boolean)));
    return avecRessenti({ id: "s" + idSeance(c), t, act, duree: Math.max(0, (fin - t) / 1000), pompes, resultat: E.map(e => e.exo + " " + nb(e.total) + chargeTxt(e, " (", ")")).join(" · ") + (fcs.length ? " · ❤️ max " + Math.max(...fcs) : ""), alerte: "", source: c.importe ? "montre " + c.importe.montre : "", detail: notes.map(detailNote).concat(etirsDetail(notes)), ref: { c, notes } }, notes.find(n => n.ressenti)); }
  if (J.length) { const j = J[0].pjour; pompes = J.reduce((a, n) => a + (n.pjour.total || 0), 0) + P.reduce((a, n) => a + (n.pompes.total || 0), 0);
    duree = (j.tl && j.tl.length) ? j.tl[j.tl.length - 1] : duree; res = nb(pompes) + " · " + pl((j.seances || j.offs || []).length, "séance") + " (journée)"; }
  else if (P.length) { pompes = P.reduce((a, n) => a + (n.pompes.total || 0), 0); duree = P.reduce((a, n) => a + (n.pompes.temps || 0), 0);
    const series = P.reduce((a, n) => a + (n.pompes.series || []).length, 0), fcs = [].concat(...P.map(n => (n.pompes.fcs || []).map(x => x[1]).filter(Boolean)));
    const m = [nb(pompes), pl(series, "série")]; if (P.length > 1) m.push(P.length + " séances"); else { if (P[0].pompes.reposMoy) m.push("repos " + gm(P[0].pompes.reposMoy)); const ch = chargeTxt(P[0].pompes, "+", ""); if (ch) m.push(ch); }
    if (fcs.length) m.push("❤️ max " + Math.max(...fcs)); res = m.join(" · "); }
  else if (G.length) { duree = G.reduce((a, n) => a + (n.ghost.temps || 0), 0); res = "👻 " + G[0].ghost.res; }
  else res = pl(notes.length, "note") + " · " + libelle(notes[0]);
  return avecRessenti({ id: "s" + idSeance(c), t, act, duree, pompes, resultat: res, alerte: "", source: c.importe ? "montre " + c.importe.montre : "", detail: notes.map(detailNote).concat(etirsDetail(notes)), ref: { c, notes } }, notes.find(n => n.ressenti)); }
/* ===== ⌚ Doublons montre / téléphone (validé le 22/12/2026) =====
   La même sortie enregistrée par la montre ET par le téléphone fait 2 lignes (voulu, pour comparer), mais ne doit compter qu'une fois
   dans la charge, les réserves de sucre, les zones et l'usure du matériel. On garde la séance du téléphone si elle couvre au moins la moitié
   de la sortie de la montre, sinon celle de la montre. Deux séances du téléphone ne sont jamais des doublons. Rien n'est effacé :
   la ligne en trop porte x.doublon = identifiant de la ligne comptée. */
function ligneMontre(x) { const r = (x && x.ref) || {}, R = r.n && r.n.h10rec; return !!((R && (R.importe || /^⌚/.test(R.source || "") || (R.gps && R.gps.methode === "montre"))) || (r.c && r.c.importe)); }
function doublonsMarquer(l) { const W = l.filter(x => x.t > 0 && x.duree > 0 && ligneMontre(x)); if (!W.length) return l;
  const fin = (x) => x.t + x.duree * 1000, commun = (a, b) => Math.max(0, Math.min(fin(a), fin(b)) - Math.max(a.t, b.t)) / 1000, rec = (x) => !!(x.ref && x.ref.n && x.ref.n.h10rec), T = l.filter(x => x.t > 0 && x.duree > 0 && !x.journee && x.ref && x.ref.c && !ligneMontre(x));
  const gardees = []; W.sort((a, b) => b.duree - a.duree || a.t - b.t).forEach(w => { const V = T.filter(x => !x.doublon && commun(w, x) > 0).sort((a, b) => commun(w, b) - commun(w, a));
    if (V.length && V.reduce((a, x) => a + commun(w, x), 0) >= w.duree / 2) { w.doublon = V[0].id; return; }
    const g = gardees.find(x => commun(w, x) >= w.duree / 2); if (g) { w.doublon = g.id; return; }
    gardees.push(w); if (rec(w)) V.filter(x => rec(x) && commun(w, x) >= x.duree / 2).forEach(x => { x.doublon = w.id; }); });
  l.forEach(x => { if (!x.doublon) return; const t = ligneMontre(x) ? "⌚ doublon du téléphone, pas compté" : "doublon de la montre, pas compté", p = l.find(y => y.id === x.doublon), m = ligneMontre(x) && p && ligneMontre(p) ? "⌚ doublon, pas compté" : t;
    x.resultat += " · " + m; (x.detail = x.detail || []).push("♊ Même sortie que la ligne de " + (p ? heure(p.t) + " (" + dureeCourte(p.duree) + ")" : "?") + " : gardée ici pour comparer, mais pas comptée 2 fois dans la charge et les réserves."); });
  return l; }
function lignesHistorique(base) { fcProfil(base); const l = [];
  const ech = lireListe(base.reglages["echauffements"]);
  base.courses.forEach(c => { const reste = []; (c.notes || []).forEach(n => { if (n.h10rec) { const R = n.h10rec, fin = R.debut + ((R.l || []).length ? R.l[R.l.length - 1][0] * 1000 : 0); l.push(avecRavito(avecEchauffement(ligneH10(c, n), echauffementPour(ech, R)), evtsSeance(base, R.debut, fin))); } else reste.push(n); }); if (reste.length) l.push(ligneSeance(c, reste)); });
  const anc = anciennes(base); anc.carnet.forEach((x, i) => { const m = x.nom.match(/(\d\d)\/(\d\d) (\d\d):(\d\d)/); const sr = seriesDe(x.tl);
    l.push({ id: "carnet-" + i, t: m ? reunion(2026, Number(m[2]), Number(m[1]), Number(m[3]), Number(m[4])) : 0, act: "pompes", duree: x.tl[x.tl.length - 1], pompes: x.tl.length,
      resultat: nb(x.tl.length) + " · " + pl(sr.length, "série"), alerte: "", source: "Carnet", detail: ["Séance reprise du Carnet d'entraînement — séries " + sr.join("-")], ref: { tl: x.tl } }); });
  const J = anc.jour; if (J) l.push({ id: "j3008", t: reunion(2025, 8, 30, 6, 20), act: "pompes", duree: J.tl[J.tl.length - 1], pompes: J.tl.length, journee: true,
    resultat: nb(J.tl.length) + " · " + pl(J.offs.length, "séance"), alerte: "", source: "montre COROS",
    detail: ["Journée relevée sur la montre COROS — séances de " + J.cut.map((v, i) => v - (J.cut[i - 1] || 0)).join(" + ") + " pompes"], ref: { tl: J.tl } });
  return doublonsMarquer(l); }
function totaux(base, lignes) { const l = lignes || lignesHistorique(base); return { lignes: l.length, pompes: l.reduce((a, x) => a + (x.pompes || 0), 0), dist: l.reduce((a, x) => a + (x.dist || 0), 0) }; }
function derniereParAct(lignes) { const d = {}; lignes.forEach(x => { if (!d[x.act] || x.t > d[x.act]) d[x.act] = x.t; }); return d; }

/* ===== Descriptif d'une fusion (écran + rapports à copier) ===== */
function descriptif(base, paquet, bilan, meta) { const tout = inventaire(paquet.courses || [], paires(paquet.courses || [])), aj = inventaire(bilan.seancesAj, bilan.notesAj);
  const plus = (n) => n ? "+" + nb(n) : "0", rows = [];
  rows.push(["Séances", plus(bilan.seances.aj), nb(bilan.seances.pres)]);
  rows.push(["Notes", plus(bilan.notes.aj), nb(bilan.notes.pres)]);
  if (tout.pompesN) rows.push(["Pompes (" + pl(tout.pompesN, "séance") + ")", plus(aj.pompes), nb(tout.pompes - aj.pompes)]);
  if (tout.journeesN) rows.push(["Pompes en journée (" + pl(tout.journeesN, "journée") + ")", plus(aj.journees), nb(tout.journees - aj.journees)]);
  if (tout.h10) rows.push(["Enregistrements H10 (" + hm(tout.h10Sec) + ")", plus(aj.h10), nb(tout.h10 - aj.h10)]);
  if (tout.tests) rows.push(["Séries de test TOI / H10", plus(aj.tests), nb(tout.tests - aj.tests)]);
  if (tout.fantomes) rows.push(["Courses contre le fantôme", plus(aj.fantomes), nb(tout.fantomes - aj.fantomes)]);
  if (tout.fracs) rows.push(["Répétitions de fractionné", plus(aj.fracs), nb(tout.fracs - aj.fracs)]);
  rows.push(["Réglages", plus(bilan.reglages.aj + bilan.reglages.completes), nb(bilan.reglages.pres + bilan.reglages.diff)]);
  const infos = [], debuts = (paquet.courses || []).map(c => c.debut).filter(Boolean);
  if (debuts.length) { infos.push(["Plus ancienne séance du fichier", dateHeure(Math.min(...debuts))]); infos.push(["Plus récente séance du fichier", dateHeure(Math.max(...debuts))]); }
  const par = {}; lignesHistorique({ courses: paquet.courses || [], reglages: {} }).filter(x => !x.source).forEach(x => par[x.act] = (par[x.act] || 0) + 1);
  if (Object.keys(par).length) infos.push(["Lignes par activité", Object.keys(par).map(a => actInfo(a).nom + " " + par[a]).join(" · ")]);
  const lg = lignesHistorique(base), tt = totaux(base, lg);
  infos.push(["Dans l'appli maintenant", pl(tt.lignes, "ligne") + " · " + nb(tt.pompes) + " pompes"]);
  const anc = anciennes(base), integre = [["Journée du 30/08/2025 (montre)", nb(anc.jour ? anc.jour.tl.length : 0) + " pompes"], [pl(anc.carnet.length, "séance") + " du Carnet", nb(anc.carnet.reduce((a, x) => a + x.tl.length, 0)) + " pompes"]];
  const obs = [];
  if (tout.vides.length) obs.push(pl(tout.vides.length, "séance vide", "séances vides") + " (" + tout.vides.map(c => dateHeure(c.debut)).join(", ") + ") : gardée" + (tout.vides.length > 1 ? "s" : "") + ", mais pas affichée" + (tout.vides.length > 1 ? "s" : "") + ".");
  if (paquet.muscu) obs.push(pl(paquet.muscu, "séance") + " « Muscu » du Hub rangée" + (paquet.muscu > 1 ? "s" : "") + " dans Pompes.");
  paires(paquet.courses || []).forEach(({ c, n }) => { if (!n.h10rec) return; const R = n.h10rec, a = R.act || c.act || "footing";
    if (a !== (c.act || "footing")) obs.push("L'enregistrement H10 du " + dateHeure(R.debut || n.t) + " était rangé dans « " + actInfo(c.actOrigine || c.act || "footing").nom + " » : affiché en " + actInfo(a).nom + ".");
    const tr = trousH10(R); if (tr.length) obs.push(actInfo(a).nom + " du " + dateHeure(R.debut || n.t) + " : " + pl(tr.length, "trou") + " dans l'enregistrement H10 (" + tr.map(x => v1(x.duree / 60)).join(" · ") + " min)."); });
  CLES_EN_COURS.forEach(k => { const v = (paquet.reglages || {})[k]; if (v && v !== "null") obs.push("Une séance n'était pas terminée dans le Hub (" + k + ") : gardée telle quelle."); });
  if (bilan.corbeille) obs.push(pl(bilan.corbeille, "élément du fichier que tu avais supprimé : laissé", "éléments du fichier que tu avais supprimés : laissés") + " dans la corbeille.");
  if (bilan.notes.diff) obs.push(pl(bilan.notes.diff, "note différente", "notes différentes") + " entre le fichier et l'appli : la valeur de l'appli est gardée.");
  if (bilan.reglages.diff) obs.push(pl(bilan.reglages.diff, "réglage différent", "réglages différents") + " : celui de l'appli est gardé.");
  const rien = !bilan.seances.aj && !bilan.notes.aj && !(bilan.reglages.aj + bilan.reglages.completes);
  const d = { t: Date.now(), source: meta.source || "", titre: rien ? "Rien à ajouter : tout était déjà là" : "Import terminé — rien n'a été écrasé", rien, rows, infos, integre, obs };
  /* rapports en texte, à coller à Claude */
  const L = ["IMPORT — Journal d'activité (APK" + (meta.version ? " " + meta.version : "") + ") — " + dateHeure(d.t), "Fichier : " + d.source, d.titre, "", "Élément | Ajouté | Déjà là"];
  rows.forEach(r => L.push(r.join(" | "))); L.push(""); infos.forEach(r => L.push(r[0] + " : " + r[1])); integre.forEach(r => L.push("Déjà dans l'appli — " + r[0] + " : " + r[1]));
  if (obs.length) { L.push("", "À savoir :"); obs.forEach(o => L.push("- " + o)); }
  d.resume = L.join("\n");
  const T = L.slice(); T.push("", "Réglages (clé : résultat) :"); bilan.cles.forEach(c => T.push("- " + c[0] + " : " + c[1]));
  T.push("", "Toutes les lignes de l'Historique après l'import :"); lg.slice().sort((x, y) => y.t - x.t).forEach(x => T.push(texteLigne(x)));
  d.tout = T.join("\n"); return d; }
function texteLigne(x) { return dateFr(x.t) + " " + heure(x.t) + " | " + actInfo(x.act).nom + (x.journee ? " (journée)" : "") + " | " + dureeTxt(x) + " | " + x.resultat + (x.source ? " (" + x.source + ")" : "") + (x.alerte ? " | " + x.alerte : ""); }
function dureeTxt(x) { return x.duree >= 3600 || x.act !== "pompes" || x.journee ? hm(x.duree) : gm(x.duree); }
function rapportHistorique(base, version) { const lg = lignesHistorique(base).sort((x, y) => y.t - x.t), tt = totaux(base, lg);
  return ["HISTORIQUE — Journal d'activité (APK" + (version ? " " + version : "") + ") — " + dateHeure(Date.now()), pl(tt.lignes, "ligne") + " · " + nb(tt.pompes) + " pompes", "", "Date | Activité | Durée | Résultat"].concat(lg.map(texteLigne)).join("\n"); }

/* ===== Enregistrements H10 faits par l'APK (étape 2) =====
   Le service Android écrit un fichier par séance (même forme que la note « h10rec » de la v31, plus les coupures
   de ceinture). La page l'ajoute à la base comme une séance : identifiant = heure de début, donc jamais de doublon. */
const dureeCourte = (s) => s < 60 ? Math.round(s) + " s" : hm(s);
const gg = (v) => v == null ? "–" : (v / 1000).toFixed(1).replace(".", ",");
function seanceDepuisEnregistrement(R) { const fin = R.fin || (R.debut + ((R.l || []).length ? (R.l[R.l.length - 1][0] + 1) * 1000 : 0));
  return { id: R.debut, debut: R.debut, act: R.act || "tennis", close: true, notes: [{ t: fin, h10rec: R }] }; }
function enregistrementValide(R) { return !!R && typeof R === "object" && typeof R.debut === "number" && Array.isArray(R.l) && !!R.res && typeof R.res === "object"; }
function ajouterEnregistrement(base, R) { if (!enregistrementValide(R)) throw new Error("Enregistrement illisible."); return fusionner(base, { courses: [seanceDepuisEnregistrement(R)], reglages: {} }).seances.aj > 0; }
/* noms de fichiers « rec-<début>.json » pas encore dans la base */
function enregistrementsManquants(base, noms) { const vus = new Set(base.courses.map(idSeance)); (base.corbeille || []).forEach(e => { if (e.notes.some(n => n.h10rec)) vus.add(idSeance(e.seance)); }); const annules = new Set(lireListe(base.reglages && base.reglages["enr-annules"]));   // essai 43 : séances annulées (✕), jamais rangées
  return (noms || []).filter(n => { const m = /^rec-(\d+)\.json$/.exec(n); return m && !vus.has(m[1]) && !annules.has(n); }); }
function bilanEnregistrement(R) { const L = R.l || [], r = R.res || {}, ecoule = Math.max(L.length, Math.round(((R.fin || R.debut) - R.debut) / 1000)), tr = trousH10(R), de = R.deconnexions || [];
  return { ecoule, enregistre: L.length, perdu: Math.max(0, ecoule - L.length), actif: r.actif || 0, impacts: r.pics || 0, fcMoy: r.fcMoy, fcMax: r.fcMax, trous: tr, deconnexions: de, tempsDeconnecte: de.reduce((a, x) => a + x[1], 0),
    reprises: R.coupures || 0, mouvements: (R.pics || []).length, mouvementsComptes: (R.pics || []).filter(x => x[2]).length, sansMouvement: L.length > 0 && L.every(x => !x[2] && !x[3]), sansCeinture: L.length === 0, gps: gpsBilan(R), fantome: fantBilan(R), charge: chargeR(R), profil: Object.assign({}, FC_PROFIL) }; }
function rapportEnregistrement(R, imp, version) { const b = bilanEnregistrement(R), T = [], g = b.gps;
  T.push((R.importe ? "SORTIE IMPORTÉE (" + R.importe.montre + (R.importe.fichier ? ", " + R.importe.fichier : "") + ")" : "ENREGISTREMENT " + (g ? (b.sansCeinture ? "GPS" : "GPS + H10") : R.act === "salon" && R.pod ? "POD + H10" : "H10")) + " — " + actInfo(R.act).nom + " — " + dateHeure(R.debut) + (version ? " (APK " + version + ")" : ""));
  if (g) lignesGps(T, g); lignesRelief(R).forEach(x => T.push(x)); lignesPod(R).forEach(x => T.push(x)); lignesTennis(R).forEach(x => T.push(x)); if (R.velo) lignesVelo(R).forEach(x => T.push(x));
  if (b.charge != null) T.push("Charge d'entraînement (méthode COROS) : " + b.charge + " (FC repos " + b.profil.repos + ", FC max " + b.profil.max + ")");
  T.push(b.sansCeinture && g ? "Durée : " + chrono(b.ecoule) + " · sans ceinture (pas de cardio ni de mouvement)" : "Durée : " + hm(b.ecoule) + " · enregistré " + hm(b.enregistre) + " · perdu " + dureeCourte(b.perdu));
  T.push("FC : moy " + (b.fcMoy || "–") + " / max " + (b.fcMax || "–"));
  T.push(b.sansCeinture && g ? "Mouvement : pas de ceinture" : b.sansMouvement ? "Mouvement : aucune mesure reçue (capteur de mouvement non actif)" : "Impacts : " + b.impacts + (impTexte(R, imp) ? " (réglage " + impTexte(R, imp) + ")" : "") + " · mouvements nets : " + b.mouvements + " (comptés " + b.mouvementsComptes + ") · actif " + hm(b.actif));
  T.push("Coupures de la ceinture : " + b.deconnexions.length + (b.deconnexions.length ? " (" + dureeCourte(b.tempsDeconnecte) + " en tout)" : ""));
  T.push("Trous de plus d'une minute : " + b.trous.length + (b.trous.length ? " (" + b.trous.map(x => v1(x.duree / 60)).join(" · ") + " min)" : ""));
  T.push("Reprises après fermeture de l'appli : " + b.reprises);
  if (b.fantome) T.push("👻 Fantôme (" + b.fantome.nom + ") : " + b.fantome.texte);
  { const V = vfcSuivi(R); if (V && V.seuils.ok) T.push("📉 Seuil aérobie (VFC) : FC " + V.seuils.fc75 + (V.seuils.w75 != null ? " · " + V.seuils.w75 + " W" : "")); }
  const resume = T.join("\n"), D = T.slice();
  if (g && g.ok) tablesGps(D, R, g); if (b.fantome) lignesFantome(D, b.fantome);
  if (b.deconnexions.length) { D.push("", "Coupures de la ceinture :"); b.deconnexions.forEach(x => D.push("- " + heureS(R.debut + x[0] * 1000) + " pendant " + dureeCourte(x[1]))); }
  if (b.trous.length) { D.push("", "Trous :"); b.trous.forEach(x => D.push("- " + v1(x.duree / 60) + " min à partir de " + heure(R.debut + x.a * 1000))); }
  D.push("", "Par tranche de 10 minutes :", "Tranche | secondes | FC moy/max | mouvement moy | secondes > 1,5 g / > 2 g / > 2,5 g | impacts");
  const tr = {}; (R.l || []).forEach(x => { const k = Math.floor(x[0] / 600); (tr[k] = tr[k] || []).push(x); });
  Object.keys(tr).forEach(k => { const v = tr[k], fcs = v.map(x => x[1]).filter(Boolean), c = (th) => v.filter(x => x[3] > th - 1000).length;
    D.push(heure(R.debut + k * 600000) + " | " + v.length + " | " + (fcs.length ? Math.round(fcs.reduce((a, x) => a + x, 0) / fcs.length) + "/" + Math.max(...fcs) : "–") + " | " + Math.round(v.reduce((a, x) => a + x[2], 0) / v.length) + " | " + c(1500) + " / " + c(2000) + " / " + c(2500) + " | " + v.reduce((a, x) => a + x[4], 0)); });
  return { bilan: b, resume, tout: D.join("\n") }; }
function resumeEnregistrements(base, version) { const recs = paires(base.courses).filter(x => x.n.h10rec).map(x => x.n.h10rec).sort((a, b) => b.debut - a.debut), imp = impLire(base);
  const T = ["ENREGISTREMENTS H10 — résumé — " + dateHeure(Date.now()) + (version ? " (APK " + version + ")" : ""), "Réglage des impacts actuel : " + gg(imp.seuil) + " g", pl(recs.length, "enregistrement")];
  recs.forEach(R => T.push("", rapportEnregistrement(R, null, "").resume)); return T.join("\n"); }

/* ===== 🛰 GPS (étape 4) =====
   Le service Android écoute le GPS pendant la séance (Parcours.java) et range dans l'enregistrement un résumé « gps » :
   distance, secondes de passage de chaque km, tours marqués à la main [seconde, distance, FC], et un profil toutes les 5 s
   (« prof » = distance en mètres, « trace » = latitude et longitude × 100 000). Le tracé complet, un point par seconde,
   reste dans le téléphone (« enregistrements/gps-<début>.txt ») : il servira à recalculer, couper ou découper un parcours.
   Réglage « gps-opt » = {acts: activités avec GPS, source: "sat" (satellites seuls) ou "mix" (position mélangée), km: vibration à chaque km}. */
const GPS_ACTS = ["footing", "marche", "velo"];
function gpsLire(base) { let o = {}; try { o = JSON.parse(base.reglages["gps-opt"] || "{}") || {}; } catch (e) { o = {}; }
  return { acts: Array.isArray(o.acts) ? o.acts.filter(a => typeof a === "string" && a !== "salon") : GPS_ACTS.slice(), source: o.source === "mix" ? "mix" : "sat", km: o.km !== false }; }
function gpsEcrire(base, o) { base.reglages["gps-opt"] = JSON.stringify({ acts: o.acts, source: o.source, km: o.km }); return gpsLire(base); }
function gpsPour(base, act) { return gpsLire(base).acts.includes(act); }
function gpsBasculer(base, act) { const o = gpsLire(base), i = o.acts.indexOf(act); if (i >= 0) o.acts.splice(i, 1); else o.acts.push(act); return gpsEcrire(base, o); }
const kmTxt = (m) => (m / 1000).toFixed(2).replace(".", ",") + " km";
/* allure pour m mètres en s secondes ; « – » quand ça n'a pas de sens (presque pas de distance, ou plus de 60 min au km) */
const allureTxt = (m, s) => m >= 20 && s > 0 && s / m < 3.6 ? gm(s / (m / 1000)) + " /km" : "–";
const allureVit = (v) => v && v > 0.28 ? gm(1000 / v) + " /km" : "–";
function gpsUtile(R) { const G = R && R.gps; return !!G && G.premier >= 0 && Array.isArray(G.prof) && G.prof.length > 0; }
/* distance (m) à la seconde s de la séance */
function gpsDistA(G, s) { const p = G.prof || [], pas = G.pas || 5, n = p.length; if (!n) return 0; if (s <= 0) return p[0]; if (s >= G.duree) return G.dist;
  const i = Math.floor(s / pas); if (i >= n - 1) { const t0 = (n - 1) * pas, d = G.duree - t0; return d > 0 ? p[n - 1] + (G.dist - p[n - 1]) * (s - t0) / d : G.dist; }
  return p[i] + (p[i + 1] - p[i]) * (s / pas - i); }
/* cardio et impacts de la ceinture entre deux secondes */
function h10Entre(R, a, b) { let n = 0, som = 0, max = 0, imp = 0; (R.l || []).forEach(x => { if (x[0] >= a && x[0] < b) { imp += x[4]; if (x[1]) { n++; som += x[1]; if (x[1] > max) max = x[1]; } } });
  return { fcMoy: n ? Math.round(som / n) : null, fcMax: n ? max : null, impacts: imp }; }
/* Tout ce qu'on sait du parcours : le temps compte à partir de la première position (« attente » = secondes avant).
   kms = un par kilomètre entier, plus le reste ; tours = un par appui sur « Tour », plus le dernier bout jusqu'à la fin. */
function gpsBilan(R) { const G = R && R.gps; if (!G || typeof G !== "object") return null; const ok = gpsUtile(R), depart = Math.max(0, G.premier || 0), duree = G.duree || 0, temps = Math.max(0, duree - depart), dist = G.dist || 0;
  const b = { ok, dist, distP: G.distP || 0, autre: G.methode === "positions" ? { nom: "par la vitesse du GPS", d: G.distV || 0 } : { nom: "par les positions seules", d: G.distP || 0 }, methode: G.methode === "positions" ? "positions" : "vitesse", duree, attente: depart, temps, allure: allureTxt(dist, temps), points: G.points || 0, rejetes: G.rejetes || 0, sauts: G.sauts || 0, precMoy: G.precMoy == null ? null : Number(G.precMoy),
    source: G.montre ? "montre " + G.montre : (G.source === "mix" ? "position mélangée" : "satellites seuls"), montre: G.montre || "", reprises: G.reprises || 0, fichier: G.fichier || "", kms: [], tours: [] };
  if (!ok) return b; const km = G.km || []; let prec = depart;
  km.forEach((sec, i) => { b.kms.push(Object.assign({ n: i + 1, debut: prec, d: 1000, t: sec - prec, allure: allureTxt(1000, sec - prec) }, h10Entre(R, prec, sec))); prec = sec; });
  const reste = dist - km.length * 1000; if (reste >= 20 && duree > prec) b.kms.push(Object.assign({ n: km.length + 1, debut: prec, d: Math.round(reste), t: duree - prec, allure: allureTxt(reste, duree - prec), partiel: true }, h10Entre(R, prec, duree + 1)));
  if ((G.tours || []).length) { const bornes = [[depart, 0]].concat(G.tours.map(x => [x[0], x[1]]), [[duree, dist]]);
    for (let i = 1; i < bornes.length; i++) { const a = bornes[i - 1], z = bornes[i], d = Math.max(0, z[1] - a[1]), t = Math.max(0, z[0] - a[0]), fin = i === bornes.length - 1;
      b.tours.push(Object.assign({ n: i, debut: a[0], d, t, allure: allureTxt(d, t), fin, fcAppui: fin ? null : (G.tours[i - 1][2] || null) }, h10Entre(R, a[0], z[0] + (fin ? 1 : 0)))); } }
  return b; }
/* ===== 👟 COROS Pod 2 (22/12/2026) : R.pod = {n, dist, premier, dernier, duree, prof (m, toutes les 5 s), cad, cadMoy, pasN, coupures, perdu, bat, rapide}.
   Source à part : comparée au GPS sur le même morceau de temps, jamais mélangée (distance, allure, charge et fantôme restent ceux du GPS). */
function podDistA(P, s) { const p = P.prof || [], pas = P.pas || 5, n = p.length; if (!n || s <= 0) return 0; if (s >= P.duree) return P.dist; const i = Math.floor(s / pas); if (i >= n - 1) { const t0 = (n - 1) * pas; return P.duree > t0 ? p[n - 1] + (P.dist - p[n - 1]) * (s - t0) / (P.duree - t0) : p[n - 1]; } return p[i] + (p[i + 1] - p[i]) * (s / pas - i); }
function ecartPc(a, b) { return b > 0 ? Math.round((a - b) / b * 1000) / 10 : null; }
function pcTxt(e) { return e == null ? "–" : (e > 0 ? "+" : e < 0 ? "−" : "") + String(Math.abs(e)).replace(".", ",") + " %"; }
function podBilan(R) { const P = R && R.pod; if (!P || typeof P !== "object") return null; if (!(P.n > 0) || !(P.dernier > P.premier)) return { ok: false, etat: P.etat || "aucune mesure" };
  const b = { ok: true, etat: P.etat || "", dist: P.dist || 0, temps: P.dernier - P.premier, cad: P.cadMoy || 0, foulee: P.pasN > 0 ? P.dist / P.pasN : null, bat: P.bat, coupures: P.coupures || 0, perdu: P.perdu || 0, lignes: [], cmp: null, rapide: null };
  b.allure = allureTxt(b.dist, b.temps); const G = R.gps;
  if (gpsUtile(R)) { const a = Math.max(P.premier, G.premier), z = Math.min(P.dernier, G.dernier > 0 ? G.dernier : G.duree), entre = (x, y) => ({ gps: Math.round(gpsDistA(G, y) - gpsDistA(G, x)), pod: Math.round(podDistA(P, y) - podDistA(P, x)), t: y - x });
    if (z - a >= 30) { b.cmp = Object.assign({ a, z }, entre(a, z)); b.cmp.ecart = ecartPc(b.cmp.pod, b.cmp.gps); b.cmp.tout = a - G.premier <= 15 && G.duree - z <= 15;
      let prec = G.premier; (G.km || []).forEach((s, i) => { if (prec >= a - 10 && s <= z + 1) { const e = entre(Math.max(prec, a), s); b.lignes.push(Object.assign({ nom: "Km " + (i + 1), ecart: ecartPc(e.pod, e.gps) }, e)); } prec = s; });
      const T = (G.tours || []); prec = G.premier; if (T.length) T.map(x => x[0]).concat([G.duree]).forEach((s, i) => { const x = Math.max(prec, a), y = Math.min(s, z); if (y - x >= 20 && prec >= a - 10) { const e = entre(x, y); if (e.gps >= 20) b.lignes.push(Object.assign({ nom: "Tour " + (i + 1), ecart: ecartPc(e.pod, e.gps) }, e)); } prec = s; }); } }
  const q = P.rapide; if (q && q.compteur >= 50) b.rapide = { compteur: q.compteur, vitesse: q.vitesse, ecart: ecartPc(q.vitesse, q.compteur), ok: Math.abs(ecartPc(q.vitesse, q.compteur)) <= 10, ex: q.ex || [] };
  return b; }
function podQualiteTxt(b) { return (b.coupures ? pl(b.coupures, "coupure") + " (" + dureeCourte(b.perdu) + ")" : "aucune coupure") + (b.bat != null ? " · batterie " + b.bat + " %" : "") + (b.cmp && !b.cmp.tout ? " · comparé seulement quand les deux mesuraient (" + chrono(b.cmp.t) + ")" : ""); }
function fouleeTxt(m) { return m == null ? "–" : m.toFixed(2).replace(".", ",") + " m"; }
/* ===== ⛰️ Dénivelé, pente et côtes (modif 15, 02/01/2027) =====
   Source 1 : le baromètre du Pod 2 (R.pod.alt = décimètres depuis la première pression, toutes les 5 s, null = rien) ; l'altitude de départ vient du GPS.
   Source 2, sans baromètre : l'altitude du GPS (R.gps.alt, ou relue dans le tracé complet : reliefTrace), lissée et « moins précise ».
   Ne change ni la distance, ni l'allure, ni le fantôme. Rien n'est inventé : pas de mesure = « – ». */
const RELIEF_LUS = new Map(), RELIEF_MEMO = new Map(), RELIEF_RETOUR = 50, RELIEF_ECART = 5;
/* anciennes séances : altitude du tracé complet « gps-….txt », gardée en mémoire seulement (la séance enregistrée n'est pas modifiée) */
function reliefTrace(R, texte) { const G = R && R.gps; if (!G || !gpsUtile(R) || (G.alt && G.alt.length) || RELIEF_LUS.has(R.debut)) return false; const pas = G.pas || 5, n = (G.prof || []).length, som = new Array(n).fill(0), nb1 = new Array(n).fill(0);
  fitTrace(texte).forEach(p => { const i = Math.ceil(p.t / 1000 / pas); if (p.alt != null && i < n) { som[i] += p.alt; nb1[i]++; } }); const l = som.map((x, i) => nb1[i] ? Math.round(x / nb1[i] * 10) : null); RELIEF_LUS.set(R.debut, l.some(x => x != null) ? l : []); RELIEF_MEMO.delete(R.debut); return true; }
const reliefManque = (R) => !!(R && R.gps && gpsUtile(R) && !(R.gps.alt && R.gps.alt.length) && !(R.pod && R.pod.alt) && !RELIEF_LUS.has(R.debut));
function mediane(l) { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; }
/* moyenne glissante sur ± k cases ; une case vide reste vide */
function lisser(l, k) { return l.map((x, i) => { if (x == null) return null; let s = 0, n = 0; for (let j = Math.max(0, i - k); j <= Math.min(l.length - 1, i + k); j++) if (l[j] != null) { s += l[j]; n++; } return s / n; }); }
/* de creux en bosse, à partir de « seuil » mètres : montée et descente cumulées à chaque instant */
function denivele(z, seuil) { const pl1 = new Array(z.length).fill(0), mo = new Array(z.length).fill(0), legs = []; let sens = 0, lo = -1, hi = -1, base = -1, ext = -1; const fin = () => { if (sens) legs.push([sens, base, ext]); };
  z.forEach((v, i) => { if (v == null) return; if (lo < 0) { lo = hi = i; return; }
    if (!sens) { if (v < z[lo]) lo = i; if (v > z[hi]) hi = i; if (v - z[lo] >= seuil) { sens = 1; base = lo; ext = i; } else if (z[hi] - v >= seuil) { sens = -1; base = hi; ext = i; } }
    else if ((v - z[ext]) * sens > 0) ext = i; else if ((z[ext] - v) * sens >= seuil) { fin(); sens = -sens; base = ext; ext = i; } }); fin();
  legs.forEach(([s, a, b]) => { let m = z[a]; for (let i = a + 1; i <= b; i++) if (z[i] != null && (z[i] - m) * s > 0) { (s > 0 ? pl1 : mo)[i] += Math.abs(z[i] - m); m = z[i]; } });
  for (let i = 1; i < z.length; i++) { pl1[i] += pl1[i - 1]; mo[i] += mo[i - 1]; } return { plus: pl1, moins: mo }; }
const fcA = (R, a, b) => { let m = 0; (R.l || []).forEach(x => { if (x[0] >= a && x[0] <= b && x[1] > m) m = x[1]; }); return m || null; };
function relief(R) { if (!R || R.act === "tennis" || R.act === "velo" || !gpsUtile(R)) return null; const cle = R.debut; if (RELIEF_MEMO.has(cle) && RELIEF_MEMO.get(cle).R === R) return RELIEF_MEMO.get(cle).v; const v = reliefCalc(R); if (RELIEF_MEMO.size > 60) RELIEF_MEMO.clear(); RELIEF_MEMO.set(cle, { R, v }); return v; }
function reliefCalc(R) { const G = R.gps, pas = G.pas || 5, n = G.prof.length, i0 = Math.ceil(Math.max(0, G.premier) / pas), m = (l) => Array.from({ length: n }, (_, i) => i < i0 || !l || l[i] == null ? null : l[i] / 10), baro = m(R.pod && R.pod.alt), sat = m(G.alt && G.alt.length ? G.alt : RELIEF_LUS.get(R.debut)), vus = (l) => l.filter(x => x != null).length, utile = Math.max(1, n - i0);
  const nB = vus(baro), nS = vus(sat), pod = nB >= 12 && nB >= utile * 0.5; if (!pod && (nS < 12 || nS < utile * 0.5)) return { ok: false, pourquoi: R.pod && R.pod.n > 0 && !R.pod.alt ? "la pression du Pod n'était pas gardée, et le GPS n'a pas donné l'altitude" : nB ? "baromètre coupé trop longtemps" : "pas de baromètre ni d'altitude du GPS" };
  let z, depart; if (pod) { /* la case k tient les mesures des 5 s d'avant : avec la suivante, 10 s autour de l'instant */ z = baro.map((x, i) => x == null ? null : baro[i + 1] != null ? (x + baro[i + 1]) / 2 : x); const e = []; for (let i = 0; i < n && e.length < 24; i++) if (sat[i] != null && z[i] != null) e.push(sat[i] - z[i]); depart = e.length ? mediane(e) : null; z = z.map(x => x == null ? null : x + (depart || 0)); }
  else { const med = sat.map((x, i) => x == null ? null : mediane(sat.slice(Math.max(0, i - 3), i + 4).filter(y => y != null))); z = lisser(med, 5); }
  /* petits trous : ligne droite (30 s au plus) ; les plus longs restent vides */
  let trou = 0, der = -1; z.forEach((x, i) => { if (x == null) return; if (der >= 0 && i - der > 1) { if ((i - der) * pas <= 30) for (let j = der + 1; j < i; j++) z[j] = z[der] + (x - z[der]) * (j - der) / (i - der); else trou += (i - der) * pas; } der = i; }); const prem = z.findIndex(x => x != null), D = denivele(z, pod ? 2 : 5), d = G.prof, vals = z.filter(x => x != null);
  const r = { ok: true, pod, source: pod ? "baromètre du Pod" : "GPS, moins précis", abs: !pod || depart != null, z, d, pas, plus: D.plus[n - 1], moins: D.moins[n - 1], min: Math.min(...vals), max: Math.max(...vals), trou: Math.round(trou + (prem - i0) * pas + (n - 1 - der) * pas), cum: D, kms: [], cotes: [], retour: null };
  /* valeur à une seconde de la séance */
  const A = (l, s) => { const x = Math.min(n - 1, Math.max(0, s / pas)), i = Math.floor(x), a = l[i], b = l[Math.min(n - 1, i + 1)]; return a == null ? b : b == null ? a : a + (b - a) * (x - i); };
  const plein = (a, b) => { let c = 0, t = 0; for (let i = Math.ceil(a / pas); i <= Math.min(n - 1, Math.floor(b / pas)); i++) { t++; if (z[i] != null) c++; } return t > 0 && c >= t * 0.8; };
  const g = gpsBilan(R); r.kms = (g.kms || []).map(k => { const a = k.debut, b = k.debut + k.t; if (!plein(a, b)) return null; const za = A(z, a), zb = A(z, b); return { plus: A(D.plus, b) - A(D.plus, a), moins: A(D.moins, b) - A(D.moins, a), pente: k.d >= 50 && za != null && zb != null ? (zb - za) / k.d * 100 : null }; });
  r.cotes = cotesCalc(R, r); const p = reliefPts(G), a = p[0], b = p[p.length - 1];
  if (a && b && p.length > 20 && fitDistance(a, b) <= RELIEF_RETOUR) { const Z = z.filter(x => x != null), e = mediane(Z.slice(-3)) - mediane(Z.slice(0, 3)); r.retour = { ecart: e, ok: Math.abs(e) <= RELIEF_ECART }; } return r; }
const reliefPts = (G) => { const l = [], T = G.trace || []; for (let i = 0; i + 1 < T.length; i += 2) if (T[i] || T[i + 1]) l.push({ i: i / 2, la: T[i] / 1e5, lo: T[i + 1] / 1e5 }); return l; };
/* côtes : on marche le long du profil tous les 10 m ; chaque mètre monté compte, 2 % de plat coûtent ; 4 m perdus = fin de la côte. */
function cotesCalc(R, r) { const G = R.gps, z = r.z, d = r.d, pas = r.pas, n = z.length, X = []; let j = 0; while (j < n && z[j] == null) j++; if (j >= n) return [];
  for (let x = d[j]; x <= d[n - 1]; x += 10) { while (j + 1 < n && d[j + 1] < x) j++; const k = Math.min(n - 1, j + 1); if (z[j] == null || z[k] == null) { X.push(null); continue; } const q = d[k] > d[j] ? (x - d[j]) / (d[k] - d[j]) : 0; X.push({ x, z: z[j] + (z[k] - z[j]) * q, s: (j + q * (k - j)) * pas }); }
  const out = [], mini = r.pod ? 5 : 10; let deb = -1, top = -1, som = 0, sommet = 0; const ferme = () => { if (deb >= 0 && top > deb) { const a = X[deb], b = X[top], L = b.x - a.x, h = b.z - a.z; if (h >= mini && L >= 50 && h / L >= 0.03) out.push([a, b]); } deb = top = -1; som = sommet = 0; };
  for (let i = 1; i < X.length; i++) { const a = X[i - 1], b = X[i]; if (!a || !b) { ferme(); continue; } const v = b.z - a.z - 0.02 * (b.x - a.x); if (deb < 0) { if (v > 0) { deb = i - 1; som = sommet = v; top = i; } continue; } som += v; if (som > sommet) { sommet = som; top = i; } if (som <= 0 || sommet - som > 4) { const t = top; ferme(); i = Math.max(i, t); } } ferme();
  const fin = (R.l || []).length ? R.l[R.l.length - 1][0] : 0;
  return out.map(([a, b]) => { const L = b.x - a.x, t = Math.max(1, Math.round(b.s - a.s)), h = b.z - a.z, f1 = fcA(R, b.s - 5, b.s + 5), f2 = fin >= b.s + 60 ? fcA(R, b.s + 58, b.s + 62) : null; return { debut: a.x, a: a.s, b: b.s, d: L, h, pente: h / L * 100, t, allure: allureTxt(L, t), fcDeb: fcA(R, a.s - 3, a.s + 3), fcMax: fcA(R, a.s, b.s + 10), fcPerdue: f1 && f2 ? f1 - f2 : null }; }); }
/* la même côte dans les sorties passées : on passe à moins de 25 m du bas, puis à moins de 25 m du haut, pour la même longueur à 15 % près. L'altitude d'avant n'est pas nécessaire. */
function cotePassages(R0, c, R) { const G = R.gps, P = reliefPts(G), pas = G.pas || 5, Q = reliefPts(R0.gps), pas0 = R0.gps.pas || 5, ici = (s) => { const k = Q.findIndex(p => p.i * pas0 >= s); if (k < 0) return Q[Q.length - 1]; const b = Q[k], a = Q[Math.max(0, k - 1)], q = b.i > a.i ? Math.max(0, Math.min(1, (s / pas0 - a.i) / (b.i - a.i))) : 0; return { la: a.la + (b.la - a.la) * q, lo: a.lo + (b.lo - a.lo) * q }; }, bas = ici(c.a), haut = ici(c.b), kx = Math.cos(bas.la * Math.PI / 180) * 111320, ky = 110574;
  /* instant du passage le plus près d'un point, entre deux positions */
  const passe = (pt, de) => { let best = null; for (let i = de; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], ax = (a.lo - pt.lo) * kx, ay = (a.la - pt.la) * ky, vx = (b.lo - a.lo) * kx, vy = (b.la - a.la) * ky, v2 = vx * vx + vy * vy, q = v2 ? Math.max(0, Math.min(1, -(ax * vx + ay * vy) / v2)) : 0, e = Math.hypot(ax + vx * q, ay + vy * q); if (e <= 25 && (!best || e < best.e)) best = { e, s: (a.i + (b.i - a.i) * q) * pas, i }; else if (best && (e > 60 || i - best.i > 12)) break; } return best; };
  const out = []; if (!bas || !haut) return out; let i = 0; while (i < P.length - 1) { const a = passe(bas, i); if (!a) break; const b = passe(haut, a.i), L = b ? gpsDistA(G, b.s) - gpsDistA(G, a.s) : 0; if (b && b.s > a.s && Math.abs(L - c.d) <= Math.max(20, c.d * 0.15)) { const t = Math.round(b.s - a.s); out.push({ t, d: L, allure: allureTxt(L, t), fcMax: fcA(R, a.s, b.s + 10) }); i = b.i + 1; } else i = a.i + 1; } return out; }
function coteAvant(base, R, c) { const l = []; (base.courses || []).forEach(s => { const r = ((s.notes || []).find(n => n.h10rec) || {}).h10rec; if (!r || r.debut >= R.debut || r.act !== R.act || !gpsUtile(r)) return; cotePassages(R, c, r).forEach(x => l.push(Object.assign({ debut: r.debut }, x))); }); return l.sort((a, b) => b.debut - a.debut); }
function coteCmpTxt(l, c) { if (!l.length) return "première fois"; const m = Math.min(...l.map(x => x.t)), d = l[0], e = c.t - d.t; return (c.t < m ? "🏅 record, " : "") + (e === 0 ? "même temps" : Math.abs(e) + " s " + (e < 0 ? "plus vite" : "plus lent")) + " que le " + jourCourt(d.debut) + " (" + chrono(d.t) + ") · meilleur avant : " + chrono(m); }
const v1s = (v) => (v > 0.05 ? "+" : v < -0.05 ? "−" : "") + Math.abs(v).toFixed(1).replace(".", ","), reliefKm = (r, i) => { const k = r && r.ok && r.kms[i]; return k ? [String(Math.round(k.plus)), String(Math.round(k.moins)), k.pente == null ? "–" : v1s(k.pente) + " %"] : ["–", "–", "–"]; };
const altTxt = (r, v) => (r.abs ? "~" : "") + Math.round(v) + " m";
function reliefRetourTxt(r) { const e = r.retour; return !e ? "Pas revenu au point de départ : pas de contrôle de l'altitude." : (e.ok ? "✅" : "⚠️") + " Retour au départ : écart d'altitude " + v1s(e.ecart) + " m" + (e.ok ? "." : " (plus de 5 m : dénivelé à prendre avec prudence)."); }
const COTES_ENTETE = ["Début", "Long.", "D+", "Pente", "Temps", "Allure", "FC début", "FC max", "FC perdue 1 min"];
const coteCases = (c) => { const f = (v) => v == null ? "–" : String(v); return ["km " + (c.debut / 1000).toFixed(2).replace(".", ","), Math.round(c.d) + " m", Math.round(c.h) + " m", v1s(c.pente) + " %", chrono(c.t), c.allure, f(c.fcDeb), f(c.fcMax), f(c.fcPerdue)]; };
function lignesRelief(R, base) { const r = relief(R); if (!r) return []; if (!r.ok) return ["", "⛰️ DÉNIVELÉ : – (" + r.pourquoi + ")"]; const T = ["", "⛰️ DÉNIVELÉ (source : " + r.source + ")", "D+ " + Math.round(r.plus) + " m · D− " + Math.round(r.moins) + " m · altitude min " + altTxt(r, r.min) + " / max " + altTxt(r, r.max) + (r.abs ? "" : " (par rapport au départ)")];
  if (r.trou >= 10) T.push("Sans mesure d'altitude : " + dureeCourte(r.trou)); T.push(reliefRetourTxt(r)); if (!r.cotes.length) { T.push("Mes côtes : aucune."); return T; } T.push("Mes côtes :", COTES_ENTETE.join(" | ") + (base ? " | Comparé" : "")); r.cotes.forEach(c => T.push(coteCases(c).concat(base ? [coteCmpTxt(coteAvant(base, R, c), c)] : []).join(" | "))); return T; }
/* profil : le cardio au-dessus, l'altitude en dessous, même échelle de distance (deux bandes : jamais deux échelles l'une sur l'autre) */
function reliefSvg(R, largeur) { const r = relief(R); if (!r || !r.ok) return ""; const W = largeur || 340, G = R.gps, D = Math.max(1, r.d[r.d.length - 1]), fc = {}, aFc = (R.l || []).some(x => x[1]), x0 = 34, x1 = W - 8, hc = aFc ? 74 : 0, y0 = hc + 26, y1 = y0 + 96, H = y1 + 20, X = (m) => x0 + (x1 - x0) * m / D; (R.l || []).forEach(x => { if (x[1]) { const k = Math.round(x[0] / r.pas); (fc[k] = fc[k] || []).push(x[1]); } });
  const bande = (lo, hi, a, b) => (v) => b - (b - a) * (v - lo) / Math.max(1, hi - lo), chemin = (val, Y) => { let h = "", leve = true; r.d.forEach((m, i) => { const v = val(i); if (v == null) { leve = true; return; } h += (leve ? "M" : "L") + X(m).toFixed(1) + " " + Y(v).toFixed(1); leve = false; }); return h; }, t = (x, y, s, c, a) => '<text x="' + x + '" y="' + y + '" font-size="11" fill="' + (c || "#5b636d") + '" text-anchor="' + (a || "start") + '">' + s + '</text>', trait = (y) => '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '" stroke="#e3e6ea"/>';
  const marge = Math.max(0, 10 - (r.max - r.min)) / 2, lo = Math.floor(r.min - marge), hi = Math.ceil(r.max + marge), YA = bande(lo, hi, y0, y1); let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Profil du parcours : altitude' + (aFc ? " et cardio" : "") + '" data-relief="' + R.debut + '" style="background:#fff;border:1px solid #d9dce1;border-radius:12px;display:block;touch-action:pan-y">';
  r.cotes.forEach(c => { const a = X(gpsDistA(G, c.a)), b = X(gpsDistA(G, c.b)); h += '<rect x="' + a.toFixed(1) + '" y="' + (aFc ? 20 : y0) + '" width="' + Math.max(2, b - a).toFixed(1) + '" height="' + (y1 - (aFc ? 20 : y0)) + '" fill="#f3e3d3"/>'; });
  if (aFc) { const F = (i) => fc[i] ? fc[i].reduce((a, b) => a + b, 0) / fc[i].length : null, V = r.d.map((_, i) => F(i)).filter(v => v != null), a = Math.floor(Math.min(...V) / 10) * 10, b = Math.ceil(Math.max(...V) / 10) * 10, Y = bande(a, b, 20, hc); h += t(x0, 13, "❤️ Cardio (bpm)", "#1b1f23") + trait(20) + trait(hc) + t(x0 - 4, 24, b, 0, "end") + t(x0 - 4, hc + 3, a, 0, "end") + '<path d="' + chemin(F, Y) + '" fill="none" stroke="#c0392b" stroke-width="2" stroke-linejoin="round"/>'; }
  h += t(x0, y0 - 7, "⛰️ Altitude (m)" + (r.cotes.length ? " · en beige : mes côtes" : ""), "#1b1f23") + trait(y0) + t(x0 - 4, y0 + 4, hi, 0, "end") + t(x0 - 4, y1 + 3, lo, 0, "end"); { let s = [], out = ""; const f = () => { if (s.length > 1) out += '<path d="M' + s[0][0] + " " + y1 + "L" + s.map(p => p.join(" ")).join("L") + "L" + s[s.length - 1][0] + " " + y1 + 'Z" fill="#2a78d6" fill-opacity=".18"/>'; s = []; }; r.z.forEach((v, i) => { if (v == null) f(); else s.push([X(r.d[i]).toFixed(1), YA(v).toFixed(1)]); }); f(); h += out; } h += '<path d="' + chemin(i => r.z[i], YA) + '" fill="none" stroke="#2a78d6" stroke-width="2" stroke-linejoin="round"/>' + trait(y1);
  const ecart = D > 12000 ? 5000 : D > 5000 ? 2000 : 1000; for (let m = 0; m <= D; m += ecart) h += t(X(m), y1 + 14, m / 1000, 0, "middle"); return h + t(x1, y1 + 14, "km", 0, "end") + '<line class="rlT" y1="' + (aFc ? 20 : y0) + '" y2="' + y1 + '" stroke="#1b1f23" stroke-width="1" visibility="hidden"/></svg>'; }
/* ce qu'il y a sous le doigt (fraction de la largeur du dessin) */
function reliefSous(R, frac, largeur) { const r = relief(R), W = largeur || 340; if (!r || !r.ok) return null; const D = r.d[r.d.length - 1], m = Math.max(0, Math.min(D, (frac * W - 34) / (W - 42) * D)); let i = r.d.findIndex(x => x >= m); if (i < 0) i = r.d.length - 1; const f = fcA(R, i * r.pas - 2, i * r.pas + 2); return { x: 34 + (W - 42) * m / D, txt: kmTxt(m) + " · " + (r.z[i] == null ? "altitude –" : "altitude " + altTxt(r, r.z[i])) + (f ? " · ❤️ " + f : "") }; }
/* ===== 🏠 Course au salon (01/01/2027) : pas de GPS, la distance est celle du Pod, tours = distance ÷ longueur du tour ===== */
const SALON_TOUR = 20;
function salonTour(base) { const v = Number(String((base.reglages || {})["salon-tour"] || "").replace(",", ".")); return v >= 5 && v <= 1000 ? v : SALON_TOUR; }
function salonTourRegler(base, t) { const v = Number(String(t).trim().replace(",", ".")); if (!(v >= 5 && v <= 1000)) return false; base.reglages["salon-tour"] = String(v); return true; }
const salonTours = (m, tour) => Math.floor(m / (tour > 0 ? tour : SALON_TOUR) + 1e-6);
function salonBilan(R) { if (!R || R.act !== "salon" || gpsUtile(R)) return null; const P = R.pod, b = podBilan(R), r = R.res || {}; if (!b || !b.ok) return { ok: false, etat: (b && b.etat) || "pas relié" };
  const tour = P.tour > 0 ? P.tour : SALON_TOUR, pas = P.pas || 5, cadEntre = (a, z) => { const C = (P.cad || []).filter((c, i) => c > 0 && i * pas >= a && i * pas < z); return C.length ? Math.round(C.reduce((x, y) => x + y, 0) / C.length) : null; };
  const S = { ok: true, dist: b.dist, tour, tours: salonTours(b.dist, tour), temps: b.temps, allure: b.allure, cad: b.cad, foulee: b.foulee, fcMoy: r.fcMoy, fcMax: r.fcMax, qualite: podQualiteTxt(b), kms: [] }; let prec = P.premier;
  const km = podKm(P), plus = (z, d, n, partiel) => { const t = z - prec; S.kms.push(Object.assign({ n, d, t, partiel, allure: allureTxt(d, t), tours: salonTours(d, tour), cad: cadEntre(prec, z) }, h10Entre(R, prec, z))); prec = z; };
  km.forEach((z, i) => plus(z, 1000, i + 1, false)); const reste = Math.round(b.dist - km.length * 1000); if (reste >= 20 && P.dernier > prec) plus(P.dernier, reste, km.length + 1, true); return S; }
function lignesSalon(S) { if (!S.ok) return ["", "🏠 COURSE AU SALON : Pod absent (" + S.etat + "), pas de distance. Le temps et le cardio sont gardés."]; const f = (v) => v == null || v === 0 ? "–" : v;
  return ["", "🏠 COURSE AU SALON (sans GPS)", "Distance (Pod) : " + kmTxt(S.dist) + " en " + chrono(S.temps) + " · " + pl(S.tours, "tour") + " de " + String(S.tour).replace(".", ",") + " m · allure moyenne " + S.allure,
    "Cadence : " + f(S.cad) + " pas/min · foulée " + fouleeTxt(S.foulee) + " · FC moy " + f(S.fcMoy) + " / max " + f(S.fcMax), "Qualité du Pod : " + S.qualite, "Km | Temps | Allure | Tours | Cadence | FC moy | FC max"]
    .concat(S.kms.map(k => (k.partiel ? "reste " + k.d + " m" : k.n) + " | " + chrono(k.t) + " | " + k.allure + " | " + k.tours + " | " + f(k.cad) + " | " + f(k.fcMoy) + " | " + f(k.fcMax))); }
function lignesPod(R) { { const S = salonBilan(R); if (S) return lignesSalon(S); } const b = podBilan(R); if (!b) return []; if (!b.ok) return ["", "👟 COROS POD 2 : aucune mesure (" + b.etat + ")"];
  const T = ["", "👟 COROS POD 2 (à part, ne change pas le GPS) : " + kmTxt(b.dist) + " en " + chrono(b.temps) + " · " + b.allure + " · cadence " + b.cad + " pas/min · foulée " + fouleeTxt(b.foulee), "Qualité : " + podQualiteTxt(b)];
  if (b.cmp) { T.push("Mesure | Pod | GPS | Écart", "Distance | " + b.cmp.pod + " m | " + b.cmp.gps + " m | " + pcTxt(b.cmp.ecart), "Allure | " + allureTxt(b.cmp.pod, b.cmp.t) + " | " + allureTxt(b.cmp.gps, b.cmp.t) + " | "); b.lignes.forEach(l => T.push(l.nom + " | " + l.pod + " m | " + l.gps + " m | " + pcTxt(l.ecart))); }
  T.push(b.rapide ? "Vitesse au-dessus de 9 km/h : par le compteur " + b.rapide.compteur + " m, par la vitesse " + b.rapide.vitesse + " m (" + pcTxt(b.rapide.ecart) + ") → " + (b.rapide.ok ? "déchiffrage confirmé" : "déchiffrage à revoir") + (b.rapide.ex.length ? " · " + b.rapide.ex.join(" ") : "") : "Vitesse au-dessus de 9 km/h : pas assez couru pour vérifier."); return T; }
function lignesGps(T, g) { if (!g.ok) { T.push("GPS : aucune position reçue pendant la séance (" + g.points + " points, tous écartés ou absents)."); return; }
  T.push("GPS : " + kmTxt(g.dist) + " en " + chrono(g.temps) + " · allure moyenne " + g.allure + (g.attente > 2 ? " · attente du GPS au départ " + dureeCourte(g.attente) : ""));
  T.push("Qualité du GPS : précision moyenne " + (g.precMoy == null ? "–" : v1(g.precMoy) + " m") + " · " + nb(g.points) + " points, " + g.rejetes + " écartés, " + pl(g.sauts, "saut") + " · " + g.source + " · distance calculée par " + (g.montre ? "la montre " + g.montre : g.methode === "positions" ? "les positions" : "la vitesse du GPS (calcul de la version 1.7)") + " · " + g.autre.nom + " : " + kmTxt(g.autre.d) + (g.reprises ? " · " + pl(g.reprises, "reprise") : "")); }
function tablesGps(T, R, g) { const rl = (relief(R) || {}).ok ? relief(R) : null, f = (v) => v == null ? "–" : v, h = (sec) => heureS(R.debut + sec * 1000);
  if (g.tours.length) { T.push("", "Mes tours (bouton Tour) :", "Tour | Départ | Temps | Distance | Allure | FC moy | FC max | Impacts");
    g.tours.forEach(x => T.push([x.n + (x.fin ? " (fin)" : ""), h(x.debut), chrono(x.t), kmTxt(x.d), x.allure, f(x.fcMoy), f(x.fcMax), x.impacts].join(" | "))); }
  if (g.kms.length) { T.push("", "Km par km :", "Km | Départ | Temps | Allure | FC moy | FC max | Impacts" + (rl ? " | D+ (m) | D− (m) | Pente" : ""));
    g.kms.forEach((x, i) => T.push([x.partiel ? "reste " + x.d + " m" : x.n, h(x.debut), chrono(x.t), x.allure, f(x.fcMoy), f(x.fcMax), x.impacts].concat(rl ? reliefKm(rl, i) : []).join(" | "))); } }
/* Dessin du parcours (sans carte) : départ en vert, arrivée en rouge, un point par km, un drapeau par tour. */
function traceSvg(G, largeur, hauteur) { if (!G || !Array.isArray(G.trace)) return ""; const pts = []; for (let i = 0; i + 1 < G.trace.length; i += 2) if (G.trace[i] || G.trace[i + 1]) pts.push({ i: i / 2, la: G.trace[i] / 1e5, lo: G.trace[i + 1] / 1e5 });
  if (pts.length < 2) return ""; const W = largeur || 320, H = hauteur || 220, M = 14, laMin = Math.min(...pts.map(p => p.la)), laMax = Math.max(...pts.map(p => p.la)), loMin = Math.min(...pts.map(p => p.lo)), loMax = Math.max(...pts.map(p => p.lo));
  const kx = Math.cos((laMin + laMax) / 2 * Math.PI / 180), dx = Math.max(1e-6, (loMax - loMin) * kx), dy = Math.max(1e-6, laMax - laMin), ech = Math.min((W - 2 * M) / dx, (H - 2 * M) / dy), ox = (W - dx * ech) / 2, oy = (H - dy * ech) / 2;
  const X = (p) => (ox + (p.lo - loMin) * kx * ech).toFixed(1), Y = (p) => (oy + (laMax - p.la) * ech).toFixed(1), pas = G.pas || 5, a = (sec) => { const k = Math.round(sec / pas); return pts.find(p => p.i >= k) || pts[pts.length - 1]; };
  let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Dessin du parcours" style="background:#fff;border:1px solid #d9dce1;border-radius:12px;display:block;width:100%;height:auto;aspect-ratio:' + W + '/' + H + ';flex:none"><polyline fill="none" stroke="#B5451B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="' + pts.map(p => X(p) + "," + Y(p)).join(" ") + '"/>';
  (G.km || []).forEach((sec, i) => { const p = a(sec); h += '<circle cx="' + X(p) + '" cy="' + Y(p) + '" r="8" fill="#fff" stroke="#1b1f23" stroke-width="1.5"/><text x="' + X(p) + '" y="' + (Number(Y(p)) + 3.5) + '" font-size="10" font-weight="700" text-anchor="middle" fill="#1b1f23">' + (i + 1) + '</text>'; });
  (G.tours || []).forEach(x => { const p = a(x[0]); h += '<path d="M' + X(p) + ' ' + Y(p) + ' v-14 l9 4 l-9 4" fill="#1f6b43" stroke="#1f6b43" stroke-width="1.5" stroke-linejoin="round"/>'; });
  const d = pts[0], f = pts[pts.length - 1]; h += '<circle cx="' + X(d) + '" cy="' + Y(d) + '" r="6" fill="#1f6b43" stroke="#fff" stroke-width="2"/><rect x="' + (Number(X(f)) - 5) + '" y="' + (Number(Y(f)) - 5) + '" width="10" height="10" fill="#a52a1f" stroke="#fff" stroke-width="2"/>';
  return h + '</svg>'; }

/* ===== 👻 Fantôme de course (version 1.10) =====
   On court contre une de ses courses passées. Réglage « fantome-opt » = {refs: {activité: début de la course choisie}, rythme des annonces}.
   Au départ, la page fabrique le fantôme (fantFabriquer) et l'écrit dans « fantome-en-cours.json » ; le service Android compare chaque
   seconde, annonce l'écart à la voix (Fantome.java) et range le fantôme dans la séance (gps.fantome) pour le bilan.
   Les deux courses sont comparées à partir de leur première position GPS. Écart positif = avance. */
const RYTHMES = [["m500", "tous les 500 m"], ["km1", "à chaque km"], ["min1", "toutes les minutes"], ["min2", "toutes les 2 minutes"], ["non", "pas de voix"]];
function fantLire(base) { let o = {}; try { o = JSON.parse(base.reglages["fantome-opt"] || "{}") || {}; } catch (e) { o = {}; } return { refs: o.refs && typeof o.refs === "object" ? o.refs : {}, rythme: RYTHMES.some(r => r[0] === o.rythme) ? o.rythme : "m500", reps: o.reps && typeof o.reps === "object" ? o.reps : {} }; }
function fantEcrire(base, o) { const x = { refs: o.refs, rythme: o.rythme }; if (o.reps && Object.keys(o.reps).length) x.reps = o.reps; base.reglages["fantome-opt"] = JSON.stringify(x); return fantLire(base); }
function fantChoisir(base, act, debut) { const o = fantLire(base); if (debut) o.refs[act] = debut; else delete o.refs[act]; return fantEcrire(base, o); }
function fantRythme(base) { const o = fantLire(base), i = RYTHMES.findIndex(r => r[0] === o.rythme); o.rythme = RYTHMES[(i + 1) % RYTHMES.length][0]; return fantEcrire(base, o); }
const rythmeTxt = (r) => (RYTHMES.find(x => x[0] === r) || RYTHMES[0])[1];
function recParDebut(base, debut) { for (const x of paires(base.courses)) if (x.n.h10rec && x.n.h10rec.debut === debut) return x.n.h10rec; return null; }
/* la course choisie comme fantôme pour cette activité (null si aucune, ou si elle a été supprimée) */
function fantPour(base, act) { const d = fantLire(base).refs[act], R = d ? recParDebut(base, d) : null; return R && gpsUtile(R) ? R : null; }
/* Le fantôme à donner au service. G = le résumé GPS recalculé depuis le tracé complet quand il existe, sinon celui gardé dans la séance. */
function fantFabriquer(R, G) { const recalcule = !!G && G !== R.gps; G = G || R.gps; if (!G || !(G.premier >= 0) || !Array.isArray(G.prof) || G.prof.length < 3 || !(G.dist >= 50) || G.duree - G.premier < 30) return null;
  return { ref: R.debut, nom: (actInfo(R.act).nom + " du " + dateHeure(R.debut)).replace(/["\\]/g, ""), premier: G.premier, duree: G.duree, dist: G.dist, pas: G.pas || 5, recalcule, prof: G.prof.map(v => Math.round(Number(v) || 0)) }; }
/* mêmes calculs que Fantome.java */
function fantBrute(F, s) { const p = F.prof, x = s / F.pas, i = Math.floor(x); if (i < 0) return p[0]; if (i >= p.length - 1) { const t0 = (p.length - 1) * F.pas, reste = F.duree - t0; return reste > 0 && s < F.duree ? p[p.length - 1] + (F.dist - p[p.length - 1]) * (s - t0) / reste : F.dist; } return p[i] + (p[i + 1] - p[i]) * (x - i); }
const fantTotal = (F) => F.dist, fantTemps = (F) => Math.max(0, F.duree - F.premier);
function fantDistA(F, sec) { return sec <= 0 ? 0 : sec >= fantTemps(F) ? F.dist : Math.min(F.dist, fantBrute(F, sec + F.premier)); }
function fantTempsA(F, m) { const cible = m; if (m <= 0) return 0; if (cible >= F.dist) return fantTemps(F); let bas = F.premier, haut = F.duree; while (haut - bas > 1) { const mi = Math.floor((bas + haut) / 2); if (fantBrute(F, mi) < cible) bas = mi; else haut = mi; }
  const a = fantBrute(F, bas), b = fantBrute(F, haut); return bas - F.premier + (b > a ? (cible - a) / (b - a) : 0); }
/* seconde de la séance où on a atteint m mètres (pour comparer quand on a couru plus loin que le fantôme) */
function gpsTempsA(G, m) { if (m <= 0) return Math.max(0, G.premier); if (m >= G.dist) return G.duree; let bas = Math.max(0, G.premier), haut = G.duree; while (haut - bas > 1) { const mi = Math.floor((bas + haut) / 2); if (gpsDistA(G, mi) < m) bas = mi; else haut = mi; } return haut; }
const secTxt = (s) => s < 60 ? s + " s" : chrono(s);
const ecartTxt = (m, s) => Math.abs(m) < 5 ? "à égalité" : Math.round(Math.abs(m)) + " m " + (m > 0 ? "d'avance" : "de retard") + (Math.abs(s) >= 1 ? " (" + secTxt(Math.round(Math.abs(s))) + ")" : "");
/* Bilan contre le fantôme : l'écart à la fin, et à chaque kilomètre (moi, lui, écart en secondes, positif = avance). */
/* Prévision d'arrivée contre le fantôme (1.13) : mêmes règles que Fantome.prevision côté Android.
   On compare ses 30 dernières secondes (de sec0, dist0 à sec, d) au fantôme sur la même portion, et on garde ce rapport jusqu'au bout.
   Rend {t: arrivée prévue (s), e: écart prévu (s, positif = plus vite que le fantôme), tenir: allure à tenir maintenant (s/km), moy: moyenne sur le restant (s/km)} ;
   tenir et moy = -1 si le fantôme ne peut plus être battu ; null avant le 1er km, au-delà de sa distance ou sans mouvement. */
const PREV_FENETRE = 30;
function prevFantome(F, sec, d, sec0, dist0) { const total = F.dist, T = fantTemps(F); if (d < 1000 || d >= total || sec - sec0 < PREV_FENETRE * 0.6 || d - dist0 < 20) return null;
  const lui = fantTempsA(F, d) - fantTempsA(F, dist0); if (lui < 5) return null; const r = Math.max(0.5, Math.min(2, (sec - sec0) / lui)), resteLui = T - fantTempsA(F, d); if (resteLui <= 0) return null;
  const t = sec + r * resteLui, budget = T - sec, a = Math.max(0, d - 50), b = Math.min(total, d + 50), allureLui = (fantTempsA(F, b) - fantTempsA(F, a)) / Math.max(1, b - a) * 1000;
  return { t, e: T - t, tenir: budget > 0 ? allureLui * budget / resteLui : -1, moy: budget > 0 ? budget / ((total - d) / 1000) : -1 }; }
function fantBilan(R) { const G = R && R.gps, F = G && G.fantome; if (!F || !gpsUtile(R) || !Array.isArray(F.prof) || F.prof.length < 3) return null; const total = fantTotal(F), tF = fantTemps(F), depart = Math.max(0, G.premier), temps = Math.max(0, G.duree - depart);
  const plusLoin = G.dist >= total, moiAuBout = plusLoin ? gpsTempsA(G, total) - depart : temps;       // on compare sur la plus courte des deux distances
  const b = { nom: F.nom || "", ref: F.ref, total, temps: tF, complet: plusLoin, recalcule: !!F.recalcule, s: plusLoin ? tF - moiAuBout : fantTempsA(F, G.dist) - temps, m: !plusLoin ? G.dist - fantDistA(F, temps) : moiAuBout <= tF ? total - fantDistA(F, moiAuBout) : gpsDistA(G, tF + depart) - total, kms: [] };   // en mètres : où était l'autre quand le premier des deux est arrivé
  (G.km || []).forEach((sec, i) => { const d = (i + 1) * 1000, moi = sec - depart; if (d <= total) { const lui = fantTempsA(F, d), p = d < total ? prevFantome(F, moi, d, moi - PREV_FENETRE, gpsDistA(G, sec - PREV_FENETRE)) : null; b.kms.push({ n: i + 1, moi, lui: Math.round(lui), ecart: Math.round(lui - moi), prev: p ? Math.round(p.t) : null }); } });
  b.texte = (b.complet ? "Sur la distance du fantôme (" + kmTxt(total) + ") : " : "À ton arrêt (" + kmTxt(G.dist) + " sur les " + kmTxt(total) + " du fantôme) : ") + ecartTxt(b.m, b.s) + "."; return b; }
function lignesFantome(T, f) { T.push("", "👻 Fantôme : " + f.nom + " — " + kmTxt(f.total) + " en " + chrono(f.temps) + (f.recalcule ? "" : " (distance d'origine, tracé complet absent)"), f.texte);
  if (f.kms.length) { const avecPrev = f.kms.some(k => k.prev != null); T.push("Km | Moi | Fantôme | Écart" + (avecPrev ? " | Arrivée prévue" : "")); let moiAvant = 0, luiAvant = 0; f.kms.forEach(k => { T.push([k.n, chrono(k.moi - moiAvant), chrono(k.lui - luiAvant), (k.ecart > 0 ? "+" : k.ecart < 0 ? "−" : "") + secTxt(Math.abs(k.ecart)) + (k.ecart > 0 ? " d'avance" : k.ecart < 0 ? " de retard" : "")].concat(avecPrev ? [k.prev != null ? chrono(k.prev) + " (fantôme " + chrono(f.temps) + ")" : "–"] : []).join(" | ")); moiAvant = k.moi; luiAvant = k.lui; }); } }

/* ===== 👻 Fantôme des pompes et des exercices (version 1.11) =====
   On refait une séance passée : le fantôme est la liste de ses séries (répétitions de chaque série, repos après chacune).
   Réglage : « fantome-opt ».reps = {exercice: {id: ligne de l'Historique choisie}}. Au départ, le fantôme est rangé dans le bloc de l'exercice
   (bloc.fant = {nom, series, repos}) : la cible de chaque série est celle du fantôme, le repos cible est le sien (au plus 10 min),
   et l'écart se compte en répétitions, série après série. À la fin il est gardé dans la note (fantome) pour le bilan. */
const REPOS_FANT_MAX = 600;
const signe = (n) => n > 0 ? "+" + n : n < 0 ? "−" + (-n) : "=";
function fantRepsFabriquer(nom, e) { if (!e) return null; const sd = seriesDetail(e); let series, repos;
  if (sd.length) { series = sd.map(x => x.n); repos = sd.map((x, i) => { const r = sd[i + 1] ? Math.round(sd[i + 1].repos) : null; return r != null && r > 0 && r <= REPOS_FANT_MAX ? r : null; }); }
  else { series = (e.series || []).filter(n => n > 0); repos = series.map((x, i) => i < series.length - 1 && e.reposMoy > 0 && e.reposMoy <= REPOS_FANT_MAX ? e.reposMoy : null); }
  return series.length ? { nom: String(nom || "").replace(/["\\]/g, ""), series, repos } : null; }
/* les exercices d'une ligne de l'Historique qui peuvent servir de fantôme, avec leurs données */
function fantRepsDe(ligne) { const l = []; if (!ligne || !ligne.ref) return l; if (ligne.ref.tl) { l.push({ exo: "Pompes", e: { tl: ligne.ref.tl } }); return l; }
  (ligne.ref.notes || []).forEach(n => { const exo = n.pompes || n.pjour ? "Pompes" : n.reps ? n.reps.exo : null, e = n.pompes || (n.pjour && n.pjour.tl ? { tl: n.pjour.tl } : null) || n.reps; if (exo && e && !l.some(x => x.exo === exo)) l.push({ exo, e }); }); return l; }
function fantRepsChoisir(base, exo, idLigne) { const o = fantLire(base); if (idLigne) o.reps[exo] = { id: idLigne }; else delete o.reps[exo]; return fantEcrire(base, o); }
/* le fantôme choisi pour cet exercice, prêt à servir (null si aucun, ou si la séance a été supprimée) */
function fantRepsPour(base, exo) { const c = fantLire(base).reps[exo]; if (!c || !c.id) return null; const x = lignesHistorique(base).find(l => l.id === c.id), d = fantRepsDe(x).find(y => y.exo === exo);
  return d ? fantRepsFabriquer(exo + " du " + dateHeure(x.t), d.e) : null; }
const fantRepsTotal = (f, n) => f.series.slice(0, n == null ? f.series.length : n).reduce((a, x) => a + x, 0);
/* où on en est contre le fantôme. ecart = mes séries finies contre autant de séries du fantôme (positif = avance). */
function fantRepsEtat(b) { const f = b && b.fant; if (!f) return null; const k = b.series.length, enCours = b.phase === "serie" && b.cur ? b.cur.tl.length : 0, fini = b.series.reduce((a, x) => a + x.tl.length, 0);
  return { nom: f.nom, serie: k + 1, cible: f.series[k] == null ? null : f.series[k], enCours, ecart: fini - fantRepsTotal(f, Math.min(k, f.series.length)), moi: fini + enCours, lui: fantRepsTotal(f), series: f.series.length, fini: k >= f.series.length, reposCible: k > 0 ? (f.repos[k - 1] || null) : null }; }
/* la phrase dite à la fin d'une série */
function fantRepsAnnonce(b) { const f = b && b.fant, k = b ? b.series.length : 0; if (!f || !k) return ""; const n = b.series[k - 1].tl.length, lui = f.series[k - 1], e = fantRepsEtat(b).ecart;
  if (lui == null) return n + ". Série en plus du fantôme. Au total, " + Math.abs(e) + (e >= 0 ? " d'avance." : " de retard.");
  return n + ". " + (n === lui ? "Comme le fantôme" : Math.abs(n - lui) + " de " + (n > lui ? "plus" : "moins") + " que le fantôme") + ". Au total, " + (e === 0 ? "égalité." : Math.abs(e) + (e > 0 ? " d'avance." : " de retard.")) + (k === f.series.length ? " Le fantôme a fini." : ""); }
/* bilan d'un exercice fait contre un fantôme : série par série, et le total */
function fantRepsBilan(e) { const f = e && e.fantome; if (!f || !Array.isArray(f.series) || !f.series.length) return null; const moi = e.series || [], n = Math.max(moi.length, f.series.length), lignes = []; let cumul = 0;
  for (let i = 0; i < n; i++) { const a = moi[i] == null ? null : moi[i], l = f.series[i] == null ? null : f.series[i]; cumul += (a || 0) - (l || 0); lignes.push({ n: i + 1, moi: a, lui: l, cumul }); }
  const tm = moi.reduce((a, x) => a + x, 0), tl = fantRepsTotal(f), d = tm - tl;
  return { nom: f.nom || "", moi: tm, lui: tl, ecart: d, lignes, texte: tm + " contre " + tl + " : " + (d === 0 ? "égalité" : Math.abs(d) + " de " + (d > 0 ? "plus" : "moins") + " que le fantôme") + " (" + pl(moi.length, "série") + " contre " + f.series.length + ")" }; }

/* ===== Réglage des impacts (repris de la v31) =====
   impact-reglage = {seuil, rearme, bip} en millièmes de g ; impact-essais = journal de chaque réglage et de chaque essai. */
/* Depuis la version 1.9 : réglage automatique par activité. En course, la règle du tennis (0,4 s minimum entre deux impacts,
   soit 150 par minute au plus) refusait un pas sur deux ; vérifié sur les mesures brutes des deux courses du 13/11/2026.
   Les autres activités gardent le réglage général (celui qu'on règle avec ± ou « N coups ») et 0,4 s. ecart = millisecondes. */
const IMP_AUTO = { footing: { seuil: 1800, rearme: 1480, ecart: 250 }, marche: { seuil: 1250, rearme: 1150, ecart: 300 } };
function impPour(base, act) { const g = impLire(base), a = IMP_AUTO[act]; return a ? { seuil: a.seuil, rearme: a.rearme, ecart: a.ecart, bip: false, auto: true } : { seuil: g.seuil, rearme: g.rearme, ecart: 400, bip: g.bip, auto: false }; }
/* le réglage des impacts écrit dans la séance (depuis la 1.9), sinon le réglage général du moment */
function impTexte(R, imp) { const r = R && R.reglage; return r && r.seuil ? gg(r.seuil) + " g · " + (r.ecart / 1000).toFixed(2).replace(".", ",") + " s" : imp ? gg(imp.seuil) + " g" : ""; }
function impLire(base) { let i = { seuil: 2500, rearme: 1800 }; try { i = Object.assign(i, JSON.parse(base.reglages["impact-reglage"] || "{}")); } catch (e) {} i.bip = i.bip !== false; return i; }
function impEcrire(base, imp) { base.reglages["impact-reglage"] = JSON.stringify(imp); }
function essaisLire(base) { return lireListe(base.reglages["impact-essais"]); }
function essaiNoter(base, x) { const l = essaisLire(base); l.push(Object.assign({ t: Date.now() }, x)); base.reglages["impact-essais"] = JSON.stringify(l.slice(-300)); }
/* − sensible / + sensible : par pas de 0,1 g, entre 1,2 g et 4 g */
function impRegler(base, delta, contexte, dernier) { const imp = impLire(base); imp.seuil = Math.min(4000, Math.max(1200, Math.round((imp.seuil + delta) / 100) * 100)); imp.rearme = Math.round(1000 + (imp.seuil - 1000) * 0.6); impEcrire(base, imp);
  essaiNoter(base, { type: "reglage", sens: delta < 0 ? "+ sensible" : "− sensible", seuil: imp.seuil, ctx: contexte || "essai", dernier: dernier || null }); return imp; }
function impBip(base, oui) { const imp = impLire(base); imp.bip = !!oui; impEcrire(base, imp); return imp; }
/* mouvements nets d'un essai : mesures fortes [[t, m], …] regroupées quand elles sont à moins de sep ms */
function calPics(l, sep) { const p = []; let best = null; l.forEach(([t, m]) => { if (m < 1250) return; if (best && t - best[0] < sep) { if (m > best[1]) best = [t, m]; } else { if (best) p.push(best); best = [t, m]; } }); if (best) p.push(best);
  return p.filter((x, i) => !(p[i + 1] && p[i + 1][0] - x[0] < sep && p[i + 1][1] > x[1])); }
function essaiEnDirect(mesures, imp) { const p = calPics(mesures, 600).filter(x => x[1] > 1400); return { comptes: p.filter(x => x[1] > imp.seuil).length, mouvements: p.length, derniers: p.slice(-20).map(x => ({ m: x[1], compte: x[1] > imp.seuil })) }; }
/* fin d'un essai « j'ai fait n coups » : cherche le seuil qui en compte exactement n */
function impEssai(base, mesures, n) { const avant = impLire(base), pics = calPics(mesures, 600).map(x => x[1]).sort((a, b) => b - a); let imp, texte;
  if (pics.length < n) { essaiNoter(base, { type: "essai", n, pics, nonCompte: null, seuil: 1300, manque: n - pics.length }); imp = { seuil: 1300, rearme: 1150 };
    texte = "Je n'ai vu que " + pl(pics.length, "mouvement") + " pour " + pl(n, "coup") + " : la ceinture ne sent pas assez certains coups. Seuil mis au minimum (1,3 g)."; }
  else { const fort = pics[n - 1], faible = pics[n] || 1250, s2 = Math.round((fort + faible) / 2); imp = { seuil: s2, rearme: Math.round(1000 + (s2 - 1000) * 0.6) };
    essaiNoter(base, { type: "essai", n, pics: pics.slice(0, n + 5), nonCompte: pics[n] || null, seuil: s2 });
    texte = "✅ Seuil réglé à " + (s2 / 1000).toFixed(2).replace(".", ",") + " g (avant : " + (avant.seuil / 1000).toFixed(2).replace(".", ",") + " g).\nTes " + pl(n, "coup") + " : " + pics.slice(0, n).map(gg).join(" · ") + " g\nPlus fort mouvement non compté : " + gg(faible) + " g" + (fort - faible < 150 ? "\n⚠️ Écart faible : coups et déplacements se ressemblent, refais un essai." : ""); }
  imp.bip = avant.bip; impEcrire(base, imp); return { imp, texte }; }
function rapportReglages(base) { const l = essaisLire(base).slice().reverse(), imp = impLire(base), essais = l.filter(x => x.type === "essai");
  const T = ["RÉGLAGES DES IMPACTS — " + dateHeure(Date.now()), pl(essais.length, "essai") + " · réglage actuel " + gg(imp.seuil) + " g", "", "Quand | Quoi | Coups (g) | Non compté max | Seuil"];
  l.forEach(x => { const q = dateFr(x.t).slice(0, 5) + " " + heure(x.t);
    T.push(x.type === "essai" ? q + " | essai " + x.n + " coups | " + (x.pics || []).slice(0, x.n).map(gg).join(" · ") + " | " + gg(x.nonCompte) + " | " + gg(x.seuil)
      : q + " | " + (x.ctx === "enreg" ? "en jeu" : "en essai") + " " + x.sens + " | " + (x.dernier ? "dernier " + gg(x.dernier) : "") + " | | " + gg(x.seuil)); });
  if (essais.length > 1) { const tous = [].concat(...essais.map(x => (x.pics || []).slice(0, x.n))).sort((a, b) => a - b), nc = essais.map(x => x.nonCompte || 0);
    if (tous.length) T.push("", "Sur tous les essais : coups entre " + gg(tous[0]) + " et " + gg(tous[tous.length - 1]) + " g (moitié au-dessus de " + gg(tous[Math.floor(tous.length / 2)]) + " g) · mouvements non comptés jusqu'à " + gg(Math.max(...nc)) + " g."); }
  return T.join("\n"); }
const chrono = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };

/* ===== Exercices à répétitions (étape 3) : pompes, squats, développé couché… =====
   Idées de l'utilisateur (13/11/2026) : une charge possible pour chaque exercice (sac de 2 ou 5 kg, barre…), un objectif
   de répétitions qu'on peut toujours dépasser, et l'enchaînement de plusieurs exercices dans une même séance (tuile Muscu).
   Tout le compteur est ici, sans écran, pour être testé seul. Les heures sont celles du téléphone (millisecondes) :
   la séance est écrite à chaque appui, donc elle reprend telle quelle si l'appli est fermée. */
const EXOS_DEPART = [{ nom: "Pompes", obj: 100, charge: 0, repos: 90 }, { nom: "Squats", obj: 50, charge: 0, repos: 90 }, { nom: "Développé couché", obj: 30, charge: 0, repos: 120 }, { nom: "Biceps barre", obj: 30, charge: 0, repos: 90 }];
const kg = (v) => String(Math.round(v * 10) / 10).replace(".", ",") + " kg";
const chargeVal = (v, type) => type === "elastique" ? "élastique " + String(v).replace(".", ",") : type === "cm" ? "hauteur " + String(v).replace(".", ",") + " cm" : kg(v);   // cm (essai 52) : hauteur du support des pompes inclinées
function chargeTxt(e, avant, apres) { const l = (e.charges || []).filter(x => x > 0); if (!l.length) return ""; const mn = Math.min(...l), mx = Math.max(...l), t = e.chargeType, el = t === "elastique"; return avant + (mn === mx ? chargeVal(mx, t) : el ? "élastiques " + mn + " à " + mx : t === "cm" ? "hauteur " + mn + " à " + mx + " cm" : kg(mn) + " à " + kg(mx)) + apres; }
/* ===== Fiche d'un exercice (1.16) : comment on compte, la charge, le côté, les séries ===== */
const EXO_ICONES = ["💪", "🏋️", "🦵", "🤸", "🧘", "🥊", "🔥", "🏃", "🪢", "⛹️"];
const EXO_COMPTAGES = { toucher: "👆 Un appui par répétition", total: "✋ Le total en fin de série", duree: "⏱ Une durée (gainage…)" };   // duree (essai 52) : 1 « répétition » = 1 seconde tenue
const CHARGE_TYPES = ["kg", "elastique", "cm"];
const EXO_COTES = { deux: "Les deux côtés ensemble", alterne: "Un côté à la fois (G puis D)" };
function exoComplet(x, e) { e.icone = typeof x.icone === "string" && x.icone && x.icone.length <= 8 ? x.icone : (e.nom === "Pompes" ? "💪" : "🏋️");
  e.comptage = EXO_COMPTAGES[x.comptage] ? x.comptage : "toucher"; e.chargeType = CHARGE_TYPES.includes(x.chargeType) ? x.chargeType : "kg"; e.cote = EXO_COTES[x.cote] ? x.cote : "deux";
  e.series = Number(x.series) > 0 ? Math.min(20, Math.round(x.series)) : 0; e.conseils = conseilsPropres(x.conseils); return e; }
/* ⚠️ (essai 68) les consignes « Attention » d'un exercice : quelques lignes courtes, montrées pendant la séance */
function conseilsPropres(t) { return typeof t === "string" ? t.split(/\r?\n/).map(x => x.trim()).filter(Boolean).slice(0, 6).map(x => x.slice(0, 120)).join("\n") : ""; }
function exoResume(e) { return [e.series ? pl(e.series, "série") : "séries libres", "objectif " + (e.obj || "libre"), e.charge ? chargeVal(e.charge, e.chargeType) : "sans charge", "repos " + (e.repos ? gm(e.repos) : "libre"), e.comptage === "total" ? "total en fin de série" : e.comptage === "duree" ? "en secondes" : "", e.cote === "alterne" ? "un côté à la fois" : ""].filter(Boolean).join(" · "); }
function exosLire(base) { const vus = new Set(); let l = lireListe(base.reglages["exos"]).filter(x => x && typeof x.nom === "string" && x.nom && !vus.has(x.nom) && vus.add(x.nom)); if (!l.length) l = JSON.parse(JSON.stringify(EXOS_DEPART));
  let po = {}; try { po = JSON.parse(base.reglages["pompes-opt"] || "{}") || {}; } catch (e) {}
  if (!l.some(x => x.nom === "Pompes")) l.unshift(Object.assign({}, EXOS_DEPART[0]));
  return l.map(x => { const e = exoComplet(x, { nom: x.nom, obj: Number(x.obj) > 0 ? Math.round(x.obj) : 0, charge: Number(x.charge) > 0 ? Number(x.charge) : 0, repos: Number(x.repos) >= 0 ? Math.round(x.repos) : 90 });
    if (e.nom === "Pompes") { if (Number(po.obj) > 0) e.obj = Math.round(po.obj); if (po.repos != null && Number(po.repos) >= 0) e.repos = Math.round(po.repos); if (Number(po.charge) >= 0) e.charge = Number(po.charge); } return e; }); }
/* les réglages des pompes restent aussi dans « pompes-opt », la clé de la v31 */
function exosEcrire(base, l) { base.reglages["exos"] = JSON.stringify(l); const p = l.find(x => x.nom === "Pompes"); if (p) { let po = {}; try { po = JSON.parse(base.reglages["pompes-opt"] || "{}") || {}; } catch (e) {} po.obj = p.obj; po.repos = p.repos; po.charge = p.charge; base.reglages["pompes-opt"] = JSON.stringify(po); } }
function exoRegler(base, nom, champs) { const l = exosLire(base); let e = l.find(x => x.nom === nom); if (!e) { e = exoComplet({}, { nom, obj: 30, charge: 0, repos: 90 }); l.push(e); }
  if (champs.icone != null && EXO_ICONES.includes(champs.icone)) e.icone = champs.icone; if (champs.comptage != null && EXO_COMPTAGES[champs.comptage]) e.comptage = champs.comptage; if (champs.cote != null && EXO_COTES[champs.cote]) e.cote = champs.cote;
  if (champs.chargeType != null && CHARGE_TYPES.includes(champs.chargeType)) { if (e.chargeType !== champs.chargeType) e.charge = champs.chargeType === "elastique" ? 1 : champs.chargeType === "cm" ? 40 : 0; e.chargeType = champs.chargeType; }
  if (champs.series != null) e.series = Math.min(20, Math.max(0, Math.round(champs.series)));
  if (champs.obj != null) e.obj = Math.min(2000, Math.max(0, Math.round(champs.obj))); if (champs.charge != null) e.charge = Math.min(500, Math.max(0, Math.round(champs.charge * 2) / 2)); if (champs.repos != null) e.repos = Math.min(900, Math.max(0, Math.round(champs.repos)));
  if (champs.conseils != null) e.conseils = conseilsPropres(champs.conseils);
  exosEcrire(base, l); return e; }
function exoAjouter(base, nom) { nom = String(nom || "").trim().slice(0, 30); if (!nom) return null; const l = exosLire(base), deja = l.find(x => x.nom.toLowerCase() === nom.toLowerCase()); if (deja) return deja; const e = exoComplet({}, { nom, obj: 30, charge: 0, repos: 90 }); l.push(e); exosEcrire(base, l); return e; }
/* l'enchaînement de la tuile Muscu : la liste ordonnée des exercices */
function programmeLire(base) { const ex = exosLire(base).map(x => x.nom); return lireListe(base.reglages["muscu-programme"]).filter(n => ex.includes(n)); }
/* 🔗 combo (28/12/2026) : noms des exercices enchaînés SANS repos avec le suivant */
function combosLire(base) { return lireListe(base.reglages["muscu-combos"]).filter(x => typeof x === "string"); }
function combosEcrire(base, l) { base.reglages["muscu-combos"] = JSON.stringify([...new Set(l)]); }
function comboBasculer(base, nom) { const l = combosLire(base), oui = !l.includes(nom); combosEcrire(base, oui ? l.concat(nom) : l.filter(x => x !== nom)); return oui; }
function programmeEcrire(base, l) { base.reglages["muscu-programme"] = JSON.stringify(l); }
/* 📋 (essai 68) séances de muscu préparées : une liste d'exercices avec séries, objectif, charge, repos et consignes.
   « Charger » une séance = elle devient l'enchaînement de la tuile Muscu et règle la fiche de chaque exercice.
   Les consignes ⚠️ vont dans la fiche de l'exercice seulement si elle n'en a pas encore (on n'écrase jamais les tiennes).
   Les réglages des Pompes ne sont jamais touchés (ils servent aussi à la tuile Pompes). */
const mx = (nom, series, reps, charge, repos, conseils, o) => { o = o || {}; const k = o.cote === "alterne" ? 2 : 1;
  return Object.assign({ nom, series: series * k, obj: reps ? series * reps * k : 0, charge, repos, comptage: "total", chargeType: "kg", cote: "deux", icone: "🏋️", conseils: conseils.join("\n") }, o); };
const ETIR = { comptage: "duree", icone: "🧘" }, ETIR_COTE = { comptage: "duree", icone: "🧘", cote: "alterne" };
const MUSCU_SEANCES_DEPART = [
  { nom: "Séance A — jambes et pousser", exos: [
    mx("Squat barre", 3, 8, 40, 90, ["Barres de sécurité à hauteur de hanche", "Genoux dans l'axe des pieds, ils ne rentrent pas vers l'intérieur", "Dos droit, regard devant, talons au sol"], { icone: "🦵" }),
    mx("Développé couché", 3, 8, 40, 90, ["Barres de sécurité juste sous la poitrine", "Coudes pas trop écartés (environ 45°) pour protéger l'épaule", "Fesses et omoplates collées au banc, pas de rebond sur la poitrine"]),
    mx("Tirage vertical", 3, 10, 20, 60, ["Tire vers le haut de la poitrine, jamais derrière la nuque", "Ne te penche pas en arrière pour tricher", "Remonte lentement, bras presque tendus"]),
    mx("Fentes haltères", 2, 10, 5, 60, ["Un haltère de 5 kg dans chaque main", "Genou de devant au-dessus du pied, pas plus loin que les orteils", "Buste droit, le genou arrière descend sans taper le sol"], { cote: "alterne", icone: "🦵" }),
    mx("Élévations latérales", 2, 12, 5, 60, ["Monte jusqu'à hauteur d'épaule, pas plus haut", "Coudes légèrement pliés, sans élan", "Arrête si l'épaule droite pince"]),
    mx("Gainage", 3, 30, 0, 60, ["Fesses alignées avec le dos, ni en l'air ni creusé", "Serre le ventre et respire", "Coudes sous les épaules"], { comptage: "duree", icone: "🧘" })] },
  { nom: "Séance B — dos et arrière des jambes", exos: [
    mx("Soulevé de terre roumain", 3, 10, 40, 90, ["Dos plat du début à la fin, jamais rond", "La barre glisse le long des cuisses", "Genoux légèrement pliés : ce sont les hanches qui reculent"]),
    mx("Tractions", 3, 0, 0, 120, ["Le maximum propre à chaque série", "Pas de balancier avec les jambes, descends sans te lâcher d'un coup", "Moins de 3 ? Saute en haut et redescends en 4 secondes"], { icone: "🤸" }),
    mx("Hip thrust", 3, 10, 40, 90, ["Serviette ou mousse sous la barre", "Menton rentré, regard vers les genoux", "Serre les fesses en haut, ne creuse pas le bas du dos"]),
    mx("Rowing un bras", 3, 10, 10, 60, ["Kettlebell 10 kg ; main et genou appuyés sur le banc", "Dos plat, tire le coude vers la hanche", "Ne tourne pas le buste"], { cote: "alterne" }),
    mx("Face pull", 3, 15, 5, 60, ["Léger : c'est l'exercice qui protège l'épaule", "Tire vers le front, coudes hauts", "Tiens 1 seconde en arrière, omoplates serrées"]),
    mx("Biceps barre", 2, 10, 20, 60, ["Barre seule (20 kg)", "Coudes collés au corps, pas d'élan avec le dos", "Redescends lentement jusqu'en bas"]),
    mx("Relevés de jambes suspendu", 3, 8, 0, 60, ["Sans balancer : contrôle la descente", "Monter les genoux suffit", "Épaules actives, ne te laisse pas pendre"], { icone: "🤸" })] },
  { nom: "Séance C — athlétique (tennis)", exos: [
    mx("Goblet squat", 3, 12, 10, 60, ["Kettlebell contre la poitrine, coudes vers le bas", "Genoux dans l'axe des pieds", "Talons au sol, dos droit"], { icone: "🦵" }),
    mx("Kettlebell swing", 3, 15, 10, 60, ["La force vient des hanches, pas des bras", "Dos plat, la kettlebell passe entre les cuisses", "Elle monte à hauteur de poitrine, pas au-dessus de la tête"], { icone: "🔥" }),
    mx("Développé incliné", 3, 10, 30, 90, ["Barres de sécurité réglées", "Coudes à environ 45°", "Arrête si l'épaule droite tire"]),
    mx("Tirage horizontal", 3, 12, 20, 60, ["Dos droit, ne te balance pas d'avant en arrière", "Tire vers le nombril, omoplates serrées à la fin", "Relâche lentement"]),
    mx("Squat bulgare", 2, 8, 0, 60, ["Pied arrière posé sur le banc, pied avant assez loin", "Genou avant dans l'axe du pied", "Descends droit, sans te pencher en avant"], { cote: "alterne", icone: "🦵" }),
    mx("Pompes", 3, 0, 0, 60, ["Corps gainé, fesses alignées", "Mains sous les épaules, coudes pas trop écartés", "Arrête 2 répétitions avant l'échec"], { comptage: "toucher", icone: "💪" }),
    mx("Rotations à la poulie", 2, 12, 5, 60, ["Léger, mouvement contrôlé", "Le bassin tourne avec le buste, pas seulement les bras", "Pas de secousse en fin de rotation"], { cote: "alterne", icone: "🔥" })] },
  { nom: "Étirements", exos: [
    mx("Étirement ischios", 2, 30, 0, 15, ["Descends lentement, sans à-coup", "Genoux souples si ça tire trop", "Remonte doucement, la tête en dernier"], ETIR),
    mx("Étirement psoas", 2, 30, 0, 15, ["Genou arrière sur un tapis ou une serviette", "Buste droit : avance le bassin, ne creuse pas le bas du dos", "Tu dois sentir l'avant de la hanche"], ETIR_COTE),
    mx("Étirement quadriceps", 2, 30, 0, 15, ["Une main au mur pour l'équilibre", "Genoux proches l'un de l'autre", "Tire doucement ; arrête si le genou fait mal"], ETIR_COTE),
    mx("Étirement mollets", 2, 30, 0, 15, ["Talon arrière au sol", "Jambe arrière tendue, orteils vers le mur", "Avance le bassin lentement, sans rebond"], ETIR_COTE),
    mx("Étirement épaule", 2, 30, 0, 15, ["Épaule basse, loin de l'oreille", "Tire doucement au-dessus du coude, pas sur le coude", "Arrête si ça pince"], ETIR_COTE),
    mx("Étirement dos", 2, 30, 0, 15, ["Fesses vers les talons, bras loin devant", "Respire lentement, relâche la nuque", "Un coussin sous les fesses si les genoux tirent"], ETIR)] },
  /* (28/12/2026) un seul passage : debout d'abord, au sol à la fin */
  { nom: "10 étirements", exos: [
    mx("Étirement avant-bras", 1, 30, 0, 10, ["Bras tendu devant toi, paume vers l'avant, doigts vers le haut", "L'autre main tire doucement les doigts vers toi", "Arrête si le coude ou le poignet fait mal"], ETIR_COTE),
    mx("Étirement épaule", 1, 30, 0, 10, ["Épaule basse, loin de l'oreille", "Tire doucement au-dessus du coude, pas sur le coude", "Arrête si ça pince"], ETIR_COTE),
    mx("Étirement pectoraux", 1, 30, 0, 10, ["Avant-bras contre le rack ou un cadre de porte", "Coude à hauteur d'épaule, pas plus haut ; plus bas si l'épaule gêne", "Avance d'un petit pas et tourne le buste de l'autre côté ; arrête si ça pince"], ETIR_COTE),
    mx("Étirement mollets", 1, 30, 0, 10, ["Talon arrière au sol", "Jambe arrière tendue, orteils vers le mur", "Avance le bassin lentement, sans rebond"], ETIR_COTE),
    mx("Étirement quadriceps", 1, 30, 0, 10, ["Une main au mur pour l'équilibre", "Genoux proches l'un de l'autre", "Tire doucement ; arrête si le genou fait mal"], ETIR_COTE),
    mx("Étirement ischios", 1, 30, 0, 10, ["Descends lentement, sans à-coup", "Genoux souples si ça tire trop", "Remonte doucement, la tête en dernier"], ETIR),
    mx("Étirement adducteurs", 1, 30, 0, 10, ["Pieds bien à plat, la jambe étirée reste tendue", "Genou plié dans l'axe du pied", "Descends moins bas si le genou gêne"], ETIR_COTE),
    mx("Étirement fessiers", 1, 30, 0, 10, ["Assis, la cheville posée sur l'autre cuisse, juste au-dessus du genou", "Dos droit : penche-toi depuis les hanches", "N'appuie pas fort sur le genou"], ETIR_COTE),
    mx("Étirement psoas", 1, 30, 0, 10, ["Genou arrière sur un tapis ou une serviette", "Buste droit : avance le bassin, ne creuse pas le bas du dos", "Tu dois sentir l'avant de la hanche"], ETIR_COTE),
    mx("Étirement dos", 1, 30, 0, 10, ["Fesses vers les talons, bras loin devant", "Respire lentement, relâche la nuque", "Un coussin sous les fesses si les genoux tirent"], ETIR)] }];
/* (24/12/2026) la séance Étirements arrive une seule fois dans les séances déjà enregistrées ; si elle est supprimée, elle ne revient pas */
function muscuSeancesMaj(base) { let change = false; [["muscu-etirements", 3], ["muscu-etirements-10", 4]].forEach(([cle, i]) => { if (base.reglages[cle]) return; base.reglages[cle] = "1"; change = true; const r = base.reglages["muscu-seances"]; if (r == null || r === "") return;
    const l = muscuSeancesLire(base), e = MUSCU_SEANCES_DEPART[i]; if (!l.some(x => x.nom === e.nom)) { l.push(JSON.parse(JSON.stringify(e))); muscuSeancesEcrire(base, l); } }); return change; }
/* (25/12/2026) six exercices ajoutés UNE fois à la liste, avec leur fiche ; supprimés, ils ne reviennent pas.
   Un exercice qui existe déjà garde ses réglages : il reçoit seulement les consignes ⚠️ s'il n'en a pas. */
const MUSCU_EXOS_AJOUT = [
  mx("Rotation externe d'épaule", 2, 15, 2.5, 60, ["Très léger : c'est l'exercice qui protège l'épaule", "Coude collé au corps, plié à angle droit", "Tourne lentement vers l'extérieur ; arrête si ça pince"], { cote: "alterne", icone: "💪" }),
  mx("Mollets debout", 3, 12, 0, 60, ["Mains au mur pour l'équilibre", "Monte haut, tiens 1 seconde, redescends en 3 secondes", "Arrête si le mollet tire ou fait mal"], { icone: "🦵" }),
  mx("Fentes latérales", 2, 8, 0, 60, ["Pieds écartés, bien à plat au sol", "Recule les fesses, genou plié dans l'axe du pied", "Descends moins bas si le genou gêne"], { cote: "alterne", icone: "🦵" }),
  mx("Curl inversé barre", 2, 8, 20, 60, ["Paumes vers les cuisses au départ", "Poignets droits, coudes près du corps", "Barre seule (20 kg) ; trop lourd ? Prends 2 haltères de 5 kg"]),
  mx("Gainage latéral", 2, 20, 0, 60, ["Coude juste sous l'épaule", "Corps droit : ne laisse pas tomber les hanches", "Arrête si l'épaule d'appui fait mal, ou pose les genoux"], { comptage: "duree", cote: "alterne", icone: "🧘" }),
  mx("Extension triceps à la poulie", 3, 12, 10, 60, ["Coudes collés au corps, ils ne bougent pas", "Tends les bras jusqu'en bas, puis remonte lentement", "Dos droit, ne pousse pas avec le poids du corps"])];
/* (29/12/2026) fiches des nouveaux exercices : visibles dans 📖 Exercices, créées dans sa liste seulement quand il s'en sert.
   Matériel de l'utilisateur : barre 20 kg, haltères 5 kg, kettlebell 1 à 10 kg, poulie, banc. */
const MUSCU_FICHES = [
  mx("Développé militaire", 2, 10, 5, 90, ["Un haltère de 5 kg dans chaque main : reste léger tant que l'épaule droite gêne", "Ventre et fesses serrés, ne te penche pas en arrière", "Monte devant la tête, jamais derrière ; arrête si ça pince"]),
  mx("Tractions supination", 3, 0, 0, 120, ["Paumes vers toi, mains à largeur d'épaules", "Descends lentement, sans te lâcher d'un coup", "Pas de balancier ; arrête 1 répétition avant l'échec"], { icone: "🤸" }),
  mx("Curl marteau", 3, 10, 5, 60, ["Pouces vers le haut, comme si tu tenais un marteau", "Coudes collés au corps, pas d'élan", "Redescends lentement jusqu'en bas"]),
  mx("Flexion des poignets", 2, 15, 5, 60, ["Avant-bras posés sur les cuisses, paumes vers le haut", "Seuls les poignets bougent, lentement", "Arrête si le coude ou le poignet fait mal"]),
  mx("Tirage bras tendus", 3, 12, 10, 60, ["Bras presque tendus du début à la fin", "Tire la barre jusqu'aux cuisses avec le dos, pas avec les bras", "Dos droit ; remonte lentement, moins haut si l'épaule gêne"]),
  mx("Pont fessier", 3, 15, 0, 60, ["Pieds à plat, talons près des fesses", "Serre les fesses en haut 2 secondes", "Ne creuse pas le bas du dos"], { icone: "🦵" }),
  mx("Montées sur banc", 2, 10, 0, 60, ["Banc stable, tout le pied posé dessus", "Pousse sur la jambe du haut, sans élan de l'autre", "Genou dans l'axe du pied ; prends plus bas si le genou gêne"], { cote: "alterne", icone: "🦵" }),
  mx("Superman", 3, 10, 0, 60, ["À plat ventre, regarde le sol", "Monte bras et jambes un peu, tiens 2 secondes", "Pas d'à-coup ; arrête si le bas du dos fait mal"], { icone: "🧘" }),
  mx("Grimpeur", 3, 20, 0, 60, ["Mains sous les épaules, dos plat", "Amène un genou vers la poitrine, puis l'autre : 1 genou = 1 répétition", "Commence lentement, sans faire rebondir les fesses"], { icone: "🔥" }),
  mx("Corde à sauter", 3, 30, 0, 60, ["Petits sauts, sur l'avant du pied, genoux souples", "Les poignets tournent, pas les bras", "Commence par 30 secondes ; arrête si le mollet tire"], { comptage: "duree", icone: "🔥" }),
  mx("Échauffement au bâton", 2, 10, 0, 30, ["Manche à balai ou bâton léger, mains très écartées", "Bras tendus, des cuisses jusqu'au-dessus de la tête, lentement", "Écarte plus les mains ou monte moins haut si l'épaule pince"], { icone: "🤸" }),
  mx("Mollets assis", 3, 15, 20, 60, ["Barre seule (20 kg) sur une serviette, juste derrière les genoux", "Monte haut sur l'avant du pied, tiens 1 seconde", "Redescends en 3 secondes ; arrête si le mollet tire"], { icone: "🦵" }),
  mx("Relevés de pointes", 2, 15, 0, 45, ["Dos et fesses contre le mur, pieds à 20 cm du mur", "Talons au sol, lève l'avant des pieds, redescends lentement", "Ça chauffe devant la jambe : normal. Arrête si ça pique ou si ça tire"], { icone: "🦶" }),
  mx("Marche sur les talons", 2, 20, 0, 45, ["Avant des pieds levé, petits pas", "Reste près d'un mur pour l'équilibre", "Sol plat, pas de carrelage mouillé"], { comptage: "duree", icone: "🦶" }),
  mx("Équilibre sur une jambe", 2, 30, 0, 20, ["Près d'un mur, genou un peu plié", "Regarde un point devant toi, le pied corrige tout seul", "Trop facile ? Ferme les yeux ou pose le pied sur un coussin"], { comptage: "duree", cote: "alterne", icone: "🦶" }),
  mx("Pied contre le mur", 5, 10, 0, 10, ["Assis, le bord extérieur du pied contre un mur", "Pousse vers l'extérieur sans que le pied bouge, 10 secondes", "Pousse à moitié de ta force au début ; arrête si la cheville fait mal"], { comptage: "duree", cote: "alterne", icone: "🦶" }),
  mx("Serviette avec les orteils", 2, 10, 0, 30, ["Pied nu, talon au sol, une serviette sous les orteils", "Ramène la serviette vers toi en pliant les orteils", "Va lentement ; une crampe au pied est fréquente au début : relâche et reprends"], { cote: "alterne", icone: "🦶" }),
  mx("Mollets avec balle", 2, 12, 0, 60, ["Une balle de tennis entre les talons, mains au mur", "Serre la balle et monte lentement sur l'avant des pieds", "Redescends en 3 secondes ; arrête si le mollet tire"], { icone: "🦶" }),
  mx("Pompes déclinées", 3, 0, 0, 60, ["Pieds sur le banc, mains au sol sous les épaules", "Corps droit : ne laisse pas tomber les hanches", "Plus dur pour l'épaule que les pompes au sol ; arrête si ça pince"], { icone: "💪" }),
  mx("Étirement rotation du dos", 1, 30, 0, 10, ["Assis, dos grand, fesses collées au banc", "Tourne lentement en soufflant, la main sur l'autre cuisse aide un peu", "Pas d'à-coup ; tourne moins si le dos fait mal"], ETIR_COTE),
  mx("Étirement triceps", 1, 30, 0, 10, ["Coude vers le plafond, main derrière la nuque", "L'autre main pousse doucement le coude", "Descends moins le bras si l'épaule pince"], ETIR_COTE),
  mx("Étirement nuque", 1, 30, 0, 10, ["Penche l'oreille vers l'épaule, regard devant", "La main pose juste son poids : ne tire jamais", "L'autre épaule reste basse ; arrête si ça fourmille ou si la tête tourne"], ETIR_COTE)];
MUSCU_FICHES.push(mx("Relevé de jambes", 3, 10, 0, 90, ["Bas du dos collé au sol du début à la fin", "Si le dos se creuse : plie les genoux, ou descends moins bas", "Souffle en montant, pas d'élan ; redescends lentement sans poser les talons", "Arrête si le bas du dos fait mal"], { icone: "🦵" }));
/* 🦵 (02/01/2027) « Relevé de jambes » : ses réglages, son nom et son historique ne changent pas. Un doublon « au sol » ou « allongé » est réuni avec lui
   (séances comprises ; l'ancien nom reste dans reps.exoAvant). Sans danger à chaque ouverture. Rend vrai s'il y a eu un changement. */
function exoReunir(base, de, vers) { if (!de || !vers || de === vers) return false; let n = 0; (base.courses || []).forEach(c => (c.notes || []).forEach(x => { if (x.reps && x.reps.exo === de) { x.reps.exoAvant = de; x.reps.exo = vers; n++; } }));
  ["muscu-programme", "muscu-seances", "muscu-combos"].forEach(k => { const v = base.reglages[k]; if (typeof v !== "string" || !v.includes(JSON.stringify(de))) return; const net = (o) => Array.isArray(o) ? o.map(net).filter((x, i, l) => x !== vers || l.indexOf(x) === i) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([a, b]) => [a, net(b)])) : o === de ? vers : o; base.reglages[k] = JSON.stringify(net(JSON.parse(v))); n++; });
  const l = exosLire(base), i = l.findIndex(x => x.nom === de); if (i >= 0) { l.splice(i, 1); exosEcrire(base, l); n++; } return n > 0; }
function releveJambes(base) { const k = exoCle("Relevé de jambes"), D = [exoCle("Relevé de jambes au sol"), exoCle("Relevé de jambes allongé")], a = exosLire(base).find(e => exoCle(e.nom) === k); if (!a) return false; const noms = new Set(exosLire(base).map(e => e.nom)); paires(base.courses || []).forEach(({ n }) => { if (n.reps && n.reps.exo) noms.add(n.reps.exo); });
  let fait = false; [...noms].filter(x => D.includes(exoCle(x))).forEach(x => { fait = exoReunir(base, x, a.nom) || fait; });
  if (!base.reglages["releve-jambes-0201"]) { base.reglages["releve-jambes-0201"] = "1"; fait = true; if (!a.conseils) exoRegler(base, a.nom, { conseils: conseilsConnus(a.nom) }); } return fait; }
/* consignes ⚠️ des exercices qui n'en avaient pas : posées une seule fois, jamais à la place des siennes */
function muscuConsignes(base) { if (base.reglages["muscu-consignes-2912"]) return false; base.reglages["muscu-consignes-2912"] = "1"; exosLire(base).forEach(e => { if (e.conseils) return; const c = conseilsConnus(e.nom); if (c) exoRegler(base, e.nom, { conseils: c }); }); return true; }
/* même exercice écrit autrement : accents, pluriels et petits mots ignorés (« Curl inversé a la barre » = « Curl inversé barre ») */
function exoCle(nom) { return String(nom || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+\d+$/, "").replace(/[^a-z0-9]+/g, " ").split(" ").filter(m => m && !["a", "la", "le", "les", "l", "de", "du", "des", "d", "au", "aux", "en", "avec", "sur"].includes(m)).map(m => m.length > 3 ? m.replace(/(es|s|e)$/, "").replace(/e$/, "") : m).join(" "); }
const CONSEILS_CONNUS = { "Rowing barre": ["Dos plat, buste penché, ventre serré", "Tire la barre vers le nombril, coudes en arrière", "Redescends lentement, sans élan avec le dos"].join("\n"),
  "Pompes inclinées": ["Support stable qui ne glisse pas", "Corps droit de la tête aux talons", "Coudes pas trop écartés ; arrête si l'épaule pince"].join("\n"),
  "Squats": ["Pieds à largeur d'épaules, talons au sol", "Recule les fesses, dos droit", "Genoux dans l'axe des pieds ; descends moins bas si le genou gêne"].join("\n"),
  "Squat sumo": ["Pieds très écartés, pointes vers l'extérieur", "Genoux dans l'axe des pieds, ils ne rentrent pas", "Buste droit, descends lentement"].join("\n"),
  "Relevés de buste": ["Mains légères derrière la tête : ne tire pas sur la nuque", "Monte en soufflant, enroule le dos", "Redescends lentement, sans te laisser tomber"].join("\n") };
function conseilsConnus(nom) { const k = exoCle(nom), c = Object.keys(CONSEILS_CONNUS).find(n => exoCle(n) === k); if (c) return CONSEILS_CONNUS[c]; const x = [].concat(...MUSCU_SEANCES_DEPART.map(z => z.exos), MUSCU_EXOS_AJOUT, MUSCU_FICHES).find(e => exoCle(e.nom) === k); return x ? x.conseils : ""; }
/* (25/12/2026) une seule fois : un exercice ajouté par l'appli qui existe déjà sous un autre nom est retiré (seulement s'il n'a aucune séance) ;
   le nom, les réglages et l'historique de l'utilisateur ne changent pas. Les consignes connues vont dans les fiches qui n'en ont pas. */
function muscuDoublons(base) { if (base.reglages["muscu-doublons-2512"]) return false; base.reglages["muscu-doublons-2512"] = "1"; const faits = new Set(); paires(base.courses).forEach(({ n }) => { if (n.reps && n.reps.exo) faits.add(n.reps.exo); });
  MUSCU_EXOS_AJOUT.forEach(x => { const l = exosLire(base), a = l.find(e => e.nom === x.nom), b = l.find(e => e.nom !== x.nom && exoCle(e.nom) === exoCle(x.nom)); if (!a || !b || faits.has(a.nom)) return;
    const prog = lireListe(base.reglages["muscu-programme"]).map(n => n === a.nom ? b.nom : n).filter((n, i, t) => n !== b.nom || t.indexOf(n) === i); exoSupprimer(base, a.nom); programmeEcrire(base, prog); });
  exosLire(base).forEach(e => { if (e.conseils || e.nom === "Pompes") return; const c = conseilsConnus(e.nom); if (c) exoRegler(base, e.nom, { conseils: c }); }); return true; }
function muscuExosMaj(base) { if (base.reglages["muscu-exos-2512"]) return false; base.reglages["muscu-exos-2512"] = "1"; const avant = exosLire(base).map(x => x.nom.toLowerCase());
  MUSCU_EXOS_AJOUT.forEach(x => { if (!avant.includes(x.nom.toLowerCase()) && avant.some(n => exoCle(n) === exoCle(x.nom))) return;   // déjà là sous un autre nom
    const e = exoAjouter(base, x.nom); if (avant.includes(x.nom.toLowerCase())) { if (!e.conseils) exoRegler(base, e.nom, { conseils: x.conseils }); return; }
    exoRegler(base, e.nom, { icone: x.icone, comptage: x.comptage, cote: x.cote, series: x.series, obj: x.obj, charge: x.charge, repos: x.repos, conseils: x.conseils }); }); return true; }
function muscuSeancesLire(base) { const r = base.reglages["muscu-seances"]; if (r == null || r === "") return JSON.parse(JSON.stringify(MUSCU_SEANCES_DEPART));   // liste vide gardée vide (toutes supprimées)
  return lireListe(r).filter(x => x && typeof x.nom === "string" && Array.isArray(x.exos)); }
function muscuSeancesEcrire(base, l) { base.reglages["muscu-seances"] = JSON.stringify(l); }
function muscuSeanceCharger(base, i) { const sc = muscuSeancesLire(base)[i]; if (!sc) return null; const avant = new Set(exosLire(base).map(x => x.nom)), noms = [];
  sc.exos.forEach(x => { if (!x || !x.nom) return; const nouveau = !avant.has(x.nom), e = exoAjouter(base, x.nom); if (!e) return; noms.push(e.nom); const ch = {};
    if (nouveau) { ch.comptage = x.comptage; ch.icone = x.icone; ch.chargeType = x.chargeType; }
    if (e.nom !== "Pompes") { if (x.comptage) ch.comptage = x.comptage; if (x.cote) ch.cote = x.cote; ch.series = x.series; ch.obj = x.obj; ch.repos = x.repos; if (x.chargeType) ch.chargeType = x.chargeType; }
    if (x.conseils && !e.conseils) ch.conseils = x.conseils; exoRegler(base, e.nom, ch);
    if (e.nom !== "Pompes") exoRegler(base, e.nom, { charge: x.charge || 0 }); });
  programmeEcrire(base, noms); combosEcrire(base, sc.exos.filter(x => x && x.combo).map(x => x.nom)); base.reglages["muscu-seance-chargee"] = String(i); return sc; }
/* 🗑 (essai 69) supprimer une séance préparée ; la séance chargée suit le décalage */
function muscuSeanceSupprimer(base, i) { const l = muscuSeancesLire(base); if (!l[i]) return false; l.splice(i, 1); muscuSeancesEcrire(base, l); const c = Number(base.reglages["muscu-seance-chargee"]);
  if (base.reglages["muscu-seance-chargee"] != null) { if (c === i) delete base.reglages["muscu-seance-chargee"]; else if (c > i) base.reglages["muscu-seance-chargee"] = String(c - 1); } return true; }
/* 👻 (essai 69) une séance de l'Historique (plusieurs exercices) devient l'enchaînement de Muscu : même ordre, mêmes séries, même charge,
   repos moyen ; avec fantome = true, chaque exercice prend cette séance comme fantôme. Les réglages des Pompes ne sont pas touchés. */
function muscuDepuisLigne(base, ligne, fantome) { const L = fantRepsDe(ligne); if (!L.length) return null; const noms = [];
  L.forEach(d => { const e = exoAjouter(base, d.exo); if (!e) return; noms.push(e.nom); if (fantome) fantRepsChoisir(base, e.nom, ligne.id); if (e.nom === "Pompes") return;
    const sd = seriesDetail(d.e), reps = sd.map(x => x.n), rp = sd.map(x => x.repos).filter(x => x != null && x > 0 && x <= 600), ch = (d.e.charges || []).filter(x => x > 0);
    const champs = { series: reps.length, obj: reps.reduce((a, x) => a + x, 0), repos: rp.length && !d.e.combo ? Math.round(rp.reduce((a, x) => a + x, 0) / rp.length / 15) * 15 : e.repos };
    if (d.e.chargeType && CHARGE_TYPES.includes(d.e.chargeType)) champs.chargeType = d.e.chargeType; if (d.e.reglage && EXO_COMPTAGES[d.e.reglage.comptage]) champs.comptage = d.e.reglage.comptage;
    exoRegler(base, e.nom, champs); exoRegler(base, e.nom, { charge: ch.length ? ch[ch.length - 1] : (Number(d.e.charge) || 0) }); });
  if (!noms.length) return null; programmeEcrire(base, noms); combosEcrire(base, L.filter((d, i) => d.e.combo && L[i + 1] && d.e.combo.includes(L[i + 1].exo)).map(d => d.exo)); delete base.reglages["muscu-seance-chargee"]; return noms; }
/* 💾 l'enchaînement actuel (avec les réglages de chaque fiche) est gardé dans la séance i (ou une nouvelle si i < 0) */
function muscuSeanceGarder(base, i, nom) { const l = muscuSeancesLire(base), ex = exosLire(base);
  const exos = programmeLire(base).map(n => { const e = ex.find(x => x.nom === n); return { nom: e.nom, series: e.series, obj: e.obj, charge: e.charge, repos: e.repos, comptage: e.comptage, chargeType: e.chargeType, cote: e.cote, icone: e.icone, conseils: e.conseils }; }); { const cb = combosLire(base); exos.forEach((x, k) => { if (k < exos.length - 1 && cb.includes(x.nom)) x.combo = true; }); }
  if (!exos.length) return null; if (i >= 0 && l[i]) l[i].exos = exos; else { l.push({ nom: String(nom || "Ma séance " + (l.length + 1)).trim().slice(0, 40), exos }); i = l.length - 1; }
  muscuSeancesEcrire(base, l); base.reglages["muscu-seance-chargee"] = String(i); return l[i]; }
/* ===== 📖 Mes exercices et 🥇 podium (28/12/2026) ===== */
/* muscles de chaque exercice qui a un avatar : [texte, mots pour la recherche] (les mêmes que avatar/avatar.js, vérifié par test) */
const EXO_MUSCLES = {
  "Squat barre": ["Quadriceps et fessiers", "quadriceps fessiers"],
  "Développé couché": ["Pectoraux, triceps et épaules", "pectoraux triceps épaules"],
  "Tirage vertical": ["Grand dorsal et biceps", "dorsaux biceps"],
  "Fentes haltères": ["Quadriceps et fessiers", "quadriceps fessiers"],
  "Élévations latérales": ["Épaules", "épaules"],
  "Gainage": ["Abdominaux et obliques", "abdominaux obliques"],
  "Biceps barre": ["Biceps et brachial", "biceps brachial"],
  "Soulevé de terre roumain": ["Ischio-jambiers, fessiers et bas du dos", "ischios fessiers lombaires"],
  "Tractions": ["Grand dorsal et biceps", "dorsaux biceps"],
  "Hip thrust": ["Fessiers et ischio-jambiers", "fessiers ischios"],
  "Rowing un bras": ["Grand dorsal, trapèzes et biceps", "dorsaux trapèzes biceps"],
  "Face pull": ["Arrière des épaules et trapèzes", "épaules trapèzes rotateurs"],
  "Relevés de jambes suspendu": ["Abdominaux et psoas", "abdominaux psoas"],
  "Goblet squat": ["Quadriceps et fessiers", "quadriceps fessiers"],
  "Kettlebell swing": ["Fessiers, ischio-jambiers et bas du dos", "fessiers ischios lombaires"],
  "Développé incliné": ["Haut des pectoraux, épaules et triceps", "pectoraux épaules triceps"],
  "Tirage horizontal": ["Grand dorsal, trapèzes et biceps", "dorsaux trapèzes biceps"],
  "Squat bulgare": ["Quadriceps et fessiers", "quadriceps fessiers"],
  "Pompes": ["Pectoraux, triceps et épaules", "pectoraux triceps épaules"],
  "Rotations à la poulie": ["Obliques et abdominaux", "obliques abdominaux"],
  "Pompes inclinées": ["Pectoraux, triceps et épaules", "pectoraux triceps épaules"],
  "Squats": ["Quadriceps et fessiers", "quadriceps fessiers"],
  "Squat sumo": ["Adducteurs, fessiers et quadriceps", "adducteurs fessiers quadriceps"],
  "Relevés de buste": ["Abdominaux", "abdominaux obliques"],
  "Rowing barre": ["Grand dorsal, trapèzes et biceps", "dorsaux trapèzes biceps"],
  "Rotation externe d'épaule": ["Coiffe des rotateurs (arrière de l’épaule)", "rotateurs"],
  "Mollets debout": ["Mollets", "mollets"],
  "Fentes latérales": ["Quadriceps, fessiers et adducteurs", "quadriceps fessiers adducteurs"],
  "Curl inversé barre": ["Dessus de l’avant-bras et brachial", "avant-bras brachial"],
  "Gainage latéral": ["Obliques et abdominaux", "obliques abdominaux"],
  "Extension triceps à la poulie": ["Triceps", "triceps"],
  "Étirement ischios": ["Arrière des cuisses et mollets", "ischios mollets"],
  "Étirement psoas": ["Avant de la hanche et de la cuisse, jambe arrière", "psoas quadriceps"],
  "Étirement quadriceps": ["Avant de la cuisse", "quadriceps"],
  "Étirement mollets": ["Mollets, jambe arrière", "mollets"],
  "Étirement épaule": ["Arrière de l’épaule", "épaules rotateurs"],
  "Étirement dos": ["Grand dorsal et bas du dos", "dorsaux lombaires"],
  "Étirement avant-bras": ["Avant-bras, côté paume", "avant-bras"],
  "Étirement pectoraux": ["Pectoraux et avant de l’épaule", "pectoraux"],
  "Étirement fessiers": ["Fessiers, jambe croisée", "fessiers"],
  "Étirement adducteurs": ["Adducteurs, jambe tendue", "adducteurs"],
  "Pompes déclinées": ["Haut des pectoraux, épaules et triceps", "pectoraux épaules triceps"],
  "Développé militaire": ["Épaules et triceps", "épaules triceps trapèzes"],
  "Tractions supination": ["Grand dorsal et biceps", "dorsaux biceps"],
  "Curl marteau": ["Brachial, biceps et avant-bras", "brachial biceps avant-bras"],
  "Flexion des poignets": ["Avant-bras, côté paume", "avant-bras"],
  "Tirage bras tendus": ["Grand dorsal et longue portion du triceps", "dorsaux triceps"],
  "Pont fessier": ["Fessiers et ischio-jambiers", "fessiers ischios"],
  "Montées sur banc": ["Quadriceps et fessiers", "quadriceps fessiers"],
  "Superman": ["Bas du dos, fessiers et trapèzes", "lombaires fessiers trapèzes"],
  "Grimpeur": ["Abdominaux, psoas et épaules", "abdominaux psoas épaules"],
  "Corde à sauter": ["Mollets et avant-bras", "mollets avant-bras"],
  "Échauffement au bâton": ["Épaules, coiffe et pectoraux (mobilité)", "épaules rotateurs pectoraux"],
  "Mollets assis": ["Mollets, surtout le soléaire", "mollets"],
  "Étirement rotation du dos": ["Obliques et bas du dos", "obliques lombaires"],
  "Étirement triceps": ["Triceps, bras levé", "triceps"],
  "Étirement nuque": ["Trapèze supérieur et côté du cou", "trapèzes cou"],
  "Relevés de pointes": ["Jambier antérieur (devant de la jambe)", "jambier"],
  "Marche sur les talons": ["Jambier antérieur (devant de la jambe)", "jambier"],
  "Équilibre sur une jambe": ["Péroniers et muscles de la cheville", "jambier"],
  "Pied contre le mur": ["Péroniers (côté extérieur de la jambe)", "jambier"],
  "Serviette avec les orteils": ["Voûte du pied et muscles profonds de la jambe", "jambier"],
  "Mollets avec balle": ["Mollets et muscles profonds de la jambe", "mollets jambier"],
  "Relevé de jambes": ["Abdominaux (surtout le bas) et psoas ; les quadriceps aident", "abdominaux psoas quadriceps"] };
const EXO_AUTRES = { "Squat goblet": "Goblet squat", "Fentes": "Fentes haltères", "Planche": "Gainage", "Rowing buste penché": "Rowing barre", "Rowing haltère": "Rowing un bras", "Relevé de jambes au sol": "Relevé de jambes", "Relevé de jambes allongé": "Relevé de jambes", "Mollets": "Mollets debout", "Extension triceps": "Extension triceps à la poulie", "Curl inversé": "Curl inversé barre", "Rotation externe": "Rotation externe d'épaule", "Planche latérale": "Gainage latéral" };
/* le nom de l'avatar qui montre cet exercice, "" s'il n'y en a pas */
function exoAvatar(nom) { const k = exoCle(nom); if (!k) return ""; const a = Object.keys(EXO_MUSCLES).find(x => exoCle(x) === k); if (a) return a; const b = Object.keys(EXO_AUTRES).find(x => exoCle(x) === k); return b ? EXO_AUTRES[b] : ""; }
/* tout ce qu'on peut voir sans lancer de séance : ses exercices, puis ceux de l'appli pas encore dans sa liste, puis ceux seulement faits */
function exosCatalogue(base) { const l = [], vus = new Set(), couverts = new Set(), M = Object.keys(EXO_MUSCLES), plus = (nom, icone, aLui) => { const k = exoCle(nom); if (!nom || vus.has(k) || (aLui === false && couverts.has(k))) return; vus.add(k); const a = exoAvatar(nom), m = a ? EXO_MUSCLES[a] : ["", ""]; if (a) couverts.add(exoCle(a)); l.push({ nom, icone: icone || "🏋️", aLui, etir: /^[ée]tirement/i.test(nom), muscles: m[0], tags: m[1] }); };
  exosLire(base).forEach(e => plus(e.nom, e.icone, true)); M.forEach(n => plus(n, /^[ée]tirement/i.test(n) ? "🧘" : "🏋️", false)); paires(base.courses).forEach(({ n }) => { if (n.reps && n.reps.exo) plus(n.reps.exo, ""); }); return l; }
function exosChercher(l, filtre, q) { const p = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), mots = p(q || "").split(/\s+/).filter(Boolean); return l.filter(x => (!filtre || x.etir === (filtre === "e")) && mots.every(m => p(x.nom + " " + x.muscles + " " + x.tags).includes(m))); }
/* 🔎 (02/01/2027) chercher par muscle : mots qu'on tape → groupes de EXO_MUSCLES. Accents, majuscules et pluriels ignorés ; 3 lettres suffisent. */
const CHERCHE_MUSCLES = [["abdominaux", "abdos abdominaux abdominal ventre", "abdominaux obliques"], ["pectoraux", "pecs pectoraux pectoral poitrine", "pectoraux"], ["dos", "dos dorsaux dorsal", "dorsaux trapèzes lombaires"], ["épaules", "épaules deltoïdes", "épaules rotateurs"], ["biceps", "biceps", "biceps"], ["triceps", "triceps", "triceps"], ["avant-bras", "avant-bras poignets", "avant-bras"], ["bras", "bras", "biceps triceps avant-bras"],
  ["fessiers", "fessiers fesses", "fessiers"], ["cuisses", "cuisses", "quadriceps ischios adducteurs"], ["quadriceps", "quadriceps quads", "quadriceps"], ["ischios", "ischios ischio-jambiers", "ischios"], ["adducteurs", "adducteurs", "adducteurs"], ["mollets", "mollets", "mollets"], ["jambes", "jambes", "quadriceps ischios fessiers mollets adducteurs jambier"], ["obliques", "obliques", "obliques"], ["lombaires", "lombaires", "lombaires"], ["trapèzes", "trapèzes", "trapèzes"], ["psoas", "psoas", "psoas"], ["cou", "nuque", "cou"]];
const chercheNet = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), chercheMot = (m) => m.length > 3 ? m.replace(/[sx]$/, "") : m;
function exosMuscle(q) { const k = chercheNet(q).split(" ").filter(m => !["le", "la", "les", "l", "des", "du", "exercice", "exercices", "muscle", "muscles"].includes(m)).map(chercheMot).join(" "); if (k.length < 3) return null; const M = CHERCHE_MUSCLES.map(x => ({ nom: x[0], cles: x[2].split(" "), mots: x[1].split(" ").map(w => chercheNet(w).split(" ").map(chercheMot).join(" ")) })); return M.find(x => x.mots.includes(k)) || M.find(x => x.mots.some(w => w.startsWith(k))) || null; }
/* rend {muscle, groupes: [{nom, l}]} : habitués (3 fois ou plus, dont une depuis 60 jours), déjà faits, jamais faits. Dans chaque groupe : ceux qui visent surtout le muscle, puis ceux où il aide, puis le plus fait. x.n = nombre de fois, x.der = dernière date */
function exosGroupes(l, filtre, q, maintenant) { const now = maintenant || Date.now(), mu = exosMuscle(q), mots = chercheNet(q).split(" ").filter(Boolean).map(chercheMot), R = l.filter(x => !filtre || x.etir === (filtre === "e")).map(x => { const t = (x.tags || "").split(" "), i = mu ? t.findIndex(k => mu.cles.includes(k)) : -1, txt = chercheNet(mu ? x.nom : x.nom + " " + x.muscles + " " + x.tags); return Object.assign({}, x, { rang: i === 0 ? 0 : i > 0 ? 1 : mots.every(m => txt.includes(m)) ? 2 : 9 }); }).filter(x => x.rang < 9);
  R.sort((a, b) => (mu ? a.rang - b.rang || a.etir - b.etir : 0) || (b.n || 0) - (a.n || 0) || a.nom.localeCompare(b.nom, "fr")); const g = (x) => x.n >= 3 && now - x.der < 60 * 864e5 ? 0 : x.n > 0 ? 1 : 2;
  return { muscle: mu, n: R.length, groupes: ["⭐ Mes habitués", "✅ Déjà faits", "🆕 Jamais faits"].map((nom, i) => ({ nom, l: R.filter(x => g(x) === i) })).filter(x => x.l.length) }; }
/* l'exercice est dans sa liste, sinon il est créé avec la fiche de l'appli (séries, repos, consignes). Rend la fiche. */
function exoPreparer(base, nom) { const k = exoCle(nom), deja = exosLire(base).find(e => e.nom === nom) || exosLire(base).find(e => exoCle(e.nom) === k); if (deja) return deja; const m = [].concat(...MUSCU_SEANCES_DEPART.map(s => s.exos), MUSCU_EXOS_AJOUT, MUSCU_FICHES).filter(e => exoCle(e.nom) === k).pop(), e = exoAjouter(base, nom); if (!e) return null;
  const c = conseilsConnus(nom); if (m) exoRegler(base, e.nom, { icone: m.icone, comptage: m.comptage, cote: m.cote, series: m.series, obj: m.obj, repos: m.repos, conseils: m.conseils }); else if (c) exoRegler(base, e.nom, { conseils: c }); if (m) exoRegler(base, e.nom, { charge: m.charge || 0 }); return exosLire(base).find(x => x.nom === e.nom); }
/* ===== 🧍 Les muscles, partie par partie (29/12/2026). cle = groupe de l'avatar (mots de EXO_MUSCLES) ; parts = noms dans avatar/corps.bin ;
   haut et bas des pectoraux et des abdominaux : coupés dans avatar.js (COUPES) ; exos = exercices qui visent plus cette partie ; ecart : la différence entre les parties est-elle nette ? ===== */
const MUSCLES = [
  { nom: "Pectoraux", cles: ["pectoraux"], role: "Poussent les bras devant toi.", ecart: "Différence moyenne : l'angle du banc change un peu la zone qui travaille le plus.", parties: [
    { nom: "Haut", parts: ["Pectoraux du haut"], role: "sous la clavicule ; monte le bras devant", exos: ["Développé incliné", "Pompes déclinées"] },
    { nom: "Milieu et bas", parts: ["Pectoraux milieu et bas"], role: "ferme les bras devant la poitrine", exos: ["Développé couché", "Pompes", "Pompes inclinées"] },
    { nom: "Petit pectoral", parts: ["Petit pectoral"], cache: "sous le grand pectoral", role: "tire l'épaule vers l'avant et le bas", exos: ["Étirement pectoraux"] }] },
  { nom: "Épaules (deltoïde)", cles: ["épaules"], role: "Lèvent le bras dans tous les sens.", ecart: "Différence nette : chaque partie a ses exercices.", parties: [
    { nom: "Avant", parts: ["Deltoïde antérieur"], role: "lève le bras devant ; travaille déjà dans les pompes et les développés", exos: ["Développé militaire", "Développé incliné", "Pompes déclinées"] },
    { nom: "Côté", parts: ["Deltoïde externe"], role: "lève le bras sur le côté", exos: ["Élévations latérales", "Développé militaire"] },
    { nom: "Arrière", parts: ["Deltoïde postérieur"], role: "tire le bras vers l'arrière ; souvent oublié", exos: ["Face pull", "Rowing barre", "Tirage horizontal"] }] },
  { nom: "Coiffe de l'épaule", cles: ["rotateurs"], role: "Petits muscles qui tiennent l'épaule en place. Toujours léger.", ecart: "Différence nette entre tourner vers l'extérieur et vers l'intérieur.", parties: [
    { nom: "Infra-épineux et petit rond", parts: ["Infra-épineux", "Petit rond"], role: "tournent le bras vers l'extérieur ; freinent le bras après un service", exos: ["Rotation externe d'épaule", "Face pull"] },
    { nom: "Supra-épineux", parts: ["Supra-épineux"], cache: "sous le trapèze", role: "aide à lever le bras sur le côté", exos: ["Élévations latérales"] },
    { nom: "Sous-scapulaire", parts: ["Sous-scapulaire"], cache: "entre l'omoplate et les côtes", role: "tourne le bras vers l'intérieur", exos: [] }] },
  { nom: "Biceps et brachial", cles: ["biceps", "brachial"], role: "Plient le coude.", ecart: "Entre les deux portions du biceps : petite différence. Entre le biceps et le brachial : plus nette, selon la position de la main.", parties: [
    { nom: "Longue portion", parts: ["Biceps (longue portion)"], role: "côté extérieur du bras", exos: ["Biceps barre", "Curl marteau"] },
    { nom: "Courte portion", parts: ["Biceps (courte portion)"], role: "côté intérieur du bras", exos: ["Biceps barre", "Tractions supination"] },
    { nom: "Brachial", parts: ["Brachial antérieur"], role: "sous le biceps ; il travaille plus quand la paume n'est pas vers le haut", exos: ["Curl marteau", "Curl inversé barre"] },
    { nom: "Coraco-brachial", parts: ["Coraco-brachial"], role: "ramène le bras vers le corps", exos: [] }] },
  { nom: "Triceps", cles: ["triceps"], role: "Tend le coude. C'est le plus gros muscle du bras.", ecart: "Différence moyenne : la longue portion passe aussi derrière l'épaule, donc la position du bras compte.", parties: [
    { nom: "Longue portion", parts: ["Triceps (longue portion)"], role: "à l'arrière, côté intérieur ; tire aussi le bras vers l'arrière", exos: ["Tirage bras tendus", "Extension triceps à la poulie", "Étirement triceps"] },
    { nom: "Vaste externe", parts: ["Triceps (vaste externe)"], role: "à l'arrière, côté extérieur", exos: ["Extension triceps à la poulie", "Développé couché", "Pompes"] },
    { nom: "Vaste interne", parts: ["Triceps (vaste interne)", "Anconé"], role: "en profondeur, près du coude", exos: ["Extension triceps à la poulie"] }] },
  { nom: "Avant-bras", cles: ["avant-bras"], role: "Serrent la main et bougent le poignet : raquette, outils, barre.", ecart: "Différence nette entre le dessous et le dessus.", parties: [
    { nom: "Fléchisseurs (dessous)", parts: ["Fléchisseurs de l’avant-bras", "Rond pronateur"], role: "ferment la main, plient le poignet", exos: ["Flexion des poignets", "Étirement avant-bras"] },
    { nom: "Extenseurs (dessus)", parts: ["Extenseurs de l’avant-bras", "Court supinateur"], role: "relèvent le poignet ; très sollicités au revers", exos: ["Curl inversé barre"] },
    { nom: "Long supinateur", parts: ["Long supinateur"], role: "côté du pouce ; plie le coude", exos: ["Curl marteau", "Curl inversé barre"] }] },
  { nom: "Abdominaux", cles: ["abdominaux"], role: "Enroulent le buste et tiennent le bassin.", ecart: "Petite différence : le muscle travaille toujours en entier.", parties: [
    { nom: "Abdos du haut", parts: ["Abdominaux du haut"], role: "rapproche les côtes du bassin", exos: ["Relevés de buste"] },
    { nom: "Abdos du bas", parts: ["Abdominaux du bas"], role: "rapproche le bassin des côtes", exos: ["Relevé de jambes", "Relevés de jambes suspendu", "Grimpeur"] }] },
  { nom: "Obliques", cles: ["obliques"], role: "Tournent et penchent le buste : coup droit, revers, service.", ecart: "", parties: [
    { nom: "Grand oblique", parts: ["Grand oblique"], role: "sur les côtés du ventre", exos: ["Rotations à la poulie", "Gainage latéral"] }] },
  { nom: "Grand dorsal", cles: ["dorsaux"], role: "Tire les bras vers le bas et vers l'arrière.", ecart: "Petite différence entre tirer vers le bas et tirer vers soi.", parties: [
    { nom: "Grand dorsal", parts: ["Grand dorsal"], role: "la largeur du dos", exos: ["Tractions", "Tirage vertical", "Tirage bras tendus"] },
    { nom: "Grand rond", parts: ["Grand rond"], role: "aide le grand dorsal, près de l'aisselle", exos: ["Tirage bras tendus", "Rowing un bras"] }] },
  { nom: "Trapèzes et rhomboïdes", cles: ["trapèzes"], role: "Bougent et tiennent les omoplates.", ecart: "Différence nette entre le haut et le reste.", parties: [
    { nom: "Trapèze supérieur", parts: ["Trapèze supérieur", "Élévateur de la scapula"], role: "monte l'épaule ; se tend vite quand on porte lourd", exos: ["Développé militaire", "Étirement nuque"] },
    { nom: "Trapèze moyen et rhomboïdes", parts: ["Trapèze moyen", "Rhomboïdes"], role: "serrent les omoplates", exos: ["Tirage horizontal", "Rowing barre", "Face pull"] },
    { nom: "Trapèze inférieur", parts: ["Trapèze inférieur"], role: "baisse l'omoplate ; protège l'épaule", exos: ["Face pull", "Superman"] }] },
  { nom: "Grand dentelé et côtes", cles: ["dentelé"], role: "Colle l'omoplate contre les côtes.", ecart: "", parties: [
    { nom: "Grand dentelé", parts: ["Grand dentelé"], role: "avance l'épaule en fin de poussée", exos: ["Pompes", "Développé militaire"] },
    { nom: "Intercostaux", parts: ["Intercostaux"], role: "servent à respirer", exos: [] }] },
  { nom: "Bas du dos", cles: ["lombaires"], role: "Tient le dos droit, surtout quand tu portes.", ecart: "", parties: [
    { nom: "Érecteurs du dos", parts: ["Érecteurs du dos"], role: "redressent le dos", exos: ["Soulevé de terre roumain", "Superman"] }] },
  { nom: "Cou", cles: ["cou"], role: "Tient et tourne la tête.", ecart: "", parties: [
    { nom: "Avant et côtés", parts: ["Sterno-cléido-mastoïdien", "Scalènes", "Sterno-hyoïdien"], role: "tournent et penchent la tête", exos: ["Étirement nuque"] },
    { nom: "Arrière", parts: ["Splénius"], role: "redresse la tête", exos: ["Étirement nuque"] }] },
  { nom: "Quadriceps", cles: ["quadriceps"], role: "Tend le genou.", ecart: "Petite différence entre les trois vastes : ils travaillent ensemble. Le droit antérieur est à part, car il plie aussi la hanche.", parties: [
    { nom: "Droit antérieur", parts: ["Quadriceps (droit antérieur)"], role: "au milieu ; tend le genou et lève la cuisse", exos: ["Relevés de jambes suspendu", "Étirement quadriceps"] },
    { nom: "Vaste externe", parts: ["Quadriceps (vaste externe)"], role: "côté extérieur", exos: ["Squat barre", "Fentes haltères"] },
    { nom: "Vaste interne", parts: ["Quadriceps (vaste interne)"], role: "côté intérieur, au-dessus du genou", exos: ["Squat barre", "Montées sur banc"] },
    { nom: "Crural", parts: ["Quadriceps (crural)"], cache: "sous le droit antérieur", role: "en profondeur", exos: ["Squat barre"] }] },
  { nom: "Psoas", cles: ["psoas"], role: "Lève la cuisse : course, montée d'escalier.", ecart: "", parties: [
    { nom: "Psoas-iliaque", parts: ["Psoas-iliaque"], role: "du bas du dos au haut de la cuisse", exos: ["Relevés de jambes suspendu", "Grimpeur", "Étirement psoas"] }] },
  { nom: "Adducteurs", cles: ["adducteurs"], role: "Ramènent la jambe vers l'autre. Importants dans les déplacements de côté.", ecart: "Petite différence.", parties: [
    { nom: "Adducteurs", parts: ["Petit adducteur", "Moyen adducteur", "Grand adducteur", "Pectiné"], role: "l'intérieur de la cuisse", exos: ["Squat sumo", "Fentes latérales", "Étirement adducteurs"] },
    { nom: "Droit interne", parts: ["Droit interne"], role: "le long bord intérieur, jusqu'au genou", exos: ["Fentes latérales", "Étirement adducteurs"] }] },
  { nom: "Couturier et côté de la cuisse", cles: ["couturier"], role: "Guident la hanche et le genou.", ecart: "", parties: [
    { nom: "Couturier", parts: ["Couturier"], role: "traverse la cuisse ; plie la hanche et le genou", exos: ["Montées sur banc"] },
    { nom: "Tenseur et bande du côté", parts: ["Tenseur du fascia lata", "Bandelette ilio-tibiale"], role: "tiennent le bassin quand tu es sur une jambe", exos: ["Gainage latéral", "Fentes latérales"] }] },
  { nom: "Fessiers", cles: ["fessiers"], role: "Poussent la hanche vers l'avant et tiennent le bassin.", ecart: "Différence nette entre le grand et le moyen fessier.", parties: [
    { nom: "Grand fessier", parts: ["Grand fessier"], role: "la puissance : sauter, courir, se relever", exos: ["Hip thrust", "Pont fessier", "Montées sur banc"] },
    { nom: "Moyen et petit fessiers", parts: ["Moyen fessier", "Petit fessier"], role: "tiennent le bassin sur une jambe", exos: ["Squat bulgare", "Montées sur banc", "Gainage latéral"] },
    { nom: "Rotateurs de hanche", parts: ["Rotateurs de hanche"], cache: "sous le grand fessier", role: "tournent la cuisse vers l'extérieur", exos: ["Étirement fessiers"] }] },
  { nom: "Ischio-jambiers", cles: ["ischios"], role: "Plient le genou et tirent la cuisse vers l'arrière. Ils freinent la jambe quand tu cours.", ecart: "Petite différence entre les trois.", parties: [
    { nom: "Biceps fémoral", parts: ["Ischio-jambiers (biceps fémoral)"], role: "côté extérieur", exos: ["Soulevé de terre roumain", "Hip thrust"] },
    { nom: "Demi-tendineux", parts: ["Ischio-jambiers (demi-tendineux)"], role: "côté intérieur, dessus", exos: ["Soulevé de terre roumain"] },
    { nom: "Demi-membraneux", parts: ["Ischio-jambiers (demi-membraneux)"], role: "côté intérieur, dessous", exos: ["Soulevé de terre roumain", "Étirement ischios"] }] },
  { nom: "Mollets", cles: ["mollets"], role: "Poussent le pied : marcher, courir, sauter.", ecart: "Différence nette : jambe tendue pour les jumeaux, genou plié pour le soléaire.", parties: [
    { nom: "Jumeaux", parts: ["Jumeau interne", "Jumeau externe", "Plantaire grêle"], role: "le haut du mollet ; travaillent jambe tendue", exos: ["Mollets debout", "Corde à sauter", "Étirement mollets"] },
    { nom: "Soléaire", parts: ["Soléaire"], role: "sous les jumeaux ; travaille même genou plié, important en footing", exos: ["Mollets assis"] },
    { nom: "Tendon d'Achille", parts: ["Tendon d’Achille"], role: "relie le mollet au talon ; charge-le petit à petit", exos: ["Mollets debout", "Étirement mollets"] }] },
  { nom: "Devant et côtés de la jambe", cles: ["jambier"], role: "Relèvent le pied et tiennent la cheville.", ecart: "Différence nette : chaque partie a ses exercices.", parties: [
    { nom: "Jambier antérieur", parts: ["Jambier antérieur", "Extenseurs des orteils"], role: "relève le pied", exos: ["Relevés de pointes", "Marche sur les talons"] },
    { nom: "Péroniers", parts: ["Péroniers"], role: "côté extérieur ; protègent des entorses", exos: ["Équilibre sur une jambe", "Pied contre le mur"] },
    { nom: "Profonds", parts: ["Jambier postérieur", "Fléchisseurs des orteils"], cache: "sous le mollet", role: "tiennent la voûte du pied", exos: ["Serviette avec les orteils", "Mollets avec balle"] }] }];
/* le muscle touché sur l'avatar → {i: numéro dans MUSCLES, j: numéro de la partie} ou null */
function muscleDe(part) { for (let i = 0; i < MUSCLES.length; i++) { const j = MUSCLES[i].parties.findIndex(p => p.parts.includes(part)); if (j >= 0) return { i, j }; } return null; }
/* les exercices d'un muscle : surtout (muscle principal), aussi (il aide), etir ; partie = ceux qui visent plus la partie j */
function muscleExos(base, i, j) { const m = MUSCLES[i], C = exosCatalogue(base), mots = (x) => x.tags.split(" "), R = { partie: [], surtout: [], aussi: [], etir: [] }; if (!m) return R; const p = j != null && m.parties[j], v = new Set(p ? p.exos.map(exoCle) : []);
  C.forEach(x => { const k = exoCle(x.nom), t = mots(x), n = t.findIndex(q => m.cles.includes(q)); if (v.has(k)) R.partie.push(x); else if (n < 0) return; else if (x.etir) R.etir.push(x); else (n === 0 ? R.surtout : R.aussi).push(x); });
  if (p) R.partie.sort((a, b) => p.exos.findIndex(q => exoCle(q) === exoCle(a.nom)) - p.exos.findIndex(q => exoCle(q) === exoCle(b.nom))); return R; }
/* ===== 🎨 Ma forme (29/12/2026) : chaque muscle selon les 4 dernières semaines. repos = travaillé fort < 48 h (petite dose < 24 h) ou douleur en cours ; pret = travaillé il y a moins de 7 jours ; travail = rien depuis 7 jours.
   Dose = séries (1 pour le muscle principal, ½ pour ceux qui aident). Sport : 10 minutes = 1 série, 6 au plus. 48 h est un repère courant, pas une mesure. ===== */
const FORME_SPORTS = { footing: { mollets: 1, quadriceps: 1, ischios: 1, fessiers: 0.5, psoas: 0.5, jambier: 0.5 }, salon: { mollets: 1, quadriceps: 1, ischios: 1, fessiers: 0.5, psoas: 0.5, jambier: 0.5 }, tennis: { épaules: 1, rotateurs: 1, "avant-bras": 1, obliques: 1, quadriceps: 1, mollets: 1, fessiers: 0.5, adducteurs: 0.5, pectoraux: 0.3 }, velo: { quadriceps: 1, fessiers: 1, ischios: 0.5, mollets: 0.5 }, ht: { quadriceps: 1, fessiers: 1, ischios: 0.5, mollets: 0.5 }, marche: { mollets: 0.3, quadriceps: 0.2 } };
const FORME_DOULEURS = [[/[ée]paule/i, ["épaules", "rotateurs"]], [/genou/i, ["quadriceps"]], [/dos|lomb/i, ["lombaires"]], [/poignet|coude|avant-bras/i, ["avant-bras"]], [/cheville|pied/i, ["mollets", "jambier"]], [/mollet|achille/i, ["mollets"]], [/cuisse/i, ["quadriceps", "ischios"]], [/hanche|fesse/i, ["fessiers", "psoas"]], [/\bcou\b|nuque/i, ["cou", "trapèzes"]]];
const FORME_MOTS = { repos: ["Il se répare. Laisse-le tranquille aujourd'hui.", "Bien travaillé ! C'est au repos qu'il devient plus fort.", "Patience : il revient bientôt, plus solide."], pret: ["Il est prêt. C'est le bon moment !", "Feu vert : tu peux y retourner.", "Il a récupéré. Remets-lui une dose."], travail: ["On l'a oublié ! 3 séries suffisent pour le réveiller.", "Il t'attend. Commence léger, il va répondre.", "C'est lui la priorité. Un petit effort, et c'est relancé."], douleur: ["Prudence : une douleur est en cours. On ne force pas."] };
function formeMuscles(base, sante, maintenant, encours) { const now = maintenant || Date.now(), lim = now - 28 * 864e5, E = MUSCLES.map(() => ({})), suivis = new Set([].concat(...Object.values(FORME_SPORTS).map(Object.keys)));
  const plus = (t, poids, dose, quoi) => { if (!(t > lim && t <= now)) return; MUSCLES.forEach((m, i) => { const p = Math.max(0, ...m.cles.map(k => poids[k] || 0)); if (!p) return; const j = isoJour(t), e = E[i][j] = E[i][j] || { t: 0, dose: 0, quoi: [] }; e.t = Math.max(e.t, t); e.dose += p * dose; if (!e.quoi.includes(quoi)) e.quoi.push(quoi); }); };
  exosCatalogue(base).forEach(x => { if (x.etir || !x.tags) return; const P = {}; x.tags.split(" ").forEach((k, n) => { P[k] = n ? 0.5 : 1; suivis.add(k); }); exoFois(base, x.nom).forEach(f => plus(f.t, P, f.reps.filter(n => n > 0).length, x.nom)); });
  lignesHistorique(base).forEach(l => { const P = FORME_SPORTS[l.act]; if (P && l.duree >= 300) plus(l.t, P, Math.min(6, l.duree / 600), actNom(l.act)); });
  /* la séance en cours compte déjà */
  if (encours && Array.isArray(encours.blocs)) encours.blocs.forEach(b => { const a = exoAvatar(b.exo), n = b.series.length; if (!a || !n || /^[ée]tirement/i.test(b.exo)) return; const P = {}; EXO_MUSCLES[a][1].split(" ").forEach((k, q) => { P[k] = q ? 0.5 : 1; }); plus(now, P, n, b.exo); });
  const D = douleursActives(sante).filter(d => !(d.dernier && Number(d.dernier.niveau) === 0));
  return MUSCLES.map((m, i) => { const L = Object.values(E[i]).filter(e => e.dose >= 0.5).sort((a, b) => b.t - a.t), der = L[0], fin = Math.max(0, ...L.map(e => e.t + (e.dose >= 3 ? 48 : 24) * 36e5)), d = D.find(x => FORME_DOULEURS.some(z => z[0].test(x.zone || "") && z[1].some(k => m.cles.includes(k)))), suivi = m.cles.some(k => suivis.has(k));
    const jours = der ? Math.round((Date.parse(isoJour(now)) - Date.parse(isoJour(der.t))) / 864e5) : null, etat = d ? "repos" : !suivi ? "" : fin > now ? "repos" : der && jours < 7 ? "pret" : "travail", l = FORME_MOTS[d ? "douleur" : etat] || [""];
    return { i, nom: m.nom, cles: m.cles, etat, douleur: d ? d.zone + (d.dernier && d.dernier.niveau != null ? " " + d.dernier.niveau + "/10" : "") : "", jours, quoi: der ? der.quoi.slice(0, 3) : [], reste: !d && fin > now ? Math.max(1, Math.round((fin - now) / 36e5)) : 0, mot: l[(i + Math.floor(now / 864e5)) % l.length] }; }); }
/* les exercices d'une couleur, selon leur muscle principal : [{x, p (état du muscle), gene: [muscles au repos qui aident]}].
   repos = à éviter aujourd'hui, le plus long repos d'abord ; travail = les plus oubliés d'abord ; pret et travail : jamais sur un muscle douloureux */
function formeExos(base, F, etat) { const par = {}; F.forEach(f => f.cles.forEach(k => { par[k] = f; })); const L = [];
  exosCatalogue(base).forEach(x => { if (x.etir || !x.tags || /^[ée]chauffement/i.test(x.nom)) return; const t = x.tags.split(" "), p = par[t[0]]; if (!p) return; const mal = t.find(k => par[k] && par[k].douleur); if (etat === "repos" ? p.etat !== "repos" && !mal : p.etat !== etat || mal) return;
    const q = etat === "repos" && mal ? par[mal] : p; L.push({ x, p: q, gene: etat === "repos" ? [] : [...new Set(t.slice(1).filter(k => par[k] && par[k].etat === "repos").map(k => par[k].nom.replace(/ \(.*\)/, "").toLowerCase()))] }); });
  const j = (p) => p.jours == null ? 99 : p.jours; return L.sort((a, b) => (etat === "repos" ? !!b.p.douleur - !!a.p.douleur || b.p.reste - a.p.reste : etat === "travail" ? j(b.p) - j(a.p) : 0) || a.gene.length - b.gene.length || a.p.i - b.p.i || !!b.x.aLui - !!a.x.aLui || a.x.nom.localeCompare(b.x.nom, "fr")); }
/* 🎨 (02/01/2027) les muscles en retard, les plus oubliés d'abord : [{i, nom, jours, txt}]. Jamais un muscle douloureux ou au repos ; seulement ceux qui ont au moins un exercice à proposer */
function formeRetard(base, F) { const j = (f) => f.jours == null ? 99 : f.jours; return F.filter(f => f.etat === "travail" && formeMuscleExos(base, F, f.i).length).sort((a, b) => j(b) - j(a) || a.i - b.i).map(f => ({ i: f.i, nom: f.nom.replace(/ \(.*\)/, ""), jours: f.jours, txt: f.jours == null ? "plus de 4 semaines" : f.jours + " jours" })); }
/* les exercices d'un muscle à ajouter maintenant : ceux qui le visent, puis ceux où il aide. Rien si le muscle est au repos ou douloureux ; jamais un exercice qui vise un muscle au repos ou qui utilise un muscle douloureux */
function formeMuscleExos(base, F, i) { const f = F[i], par = {}; if (!f || f.etat === "repos") return []; F.forEach(x => x.cles.forEach(k => { par[k] = x; }));
  return exosCatalogue(base).filter(x => !x.etir && x.tags && !/^[ée]chauffement/i.test(x.nom)).map(x => { const t = x.tags.split(" "), n = t.findIndex(k => f.cles.includes(k)); return { x, n, t }; }).filter(z => z.n >= 0 && !z.t.some(k => par[k] && par[k].douleur) && !(par[z.t[0]] && par[z.t[0]].etat === "repos"))
    .map(z => ({ x: z.x, aide: z.n > 0, gene: [...new Set(z.t.filter(k => par[k] && par[k].etat === "repos").map(k => par[k].nom.replace(/ \(.*\)/, "").toLowerCase()))] })).sort((a, b) => a.aide - b.aide || a.gene.length - b.gene.length || !!b.x.aLui - !!a.x.aLui || a.x.nom.localeCompare(b.x.nom, "fr")); }
/* pendant la séance : pose un exercice juste après celui en cours (ou après son combo), sans quitter l'exercice en cours */
function repsInserer(st, base, nom) { const c = repsCombo(st), z = c ? c.z : st.index; st.blocs.splice(z + 1, 0, repsBloc(exosLire(base).find(x => x.nom === nom) || { nom, obj: 0, charge: 0, repos: 90 }, recordSerie(base, nom), fantRepsPour(base, nom))); return z + 1; }
/* le conseil du jour : {phrase, exos: [noms]} ; jamais un muscle douloureux, et un muscle au repos ne peut qu'aider */
function formeCoach(base, F) { const par = {}; F.forEach(f => f.cles.forEach(k => { par[k] = f; })); const C = [], mal = (k) => par[k] && par[k].douleur;
  exosCatalogue(base).forEach(x => { if (x.etir || !x.tags || /^[ée]chauffement/i.test(x.nom)) return; const t = x.tags.split(" "), p = par[t[0]]; if (!p || p.etat === "repos" || !p.etat || t.some(mal)) return; C.push({ x, p, s: (p.etat === "travail" ? 4 : 2) + (x.aLui ? 1 : 0) - t.slice(1).filter(k => par[k] && par[k].etat === "repos").length + Math.min(28, p.jours == null ? 28 : p.jours) / 100 }); });
  C.sort((a, b) => b.s - a.s); const pris = []; C.forEach(c => { if (pris.length < 3 && !pris.some(q => q.p === c.p)) pris.push(c); });
  const R = [["tes jambes", ["quadriceps", "ischios", "mollets"]], ["ton dos", ["dorsaux", "trapèzes"]], ["tes pectoraux", ["pectoraux"]], ["tes épaules", ["épaules"]], ["tes bras", ["biceps", "triceps"]], ["tes abdominaux", ["abdominaux"]]].filter(z => z[1].filter(k => par[k] && par[k].etat === "repos").length * 2 > z[1].length).map(z => z[0]), et = (l) => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || "";
  const rep = R.length ? et(R).replace(/^./, c => c.toUpperCase()) + (R.length > 1 || /^tes/.test(R[0]) ? " se reposent. " : " se repose. ") : "";
  return { phrase: rep + (pris.length ? "Aujourd'hui, vise : " + et(pris.map(c => c.p.nom.replace(/ \(.*\)/, "").replace(/^./, q => q.toLowerCase()))) + "." : "Aujourd'hui : marche, étirements et bonne nuit de sommeil."), exos: pris.map(c => c.x.nom) }; }
/* toutes les fois où un exercice a été fait : [{t, c (séance), e (données), reps: [n…], temps: [secondes…] | null, doute: [vrai si pas validé]}] */
function exoFois(base, nom) { const k = exoCle(nom), l = [], une = (t, c, e, sansTemps) => { let reps = e.series && e.series.length ? e.series.slice() : seriesDe(e.tl), tps = null; if (!reps.length) return; const tl = (e.tl || []).slice().sort((a, b) => a - b); if (!sansTemps && tl.length === reps.reduce((a, x) => a + x, 0)) { let p = 0; tps = reps.map((n, i) => { const x = tl.slice(p, p + n); p += n; return e.declares && e.declares[i] ? null : x[n - 1] - x[0]; }); }
    l.push({ t, c, e, reps, temps: tps, doute: reps.map((_, i) => !!(e.caps && e.caps[i] && e.caps[i].ok === false)), jeu: reps.map((_, i) => estJeu(e, i)) }); };
  if (nom === "Pompes") lignesHistorique(base).forEach(x => { if (/^(j3008|carnet)/.test(String(x.id)) && x.ref && x.ref.tl) une(x.t, null, { tl: x.ref.tl }, true); });
  paires(base.courses).forEach(({ c, n }) => { if (nom === "Pompes") { if (n.pompes) une(n.t, c, n.pompes); if (n.pjour && n.pjour.tl) une(n.t, c, { tl: n.pjour.tl }, true); } if (n.reps && exoCle(n.reps.exo) === k) une(n.t, c, n.reps); }); return l.sort((a, b) => a.t - b.t); }
/* les 3 meilleurs jours : l = [{v, t, doute, v2}] → un seul résultat par jour ; à égalité, v2 puis le plus ancien */
function podium3(l) { const J = {}; l.forEach(x => { const j = isoJour(x.t), y = J[j]; if (!y || x.v > y.v || (x.v === y.v && (x.v2 || 0) > (y.v2 || 0)) || (x.v === y.v && (x.v2 || 0) === (y.v2 || 0) && y.doute && !x.doute)) J[j] = x; }); return Object.values(J).sort((a, b) => b.v - a.v || (b.v2 || 0) - (a.v2 || 0) || a.t - b.t).slice(0, 3); }
const tenuTxt = (s) => s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min" + (Math.round(s % 60) ? " " + String(Math.round(s % 60)).padStart(2, "0") : "");
/* {n: nombre de fois, der, classements: [{cle, nom, aide, l: [{txt, t, doute}]}]} ; étirements : {jours, suite, mieux} et aucun classement */
function podium(base, nom, maintenant) { const F = exoFois(base, nom), P = { n: F.length, der: F.length ? F[F.length - 1].t : 0, classements: [] }, now = maintenant || Date.now(), met = (cle, titre, l, f, aide) => { const x = podium3(l); if (x.length) P.classements.push({ cle, nom: titre, aide: aide || "", l: x.map(y => ({ txt: f(y), v: y.v, t: y.t, doute: !!y.doute })) }); };
  if (/^[ée]tirement/i.test(nom)) { const J = [...new Set(F.map(x => isoJour(x.t)))].sort(), num = (j) => Math.round(Date.UTC(+j.slice(0, 4), +j.slice(5, 7) - 1, +j.slice(8)) / 864e5), auj = num(isoJour(now)); let s = 0, mieux = 0, av = null; J.forEach(j => { const d = num(j); s = av != null && d === av + 1 ? s + 1 : 1; av = d; mieux = Math.max(mieux, s); }); P.etir = { jours7: J.filter(j => auj - num(j) < 7).length, suite: av != null && auj - av <= 1 ? s : 0, mieux }; return P; }
  if (!F.length) return P; const duree = F.filter(x => x.e.reglage && x.e.reglage.comptage === "duree"), reps = F.filter(x => !duree.includes(x)), ser = (L, f) => [].concat(...L.map(x => x.reps.map((n, i) => { const v = x.jeu[i] ? null : f(x, n, i); return v == null ? null : Object.assign({ t: x.t, doute: x.doute[i] }, typeof v === "object" ? v : { v }); }).filter(Boolean)));
  if (duree.length) { met("tenu", "Une série", ser(duree, (x, n) => n), y => tenuTxt(y.v)); met("tenuTot", "Total séance", totaux(duree), y => tenuTxt(y.v)); }
  function totaux(L) { const S = new Map(); L.forEach(x => { const c = x.c || x, y = S.get(c) || { v: 0, t: x.t, doute: false }; y.v += x.reps.reduce((a, n) => a + n, 0); y.doute = y.doute || x.doute.some(Boolean); S.set(c, y); }); return [...S.values()]; }
  const kgDe = (x, i) => { const t = x.e.chargeType || "kg", c = x.e.charges && x.e.charges[i]; return t === "kg" && c > 0 ? c : 0; }, C = ser(reps, (x, n, i) => kgDe(x, i) ? { v: kgDe(x, i), v2: n } : null);
  if (C.length) { const mx = Math.max(...C.map(y => y.v)); met("charge", "Charge", C, y => kg(y.v) + " × " + y.v2); met("repsCharge", "Rép. à " + kg(mx), C.filter(y => y.v === mx).map(y => ({ v: y.v2, t: y.t, doute: y.doute })), y => String(y.v)); met("force", "Force estimée", C.filter(y => y.v2 <= 15).map(y => ({ v: Math.round(y.v * (y.v2 === 1 ? 1 : 1 + y.v2 / 30)), t: y.t, doute: y.doute })), y => y.v + " kg", "La charge que tu pourrais lever une seule fois, calculée avec tes séries de 15 répétitions au plus. C'est une estimation : ne la teste pas seul."); }
  met("serie", C.length ? "Rép. toutes charges" : "Une série", ser(reps, (x, n) => n), y => y.v + " rép."); if (!C.length) { met("total", "Total séance", totaux(reps), y => nb(y.v));
    met("vitesse", "Vitesse", ser(reps, (x, n, i) => { const s = x.temps && x.temps[i]; if (!s || n < 10) return null; const v = Math.round((n - 1) / s * 60); return v > 0 && v <= 150 ? v : null; }), y => y.v + " /min", "Séries d'au moins 10 répétitions, comptées une par une."); }
  return P; }
/* « deuxième meilleure série » : place d'une série de n répétitions parmi les meilleurs jours d'avant (0 = pas dans les 3, ou rien à comparer) */
function podiumPlace(base, nom, n) { const c = podium(base, nom).classements.find(x => x.cle === "serie"); if (!c) return 0; const p = 1 + c.l.filter(x => x.v >= n).length; return p <= 3 ? p : 0; }
/* ⚖️ corriger la charge de chaque série après coup */
function seriesCharges(exo, e, charges, maintenant) { if (!e || !Array.isArray(e.series) || !Array.isArray(charges) || charges.length !== e.series.length || (e.chargeType && e.chargeType !== "kg")) return false; const l = charges.map(x => Math.round(Number(String(x).replace(",", ".")) * 100) / 100); if (l.some(x => !(x >= 0) || x > 500)) return false; const av = e.series.map((_, i) => (e.charges && e.charges[i]) || 0); if (l.every((x, i) => x === av[i])) return false;
  const T = e.corriges || []; l.forEach((x, i) => { if (x !== av[i]) T.push({ serie: i + 1, charge: true, de: av[i], a: x, le: maintenant }); }); e.corriges = T; if (l.some(x => x > 0)) e.charges = l; else delete e.charges; e.res = String(e.res || "").replace(/, charge .*$/, "") + (e.charges ? ", " + chargeTxt(e, "charge ", "") : ""); return true; }
/* ===== 🎮 Jeu des tuyaux pendant les pompes (validé le 31/12/2026) =====
   Le téléphone est au sol : un contact (le nez) = en bas, pas de contact = en haut. Chaque contact compte une pompe, comme un appui.
   Le jeu impose le rythme : ses séries comptent dans les totaux, mais pas dans les records, le podium ni la réserve estimée.
   Tout est ici sans écran ni horloge : le temps t est donné en secondes depuis « C'est parti ». */
const JEU_VITESSES = { tranquille: { nom: "Tranquille", per: 3.4 }, normal: { nom: "Normal", per: 2.6 }, rapide: { nom: "Rapide", per: 2 } }, JEU_TIENS = 2, JEU_LACHE = 0.15;
const estJeu = (e, i) => !!(e && Array.isArray(e.jeux) && e.jeux[i]);
const jeuVitesse = (v) => JEU_VITESSES[v] ? v : "normal";
/* une pompe n° i (0, 1, 2…) : 1 sur 6 est tenue en bas, 3 sur 12 vont plus vite, puis le rythme revient */
function jeuPompe(i, per) { const vite = i % 12 >= 7 && i % 12 <= 9, tiens = i % 6 === 5; return { per: vite ? per * 0.8 : per, vite, tiens }; }
function jeuNouveau(v) { v = jeuVitesse(v); return { v, per: JEU_VITESSES[v].per, i: 0, T: JEU_VITESSES[v].per * 0.6, l: [], y: 0, t: 0, passes: 0, rates: 0, bas: false, lache: -9, contacts: 0, dernier: null, ap: 0, ar: 0 }; }
/* les tuyaux sont créés au fur et à mesure, sans fin : la série ne s'arrête jamais toute seule tant qu'il pousse */
function jeuPreparer(J, jusque) { while (J.T < jusque) { const p = jeuPompe(J.i, J.per), P = p.per;
    if (J.i >= 3) J.l.push({ k: "haut", t0: J.T - P * 0.08, t1: J.T + P * 0.08, i: J.i });
    const m = J.T + P / 2, d = p.tiens ? JEU_TIENS : P * 0.2; J.l.push({ k: "bas", t0: m - P * 0.1, t1: m - P * 0.1 + d, i: J.i, tiens: p.tiens, vite: p.vite });
    J.T += P + (p.tiens ? JEU_TIENS - P * 0.2 : 0); J.i++; } }
/* avance jusqu'à t. contact = quelque chose touche l'écran. Renvoie ce qui vient de se passer : {nouveau, juges:[tuyaux finis]} */
function jeuPas(J, t, contact) { const dt = Math.max(0, t - J.t), r = { nouveau: false, juges: [] }; J.t = t; jeuPreparer(J, t + 6);
  if (contact) J.lache = t; const bas = contact || J.bas && t - J.lache < JEU_LACHE;   // le nez qui décolle un court instant ne compte pas deux fois
  if (bas && !J.bas) { r.nouveau = true; J.contacts++; J.dernier = t; J.ap = J.ar = 0; } J.bas = bas; if (bas) J.dernier = t;
  J.y += ((bas ? 1 : 0) - J.y) * (1 - Math.exp(-dt / 0.07));
  J.l.forEach(o => { if (o.fini) return; const tol = Math.min(0.1, (o.t1 - o.t0) / 4); if (t >= o.t0 + tol && t <= o.t1 - tol && (o.k === "bas" ? J.y < 0.5 : J.y > 0.5)) o.rate = true;
    if (t > o.t1) { o.fini = true; if (o.rate) J.rates++; else J.passes++; if (J.dernier != null && o.t0 <= J.dernier) J.ap = J.ar = 0; else if (o.rate) J.ar++; else J.ap++; r.juges.push(o); } });
  while (J.l.length && J.l[0].t1 < t - 4) J.l.shift(); return r; }
/* le score gardé : les tuyaux arrivés après la dernière pompe ne comptent pas (il a arrêté) */
const jeuScore = (J) => ({ p: J.passes - J.ap, r: J.rates - J.ar });
/* plus aucun contact depuis un moment : la série est finie */
const jeuArrete = (J) => J.contacts > 0 && !J.bas && J.t - J.dernier > Math.max(6, J.per * 2.5);
/* fin toute seule : le repos part de la dernière pompe, pas du moment où l'appli s'en rend compte */
function jeuRepos(b) { const s = b && b.phase === "repos" && b.series[b.series.length - 1]; if (!s || !s.jeu || !s.tl.length) return false; const f = r1(s.tl[s.tl.length - 1] + 1); if (f < b.debutRepos) b.debutRepos = f; return true; }
const jeuTxt = (j) => j ? j.p + " sur " + (j.p + j.r) : "";
function jeuTexte(e) { if (!e || !Array.isArray(e.jeux) || !e.jeux.some(Boolean)) return []; return ["", "🎮 Jeu des tuyaux — série | pompes | tuyaux passés | vitesse (rythme imposé : hors records)"].concat(e.jeux.map((j, i) => j ? (i + 1) + " | " + e.series[i] + " | " + jeuTxt(j) + " | " + (JEU_VITESSES[jeuVitesse(j.v)].nom) : "").filter(Boolean)); }

/* plus longue série déjà faite pour un exercice (pour l'annonce « record battu ») */
function recordSerie(base, nom) { let r = 0; const vu = (n) => { if (n > r) r = n; };
  if (nom === "Pompes") { const anc = anciennes(base); anc.carnet.forEach(x => seriesDe(x.tl).forEach(vu)); if (anc.jour) seriesDe(anc.jour.tl).forEach(vu); }
  paires(base.courses).forEach(({ n }) => { if (nom === "Pompes") { if (n.pompes && n.pompes.series) n.pompes.series.forEach((x, i) => { if (!estJeu(n.pompes, i)) vu(x); }); if (n.pjour && n.pjour.tl) seriesDe(n.pjour.tl).forEach(vu); } else if (n.reps && n.reps.exo === nom && n.reps.series) n.reps.series.forEach((x, i) => { if (!estJeu(n.reps, i)) vu(x); }); }); return r; }

const r1 = (x) => Math.round(x * 10) / 10;
function repsBloc(e, record, fant) { e = exoComplet(e, Object.assign({}, e)); return { fant: fant || null, exo: e.nom, icone: e.icone, comptage: e.comptage, chargeType: e.chargeType, cote: e.cote, seriesPrevues: e.series, obj: e.obj || 0, charge: e.charge || 0, repos: e.repos || 0, t0: null, series: [], cur: null, phase: "attente", debutRepos: 0, signal: 0, objAnnonce: false, record: record || 0, recordBattu: false, attendDiff: false, idees: [], conseils: e.conseils || "" }; }
function repsNouveau(base, act, noms, maintenant) { const ex = exosLire(base), cb = act === "muscu" ? combosLire(base) : [], st = { v: 1, debut: maintenant, maj: maintenant, act, index: 0, dernierAppui: 0, blocs: noms.map(n => repsBloc(ex.find(x => x.nom === n) || { nom: n, obj: 0, charge: 0, repos: 90 }, recordSerie(base, n), fantRepsPour(base, n))) }; st.blocs.forEach((b, i) => { if (i < st.blocs.length - 1 && cb.includes(b.exo)) b.lie = true; }); return st; }
/* ===== 🔗 Combo pendant la séance : b.lie = enchaîné sans repos avec le bloc d'après. Un tour = une série de chaque ; le repos vient après le dernier.
   b.aFaire = vient d'être atteint dans ce tour, série pas encore commencée. ===== */
function repsCombo(st) { let a = st.index, z = st.index; while (a > 0 && st.blocs[a - 1].lie) a--; while (z < st.blocs.length - 1 && st.blocs[z].lie) z++; if (a === z) return null;
  const l = st.blocs.slice(a, z + 1), i = st.index, b = st.blocs[i], repos = i === z && b.phase === "repos" && !b.aFaire, faites = l[0].series.length;
  return { a, z, i, noms: l.map(x => x.exo), repos, milieu: i < z, suivant: i < z ? st.blocs[i + 1].exo : l[0].exo, tour: Math.max(1, repos ? faites : faites + (i === a && b.phase === "serie" ? 1 : i === a && faites ? 1 : 0)), prevus: Math.max(0, ...l.map(x => x.seriesPrevues || 0)), fini: repos && l.some(x => x.seriesPrevues) && l.every(x => !x.seriesPrevues || x.series.length >= x.seriesPrevues) }; }
/* la série du milieu est finie : on passe au suivant du combo, sans repos */
function repsComboAvancer(st, maintenant) { const c = repsCombo(st), b = repsCourant(st); if (!c || !c.milieu || b.phase === "serie") return false; b.attendDiff = false; b.aFaire = false; for (let i = c.a; i <= c.z; i++) st.blocs[i].combo = c.noms;
  st.index++; const s = repsCourant(st); s.aFaire = true; s.signal = 2; if (s.t0 != null) s.debutRepos = r1(repsT(s, maintenant)); st.maj = maintenant; return true; }
/* après le repos, le tour suivant repart du premier exercice */
function repsComboTour(st) { const c = repsCombo(st); if (!c || !c.repos) return false; repsCourant(st).attendDiff = false; st.index = c.a; repsCourant(st).aFaire = true; return true; }
/* pendant la séance : ajoute un exercice à la suite, enchaîné sans repos ; on reste sur l'exercice en cours */
function repsComboAjouter(st, base, nom) { const c = repsCombo(st), z = c ? c.z : st.index, ex = exosLire(base), b = repsBloc(ex.find(x => x.nom === nom) || { nom, obj: 0, charge: 0, repos: 90 }, recordSerie(base, nom), fantRepsPour(base, nom)); if (st.blocs.slice(c ? c.a : z, z + 1).some(x => x.exo === nom)) return false; st.blocs.splice(z + 1, 0, b); st.blocs[z].lie = true;
  if (c && c.repos) { st.index = c.a; repsCourant(st).aFaire = true; b.t0 = null; } return true; }
/* un autre combo, à la suite de celui en cours (ou de l'exercice en cours) ; noms dans l'ordre, au moins 2 */
function repsComboNouveau(st, base, noms) { const l = [...new Set(noms || [])].filter(Boolean); if (l.length < 2 || repsCourant(st).phase === "serie") return false; const c = repsCombo(st), z = c ? c.z : st.index, ex = exosLire(base), b = repsCourant(st); b.attendDiff = false; b.fini = true;
  st.blocs.splice(z + 1, 0, ...l.map((n, i) => Object.assign(repsBloc(ex.find(x => x.nom === n) || { nom: n, obj: 0, charge: 0, repos: 90 }, recordSerie(base, n), fantRepsPour(base, n)), { lie: i < l.length - 1 }))); st.blocs[z].lie = false; st.index = z + 1; return true; }
/* ses derniers combos (séance en cours d'abord, puis Historique), sans double ; un exercice supprimé écarte le combo */
function combosRecents(base, st, max) { const ex = new Set(exosLire(base).map(x => x.nom)), vus = new Set(), r = [], voir = (l) => { if (!Array.isArray(l) || l.length < 2 || !l.every(x => ex.has(x)) || vus.has(l.join("|"))) return; vus.add(l.join("|")); r.push(l.slice()); };
  if (st) st.blocs.slice().reverse().forEach(b => voir(b.combo)); paires(base.courses).map(({ n }) => ({ t: n.t || 0, l: (n.pompes || n.reps || {}).combo })).filter(x => x.l).sort((a, b) => b.t - a.t).forEach(x => voir(x.l)); return r.slice(0, max || 5); }
function repsComboDefaire(st) { const c = repsCombo(st); if (!c) return false; for (let i = c.a; i < c.z; i++) st.blocs[i].lie = false; st.blocs.slice(c.a, c.z + 1).forEach(b => { b.aFaire = false; }); return true; }
const repsCourant = (st) => st.blocs[st.index];
const repsT = (b, maintenant) => b.t0 == null ? 0 : (maintenant - b.t0) / 1000;
const repsTotal = (b) => b.series.reduce((a, x) => a + x.tl.length, 0) + (b.cur ? b.cur.tl.length : 0);
/* un appui sur l'écran = une répétition. Renvoie les annonces à faire : ["record", n] ou ["objectif", n]. */
function repsAppui(st, maintenant, fc) { const b = repsCourant(st), ev = []; if (!b || maintenant - st.dernierAppui < 350) return ev;
  if (b.phase !== "serie") repsOuvrirSerie(b, maintenant, fc);
  st.dernierAppui = maintenant; st.maj = maintenant; b.cur.tl.push(r1(repsT(b, maintenant)));
  if (b.record && !b.recordBattu && !b.cur.jeu && b.cur.tl.length > b.record) { b.recordBattu = true; ev.push(["record", b.cur.tl.length]); }
  if (b.obj && !b.objAnnonce && repsTotal(b) >= b.obj) { b.objAnnonce = true; ev.push(["objectif", b.obj]); } return ev; }
function repsOuvrirSerie(b, maintenant, fc) { if (b.t0 == null) b.t0 = maintenant; b.phase = "serie"; b.attendDiff = false; b.aFaire = false; b.cur = { tl: [], man: 0, charge: b.charge, fcDepart: fc || null, fcMax: fc || null, fcFin: null, diff: null, deb: r1(repsT(b, maintenant)) };
  if (b.cote === "alterne") b.cur.cote = b.series.length % 2 ? "D" : "G"; }
const repsCoteSuivant = (b) => b.cote !== "alterne" ? "" : (b.phase === "serie" && b.cur ? b.cur.cote : b.series.length % 2 ? "D" : "G");
/* mode « total en fin de série » : un appui ouvre la série (facultatif), puis on donne le nombre fait.
   Les répétitions sont réparties régulièrement entre le début et la fin de la série. */
function repsDebutSerie(st, maintenant, fc) { const b = repsCourant(st); if (!b || b.phase === "serie") return false; repsOuvrirSerie(b, maintenant, fc); st.dernierAppui = maintenant; st.maj = maintenant; return true; }
function repsDeclarer(st, maintenant, fc, n) { const b = repsCourant(st), ev = []; n = Math.round(Number(n)); if (!b || !(n > 0) || n > 1000) return ev;
  if (b.phase !== "serie") { const T = b.t0 == null ? 0 : repsT(b, maintenant), debut = b.t0 == null ? 0 : Math.max(b.phase === "repos" ? b.debutRepos : 0, T - n * 3);   // série non ouverte : on estime 3 s par répétition
    if (b.t0 == null) b.t0 = maintenant - n * 3000; repsOuvrirSerie(b, maintenant, fc); b.cur.deb = r1(debut); }
  const a = b.cur.deb != null ? b.cur.deb : (b.cur.tl[0] || 0), z = r1(repsT(b, maintenant)); b.cur.tl = Array.from({ length: n }, (_, i) => r1(n === 1 ? z : a + (z - a) * i / (n - 1))); b.cur.declare = true; b.cur.man = 0;
  const avant = b.series.length ? Math.max(...b.series.map(x => x.tl.length)) : 0; if (b.record && !b.recordBattu && n > b.record && n > avant) ev.push(["record", n]);
  repsFinSerie(st, maintenant, fc); if (b.obj && !b.objAnnonce && repsTotal(b) >= b.obj) { b.objAnnonce = true; ev.push(["objectif", b.obj]); } return ev; }
/* +1 : une répétition faite mais pas prise par l'écran (en série : maintenant ; au repos : ajoutée à la série finie) */
function repsPlus(st, maintenant) { const b = repsCourant(st); if (!b) return false; let sr = null, t = 0;
  if (b.phase === "serie" && b.cur && b.cur.tl.length) { sr = b.cur; t = r1(repsT(b, maintenant)); st.dernierAppui = maintenant; }
  else if (b.phase === "repos" && b.series.length) { sr = b.series[b.series.length - 1]; const l = sr.tl; t = r1(l[l.length - 1] + (l.length > 1 ? (l[l.length - 1] - l[0]) / (l.length - 1) : 1)); }
  if (!sr) return false; sr.tl.push(t); sr.man = (sr.man || 0) + 1; if (sr.cap) { sr.cap.v = sr.tl.length; sr.cap.ok = true; } st.maj = maintenant; if (b.obj && !b.objAnnonce && repsTotal(b) >= b.obj) b.objAnnonce = true; return true; }
function repsMoins(st, maintenant) { const b = repsCourant(st); if (!b || b.phase !== "serie" || !b.cur || !b.cur.tl.length) return false; b.cur.tl.pop(); st.maj = maintenant; return true; }
function repsFc(st, fc) { const b = repsCourant(st); if (b && b.cur && fc && (!b.cur.fcMax || fc > b.cur.fcMax)) b.cur.fcMax = fc; }
function repsFinSerie(st, maintenant, fc) { const b = repsCourant(st); if (!b || b.phase !== "serie" || !b.cur || !b.cur.tl.length) return false;
  b.cur.fcFin = fc || null; if (fc && (!b.cur.fcMax || fc > b.cur.fcMax)) b.cur.fcMax = fc; b.cur.recAv = b.record; b.series.push(b.cur); if (!b.cur.jeu && b.cur.tl.length > b.record) b.record = b.cur.tl.length; b.recordBattu = false;
  b.cur = null; b.phase = "repos"; b.debutRepos = r1(repsT(b, maintenant)); b.signal = 0; b.attendDiff = true; st.maj = maintenant; return true; }
function repsDiff(st, d, maintenant) { const b = repsCourant(st); if (!b || !b.series.length) return; const sr = b.series[b.series.length - 1]; sr.diff = d; sr.diffT = maintenant || Date.now(); delete sr.diffSrc; b.attendDiff = false; }
/* ⌚ (01/01/2027) ressenti touché sur la montre : x = {k: "serie", debut, ser, v, t} (difficulté d'une série) ou {k: "effort", debut ou 0, de, fin, v, t} (effort de toute la séance de tennis).
   La réponse la plus récente gagne. Rend "ok", "vieux" (le téléphone a répondu après), "perdu" (série enlevée) ou "attend" (séance pas encore rangée). */
function ressentiMontre(base, st, x) { const v = Math.round(Number(x.v)); if (!(v >= 0 && v <= 4) || !(x.t > 0)) return "perdu";
  if (x.k === "effort") { const fin = (l) => l.t + l.duree * 1000, commun = (l) => Math.min(fin(l), x.fin || x.t) - Math.max(l.t, x.de || x.t), T = lignesHistorique(base).filter(l => l.act === "tennis" && l.ref && l.ref.n && l.ref.n.h10rec && !l.doublon);
    const l = T.find(y => x.debut && y.ref.n.h10rec.debut === x.debut) || (x.debut ? null : T.filter(y => commun(y) > 0).sort((a, b) => commun(b) - commun(a))[0]); if (!l) return "attend"; const n = l.ref.n; if ((n.effortT || 0) > x.t) return "vieux";
    n.ressenti = Object.assign({}, n.ressenti, { effort: v }); n.effortT = x.t; return "ok"; }
  if (!x.ser) return "perdu";
  if (st && st.debut === x.debut) { for (const b of st.blocs) { const i = b.series.findIndex(s => s.ser === x.ser), sr = b.series[i]; if (!sr) continue; if ((sr.diffT || 0) > x.t) return "vieux"; sr.diff = v; sr.diffT = x.t; sr.diffSrc = "montre"; if (i === b.series.length - 1) b.attendDiff = false; return "ok"; } return "perdu"; }
  const c = base.courses.find(y => (y.debut || y.id) === x.debut); if (!c) return "attend";
  for (const n of c.notes || []) { const e = n.reps || n.pompes, i = e && Array.isArray(e.sers) ? e.sers.indexOf(x.ser) : -1; if (i < 0) continue; if (((e.diffsT || [])[i] || 0) > x.t) return "vieux"; if (!e.diffs) e.diffs = e.series.map(() => null); if (!e.diffsT) e.diffsT = e.series.map(() => 0); e.diffs[i] = v; e.diffsT[i] = x.t; return "ok"; } return "perdu"; }
function repsCharge(st, v) { const b = repsCourant(st); if (!b) return; b.charge = Math.min(500, Math.max(0, Math.round(v * 2) / 2)); if (b.cur && !b.cur.tl.length) b.cur.charge = b.charge; }
/* repos : temps écoulé, temps restant, et le signal à donner une seule fois ("bientot" à 10 s, "reprendre" à 0) */
function repsRepos(st, maintenant) { const b = repsCourant(st); if (!b || b.phase !== "repos") return null; if (b.aFaire) return { ecoule: repsT(b, maintenant) - b.debutRepos, cible: 0, fantome: false, reste: null, signal: null }; const ecoule = repsT(b, maintenant) - b.debutRepos, fr = b.fant && b.series.length && !b.lie && !b.combo ? b.fant.repos[b.series.length - 1] : null, cible = fr || b.repos, r = { ecoule, cible, fantome: !!fr, reste: cible ? cible - ecoule : null, signal: null };   // avec un fantôme : son repos après la même série
  if (cible) { if (r.reste <= 0 && b.signal < 2) { b.signal = 2; r.signal = "reprendre"; } else if (r.reste > 0 && r.reste <= 10 && b.signal === 0) { b.signal = 1; r.signal = "bientot"; } } return r; }
/* exercice suivant : ferme la série en cours et passe au suivant (ajouté à la suite s'il n'était pas prévu) */
function repsSuivant(st, maintenant, fc, base, nomSuivant) { repsFinSerie(st, maintenant, fc); const b = repsCourant(st); if (b) { b.attendDiff = false; b.fini = true; }
  if (nomSuivant) { const ex = exosLire(base); st.blocs.splice(st.index + 1, 0, repsBloc(ex.find(x => x.nom === nomSuivant) || { nom: nomSuivant, obj: 0, charge: 0, repos: 90 }, recordSerie(base, nomSuivant), fantRepsPour(base, nomSuivant))); }
  if (st.index + 1 >= st.blocs.length) return false; st.index++; st.maj = maintenant; return true; }
/* 🧘 (28/12/2026) chrono des étirements : arrêt tout seul à la durée prévue (30 s sinon), une petite phrase au tiers et aux deux tiers,
   puis l'autre côté repart tout seul après le repos. Arrêt à la main avant la fin = pause : rien ne repart tout seul. */
const ETIR_PHRASES = [["Respire lentement.", "Relâche les épaules.", "Souffle, ça se détend.", "Tranquille, tu es bien placé.", "Doucement, sans à-coup.", "Laisse le muscle s'allonger."],
  ["Encore un petit peu, c'est bien.", "Tu y es presque.", "Reste là, tu tiens bien.", "Dernière partie, continue de souffler.", "Bravo, garde la position.", "Ton corps te dira merci."]];
function etirVise(b) { if (!b || b.comptage !== "duree" || !/^[ée]tirement/i.test(b.exo || "")) return 0; return b.obj && b.seriesPrevues ? Math.max(5, Math.round(b.obj / b.seriesPrevues)) : 30; }
/* à appeler souvent ; renvoie une seule fois chaque chose à faire : { dit: 1 | 2 }, { fin: secondes }, { debut: true } ou null */
function etirPas(st, maintenant) { const b = st && repsCourant(st), v = etirVise(b); if (!v) return null;
  if (b.phase === "serie" && b.cur) { const e = repsT(b, maintenant) - (b.cur.deb || 0); if (e >= v) return { fin: v }; const k = v < 15 ? 0 : e >= v * 2 / 3 ? 2 : e >= v / 3 ? 1 : 0; if (k <= (b.cur.etirDit || 0)) return null; b.cur.etirDit = k; return { dit: k }; }
  if (b.phase === "repos" && b.etirAuto && b.series.length < b.seriesPrevues && !repsCombo(st) && repsT(b, maintenant) - b.debutRepos >= (b.repos || 10)) return { debut: true }; return null; }
/* fin automatique : la série vaut la durée prévue, même si le téléphone a eu du retard. Renvoie la suite : "cote", "encore", "suivant" ou "fini" */
function etirFin(st, maintenant, fc) { const b = repsCourant(st), v = etirVise(b); if (!v || b.phase !== "serie") return null; repsDeclarer(st, maintenant, fc, v); b.attendDiff = false; b.signal = 2; b.etirAuto = true; if (repsCombo(st)) return "combo";
  if (b.seriesPrevues && b.series.length < b.seriesPrevues) return b.cote === "alterne" ? "cote" : "encore"; return etirVise(st.blocs[st.index + 1]) ? "suivant" : "fini"; }
/* ===== 🧍 Étirement pendant le repos des pompes (01/01/2027) =====
   Entre les séries : jambes et hanches, à tour de rôle (place gardée dans reglages["etir-repos-pos"] = {n: étirement, c: "D" s'il reste le côté droit}).
   Après la dernière série : haut du corps. Le chrono est celui des étirements (etirPas, etirFin) sur une petite séance à part : rien ne compte comme une série.
   Place-toi 10 s, 30 s par côté (20 s si c'est juste, ou un seul côté), et 15 s libres avant la série suivante. */
const ETIR_ENTRE = ["mollets", "quadriceps", "ischios", "adducteurs", "psoas", "fessiers"].map(x => "Étirement " + x), ETIR_APRES = ["pectoraux", "triceps", "épaule", "avant-bras"].map(x => "Étirement " + x), ETIR_PLACE = 10, ETIR_CHANGE = 4, ETIR_MARGE = 15;
/* en plus des muscles de FORME_DOULEURS : les étirements qui appuient sur la zone */
const ETIR_DOULEURS = [[/genou/i, /psoas|adducteurs|fessiers/], [/dos|lomb/i, /ischios|dos/], [/[ée]paule/i, /pectoraux|triceps/], [/coude|poignet|main/i, /triceps|pectoraux/], [/hanche|fesse|\baine/i, /adducteurs|quadriceps/], [/pied|cheville|orteil/i, /mollets|psoas/], [/triceps|\bbras/i, /triceps|avant-bras/], [/pector|poitrine/i, /pectoraux/]];
const etirReposOui = (base) => base.reglages["etir-repos"] !== "non", etirCotes = (nom) => nom !== "Étirement ischios", etirCourt = (nom) => nom.replace(/^[ée]tirement\s+/i, "");
function etirPermis(noms, sante) { const D = douleursActives(sante).filter(d => !(d.dernier && Number(d.dernier.niveau) === 0)).map(d => d.zone || ""); return noms.filter(n => { const k = ((EXO_MUSCLES[n] || [])[1] || "").split(" ");
    return !D.some(z => FORME_DOULEURS.some(f => f[0].test(z) && f[1].some(m => k.includes(m))) || ETIR_DOULEURS.some(e => e[0].test(z) && e[1].test(n)) || k.some(m => m && z.toLowerCase().includes(m.replace(/s$/, "")))); }); }
/* reste = secondes avant la série suivante (null = repos libre) ; deux = les deux côtés sont à faire. Rend {s, n} ou null si le repos est trop court */
function etirPlan(reste, deux) { const P = deux ? [[30, 2], [20, 2], [30, 1], [20, 1]] : [[30, 1], [20, 1]], x = reste == null ? P[0] : P.find(([s, n]) => ETIR_PLACE + n * s + (n - 1) * ETIR_CHANGE + ETIR_MARGE <= reste); return x ? { s: x[0], n: x[1] } : null; }
function etirPosLire(base) { try { const p = JSON.parse(base.reglages["etir-repos-pos"] || "{}"); return ETIR_ENTRE.includes(p.n) ? { n: p.n, c: p.c === "D" ? "D" : "" } : { n: ETIR_ENTRE[0], c: "" }; } catch (e) { return { n: ETIR_ENTRE[0], c: "" }; } }
/* un côté est fini (ou l'étirement est passé : cote vide) : où reprendre */
function etirPosSuite(base, nom, cote) { const p = cote === "G" ? { n: nom, c: "D" } : { n: ETIR_ENTRE[(ETIR_ENTRE.indexOf(nom) + 1) % ETIR_ENTRE.length], c: "" }; base.reglages["etir-repos-pos"] = JSON.stringify(p); }
/* le prochain étirement à faire entre deux séries : {nom, cote, s, n} ou null */
function etirProchain(base, sante, reste) { const L = etirPermis(ETIR_ENTRE, sante), p = etirPosLire(base), i = ETIR_ENTRE.indexOf(p.n), nom = ETIR_ENTRE.slice(i).concat(ETIR_ENTRE.slice(0, i)).find(x => L.includes(x)); if (!nom) return null;
  const c = nom === p.n && p.c ? p.c : etirCotes(nom) ? "G" : "", P = etirPlan(reste, c === "G"); return P ? { nom, cote: c, s: P.s, n: P.n } : null; }
/* la petite séance de l'étirement, lue par etirPas et etirFin */
function etirMini(x) { const b = repsBloc({ nom: x.nom, comptage: "duree", cote: etirCotes(x.nom) ? "alterne" : "deux", series: x.n, obj: x.s * x.n, charge: 0, repos: ETIR_CHANGE }, 0, null); return { v: 1, debut: 0, maj: 0, index: 0, dernierAppui: 0, blocs: [b] }; }
/* avance le chrono ; x = {nom, cote, s, n, dep, st}. Rend {debut, cote} (top), {dit: 1|2}, {fait: côté, suite: "cote"|"fini"} ou null */
function etirReposPas(x, now) { const b = x.st.blocs[0], top = () => { repsDebutSerie(x.st, now, 0); const c = b.cur.cote ? (x.cote === "D" ? "D" : b.cur.cote) : ""; if (c) b.cur.cote = c; return { debut: true, cote: c }; };
  if (b.phase === "attente") return now - x.dep >= ETIR_PLACE * 1000 ? top() : null; if (b.phase === "repos" && b.series.length >= x.n) return null; const a = etirPas(x.st, now); if (!a) return null; if (a.dit) return a; if (a.debut) return top();
  const c = b.cur.cote || "", r = etirFin(x.st, now, 0); return { fait: c, suite: r === "cote" || r === "encore" ? "cote" : "fini" }; }
/* l'étirement fini est noté dans l'exercice en cours, à part des séries */
function etirNoter(b, x, cote, now) { (b.etirs = b.etirs || []).push({ nom: etirCourt(x.nom), c: cote, s: x.s, a: b.series.length, h: now }); }
/* dernière série faite ? (séries prévues, sinon objectif atteint, ou demandé avant de terminer) */
const etirApres = (b) => !!b.etApres || (b.seriesPrevues ? b.series.length >= b.seriesPrevues : !!b.obj && repsTotal(b) >= b.obj);
function etirsTxt(e) { const o = []; (e && e.etirs || []).forEach(x => { let y = o.find(z => z.nom === x.nom); if (!y) o.push(y = { nom: x.nom, l: [] }); y.l.push((x.c === "G" ? "gauche " : x.c === "D" ? "droite " : "") + x.s + " s"); }); return o.map(y => y.nom + " (" + y.l.join(", ") + ")").join(" · "); }
const etirsDetail = (notes) => notes.filter(n => (n.pompes || n.reps || {}).etirs).map(n => "🧍 Étirements au repos : " + etirsTxt(n.pompes || n.reps));
/* 📝 (essai 52) une sensation ou une idée du moment, notée pendant l'exercice : gardée avec le numéro de la série et l'heure */
function repsIdee(st, maintenant, txt) { const b = repsCourant(st), t = String(txt || "").trim().slice(0, 1000); if (!b || !t) return false; if (!b.idees) b.idees = [];
  b.idees.push({ s: b.series.length, t: b.t0 == null ? 0 : r1(repsT(b, maintenant)), h: maintenant, txt: t }); st.maj = maintenant; return true; }
function repsBilanBloc(b) { const sers = b.series.concat(b.cur && b.cur.tl.length ? [b.cur] : []), tl = [].concat(...sers.map(x => x.tl)).sort((x, y) => x - y), n = tl.length; if (!n) return null;
  const repos = sers.slice(1).map((x, i) => Math.round(x.tl[0] - sers[i].tl[sers[i].tl.length - 1])), fcs = sers.map(x => [x.fcDepart || null, x.fcMax || null, x.fcFin || null]), charges = sers.map(x => x.charge || 0);
  const temps = Math.round(tl[n - 1]), pompes = /^Pompes/.test(b.exo), mot = b.comptage === "duree" ? (n > 1 ? "secondes" : "seconde") : pompes ? (n > 1 ? "pompes" : "pompe") : (n > 1 ? "répétitions" : "répétition");
  const d = { obj: b.obj, total: n, temps, series: sers.map(x => x.tl.length), diffs: sers.some(x => x.diff != null) ? sers.map(x => x.diff == null ? null : x.diff) : null, reposMoy: repos.length ? Math.round(repos.reduce((a, x) => a + x, 0) / repos.length) : 0, tl,
    fcs: fcs.some(x => x[1]) ? fcs : null, res: nb(n) + " " + mot + " en " + gm(temps) + ", " + pl(sers.length, "série") };
  if (sers.some(x => x.ser)) d.sers = sers.map(x => x.ser || 0); if (sers.some(x => x.diffT)) d.diffsT = sers.map(x => x.diffT || 0);
  if (b.chargeType === "elastique" || b.chargeType === "cm") d.chargeType = b.chargeType; if (b.idees && b.idees.length) d.idees = b.idees.slice(); if (b.etirs && b.etirs.length) d.etirs = b.etirs.slice(); if (b.combo) d.combo = b.combo.slice(); if (sers.some(x => x.cote)) d.cotes = sers.map(x => x.cote || ""); if (b.comptage !== "duree" && sers.some(x => x.declare)) d.declares = sers.map(x => !!x.declare);
  d.reglage = { comptage: b.comptage || "toucher", cote: b.cote || "deux", series: b.seriesPrevues || 0, obj: b.obj || 0, repos: b.repos || 0, chargeType: b.chargeType || "kg" };
  if (charges.some(x => x > 0)) { d.charges = charges; d.res += ", " + chargeTxt(d, b.chargeType === "cm" ? "" : "charge ", ""); } const man = sers.reduce((a, x) => a + (x.man || 0), 0); if (man) d.manuels = man; if (sers.some(x => x.jeu)) d.jeux = sers.map(x => x.jeu ? Object.assign({}, x.jeu) : null); if (sers.some(x => x.cap)) d.caps = sers.map(x => x.cap || null); d.repos = repos; if (b.fant) d.fantome = { nom: b.fant.nom, series: b.fant.series.slice(), repos: b.fant.repos.slice() };
  return { exo: b.exo, fin: b.t0 + Math.round(tl[n - 1] * 1000), donnees: d }; }
/* ===== 🔢 Compteurs montre + ceinture (24/12/2026) =====
   Le même calcul sert pour le poignet (mesures envoyées en continu par la montre) et pour la ceinture. */
// >>> compteur commun
/* mesures groupées par dixième de seconde : c.l = [[t, x, y, z]…] ; les unités n'ont pas d'importance (tout est ramené à la pesanteur) */
function rcNouveau() { return { l: [], b: null }; }
function rcAjouter(c, t, x, y, z) { const k = Math.floor(t / 100), b = c.b; if (b && b.k === k) { b.n++; b.x += x; b.y += y; b.z += z; return; } if (b) c.l.push([b.k * 100 + 50, b.x / b.n, b.y / b.n, b.z / b.n]); c.b = { k, n: 1, x, y, z }; }
function rcMoy(u, w) { const n = u.length, h = Math.max(0, Math.floor(w / 2)), r = new Array(n); let s = 0, a = 0, b = -1; for (let i = 0; i < n; i++) { const d = Math.max(0, i - h), f = Math.min(n - 1, i + h); while (b < f) s += u[++b]; while (a < d) s -= u[a++]; r[i] = s / (f - d + 1); } return r; }
function rcRang(l, q) { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; }
/* une série = les mesures de « de » à « a » (ms). Rend { n, t: heure de chaque répétition, per: secondes par répétition, net: régularité 0 à 100, amp: force }.
   Réglé le 24/12/2026 sur 12 vraies séries de l'utilisateur (7 exercices). Idée : chercher le rythme auquel le mouvement se répète LOCALEMENT ;
   prendre la barre ou se relever ne se répète pas, donc ne compte pas. */
function rcCompter(l, de, a) {
  const vide = { n: 0, t: [], per: 0, net: 0, amp: 0 }, P = l.filter(p => p[0] >= de && p[0] <= a); if (P.length < 12) return vide;
  const t0 = P[0][0], N = Math.min(6000, Math.floor((P[P.length - 1][0] - t0) / 100) + 1), X = [[], [], []]; let j = 0;
  for (let i = 0; i < N; i++) { const t = t0 + i * 100; while (j < P.length - 2 && P[j + 1][0] <= t) j++; const p = P[j], q = P[j + 1], u = Math.max(0, Math.min(1, (t - p[0]) / Math.max(1, q[0] - p[0]))); for (let k = 0; k < 3; k++) X[k].push(p[k + 1] + (q[k + 1] - p[k + 1]) * u); }
  const g = rcRang(P.map(p => Math.sqrt(p[1] * p[1] + p[2] * p[2] + p[3] * p[3])), 0.5) || 1;
  const filtre = (d) => X.map(x => { const s = rcMoy(x, Math.max(1, Math.round(d / 4))), m = rcMoy(s, Math.round(1.5 * d) | 1); return s.map((v, i) => (v - m[i]) / g); });
  /* 1. ressemblance locale à chaque décalage d (en dixièmes de seconde) : S[i] de −1 à 1 */
  const local = (d) => { const V = filtre(d), e = [], c = []; for (let i = 0; i < N; i++) { e.push(V[0][i] * V[0][i] + V[1][i] * V[1][i] + V[2][i] * V[2][i]); if (i + d < N) c.push(V[0][i] * V[0][i + d] + V[1][i] * V[1][i + d] + V[2][i] * V[2][i + d]); }
    const w = Math.max(8, d), C = rcMoy(c, w), E = rcMoy(e, w), S = []; let s = 0; for (let i = 0; i + d < N; i++) { const r = E[i] > 1.5e-4 && E[i + d] > 1.5e-4 ? C[i] / Math.sqrt(E[i] * E[i + d]) : 0; S.push(r); if (r > 0.5) s += r; } return { V, S, E, s }; };
  let per = 0, best = 0; const M = Math.min(65, Math.floor(N * 0.6)), sc = []; for (let d = 5; d <= M; d++) sc[d] = local(d).s; for (let d = 6; d < M; d++) if (sc[d] >= sc[d - 1] && sc[d] >= sc[d + 1] && sc[d] > best) { best = sc[d]; per = d; }
  if (!per || best < 0.8 * per) return vide;
  /* 2. les moments où ça se répète, réunis si la pause entre deux est courte */
  const L = local(per), S = L.S.slice(), Q = S.map(() => per), Z = []; while (S.length < N) { S.push(0); Q.push(per); }   /* le rythme peut ralentir ou accélérer : on accepte les rythmes voisins */
  for (let d = Math.max(5, Math.round(0.8 * per)); d <= Math.min(N - 3, Math.round(1.4 * per)); d += Math.max(1, Math.round(per / 10))) local(d).S.forEach((r, i) => { if (r > S[i] + 0.05) { S[i] = r; Q[i] = d; } });
  S.forEach((r, i) => { if (r <= 0.5) return; const z = Z[Z.length - 1]; if (z && i - z.b <= 2.5 * per) { z.t += (i - z.b) / Q[i]; z.b = i; z.m += r; } else Z.push({ a: i, b: i, m: r, t: 0 }); }); if (!Z.length) return vide;
  const z = Z.reduce((x, y) => y.m > x.m ? y : x), da = Math.max(0, z.a - Math.round(0.4 * per)), fin = Math.min(N - 1, z.b + Q[z.b]), db = Math.min(N - 1, fin + Math.round(0.4 * per)), V = L.V;
  /* 3. la direction qui bouge le plus pendant ces moments */
  const C = [0, 1, 2].map(p => [0, 1, 2].map(q => { let s = 0; for (let i = z.a; i <= fin; i++) s += V[p][i] * V[q][i]; return s; }));
  let w = C[C[0][0] >= C[1][1] && C[0][0] >= C[2][2] ? 0 : C[1][1] >= C[2][2] ? 1 : 2].slice(); const norme = () => { const m = Math.sqrt(w[0] * w[0] + w[1] * w[1] + w[2] * w[2]) || 1; w = w.map(x => x / m); }; for (let i = 0; i < 15; i++) { norme(); w = [0, 1, 2].map(p => C[p][0] * w[0] + C[p][1] * w[1] + C[p][2] * w[2]); } norme();
  const p = []; for (let i = 0; i < N; i++) p.push(V[0][i] * w[0] + V[1][i] * w[1] + V[2][i] * w[2]);
  /* 4. bosses et creux : un par répétition, écartés d'au moins un demi-rythme */
  const A = rcRang(p.slice(z.a, fin + 1).map(Math.abs), 0.75), sommets = (s) => { const c = []; for (let i = Math.max(1, da); i < Math.min(N - 1, db); i++) { const v = s * p[i]; if (v > 0.3 * A && v >= s * p[i - 1] && v > s * p[i + 1]) c.push({ i, v }); } c.sort((x, y) => y.v - x.v); const r = []; c.forEach(x => { if (!r.some(y => Math.abs(y.i - x.i) < 0.6 * per)) r.push(x); }); r.sort((x, y) => x.i - y.i); const m = rcRang(r.map(x => x.v), 0.5);
    while (r.length > 2 && (r[0].v < 0.55 * m || r[0].v > 2.2 * m)) r.shift(); while (r.length > 2 && (r[r.length - 1].v < 0.55 * m || r[r.length - 1].v > 2.2 * m)) r.pop(); return r; };
  const H = sommets(1), K = sommets(-1), reg = (r) => { if (r.length < 3) return 9; const d = r.slice(1).map((x, i) => x.i - r[i].i), m = d.reduce((a, x) => a + x, 0) / d.length; return Math.sqrt(d.reduce((a, x) => a + (x - m) * (x - m), 0) / d.length) / m; };
  /* 5. aux deux bouts, un geste qui ne ressemble pas aux autres (prendre la barre, se relever) n'est pas une répétition */
  const dm = Math.max(3, Math.round(per / 2)), nettoyer = (r) => { for (let tour = 0; tour < 2 && r.length >= 4; tour++) { const F = r.map(b => { const f = []; for (let k = 0; k < 3; k++) for (let i = -dm; i <= dm; i++) { const x = b.i + i; f.push(x >= 0 && x < N ? V[k][x] : 0); } return f; }), c = F[0].map((_, i) => rcRang(F.map(f => f[i]), 0.5));
    const bon = (f) => { let x = 0, y = 0, z = 0; for (let i = 0; i < f.length; i++) { x += f[i] * c[i]; y += f[i] * f[i]; z += c[i] * c[i]; } const q = Math.sqrt(y / (z || 1e-9)); return x / Math.sqrt(y * z || 1e-9) > 0.7 && q > 0.45 && q < 1.9; }; let ote = false; if (!bon(F[0])) { r.shift(); ote = true; } if (r.length > 3 && !bon(F[F.length - 1])) { r.pop(); ote = true; } if (!ote) break; } return r; };
  nettoyer(H); nettoyer(K); const R = (() => { const v = z.t + 1 - 0.4, a = Math.abs(H.length - v), b = Math.abs(K.length - v); return a < b ? H : b < a ? K : reg(H) <= reg(K) ? H : K; })();
  /* 6. les secousses : d'un des deux côtés, les pointes sont plus fortes (demi-tour bras tendus entre deux pompes). Les bouts mous n'en sont pas. */
  const md = (r) => rcRang(r.map(x => x.v), 0.5), D = md(H) > 1.1 * md(K) ? H.slice() : md(K) > 1.1 * md(H) ? K.slice() : [], vm = md(D); while (D.length > 2 && D[0].v < 0.65 * vm) D.shift(); while (D.length > 2 && D[D.length - 1].v < 0.65 * vm) D.pop();
  return { n: R.length, vif: D.map(b => t0 + b.i * 100), t: R.map(b => t0 + b.i * 100), per: Math.round(per) / 10, net: Math.max(0, Math.min(100, Math.round(100 * z.m / (z.b - z.a + 1)))), amp: Math.round(A * 1000) };
}
// <<< compteur commun
/* « Sans toucher » : la série commence sans compter de répétition ; les appuis restent possibles */
function repsDebutGo(st, maintenant, fc) { if (!repsDebutSerie(st, maintenant, fc)) return false; repsCourant(st).cur.go = true; st.dernierAppui = 0; return true; }
/* quel capteur croire pour cet exercice ? D'abord ce qu'il a validé (écart moyen des 10 dernières séries, au moins 3), sinon le bon sens */
const CAP_NOMS = { m: "⌚ Montre", c: "❤️ Ceinture", t: "👆 Appuis" };
function capSeries(base, exo) { const r = []; paires(base.courses).forEach(({ n }) => { const e = n.pompes && exo === "Pompes" ? n.pompes : n.reps && n.reps.exo === exo ? n.reps : null; if (e && Array.isArray(e.caps)) e.caps.forEach(x => { if (x && x.ok && x.v > 0 && x.alg === 2) r.push(x); }); }); return r; }   // alg 2 = calcul réglé sur sa 1re vraie séance (24/12/2026) ; les essais d'avant faussaient la justesse
function capFiable(base, exo, encours) { const l = capSeries(base, exo).concat((encours || []).filter(x => x && x.ok && x.v > 0 && x.alg === 2)).slice(-10), ec = (k) => { const x = l.filter(y => y[k] != null); return x.length >= 3 ? { n: x.length, e: x.reduce((a, y) => a + Math.abs(y[k] - y.v), 0) / x.length } : null; }, m = ec("m"), c = ec("c");
  const bras = /tirage|rowing|traction|biceps|curl|face pull|élévation|elevation|latéral|triceps|rotation|développé|developpe|swing/i.test(exo), avis = bras ? "m" : "c"; if (m && c && m.e !== c.e) return { k: m.e < c.e ? "m" : "c", appris: true, m, c }; return { k: avis, appris: false, m, c }; }
/* pompes, ceinture (25/12/2026) : entre N pompes il y a N − 1 demi-tours bras tendus, et ce sont les secousses les plus nettes. La première ou la dernière
   pompe, plus molle, était parfois oubliée (−1 à chaque série le 25/12). On compte donc les demi-tours + 1. Vérifié sur ses 3 vraies séries du 24/12. */
function capPompes(c, exo) { if (!c || !/^pompes/i.test(String(exo || "").trim()) || !Array.isArray(c.vif) || c.vif.length < 3) return c; const v = c.vif, n = v.length + 1; if (Math.abs(n - c.n) > 1) return c;
  const e = (v[v.length - 1] - v[0]) / (v.length - 1); return Object.assign({}, c, { n, t: [v[0] - e / 2].concat(v.map(x => x + e / 2)) }); }
/* biceps, élévations : le buste bouge à la montée ET à la descente, la ceinture compte double. Si la montre a vu deux fois moins, deux fois plus lentement, on divise. */
function capMoitie(c, m) { if (!c || !m || !(m.n >= 4) || !(c.n > 0) || !(c.per > 0) || !(m.per > 0)) return c; const q = c.n / m.n, p = m.per / c.per; return q > 1.7 && q < 2.4 && p > 1.7 && p < 2.4 ? Object.assign({}, c, { n: Math.round(c.n / 2), t: c.t.filter((_, i) => i % 2 === 0).slice(0, Math.round(c.n / 2)), per: Math.round(c.per * 20) / 10, moitie: true }) : c; }
/* le nombre proposé : les appuis s'il a touché l'écran pour (presque) chaque répétition, sinon le capteur le plus fiable */
function capPropose(cap, k) { const s = Math.max(cap.m || 0, cap.c || 0), a = cap[k], b = cap[k === "m" ? "c" : "m"]; if (cap.t && cap.t >= 0.6 * s) return { v: cap.t, src: "t" }; if (a) return { v: a, src: k }; if (b) return { v: b, src: k === "m" ? "c" : "m" }; return { v: cap.t || 0, src: "t" }; }
/* les heures des n répétitions retenues : celles du capteur choisi si le nombre est le même, sinon réparties régulièrement */
function capHeures(b, sr, v, src, tps, fin) { const l = (src === "t" ? sr.appuis : (tps && tps[src])) || []; if (l.length === v) return { tl: l.map(r1), pile: true }; const pres = l.length > 1 && l.length >= 0.7 * v && l.length <= 1.4 * v, de = pres ? l[0] : sr.deb || 0, z = Math.max(de, Math.min(fin, pres ? l[l.length - 1] : fin));   /* capteur trop loin du vrai nombre : toute la durée de la série */ return { tl: Array.from({ length: v }, (_, i) => r1(v === 1 ? z : de + (z - de) * i / (v - 1))), pile: false }; }
/* fin de série avec les compteurs : la série est rangée tout de suite avec le nombre proposé (rien à perdre), le repos part, puis il valide ou corrige.
   cap = { m, c, t } (null = capteur absent), tps = { m: [s…], c: [s…] } en secondes depuis le début de l'exercice */
function repsFinCap(st, maintenant, fc, cap, tps, k) { const b = repsCourant(st); if (!b || b.phase !== "serie" || !b.cur) return null; const sr = b.cur, p = capPropose(cap, k); if (!(p.v > 0)) return null;
  sr.appuis = sr.tl.slice(); sr.finT = r1(repsT(b, maintenant)); const av = { record: b.record, repos: b.debutRepos }, h = capHeures(b, sr, p.v, p.src, tps, sr.finT); sr.tl = h.tl; if (!h.pile) sr.declare = true; if (!repsFinSerie(st, maintenant, fc)) return null;
  b.debutRepos = sr.finT; sr.cap = Object.assign({}, cap, { alg: 2, v: p.v, src: p.src, ok: false }); sr.capAv = av; b.attendDiff = true; return p; }
/* corrige la dernière série : nouveau nombre et / ou comptes arrivés en retard ; ok = validé par lui */
function repsCapMaj(st, i, v, src, cap, tps, ok, bloc) { const b = bloc || repsCourant(st), sr = b && b.series[i]; v = Math.round(Number(v)); if (!sr || !sr.cap || !(v > 0) || v > 1000) return false;
  if (cap) Object.assign(sr.cap, cap); const h = capHeures(b, sr, v, src, tps, sr.finT); sr.tl = h.tl; if (h.pile) delete sr.declare; else sr.declare = true; sr.man = 0; sr.cap.v = v; sr.cap.src = src; if (ok) sr.cap.ok = true;
  b.record = Math.max(sr.capAv.record, ...b.series.map(x => x.jeu ? 0 : x.tl.length)); st.maj = Math.max(st.maj, st.debut); return true; }
/* série lancée par erreur : on l'enlève, le repos d'avant reprend */
function repsCapAnnuler(st, i) { const b = repsCourant(st), sr = b && b.series[i]; if (!sr || !sr.cap || i !== b.series.length - 1 || b.phase === "serie") return false; b.series.pop(); b.record = sr.capAv.record; b.attendDiff = false; b.phase = b.series.length ? "repos" : "attente"; b.debutRepos = sr.capAv.repos; b.signal = 2; if (!b.series.length) b.t0 = null; return true; }
/* ↩ (29/12/2026) série commencée par erreur : on l'enlève, le repos d'avant reprend. Rend false si elle a déjà des répétitions. */
function repsOuvertureAnnuler(st) { const b = repsCourant(st); if (!b || b.phase !== "serie" || !b.cur || b.cur.tl.length || b.cur.base) return false; b.cur = null; b.phase = b.series.length ? "repos" : "attente"; b.signal = 2; b.attendDiff = false; if (!b.series.length) b.t0 = null; return true; }
/* ↩ reprendre la dernière série : elle continue avec ses répétitions déjà faites (base = le nombre retenu, si les appuis ne le donnent pas). i = numéro du bloc (sinon l'exercice en cours) */
function repsRouvrir(st, maintenant, i) { const k = i == null ? st.index : i, b = st.blocs[k]; if (!b || b.phase === "serie" || !b.series.length) return false; for (let j = k + 1; j < st.blocs.length; j++) if (st.blocs[j].phase === "serie") return false;
  const sr = b.series.pop(), n = sr.tl.length, app = sr.appuis, capte = !!(sr.cap && sr.cap.src !== "t" && Array.isArray(sr.appuis)), T = r1(repsT(b, maintenant)); for (let j = k + 1; j < st.blocs.length; j++) st.blocs[j].aFaire = false; st.index = k; b.fini = false;
  b.record = sr.recAv != null ? sr.recAv : b.record; b.recordBattu = false; b.cur = sr; b.phase = "serie"; b.attendDiff = false; b.aFaire = false; b.signal = 0; ["cap", "capAv", "appuis", "finT", "declare", "ser", "recAv", "etirDit", "diffT", "diffSrc"].forEach(x => { delete sr[x]; }); sr.diff = null; sr.fcFin = null;
  if (b.comptage === "duree") { sr.tl = []; sr.deb = r1(T - n); } else { if (b.comptage === "total" || capte) { sr.tl = capte ? app.slice() : []; sr.base = n; } else delete sr.base; sr.base2 = n; sr.re = T; sr.go = true; } st.dernierAppui = maintenant; st.maj = maintenant; return true; }
/* ✏️ Corriger une séance rangée (24/12/2026) : nombres = [n par série] pour un exercice ; 0 = série enlevée. Garder les heures de début et de fin de chaque série. */
function serieCorrigeable(e) { return !!(e && Array.isArray(e.series) && Array.isArray(e.tl) && e.series.length && !(e.reglage && e.reglage.comptage === "duree") && e.series.reduce((a, x) => a + x, 0) === e.tl.length); }
function seriesCorriger(exo, e, nombres, maintenant) { if (!serieCorrigeable(e) || !Array.isArray(nombres) || nombres.length !== e.series.length) return false; const l = nombres.map(x => Math.round(Number(x))); if (l.some(x => !(x >= 0) || x > 1000) || !l.some(x => x > 0)) return false;
  const tl = e.tl.slice().sort((a, b) => a - b), parts = []; let p = 0; e.series.forEach(k => { parts.push(tl.slice(p, p + k)); p += k; }); const traces = e.corriges || [], change = l.some((x, i) => x !== e.series[i]); let fin = 0;
  const neuf = parts.map((t, i) => { const v = l[i]; if (!v) return []; if (v === t.length) { fin = t[t.length - 1]; return t; } const z = t[t.length - 1], a = t.length > 1 ? t[0] : Math.max(fin, z - 2 * (v - 1), 0); fin = z; return Array.from({ length: v }, (_, k) => r1(v === 1 ? z : a + (z - a) * k / (v - 1))); });
  l.forEach((x, i) => { if (x !== e.series[i]) traces.push({ serie: i + 1, de: e.series[i], a: x, le: maintenant }); }); const garde = l.map((x, i) => i).filter(i => l[i] > 0);
  if (change) { const d = l.map((x, i) => x !== e.series[i] || !!(e.declares && e.declares[i])); if (d.some(Boolean)) e.declares = d; }
  if (e.caps) e.caps = e.caps.map((x, i) => x ? Object.assign({}, x, { v: l[i], ok: true }) : x);
  ["diffs", "sers", "diffsT", "fcs", "charges", "cotes", "declares", "caps", "jeux"].forEach(k => { if (Array.isArray(e[k]) && e[k].length === l.length) e[k] = garde.map(i => e[k][i]); });
  e.series = garde.map(i => l[i]); const P = garde.map(i => neuf[i]); e.tl = [].concat(...P); const n = e.tl.length, pompes = /^Pompes/.test(exo); e.total = n; e.temps = Math.round(e.tl[n - 1]);
  const rep = P.slice(1).map((x, i) => Math.max(0, x[0] - P[i][P[i].length - 1])); e.reposMoy = rep.length ? Math.round(rep.reduce((a, x) => a + x, 0) / rep.length) : 0;
  e.res = nb(n) + " " + (pompes ? "pompe" : "répétition") + (n > 1 ? "s" : "") + " en " + gm(e.temps) + ", " + pl(e.series.length, "série"); if (e.charges && e.charges.some(x => x > 0)) e.res += ", " + chargeTxt(e, e.chargeType === "cm" ? "" : "charge ", "");
  if (traces.length) e.corriges = traces; return true; }
function capTexte(e) { if (!e.caps || !e.caps.some(Boolean)) return []; const nb = (v) => v == null ? "–" : v, L = ["", "🔢 Compteurs — série | ⌚ montre | ❤️ ceinture | 👆 appuis | retenu"]; const S = { m: [], c: [] };
  e.caps.forEach((x, i) => { if (!x) return; L.push((i + 1) + " | " + nb(x.m) + " | " + nb(x.c) + " | " + nb(x.t) + " | " + x.v + (x.ok ? "" : " (pas validé)")); if (x.ok) ["m", "c"].forEach(k => { if (x[k] != null) S[k].push(x[k] - x.v); }); if (x.info) L.push("   " + x.info); });
  ["m", "c"].forEach(k => { if (S[k].length) L.push(CAP_NOMS[k] + " : juste " + S[k].filter(x => !x).length + " fois sur " + S[k].length + ", écart moyen " + v1(S[k].reduce((a, x) => a + Math.abs(x), 0) / S[k].length)); }); return L; }
/* ❤️ (02/01/2027) cardio de toute la séance, séries ET repos : st.cf = une mesure par seconde depuis le début (0 = pas de mesure). P = [heure ms, FC, heure ms, FC…]. Rend le nombre de mesures ajoutées. */
function repsCardio(st, P) { if (!st || !P || !P.length) return 0; const l = st.cf = st.cf || []; let n = 0;
  for (let k = 0; k + 1 < P.length; k += 2) { const i = Math.floor((P[k] - st.debut) / 1000), fc = Math.round(P[k + 1]); if (!(i >= 0) || i >= 6 * 3600 || !(fc >= 25 && fc <= 250)) continue; while (l.length <= i) l.push(0); if (!l[i]) n++; l[i] = fc; if (!(st.cfT >= P[k])) st.cfT = P[k]; }
  return n; }
/* fin de séance → la séance à ranger dans la base (null si aucune répétition). Les pompes gardent la forme de la v31 (note « pompes »). */
function repsSeance(st, maintenant) { const notes = [];
  // 📝 idées notées sur un exercice sans aucune répétition : rattachées à l'exercice fait juste avant (ou après), pour ne rien perdre
  const plein = (b) => b.series.some(x => x.tl.length) || (b.cur && b.cur.tl.length);
  st.blocs.forEach((b, i) => { if (plein(b) || !b.idees || !b.idees.length) return; const v = st.blocs.slice(0, i).reverse().find(plein) || st.blocs.slice(i + 1).find(plein); if (!v) return; v.idees = (v.idees || []).concat(b.idees.map(x => Object.assign({}, x, { s: v.series.length, txt: "(" + b.exo + ") " + x.txt }))); b.idees = []; });
  st.blocs.forEach(b => { const r = repsBilanBloc(b); if (!r) return; const d = r.donnees, repos = d.repos; delete d.repos; let t = r.fin; while (notes.some(n => n.t === t)) t++;
    const fcMax = d.fcs ? Math.max(...d.fcs.map(x => x[1] || 0)) : 0, n = { t }; if (fcMax) n.fc = fcMax; if (r.exo === "Pompes") n.pompes = d; else n.reps = Object.assign({ exo: r.exo }, d); notes.push(n); });
  if (!notes.length) return null; notes.sort((x, y) => x.t - y.t); const s = { id: st.debut, debut: st.debut, act: st.act, close: true, notes };
  if (st.cf && st.cf.some(v => v > 0)) s.cardio = st.cf.slice(0, Math.ceil((notes[notes.length - 1].t - st.debut) / 1000) + 300);   // jusqu'à 5 min après la dernière répétition
  return s; }
/* séries d'un exercice à partir de l'heure de chaque répétition : durée de chaque série et repos avant elle */
function seriesDetail(e) { const tl = (e.tl || []).slice().sort((x, y) => x - y), cs = e.series || [], sers = []; let i = 0;
  if (cs.length && cs.reduce((a, x) => a + x, 0) === tl.length) cs.forEach(k => { sers.push(tl.slice(i, i + k)); i += k; }); else { let c = null; tl.forEach((t, k) => { if (!c || t - tl[k - 1] > 5) { c = []; sers.push(c); } c.push(t); }); }
  return sers.filter(x => x.length).map((x, k) => ({ n: x.length, duree: x[x.length - 1] - x[0], repos: k ? x[0] - sers[k - 1][sers[k - 1].length - 1] : null })); }
/* 🎯 essai 79 : colonne « ralentissement → réserve » du détail (séries comptées appui par appui seulement) */
function rirCellule(e, i) { if (e.declares && e.declares[i] || estJeu(e, i)) return "–"; const tl = (e.tl || []).slice().sort((x, y) => x - y), cs = e.series || []; if (!cs.length || cs.reduce((a, x) => a + x, 0) !== tl.length) return "–";
  let k = 0; for (let j = 0; j < i; j++) k += cs[j]; const r = repsReserve(tl.slice(k, k + cs[i]), e.rirRf ? { Rf: e.rirRf, n: 1 } : null); return r ? (r.pct >= 0 ? "+" : "") + r.pct + " % → " + rirTxt(r.rir) : "–"; }
const seriesTxt = (e) => (e.series || []).map((n, i) => n + (e.cotes && e.cotes[i] ? e.cotes[i] : "")).join("-");
function tableSeries(D, nom, e) { D.push("", nom + " — série | répétitions | durée | repos avant | charge | difficulté | FC départ/max/fin | ralentissement → réserve estimée");
  if (e.reglage) D.push("Réglages utilisés : " + [e.reglage.series ? pl(e.reglage.series, "série") + " prévues" : "séries libres", "objectif " + (e.reglage.obj || "libre"), "repos " + (e.reglage.repos ? gm(e.reglage.repos) : "libre"), e.reglage.comptage === "total" ? "total donné en fin de série" : e.reglage.comptage === "duree" ? "durée en secondes (1 = 1 seconde tenue)" : "un appui par répétition", e.reglage.cote === "alterne" ? "un côté à la fois" : ""].filter(Boolean).join(" · "));
  seriesDetail(e).forEach((x, i) => D.push((i + 1) + (e.cotes && e.cotes[i] ? " (" + (e.cotes[i] === "G" ? "gauche" : "droite") + ")" : "") + (e.declares && e.declares[i] ? " ✋" : "") + " | " + x.n + " | " + Math.round(x.duree) + " s | " + (x.repos == null ? "–" : gm(x.repos)) + " | " + (e.charges && e.charges[i] ? chargeVal(e.charges[i], e.chargeType) : "–") + " | " + (e.diffs && e.diffs[i] != null && DIFF[e.diffs[i]] ? DIFF[e.diffs[i]] : "–") + " | " + (e.fcs && e.fcs[i] ? e.fcs[i].map(v => v || "–").join("/") : "–") + " | " + rirCellule(e, i)));
  if (e.combo) D.push("🔗 Combo sans repos : " + e.combo.join(" → ") + ". « Repos avant » compte aussi l'autre exercice.");
  D.push(...capTexte(e), ...jeuTexte(e));
  (e.corriges || []).forEach(x => D.push("✏️ Corrigé après coup (" + dateHeure(x.le) + ") : série " + x.serie + ", " + (x.charge ? "charge " + (x.de ? kg(x.de) : "pas notée") + " → " + (x.a ? kg(x.a) : "pas notée") : x.de + " → " + (x.a || "enlevée"))));
  if (e.etirs && e.etirs.length) D.push("🧍 Étirements au repos (pas comptés comme des séries) : " + etirsTxt(e));
  (e.idees || []).forEach(x => D.push("📝 " + (x.s ? "après la série " + x.s : "avant la 1re série") + " (" + hhmm(x.h) + ") : " + x.txt));
  if (e.manuels) D.push(pl(e.manuels, "répétition ajoutée", "répétitions ajoutées") + " avec +1"); if (e.declares && e.declares.some(Boolean)) D.push("✋ = total donné en fin de série (heure de chaque répétition estimée)");
  const f = fantRepsBilan(e); if (f) { D.push("", "👻 Fantôme : " + f.nom + " — " + f.texte, "Série | Moi | Fantôme | Écart | Écart total"); f.lignes.forEach(l => D.push([l.n, l.moi == null ? "–" : l.moi, l.lui == null ? "–" : l.lui, l.moi == null || l.lui == null ? "–" : signe(l.moi - l.lui), signe(l.cumul)].join(" | "))); } }
function rapportReps(seance, version) { const T = ["SÉANCE — " + actInfo(seance.act).nom + " — " + dateHeure(seance.debut) + (version ? " (APK " + version + ")" : "")], D = [];
  seance.notes.forEach(n => { const e = n.reps || n.pompes, nom = n.reps ? n.reps.exo : "Pompes"; if (!e) return;
    const fb = fantRepsBilan(e); if (fb) T.push("👻 " + nom + " contre le fantôme (" + fb.nom + ") : " + fb.texte);
    T.push(nom + " : " + e.res + (e.obj ? " (objectif " + e.obj + (e.total >= e.obj ? " atteint" : " : il manque " + (e.obj - e.total)) + ")" : "") + (e.reposMoy ? ", repos moyen " + gm(e.reposMoy) : "")); tableSeries(D, nom, e); });
  const resume = T.join("\n"); return { resume, tout: resume + "\n" + D.join("\n") }; }

/* ===== 📉 VFC et seuil aérobie (essai 71, validé le 11/12/2026) =====
   R.rr = paires à plat [seconde, ms, seconde, ms…] (intervalles RR de la H10).
   DFA alpha 1 sur 2 minutes glissantes, toutes les 10 s : ~1 = facile, 0,75 = seuil aérobie, 0,5 = approche du seuil anaérobie.
   Artefact = battement à plus de 20 % de la médiane de ses voisins (ou hors 300-2000 ms) : écarté ; fenêtre gardée seulement à 5 % d'artefacts ou moins. */
function rrListe(R) { const a = R && R.rr, l = []; if (!Array.isArray(a)) return l; for (let i = 0; i + 1 < a.length; i += 2) if (a[i] >= 0 && a[i + 1] > 0) l.push([a[i], a[i + 1]]); return l; }
function rrArtefacts(L) { const n = L.length, ok = new Array(n); for (let i = 0; i < n; i++) { const v = L[i][1], w = [];
    for (let k = Math.max(0, i - 5); k <= Math.min(n - 1, i + 5); k++) if (k !== i) w.push(L[k][1]); w.sort((a, b) => a - b);
    const m = w.length ? w[Math.floor(w.length / 2)] : v, ecart = (a) => a == null || Math.abs(v - a) > 0.2 * a;
    /* essai 74 : une vraie respiration profonde fait monter plusieurs battements d'affilée (le voisin suit) ; un faux battement reste seul */
    ok[i] = v >= 300 && v <= 2000 && v >= 0.6 * m && v <= 1.6 * m && !(Math.abs(v - m) > 0.2 * m && ecart(i > 0 ? L[i - 1][1] : null) && ecart(i < n - 1 ? L[i + 1][1] : null)); } return ok; }
function dfaA1(x) { const n = x.length; if (n < 50) return null; const moy = x.reduce((a, v) => a + v, 0) / n, y = new Array(n); let c = 0; for (let i = 0; i < n; i++) { c += x[i] - moy; y[i] = c; }
  const lx = [], ly = [];
  for (let s = 4; s <= 16; s++) { const nb = Math.floor(n / s); if (nb < 2) continue; let f = 0; const sx = s * (s - 1) / 2, sxx = (s - 1) * s * (2 * s - 1) / 6;
    for (let b = 0; b < nb; b++) { const o = b * s; let sy = 0, sxy = 0; for (let k = 0; k < s; k++) { sy += y[o + k]; sxy += k * y[o + k]; }
      const p = (s * sxy - sx * sy) / (s * sxx - sx * sx), q = (sy - p * sx) / s; for (let k = 0; k < s; k++) { const r = y[o + k] - (p * k + q); f += r * r; } }
    const F = Math.sqrt(f / (nb * s)); if (F > 0) { lx.push(Math.log(s)); ly.push(Math.log(F)); } }
  const d = droite(lx, ly); return d ? d.pente : null; }
function droite(X, Y) { const n = X.length; if (n < 2) return null; let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0; for (let i = 0; i < n; i++) { sx += X[i]; sy += Y[i]; sxx += X[i] * X[i]; sxy += X[i] * Y[i]; syy += Y[i] * Y[i]; }
  const den = n * sxx - sx * sx; if (!den) return null; const pente = (n * sxy - sx * sy) / den, dy = n * syy - sy * sy; return { pente, orig: (sy - pente * sx) / n, r: dy > 0 ? (n * sxy - sx * sy) / Math.sqrt(den * dy) : 0 }; }
function vfcSuivi(R, pas, fen) { pas = pas || 10; fen = fen || 120; const L = rrListe(R); if (L.length < 60) return null; const ok = rrArtefacts(L), fin = L[L.length - 1][0], P = [];
  const W = R.velo && Array.isArray(R.velo.l) ? R.velo.l : null; let a = 0, b = 0, wa = 0;
  for (let t = fen; t <= fin + pas - 1; t += pas) { while (a < L.length && L[a][0] <= t - fen) a++; while (b < L.length && L[b][0] <= t) b++; const n = b - a; if (n < 60) continue;
    const propres = []; for (let i = a; i < b; i++) if (ok[i]) propres.push(L[i][1]); const art = (n - propres.length) / n, a1 = dfaA1(propres); if (a1 == null) continue;
    const pt = { s: t, a1: Math.round(a1 * 100) / 100, fc: Math.round(60000 * propres.length / propres.reduce((x, v) => x + v, 0)), art: Math.round(art * 1000) / 10, ok: art <= 0.05 };
    if (W) { let sw = 0, nw = 0; while (wa < W.length && W[wa][0] <= t - fen) wa++; for (let i = wa; i < W.length && W[i][0] <= t; i++) if (W[i][1] >= 0) { sw += W[i][1]; nw++; } if (nw) pt.w = Math.round(sw / nw); }
    P.push(pt); }
  const tot = ok.length, bons = ok.filter(Boolean).length;
  return { points: P, battements: tot, artefacts: tot ? Math.round((tot - bons) / tot * 1000) / 10 : 0, seuils: vfcSeuils(P) }; }
/* Seuils : droite FC = f(alpha 1) (et watts = f(alpha 1)) sur les points fiables entre 0,3 et 1,2, comme dans les études sur la rampe. */
function vfcSeuils(P) { const Q = P.filter(p => p.ok && p.a1 >= 0.3 && p.a1 <= 1.2); if (Q.length < 8) return { ok: false, raison: "pas assez de mesures fiables entre alpha 1 = 1,2 et 0,3 (" + Q.length + " sur 8 minimum)" };
  const a1s = Q.map(p => p.a1); if (Math.max(...a1s) < 0.8 || Math.min(...a1s) > 0.7) return { ok: false, raison: "alpha 1 n'est pas passé sous 0,75 (effort resté facile ?)" };
  const d = droite(a1s, Q.map(p => p.fc)); if (!d || d.pente >= 0) return { ok: false, raison: "FC et alpha 1 ne suivent pas la même ligne (mesures trop dispersées)" };
  const r = { ok: true, points: Q.length, r: Math.round(Math.abs(d.r) * 100) / 100, fc75: Math.round(d.orig + d.pente * 0.75), fc50: Math.round(d.orig + d.pente * 0.5) };
  const Qw = Q.filter(p => p.w != null); if (Qw.length >= 8) { const dw = droite(Qw.map(p => p.a1), Qw.map(p => p.w)); if (dw && dw.pente < 0) { r.w75 = Math.round(dw.orig + dw.pente * 0.75); r.w50 = Math.round(dw.orig + dw.pente * 0.5); } }
  return r; }
function v2(x) { return x == null ? "–" : x.toFixed(2).replace(".", ","); }
function vfcTxt(R) { const V = vfcSuivi(R); if (!V) return []; const S = V.seuils, T = ["", "📉 VFC (DFA alpha 1) : " + nb(V.battements) + " battements, " + String(V.artefacts).replace(".", ",") + " % d'artefacts" + (V.artefacts > 5 ? " ⚠️ ceinture à mouiller ou resserrer" : "")];
  if (S.ok) { T.push("Seuil aérobie (alpha 1 = 0,75) : FC " + S.fc75 + (S.w75 != null ? " · " + S.w75 + " W" : "") + " — approche du seuil anaérobie (0,5) : FC " + S.fc50 + (S.w50 != null ? " · " + S.w50 + " W" : ""));
    T.push("Calcul sur " + S.points + " mesures fiables, accord FC / alpha 1 : " + String(S.r).replace(".", ",") + " (1 = parfait)"); }
  else T.push("Seuil : pas calculé — " + S.raison + ".");
  T.push("Heure | FC | " + (R.velo ? "Watts | " : "") + "alpha 1 | artefacts");
  V.points.filter(p => p.s % 60 === 0).forEach(p => T.push(heure(R.debut + p.s * 1000) + " | " + p.fc + " | " + (R.velo ? (p.w != null ? p.w : "–") + " | " : "") + v2(p.a1) + " | " + String(p.art).replace(".", ",") + " %" + (p.ok ? "" : " ⚠️")));
  return T; }
function rrTexte(R) { const L = rrListe(R); if (!L.length) return ""; const T = ["RR BRUTS — " + actInfo(R.act).nom + " — " + dateHeure(R.debut) + " — " + L.length + " battements", "seconde : intervalles en ms"]; let s = -1, cur = null;
  L.forEach(x => { if (x[0] !== s) { if (cur) T.push(cur.join(" ")); s = x[0]; cur = [s + ":"]; } cur.push(x[1]); }); if (cur) T.push(cur.join(" ")); return T.join("\n"); }

/* ===== 🧘 VFC de repos dans les moments calmes (essai 82, validé le 12/12/2026) =====
   Seulement pour les activités créées par l'utilisateur (travail : Vrd, chantier…), pas Course, Tennis, Pompes, Muscu, Vélo, Marche, Home-trainer.
   Moment calme = au moins 5 min de suite sans impact et mouvement moyen ≤ 0,03 g (3 s agitées tolérées), cœur stable (écart ≤ 15 entre minutes).
   Les 30 premières secondes sont retirées (le cœur se pose). VFC = RMSSD sur les battements propres consécutifs ; fiable si ≤ 1 % d'artefacts.
   Valeur de la journée = le plus long moment calme fiable. Comparée aux 7 dernières journées de la même activité (feu comme les tests VFC). */
const CALME_MIN = 300, CALME_POSE = 30, CALME_MVT = 30, CALME_FC = 15;
const vfcCalmeAct = (a) => !!a && !ACTS.some(x => x[0] === a) && a !== "vfc";
function calmesSegments(R) { const L = (R.l || []).slice().sort((a, b) => a[0] - b[0]), out = []; let a = null, der = null, agite = 0;
  const fermer = () => { if (a != null && der - a >= CALME_MIN) out.push([a, der]); a = null; agite = 0; };
  L.forEach(x => { const calme = !(x[4] > 0) && (x[2] == null || x[2] <= CALME_MVT);
    if (a != null && x[0] - der > 6) fermer();
    if (calme) { if (a == null) a = x[0]; der = x[0]; agite = 0; } else if (a != null && ++agite > 3) fermer(); });
  fermer();
  return out.filter(([d, f]) => { const m = new Map(); L.forEach(x => { if (x[0] >= d + CALME_POSE && x[0] <= f && x[1] > 0) { const k = Math.floor(x[0] / 60); if (!m.has(k)) m.set(k, []); m.get(k).push(x[1]); } });
    const moy = [...m.values()].filter(v => v.length >= 20).map(v => v.reduce((s, y) => s + y, 0) / v.length); return moy.length && Math.max(...moy) - Math.min(...moy) <= CALME_FC; }); }
function vfcCalme(R) { if (!R || !Array.isArray(R.rr)) return null; const S = calmesSegments(R); if (!S.length) return { moments: [] };
  const L = rrListe(R), ok = rrArtefacts(L), moments = S.map(([d, f]) => { const a = d + CALME_POSE; let n = 0, bons = 0, som = 0, sd = 0, nd = 0;
    for (let i = 0; i < L.length; i++) { const t = L[i][0]; if (t < a || t > f) continue; n++; if (!ok[i]) continue; bons++; som += L[i][1];
      if (i > 0 && ok[i - 1] && L[i - 1][0] >= a) { const e = L[i][1] - L[i - 1][1]; sd += e * e; nd++; } }
    if (bons < 100 || nd < 80) return { de: d, a: f, n, fiable: false };
    const rm = Math.sqrt(sd / nd), art = Math.round((n - bons) / n * 1000) / 10; return { de: d, a: f, n, art, rmssd: Math.round(rm * 10) / 10, ln: Math.round(Math.log(rm) * 100) / 100, fc: Math.round(60000 * bons / som), fiable: art <= 1 }; });
  const f = moments.filter(m => m.fiable).sort((x, y) => (y.a - y.de) - (x.a - x.de)); return { moments, jour: f[0] || null }; }
function vfcCalmeHisto(base, R, act) { const l = []; if (!base) return l;
  paires(base.courses || []).forEach(({ c, n }) => { const Q = n.h10rec; if (!Q || Q === R || Q.debut >= R.debut || (Q.act || c.act) !== act) return; const v = vfcCalme(Q); if (v && v.jour) l.push(Object.assign({ t: Q.debut }, v.jour)); });
  return l.sort((a, b) => a.t - b.t); }
function vfcCalmeTxt(R, base, act) { act = act || (R && R.act); if (!vfcCalmeAct(act) || !Array.isArray(R.rr) || !R.rr.length) return [];
  const V = vfcCalme(R), h = (s) => heure(R.debut + s * 1000), T = ["", "🧘 VFC de repos (moments calmes d'au moins 5 min, sans bouger)"];
  if (!V || !V.moments.length) { T.push("Pas de mesure : aucun moment calme d'au moins 5 min."); return T; }
  V.moments.forEach(m => T.push("- " + h(m.de) + " à " + h(m.a) + " (" + Math.round((m.a - m.de) / 60) + " min) : " + (m.rmssd != null ? "VFC " + String(m.rmssd).replace(".", ",") + " ms · FC " + m.fc + " · " + String(m.art).replace(".", ",") + " % d'artefacts" : "pas assez de battements") + (m.fiable ? (m === V.jour ? " ← valeur du jour" : "") : " ⚠️ pas fiable")));
  if (!V.jour) { T.push("Pas de valeur du jour : aucun moment calme fiable (trop d'artefacts)."); return T; }
  const H = vfcCalmeHisto(base, R, act), ref = H.slice(-7);
  if (ref.length) T.push("Journées précédentes : " + ref.map(x => jourCourt(x.t) + " " + String(x.rmssd).replace(".", ",")).join(" · ") + " ms");
  if (ref.length < 7) T.push("Pas encore de feu : " + ref.length + " journée" + (ref.length > 1 ? "s" : "") + " sur 7 pour connaître ton habitude.");
  else { const v = vfcFeu(ref.map(x => Object.assign({ type: "calme" }, x)), Object.assign({ t: R.debut, type: "calme" }, V.jour)); T.push(v.feu + " " + FEU_TXT[v.feu] + " (habitude : " + String(v.moy).replace(".", ",") + " ms, FC " + v.fcMoy + ")"); }
  return T; }

/* ===== 🧘 Tests VFC au repos (essai 73, validé le 11/12/2026) =====
   Réveil et avant séance (assis — réveil allongé jusqu'au 14/12/2026) : 1 min pour se poser + 2 min de mesure. Après séance : 5 min assis, chute de FC à 1 et 2 min
   (si commencé dans les 2 min après la fin) et VFC sur les 2 dernières minutes. VFC = RMSSD (ms) sur les battements propres consécutifs.
   Feu : comparé aux 7 derniers tests fiables du même type (après séance : même délai après la séance), quel que soit le nombre de jours. */
const VFC_TYPES = { reveil: { ic: "🌅", nom: "Réveil", stab: 60, dur: 180, pos: "assis" }, avant: { ic: "🎾", nom: "Avant séance", stab: 60, dur: 180, pos: "assis" }, apres: { ic: "🛑", nom: "Après séance", stab: 180, dur: 300, pos: "assis" }, ortho: { ic: "🧍", nom: "Couché → debout", stab: 60, dur: 240, lever: 120, pos: "allongé, puis debout" } };
function vfcRepos(R, type) { const T = VFC_TYPES[type] || VFC_TYPES.reveil, L = rrListe(R); if (L.length < 30) return null; const ok = rrArtefacts(L);
  const garde = (i) => L[i][0] >= T.stab; let n = 0, bons = 0, sd = 0, nd = 0, som = 0;
  for (let i = 0; i < L.length; i++) { if (!garde(i)) continue; n++; if (!ok[i]) continue; bons++; som += L[i][1]; if (i > 0 && ok[i - 1] && garde(i - 1)) { const d = L[i][1] - L[i - 1][1]; sd += d * d; nd++; } }
  if (bons < 30 || nd < 20) return null; const rmssd = Math.sqrt(sd / nd), r = { n, art: Math.round((n - bons) / n * 1000) / 10, rmssd: Math.round(rmssd * 10) / 10, ln: Math.round(Math.log(rmssd) * 100) / 100, fc: Math.round(60000 * bons / som), duree: L[L.length - 1][0] };
  r.fiable = r.art <= 5;
  { const rp = respiration(L, T.stab, type === "ortho" ? T.lever : 1e9, 0.1, 0.6); if (rp) r.resp = rp.br; }
  if (type === "ortho") { const seg = (a, b) => { let s2 = 0, n2 = 0, sm = 0, nb2 = 0; for (let i = 1; i < L.length; i++) { if (L[i][0] < a || L[i][0] > b || !ok[i] || !ok[i - 1]) continue; const d = L[i][1] - L[i - 1][1]; s2 += d * d; n2++; } for (let i = 0; i < L.length; i++) if (L[i][0] >= a && L[i][0] <= b && ok[i]) { sm += L[i][1]; nb2++; }
      return nb2 >= 10 && n2 >= 8 ? { fc: Math.round(60000 * nb2 / sm), rmssd: Math.round(Math.sqrt(s2 / n2) * 10) / 10 } : null; };
    const C = seg(T.stab, T.lever), D = seg(T.lever + 60, T.dur), pic = L.filter((x, i) => x[0] >= T.lever && x[0] <= T.lever + 40 && ok[i]).reduce((m, x) => Math.max(m, Math.round(60000 / x[1])), 0);
    if (!C || !D) return null; Object.assign(r, { fc: C.fc, rmssd: C.rmssd, ln: Math.round(Math.log(C.rmssd) * 100) / 100, fcDebout: D.fc, rmssdDebout: D.rmssd, montee: D.fc - C.fc, pic: pic || null }); r.fiable = r.art <= 8; }
  if (type === "apres") { const fcA = (a, b) => { const v = (R.l || []).filter(x => x[0] >= a && x[0] <= b && x[1] > 0).map(x => x[1]); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
    const f0 = fcA(0, 9), f1 = fcA(55, 65), f2 = fcA(115, 125); if (f0 != null) { r.fc0 = Math.round(f0); if (f1 != null) r.chute1 = Math.round(f0 - f1); if (f2 != null) r.chute2 = Math.round(f0 - f2); } }
  return r; }
function vfcFinSeance(base, avant) { let m = null; paires(base.courses || []).forEach(({ c, n }) => { const R = n.h10rec; if (!R || R.importe || R.act === "vfc") return;
    const fin = R.fin || (R.debut + ((R.l || []).length ? R.l[R.l.length - 1][0] * 1000 : 0)); if (fin <= avant + 60000 && (!m || fin > m.fin)) m = { fin, act: R.act || c.act || "footing" }; }); return m; }
const VFC_DELAIS = [[0, 5, "0-5 min"], [5, 30, "5-30 min"], [30, 60, "30-60 min"], [60, 180, "1-3 h"], [180, 1e9, "plus de 3 h"]];
const vfcDelai = (min) => VFC_DELAIS.find(d => min >= d[0] && min < d[1]) || VFC_DELAIS[VFC_DELAIS.length - 1];
/* Essai 88 (15/12/2026) : test du réveil fait ASSIS (enchaîné avec la tension). Chaque test garde sa position (e.pos) ;
   les anciens tests du réveil sans position : allongé avant le 15/12/2026 (heure de La Réunion), assis à partir de là. */
const VFC_ASSIS_DEPUIS = 1797278400000;   // 15/12/2026 00:00 (UTC+4)
const vfcPos = (x) => x.pos || (x.type === "reveil" ? (x.t >= VFC_ASSIS_DEPUIS ? "assis" : "allongé") : (VFC_TYPES[x.type] || {}).pos || "");
const vfcNom = (x) => { const T = VFC_TYPES[x.type] || {}; return (T.nom || x.type) + (x.type === "reveil" ? " (" + vfcPos(x) + ")" : ""); };
function vfcTests(base) { return lireListe(base.reglages["vfc-tests"]).filter(x => x && x.t && x.type).sort((a, b) => a.t - b.t); }
function vfcFeu(liste, e) { const memes = liste.filter(x => x.t < e.t && x.type === e.type && vfcPos(x) === vfcPos(e) && x.fiable && x.ln != null && (e.type !== "apres" || (x.apres && e.apres && vfcDelai(x.apres.min)[2] === vfcDelai(e.apres.min)[2])));
  const ref = memes.slice(-7); if (ref.length < 7) return { feu: null, n: ref.length };
  if (e.type === "ortho" && e.montee != null) { const mm = ref.filter(x => x.montee != null), mo = mm.length ? mm.reduce((a, x) => a + x.montee, 0) / mm.length : null; if (mo != null) { const ec = e.montee - mo, f2 = !e.fiable ? null : ec <= 3 ? "🟢" : ec <= 6 ? "🟠" : "🔴";
    return { feu: f2, n: 7, moy: Math.round(Math.exp(ref.reduce((a, x) => a + x.ln, 0) / 7) * 10) / 10, fcMoy: Math.round(ref.reduce((a, x) => a + x.fc, 0) / 7), monteeMoy: Math.round(mo) }; } }
  const m = ref.reduce((a, x) => a + x.ln, 0) / 7, sd = Math.max(0.05, Math.sqrt(ref.reduce((a, x) => a + (x.ln - m) ** 2, 0) / 6)), moyR = Math.round(Math.exp(m) * 10) / 10;
  const feu = !e.fiable ? null : e.ln >= m - 0.5 * sd ? "🟢" : e.ln >= m - sd ? "🟠" : "🔴"; return { feu, n: 7, moy: moyR, fcMoy: Math.round(ref.reduce((a, x) => a + x.fc, 0) / 7) }; }
function vfcTestNoter(base, R, type) { const r = vfcRepos(R, type); if (!r) return null; const e = Object.assign({ t: R.debut, type, pos: (VFC_TYPES[type] || VFC_TYPES.reveil).pos }, r, { rr: rrListe(R).map(x => x[1]) });
  if (type === "apres") { const f = vfcFinSeance(base, R.debut); if (f) e.apres = { min: Math.max(0, Math.round((R.debut - f.fin) / 60000)), act: f.act }; else e.apres = { min: 999, act: "" }; }
  const l = lireListe(base.reglages["vfc-tests"]); l.push(e); base.reglages["vfc-tests"] = JSON.stringify(l.slice(-500)); e.verdict = vfcFeu(vfcTests(base), e); return e; }
const FEU_TXT = { "🟢": "en forme, comme d'habitude ou mieux", "🟠": "un peu en dessous de ton habitude", "🔴": "nettement en dessous : récupération conseillée" };
function vfcTestTxt(e, liste) { const T = VFC_TYPES[e.type] || VFC_TYPES.reveil, v = e.verdict || vfcFeu(liste || [], e), L = [];
  L.push("🧘 TEST VFC — " + T.ic + " " + vfcNom(e) + " — " + dateHeure(e.t) + (e.apres ? " — " + (e.apres.min >= 999 ? "pas de séance avant" : e.apres.min + " min après " + actInfo(e.apres.act).nom.toLowerCase()) : ""));
  L.push("VFC (RMSSD) : " + String(e.rmssd).replace(".", ",") + " ms · FC de repos : " + e.fc + " · " + e.n + " battements, " + String(e.art).replace(".", ",") + " % d'artefacts" + (e.fiable ? "" : " ⚠️ pas fiable (ceinture à mouiller ou resserrer, ne pas bouger)"));
  if (e.type === "ortho") L.push("Couché : FC " + e.fc + ", VFC " + String(e.rmssd).replace(".", ",") + " ms · Debout : FC " + e.fcDebout + ", VFC " + String(e.rmssdDebout).replace(".", ",") + " ms · Montée en te levant : +" + e.montee + (e.pic ? " (pic " + e.pic + ")" : "") + (v.monteeMoy != null ? " — habitude +" + v.monteeMoy : ""));
  if (e.resp) L.push("Respiration estimée : " + e.resp + " par minute");
  if (e.type === "apres") L.push(e.apres && e.apres.min <= 2 && e.chute1 != null ? "Chute de FC : −" + e.chute1 + " en 1 min" + (e.chute2 != null ? ", −" + e.chute2 + " en 2 min" : "") + " (départ " + e.fc0 + ")" : "Chute de FC à 1 et 2 min : pas mesurée (test commencé plus de 2 min après la fin de la séance)");
  L.push(v.feu ? v.feu + " " + FEU_TXT[v.feu] + " (habitude : " + String(v.moy).replace(".", ",") + " ms, FC " + v.fcMoy + (e.type === "apres" ? ", tests faits " + vfcDelai(e.apres.min)[2] + " après la séance" : "") + ")" : e.fiable ? "Pas encore de feu : " + v.n + " test" + (v.n > 1 ? "s" : "") + " de ce type (même position) sur 7" + (e.type === "apres" ? " (même délai : " + vfcDelai(e.apres ? e.apres.min : 999)[2] + ")" : "") : "Pas de feu : mesure pas fiable.");
  return L.join("\n"); }
function vfcTestsTableTxt(base) { const l = vfcTests(base); if (!l.length) return ""; const T = ["🧘 TESTS VFC AU REPOS (" + l.length + ")", "Date | Heure | Test | Après séance | FC repos | VFC (ms) | Artefacts | Feu"];
  l.slice().reverse().forEach(e => { const v = vfcFeu(l, e); T.push(jourCourt(e.t) + " | " + heure(e.t) + " | " + vfcNom(e) + " | " + (e.apres ? (e.apres.min >= 999 ? "–" : e.apres.min + " min" + (e.chute1 != null && e.apres.min <= 2 ? " (−" + e.chute1 + " en 1 min)" : "")) : e.type === "ortho" && e.montee != null ? "debout +" + e.montee : "") + " | " + e.fc + " | " + String(e.rmssd).replace(".", ",") + " | " + String(e.art).replace(".", ",") + " %" + (e.fiable ? "" : " ⚠️") + " | " + (v.feu || v.n + "/7")); });
  return T.join("\n"); }

/* ===== 📋 Détail d'une séance, à coller dans la conversation (validé le 13/11/2026) =====
   Enregistrement H10 : minute par minute (cardio moyen/max, impacts, mouvement) et heure exacte de chaque trou.
   Pompes et exercices : série par série. Autres séances : chaque note avec son heure. */
function manquesH10(R) { const L = R.l || [], fin = R.fin ? Math.round((R.fin - R.debut) / 1000) : (L.length ? L[L.length - 1][0] + 1 : 0), trous = []; let petits = 0, prec = -1;
  const vu = (jusqua) => { const m = jusqua - prec - 1; if (m > 5) trous.push({ a: prec + 1, duree: m }); else if (m >= 1) petits += m; };
  L.forEach(x => { vu(x[0]); prec = x[0]; }); vu(fin); return { trous, petits, fin }; }
function detailH10(T, R, imp, base, actL) { if (R.echaufInclus) T.push(echaufInclusTxt(R)); const L = R.l || [], b = bilanEnregistrement(R), m = manquesH10(R), h = (sec) => heureS(R.debut + sec * 1000), g = b.gps, G = g && g.ok ? R.gps : null;
  if (g) lignesGps(T, g); if (R.velo) lignesVelo(R).forEach(x => T.push(x));
  if (b.charge != null) T.push("Charge d'entraînement (méthode COROS) : " + b.charge + " (FC repos " + b.profil.repos + ", FC max " + b.profil.max + ")");
  if (b.sansCeinture && g) T.push("Sans ceinture : pas de cardio ni de mouvement.");
  else { T.push("Enregistré " + hm(b.enregistre) + " sur " + hm(b.ecoule) + " · FC moy " + (b.fcMoy || "–") + " / max " + (b.fcMax || "–") + " · " + (b.sansMouvement ? "pas de mesure de mouvement" : pl(b.impacts, "impact") + (impTexte(R, imp) ? " (réglage " + impTexte(R, imp) + ")" : "") + " · actif " + hm(b.actif)));
    T.push("", m.trous.length ? "Trous (plus de 5 s sans mesure) : " + m.trous.length : "Trous (plus de 5 s sans mesure) : aucun"); m.trous.forEach(x => T.push("- de " + h(x.a) + " à " + h(x.a + x.duree) + " (" + (x.duree < 60 ? x.duree + " s" : gm(x.duree)) + ")"));
    if (m.petits) T.push("Petits manques (1 à 5 s) : " + m.petits + " s en tout");
    if ((R.deconnexions || []).length) { T.push("Coupures de la ceinture : " + R.deconnexions.length); R.deconnexions.forEach(x => T.push("- " + h(x[0]) + " pendant " + dureeCourte(x[1]))); }
    if (R.coupures) T.push("Reprises après fermeture de l'appli : " + R.coupures); }
  lignesRelief(R, base).forEach(x => T.push(x)); lignesPod(R).forEach(x => T.push(x)); lignesTennis(R).forEach(x => T.push(x));
  if (G) tablesGps(T, R, g);
  const fb = fantBilan(R); if (fb) lignesFantome(T, fb);
  vfcTxt(R).forEach(x => T.push(x)); vfcCalmeTxt(R, base, R.act || actL).forEach(x => T.push(x)); respTxt(R, R.act || actL).forEach(x => T.push(x)); recupTxt(R, FC_PROFIL).forEach(x => T.push(x)); zonesTxt(R, FC_PROFIL).forEach(x => T.push(x)); teTxt(R, base).forEach(x => T.push(x));
  T.push("", "Minute | " + (G ? "Distance (m) | Allure | " : "") + "FC moy | FC max | Impacts | Mouvement moy (g) | Force max (g) | Secondes");
  const parMin = new Map(); L.forEach(x => { const k = Math.floor(x[0] / 60); if (!parMin.has(k)) parMin.set(k, []); parMin.get(k).push(x); });
  if (G) for (let k = 0; k * 60 < G.duree; k++) if (!parMin.has(k)) parMin.set(k, []);
  [...parMin.keys()].sort((x, y) => x - y).forEach(k => { const v = parMin.get(k), fcs = v.map(x => x[1]).filter(Boolean); let gps = "";
    if (G) { const fin = Math.min((k + 1) * 60, G.duree), d = Math.max(0, gpsDistA(G, fin) - gpsDistA(G, k * 60)); gps = Math.round(d) + " | " + allureTxt(d, fin - k * 60) + " | "; }
    T.push(heure(R.debut + k * 60000) + " | " + gps + (fcs.length ? Math.round(fcs.reduce((a, x) => a + x, 0) / fcs.length) : "–") + " | " + (fcs.length ? Math.max(...fcs) : "–") + " | " + v.reduce((a, x) => a + x[4], 0) + " | " +
      (v.length ? (v.reduce((a, x) => a + x[2], 0) / v.length / 1000).toFixed(2).replace(".", ",") : "–") + " | " + (v.length ? ((1000 + Math.max(...v.map(x => x[3]))) / 1000).toFixed(1).replace(".", ",") : "–") + " | " + v.length); }); }
function detailLigne(base, idLigne, version) { const x = lignesHistorique(base).find(l => l.id === idLigne); if (!x) return ""; const r = x.ref || {};
  const T = ["DÉTAIL — " + actInfo(x.act).nom + (x.journee ? " (journée)" : "") + " — " + dateHeure(x.t) + (version ? " (APK " + version + ")" : ""), "Durée " + dureeTxt(x) + " · " + x.resultat + (x.source ? " (" + x.source + ")" : "") + (x.alerte ? " · " + x.alerte : "")];
  if (x.echauf) T.push(echauffementTxt(x.echauf));
  if (x.ressenti) { const ch = chargeRessentie(x.ressenti, x.duree); T.push("Ressenti : " + ressentiTxt(x.ressenti) + (ch != null ? " · charge ressentie " + ch + " (effort × minutes)" : "")); }
  { const q = chargeDetail(x); if (q.estime && q.c) T.push("Charge comptée dans le tableau de bord : ~" + q.c + " (estimée" + (x.ressenti && x.ressenti.effort != null ? " d'après ton ressenti" : ", effort moyen faute de ressenti") + ")"); }
  if (r.n && r.n.h10rec) { detailH10(T, r.n.h10rec, impLire(base), base, x.act); if (x.evts) ravitoDetail(T, x.evts, r.n.h10rec); }
  else if (r.tl) tableSeries(T, "Pompes", { tl: r.tl });
  else { const autres = []; (r.notes || []).forEach(n => { const e = n.reps || n.pompes || n.pjour; if (e && e.tl && e.tl.length) tableSeries(T, n.reps ? n.reps.exo : n.pjour ? "Pompes (journée)" : "Pompes", e); else autres.push(detailNote(n)); });
    if (autres.length) { T.push("", "Notes :"); autres.forEach(a => T.push("- " + a)); }
    const C = cardioReps(r.c, Math.max(0, ...muscuSeries(x).map(y => y.b))); if (C) { T.push("", "❤️ CARDIO DE TOUTE LA SÉANCE (séries et repos) : moyenne " + C.moy + ", max " + C.max + ", cardio mesuré " + gm(C.mesure) + " sur " + gm(C.total), "Minute | FC moyenne | FC max"); for (let m = 0; m * 60 < C.total; m++) { const v = C.f.slice(m * 60, m * 60 + 60).filter(y => y > 0); T.push((m + 1) + " | " + (v.length ? Math.round(v.reduce((a, y) => a + y, 0) / v.length) + " | " + Math.max(...v) : "– | –")); } } }
  return T.join("\n"); }

/* ===== 📋 Tout pour Claude (validé le 22/12/2026) : une séance et tout ce qui l'entoure en un seul texte =====
   o = {version, now, montre: [lignes du relevé de la montre]} ; ce qui manque est dit au début. */
const TOUT_VFC_MAX = 60 * 60000;
function toutLigneFin(x) { return x.t + (x.duree || 0) * 1000; }
/* la séance comptée finie juste avant (60 min au plus) : pour le bouton du test VFC après séance */
function toutSeanceAvant(base, t) { return lignesHistorique(base).filter(x => !x.doublon && x.ref && x.ref.c && toutLigneFin(x) <= t + 60000 && t - toutLigneFin(x) <= TOUT_VFC_MAX).sort((a, b) => toutLigneFin(b) - toutLigneFin(a))[0] || null; }
function toutMontreTxt(p, w) { const rp = p.ref.n && p.ref.n.h10rec, rw = w.ref.n && w.ref.n.h10rec, T = ["Mesure | Séance comptée | Autre appareil", "Départ | " + heureS(p.t) + " | " + heureS(w.t), "Durée | " + dureeCourte(p.duree) + " | " + dureeCourte(w.duree)];
  if (p.dist && w.dist) T.push("Distance | " + kmTxt(p.dist) + " | " + kmTxt(w.dist)); const f = (R) => R && R.res && R.res.fcMoy ? R.res.fcMoy + " / " + R.res.fcMax : "–"; T.push("FC moy / max | " + f(rp) + " | " + f(rw));
  if (rp && rw && gpsUtile(rp) && gpsUtile(rw)) { const a = Math.max(p.t, w.t), z = Math.min(toutLigneFin(p), toutLigneFin(w)), d = (x, R) => gpsDistA(R.gps, (z - x.t) / 1000) - gpsDistA(R.gps, (a - x.t) / 1000); if (z - a > 60000) { const dp = d(p, rp), dw = d(w, rw); T.push("Sur les " + dureeCourte((z - a) / 1000) + " en commun | " + kmTxt(dp) + " | " + kmTxt(dw) + (dp > 0 ? " (" + (dw >= dp ? "+" : "−") + v1(Math.abs(dw - dp) / dp * 100) + " %)" : "")); } }
  if (w.duree < p.duree * 0.85) T.push("⚠️ L'autre enregistrement est incomplet : il s'arrête à " + heure(toutLigneFin(w)) + ", la séance finit à " + heure(toutLigneFin(p)) + "."); return T; }
function toutTxt(base, sante, id, o) { o = o || {}; const now = o.now || Date.now(), L = lignesHistorique(base), x = L.find(l => l.id === id); if (!x) return "";
  const S = sante || {}, p = (x.doublon && L.find(l => l.id === x.doublon)) || x, W = L.filter(l => l.doublon === p.id), fin = Math.max(toutLigneFin(p), ...W.map(toutLigneFin)), jour = isoJour(p.t), V = vfcTests(base), manque = [], bloc = [], ajout = (t, l) => bloc.push("", "━━━ " + t + " ━━━", ...[].concat(l));
  const matin = V.filter(e => e.type === "reveil" && isoJour(e.t) === jour), apres = V.filter(e => e.type === "apres" && e.t >= toutLigneFin(p) - 60000 && e.t - toutLigneFin(p) <= TOUT_VFC_MAX + 6 * 60000);
  if (matin.length || apres.length) ajout("🧘 TESTS VFC", matin.concat(apres).map(e => vfcTestTxt(e, V))); if (!matin.length) manque.push("test VFC du matin"); if (!apres.length) manque.push("test VFC après séance");
  if (!p.ressenti) manque.push("ressenti");
  if (W.length) W.forEach(w => ajout("⌚ MONTRE ET TÉLÉPHONE", toutMontreTxt(p, w)));
  const r24 = repasDeSante(S).filter(r => r.ts > fin - 864e5 && r.ts <= Math.max(fin, Math.min(now, fin + 2 * 3600e3))), J = (S.jours || []).find(j => j.date === jour), man = [];
  if (r24.length) { man.push("Repas notés de 24 h avant à 2 h après la séance : " + Math.round(r24.reduce((a, r) => a + r.g, 0)) + " g de glucides · " + Math.round(r24.reduce((a, r) => a + r.p, 0)) + " g de protéines", "Quand | Glucides | Protéines");
    const par = []; r24.sort((a, b) => a.ts - b.ts).forEach(r => { const d = par[par.length - 1]; if (d && d.ts === r.ts) { d.g += r.g; d.p += r.p; } else par.push({ ts: r.ts, g: r.g, p: r.p }); }); par.forEach(r => man.push(reservesQuand(r.ts) + " | " + Math.round(r.g) + " g | " + Math.round(r.p) + " g")); } else manque.push("repas");
  if (J && J.eau != null) man.push("Eau du jour : " + (J.eau / 1000).toFixed(2).replace(".", ",") + " L" + (J.objectif ? " / " + (J.objectif / 1000).toFixed(1).replace(".", ",") + " L" : "")); if (man.length) ajout("🍽️ MANGÉ ET BU", man);
  if (now - fin < 864e5 && S.nut) ajout("⛽ RÉSERVES", reservesDetailTxt(reservesDetail(base, S, now, p.act)));
  if (amazfitJours(base).length) ajout("⌚ AMAZFIT, 3 DERNIERS JOURS", amazfitTxt(base, 3)); if (o.montre && o.montre.length) ajout("⌚ RELEVÉ DE LA MONTRE PENDANT LA SÉANCE", o.montre);
  return ["📋 TOUT POUR CLAUDE — " + actInfo(p.act).nom + " — " + dateHeure(p.t) + (o.version ? " (APK " + o.version + ")" : ""), manque.length ? "Pas trouvé : " + manque.join(", ") + "." : "Rien ne manque.", "", "━━━ SÉANCE ━━━", detailLigne(base, p.id)].concat(bloc).join("\n"); }

/* ===== 🗑 Supprimer une séance (validé le 13/11/2026) =====
   Rien n'est effacé pour de bon : la séance supprimée part dans la corbeille (gardée dans la base et dans les sauvegardes),
   d'où on peut la remettre. Une fusion ou un nouvel import ne la fait pas revenir. Les lignes intégrées (Carnet, 30/08/2025) ne se suppriment pas. */
const cleCorbeille = (idS, n) => idS + "|" + n.t + "|" + typeNote(n);
function clesCorbeille(base) { const s = new Set(); (base.corbeille || []).forEach(e => (e.notes || []).forEach(n => s.add(cleCorbeille(idSeance(e.seance), n)))); return s; }
function supprimable(ligne) { return !!ligne && (!ligne.source || !!(ligne.ref && ligne.ref.c && ligne.ref.c.importe)) && !!ligne.ref && !!ligne.ref.c; }
function supprimerLigne(base, idLigne, maintenant) { const x = lignesHistorique(base).find(l => l.id === idLigne); if (!supprimable(x)) return null; const c = x.ref.c, otees = x.ref.n ? [x.ref.n] : x.ref.notes;
  if (!otees || !otees.length) return null; c.notes = c.notes.filter(n => !otees.includes(n)); if (!c.notes.length) base.courses.splice(base.courses.indexOf(c), 1);
  const e = { t: maintenant, id: idLigne, seance: { id: c.id, debut: c.debut, act: c.act, close: c.close, actOrigine: c.actOrigine, cardio: c.cardio }, notes: otees, ligne: { t: x.t, act: x.act, duree: x.duree, pompes: x.pompes, resultat: x.resultat, journee: !!x.journee } };
  if (!Array.isArray(base.corbeille)) base.corbeille = []; base.corbeille.push(e); return e; }
/* remet une séance supprimée à sa place (rien en double) */
function restaurer(base, t, idLigne) { const i = (base.corbeille || []).findIndex(e => e.t === t && e.id === idLigne); if (i < 0) return false; const e = base.corbeille[i], idS = idSeance(e.seance);
  let c = base.courses.find(x => idSeance(x) === idS); if (!c) { c = Object.assign({}, e.seance, { notes: [] }); Object.keys(c).forEach(k => { if (c[k] === undefined) delete c[k]; }); base.courses.push(c); base.courses.sort((x, y) => (x.debut || 0) - (y.debut || 0)); } else if (!c.cardio && e.seance.cardio) c.cardio = e.seance.cardio;
  e.notes.forEach(n => { if (!c.notes.some(y => y.t === n.t && typeNote(y) === typeNote(n))) c.notes.push(n); }); c.notes.sort((x, y) => x.t - y.t); base.corbeille.splice(i, 1); return true; }
/* corbeille d'une sauvegarde : reprise seulement pour ce qui n'existe plus dans l'appli (une fusion ne supprime jamais rien) */
function fusionnerCorbeille(base, entrees) { if (!Array.isArray(base.corbeille)) base.corbeille = []; let n = 0; const vivantes = new Set(); base.courses.forEach(c => c.notes.forEach(x => vivantes.add(cleCorbeille(idSeance(c), x))));
  (entrees || []).forEach(e => { if (!e || !e.seance || !Array.isArray(e.notes) || !e.notes.length) return; const cles = e.notes.map(x => cleCorbeille(idSeance(e.seance), x)), deja = clesCorbeille(base);
    if (cles.some(k => vivantes.has(k)) || cles.every(k => deja.has(k))) return; base.corbeille.push(JSON.parse(JSON.stringify(e))); n++; }); return n; }

/* ===== Sauvegarde de l'appli ===== */
function sauvegarde(base, version) { return { format: FORMAT, version: 1, creeeLe: new Date().toISOString(), appli: "APK Journal d'activité " + (version || ""), courses: base.courses, reglages: base.reglages, imports: base.imports, corbeille: base.corbeille || [] }; }
function nomSauvegarde(t) { return "JournalActivite-sauvegarde_" + horodatage(t == null ? Date.now() : t) + ".json"; }

/* Importe un fichier déjà lu (objet) : sauvegarde du Hub (extrait ou complète) ou sauvegarde de l'appli. Renvoie le descriptif. */
function importer(base, fichier, meta) { meta = meta || {}; let paquet, source;
  if (fichier && fichier.format === "mon-hub-sauvegarde") fichier = extraireHub(fichier);
  if (fichier && fichier.type === "hub") { if (!fichier.journaux || !fichier.journaux.length) throw new Error("Je ne trouve pas le Journal d'activité dans cette sauvegarde du Hub.");
    paquet = { courses: [], reglages: {}, muscu: 0 }; const noms = [];
    fichier.journaux.forEach(j => { const p = paquetDepuisHub(j); const tmp = { courses: paquet.courses, reglages: paquet.reglages }; fusionner(tmp, p); paquet.muscu += p.muscu; noms.push("« " + j.nom + " » version " + j.version); });
    source = "sauvegarde du Hub" + (fichier.creeeLe ? " du " + dateHeure(Date.parse(fichier.creeeLe)) : "") + " — Journal trouvé : " + noms.join(", "); }
  else if (fichier && fichier.format === FORMAT && Array.isArray(fichier.courses)) { paquet = { courses: fichier.courses, reglages: fichier.reglages || {}, muscu: 0 };
    source = "sauvegarde de l'appli" + (fichier.creeeLe ? " du " + dateHeure(Date.parse(fichier.creeeLe)) : ""); }
  else throw new Error("Ce fichier n'est ni une sauvegarde du Hub, ni une sauvegarde du Journal d'activité.");
  if (meta.nom) source += " (" + meta.nom + ")";
  if (fichier.format === FORMAT) fusionnerCorbeille(base, fichier.corbeille);
  const bilan = fusionner(base, paquet);
  if (fichier.format === FORMAT) (fichier.imports || []).forEach(i => { if (!base.imports.some(x => x.t === i.t)) base.imports.push(i); });
  const d = descriptif(base, paquet, bilan, { source, version: meta.version });
  base.imports.push({ t: d.t, source, resume: d.resume }); base.imports.sort((x, y) => x.t - y.t);
  return d; }

/* ===== ❤️ Charge d'entraînement (1.15) : même méthode que COROS (TRIMP), sur le cardio à la seconde =====
   chaque seconde compte (durée en min) × B × 0,2445 × e^(3,411 × B), avec B = (FC − FC repos) ÷ (FC max − FC repos).
   Vérifié sur ses séances COROS (FC repos 50, FC max 185) : tennis 15/11 = 173 (COROS 171), course 13/11 = 28 (COROS 27). */
const FC_PROFIL_DEFAUT = { repos: 50, max: 185 };
let FC_PROFIL = Object.assign({}, FC_PROFIL_DEFAUT);
function fcProfil(base) { const o = (base && base.reglages && base.reglages["fc-profil"]) || {}, repos = Number(o.repos), max = Number(o.max);
  FC_PROFIL = { repos: repos >= 30 && repos <= 100 ? repos : FC_PROFIL_DEFAUT.repos, max: max >= 120 && max <= 230 ? max : FC_PROFIL_DEFAUT.max }; if (FC_PROFIL.max <= FC_PROFIL.repos + 20) FC_PROFIL = Object.assign({}, FC_PROFIL_DEFAUT); return FC_PROFIL; }
function fcProfilEcrire(base, repos, max) { base.reglages["fc-profil"] = { repos: Math.round(Number(repos)), max: Math.round(Number(max)) }; return fcProfil(base); }
/* L = [[seconde, FC, …]] ; un trou de plus de 10 s ne compte pas (la ceinture ne mesurait rien) */
function chargeTrimp(L, profil) { const P = profil || FC_PROFIL, R = P.repos, M = P.max; let t = 0, prec = null;
  (L || []).forEach(x => { const fc = x[1]; if (prec != null && fc > 0) { const dt = x[0] - prec; if (dt > 0 && dt <= 10) { const B = Math.max(0, (fc - R) / (M - R)); t += dt / 60 * B * 0.2445 * Math.exp(3.411 * B); } } prec = x[0]; });
  return Math.round(t); }
/* ===== ❤️ FC max tenue (essai 59) =====
   Palier = la FC la plus haute tenue au moins `duree` secondes d'affilée (chaque seconde ≥ cette valeur),
   sans compter les 3 premières minutes (électrodes encore sèches) ni un trou de plus de 2 s entre deux mesures. */
const FC_PALIER_S = 5, FC_PALIER_DEBUT = 180;
function fcPalier(L, duree, debut) { const D = duree || FC_PALIER_S, T0 = debut == null ? FC_PALIER_DEBUT : debut; let best = null, run = [];
  (L || []).forEach(x => { const t = x[0], fc = x[1]; if (t < T0 || !(fc >= 60 && fc <= 240)) { run = []; return; }
    if (run.length && t - run[run.length - 1][0] > 2) run = []; run.push([t, fc]); if (run.length > D) run.shift();
    if (run.length === D) { const v = Math.min(...run.map(y => y[1])); if (!best || v > best.fc) best = { fc: v, t: run[0][0], pic: Math.max(...run.map(y => y[1])) }; } });
  return best; }
/* le meilleur palier des séances ceinture depuis `depuis` (ms) */
function fcPalierPeriode(base, depuis) { let best = null;
  (base.courses || []).forEach(c => (c.notes || []).forEach(n => { const R = n.h10rec; if (!R || R.importe || !(R.debut >= depuis) || !(R.l || []).length) return; const p = fcPalier(R.l);
    if (p && (!best || p.fc > best.fc)) best = Object.assign(p, { debut: R.debut, quand: R.debut + p.t * 1000, act: R.act }); }));
  return best; }
/* Ce que l'appli propose (rien n'est changé sans son accord) :
   - monter : un palier de 5 s au-dessus du réglage (et au-dessus d'une valeur déjà refusée) ;
   - une fois par an : baisser au meilleur palier des 12 derniers mois s'il est plus bas que le réglage. */
function fcSuivi(base) { let o = {}; try { o = JSON.parse(base.reglages["fc-suivi"] || "{}") || {}; } catch (e) {} return o; }
function fcSuiviEcrire(base, o) { base.reglages["fc-suivi"] = JSON.stringify(o); }
function fcProposition(base, maintenant) { const now = maintenant || Date.now(), P = fcProfil(base), S = fcSuivi(base), an = 365 * 864e5, best = fcPalierPeriode(base, now - an);
  if (best && best.fc > P.max && best.fc > (S.refus || 0)) return { type: "monter", fc: best.fc, ancien: P.max, palier: best };
  if (!S.verif) return null;   /* le compte d'une année part du premier réglage ou de la première vérification */
  /* une fois par an : si le réglage a été atteint dans l'année on le garde ; sinon on retire 1 battement (≈ 0,7 par an avec l'âge),
     jamais plus bas d'un coup : une année sans séance à fond ne veut pas dire que le cœur a perdu 10 battements */
  if (now - S.verif >= an && (!S.reporte || now - S.reporte >= 7 * 864e5)) return { type: "annuel", garder: !!(best && best.fc >= P.max), fc: best && best.fc >= P.max ? P.max : P.max - 1, ancien: P.max, palier: best };
  return null; }
function fcAccepter(base, fc, maintenant) { const P = fcProfil(base), S = fcSuivi(base), now = maintenant || Date.now(); fcProfilEcrire(base, P.repos, fc);
  S.verif = now; S.refus = 0; S.reporte = 0; S.histo = (S.histo || []).concat([{ t: now, de: P.max, a: Math.round(fc) }]).slice(-20); fcSuiviEcrire(base, S); return fcProfil(base); }
function fcRefuser(base, prop, maintenant) { const S = fcSuivi(base), now = maintenant || Date.now();
  if (prop.type === "monter") S.refus = prop.fc; else { S.verif = now; S.reporte = 0; } if (!S.verif) S.verif = now; fcSuiviEcrire(base, S); }
function fcReporter(base, maintenant) { const S = fcSuivi(base); S.reporte = maintenant || Date.now(); fcSuiviEcrire(base, S); }
function chargeR(R) { return R && (R.l || []).length > 1 ? chargeTrimp(R.l) : null; }
function chargeEntTxt(c) { return c == null ? "" : "charge " + c; }
/* ===== Ressenti après la séance (1.16) : 5 questions, une touche chacune =====
   Gardé dans la note de la séance (n.ressenti). Effort × durée = charge ressentie (méthode sRPE, échelle de 0 à 10). */
const RESSENTI = [
  { k: "effort", q: "Effort ressenti", r: ["😌 Très facile", "🙂 Facile", "😐 Moyen", "😤 Dur", "🥵 À fond"] },
  { k: "forme", q: "Ta forme avant", r: ["🔋 En forme", "🙂 Normal", "🥱 Fatigué", "🪫 Épuisé"] },
  { k: "douleur", q: "Douleur", r: ["✅ Aucune", "🤏 Légère gêne", "🤕 Douleur"], sous: { k: "zones", si: [1, 2], q: "Où ?", r: ["Épaule", "Genou", "Dos", "Poignet", "Cheville", "Autre"] } },
  { k: "prevu", q: "Par rapport au prévu", r: ["⬆️ Plus", "🎯 Comme prévu", "⬇️ Moins"], sous: { k: "pourquoi", si: [0, 2], q: "Pourquoi ?", r: ["Forme", "Fatigue", "Douleur", "Temps", "Météo", "Motivation"] } },
  { k: "sommeil", q: "Sommeil de la nuit", r: ["😴 Bon", "😐 Moyen", "😵 Mauvais"] }];
const EFFORT_CR10 = [2, 3, 5, 7, 9];
function ressentiRegler(n, k, v) { if (!n) return null; const rs = Object.assign({}, n.ressenti || {}), Q = RESSENTI.find(x => x.k === k), S = RESSENTI.find(x => x.sous && x.sous.k === k);
  if (Q) { v = Math.round(Number(v)); if (!(v >= 0 && v < Q.r.length)) return null; if (rs[k] === v) delete rs[k]; else rs[k] = v; if (Q.sous && !Q.sous.si.includes(rs[k])) delete rs[Q.sous.k]; }
  else if (S) { const l = Array.isArray(rs[k]) ? rs[k].slice() : [], i = l.indexOf(v); if (!S.sous.r.includes(v) || !S.sous.si.includes(rs[S.k])) return null; if (i >= 0) l.splice(i, 1); else l.push(v); if (l.length) rs[k] = l; else delete rs[k]; }
  else return null;
  if (Object.keys(rs).length) n.ressenti = rs; else delete n.ressenti; return rs; }
const ressentiMot = (Q, v) => Q.r[v].replace(/^\S+\s/, "");
function ressentiTxt(rs) { if (!rs) return ""; const t = []; RESSENTI.forEach(Q => { if (rs[Q.k] == null || !Q.r[rs[Q.k]]) return; let m = Q.q + " : " + ressentiMot(Q, rs[Q.k]).toLowerCase();
    if (Q.sous && Array.isArray(rs[Q.sous.k]) && rs[Q.sous.k].length) m += " (" + rs[Q.sous.k].join(", ").toLowerCase() + ")"; t.push(m); }); if (rs.notes) t.push("Notes : " + rs.notes); return t.join(" · "); }
function chargeRessentie(rs, dureeSec) { return rs && rs.effort != null && EFFORT_CR10[rs.effort] && dureeSec > 0 ? Math.round(EFFORT_CR10[rs.effort] * dureeSec / 60) : null; }


/* ===== 🍇 Ravitaillement, eau et 🎾 score pendant la séance (essai 10) =====
   Événements gardés dans reglages["seance-evts"] : {ts, k, q, n} pour boire / manger, {ts, k:"match", adv, moi}, {ts, k:"jeu", qui:0|1}, {ts, k:"set"}, {ts, k:"stb"}.
   Ils sont rattachés à une séance par l'heure (comme l'échauffement). */
const RAVITO = {
  eau: { nom: "Eau", icone: "💧", unite: "ml", sucre: 0, sel: 0 },
  erable: { nom: "Boisson érable-sel", icone: "🍁", unite: "ml", sucre: 0.04, sel: 0.001 },   // 60 g de sirop d'érable (≈ 40 g de sucre) et 1 g de sel par litre
  sucre: { nom: "Boisson sucre-sel", icone: "🍬", unite: "ml", sucre: 0.04, sel: 0.001 },    // sucre bio : 40 g de sucre et 1 g de sel par litre
  raisins: { nom: "Raisins secs", icone: "🍇", unite: "g", sucre: 0.66, sel: 0, piece: 0.5 },
  cacahuetes: { nom: "Cacahuètes", icone: "🥜", unite: "g", sucre: 0.13, sel: 0, piece: 0.7 } };
const RAVITO_KCAL = { eau: 0, erable: 0.16, sucre: 0.16, raisins: 3.0, cacahuetes: 6.0 };   // kcal par ml ou par g
/* 🧪 Dosage de la gourde (grammes par litre), réglable ; le sirop d'érable contient ≈ 67 % de sucre */
const GOURDE_DEFAUT = { erable: { sirop: 60, sel: 1 }, sucre: { sucre: 40, sel: 1 } };
function gourdeRecette(base, k) { let r = {}; try { r = JSON.parse(base.reglages["gourde-recette"] || "{}") || {}; } catch (e) {} const d = Object.assign({}, GOURDE_DEFAUT[k] || {}, r[k] || {});
  const sucreL = k === "erable" ? Math.round((Number(d.sirop) || 0) * 0.67) : k === "sucre" ? Number(d.sucre) || 0 : 0, selL = k === "eau" ? 0 : Number(d.sel) || 0;
  return Object.assign(d, { sucreL, selL, txt: k === "erable" ? d.sirop + " g de sirop d'érable + " + String(selL).replace(".", ",") + " g de sel / L" : k === "sucre" ? sucreL + " g de sucre + " + String(selL).replace(".", ",") + " g de sel / L" : "" }); }
function gourdeRegler(base, k, ch) { let r = {}; try { r = JSON.parse(base.reglages["gourde-recette"] || "{}") || {}; } catch (e) {} r[k] = Object.assign({}, GOURDE_DEFAUT[k] || {}, r[k] || {});
  Object.keys(ch).forEach(c => { const v = Math.max(0, Math.min(200, Math.round(Number(ch[c]) * 10) / 10)); if (isFinite(v)) r[k][c] = v; }); base.reglages["gourde-recette"] = JSON.stringify(r); return gourdeRecette(base, k); }
function evtsLire(base) { try { const l = JSON.parse(base.reglages["seance-evts"] || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function evtAjouter(base, e) { const l = evtsLire(base); l.push(e); base.reglages["seance-evts"] = JSON.stringify(l.slice(-4000)); return e; }
/* enlève le dernier événement d'une des sortes données, depuis « debut » */
function evtAnnuler(base, debut, sortes) { const l = evtsLire(base); for (let i = l.length - 1; i >= 0; i--) if (l[i].ts >= debut && sortes.includes(l[i].k)) { const e = l.splice(i, 1)[0]; base.reglages["seance-evts"] = JSON.stringify(l); return e; } return null; }
function evtsSeance(base, debut, fin) { return evtsLire(base).filter(e => e.ts >= debut - 60000 && e.ts <= (fin || Infinity) + 60000).sort((a, b) => a.ts - b.ts); }
function ravitoTotaux(evts, jusqua) { const o = { eau: 0, sucre: 0, sel: 0, kcal: 0, par: {} };
  evts.forEach(e => { const R = RAVITO[e.k]; if (!R || (jusqua && e.ts > jusqua)) return; const q = Number(e.q) || 0; if (R.unite === "ml") o.eau += q;
    const su = e.s != null ? Number(e.s) : R.sucre, se = e.sl != null ? Number(e.sl) : R.sel;
    o.sucre += q * su; o.sel += q * se; o.kcal += R.unite === "ml" ? q * su * 4 : q * (RAVITO_KCAL[e.k] || 0); const p = o.par[e.k] = o.par[e.k] || { q: 0, n: 0 }; p.q += q; p.n += Number(e.n) || 0; });
  o.sucre = Math.round(o.sucre); o.sel = Math.round(o.sel * 10) / 10; o.kcal = Math.round(o.kcal); return o; }
/* Conseil pendant la séance (estimation à partir du cœur, pas une mesure).
   Dépense : formule de Keytel (homme) × 0,7 (calée sur la COROS du 19/11 : 454 kcal en 52 min à 142).
   Part du sucre : monte avec l'intensité (≈ 50 % à 75 % de la FC max, ≈ 85 % à 90 %). */
/* 02/01/2027 : formules communes (dépense par minute, part de sucre) : réserves, calories et boisson prennent toutes celles-ci */
function depenseMinute(fc, poids, age) { return fc ? Math.max(3, (-55.0969 + 0.6309 * fc + 0.1988 * (poids || 72) + 0.2017 * (age || 45)) / 4.184 * 0.7) : 6; }
function partSucreDe(fc, max) { const int = fc ? Math.max(0.4, Math.min(1, fc / (max || 185))) : 0.65; return Math.max(0.25, Math.min(0.9, 0.5 + (int - 0.75) * 2.3)); }
function ravitoConseil(o) { const sec = Math.max(0, o.sec || 0), h = sec / 3600, fc = o.fcMoy || 0, max = o.fcMax || 185, poids = o.poids || 72, age = o.age || 45, mlH = o.mlH || 700, pris = o.pris || { eau: 0, sucre: 0, sel: 0 };
  const int = fc ? Math.max(0.4, Math.min(1, fc / max)) : 0.65;
  const kcalMin = depenseMinute(fc, poids, age);
  const kcal = Math.round(kcalMin * sec / 60), partSucre = partSucreDe(fc, max), sucreBrule = Math.round(kcal * partSucre / 4);
  const k = Math.max(0.8, Math.min(1.3, 0.8 + (int - 0.65) * 2));            // plus c'est intense, plus on transpire
  const eau = Math.round(mlH * k * h), sel = Math.round(eau / 1000 * 10) / 10;   // 1 g de sel par litre bu
  const sucre = Math.round(Math.max(30 * h, Math.min(60 * h, sucreBrule * 0.4)));  // on ne remplace qu'une partie : 30 à 60 g par heure
  const phrases = [], mS = sucre - pris.sucre, mE = eau - pris.eau;
  if (sec >= 600 && mS >= 6) { const n = Math.max(5, Math.min(15, Math.round(mS / RAVITO.raisins.sucre / RAVITO.raisins.piece / 5) * 5)); phrases.push("🍇 Prends " + n + " raisins secs"); }
  if (sec >= 600 && mE >= 80) phrases.push("💧 Bois " + Math.max(10, Math.min(30, Math.round(mE / 50) * 5)) + " cl");
  if (!phrases.length) phrases.push(sec < 600 ? "Début de séance : bois quelques gorgées aux pauses." : "✅ Tu es dans le bon rythme.");
  const alerte = sec >= 40 * 60 && pris.sucre < sucre * 0.5 ? "⚠️ Risque de coup de barre : ton sucre est en retard." : "";
  return { kcal, sucreBrule, eau, sucre, sel, phrases, alerte, int: Math.round(int * 100) }; }
/* Après la séance : (prévu − bu) × 1,5, à boire dans les 1 h 30 */
function rehydratation(sec, mlBu, mlH) { const manque = (mlH || 700) * sec / 3600 - (mlBu || 0); return manque > 0 ? Math.round(manque * 1.5 / 50) * 50 : 0; }
/* 🎾 Score : jeux par set ; set gagné à 6 avec 2 d'écart ou à 7 ; super tie-break : 10 points avec 2 d'écart */
function scoreEtat(evts) { const m = evts.filter(e => e.k === "match").pop(); if (!m) return null; const st = { moi: m.moi || "Moi", adv: m.adv || "Adversaire", moiCl: m.moiCl || "", advCl: m.advCl || "", m, sets: [], cur: [0, 0], stb: false, debut: m.ts, jeux: [],
    pts: [0, 0], stats: { pts: [0, 0], gagnant: [0, 0], faute: [0, 0], ace: [0, 0], df: [0, 0] } };
  const clore = () => { st.sets.push({ a: st.cur[0], b: st.cur[1], stb: st.stb }); st.cur = [0, 0]; st.stb = false; };
  const jeu = (q, ts) => { st.pts = [0, 0]; st.cur[q]++; const [a, b] = st.cur, fini = st.stb ? (a >= 10 || b >= 10) && Math.abs(a - b) >= 2 : ((a >= 6 || b >= 6) && Math.abs(a - b) >= 2) || a === 7 || b === 7;
    st.jeux.push({ ts, qui: q, set: st.sets.length + 1, a, b, stb: st.stb }); if (fini) clore(); };
  /* ⌚ essai 100 : points notés un par un (montre) ; « ptx » annule le dernier point */
  const L = []; evts.forEach(e => { if (e.ts < m.ts || e === m) return; if (e.k === "ptx") { for (let i = L.length - 1; i >= 0; i--) if (L[i].k === "pt") { L.splice(i, 1); break; } return; } L.push(e); });
  L.forEach(e => {
    if (e.k === "jeu") jeu(e.qui ? 1 : 0, e.ts);
    else if (e.k === "pt") { const q = e.qui ? 1 : 0, S = st.stats; S.pts[q]++;
      if (e.c === "gagnant") S.gagnant[q]++; else if (e.c === "ace") S.ace[q]++; else if (e.c === "faute") S.faute[1 - q]++; else if (e.c === "df") S.df[1 - q]++;   // faute directe et double faute : comptées au perdant du point
      if (st.stb) { jeu(q, e.ts); return; }   // super tie-break : chaque point compte comme un « jeu » (jusqu'à 10)
      st.pts[q]++; const [a, b] = st.pts, tb = st.cur[0] === 6 && st.cur[1] === 6;
      if (tb ? (a >= 7 || b >= 7) && Math.abs(a - b) >= 2 : (a >= 4 || b >= 4) && Math.abs(a - b) >= 2) jeu(q, e.ts); }
    else if (e.k === "set") { if (st.cur[0] || st.cur[1]) clore(); st.pts = [0, 0]; }
    else if (e.k === "stb") st.stb = !st.stb; });
  return st; }
/* points du jeu en cours : « 15-30 », « 40-40 », « AV moi » ; chiffres au tie-break ; rien au super tie-break (déjà dans le score) */
function ptsTxt(st) { if (!st || st.stb) return ""; const [a, b] = st.pts; if (!a && !b) return ""; if (st.cur[0] === 6 && st.cur[1] === 6) return a + "-" + b;
  if (a >= 3 && b >= 3) return a === b ? "40-40" : a > b ? "AV moi" : "AV adv"; const P = ["0", "15", "30", "40"]; return P[a] + "-" + P[b]; }
function scoreStatsTxt(st) { if (!st) return ""; const S = st.stats; if (!S.pts[0] && !S.pts[1]) return "";
  const l = (i) => S.pts[i] + " pts · " + S.gagnant[i] + " coup" + (S.gagnant[i] > 1 ? "s" : "") + " gagnant" + (S.gagnant[i] > 1 ? "s" : "") + " · " + S.faute[i] + " faute" + (S.faute[i] > 1 ? "s" : "") + " directe" + (S.faute[i] > 1 ? "s" : "") + " · " + S.ace[i] + " ace" + (S.ace[i] > 1 ? "s" : "") + " · " + S.df[i] + " double" + (S.df[i] > 1 ? "s" : "") + " faute" + (S.df[i] > 1 ? "s" : "");
  return st.moi + " : " + l(0) + " | " + st.adv + " : " + l(1); }
function scoreTxt(st) { if (!st) return ""; const t = st.sets.map(x => x.stb ? "[" + x.a + "-" + x.b + "]" : x.a + "-" + x.b), p = ptsTxt(st); if (st.cur[0] || st.cur[1] || p) t.push((st.stb ? "[" : "") + st.cur[0] + "-" + st.cur[1] + (st.stb ? "]" : "") + " en cours" + (p ? " (" + p + ")" : "")); return t.join(" "); }
function scoreA(st, ts) { if (!st) return ""; let txt = ""; st.jeux.forEach(j => { if (j.ts <= ts) txt = "set " + j.set + " : " + j.a + "-" + j.b + (j.stb ? " (super tie-break)" : ""); }); return txt; }
function ravitoLigne(evts) { const o = ravitoTotaux(evts), st = scoreEtat(evts), t = [], nv = evts.filter(e => e.k === "vnote").length;
  if (nv) { const na = evts.filter(e => e.k === "vnote" && estAnomalie(e.t)).length; t.push("🎙️ " + nv + " note" + (nv > 1 ? "s" : "") + (na ? " (dont " + na + " anomalie" + (na > 1 ? "s" : "") + ")" : "")); }
  if (st) t.push("🎾 " + scoreTxt(st) + " contre " + st.adv + (st.advCl ? " (" + st.advCl + ")" : ""));
  if (o.eau || o.sucre) t.push("💧 bu " + (o.eau / 1000).toFixed(2).replace(".", ",") + " L" + (o.sucre ? " · sucre " + o.sucre + " g" : "") + (o.sel ? " · sel " + String(o.sel).replace(".", ",") + " g" : ""));
  return t; }
/* 🎙️ essai 57 : notes dictées pendant la séance, rangées en sensations et anomalies (la note commence par « anomalie », « bug », « problème »…) */
function estAnomalie(t) { return /^\s*(anomalie|bug|beug|probl[eè]me|souci|erreur)/i.test(String(t || "")); }
function notesDictees(T, evts, h) { const L = evts.filter(e => e.k === "vnote"); if (!L.length) return; const A = L.filter(e => estAnomalie(e.t)), S = L.filter(e => !estAnomalie(e.t));
  if (S.length) { T.push("", "🎙️ Sensations dictées : " + S.length, "Heure | Moment (temps · km · cardio · watts · vitesse) | Sensation"); S.forEach(e => T.push(h(e.ts) + " | " + (e.ctx || "–") + " | « " + e.t + " »")); }
  if (A.length) { T.push("", "🐞 Anomalies dictées : " + A.length, "Heure | Moment (temps · km · cardio · watts · vitesse) | Anomalie"); A.forEach(e => T.push(h(e.ts) + " | " + (e.ctx || "–") + " | « " + e.t + " »")); } }
/* ===== 🏃 🚶 ⚡ 🥤 Allures de la course et 🎯 zone cardio (essai 90) =====
   Événements : {ts, k:"phase", p:"footing|marche|accel|ravito"} et {ts, k:"zone", on:1|0, bas, haut, delai}. */
const PHASES = { footing: { icone: "🏃", nom: "Footing" }, marche: { icone: "🚶", nom: "Marche" }, accel: { icone: "⚡", nom: "Accélération" }, ravito: { icone: "🥤", nom: "Ravitaillement" } };
const ZONE_DEFAUT = { on: false, bas: 120, haut: 138 };
function phaseNom(p) { const x = PHASES[p]; return x ? x.icone + " " + x.nom : ""; }
/* réglage gardé dans reglages["zone-cardio"] : { delai, acts: { footing: { on, bas, haut } } } — le délai vaut pour tous les sports */
function zoneCfg(base, act) { let o = {}; try { o = JSON.parse(base.reglages["zone-cardio"] || "{}") || {}; } catch (e) {} const a = Object.assign({}, ZONE_DEFAUT, (o.acts || {})[act] || {}); a.delai = o.delai == null ? 10 : o.delai; return a; }
function zoneRegler(base, act, ch) { let o = {}; try { o = JSON.parse(base.reglages["zone-cardio"] || "{}") || {}; } catch (e) {} o.acts = o.acts || {}; const c = zoneCfg(base, act), ent = (v, a, b, d) => { const n = Math.round(Number(v)); return v === "" || v == null || !isFinite(n) ? d : Math.max(a, Math.min(b, n)); };
  let bas = ent(ch.bas, 40, 220, c.bas), haut = ent(ch.haut, 40, 220, c.haut); if (bas > haut) { const t = bas; bas = haut; haut = t; } if (haut - bas < 5) haut = bas + 5;
  o.acts[act] = { on: ch.on == null ? c.on : !!ch.on, bas, haut }; o.delai = ent(ch.delai, 0, 120, c.delai); base.reglages["zone-cardio"] = JSON.stringify(o); return zoneCfg(base, act); }
/* morceaux de la séance, un par changement d'allure, puis le total par allure ; null si aucun bouton d'allure n'a été touché */
function phasesBilan(R, evts) { const G = R && R.gps; if (!G || !gpsUtile(R)) return null; const fin = G.duree || 0, dep = Math.max(0, G.premier || 0), E = (evts || []).filter(e => e.k === "phase" && PHASES[e.p]).map(e => ({ s: Math.round((e.ts - R.debut) / 1000), p: e.p })).filter(e => e.s >= 0 && e.s < fin).sort((a, b) => a.s - b.s); if (!E.length) return null;
  const bornes = [{ s: dep, p: R.act === "marche" ? "marche" : "footing" }]; E.forEach(e => { const s = Math.max(dep, e.s), d = bornes[bornes.length - 1]; if (s - d.s < 2) d.p = e.p; else bornes.push({ s, p: e.p }); });
  const L = bornes.map((b, i) => { const z = i + 1 < bornes.length ? bornes[i + 1].s : fin, d = Math.max(0, Math.round(gpsDistA(G, z) - gpsDistA(G, b.s))), t = Math.max(0, z - b.s); return Object.assign({ n: i + 1, p: b.p, debut: b.s, t, d, allure: d >= 20 ? allureTxt(d, t) : "–" }, h10Entre(R, b.s, z + (i + 1 === bornes.length ? 1 : 0))); });
  const tot = Object.keys(PHASES).map(p => { const l = L.filter(x => x.p === p); if (!l.length) return null; const t = l.reduce((a, x) => a + x.t, 0), d = l.reduce((a, x) => a + x.d, 0); let n = 0, som = 0, max = 0, imp = 0;
    l.forEach(x => { (R.l || []).forEach(y => { if (y[0] >= x.debut && y[0] < x.debut + x.t) { imp += y[4]; if (y[1]) { n++; som += y[1]; if (y[1] > max) max = y[1]; } } }); }); return { p, nb: l.length, t, d, allure: d >= 20 ? allureTxt(d, t) : "–", fcMoy: n ? Math.round(som / n) : null, fcMax: n ? max : null, impacts: imp }; }).filter(Boolean);
  return { l: L, tot }; }
/* temps passé sous, dans et au-dessus de la zone, pendant le footing seulement quand il y a des allures ; null si la zone n'a pas servi */
function zoneBilan(R, evts) { const Z = (evts || []).filter(e => e.k === "zone").map(e => Object.assign({ s: Math.round((e.ts - R.debut) / 1000) }, e)).sort((a, b) => a.s - b.s); if (!Z.some(z => z.on)) return null; const P = phasesBilan(R, evts), o = { sous: 0, dans: 0, sur: 0, bas: 0, haut: 0, delai: 10 };
  (R.l || []).forEach(x => { if (!x[1]) return; let z = null; for (const y of Z) if (y.s <= x[0] + 60 && (y.s <= x[0] || !z)) z = y; if (!z || !z.on) return; if (P && R.act !== "marche") { const m = P.l.find(q => x[0] >= q.debut && x[0] < q.debut + q.t); if (m && m.p !== "footing") return; }
    if (x[1] < z.bas) o.sous++; else if (x[1] > z.haut) o.sur++; else o.dans++; });
  const d = Z.filter(z => z.on).pop(); o.bas = d.bas; o.haut = d.haut; o.delai = d.delai; o.tot = o.sous + o.dans + o.sur; return o.tot ? o : null; }
function zoneBilanTxt(o) { const p = (v) => dureeCourte(v) + " (" + Math.round(v / o.tot * 100) + " %)"; return "🎯 Zone cardio " + o.bas + "-" + o.haut + " : dedans " + p(o.dans) + " · au-dessus " + p(o.sur) + " · en dessous " + p(o.sous); }
function phasesDetail(T, evts, R) { const f = (v) => v == null ? "–" : v, B = R ? phasesBilan(R, evts) : null, Z = R ? zoneBilan(R, evts) : null;
  if (Z) T.push("", zoneBilanTxt(Z) + " · pic toléré " + Z.delai + " s");
  if (!B) return; T.push("", "Par allure :", "Allure | Fois | Temps | Distance | Allure moy | FC moy | FC max | Impacts"); B.tot.forEach(x => T.push([phaseNom(x.p), x.nb, chrono(x.t), kmTxt(x.d), x.allure, f(x.fcMoy), f(x.fcMax), x.impacts].join(" | ")));
  T.push("", "Dans l'ordre :", "N° | Allure | Départ | Temps | Distance | Allure moy | FC moy | FC max | Impacts"); B.l.forEach(x => T.push([x.n, phaseNom(x.p), heureS(R.debut + x.debut * 1000), chrono(x.t), kmTxt(x.d), x.allure, f(x.fcMoy), f(x.fcMax), x.impacts].join(" | "))); }
/* ===== 🏃 Fractionné guidé (essai 136) =====
   Réglage gardé dans reglages["frac-guide"]. Une étape finie = {ts, k:"frac", deb, typ:"echauf|effort|repos|calme", no, nb, s0, t, d, fm, fx, sur, lim, part}. */
const FRAC_DEFAUT = { nb: 6, m: 400, repos: 60, echauf: 15, calme: 10, fcOn: true, fcMax: 165, fcDelai: 5, alOn: false, alMin: 310, alMax: 320 };
function fracLire(base) { let o = {}; try { o = JSON.parse(base.reglages["frac-guide"] || "{}") || {}; } catch (e) {} return Object.assign({}, FRAC_DEFAUT, o); }
/* « 5:10 » ou « 5.10 » ou « 5 10 » → 310 s ; null si illisible */
function fracAllure(t) { const m = /^\s*(\d{1,2})\s*[:.,' h]\s*(\d{2})\s*$/.exec(String(t == null ? "" : t)); if (!m || Number(m[2]) > 59) return null; const s = Number(m[1]) * 60 + Number(m[2]); return s >= 120 && s <= 900 ? s : null; }
function fracRegler(base, ch) { const c = fracLire(base), ent = (k, a, b) => { const v = ch[k]; if (v === undefined || v === "" || v === null) return; const n = Math.round(Number(v)); if (isFinite(n)) c[k] = Math.max(a, Math.min(b, n)); };
  ent("nb", 1, 40); ent("m", 100, 5000); ent("repos", 10, 900); ent("echauf", 0, 60); ent("calme", 0, 60); ent("fcMax", 80, 220); ent("fcDelai", 0, 60); ent("alMin", 120, 900); ent("alMax", 120, 900);
  if (ch.fcOn != null) c.fcOn = !!ch.fcOn; if (ch.alOn != null) c.alOn = !!ch.alOn; if (c.alMin > c.alMax) { const t = c.alMin; c.alMin = c.alMax; c.alMax = t; }
  base.reglages["frac-guide"] = JSON.stringify(c); return c; }
function fracNom(c) { return "Norvégien " + c.nb + " × " + c.m + " m"; }
function fracAlertes(c) { return [c.fcOn ? 1 : 0, c.fcMax, c.fcDelai, c.alOn ? 1 : 0, c.alMin, c.alMax].join("|"); }
/* texte lu par GuideFrac.java ; pas de repos après le dernier effort */
function fracTexte(c) { const L = [fracNom(c), fracAlertes(c)]; if (c.echauf) L.push("echauf|" + c.echauf * 60); for (let i = 1; i <= c.nb; i++) { L.push("effort|" + c.m); if (i < c.nb) L.push("repos|" + c.repos); } if (c.calme) L.push("calme|" + c.calme * 60); return L.join("\n"); }
function fracBilan(evts, debut) { const L = (evts || []).filter(e => e.k === "frac" && (!debut || e.deb === debut)).sort((a, b) => a.s0 - b.s0); if (!L.length) return null;
  const l = L.map(e => Object.assign({}, e, { al: e.d >= 20 && e.t > 0 ? Math.round(e.t / e.d * 1000) : null })), eff = l.filter(e => e.typ === "effort"), ent = eff.filter(e => !e.part && e.al), o = { l, eff, ent, nb: eff.length ? eff[0].nb : 0 };
  if (ent.length) { const t = ent.reduce((a, e) => a + e.t, 0), d = ent.reduce((a, e) => a + e.d, 0); o.al = Math.round(t / d * 1000); o.lent = Math.max(...ent.map(e => e.al)); o.vite = Math.min(...ent.map(e => e.al)); o.sur = ent.reduce((a, e) => a + (e.sur || 0), 0); o.lim = ent[0].lim; }
  if (ent.length > 1) { o.ecart = ent[ent.length - 1].al - ent[0].al; o.avis = o.ecart > 10 ? "Tu es parti trop vite : le dernier effort est " + o.ecart + " s/km plus lent que le premier." : o.ecart < -10 ? "Tu as fini plus vite : le dernier effort est " + -o.ecart + " s/km plus rapide que le premier." : "Allure régulière : " + Math.abs(o.ecart) + " s/km entre le premier et le dernier effort."; }
  return o; }
const fracNomEtape = (e) => (e.typ === "effort" ? "Effort " + e.no : e.typ === "repos" ? "Repos " + e.no : e.typ === "echauf" ? "Échauffement" : "Retour au calme") + (e.part ? " (coupé)" : "");
const fracAl = (s) => s == null ? "–" : chrono(s);
function fracTxt(B) { if (!B) return []; const T = ["🏃 Fractionné guidé : " + B.ent.length + " effort" + (B.ent.length > 1 ? "s" : "") + " complet" + (B.ent.length > 1 ? "s" : "") + " sur " + (B.nb || "?") + (B.al ? " · allure moyenne " + chrono(B.al) + " /km" : "")]; if (B.avis) T.push(B.avis);
  if (B.lim && B.ent.length) T.push("Cœur au-dessus de " + B.lim + " pendant les efforts : " + dureeCourte(B.sur));
  T.push("Étape | Temps | Distance | Allure /km | FC moy | FC max | Temps au-dessus"); B.l.forEach(e => T.push([fracNomEtape(e), chrono(Math.round(e.t)), e.d + " m", fracAl(e.al), e.fm || "–", e.fx || "–", e.lim ? dureeCourte(e.sur || 0) : "–"].join(" | "))); return T; }
function ravitoDetail(T, evts, R, mlH) { phasesDetail(T, evts, R); { const F = fracBilan(evts, R && R.debut); if (F) T.push("", ...fracTxt(F)); } evts = evts.filter(e => e.k !== "phase" && e.k !== "zone" && e.k !== "frac"); if (!evts.length) return; const st = scoreEtat(evts), o = ravitoTotaux(evts), h = (ts) => { const d = new Date(ts); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  notesDictees(T, evts, h);
  if (evts.every(e => e.k === "vnote")) return;
  T.push("", "Ravitaillement et score :");
  if (st) { const e = ecartCl(st.moiCl, st.advCl); T.push("Match : " + st.moi + (st.moiCl ? " (" + st.moiCl + ")" : "") + " contre " + st.adv + (advTxt(st.m) ? " (" + advTxt(st.m) + ")" : "") + " · score " + scoreTxt(st) + (e ? " · écart : " + Math.abs(e) + " échelon" + (Math.abs(e) > 1 ? "s" : "") + (e > 0 ? " au-dessus de moi" : " en dessous de moi") : e === 0 ? " · même classement" : "")); if (st.m.advNote) T.push("Note sur l'adversaire : " + st.m.advNote); const sx = scoreStatsTxt(st); if (sx) T.push("Stats (⌚ montre) : " + sx); }
  if (o.eau || o.sucre) { const p = Object.keys(o.par).map(k => RAVITO[k].nom.toLowerCase() + " " + (RAVITO[k].unite === "ml" ? (o.par[k].q / 10) + " cl" : (o.par[k].n ? o.par[k].n + " (" + Math.round(o.par[k].q) + " g)" : Math.round(o.par[k].q) + " g"))).join(", ");
    T.push("Pris pendant la séance : " + p + " → eau " + (o.eau / 1000).toFixed(2).replace(".", ",") + " L, sucre " + o.sucre + " g, sel " + String(o.sel).replace(".", ",") + " g, " + o.kcal + " kcal");
    if (R && R.debut) { const sec = ((R.l || []).length ? R.l[R.l.length - 1][0] : 0); if (sec > 0) T.push("Eau par heure : " + Math.round(o.eau / (sec / 3600)) + " ml/h (objectif " + (mlH || 700) + ")"); } }
  T.push("Heure | Quoi | Score à ce moment | Total bu / sucre");
  let cum = []; evts.forEach(e => { if (e.k === "match") { T.push(h(e.ts) + " | début du match contre " + (e.adv || "?") + " | | "); return; } if (e.k === "set" || e.k === "stb") { T.push(h(e.ts) + " | " + (e.k === "set" ? "set suivant" : "super tie-break") + " | " + scoreA(st, e.ts) + " | "); return; }
    if (e.k === "diag") { T.push(h(e.ts) + " | 🔧 " + e.t + " | | "); return; }
    if (e.k === "vnote") { T.push(h(e.ts) + " | 🎙️ « " + e.t + " »" + (e.ctx ? " (" + e.ctx + ")" : "") + " | " + scoreA(st, e.ts) + " | "); return; }
    cum.push(e); const R0 = RAVITO[e.k], tot = ravitoTotaux(cum);
    if (e.k === "jeu") { T.push(h(e.ts) + " | jeu " + (e.qui ? (st ? st.adv : "adversaire") : (st ? st.moi : "moi")) + " | " + scoreA(st, e.ts) + " | " + (tot.eau / 1000).toFixed(2).replace(".", ",") + " L / " + tot.sucre + " g"); return; }
    if (R0) T.push(h(e.ts) + " | " + R0.icone + " " + R0.nom.toLowerCase() + " " + (R0.unite === "ml" ? (e.q / 10) + " cl" : (e.n ? e.n + " (" + Math.round(e.q) + " g)" : Math.round(e.q) + " g")) + " | " + scoreA(st, e.ts) + " | " + (tot.eau / 1000).toFixed(2).replace(".", ",") + " L / " + tot.sucre + " g"); }); }
function avecRavito(x, evts) { if (!evts || !evts.length) return x; x.evts = evts; const l = ravitoLigne(evts); if (l.length) { x.resultat += " · " + l.join(" · "); } return x; }
/* ✍️ Notes libres du ressenti */
function ressentiNoter(n, txt) { if (!n) return null; const rs = Object.assign({}, n.ressenti || {}), t = String(txt || "").trim().slice(0, 3000); if (t) rs.notes = t; else delete rs.notes; if (Object.keys(rs).length) n.ressenti = rs; else delete n.ressenti; return rs; }




/* ===== 📝 Notes « à regarder plus tard » (dictées à la manette ou écrites) — essai 22 ===== */
function notesLire(base) { return lireListe(base.reglages["notes-plus-tard"]).filter(n => n && n.ts && n.t).sort((a, b) => b.ts - a.ts); }
function noteAjouter(base, ts, t, source, cat) { const l = notesLire(base); if (l.some(n => n.ts === ts && n.t === t)) return null; const n = { ts, t: String(t).slice(0, 2000), src: source || "voix", cat: cat === "btp" ? "btp" : "claude" }; l.push(n); base.reglages["notes-plus-tard"] = JSON.stringify(l); return n; }
const noteCat = (n) => n.cat === "btp" ? "btp" : "claude";
function rapportNotes(base, toutes, cat) { cat = cat === "btp" ? "btp" : "claude"; const L = notesLire(base).filter(n => noteCat(n) === cat && (toutes || !n.fait)).slice().reverse(), T = [(cat === "btp" ? "🏗️ NOTES POUR 4B BTP" : "🤖 NOTES POUR CLAUDE") + " — " + (toutes ? "toutes" : "pas encore traitées") + " (" + L.length + ") — Journal d'activité"];
  let j = ""; L.forEach(n => { const d = isoJour(n.ts); if (d !== j) { j = d; T.push("", "▸ " + jourTxt(d).toUpperCase()); } T.push("- " + hhmm(n.ts) + (n.src === "voix" ? " 🎙️" : " ✍️") + (n.fait ? " ✅" : "") + " : " + n.t); });
  if (!L.length) T.push("", "(aucune note)"); return T.join("\n"); }
function noteRegler(base, ts, ch) { const l = notesLire(base).map(n => n.ts === ts ? Object.assign({}, n, ch) : n).filter(n => !n.suppr); base.reglages["notes-plus-tard"] = JSON.stringify(l); }

/* ===== 🎾 Fiches adversaires (essai 15) ===== */
const CLASSEMENTS = ["NC", "40", "30/5", "30/4", "30/3", "30/2", "30/1", "30", "15/5", "15/4", "15/3", "15/2", "15/1", "15", "5/6", "4/6", "3/6", "2/6", "1/6", "0", "-2/6", "-4/6", "-15", "-30", "Top 60 / 100"];
const normNom = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
function advLire(base) { return lireListe(base.reglages["adversaires"]).filter(a => a && a.nom); }
function advTrouver(base, nom) { const n = normNom(nom); return n ? advLire(base).filter(a => normNom(a.nom) === n).sort((a, b) => (b.maj || 0) - (a.maj || 0))[0] || null : null; }
function advEnregistrer(base, f) { const nom = String(f.nom || "").trim().slice(0, 40); if (!nom) return null; const l = advLire(base).filter(a => normNom(a.nom) !== normNom(nom));
  const a = { nom, cl: CLASSEMENTS.includes(f.cl) ? f.cl : "", ancien: CLASSEMENTS.includes(f.ancien) ? f.ancien : "", ans: Math.max(0, Math.min(80, Math.round(Number(f.ans) || 0))) || null, main: f.main === "G" ? "G" : f.main === "D" ? "D" : "", note: String(f.note || "").trim().slice(0, 300), maj: Date.now() };
  l.push(a); base.reglages["adversaires"] = JSON.stringify(l); return a; }
/* écart de classement : positif = l'adversaire est mieux classé que moi (en échelons) */
function ecartCl(moi, adv) { const a = CLASSEMENTS.indexOf(moi), b = CLASSEMENTS.indexOf(adv); return a < 0 || b < 0 ? null : b - a; }
function advTxt(m) { const t = []; if (m.advCl) t.push(m.advCl); if (m.advAncien && m.advAncien !== m.advCl) t.push("ancien " + m.advAncien); if (m.advAns) t.push(m.advAns + " an" + (m.advAns > 1 ? "s" : "") + " de tennis"); if (m.advMain) t.push(m.advMain === "G" ? "gaucher" : "droitier"); return t.join(", "); }
/* résultats passés contre un adversaire (matchs notés dans les séances) */
function advResultats(base, nom) { const n = normNom(nom), ev = evtsLire(base).slice().sort((a, b) => a.ts - b.ts), res = [];
  ev.forEach((m, i) => { if (m.k !== "match" || normNom(m.adv) !== n) return; const fin = (ev.slice(i + 1).find(x => x.k === "match") || { ts: m.ts + 6 * 3600e3 }).ts;
    const st = scoreEtat(ev.filter(x => x.ts >= m.ts && x.ts < fin)); if (!st) return; const g = st.sets.filter(x => x.a > x.b).length, p = st.sets.filter(x => x.b > x.a).length;
    res.push({ ts: m.ts, score: scoreTxt(st), gagne: g > p ? true : p > g ? false : null }); });
  return res; }

/* ===== 🩺 Santé (données du 📒 carnet) et 📋 rapport du jour / de la semaine (essai 12) ===== */
/* Repères de tension (société européenne d'hypertension) : < 130/85 normale, 130-139 / 85-89 à surveiller, ≥ 140/90 élevée, ≥ 180/110 très élevée ; < 90/60 basse */
function tensionNiveau(sys, dia) { sys = Number(sys) || 0; dia = Number(dia) || 0;
  if (sys >= 180 || dia >= 110) return { n: 3, t: "très élevée", c: "#b71c1c" }; if (sys >= 140 || dia >= 90) return { n: 2, t: "élevée", c: "#c62828" };
  if (sys >= 130 || dia >= 85) return { n: 1, t: "à surveiller", c: "#c98a00" }; if (sys && (sys < 90 || dia < 60)) return { n: 1, t: "basse", c: "#c98a00" }; return { n: 0, t: "normale", c: "#1f6b43" }; }
const JOURS_C = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
function isoJour(ms) { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function jourTxt(iso) { const [a, m, j] = iso.split("-").map(Number), d = new Date(a, m - 1, j); return JOURS_C[d.getDay()] + " " + String(j).padStart(2, "0") + "/" + String(m).padStart(2, "0"); }
function hhmm(ms) { const d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
function santeMesures(sante, jours) { const l = []; ((sante && sante.sante) || []).forEach(e => { if (jours && !jours.includes(e.date)) return; (e.mesures || []).forEach(m => { if (m && m.sys) l.push({ date: e.date, heure: m.heure || "", sys: m.sys, dia: m.dia, pouls: m.pouls || null, niv: tensionNiveau(m.sys, m.dia) }); }); });
  return l.sort((a, b) => (b.date + b.heure).localeCompare(a.date + a.heure)); }
function douleursActives(sante) { return ((sante && sante.douleurs) || []).filter(d => !d.fin).map(d => { const s = (d.suivi || []).slice().sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure)), der = s[s.length - 1]; return Object.assign({}, d, { dernier: der || null }); }); }
/* Essai 89 (15/12/2026) : 🩺 moyenne de la tension du MATIN (mesures avant midi) jugée au seuil de l'automesure à la maison (135/85, règle des 3) */
function tensionNiveauMoy(sys, dia) { if (sys >= 180 || dia >= 110) return { n: 3, t: "très élevée", c: "#b71c1c" }; if (sys >= 135 || dia >= 85) return { n: 2, t: sys >= 135 && dia >= 85 ? "au-dessus du seuil maison" : sys >= 135 ? "1er chiffre " + (sys < 136 ? "à la limite" : "au-dessus") + " (135)" : "2e chiffre " + (dia < 86 ? "à la limite" : "au-dessus") + " (85)", c: "#c62828" };   // essai 92 : dit lequel des deux chiffres
  if (sys < 90 || dia < 60) return { n: 1, t: "basse", c: "#c98a00" }; if (sys >= 130 || dia >= 82) return { n: 1, t: "proche du seuil", c: "#c98a00" }; return { n: 0, t: "normale", c: "#1f6b43" }; }
const vir1 = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
function tensionMatins(sante, nb) { const par = {}; santeMesures(sante).forEach(m => { const h = hMin(m.heure); if (h == null || h >= 720) return; (par[m.date] = par[m.date] || []).push(m); });
  return Object.keys(par).sort().reverse().slice(0, nb || 30).map(d => { const l = par[d], n = l.length, sys = l.reduce((a, m) => a + m.sys, 0) / n, dia = l.reduce((a, m) => a + m.dia, 0) / n, po = l.filter(m => m.pouls);
    return { date: d, n, sys: Math.round(sys * 10) / 10, dia: Math.round(dia * 10) / 10, pouls: po.length ? Math.round(po.reduce((a, m) => a + m.pouls, 0) / po.length) : null, txt: vir1(sys) + "/" + vir1(dia), niv: tensionNiveauMoy(sys, dia) }; }); }
/* 🩺 Matin pour le tableau de bord : test VFC du réveil du jour, FC de repos face aux tests précédents (même position), tension du matin, poids sur 7 jours */
function matinEtat(base, sante, now) { const auj = isoJour(now), M = { vfc: null, tension: null, poids: null };
  const L = vfcTests(base), R = L.filter(x => x.type === "reveil" && x.fiable), e = R.filter(x => isoJour(x.t) === auj).pop();
  if (e) { const av = R.filter(x => x.t < e.t && vfcPos(x) === vfcPos(e)).slice(-7), v = vfcFeu(L, e), fcMoy = av.length >= 3 ? Math.round(av.reduce((a, x) => a + x.fc, 0) / av.length) : null;
    M.vfc = { t: e.t, pos: vfcPos(e), fc: e.fc, rmssd: e.rmssd, feu: v.feu, n: v.n, moy: v.moy || null, fcMoy, nAv: av.length, ecartFc: fcMoy != null ? e.fc - fcMoy : null }; }
  const T = tensionMatins(sante, 1)[0]; if (T && T.date === auj) M.tension = T;
  const P = ((sante && sante.sante) || []).filter(x => x.poids).sort((a, b) => b.date.localeCompare(a.date));
  if (P.length && P[0].date >= isoJour(now - 6 * 864e5)) { const d = P[0], ref = P.find(x => x.date <= isoJour(now - 7 * 864e5)) || P[P.length - 1];
    M.poids = { date: d.date, kg: d.poids, ecart: ref !== d ? Math.round((d.poids - ref.poids) * 10) / 10 : null, depuis: ref !== d ? ref.date : null }; }
  /* niveau d'alerte : 2 = pas récupéré, 1 = un peu en dessous, 0 = ok, null = rien à juger */
  let niv = null, pourquoi = ""; const V = M.vfc;
  if (V && V.feu) { niv = V.feu === "🔴" ? 2 : V.feu === "🟠" ? 1 : 0; pourquoi = "VFC du réveil " + V.feu; }
  else if (V && V.ecartFc != null) { niv = V.ecartFc >= 8 ? 2 : V.ecartFc >= 5 ? 1 : 0; pourquoi = "FC de repos " + V.fc + " (habitude " + V.fcMoy + ")"; }
  M.niv = niv; M.pourquoi = pourquoi; return M; }
function matinTxt(M) { const P = [];
  if (M.vfc) { const V = M.vfc; P.push("FC repos " + V.fc + (V.fcMoy != null ? " (habitude " + V.fcMoy + ")" : "") + " · VFC " + vir1(V.rmssd) + " ms " + (V.feu || "(" + V.n + "/7)") + ", " + V.pos); } else P.push("pas de test VFC ce matin");
  P.push(M.tension ? "tension " + M.tension.txt + " (moyenne de " + M.tension.n + " mesure" + (M.tension.n > 1 ? "s" : "") + ", " + M.tension.niv.t + ")" : "pas de tension ce matin");
  if (M.poids) P.push("poids " + vir1(M.poids.kg) + " kg" + (M.poids.ecart != null ? " (" + (M.poids.ecart > 0 ? "+" : "") + vir1(M.poids.ecart) + " depuis le " + M.poids.depuis.slice(8) + "/" + M.poids.depuis.slice(5, 7) + ")" : ""));
  return P.join(" · "); }
/* 😴 essai 58 : nuits notées dans le carnet (une par jour de réveil) */
function hMin(t) { const m = /^(\d{1,2}):(\d{2})/.exec(t || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
function dureeNuit(coucher, lever) { const a = hMin(coucher), b = hMin(lever); if (a == null || b == null) return null; let d = b - a; if (d <= 0) d += 1440; return d > 0 && d < 1080 ? d : null; }
function nuits(sante) { return ((sante && sante.sante) || []).filter(e => e && e.sommeil).map(e => Object.assign({ date: e.date }, e.sommeil, { duree: dureeNuit(e.sommeil.coucher, e.sommeil.lever) })).sort((a, b) => b.date.localeCompare(a.date)); }
function nuitTxt(n) { return [(n.coucher || "?") + " → " + (n.lever || "?") + (n.duree ? " (" + hm(n.duree * 60) + ")" : ""), n.qualite != null ? "qualité " + n.qualite + "/10" : "", n.cafes != null ? "☕ " + n.cafes + " café" + (n.cafes > 1 ? "s" : "") + " la veille" + (n.dernierCafe ? ", dernier à " + n.dernierCafe : "") : "", n.note || ""].filter(Boolean).join(" · "); }
function moyHeure(l) { const v = l.map(hMin).filter(x => x != null).map(x => x < 720 ? x + 1440 : x); if (!v.length) return null; const m = Math.round(v.reduce((a, x) => a + x, 0) / v.length) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
/* essai 92 : toutes les séances comptent. Avec le cardio à la seconde : TRIMP. Sans lui (pompes, muscu, ceinture oubliée) : effort ressenti (échelle de 0 à 10)
   × minutes × 0,25 — réglé sur ses séances qui ont les deux (footings 13 et 14/12, tennis 15/12 : 54, 59, 67 au cardio pour 57, 52, 80 estimés).
   Sans ressenti : effort moyen. Répétitions : une pause compte au plus 3 min. */
const CHARGE_SRPE = 0.25;
function minutesReps(tls) { let s = 0; tls.forEach(tl => { const l = tl.map(Number).sort((a, b) => a - b); for (let i = 1; i < l.length; i++) s += Math.min(180, l[i] - l[i - 1]); }); return s / 60; }
function chargeDetail(x) { if (x && x.doublon) return { c: 0, estime: false }; const r = (x && x.ref) || {}, R = r.n && r.n.h10rec; if (R && (R.l || []).some(y => y[1] > 0)) return { c: Math.round(chargeR(R) || 0), estime: false };
  const tls = r.tl ? [r.tl] : (r.notes || []).map(n => (n.reps || n.pompes || n.pjour || {}).tl).filter(t => t && t.length), e = x && x.ressenti && x.ressenti.effort, note = e != null && EFFORT_CR10[e];
  if (!tls.length && !note && !(R && ACT_INT[x.act])) return { c: 0, estime: false };
  const min = tls.length ? minutesReps(tls) : Math.min(240, ((x && x.duree) || 0) / 60); return { c: Math.round((note || 5) * min * CHARGE_SRPE), estime: true }; }
function chargeLigne(x) { return chargeDetail(x).c; }
function rapportPeriode(base, sante, nb, maintenant) { const now = maintenant || Date.now(), jours = []; for (let k = 0; k < nb; k++) jours.push(isoJour(now - k * 86400000));
  const S = sante || {}, toutes = lignesHistorique(base), L = toutes.filter(x => jours.includes(isoJour(x.t))), T = [];
  T.push("📋 RAPPORT — " + (nb === 1 ? "aujourd'hui, " + jourTxt(jours[0]) : nb + " derniers jours (" + jourTxt(jours[nb - 1]) + " → " + jourTxt(jours[0]) + ")") + " — Journal d'activité");
  /* Synthèse */
  const ch = L.reduce((a, x) => a + chargeLigne(x), 0), dur = L.reduce((a, x) => a + (x.doublon ? 0 : x.duree || 0), 0);
  T.push("", "SYNTHÈSE", "Séances : " + L.filter(x => !x.doublon).length + " · durée " + dureeCourte(dur) + " · charge totale " + ch);
  { const s7 = toutes.filter(x => now - x.t < 7 * 864e5).reduce((a, x) => a + chargeLigne(x), 0), s28 = toutes.filter(x => now - x.t < 28 * 864e5).reduce((a, x) => a + chargeLigne(x), 0);
    if (s28 > 0) T.push("Charge 7 jours : " + s7 + " · moyenne d'une semaine sur 4 semaines : " + Math.round(s28 / 4) + " · rapport " + (s7 / (s28 / 4)).toFixed(2).replace(".", ",") + " (≈ 0,8 à 1,3 = normal, > 1,5 = forte hausse)"); }
  const J = (S.jours || []).filter(j => jours.includes(j.date));
  if (J.length) { const ok = J.filter(j => j.objectif && j.eau >= j.objectif).length; T.push("Eau : objectif atteint " + ok + " jour" + (ok > 1 ? "s" : "") + " sur " + J.length + " · moyenne " + (J.reduce((a, j) => a + j.eau, 0) / J.length / 1000).toFixed(2).replace(".", ",") + " L/jour"); }
  const M = santeMesures(S, jours); if (M.length) { const ms = Math.round(M.reduce((a, m) => a + m.sys, 0) / M.length), md = Math.round(M.reduce((a, m) => a + m.dia, 0) / M.length), hautes = M.filter(m => m.niv.n >= 2).length;
    T.push("Tension : " + M.length + " mesure" + (M.length > 1 ? "s" : "") + " · moyenne " + ms + "/" + md + " (" + tensionNiveau(ms, md).t + ")" + (hautes ? " · " + hautes + " élevée" + (hautes > 1 ? "s" : "") : "")); }
  { const NU = nuits(S).filter(n => jours.includes(n.date)); if (NU.length) { const q = NU.filter(n => n.qualite != null), du = NU.filter(n => n.duree), c = NU.filter(n => n.cafes != null), co = moyHeure(NU.map(n => n.coucher));
      T.push("Sommeil : " + NU.length + " nuit" + (NU.length > 1 ? "s" : "") + " notée" + (NU.length > 1 ? "s" : "") + (q.length ? " · qualité moyenne " + (q.reduce((a, n) => a + n.qualite, 0) / q.length).toFixed(1).replace(".", ",") + "/10" : "") + (du.length ? " · durée moyenne " + hm(du.reduce((a, n) => a + n.duree, 0) / du.length * 60) : "") + (co ? " · coucher moyen " + co : "") + (c.length ? " · café " + (c.reduce((a, n) => a + n.cafes, 0) / c.length).toFixed(1).replace(".", ",") + "/jour" : "")); } }
  const NM = {}; nuitsMontre(base).forEach(n => { if (!NM[n.date]) NM[n.date] = n; });
  { const W = jours.map(d => NM[d]).filter(Boolean); if (W.length) { const sc = W.filter(n => n.score != null), dm = W.filter(n => n.dormi != null);
      T.push("Sommeil ⌚ COROS : " + pl(W.length, "nuit") + (dm.length ? " · dormi en moyenne " + hm(dm.reduce((a, n) => a + n.dormi, 0) / dm.length * 60) : "") + (sc.length ? " · note moyenne " + Math.round(sc.reduce((a, n) => a + n.score, 0) / sc.length) + "/100" : "")); } }
  if (S.nut) { const RV = reservesBilan(base, S, now); T.push("⛽ Réserves de sucre estimées : " + RV.pct + " % (muscles " + RV.pctM + " %, foie " + RV.pctF + " %)" + (RV.fiable ? "" : " — repas pas assez notés sur 48 h"));
    sortiesLire(base, now).filter(s => s.t > now).forEach(s => { const B = sortieBilan(base, S, s, now); T.push("📅 Sortie prévue : " + B.titre + " · réserves au départ ~" + B.pctDepart + " %, à l'arrivée ~" + B.pctApres + " %"); }); }
  { const VL = seancesVelo(base); if (VL.length) { const C = puissanceCourbe(base); T.push("📈 FTP estimée : " + (C.ftp != null ? C.ftp + " W" + (C.approx ? " (approximative)" : "") : "–") + " · meilleurs : " + C.durees.filter(x => x.w != null).map(x => x.nom + " " + x.w + " W").join(", "));
    VL.filter(o => jours.includes(isoJour(o.ligne.t))).forEach(o => T.push("🚲 Home-trainer " + jourTxt(isoJour(o.ligne.t)) + " : " + deriveTxt(deriveVelo(o.R)))); } }
  const DA = douleursActives(S); if (DA.length) T.push("Douleurs en cours : " + DA.map(d => d.zone + (d.dernier ? " " + d.dernier.niveau + "/10 (" + jourTxt(d.dernier.date) + ")" : d.intensite ? " (" + d.intensite.toLowerCase() + ")" : "")).join(" · "));
  { const P = ((S.sante) || []).filter(e => e.poids && jours.includes(e.date)).sort((a, b) => a.date.localeCompare(b.date)); if (P.length) T.push("Poids : " + P.map(e => jourTxt(e.date) + " " + String(e.poids).replace(".", ",") + " kg").join(" · ")); }
  { const NL = notesLire(base).filter(n => jours.includes(isoJour(n.ts)) && !n.fait && n.cat !== "btp"); if (NL.length) T.push("📝 Notes « à regarder plus tard » : " + NL.length + " (rapport à part, dans 📝)"); }
  /* Jour par jour */
  jours.forEach(d => { const lj = L.filter(x => isoJour(x.t) === d).sort((a, b) => a.t - b.t), jj = J.find(j => j.date === d), mj = M.filter(m => m.date === d).reverse(),
      dj = ((S.douleurs) || []).map(x => ({ zone: x.zone, s: (x.suivi || []).filter(v => v.date === d) })).filter(x => x.s.length), sj = ((S.sante) || []).find(e => e.date === d), ij = jourIncompletTxt(base, S, d);
    if (!lj.length && !mj.length && !dj.length && !(jj && jj.eau) && !(sj && (sj.sommeil || (sj.siestes || []).length)) && !NM[d] && !ij) return;
    T.push("", "▸ " + jourTxt(d).toUpperCase());
    if (sj && sj.sommeil) T.push("- 😴 Nuit : " + nuitTxt(Object.assign({}, sj.sommeil, { duree: dureeNuit(sj.sommeil.coucher, sj.sommeil.lever) })));
    if (NM[d]) T.push("- ⌚ Nuit COROS : " + nuitMontreTxt(NM[d]));
    lj.forEach(x => { T.push("- " + hhmm(x.t) + " " + actNom(x.act) + " · " + dureeCourte(x.duree || 0) + " · " + x.resultat); const rs = x.ref && x.ref.n && x.ref.n.ressenti; if (rs) T.push("  Ressenti : " + ressentiTxt(rs));
      (x.evts || []).filter(e => e.k === "vnote").forEach(e => T.push("  🎙️ " + hhmm(e.ts) + (e.ctx ? " (" + e.ctx + ")" : "") + " : « " + e.t + " »")); });
    if (ij) T.push("- " + ij);
    if (jj) T.push("- 💧 Eau : " + (jj.eau / 1000).toFixed(2).replace(".", ",") + " L / " + (jj.objectif / 1000).toFixed(1).replace(".", ",") + " L (" + Math.round(jj.eau / Math.max(1, jj.objectif) * 100) + " %)");
    mj.forEach(m => T.push("- 🩺 Tension " + (m.heure ? m.heure + " " : "") + m.sys + "/" + m.dia + (m.pouls ? " · pouls " + m.pouls : "") + " (" + m.niv.t + ")"));
    dj.forEach(x => x.s.forEach(v => T.push("- 😣 " + x.zone + " " + v.niveau + "/10" + (v.heure ? " à " + v.heure : "") + (v.note ? " · " + v.note : ""))));
    if (sj && sj.siestes && sj.siestes.length) T.push("- 😴 Sieste : " + sj.siestes.map(m => m + " min").join(", ")); });
  if (nb === 1) { const C = calTxt(calBilan(base, S, null, now)); if (C.length) T.push("", ...C); if (S.nut && S.profil) T.push("", ...muscleJourTxt(muscleEtat(base, S, now))); }
  if (nb === 7 && S.nut && S.profil) T.push("", ...muscleSemaineTxt(muscleSemaine(base, S, now)));
  return T.join("\n"); }

/* ===== ❤️ Courbe du cœur et zones d'une séance (essai 84, validé le 12/12/2026) — mêmes zones que le tableau de bord (% de la FC max) ===== */
function zoneDe(fc, P) { const f = fc / P.max; let z = 0; while (z < 4 && f >= ZONES[z + 1][0]) z++; return z; }
function zonesSeance(R, P) { P = P || FC_PROFIL; const zones = ZONES.map((z, i) => ({ n: i + 1, nom: z[1], bas: Math.round(P.max * z[0]), haut: i < 4 ? Math.round(P.max * ZONES[i + 1][0]) - 1 : null, sec: 0 }));
  let prec = null; (R.l || []).forEach(y => { const fc = y[1]; if (prec != null && fc > 0) { const dt = y[0] - prec; if (dt > 0 && dt <= 10) zones[zoneDe(fc, P)].sec += dt; } prec = y[0]; });
  const tot = zones.reduce((a, z) => a + z.sec, 0); zones.forEach(z => z.part = tot ? Math.round(100 * z.sec / tot) : 0); return { zones, tot }; }
function fcCourbe(R, pas) { pas = pas || 10; const m = new Map(); (R.l || []).forEach(y => { if (!(y[1] > 0)) return; const k = Math.floor(y[0] / pas); const v = m.get(k) || [0, 0]; v[0] += y[1]; v[1]++; m.set(k, v); });
  return [...m.keys()].sort((a, b) => a - b).map(k => [k * pas, Math.round(m.get(k)[0] / m.get(k)[1])]); }
function zonesTxt(R, P) { P = P || FC_PROFIL; const Z = zonesSeance(R, P); if (!Z.tot) return []; const T = ["", "❤️ Zones de cardio (FC max " + P.max + ")", "Zone | FC | Temps | Part"];
  Z.zones.forEach(z => T.push(z.n + " " + z.nom + " | " + (z.haut ? z.bas + "-" + z.haut : "≥ " + z.bas) + " | " + dureeCourte(z.sec) + " | " + z.part + " %")); return T; }

/* ===== 🎯 Effet de l'entraînement aérobie / anaérobique (essai 85, validé le 12/12/2026) — ESTIMATION, pas le calcul de COROS =====
   Aérobie : méthode Firstbeat publiée — l'EPOC (dette d'oxygène) s'accumule seconde par seconde selon l'intensité
   (% de la réserve cardiaque ≈ % du VO2max), s'efface lentement au calme ; on garde le pic. Pic d'EPOC → note 0-5 (table), multiplié par un
   facteur f appris sur les valeurs COROS qu'il entre (moyenne géométrique des 10 dernières).
   Anaérobique : points des efforts au-dessus de 75 % de la réserve (au carré : un effort à fond compte bien plus) → 5 × (1 − e^(−h × points)), h appris pareil.
   Défauts (f, h) calés sur le tennis du 12/12/2026 (COROS 4,3 / 2,7). */
const TE_TABLE = [[0, 0], [8, 1], [25, 2], [60, 3], [120, 4], [220, 5]], TE_F = 0.77, TE_H = 0.012;
const TE_AER = [[1, "Aucun"], [2, "Récupération"], [3, "Maintien"], [4, "Amélioration"], [5, "Optimisé"], [99, "Surcharge"]], TE_ANA = [[1, "Aucun"], [2, "Léger"], [3, "Maintien"], [4, "Amélioration"], [5, "Forte amélioration"], [99, "Surcharge"]];
const teNom = (v, T) => T.find(x => v < x[0])[1];
function teTable(e) { if (e <= 0) return 0; for (let k = 1; k < TE_TABLE.length; k++) { const [a, ta] = TE_TABLE[k - 1], [b, tb] = TE_TABLE[k]; if (e <= b) return ta + (tb - ta) * (e - a) / (b - a); } return 5; }
function teTableInv(t) { if (t <= 0) return 0; for (let k = 1; k < TE_TABLE.length; k++) { const [a, ta] = TE_TABLE[k - 1], [b, tb] = TE_TABLE[k]; if (t <= tb) return a + (b - a) * (t - ta) / (tb - ta); } return TE_TABLE[TE_TABLE.length - 1][0]; }
function teBrut(R, P) { P = P || FC_PROFIL; const L = (R.l || []).filter(x => x[1] > 0).sort((a, b) => a[0] - b[0]), res = P.max - P.repos; let E = 0, pic = 0, pts = 0;
  for (let k = 1; k < L.length; k++) { const dt = L[k][0] - L[k - 1][0]; if (dt <= 0 || dt > 10) continue; const i = Math.max(0, Math.min(1.1, (L[k][1] - P.repos) / res));
    const gain = i > 0.35 ? 0.25 * (Math.exp(4.5 * i) - Math.exp(4.5 * 0.35)) : 0, tau = i < 0.5 ? 15 : 60;
    E = E * Math.exp(-dt / 60 / tau) + gain * dt / 60; if (E > pic) pic = E; if (i > 0.75) pts += dt * Math.pow((i - 0.75) / 0.25, 2); }
  return { epoc: Math.round(pic * 10) / 10, pts: Math.round(pts * 10) / 10 }; }
function teCorosListe(base) { return lireListe(base && base.reglages && base.reglages["te-coros"]).filter(x => x && x.t && (x.aer != null || x.ana != null)); }
function teCalage(base) { const P = fcProfil(base), lf = [], lh = []; const recs = new Map(); paires((base && base.courses) || []).forEach(({ n }) => { if (n.h10rec && !n.h10rec.importe) recs.set(n.h10rec.debut, n.h10rec); });
  const vus = new Map(); teCorosListe(base).forEach(e => { const a = vus.get(e.t); if (!a || (e.quand || 0) >= (a.quand || 0)) vus.set(e.t, e); }); [...vus.values()].sort((a, b) => a.t - b.t).forEach(e => { const R = recs.get(e.t); if (!R) return; const b = teBrut(R, P);
    if (e.aer > 0 && e.aer < 5 && b.epoc > 1) lf.push(teTableInv(e.aer) / b.epoc);
    if (e.ana > 0 && b.pts > 1) lh.push(-Math.log(1 - Math.min(e.ana, 4.9) / 5) / b.pts); });
  const geo = (l, d) => { const r = l.slice(-10); return r.length ? Math.exp(r.reduce((a, v) => a + Math.log(v), 0) / r.length) : d; };
  return { f: geo(lf, TE_F), h: geo(lh, TE_H), nf: Math.min(10, lf.length), nh: Math.min(10, lh.length) }; }
function teSeance(R, base) { const P = fcProfil(base), b = teBrut(R, P); if (!(R.l || []).length) return null; const C = teCalage(base);
  const aer = Math.min(5, Math.round(teTable(b.epoc * C.f) * 10) / 10), ana = Math.min(5, Math.round(5 * (1 - Math.exp(-C.h * b.pts)) * 10) / 10);
  const co = teCorosListe(base).filter(x => x.t === R.debut).sort((a, b) => (a.quand || 0) - (b.quand || 0)).pop() || null; return { aer, ana, nomAer: teNom(aer, TE_AER), nomAna: teNom(ana, TE_ANA), brut: b, calage: C, coros: co }; }
function teTxt(R, base) { const E = teSeance(R, base); if (!E) return []; const v = (x) => String(x).replace(".", ",");
  const T = ["", "🎯 Effet de l'entraînement (estimation de l'appli) : aérobie " + v(E.aer) + " " + E.nomAer + " · anaérobique " + v(E.ana) + " " + E.nomAna];
  T.push("Calcul : pic d'EPOC " + v(E.brut.epoc) + " · points d'efforts intenses " + v(E.brut.pts) + " · " + (E.calage.nf || E.calage.nh ? "calé sur " + E.calage.nf + " séance" + (E.calage.nf > 1 ? "s" : "") + " COROS (aérobie) et " + E.calage.nh + " (anaérobique)" : "pas encore calé sur la montre"));
  if (E.coros) T.push("⌚ COROS pour cette séance : aérobie " + (E.coros.aer != null ? v(E.coros.aer) : "–") + " · anaérobique " + (E.coros.ana != null ? v(E.coros.ana) : "–"));
  return T; }
function teCorosNoter(base, t, aer, ana) { const l = teCorosListe(base).filter(x => x.t !== t); const e = { t, quand: Date.now() }; if (aer != null && isFinite(aer)) e.aer = Math.max(0, Math.min(5, aer)); if (ana != null && isFinite(ana)) e.ana = Math.max(0, Math.min(5, ana));
  l.push(e); base.reglages["te-coros"] = JSON.stringify(l.slice(-300)); return e; }

/* ===== 📊 Tableau de bord façon COROS (essai 61, validé le 08/12) =====
   Fatigue = charge des 7 derniers jours ; forme de fond = moyenne d'une semaine sur les 4 dernières (comme le 📋 rapport) ; rapport = fatigue ÷ fond.
   Récupération (estimation) : charge des 3 derniers jours qui s'efface de moitié en ~17 h, comparée à 3 jours « habituels ».
   Zones : % de la FC max du profil (1 < 60 %, 2 < 70 %, 3 < 80 %, 4 < 90 %, 5 au-dessus). */
const ZONES = [[0, "Récup"], [0.6, "Facile"], [0.7, "Tempo"], [0.8, "Dur"], [0.9, "À fond"]];
function tableauBord(base, sante, maintenant) { const now = maintenant || Date.now(), S = sante || {}, P = fcProfil(base), toutes = lignesHistorique(base), parJour = {};
  toutes.forEach(x => { const d = isoJour(x.t); parJour[d] = (parJour[d] || 0) + chargeLigne(x); });
  const somme = (de, a) => { let c = 0; for (let k = de; k < a; k++) c += parJour[isoJour(now - k * 864e5)] || 0; return c; };
  /* mêmes calculs que le 📋 rapport : fatigue = charge des 7 derniers jours, fond = moyenne d'une semaine sur les 4 dernières */
  const fatigue = somme(0, 7), fond = Math.round(somme(0, 28) / 4), fondAvant = Math.round(somme(7, 35) / 4), rapport = fond > 0 ? fatigue / fond : null;
  const jour = Math.max(1, fond / 7), reste = toutes.filter(x => now - x.t < 72 * 3600e3 && x.t <= now).reduce((a, x) => a + chargeLigne(x) * Math.exp(-(now - x.t) / 3600e3 / 24), 0), cap = Math.max(100, 3 * jour);
  const recup = Math.max(0, Math.min(100, Math.round(100 * (1 - reste / (cap * 1.5)))));
  const j7 = new Set([0, 1, 2, 3, 4, 5, 6].map(k => isoJour(now - k * 864e5))), L7 = toutes.filter(x => !x.doublon && j7.has(isoJour(x.t))), sports = {};   // essai 92 : mêmes 7 jours que la fatigue
  L7.forEach(x => { const s = sports[x.act] = sports[x.act] || { act: x.act, n: 0, duree: 0, charge: 0 }; s.n++; s.duree += x.duree || 0; const q = chargeDetail(x); s.charge += q.c; if (q.estime && q.c) s.estime = true; });
  const jours = []; for (let k = 6; k >= 0; k--) { const d = isoJour(now - k * 864e5); jours.push({ date: d, charge: parJour[d] || 0 }); }
  const zones = ZONES.map((z, i) => ({ n: i + 1, nom: z[1], bas: Math.round(P.max * z[0]), haut: i < 4 ? Math.round(P.max * ZONES[i + 1][0]) - 1 : null, sec: 0 }));
  L7.forEach(x => { const R = x.ref && x.ref.n && x.ref.n.h10rec; if (!R || R.importe) return; let prec = null; (R.l || []).forEach(y => { const fc = y[1]; if (prec != null && fc > 0) { const dt = y[0] - prec; if (dt > 0 && dt <= 10) { const f = fc / P.max; let z = 0; while (z < 4 && f >= ZONES[z + 1][0]) z++; zones[z].sec += dt; } } prec = y[0]; }); });
  const totZ = zones.reduce((a, z) => a + z.sec, 0); zones.forEach(z => z.part = totZ ? Math.round(100 * z.sec / totZ) : 0);
  /* sommeil, café, eau face aux séances (7 jours) */
  const NU = nuits(S), J = S.jours || [], PREVU = ["plus", "comme prévu", "moins"], lignes = [];
  for (let k = 6; k >= 0; k--) { const d = isoJour(now - k * 864e5), n = NU.find(v => v.date === d), e = J.find(v => v.date === d), se = toutes.filter(x => !x.doublon && isoJour(x.t) === d).sort((a, b) => a.t - b.t);
    if (!n && !se.length && !(e && e.eau)) continue;
    lignes.push({ date: d, qualite: n ? n.qualite : null, cafes: n ? n.cafes : null, eau: e ? e.eau : null, seances: se.map(x => { const rs = x.ressenti || {}; return actNom(x.act).replace(/^\S+\s/, "") + (rs.prevu != null ? " · " + PREVU[rs.prevu] + (Array.isArray(rs.pourquoi) && rs.pourquoi.length ? " (" + rs.pourquoi.join(", ").toLowerCase() + ")" : "") : ""); }).join(" + ") }); }
  /* lien nuit ↔ ressenti, sur 60 jours */
  const grp = { plus: [], moins: [] }; toutes.filter(x => now - x.t < 60 * 864e5).forEach(x => { const rs = x.ressenti || {}, n = NU.find(v => v.date === isoJour(x.t)); if (!n || n.qualite == null) return; if (rs.prevu === 0) grp.plus.push(n.qualite); if (rs.prevu === 2) grp.moins.push(n.qualite); });
  const moy = (a) => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null, lien = { plus: moy(grp.plus), moins: moy(grp.moins), nPlus: grp.plus.length, nMoins: grp.moins.length, nuits: NU.filter(n => now - Date.parse(n.date) < 60 * 864e5).length };
  /* conseil du jour */
  const nuitAuj = NU.find(v => v.date === isoJour(now)), mauvaise = nuitAuj && nuitAuj.qualite != null && nuitAuj.qualite <= 3; let conseil;
  if (!fond && !fatigue) conseil = "Pas encore assez de séances avec la ceinture pour juger : continue à enregistrer.";
  else if (recup < 50 || (rapport != null && rapport > 1.5)) conseil = "Ton corps n'a pas fini d'encaisser" + (mauvaise ? " et ta nuit était mauvaise" : "") + " : repos ou séance très facile aujourd'hui.";
  else if (mauvaise || (rapport != null && rapport > 1.3)) conseil = (mauvaise ? "Nuit notée " + nuitAuj.qualite + "/10" : "Fatigue plus haute que d'habitude") + " : séance facile aujourd'hui (zones 1-2). Si la nuit prochaine est bonne, tu pourras reprendre fort.";
  else if (rapport != null && rapport < 0.8 && recup >= 80) conseil = "Tu es reposé et ta charge baisse : bonne journée pour une séance intense.";
  else conseil = "Tout est dans la normale : séance comme prévu.";
  /* 🩺 essai 89 : le matin (VFC ou FC de repos du réveil) passe avant la charge quand il dit « pas récupéré » */
  const MA = matinEtat(base, S, now);
  if (MA.niv === 2) conseil = MA.pourquoi + " : ton corps n'a pas récupéré. Repos ou séance très facile aujourd'hui (zone 1).";
  else if (MA.niv === 1 && !/repos|facile/.test(conseil)) conseil = MA.pourquoi + " : un peu en dessous de ton habitude. Séance comme prévu, mais sans intensité (zones 1-2).";
  else if (MA.niv === 0 && /^Tout est dans la normale/.test(conseil)) conseil = "Tout est dans la normale (" + MA.pourquoi + ") : séance comme prévu.";
  if (MA.tension && MA.tension.niv.n >= 3) conseil += " ⚠️ Tension du matin très élevée (" + MA.tension.txt + ") : pas de sport aujourd'hui, appelle ton médecin (le 15 si mal de tête, douleur dans la poitrine ou trouble de la vue).";
  else if (MA.tension && MA.tension.niv.n === 2) conseil += " Tension du matin " + MA.tension.txt + " : " + (MA.tension.sys >= 135 && MA.tension.dia >= 85 ? "les deux chiffres sont au-dessus du seuil (135/85)" : MA.tension.niv.t + ", l'autre est sous le seuil") + ". Mesure matin et soir pendant 3 jours et montre les chiffres à ton médecin.";
  return { matin: MA, profil: P, fond, fatigue, rapport, recup, tendance: fond - fondAvant, sports: Object.values(sports).sort((a, b) => b.charge - a.charge), jours, zones, totZ, lignes, lien, conseil }; }
function tableauBordTxt(TB, maintenant) { const T = ["📊 TABLEAU DE BORD — " + jourTxt(isoJour(maintenant || Date.now())) + " — Journal d'activité", "", "Conseil du jour : " + TB.conseil, ...(TB.matin ? ["🩺 Matin : " + matinTxt(TB.matin)] : []),
  "Forme de fond (moyenne d'une semaine sur 4) : " + TB.fond + " (" + (TB.tendance >= 0 ? "+" : "") + TB.tendance + " en 7 j) · Fatigue (charge des 7 j) : " + TB.fatigue + " · Rapport : " + (TB.rapport != null ? TB.rapport.toFixed(2).replace(".", ",") : "–") + " (0,8 à 1,3 = normal) · Récupération estimée : " + TB.recup + " %",
  "", "Charge des 7 jours par sport :", "Sport | Séances | Durée | Charge"]; TB.sports.forEach(s => T.push(actNom(s.act) + " | " + s.n + " | " + dureeCourte(s.duree) + " | " + (s.estime ? "~" : "") + s.charge));
  if (TB.sports.some(s => s.estime)) T.push("~ : en partie estimé d'après l'effort ressenti et la durée (pas de cardio à la seconde)");
  T.push("Charge par jour : " + TB.jours.map(j => jourTxt(j.date).slice(0, 4) + " " + j.charge).join(" · "), "", "Zones de cardio sur 7 jours (FC max " + TB.profil.max + ") :", "Zone | FC | Temps | Part");
  TB.zones.forEach(z => T.push(z.n + " " + z.nom + " | " + (z.haut ? z.bas + "-" + z.haut : "≥ " + z.bas) + " | " + dureeCourte(z.sec) + " | " + z.part + " %"));
  if (TB.lignes.length) { T.push("", "Sommeil, café, eau et séances :", "Jour | Nuit /10 | Cafés | Eau | Séances (ressenti)"); TB.lignes.forEach(l => T.push(jourTxt(l.date) + " | " + (l.qualite ?? "–") + " | " + (l.cafes ?? "–") + " | " + (l.eau ? (l.eau / 1000).toFixed(1).replace(".", ",") + " L" : "–") + " | " + (l.seances || "–"))); }
  const K = TB.lien; if (K.nPlus || K.nMoins) T.push("Nuit moyenne avant une séance « plus que prévu » : " + (K.plus ?? "–") + "/10 (" + K.nPlus + ") · « moins » : " + (K.moins ?? "–") + "/10 (" + K.nMoins + ")");
  return T.join("\n"); }

/* ===== ⛽ essai 76 : réserves de sucre (glycogène) ESTIMÉES + 📅 sorties prévues =====
   Une estimation, jamais une mesure. Modèle simple, quart d'heure par quart d'heure sur les 48 dernières heures :
   - stocks pleins : muscles 6 g par kg de poids, foie 100 g ; départ supposé il y a 48 h : muscles 70 %, foie 60 % ;
   - les glucides d'un repas passent dans le sang en 2 à 6 h selon sa taille (1 h pour 30 g) ; le cerveau, le sang et le corps au repos en brûlent ~8 g/h ;
   - à jeun, le foie couvre 60 % de ce besoin (le reste est fabriqué par le corps) : la nuit vide le foie (jamais sous 10 g) ;
   - 60 % du surplus est stocké (le reste est brûlé) : le foie d'abord (la moitié, 15 g/h au plus), puis les muscles (20 g/h au plus, 25 g/h
     dans les 2 h après un effort, réglable ; plus lentement quand ils sont presque pleins) ; au-delà, brûlé ou stocké en graisse ;
   - une séance brûle le sucre estimé d'après le cœur, seconde par seconde (depenseSeance) : 80 % pris aux muscles, 20 % au foie ;
     ce qui est mangé pendant l'effort passe en premier.
   Le travail physique de la journée (chantier) n'est pas compté : l'estimation est plutôt haute ces jours-là. */
const SORTIE_INT = { facile: 0.65, moyen: 0.75, dur: 0.85 }, SORTIE_INT_TXT = { facile: "facile", moyen: "moyen", dur: "dur" };
const ACT_INT = { footing: 0.78, tennis: 0.75, pompes: 0.6, muscu: 0.62, velo: 0.72, marche: 0.55, ht: 0.72 };
function sucreSeance(sec, fcMoy, P, poids, act) { const max = (P && P.max) || 185, fc = fcMoy || Math.round((ACT_INT[act] || 0.65) * max); return ravitoConseil({ sec, fcMoy: fc, fcMax: max, poids }).sucreBrule; }
/* ❤️ cardio d'une séance de pompes ou de muscu : mesures en secondes couvertes (un trou de 10 s au plus est comblé), moyenne, max */
function cardioReps(c, fin, debut) { const l = (c && c.cardio) || []; if (!l.some(v => v > 0)) return null; const n = Math.max(1, Math.min(6 * 3600, Math.round(fin || l.length))), d = Math.max(0, Math.min(n - 1, Math.floor(debut || 0))), f = new Array(n).fill(0); let der = -99, v = 0;
  for (let i = 0; i < n; i++) { if (l[i] > 0) { if (i - der <= 10) for (let j = der + 1; j < i; j++) f[j] = v; v = l[i]; der = i; f[i] = v; } }
  const o = f.slice(d).filter(x => x > 0); if (!o.length) return null; return { f, mesure: o.length, total: n - d, moy: Math.round(o.reduce((a, x) => a + x, 0) / o.length), max: Math.max(...o) }; }
/* 💪 Pompes et musculation (02/01/2027) : le cœur monte sans que la dépense suive, donc PAS la formule de la course.
   Travail : 4 à 8 × le poids par heure ; repos : 1,5 à 4 × ; la place entre les deux vient du cœur (FC de repos → FC max). Jamais plus que la formule de la course.
   Repos comptés 3 min au plus chacun. Sucre : 80 % pendant le travail (effort court et fort), part habituelle selon le cœur pendant le repos. Sans cardio : cœur supposé à 40 %. */
const MUSCU_K = { travail: [4, 8], repos: [1.5, 4], sucre: 0.8, sans: 0.4, pause: 180, part: 0.3 };
function muscuMinute(quoi, fc, P, poids, age) { const m = MUSCU_K[quoi], b = fc ? Math.max(0, Math.min(1, (fc - P.repos) / (P.max - P.repos))) : MUSCU_K.sans, k = (m[0] + (m[1] - m[0]) * b) * (poids || 72) / 60; return fc ? Math.min(k, depenseMinute(fc, poids, age)) : k; }
/* les séries dans l'ordre : [début, fin] en secondes depuis le début de la séance, et le cardio départ / max / fin s'il existe */
function muscuSeries(x) { const r = x.ref || {}, L = [], t0 = x.t / 1000, aj = (tl, cs, fcs, d) => { tl = tl.map(Number).sort((a, b) => a - b); const sers = []; let i = 0;
    if (cs && cs.length && cs.reduce((a, v) => a + v, 0) === tl.length) cs.forEach(k => { sers.push(tl.slice(i, i + k)); i += k; }); else { let c = null; tl.forEach((t, k) => { if (!c || t - tl[k - 1] > 5) sers.push(c = []); c.push(t); }); }
    sers.forEach((l, k) => { if (l.length) L.push({ a: d + l[0], b: d + l[l.length - 1] + 2, fc: (fcs && fcs.length === sers.length && fcs[k]) || [] }); }); };
  if (r.tl) aj(r.tl, null, null, 0); else (r.notes || []).forEach(n => { const e = n.reps || n.pompes || n.pjour; if (e && e.tl && e.tl.length) aj(e.tl, e.series, e.fcs, n.t / 1000 - t0 - Math.max(...e.tl)); });
  return L.sort((a, b) => a.a - b.a); }
function depenseMuscu(base, x, poids, age) { const P = fcProfil(base), L = muscuSeries(x), zero = L.length ? L[0].a : 0, bout = Math.max(1, ...L.map(y => y.b)), C = cardioReps(x.ref && x.ref.c, bout, zero), moy = (l) => { const o = l.filter(v => v > 0); return o.length ? o.reduce((a, v) => a + v, 0) / o.length : 0; };
  const ser = L.some(y => y.fc.some(v => v > 0)), fcA = (a, b) => C ? moy(C.f.slice(Math.max(0, Math.floor(a)), Math.max(1, Math.ceil(b)))) : 0, O = { kcal: 0, sucre: 0, travail: 0, repos: 0, ft: 0, fr: 0, nt: 0, nr: 0 };
  const plus = (quoi, sec, fc) => { if (!(sec > 0)) return; const k = muscuMinute(quoi, fc, P, poids, age) * sec / 60; O.kcal += k; O.sucre += k * (quoi === "travail" ? MUSCU_K.sucre : partSucreDe(fc || Math.round(ACT_INT.muscu * P.max), P.max)) / 4; O[quoi] += sec; if (fc) { const c = quoi === "travail" ? "t" : "r"; O["f" + c] += fc * sec; O["n" + c] += sec; } };
  let fin = null, av = null; L.forEach(y => { const [d, m, f] = y.fc, secours = C ? C.moy : 0;   // séries enchaînées d'un combo : jamais comptées deux fois
    if (fin != null && y.a > fin) plus("repos", Math.min(MUSCU_K.pause, y.a - fin), fcA(fin, Math.min(y.a, fin + MUSCU_K.pause)) || moy([av && av.fc[2], d]) || secours);
    const a = fin == null ? y.a : Math.max(fin, y.a); plus("travail", y.b - a, fcA(a, y.b) || (m > 0 ? (d > 0 ? (d + m) / 2 : m - 10) : moy([d, f])) || secours); if (fin == null || y.b > fin) { fin = y.b; av = y; } });
  const mesure = C ? C.mesure : 0, tot = C ? C.total : Math.round(bout - zero); return { kcal: Math.round(O.kcal), sucre: Math.round(O.sucre), mesure, total: tot, partiel: !C || mesure / tot < 0.95, sans: !C && !ser, parSerie: !C && ser, muscu: true, travail: Math.round(O.travail), repos: Math.round(O.repos), fcTravail: O.nt ? Math.round(O.ft / O.nt) : null, fcRepos: O.nr ? Math.round(O.fr / O.nr) : null, series: L.length }; }
/* avant la modif 18 : 6 kcal par minute, quel que soit le cœur (gardé seulement pour montrer avant / après) */
function depenseMuscuAvant(x) { const r = x.ref || {}, tls = r.tl ? [r.tl] : (r.notes || []).map(n => (n.reps || n.pompes || n.pjour || {}).tl).filter(t => t && t.length), k = Math.round(minutesReps(tls) * 6), part = partSucreDe(Math.round((ACT_INT[x.act] || 0.65) * FC_PROFIL.max), FC_PROFIL.max); return { kcal: k, sucre: Math.round(k * part / 4) }; }
function muscuCalculs(base, sante, now, nb) { const poids = poidsUtilise(sante, now).kg, age = ageDe(sante); return lignesHistorique(base).filter(x => !x.doublon && x.t <= now && (x.ref && x.ref.notes || []).some(n => n.reps || n.pompes)).sort((a, b) => b.t - a.t).slice(0, nb || 10).map(x => ({ x, avant: depenseMuscuAvant(x), D: depenseMuscu(base, x, poids, age) })); }
const muscuCalculTxt = (D) => "travail " + gm(D.travail) + (D.fcTravail ? " à ❤️ " + D.fcTravail : "") + ", repos " + gm(D.repos) + (D.fcRepos ? " à ❤️ " + D.fcRepos : "");
const cardioMention = (D) => D.partiel ? cardioTxt(D) : "cardio complet, " + Math.round(D.mesure / 60) + " min";
function muscuCalculsTxt(L) { return ["💪 POMPES ET MUSCU : LE CALCUL", "Travail : 4 à 8 kcal par kg et par heure. Repos : 1,5 à 4. Selon le cœur. Estimation.", "", "Séance | kcal avant → après | Sucre avant → après | Cardio | Temps comptés"].concat(L.map(y => actNom(y.x.act) + " " + reservesQuand(y.x.t) + " | " + y.avant.kcal + " → ~" + y.D.kcal + " | " + y.avant.sucre + " → ~" + y.D.sucre + " g | " + cardioMention(y.D) + " | " + muscuCalculTxt(y.D))); }
/* Dépense et sucre d'une séance : LE calcul de toute l'appli (bilan des calories et réserves).
   kcal : travail du home-trainer, sinon cœur moyen, sinon 6 kcal par minute. Sucre : part de sucre calculée seconde par seconde, car une moyenne
   écrasée par les pauses donnait beaucoup trop peu (tennis). Cardio mesuré sur moins de la moitié de la séance : le reste compte 6 kcal/min, intensité habituelle du sport.
   mesure / total : secondes ; partiel : il manque plus de 5 % du cardio. */
function depenseSeance(base, x, poids, age) { const P = fcProfil(base), r = x.ref || {}, R = r.n && r.n.h10rec, max = P.max, total = x.duree || 0;
  const tls = r.tl ? [r.tl] : (r.notes || []).map(n => (n.reps || n.pompes || n.pjour || {}).tl).filter(t => t && t.length), sec = Math.min(total, 6 * 3600);
  if (tls.length) return depenseMuscu(base, x, poids, age);
  const l = (R && R.l) || [], defaut = partSucreDe(Math.round((ACT_INT[x.act] || 0.65) * max), max); let mes = 0, som = 0, kp = 0, ks = 0;
  l.forEach((y, i) => { const fc = y[1]; if (!(fc > 0)) return; const dt = i + 1 < l.length ? Math.max(0, Math.min(10, l[i + 1][0] - y[0])) : 1, k = depenseMinute(fc, poids, age) * dt; mes += dt; som += fc * dt; ks += k; kp += k * partSucreDe(fc, max); });
  const fc = (R && R.res && R.res.fcMoy) || (mes ? Math.round(som / mes) : 0), serie = mes > 0, cov = !fc ? 0 : serie && total > 0 ? Math.min(1, mes / total) : 1;   // montre importée sans détail : sa moyenne vaut pour toute la séance
  const part = serie ? kp / ks : fc ? partSucreDe(fc, max) : defaut, kFc = sec / 60 * depenseMinute(fc, poids, age), mesK = cov >= 0.5 ? kFc : cov ? kFc * cov : 0, resteK = cov >= 0.5 ? 0 : sec / 60 * 6 * (1 - cov);
  if (x.act === "pompes" || x.act === "muscu") {   // ceinture ou montre seule, sans les séries : on compte 30 % de travail et 70 % de repos
    const a = MUSCU_K.part, un = (f) => { const t = a * muscuMinute("travail", f, P, poids, age), p = (1 - a) * muscuMinute("repos", f, P, poids, age); return [t + p, t * MUSCU_K.sucre + p * partSucreDe(f || Math.round(ACT_INT.muscu * max), max)]; }, m = un(fc), d = un(0), c = fc ? cov : 0, mn = sec / 60;
    return { kcal: Math.round(mn * (m[0] * c + d[0] * (1 - c))), sucre: Math.round(mn * (m[1] * c + d[1] * (1 - c)) / 4), mesure: Math.round(cov * total), total: Math.round(total), partiel: cov < 0.95, sans: !fc }; }
  const vk = R && R.velo && R.velo.kj > 0 ? R.velo.kj : 0, kcal = sec > 0 || vk ? Math.round(vk || mesK + resteK) : 0, tk = mesK + resteK, sucre = tk > 0 ? Math.round(kcal * (mesK * part + resteK * defaut) / tk / 4) : Math.round(kcal * defaut / 4);
  return { kcal, sucre, mesure: Math.round(cov * total), total: Math.round(total), partiel: cov < 0.95, sans: !fc }; }
const cardioTxt = (s) => s.sans ? "sans cardio" : s.parSerie ? "~ cardio par série" : "cardio mesuré " + Math.round(s.mesure / 60) + " min sur " + Math.round(s.total / 60);
/* Séances des 50 dernières heures pour le calcul */
function seancesPourReserves(base, now, poids, age) { const lim = now - 50 * 3600e3;
  return lignesHistorique(base).filter(x => !x.doublon && x.act !== "vfc" && x.t > lim && x.t <= now && x.duree > 0).map(x => { const D = depenseSeance(base, x, poids, age); return { debut: x.t, fin: x.t + x.duree * 1000, sucre: D.sucre, act: x.act, D }; }); }
/* vitesse de remplissage des muscles (g par heure), réglable */
const SUCRE_OPT = { muscle: 20, effort: 25 };
function sucreOpt(base) { let o = {}; try { o = JSON.parse((base && base.reglages && base.reglages["sucre-opt"]) || "{}") || {}; } catch (e) { o = {}; } const v = (x, d) => typeof x === "number" && x >= 5 && x <= 60 ? x : d; return { muscle: v(o.muscle, SUCRE_OPT.muscle), effort: v(o.effort, SUCRE_OPT.effort) }; }
function sucreOptEcrire(base, o) { const n = (x) => Number(String(x).trim().replace(",", ".")), v = { muscle: n(o.muscle), effort: n(o.effort) }; if (![v.muscle, v.effort].every(x => x >= 5 && x <= 60)) return false; base.reglages["sucre-opt"] = JSON.stringify(v); return true; }
/* les prises à moins de 45 min l'une de l'autre = un repas ; digestion : 1 h pour 30 g, entre 2 et 6 h */
function repasDigestion(l) { const g = []; l.slice().sort((a, b) => a.ts - b.ts).forEach(r => { const d = g[g.length - 1]; if (d && r.ts - d.fin <= 45 * 60000) { d.l.push(r); d.g += r.g; d.fin = r.ts; } else g.push({ l: [r], g: r.g, fin: r.ts }); });
  return [].concat(...g.map(d => d.l.map(r => ({ ts: r.ts, g: r.g, dur: Math.max(2, Math.min(6, d.g / 30)) * 3600e3 })))); }
/* o = {now, poids, repas: [{ts, g}], seances: [{debut, fin, sucre}], jusqua} → état à o.now (et à o.jusqua si donné, sans nouveau repas) */
function reservesCalc(o) { const now = o.now || Date.now(), poids = o.poids > 30 ? o.poids : 72, pas = 15 * 60000, t0 = now - 48 * 3600e3, fin = Math.max(now, o.jusqua || 0), V = o.vit || SUCRE_OPT;
  const mMax = Math.round(6 * poids), fMax = 100; let m = mMax * 0.7, f = fMax * 0.6, aNow = null; const flux = { jeune: 0, sport: 0, range: 0 };   // flux : grammes pris à jeun, pris par le sport, rangés, jusqu'à maintenant (essai 91)
  const repas = repasDigestion((o.repas || []).filter(r => r && r.g > 0 && r.ts > t0 - 6 * 3600e3 && r.ts <= now)), seances = (o.seances || []).filter(s => s && s.sucre > 0 && s.fin > t0 && s.debut < fin && s.fin > s.debut);
  for (let t = t0; t < fin; t += pas) { if (aNow == null && t >= now) aNow = { m, f };
    const av = m + f, dt = Math.min(pas, fin - t) / 3600e3, t2 = t + dt * 3600e3; let entre = 0, sport = 0;
    repas.forEach(r => { const a = Math.max(t, r.ts), b = Math.min(t2, r.ts + r.dur); if (b > a) entre += r.g * (b - a) / r.dur; });
    seances.forEach(s => { const a = Math.max(t, s.debut), b = Math.min(t2, s.fin); if (b > a) sport += s.sucre * (b - a) / (s.fin - s.debut); });
    let reste = entre - 8 * dt; if (reste < 0) { f -= Math.max(0, Math.min(f - 10, -reste * 0.6)); reste = 0; }
    const ap1 = m + f;
    const pris = Math.min(sport, reste); sport -= pris; reste -= pris; m -= Math.min(m, sport * 0.8); f -= Math.max(0, Math.min(f - 10, sport * 0.2)); const ap2 = m + f;
    if (reste > 0) { reste *= 0.6; const vf = Math.min(reste * 0.5, fMax - f, 15 * dt); f += vf; reste -= vf; const vm = Math.min(reste, mMax - m, (seances.some(s => s.sucre >= 10 && s.fin > t - 2 * 3600e3 && s.fin <= t) ? V.effort : V.muscle) * dt * Math.min(1, (mMax - m) / (0.3 * mMax))); m += vm; reste -= vm;
      if (reste > 0) f += Math.min(reste, fMax - f, Math.max(0, 15 * dt - vf)); }
    if (t < now) { flux.jeune += av - ap1; flux.sport += ap1 - ap2; flux.range += m + f - ap2; } }
  const etat = (x) => ({ muscle: Math.round(x.m), foie: Math.round(x.f), pct: Math.round(100 * (x.m + x.f) / (mMax + fMax)), pctM: Math.round(100 * x.m / mMax), pctF: Math.round(100 * x.f / fMax) });
  const j1 = repas.filter(r => r.ts > now - 24 * 3600e3).length, j2 = repas.filter(r => r.ts <= now - 24 * 3600e3 && r.ts > t0).length;
  return Object.assign(etat(aNow || { m, f }), { mMax, fMax, poids, nRepas: repas.length, flux: { jeune: Math.round(flux.jeune), sport: Math.round(flux.sport), range: Math.round(flux.range) }, digestion: Math.round(repas.reduce((a, r) => a + r.g * Math.max(0, 1 - (now - r.ts) / r.dur), 0)), fiable: j1 >= 2 && j2 >= 2, depart: o.jusqua ? etat({ m, f }) : null }); }
/* 📅 sorties prévues : liste « sorties-prevues » [{id, t, act, duree (min), intensite, cree, annule}] (fusionnable) */
function sortiesLire(base, now) { const par = {}; lireListe(base.reglages["sorties-prevues"]).forEach(s => { if (!s || !s.id || !(s.t > 0)) return; const p = par[s.id]; par[s.id] = p ? Object.assign({}, p, s, { annule: p.annule || s.annule }) : Object.assign({}, s); });
  const n = now || Date.now(); return Object.values(par).filter(s => !s.annule && s.t + (s.duree || 60) * 60000 > n - 3 * 3600e3).sort((a, b) => a.t - b.t); }
function sortieAjouter(base, s) { const l = lireListe(base.reglages["sorties-prevues"]), x = Object.assign({ id: "s" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), cree: Date.now() }, s); l.push(x);
  const lim = Date.now() - 30 * 864e5; base.reglages["sorties-prevues"] = JSON.stringify(l.filter(y => y && y.t > lim)); return x; }
function sortieAnnuler(base, id) { const l = lireListe(base.reglages["sorties-prevues"]); let ok = false; l.forEach(s => { if (s && s.id === id) { s.annule = true; ok = true; } }); base.reglages["sorties-prevues"] = JSON.stringify(l); return ok; }
/* Dernière durée connue pour une activité (séances de l'Historique ou sorties prévues), sinon 60 min */
function sortieDureeDefaut(base, act) { const s = sortiesLire(base, 0).filter(x => x.act === act).pop(), h = lignesHistorique(base).filter(x => x.act === act && x.duree > 300).sort((a, b) => b.t - a.t)[0];
  if (s && (!h || s.cree > h.t)) return s.duree; return h ? Math.max(15, Math.round(h.duree / 60 / 15) * 15) : 60; }
/* Exemples d'aliments pour une quantité de glucides : repas (≥ 2 h 30 avant), collation (1 h à 2 h 30), petit en-cas (< 1 h) */
function exemplesGlucides(g, min) { if (g <= 0) return ""; const ban = (n) => n + " banane" + (n > 1 ? "s" : "");
  if (min >= 150) { const riz = Math.max(100, Math.round((g - 25) / 0.3 / 50) * 50); return "≈ " + riz + " g de riz cuit (ou de pâtes) + 1 banane"; }
  if (min >= 60) return g >= 45 ? ban(1) + " + 2 c. à soupe de miel (ou 2 tranches de pain avec du miel)" : g >= 30 ? ban(1) + " + 1 c. à soupe de miel" : ban(1);
  return g >= 25 ? ban(1) + " ou 30 cl de ta boisson sucre-sel" : "quelques gorgées de ta boisson sucre-sel ou 1 c. à soupe de miel"; }
/* pendant l'effort, selon sa durée */
const PENDANT = [["Moins d'1 h", "eau"], ["1 h à 2 h 30", "30 à 60 g de sucre par heure"], ["Plus de 2 h 30", "60 à 90 g de sucre par heure, à tester à l'entraînement"]];
const pendantRang = (min) => min < 60 ? 0 : min <= 150 ? 1 : 2;
/* Bilan d'une sortie prévue : R = reservesCalc(... jusqua: s.t) ; min = minutes avant le départ */
function sortieConseil(R, s, besoin, min) { const D = R.depart || R, tot = R.mMax + R.fMax, stock = D.muscle + D.foie, apres = Math.max(0, Math.round(100 * (stock - besoin) / tot));
  const niveau = D.pct >= 75 && apres >= 40 ? "ok" : D.pct < 50 || apres < 25 ? "bas" : "moyen", L = [];
  let g = 0; if (min >= 150) g = Math.round((niveau === "bas" ? 2 : niveau === "moyen" ? 1.5 : 1) * R.poids / 5) * 5;
  else if (min >= 60) g = niveau === "bas" ? 60 : niveau === "moyen" ? 40 : 20; else g = niveau === "bas" ? 30 : niveau === "moyen" ? 20 : 0;
  const quand = min >= 150 ? (niveau === "ok" ? "Mange un repas habituel" : "Mange maintenant un repas") : min >= 60 ? "Prends une collation" : "Juste un petit en-cas facile à digérer";
  if (g > 0) L.push("🍽️ " + quand + " avec ~" + g + " g de glucides : " + exemplesGlucides(g, min) + (min >= 150 ? ", peu gras." : "."));
  else L.push("✅ Réserves correctes : pas besoin de manger avant de partir.");
  if (D.pctF < 50) L.push("🌅 Ton foie est bas (" + D.pctF + " %, la nuit le vide) : un peu de sucre avant de partir le recharge vite.");
  L.push("💧 Bois " + (min >= 90 ? "40 à 50 cl d'ici le départ, par petites gorgées." : "20 à 30 cl avant de partir."));
  if (s.duree > 150) L.push("🍬 Pendant : " + PENDANT[2][1] + " (gourde sucre-sel, raisins)."); else if (s.duree >= 60 || besoin > stock * 0.4) L.push("🍬 Pendant : prends ta gourde sucre-sel, 30 à 60 g de sucre par heure.");
  if (!R.fiable) L.push("⚠️ Repas pas assez notés sur 48 h : estimation fragile.");
  return { niveau, pctDepart: D.pct, pctApres: apres, besoin, glucides: g, lignes: L }; }
function sortieTitre(s) { const d = new Date(s.t), j = isoJour(s.t) === isoJour(Date.now()) ? "" : isoJour(s.t) === isoJour(Date.now() + 864e5) ? "demain " : jourTxt(isoJour(s.t)) + " ";
  return actNom(s.act) + " " + j + "à " + heure(s.t) + " · " + dureeCourte((s.duree || 60) * 60) + " · " + (SORTIE_INT_TXT[s.intensite] || "moyen"); }
/* Tout en un : bilan d'une sortie à partir de la base et du résumé santé du carnet */
function sortieBilan(base, sante, s, maintenant) { const now = maintenant || Date.now(), poids = poidsActuel(sante, now), P = fcProfil(base);
  const besoin = sucreSeance((s.duree || 60) * 60, Math.round((SORTIE_INT[s.intensite] || 0.75) * P.max), P, poids, s.act);
  const R = reservesCalc({ now, poids, vit: sucreOpt(base), repas: repasComplets(base, sante), seances: seancesPourReserves(base, now, poids, ageDe(sante)), jusqua: Math.max(now, s.t) });
  const C = sortieConseil(R, s, besoin, Math.round((s.t - now) / 60000)); return Object.assign({ R, titre: sortieTitre(s) }, C); }
function sortieBilanTxt(B) { return "📅 " + B.titre + "\n⛽ Réserves estimées : " + B.R.pct + " % maintenant · " + B.pctDepart + " % au départ · ~" + B.pctApres + " % à l'arrivée (la sortie brûle ~" + B.besoin + " g de sucre)\n" + B.lignes.join("\n"); }
const ageDe = (sante) => (sante && sante.profil && sante.profil.age) || undefined;
/* ⚖️ LE poids de toute l'appli : moyenne des pesées des 7 derniers jours, sinon des 5 dernières de moins de 30 jours. Jamais une seule pesée si on peut faire autrement (poids du profil). */
function poidsUtilise(sante, maintenant) { const par = {}; ((sante && sante.sante) || []).forEach(x => { if (x && x.poids > 30 && x.date) par[x.date] = Number(x.poids); }); const L = Object.keys(par).sort().reverse(), now = maintenant || (L.length ? Date.parse(L[0]) + 12 * 3600e3 : Date.now());
  const de = (j) => L.filter(d => d >= isoJour(now - j * 864e5)), jf = (d) => d.split("-").reverse().join("/"), pr = Number(sante && sante.profil && sante.profil.poids) || 0, kg = (v) => String(Math.round(v * 10) / 10).replace(".", ",") + " kg"; let l = de(6), src = "moyenne de " + l.length + " pesées (7 jours)", ok = true;
  if (l.length < 2) { l = de(30).slice(0, 5); src = "moyenne de " + l.length + " pesées (30 jours)"; } if (l.length < 2 && L.length >= 2 && !(pr > 30)) { l = L.slice(0, 5); src = "moyenne de " + l.length + " pesées anciennes"; ok = false; }
  const f = (v, d, n, s, k) => ({ kg: Math.round(v * 100) / 100, date: d, n, src: s, ok: k, txt: kg(v) + " : " + s + (d ? ", la dernière le " + jf(d) : "") + (k ? "" : " ⚠️") });
  if (l.length >= 2) return f(l.reduce((a, d) => a + par[d], 0) / l.length, l[0], l.length, src, ok);
  if (pr > 30) return f(pr, L[0] || null, L.length, "poids du profil (" + (L.length ? "pas assez de pesées récentes" : "aucune pesée") + ")", false);
  return L.length ? f(par[L[0]], L[0], 1, "une seule pesée", false) : f(72, null, 0, "aucune pesée, poids supposé", false); }
function poidsActuel(sante, maintenant) { return poidsUtilise(sante, maintenant).kg; }
/* Repas publiés par le carnet : sante.nut = [{d: "AAAA-MM-JJ", h: "HH:MM", g, p}] (heure de La Réunion) */
function repasDeSante(sante) { return ((sante && sante.nut) || []).map(x => { const m = String(x.d || "").match(/(\d{4})-(\d\d)-(\d\d)/), h = String(x.h || "12:00").match(/(\d\d?):(\d\d)/), hh = h ? Number(h[1]) : 12, mm = h ? Number(h[2]) : 0;
  return m ? { ts: reunion(Number(m[1]), Number(m[2]), Number(m[3]), hh, mm), g: Number(x.g) || 0, p: Number(x.p) || 0, d: m[1] + "-" + m[2] + "-" + m[3], min: hh * 60 + mm } : null; }).filter(x => x && (x.g > 0 || x.p > 0)); }
/* 🍽️ essai 93 : journée aux repas pas tous notés (validé le 18/12/2026). Liste « jours-incomplets » [{d, on, t}] (fusionnable, le plus récent gagne).
   Pour un tel jour, chaque moment (matin < 10 h, midi 10-15 h, après-midi 15-19 h, soir ≥ 19 h) vaut la moyenne des 7 derniers jours complets
   (au moins 2 aliments notés), à l'heure moyenne ; un moment où il a noté plus que la moyenne garde ce qui est noté. Le carnet n'est pas modifié. */
const REPAS_MOMENTS = [[0, 600, "matin"], [600, 900, "midi"], [900, 1140, "après-midi"], [1140, 1440, "soir"]];
function joursIncomplets(base) { const par = {}; lireListe(base && base.reglages && base.reglages["jours-incomplets"]).forEach(x => { if (x && x.d && (!par[x.d] || (x.t || 0) >= (par[x.d].t || 0))) par[x.d] = x; });
  return new Set(Object.keys(par).filter(d => par[d].on)); }
function jourIncompletMettre(base, d, on, quand) { const l = lireListe(base.reglages["jours-incomplets"]), lim = isoJour((quand || Date.now()) - 60 * 864e5); l.push({ d, on: !!on, t: quand || Date.now() });
  base.reglages["jours-incomplets"] = JSON.stringify(l.filter(x => x && x.d >= lim)); }
function repasMoyenJour(repas, inc, jour) { const par = {}; repas.forEach(r => { if (r.d) (par[r.d] = par[r.d] || []).push(r); });
  const J = Object.keys(par).filter(d => d < jour && !inc.has(d) && par[d].length >= 2).sort().reverse().slice(0, 7); if (!J.length) return null;
  const moments = REPAS_MOMENTS.map(([a, b, nom]) => { let g = 0, p = 0, t = 0, n = 0;
    J.forEach(d => { const l = par[d].filter(r => r.min >= a && r.min < b); if (!l.length) return; const pd = l.reduce((s, r) => s + (r.g || 0.1), 0); g += l.reduce((s, r) => s + r.g, 0); p += l.reduce((s, r) => s + r.p, 0); t += l.reduce((s, r) => s + r.min * (r.g || 0.1), 0) / pd; n++; });
    return { nom, a, b, g: Math.round(g / J.length * 10) / 10, p: Math.round(p / J.length * 10) / 10, min: n ? Math.round(t / n) : Math.round((a + b) / 2) }; });
  return { jours: J.length, moments, g: Math.round(moments.reduce((s, x) => s + x.g, 0)) }; }
/* 01/01/2027 : les réponses du bilan des calories comptent aussi ici (un repas « oublié » prend la moyenne de ce moment, « pas mangé » reste à 0) */
function repasComplets(base, sante) { const R = repasDeSante(sante), marques = joursIncomplets(base), rep = calReponses(base), oubli = (d, m) => (rep[d] || {})[m] === "oublie", inc = new Set([...marques, ...Object.keys(rep).filter(d => REPAS_MOMENTS.some(m => oubli(d, m[2])))]); if (!inc.size) return R; let out = R.filter(r => !inc.has(r.d));
  inc.forEach(d => { const vrais = R.filter(r => r.d === d), M = repasMoyenJour(R, inc, d); if (!M) { out = out.concat(vrais); return; } const y = d.split("-").map(Number);
    M.moments.forEach(P => { const v = vrais.filter(r => r.min >= P.a && r.min < P.b), gv = v.reduce((s, r) => s + r.g, 0);
      if (gv >= P.g || (rep[d] || {})[P.nom] === "pas" || !(marques.has(d) || oubli(d, P.nom))) out = out.concat(v); else out.push({ ts: reunion(y[0], y[1], y[2], Math.floor(P.min / 60), P.min % 60), g: P.g, p: P.p, d, min: P.min, moyen: true }); }); });
  return out.sort((a, b) => a.ts - b.ts); }
function jourIncompletTxt(base, sante, d) { if (!joursIncomplets(base).has(d)) return null; const R = repasDeSante(sante), M = repasMoyenJour(R, joursIncomplets(base), d), g = Math.round(R.filter(r => r.d === d).reduce((s, r) => s + r.g, 0));
  return "🍽️ Repas pas tous notés : " + (M ? "compté comme une journée habituelle (~" + M.g + " g de glucides, moyenne de " + M.jours + " jour" + (M.jours > 1 ? "s" : "") + ") · noté : " + g + " g" : "pas assez de jours complets pour faire une moyenne"); }
/* ===== 🍽️ Bilan des calories de la veille (01/01/2027) : noté | estimé | besoin | écart =====
   Un moment de la journée sans rien de noté = un trou. Réponse « oublie » : moyenne de ce moment sur les 7 jours complets d'avant ; « pas » : 0 ;
   sans réponse : les deux résultats. Rien n'est écrit dans le carnet. Réponses : liste « calories-rep » [{d, m: moment ou "type", r, t}] (fusionnable, le plus récent gagne). */
const CAL_OPT = { normal: 1.4, chantier: 1.7, plus: 300 }, CAL_CLES = ["k", "g", "p", "l"], CAL_TRAVAIL = /chantier|vrd|travail|btp|macon|terrass|coffrage|beton/;
function calOpt(base) { let o = {}; try { o = JSON.parse((base.reglages || {})["calories-opt"] || "{}") || {}; } catch (e) { o = {}; } const v = (x, a, b, d) => typeof x === "number" && x >= a && x <= b ? x : d;
  return { normal: v(o.normal, 1, 2.5, CAL_OPT.normal), chantier: v(o.chantier, 1, 2.5, CAL_OPT.chantier), plus: v(o.plus, -500, 1500, CAL_OPT.plus) }; }
function calOptEcrire(base, o) { const n = (x) => Number(String(x).trim().replace(",", ".")), v = { normal: n(o.normal), chantier: n(o.chantier), plus: n(o.plus) };
  if (!(v.normal >= 1 && v.normal <= 2.5 && v.chantier >= 1 && v.chantier <= 2.5 && v.plus >= -500 && v.plus <= 1500)) return false; base.reglages["calories-opt"] = JSON.stringify(v); return true; }
function calReponses(base, d) { const par = {}; lireListe(base && base.reglages && base.reglages["calories-rep"]).forEach(x => { if (x && x.d && x.m && (d == null || x.d === d)) { const k = x.d + "|" + x.m; if (!par[k] || (x.t || 0) >= (par[k].t || 0)) par[k] = x; } });
  const o = {}; Object.values(par).forEach(x => { if (x.r) (o[x.d] = o[x.d] || {})[x.m] = x.r; }); return d == null ? o : o[d] || {}; }
function calRepondre(base, d, m, r, quand) { const t = quand || Date.now(), lim = isoJour(t - 60 * 864e5), l = lireListe(base.reglages["calories-rep"]).filter(x => x && (x.d >= lim || x.m === "type") && !(x.d === d && x.m === m)); l.push({ d, m, r: r || "", t }); base.reglages["calories-rep"] = JSON.stringify(l); }
/* ===== 🏖️ Congés et jours travaillés (02/01/2027) =====
   Congés : liste « conges » [{id, de, a, t}] (fusionnable, le plus récent par id ; a vide = enlevé). Réponse pour un jour : la même que dans le bilan des calories
   (« calories-rep », m = "type", r = "chantier" ou "normal"), donc une seule réponse partout. */
function congesLire(base) { const par = {}; lireListe(base.reglages["conges"]).forEach(x => { if (x && x.id && (!par[x.id] || (x.t || 0) >= (par[x.id].t || 0))) par[x.id] = x; }); return Object.values(par).filter(x => x.de && x.a && x.de <= x.a).sort((a, b) => b.a.localeCompare(a.a)); }
function congeEcrire(base, id, de, a, quand) { const t = quand || Date.now(), iso = /^\d{4}-\d\d-\d\d$/; if (a && !(iso.test(de) && iso.test(a) && de <= a)) return null; id = id || "c" + t; const l = lireListe(base.reglages["conges"]).filter(x => x && x.id !== id); l.push({ id, de: de || "", a: a || "", t }); base.reglages["conges"] = JSON.stringify(l); return id; }
const enConge = (base, d) => congesLire(base).some(x => d >= x.de && d <= x.a);
/* ce jour est-il travaillé ? J = ce que dit le carnet, ceinture = chantier enregistré ce jour-là. Rend {oui, src, attente} ; attente = samedi sans réponse */
function travailJour(base, d, J, ceinture) { const r = calReponses(base, d).type, [a, m, j] = d.split("-").map(Number), s = new Date(a, m - 1, j).getDay(); if (r) return { oui: r === "chantier", src: "choisi par toi", choisi: true }; if (ceinture) return { oui: true, src: "chantier enregistré avec la ceinture" }; if (J && J.choisi) return { oui: J.type === "physique", src: "choisi dans le carnet", choisi: true };
  if (enConge(base, d)) return { oui: false, src: "en congé", conge: true }; if (s === 6) return { oui: false, src: "~ samedi sans réponse, compté comme non travaillé", attente: true }; return { oui: s > 0, src: "supposé d'après le jour de la semaine" }; }
/* le samedi à demander : aujourd'hui (dès 4 h du matin), sinon le dernier sans réponse depuis 14 jours ; "" = rien. Jamais avant que les congés soient réglés, ni pendant un congé. */
function travailQuestion(base, sante, maintenant) { const now = maintenant || Date.now(), dep = base.reglages["conges-vu"]; if (!dep) return ""; const sj = (sante && sante.jours) || [], jt = new Set(lignesHistorique(base).filter(x => now - x.t < 16 * 864e5 && calTravail(x.act)).map(x => isoJour(x.t)));
  for (let k = new Date(now).getHours() < 4 ? 1 : 0; k < 15; k++) { const d = isoJour(new Date(now).setHours(12, 0, 0, 0) - k * 864e5); if (d < dep) break; if (travailJour(base, d, sj.find(x => x.date === d), jt.has(d)).attente) return d; } return ""; }
/* ce que le carnet doit savoir : {jour: ["physique" ou "repos", 1 si choisi par toi]}, 40 jours avant et 14 après ; seulement les réponses et les congés */
function travailCarte(base, maintenant) { const o = {}, midi = new Date(maintenant || Date.now()).setHours(12, 0, 0, 0), rep = {}; lireListe(base.reglages["calories-rep"]).forEach(x => { if (x && x.m === "type" && (!rep[x.d] || (x.t || 0) >= rep[x.d].t)) rep[x.d] = x; });
  for (let k = -40; k <= 14; k++) { const d = isoJour(midi + k * 864e5), x = rep[d]; if (x && x.r) o[d] = [x.r === "chantier" ? "physique" : "repos", 1]; else if (enConge(base, d)) o[d] = ["repos", 0]; } return o; }
/* tout ce qui est noté, eau comprise (repasDeSante ne garde que les aliments avec glucides ou protéines) */
function prisesDeSante(sante) { return ((sante && sante.nut) || []).map(x => { const m = hMin(x.h); return { d: x.d, min: m == null ? 720 : m, k: Number(x.k) || 0, g: Number(x.g) || 0, p: Number(x.p) || 0, l: Number(x.l) || 0, e: Number(x.e) || 0 }; }).filter(x => x.d); }
const calSomme = (l) => { const o = { k: 0, g: 0, p: 0, l: 0, e: 0 }; l.forEach(r => { for (const c in o) o[c] += r[c]; }); return o; };
const calMoment = (l, i) => calSomme(l.filter(r => r.min >= REPAS_MOMENTS[i][0] && r.min < REPAS_MOMENTS[i][1]));
/* Jour complet : au moins 3 moments sur 4 notés (ou « pas mangé »), et aucun repas déclaré oublié. */
function calMoyenne(base, prises, d) { const inc = joursIncomplets(base), rep = calReponses(base), par = {}; prises.forEach(r => { if (r.d < d) (par[r.d] = par[r.d] || []).push(r); });
  const J = Object.keys(par).filter(j => { const R = rep[j] || {}; if (inc.has(j) || REPAS_MOMENTS.some(m => R[m[2]] === "oublie")) return false; return REPAS_MOMENTS.filter((m, i) => calMoment(par[j], i).k >= 30 || R[m[2]] === "pas").length >= 3; }).sort().reverse().slice(0, 7);
  if (!J.length) return null; return { jours: J.length, moments: REPAS_MOMENTS.map((m, i) => { const s = calSomme([].concat(...J.map(j => par[j].filter(r => r.min >= m[0] && r.min < m[1])))); for (const c in s) s[c] /= J.length; return s; }) }; }
const calTravail = (act) => CAL_TRAVAIL.test(String(act || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
const calSeance = (base, x, poids, age) => depenseSeance(base, x, poids, age).kcal;
/* LE besoin de toute l'appli. d : jour (type de journée) ; L : séances à compter. besoin = null si le profil est incomplet (manque dit quoi). */
function calBesoin(base, S, d, L, now) { const opt = calOpt(base), P = S.profil || {}, W = poidsUtilise(S, now), poids = W.n || P.poids > 30 ? W.kg : null, J = (S.jours || []).find(x => x.date === d) || {};
  const travail = L.filter(x => calTravail(x.act)), sport = L.filter(x => !calTravail(x.act)).map(x => { const D = depenseSeance(base, x, poids || 72, P.age); return { nom: actNom(x.act), k: D.kcal, min: Math.round((x.duree || 0) / 60), D }; }).filter(x => x.k > 0);
  const TJ = travailJour(base, d, J, travail.length > 0), chantier = TJ.oui, manque = [!poids && "ton poids", !P.taille && "ta taille", !P.age && "ton âge"].filter(Boolean); let besoin = null, detail = null;
  if (!manque.length) { const repos = 10 * poids + 6.25 * P.taille - 5 * P.age + (P.sexe === "f" ? -161 : 5), fact = chantier ? opt.chantier : opt.normal, sk = sport.reduce((a, x) => a + x.k, 0), k = Math.round(repos * fact + sk + opt.plus), p = Math.round(1.6 * poids), l = Math.round(k * 0.35 / 9);
    besoin = { k, g: Math.round((k - 4 * p - 9 * l) / 4), p, l, e: J.objectif || null }; detail = { repos: Math.round(repos), fact, sport: sk, plus: opt.plus, poids, pesee: W.date, poidsTxt: W.txt }; }
  return { besoin, detail, manque, sport, travail, chantier, source: TJ.src }; }
/* Poids : moyenne des 7 derniers jours contre les 7 d'avant, 3 pesées au moins de chaque côté. Jamais une seule pesée. */
function calPoids(sante, now) { const l = ((sante && sante.sante) || []).filter(x => x && x.poids > 30), de = (a, b) => l.filter(x => x.date <= isoJour(now - a * 864e5) && x.date >= isoJour(now - b * 864e5)).map(x => Number(x.poids)), A = de(0, 6), B = de(7, 13), moy = (t) => t.reduce((a, x) => a + x, 0) / t.length;
  if (A.length < 3 || B.length < 3) return { ok: false, n: [A.length, B.length], txt: "⚖️ Poids : pas assez de pesées pour vérifier (" + A.length + " cette semaine, " + B.length + " la semaine d'avant ; il en faut 3 et 3)." };
  const a = Math.round(moy(A) * 100) / 100, b = Math.round(moy(B) * 100) / 100, e = Math.round((moy(A) - moy(B)) * 100) / 100, kg = (x) => x.toFixed(1).replace(".", ","), s = (e > 0 ? "+" : e < 0 ? "−" : "") + Math.abs(e).toFixed(2).replace(".", ",") + " kg en 1 semaine";
  const avis = e < -0.1 ? "tu perds du poids : tu ne manges pas assez, quoi que dise le tableau." : e < 0.1 ? "poids stable : pour en prendre, il faut manger plus." : e <= 0.5 ? "tu prends du poids au bon rythme." : "ça monte vite : tu peux réduire un peu le supplément.";
  return { ok: true, moy: a, avant: b, ecart: e, txt: "⚖️ Poids moyen sur 7 jours : " + kg(a) + " kg (" + s + ") → " + avis }; }
/* Assez de kcal mais pas assez de protéines (sinon : calMieux) : 3 aliments au plus, parmi les plus mangés, en quantités habituelles */
const CAL_NON = /cafe|biere|\bvin\b|rhum|alcool|whisky|soda|cola|ice ?tea|bonbon|chips|sirop|sucre|vinaigre|moutarde|ketchup|mayonnaise|\bsel\b|complement|creatine/;
function calAliments(favs, manque) { const sans = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe"), out = [], M = Object.assign({}, manque), pris = new Set();
  const C = (favs || []).filter(f => f && Array.isArray(f.v) && f.q > 0 && f.n >= 2 && f.v[0] >= 40 && !CAL_NON.test(sans(f.nom)));
  while (out.length < 3 && (M.k > 100 || M.p > 15)) { let best = null;
    C.forEach(f => { if (pris.has(f.id)) return; const pas = f.u === "portion" ? 1 : f.u === "ml" ? 50 : f.q >= 50 ? 50 : 10, u = f.v.map(x => x / f.q), cible = M.k > 100 ? M.k * 0.6 / u[0] : M.p / Math.max(0.001, u[1 + 1]), max = Math.max(pas, Math.min(f.u === "portion" ? 2 : 300, 2 * f.q)), q = Math.min(Math.floor(max / pas) * pas, Math.max(pas, Math.round(cible / pas) * pas)), v = u.map(x => x * q);
      if (M.k > 100 ? v[0] > M.k * 1.25 && v[0] > 200 : v[0] > 300 || v[2] < 5) return;
      const s = (Math.max(0, Math.min(M.k, v[0])) + 4 * Math.max(0, Math.min(M.g, v[1])) + 8 * Math.max(0, Math.min(M.p, v[2]))) * (1 + Math.log(f.n) / 3); if (!best || s > best.s) best = { s, f, q, v }; });
    if (!best) break; pris.add(best.f.id); out.push({ nom: best.f.nom, u: best.f.u, q: best.q, k: Math.round(best.v[0]), g: Math.round(best.v[1]), p: Math.round(best.v[2]), l: Math.round(best.v[3]) }); M.k -= best.v[0]; M.g -= best.v[1]; M.p -= best.v[2]; }
  return out; }
function calAlimentTxt(a) { const t = a.nom.trim(), nom = /^[A-ZÀ-Ý][a-zà-ÿœ']/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; return "+ " + (a.u === "portion" ? (a.q > 1 ? a.q + " × " : "1 ") + nom : a.q + " " + a.u + (/^[aeiouyàâéèêëîïôûœh]/i.test(nom) ? " d'" : " de ") + nom); }
/* ===== Modif 8 (02/01/2027) : conseil « Mieux » selon ce qui manque le plus, en % du besoin =====
   Valeurs Ciqual (table du carnet) pour 100 g : [kcal, glucides, protéines, lipides]. pas / max = portions réalistes en g ; cru = part de poids cru pour 1 g cuit (kcal cuit ÷ kcal cru). */
const CAL_MIEUX = [
  { id: "huile", c: "l", v: [899, 0, 0.25, 99.9], pas: 10, max: 30, pref: 0, txt: (q) => q / 10 + " c. à soupe d'huile d'olive (" + q + " g)" },
  { id: "cacahuete", c: "l", v: [643, 17.3, 22.2, 51.4], pas: 10, min: 20, max: 50, pref: 1, txt: (q) => q + " g de purée de cacahuète" },
  { id: "noix", c: "l", v: [709, 6.88, 13.3, 67.3], pas: 10, min: 20, max: 40, pref: 3, txt: (q) => q + " g de noix (cerneaux)" },
  { id: "riz", c: "g", v: [155, 33.2, 3.15, 0.7], pas: 25, min: 75, max: 300, pref: 0, txt: (q) => q + " g de riz blanc cuit (~" + Math.round(q * 155 / 350 / 5) * 5 + " g cru)" },
  { id: "lentilles", c: "g", v: [125, 16.2, 10.1, 0.57], pas: 25, min: 75, max: 250, pref: 1, txt: (q) => q + " g de lentilles cuites (~" + Math.round(q * 125 / 327 / 5) * 5 + " g crues)" },
  { id: "baguette", c: "g", v: [287, 58.3, 8.27, 1.4], pas: 25, min: 50, max: 100, pref: 20, txt: (q) => q + " g de baguette" }];
const CAL_COURT = { huile: "huile", cacahuete: "cacahuète", noix: "noix", riz: "riz", lentilles: "lentilles", baguette: "baguette", proteine: "protéines" };
/* aliment surtout protéiné : le plus souvent mangé, sinon du poulet. Seulement s'il manque des protéines. */
function calProteine(favs) { const sans = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe"), f = (favs || []).filter(x => x && Array.isArray(x.v) && x.q > 0 && x.n >= 2 && x.v[0] >= 40 && x.v[2] * 4 >= x.v[0] * 0.4 && !CAL_NON.test(sans(x.nom))).sort((a, b) => b.n - a.n)[0];
  return f ? { id: "proteine", c: "p", v: f.v.map(x => x * 100 / f.q), pas: f.q, max: f.u === "portion" ? 2 * f.q : Math.max(f.q, Math.min(300, 2 * f.q)), pref: 0, txt: (q) => calAlimentTxt({ nom: f.nom, u: f.u, q }).slice(2) } : { id: "proteine", c: "p", v: [141, 0, 30.1, 2], pas: 50, max: 200, pref: 0, txt: (q) => q + " g de filet de poulet cuit" }; }
/* ce qui manque, du plus grand manque au plus petit (en % du besoin) */
function calManques(besoin, mange) { return ["l", "g", "p"].map(c => ({ c, mange: mange[c], besoin: besoin[c], manque: besoin[c] - mange[c], pct: (besoin[c] - mange[c]) / besoin[c] * 100 })).sort((a, b) => b.pct - a.pct); }
/* Essaie toutes les portions : total à 10 % près du manque de kcal, premier manque couvert au moins à moitié, puis le reste au plus près. */
/* Plusieurs solutions au choix (02/01/2027), sans avocat (difficile à trouver) : 1 = la plus proche du besoin, sans noix ; 2 = moins de gras d'un coup, ou plus de lentilles si les lipides ne sont pas le plus grand manque ; 3 = des noix à la place de la purée de cacahuète. Les solutions pareilles ne sont pas répétées. */
const CAL_MEMO = new Map();   // même journée redessinée : pas de nouveau calcul
function calSolutions(besoin, mange, favs) { const cle = JSON.stringify([besoin, mange, favs]); if (!CAL_MEMO.has(cle)) { const gras = calManques(besoin, mange)[0].c === "l", vus = new Set(), l = [];
    [{ max: { noix: 0 } }, gras ? { doux: true, max: { huile: 20, cacahuete: 30, noix: 0 } } : { max: { riz: 150, noix: 0 } }, { max: { cacahuete: 0 } }].forEach(o => { const x = calEchange(besoin, mange, favs, o), k = x.map(a => a.id + a.q).join(); if (!x.length || vus.has(k)) return; vus.add(k); l.push({ nom: x.map((a, i) => (i ? a.moins ? " − " : " + " : "") + a.court).join("") + (o.doux ? " (moins de gras)" : ""), aliments: x }); }); if (CAL_MEMO.size > 5) CAL_MEMO.clear(); CAL_MEMO.set(cle, l); } return CAL_MEMO.get(cle); }
function calMieux(besoin, mange, favs, opt) { const O = opt || {}, X = O.max || {}; const K = besoin.k - mange.k, M = calManques(besoin, mange), tete = M[0], mq = {}; M.forEach(x => { mq[x.c] = x.manque; }); if (!(K > 0) || tete.manque <= 0) return [];
  const F = CAL_MIEUX.filter(f => mq[f.c] > 0 && X[f.id] !== 0).map(f => X[f.id] ? Object.assign({}, f, { max: X[f.id] }) : f).concat(mq.p > 0 ? [calProteine(favs)] : []), moitie = Math.min(tete.manque / 2, K / (tete.c === "l" ? 9 : 4) * 0.85), q = F.map(() => 0); let best = null;
  const note = (k, g, p, l, n, pref) => { const e = Math.abs(k - K) / K, a = { g, p, l }; let s = (e > 0.1 ? 50 + 100 * e : 2 * e * e) + 0.006 * n + 0.03 * pref; if (!O.doux && a[tete.c] < moitie) s += 20 * (1 - a[tete.c] / moitie);
    for (const c in a) { const r = (mq[c] - a[c]) / besoin[c]; s += r > 0 ? r * r * (c === tete.c ? 2 : 1) : mq[c] > 0 ? 2 * r * r : (a[c] / besoin[c]) ** 2; } return s; };
  const essai = (i, k, g, p, l, n, pref) => { if (i === F.length) { if (n) { const s = note(k, g, p, l, n, pref); if (!best || s < best.s) best = { s, q: q.slice() }; } return; }
    const f = F[i], v = f.v; q[i] = 0; essai(i + 1, k, g, p, l, n, pref); if (n >= 5 && K < 1500) return;
    for (let x = f.min || f.pas; x <= f.max; x += f.pas) { const r = x / 100, kk = k + v[0] * r; if (kk > K * 1.1) break; q[i] = x; essai(i + 1, kk, g + v[1] * r, p + v[2] * r, l + v[3] * r, n + 1, pref + f.pref); } q[i] = 0; };
  essai(0, 0, 0, 0, 0, 0, 0); if (!best) return []; const rang = {}; M.forEach((x, i) => { rang[x.c] = i; });
  return F.map((f, i) => ({ f, q: best.q[i] })).filter(x => x.q > 0).sort((a, b) => rang[a.f.c] - rang[b.f.c]).map(({ f, q }) => { const v = f.v.map(x => Math.round(x * q / 100)); return { id: f.id, court: CAL_COURT[f.id], txt: f.txt(q), q, k: v[0], g: v[1], p: v[2], l: v[3] }; }); }
/* ⇄ Échange (02/01/2027) : ce qui manque le plus ne rentre pas dans les kcal qui restent et un autre nutriment dépasse → on retire l'aliment qui dépasse.
   Total du jour à 10 % près du besoin. On garde le plus petit retrait qui couvre la moitié du manque (sinon celui qui en couvre le plus). */
const CAL_RETRAIT = { g: { id: "riz", v: [155, 33.2, 3.15, 0.7], pas: 25, min: 50, max: 300, court: "riz", txt: (q) => q + " g de riz blanc cuit (~" + Math.round(q * 155 / 350 / 5) * 5 + " g cru)" },
  p: { id: "poulet", v: [141, 0, 30.1, 2], pas: 25, min: 50, max: 150, court: "poulet", txt: (q) => q + " g de filet de poulet cuit" }, l: { id: "huile", v: [899, 0, 0.25, 99.9], pas: 10, min: 10, max: 20, court: "huile", txt: (q) => q / 10 + " c. à soupe d'huile d'olive (" + q + " g)" } };
function calEchange(besoin, mange, favs, O) { const M = calManques(besoin, mange), t = M[0], trop = M.filter(x => x.manque < 0 && CAL_RETRAIT[x.c]).sort((a, b) => (a.c === "g" ? -1 : b.c === "g" ? 1 : a.pct - b.pct))[0], simple = calMieux(besoin, mange, favs, O), couvre = (l) => l.reduce((s, x) => s + x[t.c], 0); if (!trop || t.manque <= 0 || O.doux || couvre(simple) >= t.manque / 2) return simple;
  const f = CAL_RETRAIT[trop.c], i = { g: 1, p: 2, l: 3 }, lim = Math.min(f.max, Math.ceil(-trop.manque / f.v[i[trop.c]] * 100 / f.pas) * f.pas), sans = { g: { riz: 0, lentilles: 0, baguette: 0 }, p: {}, l: { huile: 0, cacahuete: 0, noix: 0 } }[trop.c]; let best = null;
  for (let q = f.min; q <= lim; q += f.pas) { const r = f.v.map(x => x * q / 100), m = { k: mange.k - r[0], g: mange.g - r[1], p: mange.p - r[2], l: mange.l - r[3] }, l = calMieux(besoin, m, favs, Object.assign({}, O, { max: Object.assign({}, O.max, sans) })); if (!l.length) continue;
    const c = couvre(l) - r[i[t.c]], kcal = m.k + calTotal(l).k; if (Math.abs(kcal - besoin.k) > besoin.k * 0.1) continue; if (!best || c > best.c + 0.5) best = { c, l: l.concat([{ id: "moins-" + f.id, court: f.court, moins: true, txt: f.txt(q), q, k: -Math.round(r[0]), g: -Math.round(r[1]), p: -Math.round(r[2]), l: -Math.round(r[3]) }]) }; if (best.c >= t.manque / 2) break; }
  return best && best.c > couvre(simple) + 2 ? best.l : simple; }
/* 🕒 à prendre quand, par rapport au sport : le gras et les fibres restent longtemps dans l'estomac ; les glucides servent avant, et juste après ; les protéines après. */
const CAL_QUAND = { huile: "au repas, loin du sport (3 h avant ou après)", cacahuete: "loin du sport (3 h avant), ou le soir", noix: "loin du sport (3 h avant), ou le soir", riz: "2 à 3 h avant le sport, ou juste après", lentilles: "au repas du soir, pas dans les 4 h avant le sport", baguette: "1 à 2 h avant le sport, ou juste après", proteine: "dans les 2 h après le sport, ou au petit-déjeuner" };
function calQuand(x) { if (x.moins) return "au repas où tu en manges le plus, pas juste avant ou après le sport"; if (CAL_QUAND[x.id]) return CAL_QUAND[x.id]; const k = Math.max(1, x.k); return x.l * 9 / k >= 0.45 ? CAL_QUAND.noix : x.p * 4 / k >= 0.35 ? CAL_QUAND.proteine : x.g * 4 / k >= 0.55 ? CAL_QUAND.riz : "à un repas, 3 h avant le sport ou après"; }
const calTotal = (l) => l.reduce((o, x) => ({ k: o.k + x.k, g: o.g + x.g, p: o.p + x.p, l: o.l + x.l }), { k: 0, g: 0, p: 0, l: 0 });
/* la phrase avant la liste */
function calManqueTxt(B) { if (!B.besoin || B.assez !== "non") return ""; const nom = { l: "lipides", g: "glucides", p: "protéines" }, M = calManques(B.besoin, B.haut), q = (x) => nb(Math.round(x.mange)) + " g sur ~" + nb(x.besoin) + " g (il en manque " + Math.round(x.pct) + " %)", V = M.filter(x => x.pct >= 5), P = M.find(x => x.c === "p");
  return (V.length ? "Il manque surtout des " + nom[V[0].c] + " : " + q(V[0]) + "." + V.slice(1).map(x => " Puis des " + nom[x.c] + " : " + q(x) + ".").join("") : "Il manque un peu de tout.") + (P.manque <= 0 ? " Protéines : assez (+" + nb(Math.round(-P.manque)) + " g), donc rien de surtout protéiné." : ""); }
/* lignes du tableau « Mieux » : aliment, kcal, glucides, protéines, lipides, puis le total */
function calMieuxLignes(B, aliments) { const A = aliments || B.aliments; if (!A.length) return []; const T = calTotal(A); return A.map(x => [(x.moins ? "− " : B.solutions && B.solutions.length ? "+ " : "") + (x.txt || calAlimentTxt(x).slice(2)), x.k, x.g, x.p, x.l, calQuand(x)]).concat([["Total", T.k, T.g, T.p, T.l]]); }
/* portions au maximum, mais encore loin du manque */
function calMieuxReste(B, aliments) { const A = aliments || B.aliments; if (B.assez !== "non" || !A.length) return ""; const K = B.besoin.k - B.haut.k, r = K - calTotal(A).k; return r > K * 0.1 ? "Il reste ~" + nb(Math.round(r / 10) * 10) + " kcal : trop pour des portions normales, à répartir sur les repas." : ""; }
/* opt.leger : sans les solutions ; opt.L : lignes de l'Historique déjà lues. Pour aujourd'hui, un moment pas encore fini n'est pas un trou. */
function calBilan(base, sante, jour, maintenant, opt) { const O = opt || {}, now = maintenant || Date.now(), S = sante || {}, d = jour || isoJour(new Date(now).setHours(12, 0, 0, 0) - 864e5), prises = prisesDeSante(S);
  if (!S.nut || !S.profil) return { pret: false, d };                       // ancien résumé du carnet : il se met à jour tout seul
  const duJour = prises.filter(r => r.d === d), note = calSomme(duJour), M = calMoyenne(base, prises, d), rep = calReponses(base, d), inc = joursIncomplets(base).has(d), minNow = new Date(now).getHours() * 60 + new Date(now).getMinutes(), fini = (i) => d !== isoJour(now) || minNow >= REPAS_MOMENTS[i][1], bas = calSomme([]), haut = calSomme([]), trous = [];
  REPAS_MOMENTS.forEach((m, i) => { const v = calMoment(duJour, i), h = M ? M.moments[i] : null, vide = v.k < 30, trou = fini(i) && vide && (h ? h.k >= 150 : m[2] !== "après-midi"); let r = rep[m[2]] || ""; if (!r && inc && fini(i)) r = "oublie";
    const plein = h && (vide || h.k > v.k) ? { k: h.k, g: h.g, p: h.p, l: h.l, e: Math.max(h.e, v.e) } : v;
    if (trou) trous.push({ m: m[2], r, k: h ? Math.round(h.k) : null }); const oubli = r === "oublie" && (trou || inc);
    for (const c in bas) { bas[c] += oubli ? plein[c] : v[c]; haut[c] += oubli || (trou && !r) ? plein[c] : v[c]; } });
  const attente = trous.some(t => !t.r), estime = trous.some(t => t.r !== "pas") || inc;
  /* besoin */
  const { besoin, detail, manque, sport, travail, chantier, source } = calBesoin(base, S, d, (O.L || lignesHistorique(base)).filter(x => !x.doublon && isoJour(x.t) === d && x.act !== "vfc"), now);
  const B = { pret: true, d, note, bas, haut, trous, attente, estime, inc, moyJours: M ? M.jours : 0, besoin, detail, manque, sport, chantier, source, travail: travail.length, poids: calPoids(S, now), aliments: [], assez: null };
  if (besoin && !(duJour.length === 0 && !M)) { B.assez = haut.k < besoin.k - 150 ? "non" : bas.k < besoin.k - 150 ? "selon" : "oui"; B.solutions = B.assez === "non" && !O.leger ? calSolutions(besoin, haut, S.favs) : []; B.aliments = B.solutions.length ? B.solutions[0].aliments : B.assez === "non" || O.leger ? [] : calAliments(S.favs, { k: 0, g: 0, p: besoin.p - haut.p }); }
  return B; }
/* Lignes du tableau : [nom, noté, estimé, besoin, écart, couleur] ; « ~ » = estimation */
function calLignes(B) { const sg = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + nb(Math.abs(x)), f = (c, v) => c === "e" ? (v / 1000).toFixed(1).replace(".", ",") : nb(c === "k" ? Math.round(v / 10) * 10 : Math.round(v)), fe = (c, v) => c === "e" ? (v > 0 ? "+" : v < 0 ? "−" : "") + (Math.abs(v) / 1000).toFixed(1).replace(".", ",") : sg(c === "k" ? Math.round(v / 10) * 10 : Math.round(v));
  return [["k", "kcal"], ["g", "Glucides (g)"], ["p", "Protéines (g)"], ["l", "Lipides (g)"], ["e", "Eau (L)"]].map(([c, nom]) => { const t = B.estime ? "~" : "", tt = t && "~\u00a0", a = B.bas[c], z = B.haut[c], b = B.besoin && B.besoin[c], deux = f(c, a) !== f(c, z);
    return { c, nom, note: f(c, B.note[c]), estime: deux ? t + f(c, a) + " ou " + t + f(c, z) : t + f(c, z), besoin: b ? "~" + f(c, b) : "–", ecart: b ? (deux ? tt + fe(c, a - b) + " ou " + tt + fe(c, z - b) : tt + fe(c, z - b)) : "–", bon: !b || (z >= b * 0.95) !== (a >= b * 0.95) ? null : z >= b * 0.95 }; }); }
function calVerdict(B) { if (!B.besoin) return "Besoin pas calculé : il manque " + B.manque.join(", ") + " (📒 Carnet, « Mon profil pour le calcul »)."; if (B.assez == null) return "Rien de noté hier et pas encore de jour complet : pas d'estimation possible.";
  return B.assez === "oui" ? "✅ Tu as assez mangé pour prendre du poids." : B.assez === "non" ? "⚠️ Pas assez mangé : il manque ~" + nb(Math.round((B.besoin.k - B.haut.k) / 10) * 10) + " kcal" + (B.attente ? " au moins." : ".") : "❓ Ça dépend du repas non noté : réponds à la question."; }
function calBesoinTxt(B) { if (!B.detail) return ""; const D = B.detail, vus = B.sport.filter(x => x.min >= 1), v = (x) => String(x).replace(".", ","); return "Besoin : repos " + nb(D.repos) + " × " + v(D.fact) + (B.chantier ? " (chantier, " : " (journée normale, ") + B.source + ")" + (D.sport ? " + sport ~" + nb(D.sport) + (vus.length ? " (" + vus.map(x => x.nom).join(", ") + ")" : "") : " + pas de sport") + (D.plus >= 0 ? " + " : " − ") + Math.abs(D.plus) + " pour prendre du poids. Poids utilisé : " + D.poidsTxt + "." + (B.sport.some(x => x.D && x.D.partiel && !x.D.sans) ? " ~ Sport : " + B.sport.filter(x => x.D && x.D.partiel && !x.D.sans).map(x => x.nom + ", " + cardioTxt(x.D)).join(" ; ") + "." : "") + (B.travail ? " Le chantier enregistré avec la ceinture n'est pas ajouté en plus." : ""); }
function calTxt(B) { if (!B || !B.pret) return []; const T = ["🍽️ CALORIES DE LA VEILLE — " + jourTxt(B.d) + " (~ = estimation)", "Quoi | Noté | Estimé | Besoin | Écart"]; calLignes(B).forEach(x => T.push([x.nom, x.note, x.estime, x.besoin, x.ecart].join(" | ")));
  B.trous.forEach(t => T.push("Rien de noté (" + t.m + ") : " + (t.r === "oublie" ? "oublié, " + (t.k != null ? "estimé à ~" + nb(t.k) + " kcal (moyenne de " + pl(B.moyJours, "jour complet", "jours complets") + ")" : "pas d'estimation possible") : t.r === "pas" ? "pas mangé, compté 0" : "sans réponse, les deux résultats sont montrés")));
  T.push(calVerdict(B)); if (B.aliments.length) { const m = calManqueTxt(B), X = B.solutions.length ? B.solutions : [{ nom: "", aliments: B.aliments }]; if (m) T.push(m); if (X.length > 1) T.push(X.length + " solutions : choisis-en une seule."); X.forEach((s, i) => { const r = calMieuxReste(B, s.aliments); T.push("👉 MIEUX" + (X.length > 1 ? " " + (i + 1) + " : " + s.nom : ""), "Aliment | kcal | Glucides (g) | Protéines (g) | Lipides (g) | À prendre quand"); calMieuxLignes(B, s.aliments).forEach(x => T.push(x.join(" | "))); if (r) T.push(r); }); } const b = calBesoinTxt(B); if (b) T.push(b); T.push(B.poids.txt); return T; }
/* ===== 💪 Prise de muscle (modif 17, 02/01/2027) =====
   Dépense = repos × type de journée + sport déjà fait : LE besoin du bilan des calories, sans le supplément. Rien n'est promis : le résultat se voit sur la semaine.
   Zones (écart mangé − dépense) : bleu < 0 ; orange 0 à +200 ; vert +200 à +500 ; jaune au-dessus. Limites réglables (« muscle-opt »). ===== */
const MUSCLE_OPT = { bas: 200, haut: 500 }, MUSCLE_ZONES = { bleu: "🔵", orange: "🟠", vert: "🟢", jaune: "🟡" }, MUSCLE_FEUX = [["cal", "Calories"], ["prot", "Protéines"], ["rep", "Répartition"], ["muscu", "Musculation"], ["nuit", "Sommeil"]];
function muscleOpt(base) { let o = {}; try { o = JSON.parse((base && base.reglages && base.reglages["muscle-opt"]) || "{}") || {}; } catch (e) { o = {}; } return o.bas >= 50 && o.haut >= o.bas + 50 && o.haut <= 1500 ? { bas: o.bas, haut: o.haut } : Object.assign({}, MUSCLE_OPT); }
function muscleOptEcrire(base, o) { const n = (x) => Number(String(x).trim().replace(",", ".")), v = { bas: n(o.bas), haut: n(o.haut) }; if (!(v.bas >= 50 && v.haut >= v.bas + 50 && v.haut <= 1500)) return false; base.reglages["muscle-opt"] = JSON.stringify(v); return true; }
const muscleZone = (ecart, O) => ecart < 0 ? "bleu" : ecart < O.bas ? "orange" : ecart <= O.haut ? "vert" : "jaune", k10 = (x) => nb(Math.round(x / 10) * 10), sgk = (x) => (Math.round(x / 10) > 0 ? "+" : Math.round(x / 10) < 0 ? "−" : "") + k10(Math.abs(x));
/* toutes les séries de musculation depuis « lim » : [{t, nom, n (séries), cles}] ; ni étirement, ni échauffement */
function muscuFaites(base, lim) { const l = []; exosCatalogue(base).forEach(x => { if (x.etir || !x.tags || /^[ée]chauffement/i.test(x.nom)) return; exoFois(base, x.nom).forEach(f => { const n = f.reps.filter(q => q > 0).length; if (f.t > lim && n) l.push({ t: f.t, nom: x.nom, n, cles: x.tags.split(" ") }); }); }); return l.sort((a, b) => a.t - b.t); }
/* prises de protéines : aliments à moins de 45 min = une prise ; compte à partir d'environ 20 g (18) ; 3 h entre deux prises comptées (2 h 45 acceptées), trou de plus de 5 h signalé */
function muscleRepartition(l) { const G = []; l.filter(x => x.p > 0).sort((a, b) => a.min - b.min).forEach(x => { const g = G[G.length - 1]; if (g && x.min - g.fin <= 45) { g.p += x.p; g.fin = x.min; } else G.push({ min: x.min, fin: x.min, p: x.p }); });
  const B = G.filter(g => g.p >= 18); let n = 0, der = -999, trou = 0; B.forEach((g, i) => { if (g.min - der >= 165) { n++; der = g.min; } if (i) trou = Math.max(trou, g.min - B[i - 1].min); }); return { n, trou, prises: B.map(g => ({ min: g.min, p: Math.round(g.p) })) }; }
/* Un jour. opt : { L : lignes de l'Historique, F : séries de musculation } déjà lues */
function muscleJour(base, sante, jour, maintenant, opt) { const now = maintenant || Date.now(), d = jour || isoJour(now), S = sante || {}, o = opt || {}, L = o.L || lignesHistorique(base), C = calBilan(base, S, d, now, { leger: true, L }), O = muscleOpt(base); if (!C.pret) return { pret: false, d };
  if (!C.besoin) return { pret: true, d, manque: C.manque, C };
  const auj = d === isoJour(now), [a, m, j] = d.split("-").map(Number), fin = auj ? now : new Date(a, m - 1, j, 23, 59, 59).getTime(), prises = prisesDeSante(S).filter(x => x.d === d), poids = C.detail.poids, v = C.bas, dep = Math.round(C.besoin.k - C.detail.plus), ecart = Math.round(v.k - dep), zone = muscleZone(ecart, O), flou = C.estime, t = flou ? "~" : "", feux = [], feu = (k, n, txt) => feux.push({ k, nom: MUSCLE_FEUX.find(x => x[0] === k)[1], n, feu: n == null ? "⚪" : ["🟢", "🟠", "🔴"][n], txt });
  const reste = Math.max(0, dep + O.bas - Math.round(v.k)), pk = v.p / poids, p16 = Math.round(1.6 * poids), dix = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
  feu("cal", zone === "vert" ? 0 : zone === "bleu" ? 2 : 1, zone === "vert" ? "dans la zone verte" : zone === "jaune" ? "surplus de ~" + k10(ecart) + " kcal" : "il reste ~" + k10(reste) + " kcal pour le vert");
  feu("prot", pk >= 1.595 ? 0 : pk >= 1.2 ? 1 : 2, t + Math.round(v.p) + " g (" + dix(pk) + " g par kg)" + (pk > 2.2 ? " : suffisant, plus n'aide pas" : pk >= 1.595 ? "" : " : il manque ~" + Math.max(1, Math.round(p16 - v.p)) + " g"));
  const R = muscleRepartition(prises); feu("rep", R.n >= 4 && R.trou <= 315 ? 0 : R.n >= 2 ? 1 : 2, pl(R.n, "prise") + " de 20 g ou plus, sur 4" + (R.trou > 315 ? " ; un trou de " + hm(R.trou * 60) : ""));
  const F = (o.F || muscuFaites(base, fin - 48 * 36e5)).filter(x => x.t > fin - 48 * 36e5 && x.t <= fin), ser = F.reduce((q, x) => q + x.n, 0), noms = []; F.forEach(x => MUSCLES.forEach(u => { if (u.cles.includes(x.cles[0])) { const q = u.nom.replace(/ \(.*\)/, "").toLowerCase(); if (!noms.includes(q)) noms.push(q); } }));
  feu("muscu", ser >= 3 ? 0 : ser ? 1 : 2, ser ? pl(ser, "série") + " en 48 h : " + noms.slice(0, 5).join(", ") + (noms.length > 5 ? "…" : "") : "rien depuis 48 h");
  const nu = nuitDu(base, S, d).du; feu("nuit", nu == null ? null : nu >= 420 ? 0 : nu >= 360 ? 1 : 2, nu == null ? "nuit pas notée" : hm(nu * 60));
  return { pret: true, d, auj, vide: !prises.some(x => x.k > 0), flou, mange: v, dep, ecart, zone, reste, O, poids, p16, feux, lip: { g: Math.round(v.l), min: Math.round(poids), ok: v.l >= poids * 0.995 }, rep: R, C, L, manque: [] }; }
const muscleFeu = (J, k) => J.feux.find(x => x.k === k).n;
/* 1 ou 2 de ses aliments surtout protéinés, pour couvrir « manque » g */
function muscleProteines(favs, manque) { const un = calProteine(favs), l = [un]; if ((favs || []).some(f => f && f.v)) { const reste = (favs || []).filter(f => f && !(f.q === un.pas && un.txt(un.pas).toLowerCase().includes(String(f.nom).trim().toLowerCase()))), d = calProteine(reste); if (!/filet de poulet/.test(d.txt(100)) && d.txt(d.pas) !== un.txt(un.pas)) l.push(d); } return l.map(f => { const q = Math.min(f.max, Math.max(f.pas, Math.ceil(manque / (f.v[2] / 100) / f.pas) * f.pas)); return { txt: f.txt(q), k: Math.round(f.v[0] * q / 100), p: Math.round(f.v[2] * q / 100) }; }); }
/* ce qu'on peut enlever après un jour de trop : 1 portion du féculent le plus mangé. Jamais les protéines ni les lipides. */
function muscleMoins(favs) { const f = (favs || []).filter(x => x && Array.isArray(x.v) && x.q > 0 && x.n >= 2 && x.v[0] >= 100 && x.v[1] * 4 >= x.v[0] * 0.6 && x.v[2] * 4 < x.v[0] * 0.2).sort((a, b) => b.n - a.n)[0], riz = (favs || []).find(x => x && /^riz\b/i.test(x.nom || "") && !/lait/i.test(x.nom) && Array.isArray(x.v)), z = riz || f; return z ? "1 portion de " + z.nom.trim().toLowerCase() + " en moins (" + (z.u === "portion" ? "" : z.q + " " + z.u + ", ") + "~" + k10(z.v[0]) + " kcal)" : "1 portion de riz en moins"; }
/* surplus répété : 3 jours sur 7 au-dessus de la limite, ou plus de 400 g par semaine, 2 semaines de suite (3 pesées par semaine) */
function muscleAlerte(jours, sante, now) { const l = ((sante && sante.sante) || []).filter(x => x && x.poids > 30), sem = (a) => { const t = l.filter(x => x.date <= isoJour(now - a * 864e5) && x.date >= isoJour(now - (a + 6) * 864e5)).map(x => Number(x.poids)); return t.length >= 3 ? t.reduce((q, x) => q + x, 0) / t.length : null; }, A = sem(0), B = sem(7), D = sem(14), n = jours.filter(x => x.zone === "jaune").length;
  return n >= 3 ? n + " jours sur 7" : A != null && B != null && D != null && A - B > 0.4 && B - D > 0.4 ? "poids : plus de 400 g par semaine, 2 semaines de suite" : ""; }
const MUSCLE_ALERTE = "Surplus répété : une partie fera du gras. Baisse d'environ 200 kcal par jour.";
/* les messages d'aujourd'hui, le plus utile d'abord : [{cle, txt, plus: [lignes]}]. avant = les 7 jours finis (muscleAvant) ; fatigue = fatigueBilan */
function muscleMessages(base, sante, J, avant, now, fatigue) { const S = sante || {}, M = [], dit = (cle, txt, plus) => M.push({ cle, txt, plus: (plus || []).filter(Boolean) }), h = new Date(now).getHours(), vert = (k) => muscleFeu(J, k) === 0, hier = avant.find(x => x.d === isoJour(new Date(now).setHours(12, 0, 0, 0) - 864e5)), x0 = "~" + k10(J.reste) + " kcal";
  if (J.vide) { dit("vide", "Rien de noté aujourd'hui : note tes repas, la jauge se remplit."); if (!(hier && hier.zone === "jaune")) return M; }
  const alerte = muscleAlerte(avant.slice(0, 6).concat(J.zone === "jaune" ? [J] : avant.slice(6)), S, now);
  /* une séance des 3 dernières heures a fait descendre d'une couleur */
  const se = J.L.filter(x => !x.doublon && x.act !== "vfc" && !calTravail(x.act) && isoJour(x.t) === J.d && x.t + x.duree * 1000 > now - 3 * 36e5), sk = se.reduce((a, x) => a + calSeance(base, x, J.poids, (S.profil || {}).age), 0), rang = (z) => ["bleu", "orange", "vert", "jaune"].indexOf(z);
  if (!J.vide && sk >= 50 && J.reste > 0 && rang(muscleZone(J.ecart + sk, J.O)) > rang(J.zone)) dit("seance", "Ta séance a brûlé ~" + k10(sk) + " kcal. Il reste " + x0 + ".");
  if (alerte) dit("alerte", MUSCLE_ALERTE, ["Pourquoi : " + alerte + "."]);
  const manqueP = Math.max(0, Math.round(J.p16 - J.mange.p));
  if (!J.vide && J.zone === "jaune") { const sport = J.C.detail.sport, sucre = (J.mange.g - J.C.besoin.g) * 4 >= (J.ecart - J.C.detail.plus) / 2; dit("jaune", (alerte ? "" : "Surplus de ~" + k10(J.ecart) + " kcal. Un seul jour ne change presque rien. ") + "Tu as assez mangé. Si tu as encore faim : légumes et protéines.", [sport >= 150 && sucre && "Ce surplus vient surtout des glucides, et tu as fait du sport : une partie remplit tes réserves."]); }
  else if (!J.vide && J.zone === "vert") {
    if (!vert("prot")) { const A = muscleProteines(S.favs, manqueP), trop = J.ecart + A[0].k > J.O.haut; dit("prot", "Tu vas prendre du poids, mais il manque ~" + Math.max(1, manqueP) + " g de protéines pour le muscle.", ["Idée : " + A.map(a => a.txt + " (+" + a.p + " g)").join(", ou ") + (trop ? ", à la place de " + CAL_RETRAIT.g.txt(100) : "") + "."]); }
    else if (muscleFeu(J, "muscu") === 2) { const mal = douleursActives(S).filter(x => !(x.dernier && Number(x.dernier.niveau) === 0)); if (mal.length || (fatigue && fatigue.niv === 2)) dit("muscu", "Tu as l'énergie. Mais repose-toi d'abord : " + (mal.length ? "douleur en cours (" + mal[0].zone + ")" : "fatigue haute") + "."); else { const F = formeMuscles(base, S, now), r = formeRetard(base, F)[0], e = r && formeMuscleExos(base, F, r.i)[0]; dit("muscu", "Tu as l'énergie. Il manque le travail du muscle.", [e && "Idée : " + e.x.nom + " (" + r.nom.toLowerCase() + ", muscle en retard)."]); M[M.length - 1].exo = e ? e.x.nom : ""; } }
    else if (!J.flou && vert("rep") && vert("muscu")) dit("bravo", "💪 Félicitations ! Tout est réuni pour prendre du muscle aujourd'hui.");
    else if (J.flou) dit("flou", "C'est bien parti, mais des repas ne sont pas notés : résultat approximatif.");
    else dit("parti", "C'est bien parti : tu as l'énergie pour construire.", [!vert("rep") && "Demain, répartis mieux : 4 prises de 20 g de protéines, toutes les 3 à 5 h.", muscleFeu(J, "muscu") === 1 && "Encore quelques séries de musculation."]); }
  else if (!J.vide) { const I = J.reste <= 1300 ? calSolutions(J.C.besoin, J.C.bas, S.favs) : [], idee = I.length && "Idée simple : " + I[0].aliments[0].txt + "."; if (h >= 19 && J.zone === "bleu") dit("soir", "Ce soir, il reste " + x0 + " pour arriver au vert.", [idee]); else if (J.zone === "bleu" && vert("prot")) dit("kcal", "Tes protéines sont bonnes. Il manque " + x0 + " pour construire.", [idee]); else if (!M.some(x => x.cle === "seance")) dit("reste", "Il reste " + x0 + " pour arriver au vert.", [J.zone === "orange" && idee]); }
  if (hier && hier.zone === "jaune" && J.zone !== "jaune" && J.zone !== "vert" && !alerte) dit("hier", "Hier : surplus de ~" + k10(hier.ecart) + " kcal. Un seul jour ne change presque rien. Aujourd'hui, vise le bas du vert (+" + J.O.bas + " kcal).", ["Petit changement : " + muscleMoins(S.favs) + ".", "Garde les protéines, les lipides et la musculation."]);
  if (!J.vide && J.flou && !M.some(x => x.cle === "flou")) dit("flou", "Des repas ne sont pas notés : résultat approximatif (~).");
  return M; }
/* les 7 jours finis avant aujourd'hui (hier d'abord), sans les jours où rien n'est noté */
function muscleAvant(base, sante, now, o) { const midi = new Date(now).setHours(12, 0, 0, 0), l = []; for (let k = 1; k <= 7; k++) { const J = muscleJour(base, sante, isoJour(midi - k * 864e5), now, o); if (J.pret && J.feux && !(J.vide && J.C.bas.k < 30)) l.push(J); } return l; }
function muscleEtat(base, sante, maintenant) { const now = maintenant || Date.now(), o = { L: lignesHistorique(base), F: muscuFaites(base, now - 10 * 864e5) }, J = muscleJour(base, sante, null, now, o); if (!J.feux) return { J, messages: [], now }; const avant = muscleAvant(base, sante, now, o), fatigue = fatigueBilan(base, sante, now); return { J, avant, fatigue, now, messages: muscleMessages(base, sante, J, avant, now, fatigue) }; }
/* force : chaque exercice des 7 derniers jours face aux 6 semaines d'avant, avec les règles du podium (force estimée, sinon meilleure série ; jamais une série de jeu) */
function muscleForce(base, now) { const H = [], lim = now - 7 * 864e5, haut = [], bas = [], egal = []; exosCatalogue(base).forEach(x => { if (x.etir || !x.tags || /^[ée]chauffement/i.test(x.nom)) return; const F = exoFois(base, x.nom).filter(f => f.t > now - 49 * 864e5 && f.t <= now), val = (l, kgs) => Math.max(0, ...[].concat(...l.map(f => f.reps.map((n, i) => { const c = (f.e.chargeType || "kg") === "kg" && f.e.charges && f.e.charges[i] > 0 ? f.e.charges[i] : 0; return f.jeu[i] || (kgs ? !c || n > 15 : false) ? 0 : kgs ? c * (n === 1 ? 1 : 1 + n / 30) : n; })))), A = F.filter(f => f.t > lim), B = F.filter(f => f.t <= lim); if (!A.length || !B.length) return;
    const kgs = val(A, true) > 0 && val(B, true) > 0, a = val(A, kgs), b = val(B, kgs); if (!a || !b) return; const u = kgs ? " kg" : A.some(f => f.e.reglage && f.e.reglage.comptage === "duree") ? " s" : " rép."; H.push(1); (a > b * 1.005 ? haut : a < b * 0.97 ? bas : egal).push({ nom: x.nom, txt: x.nom + " " + Math.round(b) + " → " + Math.round(a) + u }); });
  return { n: H.length, haut, bas, egal, etat: !H.length ? null : haut.length && haut.length >= bas.length ? "hausse" : "stable" }; }
/* 📅 bilan de la semaine : les 7 jours finis */
function muscleSemaine(base, sante, maintenant) { const now = maintenant || Date.now(), S = sante || {}, o = { L: lignesHistorique(base), F: muscuFaites(base, now - 11 * 864e5) }, jours = muscleAvant(base, S, now, o), surs = jours.filter(x => !x.flou), moy = (f) => surs.length ? Math.round(surs.reduce((a, x) => a + f(x), 0) / surs.length) : null;
  const feux = MUSCLE_FEUX.map(([k, nom]) => { const l = jours.filter(x => muscleFeu(x, k) != null && (!x.flou || k === "muscu" || k === "nuit")); return { k, nom, n: l.filter(x => muscleFeu(x, k) === 0).length, sur: l.length }; }), P = calPoids(S, now), g = P.ok ? Math.round(P.ecart * 1000 / 10) * 10 : null, poids = !P.ok ? null : P.ecart > 0.1 ? "hausse" : P.ecart < -0.1 ? "baisse" : "stable", force = muscleForce(base, now), fatigue = fatigueBilan(base, S, now), alerte = muscleAlerte(jours, S, now), f = force.etat;
  const conseil = fatigue.niv === 2 ? "Repos d'abord." : alerte ? MUSCLE_ALERTE : !poids ? "Pèse-toi 3 fois cette semaine, le matin : sans ça, je ne peux pas juger." : poids === "baisse" ? "Ajoute ~300 kcal par jour." : poids === "hausse" ? (f === "hausse" ? (g > 400 ? "Bon chemin, mais le poids monte vite. Surveille la semaine prochaine." : "Bon chemin. Ne change rien.") : f ? "Travaille plus la force ou baisse de ~150 kcal par jour." : "Fais de la musculation : sans elle, une partie du poids sera du gras.") : f === "hausse" ? "Tu progresses. Ajoute ~150 kcal par jour." : "Ajoute ~150 kcal par jour.";
  const titre = fatigue.niv === 2 ? "Fatigue haute." : (poids ? "Poids " + (poids === "stable" ? "stable" : "en " + poids) : "Poids : pas assez de pesées") + ", " + (f ? "force " + (f === "stable" ? "stable" : "en hausse") : "force : pas de séance à comparer") + ".";
  return { now, jours, surs: surs.length, mange: moy(x => x.mange.k), dep: moy(x => x.dep), ecart: moy(x => x.ecart), lip: surs.filter(x => x.lip.ok).length, feux, P, g, poids, poidsTxt: P.ok ? (g > 0 ? "+" : g < 0 ? "−" : "") + Math.abs(g) + " g en 1 semaine (objectif : +150 à +300 g)" : "pas assez de pesées (" + P.n[0] + " cette semaine, " + P.n[1] + " la semaine d'avant ; il en faut 3 et 3)", force, forceTxt: !f ? "pas d'exercice à comparer avec les 6 semaines d'avant" : force.haut.length ? "en hausse : " + force.haut.slice(0, 3).map(x => x.txt).join(" ; ") : "stable sur " + pl(force.n, "exercice"), fatigue, alerte, titre, conseil, O: muscleOpt(base) }; }
function muscleJourTxt(E) { const J = E.J; if (!J.pret) return []; if (!J.feux) return ["💪 PRISE DE MUSCLE : il manque " + J.manque.join(", ") + " (📒 Carnet, « Mon profil pour le calcul »)."]; const t = J.flou ? "~" : "";
  return ["💪 PRISE DE MUSCLE — " + jourTxt(J.d) + (J.auj ? " à " + heure(E.now) : ""), "Mangé : " + t + k10(J.mange.k) + " kcal · Dépense : ~" + k10(J.dep) + " kcal · Écart : " + sgk(J.ecart) + " " + MUSCLE_ZONES[J.zone], "Zones : vert de +" + J.O.bas + " à +" + J.O.haut + " kcal. Le sport pas encore fait n'est pas compté.", "Feu | | "].concat(J.feux.map(x => x.nom + " | " + x.feu + " | " + x.txt), "Lipides | " + (J.lip.ok ? "🟢" : "🔴") + " | " + muscleLipTxt(J), E.messages.map(m => "👉 " + [m.txt].concat(m.plus).join(" "))); }
const muscleLipTxt = (J) => (J.flou ? "~" : "") + J.lip.g + " g" + (J.lip.ok ? "" : " : trop bas, au moins " + J.lip.min + " g");
function muscleSemaineTxt(W) { const T = ["💪 SEMAINE MUSCLE — 7 jours finis, avant le " + jourTxt(isoJour(W.now)), W.titre + " 👉 " + W.conseil, "", "Jour | Mangé | Dépense | Écart | " + MUSCLE_FEUX.map(x => x[1]).join(" | ")]; W.jours.slice().reverse().forEach(x => T.push([jourTxt(x.d), (x.flou ? "~" : "") + k10(x.mange.k), "~" + k10(x.dep), sgk(x.ecart) + " " + MUSCLE_ZONES[x.zone]].concat(x.feux.map(y => y.feu)).join(" | ")));
  if (!W.jours.length) T.push("Aucun jour noté."); T.push("", W.ecart == null ? "Moyenne : pas de jour avec tous les repas notés" : "Moyenne par jour (" + pl(W.surs, "jour complet", "jours complets") + ") : mangé " + k10(W.mange) + ", dépense ~" + k10(W.dep) + ", écart " + sgk(W.ecart) + " kcal"); T.push("Jours verts : " + W.feux.map(x => x.nom + " " + x.n + "/" + x.sur).join(" · ") + " · Lipides " + W.lip + "/" + W.surs, "⚖️ Poids : " + W.poidsTxt, "🏋️ Force : " + W.forceTxt, "🔋 " + W.fatigue.txt); return T; }
function reservesBilan(base, sante, maintenant) { const now = maintenant || Date.now(), poids = poidsActuel(sante, now); return reservesCalc({ now, poids, vit: sucreOpt(base), repas: repasComplets(base, sante), seances: seancesPourReserves(base, now, poids, ageDe(sante)) }); }
/* cru-cuit:debut — copie identique dans activite/noyau.js et activite/carnet/index.html (égalité testée) */
  /* x = poids cuit ÷ poids cru. Riz : 87 g cru = 200 g cuit ; pâtes et lentilles : table Ciqual. */
  var CRU_CUIT = [{ re: /\briz\b/, non: /lait|galette|souffl|farine|cantonais|vinaigre|gateau|creme/, x: 200 / 87 }, { re: /\bpates?\b|spaghetti|macaroni|coquillette|penne|tagliatelle|nouille|vermicelle/, non: /pate (a|de)\b|farine|bolognaise|carbonara|fromage/, x: 2.2 }, { re: /lentille/, non: /farine|soupe|salade/, x: 2.6 }];
  /* { etat: "CRU", "CUIT" ou "" (inconnu), x } ; null = pas concerné. k100 = kcal pour 100 g, si le nom ne dit rien. */
  function ccInfo(nom, unite, k100) { if (unite !== "g") return null; var n = String(nom || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), i, c;
    for (i = 0; i < CRU_CUIT.length; i++) { c = CRU_CUIT[i]; if (c.re.test(n) && !c.non.test(n)) return { x: c.x, etat: /\bcuite?s?\b/.test(n) ? "CUIT" : /\bcrue?s?\b|\bsec(he)?s?\b/.test(n) ? "CRU" : k100 >= 250 ? "CRU" : k100 >= 70 && k100 <= 210 ? "CUIT" : "" }; } return null; }
  function ccConvertir(q, de, vers, x) { return de === vers ? q : Math.round(vers === "CUIT" ? q * x : q / x); }
  function ccDemander(info, q, habitude) { return !!(info && info.etat && habitude > 0 && q >= 2 * habitude); }
  /* cru-cuit:fin */
/* ⛽ le sucre brûlé par le sport sur 24 h est-il remplacé ? On compare ce qui est mangé au besoin en glucides du bilan des calories (sport compris), sur les mêmes 24 h. */
function sucreRemplace(base, sante, now, brule, mange) { const S = sante || {}, d = isoJour(now - 12 * 3600e3), L = lignesHistorique(base).filter(x => !x.doublon && x.act !== "vfc" && x.t > now - 864e5 && x.t <= now), C = calBesoin(base, S, d, L, now), b = C.besoin && C.besoin.g; if (!b) return { brule, mange, besoin: null, manque: null, quoi: C.manque, etat: "" };
  const m = Math.max(0, b - mange), etat = m <= b * 0.05 ? "✅" : m < brule ? "🟠" : "🔴"; return { brule, mange, besoin: b, manque: m, quoi: [], etat }; }
function sucreRemplaceTxt(x, flou) { const t = (flou ? "~" : ""), a = (x.brule ? "Sport 24 h : ~" + x.brule + " g brûlés. " : "Pas de sport sur 24 h. ") + "Mangé : " + t + x.mange + " g. "; if (x.besoin == null) return a + "Besoin pas calculé : il manque " + x.quoi.join(", ") + " (📒 Carnet, « Mon profil »).";
  const fin = x.etat === "✅" ? (x.brule ? "✅ Remplacé." : "✅ Assez.") : (x.etat === "🟠" ? "🟠 Remplacé en partie" : x.brule ? "🔴 Pas remplacé" : "🔴 Pas assez") + " : il manque ~" + x.manque + " g."; return a + "Besoin : " + x.besoin + " g. " + fin; }
/* la nuit d'avant le jour d : durée en minutes (notée à la main, sinon la montre) et note ; null = pas de donnée */
function nuitDu(base, sante, d) { const nu = nuits(sante).find(x => x.date === d), mo = nuitsMontre(base).find(x => x.date === d && x.dormi != null); return { du: nu && nu.duree != null ? nu.duree : mo ? mo.dormi : null, q: nu && nu.qualite != null ? nu.qualite : null }; }
/* 🔋 Fatigue, séparée du sucre : VFC et FC du réveil, charge des 24 h et des 7 jours, sommeil. Une donnée absente est dite, jamais inventée. */
function fatigueBilan(base, sante, now) { const TB = tableauBord(base, sante, now), M = TB.matin, auj = isoJour(now), L = [], c24 = Math.round(lignesHistorique(base).filter(x => x.t > now - 864e5 && x.t <= now).reduce((a, x) => a + chargeLigne(x), 0)), feu = (n) => ["🟢", "🟠", "🔴"][n], V = M.vfc, assez = lignesHistorique(base).some(x => x.t < now - 21 * 864e5 && x.t > now - 60 * 864e5) && TB.fond > 0;   // il faut 3 semaines de séances pour parler d'habitude
  L.push(V && M.niv != null ? { k: "vfc", nom: "VFC et FC du réveil", n: M.niv, txt: M.pourquoi + (V.feu ? ", FC " + V.fc + (V.fcMoy != null ? " (habitude " + V.fcMoy + ")" : "") : "") } : { k: "vfc", nom: "VFC et FC du réveil", n: null, txt: V ? "test fait, mais pas assez de matins pour comparer" : "pas de test ce matin" });
  const hab = Math.round(TB.fond / 7); L.push(assez ? { k: "c24", nom: "Charge des 24 h", n: TB.recup < 50 ? 2 : TB.recup < 75 ? 1 : 0, txt: c24 + " (habitude : ~" + hab + " par jour)" } : { k: "c24", nom: "Charge des 24 h", n: null, txt: "pas assez de semaines enregistrées" });
  L.push(assez && TB.rapport != null ? { k: "c7", nom: "Charge des 7 jours", n: TB.fatigue < 100 ? 0 : TB.rapport > 1.5 ? 2 : TB.rapport > 1.3 ? 1 : 0, txt: Math.round(TB.fatigue) + " (habitude : ~" + TB.fond + " par semaine)" } : { k: "c7", nom: "Charge des 7 jours", n: null, txt: "pas assez de semaines enregistrées" });
  const { du, q } = nuitDu(base, sante, auj);
  L.push(du != null || q != null ? { k: "nuit", nom: "Sommeil", n: Math.max(du == null ? 0 : du < 300 ? 2 : du < 420 ? 1 : 0, q == null ? 0 : q <= 3 ? 1 : 0), txt: [du != null ? hm(du * 60) : "", q != null ? "note " + q + "/10" : ""].filter(Boolean).join(", ") } : { k: "nuit", nom: "Sommeil", n: null, txt: "nuit pas notée" });
  L.forEach(x => { x.feu = x.n == null ? "⚪" : feu(x.n); }); const su = L.filter(x => x.n != null), som = su.reduce((a, x) => a + x.n, 0), pire = Math.max(0, ...su.map(x => x.n)), niv = su.length < 2 ? null : pire === 2 || som >= 3 ? 2 : som ? 1 : 0, abs = L.filter(x => x.n == null).map(x => x.nom);
  return { niv, feu: niv == null ? "⚪" : feu(niv), lignes: L, absents: abs, txt: niv == null ? "Fatigue : pas assez de données." : (niv === 2 ? "Fatigue haute : repos ou séance très facile." : niv === 1 ? "Fatigue moyenne : séance sans forcer." : abs.length ? "Fatigue basse." : "Fatigue basse : tu peux faire une séance dure.") + (abs.length ? " Il manque : " + abs.join(", ") + "." : "") }; }
/* précision de l'estimation, avec la raison */
function reservesPrecision(base, sante, now, R, seances, trous, repas, W) { const f = [], m = [], jj = [isoJour(now - 864e5), isoJour(now)], S = sante || {}; if (!R.fiable) f.push("repas pas assez notés sur 48 h"); if (trous.length >= 2) f.push(trous.length + " longs trous sans repas noté"); else if (trous.length) m.push("un long trou sans repas noté"); if (repas.some(r => r.moyen)) m.push("un repas oublié remplacé par ta moyenne");
  const inc = joursIncomplets(base); if (jj.some(d => inc.has(d)) && !repas.some(r => r.moyen)) m.push("repas pas tous notés");
  const pa = seances.filter(s => s.D && s.D.partiel && s.sucre >= 10), tot = seances.reduce((a, s) => a + s.sucre, 0); if (pa.length) (pa.filter(s => !s.D.parSerie && s.D.mesure < s.D.total / 2).reduce((a, s) => a + s.sucre, 0) > Math.max(60, tot / 2) ? f : m).push(pa.map(s => actNom(s.act) + " " + heure(s.debut) + " : " + cardioTxt(s.D)).join(" ; "));
  const T = jj.filter(d => { const t = travailJour(base, d, (S.jours || []).find(x => x.date === d), false); return t.oui && t.choisi && !seances.some(s => calTravail(s.act) && isoJour(s.debut) === d); }); if (T.length) m.push("chantier sans la ceinture, pas compté"); if (!W.ok) m.push(W.src);
  const niv = f.length ? "faible" : m.length ? "moyenne" : "bonne"; return { niv, raisons: f.concat(m), txt: "Précision " + niv + " : " + (f.concat(m).join(" ; ") || "repas, cardio et poids bien notés") + "." }; }
/* ⛽ essai 91 : le pourquoi des réserves — ce qui a rempli, ce qui a vidé, points bons / à corriger, quoi manger selon le temps avant de partir */
function reservesDetail(base, sante, maintenant, act) { const now = maintenant || Date.now(), W = poidsUtilise(sante, now), poids = W.kg, pese = W.n > 0, vit = sucreOpt(base), t0 = now - 48 * 3600e3, seances = seancesPourReserves(base, now, poids, ageDe(sante)), tous = repasComplets(base, sante).filter(r => r.ts > t0 && r.ts <= now).sort((a, b) => a.ts - b.ts), R = reservesCalc({ now, poids, vit, repas: repasComplets(base, sante), seances });
  const repas = []; tous.filter(r => r.g > 0).forEach(r => { const d = repas[repas.length - 1]; if (d && r.ts - d.fin <= 45 * 60000) { d.g += r.g; d.fin = r.ts; d.moyen = d.moyen || !!r.moyen; } else repas.push({ ts: r.ts, fin: r.ts, g: r.g, moyen: !!r.moyen }); }); repas.forEach(r => { r.g = Math.round(r.g); });
  const sp = seances.filter(s => s.fin > t0 && s.sucre >= 1).map(s => ({ ts: s.debut, sec: Math.round((s.fin - s.debut) / 1000), act: s.act, g: Math.round(s.sucre), partiel: s.D.partiel, cardio: s.D.partiel ? cardioTxt(s.D) : "" })).sort((a, b) => a.ts - b.ts);
  /* trous de plus de 6 h dans la journée (entre 6 h et 20 h) : repas oublié dans le carnet, ou vraiment rien mangé */
  const trous = []; for (let k = 2; k >= 0; k--) { const j = isoJour(now - k * 864e5), y = j.split("-").map(Number), de = Math.max(t0, reunion(y[0], y[1], y[2], 6, 0)), a = Math.min(now, reunion(y[0], y[1], y[2], 20, 0)); if (a - de < 6 * 3600e3) continue; let p = de;
    repas.filter(r => r.ts >= de && r.ts <= a).map(r => [r.ts, r.fin]).concat([[a, a]]).forEach(([d, f]) => { if (d - p > 6 * 3600e3) trous.push({ de: p, a: d }); p = Math.max(p, f); }); }
  const g24 = repas.filter(r => r.ts > now - 24 * 3600e3).reduce((a, r) => a + r.g, 0), der = repas[repas.length - 1], depuis = der ? (now - der.fin) / 60000 : null, h = (min) => dureeCourte(Math.round(min) * 60), bon = [], mauvais = [];
  (R.pctM >= 75 ? bon : mauvais).push(R.pctM >= 75 ? "Muscles bien remplis (" + R.pctM + " %)." : R.pctM >= 50 ? "Muscles à moitié pleins (" + R.pctM + " %) : ça se recharge sur 1 à 2 jours de repas." : "Muscles bas (" + R.pctM + " %) : il faut 1 à 2 jours de repas riches en glucides.");
  (R.pctF >= 50 ? bon : mauvais).push(R.pctF >= 50 ? "Foie correct (" + R.pctF + " %)." : "Foie bas (" + R.pctF + " %) : un fruit, du pain ou du miel le remonte en quelques heures.");
  const flou = !R.fiable || trous.length > 0 || repas.some(r => r.moyen), X = sucreRemplace(base, sante, now, sp.filter(s => s.ts > now - 864e5).reduce((a, s) => a + s.g, 0), g24), xt = sucreRemplaceTxt(X, flou); if (X.etat) (X.etat === "✅" ? bon : mauvais).push(xt + (X.etat !== "✅" && flou ? " Ou des repas ne sont pas notés." : "")); else mauvais.push(xt + (flou ? " Des repas ne sont peut-être pas notés." : ""));
  if (depuis == null) mauvais.push("Aucun repas noté sur 48 h."); else if (depuis > 240) mauvais.push("Dernière prise de glucides notée il y a " + h(depuis) + " : le foie se vide."); else bon.push("Dernière prise de glucides notée il y a " + h(Math.max(1, depuis)) + ".");
  const a = act || "footing", duree = sortieDureeDefaut(base, a), P = fcProfil(base), besoin = sucreSeance(duree * 60, Math.round(SORTIE_INT.moyen * P.max), P, poids, a);
  const quoi = [[45, "Moins d'1 h"], [90, "1 h à 2 h 30"], [180, "Plus de 2 h 30"]].map(([min, txt]) => { const s = { t: now + min * 60000, act: a, duree, intensite: "moyen" }, C = sortieConseil(reservesCalc({ now, poids, vit, repas: repasComplets(base, sante), seances, jusqua: s.t }), s, besoin, min); return { txt, g: C.glucides, ex: C.glucides ? exemplesGlucides(C.glucides, min) : min >= 150 ? "repas habituel" : "rien à ajouter", option: C.niveau === "ok" && C.glucides > 0 && min < 150 }; });
  const niveau = R.pct >= 75 ? "ok" : R.pct >= 50 ? "moyen" : "bas", verdict = niveau === "ok" ? "Sucre : bon." : niveau === "moyen" ? "Sucre : moyen. Mange un peu avant une séance longue." : "Sucre : bas. Mange avant de partir.";
  const fatigue = fatigueBilan(base, sante, now), precision = reservesPrecision(base, sante, now, R, seances.filter(s => s.fin > t0), trous, repas, W);
  return { R, now, niveau, verdict, fatigue, precision, sport: X, flou, W, vit, pendant: PENDANT, rang: pendantRang(duree), bon, mauvais, repas, seances: sp, trous, quoi, act: a, duree, poids, pese }; }
function reservesQuand(ts) { return jourTxt(isoJour(ts)) + " " + heure(ts); }
function reservesDetailTxt(D) { const R = D.R, T = ["⛽ RÉSERVES DE SUCRE — " + dateHeure(D.now), "Estimation, pas une mesure · " + D.precision.txt, "Poids utilisé : " + D.W.txt, "⛽ " + D.verdict, "🔋 " + D.fatigue.txt, "En digestion : ~" + R.digestion + " g", "", "Réserve | Grammes | Plein | %", "Muscles | " + R.muscle + " | " + R.mMax + " | " + R.pctM, "Foie | " + R.foie + " | " + R.fMax + " | " + R.pctF, "Total | " + (R.muscle + R.foie) + " | " + (R.mMax + R.fMax) + " | " + R.pct, ""];
  D.bon.forEach(x => T.push("✅ " + x)); D.mauvais.forEach(x => T.push("⚠️ " + x));
  T.push("", "Ce qui a rempli (48 h) : ~" + R.flux.range + " g rangés (le reste a servi tout de suite ou digère encore) · muscles " + D.vit.muscle + " g/h au plus, " + D.vit.effort + " g/h dans les 2 h après un effort", "Quand | Glucides"); D.repas.forEach(r => T.push(reservesQuand(r.ts) + (r.moyen ? " (journée habituelle)" : "") + " | " + r.g + " g")); if (!D.repas.length) T.push("aucun repas noté | ");
  T.push("", "Ce qui a vidé (48 h)", "Quoi | Sucre", "Nuits et heures sans manger (foie) | ~" + R.flux.jeune + " g"); D.seances.forEach(s => T.push(actNom(s.act) + " " + reservesQuand(s.ts) + " (" + dureeCourte(s.sec) + ") | ~" + s.g + " g" + (s.cardio ? " (" + s.cardio + ")" : "")));
  T.push("", "🔋 Fatigue | | "); D.fatigue.lignes.forEach(x => T.push(x.nom + " | " + x.feu + " | " + x.txt));
  T.push("", "AVANT · Si je pars dans (" + actNom(D.act) + ", " + dureeCourte(D.duree * 60) + ", moyen) | Glucides | Exemple"); D.quoi.forEach(q => T.push(q.txt + " | " + (q.g ? "~" + q.g + " g" + (q.option ? " (facultatif)" : "") : "0") + " | " + q.ex)); T.push("", "PENDANT · Durée de la séance | Par heure"); D.pendant.forEach(x => T.push(x.join(" | ")));
  T.push("", R.fiable ? (D.trous.length ? "Repas : notés, mais avec des trous." : "Repas : assez notés.") : "Repas pas assez notés : estimation fragile."); D.trous.forEach(t => T.push("Rien de noté le " + reservesQuand(t.de) + " → " + heure(t.a) + " : oubli ou pas mangé ?")); T.push("Chantier compté seulement s'il est enregistré avec la ceinture."); return T.join("\n"); }
/* 🎙️ sortie dictée (Java) : act = texte entendu (« velo », « home trainer »…) → identifiant d'activité */
function actDepuisTexte(base, t) { const n = String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[-']/g, " ");
  const syn = [[/\bsalon\b/, "salon"], [/home ?trainer|hometrainer|trainer|kickr/, "ht"], [/\b(velo|vtt|bicyclette)\b/, "velo"], [/\b(course|footing|courir|jogging|running)\b/, "footing"], [/\btennis\b/, "tennis"], [/\b(muscu|musculation|renfo|renforcement)\b/, "muscu"], [/\bpompes?\b/, "pompes"], [/\b(marche|balade|randonnee|rando)\b/, "marche"]];
  for (const [re, a] of syn) if (re.test(n)) return a;
  const perso = toutesActs(base).find(a => { const nom = actInfo(a).nom.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); return nom.length >= 3 && n.indexOf(nom) >= 0; }); return perso || null; }

/* ===== 📈 essai 78 : courbe de puissance, FTP estimée, dérive cardiaque, efficacité (données déjà enregistrées) =====
   - Meilleure puissance moyenne sur 5 s, 1 min, 5 min, 20 min, 1 h, sur toutes les séances home-trainer (watts du KICKR, seconde par seconde).
   - FTP estimée = 95 % du meilleur 20 min (ou le meilleur 1 h s'il est plus haut) ; sans 20 min : 80 % du meilleur 5 min, marquée « approximative ».
   - Dérive cardiaque (découplage) : après 10 min d'échauffement, watts ÷ FC de la 1re moitié comparé à la 2e moitié. < 5 % = endurance de base solide.
     Fiable seulement si l'effort est régulier (watts des deux moitiés à ± 10 %) et assez long (20 min après l'échauffement).
   - Efficacité = watts moyens ÷ FC moyenne (home-trainer), mètres par minute ÷ FC moyenne (footing) : à effort comparable, elle monte quand on progresse. */
const PUISS_DUREES = [[5, "5 s"], [60, "1 min"], [300, "5 min"], [1200, "20 min"], [3600, "1 h"]];
function veloSecondes(R) { const L = (R && R.velo && R.velo.l) || []; if (!L.length) return []; const n = Math.min(6 * 3600, (L[L.length - 1][0] || 0) + 1), w = new Array(Math.max(0, n)).fill(null);
  L.forEach(x => { if (x[0] >= 0 && x[0] < n && x[1] >= 0) w[x[0]] = x[1]; }); return w; }
function meilleurMoyen(w, d) { if (!w || w.length < d) return null; let s = 0, vides = 0, best = null;
  for (let i = 0; i < w.length; i++) { s += w[i] || 0; if (w[i] == null) vides++; if (i >= d) { s -= w[i - d] || 0; if (w[i - d] == null) vides--; } if (i >= d - 1 && vides <= d * 0.1) { const m = s / d; if (best == null || m > best) best = m; } }
  return best == null ? null : Math.round(best); }
function seancesVelo(base) { return lignesHistorique(base).filter(x => { const R = x.ref && x.ref.n && x.ref.n.h10rec; return R && R.velo && (R.velo.l || []).length > 30; }).map(x => ({ ligne: x, R: x.ref.n.h10rec })); }
function puissanceCourbe(base, depuis) { const D = PUISS_DUREES.map(([d, nom]) => ({ d, nom, w: null, t: null })), lim = depuis || 0;
  seancesVelo(base).filter(o => o.ligne.t >= lim).forEach(o => { const w = veloSecondes(o.R); D.forEach(x => { const m = meilleurMoyen(w, x.d); if (m != null && (x.w == null || m > x.w)) { x.w = m; x.t = o.ligne.t; } }); });
  const b20 = D[3].w, b60 = D[4].w, b5 = D[2].w; let ftp = null, approx = false;
  if (b20 != null) ftp = Math.round(Math.max(0.95 * b20, b60 || 0)); else if (b5 != null) { ftp = Math.round(0.8 * b5); approx = true; }
  return { durees: D, ftp, approx }; }
function fcParSeconde(R) { const f = {}; (R.l || []).forEach(x => { if (x[0] >= 0 && x[1] > 0) f[x[0]] = x[1]; }); return f; }
function deriveVelo(R, echauf) { const w = veloSecondes(R), f = fcParSeconde(R), e = echauf == null ? 600 : echauf, pts = [];
  for (let s = e; s < w.length; s++) { const fc = f[s] != null ? f[s] : f[s - 1] != null ? f[s - 1] : f[s + 1]; if (w[s] != null && fc > 0) pts.push([w[s], fc]); }
  if (pts.length < 20 * 60) return { ok: false, raison: "trop court (20 min après l'échauffement)" };
  const moit = (a) => { const W = a.reduce((x, p) => x + p[0], 0) / a.length, F = a.reduce((x, p) => x + p[1], 0) / a.length; return { w: W, fc: F, ef: W / F }; };
  const h = Math.floor(pts.length / 2), A = moit(pts.slice(0, h)), B = moit(pts.slice(h)), T = moit(pts);
  if (T.w < 40) return { ok: false, raison: "pas assez de watts" };
  const derive = Math.round((A.ef - B.ef) / A.ef * 1000) / 10, regulier = Math.abs(B.w - A.w) / A.w <= 0.1;
  return { ok: true, derive, regulier, ef: Math.round(T.ef * 100) / 100, wMoy: Math.round(T.w), fcMoy: Math.round(T.fc), w1: Math.round(A.w), w2: Math.round(B.w), fc1: Math.round(A.fc), fc2: Math.round(B.fc), min: Math.round(pts.length / 60) }; }
function deriveTxt(D) { if (!D || !D.ok) return "dérive : " + ((D && D.raison) || "–"); const v = String(D.derive).replace(".", ",");
  return "dérive " + (D.derive > 0 ? "+" : "") + v + " %" + (!D.regulier ? " (effort pas régulier : à prendre avec prudence)" : D.derive < 5 ? " (endurance solide)" : D.derive < 8 ? " (correcte)" : " (base d'endurance à renforcer)"); }
/* Footing : efficacité = vitesse (m/min) ÷ FC moyenne */
function efficaciteFooting(x) { const R = x.ref && x.ref.n && x.ref.n.h10rec, g = R && gpsBilan(R), fc = R && R.res && R.res.fcMoy; if (!g || !g.ok || !fc || !(g.temps > 600) || !(g.dist > 1000)) return null;
  return { ef: Math.round(g.dist / (g.temps / 60) / fc * 100) / 100, dist: g.dist, temps: g.temps, fc, allure: g.allure }; }
function enduranceBilan(base, nb) { const n = nb || 8;
  const velo = seancesVelo(base).sort((a, b) => b.ligne.t - a.ligne.t).slice(0, n).map(o => Object.assign({ t: o.ligne.t, duree: o.ligne.duree }, deriveVelo(o.R)));
  const foot = lignesHistorique(base).filter(x => x.act === "footing" && !x.doublon).sort((a, b) => b.t - a.t).map(x => Object.assign({ t: x.t }, efficaciteFooting(x) || {})).filter(x => x.ef).slice(0, n);
  return { courbe: puissanceCourbe(base), courbe6: puissanceCourbe(base, Date.now() - 42 * 864e5), velo, foot }; }
function enduranceTxt(E) { const T = ["📈 PUISSANCE ET ENDURANCE — Journal d'activité", "", "Meilleure puissance (home-trainer) | Toujours | 6 dernières semaines"];
  E.courbe.durees.forEach((x, i) => { const y = E.courbe6.durees[i]; T.push(x.nom + " | " + (x.w != null ? x.w + " W (" + jourTxt(isoJour(x.t)) + ")" : "–") + " | " + (y.w != null ? y.w + " W" : "–")); });
  T.push("FTP estimée : " + (E.courbe.ftp != null ? E.courbe.ftp + " W" + (E.courbe.approx ? " (approximative, sans effort de 20 min)" : "") : "–"));
  if (E.velo.length) { T.push("", "Home-trainer | Durée | Watts moy | FC moy | Watts/battement | Dérive"); E.velo.forEach(v => T.push(jourTxt(isoJour(v.t)) + " | " + dureeCourte(v.duree) + " | " + (v.ok ? v.wMoy + " | " + v.fcMoy + " | " + String(v.ef).replace(".", ",") + " | " + deriveTxt(v).replace("dérive ", "") : "– | – | – | " + v.raison))); }
  if (E.foot.length) { T.push("", "Footing | Distance | Allure | FC moy | Mètres par minute ÷ FC"); E.foot.forEach(f => T.push(jourTxt(isoJour(f.t)) + " | " + kmTxt(f.dist) + " | " + f.allure + " | " + f.fc + " | " + String(f.ef).replace(".", ","))); }
  return T.join("\n"); }

/* ===== 🎯 essai 79 : ralentissement des répétitions → répétitions en réserve (ESTIMATION) =====
   Chaque appui = une répétition : le temps entre deux appuis s'allonge quand le muscle fatigue (comme la vitesse qui baisse).
   ref = moyenne des 3 répétitions les plus rapides parmi les 5 premiers intervalles ; fin = moyenne des 2 derniers (une pause est comptée au plus 3 × ref).
   ralentissement = fin ÷ ref. À l'échec, l'utilisateur ralentit d'environ Rf (1,8 par défaut, appris sur ses séries notées « 🥵 Très difficile »).
   Seuils : 0 en réserve = Rf ; 1 = 75 % du ralentissement final ; 2 = 55 % ; 3 = 38 % ; 4 = 25 %. Au moins 6 répétitions. */
const RIR_PART = [1, 0.75, 0.55, 0.38, 0.25];
function repsRalenti(tl) { const t = (tl || []).map(Number).filter(x => x >= 0); if (t.length < 6) return null; const d = []; for (let i = 1; i < t.length; i++) d.push(Math.max(0.1, t[i] - t[i - 1]));
  const deb = d.slice(0, 5).sort((a, b) => a - b).slice(0, 3), ref = deb.reduce((a, x) => a + x, 0) / deb.length, f = d.slice(-2).map(x => Math.min(x, 3 * ref)), fin = f.reduce((a, x) => a + x, 0) / f.length;
  return { ref: Math.round(ref * 100) / 100, fin: Math.round(fin * 100) / 100, ratio: Math.round(fin / ref * 100) / 100, pct: Math.round((fin / ref - 1) * 100) }; }
function rirDepuisRatio(ratio, Rf) { const R = Math.max(1.3, Math.min(3, Rf || 1.8)); for (let n = 0; n < RIR_PART.length; n++) if (ratio >= 1 + (R - 1) * RIR_PART[n]) return n; return 5; }
function rirTxt(n) { return n >= 5 ? "5 ou plus" : n === 0 ? "0 (échec tout proche)" : String(n); }
/* séries d'un exercice dans l'Historique, découpées comme dans le détail, avec leur difficulté */
function seriesExo(base, exo) { const L = []; base.courses.forEach(c => (c.notes || []).forEach(n => { const e = n.reps || n.pompes; if (!e || !e.tl || !e.tl.length) return; const nom = n.reps ? n.reps.exo : "Pompes"; if (nom !== exo) return;
  const tl = e.tl.slice().sort((x, y) => x - y), cs = e.series || []; let i = 0, sers = []; if (cs.length && cs.reduce((a, x) => a + x, 0) === tl.length) cs.forEach(k => { sers.push(tl.slice(i, i + k)); i += k; }); else return;
  sers.forEach((x, k) => { if (!(e.declares && e.declares[k]) && !estJeu(e, k)) L.push({ t: n.t || c.debut || 0, tl: x, diff: e.diffs ? e.diffs[k] : null }); }); })); return L.sort((a, b) => a.t - b.t); }
/* ralentissement à l'échec appris sur les séries « 🥵 Très difficile » (les 5 dernières) */
function rirCalib(base, exo) { const r = seriesExo(base, exo).filter(x => x.diff === 4).map(x => repsRalenti(x.tl)).filter(x => x && x.ratio > 1.1).slice(-5).map(x => x.ratio).sort((a, b) => a - b);
  return r.length ? { Rf: Math.max(1.3, Math.min(3, r[Math.floor(r.length / 2)])), n: r.length } : { Rf: 1.8, n: 0 }; }
function repsReserve(tl, calib) { const r = repsRalenti(tl); if (!r) return null; const c = calib || { Rf: 1.8, n: 0 }; return Object.assign(r, { rir: rirDepuisRatio(r.ratio, c.Rf), appris: c.n > 0 }); }

/* ===== 🌬️ essai 80 : fréquence respiratoire (ESTIMATION) lue dans les battements =====
   Le cœur accélère un peu quand on inspire et ralentit quand on expire : les intervalles RR « ondulent » au rythme de la respiration.
   On rééchantillonne les RR à 4 par seconde, on enlève la tendance, puis on cherche l'ondulation la plus forte entre fmin et fmax (Hz). */
function respiration(L, de, a, fmin, fmax) { const P = (L || []).filter(x => x[0] >= de && x[0] <= a && x[1] > 250 && x[1] < 2000); if (P.length < 40) return null;
  const t0 = P[0][0], t1 = P[P.length - 1][0]; if (t1 - t0 < 50) return null; const v = []; let j = 0;
  for (let t = t0; t <= t1; t += 0.25) { while (j + 1 < P.length && P[j + 1][0] < t) j++; const p = P[j], q = P[Math.min(j + 1, P.length - 1)]; v.push(q[0] > p[0] ? p[1] + (q[1] - p[1]) * (t - p[0]) / (q[0] - p[0]) : p[1]); }
  const n = v.length, k = 20, lisse = v.map((_, i) => { let s = 0, c = 0; for (let m = Math.max(0, i - k); m <= Math.min(n - 1, i + k); m++) { s += v[m]; c++; } return s / c; });
  const y = v.map((x, i) => (x - lisse[i]) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))));
  let best = 0, bf = 0, tot = 0; for (let f = fmin || 0.1; f <= (fmax || 0.6) + 1e-9; f += 0.005) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const ang = 2 * Math.PI * f * i * 0.25; re += y[i] * Math.cos(ang); im += y[i] * Math.sin(ang); } const pw = re * re + im * im; tot += pw; if (pw > best) { best = pw; bf = f; } }
  if (!tot) return null; const conf = Math.round(best / tot * 1000) / 1000; return { br: Math.round(bf * 60), conf }; }
/* pendant une séance : une estimation toutes les 2 minutes (6 à 60 par minute), gardée seulement si l'ondulation est nette */
function respirationSeance(R) { const L = rrListe(R); if (L.length < 100) return []; const ok = rrArtefacts(L), P = L.filter((x, i) => ok[i]), fin = P.length ? P[P.length - 1][0] : 0, out = [];
  for (let d = 0; d + 120 <= fin + 1; d += 120) { const r = respiration(P, d, d + 120, 0.1, 1); out.push(r && r.conf >= 0.04 ? Object.assign({ min: d / 60 }, r) : { min: d / 60, br: null }); } return out; }
/* ===== ❤️ récupération après chaque effort : FC perdue en 1 minute après un pic (≥ 80 % de la FC max, pics séparés d'au moins 2 min) ===== */
function recupEfforts(R, P) { const f = {}; (R.l || []).forEach(x => { if (x[0] >= 0 && x[1] > 0) f[x[0]] = x[1]; }); const ks = Object.keys(f).map(Number).sort((a, b) => a - b); if (ks.length < 300) return [];
  const max = (P && P.max) || 185, fcA = (t) => { for (let d = 0; d <= 3; d++) { if (f[t + d] != null) return f[t + d]; if (f[t - d] != null) return f[t - d]; } return null; }, out = []; let der = -1e9;
  for (const t of ks) { const v = f[t]; if (v < 0.8 * max || t - der < 120) continue; let estPic = true; for (let d = -30; d <= 30 && estPic; d++) { const w = f[t + d]; if (w != null && (w > v || (w === v && d < 0))) estPic = false; }
    if (!estPic) continue; const apres = fcA(t + 60); if (apres == null || v - apres < 8) continue; out.push({ t, pic: v, apres, chute: v - apres }); der = t; }
  return out; }
function recupTxt(R, P) { const E = recupEfforts(R, P); if (!E.length) return []; const m = (l) => Math.round(l.reduce((a, x) => a + x.chute, 0) / l.length), moy = m(E), L = R.l || [], mi = L.length ? L[L.length - 1][0] / 2 : 0, A = E.filter(x => x.t < mi), B = E.filter(x => x.t >= mi);
  const moities = A.length >= 2 && B.length >= 2 ? " · 1re moitié −" + m(A) + " (" + A.length + " efforts) · 2e moitié −" + m(B) + " (" + B.length + " efforts)" : "";
  return ["", "❤️ Récupération après chaque effort (FC perdue en 1 min) : moyenne −" + moy + moities + " · " + E.map((x, i) => (i + 1) + ") " + Math.floor(x.t / 60) + "e min " + x.pic + " → −" + x.chute).join(" · ") + " (plus la chute est grande, meilleur est le cardio ; au-dessus de 20, c'est bien)"]; }
/* 12/12/2026 : retirée là où elle ne marche pas (tennis, chantier/Vrd : 6-9 par minute à 150 de FC, impossible). Gardée pour les efforts continus. */
const RESP_ACTS = ["footing", "salon", "velo", "ht"];
function respTxt(R, act) { act = act || (R && R.act); if (act && !RESP_ACTS.includes(act)) return []; const l = respirationSeance(R).filter(x => x.br); if (l.length < 2) return []; return ["🌬️ Respiration estimée (toutes les 2 min, expérimental) : " + l.map(x => Math.round(x.min) + "e min " + x.br).join(" · ") + " par minute"]; }

/* ===== 🚲 Home-trainer (1.14) : R.velo = {pMoy, pMax, cadMoy, vitMoy, dist, kj, l: [[s, W, cadence, vitesse×10, mode, consigne×10]]} ===== */
const VELO_MODES = ["libre", "ERG", "pente", "résistance", "VTT"];
/* code du rapport de Mon VTT : 302106 = 30×21 vitesse 6 (essai 42) ; ancien format 3021 = 30×21 */
function vttCodeTxt(c) { return c >= 10000 ? " V" + (c % 100) + " · " + Math.floor(c / 10000) + "×" + (Math.floor(c / 100) % 100) : " " + Math.floor(c / 100) + "×" + (c % 100); }
function veloResume(V) { const t = []; if (V.pMoy != null) t.push("⚡ " + V.pMoy + " W moy · max " + V.pMax); if (V.cadMoy != null) t.push(V.cadMoy + " tr/min"); if (V.dist) t.push(kmTxt(V.dist)); if (V.kj) t.push(V.kj + " kJ"); return t.length ? t : ["home-trainer : aucune mesure"]; }
/* tableau par tranches de 5 minutes (watts, cadence, vitesse, cardio, mode le plus utilisé) */
function veloTranches(R, pas) { const V = R.velo, L = (V && V.l) || [], fc = {}, T = []; pas = pas || 300; (R.l || []).forEach(x => { if (x[1] > 0) fc[x[0]] = x[1]; });
  for (let d = 0; d <= (L.length ? L[L.length - 1][0] : -1); d += pas) { const q = L.filter(x => x[0] >= d && x[0] < d + pas); if (!q.length) continue; const w = q.filter(x => x[1] >= 0).map(x => x[1]), c = q.filter(x => x[2] > 0).map(x => x[2]), v = q.filter(x => x[3] >= 0).map(x => x[3] / 10), f = q.map(x => fc[x[0]]).filter(Boolean), modes = {};
    q.forEach(x => { const k = x[4] ? VELO_MODES[x[4]] + (x[4] === 1 ? " " + Math.round(x[5] / 10) + " W" : x[4] === 2 ? " " + (x[5] / 10).toLocaleString("fr-FR") + " %" : x[4] === 4 ? vttCodeTxt(Math.round(x[5] / 10)) : " " + Math.round(x[5] / 10) + " %") : "libre"; modes[k] = (modes[k] || 0) + 1; });
    const moy = (a) => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null; T.push({ debut: d, sec: q.length, w: moy(w), wMax: w.length ? Math.max(...w) : null, cad: moy(c), vit: v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length * 10) / 10 : null, fc: moy(f), mode: Object.keys(modes).sort((a, b) => modes[b] - modes[a])[0] }); }
  return T; }
function lignesVelo(R) { const V = R.velo; if (!V) return []; const w0 = veloSecondes(R), D0 = deriveVelo(R), T = ["", "HOME-TRAINER : " + veloResume(V).join(" · ") + (V.vitMoy != null ? " · " + String(V.vitMoy).replace(".", ",") + " km/h moy" : ""), "Meilleurs : " + PUISS_DUREES.map(([d, nom]) => { const m = meilleurMoyen(w0, d); return m != null ? nom + " " + m + " W" : null; }).filter(Boolean).join(" · ") + " · " + deriveTxt(D0) + (D0.ok ? " · " + String(D0.ef).replace(".", ",") + " W par battement" : ""), "Tranche | Watts moy / max | Cadence | Vitesse | FC moy | Mode"];
  veloTranches(R).forEach(t => T.push([chrono(t.debut), (t.w != null ? t.w + " / " + t.wMax : "–"), (t.cad != null ? t.cad : "–"), (t.vit != null ? String(t.vit).replace(".", ",") + " km/h" : "–"), (t.fc || "–"), t.mode].join(" | ")));
  /* essai 42 : journal des changements — réaction du home-trainer (watts mesurés 1, 3 et 5 s après) */
  /* 🫀 essai 56 : récupérations cardiaques (panneaux « Récup ») en tableau à part */
  const RC = (Array.isArray(V.j) ? V.j : []).filter(x => /^Récup cardiaque/.test(String(x[1] || "")));
  if (RC.length) { T.push("", "🫀 Récupération cardiaque (baisse du cœur en 1 minute, depuis le pic) : " + RC.length, "Temps | N° | Départ | Pic | 30 s | 60 s | Baisse");
    RC.forEach(x => { const t = String(x[1]), n = (re) => { const m = re.exec(t); return m ? m[1] : "–"; };
      T.push(/baisse/.test(t) ? [chrono(x[0]), n(/cardiaque (\d+)/), n(/départ (\d+)/), n(/pic (\d+)/), n(/30 s (\d+|–)/), n(/60 s (\d+)/), "−" + n(/baisse (-?\d+)/)].join(" | ") : chrono(x[0]) + " | " + t); }); }
  const J = (Array.isArray(V.j) ? V.j : []).filter(x => !/^Récup cardiaque/.test(String(x[1] || ""))); if (J.length) { T.push("", "Changements (réaction du home-trainer) : " + J.length, "Temps | Changement | Demandé avant → après | Cadence | W +1 s | +3 s | +5 s");
    const w = (x) => x >= 0 ? String(x) : "–"; J.forEach(x => T.push([chrono(x[0]), x[1], w(x[2]) + " → " + w(x[3]) + " W", x[4] > 0 ? x[4] : "–", w(x[5]), w(x[6]), w(x[7])].join(" | "))); }
  return T; }

/* ===== 🗺️ Parcours du home-trainer (essai 42) : profil d'altitude tiré d'un GPX ou d'un .fit ===== */
function gpxLire(texte) { const t = String(texte || ""), pts = [], re = /<(trkpt|rtept)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g; let m;
  while ((m = re.exec(t))) { const la = /lat\s*=\s*["']([-\d.eE+]+)["']/.exec(m[2]), lo = /lon\s*=\s*["']([-\d.eE+]+)["']/.exec(m[2]), el = /<ele>\s*([-\d.eE+]+)\s*<\/ele>/.exec(m[3] || ""),
      ti = /<time>\s*([^<]+?)\s*<\/time>/.exec(m[3] || ""), hr = /<(?:\w+:)?hr>\s*(\d+)\s*<\/(?:\w+:)?hr>/.exec(m[3] || ""), t = ti ? Date.parse(ti[1]) / 1000 : NaN;
    if (la && lo) pts.push({ la: Number(la[1]), lo: Number(lo[1]), alt: el ? Number(el[1]) : null, t: isFinite(t) ? t : null, fc: hr ? Number(hr[1]) : null }); }
  if (pts.length < 10) throw new Error("Ce fichier ne contient pas de parcours GPX (moins de 10 points).");
  // 🚦 essai 47 : points nommés du GPX (<wpt><name>V8</name>) = consignes posées sur la route
  const rw = /<wpt\b([^>]*?)>([\s\S]*?)<\/wpt>/g; pts.wpt = [];
  while ((m = rw.exec(t))) { const la = /lat\s*=\s*["']([-\d.eE+]+)["']/.exec(m[1]), lo = /lon\s*=\s*["']([-\d.eE+]+)["']/.exec(m[1]), nm = /<name>\s*([^<]*?)\s*<\/name>/.exec(m[2]);
    if (la && lo && nm && nm[1]) pts.wpt.push({ la: Number(la[1]), lo: Number(lo[1]), nom: nm[1].replace(/[|;\n]/g, " ").slice(0, 30) }); }
  return pts; }
/* points {la, lo, alt, d?} → altitude tous les « pas » mètres (sans lissage), distance totale */
function parcoursProfil(pts, pas) { pas = pas || 10; const D = [], A = []; let d = 0, prec = null; const avecD = pts.some(p => p.d != null && p.la == null);
  const cumul = [];
  pts.forEach(p => { if (avecD) { if (p.d != null) d = Math.max(d, p.d); } else if (p.la != null && p.lo != null) { if (prec) d += fitDistance(prec, p); prec = p; cumul.push([p, d]); } else return;
    if (p.alt != null && isFinite(p.alt)) { if (D.length && d <= D[D.length - 1]) A[A.length - 1] = p.alt; else { D.push(d); A.push(p.alt); } } });
  if (D.length < 2) throw new Error("Ce fichier n'a pas d'altitude : impossible d'en tirer les pentes.");
  const total = D[D.length - 1] - D[0], alts = []; let j = 0;
  for (let x = D[0]; x <= D[D.length - 1] + 1e-6; x += pas) { while (j < D.length - 2 && D[j + 1] < x) j++; const k = D[j + 1] > D[j] ? (x - D[j]) / (D[j + 1] - D[j]) : 0; alts.push(Math.round((A[j] + (A[j + 1] - A[j]) * Math.max(0, Math.min(1, k))) * 10) / 10); }
  // 🚦 consignes : chaque point nommé est placé à la distance du point de trace le plus proche (à moins de 60 m)
  const cons = (pts.wpt || []).map(w => { let mi = Infinity, dd = 0; cumul.forEach(([p, x]) => { const e = fitDistance(p, w); if (e < mi) { mi = e; dd = x; } }); return mi < 60 ? [Math.round(Math.max(0, Math.min(total, dd - D[0]))), w.nom] : null; })
    .filter(Boolean).sort((a, b) => a[0] - b[0]);
  return { pas, alts, total: Math.round(total), fant: parcoursFantome(pts, D[0], total), cons }; }
/* ✎ essai 70 : éditeur de panneaux — lire un panneau (« V6 », « Effort 1 minute V8 », « Récup V4 », texte libre) et le réécrire */
function panneauLire(t) { const x = String(t || "").trim(), v = /\bV ?(\d{1,2})\b/i.exec(x), vit = v ? Math.min(10, Math.max(1, Number(v[1]))) : 0;
  if (/^r[ée]cup/i.test(x)) return { type: "recup", v: vit, min: 1, texte: "" };
  if (/^effort/i.test(x)) { const m = /(\d+)\s*min/i.exec(x); return { type: "effort", v: vit, min: m ? Math.max(1, Math.min(60, Number(m[1]))) : 1, texte: "" }; }
  if (/^\s*V ?\d{1,2}\s*$/i.test(x)) return { type: "vitesse", v: vit, min: 1, texte: "" };
  return { type: "autre", v: 0, min: 1, texte: x }; }
function panneauTexte(o) { const v = Number(o.v) >= 1 && Number(o.v) <= 10 ? " V" + Math.round(o.v) : "", m = Math.max(1, Math.min(60, Math.round(Number(o.min) || 1)));
  const propre = (t) => String(t || "").replace(/[|;\r\n]+/g, " ").trim().slice(0, 60);
  if (o.type === "vitesse") return v ? v.trim() : "";
  if (o.type === "recup") return "Récup" + v;
  if (o.type === "effort") return "Effort " + m + " minute" + (m > 1 ? "s" : "") + v;
  const t = propre(o.texte); return t && v && !/\bV ?\d{1,2}\b/i.test(t) ? t + v : t; }
/* lignes [{d (m), ...panneau}] → consignes [[d, texte]] rangées, hors parcours et vides retirées */
function panneauxVersCons(lignes, total) { return (lignes || []).map(l => [Math.round(Number(l.d)), panneauTexte(l)]).filter(c => isFinite(c[0]) && c[0] >= 0 && c[0] <= total && c[1]).sort((a, b) => a[0] - b[0]); }
/* 📥 essai 75 : programmes collés depuis le tableau (Sheets / Excel) — une ligne = une étape ; case vide = ignorée.
   Colonnes reconnues par leur titre (ordre libre) : Séance, Sport, Étape, Durée, Distance, V, Watts, Pente, Exercice, Séries × rép., Charge, Repos, Consigne, Répéter.
   Ligne avec Exercice → muscu ; sinon ligne avec Durée → home-trainer ; sinon ignorée (dite dans le compte rendu). */
const progNorm = (t) => String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const PROG_COLS = [["seance", /^seance|^nom/], ["sport", /^sport|^type/], ["etape", /^etape|^bloc/], ["duree", /^duree|^temps/], ["distance", /^dist/], ["v", /^v$|^vitesse|^v (vtt|velo)/], ["watts", /^watt|^w$|^puissance/],
  ["pente", /^pente|^cote/], ["exercice", /^exerc/], ["series", /^serie/], ["charge", /^charge|^poids/], ["repos", /^repos/], ["consigne", /^consigne|^note|^conseil|^attention/], ["repeter", /^repet|^x$|^fois/]];
/* « 10 min », « 30 s », « 1:30 », « 1 min 30 », « 90 » (nombre seul : en minutes si parMin, sinon en secondes) → secondes */
function progDuree(t, parMin) { const x = progNorm(t).replace(",", "."); if (!x) return 0; let m;
  if ((m = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(x))) return m[3] != null ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : (+m[1]) * 60 + (+m[2]);
  let s = 0, vu = false; const re = /(\d+(?:\.\d+)?)\s*(h|min|mn|m(?!e)|s|sec)?/g; while ((m = re.exec(x))) { if (!m[1]) continue; const v = +m[1], u = m[2] || "";
    if (u === "h") s += v * 3600; else if (/^m/.test(u)) s += v * 60; else if (/^s/.test(u)) s += v; else s += vu ? v : v * (parMin ? 60 : 1); vu = true; }
  return Math.round(s); }
const progNombre = (t) => { const m = /-?\d+(?:[.,]\d+)?/.exec(String(t || "")); return m ? Number(m[0].replace(",", ".")) : NaN; };
function progDureeDite(s) { const m = Math.floor(s / 60), r = s % 60; return m === 0 ? r + " secondes" : m + (m > 1 ? " minutes" : " minute") + (r ? " " + r : ""); }
function programmesLire(texte) { const lignes = String(texte || "").split(/\r?\n/).filter(l => l.trim()), notes = [], R = { ht: [], muscu: [], notes, lignes: 0 };
  if (!lignes.length) { notes.push("Rien à importer : colle le tableau (avec sa ligne de titres)."); return R; }
  const sep = lignes.some(l => l.includes("\t")) ? "\t" : lignes[0].includes(";") ? ";" : ",";
  const hi = lignes.findIndex(l => l.split(sep).some(c => /^seance/.test(progNorm(c)))); if (hi < 0) { notes.push("Ligne de titres introuvable : il faut au moins une colonne « Séance »."); return R; }
  const tit = lignes[hi].split(sep).map(progNorm), col = {}; PROG_COLS.forEach(([k, re]) => { const i = tit.findIndex(t => re.test(t)); if (i >= 0) col[k] = i; });
  const ordre = [], parNom = {}, get = (c, k) => col[k] == null ? "" : String(c[col[k]] == null ? "" : c[col[k]]).trim();
  let precRep = null, groupe = null;
  lignes.slice(hi + 1).forEach((l, n) => { const c = l.split(sep), nom = get(c, "seance").slice(0, 60); if (!nom) return; R.lignes++;
    if (!parNom[nom]) { parNom[nom] = { nom, ht: [], muscu: [], groupes: [] }; ordre.push(nom); } const S = parNom[nom], sport = progNorm(get(c, "sport"));
    const ex = get(c, "exercice"), du = progDuree(get(c, "duree"), true), rep = Math.round(progNombre(get(c, "repeter")));
    if (/test/.test(sport) && !ex && !du) { notes.push("« " + nom + " » : test à lancer depuis l'appli (📏 Test FTP ou 🩺 Test VFC) — voir sa consigne."); return; }
    if (ex) { const sr = progNorm(get(c, "series")), m = /(\d+)\s*[x×*]\s*(\d+|max)\s*(s\b|sec|secondes?)?/.exec(sr), alt = /par (jambe|bras|cote)|\/ ?(jambe|bras|cote)|chaque (jambe|bras|cote)/.test(sr), k = alt ? 2 : 1;
      const series = m ? Number(m[1]) : (Number(progNombre(sr)) || 3), reps = m && m[2] !== "max" ? Number(m[2]) : 0, sec = !!(m && m[3]), ch = progNombre(get(c, "charge")), rp = progDuree(get(c, "repos"), false);
      S.muscu.push({ nom: ex.slice(0, 40), series: Math.min(20, series * k), obj: reps ? series * reps * k : 0, charge: isFinite(ch) ? ch : 0, repos: rp || 60, comptage: sec ? "duree" : /^pompes/i.test(ex) ? "toucher" : "total", chargeType: "kg", cote: alt ? "alterne" : "deux", icone: "🏋️",
        conseils: get(c, "consigne").split(/\s*[\/;•]\s*/).filter(Boolean).join("\n") }); return; }
    if (!du) { notes.push("« " + nom + " » ligne " + (hi + n + 2) + (get(c, "distance") ? " : distance pas encore prise en compte, mets une durée." : " : ni durée ni exercice, ignorée.")); return; }
    const et = get(c, "etape"), vv = Math.round(progNombre(get(c, "v"))), w = Math.round(progNombre(get(c, "watts"))), pe = progNombre(get(c, "pente")), cs = get(c, "consigne"), rc = /^r[ée]cup(\s|$)/i.test(et), ef = /^effort|^sprint/i.test(et);
    const e = { k: "b", d: Math.max(5, Math.min(14400, du)) };
    if (vv >= 1 && vv <= 10) { e.m = "vtt"; e.v = isFinite(pe) ? pe : 0; e.p = (rc ? "Récup " : ef ? "Effort " : "") + "V" + vv; }
    else if (isFinite(w) && w > 0) { e.m = "erg"; e.v = w; if (rc) e.p = "Récup"; }
    else if (isFinite(pe)) { e.m = "pente"; e.v = pe; if (rc) e.p = "Récup"; }
    else { e.m = "libre"; e.v = 0; if (rc) e.p = "Récup"; }
    e.a = ((et ? et + " : " : "") + progDureeDite(e.d) + (vv >= 1 && vv <= 10 ? " en vitesse " + vv + (isFinite(pe) && pe ? ", côte " + String(pe).replace(".", ",") + " pour cent" : "") : e.m === "erg" ? " à " + w + " watts" : e.m === "pente" ? ", pente " + String(pe).replace(".", ",") + " pour cent" : ", libre") + "." + (cs ? " " + cs + (/[.!?]$/.test(cs) ? "" : ".") : "")).replace(/[|\n]/g, " ");
    if (rep >= 2) { if (!(groupe && precRep === rep && groupe.S === S)) { groupe = { S, n: Math.min(30, rep), etapes: [] }; S.groupes.push(groupe); S.ht.push(groupe); } groupe.etapes.push(e); precRep = rep; }
    else { S.ht.push(e); groupe = null; precRep = null; } });
  ordre.forEach(nom => { const S = parNom[nom], mix = S.ht.length && S.muscu.length, etapes = [];
    S.ht.forEach(x => { if (x.etapes) for (let r = 0; r < x.n; r++) x.etapes.forEach(e => etapes.push(Object.assign({}, e))); else etapes.push(x); });
    if (etapes.length) R.ht.push({ nom: mix ? nom + " — vélo" : nom, etapes });
    if (S.muscu.length) R.muscu.push({ nom: mix ? nom + " — muscu" : nom, exos: S.muscu }); });
  return R; }
/* 📝 essai 130 : consigne écrite en continu sur la route 3D (séance préparée ou test FTP) → {titre, temps, cible, texte, suite, bouton} ou null */
/* essai 131 : un palier de rampe en cours, avec une récup plus loin → bouton « Stop rampe » */
function rampeEnCours(p) { return !!(p && !p.fini && p.recup && /^(dernier bloc\. )?(dernier )?palier\b/i.test(String(p.dit || ""))); }
function guide3d(k) { const mm = (s) => Math.floor(s / 60) + ":" + String(Math.max(0, s) % 60).padStart(2, "0"), p = k && k.plan, f = k && k.ftp;
  if (p) { if (p.fini) return { titre: p.arrete ? "Séance arrêtée" : "Séance terminée 👏", temps: "", cible: "", texte: "Pédale doucement 2 minutes. Bois. Puis 📊 Données et arrête la séance.", suite: "", bouton: "" };
    const dit = String(p.dit || ""), i = dit.indexOf(" : "), titre = i > 0 && i < 40 ? dit.slice(0, i) : "Bloc " + p.bloc;
    let t = i > 0 && i < 40 ? dit.slice(i + 3) : dit; const q = t.indexOf(". "); if (i > 0 && i < 40 && q > 0) t = t.slice(q + 2);   // durée et watts déjà affichés en grand
    const s = String(p.suiv || ""), qs = s.indexOf(". ");
    return { titre: titre + " · " + p.bloc + "/" + p.nb, temps: mm(p.reste), cible: p.mode === 1 ? Math.round(p.val) + " W" : "", texte: t, suite: qs > 0 ? s.slice(0, qs) : s.replace(/\.$/, ""), bouton: rampeEnCours(p) ? "rampe" : "suivant" }; }
  if (f) { if (f.fini) return { titre: f.ftp > 0 ? "FTP : " + f.ftp + " W" : "Test terminé", temps: "", cible: "", texte: "Pédale doucement 5 minutes. Bois. Puis 📊 Données et arrête la séance.", suite: "", bouton: "" };
    const ph = String(f.phase || ""), rampe = f.type === "rampe" || f.type === "douce", ech = /^Échauf/.test(ph), rec = /^Récup/.test(ph);
    return { titre: ph, temps: f.reste >= 0 ? mm(f.reste) : "", cible: f.cible > 0 ? f.cible + " W" : "", bouton: "ftpStop", suite: "",
      texte: ech ? "Pédale tranquille, cadence 85. Bois une gorgée." : rec ? "Tout doux. Respire et bois." : f.type === "vfc" ? "Reste assis, cadence 85. Arrête quand tu ne peux plus dire une phrase entière." : rampe ? "Reste assis, cadence 85. Tiens le plus longtemps possible. Douleur ou vertige : arrête." : "Effort régulier, 80 à 90 tours. Ne pars pas trop vite." }; }
  return null; }
/* essai 44 : 👻 fantôme du parcours — distance (m, depuis le début du profil) et cardio toutes les 5 s de la vraie sortie, arrêts compris ; null sans heures */
function parcoursFantome(pts, d0, total) { const T = [], X = [], F = []; let d = 0, prec = null; const avecD = pts.some(p => p.d != null && p.la == null);
  pts.forEach(p => { if (avecD) { if (p.d != null) d = Math.max(d, p.d); } else if (p.la != null && p.lo != null) { if (prec) d += fitDistance(prec, p); prec = p; } else return;
    if (p.t != null && isFinite(p.t) && (!T.length || p.t > T[T.length - 1])) { T.push(p.t); X.push(Math.max(0, Math.min(total, d - d0))); F.push(p.fc || 0); } });
  if (T.length < 10 || T[T.length - 1] - T[0] < 60) return null;
  const pasF = 5, dist = [], fc = []; let j = 0;
  for (let t = T[0]; t <= T[T.length - 1] + 1e-6; t += pasF) { while (j < T.length - 2 && T[j + 1] < t) j++; const k = T[j + 1] > T[j] ? Math.max(0, Math.min(1, (t - T[j]) / (T[j + 1] - T[j]))) : 0;
    dist.push(Math.round(X[j] + (X[j + 1] - X[j]) * k)); fc.push(k < 0.5 ? F[j] : F[j + 1]); }
  return { pas: pasF, d: dist, fc: fc.some(x => x > 0) ? fc : null, duree: Math.round(T[T.length - 1] - T[0]) }; }
/* lissage (moyenne glissante sur « lissage » mètres) et dénivelé positif */
function parcoursLisser(alts, pas, lissage) { const n = Math.max(0, Math.round((lissage || 0) / pas / 2)); if (!n) return alts.slice();
  return alts.map((_, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - n); k <= Math.min(alts.length - 1, i + n); k++) { s += alts[k]; c++; } return Math.round(s / c * 10) / 10; }); }
function parcoursDplus(alts) { let d = 0; for (let i = 1; i < alts.length; i++) d += Math.max(0, alts[i] - alts[i - 1]); return Math.round(d); }

/* ===== 📥 Import d'une sortie de montre (fichier .fit : COROS, Garmin…) =====
   fitLire(octets) lit les messages « record » (un point par seconde en général) : heure, position, distance, cardio, altitude.
   fitEnregistrement(fit, nom) en fait un enregistrement comme ceux de l'appli (R.l = cardio à la seconde, R.gps = résumé du parcours),
   marqué R.importe = {montre, fichier} : il a sa ligne d'Historique, son km par km, et peut servir de fantôme. */
const FIT_EPOQUE = 631065600;                                               // 31/12/1989 en secondes Unix
function fitLire(octets) { const o = octets instanceof Uint8Array ? octets : new Uint8Array(octets || []); if (o.length < 14) throw new Error("Ce fichier est trop court pour être un fichier .fit.");
  const tete = o[0]; if (!(tete === 12 || tete === 14) || String.fromCharCode(o[8], o[9], o[10], o[11]) !== ".FIT") throw new Error("Ce fichier n'est pas un fichier .fit de montre.");
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength), fin = Math.min(o.length, tete + v.getUint32(4, true)), defs = {}, pts = [], tours = []; let p = tete, dernierT = null, sport = null, montre = "";
  const lire = (pos, taille, base, petit) => { if (taille === 1) { const x = o[pos]; return (base & 0x1F) === 1 ? (x === 0x7F ? null : (x << 24) >> 24) : (x === 0xFF ? null : x); }
    if (taille === 2) { const s = (base & 0x1F) === 3; const x = s ? v.getInt16(pos, petit) : v.getUint16(pos, petit); return (s ? x === 0x7FFF : x === 0xFFFF) ? null : x; }
    if (taille === 4) { const s = (base & 0x1F) === 5; const x = s ? v.getInt32(pos, petit) : v.getUint32(pos, petit); return (s ? x === 0x7FFFFFFF : x === 0xFFFFFFFF) ? null : x; } return null; };
  while (p < fin) { const h = o[p++];
    if (!(h & 0x80) && (h & 0x40)) { const local = h & 0x0F, petit = o[p + 1] === 0, glob = petit ? v.getUint16(p + 2, true) : v.getUint16(p + 2, false), n = o[p + 4]; p += 5; const champs = []; let taille = 0;
      for (let i = 0; i < n; i++) { champs.push({ num: o[p], taille: o[p + 1], base: o[p + 2], pos: taille }); taille += o[p + 1]; p += 3; }
      if (h & 0x20) { const nd = o[p++]; for (let i = 0; i < nd; i++) { taille += o[p + 1]; p += 3; } }
      defs[local] = { glob, petit, champs, taille }; continue; }
    const local = (h & 0x80) ? (h >> 5) & 3 : h & 0x0F, d = defs[local]; if (!d) throw new Error("Fichier .fit abîmé (message sans définition)."); if (p + d.taille > o.length) break;
    const val = {}; d.champs.forEach(c => { val[c.num] = lire(p + c.pos, c.taille, c.base, d.petit); });
    let t = val[253] != null ? val[253] : null;
    if (h & 0x80) { const dec = h & 0x1F; if (dernierT != null) { t = (dernierT & ~0x1F) + dec; if (dec < (dernierT & 0x1F)) t += 0x20; } }
    if (t != null && (d.glob === 20 || d.glob === 19 || (h & 0x80))) dernierT = t;
    if (d.glob === 20 && t != null) { const alt = val[78] != null ? val[78] / 5 - 500 : (val[2] != null ? val[2] / 5 - 500 : null);
      pts.push({ t: t + FIT_EPOQUE, la: val[0] == null ? null : val[0] * 180 / 2147483648, lo: val[1] == null ? null : val[1] * 180 / 2147483648, d: val[5] == null ? null : val[5] / 100, fc: val[3] || null, alt }); }
    else if (d.glob === 19 && t != null) tours.push(t + FIT_EPOQUE);
    else if ((d.glob === 18 || d.glob === 12) && val[5] != null && sport == null) sport = val[5];
    else if (d.glob === 0 && val[1] != null) montre = ({ 1: "Garmin", 294: "COROS", 123: "Polar", 32: "Wahoo", 265: "Suunto" })[val[1]] || "";
    p += d.taille; }
  pts.sort((a, b) => a.t - b.t); if (pts.length < 10) throw new Error("Ce fichier .fit ne contient pas de parcours (moins de 10 points).");
  return { pts, tours, sport, montre }; }
function fitDistance(a, b) { const R = 6371000, r = Math.PI / 180, dla = (b.la - a.la) * r, dlo = (b.lo - a.lo) * r, x = Math.sin(dla / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin(dlo / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(x))); }
function fitEnregistrement(fit, nom) { const P = fit.pts, t0 = P[0].t, duree = Math.max(1, P[P.length - 1].t - t0), act = ({ 2: "velo", 11: "marche" })[fit.sport] || "footing", montre = fit.montre || "montre";
  const parSec = new Array(duree + 1).fill(null); P.forEach(x => { parSec[x.t - t0] = x; });
  let distP = 0, prec = null; P.forEach(x => { if (x.la == null || x.lo == null) return; if (prec) distP += fitDistance(prec, x); prec = x; });
  const avecDist = P.some(x => x.d != null), dist = [], l = []; let dd = 0, dp = 0, precPos = null, fc = null, fcVu = -99;
  for (let s = 0; s <= duree; s++) { const x = parSec[s];
    if (x) { if (avecDist && x.d != null) dd = Math.max(dd, x.d); else if (!avecDist && x.la != null) { if (precPos) dp += fitDistance(precPos, x); precPos = x; } if (x.fc) { fc = x.fc; fcVu = s; } }
    dist.push(avecDist ? dd : dp); const f = s - fcVu <= 5 ? fc : null; if (f) l.push([s, f, 0, 0, 0]); }
  const total = dist[duree], prof = [], trace = [], km = []; let pos = null;
  for (let s = 0; s <= duree; s += 5) { prof.push(Math.round(dist[s] * 10) / 10); for (let k = s; k < s + 5 && k <= duree; k++) if (parSec[k] && parSec[k].la != null) { pos = parSec[k]; break; } trace.push(pos ? Math.round(pos.la * 1e5) : 0, pos ? Math.round(pos.lo * 1e5) : 0); }
  for (let k = 1, s = 0; k * 1000 <= total; k++) { while (s < duree && dist[s] < k * 1000) s++; km.push(s); }
  const fcs = l.map(x => x[1]), debut = t0 * 1000;
  return { debut, fin: (t0 + duree) * 1000, act, importe: { montre, fichier: String(nom || "").slice(0, 120) }, l, res: { pics: 0, actif: duree, fcMoy: fcs.length ? Math.round(fcs.reduce((a, b) => a + b, 0) / fcs.length) : null, fcMax: fcs.length ? Math.max(...fcs) : null },
    gps: { premier: 0, duree, dist: Math.round(total * 10) / 10, distP: Math.round(distP), methode: "montre", montre, pas: 5, prof, km, tours: [], trace, points: P.length, rejetes: 0, sauts: 0, precMoy: null, source: "montre", fichier: "" } }; }
/* importer un .fit dans la base : renvoie ce qu'il faut dire à l'utilisateur. Rien n'est écrasé : une sortie déjà là n'est pas ajoutée deux fois. */
function fitImporter(base, octets, nom) { const R = fitEnregistrement(fitLire(octets), nom), ajoute = ajouterEnregistrement(base, R), g = gpsBilan(R);
  return { ajoute, R, resume: actInfo(R.act).nom + " du " + dateHeure(R.debut) + " (" + R.importe.montre + ") : " + kmTxt(g.dist) + " en " + chrono(g.temps) + " · allure " + g.allure + (R.res.fcMoy ? " · ❤️ " + R.res.fcMoy + " / " + R.res.fcMax : "") + " · " + nb(R.gps.points) + " points" }; }

/* ===== 📤 Fichier .fit d'une séance (01/01/2027) : pour l'envoyer vers COROS =====
   fitEcrire(R, src) : R = l'enregistrement (h10rec), src = {trace: texte de « gps-<début>.txt », pod: [[ms, cm, cm/s, pas/min]…]} (complets, gardés dans le téléphone ; facultatifs).
   Une ligne par seconde. Ce qui n'a pas été mesuré reste vide (valeur « absente » du format). La distance est celle du Journal. */
const FIT_SPORTS = { footing: [1, 0], marche: [11, 0], salon: [1, 1], velo: [2, 0], ht: [2, 6], tennis: [8, 0], muscu: [10, 20], pompes: [10, 20] };   // salon : tapis = course en intérieur
/* points du tracé complet : même tri que Parcours.java (précision, sauts impossibles) ; altitude 0 = pas donnée par le GPS */
function fitTrace(texte) { const pts = []; let d = null, refus = -1, vMax = 12;
  String(texte || "").split("\n").forEach(l => { const x = l.trim().split(" "); if (x[0] === "G") { vMax = Number(x[2]) || 12; return; } if (x[0] !== "P" || x.length !== 8) return;
    const t = Number(x[1]), la = Number(x[2]), lo = Number(x[3]), prec = Number(x[4]), alt = Number(x[5]), v = Number(x[6]);
    if (![t, la, lo, prec].every(Number.isFinite) || !(prec > 0) || prec > 35 || (!la && !lo) || (d && t <= d.t)) return;
    if (d && fitDistance(d, { la, lo }) > vMax * (t - d.t) / 1000 + prec + d.prec + 5) { if (refus < 0) refus = t; if (t - refus < 10000) return; }
    refus = -1; d = { t, la, lo, prec, alt: Number.isFinite(alt) && alt !== 0 ? alt : null, v: v >= 0 ? v : null }; pts.push(d); });
  return pts; }
function fitCrc(o, n) { const T = [0x0000, 0xCC01, 0xD801, 0x1400, 0xF001, 0x3C00, 0x2800, 0xE401, 0xA001, 0x6C00, 0x7800, 0xB401, 0x5000, 0x9C01, 0x8801, 0x4400]; let c = 0;
  for (let i = 0; i < n; i++) { let t = T[c & 15]; c = ((c >> 4) & 0x0FFF) ^ t ^ T[o[i] & 15]; t = T[c & 15]; c = ((c >> 4) & 0x0FFF) ^ t ^ T[(o[i] >> 4) & 15]; } return c; }
function fitPossible(R) { return !!R && !R.importe && R.act !== "vfc" && (fitDuree(R) >= 10); }
function fitDuree(R) { const l = R.l || []; return Math.max((R.gps && R.gps.duree) || 0, (R.pod && R.pod.duree) || 0, l.length ? l[l.length - 1][0] : 0, R.fin > R.debut ? Math.floor((R.fin - R.debut) / 1000) : 0); }
function fitEcrire(R, src) { const o = [], defs = {}, t0 = Math.floor(R.debut / 1000) - FIT_EPOQUE, duree = fitDuree(R), G = gpsUtile(R) ? R.gps : null, P = R.pod && R.pod.n > 0 && Array.isArray(R.pod.prof) ? R.pod : null, apied = ["footing", "marche", "salon"].includes(R.act || "footing"); src = src || {};
  const VIDE = { 0x00: 0xFF, 0x02: 0xFF, 0x84: 0xFFFF, 0x85: 0x7FFFFFFF, 0x86: 0xFFFFFFFF, 0x8C: 0 }, TAILLE = { 0x00: 1, 0x02: 1, 0x84: 2, 0x85: 4, 0x86: 4, 0x8C: 4 };
  /* un message : [[champ, type, valeur ou null]…] */
  const msg = (local, glob, ch) => { const cle = glob + ":" + ch.map(c => c[0]).join();
    if (defs[local] !== cle) { defs[local] = cle; o.push(0x40 | local, 0, 0, glob & 255, glob >> 8, ch.length); ch.forEach(c => o.push(c[0], TAILLE[c[1]], c[1])); }
    o.push(local); ch.forEach(c => { let v = c[2]; v = v == null || !Number.isFinite(v) ? VIDE[c[1]] : Math.round(v); for (let i = 0; i < TAILLE[c[1]]; i++) o.push((v >> (8 * i)) & 255); }); };
  const E = 0x00, U8 = 0x02, U16 = 0x84, S32 = 0x85, U32 = 0x86, U32Z = 0x8C;
  /* mesures à la seconde */
  const n = duree + 1, fc = new Array(n).fill(null), pos = new Array(n).fill(null), pod = new Array(n).fill(null), watt = {};
  (R.l || []).forEach(x => { if (x[0] >= 0 && x[0] < n && x[1] > 0) fc[x[0]] = x[1]; });
  const complet = G ? fitTrace(src.trace) : []; if (complet.length) complet.forEach(p => { const s = Math.round(p.t / 1000); if (s >= 0 && s < n) pos[s] = p; });
  else if (G && Array.isArray(G.trace)) for (let i = 0; 2 * i + 1 < G.trace.length; i++) { const s = i * (G.pas || 5); if (s < n && (G.trace[2 * i] || G.trace[2 * i + 1])) pos[s] = { la: G.trace[2 * i] / 1e5, lo: G.trace[2 * i + 1] / 1e5, alt: null, v: null }; }
  (src.pod || []).forEach(x => { const s = Math.round(x[0] / 1000); if (s >= 0 && s < n) pod[s] = { v: x[2] / 100, cad: x[3] }; });
  const podSec = (s) => { for (let k = 0; k < 4; k++) if (pod[s - k]) return pod[s - k]; return null; };            // le Pod parle environ une fois par seconde
  const cadA = (s) => { if (!P || s < P.premier || s > P.dernier) return null; if ((src.pod || []).length) { const x = podSec(s); return x ? x.cad : null; } const k = Math.floor(s / (P.pas || 5)); return Array.isArray(P.cad) && k < P.cad.length ? P.cad[k] : null; };
  const V = (R.velo && Array.isArray(R.velo.l) ? R.velo.l : []); V.forEach(x => { watt[x[0]] = x; });
  const D = G ? G : P && R.act === "salon" ? P : null, depart = D ? Math.max(0, D.premier || 0) : 0, total = D ? D.dist : null, distA = (s) => D === G && G ? gpsDistA(G, s) : podDistA(P, s);
  const moy = (l) => { const x = l.filter(v => v != null); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null; }, maxi = (l) => { const x = l.filter(v => v != null); return x.length ? Math.max(...x) : null; };
  msg(0, 0, [[0, E, 4], [1, U16, 255], [2, U16, 0], [3, U32Z, (Math.floor(R.debut / 1000) >>> 0) || 1], [4, U32, t0]]);
  msg(1, 21, [[253, U32, t0], [0, E, 0], [1, E, 0]]);
  const cads = [], vits = []; let avecPos = false;
  for (let s = 0; s < n; s++) { const p = pos[s], w = watt[s], c = apied ? cadA(s) : null; if (p) avecPos = true; if (c) cads.push(c);
    let v = null; if (G && p && p.v != null) v = p.v; else if (D && s >= depart + 5) { const x = D === P && !G ? podSec(s) : null; v = x ? x.v : (distA(s) - distA(s - 5)) / 5; } if (v != null) vits.push(v);
    const ch = [[253, U32, t0 + s]]; if (G) ch.push([0, S32, p ? p.la * 2147483648 / 180 : null], [1, S32, p ? p.lo * 2147483648 / 180 : null], [2, U16, p && p.alt != null ? (p.alt + 500) * 5 : null]);
    if (D) ch.push([5, U32, s >= depart ? distA(s) * 100 : null], [6, U16, v == null ? null : v * 1000]); ch.push([3, U8, fc[s]]);
    if (P && apied) ch.push([4, U8, c == null ? null : Math.floor(c / 2)], [53, U8, c == null ? null : (c % 2) * 64]); if (V.length) ch.push([7, U16, w ? w[1] : null], [4, U8, w ? w[2] : null], [6, U16, w ? w[3] / 36 * 1000 : null]); msg(2, 20, ch); }
  /* tours : ceux du bouton Tour ; sinon un par kilomètre (ou un seul) */
  const main = !!(G && (G.tours || []).length), kms = D ? (D === G ? G.km || [] : podKm(P)) : [], bornes = (main ? G.tours.map(x => x[0]) : kms).filter((s, i, l) => s > 0 && s < duree && (!i || s > l[i - 1])).concat([duree]); let prec = 0;
  const bilan = (a, z, b) => { const F = fc.slice(a, z + b), C = []; if (apied) for (let s = a; s < z + b; s++) { const c = cadA(s); if (c) C.push(c); } const d = D ? distA(z) - distA(a) : null, c = moy(C); return { d, t: z - a, fc: moy(F), fcM: maxi(F), c, v: d != null && z > Math.max(a, depart) ? d / (z - Math.max(a, depart)) : null }; };
  bornes.forEach((z, i) => { const dernier = i === bornes.length - 1, b = bilan(prec, z, dernier ? 1 : 0);
    msg(3, 19, [[254, U16, i], [253, U32, t0 + z], [0, E, 9], [1, E, 1], [2, U32, t0 + prec], [7, U32, b.t * 1000], [8, U32, b.t * 1000], [9, U32, b.d == null ? null : b.d * 100], [13, U16, b.v == null ? null : b.v * 1000], [15, U8, b.fc], [16, U8, b.fcM], [17, U8, b.c == null ? null : b.c / 2], [24, E, dernier ? 7 : main ? 0 : 2]]); prec = z; });
  const b = bilan(0, duree, 1), sp = FIT_SPORTS[R.act || "footing"] || [0, 0];
  msg(4, 21, [[253, U32, t0 + duree], [0, E, 0], [1, E, 4]]);
  msg(5, 18, [[254, U16, 0], [253, U32, t0 + duree], [0, E, 8], [1, E, 1], [2, U32, t0], [5, E, sp[0]], [6, E, sp[1]], [7, U32, duree * 1000], [8, U32, duree * 1000], [9, U32, total == null ? null : total * 100], [14, U16, b.v == null ? null : b.v * 1000], [15, U16, vits.length ? Math.max(...vits) * 1000 : null], [16, U8, b.fc], [17, U8, b.fcM], [18, U8, b.c == null ? null : b.c / 2], [25, U16, 0], [26, U16, bornes.length]]);
  const local = f({ year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(new Date((t0 + duree + FIT_EPOQUE) * 1000)).reduce((a, x) => (a[x.type] = Number(x.value), a), {});
  msg(6, 34, [[253, U32, t0 + duree], [0, U32, duree * 1000], [1, U16, 1], [2, E, 0], [3, E, 26], [4, E, 1], [5, U32, Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second) / 1000 - FIT_EPOQUE]]);
  const u = new Uint8Array(14 + o.length + 2), dv = new DataView(u.buffer); u.set([14, 0x20], 0); dv.setUint16(2, 21158, true); dv.setUint32(4, o.length, true); u.set([46, 70, 73, 84], 8); dv.setUint16(12, fitCrc(u, 12), true); for (let i = 0; i < o.length; i++) u[14 + i] = o[i]; dv.setUint16(14 + o.length, fitCrc(u, 14 + o.length), true);
  return { octets: u, attendu: { duree, dist: total, fcMoy: b.fc, fcN: fc.filter(x => x).length, pos: avecPos, alt: pos.some(p => p && p.alt != null), cad: cads.length > 0, tours: bornes.length, complet: complet.length > 0 } }; }
/* secondes de passage des kilomètres du Pod (course au salon) */
function podKm(P) { const km = []; for (let s = 0; s <= P.duree && (km.length + 1) * 1000 <= P.dist; s++) while (podDistA(P, s) >= (km.length + 1) * 1000) km.push(s); return km; }
/* relit le fichier fabriqué et le compare à la séance : "" si tout est juste, sinon ce qui ne va pas */
function fitVerifier(W) { const A = W.attendu, F = fitLire(W.octets), p = F.pts, fcs = p.filter(x => x.fc).map(x => x.fc), d = p.reduce((a, x) => x.d == null ? a : x.d, null), L = [];
  if (p[p.length - 1].t - p[0].t !== A.duree) L.push("durée"); if ((d == null) !== (A.dist == null) || (d != null && Math.abs(d - A.dist) > 2)) L.push("distance");
  if (fcs.length !== A.fcN || (fcs.length && Math.abs(fcs.reduce((a, b) => a + b, 0) / fcs.length - A.fcMoy) > 0.5)) L.push("FC"); if (p.some(x => x.la != null) !== A.pos) L.push("tracé"); return L.join(", "); }
function fitNom(R) { return "journal-" + (R.act || "seance").normalize("NFD").replace(/[^A-Za-z0-9]/g, "") + "-" + isoJour(R.debut) + "-" + heure(R.debut).replace(":", "h") + ".fit"; }
function fitResume(W) { const A = W.attendu; return [A.dist != null ? kmTxt(A.dist) : null, chrono(A.duree), A.fcN ? "FC moy " + Math.round(A.fcMoy) : "sans FC", A.pos ? "tracé" + (A.complet ? "" : " simplifié") : "sans tracé", A.cad ? "cadence" : null, A.tours > 1 ? A.tours + " tours" : null].filter(Boolean).join(" · "); }

/* ===== ⌚ COROS en direct (essai 62) =====
   L'APK lit le compte COROS de l'utilisateur par le serveur officiel de COROS (Internet seulement si l'interrupteur ⚙️ est allumé).
   Règle des sources (décision du 09/12/2026) : chaque donnée garde son origine (📱 APK, ⌚ COROS, ⌚ Amazfit plus tard) ;
   rien n'est mélangé ni écrasé, les doublons sont comparés côte à côte.
   - Nuits COROS : réglage « coros-nuits » (liste, complétée par les fusions), une entrée par jour de réveil, à côté de « 😴 Ma nuit ».
   - Séances de muscu COROS : importées dans l'Historique comme une séance Muscu (c.importe = {montre: "COROS", labelId}),
     un exercice par note (pompes ou reps, avec l'heure de chaque répétition répartie dans la série) : elles servent de 👻 fantôme. */
const EXO_FR = { "push-ups": "Pompes", "push-up": "Pompes", "pushups": "Pompes", "push ups": "Pompes", "squats": "Squats", "squat": "Squats", "air squat": "Squats", "sumo squat": "Squat sumo", "goblet squat": "Squat goblet",
  "bench press": "Développé couché", "overhead press": "Développé militaire", "military press": "Développé militaire", "shoulder press": "Développé épaules", "dumbbell shoulder press": "Développé haltères",
  "barbell curl": "Biceps barre", "biceps curl": "Curl biceps", "dumbbell curl": "Curl haltères", "hammer curl": "Curl marteau", "triceps extension": "Extension triceps", "tricep extension": "Extension triceps",
  "plank": "Gainage", "side plank": "Gainage latéral", "lunges": "Fentes", "lunge": "Fentes", "pull-ups": "Tractions", "pull-up": "Tractions", "chin-ups": "Tractions supination", "dips": "Dips", "bench dips": "Dips sur banc",
  "crunches": "Crunchs", "crunch": "Crunchs", "sit-ups": "Relevés de buste", "sit-up": "Relevés de buste", "deadlift": "Soulevé de terre", "romanian deadlift": "Soulevé de terre roumain",
  "lateral raise": "Élévations latérales", "front raise": "Élévations frontales", "bent over row": "Rowing buste penché", "dumbbell row": "Rowing haltère", "burpees": "Burpees", "burpee": "Burpees",
  "mountain climbers": "Grimpeur", "jumping jacks": "Jumping jacks", "glute bridge": "Pont fessier", "hip thrust": "Hip thrust", "calf raise": "Mollets debout", "reverse curl": "Curl inversé barre", "lateral lunge": "Fentes latérales", "side lunge": "Fentes latérales", "leg raise": "Relevés de jambes", "russian twist": "Rotations russes",
  "stick warmup": "Échauffement au bâton", "warmup": "Échauffement", "warm up": "Échauffement", "stretch": "Étirement", "stretching": "Étirements", "rest": "Repos" };
/* nom français d'un exercice COROS (« Stick Warmup 1 » → « Échauffement au bâton 1 ») ; inconnu : le nom COROS est gardé */
function exoFr(en) { const s = String(en || "").trim(); if (!s) return "Exercice COROS"; if (/^T\d+$/.test(s)) return "Exercice COROS " + s;
  const m = s.match(/^(.*?)(\s+\d+)?$/), k = m[1].toLowerCase().replace(/\s+/g, " "); return (EXO_FR[k] ? EXO_FR[k] + (m[2] || "") : s).slice(0, 30); }
/* texte reçu de COROS : le serveur l'envoie parfois « emballé » (chaîne JSON entre guillemets, sauts de ligne écrits \n) — essai 66 */
function corosTexte(t) { let x = typeof t === "string" ? t.trim() : JSON.stringify(t || "");
  for (let k = 0; k < 2 && x.startsWith('"') && x.endsWith('"'); k++) { try { const v = JSON.parse(x); if (typeof v !== "string") break; x = v.trim(); } catch (e) { break; } }
  if (!/\n/.test(x) && /\\n/.test(x)) x = x.replace(/\\r\\n|\\n/g, "\n").replace(/\\"/g, '"').replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  return x; }
const minTxt = (s) => { if (!s) return null; const h = s.match(/(\d+)\s*h/), mi = s.match(/(\d+)\s*min/); return h || mi ? (h ? Number(h[1]) * 60 : 0) + (mi ? Number(mi[1]) : 0) : null; };
/* texte de l'outil COROS « querySleepOverview » → nuits (date = jour du réveil) */
function corosNuits(texte) { const r = []; corosTexte(texte).split(/\n\s*\n/).forEach(b => { const d = b.match(/^\s*(\d{4}-\d{2}-\d{2})\s*$/m); if (!d) return;
    const g = (re) => { const x = b.match(re); return x ? x[1].trim() : null; }, nbr = (re) => { const v = g(re); return v == null ? null : Number(v); }, fen = b.match(/Main Sleep Window:\s*(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})\s*-\s*(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/);
    const n = { src: "COROS", date: d[1], score: nbr(/Sleep Score:\s*(\d+)/), dormi: minTxt(g(/Main Sleep \(asleep\):\s*([^\n]+)/)), periode: minTxt(g(/Main Sleep Period[^:]*:\s*([^\n]+)/)), total: minTxt(g(/Daily Sleep:\s*([^\n(]+)/)),
      profond: nbr(/Deep Sleep Ratio:\s*(\d+)/), leger: nbr(/Light Sleep Ratio:\s*(\d+)/), paradoxal: nbr(/REM Ratio:\s*(\d+)/), eveille: nbr(/Awake Ratio:\s*(\d+)/), eveilMin: minTxt(g(/Awake Time:\s*([^\n]+)/)), reveils: nbr(/Awake Count[^:]*:\s*(\d+)/),
      coucher: fen ? fen[2] : null, lever: fen ? fen[4] : null, coucherJour: fen ? fen[1] : null, sieste: minTxt(g(/Naps Total:\s*([^\n(]+)/)) || 0 };
    if (n.dormi != null || n.score != null) r.push(n); }); return r; }
/* les nuits d'une montre gardées dans l'appli (une par jour : la dernière reçue), de la plus récente à la plus ancienne */
function nuitsMontre(base, src) { const par = {}; lireListe(base.reglages["coros-nuits"]).forEach(n => { if (n && n.date && (!src || n.src === src)) par[n.src + n.date] = n; });
  return Object.keys(par).map(k => par[k]).sort((a, b) => b.date.localeCompare(a.date) || a.src.localeCompare(b.src)); }
/* range des nuits reçues : une nouvelle date est ajoutée, une date déjà là est mise à jour si COROS a changé ses chiffres */
function nuitsMontreRanger(base, liste, quand) { const l = lireListe(base.reglages["coros-nuits"]).filter(Boolean), r = { aj: [], maj: [], pres: 0 };
  (liste || []).forEach(n => { const i = l.findIndex(x => x.src === n.src && x.date === n.date), nv = Object.assign({}, n, { recu: quand || 0 });
    if (i < 0) { l.push(nv); r.aj.push(n.date); } else { const a = Object.assign({}, l[i]); delete a.recu; if (stable(a) === stable(n)) r.pres++; else { l[i] = nv; r.maj.push(n.date); } } });
  l.sort((a, b) => a.date.localeCompare(b.date)); base.reglages["coros-nuits"] = JSON.stringify(l); return r; }
function nuitMontreTxt(n) { return [n.dormi != null ? hm(n.dormi * 60) + " dormi" : "", n.score != null ? "note " + n.score + "/100" : "", n.profond != null ? "profond " + n.profond + " %" : "", n.paradoxal != null ? "paradoxal " + n.paradoxal + " %" : "",
  n.reveils != null ? pl(n.reveils, "réveil") : "", n.coucher ? n.coucher + " → " + (n.lever || "?") : "", n.sieste ? "sieste " + hm(n.sieste * 60) : ""].filter(Boolean).join(" · "); }
/* 😴 noté à la main face à ⌚ montre, jour par jour (seulement les jours où les deux existent) */
function nuitsComparer(sante, base) { const moi = {}; nuits(sante).forEach(n => moi[n.date] = n); return nuitsMontre(base).filter(n => moi[n.date]).map(n => { const a = moi[n.date];
  return { date: n.date, src: n.src, moiDuree: a.duree, moiQualite: a.qualite, montreDuree: n.periode || n.dormi, montreDormi: n.dormi, score: n.score, ecart: a.duree != null && (n.periode || n.dormi) != null ? a.duree - (n.periode || n.dormi) : null }; }); }

/* texte de l'outil COROS « querySportRecords » → séances (labelId, sportType, début, durée, séries, cardio) */
function corosSeances(texte) { const r = [], vus = new Set(); corosTexte(texte).split(/\n\s*\n|\n(?=\s*\d+\.\s)|(?=\b\d+\.\s+[A-Z][^\n—]*—\s*\d{4}-\d{2}-\d{2})/).forEach(b => { const id = b.match(/LabelId:\s*(\d+)/), sp = b.match(/SportType:\s*(\d+)/), t0 = b.match(/startTimestamp=(\d+)/); if (!id || !t0) return;
    const t1 = b.match(/endTimestamp=(\d+)/), tete = b.match(/^\s*\d+\.\s*([^\n—-]+?)\s*[—-]\s*(\d{4}-\d{2}-\d{2})/m), du = b.match(/Duration:\s*([\d:]+)/), se = b.match(/Sets:\s*(\d+)/), fc = b.match(/Avg HR:\s*(\d+)/), lieu = b.match(/Location:\s*([^\n]+)/);
    const sec = du ? du[1].split(":").map(Number).reduce((a, x) => a * 60 + x, 0) : null;
    if (vus.has(id[1])) return; vus.add(id[1]);
    r.push({ labelId: id[1], sportType: sp ? Number(sp[1]) : 402, debut: Number(t0[1]) * 1000, fin: t1 ? Number(t1[1]) * 1000 : null, sport: tete ? tete[1].trim() : "", date: tete ? tete[2] : "", duree: sec, series: se ? Number(se[1]) : null, fcMoy: fc ? Number(fc[1]) : null, nom: lieu ? lieu[1].trim() : "" }); });
  return r.sort((a, b) => b.debut - a.debut); }
/* réponse de l'outil COROS « queryActivityLapData » → exercices et séries.
   COROS donne une ligne par série (répétitions > 0) puis une ligne de repos (0 répétition, même exercice), et une ligne « résumé » par exercice (sets > 0) :
   les résumés sont ignorés, sauf pour savoir si un exercice sans répétitions (échauffement, étirement) n'a que des séries tenues en secondes. */
function corosSeries(texte) { let o; try { o = typeof texte === "string" ? JSON.parse(texte) : texte; if (typeof o === "string") o = JSON.parse(o); } catch (e) { return null; } if (!o || !Array.isArray(o.lapGroups)) return null;
  const laps = [].concat(...o.lapGroups.map(g => g.laps || [])).sort((a, b) => a.lapIndex - b.lapIndex), exos = []; let paquet = [], t = 0;
  const finir = (resume) => { const nom = String(resume.exerciseNameKey || ""); if (/^rest$/i.test(nom)) { paquet = []; return; } const lignes = paquet.filter(x => x.nom === nom); paquet = paquet.filter(x => x.nom !== nom); if (!lignes.length) return;
    const nb = Number(resume.sets) || 0, toutes = lignes.length <= nb, duree = !(Number(resume.reps) > 0), series = [];
    lignes.forEach((x, i) => { const estSerie = toutes || i % 2 === 0; if (estSerie) series.push({ n: duree ? Math.round(x.time) : Number(x.reps) || 0, debut: x.t, duree: x.time, kg: x.weight > 0 ? Math.round(x.weight / 100) / 10 : 0, fcMoy: x.avgHr || null, fcMax: x.maxHr || null, repos: null });
      else if (series.length) series[series.length - 1].repos = x.time; });
    exos.push({ nomCoros: nom, exo: exoFr(nom), duree, series: series.filter(s => s.n > 0) }); };
  laps.forEach(l => { if (Number(l.sets) > 0) finir(l); else { paquet.push({ nom: String(l.exerciseNameKey || ""), t, time: Number(l.time) || 0, reps: l.reps, weight: Number(l.weight) || 0, avgHr: l.avgHr, maxHr: l.maxHr }); t += Number(l.time) || 0; } });
  return exos.filter(e => e.series.length); }
/* une séance COROS (corosSeances) + ses exercices (corosSeries) → séance de l'Historique (Muscu), prête pour la fusion */
function corosCourse(s, exos) { const notes = [], r2 = (x) => Math.round(x * 100) / 100;
  exos.forEach(e => { const s0 = e.series[0].debut, tl = [], series = [], charges = [], fcs = [], repos = [];
    e.series.forEach((x, i) => { const a = x.debut - s0, n = x.n; for (let k = 0; k < n; k++) tl.push(r2(a + (n > 1 ? k * x.duree / (n - 1) : 0)));   /* 1re répétition au début de la série, dernière à la fin : les repos tombent juste */ series.push(n); charges.push(x.kg || 0); fcs.push([null, x.fcMax, null]); if (i < e.series.length - 1 && e.series[i + 1].debut > x.debut + x.duree) repos.push(Math.round(e.series[i + 1].debut - x.debut - x.duree)); });
    const total = series.reduce((a, x) => a + x, 0), last = e.series[e.series.length - 1], temps = Math.round(last.debut + last.duree - s0), fin = s.debut + Math.round((last.debut + last.duree) * 1000);
    const d = { obj: 0, total, temps, series, tl, fcs, reposMoy: repos.length ? Math.round(repos.reduce((a, x) => a + x, 0) / repos.length) : 0, res: (e.duree ? total + " s tenues" : nb(total)) + " en " + chrono(temps) + ", " + pl(series.length, "série"),
      reglage: { comptage: e.duree ? "duree" : "toucher", cote: "deux", series: series.length, obj: 0, repos: 0, chargeType: "kg" }, coros: e.nomCoros };
    if (charges.some(x => x > 0)) { d.charges = charges; d.chargeType = "kg"; d.res += ", charge " + Math.max(...charges).toString().replace(".", ",") + " kg"; }
    let t = fin; while (notes.some(n => n.t === t)) t++; const fcMax = Math.max(0, ...e.series.map(x => x.fcMax || 0)), n = { t }; if (fcMax) n.fc = fcMax;
    if (e.exo === "Pompes") n.pompes = d; else n.reps = Object.assign({ exo: e.exo }, d); notes.push(n); });
  notes.sort((a, b) => a.t - b.t); return { id: "coros-" + s.labelId, debut: s.debut, act: "muscu", close: true, importe: { montre: "COROS", labelId: s.labelId }, notes }; }
/* importe une séance COROS dans l'Historique (fusion : rien n'est écrasé, rejouable) et crée les exercices qui manquent */
function corosImporter(base, s, exos) { const c = corosCourse(s, exos), avant = exosLire(base).map(x => x.nom), crees = [];
  exos.forEach(e => { if (e.exo !== "Pompes" && !avant.some(n => n.toLowerCase() === e.exo.toLowerCase()) && !crees.includes(e.exo)) { exoAjouter(base, e.exo); crees.push(e.exo);
      if (e.duree) { const l = exosLire(base), x = l.find(y => y.nom === e.exo); if (x) { x.comptage = "duree"; exosEcrire(base, l); } } } });
  const b = fusionner(base, { courses: [c], reglages: {} }); return { course: c, ajoutee: b.seances.aj > 0, notesAj: b.notes.aj, crees }; }


/* ===== ⌚ Amazfit par Santé Connect (essai 94, 20/12/2026) =====
   L'APK lit Santé Connect (sans Internet) : la montre Amazfit y écrit par l'appli Zepp. Données gardées à part (réglage « amazfit-jours »,
   une entrée par jour de réveil), jamais mélangées à celles de l'appli ni de COROS. Chaque appareil est comparé à SA propre moyenne.
   Paquet reçu de la partie Android : { src:[paquets], sl:[{s,e,i,st:[[type,s,e]…]}], hr, hrv, o2, rr:[[t,v,i]…] (pendant les nuits), rhr:[[t,v,i]], pas:[[t,v,i]] }.
   Types de phases Santé Connect : 1 éveillé, 2 endormi, 3 hors du lit, 4 léger, 5 profond, 6 paradoxal, 7 éveillé au lit. */
function scSource(p) { p = String(p || ""); return /huami|zepp|amazfit/i.test(p) ? "Amazfit" : /coros/i.test(p) ? "COROS" : /com\.mi\.health|xiaomi/i.test(p) ? "Mi Fitness" : /google\.android\.apps\.fitness/.test(p) ? "Google Fit" : /samsung/i.test(p) ? "Samsung Health" : /healthdata|^android$/.test(p) ? "Téléphone" : p; }
/* minutes couvertes par des intervalles [début, fin] (les chevauchements ne comptent qu'une fois) */
function minutesUnion(iv) { const l = iv.filter(x => x && x[1] > x[0]).sort((a, b) => a[0] - b[0]); let tot = 0, d = null, f = null;
  l.forEach(([a, b]) => { if (f == null || a > f) { if (f != null) tot += f - d; d = a; f = b; } else if (b > f) f = b; }); if (f != null) tot += f - d; return Math.round(tot / 60000); }
/* jour de réveil d'une période de sommeil : finie après 20 h = nuit suivante ; finie entre 11 h et 20 h = sieste du jour */
function scJourNuit(fin) { const d = new Date(fin), h = d.getHours(); if (h >= 20) return { date: isoJour(fin + 6 * 3600e3), sieste: false }; return { date: isoJour(fin), sieste: h >= 11 }; }
function scJours(o, quel) { quel = quel || "Amazfit"; if (!o || !Array.isArray(o.src)) return []; const ok = new Set(o.src.map((p, i) => scSource(p) === quel ? i : -1).filter(i => i >= 0)); if (!ok.size) return [];
  const pris = (l) => (Array.isArray(l) ? l : []).filter(x => Array.isArray(x) && ok.has(x[2])), J = {}, jour = (d) => J[d] || (J[d] = { src: quel, date: d });
  const moy = (v) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, r1 = (x) => x == null ? null : Math.round(x * 10) / 10;
  const per = {}; (o.sl || []).filter(x => x && ok.has(x.i) && x.e > x.s).forEach(x => { const k = scJourNuit(x.e); if (k.sieste) { const j = jour(k.date); j.sieste = (j.sieste || 0) + minutesUnion([[x.s, x.e]]); return; } (per[k.date] = per[k.date] || []).push(x); });
  Object.keys(per).forEach(d => { const L = per[d], j = jour(d), st = (types) => [].concat(...L.map(x => (x.st || []).filter(t => types.includes(t[0])).map(t => [t[1], t[2]])));
    const a = Math.min(...L.map(x => x.s)), b = Math.max(...L.map(x => x.e)), avecPhases = L.some(x => (x.st || []).length);
    Object.assign(j, { debut: a, fin: b, coucher: heure(a), lever: heure(b), periode: minutesUnion(L.map(x => [x.s, x.e])), phases: L.length,
      dormi: avecPhases ? minutesUnion(st([2, 4, 5, 6])) : minutesUnion(L.map(x => [x.s, x.e])), profond: avecPhases ? minutesUnion(st([5])) : null, leger: avecPhases ? minutesUnion(st([2, 4])) : null,
      paradoxal: avecPhases ? minutesUnion(st([6])) : null, eveil: avecPhases ? minutesUnion(st([1, 3, 7])) : null });
    const dans = (l) => pris(l).filter(x => L.some(s => x[0] >= s.s && x[0] <= s.e)).map(x => x[1]);
    const v = dans(o.hrv), f = dans(o.hr), ox = dans(o.o2), rr = dans(o.rr);
    if (v.length) Object.assign(j, { vfc: Math.round(moy(v)), vfcMin: Math.round(Math.min(...v)), vfcMax: Math.round(Math.max(...v)), vfcN: v.length });
    if (f.length) Object.assign(j, { fcMin: Math.min(...f), fcMoy: Math.round(moy(f)) });
    if (ox.length) Object.assign(j, { spo2: r1(moy(ox)), spo2Min: r1(Math.min(...ox)) });
    if (rr.length) j.resp = r1(moy(rr)); });
  pris(o.rhr).sort((a, b) => a[0] - b[0]).forEach(x => { jour(isoJour(x[0])).fcRepos = x[1]; });
  pris(o.pas).forEach(x => { const j = jour(isoJour(x[0])); j.pas = (j.pas || 0) + x[1]; });
  return Object.keys(J).sort().map(d => J[d]); }
/* les jours Amazfit gardés (un par date : le dernier reçu), du plus récent au plus ancien */
function amazfitJours(base) { const par = {}; lireListe(base.reglages["amazfit-jours"]).forEach(j => { if (j && j.date && (!par[j.date] || (j.recu || 0) >= (par[j.date].recu || 0))) par[j.date] = j; });
  return Object.keys(par).sort().reverse().map(k => par[k]); }
/* range les jours lus : nouveau = ajouté ; déjà là et changé (montre synchronisée plus tard) = mis à jour ; le jour en cours n'efface rien de déjà lu */
function amazfitRanger(base, liste, quand) { const par = {}; amazfitJours(base).forEach(j => par[j.date] = j); const r = { aj: [], maj: [], pres: 0 };
  (liste || []).forEach(n => { const a = par[n.date], nv = Object.assign({}, a || {}, n, { recu: quand || 0 }); if (!a) { par[n.date] = nv; r.aj.push(n.date); return; }
    const x = Object.assign({}, a), y = Object.assign({}, nv); delete x.recu; delete y.recu; if (stable(x) === stable(y)) r.pres++; else { par[n.date] = nv; r.maj.push(n.date); } });
  base.reglages["amazfit-jours"] = JSON.stringify(Object.keys(par).sort().map(k => par[k])); return r; }
/* ⌚ VFC de nuit COROS (outil querySleepHrv) : { date, vfc, bas, haut, ref } */
function corosVfc(texte) { const r = []; const t = corosTexte(texte).split(/Sleep HRV Time Series/)[0];
  t.replace(/(\d{4}-\d{2}-\d{2}):\s*\n\s*HRV Avg:\s*(\d+(?:\.\d+)?)\s*ms[^\n]*(?:\n\s*Normal Range:\s*(\d+)\s*-\s*(\d+)\s*ms)?(?:\n\s*Baseline:\s*(\d+)\s*ms)?/g, (m, d, v, a, b, c) => { r.push({ src: "COROS", date: d, vfc: Number(v), bas: a ? Number(a) : null, haut: b ? Number(b) : null, ref: c ? Number(c) : null }); return m; });
  return r; }
function corosVfcListe(base) { const par = {}; lireListe(base.reglages["coros-vfc"]).forEach(j => { if (j && j.date && j.vfc != null) par[j.date] = j; }); return Object.keys(par).sort().reverse().map(k => par[k]); }
function corosVfcRanger(base, liste) { const par = {}; corosVfcListe(base).forEach(j => par[j.date] = j); let n = 0; (liste || []).forEach(j => { if (!par[j.date] || stable(par[j.date]) !== stable(j)) n++; par[j.date] = j; });
  base.reglages["coros-vfc"] = JSON.stringify(Object.keys(par).sort().map(k => par[k])); return n; }
/* écart à sa propre moyenne (les ≤ 7 valeurs précédentes, 3 au moins) : 🟢 ≥ −10 %, 🟠 ≥ −20 %, 🔴 en dessous */
function ecartPropre(serie, date, v) { if (v == null) return null; const av = serie.filter(x => x.date < date && x.v != null).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7).map(x => x.v);
  if (av.length < 3) return { v, ref: null, pc: null, feu: "", n: av.length }; const ref = av.reduce((a, b) => a + b, 0) / av.length, pc = Math.round((v / ref - 1) * 100);
  return { v, ref: Math.round(ref), pc, feu: pc >= -10 ? "🟢" : pc >= -20 ? "🟠" : "🔴", n: av.length }; }
/* ⚖️ Matin comparé : H10 (test VFC du réveil) | ⌚ COROS (VFC de la nuit) | ⌚ Amazfit (VFC de la nuit), une ligne par jour de réveil */
function matinCompare(base, nb) { const T = vfcTests(base).filter(e => e.type === "reveil" && e.fiable), parJ = {};
  T.forEach(e => { const d = isoJour(e.t); if (!parJ[d]) parJ[d] = e; });   // le 1er test du matin compte
  const h10 = Object.keys(parJ).map(d => ({ date: d, v: parJ[d].rmssd, pos: vfcPos(parJ[d]), fc: parJ[d].fc })), co = corosVfcListe(base).map(j => ({ date: j.date, v: j.vfc })), am = amazfitJours(base).map(j => ({ date: j.date, v: j.vfc, fc: j.fcMin }));
  const dates = Array.from(new Set([].concat(h10, co, am).filter(x => x.v != null).map(x => x.date))).sort().reverse().slice(0, nb || 14);
  return dates.map(d => { const a = h10.find(x => x.date === d), c = co.find(x => x.date === d), z = am.find(x => x.date === d);
    return { date: d, h10: a ? Object.assign(ecartPropre(h10.filter(x => x.pos === a.pos), d, a.v), { fc: a.fc, pos: a.pos }) : null, coros: c ? ecartPropre(co, d, c.v) : null, amazfit: z && z.v != null ? Object.assign(ecartPropre(am, d, z.v), { fc: z.fc }) : null }; }); }
function ecartCellTxt(e) { if (!e) return "–"; return String(Math.round(e.v)).replace(".", ",") + " ms" + (e.pc != null ? " (" + (e.pc > 0 ? "+" : "") + e.pc + " % " + e.feu + ")" : " (moyenne : " + e.n + "/3 jours)"); }
function amazfitTxt(base, nbj) { const L = amazfitJours(base).slice(0, nbj || 14), M = matinCompare(base, nbj || 14), j2 = (d) => d.slice(8) + "/" + d.slice(5, 7), hmn = (m) => m == null ? "–" : hm(m * 60);
  const t = ["⌚ AMAZFIT (Santé Connect) ET MATIN COMPARÉ — " + dateHeure(Date.now()), "", "⚖️ MATIN COMPARÉ (écart à la moyenne de chaque appareil sur ses 7 jours précédents)", "Réveil | H10 réveil (VFC, FC) | COROS nuit | Amazfit nuit (VFC, FC min)"];
  M.forEach(r => t.push(j2(r.date) + " | " + (r.h10 ? ecartCellTxt(r.h10) + ", FC " + r.h10.fc : "–") + " | " + ecartCellTxt(r.coros) + " | " + (r.amazfit ? ecartCellTxt(r.amazfit) + (r.amazfit.fc ? ", FC min " + r.amazfit.fc : "") : "–")));
  t.push("", "😴 NUITS AMAZFIT", "Réveil | Coucher → lever | Dormi | Profond | Léger | Paradoxal | Éveillé | Phases | Sieste");
  L.filter(j => j.dormi != null || j.sieste).forEach(j => t.push(j2(j.date) + " | " + (j.coucher ? j.coucher + " → " + j.lever : "–") + " | " + hmn(j.dormi) + " | " + (j.profond != null ? j.profond + " min" : "–") + " | " + (j.leger != null ? j.leger + " min" : "–") + " | " + (j.paradoxal != null ? j.paradoxal + " min" : "–") + " | " + (j.eveil != null ? j.eveil + " min" : "–") + " | " + (j.phases || "–") + " | " + (j.sieste ? j.sieste + " min" : "–")));
  t.push("", "❤️ CŒUR ET SOUFFLE DE LA NUIT (AMAZFIT)", "Réveil | VFC moy (min-max, mesures) | FC min / moy | FC repos | SpO2 moy (min) | Respiration | Pas du jour");
  L.forEach(j => t.push(j2(j.date) + " | " + (j.vfc != null ? j.vfc + " ms (" + j.vfcMin + "-" + j.vfcMax + ", " + j.vfcN + ")" : "–") + " | " + (j.fcMin != null ? j.fcMin + " / " + j.fcMoy : "–") + " | " + (j.fcRepos != null ? j.fcRepos : "–") + " | " + (j.spo2 != null ? String(j.spo2).replace(".", ",") + " % (" + String(j.spo2Min).replace(".", ",") + ")" : "–") + " | " + (j.resp != null ? String(j.resp).replace(".", ",") + " /min" : "–") + " | " + (j.pas != null ? nb(j.pas) : "–")));
  return t.join("\n"); }

/* ===== 🧪 Test montre (22/12/2026) : bilan et rapport à partir des évènements notés par le téléphone =====
   T = {actif, debut, fin, raison, sonde, micro, dessus, vol, volMax, evts: [{t, q, ok: 1 / 0 / −1 (étape), r}]} */
const TEST_BOUTONS = [["annonce", "🔊 Annonce", "touche le milieu de l'écran"], ["micro", "🎙️ Micro", "bord gauche, bouton Micro"], ["sensation", "💬 Sensation", "bord gauche"], ["eau", "💧 Eau", "bord droit"], ["erable", "🥤 Érable", "bord droit"], ["raisin", "🍇 Raisin", "bord droit"], ["musique", "🎵 Musique", "bord du bas"]];
function testMontreBilan(T) { const E = (T && T.evts) || []; return TEST_BOUTONS.map(([q, nom, ou]) => { const l = E.filter(e => e.q === q), k = l.filter(e => e.ok === 0), o = l.filter(e => e.ok === 1), d = k[k.length - 1]; return { q, nom, ou, ok: o.length, ko: k.length, etat: k.length ? "❌" : o.length ? "✅" : "⬜", cause: d ? d.r : "" }; }); }
function testMontreTxt(T, version) { const E = (T && T.evts) || [], B = testMontreBilan(T), nom = (q) => (TEST_BOUTONS.find(b => b[0] === q) || [0, q])[1], oui = (x) => x ? "oui" : "NON";
  if (!T || !T.debut) return "🧪 TEST MONTRE : pas encore fait.";
  const L = ["🧪 TEST MONTRE — " + dateHeure(T.debut) + (version ? " (APK " + version + ")" : ""), T.actif ? "Test en cours" : "Durée " + gm(Math.round((T.fin - T.debut) / 1000)) + (T.raison ? " · fin : " + T.raison : ""),
    "Téléphone : micro autorisé " + oui(T.micro) + " · par-dessus les autres applis " + oui(T.dessus) + " · volume " + T.vol + "/" + T.volMax, "", "Bouton | Résultat | Réussis | Ratés | Dernière cause"];
  B.forEach(b => L.push(b.nom + " | " + (b.etat === "⬜" ? "⬜ pas essayé" : b.etat) + " | " + b.ok + " | " + b.ko + " | " + (b.cause || "–")));
  L.push("", "Dans l'ordre :", "Heure | Bouton | Ce qui s'est passé"); E.forEach(e => L.push(heureS(e.t) + " | " + nom(e.q) + " | " + (e.ok === 1 ? "✅ " : e.ok === 0 ? "❌ " : "") + e.r)); if (!E.length) L.push("aucun appui reçu : la montre n'a pas joint le Journal, ou l'extension n'est pas en 2.1.0");
  if (T.sonde) L.push("", "Dernier relevé de la montre : " + T.sonde); return L.join("\n"); }

/* ===== 🎾 Enregistreur de coups (22/12/2026) : gestes à vide, montre Amazfit au poignet droit + Pod 2 au pied =====
   T = {debut, series: [{serie, t, ms, nG, nA, trou, tops, codes, etapes, d: [t/2, ax, ay, az, gx, gy, gz, …], complet}], pod: [[heure, message hexa]…]}
   Chaque geste = le plus fort pic de rotation après la vibration. Sa forme (13 instants autour du pic, rotation + direction de l'accélération)
   est comparée au geste moyen de chaque coup ; en apprentissage, le geste jugé est retiré de la moyenne. */
const COUP_NOMS = { D: "Coup droit", R: "Revers", S: "Service" }, COUP_SERIES = [["droit", "Coup droit"], ["revers", "Revers"], ["service", "Service"], ["melange", "Mélange (vérification)"], ["pieds", "Déplacements (Pod)"]];
const COUP_K = 13, COUP_AV = 500, COUP_AP = 400;
function coupLignes(s) { const d = s.d || [], L = []; for (let i = 0; i + 6 < d.length; i += 7) L.push({ t: d[i] * 2, a: [d[i + 1] / 100, d[i + 2] / 100, d[i + 3] / 100], g: [d[i + 4] / 10, d[i + 5] / 10, d[i + 6] / 10] }); return L; }
const norme = (v) => Math.hypot(v[0], v[1], v[2]);
/* valeur à l'instant t (droite entre deux mesures) */
function coupA(L, t, k) { let a = 0, b = L.length - 1; if (t <= L[0].t) return L[0][k]; if (t >= L[b].t) return L[b][k]; while (b - a > 1) { const m = (a + b) >> 1; if (L[m].t <= t) a = m; else b = m; } const u = (t - L[a].t) / Math.max(1, L[b].t - L[a].t); return L[a][k].map((x, i) => x + (L[b][k][i] - x) * u); }
function coupForme(L, tp) { const g = [], a = []; for (let i = 0; i < COUP_K; i++) { const t = tp - COUP_AV + (COUP_AV + COUP_AP) * i / (COUP_K - 1); g.push(coupA(L, t, "g")); a.push(coupA(L, t, "a")); } const gm = Math.max(1, ...g.map(norme)), v = []; g.forEach(x => x.forEach(y => v.push(y / gm))); a.forEach(x => { const m = norme(x) || 1; x.forEach(y => v.push(0.5 * y / m)); }); return { g, a, v }; }
function coupGestes(s) { const L = coupLignes(s); if (L.length < 20) return []; const fin = L[L.length - 1].t;
  return (s.tops || []).map((t0, i) => { const z = Math.min(fin, t0 + (s.ms || 3000) + 150); let p = null; L.forEach(x => { if (x.t >= t0 + 150 && x.t <= z && (!p || norme(x.g) > norme(p.g))) p = x; }); if (!p) return null; const f = coupForme(L, p.t); return { i: i + 1, code: (s.codes || "")[i] || "?", t: p.t, delai: p.t - t0, pic: Math.round(norme(p.g)), g: f.g, a: f.a, v: f.v }; }).filter(Boolean); }
const coupMoy = (L) => L[0].map((_, i) => L.reduce((a, x) => a + x[i], 0) / L.length), coupDist = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) * (x - b[i]), 0));
function coupDeviner(v, ref) { const d = Object.keys(ref).map(c => [c, coupDist(v, ref[c])]).sort((x, y) => x[1] - y[1]); return { code: d[0][0], sur: d.length > 1 ? Math.round((1 - d[0][1] / d[1][1]) * 100) : 0 }; }
/* messages du Pod entre deux heures : pas, distance (m), cadence moyenne, nombre de messages */
function coupPod(P, a, b) { const L = (P || []).filter(x => x[0] >= a && x[0] <= b && /^DA/.test(x[1])).map(x => { const o = x[1].match(/../g).map(y => parseInt(y, 16)); return { t: x[0], d: o[2] + o[3] * 256 + o[4] * 65536 + o[5] * 16777216, c: o[7] >> 4 | o[8] << 4 }; }); if (L.length < 2) return { n: L.length, dist: 0, pas: 0, cad: 0 }; let pas = 0; for (let i = 1; i < L.length; i++) { const dt = (L[i].t - L[i - 1].t) / 60000; if (dt < 0.1) pas += L[i].c * dt; } const c = L.filter(x => x.c); return { n: L.length, dist: Math.max(0, (L[L.length - 1].d - L[0].d) / 100), pas: Math.round(pas), cad: c.length ? Math.round(c.reduce((s, x) => s + x.c, 0) / c.length) : 0 }; }
function coupsBilan(T) { const S = {}; ((T && T.series) || []).filter(s => s.complet !== false && s.d && s.d.length > 140).forEach(s => { if (!S[s.serie] || S[s.serie].t < s.t) S[s.serie] = s; });
  const B = { debut: (T && T.debut) || 0, series: [], coups: {}, melange: null, pieds: null, seuil: 0, appris: null }, G = {};
  COUP_SERIES.forEach(([id, nom]) => { const s = S[id]; if (!s) return; const L = coupLignes(s), dur = L[L.length - 1].t / 1000; B.series.push({ id, nom, n: L.length, hz: Math.round(L.length / dur), brutG: Math.round((s.nG || 0) / dur), brutA: Math.round((s.nA || 0) / dur), trou: s.trou || 0, gyro: L.some(x => norme(x.g) > 5), sature: L.filter(x => Math.max(...x.g.map(Math.abs)) > 3270).length }); });
  ["droit", "revers", "service"].forEach(id => { if (S[id]) { const l = coupGestes(S[id]); if (l.length >= 3) G[l[0].code] = l; } });
  const codes = Object.keys(G); codes.forEach(c => { const l = G[c], pics = l.map(x => x.pic).sort((a, b) => a - b); B.coups[c] = { n: l.length, picMed: pics[pics.length >> 1], picMin: pics[0], picMax: pics[pics.length - 1], g: l[0].g.map((_, k) => coupMoy(l.map(x => x.g[k]))), a: l[0].a.map((_, k) => coupMoy(l.map(x => x.a[k]))), gestes: l }; });
  if (codes.length) B.seuil = Math.round(Math.min(...codes.map(c => B.coups[c].picMed)) / 2);
  if (codes.length >= 2) { let ok = 0, tot = 0; codes.forEach(c => G[c].forEach((x, i) => { const ref = {}; codes.forEach(k => { ref[k] = coupMoy(G[k].filter((_, j) => k !== c || j !== i).map(y => y.v)); }); x.trouve = coupDeviner(x.v, ref); tot++; if (x.trouve.code === c) ok++; })); B.appris = { ok, tot };
    if (S.melange) { const ref = {}; codes.forEach(k => { ref[k] = coupMoy(G[k].map(y => y.v)); }); const l = coupGestes(S.melange).filter(x => ref[x.code]); l.forEach(x => { x.trouve = coupDeviner(x.v, ref); }); B.melange = { ok: l.filter(x => x.trouve.code === x.code).length, tot: l.length, gestes: l }; } }
  if (S.pieds) { const s = S.pieds, L = coupLignes(s); let faux = 0, der = -9999; if (B.seuil) L.forEach(x => { if (norme(x.g) > B.seuil && x.t - der > 1000) { faux++; der = x.t; } }); B.pieds = { faux: B.seuil ? faux : null, etapes: (s.etapes || []).map((e, i) => Object.assign({ nom: e }, coupPod(T.pod, s.t + s.tops[i], s.t + s.tops[i] + s.ms))) }; }
  return B; }
function coupsVerdict(B) { const m = B.melange; if (!B.series.length) return "Rien reçu de la montre pour l'instant."; if (B.series.some(s => !s.gyro)) return "⚠️ La montre ne donne pas la rotation : copie le rapport."; if (!m) return B.appris ? "Gestes reconnus pendant l'apprentissage : " + B.appris.ok + " sur " + B.appris.tot + ". Il manque la série Mélange pour vérifier." : "Continue les séries sur la montre."; const p = m.ok / Math.max(1, m.tot); return (p >= 0.9 ? "✅" : p >= 0.7 ? "🟠" : "🔴") + " Mélange : " + m.ok + " gestes reconnus sur " + m.tot + "."; }
function coupsTxt(T, version) { const B = coupsBilan(T), R = (x) => Math.round(x), L = ["🎾 RAPPORT ENREGISTREUR DE COUPS (à vide) — " + (B.debut ? dateHeure(B.debut) : "pas de date") + (version ? " (APK " + version + ")" : ""), "Montre au poignet droit, revers à 2 mains.", coupsVerdict(B)];
  L.push("", "CAPTEURS", "Série | mesures | par s | rotation brute/s | accélération brute/s | plus long trou"); B.series.forEach(s => L.push(s.nom + " | " + s.n + " | " + s.hz + " | " + s.brutG + " | " + s.brutA + " | " + s.trou + " ms" + (s.gyro ? "" : " | PAS DE ROTATION") + (s.sature ? " | " + s.sature + " mesures au maximum du capteur" : "")));
  const inc = ((T && T.series) || []).filter(s => s.complet === false); if (inc.length) L.push("Séries reçues en partie : " + inc.map(s => s.serie).join(", "));
  Object.keys(B.coups).forEach(c => { const k = B.coups[c]; L.push("", COUP_NOMS[c].toUpperCase() + " : " + k.n + " gestes · pic de rotation " + k.picMed + " °/s (" + k.picMin + " à " + k.picMax + ")", "Moyenne (ms | rotation x y z °/s | accélération x y z m/s²)"); k.g.forEach((g, i) => L.push(R(-COUP_AV + (COUP_AV + COUP_AP) * i / (COUP_K - 1)) + " | " + g.map(R).join(" ") + " | " + k.a[i].map(v1).join(" "))); L.push("Gestes (n° pic délai trouvé) : " + k.gestes.map(x => x.i + " " + x.pic + " " + x.delai + (x.trouve ? " " + x.trouve.code + (x.trouve.code === c ? "" : "❌") : "")).join(" · ")); });
  if (B.appris) L.push("", "APPRENTISSAGE : " + B.appris.ok + " sur " + B.appris.tot + " · seuil d'un coup " + B.seuil + " °/s");
  if (B.melange) L.push("MÉLANGE : " + B.melange.ok + " sur " + B.melange.tot + " (demandé→trouvé pic marge %) : " + B.melange.gestes.map(x => x.code + "→" + x.trouve.code + (x.code === x.trouve.code ? "" : "❌") + " " + x.pic + " " + x.trouve.sur).join(" · "));
  if (B.pieds) { L.push("", "DÉPLACEMENTS (Pod 2)", "Exercice | messages | pas | distance | cadence moy"); B.pieds.etapes.forEach(e => L.push(e.nom + " | " + e.n + " | " + e.pas + " | " + v1(e.dist) + " m | " + e.cad)); if (B.pieds.faux != null) L.push("Faux coups comptés par la montre pendant les déplacements : " + B.pieds.faux); }
  L.push("", "Messages du Pod gardés : " + ((T && T.pod) || []).length); return L.join("\n"); }
/* le geste moyen de chaque coup, envoyé à la montre pour le mode Jouer (centièmes ; r = distance au-delà de laquelle c'est « autre ») */
function coupsModele(T) { const B = coupsBilan(T), C = B.coups; if (!C.D || !C.R || !C.S) return null; const ref = {}, r = {}; ["D", "R", "S"].forEach(c => { const m = coupMoy(C[c].gestes.map(x => x.v)); ref[c] = m.map(x => Math.round(x * 100)); r[c] = Math.round(100 * Math.max(1.2, 1.6 * Math.max(...C[c].gestes.map(x => coupDist(x.v, m))))); }); return { seuil: B.seuil, ref, r, src: B.debut }; }

/* ----- 🎾 28/12/2026 : apprendre avec de VRAIES balles. La montre envoie 20 gestes du même coup (série vraidroit, vrairevers ou vraiservice ;
   d = [t, pic, 78 entiers de la forme] à la suite). Les gestes trop différents (ramasser une balle…) sont écartés avant de faire le geste moyen. ----- */
const COUP_DEFAUT = {"seuil":478,"ref":{"D":[-10,7,-19,-19,2,-17,-25,-1,-17,-27,-6,-19,-20,-24,-27,10,-65,-32,59,-78,-3,71,-44,55,31,-9,63,2,8,35,-5,10,14,-6,6,2,-4,2,-7,-17,-46,-11,-14,-42,-23,0,-34,-36,21,-17,-42,33,-3,-38,47,-6,-16,42,-20,-18,40,-23,-20,49,-3,-8,40,23,19,26,29,31,7,34,36,-6,29,40],"R":[-5,-22,18,-11,-21,9,-14,-15,-2,-12,-5,-12,-11,6,-22,-14,28,-45,-46,66,-44,-29,96,-3,-6,70,25,9,42,38,18,11,26,15,-5,8,4,-8,2,28,-41,8,36,-33,9,38,-26,19,38,-20,26,43,-14,22,50,-5,2,38,-27,-17,10,-35,-34,37,-32,11,30,-23,-33,-8,3,-49,-40,7,-29,-47,-1,-16],"S":[-13,14,33,-16,11,30,-26,8,23,-40,6,6,-52,-8,-34,-26,-47,-67,27,-83,-40,43,-82,37,-17,-37,40,-17,-19,23,-14,-5,11,-8,7,3,1,14,-3,-23,-44,-7,-30,-23,-33,-17,-1,-47,2,7,-50,27,1,-42,44,-23,-2,29,-9,-40,49,-11,2,46,-17,10,41,-16,23,38,-21,24,37,-32,12,33,-37,-6]},"r":{"D":190,"R":190,"S":190},"src":0};
const COUP_VRAIS = { vraidroit: "D", vrairevers: "R", vraiservice: "S" }, COUP_PAQUET = 80;
const distC = (a, b) => { let s = 0; for (let i = 0; i < b.length; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return Math.sqrt(s); };
function coupVrai(s) { const code = s && COUP_VRAIS[s.serie], d = (s && s.d) || [], G = []; if (!code || s.complet === false) return null; for (let i = 0; i + COUP_PAQUET <= d.length; i += COUP_PAQUET) G.push({ pic: d[i + 1], v: d.slice(i + 2, i + COUP_PAQUET) });
  if (G.length < 8) return { code, t: s.t, n: G.length, rate: "seulement " + pl(G.length, "geste") }; const med = (l) => l.slice().sort((a, b) => a - b)[l.length >> 1]; let c = null; G.forEach(x => { const m = med(G.map(y => distC(x.v, y.v))); if (!c || m < c.m) c = { x, m }; });
  const lim = Math.min(300, Math.max(110, 1.7 * c.m)), K = G.filter(x => distC(x.v, c.x.v) <= lim); if (K.length < 8 || K.length < G.length / 2) return { code, t: s.t, n: G.length, rate: "gestes trop différents (" + K.length + " semblables sur " + G.length + ")" };
  const ref = K[0].v.map((_, i) => Math.round(K.reduce((a, x) => a + x.v[i], 0) / K.length)), ds = K.map(x => distC(x.v, ref)).sort((a, b) => a - b); return { code, t: s.t, n: G.length, gardes: K.length, pic: med(K.map(x => x.pic)), ref, r: Math.round(Math.max(130, Math.min(260, 1.35 * ds[Math.floor(0.9 * (ds.length - 1))]))), ex: K.map(x => x.v) }; }
function coupTrier(v, m) { let c1 = "", d1 = 1e9, d2 = 1e9; for (const c in m.ref) { const d = distC(v, m.ref[c]); if (d < d1) { d2 = d1; d1 = d; c1 = c; } else if (d < d2) d2 = d; } return { code: d1 > ((m.r && m.r[c1]) || 190) ? "A" : c1, sur: Math.round((1 - d1 / d2) * 100), dist: Math.round(d1) }; }
/* V = {D, R, S} appris avec de vraies balles (gardé dans reglages["coups-vrais"]) ; les coups pas encore appris gardent le modèle d'avant */
function coupsModeleVrai(base, V) { const L = Object.keys(V || {}).filter(c => V[c] && V[c].ref); if (!L.length) return null; const b = base && base.ref && base.ref.D && base.ref.R && base.ref.S ? base : COUP_DEFAUT, m = { seuil: b.seuil, ref: Object.assign({}, b.ref), r: Object.assign({}, b.r), src: Math.max(...L.map(c => V[c].t)), vrai: L.sort().join("") }; L.forEach(c => { m.ref[c] = V[c].ref; m.r[c] = V[c].r; }); return m; }
/* ajoute les séries reçues à V. Rend {V, neuf, essais: [{code, t, n, gardes, juste, rate}]} ; juste = gestes reconnus quand chacun est jugé sans lui-même */
function coupsApprendre(series, V, base) { const N1 = Object.assign({}, V), E = []; let neuf = false; const fait = (series || []).filter(s => COUP_VRAIS[s.serie] && s.complet !== false).sort((a, b) => a.t - b.t).map(coupVrai).filter(Boolean);
  fait.forEach(x => { const vieux = N1[x.code]; if (vieux && vieux.t >= x.t) return; if (x.rate) { E.push(x); return; } neuf = true; N1[x.code] = { t: x.t, n: x.n, gardes: x.gardes, pic: x.pic, ref: x.ref, r: x.r }; E.push(x); });
  const m = coupsModeleVrai(base, N1); E.forEach(x => { if (!x.ex || !m) return; const k = x.ex.length; x.juste = x.ex.filter(v => { const M2 = { ref: Object.assign({}, m.ref, { [x.code]: x.ref.map((y, i) => (y * k - v[i]) / (k - 1)) }), r: m.r }; return coupTrier(v, M2).code === x.code; }).length; if (N1[x.code] && N1[x.code].t === x.t) N1[x.code].juste = x.juste; delete x.ex; }); return { V: N1, neuf, essais: E }; }
function coupsVraisTxt(V) { return ["D", "R", "S"].filter(c => V && V[c]).map(c => COUP_NOMS[c] + " : " + V[c].gardes + " gestes gardés sur " + V[c].n + ", " + (V[c].juste == null ? "?" : V[c].juste) + " reconnus, " + V[c].pic + " °/s (" + dateHeure(V[c].t) + ")").join(" · "); }

/* ===== 🎾 Tennis réel (22/12/2026) : coups de la montre (mode Jouer), impacts de la ceinture, déplacements du Pod 2 =====
   R.coups = {debut, fin, l: [[seconde de la séance, code D R S A, pic °/s, marge %, distance]…], tot, bat, noir, trou, reprises, manque, vrai}
   R.depl = {total, pas, cat: {lat, av, mouv, sur, arret: {s, m}}, juste, appris, ceinture} */
const COUP_TOUS = [["D", "Coup droit"], ["R", "Revers"], ["S", "Service"], ["A", "Autres gestes"]];
function coupsTot(l) { const t = { D: 0, R: 0, S: 0, A: 0 }; l.forEach(x => { if (x[1] in t) t[x[1]]++; }); return t; }
/* 🧊 accéléromètre figé (27/12/2026) : la forme d'un geste garde 13 directions de l'accélération (valeurs 39 à 77). Toutes identiques = capteur figé.
   Rend {n: gestes vérifiables, fige, de, a (secondes de la séance)} : marche aussi pour les anciennes séances, dont les gestes sont encore sur le téléphone. */
function coupFige(x) { const v = x.slice(5 + 39, 5 + 78); if (v.length < 39) return null; for (let i = 3; i < 39; i++) if (v[i] !== v[i % 3]) return false; return true; }
function coupsFiges(L) { const o = { n: 0, fige: 0, de: null, a: null }; L.forEach(x => { if (x[1] == null) return; o.n++; if (x[1]) { o.fige++; if (o.de == null) o.de = x[0]; o.a = x[0]; } }); return o; }
/* paquets d'une partie → une partie */
function coupsPartie(P) { if (!P || !P.length) return null; const vus = new Map(); P.forEach(p => vus.set(p.k, p)); const L = [...vus.values()].sort((a, b) => a.k - b.k), d = L[L.length - 1], l = [].concat(...L.map(p => p.l || [])).sort((a, b) => a[0] - b[0]);
  return { debut: L[0].t, fin: d.fin || L[0].t + (l.length ? l[l.length - 1][0] : 0), finie: !!d.fin, l, bat: [(L[0].bat || [])[0], (d.bat || [])[1]], noir: d.noir || 0, trou: d.trou || 0, reprises: d.reprises || 0, veille: !!d.veille, ext: !!d.ext, mini: !!d.mini, cap: d.cap || '', trous: d.trous || [], pauses: d.pauses || [], m: d.m || null, ma: d.ma || null, figes: d.figes || null, relances: d.relances || 0, manque: d.k + 1 - L.length }; }
const finRec = (R) => R.fin || R.debut + ((R.l || []).length ? R.l[R.l.length - 1][0] * 1000 : 0);
/* range dans la séance les coups joués pendant celle-ci. Rend vrai si quelque chose a changé. */
function coupsRanger(R, parties, modele) { const T = modele && modele.vrai ? modele : null; if (T) parties = (parties || []).map(p => p && Object.assign({}, p, { l: p.l.map(x => { if (x.length < 83) return x; const q = coupTrier(x.slice(5, 83), T); return [x[0], q.code, x[2], q.sur, q.dist].concat(x.slice(5)); }) }));   // le tri est refait avec les vraies balles
  const fin = finRec(R), P = (parties || []).filter(p => p && Math.min(fin, Math.max(p.fin, p.debut + 1000)) - Math.max(R.debut, p.debut) > 0); if (!P.length) return false;
  const l = [].concat(...P.map(p => p.l.map(x => [Math.round((p.debut + x[0] - R.debut) / 100) / 10, x[1], x[2], x[3], x[4]]))).filter(x => x[0] >= 0 && x[0] * 1000 <= fin - R.debut).sort((a, b) => a[0] - b[0]);
  const fg = coupsFiges([].concat(...P.map(p => p.l.map(x => [Math.round((p.debut + x[0] - R.debut) / 1000), coupFige(x)]))).filter(x => x[0] >= 0 && x[0] * 1000 <= fin - R.debut).sort((a, b) => a[0] - b[0]));
  const c = { debut: Math.max(R.debut, Math.min(...P.map(p => p.debut))), fin: Math.min(fin, Math.max(...P.map(p => p.finie ? p.fin : p.m && p.m.length ? p.debut + p.m.length * 30000 : fin))), l, tot: coupsTot(l), bat: [P[0].bat[0], P[P.length - 1].bat[1]], noir: P.reduce((a, p) => a + p.noir, 0), trou: Math.max(...P.map(p => p.trou)), reprises: P.reduce((a, p) => a + p.reprises, 0), veille: P.some(p => p.veille), ext: P.some(p => p.ext), mini: P.some(p => p.mini), detail: P.filter(p => p.m).map(p => ({ s: Math.round((p.debut - R.debut) / 1000), m: p.m, trous: p.trous, pauses: p.pauses, cap: p.cap, ma: p.ma, figes: p.figes, relances: p.relances })), fige: fg, manque: P.reduce((a, p) => a + p.manque, 0), vrai: (R.coups && R.coups.vrai) || null }; if (T) c.tri = { t: T.src, vrai: T.vrai }; if (R.coups && R.coups.appris) c.appris = R.coups.appris;
  if (JSON.stringify(c) === JSON.stringify(R.coups)) return false; R.coups = c; return true; }
/* ceinture contre montre, sur le temps où la montre comptait : même coup = à moins de 1 s près (l'écart d'horloge est cherché entre −2 et +2 s) */
function coupsCeinture(R) { const C = R && R.coups; if (!C || !(R.l || []).length) return null; const a = (C.debut - R.debut) / 1000, z = (C.fin - R.debut) / 1000, I = (R.pics || []).filter(x => x[2] && x[0] >= a - 1 && x[0] <= z + 1).map(x => x[0] + 0.5); let best = null;
  for (let o = -2; o <= 2; o += 0.5) { const pris = new Set(), par = { D: 0, R: 0, S: 0, A: 0 }; let j0 = 0, n = 0; C.l.forEach(x => { const t = x[0] + o; while (j0 < I.length && I[j0] < t - 1) j0++; for (let j = j0; j < I.length && I[j] <= t + 1; j++) if (!pris.has(j)) { pris.add(j); par[x[1]]++; n++; break; } }); if (!best || n > best.deux || (n === best.deux && Math.abs(o) < Math.abs(best.decalage))) best = { deux: n, par, decalage: o }; }
  return Object.assign(best, { ceinture: I.length, montre: C.l.length, seulC: I.length - best.deux, seulM: C.l.length - best.deux }); }

/* ---------- déplacements : morceaux de 5 s ---------- */
const DEPL_T = 5, DEPL_NOMS = { av: "Avant-arrière (marche comprise)", lat: "Latéral (pas chassés)", mouv: "En mouvement", sur: "Sur place", arret: "Arrêté" };
function mouvTable(M) { const T = new Map(); for (let i = 0; i + 3 < (M || []).length; i += 4) T.set(M[i], [M[i + 1], M[i + 2], M[i + 3]]); return T; }
function deplVec(R, T, s) { const v = [0, 0, 0]; let n = 0; for (let k = s; k < s + DEPL_T; k++) { const x = T.get(k); if (x) { n++; for (let a = 0; a < 3; a++) v[a] += x[a]; } } const d = podDistA(R.pod, s + DEPL_T) - podDistA(R.pod, s); if (n < 3) return { d, e: null, v: null }; const e = (v[0] + v[1] + v[2]) / n, tot = v[0] + v[1] + v[2] || 1, cad = (R.pod.cad || [])[Math.round(s / (R.pod.pas || 5)) + 1] || 0; return { d, e, v: [4 * v[0] / tot, 4 * v[1] / tot, 4 * v[2] / tot, cad > 0 ? Math.min(3, 2 * d / (cad * DEPL_T / 60)) : 0, cad / 100] }; }
function deplProche(v, A) { const l = A.map(x => [x[0], coupDist(v, x[1])]).sort((a, b) => a[1] - b[1]).slice(0, 5); return l.filter(x => x[0] === "lat").length * 2 > l.length ? "lat" : "av"; }
/* ===== 📐 Test « Terrain » (28/12/2026) : trajets de longueur connue le long des lignes. Terrain de double 23,77 × 10,97 m ; ligne de service à 6,40 m du filet.
   serie = {serie: "terrain", t, tops, fins, codes} ; P = mesures brutes du Pod [[ms de la séance, compteur cm, vitesse cm/s, cadence]…] ===== */
const TERRAIN = { m: ["Marche, tour du terrain", 69.48], c: ["Petite course, tour du terrain", 69.48], l: ["Pas chassés, 2 allers-retours", 43.88], x: ["Pas croisés, 2 allers-retours", 43.88], a: ["Avant puis arrière, 4 allers-retours", 43.88], d: ["Départs rapides et arrêts, 4 allers-retours", 43.88], s: ["Sur place", 0] };
const TERRAIN_NOMS = { l: "pas chassés", x: "pas croisés", a: "avant-arrière" };
function terrainEtapes(serie) { return (serie && serie.codes || "").split("").map((c, i) => ({ c, de: (serie.tops || [])[i], a: (serie.fins || [])[i] })).filter(e => TERRAIN[e.c] && e.de >= 0 && e.a > e.de); }
/* le compteur et la vitesse suivent avec du retard : on lit jusqu'à 3 s après l'arrivée (il reste immobile) */
function terrainPod(P, a, z) { const L = (P || []).filter(x => x[0] >= a - 1500 && x[0] <= z + 3000); if (L.length < 3) return null; let v = 0, pas = 0; for (let i = 1; i < L.length; i++) { const dt = (L[i][0] - L[i - 1][0]) / 1000; if (dt < 4) { v += dt * (L[i][2] + L[i - 1][2]) / 200; pas += dt * L[i][3] / 60; } } return { n: L.length, compteur: Math.max(0, Math.round(L[L.length - 1][1] - L[0][1]) / 100), vitesse: Math.round(v * 10) / 10, pas: Math.round(pas), vmax: Math.max(...L.map(x => x[2])) / 100 }; }
function terrainBilan(R, M, serie, P) { const E = terrainEtapes(serie), o = (serie && serie.t || 0) - R.debut; if (!E.length) return null; const T = mouvTable(M), L = E.map(e => { const p = terrainPod(P, o + e.de, o + e.a), vrai = TERRAIN[e.c][1], ec = (x) => vrai ? Math.round(100 * (x - vrai) / vrai) : null; return Object.assign({ c: e.c, s: Math.round((e.a - e.de) / 100) / 10, vrai }, p ? Object.assign(p, { ecC: ec(p.compteur), ecV: ec(p.vitesse) }) : { n: 0 }); });
  const D = L.filter(x => x.n && x.vrai), moy = (k) => D.length ? Math.round(D.reduce((a, x) => a + Math.abs(x[k]), 0) / D.length) : null, G = [];
  E.filter(e => TERRAIN_NOMS[e.c]).forEach(e => { const a = Math.max(0, Math.ceil((o + e.de) / 1000) + 1), z = Math.floor((o + e.a) / 1000); for (let s = a; s + DEPL_T <= z; s++) { const q = deplVec(R, T, s); if (q.v) G.push([e.c, q.v, s < (a + z - DEPL_T) / 2 ? 0 : 1]); } });
  const types = [...new Set(G.map(x => x[0]))]; let tri = null; if (types.length >= 2 && types.every(c => [0, 1].every(h => G.filter(x => x[0] === c && x[2] === h).length >= 3))) { tri = {}; types.forEach(c => { tri[c] = { n: 0, ok: 0 }; }); G.forEach(x => { const v = {}; G.filter(y => y[2] !== x[2]).map(y => [y[0], coupDist(x[1], y[1])]).sort((a, b) => a[1] - b[1]).slice(0, 5).forEach(y => { v[y[0]] = (v[y[0]] || 0) + 1; }); const g = Object.keys(v).sort((a, b) => v[b] - v[a])[0]; tri[x[0]].n++; if (g === x[0]) tri[x[0]].ok++; }); }
  return { t: serie.t, l: L, moyC: moy("ecC"), moyV: moy("ecV"), tri }; }
function terrainVerdict(B) { if (!B || B.moyC == null) return "Le Pod n'a rien donné pendant le test : vérifie qu'il est relié."; const k = B.moyC <= B.moyV; return "Le plus juste : " + (k ? "le compteur" : "la vitesse") + ", écart moyen " + (k ? B.moyC : B.moyV) + " % (" + (k ? "vitesse " + B.moyV : "compteur " + B.moyC) + " %)."; }
function lignesTerrain(B) { if (!B) return []; const T = ["", "📐 TEST TERRAIN à " + hhmm(B.t) + " (distances des lignes du court)", "Exercice | temps | vraie distance | compteur | vitesse | pas | vitesse max"], e = (x) => x == null ? "" : " (" + (x > 0 ? "+" : "") + x + " %)";
  B.l.forEach(x => T.push(TERRAIN[x.c][0] + " | " + v1(x.s) + " s | " + v1(x.vrai) + " m | " + (x.n ? v1(x.compteur) + " m" + e(x.ecC) + " | " + v1(x.vitesse) + " m" + e(x.ecV) + " | " + x.pas + " | " + v1(x.vmax * 3.6) + " km/h" : "Pod absent"))); T.push(terrainVerdict(B));
  T.push(B.tri ? "Types reconnus (ceinture + Pod) : " + Object.keys(B.tri).map(c => TERRAIN_NOMS[c] + " " + Math.round(100 * B.tri[c].ok / B.tri[c].n) + " %").join(" · ") : "Types de déplacement : pas assez de mesures (ceinture mise ?)."); return T; }
/* morceaux de séance où l'on connaît le déplacement : série « pieds » (Mes pas) ou « terrain » */
function deplZones(serie) { if (serie.serie === "terrain") { const Z = { lat: [], av: [], sur: [] }; terrainEtapes(serie).forEach(e => { const k = { l: "lat", x: "lat", a: "av", s: "sur" }[e.c]; if (k) Z[k].push([e.de, e.a]); }); return Z; } const f = (i) => (serie.tops || [])[i] == null ? [] : [[serie.tops[i], serie.tops[i] + (serie.ms || 20000)]]; return { lat: f(0), av: f(1), sur: f(2) }; }
/* apprend d'après la série « Déplacements » de la montre faite pendant la séance (20 s de pas chassés, 20 s d'avant-arrière) */
function deplApprendre(R, M, serie) { if (!R || !R.pod || !(R.pod.n > 0) || !serie || !(serie.tops || []).length) return null; const T = mouvTable(M), A = [];
  const Z = deplZones(serie); ["lat", "av"].forEach(c => Z[c].forEach(([de, fi]) => { const a = Math.ceil((serie.t + de - R.debut) / 1000) + 2, z = Math.floor((serie.t + fi - R.debut) / 1000) - 1; for (let s = a; s + DEPL_T <= z; s++) { const q = deplVec(R, T, s); if (q.v && s >= 0) A.push([c, q.v.map(x => Math.round(x * 1000) / 1000), s < (a + z - DEPL_T) / 2 ? 0 : 1]); } }));
  /* 3e étape, sur place : l'agitation de la ceinture à partir de laquelle il piétine (sinon il est arrêté) */
  let sur = null; if (Z.sur.length) { const a = Math.ceil((serie.t + Z.sur[0][0] - R.debut) / 1000) + 2, z = Math.floor((serie.t + Z.sur[0][1] - R.debut) / 1000) - 1, e = []; for (let s = Math.max(0, a); s + DEPL_T <= z; s++) { const q = deplVec(R, T, s); if (q.e != null && q.d < 1.5) e.push(q.e); } if (e.length >= 4) sur = Math.round(Math.max(40, Math.min(120, 0.6 * e.sort((x, y) => x - y)[e.length >> 1]))); }
  if (A.filter(x => x[0] === "lat").length < 6 || A.filter(x => x[0] === "av").length < 6) return null; let ok = 0; A.forEach(x => { if (deplProche(x[1], A.filter(y => y[2] !== x[2])) === x[0]) ok++; }); return { A: A.map(x => [x[0], x[1]]), juste: Math.round(100 * ok / A.length), t: serie.t, sur }; }
/* pourquoi l'apprentissage n'a rien donné */
function deplRate(R, M, serie) { const s = (serie.t - R.debut) / 1000, z = s + ((serie.duree || 65000) / 1000), P = R.pod, T = mouvTable(M); let n = 0; for (let k = Math.floor(s); k < z; k++) if (T.has(k)) n++; return n < 30 ? "la ceinture n'a pas donné ses mesures" : !P || !(P.n > 0) || P.premier > s + 5 || P.dernier < z - 25 ? "le Pod n'était pas relié" : "pas assez de mesures"; }
function deplBilan(R, M, cal) { const P = R && R.pod; if (!P || !(P.n > 0)) return null; const T = mouvTable(M), cat = {}, plus = (c, m) => { const x = cat[c] = cat[c] || { s: 0, m: 0 }; x.s += DEPL_T; x.m += m; }; let vu = 0;
  for (let s = Math.max(0, P.premier); s + DEPL_T <= P.dernier; s += DEPL_T) { const q = deplVec(R, T, s); if (q.v) vu++; if (q.d < 1.5) plus(q.e != null && q.e > (cal && cal.sur || 120) ? "sur" : "arret", q.d); else plus(cal && cal.A && q.v ? deplProche(q.v, cal.A) : "mouv", q.d); }
  Object.keys(cat).forEach(c => { cat[c].m = Math.round(cat[c].m); }); return { total: P.dist || 0, pas: P.pasN || 0, cat, ceinture: vu > 0, appris: !!(cal && cal.A), juste: cal ? cal.juste : null }; }
function coupsVraiTxt(C) { const v = C.vrai; if (!v) return ""; return ["D", "R", "S"].filter(c => v[c] != null).map(c => COUP_NOMS[c] + " " + C.tot[c] + " au lieu de " + v[c]).join(" · "); }
/* temps vraiment compté par la montre (tranches de 30 s, environ 24 mesures par s), en minutes ; null sans relevé */
function coupsCompte(R) { const C = R && R.coups, d = C && (C.detail || []); if (!d || !d.length) return null; const mn = d.reduce((a, p) => a + p.m.reduce((b, n) => b + Math.min(1, n / 660), 0), 0) / 2, tot = (finRec(R) - R.debut) / 60000; return { mn: Math.round(Math.min(mn, tot)), tot: Math.round(tot), partiel: mn < tot * 0.9 - 1 }; }
function lignesTennis(R) { const C = R && R.coups, D = R && R.depl, T = []; if (C) { const Q = coupsCompte(R), K = coupsCeinture(R), mn = Math.max(1, (C.fin - C.debut) / 60000);
    T.push("", "🎾 COUPS (montre, " + (C.mini ? "mini-appli Journal" : C.ext ? "extension en mode Tennis" : "mode Jouer") + ") : " + C.l.length + (Q ? (Q.partiel ? " · ⚠️ compté " : " · compté ") + Q.mn + " min sur " + Q.tot : " en " + Math.round(mn) + " min"), "Coup | nombre | vitesse médiane du poignet | marge médiane" + (K ? " | sentis aussi par la ceinture" : "")); const med = (l) => { l = l.slice().sort((a, b) => a - b); return l.length ? l[l.length >> 1] : "–"; };
    COUP_TOUS.forEach(([c, nom]) => { const l = C.l.filter(x => x[1] === c); T.push(nom + " | " + l.length + " | " + med(l.map(x => x[2])) + " °/s | " + med(l.map(x => x[3])) + " %" + (K ? " | " + K.par[c] : "")); });
    if (K) T.push("Ceinture : " + K.ceinture + " impacts · montre : " + K.montre + " gestes · les deux : " + K.deux + " · ceinture seule : " + K.seulC + " · montre seule : " + K.seulM + " (décalage " + v1(K.decalage) + " s)"); else T.push("Ceinture absente : pas de comparaison.");
    if (C.vrai) T.push("VRAIS TOTAUX : " + coupsVraiTxt(C)); T.push("Montre : batterie " + (C.bat[0] == null ? "?" : C.bat[0]) + " → " + (C.bat[1] == null ? "?" : C.bat[1]) + " % · temps sans mesure " + Math.round(C.noir / 1000) + " s · plus long trou " + C.trou + " ms · reprises " + C.reprises + " · réglage de l'écran : " + (C.veille ? "s'éteint" : "reste allumé (il a pu s'éteindre quand même)") + (C.manque ? " · ⚠️ " + pl(C.manque, "paquet") + " pas encore reçu(s)" : "")); }
  if (C && C.tri) T.push("🎾 Tri refait par le téléphone avec tes vraies balles (" + C.tri.vrai.split("").map(c => COUP_NOMS[c]).join(", ") + ").");
  if (C && C.appris) C.appris.forEach(x => T.push("🎾 Apprentissage " + COUP_NOMS[x.code] + " : " + (x.rate ? "RATÉ, " + x.rate : x.gardes + " gestes gardés sur " + x.n + ", " + x.juste + " reconnus")));
  if (C && C.fige) { const F = C.fige; T.push("Accéléromètre d'après la forme des gestes : " + (!F.n ? "pas vérifiable (formes pas gardées)" : F.fige ? "🧊 FIGÉ · gestes touchés : " + F.fige + " sur " + F.n + " vérifiables, de " + heureS(R.debut + F.de * 1000) + " à " + heureS(R.debut + F.a * 1000) : "jamais figé (" + F.n + " gestes vérifiés)")); }
  if (C) (C.detail || []).forEach(p => { const ma = p.ma && p.ma.length ? p.ma : null; const H = (s) => heureS(R.debut + (p.s + s) * 1000), ev = { 0: "retour sur la page", 1: "page quittée ou écran éteint", 2: "réglage « écran s'éteint »", 3: "réglage « écran allumé »" };
    T.push("", "CAPTEURS DE LA MONTRE par 30 s (accès " + (p.cap === "ag" ? "OK" : "REFUSÉ : " + p.cap) + ")", "Heure | mesures par s | " + (ma ? "changements de l'accéléromètre par s | " : "") + "coups"); p.m.forEach((n, i) => T.push(H(i * 30) + " | " + Math.round(n / 30) + " | " + (ma ? Math.round((ma[i] || 0) / 30) + " | " : "") + C.l.filter(x => x[0] >= p.s + i * 30 && x[0] < p.s + i * 30 + 30).map(x => x[1]).join("")));
    if (p.figes) T.push(p.figes.length ? "Accéléromètre figé : " + p.figes.map(x => H(x[0]) + " pendant " + x[1] + " s").join(" · ") + " · relances : " + p.relances : "Accéléromètre : jamais figé.");
    if (p.trous.length) T.push("Arrêts : " + p.trous.map(x => H(x[0]) + " pendant " + x[1] + " s (" + x[2] + ")").join(" · ")); else T.push("Aucun arrêt des capteurs."); if (p.pauses.length) T.push("Page : " + p.pauses.map(x => H(x[0]) + " " + ev[x[1]]).join(" · ")); });
  if (D) { T.push("", "👟 DÉPLACEMENTS (Pod 2, estimation) : " + kmTxt(D.total) + " · " + nb(D.pas) + " pas", "Type | temps | distance"); Object.keys(DEPL_NOMS).forEach(c => { const x = D.cat[c]; if (x) T.push(DEPL_NOMS[c] + " | " + chrono(x.s) + " | " + (c === "arret" || c === "sur" ? "–" : nb(x.m) + " m")); });
    T.push(!D.ceinture ? "Sans ceinture : types de déplacement impossibles." : !D.appris ? "Types pas encore appris : pendant un tennis, touche « Tests » puis « Terrain » dans la mini-appli Journal de la montre." : "Tri latéral / avant-arrière : " + D.juste + " % juste sur la série d'apprentissage" + (D.juste < 80 ? " (peu fiable)" : "")); }
  if (D && D.essai) T.push("👟 Apprentissage des pas à " + hhmm(D.essai.t) + " : " + (D.essai.rate ? "RATÉ, " + D.essai.rate : "juste à " + D.essai.juste + " %")); if (D && D.terrain) T.push(...lignesTerrain(D.terrain));
  return T; }
const N = { formeRetard, formeMuscleExos, exosMuscle, exosGroupes, calTravail, congesLire, congeEcrire, enConge, travailJour, travailQuestion, travailCarte, exoReunir, releveJambes, ETIR_ENTRE, ETIR_APRES, ETIR_PLACE, etirReposOui, etirCotes, etirCourt, etirPermis, etirPlan, etirPosLire, etirPosSuite, etirProchain, etirMini, etirReposPas, etirNoter, etirApres, etirsTxt, ressentiMontre, JEU_VITESSES, jeuVitesse, jeuPompe, jeuNouveau, jeuPas, jeuArrete, jeuScore, jeuRepos, jeuTxt, jeuTexte, formeExos, repsInserer, repsOuvertureAnnuler, repsRouvrir, formeMuscles, formeCoach, muscuConsignes, EXO_MUSCLES, MUSCLES, muscleDe, muscleExos, exosCatalogue, exosChercher, exoPreparer, exoFois, exoAvatar, conseilsConnus, combosEcrire, podium, podiumPlace, seriesCharges, COUP_DEFAUT, coupVrai, coupTrier, coupsModeleVrai, coupsApprendre, coupsVraisTxt, TERRAIN, terrainBilan, terrainVerdict, lignesTerrain, ETIR_PHRASES, etirVise, etirPas, etirFin, repsComboNouveau, combosRecents, deplRate, combosLire, comboBasculer, repsCombo, repsComboAvancer, repsComboTour, repsComboAjouter, repsComboDefaire, muscuSeancesMaj, muscuExosMaj, MUSCU_EXOS_AJOUT, muscuDoublons, exoCle, capMoitie, capPompes, serieCorrigeable, seriesCorriger, rcNouveau, rcAjouter, rcCompter, repsDebutGo, repsFinCap, repsCapMaj, repsCapAnnuler, capFiable, capPropose, capTexte, CAP_NOMS, COUP_TOUS, DEPL_NOMS, coupsModele, coupsPartie, coupsRanger, coupsCeinture, deplApprendre, deplBilan, coupsVraiTxt, coupsCompte, lignesTennis, COUP_SERIES, COUP_NOMS, coupsBilan, coupsVerdict, coupsTxt, TEST_BOUTONS, testMontreBilan, testMontreTxt, ligneMontre, doublonsMarquer, toutTxt, toutSeanceAvant, ptsTxt, scoreStatsTxt, scSource, minutesUnion, scJourNuit, scJours, amazfitJours, amazfitRanger, corosVfc, corosVfcListe, corosVfcRanger, ecartPropre, matinCompare, ecartCellTxt, amazfitTxt, EXO_FR, exoFr, corosTexte, corosNuits, nuitsMontre, nuitsMontreRanger, nuitMontreTxt, nuitsComparer, corosSeances, corosSeries, corosCourse, corosImporter, FORMAT, CLES_HUB, ACTS, actInfo, actNom, toutesActs, actsVisibles, lireListe, jourCourt, dateFr, heure, heureS, dateHeure, horodatage, gm, hm, nb, pl, v1, libelle,
  notesLire, noteAjouter, noteRegler, rapportNotes, noteCat,
  CLASSEMENTS, advLire, advTrouver, advEnregistrer, advResultats, ecartCl, advTxt,
  tensionNiveau, tensionNiveauMoy, tensionMatins, matinEtat, matinTxt, isoJour, santeMesures, douleursActives, rapportPeriode, tableauBord, tableauBordTxt, jourTxt, fcPalier, fcPalierPeriode, fcSuivi, fcSuiviEcrire, fcProposition, fcAccepter, fcRefuser, fcReporter, dureeNuit, nuits, nuitTxt, moyHeure,
  GOURDE_DEFAUT, gourdeRecette, gourdeRegler, RAVITO, evtsLire, evtAjouter, evtAnnuler, evtsSeance, ravitoTotaux, ravitoConseil, rehydratation, scoreEtat, scoreTxt, ravitoLigne, ressentiNoter,
  DIFF, kg, chargeTxt, chargeVal, repsIdee, CHARGE_TYPES, MAT_MODELES, MAT_ICONES, matLire, matAjouter, matRegler, matSupprimer, matUsageNoter, matCompteur, matDepasse, matUsageTxt, matNeuf, matPlusTop, matSuggestion, matAlertesNouvelles, matBilan, sasDirect, sasDirectRegler, echauffementNoter, echauffementPour, echauffementTxt, actPerso, actSupprimer, actRecreer, actVersExo, exoSupprimer, photoReglages, remettreReglages, EXO_ICONES, EXO_COMPTAGES, EXO_COTES, exoResume, repsDebutSerie, repsDeclarer, repsCoteSuivant, seriesTxt, RESSENTI, EFFORT_CR10, ressentiRegler, ressentiTxt, chargeRessentie, noteRessenti, panneauLire, panneauTexte, panneauxVersCons, programmesLire, progDuree, exosLire, exoRegler, exoAjouter, programmeLire, programmeEcrire, conseilsPropres, MUSCU_SEANCES_DEPART, muscuSeancesLire, muscuSeancesEcrire, muscuSeanceCharger, muscuSeanceGarder, muscuSeanceSupprimer, muscuDepuisLigne, recordSerie, repsNouveau, repsCourant, repsT, repsTotal, repsAppui, repsPlus, repsMoins, repsFc, repsFinSerie, repsDiff, repsCharge, repsRepos, repsSuivant, repsSeance, rapportReps,
  detailLigne, VFC_TYPES, VFC_DELAIS, vfcPos, vfcNom, vfcRepos, vfcFinSeance, vfcTests, vfcFeu, vfcTestNoter, vfcTestTxt, vfcTestsTableTxt, echauffementInclure, echauffementRetirer, echaufInclusTxt, rrListe, dfaA1, vfcSuivi, vfcSeuils, vfcTxt, calmesSegments, vfcCalme, vfcCalmeTxt, vfcCalmeAct, rrTexte, seriesDetail, supprimable, supprimerLigne, restaurer, clesCorbeille,
  fantRepsFabriquer, fantRepsDe, fantRepsChoisir, fantRepsPour, fantRepsEtat, fantRepsAnnonce, fantRepsBilan, fantRepsTotal, signe,
  RYTHMES, rythmeTxt, fantLire, fantEcrire, fantChoisir, fantRythme, fantPour, fantFabriquer, fantBilan, fantDistA, fantTempsA, fantTotal, fantTemps, ecartTxt, secTxt, recParDebut, gpsTempsA,
  gpxLire, parcoursProfil, parcoursFantome, parcoursLisser, parcoursDplus, vttCodeTxt,
  gpsLire, gpsEcrire, gpsPour, gpsBasculer, gpsBilan, relief, reliefTrace, reliefManque, lignesRelief, reliefKm, reliefRetourTxt, reliefSvg, reliefSous, altTxt, coteAvant, cotePassages, coteCases, coteCmpTxt, COTES_ENTETE, denivele, podBilan, podQualiteTxt, pcTxt, fouleeTxt, lignesPod, salonTour, salonTourRegler, salonTours, salonBilan, lignesSalon, gpsUtile, gpsDistA, kmTxt, allureTxt, allureVit, traceSvg,
  seanceDepuisEnregistrement, ajouterEnregistrement, enregistrementsManquants, bilanEnregistrement, rapportEnregistrement, resumeEnregistrements, dureeCourte, gg, chrono,
  impLire, impPour, impTexte, impRegler, impBip, calPics, essaiEnDirect, impEssai, rapportReglages, essaisLire,
  baseVide, baseValide, normaliser, stable, extraireHub, paquetDepuisHub, fusionner, inventaire, lignesHistorique, anciennes, anciennesCopie, anciennesGarder, anciennesTxt, CLE_ANCIENNES, totaux, derniereParAct, dureeTxt, descriptif, rapportHistorique, sauvegarde, nomSauvegarde, importer, fcProfil, fcProfilEcrire, chargeTrimp, chargeR, FC_PROFIL_DEFAUT, veloResume, veloTranches, lignesVelo, prevFantome, PREV_FENETRE, fitLire, fitEnregistrement, fitImporter, fitEcrire, fitVerifier, fitPossible, fitNom, fitResume, fitTrace, podKm,
  muscleOpt, muscleOptEcrire, muscleZone, muscleRepartition, muscuFaites, muscleJour, muscleEtat, muscleAvant, muscleMessages, muscleAlerte, muscleForce, muscleSemaine, muscleJourTxt, muscleSemaineTxt, muscleLipTxt, muscleProteines, MUSCLE_ZONES, MUSCLE_ALERTE, k10, sgk,
  repsCardio, cardioReps, MUSCU_K, muscuMinute, depenseMuscu, depenseMuscuAvant, muscuCalculs, muscuCalculsTxt, muscuCalculTxt, cardioMention, depenseSeance, depenseMinute, partSucreDe, cardioTxt, sucreOpt, sucreOptEcrire, SUCRE_OPT, poidsUtilise, calBesoin, sucreRemplace, sucreRemplaceTxt, fatigueBilan, reservesPrecision, PENDANT, CRU_CUIT, ccInfo, ccConvertir, ccDemander,
  SORTIE_INT, SORTIE_INT_TXT, reservesCalc, reservesBilan, repasDeSante, repasComplets, calBilan, calLignes, calVerdict, calBesoinTxt, calAlimentTxt, calManques, calMieux, calEchange, calQuand, calTotal, calSolutions, calMieuxLignes, calMieuxReste, calManqueTxt, CAL_MIEUX, calAliments, calTxt, calOpt, calOptEcrire, calRepondre, calReponses, calPoids, repasMoyenJour, joursIncomplets, jourIncompletMettre, jourIncompletTxt, sucreSeance, seancesPourReserves, sortiesLire, sortieAjouter, sortieAnnuler, sortieDureeDefaut, exemplesGlucides, sortieConseil, sortieTitre, sortieBilan, sortieBilanTxt, poidsActuel, repasDeSante, actDepuisTexte,
  PUISS_DUREES, veloSecondes, meilleurMoyen, puissanceCourbe, deriveVelo, deriveTxt, efficaciteFooting, enduranceBilan, enduranceTxt,
  chargeDetail, chargeLigne, reservesDetail, reservesDetailTxt, reservesQuand, PHASES, phaseNom, fracLire, fracRegler, fracAllure, fracNom, fracAlertes, fracTexte, fracBilan, fracTxt, fracNomEtape, zoneCfg, zoneRegler, phasesBilan, zoneBilan, zoneBilanTxt,
  RIR_PART, repsRalenti, rirDepuisRatio, rirTxt, seriesExo, rirCalib, repsReserve, rirCellule,
  respiration, respirationSeance, recupEfforts, recupTxt, respTxt, zonesSeance, fcCourbe, zonesTxt, zoneDe, ZONES, teBrut, teSeance, teTxt, teCalage, teCorosNoter, teCorosListe, teTable, teTableInv, guide3d, rampeEnCours };
g.Noyau = N;
if (typeof module !== "undefined" && module.exports) module.exports = N;
})(typeof window !== "undefined" ? window : globalThis);
