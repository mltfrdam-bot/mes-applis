using System;
using System.IO;
using System.Linq;
using System.Threading;
using Doublons.Noyau;
using Xunit;

namespace Doublons.Tests
{
    public class TestsAnalyse : Bac
    {
        // ----- Règle 2 : l'étape 1 ne touche à aucun fichier -----

        [Fact]
        public void Regle2_LAnalyseNeModifieAucunFichier()
        {
            Creer("a.jpg", Octets(1, 5000)); Creer("b/a.jpg", Octets(1, 5000)); Creer("c.mp4", Octets(2, 3 << 20)); Creer("b/c.mp4", Octets(2, 3 << 20));
            Creer("notes.txt", Octets(3, 10));
            var avant = Etat(Racine);
            Assert.Equal(2, Analyser().Groupes.Count);
            Assert.Equal(avant, Etat(Racine));
        }

        // ----- Règle 3 : même taille, même SHA-256, mêmes octets -----

        [Fact]
        public void Regle3_CopiesExactesReunies()
        {
            Creer("a.jpg", Octets(1, 5000)); Creer("x/b.JPG", Octets(1, 5000)); Creer("y/c.jpg", Octets(1, 5000)); Creer("d.jpg", Octets(9, 5000));
            var g = Assert.Single(Analyser().Groupes);
            Assert.Equal(new[] { "a.jpg", "b.JPG", "c.jpg" }, Noms(g));
            Assert.Equal(10000, g.PlaceEnTrop);
            Assert.Equal(64, g.Empreinte.Length);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(1 << 20)]
        [InlineData((2 << 20) + 4)]
        public void Regle3_UnSeulOctetDifferentSuffit(int position)
        {
            var o = Octets(1, (2 << 20) + 5);
            Creer("a.mp4", o); o[position] ^= 1; Creer("b.mp4", o);
            Assert.Empty(Analyser().Groupes);
        }

        [Fact]
        public void Regle3_TailleDifferenteJamaisIdentique()
        {
            var o = Octets(1, 5000);
            Creer("a.jpg", o); Creer("b.jpg", o.Take(4999).ToArray());
            var r = Analyser();
            Assert.Empty(r.Groupes);
            Assert.Equal(0, r.EmpreintesCalculees); // la taille suffit : rien n'est lu
        }

        [Fact]
        public void Regle3_MemeEmpreinteMaisOctetsDifferentsEstRefuse()
        {
            // On ment dans le cache : deux fichiers différents, même SHA-256
            string a = Creer("a.jpg", Octets(1, 5000)), b = Creer("b.jpg", Octets(2, 5000)), c = Creer("c.jpg", Octets(1, 5000));
            var cache = new CacheEmpreintes(null);
            foreach (var x in new[] { a, b, c }) cache.Garder(Fiche(x), new string('0', 64));
            var r = Analyser(cache);
            Assert.Equal(3, r.EmpreintesReprises);
            Assert.Equal(new[] { "a.jpg", "c.jpg" }, Noms(Assert.Single(r.Groupes)));
        }

        [Fact]
        public void Regle3_ComparaisonDesOctetsAChaquePosition()
        {
            var a = Octets(1, 37);
            for (int i = 0; i < a.Length; i++)
            {
                var b = (byte[])a.Clone(); b[i] ^= 0x80;
                Assert.False(Analyseur.MemesOctets(a, b, 37));
                Assert.True(Analyseur.MemesOctets(a, b, i));
            }
            Assert.True(Analyseur.MemesOctets(a, (byte[])a.Clone(), 37));
        }

        // ----- Règle 6 : illisible ou en cours d'écriture = laissé de côté -----

