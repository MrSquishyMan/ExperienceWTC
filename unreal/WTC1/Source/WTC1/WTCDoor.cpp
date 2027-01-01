#include "WTCDoor.h"
#include "WTCWater.h"
#include "WTCAudio.h"

#include "Kismet/GameplayStatics.h"
#include "Sound/SoundAttenuation.h"
#include "Sound/SoundWave.h"
#include "WTCPlant.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "UObject/ConstructorHelpers.h"
#include "WTCCharacter.h"
#include "WTCLan.h"

namespace
{
	constexpr float FT = 30.48f;
	constexpr float SHUTS_AFTER = 3.f;   // seconds (src/gen/door.ts CLOSER; the user: "you can just make it close after 3 sec")
	constexpr float PUSH = 0.16f, LET = 0.3f, TURN = 0.24f;   // v2.15.17: the crossbar's seconds in and out
	constexpr float WHEEL = 0.7f;        // a valve's wheel: of its way a second (v2.18.0, the user: a couple of turns, and quickly: two in 1.4 s)
	constexpr float HANDLE = 6.f;        // v2.17.0: a lever, a breaker's handle
	constexpr float ON_LOCK = 2.5f * 2.54f;
	USoundAttenuation* NearFade()
	{
		static TWeakObjectPtr<USoundAttenuation> Near;
		if (!Near.IsValid())
		{
			USoundAttenuation* A = UWTCAudio::MakeFade(GetTransientPackage(), 4.f * FT, 60.f * FT, 40.f); A->AddToRoot(); Near = A;
		}
		return Near.Get();
	}
}

AWTCDoorPiece::AWTCDoorPiece()
{
	UStaticMeshComponent* C = GetStaticMeshComponent();
	C->SetMobility(EComponentMobility::Movable);
	C->SetCollisionProfileName(TEXT("BlockAll"));
}

AWTCDoor::AWTCDoor()
{
	PrimaryActorTick.bCanEverTick = true;
	PrimaryActorTick.bStartWithTickEnabled = false;   // only while it moves or its closer counts
	Hinge = CreateDefaultSubobject<USceneComponent>(TEXT("Hinge"));
	Hinge->SetMobility(EComponentMobility::Movable);
	RootComponent = Hinge;
	Leaf = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Leaf"));
	Leaf->SetupAttachment(Hinge);
	Leaf->SetMobility(EComponentMobility::Movable);
	Leaf->SetCollisionProfileName(TEXT("BlockAll"));
}

void AWTCDoor::BeginPlay()
{
	Super::BeginPlay();
	// (v2.19.0, the user: "they physically start in the on or off position when in reality the fixture starts in the opposite state": a handle is built standing on (Rest 1); one that starts off had never been put to off)
	if (bStartOpen) Open = Target = 1.f;
	if (bStartKeyed && !LockOut.IsZero()) { bKeyed = true; Thrown = 1.f; }   // (v2.20.8)
	if (bStartOpen || (IsValve() && Rest > 0.f)) Place();
}

