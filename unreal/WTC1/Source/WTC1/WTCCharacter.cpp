#include "WTCCharacter.h"

#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerInput.h"
#include "InputCoreTypes.h"
#include "WTCAudio.h"
#include "WTCCover.h"
#include "WTCDoor.h"
#include "WTCPlayerController.h"
#include "WTCSettings.h"
#include "WTCWays.h"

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
	constexpr float CLIMB = 5.2f, CLIMB_FAST = 8.5f;   // v2.7.10: up and down a ladder (Shift the faster)
	constexpr float REACH = 4.5f;                      // a ladder is taken from this near (level, to its rungs)
	constexpr float DOOR_REACH = 7.f;                  // a door is used from this near (along the view)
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
	// v2.7.13: the body stands on an edge only with its middle within 0.4 ft of it (Unreal lets it hang by its rim, 0.9 ft out: it walked across a
	// trench 1'-11" clear as if the cover were on), and a floor lower than a step does not hold it there
	M->PerchRadiusThreshold = (R - 0.4f) * FT;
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
	GetCapsuleComponent()->SetCapsuleRadius(R * FT);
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
	// v2.7.10: E uses what is in reach (a click too, but a click does not let go of a ladder)
	if (bKeys && Pressed(EKeys::E)) UseAs(true);
	else if (bMouse && Pressed(EKeys::LeftMouseButton)) UseAs(false);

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
			if (bSpace) Jump(); else StopJumping();
			AddMovementInput(In);
		}
		Steps(Speed);
	}
	bSpaceWas = bSpace;
	// what E does here (the viewer's line under the middle of the view)
	if (bGod) Hint.Reset();
	else if (LadderIdx >= 0) Hint = TEXT("W up   \u00B7   S down   \u00B7   E let go");
	else if (!Mv.IsSet() && LadderInReach() >= 0) Hint = TEXT("E   climb the ladder");
	else if (const AWTCDoor* D = DoorInView()) Hint = D->IsOpening() ? TEXT("E   close the door") : TEXT("E   open the door");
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
	Walked = 0.f; Fell = 0.f; bHaveLast = false;
}

bool AWTCCharacter::UseAs(bool bKeyE)
{
	// the viewer's order: a door looked at; else the ladder (E lets go of the one in hand; a click only takes hold)
	// (v2.7.13: or a trench's cover plate looked at: lifted aside, or put back)
	if (LadderIdx < 0 && !Mv.IsSet())
	{
		if (AWTCDoor* D = DoorInView()) { D->Toggle(); return true; }
		if (AWTCCover* C = CoverInView()) if (C->Use(this, Feet(), GetCapsuleComponent()->GetScaledCapsuleRadius(), bGod)) return true;
	}
	if (bGod) return false;
	UCharacterMovementComponent* M = GetCharacterMovement();
	if (LadderIdx >= 0)
	{
		if (!bKeyE) return false;
		LetGo(false); M->Velocity = FVector::ZeroVector; Walked = 0.f;
		return true;
	}
	const int32 I = LadderInReach();
	if (I < 0) return false;
	const FWTCLadder& L = Ways->Ladders[I];
	const FVector P = Feet();
	if (bIsCrouched) UnCrouch();
	LadderIdx = I; Walked = 0.f; Fell = 0.f;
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
		if (Dd < Bd && (Dd < 1.2 * FT || FVector2D::DotProduct(D, V) / FMath::Max(Dd, 1e-3) > 0.35)) { Bd = Dd; Best = I; }
	}
	return Best;
}

AActor* AWTCCharacter::InView() const
{
	const UWorld* W = GetWorld();
	if (!W || !Eyes) return nullptr;
	const FVector A = Eyes->GetComponentLocation(), B = A + Eyes->GetForwardVector() * (DOOR_REACH * FT);
	FHitResult H;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCUse), false, this);
	return W->LineTraceSingleByChannel(H, A, B, ECC_Visibility, Q) ? H.GetActor() : nullptr;
}

