#include "WTCPlant.h"

#include "Components/AudioComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/RectLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/TextRenderComponent.h"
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
#include "Net/UnrealNetwork.h"
#include "Sound/SoundAttenuation.h"
#include "Sound/SoundWave.h"
#include "WTCAudio.h"
#include "WTCBoard.h"
#include "WTCDoor.h"
#include "WTCLift.h"
#include "WTCSettings.h"
#include "WTCWater.h"
#include "WTCSite.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCPlant, Log, All);

namespace
{
	constexpr float FT = 30.48f;
	constexpr float DAMPER_S = 20.f, CLEAR_S = 90.f;   // v2.22.12, ASSUMED: a pneumatic operator's way from end to end; the time a purge takes to clear an area of its smoke (some ten changes of air an hour would take longer: shortened)
	constexpr float UP_S = 10.f, DOWN_S = 25.f;     // ASSUMED: a belted fan comes up to its speed, and runs down (v2.19.13, the user: "a touch longer")
	const float QUIET = FMath::Pow(10.f, -UWTCAudio::SILENT_DB / 20.f);   // nothing left to hear (v2.19.15)
	constexpr double SEEN = 60.0 * FT;              // a wheel farther off is not turned: it cannot be made out
	constexpr double MOTES = 45.0 * FT;             // the dust farther off is not drawn
	constexpr double PER_SQFT = 2.5;                // specks to a square foot of a grille, 24 at least, 120 at most (ASSUMED: what the eye can follow)
}

AWTCPlant::AWTCPlant()
{
	PrimaryActorTick.bCanEverTick = true;
	bReplicates = true; bAlwaysRelevant = true; SetNetUpdateFrequency(10.f);   // (v2.19.14: which stations have given their alarm)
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
		const bool bSteam = IsBlow(V.Unit) && MS; const bool bWater = IsTap(V.Unit);   // (Taps are read later: ReadNet)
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
		const int32 Count = bWater ? 0 /* (v2.20.16: WTCWater draws what runs out of a tap) */ : bSteam ? 340 : FMath::Clamp(FMath::RoundToInt32(4.0 * V.Half.X * V.Half.Y / (FT * FT) * PER_SQFT), 24, 120);
		for (int32 K = 0; K < Count; ++K)
		{
			// (out of a supply they fly on and slow down; into a return they gather from around it)
			const double A = R.FRandRange(-0.96f, 0.96f) * V.Half.X, B = R.FRandRange(-0.96f, 0.96f) * V.Half.Y;
			const FVector P = V.At + V.Side * A + Up * B + V.Out * 1.5;
			const FVector Way = (V.Out + V.Side * R.FRandRange(-0.18f, 0.18f) + Up * R.FRandRange(-0.18f, 0.18f)).GetSafeNormal() * (S * R.FRandRange(0.6f, 1.05f) * (bIn ? -1.f : 1.f));
			const int32 I = C->AddInstance(FTransform(FQuat::Identity, P, FVector(1.e-4)), true);
			const float D[5] = { static_cast<float>(Way.X), static_cast<float>(Way.Y), static_cast<float>(Way.Z), R.FRand(), bSteam ? R.FRandRange(24.f, 62.f) : R.FRandRange(0.3f, 0.65f) };   // (v2.20.11: the dust under half of what it was, the water's drops as before: beside a lamp the specks looked like leaks of light)
			C->SetCustomData(I, MakeArrayView(D, 5));
		}
		C->SetCustomPrimitiveDataFloat(0, 0.f); C->SetCustomPrimitiveDataFloat(1, 0.f);
		C->SetVisibility(false);
		Air.Add(C);
	}
	// v2.19.13: the fire alarm's displays: a line of text for each of theirs, dark on the display's own light face
	UMaterialInterface* Ink = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/EngineMaterials/DefaultTextMaterialOpaque.DefaultTextMaterialOpaque"));
	for (const FWTCScreen& Q : Screens) for (int32 K = 0; K < (Q.Own.IsEmpty() ? 2 : 1); ++K)
	{
		UTextRenderComponent* T = NewObject<UTextRenderComponent>(this);
		T->SetMobility(EComponentMobility::Movable); T->SetupAttachment(RootComponent); T->SetUsingAbsoluteLocation(true); T->SetUsingAbsoluteRotation(true); T->SetUsingAbsoluteScale(true); if (Ink) T->SetTextMaterial(Ink);
		T->SetCollisionEnabled(ECollisionEnabled::NoCollision); T->SetCastShadow(false); T->SetTextRenderColor(FColor(16, 18, 12)); T->SetWorldSize(Q.H * 1.45f); T->SetVerticalAlignment(EVRTA_TextCenter); T->SetHorizontalAlignment(Q.Own.IsEmpty() ? EHTA_Left : EHTA_Center); T->SetText(FText::GetEmpty()); T->RegisterComponent();
		// (a text's front looks along its X, its lines run along -Y as it is read: Y to the left)
		const FVector Up = FVector::CrossProduct(Q.Right, Q.Out).GetSafeNormal().Z < 0.0 ? -FVector::CrossProduct(Q.Right, Q.Out).GetSafeNormal() : FVector::CrossProduct(Q.Right, Q.Out).GetSafeNormal();
		T->SetWorldLocationAndRotation(Q.At + Q.Out * 0.03 + Up * (Q.Own.IsEmpty() ? (0.5 - K) * Q.Line : 0.0) - Q.Right * (Q.Own.IsEmpty() ? Q.W / 2.0 - 0.1 : 0.0), FRotationMatrix::MakeFromXZ(Q.Out, Up).ToQuat());
		Texts.Add(T);
	}
	if (!Rotors.IsEmpty() || !Items.IsEmpty())
		UE_LOG(LogWTCPlant, Display, TEXT("%d valves and switches, %d turning machines, %d grilles, %d feeds"), Items.Num(), Rotors.Num(), Vents.Num(), Feeds.Num());
	ReadNet();
	FindLamps();
	MakeVoices();
	WriteState();
}

/** v2.20.13: "B4-SW-35/2": the second pole of B4-SW-35, a switch that breaks two circuits */
static FName Own(FName Id) { FString A, B; return Id.ToString().Split(TEXT("/"), &A, &B) ? FName(*A) : Id; }
bool AWTCPlant::IsTripped(const AWTCDoor* D) const { return D && !IsOpen(FName(*D->PlantId.ToString().LeftChop(5))); }
bool AWTCPlant::IsOpen(FName Id) const { const TObjectPtr<AWTCDoor>* D = ById.Find(Own(Id)); return !D || !*D || (*D)->IsOpening(); }

bool AWTCPlant::IsFed(FName Id) const
{
	for (int32 N = 0; N < 24 && !Id.IsNone(); ++N)
	{
		if (!IsOpen(Id)) return false;
		const FName* F = FedBy.Find(Id); Id = F ? *F : NAME_None;
	}
	return true;
}

void AWTCPlant::Remote(FName Unit, bool bGo)
{
	for (int32 N = 0; N < 24 && !Unit.IsNone(); ++N)
	{
		if (const TObjectPtr<AWTCDoor>* D = ById.Find(Own(Unit)); D && *D && (*D)->PlantKind == TEXT("stop")) { if ((*D)->IsOpening() != bGo) (*D)->Tell(bGo); return; }
		const FName* F = FedBy.Find(Unit); Unit = F ? *F : NAME_None;
	}
}

bool AWTCPlant::HasCurrent(FName Unit) const
{
	for (int32 N = 0; N < 24 && !Unit.IsNone(); ++N)
	{
		const TObjectPtr<AWTCDoor>* D = ById.Find(Own(Unit)); if (!(D && *D && (*D)->PlantKind == TEXT("stop")) && !IsOpen(Unit)) return false;
		const FName* F = FedBy.Find(Unit); Unit = F ? *F : NAME_None;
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
		bool bStops = A.Stops.Contains(Unit);
		if (!bStops && A.Cross.Contains(Unit)) for (const FWTCAlarm& B : Alarms) if (B.Unit == A.Unit && B.bCasing != A.bCasing && Smells(B.Id)) { bStops = true; break; }
		// v2.22.11 (WTC-499.18 E-1 note 6, "smoke purge (by-pass) operation"): its smoke purge key at "Big Blue" stands on PURGE: it keeps running (and draws the smoke off: Purge)
		if (bStops) { const AWTCBoard* Blue = AWTCBoard::Of(GetWorld()); return !Blue || !Blue->IsPurging(Unit); }
	}
	return false;
}

