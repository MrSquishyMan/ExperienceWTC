#include "WTCBoard.h"

#include "Components/InstancedStaticMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInterface.h"
#include "Net/UnrealNetwork.h"
#include "Sound/SoundAttenuation.h"
#include "Sound/SoundWave.h"
#include "WTCAudio.h"
#include "WTCDoor.h"
#include "WTCPlant.h"
#include "WTCSettings.h"

namespace
{
	constexpr float FT = 30.48f;
	constexpr float IN_CM = 0.55f, IN_S = 0.07f, OUT_S = 0.16f;      // a button's way in, and its time in and out (ASSUMED)
	constexpr float KEY_DEG = 45.f, KEY_S = 0.18f;
	constexpr int32 FLOATS = 5;                                       // M_Board: its colour, its light, how much of the colour is left unlit
	const FName ROLES[] = { TEXT("start"), TEXT("status"), TEXT("stop"), TEXT("key"), TEXT("light") };

	struct FLook { FLinearColor C; float Unlit; };
	/** a part's colour (linear) and its unlit share: a control's START, its light, its STOP; a key's light */
	FLook LookOf(int32 Colour, int32 Role)
	{
		if (Role == 4) return { FLinearColor(0.80f, 0.14f, 0.03f), 0.20f };
		switch (Colour)
		{
		case 1: return Role == 2 ? FLook{ FLinearColor(0.85f, 0.10f, 0.05f), 0.20f } : FLook{ FLinearColor(0.92f, 0.75f, 0.68f), 0.32f };
		case 2: return Role == 1 ? FLook{ FLinearColor(0.30f, 0.42f, 0.95f), 0.05f } : FLook{ FLinearColor(0.10f, 0.15f, 0.55f), 0.14f };
		case 3: return Role == 2 ? FLook{ FLinearColor(0.85f, 0.10f, 0.05f), 0.20f } : FLook{ FLinearColor(0.72f, 0.66f, 0.48f), 0.60f };
		default: return Role == 2 ? FLook{ FLinearColor(0.85f, 0.10f, 0.05f), 0.20f } : FLook{ FLinearColor(0.25f, 0.70f, 0.06f), 0.13f };
		}
	}
	/** how bright it burns, 0 .. 1: START dimmer than the light under it (the stills) */
	float LightOf(int32 Role, uint8 How) { return How == 2 ? (Role == 0 ? 0.35f : Role == 1 ? 1.f : 0.f) : How == 1 ? (Role == 2 ? 0.85f : 0.f) : 0.f; }

	USoundAttenuation* NearFade()
	{
		static TWeakObjectPtr<USoundAttenuation> Near;
		if (!Near.IsValid()) { USoundAttenuation* A = UWTCAudio::MakeFade(GetTransientPackage(), 4.f * FT, 60.f * FT, 40.f); A->AddToRoot(); Near = A; }
		return Near.Get();
	}
}

AWTCBoard::AWTCBoard()
{
	PrimaryActorTick.bCanEverTick = true;
	bReplicates = true; bAlwaysRelevant = true; SetNetUpdateFrequency(10.f);
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
}

AWTCBoard* AWTCBoard::Of(const UWorld* W)
{
	static TWeakObjectPtr<AWTCBoard> Last;   // (asked for every picture: the hint's)
	if (Last.IsValid() && Last->GetWorld() == W) return Last.Get();
	if (W) for (TActorIterator<AWTCBoard> It(W); It; ++It) { Last = *It; return *It; }
	return nullptr;
}

void AWTCBoard::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const { Super::GetLifetimeReplicatedProps(OutLifetimeProps); DOREPLIFETIME(AWTCBoard, Stands); }

FTransform AWTCBoard::FrameOf(int32 Leaf) const
{
	// (the leaf's own pieces are made about its hinge: where the first of them is, the leaf is)
	const AWTCDoor* D = Leaves.IsValidIndex(Leaf) ? Leaves[Leaf].Get() : nullptr;
	if (!D || D->Movers.IsEmpty() || D->Movers[0].Pieces.IsEmpty() || !D->Movers[0].Pieces[0]) return FTransform::Identity;
	return D->Movers[0].Pieces[0]->GetActorTransform();
}

