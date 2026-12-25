#include "WTCPlant.h"

#include "Components/InstancedStaticMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "HAL/FileManager.h"
#include "Materials/MaterialInterface.h"
#include "Misc/DateTime.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "WTCDoor.h"
#include "WTCSettings.h"
#include "WTCSite.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCPlant, Log, All);

namespace
{
	constexpr float FT = 30.48f;
	constexpr float UP_S = 7.f, DOWN_S = 18.f;      // ASSUMED: a belted fan comes up to its speed, and runs down
	constexpr double SEEN = 60.0 * FT;              // a wheel farther off is not turned: it cannot be made out
	constexpr double MOTES = 45.0 * FT;             // the dust farther off is not drawn
	constexpr double PER_SQFT = 2.5;                // specks to a square foot of a grille, 24 at least, 120 at most (ASSUMED: what the eye can follow)
}

AWTCPlant::AWTCPlant()
{
	PrimaryActorTick.bCanEverTick = true;
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
}

AWTCPlant* AWTCPlant::Of(const UWorld* W)
{
	if (W) for (TActorIterator<AWTCPlant> It(W); It; ++It) return *It;
	return nullptr;
}

void AWTCPlant::BeginPlay()
{
	Super::BeginPlay();
	for (const TObjectPtr<AWTCDoor>& D : Items) if (D) ById.Add(D->PlantId, D);
	for (const FWTCFeed& F : Feeds) FedBy.Add(F.Load, F.Source);
	Was.Init(false, Items.Num());
	for (int32 K = 0; K < Items.Num(); ++K) Was[K] = Items[K] && Items[K]->bStartOpen;
	FRandomStream R(50);
	Angle.SetNum(Rotors.Num());
	for (int32 K = 0; K < Rotors.Num(); ++K) { Angle[K] = R.FRandRange(0.f, 360.f); Speed.Add(Rotors[K].Unit, Runs(Rotors[K].Unit) ? 1.f : 0.f); }

	// the dust: a handful of specks a vent, each with its own start in the opening, its way and its time
	UStaticMesh* Plane = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Plane.Plane"));
	UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_Motes.M_Motes"));
	if (!M) UE_LOG(LogWTCPlant, Warning, TEXT("M_Motes is missing (python unreal/run.py ways)"));
	for (const FWTCVent& V : Vents)
	{
		if (!M || !Plane) break;
		UInstancedStaticMeshComponent* C = NewObject<UInstancedStaticMeshComponent>(this);
		C->SetMobility(EComponentMobility::Movable);
		C->SetStaticMesh(Plane); C->SetMaterial(0, M);
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		C->SetCastShadow(false); C->bVisibleInRayTracing = false; C->bAffectDynamicIndirectLighting = false; C->bAffectDistanceFieldLighting = false;
		C->SetReceivesDecals(false);
		C->NumCustomDataFloats = 5;
		C->SetupAttachment(RootComponent);
		C->RegisterComponent();
		const FVector Up = FVector::CrossProduct(V.Out, V.Side).GetSafeNormal();
		const float S = FMath::Abs(V.Speed); const bool bIn = V.Speed < 0.f;
		const int32 Count = FMath::Clamp(FMath::RoundToInt32(4.0 * V.Half.X * V.Half.Y / (FT * FT) * PER_SQFT), 24, 120);
		for (int32 K = 0; K < Count; ++K)
		{
			// (out of a supply they fly on and slow down; into a return they gather from around it)
			const double A = R.FRandRange(-0.96f, 0.96f) * V.Half.X, B = R.FRandRange(-0.96f, 0.96f) * V.Half.Y;
			const FVector P = V.At + V.Side * A + Up * B + V.Out * 1.5;
			const FVector Way = (V.Out + V.Side * R.FRandRange(-0.18f, 0.18f) + Up * R.FRandRange(-0.18f, 0.18f)).GetSafeNormal() * (S * R.FRandRange(0.6f, 1.05f) * (bIn ? -1.f : 1.f));
			const int32 I = C->AddInstance(FTransform(FQuat::Identity, P, FVector(1.e-4)), true);
			const float D[5] = { static_cast<float>(Way.X), static_cast<float>(Way.Y), static_cast<float>(Way.Z), R.FRand(), R.FRandRange(0.7f, 1.5f) };
			C->SetCustomData(I, MakeArrayView(D, 5));
		}
		C->SetCustomPrimitiveDataFloat(0, 0.f);
		C->SetVisibility(false);
		Air.Add(C);
	}
	if (!Rotors.IsEmpty() || !Items.IsEmpty())
		UE_LOG(LogWTCPlant, Display, TEXT("%d valves and switches, %d turning machines, %d grilles, %d feeds"), Items.Num(), Rotors.Num(), Vents.Num(), Feeds.Num());
	WriteState();
}

bool AWTCPlant::IsOpen(FName Id) const { const TObjectPtr<AWTCDoor>* D = ById.Find(Id); return !D || !*D || (*D)->IsOpening(); }

bool AWTCPlant::IsFed(FName Id) const
{
	for (int32 N = 0; N < 24 && !Id.IsNone(); ++N)
	{
		if (!IsOpen(Id)) return false;
		const FName* F = FedBy.Find(Id); Id = F ? *F : NAME_None;
	}
	return true;
}

