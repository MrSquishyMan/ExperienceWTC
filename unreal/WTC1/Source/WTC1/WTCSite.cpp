#include "WTCSite.h"

#include "WTCSettings.h"
#include "WTCWays.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/LightComponent.h"
#include "Components/LocalLightComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Curves/CurveFloat.h"
#include "Engine/DirectionalLight.h"
#include "Engine/ExponentialHeightFog.h"
#include "Engine/PostProcessVolume.h"
#include "Engine/RectLight.h"
#include "Engine/SkyLight.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "HAL/IConsoleManager.h"
#include "HAL/PlatformTime.h"
#include "Materials/MaterialInterface.h"
#include "Materials/MaterialParameterCollection.h"
#include "Materials/MaterialParameterCollectionInstance.h"
#include "SceneView.h"
#include "SceneViewExtension.h"
#include <atomic>

DEFINE_LOG_CATEGORY_STATIC(LogWTCSite, Log, All);

/** v2.7.12: reads the game view's eye adaptation as each frame is set up (the exposure it ended the frame before on, and the scene's average
 *  luminance it adapts to), for the scripts that measure the exposure (unreal/scripts/look.py); scene captures (no viewport) are left alone */
/** v2.7.12: the lit view's air and eye (see WTCSite.h), as console variables so that they can be measured at other values */
static TAutoConsoleVariable<float> CVarFogStart(TEXT("wtc.FogStartM"), 100.f,
	TEXT("metres from the eye before the morning haze (the height fog) begins (v2.7.12: Unreal lights its fog with the whole sky, unshaded, so a ")
	TEXT("closed pit glowed blue; within 100 m outdoors the haze is too thin to see)"));
static TAutoConsoleVariable<float> CVarMinEV(TEXT("wtc.ExposureMinEV100"), 0.f,
	TEXT("the darkest the eye adapts to by day, EV100 (v2.7.12: the pupil and the eye's quick adaptation; the half hour of dark adaptation is not ")
	TEXT("modelled): what is darker than this goes black; the flashlight (F) is there for it"));
static TAutoConsoleVariable<float> CVarDim(TEXT("wtc.Dimness"), 1.f,
	TEXT("a dim place is seen dim (v2.14.10): 1 as measured (Krawczyk, Myszkowski, Seidel 2005: the grey a scene's average is to be shown as, by its ")
	TEXT("luminance: 1.03 - 2 / (2 + log10(L + 1))), against daylight's; 0 none: every place brought to the same grey, as a camera does (before)"));
static TAutoConsoleVariable<float> CVarDuskEV(TEXT("wtc.DuskEV"), 0.f,
	TEXT("how many stops dimmer the view is by night than the eye's adaptation alone would make it, coming on through the dusk (v2.8.9: in dim light ")
	TEXT("things look dim, though the eye has adapted)"));
static TAutoConsoleVariable<float> CVarNightAdapt(TEXT("wtc.NightAdaptEV"), 3.f,
	TEXT("how many stops further than wtc.ExposureMinEV100 the eye adapts by night (v2.8.9: out in the dark for a while)"));
static TAutoConsoleVariable<float> CVarGlow(TEXT("wtc.Glow"), 0.07f,
	TEXT("the glow round bright light (Unreal's bloom; its own 0.675): the light the eye itself scatters is a few hundredths (v2.10.7: from a dark ")
	TEXT("basement the sunlit openings, a thousand times brighter, laid a white veil over everything)"));
static TAutoConsoleVariable<float> CVarBright(TEXT("wtc.LocalBright"), 0.5f,
	TEXT("how much of the contrast of the large bright areas is kept (Unreal's local exposure, 1 = all): the eye adapts to a bright opening and to the ")
	TEXT("dark room round it each for itself (v2.10.7)"));
