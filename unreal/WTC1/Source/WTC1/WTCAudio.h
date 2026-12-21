// v2.7.9: the sounds and their volumes, as the viewer's (src/ui/sound.ts, src/ui/settings.ts vol).  The sounds are the viewer's own, made in
// code (src/ui/synth.ts) and imported as wave files (unreal/scripts/build_audio.py, /Game/Audio); each belongs to one sound class per
// category of the Audio tab.  Master is the audio device's own volume; each category's volume is its class's, set in a sound mix pushed
// once (SM_Options).  The interface's tick and click go through Slate's sound device, as a button's own sounds do: they play on the pause
// menu too (a game paused does not stop the interface's sounds).
// v2.7.10: the feet on metal (src/ui/sound.ts footstep): four takes of each sound (grate, stair, plate, steel, rung; their echo baked in,
// tools/unreal/sounds.ts), class SC_Player; one played as the viewer plays it, never the same take twice running.
// v2.7.14, the sound design (the user: "steps on varying materials like concrete, tile, metal, etc. Jumping / landing, sprinting vs walking"): eleven
// kinds of ground (the metal's, and concrete, stone, gravel, soil, wood, tile), each with its own takes walking, running, crouched, jumping and
// landing (tools/unreal/foley.ts); the left foot and the right in turn; the echo apart from the step, as much of it as the place has
// (WTCAmbience); the trenches' covers lifted and set down, heard from where they are (SC_Building).
#pragma once

#include "CoreMinimal.h"
#include "Sound/SlateSound.h"
#include "Subsystems/WorldSubsystem.h"
#include "WTCAudio.generated.h"

class USoundAttenuation;
class USoundClass;
class USoundMix;
class USoundWave;
class UWTCSettings;

UCLASS()
class WTC1_API UWTCAudio : public UWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual bool ShouldCreateSubsystem(UObject* Outer) const override;
	virtual void OnWorldBeginPlay(UWorld& InWorld) override;

	/** the volumes as the settings have them (at once) */
	void Apply(const UWTCSettings& S);

	/** the interface's sounds, for the menu's buttons: the tick when the pointer comes onto one, the click when one is chosen */
	FSlateSound GetTick() const { return Tick; }
	FSlateSound GetClick() const { return Click; }
	/** one of them played as a button plays it (0 the tick, 1 the click: for the scripts) */
	void PlayInterface(int32 Which) const;
	/** the volume a category's sounds play at now (Master x the category's: what the audio device was given), -1 for a name it does not know */
	float GetPlayedVolume(const FString& Category) const;

	/** a step: Kind as AWTCWays::UnderfootAt tells it, Gait walk, run, soft (crouched), jump or land, at Gain, x 0.85 - 1.15, at 0.94 - 1.06 of its
	 *  pitch, x Master x Player, and its echo; false when there is no such sound */
	bool PlayStep(const FString& Kind, const FString& Gait, float Gain);
	/** one take (1 - 4) exactly, at Gain x Master x Player, at its own pitch, no echo (for the scripts: the menu test records it) */
	bool PlayStepTake(const FString& Kind, const FString& Gait, int32 Take, float Gain);
	/** the steps played since the last call, by sound ("rung 6, stair 11, run concrete 4": a walk's by its ground alone; for the scripts) */
	FString TakeStepCounts();
	/** a trench's cover, where it is: lift, set (on the floor) or home (on its gaskets); false when there is no such sound */
	bool PlayCover(const FString& What, const FVector& At);
	/** v2.7.11: the sounds loaded (the interface's, the feet's) and the classes: what a packaged game found cooked */
	int32 CountSounds() const { return Waves.Num() + StepWaves.Num() + CoverWaves.Num(); }
	int32 CountClasses() const { return Classes.Num(); }

private:
	FSlateSound Tick, Click;

	UPROPERTY()
	TObjectPtr<USoundMix> Mix;

	UPROPERTY()
	TMap<FString, TObjectPtr<USoundClass>> Classes;

	UPROPERTY()
	TArray<TObjectPtr<USoundWave>> Waves;

	/** the feet's takes and their echo, by "kind_gait" */
	struct FTakes { TArray<USoundWave*> Dry; USoundWave* Echo = nullptr; };
	TMap<FString, FTakes> Steps;
	UPROPERTY()
	TArray<TObjectPtr<USoundWave>> StepWaves;
	/** which foot is next */
	bool bRight = false;
	UPROPERTY()
	TMap<FString, TObjectPtr<USoundWave>> CoverWaves;
	/** a thing in the room: quieter with its distance */
	UPROPERTY()
	TObjectPtr<USoundAttenuation> Near;
	float EchoHere() const;
	TMap<FString, int32> StepCounts;

	float Master = 1.f;
	TMap<FString, float> Applied;
};
