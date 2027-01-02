<# :
@echo off
title Montre Tennis
set "MONTRE_TENNIS=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "& ([ScriptBlock]::Create([IO.File]::ReadAllText($env:MONTRE_TENNIS)))"
pause
exit /b
#>
# Montre Tennis : relie le jeu ouvert sur cet ordinateur au telephone (pont Termux), par le Wi-Fi de la maison.
# Rien n'est installe, rien n'est enregistre, rien ne part sur Internet. Ferme la fenetre pour arreter.
$PontPort = if ($env:PORT_PONT) { [int]$env:PORT_PONT } else { 47131 }
$IciPort = if ($env:PORT_ICI) { [int]$env:PORT_ICI } else { 47130 }

function Ouvre($ip, $ms) {
  $c = New-Object Net.Sockets.TcpClient
  try { if ($c.ConnectAsync($ip, $PontPort).Wait($ms) -and $c.Connected) { $c.NoDelay = $true; return $c } } catch { }
  $c.Close(); return $null
}
function EstPont($ip) {
  $c = Ouvre $ip 800; if (-not $c) { return $false }
  try {
    $s = $c.GetStream(); $s.ReadTimeout = 1500
    $q = [Text.Encoding]::ASCII.GetBytes("GET /pont HTTP/1.1`r`nHost: $ip`r`nConnection: close`r`n`r`n"); $s.Write($q, 0, $q.Length)
    return (New-Object IO.StreamReader($s)).ReadToEnd().Contains('tennis-tv')
  } catch { return $false } finally { $c.Close() }
}
function Cherche {
  if ($env:IP_TEL) { if (EstPont $env:IP_TEL) { return $env:IP_TEL } else { return $null } }
  $moi = [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() | Where-Object { $_.OperationalStatus -eq 'Up' -and $_.NetworkInterfaceType -ne 'Loopback' } |
    ForEach-Object { $_.GetIPProperties().UnicastAddresses } | ForEach-Object { $_.Address.ToString() } | Where-Object { $_ -match '^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)' }
  foreach ($a in $moi) {
    $base = $a.Substring(0, $a.LastIndexOf('.') + 1); $l = @()
    foreach ($i in 1..254) { $c = New-Object Net.Sockets.TcpClient; try { $l += , @("$base$i", $c, $c.ConnectAsync("$base$i", $PontPort)) } catch { $c.Close() } }
    Start-Sleep -Milliseconds 1500
    $oui = @($l | Where-Object { $_[2].Status -eq 'RanToCompletion' } | ForEach-Object { $_[0] })
    foreach ($x in $l) { try { $x[1].Close() } catch { } }
    foreach ($ip in $oui) { if (EstPont $ip) { return $ip } }
  }
  return $null
}
function Absent($c) {
  try {
    $s = $c.GetStream(); $s.ReadTimeout = 300; $s.WriteTimeout = 300; $t = New-Object byte[] 8192; $null = $s.Read($t, 0, $t.Length)
    $j = '{"ok":false,"pourquoi":"telephone"}'
    $r = [Text.Encoding]::ASCII.GetBytes("HTTP/1.1 200 OK`r`nContent-Type: application/json`r`nContent-Length: $($j.Length)`r`nAccess-Control-Allow-Origin: https://mltfrdam-bot.github.io`r`nAccess-Control-Allow-Private-Network: true`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n$j")
    $s.Write($r, 0, $r.Length); $s.Flush()
  } catch { } finally { $c.Close() }
}

$ecoute = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, $IciPort)
try { $ecoute.Start() } catch { Write-Host "Montre Tennis est deja ouvert dans une autre fenetre."; return }
Write-Host "Montre Tennis"; Write-Host "Je cherche le telephone sur le Wi-Fi..."
$tel = $null; $avant = [DateTime]::MinValue; $dit = $false; $liens = New-Object Collections.ArrayList
while ($true) {
  if (-not $tel -and ([DateTime]::UtcNow - $avant).TotalSeconds -gt 5) {
    $tel = Cherche; $avant = [DateTime]::UtcNow
    if ($tel) { Write-Host "Telephone trouve ($tel). Laisse cette fenetre ouverte et joue."; $dit = $false }
    elseif (-not $dit) { Write-Host "Telephone pas trouve. Verifie : meme Wi-Fi, et pont lance dans Termux. Je continue a chercher."; $dit = $true }
  }
  while ($ecoute.Pending()) {
    $c = $ecoute.AcceptTcpClient(); $c.NoDelay = $true
    $d = if ($tel) { Ouvre $tel 1500 } else { $null }
    if (-not $d) { if ($tel) { Write-Host "Telephone perdu, je le cherche..."; $tel = $null }; Absent $c; continue }
    $a = $c.GetStream(); $b = $d.GetStream()
    $null = $liens.Add(@($c, $d, $a.CopyToAsync($b), $b.CopyToAsync($a)))
  }
  foreach ($x in @($liens)) { if ($x[2].IsCompleted -or $x[3].IsCompleted) { $x[0].Close(); $x[1].Close(); $liens.Remove($x) } }
  Start-Sleep -Milliseconds 20
}
