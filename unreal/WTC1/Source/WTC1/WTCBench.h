// v2.7.11: the benchmark, and a smoke check, that the standalone (packaged) game runs by itself: a packaged game has no Python, so what
// unreal/scripts/bench.py does in the editor's build is done here, from the command line (unreal/run.py standalone starts it):
//   -wtcbench   the six stops (AWTCStops, placed by unreal/scripts/build_ways.py from site.json) after a warm-up at the spawn, each held 4 s
//               and moved 3 s to the next, then the sun turned 60 deg in 6 s at the pit's edge: frame times (from the second quarter-second
//               of each phase), the game, render and RHI threads' and the GPU's time per frame (what `stat unit` reads), the process's memory
//               at each stop; then a picture of each stop and of the sun turned 40 deg.  Writes <out>/bench.json and the pictures.
//   -wtcsmoke   the main menu up, Explore, a walk, a door opened and shut by its closer in the lamps' light, the plain-colour view: pictures with the interface, and what the cooked game has
//               (the site's pieces, the ways, the sounds, the plain view's materials; where it saves).  Writes <out>/smoke.json.
//   -wtcsound   v2.7.14: every sound, one after another, with the time of each, for Windows' level meter of this process (scripts/meter.ps1, read by
//               run.py sound): what the speakers are given.  Writes <out>/sound.json.
//   -wtcout=<folder> (default Saved/WTCBench)  -wtcwarm=<s> (60)  -wtcoptions="preset=3;fps=0" (the game's options)
//   -wtcexec="r.VSync 0;..." (console)  -wtcnoshots
// The process quits when done.  Its GPU memory is read from outside (Windows' counter) by run.py, against the phases' times written here.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Subsystems/WorldSubsystem.h"
#include "WTCBench.generated.h"

class ADirectionalLight;
class AWTCCharacter;
class AWTCPlayerController;

USTRUCT(BlueprintType)
struct FWTCStop
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Name;

	/** the eyes, and the way they look */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector Eye = FVector::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FRotator Look = FRotator::ZeroRotator;
};

/** the benchmark's stops (src/ui/diag.ts BENCH_STOPS) and the viewer's spawn, in the map for the packaged game */
UCLASS()
class WTC1_API AWTCStops : public AActor
{
	GENERATED_BODY()

public:
	AWTCStops();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FWTCStop Spawn;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<FWTCStop> Stops;
};

UCLASS()
class WTC1_API UWTCBench : public UTickableWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual bool ShouldCreateSubsystem(UObject* Outer) const override;
	virtual void Tick(float DeltaTime) override;
	virtual TStatId GetStatId() const override { RETURN_QUICK_DECLARE_CYCLE_STAT(UWTCBench, STATGROUP_Tickables); }

private:
	struct FPhase { FString Kind, Name; float Dur = 0.f; int32 Stop = -1; double At = 0.0, Until = 0.0; };
	TArray<FPhase> Plan;
	int32 I = -1;
	float T = 0.f;
	bool bStarted = false, bSmoke = false, bSound = false, bShots = true, bShot = false, bRead = false;
	int32 Wetted = -1;   // v2.20.17: the sprinkler the start-up run set off
	FString Out;
	float Warm = 60.f;
	double FirstFrame = -1.0;
	TArray<float> Dt, Game, Render, Rhi, Gpu;
	TArray<FString> Rows, Mem, Shots, Notes;
	FRotator SunRot = FRotator::ZeroRotator;

	TWeakObjectPtr<AWTCPlayerController> PC;
	TWeakObjectPtr<AWTCCharacter> Body;
	TWeakObjectPtr<class AWTCDoor> Door;   // v2.15.16: the smoke check's
	FTransform WalkedTo;
	TWeakObjectPtr<ADirectionalLight> Sun;
	TWeakObjectPtr<const AWTCStops> Stops;

	bool Start();
	void Begin(FPhase& P);
	void During(FPhase& P);
	void End(FPhase& P);
	void Place(const FPhase& P);
	void TurnSun(float Deg);
	void Shot(const FString& Name, bool bUI);
	FString Memory() const;
	void PlanSound();
	void BeginSound(FPhase& P);
	void DuringSound(FPhase& P);
	void EndSound(FPhase& P);
	void Finish();
};
