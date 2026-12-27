using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Doublons.Noyau;
using Microsoft.Win32;

namespace Doublons.Windows
{
    /// <summary>
    /// La corbeille de Windows. C'est le SEUL endroit du programme qui déplace un fichier.
    /// À utiliser depuis un fil STA.
    /// </summary>
    public sealed class Corbeille : ICorbeille
    {
        private const string Reglages = @"Software\Microsoft\Windows\CurrentVersion\Explorer\BitBucket\Volume\";
        private const string Regles = @"Software\Microsoft\Windows\CurrentVersion\Policies\Explorer";

        // SILENT, NOCONFIRMATION, ALLOWUNDO, NOERRORUI, NO_CONNECTED_ELEMENTS, RECYCLEONDELETE, EARLYFAILURE
        public const uint Options = 0x4 | 0x10 | 0x40 | 0x400 | 0x2000 | 0x80000 | 0x100000;

        // ----- Où la corbeille existe-t-elle ? -----

        public Dictionary<Fichier, string> Refus(IList<Fichier> fichiers)
        {
            var r = new Dictionary<Fichier, string>();
            foreach (var g in fichiers.GroupBy(f => Volume(f.Chemin), StringComparer.OrdinalIgnoreCase))
            {
                string raison = RefusVolume(g.Key, g.Sum(f => f.Taille));
                if (raison != null) foreach (var f in g) r[f] = raison;
            }
            return r;
        }

        private static string Volume(string chemin)
        {
            var b = new StringBuilder(1024);
            return !chemin.StartsWith(@"\\", StringComparison.Ordinal) && GetVolumePathNameW(chemin, b, b.Capacity) ? b.ToString() : "";
        }

        private static string RefusVolume(string racine, long octets)
        {
            if (racine == "") return "Dossier réseau : pas de corbeille";
            var nom = new StringBuilder(64);
            DriveInfo disque;
            try
            {
                disque = new DriveInfo(racine);
                if (disque.DriveType == DriveType.Network) return "Disque réseau : pas de corbeille";
                if (disque.DriveType != DriveType.Fixed) return "Clé USB ou carte : pas de corbeille";
            }
            catch (ArgumentException) { return "Disque non reconnu : corbeille incertaine"; }
            if (!GetVolumeNameForVolumeMountPointW(racine, nom, nom.Capacity)) return "Disque non reconnu : corbeille incertaine";

            foreach (var ruche in new[] { Registry.CurrentUser, Registry.LocalMachine })
                if (Nombre(ruche, Regles, "NoRecycleFiles") == 1) return "Corbeille désactivée sur ce PC";
            string v = nom.ToString();
            string cle = Reglages + v.Substring(v.IndexOf('{')).TrimEnd('\\');
            if (Nombre(Registry.CurrentUser, cle, "NukeOnDelete") == 1) return "Corbeille désactivée pour le disque " + racine;

            // Corbeille trop pleine : Windows effacerait définitivement les fichiers les plus anciens
            long max;
            try { max = (Nombre(Registry.CurrentUser, cle, "MaxCapacity") ?? 0) << 20; if (max <= 0) max = disque.TotalSize / 20; }
            catch (IOException) { return "Disque illisible"; }
            long libre = max / 10 * 9 - Occupe(racine);
            return octets > libre ? "Pas assez de place dans la corbeille du disque " + racine + " (" + Texte.Taille(Math.Max(0, libre)) + " libres)" : null;
        }

        private static long? Nombre(RegistryKey ruche, string cle, string nom)
        {
            using (var k = ruche.OpenSubKey(cle))
            {
                object v = k == null ? null : k.GetValue(nom);
                return v is int ? (long)(uint)(int)v : (long?)null;
            }
        }

        private static long Occupe(string racine)
        {
            // SHQUERYRBINFO : l'alignement change entre 32 et 64 bits
            bool x64 = IntPtr.Size == 8;
            var b = new byte[x64 ? 24 : 20];
            b[0] = (byte)b.Length;
            return SHQueryRecycleBinW(racine, b) == 0 ? BitConverter.ToInt64(b, x64 ? 8 : 4) : 0;
        }

        // ----- Mettre à la corbeille -----

