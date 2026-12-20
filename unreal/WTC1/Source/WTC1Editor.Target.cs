// v2.7.6: the editor's build target (the editor loads the game module too, for the scripts and the benchmark in -game).
using UnrealBuildTool;

public class WTC1EditorTarget : TargetRules
{
	public WTC1EditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("WTC1");
	}
}
