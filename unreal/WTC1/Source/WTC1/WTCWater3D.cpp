// v2.21.11: the water in a basin while its faucet runs; the water in three dimensions where it comes down near the eyes (WTCFluid; the option "water3d"): how both are fed, drawn, and given over to the floors' field.
#include "WTCWater.h"

#include "WTCFluid.h"
#include "WTCPlant.h"
#include "WTCSettings.h"

#include "Async/Async.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/MaterialInterface.h"
#include "ProceduralMeshComponent.h"

namespace
{
	constexpr double FT = 30.48, CUFT = FT * FT * FT, GPM = FWTCField::GPM;
	// a basin: heights 3/4" apart, a foot about its strainer; how high over it they are looked for from; how it pools on a level bottom (so much deeper an inch nearer the drain); how deep one faucet's water stands there, how much that is (ASSUMED)
	constexpr int32 WIDE = 33; constexpr double STEP = 1.905, OVER = 14.5, LEAN = 0.1, DEEP = 1.35, RUNS = 2.5 * GPM;
	constexpr double SEEN = 32.0 * FT;   // from how near the water that comes down is a body
}

// ---- in a basin

int32 AWTCWater::BathOf(const FVector& Drain)
{
	const int32 K = Baths.IndexOfByPredicate([&](const FBath& B) { return FVector::DistSquared(B.Drain, Drain) < 4.0; }); if (K >= 0) return K;
	FBath& B = Baths.AddDefaulted_GetRef(); B.Drain = Drain; B.Bed.Init(static_cast<float>(OVER), WIDE * WIDE); B.High.Init(1.e6f, WIDE * WIDE); const int32 M = WIDE / 2;
	for (int32 Y = 0; Y < WIDE; ++Y) for (int32 X = 0; X < WIDE; ++X)
	{
		const FVector A = Drain + FVector((X - M) * STEP, (Y - M) * STEP, OVER); FHitResult H; if (Trace(A, A - FVector(0, 0, 40.0), true, H) && H.Distance > 0.1) B.Bed[Y * WIDE + X] = static_cast<float>(OVER - H.Distance);
	}
	// (where water from the strainer comes to as it rises: over the lowest way there; a little higher the farther, so that on a level bottom it pools round the drain)
	TArray<int32> Next; const int32 C = M * WIDE + M; B.High[C] = B.Bed[C]; Next.Add(C);
	while (Next.Num())
	{
		int32 Low = 0; for (int32 J = 1; J < Next.Num(); ++J) if (B.High[Next[J]] < B.High[Next[Low]]) Low = J; const int32 N = Next[Low]; Next.RemoveAtSwap(Low); const int32 X = N % WIDE, Y = N / WIDE;
		for (const auto& W : { FIntPoint(1, 0), FIntPoint(-1, 0), FIntPoint(0, 1), FIntPoint(0, -1) })
		{
			const int32 Xx = X + W.X, Yy = Y + W.Y; if (Xx < 0 || Yy < 0 || Xx >= WIDE || Yy >= WIDE) continue; const int32 O = Yy * WIDE + Xx; const float Own = B.Bed[O] + static_cast<float>(LEAN * STEP * FMath::Sqrt(static_cast<double>(FMath::Square(Xx - M) + FMath::Square(Yy - M)))), H = FMath::Max(B.High[N], Own);
			if (H < B.High[O] - 1.e-4f && H < OVER - 0.5) { B.High[O] = H; Next.AddUnique(O); }
		}
	}
	return Baths.Num() - 1;
}

