#include "WTCLan.h"
#include "WTCCharacter.h"

#include "WTCClock.h"
#include "WTCCover.h"
#include "WTCDoor.h"
#include "WTCPlayerController.h"
#include "WTCSettings.h"
#include "Engine/Engine.h"
#include "Engine/GameInstance.h"
#include "Engine/NetConnection.h"
#include "Engine/NetDriver.h"
#include "Engine/PendingNetGame.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerState.h"
#include "HAL/PlatformTime.h"
#include "IPAddress.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
#include "Kismet/GameplayStatics.h"
#include "Net/UnrealNetwork.h"
#include "SocketSubsystem.h"
#include "Sockets.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCLan, Log, All);

namespace
{
	const TCHAR* const SITE_MAP = TEXT("/Game/Maps/Site");
	// figures and letters without those taken for one another (Crockford's: no I, L, O, U)
	const TCHAR* const ABC = TEXT("0123456789ABCDEFGHJKMNPQRSTVWXYZ");
	constexpr uint32 MIX = 0x5EED1973u;          // (so that the addresses of one network, alike but for their ends, make codes that do not begin alike)
	constexpr double PATIENCE = 12.0;            // seconds to look for a host before giving up
	/** (-lanport=: the test's own, so that it cannot meet a game somebody plays on this computer: v2.19.15) */
	int32 PortHere() { int32 P = UWTCLan::PORT; FParse::Value(FCommandLine::Get(), TEXT("lanport="), P); return P; }
	uint32 Check(uint32 Ip) { return ((Ip >> 24) * 3 + (Ip >> 16 & 255) * 5 + (Ip >> 8 & 255) * 7 + (Ip & 255)) % 8; }
	FString Dotted(uint32 Ip) { return FString::Printf(TEXT("%u.%u.%u.%u"), Ip >> 24, Ip >> 16 & 255, Ip >> 8 & 255, Ip & 255); }
	/** an address of a house's or an office's own network */
	bool IsLocalNet(uint32 Ip) { return (Ip >> 16) == 0xC0A8 || (Ip >> 24) == 10 || (Ip >> 20) == 0xAC1; }
}

FString UWTCLocalPlayer::GetNickname() const { return UWTCSettings::Read().GetPlayerName(); }

// ---------------------------------------------------------------------------------------------------------------------- the visit

UWTCLan* UWTCLan::Get(const UObject* Context)
{
	const UWorld* W = Context ? Context->GetWorld() : nullptr;
	return W && W->GetGameInstance() ? W->GetGameInstance()->GetSubsystem<UWTCLan>() : nullptr;
}

void UWTCLan::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	if (GEngine)
	{
		NetH = GEngine->OnNetworkFailure().AddUObject(this, &UWTCLan::OnNet);
		TravelH = GEngine->OnTravelFailure().AddUObject(this, &UWTCLan::OnTravel);
	}
	TickH = FTSTicker::GetCoreTicker().AddTicker(FTickerDelegate::CreateUObject(this, &UWTCLan::Look));   // (every frame: it is given a frame's time)
}

void UWTCLan::Deinitialize()
{
	if (GEngine) { GEngine->OnNetworkFailure().Remove(NetH); GEngine->OnTravelFailure().Remove(TravelH); }
	FTSTicker::GetCoreTicker().RemoveTicker(TickH);
	Super::Deinitialize();
}

UWorld* UWTCLan::World() const { return GetGameInstance() ? GetGameInstance()->GetWorld() : nullptr; }

EWTCLan UWTCLan::GetState() const
{
	UWorld* W = World();
	if (!W || !GEngine) return EWTCLan::Off;
	if (GEngine->PendingNetGameFromWorld(W)) return EWTCLan::Joining;
	switch (W->GetNetMode()) { case NM_ListenServer: return EWTCLan::Hosting; case NM_Client: return EWTCLan::Visiting; default: return EWTCLan::Off; }
}

