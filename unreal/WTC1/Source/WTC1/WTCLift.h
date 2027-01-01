// v2.16.0: an elevator's controls and what they do: Freight Elevator 50's (Manual No. 20).  The rules are src/gen/lift.ts's, line by line (they are tried by tools/plans/lift_check.ts); the
// pieces that move and light are put in the map by unreal/scripts/build_site.py and handed to it by build_ways.py.  The host's elevator leads: a visitor's hand on a control is sent to it.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WTCLift.generated.h"

class AWTCDoor;
class AWTCDoorPiece;
class UAudioComponent;
class AWTCCharacter;
class UMaterialInstanceDynamic;
class UMaterialInterface;
class URectLightComponent;

/** one of its controls: a button, a switch, a key */
USTRUCT(BlueprintType)
struct FWTCLiftControl
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Id;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Label;
	/** push, tip, turn, lift */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Move;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Out = FVector::ForwardVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float R = 3.f;
	/** v2.19.1: how far a button goes in (cm); from how far it can be used (cm); from both sides; how far it goes along with the hoistway door's leaf */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Way = 0.17f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Far = 152.4f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") bool bBoth = false;
	/** v2.19.13: it sits on a panel that swings: goes with that one (its Id) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Rides;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Slide = FVector::ZeroVector;
	/** what swings: a point of its hinge, the hinge's axis, how far (degrees) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Pivot = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Axis = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Swing = 0.f;
	/** a coiled cord: its pieces, its fixed end, its other one */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Cord;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector CordA = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector CordB = FVector::ZeroVector;
	/** where the body climbs through: below, in the opening, above */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FVector> Through;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
};

/** v2.19.13: a floor it passes: what the read-outs say there, how high over B6 (ft), does it stop there */
USTRUCT(BlueprintType)
struct FWTCLiftFloor
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Name;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Y = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") bool bStop = false;
};

/** v2.20.3: an entrance over B6 (Doors is B6's, with the car's own leaves): its floor's place in Floors, its hoistway doors.  Its buttons, keyholes and lanterns bear the floor's place: hall@2, halld@2, hkey@2, hin@2, lanu@2, land@2 */
USTRUCT(BlueprintType)
struct FWTCLiftLanding
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") int32 Floor = 0;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoor>> Doors;
};

/** what lights up together */
USTRUCT(BlueprintType)
struct FWTCLiftGlow
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Name;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
};

/** v2.18.4: a piece of the car, or of what hangs between it and something that stays (a rope, a cable: stretched): how much of the car's way its foot (Z0, cm) and its head (Z1) go */
USTRUCT(BlueprintType)
struct FWTCLiftPart
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TObjectPtr<AWTCDoorPiece> Piece;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float A = 1.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float B = 1.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Z0 = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Z1 = 1.f;
};

/** v2.20.18: the counterweight, as it hangs with the car at its highest floor: its body, the compensating ropes under it, the hoist ropes over it; where the first leave their wheel, its foot, where the others start, how high the shaft is built (cm) */
USTRUCT(BlueprintType)
struct FWTCLiftWeight
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Body;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Under;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Over;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Low = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Foot = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Head = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Top = 0.f;
};

