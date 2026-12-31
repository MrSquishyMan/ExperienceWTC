// v2.20.15 (the user: "since we don't have fire, i should be able to click a sprinkler and it work. Also underneath hose bibbs, sprinklers, and other water outlets that free flow to the ground, water should [spread] inside
// the enclosed room they're in"): the sprinkler heads set off by hand, and the water on the floor (the browser's: src/render/water_view.ts, by the same rules).
// v2.20.16 (the user: "it should just add to that momentum of the puddle"; "favor the direction of gravity at the ramp"; "if doors open the water should be able to travel through them; but only when open"; "when the elevator
// opens it just pours down the shaft and gives the sump pump a real use"; "we should add ripple / wading effects when walking through it"): one body of water for the whole building (WTCField: src/world/water.ts).
//   Water runs from a head that is set off while every valve before it is open (WTCPlant), from a hose bibb that is open, out of an extinguisher.  Seen: its surface over the floor, a mesh of the wet places in tiles of 32 ft that is
//   laid into the picture as a decal (M_WetDark: the floor darker, itself showing through; M_WetGloss: the water's own surface, stirred where water falls, with the rings a foot makes); the drops: M_Spray, also over an edge.
//   What one takes in hand (E): a fire extinguisher, a mop; the left mouse button uses it; E put it back or sets it down.
//   Which heads are open, who holds what and what is left in it are the host's word; each player's game runs its own water.
#pragma once

#include "CoreMinimal.h"
#include "Async/Future.h"
#include "CollisionQueryParams.h"
#include "GameFramework/Actor.h"
#include "WTCField.h"
#include "WTCWater.generated.h"

class AWTCCharacter;
class AWTCDoorPiece;
class UAudioComponent;
class UInstancedStaticMeshComponent;
class UMaterialInstanceDynamic;
class UProceduralMeshComponent;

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
	/** v2.20.18: a concealed one's pieces and what each is (cover, link, drop: the deflector on its pins) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FName> Roles;
};

/** where water leaves a floor, or a door lets it by: a drain (no unit, no size), a pit with its pump (its running lamp's name, its size gallons a minute), a doorway (its door's number, its size how far about it a leaf may stand, cm) */
USTRUCT(BlueprintType)
struct FWTCWaterPlace
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Unit;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector At = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Size = 0.f;
};

/** what one takes in hand: its pieces about its foot, where that stands when it is at home */
USTRUCT(BlueprintType)
struct FWTCItem
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Name;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FName Kind;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FVector Home = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Pieces;
	/** which of its parts each piece belongs to (an extinguisher's unit, hose, nozzle; a mop's bucket, lever, jaw, water, handle, hang, splay); points and ways of it about its foot (src/world/world.ts `items`) */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FName> Roles;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TMap<FName, FVector> Marks;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Holds = 0.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Reach = 10.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") float Height = 60.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") FString Layer;
};

USTRUCT()
struct FWTCItemState
{
	GENERATED_BODY()

	UPROPERTY() TObjectPtr<AWTCCharacter> By;
	UPROPERTY() FVector_NetQuantize10 At = FVector::ZeroVector;
	UPROPERTY() float Yaw = 0.f;
	UPROPERTY() float Left = 0.f;
	UPROPERTY() bool bHome = true;
	UPROPERTY() bool bWork = false;
	/** a mop: how much it has taken up, how much is in its bucket (gallons); how often it has been wrung out.  At and Yaw are the bucket's while the mop is in the hand */
	UPROPERTY() float Soak = 0.f;
	UPROPERTY() float Level = 0.f;
	UPROPERTY() uint8 Wrung = 0;
	/** how often its bucket has been poured out into the mop basin */
	UPROPERTY() uint8 Poured = 0;
};

/** what of an item is only for this machine: how long ago it was wrung out, the way its bucket is drawn along, where that is seen */
struct FWTCItemHere
{
	float Wring = 99.f; uint8 Wrung = 0; TArray<FVector> Trail; bool bRolls = false, bThere = false; FVector At = FVector::ZeroVector; float Yaw = 0.f, Speed = 0.f;
	/** how long ago its bucket was lifted to be poured out (seconds), which way, how full it was */
	float Pour = 99.f, PourYaw = 0.f, PourFrom = 0.f; uint8 Poured = 0;
	/** an extinguisher in the hand: how far it is swung to the side, away from a wall ahead (0 .. 1); the hand before one drawn in */
	float Aside = 0.f, Drawn = 1.f;
	/** v2.21.10: a mop or a broom: where its foot is, coming after the eyes (and whether it is known yet); how much it is at work (0 .. 1) and where in its stroke; how fast its bucket rolls, let on and off gently; which basin it is poured into */
	FVector Foot = FVector::ZeroVector; bool bFoot = false, bStroke = false; float Swing = 0.f, Stroke = 0.f, Pace = 0.f, RollVol = 0.f; int32 Basin = 0;
	/** the mop's strings: each a chain of points (cm), where they are and where they were; what is left over of a step of theirs */
	TArray<FVector> Cord, CordWas; float Owed = 0.f;
};

