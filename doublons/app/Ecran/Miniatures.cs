using System;
using System.Collections.Generic;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Threading;
using Doublons.Noyau;

namespace Doublons.Ecran
{
    /// <summary>Demande les miniatures à Windows (photos et vidéos), en arrière-plan.</summary>
    public sealed class Miniatures : IDisposable
    {
        private const int Max = 400;
        private readonly Dictionary<string, Image> _pretes = new Dictionary<string, Image>();
        private readonly Queue<string> _ordre = new Queue<string>();
        private readonly List<string> _aFaire = new List<string>();
        private readonly int _cote;
        private readonly Action<string> _prete;
        private bool _fini;

        /// <param name="prete">Appelé depuis un autre fil quand une miniature est prête.</param>
        public Miniatures(int cote, Action<string> prete)
        {
            _cote = cote; _prete = prete;
            var fil = new Thread(Boucle) { IsBackground = true, Name = "Miniatures" };
            fil.SetApartmentState(ApartmentState.STA);
            fil.Start();
        }

        /// <summary>La miniature, ou null si elle n'est pas prête (elle est alors demandée).</summary>
        public Image Obtenir(string chemin)
        {
            lock (_aFaire)
            {
                Image i;
                if (_pretes.TryGetValue(chemin, out i)) return i;
                _aFaire.Remove(chemin);
                _aFaire.Add(chemin); // la dernière demandée passe en premier : c'est celle qui est à l'écran
                if (_aFaire.Count > 100) _aFaire.RemoveAt(0);
                Monitor.Pulse(_aFaire);
                return null;
            }
        }

        private void Boucle()
        {
            while (true)
            {
                string chemin;
                lock (_aFaire)
                {
                    while (_aFaire.Count == 0 && !_fini) Monitor.Wait(_aFaire);
                    if (_fini) return;
                    chemin = _aFaire[_aFaire.Count - 1];
                    _aFaire.RemoveAt(_aFaire.Count - 1);
                }
                Image image = Charger(chemin, _cote) ?? Vide(_cote);
                lock (_aFaire)
                {
                    if (_fini) return;
                    if (!_pretes.ContainsKey(chemin)) _ordre.Enqueue(chemin);
                    _pretes[chemin] = image;
                    if (_ordre.Count > Max) _pretes.Remove(_ordre.Dequeue());
                }
                _prete(chemin);
            }
        }

        private static Image Vide(int cote)
        {
            var b = new Bitmap(cote, cote);
            using (var g = Graphics.FromImage(b)) g.Clear(Color.Gainsboro);
            return b;
        }

        public static Image Charger(string chemin, int cote)
        {
            try { return Systeme.Windows ? ParWindows(chemin, cote) : ParFichier(chemin, cote); }
            catch (Exception) { return null; } // image abîmée ou format inconnu : case grise
        }

        private static Image ParFichier(string chemin, int cote)
        {
            using (var i = Image.FromFile(chemin))
            {
                double k = Math.Min(1.0, (double)cote / Math.Max(i.Width, i.Height));
                return new Bitmap(i, Math.Max(1, (int)(i.Width * k)), Math.Max(1, (int)(i.Height * k)));
            }
        }

        private static Image ParWindows(string chemin, int cote)
        {
            var iid = typeof(IFabriqueImage).GUID;
            IFabriqueImage fabrique;
            if (SHCreateItemFromParsingName(chemin, IntPtr.Zero, ref iid, out fabrique) != 0) return null;
            IntPtr h = IntPtr.Zero;
            try
            {
                if (fabrique.GetImage(new Dimensions { L = cote, H = cote }, 0, out h) != 0) return null;
                return Image.FromHbitmap(h);
            }
            finally
            {
                if (h != IntPtr.Zero) DeleteObject(h);
                Marshal.ReleaseComObject(fabrique);
            }
        }

        public void Dispose() { lock (_aFaire) { _fini = true; Monitor.PulseAll(_aFaire); } }

        [StructLayout(LayoutKind.Sequential)]
        private struct Dimensions { public int L, H; }

        [ComImport, Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IFabriqueImage
        {
            [PreserveSig] int GetImage(Dimensions taille, int options, out IntPtr hbitmap);
        }

        [DllImport("shell32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
        private static extern int SHCreateItemFromParsingName(string chemin, IntPtr contexte, ref Guid iid, out IFabriqueImage objet);

        // Libère l'image en mémoire (rien à voir avec les fichiers)
        [DllImport("gdi32.dll")]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool DeleteObject(IntPtr h);
    }
}
