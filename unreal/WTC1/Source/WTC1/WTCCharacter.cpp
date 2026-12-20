#include "WTCCharacter.h"

#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerInput.h"
#include "InputCoreTypes.h"
#include "WTCPlayerController.h"
#include "WTCSettings.h"

namespace WTCBody
{
	// src/engine/player.ts, in feet and seconds
	constexpr float FT = 30.48f;                       // cm
	constexpr float R = 0.9f, HEIGHT = 5.9f, EYE = 5.4f;
	constexpr float HEIGHT_CROUCH = 3.85f, EYE_CROUCH = 3.4f, R_CROUCH = 0.75f;
	constexpr float STEP = 1.25f;                      // steps up anything this high or lower
	constexpr float RUN = 11.f, CROUCH = 2.2f, JUMP = 12.f;
	constexpr float FLY = 22.f, FLY_FAST = 90.f;       // god mode
	constexpr float LOOK = 0.0022f;                    // radians a mouse count, at sensitivity 1
	constexpr float PITCH_MAX = 88.8f;                 // degrees (the viewer's 1.55 rad)
	constexpr float HFOV_16_9 = 93.8f;                 // the viewer's 62 degrees vertical, at 16:9
}
using namespace WTCBody;

AWTCCharacter::AWTCCharacter()
{
	PrimaryActorTick.bCanEverTick = true;
	GetCapsuleComponent()->InitCapsuleSize(R * FT, HEIGHT * FT / 2.f);
	GetMesh()->SetVisibility(false);                   // no body drawn (as in the viewer)

	Eyes = CreateDefaultSubobject<UCameraComponent>(TEXT("Eyes"));
	Eyes->SetupAttachment(GetCapsuleComponent());
	Eyes->SetRelativeLocation(FVector(0.f, 0.f, (EYE - HEIGHT / 2.f) * FT));
	Eyes->bUsePawnControlRotation = true;
	Eyes->SetFieldOfView(HFOV_16_9);                   // the vertical is kept on other window shapes (Config: AspectRatio_MaintainYFOV); the setting's at BeginPlay

	bUseControllerRotationYaw = true;
	bUseControllerRotationPitch = false;
	bUseControllerRotationRoll = false;
	BaseEyeHeight = (EYE - HEIGHT / 2.f) * FT;
	CrouchedEyeHeight = (EYE_CROUCH - HEIGHT_CROUCH / 2.f) * FT;

	UCharacterMovementComponent* M = GetCharacterMovement();
	M->MaxWalkSpeed = 5.3f * FT;                       // (the setting's, each frame)
	M->MaxWalkSpeedCrouched = CROUCH * FT;
	M->JumpZVelocity = JUMP * FT;                      // 12 ft/s: a 2'-3" jump
	M->MaxStepHeight = STEP * FT;
	M->SetCrouchedHalfHeight(HEIGHT_CROUCH * FT / 2.f);
	M->GetNavAgentPropertiesRef().bCanCrouch = true;
	M->bCanWalkOffLedgesWhenCrouching = true;
	M->GravityScale = 1.f;                             // 980 cm/s2 = 32.15 ft/s2 (the viewer's 32.17)
	// the viewer's body takes its speed at once: quick to start and to stop
	M->MaxAcceleration = 4000.f;
	M->BrakingDecelerationWalking = 4000.f;
	M->GroundFriction = 12.f;
	M->AirControl = 0.35f;
	M->MaxFlySpeed = FLY * FT;
	M->BrakingDecelerationFlying = 8000.f;
}

void AWTCCharacter::BeginPlay()
{
	Super::BeginPlay();
	ApplySettings();
}

void AWTCCharacter::ApplySettings()
{
	Eyes->SetFieldOfView(UWTCSettings::HorizontalFov(UWTCSettings::Read().FieldOfView));
}

float AWTCCharacter::GetEyesFov() const
{
	return Eyes->FieldOfView;
}

void AWTCCharacter::OnStartCrouch(float HalfHeightAdjust, float ScaledHalfHeightAdjust)
{
	Super::OnStartCrouch(HalfHeightAdjust, ScaledHalfHeightAdjust);
	GetCapsuleComponent()->SetCapsuleRadius(R_CROUCH * FT);
}

void AWTCCharacter::OnEndCrouch(float HalfHeightAdjust, float ScaledHalfHeightAdjust)
{
	Super::OnEndCrouch(HalfHeightAdjust, ScaledHalfHeightAdjust);
	GetCapsuleComponent()->SetCapsuleRadius(R * FT);
}

void AWTCCharacter::SetGod(bool bOn)
{
	bGod = bOn;
	UCharacterMovementComponent* M = GetCharacterMovement();
	M->Velocity = FVector::ZeroVector;   // as the viewer: switching flight on or off stops the body where it is
	if (bGod)
	{
		if (bIsCrouched) UnCrouch();
		SetActorEnableCollision(false);
		M->SetMovementMode(MOVE_Flying);
	}
	else
	{
		SetActorEnableCollision(true);
		M->SetMovementMode(MOVE_Falling);
	}
}

