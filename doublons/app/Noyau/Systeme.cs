using System;
using System.IO;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;

namespace Doublons.Noyau
{
    /// <summary>Les seuls appels directs à Windows du moteur. Aucun ne modifie un fichier.</summary>
    public static class Systeme
    {
        public static readonly bool Windows = Path.DirectorySeparatorChar == '\\';

        /// <summary>Accepte les chemins de plus de 260 caractères.</summary>
        public static string CheminLong(string chemin)
        {
            if (!Windows || chemin.Length < 240 || chemin.StartsWith(@"\\?\", StringComparison.Ordinal)) return chemin;
            return chemin.StartsWith(@"\\", StringComparison.Ordinal) ? @"\\?\UNC\" + chemin.Substring(2) : @"\\?\" + chemin;
        }

        /// <summary>Deux chemins peuvent désigner le même fichier (lien physique, lecteur connecté deux fois) : ce n'est pas un doublon.</summary>
        public static string Identite(SafeFileHandle h)
        {
            if (!Windows) return null;
            Infos i;
            if (!GetFileInformationByHandle(h, out i)) return null;
            if (i.IndexHaut == 0 && i.IndexBas == 0) return null;
            return i.Volume.ToString("X8") + "-" + i.IndexHaut.ToString("X8") + i.IndexBas.ToString("X8");
        }

        /// <summary>Vrai pour un raccourci de dossier ou de fichier (lien symbolique, jonction). Faux pour un dossier OneDrive normal.</summary>
        public static bool EstLien(string chemin)
        {
            if (!Windows) return true;
            Trouve t;
            IntPtr h = FindFirstFileW(CheminLong(chemin), out t);
            if (h == new IntPtr(-1)) return true; // dans le doute, on n'entre pas
            FindClose(h);
            return t.Reserve0 == 0xA000000C || t.Reserve0 == 0xA0000003;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct Infos
        {
            public uint Attributs;
            public uint C1, C2, A1, A2, E1, E2;
            public uint Volume;
            public uint TailleHaut, TailleBas, Liens, IndexHaut, IndexBas;
        }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        private struct Trouve
        {
            public uint Attributs;
            public uint C1, C2, A1, A2, E1, E2;
            public uint TailleHaut, TailleBas, Reserve0, Reserve1;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string Nom;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 14)] public string NomCourt;
        }

        [DllImport("kernel32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool GetFileInformationByHandle(SafeFileHandle h, out Infos infos);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true, SetLastError = true)]
        private static extern IntPtr FindFirstFileW(string chemin, out Trouve t);

        [DllImport("kernel32.dll")]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool FindClose(IntPtr h);
    }
}
