// v2.17.0: the plant: what the valves, switches and breakers of the building stand at, by name, and what that does.  Each is an AWTCDoor with a wheel or a handle (WTCDoor.h); this one
// actor (put in the map by unreal/scripts/build_ways.py from site.json's `plant`, `rotors`, `vents`) knows them by their ids (src/gen/door.ts `plant`), writes down every change
// (Saved/Plant/log.csv, and how all stand now: Saved/Plant/state.json), and answers for anything that depends on them: IsOpen, IsFed, Runs.
//   A fan's wheel turns while its feed is live and the mechanical and electrical systems work (the Options); it takes seconds to reach its speed and longer to run down.
//   At its grilles and registers dust shows the air's way: a few motes at each, moved by their material alone (M_Motes), none while the fan stands.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WTCPlant.generated.h"

class AWTCDoor;
class AWTCDoorPiece;
class UInstancedStaticMeshComponent;

/** one fan's or pump's turning parts */
USTRUCT(BlueprintType)
struct FWTCRotor
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Unit;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Axis = FVector::ForwardVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Rpm = 0.f;
	/** how wide its wheel is (cm): how loud it is heard */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Reach = 60.f;
	/** v2.19.1: what it is shown with (the visibility menu): hidden, it is not heard */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Layer;
};

/** v2.18.2: a gauge's pointer: whose, what it shows (temp, air, chw, stm, main), its pieces, its pivot, the way it faces */
USTRUCT(BlueprintType)
struct FWTCNeedle
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Unit;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Reads;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Axis = FVector::ForwardVector;
};

/** v2.18.2: what sounds, and where: a horn, the fire alarm panel's buzzer, water out of a hose bibb, steam out of a safety valve's discharge */
USTRUCT(BlueprintType)
struct FWTCSounder
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Kind;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Of;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	/** v2.19.1: the way a horn blows (zero: all ways); what it is shown with */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Out = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Layer;
};

/** v2.19.1: a line that is heard along its length: a duct of a unit (its sheets give as the air comes), or a large pipe (what flows in it: water, steam), Size inches across */
USTRUCT(BlueprintType)
struct FWTCLine
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Kind;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Unit;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Layer;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Size = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FVector> Pts;
};

/** v2.19.1: where the air itself is heard: the machine room, the plenum and its shafts: a box of it */
USTRUCT(BlueprintType)
struct FWTCZone
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Kind;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Min = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Max = FVector::ZeroVector;
};

/** v2.18.2: the pipes' net (tools/plans/b6_net.py): two stretches that join, a valve between them or none */
USTRUCT(BlueprintType)
struct FWTCNetJoin
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") int32 A = 0;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") int32 B = 0;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Valve;
};

/** ... and what it feeds: a coil's pipe, a bibb, a line that leaves the level (its name begins with =) */
USTRUCT(BlueprintType)
struct FWTCNetLoad
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") int32 At = 0;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Name;
};

/** a grille or a register: its middle, the way it faces, its half sizes along Side and across (cm), the air's speed through it (cm/s; under 0: into it) */
USTRUCT(BlueprintType)
struct FWTCVent
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Unit;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Out = FVector::ForwardVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Side = FVector::RightVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector2D Half = FVector2D(20.0, 20.0);
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Speed = 200.f;
	/** v2.19.8: the switch of its unit: its dust (or its water) is hidden with it */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Layer;
};

/** what feeds what: Load is live while Source is (and Source's own switch, if there is one, is on) */
USTRUCT(BlueprintType)
struct FWTCFeed
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Load;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Source;
};

/** v2.17.3: a smoke detector: its item, its unit, in the unit's casing or its duct; the machines it stops, and those that stop when casing and duct both have smoke (cross zoning) */
USTRUCT(BlueprintType)
struct FWTCAlarm
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Id;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Unit;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") bool bCasing = false;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FName> Stops;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FName> Cross;
};

UCLASS()
class WTC1_API AWTCPlant : public AActor
{
	GENERATED_BODY()

public:
	AWTCPlant();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoor>> Items;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCRotor> Rotors;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCVent> Vents;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCFeed> Feeds;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCAlarm> Alarms;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCNeedle> Needles;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCSounder> Sounders;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLine> Lines;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCZone> Zones;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCNetJoin> NetJoins;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<int32> NetSources;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCNetLoad> NetLoads;

	/** v2.18.2: what hangs on this valve, switch or button, and how that stands now: the hint's second line */
	UFUNCTION(BlueprintCallable, Category = "WTC") FString Says(const AWTCDoor* D) const;
	/** how much of a load's supply reaches it through the open valves (STM-, CHWS-L-, CHWR-L- and the unit; HB- and the column; = and a line's name), 0 .. 1 */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetSupply(FName Load) const { const float* V = Supply.Find(Load); return V ? *V : 0.f; }
	/** v2.19.8: what a unit's supply air controller is set to, deg F */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetSet(FName Unit) const;
	/** what a gauge shows of a unit, 0 .. 1 of its scale */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetReading(FName Unit, FName Reads) const;
	/** the air a unit supplies, deg F */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetTemp(FName Unit) const { const float* V = Temp.Find(Unit); return V ? *V : 75.f; }
	/** the item that is off between a unit and its source: the first one from the unit on; none: it is fed */
	UFUNCTION(BlueprintCallable, Category = "WTC") FName GetBreak(FName Unit) const;
	/** water runs out of this bibb */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool Runs_Water(FName Bibb) const { return Taps.Contains(Bibb) && IsOpen(Bibb) && GetSupply(Bibb) > 0.f; }
	/** how many of the plant's sounds play now (fan, horn, panel, water), and how many it has */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountSounds(FName Kind, bool bPlaying) const;
	/** v2.19.1: how loud the loudest of a kind plays now (fan, horn, panel, water, phone, flow, steam, room, plenum) */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetLoudness(FName Kind) const;
	/** ... and how often a duct has been heard to give since the start */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountPops() const { return Pops; }

