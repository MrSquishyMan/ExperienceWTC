// v2.21.11 (the user: "real liquid physics"; "go ahead and do the 3d fluid, but have the other option also developed so we can either implement a toggle OR just throw 3d out entirely"): water as a body in three dimensions, about the
// place where it comes down: some thousands of small parcels that keep their distance from one another (position based fluids, Macklin and Mueller 2013), so that a stream strikes, throws up a rim, runs along a wall, sloshes in a hole.
//   Only what moves is this: a box five feet square where a stream comes down near the eyes.  What has come to rest there goes over to the field (WTCField: the floors' water, that the other version is all of), whose surface is the
//   floor of what moves: so the hole fills, then the shaft, whichever version is on, and never more than MOST parcels are reckoned.
//   The floor of the box: heights 1" apart, found once by lines down.  Everything is reckoned off the game's thread, a picture behind; centimetres, seconds, about the box's middle on the floor.
//   To take it out: this file, WTCFluid.cpp, AWTCWater::Fluid* and the option "water3d".
#pragma once

#include "CoreMinimal.h"

class FWTCFluid
{
public:
	/** the box: half its breadth, how high over the floor; the floor's heights: how far apart, how many a side; the most parcels */
	static constexpr float HALF = 76.2f, TOP = 95.f, GRID = 2.54f;
	static constexpr int32 SIDE = 61, MOST = 9000;

	struct FDrop { FVector3f At, Way; };
	struct FRest { FVector3f At; float Volume; };

	/** a parcel's room (1/4" where a faucet runs, 3/4" under a flood: by how much comes), how far it feels the others, what it holds */
	float Room = 1.6f, Feel = 3.5f, Volume = 4.1f;
	/** in a basin: its strainer's half breadth, in the middle of the box (0: none): what comes to it is gone down */
	float Drain = 0.f;

	/** a new place, so much coming there (cu cm a second): everything forgotten; the heights are given one by one (NAN: not asked yet) */
	void Begin(float Rate);
	TArray<float> Ground;
	/** the still water's surface over each of the heights (below the floor: none) */
	TArray<float> Level;

	/** given for the next step; taken after it */
	TArray<FDrop> Come;
	TArray<FRest> Gone;
	/** its surface as triangles */
	TArray<FVector> V, N; TArray<int32> I;

	/** so much time on (off the game's thread) */
	void Step(float Dt);
	/** its surface made anew */
	void Skin();
	/** all of it to rest at once */
	void Settle();
	int32 Num() const { return P.Num(); }

private:
	TArray<FVector3f> P, W, Q, D; TArray<float> L, Calm, Age; TArray<int32> Cell, First, Order; float Owed = 0.f, Dense = 0.f, H2 = 0.f, Pl = 0.f, Sp = 0.f; FRandomStream Rnd{ 61 };
	TArray<float> F; TArray<int32> Is, Seen, Asked;      // (Skin's)
	FVector3f Lo; FIntVector Dim;
	float Poly(float R2) const { const float X = H2 - R2; return R2 < H2 ? Pl * X * X * X : 0.f; }
	float Under(float X, float Y, bool* bWet = nullptr) const;
	void Hold(FVector3f& To, const FVector3f& From) const;
	void Sort();
	void One(float Dt);
	void Leave(int32 K);
	template <typename TDo> void Near(int32 K, TDo&& Do) const;
};
