using System;
using System.Collections.Generic;
using System.IO;

namespace Doublons.Noyau
{
    /// <summary>Trouve les photos et vidéos dans les dossiers choisis.</summary>
    public static class Recherche
    {
        public static readonly HashSet<string> Extensions = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            ".jpg", ".jpeg", ".jpe", ".png", ".gif", ".bmp", ".webp", ".heic", ".heif", ".avif", ".jxl", ".tif", ".tiff",
            ".dng", ".cr2", ".cr3", ".nef", ".arw", ".orf", ".rw2", ".raf", ".srw", ".pef",
            ".mp4", ".m4v", ".mov", ".avi", ".mkv", ".webm", ".3gp", ".3g2", ".wmv", ".mpg", ".mpeg", ".mts", ".m2ts", ".flv", ".vob"
        };

        // À la racine d'un disque : dossiers de Windows et des programmes
        private static readonly HashSet<string> RacineSysteme = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "Windows", "Windows.old", "Program Files", "Program Files (x86)", "ProgramData", "Recovery", "$WinREAgent"
        };

        // OFFLINE, RECALL_ON_OPEN, RECALL_ON_DATA_ACCESS : le contenu n'est pas sur ce PC
        private const int EnLigne = 0x1000 | 0x40000 | 0x400000;

        /// <summary>Un fichier modifié il y a moins de 30 secondes est peut-être encore en cours de copie.</summary>
        public static readonly TimeSpan TropRecent = TimeSpan.FromSeconds(30);

        public static bool EstEnLigneSeulement(FileAttributes a) { return ((int)a & EnLigne) != 0; }

        public static List<Fichier> Trouver(IEnumerable<string> dossiers, List<Ecart> ecarts, Controle c, Action<int, string> avance)
        {
            var trouves = new List<Fichier>();
            var vus = new HashSet<string>(Systeme.Windows ? StringComparer.OrdinalIgnoreCase : StringComparer.Ordinal);
            var maintenant = DateTime.UtcNow;
            var pile = new Stack<string>();
            foreach (var d in dossiers)
            {
                string plein;
                try { plein = Path.GetFullPath(d); }
                catch (Exception e) when (Lecture.EstErreurDisque(e)) { ecarts.Add(new Ecart { Chemin = d, Raison = "Dossier illisible" }); continue; }
                string racine = Path.GetPathRoot(plein);
                if (plein.Length > racine.Length) plein = plein.TrimEnd('\\', '/');
                if (!Directory.Exists(plein)) { ecarts.Add(new Ecart { Chemin = plein, Raison = "Dossier introuvable" }); continue; }
                pile.Push(plein);
            }

            while (pile.Count > 0)
            {
                c.Souffler();
                string dossier = pile.Pop();
                if (!vus.Add(dossier)) continue; // dossier déjà vu (choisi deux fois, ou dossier dans un dossier)
                avance(trouves.Count, dossier);

                FileSystemInfo[] contenu;
                try { contenu = new DirectoryInfo(Systeme.CheminLong(dossier)).GetFileSystemInfos(); }
                catch (Exception e) when (Lecture.EstErreurDisque(e))
                {
                    ecarts.Add(new Ecart { Chemin = dossier, Raison = "Dossier : " + Lecture.Raison(e).ToLowerInvariant() });
                    continue;
                }

                bool aLaRacine = Path.GetPathRoot(dossier) == dossier;
                foreach (var x in contenu)
                {
                    string chemin = Path.Combine(dossier, x.Name);
                    try
                    {
                        var attributs = x.Attributes;
                        var fichier = x as FileInfo;
                        if (fichier != null && !Extensions.Contains(Path.GetExtension(x.Name))) continue;
                        if ((attributs & FileAttributes.ReparsePoint) != 0 && Systeme.EstLien(chemin))
                        {
                            ecarts.Add(new Ecart { Chemin = chemin, Raison = "Lien vers un autre emplacement" });
                            continue;
                        }
                        if (fichier == null)
                        {
                            if (string.Equals(x.Name, "$RECYCLE.BIN", StringComparison.OrdinalIgnoreCase)
                                || string.Equals(x.Name, "System Volume Information", StringComparison.OrdinalIgnoreCase)) continue;
                            bool systeme = (aLaRacine && RacineSysteme.Contains(x.Name))
                                || (string.Equals(x.Name, "AppData", StringComparison.OrdinalIgnoreCase) && (attributs & FileAttributes.Hidden) != 0);
                            if (systeme) ecarts.Add(new Ecart { Chemin = chemin, Raison = "Dossier de Windows ou des programmes" });
                            else pile.Push(chemin);
                            continue;
                        }
                        if (EstEnLigneSeulement(attributs)) { ecarts.Add(new Ecart { Chemin = chemin, Raison = "En ligne seulement (OneDrive)" }); continue; }
                        if (fichier.Length == 0) { ecarts.Add(new Ecart { Chemin = chemin, Raison = "Fichier vide" }); continue; }
                        var age = maintenant - fichier.LastWriteTimeUtc;
                        if (age >= TimeSpan.Zero && age < TropRecent) { ecarts.Add(new Ecart { Chemin = chemin, Raison = "Modifié à l'instant (copie en cours ?)" }); continue; }
                        trouves.Add(new Fichier { Dossier = dossier, Nom = x.Name, Taille = fichier.Length, ModifieUtc = fichier.LastWriteTimeUtc });
                    }
                    catch (Exception e) when (Lecture.EstErreurDisque(e)) { ecarts.Add(new Ecart { Chemin = chemin, Raison = Lecture.Raison(e) }); }
                }
            }
            avance(trouves.Count, "");
            return trouves;
        }
    }
}
