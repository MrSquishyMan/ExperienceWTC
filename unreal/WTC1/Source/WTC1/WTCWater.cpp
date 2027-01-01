#include "WTCWater.h"
#include "WTCFigure.h"

#include "Components/AudioComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Net/UnrealNetwork.h"
#include "ProceduralMeshComponent.h"
#include "Sound/SoundWave.h"
#include "WTCAudio.h"
#include "WTCCharacter.h"
#include "WTCDoor.h"
#include "WTCLift.h"
#include "WTCPlant.h"
#include "WTCSettings.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCWater, Log, All);

namespace
{
	constexpr double FT = 30.48;
	constexpr float FTF = 30.48f;
	constexpr double GPM = FWTCField::GPM, HEAD = 25.0 * GPM, TAP = 5.0 * GPM, SPRAY = 2.7 * GPM;   // cu ft a second (ASSUMED: water_view.ts)
	constexpr float REACH = 14.f * FTF, HAND = 5.f * FTF, SWAB = 1.15f, THROW = 48.f * FTF;   // (THROW: out of an extinguisher's nozzle, cm a second)
	constexpr int32 DROPS = 3400, LANDS = 1100, MISTS = 230, TILE = 64, SHOTS = 2800, DATA = 7;
	constexpr double GAL = 7.4805, SOAKED = 1.35, TUB = 11.0, SWAB_RATE = 0.22;   // gallons: to a cubic foot, what the mop holds, what the bucket holds (44 quarts), what the mop takes up in a second at most (ASSUMED)
	constexpr float LEASH = 5.f * FTF, SLACK = 0.9f * FTF, PRESS0 = 0.45f, PRESS1 = 1.05f, PRESS2 = 1.5f, WRUNG = 1.95f;   // the bucket behind one; how a wringing goes, seconds: the mop is in, the lever is down, up again, the mop is out
	constexpr double STOREY = 12.0;
	constexpr float SNAP = 0.95f, GUSH = 1.05f;   // a concealed head set off, seconds: its cover falls at once, its link lets go, the water comes
	constexpr float LIFT1 = 0.75f, TILT0 = 0.55f, TILT1 = 1.35f, POUR0 = 1.0f, POUR1 = 2.8f, BACK0 = 2.75f, BACK1 = 3.3f, POURED = 3.9f;   // the bucket poured out: lifted, tilted, how long it runs, set upright, back on the floor
	FVector ToFt(const FVector& P) { return P / FT; }
}

AWTCWater::AWTCWater()
{
	PrimaryActorTick.bCanEverTick = true; PrimaryActorTick.TickGroup = TG_PostUpdateWork;   // (what is in the hand follows the eyes)
	bReplicates = true; bAlwaysRelevant = true; SetNetUpdateFrequency(10.f);
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	for (FVector4& R : Rings) R = FVector4(0, 0, 99, 0);
	for (FVector4& R : Feet) R = FVector4(1, 0, 0, 0);
}

void AWTCWater::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const { Super::GetLifetimeReplicatedProps(OutLifetimeProps); DOREPLIFETIME(AWTCWater, Open); DOREPLIFETIME(AWTCWater, States); }

AWTCWater* AWTCWater::Of(const UWorld* W) { if (W) for (TActorIterator<AWTCWater> It(W); It; ++It) return *It; return nullptr; }

void AWTCWater::BeginPlay()
{
	Super::BeginPlay();
	if (HasAuthority()) { States.SetNum(Items.Num()); for (int32 K = 0; K < Items.Num(); ++K) { States[K].At = Items[K].Home; States[K].Left = Items[K].Holds; States[K].Level = 2.f; } }
	Here.SetNum(Items.Num());
	for (int32 K = 0; K < Heads.Num(); ++K) if (Heads[K].Pieces.Num() && Heads[K].Pieces[0]) { Lids.Add(K); LidAt.Add(K, Heads[K].Pieces[0]->GetActorLocation()); for (const auto& P : Heads[K].Pieces) if (P) { P->Tags.AddUnique(TEXT("NoStop")); P->SetActorEnableCollision(false); } }
	for (const auto& P : Torch) if (P) { P->SetActorHiddenInGame(true); P->SetActorEnableCollision(false); }
	for (const FWTCWaterPlace& P : Drains) Field.Drains.Add(ToFt(P.At));
	for (const FWTCWaterPlace& P : Sumps) Field.Sumps.Add({ P.Unit, ToFt(P.At), P.Size });
	for (int32 K = 0; K < Items.Num(); ++K) if (Items[K].Marks.Contains(TEXT("basin"))) Basins.Add({ Items[K].Home + Mark(K, TEXT("basin")), Mark(K, TEXT("size")), Mark(K, TEXT("lean")) });
	for (const FWTCWaterPlace& P : Gates) Field.Gates.Add({ ToFt(P.At), P.Size / FT });
	GateDoors.SetNum(Gates.Num()); for (TActorIterator<AWTCDoor> It(GetWorld()); It; ++It) for (int32 K = 0; K < Gates.Num(); ++K) if (FCString::Atoi(*Gates[K].Unit.ToString()) == It->Index) GateDoors[K] = *It;
	Field.Caught = [this](const FWTCFieldFall& L, double Much) { const FVector To = L.To * FT; if (!FluidHas(To)) return false; FSource& Q = Caught.FindOrAdd(GetTypeHash(FIntVector(FMath::RoundToInt32(L.From.X * 4), FMath::RoundToInt32(L.From.Y * 4), FMath::RoundToInt32(L.From.Z * 2)))); Q.From = L.From * FT; Q.To = To; Q.Way = L.Way * (0.55 * FT); Q.Much += Much; Q.Rate = L.Q; return true; };
	Field.Opened = [this](int32 K) { return GateDoors[K] ? static_cast<double>(GateDoors[K]->GetOpen()) : 0.0; };
	Field.Runs = [this](FName U) { const AWTCPlant* P = AWTCPlant::Of(GetWorld()); return !P || P->IsFed(U); };
	Field.Way = [this](const FVector& O, const FVector& D, double Reach) { FHitResult H; if (!Trace(O * FT, (O + D * Reach) * FT, false, H)) return 0; const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(H.GetActor()); return P && P->Door ? 2 : 1; };
	Field.Down = [this](const FVector& O, double Reach) { FHitResult H; const FVector A = O * FT; return Trace(A, A - FVector(0, 0, Reach * FT), true, H) ? FVector::Dist(A, H.ImpactPoint) / FT : -1.0; };
	for (const TCHAR* Path : { TEXT("/Game/Lamps/M_WetDark.M_WetDark"), TEXT("/Game/Lamps/M_WetGloss.M_WetGloss") })
	{
		UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, Path);
		if (!M) { UE_LOG(LogWTCWater, Warning, TEXT("%s is missing (python unreal/run.py ways)"), Path); continue; }
		Wets.Add(UMaterialInstanceDynamic::Create(M, this));
	}
}

/** what is carried about or moves with a car never holds water; the pieces are in the map, so they are looked for once, when the first water runs */
void AWTCWater::FindPast()
{
	Past = FCollisionQueryParams(SCENE_QUERY_STAT(WTCWater), true);
	auto Skip = [this](const AActor* A) { if (A) Past.AddIgnoredActor(A); };
	for (TActorIterator<AWTCLift> It(GetWorld()); It; ++It)
	{
		for (const FWTCLiftPart& P : It->Car) Skip(P.Piece);
		for (const auto* L : { &It->Weight.Body, &It->Weight.Under, &It->Weight.Over }) for (const auto& Q : *L) Skip(Q);
		for (const FWTCLiftSpin& P : It->Spins) for (const auto& Q : P.Pieces) Skip(Q);
		for (const FWTCLiftControl& P : It->Controls) { for (const auto& Q : P.Pieces) Skip(Q); for (const auto& Q : P.Cord) Skip(Q); }
		for (const FWTCLiftGlow& P : It->Glows) for (const auto& Q : P.Pieces) Skip(Q);
	}
	for (TActorIterator<AWTCDoor> It(GetWorld()); It; ++It) for (const FWTCDoorMover& M : It->Movers) if (M.bCar || It->IsValve()) for (const auto& Q : M.Pieces) Skip(Q);
	for (const FWTCItem& I : Items) for (const auto& Q : I.Pieces) Skip(Q);
}

/** something stands between these two points: no body, no car, no grating (water goes through it); bThroughDoors: no door's leaf either */
bool AWTCWater::Trace(const FVector& A, const FVector& B, bool bThroughDoors, FHitResult& H) const
{
	FCollisionQueryParams Q = Past; for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It) Q.AddIgnoredActor(*It);
	for (int32 K = 0; K < 6; ++K)
	{
		if (!GetWorld()->LineTraceSingleByChannel(H, A, B, ECC_Visibility, Q)) return false;
		const AActor* Is = H.GetActor(); const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(Is); if (!Is) return true;
		if (P) { if (P->Door && !bThroughDoors) return true; Q.AddIgnoredActor(Is); if (!P->Door) Past.AddIgnoredActor(Is); continue; }
		const UStaticMeshComponent* M = Cast<UStaticMeshComponent>(H.GetComponent()); if (!M || !M->GetStaticMesh() || !M->GetStaticMesh()->GetName().Contains(TEXT("grating"))) return true;
		Q.AddIgnoredActor(Is); Past.AddIgnoredActor(Is);
	}
	return true;
}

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
	if (!IsSetOff(Head) || (Heads[Head].Pieces.Num() && GetSince(Head) < GUSH)) return false;
	const AWTCPlant* P = AWTCPlant::Of(GetWorld());
	for (const FName& V : Heads[Head].Needs) if (P && !P->IsOpen(V)) return false;
	return true;
}

bool AWTCWater::Flows(const FString& Riser) const { const FName V(*(TEXT("B4-SP-") + Riser)); return Open.ContainsByPredicate([&](int32 K) { return Heads.IsValidIndex(K) && Heads[K].Needs.Contains(V) && Runs(K); }); }

FString AWTCWater::HintOf(int32 Head) const
{
	if (!Heads.IsValidIndex(Head)) return FString();
	const bool bSet = IsSetOff(Head);
	return FString(bSet ? TEXT("E   shut it off, a new head in its place: ") : TEXT("E   set off: ")) + Heads[Head].Label + (!bSet ? TEXT("") : Heads[Head].Pieces.Num() && GetSince(Head) < GUSH ? TEXT("\nits cover falls") : Runs(Head) ? TEXT("\nwater runs") : TEXT("\nno water comes: a valve before it is shut"));
}

float AWTCWater::GetArea(FName Outlet) const
{
	if (Outlet.IsNone()) return static_cast<float>(Field.Area());
	const FString S = Outlet.ToString(); FVector P;
	if (S.StartsWith(TEXT("head "))) { const int32 K = FCString::Atoi(*S.Mid(5)); if (!Heads.IsValidIndex(K)) return 0.f; P = ToFt(Heads[K].Land); }
	else if (const FVector* Q = Spots.Find(Outlet)) P = ToFt(*Q); else return 0.f;
	return static_cast<float>(Field.Area(&P, 60.0));
}

TArray<FVector4> AWTCWater::GetPlaces() const { TArray<FVector4> L; for (const int32 N : Field.Wet) if (Field.D[N] > FWTCField::FILM * 0.3) L.Add(FVector4(Field.X[N] * FT, Field.Y[N] * FT, Field.Floor[N] * FT, Field.D[N])); return L; }

UInstancedStaticMeshComponent* AWTCWater::MakeDrops()
{
	UStaticMesh* Plane = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Plane.Plane")); UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_Spray.M_Spray")); if (!Plane || !M) return nullptr;
	UInstancedStaticMeshComponent* S = NewObject<UInstancedStaticMeshComponent>(this); S->SetMobility(EComponentMobility::Movable); S->SetStaticMesh(Plane); S->SetMaterial(0, M);
	S->SetCollisionEnabled(ECollisionEnabled::NoCollision); S->SetCastShadow(false); S->bVisibleInRayTracing = false; S->bAffectDynamicIndirectLighting = false; S->bAffectDistanceFieldLighting = false; S->SetReceivesDecals(false); S->NumCustomDataFloats = DATA;
	S->SetupAttachment(RootComponent); S->RegisterComponent(); return S;
}

UAudioComponent* AWTCWater::MakeVoice(const TCHAR* Path, float Pitch)
{
	USoundWave* W = LoadObject<USoundWave>(nullptr, Path); if (!W) { UE_LOG(LogWTCWater, Warning, TEXT("%s is missing"), Path); return nullptr; }
	UAudioComponent* V = NewObject<UAudioComponent>(this); V->bAutoActivate = false; V->bAutoDestroy = false; V->SetSound(W); V->AttenuationSettings = UWTCAudio::MakeFade(this, 4.f * FTF, 45.f * FTF, 42.f, 1200.f, 0.5f); V->bAllowSpatialization = true;
	V->SetupAttachment(RootComponent); V->SetUsingAbsoluteLocation(true); V->RegisterComponent(); V->SetPitchMultiplier(Pitch); return V;
}

