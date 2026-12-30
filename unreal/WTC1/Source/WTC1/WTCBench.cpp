#include "WTCBench.h"
#include "WTCWater.h"

#include "WTCAudio.h"
#include "WTCCharacter.h"
#include "WTCDoor.h"
#include "WTCPlayerController.h"
#include "Components/SceneComponent.h"
#include "Engine/DirectionalLight.h"
#include "Engine/RectLight.h"
#include "Components/LightComponent.h"
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "HAL/IConsoleManager.h"
#include "HAL/PlatformMemory.h"
#include "Misc/App.h"
#include "Misc/CommandLine.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "RenderTimer.h"
#include "DynamicRHI.h"
#include "UnrealClient.h"
#include "Engine/GameViewportClient.h"
#include "Framework/Application/SlateApplication.h"
#include "HAL/PlatformApplicationMisc.h"
#include "Input/Events.h"
#include "Layout/WidgetPath.h"
#include "Widgets/SWindow.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCBench, Log, All);

namespace
{
	constexpr float HOLD = 4.f, MOVE = 3.f, SWEEP = 6.f, SHOT_AT = 2.5f, SKIP = 0.25f;

	double UnixNow() { return (FDateTime::UtcNow() - FDateTime(1970, 1, 1)).GetTotalSeconds(); }
	FString Q(const FString& S) { return TEXT("\"") + S.Replace(TEXT("\\"), TEXT("\\\\")).Replace(TEXT("\""), TEXT("\\\"")) + TEXT("\""); }
	float Pct(TArray<float> V, float P) { if (V.IsEmpty()) return 0.f; V.Sort(); return V[FMath::Min(V.Num() - 1, static_cast<int32>(P * V.Num()))]; }
	float Mean(const TArray<float>& V) { double S = 0.0; for (float X : V) S += X; return V.IsEmpty() ? 0.f : static_cast<float>(S / V.Num()); }
	int32 CVarInt(const TCHAR* Name) { const IConsoleVariable* V = IConsoleManager::Get().FindConsoleVariable(Name); return V ? V->GetInt() : -1; }
	const TCHAR* Config()
	{
#if UE_BUILD_SHIPPING
		return TEXT("Shipping");
#elif UE_BUILD_TEST
		return TEXT("Test");
#elif UE_BUILD_DEVELOPMENT
		return WITH_EDITOR ? TEXT("Editor") : TEXT("Development");
#else
		return TEXT("Debug");
#endif
	}
	/** v2.7.14: the shown buttons under a widget, in order */
	void Buttons(const TSharedRef<SWidget>& W, TArray<TSharedRef<SWidget>>& Into)
	{
		if (!W->GetVisibility().IsVisible()) return;
		const FVector2D S(W->GetTickSpaceGeometry().GetAbsoluteSize());
		if (W->GetType().ToString().EndsWith(TEXT("Button")) && S.X > 4.0 && S.Y > 4.0) Into.Add(W);
		if (FChildren* C = W->GetChildren()) for (int32 K = 0; K < C->Num(); ++K) Buttons(C->GetChildAt(K), Into);
	}
}

AWTCStops::AWTCStops()
{
	PrimaryActorTick.bCanEverTick = false;
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetActorHiddenInGame(true);
}

bool UWTCBench::ShouldCreateSubsystem(UObject* Outer) const
{
	const UWorld* W = Cast<UWorld>(Outer);
	return W && W->WorldType == EWorldType::Game && (FParse::Param(FCommandLine::Get(), TEXT("wtcbench")) || FParse::Param(FCommandLine::Get(), TEXT("wtcsmoke")) || FParse::Param(FCommandLine::Get(), TEXT("wtcsound")));
}

