#include "WTCCharacter.h"

#include "WTCAudio.h"

#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/SpotLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerInput.h"
#include "GameFramework/PlayerState.h"
#include "InputCoreTypes.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Net/UnrealNetwork.h"
#include "UObject/ConstructorHelpers.h"
#include "WTCClock.h"
#include "WTCCover.h"
#include "WTCDoor.h"
#include "WTCLan.h"
#include "WTCLift.h"
#include "WTCPlayerController.h"
#include "WTCSettings.h"
#include "WTCWater.h"
#include "WTCWays.h"

namespace WTCBody
{
	// src/engine/player.ts, in feet and seconds
	constexpr float FT = 30.48f;                       // cm
	constexpr float GIRTH = 0.9f, HEIGHT = 5.9f, EYE = 5.4f;
	constexpr float HEIGHT_CROUCH = 3.85f, EYE_CROUCH = 3.4f, R_CROUCH = 0.75f;
	constexpr float STEP = 1.25f;                      // steps up anything this high or lower
	constexpr float RUN = 11.f, CROUCH = 2.2f, JUMP = 12.f;
	constexpr float FLY = 22.f, FLY_FAST = 90.f;       // god mode
	constexpr float LOOK = 0.0022f;                    // radians a mouse count, at sensitivity 1
	constexpr float PITCH_MAX = 88.8f;                 // degrees (the viewer's 1.55 rad)
	constexpr float HFOV_16_9 = 93.8f;                 // the viewer's 62 degrees vertical, at 16:9
	constexpr float CLIMB = 5.2f, CLIMB_FAST = 8.5f;   // v2.7.10: up and down a ladder (Shift the faster)
	constexpr float REACH = 4.5f;                      // a ladder is taken from this near (level, to its rungs)
	constexpr float POLE_REACH = 15.f;                 // v2.17.3: a smoke detector is tried with the magnet on its pole
	constexpr float DOOR_REACH = 7.f;                   // a door is used from this near (along the view)
}
using namespace WTCBody;