/** so many drops at once: where each starts, its seven numbers (M_Spray): the way it flies (cm a second), its start in its time (or, thrown once, when it was), its size (cm), how long it flies, which kind it is: 0 a drop, again and
 *  again; 1 a puff of mist, the same; 2 and 3 these once only */
void AWTCWater::Fill(UInstancedStaticMeshComponent* S, const TArray<FTransform>& At, const TArray<float>& Data)
{
	if (!S || At.IsEmpty()) return;
	const int32 First = S->GetInstanceCount(); S->AddInstances(At, false, true); for (int32 K = 0; K < At.Num(); ++K) S->SetCustomData(First + K, MakeArrayView(&Data[K * DATA], DATA), K == At.Num() - 1);
}

/** a head is set off for the first time: where its water lands (the floor as it is there: raised, a ramp, a machine's top), its drops, the mist about them, what leaps up from the floor, its sound */
/** the floor under it, looked for once */
void AWTCWater::Land(int32 Head)
{
	if (Landed.Contains(Head)) return; Landed.Add(Head); FWTCHead& Hd = Heads[Head]; FHitResult Hit; const FVector A = Hd.Land + FVector(0, 0, 2.5 * FT); if (Trace(A, A - FVector(0, 0, 60.0 * FT), true, Hit)) Hd.Land.Z = Hit.ImpactPoint.Z;
}

FVector AWTCWater::GetPartAt(int32 Head, FName Part) const { if (Heads.IsValidIndex(Head)) for (int32 N = 0; N < Heads[Head].Pieces.Num(); ++N) if (Heads[Head].Pieces[N] && Heads[Head].Roles.IsValidIndex(N) && Heads[Head].Roles[N] == Part) return Heads[Head].Pieces[N]->GetActorLocation(); return FVector::ZeroVector; }

/** v2.20.18 (the user: "drop ceiling type of sprinkler head should have the cover that falls in heat and then the head that pops out when hot enough"): the cover's solder lets go, it tips and falls and lies on the floor; then the link
 *  goes and the deflector drops under the ceiling on its two pins; then water.  A new head (E again): all at home.  Each machine by itself, from when it hears that it is set off */
void AWTCWater::DropLids(float Dt)
{
	for (const int32 K : Lids)
	{
		const bool bSet = Open.Contains(K); float* T = Since.Find(K); if (!bSet && !T) continue;
		const FWTCHead& Hd = Heads[K]; const FVector& Home = LidAt[K];
		if (!bSet) { Since.Remove(K); Heard.Remove(2 * K); Heard.Remove(2 * K + 1); for (int32 N = 0; N < Hd.Pieces.Num(); ++N) if (AWTCDoorPiece* P = Hd.Pieces[N]) { P->SetActorLocationAndRotation(Home, FQuat::Identity); if (USceneComponent* C = P->GetRootComponent()) C->SetVisibility(true, true); } continue; }
		if (!T) { Land(K); T = &Since.Add(K, 0.f); }
		if (*T > 20.f) continue;
		*T += Dt; const float S = *T, A = 2.39996f * K; const FVector Way(FMath::Cos(A), FMath::Sin(A), 0.0); const double Low = Hd.Land.Z + 0.35, Plate = Hd.At.Z - Low, Falls = FMath::Sqrt(2.0 * FMath::Max(1.0, Plate) / 981.0), U = FMath::Clamp((S - 0.12) / Falls, 0.0, 1.0);
		// (turned about its own middle, which is at the ceiling, not at the head's own place)
		const FVector Mid(0.0, 0.0, Hd.At.Z - Home.Z); const FQuat Q(FVector::CrossProduct(FVector::UpVector, Way), FMath::DegreesToRadians(U < 1.0 ? 200.0 * U * U + 10.0 * FMath::Min(1.0, S / 0.12) : 180.0));
		const FVector C(Home.X + Way.X * 16.0 * U, Home.Y + Way.Y * 16.0 * U, Hd.At.Z - Plate * U * U);
		for (int32 N = 0; N < Hd.Pieces.Num(); ++N)
		{
			AWTCDoorPiece* P = Hd.Pieces[N]; if (!P || !Hd.Roles.IsValidIndex(N)) continue; const FName R = Hd.Roles[N];
			if (R == TEXT("cover")) P->SetActorLocationAndRotation(C - Q.RotateVector(Mid), Q);
			else if (R == TEXT("drop")) P->SetActorLocation(Home - FVector(0, 0, 2.25 * FMath::Clamp((S - SNAP) / 0.05, 0.0, 1.0)));
			else if (USceneComponent* G = P->GetRootComponent(); G && G->GetVisibleFlag() != (S < SNAP)) G->SetVisibility(S < SNAP, true);
		}
		auto Once = [&](int32 Key, const TCHAR* Path, const FVector& At, float Loud) { if (Heard.Contains(Key)) return; Heard.Add(Key); if (USoundWave* W = LoadObject<USoundWave>(nullptr, Path)) UGameplayStatics::PlaySoundAtLocation(this, W, At, Loud); };
		if (U >= 1.0) Once(2 * K, TEXT("/Game/Audio/S_Lid_Tink.S_Lid_Tink"), C, 0.6f); if (S >= SNAP) Once(2 * K + 1, TEXT("/Game/Audio/S_Head_Snap.S_Head_Snap"), Hd.At, 0.7f);
	}
}

void AWTCWater::SetOff(int32 Head)
{
	Land(Head); FWTCHead& Hd = Heads[Head]; FHitResult Hit;
	FWTCSpray& P = Sprays.Add(Head); UInstancedStaticMeshComponent* S = MakeDrops();
	if (S)
	{
		FRandomStream R(GetTypeHash(Head)); const bool bSide = FMath::Abs(Hd.Out.Z) < 0.5; const float H = static_cast<float>(FMath::Max(60.0, Hd.At.Z - Hd.Land.Z) / FT); const FVector From = Hd.At - FVector(0, 0, 1.5 * FT);
		// (no farther than the walls: looked for in so many directions)
		constexpr int32 WAYS = 40; float Clear[WAYS]; for (int32 K = 0; K < WAYS; ++K) { const float A = 2.f * UE_PI * (K + 0.5f) / WAYS; const FVector D(FMath::Cos(A), FMath::Sin(A), 0.f); Clear[K] = Trace(From, From + D * (24.0 * FT), false, Hit) ? static_cast<float>(FVector::Dist(From, Hit.ImpactPoint) / FT) - 0.15f : 99.f; }
		TArray<FTransform> At; TArray<float> D; const FVector Tiny(1.e-4); auto Put = [&](const FVector& Q, const FVector& V, float Size, float L, float Kind) { At.Add(FTransform(FQuat::Identity, Q, Tiny)); D.Append({ static_cast<float>(V.X), static_cast<float>(V.Y), static_cast<float>(V.Z), R.FRand(), Size, L, Kind }); };
		for (int32 K = 0; K < DROPS + LANDS + MISTS; ++K)
		{
			// (ft: out by the deflector and down, no two alike; how long each falls; most of it well out, a third nearer in)
			const float A = R.FRandRange(0.f, 2.f * UE_PI), O = 1.5f + 11.f * FMath::Pow(R.FRand(), 0.6f), Vy = 1.f + 5.f * R.FRand() * R.FRand(), L = (-Vy + FMath::Sqrt(Vy * Vy + 64.4f * H)) / 32.2f, F = bSide ? 0.55f : 1.f;
			FVector V = FVector(FMath::Cos(A) * O * F, FMath::Sin(A) * O * F, -Vy) + (bSide ? Hd.Out * 9.0 : FVector::ZeroVector);
			const float Far = static_cast<float>(FVector2D(V).Size()) * L, Way = FMath::Atan2(static_cast<float>(V.Y), static_cast<float>(V.X)) / (2.f * UE_PI), S1 = FMath::Clamp(Clear[FMath::Clamp(FMath::FloorToInt32(FMath::Frac(Way + 1.f) * WAYS), 0, WAYS - 1)] / FMath::Max(Far, 0.1f), 0.f, 1.f); V.X *= S1; V.Y *= S1;
			if (K < DROPS) Put(Hd.At, V * FT, 0.26f + 0.45f * R.FRand() * R.FRand(), L, 0.f);
			else if (K < DROPS + LANDS) { const FVector Q(Hd.At.X + V.X * L * FT, Hd.At.Y + V.Y * L * FT, Hd.Land.Z + 1.0); const float Up = R.FRandRange(70.f, 190.f), B = R.FRandRange(0.f, 2.f * UE_PI), Side = R.FRandRange(15.f, 70.f); Put(Q, FVector(FMath::Cos(B) * Side, FMath::Sin(B) * Side, Up), R.FRandRange(0.18f, 0.4f), 2.f * Up / 981.f, 0.f); }
			else Put(Hd.At + FVector(0, 0, -20.0), FVector(V.X * 0.75, V.Y * 0.75, -0.62 * H / FMath::Max(L, 0.1f)) * FT, R.FRandRange(45.f, 95.f), L * R.FRandRange(1.5f, 2.6f), 1.f);
		}
		Fill(S, At, D); P.Drops = S;
	}
	if (UAudioComponent* V = MakeVoice(TEXT("/Game/Audio/S_Water_Tap.S_Water_Tap"), 0.8f)) { V->SetWorldLocation(Hd.At - FVector(0, 0, 2.0 * FT)); V->SetVolumeMultiplier(0.8f); V->Play(FMath::FRandRange(0.f, 2.f)); P.Voice = V; }
}

/** a tap is opened for the first time: its stream, a round rope of water that loosens as it falls, what leaps up where it lands */
void AWTCWater::SetOffTap(const FWTCVent& Vt)
{
	FWTCSpray& P = Taps.Add(Vt.Unit); UInstancedStaticMeshComponent* S = MakeDrops(); if (!S) return; P.Drops = S; FHitResult H;
	const FVector V0 = FVector(Vt.Out) * FMath::Max(60.0, FMath::Abs(static_cast<double>(Vt.Speed))); FVector At = Vt.At, End = Vt.At; float L = 0.05f;
	for (; L < 1.6f; L += 0.04f) { const FVector Q = Vt.At + V0 * L - FVector(0, 0, 490.7 * L * L); if (L > 0.09f && Trace(At, Q, true, H)) { End = H.ImpactPoint; break; } At = End = Q; }
	FRandomStream R(GetTypeHash(Vt.Unit)); TArray<FTransform> T; TArray<float> D; auto Put = [&](const FVector& Q, const FVector& V, float Size, float Li, float Kind) { T.Add(FTransform(FQuat::Identity, Q, FVector(1.e-4))); D.Append({ static_cast<float>(V.X), static_cast<float>(V.Y), static_cast<float>(V.Z), R.FRand(), Size, Li, Kind }); };
	for (int32 K = 0; K < 260; ++K) Put(FVector(Vt.At) + R.GetUnitVector() * (0.55 * FMath::Sqrt(R.FRand())), V0 + R.GetUnitVector() * R.FRandRange(0.f, K < 200 ? 5.f : 22.f), R.FRandRange(0.35f, 0.75f), L, 0.f);
	for (int32 K = 0; K < 90; ++K) { const float Up = R.FRandRange(60.f, 170.f), B = R.FRandRange(0.f, 2.f * UE_PI), Side = R.FRandRange(20.f, 95.f); Put(End + FVector(0, 0, 0.5), FVector(FMath::Cos(B) * Side, FMath::Sin(B) * Side, Up), R.FRandRange(0.18f, 0.42f), 2.f * Up / 981.f, 0.f); }
	for (int32 K = 0; K < 10; ++K) Put(End + FVector(0, 0, 4.0), FVector(R.FRandRange(-14.f, 14.f), R.FRandRange(-14.f, 14.f), 16.0), R.FRandRange(12.f, 26.f), 1.1f, 1.f);
	Fill(S, T, D); Spots.Add(Vt.Unit, End);
}

/** a drop (or a puff of mist) thrown once, now */
void AWTCWater::Throw(const FVector& At, const FVector& V, float Size, float Life, bool bMist)
{
	if (!Shots) { Shots = MakeDrops(); if (!Shots) return; TArray<FTransform> T; T.Init(FTransform(FQuat::Identity, At, FVector(1.e-4)), SHOTS); TArray<float> D; for (int32 K = 0; K < SHOTS; ++K) D.Append({ 0.f, 0.f, 0.f, -99.f, 0.1f, 0.1f, 2.f }); Fill(Shots, T, D); }
	Shot = (Shot + 1) % SHOTS; const float D[DATA] = { static_cast<float>(V.X), static_cast<float>(V.Y), static_cast<float>(V.Z), static_cast<float>(GetWorld()->GetTimeSeconds()), Size, Life, bMist ? 3.f : 2.f };
	Shots->UpdateInstanceTransform(Shot, FTransform(FQuat::Identity, At, FVector(1.e-4)), true, false, true); Shots->SetCustomData(Shot, MakeArrayView(D, DATA), true);
}

