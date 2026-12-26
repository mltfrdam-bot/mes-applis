using System;
using System.Collections.Generic;
using System.Linq;

namespace Doublons.Noyau
{
    /// <summary>Une photo ou une vidéo, telle qu'elle était quand on l'a trouvée.</summary>
    public sealed class Fichier
    {
        public string Dossier;
        public string Nom;
        public long Taille;
        public DateTime ModifieUtc;
        public string Chemin { get { return System.IO.Path.Combine(Dossier, Nom); } }
    }

    /// <summary>Un fichier ou un dossier laissé de côté, avec la raison.</summary>
    public sealed class Ecart
    {
        public string Chemin;
        public string Raison;
    }

    /// <summary>Des fichiers strictement identiques, octet par octet.</summary>
    public sealed class Groupe
    {
        public int Numero;
        public long Taille;
        public string Empreinte;
        public List<Fichier> Fichiers;
        public long PlaceEnTrop { get { return Taille * (Fichiers.Count - 1); } }
    }

    public sealed class Resultat
    {
        public List<string> Dossiers = new List<string>();
        public List<Groupe> Groupes = new List<Groupe>();
        public List<Ecart> Ecarts = new List<Ecart>();
        public int FichiersTrouves;
        public long OctetsTrouves;
        public int EmpreintesCalculees;
        public int EmpreintesReprises;
        public TimeSpan Duree;
        public int CopiesEnTrop { get { return Groupes.Sum(g => g.Fichiers.Count - 1); } }
        public long PlaceEnTrop { get { return Groupes.Sum(g => g.PlaceEnTrop); } }
    }

    public enum Phase { Recherche = 1, Empreintes = 2, Comparaison = 3 }

    /// <summary>Photo de l'avancement à un instant donné.</summary>
    public sealed class Progression
    {
        public Phase Phase;
        public int FichiersTrouves;
        public long Fait;
        public long Total;
        public string EnCours;
        public int Pourcent { get { return Total <= 0 ? 0 : (int)Math.Min(100, Fait * 100 / Total); } }
    }

    /// <summary>Un fichier qu'il faut laisser de côté : illisible, en cours d'écriture, modifié…</summary>
    public sealed class FichierEcarteException : Exception
    {
        public readonly Fichier Fichier;
        public FichierEcarteException(Fichier f, string raison) : base(raison) { Fichier = f; }
    }
}
