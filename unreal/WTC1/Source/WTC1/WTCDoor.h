// v2.7.10: a swinging door, as the viewer's (src/gen/door.ts, src/main.ts): one leaf hinged at a jamb, opened and closed with E (or a click) by
// the body looking at it within 7 ft, swinging a quarter turn in 1.1 s (0.9 of its swing a second).  The leaf stops the body as anything solid.
// v2.15.15: the site's own doors: the leaf with its knob, exit device, sign and its half of the hinges, and the closer's two arms, are pieces of the
// site (AWTCDoorPiece, put in the map shut by unreal/scripts/build_site.py); the door (build_ways.py) carries them by the places and turns the model
// gives for 24 steps of the opening.  A pair's leaves go together.  A door with a closer shuts by itself 3 s after it stands open, and waits while
// somebody is where its leaf comes by.  In a visitor's game the host's doors lead (AWTCGameState).
// The walk test also puts up a plain one (AWTCCharacter::PlaceTestDoor).
#pragma once

#include "CoreMinimal.h"
#include "Engine/StaticMeshActor.h"
#include "GameFramework/Actor.h"
#include "WTCDoor.generated.h"

class UStaticMeshComponent;
class AWTCDoor;

/** pieces of one material that a door carries */
UCLASS()
class WTC1_API AWTCDoorPiece : public AStaticMeshActor
{
	GENERATED_BODY()

public:
	AWTCDoorPiece();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TObjectPtr<AWTCDoor> Door;
};