        [Fact]
        public void Regle6_FichierOuvertParUnAutreProgramme()
        {
            Creer("a.jpg", Octets(1, 5000)); Creer("b.jpg", Octets(1, 5000)); string c = Creer("c.jpg", Octets(1, 5000));
            Resultat r;
            using (new FileStream(c, FileMode.Open, FileAccess.ReadWrite, FileShare.None)) r = Analyser();
            Assert.Equal(new[] { "a.jpg", "b.jpg" }, Noms(Assert.Single(r.Groupes)));
            Assert.Equal("c.jpg", Path.GetFileName(Assert.Single(r.Ecarts).Chemin));
        }

        [Fact]
        public void Regle6_FichierModifieALInstant()
        {
            Creer("a.jpg", Octets(1, 5000)); string b = Creer("b.jpg", Octets(1, 5000));
            File.SetLastWriteTimeUtc(b, DateTime.UtcNow);
            var r = Analyser();
            Assert.Empty(r.Groupes);
            Assert.StartsWith("Modifié à l'instant", Assert.Single(r.Ecarts).Raison);
        }

        [Theory]
        [InlineData(Phase.Empreintes, false)]
        [InlineData(Phase.Empreintes, true)]
        [InlineData(Phase.Comparaison, true)]
        public void Regle6_FichierModifieOuDisparuPendantLAnalyse(Phase quand, bool supprimer)
        {
            Creer("a.jpg", Octets(1, 5000)); Creer("b.jpg", Octets(1, 5000)); string c = Creer("c.jpg", Octets(1, 5000));
            bool fait = false;
            var r = Analyser(avance: p =>
            {
                if (fait || p.Phase != quand || p.EnCours == "") return;
                fait = true;
                if (supprimer) File.Delete(c); else { File.WriteAllBytes(c, Octets(1, 5000)); File.SetLastWriteTimeUtc(c, Ancien.AddSeconds(3)); }
            });
            Assert.True(fait);
            Assert.Equal(new[] { "a.jpg", "b.jpg" }, Noms(Assert.Single(r.Groupes)));
            Assert.Equal(supprimer ? "Introuvable" : "Modifié pendant l'analyse", Assert.Single(r.Ecarts).Raison);
        }

        [Fact]
        public void Regle6_FichierVideEtDossierAbsent()
        {
            Creer("a.jpg", new byte[0]); Creer("b.jpg", new byte[0]);
            var r = Analyseur.Analyser(new[] { Racine, Path.Combine(Racine, "absent") }, new CacheEmpreintes(null), new Controle());
            Assert.Empty(r.Groupes);
            Assert.Equal(3, r.Ecarts.Count);
        }

        [Fact]
        public void FichiersEnLigneSeulementReconnus()
        {
            Assert.True(Recherche.EstEnLigneSeulement((FileAttributes)0x400000));
            Assert.True(Recherche.EstEnLigneSeulement((FileAttributes)0x40000));
            Assert.True(Recherche.EstEnLigneSeulement(FileAttributes.Offline));
            Assert.False(Recherche.EstEnLigneSeulement(FileAttributes.Archive | FileAttributes.ReadOnly));
        }

        // ----- Recherche -----

        [Fact]
        public void DossierChoisiDeuxFoisNeCreePasDeFauxDoublon()
        {
            Creer("x/a.jpg", Octets(1, 5000));
            var r = Analyseur.Analyser(new[] { Racine, Path.Combine(Racine, "x"), Racine + Path.DirectorySeparatorChar }, new CacheEmpreintes(null), new Controle());
            Assert.Equal(1, r.FichiersTrouves);
            Assert.Empty(r.Groupes);
        }

        [Fact]
        public void SeulesLesPhotosEtVideosComptent()
        {
            Creer("a.txt", Octets(1, 50)); Creer("b.txt", Octets(1, 50)); Creer("c.docx", Octets(1, 50)); Creer("d.heic", Octets(1, 50));
            Assert.Equal(1, Analyser().FichiersTrouves);
        }

        // ----- Empreintes gardées -----

