import { Partie, NIVEAUX, ECARTS, PORTEE, POSES, conseils, mediane } from './partie.js';
import { Geste, BUSTE_M } from './geste.js';
import { Scene } from './scene.js';
import { Camera, chargeIA } from './camera.js';
import { Raquette } from './raquette.js';
import { Film } from './film.js';
import { Marques } from './marques.js';
import { Montre, compare } from './montre.js';
import { Enreg, analyse, kmhMain, COTES, FORCES } from './enreg.js';
const $ = id => document.getElementById(id);
const lis = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ecris = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
const opt = Object.assign({ niveau: 'moyen', mode: 'robot', lieu: 'milieu', vitesse: 'lent', depl: 2, ecartBalle: 'loin', metre: 1, balles: 20, filmer: true, main: 1, cam: 'avant', jeux: 3, seuil: 3, voix: true, retard: null, echelle: null }, lis('tennis-tv-opt', {}));
const scene = new Scene($('jeu')), cam = new Camera($('video')), raq = new Raquette(), film = new Film($('jeu'), $('video'), $('points'));
let enr = null, dernierEnr = null;
let partie = null, geste = null, ecran = 'menu', pause = null, ref = null, sansCam = false, absent = 0, pretDepuis = 0, debut = 0, depl = 0, dernX = null, derTemps = 0, bloqueLeve = false;
const T = () => performance.now() / 1000;
const MODES = { robot: 'Robot', pose: 'Balle posée', match: 'Match', cd: 'Coup droit', rv: 'Revers', alterne: 'Alterné', hasard: 'Au hasard', reglage: 'Réglage du retard', enreg: 'Enregistrement' };

// ---------- son ----------
let ac; const son = (f, d, v, type = 'triangle', bruit = 0) => {
  if (!ac) return; const t = ac.currentTime, g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); g.connect(ac.destination);
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + d); o.connect(g); o.start(t); o.stop(t + d);
  if (bruit) { const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) * bruit; const s = ac.createBufferSource(); s.buffer = b; s.connect(g); s.start(); }
};
const dit = s => { if (opt.voix) parle(s); };
const parle = s => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'fr-FR'; u.rate = 1.1; speechSynthesis.speak(u); };

// ---------- menus ----------
function montre(e) { ecran = e; for (const n of ['menu', 'place', 'bilan']) $(n).hidden = n !== e; $('hud').hidden = e !== 'jeu'; $('vue').hidden = sansCam || e === 'menu' || e === 'bilan'; $('vue').className = e; $('pause').hidden = true; }
const cm = m => `${Math.round(m * 20) * 5} cm`, besoinM = () => (opt.mode === 'robot' && opt.lieu === 'dg' || opt.mode === 'pose') ? (ECARTS[opt.ecartBalle] - PORTEE) / opt.depl : 0;
function choix() {
  document.querySelectorAll('[data-o]').forEach(b => { const [k, v] = b.dataset.o.split(':'); b.classList.toggle('on', String(opt[k]) === v); });
  const rb = opt.mode === 'robot'; for (const [c, h] of [['ro', !rb], ['rp', !rb && opt.mode !== 'pose'], ['ma', rb || opt.mode === 'pose'], ['jx', opt.mode !== 'match']]) document.querySelectorAll('.' + c).forEach(x => x.hidden = h);
  document.querySelectorAll('.dg').forEach(x => x.hidden = !besoinM()); $('besoin').textContent = besoinM() ? `Un vrai pas d'environ ${cm(besoinM())} de chaque côté` : '';
  $('filmer').checked = opt.filmer; $('seuil').value = 13 - opt.seuil; $('voix').checked = opt.voix;
  $('retard').textContent = opt.retard ? `Retard réglé : coup droit ${Math.round(opt.retard.cd * 1000)} ms, revers ${Math.round(opt.retard.rv * 1000)} ms.` : 'Retard pas encore réglé : avec le robot, il se règle tout seul sur tes 5 premières frappes.';
  const h = lis('tennis-tv-seances', []).slice(-10).reverse();
  $('histo').innerHTML = h.length ? '<tr><th>Date</th><th>Séance</th><th>Résultat</th><th>Coup droit</th><th>Revers</th><th>Échange</th><th></th></tr>' + h.map((s, i) => `<tr><td>${new Date(s.debut).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</td><td>${MODES[s.mode]}, ${NIVEAUX[s.niveau].nom.toLowerCase()}</td><td>${s.score || '-'}</td><td>${pc(s.cd)}</td><td>${pc(s.rv)}</td><td>${s.echange_max || '-'}</td><td><button data-copie="${i}">📋 Copier</button></td></tr>`).join('') : '<tr><td>Aucune séance pour le moment.</td></tr>';
}
const pc = s => s.n ? `${s.ok}/${s.n} (${Math.round(s.ok / s.n * 100)} %)` : '-';
document.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; const [k, v] = b.dataset.o.split(':'); opt[k] = isNaN(v) ? v : +v; ecris('tennis-tv-opt', opt); choix(); });
$('seuil').oninput = e => { opt.seuil = 13 - e.target.value; ecris('tennis-tv-opt', opt); };
$('filmer').onchange = e => { opt.filmer = e.target.checked; ecris('tennis-tv-opt', opt); };
$('voix').onchange = e => { opt.voix = e.target.checked; ecris('tennis-tv-opt', opt); };
async function cameras() { try { const l = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.label); if (l.length < 2 || mobile) return; $('cams').innerHTML = l.map(d => `<button data-o="cam:${d.deviceId}">${d.label.replace(/[<>&]/g, '')}</button>`).join(''); choix(); } catch {} }