AWTCCharacter::AWTCCharacter()
{
	PrimaryActorTick.bCanEverTick = true;
	GetCapsuleComponent()->InitCapsuleSize(GIRTH * FT, HEIGHT * FT / 2.f);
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

	// v2.14.10: a good flashlight of 2001, with a filament's warm light: a bright middle some 10 degrees wide and a dim ring round it (ASSUMED: 2,500 candela)
	Torch = CreateDefaultSubobject<USpotLightComponent>(TEXT("Torch"));
	Torch->SetupAttachment(GetCapsuleComponent());
	Torch->SetUsingAbsoluteRotation(true);
	Torch->SetIntensityUnits(ELightUnits::Candelas);
	Torch->SetIntensity(2500.f);
	Torch->SetInnerConeAngle(4.f);
	Torch->SetOuterConeAngle(20.f);
	Torch->SetAttenuationRadius(6000.f);
	Torch->SetSourceRadius(2.f);
	Torch->bUseTemperature = true;
	Torch->SetTemperature(3200.f);
	Torch->SetVisibility(false);

	// v2.14.11: other players pass through one another (nobody is shut in by a friend in a doorway), and one more may always come in at the start
	GetCapsuleComponent()->SetCollisionResponseToChannel(ECC_Pawn, ECR_Ignore);
	SpawnCollisionHandlingMethod = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	bAlwaysRelevant = true;
	static ConstructorHelpers::FObjectFinder<UStaticMesh> R0(TEXT("/Engine/BasicShapes/Cylinder.Cylinder")), B0(TEXT("/Engine/BasicShapes/Sphere.Sphere"));
	static ConstructorHelpers::FObjectFinder<UMaterialInterface> C0(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
	Round = R0.Object; Ball = B0.Object; Cloth = C0.Object;
	CrouchedEyeHeight = (EYE_CROUCH - HEIGHT_CROUCH / 2.f) * FT;

	UCharacterMovementComponent* M = GetCharacterMovement();
	M->MaxWalkSpeed = 5.3f * FT;                       // (the setting's, each frame)
	M->MaxWalkSpeedCrouched = CROUCH * FT;
	M->JumpZVelocity = JUMP * FT;                      // 12 ft/s: a 2'-3" jump
	M->MaxStepHeight = STEP * FT;
	M->SetCrouchedHalfHeight(HEIGHT_CROUCH * FT / 2.f);
	// v2.7.13: the body stands on an edge only with its middle within 0.4 ft of it (Unreal lets it hang by its rim, 0.9 ft out: it walked across a
	// trench 1'-11" clear as if the cover were on), and a floor lower than a step does not hold it there
	M->PerchRadiusThreshold = (GIRTH - 0.4f) * FT;
	M->PerchAdditionalHeight = 0.f;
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
	// v2.14.11: a visitor's body is where its own game says (ladders, steep stairs, flying and the settings' pace are that game's)
	M->bIgnoreClientMovementErrorChecksAndCorrection = true;
	M->bServerAcceptClientAuthoritativePosition = true;
}

void AWTCCharacter::BeginPlay()
{
	Super::BeginPlay();
	ApplySettings();
	// v2.7.10: the ladders and steep stairs (unreal/scripts/build_ways.py)
	for (TActorIterator<AWTCWays> It(GetWorld()); It; ++It) { Ways = *It; break; }
	if (!Ways) UE_LOG(LogTemp, Warning, TEXT("WTC: no ladders or steep stairs in the map (python unreal/run.py ways)"));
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
	GetCapsuleComponent()->SetCapsuleRadius(GIRTH * FT);
}

void AWTCCharacter::SetGod(bool bOn)
{
	ForgetHolds();   // the viewer's: G lets go of a ladder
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
	ForgetHolds();
	const float Half = GetCapsuleComponent()->GetScaledCapsuleHalfHeight();
	EyeOverFeet = EYE * FT; BobA = 0.f;
	SetActorLocation(Eye - FVector(0.f, 0.f, EyeOverFeet - Half), false, nullptr, ETeleportType::TeleportPhysics);
	GetCharacterMovement()->Velocity = FVector::ZeroVector;
	Yaw = static_cast<float>(Look.Yaw); Pitch = FMath::Clamp(static_cast<float>(Look.Pitch), -PITCH_MAX, PITCH_MAX); bLookInit = true;
	if (AController* C = GetController()) C->SetControlRotation(FRotator(Pitch, Yaw, 0.f));
	Eyes->SetRelativeLocation(FVector(0.f, 0.f, EyeOverFeet - Half));
	if (UWTCClock* K = GetWorld()->GetSubsystem<UWTCClock>()) { K->bHold = true; K->EyeAtOnce(); }   // v2.14.10: a script's view: the day stands still, the eye is there at once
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
	ForgetHolds();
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
	if (UWTCClock* K = GetWorld()->GetSubsystem<UWTCClock>()) K->bHold = true;
	bDriven = true;
	DForward = FMath::Clamp(Forward, -1.f, 1.f); DRight = FMath::Clamp(Right, -1.f, 1.f);
	bDRun = bRun; bDJump = bJump; bDCrouch = bCrouch;
}

void AWTCCharacter::Tick(float Dt)
{
	Super::Tick(Dt);
	if (!IsLocallyControlled()) { if (GetNetMode() != NM_Standalone) TickFigure(Dt); return; }   // v2.14.11: another player's body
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
	if (bKeys && Pressed(EKeys::F)) SetTorch(!bTorch);   // v2.14.10
	// v2.7.10: E uses what is in reach (a click too, but a click does not let go of a ladder)
	if (bKeys && Pressed(EKeys::E)) UseAs(true);
	else if (bMouse && Pressed(EKeys::LeftMouseButton)) UseAs(false);
	// v2.16.0: an elevator's button is held as long as the key or the mouse is
	if (HeldLift && !bDriven && !Down(EKeys::E) && !Down(EKeys::LeftMouseButton)) { if (GetNetMode() == NM_Client) ServerLift(HeldLift, NAME_None); else HeldLift->Release(); HeldLift = nullptr; }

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
	else if (LadderIdx >= 0 || Mv.IsSet())
	{
		// on a ladder: W up, S down (Shift faster); Space drops
		TickLadder(Dt, F, bShift, bSpace && !bSpaceWas);
	}
	else
	{
		// Ctrl or C crouches; under anything lower than standing height the body stays crouched (Unreal stands only where there is room)
		if (bCtrl && !bIsCrouched) Crouch();
		else if (!bCtrl && bIsCrouched) UnCrouch();
		M->MaxWalkSpeed = (bShift ? RUN : Walk) * FT;
		const float Speed = bIsCrouched ? CROUCH : bShift ? RUN : Walk;
		// on a steep stair the body is moved along its nosing line; elsewhere Unreal walks it
		if (!TickClimb(Dt, In, Speed))
		{
			// (v2.17.1: wedged between a pipe and a trench's side the body neither falls nor stands: after a quarter second a jump is let from there all the same)
			const FVector Here = GetActorLocation(); Wedged = GetCharacterMovement()->IsFalling() && FVector::DistSquared(Here, WedgedAt) < FMath::Square(3.0 * Dt) ? Wedged + Dt : 0.f; WedgedAt = Here;
			if (bSpace && Wedged > 0.25f) { LaunchCharacter(FVector(0.0, 0.0, JUMP * FT), false, true); Wedged = 0.f; }
			if (bSpace) Jump(); else StopJumping();
			AddMovementInput(In);
		}
	}
	bSpaceWas = bSpace;
	Steps(Dt);
	// what E does here (the viewer's line under the middle of the view)
	if (bGod) Hint.Reset();
	else if (LadderIdx >= 0)
	{
		const AWTCDoor* D = Mv.IsSet() ? nullptr : DoorInView();
		Hint = !D || !D->Locked.IsEmpty() ? TEXT("W up   \u00B7   S down   \u00B7   E let go") : D->IsOpening() ? TEXT("W up   \u00B7   S down   \u00B7   E close the door") : TEXT("W up   \u00B7   S down   \u00B7   E open the door");
	}
	else if (!Mv.IsSet() && LadderInReach() >= 0) Hint = TEXT("E   climb the ladder");
	else if (AWTCLift* Elevator = nullptr; const FWTCLiftControl* Knob = LiftInView(Elevator)) Hint = TEXT("E   ") + Elevator->HintOf(*Knob);
	else if (const AWTCDoor* Lock = LockInView()) Hint = Lock->IsKeyed() ? TEXT("E   unlock the door") : TEXT("E   lock the door");
	else if (const AWTCDoor* D = DoorInView()) Hint = D->IsValve() ? D->Hint() : D->IsLockedTo(GetActorLocation()) ? FString(TEXT("locked")) : !D->Locked.IsEmpty() ? TEXT("locked: ") + D->Locked : D->IsOpening() ? TEXT("E   close the door") : TEXT("E   open the door");
	else if (const int32 Head = HeadInView(); Head >= 0) Hint = AWTCWater::Of(GetWorld())->HintOf(Head);
	else if (const AWTCCover* C = CoverInView())
	{
		switch (C->Ask(this, Feet(), GetCapsuleComponent()->GetScaledCapsuleRadius(), false))
		{
		case EWTCCoverUse::Ready: Hint = C->IsAside() ? TEXT("E   put the cover back") : TEXT("E   lift the cover aside"); break;
		case EWTCCoverUse::StoodOn: Hint = TEXT("step off the cover to lift it"); break;
		case EWTCCoverUse::InTheWay: Hint = TEXT("step out of the trench to put the cover back"); break;
		case EWTCCoverUse::NoRoom: Hint = TEXT("no clear floor beside it for the cover"); break;
		default: Hint.Reset(); break;
		}
	}
	else Hint.Reset();

	// the eyes: 5.4 ft over the feet (3.4 crouched), eased as the body crouches and stands; and the walk's bob, as the viewer's (v2.1.16):
	// the head rises once a step (about 2 1/2 ft) and sways once a stride; at 100%, 0.08 ft up and down and 0.04 ft aside
	const float Half = GetCapsuleComponent()->GetScaledCapsuleHalfHeight();
	const float Target = ((bIsCrouched && !bGod) ? EYE_CROUCH : EYE) * FT;
	EyeOverFeet = EyeOverFeet <= 0.f ? Target : FMath::FInterpTo(EyeOverFeet, Target, Dt, 10.f);
	const FVector V = GetVelocity();
	const float Vg = static_cast<float>(FVector(V.X, V.Y, 0.0).Size()) / FT;
	BobA += (((M->IsMovingOnGround() || ClimbIdx >= 0) && !bGod ? FMath::Min(1.3f, Vg / Walk) : 0.f) - BobA) * FMath::Min(1.f, Dt * 8.f);
	BobPh = FMath::Fmod(BobPh + Vg * Dt * (UE_PI / 2.5f), 2.f * UE_PI);
	const float I = bGod ? 0.f : S.ViewBob * BobA;
	const float By = -0.08f * I * (0.5f - 0.5f * FMath::Cos(2.f * BobPh)), Bx = 0.04f * I * FMath::Sin(BobPh);
	// Unreal keeps a walking body 1.9 - 2.4 cm over the floor: the eyes are put over the floor itself, as the viewer's
	const float Gap = M->IsMovingOnGround() ? M->CurrentFloor.GetDistanceToFloor() : 0.f;
	Eyes->SetRelativeLocation(FVector(0.f, Bx * FT, EyeOverFeet - Half - Gap + By * FT));
	if (bTorch) HoldTorch(Dt, Eyes->GetComponentLocation(), FRotator(Pitch, Yaw, 0.f));
}

// ------------------------------------------------------------------------------------------------ v2.14.10: the flashlight; v2.14.11: the others

void AWTCCharacter::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
	Super::GetLifetimeReplicatedProps(OutLifetimeProps);
	DOREPLIFETIME_CONDITION(AWTCCharacter, bTorch, COND_SkipOwner);
}

