// v2.8.9: the time of day (the user: "a clock (time of day) in the top left corner ... click and drag it like a slider ... scroll time in 10sec
// increments ... that way I can see day and night").  The day is 11 September 2001, New York's daylight time (EDT); a start is at 8:00 in the
// morning, the hour the site is exported at (src/world/sky.ts), and the time stays where it is put: the clock does not run by itself.
//   the sun     where it stood at that time (NOAA's solar position, as src/world/sky.ts); Unreal's own air (the sky atmosphere) dims and reddens
//               it toward the horizon and lights the dusk
//   the night   the glow of the city in the air over the site: the fog's second layer, as deep as the air itself, shining of itself; the sky
//               light picks it up and lights the site with it (more than by the glow alone: the city around, not built).  No moon, no stars, no
//               lamps yet
//   the eye     and the bounced light follow at once while the time is turned (WTCSite::SetTurning)
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "WTCClock.generated.h"

class UDirectionalLightComponent;
class UExponentialHeightFogComponent;
class USkyLightComponent;

UCLASS()
class UWTCClock : public UTickableWorldSubsystem
{
	GENERATED_BODY()

public:
	static constexpr int32 STEP = 10, DAY = 24 * 3600, START = 8 * 3600;   // seconds

	virtual bool ShouldCreateSubsystem(UObject* Outer) const override;
	virtual void OnWorldBeginPlay(UWorld& InWorld) override;
	virtual void Tick(float DeltaTime) override;
	virtual bool IsTickableWhenPaused() const override { return true; }   // (turned on the pause menu too)
	virtual TStatId GetStatId() const override { RETURN_QUICK_DECLARE_CYCLE_STAT(UWTCClock, STATGROUP_Tickables); }

	/** the time of day, in seconds after midnight: whole steps of 10 s, going round at midnight (the same day again) */
	void SetTime(int32 Seconds);
	int32 GetTime() const { return Now; }
	/** "8:00:00 AM" */
	FString GetText() const;
	/** the sun: X its bearing (degrees from true north), Y its height over the horizon (degrees, the air's bending of the light included) */
	FVector2D GetSun() const { return Sun; }
	/** the light as the time has it, again (a console variable changed) */
	void Refresh();

private:
	int32 Now = START;
	FVector2D Sun = FVector2D::ZeroVector;
	double ChangedAt = -1.0;
	TWeakObjectPtr<UDirectionalLightComponent> Light;
	TWeakObjectPtr<UExponentialHeightFogComponent> Fog;
	TWeakObjectPtr<USkyLightComponent> Sky;
	void Shine();
};