void AWTCCharacter::SetEyeAt(FVector Eye, FRotator Look)
{
	if (!bGod) SetGod(true);
	const float Half = GetCapsuleComponent()->GetScaledCapsuleHalfHeight();
	EyeOverFeet = EYE * FT; BobA = 0.f;
	SetActorLocation(Eye - FVector(0.f, 0.f, EyeOverFeet - Half), false, nullptr, ETeleportType::TeleportPhysics);
	GetCharacterMovement()->Velocity = FVector::ZeroVector;
	Yaw = static_cast<float>(Look.Yaw); Pitch = FMath::Clamp(static_cast<float>(Look.Pitch), -PITCH_MAX, PITCH_MAX); bLookInit = true;
	if (AController* C = GetController()) C->SetControlRotation(FRotator(Pitch, Yaw, 0.f));
	Eyes->SetRelativeLocation(FVector(0.f, 0.f, EyeOverFeet - Half));
}

AActor* AWTCCharacter::PlaceTestBox(FVector Base, FVector Size, float BoxYaw)
{
	UStaticMesh* Cube = LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Cube.Cube"));
	UWorld* W = GetWorld();
	if (!Cube || !W) return nullptr;
	const FTransform T(FRotator(0.f, BoxYaw, 0.f), Base + FVector(0.f, 0.f, Size.Z / 2.f), Size / 100.f);
	AStaticMeshActor* A = W->SpawnActorDeferred<AStaticMeshActor>(AStaticMeshActor::StaticClass(), T, nullptr, nullptr, ESpawnActorCollisionHandlingMethod::AlwaysSpawn);
	if (!A) return nullptr;
	A->GetStaticMeshComponent()->SetMobility(EComponentMobility::Movable);
	A->GetStaticMeshComponent()->SetStaticMesh(Cube);
	A->FinishSpawning(T);
	return A;
}

void AWTCCharacter::Respawn(FVector Location, FRotator Look)
{
	if (bGod) SetGod(false);
	if (bIsCrouched) UnCrouch();
	SetActorLocation(Location, false, nullptr, ETeleportType::TeleportPhysics);
	GetCharacterMovement()->Velocity = FVector::ZeroVector;
	GetCharacterMovement()->SetMovementMode(MOVE_Falling);
	EyeOverFeet = EYE * FT; BobA = 0.f; BobPh = 0.f;
	SetLook(Look);
}

void AWTCCharacter::SetLook(FRotator Look)
{
	Yaw = static_cast<float>(FRotator::NormalizeAxis(Look.Yaw)); Pitch = FMath::Clamp(static_cast<float>(FRotator::NormalizeAxis(Look.Pitch)), -PITCH_MAX, PITCH_MAX);
	bLookInit = true;
	if (AController* C = GetController()) C->SetControlRotation(FRotator(Pitch, Yaw, 0.f));
}

void AWTCCharacter::Drive(float Forward, float Right, bool bRun, bool bJump, bool bCrouch)
{
	bDriven = true;
	DForward = FMath::Clamp(Forward, -1.f, 1.f); DRight = FMath::Clamp(Right, -1.f, 1.f);
	bDRun = bRun; bDJump = bJump; bDCrouch = bCrouch;
}

