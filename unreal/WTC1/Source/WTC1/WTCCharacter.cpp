#include "WTCCharacter.h"
#include "WTCFigure.h"

#include "WTCAudio.h"

#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/SpotLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/OverlapResult.h"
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
#include "WTCBoard.h"
#include "WTCClock.h"
#include "WTCCover.h"
#include "WTCDoor.h"
#include "WTCLan.h"
#include "WTCLift.h"
#include "WTCPlayerController.h"
#include "WTCSettings.h"
#include "WTCSite.h"
#include "WTCWater.h"
#include "WTCWays.h"

namespace WTCBody
{
	// src/engine/player.ts, in feet and seconds
	constexpr float FT = 30.48f;                       // cm
	constexpr float GIRTH = 0.9f, HEIGHT = 5.9f, EYE = 5.4f;
	constexpr float HEIGHT_CROUCH = 3.85f, EYE_CROUCH = 3.4f, R_CROUCH = 0.75f;
	constexpr float HEIGHT_CRAWL = 2.65f, EYE_CRAWL = 2.35f, CRAWL = 1.9f;   // v2.20.16: on hands and knees: its back and head, its eyes; ft/s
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
	constexpr float BEHIND = 6.5f, BESIDE = 1.35f, BEFORE = 7.5f, LOWER = 1.6f, LENS = 0.55f;   // v2.20.16, F5: the picture from behind (over the right shoulder), from the front (looking at the chest); clear of walls by this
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

	// v2.20.16 (the user: "make sure the model has full collisions"): players stand in one another's way (since v2.14.11 they had passed through); one more may always come in at the start: he is moved clear
	GetCapsuleComponent()->SetCollisionResponseToChannel(ECC_Pawn, ECR_Block);
	SpawnCollisionHandlingMethod = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	bAlwaysRelevant = true;
	static ConstructorHelpers::FObjectFinder<UStaticMesh> R0(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
	static ConstructorHelpers::FObjectFinder<UMaterialInterface> C0(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
	Round = R0.Object; Cloth = C0.Object;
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
	if (bCrawl) FitLow();
}

void AWTCCharacter::OnEndCrouch(float HalfHeightAdjust, float ScaledHalfHeightAdjust)
{
	Super::OnEndCrouch(HalfHeightAdjust, ScaledHalfHeightAdjust);
	GetCapsuleComponent()->SetCapsuleRadius(GIRTH * FT);
	bCrawl = false;
}

// v2.20.16 (the user: "I guess since we have a real model you can include crawling (c) - crouch (ctrl) - jump (space) - move (wasd) - use (left click / e)"): a crouch, lower
void AWTCCharacter::FitLow()
{
	if (!bIsCrouched) return;
	UCapsuleComponent* C = GetCapsuleComponent(); const float Was = C->GetUnscaledCapsuleHalfHeight(), Now = (bCrawl ? HEIGHT_CRAWL : HEIGHT_CROUCH) * FT / 2.f; if (FMath::IsNearlyEqual(Was, Now, 0.1f)) return;
	C->SetCapsuleSize(R_CROUCH * FT, Now); if (IsLocallyControlled() || HasAuthority()) SetActorLocation(GetActorLocation() + FVector(0.f, 0.f, Now - Was), false, nullptr, ETeleportType::TeleportPhysics);      // (its feet stay where they are)
}

bool AWTCCharacter::SetCrawl(bool bOn)
{
	if (bOn == bCrawl) return true; if (bOn && (bGod || LadderIdx >= 0 || Mv.IsSet() || ClimbIdx >= 0)) return false;
	if (!bOn && bIsCrouched)
	{	// (up to a crouch, if there is room; from there it stands as from any crouch)
		const float Half = HEIGHT_CROUCH * FT / 2.f; FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCRise), false, this);
		if (GetWorld()->OverlapBlockingTestByChannel(Feet() + FVector(0.f, 0.f, Half + 3.f), FQuat::Identity, ECC_Pawn, FCollisionShape::MakeCapsule(R_CROUCH * FT - 1.f, Half - 1.f), Q)) return false;
	}
	bCrawl = bOn; if (bOn) if (AWTCWater* W = AWTCWater::Of(GetWorld()); W && W->HeldBy(this) >= 0) { if (GetNetMode() == NM_Client) ServerItem(-1); else W->PutDown(this); }      // (both hands are on the floor)
	if (GetNetMode() == NM_Client) ServerCrawl(bOn); if (bOn && !bIsCrouched) Crouch(); FitLow(); return true;
}
void AWTCCharacter::ServerCrawl_Implementation(bool bOn) { bCrawl = bOn; FitLow(); }

