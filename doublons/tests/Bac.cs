using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using Doublons.Noyau;
using Xunit;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace Doublons.Tests
{
    /// <summary>Un dossier temporaire avec des fichiers fabriqués pour le test.</summary>
    public abstract class Bac : IDisposable
    {
        protected readonly string Racine = Path.Combine(Path.GetTempPath(), "doublons-" + Guid.NewGuid().ToString("N"));
        protected static readonly DateTime Ancien = new DateTime(2024, 5, 17, 10, 0, 0, DateTimeKind.Utc);

        protected Bac() { Directory.CreateDirectory(Racine); }

        protected static byte[] Octets(int graine, int taille) { var o = new byte[taille]; new Random(graine).NextBytes(o); return o; }

        protected string Creer(string nom, byte[] contenu)
        {
            string c = Path.Combine(Racine, nom.Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(c));
            File.WriteAllBytes(c, contenu);
            File.SetLastWriteTimeUtc(c, Ancien);
            return c;
        }

        protected Resultat Analyser(CacheEmpreintes cache = null, Controle c = null, Action<Progression> avance = null)
        {
            return Analyseur.Analyser(new[] { Racine }, cache ?? new CacheEmpreintes(null), c ?? new Controle(), avance);
        }

        protected static string[] Noms(Groupe g) { return g.Fichiers.Select(f => f.Nom).OrderBy(n => n, StringComparer.Ordinal).ToArray(); }

        protected static Fichier Fiche(string chemin)
        {
            var i = new FileInfo(chemin);
            return new Fichier { Dossier = i.DirectoryName, Nom = i.Name, Taille = i.Length, ModifieUtc = i.LastWriteTimeUtc };
        }

        /// <summary>Nom, date et empreinte de tous les fichiers : pour prouver que rien n'a bougé.</summary>
        protected static List<string> Etat(string dossier)
        {
            using (var h = SHA256.Create())
                return Directory.GetFiles(dossier, "*", SearchOption.AllDirectories).OrderBy(x => x, StringComparer.Ordinal)
                    .Select(x => x + "|" + File.GetLastWriteTimeUtc(x).Ticks + "|" + File.GetAttributes(x) + "|" + BitConverter.ToString(h.ComputeHash(File.ReadAllBytes(x)))).ToList();
        }

        public virtual void Dispose() { try { Directory.Delete(Racine, true); } catch (IOException) { } catch (UnauthorizedAccessException) { } }
    }
}
