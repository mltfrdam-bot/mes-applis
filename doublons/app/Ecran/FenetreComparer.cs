using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Doublons.Noyau;

namespace Doublons.Ecran
{
    /// <summary>Les fichiers d'un groupe, côte à côte.</summary>
    public sealed class FenetreComparer : Form
    {
        private const int Max = 30;
        private readonly Dictionary<string, PictureBox> _cadres = new Dictionary<string, PictureBox>();
        private readonly Miniatures _images;
        private readonly TableLayoutPanel _table;
        private readonly int _largeurMin;

        public FenetreComparer(Groupe g, float echelle)
        {
            Text = "Groupe " + g.Numero + " : " + g.Fichiers.Count + " fichiers identiques"
                + (g.Fichiers.Count > Max ? " (les " + Max + " premiers sont affichés)" : "");
            Font = new Font("Segoe UI", 11f);
            BackColor = Color.White;
            StartPosition = FormStartPosition.CenterParent;
            Size = new Size((int)(1100 * echelle), (int)(720 * echelle));
            KeyPreview = true;
            KeyDown += (s, e) => { if (e.KeyCode == Keys.Escape) Close(); };
            _largeurMin = (int)(330 * echelle);
            _images = new Miniatures((int)(700 * echelle), Prete);

            var fichiers = g.Fichiers.Take(Max).ToList();
            var defile = new Panel { Dock = DockStyle.Fill, AutoScroll = true };
            _table = new TableLayoutPanel { ColumnCount = fichiers.Count, RowCount = 1, Location = Point.Empty };
            _table.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
            foreach (var f in fichiers)
            {
                _table.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100f / fichiers.Count));
                _table.Controls.Add(Carte(f, echelle));
            }
            defile.Controls.Add(_table);
            defile.Resize += (s, e) => Ajuster(defile, fichiers.Count);
            Controls.Add(defile);
            Ajuster(defile, fichiers.Count);
        }

        private void Ajuster(Panel defile, int n)
        {
            int l = Math.Max(defile.ClientSize.Width, n * _largeurMin);
            bool barre = l > defile.ClientSize.Width;
            _table.Size = new Size(l, defile.Height - (barre ? SystemInformation.HorizontalScrollBarHeight : 0));
        }

        private Control Carte(Fichier f, float echelle)
        {
            var carte = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 4, Margin = new Padding(6), BackColor = Color.FromArgb(246, 247, 249) };
            carte.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
            carte.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
            carte.RowStyles.Add(new RowStyle(SizeType.Absolute, 130 * echelle));
            carte.RowStyles.Add(new RowStyle(SizeType.AutoSize));
            carte.RowStyles.Add(new RowStyle(SizeType.AutoSize));

            var image = new PictureBox { Dock = DockStyle.Fill, SizeMode = PictureBoxSizeMode.Zoom, BackColor = Color.White };
            _cadres[f.Chemin] = image;
            image.Image = _images.Obtenir(f.Chemin);
            carte.Controls.Add(image);
            carte.Controls.Add(new Label
            {
                Dock = DockStyle.Fill, UseMnemonic = false, AutoEllipsis = true, Padding = new Padding(4),
                Text = f.Nom + "\n" + Texte.Date(f.ModifieUtc) + "   " + Texte.Taille(f.Taille) + "\n" + f.Dossier
            });
            carte.Controls.Add(Bouton("Ouvrir", echelle, () => Process.Start(new ProcessStartInfo(f.Chemin) { UseShellExecute = true })));
            carte.Controls.Add(Bouton("Montrer dans le dossier", echelle, () => Process.Start("explorer.exe", "/select,\"" + f.Chemin + "\"")));
            return carte;
        }

        private Button Bouton(string texte, float echelle, Action action)
        {
            var b = new Button { Text = texte, Dock = DockStyle.Fill, Height = (int)(44 * echelle), BackColor = Color.White };
            b.Click += (s, e) =>
            {
                try { action(); }
                catch (Exception x) when (x is System.ComponentModel.Win32Exception || x is IOException || x is InvalidOperationException)
                { MessageBox.Show(this, "Impossible d'ouvrir ce fichier.\n" + x.Message, "Doublons"); }
            };
            return b;
        }

        private void Prete(string chemin)
        {
            Fil.Poster(this, () => { _cadres[chemin].Image = _images.Obtenir(chemin); });
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing) _images.Dispose();
            base.Dispose(disposing);
        }
    }

    internal static class Fil
    {
        /// <summary>Exécute sur le fil de l'écran, sauf si la fenêtre est fermée.</summary>
        public static void Poster(Control c, Action a)
        {
            for (int i = 0; i < 100 && !c.IsHandleCreated && !c.IsDisposed; i++) System.Threading.Thread.Sleep(20);
            try { if (c.IsHandleCreated && !c.IsDisposed) c.BeginInvoke(new Action(() => { if (!c.IsDisposed) a(); })); }
            catch (InvalidOperationException) { }
        }
    }
}