bool UWTCLan::LocalIp(uint32& Ip)
{
	ISocketSubsystem* S = ISocketSubsystem::Get(PLATFORM_SOCKETSUBSYSTEM);
	if (!S) return false;
	// started with an address of its own to listen on (-multihome=..., Unreal's; the test's 127.0.0.1): that one
	if (FString Own; FParse::Value(FCommandLine::Get(), TEXT("multihome="), Own))
	{
		const TSharedRef<FInternetAddr> A = S->CreateInternetAddr(FNetworkProtocolTypes::IPv4); bool bOk = false;
		A->SetIp(*Own, bOk);
		if (bOk) { A->GetIp(Ip); return true; }
	}
	// the address this computer would speak from (a datagram socket told where to: nothing is sent; 192.0.2.1 is no one's, an address for examples)
	if (FSocket* K = S->CreateSocket(NAME_DGram, TEXT("WTC which address"), FNetworkProtocolTypes::IPv4))
	{
		const TSharedRef<FInternetAddr> To = S->CreateInternetAddr(FNetworkProtocolTypes::IPv4), Me = S->CreateInternetAddr(FNetworkProtocolTypes::IPv4);
		bool bOk = false; To->SetIp(TEXT("192.0.2.1"), bOk); To->SetPort(9);
		uint32 A = 0;
		if (bOk && K->Connect(*To)) { K->GetAddress(*Me); Me->GetIp(A); }
		K->Close(); S->DestroySocket(K);
		if (IsLocalNet(A)) { Ip = A; return true; }
	}
	// else the likeliest of its network cards'
	TArray<TSharedPtr<FInternetAddr>> All;
	int32 Best = 0;
	if (S->GetLocalAdapterAddresses(All))
		for (const TSharedPtr<FInternetAddr>& P : All)
		{
			if (!P.IsValid() || P->GetProtocolType() != FNetworkProtocolTypes::IPv4) continue;
			uint32 A = 0; P->GetIp(A);
			const int32 Good = (A >> 16) == 0xC0A8 ? 4 : (A >> 24) == 10 ? 3 : (A >> 20) == 0xAC1 ? 2 : (A >> 24) == 127 || (A >> 16) == 0xA9FE || A == 0 ? 0 : 1;
			if (Good > Best) { Best = Good; Ip = A; }
		}
	return Best > 0;
}

FString UWTCLan::CodeOf(uint32 Ip)
{
	uint64 V = static_cast<uint64>(Ip ^ MIX) << 3 | Check(Ip);
	FString S;
	for (int32 I = 0; I < 7; ++I) { S = FString::Chr(ABC[V & 31]) + S; V >>= 5; }
	return S.Left(3) + TEXT("-") + S.Mid(3);
}

bool UWTCLan::IpOf(const FString& Text, uint32& Ip)
{
	uint64 V = 0; int32 N = 0;
	for (TCHAR C : Text.ToUpper())
	{
		if (C == TEXT('-') || FChar::IsWhitespace(C)) continue;
		C = C == TEXT('O') ? TEXT('0') : C == TEXT('I') || C == TEXT('L') ? TEXT('1') : C == TEXT('U') ? TEXT('V') : C;
		int32 At = INDEX_NONE;
		if (!FStringView(ABC).FindChar(C, At)) return false;
		V = V << 5 | static_cast<uint64>(At); ++N;
	}
	if (N != 7) return false;
	Ip = static_cast<uint32>(V >> 3) ^ MIX;
	return Check(Ip) == (V & 7);
}

