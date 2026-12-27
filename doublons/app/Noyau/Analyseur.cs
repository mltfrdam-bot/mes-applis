using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Security.Cryptography;

namespace Doublons.Noyau
{
    /// <summary>Cherche les copies exactes : même taille, puis même SHA-256, puis mêmes octets. Lecture seule.</summary>
    public sealed class Analyseur
    {
        private const int Bloc = 1 << 20;
        private readonly CacheEmpreintes _cache;
        private readonly Controle _c;
        private readonly Action<Progression> _avance;
        private readonly byte[] _a = new byte[Bloc], _b = new byte[Bloc];
        private readonly Resultat _r = new Resultat();
        private Phase _phase;
        private long _fait, _total;

        private Analyseur(CacheEmpreintes cache, Controle c, Action<Progression> avance)
        {
            _cache = cache; _c = c; _avance = avance ?? (p => { });
        }

        /// <exception cref="OperationCanceledException">L'analyse a été arrêtée. Les empreintes déjà calculées sont gardées.</exception>
        public static Resultat Analyser(IEnumerable<string> dossiers, CacheEmpreintes cache, Controle c, Action<Progression> avance = null)
        {
            return new Analyseur(cache, c, avance).Lancer(dossiers.ToList());
        }

        private Resultat Lancer(List<string> dossiers)
        {
            var chrono = Stopwatch.StartNew();
            _r.Dossiers = dossiers;

            _phase = Phase.Recherche;
            var fichiers = Recherche.Trouver(dossiers, _r.Ecarts, _c,
                (n, d) => { _r.FichiersTrouves = n; Dire(d); });
            _r.FichiersTrouves = fichiers.Count;
            _r.OctetsTrouves = fichiers.Sum(f => f.Taille);

            // 1. Même taille
            var candidats = fichiers.GroupBy(f => f.Taille).Where(g => g.Count() > 1).ToList();

            // 2. Même SHA-256
            _phase = Phase.Empreintes; _fait = 0; _total = candidats.Sum(g => g.Key * g.Count());
            var paquets = new List<List<Fichier>>();
            var shas = new List<string>();
            foreach (var g in candidats)
            {
                var parSha = new Dictionary<string, List<Fichier>>();
                foreach (var f in g.OrderBy(f => f.Chemin, StringComparer.OrdinalIgnoreCase))
                {
                    long but = _fait + f.Taille;
                    string sha = Empreinte(f);
                    _fait = but;
                    if (sha == null) continue;
                    List<Fichier> l;
                    if (!parSha.TryGetValue(sha, out l)) parSha[sha] = l = new List<Fichier>();
                    l.Add(f);
                }
                foreach (var p in parSha.Where(p => p.Value.Count > 1)) { paquets.Add(p.Value); shas.Add(p.Key); }
            }

            // 3. Mêmes octets
            _phase = Phase.Comparaison; _fait = 0; _total = paquets.Sum(p => p[0].Taille * (p.Count - 1));
            for (int i = 0; i < paquets.Count; i++)
            {
                long but = _fait + paquets[i][0].Taille * (paquets[i].Count - 1);
                foreach (var identiques in Verifier(paquets[i]))
                    _r.Groupes.Add(new Groupe { Taille = identiques[0].Taille, Empreinte = shas[i], Fichiers = identiques });
                _fait = but;
            }

            _r.Groupes = _r.Groupes.OrderByDescending(g => g.PlaceEnTrop).ThenBy(g => g.Fichiers[0].Chemin, StringComparer.OrdinalIgnoreCase).ToList();
            for (int i = 0; i < _r.Groupes.Count; i++) _r.Groupes[i].Numero = i + 1;
            Dire("");
            _r.Duree = chrono.Elapsed;
            return _r;
        }

        private string Empreinte(Fichier f)
        {
            _c.Souffler();
            Dire(f.Chemin);
            string sha = _cache.Chercher(f);
            if (sha != null) { _r.EmpreintesReprises++; return sha; }
            try
            {
                sha = Sha256(f, _a, l => _c.Souffler(l), n => { _fait += n; Dire(f.Chemin); });
                _cache.Garder(f, sha);
                _r.EmpreintesCalculees++;
                return sha;
            }
            catch (FichierEcarteException e) { Ecarter(e); return null; }
        }