void AWTCCharacter::Tick(float Dt)
{
	Super::Tick(Dt);
	APlayerController* PC = Cast<APlayerController>(GetController());
	if (!PC) return;

	auto Pressed = [PC](const FKey& K) { return PC->WasInputKeyJustPressed(K); };

	// the keys only while walking (v2.7.7: not on the menus), the mouse only while it is held (not freed by Tab); while a script drives the
	// body, both are left out.  G flies.  (Esc is the pause menu's: WTCPlayerController.)
	const AWTCPlayerController* WPC = Cast<AWTCPlayerController>(PC);
	const bool bKeys = !bDriven && (!WPC || WPC->IsWalking());
	auto Down = [PC, bKeys](const FKey& K) { return bKeys && PC->IsInputKeyDown(K); };
	const bool bMouse = bKeys && !(WPC && WPC->IsMouseFree());
	if (bKeys && Pressed(EKeys::G)) SetGod(!bGod);

	// looking: the viewer's 0.0022 rad a count, pitch within +-88.8 degrees
	if (!bLookInit) { const FRotator C = PC->GetControlRotation(); Yaw = static_cast<float>(C.Yaw); Pitch = static_cast<float>(FRotator::NormalizeAxis(C.Pitch)); bLookInit = true; }
	// the mouse's own counts this frame (GetInputMouseDelta would bring the project's axis sensitivity, a scaling by the field of view and smoothing)
	const float Dx = (PC->PlayerInput && bMouse) ? PC->PlayerInput->GetRawKeyValue(EKeys::MouseX) : 0.f;
	const float Dy = (PC->PlayerInput && bMouse) ? PC->PlayerInput->GetRawKeyValue(EKeys::MouseY) : 0.f;
	const UWTCSettings& S = UWTCSettings::Read();
	const float K = FMath::RadiansToDegrees(LOOK) * S.MouseSensitivity;
	Yaw = static_cast<float>(FRotator::NormalizeAxis(static_cast<double>(Yaw + Dx * K)));
	Pitch = FMath::Clamp(Pitch + (S.bInvertLook ? -1.f : 1.f) * Dy * K, -PITCH_MAX, PITCH_MAX);
	PC->SetControlRotation(FRotator(Pitch, Yaw, 0.f));

	// moving: W A S D (or the arrows) along the view's heading; Shift runs, Space jumps (up when flying), Ctrl or C crouches (down when flying)
	const bool bCtrl = bDriven ? bDCrouch : (Down(EKeys::LeftControl) || Down(EKeys::RightControl) || Down(EKeys::C));
	const bool bSpace = bDriven ? bDJump : Down(EKeys::SpaceBar);
	const bool bShift = bDriven ? bDRun : (Down(EKeys::LeftShift) || Down(EKeys::RightShift));
	const float F = bDriven ? DForward : (Down(EKeys::W) || Down(EKeys::Up) ? 1.f : 0.f) - (Down(EKeys::S) || Down(EKeys::Down) ? 1.f : 0.f);
	const float Rt = bDriven ? DRight : (Down(EKeys::D) || Down(EKeys::Right) ? 1.f : 0.f) - (Down(EKeys::A) || Down(EKeys::Left) ? 1.f : 0.f);
	const FRotationMatrix Heading(FRotator(0.f, Yaw, 0.f));
	FVector In = Heading.GetUnitAxis(EAxis::X) * F + Heading.GetUnitAxis(EAxis::Y) * Rt;
	if (In.SizeSquared() > 1.f) In.Normalize();
	UCharacterMovementComponent* M = GetCharacterMovement();
	const float Walk = FMath::Clamp(S.WalkSpeed, 2.3f, 8.8f);
	if (bGod)
	{
		// flying: Space up, Ctrl or C down
		const float Up = (bSpace ? 1.f : 0.f) - (bCtrl ? 1.f : 0.f);
		M->MaxFlySpeed = (bShift ? FLY_FAST : FLY) * FT;
		AddMovementInput(In + FVector(0.f, 0.f, Up));
	}
	else
	{
		// Ctrl or C crouches; under anything lower than standing height the body stays crouched (Unreal stands only where there is room)
		if (bCtrl && !bIsCrouched) Crouch();
		else if (!bCtrl && bIsCrouched) UnCrouch();
		M->MaxWalkSpeed = (bShift ? RUN : Walk) * FT;
		if (bSpace) Jump(); else StopJumping();
		AddMovementInput(In);
	}

	// the eyes: 5.4 ft over the feet (3.4 crouched), eased as the body crouches and stands; and the walk's bob, as the viewer's (v2.1.16):
	// the head rises once a step (about 2 1/2 ft) and sways once a stride; at 100%, 0.08 ft up and down and 0.04 ft aside
	const float Half = GetCapsuleComponent()->GetScaledCapsuleHalfHeight();
	const float Target = ((bIsCrouched && !bGod) ? EYE_CROUCH : EYE) * FT;
	EyeOverFeet = EyeOverFeet <= 0.f ? Target : FMath::FInterpTo(EyeOverFeet, Target, Dt, 10.f);
	const FVector V = GetVelocity();
	const float Vg = static_cast<float>(FVector(V.X, V.Y, 0.0).Size()) / FT;
	BobA += ((M->IsMovingOnGround() && !bGod ? FMath::Min(1.3f, Vg / Walk) : 0.f) - BobA) * FMath::Min(1.f, Dt * 8.f);
	BobPh = FMath::Fmod(BobPh + Vg * Dt * (UE_PI / 2.5f), 2.f * UE_PI);
	const float I = bGod ? 0.f : S.ViewBob * BobA;
	const float By = -0.08f * I * (0.5f - 0.5f * FMath::Cos(2.f * BobPh)), Bx = 0.04f * I * FMath::Sin(BobPh);
	// Unreal keeps a walking body 1.9 - 2.4 cm over the floor: the eyes are put over the floor itself, as the viewer's
	const float Gap = M->IsMovingOnGround() ? M->CurrentFloor.GetDistanceToFloor() : 0.f;
	Eyes->SetRelativeLocation(FVector(0.f, Bx * FT, EyeOverFeet - Half - Gap + By * FT));
}