bool UWTCBench::Start()
{
	UWorld* W = GetWorld();
	AWTCPlayerController* C = W ? Cast<AWTCPlayerController>(W->GetFirstPlayerController()) : nullptr;
	if (!C) return false;
	PC = C;
	const TCHAR* Cmd = FCommandLine::Get();
	bSmoke = FParse::Param(Cmd, TEXT("wtcsmoke")) && !FParse::Param(Cmd, TEXT("wtcbench"));
	bSound = FParse::Param(Cmd, TEXT("wtcsound"));
	bShots = !FParse::Param(Cmd, TEXT("wtcnoshots"));
	if (!FParse::Value(Cmd, TEXT("wtcout="), Out)) Out = FPaths::ProjectSavedDir() / TEXT("WTCBench");
	FPaths::NormalizeDirectoryName(Out);
	IFileManager::Get().MakeDirectory(*Out, true);
	FParse::Value(Cmd, TEXT("wtcwarm="), Warm);
	for (TActorIterator<AWTCStops> It(W); It; ++It) { Stops = *It; break; }
	for (TActorIterator<ADirectionalLight> It(W); It; ++It) { Sun = *It; SunRot = It->GetActorRotation(); break; }
	FirstFrame = FPlatformTime::Seconds() - GStartTime;
	UE_LOG(LogWTCBench, Display, TEXT("%s: %s build, out %s, the first frame %.1f s after the start"), bSound ? TEXT("sound") : bSmoke ? TEXT("smoke") : TEXT("bench"), Config(), *Out, FirstFrame);
	if (bSound)
	{
		FApp::SetUnfocusedVolumeMultiplier(1.f);   // (this check only: heard without the focus, so that it need not be taken from whoever is at the desk)
		PlanSound(); return true;
	}

	if (bSmoke)
	{
		Plan.Add({ TEXT("menu"), TEXT("the main menu"), 8.f });
		Plan.Add({ TEXT("explore"), TEXT("Explore"), 4.f });
		Plan.Add({ TEXT("walk"), TEXT("a walk"), 3.f });
		Plan.Add({ TEXT("door"), TEXT("Stair 3's door at B6 opened, by the lamps' light"), 6.f });   // v2.15.16
		Plan.Add({ TEXT("shut"), TEXT("and shut by its closer"), 7.f });
		Plan.Add({ TEXT("person"), TEXT("the figure from before, the mop in its hands, a sprinkler running behind it"), 9.f });   // v2.20.17
		Plan.Add({ TEXT("night"), TEXT("the clock dragged to 11 at night"), 4.f });   // v2.8.9
		Plan.Add({ TEXT("morning"), TEXT("and back to 8 in the morning"), 1.f });
		Plan.Add({ TEXT("plain"), TEXT("the True-Color view"), 3.f });
		Plan.Add({ TEXT("lit"), TEXT("lit again"), 1.f });
		return true;
	}
	// as bench.py: past the menu into the walk, the body flying with its eyes put at each stop; the options and console settings asked for
	C->Explore(); C->SetMouseFree(true);
	Body = Cast<AWTCCharacter>(C->GetPawn());
	if (Body.IsValid()) Body->Drive(0.f, 0.f, false, false, false);
	FString Opts, Exec;
	FParse::Value(Cmd, TEXT("wtcoptions="), Opts);
	C->SetOption(TEXT("fps"), 0.f);   // as bench.py: no limit, no vertical sync (the game's own setting: what t.MaxFPS 0 and r.VSync 0 do)
	GEngine->Exec(W, TEXT("t.MaxFPS 0")); GEngine->Exec(W, TEXT("r.VSync 0"));
	if (!Opts.Contains(TEXT("preset"))) GEngine->Exec(W, TEXT("r.ScreenPercentage 100"));   // (a preset sets its own resolution)
	if (!Opts.IsEmpty())
	{
		TArray<FString> Parts; Opts.ParseIntoArray(Parts, TEXT(";"));
		for (const FString& P : Parts) { FString N, V; if (P.TrimStartAndEnd().Split(TEXT("="), &N, &V)) Notes.Add(FString::Printf(TEXT("option %s=%s: %d"), *N, *V, C->SetOption(N.TrimStartAndEnd(), FCString::Atof(*V)) ? 1 : 0)); }
	}
	if (FParse::Value(Cmd, TEXT("wtcexec="), Exec))
	{
		TArray<FString> Parts; Exec.ParseIntoArray(Parts, TEXT(";"));
		for (const FString& P : Parts) { GEngine->Exec(W, *P.TrimStartAndEnd()); Notes.Add(TEXT("console ") + P.TrimStartAndEnd()); }
	}
	const int32 N = Stops.IsValid() ? Stops->Stops.Num() : 0;
	if (!N || !Body.IsValid()) { Notes.Add(TEXT("no stops or no walking body: nothing measured")); Finish(); return true; }
	Plan.Add({ TEXT("warm"), TEXT("spawn"), Warm });
	for (int32 K = 0; K < N; ++K)
	{
		Plan.Add({ TEXT("still"), Stops->Stops[K].Name, HOLD, K });
		Plan.Add({ TEXT("moving"), TEXT("-> ") + Stops->Stops[(K + 1) % N].Name, MOVE, K });
	}
	Plan.Add({ TEXT("sweep"), TEXT("pit edge, the sun turning 60 deg in 6 s"), SWEEP, 1 });
	if (bShots)
	{
		for (int32 K = 0; K < N; ++K) Plan.Add({ TEXT("shot"), Stops->Stops[K].Name, SHOT_AT + 0.5f, K });
		Plan.Add({ TEXT("sunshot"), TEXT("pit edge, the sun turned 40 deg: 0.25 s later"), 2.f, 1 });
	}
	return true;
}