        public static string Sha256(Fichier f) { return Sha256(f, new byte[Bloc], l => { }, n => { }); }

        private static string Sha256(Fichier f, byte[] tampon, Action<Lecture> souffler, Action<int> lu)
        {
            using (var h = CreerSha256())
            using (var l = new Lecture(f))
            {
                while (true)
                {
                    souffler(l);
                    int n = l.Lire(tampon);
                    if (n == 0) break;
                    h.TransformBlock(tampon, 0, n, null, 0);
                    lu(n);
                }
                h.TransformFinalBlock(tampon, 0, 0);
                return BitConverter.ToString(h.Hash).Replace("-", "").ToLowerInvariant();
            }
        }

        private static SHA256 CreerSha256()
        {
#if NET48
            // Version de Windows, bien plus rapide que celle de .NET
            try { return new SHA256Cng(); } catch (Exception e) when (e is PlatformNotSupportedException || e is NotImplementedException) { }
#endif
            return SHA256.Create();
        }

        /// <summary>Compare tout un paquet octet par octet. Un fichier douteux est retiré, et le paquet est recomparé sans lui.</summary>
        private List<List<Fichier>> Verifier(List<Fichier> paquet)
        {
            var restants = new List<Fichier>(paquet);
            while (true)
            {
                try { return Classer(restants); }
                catch (FichierEcarteException e) { Ecarter(e); restants.Remove(e.Fichier); }
            }
        }

        private List<List<Fichier>> Classer(List<Fichier> fichiers)
        {
            var classes = new List<List<Fichier>>();
            var memes = new List<Fichier>();
            foreach (var f in fichiers)
            {
                bool place = false;
                foreach (var classe in classes)
                {
                    var egalite = Comparer(classe[0], f);
                    if (egalite == Egalite.Differents) continue;
                    if (egalite == Egalite.Identiques)
                    {
                        // Un lien physique peut viser un autre membre que le premier
                        if (classe.Skip(1).Any(m => MemeFichierPhysique(m, f))) memes.Add(f); else classe.Add(f);
                    }
                    else memes.Add(f);
                    place = true;
                    break;
                }
                if (!place) classes.Add(new List<Fichier> { f });
            }
            foreach (var f in memes) _r.Ecarts.Add(new Ecart { Chemin = f.Chemin, Raison = "Même fichier vu sous deux noms (pas une copie)" });
            return classes.Where(k => k.Count > 1).ToList();
        }

        private enum Egalite { Differents, Identiques, MemeFichier }

        private bool MemeFichierPhysique(Fichier x, Fichier y)
        {
            using (var lx = new Lecture(x)) using (var ly = new Lecture(y)) return Meme(lx, ly);
        }

        private static bool Meme(Lecture x, Lecture y)
        {
            string i = x.Identite();
            return i != null && i == y.Identite();
        }

        private Egalite Comparer(Fichier x, Fichier y)
        {
            using (var lx = new Lecture(x))
            using (var ly = new Lecture(y))
            {
                if (Meme(lx, ly)) return Egalite.MemeFichier;
                while (true)
                {
                    _c.Souffler(lx, ly);
                    int n = lx.Lire(_a), m = ly.Lire(_b);
                    if (n != m || !MemesOctets(_a, _b, n)) return Egalite.Differents;
                    if (n == 0) return Egalite.Identiques;
                    _fait += n;
                    Dire(y.Chemin);
                }
            }
        }

        public static unsafe bool MemesOctets(byte[] a, byte[] b, int n)
        {
            if (n > a.Length || n > b.Length) throw new ArgumentOutOfRangeException("n");
            fixed (byte* pa = a, pb = b)
            {
                int i = 0;
                for (; i + 8 <= n; i += 8) if (*(long*)(pa + i) != *(long*)(pb + i)) return false;
                for (; i < n; i++) if (pa[i] != pb[i]) return false;
            }
            return true;
        }

        private void Ecarter(FichierEcarteException e) { _r.Ecarts.Add(new Ecart { Chemin = e.Fichier.Chemin, Raison = e.Message }); }

        private void Dire(string enCours)
        {
            _avance(new Progression { Phase = _phase, FichiersTrouves = _r.FichiersTrouves, Fait = _fait, Total = _total, EnCours = enCours });
        }
    }
}
