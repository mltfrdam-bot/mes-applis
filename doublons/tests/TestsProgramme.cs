using System;
using System.IO;
using System.Linq;
using Mono.Cecil;
using Xunit;

namespace Doublons.Tests
{
    /// <summary>Contrôle le programme fabriqué lui-même : ce qu'il ne sait pas faire, il ne le fera jamais.</summary>
    public class TestsProgramme
    {
        private static ModuleDefinition Programme()
        {
            // Fourni par GitHub : le fichier exact qui sera publié
            string exe = Environment.GetEnvironmentVariable("DOUBLONS_EXE");
            if (string.IsNullOrEmpty(exe))
            {
                var d = new DirectoryInfo(AppContext.BaseDirectory);
                while (d != null && !Directory.Exists(Path.Combine(d.FullName, "app", "Noyau"))) d = d.Parent;
                exe = Path.Combine(d.FullName, "app", "bin", "Release", "net48", "Doublons.exe");
            }
            Assert.True(File.Exists(exe), "Programme absent : " + exe);
            return ModuleDefinition.ReadModule(exe);
        }

        [Fact]
        public void Regle1_AucunCodeReseau()
        {
            using (var m = Programme())
            {
                string[] permis = { "mscorlib", "System", "System.Core", "System.Drawing", "System.Windows.Forms" };
                Assert.Empty(m.AssemblyReferences.Select(a => a.Name).Except(permis));
                Assert.DoesNotContain(m.GetTypeReferences().Select(t => t.FullName),
                    t => t.StartsWith("System.Net") || t.StartsWith("System.Web") || t.Contains("WebBrowser") || t.Contains("Runtime.Remoting"));
            }
        }

        [Fact]
        public void Regles1Et2_SeulsAppelsWindowsAutorises()
        {
            using (var m = Programme())
            {
                string[] permis = { "FindFirstFileW", "FindClose", "GetFileInformationByHandle", "SHCreateItemFromParsingName", "DeleteObject",
                    "SHQueryRecycleBinW", "GetVolumePathNameW", "GetVolumeNameForVolumeMountPointW" };
                var appels = m.GetTypes().SelectMany(t => t.Methods).Where(x => x.IsPInvokeImpl).Select(x => x.PInvokeInfo.EntryPoint).ToList();
                Assert.Equal(permis.OrderBy(x => x), appels.Distinct().OrderBy(x => x));
            }
        }

        [Fact]
        public void Regle2_AucunCodeDeSuppressionNiDeDeplacement()
        {
            using (var m = Programme())
            {
                string[] types = { "System.IO.File", "System.IO.Directory", "System.IO.FileInfo", "System.IO.DirectoryInfo", "System.IO.FileSystemInfo" };
                string[] permis = { "Exists", "ReadLines", "ReadAllLines", "GetLastWriteTimeUtc", "CreateDirectory", "GetFileSystemInfos", ".ctor", "get_Length", "get_LastWriteTimeUtc", "get_Attributes", "get_Name", "get_Exists" };
                var utilises = m.GetMemberReferences().Where(r => types.Contains(r.DeclaringType.FullName)).Select(r => r.Name).Distinct().ToList();
                Assert.NotEmpty(utilises);
                Assert.Empty(utilises.Except(permis));
            }
        }

        [Fact]
        public void Regle2_UnSeulEndroitMetALaCorbeille()
        {
            using (var m = Programme())
            {
                var code = m.GetTypes().SelectMany(t => t.Methods).Where(x => x.HasBody).ToList();
                var appelants = code.Where(x => x.Body.Instructions.Any(i => i.Operand is MethodReference r && r.Name == "DeleteItem")).Select(x => x.FullName).ToList();
                Assert.Contains("Doublons.Windows.Corbeille::Mettre", Assert.Single(appelants));
                // Seule commande demandée à la corbeille : restaurer
                var mots = code.SelectMany(x => x.Body.Instructions).Select(i => i.Operand as string).Where(x => x != null).ToList();
                Assert.Contains("undelete", mots);
                Assert.DoesNotContain(mots, x => x.Equals("delete", StringComparison.OrdinalIgnoreCase) || x.IndexOf("empty", StringComparison.OrdinalIgnoreCase) >= 0);
            }
        }
    }
}
