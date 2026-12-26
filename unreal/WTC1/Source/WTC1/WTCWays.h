// v2.7.10: the ways the walking body climbs, and where the metal underfoot is a grating or a stair, from the viewer's world (tools/unreal/export.ts
// `ways` in site.json), put in the map as one actor by unreal/scripts/build_ways.py: the ladders (taken with E, climbed with W and S: the viewer's
// world.ladders), the steep stairs (climbed along their nosing line, the body passing their own pieces: world.climbs) and the boxes round the
// gratings' and the stairs' pieces (their sound; the rest of the metal is told by its mesh's material).  All in Unreal's centimetres and axes.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WTCWays.generated.h"

USTRUCT(BlueprintType)
struct FWTCLadder
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Name;

	/** the layer its pieces are on (hidden: it cannot be taken) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Layer;

	/** where the body's middle hangs on it (X, Y) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D Hang = FVector2D::ZeroVector;

	/** from the body to the ladder (the wall's way), level, unit length */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D Wall = FVector2D::ZeroVector;

	/** the feet's lowest and highest on it (Z) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Bottom = 0.f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Top = 0.f;

	/** where the body steps off at its foot and at its top (X, Y) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D Foot = FVector2D::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D Head = FVector2D::ZeroVector;

	/** the rungs' spacing */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Rung = 30.f;
};

USTRUCT(BlueprintType)
struct FWTCClimb
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Layer;

	/** the plan rectangle within which the body is on it (X, Y): the stair's width less 2.4" each side, its run and 1'-2.4" beyond each end */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D Min = FVector2D::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D Max = FVector2D::ZeroVector;

	/** 0: it climbs along X, 1: along Y */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	int32 Axis = 0;

	/** the nosing line the feet are on: from A at its foot to B at its head, each (the coordinate along the axis, Z) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D A = FVector2D::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector2D B = FVector2D::ZeroVector;

	/** the share of the walking speed it is climbed at (along the axis) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Pace = 0.4f;
};

USTRUCT(BlueprintType)
struct FWTCSurface
{
	GENERATED_BODY()

	/** "grate" or "stair" */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Kind;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FString Layer;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector Min = FVector::ZeroVector;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	FVector Max = FVector::ZeroVector;
};

UCLASS()
class WTC1_API AWTCWays : public AActor
{
	GENERATED_BODY()

public:
	AWTCWays();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<FWTCLadder> Ladders;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<FWTCClimb> Climbs;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<FWTCSurface> Surfaces;

	/** v2.18.5: the systems under the layers, "name|path" (src/world/systems.ts systemsMet), in the menu's order */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	TArray<FString> Systems;

	/** the feet's height on a steep stair's nosing line at a point (the line's own height beyond its ends) */
	static float LineZ(const FWTCClimb& C, const FVector2D& P);

	/** the sound underfoot at a point of a piece of this material: metal as the viewer tells it (a grating's bars, a stair's or a ladder's pieces, a
	 *  checkered plate, other steel); v2.7.14 the rest too: concrete, stone, gravel, soil, wood, tile; empty where silent (nothing of the site's) */
	static FString UnderfootAt(const AWTCWays* Ways, const FVector& P, const FString& Material);

	/** the material part of a site mesh's name (<layer>__<material>__<block>); empty for anything else */
	static FString MaterialOfMesh(const FString& MeshName);
};