/** drops leap up from where something struck the water or a wall */
void AWTCWater::Splash(const FVector& At, const FVector& N, int32 Count, float Speed, float Size)
{
	for (int32 K = 0; K < Count; ++K) { const FVector V = (N * Rnd.FRandRange(0.5f, 1.3f) + Rnd.GetUnitVector() * Rnd.FRandRange(0.2f, 0.9f)) * Speed; Throw(At + N * 0.6, V, Size * Rnd.FRandRange(0.6f, 1.4f), FMath::Clamp(2.f * static_cast<float>(FMath::Max(20.0, V.Z)) / 981.f, 0.12f, 0.6f), false); }
}

bool AWTCWater::Wade(const FVector& Foot, float Yaw, float Hard)
{
	const double D = Field.DepthAt(ToFt(Foot)); if (D < FWTCField::FILM * 0.4) return false;
	Ring = (Ring + 1) % RINGS; ++RingsMade; Rings[Ring] = FVector4(Foot.X, Foot.Y, 0.0, FMath::Min(1.0, 0.4 + 0.35 * Hard + D * 2.0)); const double A = FMath::DegreesToRadians(static_cast<double>(Yaw)); Feet[Ring] = FVector4(FMath::Cos(A), FMath::Sin(A), D, 0.0);
	// (thrown out all round the sole, low and forward, more of it the deeper and the harder)
	const FVector F(FMath::Cos(A), FMath::Sin(A), 0.0), R(-F.Y, F.X, 0.0); const int32 N = FMath::Clamp(static_cast<int32>(5.f + 9.f * Hard + D * 160.0), 5, 34);
	for (int32 K = 0; K < N; ++K) { const float B = Rnd.FRandRange(0.f, 2.f * UE_PI), S = Rnd.FRandRange(25.f, 70.f + 60.f * Hard), Up = Rnd.FRandRange(40.f, 90.f + 60.f * Hard); const FVector E = F * FMath::Cos(B) + R * FMath::Sin(B); Throw(Foot + F * (FMath::Cos(B) * 13.0) + R * (FMath::Sin(B) * 5.0) + FVector(0, 0, 0.8), E * S + F * (18.0 * Hard) + FVector(0, 0, Up), Rnd.FRandRange(0.2f, 0.45f), 2.f * Up / 981.f, false); }
	const TCHAR* Sounds[] = { TEXT("/Game/Audio/S_Water_Wade.S_Water_Wade"), TEXT("/Game/Audio/S_Water_Wade2.S_Water_Wade2"), TEXT("/Game/Audio/S_Water_Wade3.S_Water_Wade3") };
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, Sounds[RingsMade % 3])) UGameplayStatics::PlaySoundAtLocation(this, W, Foot, FMath::Clamp(0.3f + 0.35f * Hard + static_cast<float>(D) * 2.f, 0.3f, 1.f), Rnd.FRandRange(0.9f, 1.12f) - FMath::Min(0.22f, static_cast<float>(D)));
	return true;
}

/** the water's surface: a square between every four places, as wet as they are; only the tiles where something has changed are made anew */
void AWTCWater::Draw()
{
	const FWTCField& F = Field; Shown.SetNumZeroed(F.X.Num()); TSet<FIntVector> Dirty; const double Least = FWTCField::FILM * 0.1;
	auto TileOf = [&F](int32 N, int32 Dx, int32 Dy) { return FIntVector(FMath::FloorToInt32((F.X[N] / FWTCField::CELL + Dx) / TILE), FMath::FloorToInt32((F.Y[N] / FWTCField::CELL + Dy) / TILE), FMath::FloorToInt32((F.Floor[N] + 1.0) / STOREY)); };
	auto Touch = [&](int32 N) { if (FMath::Abs(static_cast<float>(F.D[N]) - Shown[N]) < 0.04f * FWTCField::FILM + 0.03f * Shown[N]) return; Shown[N] = static_cast<float>(F.D[N]); for (int32 K = 0; K < 4; ++K) Dirty.Add(TileOf(N, -(K & 1), -(K >> 1))); };
	for (const int32 N : F.Wet) { Touch(N); WasWet.Add(N); }
	for (auto It = WasWet.CreateIterator(); It; ++It) if (!F.Wet.Contains(*It)) { Shown[*It] += 1.f; Touch(*It); It.RemoveCurrent(); }
	if (Dirty.IsEmpty()) return;
	struct FBuild { TArray<FVector> V, N; TArray<int32> I; TArray<FVector2D> U; TArray<FColor> C; TArray<FProcMeshTangent> T; }; TMap<FIntVector, FBuild> Make; for (const FIntVector& D : Dirty) Make.Add(D);
	for (const int32 C : F.Wet)
	{
		if (F.D[C] < Least) continue;
		for (int32 Q = 0; Q < 4; ++Q)   // (the four squares this place has a corner in)
		{
			const int32 Cx = -(Q & 1), Cy = -(Q >> 1); FBuild* B = Make.Find(TileOf(C, Cx, Cy)); if (!B) continue;
			int32 L[4], First = MAX_int32; for (int32 K = 0; K < 4; ++K) { const int32 A = Cx + (K & 1), E = Cy + (K >> 1); L[K] = A || E ? F.Joined(C, A, E) : C; if (L[K] >= 0 && F.D[L[K]] >= Least) First = FMath::Min(First, L[K]); }
			if (First != C) continue;
			const int32 At = B->V.Num();
			for (int32 K = 0; K < 4; ++K)
			{
				// (water that stands goes level to its wall; a film ends in nothing)
				const bool bLevel = L[K] < 0 && F.D[C] > 0.08; const int32 M = bLevel ? C : L[K]; const double Z = M < 0 ? F.Floor[C] : F.Floor[M] + FMath::Max(0.0, F.D[M] - 2.0 * FWTCField::FILM);
				B->V.Add(FVector(F.X[C] + (Cx + (K & 1)) * FWTCField::CELL, F.Y[C] + (Cy + (K >> 1)) * FWTCField::CELL, Z + 0.012) * FT); B->N.Add(FVector::UpVector); B->T.Add(FProcMeshTangent(1.f, 0.f, 0.f)); B->U.Add(M < 0 ? FVector2D::ZeroVector : FVector2D(FMath::Min(1.0, F.D[M] / FWTCField::FILM), F.D[M]));
			}
			for (const int32 K : { 0, 2, 1, 1, 2, 3 }) B->I.Add(At + K);
		}
	}
	for (auto& M : Make)
	{
		FWTCSheet& S = Sheets.FindOrAdd(M.Key); FBuild& B = M.Value; const int32 N = B.I.Num() / 6;
		if (!S.Mesh)
		{
			if (!N) continue;
			UProceduralMeshComponent* P = NewObject<UProceduralMeshComponent>(this); P->SetMobility(EComponentMobility::Movable); P->SetCollisionEnabled(ECollisionEnabled::NoCollision); P->SetCastShadow(false); P->bVisibleInRayTracing = false; P->bAffectDynamicIndirectLighting = false; P->bAffectDistanceFieldLighting = false;
			P->SetupAttachment(RootComponent); P->RegisterComponent(); S.Mesh = P;
		}
		for (int32 K = 0; K < Wets.Num(); ++K)
		{
			if (!N) S.Mesh->ClearMeshSection(K);
			else if (N == S.Quads) S.Mesh->UpdateMeshSection(K, B.V, B.N, B.U, B.C, B.T);
			else { S.Mesh->CreateMeshSection(K, B.V, B.I, B.N, B.U, B.C, B.T, false); S.Mesh->SetMaterial(K, Wets[K]); }
		}
		S.Quads = N;
	}
}

/** what goes over an edge: its drops, and its sound where the most of it lands */
void AWTCWater::DrawFalls()
{
	TArray<const FWTCFieldFall*> L; for (const auto& F : Field.Falls) L.Add(&F.Value); L.Sort([](const FWTCFieldFall& A, const FWTCFieldFall& B) { return A.Q > B.Q; });
	if (L.IsEmpty()) { if (FallDrops && FallDrops->GetInstanceCount()) FallDrops->ClearInstances(); if (FallVoice && FallVoice->IsPlaying()) FallVoice->FadeOut(0.6f, 0.f); return; }
	if (!FallDrops) FallDrops = MakeDrops(); if (!FallDrops) return;
	FallDrops->ClearInstances(); double All = 0.0; TArray<FTransform> At; TArray<float> Num;
	for (int32 K = 0; K < L.Num(); ++K)
	{
		const FWTCFieldFall& F = *L[K]; All += F.Q; if (K >= 40 || FluidHas(F.To * FT)) continue;
		FRandomStream R(GetTypeHash(FIntPoint(FMath::RoundToInt32(F.From.X * 4), FMath::RoundToInt32(F.From.Y * 4)))); const double H = FMath::Max(0.3, F.From.Z - F.To.Z); const FVector Side(-F.Way.Y, F.Way.X, 0.0); const float Lt = static_cast<float>(FMath::Sqrt(H / 16.1));
		auto Put = [&](const FVector& Q, const FVector& V, float Size, float Li, float Kind) { At.Add(FTransform(FQuat::Identity, Q * FT, FVector(1.e-4))); Num.Append({ static_cast<float>(V.X * FT), static_cast<float>(V.Y * FT), static_cast<float>(V.Z * FT), R.FRand(), Size, Li, Kind }); };
		const int32 N = FMath::Min(150, 10 + static_cast<int32>(F.Q * 22000.0));
		for (int32 J = 0; J < N; ++J) Put(F.From + Side * R.FRandRange(-0.25f, 0.25f), F.Way * R.FRandRange(0.3f, 0.7f), R.FRandRange(0.28f, 0.7f), Lt, 0.f);
		for (int32 J = 0; J < N / 4; ++J) { const float Up = R.FRandRange(2.f, 5.5f), B = R.FRandRange(0.f, 2.f * UE_PI), S = R.FRandRange(0.6f, 2.8f); Put(F.To + Side * R.FRandRange(-0.3f, 0.3f) + F.Way * (0.5 * Lt) + FVector(0, 0, 0.03), FVector(FMath::Cos(B) * S, FMath::Sin(B) * S, Up), R.FRandRange(0.2f, 0.4f), Up / 16.1f, 0.f); }
		for (int32 J = 0; J < N / 24; ++J) Put(F.To + FVector(0, 0, 0.2), FVector(R.FRandRange(-0.6f, 0.6f), R.FRandRange(-0.6f, 0.6f), 0.8), R.FRandRange(20.f, 45.f), 1.4f, 1.f);
	}
	Fill(FallDrops, At, Num);
	if (!FallVoice) FallVoice = MakeVoice(TEXT("/Game/Audio/S_Water_Tap.S_Water_Tap"), 0.7f);
	if (FallVoice) { FallVoice->SetWorldLocation(L[0]->To * FT + FVector(0, 0, FT)); FallVoice->SetVolumeMultiplier(FMath::Clamp(static_cast<float>(FMath::Sqrt(All / HEAD)), 0.1f, 0.9f)); if (!FallVoice->IsPlaying()) FallVoice->Play(); }
}

// ---- in hand

int32 AWTCWater::HeldBy(const AWTCCharacter* Who) const { return Who ? States.IndexOfByPredicate([Who](const FWTCItemState& S) { return S.By == Who; }) : INDEX_NONE; }
FVector AWTCWater::GetItemAt(int32 Item) const { return States.IsValidIndex(Item) ? States[Item].bHome ? Items[Item].Home : FVector(States[Item].At) : FVector::ZeroVector; }

int32 AWTCWater::ItemInView(const FVector& Eye, const FVector& Look, float Clear, const AWTCCharacter* Who) const
{
	int32 Best = -1; double Off = 1.0;
	for (int32 K = 0; K < States.Num() && K < Items.Num(); ++K)
	{
		// (the bucket whose mop one has in the hand: to wring it out there)
		const FWTCItem& I = Items[K]; const bool bMine = States[K].By && States[K].By == Who && I.Kind == TEXT("mop"); if ((States[K].By && !bMine) || (!I.Layer.IsEmpty() && !UWTCSettings::Read().IsLayerShown(I.Layer))) continue;
		if (bMine && AtBasin(K, Who)) return K;
		const double Tall = bMine ? 1.7 * FT : I.Height; const FVector H = GetItemAt(K), Q = H + FVector(0, 0, Tall * 0.5) - Eye; const double T = FVector::DotProduct(Q, Look); if (T < 0.3 * FT || T > (bMine ? 8.6f * FT : HAND) || (!bMine && T > Clear + I.Reach + 0.15 * FT)) continue;
		const FVector P = Eye + Look * T; const double D = FMath::Max(FVector::Dist2D(P, H) / I.Reach, FMath::Abs(P.Z - H.Z - Tall * 0.5) / (Tall * 0.5 + 0.15 * FT)); if (D < Off) { Off = D; Best = K; }
	}
	return Best;
}

bool AWTCWater::NearHome(int32 Item, const AWTCCharacter* Who) const { FVector E; FRotator R; Who->EyeOf(E, R); const FVector H = Items[Item].Home; return FVector::Dist2D(H, E) < 4.5 * FT && FMath::Abs(H.Z - (E.Z - 5.4 * FT)) < 5.0 * FT; }

