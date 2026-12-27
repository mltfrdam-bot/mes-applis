using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace Doublons.Noyau
{
    /// <summary>La corbeille du système. Une fausse corbeille la remplace dans certains tests.</summary>
    public interface ICorbeille
    {
        /// <summary>Fichiers à bloquer, avec la raison : là où Windows supprimerait sans corbeille.</summary>
        Dictionary<Fichier, string> Refus(IList<Fichier> fichiers);

        /// <summary>Met un fichier à la corbeille et renvoie son chemin dans la corbeille.</summary>
        /// <exception cref="CorbeilleException"/>
        string Mettre(string chemin);

        bool Contient(string cheminCorbeille, long taille);

        /// <summary>Demande au système de remettre ces fichiers à leur place d'origine.</summary>
        void Restaurer(IList<string> cheminsCorbeille);
    }

    public sealed class CorbeilleException : Exception
    {
        /// <summary>Vrai si le fichier a disparu sans qu'on le retrouve dans la corbeille : il faut tout arrêter.</summary>
        public readonly bool Grave;
        public CorbeilleException(string message, bool grave = false) : base(message) { Grave = grave; }
    }

    /// <summary>Le choix fait dans un groupe : ce qui est coché, et donc ce qui est gardé.</summary>
    public sealed class Choix
    {
        public readonly Groupe Groupe;
        public readonly List<Fichier> Coches, Gardes;

        public Choix(Groupe g, ICollection<Fichier> coches)
        {
            Groupe = g;
            Coches = g.Fichiers.Where(coches.Contains).ToList();
            Gardes = g.Fichiers.Where(f => !coches.Contains(f)).ToList();
        }
    }

    public sealed class Bilan
    {
        public readonly List<Fichier> Faits = new List<Fichier>();
        public readonly List<Ecart> Refuses = new List<Ecart>();
        public string ArretUrgence;
        public bool Arrete;
        public long Octets { get { return Faits.Sum(f => f.Taille); } }
    }

    /// <summary>Met les copies cochées à la corbeille, en revérifiant tout juste avant.</summary>
    public static class Nettoyeur
    {
        private const int Bloc = 1 << 20;

        /// <summary>Règle 4 : les groupes où tout est coché. L'action est interdite s'il y en a un seul.</summary>
        public static List<Groupe> GroupesSansGarde(IEnumerable<Choix> choix)
        {
            return choix.Where(c => c.Coches.Count > 0 && c.Gardes.Count == 0).Select(c => c.Groupe).ToList();
        }

        public static Bilan Executer(IList<Choix> choix, ICorbeille corbeille, Historique historique, Controle controle, Action<int, string> avance = null)
        {
            if (GroupesSansGarde(choix).Count > 0) throw new InvalidOperationException("Un groupe est entièrement coché. Rien n'a été déplacé.");
            var b = new Bilan();
            var refus = corbeille.Refus(choix.SelectMany(c => c.Coches).ToList());
            try
            {
                foreach (var c in choix.Where(c => c.Coches.Count > 0)) Traiter(c, corbeille, historique, controle, avance ?? ((n, t) => { }), refus, b);
            }
            catch (OperationCanceledException) { b.Arrete = true; }
            catch (CorbeilleException e) { b.ArretUrgence = e.Message; }
            catch (Exception e) when (Lecture.EstErreurDisque(e)) { b.ArretUrgence = "L'historique ne peut pas être écrit : " + e.Message; }
            return b;
        }

        private static void Traiter(Choix c, ICorbeille corbeille, Historique historique, Controle controle, Action<int, string> avance, Dictionary<Fichier, string> refus, Bilan b)
        {
            Action<Fichier, string> refuser = (f, raison) => b.Refuses.Add(new Ecart { Chemin = f.Chemin, Raison = raison });
            var garde = c.Gardes[0];
            // Le fichier gardé reste ouvert pendant tout le groupe : personne ne peut le modifier ni l'effacer.
            using (var verrou = new Lecture(garde))
            {
                try
                {
                    verrou.Ouvrir();
                    foreach (var autre in c.Gardes.Skip(1))
                        if (!Identiques(garde, autre, controle)) throw new FichierEcarteException(autre, "Contenu différent");
                }
                catch (FichierEcarteException e)
                {
                    foreach (var f in c.Coches) refuser(f, "Groupe annulé. Fichier gardé « " + e.Fichier.Nom + " » : " + e.Message.ToLowerInvariant());
                    return;
                }

                foreach (var f in c.Coches)
                {
                    controle.Souffler();
                    avance(b.Faits.Count + b.Refuses.Count, f.Chemin);
                    string raison;
                    if (refus.TryGetValue(f, out raison)) { refuser(f, raison); continue; }
                    try
                    {
                        if (!Identiques(garde, f, controle)) { refuser(f, "Contenu différent du fichier gardé"); continue; }
                    }
                    catch (FichierEcarteException e) { refuser(f, e.Fichier == garde ? "Fichier gardé : " + e.Message.ToLowerInvariant() : e.Message); continue; }

                    var entree = historique.Preparer(f, c.Groupe.Empreinte, garde);
                    string ou;
                    try { ou = corbeille.Mettre(f.Chemin); }
                    catch (CorbeilleException e)
                    {
                        if (e.Grave) throw;
                        historique.Annuler(entree);
                        refuser(f, e.Message);
                        continue;
                    }
                    b.Faits.Add(f);
                    historique.Confirmer(entree, ou);
                }
            }
        }

        /// <summary>Compare octet par octet. Faux aussi si les deux chemins visent le même fichier physique.</summary>
        private static bool Identiques(Fichier x, Fichier y, Controle controle)
        {
            if (x.Taille != y.Taille) return false;
            var a = new byte[Bloc]; var b = new byte[Bloc];
            using (var lx = new Lecture(x))
            using (var ly = new Lecture(y))
            {
                string i = lx.Identite();
                if (i != null && i == ly.Identite()) return false;
                while (true)
                {
                    controle.Souffler();
                    int n = lx.Lire(a), m = ly.Lire(b);
                    if (n != m || !Analyseur.MemesOctets(a, b, n)) return false;
                    if (n == 0) return true;
                }
            }
        }

        // ----- Restauration -----

        public static bool Restaurable(Entree e, ICorbeille corbeille)
        {
            return e.Etat == EtatEntree.EnCorbeille && corbeille.Contient(e.CheminCorbeille, e.Taille);
        }

        public static string TexteEtat(Entree e, ICorbeille corbeille)
        {
            if (e.Etat == EtatEntree.Restauree) return "Restauré";
            if (Restaurable(e, corbeille)) return "Dans la corbeille";
            if (File.Exists(Systeme.CheminLong(e.Chemin))) return "À sa place";
            return e.Etat == EtatEntree.Preparee ? "Interrompu : voir la corbeille de Windows" : "N'est plus dans la corbeille";
        }

        /// <summary>Remet les fichiers à leur place, sans jamais remplacer un fichier existant, puis contrôle leur empreinte.</summary>
        public static Bilan Restaurer(IEnumerable<Entree> entrees, ICorbeille corbeille, Historique historique)
        {
            var b = new Bilan();
            var aFaire = new List<Entree>();
            foreach (var e in entrees)
            {
                string raison = null;
                if (!Restaurable(e, corbeille)) raison = "N'est plus dans la corbeille";
                else if (File.Exists(Systeme.CheminLong(e.Chemin)) || aFaire.Any(x => string.Equals(x.Chemin, e.Chemin, StringComparison.OrdinalIgnoreCase)))
                    raison = "Un fichier du même nom existe déjà à cet endroit";
                if (raison == null) aFaire.Add(e); else b.Refuses.Add(new Ecart { Chemin = e.Chemin, Raison = raison });
            }
            if (aFaire.Count == 0) return b;
            string erreur = "Windows n'a pas restauré ce fichier. Il est toujours dans la corbeille";
            try { corbeille.Restaurer(aFaire.Select(e => e.CheminCorbeille).ToList()); }
            catch (CorbeilleException e) { erreur = e.Message; }

            foreach (var e in aFaire)
            {
                var info = new FileInfo(Systeme.CheminLong(e.Chemin));
                if (!info.Exists) { b.Refuses.Add(new Ecart { Chemin = e.Chemin, Raison = erreur }); continue; }
                var f = new Fichier { Dossier = e.Dossier, Nom = e.Nom, Taille = info.Length, ModifieUtc = info.LastWriteTimeUtc };
                string sha;
                try { sha = Analyseur.Sha256(f); }
                catch (FichierEcarteException x) { b.Refuses.Add(new Ecart { Chemin = e.Chemin, Raison = "Revenu, mais non contrôlé : " + x.Message.ToLowerInvariant() }); continue; }
                if (sha != e.Sha) { b.Refuses.Add(new Ecart { Chemin = e.Chemin, Raison = "Revenu, mais son contenu est différent" }); continue; }
                b.Faits.Add(f);
                try { historique.Restaurer(e); }
                catch (Exception x) when (Lecture.EstErreurDisque(x)) { b.ArretUrgence = "Fichiers restaurés, mais l'historique ne peut pas être écrit : " + x.Message; }
            }
            return b;
        }
    }
}
