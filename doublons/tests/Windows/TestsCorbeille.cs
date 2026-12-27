using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Doublons.Ecran;
using Doublons.Noyau;
using Doublons.Windows;
using Microsoft.Win32;
using Xunit;

namespace Doublons.Tests
{
    /// <summary>La vraie corbeille de Windows, sur des copies créées exprès.</summary>
    public class TestsCorbeille : Bac
    {
        private static void Sta(Action a)
        {
            Exception erreur = null;
            var fil = new Thread(() => { try { a(); } catch (Exception e) { erreur = e; } });
            fil.SetApartmentState(ApartmentState.STA);
            fil.Start();
            Assert.True(fil.Join(120000), "Trop long");
            if (erreur != null) throw new Exception(erreur.ToString());
        }

        [Fact]
        public void Regles2Et8_AllerRetourParLaVraieCorbeille()
        {
            Creer("a.jpg", Octets(1, 5000)); Creer("été n°1/b ù.jpg", Octets(1, 5000)); Creer("c.jpg", Octets(1, 5000));
            var avant = Etat(Racine);
            string donnees = Path.Combine(Path.GetTempPath(), "histo-" + Guid.NewGuid().ToString("N"), "h.txt");
            Sta(() =>
            {
                var g = Analyser().Groupes.Single();
                var h = new Historique(donnees); var c = new Corbeille();
                var b = Nettoyeur.Executer(new[] { new Choix(g, g.Fichiers.Skip(1).ToList()) }, c, h, new Controle());
                Assert.True(b.Refuses.Count == 0 && b.ArretUrgence == null, b.ArretUrgence + string.Join(";", b.Refuses.Select(x => x.Raison)));
                Assert.Single(Directory.GetFiles(Racine, "*", SearchOption.AllDirectories));
                foreach (var e in h.Entrees)
                {
                    Assert.Contains("$recycle.bin", e.CheminCorbeille.ToLowerInvariant());
                    Assert.Equal(Octets(1, 5000), File.ReadAllBytes(e.CheminCorbeille));
                }
                var r = Nettoyeur.Restaurer(h.Entrees.ToList(), c, h);
                Assert.True(r.Faits.Count == 2, string.Join(";", r.Refuses.Select(x => x.Raison)));
                Assert.All(h.Entrees, e => Assert.False(File.Exists(e.CheminCorbeille)));
            });
            Assert.Equal(avant, Etat(Racine)); // tout est revenu : noms, dates, contenus
        }

        [Fact]
        public void Regle2_SuppressionSansCorbeilleBloquee()
        {
            var t = new Corbeille.Temoin();
            Assert.True(t.PreDeleteItem(0, null) < 0);
            Assert.True(t.SansCorbeille);
            Assert.Equal(0, new Corbeille.Temoin().PreDeleteItem(Corbeille.Temoin.VersCorbeille, null));
            Assert.Equal(0x80040u, Corbeille.Options & 0x80040u); // ALLOWUNDO + RECYCLEONDELETE
        }

        [Fact]
        public void Regle2_DossierReseauRefuse()
        {
            var f = new Fichier { Dossier = @"\\serveur\photos", Nom = "a.jpg", Taille = 1 };
            Assert.Contains("réseau", new Corbeille().Refus(new[] { f })[f]);
        }

