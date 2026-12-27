#include "WTCPlant.h"

#include "Components/AudioComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/RectLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/RectLight.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "HAL/FileManager.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInterface.h"
#include "Misc/DateTime.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Sound/SoundAttenuation.h"
#include "Sound/SoundWave.h"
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
	static TWeakObjectPtr<AWTCPlant> Last;   // (asked for every picture: the hint's)
	if (Last.IsValid() && Last->GetWorld() == W) return Last.Get();
	if (W) for (TActorIterator<AWTCPlant> It(W); It; ++It) { Last = *It; return *It; }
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
	UMaterialInterface* MS = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_Steam.M_Steam"));
	for (const FWTCVent& V : Vents)
	{
		if (!M || !Plane) break;
		const bool bSteam = IsBlow(V.Unit) && MS;
		UInstancedStaticMeshComponent* C = NewObject<UInstancedStaticMeshComponent>(this);
		C->SetMobility(EComponentMobility::Movable);
		C->SetStaticMesh(Plane); C->SetMaterial(0, bSteam ? MS : M);
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		C->SetCastShadow(false); C->bVisibleInRayTracing = false; C->bAffectDynamicIndirectLighting = false; C->bAffectDistanceFieldLighting = false;
		C->SetReceivesDecals(false);
		C->NumCustomDataFloats = 5;
		C->SetupAttachment(RootComponent);
		C->RegisterComponent();
		const FVector Up = FVector::CrossProduct(V.Out, V.Side).GetSafeNormal();
		const float S = FMath::Abs(V.Speed); const bool bIn = V.Speed < 0.f;
		const int32 Count = bSteam ? 110 : FMath::Clamp(FMath::RoundToInt32(4.0 * V.Half.X * V.Half.Y / (FT * FT) * PER_SQFT), 24, 120);
		for (int32 K = 0; K < Count; ++K)
		{
			// (out of a supply they fly on and slow down; into a return they gather from around it)
			const double A = R.FRandRange(-0.96f, 0.96f) * V.Half.X, B = R.FRandRange(-0.96f, 0.96f) * V.Half.Y;
			const FVector P = V.At + V.Side * A + Up * B + V.Out * 1.5;
			const FVector Way = (V.Out + V.Side * R.FRandRange(-0.18f, 0.18f) + Up * R.FRandRange(-0.18f, 0.18f)).GetSafeNormal() * (S * R.FRandRange(0.6f, 1.05f) * (bIn ? -1.f : 1.f));
			const int32 I = C->AddInstance(FTransform(FQuat::Identity, P, FVector(1.e-4)), true);
			const float D[5] = { static_cast<float>(Way.X), static_cast<float>(Way.Y), static_cast<float>(Way.Z), R.FRand(), bSteam ? R.FRandRange(26.f, 46.f) : R.FRandRange(0.7f, 1.5f) };
			C->SetCustomData(I, MakeArrayView(D, 5));
		}
		C->SetCustomPrimitiveDataFloat(0, 0.f);
		C->SetVisibility(false);
		Air.Add(C);
	}
	if (!Rotors.IsEmpty() || !Items.IsEmpty())
		UE_LOG(LogWTCPlant, Display, TEXT("%d valves and switches, %d turning machines, %d grilles, %d feeds"), Items.Num(), Rotors.Num(), Vents.Num(), Feeds.Num());
	ReadNet();
	FindLamps();
	MakeVoices();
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
	return S->IsSystemWorking(TEXT("mechanical")) && S->IsSystemWorking(TEXT("electrical")) && IsFed(Unit) && !IsStopped(Unit);
}

bool AWTCPlant::IsStopped(FName Unit) const
{
	// (the shut-down circuits of WTC-861.082 E-5, the operation of WTC-499.18 E-1: a supply's detector stops the supply; its duct's and its casing's together the return fan too)
	if (Alarms.IsEmpty() || !UWTCSettings::Read().IsSystemWorking(TEXT("firealarm"))) return false;
	for (const FWTCAlarm& A : Alarms)
	{
		if (!Smells(A.Id)) continue;
		if (A.Stops.Contains(Unit)) return true;
		if (A.Cross.Contains(Unit)) for (const FWTCAlarm& B : Alarms) if (B.Unit == A.Unit && B.bCasing != A.bCasing && Smells(B.Id)) return true;
	}
	return false;
}

bool AWTCPlant::Smells(FName Id) const { const TObjectPtr<AWTCDoor>* D = ById.Find(Id); return D && *D && (*D)->IsOpening(); }

static bool IsAlarmKind(const AWTCDoor* D) { return D && (D->PlantKind == TEXT("detector") || D->PlantKind == TEXT("station")); }

int32 AWTCPlant::CountAlarms() const
{
	int32 N = 0;
	for (const TObjectPtr<AWTCDoor>& D : Items) if (IsAlarmKind(D) && D->IsOpening()) ++N;
	return N;
}

bool AWTCPlant::IsLit(FName C) const
{
	if (C == TEXT("FA-ALARM")) return CountAlarms() > 0;
	if (C == TEXT("FA-SILENCED")) return Silenced > 0;
	// v2.19.8: a zone of the first smoke detection panel: any detector of its unit
	if (const FString T = C.ToString(); T.StartsWith(TEXT("FA-Z-"))) { const FName U(*T.Mid(5)); return Alarms.ContainsByPredicate([this, U](const FWTCAlarm& A) { return A.Unit == U && Smells(A.Id); }); }
	if (C == TEXT("FA-TROUBLE")) return !IsFed(TEXT("FA-POWER"));   // (the panel has lost its current; its batteries keep it at work)
	if (const TObjectPtr<AWTCDoor>* D = ById.Find(C); D && IsAlarmKind(*D)) return (*D)->IsOpening();
	// v2.18.2: a motor's pilot light: it burns while the motor runs (one that stands on another level: while it is fed)
	if (const FString T = C.ToString(); T.StartsWith(TEXT("RUN-"))) if (const FName U(*T.Mid(4)); Speed.Contains(U)) return Runs(U);
	return IsFed(C);
}

