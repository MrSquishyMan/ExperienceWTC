#include "WTCAudio.h"

#include "WTCSettings.h"
#include "AudioDevice.h"
#include "Engine/World.h"
#include "Framework/Application/SlateApplication.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundClass.h"
#include "Sound/SoundMix.h"
#include "Sound/SoundWave.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCAudio, Log, All);

namespace
{
	// the Audio tab's categories (the viewer's src/ui/settings.ts vol), each a sound class (unreal/scripts/build_audio.py)
	const TCHAR* CATEGORIES[] = { TEXT("interface"), TEXT("player"), TEXT("environment"), TEXT("building"), TEXT("experience") };
	// the feet on metal (src/ui/synth.ts STEP_MIX): the sounds, four takes of each
	const TCHAR* STEP_KINDS[] = { TEXT("grate"), TEXT("stair"), TEXT("plate"), TEXT("steel"), TEXT("rung") };
	constexpr int32 STEP_TAKES = 4;
}

bool UWTCAudio::ShouldCreateSubsystem(UObject* Outer) const
{
	const UWorld* W = Cast<UWorld>(Outer);
	return W && (W->WorldType == EWorldType::Game || W->WorldType == EWorldType::PIE);
}

void UWTCAudio::OnWorldBeginPlay(UWorld& InWorld)
{
	Super::OnWorldBeginPlay(InWorld);
	for (const TCHAR* C : CATEGORIES)
	{
		FString Name = FString(C); Name[0] = FChar::ToUpper(Name[0]);
		if (USoundClass* SC = LoadObject<USoundClass>(nullptr, *FString::Printf(TEXT("/Game/Audio/SC_%s.SC_%s"), *Name, *Name))) Classes.Add(C, SC);
	}
	Mix = LoadObject<USoundMix>(nullptr, TEXT("/Game/Audio/SM_Options.SM_Options"));
	auto Load = [this](const TCHAR* Path, FSlateSound& Into)
	{
		if (USoundWave* W = LoadObject<USoundWave>(nullptr, Path)) { Waves.Add(W); Into.SetResourceObject(W); }
	};
	Load(TEXT("/Game/Audio/S_UI_Tick.S_UI_Tick"), Tick);
	Load(TEXT("/Game/Audio/S_UI_Click.S_UI_Click"), Click);
	for (const TCHAR* K : STEP_KINDS)
	{
		TArray<TObjectPtr<USoundWave>>& Takes = Steps.FindOrAdd(K);
		for (int32 I = 1; I <= STEP_TAKES; ++I)
		{
			const FString Name = FString::Printf(TEXT("S_Step_%s_%d"), K, I);
			if (USoundWave* W = LoadObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/Steps/%s.%s"), *Name, *Name))) { Takes.Add(W); StepWaves.Add(W); }
		}
	}
	if (!Mix || Classes.Num() != static_cast<int32>(UE_ARRAY_COUNT(CATEGORIES)) || Waves.Num() != 2 || StepWaves.Num() != static_cast<int32>(UE_ARRAY_COUNT(STEP_KINDS)) * STEP_TAKES)
		UE_LOG(LogWTCAudio, Warning, TEXT("the sounds are missing or incomplete (python unreal/run.py audio): %d classes, %d sounds, %d steps, mix %d"), Classes.Num(), Waves.Num(), StepWaves.Num(), Mix ? 1 : 0);
	if (Mix) UGameplayStatics::PushSoundMixModifier(&InWorld, Mix);
	Apply(UWTCSettings::Read());
}

void UWTCAudio::Apply(const UWTCSettings& S)
{
	UWorld* W = GetWorld();
	if (!W) return;
	const float M = S.GetVolume(TEXT("master"));
	if (M != Master || Applied.IsEmpty())
	{
		if (FAudioDeviceHandle D = W->GetAudioDevice()) D->SetTransientPrimaryVolume(M);
		Master = M;
	}
	for (const TCHAR* C : CATEGORIES)
	{
		const float V = S.GetVolume(C);
		const float* Was = Applied.Find(C);
		if (Was && *Was == V) continue;
		if (const TObjectPtr<USoundClass>* SC = Classes.Find(C); SC && Mix)
			UGameplayStatics::SetSoundMixClassOverride(W, Mix, *SC, V, 1.f, 0.f, false);
		Applied.Add(C, V);
	}
}

void UWTCAudio::PlayInterface(int32 Which) const
{
	if (FSlateApplication::IsInitialized()) FSlateApplication::Get().PlaySound(Which == 0 ? Tick : Click);
}

float UWTCAudio::GetPlayedVolume(const FString& Category) const
{
	if (Category == TEXT("master")) return Master;
	const float* V = Applied.Find(Category);
	return V ? Master * *V : -1.f;
}

bool UWTCAudio::PlayStep(const FString& Kind, float Gain)
{
	const TArray<TObjectPtr<USoundWave>>* Takes = Steps.Find(Kind);
	UWorld* W = GetWorld();
	if (!Takes || Takes->Num() == 0 || !W) return false;
	// the viewer's: the next take but one of the others, never the same twice running (one count for all the sounds, as the viewer's)
	LastTake = (LastTake + 1 + FMath::RandRange(0, 2)) % STEP_TAKES;
	USoundWave* Take = (*Takes)[LastTake % Takes->Num()];
	UGameplayStatics::PlaySound2D(W, Take, Gain * FMath::FRandRange(0.85f, 1.15f), FMath::FRandRange(0.94f, 1.06f));
	++StepCounts.FindOrAdd(Kind);
	return true;
}

FString UWTCAudio::TakeStepCounts()
{
	FString S;
	for (const TCHAR* K : STEP_KINDS)
		if (const int32* N = StepCounts.Find(K); N && *N) S += FString::Printf(TEXT("%s%s %d"), S.IsEmpty() ? TEXT("") : TEXT(", "), K, *N);
	StepCounts.Reset();
	return S;
}

bool UWTCAudio::PlayStepTake(const FString& Kind, int32 Take, float Gain)
{
	const TArray<TObjectPtr<USoundWave>>* Takes = Steps.Find(Kind);
	UWorld* W = GetWorld();
	if (!Takes || !Takes->IsValidIndex(Take - 1) || !W) return false;
	UGameplayStatics::PlaySound2D(W, (*Takes)[Take - 1], Gain, 1.f);
	return true;
}
