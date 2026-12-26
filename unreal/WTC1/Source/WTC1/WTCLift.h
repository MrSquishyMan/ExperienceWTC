// v2.16.0: an elevator's controls and what they do: Freight Elevator 50's (Manual No. 20).  The rules are src/gen/lift.ts's, line by line (they are tried by tools/plans/lift_check.ts); the
// pieces that move and light are put in the map by unreal/scripts/build_site.py and handed to it by build_ways.py.  The host's elevator leads: a visitor's hand on a control is sent to it.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WTCLift.generated.h"

class AWTCDoor;
class AWTCDoorPiece;
class UAudioComponent;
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
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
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
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftControl> Controls;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftGlow> Glows;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoor>> Doors;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCLiftPart> Car;

	/** a control is pressed, or a switch turned; and let go */
	UFUNCTION(BlueprintCallable, Category = "WTC") void Press(FName Id);
	UFUNCTION(BlueprintCallable, Category = "WTC") void Release();
	/** what E does there */
	FString HintOf(const FWTCLiftControl& C) const;
	/** does it act as long as it is held? */
	static bool IsHeld(FName Id);
	/** the control nearest to the line of sight, no farther off it than its size, within 5 ft; Hit: how far off the first solid thing is.  Off: how far off the line, in its sizes */
	const FWTCLiftControl* InView(const FVector& Eye, const FVector& Look, double Hit, double& Off) const;

	/** a switch or a lamp by its name (src/gen/lift.ts), for the scripts */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsOn(FName Name) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsLit(FName Name) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsRinging() const { return S.bStop || S.Held == TEXT("call"); }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 GetSpeed() const { return S.Speed; }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 GetChimes() const { return S.Chimes; }
	/** how bright its car's lamps are set, in lumens together */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetLumens() const;

	/** v2.18.4: feet over B6, feet a second */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetPos() const { return S.Pos; }
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetVel() const { return S.Vel; }

	virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float Dt) override;

private:
	UPROPERTY(ReplicatedUsing = OnRep_S) FWTCLiftState S;
	UFUNCTION() void OnRep_S() { Show(); }

	float OpenFor = 0.f;
	/** the car's way: by inspection, or home; the pieces, lamps and doors brought to where it stands */
	void Travel(float Dt);
	void Carry();
	bool Moves(const FWTCLiftControl& C) const { return C.Id != TEXT("hall"); }
	double Shift() const { return Stands * 30.48; }
	float Stands = 0.f;
	TArray<FVector> CarAt, LampAt;
	TMap<TObjectPtr<AWTCDoorPiece>, FVector> GlowAt;
	UPROPERTY() TObjectPtr<UAudioComponent> Hum;
	/** how far each control is moved now */
	TArray<float> Moved;
	uint8 ChimesHeard = 0, BuzzesHeard = 0;
	bool bShown = false;

	UPROPERTY() TArray<TObjectPtr<URectLightComponent>> Lamps;
	TArray<float> Lumens;
	UPROPERTY() TMap<TObjectPtr<AWTCDoorPiece>, TObjectPtr<UMaterialInterface>> Dark;
	UPROPERTY() TMap<FName, TObjectPtr<UMaterialInstanceDynamic>> Lit;
	UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> TubeOut;
	UPROPERTY() TObjectPtr<UAudioComponent> Bell;

	void Tell(bool bOpen);
	bool* SwitchOf(FName Id);
	bool InDoorway() const;
	/** the lamps, the bell and the doors' hold, as the state has them */
	void Show();
	float Open() const;
	float Target() const;
};