void AWTCPlant::Reset()
{
	for (const TObjectPtr<AWTCDoor>& D : Items) if (D && D->PlantKind == TEXT("detector") && D->IsOpening()) D->Tell(false);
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

void AWTCPlant::FindLamps()
{
	// (every light and every lamp's glass has its circuit as a tag, build_ways.py; only the circuits the plant feeds are kept)
	Dark = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_LampOff.M_LampOff"));
	DarkRed = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_ExitOff.M_ExitOff"));
	for (TActorIterator<AActor> It(GetWorld()); It; ++It)
	{
		URectLightComponent* L = nullptr; UStaticMeshComponent* G = nullptr;
		if (const ARectLight* R = Cast<ARectLight>(*It)) L = Cast<URectLightComponent>(R->GetLightComponent());
		else if (const AStaticMeshActor* A = Cast<AStaticMeshActor>(*It); A && A->ActorHasTag(TEXT("glass"))) G = A->GetStaticMeshComponent();
		if (!L && !G) continue;
		for (const FName& T : It->Tags) if (const TObjectPtr<AWTCDoor>* Own = ById.Find(T); FedBy.Contains(T) || T == TEXT("FA-ALARM") || T == TEXT("FA-TROUBLE") || T == TEXT("FA-SILENCED") || T.ToString().StartsWith(TEXT("FA-Z-")) || T.ToString().StartsWith(TEXT("RUN-")) || (Own && IsAlarmKind(*Own)))
		{
			FLamps& C = Circuits.FindOrAdd(T);
			if (L) { C.Lights.Add(L); C.Lumens.Add(L->Intensity); }
			if (G) { C.Glass.Add(G); C.Glow.Add(G->GetMaterial(0)); }
		}
	}
	SwitchLamps();
}

void AWTCPlant::SwitchLamps()
{
	for (TPair<FName, FLamps>& P : Circuits)
	{
		const bool bOn = IsLit(P.Key); FLamps& C = P.Value;
		if (C.bOn == bOn) continue;
		C.bOn = bOn;
		for (int32 K = 0; K < C.Lights.Num(); ++K) if (URectLightComponent* L = C.Lights[K].Get()) L->SetIntensity(bOn ? C.Lumens[K] : 0.f);
		for (int32 K = 0; K < C.Glass.Num(); ++K) if (UStaticMeshComponent* G = C.Glass[K].Get()) if (UMaterialInterface* Own = C.Glow[K].Get()) if (UMaterialInterface* M = bOn ? Own : DarkRed && Own->GetName().StartsWith(TEXT("M_Exit")) ? DarkRed.Get() : Dark.Get()) G->SetMaterial(0, M);
	}
}

int32 AWTCPlant::CountLamps(FName Circuit, bool bLit) const
{
	int32 N = 0;
	if (const FLamps* C = Circuits.Find(Circuit)) for (const TWeakObjectPtr<URectLightComponent>& L : C->Lights) if (L.IsValid() && (L->Intensity > 0.f) == bLit) ++N;
	return N;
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
		if (D->PlantKind == TEXT("stop")) Now = Was[K] ? TEXT("let out") : TEXT("pressed");
		if (D->PlantKind != TEXT("start") || Was[K]) Clack(D);
		if (D->PlantKind == TEXT("start"))
		{
			// (START lets its STOP out again: the motor may run)
			if (!Was[K]) continue;
			Now = TEXT("pressed");
			if (GetNetMode() != NM_Client) if (const TObjectPtr<AWTCDoor>* Stop = ById.Find(FName(*(D->PlantId.ToString().LeftChop(5) + TEXT("STOP")))); Stop && *Stop && !(*Stop)->IsOpening()) (*Stop)->Tell(true);
		}
		if (IsAlarmKind(D)) Now = Was[K] ? TEXT("in alarm") : TEXT("clear");
		// v2.19.8: a set point's knob: each press the next of five; the alarm panel's keys: quiet until the next alarm
		if (D->PlantKind == TEXT("set")) { if (!Was[K]) continue; const FName U(*D->PlantId.ToString().Mid(4)); int32& N = SetAt.FindOrAdd(U, U.ToString().StartsWith(TEXT("ACS")) ? 1 : 2); N = (N + 1) % 5; Now = TEXT("turned"); }
		if (D->PlantKind == TEXT("ack")) { if (!Was[K]) continue; Acked = CountAlarms(); Now = TEXT("pressed"); }
		if (D->PlantKind == TEXT("silence")) { if (!Was[K]) continue; Silenced = CountAlarms(); Now = TEXT("pressed"); }
		if (D->PlantKind == TEXT("reset")) { if (!Was[K]) continue; Now = TEXT("reset"); if (GetNetMode() != NM_Client) Reset(); }
		UE_LOG(LogWTCPlant, Display, TEXT("%s: %s (%s)"), *D->PlantId.ToString(), Now, *D->Label);
		FFileHelper::SaveStringToFile(FString::Printf(TEXT("%s,%s,%s,%s,\"%s\"\n"), *FDateTime::Now().ToString(TEXT("%Y-%m-%d %H:%M:%S")), *D->PlantId.ToString(), *D->PlantKind.ToString(), Now, *D->Label.Replace(TEXT("\""), TEXT("\"\""))),
			*(FPaths::ProjectSavedDir() / TEXT("Plant/log.csv")), FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM, &IFileManager::Get(), FILEWRITE_Append);
	}
	// (the RESET key springs back)
	if (GetNetMode() != NM_Client) for (const TObjectPtr<AWTCDoor>& D : Items) if (D && (D->PlantKind == TEXT("reset") || D->PlantKind == TEXT("start") || D->PlantKind == TEXT("set") || D->PlantKind == TEXT("ack") || D->PlantKind == TEXT("silence")) && D->IsOpening() && D->GetOpen() > 0.99f) D->Tell(false);
	{ const int32 N = CountAlarms(); Acked = FMath::Min(Acked, N); Silenced = FMath::Min(Silenced, N); }
	if (bAny) { WriteState(); Supply = Walk(NAME_None); }
	SwitchLamps();   // (every time: a motor's light goes with the Options' systems too)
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

	Point(Dt, Eye); Hear(Dt, Eye); Sweep(Dt, Eye);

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
	const bool bLit = !Site || !Site->IsPlain();
	for (int32 K = 0; K < Air.Num(); ++K)
	{
		const bool bTap = Taps.Contains(Vents[K].Unit); const float V = IsBlow(Vents[K].Unit) ? (IsOpen(Vents[K].Unit) ? 1.f : 0.f) : bTap ? (Runs_Water(Vents[K].Unit) ? 1.f : 0.f) : GetSpeed(Vents[K].Unit);   // (v2.18.2: the drops out of a hose bibb go the same way)
		const bool bOn = bLit && V > 0.02f && FVector::DistSquared(Vents[K].At, Eye) < MOTES * MOTES && (Vents[K].Layer.IsEmpty() || S->IsLayerShown(Vents[K].Layer));   // (v2.19.8: with its own unit)
		if (Air[K]->IsVisible() != bOn) Air[K]->SetVisibility(bOn);
		if (bOn) Air[K]->SetCustomPrimitiveDataFloat(0, V);
	}
}

