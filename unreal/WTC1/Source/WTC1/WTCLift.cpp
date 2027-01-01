#include "WTCLift.h"

#include "Components/AudioComponent.h"
#include "Components/RectLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/RectLight.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Net/UnrealNetwork.h"
#include "Sound/SoundAttenuation.h"
#include "Sound/SoundWave.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "WTCAudio.h"
#include "WTCCharacter.h"
#include "WTCDoor.h"
#include "WTCPlant.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCLift, Log, All);

namespace
{
	constexpr float FT = 30.48f;
	constexpr float DWELL = 6.f;          // (src/gen/lift.ts)
	constexpr float GO = 1.25f, ACC = 1.6f, OVER = 0.5f, GAIN = 4.f;   // (src/gen/lift.ts TRAVEL)
	constexpr float HAND = 9.f;           // a control's way, of itself a second

	/** what each lamp shines like (cd/m2; ASSUMED: seen lit in a room at the eye's exposure for it) */
	struct FGlow { const TCHAR* Name; FLinearColor Light; };
	const FGlow GLOWS[] = {
		{ TEXT("b6"), FLinearColor(900.f, 820.f, 640.f) }, { TEXT("b6up"), FLinearColor(900.f, 230.f, 30.f) }, { TEXT("lantern"), FLinearColor(2600.f, 2420.f, 2050.f) }, { TEXT("seg"), FLinearColor(1300.f, 40.f, 14.f) } /* (v2.19.13: the read-outs' bars, s0a .. s2g; the floors' numbers and arrows, f44, u44: as B6's) */, { TEXT("tlamp"), FLinearColor(900.f, 330.f, 50.f) }, { TEXT("lanred"), FLinearColor(2600.f, 150.f, 60.f) } /* (v2.20.3: a landing's lens to go down; up: as B6's lantern) */,
		{ TEXT("up"), FLinearColor(900.f, 860.f, 760.f) }, { TEXT("down"), FLinearColor(900.f, 60.f, 30.f) }, { TEXT("readup"), FLinearColor(1300.f, 40.f, 14.f) }, { TEXT("readdown"), FLinearColor(1300.f, 40.f, 14.f) } /* (v2.20.7: the arrow in the read-out over the door, red as its figures) */,
		{ TEXT("floor"), FLinearColor(700.f, 640.f, 500.f) }, { TEXT("pfan"), FLinearColor(700.f, 260.f, 40.f) }, { TEXT("plight"), FLinearColor(700.f, 260.f, 40.f) }, { TEXT("pann"), FLinearColor(700.f, 260.f, 40.f) },
		{ TEXT("patt"), FLinearColor(700.f, 260.f, 40.f) }, { TEXT("precall"), FLinearColor(900.f, 40.f, 20.f) } };
}

AWTCLift::AWTCLift()
{
	PrimaryActorTick.bCanEverTick = true;
	bReplicates = true; bAlwaysRelevant = true;
	SetNetUpdateFrequency(20.f);
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	Bell = CreateDefaultSubobject<UAudioComponent>(TEXT("Bell"));
	Bell->SetupAttachment(RootComponent);
	Bell->bAutoActivate = false; Bell->SetUsingAbsoluteLocation(true);
	Hum = CreateDefaultSubobject<UAudioComponent>(TEXT("Hum"));
	Hum->SetupAttachment(RootComponent);
	Hum->bAutoActivate = false; Hum->SetUsingAbsoluteLocation(true);
	Tone = CreateDefaultSubobject<UAudioComponent>(TEXT("Tone"));
	Tone->SetupAttachment(RootComponent);
	Tone->bAutoActivate = false; Tone->SetUsingAbsoluteLocation(true);
}

void AWTCLift::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const { Super::GetLifetimeReplicatedProps(OutLifetimeProps); DOREPLIFETIME(AWTCLift, S); }

bool AWTCLift::IsHeld(FName Id)
{
	static const TSet<FName> H = { TEXT("open"), TEXT("close"), TEXT("call"), TEXT("up"), TEXT("down"), TEXT("nonstop"), TEXT("tup"), TEXT("tdown") };
	return H.Contains(Id);
}

float AWTCLift::Open() const { return Doors.IsEmpty() || !Doors[0] ? 0.f : Doors[0]->GetOpen(); }
float AWTCLift::Target() const { return !Doors.IsEmpty() && Doors[0] && Doors[0]->IsOpening() ? 1.f : 0.f; }