        [Theory]
        [InlineData("NukeOnDelete", 1, 5000, "désactivée")]
        [InlineData("MaxCapacity", 1, 2000000, "Pas assez de place")]
        public void Regle2_CorbeilleDesactiveeOuTropPetite(string reglage, int valeur, long taille, string attendu)
        {
            var f = Fiche(Creer("a.jpg", Octets(1, 5000)));
            f.Taille = taille;
            var corbeille = new Corbeille();
            f.Taille = 5000; Assert.Empty(corbeille.Refus(new[] { f })); f.Taille = taille;
            string volume = Volume(Path.GetPathRoot(Racine));
            using (var k = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Explorer\BitBucket\Volume\" + volume))
            {
                object ancien = k.GetValue(reglage);
                k.SetValue(reglage, valeur, RegistryValueKind.DWord);
                try { Assert.Contains(attendu, corbeille.Refus(new[] { f })[f]); }
                finally { if (ancien == null) k.DeleteValue(reglage); else k.SetValue(reglage, ancien); }
            }
        }

        private static string Volume(string racine)
        {
            var p = Process.Start(new ProcessStartInfo("mountvol", racine + " /L") { UseShellExecute = false, RedirectStandardOutput = true });
            string s = p.StandardOutput.ReadToEnd().Trim(); p.WaitForExit();
            return s.Substring(s.IndexOf('{')).TrimEnd('\\');
        }

        [Fact]
        public void FichierOccupeResteEnPlaceSansFausseAlerte()
        {
            string a = Creer("a.jpg", Octets(1, 5000));
            Sta(() =>
            {
                using (new FileStream(a, FileMode.Open, FileAccess.Read, FileShare.Read))
                    Assert.False(Assert.Throws<CorbeilleException>(() => new Corbeille().Mettre(a)).Grave);
            });
            Assert.True(File.Exists(a));
        }

        [Fact]
        public void Regles4Et7_LEcranCocheConfirmePuisRestaure()
        {
            string photos = Path.Combine(Racine, "photos"), donnees = Path.Combine(Racine, "donnees");
            Creer("photos/a.jpg", Octets(1, 5000)); Creer("photos/b.jpg", Octets(1, 5000)); Creer("photos/z/c.jpg", Octets(1, 5000));
            Directory.CreateDirectory(donnees);
            File.WriteAllText(Path.Combine(donnees, "dossiers.txt"), photos + "\r\n");
            var avant = Etat(photos);
            Sta(() =>
            {
                using (var f = new FenetrePrincipale(donnees))
                {
                    f.Show(); f.Analyser();
                    Attendre(() => f.Resultat != null);
                    for (int i = 0; i < 3; i++) Assert.Equal("Garder", f.TableIdentiques[6, i].Value); // rien de coché d'avance
                    for (int i = 0; i < 3; i++) Prive(f, "Basculer", i);
                    Assert.Equal(new[] { "CORBEILLE", "CORBEILLE", "Garder" }, Enumerable.Range(0, 3).Select(i => (string)f.TableIdentiques[6, i].Value)); // règle 4

                    string texte = Repondre(f, "Annuler");
                    Assert.Equal(avant, Etat(photos)); // annuler ne fait rien
                    Assert.Contains("2 fichiers", texte); Assert.Contains("9,8 Ko", texte);

                    Repondre(f, "Mettre à la corbeille");
                    Attendre(() => f.TableIdentiques.RowCount == 0);
                    Assert.Equal("c.jpg", Path.GetFileName(Directory.GetFiles(photos, "*", SearchOption.AllDirectories).Single()));
                }
                var h = new Historique(Path.Combine(donnees, "historique.txt"));
                using (var f = new FenetreHistorique(h, new Corbeille(), 1f))
                {
                    f.Show(); f.Table.SelectAll(); f.Restaurer();
                    Attendre(() => h.Entrees.All(e => e.Etat == EtatEntree.Restauree) && (string)f.Table[5, 0].Value == "Restauré");
                }
            });
            Assert.Equal(avant, Etat(photos));
        }

        /// <summary>Ouvre la confirmation, clique sur le bouton demandé et renvoie le texte affiché.</summary>
        private static string Repondre(FenetrePrincipale f, string bouton)
        {
            string texte = null;
            using (var t = new System.Windows.Forms.Timer { Interval = 50 })
            {
                t.Tick += (s, e) =>
                {
                    var c = Application.OpenForms.OfType<FenetreConfirmer>().FirstOrDefault();
                    if (c == null || texte != null) return;
                    var tout = Tous(c).ToList();
                    texte = string.Join("\n", tout.Select(x => x.Text));
                    ((Button)tout.Single(x => x is Button && x.Text == bouton)).PerformClick();
                };
                t.Start();
                Prive(f, "MettreALaCorbeille");
            }
            return texte;
        }

        private static IEnumerable<Control> Tous(Control c) { return c.Controls.Cast<Control>().SelectMany(x => new[] { x }.Concat(Tous(x))); }

        private static void Prive(object o, string nom, params object[] p) { o.GetType().GetMethod(nom, BindingFlags.Instance | BindingFlags.NonPublic).Invoke(o, p); }

        private static void Attendre(Func<bool> fini)
        {
            var c = Stopwatch.StartNew();
            while (!fini()) { Assert.True(c.Elapsed.TotalSeconds < 30, "Trop long"); Application.DoEvents(); Thread.Sleep(10); }
            Application.DoEvents();
        }
    }
}
