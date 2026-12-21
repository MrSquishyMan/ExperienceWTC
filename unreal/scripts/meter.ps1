# v2.7.14: what a program really sends to the speakers: Windows' own level meter of its audio session (Core Audio: IAudioMeterInformation), read
# every few ms.  For the packaged game, which has no script inside it and may be Shipping.  Reads nothing but the meter; changes nothing.
#   powershell -File meter.ps1 -Name WTC1 -Seconds 20 -Out meter.json     (waits for the program's session; then reads for Seconds)
param([string]$Name = 'WTC1', [double]$Seconds = 20, [string]$Out = '', [double]$Wait = 40)
Add-Type -TypeDefinition @'
using System; using System.Collections.Generic; using System.Diagnostics; using System.Runtime.InteropServices; using System.Threading;
public static class Meter {
  [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumerator {}
  [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IEnum { int NotImpl1(); [PreserveSig] int GetDefaultAudioEndpoint(int flow, int role, out IDev d); }
  [Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IDev { [PreserveSig] int Activate(ref Guid id, int ctx, IntPtr p, [MarshalAs(UnmanagedType.IUnknown)] out object o); }
  [Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IMgr2 { int A(); int B(); [PreserveSig] int GetSessionEnumerator(out ISesEnum e); }
  [Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface ISesEnum { [PreserveSig] int GetCount(out int n); [PreserveSig] int GetSession(int i, out ISes s); }
  [Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface ISes { [PreserveSig] int GetState(out int st); int c1(); int c2(); int c3(); int c4(); int c5(); int c6(); int c7(); int c8(); int c9(); int c10(); [PreserveSig] int GetProcessId(out uint pid); }
  [Guid("C02216F6-8C67-4B5B-9D00-D008E73E0064"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IMeter { [PreserveSig] int GetPeakValue(out float p); }
  [Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IVol { [PreserveSig] int SetMasterVolume(float f, ref Guid g); [PreserveSig] int GetMasterVolume(out float f); [PreserveSig] int SetMute(bool b, ref Guid g); [PreserveSig] int GetMute(out bool b); }
  [Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IEpVol { int a(); int b(); int c(); int d(); int e(); int f(); [PreserveSig] int GetMasterVolumeLevelScalar(out float f); int g(); int h(); int i(); int j(); int k(); [PreserveSig] int GetMute(out bool m); }
  static object Act(IDev d, string g) { Guid id = new Guid(g); object o; d.Activate(ref id, 23, IntPtr.Zero, out o); return o; }
  static HashSet<uint> Pids(string name) { var h = new HashSet<uint>(); foreach (var p in Process.GetProcesses()) if (p.ProcessName.StartsWith(name, StringComparison.OrdinalIgnoreCase)) h.Add((uint)p.Id); return h; }
  public static string Run(string name, double seconds, double wait) {
    var en = (IEnum)(new MMDeviceEnumerator()); IDev dev; if (en.GetDefaultAudioEndpoint(0, 0, out dev) != 0) return "{\"error\":\"no default output device\"}";
    var ep = (IEpVol)Act(dev, "5CDF2C82-841E-4546-9722-0CF74078229A"); float dv; bool dm; ep.GetMasterVolumeLevelScalar(out dv); ep.GetMute(out dm);
    var sw = Stopwatch.StartNew(); ISes found = null; uint pid = 0;
    while (found == null && sw.Elapsed.TotalSeconds < wait) {
      var pids = Pids(name); if (pids.Count > 0) { var m = (IMgr2)Act(dev, "77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"); ISesEnum se; m.GetSessionEnumerator(out se); int n; se.GetCount(out n);
        for (int i = 0; i < n; i++) { ISes s; se.GetSession(i, out s); uint p; s.GetProcessId(out p); if (pids.Contains(p)) { found = s; pid = p; } } }
      if (found == null) Thread.Sleep(50);
    }
    var ci = System.Globalization.CultureInfo.InvariantCulture; string dvs = dv.ToString("F3", ci);
    if (found == null) return "{\"error\":\"no audio session of " + name + "\",\"device_volume\":" + dvs + ",\"device_muted\":" + (dm ? "true" : "false") + "}";
    float sv; bool smu; ((IVol)found).GetMasterVolume(out sv); ((IVol)found).GetMute(out smu);
    var t0 = DateTime.UtcNow; sw.Restart(); var sb = new System.Text.StringBuilder(); float top = 0; var me = (IMeter)found; double lastT = -1; float hold = 0; bool first = true;
    while (sw.Elapsed.TotalSeconds < seconds) { float p; if (me.GetPeakValue(out p) != 0) break; if (p > hold) hold = p; if (p > top) top = p;
      double t = sw.Elapsed.TotalSeconds; if (t - lastT >= 0.02) { if (!first) sb.Append(','); first = false; sb.Append("[" + t.ToString("F3", ci) + "," + hold.ToString("F5", ci) + "]"); lastT = t; hold = 0; } Thread.Sleep(2); }
    return "{\"pid\":" + pid + ",\"utc0\":" + ((t0 - new DateTime(1970, 1, 1)).TotalSeconds).ToString("F3", ci) + ",\"device_volume\":" + dvs + ",\"device_muted\":" + (dm ? "true" : "false") + ",\"session_volume\":" + sv.ToString("F3", ci) + ",\"session_muted\":" + (smu ? "true" : "false") + ",\"peak\":" + top.ToString("F5", ci) + ",\"levels\":[" + sb + "]}";
  }
}
'@
$j = [Meter]::Run($Name, $Seconds, $Wait)
if ($Out) { [IO.File]::WriteAllText($Out, $j) }
if ($j.Length -gt 400) { $j.Substring(0, 400) + ' ...' } else { $j }