FString AWTCWater::ItemHint(int32 Item) const
{
	if (!Items.IsValidIndex(Item)) return FString();
	const FWTCItemState& S = States[Item]; const bool bMop = Items[Item].Kind == TEXT("mop");
	if (bMop && S.By && IsPouring(Item)) return FString();
	if (bMop && S.By && AtBasin(Item, S.By)) return FString::Printf(TEXT("E   pour the bucket out into the mop basin (%.0f gallons)"), FMath::Max(1.f, S.Level));
	if (bMop && S.By) return S.Level + S.Soak > TUB - 0.3f ? FString(TEXT("the bucket is full: back to the closet with it, pour it out into the mop basin there")) : S.Soak > 0.12f ? FString(TEXT("E   wring the mop out")) : FString(TEXT("E   put the mop back in its bucket"));
	return TEXT("E   take ") + Items[Item].Name + (Items[Item].Kind == TEXT("extinguisher") && S.Left <= 0.01f ? TEXT("\nempty") : TEXT(""));
}

FString AWTCWater::HandHint(const AWTCCharacter* Who) const
{
	const int32 K = HeldBy(Who); if (K < 0) return FString(); const FWTCItemState& S = States[K]; const bool bMop = Items[K].Kind == TEXT("mop");
	if (Items[K].Kind == TEXT("broom")) return FString(TEXT("hold the left mouse button to sweep   \u00B7   E   ")) + (NearHome(K, Who) ? TEXT("put it back") : TEXT("set it down"));
	const FString Does = bMop ? (S.Soak >= SOAKED - 0.01 ? FString(TEXT("the mop is soaked: look at its bucket and wring it out (E)")) : S.Soak > 0.35f ? FString::Printf(TEXT("hold the left mouse button to mop   \u00B7   the mop is %d%% full"), FMath::RoundToInt32(100.f * S.Soak / SOAKED)) : FString(TEXT("hold the left mouse button to mop")))
		: S.Left > 0.01f ? FString::Printf(TEXT("hold the left mouse button to spray, %.1f of %.1f gallons left"), S.Left, Items[K].Holds) : FString(TEXT("empty"));
	return Does + TEXT("   \u00B7   E   ") + (NearHome(K, Who) ? TEXT("put it back") : bMop ? TEXT("leave it in its bucket") : TEXT("set it down"));
}

bool AWTCWater::Ground(const FVector& From, float Reach, FVector& At) const
{
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCItemFoot), true); for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It) Q.AddIgnoredActor(*It); for (const FWTCItem& I : Items) for (const auto& P : I.Pieces) if (P) Q.AddIgnoredActor(P);
	FHitResult H; if (!GetWorld()->LineTraceSingleByChannel(H, From, From - FVector(0, 0, Reach), ECC_Visibility, Q)) return false; At = H.ImpactPoint; return true;
}

void AWTCWater::Take(int32 Item, AWTCCharacter* Who)
{
	if (!HasAuthority() || !Who || !States.IsValidIndex(Item)) return;
	FWTCItemState& S = States[Item];
	if (S.By == Who)      // (its own bucket: the mop is wrung out in it, or left there)
	{
		if (IsPouring(Item)) return;
		if (AtBasin(Item, Who)) { ++S.Poured; UE_LOG(LogWTCWater, Display, TEXT("%s: its bucket poured out, %.1f gallons"), *Items[Item].Name, S.Level); return; }
		if (S.Soak <= 0.12f) { PutDown(Who); return; }
		if (S.Level + S.Soak > TUB - 0.3f || Here[Item].Wring < WRUNG) return;
		S.Level += S.Soak - 0.06f; S.Soak = 0.06f; ++S.Wrung; UE_LOG(LogWTCWater, Display, TEXT("%s: wrung out, %.1f gallons in the bucket"), *Items[Item].Name, S.Level); return;
	}
	if (S.By) return;
	PutDown(Who); if (S.bHome) { S.At = Items[Item].Home; S.Yaw = 0.f; } S.By = Who; S.bHome = false; S.bWork = false; Here[Item].Trail.Reset(); UE_LOG(LogWTCWater, Display, TEXT("%s: taken"), *Items[Item].Name);
}

void AWTCWater::Work(AWTCCharacter* Who, bool bOn) { if (HasAuthority()) if (const int32 K = HeldBy(Who); K >= 0) States[K].bWork = bOn; }

void AWTCWater::PutDown(AWTCCharacter* Who)
{
	const int32 K = HeldBy(Who); if (!HasAuthority() || K < 0) return;
	if (IsPouring(K)) { States[K].Level = 0.f; Here[K].Pour = 99.f; }
	FWTCItemState& S = States[K]; const bool bMop = Items[K].Kind == TEXT("mop"); S.bHome = NearHome(K, Who); S.By = nullptr; S.bWork = false; UE_LOG(LogWTCWater, Display, TEXT("%s: %s"), *Items[K].Name, S.bHome ? TEXT("put back") : TEXT("set down"));
	if (S.bHome) { S.At = Items[K].Home; S.Yaw = 0.f; return; }      // (v2.20.18, the user: "it would be nice if the player had to actually dump the mop bucket": put back it stays as full as it is)
	if (bMop) return;      // (it stands in its bucket, where that is)
	FVector E; FRotator R; Who->EyeOf(E, R); const FVector F = FRotator(0, R.Yaw, 0).Vector(), Low = E - FVector(0, 0, 3.9 * FT); FHitResult H; if (Past.GetIgnoredSourceObjects().IsEmpty()) FindPast();
	const FVector O = Trace(Low, Low + F * (2.2 * FT), false, H) ? Low : Low + F * (1.6 * FT); FVector G; S.At = Ground(O, 8.f * FTF, G) ? G : O - FVector(0, 0, 1.5 * FT); S.Yaw = R.Yaw + 90.f;
}

/** the pieces of one part of an item: put where T takes them (their own points are about the item's foot) */
void AWTCWater::Pose(int32 Item, FName Part, const FTransform& T, bool bShow, bool bSolid)
{
	const FWTCItem& I = Items[Item];
	for (int32 N = 0; N < I.Pieces.Num(); ++N)
	{
		AWTCDoorPiece* P = I.Pieces[N]; if (!P || (I.Roles.IsValidIndex(N) ? I.Roles[N] : FName()) != Part) continue;
		if (const bool bStop = bSolid && bShow && !P->IsHidden(); P->GetActorEnableCollision() != bStop) P->SetActorEnableCollision(bStop);   // (v2.22.9: hidden with its layer it stops nobody)
		if (USceneComponent* C = P->GetRootComponent(); C && C->GetVisibleFlag() != bShow) C->SetVisibility(bShow, true);
		if (bShow && !P->GetActorTransform().Equals(T, 0.005)) P->SetActorTransform(T);
	}
}

/** the bucket with its wringer (Press: how far the lever is down, 0 .. 1) and the water in it */
void AWTCWater::PoseBucket(int32 Item, const FTransform& B, float Press, bool bSolid)
{
	const FVector Pv = Mark(Item, TEXT("pivot")), Low = Mark(Item, TEXT("low")), Full = Mark(Item, TEXT("full")), Grow = Mark(Item, TEXT("grow")) / FT; const FQuat Q(FVector::YAxisVector, FMath::DegreesToRadians(72.0 * Press));
	Pose(Item, TEXT("bucket"), B, true, bSolid); Pose(Item, TEXT("lever"), FTransform(Q, Pv - Q.RotateVector(Pv)) * B, true, bSolid); Pose(Item, TEXT("jaw"), FTransform(Mark(Item, TEXT("press")) * Press) * B, true, bSolid);
	const double L = FMath::Clamp(static_cast<double>(States[Item].Level) / TUB, 0.0, 1.0); const FVector Sc(FMath::Lerp(1.0, Grow.X, L), FMath::Lerp(1.0, Grow.Y, L), 1.0);
	Pose(Item, TEXT("water"), FTransform(FQuat::Identity, FVector(0, 0, FMath::Lerp(0.0, Full.Z - Low.Z, L)), Sc) * B, States[Item].Level > 0.2f, false);
}

bool AWTCWater::IsPouring(int32 Item) const { return Here.IsValidIndex(Item) && Here[Item].Pour < POURED; }

int32 AWTCWater::BasinOf(int32 Item, const AWTCCharacter* Who) const
{
	if (!Who || !States.IsValidIndex(Item) || States[Item].By != Who || States[Item].Level < 0.3f || Items[Item].Kind != TEXT("mop")) return -1;
	FVector E; FRotator R; Who->EyeOf(E, R); const FVector F = R.Vector(); if (F.Z > -0.05) return -1;
	for (int32 B = 0; B < Basins.Num(); ++B)
	{
		const FVector C = Basins[B].At, Half = Basins[B].Half; if (E.Z < C.Z || FVector::Dist2D(States[Item].At, C) > 10.0 * FT) continue;
		const double T = (C.Z - E.Z) / F.Z; const FVector P = E + F * T; if (T < 7.0 * FT && FMath::Abs(P.X - C.X) < Half.X + 0.2 * FT && FMath::Abs(P.Y - C.Y) < Half.Y + 0.2 * FT) return B;
	}
	return -1;
}

bool AWTCWater::AtBasin(int32 Item, const AWTCCharacter* Who) const { return BasinOf(Item, Who) >= 0; }

/** the bucket taken up from the floor, tilted over the basin's rim till it is empty, set down again; the mop stands against the wall meanwhile.  False: it is not being poured out */
bool AWTCWater::PourOut(int32 K, float Dt)
{
	FWTCItemState& S = States[K]; FWTCItemHere& Q = Here[K]; if (!Basins.Num()) return false;
	if (Q.Poured != S.Poured) { FVector E0; FRotator R0; S.By->EyeOf(E0, R0); Q.Basin = 0; for (int32 B = 1; B < Basins.Num(); ++B) if (FVector::Dist(Basins[B].At, E0) < FVector::Dist(Basins[Q.Basin].At, E0)) Q.Basin = B; }
	const FVector C = Basins[Q.Basin].At;
	if (Q.Poured != S.Poured) { Q.Poured = S.Poured; Q.Pour = 0.f; Q.PourFrom = FMath::Max(S.Level, 0.5f); FVector E; FRotator R; S.By->EyeOf(E, R); const FVector D = C - E; Q.PourYaw = static_cast<float>(FMath::RadiansToDegrees(FMath::Atan2(D.Y, D.X))); }
	if (Q.Pour >= POURED) return false;
	Q.Pour += Dt; const float T = Q.Pour, Up = FMath::SmoothStep(0.f, LIFT1, T) * (1.f - FMath::SmoothStep(BACK1 - 0.35f, POURED, T)), Tilt = FMath::SmoothStep(TILT0, TILT1, T) * (1.f - FMath::SmoothStep(BACK0, BACK1, T)), Rad = FMath::DegreesToRadians(108.f * Tilt);
	const FVector Way = FRotator(0, Q.PourYaw, 0).Vector(), Lip = Mark(K, TEXT("lip")); const FQuat Yaw(FRotator(0, Q.PourYaw, 0).Quaternion()), Turn(FVector::YAxisVector, Rad);
	// (its lip half a foot over the rim, a little short of the basin's middle; upright it is held before the rim)
	const FVector Over = C - Way * (0.25 * FT) + FVector(0, 0, 0.5 * FT) - Yaw.RotateVector(Turn.RotateVector(Lip)), Before = C - Way * (Lip.X + 1.35 * FT) + FVector(0, 0, 0.5 * FT); FTransform B(FRotator(0.0, Q.Yaw, 0.0), Q.At), To(Yaw * Turn, FMath::Lerp(Before, Over, static_cast<double>(FMath::SmoothStep(0.f, 0.6f, Tilt)))), M; M.Blend(B, To, Up); PoseBucket(K, M, 0.f, false);
	const float Out = FMath::Clamp((T - POUR0) / (POUR1 - POUR0), 0.f, 1.f); if (HasAuthority()) S.Level = Q.PourFrom * (1.f - Out); const bool bRuns = Out > 0.f && Out < 1.f;
	if (bRuns)
	{	// (a sheet of dirty water off the lip, down into the basin; it runs off through its strainer)
		const FVector L = M.TransformPosition(Lip), Side(-Way.Y, Way.X, 0.0); const float Much = FMath::Min(1.f, Q.PourFrom / 5.f) * (1.f - 0.6f * Out); const int32 N = FMath::FloorToInt32(Dt * 700.f * Much + Rnd.FRand()); const double Drop = FMath::Max(8.0, L.Z - (C.Z - 0.55 * FT)); const float Life = static_cast<float>(FMath::Sqrt(2.0 * Drop / 981.0));
		for (int32 J = 0; J < N; ++J) Throw(L + Side * Rnd.FRandRange(-9.f, 9.f) * (1.f - 0.5f * Out), Way * Rnd.FRandRange(18.f, 42.f) + FVector(0, 0, -20.0), Rnd.FRandRange(0.55f, 1.1f), Life, false);
		if (Rnd.FRand() < Dt * 60.f * Much) Splash(FVector(L.X, L.Y, C.Z - 0.5 * FT) + Way * 14.0, FVector::UpVector, 2, 95.f, 0.5f);
	}
	if (bRuns && !PourVoice) PourVoice = MakeVoice(TEXT("/Game/Audio/S_Water_Tap.S_Water_Tap"), 0.62f);
	if (PourVoice) { PourVoice->SetWorldLocation(C); if (bRuns && !PourVoice->IsPlaying()) { PourVoice->SetVolumeMultiplier(1.f); PourVoice->Play(); } else if (!bRuns && PourVoice->IsPlaying()) PourVoice->FadeOut(0.35f, 0.f); }
	return true;
}

