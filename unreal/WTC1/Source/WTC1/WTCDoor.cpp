#include "WTCDoor.h"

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
	constexpr float PACE = 0.9f;         // of the swing a second (the viewer's)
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
	for (AWTCDoor* D : { this, Mate.Get() })
	{
		if (!D) continue;
		D->Target = bOpen ? 1.f : 0.f; D->Held = 0.f; D->bShutting = false;
		D->SetActorTickEnabled(true);
		if (bNote) D->Note();
	}
}

void AWTCDoor::Note()
{
	if (Index < 0) return;   // (the test door)
	if (AWTCGameState* G = GetWorld()->GetGameState<AWTCGameState>()) G->NoteDoor(this);
}

void AWTCDoor::Place()
{
	if (Movers.IsEmpty()) { Hinge->SetWorldRotation(FRotator(0.f, ClosedYaw + Swing * Open * 90.f, 0.f)); return; }
	for (const FWTCDoorMover& M : Movers)
	{
		const int32 N = FMath::Min(M.At.Num(), M.Yaw.Num()) - 1;
		if (N < 1) continue;
		const float X = FMath::Clamp(Open, 0.f, 1.f) * N;
		const int32 K = FMath::Min(FMath::FloorToInt32(X), N - 1);
		const FVector P = FMath::Lerp(M.At[K], M.At[K + 1], static_cast<double>(X - K));
		const FRotator R(0.f, FMath::Lerp(M.Yaw[K], M.Yaw[K + 1], X - K), 0.f);
		for (const TObjectPtr<AWTCDoorPiece>& A : M.Pieces) if (A) A->SetActorLocationAndRotation(P, R);
	}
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
	if (Open == Target)
	{
		// standing open: its closer (in a visitor's game the host's)
		if (Target < 0.5f || !Closer || GetNetMode() == NM_Client) { SetActorTickEnabled(false); return; }
		Held += Dt;
		if (Held < SHUTS_AFTER || InWay()) return;
		Target = 0.f; Held = 0.f; bShutting = true;
		Note();
	}
	if (bShutting && InWay()) return;
	Open += FMath::Sign(Target - Open) * FMath::Min(FMath::Abs(Target - Open), Dt * PACE);
	if (Open == Target) bShutting = false;
	Place();
}
