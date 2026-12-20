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
	if (Name == TEXT("walk")) return WalkSpeed;
	if (Name == TEXT("sensitivity")) return MouseSensitivity;
	if (Name == TEXT("invert")) return bInvertLook ? 1.f : 0.f;
	if (Name == TEXT("resolution")) return ScalabilityQuality.ResolutionQuality;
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
	else if (Name == TEXT("bob")) ViewBob = Value;
	else if (Name == TEXT("info")) bShowInfo = Value >= 0.5f;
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
