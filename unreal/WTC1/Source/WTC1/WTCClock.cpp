#include "WTCClock.h"

#include "WTCSite.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Engine/DirectionalLight.h"
#include "Engine/ExponentialHeightFog.h"
#include "Engine/SkyLight.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "HAL/IConsoleManager.h"
#include "HAL/PlatformTime.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCClock, Log, All);

/** the night, as console variables so that it can be measured at other values */
static TAutoConsoleVariable<float> CVarGlow(TEXT("wtc.NightGlow"), 0.06f,
	TEXT("the luminance of the city's glow at the horizon by night, cd/m2; overhead a third of it (v2.8.9, ASSUMED: Manhattan's night sky measures ")
	TEXT("about 17 - 17.7 magnitudes a square second of arc overhead, 0.009 - 0.017 cd/m2)"));
static TAutoConsoleVariable<float> CVarCity(TEXT("wtc.NightCity"), 8.f,
	TEXT("the light on the site by night, times that of the glow in the sky alone (v2.8.9, ASSUMED: the streets and windows around the site, which are ")
	TEXT("not built, light it too)"));
static TWeakObjectPtr<UWTCClock> GClock;

namespace
{
	// src/world/sky.ts SITE
	constexpr double LAT = 40.7115, LON = -74.0134;
	constexpr double PLAN_NORTH = 29.0;            // plan north's bearing (ASSUMED there: the Manhattan grid)
	constexpr double TURBIDITY = 2.0;
	constexpr double JD_DAY = 2452163.5;           // 11 September 2001, 0:00 UTC
	constexpr double EDT = 4.0 * 3600.0;           // UTC is four hours ahead
	constexpr double DISC = 0.267;                 // the sun's half width, degrees

	/** NOAA's solar position (src/world/sky.ts solarPosition, line for line): degrees clockwise from true north, degrees up, refraction included */
	FVector2D SolarPosition(double Seconds)
	{
		const double Utc = Seconds + EDT, R = UE_DOUBLE_PI / 180.0;
		const double Jd = JD_DAY + Utc / 86400.0, T = (Jd - 2451545.0) / 36525.0;
		const double L0 = FMath::Fmod(280.46646 + T * (36000.76983 + T * 0.0003032), 360.0);
		const double M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
		const double E = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
		const double C = FMath::Sin(M * R) * (1.914602 - T * (0.004817 + 0.000014 * T)) + FMath::Sin(2.0 * M * R) * (0.019993 - 0.000101 * T) + FMath::Sin(3.0 * M * R) * 0.000289;
		const double Omega = 125.04 - 1934.136 * T, Lambda = L0 + C - 0.00569 - 0.00478 * FMath::Sin(Omega * R);
		const double Eps0 = 23.0 + (26.0 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60.0) / 60.0, Eps = Eps0 + 0.00256 * FMath::Cos(Omega * R);
		const double Decl = FMath::Asin(FMath::Sin(Eps * R) * FMath::Sin(Lambda * R)) / R;
		const double Y = FMath::Square(FMath::Tan(Eps / 2.0 * R));
		const double Eqt = 4.0 / R * (Y * FMath::Sin(2.0 * L0 * R) - 2.0 * E * FMath::Sin(M * R) + 4.0 * E * Y * FMath::Sin(M * R) * FMath::Cos(2.0 * L0 * R)
			- 0.5 * Y * Y * FMath::Sin(4.0 * L0 * R) - 1.25 * E * E * FMath::Sin(2.0 * M * R));
		double Tst = FMath::Fmod(FMath::Fmod(Utc / 60.0, 1440.0) + Eqt + 4.0 * LON, 1440.0);
		if (Tst < 0.0) Tst += 1440.0;
		double Ha = Tst / 4.0 - 180.0;
		if (Ha < -180.0) Ha += 360.0;
		const double Zen = FMath::Acos(FMath::Sin(LAT * R) * FMath::Sin(Decl * R) + FMath::Cos(LAT * R) * FMath::Cos(Decl * R) * FMath::Cos(Ha * R)) / R;
		double Az = FMath::Acos(FMath::Clamp((FMath::Sin(LAT * R) * FMath::Cos(Zen * R) - FMath::Sin(Decl * R)) / (FMath::Cos(LAT * R) * FMath::Sin(Zen * R)), -1.0, 1.0)) / R;
		Az = Ha > 0.0 ? FMath::Fmod(Az + 180.0, 360.0) : FMath::Fmod(540.0 - Az, 360.0);
		double El = 90.0 - Zen;
		const double Te = FMath::Tan(El * R);
		const double Refr = El > 85.0 ? 0.0 : El > 5.0 ? 58.1 / Te - 0.07 / (Te * Te * Te) + 0.000086 / FMath::Pow(Te, 5.0)
			: El > -0.575 ? 1735.0 + El * (-518.2 + El * (103.4 + El * (-12.79 + El * 0.711))) : -20.774 / Te;
		El += Refr / 3600.0;
		return FVector2D(Az, El);
	}

