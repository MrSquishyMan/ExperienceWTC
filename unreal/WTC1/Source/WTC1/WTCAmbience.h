// v2.7.14: the atmosphere (the user: "There needs to be outside atmosphere"): the wind and the city around the site, as much of them as reaches the
// ears, and what the place does to a sound made in it.  The sounds are made in code (tools/unreal/foley.ts), class SC_Environment: three loops (the
// wind, the streets, the air of a closed space) and single things far off (car horns, a truck, a ship's horn from the river, sparrows, gulls), each
// from its own direction at its own rare moment.  No sirens and no aircraft: the site stands on the morning of September 11, 2001.
// How open the place is, is measured, not marked by hand: rays from the ears over the sky and level round, a few each frame; the share of them that gets
// out to the open air (1 on the plaza, near 0 in a pit) sets how loud and how bright the outside is, and the walls the others meet how much echo a step
// has (WTCAudio).  Walls and slabs that come with later levels are heard at once.
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "WTCAmbience.generated.h"

class UAudioComponent;
class USoundAttenuation;
class USoundWave;

UCLASS()
class WTC1_API UWTCAmbience : public UTickableWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual bool ShouldCreateSubsystem(UObject* Outer) const override;
	virtual void OnWorldBeginPlay(UWorld& InWorld) override;
	virtual void Tick(float DeltaTime) override;
	virtual bool IsTickableWhenPaused() const override { return false; }
	virtual TStatId GetStatId() const override { RETURN_QUICK_DECLARE_CYCLE_STAT(UWTCAmbience, STATGROUP_Tickables); }

	/** how open the air is where the ears are: 1 nothing round or over them .. 0 closed in */
	float GetOpen() const { return Open; }
	/** how much echo a sound made here has: 0 none .. 1 a closed concrete hall */
	float GetEcho() const { return Echo; }
	/** for the scripts: "open 0.83, echo 0.05, walls 24 m, wind 0.91, city 0.84, room 0.02, muffled above 14000 Hz, far off: horn 1, sparrow 2" */
	FString Describe() const;
	/** a thing far off heard now (horn, truck, ship, sparrow, gull), as it would be here; false for a name it does not know (for the scripts) */
	bool PlayFar(const FString& What);
	/** the loops and what else is loaded (for the smoke check) */
	int32 CountSounds() const { return Waves.Num(); }

private:
	UPROPERTY()
	TArray<TObjectPtr<USoundWave>> Waves;
	/** the wind, the city, the closed air */
	UPROPERTY()
	TArray<TObjectPtr<UAudioComponent>> Loops;
	UPROPERTY()
	TObjectPtr<USoundAttenuation> Around;

	struct FFar { const TCHAR* Name; float Mean, Least, First; float Wait; int32 Last; TArray<USoundWave*> Takes; };
	TArray<FFar> Fars;
	TMap<FString, int32> Heard;

	TArray<FVector> Rays;
	/** the way each went before it met something (m); below 0: out into the open */
	TArray<float> Went;
	int32 Next = 0;
	FVector Ears = FVector::ZeroVector;
	bool bHaveEars = false;
	float Open = 1.f, Echo = 0.f, Walls = 0.f, Cut = 20000.f;
	float Volume[3] = { 0.f, 0.f, 0.f };

	void Probe(int32 N);
	void Measure(float Dt);
	float Outside() const;
	void Play(FFar& F);
};