void AWTCBoard::BeginPlay()
{
	Super::BeginPlay();
	const int32 N = Items.Num();
	Shown.Init(255, N); Turned.Init(0.f, N); Nth.Init(0, N);
	if (HasAuthority()) { Stands.SetNum(N); for (int32 I = 0; I < N; ++I) Stands[I] = !Items[I].bKey && Items[I].bOn ? 1 : 0; }
	TArray<int32> Units, Keys; Units.Init(0, Leaves.Num()); Keys.Init(0, Leaves.Num());
	for (int32 I = 0; I < N; ++I) if (Leaves.IsValidIndex(Items[I].Leaf)) Nth[I] = (Items[I].bKey ? Keys : Units)[Items[I].Leaf]++;
	UMaterialInterface* Lit = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_Board.M_Board"));
	for (int32 L = 0; L < Leaves.Num(); ++L) LeafAt.Add(FrameOf(L));
	for (const FWTCBoardPart& P : Parts)
	{
		int32 Which = -1; for (int32 R = 0; R < UE_ARRAY_COUNT(ROLES); ++R) if (P.Role == ROLES[R]) Which = R;
		for (const TObjectPtr<AWTCDoorPiece>& Piece : P.Pieces)
		{
			if (!Piece) continue;
			UStaticMeshComponent* Own = Piece->GetStaticMeshComponent();
			Piece->SetActorHiddenInGame(true); Piece->SetActorEnableCollision(false);   // (the pattern itself is not seen)
			if (Which < 0 || !Own || !Own->GetStaticMesh() || GetNetMode() == NM_DedicatedServer) continue;
			UMaterialInterface* M = Own->GetMaterial(0);
			const bool bInk = M && M->GetName().StartsWith(TEXT("M_Ink")), bLens = Which != 3 && !bInk, bBrass = M && M->GetName().Contains(TEXT("brass"));
			for (int32 L = 0; L < Leaves.Num(); ++L)
			{
				const int32 Count = Which > 2 ? Keys[L] : Units[L]; if (!Count) continue;
				UInstancedStaticMeshComponent* C = NewObject<UInstancedStaticMeshComponent>(this);
				C->SetMobility(EComponentMobility::Movable); C->SetStaticMesh(Own->GetStaticMesh()); C->SetMaterial(0, !bInk && Lit ? Lit : M);
				C->SetCollisionEnabled(ECollisionEnabled::NoCollision); C->SetCastShadow(false); C->bAffectDynamicIndirectLighting = false; C->SetNumCustomDataFloats(FLOATS);
				C->SetCullDistances(0, bInk ? static_cast<int32>(40.f * FT) : static_cast<int32>(260.f * FT));
				C->SetupAttachment(RootComponent); C->SetAbsolute(true, true, true); C->SetWorldTransform(LeafAt[L]); C->RegisterComponent();
				TArray<FTransform> At; At.Reserve(Count);
				for (const FWTCBoardItem& It : Items) if (It.Leaf == L && It.bKey == (Which > 2)) At.Add(FTransform(It.At + P.Off));
				C->AddInstances(At, false, false, false);
				if (Which == 3 && !bInk) { const float F[FLOATS] = { bBrass ? 0.55f : 0.012f, bBrass ? 0.37f : 0.012f, bBrass ? 0.13f : 0.012f, 0.f, 1.f }; for (int32 K = 0; K < Count; ++K) C->SetCustomData(K, MakeArrayView(F, FLOATS), K + 1 == Count); }   // (a key's cylinder, its keyway)
				Made.Add(C); FSet S; S.Leaf = L; S.Role = Which; S.bLens = bLens; S.C = C; Sets.Add(S);
			}
		}
	}
}

void AWTCBoard::PutItem(int32 I, int32 Which, float In, float Turn)
{
	const FWTCBoardItem& It = Items[I]; const FWTCBoardPart* P = Parts.FindByPredicate([Which](const FWTCBoardPart& Q) { return Q.Role == ROLES[Which]; }); if (!P) return;
	const FTransform T(FQuat(Out, FMath::DegreesToRadians(Turn)), It.At + P->Off - Out * In);
	for (const FSet& S : Sets) if (S.Leaf == It.Leaf && S.Role == Which && S.C.IsValid()) S.C->UpdateInstanceTransform(Nth[I], T, false, true, true);
}

void AWTCBoard::Paint(int32 I, uint8 How)
{
	const FWTCBoardItem& It = Items[I];
	for (const FSet& S : Sets)
	{
		if (!S.bLens || S.Leaf != It.Leaf || (S.Role > 2) != It.bKey || !S.C.IsValid()) continue;
		const FLook K = LookOf(It.Colour, S.Role); const float L = It.bKey ? (How == 2 ? 1.f : 0.f) : LightOf(S.Role, How);
		const float F[FLOATS] = { K.C.R, K.C.G, K.C.B, L, K.Unlit }; S.C->SetCustomData(Nth[I], MakeArrayView(F, FLOATS), true);
	}
}