int32 AWTCPlant::WatchOf(FName Unit) const
{
	if (!UWTCSettings::Read().IsSystemWorking(TEXT("firealarm"))) return 0;
	int32 N = 0;
	for (const FWTCAlarm& A : Alarms) if (A.Unit == Unit) { if (Smells(A.Id)) return 2; N = 1; }
	return N;
}

void AWTCPlant::Purge(float Dt)
{
	// v2.22.12 (the user: "smoke purge means the fans ... suck air out of an area that is on fire or smokey and exhausts the smoke"): the key's relay at each unit's dampers (O&M Manual No. 15, figure 4.14): the return air damper shuts, the spill
	// damper opens, the supplies take outside air alone; the return and exhaust fans blow what they draw outside.  A detector in alarm stands for smoke in its unit's area: it goes while the area is purged, and stays while it is not
	const AWTCBoard* Blue = AWTCBoard::Of(GetWorld());
	for (const TPair<FName, float>& P : Speed)
	{
		float& V = Spill.FindOrAdd(P.Key, 0.f); const bool bOn = Blue && Blue->IsPurging(P.Key);
		if (bOn || V > 0.f) V = FMath::Clamp(V + (bOn ? Dt : -Dt) / DAMPER_S, 0.f, 1.f);
	}
	for (const FWTCAlarm& A : Alarms) if (Smells(A.Id) && !Smoke.Contains(A.Unit)) Smoke.Add(A.Unit, 1.f);
	for (auto It = Smoke.CreateIterator(); It; ++It)
	{
		if (WatchOf(It.Key()) != 2) { It.RemoveCurrent(); continue; }
		if (Blue && GetSpill(It.Key()) > 0.9f && Blue->IsDrawnOff(It.Key(), [this](FName U) { return GetSpeed(U); })) It.Value() = FMath::Max(0.f, It.Value() - Dt / CLEAR_S);
	}
}

bool AWTCPlant::Smells(FName Id) const { const TObjectPtr<AWTCDoor>* D = ById.Find(Id); return D && InAlarm(*D); }

static bool IsAlarmKind(const AWTCDoor* D) { return D && (D->PlantKind == TEXT("detector") || D->PlantKind == TEXT("station")); }
bool AWTCPlant::InAlarm(const AWTCDoor* D) const { return IsAlarmKind(D) && (D->IsOpening() || Latched.Contains(D->PlantId)); }
void AWTCPlant::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const { Super::GetLifetimeReplicatedProps(OutLifetimeProps); DOREPLIFETIME(AWTCPlant, Latched); }

int32 AWTCPlant::CountAlarms() const
{
	int32 N = 0;
	for (const TObjectPtr<AWTCDoor>& D : Items) if (InAlarm(D)) ++N;
	return N;
}

bool AWTCPlant::IsLit(FName C) const
{
	if (C == TEXT("FA-ALARM")) return CountAlarms() > 0;
	if (C == TEXT("FA-SILENCED")) return Silenced > 0;
	// v2.19.8: a zone of the first smoke detection panel: any detector of its unit
	if (const FString T = C.ToString(); T.StartsWith(TEXT("FA-Z-"))) { const FName U(*T.Mid(5)); return Alarms.ContainsByPredicate([this, U](const FWTCAlarm& A) { return A.Unit == U && Smells(A.Id); }); }
	if (C == TEXT("FA-TROUBLE")) return !IsFed(TEXT("FA-POWER"));   // (the panel has lost its current; its batteries keep it at work)
	if (const TObjectPtr<AWTCDoor>* D = ById.Find(C); D && IsAlarmKind(*D)) return InAlarm(*D);
	// v2.18.2: a motor's pilot light: it burns while the motor runs (one that stands on another level: while it is fed)
	if (C.ToString().StartsWith(TEXT("RUN-SUMP-"))) { const AWTCWater* Wt = AWTCWater::Of(GetWorld()); return Wt && Wt->IsPumping(C) && IsFed(C); }   // (v2.20.16: water in its pit)
	if (const FString T = C.ToString(); T.StartsWith(TEXT("RUN-"))) if (const FName U(*T.Mid(4)); Speed.Contains(U)) return Runs(U);
	return IsFed(C);
}

void AWTCPlant::Reset()
{
	for (const TObjectPtr<AWTCDoor>& D : Items) if (D && D->PlantKind == TEXT("detector") && D->IsOpening()) D->Tell(false);
	Latched.RemoveAll([this](FName Id) { const TObjectPtr<AWTCDoor>* D = ById.Find(Id); return !D || !*D || !(*D)->IsOpening(); });   // (a station still pulled gives its alarm at once again)
	ForceNetUpdate();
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
			if (G) { C.Glass.Add(G); C.Glow.Add(G->GetMaterial(0)); Glows.AddUnique(G->GetMaterial(0)); }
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
		if ((D->PlantKind != TEXT("start") && D->PlantKind != TEXT("trip")) || Was[K]) Clack(D);
		if (D->PlantKind == TEXT("trip"))
		{
			// v2.21.10 (the user: "push to trip in the electrical panels does not work"): the main it is on is thrown; its handle sets it again
			if (!Was[K]) continue;
			Now = TEXT("tripped");
			if (GetNetMode() != NM_Client) if (const TObjectPtr<AWTCDoor>* Main = ById.Find(FName(*D->PlantId.ToString().LeftChop(5))); Main && *Main && (*Main)->IsOpening()) (*Main)->Tell(false);
		}
		if (D->PlantKind == TEXT("start"))
		{
			// (START lets its STOP out again: the motor may run)
			if (!Was[K]) continue;
			Now = TEXT("pressed");
			if (GetNetMode() != NM_Client) if (const TObjectPtr<AWTCDoor>* Stop = ById.Find(FName(*(D->PlantId.ToString().LeftChop(5) + TEXT("STOP")))); Stop && *Stop && !(*Stop)->IsOpening()) (*Stop)->Tell(true);
		}
		if (IsAlarmKind(D)) Now = Was[K] ? TEXT("in alarm") : D->PlantKind == TEXT("station") ? TEXT("set back") : TEXT("clear");
		if (Was[K] && D->PlantKind == TEXT("station") && GetNetMode() != NM_Client) { Latched.AddUnique(D->PlantId); ForceNetUpdate(); }
		// v2.19.8: a set point's knob: each press the next of five; the alarm panel's keys: quiet until the next alarm
		if (D->PlantKind == TEXT("set")) { if (!Was[K]) continue; const FName U(*D->PlantId.ToString().Mid(4)); int32& N = SetAt.FindOrAdd(U, U.ToString().StartsWith(TEXT("ACS")) ? 1 : 2); N = (N + 1) % 5; Now = TEXT("turned"); }
		if (D->PlantKind == TEXT("key")) { if (!Was[K]) continue; KeyIn(D->PlantId.ToString().Mid(7)); Now = TEXT("pressed"); }
		if (D->PlantKind == TEXT("ack")) { if (!Was[K]) continue; Acked = CountAlarms(); Now = TEXT("pressed"); }
		if (D->PlantKind == TEXT("silence")) { if (!Was[K]) continue; Silenced = CountAlarms(); Now = TEXT("pressed"); }
		if (D->PlantKind == TEXT("reset")) { if (!Was[K]) continue; Now = TEXT("reset"); if (GetNetMode() != NM_Client) Reset(); }
		UE_LOG(LogWTCPlant, Display, TEXT("%s: %s (%s)"), *D->PlantId.ToString(), Now, *D->Label);
		FFileHelper::SaveStringToFile(FString::Printf(TEXT("%s,%s,%s,%s,\"%s\"\n"), *FDateTime::Now().ToString(TEXT("%Y-%m-%d %H:%M:%S")), *D->PlantId.ToString(), *D->PlantKind.ToString(), Now, *D->Label.Replace(TEXT("\""), TEXT("\"\""))),
			*(FPaths::ProjectSavedDir() / TEXT("Plant/log.csv")), FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM, &IFileManager::Get(), FILEWRITE_Append);
	}
	// (the RESET key springs back)
	if (GetNetMode() != NM_Client) for (const TObjectPtr<AWTCDoor>& D : Items) if (D && (D->PlantKind == TEXT("reset") || D->PlantKind == TEXT("start") || D->PlantKind == TEXT("set") || D->PlantKind == TEXT("key") || D->PlantKind == TEXT("ack") || D->PlantKind == TEXT("silence") || D->PlantKind == TEXT("trip")) && D->IsOpening() && D->GetOpen() > 0.99f) D->Tell(false);
	{ const int32 N = CountAlarms(); Acked = FMath::Min(Acked, N); Silenced = FMath::Min(Silenced, N); }
	if (bAny) { WriteState(); Supply = Walk(NAME_None); Flow(); }
	SwitchLamps();   // (every time: a motor's light goes with the Options' systems too)
}

