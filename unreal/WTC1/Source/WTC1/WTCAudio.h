// v2.7.9: the sounds and their volumes, as the viewer's (src/ui/sound.ts, src/ui/settings.ts vol).  The sounds are the viewer's own, made in
// code (src/ui/synth.ts) and imported as wave files (unreal/scripts/build_audio.py, /Game/Audio); each belongs to one sound class per
// category of the Audio tab.  Master is the audio device's own volume; each category's volume is its class's, set in a sound mix pushed
// once (SM_Options).  The interface's tick and click go through Slate's sound device, as a button's own sounds do: they play on the pause
// menu too (a game paused does not stop the interface's sounds).
// v2.7.15: the interface's only.  The feet's (v2.7.10), the covers' and the atmosphere's (v2.7.14) are out, the user's word: made by formula, they sounded
// wrong.  Their classes and volumes stay for real ones.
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

	/** v2.19.1: a step: on what (WTCWays: concrete, tile, grate, stair, plate, steel, rung ...), how (walk, run, soft, land), how hard; the left foot's takes and the right's by turns */
	void PlayStep(const FString& On, const FString& Gait, float Gain);
	/** what has been stepped on since last asked: "concrete 12, stair 8", for the scripts */
	FString TakeSteps();

	/** v2.19.15 (the user: "make sure as a player approaches or walks away from a source of sound there isnt a cut-off point ... it should fade until the player hears less than 1db then cut to 0"): the one way every sound of
	 *  a place fades: in full to In (cm), Db lower Out beyond that, and on at the same slope until it is SILENT_DB lower, and only there out.  The loudest here is some 84 dB at the ear (ASSUMED): that much lower is under 1 dB */
	static constexpr float SILENT_DB = 84.f;
	static USoundAttenuation* MakeFade(UObject* Outer, float In, float Out, float Db = 42.f, float Muffle = 0.f, float Through = 1.f);
	/** how far off such a sound ends (cm) */
	static double ReachOf(const USoundAttenuation* A);
	/** what is left of it at the ear, 1 .. 0 */
	static float LeftOf(const USoundAttenuation* A, const FVector& At, const FVector& Ear);

	/** v2.7.11: the sounds loaded and the classes: what a packaged game found cooked */
	int32 CountSounds() const { return Waves.Num(); }
	int32 CountClasses() const { return Classes.Num(); }

private:
	FSlateSound Tick, Click;

	UPROPERTY()
	TObjectPtr<USoundMix> Mix;

	UPROPERTY()
	TMap<FString, TObjectPtr<USoundClass>> Classes;

	UPROPERTY()
	TArray<TObjectPtr<USoundWave>> Waves;

	float Master = 1.f;
	UPROPERTY()
	TMap<FString, TObjectPtr<USoundWave>> Takes;
	TMap<FString, int32> Stepped;
	int32 Foot = 0;
	TMap<FString, float> Applied;
};