/** a head that has been set off: its drops, its sound */
USTRUCT()
struct FWTCSpray
{
	GENERATED_BODY()

	UPROPERTY() TObjectPtr<UInstancedStaticMeshComponent> Drops;
	UPROPERTY() TObjectPtr<UAudioComponent> Voice;
};

/** a tile of the water's surface */
USTRUCT()
struct FWTCSheet
{
	GENERATED_BODY()

	UPROPERTY() TObjectPtr<UProceduralMeshComponent> Mesh;
	int32 Quads = 0;
};

UCLASS()
class WTC1_API AWTCWater : public AActor
{
	GENERATED_BODY()

public:
	AWTCWater();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCHead> Heads;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCWaterPlace> Drains;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCWaterPlace> Sumps;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCWaterPlace> Gates;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<FWTCItem> Items;
	/** v2.20.18: the flashlight's pieces: each person's own is made after them (WTCCharacter); they themselves are never seen */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "WTC") TArray<TObjectPtr<AWTCDoorPiece>> Torch;

	/** the head nearest the line of sight, no farther off than Clear (cm); -1: none */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 InView(const FVector& Eye, const FVector& Look, float Clear) const;
	/** set off, or shut off again (the host's) */
	UFUNCTION(BlueprintCallable, Category = "WTC") void Use(int32 Head);
	UFUNCTION(BlueprintCallable, Category = "WTC") FString HintOf(int32 Head) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsSetOff(int32 Head) const { return Open.Contains(Head); }
	/** it is set off and its valves are open */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool Runs(int32 Head) const;
	/** a concealed head that has been set off: how long ago (seconds; -1: its cover is on); where its cover lies */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetSince(int32 Head) const { const float* T = Since.Find(Head); return T ? *T : -1.f; }
	UFUNCTION(BlueprintCallable, Category = "WTC") FVector GetPartAt(int32 Head, FName Part) const;
	/** the one with the mop looks into the mop basin, the bucket beside it */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool AtBasin(int32 Item, const AWTCCharacter* Who) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsPouring(int32 Item) const;
	/** v2.21.11, for the tests: how many parcels move in three dimensions now; how much stands in the basin of this faucet, inches at its strainer */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountParcels() const;
	UFUNCTION(BlueprintCallable, Category = "WTC") FVector GetFluidAt() const { return FluidAt; }
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetBath(FName Faucet) const;
	/** how much floor is wet about where an outlet's water falls (sq ft): a head by its number ("head 12"), a bibb by its name; None: everywhere */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetArea(FName Outlet) const;
	/** for the scripts: the water's places (cm; W: how deep, ft), its volume (cu ft), where it falls over an edge, a pump that runs, how many rings the feet have made */
	UFUNCTION(BlueprintCallable, Category = "WTC") TArray<FVector4> GetPlaces() const;
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetVolume() const { return static_cast<float>(Field.Volume()); }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountFalls() const { return Field.Falls.Num(); }
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsPumping(FName Unit) const { return Field.Pumping.Contains(Unit); }
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 CountRings() const { return RingsMade; }
	/** water runs through this sprinkler riser (A, B) */
	bool Flows(const FString& Riser) const;
	/** a foot comes down (its middle, which way it points): in water it leaves its outline, sends one ring out from it, throws a few drops (0 .. 1.5 how hard) */
	bool Wade(const FVector& Foot, float Yaw, float Hard);
	/** for the figures: where the two hands of one who holds something are (false: nothing in the hand) */
	bool GripsOf(const AWTCCharacter* Who, struct FWTCStance& S) const;
	/** for the scripts: how deep what it holds stands in a wall or a thing, cm (its hose and the strings, which give, not counted) */
	UFUNCTION(BlueprintCallable, Category = "WTC") float HeldInWorld(const AWTCCharacter* Who) const;

	/** the item nearest the line of sight; -1: none */
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 ItemInView(const FVector& Eye, const FVector& Look, float Clear, const AWTCCharacter* Who = nullptr) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") int32 HeldBy(const AWTCCharacter* Who) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") FString ItemHint(int32 Item) const;
	UFUNCTION(BlueprintCallable, Category = "WTC") FString HandHint(const AWTCCharacter* Who) const;
	/** (the host's) */
	UFUNCTION(BlueprintCallable, Category = "WTC") void Take(int32 Item, AWTCCharacter* Who);
	UFUNCTION(BlueprintCallable, Category = "WTC") void PutDown(AWTCCharacter* Who);
	UFUNCTION(BlueprintCallable, Category = "WTC") void Work(AWTCCharacter* Who, bool bOn);
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetLeft(int32 Item) const { return States.IsValidIndex(Item) ? States[Item].Left : 0.f; }
	UFUNCTION(BlueprintCallable, Category = "WTC") FVector GetItemAt(int32 Item) const;
	/** for the scripts: how much a mop has taken up, what is in its bucket (gallons); water poured on the floor (cu ft); how much faster than it should the water dries; where the jet comes down, the nozzle and the way it points */
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetSoak(int32 Item) const { return States.IsValidIndex(Item) ? States[Item].Soak : 0.f; }
	UFUNCTION(BlueprintCallable, Category = "WTC") float GetBucket(int32 Item) const { return States.IsValidIndex(Item) ? States[Item].Level : 0.f; }
	UFUNCTION(BlueprintCallable, Category = "WTC") void Spill(const FVector& At, float CuFt) { Field.Pour(At / 30.48, CuFt); }
	UFUNCTION(BlueprintCallable, Category = "WTC") void SetHaste(float Times) { Field.Haste = Times; }
	UFUNCTION(BlueprintCallable, Category = "WTC") FVector GetJetEnd() const { return JetEnd; }
	UFUNCTION(BlueprintCallable, Category = "WTC") FVector GetNozzle(FVector& Way) const { Way = NozzleWay; return NozzleAt; }

	static AWTCWater* Of(const UWorld* W);
	virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float Dt) override;

