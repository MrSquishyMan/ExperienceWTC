#include "WTCFluid.h"

#include "Async/ParallelFor.h"

namespace
{
	constexpr float STEP = 1.f / 120.f, FAST = 620.f, EDGE = 0.62f;   // (EDGE: where its surface is, of how strongly the parcels are felt)
}

void FWTCFluid::Begin(float Rate)
{
	Room = FMath::Clamp(FMath::Pow(Rate * 1.3f / 4500.f, 1.f / 3.f), 0.65f, 1.8f); Feel = Room * 2.2f; Volume = Room * Room * Room; H2 = Feel * Feel; Pl = 315.f / (64.f * UE_PI * FMath::Pow(Feel, 9.f)); Sp = -45.f / (UE_PI * FMath::Pow(Feel, 6.f)); Dense = 0.f;
	P.Reset(); W.Reset(); L.Reset(); Calm.Reset(); Age.Reset(); Come.Reset(); Gone.Reset(); V.Reset(); N.Reset(); I.Reset(); Owed = 0.f; Ground.Init(NAN, SIDE * SIDE); Level.Init(-1.e6f, SIDE * SIDE);
	for (int32 X = -3; X <= 3; ++X) for (int32 Y = -3; Y <= 3; ++Y) for (int32 Z = -3; Z <= 3; ++Z) Dense += Poly(Room * Room * (X * X + Y * Y + Z * Z));      // (how thick it stands at rest)
}

/** the floor under a point, or the still water's surface on it */
float FWTCFluid::Under(float X, float Y, bool* bWet) const
{
	const int32 A = FMath::Clamp(FMath::RoundToInt32((X + HALF) / GRID), 0, SIDE - 1), B = FMath::Clamp(FMath::RoundToInt32((Y + HALF) / GRID), 0, SIDE - 1), K = B * SIDE + A;
	const float G = FMath::IsNaN(Ground[K]) ? 0.f : Ground[K]; if (bWet) *bWet = Level[K] > G; return FMath::Max(G, Level[K]);
}

/** a parcel does not go into the floor nor through a side of a hole: a little way into it, it is set on it; farther, it is beside something that stands up, and stays before it */
void FWTCFluid::Hold(FVector3f& To, const FVector3f& From) const
{
	const float Off = Room * 0.5f; float G = Under(To.X, To.Y) + Off; if (To.Z >= G) return;
	if (G - To.Z < Room * 1.6f || Under(From.X, From.Y) + Off > From.Z + Room) { To.Z = G; return; }
	const FVector3f X(To.X, From.Y, To.Z), Y(From.X, To.Y, To.Z); const bool bX = X.Z >= Under(X.X, X.Y) + Off - Room, bY = Y.Z >= Under(Y.X, Y.Y) + Off - Room;
	if (bX) To = X; else if (bY) To = Y; else { To.X = From.X; To.Y = From.Y; }
	G = Under(To.X, To.Y) + Off; To.Z = FMath::Max(To.Z, G);
}

void FWTCFluid::Leave(int32 K) { Gone.Add({ P[K], Volume }); P.RemoveAtSwap(K, EAllowShrinking::No); W.RemoveAtSwap(K, EAllowShrinking::No); Calm.RemoveAtSwap(K, EAllowShrinking::No); Age.RemoveAtSwap(K, EAllowShrinking::No); }
void FWTCFluid::Settle() { for (int32 K = P.Num() - 1; K >= 0; --K) Leave(K); V.Reset(); N.Reset(); I.Reset(); }

