// v2.22.11: "Big Blue" (src/building/big_blue.ts, `boards` of site.json): the remote central control panel by column 507 on B2.  Each fan unit has one control of three parts (the user: "remote controls for the fan
//   units, so the start and stop would be buttons and the unit name is across the status LED in the middle.  so if it's on the two green ones are lit, if it's off the bottom red one is lit"):
//   START and STOP go in a little under the finger and spring back; the light between them says how the unit stands.  B6's units are the plant's own (AWTCPlant): their buttons work the same contact as the
//   buttons at their starters (E-A-107: "remote start-stop", "remote pilot lt."), and their lights follow the machine whoever stopped it.  The other towers' and floors' are not built: the panel keeps how they stand.
//   A SMOKE PURGE key turned keeps its units going in smoke (WTC-499.18 E-1's by-pass), its light burns.  No control power (RPCSL1A-8): all dark, and no button does anything.
//   The controls are instances of one of each part (M_Board: colour, light, unlit share by instance), carried by the panel's five leaves.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WTCBoard.generated.h"

class AWTCDoor;
class AWTCDoorPiece;
class UInstancedStaticMeshComponent;

/** one control, or one purge key: its place on its leaf shut, from the leaf's hinge (cm) */
USTRUCT(BlueprintType)
struct FWTCBoardItem
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") int32 Leaf = 0;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") bool bKey = false;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	/** 0 green, 1 white, 2 dark blue, 3 cream */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") int32 Colour = 0;
	/** how it stands at the start (the stills of 1996) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") bool bOn = false;
	/** the plant's machine (none: not built) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Unit;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Name;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Where;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FName> Purges;
};

/** one of each part, about its own middle: start, status, stop, key, light */
USTRUCT(BlueprintType)
struct FWTCBoardPart
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Role;
	/** from the control's middle; its half width and half height */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Off = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector2D Half = FVector2D::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
};

UCLASS()
class WTC1_API AWTCBoard : public AActor
{
	GENERATED_BODY()

public:
	AWTCBoard();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Label;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Layer;
	/** what its lamps and its control wires are fed by */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Feed;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoor>> Leaves;
	/** the face, the leaves shut: to the reader's right, out of it; how far the buttons stand out */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Right = FVector::ForwardVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Out = FVector::RightVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float UpTo = 1.27f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCBoardItem> Items;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCBoardPart> Parts;

	/** the world's one, or none */
	static AWTCBoard* Of(const UWorld* W);

	/** the control on the line of sight, no farther than Far: its number and its part (0 START, 1 the light, 2 STOP, 3 a key); -1: none */
	int32 InView(const FVector& Eye, const FVector& Look, double Far, int32& Part) const;
	/** what the hand does there, and how the unit stands */
	FString HintOf(int32 Item, int32 Part) const;
	/** pressed, or the key turned: the host's */
	UFUNCTION(BlueprintCallable, Category = "WTC") void Press(int32 Item, int32 Part);
	/** where a part is now (the finger goes there) */
	FVector WhereIs(int32 Item, int32 Part) const;

	/** does the unit run, as the panel knows it */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsOn(int32 Item) const;
	/** a light's: START, the status light, STOP (0 .. 2), a key's (3) */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetLight(int32 Item, int32 Part) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsPowered() const;
	/** a purge key that is turned keeps this unit going in smoke */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsPurging(FName Unit) const;

	virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaSeconds) override;

private:
	/** the instances of one piece of one part on one leaf */
	struct FSet { int32 Leaf = 0, Role = 0; bool bLens = false; TWeakObjectPtr<UInstancedStaticMeshComponent> C; };
	TArray<FSet> Sets;
	UPROPERTY() TArray<TObjectPtr<UInstancedStaticMeshComponent>> Made;
	/** an item's number among its leaf's controls, or among its keys */
	TArray<int32> Nth;
	/** how each stands: a unit that is not built (1 runs), a key (1 PURGE) */
	UPROPERTY(Replicated) TArray<uint8> Stands;
	/** what the lights show now: 255 not yet drawn, 0 dark, 1 stopped, 2 runs */
	TArray<uint8> Shown;
	TArray<FTransform> LeafAt;
	struct FFinger { int32 Item = 0, Part = 0; float T = 0.f; };
	TArray<FFinger> Fingers;
	TArray<float> Turned;
	float Wait = 0.f;
	bool bHid = false;

	UFUNCTION(NetMulticast, Unreliable) void HeardPress(int32 Item, int32 Part);
	FTransform FrameOf(int32 Leaf) const;
	void PutItem(int32 Item, int32 Which, float In, float Turn);
	void Paint(int32 Item, uint8 How);
	uint8 HowNow(int32 Item, bool bPower) const;
};
