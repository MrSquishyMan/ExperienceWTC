#include "WTCField.h"

namespace { constexpr int32 WAYS[4][2] = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } }; }

double FWTCField::Uneven(double Px, double Py) { return 0.0021 * (FMath::Sin(Px * 0.9 + 1.7 * FMath::Sin(Py * 0.63)) * FMath::Cos(Py * 0.8 + 1.3 * FMath::Sin(Px * 0.47)) + 0.4 * FMath::Sin(Px * 2.3 + Py * 1.9) + 1.4); }

int32 FWTCField::At(int32 Ix, int32 Iy, double F)
{
	auto& L = By.FindOrAdd(Key(Ix, Iy)); for (const int32 N : L) if (FMath::Abs(Floor[N] - F) < 0.2)
	{
		if (F < Floor[N] - UNDER) { Floor[N] = F; Bed[N] = F + Uneven(X[N], Y[N]); for (int32 K = 0; K < 4; ++K) To[4 * N + K] = UNKNOWN; }      // (found from above on a flange or a plate: the floor under it is the floor)
		return N;
	}
	const int32 N = X.Num(); const double Px = (Ix + 0.5) * CELL, Py = (Iy + 0.5) * CELL; L.Add(N);
	auto Near = [&](const FVector& P, double R, double Up) { return FMath::Square(P.X - Px) + FMath::Square(P.Y - Py) < R * R && FMath::Abs(P.Z - F) < Up; };
	X.Add(Px); Y.Add(Py); Floor.Add(F); Bed.Add(F + Uneven(Px, Py)); D.Add(0.0); Inflow.Add(0.0); Sought.Add(0.0); Asked.Add(0.0); for (int32 K = 0; K < 4; ++K) To.Add(UNKNOWN);
	bDrain.Add(Drains.ContainsByPredicate([&](const FVector& P) { return Near(P, 0.55, 0.5); })); Sump.Add(Sumps.IndexOfByPredicate([&](const FWTCFieldSump& S) { return Near(S.At, 2.2, 1.5); })); auto& W = Doorway.AddDefaulted_GetRef(); for (int32 K = 0; K < Gates.Num(); ++K) if (Near(Gates[K].At, Gates[K].R, 1.5)) W.Add(K); Stood.Add(Stands(N));
	return N;
}

int32 FWTCField::Under(const FVector& P)
{
	const int32 Ix = Cell(P.X), Iy = Cell(P.Y); int32 B = -1;
	if (const auto* L = By.Find(Key(Ix, Iy))) for (const int32 N : *L) if (Floor[N] <= P.Z + 0.05 && P.Z - Floor[N] < 1.4 && (B < 0 || Floor[N] > Floor[B])) B = N;
	if (B >= 0) return B;
	const double F = Down(FVector((Ix + 0.5) * CELL, (Iy + 0.5) * CELL, P.Z + 0.05), DEEP); return F < 0.0 ? -1 : At(Ix, Iy, P.Z + 0.05 - F);
}

void FWTCField::Pour(const FVector& P, double Much) { const int32 N = Under(P); if (N < 0) return; Fed = T; Quiet = 0.0; D[N] += Much / (CELL * CELL); Wet.Add(N); }

double FWTCField::Mop(const FVector& P, double R, double MostOf)
{
	double Got = 0.0, Left = MostOf / (CELL * CELL);
	for (auto It = Wet.CreateIterator(); It && Left > 0.0; ++It) { const int32 N = *It; if (FMath::Square(X[N] - P.X) + FMath::Square(Y[N] - P.Y) >= R * R || FMath::Abs(Floor[N] - P.Z) >= 0.4) continue; const double G = FMath::Min(Left, D[N]); Got += G; Left -= G; D[N] -= G; if (D[N] <= 1.e-6) { D[N] = 0.0; It.RemoveCurrent(); } }
	if (Got > 0.0) Quiet = 0.0; return Got * CELL * CELL;
}