private:
	UPROPERTY(Replicated) TArray<int32> Open;
	UPROPERTY(Replicated) TArray<FWTCItemState> States;
	UPROPERTY() TMap<int32, FWTCSpray> Sprays;
	UPROPERTY() TMap<FIntVector, FWTCSheet> Sheets;
	UPROPERTY() TArray<TObjectPtr<UMaterialInstanceDynamic>> Wets;
	UPROPERTY() TObjectPtr<UInstancedStaticMeshComponent> FallDrops;
	/** drops thrown once (an extinguisher's, a splash's): each with its own start */
	UPROPERTY() TObjectPtr<UInstancedStaticMeshComponent> Shots;
	UPROPERTY() TMap<FName, FWTCSpray> Taps;
	UPROPERTY() TMap<int32, TObjectPtr<UProceduralMeshComponent>> Hoses;
	UPROPERTY() TObjectPtr<UAudioComponent> RollVoice;
	UPROPERTY() TObjectPtr<UAudioComponent> FallVoice;
	UPROPERTY() TObjectPtr<UAudioComponent> JetVoice;
	UPROPERTY() TObjectPtr<UAudioComponent> PumpVoice;

	FWTCField Field;
	/** what a line for the water goes through: the elevators' cars, gratings, what is carried about */
	mutable FCollisionQueryParams Past;
	UPROPERTY() TArray<TObjectPtr<class AWTCDoor>> GateDoors;
	TArray<float> Shown;
	TSet<int32> WasWet;
	TMap<FName, FVector> Spots;
	TSet<int32> Landed;
	/** the concealed heads: which they are, where they stand at home, how long ago each was set off */
	TArray<int32> Lids;
	TMap<int32, FVector> LidAt;
	TMap<int32, float> Since;
	TSet<int32> Heard;
	UPROPERTY() TObjectPtr<UAudioComponent> PourVoice;
	/** the feet's marks: where, how old, how strong; the way each points (its cosine and sine), how deep the water is there (ft) */
	static constexpr int32 RINGS = 12;
	static constexpr int32 STIRS = 6;
	FVector4 Rings[RINGS], Feet[RINGS];
	int32 Ring = 0, RingsMade = 0, Shot = 0;
	float Clock = 0.f, SinceSheet = 0.f, SinceFalls = 0.f, OwedJet = 0.f;
	TArray<FWTCItemHere> Here;
	TArray<FVector4> Stirred;
	FVector JetEnd = FVector::ZeroVector, NozzleAt = FVector::ZeroVector, NozzleWay = FVector::ForwardVector;
	FRandomStream Rnd{ 20 };

	bool Trace(const FVector& A, const FVector& B, bool bThroughDoors, FHitResult& H) const;
	void FindPast();
	void SetOff(int32 Head);
	void Land(int32 Head);
	void DropLids(float Dt);
	bool PourOut(int32 Item, float Dt);
	void Draw();
	void DrawFalls();
	void Carry(float Dt);
	UInstancedStaticMeshComponent* MakeDrops();
	UAudioComponent* MakeVoice(const TCHAR* Path, float Pitch);
	void Pose(int32 Item, FName Part, const FTransform& T, bool bShow, bool bSolid);
	void PoseBucket(int32 Item, const FTransform& B, float Press, bool bSolid);
	void CarryMop(int32 Item, float Dt);
	/** v2.21.10: a broom; what both do: the foot on the floor before one, to and fro while it works, the handle up through the hands.  Where the handle is; O: the foot */
	void CarryBroom(int32 Item, float Dt);
	void OneOf(const TCHAR* Name, int32 Takes, const FVector& At, float Volume);
	FTransform Wield(int32 Item, float Dt, bool bWork, FVector& O);
	/** the mop's strings, hanging from its clamp, lying on the floor at this height, drawn after it */
	void DrawStrings(int32 Item, const FTransform& Handle, double Floor, float Dt, const FTransform* Bucket = nullptr, float Pressed = 0.f, float Shut = 0.f);
	/** v2.21.10 (the user: "ALL mop buckets can be dumped in any custodial basin"): the basins of every closet; which of them this one looks into, his bucket beside it (-1: none) */
	struct FBasin { FVector At, Half, Lean; };
	TArray<FBasin> Basins;
	int32 BasinOf(int32 Item, const AWTCCharacter* Who) const;
	void CarryExtinguisher(int32 Item, float Dt);

	// v2.21.11 (WTCWater3D.cpp).  A basin whose faucet runs (the user: "water pools round the drain while the tap runs"): its bowl's heights about the strainer, how much stands in it, its surface
	struct FBath { FVector Drain; TArray<float> Bed, High; double Much = 0.0, Shown = -1.0; float Up = 0.f; TWeakObjectPtr<UProceduralMeshComponent> Mesh; };
	TArray<FBath> Baths;
	int32 BathOf(const FVector& Drain);
	void RunBaths(float Dt, const TMap<int32, double>& In);
	// ... and water in three dimensions, where it comes down near the eyes: a source of it: where it leaves from, where it lands, which way, how much came since (cu ft), how fast (cu ft a second), its basin (-1: none)
	struct FSource { FVector From, To, Way; double Much = 0.0, Rate = 0.0; int32 Bath = -1; FName Tap; };
	class FWTCFluid* Fluid = nullptr; FVector FluidAt = FVector::ZeroVector; int32 FluidGround = -1, FluidBath = -1; float FluidIdle = 0.f, SinceSkin = 0.f; double FluidUp = 95.0; bool bSkinned = false; TMap<int32, FSource> Caught; TMap<int32, double> FluidOwed;
	TFuture<void> FluidRun;
	UPROPERTY() TObjectPtr<UProceduralMeshComponent> Blob;
	UPROPERTY() TArray<TObjectPtr<UProceduralMeshComponent>> Bowls;
	/** does the moving water have what comes down here? */
	bool FluidHas(const FVector& To) const;
	void RunFluid(float Dt, TArray<FSource>& Sources);
	void FluidStop();
	virtual void EndPlay(const EEndPlayReason::Type Why) override;
	void Follow(int32 Item, float Dt);
	/** from A to B with a ball or a standing rod before it: how far that goes (0 .. 1) */
	double Way(const FVector& A, const FVector& B, double R, double HalfHigh = 0.0, FHitResult* Hit = nullptr) const;
	void DrawHose(int32 Item, const FVector& From, const FVector& Out, const FVector& To, const FVector& In);
	void Throw(const FVector& At, const FVector& V, float Size, float Life, bool bMist);
	void Splash(const FVector& At, const FVector& N, int32 Count, float Speed, float Size);
	void SetOffTap(const struct FWTCVent& V);
	void Fill(UInstancedStaticMeshComponent* S, const TArray<FTransform>& At, const TArray<float>& Data);
	bool Ground(const FVector& From, float Reach, FVector& At) const;
	FVector Mark(int32 Item, FName Name) const { const FVector* M = Items[Item].Marks.Find(Name); return M ? *M : FVector::ZeroVector; }
	bool NearHome(int32 Item, const AWTCCharacter* Who) const;
};