/** the right hand goes out to what is used, for all to see */
void AWTCCharacter::HandTo(const FVector& At, bool bFinger)
{
	UsedAt = At; bUsedFinger = bFinger; ++UsedTimes; UseFor = 0.75f; if (GetNetMode() == NM_Client) ServerUsed(At, bFinger);
}
void AWTCCharacter::ServerUsed_Implementation(FVector_NetQuantize10 At, bool bFinger) { UsedAt = At; bUsedFinger = bFinger; ++UsedTimes; UseFor = 0.75f; }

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
	WearShirt();
	APlayerController* PC = Cast<APlayerController>(GetController());
	if (!PC) return;

	auto Pressed = [PC](const FKey& K) { return PC->WasInputKeyJustPressed(K); };

	// the keys only while walking (v2.7.7: not on the menus), the mouse only while it is held (not freed by Tab); while a script drives the
	// body, both are left out.  G flies.  (Esc is the pause menu's: WTCPlayerController.)
	const AWTCPlayerController* WPC = Cast<AWTCPlayerController>(PC);
	const bool bKeys = !bDriven && (!WPC || WPC->IsWalking());
	auto Down = [PC, bKeys](const FKey& K) { return bKeys && PC->IsInputKeyDown(K); };
	const bool bMouse = bKeys && !(WPC && WPC->IsMouseFree());
	if (bKeys && Pressed(EKeys::G) && (bGod || AWTCGameState::May(GetWorld(), 2))) SetGod(!bGod);   // (v2.21.10: a visitor as the host has it)
	if (bKeys && Pressed(EKeys::F)) SetTorch(!bTorch);   // v2.14.10
	if (bKeys && Pressed(EKeys::F5)) SetPerson((Person + 1) % 3);   // v2.20.16
	// v2.7.10: E uses what is in reach (a click too, but a click does not let go of a ladder)
	if (bKeys && Pressed(EKeys::E)) UseAs(true);
	else if (bMouse && Pressed(EKeys::LeftMouseButton)) UseAs(false);
	// v2.20.16: what is in the hand is used while the left mouse button is down
	if (AWTCWater* Wt = AWTCWater::Of(GetWorld()); Wt && (bWorking || Wt->HeldBy(this) >= 0))
	{
		const bool bOn = Wt->HeldBy(this) >= 0 && ((bMouse && PC->IsInputKeyDown(EKeys::LeftMouseButton)) || bDWork);
		if (bOn != bWorking) { bWorking = bOn; if (GetNetMode() == NM_Client) ServerWork(bOn); else Wt->Work(this, bOn); }
	}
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

	// moving: W A S D (or the arrows) along the view's heading; Shift runs, Space jumps (up when flying), Ctrl crouches (down when flying); v2.20.16: C crawls, till C again, Ctrl or Space
	if (bKeys && Pressed(EKeys::C) && !bGod) SetCrawl(!bCrawl);
	const bool bCtrl = bDriven ? bDCrouch : (Down(EKeys::LeftControl) || Down(EKeys::RightControl) || (bGod && Down(EKeys::C)));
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
		if (bCrawl && (bCtrl || bSpace) && !bSpaceWas) SetCrawl(false);
		if ((bCtrl || bCrawl) && !bIsCrouched) Crouch();
		else if (!bCtrl && !bCrawl && bIsCrouched) UnCrouch();
		M->MaxWalkSpeedCrouched = (bCrawl ? CRAWL : CROUCH) * FT;
		M->MaxWalkSpeed = (bShift ? RUN : Walk) * FT;
		const float Speed = bCrawl ? CRAWL : bIsCrouched ? CROUCH : bShift ? RUN : Walk;
		// on a steep stair the body is moved along its nosing line; elsewhere Unreal walks it
		if (!TickClimb(Dt, In, Speed))
		{
			// (v2.17.1: wedged between a pipe and a trench's side the body neither falls nor stands: after a quarter second a jump is let from there all the same)
			const FVector Here = GetActorLocation(); Wedged = GetCharacterMovement()->IsFalling() && FVector::DistSquared(Here, WedgedAt) < FMath::Square(3.0 * Dt) ? Wedged + Dt : 0.f; WedgedAt = Here;
			if (bSpace && Wedged > 0.25f) { LaunchCharacter(FVector(0.0, 0.0, JUMP * FT), false, true); Wedged = 0.f; }
			if (bSpace && !bIsCrouched) Jump(); else StopJumping();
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
	else if (int32 Part = -1; const int32 Ctl = BoardInView(Part)) Hint = AWTCBoard::Of(GetWorld())->HintOf(Ctl - 1, Part);   // (v2.22.11: "Big Blue")
	else if (const AWTCDoor* Lock = LockInView()) Hint = Lock->bLatch ? (Lock->IsKeyed() ? TEXT("E   draw the bolt back") : TEXT("E   bolt the stall")) : !AWTCGameState::May(GetWorld(), 1) && !Lock->ByHand(GetActorLocation()) ? (Lock->IsKeyed() ? TEXT("locked: only the host has the keys") : TEXT("only the host has the keys")) : Lock->IsKeyed() ? TEXT("E   unlock the door") : TEXT("E   lock the door");
	else if (const AWTCDoor* D = DoorInView()) Hint = D->IsValve() ? D->Hint() : D->IsLockedTo(GetActorLocation()) ? FString(!D->bLatch ? TEXT("locked") : D->ByHand(GetActorLocation()) ? TEXT("bolted") : TEXT("occupied")) : !D->Locked.IsEmpty() ? TEXT("locked: ") + D->Locked : D->IsOpening() ? TEXT("E   close the door") : TEXT("E   open the door");
	else if (const int32 Head = HeadInView(); Head >= 0) Hint = AWTCWater::Of(GetWorld())->HintOf(Head);
	else if (const int32 Item = ItemInView(); Item >= 0) Hint = AWTCWater::Of(GetWorld())->ItemHint(Item);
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
	if (Hint.IsEmpty()) if (const AWTCWater* Wt = AWTCWater::Of(GetWorld())) Hint = Wt->HandHint(this);   // (v2.20.16: what is in the hand)

	// the eyes: 5.4 ft over the feet (3.4 crouched), eased as the body crouches and stands; and the walk's bob, as the viewer's (v2.1.16):
	// the head rises once a step (about 2 1/2 ft) and sways once a stride; at 100%, 0.08 ft up and down and 0.04 ft aside
	const float Half = GetCapsuleComponent()->GetScaledCapsuleHalfHeight();
	const float Target = ((bIsCrouched && !bGod) ? (bCrawl ? EYE_CRAWL : EYE_CROUCH) : EYE) * FT;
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
	if (Person) { StandBack(Dt); TickFigure(Dt); }
	else
	{
		// v2.22.11 (the user: "cant see myself in mirrors when in first person"): near a mirror the body is there: for its rays alone, not for its own eyes
		if (InMirror()) TickFigure(Dt); else if (Figure && Figure->IsVisible()) { Figure->SetVisibility(false, true); for (UStaticMeshComponent* C : TorchBody) if (C) C->SetVisibility(false); }
		if (bTorch) HoldTorch(Dt, Eyes->GetComponentLocation(), FRotator(Pitch, Yaw, 0.f));
	}
}

