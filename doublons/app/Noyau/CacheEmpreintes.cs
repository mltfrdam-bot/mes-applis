using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;

namespace Doublons.Noyau
{
    /// <summary>
    /// Empreintes gardées sur le PC pour aller plus vite la fois suivante.
    /// Elles servent seulement à trier : la comparaison octet par octet est toujours refaite.
    /// </summary>
    public sealed class CacheEmpreintes : IDisposable
    {
        private sealed class Entree { public long Taille; public long Date; public string Sha; }

        private readonly Dictionary<string, Entree> _entrees =
            new Dictionary<string, Entree>(Systeme.Windows ? StringComparer.OrdinalIgnoreCase : StringComparer.Ordinal);
        private StreamWriter _ecriture;

        /// <param name="chemin">Fichier du cache, ou null pour rester en mémoire.</param>
        public CacheEmpreintes(string chemin)
        {
            if (chemin == null) return;
            try
            {
                int lignes = 0;
                if (File.Exists(chemin))
                    foreach (var ligne in File.ReadLines(chemin, Encoding.UTF8)) { lignes++; LireLigne(ligne); }
                else Directory.CreateDirectory(Path.GetDirectoryName(chemin));

                bool nettoyer = lignes > 2 * _entrees.Count + 1000;
                _ecriture = new StreamWriter(new FileStream(chemin, nettoyer ? FileMode.Create : FileMode.Append, FileAccess.Write, FileShare.Read), new UTF8Encoding(false));
                if (nettoyer) foreach (var e in _entrees) Ecrire(e.Key, e.Value);
                else if (lignes > 0) _ecriture.WriteLine(); // au cas où la dernière ligne aurait été coupée
                _ecriture.Flush();
            }
            catch (Exception e) when (Lecture.EstErreurDisque(e)) { _ecriture = null; } // tant pis : on recalculera
        }

        private void LireLigne(string ligne)
        {
            var p = ligne.Split(new[] { '\t' }, 4);
            long taille, date;
            if (p.Length != 4 || p[2].Length != 64 || p[3].Length == 0) return;
            if (!long.TryParse(p[0], NumberStyles.None, CultureInfo.InvariantCulture, out taille)) return;
            if (!long.TryParse(p[1], NumberStyles.None, CultureInfo.InvariantCulture, out date)) return;
            _entrees[p[3]] = new Entree { Taille = taille, Date = date, Sha = p[2] };
        }

        public string Chercher(Fichier f)
        {
            Entree e;
            return _entrees.TryGetValue(f.Chemin, out e) && e.Taille == f.Taille && e.Date == f.ModifieUtc.Ticks ? e.Sha : null;
        }

        public void Garder(Fichier f, string sha)
        {
            var e = new Entree { Taille = f.Taille, Date = f.ModifieUtc.Ticks, Sha = sha };
            _entrees[f.Chemin] = e;
            if (_ecriture == null) return;
            try { Ecrire(f.Chemin, e); _ecriture.Flush(); }
            catch (IOException) { _ecriture = null; }
        }

        private void Ecrire(string chemin, Entree e)
        {
            if (chemin.IndexOfAny(new[] { '\n', '\r' }) >= 0) return;
            _ecriture.WriteLine(e.Taille.ToString(CultureInfo.InvariantCulture) + "\t" + e.Date.ToString(CultureInfo.InvariantCulture) + "\t" + e.Sha + "\t" + chemin);
        }

        public void Dispose()
        {
            try { if (_ecriture != null) _ecriture.Dispose(); } catch (IOException) { }
            _ecriture = null;
        }
    }
}
