using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Threading;
using System.Windows.Forms;
using Doublons.Noyau;

namespace Doublons.Ecran
{
    /// <summary>Tout ce qui a été mis à la corbeille, avec le bouton « Restaurer ».</summary>
    public sealed class FenetreHistorique : Form
    {
        private readonly Historique _historique;
        private readonly ICorbeille _corbeille;
        private readonly DataGridView _table = new DataGridView();
        private readonly Button _restaurer = new Button();
        private readonly Label _etat = new Label();
        private bool _enCours;

        public DataGridView Table { get { return _table; } }

        public FenetreHistorique(Historique h, ICorbeille c, float k)
        {
            _historique = h; _corbeille = c;
            Text = "Doublons : historique";
            Font = new Font("Segoe UI", 11f);
            BackColor = Color.White;
            StartPosition = FormStartPosition.CenterParent;
            Size = new Size((int)(1180 * k), (int)(700 * k));

            _table.Dock = DockStyle.Fill;
            _table.ReadOnly = true;
            _table.AllowUserToAddRows = _table.AllowUserToDeleteRows = _table.AllowUserToResizeRows = false;
            _table.RowHeadersVisible = false;
            _table.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
            _table.BackgroundColor = Color.White;
            _table.RowTemplate.Height = (int)(40 * k);
            _table.ColumnHeadersHeightSizeMode = DataGridViewColumnHeadersHeightSizeMode.DisableResizing;
            _table.ColumnHeadersHeight = (int)(38 * k);
            _table.DefaultCellStyle.Font = Font;
            _table.AlternatingRowsDefaultCellStyle.BackColor = Color.FromArgb(234, 241, 253);
            foreach (var t in new[] { "Date", "Nom", "Dossier", "Taille", "Fichier gardé", "État" })
            {
                bool large = t == "Nom" || t == "Dossier" || t == "Fichier gardé";
                var col = new DataGridViewTextBoxColumn { HeaderText = t, SortMode = DataGridViewColumnSortMode.NotSortable, Width = (int)((t == "Taille" ? 90 : t == "Date" ? 150 : 210) * k) };
                if (large) col.AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill;
                _table.Columns.Add(col);
            }
            _table.SelectionChanged += (s, e) => Activer();

            var bas = new TableLayoutPanel { Dock = DockStyle.Bottom, Height = (int)(70 * k), ColumnCount = 2, RowCount = 1, Padding = new Padding((int)(8 * k)) };
            bas.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
            bas.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize));
            bas.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
            _etat.Dock = DockStyle.Fill; _etat.TextAlign = ContentAlignment.MiddleLeft; _etat.UseMnemonic = false;
            _etat.Text = "Sélectionnez une ou plusieurs lignes (touche Ctrl), puis « Restaurer ».";
            _restaurer.Text = "Restaurer"; _restaurer.Size = new Size((int)(220 * k), (int)(50 * k));
            _restaurer.Click += (s, e) => Restaurer();
            bas.Controls.Add(_etat); bas.Controls.Add(_restaurer);
            Controls.Add(_table); Controls.Add(bas);
            Remplir();
        }

        private void Remplir()
        {
            _table.Rows.Clear();
            foreach (var e in _historique.Entrees.Reverse())
            {
                int i = _table.Rows.Add(Texte.Date(e.DateUtc), e.Nom, e.Dossier, Texte.Taille(e.Taille), e.Garde, Nettoyeur.TexteEtat(e, _corbeille));
                _table.Rows[i].Tag = e;
            }
            _table.ClearSelection();
            Activer();
        }

        private List<Entree> Choisies()
        {
            return _table.SelectedRows.Cast<DataGridViewRow>().Select(r => r.Tag as Entree).Where(e => e != null && Nettoyeur.Restaurable(e, _corbeille)).ToList();
        }

        private void Activer() { _restaurer.Enabled = !_enCours && Choisies().Count > 0; }

        public void Restaurer()
        {
            var choisies = Choisies();
            if (_enCours || choisies.Count == 0) return;
            _enCours = true; _etat.Text = "Restauration en cours…"; Activer();
            var fil = new Thread(() =>
            {
                Bilan b = null; Exception erreur = null;
                try { b = Nettoyeur.Restaurer(choisies, _corbeille, _historique); } catch (Exception e) { erreur = e; }
                Fil.Poster(this, () =>
                {
                    _enCours = false;
                    Remplir();
                    _etat.Text = erreur != null ? "Erreur : " + erreur.Message
                        : "Remis à leur place : " + b.Faits.Count + "."
                            + (b.Refuses.Count > 0 ? " Non restaurés : " + b.Refuses.Count + ". " + b.Refuses[0].Raison + "." : "")
                            + (b.ArretUrgence != null ? " " + b.ArretUrgence : "");
                });
            }) { IsBackground = false, Name = "Restauration" };
            fil.SetApartmentState(ApartmentState.STA);
            fil.Start();
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (_enCours) e.Cancel = true;
            base.OnFormClosing(e);
        }
    }
}