void AWTCCharacter::SetTorch(bool bOn)
{
	bTorch = bOn;
	OnRep_Torch();
	if (GetNetMode() == NM_Client) ServerTorch(bOn);
}

void AWTCCharacter::ServerTorch_Implementation(bool bOn) { bTorch = bOn; OnRep_Torch(); }

void AWTCCharacter::OnRep_Torch()
{
	if (bTorch) HoldTorch(0.f, GetPawnViewLocation(), GetBaseAimRotation());   // (up where the view is, not swinging round to it)
	Torch->SetVisibility(bTorch);
}

void AWTCCharacter::HoldTorch(float Dt, const FVector& Eye, const FRotator& Look)
{
	const FRotator Turned = Dt > 0.f ? FMath::RInterpTo(Torch->GetComponentRotation(), Look, Dt, 16.f) : Look;
	const FRotationMatrix M(FRotator(0.f, Look.Yaw, 0.f));
	// in the right hand, 0.7 ft aside and 0.9 ft under the eyes
	Torch->SetWorldLocationAndRotation(Eye + M.GetUnitAxis(EAxis::Y) * (0.7f * FT) + M.GetUnitAxis(EAxis::X) * (0.5f * FT) - FVector(0.f, 0.f, 0.9f * FT), Turned);
}

void AWTCCharacter::ServerDoor_Implementation(AWTCDoor* Door) { if (Door && !Door->IsLockedTo(GetActorLocation())) Door->Toggle(Door->IsLockedShut()); }
void AWTCCharacter::ServerLift_Implementation(AWTCLift* Lift, FName Id) { if (Lift) { if (Id.IsNone()) Lift->Release(); else Lift->Press(Id); } }
void AWTCCharacter::ServerLock_Implementation(AWTCDoor* Door, bool bOn) { if (Door) Door->SetKeyed(bOn); }

void AWTCCharacter::ServerCover_Implementation(AWTCCover* Cover, FVector_NetQuantize10 AtFeet, bool bFlying)
{
	if (!Cover || !Cover->Use(this, AtFeet, GetCapsuleComponent()->GetScaledCapsuleRadius(), bFlying)) return;
	if (AWTCGameState* G = GetWorld()->GetGameState<AWTCGameState>()) G->NoteCover(Cover);
}

