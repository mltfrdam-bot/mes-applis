using System;
using System.Threading;

namespace Doublons.Noyau
{
    /// <summary>Pause, reprise et arrêt de l'analyse.</summary>
    public sealed class Controle
    {
        private readonly ManualResetEventSlim _marche = new ManualResetEventSlim(true);
        private readonly CancellationTokenSource _arret = new CancellationTokenSource();

        public bool EnPause { get { return !_marche.IsSet; } }
        public void Pause() { _marche.Reset(); }
        public void Reprendre() { _marche.Set(); }
        public void Arreter() { _arret.Cancel(); }

        /// <summary>À appeler souvent. En pause, les fichiers ouverts sont d'abord refermés : rien ne reste bloqué.</summary>
        public void Souffler(params Lecture[] ouvertes)
        {
            _arret.Token.ThrowIfCancellationRequested();
            if (_marche.IsSet) return;
            foreach (var l in ouvertes) l.Fermer();
            _marche.Wait(_arret.Token);
        }
    }
}
