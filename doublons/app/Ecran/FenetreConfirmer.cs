using System.Drawing;
using System.Windows.Forms;

namespace Doublons.Ecran
{
    /// <summary>Dernière question avant la corbeille. « Annuler » est le choix par défaut.</summary>
    public sealed class FenetreConfirmer : Form
    {
        public FenetreConfirmer(string titre, string texte, bool possible, float k)
        {
            Text = "Doublons";
            Font = new Font("Segoe UI", 11f);
            BackColor = Color.White;
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = MinimizeBox = ShowInTaskbar = false;
            StartPosition = FormStartPosition.CenterParent;
            ClientSize = new Size((int)(640 * k), (int)(430 * k));
            Padding = new Padding((int)(16 * k));

            var corps = new TextBox { Dock = DockStyle.Fill, Multiline = true, ReadOnly = true, BorderStyle = BorderStyle.None, BackColor = Color.White, ScrollBars = ScrollBars.Vertical, Text = texte.Replace("\n", "\r\n"), TabStop = false };
            var entete = new Label { Dock = DockStyle.Top, Height = (int)(64 * k), Text = titre, UseMnemonic = false, Font = new Font(Font.FontFamily, 14f, FontStyle.Bold) };
            var bas = new FlowLayoutPanel { Dock = DockStyle.Bottom, Height = (int)(60 * k), FlowDirection = FlowDirection.RightToLeft };
            var annuler = new Button { Text = possible ? "Annuler" : "Fermer", DialogResult = DialogResult.Cancel, Size = new Size((int)(150 * k), (int)(50 * k)) };
            var oui = new Button { Text = "Mettre à la corbeille", DialogResult = DialogResult.OK, Size = new Size((int)(220 * k), (int)(50 * k)), BackColor = Color.FromArgb(190, 40, 40), ForeColor = Color.White, FlatStyle = FlatStyle.Flat, Visible = possible };
            bas.Controls.Add(annuler); bas.Controls.Add(oui);
            Controls.Add(corps); Controls.Add(entete); Controls.Add(bas);
            AcceptButton = annuler; CancelButton = annuler; ActiveControl = annuler;
        }
    }
}
