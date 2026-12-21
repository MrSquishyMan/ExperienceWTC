#include "WTCAmbience.h"

#include "Camera/PlayerCameraManager.h"
#include "Components/AudioComponent.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "HAL/IConsoleManager.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundAttenuation.h"
#include "Sound/SoundWave.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCAmbience, Log, All);

static TAutoConsoleVariable<float> CVarAtmosphere(TEXT("wtc.Atmosphere"), 1.f, TEXT("the atmosphere's loudness (0: none; x Master x Environment)"));

namespace
{
	constexpr int32 RAYS = 48;
	constexpr int32 PER_FRAME = 4;                // (all of them again every 12 frames)
	constexpr float RANGE = 40000.f;              // cm: nothing met in 400 m is the open air
	constexpr float NEAR_OPEN = 60.f, FAR_OPEN = 200.f;   // m: a wall this far off closes the place less and less
	constexpr float GRADE = 8.f * 30.48f;         // cm: the street's level (El 310)
	constexpr float SOFT = 0.5f;                  // s: the ears take a new place in over this
	const TCHAR* LOOPS[] = { TEXT("wind"), TEXT("city"), TEXT("room") };
}

bool UWTCAmbience::ShouldCreateSubsystem(UObject* Outer) const
{
	const UWorld* W = Cast<UWorld>(Outer);
	return W && (W->WorldType == EWorldType::Game || W->WorldType == EWorldType::PIE);
}

void UWTCAmbience::OnWorldBeginPlay(UWorld& InWorld)
{
	Super::OnWorldBeginPlay(InWorld);
	// the rays: evenly over the sky and a little under the level (a golden-angle spiral)
	for (int32 I = 0; I < RAYS; ++I)
	{
		const double Z = -0.12 + 1.12 * (I + 0.5) / RAYS, R = FMath::Sqrt(FMath::Max(0.0, 1.0 - Z * Z)), A = I * 2.399963;
		Rays.Add(FVector(R * FMath::Cos(A), R * FMath::Sin(A), Z));
	}
	Went.Init(-1.f, RAYS);

	auto Load = [this](const FString& Name) -> USoundWave*
	{
		USoundWave* W = LoadObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/Ambience/%s.%s"), *Name, *Name));
		if (W) Waves.Add(W);
		return W;
	};
	for (const TCHAR* L : LOOPS)
	{
		USoundWave* W = Load(FString::Printf(TEXT("S_Amb_%s"), L));
		UAudioComponent* C = W ? UGameplayStatics::CreateSound2D(&InWorld, W, 1.f, 1.f, 0.f, nullptr, false, false) : nullptr;
		Loops.Add(C);
		if (!C) continue;
		C->SetVolumeMultiplier(0.001f);
		C->SetLowPassFilterEnabled(true);
		C->Play(FMath::FRandRange(0.f, 20.f));   // (not the same minute of wind at every start)
	}
	// name, how often on average (s), never sooner than, the first not before
	Fars = { { TEXT("horn"), 34.f, 6.f, 6.f }, { TEXT("sparrow"), 18.f, 2.f, 3.f }, { TEXT("gull"), 55.f, 15.f, 20.f }, { TEXT("truck"), 42.f, 14.f, 12.f }, { TEXT("ship"), 420.f, 200.f, 100.f } };
	for (FFar& F : Fars)
	{
		F.Last = -1; F.Wait = F.First + FMath::FRandRange(0.f, F.Mean);
		for (int32 K = 1; K <= 8; ++K)
		{
			const FString Name = FString::Printf(TEXT("S_Far_%s_%d"), F.Name, K);
			if (!FindObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/Ambience/%s.%s"), *Name, *Name)) && !FPackageName::DoesPackageExist(TEXT("/Game/Audio/Ambience/") + Name)) break;
			if (USoundWave* W = Load(Name)) F.Takes.Add(W);
		}
	}
	// heard from its direction, no quieter for being far (its loudness is in the sound)
	Around = NewObject<USoundAttenuation>(this);
	Around->Attenuation.bAttenuate = false;
	Around->Attenuation.bSpatialize = true;
	Around->Attenuation.bAttenuateWithLPF = false;
	int32 N = 0; for (const FFar& F : Fars) N += F.Takes.Num();
	if (Loops.Contains(nullptr) || N < 14) { UE_LOG(LogWTCAmbience, Warning, TEXT("the atmosphere's sounds are missing or incomplete (python unreal/run.py audio): %d"), Waves.Num()); }
	else { UE_LOG(LogWTCAmbience, Display, TEXT("the atmosphere: 3 loops, %d sounds far off"), N); }
}

void UWTCAmbience::Probe(int32 N)
{
	const UWorld* W = GetWorld();
	const APlayerController* PC = W->GetFirstPlayerController();
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCOpen), false, PC ? PC->GetPawn() : nullptr);
	for (int32 K = 0; K < N; ++K, Next = (Next + 1) % RAYS)
	{
		FHitResult H;
		Went[Next] = W->LineTraceSingleByChannel(H, Ears, Ears + Rays[Next] * RANGE, ECC_Visibility, Q) ? H.Distance / 100.f : -1.f;
	}
}