void UWTCBench::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
	if (!bStarted) { if (!Start()) return; bStarted = true; }
	if (Plan.IsEmpty() || I >= Plan.Num()) return;
	const float Real = static_cast<float>(FApp::GetDeltaTime());
	if (I < 0 || T >= Plan[I].Dur)
	{
		if (I >= 0) { Plan[I].Until = UnixNow(); End(Plan[I]); }
		if (++I >= Plan.Num()) { Finish(); return; }
		T = 0.f; bShot = bRead = false; Plan[I].At = UnixNow();
		Dt.Reset(); Game.Reset(); Render.Reset(); Rhi.Reset(); Gpu.Reset();
		Begin(Plan[I]);
	}
	else T += Real;
	During(Plan[I]);
}

void UWTCBench::Place(const FPhase& P)
{
	if (!Body.IsValid() || !Stops.IsValid()) return;
	const TArray<FWTCStop>& S = Stops->Stops;
	if (P.Kind == TEXT("warm")) { Body->SetEyeAt(Stops->Spawn.Eye, Stops->Spawn.Look); return; }
	const FWTCStop& A = S[P.Stop];
	if (P.Kind != TEXT("moving")) { Body->SetEyeAt(A.Eye, A.Look); return; }
	// moved from one stop to the next, eased in and out; the view turned between their directions (as bench.py)
	const FWTCStop& B = S[(P.Stop + 1) % S.Num()];
	float E = FMath::Min(1.f, T / P.Dur); E = E * E * (3.f - 2.f * E);
	Body->SetEyeAt(FMath::Lerp(A.Eye, B.Eye, E), FMath::Lerp(A.Look.Vector(), B.Look.Vector(), E).Rotation());
}

void UWTCBench::TurnSun(float Deg)
{
	if (Sun.IsValid()) Sun->SetActorRotation(FRotator(SunRot.Pitch, SunRot.Yaw + Deg, SunRot.Roll));
}

void UWTCBench::Shot(const FString& Name, bool bUI)
{
	const FString Path = Out / Name + TEXT(".png");
	FScreenshotRequest::RequestScreenshot(Path, bUI, false);
	Shots.Add(Name); bShot = true;
}

FString UWTCBench::Memory() const
{
	const FPlatformMemoryStats M = FPlatformMemory::GetStats();
	return FString::Printf(TEXT("\"working_set_mb\": %.1f, \"peak_working_set_mb\": %.1f, \"committed_mb\": %.1f, \"peak_committed_mb\": %.1f"),
		M.UsedPhysical / 1048576.0, M.PeakUsedPhysical / 1048576.0, M.UsedVirtual / 1048576.0, M.PeakUsedVirtual / 1048576.0);
}