/** v2.19.1: what turns as the car goes (the compensating sheave, the governor's): about a point of its axis, its rope R from it (cm) */
USTRUCT(BlueprintType)
struct FWTCLiftSpin
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Axis = FVector::ForwardVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float R = 30.f;
	/** v2.21.10: only as the car goes up (a hydraulic elevator's pump) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") bool bUp = false;
};

USTRUCT()
struct FWTCLiftState
{
	GENERATED_BODY()

	UPROPERTY() bool bLight = true;
	UPROPERTY() bool bFan = true;
	UPROPERTY() uint8 Speed = 2;
	UPROPERTY() bool bStop = false;
	UPROPERTY() bool bInsp = false;
	UPROPERTY() bool bInd = false;
	UPROPERTY() bool bAtt = false;
	UPROPERTY() bool bGen = true;
	UPROPERTY() bool bAnn = true;
	UPROPERTY() bool bRecall = false;
	UPROPERTY() bool bFire = false;
	UPROPERTY() bool bLimit = false;
	UPROPERTY() bool bPhone = false;
	/** v2.19.1: the roof's inspection switch and STOP; the emergency exit open; the hoistway door opened with its key */
	UPROPERTY() bool bTInsp = false;
	UPROPERTY() bool bTStop = false;
	UPROPERTY() bool bHatch = false;
	UPROPERTY() bool bKey = false;
	/** v2.19.13: the firemen's panel swung open; the car's door open away from B6; the way it goes; the floors called, by their places in Floors */
	UPROPERTY() bool bFPanel = false;
	UPROPERTY() bool bCab = false;
	UPROPERTY() float Dir = 1.f;
	UPROPERTY() TArray<uint8> Calls;
	/** v2.20.3: the landing (its place in Floors) whose door the key has opened; the way asked for by the last hall button over B6 (+1, -1, 0 none) */
	UPROPERTY() uint8 KeyAt = 0;
	UPROPERTY() int8 Want = 0;
	/** the button held down now */
	UPROPERTY() FName Held;
	UPROPERTY() bool bB6 = false;
	UPROPERTY() bool bLantern = false;
	/** v2.18.4: how far it stands over B6 (ft), how fast it goes up (ft a second) */
	UPROPERTY() float Pos = 0.f;
	UPROPERTY() float Vel = 0.f;
	/** strokes given so far: of the arrival bell, of the buzzer */
	UPROPERTY() uint8 Chimes = 0;
	UPROPERTY() uint8 Buzzes = 0;
	/** v2.20.18: how many buttons have been pressed so far, the last of them */
	UPROPERTY() uint8 Clicks = 0;
	UPROPERTY() FName Clicked;
};

UCLASS()
class WTC1_API AWTCLift : public AActor
{
	GENERATED_BODY()

public:
	AWTCLift();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Label;
	/** its lamps' circuit: the lights that have it as a tag */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Circuit;
	/** v2.21.10: how fast it goes (ft a second); the switch or breaker its machine hangs on (None: always fed); half its doorway (ft) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Fast = 20.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Power;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Half = 2.6f;
	/** what its car's light hangs on (None: always fed); where its pump stands (zero: it has none): heard there as it goes up, its valve as it goes down */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Lights;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector PumpAt = FVector::ZeroVector;
	/** v2.22.11 (src/gen/lift.ts oil, lower): a hydraulic elevator's valves by their names in the plant: the shutoff in its oil line (shut: the car stands), the manual lowering valve (open: it sinks, with current or without) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName OilValve;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName LowerValve;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftControl> Controls;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftGlow> Glows;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoor>> Doors;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftPart> Car;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftSpin> Spins;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FWTCLiftWeight Weight;
	/** v2.19.13: from the lowest up */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftFloor> Floors;

	/** v2.20.3 */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftLanding> Landings;

	/** a control is pressed, or a switch turned; and let go */
	UFUNCTION(BlueprintCallable, Category = "WTC") void Press(FName Id);
	UFUNCTION(BlueprintCallable, Category = "WTC") void Release();
	/** what E does there */
	FString HintOf(const FWTCLiftControl& C) const;
	/** does it act as long as it is held? */
	static bool IsHeld(FName Id);
	/** the control nearest to the line of sight, no farther off it than its size, within 5 ft; Hit: how far off the first solid thing is.  Off: how far off the line, in its sizes */
	/** can it be used now (src/gen/lift.ts offered)? */
	bool Offers(const FWTCLiftControl& C) const { return C.Id != TEXT("climb") || (S.bHatch && S.Vel == 0.f); }
	/** where a control is now, and the way it faces */
	void WhereNow(const FWTCLiftControl& C, FVector& At, FVector& Out) const;
	/** v2.19.1: the way through the emergency exit, from where the feet are: by the opening, to the other side */
	bool WayThrough(const FVector& Feet, FVector& Via, FVector& To) const;
	const FWTCLiftControl* InView(const FVector& Eye, const FVector& Look, double Hit, double& Off) const;