void AWTCLift::BeginPlay()
{
	Super::BeginPlay();
	Moved.Init(0.f, Controls.Num());
	for (TActorIterator<ARectLight> It(GetWorld()); It; ++It)
		if (URectLightComponent* C = It->ActorHasTag(Circuit) ? Cast<URectLightComponent>(It->GetLightComponent()) : nullptr) { Lamps.Add(C); Lumens.Add(C->Intensity); LampAt.Add(It->GetActorLocation()); }
	UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_Glow.M_Glow"));
	UMaterialInterface* Ink = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_GlowInk.M_GlowInk")); if (!Ink) UE_LOG(LogWTCLift, Warning, TEXT("M_GlowInk is missing (python unreal/run.py ways)"));
	TMap<FName, TObjectPtr<UMaterialInstanceDynamic>> Shared;   // (one material for all that shine alike)
	auto Kin = [](FName N) { const FString T = N.ToString(); if (T.StartsWith(TEXT("lan")) && T.Contains(TEXT("@"))) return FName(T[3] == TEXT('u') ? TEXT("lantern") : TEXT("lanred")); return T.Len() == 3 && T[0] == TEXT('s') && FChar::IsDigit(T[1]) ? FName(TEXT("seg")) : T.Len() > 1 && (T[0] == TEXT('f') || T[0] == TEXT('u') || T[0] == TEXT('d')) && (FChar::IsDigit(T[1]) || (T[1] == TEXT('B') && T.Len() == 3)) ? FName(T[0] == TEXT('f') ? TEXT("b6") : TEXT("b6up")) : N == TEXT("b6dn") || N == TEXT("lanpu") || N == TEXT("lanpd") ? FName(TEXT("b6up")) : N; };
	if (!M) UE_LOG(LogWTCLift, Warning, TEXT("M_Glow is missing (python unreal/run.py ways)"));
	for (const FWTCLiftGlow& G : Glows)
	{
		for (const TObjectPtr<AWTCDoorPiece>& P : G.Pieces) if (P) Dark.Add(P, P->GetStaticMeshComponent()->GetMaterial(0));
		if (!M) continue;
		const FName Like = Kin(G.Name);
		if (const TObjectPtr<UMaterialInstanceDynamic>* Q = Shared.Find(Like)) { Lit.Add(G.Name, *Q); if (const TObjectPtr<UMaterialInstanceDynamic>* W = LitInk.Find(Like)) LitInk.Add(G.Name, TObjectPtr<UMaterialInstanceDynamic>(*W)); continue; }
		UMaterialInstanceDynamic* I = UMaterialInstanceDynamic::Create(M, this); Shared.Add(Like, I);
		if (const FGlow* C = Algo::FindByPredicate(GLOWS, [&Like](const FGlow& Q) { return Like == Q.Name; })) I->SetVectorParameterValue(TEXT("Light"), C->Light);
		if (const FGlow* C = Algo::FindByPredicate(GLOWS, [&Like](const FGlow& Q) { return Like == Q.Name; })) { const FLinearColor O = C->Light / FMath::Max3(C->Light.R, C->Light.G, C->Light.B); I->SetVectorParameterValue(TEXT("Own"), O); }   // (v2.19.1: in the plain view too it is seen lit: its own colour is its light's)
		if (G.Name == TEXT("tubes")) { I->SetVectorParameterValue(TEXT("Light"), FLinearColor::Black); I->SetVectorParameterValue(TEXT("Own"), FLinearColor(0.82f, 0.82f, 0.8f)); }   // (theirs is the lamp's own; this is them out)
		Lit.Add(G.Name, I);
		if (Ink) { UMaterialInstanceDynamic* W = UMaterialInstanceDynamic::Create(Ink, this); W->SetVectorParameterValue(TEXT("Light"), I->K2_GetVectorParameterValue(TEXT("Light"))); W->SetVectorParameterValue(TEXT("Own"), I->K2_GetVectorParameterValue(TEXT("Own"))); LitInk.Add(Like, W); LitInk.Add(G.Name, W); }
	}
	// v2.19.15 (the user: "elevator cab sounds are global. if my little brother hits a button in the cab at 108 i can hear them in the MER on b6"): none of these faded with the way at all; now as the viewer's (src/ui/plant_sound.ts NEAR, CLOSE)
	Around = UWTCAudio::MakeFade(this, 5.f * FT, 55.f * FT, 42.f, 1400.f, 0.6f); Nigh = UWTCAudio::MakeFade(this, 2.5f * FT, 26.f * FT, 42.f, 1800.f, 0.5f);
	Bell->AttenuationSettings = Hum->AttenuationSettings = Around; Tone->AttenuationSettings = Nigh;
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Lift_Bell.S_Lift_Bell"))) Bell->SetSound(W);
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Lift_Run.S_Lift_Run"))) Hum->SetSound(W);
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Phone_Tone.S_Phone_Tone"))) Tone->SetSound(W);
	PlaceSounds();
	for (const FWTCLiftPart& P : Car) CarAt.Add(P.Piece ? P.Piece->GetActorLocation() : FVector::ZeroVector);
	{
		TSet<AWTCDoorPiece*> Own; for (const FWTCLiftControl& C : Controls) for (const TObjectPtr<AWTCDoorPiece>& P : C.Pieces) Own.Add(P);
		for (const FWTCLiftGlow& G : Glows) if (!G.Name.ToString().StartsWith(TEXT("lan"))) for (const TObjectPtr<AWTCDoorPiece>& P : G.Pieces) if (P && !Own.Contains(P)) GlowAt.Add(P, P->GetActorLocation());
	}
	ChimesHeard = S.Chimes; BuzzesHeard = S.Buzzes; ClicksHeard = S.Clicks;
	// v2.19.15: the car's floor and what stands on it, from above
	Floor0 = Doors.IsEmpty() || !Doors[0] ? GetActorLocation().Z : Doors[0]->GetActorLocation().Z;
	for (const FWTCLiftPart& P : Car)
	{
		if (!P.Piece || P.A != 1.f || P.B != 1.f) continue;
		const FBox B = P.Piece->GetStaticMeshComponent()->Bounds.GetBox();
		if (B.Max.Z > Floor0 - 3.0 && B.Max.Z < Floor0 + 3.0) Plan += FBox2D(FVector2D(B.Min), FVector2D(B.Max));   // (the platform's top: the floor)
	}
	UE_LOG(LogWTCLift, Display, TEXT("%s: the car's floor %s at %.1f"), *Label, *Plan.ToString(), Floor0);
	Show();
}

void AWTCLift::OnRep_S()
{
	Since = 0.f;
	if (!bTold) { bTold = true; ChimesHeard = S.Chimes; BuzzesHeard = S.Buzzes; ClicksHeard = S.Clicks; }   // (what rang before one came in is not heard)
	Show();
}

float AWTCLift::Follow(float Dt)
{
	Since += Dt;
	const float Now = S.Pos + S.Vel * FMath::Min(Since, 0.25f), Off = Now - Stands;   // (a line that is silent longer: it waits there)
	if (FMath::Abs(Off) > 12.f || (S.Vel == 0.f && FMath::Abs(Off) < 0.001f)) return Now;
	return Stands + (S.Vel != 0.f && Since < 0.25f ? S.Vel * Dt : 0.f) + (Now - Stands) * (1.f - FMath::Exp(-8.f * Dt));
}

bool AWTCLift::Holds(const AWTCCharacter* C, bool bWas) const
{
	if (!Plan.bIsValid || !C || C->IsGod()) return false;
	const FVector P = C->GetActorLocation(); const double Up = P.Z - C->GetSimpleCollisionHalfHeight() - Floor0 - Shift();
	// (from its floor to over its roof; one that was in it may be a little under the floor: put back by KeepIn; farther, it has gone elsewhere)
	return Plan.IsInside(FVector2D(P)) && Up > (bWas ? -12.0 : -0.3) * FT && Up < 16.0 * FT;
}

void AWTCLift::KeepIn()
{
	for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It)
	{
		const bool bWas = Riders.Contains(*It), bNow = Holds(*It, bWas);   // (the others in a visitor's game too: who stands still sends no word of the car's way)
		// (in the air too their place is told by the car's, not by the world's: the two games' cars are a few feet apart at full speed)
		if (bNow != bWas) It->GetCharacterMovement()->bStayBasedInAir = bNow;
		if (!bNow) { if (bWas) Riders.Remove(*It); continue; }
		Riders.Add(*It);
		const double Up = It->GetActorLocation().Z - It->GetSimpleCollisionHalfHeight() - Floor0 - Shift();
		if (Up > -4.0 || It->GetCharacterMovement()->MovementMode == MOVE_Custom) continue;
		if (It->GetLocalRole() != ROLE_SimulatedProxy) ++Kept;
		It->SetActorLocation(It->GetActorLocation() + FVector(0.0, 0.0, 2.0 - Up), false, nullptr, ETeleportType::TeleportPhysics);
		if (It->GetLocalRole() == ROLE_SimulatedProxy) continue;
		It->GetCharacterMovement()->Velocity.Z = 0.0; It->GetCharacterMovement()->SetMovementMode(MOVE_Falling);   // (onto the floor, from an inch over it)
	}
	for (auto It = Riders.CreateIterator(); It; ++It) if (!It->IsValid()) It.RemoveCurrent();
}

void AWTCLift::Bring(double By)
{
	for (const TWeakObjectPtr<AWTCCharacter>& R : Riders)
	{
		AWTCCharacter* C = R.Get(); if (!C) continue;
		C->SetActorLocation(C->GetActorLocation() + FVector(0.0, 0.0, By), false, nullptr, ETeleportType::None);
		// (Unreal's own carrying looks how far the floor has gone since it last looked: nowhere, this is done)
		if (const UPrimitiveComponent* On = C->GetMovementBase(); On && Car.ContainsByPredicate([On](const FWTCLiftPart& P) { return P.Piece == On->GetOwner(); })) C->GetCharacterMovement()->SaveBaseLocation();
	}
}

