#include "WTCDoor.h"

#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "UObject/ConstructorHelpers.h"

AWTCDoor::AWTCDoor()
{
	PrimaryActorTick.bCanEverTick = true;
	Hinge = CreateDefaultSubobject<USceneComponent>(TEXT("Hinge"));
	Hinge->SetMobility(EComponentMobility::Movable);
	RootComponent = Hinge;
	Leaf = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Leaf"));
	Leaf->SetupAttachment(Hinge);
	Leaf->SetMobility(EComponentMobility::Movable);
	Leaf->SetCollisionProfileName(TEXT("BlockAll"));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cube(TEXT("/Engine/BasicShapes/Cube.Cube"));
	if (Cube.Succeeded()) Leaf->SetStaticMesh(Cube.Object);
}

void AWTCDoor::Setup(FVector At, float Yaw, int32 InSwing, float Width, float Height, float Thick)
{
	Swing = InSwing >= 0 ? 1 : -1; ClosedYaw = Yaw; Open = Target = 0.f;
	SetActorLocation(At);
	// the leaf in its hinge's frame: along X from the hinge to the latch, on the side it opens to (+Swing Y), standing on the floor
	Leaf->SetRelativeLocation(FVector(Width / 2.f, Swing * Thick / 2.f, Height / 2.f));
	Leaf->SetRelativeScale3D(FVector(Width, Thick, Height) / 100.f);   // the engine's cube is 1 m
	Place();
}

void AWTCDoor::Place()
{
	Hinge->SetWorldRotation(FRotator(0.f, ClosedYaw + Swing * Open * 90.f, 0.f));
}

void AWTCDoor::Tick(float Dt)
{
	Super::Tick(Dt);
	if (Open == Target) return;
	// the viewer's 0.9 of the swing a second
	Open += FMath::Sign(Target - Open) * FMath::Min(FMath::Abs(Target - Open), Dt * 0.9f);
	Place();
}