static TAutoConsoleVariable<float> CVarDark(TEXT("wtc.LocalDark"), 1.f, TEXT("the same for the large dark areas (v2.14.10: all of it kept; 0.75 before, which lifted them)"));
static TAutoConsoleVariable<float> CVarEyeUp(TEXT("wtc.EyeToLight"), 3.f, TEXT("stops a second the eye adapts by, coming into the light (v2.14.10)"));
static TAutoConsoleVariable<float> CVarEyeDown(TEXT("wtc.EyeToDark"), 0.6f,
	TEXT("stops a second the eye adapts by, going into the dark (v2.14.10: some fifteen seconds from the street into a basement; Unreal's own 1)"));
static TWeakObjectPtr<UWTCSite> GSite;

class FWTCExposureWatch final : public FSceneViewExtensionBase
{
public:
	FWTCExposureWatch(const FAutoRegister& R) : FSceneViewExtensionBase(R) {}
	virtual void SetupViewFamily(FSceneViewFamily&) override {}
	virtual void SetupView(FSceneViewFamily&, FSceneView& View) override
	{
		const float E = View.GetLastEyeAdaptationExposure();
		if (E > 0.f) { Exposure = E; Luminance = View.GetLastAverageSceneLuminance(); }
	}
	virtual void BeginRenderViewFamily(FSceneViewFamily&) override {}
	std::atomic<float> Exposure{ 0.f }, Luminance{ 0.f };
protected:
	virtual bool IsActiveThisFrame_Internal(const FSceneViewExtensionContext& Context) const override { return Context.Viewport != nullptr; }
};

bool UWTCSite::ShouldCreateSubsystem(UObject* Outer) const
{
	const UWorld* W = Cast<UWorld>(Outer);
	return W && (W->WorldType == EWorldType::Game || W->WorldType == EWorldType::PIE);
}