bool AWTCBoard::IsPowered() const
{
	const AWTCPlant* P = AWTCPlant::Of(GetWorld());
	return UWTCSettings::Read().IsSystemWorking(TEXT("electrical")) && (!P || P->IsFed(Feed));
}

bool AWTCBoard::IsOn(int32 I) const
{
	if (!Items.IsValidIndex(I)) return false;
	const FWTCBoardItem& It = Items[I]; const AWTCPlant* P = It.Unit.IsNone() ? nullptr : AWTCPlant::Of(GetWorld());
	return P ? P->Runs(It.Unit) : Stands.IsValidIndex(I) && Stands[I] != 0;
}

bool AWTCBoard::IsPurging(FName Unit) const
{
	for (int32 I = 0; I < Items.Num(); ++I) if (Items[I].bKey && Stands.IsValidIndex(I) && Stands[I] && Items[I].Purges.Contains(Unit)) return true;
	return false;
}

uint8 AWTCBoard::HowNow(int32 I, bool bPower) const { return !bPower ? 0 : IsOn(I) ? 2 : 1; }

float AWTCBoard::GetLight(int32 I, int32 Part) const
{
	if (!Items.IsValidIndex(I)) return 0.f;
	const uint8 How = HowNow(I, IsPowered()); return Items[I].bKey ? (How == 2 ? 1.f : 0.f) : LightOf(Part, How);
}

void AWTCBoard::Tick(float Dt)
{
	Super::Tick(Dt);
	if (GetNetMode() == NM_DedicatedServer) return;
	if (const bool bHide = !UWTCSettings::Read().IsLayerShown(Layer); bHide != bHid) { bHid = bHide; SetActorHiddenInGame(bHide); for (UInstancedStaticMeshComponent* C : Made) if (C) C->SetVisibility(!bHide); }
	if (bHid) return;
	// its leaves carry them
	for (int32 L = 0; L < LeafAt.Num(); ++L) if (const FTransform F = FrameOf(L); !F.Equals(LeafAt[L], 1.e-4)) { LeafAt[L] = F; for (const FSet& S : Sets) if (S.Leaf == L && S.C.IsValid()) S.C->SetWorldTransform(F); }
	// a button under the finger, and back
	for (int32 K = Fingers.Num() - 1; K >= 0; --K)
	{
		FFinger& G = Fingers[K]; G.T += Dt; const bool bDone = G.T >= IN_S + OUT_S;
		PutItem(G.Item, G.Part, bDone ? 0.f : IN_CM * (G.T < IN_S ? G.T / IN_S : 1.f - FMath::SmoothStep(0.f, 1.f, (G.T - IN_S) / OUT_S)), 0.f);
		if (bDone) Fingers.RemoveAt(K);
	}
	// the keys, the lights: a tenth of a second behind what they show
	Wait -= Dt; const bool bLook = Wait <= 0.f; if (bLook) Wait = 0.1f; const bool bPower = !bLook || IsPowered();
	for (int32 I = 0; I < Items.Num(); ++I)
	{
		if (Items[I].bKey) if (const float To = Stands.IsValidIndex(I) && Stands[I] ? 1.f : 0.f; Turned[I] != To) { Turned[I] = FMath::FInterpConstantTo(Turned[I], To, Dt, 1.f / KEY_S); PutItem(I, 3, 0.f, KEY_DEG * Turned[I]); }
		if (bLook) if (const uint8 How = HowNow(I, bPower); How != Shown[I]) { Shown[I] = How; Paint(I, How); }
	}
}