// ---------- lancement ----------
let modeCourant = 'match', verrou;
async function prepare(mode, sans) {
  modeCourant = mode; sansCam = sans; mq = null; $('rejoue').textContent = 'Rejouer'; $('msaute').hidden = true; $('mesure').hidden = true; ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
  try { await document.documentElement.requestFullscreen?.(); if (mobile) await screen.orientation?.lock?.('landscape'); } catch {}
  try { verrou = await navigator.wakeLock?.request('screen'); } catch {}
  geste = new Geste({ main: opt.main, seuil: opt.seuil, metre: opt.metre }); scene.main = null; partie = null; enr = null; $('suivi').textContent = ''; $('consigne').className = ''; raq.vue = null;
  if (sans) return joue();
  montre('place'); pretDepuis = rebours = dernierChiffre = 0; vuLe = -9; force = iaPrete = corpsVu = false; $('demarre').hidden = true; bloqueLeve = true;
  try {
    consigne("Chargement de l'analyse du mouvement…"); const ia = chargeIA(); await cam.ouvre(opt.cam).catch(e => { throw { cam: e }; }); cameras(); await ia; iaPrete = true; $('demarre').hidden = false; raq.charge().catch(e => { raq.erreur = String(e); });
  } catch (e) {
    console.error(e); const n = e.cam?.name;
    consigne(!navigator.mediaDevices ? "La caméra est bloquée ici : ouvre le jeu depuis une adresse https ou directement sur l'ordinateur." : n === 'NotAllowedError' ? "Caméra refusée : autorise-la dans la barre d'adresse, puis recommence." : e.cam ? 'Caméra introuvable ou déjà utilisée par une autre appli.' : "L'analyse du mouvement n'a pas pu démarrer sur cet appareil.");
  }
}
const consigne = s => { if ($('consigne').textContent !== s) $('consigne').textContent = s; };
function joue() {
  if (modeCourant === 'enreg') return enregistre(); if (modeCourant === 'marques') return marquer();
  montre('jeu'); pause = null; absent = 0; depl = 0; dernX = null; debut = Date.now(); ref = geste?.pos?.corps ?? 0; bloqueLeve = true;
  const ret = sansCam ? { cd: 0, rv: 0 } : opt.retard || { cd: 0.04, rv: 0.04 };
  partie = new Partie({ niveau: opt.niveau, mode: modeCourant, jeux: opt.jeux, main: opt.main, retard: { ...ret }, lieu: opt.lieu, vitesse: opt.vitesse, ecartBalle: opt.ecartBalle, depl: opt.depl, autoRetard: !sansCam && !opt.retard, echelle: opt.echelle, balles: modeCourant === 'reglage' ? 14 : modeCourant === 'robot' || modeCourant === 'pose' ? opt.balles : 20, evt: evenement });
  distRef = geste?.dist || 0; fin = null; message(modeCourant === 'reglage' ? 'Frappe quand la balle est dans le cercle' : MODES[modeCourant], 2); $('retour').textContent = ''; score();
  $('jauge').hidden = true; biper = 1e18; film.jette(); if (modeCourant === 'robot' && opt.filmer) film.demarre(T());
}
cam.quand = (pts, ratio, t) => {
  dessine(pts); if (!geste) return;
  if (!pts) { geste.complet = false; if (t - geste.hautVu > 0.35) geste.leve = 0; if (ecran === 'place') corpsVu = false; return; }
  const g = geste.ajoute(pts, ratio, t), maint = T(), leve = geste.leve && t - geste.leve > 0.6;
  if (geste.complet) { const frappeProche = ecran === 'jeu' && partie?.phase === 'versJoueur' && Math.abs(maint - partie.tc) < 0.45; if (!frappeProche) raq.cherche(cam.v, pts[opt.main > 0 ? 16 : 15], geste.buste, maint, geste.v > geste.seuil, ecran === 'jeu' ? 350 : 250); sensRaquette(maint); }
  if (ecran === 'marques') { if (geste.complet) { mq.ajoute(geste.corps, geste.place, maint); vuLe = maint; } return; }
  if (ecran === 'enreg') { enr?.trame(pts, ratio, maint, geste.complet, geste.buste); return; }
  if (!geste.leve) bloqueLeve = false;
  if (ecran === 'place') { corpsVu = true; if (geste.complet) vuLe = maint; }
  else if (ecran === 'jeu' && geste.complet) {
    absent = 0; scene.main = geste.pos;
    if (pause) { if (pause.auto || (leve && !bloqueLeve)) reprend(); return; }
    const c = geste.pos.corps; partie.pas = (c - ref) / 0.5; if (modeCourant === 'pose') { if (geste.v < geste.seuil) partie.av = (distRef - geste.dist) * opt.depl; suitFin(maint); }
    if (dernX === null) dernX = c; else if (Math.abs(c - dernX) > 0.08) { depl += Math.abs(c - dernX); dernX = c; }
    // recentrage lent entre les points
    if (partie.phase === 'attente' && !partie.dos) ref += (c - ref) * 0.03;
    if (g) partie.frappe(g, maint);
  }
};
function metPause(auto) { if (pause || ecran !== 'jeu' || partie.fini) return; pause = { t: T(), auto }; bloqueLeve = true; $('pause').hidden = false; $('ptxt').textContent = auto ? 'Je ne te vois plus. Reviens devant la caméra pour reprendre.' : 'Pause. Lève la main pour reprendre.'; }
function reprend() { const d = T() - pause.t; pause = null; $('pause').hidden = true; partie.decale(d); scene.advCoup += d; rebond += d; biper += d; }

