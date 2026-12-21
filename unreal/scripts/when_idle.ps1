# waits until nobody has touched the computer for $Need seconds (at most $Max), then says so
param([int]$Need = 40, [int]$Max = 500)
Add-Type -Namespace W -Name I -MemberDefinition '[StructLayout(LayoutKind.Sequential)] public struct L { public uint c; public uint t; } [DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref L l);'
$t0 = Get-Date
while ($true) { $l = New-Object W.I+L; $l.c = 8; [void][W.I]::GetLastInputInfo([ref]$l); $s = ([Environment]::TickCount - $l.t) / 1000
  if ($s -ge $Need) { "idle for $([int]$s) s"; exit 0 }
  if (((Get-Date) - $t0).TotalSeconds -gt $Max) { "still in use"; exit 1 }
  Start-Sleep 2 }
