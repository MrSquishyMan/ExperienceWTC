// v2.7.9: the site's pieces as the Options show them.  The export's meshes are named <layer>__<material>__<block> (tools/unreal/export.ts,
// the viewer's grouping), one actor each (unreal/scripts/build_site.py); here they are found by those names when the game starts.
//   the layers   a hidden layer's pieces are neither drawn nor stop the body (the viewer's src/main.ts softLayers: the body passes them)
//                v2.14.2: the faces inside the structure's concrete are pieces of their own (<layer>__<material>__<block>__in): shown only
//                while the concrete is hidden; bolts and studs too (..__bolt): the export's `isBolt`
//   the view     True-Color (v2.14.1, the user; before it the plain colours): every surface's own colour and texture without light: what each
//                piece's own material wrote as its base colour, its outlines drawn and the sky flat (PP_PlainEdges), shown evenly bright
//                (PP_PlainOut, in place of the tone curve); no light is computed meanwhile: the sun, the sky light, the sky and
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

	/** the site's pieces of a layer ("" for all): What 0 all of them, 1 those shown, 2 those that stop the body;
	 *  v2.14.2: of the pieces inside the concrete, which those three leave out: 3 all of them, 4 those shown */
	int32 Count(const FString& Layer, int32 What) const;
	/** whether the True-Color view is on: the post-processing, the light off */
	bool IsPlain() const { return bPlainNow; }
	/** the seconds the last change of view took (the light and the post-processing) */
	double GetLastSwapSeconds() const { return LastSwap; }
	/** v2.7.12: the game view's exposure now: X EV100 (log2 of the white point's luminance), Y the scene's average luminance (cd/m2) */
	FVector2D GetExposure() const;

	virtual void Deinitialize() override;

	/** v2.7.12: the lit view's air and eye, from wtc.FogStartM and wtc.ExposureMinEV100: the morning haze (the height fog) begins 100 m from
	 *  the eye (Unreal lights the fog with the whole sky, unshaded: in a closed pit it glowed blue, 30 - 90 times the pit's own light, and
	 *  added 40% to B6's), and the eye adapts down to EV100 0 and no further (the pupil and its quick adaptation: a darker space is seen dark).
	 *  v2.14.10 (the user: "dark areas are able to get far brighter than human eyes would naturally adjust to"): a dim place is seen dim (wtc.Dimness), its shadows as they are, and going into
	 *  the dark the eye takes its time */
	void ApplyAirAndEye();

	/** v2.8.9: while the time of day is turned (WTCClock): the eye adapts at once, not at its 1 - 3 stops a second, and Lumen renews all its
	 *  stored light every frame (else the day's stays on surfaces for many seconds into a night a hundred thousand times darker) */
	void SetTurning(bool bOn);
	void SeeMirrors(const FVector& Eye);      // (asked every picture)
	/** v2.22.11 (the user: "cant see myself in mirrors when in first person"): a mirror is near and light is drawn: one's own body is there for it to show */
	bool IsMirrorNear() const { return bMirrorsNear && !bPlainNow; }
	/** v2.22.11: the light that falls on a place from the lamps round it, lux, on faces turned to +X, -X, +Y, -Y, +Z, -Z: what lights a moving body in a mirror (Lumen keeps the lamps' light only for what stands still: there it was black) */
	void LightAt(const FVector& P, const AActor* Without, FLinearColor (&Cube)[6]) const;
	/** v2.14.10: the eye alone adapts at once (it was put somewhere else, not walked there) */
	void SetEyeAtOnce(bool bOn);
	/** v2.8.9: the eye after sunset, 0 by day to 1 by night: dim light is seen as dim (wtc.DuskEV), one who is out in the dark adapts further than
	 *  one who comes in from the sun (wtc.NightAdaptEV), and deep blues stay blue (Unreal's tone curve turns them violet unless told) */
	void SetDusk(float Dusk);

private:
	TSharedPtr<class FWTCExposureWatch, ESPMode::ThreadSafe> Watch;

	struct FPiece { TWeakObjectPtr<AStaticMeshActor> Actor; FString Layer; /** 1: what the concrete covers; 2 (v2.18.0): what the framing or the ground covers: drawn only while that is hidden */ int32 Inner = 0; };
	TArray<FPiece> Pieces;

	UPROPERTY()
	TObjectPtr<APostProcessVolume> PlainPost;

	TArray<FBox> Mirrors; bool bMirrorsFound = false, bMirrorsNear = false;
	UPROPERTY()
	TObjectPtr<APostProcessVolume> LitPost;

	/** the sun, the sky light, the sky and the fog: off in the True-Color view */
	TArray<TWeakObjectPtr<USceneComponent>> Light;
	/** v2.15.16: the fixtures' lights (build_ways.py), lit while the electrical system works; not in the True-Color view */
	TArray<TWeakObjectPtr<USceneComponent>> Lamps;
	/** v2.15.17: the EXIT boxes' red light: not switched with the lamps (on their own battery when the power is out: how long, later) */
	TArray<TWeakObjectPtr<USceneComponent>> Exits;
	bool bLampsNow = true, bExitsNow = true;
	void SetLamps(bool bOn, bool bExits);

	float DuskNow = 0.f;
	bool bTurningNow = false, bEyeNow = false;
	void EyeSpeeds();
	/** v2.14.10: how much dimmer than daylight a place is to look, by its luminance (the picture's compensation over EV100) */
	UPROPERTY()
	TObjectPtr<class UCurveFloat> Dimness;
	float DimnessNow = -1.f;
	bool bPlainNow = false;
	double LastSwap = 0.0;
	void SetPlain(bool bPlain);
};