void AWTCCharacter::MakeFigure()
{
	Figure = NewObject<USceneComponent>(this);
	Figure->SetupAttachment(GetCapsuleComponent());
	Figure->RegisterComponent();
	// a shirt each, by the order they came in
	static const FLinearColor SHIRT[] = { FLinearColor(0.035f, 0.07f, 0.16f), FLinearColor(0.17f, 0.035f, 0.025f), FLinearColor(0.045f, 0.1f, 0.05f), FLinearColor(0.09f, 0.05f, 0.13f), FLinearColor(0.2f, 0.14f, 0.05f) };
	const int32 Who = GetPlayerState() ? GetPlayerState()->GetPlayerId() : 0;
	const FLinearColor Shirt = SHIRT[FMath::Abs(Who) % UE_ARRAY_COUNT(SHIRT)], Skin(0.42f, 0.24f, 0.16f), Trousers(0.012f, 0.014f, 0.024f), Shoes(0.005f, 0.005f, 0.005f), Hair(0.012f, 0.007f, 0.004f);
	auto Part = [this](USceneComponent* On, UStaticMesh* Shape, const FVector& At, const FVector& Size, const FLinearColor& Colour)
	{
		UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this);
		C->SetupAttachment(On);
		C->SetStaticMesh(Shape);
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		C->SetRelativeLocation(At); C->SetRelativeScale3D(Size / 100.f);   // (the engine's shapes are 1 m across)
		if (UMaterialInstanceDynamic* I = UMaterialInstanceDynamic::Create(Cloth, this)) { I->SetVectorParameterValue(TEXT("Color"), Colour); C->SetMaterial(0, I); }
		C->RegisterComponent();
	};
	auto Joint = [this](USceneComponent* On, const FVector& At) { USceneComponent* J = NewObject<USceneComponent>(this); J->SetupAttachment(On); J->SetRelativeLocation(At); J->RegisterComponent(); return J; };
	// cm over the floor, X forward: 5'-10"
	Part(Figure, Round, FVector(0, 0, 117), FVector(24, 40, 52), Shirt);
	Part(Figure, Ball, FVector(0, 0, 143), FVector(24, 44, 20), Shirt);
	Part(Figure, Round, FVector(0, 0, 91), FVector(24, 37, 4), Shoes);         // the belt
	Part(Figure, Ball, FVector(0, 0, 88), FVector(25, 37, 22), Trousers);
	Part(Figure, Round, FVector(0, 0, 152), FVector(11, 11, 12), Skin);
	Part(Figure, Ball, FVector(1, 0, 165), FVector(20, 16.5, 25), Skin);
	Part(Figure, Ball, FVector(-1.5, 0, 169), FVector(20.5, 17.5, 21), Hair);
	Part(Figure, Ball, FVector(11.5, 0, 163.5), FVector(4, 3, 5), Skin);       // the nose: which way it looks
	Limbs.Reset();
	for (const double S : { -1.0, 1.0 })
	{
		USceneComponent* Leg = Joint(Figure, FVector(0, S * 9.5, 86));
		Part(Leg, Round, FVector(0, 0, -40), FVector(15, 15, 80), Trousers);
		Part(Leg, Ball, FVector(5, 0, -82), FVector(29, 10.5, 10), Shoes);
		Limbs.Add(Leg);
	}
	for (const double S : { -1.0, 1.0 })
	{
		USceneComponent* Arm = Joint(Figure, FVector(0, S * 24.5, 143));
		Arm->SetRelativeRotation(FRotator(0.0, 0.0, -S * 5.0));
		Part(Arm, Ball, FVector(0, 0, 0), FVector(13, 13, 13), Shirt);
		Part(Arm, Round, FVector(0, 0, -29), FVector(10, 10, 58), Shirt);
		Part(Arm, Ball, FVector(0, 0, -63), FVector(9, 6, 15), Skin);
		Limbs.Add(Arm);
	}
}

void AWTCCharacter::TickFigure(float Dt)
{
	if (!Figure) MakeFigure();
	const float Half = GetCapsuleComponent()->GetScaledCapsuleHalfHeight();
	const FVector V = GetVelocity();
	const float Vg = static_cast<float>(FVector(V.X, V.Y, 0.0).Size()) / FT, Vz = static_cast<float>(FMath::Abs(V.Z)) / FT;
	const bool bLadder = GetCharacterMovement()->MovementMode == MOVE_Custom && Vz > Vg;
	// a stride in 5 ft (up a ladder, two rungs)
	Stride = FMath::Fmod(Stride + (bLadder ? Vz * 1.5f : Vg) * Dt * (2.f * UE_PI / 5.f), 2.f * UE_PI);
	Swing = FMath::FInterpTo(Swing, FMath::Clamp((bLadder ? Vz : Vg) / 5.3f, 0.f, 1.5f), Dt, 8.f);
	const float A = 24.f * Swing * FMath::Sin(Stride);
	Figure->SetRelativeLocation(FVector(0.f, 0.f, -Half));
	Figure->SetRelativeScale3D(FVector(1.f, 1.f, bIsCrouched ? HEIGHT_CROUCH / HEIGHT : 1.f));
	if (Limbs.Num() == 4)
	{
		Limbs[0]->SetRelativeRotation(FRotator(A, 0.f, 0.f)); Limbs[1]->SetRelativeRotation(FRotator(-A, 0.f, 0.f));
		Limbs[2]->SetRelativeRotation(FRotator(-0.8f * A, 0.f, 5.f));
		// (the right arm holds the flashlight up)
		Limbs[3]->SetRelativeRotation(FRotator(bTorch ? 70.f : 0.8f * A, 0.f, -5.f));
	}
	if (bTorch) HoldTorch(Dt, GetActorLocation() + FVector(0.f, 0.f, (bIsCrouched ? EYE_CROUCH : EYE) * FT - Half), GetBaseAimRotation());
}

