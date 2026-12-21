// v2.7.6: the player, from the browser viewer's body (src/engine/player.ts): first person, walking with collisions against everything
// solid, stepping up onto anything 1'-3" or lower (stairs, curbs), falling under gravity, crouching (and kept crouched under anything
// lower than standing height), running, jumping; G flies (god mode: free flight, no collisions).  Its numbers are the viewer's, in feet,
// turned into Unreal's centimetres here.  Keys and the mouse are read each frame, as the viewer does: no input assets.
// v2.7.7: the keys and the mouse only while walking (not on the menus; the mouse not while freed by Tab); Esc is the pause menu's.
// v2.7.8: walking speed, mouse sensitivity, invert look, view bobbing and the field of view are the player's settings (WTCSettings).
// v2.7.10: E (or a click) uses what is in reach: a door looked at opens or closes; a ladder is taken hold of, climbed with W and S (Shift faster),
// left at either end or let go with E (Space drops); a steep stair is climbed along its nosing line at 0.4 of the pace, past its own pieces (the
// viewer's world.ladders and world.climbs, here AWTCWays); the feet sound on metal (gratings, stairs, plates, steel, rungs), as the viewer's.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "WTCCharacter.generated.h"

class UCameraComponent;
class AWTCCover;
class AWTCDoor;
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

	/** the benchmark (unreal/scripts/bench.py): the eyes put at a point, looking along a rotation; flying, so it stays there */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetEyeAt(FVector Eye, FRotator Look);

	/** the walk test (unreal/scripts/walk.py): the keys' part played by a script until StopDriving: Forward and Right -1 .. 1 (W/S, D/A),
	 *  Run (Shift), Jump (Space; up when flying), Crouch (Ctrl or C; down when flying) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void Drive(float Forward, float Right, bool bRun, bool bJump, bool bCrouch);

	UFUNCTION(BlueprintCallable, Category = "WTC")
	void StopDriving() { bDriven = false; }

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

	/** the sound under the feet now: grate, stair, plate, steel, rung, concrete, stone, gravel, soil, wood, tile; empty where silent (for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetUnderfoot() const;

	/** the steps heard since the last call, by sound ("rung 6, stair 11"; for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString TakeStepCounts();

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
	/** v2.7.14: the push off the toes, heard */
	virtual void OnJumped_Implementation() override;

private:
	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<UCameraComponent> Eyes;

	bool bGod = false;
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
	struct FMove { FVector From = FVector::ZeroVector, To = FVector::ZeroVector; float T = 0.f, Dur = 0.3f; bool bOff = false; };
	TOptional<FMove> Mv;
	FString Hint;
	bool bSpaceWas = false;
	/** the feet's sounds: the way walked since the last step (ft), the fastest fall since the feet left the ground (ft/s), where the feet were */
	float Walked = 0.f, Fell = 0.f;
	FVector LastFeet = FVector::ZeroVector;
	bool bHaveLast = false;

	bool UseAs(bool bKeyE);
	FVector Feet() const;
	void SetFeet(const FVector& P);
	bool LayerShown(const FString& Layer) const;
	int32 LadderInReach() const;
	AWTCDoor* DoorInView() const;
	AWTCCover* CoverInView() const;
	AActor* InView() const;
	void TickLadder(float Dt, float F, bool bFast, bool bDrop);
	bool TickClimb(float Dt, const FVector& In, float Speed);
	int32 ClimbAt(const FVector& P) const;
	/** off a ladder or a steep stair: walking (on a floor; crouched where there is no room to stand) or falling */
	void LetGo(bool bWalk);
	bool RoomToStand(const FVector& P) const;
	void Steps(float Speed);
	void Sound(const FString& Kind, const TCHAR* Gait, float Gain);
	/** what the feet were on last (a jump's push is heard once they have left it) */
	FString LastOn;
	void ForgetHolds();
};
