// v2.7.6: the player, from the browser viewer's body (src/engine/player.ts): first person, walking with collisions against everything
// solid, stepping up onto anything 1'-3" or lower (stairs, curbs), falling under gravity, crouching (and kept crouched under anything
// lower than standing height), running, jumping; G flies (god mode: free flight, no collisions).  Its numbers are the viewer's, in feet,
// turned into Unreal's centimetres here.  Keys and the mouse are read each frame, as the viewer does: no input assets.
// v2.7.7: the keys and the mouse only while walking (not on the menus; the mouse not while freed by Tab); Esc is the pause menu's.
// v2.7.8: walking speed, mouse sensitivity, invert look, view bobbing and the field of view are the player's settings (WTCSettings).
// v2.7.10: E (or a click) uses what is in reach: a door looked at opens or closes; a ladder is taken hold of, climbed with W and S (Shift faster),
// left at either end or let go with E (Space drops); a steep stair is climbed along its nosing line at 0.4 of the pace, past its own pieces (the
// viewer's world.ladders and world.climbs, here AWTCWays); the feet sound on metal (gratings, stairs, plates, steel, rungs), as the viewer's.
// v2.14.10: F is a flashlight, until the building's own lights come (the eye no longer turns a dark basement into a lit room: WTCSite).
// v2.14.11: several players (WTCLan): each game moves its own body and the host takes its word for where that is; the others' bodies are drawn as
// plain figures walking, their flashlights with them.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "WTCCharacter.generated.h"

class UCameraComponent;
class USpotLightComponent;
class UStaticMesh;
class UStaticMeshComponent;
class AWTCCover;
class AWTCDoor;
class AWTCLift;
class AWTCWays;

UCLASS()
class WTC1_API AWTCCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	AWTCCharacter();

	/** free flight without collisions (G), as the viewer's god mode */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetGod(bool bOn);

	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsGod() const { return bGod; }
	/** v2.20.16: where its feet are (what it draws after it: WTCWater) */
	FVector GetFeet() const { return Feet(); }
	bool IsFlying() const { return bGod; }

	/** the benchmark (unreal/scripts/bench.py): the eyes put at a point, looking along a rotation; flying, so it stays there */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetEyeAt(FVector Eye, FRotator Look);

	/** the walk test (unreal/scripts/walk.py): the keys' part played by a script until StopDriving: Forward and Right -1 .. 1 (W/S, D/A),
	 *  Run (Shift), Jump (Space; up when flying), Crouch (Ctrl or C; down when flying) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void Drive(float Forward, float Right, bool bRun, bool bJump, bool bCrouch);
	/** v2.18.4 (the user): whether the others see its name over its head: not while it crouches */
	UFUNCTION(BlueprintPure, Category = "WTC")
	bool ShowsName() const { return !bIsCrouched; }

	UFUNCTION(BlueprintCallable, Category = "WTC")
	void StopDriving() { bDriven = false; }

	/** v2.20.16 (the user: "you can include crawling (c)"), C: on hands and knees, till C again, Ctrl or Space; false when there is no room to get up */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool SetCrawl(bool bOn);
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsCrawling() const { return bCrawl; }

	/** the walk test's step and block: the engine's cube, Size (along, across, height) cm, its bottom's centre at Base */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	AActor* PlaceTestBox(FVector Base, FVector Size, float BoxYaw);

	/** a new walk (the menu's Explore): standing at a point, looking along a rotation, walking (not flying) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void Respawn(FVector Location, FRotator Look);

	/** the view turned to a rotation (the mouse's part, for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetLook(FRotator Look);

	/** the settings that act at once (the field of view), when one changes; the others are read each frame */
	void ApplySettings();

	/** the eyes' field of view now, degrees horizontal at 16:9 (for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetEyesFov() const;

	/** v2.20.16: the eyes and where they look, this player's or another's */
	void EyeOf(FVector& At, FRotator& Look) const;
	/** what is in the hand is used (the left mouse button's part, for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetWork(bool bOn) { bDWork = bOn; }

	/** v2.14.10, F: the flashlight */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetTorch(bool bOn);
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsTorchOn() const { return bTorch; }
	/** v2.20.16 (the scripts): a figure put down at a floor point: "stand", "walk", "back", "left", "right", "run", "crouch", "sneak", "climb", "fall", "torch", "hold" */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	AActor* PlaceTestFigure(FVector Feet, float FigureYaw, const FString& What, FColor Colour, float Look = 0.f);

	/** v2.20.16 (the user), F5: seen from its own eyes (0), from behind over its shoulder (1), from the front (2) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetPerson(int32 What);
	UFUNCTION(BlueprintCallable, Category = "WTC")
	int32 GetPerson() const { return Person; }
	/** for the scripts: how far the picture is taken from the eyes (ft), and whether its own figure is drawn */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetViewArm() const;
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsFigureDrawn() const;
	/** v2.22.11: in first person, near a mirror: its body stands there for the mirror alone */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool InMirror() const;
	/** how deep its own figure stands in the world, cm, and with what of it (UWTCFigure) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float DeepestInWorld(FString& What) const;
	/** whether its hands bend and hold as hands do (UWTCFigure) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float PalmSide(FString& What) const;
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float WristStrain(FString& What) const;
	virtual void CalcCamera(float Dt, struct FMinimalViewInfo& Out) override;

	virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

	/** v2.7.10, E: a door looked at within 7 ft opens or closes; v2.7.13, a trench's cover plate is lifted aside or put back; else the ladder in reach is taken hold of, or the one in hand let go.  True when
	 *  something happened (a click does the same, but does not let go) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool Use() { return UseAs(true); }

	/** what E does here, for the line under the middle of the view (the viewer's); empty when nothing */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetHint() const { return Hint; }

	/** what the body is on (for the scripts): "ladder <i>", "ladder off" (stepping off), "stair <i>", or empty */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetHold() const;

	/** what the feet are on now: grate, stair, plate, steel, rung, concrete, stone, gravel, soil, wood, tile; empty in the air (for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetUnderfoot() const;

	/** v2.19.1: the steps heard since last asked, by what they were on ("concrete 12, stair 8") */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString TakeSteps() const;

	/** how many the map has: 0 ladders, 1 steep stairs, 2 boxes round gratings and stairs (-1: no ways in the map) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	int32 CountWays(int32 What) const;

	/** the walk test's door: a leaf Width x Height (cm, 1 3/4" thick), its hinge at a floor point, closed along DoorYaw, opening to its left */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	AActor* PlaceTestDoor(FVector Hinge, float DoorYaw, float Width, float Height);

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaSeconds) override;
	/** crouched, the body is narrower too (the viewer's 0.75 ft against 0.9 ft): through gaps it could not pass standing */
	virtual void OnStartCrouch(float HalfHeightAdjust, float ScaledHalfHeightAdjust) override;
	virtual void OnEndCrouch(float HalfHeightAdjust, float ScaledHalfHeightAdjust) override;