bool* AWTCLift::SwitchOf(FName Id)
{
	const TPair<const TCHAR*, bool*> Q[] = { { TEXT("light"), &S.bLight }, { TEXT("fan"), &S.bFan }, { TEXT("insp"), &S.bInsp }, { TEXT("ind"), &S.bInd }, { TEXT("att"), &S.bAtt }, { TEXT("gen"), &S.bGen }, { TEXT("ann"), &S.bAnn },
		{ TEXT("recall"), &S.bRecall }, { TEXT("fire"), &S.bFire }, { TEXT("limit"), &S.bLimit }, { TEXT("phone"), &S.bPhone }, { TEXT("stop"), &S.bStop },
		{ TEXT("tinsp"), &S.bTInsp }, { TEXT("tstop"), &S.bTStop }, { TEXT("hatch"), &S.bHatch }, { TEXT("fpanel"), &S.bFPanel } };
	for (const TPair<const TCHAR*, bool*>& P : Q) if (Id == P.Key) return P.Value;
	return nullptr;
}
bool AWTCLift::IsOn(FName Name) const { const bool* B = const_cast<AWTCLift*>(this)->SwitchOf(Name); return B ? *B : S.Held == Name && !Name.IsNone(); }

bool AWTCLift::IsLit(FName N) const
{
	if (Dead()) return false;   // (v2.22.11, the user: "when an elevator is disconnected from its power source it should completely die")
	{
		// v2.19.13: the read-outs' bars (src/gen/lift.ts BARS), the floors called
		const FString T = N.ToString();
		if (T.Len() == 3 && T[0] == TEXT('s') && FChar::IsDigit(T[1]) && !Floors.IsEmpty())
		{
			static const TCHAR* BARS[] = { TEXT("abcdef"), TEXT("bc"), TEXT("abged"), TEXT("abgcd"), TEXT("fgbc"), TEXT("afgcd"), TEXT("afgedc"), TEXT("abc"), TEXT("abcdefg"), TEXT("abcdfg") };
			const FString F = Floors[NearestFloor()].Name; const int32 K = T[1] - TEXT('0') - (3 - F.Len());
			if (K < 0 || K >= F.Len()) return false;
			int32 At = INDEX_NONE; return FString(F[K] == TEXT('B') ? TEXT("cdefg") : BARS[FMath::Clamp(static_cast<int32>(F[K] - TEXT('0')), 0, 9)]).FindChar(T[2], At);
		}
		if (T.Len() > 1 && (T[0] == TEXT('f') || T[0] == TEXT('u') || T[0] == TEXT('d')) && (FChar::IsDigit(T[1]) || (T[1] == TEXT('B') && T.Len() == 3)))      // (v2.20.4, Manual No. 20, p. 2-23: the number, and the arrow of the way the car goes to it)
		{
			const FString F = T.Mid(1); for (const uint8 K : S.Calls) if (Floors.IsValidIndex(K) && Floors[K].Name == F) return T[0] == TEXT('f') || (Floors[K].Y - S.Pos) * (T[0] == TEXT('u') ? 1.f : -1.f) > 0.02f;
			return false;
		}
	}
	if (const FString T = N.ToString(); T.StartsWith(TEXT("lan")) && T.Contains(TEXT("@"))) return S.bLantern && S.bCab && StandsAt() == FCString::Atoi(*T.Mid(5)) && Onward() == (T[3] == TEXT('u') ? 1.f : -1.f);
	if (N == TEXT("b6")) return S.bB6;
	if (N == TEXT("b6up") || N == TEXT("b6dn")) return S.bB6 && S.Pos * (N == TEXT("b6dn") ? 1.f : -1.f) > 0.02f;   // (v2.20.4: the way it goes to B6; orange: FE50_IMG_2028)
	if (N == TEXT("lantern")) return S.bLantern && !S.bCab;
	if (N == TEXT("lanpu")) return S.Vel > 0.f;   // (v2.21.10: F.E. 5's controller)
	if (N == TEXT("lanpd")) return S.Vel < 0.f;
	if (N == TEXT("up")) return S.Held == TEXT("up") || S.Vel > 0.f;
	if (N == TEXT("down") || N == TEXT("readdown")) return S.Held == TEXT("down") || S.Vel < 0.f;
	if (N == TEXT("readup")) return (S.bLantern && !S.bCab) || S.Held == TEXT("up") || S.Vel > 0.f;
	if (N == TEXT("tlamp")) return S.bTInsp;
	if (N == TEXT("pfan")) return S.bFan;
	if (N == TEXT("plight")) return S.bLight;
	if (N == TEXT("pann")) return S.bAnn;
	if (N == TEXT("patt")) return S.bAtt;
	if (N == TEXT("precall")) return S.bRecall;
	return false;
}
float AWTCLift::GetLumens() const { float T = 0.f; for (const TObjectPtr<URectLightComponent>& L : Lamps) if (L) T += L->Intensity; return T; }

int32 AWTCLift::NearestFloor() const { int32 K = 0; for (int32 I = 1; I < Floors.Num(); ++I) if (FMath::Abs(Floors[I].Y - S.Pos) < FMath::Abs(Floors[K].Y - S.Pos)) K = I; return K; }
int32 AWTCLift::StandsAt() const { if (Floors.IsEmpty()) return FMath::Abs(S.Pos) < 0.02f ? 0 : -1; const int32 K = NearestFloor(); return Floors[K].bStop && FMath::Abs(Floors[K].Y - S.Pos) < 0.02f && S.Vel == 0.f ? K : -1; }
/** v2.20.16 (src/gen/lift.ts ZONE): on inspection the car's door takes the hoistway's along up to 9" off a landing */
int32 AWTCLift::Landed() const { if (!Inspecting()) return StandsAt(); if (Floors.IsEmpty()) return FMath::Abs(S.Pos) <= 0.75f && S.Vel == 0.f ? 0 : -1; const int32 K = NearestFloor(); return Floors[K].bStop && FMath::Abs(Floors[K].Y - S.Pos) <= 0.75f && S.Vel == 0.f ? K : -1; }
void AWTCLift::Cab(bool bOn) { S.bCab = bOn; for (const TObjectPtr<AWTCDoor>& D : Doors) if (D) D->SetCab(bOn); }
void AWTCLift::Arrive(int32 K) { if (!S.Calls.Contains(K) && !(K == 0 && S.bB6)) return; S.Calls.Remove(static_cast<uint8>(K)); Tell(true); Show(); ForceNetUpdate(); }
void AWTCLift::Call(int32 K)
{
	if (Inspecting() || !S.bGen || !Floors.IsValidIndex(K) || !Floors[K].bStop) return;
	if (StandsAt() == K) { Tell(true); return; }
	S.Calls.AddUnique(static_cast<uint8>(K)); OpenFor = FMath::Max(OpenFor, DWELL - 2.f);
}

