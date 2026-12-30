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
		// v2.7.8: the GPU's frame time for the info overlay
		PrivateDependencyModuleNames.Add("RHI");
		// v2.7.11: the game, render and RHI threads' time per frame for the standalone game's own benchmark (WTCBench)
		PrivateDependencyModuleNames.Add("RenderCore");
		// v2.7.14: whether the game has the focus (without it Unreal mutes it: WTCBench's sound check)
		PrivateDependencyModuleNames.Add("ApplicationCore");
		// v2.14.11: several players over the local network (WTCLan): the computer's address, the network's driver (OnlineSubsystemUtils: Unreal's own, loaded by name)
		PrivateDependencyModuleNames.AddRange(new string[] { "Sockets", "NetCore" });
		// v2.20.16: the water's surface on the floors (WTCWater)
		PrivateDependencyModuleNames.Add("ProceduralMeshComponent");
		// v2.20.16: the arms of the figure reaching what they hold (WTCFigure)
		PrivateDependencyModuleNames.Add("AnimationCore");
	}
}