void UWTCSite::OnWorldBeginPlay(UWorld& InWorld)
{
	Super::OnWorldBeginPlay(InWorld);
	// the pieces, by their meshes' names (<layer>__<material>__<block>)
	TMap<FString, int32> PerLayer;
	for (TActorIterator<AStaticMeshActor> It(&InWorld); It; ++It)
	{
		const UStaticMeshComponent* C = It->GetStaticMeshComponent();
		const UStaticMesh* M = C ? C->GetStaticMesh() : nullptr;
		FString Layer, Rest;
		if (!M || !M->GetName().Split(TEXT("__"), &Layer, &Rest)) continue;
		TArray<FString> Part;
		Rest.ParseIntoArray(Part, TEXT("__"));
		Pieces.Add({ *It, Layer, Part.Num() < 3 ? 0 : Part[2].EndsWith(TEXT("in")) ? 1 : Part[2].EndsWith(TEXT("base")) ? 2 : 0 });
		++PerLayer.FindOrAdd(Layer);
	}
	// v2.18.5: the systems there are, for the switches of the groups over them
	if (UWTCSettings* S = UWTCSettings::Get())
	{
		S->Known.Reset();
		for (TActorIterator<AWTCWays> It(&InWorld); It; ++It)
			for (const FString& L : It->Systems) if (FString N, P; L.Split(TEXT("|"), &N, &P)) S->Known.Add(N.ToLower());
	}
	FString Summary;
	for (const TPair<FString, int32>& P : PerLayer) Summary += FString::Printf(TEXT(" %s %d"), *P.Key, P.Value);
	UE_LOG(LogWTCSite, Display, TEXT("the site: %d pieces:%s"), Pieces.Num(), *Summary);
	Watch = FSceneViewExtensions::NewExtension<FWTCExposureWatch>();

	// the light the True-Color view turns off
	for (TActorIterator<AActor> It(&InWorld); It; ++It)
	{
		if (const ARectLight* R = Cast<ARectLight>(*It); R && R->ActorHasTag(TEXT("lamp"))) { Lamps.Add(R->GetLightComponent()); continue; }
		if (const ARectLight* X = Cast<ARectLight>(*It); X && X->ActorHasTag(TEXT("exit"))) { Exits.Add(X->GetLightComponent()); continue; }
		if (ADirectionalLight* D = Cast<ADirectionalLight>(*It)) Light.Add(D->GetLightComponent());
		else if (ASkyLight* S = Cast<ASkyLight>(*It)) Light.Add(S->GetLightComponent());
		else if (AExponentialHeightFog* F = Cast<AExponentialHeightFog>(*It)) Light.Add(F->GetComponent());
		else if (USkyAtmosphereComponent* A = It->FindComponentByClass<USkyAtmosphereComponent>()) Light.Add(A);
	}

	// v2.7.12: the lit view's eye (a post-process volume over everything, under the plain view's) and the haze's start
	{
		FActorSpawnParameters LP;
		LP.ObjectFlags |= RF_Transient;
		LitPost = InWorld.SpawnActor<APostProcessVolume>(LP);
		if (LitPost) { LitPost->bUnbound = true; LitPost->Priority = 0.f; }
	}
	GSite = this;
	static bool bHooked = false;
	if (!bHooked)
	{
		bHooked = true;
		const FConsoleVariableDelegate Again = FConsoleVariableDelegate::CreateLambda([](IConsoleVariable*) { if (UWTCSite* S = GSite.Get()) S->ApplyAirAndEye(); });
		CVarFogStart.AsVariable()->SetOnChangedCallback(Again);
		CVarMinEV.AsVariable()->SetOnChangedCallback(Again);
		CVarDuskEV.AsVariable()->SetOnChangedCallback(Again);
		CVarNightAdapt.AsVariable()->SetOnChangedCallback(Again);
		for (IConsoleVariable* V : { CVarDim.AsVariable(), CVarGlow.AsVariable(), CVarBright.AsVariable(), CVarDark.AsVariable(), CVarEyeUp.AsVariable(), CVarEyeDown.AsVariable() }) V->SetOnChangedCallback(Again);
	}
	ApplyAirAndEye();

	// the True-Color view's two materials (unreal/scripts/build_plain.py) and the post-processing that carries them, off until asked for
	UMaterialInterface* Edges = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Plain/PP_PlainEdges.PP_PlainEdges"));
	UMaterialInterface* Out = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Plain/PP_PlainOut.PP_PlainOut"));
	if (!Edges || !Out)
	{
		UE_LOG(LogWTCSite, Warning, TEXT("the True-Color view's materials are missing (python unreal/run.py plain): the view stays lit"));
		return;
	}
	FActorSpawnParameters SP;
	SP.ObjectFlags |= RF_Transient;
	PlainPost = InWorld.SpawnActor<APostProcessVolume>(SP);
	if (!PlainPost) return;
	PlainPost->bUnbound = true;
	PlainPost->bEnabled = false;
	PlainPost->Priority = 1000.f;
	FPostProcessSettings& P = PlainPost->Settings;
	P.bOverride_DynamicGlobalIlluminationMethod = true; P.DynamicGlobalIlluminationMethod = EDynamicGlobalIlluminationMethod::None;
	P.bOverride_ReflectionMethod = true; P.ReflectionMethod = EReflectionMethod::None;
	P.bOverride_AmbientOcclusionIntensity = true; P.AmbientOcclusionIntensity = 0.f;
	P.bOverride_MotionBlurAmount = true; P.MotionBlurAmount = 0.f;
	// the exposure held (no eye adaptation): the colours are shown as they are, and the scene's stored values (times the exposure) stay in
	// range from the first frame; adapting from the sunlit view's exposure took seconds, the view black meanwhile (found in v2.7.9's test)
	P.bOverride_AutoExposureMethod = true; P.AutoExposureMethod = EAutoExposureMethod::AEM_Manual;
	P.bOverride_AutoExposureBias = true; P.AutoExposureBias = 0.f;
	P.bOverride_AutoExposureApplyPhysicalCameraExposure = true; P.AutoExposureApplyPhysicalCameraExposure = false;
	P.WeightedBlendables.Array.Add(FWeightedBlendable(1.f, Edges));
	P.WeightedBlendables.Array.Add(FWeightedBlendable(1.f, Out));
}

