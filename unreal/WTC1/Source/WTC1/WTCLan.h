// v2.14.11 (the user: "Add LAN-Multiplayer ability.  a. Force visitors game to conform to host game clock & visible layers.  b. Press L to open LAN menu.  If hosting show
// code & Name, if joining have spot to enter code"): several players in one site over the local network, nothing going out of it: no account, no server of anyone's.
//   the host     its own walk, opened to others where it stands (UWorld::Listen; the site is not loaded again).  The code is its address on the network, seven letters and
//                figures: whoever types it finds it (an address, 192.168.1.20, does as well)
//   a visitor    comes in at the start, in the host's day and layers (AWTCGameState); each body is its own game's: what a visitor's game says of where it is, the
//                host takes (two friends in a building, nothing to cheat at)
// Windows asks once, on the host's computer, whether the game may be reached from the network.
#pragma once

#include "CoreMinimal.h"
#include "Containers/Ticker.h"
#include "Engine/EngineBaseTypes.h"
#include "Engine/LocalPlayer.h"
#include "GameFramework/GameStateBase.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "WTCLan.generated.h"

class AWTCCover;
class AWTCDoor;
class UNetDriver;

/** the name others see is the one written in the LAN menu, never the computer's or its user's (Unreal's own way) */
UCLASS()
class UWTCLocalPlayer : public ULocalPlayer
{
	GENERATED_BODY()

public:
	virtual FString GetNickname() const override;
};

UENUM()
enum class EWTCLan : uint8 { Off, Hosting, Joining, Visiting };

UCLASS()
class UWTCLan : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	static constexpr int32 PORT = 7777;

	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

	static UWTCLan* Get(const UObject* Context);

	EWTCLan GetState() const;
	/** open this walk to others; false (GetMessage says why) when it cannot be */
	bool Host();
	/** close it again: the visitors go home, the walk goes on */
	void Stop();
	/** to the host with this code (or address) */
	bool Join(const FString& Text);
	/** a visitor goes home, or stops looking for the host */
	void Leave();

	/** the host's code, "7QK-2M9D"; its address */
	const FString& GetCode() const { return Code; }
	const FString& GetAddress() const { return Address; }
	/** what there is to say in the menu: why a visit ended, or did not begin */
	const FString& GetMessage() const { return Message; }
	/** ... said once on the main menu (true when there is something new) */
	bool TakeNews() { const bool B = bNews; bNews = false; return B; }
	/** everyone here, the host first */
	TArray<FString> GetNames() const;

	static FString CodeOf(uint32 Ip);
	static bool IpOf(const FString& Text, uint32& Ip);

private:
	FString Code, Address, Message;
	bool bNews = false;
	double Looked = 0.0;   // seconds, while the game ran
	FDelegateHandle NetH, TravelH;
	FTSTicker::FDelegateHandle TickH;

	UWorld* World() const;
	void Say(const FString& S) { Message = S; bNews = !S.IsEmpty(); }
	void OnNet(UWorld* W, UNetDriver* D, ENetworkFailure::Type Type, const FString& Error);
	void OnTravel(UWorld* W, ETravelFailure::Type Type, const FString& Error);
	bool Look(float Dt);
	static bool LocalIp(uint32& Ip);
};

/** what the visitors' games take from the host's */
USTRUCT()
struct FWTCHostSays
{
	GENERATED_BODY()

	/** its time of day, seconds; how fast its day runs (0: it stands still); how often its clock was turned by hand */
	UPROPERTY() float Time = 8.f * 3600.f;
	UPROPERTY() float Speed = 0.f;
	/** its layers and systems (UWTCSettings::GetMask) */
	UPROPERTY() int32 Mask = -1;
	/** v2.18.5: the systems it has hidden under them */
	UPROPERTY() FString Hidden;
	/** v2.21.10: what a visitor may do: 1 the keys of the doors, 2 god mode */
	UPROPERTY() uint8 May = 0;
};

/** a trench's cover set aside, and where */
USTRUCT()
struct FWTCAside
{
	GENERATED_BODY()

	UPROPERTY() TObjectPtr<AWTCCover> Cover;
	UPROPERTY() FVector At = FVector::ZeroVector;
};

UCLASS()
class AWTCGameState : public AGameStateBase
{
	GENERATED_BODY()

public:
	AWTCGameState();

	virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;
	virtual void Tick(float Dt) override;

	/** the host's day, for a visitor's clock to run by */
	float GetHostSpeed() const { return Host.Speed; }
	/** v2.21.10: may the one who plays this game lock and unlock, fly?  The host always; a visitor as the host has it (what: 1, 2) */
	static bool May(const UWorld* World, uint8 What);
	/** the host has had a cover lifted aside or put back */
	void NoteCover(AWTCCover* C);
	/** v2.15.15: a door on the host has been told to open or to close */
	void NoteDoor(AWTCDoor* D);
	/** v2.15.23: ... has been locked or unlocked */
	void NoteLock(AWTCDoor* D);

private:
	UPROPERTY(ReplicatedUsing = OnRep_Host)
	FWTCHostSays Host;

	UPROPERTY(ReplicatedUsing = OnRep_Aside)
	TArray<FWTCAside> Aside;

	/** the doors that stand open (or are opening); v2.17.0: a valve or a switch: not as it stood at the start */
	UPROPERTY(ReplicatedUsing = OnRep_Opened)
	TArray<TObjectPtr<AWTCDoor>> Opened;

	/** the doors that are locked */
	UPROPERTY(ReplicatedUsing = OnRep_Keyed)
	TArray<TObjectPtr<AWTCDoor>> Keyed;

	double SaidAt = -1.0;
	uint8 MayWas = 0;

	UFUNCTION() void OnRep_Host();
	UFUNCTION() void OnRep_Aside();
	UFUNCTION() void OnRep_Opened();
	UFUNCTION() void OnRep_Keyed();
};