// ------------------------------------------------------------------------------------------------ v2.7.10: E, ladders, steep stairs, the feet's sounds

FVector AWTCCharacter::Feet() const
{
	return GetActorLocation() - FVector(0.f, 0.f, GetCapsuleComponent()->GetScaledCapsuleHalfHeight());
}

void AWTCCharacter::SetFeet(const FVector& P)
{
	SetActorLocation(P + FVector(0.f, 0.f, GetCapsuleComponent()->GetScaledCapsuleHalfHeight()), false, nullptr, ETeleportType::None);
}

bool AWTCCharacter::LayerShown(const FString& Layer) const
{
	return UWTCSettings::Read().IsLayerShown(Layer);
}

void AWTCCharacter::ForgetHolds()
{
	LadderIdx = -1; ClimbIdx = -1; Mv.Reset();
}

bool AWTCCharacter::UseAs(bool bKeyE)
{
	// the viewer's order: a door looked at; else the ladder (E lets go of the one in hand; a click only takes hold)
	// (v2.7.13: or a trench's cover plate looked at: lifted aside, or put back)
	if (!Mv.IsSet())
	{
		// (v2.15.19: from a ladder too: F.E. 50's hoistway doors, from the pit's)
		// v2.16.0: an elevator's control
		AWTCLift* L = nullptr;
		if (const FWTCLiftControl* C = LadderIdx < 0 ? LiftInView(L) : nullptr)
		{
			if (C->Id == TEXT("climb"))
			{
				// v2.19.1 (the user: "elevator cab roof hatch non-functioning"): through it, onto the roof or down into the cab
				FVector Via, To; const FVector P = Feet();
				if (bGod || !L->WayThrough(P, Via, To)) return false;
				if (bIsCrouched) UnCrouch();
				LadderIdx = -1; ClimbIdx = -1;
				Mv = FMove{ P, To, 0.f, 1.5f, true, true, Via };
				GetCharacterMovement()->SetMovementMode(MOVE_Custom, 1); GetCharacterMovement()->Velocity = FVector::ZeroVector;
				return true;
			}
			if (GetNetMode() == NM_Client) ServerLift(L, C->Id); else L->Press(C->Id);
			if (AWTCLift::IsHeld(C->Id)) HeldLift = L;
			return true;
		}
		if (AWTCDoor* D = LadderIdx < 0 || bKeyE ? DoorInView() : nullptr)
		{
			// (v2.15.23: on its key cylinder: locked or unlocked)
			if (AWTCDoor* K = LadderIdx < 0 ? LockInView() : nullptr) { if (GetNetMode() == NM_Client) ServerLock(K, !K->IsKeyed()); else K->SetKeyed(!K->IsKeyed()); return true; }
			if (!D->Locked.IsEmpty() || D->IsLockedTo(GetActorLocation())) return false;
			if (GetNetMode() == NM_Client && D->Index >= 0) ServerDoor(D); else D->Toggle(D->IsLockedShut());   // (v2.20.8: by its bar)
			return true;
		}
		// v2.20.15: a sprinkler head
		if (const int32 Head = LadderIdx < 0 ? HeadInView() : -1; Head >= 0) { if (GetNetMode() == NM_Client) ServerHead(Head); else AWTCWater::Of(GetWorld())->Use(Head); return true; }
		// v2.14.11: a visitor asks the host to; the host tells the others
		if (AWTCCover* C = LadderIdx < 0 ? CoverInView() : nullptr; C && GetNetMode() == NM_Client)
		{
			if (C->Ask(this, Feet(), GetCapsuleComponent()->GetScaledCapsuleRadius(), bGod) == EWTCCoverUse::Ready) { ServerCover(C, Feet(), bGod); return true; }
		}
		else if (C) if (C->Use(this, Feet(), GetCapsuleComponent()->GetScaledCapsuleRadius(), bGod)) { if (AWTCGameState* G = GetWorld()->GetGameState<AWTCGameState>()) G->NoteCover(C); return true; }
	}
	if (bGod) return false;
	UCharacterMovementComponent* M = GetCharacterMovement();
	if (LadderIdx >= 0)
	{
		if (!bKeyE) return false;
		LetGo(false); M->Velocity = FVector::ZeroVector;
		return true;
	}
	const int32 I = LadderInReach();
	if (I < 0) return false;
	const FWTCLadder& L = Ways->Ladders[I];
	const FVector P = Feet();
	if (bIsCrouched) UnCrouch();
	LadderIdx = I;
	Mv = FMove{ P, FVector(L.Hang.X, L.Hang.Y, FMath::Clamp(static_cast<float>(P.Z), L.Bottom + 0.3f * FT, L.Top - 1.f * FT)), 0.f, 0.28f, false };
	M->SetMovementMode(MOVE_Custom, 1);   // moved here, not by Unreal
	M->Velocity = FVector::ZeroVector;
	return true;
}

int32 AWTCCharacter::LadderInReach() const
{
	if (bGod || LadderIdx >= 0 || Mv.IsSet() || !Ways) return -1;
	// the ladder within reach that the view is turned to (or at arm's length, whichever way it looks)
	const FVector P = Feet();
	const double Yr = FMath::DegreesToRadians(static_cast<double>(Yaw));
	const FVector2D V(FMath::Cos(Yr), FMath::Sin(Yr));
	int32 Best = -1; double Bd = REACH * FT;
	for (int32 I = 0; I < Ways->Ladders.Num(); ++I)
	{
		const FWTCLadder& L = Ways->Ladders[I];
		if (P.Z < L.Bottom - 1.5f * FT || P.Z > L.Top + 1.5f * FT || !LayerShown(L.Layer)) continue;
		const FVector2D D = L.Hang + L.Wall * (1.15 * FT) - FVector2D(P.X, P.Y);   // to the rungs
		const double Dd = D.Size();
		if (Dd < Bd && (Dd < 1.2 * FT || FVector2D::DotProduct(D, V) / FMath::Max(Dd, 1e-3) > 0.35) && LadderInSight(L)) { Bd = Dd; Best = I; }
	}
	return Best;
}