void UWTCSite::Apply(const UWTCSettings& S)
{
	const bool bBase = S.IsLayerShown(TEXT("structural")) && S.IsLayerShown(TEXT("site")), bBoth = bBase && S.IsLayerShown(TEXT("concrete"));
	TMap<FString, bool> Seen;   // (v2.18.5: some hundred systems, thousands of pieces: each name asked once)
	auto Shown = [&S, &Seen](const FString& L) { if (const bool* B = Seen.Find(L)) return *B; return Seen.Add(L, S.IsLayerShown(L)); };
	// (what the framing covers of itself and the rest shows while any part of it is hidden)
	const bool bWhole = !S.HiddenNow().ContainsByPredicate([](const FString& X) { return X.StartsWith(TEXT("structural-")); });
	for (const FPiece& P : Pieces)
	{
		AStaticMeshActor* A = P.Actor.Get();
		if (!A) continue;
		const bool bShow = Shown(P.Layer) && (P.Inner == 0 || (P.Inner == 1 ? !bBoth || !bWhole : !bBase || !bWhole));
		if (A->IsHidden() == bShow)
		{
			A->SetActorHiddenInGame(!bShow);
			A->SetActorEnableCollision(bShow && !A->ActorHasTag(TEXT("NoStop")));   // (v2.22.9: the sprinkler heads stop nobody, also once their layer has been off and on: WTCWater)
		}
	}
	SetPlain(S.bPlainColour && PlainPost);
	SetLamps(S.IsSystemWorking(TEXT("electrical")) && S.IsSystemShown(TEXT("electrical-ta_lighting")) && !bPlainNow, S.IsLayerShown(TEXT("electrical-ta_exitsigns")) && !bPlainNow);   // (v2.18.4: the fixtures are the electrical layer's: a hidden EXIT sign throws no light)
}

void UWTCSite::SetLamps(bool bOn, bool bExits)
{
	if (bOn == bLampsNow && bExits == bExitsNow) return;
	bLampsNow = bOn; bExitsNow = bExits;
	for (const TWeakObjectPtr<USceneComponent>& L : Exits)
		if (USceneComponent* C = L.Get()) C->SetVisibility(bExits);
	for (const TWeakObjectPtr<USceneComponent>& L : Lamps)
		if (USceneComponent* C = L.Get()) C->SetVisibility(bOn);
	if (UMaterialParameterCollection* P = LoadObject<UMaterialParameterCollection>(nullptr, TEXT("/Game/Lamps/MPC_Lamps.MPC_Lamps")))
		if (UMaterialParameterCollectionInstance* I = GetWorld()->GetParameterCollectionInstance(P)) { I->SetScalarParameterValue(TEXT("On"), bOn ? 1.f : 0.f); I->SetScalarParameterValue(TEXT("Exit"), !bExits ? 0.f : bOn ? 1.f : 0.25f /* on its battery a quarter as bright: ASSUMED */); }
	UE_LOG(LogWTCSite, Display, TEXT("%d lamps %s"), Lamps.Num(), bOn ? TEXT("lit") : TEXT("out"));
}

