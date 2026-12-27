using System;
using System.IO;
using System.Windows.Forms;
using Doublons.Ecran;

namespace Doublons
{
    public static class Programme
    {
        public static string Version { get { return typeof(Programme).Assembly.GetName().Version.ToString(3); } }

        [STAThread]
        public static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.SetUnhandledExceptionMode(UnhandledExceptionMode.CatchException);
            Application.ThreadException += (s, e) =>
                MessageBox.Show("Une erreur est survenue. Rien n'est supprimé définitivement. Copiez ce texte pour Claude.\n\n" + e.Exception, "Doublons", MessageBoxButtons.OK, MessageBoxIcon.Error);
            string donnees = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Doublons");
            Application.Run(new FenetrePrincipale(donnees));
        }
    }
}
