using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Doublons.Noyau;
using Xunit;

namespace Doublons.Tests
{
    /// <summary>Règles de l'étape 2, avec une fausse corbeille. La vraie est testée dans tests/Windows.</summary>
    public class TestsNettoyage : Bac
    {
        private sealed class Fausse : ICorbeille
        {
            public readonly string Lieu;
            public readonly List<string> Appels = new List<string>();
            public Action<string> Avant = c => { };
            public Func<Fichier, string> Refuser = f => null;
            public string Panne; public bool Grave;
            public Fausse(string lieu) { Lieu = lieu; Directory.CreateDirectory(lieu); }
            public Dictionary<Fichier, string> Refus(IList<Fichier> l) { return l.Where(f => Refuser(f) != null).ToDictionary(f => f, f => Refuser(f)); }
            public string Mettre(string c)
            {
                Appels.Add(Path.GetFileName(c)); Avant(c);
                if (Panne != null) throw new CorbeilleException(Panne, Grave);
                string d = Path.Combine(Lieu, Guid.NewGuid().ToString("N"));
                File.Move(c, d); _origine[d] = c;
                return d;
            }
            private readonly Dictionary<string, string> _origine = new Dictionary<string, string>();
            public bool Contient(string c, long t) { return File.Exists(c) && new FileInfo(c).Length == t; }
            public void Restaurer(IList<string> l) { foreach (var c in l) File.Move(c, _origine[c]); }
        }

        private readonly Fausse _corbeille;
        private readonly string _fichierHisto;
        private readonly Historique _histo;

        public TestsNettoyage()
        {
            _corbeille = new Fausse(Path.Combine(Racine, "corbeille"));
            _fichierHisto = Path.Combine(Racine, "donnees", "historique.txt");
            _histo = new Historique(_fichierHisto);
        }

        /// <summary>Un groupe de copies ; les noms donnés dans « coches » sont cochés.</summary>
        private Choix Groupe(int graine, string noms, string coches)
        {
            var g = new Groupe { Numero = graine, Taille = 5000, Fichiers = noms.Split(' ').Select(n => Fiche(Creer(n, Octets(graine, 5000)))).ToList() };
            g.Empreinte = Analyseur.Sha256(g.Fichiers[0]);
            return new Choix(g, g.Fichiers.Where(f => coches.Split(' ').Contains(f.Nom)).ToList());
        }

        private Bilan Lancer(params Choix[] c) { return Nettoyeur.Executer(c, _corbeille, _histo, new Controle()); }
        private bool Existe(string nom) { return File.Exists(Path.Combine(Racine, nom)); }

        // ----- Règle 4 -----

        [Fact]
        public void Regle4_ToutCocheBloqueTouteLAction()
        {
            var bon = Groupe(1, "a.jpg b.jpg", "b.jpg"); var tout = Groupe(2, "c.jpg d.jpg", "c.jpg d.jpg");
            Assert.Same(tout.Groupe, Assert.Single(Nettoyeur.GroupesSansGarde(new[] { bon, tout })));
            Assert.Throws<InvalidOperationException>(() => Lancer(bon, tout));
            Assert.Empty(_corbeille.Appels);
            Assert.True(Existe("a.jpg") && Existe("b.jpg") && Existe("c.jpg") && Existe("d.jpg"));
        }

        [Fact]
        public void Regle4_LeFichierGardeReste()
        {
            var b = Lancer(Groupe(1, "a.jpg b.jpg c.jpg", "a.jpg c.jpg"));
            Assert.Equal(2, b.Faits.Count); Assert.Equal(10000, b.Octets); Assert.Empty(b.Refuses);
            Assert.True(Existe("b.jpg") && !Existe("a.jpg") && !Existe("c.jpg"));
        }

        // ----- Règle 5 -----

