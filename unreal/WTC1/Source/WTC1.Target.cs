// v2.7.6: the game's build target (Unreal Build Tool).  The project's C++ is the game code: the player (walking), later the doors,
// ladders, menus and layers.  Everything else is still generated from the world model by unreal/scripts.
using UnrealBuildTool;

public class WTC1Target : TargetRules
{
	public WTC1Target(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("WTC1");
	}
}
