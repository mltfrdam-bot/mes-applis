using System;
using System.IO;

namespace Doublons.Noyau
{
    /// <summary>
    /// Lit un fichier en lecture seule. Refuse un fichier ouvert en écriture ailleurs,
    /// et vérifie avant et après que le fichier n'a pas changé.
    /// </summary>
    public sealed class Lecture : IDisposable
    {
        private readonly Fichier _f;
        private FileStream _flux;
        private long _position;

        public Lecture(Fichier f) { _f = f; }

        /// <summary>Remplit le tampon (moins à la fin du fichier). Renvoie 0 quand tout est lu et vérifié.</summary>
        public int Lire(byte[] tampon)
        {
            try
            {
                if (_flux == null) OuvrirFlux();
                int total = 0;
                while (total < tampon.Length)
                {
                    int n = _flux.Read(tampon, total, tampon.Length - total);
                    if (n == 0) break;
                    total += n;
                }
                _position += total;
                if (_position > _f.Taille || (total == 0 && _position != _f.Taille)) throw Change();
                if (total == 0) VerifierInchange();
                return total;
            }
            catch (Exception e) when (EstErreurDisque(e)) { throw new FichierEcarteException(_f, Raison(e)); }
        }

        /// <summary>Identité physique (disque + numéro). Null si inconnue.</summary>
        public string Identite()
        {
            try
            {
                if (_flux == null) OuvrirFlux();
                return Systeme.Identite(_flux.SafeFileHandle);
            }
            catch (Exception e) when (EstErreurDisque(e)) { throw new FichierEcarteException(_f, Raison(e)); }
        }

        /// <summary>Ouvre et bloque le fichier : il ne peut plus être modifié ni effacé tant qu'il n'est pas refermé.</summary>
        public void Ouvrir()
        {
            try { OuvrirFlux(); }
            catch (Exception e) when (EstErreurDisque(e)) { throw new FichierEcarteException(_f, Raison(e)); }
        }

        private void OuvrirFlux()
        {
            // FileShare.Read : l'ouverture échoue si un autre programme est en train d'écrire dedans.
            _flux = new FileStream(Systeme.CheminLong(_f.Chemin), FileMode.Open, FileAccess.Read, FileShare.Read, 4096, FileOptions.SequentialScan);
            VerifierInchange();
            _flux.Seek(_position, SeekOrigin.Begin);
        }

        private void VerifierInchange()
        {
            if (_flux.Length != _f.Taille || File.GetLastWriteTimeUtc(Systeme.CheminLong(_f.Chemin)) != _f.ModifieUtc) throw Change();
        }

        private FichierEcarteException Change() { return new FichierEcarteException(_f, "Modifié pendant l'analyse"); }

        public void Fermer()
        {
            if (_flux != null) _flux.Dispose();
            _flux = null;
        }

        public void Dispose() { Fermer(); }

        public static bool EstErreurDisque(Exception e)
        {
            return e is IOException || e is UnauthorizedAccessException || e is System.Security.SecurityException
                || e is NotSupportedException || e is ArgumentException;
        }

        public static string Raison(Exception e)
        {
            if (e is FileNotFoundException || e is DirectoryNotFoundException) return "Introuvable";
            if (e is UnauthorizedAccessException || e is System.Security.SecurityException) return "Accès refusé par Windows";
            int code = e.HResult & 0xFFFF;
            if (e is IOException && (code == 32 || code == 33)) return "En cours d'utilisation par un autre programme";
            return "Illisible";
        }
    }
}
