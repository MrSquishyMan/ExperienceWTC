// v2.7.13: a trench's checkered cover plate (A-AB-238 detail N), lifted and set aside with E or a click (the user: "click on panels of the trenches and
// them move over as if i just picked it up and set it to the side to access the trench"), and put back the same way.  Each plate is a piece of the
// site by itself (tools/unreal/export.ts `covers`; its mesh centred on it), placed by unreal/scripts/build_site.py; the layers and the plain-colour
// view treat it as any other piece (WTCSite, by its mesh's name).
// Where it is set down is found when it is lifted: beside the trench, flat on the floor, clear of everything standing or lying there (columns, curbs,
// other covers, the body), the side away from the body first.  What lies in the trench stays.
#pragma once

#include "CoreMinimal.h"
#include "Engine/StaticMeshActor.h"
#include "WTCCover.generated.h"

UENUM(BlueprintType)
enum class EWTCCoverUse : uint8
{
	/** it can be lifted aside, or put back */
	Ready,
	/** it is on its way */
	Moving,
	/** the body stands on it */
	StoodOn,
	/** set aside: the body is in the opening it goes back over */
	InTheWay,
	/** there is no clear floor near it to set it down on */
	NoRoom,
};

UCLASS()
class WTC1_API AWTCCover : public AStaticMeshActor
{
	GENERATED_BODY()

public:
	AWTCCover();

	/** what using it would do for a body standing there (its feet's point, its radius; bIgnoreBody: flying) */
	EWTCCoverUse Ask(const AActor* Body, const FVector& Feet, float Radius, bool bIgnoreBody) const;

	/** lift it aside, or put it back; false when it cannot be now */
	bool Use(const AActor* Body, const FVector& Feet, float Radius, bool bIgnoreBody);

	/** set aside (or on its way there) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsAside() const { return bAside; }

	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsOnItsWay() const { return T < 1.f; }

	/** v2.14.11: where it lies, or is on its way to; as the host's lies (a visitor's game: AWTCGameState) */
	FVector GetTo() const { return To; }
	void Follow(bool bBeAside, const FVector& At);

	/** its place over the trench (its middle) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FVector GetHome() const { return Home; }

	/** where it would be set down now with nobody near (its middle); zero: nowhere (for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FVector FindPlace() const;

	/** lifted aside, or put back, with nobody near; bAtOnce: there at once, not carried (for the scripts); false when it cannot be */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool Lift(bool bAtOnce);

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaSeconds) override;

private:
	FVector Home = FVector::ZeroVector, Half = FVector::ZeroVector, From = FVector::ZeroVector, To = FVector::ZeroVector;
	/** 0 .. 1 along the move */
	float T = 1.f;
	bool bAside = false;
	void Carry(const FVector& Spot);

	void Set(float InT);
	bool FindSpot(const AActor* Body, const FVector& Feet, FVector& At) const;
	bool Fits(const FVector2D& P, const AActor* Body, float& FloorZ) const;
	/** the body's middle over (or within Grow of) the plate's outline at a point */
	bool Over(const FVector& Centre, const FVector& Feet, float Grow) const;
};
