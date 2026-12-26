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
#include "Sound/SoundWave.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "WTCCharacter.h"
#include "WTCDoor.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCLift, Log, All);

namespace
{
	constexpr float FT = 30.48f;
	constexpr float DWELL = 6.f;          // (src/gen/lift.ts)
	constexpr float REACH_FT = 5.f;
	constexpr float GO = 1.25f, ACC = 1.6f, TOP = 7.5f, OVER = 0.5f;   // (src/gen/lift.ts TRAVEL)
	constexpr float HAND = 9.f;           // a control's way, of itself a second

	/** what each lamp shines like (cd/m2; ASSUMED: seen lit in a room at the eye's exposure for it) */
	struct FGlow { const TCHAR* Name; FLinearColor Light; };
	const FGlow GLOWS[] = {
		{ TEXT("b6"), FLinearColor(900.f, 820.f, 640.f) }, { TEXT("b6up"), FLinearColor(900.f, 230.f, 30.f) }, { TEXT("lantern"), FLinearColor(1500.f, 1400.f, 1180.f) },
		{ TEXT("up"), FLinearColor(900.f, 860.f, 760.f) }, { TEXT("down"), FLinearColor(900.f, 60.f, 30.f) }, { TEXT("readup"), FLinearColor(700.f, 640.f, 500.f) }, { TEXT("readdown"), FLinearColor(700.f, 640.f, 500.f) },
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
	Bell->bAutoActivate = false;
	Hum = CreateDefaultSubobject<UAudioComponent>(TEXT("Hum"));
	Hum->SetupAttachment(RootComponent);
	Hum->bAutoActivate = false; Hum->SetUsingAbsoluteLocation(true);
}

void AWTCLift::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const { Super::GetLifetimeReplicatedProps(OutLifetimeProps); DOREPLIFETIME(AWTCLift, S); }

bool AWTCLift::IsHeld(FName Id)
{
	static const TSet<FName> H = { TEXT("open"), TEXT("close"), TEXT("call"), TEXT("up"), TEXT("down"), TEXT("nonstop") };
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
	if (!M) UE_LOG(LogWTCLift, Warning, TEXT("M_Glow is missing (python unreal/run.py ways)"));
	for (const FWTCLiftGlow& G : Glows)
	{
		for (const TObjectPtr<AWTCDoorPiece>& P : G.Pieces) if (P) Dark.Add(P, P->GetStaticMeshComponent()->GetMaterial(0));
		if (!M) continue;
		UMaterialInstanceDynamic* I = UMaterialInstanceDynamic::Create(M, this);
		if (const FGlow* C = Algo::FindByPredicate(GLOWS, [&G](const FGlow& Q) { return G.Name == Q.Name; })) I->SetVectorParameterValue(TEXT("Light"), C->Light);
		if (G.Name == TEXT("tubes")) { I->SetVectorParameterValue(TEXT("Light"), FLinearColor::Black); I->SetVectorParameterValue(TEXT("Own"), FLinearColor(0.82f, 0.82f, 0.8f)); }   // (theirs is the lamp's own; this is them out)
		Lit.Add(G.Name, I);
	}
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Lift_Bell.S_Lift_Bell"))) Bell->SetSound(W);
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Lift_Run.S_Lift_Run"))) Hum->SetSound(W);
	for (const FWTCLiftPart& P : Car) CarAt.Add(P.Piece ? P.Piece->GetActorLocation() : FVector::ZeroVector);
	{
		TSet<AWTCDoorPiece*> Own; for (const FWTCLiftControl& C : Controls) for (const TObjectPtr<AWTCDoorPiece>& P : C.Pieces) Own.Add(P);
		for (const FWTCLiftGlow& G : Glows) if (G.Name != TEXT("lantern")) for (const TObjectPtr<AWTCDoorPiece>& P : G.Pieces) if (P && !Own.Contains(P)) GlowAt.Add(P, P->GetActorLocation());
	}
	ChimesHeard = S.Chimes; BuzzesHeard = S.Buzzes;
	Show();
}

bool* AWTCLift::SwitchOf(FName Id)
{
	const TPair<const TCHAR*, bool*> Q[] = { { TEXT("light"), &S.bLight }, { TEXT("fan"), &S.bFan }, { TEXT("insp"), &S.bInsp }, { TEXT("ind"), &S.bInd }, { TEXT("att"), &S.bAtt }, { TEXT("gen"), &S.bGen }, { TEXT("ann"), &S.bAnn },
		{ TEXT("recall"), &S.bRecall }, { TEXT("fire"), &S.bFire }, { TEXT("limit"), &S.bLimit }, { TEXT("phone"), &S.bPhone }, { TEXT("stop"), &S.bStop } };
	for (const TPair<const TCHAR*, bool*>& P : Q) if (Id == P.Key) return P.Value;
	return nullptr;
}
bool AWTCLift::IsOn(FName Name) const { const bool* B = const_cast<AWTCLift*>(this)->SwitchOf(Name); return B ? *B : S.Held == Name && !Name.IsNone(); }

bool AWTCLift::IsLit(FName N) const
{
	if (N == TEXT("b6") || N == TEXT("b6up")) return S.bB6;   // (v2.18.0: the arrow over it orange, FE50_IMG_2028)
	if (N == TEXT("lantern")) return S.bLantern;
	if (N == TEXT("up")) return S.Held == TEXT("up") || S.Vel > 0.f;
	if (N == TEXT("down") || N == TEXT("readdown")) return S.Held == TEXT("down") || S.Vel < 0.f;
	if (N == TEXT("readup")) return S.bLantern || S.Held == TEXT("up") || S.Vel > 0.f;
	if (N == TEXT("floor")) return true;
	if (N == TEXT("pfan")) return S.bFan;
	if (N == TEXT("plight")) return S.bLight;
	if (N == TEXT("pann")) return S.bAnn;
	if (N == TEXT("patt")) return S.bAtt;
	if (N == TEXT("precall")) return S.bRecall;
	return false;
}
float AWTCLift::GetLumens() const { float T = 0.f; for (const TObjectPtr<URectLightComponent>& L : Lamps) if (L) T += L->Intensity; return T; }

void AWTCLift::Tell(bool bOpen)
{
	if (bOpen && FMath::Abs(S.Pos) > 0.02f) return;   // (away from its landing the doors stay locked)
	OpenFor = 0.f;
	if (!Doors.IsEmpty() && Doors[0]) Doors[0]->Tell(bOpen);   // (the other leaf with it)
	if (bOpen && Open() < 1.f) { if (!S.bLantern) ++S.Chimes; S.bLantern = true; }
}

void AWTCLift::Press(FName Id)
{
	if (GetNetMode() == NM_Client) return;
	if (IsHeld(Id)) S.Held = Id;
	const bool bAnswers = !S.bFire && !S.bInd && !S.bInsp && S.bGen && !S.bRecall && S.Held != TEXT("nonstop");
	if (Id == TEXT("hall")) { if (S.bAtt && S.bAnn && !S.bFire) ++S.Buzzes; if (bAnswers && !S.bStop) { S.bB6 = true; Tell(true); } }
	else if (Id == TEXT("speed")) S.Speed = S.Speed % 3 + 1;
	else if (bool* B = SwitchOf(Id)) { *B = !*B; if (Id == TEXT("gen")) Tell(S.bGen); }
	else if (!S.bStop)
	{
		if (Id == TEXT("b6") || Id == TEXT("open")) { if (Id == TEXT("b6") && !(S.bInsp && S.Pos != 0.f)) S.bB6 = true; Tell(true); }
		if (Id == TEXT("close") || ((Id == TEXT("up") || Id == TEXT("down")) && (S.bAtt || S.bFire || S.bInd || S.bInsp))) Tell(false);
	}
	// a button that is not held goes in and comes out again
	const int32 K = Controls.IndexOfByPredicate([Id](const FWTCLiftControl& C) { return C.Id == Id; });
	if (Moved.IsValidIndex(K) && Controls[K].Move == TEXT("push") && !IsHeld(Id) && Id != TEXT("stop")) Moved[K] = 1.f;
	Show(); ForceNetUpdate();
}

void AWTCLift::Release()
{
	if (GetNetMode() == NM_Client) return;
	const FName Was = S.Held; const float O = Open();
	S.Held = NAME_None;
	if (!S.bStop)
	{
		if (Was == TEXT("open") && S.bFire && O < 1.f) Tell(false);
		if ((Was == TEXT("up") || Was == TEXT("down")) && S.bAtt) Tell(true);
	}
	Show(); ForceNetUpdate();
}

bool AWTCLift::InDoorway() const
{
	if (Doors.IsEmpty() || !Doors[0]) return false;
	const FVector Q = Doors[0]->GetActorLocation();
	for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It)
	{
		const FVector P = It->GetActorLocation();
		if (FMath::Abs(P.X - Q.X) < 2.6 * FT && FMath::Abs(P.Y - Q.Y - 0.4 * FT) < 1.3 * FT && FMath::Abs(P.Z - Q.Z) < 8.0 * FT) return true;
	}
	return false;
}