void FWTCField::Look(int32 N, int32 K)
{
	const FVector Dir(WAYS[K][0], WAYS[K][1], 0.0); FVector O(X[N], Y[N], Floor[N] + FMath::Max(OVER, D[N] + UNDER)); int32 Is = Way(O, Dir, CELL); ++Looks;
	// (v2.20.17: what stands off the floor holds no water, as F.E. 50's tie-down channels on their shims: where the way is barred, or goes up a step, the way close over the floor is tried; a door's leaf, shut, bars it whatever is under it)
	FVector Q = O + Dir * CELL; double F = Is ? -1.0 : Down(Q, DEEP);
	if (Is == 1 || (F >= 0.0 && Q.Z - F > Floor[N] + UNDER)) { const bool bOver = !Is; FVector Lo = O; Lo.Z = Floor[N] + UNDER; Is = Way(Lo, Dir, CELL); if (!Is) { Q.Z = Lo.Z; F = Down(Q, DEEP); } else if (bOver) Is = 0; }
	if (Is) { To[4 * N + K] = Is == 2 ? SHUT : WALL; return; }
	const int32 M = F < 0.0 ? VOIDED : At(Cell(Q.X), Cell(Q.Y), Q.Z - F); To[4 * N + K] = M;
}

int32 FWTCField::Beside(int32 N, int32 Dx, int32 Dy) const { if (const auto* L = By.Find(Key(Cell(X[N]) + Dx, Cell(Y[N]) + Dy))) for (const int32 M : *L) if (FMath::Abs(Floor[M] - Floor[N]) < 0.25 || (D[N] > 0.1 && D[M] > 0.0 && FMath::Abs(Floor[M] + D[M] - Floor[N] - D[N]) < 0.12)) return M; return -1; }
int32 FWTCField::Joined(int32 N, int32 Dx, int32 Dy) const { if (const int32 M = Beside(N, Dx, Dy); M >= 0) return M; if (const auto* L = By.Find(Key(Cell(X[N]) + Dx, Cell(Y[N]) + Dy))) for (const int32 M : *L) if (Beside(M, -Dx, -Dy) == N) return M; return -1; }
double FWTCField::DepthAt(const FVector& P) const { if (const auto* L = By.Find(Key(Cell(P.X), Cell(P.Y)))) for (const int32 N : *L) if (FMath::Abs(Floor[N] - P.Z) < 0.35) return D[N]; return 0.0; }
double FWTCField::Area(const FVector* P, double R) const { int32 A = 0; for (const int32 N : Wet) if (D[N] > FILM * 0.3 && (!P || (FMath::Square(X[N] - P->X) + FMath::Square(Y[N] - P->Y) < R * R && FMath::Abs(Floor[N] - P->Z) < 3.0))) ++A; return A * CELL * CELL; }
double FWTCField::Volume() const { double V = 0.0; for (const int32 N : Wet) V += D[N]; return V * CELL * CELL; }

bool FWTCField::Step(double Dt)
{
	if (Wet.IsEmpty()) { Falls.Reset(); Pumping.Reset(); Owed = 0.0; return false; }
	Owed = FMath::Min(Owed + Dt, 4.0 * DT); bool bMoved = false; Looks = 0;
	while (Owed >= DT) { Owed -= DT; if (Quiet > REST) { T += DT; if (++Idle < SLOW) continue; Idle = 0; T -= DT * SLOW; One(SLOW); } else One(1); bMoved = true; } return bMoved;
}

