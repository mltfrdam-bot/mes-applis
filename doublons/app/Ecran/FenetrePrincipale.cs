using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Doublons.Noyau;
using Doublons.Windows;

namespace Doublons.Ecran
{
    public sealed class FenetrePrincipale : Form
    {
        private sealed class Ligne { public Groupe Groupe; public Fichier Fichier; public bool Premiere; }

        private static readonly Color Bleu = Color.FromArgb(30, 99, 214), Bande = Color.FromArgb(234, 241, 253), Trait = Color.FromArgb(200, 205, 212);

        private readonly string _donnees;
        private readonly float _k;
        private readonly ListBox _dossiers = new ListBox();
        private readonly Button _ajouter, _retirer, _analyser, _pause, _arreter, _copier, _jeter, _voirHistorique;
        private readonly ProgressBar _barre = new ProgressBar();
        private readonly Label _etat = new Label(), _bilan = new Label();
        private readonly DataGridView _table = new Tableau();
        private readonly System.Windows.Forms.Timer _horloge = new System.Windows.Forms.Timer { Interval = 150 };
        private readonly Miniatures _miniatures;
        private readonly Dictionary<string, int> _rang = new Dictionary<string, int>();
        private List<Ligne> _lignes = new List<Ligne>();
        private readonly HashSet<Fichier> _coches = new HashSet<Fichier>();
        private readonly ICorbeille _corbeille;
        private readonly Historique _historique;
        private Bilan _dernier;
        private bool _nettoyage;
        private Controle _controle;
        private volatile Progression _progression;

        public Resultat Resultat { get; private set; }
        public DataGridView TableIdentiques { get { return _table; } }

        /// <summary>Le tableau, sans scintillement.</summary>
        private sealed class Tableau : DataGridView { public Tableau() { DoubleBuffered = true; } }

        /// <param name="donnees">Dossier de l'appli sur le PC : empreintes et liste des dossiers choisis.</param>
        public FenetrePrincipale(string donnees, ICorbeille corbeille = null)
        {
            _donnees = donnees;
            _corbeille = corbeille ?? new Corbeille();
            _historique = new Historique(Path.Combine(donnees, "historique.txt"));
            using (var g = CreateGraphics()) _k = g.DpiX / 96f;
            Text = "Doublons " + Programme.Version + " : étape 2, corbeille";
            Font = new Font("Segoe UI", 11f);
            BackColor = Color.White;
            Size = new Size(E(1240), E(820));
            MinimumSize = new Size(E(1160), E(600));
            StartPosition = FormStartPosition.CenterScreen;
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch (Exception) { }
            _miniatures = new Miniatures(E(96), MiniaturePrete);

            _ajouter = Bouton("Ajouter un dossier", AjouterDossier);
            _retirer = Bouton("Retirer", RetirerDossier);
            _analyser = Bouton("Analyser", Analyser);
            _analyser.BackColor = Bleu; _analyser.ForeColor = Color.White; _analyser.FlatStyle = FlatStyle.Flat;
            _analyser.Font = new Font(Font, FontStyle.Bold);
            _pause = Bouton("Pause", BasculerPause);
            _arreter = Bouton("Arrêter", () => { if (_controle != null) _controle.Arreter(); });
            _copier = Bouton("Copier le rapport", CopierRapport);

            _jeter = Bouton("Mettre à la corbeille", MettreALaCorbeille);
            _voirHistorique = Bouton("Historique", VoirHistorique);

            var page = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 6, Padding = new Padding(E(10)) };
            page.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
            page.RowStyles.Add(new RowStyle(SizeType.Absolute, E(104)));
            page.RowStyles.Add(new RowStyle(SizeType.Absolute, E(60)));
            page.RowStyles.Add(new RowStyle(SizeType.Absolute, E(26)));
            page.RowStyles.Add(new RowStyle(SizeType.Absolute, E(30)));
            page.RowStyles.Add(new RowStyle(SizeType.Absolute, E(34)));
            page.RowStyles.Add(new RowStyle(SizeType.Percent, 100));