void AWTCLift::Tick(float Dt)
{
	Super::Tick(Dt);
	if (GetNetMode() != NM_Client) Travel(Dt);
	const bool bWent = Stands != S.Pos || !bShown;
	if (bWent) Carry();
	// the controls to their places
	for (int32 K = 0; K < Controls.Num() && K < Moved.Num(); ++K)
	{
		const FWTCLiftControl& C = Controls[K];
		const float Want = C.Id == TEXT("speed") ? (S.Speed - 1) / 2.f : IsOn(C.Id) ? 1.f : 0.f;
		if (Moved[K] == Want && bShown && !(bWent && Moves(C))) continue;
		Moved[K] += FMath::Clamp(Want - Moved[K], -HAND * Dt, HAND * Dt);
		const FVector Side = FVector::CrossProduct(FVector::UpVector, C.Out);
		FVector P = C.At + FVector(0.0, 0.0, Moves(C) ? Shift() : 0.0); FQuat Q = FQuat::Identity;
		if (C.Move == TEXT("push")) P -= C.Out * (Moved[K] * (C.Id == TEXT("stop") ? 0.25f : 0.17f));                           // cm: the caps stand 0.2" (0.5 cm) out, their rings 0.06": pressed they are still seen
		else if (C.Move == TEXT("turn")) Q = FQuat(C.Out, FMath::DegreesToRadians(static_cast<double>(Moved[K] * (C.Id == TEXT("speed") ? 120.f : 90.f))));
		else if (C.Move == TEXT("tip")) Q = FQuat(C.Out, FMath::DegreesToRadians(static_cast<double>(Moved[K] * 180.f)));      // (a lever: from below to above, about its middle)
		else if (C.Move == TEXT("lift")) P += C.Out * (Moved[K] * 14.f) + FVector::UpVector * (Moved[K] * 5.f) + Side * 0.0;
		for (const TObjectPtr<AWTCDoorPiece>& A : C.Pieces) if (A) A->SetActorLocationAndRotation(P, Q);
	}
	bShown = true;
	// what is heard, once each
	const FVector Here = Doors.IsEmpty() || !Doors[0] ? GetActorLocation() : Doors[0]->GetActorLocation() + FVector(0.f, 0.f, 8.f * FT);
	auto Once = [this, &Here](const TCHAR* Path) { if (USoundWave* W = LoadObject<USoundWave>(nullptr, Path)) UGameplayStatics::PlaySoundAtLocation(this, W, Here); };
	if (ChimesHeard != S.Chimes) { ChimesHeard = S.Chimes; Once(TEXT("/Game/Audio/S_Lift_Chime.S_Lift_Chime")); }
	if (BuzzesHeard != S.Buzzes) { BuzzesHeard = S.Buzzes; Once(TEXT("/Game/Audio/S_Lift_Buzzer.S_Lift_Buzzer")); }

	if (GetNetMode() == NM_Client || S.bStop) return;
	const float O = Open(), T = Target();
	const FWTCLiftState Was = S;
	const bool bIn = InDoorway();
	if (T < 0.5f && O > 0.f && bIn && !S.bFire) { Tell(true); Show(); ForceNetUpdate(); return; }
	if (O == 0.f && T < 0.5f) S.bLantern = false;
	if (O >= 1.f && T > 0.5f)
	{
		S.bB6 = false;
		if (bIn || S.Held == TEXT("open") || S.bFire || S.bInd || S.bAtt || S.bInsp || !S.bGen) OpenFor = 0.f;
		else if ((OpenFor += Dt) >= DWELL) Tell(false);
	}
	if (Was.bLantern != S.bLantern || Was.bB6 != S.bB6) { Show(); ForceNetUpdate(); }
}