void AWTCWater::RunBaths(float Dt, const TMap<int32, double>& In)
{
	const int32 M = WIDE / 2, Mid = M * WIDE + M;
	for (int32 K = 0; K < Baths.Num(); ++K)
	{
		FBath& B = Baths[K]; const double* Q = In.Find(K); if (Q) B.Much += *Q; UProceduralMeshComponent* P = B.Mesh.Get(); if (B.Much <= 0.0) { if (P && P->IsVisible()) P->SetVisibility(false); B.Up = 0.f; continue; }
		// how high so much stands: tried by halves
		double Lo = B.High[Mid], Hi = Lo + OVER; for (int32 J = 0; J < 16; ++J) { const double Z = (Lo + Hi) * 0.5; double V = 0.0; for (const float H : B.High) if (H < Z) V += Z - H; (V * STEP * STEP > B.Much * CUFT ? Hi : Lo) = Z; }
		const double Z = (Lo + Hi) * 0.5, Stands = Z - B.High[Mid]; B.Up = static_cast<float>(Z); B.Much = FMath::Max(0.0, B.Much - RUNS * Dt * (Stands / DEEP) - 2.e-6);      // (the strainer takes the more the deeper it stands over it)
		if (Stands < 0.03) { B.Much = 0.0; if (P) P->SetVisibility(false); B.Up = 0.f; continue; }
		if (P && P->IsVisible() && FMath::Abs(B.Shown - Z) < 0.02) continue; B.Shown = Z;
		TArray<FVector> V, N; TArray<FVector2D> U; TArray<FColor> Cl; TArray<FProcMeshTangent> T; TArray<int32> I; const int32 Of = WIDE * WIDE; V.Reserve(Of); N.Init(FVector::UpVector, Of); T.Init(FProcMeshTangent(1.f, 0.f, 0.f), Of);
		for (int32 J = 0; J < Of; ++J) { const double D = Z - B.High[J]; V.Add(B.Drain + FVector((J % WIDE - M) * STEP, (J / WIDE - M) * STEP, Z + 0.05)); U.Add(FVector2D(FMath::Clamp(D / 0.6, 0.0, 1.0), -0.001 - FMath::Max(0.0, Z - B.Bed[J]) / FT)); }      // (V below nothing: enamel, which water does not darken as it does concrete)
		if (!P)
		{
			P = NewObject<UProceduralMeshComponent>(this); P->SetMobility(EComponentMobility::Movable); P->SetCollisionEnabled(ECollisionEnabled::NoCollision); P->SetCastShadow(false); P->bVisibleInRayTracing = false; P->bAffectDynamicIndirectLighting = false; P->bAffectDistanceFieldLighting = false; P->SetupAttachment(RootComponent); P->RegisterComponent(); B.Mesh = P; Bowls.Add(P);
			for (int32 Y = 0; Y + 1 < WIDE; ++Y) for (int32 X = 0; X + 1 < WIDE; ++X) { const int32 A = Y * WIDE + X; if (FMath::Min(FMath::Min(B.High[A], B.High[A + 1]), FMath::Min(B.High[A + WIDE], B.High[A + WIDE + 1])) < OVER) I.Append({ A, A + WIDE, A + 1, A + 1, A + WIDE, A + WIDE + 1 }); }
			for (int32 J = 0; J < Wets.Num(); ++J) { P->CreateMeshSection(J, V, I, N, U, Cl, T, false); P->SetMaterial(J, Wets[J]); }
		}
		else { for (int32 J = 0; J < Wets.Num(); ++J) P->UpdateMeshSection(J, V, N, U, Cl, T); if (!P->IsVisible()) P->SetVisibility(true); }
	}
}

float AWTCWater::GetBath(FName Faucet) const
{
	const AWTCPlant* Plant = AWTCPlant::Of(GetWorld()); const FWTCVent* V = Plant ? Plant->Vents.FindByPredicate([&](const FWTCVent& Q) { return Q.Unit == Faucet; }) : nullptr; if (!V) return 0.f;
	const FBath* B = Baths.FindByPredicate([&](const FBath& Q) { return FVector::DistSquared(Q.Drain, V->Drain) < 4.0; }); return B && B->Much > 0.0 ? (B->Up - B->High[WIDE * WIDE / 2]) / 2.54f : 0.f;
}

// ---- in three dimensions