/** the bucket rolls after the one who has its mop: along the way that one has gone, so never through a wall, at the length of a mop's handle */
void AWTCWater::Follow(int32 Item, float Dt)
{
	FWTCItemState& S = States[Item]; FWTCItemHere& Q = Here[Item]; FVector E; FRotator R; S.By->EyeOf(E, R); const FVector F = S.By->GetFeet(); TArray<FVector>& W = Q.Trail; Q.Speed = 0.f;
	if (W.IsEmpty()) W.Add(S.At);
	const FVector Last = W.Last();
	if (FVector::Dist2D(Last, F) > 12.0 * FT) { const FVector B = F - FRotator(0, R.Yaw, 0).Vector() * (3.0 * FT); FHitResult H; FVector G; S.At = !Trace(F + FVector(0, 0, 2.0 * FT), B + FVector(0, 0, 2.0 * FT), false, H) && Ground(B + FVector(0, 0, 1.5 * FT), 4.f * FTF, G) ? G : F; W = { S.At }; return; }      // (one was put elsewhere)
	if (!S.By->IsFlying() && FVector::Dist2D(Last, F) > 0.25 * FT)
	{
		for (int32 K = 0; K + 1 < W.Num(); ++K) if (FVector::Dist2D(W[K], F) < 0.7 * FT && FMath::Abs(W[K].Z - F.Z) < 2.0 * FT) { W.SetNum(K + 1); break; }      // (a way that comes back on itself is cut short)
		W.Add(F); if (W.Num() > 400) W.RemoveAt(0);
	}
	double Len = FVector::Dist2D(S.At, W[0]); for (int32 K = 0; K + 1 < W.Num(); ++K) Len += FVector::Dist2D(W[K], W[K + 1]);
	Q.bRolls = Q.bRolls ? Len > LEASH + 1.0 : Len > LEASH + SLACK;
	if (!Q.bRolls) Q.Pace = 0.f;
	if (Q.bRolls)
	{	// (v2.21.10, the user: "smoother animations": it gathers way and loses it, as what rolls does)
		const float Want = static_cast<float>(FMath::Min(4.5 * (Len - LEASH), 17.0 * FT)); Q.Pace = Want > Q.Pace ? FMath::FInterpConstantTo(Q.Pace, Want, Dt, 16.f * FTF) : FMath::FInterpTo(Q.Pace, Want, Dt, 9.f); double Go = FMath::Min(Len - LEASH, static_cast<double>(Q.Pace) * Dt); Q.Speed = static_cast<float>(Go / FMath::Max(Dt, 1.e-3f)); FVector To = S.At;
		while (Go > 0.0 && !W.IsEmpty()) { const double D = FVector::Dist2D(To, W[0]); if (D <= Go && W.Num() > 1) { Go -= D; To = W[0]; W.RemoveAt(0); continue; } if (D > 0.01) { const FVector Dir = (W[0] - To).GetSafeNormal2D(); To += Dir * FMath::Min(Go, D); To.Z = FMath::Abs(To.Z - W[0].Z) > 4.0 * FT ? W[0].Z : To.Z; } break; }
		const FVector By = To - S.At; if (By.SizeSquared2D() > 1.e-4) S.Yaw += FMath::FindDeltaAngleDegrees(S.Yaw, static_cast<float>(FMath::RadiansToDegrees(FMath::Atan2(By.Y, By.X)))) * FMath::Min(1.f, Dt * FMath::Min(6.f, Q.Speed * 0.05f));
		S.At = To;
	}
	FVector G; if (Ground(FVector(S.At) + FVector(0, 0, 1.3 * FT), 4.5f * FTF, G)) { FVector A = S.At; A.Z = FMath::Abs(G.Z - A.Z) > 1.2 * FT ? G.Z : FMath::FInterpTo(A.Z, G.Z, Dt, 22.0); S.At = A; }      // (the floor under it, a car's too)
}

/** one of a few takes of a sound, at a place */
void AWTCWater::OneOf(const TCHAR* Name, int32 Takes, const FVector& At, float Volume)
{
	const FString N = FString(Name) + FString::FromInt(1 + Rnd.RandHelper(Takes)); if (USoundWave* W = LoadObject<USoundWave>(nullptr, *(TEXT("/Game/Audio/") + N + TEXT(".") + N), nullptr, LOAD_NoWarn | LOAD_Quiet)) UGameplayStatics::PlaySoundAtLocation(this, W, At, Volume, Rnd.FRandRange(0.94f, 1.06f));
}

FTransform AWTCWater::Wield(int32 K, float Dt, bool bWork, FVector& O)
{
	const FWTCItemState& S = States[K]; FWTCItemHere& Q = Here[K]; const bool bBroom = Items[K].Kind == TEXT("broom"); FVector E; FRotator R; S.By->EyeOf(E, R); const FVector F = R.Vector(), Flat = FRotator(0, R.Yaw, 0).Vector(), Side(-Flat.Y, Flat.X, 0.0), Up0 = Mark(K, TEXT("up")).GetSafeNormal(), X0 = Mark(K, TEXT("across")).GetSafeNormal(), C0 = Mark(K, TEXT("clamp")); FHitResult H; const double High = Mark(K, TEXT("foot")).Z, Far = bBroom ? 2.1 : 2.8;
	// its foot on the floor before the feet, where one looks (a broom, short in the handle, always as near)
	O = E + Flat * ((Far + 0.2) * FT) - FVector(0, 0, 5.4 * FT); if (!bBroom && F.Z < -0.15 && Trace(E, E + F * (6.5 * FT), true, H) && H.ImpactNormal.Z > 0.6) O = H.ImpactPoint; else if (FVector Foot; !bBroom && F.Z < -0.15 && H.bBlockingHit && Ground(H.ImpactPoint + H.ImpactNormal * 11.0, 9.f * FTF, Foot)) O = Foot; /* (looking at a wall: the floor before it) */ else if (FVector G; Ground(E + Flat * (Far * FT), 9.f * FTF, G)) O = G;
	// (it comes after the eyes: a thing of some weight, slid over the floor)
	if (!Q.bFoot || FVector::Dist(Q.Foot, O) > 5.0 * FT) { Q.Foot = O; Q.bFoot = true; } else { Q.Foot = FVector(FMath::Vector2DInterpTo(FVector2D(Q.Foot), FVector2D(O), Dt, 13.f), FMath::FInterpTo(Q.Foot.Z, O.Z, Dt, 20.0)); } O = Q.Foot;
	Q.Swing = FMath::FInterpTo(Q.Swing, bWork ? 1.f : 0.f, Dt, 6.f); if (Q.Swing < 0.01f) { Q.Stroke = 0.f; Q.bStroke = bWork; } else { const float Was = Q.Stroke; Q.Stroke += Dt * (bBroom ? 5.2f : 4.0f) * Q.Swing; if (bBroom ? FMath::FloorToInt(Was / (2.f * UE_PI)) != FMath::FloorToInt(Q.Stroke / (2.f * UE_PI)) : FMath::FloorToInt(Was / UE_PI + 0.5f) != FMath::FloorToInt(Q.Stroke / UE_PI + 0.5f)) Q.bStroke = bWork; }
	const double Ph = Q.Stroke, W = Q.Swing;
	if (bBroom) { const double P = FMath::Fmod(Ph, 2.0 * UE_PI), Go = P < UE_PI ? FMath::Cos(P) : -FMath::Cos(P - UE_PI), Lift = P < UE_PI ? 0.0 : FMath::Sin(P - UE_PI); O += (Side * (Go * 0.72 * FT) + FVector(0, 0, Lift * 0.16 * FT)) * W; }      // (one stroke along the floor, back through the air)
	else O += (Side * (FMath::Sin(Ph) * 0.95 * FT) + Flat * (FMath::Sin(2.0 * Ph) * 0.17 * FT)) * W;      // (an eight, as one mops)
	{ const double Hi = bBroom ? 22.0 : 14.0, Rad = bBroom ? 13.0 : 11.0; const FVector A(E.X, E.Y, O.Z + Hi), M = O + FVector(0, 0, Hi); O += (M - A) * (Way(A, M, Rad) - 1.0); }      // (before a wall, not in it)
	const bool bEyes = S.By->IsLocallyControlled() && S.By->GetPerson() == 0; const double Low = bBroom ? 0.45 * FT : 0.0; FVector Hand = bEyes ? E + Side * (0.36 * FT) + Flat * ((bBroom ? 1.0 : 1.22) * FT) - FVector(0, 0, 1.6 * FT + Low * 0.4) : E + Side * (0.39 * FT) + Flat * (0.66 * FT) - FVector(0, 0, 0.96 * FT + Low); Hand += Side * (FMath::Sin(Ph) * 0.10 * FT * W); { const FVector A(E.X, E.Y, Hand.Z); Hand = A + (Hand - A) * Way(A, Hand, 7.0); }
	const FVector C = O + FVector(0, 0, High + 0.3), D = (Hand - C).GetSafeNormal(), Wide = bBroom ? Flat : Side, X = (Wide - D * FVector::DotProduct(Wide, D)).GetSafeNormal();
	const FQuat Qh = FRotationMatrix::MakeFromXZ(X, D).ToQuat() * FRotationMatrix::MakeFromXZ(X0, Up0).ToQuat().Inverse(); return FTransform(Qh, C - Qh.RotateVector(C0));
}

void AWTCWater::CarryBroom(int32 K, float Dt)
{
	FWTCItemState& S = States[K]; FWTCItemHere& Q = Here[K]; FVector O; const FTransform Handle = Wield(K, Dt, S.bWork, O); Pose(K, TEXT("handle"), Handle, true, false);
	if (S.bWork && Q.bStroke) OneOf(TEXT("S_Broom_Sweep_"), 3, O, 0.8f);
	Q.bStroke = false; if (HasAuthority()) S.At = O;
}

