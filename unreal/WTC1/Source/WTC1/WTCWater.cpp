#include "WTCWater.h"

#include "Components/AudioComponent.h"
#include "Components/DecalComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/Texture2D.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/Pawn.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Net/UnrealNetwork.h"
#include "Sound/SoundWave.h"
#include "WTCAudio.h"
#include "WTCPlant.h"
#include "WTCSettings.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCWater, Log, All);

namespace
{
	constexpr float FT = 30.48f;
	constexpr int32 SIDE = 256;                // the floor round an outlet, 128 ft square, in places of
	constexpr float CELL = 0.5f * FT;
	constexpr float HEAD = 8.f, TAP = 1.6f; // sq ft a second (a head 25 gpm, a bibb 5, a film 1/16": ASSUMED)
	constexpr float OVER = 0.3f * FT, STEP = 0.1f * FT;   // the line asked for, over the floor; what counts as level
	constexpr float DRY = 60.f, REACH = 14.f * FT;
	constexpr int32 DROPS = 420;
	/** v2.20.15: no floor is dead level: how readily the water takes a place (the edge of a puddle is never round); the page's: water_view.ts `slow` */
	double Slow(double X, double Y) { return 1.0 + 0.45 * FMath::Sin(X * 0.9 + 1.7 * FMath::Sin(Y * 0.63)) * FMath::Cos(Y * 0.8 + 1.3 * FMath::Sin(X * 0.47)) + 0.25 * FMath::Sin(X * 2.3 + Y * 1.9); }
}

AWTCWater::AWTCWater()
{
	PrimaryActorTick.bCanEverTick = true;
	bReplicates = true; bAlwaysRelevant = true; SetNetUpdateFrequency(5.f);
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
}

void AWTCWater::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const { Super::GetLifetimeReplicatedProps(OutLifetimeProps); DOREPLIFETIME(AWTCWater, Open); }

AWTCWater* AWTCWater::Of(const UWorld* W) { if (W) for (TActorIterator<AWTCWater> It(W); It; ++It) return *It; return nullptr; }

int32 AWTCWater::InView(const FVector& Eye, const FVector& Look, float Clear) const
{
	int32 Best = -1; double Off = 0.3 * FT;
	for (int32 K = 0; K < Heads.Num(); ++K)
	{
		const FVector Q = Heads[K].At - Eye; const double T = FVector::DotProduct(Q, Look);
		if (T < 0.3 * FT || T > REACH || T > Clear + 0.5 * FT) continue;
		const double D = (Q - Look * T).Size();
		if (D < Off && (Heads[K].Layer.IsEmpty() || UWTCSettings::Read().IsLayerShown(Heads[K].Layer))) { Off = D; Best = K; }
	}
	return Best;
}

void AWTCWater::Use(int32 Head)
{
	if (!HasAuthority() || !Heads.IsValidIndex(Head)) return;
	if (Open.Remove(Head) == 0) Open.Add(Head);
	UE_LOG(LogWTCWater, Display, TEXT("%s: %s"), *Heads[Head].Label, IsSetOff(Head) ? TEXT("set off") : TEXT("shut off"));
}

bool AWTCWater::Runs(int32 Head) const
{
	if (!IsSetOff(Head)) return false;
	const AWTCPlant* P = AWTCPlant::Of(GetWorld());
	for (const FName& V : Heads[Head].Needs) if (P && !P->IsOpen(V)) return false;
	return true;
}

FString AWTCWater::HintOf(int32 Head) const
{
	if (!Heads.IsValidIndex(Head)) return FString();
	const bool bSet = IsSetOff(Head);
	return FString(bSet ? TEXT("E   shut it off, a new head in its place: ") : TEXT("E   set off: ")) + Heads[Head].Label + (!bSet ? TEXT("") : Runs(Head) ? TEXT("\nwater runs") : TEXT("\nno water comes: a valve before it is shut"));
}

float AWTCWater::GetArea(FName Outlet) const { const FWTCPool* P = Pools.Find(Outlet); return P ? P->Cells * 0.25f : 0.f; }