bool UWTCLan::Host()
{
	UWorld* W = World();
	if (!W || GetState() != EWTCLan::Off) return false;
	uint32 Ip = 0;
	if (!LocalIp(Ip)) { Say(TEXT("This computer is on no network.")); return false; }
	W->GetGameInstance()->GetFirstLocalPlayerController()->SetPause(false);   // (a paused host would hold its visitors still)
	FURL U; U.Port = PortHere(); U.AddOption(TEXT("LAN"));
	if (!W->Listen(U)) { Say(TEXT("The network could not be opened for visitors.")); return false; }
	const TSharedPtr<const FInternetAddr> Mine = W->GetNetDriver() ? W->GetNetDriver()->GetLocalAddr() : nullptr;
	const int32 Port = Mine.IsValid() ? Mine->GetPort() : PortHere();
	Address = Dotted(Ip); Code = CodeOf(Ip);
	if (Port != PortHere()) { Address += FString::Printf(TEXT(":%d"), Port); Code = Address; }   // (another game has the port: the address, which Join takes too)
	if (const APlayerController* P = W->GetGameInstance()->GetFirstLocalPlayerController()) if (P->PlayerState) P->PlayerState->SetPlayerName(UWTCSettings::Read().GetPlayerName());
	Say(FString());
	UE_LOG(LogWTCLan, Display, TEXT("hosting: code %s"), *Code);
	return true;
}

void UWTCLan::Stop()
{
	UWorld* W = World();
	if (!W || GetState() != EWTCLan::Hosting) return;
	TArray<APlayerController*> Guests;
	for (FConstPlayerControllerIterator It = W->GetPlayerControllerIterator(); It; ++It) if (APlayerController* P = It->Get()) if (!P->IsLocalController()) Guests.Add(P);
	GEngine->ShutdownWorldNetDriver(W);
	for (APlayerController* P : Guests)
		if (IsValid(P)) { if (APawn* B = P->GetPawn()) B->Destroy(); P->Destroy(); }
	Code.Reset(); Address.Reset(); Say(FString());
	UE_LOG(LogWTCLan, Display, TEXT("hosting ended"));
}

bool UWTCLan::Join(const FString& Text)
{
	UWorld* W = World();
	APlayerController* P = W ? W->GetGameInstance()->GetFirstLocalPlayerController() : nullptr;
	if (!P || GetState() != EWTCLan::Off) return false;
	const FString T = Text.TrimStartAndEnd();
	FString To; uint32 Ip = 0;
	if (IpOf(T, Ip)) To = FString::Printf(TEXT("%s:%d"), *Dotted(Ip), PortHere());
	else
	{
		// an address, with or without a port
		FString A = T, Port; T.Split(TEXT(":"), &A, &Port);
		TArray<FString> Q; A.ParseIntoArray(Q, TEXT("."), false);
		bool bOk = Q.Num() == 4;
		for (const FString& S : Q) bOk = bOk && S.IsNumeric() && FCString::Atoi(*S) >= 0 && FCString::Atoi(*S) < 256;
		if (!bOk) { Say(TEXT("That is no code: it has seven letters and figures, as the host's screen shows it.")); return false; }
		To = FString::Printf(TEXT("%s:%d"), *A, Port.IsNumeric() ? FCString::Atoi(*Port) : PortHere());
	}
	Say(FString());
	Looked = 0.0;
	P->SetPause(false);
	P->ClientTravel(To, TRAVEL_Absolute);
	UE_LOG(LogWTCLan, Display, TEXT("looking for a host"));
	return true;
}

void UWTCLan::Leave()
{
	UWorld* W = World();
	if (!W) return;
	if (GetState() == EWTCLan::Joining) { GEngine->CancelPending(W); Say(FString()); }
	else if (GetState() == EWTCLan::Visiting) { Say(FString()); UGameplayStatics::OpenLevel(W, SITE_MAP, true); }
}