/** every parcel into its cube of the room (Feel a side), the cubes one after another */
void FWTCFluid::Sort()
{
	FVector3f Hi(-1.e6f); Lo = FVector3f(1.e6f); for (const FVector3f& X : Q) { Lo = Lo.ComponentMin(X); Hi = Hi.ComponentMax(X); } Lo -= FVector3f(0.1f);
	Dim = FIntVector(1 + static_cast<int32>((Hi.X - Lo.X) / Feel), 1 + static_cast<int32>((Hi.Y - Lo.Y) / Feel), 1 + static_cast<int32>((Hi.Z - Lo.Z) / Feel)); const int32 M = Q.Num();
	First.Init(0, Dim.X * Dim.Y * Dim.Z + 1); Cell.SetNumUninitialized(M); Order.SetNumUninitialized(M);
	for (int32 K = 0; K < M; ++K) { const FVector3f R = (Q[K] - Lo) / Feel; Cell[K] = (static_cast<int32>(R.Z) * Dim.Y + static_cast<int32>(R.Y)) * Dim.X + static_cast<int32>(R.X); ++First[Cell[K] + 1]; }
	for (int32 K = 1; K < First.Num(); ++K) First[K] += First[K - 1]; TArray<int32> At(First); for (int32 K = 0; K < M; ++K) Order[At[Cell[K]]++] = K;
}

template <typename TDo> void FWTCFluid::Near(int32 K, TDo&& Do) const
{
	const int32 C = Cell[K], X = C % Dim.X, Y = C / Dim.X % Dim.Y, Z = C / (Dim.X * Dim.Y);
	for (int32 Zz = FMath::Max(0, Z - 1); Zz <= FMath::Min(Dim.Z - 1, Z + 1); ++Zz) for (int32 Yy = FMath::Max(0, Y - 1); Yy <= FMath::Min(Dim.Y - 1, Y + 1); ++Yy)
	{
		const int32 Row = (Zz * Dim.Y + Yy) * Dim.X, A = First[Row + FMath::Max(0, X - 1)], B = First[Row + FMath::Min(Dim.X - 1, X + 1) + 1];
		for (int32 J = A; J < B; ++J) if (const int32 O = Order[J]; O != K) { const FVector3f R = Q[K] - Q[O]; if (const float R2 = R.SizeSquared(); R2 < H2) Do(O, R, R2); }
	}
}

void FWTCFluid::One(float Dt)
{
	const int32 M = P.Num(); if (!M) return; Q.SetNumUninitialized(M); D.SetNumUninitialized(M); L.SetNumUninitialized(M);
	for (int32 K = 0; K < M; ++K) { W[K].Z -= 981.f * Dt; Q[K] = P[K] + W[K] * Dt; Hold(Q[K], P[K]); }
	Sort(); constexpr int32 MANY = 256;
	for (int32 Turn = 0; Turn < 3; ++Turn)
	{
		// how much too thick it stands about each, and what would mend it; then each is moved so
		ParallelFor(TEXT("WTCFluidA"), M, MANY, [&](int32 K)
		{
			float R = Poly(0.f), Sum = 0.f; FVector3f G(0.f); Near(K, [&](int32, const FVector3f& X, float R2) { R += Poly(R2); const float S = FMath::Sqrt(R2) + 1.e-4f; const FVector3f Gk = X * (Sp * FMath::Square(Feel - S) / (S * Dense)); G += Gk; Sum += Gk.SizeSquared(); });
			const float C = R / Dense - 1.f; L[K] = -FMath::Max(C, 0.f) / (Sum + G.SizeSquared() + 0.012f);
		});
		ParallelFor(TEXT("WTCFluidB"), M, MANY, [&](int32 K)
		{
			FVector3f X(0.f); Near(K, [&](int32 O, const FVector3f& R, float R2) { const float S = FMath::Sqrt(R2) + 1.e-4f, T = Poly(R2) / Poly(0.04f * H2); X += R * ((L[K] + L[O] - 0.004f * T * T * T * T) * Sp * FMath::Square(Feel - S) / (S * Dense)); });
			D[K] = X.GetClampedToMaxSize(Room * 0.35f);
		});
		for (int32 K = 0; K < M; ++K) { Q[K] += D[K]; Hold(Q[K], P[K]); }
	}
	for (int32 K = 0; K < M; ++K) W[K] = ((Q[K] - P[K]) / Dt).GetClampedToMaxSize(FAST);
	// (neighbours take some of each other's way along)
	ParallelFor(TEXT("WTCFluidC"), M, MANY, [&](int32 K) { FVector3f X(0.f); Near(K, [&](int32 O, const FVector3f&, float R2) { X += (W[O] - W[K]) * (Poly(R2) / Dense); }); D[K] = X * 0.09f; });
	for (int32 K = 0; K < M; ++K)
	{
		W[K] += D[K]; bool bWet = false; const float G = Under(Q[K].X, Q[K].Y, &bWet) + Room * 0.5f; const bool bOn = Q[K].Z < G + 0.15f; if (bOn) { const float Rub = bWet ? 0.992f : 0.975f; W[K].X *= Rub; W[K].Y *= Rub; }
		Calm[K] = Q[K].Z < G + 1.7f * Room && W[K].SizeSquared() < (bWet ? 34.f * 34.f : 16.f * 16.f) ? Calm[K] + Dt : FMath::Max(0.f, Calm[K] - 2.f * Dt); Age[K] += Dt; P[K] = Q[K];
	}
	// what lies still goes to the still water; so does what runs out of the box, and, when there are too many, the oldest that are low down
	int32 Over = P.Num() - MOST; for (int32 K = P.Num() - 1; K >= 0; --K)
	{
		const bool bOut = FMath::Abs(P[K].X) > HALF - 2.f || FMath::Abs(P[K].Y) > HALF - 2.f, bCrowd = Over > 0 && Age[K] > 1.2f && P[K].Z < Under(P[K].X, P[K].Y) + 3.f * Room;
		const bool bDown = Drain > 0.f && P[K].X * P[K].X + P[K].Y * P[K].Y < Drain * Drain && P[K].Z < Under(P[K].X, P[K].Y) + 2.f * Room; if (bOut || bDown || bCrowd || Calm[K] > 0.55f || Age[K] > 14.f) { Leave(K); --Over; }
	}
}