/** each string a chain of eight points held at the clamp: it falls, drags on the floor, is drawn after the mop; thirty-six of them, looped cotton as thick as a pencil */
void AWTCWater::DrawStrings(int32 K, const FTransform& Handle, double Floor, float Dt, const FTransform* Bucket, float Pressed, float Shut)
{
	constexpr int32 N = 64, J = 8, M = 6; constexpr double Rs = 0.42, In = 2.54 * 1.25; FWTCItemHere& Q = Here[K]; const FVector C0 = Mark(K, TEXT("clamp")), Up = Mark(K, TEXT("up")).GetSafeNormal(), X = Mark(K, TEXT("across")).GetSafeNormal(), Y = FVector::CrossProduct(Up, X);
	auto Root = [&](int32 S) { const double U = (S % (N / 2) - (N / 2 - 1) * 0.5) / ((N / 2 - 1) * 0.5), B = S < N / 2 ? -1.0 : 1.0; return Handle.TransformPosition(C0 - Up * (0.55 * In) + X * (U * 2.35 * In) + Y * (B * 0.28 * In)); };
	auto Out = [&](int32 S) { const double U = (S % (N / 2) - (N / 2 - 1) * 0.5) / ((N / 2 - 1) * 0.5), B = S < N / 2 ? -1.0 : 1.0; FVector D = Handle.TransformVectorNoScale(X * (U * 1.1) + Y * (B * (0.75 + 0.2 * FMath::Sin(S * 7.7)))); D.Z = 0.0; return D.GetSafeNormal(); };
	auto Seg = [&](int32 S) { return (12.2 + 1.5 * FMath::Sin(S * 12.9898)) * In / (J - 1); }; const FVector A0 = Handle.TransformPosition(C0);
	if (Q.Cord.Num() != N * J || FVector::Dist(Q.Cord[0], Root(0)) > 120.0) { Q.Cord.SetNum(N * J); for (int32 S = 0; S < N; ++S) for (int32 I = 0; I < J; ++I) { FVector P = Root(S) - FVector(0, 0, Seg(S) * I) + Out(S) * (0.4 * I); if (P.Z < Floor + Rs) { P += Out(S) * (Floor + Rs - P.Z); P.Z = Floor + Rs; } Q.Cord[S * J + I] = P; } Q.CordWas = Q.Cord; Q.Owed = 0.f; }
	constexpr float H = 1.f / 120.f; Q.Owed = FMath::Min(Q.Owed + Dt, 0.05f);
	for (; Q.Owed >= H; Q.Owed -= H) for (int32 S = 0; S < N; ++S)
	{
		FVector* P = &Q.Cord[S * J]; FVector* W = &Q.CordWas[S * J]; const FVector R0 = Root(S), D = Out(S); const double L = Seg(S), Lie = Floor + Rs + 0.55 * ((S * 7) % 5);
		for (int32 I = 1; I < J; ++I)
		{	// (wet cotton: heavy, soon at rest; on the floor it slides hard; near the clamp the loops stand off from one another a little)
			FVector V = (P[I] - W[I]) * 0.985; if (P[I].Z <= Lie + 0.3) { V.X *= 0.55; V.Y *= 0.55; } W[I] = P[I]; P[I] += V + (FVector(0, 0, -981.0) + D * (I <= 2 ? 170.0 + 26.0 * (S % 7) : 20.0) + FVector(-D.Y, D.X, 0.0) * (80.0 * FMath::Sin(I * 0.8 + S * 2.399))) * (H * H);      // (each strand with a curl of its own, as cotton dries in)
		}
		P[0] = W[0] = R0; for (int32 It = 0; It < 6; ++It) for (int32 I = 1; I < J; ++I) { FVector T = P[I] - P[I - 1]; const double Len = T.Size(); if (Len < 1.e-4) { P[I] += D * 0.1; continue; } const FVector Fix = T * ((Len - L) / Len); if (I == 1) P[1] -= Fix; else { P[I] -= Fix * 0.5; P[I - 1] += Fix * 0.5; } if (I > 1) P[I] += (P[I - 1] * 2.0 - P[I - 2] - P[I]) * 0.02; if (P[I].Z < Lie) P[I].Z = Lie; }      // (a cord bends, it has no corners)
		if (Bucket && Pressed > 0.f) for (int32 I = 1; I < J; ++I) { FVector Q1 = Bucket->InverseTransformPosition(P[I]); const double High = FMath::Clamp(Q1.Z / 25.4 - 1.0, 0.0, 1.0), Back = -2.54 * FMath::Lerp(7.05, 7.95, High), Jaw = FMath::Max(Back + 1.0, -2.54 * (FMath::Lerp(3.5, 2.7, High) + 2.0 * Shut)); Q1.X = FMath::Clamp(Q1.X, Back, Jaw); Q1.Y = FMath::Clamp(Q1.Y, -12.0, 12.0); Q1.Z = FMath::Max(Q1.Z, 27.0 + 0.5 * ((S * 7) % 5)); P[I] = FMath::Lerp(P[I], Bucket->TransformPosition(Q1), static_cast<double>(Pressed)); }      // (between the wringer's plates, not through them)
	}
	TObjectPtr<UProceduralMeshComponent>& Pm = Hoses.FindOrAdd(K); const bool bNew = !Pm;
	if (bNew) { Pm = NewObject<UProceduralMeshComponent>(this); Pm->SetMobility(EComponentMobility::Movable); Pm->SetCollisionEnabled(ECollisionEnabled::NoCollision); Pm->SetupAttachment(RootComponent); Pm->SetUsingAbsoluteLocation(true); Pm->RegisterComponent(); }
	TArray<FVector> V, Nn; TArray<int32> Ix; TArray<FVector2D> U; TArray<FColor> Cl; TArray<FProcMeshTangent> Tg; V.Reserve(N * J * (M + 1)); Nn.Reserve(N * J * (M + 1)); if (!Pm->GetRelativeLocation().Equals(A0, 1.0)) Pm->SetWorldLocation(A0);
	for (int32 S = 0; S < N; ++S)
	{
		const FVector* P = &Q.Cord[S * J]; FVector Xs = FVector::CrossProduct(P[1] - P[0], FMath::Abs(Out(S).Z) < 0.9 ? FVector::UpVector : FVector::ForwardVector).GetSafeNormal(); if (Xs.IsNearlyZero()) Xs = FVector::ForwardVector;
		for (int32 I = 0; I < J; ++I)
		{
			const FVector T = (P[FMath::Min(I + 1, J - 1)] - P[FMath::Max(I - 1, 0)]).GetSafeNormal(); Xs = (Xs - T * FVector::DotProduct(Xs, T)).GetSafeNormal(); const FVector Ys = FVector::CrossProduct(T, Xs); const double Rr = I == J - 1 ? Rs * 0.55 : Rs;
			for (int32 G = 0; G <= M; ++G) { const double A = 2.0 * UE_PI * G / M; const FVector R = Xs * FMath::Cos(A) + Ys * FMath::Sin(A); V.Add(P[I] + R * Rr - A0); Nn.Add(R); U.Add(FVector2D(static_cast<double>(G) / M * 0.03, I * 0.05)); Tg.Add(FProcMeshTangent(T, false)); if (bNew && I + 1 < J && G < M) { const int32 Z = (S * J + I) * (M + 1) + G; for (const int32 Y0 : { Z, Z + M + 1, Z + 1, Z + 1, Z + M + 1, Z + M + 2 }) Ix.Add(Y0); } }
		}
	}
	if (bNew) Pm->CreateMeshSection(0, V, Ix, Nn, U, Cl, Tg, false); else Pm->UpdateMeshSection(0, V, Nn, U, Cl, Tg);
	const FWTCItem& It = Items[K]; if (!Pm->GetMaterial(0) || bNew) for (int32 I = 0; I < It.Pieces.Num(); ++I) if (It.Pieces[I] && It.Roles.IsValidIndex(I) && It.Roles[I] == TEXT("hang")) { if (const UStaticMeshComponent* Mc = It.Pieces[I]->GetStaticMeshComponent()) Pm->SetMaterial(0, Mc->GetMaterial(0)); break; }
	if (!Pm->IsVisible()) Pm->SetVisibility(true);
}