bool UWTCLan::Look(float Dt)
{
	UWorld* W = World();
	UPendingNetGame* P = W && GEngine ? GEngine->PendingNetGameFromWorld(W) : nullptr;
	if (!P || !P->GetNetDriver() || !P->GetNetDriver()->ServerConnection) return true;
	// (a game that stands still for its shaders, half a minute at its first start, hears no answer meanwhile: only the time it runs is counted, v2.14.12)
	Looked += FMath::Min(Dt, 0.5f);
	if (P->GetNetDriver()->ServerConnection->GetConnectionState() == USOCK_Open || Looked < PATIENCE) return true;
	GEngine->CancelPending(W);
	Say(TEXT("No host answered to that code. Is the other game hosting, and on the same network? Windows on the host's computer may have asked whether the game may use the network."));
	UE_LOG(LogWTCLan, Display, TEXT("no host answered"));
	return true;
}

void UWTCLan::OnNet(UWorld* W, UNetDriver* D, ENetworkFailure::Type Type, const FString& Error)
{
	UE_LOG(LogWTCLan, Display, TEXT("network: %s %s"), ENetworkFailure::ToString(Type), *Error);
	if (W && W != World()) return;
	if (W && W->GetNetMode() == NM_ListenServer) return;   // (one visitor's line: the host's walk goes on)
	switch (Type)
	{
	case ENetworkFailure::OutdatedClient:
	case ENetworkFailure::OutdatedServer: Say(TEXT("The host's game and this one are not the same version.")); break;
	case ENetworkFailure::ConnectionLost:
	case ENetworkFailure::ConnectionTimeout:
	case ENetworkFailure::FailureReceived: Say(TEXT("The visit is over: the host has closed it, or the line is gone.")); break;
	case ENetworkFailure::PendingConnectionFailure: Say(TEXT("The host did not let the visit begin.")); break;
	default: Say(FString::Printf(TEXT("The network failed (%s)."), ENetworkFailure::ToString(Type))); break;
	}
}

void UWTCLan::OnTravel(UWorld*, ETravelFailure::Type Type, const FString& Error)
{
	UE_LOG(LogWTCLan, Display, TEXT("travel: %s %s"), ETravelFailure::ToString(Type), *Error);
	if (Message.IsEmpty()) Say(TEXT("The visit could not begin."));
}

TArray<FString> UWTCLan::GetNames() const
{
	TArray<FString> N;
	const UWorld* W = World();
	if (const AGameStateBase* G = W ? W->GetGameState() : nullptr)
		for (const APlayerState* P : G->PlayerArray) if (P) N.Add(P->GetPlayerName());
	return N;
}

// ---------------------------------------------------------------------------------------------------------------------- what the host says

AWTCGameState::AWTCGameState()
{
	PrimaryActorTick.bCanEverTick = true;
}

void AWTCGameState::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
	Super::GetLifetimeReplicatedProps(OutLifetimeProps);
	DOREPLIFETIME(AWTCGameState, Host);
	DOREPLIFETIME(AWTCGameState, Aside);
	DOREPLIFETIME(AWTCGameState, Opened);
}

void AWTCGameState::Tick(float Dt)
{
	Super::Tick(Dt);
	if (GetNetMode() != NM_ListenServer) return;
	const UWTCClock* C = GetWorld()->GetSubsystem<UWTCClock>();
	const AWTCPlayerController* P = Cast<AWTCPlayerController>(GetWorld()->GetGameInstance()->GetFirstLocalPlayerController());
	if (!C || !P) return;
	const double Real = GetWorld()->GetRealTimeSeconds();
	const float Now = static_cast<float>(C->GetExact()), Speed = P->GetDaySpeed();
	const int32 Mask = UWTCSettings::Read().GetMask(); const FString Hidden = UWTCSettings::Read().GetHidden();
	// said again when something was changed by hand, and every other second for the clocks to stay together
	const uint8 Allowed = (UWTCSettings::Read().bVisitorKeys ? 1 : 0) | (UWTCSettings::Read().bVisitorGod ? 2 : 0);
	const double Expected = SaidAt < 0.0 ? -1e9 : Host.Time + Host.Speed * (Real - SaidAt);
	if (Speed == Host.Speed && Mask == Host.Mask && Hidden == Host.Hidden && Allowed == Host.May && FMath::Abs(Now - Expected) < 0.5 + 0.1 * Speed && Real - SaidAt < 2.0) return;
	Host.Time = Now; Host.Speed = Speed; Host.Mask = Mask; Host.Hidden = Hidden; Host.May = Allowed;
	SaidAt = Real;
	ForceNetUpdate();
}