FString AWTCDoor::Hint() const
{
	// v2.18.2: and under it what hangs on it, and how that stands now (AWTCPlant::Says)
	const AWTCPlant* Plant = PlantId.IsNone() ? nullptr : AWTCPlant::Of(GetWorld());
	const FString What = Plant ? Plant->Says(this) : FString();
	const FString L = Label + (What.IsEmpty() ? FString() : TEXT("\n") + What);
	const bool bValve = PlantKind.IsNone() || PlantKind == TEXT("valve") || PlantSystem == TEXT("AIR"), bOn = IsOpening();
	if (PlantKind == TEXT("flow")) { const AWTCWater* W = AWTCWater::Of(GetWorld()); return Label + (W && W->Flows(PlantId.ToString().Right(1)) ? TEXT("\nwater flows: its switch has closed, its flag falls at the annunciator in the control room on B4") : TEXT("\nno flow")); }   // (v2.20.16)
	if (const FString Id = PlantId.ToString(); Id.EndsWith(TEXT("-FLUSH"))) return bOn ? FString(TEXT("it flushes")) : FString(TEXT("E   flush: ")) + L; else if (Id.EndsWith(TEXT("-TAP"))) return FString(bOn ? TEXT("E   turn off: ") : TEXT("E   turn on: ")) + L;   // (v2.21.7)
	if (PlantKind == TEXT("access")) return FString(bOn ? TEXT("E   shut the ") : TEXT("E   open the ")) + Label;
	const FString Do = bValve ? (bOn ? TEXT("E   close the valve") : TEXT("E   open the valve")) : (bOn ? TEXT("E   switch off") : TEXT("E   switch on"));
	if (PlantKind == TEXT("detector")) return (bOn ? FString(TEXT("in alarm until the panel is reset: ")) : FString(TEXT("E   test it with the magnet: "))) + L;
	if (PlantKind == TEXT("station")) return (bOn ? FString(TEXT("E   set back: ")) : FString(PlantId.ToString().Contains(TEXT("PULL")) ? TEXT("E   pull: ") : TEXT("E   press: "))) + L;
	if (PlantKind == TEXT("phone")) return FString(bOn ? TEXT("E   hang up: ") : TEXT("E   lift off: ")) + Label;
	if (PlantKind == TEXT("set")) return FString(TEXT("E   turn: ")) + L;
	if (PlantKind == TEXT("ack") || PlantKind == TEXT("silence") || PlantKind == TEXT("key")) return FString(TEXT("E   press: ")) + L;
	if (PlantKind == TEXT("reset")) return FString(TEXT("E   reset: ")) + L;
	if (PlantKind == TEXT("start")) return FString(TEXT("E   press: ")) + L;
	if (PlantKind == TEXT("trip")) return FString(Plant && Plant->IsTripped(this) ? TEXT("tripped, its handle sets it again: ") : TEXT("E   push to trip: ")) + L;
	if (PlantKind == TEXT("stop")) return FString(bOn ? TEXT("E   press: ") : TEXT("pressed in, START lets it run again: ")) + L;
	return PlantId.IsNone() ? Do : Do + TEXT(": ") + L;
}

void AWTCDoor::Sound(bool bShut) const
{
	// (the valves, switches and buttons have their own: AWTCPlant::Clack; the elevator's doors theirs)
	if (IsValve() || Lift || !GetWorld() || !GetWorld()->IsGameWorld() || GetWorld()->GetTimeSeconds() < 1.0) return;
	const bool bSmall = Reach < 1.7f * FT || Label.StartsWith(TEXT("panel door"));   // (a cabinet's)
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, bShut ? TEXT("/Game/Audio/S_Door_Shut.S_Door_Shut") : TEXT("/Game/Audio/S_Door_Open.S_Door_Open")))
		UGameplayStatics::PlaySoundAtLocation(this, W, GetActorLocation() + FVector(0.0, 0.0, bSmall ? 0.0 : 3.5 * FT), bSmall ? 0.3f : 0.6f, bSmall ? 1.5f : 0.96f + 0.08f * FMath::Frac(Index * 0.37f), 0.f, NearFade());
}