            var haut = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 2, RowCount = 1, Margin = Padding.Empty };
            haut.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
            haut.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, E(210)));
            haut.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
            _dossiers.Dock = DockStyle.Fill; _dossiers.IntegralHeight = false; _dossiers.HorizontalScrollbar = true;
            haut.Controls.Add(_dossiers, 0, 0);
            var cote = new FlowLayoutPanel { Dock = DockStyle.Fill, Margin = Padding.Empty };
            _ajouter.Width = _retirer.Width = E(200);
            _ajouter.Height = _retirer.Height = E(44);
            cote.Controls.Add(_ajouter); cote.Controls.Add(_retirer);
            haut.Controls.Add(cote, 1, 0);
            page.Controls.Add(haut);

            var boutons = new FlowLayoutPanel { Dock = DockStyle.Fill, Margin = Padding.Empty, WrapContents = false };
            boutons.Controls.AddRange(new Control[] { _analyser, _pause, _arreter, _jeter, _voirHistorique, _copier });
            page.Controls.Add(boutons);
            _barre.Dock = DockStyle.Fill;
            page.Controls.Add(_barre);
            foreach (var l in new[] { _etat, _bilan }) { l.Dock = DockStyle.Fill; l.AutoEllipsis = true; l.UseMnemonic = false; l.TextAlign = ContentAlignment.MiddleLeft; }
            _bilan.Font = new Font(Font, FontStyle.Bold);
            page.Controls.Add(_etat);
            page.Controls.Add(_bilan);

            var onglets = new TabControl { Dock = DockStyle.Fill, Padding = new Point(E(18), E(6)) };
            var identiques = new TabPage("Identiques") { BackColor = Color.White };
            var ressemblants = new TabPage("Ressemblants") { BackColor = Color.White };
            ressemblants.Controls.Add(new Label { Dock = DockStyle.Fill, TextAlign = ContentAlignment.MiddleCenter, Text = "À venir à l'étape 4." });
            PreparerTable();
            identiques.Controls.Add(_table);
            onglets.TabPages.Add(identiques); onglets.TabPages.Add(ressemblants);
            page.Controls.Add(onglets);
            Controls.Add(page);

            foreach (var d in LireDossiers()) _dossiers.Items.Add(d);
            _etat.Text = "Choisissez vos dossiers, puis appuyez sur « Analyser ».";
            _bilan.Text = "Rien n'est coché d'avance. Rien n'est supprimé définitivement : tout passe par la corbeille de Windows.";
            _horloge.Tick += (s, e) => AfficherProgression();
            Activer();
        }

        private int E(int px) { return (int)Math.Round(px * _k); }

        private Button Bouton(string texte, Action action)
        {
            var b = new Button { Text = texte, Size = new Size(E(180), E(50)), BackColor = Color.FromArgb(243, 244, 246), UseVisualStyleBackColor = false };
            b.Click += (s, e) => action();
            return b;
        }

        // ----- Tableau -----

        private void PreparerTable()
        {
            _table.Dock = DockStyle.Fill;
            _table.VirtualMode = true;
            _table.ReadOnly = true;
            _table.AllowUserToAddRows = _table.AllowUserToDeleteRows = _table.AllowUserToResizeRows = false;
            _table.RowHeadersVisible = false;
            _table.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
            _table.BackgroundColor = Color.White;
            _table.GridColor = Trait;
            _table.BorderStyle = BorderStyle.FixedSingle;
            _table.EnableHeadersVisualStyles = false;
            _table.ColumnHeadersDefaultCellStyle.BackColor = Color.FromArgb(226, 230, 236);
            _table.ColumnHeadersDefaultCellStyle.Font = new Font(Font, FontStyle.Bold);
            _table.ColumnHeadersHeightSizeMode = DataGridViewColumnHeadersHeightSizeMode.DisableResizing;
            _table.ColumnHeadersHeight = E(38);
            _table.RowTemplate.Height = E(76);
            _table.DefaultCellStyle.Font = Font;
            _table.DefaultCellStyle.SelectionBackColor = Color.FromArgb(190, 214, 250);
            _table.DefaultCellStyle.SelectionForeColor = Color.Black;

            Colonne(new DataGridViewTextBoxColumn(), "Groupe", 70, 0);
            Colonne(new DataGridViewImageColumn { ImageLayout = DataGridViewImageCellLayout.Zoom }, "Miniature", 100, 0);
            Colonne(new DataGridViewTextBoxColumn(), "Nom", 160, 35);
            Colonne(new DataGridViewTextBoxColumn(), "Dossier", 200, 65);
            Colonne(new DataGridViewTextBoxColumn(), "Date", 150, 0);
            Colonne(new DataGridViewTextBoxColumn(), "Taille", 90, 0).DefaultCellStyle.Alignment = DataGridViewContentAlignment.MiddleRight;
            Colonne(new DataGridViewTextBoxColumn(), "Garder / corbeille", 170, 0).DefaultCellStyle.Alignment = DataGridViewContentAlignment.MiddleCenter;

            _table.CellValueNeeded += (s, e) => { if (e.RowIndex < _lignes.Count) e.Value = Valeur(_lignes[e.RowIndex], e.ColumnIndex); };
            _table.CellFormatting += (s, e) =>
            {
                if (e.RowIndex < _lignes.Count && _lignes[e.RowIndex].Groupe.Numero % 2 == 1) e.CellStyle.BackColor = Bande;
                if (e.RowIndex < _lignes.Count && e.ColumnIndex == 6)
                {
                    bool jeter = _coches.Contains(_lignes[e.RowIndex].Fichier);
                    e.CellStyle.ForeColor = e.CellStyle.SelectionForeColor = jeter ? Color.White : Color.FromArgb(20, 120, 60);
                    if (jeter) e.CellStyle.BackColor = e.CellStyle.SelectionBackColor = Color.FromArgb(190, 40, 40);
                }
            };
            _table.CellClick += (s, e) => { if (e.RowIndex < 0) return; if (e.ColumnIndex == 1) Comparer(e.RowIndex); if (e.ColumnIndex == 6) Basculer(e.RowIndex); };
            _table.CellMouseEnter += (s, e) => _table.Cursor = e.RowIndex >= 0 && (e.ColumnIndex == 1 || e.ColumnIndex == 6) ? Cursors.Hand : Cursors.Default;
        }

        private DataGridViewColumn Colonne(DataGridViewColumn c, string titre, int largeur, int poids)
        {
            c.HeaderText = titre;
            c.SortMode = DataGridViewColumnSortMode.NotSortable;
            c.MinimumWidth = E(largeur);
            c.Width = E(largeur);
            if (poids > 0) { c.AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill; c.FillWeight = poids; c.DefaultCellStyle.WrapMode = DataGridViewTriState.True; }
            _table.Columns.Add(c);
            return c;
        }

        private static readonly Image Attente = new Bitmap(1, 1);

        private object Valeur(Ligne l, int colonne)
        {
            switch (colonne)
            {
                case 0: return l.Premiere ? l.Groupe.Numero.ToString() : "";
                case 1: return _miniatures.Obtenir(l.Fichier.Chemin) ?? Attente;
                case 2: return l.Fichier.Nom;
                case 3: return l.Fichier.Dossier;
                case 4: return Texte.Date(l.Fichier.ModifieUtc);
                case 5: return Texte.Taille(l.Fichier.Taille);
                default: return _coches.Contains(l.Fichier) ? "CORBEILLE" : "Garder";
            }
        }

        private void MiniaturePrete(string chemin)
        {
            Fil.Poster(this, () => { int i; if (_rang.TryGetValue(chemin, out i) && i < _table.RowCount) _table.InvalidateCell(1, i); });
        }

        private void Comparer(int rang)
        {
            using (var f = new FenetreComparer(_lignes[rang].Groupe, _k)) f.ShowDialog(this);
        }

        private void Afficher(Resultat r)
        {
            Resultat = r;
            _coches.Clear();
            _table.RowCount = 0;
            _rang.Clear();
            _lignes = new List<Ligne>();
            if (r != null)
                foreach (var g in r.Groupes)
                    for (int i = 0; i < g.Fichiers.Count; i++)
                    {
                        _rang[g.Fichiers[i].Chemin] = _lignes.Count;
                        _lignes.Add(new Ligne { Groupe = g, Fichier = g.Fichiers[i], Premiere = i == 0 });
                    }
            _table.RowCount = _lignes.Count;
            _table.ClearSelection();
        }

        // ----- Dossiers -----

        private string FichierDossiers { get { return Path.Combine(_donnees, "dossiers.txt"); } }

        private IEnumerable<string> LireDossiers()
        {
            try { if (File.Exists(FichierDossiers)) return File.ReadAllLines(FichierDossiers, Encoding.UTF8).Where(l => l.Length > 0).ToList(); }
            catch (Exception e) when (Lecture.EstErreurDisque(e)) { }
            return new[] { Environment.SpecialFolder.MyPictures, Environment.SpecialFolder.MyVideos }
                .Select(Environment.GetFolderPath).Where(d => d.Length > 0 && Directory.Exists(d)).Distinct().ToList();
        }

        private void GarderDossiers()
        {
            try
            {
                Directory.CreateDirectory(_donnees);
                using (var w = new StreamWriter(FichierDossiers, false, new UTF8Encoding(false)))
                    foreach (string d in _dossiers.Items) w.WriteLine(d);
            }
            catch (Exception e) when (Lecture.EstErreurDisque(e)) { }
        }

        private void AjouterDossier()
        {
            using (var d = new FolderBrowserDialog { Description = "Choisissez un dossier ou un disque à analyser", ShowNewFolderButton = false })
                if (d.ShowDialog(this) == DialogResult.OK) Ajouter(d.SelectedPath);
        }

        public void Ajouter(string dossier)
        {
            if (!_dossiers.Items.Cast<string>().Contains(dossier, StringComparer.OrdinalIgnoreCase)) _dossiers.Items.Add(dossier);
            GarderDossiers();
            Activer();
        }

        private void RetirerDossier()
        {
            if (_dossiers.SelectedIndex < 0) { _etat.Text = "Cliquez d'abord sur le dossier à retirer de la liste."; return; }
            _dossiers.Items.RemoveAt(_dossiers.SelectedIndex);
            GarderDossiers();
            Activer();
        }

        // ----- Analyse -----

        public void Analyser()
        {
            if (_controle != null || _dossiers.Items.Count == 0) return;
            var dossiers = _dossiers.Items.Cast<string>().ToList();
            var controle = _controle = new Controle();
            _progression = null;
            Afficher(null);
            _bilan.Text = "Analyse en cours…";
            _horloge.Start();
            Activer();
            var fil = new Thread(() =>
            {
                Resultat r = null; Exception erreur = null;
                try
                {
                    using (var cache = new CacheEmpreintes(Path.Combine(_donnees, "empreintes.txt")))
                        r = Analyseur.Analyser(dossiers, cache, controle, p => _progression = p);
                }
                catch (Exception e) { erreur = e; }
                Fil.Poster(this, () => Terminer(r, erreur));
            }) { IsBackground = true, Name = "Analyse", Priority = ThreadPriority.BelowNormal };
            fil.Start();
        }

        private void Terminer(Resultat r, Exception erreur)
        {
            _horloge.Stop();
            _controle = null;
            _barre.Style = ProgressBarStyle.Blocks;
            _barre.Value = r != null ? 100 : 0;
            if (r != null)
            {
                Afficher(r);
                _etat.Text = "Analyse terminée en " + Texte.Duree(r.Duree) + " : " + Texte.Compte(r.FichiersTrouves, "fichier") + ", " + r.Ecarts.Count + " laissés de côté (voir le rapport).";
                _bilan.Text = r.Groupes.Count == 0 ? "Aucune copie exacte trouvée."
                    : Texte.Compte(r.Groupes.Count, "groupe") + ", " + Texte.Compte(r.CopiesEnTrop, "copie") + " en trop, " + Texte.Taille(r.PlaceEnTrop) + " à gagner. Cliquez sur une miniature pour comparer.";
            }
            else if (erreur is OperationCanceledException)
            {
                _etat.Text = "Analyse arrêtée. Le travail déjà fait est gardé pour la prochaine fois.";
                _bilan.Text = "Aucun résultat : l'analyse n'est pas allée au bout.";
            }
            else
            {
                _etat.Text = "L'analyse a échoué : " + erreur.Message;
                _bilan.Text = "Aucun fichier n'a été modifié.";
            }
            Activer();
        }

        private void BasculerPause()
        {
            if (_controle == null) return;
            if (_controle.EnPause) _controle.Reprendre(); else _controle.Pause();
            AfficherProgression();
            Activer();
        }

        private void AfficherProgression()
        {
            var p = _progression;
            if (p == null || _controle == null) return;
            string debut = _controle.EnPause ? "EN PAUSE. " : "";
            if (p.Phase == Phase.Recherche)
            {
                _barre.Style = _controle.EnPause ? ProgressBarStyle.Blocks : ProgressBarStyle.Marquee;
                _etat.Text = debut + "1/3 Recherche : " + Texte.Compte(p.FichiersTrouves, "fichier") + ". " + p.EnCours;
                return;
            }
            _barre.Style = ProgressBarStyle.Blocks;
            _barre.Value = p.Pourcent;
            _etat.Text = debut + (p.Phase == Phase.Empreintes ? "2/3 Empreintes : " : "3/3 Comparaison : ") + p.Pourcent + " % ("
                + Texte.Taille(p.Fait) + " sur " + Texte.Taille(p.Total) + "). " + p.EnCours;
        }

        private void Activer()
        {
            bool enCours = _controle != null;
            _ajouter.Enabled = _retirer.Enabled = _dossiers.Enabled = !enCours;
            _analyser.Enabled = !enCours && _dossiers.Items.Count > 0;
            _pause.Enabled = enCours && !_nettoyage;
            _arreter.Enabled = enCours;
            _jeter.Enabled = !enCours && _coches.Count > 0;
            _voirHistorique.Enabled = !enCours;
            _pause.Text = enCours && _controle.EnPause ? "Reprendre" : "Pause";
            _copier.Enabled = !enCours && Resultat != null;
        }

        // ----- Corbeille -----

        private void Basculer(int rang)
        {
            if (_controle != null) return;
            var l = _lignes[rang];
            if (!_coches.Remove(l.Fichier))
            {
                // Règle 4 : il reste toujours au moins un fichier à garder
                if (l.Groupe.Fichiers.Count(f => !_coches.Contains(f)) <= 1)
                {
                    _etat.Text = "Impossible : c'est le dernier fichier gardé du groupe " + l.Groupe.Numero + ".";
                    System.Media.SystemSounds.Beep.Play();
                    return;
                }
                _coches.Add(l.Fichier);
            }
            _table.InvalidateRow(rang);
            _etat.Text = _coches.Count == 0 ? "Rien n'est coché." : "Pour la corbeille : " + Texte.Compte(_coches.Count, "fichier") + ", " + Texte.Taille(_coches.Sum(f => f.Taille)) + ".";
            Activer();
        }

        private static bool DansOneDrive(string chemin)
        {
            return new[] { "OneDrive", "OneDriveConsumer", "OneDriveCommercial" }.Select(Environment.GetEnvironmentVariable)
                .Any(d => !string.IsNullOrEmpty(d) && chemin.StartsWith(d.TrimEnd('\\') + "\\", StringComparison.OrdinalIgnoreCase));
        }

        private void MettreALaCorbeille()
        {
            if (_controle != null || _coches.Count == 0) return;
            var choix = Resultat.Groupes.Select(g => new Choix(g, _coches)).Where(c => c.Coches.Count > 0).ToList();
            var vides = Nettoyeur.GroupesSansGarde(choix);
            if (vides.Count > 0)
            {
                MessageBox.Show(this, "Tout est coché dans le groupe " + vides[0].Numero + ". Gardez au moins un fichier.", "Doublons");
                return;
            }
            var coches = choix.SelectMany(c => c.Coches).ToList();
            var refus = _corbeille.Refus(coches);
            var possibles = coches.Where(f => !refus.ContainsKey(f)).ToList();
            var t = new StringBuilder();
            t.Append("Groupes concernés : " + choix.Count + "\nIl reste au moins 1 fichier par groupe.\n\n");
            t.Append("Chaque fichier gardé est revérifié juste avant. En cas de doute, le groupe est laissé tel quel.\n\n");
            t.Append("La place sera libérée quand vous viderez la corbeille de Windows. Avant cela, « Historique » permet de restaurer.\n");
            int nuage = possibles.Count(f => DansOneDrive(f.Chemin));
            if (nuage > 0) t.Append("\nATTENTION, OneDrive : " + Texte.Compte(nuage, "fichier") + ". Ils disparaîtront aussi du cloud et de vos autres appareils synchronisés.\n");
            foreach (var g in refus.GroupBy(x => x.Value)) t.Append("\nBLOQUÉ, laissé en place : " + Texte.Compte(g.Count(), "fichier") + ". " + g.Key + ".\n");
            string titre = possibles.Count == 0 ? "Aucun de ces fichiers ne peut aller à la corbeille"
                : "Mettre " + Texte.Compte(possibles.Count, "fichier") + " à la corbeille ?\nPlace à gagner : " + Texte.Taille(possibles.Sum(f => f.Taille));
            using (var f = new FenetreConfirmer(titre, t.ToString(), possibles.Count > 0, _k))
                if (f.ShowDialog(this) != DialogResult.OK) return;
            Nettoyer(choix);
        }

        /// <summary>Après confirmation seulement.</summary>
        private void Nettoyer(List<Choix> choix)
        {
            int total = choix.Sum(c => c.Coches.Count);
            var controle = _controle = new Controle();
            _nettoyage = true;
            _barre.Value = 0;
            _bilan.Text = "Mise à la corbeille en cours…";
            Activer();
            var fil = new Thread(() =>
            {
                Bilan b = null; Exception erreur = null;
                try
                {
                    b = Nettoyeur.Executer(choix, _corbeille, _historique, controle, (n, chemin) => Fil.Poster(this, () =>
                    {
                        if (!_nettoyage) return;
                        _barre.Value = Math.Min(100, n * 100 / total);
                        _etat.Text = (n + 1) + " sur " + total + ". " + chemin;
                    }));
                }
                catch (Exception e) { erreur = e; }
                Fil.Poster(this, () => FinirNettoyage(b, erreur));
            }) { IsBackground = false, Name = "Corbeille" };
            fil.SetApartmentState(ApartmentState.STA);
            fil.Start();
        }

        private void FinirNettoyage(Bilan b, Exception erreur)
        {
            _controle = null; _nettoyage = false;
            _barre.Value = 0;
            if (b == null)
            {
                _coches.Clear(); _table.Invalidate();
                _etat.Text = "Erreur : " + erreur.Message;
                _bilan.Text = "Action arrêtée. Regardez l'historique, puis relancez l'analyse.";
                Activer();
                return;
            }
            _dernier = b;
            var partis = new HashSet<Fichier>(b.Faits);
            foreach (var g in Resultat.Groupes) g.Fichiers.RemoveAll(partis.Contains);
            Resultat.Groupes.RemoveAll(g => g.Fichiers.Count < 2);
            Afficher(Resultat);
            _bilan.Text = "Mis à la corbeille : " + Texte.Compte(b.Faits.Count, "fichier") + ", " + Texte.Taille(b.Octets) + "." + (b.Refuses.Count > 0 ? " Laissés en place : " + b.Refuses.Count + "." : "");
            _etat.Text = (b.Arrete ? "Arrêté à votre demande. " : "") + "« Historique » permet de restaurer.";
            Activer();
            if (b.ArretUrgence != null) MessageBox.Show(this, b.ArretUrgence, "Doublons : arrêt", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            else if (b.Refuses.Count > 0)
                MessageBox.Show(this, "Laissés en place par sécurité :\n\n" + string.Join("\n", b.Refuses.Take(12).Select(x => Path.GetFileName(x.Chemin) + " : " + x.Raison))
                    + (b.Refuses.Count > 12 ? "\n… et " + (b.Refuses.Count - 12) + " autres (voir le rapport)" : ""), "Doublons");
        }

        private void VoirHistorique()
        {
            using (var f = new FenetreHistorique(_historique, _corbeille, _k)) f.ShowDialog(this);
            if (Resultat != null) _etat.Text = "Après une restauration, relancez l'analyse pour mettre le tableau à jour.";
        }

        private void CopierRapport()
        {
            try
            {
                Clipboard.SetText(Rapport.Ecrire(Resultat, Programme.Version, Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), _historique, _dernier));
                _etat.Text = "Rapport copié. Collez-le dans la conversation avec Claude (Ctrl + V).";
            }
            catch (ExternalException) { _etat.Text = "Le presse-papiers est occupé. Réessayez."; }
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (_controle != null) _controle.Arreter();
            if (_nettoyage) { e.Cancel = true; _etat.Text = "Arrêt après le fichier en cours. Refermez ensuite."; }
            base.OnFormClosing(e);
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing) { _horloge.Dispose(); _miniatures.Dispose(); }
            base.Dispose(disposing);
        }
    }
}