bool AWTCGameState::May(const UWorld* World, uint8 What)
{
	if (!World || World->GetNetMode() != NM_Client) return true; const AWTCGameState* G = World->GetGameState<AWTCGameState>(); return G && (G->Host.May & What) != 0;
}

void AWTCGameState::OnRep_Host()
{
	// (god mode taken away from one who flies: down to the floor)
	if (const uint8 Was = MayWas; Was != Host.May) { MayWas = Host.May; if ((Was & 2) && !(Host.May & 2)) if (const APlayerController* P = GetWorld()->GetFirstPlayerController()) if (AWTCCharacter* C = Cast<AWTCCharacter>(P->GetPawn()); C && C->IsGod()) C->SetGod(false); }
	if (UWTCClock* C = GetWorld()->GetSubsystem<UWTCClock>())
	{
		const double Off = FMath::Abs(C->GetExact() - Host.Time);
		if (Off > 0.25 + 0.25 * Host.Speed) C->SetExact(Host.Time, Off > 20.0 + Host.Speed);
	}
	UWTCSettings* S = UWTCSettings::Get();
	if (S && (S->GetHostMask() != Host.Mask || FString::Join(S->HiddenNow(), TEXT(",")) != Host.Hidden))
	{
		S->SetHostMask(Host.Mask); S->SetHostHidden(Host.Hidden);
		if (AWTCPlayerController* P = Cast<AWTCPlayerController>(GetWorld()->GetGameInstance()->GetFirstLocalPlayerController())) P->ApplyToWorld();
	}
}

void AWTCGameState::NoteCover(AWTCCover* C)
{
	if (!C || GetNetMode() == NM_Client) return;
	Aside.RemoveAll([C](const FWTCAside& A) { return A.Cover == C; });
	if (C->IsAside()) { FWTCAside& A = Aside.AddDefaulted_GetRef(); A.Cover = C; A.At = C->GetTo(); }
	ForceNetUpdate();
}

void AWTCGameState::NoteDoor(AWTCDoor* D)
{
	if (!D || GetNetMode() == NM_Client) return;
	Opened.Remove(D);
	if (D->IsOpening() != D->bStartOpen) Opened.Add(D);
	ForceNetUpdate();
}

void AWTCGameState::NoteLock(AWTCDoor* D)
{
	if (!D || GetNetMode() == NM_Client) return;
	Keyed.Reset();   // (v2.20.8: all of them: some stand locked from the start)
	for (TActorIterator<AWTCDoor> It(GetWorld()); It; ++It) if (It->IsKeyed()) Keyed.Add(*It);
	ForceNetUpdate();
}

void AWTCGameState::OnRep_Keyed()
{
	for (TActorIterator<AWTCDoor> It(GetWorld()); It; ++It) It->SetKeyed(Keyed.Contains(*It), false);
}

void AWTCGameState::OnRep_Opened()
{
	for (TActorIterator<AWTCDoor> It(GetWorld()); It; ++It)
		if (const bool bOpen = Opened.Contains(*It) != It->bStartOpen; bOpen != It->IsOpening()) It->Tell(bOpen, false);
}

void AWTCGameState::OnRep_Aside()
{
	for (TActorIterator<AWTCCover> It(GetWorld()); It; ++It)
	{
		const FWTCAside* A = Aside.FindByPredicate([&It](const FWTCAside& Q) { return Q.Cover == *It; });
		It->Follow(A != nullptr, A ? A->At : FVector::ZeroVector);
	}
}
