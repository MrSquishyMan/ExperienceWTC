#include "WTCSettings.h"

#include "Engine/Engine.h"
#include "Scalability.h"
#include "UnrealEngine.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCSettings, Log, All);

namespace
{
	// the viewer's defaults (src/ui/settings.ts) and ranges (src/ui/menu.ts controls())
	constexpr float FOV = 62.f, FOV_MIN = 45.f, FOV_MAX = 95.f;
	constexpr float BOB = 0.5f, WALK = 5.3f, WALK_MIN = 2.3f, WALK_MAX = 8.8f;
	constexpr float SENS = 1.f, SENS_MIN = 0.2f, SENS_MAX = 3.f;
	// the rendering standard (docs/rendering_standard.md §8): limits of 30, 60, 120 or none, 60 by default
	constexpr float FPS = 60.f;
	// the window the game has opened in since v2.7.4; fullscreen is borderless, at the screen's own resolution
	const FIntPoint WINDOW(1600, 900);
	constexpr int32 EPIC = 3;
	constexpr float VOLUME = 0.8f;
	// v2.7.9: the layers and the systems (src/world/layers.ts); v2.18.0: every layer has its own switch, the ground, the framing and the elevators too, and a system's layer has its name
	const TCHAR* const LAYERS[] = { TEXT("site"), TEXT("structural"), TEXT("elevators"), TEXT("concrete"), TEXT("architectural"), TEXT("mechanical"), TEXT("plumbing"), TEXT("electrical"), TEXT("firealarm") };
	const TCHAR* const SYSTEMS[] = { TEXT("elevators"), TEXT("mechanical"), TEXT("plumbing"), TEXT("electrical"), TEXT("firealarm") };
}

UWTCSettings::UWTCSettings(const FObjectInitializer& ObjectInitializer)
	: Super(ObjectInitializer)
{
	SetViewerDefaults();
	WTCVersion = 0;
}

UWTCSettings* UWTCSettings::Get()
{
	return GEngine ? Cast<UWTCSettings>(GEngine->GetGameUserSettings()) : nullptr;
}

const UWTCSettings& UWTCSettings::Read()
{
	const UWTCSettings* S = Get();
	return S ? *S : *GetDefault<UWTCSettings>();
}

float UWTCSettings::HorizontalFov(float VerticalDeg)
{
	return FMath::RadiansToDegrees(2.f * FMath::Atan(FMath::Tan(FMath::DegreesToRadians(VerticalDeg) / 2.f) * 16.f / 9.f));
}

float UWTCSettings::PresetResolution(int32 Level)
{
	static const float R[4] = { 50.f, 71.f, 87.f, 100.f };
	return R[FMath::Clamp(Level, 0, 3)];
}

void UWTCSettings::SetViewerDefaults()
{
	FieldOfView = FOV; ViewBob = BOB; bShowInfo = true; WalkSpeed = WALK; MouseSensitivity = SENS; bInvertLook = false;
	bPlainColour = false;
	DaySpeed = 1.f;
	bShowSite = bShowFraming = bShowElevators = bShowConcrete = bShowArchitectural = bShowMechanical = bShowPlumbing = bShowElectrical = bShowFireAlarm = true;
	HiddenSystems.Reset();
	bWorkElevators = bWorkMechanical = bWorkPlumbing = bWorkElectrical = bWorkFireAlarm = true;
	VolumeMaster = VolumeInterface = VolumePlayer = VolumeEnvironment = VolumeBuilding = VolumeExperience = VOLUME;
}

void UWTCSettings::SetToDefaults()
{
	Super::SetToDefaults();
	ResolutionSizeX = LastUserConfirmedResolutionSizeX = WINDOW.X;
	ResolutionSizeY = LastUserConfirmedResolutionSizeY = WINDOW.Y;
	FullscreenMode = LastConfirmedFullscreenMode = EWindowMode::Windowed;
	FrameRateLimit = FPS;
	bUseVSync = false;
	ScalabilityQuality.SetFromSingleQualityLevel(EPIC);   // what the benchmark has measured since v2.7.4, at all the pixels
	SetViewerDefaults();
	// (not WTCVersion: the engine calls this on creating the settings, before loading them; the version is set as they are written)
}

