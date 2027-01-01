// v2.20.16 (the user: "It may be time to drastically overhaul the playermodel too ... just needs to be more human like"; "in the lan menu (L) you should see a preview of yourself and get to pick your shirt color"):
// a person: a body with skin, hair, a shirt, trousers and shoes (/Game/Figure, made by tools/figure and unreal/scripts/build_figure.py) that stands, walks any way, runs, crouches, falls, climbs ladders, looks up and
// down, and holds in its hands what the player holds.  Used for the other players over the LAN and for the picture of oneself on the LAN page (AWTCMirror).
#pragma once

#include "CoreMinimal.h"
#include "Animation/AnimInstance.h"
#include "Components/SkeletalMeshComponent.h"
#include "GameFramework/Actor.h"
#include "WTCFigure.generated.h"

class UAnimSequence;
class USceneCaptureComponent2D;
class UTextureRenderTarget2D;
class UMaterialInstanceDynamic;

/** what the body is doing: set each frame by whoever moves it */
struct FWTCStance
{
	FVector2D Go = FVector2D::ZeroVector;   // cm/s over the ground: ahead, to its right
	bool bCrouch = false, bCrawl = false, bAir = false, bClimb = false, bTorch = false;
	float Pitch = 0.f;                      // where it looks, degrees up
	double Height = 0.0;                    // cm: the feet's height in the world (which rung each hand and foot is at)
	bool bLeft = false, bRight = false;     // the hands have something to hold, at these places of the world
	FVector Left = FVector::ZeroVector, Right = FVector::ZeroVector;
	/** how what is held lies in each fist: along this way of the world, toward the thumb (zero: the hand is only brought there), this thick (its radius, cm) */
	FVector Bar[2] = { FVector::ZeroVector, FVector::ZeroVector }; float Thick[2] = { 1.5f, 1.5f };
	/** the right hand goes out to something for a moment (a knob, a lever, a button), at `Right`: with the fist (1) or the forefinger (2) */
	int32 Use = 0;
	/** it feels what is round it: feet on the floor and the steps, nothing of it in a wall, a thing or another player */
	bool bTouch = false;
};

/** one moment of it, handed to the thread that poses the bones */
struct FWTCPosing
{
	static constexpr int32 CLIPS = 24;
	float Weight[CLIPS] = {}; float At[CLIPS] = {};
	float Dt = 0.f, Pitch = 0.f, Climb = 0.f, Crawl = 0.f, Rung = 0.f, Hold[2] = {}, Grip[2] = {}, Point = 0.f, Lean = 0.f; bool bUse = false;
	FVector Hand[2] = { FVector::ZeroVector, FVector::ZeroVector };
	FVector Bar[2] = { FVector::ZeroVector, FVector::ZeroVector }; float Thick[2] = { 1.5f, 1.5f };
	/** the body moved off what it would stand in; let down to the lower foot; each foot's floor over the body's; a hand stopped by a wall, and where */
	FVector Shift = FVector::ZeroVector; float Drop = 0.f, FootUp[2] = {}, Feel = 0.f, Stopped[2] = {}; FVector Stop[2] = { FVector::ZeroVector, FVector::ZeroVector };
};

/** where its limbs would be if nothing stood in their way (in its own space): what is felt for */
struct FWTCReach
{
	bool bKnown = false; FVector Head = FVector::ZeroVector, Shoulder[2], Elbow[2], Hand[2], Hip[2], Knee[2], Foot[2], Toe[2];
	FVector Bent[2] = { FVector::ZeroVector, FVector::ZeroVector };      // (the elbows as they are when the hands hold something)
};

UCLASS(Transient, NotBlueprintable)
class WTC1_API UWTCFigureAnim : public UAnimInstance
{
	GENERATED_BODY()
public:
	FWTCStance Stance;
	FWTCPosing Posing;
	FWTCReach Reach;
	UPROPERTY() TArray<TObjectPtr<UAnimSequence>> Clips;
	virtual void NativeInitializeAnimation() override;
	virtual void NativeUpdateAnimation(float Dt) override;
protected:
	virtual FAnimInstanceProxy* CreateAnimInstanceProxy() override;
private:
	void Touch(float Dt, const USkeletalMeshComponent* C);
	float Phase = 0.f, Clock = 0.f, Run = 0.f, Move = 0.f, Crouch = 0.f, Air = 0.f, AirFor = 0.f;
	FVector2D Way = FVector2D(1.0, 0.0);
};

UCLASS()
class WTC1_API UWTCFigure : public USkeletalMeshComponent
{
	GENERATED_BODY()
public:
	UWTCFigure();
	/** the body put on, its feet at the component's place, looking along the parent's X; false when the figure is not in the game's content */
	bool Dress();
	void Pose(const FWTCStance& S);
	void SetShirt(const FLinearColor& Colour);
	/** v2.22.11: the light on it, for the mirrors' rays alone (UWTCSite::LightAt; the materials' LightXP .. LightZN: build_figure.py `lit`) */
	void LightFor(float Dt, const FVector& Chest);
	/** the colours to pick from, and the one a player who picked none gets */
	static const TArray<FColor>& Shirts();
	/** (the scripts) how deep the figure, as it is drawn now, stands in the world round it, cm, and with what of it */
	UFUNCTION(BlueprintCallable, Category = "WTC") float DeepestInWorld(FString& What) const;
	/** (the scripts; the user: "make sure the hands dont invert") the worst of its two hands: how far, cm, the middle finger's end stands on the palm's side of its knuckle (less than nothing: bent backward), and, when it holds something, how far that lies on the palm's side */
	UFUNCTION(BlueprintCallable, Category = "WTC") float PalmSide(FString& What) const;
	/** (the scripts; the user: "the hands themselves look so contorted") the worst of what forearms and wrists do while they hold something, against the farthest they go (1) */
	UFUNCTION(BlueprintCallable, Category = "WTC") float WristStrain(FString& What) const;
	/** where the flashlight lies in the fist, and which way */
	bool TorchAt(FVector& At, FVector& Way) const;
	/** (the scripts) an editor's work on the skeleton: its own proportions, every bone moved as the clips say */
	UFUNCTION(BlueprintCallable, Category = "WTC") static void FitSkeleton(USkeleton* Bones, USkeletalMesh* Body);
private:
	UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> Shirt;
	UPROPERTY() TArray<TObjectPtr<UMaterialInstanceDynamic>> Skins;
	FLinearColor Light[6] = {}, LightNow[6] = {}; float LightIn = 0.f;
	FLinearColor Colour = FLinearColor(0.f, 0.f, 0.f, 0.f);
};

/** oneself, for the LAN page: the figure alone before a plain wall, with its own lamps, far from the building, drawn into a picture while the page is open */
UCLASS(Transient, NotPlaceable)
class WTC1_API AWTCMirror : public AActor
{
	GENERATED_BODY()
public:
	AWTCMirror();
	virtual void Tick(float Dt) override;
	void SetShirt(const FLinearColor& Colour);
	/** turned by the mouse, degrees */
	void Turn(float By) { Yaw += By; Touched = 6.f; }
	UTextureRenderTarget2D* GetPicture() const { return Picture; }
	enum { WIDE = 460, TALL = 760 };
protected:
	virtual void BeginPlay() override;
private:
	UPROPERTY() TObjectPtr<UWTCFigure> Figure;
	UPROPERTY() TObjectPtr<USceneCaptureComponent2D> Eye;
	UPROPERTY() TObjectPtr<UTextureRenderTarget2D> Picture;
	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> Paper_;
	float Yaw = 20.f, Clock = 0.f, Touched = 0.f;
};
