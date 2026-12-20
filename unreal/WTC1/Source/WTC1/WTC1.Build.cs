// v2.7.6: the game module's dependencies.
using UnrealBuildTool;

public class WTC1 : ModuleRules
{
	public WTC1(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
		PublicDependencyModuleNames.AddRange(new string[] { "Core", "CoreUObject", "Engine", "InputCore" });
		// v2.7.7: the menus (Slate, in C++) and the project's version (EngineSettings)
		PrivateDependencyModuleNames.AddRange(new string[] { "Slate", "SlateCore", "EngineSettings" });
	}
}