int32 AWTCBoard::InView(const FVector& Eye, const FVector& Look, double Far, int32& Part) const
{
	Part = -1; int32 Best = -1;
	if (bHid) return -1;
	for (int32 L = 0; L < LeafAt.Num(); ++L)
	{
		if (FVector::DistSquared(LeafAt[L].GetLocation(), Eye) > FMath::Square(14.0 * FT)) continue;
		const FVector E = LeafAt[L].InverseTransformPositionNoScale(Eye), D = LeafAt[L].InverseTransformVectorNoScale(Look); const double Dn = FVector::DotProduct(D, Out);
		if (Dn > -0.05) continue;   // (from in front of it alone)
		const double T = (UpTo - FVector::DotProduct(E, Out)) / Dn; if (T < 0.0 || T > Far + 2.0) continue;
		const FVector P = E + D * T;
		for (int32 I = 0; I < Items.Num(); ++I)
		{
			if (Items[I].Leaf != L) continue;
			const FVector Q = P - Items[I].At; const double U = FVector::DotProduct(Q, Right), V = Q.Z;
			for (const FWTCBoardPart& R : Parts)
			{
				const int32 N = R.Role == ROLES[0] ? 0 : R.Role == ROLES[1] ? 1 : R.Role == ROLES[2] ? 2 : R.Role == ROLES[3] ? 3 : -1;
				if (N < 0 || (N == 3) != Items[I].bKey) continue;
				if (FMath::Abs(U - FVector::DotProduct(R.Off, Right)) <= R.Half.X && FMath::Abs(V - R.Off.Z) <= R.Half.Y) { Best = I; Part = N; Far = T - 2.0; }
			}
		}
	}
	return Best;
}

FVector AWTCBoard::WhereIs(int32 I, int32 Part) const
{
	if (!Items.IsValidIndex(I)) return GetActorLocation();
	const FWTCBoardPart* P = Part >= 0 && Part <= 3 ? Parts.FindByPredicate([Part](const FWTCBoardPart& Q) { return Q.Role == ROLES[Part]; }) : nullptr;
	return FrameOf(Items[I].Leaf).TransformPosition(Items[I].At + (P ? P->Off : FVector::ZeroVector) + Out * UpTo);
}

FString AWTCBoard::HintOf(int32 I, int32 Part) const
{
	if (!Items.IsValidIndex(I)) return FString();
	const FWTCBoardItem& It = Items[I];
	if (It.bKey)
	{
		const bool bOn = Stands.IsValidIndex(I) && Stands[I]; const FString What = TEXT("smoke purge") + (It.Name.IsEmpty() ? FString() : TEXT(" ") + It.Name) + TEXT(", ") + It.Where;
		return (bOn ? TEXT("E   turn the key back to AUTO: ") : TEXT("E   turn the key to PURGE: ")) + What + (bOn ? TEXT("\nits fans keep running in smoke") : TEXT("\nsmoke in a unit stops its fans"));
	}
	const FString What = (It.Name.IsEmpty() ? FString(TEXT("a unit whose number is not known")) : It.Name) + TEXT(", ") + It.Where;
	FString Now = !IsPowered() ? TEXT("the panel has no control power") : IsOn(I) ? TEXT("running") : TEXT("stopped");
	if (const AWTCPlant* P = It.Unit.IsNone() ? nullptr : AWTCPlant::Of(GetWorld()); P && Now == TEXT("stopped")) Now = P->IsStopped(It.Unit) ? FString(TEXT("stopped by the fire alarm")) : P->HasCurrent(It.Unit) ? Now : FString(TEXT("stopped: no current at its starter"));
	return Part == 1 ? What + TEXT("\n") + Now : (Part == 0 ? TEXT("E   START: ") : TEXT("E   STOP: ")) + What + TEXT("\n") + Now;
}

void AWTCBoard::Press(int32 I, int32 Part)
{
	if (!HasAuthority() || !Items.IsValidIndex(I) || !Stands.IsValidIndex(I) || Part == 1) return;
	const FWTCBoardItem& It = Items[I];
	if (It.bKey) Stands[I] = Stands[I] ? 0 : 1;
	else if (IsPowered())
	{
		if (It.Unit.IsNone()) Stands[I] = Part == 0 ? 1 : 0;
		else if (AWTCPlant* P = AWTCPlant::Of(GetWorld())) P->Remote(It.Unit, Part == 0);
	}
	Wait = 0.f; ForceNetUpdate(); HeardPress(I, It.bKey ? 3 : Part);
}

void AWTCBoard::HeardPress_Implementation(int32 I, int32 Part)
{
	if (!Items.IsValidIndex(I) || GetNetMode() == NM_DedicatedServer) return;
	if (Part < 3) { Fingers.RemoveAll([I, Part](const FFinger& G) { return G.Item == I && G.Part == Part; }); FFinger G; G.Item = I; G.Part = Part; Fingers.Add(G); }
	if (USoundWave* W = LoadObject<USoundWave>(nullptr, Part == 3 ? TEXT("/Game/Audio/S_Act_Lock.S_Act_Lock") : TEXT("/Game/Audio/S_Act_Button.S_Act_Button"))) UGameplayStatics::PlaySoundAtLocation(this, W, WhereIs(I, Part), 0.45f, Part == 2 ? 0.94f : 1.f, 0.f, NearFade());
}
