#include "WTCPlayerController.h"
#include "WTCFigure.h"

#include "WTCAudio.h"
#include "WTCBench.h"
#include "WTCCharacter.h"
#include "WTCClock.h"
#include "WTCLan.h"
#include "WTCMenu.h"
#include "WTCSettings.h"
#include "WTCSite.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "DynamicRHI.h"
#include "Engine/GameViewportClient.h"
#include "Framework/Application/SlateApplication.h"
#include "GenericPlatform/GenericWindow.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/PlayerStart.h"
#include "GeneralProjectSettings.h"
#include "HAL/PlatformTime.h"
#include "InputCoreTypes.h"
#include "Kismet/KismetSystemLibrary.h"
#include "HAL/PlatformMisc.h"
#include "Misc/App.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
#include "UnrealEngine.h"
#include "Widgets/SViewport.h"
#include "Widgets/SWindow.h"
#if PLATFORM_WINDOWS
#include "Windows/WindowsHWrapper.h"
#endif

namespace WTCOrbit
{
	// v2.0.22's panorama (src/main.ts orbit()), in the world model's feet (x, y up, z); in Unreal X = x, Y = z, Z = y, in cm (unreal/README.md)
	constexpr float FT = 30.48f;
	constexpr float CX = 108.f, CY = 30.f, CZ = 168.f;   // the point looked at, between the towers
	constexpr float R = 560.f, H = 150.f;                 // out and up
	constexpr float SPEED = 0.021f;                       // rad/s: once in about five minutes
	constexpr float HFOV_16_9 = 93.8f;                    // the viewer's 62 degrees vertical
}

namespace WTCInfo
{
	// data/floors.ts: the top of each level's slab, feet (Tower A, from the user's wtc_floors.xlsx); y = El - 302 (src/core/units.ts)
	constexpr float Y_DATUM = 302.f;
	float FloorEl(int32 F)
	{
		switch (F)
		{
		case -6: return 242.f; case -5: return 253.f; case -4: return 264.f; case -3: return 274.f; case -2: return 284.f; case -1: return 294.f;
		case 1: return 310.f; case 2: return 332.f; case 3: return 344.f; case 4: return 355.5f; case 5: return 367.f; case 6: return 378.5f;
		case 7: return 390.f; case 8: return 404.f; case 40: return 786.f; case 41: return 800.f; case 42: return 814.f; case 43: return 828.f;
		case 44: return 842.f; case 45: return 856.f; case 67: return 1120.f; case 74: return 1208.f; case 75: return 1222.f; case 76: return 1236.f;
		case 77: return 1250.f; case 78: return 1262.f; case 79: return 1276.f; case 106: return 1600.f; case 107: return 1614.f + 4.f / 12.f;
		case 108: return 1631.f + 10.f / 12.f; case 109: return 1645.f + 10.f / 12.f; case 110: return 1657.5f; case 111: return 1678.f + 2.f / 12.f;
		default: break;
		}
		if (F >= 9 && F <= 39) return 414.f + 12.f * (F - 9);
		if (F >= 46 && F <= 66) return 868.f + 12.f * (F - 46);
		if (F >= 68 && F <= 73) return 1136.f + 12.f * (F - 68);
		if (F >= 80 && F <= 105) return 1288.f + 12.f * (F - 80);
		return 0.f;
	}
	FString FloorName(int32 F)
	{
		if (F < 0) return F == -1 ? FString(TEXT("B1 (Service Level)")) : FString::Printf(TEXT("B%d (Sub-Level %d)"), -F, -F - 1);
		if (F == 1) return TEXT("1 (Concourse)");
		if (F == 111) return TEXT("Roof");
		return FString::FromInt(F);
	}
	/** the level a point at this elevation stands on: the highest whose slab is at most half a foot above it (src/main.ts drawHud) */
	int32 FloorAt(float El)
	{
		int32 Best = -6;
		for (int32 F = -6; F <= 111; ++F)
			if (F != 0 && FloorEl(F) <= El + 0.5f) Best = F;
		return Best;
	}
	/** 12'-3 1/2" (nearest 1/8"), src/core/units.ts fmtFt */
	FString FmtFt(float V)
	{
		const TCHAR* S = V < 0.f ? TEXT("-") : TEXT(""); V = FMath::Abs(V);
		int32 Ft = FMath::FloorToInt(V); int32 E = FMath::RoundToInt((V - Ft) * 12.f * 8.f);
		if (E >= 96) { ++Ft; E = 0; }
		static const TCHAR* Fr[8] = { TEXT(""), TEXT(" 1/8"), TEXT(" 1/4"), TEXT(" 3/8"), TEXT(" 1/2"), TEXT(" 5/8"), TEXT(" 3/4"), TEXT(" 7/8") };
		return FString::Printf(TEXT("%s%d'-%d%s\""), S, Ft, E / 8, Fr[E % 8]);
	}
	const TCHAR* LevelName(int32 L) { static const TCHAR* N[4] = { TEXT("Low"), TEXT("Medium"), TEXT("High"), TEXT("Epic") }; return L >= 0 && L <= 3 ? N[L] : TEXT("Custom"); }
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
	if (FSlateApplication::IsInitialized()) Holding = FSlateApplication::Get().OnPreTick().AddWeakLambda(this, [this](float) { HoldMouse(); });   // (Slate's own time: it runs on while the walk is paused)
	if (UWTCSettings* S = UWTCSettings::Get()) if (GetNetMode() != NM_Client) S->SetHostMask(-1);   // v2.14.11: home again: its own layers
	if (UWTCSettings* S = UWTCSettings::Get()) S->OnGameStarted();   // a first run: the project's defaults applied and written
	ApplyToWorld();   // v2.7.9: the kept layers, view and volumes, from the start
	if (UGameViewportClient* VC = GetWorld()->GetGameViewport())
	{
		SAssignNew(Menu, SWTCMenu).Owner(this).Version(GetDefault<UGeneralProjectSettings>()->ProjectVersion);
		VC->AddViewportWidgetContent(Menu.ToSharedRef(), 10);
	}
	ShowMainMenu();
	if (UWTCLan* L = UWTCLan::Get(this)) if (GetNetMode() != NM_Client && L->TakeNews()) OpenMenuPanel(TEXT("lan"));   // v2.14.11: why the visit is over
	// started with -wtclan=host, or -wtclan=<code>: at once into the walk, open to others, or to the host (the packaged game's test; a shortcut on the desktop)
	static bool bAsked = false;
	if (FString How; !bAsked && FParse::Value(FCommandLine::Get(), TEXT("wtclan="), How))
	{
		bAsked = true;
		if (How == TEXT("host")) { Explore(); Lan(TEXT("host")); }
		else { OpenMenuPanel(TEXT("lan")); Lan(TEXT("join ") + How); }
	}
	Arrive();
}