// ---------- déroulé ----------
let dePas = 0, distRef = 0, fin = null, biper = 1e18, rebond = 1e18, msgFin = 0;
function message(s, d = 1.6) { $('msg').textContent = s; msgFin = T() + d; }
const ACC = { lift: 'liftée', slice: 'coupée', plat: 'à plat' };
function evenement(e, d) {
  const t = T();
  if (e === 'posee') { score(); $('retour').textContent = ''; const s = d.nom === 'moi' ? 'Sur toi : choisis ton côté' : POSES[d.nom] + (d.nom === 'devant' ? `, ${d.cote === 'cd' ? 'coup droit' : 'revers'}` : ''); message(s, 2.5); dit(s); return; }
  if (e === 'horsPortee') { const s = d.ez < -1.1 ? 'Avance' : d.ez > 1.1 ? 'Recule' : d.place > 1.6 ? 'Rapproche-toi de la balle' : 'Trop près, écarte-toi'; message(s, 1.6); dit(s); return; }
  if (e === 'frappePosee') return frappePosee(d, t);
  if (e === 'retard') { opt.retard = { ...d }; ecris('tennis-tv-opt', opt); return; }
  if (e === 'frappeAdv' && d.robot) dePas = partie.pas * 0.5;
  if ((e === 'frappeJoueur' || e === 'rate') && modeCourant === 'robot' && !sansCam) { const j = partie.journal.at(-1); j.de = dePas; j.a = partie.pas * 0.5; }
  if (e === 'frappeAdv' && d.robot) { $('jauge').hidden = true; $('retour').textContent = ''; score(); queueMicrotask(() => { biper = partie.tc; }); }
  if (e === 'frappeAdv') { son(210, 0.12, 0.25, 'triangle', 0.5); scene.advCoup = t - 0.15; prevoitRebond(); }
  else if (e === 'frappeJoueur') {
    son(160 + d.q * 90, 0.16, 0.6, 'triangle', 0.9); prevoitRebond();
    const f = partie.N.fenetre, tps = Math.abs(d.dt) < f * 0.3 ? 'bon timing' : d.dt < 0 ? 'un peu tôt' : 'un peu tard';
    $('retour').textContent = [d.cote === 'cd' ? 'Coup droit' : 'Revers', ACC[d.effet], tps, `≈ ${Math.round(d.kmh)} km/h`].join(' · ') + (!d.bonCote ? ` · il fallait un ${d.attendu === 'cd' ? 'coup droit' : 'revers'}` : d.ecart > 0.9 && partie.N.gain ? ' · trop loin de la balle' : '');
    if (modeCourant === 'robot') {
      const ms = Math.round(Math.abs(d.dt) * 1000), g = d.reglage;
      if (g) message(g < 5 ? `Réglage ${g} / 5` : 'Réglage terminé', 1.5);
      else { message(ms <= 70 ? 'Parfait !' : d.dt < 0 ? 'Trop tôt' : 'Trop tard', 1.8); $('jauge').hidden = false; $('jauge').querySelector('b').style.left = 50 + Math.max(-0.4, Math.min(0.4, d.dt)) / 0.4 * 48 + '%'; }
      $('retour').textContent = [d.cote === 'cd' ? 'Coup droit' : 'Revers', ACC[d.effet], g ? '' : ms <= 70 ? 'bon moment' : `${ms} ms ${d.dt < 0 ? 'trop tôt' : 'trop tard'}`, placeTxt(d.place)].filter(Boolean).join(' · ');
    }
    if (modeCourant === 'reglage') message(`${partie.st.cd.n + partie.st.rv.n} / ${partie.balles}`);
  } else if (e === 'rate') $('retour').textContent = d.tropTot ? 'Geste trop tôt' : 'Pas touchée';
  else if (e === 'point') {
    rebond = biper = 1e18; if (!d.muet && modeCourant !== 'robot' || d.qui) message(d.jeu ? (d.qui ? "Jeu pour l'adversaire" : 'Jeu pour toi !') : d.texte, 2);
    if (modeCourant === 'match') { const [a, b] = partie.score(), q = { '0': 'zéro', 'Av.': 'avantage' }; dit(d.jeu ? (d.qui ? 'Jeu adversaire' : 'Jeu, bien joué') : a === 'Av.' ? 'Avantage pour toi' : b === 'Av.' ? 'Avantage adversaire' : a === b ? (a === '40' ? 'Égalité' : `${q[a] || a} partout`) : `${q[a] || a}, ${q[b] || b}`); }
    score();
  } else if (e === 'fin') setTimeout(bilan, 1800);
}
// balle posée : après la frappe, le bras doit passer de l'autre côté du corps
const FIN_GESTE = 0.3;
function frappePosee(d, t) {
  son(160 + 60, 0.16, 0.6, 'triangle', 0.9); const s = !d.bonCote ? `Il fallait un ${d.attendu === 'cd' ? 'coup droit' : 'revers'}` : d.bien ? 'Bien placé !' : Math.abs(d.ez) >= 0.7 ? (d.ez < 0 ? 'Un peu trop en arrière' : 'Un peu trop en avant') : d.place < 0.45 ? 'Trop près de la balle' : 'Trop loin de la balle';
  message(s, 2); $('retour').textContent = [d.cote === 'cd' ? 'Coup droit' : 'Revers', ACC[d.effet]].join(' · '); fin = { j: d.j, t, k: (d.cote === 'cd' ? -1 : 1) * opt.main, max: -9, s };
  if (sansCam) { fin = null; dit(s); }
}
function suitFin(t) {
  if (!fin) return; if (geste.pos) fin.max = Math.max(fin.max, geste.pos.mx * fin.k); const ok = fin.max >= FIN_GESTE;
  if (!ok && t - fin.t < 1.1) return;
  fin.j.fin = +fin.max.toFixed(2); fin.j.fini = ok; $('retour').textContent += ok ? ' · geste terminé' : ' · va au bout du geste'; dit(ok ? fin.s : `${fin.s} Va au bout du geste`); fin = null;
}
const prevoitRebond = () => queueMicrotask(() => { const b = partie.balle; rebond = b && !b.filet ? b.t0 + b.T : 1e18; });
function score() {
  const p = partie, [a, b] = p.score();
  $('score').innerHTML = p.mode === 'match' ? `<tr><td>Toi</td><td>${p.jx[0]}</td><td class="p">${a}</td></tr><tr><td>Adversaire</td><td>${p.jx[1]}</td><td class="p">${b}</td></tr>`
    : p.dos ? `<tr><td>${MODES[p.mode]}</td><td class="p">${p.st.lances} / ${p.balles}</td></tr>`
    : `<tr><td>${MODES[p.mode]}</td><td class="p">${p.st.cd.ok + p.st.rv.ok} / ${p.st.cd.n + p.st.rv.n}</td></tr>`;
}
let seance;
function bilan() {
  if (!partie?.fini || ecran !== 'jeu') return;
  const p = partie, s = p.st; bloqueLeve = true; $('mesure').hidden = true; $('revoir').hidden = true; $('balles').innerHTML = '';
  if (p.mode === 'reglage') {
    const a = p.ecarts.cd, b = p.ecarts.rv, ok = a.length >= 3 && b.length >= 3, r = l => Math.max(-0.1, Math.min(0.6, mediane(l)));
    if (ok) { opt.retard = { cd: r(a), rv: r(b) }; ecris('tennis-tv-opt', opt); }
    $('titre').textContent = ok ? 'Réglage terminé' : 'Réglage à refaire';
    $('detail').innerHTML = ok ? '' : ''; $('conseils').innerHTML = `<li>${ok ? 'Le jeu est calé sur tes gestes et ta TV. Refais ce réglage si tu changes de TV, de câble ou de caméra.' : `Je n'ai reconnu que ${a.length} coups droits et ${b.length} revers. Fais des gestes amples, avec plus de lumière, ou augmente la sensibilité dans le menu.`}</li>`;
    $('copier').hidden = $('fichier').hidden = true; if (ok) modeCourant = opt.mode; montre('bilan'); return;
  }
  const c = x => ({ n: x.n, ok: x.ok, lift: x.lift, slice: x.slice, plat: x.plat });
  // format prévu pour le Journal d'activité
  seance = { v: 1, appli: 'tennis-tv', act: 'Tennis TV', debut: new Date(debut).toISOString(), duree_s: Math.round((Date.now() - debut) / 1000), mode: p.mode, niveau: p.cle, score: p.mode === 'match' ? p.jx.join('-') : '', cd: c(s.cd), rv: c(s.rv), echange_max: p.mode === 'match' ? s.echangeMax : 0, depl_m: Math.round(depl) };
  const detailCopie = { ...seance, images_s: Math.round(cam.fps), camera_s: cam.brut || null, retard: opt.retard, seuil: opt.seuil, coups: s.coups };
  $('titre').textContent = p.mode === 'match' ? `${p.fini === 'gagne' ? 'Gagné' : 'Perdu'} ${p.jx.join(' - ')}` : 'Série terminée';
  const l = (n, f) => `<tr><td>${n}</td><td>${f(s.cd)}</td><td>${f(s.rv)}</td></tr>`;
  const te = x => { const m = mediane(x.dt); return m === null ? '-' : Math.abs(m) < 0.03 ? 'juste' : `${Math.round(Math.abs(m) * 1000)} ms ${m < 0 ? 'trop tôt' : 'en retard'}`; };
  $('detail').innerHTML = '<tr><th></th><th>Coup droit</th><th>Revers</th></tr>' + l('Réussite', pc) + l('Balles manquées', x => x.rates) + l('Liftées / à plat / coupées', x => `${x.lift} / ${x.plat} / ${x.slice}`) + l('Timing habituel', te)
    + l('Causes des ratés', x => { const k = x === s.cd ? 'cd' : 'rv', o = {}; for (const c of s.coups) if (c[0] === k && c[5] !== 'bon') o[c[5]] = (o[c[5]] || 0) + 1; return Object.entries(o).map(([a, b]) => `${{ 'non vu': 'geste non vu', 'trop tot': 'trop tôt', long: 'trop long', large: 'trop large' }[a] || a} ${b}`).join(', ') || '-'; })
    + `<tr><td>Durée</td><td colspan="2">${Math.floor(seance.duree_s / 60)} min ${seance.duree_s % 60} s</td></tr>` + (seance.echange_max ? `<tr><td>Plus long échange</td><td colspan="2">${seance.echange_max} de tes frappes</td></tr>` : '') + (sansCam ? '' : `<tr><td>Déplacements latéraux</td><td colspan="2">environ ${seance.depl_m} m</td></tr>`);
  $('conseils').innerHTML = conseils(s, p.cle).map(x => `<li>${x}</li>`).join(''); $('copier').hidden = false; $('fichier').hidden = true; $('copier').textContent = '📋 Copier la séance'; seance = detailCopie; if (p.mode === 'robot') bilanRobot(p); if (p.mode === 'pose') bilanPose(p); montre('bilan');
  // le détail des balles est gardé pour les 60 dernières séances, le résumé pour toutes
  if (!sansCam) ecris('tennis-tv-seances', [...lis('tennis-tv-seances', []), seance].map((x, i, l) => { if (i >= l.length - 60) return x; const { coups, robot, ...r } = x; return r; }));
}
function menu() { $('film').pause(); film.jette(); cam.ferme(); enr = null; verrou?.release?.(); partie = null; pause = null; sansCam = false; choix(); montre('menu'); if (document.fullscreenElement) document.exitFullscreen(); }
$('go').onclick = () => prepare(opt.mode, false); $('marques').onclick = () => prepare('marques', false); $('enreg').onclick = () => prepare('enreg', false); $('regler').onclick = () => prepare('reglage', false); $('essai').onclick = () => prepare(opt.mode, true);
$('rejoue').onclick = () => { if (!mq) return joue(); cam.ferme(); prepare(opt.mode, false); }; $('versmenu').onclick = $('annule').onclick = $('quitte').onclick = menu; $('bpause').onclick = () => metPause(false); $('reprise').onclick = () => pause && reprend();
async function copie(b, o) {
  const s = JSON.stringify(o), avant = b.textContent, z = $('copie'); let ok = true;
  try { await navigator.clipboard.writeText(s); } catch { z.hidden = false; z.value = s; b.after(z); z.select(); ok = document.execCommand('copy'); }
  z.hidden = ok; b.textContent = ok ? '✔ Copié' : 'Copie le texte affiché'; setTimeout(() => { b.textContent = avant; }, 2500);
}
$('copier').onclick = () => copie($('copier'), seance);
$('histo').onclick = e => { const b = e.target.closest('[data-copie]'); if (b) copie(b, lis('tennis-tv-seances', []).slice(-10).reverse()[+b.dataset.copie]); };
addEventListener('keydown', e => {
  if (ecran !== 'jeu' || e.repeat) return; if (e.code === 'Space') { e.preventDefault(); return pause ? reprend() : metPause(false); }
  const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k || !sansCam || pause) return;
  const c = k === opt.main ? 'cd' : 'rv'; frappeTouche(c, k);
});
function frappeTouche(c, k) { if (partie.phase === 'posee') { c = partie.cote || c; partie.pas = (partie.contact.x - partie.signe(c) * PORTEE) / partie.N.gain; partie.av = partie.avVoulu; partie.frappe({ t: T(), cote: c, vitesse: 10, montee: 0.6 }, T()); return; } scene.elan = T(); scene.elanS = k; partie.pas = partie.N.gain ? partie.besoin / partie.N.gain : 0; partie.frappe({ t: T(), cote: c, vitesse: 10, montee: 0.6 }, T()); }
$('jeu').addEventListener('pointerdown', e => { if (sansCam && partie && !pause && ecran === 'jeu') { const k = e.clientX > innerWidth / 2 ? 1 : -1; frappeTouche(k === opt.main ? 'cd' : 'rv', k); } });
addEventListener('resize', () => scene.taille());
document.addEventListener('visibilitychange', async () => { if (document.hidden) metPause(false); else if (ecran !== 'menu') try { verrou = await navigator.wakeLock?.request('screen'); } catch {} });