        [Fact]
        public void DeuxiemeAnalyseReprendLesEmpreintes()
        {
            string f = Path.Combine(Racine, "donnees", "empreintes.txt");
            Creer("é ù.jpg", Octets(1, 5000)); string b = Creer("b.jpg", Octets(1, 5000));
            using (var c = new CacheEmpreintes(f)) Assert.Equal(2, Analyser(c).EmpreintesCalculees);
            using (var c = new CacheEmpreintes(f))
            {
                var r = Analyser(c);
                Assert.Equal(2, r.EmpreintesReprises); Assert.Equal(0, r.EmpreintesCalculees); Assert.Single(r.Groupes);
            }
            File.WriteAllBytes(b, Octets(2, 5000)); File.SetLastWriteTimeUtc(b, Ancien.AddMinutes(1));
            using (var c = new CacheEmpreintes(f)) { var r = Analyser(c); Assert.Equal(1, r.EmpreintesCalculees); Assert.Empty(r.Groupes); }
        }

        [Fact]
        public void CacheAbimeEstIgnore()
        {
            string f = Creer("empreintes.txt", System.Text.Encoding.UTF8.GetBytes("n'importe quoi\n12\t\t\t\n5000\t63"));
            Creer("a.jpg", Octets(1, 5000)); Creer("b.jpg", Octets(1, 5000));
            using (var c = new CacheEmpreintes(f)) Assert.Single(Analyser(c).Groupes);
            using (var c = new CacheEmpreintes(f)) Assert.Equal(2, Analyser(c).EmpreintesReprises);
        }

        // ----- Pause, reprise, arrêt -----

        [Theory]
        [InlineData(Phase.Empreintes)]
        [InlineData(Phase.Comparaison)]
        public void PausePuisReprise(Phase quand)
        {
            string a = Creer("a.mp4", Octets(1, 5 << 20)); Creer("b.mp4", Octets(1, 5 << 20));
            var c = new Controle(); var enPause = new ManualResetEventSlim(); bool fait = false; int appels = 0;
            Resultat r = null;
            var fil = new Thread(() => r = Analyser(null, c, p =>
            {
                Interlocked.Increment(ref appels);
                if (fait || p.Phase != quand || p.Fait < 2 << 20) return;
                fait = true; c.Pause(); enPause.Set();
            }));
            fil.Start();
            Assert.True(enPause.Wait(20000));
            Thread.Sleep(200);
            int n = appels;
            Thread.Sleep(200);
            Assert.Equal(n, appels); // plus rien n'avance
            Assert.True(fil.IsAlive);
            using (new FileStream(a, FileMode.Open, FileAccess.ReadWrite, FileShare.None)) { } // aucun fichier ne reste bloqué
            c.Reprendre();
            Assert.True(fil.Join(20000));
            Assert.Single(r.Groupes);
            Assert.Empty(r.Ecarts);
        }

        [Fact]
        public void ArretMemeEnPause()
        {
            Creer("a.jpg", Octets(1, 5000));
            var c = new Controle(); c.Pause();
            Exception vue = null;
            var fil = new Thread(() => { try { Analyser(null, c); } catch (Exception e) { vue = e; } });
            fil.Start(); Thread.Sleep(100); c.Arreter();
            Assert.True(fil.Join(10000));
            Assert.IsAssignableFrom<OperationCanceledException>(vue);
        }

        // ----- Rapport -----

        [Fact]
        public void RapportCompletSansNomDeSession()
        {
            Creer("Photos/a.jpg", Octets(1, 5000)); Creer("b.jpg", Octets(1, 5000)); Creer("vide.png", new byte[0]);
            string t = Rapport.Ecrire(Analyser(), "1.0.0", Racine);
            Assert.Contains("Groupes identiques : 1", t);
            Assert.Contains("Copies en trop : 1 (4,9 Ko)", t);
            Assert.Contains("Fichier vide : 1", t);
            Assert.Contains("(mon dossier)", t);
            Assert.DoesNotContain(Racine, t);
        }
    }
}