// v2.15.17: nothing between the eyes and the place where the body hangs on it (the user: a pit's ladder was offered through the pit's wall)
bool AWTCCharacter::WayOff(const FWTCLadder& L) const
{
	const float Z = L.Top + 3.2f * FT;
	FHitResult H;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCLadderOff), false, this);
	return !GetWorld()->LineTraceSingleByChannel(H, FVector(L.Hang.X, L.Hang.Y, Z), FVector(L.Head.X, L.Head.Y, Z), ECC_Visibility, Q);
}

bool AWTCCharacter::LadderInSight(const FWTCLadder& L) const
{
	if (!Eyes) return true;
	const FVector A = Eyes->GetComponentLocation();
	const FVector B(L.Hang.X, L.Hang.Y, FMath::Clamp(static_cast<float>(A.Z), L.Bottom + 3.f * FT, L.Top + 4.f * FT));
	FHitResult H;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCLadder), false, this);
	return !GetWorld()->LineTraceSingleByChannel(H, A, B, ECC_Visibility, Q);
}

AActor* AWTCCharacter::InView(FVector* At, float Reach) const
{
	const UWorld* W = GetWorld();
	if (!W || !Eyes) return nullptr;
	const FVector A = Eyes->GetComponentLocation(), B = A + Eyes->GetForwardVector() * ((Reach > 0.f ? Reach : DOOR_REACH) * FT);
	FHitResult H;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCUse), false, this);
	const bool bHit = W->LineTraceSingleByChannel(H, A, B, ECC_Visibility, Q);
	if (At) *At = bHit ? FVector(H.ImpactPoint) : B;
	return bHit ? H.GetActor() : nullptr;
}

AWTCDoor* AWTCCharacter::LockInView() const
{
	FVector At;
	const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(InView(&At));
	return P && P->Door && P->Door->OnLock(At) ? P->Door->KeyLeaf() : nullptr;
}

AWTCDoor* AWTCCharacter::DoorInView() const
{
	AActor* A = InView();
	if (const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(A)) return P->Door && !P->Door->Lift ? P->Door.Get() : nullptr;   // (v2.15.15: the leaf, or what is fixed to it)
	if (!A) if (const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(InView(nullptr, POLE_REACH)); P && P->Door && P->Door->PlantKind == TEXT("detector")) return P->Door.Get();
	// v2.18.0: a gate of wire mesh: the line of sight mostly goes through its holes; a ball of an inch and a half's does not
	const UWorld* W = GetWorld();
	if (W && Eyes)
	{
		const FVector E = Eyes->GetComponentLocation();
		FHitResult H;
		FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCGate), false, this);
		if (W->SweepSingleByChannel(H, E, E + Eyes->GetForwardVector() * (DOOR_REACH * FT), FQuat::Identity, ECC_Visibility, FCollisionShape::MakeSphere(2.4f), Q))
			if (const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(H.GetActor()); P && P->Door && P->Door->Label.Contains(TEXT("wire mesh"))) return P->Door.Get();
	}
	return Cast<AWTCDoor>(A);
}

const FWTCLiftControl* AWTCCharacter::LiftInView(AWTCLift*& Lift) const
{
	Lift = nullptr;
	if (!Eyes) return nullptr;
	const FVector Eye = Eyes->GetComponentLocation(), Look = Eyes->GetForwardVector();
	const FWTCLiftControl* Best = nullptr; double Off = 1.0, Hit = -1.0;
	for (TActorIterator<AWTCLift> It(GetWorld()); It; ++It)
	{
		if (It->Controls.IsEmpty() || FVector::DistXY(It->Controls[0].At, Eye) > 26.0 * FT) continue;   // (v2.19.14, the user: "not interactable at all above b4": near its shaft, on whatever level: the first control, the hall's button, stays at B6)
		if (Hit < 0.0) { FVector At; InView(&At); Hit = FVector::Dist(At, Eye); }
		if (const FWTCLiftControl* C = It->InView(Eye, Look, Hit, Off)) { Best = C; Lift = *It; }
	}
	return Best;
}

int32 AWTCCharacter::HeadInView() const
{
	const AWTCWater* W = AWTCWater::Of(GetWorld()); if (!W || !Eyes) return -1;
	const FVector A = Eyes->GetComponentLocation(); FVector At; InView(&At, POLE_REACH);
	return W->InView(A, Eyes->GetForwardVector(), static_cast<float>(FVector::Dist(A, At)));
}

void AWTCCharacter::ServerHead_Implementation(int32 Head) { if (AWTCWater* W = AWTCWater::Of(GetWorld())) W->Use(Head); }

AWTCCover* AWTCCharacter::CoverInView() const { return Cast<AWTCCover>(InView()); }