void AWTCPlant::Tick(float Dt)
{
	Super::Tick(Dt);
	if ((Since += Dt) > 0.2f) { Purge(Since); Since = 0.f; Look(); }

	FVector Eye = FVector::ZeroVector; FRotator Dir;
	if (const APlayerController* PC = GetWorld()->GetFirstPlayerController()) PC->GetPlayerViewPoint(Eye, Dir);
	const UWTCSettings* S = &UWTCSettings::Read();
	for (TPair<FName, float>& P : Speed)
		if (const float Want = Runs(P.Key) ? 1.f : 0.f; P.Value != Want) P.Value = Want > P.Value ? FMath::Min(1.f, P.Value + Dt / UP_S) : FMath::Max(0.f, P.Value - Dt / DOWN_S);

	Point(Dt, Eye); Hear(Dt, Eye); Sweep(Dt, Eye); ShowScreens(Dt, Eye);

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
		const bool bTap = Taps.Contains(Vents[K].Unit); const float V = IsBlow(Vents[K].Unit) ? (Blows(Vents[K].Unit) ? 1.f : 0.f) : bTap ? (Runs_Water(Vents[K].Unit) ? 1.f : 0.f) : GetSpeed(Vents[K].Unit);   // (v2.18.2: the drops out of a hose bibb go the same way)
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
		if (AWTCPlant::IsTap(FName(*N))) { Rest = N.Mid(3, 2) + (N.EndsWith(TEXT("-JAN")) ? TEXT("'s mop basin") : N.EndsWith(TEXT("-TAP")) ? TEXT("'s wash basins") : N.Contains(TEXT("-U")) ? TEXT("'s urinals") : TEXT("'s water closets")); return TEXT("water"); }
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

void AWTCPlant::Flow()
{
	// v2.19.13 (the user: "when a pipe is cut off at any point, make sure nothing downstream, that isn't also supplied by something else ... does not have flow sounds"): where it flows: the wet stretches less every dead
	// end (what is shut off, capped, or feeds a coil whose other pipe is shut): src/world/plant.ts `flow`
	const int32 N = Ways.Num(); TArray<bool> Wet; Wet.Init(false, N); TArray<int32> Todo; TSet<int32> Ends, Takers;
	for (const int32 S0 : NetSources) if (Wet.IsValidIndex(S0)) { Wet[S0] = true; Todo.Add(S0); Ends.Add(S0); }
	while (!Todo.IsEmpty()) for (const TPair<int32, FName>& W : Ways[Todo.Pop(EAllowShrinking::No)]) if (!Wet[W.Key] && (W.Value.IsNone() || IsOpen(W.Value))) { Wet[W.Key] = true; Todo.Add(W.Key); }
	for (const FWTCNetLoad& L : NetLoads)
	{
		if (!Wet.IsValidIndex(L.At) || !Wet[L.At]) continue;
		const FString S = L.Name.ToString();
		const bool bTakes = S.StartsWith(TEXT("CHW")) ? FMath::Min(GetSupply(FName(*(TEXT("CHWS-L-") + S.Mid(7)))), GetSupply(FName(*(TEXT("CHWR-L-") + S.Mid(7))))) > 0.f
			: IsTap(L.Name) || IsBlow(L.Name) ? IsOpen(L.Name) : !(S.StartsWith(TEXT("=")) && (S.Contains(TEXT("fill")) || S.Contains(TEXT("capped")) || S.Contains(TEXT("vent of"))));
		if (bTakes) Takers.Add(L.At);
	}
	TArray<TArray<int32>> Links; Links.SetNum(N); TArray<int32> Deg; Deg.Init(0, N); Flows = Wet; TArray<int32> Cut;
	for (int32 A = 0; A < N; ++A) if (Wet[A]) { for (const TPair<int32, FName>& W : Ways[A]) if (W.Key != A && Wet[W.Key] && (W.Value.IsNone() || IsOpen(W.Value))) Links[A].AddUnique(W.Key); Deg[A] = Links[A].Num(); }
	auto Dead = [&](int32 K) { return Deg[K] < 2 && !Takers.Contains(K) && !Ends.Contains(K); };
	for (int32 K = 0; K < N; ++K) if (Flows[K] && Dead(K)) Cut.Add(K);
	while (!Cut.IsEmpty()) { const int32 K = Cut.Pop(EAllowShrinking::No); if (!Flows[K]) continue; Flows[K] = false; for (const int32 B : Links[K]) if (Flows[B]) { --Deg[B]; if (Dead(B)) Cut.Add(B); } }
	TArray<bool> Seen; Seen.Init(false, N);   // (what is wet from a source with nothing left that takes it stands still)
	for (int32 K = 0; K < N; ++K)
	{
		if (!Flows[K] || Seen[K]) continue;
		TArray<int32> Part; Part.Add(K); Seen[K] = true; bool bTaken = false;
		for (int32 I = 0; I < Part.Num(); ++I) { bTaken |= Takers.Contains(Part[I]); const int32 Q = Part[I]; for (const int32 B : Links[Q]) if (Flows[B] && !Seen[B]) { Seen[B] = true; Part.Add(B); } }
		if (!bTaken) for (const int32 Q : Part) Flows[Q] = false;
	}
}

void AWTCPlant::ReadNet()
{
	int32 Most = -1;
	for (const FWTCNetJoin& J : NetJoins) Most = FMath::Max3(Most, J.A, J.B);
	for (const FWTCNetLoad& L : NetLoads) Most = FMath::Max(Most, L.At);
	Ways.SetNum(Most + 1);
	for (const FWTCNetJoin& J : NetJoins) { Ways[J.A].Emplace(J.B, J.Valve); Ways[J.B].Emplace(J.A, J.Valve); }
	Supply = Walk(NAME_None); Flow();
	for (const FWTCNetJoin& J : NetJoins)
	{
		if (J.Valve.IsNone()) continue;
		TArray<FName>& C = Cuts.Add(J.Valve);
		for (const TPair<FName, float>& G : Walk(J.Valve)) if (G.Value != Supply[G.Key] && !IsBlow(G.Key)) C.Add(G.Key);
	}
	// (v2.19.0: the valves that alone cut nothing off, two by two: what both together do and neither does alone)
	TArray<FName> Spare; for (const TPair<FName, TArray<FName>>& C : Cuts) if (C.Value.IsEmpty() && IsOpen(C.Key)) Spare.Add(C.Key);
	for (int32 I = 0; I < Spare.Num(); ++I) for (int32 K = I + 1; K < Spare.Num(); ++K)
	{
		TArray<FName> Lost; for (const TPair<FName, float>& G : Walk(Spare[I], Spare[K])) if (G.Value != Supply[G.Key] && !IsBlow(G.Key)) Lost.Add(G.Key);
		if (Lost.IsEmpty()) continue;
		for (const auto& [V, O] : { TPair<FName, FName>(Spare[I], Spare[K]), TPair<FName, FName>(Spare[K], Spare[I]) }) { FShare& Q = Shares.FindOrAdd(V); for (const FName& L : Lost) Q.Loads.AddUnique(L); Q.Others.AddUnique(O); }
	}
	for (const FWTCNetLoad& L : NetLoads) if (IsTap(L.Name) && ById.Contains(L.Name)) Taps.Add(L.Name);
	// what hangs on each switch: the ends of the feeds (a machine, a lamp's circuit, a filter's drive, a panel's control air), up the chain
	for (const FWTCFeed& F : Feeds)
	{
		if (ById.Contains(Own(F.Load)) || F.Load.ToString().StartsWith(TEXT("RUN-"))) continue;
		FName Id = F.Source;
		for (int32 N = 0; N < 24 && !Id.IsNone(); ++N) { Hangs.FindOrAdd(Own(Id)).AddUnique(F.Load); const FName* Up = FedBy.Find(Id); Id = Up ? *Up : NAME_None; }
	}
	for (const TPair<FName, float>& P : Speed) Temp.Add(P.Key, P.Key.ToString().StartsWith(TEXT("ACS")) ? 55.f : P.Key.ToString().StartsWith(TEXT("VS")) ? 70.f : 75.f);
	for (const FWTCNeedle& N : Needles) Shown.Add(GetReading(N.Unit, N.Reads));
	Point(0.f, FVector(1.e9));
}

FName AWTCPlant::GetBreak(FName Id) const
{
	for (int32 N = 0; N < 24 && !Id.IsNone(); ++N) { if (!IsOpen(Id)) return Own(Id); const FName* F = FedBy.Find(Id); Id = F ? *F : NAME_None; }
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
	// (v2.22.11: a hydraulic elevator's, of 1,000 psi: what its car's weight makes, more as the pump lifts it, less as its oil runs back: src/world/plant.ts)
	if (Reads == TEXT("oil")) { for (TActorIterator<AWTCLift> It(GetWorld()); It; ++It) if (It->Power == Unit) return It->GetVel() > 0.f ? 0.47f : It->GetVel() < 0.f ? 0.31f : 0.38f; return 0.38f; }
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
	if (D->PlantKind == TEXT("key")) return FString();
	// v2.22.11: a hydraulic elevator's two valves
	if (D->PlantKind == TEXT("valve")) for (TActorIterator<AWTCLift> It(GetWorld()); It; ++It)
	{
		if (It->OilValve == Id) return bOn ? TEXT("oil can go to and from its jack") : TEXT("no oil goes to or from its jack: the car stands");
		if (It->LowerValve == Id) return !bOn ? TEXT("shut, as it should be") : It->OilShut() ? TEXT("the shutoff valve holds the oil") : It->GetPos() > 0.f ? TEXT("its oil runs back into the tank: the car sinks") : TEXT("the car is down");
	}
	if (D->PlantKind == TEXT("ack") || D->PlantKind == TEXT("silence"))
	{
		const int32 N = CountAlarms(); const bool bHush = (D->PlantKind == TEXT("ack") ? Acked : Silenced) >= N;
		return N == 0 ? TEXT("no alarm") : D->PlantKind == TEXT("ack") ? (bHush ? TEXT("the panel's sounder is quiet") : TEXT("the panel sounds")) : bHush ? TEXT("the horns are quiet") : TEXT("the horns sound");
	}
	if (IsBlow(Id)) return bOn ? (Blows(Id) ? TEXT("steam blows down into the plenum") : TEXT("nothing blows: its tank has no steam")) : TEXT("it lifts by itself when the tank's pressure is too high");
	if (Taps.Contains(Id)) return !bOn ? FString() : GetSupply(Id) > 0.f ? TEXT("water runs") : TEXT("no water comes: a valve before it is shut");
	if (const FWTCAlarm* A = Alarms.FindByPredicate([Id](const FWTCAlarm& Q) { return Q.Id == Id; }))
	{
		if (!bOn) return FString();
		FString T; for (const FName& U : A->Stops) T += (T.IsEmpty() ? TEXT("") : TEXT(", ")) + Machine(U);
		return T;
	}
	if (D->PlantKind == TEXT("station") || D->PlantKind == TEXT("reset"))
	{
		const int32 N = CountAlarms(); const bool bPulled = Latched.ContainsByPredicate([this](FName Id) { const TObjectPtr<AWTCDoor>* Q = ById.Find(Id); return Q && *Q && (*Q)->IsOpening(); });
		const FString Then = N == 0 ? FString() : D->PlantKind == TEXT("station") ? (Latched.Contains(D->PlantId) ? TEXT(", until RESET at the alarm panel") : TEXT("")) : bPulled ? TEXT("; a station is still pulled: set it back first") : TEXT("");
		if (N == 0) return TEXT("no alarm");
		const TCHAR* Horns = Silenced >= N ? TEXT("are silenced") : TEXT("sound");
		return (N == 1 ? FString::Printf(TEXT("1 alarm, the horns %s"), Horns) : FString::Printf(TEXT("%d alarms, the horns %s"), N, Horns)) + Then;
	}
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
	FName Key = Id; if (D->PlantKind == TEXT("start")) Key = FName(*(Id.ToString().LeftChop(5) + TEXT("STOP"))); if (D->PlantKind == TEXT("trip")) Key = FName(*Id.ToString().LeftChop(5));
	const TArray<FName>* H = Hangs.Find(Key);
	if (D->PlantSystem == TEXT("AIR")) return bOn ? TEXT("its controllers hold the temperatures") : TEXT("no control air: springs shut the chilled water and open the steam");
	FString Lights;
	if (const FLamps* L = Circuits.Find(Id); L && !L->Lights.IsEmpty()) Lights = FString::Printf(TEXT("its %d lights %s"), L->Lights.Num(), L->bOn ? TEXT("burn") : TEXT("are dark"));
	if (!H || H->IsEmpty()) return !Lights.IsEmpty() ? Lights : D->PlantKind == TEXT("valve") || D->Label.Contains(TEXT("spare")) ? FString() : FString(bOn ? TEXT("live") : TEXT("dead"));
	TArray<FName> M; for (const FName& U : *H) if (Speed.Contains(U)) M.Add(U);
	if (M.Num() == 1) return Machine(M[0]);
	if (M.Num() > 1) { int32 N = 0; for (const FName& U : M) N += Runs(U) ? 1 : 0; return FString::Printf(TEXT("%d machines hang on it, %d run"), M.Num(), N); }
	for (TActorIterator<AWTCLift> It(GetWorld()); It; ++It) if (!It->Power.IsNone() && H->Contains(It->Power)) return It->Label + (IsFed(It->Power) ? TEXT(" has its current") : TEXT(" is dead: its car, its doors, its lights"));   // (v2.22.11)
	const FString One = (*H)[0].ToString(); const bool bFed = IsFed((*H)[0]);
	if (One.StartsWith(TEXT("FILTER "))) return bFed ? TEXT("the filter's drive is live") : TEXT("the filter's drive is dead");
	if (One.StartsWith(TEXT("SUMP "))) { const AWTCWater* Wt = AWTCWater::Of(GetWorld()); const FName Lamp(*(TEXT("RUN-SUMP-") + (One.StartsWith(TEXT("SUMP F")) ? FString(TEXT("FE50")) : One.Mid(5)))); return !bFed ? TEXT("the pump cannot start") : Wt && Wt->IsPumping(Lamp) ? TEXT("the pump runs: water in its pit") : TEXT("the pump waits for its float"); }
	{	// v2.20.13: one switch, several circuits of lamps
		int32 All = 0, Lit = 0, None = 0; for (const FName& K : *H) if (const FLamps* L = Circuits.Find(K); L && !L->Lights.IsEmpty()) { All += L->Lights.Num(); if (L->bOn) ++Lit; } else ++None;
		if (All && !None && H->Num() > 1) return FString::Printf(TEXT("%d lights %s"), All, Lit == H->Num() ? TEXT("burn") : Lit ? TEXT("hang on it, part of them burn") : TEXT("are dark"));
	}
	if (const FLamps* L = Circuits.Find((*H)[0]); L && !L->Lights.IsEmpty()) return FString::Printf(TEXT("%d lights %s"), L->Lights.Num(), L->bOn ? TEXT("burn") : TEXT("are dark"));
	if (!Lights.IsEmpty()) return Lights;
	return H->Num() == 1 ? One + (bFed ? TEXT(" is fed") : TEXT(" is not fed")) : FString(bOn ? TEXT("live") : TEXT("dead"));
}

// ------------------------------------------------------------------ v2.19.13: the fire alarm panel's display and keys (src/world/panel.ts, line by line)

TArray<AWTCPlant::FAlarmed> AWTCPlant::ReadAlarms() const
{
	TArray<FAlarmed> L;
	for (const TObjectPtr<AWTCDoor>& D : Items)
	{
		if (!IsAlarmKind(D)) continue;
		FAlarmed Q; Q.Id = D->PlantId.ToString(); Q.Label = D->Label; Q.bOn = InAlarm(D); Q.bStation = D->PlantKind == TEXT("station");
		if (const FWTCAlarm* A = Alarms.FindByPredicate([&D](const FWTCAlarm& P) { return P.Id == D->PlantId; })) { Q.Unit = A->Unit.ToString(); Q.bCasing = A->bCasing; Q.Stops = A->Stops.Num(); }
		L.Add(Q);
	}
	return L;
}

void AWTCPlant::KeyIn(const FString& K)
{
	const TArray<FAlarmed> All = ReadAlarms(), D = All.FilterByPredicate([](const FAlarmed& Q) { return !Q.bStation; }); const int32 N = CountAlarms(), M = FMath::Max(1, D.Num());
	auto Tell = [this](const FString& T) { Note = T; NoteLeft = 6.f; };
	auto Digits = [](const FString& S) { FString T; for (const TCHAR C : S) if (FChar::IsDigit(C)) T += C; return T; };
	Note.Empty(); const bool bPower = IsFed(TEXT("FA-POWER"));
	if (K.Len() == 1 && FChar::IsDigit(K[0])) { Typed = (Typed + K).Right(6); return; }
	if (K == TEXT("CLEAR")) { Typed.Empty(); Pick = -1; bHeld = false; }
	else if (K == TEXT("ENTER"))
	{
		const FString T = Typed; Typed.Empty(); if (T.IsEmpty()) return;
		const int32 At = D.IndexOfByPredicate([&](const FAlarmed& Q) { const FString G = Digits(Q.Id); return FCString::Atoi(*G) == FCString::Atoi(*T) || G.EndsWith(T); });
		if (At < 0) Tell(TEXT("NO DEVICE ") + T); else Pick = At;
	}
	else if (K == TEXT("RIGHT")) Pick = (Pick + 1) % M;
	else if (K == TEXT("LEFT")) Pick = (FMath::Max(0, Pick) - 1 + M) % M;
	else if (K == TEXT("UP")) Pick = -1;
	else if (K == TEXT("NEXT")) { if (N) { ++ShownAlarm; ShownFor = 0.f; Pick = -1; } else Pick = (Pick + 1) % M; }
	else if (K == TEXT("HOLD")) { bHeld = !bHeld; Tell(bHeld ? TEXT("DISPLAY HELD") : TEXT("DISPLAY RUNS ON")); }
	else if (K == TEXT("HELP")) Tell(TEXT("TYPE A DEVICE NO (5039), THEN ENTER"));
	else if (K == TEXT("PRINT") || K == TEXT("FF")) Tell(TEXT("NO PRINTER CONNECTED"));
	else if (K == TEXT("F1")) Tell(FString::Printf(TEXT("%d DETECTORS, %d IN ALARM"), D.Num(), N));
	else if (K == TEXT("F2")) { int32 S = 0; for (const TPair<FName, float>& P : Speed) S += IsStopped(P.Key) ? 1 : 0; Tell(FString::Printf(TEXT("%d MACHINES STOPPED BY THE ALARM"), S)); }
	else if (K == TEXT("F3")) Tell(!N ? TEXT("NO ALARM") : Silenced >= N ? TEXT("HORNS SILENCED") : TEXT("HORNS SOUND"));
	else if (K == TEXT("F4")) Tell(bPower ? TEXT("AC POWER NORMAL") : TEXT("AC POWER FAILED, ON BATTERY"));
	else if (K == TEXT("SUPV")) Tell(TEXT("NO SUPERVISORY SIGNAL"));
	else if (K == TEXT("SEC")) Tell(TEXT("NO SECURITY SIGNAL"));
	else if (K == TEXT("TRBL")) Tell(bPower ? TEXT("NO TROUBLE") : TEXT("TROUBLE ACKNOWLEDGED"));
	else Tell(TEXT("NO FUNCTION SET"));
}

TArray<FString> AWTCPlant::GetScreen(const FString& Own) const
{
	if (!UWTCSettings::Read().IsSystemWorking(TEXT("firealarm"))) return {};
	const int32 N = CountAlarms(); const FString Top = TEXT("1 WTC B6 LEVEL MER"); const bool bPower = IsFed(TEXT("FA-POWER"));
	if (!Own.IsEmpty()) return { N ? FString::Printf(TEXT("%d ALARM%s"), N, N > 1 ? TEXT("S") : TEXT("")) : Own };
	if (!Typed.IsEmpty()) return { TEXT("DEVICE NO, THEN ENTER"), Typed + TEXT("_") };
	if (!Note.IsEmpty()) return { Top, Note };
	const TArray<FAlarmed> All = ReadAlarms(), A = All.FilterByPredicate([](const FAlarmed& Q) { return Q.bOn; }), D = All.FilterByPredicate([](const FAlarmed& Q) { return !Q.bStation; });
	auto Where = [](const FAlarmed& Q) { return Q.Id + TEXT("  ") + Q.Unit + (Q.bCasing ? TEXT(" CASING") : TEXT(" DUCT")); };
	if (D.IsValidIndex(Pick)) return { Where(D[Pick]), FString::Printf(TEXT("%s, STOPS %d MACHINE%s"), D[Pick].bOn ? TEXT("IN ALARM") : TEXT("NORMAL"), D[Pick].Stops, D[Pick].Stops == 1 ? TEXT("") : TEXT("S")) };
	if (!A.IsEmpty())
	{
		const int32 K = ShownAlarm % A.Num(); FString L = A[K].Label; L.RemoveFromStart(TEXT("the "));
		return { FString::Printf(TEXT("ALARM %d OF %d%s"), K + 1, A.Num(), Acked >= A.Num() ? TEXT("") : TEXT(", NOT ACKNOWLEDGED")), A[K].bStation ? L.ToUpper().Left(40) : Where(A[K]) };
	}
	return { Top, bPower ? TEXT("SYSTEM NORMAL") : TEXT("TROUBLE: AC POWER FAILED, ON BATTERY") };
}

void AWTCPlant::ShowScreens(float Dt, const FVector& Eye)
{
	if (!Note.IsEmpty() && (NoteLeft -= Dt) <= 0.f) Note.Empty();
	if (!bHeld && (ShownFor += Dt) > 3.f) { ShownFor = 0.f; ++ShownAlarm; }
	int32 I = 0; const UWTCSettings& Set = UWTCSettings::Read();
	for (const FWTCScreen& Q : Screens)
	{
		const int32 N = Q.Own.IsEmpty() ? 2 : 1; const bool bNear = FVector::DistSquared(Q.At, Eye) < FMath::Square(40.0 * FT) && (Q.Layer.IsEmpty() || Set.IsLayerShown(Q.Layer));
		const TArray<FString> L = bNear ? GetScreen(Q.Own) : TArray<FString>();
		for (int32 K = 0; K < N; ++K, ++I)
		{
			UTextRenderComponent* T = Texts.IsValidIndex(I) ? Texts[I].Get() : nullptr; if (!T) continue;
			const FString S = L.IsValidIndex(K) ? L[K] : FString(); T->SetVisibility(!S.IsEmpty());
			if (T->Text.ToString() == S) continue;
			T->SetXScale(1.f); T->SetText(FText::FromString(S)); const float W = static_cast<float>(T->GetTextLocalSize().Y); if (W > Q.W) T->SetXScale(Q.W / W);
		}
	}
}

void AWTCPlant::MakeVoices()
{
	auto Fade = [this](float In, float Out, float Muffle, float Through = 0.6f, bool bAsk = true) { return UWTCAudio::MakeFade(this, In, Out, 42.f, bAsk ? Muffle : 0.f, Through); };
	Near = Fade(5.f * FT, 55.f * FT, 1100.f, 0.3f); Far = Fade(8.f * FT, 170.f * FT, 1100.f);
	// (v2.21.10: what goes on for a while is asked for too, wall by wall; the engine's own way is left to what sounds but once)
	USoundAttenuation* NearQ = Fade(5.f * FT, 55.f * FT, 1400.f, 0.6f, false); USoundAttenuation* FarQ = Fade(8.f * FT, 170.f * FT, 1100.f, 0.6f, false); USoundAttenuation* LoudQ = Fade(14.f * FT, 230.f * FT, 750.f, 0.6f, false); USoundAttenuation* CloseQ = Fade(2.5f * FT, 26.f * FT, 1800.f, 0.6f, false);
	// (v2.19.1, the user: the horns "louder and more directional/bounded by obstacles"; a duct's sheets and a pipe's flow: "a smaller hearable distance")
	Loud = Fade(14.f * FT, 230.f * FT, 750.f, 0.3f); Close = Fade(2.5f * FT, 26.f * FT, 1800.f, 0.5f);
	// v2.19.13 (the user: "the actual fan units' and pumps' sounds just don't travel far"): a machine is heard across its half of the room; what flows, a unit's intake, a motor control centre.  What stands before these is asked here
	// (Hear), up to the thing's own size from it: the engine's own way asks for its very middle, that its own housing always hides
	USoundAttenuation* Mach = Fade(9.f * FT, 116.f * FT, 900.f, 0.6f, false); USoundAttenuation* Run = Fade(3.5f * FT, 38.f * FT, 1500.f, 0.5f, false); USoundAttenuation* Take = Fade(6.f * FT, 84.f * FT, 900.f, 0.6f, false); USoundAttenuation* Hum = Fade(2.5f * FT, 24.f * FT, 1500.f, 0.4f, false);
	// v2.22.11 (the user: "the tone does not carry nearly far enough ... even 10-15 away they fade very quickly"): a horn of 90 to 100 dBA at 10 ft in rooms of bare concrete: 12 dB less 100 ft on, 24 dB 200 ft on, and round corners and through doorways (RoundAbout)
	USoundAttenuation* HornQ = UWTCAudio::MakeFade(this, 14.f * FT, 230.f * FT, 28.f, 0.f);
	USoundAttenuation* Sheet = Fade(5.f * FT, 52.f * FT, 700.f, 0.55f); Fades = { Mach, Run, Take, Hum, NearQ, FarQ, LoudQ, CloseQ, HornQ, Sheet };
	auto Add = [this](FName Kind, FName Of, const FVector& At, const TCHAR* Path, USoundAttenuation* A, float Vol, float Pitch, const FString& Layer = FString(), const FVector& Out = FVector::ZeroVector, float Own = 0.f, float Through = 0.6f)
	{
		USoundWave* W = LoadObject<USoundWave>(nullptr, Path);
		if (!W) { UE_LOG(LogWTCPlant, Warning, TEXT("%s is missing (python unreal/run.py audio)"), Path); return; }
		UAudioComponent* C = NewObject<UAudioComponent>(this);
		C->bAutoActivate = false; C->bAutoDestroy = false; C->SetSound(W); C->AttenuationSettings = A; C->bAllowSpatialization = true;
		C->SetupAttachment(RootComponent); C->SetUsingAbsoluteLocation(true); C->RegisterComponent(); C->SetWorldLocation(At);
		Speakers.Add(C); FVoice V; V.Kind = Kind; V.Of = Of; V.At = At; V.Loud = Vol; V.Pitch = Pitch; V.Layer = Layer; V.Out = Out; V.C = C; V.Own = Own; V.Far = UWTCAudio::ReachOf(A); V.Through = Through; if (!A) C->bAllowSpatialization = false; Voices.Add(V);
	};
	TSet<FName> Done;
	for (const FWTCRotor& Q : Rotors)
	{
		if (Done.Contains(Q.Unit)) continue;
		Done.Add(Q.Unit); const bool bPump = Q.Reach < 45.f; const float Own = 0.95f + 0.1f * FMath::Frac(static_cast<float>(GetTypeHash(Q.Unit.ToString()) % 997) / 97.f);   // (no two quite alike)
		if (bPump) Add(TEXT("fan"), Q.Unit, Q.At, TEXT("/Game/Audio/S_Mach_Pump.S_Mach_Pump"), Mach, 0.6f, Own, Q.Layer, FVector::ZeroVector, Q.Reach + 45.f);
		else Add(TEXT("fan"), Q.Unit, Q.At, TEXT("/Game/Audio/S_Mach_Fan.S_Mach_Fan"), Mach, FMath::Clamp(0.4f + 0.0039f * Q.Reach, 0.5f, 1.f), Own * FMath::Clamp(FMath::Pow(FMath::Max(FMath::Abs(Q.Rpm), 100.f) / 600.f, 0.35f), 0.75f, 1.35f), Q.Layer, FVector::ZeroVector, Q.Reach + 45.f);
	}
	for (const FWTCSounder& Q : Sounders)
	{
		if (Q.Kind == TEXT("horn")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Fa_Horn.S_Fa_Horn"), HornQ, 1.f, 1.f, Q.Layer, Q.Out, 30.f, 1.f);      // (30 cm: its own frame stands 9 cm before its middle on the wall: asked for to 8 cm it had hidden itself from everybody, and only a dull rest was heard)
		else if (Q.Kind == TEXT("panel")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Fa_Buzzer.S_Fa_Buzzer"), NearQ, 0.35f, 1.f, Q.Layer, FVector::ZeroVector, 20.f);
		else if (Q.Kind == TEXT("water")) { const bool bFlush = Q.Of.ToString().EndsWith(TEXT("-FLUSH")); Add(Q.Kind, Q.Of, Q.At, bFlush ? TEXT("/Game/Audio/S_Water_Flush.S_Water_Flush") : TEXT("/Game/Audio/S_Water_Tap.S_Water_Tap"), NearQ, bFlush ? 0.55f : 0.4f, 1.f, Q.Layer, FVector::ZeroVector, 20.f); }
		else if (Q.Kind == TEXT("blow")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Flow_Steam.S_Flow_Steam"), FarQ, 0.85f, 1.35f, Q.Layer, FVector::ZeroVector, 20.f);
		else if (Q.Kind == TEXT("hum")) Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Mcc_Hum.S_Mcc_Hum"), Hum, 0.9f * (Q.Size > 0.f ? Q.Size : 1.f), 1.f, Q.Layer, FVector::ZeroVector, 30.f, 0.4f);
		else if (Q.Kind == TEXT("intake")) { Add(Q.Kind, Q.Of, Q.At, TEXT("/Game/Audio/S_Air_Intake.S_Air_Intake"), Take, FMath::Clamp(FMath::Sqrt(Q.Size / 60000.f), 0.25f, 0.9f), 0.94f + 0.12f * FMath::Frac(Takes.Num() * 0.618f), Q.Layer, FVector::ZeroVector, 1.f); FTake T; T.Of = Q.Of; T.At = Q.At; T.Share = Q.Size; Takes.Add(T); }
	}
	float All = 0.f; for (const FTake& T : Takes) All += T.Share * T.Share;
	for (FTake& T : Takes) T.Share /= FMath::Max(1.f, FMath::Sqrt(All));
	// v2.19.1: a telephone off its hook; what flows in the nearest large pipe; the air of the room and of the plenum, all round one
	for (const TObjectPtr<AWTCDoor>& D : Items) if (D && D->PlantKind == TEXT("phone")) Add(TEXT("phone"), D->PlantId, D->Movers.IsEmpty() || D->Movers[0].At.IsEmpty() ? D->GetActorLocation() : D->Movers[0].At[0], TEXT("/Game/Audio/S_Phone_Tone.S_Phone_Tone"), CloseQ, 0.4f, 1.f, D->Layer, FVector::ZeroVector, 8.f);
	Add(TEXT("flow"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Flow_Water.S_Flow_Water"), Run, 0.8f, 1.f, FString(), FVector::ZeroVector, 30.f, 0.5f);
	Add(TEXT("steam"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Flow_Steam.S_Flow_Steam"), Run, 0.6f, 1.f, FString(), FVector::ZeroVector, 30.f, 0.5f);
	Add(TEXT("room"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Air_Room.S_Air_Room"), nullptr, 0.4f, 1.f);
	Add(TEXT("plenum"), NAME_None, FVector::ZeroVector, TEXT("/Game/Audio/S_Air_Tunnel.S_Air_Tunnel"), nullptr, 0.8f, 1.f);
}

// v2.22.11: what is left of a horn to one who does not see it, but for the walls: round one corner or two.  Places are tried at random (a few each time it is asked, the best one kept and asked again): open to the ear, and open to the horn or
// to a second place that is.  A bend takes 7 dB and some of the highs, the longer way a little more.  -> dB less than it would be in sight (99: no way found)
float AWTCPlant::RoundAbout(FVoice& V, const FVector& Eye, const FCollisionQueryParams& Q, float& Hz) const
{
	const UWorld* W = GetWorld(); const FVector Horn = V.At + V.Out * 40.0; const double Straight = FVector::Dist(Eye, Horn);
	auto Open = [W, &Q](const FVector& A, const FVector& B) { FHitResult H; return !W->LineTraceSingleByChannel(H, A, B, ECC_Visibility, Q); };
	auto Cast = [W, &Q](const FVector& A) { const double T = FMath::FRandRange(0.0, 2.0 * UE_DOUBLE_PI); const FVector D(FMath::Cos(T), FMath::Sin(T), FMath::FRandRange(-0.08, 0.08)); FHitResult H; const double Far = 90.0 * FT; const bool bHit = W->LineTraceSingleByChannel(H, A, A + D * Far, ECC_Visibility, Q); return A + D * (FMath::Max(0.0, (bHit ? H.Distance : Far) - 25.0) * FMath::Sqrt(FMath::FRand())); };
	auto Loss = [Straight](double Way, int32 Bends) { return 7.f * Bends + static_cast<float>((Way - Straight) / (230.0 * FT) * 28.0); };
	float Best = 99.f; FVector A = FVector::ZeroVector, B = FVector::ZeroVector;
	auto One = [&](const FVector& P) { const float L = Loss(FVector::Dist(Eye, P) + FVector::Dist(P, Horn), 1); if (L < Best && Open(Eye, P) && Open(P, Horn)) { Best = L; A = P; B = FVector::ZeroVector; } };
	auto Two = [&](const FVector& P, const FVector& R) { const float L = Loss(FVector::Dist(Eye, P) + FVector::Dist(P, R) + FVector::Dist(R, Horn), 2); if (L < Best && Open(Eye, P) && Open(P, R) && Open(R, Horn)) { Best = L; A = P; B = R; } };
	if (!V.Way.IsZero()) { if (V.Way2.IsZero()) One(V.Way); else Two(V.Way, V.Way2); }
	for (int32 N = 0; N < 4; ++N) { const FVector P = Cast(Eye), R = Cast(Horn); One(P); One(R); Two(P, R); }
	V.Way = A; V.Way2 = B; Hz = B.IsZero() ? 5200.f : 2600.f; return Best;
}

void AWTCPlant::Hear(float Dt, const FVector& Eye)
{
	const UWTCSettings& Set = UWTCSettings::Read();
	// v2.19.1 (the user: "sounds should also disappear with their source if the corresponding layer is hidden")
	auto Seen = [&Set](const FString& L) { return L.IsEmpty() || Set.IsLayerShown(L); };
	// the nearest large pipe of each kind; how the fans blow; where the ear is
	auto Pipe = [this, &Eye, &Seen](FName Kind, double Best, FVector& At, float& Size)
	{
		Size = 0.f;
		for (const FWTCLine& L : Lines)
		{
			if (L.Kind != Kind || !FlowsIn(L.Node)) continue;
			for (int32 K = 0; K + 1 < L.Pts.Num(); ++K)
			{
				const FVector P = FMath::ClosestPointOnSegment(Eye, L.Pts[K], L.Pts[K + 1]); const double D = FMath::Max(0.0, FVector::Dist(P, Eye) - L.Size * 1.27);
				if (D < Best && Seen(L.Layer)) { Best = D; At = P; Size = L.Size; }
			}
		}
	};
	// v2.19.13 (the user: "the fans, pumps, and pipes are what make noise in the room ... when everything is off it should be near silent"; the plenum's sounds "should incrementally get louder based on how many units are on ...
	// somewhat directional"): the room's air is only what the machines near one leave in it; the plenum's is the sum of what each running unit draws, less with the way to its intake
	float Blow = 0.f, Draw = 0.f;
	for (const FVoice& V : Voices) if (V.Kind == TEXT("fan")) Blow += FMath::Square(V.Loud * FMath::Pow(GetSpeed(V.Of), 1.6f) * FMath::Exp(static_cast<float>(-FVector::Dist(V.At, Eye) / (30.0 * FT))));
	for (const FTake& T : Takes) Draw += FMath::Square(T.Share * GetSpeed(T.Of) * FMath::Exp(static_cast<float>(-FVector::Dist(T.At, Eye) / (90.0 * FT))));
	Blow = FMath::Min(1.f, FMath::Sqrt(Blow)); Draw = FMath::Min(1.f, 1.7f * FMath::Sqrt(Draw));
	// v2.19.15: outside them it is not cut at the line of a wall but goes on down with the way, 10 dB a foot: gone some eight feet behind the wall or the door (it stays in: v2.19.12)
	double OffRoom = 1.e6, OffPlenum = 1.e6;
	for (const FWTCZone& Z : Zones) { double& Off = Z.Kind == TEXT("plenum") ? OffPlenum : OffRoom; Off = FMath::Min(Off, FVector::Dist(Eye, FVector(FMath::Clamp(Eye.X, Z.Min.X, Z.Max.X), FMath::Clamp(Eye.Y, Z.Min.Y, Z.Max.Y), FMath::Clamp(Eye.Z, Z.Min.Z, Z.Max.Z)))); }
	auto Past = [](double Off) { const double Db = Off / FT * 10.0; return Db >= UWTCAudio::SILENT_DB ? 0.f : static_cast<float>(FMath::Pow(10.0, -Db / 20.0)); };
	const float InRoom = Past(OffRoom), InPlenum = Past(OffPlenum);
	const bool bAir = Set.IsLayerShown(TEXT("mechanical"));
	const int32 InAlarm = UWTCSettings::Read().IsSystemWorking(TEXT("firealarm")) ? CountAlarms() : 0;
	// what stands before a sound: up to three asked a picture, in turn; one new to the ear at once
	int32 Asks = 3;
	auto Ask = [this, &Eye](FVoice& V)
	{
		V.bAsked = true; const double D = FVector::Dist(V.At, Eye); if (D < V.Own + 30.0) { V.Clear = 1.f; return; }
		FHitResult Hit; FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCHear), false, GetWorld()->GetFirstPlayerController() ? GetWorld()->GetFirstPlayerController()->GetPawn() : nullptr);
		const bool bHid = GetWorld()->LineTraceSingleByChannel(Hit, Eye, FMath::Lerp(Eye, V.At, 1.0 - V.Own / D), ECC_Visibility, Q);
		// v2.21.10 (the user: T-S2-2 "is very loud in J-4 (at every floor)"): by what stands between, wall by wall (an intake is heard in the plenum alone, up the shaft as well: v2.20.7)
		V.Db = bHid && V.Kind != TEXT("intake") ? UWTCAudio::Walls(GetWorld(), Eye, FMath::Lerp(Eye, V.At, 1.0 - V.Own / D), GetWorld()->GetFirstPlayerController() ? GetWorld()->GetFirstPlayerController()->GetPawn() : nullptr) : 0.f; V.Clear = !bHid ? 1.f : FMath::Min(V.Through, FMath::Pow(10.f, -V.Db / 20.f));
		// (v2.22.11: a horn: a pipe or a duct in the line of sight takes next to nothing; behind walls it comes round the corners and through the open doors as well, by the best way there is)
		V.Hz = UWTCAudio::Dull(V.Db); if (V.Kind != TEXT("horn")) return;
		if (V.Db < 3.f) { V.Db = bHid ? 1.5f : 0.f; V.Hz = 20000.f; V.Clear = bHid ? 0.84f : 1.f; V.Way = FVector::ZeroVector; V.Way2 = FVector::ZeroVector; return; }
		float Hz = 0.f; const float Round = RoundAbout(V, Eye, Q, Hz); if (Round < V.Db) { V.Db = Round; V.Hz = Hz; V.Clear = FMath::Pow(10.f, -Round / 20.f); }
	};
	auto Muffle = [](FVoice& V) { V.C->SetLowPassFilterEnabled(V.Clear < 1.f); if (V.Clear < 1.f) V.C->SetLowPassFilterFrequency(V.Hz); };
	if (!Voices.IsEmpty()) for (int32 N = 0; N < Voices.Num() && Asks > 0; ++N) { Turn = (Turn + 1) % Voices.Num(); FVoice& V = Voices[Turn]; if (V.Own > 0.f && V.C && V.C->IsPlaying()) { Ask(V); --Asks; } }
	for (FVoice& V : Voices)
	{
		if (!V.C) continue;
		float Vol = 0.f, Pitch = V.Pitch;
		if (V.Kind == TEXT("room") || V.Kind == TEXT("plenum") || V.Kind == TEXT("flow") || V.Kind == TEXT("steam"))
		{
			float Want = 0.f;
			if (V.Kind == TEXT("room")) Want = bAir ? V.Loud * Blow * InRoom : 0.f;
			else if (V.Kind == TEXT("plenum")) Want = bAir ? V.Loud * Draw * InPlenum : 0.f;
			else { FVector At = V.At; float Size = 0.f; Pipe(V.Kind == TEXT("flow") ? FName(TEXT("water")) : FName(TEXT("steam")), V.Far, At, Size); if (Size > 0.f) { V.At = At; V.C->SetWorldLocation(At); Want = V.Loud * FMath::Clamp(FMath::Sqrt(Size / 24.f), 0.5f, 1.1f); if (!V.bAsked) Ask(V); Want *= V.Clear; Muffle(V); } }
			V.Now += FMath::Clamp(Want - V.Now, (V.Kind == TEXT("plenum") && OffPlenum > 0.0 ? -4.f : -0.9f) * Dt, 0.9f * Dt);   // (from one room into another it swells and fades; the plenum's stays behind its door: v2.19.12)
			if (V.Now > QUIET) { V.C->SetVolumeMultiplier(V.Now); if (!V.C->IsPlaying()) V.C->Play(FMath::FRandRange(0.f, 3.f)); } else if (V.C->IsPlaying()) V.C->Stop();
			continue;
		}
		if (V.Kind == TEXT("fan")) { const float X = GetSpeed(V.Of); Vol = V.Loud * FMath::Pow(X, 1.6f); Pitch *= 0.45f + 0.55f * X; }
		else if (V.Kind == TEXT("intake")) { const float X = GetSpeed(V.Of); Vol = V.Loud * FMath::Pow(X, 1.4f) * InPlenum; Pitch *= 0.7f + 0.3f * X; }
		else if (V.Kind == TEXT("hum")) { Vol = Set.IsSystemWorking(TEXT("electrical")) && IsFed(V.Of) ? V.Loud : 0.f; }
		else if (V.Kind == TEXT("blow")) Vol = Blows(V.Of) ? V.Loud : 0.f;
		else if (V.Kind == TEXT("water")) Vol = Runs_Water(V.Of) ? V.Loud : 0.f;
		else if (V.Kind == TEXT("phone")) { const TObjectPtr<AWTCDoor>* D = ById.Find(V.Of); Vol = D && *D && (*D)->IsOpening() ? V.Loud : 0.f; }
		else { Vol = InAlarm > (V.Kind == TEXT("horn") ? Silenced : V.Kind == TEXT("panel") ? Acked : 0) ? V.Loud : 0.f; if (V.Kind == TEXT("horn") && !V.Out.IsZero()) Vol *= 0.3f + 0.7f * FMath::Pow(static_cast<float>(0.5 + 0.5 * FVector::DotProduct(V.Out, (Eye - V.At).GetSafeNormal())), 1.4f); }
		if (!Seen(V.Layer)) Vol = 0.f;
		// (v2.19.15: it ends where its own fade has come to nothing, no nearer; what is shut off or hidden goes down in a moment, not between two samples)
		if (Vol < QUIET || FVector::DistSquared(V.At, Eye) >= V.Far * V.Far) { Vol = 0.f; V.bAsked = false; }
		else if (V.Own > 0.f) { if (!V.bAsked) Ask(V); Vol *= V.Clear; Muffle(V); }
		V.Now = FMath::FInterpTo(V.Now, Vol, Dt, V.Own > 0.f && Vol > 0.f ? 6.f : 20.f);   // (behind a wall and out again it swells and fades; shut off it stops)
		if (V.Now < QUIET && Vol == 0.f) V.Now = 0.f;
		if (V.Now > 0.f)
		{
			V.C->SetVolumeMultiplier(V.Now); V.C->SetPitchMultiplier(Pitch);
			if (!V.C->IsPlaying()) V.C->Play(V.Kind == TEXT("fan") ? FMath::FRandRange(0.f, 5.f) : 0.f);
		}
		else if (V.C->IsPlaying()) V.C->Stop();
	}
}

float AWTCPlant::GetWorstCut() const
{
	float M = 0.f;
	for (const FVoice& V : Voices) if (V.C && V.C->AttenuationSettings) M = FMath::Max(M, UWTCAudio::LeftOf(V.C->AttenuationSettings, V.At, V.At + FVector(V.Far - 1.0, 0.0, 0.0)));
	for (const TObjectPtr<USoundAttenuation>& A : Fades) M = FMath::Max(M, UWTCAudio::LeftOf(A, FVector::ZeroVector, FVector(UWTCAudio::ReachOf(A) - 1.0, 0.0, 0.0)));
	return 20.f * FMath::LogX(10.f, FMath::Max(M, 1.e-9f));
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
			if (FVector::DistSquared(At, Eye) < FMath::Square(Fades.IsEmpty() ? 0.0 : UWTCAudio::ReachOf(Fades.Last())) && (L.Layer.IsEmpty() || UWTCSettings::Read().IsLayerShown(L.Layer)))
				if (USoundWave* W = LoadObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/S_Duct_Pop_%d.S_Duct_Pop_%d"), 1 + Pops % 4, 1 + Pops % 4)))
				{
					// v2.21.12: by what stands between, as all that sounds here (the duct's own sheet left out); a slab and more: not heard
					APawn* Ear = GetWorld()->GetFirstPlayerController() ? GetWorld()->GetFirstPlayerController()->GetPawn() : nullptr; const double D = FVector::Dist(At, Eye), Own = L.Size * 1.27 + 20.0;
					const float Db = D > Own ? UWTCAudio::Walls(GetWorld(), Eye, FMath::Lerp(Eye, At, 1.0 - Own / D), Ear) : 0.f; if (Db <= 40.f) UGameplayStatics::PlaySoundAtLocation(this, W, At, FMath::Pow(10.f, -Db / 20.f) * FMath::FRandRange(0.55f, 1.f), FMath::Clamp(1.15f - L.Size / 180.f, 0.7f, 1.1f) * FMath::FRandRange(0.88f, 1.12f), 0.f, Fades.IsEmpty() ? Close.Get() : Fades.Last().Get()); ++Pops;
				}
		}
		if (S.Way > S.Length) Sweeps.RemoveAtSwap(I);
	}
}

float AWTCPlant::GetLoudness(FName Kind) const { float M = 0.f; for (const FVoice& V : Voices) if (V.Kind == Kind && V.C && V.C->IsPlaying()) M = FMath::Max(M, V.Now); return M; }

int32 AWTCPlant::CountSounds(FName Kind, bool bPlaying) const { int32 N = 0; for (const FVoice& V : Voices) if (V.Kind == Kind && V.C && (!bPlaying || V.C->IsPlaying())) ++N; return N; }

void AWTCPlant::Clack(const AWTCDoor* D) const
{
	const bool bButton = D->PlantKind == TEXT("start") || D->PlantKind == TEXT("trip") || D->PlantKind == TEXT("key") || D->PlantKind == TEXT("stop") || D->PlantKind == TEXT("reset") || D->PlantKind == TEXT("station") || D->PlantKind == TEXT("detector") || D->PlantKind == TEXT("ack") || D->PlantKind == TEXT("silence");
	static int32 Next = 0; ++Next;
	const bool bTap = D->IsTap(); const FString Valve = bTap ? FString::Printf(TEXT("/Game/Audio/S_Act_Tap_%d.S_Act_Tap_%d"), 1 + Next % 3, 1 + Next % 3) : FString::Printf(TEXT("/Game/Audio/S_Act_Valve_%d.S_Act_Valve_%d"), 1 + Next % 3, 1 + Next % 3);   // (v2.19.1, the user: "more squeaky than rubbing carpet": three of them)
	// v2.19.13 (the user: "when flipping high-voltage breakers or disconnects, there should be a subtle electrical buzz/toggle. its sorta like dropping a heavy item vs a light item"): the lock-outs, the motor control centres' own, the panels' mains
	const FString Id = D->PlantId.ToString(); const bool bHeavy = Id.StartsWith(TEXT("LOS-")) || Id.EndsWith(TEXT("-MAIN")) || (Id.StartsWith(TEXT("MCC-")) && !Id.Contains(TEXT("-LP-")) && !Id.EndsWith(TEXT("-HOA")));
	const TCHAR* Path = !bButton && bHeavy ? TEXT("/Game/Audio/S_Act_Disconnect.S_Act_Disconnect") : D->PlantKind == TEXT("valve") ? *Valve : D->PlantKind == TEXT("phone") ? TEXT("/Game/Audio/S_Act_Phone.S_Act_Phone") : bButton ? TEXT("/Game/Audio/S_Act_Button.S_Act_Button") : D->PlantKind == TEXT("breaker") ? TEXT("/Game/Audio/S_Act_Breaker.S_Act_Breaker") : TEXT("/Game/Audio/S_Act_Switch.S_Act_Switch");
	if (D->PlantKind == TEXT("access")) { if (USoundWave* W = LoadObject<USoundWave>(nullptr, D->IsOpening() ? TEXT("/Game/Audio/S_Door_Open.S_Door_Open") : TEXT("/Game/Audio/S_Door_Shut.S_Door_Shut"))) UGameplayStatics::PlaySoundAtLocation(this, W, D->GetActorLocation(), 0.3f, 1.5f, 0.f, Near); return; }   // (v2.20.13: a duct's access door: a small leaf of sheet)
	if (D->PlantKind == TEXT("station") && D->IsOpening()) if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Act_Glass.S_Act_Glass"))) UGameplayStatics::PlaySoundAtLocation(this, W, D->GetActorLocation(), 0.6f, FMath::FRandRange(0.96f, 1.05f), 0.f, Near);      // (its rod breaks)
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, Path)) UGameplayStatics::PlaySoundAtLocation(this, W, D->Movers.IsEmpty() || D->Movers[0].At.IsEmpty() ? D->GetActorLocation() : D->Movers[0].At[0], 0.5f, D->PlantKind == TEXT("valve") ? FMath::FRandRange(0.9f, 1.1f) : 1.f, 0.f, Near);
}
