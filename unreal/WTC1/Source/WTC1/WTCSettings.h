// v2.7.8: the player's settings, kept between sessions.  Unreal's own user settings carry the window, the frame-rate limit, vertical sync
// and the scalability groups (the Graphics tab); the viewer's (src/ui/settings.ts) are added to them: field of view, view bobbing, the info
// overlay, walking speed, mouse sensitivity, invert look (the Controls tab).  All of it is one file, Saved/Config/<platform>/
// GameUserSettings.ini, written at each change.  The Options panel and the scripts change them by name (SetOption): the same calls, so the
// menu test runs the panel's own code.  The project's defaults: Config/DefaultGameUserSettings.ini and SetToDefaults below.
// v2.7.9: the plain-colour view (Graphics), the layers shown and the systems working (Layers), the volumes (Audio), as the viewer's.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameUserSettings.h"
#include "WTCSettings.generated.h"

UCLASS(config = GameUserSettings, configdonotcheckdefaults)
class WTC1_API UWTCSettings : public UGameUserSettings
{
	GENERATED_BODY()

public:
	UWTCSettings(const FObjectInitializer& ObjectInitializer);

	/** the engine's user settings (Config/DefaultEngine.ini: GameUserSettingsClassName), or null before the engine has them */
	static UWTCSettings* Get();
	/** the settings to read: the engine's, else the defaults */
	static const UWTCSettings& Read();

	/** an option by name, applied at once and (bSave) written to the file; false for a name it does not know.
	 *  Controls: "fps" (30, 60, 120; 0 none; -1 the display's own rate, vertical sync), "display" (0 windowed, 1 fullscreen), "fov" (45 .. 95,
	 *  degrees vertical), "bob" (0 .. 1), "info" (0, 1), "walk" (2.3 .. 8.8 ft/s), "sensitivity" (0.2 .. 3), "invert" (0, 1).
	 *  Graphics: "preset" (0 Low .. 3 Epic; -1 when the groups differ: custom), "resolution" (25 .. 100 %), and the groups, each 0 .. 3:
	 *  "gi", "reflections", "shadows", "textures", "distance", "aa", "effects", "post"; "view" (0 lit, 1 True-Color).
	 *  Layers: "show.<layer>" (0, 1: site, structural, concrete, architectural, elevators, mechanical, plumbing, electrical, firealarm) and
	 *  "work.<system>" (0, 1: elevators, mechanical, plumbing, electrical, firealarm).  A system can be shown without working, never work
	 *  unseen: switching one on shows its layer, hiding a layer switches its systems off.
	 *  v2.14.10: "day" (how fast the day runs while one walks: 0 it stands still, 1 real time, up to 600 times)
	 *  Audio: "vol.<category>" (0 .. 1: master, interface, player, environment, building, experience) */
	bool SetOption(const FString& Name, float Value, bool bSave = true);
	float GetOption(const FString& Name) const;
	/** the panel's Defaults: everything but the window back to the project's defaults, applied and written */
	void ResetOptions();
	/** written to the file (after a slider's drag) */
	void Save() { SaveSettings(); }
	/** the first run with these settings: the defaults are applied once the game has started (the controller's BeginPlay) */
	void OnGameStarted();

	/** the cameras' horizontal field of view at 16:9 for a vertical one (Config: AspectRatio_MaintainYFOV keeps the vertical on any shape) */
	static float HorizontalFov(float VerticalDeg);
	/** a preset's resolution: Unreal's (BaseScalability.ini PerfIndexValues_ResolutionQuality: a quarter, half, three quarters, all the pixels) */
	static float PresetResolution(int32 Level);

	virtual void SetToDefaults() override;
	virtual void LoadSettings(bool bForceReload = false) override;
	virtual void SaveSettings() override;

	// ------------------------------------------------------------------ the viewer's (src/ui/settings.ts DEFAULTS)
	/** degrees, vertical (62) */
	UPROPERTY(config)
	float FieldOfView;

	/** the walk's bob, 0 (off) .. 1 (0.5) */
	UPROPERTY(config)
	float ViewBob;

	/** the info overlay, top left (shown) */
	UPROPERTY(config)
	bool bShowInfo;

	/** v2.21.11: falling and sloshing water in three dimensions (WTCFluid; option "water3d"); off: the floors' field alone */
	UPROPERTY(Config)
	bool bWater3D = false;

	/** v2.21.10 (the user: "host always has full key permissions ... Visitor Permissions: Key Access True / False, God Mode Access True / False"): what those who come into one's site may do (options "visitkeys", "visitgod") */
	UPROPERTY(Config)
	bool bVisitorKeys = false;
	UPROPERTY(Config)
	bool bVisitorGod = false;

	/** ft/s walking, 2.3 .. 8.8 (5.3); running stays 11 */
	UPROPERTY(config)
	float WalkSpeed;

	/** 1 = 0.0022 rad a mouse count, 0.2 .. 3 */
	UPROPERTY(config)
	float MouseSensitivity;

	UPROPERTY(config)
	bool bInvertLook;

	// ------------------------------------------------------------------ v2.7.9: the view, the layers, the volumes (the viewer's, src/ui/settings.ts)
	/** v2.14.1: the True-Color view (the plain colours before): every surface's own texture without light, its edges drawn (for checking the structure) */
	UPROPERTY(config)
	bool bPlainColour;