void AWTCPlayerController::EndPlay(const EEndPlayReason::Type Reason)
{
	if (FSlateApplication::IsInitialized()) FSlateApplication::Get().OnPreTick().Remove(Holding);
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

namespace
{
	/** the user's own window, not a test's (those run beside whatever the user does, and must never take their pointer: run.py sets WTC_RUN; WTC_HOLD=1 tries the hold itself) */
	bool MayHold()
	{
		static const bool b = FPlatformMisc::GetEnvironmentVariable(TEXT("WTC_RUN")).IsEmpty() && !FParse::Param(FCommandLine::Get(), TEXT("wtcbench"))
			|| FPlatformMisc::GetEnvironmentVariable(TEXT("WTC_HOLD")) == TEXT("1");
		return b;
	}
}

bool AWTCPlayerController::IsMouseHeld() const
{
	// (asked of Windows itself: is the pointer kept in less than all its screens together)
#if PLATFORM_WINDOWS
	RECT R; if (!::GetClipCursor(&R)) return false;
	return R.right - R.left < ::GetSystemMetrics(SM_CXVIRTUALSCREEN) || R.bottom - R.top < ::GetSystemMetrics(SM_CYVIRTUALSCREEN);
#else
	return false;
#endif
}

void AWTCPlayerController::HoldMouse()
{
	// v2.19.0, item 90: whatever the walk, the systems' menu, Tab or a click left of Unreal's own lock (it lets go with each change of the input's mode, and takes hold again only with a press on the view), the pointer
	// stays in the game's view while the game is the window in front: in the walk always, in the menus when the game fills the screen (in a window they leave it free for the window's own frame).
	// Alt+Tab, or another window coming to the front, lets it go.
	if (!FSlateApplication::IsInitialized() || !MayHold()) return;
	FSlateApplication& A = FSlateApplication::Get();
	const TSharedPtr<SViewport> V = GEngine && GEngine->GameViewport ? GEngine->GameViewport->GetGameViewportWidget() : nullptr;
	if (!V.IsValid()) return;
	const TSharedPtr<SWindow> W = GEngine->GameViewport->GetWindow();
	const bool bFront = A.IsActive() && W.IsValid() && W->GetNativeWindow().IsValid() && W->GetNativeWindow()->IsForegroundWindow();
	const bool bWant = bFront && (State == EState::Play || GSystemResolution.WindowMode != EWindowMode::Windowed);
	if (bWant && !IsMouseHeld()) A.ProcessExternalReply(FWidgetPath(), FReply::Handled().LockMouseToWidget(V.ToSharedRef()));   // (the user's own LockCursor is closed to us: a reply does it)
	else if (!bWant && bHeld) A.ProcessExternalReply(FWidgetPath(), FReply::Handled().ReleaseMouseLock());
	bHeld = bWant;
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
	Freeze(false);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Main);
	if (OrbitCam) SetViewTarget(OrbitCam);
	MenuInput();
}