/** pieces that move as one: their pivot's place and turn (degrees) at equal steps of the opening, from shut to a quarter turn */
USTRUCT(BlueprintType)
struct FWTCDoorMover
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<TObjectPtr<AWTCDoorPiece>> Pieces;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<FVector> At;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<float> Yaw;

	/** v2.15.17: an exit device's crossbar: the pitch it is pushed in by (0: nothing to push) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Press = 0.f;

	/** v2.19.0: a pair of lever handles: how far they turn down on their spindle when the leaf is opened */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Roll = 0.f;

	/** v2.20.7 (the user: "thumb turn locks should move"): a dead bolt's thumbturn: how far it turns while the leaf is locked */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Key = 0.f;

	/** v2.22.11: a slide bolt (a toilet stall's) with the indicator that goes with it: how far (cm) it stands out of its place while the leaf is locked */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector Slide = FVector::ZeroVector;

	/** v2.18.4: the elevator car's leaf, not the landing's */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool bCar = false;

	/** v2.19.1: a coiled cord from its pivot (its fixed end) to here, where it goes with the handle: drawn out and turned as that moves (zero: none) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector Cord = FVector::ZeroVector;

	/** v2.21.10 (the user: "the button should break the glass"): a piece a button breaks: it does not go in with it, it turns by itself (SnapTurns about SnapAxis) and falls by SnapDrop over the last part of the button's way (zero axis: none) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector SnapAxis = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector SnapDrop = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float SnapTurns = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float SnapFrom = 0.f;
};

UCLASS()
class WTC1_API AWTCDoor : public AActor
{
	GENERATED_BODY()

public:
	AWTCDoor();

	/** its number in the export (tools/unreal/export.ts `doors`), what it leads to, the layer it is on */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	int32 Index = -1;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Label;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Layer;

	/** why it does not open (empty: it opens) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Locked;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool Closer = false;

	/** v2.16.0: an elevator's: its controls move it (AWTCLift), no hand */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool Lift = false;

	/** v2.21.10: how much of its way it goes in a second */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Rate = 0.9f;

	/** v2.16.0: its elevator's STOP is pushed in: it stays where it is */
	bool bHold = false;

	/** its leaf's width */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Reach = 91.44f;

	/** a pair's other leaf */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TObjectPtr<AWTCDoor> Mate;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<FWTCDoorMover> Movers;

	/** v2.15.23 (the user: "click the lock to lock/unlock- later we'll have keys"): its key cylinder with the leaf shut: its middle, the way it faces (zero: none on this leaf) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector LockAt = FVector::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector LockOut = FVector::ZeroVector;

	/** v2.20.6: the same bolt's thumbturn or second cylinder on the leaf's other face, the leaf shut (zero: none) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector LockBack = FVector::ZeroVector;

	/** v2.20.8 (the user: "stair doors should be locked on non re-entry floors, but panic bars go around that obviously"): an exit device's bar on the face its cylinder is not on: from there it opens, locked or not */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool bBar = false;

	/** v2.22.11 (the user: "toilet stalls should be lockable"): its lock is a slide bolt, worked from the side it is on alone, by hand, while the leaf is shut: no key */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool bLatch = false;

	/** v2.22.11 (the user: "LAN visitors that do not have key permissions should still be able to use thumb turn locks but not key holes"): whether one who stands at From works its lock without a key: a thumbturn on that face, a stall's bolt */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool ByHand(const FVector& From) const;
	/** whether its lock can be worked at all from there: a stall's bolt not from outside, nor while its door stands open */
	bool LockWorks(const FVector& From) const;

	/** v2.20.8: it stands locked at the start: a stair's door on a floor of no re-entry */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool bStartKeyed = false;

	/** v2.20.16: where a hand takes it that looks at P: a leaf by its knob, anything else where it is looked at; whether it is pressed with a finger (a button, a switch) */
	FVector HandAt(const FVector& P) const;
	bool IsPressed() const;

	/** v2.15.23: no door but a valve's handwheel: E turns it Turns times about ValveAxis (0: a door) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector ValveAxis = FVector::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Turns = 0.f;

	/** v2.17.2: 1: its piece is made as it stands on (a switch's or a breaker's handle); 0: as it stands shut */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Rest = 0.f;

	/** v2.18.2: a push button: how far (cm) it goes in along ValveAxis instead of turning */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Push = 0.f;

	bool IsValve() const { return Turns != 0.f || Push != 0.f; }

	/** v2.17.0: how it stands when the game starts (a valve open, a switch on in ordinary running) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool bStartOpen = false;

	/** v2.17.0: its name, kind (valve, switch, breaker; v2.17.3: detector, station, reset; v2.18.2: stop, start) and system in the plant (AWTCPlant); none: a door */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FName PlantId;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FName PlantKind;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString PlantSystem;

	/** what E does to its wheel or handle */
	FString Hint() const;

	/** the leaf that has the key cylinder: this one, its mate, or none */
	AWTCDoor* KeyLeaf();
	const AWTCDoor* KeyLeaf() const { return const_cast<AWTCDoor*>(this)->KeyLeaf(); }

	/** is this point on the key cylinder (as the leaf stands now)? */
	bool OnLock(const FVector& P) const;

	/** locked and shut: it opens from neither side, by knob or crossbar, until its key cylinder unlocks it (v2.18.4, the user: "the door absolutely cannot open unless its unlocked") */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsLockedShut() const;

	/** v2.20.8: ... to one who stands at From: the bar's side is always free */
	bool IsLockedTo(const FVector& From) const;

	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsKeyed() const { return bKeyed; }

	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetThrown() const { return Thrown; }

	/** v2.18.4: an elevator's: its car's leaf goes with the car (cm over the landing) */
	void SetCarShift(double Up) { CarShift = Up; Place(); }

	/** v2.19.1: opened with the hoistway's key: the car's leaf stays shut, the landing's goes KEYED of its way (src/gen/lift.ts) */
	/** v2.19.13: the car's leaf alone goes: the car stands away from this landing */
	void SetCab(bool bOn) { if (bCab == bOn) return; bCab = bOn; Place(); }
	void SetOnly(bool bOn) { if (bOnly == bOn) return; bOnly = bOn; if (Target > 0.5f) { Target = bOn ? 0.88f : 1.f; SetActorTickEnabled(true); } Place(); }

	/** v2.19.1: a coiled cord's piece (made about O, hung from A to B0, level along the wall) put from A to B */
	static void PutCord(AWTCDoorPiece* P, const FVector& O, const FVector& A, const FVector& B0, const FVector& B);

	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetKeyed(bool bOn, bool bNote = true);

	/** the plain test door's leaf: Width x Height x Thick (cm), its hinge at a floor point, closed along Yaw (from the hinge to the latch); Swing +1 or -1: which way it opens */
	void Setup(FVector Hinge, float Yaw, int32 Swing, float Width, float Height, float Thick);

	/** v2.21.10: a faucet's handle, a bibb's, a flush valve's: smaller and quicker than a pipe's valve, with a sound of its own */
	bool IsTap() const { const FString S = PlantId.ToString(); return S.StartsWith(TEXT("HB-")) || S.EndsWith(TEXT("-TAP")) || S.EndsWith(TEXT("-JAN")) || S.EndsWith(TEXT("-FLUSH")); }

	/** open it if closed (or closing), close it if open (or opening); a pair's leaves together */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void Toggle(bool bByBar = false) { if (Locked.IsEmpty() && !(!bByBar && IsLockedShut() && !IsOpening()) && !Lift && !(PlantKind == TEXT("detector") && IsOpening()) && !(PlantKind == TEXT("stop") && !IsOpening())) Tell(!IsOpening());   /* a detector in alarm stays so until the panel is reset, a STOP pressed until START is */ }

	/** told to open or to close (by hand, or by the host); bNote: the visitors are told */
	void Tell(bool bOpen, bool bNote = true);

	/** how far open: 0 closed .. 1 a quarter turn */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetOpen() const { return Open; }

	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsOpening() const { return Target > 0.5f; }

	/** how far its crossbar is pushed in: 0 at rest .. 1 */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetPress() const { return Pressed; }

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaSeconds) override;

private:
	/** v2.18.4: a door of the building is heard: its latch as it opens, its leaf home in the frame */
	void Sound(bool bShut) const;
	double CarShift = 0.0;
	bool bOnly = false, bCab = false;
	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<USceneComponent> Hinge;

	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<UStaticMeshComponent> Leaf;

	bool bKeyed = false;
	/** how far the thumbturn is round: 0 drawn .. 1 thrown */
	float Thrown = 0.f;
	/** where the cylinder is now, and the way it faces */
	void LockNow(FVector& At, FVector& Out) const;
	float Open = 0.f, Target = 0.f, ClosedYaw = 0.f, Held = 0.f;
	/** the crossbar: pushed by a body on its side, before the leaf moves; held in until the leaf stands open (v2.15.23) */
	float Pressed = 0.f;
	bool bPushed = false;
	bool FromBarSide() const;
	/** by its closer, not by hand */
	bool bShutting = false;
	int32 Swing = 1;
	void Place();
	/** somebody is where the leaf (or its mate's) comes by */
	bool InWay() const;
	void Note();
};