// ------------------------------------------------------------------ v2.18.2: every valve, switch and button has its effect, and says so

namespace
{
	const TCHAR* NameLoad(const FString& N, FString& Rest)
	{
		// a load's name for the eye, and what it is fed with
		if (N.StartsWith(TEXT("STM-RCS"))) { Rest = TEXT("the reheat coil ") + N.Mid(4); return TEXT("steam"); }
		if (N.StartsWith(TEXT("STM-"))) { const FString U = N.Mid(4); Rest = U.EndsWith(TEXT("-REHEAT")) ? TEXT("the reheat coil of ") + U.LeftChop(7) : TEXT("the preheat coil of ") + U; return TEXT("steam"); }
		if (N.StartsWith(TEXT("CHW"))) { Rest = TEXT("the cooling coil of ") + N.Mid(7); return TEXT("chilled water"); }
		if (N.StartsWith(TEXT("HB-"))) { Rest = TEXT("the hose bibb by column ") + N.Mid(3); return TEXT("water"); }
		Rest = N.StartsWith(TEXT("=")) ? N.Mid(1) : N; return TEXT("its supply");
	}
}

TMap<FName, float> AWTCPlant::Walk(FName Flip, FName Flip2) const
{
	// from the sources through the open valves (Flip: as if this one alone stood the other way)
	TArray<bool> Wet; Wet.Init(false, Ways.Num()); TArray<int32> Todo;
	for (const int32 S0 : NetSources) if (Wet.IsValidIndex(S0)) { Wet[S0] = true; Todo.Add(S0); }
	while (!Todo.IsEmpty())
		for (const TPair<int32, FName>& W : Ways[Todo.Pop(EAllowShrinking::No)])
			if (!Wet[W.Key] && (W.Value.IsNone() || IsOpen(W.Value) != (W.Value == Flip || W.Value == Flip2))) { Wet[W.Key] = true; Todo.Add(W.Key); }
	TMap<FName, float> Got; TMap<FName, int32> Of;
	for (const FWTCNetLoad& L : NetLoads) { Got.FindOrAdd(L.Name) += Wet.IsValidIndex(L.At) && Wet[L.At] ? 1.f : 0.f; ++Of.FindOrAdd(L.Name); }
	for (TPair<FName, float>& G : Got) G.Value /= FMath::Max(1, Of[G.Key]);
	return Got;
}

void AWTCPlant::ReadNet()
{
	int32 Most = -1;
	for (const FWTCNetJoin& J : NetJoins) Most = FMath::Max3(Most, J.A, J.B);
	for (const FWTCNetLoad& L : NetLoads) Most = FMath::Max(Most, L.At);
	Ways.SetNum(Most + 1);
	for (const FWTCNetJoin& J : NetJoins) { Ways[J.A].Emplace(J.B, J.Valve); Ways[J.B].Emplace(J.A, J.Valve); }
	Supply = Walk(NAME_None);
	for (const FWTCNetJoin& J : NetJoins)
	{
		if (J.Valve.IsNone()) continue;
		TArray<FName>& C = Cuts.Add(J.Valve);
		for (const TPair<FName, float>& G : Walk(J.Valve)) if (G.Value != Supply[G.Key]) C.Add(G.Key);
	}
	// (v2.19.0: the valves that alone cut nothing off, two by two: what both together do and neither does alone)
	TArray<FName> Spare; for (const TPair<FName, TArray<FName>>& C : Cuts) if (C.Value.IsEmpty() && IsOpen(C.Key)) Spare.Add(C.Key);
	for (int32 I = 0; I < Spare.Num(); ++I) for (int32 K = I + 1; K < Spare.Num(); ++K)
	{
		TArray<FName> Lost; for (const TPair<FName, float>& G : Walk(Spare[I], Spare[K])) if (G.Value != Supply[G.Key]) Lost.Add(G.Key);
		if (Lost.IsEmpty()) continue;
		for (const auto& [V, O] : { TPair<FName, FName>(Spare[I], Spare[K]), TPair<FName, FName>(Spare[K], Spare[I]) }) { FShare& Q = Shares.FindOrAdd(V); for (const FName& L : Lost) Q.Loads.AddUnique(L); Q.Others.AddUnique(O); }
	}
	for (const FWTCNetLoad& L : NetLoads) if (L.Name.ToString().StartsWith(TEXT("HB-")) && ById.Contains(L.Name)) Taps.Add(L.Name);
	// what hangs on each switch: the ends of the feeds (a machine, a lamp's circuit, a filter's drive, a panel's control air), up the chain
	for (const FWTCFeed& F : Feeds)
	{
		if (ById.Contains(F.Load) || F.Load.ToString().StartsWith(TEXT("RUN-"))) continue;
		FName Id = F.Source;
		for (int32 N = 0; N < 24 && !Id.IsNone(); ++N) { Hangs.FindOrAdd(Id).AddUnique(F.Load); const FName* Up = FedBy.Find(Id); Id = Up ? *Up : NAME_None; }
	}
	for (const TPair<FName, float>& P : Speed) Temp.Add(P.Key, P.Key.ToString().StartsWith(TEXT("ACS")) ? 55.f : P.Key.ToString().StartsWith(TEXT("VS")) ? 70.f : 75.f);
	for (const FWTCNeedle& N : Needles) Shown.Add(GetReading(N.Unit, N.Reads));
	Point(0.f, FVector(1.e9));
}