// ------------------------------------------------------------------------------------------------ v2.20.16: F5, seen from outside

void AWTCCharacter::SetPerson(int32 What)
{
	Person = FMath::Clamp(What, 0, 2); ArmShare = 1.f; Eyes->bUsePawnControlRotation = Person != 1;
	if (Person) { StandBack(0.f); TickFigure(0.f); } else if (Figure) for (UStaticMeshComponent* C : TorchBody) if (C) C->SetVisibility(false);
	if (Figure && !Person) Figure->SetVisibility(false, true);
}

void AWTCCharacter::StandBack(float Dt)
{
	const FVector Eye = Eyes->GetComponentLocation(); const FRotator Look(Pitch, Yaw, 0.f); const FVector D = Look.Vector(), Side = FRotationMatrix(FRotator(0.f, Yaw, 0.f)).GetUnitAxis(EAxis::Y);
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCStandBack), false, this); FHitResult H; const FCollisionShape Ball = FCollisionShape::MakeSphere(LENS * FT); const UWorld* W = GetWorld();
	auto Clear = [&](const FVector& A, const FVector& B) { return W->SweepSingleByChannel(H, A, B, FQuat::Identity, ECC_Visibility, Ball, Q) ? (H.bStartPenetrating ? 0.f : H.Time) : 1.f; };
	// first aside (or down, before him) as far as there is room, then away along the view
	const FVector By = Person == 1 ? Side * (BESIDE * FT) : FVector(0, 0, -LOWER * FT * (bCrawl ? 0.15 : bIsCrouched ? 0.5 : 1.0)), Away = Person == 1 ? -D * (BEHIND * FT) : D * (BEFORE * FT);
	const FVector A = Eye + By * Clear(Eye, Eye + By); const float Share = Clear(A, A + Away);
	ArmShare = Dt <= 0.f || Share < ArmShare ? Share : FMath::Min(Share, FMath::FInterpTo(ArmShare, Share, Dt, 6.f));   // (in at once, out again at ease)
	ViewAt = A + Away * ArmShare; ViewTurn = Person == 1 ? Look : (-D).Rotation();
	if (Person != 1) return;
	// what is under the middle of the picture, beyond the body: the eyes look there, so E, the nozzle and the mop go where one points
	const FVector From = ViewAt + D * FMath::Max(0.0, FVector::DotProduct(Eye - ViewAt, D)), Far = From + D * (120.f * FT); const FVector At = W->LineTraceSingleByChannel(H, From, Far, ECC_Visibility, Q) ? FVector(H.ImpactPoint) : Far;
	const FVector To = At - Eye; Eyes->SetWorldRotation(FVector::DotProduct(To, D) > 1.0 * FT ? To.Rotation() : Look);
}

