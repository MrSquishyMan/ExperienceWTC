#include "WTCSite.h"

#include "WTCSettings.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/LightComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/DirectionalLight.h"
#include "Engine/ExponentialHeightFog.h"
#include "Engine/PostProcessVolume.h"
#include "Engine/SkyLight.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "HAL/IConsoleManager.h"
#include "HAL/PlatformTime.h"
#include "Materials/MaterialInterface.h"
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
	TEXT("the darkest the eye adapts to, EV100 (v2.7.12: the pupil and the eye's quick adaptation, seconds; the dark adaptation of minutes is not ")
	TEXT("modelled): a space darker than this is seen dark"));
static TAutoConsoleVariable<float> CVarDuskEV(TEXT("wtc.DuskEV"), 1.5f,
	TEXT("how many stops dimmer the view is by night than the eye's adaptation alone would make it, coming on through the dusk (v2.8.9: in dim light ")
	TEXT("things look dim, though the eye has adapted)"));
static TAutoConsoleVariable<float> CVarNightAdapt(TEXT("wtc.NightAdaptEV"), 1.5f,
	TEXT("how many stops further than wtc.ExposureMinEV100 the eye adapts by night (v2.8.9: out in the dark for a while)"));
static TAutoConsoleVariable<float> CVarGlow(TEXT("wtc.Glow"), 0.07f,
	TEXT("the glow round bright light (Unreal's bloom; its own 0.675): the light the eye itself scatters is a few hundredths (v2.10.7: from a dark ")
	TEXT("basement the sunlit openings, a thousand times brighter, laid a white veil over everything)"));
static TAutoConsoleVariable<float> CVarBright(TEXT("wtc.LocalBright"), 0.5f,
	TEXT("how much of the contrast of the large bright areas is kept (Unreal's local exposure, 1 = all): the eye adapts to a bright opening and to the ")
	TEXT("dark room round it each for itself (v2.10.7)"));
static TAutoConsoleVariable<float> CVarDark(TEXT("wtc.LocalDark"), 0.75f, TEXT("the same for the large dark areas"));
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
		Pieces.Add({ *It, Layer });
		++PerLayer.FindOrAdd(Layer);
	}
	FString Summary;
	for (const TPair<FString, int32>& P : PerLayer) Summary += FString::Printf(TEXT(" %s %d"), *P.Key, P.Value);
	UE_LOG(LogWTCSite, Display, TEXT("the site: %d pieces:%s"), Pieces.Num(), *Summary);
	Watch = FSceneViewExtensions::NewExtension<FWTCExposureWatch>();

	// the light the plain-colour view turns off
	for (TActorIterator<AActor> It(&InWorld); It; ++It)
	{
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
		for (IConsoleVariable* V : { CVarGlow.AsVariable(), CVarBright.AsVariable(), CVarDark.AsVariable() }) V->SetOnChangedCallback(Again);
	}
	ApplyAirAndEye();

	// the plain-colour view's materials (unreal/scripts/build_plain.py), and the post-processing that carries two of them, off until asked for
	Plain = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Plain/M_Plain.M_Plain"));
	UMaterialInterface* Edges = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Plain/PP_PlainEdges.PP_PlainEdges"));
	UMaterialInterface* Out = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Plain/PP_PlainOut.PP_PlainOut"));
	if (!Plain || !Edges || !Out)
	{
		UE_LOG(LogWTCSite, Warning, TEXT("the plain-colour view's materials are missing (python unreal/run.py plain): the view stays lit"));
		Plain = nullptr;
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
	for (const FPiece& P : Pieces)
	{
		AStaticMeshActor* A = P.Actor.Get();
		if (!A) continue;
		const bool bShow = S.IsLayerShown(P.Layer);
		if (A->IsHidden() == bShow)
		{
			A->SetActorHiddenInGame(!bShow);
			A->SetActorEnableCollision(bShow);
		}
	}
	SetPlain(S.bPlainColour && Plain && PlainPost);
}