void UWTCAmbience::Measure(float Dt)
{
	double Out = 0.0, Way = 0.0, Met = 0.0;
	for (int32 I = 0; I < RAYS; ++I)
	{
		const float D = Went[I];
		if (D < 0.f) { Out += 1.0; continue; }
		Out += FMath::Clamp((D - NEAR_OPEN) / (FAR_OPEN - NEAR_OPEN), 0.f, 1.f);
		Way += FMath::Min(D, 60.f); Met += 1.0;
	}
	const float NewOpen = static_cast<float>(Out / RAYS), NewWalls = Met > 0.0 ? static_cast<float>(Way / Met) : 0.f;
	const float A = Dt < 0.f ? 1.f : 1.f - FMath::Exp(-Dt / SOFT);
	Open += A * (NewOpen - Open); Walls += A * (NewWalls - Walls);
	// a hall rings, a narrow pit hardly has room to; what gets out into the open does not come back
	Echo = FMath::Pow(1.f - Open, 3.f) * FMath::Clamp(0.35f + Walls / 9.f, 0.35f, 1.f);
}

float UWTCAmbience::Outside() const { return FMath::Lerp(0.14f, 1.f, FMath::Sqrt(Open)); }   // (sound comes round corners: a few open rays let a lot of it in)

void UWTCAmbience::Tick(float Dt)
{
	Super::Tick(Dt);
	const UWorld* W = GetWorld();
	const APlayerController* PC = W ? W->GetFirstPlayerController() : nullptr;
	if (!PC || !PC->PlayerCameraManager) return;
	const FVector At = PC->PlayerCameraManager->GetCameraLocation();
	const bool bElsewhere = !bHaveEars || FVector::DistSquared(At, Ears) > FMath::Square(1000.0);   // put there, not walked
	Ears = At; bHaveEars = true;
	Probe(bElsewhere ? RAYS : PER_FRAME);
	Measure(bElsewhere ? -1.f : Dt);

	// closed in, the outside is quieter and its top is gone; the wind is stronger up high, and down in the pit it passes over
	const float Out = Outside(), Master = CVarAtmosphere.GetValueOnGameThread(), High = static_cast<float>((Ears.Z - GRADE) / 3048.0);   // hundreds of feet over the street
	Cut = 650.f * FMath::Pow(20000.f / 650.f, FMath::Pow(Open, 0.4f));
	const float Want[3] = { Out * FMath::Clamp(0.85f + 0.2f * High, 0.6f, 1.35f), Out * FMath::Clamp(1.f - 0.06f * High, 0.6f, 1.f), FMath::Pow(1.f - Open, 0.8f) };
	for (int32 I = 0; I < 3; ++I)
	{
		Volume[I] += (bElsewhere ? 1.f : 1.f - FMath::Exp(-Dt / 0.25f)) * (Want[I] - Volume[I]);
		if (UAudioComponent* C = Loops.IsValidIndex(I) ? Loops[I].Get() : nullptr)
		{
			C->SetVolumeMultiplier(FMath::Max(Volume[I] * Master, 0.0001f));
			C->SetLowPassFilterFrequency(I < 2 ? Cut : 20000.f);
		}
	}
	if (Master <= 0.f) return;
	for (FFar& F : Fars)
		if ((F.Wait -= Dt) <= 0.f)
		{
			Play(F);
			F.Wait = F.Least - (F.Mean - F.Least) * FMath::Loge(FMath::FRandRange(0.02f, 1.f));   // no rhythm to it
		}
}

void UWTCAmbience::Play(FFar& F)
{
	if (F.Takes.IsEmpty()) return;
	int32 K = FMath::RandRange(0, F.Takes.Num() - 1);
	if (K == F.Last) K = (K + 1) % F.Takes.Num();
	F.Last = K;
	// from where such a thing is: the river west (the model's -x), the birds over the ears, the streets level all round
	const FString Name(F.Name);
	const double Way = Name == TEXT("ship") ? PI + FMath::FRandRange(-0.6f, 0.6f) : FMath::FRandRange(-PI, PI);
	const double Up = Name == TEXT("gull") ? 0.8 : Name == TEXT("sparrow") ? 0.35 : 0.08;
	const FVector Dir = FVector(FMath::Cos(Way), FMath::Sin(Way), Up).GetSafeNormal();
	const float V = Outside() * FMath::FRandRange(0.55f, 1.1f) * CVarAtmosphere.GetValueOnGameThread();
	UAudioComponent* C = UGameplayStatics::SpawnSoundAtLocation(GetWorld(), F.Takes[K], Ears + Dir * 4000.0, FRotator::ZeroRotator, V, FMath::FRandRange(0.94f, 1.06f), 0.f, Around, nullptr, true);
	if (C) { C->SetLowPassFilterEnabled(true); C->SetLowPassFilterFrequency(FMath::Min(Cut, Name == TEXT("sparrow") || Name == TEXT("gull") ? 20000.f : 6000.f)); }
	++Heard.FindOrAdd(Name);
}

bool UWTCAmbience::PlayFar(const FString& What)
{
	for (FFar& F : Fars) if (What == F.Name) { Play(F); return !F.Takes.IsEmpty(); }
	return false;
}

FString UWTCAmbience::Describe() const
{
	FString S = FString::Printf(TEXT("open %.2f, echo %.2f, walls %.0f m, wind %.2f, city %.2f, room %.2f, muffled above %.0f Hz, far off:"), Open, Echo, Walls, Volume[0], Volume[1], Volume[2], Cut);
	if (Heard.IsEmpty()) S += TEXT(" none");
	bool bFirst = true;
	for (const TPair<FString, int32>& H : Heard) { S += FString::Printf(TEXT("%s %s %d"), bFirst ? TEXT("") : TEXT(","), *H.Key, H.Value); bFirst = false; }
	return S;
}