void AWTCCharacter::CalcCamera(float Dt, FMinimalViewInfo& Out)
{
	Super::CalcCamera(Dt, Out);
	if (Person && IsLocallyControlled()) { Out.Location = ViewAt; Out.Rotation = ViewTurn; }
}

float AWTCCharacter::DeepestInWorld(FString& What) const { What.Reset(); return Figure ? Figure->DeepestInWorld(What) : 0.f; }

float AWTCCharacter::WristStrain(FString& What) const { What.Reset(); return Figure ? Figure->WristStrain(What) : 0.f; }
float AWTCCharacter::PalmSide(FString& What) const { What.Reset(); return Figure ? Figure->PalmSide(What) : 0.f; }

float AWTCCharacter::GetViewArm() const { return Person ? static_cast<float>(FVector::Dist(ViewAt, Eyes->GetComponentLocation())) / FT : 0.f; }
bool AWTCCharacter::IsFigureDrawn() const { return Figure && Figure->IsVisible() && (Person || !IsLocallyControlled()); }
bool AWTCCharacter::InMirror() const { const UWTCSite* Site = GetWorld() ? GetWorld()->GetSubsystem<UWTCSite>() : nullptr; return !Person && !bGod && IsLocallyControlled() && Site && Site->IsMirrorNear(); }      // (one who flies is a camera)

// ------------------------------------------------------------------------------------------------ v2.14.10: the flashlight; v2.14.11: the others

void AWTCCharacter::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
	Super::GetLifetimeReplicatedProps(OutLifetimeProps);
	DOREPLIFETIME_CONDITION(AWTCCharacter, bTorch, COND_SkipOwner);
	DOREPLIFETIME_CONDITION(AWTCCharacter, Shirt, COND_SkipOwner);
	DOREPLIFETIME_CONDITION(AWTCCharacter, bCrawl, COND_SkipOwner); DOREPLIFETIME_CONDITION(AWTCCharacter, UsedTimes, COND_SkipOwner); DOREPLIFETIME_CONDITION(AWTCCharacter, UsedAt, COND_SkipOwner); DOREPLIFETIME_CONDITION(AWTCCharacter, bUsedFinger, COND_SkipOwner);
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
void AWTCCharacter::ServerBoard_Implementation(int32 Item, uint8 Part) { if (AWTCBoard* B = AWTCBoard::Of(GetWorld()); B && Part <= 3 && FVector::Dist(B->WhereIs(Item, Part), GetActorLocation()) < 14.f * WTCBody::FT) B->Press(Item, Part); }
void AWTCCharacter::ServerLift_Implementation(AWTCLift* Lift, FName Id) { if (Lift) { if (Id.IsNone()) Lift->Release(); else Lift->Press(Id); } }
void AWTCCharacter::ServerLock_Implementation(AWTCDoor* Door, bool bOn) { if (Door && Door->LockWorks(GetActorLocation()) && (UWTCSettings::Read().bVisitorKeys || Door->ByHand(GetActorLocation()))) Door->SetKeyed(bOn); }      // (on the host's computer: its own word; v2.22.11: a thumbturn needs no key)

void AWTCCharacter::ServerCover_Implementation(AWTCCover* Cover, FVector_NetQuantize10 AtFeet, bool bFlying)
{
	if (!Cover || !Cover->Use(this, AtFeet, GetCapsuleComponent()->GetScaledCapsuleRadius(), bFlying)) return;
	if (AWTCGameState* G = GetWorld()->GetGameState<AWTCGameState>()) G->NoteCover(Cover);
}

void AWTCCharacter::ServerShirt_Implementation(FColor Colour) { Shirt = Colour; }

void AWTCCharacter::WearShirt()
{
	const FColor C = UWTCSettings::Read().ShirtColour; if (C == Shirt) return;
	Shirt = C; if (GetNetMode() == NM_Client) ServerShirt(C);
}