/** something stands between these two points (Down: a line down to the floor: how far it is) */
bool AWTCWater::Blocked(const FVector& A, const FVector& B, float* Down) const
{
	FHitResult H; FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCWater), true);
	for (FConstPlayerControllerIterator It = GetWorld()->GetPlayerControllerIterator(); It; ++It) if (const APlayerController* C = It->Get()) if (C->GetPawn()) Q.AddIgnoredActor(C->GetPawn());
	const bool bHit = GetWorld()->LineTraceSingleByChannel(H, A, B, ECC_Visibility, Q) && !Cast<APawn>(H.GetActor());
	if (Down) *Down = bHit ? static_cast<float>(FVector::Dist(A, H.ImpactPoint)) : -1.f;
	return bHit;
}

bool AWTCWater::Spread(FWTCPool& P) const
{
	if (P.Todo.IsEmpty()) return false;
	int32 B = 0; for (int32 K = 1; K < P.Todo.Num(); ++K) if (P.Way[P.Todo[K]] < P.Way[P.Todo[B]]) B = K;
	const int32 C = P.Todo[B]; P.Todo.RemoveAtSwap(B);
	if (P.Done[C]) return true;
	P.Done[C] = 1; ++P.Cells; P.Wet.Add(C); P.Live.Add(C);
	auto Mid = [&P](int32 X, int32 Y) { return P.At + FVector((X + 0.5 - SIDE / 2) * CELL, (Y + 0.5 - SIDE / 2) * CELL, OVER); };
	const int32 X = C % SIDE, Y = C / SIDE; const FVector O = Mid(X, Y);
	for (int32 Dx = -1; Dx <= 1; ++Dx) for (int32 Dy = -1; Dy <= 1; ++Dy)
	{
		if (!Dx && !Dy) continue;
		const int32 I = X + Dx, J = Y + Dy, K = J * SIDE + I; const FVector Q = Mid(I, J); const float L = static_cast<float>((Dx && Dy ? UE_SQRT_2 : 1.0) * CELL * Slow(Q.X / FT, Q.Y / FT));
		if (I < 1 || J < 1 || I > SIDE - 2 || J > SIDE - 2 || P.Done[K] || P.Way[C] + L >= P.Way[K]) continue;
		float F = 0.f;
		if (Blocked(O, Q) || !Blocked(Q, Q - FVector(0, 0, OVER + STEP), &F) || F < OVER - STEP) continue;
		P.Way[K] = P.Way[C] + L; P.Todo.Add(K);
	}
	return true;
}