void UWTCSite::SetPlain(bool bPlain)
{
	if (bPlain == bPlainNow) return;
	const double T = FPlatformTime::Seconds();
	bPlainNow = bPlain;
	for (const TWeakObjectPtr<USceneComponent>& L : Light)
		if (USceneComponent* C = L.Get()) C->SetVisibility(!bPlain);
	if (PlainPost) PlainPost->bEnabled = bPlain;
	if (UMaterialParameterCollection* P = LoadObject<UMaterialParameterCollection>(nullptr, TEXT("/Game/Lamps/MPC_Lamps.MPC_Lamps")))
		if (UMaterialParameterCollectionInstance* I = GetWorld()->GetParameterCollectionInstance(P)) I->SetScalarParameterValue(TEXT("Plain"), bPlain ? 1.f : 0.f);   // (v2.21.11: drops and streams in their own colour)
	LastSwap = FPlatformTime::Seconds() - T;
	UE_LOG(LogWTCSite, Display, TEXT("the %s view (%d pieces, %.1f ms)"), bPlain ? TEXT("True-Color") : TEXT("lit"), Pieces.Num(), LastSwap * 1000.0);
}

void UWTCSite::ApplyAirAndEye()
{
	for (const TWeakObjectPtr<USceneComponent>& L : Light)
		if (UExponentialHeightFogComponent* F = Cast<UExponentialHeightFogComponent>(L.Get())) F->SetStartDistance(CVarFogStart.GetValueOnGameThread() * 100.f);
	if (LitPost)
	{
		FPostProcessSettings& P = LitPost->Settings;
		P.bOverride_AutoExposureMinBrightness = true; P.AutoExposureMinBrightness = CVarMinEV.GetValueOnGameThread() - CVarNightAdapt.GetValueOnGameThread() * DuskNow;
		// (v2.19.13: never beyond what Unreal's stored light is good for: DefaultEngine.ini, r.EyeAdaptation.CachedLightingPreExposure)
		P.bOverride_AutoExposureMaxBrightness = true; P.AutoExposureMaxBrightness = 13.9f;
		static const IConsoleVariable* Bias = IConsoleManager::Get().FindConsoleVariable(TEXT("r.DefaultFeature.AutoExposure.Bias"));   // (what the day has)
		P.bOverride_AutoExposureBias = DuskNow > 0.f; P.AutoExposureBias = (Bias ? Bias->GetFloat() : 1.f) - CVarDuskEV.GetValueOnGameThread() * DuskNow;
		if (const float Dim = CVarDim.GetValueOnGameThread(); Dim != DimnessNow)
		{
			DimnessNow = Dim;
			Dimness = NewObject<UCurveFloat>(this);   // (a new one: the renderer keeps the last one's table)
			auto Grey = [](double L) { return 1.03 - 2.0 / (2.0 + FMath::LogX(10.0, L + 1.0)); };
			// (Unreal's EV100 of a picture's average: L = 0.18 x 1.2 x 2^EV; from 1,000 cd/m2 up, the open day, nothing is taken off)
			for (int32 EV = -9; EV <= 13; ++EV) Dimness->FloatCurve.AddKey(EV, static_cast<float>(FMath::Min(0.0, Dim * FMath::Log2(Grey(0.216 * FMath::Pow(2.0, EV)) / Grey(1000.0)))));
		}
		P.bOverride_AutoExposureBiasCurve = true; P.AutoExposureBiasCurve = Dimness;
		P.bOverride_BloomIntensity = true; P.BloomIntensity = CVarGlow.GetValueOnGameThread();
		P.bOverride_LensFlareIntensity = true; P.LensFlareIntensity = 0.f;   // (a camera's lens makes them, an eye does not)
		P.bOverride_LocalExposureHighlightContrastScale = true; P.LocalExposureHighlightContrastScale = FMath::Lerp(CVarBright.GetValueOnGameThread(), 1.f, DuskNow);   // (by night none: the night is dim as it is)
		P.bOverride_LocalExposureShadowContrastScale = true; P.LocalExposureShadowContrastScale = FMath::Lerp(CVarDark.GetValueOnGameThread(), 1.f, DuskNow);
		P.bOverride_BlueCorrection = DuskNow > 0.f; P.BlueCorrection = FMath::Lerp(0.6f, 1.f, DuskNow);   // (0.6: Unreal's own)
	}
	EyeSpeeds();
	UE_LOG(LogWTCSite, Verbose, TEXT("the haze from %.0f m, the eye down to EV100 %.1f"), CVarFogStart.GetValueOnGameThread(), CVarMinEV.GetValueOnGameThread());
}

