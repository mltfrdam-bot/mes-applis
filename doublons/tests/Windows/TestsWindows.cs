using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Threading;
using System.Windows.Forms;
using Doublons.Ecran;
using Doublons.Noyau;
using Xunit;

namespace Doublons.Tests
{
    /// <summary>Ce qui dépend vraiment de Windows. Lancé chez GitHub.</summary>
    public class TestsWindows : Bac
    {
        private static void Cmd(string commande)
        {
            var p = Process.Start(new ProcessStartInfo("cmd.exe", "/c " + commande) { UseShellExecute = false, CreateNoWindow = true });
            p.WaitForExit();
            Assert.Equal(0, p.ExitCode);
        }

        [Fact]
        public void Regle6_FichierEnCoursDEcritureMemePartage()
        {
            Creer("a.jpg", Octets(1, 5000)); string b = Creer("b.jpg", Octets(1, 5000));
            using (new FileStream(b, FileMode.Open, FileAccess.Write, FileShare.ReadWrite | FileShare.Delete))
            {
                var r = Analyser();
                Assert.Empty(r.Groupes);
                Assert.Equal("En cours d'utilisation par un autre programme", Assert.Single(r.Ecarts).Raison);
            }
        }

        [Fact]
        public void Regle6_FichierInterdit()
        {
            Creer("a.jpg", Octets(1, 5000)); string b = Creer("b.jpg", Octets(1, 5000));
            Cmd("icacls \"" + b + "\" /deny *S-1-1-0:(RD)");
            var r = Analyser();
            Cmd("icacls \"" + b + "\" /remove:d *S-1-1-0");
            Assert.Empty(r.Groupes);
            Assert.Equal("Accès refusé par Windows", Assert.Single(r.Ecarts).Raison);
        }

        [Fact]
        public void LienPhysiqueNEstPasUnDoublon()
        {
            string a = Creer("a.jpg", Octets(1, 5000));
            Cmd("mklink /H \"" + Path.Combine(Racine, "b.jpg") + "\" \"" + a + "\"");
            Assert.Empty(Analyser().Groupes);
            string c = Creer("c.jpg", Octets(1, 5000)); // vraie copie, puis un second nom pour cette copie
            Cmd("mklink /H \"" + Path.Combine(Racine, "d.jpg") + "\" \"" + c + "\"");
            Assert.Equal(new[] { "a.jpg", "c.jpg" }, Noms(Assert.Single(Analyser().Groupes)));
        }

        [Fact]
        public void JonctionNEstPasSuivie()
        {
            Creer("vrai/a.jpg", Octets(1, 5000));
            Cmd("mklink /J \"" + Path.Combine(Racine, "jonction") + "\" \"" + Path.Combine(Racine, "vrai") + "\"");
            var r = Analyser();
            Assert.Equal(1, r.FichiersTrouves);
            Assert.Equal("Lien vers un autre emplacement", Assert.Single(r.Ecarts).Raison);
            Directory.Delete(Path.Combine(Racine, "jonction"));
        }

        [Fact]
        public void CheminsTresLongs()
        {
            string d = @"\\?\" + Racine;
            for (int i = 0; i < 6; i++) d += "\\" + new string((char)('a' + i), 60);
            Directory.CreateDirectory(d);
            File.WriteAllBytes(d + "\\a.jpg", Octets(1, 5000)); File.SetLastWriteTimeUtc(d + "\\a.jpg", Ancien);
            Creer("b.jpg", Octets(1, 5000));
            var r = Analyser();
            Directory.Delete(@"\\?\" + Racine + "\\" + new string('a', 60), true);
            Assert.Empty(r.Ecarts);
            Assert.Single(r.Groupes);
        }

        [Fact]
        public void LEcranFonctionneDeBoutEnBout()
        {
            string photos = Path.Combine(Racine, "photos"), donnees = Path.Combine(Racine, "donnees");
            Image1("photos/Appareil/IMG_001.png", Color.SteelBlue); Image1("photos/WhatsApp/IMG_001 (1).png", Color.SteelBlue); Image1("photos/Chantier/autre.png", Color.Orange);
            Directory.CreateDirectory(donnees);
            File.WriteAllText(Path.Combine(donnees, "dossiers.txt"), photos + "\r\n");
            var avant = Etat(photos);
            Exception erreur = null;
            var fil = new Thread(() =>
            {
                try
                {
                    using (var f = new FenetrePrincipale(donnees))
                    {
                        f.Show();
                        f.Analyser();
                        var chrono = Stopwatch.StartNew();
                        while (f.Resultat == null && chrono.Elapsed.TotalSeconds < 30) { Application.DoEvents(); Thread.Sleep(10); }
                        Assert.NotNull(f.Resultat);
                        Assert.Equal(2, f.TableIdentiques.RowCount);
                        Assert.Equal("IMG_001.png", f.TableIdentiques[2, 0].Value);
                        // La miniature arrive de Windows
                        while (((Image)f.TableIdentiques[1, 0].Value).Width <= 1 && chrono.Elapsed.TotalSeconds < 60) { Application.DoEvents(); Thread.Sleep(10); }
                        var mini = (Bitmap)f.TableIdentiques[1, 0].Value;
                        var centre = mini.GetPixel(mini.Width / 2, mini.Height / 2);
                        Assert.InRange(centre.B, Color.SteelBlue.B - 12, Color.SteelBlue.B + 12);
                        using (var c = new FenetreComparer(f.Resultat.Groupes[0], 1f)) { c.Show(); Application.DoEvents(); }
                    }
                }
                catch (Exception e) { erreur = e; }
            });
            fil.SetApartmentState(ApartmentState.STA);
            fil.Start();
            Assert.True(fil.Join(90000));
            Assert.Null(erreur);
            Assert.Equal(avant, Etat(photos));
        }

        private void Image1(string nom, Color couleur)
        {
            using (var b = new Bitmap(320, 240))
            using (var g = Graphics.FromImage(b))
            using (var m = new MemoryStream())
            {
                g.Clear(couleur);
                b.Save(m, ImageFormat.Png);
                Creer(nom, m.ToArray());
            }
        }
    }
}