void UWTCBench::Begin(FPhase& P)
{
	UE_LOG(LogWTCBench, Display, TEXT("-- %s %s"), *P.Kind, *P.Name);
	AWTCPlayerController* C = PC.Get();
	if (bSound) { BeginSound(P); return; }
	if (bSmoke)
	{
		if (!C) return;
		if (P.Kind == TEXT("menu")) Notes.Add(TEXT("menu state at the start: ") + C->GetMenuState());
		else if (P.Kind == TEXT("explore"))
		{
			C->Explore(); C->SetMouseFree(true);
			Body = Cast<AWTCCharacter>(C->GetPawn());
			if (Body.IsValid()) Body->Drive(0.f, 0.f, false, false, false);
		}
		else if (P.Kind == TEXT("walk") && Body.IsValid()) { Body->Drive(1.f, 0.f, false, false, false); Notes.Add(FString::Printf(TEXT("walk from %s"), *Body->GetActorLocation().ToString())); }
		else if (P.Kind == TEXT("door") && Body.IsValid())
		{
			int32 Doors = 0, Lit = 0, Dark = 0;
			for (TActorIterator<AWTCDoor> It(GetWorld()); It; ++It) { ++Doors; if (It->Index == 10) Door = *It; }
			for (TActorIterator<ARectLight> It(GetWorld()); It; ++It) if (It->ActorHasTag(TEXT("lamp"))) ++(It->GetLightComponent()->IsVisible() ? Lit : Dark);
			Notes.Add(FString::Printf(TEXT("doors: %d; lamps lit: %d, out: %d"), Doors, Lit, Dark));
			WalkedTo = Body->GetActorTransform();
			// (from the corridor, x 17.6, z 18.2 feet, El 247.3, to the door)
			const FVector Eye(17.6 * 30.48, 18.2 * 30.48, (247.3 - 302.0) * 30.48), To(16.9 * 30.48, 11.3 * 30.48, (247.0 - 302.0) * 30.48);
			Body->SetEyeAt(Eye, (To - Eye).Rotation());
			if (Door.IsValid()) Door->Toggle();
		}
		else if (P.Kind == TEXT("person"))
		{
			// (whether what the code loads by name is in the package: the figure, its clothes and movements, the mop, the drops, the water on the floor)
			AWTCWater* W = AWTCWater::Of(GetWorld()); if (!W || W->Heads.IsEmpty() || W->Items.IsEmpty()) { Notes.Add(TEXT("person: no water or items in the map")); return; }
			const double FT = 30.48; int32 Head = -1, Way = 0; double Best = 0.0; FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCBench), false, Body.Get());
			for (int32 N = 0; N < W->Heads.Num() && Best < 20.0 * FT; ++N) for (int32 K = 0; K < 8; ++K)      // (where there is the most room to stand before it)
			{
				const FVector D = FRotator(0, 45.0 * K, 0).Vector(), A = W->Heads[N].Land + FVector(0, 0, 4.0 * FT); FHitResult H; const double Far = GetWorld()->SweepSingleByChannel(H, A, A + D * 22.0 * FT, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(35.f), Q) ? (H.bStartPenetrating ? 0.0 : H.Distance) : 22.0 * FT;
				if (Far > Best) { Best = Far; Head = N; Way = K; }
			}
			if (Head < 0) { Notes.Add(TEXT("person: no room before any sprinkler")); return; }
			const FVector D = FRotator(0, 45.0 * Way, 0).Vector(); Body->SetEyeAt(W->Heads[Head].Land + D * 8.0 * FT + FVector(0, 0, 5.4 * FT), FRotator(-6.0, 45.0 * Way, 0)); Body->SetGod(false);
			W->Take(0, Body.Get()); W->Use(Head); Wetted = Head; Body->SetPerson(2);
		}
		else if (P.Kind == TEXT("plain")) Notes.Add(FString::Printf(TEXT("plain view asked: %d"), C->SetOption(TEXT("view"), 1.f) ? 1 : 0));
		else if (P.Kind == TEXT("lit")) C->SetOption(TEXT("view"), 0.f);
		else if (P.Kind == TEXT("night"))
		{
			if (AWTCWater* W = AWTCWater::Of(GetWorld()); W && Body.IsValid()) { W->PutDown(Body.Get()); if (Wetted >= 0) W->Use(Wetted); Wetted = -1; Body->SetPerson(0); }
			const FString Was = C->GetClockText(), Held = C->PointAtClock(TEXT("press"), 0.f);
			C->PointAtClock(TEXT("drag"), 15.f * 360.f);
			const FString Let = C->PointAtClock(TEXT("release"), 0.f); C->PointAtClock(TEXT("leave"), 0.f);
			Notes.Add(FString::Printf(TEXT("the clock dragged 15 hours on: from %s to %s (%s; let go: %s; %s)"), *Was, *C->GetClockText(), *Held, *Let, *C->GetMenuState()));
		}
		else if (P.Kind == TEXT("morning")) C->SetTimeOfDay(8 * 3600);
		return;
	}
	if (P.Kind == TEXT("shot") || P.Kind == TEXT("still") || P.Kind == TEXT("warm")) TurnSun(0.f);
	Place(P);
}