	/** a valve is open, a switch is on; one it does not know: true (nothing is in the way) */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsOpen(FName Id) const;
	/** this one is on, and all that feeds it */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsFed(FName Id) const;
	/** the unit's motor has its current */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool Runs(FName Unit) const;
	/** its speed now, 0 .. 1 */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetSpeed(FName Unit) const { const float* V = Speed.Find(Unit); return V ? *V : 0.f; }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountChanges() const { return Changes; }
	/** v2.17.2: a lighting circuit's lights burn (its breaker, its panel's main, its own wall switch) */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountLamps(FName Circuit, bool bLit) const;
	/** v2.17.3: the fire alarm holds this machine stopped */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsStopped(FName Unit) const;
	/** how many detectors and stations are in alarm (all, or of one unit) */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountAlarms() const;
	/** a lamp's circuit is lit: fed, or one of the alarm's own (FA-ALARM, FA-TROUBLE, a detector's by its id) */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsLit(FName Circuit) const;
	/** every item: id, open or shut */
	UFUNCTION(BlueprintCallable, Category = "WTC") TArray<FString> GetStates() const;

	/** the world's one, or none */
	static AWTCPlant* Of(const UWorld* W);

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float Dt) override;

private:
	TMap<FName, TObjectPtr<AWTCDoor>> ById;
	TMap<FName, FName> FedBy;
	TMap<FName, float> Speed;
	TArray<float> Angle;
	TArray<bool> Was;
	UPROPERTY() TArray<TObjectPtr<UInstancedStaticMeshComponent>> Air;
	float Since = 1.f;
	int32 Changes = 0;
	void Look();
	bool Smells(FName Id) const;
	/** v2.19.6: the flash tanks' safety valves (SV-): their lever lifted, steam blows out of their discharge in the plenum */
	static bool IsBlow(FName Id) { return Id.ToString().StartsWith(TEXT("SV-")); }
	void WriteState() const;
	/** the panel's RESET key: every detector out of alarm, the key back (the host does it, the visitors are told) */
	void Reset();

	// v2.18.2: the net: each stretch's ways on; what each load gets now; what a valve alone cuts off; what hangs on each switch
	TArray<TArray<TPair<int32, FName>>> Ways;
	TMap<FName, float> Supply;
	TMap<FName, TArray<FName>> Cuts, Hangs;
	/** v2.19.0 (the user: "never any indication when the unit is cut-off"): a valve that is one of several ways to its load: what goes without once all of them are shut, and the others */
	struct FShare { TArray<FName> Loads, Others; };
	TMap<FName, FShare> Shares;
	/** v2.19.8: each controller's set point, the alarms acknowledged at the panel, the alarms whose horns are silenced */
	TMap<FName, int32> SetAt; int32 Acked = 0, Silenced = 0;
	TSet<FName> Taps;
	TMap<FName, float> Walk(FName Flip, FName Flip2 = NAME_None) const;
	void ReadNet();
	TMap<FName, float> Temp;
	TArray<float> Shown;
	/** the machines', horns' and bibbs' sounds */
	struct FVoice { FName Kind, Of; FVector At; float Loud = 1.f, Pitch = 1.f, Now = 0.f; FVector Out = FVector::ZeroVector; FString Layer; TObjectPtr<class UAudioComponent> C; };
	TArray<FVoice> Voices;
	UPROPERTY() TArray<TObjectPtr<class UAudioComponent>> Speakers;
	UPROPERTY() TObjectPtr<class USoundAttenuation> Near;
	UPROPERTY() TObjectPtr<class USoundAttenuation> Far;
	void MakeVoices();
	void Hear(float Dt, const FVector& Eye);
	/** v2.19.1: a unit has started: the air's way through its ducts, each from its own beginning: how far it has come (cm), where the next sheet gives */
	struct FSweep { int32 Line = 0; float Way = 0.f, Next = 0.f, Length = 0.f; };
	TArray<FSweep> Sweeps;
	TSet<FName> Still;
	int32 Pops = 0;
	void Sweep(float Dt, const FVector& Eye);
	UPROPERTY() TObjectPtr<class USoundAttenuation> Close;
	UPROPERTY() TObjectPtr<class USoundAttenuation> Loud;
	void Clack(const AWTCDoor* D) const;
	void Point(float Dt, const FVector& Eye);
	/** v2.17.2: the lights by their circuits: each light, what it gives, the glass that glows with it */
	struct FLamps { TArray<TWeakObjectPtr<class URectLightComponent>> Lights; TArray<float> Lumens; TArray<TWeakObjectPtr<class UStaticMeshComponent>> Glass; TArray<TWeakObjectPtr<class UMaterialInterface>> Glow; bool bOn = true; };
	TMap<FName, FLamps> Circuits;
	UPROPERTY() TObjectPtr<class UMaterialInterface> Dark;
	/** v2.19.12: a red lamp's glass while it does not burn (it had been a dark tube's white) */
	UPROPERTY() TObjectPtr<class UMaterialInterface> DarkRed;
	void FindLamps();
	void SwitchLamps();
};
