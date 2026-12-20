#include "WTCPlayerController.h"

#include "WTCCharacter.h"
#include "WTCMenu.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Engine/GameViewportClient.h"
#include "Engine/World.h"
#include "GameFramework/GameModeBase.h"
#include "GeneralProjectSettings.h"
#include "InputCoreTypes.h"
#include "Kismet/KismetSystemLibrary.h"

namespace WTCOrbit
{
	// v2.0.22's panorama (src/main.ts orbit()), in the world model's feet (x, y up, z); in Unreal X = x, Y = z, Z = y, in cm (unreal/README.md)
	constexpr float FT = 30.48f;
	constexpr float CX = 108.f, CY = 30.f, CZ = 168.f;   // the point looked at, between the towers
	constexpr float R = 560.f, H = 150.f;                 // out and up
	constexpr float SPEED = 0.021f;                       // rad/s: once in about five minutes
	constexpr float HFOV_16_9 = 93.8f;                    // the viewer's 62 degrees vertical
}

AWTCPlayerController::AWTCPlayerController()
{
	bAutoManageActiveCameraTarget = false;   // the view is the circling camera on the menu, the body's eyes in the walk
}

void AWTCPlayerController::BeginPlay()
{
	Super::BeginPlay();
	if (!IsLocalController()) return;
	FActorSpawnParameters P;
	P.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	OrbitCam = GetWorld()->SpawnActor<ACameraActor>(ACameraActor::StaticClass(), FTransform::Identity, P);
	if (OrbitCam)
	{
		UCameraComponent* Cam = OrbitCam->GetCameraComponent();
		Cam->SetFieldOfView(WTCOrbit::HFOV_16_9);
		Cam->SetAspectRatio(16.f / 9.f);
		Cam->SetConstraintAspectRatio(false);
	}
	PlaceOrbitCam();
	if (UGameViewportClient* VC = GetWorld()->GetGameViewport())
	{
		SAssignNew(Menu, SWTCMenu).Owner(this).Version(GetDefault<UGeneralProjectSettings>()->ProjectVersion);
		VC->AddViewportWidgetContent(Menu.ToSharedRef(), 10);
	}
	ShowMainMenu();
}

void AWTCPlayerController::EndPlay(const EEndPlayReason::Type Reason)
{
	if (Menu.IsValid())
	{
		if (UGameViewportClient* VC = GetWorld() ? GetWorld()->GetGameViewport() : nullptr) VC->RemoveViewportWidgetContent(Menu.ToSharedRef());
		Menu.Reset();
	}
	Super::EndPlay(Reason);
}

void AWTCPlayerController::PlaceOrbitCam()
{
	using namespace WTCOrbit;
	if (!OrbitCam) return;
	const FVector Pos(FT * (CX + FMath::Sin(Orbit) * R), FT * (CZ + FMath::Cos(Orbit) * R), FT * H);
	const FVector At(FT * CX, FT * CZ, FT * CY);
	OrbitCam->SetActorLocationAndRotation(Pos, (At - Pos).Rotation());
}

void AWTCPlayerController::MenuInput()
{
	FInputModeUIOnly M;
	if (Menu.IsValid()) M.SetWidgetToFocus(Menu);
	M.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);
	SetInputMode(M);
	SetShowMouseCursor(true);
}

void AWTCPlayerController::ShowMainMenu()
{
	State = EState::Menu;
	bMouseFree = false;
	SetPause(false);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Main);
	if (OrbitCam) SetViewTarget(OrbitCam);
	MenuInput();
}

void AWTCPlayerController::Explore()
{
	State = EState::Play;
	bMouseFree = false;
	SetPause(false);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Off);
	// as the viewer: a walk starts at the spawn, standing
	if (AWTCCharacter* C = Cast<AWTCCharacter>(GetPawn()))
	{
		if (AGameModeBase* GM = GetWorld()->GetAuthGameMode())
			if (AActor* Start = GM->FindPlayerStart(this)) C->Respawn(Start->GetActorLocation(), Start->GetActorRotation());
	}
	if (GetPawn()) SetViewTarget(GetPawn());
	SetInputMode(FInputModeGameOnly());
	SetShowMouseCursor(false);
	FlushPressedKeys();
}

void AWTCPlayerController::PauseWalk()
{
	if (State != EState::Play) return;
	State = EState::Pause;
	bMouseFree = false;
	SetPause(true);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Pause);
	MenuInput();
}

void AWTCPlayerController::Resume()
{
	if (State != EState::Pause) return;
	State = EState::Play;
	SetPause(false);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Off);
	SetInputMode(FInputModeGameOnly());
	SetShowMouseCursor(false);
	FlushPressedKeys();
	ResumedAt = GetWorld()->GetRealTimeSeconds();   // the Esc that resumed must not pause again
}

void AWTCPlayerController::SetMouseFree(bool bFree)
{
	if (State != EState::Play) return;
	bMouseFree = bFree;
	if (bFree)
	{
		FInputModeGameAndUI M;
		M.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);
		M.SetHideCursorDuringCapture(false);
		SetInputMode(M);
		SetShowMouseCursor(true);
	}
	else
	{
		SetInputMode(FInputModeGameOnly());
		SetShowMouseCursor(false);
	}
}

void AWTCPlayerController::OpenMenuPanel(const FString& Which)
{
	if (!Menu.IsValid()) return;
	const FString W = Which.ToLower();
	Menu->OpenPanel(W == TEXT("experience") ? SWTCMenu::EPanel::Experience : W == TEXT("options") ? SWTCMenu::EPanel::Options
		: W == TEXT("credits") ? SWTCMenu::EPanel::Credits : SWTCMenu::EPanel::None);
}

FString AWTCPlayerController::GetMenuState() const
{
	FString S = State == EState::Menu ? TEXT("menu") : State == EState::Play ? TEXT("play") : TEXT("pause");
	if (bMouseFree) S += TEXT("/free");
	if (Menu.IsValid())
	{
		switch (Menu->GetPanel())
		{
		case SWTCMenu::EPanel::Experience: S += TEXT("/experience"); break;
		case SWTCMenu::EPanel::Options: S += TEXT("/options"); break;
		case SWTCMenu::EPanel::Credits: S += TEXT("/credits"); break;
		default: break;
		}
	}
	return S;
}

void AWTCPlayerController::ExitGame()
{
	UKismetSystemLibrary::QuitGame(this, this, EQuitPreference::Quit, false);
}

void AWTCPlayerController::PlayerTick(float DeltaTime)
{
	Super::PlayerTick(DeltaTime);
	if (State == EState::Menu)
	{
		Orbit = FMath::Fmod(Orbit + DeltaTime * WTCOrbit::SPEED, 2.f * UE_PI);
		PlaceOrbitCam();
		if (OrbitCam && GetViewTarget() != OrbitCam) SetViewTarget(OrbitCam);
	}
	else if (State == EState::Play)
	{
		// Esc pauses; Tab frees the mouse or takes it back; a click on the view takes it back too
		if (WasInputKeyJustPressed(EKeys::Escape) && GetWorld()->GetRealTimeSeconds() - ResumedAt > 0.25) { PauseWalk(); return; }
		if (WasInputKeyJustPressed(EKeys::Tab)) SetMouseFree(!bMouseFree);
		else if (bMouseFree && WasInputKeyJustPressed(EKeys::LeftMouseButton)) SetMouseFree(false);
	}
}