void UWTCBench::During(FPhase& P)
{
	if (bSound) { DuringSound(P); return; }
	if (bSmoke)
	{
		if (P.Kind == TEXT("menu") && T >= 6.f && !bShot) Shot(TEXT("smoke_1_menu"), true);
		if (P.Kind == TEXT("explore") && T >= 3.f && !bShot) Shot(TEXT("smoke_2_walk"), true);
		if (P.Kind == TEXT("door") && T >= 2.f && !bShot)
		{
			Shot(TEXT("smoke_2b_door"), true);
			Notes.Add(FString::Printf(TEXT("the door open: %.2f"), Door.IsValid() ? Door->GetOpen() : -1.f));
		}
		if (P.Kind == TEXT("person") && T >= 7.f && !bShot)
		{
			Shot(TEXT("smoke_2c_person"), true); AWTCWater* W = AWTCWater::Of(GetWorld());
			Notes.Add(FString::Printf(TEXT("person: drawn %d, holds item %d, %.1f cu ft of water on the floor"), Body->IsFigureDrawn() ? 1 : 0, W ? W->HeldBy(Body.Get()) : -1, W ? W->GetVolume() : 0.f));
		}
		if (P.Kind == TEXT("plain") && T >= 2.5f && !bShot) Shot(TEXT("smoke_3_plain"), true);
		if (P.Kind == TEXT("night") && T >= 3.f && !bShot)
		{
			Shot(TEXT("smoke_4_night"), true);
			if (PC.IsValid()) { const FVector2D E = PC->GetExposure(); Notes.Add(FString::Printf(TEXT("night: the site's average %.4f cd/m2, exposure EV100 %.2f"), E.Y, E.X)); }
		}
		if (P.Kind == TEXT("walk") && T > SKIP) Dt.Add(FApp::GetDeltaTime() * 1000.f);
		return;
	}
	if (P.Kind == TEXT("moving")) Place(P);
	if (((P.Kind == TEXT("shot") && T >= SHOT_AT - 0.5f) || (P.Kind == TEXT("warm") && T >= P.Dur - 1.5f)) && !bRead)
	{
		const FString Stop = P.Kind == TEXT("warm") ? FString(TEXT("spawn (B6, the walk's start)")) : P.Name.Left(P.Name.Find(TEXT(",")) >= 0 ? P.Name.Find(TEXT(",")) : P.Name.Len());
		Mem.Add(FString::Printf(TEXT("{\"stop\": %s, \"at\": %.3f, %s}"), *Q(Stop), UnixNow(), *Memory()));
		UE_LOG(LogWTCBench, Display, TEXT("WTC_LUMEN %s"), *Stop);   // (Lumen's surface cache in the log: a Shipping build keeps none)
		GEngine->Exec(GetWorld(), TEXT("r.LumenScene.DumpStats 1"));
		bRead = true;
	}
	if (P.Kind == TEXT("warm") && bShots && !bShot && T >= P.Dur - 0.5f) Shot(TEXT("0_spawn_B6"), false);
	if (P.Kind == TEXT("sweep")) TurnSun(-30.f + 60.f * FMath::Min(1.f, T / P.Dur));
	if (P.Kind == TEXT("sunshot")) { TurnSun(T < 1.f ? 0.f : 40.f); if (T >= 1.25f && !bShot) Shot(TEXT("7_sun_turned_40deg_0.25s_later"), false); }
	if (P.Kind == TEXT("shot") && T >= SHOT_AT && !bShot)
	{
		const int32 Comma = P.Name.Find(TEXT(","));
		Shot(FString::Printf(TEXT("%d_%s"), P.Stop + 1, *(Comma >= 0 ? P.Name.Left(Comma) : P.Name).Replace(TEXT(" "), TEXT("_"))), false);
	}
	if ((P.Kind == TEXT("still") || P.Kind == TEXT("moving") || P.Kind == TEXT("sweep")) && T > SKIP)
	{
		// what `stat unit` reads, each frame
		Dt.Add(FApp::GetDeltaTime() * 1000.f);
		Game.Add(FPlatformTime::ToMilliseconds(GGameThreadTime));
		Render.Add(FPlatformTime::ToMilliseconds(GRenderThreadTime));
		Rhi.Add(FPlatformTime::ToMilliseconds(GRHIThreadTime));
		Gpu.Add(FPlatformTime::ToMilliseconds(RHIGetGPUFrameCycles(0)));
	}
}

