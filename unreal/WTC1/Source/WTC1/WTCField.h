// v2.20.16: the water on the floors, one body of it for the whole building: src/world/water.ts line by line (a change there is made here; how it goes is told there).  Feet, seconds, cubic feet; Unreal's axes.
#pragma once

#include "CoreMinimal.h"

struct FWTCFieldGate { FVector At; double R; };
struct FWTCFieldSump { FName Unit; FVector At; double Gpm; };
struct FWTCFieldFall { FVector From, To, Way; double Q = 0.0; };

class FWTCField
{
public:
	static constexpr double CELL = 0.5, FILM = 0.0052, OVER = 0.3, UNDER = 0.02, GPM = 1.0 / 448.83;
	/** the way from one place to beside it: 0 clear, 1 something stands there, 2 a shut door does; how far under a point the floor is (below 0: none) */
	TFunction<int32(const FVector& O, const FVector& D, double Reach)> Way;
	TFunction<double(const FVector& O, double Reach)> Down;
	TFunction<bool(FName)> Runs;
	/** how far open a doorway's door is now: what is beside a place there is looked at again only when that has changed */
	TFunction<double(int32)> Opened;
	/** v2.21.11, the game's alone: so much (cu ft) goes over an edge: true: it is taken from here on by what moves in three dimensions (WTCFluid) */
	TFunction<bool(const struct FWTCFieldFall&, double)> Caught;
	TArray<FVector> Drains; TArray<FWTCFieldSump> Sumps; TArray<FWTCFieldGate> Gates;
	int32 Most = 60;
	/** how much faster than it should it dries: for the tests */
	double Haste = 1.0;

	TArray<double> X, Y, Floor, Bed, D;
	TSet<int32> Wet;
	TMap<int32, FWTCFieldFall> Falls;
	TSet<FName> Pumping;

	int32 Under(const FVector& P);
	void Pour(const FVector& P, double Much);
	/** a mop: takes what lies within R of a point, no more than MostOf (cu ft); how much it was */
	double Mop(const FVector& P, double R, double MostOf = 1.e9);
	int32 Beside(int32 N, int32 Dx, int32 Dy) const;
	/** v2.21.11, for the picture: ... or one it lies beside: a film at the brim of a full hole and the hole share their squares, else each draws its own and the floor is dark twice */
	int32 Joined(int32 N, int32 Dx, int32 Dy) const;
	double DepthAt(const FVector& P) const;
	double Area(const FVector* P = nullptr, double R = 1.e9) const;
	double Volume() const;
	bool Step(double Dt);

private:
	static constexpr double DT = 1.0 / 30.0, LEDGE = 0.9, DEEP = 70.0, DRY = 1200.0, REST = 3.0, ASK = 0.5, FLOAT_ON = 0.1, FLOAT_OFF = 0.03, DRAIN = 60.0 * GPM;
	static constexpr int32 SLOW = 15, WALL = -1, UNKNOWN = -2, VOIDED = -3, SHUT = -4;
	TArray<double> Asked, Inflow, Sought; TArray<int32> To, Sump; TArray<bool> bDrain; TArray<TArray<int32, TInlineAllocator<2>>> Doorway; TArray<double> Stood;
	double Stands(int32 N) const { double S = 0.0; for (const int32 K : Doorway[N]) S = S * 7.0 + Opened(K); return S; }
	TMap<uint32, TArray<int32, TInlineAllocator<2>>> By;
	double Owed = 0.0, T = 0.0, Fed = 0.0, Quiet = 0.0, Damp = 0.0; int32 Looks = 0, Idle = 0;
	static uint32 Key(int32 Ix, int32 Iy) { return static_cast<uint32>(Ix + 32768) * 65536u + static_cast<uint32>(Iy + 32768); }
	static int32 Cell(double V) { return FMath::FloorToInt32(V / CELL); }
	static double Uneven(double Px, double Py);
	int32 At(int32 Ix, int32 Iy, double F);
	void Look(int32 N, int32 K);
	/** it falls from one to the other: a drop, and what is below stands lower than the edge */
	bool Falling(int32 N, int32 M) const { return Floor[N] - Floor[M] > LEDGE && Bed[M] + D[M] < Bed[N] - 0.03; }
	void One(int32 By);
};