int32 AWTCWater::CountParcels() const { return Fluid && FluidGround >= 0 ? Fluid->Num() : 0; }
bool AWTCWater::FluidHas(const FVector& To) const { return Fluid && FluidGround >= FWTCFluid::SIDE * FWTCFluid::SIDE && FMath::Abs(To.X - FluidAt.X) < FWTCFluid::HALF - 12.0 && FMath::Abs(To.Y - FluidAt.Y) < FWTCFluid::HALF - 12.0 && To.Z - FluidAt.Z < FWTCFluid::TOP && To.Z - FluidAt.Z > -200.0; }

void AWTCWater::EndPlay(const EEndPlayReason::Type Why) { if (FluidRun.IsValid()) FluidRun.Wait(); delete Fluid; Fluid = nullptr; Super::EndPlay(Why); }

/** everything of it given to the still water, nothing shown */
void AWTCWater::FluidStop()
{
	if (!Fluid || FluidGround < 0) return; Fluid->Settle(); for (const FWTCFluid::FRest& R : Fluid->Gone) if (FluidBath >= 0) Baths[FluidBath].Much += R.Volume / CUFT; else Field.Pour((FluidAt + FVector(R.At) + FVector(0, 0, 4.0)) / FT, R.Volume / CUFT);
	Fluid->Gone.Reset(); FluidOwed.Reset(); FluidGround = -1; FluidBath = -1; if (Blob) Blob->SetVisibility(false);
}