        public string Mettre(string chemin)
        {
            var iid = typeof(IShellItem).GUID;
            IShellItem objet;
            if (SHCreateItemFromParsingName(chemin, IntPtr.Zero, ref iid, out objet) != 0) throw new CorbeilleException("Refusé par Windows (introuvable ou chemin trop long)");
            var temoin = new Temoin();
            var op = (IFileOperation)new FileOperation();
            int hr;
            try
            {
                Verifier(op.SetOperationFlags(Options));
                Verifier(op.DeleteItem(objet, temoin));
                hr = op.PerformOperations();
            }
            finally { Marshal.FinalReleaseComObject(op); Marshal.FinalReleaseComObject(objet); }

            bool encoreLa = File.Exists(Systeme.CheminLong(chemin));
            if (temoin.SansCorbeille) throw new CorbeilleException("Bloqué : Windows voulait supprimer sans corbeille");
            if (temoin.Destination != null && !encoreLa && File.Exists(temoin.Destination)) return temoin.Destination;
            if (encoreLa) throw new CorbeilleException("Refusé par Windows (code " + (hr != 0 ? hr : temoin.Resultat).ToString("X8") + ")");
            throw new CorbeilleException("« " + Path.GetFileName(chemin) + " » n'est plus à sa place, et l'appli ne le retrouve pas dans la corbeille. Tout est arrêté. Regardez dans la corbeille de Windows.", true);
        }

        private static void Verifier(int hr) { if (hr != 0) throw new CorbeilleException("Refusé par Windows (code " + hr.ToString("X8") + ")"); }

        public bool Contient(string cheminCorbeille, long taille)
        {
            try { var i = new FileInfo(cheminCorbeille); return i.Exists && i.Length == taille; }
            catch (Exception e) when (Lecture.EstErreurDisque(e)) { return false; }
        }

        // ----- Restaurer -----

        /// <summary>Utilise la commande « Restaurer » de Windows, comme un clic droit dans la corbeille.</summary>
        public void Restaurer(IList<string> cheminsCorbeille)
        {
            var voulus = new HashSet<string>(cheminsCorbeille, StringComparer.OrdinalIgnoreCase);
            try
            {
                object shell = Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application", true));
                object liste = Appeler(Appeler(shell, "NameSpace", BindingFlags.InvokeMethod, 10), "Items", BindingFlags.InvokeMethod);
                int n = (int)Appeler(liste, "Count", BindingFlags.GetProperty);
                var trouves = new List<object>();
                for (int i = 0; i < n; i++)
                {
                    object x = Appeler(liste, "Item", BindingFlags.InvokeMethod, i);
                    if (x != null && voulus.Contains((string)Appeler(x, "Path", BindingFlags.GetProperty))) trouves.Add(x);
                }
                foreach (var x in trouves) Appeler(x, "InvokeVerb", BindingFlags.InvokeMethod, "undelete");
                // Windows peut finir un peu plus tard
                var chrono = Stopwatch.StartNew();
                while (chrono.Elapsed.TotalSeconds < 15 && trouves.Count > 0 && cheminsCorbeille.Any(File.Exists)) { Application.DoEvents(); Thread.Sleep(20); }
            }
            catch (Exception e) when (e is COMException || e is TargetInvocationException || e is TypeLoadException)
            {
                throw new CorbeilleException("Windows n'a pas pu restaurer. Ouvrez la corbeille de Windows pour le faire à la main");
            }
        }

        private static object Appeler(object o, string nom, BindingFlags genre, params object[] valeurs) { return o.GetType().InvokeMember(nom, genre, null, o, valeurs); }

        // ----- Surveillance de l'opération -----

        /// <summary>Windows prévient avant et après. S'il compte supprimer sans corbeille, on refuse.</summary>
        [ClassInterface(ClassInterfaceType.None), ComVisible(true)]
        public sealed class Temoin : IFileOperationProgressSink
        {
            public const uint VersCorbeille = 0x80; // TSF_DELETE_RECYCLE_IF_POSSIBLE
            public const int Refuser = unchecked((int)0x80004004); // E_ABORT
            public bool SansCorbeille;
            public string Destination;
            public int Resultat;

            public int PreDeleteItem(uint options, IShellItem objet)
            {
                if ((options & VersCorbeille) != 0) return 0;
                SansCorbeille = true;
                return Refuser;
            }

            public int PostDeleteItem(uint options, IShellItem objet, int hr, IShellItem nouveau)
            {
                Resultat = hr;
                IntPtr p;
                if (hr >= 0 && nouveau != null && nouveau.GetDisplayName(0x80058000, out p) == 0)
                {
                    Destination = Marshal.PtrToStringUni(p);
                    Marshal.FreeCoTaskMem(p);
                }
                return 0;
            }