void UWTCSettings::SaveSettings()
{
	WTCVersion = 1;
	Super::SaveSettings();
}

void UWTCSettings::LoadSettings(bool bForceReload)
{
	Super::LoadSettings(bForceReload);
	UE_LOG(LogWTCSettings, Display, TEXT("loaded (%s): WTCVersion %d, first run %d, preset %.0f at %.0f%%, %.0f fps"), *GGameUserSettingsIni, WTCVersion, bFirstRun ? 1 : 0,
		GetOption(TEXT("preset")), ScalabilityQuality.ResolutionQuality, FrameRateLimit);
	if (WTCVersion < 1)
	{
		// no file yet, or one Unreal wrote before these settings (Epic at the "project default" resolution): the project's defaults,
		// applied once the game has started (OnGameStarted: the engine has set the scalability levels it read itself before this).
		// The engine loads the settings twice on starting (on creating them, then in its Init), and each load takes the scalability
		// levels the engine has: until they are written (WTCVersion 1), each load sets the defaults again.
		SetToDefaults();
		bFirstRun = true;
	}
	Clamp();
}

void UWTCSettings::OnGameStarted()
{
	UE_LOG(LogWTCSettings, Display, TEXT("game started: first run %d, preset %.0f at %.0f%%"), bFirstRun ? 1 : 0, GetOption(TEXT("preset")), ScalabilityQuality.ResolutionQuality);
	if (!bFirstRun) return;
	bFirstRun = false;
	ApplyNonResolutionSettings();
	SaveSettings();
}

void UWTCSettings::Clamp()
{
	FieldOfView = FMath::Clamp(FieldOfView, FOV_MIN, FOV_MAX);
	ViewBob = FMath::Clamp(ViewBob, 0.f, 1.f);
	WalkSpeed = FMath::Clamp(WalkSpeed, WALK_MIN, WALK_MAX);
	MouseSensitivity = FMath::Clamp(MouseSensitivity, SENS_MIN, SENS_MAX);
	DaySpeed = FMath::Clamp(DaySpeed, 0.f, 600.f);
	for (const TCHAR* C : { TEXT("master"), TEXT("interface"), TEXT("player"), TEXT("environment"), TEXT("building"), TEXT("experience") })
		if (float* V = Volume(C)) *V = FMath::Clamp(*V, 0.f, 1.f);
	Enforce();
}

bool* UWTCSettings::Shown(const FString& Layer)
{
	if (Layer == TEXT("site")) return &bShowSite;
	if (Layer == TEXT("structural")) return &bShowFraming;
	if (Layer == TEXT("elevators")) return &bShowElevators;
	if (Layer == TEXT("concrete")) return &bShowConcrete;
	if (Layer == TEXT("architectural")) return &bShowArchitectural;
	if (Layer == TEXT("mechanical")) return &bShowMechanical;
	if (Layer == TEXT("plumbing")) return &bShowPlumbing;
	if (Layer == TEXT("electrical")) return &bShowElectrical;
	if (Layer == TEXT("firealarm")) return &bShowFireAlarm;
	return nullptr;
}

bool* UWTCSettings::Working(const FString& System)
{
	if (System == TEXT("elevators")) return &bWorkElevators;
	if (System == TEXT("mechanical")) return &bWorkMechanical;
	if (System == TEXT("plumbing")) return &bWorkPlumbing;
	if (System == TEXT("electrical")) return &bWorkElectrical;
	if (System == TEXT("firealarm")) return &bWorkFireAlarm;
	return nullptr;
}

float* UWTCSettings::Volume(const FString& Category)
{
	if (Category == TEXT("master")) return &VolumeMaster;
	if (Category == TEXT("interface")) return &VolumeInterface;
	if (Category == TEXT("player")) return &VolumePlayer;
	if (Category == TEXT("environment")) return &VolumeEnvironment;
	if (Category == TEXT("building")) return &VolumeBuilding;
	if (Category == TEXT("experience")) return &VolumeExperience;
	return nullptr;
}

void UWTCSettings::Enforce()
{
	for (const TCHAR* Sys : { TEXT("elevators"), TEXT("mechanical"), TEXT("plumbing"), TEXT("electrical"), TEXT("firealarm") })
		if (!OwnShown(Sys)) *Working(Sys) = false;
}