void AWTCPlayerController::Explore()
{
	State = EState::Play;
	bMouseFree = false;
	Freeze(false);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Off);
	if (UWTCClock* K = GetWorld()->GetSubsystem<UWTCClock>()) { K->bHold = false; K->EyeAtOnce(); }   // v2.14.10: the day runs; the eye is here at once
	// as the viewer: a walk starts at the spawn, standing
	if (AWTCCharacter* C = Cast<AWTCCharacter>(GetPawn()))
	{
		if (AGameModeBase* GM = GetWorld()->GetAuthGameMode())
			if (AActor* Start = GM->FindPlayerStart(this)) C->Respawn(Start->GetActorLocation(), Start->GetActorRotation());
		if (GetNetMode() == NM_Client)   // v2.14.11: (the rules, which know the start, are the host's)
			for (TActorIterator<APlayerStart> It(GetWorld()); It; ++It) { C->Respawn(It->GetActorLocation(), It->GetActorRotation()); break; }
		// v2.14.3: with the structure's concrete hidden there is no floor at the concourse to start on: B6, on the ground
		const UWTCSettings* S = UWTCSettings::Get();
		if (S && !S->IsLayerShown(TEXT("concrete")))
			for (TActorIterator<AWTCStops> It(GetWorld()); It; ++It)
			{
				C->Respawn(It->Spawn.Eye - FVector(0., 0., (5.4 - 5.9 / 2.) * 30.48), FRotator(0.f, It->Spawn.Look.Yaw, 0.f));
				break;
			}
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
	Freeze(true);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Pause);
	MenuInput();
}

void AWTCPlayerController::Resume()
{
	if (State != EState::Pause) return;
	State = EState::Play;
	Freeze(false);
	if (Menu.IsValid()) Menu->SetMode(SWTCMenu::EMode::Off);
	SetInputMode(FInputModeGameOnly());
	SetShowMouseCursor(false);
	FlushPressedKeys();
	ResumedAt = GetWorld()->GetRealTimeSeconds();   // the Esc that resumed must not pause again
}

void AWTCPlayerController::Freeze(bool bOn)
{
	if (GetNetMode() == NM_Standalone) SetPause(bOn);
	else if (GetNetMode() == NM_ListenServer && GetWorld()->IsPaused()) SetPause(false);
}

void AWTCPlayerController::AcknowledgePossession(APawn* P)
{
	Super::AcknowledgePossession(P);
	Arrive();
}

void AWTCPlayerController::Arrive()
{
	// v2.14.11: a visitor is let in: straight into the walk, at the start (the body and the menus may come in either order)
	if (GetNetMode() != NM_Client || !GetPawn() || !Menu.IsValid() || !HasActorBegunPlay() || bArrived) return;
	bArrived = true;
	ApplyToWorld();
	Explore();
}

void AWTCPlayerController::OpenLan()
{
	if (State == EState::Play) { PauseWalk(); if (Menu.IsValid()) Menu->OpenLan(true); }
	else if (Menu.IsValid()) Menu->OpenLan(false);
}