void AWTCLift::Tell(bool bOpen)
{
	// (v2.19.13, src/gen/lift.ts: in service it opens at its floors; on inspection wherever the car stands, the car's own door alone: away from a landing the hoistway's stays locked)
	if (S.bKey || (bOpen && (S.Vel != 0.f || (StandsAt() < 0 && !Inspecting())))) return;
	if (bOpen && Open() == 0.f) Cab(Landed() != 0);
	OpenFor = 0.f;
	if (!Doors.IsEmpty() && Doors[0]) Doors[0]->Tell(bOpen);   // (the other leaf with it)
	if (bOpen && Open() < 1.f) { if (bWent && !Inspecting()) ++S.Chimes; bWent = false; S.bLantern = true; }
}

void AWTCLift::Press(FName Id)
{
	if (GetNetMode() == NM_Client) return;
	if (IsHeld(Id)) S.Held = Id;
	if (Controls.ContainsByPredicate([Id](const FWTCLiftControl& C) { return C.Id == Id && C.Move == TEXT("push"); })) { ++S.Clicks; S.Clicked = Id; }
	const bool bAnswers = !S.bFire && !S.bInd && !Inspecting() && !S.bKey && S.bGen && !S.bRecall && S.Held != TEXT("nonstop");
	FName Is; int32 Here = 0; const bool bHere = LandingOf(Id, Is, Here);
	if (bHere && (Is == TEXT("hkey") || Is == TEXT("hin")))   // (v2.20.3: one landing's at a time)
	{
		if (S.bKey) { if (S.KeyAt == Here) if (AWTCDoor* D = KeyDoor()) D->Tell(false); }
		else if (const TArray<TObjectPtr<AWTCDoor>>* P = PairAt(Here); P && !P->IsEmpty() && (*P)[0] && (Open() == 0.f || (Inspecting() && Here && S.bCab)) && (*P)[0]->GetOpen() == 0.f) { Key(true, Here); (*P)[0]->Tell(true); }
	}
	else if (bHere) { if (S.bAtt && S.bAnn && !S.bFire && !Dead()) ++S.Buzzes; if (bAnswers && !Halted()) { if (Here) { S.Want = Is == TEXT("hall") ? 1 : -1; Call(Here); } else { S.bB6 = true; if (FMath::Abs(S.Pos) < 0.02f) Tell(true); } } }
	else if (Id == TEXT("speed")) S.Speed = S.Speed % 3 + 1;
	else if (bool* B = SwitchOf(Id)) { *B = !*B; if (Id == TEXT("gen") && !Dead()) Tell(S.bGen); }
	else if (!Halted())
	{
		const FString F = Id.ToString();
		if (const int32 K = F.StartsWith(TEXT("f")) ? Floors.IndexOfByPredicate([&F](const FWTCLiftFloor& Q) { return Q.Name == F.Mid(1); }) : -1; K >= 0) Call(K);
		if (Id == TEXT("b6") && !(Inspecting() && S.Pos != 0.f) && !S.bKey) { S.bB6 = true; if (S.Pos != 0.f) OpenFor = FMath::Max(OpenFor, DWELL - 2.f); }
		if (Id == TEXT("open") || (Id == TEXT("b6") && FMath::Abs(S.Pos) < 0.02f)) Tell(true);
		if (Id == TEXT("close") || ((Id == TEXT("up") || Id == TEXT("down")) && (S.bAtt || S.bFire || S.bInd || S.bInsp)) || ((Id == TEXT("tup") || Id == TEXT("tdown")) && S.bTInsp)) Tell(false);
	}
	// a button that is not held goes in and comes out again
	const int32 K = Controls.IndexOfByPredicate([Id](const FWTCLiftControl& C) { return C.Id == Id; });
	if (Moved.IsValidIndex(K) && Controls[K].Move == TEXT("push") && !IsHeld(Id) && Id != TEXT("stop") && Id != TEXT("tstop")) Moved[K] = 1.f;
	Show(); ForceNetUpdate();
}

void AWTCLift::Release()
{
	if (GetNetMode() == NM_Client) return;
	const FName Was = S.Held; const float O = Open();
	S.Held = NAME_None;
	if (!Halted())
	{
		if (Was == TEXT("open") && S.bFire && O < 1.f) Tell(false);
		if ((Was == TEXT("up") || Was == TEXT("down")) && S.bAtt && S.Vel == 0.f && (O > 0.f || (!S.bB6 && S.Calls.IsEmpty()))) Tell(true);
	}
	Show(); ForceNetUpdate();
}

bool AWTCLift::Dead() const
{
	if (Power.IsNone()) return false;
	const AWTCPlant* P = AWTCPlant::Of(GetWorld());
	return P && !P->IsFed(Power);
}

bool AWTCLift::OilShut() const { const AWTCPlant* P = OilValve.IsNone() ? nullptr : AWTCPlant::Of(GetWorld()); return P && !P->IsOpen(OilValve); }
bool AWTCLift::Sinks() const { const AWTCPlant* P = LowerValve.IsNone() ? nullptr : AWTCPlant::Of(GetWorld()); return P && P->Has(LowerValve) && P->IsOpen(LowerValve); }

bool AWTCLift::IsDark() const
{
	if (Dead()) return true;
	if (Lights.IsNone()) return false;
	const AWTCPlant* P = AWTCPlant::Of(GetWorld());
	return P && !P->IsFed(Lights);
}

bool AWTCLift::InDoorway() const
{
	if (Doors.IsEmpty() || !Doors[0]) return false;
	const FVector Q = Doors[0]->GetActorLocation() + FVector(0.0, 0.0, S.bKey ? (Floors.IsValidIndex(S.KeyAt) ? Floors[S.KeyAt].Y * FT : 0.0) : S.bCab ? Shift() : 0.0);
	for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It)
	{
		const FVector P = It->GetActorLocation();
		if (FMath::Abs(P.X - Q.X) < Half * FT && FMath::Abs(P.Y - Q.Y - 0.4 * FT) < 1.3 * FT && FMath::Abs(P.Z - Q.Z) < 8.0 * FT) return true;
	}
	return false;
}