FName AWTCPlant::GetBreak(FName Id) const
{
	for (int32 N = 0; N < 24 && !Id.IsNone(); ++N) { if (!IsOpen(Id)) return Id; const FName* F = FedBy.Find(Id); Id = F ? *F : NAME_None; }
	return NAME_None;
}

float AWTCPlant::GetSet(FName Unit) const
{
	// (ASSUMED: a cooling unit's 50 - 70 deg F, at first 55; a ventilating unit's 60 - 80, at first 70)
	const bool bCool = Unit.ToString().StartsWith(TEXT("ACS")); const int32* N = SetAt.Find(Unit);
	return (bCool ? 50.f : 60.f) + 5.f * (N ? *N : bCool ? 1 : 2);
}

float AWTCPlant::GetReading(FName Unit, FName Reads) const
{
	const FString U = Unit.ToString();
	if (Reads == TEXT("main")) return IsFed(Unit) ? 0.66f : 0.f;
	if (Reads == TEXT("set")) return (GetSet(Unit) - 30.f) / 90.f;
	if (Reads == TEXT("air")) return 0.62f * FMath::Square(GetSpeed(Unit));
	if (Reads == TEXT("stm")) return 0.58f * GetSupply(FName(*(TEXT("STM-") + U)));
	if (Reads == TEXT("chw")) return 0.6f * FMath::Min(GetSupply(FName(*(TEXT("CHWS-L-") + U))), GetSupply(FName(*(TEXT("CHWR-L-") + U))));
	return FMath::Clamp((GetTemp(Unit) - 30.f) / 90.f, 0.f, 1.f);   // (30 - 120 deg F)
}

void AWTCPlant::Point(float Dt, const FVector& Eye)
{
	// the air each machine supplies (ASSUMED, a mild morning): chilled water keeps an ACS's at 55 deg F, steam a VS's at 70; without them it is the air as it came; without the panel's control air the
	// springs shut the chilled water and open the steam; a fan that stands leaves the room's own air at the bulb
	for (TPair<FName, float>& T : Temp)
	{
		const FString U = T.Key.ToString(); const float V = GetSpeed(T.Key); const bool bAir = IsFed(FName(*(TEXT("AIR-") + U)));
		const float Hot = GetSupply(FName(*(TEXT("STM-") + U))), Cold = FMath::Min(GetSupply(FName(*(TEXT("CHWS-L-") + U))), GetSupply(FName(*(TEXT("CHWR-L-") + U))));
		float Want = 75.f;
		// (v2.19.8: the controller holds its set point as far as the coil can: chilled water down to 50, steam up to 90)
		if (U.StartsWith(TEXT("ACS"))) Want = bAir ? FMath::Max(GetSet(T.Key), FMath::Lerp(78.f, 50.f, Cold)) : FMath::Lerp(78.f, 98.f, Hot);
		else if (U.StartsWith(TEXT("VS"))) Want = bAir ? FMath::Min(GetSet(T.Key), FMath::Lerp(62.f, 90.f, Hot)) : FMath::Lerp(62.f, 98.f, Hot);
		Want = FMath::Lerp(82.f, Want, FMath::Clamp(V * 2.f, 0.f, 1.f));
		T.Value += (Want - T.Value) * (1.f - FMath::Exp(-Dt / 9.f));
	}
	for (int32 K = 0; K < Needles.Num() && K < Shown.Num(); ++K)
	{
		const FWTCNeedle& N = Needles[K]; const float Want = GetReading(N.Unit, N.Reads), Old = Shown[K];
		Shown[K] += (Want - Old) * (1.f - FMath::Exp(-Dt * 2.5f));
		if (Dt > 0.f && FMath::Abs(Shown[K] - Old) < 1.e-5f) continue;
		// (made standing at the middle of its scale, 270 degrees over all; seen from before it turns with the clock)
		const FQuat T(N.Axis.GetSafeNormal(), FMath::DegreesToRadians(270.0 * (Shown[K] - 0.5)));
		for (const TObjectPtr<AWTCDoorPiece>& A : N.Pieces) if (A) A->SetActorRotation(T);
	}
}