void AWTCCharacter::TickLadder(float Dt, float F, bool bFast, bool bDrop)
{
	UCharacterMovementComponent* M = GetCharacterMovement();
	if (Mv.IsSet())
	{
		// on to the ladder, or off it at an end with a little hop
		FMove& V = Mv.GetValue();
		V.T = FMath::Min(V.Dur, V.T + Dt);
		const float U = V.T / V.Dur, S = U * U * (3.f - 2.f * U);
		FVector P = FMath::Lerp(V.From, V.To, S);
		if (V.bVia) P = S < 0.6f ? FMath::Lerp(V.From, V.Via, S / 0.6f) : FMath::Lerp(V.Via, V.To, (S - 0.6f) / 0.4f);
		else if (V.bOff) P.Z += 0.35f * FT * FMath::Sin(UE_PI * U);
		const FVector Was = Feet();
		SetFeet(P); M->Velocity = Dt > 0.f ? (P - Was) / Dt : FVector::ZeroVector;
		if (U >= 1.f)
		{
			const bool bOff = V.bOff;
			Mv.Reset();
			if (bOff) LetGo(true);
		}
		return;
	}
	if (!Ways || !Ways->Ladders.IsValidIndex(LadderIdx)) { LetGo(false); return; }
	if (bDrop) { LetGo(false); M->Velocity = FVector::ZeroVector; return; }
	const FWTCLadder& L = Ways->Ladders[LadderIdx];
	// straight up with W, straight down with S
	const float Dy = (FMath::Abs(F) > 0.15f ? F : 0.f) * (bFast ? CLIMB_FAST : CLIMB) * FT * Dt;
	FVector P(L.Hang.X, L.Hang.Y, Feet().Z + Dy);
	// v2.9.4: a ladder with nothing to step off on to at its top (its head is the ladder itself): the body stops there
	// (v2.15.19: nor through a wall or a shut door: F.E. 50's pit, whose way out is its hoistway doors)
	const bool bDeadEnd = P.Z >= L.Top && (Dy <= 0.f || L.Head.Equals(L.Hang, 0.1) || !WayOff(L));   // (and only while it climbs: not by itself when the doors open)
	if (bDeadEnd) P.Z = L.Top;
	const FVector2D* End = bDeadEnd ? nullptr : P.Z >= L.Top ? &L.Head : P.Z <= L.Bottom ? &L.Foot : nullptr;
	if (End)
	{
		// off at the end it is going to: on the roof behind the goosenecks, or on the floor at its foot
		P.Z = P.Z >= L.Top ? L.Top : L.Bottom;
		LadderIdx = -1;
		Mv = FMove{ P, FVector(End->X, End->Y, P.Z), 0.f, 0.3f, true };
	}
	SetFeet(P);
	M->Velocity = FVector(0.f, 0.f, Dt > 0.f ? Dy / Dt : 0.f);
}

int32 AWTCCharacter::ClimbAt(const FVector& P) const
{
	if (!Ways) return -1;
	for (int32 I = 0; I < Ways->Climbs.Num(); ++I)
	{
		const FWTCClimb& C = Ways->Climbs[I];
		if (P.X <= C.Min.X || P.X >= C.Max.X || P.Y <= C.Min.Y || P.Y >= C.Max.Y || !LayerShown(C.Layer)) continue;
		// the viewer's: the feet over the line, or under it by less than a step, and not over its head by a foot or more
		const float Z = AWTCWays::LineZ(C, FVector2D(P.X, P.Y));
		if (P.Z > Z - STEP * FT && P.Z < C.B.Y + FT) return I;
	}
	return -1;
}

bool AWTCCharacter::TickClimb(float Dt, const FVector& In, float Speed)
{
	UCharacterMovementComponent* M = GetCharacterMovement();
	const FVector P = Feet();
	if (ClimbIdx < 0)
	{
		if (!Ways || !(M->IsMovingOnGround() || M->IsFalling())) return false;
		ClimbIdx = ClimbAt(P);
		if (ClimbIdx < 0) return false;
		M->SetMovementMode(MOVE_Custom, 2);   // moved here along the line, past the stair's own pieces (the next treads are in the body's way)
	}
	const FWTCClimb& C = Ways->Climbs[ClimbIdx];
	if (!LayerShown(C.Layer)) { LetGo(false); return true; }
	// the viewer's: slower (the pace's share of the walking speed, over the ground); level along the axis, the feet on the nosing line
	FVector2D Q = FVector2D(P.X, P.Y) + FVector2D(In.X, In.Y) * (Speed * FT * C.Pace * Dt);
	const bool bX = C.Axis == 0;
	double& Along = bX ? Q.X : Q.Y;
	double& Across = bX ? Q.Y : Q.X;
	const double ALo = bX ? C.Min.X : C.Min.Y, AHi = bX ? C.Max.X : C.Max.Y, CLo = bX ? C.Min.Y : C.Min.X, CHi = bX ? C.Max.Y : C.Max.X;
	const double Run = C.B.X - C.A.X, T = FMath::Abs(Run) < 1e-3 ? 1.0 : (Along - C.A.X) / Run;
	bool bOff = Along <= ALo || Along >= AHi;   // off at either end, on the floor there
	if (Across <= CLo || Across >= CHi)
	{
		if (T <= 0.0 || T >= 1.0) bOff = true;   // off to the side, where the line is the floor (beyond the treads)
		else Across = FMath::Clamp(Across, CLo + 0.1, CHi - 0.1);   // between the stringers
	}
	const FVector N(Q.X, Q.Y, AWTCWays::LineZ(C, Q));
	SetFeet(N);
	M->Velocity = Dt > 0.f ? (N - P) / Dt : FVector::ZeroVector;
	if (bOff) LetGo(true);
	return true;
}