// ---------- départ automatique ----------
// Bien placé 2 s -> compte à rebours 3, 2, 1. Une image ratée ne remet pas tout à zéro.
let montrePret = -9;
const amazfit = new Montre((e, d) => { if (e === 'pret') { montrePret = d.t; if (ecran === 'jeu' && pause && !pause.auto) reprend(); } });
amazfit.ordi = !mobile; $('ordi').hidden = mobile;
const montreRegle = () => { if (opt.montre) amazfit.connecte(); else amazfit.ferme(); };
$('bmontre').onclick = () => { opt.montre = !opt.montre; ecris('tennis-tv-opt', opt); montreRegle(); montreDit(); };
function montreDit() { $('bmontre').textContent = opt.montre ? 'Ne plus utiliser la montre' : 'Utiliser ma montre'; $('emontre').textContent = opt.montre ? `Montre : ${amazfit.etat}.` : `Facultatif : Amazfit, avec Journal ESSAI sur ${mobile ? 'ce' : 'ton'} téléphone.`; }
montreRegle(); montreDit(); setInterval(montreDit, 1000);
let derImage = 0, corpsVu = false, vuLe = -9, rebours = 0, dernierChiffre = 0, force = false, iaPrete = false, etroit = 0;
function attente(t) {
  if (!iaPrete) return;
  const ok = t - vuLe < 1, large = besoinM(), manque = ok && large && geste.place < large + 0.1; if (!ok) etroit = 0; else etroit ||= t;
  if (!ok && !force) { pretDepuis = rebours = dernierChiffre = 0; $('consigne').className = ''; consigne(corpsVu ? 'Recule un peu : je dois te voir de la tête aux genoux.' : 'Place-toi devant la caméra, à 2 ou 3 mètres.'); }
  else if (modeCourant === 'marques') { joue(); return; }
  else if (!rebours && !force && manque && t - etroit < 20) { pretDepuis = 0; consigne(`Recule : il faut ${cm(large + 0.1)} de chaque côté, la caméra en voit ${cm(Math.max(0, geste.place))}.`); }
  else if (!rebours) { pretDepuis ||= t; consigne('Raquette devant toi, à hauteur de ventre, et ne bouge plus.'); if (geste.enGarde && t - pretDepuis > 1 || t - pretDepuis > 8 || montrePret > pretDepuis) { rebours = t + 3; parle('Prêt'); } }
  if (rebours) { const n = Math.ceil(rebours - t); if (n <= 0) { rebours = 0; joue(); return; } if (n !== dernierChiffre) { dernierChiffre = n; $('consigne').className = 'top'; consigne(`Ça commence dans ${n}`); son(660, 0.12, 0.35, 'sine'); } }
  const f = Math.round(cam.fps), pres = ok && geste.buste > 0.28, loin = ok && geste.buste < 0.16, haut = ok && geste.nez > 0.48;
  $('suivi').textContent = (haut ? 'Incline l’appareil vers le bas : il filme trop le plafond · ' : pres ? 'Recule d’un pas, la raquette risque de sortir de l’image · ' : loin ? 'Avance d’un pas, tu es petit dans l’image · ' : '') + (raq.erreur ? '' : !raq.pret ? 'Chargement de la détection de raquette…' : raqVue(t, 1.5) ? 'Raquette vue ✔' : 'Raquette pas encore vue, ce n’est pas bloquant') + (f ? ` · ${f} images/s` : '') + (f && f < 12 ? ' : trop lent, ouvre le jeu dans Chrome' : '');
}
$('demarre').onclick = () => { force = true; rebours = T() + 5; };