void UWTCSettings::SetPlayerName(const FString& Name)
{
	FString N;
	for (const TCHAR C : Name) if (FChar::IsAlnum(C) || C == TEXT(' ') || C == TEXT('.') || C == TEXT('-') || C == TEXT('\'')) N.AppendChar(C);
	PlayerName = N.TrimStartAndEnd().Left(20);
}

int32 UWTCSettings::GetMask() const
{
	int32 M = 0;
	for (int32 I = 0; I < UE_ARRAY_COUNT(LAYERS); ++I) if (IsLayerShown(LAYERS[I])) M |= 1 << I;
	for (int32 I = 0; I < UE_ARRAY_COUNT(SYSTEMS); ++I) if (GetOption(FString(TEXT("work.")) + SYSTEMS[I]) > 0.5f) M |= 1 << (16 + I);
	return M;
}

bool UWTCSettings::IsSystemShown(const FString& InName) const
{
	const TArray<FString>& H = HiddenNow();
	if (H.IsEmpty()) return true;
	const FString N = InName.ToLower();
	for (const FString& X : H) if (N == X || (N.StartsWith(X) && N[X.Len()] == TEXT('_'))) return false;
	return true;
}

void UWTCSettings::ShowAllSystems(const FString& Layer)
{
	const FString L = Layer.ToLower() + TEXT("-");
	HiddenSystems.RemoveAll([&L](const FString& X) { return X.StartsWith(L); });
	SaveSettings();
}

bool UWTCSettings::IsAnyShown(const FString& InName) const
{
	// a switch says what is seen: a system's own, or for a group whether anything under it is
	const FString N = InName.ToLower(); bool bGroup = false;
	for (const FString& K : Known) if (K.StartsWith(N + TEXT("_"))) { bGroup = true; if (IsLayerShown(K)) return true; }
	return !bGroup && IsLayerShown(N);
}

void UWTCSettings::SwitchSystem(const FString& N, bool bOn)
{
	FString Layer, Rest; bool* B = N.Split(TEXT("-"), &Layer, &Rest) ? Shown(Layer) : nullptr;
	if (!B) return;
	const FString Under = N + TEXT("_");
	if (!bOn)
	{
		HiddenSystems.RemoveAll([&Under](const FString& X) { return X.StartsWith(Under); });
		HiddenSystems.AddUnique(N);
		return;
	}
	// on again out of a group (or a layer) that is off: that is on too, and all else under it stays off, each by its own switch
	auto Over = [&N](const FString& X) { return N.StartsWith(X + TEXT("_")); };
	const bool bLayerOff = !*B;
	TArray<FString> Off;
	for (const FString& K : Known)
		if (K.StartsWith(Layer + TEXT("-")) && K != N && !K.StartsWith(Under) && (bLayerOff || !IsSystemShown(K))) Off.Add(K);
	HiddenSystems.RemoveAll([&](const FString& X) { return X == N || X.StartsWith(Under) || Over(X) || (bLayerOff && X.StartsWith(Layer + TEXT("-"))); });
	for (const FString& K : Off) if (IsSystemShown(K)) HiddenSystems.AddUnique(K);
	*B = true;
}

bool UWTCSettings::IsLayerShown(const FString& Layer) const
{
	if (FString Base, Rest; Layer.Split(TEXT("-"), &Base, &Rest)) return IsLayerShown(Base) && IsSystemShown(Layer);   // v2.18.5: a system under a layer
	if (HostMask >= 0)
		for (int32 I = 0; I < UE_ARRAY_COUNT(LAYERS); ++I) if (Layer == LAYERS[I]) return (HostMask >> I & 1) != 0;
	return OwnShown(Layer);
}

bool UWTCSettings::OwnShown(const FString& Layer) const
{
	const bool* B = const_cast<UWTCSettings*>(this)->Shown(Layer);
	return !B || *B;
}

float UWTCSettings::GetVolume(const FString& Category) const
{
	const float* V = Volume(Category);
	return V ? *V : 0.f;
}