void AWTCCharacter::LetGo(bool bWalk)
{
	LadderIdx = -1; ClimbIdx = -1; Mv.Reset();
	UCharacterMovementComponent* M = GetCharacterMovement();
	if (!bWalk) { M->SetMovementMode(MOVE_Falling); return; }
	SetFeet(Feet() + FVector(0.f, 0.f, 2.f));   // (Unreal keeps a walking body about 2 cm over the floor)
	M->SetMovementMode(MOVE_Walking);
	M->Velocity.Z = 0.f;
	if (!RoomToStand(Feet())) Crouch();   // off under something low: crouched from the start (the viewer's duck)
}

bool AWTCCharacter::RoomToStand(const FVector& P) const
{
	const UWorld* W = GetWorld();
	if (!W) return true;
	const float Half = HEIGHT * FT / 2.f;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCRoom), false, this);
	return !W->OverlapBlockingTestByChannel(P + FVector(0.f, 0.f, Half + 4.f), FQuat::Identity, ECC_Pawn, FCollisionShape::MakeCapsule(GIRTH * FT - 2.f, Half - 2.f), Q);
}

FString AWTCCharacter::TakeSteps() const { UWTCAudio* A = GetWorld() ? GetWorld()->GetSubsystem<UWTCAudio>() : nullptr; return A ? A->TakeSteps() : FString(); }

// v2.19.1 (the user: "steps should be different per material, but again not insane like hulk sounds - subtle but very present"): a step's sound every stride (about 2 1/2 ft at a walk, longer at a
// run, shorter crouched; on stairs each riser), one on landing, one every other rung of a ladder
void AWTCCharacter::Steps(float Dt)
{
	const UCharacterMovementComponent* M = GetCharacterMovement(); const FVector P = Feet(), D = P - StepAt; StepAt = P;
	UWTCAudio* A = GetWorld()->GetSubsystem<UWTCAudio>();
	if (!A || bGod || D.SizeSquared() > FMath::Square(6.0 * FT)) { Walked = Fell = 0.f; return; }   // (flying, or moved by a script)
	const float Dh = static_cast<float>(D.Size2D()) / FT, Dv = static_cast<float>(FMath::Abs(D.Z)) / FT;
	if (LadderIdx >= 0) { Walked += Dv; if (Walked > 2.f) { Walked = 0.f; A->PlayStep(TEXT("rung"), TEXT("walk"), 0.8f); } return; }
	if (!(M->IsMovingOnGround() || ClimbIdx >= 0)) { Fell = FMath::Max(Fell, -static_cast<float>(M->Velocity.Z) / FT); return; }
	const FString On = GetUnderfoot();
	if (Fell > 7.f) { A->PlayStep(On, TEXT("land"), FMath::Clamp(0.5f + Fell / 40.f, 0.6f, 1.2f)); Walked = 0.f; }   // (7 ft a second: a drop of 9")
	Fell = 0.f;
	// (carried by the elevator nobody walks: the way over the floor itself)
	const FVector V = M->Velocity; const float Pace = static_cast<float>(V.Size2D()) / FT; if (Pace < 0.4f) { Walked = FMath::Min(Walked, 1.2f); return; }
	const bool bStairs = Dv > 0.25f * Dh; Walked += bStairs ? FMath::Sqrt(Dh * Dh + Dv * Dv) : FMath::Min(Dh, Pace * Dt * 1.5f);
	if (Walked < (bStairs ? 1.25f : Pace > 8.9f ? 3.6f : bIsCrouched ? 1.7f : 2.5f)) return;
	Walked = 0.f; A->PlayStep(On, bIsCrouched ? TEXT("soft") : Pace > 8.9f ? TEXT("run") : TEXT("walk"), bIsCrouched || Pace > 8.9f ? 1.f : FMath::Clamp(0.62f + 0.07f * Pace, 0.65f, 1.1f));
}

FString AWTCCharacter::GetUnderfoot() const
{
	if (LadderIdx >= 0) return TEXT("rung");
	if (ClimbIdx >= 0) return TEXT("stair");
	const UCharacterMovementComponent* M = GetCharacterMovement();
	if (!M->IsMovingOnGround()) return FString();
	const FHitResult& H = M->CurrentFloor.HitResult;
	const UStaticMeshComponent* C = Cast<UStaticMeshComponent>(H.GetComponent());
	const UStaticMesh* SM = C ? C->GetStaticMesh() : nullptr;
	const FString Mat = SM ? AWTCWays::MaterialOfMesh(SM->GetName()) : FString();
	return Mat.IsEmpty() ? FString() : AWTCWays::UnderfootAt(Ways, H.ImpactPoint, Mat);
}

FString AWTCCharacter::GetHold() const
{
	if (LadderIdx >= 0) return FString::Printf(TEXT("ladder %d"), LadderIdx);
	if (Mv.IsSet()) return TEXT("ladder off");
	if (ClimbIdx >= 0) return FString::Printf(TEXT("stair %d"), ClimbIdx);
	return FString();
}

int32 AWTCCharacter::CountWays(int32 What) const
{
	if (!Ways) return -1;
	return What == 0 ? Ways->Ladders.Num() : What == 1 ? Ways->Climbs.Num() : Ways->Surfaces.Num();
}

AActor* AWTCCharacter::PlaceTestDoor(FVector Hinge, float DoorYaw, float Width, float Height)
{
	UWorld* W = GetWorld();
	if (!W) return nullptr;
	FActorSpawnParameters SP;
	SP.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	AWTCDoor* D = W->SpawnActor<AWTCDoor>(AWTCDoor::StaticClass(), FTransform(Hinge), SP);
	if (D) D->Setup(Hinge, DoorYaw, 1, Width, Height, 1.75f * 2.54f);   // a hollow metal door's 1 3/4"
	return D;
}