private:
	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<UCameraComponent> Eyes;

	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<USpotLightComponent> Torch;

	UPROPERTY(ReplicatedUsing = OnRep_Torch)
	bool bTorch = false;
	UFUNCTION() void OnRep_Torch();
	UFUNCTION(Server, Reliable) void ServerTorch(bool bOn);
	/** a cover lifted or put back by a visitor: done by the host, who tells everyone (AWTCGameState) */
	UFUNCTION(Server, Reliable) void ServerCover(AWTCCover* Cover, FVector_NetQuantize10 AtFeet, bool bFlying);
	/** v2.15.15: a door opened or closed by a visitor, the same way */
	UFUNCTION(Server, Reliable) void ServerDoor(AWTCDoor* Door);
	/** v2.16.0: an elevator's control pressed by a visitor (no name: let go) */
	UFUNCTION(Server, Reliable) void ServerHead(int32 Head);
	/** v2.20.16: a visitor takes an item in hand (-1: puts down what it holds); uses it, or stops */
	UFUNCTION(Server, Reliable) void ServerItem(int32 Item);
	UFUNCTION(Server, Reliable) void ServerWork(bool bOn);
	int32 ItemInView() const;
	bool bWorking = false, bDWork = false;
	UFUNCTION(Server, Reliable) void ServerLift(AWTCLift* Lift, FName Id);
	/** v2.22.11: a button or a key of the central control panel worked by a visitor */
	UFUNCTION(Server, Reliable) void ServerBoard(int32 Item, uint8 Part);
	/** v2.15.23: a door locked or unlocked by a visitor */
	UFUNCTION(Server, Reliable) void ServerLock(AWTCDoor* Door, bool bOn);
	/** the flashlight in the hand, following the view a little behind it */
	void HoldTorch(float Dt, const FVector& Eye, const FRotator& Look);

	// v2.14.11, v2.20.16: another player's body as this game draws it (WTCFigure), the flashlight in its hand, its shirt
	UPROPERTY() TObjectPtr<UStaticMesh> Round;
	UPROPERTY() TObjectPtr<UMaterialInterface> Cloth;
	UPROPERTY() TObjectPtr<class UWTCFigure> Figure;
	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> TorchBody;
	bool bTorchMade = false;
	UPROPERTY(Replicated) FColor Shirt = FColor(0, 0, 0, 0);
	UFUNCTION(Server, Reliable) void ServerShirt(FColor Colour);
	void WearShirt();
	/** v2.20.16: on hands and knees (a crouch, lower); what the hand last went out to: how often so far, and where, with the fist or the forefinger */
	UPROPERTY(ReplicatedUsing = OnRep_Crawl) bool bCrawl = false;
	UFUNCTION() void OnRep_Crawl() { FitLow(); }
	UFUNCTION(Server, Reliable) void ServerCrawl(bool bOn);
	void FitLow();
	UPROPERTY(ReplicatedUsing = OnRep_Used) uint8 UsedTimes = 0;
	UPROPERTY(Replicated) FVector_NetQuantize10 UsedAt = FVector::ZeroVector;
	UPROPERTY(Replicated) bool bUsedFinger = false;
	UFUNCTION() void OnRep_Used() { UseFor = 0.75f; }
	UFUNCTION(Server, Reliable) void ServerUsed(FVector_NetQuantize10 At, bool bFinger);
	void HandTo(const FVector& At, bool bFinger);
	float UseFor = 0.f;
	bool bOnLadder = false; float StepLift = 0.f; double StoodAt = 0.0;
	void MakeFigure();
	/** F5: where the picture is taken from: kept clear of walls; the eyes turned to what is under the middle of the picture */
	void StandBack(float Dt);
	int32 Person = 0; float ArmShare = 1.f; FVector ViewAt = FVector::ZeroVector; FRotator ViewTurn = FRotator::ZeroRotator;
	void TickFigure(float Dt);

	bool bGod = false;
	float Wedged = 0.f; FVector WedgedAt = FVector::ZeroVector;
	bool bDriven = false, bDRun = false, bDJump = false, bDCrouch = false;
	float DForward = 0.f, DRight = 0.f;
	bool bLookInit = false;
	float Yaw = 0.f, Pitch = 0.f;
	/** the eyes over the feet (cm), eased as the body crouches and stands */
	float EyeOverFeet = 0.f;
	/** the walk's bob: its amount (0 .. 1.3) and phase */
	float BobA = 0.f, BobPh = 0.f;

	// v2.7.10: the ladders and steep stairs (the map's AWTCWays), E, the feet's sounds
	UPROPERTY()
	TObjectPtr<AWTCWays> Ways;

	/** the ladder in hand, the steep stair the body is on (-1: none) */
	int32 LadderIdx = -1, ClimbIdx = -1;
	/** a short move on to a ladder, or off it at an end (with a hop) */
	struct FMove { FVector From = FVector::ZeroVector, To = FVector::ZeroVector; float T = 0.f, Dur = 0.3f; bool bOff = false; /** v2.19.1: by way of this point (through the elevator's emergency exit) */ bool bVia = false; FVector Via = FVector::ZeroVector; };
	TOptional<FMove> Mv;
	/** v2.19.1: the feet's sounds: where they were, how far since the last one, how fast they fell (ft, ft a second) */
	void Steps(float Dt);
	void Footfall(float Hard);
	bool bLeftFoot = false;
	FVector StepAt = FVector::ZeroVector;
	float Walked = 0.f, Fell = 0.f;
	FString Hint;
	bool bSpaceWas = false;

	bool UseAs(bool bKeyE);
	FVector Feet() const;
	void SetFeet(const FVector& P);
	bool LayerShown(const FString& Layer) const;
	int32 LadderInReach() const;
	bool LadderInSight(const struct FWTCLadder& L) const;
	/** nothing stands between the ladder's top and the place to step off on to */
	bool WayOff(const struct FWTCLadder& L) const;
	AWTCDoor* DoorInView() const;
	AWTCCover* CoverInView() const;
	/** v2.22.11: the central control panel's control looked at, its number and one more (0: none), and its part */
	int32 BoardInView(int32& Part) const;
	/** v2.20.15: the sprinkler head looked at, or -1 */
	int32 HeadInView() const;
	/** v2.16.0: the elevator's control looked at, and its elevator; what is held down there now */
	const struct FWTCLiftControl* LiftInView(AWTCLift*& Lift) const;
	UPROPERTY() TObjectPtr<AWTCLift> HeldLift;
	AActor* InView(FVector* At = nullptr, float Reach = 0.f) const;
	/** v2.15.23: the leaf whose key cylinder is under the middle of the view */
	AWTCDoor* LockInView() const;
	void TickLadder(float Dt, float F, bool bFast, bool bDrop);
	bool TickClimb(float Dt, const FVector& In, float Speed);
	int32 ClimbAt(const FVector& P) const;
	/** off a ladder or a steep stair: walking (on a floor; crouched where there is no room to stand) or falling */
	void LetGo(bool bWalk);
	bool RoomToStand(const FVector& P) const;
	void ForgetHolds();
};