void AWTCCharacter::MakeFigure()
{
	Figure = NewObject<UWTCFigure>(this); Figure->SetupAttachment(GetCapsuleComponent()); Figure->RegisterComponent();
	if (!Figure->Dress()) UE_LOG(LogTemp, Warning, TEXT("no figure in the content (unreal/run.py figure)"));
	// the flashlight (v2.20.18: src/building/flashlight.ts; the map's water keeps its pieces); without it a black tube and its wider head
	if (const AWTCWater* W = AWTCWater::Of(GetWorld())) for (const auto& Q : W->Torch) if (Q && Q->GetStaticMeshComponent())
	{
		const UStaticMeshComponent* From = Q->GetStaticMeshComponent(); UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this); C->SetupAttachment(GetCapsuleComponent()); C->SetStaticMesh(From->GetStaticMesh()); for (int32 N = 0; N < From->GetNumMaterials(); ++N) C->SetMaterial(N, From->GetMaterial(N));
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision); C->SetUsingAbsoluteLocation(true); C->SetUsingAbsoluteRotation(true); C->SetVisibility(false); C->RegisterComponent(); TorchBody.Add(C); bTorchMade = true;
	}
	if (!bTorchMade) for (const FVector& Size : { FVector(3.4, 3.4, 17.0), FVector(5.4, 5.4, 5.5) })
	{
		UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this); C->SetupAttachment(GetCapsuleComponent()); C->SetStaticMesh(Round); C->SetCollisionEnabled(ECollisionEnabled::NoCollision); C->SetUsingAbsoluteLocation(true); C->SetUsingAbsoluteRotation(true); C->SetRelativeScale3D(Size / 100.0); C->SetVisibility(false);
		if (UMaterialInstanceDynamic* M = UMaterialInstanceDynamic::Create(Cloth, this)) { M->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.012f, 0.012f, 0.013f)); C->SetMaterial(0, M); }
		C->RegisterComponent(); TorchBody.Add(C);
	}
}