	/** a switch or a lamp by its name (src/gen/lift.ts), for the scripts */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsOn(FName Name) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsLit(FName Name) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsRinging() const { return !Dead() && (S.bStop || S.Held == TEXT("call")); }
	/** v2.22.11: its disconnect is open, or its feeder dead: nothing of it lives */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsDead() const { return Dead(); }
	/** v2.22.11: its oil line is shut; its manual lowering valve stands open */
	bool OilShut() const;
	bool Sinks() const;
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 GetSpeed() const { return S.Speed; }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 GetChimes() const { return S.Chimes; }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 GetClicks() const { return S.Clicks; }
	/** v2.19.15: what is left at an ear, 0 .. 1, of the loudest of its sounds (bell, chime, run, telephone) where they are now: with no wall between, for the scripts */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetHeardAt(FVector Ear) const;
	/** how bright its car's lamps are set, in lumens together */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetLumens() const;

	/** v2.19.1: how far its sheave has turned (degrees), for the scripts */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetSpin() const { return Spins.IsEmpty() ? 0.f : FMath::RadiansToDegrees(static_cast<float>(Shift()) / Spins[0].R); }
	/** v2.20.18: how high the counterweight's foot hangs over its lowest place, feet (it goes up as the car goes down), for the scripts */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetWeightAt() const;
	/** v2.18.4: feet over B6, feet a second */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetPos() const { return S.Pos; }
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetVel() const { return S.Vel; }
	/** v2.19.15: how often a rider had to be put back on the floor, for the scripts */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 GetKept() const { return Kept; }
	/** v2.19.13: what the read-outs say now */
	UFUNCTION(BlueprintCallable, Category = "WTC") FString GetFloor() const { return Floors.IsEmpty() ? FString() : Floors[NearestFloor()].Name; }
	/** v2.20.3: how far a landing's hoistway door stands open, for the scripts (the floor's place in Floors; 0: B6) */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetLandingOpen(int32 Floor) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountCalls() const { return S.Calls.Num() + (S.bB6 ? 1 : 0); }

	virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float Dt) override;

