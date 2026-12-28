#include "WTCAudio.h"

#include "WTCSettings.h"
#include "AudioDevice.h"
#include "Engine/World.h"
#include "Framework/Application/SlateApplication.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundAttenuation.h"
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
		if (FAudioDeviceHandle D = W->GetAudioDevice()) D->SetTransientPrimaryVolume(M * 1.15f);   // (v2.19.1, the user: "master sound scale can be increased by about 15% of its current level")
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

USoundAttenuation* UWTCAudio::MakeFade(UObject* Outer, float In, float Out, float Db, float Muffle, float Through)
{
	USoundAttenuation* A = NewObject<USoundAttenuation>(Outer); FSoundAttenuationSettings& Q = A->Attenuation;
	Q.bAttenuate = Q.bSpatialize = true; Q.AttenuationShape = EAttenuationShape::Sphere; Q.AttenuationShapeExtents = FVector(In);
	Q.DistanceAlgorithm = EAttenuationDistanceModel::NaturalSound; Q.FalloffMode = ENaturalSoundFalloffMode::Silent; Q.dBAttenuationAtMax = -SILENT_DB; Q.FalloffDistance = Out * SILENT_DB / Db;
	// (behind a wall or a casing it is duller and lower)
	Q.bEnableOcclusion = Muffle > 0.f; Q.OcclusionTraceChannel = ECC_Visibility; Q.OcclusionLowPassFilterFrequency = Muffle > 0.f ? Muffle : 20000.f; Q.OcclusionVolumeAttenuation = Through; Q.OcclusionInterpolationTime = 0.35f;
	return A;
}
double UWTCAudio::ReachOf(const USoundAttenuation* A) { return A ? A->Attenuation.AttenuationShapeExtents.X + A->Attenuation.FalloffDistance : 0.0; }
float UWTCAudio::LeftOf(const USoundAttenuation* A, const FVector& At, const FVector& Ear) { return A ? A->Attenuation.Evaluate(FTransform(At), Ear) : 1.f; }

void UWTCAudio::PlayStep(const FString& On, const FString& Gait, float Gain)
{
	if (On.IsEmpty()) return;
	auto Cap = [](FString S) { S[0] = FChar::ToUpper(S[0]); return S; };
	const int32 N = Gait == TEXT("land") ? 2 : 4; const FString Name = FString::Printf(TEXT("S_Step_%s_%s_%d"), *Cap(On), *Cap(On == TEXT("rung") ? FString(TEXT("walk")) : Gait), 1 + (Foot % 2 + 2 * FMath::RandRange(0, N / 2 - 1)) % N);
	++Foot;
	TObjectPtr<USoundWave>& W = Takes.FindOrAdd(Name);
	if (!W) W = LoadObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/Steps/%s.%s"), *Name, *Name));
	if (!W) return;
	UGameplayStatics::PlaySound2D(GetWorld(), W, Gain * FMath::FRandRange(0.82f, 1.12f), FMath::FRandRange(0.94f, 1.06f));
	++Stepped.FindOrAdd(On);
}

FString UWTCAudio::TakeSteps()
{
	FString S; for (const TPair<FString, int32>& P : Stepped) S += FString::Printf(TEXT("%s%s %d"), S.IsEmpty() ? TEXT("") : TEXT(", "), *P.Key, P.Value);
	Stepped.Reset(); return S;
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