	/** toward it, in Unreal's axes (X the model's x, Y its z, Z its y: src/world/sky.ts bearingToModel) */
	FVector Toward(const FVector2D& S)
	{
		const double Phi = FMath::DegreesToRadians(S.X - PLAN_NORTH), El = FMath::DegreesToRadians(S.Y);
		return FVector(FMath::Sin(Phi) * FMath::Cos(El), -FMath::Cos(Phi) * FMath::Cos(El), FMath::Sin(El));
	}

	// the sun outside the air (Unreal's sky atmosphere takes the light so, and dims and reddens it by the sun's height): 127,500 lux, 5,800 K
	// (src/world/sky.ts makeSky; src/core/math.ts cctRGB)
	constexpr float SUN_LUX = 127500.f;
	const FColor SUN_COLOUR(255, 243, 234);
}

bool UWTCClock::ShouldCreateSubsystem(UObject* Outer) const
{
	const UWorld* W = Cast<UWorld>(Outer);
	return W && (W->WorldType == EWorldType::Game || W->WorldType == EWorldType::PIE);
}

void UWTCClock::OnWorldBeginPlay(UWorld& InWorld)
{
	Super::OnWorldBeginPlay(InWorld);
	for (TActorIterator<ADirectionalLight> It(&InWorld); It; ++It) { Light = Cast<UDirectionalLightComponent>(It->GetLightComponent()); break; }
	for (TActorIterator<AExponentialHeightFog> It(&InWorld); It; ++It) { Fog = It->GetComponent(); break; }
	for (TActorIterator<ASkyLight> It(&InWorld); It; ++It) { Sky = It->GetLightComponent(); break; }
	if (UDirectionalLightComponent* L = Light.Get())
	{
		UE_LOG(LogWTCClock, Display, TEXT("the level's sun: %.0f lux, colour %s, toward %s; the clock's toward %s"), L->Intensity, *L->LightColor.ToString(), *(-L->GetForwardVector()).ToString(),
			*Toward(SolarPosition(Now)).ToString());
		L->SetIntensity(SUN_LUX); L->SetLightColor(FLinearColor::FromSRGBColor(SUN_COLOUR));
	}
	// the ozone, which makes the dusk blue: its absorption (Chappuis, strongest at 602 nm) at the screen's own red, green and blue (612, 549, 464 nm:
	// 4.5, 3.3, 0.35 x 10^-21 cm2), the amount Unreal's own (320 Dobson units); Unreal's takes the red at 680 nm, a third of it, and its dusk is violet
	for (TActorIterator<AActor> It(&InWorld); It; ++It)
		if (USkyAtmosphereComponent* A = It->FindComponentByClass<USkyAtmosphereComponent>()) { A->SetOtherAbsorptionScale(0.00256f); A->SetOtherAbsorption(FLinearColor(1.f, 0.735f, 0.078f)); break; }
	Refresh();
	GClock = this;
	static bool bHooked = false;
	if (!bHooked)
	{
		bHooked = true;
		const FConsoleVariableDelegate Again = FConsoleVariableDelegate::CreateLambda([](IConsoleVariable*) { if (UWTCClock* C = GClock.Get()) C->Refresh(); });
		CVarGlow.AsVariable()->SetOnChangedCallback(Again);
		CVarCity.AsVariable()->SetOnChangedCallback(Again);
	}
	UE_LOG(LogWTCClock, Display, TEXT("the clock at %s: the sun's bearing %.2f, height %.2f"), *GetText(), Sun.X, Sun.Y);
}

void UWTCClock::SetTime(int32 Seconds)
{
	int32 T = FMath::RoundToInt(static_cast<float>(Seconds) / STEP) * STEP % DAY;
	if (T < 0) T += DAY;
	if (T == Now) return;
	Now = T;
	Refresh();
}