void AWTCLift::Travel(float Dt)
{
	// (src/gen/lift.ts travel)
	if (S.bStop) { S.Vel = 0.f; return; }
	const bool bShut = Open() == 0.f && Target() < 0.5f; const float Over = S.bLimit ? OVER : 0.f; float Want = 0.f;
	if (bShut && S.bGen) Want = S.bInsp ? (S.Held == TEXT("up") ? 1.f : S.Held == TEXT("down") ? -1.f : 0.f) : S.Pos == 0.f ? 0.f : -FMath::Sign(S.Pos);
	const float End = !S.bInsp ? 0.f : Want > 0.f ? TOP + Over : -Over, Left = (End - S.Pos) * Want, V = Want != 0.f && Left > 0.f ? Want * FMath::Min(GO, FMath::Sqrt(2.f * ACC * Left) + 0.02f) : 0.f, Before = S.Vel;
	S.Vel += FMath::Clamp(V - S.Vel, -ACC * Dt, ACC * Dt);
	if (!bShut) S.Vel = 0.f;
	if (S.Vel != 0.f)
	{
		const float Was = S.Pos; S.Pos += S.Vel * Dt;
		if (Want != 0.f && (End - S.Pos) * Want <= 0.f && (End - Was) * Want >= 0.f) { S.Pos = End; S.Vel = 0.f; if (!S.bInsp && S.bB6) Tell(true); }
	}
	if ((Before == 0.f) != (S.Vel == 0.f) || Before * S.Vel < 0.f) { Show(); ForceNetUpdate(); }
}