FString AWTCPlayerController::Lan(const FString& Command)
{
	UWTCLan* L = UWTCLan::Get(this);
	if (!L) return FString();
	FString Do = Command, With;
	Command.Split(TEXT(" "), &Do, &With);
	if (Do == TEXT("host")) L->Host();
	else if (Do == TEXT("stop")) L->Stop();
	else if (Do == TEXT("join")) L->Join(With);
	else if (Do == TEXT("leave")) L->Leave();
	else if (Do == TEXT("name")) { if (UWTCSettings* S = UWTCSettings::Get()) { S->SetPlayerName(With); S->Save(); } }
	else if (Do == TEXT("shirt")) { if (UWTCSettings* S = UWTCSettings::Get()) { S->ShirtColour = UWTCFigure::Shirts()[FMath::Clamp(FCString::Atoi(*With), 0, UWTCFigure::Shirts().Num() - 1)]; S->Save(); } }
	static const TCHAR* N[] = { TEXT("off"), TEXT("hosting"), TEXT("joining"), TEXT("visiting") };
	return FString::Printf(TEXT("%s %s | %s | %s"), N[static_cast<int32>(L->GetState())], *L->GetCode(), *FString::Join(L->GetNames(), TEXT(", ")), *L->GetMessage());
}

float AWTCPlayerController::GetDaySpeed() const
{
	if (GetNetMode() == NM_Client)
	{
		const AWTCGameState* G = GetWorld()->GetGameState<AWTCGameState>();
		return G ? G->GetHostSpeed() : 0.f;
	}
	const UWTCClock* K = GetWorld()->GetSubsystem<UWTCClock>();
	const bool bRuns = State == EState::Play || GetNetMode() == NM_ListenServer;
	return bRuns && K && !K->bHold ? UWTCSettings::Read().DaySpeed : 0.f;
}

void AWTCPlayerController::ShowSystems(bool bOn)
{
	if (!Menu.IsValid() || State != EState::Play) return;
	Menu->ShowSystems(bOn);
	SetMouseFree(bOn);
}

void AWTCPlayerController::OpenSystemsAt(int32 Tab, const TArray<FString>& Groups)
{
	ShowSystems(true);
	if (Menu.IsValid()) Menu->SystemsAt(Tab, Groups);
}

bool AWTCPlayerController::AreSystemsOpen() const { return Menu.IsValid() && Menu->IsSystemsOpen(); }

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
	FString W = Which.ToLower(), Panel, Tab;
	if (W.Split(TEXT("/"), &Panel, &Tab)) { W = Panel; Menu->SetOptionsTab(SWTCMenu::TabIndex(Tab)); }   // "options/controls": at a tab
	if (W == TEXT("lan")) { Menu->OpenLan(false); return; }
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
		case SWTCMenu::EPanel::Options: S += TEXT("/options/") + SWTCMenu::TabName(Menu->GetOptionsTab()); break;
		case SWTCMenu::EPanel::Credits: S += TEXT("/credits"); break;
		case SWTCMenu::EPanel::Lan: S += TEXT("/lan"); break;
		default: break;
		}
	}
	return S;
}

void AWTCPlayerController::ExitGame()
{
	UKismetSystemLibrary::QuitGame(this, this, EQuitPreference::Quit, false);
}

bool AWTCPlayerController::SetOption(const FString& Name, float Value)
{
	UWTCSettings* S = UWTCSettings::Get();
	if (!S || !S->SetOption(Name, Value, true)) return false;
	ApplyToWorld();
	return true;
}

void AWTCPlayerController::SetOptionLive(const FString& Name, float Value, bool bSave)
{
	if (UWTCSettings* S = UWTCSettings::Get())
	{
		S->SetOption(Name, Value, bSave);
		ApplyToWorld();
	}
}

float AWTCPlayerController::GetOption(const FString& Name) const
{
	const UWTCSettings* S = UWTCSettings::Get();
	return S ? S->GetOption(Name) : -2.f;
}

void AWTCPlayerController::ResetOptions()
{
	if (UWTCSettings* S = UWTCSettings::Get()) S->ResetOptions();
	ApplyToWorld();
}

void AWTCPlayerController::ApplyToWorld()
{
	// the field of view at once, also on the pause menu (the body does not tick while the game is paused)
	if (AWTCCharacter* C = Cast<AWTCCharacter>(GetPawn())) C->ApplySettings();
	const UWTCSettings& S = UWTCSettings::Read();
	if (UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>()) Site->Apply(S);
	if (UWTCAudio* Audio = GetWorld()->GetSubsystem<UWTCAudio>()) Audio->Apply(S);
}

int32 AWTCPlayerController::CountSitePieces(const FString& Layer, int32 What) const
{
	const UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>();
	return Site ? Site->Count(Layer, What) : -1;
}

FVector2D AWTCPlayerController::GetExposure() const
{
	const UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>();
	return Site ? Site->GetExposure() : FVector2D::ZeroVector;
}