void UWTCSite::EyeSpeeds()
{
	if (!LitPost) return;
	FPostProcessSettings& P = LitPost->Settings;
	// (a speed under nothing: Unreal puts the exposure where it belongs at once, also while the game is paused)
	const bool bOnce = bTurningNow || bEyeNow;
	P.bOverride_AutoExposureSpeedUp = P.bOverride_AutoExposureSpeedDown = true;
	P.AutoExposureSpeedUp = bOnce ? -1.f : CVarEyeUp.GetValueOnGameThread();
	P.AutoExposureSpeedDown = bOnce ? -1.f : CVarEyeDown.GetValueOnGameThread();
}

void UWTCSite::SeeMirrors(const FVector& Eye)
{
	// v2.21.11: near a mirror what is bright in it mirrors again (three times): chrome was black in the restrooms' mirrors.  Measured: 13.5 ms a picture, 13.7 with it.  (The lamps' light
	// reckoned at every ray's end as well, HitLighting.DirectLighting: the basins right too, but 77 ms; those need a mesh of their own instead, as the elevator's car has: v2.18.0)
	if (!bMirrorsFound)
	{
		bMirrorsFound = true;
		for (TActorIterator<AStaticMeshActor> It(GetWorld()); It; ++It) if (const UStaticMeshComponent* C = It->GetStaticMeshComponent(); C && C->GetStaticMesh() && C->GetStaticMesh()->GetName().Contains(TEXT("__mirror__"))) Mirrors.Add(C->Bounds.GetBox());
	}
	double Near = 1.e9; for (const FBox& B : Mirrors) Near = FMath::Min(Near, FMath::Sqrt(B.ComputeSquaredDistanceToPoint(Eye)));
	const bool bOn = Near < (bMirrorsNear ? 18.0 : 15.0) * 30.48; if (bOn == bMirrorsNear) return;
	bMirrorsNear = bOn;
	if (IConsoleVariable* V = IConsoleManager::Get().FindConsoleVariable(TEXT("r.Lumen.Reflections.MaxBounces"))) V->Set(bOn ? 3 : 0, ECVF_SetByCode);
}

void UWTCSite::LightAt(const FVector& P, const AActor* Without, FLinearColor (&Cube)[6]) const
{
	struct FLit { FVector To; FLinearColor Lux; float Much; }; TArray<FLit> Near;
	for (const TArray<TWeakObjectPtr<USceneComponent>>* T : { &Lamps, &Exits }) for (const TWeakObjectPtr<USceneComponent>& W : *T)
	{
		const ULocalLightComponent* L = Cast<ULocalLightComponent>(W.Get()); if (!L || !L->IsVisible() || L->Intensity <= 0.f) continue;
		const FVector To = L->GetComponentLocation() - P; const double D2 = To.SizeSquared(), R2 = FMath::Square(static_cast<double>(L->AttenuationRadius)); if (D2 >= R2 || D2 < 1.0) continue;
		const double Face = -FVector::DotProduct(To, L->GetForwardVector()) / FMath::Sqrt(D2); if (Face <= 0.0) continue;
		// (its candela toward P, over the way squared; near its end as Unreal lets it fade)
		const FLinearColor Lux = L->GetColoredLightBrightness() * static_cast<float>(Face * FMath::Square(1.0 - FMath::Square(D2 / R2)) / FMath::Max(D2, 900.0)); Near.Add({ To, Lux, Lux.GetLuminance() });
	}
	Near.Sort([](const FLit& A, const FLit& B) { return A.Much > B.Much; }); for (FLinearColor& C : Cube) C = FLinearColor::Black;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCLightAt), false, Without);
	for (int32 N = 0; N < FMath::Min(Near.Num(), 14); ++N)
	{
		const FLit& L = Near[N]; const FVector D = L.To.GetSafeNormal(); FHitResult H; if (GetWorld()->LineTraceSingleByChannel(H, P, P + L.To - D * 20.0, ECC_Visibility, Q)) continue;      // (20 cm: its own glass and reflector)
		for (int32 K = 0; K < 3; ++K) Cube[2 * K + (D[K] < 0.0 ? 1 : 0)] += L.Lux * static_cast<float>(FMath::Abs(D[K]));
	}
	// what the room's faces give back: as much again as falls on the body on the average (a small room, half of its light returned: ASSUMED)
	FLinearColor All = FLinearColor::Black; for (const FLinearColor& C : Cube) All += C * (1.f / 6.f); for (FLinearColor& C : Cube) { C += All; C.A = 1.f; }
}