bool AWTCPlant::Runs(FName Unit) const
{
	const UWTCSettings* S = &UWTCSettings::Read();
	return S->IsSystemWorking(TEXT("mechanical")) && S->IsSystemWorking(TEXT("electrical")) && IsFed(Unit);
}

TArray<FString> AWTCPlant::GetStates() const
{
	TArray<FString> L;
	for (const TObjectPtr<AWTCDoor>& D : Items) if (D) L.Add(FString::Printf(TEXT("%s=%s"), *D->PlantId.ToString(), D->IsOpening() ? TEXT("open") : TEXT("shut")));
	return L;
}

void AWTCPlant::WriteState() const
{
	if (Items.IsEmpty() || !GetWorld() || !GetWorld()->IsGameWorld()) return;
	auto Esc = [](FString T) { return T.Replace(TEXT("\\"), TEXT("\\\\")).Replace(TEXT("\""), TEXT("\\\"")); };
	FString T = TEXT("{\n");
	for (int32 K = 0; K < Items.Num(); ++K) if (const AWTCDoor* D = Items[K])
		T += FString::Printf(TEXT(" \"%s\": { \"kind\": \"%s\", \"system\": \"%s\", \"open\": %s, \"normal\": %s, \"what\": \"%s\" }%s\n"), *Esc(D->PlantId.ToString()), *D->PlantKind.ToString(), *Esc(D->PlantSystem),
			D->IsOpening() ? TEXT("true") : TEXT("false"), D->bStartOpen ? TEXT("true") : TEXT("false"), *Esc(D->Label), K + 1 < Items.Num() ? TEXT(",") : TEXT(""));
	FFileHelper::SaveStringToFile(T + TEXT("}\n"), *(FPaths::ProjectSavedDir() / TEXT("Plant/state.json")), FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
}

void AWTCPlant::Look()
{
	bool bAny = false;
	for (int32 K = 0; K < Items.Num(); ++K)
	{
		const AWTCDoor* D = Items[K];
		if (!D || D->IsOpening() == Was[K]) continue;
		Was[K] = D->IsOpening(); ++Changes; bAny = true;
		const bool bValve = D->PlantKind == TEXT("valve"); const TCHAR* Now = Was[K] ? (bValve ? TEXT("open") : TEXT("on")) : (bValve ? TEXT("shut") : TEXT("off"));
		UE_LOG(LogWTCPlant, Display, TEXT("%s: %s (%s)"), *D->PlantId.ToString(), Now, *D->Label);
		FFileHelper::SaveStringToFile(FString::Printf(TEXT("%s,%s,%s,%s,\"%s\"\n"), *FDateTime::Now().ToString(TEXT("%Y-%m-%d %H:%M:%S")), *D->PlantId.ToString(), *D->PlantKind.ToString(), Now, *D->Label.Replace(TEXT("\""), TEXT("\"\""))),
			*(FPaths::ProjectSavedDir() / TEXT("Plant/log.csv")), FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM, &IFileManager::Get(), FILEWRITE_Append);
	}
	if (bAny) WriteState();
}

void AWTCPlant::Tick(float Dt)
{
	Super::Tick(Dt);
	if ((Since += Dt) > 0.2f) { Since = 0.f; Look(); }

	FVector Eye = FVector::ZeroVector; FRotator Dir;
	if (const APlayerController* PC = GetWorld()->GetFirstPlayerController()) PC->GetPlayerViewPoint(Eye, Dir);
	const UWTCSettings* S = &UWTCSettings::Read();
	for (TPair<FName, float>& P : Speed)
		if (const float Want = Runs(P.Key) ? 1.f : 0.f; P.Value != Want) P.Value = Want > P.Value ? FMath::Min(1.f, P.Value + Dt / UP_S) : FMath::Max(0.f, P.Value - Dt / DOWN_S);

	for (int32 K = 0; K < Rotors.Num(); ++K)
	{
		const FWTCRotor& Q = Rotors[K];
		const float V = GetSpeed(Q.Unit);
		if (V <= 0.f) continue;
		// (over 40% of its speed the eye sees no single blade; the wheel is turned all the same, by what the frame takes)
		Angle[K] = FMath::Fmod(Angle[K] + Q.Rpm * 6.f * V * Dt, 360.f);
		if (FVector::DistSquared(Q.At, Eye) > SEEN * SEEN) continue;
		const FQuat T(Q.Axis, FMath::DegreesToRadians(static_cast<double>(-Angle[K])));
		for (const TObjectPtr<AWTCDoorPiece>& A : Q.Pieces) if (A && !A->IsHidden()) A->SetActorRotation(T);
	}
	const UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>();
	const bool bLit = (!Site || !Site->IsPlain()) && S->IsLayerShown(TEXT("mechanical"));
	for (int32 K = 0; K < Air.Num(); ++K)
	{
		const float V = GetSpeed(Vents[K].Unit);
		const bool bOn = bLit && V > 0.02f && FVector::DistSquared(Vents[K].At, Eye) < MOTES * MOTES;
		if (Air[K]->IsVisible() != bOn) Air[K]->SetVisibility(bOn);
		if (bOn) Air[K]->SetCustomPrimitiveDataFloat(0, V);
	}
}
