#include "WTCCover.h"

#include "WTCAudio.h"

#include "Components/StaticMeshComponent.h"
#include "Engine/OverlapResult.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"

namespace
{
	constexpr float FT = 30.48f;
	constexpr float LIFT = 1.1f * FT;      // carried this high over its places
	constexpr float SECONDS = 1.5f;        // lifted, carried over and set down (about 100 lb of plate: not snatched)
	constexpr float TILT = 7.f;            // degrees: tipped a little while carried
	constexpr float MARGIN = 0.4f * FT;    // set down this clear of the trench's edge (over the 2" edge angle)
	constexpr float REST = 0.1f;           // cm: over the floor (the two faces never in one plane)
	constexpr float LEVEL = 1.f;           // cm: the floor flat within this under all of it
	constexpr float REACH_Z = 0.5f * FT;   // that floor within this of its own
}

AWTCCover::AWTCCover()
{
	PrimaryActorTick.bCanEverTick = true;
	PrimaryActorTick.bStartWithTickEnabled = false;   // only while it moves
	UStaticMeshComponent* C = GetStaticMeshComponent();
	C->SetMobility(EComponentMobility::Movable);
	C->SetCollisionProfileName(TEXT("BlockAll"));
}

void AWTCCover::BeginPlay()
{
	Super::BeginPlay();
	Home = From = To = GetActorLocation();
	if (const UStaticMesh* M = GetStaticMeshComponent()->GetStaticMesh()) Half = M->GetBoundingBox().GetExtent();
}

bool AWTCCover::Over(const FVector& Centre, const FVector& Feet, float Grow) const
{
	const double Dx = FMath::Max(FMath::Abs(Feet.X - Centre.X) - Half.X, 0.0), Dy = FMath::Max(FMath::Abs(Feet.Y - Centre.Y) - Half.Y, 0.0);
	return Dx * Dx + Dy * Dy <= Grow * Grow;
}

EWTCCoverUse AWTCCover::Ask(const AActor* Body, const FVector& Feet, float Radius, bool bIgnoreBody) const
{
	if (IsOnItsWay()) return EWTCCoverUse::Moving;
	const FVector At = GetActorLocation();
	if (!bIgnoreBody)
	{
		// on it: its feet (within half the body's radius of its middle) over the plate, at the plate's height
		if (Over(At, Feet, Radius * 0.5f) && FMath::Abs(Feet.Z - (At.Z + Half.Z)) < 0.5f * FT) return EWTCCoverUse::StoodOn;
		// set aside: the body down in the opening, or stepping over it
		if (bAside && Over(Home, Feet, Radius * 0.5f) && Feet.Z < Home.Z + 1.5f * FT) return EWTCCoverUse::InTheWay;
	}
	FVector Spot;
	if (!bAside && !FindSpot(bIgnoreBody ? nullptr : Body, Feet, Spot)) return EWTCCoverUse::NoRoom;
	return EWTCCoverUse::Ready;
}

bool AWTCCover::Use(const AActor* Body, const FVector& Feet, float Radius, bool bIgnoreBody)
{
	if (Ask(Body, Feet, Radius, bIgnoreBody) != EWTCCoverUse::Ready) return false;
	FVector Spot = Home;
	if (!bAside && !FindSpot(bIgnoreBody ? nullptr : Body, Feet, Spot)) return false;
	From = GetActorLocation(); To = Spot; bAside = !bAside; T = 0.f;
	// carried, it passes the body (it does not push it); set down, it is solid again
	GetStaticMeshComponent()->SetCollisionResponseToChannel(ECC_Pawn, ECR_Ignore);
	SetActorTickEnabled(true);
	bDownHeard = false;
	return true;
}

void AWTCCover::Tick(float Dt)
{
	Super::Tick(Dt);
	if (T < 1.f) Set(T + Dt / SECONDS);
}

bool AWTCCover::Lift(bool bAtOnce)
{
	if (!Use(nullptr, FVector::ZeroVector, 0.f, true)) return false;
	if (bAtOnce) { bDownHeard = true; Set(1.f); } else Hear(TEXT("lift"));
	return true;
}

void AWTCCover::Set(float InT)
{
	T = FMath::Min(InT, 1.f);
	auto Ease = [](float A, float B, float X) { const float U = FMath::Clamp((X - A) / (B - A), 0.f, 1.f); return U * U * (3.f - 2.f * U); };
	// up, over, down, each easing into the next; tipped about its own edge along the way while in the air
	const float Up = Ease(0.f, 0.35f, T) * (1.f - Ease(0.68f, 1.f, T)), Along = Ease(0.18f, 0.82f, T);
	FVector P = FMath::Lerp(From, To, Along);
	const FVector D = (To - From).GetSafeNormal2D();
	P.Z += LIFT * Up;
	const FQuat Q(FVector(-D.Y, D.X, 0.0), FMath::DegreesToRadians(TILT * Up));
	SetActorLocationAndRotation(T >= 1.f ? To : P, T >= 1.f ? FQuat::Identity : Q);
	if (T >= 0.965f && !bDownHeard) { bDownHeard = true; Hear(bAside ? TEXT("set") : TEXT("home")); }   // (its first edge touches a little before it lies flat)
	if (T >= 1.f)
	{
		GetStaticMeshComponent()->SetCollisionResponseToChannel(ECC_Pawn, ECR_Block);
		SetActorTickEnabled(false);
	}
}