/** one step, or so many at once of water that lies still */
void FWTCField::One(int32 By_)
{
	T += DT * By_; Damp += DT * By_ * Haste; const double Dry = Damp > 1.0 ? FILM / DRY * Damp : 0.0; if (Dry > 0.0) Damp = 0.0; bool bStill = Pumping.IsEmpty(); const TArray<int32> W = Wet.Array(); for (auto& F : Falls) F.Value.Q *= 0.94;
	const int32 First = static_cast<int32>(FMath::Fmod(T * 9973.0, static_cast<double>(W.Num())));
	for (int32 J = 0; J < W.Num(); ++J)   // (from another place every time: only so many are looked at in a step, and all have their turn)
	{
		const int32 N = W[(J + First) % W.Num()];
		const double Dn = D[N]; if (Dn <= 0.0) continue;
		if (T - Asked[N] > ASK) { const bool bNone = Doorway[N].IsEmpty(); Asked[N] = T + (bNone ? 3.0 * ASK : 0.0); const double Now = Stands(N); const bool bDoor = Now != Stood[N]; Stood[N] = Now; for (int32 K = 0; K < 4; ++K) { const int32 M = To[4 * N + K]; if ((M == SHUT && (bDoor || bNone)) || (bDoor && (M >= 0 || M == VOIDED))) Look(N, K); } }   // (a leaf may have moved)
		if (Dn > OVER * 0.8 && FMath::Abs(Dn - Sought[N]) > 0.25 && Looks < Most) { Sought[N] = Dn; for (int32 K = 0; K < 4; ++K) if (To[4 * N + K] == WALL) Look(N, K); }      // (it stands higher: the way out may be over the wall of its hole)
		if (Dn <= FILM * 0.3) continue;
		const double S = Bed[N] + Dn; double All = 0.0, Q[4] = { 0.0, 0.0, 0.0, 0.0 };
		for (int32 K = 0; K < 4; ++K)
		{
			int32 M = To[4 * N + K]; if (M == UNKNOWN) { if (Dn < FILM * 0.8 || Looks >= Most) continue; Look(N, K); M = To[4 * N + K]; }
			if (M == WALL || M == UNKNOWN || M == SHUT) continue;
			const bool bFall = M == VOIDED || Falling(N, M); const double Drop = bFall ? 1.0 : Bed[N] - Bed[M], Over = Dn - FILM * (Drop > 0.012 ? 0.35 : 1.0); if (Over <= 0.0) continue;
			const double Head = bFall ? 1.0 : S - FMath::Max(Bed[M] + D[M], Bed[N]); if (Head <= 0.0) continue;
			Q[K] = FMath::Min(Over, bFall ? Over : Head * 0.2); All += Q[K];
		}
		if (All <= 0.0) continue;
		const double Can = FMath::Max(0.0, Dn - FILM * 0.35), F = All > Can ? Can / All : 1.0;
		for (int32 K = 0; K < 4; ++K)
		{
			if (Q[K] <= 0.0) continue;
			const double G = Q[K] * F; const int32 M = To[4 * N + K]; Inflow[N] -= G; if (M == VOIDED) continue;
			const bool bFalls = Falling(N, M); if (!bFalls) { Inflow[M] += G; Wet.Add(M); continue; }
			FWTCFieldFall& L = Falls.FindOrAdd(4 * N + K); const FVector Dir(WAYS[K][0], WAYS[K][1], 0.0); L.From = FVector(X[N], Y[N], Floor[N]) + Dir * (CELL * 0.55); L.To = FVector(X[M], Y[M], Floor[M]); L.Way = Dir; L.Q += G * CELL * CELL / DT * 0.06; if (!Caught || !Caught(L, G * CELL * CELL)) { Inflow[M] += G; Wet.Add(M); }
		}
	}
	TArray<TArray<int32>> Pit; TArray<double> Deep; Pit.SetNum(Sumps.Num()); Deep.Init(0.0, Sumps.Num());
	for (auto It = Wet.CreateIterator(); It; ++It)
	{
		const int32 N = *It; const double I = Inflow[N]; Inflow[N] = 0.0; D[N] += I; if (FMath::Abs(I) > 1.e-6) bStill = false; if (bDrain[N]) D[N] = FMath::Max(0.0, D[N] - DRAIN * DT / (CELL * CELL));
		if (const int32 U = Sump[N]; U >= 0) { Pit[U].Add(N); Deep[U] = FMath::Max(Deep[U], D[N]); }
		if (Dry > 0.0) { int32 Bare = 0; for (int32 K = 0; K < 4; ++K) { const int32 M = To[4 * N + K]; if (M < 0 || D[M] < FILM * 0.1) ++Bare; } D[N] -= Dry * (0.25 + 0.1875 * Bare); }
		if (D[N] <= 1.e-6) { D[N] = 0.0; It.RemoveCurrent(); }
	}
	Quiet = bStill && T - Fed > REST ? Quiet + DT * By_ : 0.0;
	for (int32 K = 0; K < Sumps.Num(); ++K)
	{
		const FWTCFieldSump& S = Sumps[K]; const bool bOn = Pumping.Contains(S.Unit) ? Deep[K] > FLOAT_OFF : Deep[K] > FLOAT_ON;
		if (bOn && Runs(S.Unit)) { Pumping.Add(S.Unit); const double Each = S.Gpm * GPM * DT / (CELL * CELL) / Pit[K].Num(); for (const int32 N : Pit[K]) D[N] = FMath::Max(0.0, D[N] - Each); } else Pumping.Remove(S.Unit);
	}
	for (auto It = Falls.CreateIterator(); It; ++It) if (It.Value().Q < 2.e-5) It.RemoveCurrent();
}