FString AWTCPlant::Says(const AWTCDoor* D) const
{
	if (!D) return FString();
	const FName Id = D->PlantId; const bool bOn = D->IsOpening();
	auto Plain = [this](FName U) { const TObjectPtr<AWTCDoor>* Q = ById.Find(U); return Q && *Q ? (*Q)->Label : U.ToString(); };
	auto Machine = [this, &Plain, Id](FName U)
	{
		const float V = GetSpeed(U); const FString N = U.ToString();
		if (Runs(U)) return N + (V > 0.99f ? TEXT(" runs") : TEXT(" comes up to speed"));
		FString Why;
		if (IsStopped(U)) Why = TEXT(" (stopped by the fire alarm)");
		else if (const FName B = GetBreak(U); !B.IsNone() && B != Id) Why = TEXT(" (off: ") + Plain(B) + TEXT(")");
		return N + (V > 0.01f ? TEXT(" runs down") : TEXT(" stands")) + Why;
	};
	if (D->PlantKind == TEXT("set"))
	{
		const FName U(*Id.ToString().Mid(4)); const FString At = FString::Printf(TEXT("set to %.0f F, its air %.0f F"), GetSet(U), GetTemp(U));
		return !IsFed(FName(*(TEXT("AIR-") + U.ToString()))) ? At + TEXT(" (no control air: it holds nothing)") : GetSpeed(U) < 0.1f ? At + TEXT(" (the fan stands)") : At;
	}
	if (D->PlantKind == TEXT("ack") || D->PlantKind == TEXT("silence"))
	{
		const int32 N = CountAlarms(); const bool bHush = (D->PlantKind == TEXT("ack") ? Acked : Silenced) >= N;
		return N == 0 ? TEXT("no alarm") : D->PlantKind == TEXT("ack") ? (bHush ? TEXT("the panel's sounder is quiet") : TEXT("the panel sounds")) : bHush ? TEXT("the horns are quiet") : TEXT("the horns sound");
	}
	if (IsBlow(Id)) return bOn ? TEXT("steam blows down into the plenum") : TEXT("it lifts by itself when the tank's pressure is too high");
	if (Taps.Contains(Id)) return !bOn ? FString() : GetSupply(Id) > 0.f ? TEXT("water runs") : TEXT("no water comes: a valve before it is shut");
	if (const FWTCAlarm* A = Alarms.FindByPredicate([Id](const FWTCAlarm& Q) { return Q.Id == Id; }))
	{
		if (!bOn) return FString();
		FString T; for (const FName& U : A->Stops) T += (T.IsEmpty() ? TEXT("") : TEXT(", ")) + Machine(U);
		return T;
	}
	if (D->PlantKind == TEXT("station") || D->PlantKind == TEXT("reset")) { const int32 N = CountAlarms(); return N == 0 ? TEXT("no alarm") : N == 1 ? (Silenced >= 1 ? TEXT("1 alarm, the horns are silenced") : TEXT("1 alarm, the horns sound")) : FString::Printf(TEXT("%d alarms, the horns %s"), N, Silenced >= N ? TEXT("are silenced") : TEXT("sound")); }
	if (const TArray<FName>* C = Cuts.Find(Id))
	{
		if (const FShare* Q = C->IsEmpty() ? Shares.Find(Id) : nullptr)
		{
			int32 Has = 0; for (const FName& L : Q->Loads) if (GetSupply(L) > 0.f) ++Has;
			int32 Ways2 = 0; for (const FName& O : Q->Others) if (IsOpen(O)) ++Ways2;
			FString One; const TCHAR* With = NameLoad(Q->Loads[0].ToString(), One); if (Q->Loads.Num() > 1) One = FString::Printf(TEXT("%d coils and lines"), Q->Loads.Num());
			const TCHAR* Be = Q->Loads.Num() > 1 ? TEXT(" are") : TEXT(" is"); const TCHAR* Get = Q->Loads.Num() > 1 ? TEXT(" have ") : TEXT(" has ");
			if (Has == 0) return One + Be + (!bOn && Ways2 == 0 ? TEXT(" cut off: every valve to it is shut") : TEXT(" cut off: a valve before it is shut"));
			if (Has < Q->Loads.Num()) return One + FString::Printf(TEXT(" hang on it, %d cut off"), Q->Loads.Num() - Has);
			return One + Get + With + (!bOn ? TEXT(" by its other valve") : Ways2 ? TEXT(", by its other valve too") : TEXT(" by this valve alone"));
		}
		if (C->IsEmpty()) return D->bStartOpen ? TEXT("what it feeds is fed another way too") : FString();
		int32 Has = 0; for (const FName& L : *C) if (GetSupply(L) > 0.f) ++Has;
		FString One; const TCHAR* With = NameLoad((*C)[0].ToString(), One);
		if (C->Num() == 1) return One + (Has ? FString(TEXT(" has ")) + With : FString(TEXT(" is cut off")));
		return Has == C->Num() ? FString::Printf(TEXT("%d coils and lines hang on it, all fed"), C->Num()) : FString::Printf(TEXT("%d coils and lines hang on it, %d cut off"), C->Num(), C->Num() - Has);
	}
	FName Key = Id; if (D->PlantKind == TEXT("start")) Key = FName(*(Id.ToString().LeftChop(5) + TEXT("STOP")));
	const TArray<FName>* H = Hangs.Find(Key);
	if (D->PlantSystem == TEXT("AIR")) return bOn ? TEXT("its controllers hold the temperatures") : TEXT("no control air: springs shut the chilled water and open the steam");
	FString Lights;
	if (const FLamps* L = Circuits.Find(Id); L && !L->Lights.IsEmpty()) Lights = FString::Printf(TEXT("its %d lights %s"), L->Lights.Num(), L->bOn ? TEXT("burn") : TEXT("are dark"));
	if (!H || H->IsEmpty()) return !Lights.IsEmpty() ? Lights : D->PlantKind == TEXT("valve") || D->Label.Contains(TEXT("spare")) ? FString() : FString(bOn ? TEXT("live") : TEXT("dead"));
	TArray<FName> M; for (const FName& U : *H) if (Speed.Contains(U)) M.Add(U);
	if (M.Num() == 1) return Machine(M[0]);
	if (M.Num() > 1) { int32 N = 0; for (const FName& U : M) N += Runs(U) ? 1 : 0; return FString::Printf(TEXT("%d machines hang on it, %d run"), M.Num(), N); }
	const FString One = (*H)[0].ToString(); const bool bFed = IsFed((*H)[0]);
	if (One.StartsWith(TEXT("FILTER "))) return bFed ? TEXT("the filter's drive is live") : TEXT("the filter's drive is dead");
	if (One.StartsWith(TEXT("SUMP "))) return bFed ? TEXT("the pump waits for its float") : TEXT("the pump cannot start");
	if (const FLamps* L = Circuits.Find((*H)[0]); L && !L->Lights.IsEmpty()) return FString::Printf(TEXT("%d lights %s"), L->Lights.Num(), L->bOn ? TEXT("burn") : TEXT("are dark"));
	if (!Lights.IsEmpty()) return Lights;
	return H->Num() == 1 ? One + (bFed ? TEXT(" is fed") : TEXT(" is not fed")) : FString(bOn ? TEXT("live") : TEXT("dead"));
}