void AWTCCharacter::TickFigure(float Dt)
{
	if (!Figure) MakeFigure();
	const UCharacterMovementComponent* M = GetCharacterMovement(); const float Half = GetCapsuleComponent()->GetScaledCapsuleHalfHeight(); const FVector V = GetVelocity(); const double Vg = FVector(V.X, V.Y, 0.0).Size(), Vz = FMath::Abs(V.Z);
	// (on the rungs: from the first step up until it leaves them, also while it rests there; the steep stairs are walked)
	bOnLadder = M->MovementMode == MOVE_Custom && (Vz > Vg + 5.0 || (bOnLadder && Vg < 20.0));
	// (Unreal keeps a walking body about 2 cm over the floor; a step is taken at once by the body, by the figure in its own time: its feet are there first)
	const double Base = GetActorLocation().Z - Half, By = Base - StoodAt; StoodAt = Base; if (Dt > 0.f && M->IsMovingOnGround() && FMath::Abs(By) > 2.5 && FMath::Abs(By) < 45.0) StepLift -= static_cast<float>(By); StepLift = Dt > 0.f && M->IsMovingOnGround() ? FMath::FInterpTo(StepLift, 0.f, Dt, 11.f) : 0.f;
	Figure->SetRelativeLocation(FVector(0.f, 0.f, -Half - (M->IsMovingOnGround() ? 2.f : 0.f) + StepLift));
	Figure->SetShirt(FLinearColor(Shirt.A ? Shirt : UWTCFigure::Shirts()[FMath::Abs(GetPlayerState() ? GetPlayerState()->GetPlayerId() : 0) % UWTCFigure::Shirts().Num()]));
	// (its own, from outside: not when a wall brings the picture up against its head)
	// (v2.22.11: in first person it is there for the mirrors: Unreal's "world space representation" of a first-person body: no camera of its own player draws it, the rays of the reflections meet it; its shadow stays away with it)
	const bool bOwn = IsLocallyControlled() && !Person; const EFirstPersonPrimitiveType As = bOwn ? EFirstPersonPrimitiveType::WorldSpaceRepresentation : EFirstPersonPrimitiveType::None;
	auto Put = [bOwn, As](UPrimitiveComponent* C) { if (C->FirstPersonPrimitiveType != As) { C->SetFirstPersonPrimitiveType(As); C->SetCastShadow(!bOwn); } };
	Put(Figure); for (UStaticMeshComponent* C : TorchBody) if (C) Put(C); if (Figure->GetForcedLOD() != (bOwn ? 1 : 0)) Figure->SetForcedLOD(bOwn ? 1 : 0);      // (no camera tells it how near it is)
	if (const UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>(); Site && Site->IsMirrorNear()) Figure->LightFor(Dt, GetActorLocation() + FVector(0.f, 0.f, 0.3f * Half));
	const bool bSeen = !IsLocallyControlled() || bOwn || (Person && FVector::Dist(ViewAt, Eyes->GetComponentLocation()) > 1.6 * FT); if (Figure->IsVisible() != bSeen) Figure->SetVisibility(bSeen, true);
	const FRotator Look = IsLocallyControlled() ? FRotator(Pitch, Yaw, 0.f) : GetBaseAimRotation();      // (the engine's would be the camera's: turned about in the view from the front)
	FWTCStance S; const FVector Go = GetActorRotation().UnrotateVector(V); S.Go = M->MovementMode == MOVE_Flying ? FVector2D::ZeroVector : FVector2D(Go.X, Go.Y); S.bCrouch = bIsCrouched; S.bCrawl = bIsCrouched && bCrawl; S.bAir = M->IsFalling(); S.bClimb = bOnLadder; S.bTorch = bTorch; S.Pitch = FRotator::NormalizeAxis(Look.Pitch); S.Height = GetActorLocation().Z - Half;
	S.bTouch = M->MovementMode != MOVE_Flying; if (const AWTCWater* W = AWTCWater::Of(GetWorld())) if (W->GripsOf(this, S)) S.bTorch = false;
	if (S.bCrawl) S.bTorch = false;
	UseFor = FMath::Max(0.f, UseFor - Dt); if (UseFor > 0.f && !S.bRight && !S.bClimb && !S.bCrawl) { S.Use = bUsedFinger ? 2 : 1; S.Right = UsedAt; S.bTorch = false; }
	Figure->Pose(S);
	for (UStaticMeshComponent* C : TorchBody) if (C && C->IsVisible() != (S.bTorch && bSeen)) C->SetVisibility(S.bTorch && bSeen);
	if (!bTorch || (bOwn && !S.bTorch)) return;
	if (!S.bTorch || TorchBody.Num() < 2) { HoldTorch(Dt, GetActorLocation() + FVector(0.f, 0.f, (bCrawl ? EYE_CRAWL : bIsCrouched ? EYE_CROUCH : EYE) * FT - Half), Look); return; }
	// in its fist, the light at its end
	FVector D = Look.Vector(), P = FMath::Lerp(Figure->GetSocketLocation(TEXT("hand_r")), Figure->GetSocketLocation(TEXT("middle_02_r")), 0.75f); Figure->TorchAt(P, D); const FQuat Q = FRotationMatrix::MakeFromZ(D).ToQuat();
	if (bTorchMade) { const FQuat T = FRotationMatrix::MakeFromXZ(D, FVector::UpVector).ToQuat(); for (UStaticMeshComponent* C : TorchBody) if (C) C->SetWorldLocationAndRotation(P + D * 2.0, T); if (!bOwn) Torch->SetWorldLocationAndRotation(P + D * 17.5, D.Rotation()); return; }      // (its light: where the eyes have it: HoldTorch)
	TorchBody[0]->SetWorldLocationAndRotation(P + D * 3.0, Q); TorchBody[1]->SetWorldLocationAndRotation(P + D * 13.5, Q); if (!bOwn) Torch->SetWorldLocationAndRotation(P + D * 17.5, D.Rotation());
}

