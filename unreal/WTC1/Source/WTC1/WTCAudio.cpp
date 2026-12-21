#include "WTCAudio.h"

#include "WTCAmbience.h"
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
	// the feet (tools/unreal/sounds.ts): the grounds, the gaits and how many takes of each (a rung's: the walk's only)
	const TCHAR* STEP_KINDS[] = { TEXT("grate"), TEXT("stair"), TEXT("plate"), TEXT("steel"), TEXT("rung"), TEXT("concrete"), TEXT("stone"), TEXT("gravel"), TEXT("soil"), TEXT("wood"), TEXT("tile") };
	struct FGait { const TCHAR* Name; int32 Takes; };
	const FGait GAITS[] = { { TEXT("walk"), 4 }, { TEXT("run"), 4 }, { TEXT("soft"), 3 }, { TEXT("jump"), 2 }, { TEXT("land"), 2 } };
	const TCHAR* COVERS[] = { TEXT("lift"), TEXT("set"), TEXT("home") };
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
	auto Wave = [](const FString& Folder, const FString& Name) { return LoadObject<USoundWave>(nullptr, *FString::Printf(TEXT("/Game/Audio/%s/%s.%s"), *Folder, *Name, *Name)); };
	int32 Missing = 0;
	for (const TCHAR* K : STEP_KINDS)
		for (const FGait& G : GAITS)
		{
			if (FCString::Strcmp(K, TEXT("rung")) == 0 && FCString::Strcmp(G.Name, TEXT("walk")) != 0) continue;
			FTakes& T = Steps.FindOrAdd(FString::Printf(TEXT("%s_%s"), K, G.Name));
			for (int32 I = 1; I <= G.Takes; ++I)
			{
				if (USoundWave* W = Wave(TEXT("Steps"), FString::Printf(TEXT("S_Step_%s_%s_%d"), K, G.Name, I))) { T.Dry.Add(W); StepWaves.Add(W); }
				else ++Missing;
			}
			T.Echo = Wave(TEXT("Steps"), FString::Printf(TEXT("S_Echo_%s_%s"), K, G.Name));
			if (T.Echo) StepWaves.Add(T.Echo); else ++Missing;
		}
	for (const TCHAR* C : COVERS)
		for (const TCHAR* P : { TEXT("S_Cover_"), TEXT("S_CoverEcho_") })
		{
			if (USoundWave* W = Wave(TEXT("Building"), FString(P) + C)) CoverWaves.Add(FString(P) + C, W); else ++Missing;
		}
	Near = NewObject<USoundAttenuation>(this);
	{
		FSoundAttenuationSettings& A = Near->Attenuation;
		A.bAttenuate = true; A.bSpatialize = true; A.bAttenuateWithLPF = false;
		A.AttenuationShape = EAttenuationShape::Sphere; A.AttenuationShapeExtents = FVector(250.f, 0.f, 0.f); A.FalloffDistance = 5000.f;
		A.DistanceAlgorithm = EAttenuationDistanceModel::NaturalSound; A.dBAttenuationAtMax = -45.f;
	}
	if (!Mix || Classes.Num() != static_cast<int32>(UE_ARRAY_COUNT(CATEGORIES)) || Waves.Num() != 2 || Missing)
		UE_LOG(LogWTCAudio, Warning, TEXT("the sounds are missing or incomplete (python unreal/run.py audio): %d classes, %d sounds, %d missing, mix %d"), Classes.Num(), CountSounds(), Missing, Mix ? 1 : 0);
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

float UWTCAudio::EchoHere() const
{
	const UWorld* W = GetWorld();
	const UWTCAmbience* A = W ? W->GetSubsystem<UWTCAmbience>() : nullptr;
	return A ? A->GetEcho() : 0.f;
}

bool UWTCAudio::PlayStep(const FString& Kind, const FString& Gait, float Gain)
{
	UWorld* W = GetWorld();
	const FTakes* T = Steps.Find(Kind + TEXT("_") + Gait);
	if (!T) T = Steps.Find(Kind + TEXT("_walk"));
	if (!T || T->Dry.IsEmpty() || !W) return false;
	// the left foot's takes are the odd ones, the right's the even; of a foot's own, any
	const int32 N = T->Dry.Num(), Own = bRight ? N / 2 : (N + 1) / 2;
	const int32 Take = Own > 0 ? 2 * FMath::RandRange(0, Own - 1) + (bRight ? 1 : 0) : 0;
	bRight = !bRight;
	const float V = Gain * FMath::FRandRange(0.85f, 1.15f), Pitch = FMath::FRandRange(0.94f, 1.06f), E = EchoHere();
	UGameplayStatics::PlaySound2D(W, T->Dry[Take], V, Pitch);
	if (T->Echo && E > 0.02f) UGameplayStatics::PlaySound2D(W, T->Echo, V * E, Pitch);
	++StepCounts.FindOrAdd(Gait == TEXT("walk") ? Kind : Gait + TEXT(" ") + Kind);
	return true;
}

FString UWTCAudio::TakeStepCounts()
{
	FString S;
	for (const TPair<FString, int32>& C : StepCounts) S += FString::Printf(TEXT("%s%s %d"), S.IsEmpty() ? TEXT("") : TEXT(", "), *C.Key, C.Value);
	StepCounts.Reset();
	return S;
}

bool UWTCAudio::PlayStepTake(const FString& Kind, const FString& Gait, int32 Take, float Gain)
{
	const FTakes* T = Steps.Find(Kind + TEXT("_") + Gait);
	UWorld* W = GetWorld();
	if (!T || !T->Dry.IsValidIndex(Take - 1) || !W) return false;
	UGameplayStatics::PlaySound2D(W, T->Dry[Take - 1], Gain, 1.f);
	return true;
}

bool UWTCAudio::PlayCover(const FString& What, const FVector& At)
{
	UWorld* W = GetWorld();
	const TObjectPtr<USoundWave>* D = CoverWaves.Find(TEXT("S_Cover_") + What);
	const TObjectPtr<USoundWave>* R = CoverWaves.Find(TEXT("S_CoverEcho_") + What);
	if (!W || !D) return false;
	const float Pitch = FMath::FRandRange(0.96f, 1.04f), E = EchoHere();
	UGameplayStatics::PlaySoundAtLocation(W, *D, At, FRotator::ZeroRotator, 1.f, Pitch, 0.f, Near);
	if (R && E > 0.02f) UGameplayStatics::PlaySoundAtLocation(W, *R, At, FRotator::ZeroRotator, E, Pitch, 0.f, Near);
	return true;
}