void UWTCClock::Advance(double Seconds)
{
	if (bHold || Seconds == 0.0) return;
	SetExact(Now + Seconds, false);
}

void UWTCClock::SetExact(double Seconds, bool bJump)
{
	double T = FMath::Fmod(Seconds, static_cast<double>(DAY));
	if (T < 0.0) T += DAY;
	Now = T;
	if (bJump) { Refresh(); return; }
	Sun = SolarPosition(Now);
	// (a fiftieth of a degree: some five seconds of the day.  Each change has every shadow of the sun drawn anew; under it none is seen to move)
	if (FMath::Abs(Sun.Y - Lit.Y) + FMath::Abs(FRotator::NormalizeAxis(Sun.X - Lit.X)) * FMath::Cos(FMath::DegreesToRadians(Sun.Y)) >= 0.02) Shine(false);
}

void UWTCClock::EyeAtOnce()
{
	EyeAt = FPlatformTime::Seconds();
	if (UWTCSite* S = GetWorld()->GetSubsystem<UWTCSite>()) S->SetEyeAtOnce(true);
}

void UWTCClock::Refresh()
{
	Sun = SolarPosition(Now);
	Shine();
	ChangedAt = FPlatformTime::Seconds();
}

void UWTCClock::Shine(bool bTurned)
{
	Lit = Sun;
	const double H = Sun.Y;
	if (UDirectionalLightComponent* L = Light.Get())
	{
		L->SetWorldRotation((-Toward(Sun)).Rotation());
		// the disc going under the horizon: its light on the site with it; under it the sun lights the air alone (the dusk), and no shadows are drawn
		const float Shown = static_cast<float>(FMath::SmoothStep(-DISC, DISC, H));
		L->SetDiffuseScale(Shown);
		L->SetSpecularScale(Shown);
		const bool bUp = H > -DISC;
		if (L->LightingChannels.bChannel0 != bUp)
		{
			L->SetLightingChannels(bUp, false, false);
			L->SetCastShadows(bUp);
		}
	}
	// the city's glow, coming on through the dusk (4 to 10 degrees under the horizon: by then the sky's own light has sunk to the glow's)
	const float On = static_cast<float>(FMath::SmoothStep(4.0, 10.0, -H));
	if (USkyLightComponent* S = Sky.Get()) S->SetIntensity(FMath::Lerp(1.f, CVarCity.GetValueOnGameThread(), On));
	if (UExponentialHeightFogComponent* F = Fog.Get())
	{
		// (the layer's density halves every 10 km up, as the air's about does; 1 - 2^(-density / falloff / sin(height)) of the glow is seen: a third of
		// it overhead, all at the horizon; 1% over 300 m, so the towers are not veiled)
		F->SetSecondFogHeightFalloff(0.001f);
		F->SetSecondFogDensity(0.0006f * On);
		F->SetFogInscatteringColor(FLinearColor(1.f, 0.83f, 0.66f) * CVarGlow.GetValueOnGameThread() * On);   // (sodium lamps' light, whitened by the air)
	}
	if (UWTCSite* S = GetWorld()->GetSubsystem<UWTCSite>()) { S->SetDusk(static_cast<float>(FMath::SmoothStep(0.0, 8.0, -H))); if (bTurned) S->SetTurning(true); }
}

void UWTCClock::Tick(float DeltaTime)
{
	if (EyeAt >= 0.0 && FPlatformTime::Seconds() - EyeAt > 1.5)
	{
		EyeAt = -1.0;
		if (UWTCSite* S = GetWorld()->GetSubsystem<UWTCSite>()) S->SetEyeAtOnce(false);
	}
	// three seconds after the last turn the bounced light has settled; it and the eye go at their own pace again
	if (ChangedAt < 0.0 || FPlatformTime::Seconds() - ChangedAt < 3.0) return;
	ChangedAt = -1.0;
	if (UWTCSite* S = GetWorld()->GetSubsystem<UWTCSite>()) S->SetTurning(false);
}

FString UWTCClock::GetText() const
{
	const int32 T = GetTime(), H = T / 3600;
	return FString::Printf(TEXT("%d:%02d:%02d %s"), H % 12 == 0 ? 12 : H % 12, T / 60 % 60, T % 60, H < 12 ? TEXT("AM") : TEXT("PM"));
}
