// v2.7.6: the player, from the browser viewer's body (src/engine/player.ts): first person, walking with collisions against everything
// solid, stepping up onto anything 1'-3" or lower (stairs, curbs), falling under gravity, crouching (and kept crouched under anything
// lower than standing height), running, jumping; G flies (god mode: free flight, no collisions).  Its numbers are the viewer's, in feet,
// turned into Unreal's centimetres here.  Keys and the mouse are read each frame, as the viewer does: no input assets.
// Not yet here (next rounds): ladders and steep stairs, doors (E), the menus and the layers, footsteps.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "WTCCharacter.generated.h"

class UCameraComponent;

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

	/** walking speed, ft/s (the viewer's Controls setting: 2.3 .. 8.8, default 5.3) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float WalkFtPerS = 5.3f;

	/** mouse sensitivity (the viewer's: 1 = 0.0022 rad a count) and invert look */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float Sensitivity = 1.f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	bool bInvertY = false;

	/** view bobbing, 0 .. 1 (the viewer's setting, default 50%) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC")
	float ViewBob = 0.5f;

protected:
	virtual void Tick(float DeltaSeconds) override;

private:
	UPROPERTY(VisibleAnywhere, Category = "WTC")
	TObjectPtr<UCameraComponent> Eyes;

	bool bGod = false;
	bool bLookInit = false;
	float Yaw = 0.f, Pitch = 0.f;
	/** the eyes over the feet (cm), eased as the body crouches and stands */
	float EyeOverFeet = 0.f;
	/** the walk's bob: its amount (0 .. 1.3) and phase */
	float BobA = 0.f, BobPh = 0.f;
};