void UWTCSite::SetPlain(bool bPlain)
{
	if (bPlain == bPlainNow) return;
	const double T = FPlatformTime::Seconds();
	bPlainNow = bPlain;
	for (const FPiece& P : Pieces)
		if (AStaticMeshActor* A = P.Actor.Get())
			if (UStaticMeshComponent* C = A->GetStaticMeshComponent())
				C->SetMaterial(0, bPlain ? Plain.Get() : nullptr);   // (none: the mesh's own, lit material again)
	for (const TWeakObjectPtr<USceneComponent>& L : Light)
		if (USceneComponent* C = L.Get()) C->SetVisibility(!bPlain);
	if (PlainPost) PlainPost->bEnabled = bPlain;
	LastSwap = FPlatformTime::Seconds() - T;
	UE_LOG(LogWTCSite, Display, TEXT("the %s view (%d pieces, %.1f ms)"), bPlain ? TEXT("plain-colour") : TEXT("lit"), Pieces.Num(), LastSwap * 1000.0);
}

void UWTCSite::ApplyAirAndEye()
{
	for (const TWeakObjectPtr<USceneComponent>& L : Light)
		if (UExponentialHeightFogComponent* F = Cast<UExponentialHeightFogComponent>(L.Get())) F->SetStartDistance(CVarFogStart.GetValueOnGameThread() * 100.f);
	if (LitPost)
	{
		FPostProcessSettings& P = LitPost->Settings;
		P.bOverride_AutoExposureMinBrightness = true; P.AutoExposureMinBrightness = CVarMinEV.GetValueOnGameThread() - CVarNightAdapt.GetValueOnGameThread() * DuskNow;
		static const IConsoleVariable* Bias = IConsoleManager::Get().FindConsoleVariable(TEXT("r.DefaultFeature.AutoExposure.Bias"));   // (what the day has)
		P.bOverride_AutoExposureBias = DuskNow > 0.f; P.AutoExposureBias = (Bias ? Bias->GetFloat() : 1.f) - CVarDuskEV.GetValueOnGameThread() * DuskNow;
		P.bOverride_BloomIntensity = true; P.BloomIntensity = CVarGlow.GetValueOnGameThread();
		P.bOverride_LensFlareIntensity = true; P.LensFlareIntensity = 0.f;   // (a camera's lens makes them, an eye does not)
		P.bOverride_LocalExposureHighlightContrastScale = true; P.LocalExposureHighlightContrastScale = FMath::Lerp(CVarBright.GetValueOnGameThread(), 1.f, DuskNow);   // (by night none: the night is dim as it is)
		P.bOverride_LocalExposureShadowContrastScale = true; P.LocalExposureShadowContrastScale = FMath::Lerp(CVarDark.GetValueOnGameThread(), 1.f, DuskNow);
		P.bOverride_BlueCorrection = DuskNow > 0.f; P.BlueCorrection = FMath::Lerp(0.6f, 1.f, DuskNow);   // (0.6: Unreal's own)
	}
	UE_LOG(LogWTCSite, Verbose, TEXT("the haze from %.0f m, the eye down to EV100 %.1f"), CVarFogStart.GetValueOnGameThread(), CVarMinEV.GetValueOnGameThread());
}

void UWTCSite::SetTurning(bool bOn)
{
	if (!LitPost) return;
	FPostProcessSettings& P = LitPost->Settings;
	// (a speed under nothing: Unreal puts the exposure where it belongs at once, also while the game is paused)
	P.bOverride_AutoExposureSpeedUp = P.bOverride_AutoExposureSpeedDown = bOn;
	P.AutoExposureSpeedUp = P.AutoExposureSpeedDown = -1.f;
	P.bOverride_LumenFinalGatherLightingUpdateSpeed = bOn;
	P.LumenFinalGatherLightingUpdateSpeed = 4.f;   // (the most it takes)
	// (on the pause menu the renderer keeps none of the light it gathers over frames, as nothing is to change: a night there kept the day's; told that
	// this view may change, it does)
	if (UWorld* W = GetWorld()) W->bIsCameraMoveableWhenPaused = bOn;
	for (const TCHAR* N : { TEXT("r.LumenScene.Lighting.ForceLightingUpdate"), TEXT("r.Lumen.RadianceCache.ForceFullUpdate") })
		if (IConsoleVariable* V = IConsoleManager::Get().FindConsoleVariable(N)) V->Set(bOn ? 1 : 0, ECVF_SetByCode);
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
		if (!A || (!Layer.IsEmpty() && P.Layer != Layer)) continue;
		const UStaticMeshComponent* C = A->GetStaticMeshComponent();
		const bool bOk = What == 0 || (What == 1 && !A->IsHidden()) || (What == 2 && A->GetActorEnableCollision())
			|| (What == 3 && C && Plain && C->GetMaterial(0) == Plain);
		if (bOk) ++N;
	}
	return N;
}