int32* UWTCSettings::Group(const FString& Name)
{
	Scalability::FQualityLevels& Q = ScalabilityQuality;
	if (Name == TEXT("gi")) return &Q.GlobalIlluminationQuality;
	if (Name == TEXT("reflections")) return &Q.ReflectionQuality;
	if (Name == TEXT("shadows")) return &Q.ShadowQuality;
	if (Name == TEXT("textures")) return &Q.TextureQuality;
	if (Name == TEXT("distance")) return &Q.ViewDistanceQuality;
	if (Name == TEXT("aa")) return &Q.AntiAliasingQuality;
	if (Name == TEXT("effects")) return &Q.EffectsQuality;
	if (Name == TEXT("post")) return &Q.PostProcessQuality;
	return nullptr;
}

float UWTCSettings::GetOption(const FString& InName) const
{
	const FString Name = InName.ToLower();
	if (Name == TEXT("fps")) return bUseVSync ? -1.f : FrameRateLimit;
	if (Name == TEXT("display")) return GSystemResolution.WindowMode == EWindowMode::Windowed ? 0.f : 1.f;   // the window as it is now
	if (Name == TEXT("fov")) return FieldOfView;
	if (Name == TEXT("bob")) return ViewBob;
	if (Name == TEXT("info")) return bShowInfo ? 1.f : 0.f;
	if (Name == TEXT("water3d")) return bWater3D ? 1.f : 0.f;
	if (Name == TEXT("visitkeys")) return bVisitorKeys ? 1.f : 0.f;
	if (Name == TEXT("visitgod")) return bVisitorGod ? 1.f : 0.f;
	if (Name == TEXT("walk")) return WalkSpeed;
	if (Name == TEXT("sensitivity")) return MouseSensitivity;
	if (Name == TEXT("invert")) return bInvertLook ? 1.f : 0.f;
	if (Name == TEXT("resolution")) return ScalabilityQuality.ResolutionQuality;
	if (Name == TEXT("view")) return bPlainColour ? 1.f : 0.f;
	if (Name == TEXT("show.master")) return 1.f;   // (locked on)
	if (Name.StartsWith(TEXT("show.")) && Name.Contains(TEXT("-"))) return IsAnyShown(Name.Mid(5)) ? 1.f : 0.f;
	if (Name.StartsWith(TEXT("show."))) { const FString L = Name.Mid(5); return const_cast<UWTCSettings*>(this)->Shown(L) ? (IsLayerShown(L) ? 1.f : 0.f) : -2.f; }
	if (Name == TEXT("day")) return DaySpeed;
	if (HostMask >= 0)
		for (int32 I = 0; I < UE_ARRAY_COUNT(SYSTEMS); ++I) if (Name == FString(TEXT("work.")) + SYSTEMS[I]) return (HostMask >> (16 + I) & 1) ? 1.f : 0.f;
	if (Name.StartsWith(TEXT("work."))) { const bool* W = const_cast<UWTCSettings*>(this)->Working(Name.Mid(5)); return W ? (*W ? 1.f : 0.f) : -2.f; }
	if (Name.StartsWith(TEXT("vol."))) { const float* V = Volume(Name.Mid(4)); return V ? *V : -2.f; }
	if (Name == TEXT("preset"))
	{
		// a preset while every group shown in the panel is at one level and the resolution is that level's (else custom, -1)
		const Scalability::FQualityLevels& Q = ScalabilityQuality;
		const int32 L = Q.GlobalIlluminationQuality;
		const bool bSame = Q.ReflectionQuality == L && Q.ShadowQuality == L && Q.TextureQuality == L && Q.ViewDistanceQuality == L
			&& Q.AntiAliasingQuality == L && Q.EffectsQuality == L && Q.PostProcessQuality == L;
		return bSame && L >= 0 && L <= 3 && FMath::IsNearlyEqual(Q.ResolutionQuality, PresetResolution(L), 0.5f) ? static_cast<float>(L) : -1.f;
	}
	if (const int32* G = Group(Name)) return static_cast<float>(*G);
	return -2.f;
}