AWTCDoor* AWTCCharacter::DoorInView() const { return Cast<AWTCDoor>(InView()); }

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
		if (V.bOff) P.Z += 0.35f * FT * FMath::Sin(UE_PI * U);
		const FVector Was = Feet();
		SetFeet(P); M->Velocity = Dt > 0.f ? (P - Was) / Dt : FVector::ZeroVector;
		if (U >= 1.f)
		{
			const bool bOff = V.bOff;
			Mv.Reset();
			if (bOff) { LetGo(true); Fell = 0.f; }
			else Sound(TEXT("rung"), TEXT("walk"), 0.8f);
		}
		return;
	}
	if (!Ways || !Ways->Ladders.IsValidIndex(LadderIdx)) { LetGo(false); return; }
	if (bDrop) { LetGo(false); M->Velocity = FVector::ZeroVector; return; }
	const FWTCLadder& L = Ways->Ladders[LadderIdx];
	// straight up with W, straight down with S; a rung of each foot in turn, and its sound every other rung
	const float Dy = (FMath::Abs(F) > 0.15f ? F : 0.f) * (bFast ? CLIMB_FAST : CLIMB) * FT * Dt;
	FVector P(L.Hang.X, L.Hang.Y, Feet().Z + Dy);
	Walked += FMath::Abs(Dy) / FT;
	const float Every = 2.f * L.Rung / FT;
	if (Walked >= Every) { Walked -= Every; Sound(TEXT("rung"), TEXT("walk"), bFast ? 1.1f : 0.9f); }
	const FVector2D* End = P.Z >= L.Top ? &L.Head : P.Z <= L.Bottom ? &L.Foot : nullptr;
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
	return !W->OverlapBlockingTestByChannel(P + FVector(0.f, 0.f, Half + 4.f), FQuat::Identity, ECC_Pawn, FCollisionShape::MakeCapsule(R * FT - 2.f, Half - 2.f), Q);
}

void AWTCCharacter::Steps(float Speed)
{
	// a step's sound every stride (the viewer's: about 2 1/2 ft at a walk, longer at a run, shorter crouched; on stairs two risers' climb), and one on
	// landing from a fall; v2.7.14: on every ground, each gait its own takes, not one take played louder
	const UCharacterMovementComponent* M = GetCharacterMovement();
	const FVector P = Feet();
	if (!bHaveLast) { LastFeet = P; bHaveLast = true; return; }
	const FVector D = P - LastFeet;
	LastFeet = P;
	if (!(M->IsMovingOnGround() || ClimbIdx >= 0)) { Fell = FMath::Max(Fell, -static_cast<float>(M->Velocity.Z) / FT); return; }
	const FString On = GetUnderfoot();
	if (!On.IsEmpty()) LastOn = On;
	// (7 ft/s: a drop of 9"; less is a step down.  A jump lands at 12)
	if (Fell > 7.f) { Sound(On, TEXT("land"), FMath::Clamp(0.45f + Fell / 33.f, 0.6f, 1.45f)); Walked = 0.f; }
	else if (Fell > 4.f) { Sound(On, TEXT("walk"), 1.1f); Walked = 0.f; }
	Fell = 0.f;
	const float Dh = static_cast<float>(FVector2D(D.X, D.Y).Size()) / FT, Dv = static_cast<float>(D.Z) / FT;
	if (Dh > 10.f) return;   // moved by a script, not walked
	const bool bStairs = FMath::Abs(Dv) > 0.25f * Dh;
	Walked += bStairs ? FMath::Sqrt(Dh * Dh + Dv * Dv) : Dh;
	const float Every = bStairs ? 1.55f : Speed > 8.9f ? 3.6f : Speed < 2.3f ? 1.7f : 2.5f;
	if (Walked >= Every)
	{
		Walked = FMath::Fmod(Walked, Every);
		if (bIsCrouched) Sound(On, TEXT("soft"), 1.f);
		else if (Speed > 8.9f) Sound(On, TEXT("run"), 1.f);
		else Sound(On, TEXT("walk"), FMath::Clamp(0.62f + 0.07f * Speed, 0.65f, 1.2f));   // (the walk's 5.3 ft/s: 1)
	}
}

void AWTCCharacter::Sound(const FString& Kind, const TCHAR* Gait, float Gain)
{
	if (Kind.IsEmpty()) return;
	if (UWorld* W = GetWorld())
		if (UWTCAudio* A = W->GetSubsystem<UWTCAudio>()) A->PlayStep(Kind, Gait, Gain);
}

void AWTCCharacter::OnJumped_Implementation()
{
	Super::OnJumped_Implementation();
	Sound(LastOn, TEXT("jump"), 1.f);
	Walked = 0.f;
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

FString AWTCCharacter::TakeStepCounts()
{
	UWorld* W = GetWorld();
	UWTCAudio* A = W ? W->GetSubsystem<UWTCAudio>() : nullptr;
	return A ? A->TakeStepCounts() : FString();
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