	/** the layers shown (src/world/layers.ts); v2.18.0: every one of them can be hidden */
	UPROPERTY(config) bool bShowSite;       // the ground, the rock, the slurry wall
	UPROPERTY(config) bool bShowFraming;
	UPROPERTY(config) bool bShowElevators;
	UPROPERTY(config) bool bShowConcrete;   // (v2.14.1: the structure's concrete)
	UPROPERTY(config) bool bShowArchitectural;
	UPROPERTY(config) bool bShowMechanical;
	UPROPERTY(config) bool bShowPlumbing;
	UPROPERTY(config) bool bShowElectrical;
	UPROPERTY(config) bool bShowFireAlarm;

	/** the building systems working (none is built yet: kept for when they are) */
	UPROPERTY(config) bool bWorkElevators;
	UPROPERTY(config) bool bWorkMechanical;
	UPROPERTY(config) bool bWorkPlumbing;
	UPROPERTY(config) bool bWorkElectrical;
	UPROPERTY(config) bool bWorkFireAlarm;

	/** the volumes, 0 .. 1 (0.8 each): Master times each category */
	UPROPERTY(config) float VolumeMaster;
	UPROPERTY(config) float VolumeInterface;
	UPROPERTY(config) float VolumePlayer;
	UPROPERTY(config) float VolumeEnvironment;
	UPROPERTY(config) float VolumeBuilding;
	UPROPERTY(config) float VolumeExperience;

	/** v2.18.5: the systems hidden under their layers, by the export's names (src/world/systems.ts nameOf, small letters: "mechanical-ta_vac_vss511"), or a group's, whose name begins theirs
	 *  ("mechanical-ta_vac"): "show.<name>" */
	UPROPERTY(config) TArray<FString> HiddenSystems;
	/** whether nothing over it, nor itself, is switched off under its layer (the layer's own switch apart) */
	bool IsSystemShown(const FString& Name) const;
	/** whether a switch stands on: what it stands for is seen (a group: anything under it).  The user, 2026-12-26: "if the switch is toggled then its on, if not then its off. its simple" */
	bool IsAnyShown(const FString& Name) const;
	/** all the systems of a layer shown again */
	void ShowAllSystems(const FString& Layer);
	/** every system there is, small letters (the map's list: UWTCSite) */
	TArray<FString> Known;
	/** a visitor has its host's: one line, commas between */
	FString GetHidden() const { return FString::Join(HiddenSystems, TEXT(",")); }
	void SetHostHidden(const FString& Line) { HostHidden.Reset(); Line.ParseIntoArray(HostHidden, TEXT(",")); }
	const TArray<FString>& HiddenNow() const { return HostMask >= 0 ? HostHidden : HiddenSystems; }

	/** whether a layer's pieces are shown ("structural", "architectural", ...; the site's own export names: anything else is the structure's) */
	bool IsLayerShown(const FString& Layer) const;
	// ------------------------------------------------------------------ v2.14.10, 11: the day, the name, a host's layers
	/** how fast the day runs, 0 .. 600 (1: real time) */
	UPROPERTY(config)
	float DaySpeed;

	/** the name others see (WTCLan) */
	UPROPERTY(config)
	FString PlayerName;
	FString GetPlayerName() const { return PlayerName.IsEmpty() ? FString(TEXT("Player")) : PlayerName; }
	/** kept to letters, figures, blanks and . - ', 20 at most */
	void SetPlayerName(const FString& Name);

	/** v2.20.16: the shirt the others see one in, picked on the LAN page (nothing picked: one by the order they came in) */
	UPROPERTY(config)
	FColor ShirtColour = FColor(0, 0, 0, 0);

	/** the layers shown and the systems working as one number, for the visitors' games; a visitor's own has its host's while it is there (-1: none), and
	 *  its own again after: they are not written over */
	int32 GetMask() const;
	int32 GetHostMask() const { return HostMask; }
	void SetHostMask(int32 Mask) { HostMask = Mask; }

	/** a category's volume ("master", "interface", ...), 0 .. 1 */
	float GetVolume(const FString& Category) const;

	/** 0: no file written by these settings yet (none, or one Unreal wrote before v2.7.8): the project's defaults are set on loading; 1 once written */
	UPROPERTY(config)
	int32 WTCVersion;

private:
	bool bFirstRun = false;
	int32 HostMask = -1;
	TArray<FString> HostHidden;
	void SwitchSystem(const FString& Name, bool bOn);
	bool OwnShown(const FString& Layer) const;
	void SetViewerDefaults();
	void Clamp();
	int32* Group(const FString& Name);
	const int32* Group(const FString& Name) const { return const_cast<UWTCSettings*>(this)->Group(Name); }
	bool* Shown(const FString& Layer);
	bool* Working(const FString& System);
public:
	/** v2.15.16: a building system at work (the Options' Layers tab) */
	bool IsSystemWorking(const FString& System) const { const bool* B = const_cast<UWTCSettings*>(this)->Working(System); return B && *B; }
private:
	float* Volume(const FString& Category);
	const float* Volume(const FString& Category) const { return const_cast<UWTCSettings*>(this)->Volume(Category); }
	/** the viewer's rule (src/ui/settings.ts enforce): a system works only while its layer is shown */
	void Enforce();
};