bool UWTCSettings::SetOption(const FString& InName, float Value, bool bSave)
{
	const FString Name = InName.ToLower();
	enum class EApply : uint8 { Nothing, Rendering, Window } Apply = EApply::Nothing;
	if (Name == TEXT("fps"))
	{
		// -1: the display's own rate (vertical sync, no limit); 0: no limit; else frames a second at most
		bUseVSync = Value < 0.f;
		FrameRateLimit = Value > 0.f ? FMath::Clamp(Value, 10.f, 1000.f) : 0.f;
		Apply = EApply::Rendering;
	}
	else if (Name == TEXT("display"))
	{
		const bool bFull = Value >= 0.5f;
		SetFullscreenMode(bFull ? EWindowMode::WindowedFullscreen : EWindowMode::Windowed);
		SetScreenResolution(bFull ? GetDesktopResolution() : WINDOW);
		Apply = EApply::Window;
	}
	else if (Name == TEXT("fov")) FieldOfView = Value;
	else if (Name == TEXT("day")) DaySpeed = Value;
	else if (HostMask >= 0 && (Name.StartsWith(TEXT("show.")) || Name.StartsWith(TEXT("work.")))) return false;   // (a visitor's are the host's)
	else if (Name == TEXT("bob")) ViewBob = Value;
	else if (Name == TEXT("info")) bShowInfo = Value >= 0.5f;
	else if (Name == TEXT("water3d")) bWater3D = Value >= 0.5f;
	else if (Name == TEXT("visitkeys")) bVisitorKeys = Value >= 0.5f;
	else if (Name == TEXT("visitgod")) bVisitorGod = Value >= 0.5f;
	else if (Name == TEXT("walk")) WalkSpeed = Value;
	else if (Name == TEXT("sensitivity")) MouseSensitivity = Value;
	else if (Name == TEXT("invert")) bInvertLook = Value >= 0.5f;
	else if (Name == TEXT("preset"))
	{
		if (Value < 0.f) return true;   // "custom" is a state, not a choice
		SetOverallScalabilityLevel(FMath::Clamp(FMath::RoundToInt(Value), 0, 3));
		Apply = EApply::Rendering;
	}
	else if (Name == TEXT("resolution")) { SetResolutionScaleValueEx(FMath::Clamp(Value, 25.f, 100.f)); Apply = EApply::Rendering; }
	else if (Name == TEXT("view")) bPlainColour = Value >= 0.5f;
	else if (Name.StartsWith(TEXT("show.")))
	{
		// hiding a layer switches its systems off (Enforce, in Clamp below)
		const FString L = Name.Mid(5);
		if (FString Base, Rest; L.Split(TEXT("-"), &Base, &Rest))   // v2.18.5
		{
			if (!Shown(Base)) return false;
			SwitchSystem(L, Value >= 0.5f);
			if (bSave) SaveSettings();
			return true;
		}
		bool* B = Shown(L); if (!B) return false;
		if (!*B && Value >= 0.5f) HiddenSystems.RemoveAll([&L](const FString& X) { return X.StartsWith(L + TEXT("-")); });   // (a layer switched on again: all of it)
		*B = Value >= 0.5f;
	}
	else if (Name.StartsWith(TEXT("work.")))
	{
		// a system switched on shows its layer
		const FString Sys = Name.Mid(5);
		bool* W = Working(Sys); if (!W) return false;
		*W = Value >= 0.5f;
		if (*W) if (bool* B = Shown(Sys)) *B = true;
	}
	else if (Name.StartsWith(TEXT("vol."))) { float* V = Volume(Name.Mid(4)); if (!V) return false; *V = Value; }
	else if (int32* G = Group(Name)) { *G = FMath::Clamp(FMath::RoundToInt(Value), 0, 3); Apply = EApply::Rendering; }
	else return false;

	Clamp();
	if (Apply == EApply::Rendering) ApplyNonResolutionSettings();
	if (Apply == EApply::Window) ApplyResolutionSettings(false);
	if (bSave) SaveSettings();
	return true;
}

void UWTCSettings::ResetOptions()
{
	const int32 KeepMode = FullscreenMode; const uint32 KeepX = ResolutionSizeX, KeepY = ResolutionSizeY;
	SetToDefaults();
	FullscreenMode = KeepMode; ResolutionSizeX = KeepX; ResolutionSizeY = KeepY;
	ApplyNonResolutionSettings();
	SaveSettings();
}