// ---------- raquette ----------
const raqVue = (t, d = geste?.v > geste?.seuil ? 0.15 : 0.5) => raq.vue && t - raq.vue.t < d ? raq.vue : null;
let derVue = null, angleR = 0;
function sensRaquette(t) {
  // la caméra donne l'angle entre la raquette et l'avant-bras ; on le garde entre deux détections, sans à-coups
  const v = raq.vue, p = geste.pos, bras = Math.atan2(p.dy, p.dx);
  if (v && v !== derVue && t - v.t < 0.4 && geste.v < geste.seuil) { derVue = v; const e = Math.atan2(-(v.by - v.my), -(v.bx - v.mx)) - bras, d = Math.atan2(Math.sin(e - angleR), Math.cos(e - angleR)); angleR += d * 0.4; }
  const a = bras + angleR; scene.dir = { x: Math.cos(a), y: Math.sin(a) };
}

// ---------- enregistrement guidé ----------
let statR;
function enregistre() {
  montre('place'); ecran = 'enreg'; $('demarre').hidden = true; $('consigne').className = ''; consigne('On commence. Tiens-toi prêt.'); $('suivi').textContent = 'Frappe à chaque bip, sans vraie balle.'; debut = Date.now();
  statR = { lent: [0, 0], vite: [0, 0] }; raq.quand = (r, q) => { const s = statR[q.vite ? 'vite' : 'lent']; s[0]++; if (r) s[1]++; };
  enr = new Enreg({ main: opt.main, seuil: opt.seuil, evt: (e, d) => {
    const c = $('consigne');
    if (e === 'consigne') { c.className = ''; consigne(d.texte); $('suivi').textContent = `${d.n} / ${d.sur}`; parle(d.texte); }
    else if (e === 'top') { c.className = 'top'; son(880, 0.18, 0.5, 'sine'); }
    else if (e === 'vu') { c.className = ''; $('suivi').textContent = d.refaire ? 'Tu es sorti de l’image, on refait ce geste.' : d.calme ? (d.vus.length ? 'Mouvement pris pour une frappe' : 'Bien, aucune fausse frappe') : d.vus.length ? `Vu : ${COTES[d.vus[0].cote].toLowerCase()}, main à ≈ ${kmhMain(d.vus[0].vitesse)} km/h` : 'Frappe non vue'; }
    else if (e === 'fin') bilanEnreg();
  } });
}
function bilanEnreg() {
  $('revoir').hidden = true; $('balles').innerHTML = '';
  const a = analyse(enr.seqs, opt.main, enr.ratio, opt.seuil), n = a.detail.length, pct = s => s[0] ? Math.round(s[1] / s[0] * 100) : null;
  const avant = opt.seuil; opt.seuil = a.seuil; opt.echelle = Object.keys(a.echelle).length ? a.echelle : opt.echelle; ecris('tennis-tv-opt', opt); geste.seuil = a.seuil;
  const rl = pct(statR.lent), rv = pct(statR.vite);
  seance = { v: 1, appli: 'tennis-tv', type: 'enregistrement', date: new Date(debut).toISOString(), main: opt.main, camera: `${cam.v.videoWidth}x${cam.v.videoHeight}`, choixCamera: ['avant', 'arriere'].includes(opt.cam) ? opt.cam : 'autre', images_s: a.fps, camera_s: cam.brut || null, analyse_ms: Math.round(cam.duree || 0), buste: +geste.buste.toFixed(2), trou_ms: a.trou, seuil: [avant, a.seuil], avant: a.avant, choisi: a.choisi, echelle: a.echelle, raquette: { lent: statR.lent, vite: statR.vite, ms: Math.round(raq.duree || 0), erreur: raq.erreur || null }, place_m: +(geste.place || 0).toFixed(2), suivi: geste.pieds ? 'pieds' : 'hanches', coups: a.detail };
  dernierEnr = { ...seance, ratio: enr.ratio, points: 't puis x,y,visibilité de 0,11,12,13,14,15,16,23,24', sequences: enr.seqs }; enr = null;
  const cel = (c, f) => { const l = a.detail.filter(d => d.cote === c && d.force === f), v = a.vit[c][f]; return `${l.filter(d => d.vu === c).length}/${l.length}${v ? `, main ≈ ${kmhMain(v)} km/h` : ''}`; };
  $('titre').textContent = `${a.choisi.ok} gestes reconnus sur ${n}`;
  $('detail').innerHTML = '<tr><th></th><th>Coup droit</th><th>Revers</th></tr>' + Object.keys(FORCES).map(f => `<tr><td>${{ doux: 'Doucement', moyen: 'Moyen', fort: 'Fort' }[f]}</td><td>${cel('cd', f)}</td><td>${cel('rv', f)}</td></tr>`).join('')
    + `<tr><td>Fausses frappes</td><td colspan="2">${a.choisi.faux} au repos, ${a.choisi.doubles} en trop après un geste</td></tr><tr><td>Caméra</td><td colspan="2">${a.fps} images/s analysées${cam.brut ? `, ${cam.brut} filmées` : ''}</td></tr><tr><td>Raquette vue</td><td colspan="2">${raq.erreur ? 'détection indisponible sur cet appareil' : `${rl === null ? '-' : rl + ' %'} à l'arrêt, ${rv === null ? '-' : rv + ' %'} pendant les gestes rapides`}</td></tr>`;
  const l = [];
  l.push(a.choisi.ok < n / 2 ? 'Trop peu de gestes reconnus pour régler la sensibilité. Ajoute de la lumière, recule un peu et recommence.' : a.seuil === avant ? 'Ta sensibilité était déjà la bonne, je la garde.' : `Sensibilité ajustée à tes gestes : ${a.avant.ok} reconnus avant, ${a.choisi.ok} maintenant.`);
  const inv = a.detail.filter(d => d.vu && d.vu !== d.cote).length; if (inv) l.push(`${inv} geste${inv > 1 ? 's' : ''} pris pour l'autre côté.`);
  for (const c in COTES) l.push(a.echelle[c] ? `${COTES[c]} : doux et fort sont bien distingués, la puissance du jeu est réglée sur toi.` : `${COTES[c]} : pas assez d'écart entre doux et fort pour régler la puissance.`);
  if (a.fps && a.fps < 24) l.push(cam.brut && cam.brut < 24 ? 'La caméra filme lentement : ajoute de la lumière.' : 'L’appareil est un peu lent pour analyser : essaie le S23.');
  if (geste.buste > 0.28) l.push('Tu es près de la caméra : recule d’un pas pour garder la raquette dans l’image.');
  if (rv !== null && rv < 50) l.push('Pendant les gestes rapides la raquette est souvent floue : le jeu suit alors ton avant-bras.');
  $('mesure').hidden = true; $('conseils').innerHTML = l.map(x => `<li>${x}</li>`).join(''); $('copier').hidden = $('fichier').hidden = false; $('copier').textContent = '📋 Copier le résultat'; modeCourant = opt.mode; bloqueLeve = true; raq.quand = null; montre('bilan'); son(660, 0.3, 0.4, 'sine');
}
$('fichier').onclick = () => { const u = URL.createObjectURL(new Blob([JSON.stringify(dernierEnr)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `tennis-gestes-${new Date(debut).toISOString().slice(0, 16).replace(/[T:]/g, '-')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };

// ---------- marques au sol ----------
let mq = null;
const butM = () => (ECARTS[opt.ecartBalle] - PORTEE) / opt.depl;
function marquer() {
  montre('place'); ecran = 'marques'; $('demarre').hidden = true; $('consigne').className = ''; debut = Date.now();
  mq = new Marques({ but: butM(), dit: parle, evt: e => { if (e === 'proche') son(660, 0.1, 0.4, 'sine'); else if (e === 'stop') son(990, 0.35, 0.5, 'sine'); else setTimeout(bilanMarques, 300); } });
}
$('msaute').onclick = () => mq?.passe(T());
function suitMarques(t) {
  const perdu = t - vuLe > 1; $('msaute').hidden = mq.etape !== 'recul'; $('consigne').className = mq.etape === 'pose' ? 'top' : '';
  consigne(perdu && mq.etape !== 'pose' ? 'Je ne te vois plus en entier : reviens devant la caméra.' : mq.texte || 'Place-toi face à la caméra.');
  $('suivi').textContent = mq.etape === 'recul' ? 'Aucune partie ne démarre ici. Prends du ruban adhésif.' : `${geste.pieds ? 'Je suis tes pieds' : 'Je suis tes hanches : tes pieds ne sont pas dans l’image'} · ${Math.round(cam.fps)} images/s`;
}
function bilanMarques() {
  if (ecran !== 'marques') return; const m = mq.marques, n = { centre: 'Centre', droite: 'À droite', gauche: 'À gauche', 'max droite': 'Maximum à droite', 'max gauche': 'Maximum à gauche' };
  $('revoir').hidden = true; $('balles').innerHTML = ''; $('titre').textContent = 'Tes marques sont posées';
  $('detail').innerHTML = '<tr><th>Marque</th><th>Distance du centre, vue par la caméra</th></tr>' + Object.entries(m).map(([k, v]) => `<tr><td>${n[k]}</td><td>${k === 'centre' ? '-' : `${Math.round(Math.abs(v) * 100)} cm`}</td></tr>`).join('');
  $('conseils').innerHTML = ['Commence toujours la partie sur la marque du centre.', 'Ne dépasse pas les marques du maximum : la caméra ne te verrait plus.', 'Si tu bouges l’appareil, refais les marques.', ...(mq.court ? ['La place manque pour la distance choisie : prends « Triplés » ou des balles plus proches.'] : [])].map(x => `<li>${x}</li>`).join('');
  seance = { v: 1, appli: 'tennis-tv', type: 'marques', date: new Date(debut).toISOString(), but_m: +mq.but.toFixed(2), place_m: +mq.place.toFixed(2), centre_m: +mq.ref.toFixed(2), marques_m: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, +v.toFixed(2)])), suivi: geste.pieds ? 'pieds' : 'hanches', buste: +geste.buste.toFixed(2), metre: opt.metre, mesure_cm: null };
  $('mesure').hidden = !(m.droite > 0.1); $('reel').value = ''; $('mdit').textContent = ''; $('copier').hidden = false; $('fichier').hidden = true; $('copier').textContent = '📋 Copier le résultat'; $('rejoue').textContent = 'Jouer'; modeCourant = opt.mode; montre('bilan'); parle('Terminé. Tes marques sont posées.');
}
$('corrige').onclick = () => {
  const r = +$('reel').value, v = Math.round(mq.marques.droite * 100); if (!(r >= 10 && r <= 400)) { $('mdit').textContent = 'Écris la distance en centimètres.'; return; }
  const k = seance.metre * r / (mq.marques.droite * 100); seance.mesure_cm = r;
  if (k < 0.5 || k > 2) { $('mdit').textContent = `La caméra a vu ${v} cm et toi ${r} : l'écart est trop grand pour être corrigé. Refais les marques.`; return; }
  opt.metre = +k.toFixed(3); ecris('tennis-tv-opt', opt);
  $('mdit').textContent = Math.abs(r - v) <= Math.max(5, v * 0.07) ? `La caméra mesure bien : ${v} cm vus, ${r} cm réels.` : `C'est corrigé : la caméra voyait ${v} cm au lieu de ${r}. Refais « Placer mes marques » pour les remettre aux bonnes distances.`;
};

// ---------- robot : bilan et vidéo ----------
let arretA = 0;
const pasTxt = j => { if (j.a == null) return '-'; const d = j.a - j.de; return Math.abs(d) < 0.1 ? 'sur place' : `${cm(Math.abs(d))} à ${d > 0 ? 'droite' : 'gauche'}`; };
const placeTxt = p => p == null ? '' : p < 0.45 ? 'trop près de la balle' : p > 1.15 ? 'trop loin de la balle' : 'bien placé';
function bilanPose(p) {
  const l = p.journal, n = l.length, b = l.filter(j => j.bien).length, vus = l.filter(j => j.fini !== undefined), nom = { cd: 'coup droit', rv: 'revers', sv: 'service', autre: 'autre geste' };
  const enTrop = compare(l, amazfit.frappes.filter(x => x.t > l[0]?.tc - 2)), vuM = l.some(j => j.montre), at = mediane(l.map(j => j.attente)), li = (a, c) => `<tr><td>${a}</td><td>${c}</td></tr>`;
  const pl = j => j.cote !== j.attendu ? 'mauvais côté' : Math.abs(j.ez) >= 0.7 ? (j.ez < 0 ? 'trop en arrière' : 'trop en avant') : placeTxt(j.place);
  $('titre').textContent = `Bien placé ${b} fois sur ${n}`;
  $('detail').innerHTML = li('Coups droits bien placés', pc(p.st.cd)) + li('Revers bien placés', pc(p.st.rv)) + (vus.length ? li('Gestes terminés', `${vus.filter(j => j.fini).length} / ${vus.length}`) : '') + li('Temps pour te placer et frapper', at === null ? '-' : `${at.toFixed(1)} s`) + li('Gestes faits hors de portée', l.reduce((a, j) => a + j.essais, 0)) + (vuM ? li("Caméra et montre d'accord", `${l.filter(j => j.montre?.cote === j.cote).length} / ${n}`) + li('Vus par la montre seule', enTrop.length) : '');
  $('conseils').innerHTML = `<li>${Object.entries(POSES).map(([k, s]) => { const q = l.filter(j => j.nom === k); return q.length ? `${s} : ${q.filter(j => j.bien).length} / ${q.length}` : ''; }).filter(Boolean).join(' · ')}</li>`;
  $('balles').innerHTML = `<tr><th>Balle</th><th>Endroit</th><th>${vuM ? 'Caméra' : 'Geste'}</th>${vuM ? '<th>Montre</th>' : ''}<th>Placement</th><th>Fin du geste</th></tr>` + l.map((j, i) => `<tr><td>${i + 1}</td><td>${POSES[j.nom]}</td><td>${nom[j.cote]}</td>${vuM ? `<td>${j.montre ? nom[j.montre.cote] : 'rien vu'}</td>` : ''}<td>${pl(j)}</td><td>${j.fini === undefined ? '-' : j.fini ? 'terminé' : 'trop court'}</td></tr>`).join('');
  seance.pose = { distance: p.ecartBalle, depl: opt.depl, suivi: geste?.pieds ? 'pieds' : 'hanches', place_m: geste?.place ? +geste.place.toFixed(2) : null, balles: l.map(j => [j.nom, j.attendu, j.cote, +j.place.toFixed(2), +j.ez.toFixed(2), j.bien ? 1 : 0, +j.vitesse.toFixed(1), j.fin ?? null, +j.attente.toFixed(1), j.essais, j.montre ? [j.montre.cote, j.montre.rot, Math.round((j.montre.t - j.tc) * 1000)] : null]), montre_en_trop: enTrop.map(f => f.cote) };
}
async function bilanRobot(p) {
  const f = p.journal.filter(j => !j.rate && !j.reglage), d = f.map(j => j.dt), m = mediane(d), reg = m === null ? null : mediane(d.map(x => Math.abs(x - m))), bons = d.filter(x => Math.abs(x) <= 0.07).length, sens = x => `${Math.round(Math.abs(x) * 1000)} ms ${x < 0 ? 'trop tôt' : 'trop tard'}`;
  $('titre').textContent = `${bons} frappe${bons > 1 ? 's' : ''} au bon moment sur ${f.length}`;
  $('detail').innerHTML = `<tr><td>Balles lancées</td><td>${p.st.lances}</td></tr><tr><td>Touchées</td><td>${p.journal.filter(j => !j.rate).length}</td></tr><tr><td>Timing habituel</td><td>${m === null ? '-' : Math.abs(m) < 0.03 ? 'juste' : sens(m)}</td></tr><tr><td>Régularité</td><td>${reg === null ? '-' : `± ${Math.round(reg * 1000)} ms`}</td></tr><tr><td>Bien placé</td><td>${p.journal.filter(j => placeTxt(j.place) === 'bien placé').length} / ${p.journal.filter(j => !j.rate).length}</td></tr>`;
  const t1 = p.journal[0]?.tc - 2, enTrop = compare(p.journal, amazfit.frappes.filter(x => x.t > t1)), vuM = p.journal.some(j => j.montre), nom = { cd: 'coup droit', rv: 'revers', sv: 'service', autre: 'autre geste' };
  if (vuM) { const deux = p.journal.filter(j => j.montre && !j.rate), ok = deux.filter(j => j.montre.cote === j.cote).length;
    $('detail').innerHTML += `<tr><td>Caméra et montre d'accord</td><td>${ok} / ${deux.length}</td></tr><tr><td>Vus par la caméra seule</td><td>${p.journal.filter(j => !j.rate && !j.montre).length}</td></tr><tr><td>Vus par la montre seule</td><td>${p.journal.filter(j => j.rate && j.montre).length + enTrop.length}</td></tr>`; }
  const l = []; if (f.length >= 5) { if (Math.abs(m) > 0.05) l.push(m < 0 ? 'Tu pars trop tôt : attends d’entendre le rebond avant de lancer le bras.' : 'Tu pars trop tard : prépare la raquette dès que le robot lance.'); if (reg > 0.08) l.push('Ton moment de frappe change beaucoup : garde le même rythme, lancer, rebond, frappe.'); if (!l.length) l.push('Timing juste et régulier. Essaie une vitesse au-dessus.'); } else l.push('Pas assez de frappes pour juger. Refais une série.');
  $('conseils').innerHTML = l.map(x => `<li>${x}</li>`).join('');
  seance.robot = { lieu: p.lieu, vitesse: p.vitesse, retard_utilise: p.retard, film: !!film.r, balles: p.journal.map(j => [j.attendu, j.cote, j.dt == null ? null : Math.round(j.dt * 1000), j.vitesse ? +j.vitesse.toFixed(1) : null, j.reglage || 0, j.place == null ? null : +j.place.toFixed(2), j.montre ? [j.montre.cote, j.montre.rot, Math.round((j.montre.t - j.tc - (j.dt || 0)) * 1000)] : null, j.a == null ? null : [+j.de.toFixed(2), +j.a.toFixed(2)]]), distance: p.ecartBalle, suivi: geste?.pieds ? 'pieds' : 'hanches', place_m: geste?.place ? +geste.place.toFixed(2) : null, depart_m: +ref.toFixed(2), montre_en_trop: enTrop.map(x => x.cote), depl: p.N.gain * 2 };
  const t0 = film.t0, b = await film.arrete(), v = $('film'); if (partie !== p) return;
  $('balles').innerHTML = `<tr><th>Balle</th><th>${vuM ? 'Caméra' : 'Geste'}</th>${vuM ? '<th>Montre</th>' : ''}<th>Moment</th><th>Placement</th><th>Ton pas</th>${b ? '<th>Vidéo</th>' : ''}</tr>` + p.journal.map((j, i) => `<tr><td>${i + 1}</td><td>${j.rate ? 'manquée' : j.cote === 'cd' ? 'coup droit' : 'revers'}</td>${vuM ? `<td>${j.montre ? nom[j.montre.cote] : 'rien vu'}</td>` : ''}<td>${j.reglage ? 'réglage' : j.dt == null ? '-' : Math.abs(j.dt) <= 0.07 ? 'bon' : sens(j.dt)}</td><td>${placeTxt(j.place) || '-'}</td><td>${pasTxt(j)}</td>${b ? `<td><button data-t="${(j.tc - t0).toFixed(2)}">Revoir</button></td>` : ''}</tr>`).join('');
  if (!b) return; $('revoir').hidden = false; if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(b); arretA = 0;
  // sans durée connue, Chrome ne sait pas avancer : on va à la fin une fois
  v.onloadedmetadata = () => { if (v.duration === Infinity) { v.currentTime = 1e7; v.ontimeupdate = () => { v.ontimeupdate = suitFilm; v.currentTime = 0; }; } else v.ontimeupdate = suitFilm; };
}
const suitFilm = () => { const v = $('film'); if (arretA && v.currentTime >= arretA) { v.pause(); arretA = 0; } };
$('balles').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const v = $('film'), t = +b.dataset.t; v.currentTime = Math.max(0, t - 1.3); arretA = t + 0.9; v.playbackRate = 0.25; v.play(); v.scrollIntoView({ block: 'center' }); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { $('film').playbackRate = +b.dataset.v; $('film').play(); });
$('sauve').onclick = () => { const a = document.createElement('a'); a.href = $('film').src; a.download = `tennis-robot-${new Date(debut).toISOString().slice(0, 16).replace(/[T:]/g, '-')}.${film.ext}`; a.click(); };

// ---------- images ----------
// repères verticaux sur l'image de la caméra (l'image est en miroir, pas le texte)
function lignes(g, c) {
  if (mq.etape === 'recul' || mq.etape === 'centre') return trace(0, 'Centre', mq.etape === 'centre');
  const act = mq.etape === 'cible' ? mq.cible[0] : mq.nom; trace(mq.ref, 'Centre', act === 'centre'); for (const [n, x] of mq.cibles()) trace(mq.ref + x, `${n[0].toUpperCase()}${n.slice(1)} ${cm(Math.abs(x))}`, act === n);
  function trace(x, n, on) { const X = (0.5 - x * geste.buste / (c.width / c.height) / (BUSTE_M * opt.metre)) * c.width, h = /^Max/.test(n) ? 62 : 28; g.save(); g.lineWidth = on ? 8 : 3; g.strokeStyle = g.fillStyle = on ? '#2fe06b' : /^Max/.test(n) ? '#ff5a4a' : '#ffffff'; g.beginPath(); g.moveTo(X, h + 8); g.lineTo(X, c.height); g.stroke(); g.font = '700 22px system-ui'; const w = g.measureText(n).width / 2 + 6; g.translate(Math.max(w, Math.min(c.width - w, X)), h); g.scale(-1, 1); g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 6; g.fillText(n, 0, 0); g.restore(); }
}
function dessine(pts) {
  const c = $('points'), g = c.getContext('2d'), v = $('video'); if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
  g.clearRect(0, 0, c.width, c.height); if (ecran === 'marques' && mq && geste?.buste) lignes(g, c); if (!pts) return; g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = '#ffd21f';
  // une seule ligne, de la tête aux pieds, plus le bras de la raquette
  const mi = (a, b) => ({ x: (pts[a].x + pts[b].x) / 2, y: (pts[a].y + pts[b].y) / 2 }), vu = (a, b) => Math.min(pts[a].visibility ?? 1, pts[b].visibility ?? 1) > 0.4, br = opt.main > 0 ? [12, 14, 16] : [11, 13, 15];
  const trait = l => { g.beginPath(); l.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x * c.width, p.y * c.height)); g.stroke(); };
  trait([pts[0], mi(11, 12), mi(23, 24), ...(vu(27, 28) ? [mi(27, 28)] : vu(25, 26) ? [mi(25, 26)] : [])]); trait(br.map(i => pts[i]));
  const d = opt.main > 0, m = pts[d ? 16 : 15], co = pts[d ? 14 : 13], t = T(), W = c.width, H = c.height, b = (geste?.buste || 0) * H, r = raqVue(t);
  if (b) { // vert : raquette vue ; orange pointillé : déduite de l'avant-bras
    let ux, uy, L; if (r) { ux = r.bx - r.mx; uy = r.by - r.my; L = Math.hypot(ux, uy); } else { ux = -(scene.dir?.x ?? 0); uy = -(scene.dir?.y ?? 1); L = b * 1.3; }
    const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; L = Math.max(b * 0.5, Math.min(b * 1.6, L)); const x = m.x * W, y = m.y * H;
    g.save(); g.strokeStyle = r ? '#2fe06b' : '#ff9a2e'; if (!r) g.setLineDash([12, 12]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + ux * L * 0.55, y + uy * L * 0.55); g.stroke();
    g.beginPath(); g.ellipse(x + ux * L * 0.78, y + uy * L * 0.78, L * 0.23, L * 0.18, Math.atan2(uy, ux), 0, 7); g.stroke(); g.restore();
  }
  g.fillStyle = '#e5342c'; g.beginPath(); g.arc(m.x * c.width, m.y * c.height, 12, 0, 7); g.fill();
}
// règle du bas : ta position réelle, où aller, et la limite de la caméra (en rouge)
const rg = $('regle'), rgB = rg.querySelectorAll('.bord'), rgZ = rg.querySelectorAll('.but');
function regle() {
  const oui = partie?.dos && !sansCam && !!geste?.place; rg.hidden = !oui; $('hud').classList.toggle('regle', oui); if (!oui) return;
  const k = opt.depl, x = partie.pas * 0.5, R = Math.max(1, besoinM() + 0.4), pc = m => Math.max(0, Math.min(100, 50 + m / R * 50)), g = pc(-geste.place - ref), d = pc(geste.place - ref);
  rgB[0].style.cssText = `left:0;width:${g}%`; rgB[1].style.cssText = `left:${d}%;right:0`;
  let but = null; rgZ.forEach((z, i) => { const c = partie.phase === 'versJoueur' || partie.phase === 'posee' ? partie.zones?.[i] : undefined; z.hidden = c === undefined; if (z.hidden) return; const ok = Math.abs(c / k - x) < 0.35 / k; z.style.cssText = `left:${pc((c - 0.35) / k)}%;width:${pc((c + 0.35) / k) - pc((c - 0.35) / k)}%`; z.classList.toggle('ok', ok); if (partie.zones.length === 1) but = ok ? 0 : c / k - x; });
  rg.querySelector('b').style.left = pc(x) + '%';
  const ez = partie.phase === 'posee' ? partie.av - partie.avVoulu : 0, fond = Math.abs(ez) >= 0.7 ? `${ez < 0 ? 'Avance' : 'Recule'} de ${cm(Math.abs(ez) / k)}` : ''; if (partie.zones?.length === 2 && partie.phase === 'posee' && [...rgZ].some(z => z.classList.contains('ok'))) but = 0;
  const s = fond ? fond + (but ? ` et va à ${but > 0 ? 'droite' : 'gauche'}` : '') : but === 0 ? 'Bien placé' : but ? `Encore ${cm(Math.max(0.05, Math.abs(but)))} à ${but > 0 ? 'droite' : 'gauche'}` : Math.abs(x) < 0.08 ? 'Au centre' : `Tu es à ${cm(Math.abs(x))} à ${x > 0 ? 'droite' : 'gauche'} du centre`, e = rg.querySelector('span'); if (e.textContent !== s) e.textContent = s;
}
function boucle() {
  requestAnimationFrame(boucle); const t = T(), dt = Math.min(0.1, t - derTemps); derTemps = t;
  if (ecran === 'jeu' && partie) {
    if (!sansCam && !pause && !geste.complet) { absent += dt; if (absent > 2.5) metPause(true); }
    if (!pause) {
      partie.tick(t); if (t >= biper) { biper = 1e18; son(1150, 0.07, 0.3, 'sine'); }
      if (t >= rebond) { rebond = 1e18; son(520, 0.13, 0.9, 'triangle', 0.5); }
      const b = partie.phase === 'versJoueur' && partie.N.gain ? partie.besoin : 0; $('pas').textContent = Math.abs(b) > 0.45 ? (b > 0 ? 'Un pas à droite ▶' : '◀ Un pas à gauche') : '';
    }
    regle(); if (t > msgFin) $('msg').textContent = ''; $('fps').textContent = sansCam ? '' : `${Math.round(cam.fps)} images/s`;
  }
  if (ecran === 'place') attente(t); if (ecran === 'marques') suitMarques(t);
  if (ecran === 'enreg' && !document.hidden) enr?.tick(t);
  // l'image de la caméra est au premier plan : le décor n'a pas besoin d'être fluide
  if ((ecran === 'place' || ecran === 'enreg' || ecran === 'marques') && t - derImage < 0.25) return; derImage = t;
  scene.image(partie, pause ? pause.t : t, dt, opt.main);
  if (ecran === 'jeu' && partie) film.image(t, partie.mode === 'robot' ? `Balle ${partie.st.lances} / ${partie.balles}` : '', $('retour').textContent);
}
window.__tennis = { amazfit, get mq() { return mq; }, raq, get enr() { return enr; }, get seance() { return seance; }, get partie() { return partie; }, get geste() { return geste; }, cam, opt };
choix(); montre('menu'); boucle();