        [Theory]
        [InlineData("absent")]
        [InlineData("date")]
        [InlineData("contenu")]
        [InlineData("taille")]
        [InlineData("occupe")]
        public void Regle5_FichierGardeDouteuxAnnuleSonGroupeSeulement(string cas)
        {
            var mauvais = Groupe(1, "a.jpg b.jpg", "b.jpg"); var bon = Groupe(2, "c.jpg d.jpg", "d.jpg");
            string a = Path.Combine(Racine, "a.jpg");
            FileStream verrou = null;
            if (cas == "absent") File.Delete(a);
            if (cas == "date") File.SetLastWriteTimeUtc(a, Ancien.AddHours(1));
            if (cas == "contenu") { File.WriteAllBytes(a, Octets(9, 5000)); File.SetLastWriteTimeUtc(a, Ancien); } // même taille, même date !
            if (cas == "taille") { File.WriteAllBytes(a, Octets(1, 4000)); File.SetLastWriteTimeUtc(a, Ancien); }
            if (cas == "occupe") verrou = new FileStream(a, FileMode.Open, FileAccess.ReadWrite, FileShare.None);
            Bilan b;
            using (verrou) b = Lancer(mauvais, bon);
            Assert.True(Existe("b.jpg"));
            Assert.Equal("d.jpg", Assert.Single(b.Faits).Nom);
            Assert.Equal("b.jpg", Path.GetFileName(Assert.Single(b.Refuses).Chemin));
            Assert.Equal(new[] { "d.jpg" }, _corbeille.Appels);
        }

        [Fact]
        public void Regle5_TousLesFichiersGardesSontVerifies()
        {
            var c = Groupe(1, "a.jpg b.jpg c.jpg", "c.jpg");
            File.Delete(Path.Combine(Racine, "b.jpg"));
            Assert.Empty(Lancer(c).Faits);
            Assert.True(Existe("c.jpg"));
        }

        [Fact]
        public void Regle5_LeFichierGardeEstVerrouillePendantLAction()
        {
            bool bloque = false;
            _corbeille.Avant = x =>
            {
                try { using (new FileStream(Path.Combine(Racine, "a.jpg"), FileMode.Open, FileAccess.ReadWrite, FileShare.None)) { } }
                catch (IOException) { bloque = true; }
            };
            Assert.Single(Lancer(Groupe(1, "a.jpg b.jpg", "b.jpg")).Faits);
            Assert.True(bloque);
        }

        // ----- Règle 6 -----

        [Theory]
        [InlineData(false)]
        [InlineData(true)]
        public void Regle6_FichierCocheModifieOuOccupeResteEnPlace(bool occupe)
        {
            var c = Groupe(1, "a.jpg b.jpg c.jpg", "b.jpg c.jpg");
            string b1 = Path.Combine(Racine, "b.jpg");
            if (!occupe) File.SetLastWriteTimeUtc(b1, Ancien.AddHours(1));
            Bilan b;
            using (occupe ? new FileStream(b1, FileMode.Open, FileAccess.ReadWrite, FileShare.None) : null) b = Lancer(c);
            Assert.True(Existe("b.jpg"));
            Assert.Equal("c.jpg", Assert.Single(b.Faits).Nom);
            Assert.Single(b.Refuses);
        }

        // ----- Règle 2 -----

        [Fact]
        public void Regle2_LaOuIlNYAPasDeCorbeilleRienNeBouge()
        {
            _corbeille.Refuser = f => f.Nom == "b.jpg" ? "Clé USB" : null;
            var b = Lancer(Groupe(1, "a.jpg b.jpg c.jpg", "b.jpg c.jpg"));
            Assert.Equal(new[] { "c.jpg" }, _corbeille.Appels);
            Assert.Equal("Clé USB", Assert.Single(b.Refuses).Raison);
            Assert.True(Existe("b.jpg"));
        }

        [Fact]
        public void Regle2_FichierPerduDeVueArreteTout()
        {
            _corbeille.Panne = "perdu"; _corbeille.Grave = true;
            var b = Lancer(Groupe(1, "a.jpg b.jpg", "b.jpg"), Groupe(2, "c.jpg d.jpg", "d.jpg"));
            Assert.Equal("perdu", b.ArretUrgence);
            Assert.Single(_corbeille.Appels);
            Assert.Equal(EtatEntree.Preparee, Assert.Single(new Historique(_fichierHisto).Entrees).Etat); // la trace reste
        }

