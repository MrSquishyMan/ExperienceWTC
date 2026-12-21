// v2.7.9: the site's pieces as the Options show them.  The export's meshes are named <layer>__<material>__<block> (tools/unreal/export.ts,
// the viewer's grouping), one actor each (unreal/scripts/build_site.py); here they are found by those names when the game starts.
//   the layers   a hidden layer's pieces are neither drawn nor stop the body (the viewer's src/main.ts softLayers: the body passes them)
//   the view     the plain-colour view (the viewer's src/render/dev_view.ts, for checking the structure): every piece in its plain colour
//                (/Game/Plain/M_Plain: the colour each vertex carries), its outlines drawn and the sky flat (PP_PlainEdges), the colours shown
//                as they are (PP_PlainOut, in place of the tone curve); no light is computed meanwhile: the sun, the sky light, the sky and
//                the fog are off and Lumen with them (a post-process volume over everything, on only in this view)
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "WTCSite.generated.h"

class AStaticMeshActor;
class APostProcessVolume;
class UMaterialInterface;
class USceneComponent;
class UWTCSettings;

UCLASS()
class WTC1_API UWTCSite : public UWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual bool ShouldCreateSubsystem(UObject* Outer) const override;
	virtual void OnWorldBeginPlay(UWorld& InWorld) override;

	/** the layers and the view as the settings have them (at once; what is already so is left alone) */
	void Apply(const UWTCSettings& S);

	/** the site's pieces of a layer ("" for all): What 0 all of them, 1 those shown, 2 those that stop the body, 3 those in the plain colour */
	int32 Count(const FString& Layer, int32 What) const;
	/** whether the plain-colour view is on: the pieces' material, the post-processing, the light off */
	bool IsPlain() const { return bPlainNow; }
	/** the seconds the last change of view took (every piece's material swapped) */
	double GetLastSwapSeconds() const { return LastSwap; }
	/** v2.7.12: the game view's exposure now: X EV100 (log2 of the white point's luminance), Y the scene's average luminance (cd/m2) */
	FVector2D GetExposure() const;

	virtual void Deinitialize() override;

	/** v2.7.12: the lit view's air and eye, from wtc.FogStartM and wtc.ExposureMinEV100: the morning haze (the height fog) begins 100 m from
	 *  the eye (Unreal lights the fog with the whole sky, unshaded: in a closed pit it glowed blue, 30 - 90 times the pit's own light, and
	 *  added 40% to B6's), and the eye adapts down to EV100 0 and no further (the pupil and its quick adaptation: a darker space is seen dark) */
	void ApplyAirAndEye();

	/** v2.8.9: while the time of day is turned (WTCClock): the eye adapts at once, not at its 1 - 3 stops a second, and Lumen renews all its
	 *  stored light every frame (else the day's stays on surfaces for many seconds into a night a hundred thousand times darker) */
	void SetTurning(bool bOn);
	/** v2.8.9: the eye after sunset, 0 by day to 1 by night: dim light is seen as dim (wtc.DuskEV), one who is out in the dark adapts further than
	 *  one who comes in from the sun (wtc.NightAdaptEV), and deep blues stay blue (Unreal's tone curve turns them violet unless told) */
	void SetDusk(float Dusk);

private:
	TSharedPtr<class FWTCExposureWatch, ESPMode::ThreadSafe> Watch;

	struct FPiece { TWeakObjectPtr<AStaticMeshActor> Actor; FString Layer; };
	TArray<FPiece> Pieces;

	UPROPERTY()
	TObjectPtr<UMaterialInterface> Plain;

	UPROPERTY()
	TObjectPtr<APostProcessVolume> PlainPost;

	UPROPERTY()
	TObjectPtr<APostProcessVolume> LitPost;

	/** the sun, the sky light, the sky and the fog: off in the plain-colour view */
	TArray<TWeakObjectPtr<USceneComponent>> Light;

	float DuskNow = 0.f;
	bool bPlainNow = false;
	double LastSwap = 0.0;
	void SetPlain(bool bPlain);
};