void AWTCWater::Pour(FName Of, const FVector& Land, float Rate, const FWTCHead* Head)
{
	FWTCPool& P = Pools.Add(Of); P.At = Land; P.Rate = Rate;
	P.Way.Init(TNumericLimits<float>::Max(), SIDE * SIDE); P.Level.Init(0.f, SIDE * SIDE); P.Done.Init(0, SIDE * SIDE); P.Bytes.Init(0, SIDE * SIDE);
	const int32 C = SIDE / 2 * SIDE + SIDE / 2; P.Way[C] = 0.f; P.Todo.Add(C);
	P.Mask = UTexture2D::CreateTransient(SIDE, SIDE, PF_G8);
	if (P.Mask) { P.Mask->SRGB = false; P.Mask->Filter = TF_Bilinear; P.Mask->AddressX = P.Mask->AddressY = TA_Clamp; P.Mask->NeverStream = true; FTexture2DMipMap& Mip = P.Mask->GetPlatformData()->Mips[0]; void* D = Mip.BulkData.Lock(LOCK_READ_WRITE); FMemory::Memzero(D, SIDE * SIDE); Mip.BulkData.Unlock(); P.Mask->UpdateResource(); }
	for (const TCHAR* Path : { TEXT("/Game/Lamps/M_WetDark.M_WetDark"), TEXT("/Game/Lamps/M_WetGloss.M_WetGloss") })
	{
		UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, Path);
		if (!M) { UE_LOG(LogWTCWater, Warning, TEXT("%s is missing (python unreal/run.py ways)"), Path); continue; }
		UMaterialInstanceDynamic* I = UMaterialInstanceDynamic::Create(M, this);
		I->SetTextureParameterValue(TEXT("Mask"), P.Mask); I->SetVectorParameterValue(TEXT("Middle"), FLinearColor(Land.X, Land.Y, SIDE * CELL, 0.f));
		UDecalComponent* D = NewObject<UDecalComponent>(this);
		D->SetupAttachment(RootComponent); D->SetUsingAbsoluteLocation(true); D->SetUsingAbsoluteRotation(true); D->DecalSize = FVector(0.6, SIDE * CELL / 2, SIDE * CELL / 2); D->SetDecalMaterial(I); D->SetFadeScreenSize(0.f); D->RegisterComponent();
		D->SetWorldLocationAndRotation(Land, FRotator(-90.0, 0.0, 0.0)); P.Decals.Add(D);
	}
	if (!Head) return;   // (a bibb's drops and its sound: WTCPlant)
	UStaticMesh* Plane = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Plane.Plane")); UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_Spray.M_Spray"));
	if (Plane && M)
	{
		UInstancedStaticMeshComponent* S = NewObject<UInstancedStaticMeshComponent>(this); S->SetMobility(EComponentMobility::Movable); S->SetStaticMesh(Plane); S->SetMaterial(0, M);
		S->SetCollisionEnabled(ECollisionEnabled::NoCollision); S->SetCastShadow(false); S->bVisibleInRayTracing = false; S->bAffectDynamicIndirectLighting = false; S->bAffectDistanceFieldLighting = false; S->SetReceivesDecals(false); S->NumCustomDataFloats = 6;
		S->SetupAttachment(RootComponent); S->RegisterComponent();
		FRandomStream R(GetTypeHash(Of)); const bool bSide = FMath::Abs(Head->Out.Z) < 0.5; const float H = static_cast<float>(FMath::Max(60.0, Head->At.Z - Land.Z)) / FT;
		for (int32 K = 0; K < DROPS; ++K)
		{
			// (ft: out by the deflector and down, no two alike; how long each falls)
			const float A = R.FRandRange(0.f, 2.f * UE_PI), O = 2.f + 10.f * FMath::Sqrt(R.FRand()), Vy = 1.f + 3.f * R.FRand(), L = (-Vy + FMath::Sqrt(Vy * Vy + 64.4f * H)) / 32.2f, F = bSide ? 0.55f : 1.f;
			FVector V = FVector(FMath::Cos(A) * O * F, FMath::Sin(A) * O * F, -Vy) + (bSide ? Head->Out * 9.0 : FVector::ZeroVector);
			// (no farther than the wall there)
			const FVector Flat(V.X, V.Y, 0.0); const double Far = Flat.Size() * L * FT; float Clear = 0.f; const FVector From = Head->At - FVector(0, 0, 1.5 * FT);
			if (Far > 1.0 && Blocked(From, From + Flat.GetSafeNormal() * (Far + 6.0), &Clear)) { const double S1 = FMath::Clamp((Clear - 5.0) / Far, 0.0, 1.0); V.X *= S1; V.Y *= S1; }
			const int32 I = S->AddInstance(FTransform(FQuat::Identity, Head->At, FVector(1.e-4)), true);
			const float D[6] = { static_cast<float>(V.X * FT), static_cast<float>(V.Y * FT), static_cast<float>(V.Z * FT), R.FRand(), R.FRandRange(0.35f, 0.7f), L }; S->SetCustomData(I, MakeArrayView(D, 6));
		}
		P.Drops = S;
	}
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Water_Tap.S_Water_Tap")))
	{
		UAudioComponent* V = NewObject<UAudioComponent>(this); V->bAutoActivate = false; V->bAutoDestroy = false; V->SetSound(W); V->AttenuationSettings = UWTCAudio::MakeFade(this, 4.f * FT, 45.f * FT, 42.f, 1200.f, 0.5f); V->bAllowSpatialization = true;
		V->SetupAttachment(RootComponent); V->SetUsingAbsoluteLocation(true); V->RegisterComponent(); V->SetWorldLocation(Head->At - FVector(0, 0, 2.0 * FT)); V->SetPitchMultiplier(0.8f); V->SetVolumeMultiplier(0.8f); V->Play(FMath::FRandRange(0.f, 2.f)); P.Voice = V;
	}
}