void UWTCBench::End(FPhase& P)
{
	if (bSound) { EndSound(P); return; }
	if (bSmoke)
	{
		if (P.Kind == TEXT("walk") && Body.IsValid())
		{
			Body->Drive(0.f, 0.f, false, false, false);
			double S = 0.0; for (float X : Dt) S += X;
			Notes.Add(FString::Printf(TEXT("walk to %s at %.1f fps, on %s"), *Body->GetActorLocation().ToString(), Dt.IsEmpty() ? 0.0 : Dt.Num() / (S / 1000.0), *Body->GetUnderfoot()));
		}
		if (P.Kind == TEXT("shut") && Body.IsValid())
		{
			Notes.Add(FString::Printf(TEXT("the door shut by its closer: %.2f"), Door.IsValid() ? Door->GetOpen() : -1.f));
			Body->SetGod(false); Body->SetActorTransform(WalkedTo);
		}
		if (P.Kind == TEXT("plain") && PC.IsValid())
			Notes.Add(FString::Printf(TEXT("True-Color view on: %d"), PC->IsPlainView() ? 1 : 0));
		return;
	}
	if (P.Kind == TEXT("still") || P.Kind == TEXT("moving") || P.Kind == TEXT("sweep"))
	{
		double S = 0.0; for (float X : Dt) S += X;
		Rows.Add(FString::Printf(TEXT("{\"stop\": %s, \"phase\": %s, \"frames\": %d, \"fps\": %.1f, \"p50\": %.2f, \"p95\": %.2f, \"p99\": %.2f, \"max\": %.2f, ")
			TEXT("\"FrameTime\": %.2f, \"GameThreadTime\": %.2f, \"RenderThreadTime\": %.2f, \"RHIThreadTime\": %.2f, \"GPUTime\": %.2f}"),
			*Q(P.Name), *Q(P.Kind), Dt.Num(), Dt.IsEmpty() ? 0.0 : Dt.Num() / (S / 1000.0), Pct(Dt, 0.5f), Pct(Dt, 0.95f), Pct(Dt, 0.99f), Pct(Dt, 1.f),
			Mean(Dt), Mean(Game), Mean(Render), Mean(Rhi), Mean(Gpu)));
	}
	if (P.Kind == TEXT("sweep")) TurnSun(0.f);
}

// ---- v2.7.14: every sound, one after another with silence between, for Windows' own level meter of this process (unreal/scripts/meter.ps1): what a
// player's speakers are given, in the packaged game itself
void UWTCBench::PlanSound()
{
	auto Add = [this](const TCHAR* Kind, const TCHAR* Name, float Dur) { Plan.Add({ Kind, Name, Dur }); };
	// v2.7.15: the menus' two sounds, and nothing else, at the menu or on the walk
	Add(TEXT("quiet"), TEXT("the main menu"), 3.f);
	Add(TEXT("ui"), TEXT("tick"), 0.8f); Add(TEXT("ui"), TEXT("click"), 0.8f);
	Add(TEXT("hover"), TEXT("the pointer on to a menu button"), 0.8f); Add(TEXT("press"), TEXT("a menu button pressed"), 0.8f);
	if (FParse::Param(FCommandLine::Get(), TEXT("wtcpress"))) { for (int32 K = 0; K < 14; ++K) { Add(TEXT("hover"), TEXT("the pointer on to a menu button"), 0.6f); Add(TEXT("press"), TEXT("a menu button pressed"), 0.6f); } return; }   // (only the button, over and over)
	Add(TEXT("explore"), TEXT("Explore"), 3.f);
	Add(TEXT("quiet"), TEXT("B6, standing"), 3.f);
	Add(TEXT("walk"), TEXT("walking on B6"), 3.f); Add(TEXT("run"), TEXT("sprinting back"), 1.5f); Add(TEXT("jump"), TEXT("a jump on the spot"), 1.6f);
}