void AWTCLift::Carry()
{
	Stands = S.Pos; const double H = Shift(); const FVector Up(0.0, 0.0, H);
	for (int32 K = 0; K < Car.Num() && K < CarAt.Num(); ++K)
	{
		const FWTCLiftPart& P = Car[K];
		if (!P.Piece) continue;
		if (P.A == 1.f && P.B == 1.f) { P.Piece->SetActorLocation(CarAt[K] + Up); continue; }
		// (stretched between its two ends; the piece is made about a point of its own)
		const double Z0 = P.Z0 + P.A * H, Q = (P.Z1 + P.B * H - Z0) / (P.Z1 - P.Z0);
		P.Piece->SetActorScale3D(FVector(1.0, 1.0, Q));
		P.Piece->SetActorLocation(FVector(CarAt[K].X, CarAt[K].Y, Z0 - Q * (P.Z0 - CarAt[K].Z)));
	}
	for (const TPair<TObjectPtr<AWTCDoorPiece>, FVector>& P : GlowAt) if (P.Key) P.Key->SetActorLocation(P.Value + Up);
	for (int32 K = 0; K < Lamps.Num() && K < LampAt.Num(); ++K) if (Lamps[K] && Lamps[K]->GetOwner()) Lamps[K]->GetOwner()->SetActorLocation(LampAt[K] + Up);
	for (const TObjectPtr<AWTCDoor>& D : Doors) if (D) D->SetCarShift(H);
	// (whoever rides stands on the floor as it stands now, not as it stood when their own step was taken)
	for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It) It->GetCharacterMovement()->PrimaryComponentTick.AddPrerequisite(this, PrimaryActorTick);
}

void AWTCLift::Show()
{
	if (!HasActorBegunPlay() && Lamps.IsEmpty() && Lit.IsEmpty()) return;
	for (const TObjectPtr<AWTCDoor>& D : Doors) if (D) D->bHold = S.bStop;
	for (int32 K = 0; K < Lamps.Num(); ++K) if (Lamps[K]) Lamps[K]->SetIntensity(S.bLight ? Lumens[K] : 0.f);
	for (const FWTCLiftGlow& G : Glows)
	{
		// (the tubes shine by the lamps' own material: theirs is swapped when they are out; the others' when they are lit)
		const bool bSwap = G.Name == TEXT("tubes") ? !S.bLight : IsLit(G.Name);
		const TObjectPtr<UMaterialInstanceDynamic>* I = Lit.Find(G.Name);
		for (const TObjectPtr<AWTCDoorPiece>& P : G.Pieces)
			if (const TObjectPtr<UMaterialInterface>* Own = P ? Dark.Find(P) : nullptr) P->GetStaticMeshComponent()->SetMaterial(0, bSwap && I ? static_cast<UMaterialInterface*>(*I) : Own->Get());
	}
	if (Hum && Hum->Sound)
	{
		if (!Doors.IsEmpty() && Doors[0]) Hum->SetWorldLocation(Doors[0]->GetActorLocation() + FVector(0.0, -120.0, 300.0 + Shift()));
		if (S.Vel != 0.f && !Hum->IsPlaying()) Hum->FadeIn(0.4f, 0.5f); else if (S.Vel == 0.f && Hum->IsPlaying()) Hum->FadeOut(0.3f, 0.f);
	}
	if (Bell && Bell->Sound) { if (IsRinging() && !Bell->IsPlaying()) Bell->Play(); else if (!IsRinging() && Bell->IsPlaying()) Bell->FadeOut(0.25f, 0.f); }
}

const FWTCLiftControl* AWTCLift::InView(const FVector& Eye, const FVector& Look, double Hit, double& Off) const
{
	const FWTCLiftControl* Best = nullptr;
	for (const FWTCLiftControl& C : Controls)
	{
		const FVector Q = C.At + FVector(0.0, 0.0, Moves(C) ? Shift() : 0.0) - Eye; const double T = FVector::DotProduct(Q, Look);
		if (T < 0.2 * FT || T > REACH_FT * FT || FVector::DotProduct(Q, C.Out) > 0.0 || Hit < T - 0.35 * FT) continue;
		const double D = (Q - Look * T).Size() / C.R;
		if (D < Off) { Off = D; Best = &C; }
	}
	return Best;
}

FString AWTCLift::HintOf(const FWTCLiftControl& C) const
{
	const FName I = C.Id;
	if (I == TEXT("hall")) return TEXT("call the elevator");
	if (I == TEXT("b6")) return TEXT("B6");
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