AActor* AWTCCharacter::PlaceTestFigure(FVector FeetAt, float FigureYaw, const FString& What, FColor Colour, float Look)
{
	AActor* A = GetWorld()->SpawnActor<AActor>(); if (!A) return nullptr; USceneComponent* R = NewObject<USceneComponent>(A); A->SetRootComponent(R); R->RegisterComponent(); A->SetActorLocationAndRotation(FeetAt, FRotator(0.f, FigureYaw, 0.f));
	UWTCFigure* F = NewObject<UWTCFigure>(A); F->SetupAttachment(R); F->RegisterComponent(); if (!F->Dress()) { A->Destroy(); return nullptr; }
	F->SetShirt(FLinearColor(Colour)); FWTCStance S; S.bTouch = What != TEXT("climb") && What != TEXT("fall"); S.Pitch = Look; const FTransform X = A->GetActorTransform();
	if (What == TEXT("walk")) S.Go = FVector2D(160, 0); else if (What == TEXT("back")) S.Go = FVector2D(-160, 0); else if (What == TEXT("left")) S.Go = FVector2D(0, -160); else if (What == TEXT("right")) S.Go = FVector2D(0, 160); else if (What == TEXT("run")) S.Go = FVector2D(335, 0);
	else if (What == TEXT("crouch")) S.bCrouch = true; else if (What == TEXT("sneak")) { S.bCrouch = true; S.Go = FVector2D(80, 0); } else if (What == TEXT("climb")) { S.bClimb = true; S.Height = FeetAt.Z; } else if (What == TEXT("fall")) S.bAir = true; else if (What == TEXT("torch")) S.bTorch = true;
	else if (What == TEXT("hold")) { S.bLeft = S.bRight = true; S.Left = X.TransformPosition(FVector(30, 4, 92)); S.Right = X.TransformPosition(FVector(24, 10, 122)); S.Bar[0] = S.Bar[1] = (S.Right - S.Left).GetSafeNormal(); }
	F->Pose(S); return A;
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
			HandTo(C->At, true); if (GetNetMode() == NM_Client) ServerLift(L, C->Id); else L->Press(C->Id);
			if (AWTCLift::IsHeld(C->Id)) HeldLift = L;
			return true;
		}
		// v2.22.11: a button or a key of the central control panel (its status lights only say how the unit stands)
		if (int32 Part = -1; const int32 Ctl = LadderIdx < 0 ? BoardInView(Part) : 0)
		{
			if (Part == 1) return true;
			HandTo(AWTCBoard::Of(GetWorld())->WhereIs(Ctl - 1, Part), Part != 3); if (GetNetMode() == NM_Client) ServerBoard(Ctl - 1, static_cast<uint8>(Part)); else AWTCBoard::Of(GetWorld())->Press(Ctl - 1, Part);
			return true;
		}
		if (AWTCDoor* D = LadderIdx < 0 || bKeyE ? DoorInView() : nullptr)
		{
			// (v2.15.23: on its key cylinder: locked or unlocked)
			FVector Seen; InView(&Seen, POLE_REACH); if (AWTCDoor* K = LadderIdx < 0 ? LockInView() : nullptr) { if (!AWTCGameState::May(GetWorld(), 1) && !K->ByHand(GetActorLocation())) return true; HandTo(Seen, false); if (GetNetMode() == NM_Client) ServerLock(K, !K->IsKeyed()); else K->SetKeyed(!K->IsKeyed()); return true; }
			if (!D->Locked.IsEmpty() || D->IsLockedTo(GetActorLocation()) || D->PlantKind == TEXT("flow")) return false;
			HandTo(D->HandAt(Seen), D->IsPressed()); if (GetNetMode() == NM_Client && D->Index >= 0) ServerDoor(D); else D->Toggle(D->IsLockedShut());   // (v2.20.8: by its bar)
			return true;
		}
		// v2.20.15: a sprinkler head
		if (const int32 Head = LadderIdx < 0 ? HeadInView() : -1; Head >= 0) { if (GetNetMode() == NM_Client) ServerHead(Head); else AWTCWater::Of(GetWorld())->Use(Head); return true; }
		// v2.20.16: an extinguisher, a mop: taken in hand (with something in the hand a click uses that)
		if (AWTCWater* Wt = AWTCWater::Of(GetWorld()); Wt && LadderIdx < 0 && (bKeyE || Wt->HeldBy(this) < 0))
		{
			const int32 Item = ItemInView(), Has = Wt->HeldBy(this);
			if (Item >= 0 || (bKeyE && Has >= 0 && !CoverInView())) { if (Item >= 0 && Has < 0) HandTo(Wt->GetItemAt(Item) + FVector(0, 0, 2.0 * FT), false); if (GetNetMode() == NM_Client) ServerItem(Item); else if (Item >= 0) Wt->Take(Item, this); else Wt->PutDown(this); return true; }
		}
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
	return P && P->Door && P->Door->OnLock(At) && P->Door->LockWorks(GetActorLocation()) ? P->Door->KeyLeaf() : nullptr;
}

AWTCDoor* AWTCCharacter::DoorInView() const
{
	FVector Seen; AActor* A = InView(&Seen);
	if (const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(A)) return P->Door && !P->Door->Lift ? P->Door.Get() : nullptr;   // (v2.15.15: the leaf, or what is fixed to it)
	if (!A) if (const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(InView(nullptr, POLE_REACH)); P && P->Door && P->Door->PlantKind == TEXT("detector")) return P->Door.Get();
	// v2.20.16: a switch by its plate too, a button by its frame: what is worked within 2 1/4" of the place looked at, the nearest of it (only the toggle itself took it: 1 cm wide)
	if (A && GetWorld())
	{
		TArray<FOverlapResult> Near; FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCPlate), false, this); AWTCDoor* Best = nullptr; double Bd = 1.e9;
		if (GetWorld()->OverlapMultiByChannel(Near, Seen, FQuat::Identity, ECC_Visibility, FCollisionShape::MakeSphere(5.7f), Q)) for (const FOverlapResult& O : Near) if (const AWTCDoorPiece* P = Cast<AWTCDoorPiece>(O.GetActor()); P && P->Door && !P->Door->Lift && P->Door->IsValve()) { const double D = P->GetComponentsBoundingBox().ComputeSquaredDistanceToPoint(Seen); if (D < Bd) { Bd = D; Best = P->Door.Get(); } }
		if (Best) return Best;
	}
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