void AWTCLift::Tick(float Dt)
{
	Super::Tick(Dt);
	KeepIn();   // (who is in it, as it stood)
	const float Before = Stands;
	if (GetNetMode() != NM_Client) { Travel(Dt); Stands = S.Pos; } else Stands = Follow(Dt);
	const bool bShifted = Stands != Before || !bShown;
	if (bShifted) { Carry(); Bring((Stands - Before) * FT); }
	// the controls to their places
	const bool bSwings = bSwung; bSwung = false; for (int32 K = 0; K < Controls.Num() && K < Moved.Num(); ++K) if (Controls[K].Move == TEXT("swing") && Moved[K] != (IsOn(Controls[K].Id) ? 1.f : 0.f)) bSwung = true;   // (one picture more, for what rides on it)
	for (int32 K = 0; K < Controls.Num() && K < Moved.Num(); ++K)
	{
		const FWTCLiftControl& C = Controls[K];
		if (C.Pieces.IsEmpty()) continue;
		const float Want = C.Id == TEXT("speed") ? (S.Speed - 1) / 2.f : IsOn(C.Id) ? 1.f : 0.f;
		const FWTCLiftControl* On = PanelOf(C); if (On) { const int32 J = static_cast<int32>(On - Controls.GetData()); if (Moved[K] == Want && bShown && !(bShifted && Moves(C)) && Moved.IsValidIndex(J) && Moved[J] == (IsOn(On->Id) ? 1.f : 0.f) && !bSwings) continue; }
		else if (Moved[K] == Want && bShown && !(bShifted && Moves(C))) continue;
		const float Hand = C.Move == TEXT("swing") ? 0.8f : C.Move == TEXT("lift") ? 4.f : HAND;
		Moved[K] += FMath::Clamp(Want - Moved[K], -Hand * Dt, Hand * Dt);
		const FVector Side = FVector::CrossProduct(FVector::UpVector, C.Out);
		FVector P = C.At + FVector(0.0, 0.0, Moves(C) ? Shift() : 0.0); FQuat Q = FQuat::Identity;
		if (C.Move == TEXT("push")) P -= C.Out * (Moved[K] * C.Way);   // cm (src/building/fe50_car.ts: each its own)
		else if (C.Move == TEXT("turn")) Q = FQuat(C.Out, FMath::DegreesToRadians(static_cast<double>(Moved[K] * (C.Id == TEXT("speed") ? 120.f : 90.f))));
		else if (C.Move == TEXT("tip")) Q = FQuat(C.Out, FMath::DegreesToRadians(static_cast<double>(Moved[K] * 180.f)));      // (a lever: from below to above, about its middle)
		else if (C.Move == TEXT("lift")) P += C.Out * (Moved[K] * 14.f) + FVector::UpVector * (Moved[K] * 5.f) + Side * 0.0;
		// v2.19.1: what swings about its hinge (the emergency exit); a cord that is drawn out
		else if (C.Move == TEXT("swing")) { const FVector H(0.0, 0.0, Shift()); Q = FQuat(C.Axis, -FMath::DegreesToRadians(static_cast<double>(FMath::SmoothStep(0.f, 1.f, Moved[K]) * C.Swing))); P = C.Pivot + H + Q.RotateVector(C.At - C.Pivot); }
		if (On) { const FVector H = On->Pivot + FVector(0.0, 0.0, Shift()); const FQuat T = Swung(*On); P = H + T.RotateVector(P - H); Q = T * Q; }
		for (const TObjectPtr<AWTCDoorPiece>& A : C.Pieces) if (A) A->SetActorLocationAndRotation(P, Q);
		if (!C.Cord.IsEmpty()) { const FVector H(0.0, 0.0, Shift()); for (const TObjectPtr<AWTCDoorPiece>& A : C.Cord) if (A) AWTCDoor::PutCord(A, C.CordA + H, C.CordA + H, C.CordB + H, P + (C.CordB - C.At)); }
	}
	bShown = true;
	if (bPhoneHeard != S.bPhone) { bPhoneHeard = S.bPhone; if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Act_Phone.S_Act_Phone"))) UGameplayStatics::PlaySoundAtLocation(this, W, Tone->GetComponentLocation(), 0.5f, 1.f, 0.f, Nigh); }
	if (const int32 At = NearestFloor(); Said != At && !Floors.IsEmpty()) { Said = At; Show(); }   // (v2.19.13: the read-outs tick at every floor it passes)
	if (!Doors.IsEmpty() && Doors[0] && GetNetMode() == NM_Client) for (const TObjectPtr<AWTCDoor>& D : Doors) if (D) D->SetCab(S.bCab);
	// v2.19.15 (the user: "a more mechanical vrmmmmm"): the motor comes up and runs down with the car (src/ui/plant_sound.ts)
	Turns = FMath::FInterpTo(Turns, FMath::Sqrt(FMath::Min(1.f, FMath::Abs(S.Vel) / FMath::Max(0.1f, Fast))), Dt, 10.f);
	if (Hum && Hum->IsPlaying()) { Hum->SetPitchMultiplier(0.55f + 0.45f * Turns); Hum->SetVolumeMultiplier((0.55f + 0.45f * Turns) * (!PumpAt.IsZero() && S.Vel < 0.f ? 0.3f : 1.f)); }
	if (const bool bDark = IsDark(), bDead = Dead(); bDark != bDarkShown || bDead != bDeadShown)
	{
		// (v2.22.11: dead, the relays that held its calls fall off; the doors stand where they are)
		if (bDead && GetNetMode() != NM_Client) { S.Calls.Reset(); S.bB6 = S.bLantern = false; S.Want = 0; ForceNetUpdate(); }
		bDarkShown = bDark; bDeadShown = bDead; Show();
	}
	// what is heard, once each
	const FVector Here = ChimeAt();
	auto Once = [this, &Here](const TCHAR* Path) { if (USoundWave* W = LoadObject<USoundWave>(nullptr, Path)) UGameplayStatics::PlaySoundAtLocation(this, W, Here, 1.f, 1.f, 0.f, Around); };
	// v2.20.18 (the user: "just a quiet, deeper than high, click sound"): at the button itself
	if (ClicksHeard != S.Clicks) { ClicksHeard = S.Clicks; if (const FWTCLiftControl* C = Controls.FindByPredicate([this](const FWTCLiftControl& Q) { return Q.Id == S.Clicked; })) if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Lift_Button.S_Lift_Button"))) UGameplayStatics::PlaySoundAtLocation(this, W, C->At + FVector(0.0, 0.0, Moves(*C) ? Shift() : 0.0), 0.8f, FMath::FRandRange(0.97f, 1.03f), 0.f, Nigh); }
	if (ChimesHeard != S.Chimes) { ChimesHeard = S.Chimes; Once(TEXT("/Game/Audio/S_Lift_Chime.S_Lift_Chime")); }
	if (BuzzesHeard != S.Buzzes) { BuzzesHeard = S.Buzzes; Once(TEXT("/Game/Audio/S_Lift_Buzzer.S_Lift_Buzzer")); }

	if (GetNetMode() == NM_Client) return;
	Vane();
	const float O = Open(), T = Target();
	if (S.bKey)   // (src/gen/lift.ts: opened with the key, the car stands until the hoistway door is shut again)
	{
		AWTCDoor* D = KeyDoor(); const bool bShuts = D && !D->IsOpening();
		if (bShuts && D->GetOpen() > 0.f && InDoorway()) D->Tell(true); else if (!D || (bShuts && D->GetOpen() == 0.f)) { Key(false); Show(); ForceNetUpdate(); }
		return;
	}
	if (Halted()) return;
	const FWTCLiftState Was = S;
	const bool bIn = InDoorway();
	if (T < 0.5f && O > 0.f && bIn && !S.bFire) { Tell(true); Show(); ForceNetUpdate(); return; }
	if (O == 0.f && T < 0.5f) { if (S.bLantern) S.Want = 0; S.bLantern = false; if (S.bCab) Cab(false); }
	if (O >= 1.f && T > 0.5f)
	{
		if (!S.bCab) S.bB6 = false; else if (const int32 K = StandsAt(); K >= 0 && S.Calls.Remove(static_cast<uint8>(K))) { Show(); ForceNetUpdate(); }
		if (bIn || S.Held == TEXT("open") || S.bFire || S.bInd || S.bAtt || Inspecting() || !S.bGen) OpenFor = 0.f;
		else if ((OpenFor += Dt) >= DWELL) Tell(false);
	}
	if (Was.bLantern != S.bLantern || Was.bB6 != S.bB6) { Show(); ForceNetUpdate(); }
}

void AWTCLift::Travel(float Dt)
{
	// (src/gen/lift.ts travel)
	// v2.22.11 (src/gen/lift.ts): the manual lowering valve: 20 ft a minute, with current or without; the shutoff valve: no oil comes to its jack
	if (!S.bKey && Sinks() && !OilShut() && Open() == 0.f && Target() < 0.5f && S.Pos > 0.f)
	{
		const float Was = S.Vel; S.Pos = FMath::Max(0.f, S.Pos - Dt / 3.f); S.Vel = S.Pos > 0.f ? -1.f / 3.f : 0.f; bWent = true; if (Was != S.Vel) { Show(); ForceNetUpdate(); } return;
	}
	if (Halted() || S.bKey || OilShut() || Sinks()) { const bool bWasGoing = S.Vel != 0.f; S.Vel = 0.f; if (bWasGoing) { Show(); ForceNetUpdate(); } return; }
	// (v2.19.13: in service to every floor called: on the way it goes first, then back; with no call it stands, between two floors it goes to the nearest)
	const bool bShut = Open() == 0.f && Target() < 0.5f, bBy = Inspecting(); const float Over = S.bLimit ? OVER : 0.f, Acc = bBy ? ACC : GAIN, Before = S.Vel; float To = S.Pos; int32 At = -1;
	if (bShut && S.bGen)
	{
		if (bBy)
		{
			const float Ask = S.Held == (S.bTInsp ? TEXT("tup") : TEXT("up")) ? 1.f : S.Held == (S.bTInsp ? TEXT("tdown") : TEXT("down")) ? -1.f : 0.f; float High = 0.f;
			for (const FWTCLiftFloor& F : Floors) if (F.bStop) High = FMath::Max(High, F.Y);
			To = Ask > 0.f ? High + Over : Ask < 0.f ? -Over : S.Pos;
		}
		else if (!Floors.IsEmpty())
		{
			TArray<int32> C; if (S.bB6) C.Add(0); for (const uint8 K : S.Calls) C.Add(K);
			const float Dir = S.Vel != 0.f ? FMath::Sign(S.Vel) : S.Dir, Need = S.Vel * S.Vel / (2.f * Acc) - 0.05f;
			auto Best = [this](const TArray<int32>& L) { int32 M = -1; for (const int32 K : L) if (M < 0 || FMath::Abs(Floors[K].Y - S.Pos) < FMath::Abs(Floors[M].Y - S.Pos)) M = K; return M; };
			At = Best(C.FilterByPredicate([&](int32 K) { return (Floors[K].Y - S.Pos) * Dir >= FMath::Max(0.f, Need); }));
			if (At < 0) At = Best(C);
			if (At < 0 && StandsAt() < 0) { TArray<int32> L; for (int32 K = 0; K < Floors.Num(); ++K) if (Floors[K].bStop) L.Add(K); At = Best(L); }
			if (At >= 0) To = Floors[At].Y;
		}
	}
	const float Left = To - S.Pos, Want = FMath::Abs(Left) < 1.e-5f ? 0.f : FMath::Sign(Left), V = Want != 0.f ? Want * FMath::Min(bBy ? GO : Fast, FMath::Sqrt(1.7f * Acc * FMath::Abs(Left)) + 0.02f) : 0.f;
	S.Vel += FMath::Clamp(V - S.Vel, -Acc * Dt, Acc * Dt);
	if (!bShut) S.Vel = 0.f;
	if (S.Vel == 0.f) { if (At >= 0 && Want == 0.f && bShut) Arrive(At); }
	else
	{
		S.Dir = FMath::Sign(S.Vel); const float Was = S.Pos; S.Pos += S.Vel * Dt; bWent = true;
		if (Want != 0.f && (To - S.Pos) * Want <= 0.f && (To - Was) * Want >= 0.f) { S.Pos = To; S.Vel = 0.f; if (At >= 0) Arrive(At); }
	}
	if ((Before == 0.f) != (S.Vel == 0.f) || Before * S.Vel < 0.f) { Show(); ForceNetUpdate(); }
}

void AWTCLift::Carry()
{
	const double H = Shift(); const FVector Up(0.0, 0.0, H);
	for (int32 K = 0; K < Car.Num() && K < CarAt.Num(); ++K)
	{
		const FWTCLiftPart& P = Car[K];
		if (!P.Piece) continue;
		if (P.A == 1.f && P.B == 1.f) { P.Piece->SetActorLocation(CarAt[K] + Up); continue; }
		// (stretched between its two ends; the piece is made about a point of its own)
		// (v2.19.13: over what is built of the shaft the ropes go on 8 ft over the car; v2.19.14, the user: "the cables are stretched through the cab": those alone whose upper end hangs in the shaft: the hoist ropes over the car,
		//  a travelling cable's fall on the wall, 20 ft over its foot at B6; what ends at the car ends there, a loop keeps its form)
		const double Z0 = P.Z0 + P.A * H, End = P.Z1 + P.B * H, Q = ((P.B == 0.f ? FMath::Max(End, P.A == 1.f ? Z0 + 8.0 * FT : P.Z0 + H + 20.0 * FT) : End) - Z0) / (P.Z1 - P.Z0);
		P.Piece->SetActorScale3D(FVector(1.0, 1.0, Q));
		P.Piece->SetActorLocation(FVector(CarAt[K].X, CarAt[K].Y, Z0 - Q * (P.Z0 - CarAt[K].Z)));
	}
	// v2.20.18: the counterweight goes down as the car goes up: at its lowest with the car at its highest floor; over what is built of the shaft it is not shown; its ropes end at it
	{
		const double Hw = GetWeightAt() * FT, Foot = Weight.Foot + Hw, Head = Weight.Head + Hw; const bool bHere = Foot < Weight.Top;
		auto Put = [this](const TObjectPtr<AWTCDoorPiece>& A, double Z, double Q, bool bShow) { if (!A) return; if (!WeightAt.Contains(A)) WeightAt.Add(A, A->GetActorLocation()); const FVector& At = WeightAt[A]; A->SetActorScale3D(FVector(1.0, 1.0, Q)); A->SetActorLocation(FVector(At.X, At.Y, Z)); if (const bool bStop = bShow && !A->IsHidden(); A->GetActorEnableCollision() != bStop) A->SetActorEnableCollision(bStop); if (USceneComponent* C = A->GetRootComponent(); C && C->GetVisibleFlag() != bShow) C->SetVisibility(bShow, true); };
		const double Z0 = Weight.Low, L = FMath::Max(1.0, Weight.Top - Z0), Q = bHere ? FMath::Clamp((Foot - Z0) / L, 0.05, 1.0) : 1.0, Qo = Head < Weight.Top ? (Weight.Top - Head) / FMath::Max(1.0, static_cast<double>(Weight.Top - Weight.Head)) : 1.0;
		for (const auto& A : Weight.Body) { if (A && !WeightAt.Contains(A)) WeightAt.Add(A, A->GetActorLocation()); if (A) Put(A, WeightAt[A].Z + Hw, 1.0, bHere); }
		for (const auto& A : Weight.Under) { if (A && !WeightAt.Contains(A)) WeightAt.Add(A, A->GetActorLocation()); if (A) Put(A, Z0 + (WeightAt[A].Z - Z0) * Q, Q, true); }
		for (const auto& A : Weight.Over) { if (A && !WeightAt.Contains(A)) WeightAt.Add(A, A->GetActorLocation()); if (A) Put(A, Weight.Top - (Weight.Top - WeightAt[A].Z) * Qo, Qo, Head < Weight.Top); }
	}
	for (const TPair<TObjectPtr<AWTCDoorPiece>, FVector>& P : GlowAt) if (P.Key) P.Key->SetActorLocation(P.Value + Up);
	for (int32 K = 0; K < Lamps.Num() && K < LampAt.Num(); ++K) if (Lamps[K] && Lamps[K]->GetOwner()) Lamps[K]->GetOwner()->SetActorLocation(LampAt[K] + Up);
	for (const TObjectPtr<AWTCDoor>& D : Doors) if (D) D->SetCarShift(H);
	PlaceSounds();
	Gone += FMath::Max(0.0, H - GoneAt); GoneAt = H;
	for (const FWTCLiftSpin& P : Spins) { const FQuat Q(P.Axis, -(P.bUp ? Gone : H) / FMath::Max(1.f, P.R)); for (const TObjectPtr<AWTCDoorPiece>& A : P.Pieces) if (A) A->SetActorRotation(Q); }
	// (their own steps come after the car's)
	for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It) It->GetCharacterMovement()->PrimaryComponentTick.AddPrerequisite(this, PrimaryActorTick);
}

float AWTCLift::GetWeightAt() const { float Top = 0.f; for (const FWTCLiftFloor& F : Floors) if (F.bStop) Top = FMath::Max(Top, F.Y); return Top - static_cast<float>(Stands); }

FVector AWTCLift::ChimeAt() const { return Doors.IsEmpty() || !Doors[0] ? GetActorLocation() : Doors[0]->GetActorLocation() + FVector(0.0, 0.0, 8.0 * FT + Shift()); }

void AWTCLift::PlaceSounds()
{
	const FVector Sill = Doors.IsEmpty() || !Doors[0] ? GetActorLocation() : Doors[0]->GetActorLocation() + FVector(0.0, 0.0, Shift());
	// the run, over the riders' heads in the cab; the alarm bell, under the car; the line's tone, at the telephone
	if (Hum) Hum->SetWorldLocation(!PumpAt.IsZero() ? PumpAt : Sill + FVector(0.0, -4.0 * FT, 7.0 * FT));
	if (Bell) Bell->SetWorldLocation(Sill + FVector(0.0, -4.0 * FT, -1.0 * FT));
	if (const FWTCLiftControl* C = Tone ? Controls.FindByPredicate([](const FWTCLiftControl& Q) { return Q.Id == TEXT("phone"); }) : nullptr) Tone->SetWorldLocation(C->At + FVector(0.0, 0.0, Shift()));
}

float AWTCLift::GetHeardAt(FVector Ear) const
{
	float M = UWTCAudio::LeftOf(Around, ChimeAt(), Ear);
	for (const UAudioComponent* C : { Bell.Get(), Hum.Get(), Tone.Get() }) if (C) M = FMath::Max(M, C->AttenuationSettings ? UWTCAudio::LeftOf(C->AttenuationSettings, C->GetComponentLocation(), Ear) : 1.f);
	return M;
}

void AWTCLift::Show()
{
	if (!HasActorBegunPlay() && Lamps.IsEmpty() && Lit.IsEmpty()) return;
	for (const TObjectPtr<AWTCDoor>& D : Doors) if (D) { D->bHold = Halted() && !S.bKey; D->SetOnly(S.bKey && S.KeyAt == 0); }
	for (const FWTCLiftLanding& L : Landings) for (const TObjectPtr<AWTCDoor>& D : L.Doors) if (D) { D->bHold = Halted() && !S.bKey; D->SetOnly(S.bKey && S.KeyAt == L.Floor); }
	for (int32 K = 0; K < Lamps.Num(); ++K) if (Lamps[K]) Lamps[K]->SetIntensity(S.bLight && !bDarkShown ? Lumens[K] : 0.f);
	for (const FWTCLiftGlow& G : Glows)
	{
		// (the tubes shine by the lamps' own material: theirs is swapped when they are out; the others' when they are lit)
		const bool bSwap = G.Name == TEXT("tubes") ? !S.bLight || bDarkShown : IsLit(G.Name);
		const TObjectPtr<UMaterialInstanceDynamic>* I = Lit.Find(G.Name); const TObjectPtr<UMaterialInstanceDynamic>* W = LitInk.Find(G.Name);
		for (const TObjectPtr<AWTCDoorPiece>& P : G.Pieces)
			if (const TObjectPtr<UMaterialInterface>* Own = P ? Dark.Find(P) : nullptr) P->GetStaticMeshComponent()->SetMaterial(0, bSwap && I ? static_cast<UMaterialInterface*>(W && *Own && (*Own)->GetName().StartsWith(TEXT("M_Ink")) ? *W : *I) : Own->Get());
	}
	if (Hum && Hum->Sound)
	{
		if (S.Vel != 0.f && !Hum->IsPlaying()) Hum->FadeIn(0.4f, 0.5f); else if (S.Vel == 0.f && Hum->IsPlaying()) Hum->FadeOut(0.3f, 0.f);
	}
	if (Tone && Tone->Sound)
	{
		// v2.19.1: the car's telephone off its hook: the line's tone
		if (S.bPhone && !Tone->IsPlaying()) Tone->FadeIn(0.5f, 0.3f); else if (!S.bPhone && Tone->IsPlaying()) Tone->Stop();
	}
	if (Bell && Bell->Sound) { if (IsRinging() && !Bell->IsPlaying()) Bell->Play(); else if (!IsRinging() && Bell->IsPlaying()) Bell->FadeOut(0.25f, 0.f); }
}

void AWTCLift::Key(bool bOn, int32 Floor)
{
	const TArray<TObjectPtr<AWTCDoor>>* P = PairAt(bOn ? Floor : S.KeyAt); S.bKey = bOn; S.KeyAt = bOn ? static_cast<uint8>(Floor) : 0;
	if (P) for (const TObjectPtr<AWTCDoor>& D : *P) if (D) { D->bHold = Halted() && !bOn; D->SetOnly(bOn); }
}

bool AWTCLift::LandingOf(FName Id, FName& Is, int32& At)
{
	const FString T = Id.ToString(); FString L = T, R; At = 0;
	if (T.Split(TEXT("@"), &L, &R)) At = FCString::Atoi(*R);
	Is = FName(*L); return Is == TEXT("hall") || Is == TEXT("halld") || Is == TEXT("hkey") || Is == TEXT("hin");
}

const TArray<TObjectPtr<AWTCDoor>>* AWTCLift::PairAt(int32 Floor) const
{
	if (!Floor) return &Doors;
	const FWTCLiftLanding* L = Landings.FindByPredicate([Floor](const FWTCLiftLanding& Q) { return Q.Floor == Floor; }); return L ? &L->Doors : nullptr;
}

float AWTCLift::GetLandingOpen(int32 Floor) const { const TArray<TObjectPtr<AWTCDoor>>* P = PairAt(Floor); return P && !P->IsEmpty() && (*P)[0] ? (*P)[0]->GetOpen() : -1.f; }

float AWTCLift::Onward() const
{
	if (S.Want) return S.Want;
	auto Some = [this](float D) { if (S.bB6 && !Floors.IsEmpty() && (Floors[0].Y - S.Pos) * D > 0.02f) return true; for (const uint8 K : S.Calls) if (Floors.IsValidIndex(K) && (Floors[K].Y - S.Pos) * D > 0.02f) return true; return false; };
	const float D = S.Dir < 0.f ? -1.f : 1.f; return Some(D) ? D : Some(-D) ? -D : D;
}

void AWTCLift::Vane()
{
	const int32 At = S.bCab && !S.bKey && S.Vel == 0.f ? Landed() : -1;
	for (const FWTCLiftLanding& L : Landings)
	{
		if ((S.bKey && S.KeyAt == L.Floor) || L.Doors.IsEmpty() || !L.Doors[0]) continue;
		const bool bOpen = At == L.Floor && Target() > 0.5f;
		for (const TObjectPtr<AWTCDoor>& D : L.Doors) if (D) D->bHold = Halted() && !S.bKey;
		if (L.Doors[0]->IsOpening() != bOpen) L.Doors[0]->Tell(bOpen);   // (the other leaf with it)
	}
}

void AWTCLift::WhereNow(const FWTCLiftControl& C, FVector& At, FVector& Out) const
{
	At = C.At; Out = C.Out;
	if (const int32 K = Controls.IndexOfByPredicate([&C](const FWTCLiftControl& Q) { return Q.Id == C.Id; }); C.Move == TEXT("swing") && Moved.IsValidIndex(K))
	{
		const FQuat Q(C.Axis, -FMath::DegreesToRadians(static_cast<double>(FMath::SmoothStep(0.f, 1.f, Moved[K]) * C.Swing)));
		At = C.Pivot + Q.RotateVector(C.At - C.Pivot); Out = Q.RotateVector(C.Out);
	}
	if (const FWTCLiftControl* On = PanelOf(C)) { const FQuat T = Swung(*On); At = On->Pivot + T.RotateVector(At - On->Pivot); Out = T.RotateVector(Out); }
	FName Is; int32 Here = 0; const float Slid = LandingOf(C.Id, Is, Here) && Here ? FMath::Max(0.f, GetLandingOpen(Here)) : S.bCab ? 0.f : Open();
	At += C.Slide * Slid + FVector(0.0, 0.0, Moves(C) ? Shift() : 0.0);
}

FQuat AWTCLift::Swung(const FWTCLiftControl& C) const
{
	const int32 K = static_cast<int32>(&C - Controls.GetData());
	return Moved.IsValidIndex(K) ? FQuat(C.Axis, -FMath::DegreesToRadians(static_cast<double>(FMath::SmoothStep(0.f, 1.f, Moved[K]) * C.Swing))) : FQuat::Identity;
}

bool AWTCLift::WayThrough(const FVector& Feet, FVector& Via, FVector& To) const
{
	const FWTCLiftControl* C = Controls.FindByPredicate([](const FWTCLiftControl& Q) { return Q.Id == TEXT("climb"); });
	if (!C || C->Through.Num() != 3 || !Offers(*C)) return false;
	const FVector H(0.0, 0.0, Shift());
	Via = C->Through[1] + H; To = C->Through[Feet.Z > (C->Through[0].Z + C->Through[2].Z) / 2.0 + H.Z ? 0 : 2] + H;
	return true;
}

const FWTCLiftControl* AWTCLift::InView(const FVector& Eye, const FVector& Look, double Hit, double& Off) const
{
	const FWTCLiftControl* Best = nullptr;
	for (const FWTCLiftControl& C : Controls)
	{
		if (!Offers(C)) continue;
		FVector At, Out; WhereNow(C, At, Out);
		const FVector Q = At - Eye; const double T = FVector::DotProduct(Q, Look);
		if (T < 0.2 * FT || T > C.Far || (!C.bBoth && FVector::DotProduct(Q, Out) > 0.0) || Hit < T - 0.35 * FT) continue;
		const double D = (Q - Look * T).Size() / C.R;
		if (D < Off) { Off = D; Best = &C; }
	}
	return Best;
}

FString AWTCLift::HintOf(const FWTCLiftControl& C) const
{
	FName I; int32 Here = 0; if (!LandingOf(C.Id, I, Here)) I = C.Id;   // (hall@2: hall)
	const bool bMine = S.bKey && S.KeyAt == Here;
	if (I == TEXT("halld")) return TEXT("call the elevator, to go down");
	if (I == TEXT("hkey")) return bMine ? TEXT("shut the hoistway door") : TEXT("open the hoistway door with its key");
	if (I == TEXT("hin")) return bMine ? TEXT("shut the hoistway door") : TEXT("release the hoistway door's lock and push it open");
	if (I == TEXT("fpanel")) return S.bFPanel ? TEXT("shut the firemen's panel") : TEXT("swing the firemen's panel open");
	if (const FString F = I.ToString(); F.Len() > 1 && F[0] == TEXT('f') && Floors.ContainsByPredicate([&F](const FWTCLiftFloor& Q) { return Q.Name == F.Mid(1); })) return C.Label + (Inspecting() ? TEXT(" (not on inspection)") : TEXT(""));
	if (I == TEXT("hatch")) return S.bHatch ? TEXT("shut the emergency exit") : TEXT("open the emergency exit");
	if (I == TEXT("climb")) return TEXT("climb through the emergency exit");
	if (I == TEXT("tinsp")) return S.bTInsp ? TEXT("back to normal service") : TEXT("inspection from the roof");
	if (I == TEXT("tstop")) return S.bTStop ? TEXT("pull to run") : TEXT("push to stop");
	if (I == TEXT("tup")) return S.bTInsp ? TEXT("up (hold)") : TEXT("up: set the switch to INSPECTION first");
	if (I == TEXT("tdown")) return S.bTInsp ? TEXT("down (hold)") : TEXT("down: set the switch to INSPECTION first");
	if (I == TEXT("hall")) return Here ? TEXT("call the elevator, to go up") : TEXT("call the elevator");
	if (I == TEXT("b6")) return C.Label;
	if (I == TEXT("stop")) return S.bStop ? TEXT("pull to run") : TEXT("push to stop");
	if (I == TEXT("speed")) return FString::Printf(TEXT("fan speed (%d of 3)"), S.Speed);
	if (I == TEXT("open")) return TEXT("open the door (hold)");
	if (I == TEXT("close")) return TEXT("close the door");
	if (I == TEXT("call")) return TEXT("emergency call (hold)");
	if (I == TEXT("phone")) return S.bPhone ? TEXT("hang up the telephone") : TEXT("lift the telephone");
	if (IsHeld(I)) return C.Label;
	if (I == TEXT("gen")) return S.bGen ? TEXT("stop the generator") : TEXT("start the generator");
	if (I == TEXT("att")) return S.bAtt ? TEXT("automatic service") : TEXT("attendant service");
	return C.Label + (IsOn(I) ? TEXT(": off") : TEXT(": on"));
}