void UWTCSite::SetEyeAtOnce(bool bOn)
{
	bEyeNow = bOn;
	EyeSpeeds();
}

void UWTCSite::SetTurning(bool bOn)
{
	if (!LitPost) return;
	bTurningNow = bOn;
	EyeSpeeds();
	FPostProcessSettings& P = LitPost->Settings;
	P.bOverride_LumenFinalGatherLightingUpdateSpeed = bOn;
	P.LumenFinalGatherLightingUpdateSpeed = 4.f;   // (the most it takes)
	// (on the pause menu the renderer keeps none of the light it gathers over frames, as nothing is to change: a night there kept the day's; told that
	// this view may change, it does)
	if (UWorld* W = GetWorld()) W->bIsCameraMoveableWhenPaused = bOn;
	// v2.22.9: the store of lit surfaces over four pictures at Epic (eight at High), not all in one (r.LumenScene.Lighting.ForceLightingUpdate): with 16 lamps to a tile (DefaultScalability.ini) the
	// list of shadow rays for the whole of it comes to 2^32 bytes, nought in the renderer's count, and the game ended there; it was 2 GB with 8, and is 1 GB now
	P.bOverride_LumenSceneLightingUpdateSpeed = bOn;
	P.LumenSceneLightingUpdateSpeed = 8.f;
	if (IConsoleVariable* V = IConsoleManager::Get().FindConsoleVariable(TEXT("r.Lumen.RadianceCache.ForceFullUpdate"))) V->Set(bOn ? 1 : 0, ECVF_SetByCode);
}

void UWTCSite::SetDusk(float Dusk)
{
	Dusk = FMath::Clamp(Dusk, 0.f, 1.f);
	if (Dusk == DuskNow) return;
	DuskNow = Dusk;
	ApplyAirAndEye();
}

FVector2D UWTCSite::GetExposure() const
{
	const float E = Watch ? Watch->Exposure.load() : 0.f;
	return E > 0.f ? FVector2D(FMath::Log2(1.f / E), Watch->Luminance.load()) : FVector2D::ZeroVector;
}

void UWTCSite::Deinitialize()
{
	Watch.Reset();
	Super::Deinitialize();
}

int32 UWTCSite::Count(const FString& Layer, int32 What) const
{
	int32 N = 0;
	for (const FPiece& P : Pieces)
	{
		const AStaticMeshActor* A = P.Actor.Get();
		if (!A || (!Layer.IsEmpty() && P.Layer != Layer && !P.Layer.StartsWith(Layer + (Layer.Contains(TEXT("-")) ? TEXT("_") : TEXT("-")))) || P.Inner != (What < 3 ? 0 : What < 5 ? 1 : 2)) continue;
		const bool bOk = What == 0 || What == 3 || (What == 4 && !A->IsHidden()) || What == 5 || (What == 6 && !A->IsHidden()) || (What == 1 && !A->IsHidden()) || (What == 2 && A->GetActorEnableCollision());
		if (bOk) ++N;
	}
	return N;
}