void AWTCWater::Tick(float Dt)
{
	Super::Tick(Dt);
	const AWTCPlant* Plant = AWTCPlant::Of(GetWorld()); TSet<FName> On;
	for (const int32 K : Open) if (Runs(K)) { const FName Q(*FString::Printf(TEXT("head %d"), K)); On.Add(Q); if (!Pools.Contains(Q)) Pour(Q, Heads[K].Land, HEAD, &Heads[K]); }
	if (Plant) for (const FWTCVent& V : Plant->Vents) if (V.Unit.ToString().StartsWith(TEXT("HB-")) && Plant->Runs_Water(V.Unit))
	{
		On.Add(V.Unit); if (Pools.Contains(V.Unit)) continue;
		const FVector P = V.At + FVector(V.Out.X, V.Out.Y, 0.0) * (0.6 * FT); float F = 0.f; if (Blocked(P, P - FVector(0, 0, 8.0 * FT), &F)) Pour(V.Unit, P - FVector(0, 0, F), TAP, nullptr);
	}
	for (auto It = Pools.CreateIterator(); It; ++It)
	{
		FWTCPool& P = It.Value(); P.bOn = On.Contains(It.Key());
		// (the surface is stirred while water falls into it, and comes to rest)
		P.Stir = FMath::FInterpTo(P.Stir, P.bOn ? 1.f : 0.f, Dt, 0.8f); for (UDecalComponent* D : P.Decals) if (UMaterialInstanceDynamic* I = D ? Cast<UMaterialInstanceDynamic>(D->GetDecalMaterial()) : nullptr) I->SetScalarParameterValue(TEXT("Stir"), P.Stir);
		if (P.Drops && P.Drops->IsVisible() != P.bOn) P.Drops->SetVisibility(P.bOn);
		if (P.Voice && P.Voice->IsPlaying() != P.bOn) { if (P.bOn) P.Voice->Play(); else P.Voice->FadeOut(0.4f, 0.f); }
		if (P.bOn) { P.Rest = 0.f; P.Owed += Dt * P.Rate / 0.25f; for (int32 K = 0; P.Owed >= 1.f && K < 40; ++K) { P.Owed -= 1.f; if (!Spread(P)) { P.Owed = 0.f; break; } } }
		else P.Rest += Dt;
		const float Up = P.bOn ? Dt / 2.5f : 0.f, Down = !P.bOn && P.Rest > 6.f ? Dt / DRY : 0.f; bool bMoved = false, bLeft = false;
		auto Set = [&P](int32 C, float V) { P.Level[C] = V; P.Bytes[C] = static_cast<uint8>(FMath::RoundToInt(V * 255.f)); };
		// (rising: only the places not yet full; drying: all of them, the thin edge first)
		if (Up > 0.f) { if (P.bDried) { P.Live = P.Wet; P.bDried = false; } for (int32 K = P.Live.Num() - 1; K >= 0; --K) { const int32 C = P.Live[K]; Set(C, FMath::Min(1.f, P.Level[C] + Up)); bMoved = true; if (P.Level[C] >= 1.f) P.Live.RemoveAtSwap(K); } }
		else if (Down > 0.f) { P.bDried = true; for (const int32 C : P.Wet) if (P.Level[C] > 0.f) { Set(C, FMath::Max(0.f, P.Level[C] - Down)); bMoved = true; bLeft |= P.Level[C] > 0.f; } }
		if (bMoved && P.Mask)
		{
			uint8* Copy = static_cast<uint8*>(FMemory::Malloc(SIDE * SIDE)); FMemory::Memcpy(Copy, P.Bytes.GetData(), SIDE * SIDE); FUpdateTextureRegion2D* R = new FUpdateTextureRegion2D(0, 0, 0, 0, SIDE, SIDE);
			P.Mask->UpdateTextureRegions(0, 1, R, SIDE, 1, Copy, [](uint8* D, const FUpdateTextureRegion2D* Q) { FMemory::Free(D); delete Q; });
		}
		if (Down > 0.f && !bLeft)
		{
			for (UDecalComponent* D : P.Decals) if (D) D->DestroyComponent();
			if (P.Drops) P.Drops->DestroyComponent(); if (P.Voice) P.Voice->DestroyComponent(); It.RemoveCurrent();
		}
	}
}