            public int StartOperations() { return 0; }
            public int FinishOperations(int hr) { return 0; }
            public int PreRenameItem(uint o, IShellItem i, string n) { return Refuser; }
            public int PostRenameItem(uint o, IShellItem i, string n, int hr, IShellItem x) { return 0; }
            public int PreMoveItem(uint o, IShellItem i, IShellItem d, string n) { return Refuser; }
            public int PostMoveItem(uint o, IShellItem i, IShellItem d, string n, int hr, IShellItem x) { return 0; }
            public int PreCopyItem(uint o, IShellItem i, IShellItem d, string n) { return Refuser; }
            public int PostCopyItem(uint o, IShellItem i, IShellItem d, string n, int hr, IShellItem x) { return 0; }
            public int PreNewItem(uint o, IShellItem d, string n) { return Refuser; }
            public int PostNewItem(uint o, IShellItem d, string n, string m, uint a, int hr, IShellItem x) { return 0; }
            public int UpdateProgress(uint total, uint fait) { return 0; }
            public int ResetTimer() { return 0; }
            public int PauseTimer() { return 0; }
            public int ResumeTimer() { return 0; }
        }

        [ComImport, Guid("3ad05575-8857-4850-9277-11b85bdb8e09")]
        private class FileOperation { }

        [ComImport, ComVisible(true), Guid("43826d1e-e718-42ee-bc55-a1e261c37bfe"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        public interface IShellItem
        {
            [PreserveSig] int BindToHandler(IntPtr c, ref Guid g, ref Guid i, out IntPtr p);
            [PreserveSig] int GetParent(out IShellItem p);
            [PreserveSig] int GetDisplayName(uint genre, out IntPtr nom);
            [PreserveSig] int GetAttributes(uint masque, out uint a);
            [PreserveSig] int Compare(IShellItem i, uint h, out int ordre);
        }

        [ComImport, ComVisible(true), Guid("04b0f1a7-9490-44bc-96e1-4296a31252e2"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        public interface IFileOperationProgressSink
        {
            [PreserveSig] int StartOperations();
            [PreserveSig] int FinishOperations(int hr);
            [PreserveSig] int PreRenameItem(uint o, IShellItem i, [MarshalAs(UnmanagedType.LPWStr)] string n);
            [PreserveSig] int PostRenameItem(uint o, IShellItem i, [MarshalAs(UnmanagedType.LPWStr)] string n, int hr, IShellItem x);
            [PreserveSig] int PreMoveItem(uint o, IShellItem i, IShellItem d, [MarshalAs(UnmanagedType.LPWStr)] string n);
            [PreserveSig] int PostMoveItem(uint o, IShellItem i, IShellItem d, [MarshalAs(UnmanagedType.LPWStr)] string n, int hr, IShellItem x);
            [PreserveSig] int PreCopyItem(uint o, IShellItem i, IShellItem d, [MarshalAs(UnmanagedType.LPWStr)] string n);
            [PreserveSig] int PostCopyItem(uint o, IShellItem i, IShellItem d, [MarshalAs(UnmanagedType.LPWStr)] string n, int hr, IShellItem x);
            [PreserveSig] int PreDeleteItem(uint o, IShellItem i);
            [PreserveSig] int PostDeleteItem(uint o, IShellItem i, int hr, IShellItem x);
            [PreserveSig] int PreNewItem(uint o, IShellItem d, [MarshalAs(UnmanagedType.LPWStr)] string n);
            [PreserveSig] int PostNewItem(uint o, IShellItem d, [MarshalAs(UnmanagedType.LPWStr)] string n, [MarshalAs(UnmanagedType.LPWStr)] string m, uint a, int hr, IShellItem x);
            [PreserveSig] int UpdateProgress(uint total, uint fait);
            [PreserveSig] int ResetTimer();
            [PreserveSig] int PauseTimer();
            [PreserveSig] int ResumeTimer();
        }

        // Les méthodes inutilisées gardent leur place dans la liste de Windows, sans pouvoir servir.
        [ComImport, Guid("947aab5f-0a5c-4c13-b4d6-4bf7836fc9f8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IFileOperation
        {
            void Inutile1Advise(); void Inutile2Unadvise();
            [PreserveSig] int SetOperationFlags(uint options);
            void Inutile3(); void Inutile4(); void Inutile5(); void Inutile6(); void Inutile7(); void Inutile8();
            void Inutile9Rename(); void Inutile10Renames(); void Inutile11Move(); void Inutile12Moves(); void Inutile13Copy(); void Inutile14Copies();
            [PreserveSig] int DeleteItem(IShellItem objet, IFileOperationProgressSink temoin);
            void Inutile15Deletes(); void Inutile16New();
            [PreserveSig] int PerformOperations();
        }

        [DllImport("shell32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern int SHCreateItemFromParsingName(string chemin, IntPtr contexte, ref Guid iid, out IShellItem objet);

        [DllImport("shell32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern int SHQueryRecycleBinW(string racine, [In, Out] byte[] infos);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool GetVolumePathNameW(string chemin, StringBuilder racine, int longueur);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool GetVolumeNameForVolumeMountPointW(string racine, StringBuilder nom, int longueur);
    }
}