void AWTCWater::RunFluid(float Dt, TArray<FSource>& Sources)
{
	constexpr int32 SIDE = FWTCFluid::SIDE, ALL = SIDE * SIDE; if (FluidRun.IsValid()) { FluidRun.Wait(); FluidRun.Reset(); }
	const bool bWant = UWTCSettings::Read().bWater3D; if (!bWant) { if (Fluid) FluidStop(); return; }
	if (!Fluid) Fluid = new FWTCFluid(); for (auto& C : Caught) Sources.Add(C.Value);
	// what came to rest in the last step; its surface
	if (FluidGround >= ALL)
	{
		for (const FWTCFluid::FRest& R : Fluid->Gone) if (FluidBath >= 0) Baths[FluidBath].Much += R.Volume / CUFT; else Field.Pour((FluidAt + FVector(R.At) + FVector(0, 0, 4.0)) / FT, R.Volume / CUFT);
		Fluid->Gone.Reset();
		if (bSkinned)
		{
			bSkinned = false; if (!Blob) { Blob = NewObject<UProceduralMeshComponent>(this); Blob->SetMobility(EComponentMobility::Movable); Blob->SetCollisionEnabled(ECollisionEnabled::NoCollision); Blob->SetCastShadow(false); Blob->bVisibleInRayTracing = false; Blob->bAffectDynamicIndirectLighting = false; Blob->bAffectDistanceFieldLighting = false; Blob->SetupAttachment(RootComponent); Blob->SetUsingAbsoluteLocation(true); Blob->RegisterComponent(); }
			if (Fluid->I.IsEmpty()) Blob->SetVisibility(false);
			else { Blob->SetWorldLocation(FluidAt); static const TArray<FVector2D> U; static const TArray<FColor> C; static const TArray<FProcMeshTangent> T; Blob->CreateMeshSection(0, Fluid->V, Fluid->I, Fluid->N, U, C, T, false); if (!Blob->GetMaterial(0)) if (UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Lamps/M_Water.M_Water"))) Blob->SetMaterial(0, M); Blob->SetVisibility(true); }
		}
	}
	// where: the strongest and nearest of what comes down; the box stays while anything comes down in it or still moves
	const APlayerController* Pc = GetWorld()->GetFirstPlayerController(); FVector E(0); FRotator Er; if (Pc) Pc->GetPlayerViewPoint(E, Er);
	const FSource* Best = nullptr; double Of = 0.0; auto Try = [&](const FVector& To, double Rate) { const double D = FVector::Dist(To, E); return D > SEEN || Rate < 1.e-4 ? 0.0 : FMath::Sqrt(Rate) / (2.0 * FT + D); };
	TArray<FSource> Falls; for (const auto& F : Field.Falls) { FSource S; S.From = F.Value.From * FT; S.To = F.Value.To * FT; S.Way = F.Value.Way * (0.55 * FT); S.Rate = F.Value.Q; Falls.Add(S); }
	for (const TArray<FSource>* L : { &Sources, &Falls }) for (const FSource& S : *L) if (const double W = Try(S.To, S.Rate); W > Of) { Of = W; Best = &S; }
	const bool bBusy = FluidGround >= 0 && FVector::Dist(FluidAt, E) < SEEN * 1.25 && (Sources.ContainsByPredicate([this](const FSource& S) { return FluidHas(S.To); }) || Caught.Num() || FluidGround < ALL);
	FluidIdle = bBusy ? 0.f : FluidIdle + Dt;
	if (FluidGround >= 0 && FluidIdle > (Best && !FluidHas(Best->To) ? 0.6f : 6.f)) FluidStop();
	if (FluidGround < 0) { if (!Best) return; FluidAt = Best->To; FluidBath = Best->Bath; if (FluidBath >= 0) FluidAt = Baths[FluidBath].Drain; FluidGround = 0; FluidIdle = 0.f; FluidUp = FluidBath >= 0 ? OVER : Best->Tap.IsNone() ? FWTCFluid::TOP : FMath::Clamp(Best->From.Z - FluidAt.Z - 1.0, 10.0, static_cast<double>(FWTCFluid::TOP));      // (from under the bibb, or it would be the floor itself)
		Fluid->Begin(static_cast<float>(FMath::Max(Best->Rate, Best->Tap.IsNone() ? 10.0 * GPM : 0.0) * CUFT)); Fluid->Drain = FluidBath >= 0 ? 2.6f : 0.f; }
	// the floor of the box, some hundreds of lines a picture
	for (int32 N = 0; N < 420 && FluidGround < ALL; ++N, ++FluidGround)
	{
		const double Up = FluidUp; const FVector A = FluidAt + FVector((FluidGround % SIDE) * FWTCFluid::GRID - FWTCFluid::HALF, (FluidGround / SIDE) * FWTCFluid::GRID - FWTCFluid::HALF, Up); FHitResult H;
		Fluid->Ground[FluidGround] = Trace(A, A - FVector(0, 0, Up + 230.0), true, H) && H.Distance > 0.1 ? static_cast<float>(Up - H.Distance) : static_cast<float>(H.Distance <= 0.1 && H.bBlockingHit ? Up : -230.0);
	}
	if (FluidGround < ALL) return;
	// the still water's surface under it
	Fluid->Level.Init(-1.e6f, ALL);
	if (FluidBath >= 0) { const FBath& B = Baths[FluidBath]; if (B.Much > 0.0) for (int32 K = 0; K < ALL; ++K) { const double X = ((K % SIDE) * FWTCFluid::GRID - FWTCFluid::HALF) / STEP + WIDE / 2, Y = ((K / SIDE) * FWTCFluid::GRID - FWTCFluid::HALF) / STEP + WIDE / 2; const int32 Xi = FMath::RoundToInt32(X), Yi = FMath::RoundToInt32(Y); if (Xi >= 0 && Yi >= 0 && Xi < WIDE && Yi < WIDE && B.High[Yi * WIDE + Xi] < B.Up) Fluid->Level[K] = B.Up; } }
	else for (const int32 N : Field.Wet)
	{
		const double Dn = Field.D[N]; if (Dn < 3.0 * FWTCField::FILM) continue; const FVector C = FVector(Field.X[N], Field.Y[N], Field.Floor[N]) * FT - FluidAt; const double R = FWTCField::CELL * FT * 0.5; if (FMath::Abs(C.X) > FWTCFluid::HALF + R || FMath::Abs(C.Y) > FWTCFluid::HALF + R || C.Z > FWTCFluid::TOP || C.Z < -260.0) continue;
		auto Of2 = [](double V) { return FMath::Clamp(FMath::CeilToInt32((V + FWTCFluid::HALF) / FWTCFluid::GRID), 0, SIDE); };
		for (int32 Y = Of2(C.Y - R); Y < Of2(C.Y + R); ++Y) for (int32 X = Of2(C.X - R); X < Of2(C.X + R); ++X) if (FMath::Abs(Fluid->Ground[Y * SIDE + X] - C.Z) < 10.0) Fluid->Level[Y * SIDE + X] = static_cast<float>(C.Z + Dn * FT);
	}
	// what comes down since the last picture, in parcels: a stream as wide as its faucet, a sheet as wide as the half foot of edge it leaves
	for (const FSource& S : Sources)
	{
		if (!FluidHas(S.To)) continue; const bool bTap = !S.Tap.IsNone(); double& Owed = FluidOwed.FindOrAdd(bTap ? GetTypeHash(S.Tap) : GetTypeHash(FIntVector(FMath::RoundToInt32(S.From.X), FMath::RoundToInt32(S.From.Y), FMath::RoundToInt32(S.From.Z)))); Owed += S.Much * CUFT / Fluid->Volume;
		const double Top = FMath::Min(S.From.Z - FluidAt.Z, static_cast<double>(FWTCFluid::TOP) - 4.0), Fell = FMath::Max(0.0, S.From.Z - FluidAt.Z - Top), Down = FMath::Min(560.0, FMath::Sqrt(2.0 * 981.0 * Fell)), Took = FMath::Sqrt(2.0 * Fell / 981.0); const FVector Side = bTap ? FVector::ZeroVector : FVector(-S.Way.Y, S.Way.X, 0.0).GetSafeNormal() * (0.24 * FT); const double Broad = FMath::Sqrt(S.Rate * CUFT / (UE_DOUBLE_PI * FMath::Max(60.0, S.Way.Size())));
		for (; Owed >= 1.0; Owed -= 1.0)
		{
			// (a sheet's over three pictures' length, else each picture's lie in a band; a stream's within its own breadth)
			const double T = (bTap ? Rnd.FRand() : Rnd.FRand() + Rnd.FRand() + Rnd.FRand()) * Dt, Turn = UE_DOUBLE_TWO_PI * Rnd.FRand(), Off = bTap ? Broad * FMath::Sqrt(static_cast<double>(Rnd.FRand())) : 0.5; FVector W = S.Way + (bTap ? FVector(Rnd.FRandRange(-2.f, 2.f), Rnd.FRandRange(-2.f, 2.f), 0.0) : FVector(Rnd.FRandRange(-4.f, 4.f), Rnd.FRandRange(-4.f, 4.f), 0.0)); W.Z -= Down; FVector At = S.From - FluidAt; At.Z = Top; At += FVector(S.Way.X, S.Way.Y, 0.0) * Took + Side * Rnd.FRandRange(-1.f, 1.f) + W * T + FVector(Off * FMath::Cos(Turn), Off * FMath::Sin(Turn), 0.0); W.Z -= 981.0 * T;
			if (FMath::Abs(At.X) < FWTCFluid::HALF - 3.0 && FMath::Abs(At.Y) < FWTCFluid::HALF - 3.0) Fluid->Come.Add({ FVector3f(At), FVector3f(W) });
		}
	}
	const bool bSkin = (SinceSkin += Dt) > 1.f / 45.f; if (bSkin) SinceSkin = 0.f; bSkinned = bSkin; FWTCFluid* F = Fluid;
	FluidRun = Async(EAsyncExecution::TaskGraph, [F, Dt, bSkin] { F->Step(Dt); if (bSkin) F->Skin(); });
}