int32 AWTCCharacter::BoardInView(int32& Part) const
{
	Part = -1;
	const AWTCBoard* B = Eyes ? AWTCBoard::Of(GetWorld()) : nullptr;
	if (!B || FVector::DistSquared(B->GetActorLocation(), Eyes->GetComponentLocation()) > FMath::Square(20.0 * FT)) return 0;
	FVector At; InView(&At); return B->InView(Eyes->GetComponentLocation(), Eyes->GetForwardVector(), FVector::Dist(At, Eyes->GetComponentLocation()), Part) + 1;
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

int32 AWTCCharacter::ItemInView() const
{
	const AWTCWater* W = AWTCWater::Of(GetWorld()); if (!W || !Eyes) return -1;
	const FVector A = Eyes->GetComponentLocation(); FVector At; InView(&At);
	return W->ItemInView(A, Eyes->GetForwardVector(), static_cast<float>(FVector::Dist(A, At)), this);
}

void AWTCCharacter::EyeOf(FVector& At, FRotator& Look) const
{
	At = Eyes ? Eyes->GetComponentLocation() : GetPawnViewLocation(); Look = IsLocallyControlled() && Eyes ? Eyes->GetComponentRotation() : GetBaseAimRotation(); Look.Roll = 0.0;
}

void AWTCCharacter::ServerItem_Implementation(int32 Item) { if (AWTCWater* W = AWTCWater::Of(GetWorld())) { if (Item >= 0) W->Take(Item, this); else W->PutDown(this); } }
void AWTCCharacter::ServerWork_Implementation(bool bOn) { if (AWTCWater* W = AWTCWater::Of(GetWorld())) W->Work(this, bOn); }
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
	if (Fell > 7.f) { A->PlayStep(On, TEXT("land"), FMath::Clamp(0.5f + Fell / 40.f, 0.6f, 1.2f)); Walked = 0.f; for (int32 K = 0; K < 2; ++K) Footfall(1.5f); }   // (7 ft a second: a drop of 9")
	Fell = 0.f;
	// (carried by the elevator nobody walks: the way over the floor itself)
	const FVector V = M->Velocity; const float Pace = static_cast<float>(V.Size2D()) / FT; if (Pace < 0.4f) { Walked = FMath::Min(Walked, 1.2f); return; }
	const bool bStairs = Dv > 0.25f * Dh; Walked += bStairs ? FMath::Sqrt(Dh * Dh + Dv * Dv) : FMath::Min(Dh, Pace * Dt * 1.5f);
	if (Walked < (bStairs ? 1.25f : Pace > 8.9f ? 3.6f : bCrawl ? 0.95f : bIsCrouched ? 1.7f : 2.5f)) return;
	Footfall(FMath::Clamp(Pace / 9.f, 0.2f, 1.4f));
	Walked = 0.f; A->PlayStep(On, bIsCrouched ? TEXT("soft") : Pace > 8.9f ? TEXT("run") : TEXT("walk"), bIsCrouched || Pace > 8.9f ? 1.f : FMath::Clamp(0.62f + 0.07f * Pace, 0.65f, 1.1f));
}

/** v2.20.16 (the user: "it should follow the players footsteps so one step outline, sloshy sound, and ripple from the initial step- per footstep"): the left foot, the right foot in turn: where it comes down, water there is stirred */
void AWTCCharacter::Footfall(float Hard)
{
	bLeftFoot = !bLeftFoot; AWTCWater* W = AWTCWater::Of(GetWorld()); if (!W) return;
	const float Way = static_cast<float>(GetActorRotation().Yaw); const FVector F = FRotator(0, Way, 0).Vector(), R(-F.Y, F.X, 0.0), V = GetVelocity().GetSafeNormal2D(); const double Out = bLeftFoot ? -1.0 : 1.0;
	W->Wade(Feet() + R * (Out * 0.3 * FT) + V * (0.55 * FMath::Min(Hard, 1.f) * FT), Way + static_cast<float>(Out) * 7.f, Hard);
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
