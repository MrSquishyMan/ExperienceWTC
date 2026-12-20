// v2.7.10: a swinging door, as the viewer's (src/gen/door.ts, src/main.ts): one leaf hinged at a jamb, opened and closed with E (or a click) by
// the body looking at it within 7 ft, swinging a quarter turn in 1.1 s (0.9 of its swing a second).  The leaf stops the body as anything solid.
// No door is on the site yet (the doors come with the architecture, HANDOFF §7): the walk test puts one up (AWTCCharacter::PlaceTestDoor).
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WTCDoor.generated.h"

class UStaticMeshComponent;

UCLASS()
class WTC1_API AWTCDoor : public AActor
{
	GENERATED_BODY()

public:
	AWTCDoor();

	/** the leaf: Width x Height x Thick (cm), its hinge at a floor point, closed along Yaw (from the hinge to the latch); Swing +1 or -1: which way it opens */
	void Setup(FVector Hinge, float Yaw, int32 Swing, float Width, float Height, float Thick);

	/** open it if closed (or closing), close it if open (or opening) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void Toggle() { Target = Target > 0.5f ? 0.f : 1.f; }

	/** how far open: 0 closed .. 1 a quarter turn */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetOpen() const { return Open; }

	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsOpening() const { return Target > 0.5f; }

protected:
	virtual void Tick(float DeltaSeconds) override;

private:
	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<USceneComponent> Hinge;

	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<UStaticMeshComponent> Leaf;

	float Open = 0.f, Target = 0.f, ClosedYaw = 0.f;
	int32 Swing = 1;
	void Place();
};