void AWTCPlant::MakeVoices()
{
	auto Fade = [this](float In, float Out, float Muffle, float Through = 0.6f)
	{
		USoundAttenuation* A = NewObject<USoundAttenuation>(this); FSoundAttenuationSettings& Q = A->Attenuation;
		Q.bAttenuate = true; Q.bSpatialize = true; Q.AttenuationShape = EAttenuationShape::Sphere; Q.AttenuationShapeExtents = FVector(In); Q.FalloffDistance = Out;
		Q.DistanceAlgorithm = EAttenuationDistanceModel::NaturalSound; Q.dBAttenuationAtMax = -42.f;
		// (behind a wall or a casing it is duller and lower)
		Q.bEnableOcclusion = true; Q.OcclusionTraceChannel = ECC_Visibility; Q.OcclusionLowPassFilterFrequency = Muffle; Q.OcclusionVolumeAttenuation = Through; Q.OcclusionInterpolationTime = 0.35f;
		return A;
	};
	Near = Fade(5.f * FT, 55.f * FT, 1400.f); Far = Fade(8.f * FT, 170.f * FT, 1100.f);
	// (v2.19.1, the user: the horns "louder and more directional/bounded by obstacles"; a duct's sheets and a pipe's flow: "a smaller hearable distance")
	Loud = Fade(14.f * FT, 230.f * FT, 750.f, 0.3f); Close = Fade(2.5f * FT, 26.f * FT, 1800.f, 0.5f);
	auto Add = [this](FName Kind, FName Of, const FVector& At, const TCHAR* Path, USoundAttenuation* A, float Vol, float Pitch, const FString& Layer = FString(), const FVector& Out = FVector::ZeroVector)
	{
		USoundWave* W = LoadObject<USoundWave>(nullptr, Path);
		if (!W) { UE_LOG(LogWTCPlant, Warning, TEXT("%s is missing (python unreal/run.py audio)"), Path); return; }
		UAudioComponent* C = NewObject<UAudioComponent>(this);
		C->bAutoActivate = false; C->bAutoDestroy = false; C->SetSound(W); C->AttenuationSettings = A; C->bAllowSpatialization = true;
		C->SetupAttachment(RootComponent); C->SetUsingAbsoluteLocation(true); C->RegisterComponent(); C->SetWorldLocation(At);
		Speakers.Add(C); FVoice V; V.Kind = Kind; V.Of = Of; V.At = At; V.Loud = Vol; V.Pitch = Pitch; V.Layer = Layer; V.Out = Out; V.C = C; if (!A) C->bAllowSpatialization = false; Voices.Add(V);
	};
	TSet<FName> Done;
	for (const FWTCRotor& Q : Rotors)
	{
		if (Done.Contains(Q.Unit)) continue;
		Done.Add(Q.Unit); const bool bPump = Q.Reach < 45.f; const float Own = 0.95f + 0.1f * FMath::Frac(static_cast<float>(GetTypeHash(Q.Unit.ToString()) % 997) / 97.f);   // (no two quite alike)
		if (bPump) Add(TEXT("fan"), Q.Unit, Q.At, TEXT("/Game/Audio/S_Mach_Pump.S_Mach_Pump"), Near, 0.28f, Own, Q.Layer);
		else Add(TEXT("fan"), Q.Unit, Q.At, TEXT("/Game/Audio/S_Mach_Fan.S_Mach_Fan"), Near, FMath::Clamp(0.2f + 0.0022f * Q.Reach, 0.25f, 0.7f), Own * FMath::Clamp(FMath::Pow(FMath::Max(FMath::Abs(Q.Rpm), 100.f) / 600.f, 0.35f), 0.75f, 1.35f), Q.Layer);
	}
	for (const FWTCSounder& Q : Sounders)
	{
		if (Q.Kind == TEXT("horn")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Fa_Horn.S_Fa_Horn"), Loud, 1.f, 1.f, Q.Layer, Q.Out);
		else if (Q.Kind == TEXT("panel")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Fa_Buzzer.S_Fa_Buzzer"), Near, 0.35f, 1.f, Q.Layer);
		else if (Q.Kind == TEXT("water")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Water_Tap.S_Water_Tap"), Near, 0.4f, 1.f, Q.Layer);
		else if (Q.Kind == TEXT("blow")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Flow_Steam.S_Flow_Steam"), Far, 0.85f, 1.35f, Q.Layer);
	}
	// v2.19.1: a telephone off its hook; what flows in the nearest large pipe; the air of the room and of the plenum, all round one
	for (const TObjectPtr<AWTCDoor>& D : Items) if (D && D->PlantKind == TEXT("phone")) Add(TEXT("phone"), D->PlantId, D->Movers.IsEmpty() || D->Movers[0].At.IsEmpty() ? D->GetActorLocation() : D->Movers[0].At[0], TEXT("/Game/Audio/S_Phone_Tone.S_Phone_Tone"), Close, 0.4f, 1.f, D->Layer);
	Add(TEXT("flow"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Flow_Water.S_Flow_Water"), Close, 0.75f, 1.f);
	Add(TEXT("steam"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Flow_Steam.S_Flow_Steam"), Close, 0.5f, 1.f);
	Add(TEXT("room"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Air_Room.S_Air_Room"), nullptr, 0.34f, 1.f);
	Add(TEXT("plenum"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Air_Tunnel.S_Air_Tunnel"), nullptr, 0.8f, 1.f);
}

void AWTCPlant::Hear(float Dt, const FVector& Eye)
{
	const UWTCSettings& Set = UWTCSettings::Read();
	// v2.19.1 (the user: "sounds should also disappear with their source if the corresponding layer is hidden")
	auto Seen = [&Set](const FString& L) { return L.IsEmpty() || Set.IsLayerShown(L); };
	// the nearest large pipe of each kind; how the fans blow; where the ear is
	auto Pipe = [this, &Eye, &Seen](FName Kind, FVector& At, float& Size)
	{
		double Best = 30.0 * FT; Size = 0.f;
		for (const FWTCLine& L : Lines)
		{
			if (L.Kind != Kind) continue;
			for (int32 K = 0; K + 1 < L.Pts.Num(); ++K)
			{
				const FVector P = FMath::ClosestPointOnSegment(Eye, L.Pts[K], L.Pts[K + 1]); const double D = FMath::Max(0.0, FVector::Dist(P, Eye) - L.Size * 1.27);
				if (D < Best && Seen(L.Layer)) { Best = D; At = P; Size = L.Size; }
			}
		}
	};
	// v2.19.12 (the user: "that sound is just the flow of air coming from the FAI shafts to the units louvers, so if a unit isn't on it wouldn't be blowing"): the plenum's air goes with the supply units that draw from it,
	// the room's with all its fans (no pump); with none running there is none
	float Blow = 0.f, Draw = 0.f; int32 Fans = 0, Supplies = 0;
	for (const TPair<FName, float>& P : Speed)
	{
		const FString U = P.Key.ToString(); const bool bSupply = U.StartsWith(TEXT("ACS-")) || U.StartsWith(TEXT("VS-"));
		if (bSupply) { Draw += P.Value; ++Supplies; }
		if (bSupply || U.StartsWith(TEXT("ACR-")) || U.StartsWith(TEXT("E-"))) { Blow += P.Value; ++Fans; }
	}
	Blow /= FMath::Max(1, Fans); Draw /= FMath::Max(1, Supplies);
	bool bRoom = false, bPlenum = false;
	for (const FWTCZone& Z : Zones) if (Eye.X > Z.Min.X && Eye.X < Z.Max.X && Eye.Y > Z.Min.Y && Eye.Y < Z.Max.Y && Eye.Z > Z.Min.Z && Eye.Z < Z.Max.Z) (Z.Kind == TEXT("plenum") ? bPlenum : bRoom) = true;
	const bool bAir = Set.IsLayerShown(TEXT("mechanical"));
	const int32 InAlarm = UWTCSettings::Read().IsSystemWorking(TEXT("firealarm")) ? CountAlarms() : 0;
	for (FVoice& V : Voices)
	{
		if (!V.C) continue;
		float Vol = 0.f, Pitch = V.Pitch; double Reach = 62.0 * FT;
		if (V.Kind == TEXT("room") || V.Kind == TEXT("plenum") || V.Kind == TEXT("flow") || V.Kind == TEXT("steam"))
		{
			float Want = 0.f;
			if (V.Kind == TEXT("room")) Want = bRoom && bAir ? V.Loud * FMath::Pow(Blow, 0.7f) : 0.f;
			else if (V.Kind == TEXT("plenum")) Want = bPlenum && bAir ? V.Loud * FMath::Pow(Draw, 0.8f) : 0.f;
			else { FVector At = V.At; float Size = 0.f; Pipe(V.Kind == TEXT("flow") ? FName(TEXT("water")) : FName(TEXT("steam")), At, Size); if (Size > 0.f) { V.At = At; V.C->SetWorldLocation(At); Want = V.Loud * FMath::Clamp(FMath::Sqrt(Size / 24.f), 0.5f, 1.1f); } }
			V.Now += FMath::Clamp(Want - V.Now, (V.Kind == TEXT("plenum") && !bPlenum ? -4.f : -0.9f) * Dt, 0.9f * Dt);   // (from one room into another it swells and fades; the plenum's stays behind its door: v2.19.12)
			if (V.Now > 0.003f) { V.C->SetVolumeMultiplier(V.Now); if (!V.C->IsPlaying()) V.C->Play(FMath::FRandRange(0.f, 3.f)); } else if (V.C->IsPlaying()) V.C->Stop();
			continue;
		}
		if (V.Kind == TEXT("fan")) { const float X = GetSpeed(V.Of); Vol = V.Loud * FMath::Pow(X, 1.6f); Pitch *= 0.45f + 0.55f * X; }
		else if (V.Kind == TEXT("blow")) { Vol = IsOpen(V.Of) ? V.Loud : 0.f; Reach = 120.0 * FT; }
		else if (V.Kind == TEXT("water")) Vol = Runs_Water(V.Of) ? V.Loud : 0.f;
		else if (V.Kind == TEXT("phone")) { const TObjectPtr<AWTCDoor>* D = ById.Find(V.Of); Vol = D && *D && (*D)->IsOpening() ? V.Loud : 0.f; }
		else { Vol = InAlarm > (V.Kind == TEXT("horn") ? Silenced : V.Kind == TEXT("panel") ? Acked : 0) ? V.Loud : 0.f; if (V.Kind == TEXT("horn")) { Reach = 230.0 * FT; if (!V.Out.IsZero()) Vol *= 0.3f + 0.7f * FMath::Pow(static_cast<float>(0.5 + 0.5 * FVector::DotProduct(V.Out, (Eye - V.At).GetSafeNormal())), 1.4f); } }
		if (!Seen(V.Layer)) Vol = 0.f;
		V.Now = Vol;
		const bool bOn = Vol > 0.002f && FVector::DistSquared(V.At, Eye) < Reach * Reach;
		if (bOn)
		{
			V.C->SetVolumeMultiplier(Vol); V.C->SetPitchMultiplier(Pitch);
			if (!V.C->IsPlaying()) V.C->FadeIn(V.Kind == TEXT("fan") ? 0.6f : 0.05f, 1.f, V.Kind == TEXT("fan") ? FMath::FRandRange(0.f, 5.f) : 0.f);
		}
		else if (V.C->IsPlaying()) V.C->Stop();
	}
}

void AWTCPlant::Sweep(float Dt, const FVector& Eye)
{
	// v2.19.1 (the user: "when a unit is turned on, you should be able to also hear the air begin flowing through the ducts ... light expanding duct sounds that run along the duct from beginning to end at first start")
	constexpr float PACE = 13.f * FT;   // ASSUMED: slower than the air, so that the ear can follow it
	for (const TPair<FName, float>& P : Speed)
	{
		if (P.Value <= 0.02f) { Still.Add(P.Key); continue; }
		if (P.Value < 0.12f || !Still.Remove(P.Key)) continue;
		const FWTCRotor* Q = Rotors.FindByPredicate([&P](const FWTCRotor& R) { return R.Unit == P.Key; });
		for (int32 K = 0; K < Lines.Num(); ++K)
		{
			const FWTCLine& L = Lines[K];
			if (L.Kind != TEXT("duct") || L.Unit != P.Key || L.Pts.Num() < 2) continue;
			FSweep S; S.Line = K; for (int32 J = 0; J + 1 < L.Pts.Num(); ++J) S.Length += FVector::Dist(L.Pts[J], L.Pts[J + 1]);
			if (Q) S.Way = -0.6f * FMath::Min(FVector::Dist(Q->At, L.Pts[0]), 60.0 * FT);   // (a branch begins when the air has come to it)
			Sweeps.Add(S);
		}
	}
	for (int32 I = Sweeps.Num() - 1; I >= 0; --I)
	{
		FSweep& S = Sweeps[I]; const FWTCLine& L = Lines[S.Line]; S.Way += PACE * Dt;
		if (S.Way >= S.Next)
		{
			float Left = S.Next; FVector At = L.Pts.Last();
			for (int32 J = 0; J + 1 < L.Pts.Num(); ++J) { const float D = FVector::Dist(L.Pts[J], L.Pts[J + 1]); if (Left <= D) { At = FMath::Lerp(L.Pts[J], L.Pts[J + 1], static_cast<double>(Left / FMath::Max(D, 1.f))); break; } Left -= D; }
			S.Next += FMath::FRandRange(2.2f, 5.5f) * FT;
			if (FVector::DistSquared(At, Eye) < FMath::Square(30.0 * FT) && (L.Layer.IsEmpty() || UWTCSettings::Read().IsLayerShown(L.Layer)))
				if (USoundWave* W = LoadObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/S_Duct_Pop_%d.S_Duct_Pop_%d"), 1 + Pops % 4, 1 + Pops % 4)))
				{
					UGameplayStatics::PlaySoundAtLocation(this, W, At, FMath::FRandRange(0.25f, 0.7f), FMath::Clamp(1.25f - L.Size / 160.f, 0.75f, 1.2f) * FMath::FRandRange(0.88f, 1.12f), 0.f, Close); ++Pops;
				}
		}
		if (S.Way > S.Length) Sweeps.RemoveAtSwap(I);
	}
}

float AWTCPlant::GetLoudness(FName Kind) const { float M = 0.f; for (const FVoice& V : Voices) if (V.Kind == Kind && V.C && V.C->IsPlaying()) M = FMath::Max(M, V.Now); return M; }

int32 AWTCPlant::CountSounds(FName Kind, bool bPlaying) const { int32 N = 0; for (const FVoice& V : Voices) if (V.Kind == Kind && V.C && (!bPlaying || V.C->IsPlaying())) ++N; return N; }

void AWTCPlant::Clack(const AWTCDoor* D) const
{
	const bool bButton = D->PlantKind == TEXT("start") || D->PlantKind == TEXT("stop") || D->PlantKind == TEXT("reset") || D->PlantKind == TEXT("station") || D->PlantKind == TEXT("detector") || D->PlantKind == TEXT("ack") || D->PlantKind == TEXT("silence");
	static int32 Turn = 0; ++Turn;
	const FString Valve = FString::Printf(TEXT("/Game/Audio/S_Act_Valve_%d.S_Act_Valve_%d"), 1 + Turn % 3, 1 + Turn % 3);   // (v2.19.1, the user: "more squeaky than rubbing carpet": three of them)
	const TCHAR* Path = D->PlantKind == TEXT("valve") ? *Valve : D->PlantKind == TEXT("phone") ? TEXT("/Game/Audio/S_Act_Phone.S_Act_Phone") : bButton ? TEXT("/Game/Audio/S_Act_Button.S_Act_Button") : D->PlantKind == TEXT("breaker") ? TEXT("/Game/Audio/S_Act_Breaker.S_Act_Breaker") : TEXT("/Game/Audio/S_Act_Switch.S_Act_Switch");
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, Path)) UGameplayStatics::PlaySoundAtLocation(this, W, D->Movers.IsEmpty() || D->Movers[0].At.IsEmpty() ? D->GetActorLocation() : D->Movers[0].At[0], 0.5f, D->PlantKind == TEXT("valve") ? FMath::FRandRange(0.9f, 1.1f) : 1.f, 0.f, Near);
}