        // ----- Règle 8 -----

        [Fact]
        public void Regle8_HistoriqueCompletRelu()
        {
            Lancer(Groupe(1, "été/a.jpg b.jpg", "b.jpg"));
            var e = Assert.Single(new Historique(_fichierHisto).Entrees);
            Assert.Equal("b.jpg", e.Nom); Assert.Equal(Racine, e.Dossier); Assert.Equal(5000, e.Taille);
            Assert.Equal(Path.Combine(Racine, "été", "a.jpg"), e.Garde);
            Assert.InRange(e.DateUtc, DateTime.UtcNow.AddMinutes(-1), DateTime.UtcNow);
            Assert.True(Nettoyeur.Restaurable(e, _corbeille));
        }

        [Fact]
        public void Regle8_SansHistoriquePasDeCorbeille()
        {
            var c = Groupe(1, "a.jpg b.jpg", "b.jpg");
            Directory.CreateDirectory(_fichierHisto); // un dossier à la place du fichier : écriture impossible
            var b = Lancer(c);
            Assert.NotNull(b.ArretUrgence);
            Assert.Empty(_corbeille.Appels);
            Assert.True(Existe("b.jpg"));
        }

        [Fact]
        public void Regle8_NoteAvantDeDeplacer()
        {
            int lignes = 0;
            _corbeille.Avant = x => lignes = new Historique(_fichierHisto).Entrees.Count();
            Lancer(Groupe(1, "a.jpg b.jpg", "b.jpg"));
            Assert.Equal(1, lignes);
        }

        [Fact]
        public void Regle8_RefusDeWindowsNEstPasDansLHistorique()
        {
            _corbeille.Panne = "refusé";
            Assert.Single(Lancer(Groupe(1, "a.jpg b.jpg", "b.jpg")).Refuses);
            Assert.Empty(new Historique(_fichierHisto).Entrees);
        }

        [Fact]
        public void Regle8_RestaurerRemetLeMemeFichier()
        {
            Lancer(Groupe(1, "a.jpg b.jpg", "b.jpg"));
            var h = new Historique(_fichierHisto);
            var b = Nettoyeur.Restaurer(h.Entrees.ToList(), _corbeille, h);
            Assert.Single(b.Faits); Assert.Empty(b.Refuses);
            Assert.Equal(Octets(1, 5000), File.ReadAllBytes(Path.Combine(Racine, "b.jpg")));
            Assert.Equal(EtatEntree.Restauree, Assert.Single(new Historique(_fichierHisto).Entrees).Etat);
        }

        [Fact]
        public void Regle8_RestaurerNEcraseJamais()
        {
            Lancer(Groupe(1, "a.jpg b.jpg", "b.jpg"));
            Creer("b.jpg", Octets(7, 10));
            Assert.Empty(Nettoyeur.Restaurer(_histo.Entrees.ToList(), _corbeille, _histo).Faits);
            Assert.Equal(Octets(7, 10), File.ReadAllBytes(Path.Combine(Racine, "b.jpg")));
            Assert.True(Nettoyeur.Restaurable(_histo.Entrees.Single(), _corbeille));
        }

        [Fact]
        public void Regle8_CorbeilleVideeNEstPlusRestaurable()
        {
            Lancer(Groupe(1, "a.jpg b.jpg", "b.jpg"));
            foreach (var f in Directory.GetFiles(_corbeille.Lieu)) File.Delete(f);
            Assert.False(Nettoyeur.Restaurable(_histo.Entrees.Single(), _corbeille));
            Assert.Equal("N'est plus dans la corbeille", Nettoyeur.TexteEtat(_histo.Entrees.Single(), _corbeille));
        }

        [Fact]
        public void ArretEntreDeuxFichiers()
        {
            var controle = new Controle();
            _corbeille.Avant = x => controle.Arreter();
            var b = Nettoyeur.Executer(new[] { Groupe(1, "a.jpg b.jpg c.jpg", "b.jpg c.jpg") }, _corbeille, _histo, controle);
            Assert.True(b.Arrete); Assert.Single(b.Faits); Assert.True(Existe("c.jpg"));
        }
    }
}