void UWTCBench::BeginSound(FPhase& P)
{
	AWTCPlayerController* C = PC.Get();
	if (!C) return;
	if (P.Kind == TEXT("ui")) C->PlayInterfaceSound(P.Name == TEXT("tick") ? 0 : 1);
	else if (P.Kind == TEXT("hover") || P.Kind == TEXT("press"))
	{
		// as the pointer itself does it: moved on to the button, pressed and let go
		FSlateApplication& A = FSlateApplication::Get();
		const TSharedPtr<SWindow> Win = GEngine->GameViewport ? GEngine->GameViewport->GetWindow() : nullptr;
		TArray<TSharedRef<SWidget>> B;
		if (Win.IsValid()) Buttons(Win.ToSharedRef(), B);
		Notes.Add(FString::Printf(TEXT("%s: the menu's sounds: tick %s, click %s; the button '%s'"), *P.Kind, *GetNameSafe(C->GetMenuSound(false).GetResourceObject()), *GetNameSafe(C->GetMenuSound(true).GetResourceObject()),
			B.Num() > 2 ? *B[2]->ToString() : TEXT("none")));
		if (B.Num() < 3) { Notes.Add(FString::Printf(TEXT("%s: %d buttons found"), *P.Kind, B.Num())); return; }
		const FGeometry& G = B[2]->GetTickSpaceGeometry();
		const FVector2D At(G.LocalToAbsolute(G.GetLocalSize() * 0.5f)), Off = At - FVector2D(0.0, 600.0);
		if (P.Kind == TEXT("hover"))
		{
			A.ProcessMouseMoveEvent(FPointerEvent(0u, Off, Off, TSet<FKey>(), EKeys::Invalid, 0.f, FModifierKeysState()));
			A.ProcessMouseMoveEvent(FPointerEvent(0u, At, Off, TSet<FKey>(), EKeys::Invalid, 0.f, FModifierKeysState()));
		}
		else
		{
			// (the interface told it is the active one, as a player's is: in the background a button cannot hold a press, 0 of 15 against 15 of 15; and on to
			// the button once more in the same frame)
			A.ProcessApplicationActivationEvent(true);
			A.ProcessMouseMoveEvent(FPointerEvent(0u, At, At, TSet<FKey>(), EKeys::Invalid, 0.f, FModifierKeysState()));
			const TSet<FKey> Down({ EKeys::LeftMouseButton });
			const FWidgetPath Under = A.LocateWindowUnderMouse(At, A.GetInteractiveTopLevelWindows());
			const bool bOn = B[2]->IsHovered();
			A.ProcessMouseButtonDownEvent(nullptr, FPointerEvent(0u, At, At, Down, EKeys::LeftMouseButton, 0.f, FModifierKeysState()));
			const bool bHeld = B[2]->HasMouseCapture();
			A.ProcessMouseButtonUpEvent(FPointerEvent(0u, At, At, TSet<FKey>(), EKeys::LeftMouseButton, 0.f, FModifierKeysState()));
			Notes.Add(FString::Printf(TEXT("the menu after the press: %s (%d buttons; the pointer on it %d, held %d; under it: %s; the app active %d)"), *C->GetMenuState(), B.Num(), bOn ? 1 : 0, bHeld ? 1 : 0,
				Under.IsValid() ? *Under.GetLastWidget()->ToString() : TEXT("no window of the game's"), A.IsActive() ? 1 : 0));
		}
	}
	else if (P.Kind == TEXT("explore"))
	{
		C->Explore(); C->SetMouseFree(true);
		Body = Cast<AWTCCharacter>(C->GetPawn());
		if (Body.IsValid()) Body->Drive(0.f, 0.f, false, false, false);
	}
	else if (Body.IsValid() && P.Kind != TEXT("quiet"))
	{
		if (P.Kind == TEXT("run")) Body->SetLook(FRotator(0.f, Body->GetActorRotation().Yaw + 180.f, 0.f));
		Body->Drive(P.Kind == TEXT("jump") ? 0.f : 1.f, 0.f, P.Kind == TEXT("run"), P.Kind == TEXT("jump"), false);
	}
}

void UWTCBench::DuringSound(FPhase& P)
{
	if (P.Kind == TEXT("jump") && T > 0.15f && Body.IsValid()) Body->Drive(0.f, 0.f, false, false, false);
}

void UWTCBench::EndSound(FPhase& P)
{
	if ((P.Kind == TEXT("walk") || P.Kind == TEXT("run") || P.Kind == TEXT("jump")) && Body.IsValid())
	{
		Body->Drive(0.f, 0.f, false, false, false);
		Notes.Add(FString::Printf(TEXT("%s: to %s, on %s"), *P.Name, *Body->GetActorLocation().ToString(), *Body->GetUnderfoot()));
	}
	// (a game without the focus is muted by Unreal: whether this one had it)
	Rows.Add(FString::Printf(TEXT("{\"kind\": %s, \"name\": %s, \"at\": %.3f, \"until\": %.3f, \"focus\": %s, \"app_volume\": %.2f}"),
		*Q(P.Kind), *Q(P.Name), P.At, P.Until, FPlatformApplicationMisc::IsThisApplicationForeground() ? TEXT("true") : TEXT("false"), FApp::GetVolumeMultiplier()));
}

