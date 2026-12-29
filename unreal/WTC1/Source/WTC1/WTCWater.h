// v2.20.15 (the user: "since we don't have fire, i should be able to click a sprinkler and it work. Also underneath hose bibbs, sprinklers, and other water outlets that free flow to the ground, water should [spread] inside
// the enclosed room they're in"): the sprinkler heads set off by hand, and the water on the floor (the browser's: src/render/water_view.ts, by the same rules).
//   Water runs from a head that is set off while every valve before it is open (WTCPlant), and from a hose bibb that is open.  From where it falls it spreads over the floor half a foot at a time, the nearest first: between
//   one place and the next a line is asked for a few inches over the floor, so a wall, a shut door, a machine's base holds it and an open door lets it through; over an edge it is gone.  Shut off, it dries.
//   Seen as two decals on the floor with one mask: the floor darker, itself showing through (M_WetDark), and over it the water's own flat surface (M_WetGloss: smooth, stirred while water falls); the drops: M_Spray.  Which heads are open is the host's word; each player's game spreads its own water.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WTCWater.generated.h"

/** a head: its deflector, the way it throws, where that falls on the floor, the valves before it, what it is shown with */
USTRUCT(BlueprintType)
struct FWTCHead
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Out = FVector::DownVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Land = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FName> Needs;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Label;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Layer;
};

/** the water of one outlet on the floor */
USTRUCT()
struct FWTCPool
{
	GENERATED_BODY()

	FVector At = FVector::ZeroVector;
	float Rate = 0.f, Owed = 1.f, Rest = 0.f;
	float Stir = 1.f;
	int32 Cells = 0;
	bool bOn = true, bDried = false;
	TArray<float> Way, Level;
	TArray<uint8> Done, Bytes;
	TArray<int32> Todo, Wet, Live;
	UPROPERTY() TObjectPtr<class UTexture2D> Mask;
	UPROPERTY() TArray<TObjectPtr<class UDecalComponent>> Decals;
	UPROPERTY() TObjectPtr<class UInstancedStaticMeshComponent> Drops;
	UPROPERTY() TObjectPtr<class UAudioComponent> Voice;
};

UCLASS()
class WTC1_API AWTCWater : public AActor
{
	GENERATED_BODY()

public:
	AWTCWater();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCHead> Heads;

	/** the head nearest the line of sight, no farther off than Clear (cm); -1: none */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 InView(const FVector& Eye, const FVector& Look, float Clear) const;
	/** set off, or shut off again (the host's) */
	UFUNCTION(BlueprintCallable, Category = "WTC") void Use(int32 Head);
	UFUNCTION(BlueprintCallable, Category = "WTC") FString HintOf(int32 Head) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsSetOff(int32 Head) const { return Open.Contains(Head); }
	/** it is set off and its valves are open */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool Runs(int32 Head) const;
	/** how much floor an outlet's water covers (sq ft): a head by its number ("head 12"), a bibb by its name */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetArea(FName Outlet) const;

	static AWTCWater* Of(const UWorld* W);
	virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

protected:
	virtual void Tick(float Dt) override;

private:
	UPROPERTY(Replicated) TArray<int32> Open;
	UPROPERTY() TMap<FName, FWTCPool> Pools;
	void Pour(FName Of, const FVector& Land, float Rate, const FWTCHead* Head);
	bool Spread(FWTCPool& P) const;
	bool Blocked(const FVector& A, const FVector& B, float* Down = nullptr) const;
};