void AWTCCover::Hear(const TCHAR* What) const
{
	if (const UWorld* W = GetWorld())
		if (UWTCAudio* A = W->GetSubsystem<UWTCAudio>()) A->PlayCover(What, GetActorLocation());
}

FVector AWTCCover::FindPlace() const
{
	FVector At;
	return FindSpot(nullptr, FVector::ZeroVector, At) ? At : FVector::ZeroVector;
}

bool AWTCCover::FindSpot(const AActor* Body, const FVector& Feet, FVector& At) const
{
	struct FTry { FVector2D P; double Cost; };
	TArray<FTry, TInlineAllocator<360>> Tries;
	const FVector2D H(Home.X, Home.Y), Side = Body ? (FVector2D(Feet.X, Feet.Y) - H).GetSafeNormal() : FVector2D::ZeroVector;
	for (int32 Ax = 0; Ax < 2; ++Ax)
		for (const double S : { 1.0, -1.0 })
			for (const double Out : { 0.0, 0.5, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0 })       // farther out, where the first place is taken
				for (const double Slide : { 0.0, 0.5, -0.5, 1.0, -1.0, 2.0, -2.0, 3.0, -3.0, 4.0, -4.0 })   // and along
				{
					FVector2D D = FVector2D::ZeroVector; D[Ax] = S * (2.0 * Half[Ax] + MARGIN + Out * FT); D[1 - Ax] = Slide * FT;
					// the shortest carry first; the body's own side last
					const double Toward = FMath::Max(0.0, FVector2D::DotProduct(D.GetSafeNormal(), Side));
					Tries.Add({ H + D, D.Size() + FMath::Abs(Slide) * 0.5 * FT + Toward * 4.0 * FT });
				}
	Tries.Sort([](const FTry& A, const FTry& B) { return A.Cost < B.Cost; });
	for (const FTry& C : Tries)
	{
		float Z = 0.f;
		if (Fits(C.P, Body, Z)) { At = FVector(C.P.X, C.P.Y, Z + Half.Z + REST); return true; }
	}
	return false;
}

bool AWTCCover::Fits(const FVector2D& P, const AActor* Body, float& FloorZ) const
{
	const UWorld* W = GetWorld();
	if (!W) return false;
	const double Top = Home.Z + Half.Z;
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCCover), true, this);
	if (Body) Q.AddIgnoredActor(Body);
	// a floor under its middle, its corners and its edges' middles, all at one level near its own, and not another cover's plate
	double Lo = TNumericLimits<double>::Max(), Hi = TNumericLimits<double>::Lowest();
	for (int32 I = -1; I <= 1; ++I)
		for (int32 J = -1; J <= 1; ++J)
		{
			const FVector A(P.X + I * (Half.X - 1.0), P.Y + J * (Half.Y - 1.0), Top + LIFT);
			FHitResult F;
			if (!W->LineTraceSingleByChannel(F, A, FVector(A.X, A.Y, Top - REACH_Z), ECC_Visibility, Q) || F.bStartPenetrating) return false;
			if (F.ImpactPoint.Z > Top + REACH_Z || Cast<AWTCCover>(F.GetActor())) return false;
			Lo = FMath::Min(Lo, F.ImpactPoint.Z); Hi = FMath::Max(Hi, F.ImpactPoint.Z);
		}
	if (Hi - Lo > LEVEL) return false;
	// the way over: the plate carried across at its height meets nothing
	FHitResult S;
	const double Carry = Top + LIFT;
	if (W->SweepSingleByChannel(S, FVector(Home.X, Home.Y, Carry), FVector(P.X, P.Y, Carry), FQuat::Identity, ECC_WorldDynamic, FCollisionShape::MakeBox(FVector(Half.X, Half.Y, 4.0)), Q)) return false;
	// and the place itself, from the floor to that height, holds nothing: no post, curb or other cover, nor the body
	if (Body) { Q.ClearIgnoredSourceObjects(); Q.AddIgnoredActor(this); }
	const double B = Hi + 0.3, H = (Carry - B) / 2.0;
	if (W->OverlapBlockingTestByChannel(FVector(P.X, P.Y, B + H), FQuat::Identity, ECC_WorldDynamic, FCollisionShape::MakeBox(FVector(Half.X + 1.0, Half.Y + 1.0, H)), Q)) return false;
	FloorZ = static_cast<float>(Hi);
	return true;
}