void AWTCWater::CarryMop(int32 K, float Dt)
{
	FWTCItemState& S = States[K]; FWTCItemHere& Q = Here[K]; const bool bPours = PourOut(K, Dt); if (HasAuthority() && !bPours) Follow(K, Dt);
	if (!Q.bThere || HasAuthority() || FVector::Dist(Q.At, S.At) > 6.0 * FT) { Q.At = S.At; Q.Yaw = S.Yaw; Q.bThere = true; } else { Q.Speed = static_cast<float>(FVector::Dist2D(Q.At, S.At)) * 10.f; Q.At = FMath::VInterpTo(Q.At, S.At, Dt, 10.f); Q.Yaw += FMath::FindDeltaAngleDegrees(Q.Yaw, S.Yaw) * FMath::Min(1.f, Dt * 10.f); }
	if (Q.Wrung != S.Wrung) { Q.Wrung = S.Wrung; Q.Wring = 0.f; if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Mop_Wring.S_Mop_Wring"))) UGameplayStatics::PlaySoundAtLocation(this, W, Q.At + FVector(0, 0, FT), 0.8f); }
	Q.Wring += Dt; const float T = Q.Wring, Press = T >= PRESS2 ? 0.f : T < PRESS0 ? 0.f : T < PRESS1 ? FMath::SmoothStep(PRESS0, PRESS1 - 0.1f, T) : 1.f - FMath::SmoothStep(PRESS1 + 0.1f, PRESS2, T);
	const FTransform B(FRotator(0.0, Q.Yaw, 0.0), Q.At); if (!bPours) PoseBucket(K, B, Press, false);
	const bool bWork = S.bWork && T > WRUNG && !bPours; FVector O; FTransform Handle = Wield(K, Dt, bWork, O); const FVector Up0 = Mark(K, TEXT("up")).GetSafeNormal(), X0 = Mark(K, TEXT("across")).GetSafeNormal(), C0 = Mark(K, TEXT("clamp")); const double High = Mark(K, TEXT("foot")).Z;
	// (into the wringer and out again)
	const float In = T >= WRUNG ? 0.f : T < PRESS0 ? FMath::SmoothStep(0.f, PRESS0, T) : T < PRESS2 ? 1.f : 1.f - FMath::SmoothStep(PRESS2, WRUNG, T);
	if (In > 0.f) { FTransform M; M.Blend(Handle, B, In); M.AddToTranslation(FVector(0, 0, FMath::Sin(UE_PI * In) * 1.1 * FT)); Handle = M; }
	// (while the bucket is poured out the mop leans in the basin's corner)
	if (bPours)
	{
		const FVector L = Basins[Q.Basin].Lean, Wall = FVector(L.X, L.Y, 0.0), Foot = Basins[Q.Basin].At + Wall * 0.2 + FVector(0.0, L.Z, -0.55 * FT + High), D1 = (Wall.GetSafeNormal() * 0.16 + FVector::UpVector).GetSafeNormal(), X1 = (FVector::YAxisVector - D1 * D1.Y).GetSafeNormal();
		const FQuat Q1 = FRotationMatrix::MakeFromXZ(X1, D1).ToQuat() * FRotationMatrix::MakeFromXZ(X0, Up0).ToQuat().Inverse(); const float Go = FMath::SmoothStep(0.f, 0.5f, Q.Pour) * (1.f - FMath::SmoothStep(BACK1, POURED, Q.Pour)); FTransform M; M.Blend(Handle, FTransform(Q1, Foot - Q1.RotateVector(C0)), Go); Handle = M;
	}
	Pose(K, TEXT("handle"), Handle, true, false); Pose(K, TEXT("hang"), Handle, false, false); Pose(K, TEXT("splay"), Handle, false, false);
	DrawStrings(K, Handle, bPours ? Basins[Q.Basin].At.Z - 0.6 * FT : FMath::Lerp(O.Z, Q.At.Z + 0.5 * FT, static_cast<double>(In)), Dt, &B, FMath::SmoothStep(0.7f, 0.95f, In), Press); FVector E; FRotator R; S.By->EyeOf(E, R); const FVector Flat = FRotator(0, R.Yaw, 0).Vector(), Side(-Flat.Y, Flat.X, 0.0);
	if (bWork)
	{
		if (HasAuthority() || S.Soak < SOAKED) { const double Got = Field.Mop(ToFt(O), SWAB, FMath::Min(SWAB_RATE * Dt, FMath::Max(0.0, SOAKED - S.Soak)) / GAL); if (HasAuthority()) S.Soak = FMath::Min(SOAKED, S.Soak + Got * GAL); }
		if (Q.bStroke) { Q.bStroke = false; OneOf(TEXT("S_Mop_Swish_"), 3, O, 0.8f); }
		if (S.Soak > 0.6f && Rnd.FRand() < Dt * 14.f) Splash(O + Side * Rnd.FRandRange(-10.f, 10.f), FVector::UpVector, 1, 55.f, 0.3f);
	}
	if (T > PRESS0 && T < PRESS2 && Rnd.FRand() < Dt * 90.f) for (int32 N = 0; N < 2; ++N) Throw(B.TransformPosition(FVector(Rnd.FRandRange(-20.f, -12.5f), Rnd.FRandRange(-11.f, 11.f), 30.0)), FVector(0, 0, -25.0), 0.45f, 0.13f, false);      // (what is pressed out, down into the bucket)
	// its casters on the floor: a low rumble, no more than one hears of such a bucket (v2.21.10, the user: "rolling sound much too loud, like a fan")
	const bool bRoll = Q.Speed > 6.f; if (bRoll && !RollVoice) RollVoice = MakeVoice(TEXT("/Game/Audio/S_Bucket_Roll.S_Bucket_Roll"), 1.f);
	Q.RollVol = FMath::FInterpTo(Q.RollVol, bRoll ? FMath::Clamp(Q.Speed / 330.f, 0.05f, 1.f) : 0.f, Dt, bRoll ? 5.f : 9.f);
	if (RollVoice) { RollVoice->SetWorldLocation(Q.At + FVector(0, 0, 10.0)); if (Q.RollVol > 0.02f) { RollVoice->SetVolumeMultiplier(Q.RollVol); RollVoice->SetPitchMultiplier(0.86f + 0.24f * Q.RollVol); if (!RollVoice->IsPlaying()) RollVoice->Play(); } else if (RollVoice->IsPlaying()) RollVoice->FadeOut(0.15f, 0.f); }
}

/** the way to throw from A so that it comes down on To (no farther than it goes) */
static FVector Lob(const FVector& A, const FVector& To, double V, double G = 981.5)
{
	const FVector D = To - A; const double X = D.Size2D(), Z = D.Z; if (X < 1.0) return D.GetSafeNormal() * V;
	const double S = V * V * V * V - G * (G * X * X + 2.0 * Z * V * V), Tan = S <= 0.0 ? 1.0 : (V * V - FMath::Sqrt(S)) / (G * X); const FVector Flat = D.GetSafeNormal2D(); return (Flat + FVector(0, 0, Tan)).GetSafeNormal() * V;
}

/** the unit hangs by its handle at the left hand; the nozzle is in the right and points where one looks; the hose goes from one to the other */
void AWTCWater::CarryExtinguisher(int32 K, float Dt)
{
	FWTCItemState& S = States[K]; FVector E; FRotator R; S.By->EyeOf(E, R); const FVector F = R.Vector(), Side = FRotationMatrix(R).GetUnitAxis(EAxis::Y), Up = FRotationMatrix(R).GetUnitAxis(EAxis::Z), Flat = FRotator(0, R.Yaw, 0).Vector(), Sf(-Flat.Y, Flat.X, 0.0); FHitResult H;
	const double Pace = S.By->GetVelocity().Size2D() / FT, Bob = FMath::Min(1.0, Pace / 6.0) * FMath::Sin(Clock * 8.0);
	// carried at the left side, its handle ahead, swung round before one where a wall is; seen out of one's own eyes it is held up a little before them
	const bool bEyes = S.By->IsLocallyControlled() && S.By->GetPerson() == 0;
	FWTCItemHere& Q = Here[K]; const double Down = (bEyes ? 2.42 : 4.62) + 0.03 * FMath::Abs(Bob); auto Place = [&](double A) { const double Deg = FMath::DegreesToRadians(bEyes ? FMath::Lerp(59.0, -12.0, A) : FMath::Lerp(20.0, 80.0, A)); return E + (Flat * FMath::Sin(Deg) - Sf * FMath::Cos(Deg)) * (((bEyes ? 1.30 : 1.06) + 0.05 * Bob) * FT) - FVector(0, 0, Down * FT); };
	double Free = 1.0; for (double A = 0.0; A <= 1.001; A += 0.125) { const FVector P = Place(A) + FVector(0, 0, 0.95 * FT); if (Way(FVector(E.X, E.Y, P.Z), P, 9.4, 32.0) >= 1.0) { Free = A; break; } }
	Q.Aside = FMath::FInterpTo(Q.Aside, static_cast<float>(Free), Dt, Free > Q.Aside ? 22.f : 6.f); FVector Foot = Place(Q.Aside); { const FVector M = Foot + FVector(0, 0, 0.95 * FT), O(E.X, E.Y, M.Z); Foot += (M - O) * (Way(O, M, 9.4, 32.0) - 1.0); }
	const FVector Bar0 = Mark(K, TEXT("handle")), Way0 = Bar0.IsNearlyZero() ? Mark(K, TEXT("way")) : Bar0, Want = Flat * 0.92 + Sf * 0.39;
	const FTransform Unit(FRotator(0.0, FMath::RadiansToDegrees(FMath::Atan2(Want.Y, Want.X) - FMath::Atan2(Way0.Y, Way0.X)), 0.0), Foot); Pose(K, TEXT("unit"), Unit, true, false); Pose(K, TEXT("hose"), Unit, false, false);
	// where one looks; the nozzle held a little higher the farther that is, as one does
	const FVector Far = E + F * (38.0 * FT), At = Trace(E, Far, false, H) ? FVector(H.ImpactPoint) : Far, Low = E - FVector(0, 0, 1.92 * FT), Near = bEyes ? E + Side * (0.46 * FT) - Up * (0.55 * FT) + F * (0.45 * FT) : Low + Sf * (0.86 * FT) + Flat * (0.35 * FT), Out0 = bEyes ? E + Side * (0.46 * FT) - Up * (0.4 * FT) + F * (1.35 * FT) : Low + Sf * (0.74 * FT) + Flat * ((0.35 + 0.9 * FMath::Sqrt(FMath::Max(0.0, 1.0 - F.Z * F.Z))) * FT) + FVector(0, 0, F.Z * 0.95 * FT), Lens = F * (0.36 * FT);
	{ const double A = Way(bEyes ? E - Up * (0.5 * FT) : Low, Near + Lens, 3.0) < 1.0 ? 0.0 : Way(Near + Lens, Out0 + Lens, 3.0); Q.Drawn = FMath::FInterpTo(Q.Drawn, static_cast<float>(A), Dt, A < Q.Drawn ? 26.f : 7.f); } const FVector Grip = FMath::Lerp(Near, Out0, static_cast<double>(Q.Drawn)); const FVector V = Lob(Grip, At, THROW), Aim = V.GetSafeNormal();
	const FVector Base = Mark(K, TEXT("valve")), Tip0 = Mark(K, TEXT("tip")); FQuat Qn = FQuat::FindBetweenNormals((Tip0 - Base).GetSafeNormal(), Aim); if (S.bWork && S.Left > 0.f) Qn = FQuat(Rnd.GetUnitVector(), 0.006 * Rnd.FRand()) * Qn;
	Pose(K, TEXT("nozzle"), FTransform(Qn, Grip - Qn.RotateVector(Base)), true, false); DrawHose(K, Unit.TransformPosition(Mark(K, TEXT("outlet"))), Unit.TransformVector(Mark(K, TEXT("way"))).GetSafeNormal(), Grip + Aim * 0.4, Aim);
	const FVector Tip = Grip + Qn.RotateVector(Tip0 - Base); if (S.By->IsLocallyControlled()) { NozzleAt = Tip; NozzleWay = Aim; }
	if (!S.bWork || S.Left <= 0.f) return;
	if (HasAuthority()) S.Left = FMath::Max(0.f, S.Left - Dt * static_cast<float>(SPRAY / GPM / 60.0));
	// the stream: on its way through the air, down to where it strikes
	FVector A = Tip, End = Tip, N = FVector::UpVector; float L = 0.f; bool bHit = false;
	while (L < 2.4f && !bHit) { const float L2 = L + 0.05f; const FVector Next = Tip + V * L2 - FVector(0, 0, 490.75 * L2 * L2); if (Trace(A, Next, false, H)) { bHit = true; End = H.ImpactPoint; N = H.ImpactNormal; L += 0.05f * static_cast<float>(FVector::Dist(A, End) / FMath::Max(1.0, FVector::Dist(A, Next))); } else { A = End = Next; L = L2; } }
	if (S.By->IsLocallyControlled()) JetEnd = End;
	if (bHit) Field.Pour(ToFt(End + N * (0.35 * FT)), SPRAY * Dt);
	for (OwedJet = FMath::Min(OwedJet + Dt * 1500.f, 130.f); OwedJet >= 1.f; OwedJet -= 1.f)
	{
		// (a solid stream at first, loosening on its way; now and then a puff of what blows off it)
		const float Loose = FMath::Pow(Rnd.FRand(), 2.2f), Back = Rnd.FRand() * Dt; const FVector W = V * Rnd.FRandRange(0.97f, 1.02f) + Rnd.GetUnitVector() * (THROW * 0.055f * Loose);
		if (Rnd.FRand() < 0.045f) Throw(Tip + V * (L * Rnd.FRandRange(0.35f, 1.f)) * 0.9, V * 0.12, Rnd.FRandRange(12.f, 34.f), 0.7f, true); else Throw(Tip + W * Back, W, Rnd.FRandRange(0.6f, 1.35f) * (1.f - 0.45f * Loose), FMath::Max(0.04f, L * Rnd.FRandRange(0.985f, 1.01f)), false);
	}
	if (bHit && Rnd.FRand() < Dt * 75.f) { Splash(End, N, 7, 190.f, 0.5f); if (Rnd.FRand() < 0.25f) Throw(End + N * 8.0, N * 25.0 + FVector(0, 0, 20), Rnd.FRandRange(20.f, 42.f), 0.8f, true); }
	if (bHit && N.Z > 0.6 && Stirred.Num() < STIRS) Stirred.Add(FVector4(End.X, End.Y, 1.25 * FT, 1.0));
	if (!JetVoice) JetVoice = MakeVoice(TEXT("/Game/Audio/S_Ext_Spray.S_Ext_Spray"), 1.f);
	if (JetVoice) { JetVoice->SetWorldLocation(Tip); if (!JetVoice->IsPlaying()) JetVoice->Play(); }
}

/** a hose from one point, leaving it along Out, to another, coming into it along In: it hangs a little between */
void AWTCWater::DrawHose(int32 Item, const FVector& From, const FVector& Out, const FVector& To, const FVector& In)
{
	constexpr int32 N = 22, M = 10; constexpr double Rh = 0.36 * 2.54; TObjectPtr<UProceduralMeshComponent>& P = Hoses.FindOrAdd(Item); const bool bNew = !P;
	if (bNew) { P = NewObject<UProceduralMeshComponent>(this); P->SetMobility(EComponentMobility::Movable); P->SetCollisionEnabled(ECollisionEnabled::NoCollision); P->SetupAttachment(RootComponent); P->SetUsingAbsoluteLocation(true); P->RegisterComponent(); }
	TArray<FVector> V, Nn; TArray<int32> I; TArray<FVector2D> U; TArray<FColor> C; TArray<FProcMeshTangent> T; const double L = FMath::Clamp(FVector::Dist(From, To) * 1.35, 20.0, 60.0); FVector Pt[N + 1], X = FVector::CrossProduct(Out, FVector::UpVector).GetSafeNormal();
	for (int32 K = 0; K <= N; ++K) { const double t = static_cast<double>(K) / N, a = 2 * t * t * t - 3 * t * t + 1, b = t * t * t - 2 * t * t + t, c = -2 * t * t * t + 3 * t * t, d = t * t * t - t * t; Pt[K] = From * a + Out * (L * b) + To * c + In * (L * d) - FVector(0, 0, 5.0 * 4.0 * t * (1.0 - t)); }
	for (int32 K = 0; K <= N; ++K)
	{
		const FVector D = (Pt[FMath::Min(K + 1, N)] - Pt[FMath::Max(K - 1, 0)]).GetSafeNormal(); X = (X - D * FVector::DotProduct(X, D)).GetSafeNormal(); const FVector Y = FVector::CrossProduct(D, X);
		for (int32 J = 0; J <= M; ++J) { const double A = 2.0 * UE_PI * J / M; const FVector R = X * FMath::Cos(A) + Y * FMath::Sin(A); V.Add(Pt[K] + R * Rh); Nn.Add(R); U.Add(FVector2D(static_cast<double>(J) / M, K * 0.4)); T.Add(FProcMeshTangent(D, false)); if (K < N && J < M) { const int32 Q = K * (M + 1) + J; for (const int32 Z : { Q, Q + M + 1, Q + 1, Q + 1, Q + M + 1, Q + M + 2 }) I.Add(Z); } }
	}
	if (bNew) P->CreateMeshSection(0, V, I, Nn, U, C, T, false); else P->UpdateMeshSection(0, V, Nn, U, C, T);
	const FWTCItem& It = Items[Item]; for (int32 K = 0; K < It.Pieces.Num(); ++K) if (It.Pieces[K] && It.Roles.IsValidIndex(K) && It.Roles[K] == TEXT("hose")) { if (const UStaticMeshComponent* Mc = It.Pieces[K]->GetStaticMeshComponent()) if (UMaterialInterface* Mt = Mc->GetMaterial(0); Mt && P->GetMaterial(0) != Mt) P->SetMaterial(0, Mt); break; }
	if (!P->IsVisible()) P->SetVisibility(true);
}

double AWTCWater::Way(const FVector& A, const FVector& B, double R, double HalfHigh, FHitResult* Hit) const
{
	FCollisionQueryParams Q = Past; for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It) if (It->GetFeet().Equals(A, 60.0) || FVector::Dist2D(It->GetFeet(), A) < 1.6 * FT) Q.AddIgnoredActor(*It); for (const FWTCItem& I : Items) for (const auto& P : I.Pieces) if (P) Q.AddIgnoredActor(P);
	FHitResult H; const FCollisionShape S = HalfHigh > 0.0 ? FCollisionShape::MakeCapsule(static_cast<float>(R), static_cast<float>(HalfHigh)) : FCollisionShape::MakeSphere(static_cast<float>(R)); const bool bHit = GetWorld()->SweepSingleByChannel(H, A, B, FQuat::Identity, ECC_Pawn, S, Q); if (Hit) *Hit = H;
	return !bHit ? 1.0 : H.bStartPenetrating ? 0.0 : H.Time;
}