void UWTCBench::Finish()
{
	I = Plan.Num();
	UWorld* W = GetWorld();
	FString J = FString::Printf(TEXT("{\n \"mode\": %s, \"config\": %s, \"version\": %s, \"first_frame_s\": %.2f, \"warm_s\": %.0f,\n"),
		*Q(bSound ? TEXT("sound") : bSmoke ? TEXT("smoke") : TEXT("bench")), *Q(Config()), *Q(FApp::GetBuildVersion()), FirstFrame, Warm);
	J += FString::Printf(TEXT(" \"saved_dir\": %s, \"settings_file_exists\": %s,\n"), *Q(FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir())),
		FPaths::FileExists(FPaths::ProjectSavedDir() / TEXT("Config") / FPlatformProperties::PlatformName() / TEXT("GameUserSettings.ini")) ? TEXT("true") : TEXT("false"));
	FString Sg;
	for (const TCHAR* G : { TEXT("Resolution"), TEXT("ViewDistance"), TEXT("AntiAliasing"), TEXT("Shadow"), TEXT("GlobalIllumination"), TEXT("Reflection"), TEXT("PostProcess"), TEXT("Texture"), TEXT("Effects"), TEXT("Shading") })
		Sg += FString::Printf(TEXT("%s%s: %d"), Sg.IsEmpty() ? TEXT("") : TEXT(", "), *Q(G), CVarInt(*FString::Printf(TEXT("sg.%sQuality"), G)));
	J += FString::Printf(TEXT(" \"scalability\": {%s}, \"atlas\": %d, \"screen_percentage\": %d,\n"), *Sg, CVarInt(TEXT("r.LumenScene.SurfaceCache.AtlasSize")), CVarInt(TEXT("r.ScreenPercentage")));
	if (bSmoke && PC.IsValid())
	{
		AWTCPlayerController* C = PC.Get();
		UWTCAudio* A = W ? W->GetSubsystem<UWTCAudio>() : nullptr;
		J += FString::Printf(TEXT(" \"pieces\": {\"structural\": %d, \"concrete\": %d, \"architectural\": %d, \"site\": %d}, \"ways\": [%d, %d, %d], \"sounds\": %d, \"stops_actor\": %s,\n"),
			C->CountSitePieces(TEXT("structural"), 0), C->CountSitePieces(TEXT("concrete"), 0), C->CountSitePieces(TEXT("architectural"), 0), C->CountSitePieces(TEXT("site"), 0),
			Body.IsValid() ? Body->CountWays(0) : -1, Body.IsValid() ? Body->CountWays(1) : -1, Body.IsValid() ? Body->CountWays(2) : -1,
			A ? A->CountSounds() : -1, Stops.IsValid() ? TEXT("true") : TEXT("false"));
		J += FString::Printf(TEXT(" \"sound_classes\": %d,\n"), A ? A->CountClasses() : -1);
	}
	J += TEXT(" \"memory_end\": {") + Memory() + TEXT("},\n");
	auto List = [](const TArray<FString>& L) { return TEXT("[\n  ") + FString::Join(L, TEXT(",\n  ")) + TEXT("\n ]"); };
	TArray<FString> Ph, Nq, Sq;
	for (const FPhase& P : Plan) Ph.Add(FString::Printf(TEXT("{\"kind\": %s, \"name\": %s, \"at\": %.3f, \"until\": %.3f}"), *Q(P.Kind), *Q(P.Name), P.At, P.Until));
	for (const FString& N : Notes) Nq.Add(Q(N));
	for (const FString& S : Shots) Sq.Add(Q(S));
	J += TEXT(" \"rows\": ") + List(Rows) + TEXT(",\n \"memory\": ") + List(Mem) + TEXT(",\n \"phases\": ") + List(Ph) + TEXT(",\n \"notes\": ") + List(Nq)
		+ TEXT(",\n \"shots\": ") + List(Sq) + TEXT("\n}\n");
	const FString File = Out / (bSound ? TEXT("sound.json") : bSmoke ? TEXT("smoke.json") : TEXT("bench.json"));
	FFileHelper::SaveStringToFile(J, *File, FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
	UE_LOG(LogWTCBench, Display, TEXT("written %s; quitting"), *File);
	FPlatformMisc::RequestExit(false, TEXT("WTCBench"));
}