bool AWTCPlayerController::IsPlainView() const
{
	const UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>();
	return Site && Site->IsPlain();
}

float AWTCPlayerController::GetViewSwapMs() const
{
	const UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>();
	return Site ? static_cast<float>(Site->GetLastSwapSeconds() * 1000.0) : -1.f;
}

void AWTCPlayerController::PlayInterfaceSound(int32 Which)
{
	if (const UWTCAudio* Audio = GetWorld()->GetSubsystem<UWTCAudio>()) Audio->PlayInterface(Which);
}

float AWTCPlayerController::GetPlayedVolume(const FString& Category) const
{
	const UWTCAudio* Audio = GetWorld()->GetSubsystem<UWTCAudio>();
	return Audio ? Audio->GetPlayedVolume(Category.ToLower()) : -1.f;
}

FString AWTCPlayerController::GetLookedAt() const
{
	if (!PlayerCameraManager) return FString();
	const FVector From = PlayerCameraManager->GetCameraLocation(), To = From + PlayerCameraManager->GetCameraRotation().Vector() * 100000.f;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCLookedAt), true, GetPawn());
	FHitResult H;
	if (!GetWorld()->LineTraceSingleByChannel(H, From, To, ECC_Visibility, Q)) return FString();
	const UStaticMeshComponent* C = Cast<UStaticMeshComponent>(H.GetComponent());
	const FString Name = C && C->GetStaticMesh() ? C->GetStaticMesh()->GetName() : (H.GetComponent() ? H.GetComponent()->GetName() : FString(TEXT("?")));
	return FString::Printf(TEXT("%s %.4f %.4f %.4f %.1f"), *Name, H.ImpactNormal.X, H.ImpactNormal.Y, H.ImpactNormal.Z, H.Distance);
}

FSlateSound AWTCPlayerController::GetMenuSound(bool bClick) const
{
	const UWTCAudio* Audio = GetWorld() ? GetWorld()->GetSubsystem<UWTCAudio>() : nullptr;
	return Audio ? (bClick ? Audio->GetClick() : Audio->GetTick()) : FSlateSound();
}

void AWTCPlayerController::SetTimeOfDay(int32 Seconds)
{
	if (GetNetMode() == NM_Client) return;   // v2.14.11: a visitor's clock is the host's
	if (UWTCClock* C = GetWorld()->GetSubsystem<UWTCClock>()) C->SetTime(Seconds);
}

int32 AWTCPlayerController::GetTimeOfDay() const
{
	const UWTCClock* C = GetWorld()->GetSubsystem<UWTCClock>();
	return C ? C->GetTime() : -1;
}

FString AWTCPlayerController::GetClockText() const
{
	const UWTCClock* C = GetWorld() ? GetWorld()->GetSubsystem<UWTCClock>() : nullptr;
	return C ? C->GetText() : FString();
}

FVector2D AWTCPlayerController::GetSunAngles() const
{
	const UWTCClock* C = GetWorld()->GetSubsystem<UWTCClock>();
	return C ? C->GetSun() : FVector2D::ZeroVector;
}

FString AWTCPlayerController::PointAtClock(const FString& Kind, float Amount)
{
	return Menu.IsValid() ? Menu->PointAtClock(Kind, Amount) : FString();
}

FString AWTCPlayerController::GetHintText() const
{
	const AWTCCharacter* C = State == EState::Play ? Cast<AWTCCharacter>(GetPawn()) : nullptr;
	return C ? C->GetHint() : FString();
}

bool AWTCPlayerController::IsInfoShown() const
{
	return State == EState::Play && UWTCSettings::Read().bShowInfo;
}

