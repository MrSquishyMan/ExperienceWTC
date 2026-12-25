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
};

/** what feeds what: Load is live while Source is (and Source's own switch, if there is one, is on) */
USTRUCT(BlueprintType)
struct FWTCFeed
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Load;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Source;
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

	/** a valve is open, a switch is on; one it does not know: true (nothing is in the way) */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsOpen(FName Id) const;
	/** this one is on, and all that feeds it */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsFed(FName Id) const;
	/** the unit's motor has its current */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool Runs(FName Unit) const;
	/** its speed now, 0 .. 1 */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetSpeed(FName Unit) const { const float* V = Speed.Find(Unit); return V ? *V : 0.f; }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountChanges() const { return Changes; }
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
	void WriteState() const;
};