void FWTCFluid::Step(float Dt)
{
	for (const FDrop& C : Come) if (P.Num() < MOST + 600) { P.Add(C.At); W.Add(C.Way); Calm.Add(0.f); Age.Add(0.f); } else Gone.Add({ C.At, Volume });
	Come.Reset(); Owed = FMath::Min(Owed + Dt, 3.5f * STEP); for (; Owed >= STEP; Owed -= STEP) One(STEP);
}

/** the surface where the parcels are felt so strongly: found in cubes SKIN a side about them only, one point in each cube it goes through (surface nets), its slope from how the feeling falls off */
void FWTCFluid::Skin()
{
	V.Reset(); N.Reset(); I.Reset(); if (!P.Num()) return; float SKIN = Room * 1.2f; const float FAT = Room * 2.5f;
	FVector3f A(1.e6f), B(-1.e6f); for (const FVector3f& X : P) { A = A.ComponentMin(X); B = B.ComponentMax(X); } for (FVector3f E = B - A; (E.X + 9.f * SKIN) * (E.Y + 9.f * SKIN) * (E.Z + 9.f * SKIN) > 7.e6f * SKIN * SKIN * SKIN;) SKIN *= 1.2f; A -= FVector3f(FAT + 2.f * SKIN); B += FVector3f(FAT + 2.f * SKIN);
	const FIntVector S(2 + static_cast<int32>((B.X - A.X) / SKIN), 2 + static_cast<int32>((B.Y - A.Y) / SKIN), 2 + static_cast<int32>((B.Z - A.Z) / SKIN)); const int32 Dy = S.X, Dz = S.X * S.Y;
	// (the room of it kept from one time to the next, all nothing but where it was used, which is put back at the end: a splash across the box does not make it coarse)
	if (F.Num() < Dz * S.Z) { F.Init(0.f, Dz * S.Z); Is.Init(-1, Dz * S.Z); } Seen.Reset(); Asked.Reset();
	const int32 R = FMath::CeilToInt32(FAT / SKIN);
	for (int32 K = 0; K < P.Num(); ++K)
	{
		const FVector3f X = (P[K] - A) / SKIN; const int32 Cx = static_cast<int32>(X.X), Cy = static_cast<int32>(X.Y), Cz = static_cast<int32>(X.Z);
		for (int32 Z = Cz - R + 1; Z <= Cz + R; ++Z) for (int32 Y = Cy - R + 1; Y <= Cy + R; ++Y) for (int32 Xx = Cx - R + 1; Xx <= Cx + R; ++Xx)
		{
			const float R2 = (FMath::Square(Xx - X.X) + FMath::Square(Y - X.Y) + FMath::Square(Z - X.Z)) * SKIN * SKIN / (FAT * FAT); if (R2 >= 1.f) continue;
			const int32 C = Z * Dz + Y * Dy + Xx; if (F[C] == 0.f) Seen.Add(C); F[C] += FMath::Cube(1.f - R2);
		}
	}
	auto Slope = [&](int32 C) { return FVector3f(F[C + 1] - F[C - 1], F[C + Dy] - F[C - Dy], F[C + Dz] - F[C - Dz]); };
	auto Point = [&](int32 C) -> int32      // (the point of the cube whose lowest corner is C; -1: the surface does not go through it)
	{
		if (Is[C] != -1) return Is[C]; Asked.Add(C); const int32 K[8] = { C, C + 1, C + Dy, C + Dy + 1, C + Dz, C + Dz + 1, C + Dz + Dy, C + Dz + Dy + 1 }; static const int32 E[12][2] = { {0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7} };
		FVector3f Sum(0.f), G(0.f); int32 M = 0; for (const auto& Ed : E) { const float U = F[K[Ed[0]]] - EDGE, W0 = F[K[Ed[1]]] - EDGE; if ((U > 0.f) == (W0 > 0.f)) continue; const float T = U / (U - W0); auto C3 = [](int32 J) { return FVector3f(J & 1, (J >> 1) & 1, (J >> 2) & 1); }; Sum += FMath::Lerp(C3(Ed[0]), C3(Ed[1]), T); G += FMath::Lerp(Slope(K[Ed[0]]), Slope(K[Ed[1]]), T); ++M; }
		if (!M) return Is[C] = -2; const FVector3f X = (FVector3f(C % Dy, C / Dy % S.Y, C / Dz) + Sum / M) * SKIN + A; Is[C] = V.Add(FVector(X)); N.Add(FVector(-G.GetSafeNormal())); return Is[C];
	};
	auto Face = [&](int32 a, int32 b, int32 c, int32 d, bool bTurn) { const int32 Pa = Point(a), Pb = Point(b), Pc = Point(c), Pd = Point(d); if (Pa < 0 || Pb < 0 || Pc < 0 || Pd < 0) return; if (bTurn) I.Append({ Pa, Pc, Pb, Pa, Pd, Pc }); else I.Append({ Pa, Pb, Pc, Pa, Pc, Pd }); };
	for (const int32 C : Seen)
	{
		const bool bIn = F[C] > EDGE;
		// (each edge from here on, and the one that comes to here from a place nothing is felt at)
		for (int32 Ax = 0; Ax < 3; ++Ax)
		{
			const int32 U = Ax == 0 ? 1 : Ax == 1 ? Dy : Dz, S1 = Ax == 0 ? Dy : Ax == 1 ? Dz : 1, S2 = Ax == 0 ? Dz : Ax == 1 ? 1 : Dy;
			if ((F[C + U] > EDGE) != bIn) Face(C, C - S1, C - S1 - S2, C - S2, bIn);
			if (F[C - U] == 0.f && bIn) Face(C - U, C - U - S1, C - U - S1 - S2, C - U - S2, false);
		}
	}
	for (const int32 C : Seen) F[C] = 0.f; for (const int32 C : Asked) Is[C] = -1;
}
