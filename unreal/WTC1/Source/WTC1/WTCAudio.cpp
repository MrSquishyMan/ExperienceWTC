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
	if (!Mix || Classes.Num() != static_cast<int32>(UE_ARRAY_COUNT(CATEGORIES)) || Waves.Num() != 2)
		UE_LOG(LogWTCAudio, Warning, TEXT("the sounds are missing or incomplete (python unreal/run.py audio): %d classes, %d sounds, mix %d"), Classes.Num(), CountSounds(), Mix ? 1 : 0);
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