void AWTCPlayerController::UpdateInfo(float DeltaTime)
{
	using namespace WTCInfo;
	InfoSum += FApp::GetDeltaTime(); ++InfoFrames;   // (the real frame time: the game's DeltaTime stops on the pause menu)
	const double Now = FPlatformTime::Seconds();
	if (Now - InfoAt < 0.2) return;
	InfoAt = Now;
	const double Frame = InfoFrames > 0 ? InfoSum / InfoFrames : 0.0;
	InfoSum = 0.0; InfoFrames = 0;
	const double Gpu = FPlatformTime::ToMilliseconds(RHIGetGPUFrameCycles(0));
	const UWTCSettings& S = UWTCSettings::Read();
	const float Fps = S.GetOption(TEXT("fps"));
	const FString Limit = Fps < 0.f ? FString(TEXT("vsync")) : Fps > 0.f ? FString::Printf(TEXT("limit %.0f"), Fps) : FString(TEXT("no limit"));
	const int32 Preset = FMath::RoundToInt(S.GetOption(TEXT("preset")));
	FString At = TEXT("-");
	bool bGod = false;
	if (const AWTCCharacter* C = Cast<AWTCCharacter>(GetPawn()))
	{
		// the feet (src/main.ts: the eye less 5.4 ft): Unreal's X, Y, Z are the world model's x, z, y in cm
		// (Unreal keeps a walking body 2 cm over the floor: taken out, as for the eyes)
		const UCharacterMovementComponent* M = C->GetCharacterMovement();
		const float Gap = M && M->IsMovingOnGround() ? M->CurrentFloor.GetDistanceToFloor() : 0.f;
		const FVector P = C->GetActorLocation() - FVector(0.f, 0.f, C->GetCapsuleComponent()->GetScaledCapsuleHalfHeight() + Gap);
		const float X = P.X / 30.48f, Z = P.Y / 30.48f, El = P.Z / 30.48f + Y_DATUM;
		At = FString::Printf(TEXT("x %.1f  z %.1f  El %s  (%s level)"), X, Z, *FmtFt(El), *FloorName(FloorAt(El)));
		bGod = C->IsGod();
	}
	InfoText = FString::Printf(TEXT("1 WTC \u00B7 v%s \u00B7 SITE \u00B7 Unreal Engine 5.9\n")
		TEXT("render  %s \u00B7 %dx%d at %.0f%% \u00B7 %.0f fps (%s) \u00B7 frame %.1f ms \u00B7 GPU %.1f ms\n")
		TEXT("at      %s%s"),
		*GetDefault<UGeneralProjectSettings>()->ProjectVersion,
		LevelName(Preset), GSystemResolution.ResX, GSystemResolution.ResY, S.GetOption(TEXT("resolution")),
		Frame > 0.0 ? 1.0 / Frame : 0.0, *Limit, Frame * 1000.0, Gpu,
		*At, bGod ? TEXT("  \u00B7 GOD") : TEXT(""));
	// v2.14.11: who is here
	if (const UWTCLan* L = UWTCLan::Get(this); L && L->GetState() != EWTCLan::Off)
		InfoText += (L->GetState() == EWTCLan::Hosting ? TEXT("\nLAN     hosting \u00B7 ") + L->GetCode() + TEXT(" \u00B7 ") : FString(TEXT("\nLAN     visiting \u00B7 "))) + FString::Join(L->GetNames(), TEXT(", "));
}

void AWTCPlayerController::PlayerTick(float DeltaTime)
{
	Super::PlayerTick(DeltaTime);
	UpdateInfo(DeltaTime);
	if (UWTCSite* Site = GetWorld()->GetSubsystem<UWTCSite>(); Site && PlayerCameraManager) Site->SeeMirrors(PlayerCameraManager->GetCameraLocation());
	// v2.14.10: the day goes on
	if (UWTCClock* K = GetWorld()->GetSubsystem<UWTCClock>()) K->Advance(DeltaTime * GetDaySpeed());
	if (State == EState::Menu)
	{
		Orbit = FMath::Fmod(Orbit + DeltaTime * WTCOrbit::SPEED, 2.f * UE_PI);
		PlaceOrbitCam();
		if (OrbitCam && GetViewTarget() != OrbitCam) SetViewTarget(OrbitCam);
	}
	else if (State == EState::Play)
	{
		// Esc pauses; Tab frees the mouse or takes it back; a click on the view takes it back too
		if (WasInputKeyJustPressed(EKeys::Escape) && GetWorld()->GetRealTimeSeconds() - ResumedAt > 0.25) { if (Menu.IsValid() && Menu->IsSystemsOpen()) { ShowSystems(false); return; } PauseWalk(); return; }
		if (WasInputKeyJustPressed(EKeys::V)) ShowSystems(!(Menu.IsValid() && Menu->IsSystemsOpen()));   // v2.18.5
		if (WasInputKeyJustPressed(EKeys::L)) { OpenLan(); return; }
		if (WasInputKeyJustPressed(EKeys::Tab)) SetMouseFree(!bMouseFree);
		else if (bMouseFree && WasInputKeyJustPressed(EKeys::LeftMouseButton)) SetMouseFree(false);
	}
}
