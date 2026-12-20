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
#include "HAL/PlatformTime.h"
#include "Materials/MaterialInterface.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCSite, Log, All);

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

	// the light the plain-colour view turns off
	for (TActorIterator<AActor> It(&InWorld); It; ++It)
	{
		if (ADirectionalLight* D = Cast<ADirectionalLight>(*It)) Light.Add(D->GetLightComponent());
		else if (ASkyLight* S = Cast<ASkyLight>(*It)) Light.Add(S->GetLightComponent());
		else if (AExponentialHeightFog* F = Cast<AExponentialHeightFog>(*It)) Light.Add(F->GetComponent());
		else if (USkyAtmosphereComponent* A = It->FindComponentByClass<USkyAtmosphereComponent>()) Light.Add(A);
	}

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