bool AWTCWater::GripsOf(const AWTCCharacter* Who, FWTCStance& S) const
{
	const int32 K = HeldBy(Who); if (K < 0) return false; const FWTCItem& I = Items[K]; auto Piece = [&I](FName Part) -> const AActor* { for (int32 N = 0; N < I.Pieces.Num(); ++N) if (I.Pieces[N] && I.Roles.IsValidIndex(N) && I.Roles[N] == Part) return I.Pieces[N]; return nullptr; };
	if (I.Kind == TEXT("mop") || I.Kind == TEXT("broom"))
	{	// both fists round the handle, thumbs up it, the right one above, at the breast, the left 11" under it (wherever the handle goes, each where the arm comes to it)
		if (const float T = Here[K].Pour; T < POURED && T > 0.35f) if (const AActor* Bk = Piece(TEXT("bucket")))
		{	// (the bucket poured out: a hand under each long side)
			const FTransform X = Bk->GetActorTransform(); const FVector G = Mark(K, TEXT("hold")); S.Right = X.TransformPosition(G); S.Left = X.TransformPosition(FVector(G.X, -G.Y, G.Z)); S.Bar[0] = S.Bar[1] = X.TransformVectorNoScale(FVector::XAxisVector); S.Thick[0] = S.Thick[1] = 1.6f; S.bLeft = S.bRight = true; return true;
		}
		const AActor* A = Piece(TEXT("handle")); if (!A) return false; const FTransform X = A->GetActorTransform(); const FVector Up = Mark(K, TEXT("up")).GetSafeNormal(), C = Mark(K, TEXT("clamp")); FVector E; FRotator R; Who->EyeOf(E, R); const FVector Ahead = FRotator(0, R.Yaw, 0).Vector(), Breast = E + FVector(-Ahead.Y, Ahead.X, 0.0) * (0.39 * FT) + Ahead * (0.66 * FT) - FVector(0, 0, 0.96 * FT); const double At = FMath::Clamp(FVector::DotProduct(X.InverseTransformPosition(Breast) - C, Up), (I.Kind == TEXT("broom") ? 1.7 : 2.6) * FT, (I.Kind == TEXT("broom") ? 3.2 : 4.45) * FT); S.Right = X.TransformPosition(C + Up * At); S.Left = X.TransformPosition(C + Up * (At - 27.0)); S.Bar[0] = S.Bar[1] = X.TransformVectorNoScale(Up); S.Thick[0] = S.Thick[1] = 1.45f; S.bLeft = S.bRight = true; return true;
	}
	// the left round the carrying handle and the lever over it, the right round the nozzle, its thumb toward the tip
	const AActor *U = Piece(TEXT("unit")), *N = Piece(TEXT("nozzle")); if (!U || !N) return false; const FTransform X = U->GetActorTransform(), Y = N->GetActorTransform(); const FVector G = Mark(K, TEXT("grip")), V = Mark(K, TEXT("valve")), T = Mark(K, TEXT("tip"));
	S.Left = X.TransformPosition(G.IsNearlyZero() ? FVector(0, 0, 22.7 * 2.54) : G); S.Bar[0] = X.TransformVectorNoScale(Mark(K, G.IsNearlyZero() ? TEXT("way") : TEXT("handle"))); S.Thick[0] = 1.7f; S.Right = Y.TransformPosition(V * 1.05 - T * 0.05); S.Bar[1] = Y.TransformVectorNoScale((T - V).GetSafeNormal()); S.Thick[1] = 1.1f; S.bLeft = S.bRight = true; return true;
}

float AWTCWater::HeldInWorld(const AWTCCharacter* Who) const
{
	const int32 K = HeldBy(Who); if (K < 0) return 0.f; FVector E; FRotator R; Who->EyeOf(E, R); double Most = 0.0; auto Try = [&](const FVector& To, double Rad) { FHitResult H; const FVector From(E.X, E.Y, To.Z); if (Way(From, To, Rad, 0.0, &H) < 1.0 && !H.bStartPenetrating) Most = FMath::Max(Most, FVector::DotProduct(H.Location - To, H.ImpactNormal)); };
	for (int32 N = 0; N < Items[K].Pieces.Num(); ++N) if (const AActor* A = Items[K].Pieces[N])
	{
		const FName Part = Items[K].Roles[N]; const FTransform X = A->GetActorTransform();
		if (Part == TEXT("unit")) for (const double Z : { 4.0, 16.0 }) Try(X.TransformPosition(FVector(0, 0, Z * 2.54)), 3.2 * 2.54); else if (Part == TEXT("nozzle")) Try(X.TransformPosition(Mark(K, TEXT("tip"))), 0.8); else if (Part == TEXT("handle")) for (const double Up : { 0.3, 2.0, 3.4, 4.7 }) if (Up < 4.0 || Items[K].Kind == TEXT("mop")) Try(X.TransformPosition(Mark(K, TEXT("clamp")) + Mark(K, TEXT("up")).GetSafeNormal() * (Up * FT)), 1.0);
	}
	return static_cast<float>(Most);
}

void AWTCWater::Carry(float Dt)
{
	Here.SetNum(Items.Num());
	bool bJet = false, bRoll = false;
	for (int32 K = 0; K < States.Num() && K < Items.Num(); ++K)
	{
		FWTCItemState& S = States[K]; const bool bMop = Items[K].Kind == TEXT("mop");
		if (IsValid(S.By)) { if (bMop) { CarryMop(K, Dt); bRoll = true; } else if (Items[K].Kind == TEXT("broom")) CarryBroom(K, Dt); else { CarryExtinguisher(K, Dt); bJet |= S.bWork && S.Left > 0.f; } continue; }
		if (HasAuthority() && S.By) S.By = nullptr;
		Here[K].bThere = Here[K].bFoot = false; Here[K].Swing = 0.f; Here[K].RollVol = 0.f; Here[K].Cord.Reset(); Here[K].Pour = 99.f; Here[K].Poured = S.Poured; if (bMop && PourVoice && PourVoice->IsPlaying()) PourVoice->FadeOut(0.2f, 0.f); Here[K].Wring = 99.f; Here[K].Wrung = S.Wrung; if (const TObjectPtr<UProceduralMeshComponent>* P = Hoses.Find(K); P && *P && (*P)->IsVisible()) (*P)->SetVisibility(false);
		if (!S.bHome && S.At.IsZero()) continue;
		const FTransform T(FRotator(0.0, S.bHome ? 0.f : S.Yaw, 0.0), GetItemAt(K));
		if (bMop) { PoseBucket(K, T, 0.f, true); Pose(K, TEXT("handle"), T, true, true); Pose(K, TEXT("hang"), T, true, false); Pose(K, TEXT("splay"), T, false, false); }
		else if (Items[K].Kind == TEXT("broom")) { const FVector Up = Mark(K, TEXT("up")).GetSafeNormal(); const FQuat Down = FRotator(0.0, S.Yaw, 0.0).Quaternion() * FQuat::FindBetweenNormals(Up, FVector::ForwardVector); Pose(K, TEXT("handle"), S.bHome ? T : FTransform(Down, GetItemAt(K) + FVector(0, 0, 0.07 * FT)), true, true); }      // (set down it lies on the floor)
		else for (const TCHAR* Part : { TEXT("unit"), TEXT("hose"), TEXT("nozzle") }) Pose(K, Part, T, true, true);
	}
	if (JetVoice && !bJet && JetVoice->IsPlaying()) JetVoice->FadeOut(0.15f, 0.f);
	if (RollVoice && !bRoll && RollVoice->IsPlaying()) RollVoice->FadeOut(0.2f, 0.f);
}

void AWTCWater::Tick(float Dt)
{
	Super::Tick(Dt); Clock += Dt;
	const AWTCPlant* Plant = AWTCPlant::Of(GetWorld()); if (Past.GetIgnoredSourceObjects().IsEmpty()) FindPast(); TArray<FSource> Sources; TMap<int32, double> Into;
	Stirred.Reset(); DropLids(Dt);
	for (const int32 K : Open) if (Runs(K))
	{
		if (!Sprays.Contains(K)) SetOff(K);
		const FVector L = Heads[K].Land; const double A = Clock * 7.3 + K, R = 5.0 * FMath::Sqrt(FMath::Frac(Clock * 3.7)); const FVector D(FMath::Cos(A), FMath::Sin(A), 0.0), Low = L + FVector(0, 0, FT); FHitResult H;
		Field.Pour(ToFt(L) + FVector(0, 0, 0.05), HEAD * 0.5 * Dt); Field.Pour(Trace(Low, Low + D * ((R + 0.3) * FT), false, H) ? ToFt(L) : ToFt(L + D * (R * FT) + FVector(0, 0, 0.8 * FT)), HEAD * 0.5 * Dt);
		if (Stirred.Num() < STIRS - 1) Stirred.Add(FVector4(L.X, L.Y, 11.0 * FT, 1.0));
	}
	for (auto& S : Sprays) { const bool bOn = Runs(S.Key); if (S.Value.Drops && S.Value.Drops->IsVisible() != bOn) S.Value.Drops->SetVisibility(bOn); if (S.Value.Voice && S.Value.Voice->IsPlaying() != bOn) { if (bOn) S.Value.Voice->Play(); else S.Value.Voice->FadeOut(0.4f, 0.f); } }
	if (Plant) for (const FWTCVent& V : Plant->Vents) if (Plant->IsTap(V.Unit))
	{
		const bool bOn = Plant->Runs_Water(V.Unit) && (V.Layer.IsEmpty() || UWTCSettings::Read().IsLayerShown(V.Layer)); if (bOn && !Taps.Contains(V.Unit)) SetOffTap(V);
		const FVector E = Spots.FindRef(V.Unit); const bool bBasin = !V.Drain.IsNearlyZero(), bFloor = V.Unit.ToString().StartsWith(TEXT("HB-")), bBody = bOn && (bBasin || bFloor) && FluidHas(E);
		if (FWTCSpray* P = Taps.Find(V.Unit); P && P->Drops && P->Drops->IsVisible() != (bOn && !bBody)) P->Drops->SetVisibility(bOn && !bBody);
		if (!bOn) continue; const int32 Bath = bBasin ? BathOf(V.Drain) : -1; const double Rate = bFloor ? TAP : FMath::Abs(V.Speed) > 100.f ? 4.0 * GPM : 2.5 * GPM; if (bFloor || bBasin) Sources.Add({ V.At, E, FVector(V.Out) * FMath::Max(40.0, FMath::Abs(static_cast<double>(V.Speed))), Rate * Dt, Rate, Bath, V.Unit });
		if (bBasin) { Into.FindOrAdd(Bath) += bBody ? 0.0 : Rate * Dt; if (Stirred.Num() < STIRS - 1) Stirred.Add(FVector4(E.X, E.Y, 0.3 * FT, 0.5)); }
		if (!bFloor) continue;      // (a basin's faucet runs into its drain)
		if (!bBody) Field.Pour(ToFt(E) + FVector(0, 0, 0.1), TAP * Dt); if (Stirred.Num() < STIRS - 1) Stirred.Add(FVector4(E.X, E.Y, 1.0 * FT, 0.8));
	}
	// (what falls over an edge stirs what it falls into: the nearest of them)
	if (Stirred.Num() < STIRS && !Field.Falls.IsEmpty())
	{
		const APlayerController* Pc = GetWorld()->GetFirstPlayerController(); FVector E(0); FRotator R; if (Pc) Pc->GetPlayerViewPoint(E, R); TArray<const FWTCFieldFall*> L; for (const auto& F : Field.Falls) if (F.Value.Q > 2.e-4) L.Add(&F.Value); L.Sort([&](const FWTCFieldFall& A, const FWTCFieldFall& B) { return FVector::DistSquared(A.To * FT, E) < FVector::DistSquared(B.To * FT, E); });
		for (int32 K = 0; K < L.Num() && Stirred.Num() < STIRS - 1; ++K) Stirred.Add(FVector4(L[K]->To.X * FT, L[K]->To.Y * FT, 0.8 * FT, FMath::Min(1.0, 0.3 + L[K]->Q * 60.0)));
	}
	Carry(Dt); Caught.Reset(); Field.Step(Dt); RunFluid(Dt, Sources); RunBaths(Dt, Into);
	for (FVector4& R : Rings) if (R.W > 0.0) { R.Z += Dt; if (R.Z > 3.5) R.W = 0.0; }
	if (Wets.IsValidIndex(1) && (!WasWet.IsEmpty() || !Into.IsEmpty()))
	{
		static TArray<FName> RingNames, FeetNames, StirNames; if (RingNames.IsEmpty()) { for (int32 K = 0; K < RINGS; ++K) { RingNames.Add(FName(*FString::Printf(TEXT("Ring%d"), K))); FeetNames.Add(FName(*FString::Printf(TEXT("Foot%d"), K))); } for (int32 K = 0; K < STIRS; ++K) StirNames.Add(FName(*FString::Printf(TEXT("Fall%d"), K))); }
		for (UMaterialInstanceDynamic* M : Wets) for (int32 K = 0; K < RINGS; ++K) { M->SetVectorParameterValue(RingNames[K], FLinearColor(Rings[K].X, Rings[K].Y, Rings[K].Z, Rings[K].W)); M->SetVectorParameterValue(FeetNames[K], FLinearColor(Feet[K].X, Feet[K].Y, Feet[K].Z, 0.f)); }
		for (int32 K = 0; K < STIRS; ++K) Wets[1]->SetVectorParameterValue(StirNames[K], Stirred.IsValidIndex(K) ? FLinearColor(Stirred[K].X, Stirred[K].Y, Stirred[K].Z, Stirred[K].W) : FLinearColor(0, 0, 0, 0));
	}
	if ((SinceSheet += Dt) > 0.1f && (!Field.Wet.IsEmpty() || !WasWet.IsEmpty())) { SinceSheet = 0.f; Draw(); }
	if ((SinceFalls += Dt) > 0.35f) { SinceFalls = 0.f; DrawFalls(); }
	// (a sump pump that runs is heard)
	const FWTCWaterPlace* Pump = Sumps.FindByPredicate([this](const FWTCWaterPlace& P) { return Field.Pumping.Contains(P.Unit); });
	if (Pump) { if (!PumpVoice) PumpVoice = MakeVoice(TEXT("/Game/Audio/S_Mach_Pump.S_Mach_Pump"), 1.25f); if (PumpVoice) { PumpVoice->SetWorldLocation(Pump->At + FVector(0, 0, FT)); PumpVoice->SetVolumeMultiplier(0.45f); if (!PumpVoice->IsPlaying()) PumpVoice->Play(); } }
	else if (PumpVoice && PumpVoice->IsPlaying()) PumpVoice->FadeOut(0.4f, 0.f);
}
