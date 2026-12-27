using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;

namespace Doublons.Noyau
{
    public enum EtatEntree { Preparee, EnCorbeille, Annulee, Restauree }

    /// <summary>Un fichier mis à la corbeille.</summary>
    public sealed class Entree
    {
        public string Id;
        public DateTime DateUtc;
        public string Nom, Dossier, Garde, Sha, CheminCorbeille;
        public long Taille;
        public EtatEntree Etat;
        public string Chemin { get { return Path.Combine(Dossier, Nom); } }
    }

    /// <summary>
    /// Historique sur le PC. On n'ajoute que des lignes, jamais d'effacement.
    /// Chaque fichier est noté AVANT d'être déplacé : même une panne laisse une trace.
    /// </summary>
    public sealed class Historique
    {
        private readonly string _chemin;
        private readonly List<Entree> _entrees = new List<Entree>();

        public IEnumerable<Entree> Entrees { get { return _entrees.Where(e => e.Etat != EtatEntree.Annulee); } }

        public Historique(string chemin)
        {
            _chemin = chemin;
            if (!File.Exists(chemin)) return;
            foreach (var ligne in File.ReadLines(chemin, Encoding.UTF8)) Lire(ligne.Split('\t'));
        }

        private void Lire(string[] p)
        {
            if (p.Length < 2) return;
            long date, taille;
            if (p[0] == "P" && p.Length == 8 && long.TryParse(p[2], out date) && long.TryParse(p[3], out taille))
            {
                _entrees.Add(new Entree { Id = p[1], DateUtc = new DateTime(date, DateTimeKind.Utc), Taille = taille, Sha = p[4], Nom = p[5], Dossier = p[6], Garde = p[7] });
                return;
            }
            var e = _entrees.FirstOrDefault(x => x.Id == p[1]);
            if (e == null) return;
            if (p[0] == "C" && p.Length == 3) { e.Etat = EtatEntree.EnCorbeille; e.CheminCorbeille = p[2]; }
            if (p[0] == "A") e.Etat = EtatEntree.Annulee;
            if (p[0] == "R") e.Etat = EtatEntree.Restauree;
        }

        public Entree Preparer(Fichier f, string sha, Fichier garde)
        {
            var e = new Entree { Id = Guid.NewGuid().ToString("N"), DateUtc = DateTime.UtcNow, Taille = f.Taille, Sha = sha, Nom = f.Nom, Dossier = f.Dossier, Garde = garde.Chemin };
            Ecrire("P", e.Id, e.DateUtc.Ticks.ToString(CultureInfo.InvariantCulture), e.Taille.ToString(CultureInfo.InvariantCulture), sha, e.Nom, e.Dossier, e.Garde);
            _entrees.Add(e);
            return e;
        }

        public void Confirmer(Entree e, string cheminCorbeille)
        {
            e.CheminCorbeille = cheminCorbeille; e.Etat = EtatEntree.EnCorbeille;
            Ecrire("C", e.Id, cheminCorbeille);
        }

        public void Annuler(Entree e) { e.Etat = EtatEntree.Annulee; Ecrire("A", e.Id); }
        public void Restaurer(Entree e) { e.Etat = EtatEntree.Restauree; Ecrire("R", e.Id); }

        private void Ecrire(params string[] champs)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(_chemin));
            using (var flux = new FileStream(_chemin, FileMode.Append, FileAccess.Write, FileShare.Read))
            {
                // Saut de ligne avant et après : une ligne coupée par une panne n'abîme pas la suivante
                var o = new UTF8Encoding(false).GetBytes("\n" + string.Join("\t", champs) + "\n");
                flux.Write(o, 0, o.Length);
                flux.Flush(true);
            }
        }
    }
}
