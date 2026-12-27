using System;
using System.Globalization;
using System.Linq;
using System.Text;

namespace Doublons.Noyau
{
    public static class Texte
    {
        private static readonly CultureInfo Fr = CultureInfo.GetCultureInfo("fr-FR");

        public static string Taille(long o)
        {
            if (o < 1024) return o + " o";
            double v = o; int u = -1;
            string[] noms = { "Ko", "Mo", "Go", "To" };
            while (v >= 1024 && u < noms.Length - 1) { v /= 1024; u++; }
            return v.ToString(v < 100 ? "0.0" : "0", Fr) + " " + noms[u];
        }

        public static string Date(DateTime utc) { return utc.ToLocalTime().ToString("dd/MM/yyyy HH:mm", Fr); }

        public static string Duree(TimeSpan d)
        {
            if (d.TotalMinutes < 1) return (int)Math.Ceiling(d.TotalSeconds) + " s";
            return d.TotalHours < 1 ? d.Minutes + " min " + d.Seconds + " s" : (int)d.TotalHours + " h " + d.Minutes + " min";
        }

        public static string Compte(int n, string mot) { return n.ToString("N0", Fr) + " " + mot + (n > 1 ? "s" : ""); }
    }

    /// <summary>Texte à coller dans une conversation avec Claude. Aucun contenu de photo, et le nom de session Windows est masqué.</summary>
    public static class Rapport
    {
        public const int MaxGroupes = 100, MaxEcarts = 50;

        public static string Ecrire(Resultat r, string version, string profil, Historique h = null, Bilan b = null)
        {
            Func<string, string> m = c => Masquer(c, profil);
            var s = new StringBuilder();
            s.AppendLine("RAPPORT DOUBLONS (version " + version + ")");
            s.AppendLine("Système : " + Environment.OSVersion.VersionString);
            s.AppendLine("Dossiers : " + string.Join(" ; ", r.Dossiers.Select(m)));
            s.AppendLine("Photos et vidéos : " + r.FichiersTrouves + " (" + Texte.Taille(r.OctetsTrouves) + ")");
            s.AppendLine("Groupes identiques : " + r.Groupes.Count);
            s.AppendLine("Copies en trop : " + r.CopiesEnTrop + " (" + Texte.Taille(r.PlaceEnTrop) + ")");
            s.AppendLine("Empreintes : " + r.EmpreintesCalculees + " calculées, " + r.EmpreintesReprises + " reprises");
            s.AppendLine("Durée : " + Texte.Duree(r.Duree));
            s.AppendLine("Laissés de côté : " + r.Ecarts.Count);
            foreach (var g in r.Ecarts.GroupBy(e => e.Raison).OrderByDescending(g => g.Count())) s.AppendLine("  - " + g.Key + " : " + g.Count());

            if (h != null)
            {
                s.AppendLine("Historique : " + h.Entrees.Count() + " mis à la corbeille, dont " + h.Entrees.Count(e => e.Etat == EtatEntree.Restauree) + " restaurés");
                foreach (var e in h.Entrees.Where(e => e.Etat == EtatEntree.Preparee)) s.AppendLine("  Interrompu : " + m(e.Chemin));
            }
            if (b != null)
            {
                s.AppendLine("Dernière action : " + b.Faits.Count + " réussis (" + Texte.Taille(b.Octets) + "), " + b.Refuses.Count + " refusés");
                if (b.ArretUrgence != null) s.AppendLine("  ARRÊT : " + b.ArretUrgence);
                foreach (var e in b.Refuses.Take(MaxEcarts)) s.AppendLine("  " + e.Raison + " : " + m(e.Chemin));
            }

            s.AppendLine();
            s.AppendLine("GROUPES" + (r.Groupes.Count > MaxGroupes ? " (les " + MaxGroupes + " plus gros sur " + r.Groupes.Count + ")" : ""));
            foreach (var g in r.Groupes.Take(MaxGroupes))
            {
                s.AppendLine("Groupe " + g.Numero + " : " + g.Fichiers.Count + " fichiers de " + Texte.Taille(g.Taille));
                foreach (var f in g.Fichiers) s.AppendLine("  " + Texte.Date(f.ModifieUtc) + "  " + m(f.Chemin));
            }
            if (r.Ecarts.Count > 0)
            {
                s.AppendLine();
                s.AppendLine("LAISSÉS DE CÔTÉ" + (r.Ecarts.Count > MaxEcarts ? " (" + MaxEcarts + " premiers sur " + r.Ecarts.Count + ")" : ""));
                foreach (var e in r.Ecarts.Take(MaxEcarts)) s.AppendLine("  " + e.Raison + " : " + m(e.Chemin));
            }
            return s.ToString();
        }

        private static string Masquer(string chemin, string profil)
        {
            if (string.IsNullOrEmpty(profil) || !chemin.StartsWith(profil, StringComparison.OrdinalIgnoreCase)) return chemin;
            if (chemin.Length > profil.Length && chemin[profil.Length] != '\\' && chemin[profil.Length] != '/') return chemin;
            return "(mon dossier)" + chemin.Substring(profil.Length);
        }
    }
}