void AWTCDoor::Setup(FVector At, float Yaw, int32 InSwing, float Width, float Height, float Thick)
{
	Swing = InSwing >= 0 ? 1 : -1; ClosedYaw = Yaw; Open = Target = 0.f;
	Leaf->SetStaticMesh(LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube")));
	SetActorLocation(At);
	// the leaf in its hinge's frame: along X from the hinge to the latch, on the side it opens to (+Swing Y), standing on the floor
	Leaf->SetRelativeLocation(FVector(Width / 2.f, Swing * Thick / 2.f, Height / 2.f));
	Leaf->SetRelativeScale3D(FVector(Width, Thick, Height) / 100.f);   // the engine's cube is 1 m
	Place();
}

void AWTCDoor::Tell(bool bOpen, bool bNote)
{
	// v2.20.7 (the user: "hose cabinet valves make no noises"): a valve that is no part of the plant squeals as the plant's do (AWTCPlant::Clack)
	if (IsValve() && PlantId.IsNone() && bOpen != IsOpening() && GetWorld() && GetWorld()->IsGameWorld() && GetWorld()->GetTimeSeconds() > 1.0)
	{
		static int32 Next = 0; const int32 N = 1 + ++Next % 3;
		if (USoundWave* W = LoadObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/S_Act_Valve_%d.S_Act_Valve_%d"), N, N)))
			UGameplayStatics::PlaySoundAtLocation(this, W, Movers.IsEmpty() || Movers[0].At.IsEmpty() ? GetActorLocation() : Movers[0].At[0], 0.5f, FMath::FRandRange(0.9f, 1.1f), 0.f, NearFade());
	}
	for (AWTCDoor* D : { this, Mate.Get() })
	{
		if (!D) continue;
		D->Target = bOpen ? (D->bOnly ? 0.88f : 1.f) : 0.f; D->Held = 0.f; D->bShutting = false;
		if (bOpen && D->Open == 0.f) { D->bPushed = D->Movers.ContainsByPredicate([](const FWTCDoorMover& M) { return M.Roll != 0.f; }) || D->FromBarSide(); if (D == this) Sound(false); }
		D->SetActorTickEnabled(true);
		if (bNote) D->Note();
	}
}

AWTCDoor* AWTCDoor::KeyLeaf() { return !LockOut.IsZero() ? this : Mate && !Mate->LockOut.IsZero() ? Mate.Get() : nullptr; }

void AWTCDoor::LockNow(FVector& At, FVector& Out) const
{
	At = LockAt; Out = LockOut;
	if (Movers.IsEmpty() || Movers[0].At.Num() < 2 || Movers[0].Yaw.Num() != Movers[0].At.Num()) return;
	const FWTCDoorMover& M = Movers[0];
	const int32 N = M.At.Num() - 1, K = FMath::Min(FMath::FloorToInt32(Open * N), N - 1);
	const FRotator R(0.f, FMath::Lerp(M.Yaw[K], M.Yaw[K + 1], Open * N - K) - M.Yaw[0], 0.f);
	At = FMath::Lerp(M.At[K], M.At[K + 1], static_cast<double>(Open * N - K)) + R.RotateVector(LockAt - M.At[0]);
	Out = R.RotateVector(LockOut);
}

bool AWTCDoor::IsPressed() const
{
	for (const TCHAR* K : { TEXT("switch"), TEXT("start"), TEXT("stop"), TEXT("key"), TEXT("ack"), TEXT("silence"), TEXT("reset"), TEXT("breaker"), TEXT("trip") }) if (PlantKind == K) return true;
	return PlantKind == TEXT("station") && !PlantId.ToString().Contains(TEXT("PULL"));
}

FVector AWTCDoor::HandAt(const FVector& P) const
{
	const AWTCDoor* K = IsValve() ? nullptr : const_cast<AWTCDoor*>(this)->KeyLeaf(); if (!K) return P;
	FVector At, Out; K->LockNow(At, Out); return FVector::Dist(At, P) < 5.0 * 30.48 ? At : P;
}

bool AWTCDoor::OnLock(const FVector& P) const
{
	const AWTCDoor* K = KeyLeaf();
	if (!K) return false;
	FVector At, Out; K->LockNow(At, Out);
	if (FVector::Dist(At, P) < ON_LOCK) return true;
	if (K->LockBack.IsZero()) return false;
	// (v2.20.6: the other face's: carried as the cylinder is)
	const double Turn = FMath::RadiansToDegrees(FMath::Atan2(K->LockOut.X * Out.Y - K->LockOut.Y * Out.X, K->LockOut.X * Out.X + K->LockOut.Y * Out.Y));
	return FVector::Dist(At + FRotator(0.f, Turn, 0.f).RotateVector(K->LockBack - K->LockAt), P) < ON_LOCK;
}

bool AWTCDoor::ByHand(const FVector& From) const
{
	const AWTCDoor* K = KeyLeaf(); if (!K) return false;
	FVector At, Out; K->LockNow(At, Out); const double Side = FVector::DotProduct(From - At, Out);
	if (K->bLatch) return Side > 0.0;
	return Side < 0.0 && !K->LockBack.IsZero() && K->Movers.ContainsByPredicate([](const FWTCDoorMover& M) { return M.Key != 0.f; });   // (a second cylinder has no piece that turns)
}

bool AWTCDoor::LockWorks(const FVector& From) const
{
	const AWTCDoor* K = KeyLeaf(); return K && (!K->bLatch || (K->Open == 0.f && ByHand(From)));
}

bool AWTCDoor::IsLockedShut() const
{
	const AWTCDoor* K = KeyLeaf();
	return K && K->bKeyed && Open == 0.f;
}

bool AWTCDoor::IsLockedTo(const FVector& From) const
{
	if (!IsLockedShut()) return false;
	const AWTCDoor* K = KeyLeaf();
	return !(K->bBar && FVector::DotProduct(From - K->LockAt, K->LockOut) < 0.0);
}

void AWTCDoor::SetKeyed(bool bOn, bool bNote)
{
	if (LockOut.IsZero() || bKeyed == bOn) return;
	bKeyed = bOn; SetActorTickEnabled(true);   // (v2.20.7: the thumbturn goes with the bolt)
	// v2.19.1 (the user: "standard door locks lack lock sound effect"): the key's turn and the bolt, drawn back a little higher than thrown
	if (GetWorld() && GetWorld()->IsGameWorld() && GetWorld()->GetTimeSeconds() > 1.0)
		if (USoundWave* W = LoadObject<USoundWave>(nullptr, TEXT("/Game/Audio/S_Act_Lock.S_Act_Lock"))) { FVector At, Out; LockNow(At, Out); UGameplayStatics::PlaySoundAtLocation(this, W, At, 0.6f, bOn ? 1.f : 1.1f, 0.f, NearFade()); }
	if (bNote && Index >= 0) if (AWTCGameState* G = GetWorld()->GetGameState<AWTCGameState>()) G->NoteLock(this);
}

bool AWTCDoor::FromBarSide() const
{
	const FWTCDoorMover* B = Movers.FindByPredicate([](const FWTCDoorMover& M) { return M.Press != 0.f && !M.Yaw.IsEmpty(); });
	if (!B) return false;
	// the bar stands off the leaf along its own frame's X, against the way it is pushed
	const FVector Out = FRotator(0.f, B->Yaw[0], 0.f).RotateVector(FVector(B->Press > 0.f ? -1.0 : 1.0, 0.0, 0.0));
	const AWTCCharacter* Near = nullptr; double Best = 12.0 * FT;
	for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It)
		if (const double D = FVector::Dist(It->GetActorLocation(), GetActorLocation()); D < Best) { Best = D; Near = *It; }
	return Near && FVector::DotProduct(Near->GetActorLocation() - GetActorLocation(), Out) > 0.0;
}

void AWTCDoor::Note()
{
	if (Index < 0) return;   // (the test door)
	if (AWTCGameState* G = GetWorld()->GetGameState<AWTCGameState>()) G->NoteDoor(this);
}

void AWTCDoor::Place()
{
	if (Movers.IsEmpty()) { Hinge->SetWorldRotation(FRotator(0.f, ClosedYaw + Swing * Open * 90.f, 0.f)); return; }
	if (IsValve())
	{
		// (seen from before the wheel it opens against the clock: Unreal's left-handed turn about an axis pointing at one goes with it)
		const FVector In = ValveAxis.GetSafeNormal() * (-Push * FMath::Abs(Rest - Open));   // (v2.18.2: a button goes in)
		const FQuat T(ValveAxis.GetSafeNormal(), FMath::DegreesToRadians(static_cast<double>((Rest - Open) * Turns * 360.f)));
		for (const FWTCDoorMover& M : Movers) if (!M.Cord.IsZero() && !M.At.IsEmpty() && !Movers[0].At.IsEmpty())
		{
			const FVector H = Movers[0].At[0];   // (v2.19.1: the cord's other end goes with the handset)
			for (const TObjectPtr<AWTCDoorPiece>& A : M.Pieces) if (A) PutCord(A, M.At[0], M.At[0], M.Cord, H + In + T.RotateVector(M.Cord - H));
		}
		for (const FWTCDoorMover& M : Movers) if (!M.SnapAxis.IsZero() && !M.At.IsEmpty() && !M.Yaw.IsEmpty())   // (v2.21.10: the glass rod)
		{
			const float X = FMath::Max(0.f, (FMath::Abs(Rest - Open) - M.SnapFrom) / (1.f - M.SnapFrom));
			const FQuat S(M.SnapAxis.GetSafeNormal(), FMath::DegreesToRadians(static_cast<double>(-X * M.SnapTurns * 360.f)));
			for (const TObjectPtr<AWTCDoorPiece>& A : M.Pieces) if (A) A->SetActorLocationAndRotation(M.At[0] + M.SnapDrop * X, S * FQuat(FRotator(0.f, M.Yaw[0], 0.f)));
		}
		for (const FWTCDoorMover& M : Movers) if (M.Cord.IsZero() && M.SnapAxis.IsZero() && !M.At.IsEmpty() && !M.Yaw.IsEmpty())
			for (const TObjectPtr<AWTCDoorPiece>& A : M.Pieces) if (A) A->SetActorLocationAndRotation(M.At[0] + In, T * FQuat(FRotator(0.f, M.Yaw[0], 0.f)));
		return;
	}
	for (const FWTCDoorMover& M : Movers)
	{
		const int32 N = FMath::Min(M.At.Num(), M.Yaw.Num()) - 1;
		if (N < 1) continue;
		const float X = (M.bCar ? bOnly : bCab) ? 0.f : FMath::Clamp(Open, 0.f, 1.f) * N;
		const int32 K = FMath::Min(FMath::FloorToInt32(X), N - 1);
		const FVector P = FMath::Lerp(M.At[K], M.At[K + 1], static_cast<double>(X - K)) + FVector(0.0, 0.0, M.bCar ? CarShift : 0.0) + (M.Slide.IsZero() ? FVector::ZeroVector : FRotator(0.f, FMath::Lerp(M.Yaw[K], M.Yaw[K + 1], X - K) - M.Yaw[0], 0.f).RotateVector(M.Slide * FMath::SmoothStep(0.f, 1.f, Thrown)));
		const FRotator R(M.Press * FMath::SmoothStep(0.f, 1.f, Pressed), FMath::Lerp(M.Yaw[K], M.Yaw[K + 1], X - K), M.Roll * FMath::SmoothStep(0.f, 1.f, Pressed) - M.Key * FMath::SmoothStep(0.f, 1.f, Thrown));
		for (const TObjectPtr<AWTCDoorPiece>& A : M.Pieces) if (A) A->SetActorLocationAndRotation(P, R);
	}
}

void AWTCDoor::PutCord(AWTCDoorPiece* P, const FVector& O, const FVector& A, const FVector& B0, const FVector& B)
{
	const FVector C0 = B0 - A, C = B - A;
	if (C0.IsNearlyZero() || C.IsNearlyZero()) return;
	const FQuat Q = FRotationMatrix::MakeFromXZ(C, FVector::UpVector).ToQuat() * FRotationMatrix::MakeFromXZ(C0, FVector::UpVector).ToQuat().Inverse();
	FVector S(1.0); S[FMath::Abs(C0.X) > FMath::Abs(C0.Y) ? 0 : 1] = C.Size() / C0.Size();
	P->SetActorScale3D(S); P->SetActorLocationAndRotation(A + Q.RotateVector(S * (O - A)), Q);
}

bool AWTCDoor::InWay() const
{
	for (const AWTCDoor* D : { this, static_cast<const AWTCDoor*>(Mate.Get()) })
	{
		if (!D) continue;
		const FVector H = D->GetActorLocation();
		for (TActorIterator<AWTCCharacter> It(GetWorld()); It; ++It)
		{
			const FVector P = It->GetActorLocation();
			if (FVector::Dist2D(P, H) < D->Reach + FT && P.Z > H.Z - 7.f * FT && P.Z < H.Z + 10.f * FT) return true;
		}
	}
	return false;
}

void AWTCDoor::Tick(float Dt)
{
	Super::Tick(Dt);
	if (const float To = bKeyed ? 1.f : 0.f; Thrown != To) { Thrown = FMath::Clamp(Thrown + (To > Thrown ? Dt : -Dt) / TURN, 0.f, 1.f); Place(); if (Open == Target && Pressed == 0.f && !(Closer && Target > 0.5f)) { if (Thrown == To) SetActorTickEnabled(false); return; } }
	if (bHold) return;
	// the crossbar first, then the leaf (v2.15.17); it stays in until the leaf stands open (v2.15.23, the user: "the panic bar needs to stay down as long as the door is swinging open")
	// (v2.19.0: a lever is let go once the latch is out of its strike)
	const bool bLever = Movers.ContainsByPredicate([](const FWTCDoorMover& M) { return M.Roll != 0.f; });
	const float Want = bPushed && Target > 0.5f && Open < (bLever ? 0.35f : 1.f) ? 1.f : 0.f;
	if (Pressed != Want)
	{
		Pressed = FMath::Clamp(Pressed + (Want > Pressed ? Dt / PUSH : -Dt / LET), 0.f, 1.f);
		if (FMath::Abs(Pressed - Want) < 1.e-4f) Pressed = Want;
		Place();
		if (Open == 0.f && Target > 0.5f && Pressed < Want) return;
		if (Open == Target && (Target < 0.5f || !Closer)) return;
	}
	if (Open == Target)
	{
		// standing open: its closer (in a visitor's game the host's)
		if (Target < 0.5f || !Closer || GetNetMode() == NM_Client) { SetActorTickEnabled(false); return; }
		Held += Dt;
		if (Held < SHUTS_AFTER || (!IsValve() && InWay())) return;   // (v2.21.9: a flush valve has no doorway: it comes back whoever stands before it)
		Target = 0.f; Held = 0.f; bShutting = true;
		Note();
	}
	if (bShutting && !IsValve() && InWay()) return;
	Open += FMath::Sign(Target - Open) * FMath::Min(FMath::Abs(Target - Open), Dt * (IsValve() ? (FMath::Abs(Turns) < 1.f ? HANDLE : IsTap() ? 1.25f : WHEEL) : Rate));
	if (Open == Target) { bShutting = false; if (Open == 0.f) Sound(true); }
	Place();
}