private:
	UPROPERTY(ReplicatedUsing = OnRep_S) FWTCLiftState S;
	UFUNCTION() void OnRep_S();

	float OpenFor = 0.f;
	/** the car's way: by inspection, or home; the pieces, lamps and doors brought to where it stands */
	void Travel(float Dt);
	int32 NearestFloor() const;
	int32 StandsAt() const;
	int32 Landed() const;
	void Call(int32 K);
	void Arrive(int32 K);
	void Cab(bool bOn);
	/** how a panel that swings stands now (without the car's way): its turn */
	FQuat Swung(const FWTCLiftControl& C) const;
	const FWTCLiftControl* PanelOf(const FWTCLiftControl& C) const { return C.Rides.IsNone() ? nullptr : Controls.FindByPredicate([&C](const FWTCLiftControl& Q) { return Q.Id == C.Rides; }); }
	int32 Said = -1;
	void Carry();
	/** v2.19.15 (the user: "in the elevators, sometimes visiting players will fall through the floor"): in a visitor's game the car's place comes some 20 times a second: between them it goes on at its speed, a picture at a time
	 *  (it stood, then jumped up to a foot, through the feet of who was in the air) */
	float Follow(float Dt);
	float Since = 0.f;
	bool bTold = false;
	/** ... and whoever is in the car, or on its roof, is carried by the car itself, the body as much as the floor in the same moment, in the air too; one who was in it is not let through its floor */
	void Bring(double By);
	void KeepIn();
	bool Holds(const AWTCCharacter* C, bool bWas) const;
	TSet<TWeakObjectPtr<AWTCCharacter>> Riders;
	FBox2D Plan = FBox2D(ForceInit);
	double Floor0 = 0.0;
	int32 Kept = 0;
	/** the motor's speed as it is heard, 0 .. 1 */
	float Turns = 0.f;
	/** v2.19.15: its sounds go where the car goes, and fade with the way to it (WTCAudio) */
	void PlaceSounds();
	FVector ChimeAt() const;
	UPROPERTY() TObjectPtr<class USoundAttenuation> Around;
	UPROPERTY() TObjectPtr<class USoundAttenuation> Nigh;
	bool Moves(const FWTCLiftControl& C) const { FName Is; int32 At = 0; return !LandingOf(C.Id, Is, At); }
	/** v2.20.3 (src/gen/lift.ts landingOf, pairAt, onward): a control at a landing: what it is, its floor's place in Floors */
	static bool LandingOf(FName Id, FName& Is, int32& At);
	const TArray<TObjectPtr<AWTCDoor>>* PairAt(int32 Floor) const;
	AWTCDoor* KeyDoor() const { const TArray<TObjectPtr<AWTCDoor>>* P = PairAt(S.KeyAt); return P && !P->IsEmpty() ? (*P)[0].Get() : nullptr; }
	float Onward() const;
	/** the landings' doors go with the car's, where it stands at one */
	void Vane();
	bool Halted() const { return S.bStop || S.bTStop || Dead(); }
	/** v2.21.10: its disconnect is open */
	bool Dead() const;
	/** its car's light has no current */
	bool IsDark() const;
	bool bDarkShown = false;
	/** v2.22.11: as it was last shown */
	bool bDeadShown = false;
	/** how far the pump has turned (cm of the car's way up) */
	double Gone = 0.0, GoneAt = 0.0;
	bool Inspecting() const { return S.bInsp || S.bTInsp; }
	void Key(bool bOn, int32 Floor = 0);
	double Shift() const { return Stands * 30.48; }
	float Stands = 0.f;
	TArray<FVector> CarAt, LampAt;
	TMap<TObjectPtr<AWTCDoorPiece>, FVector> WeightAt;
	TMap<TObjectPtr<AWTCDoorPiece>, FVector> GlowAt;
	UPROPERTY() TObjectPtr<UAudioComponent> Hum;
	UPROPERTY() TObjectPtr<UAudioComponent> Tone;
	bool bPhoneHeard = false;
	/** how far each control is moved now */
	TArray<float> Moved;
	/** v2.20.7 (the user: "elevator doors dont ding each time they open, they ding when arriving at a floor"): it has gone since its doors last opened */
	bool bWent = false;
	uint8 ChimesHeard = 0, BuzzesHeard = 0, ClicksHeard = 0;
	bool bShown = false, bSwung = false;

	UPROPERTY() TArray<TObjectPtr<URectLightComponent>> Lamps;
	TArray<float> Lumens;
	UPROPERTY() TMap<TObjectPtr<AWTCDoorPiece>, TObjectPtr<UMaterialInterface>> Dark;
	UPROPERTY() TMap<FName, TObjectPtr<UMaterialInstanceDynamic>> Lit;
	UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> TubeOut;
	/** v2.20.13: the same lights for what is printed: a number or a word shines, not the square it is printed on */
	UPROPERTY() TMap<FName, TObjectPtr<UMaterialInstanceDynamic>> LitInk;
	UPROPERTY() TObjectPtr<UAudioComponent> Bell;

	void Tell(bool bOpen);
	bool* SwitchOf(FName Id);
	bool InDoorway() const;
	/** the lamps, the bell and the doors' hold, as the state has them */
	void Show();
	float Open() const;
	float Target() const;
};
