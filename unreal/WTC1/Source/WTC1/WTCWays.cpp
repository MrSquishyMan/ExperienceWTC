#include "WTCWays.h"

#include "Components/SceneComponent.h"

namespace
{
	// src/ui/synth.ts METAL: the materials that sound underfoot
	const TCHAR* METAL[] = { TEXT("steel"), TEXT("steel_primer"), TEXT("safety_yellow"), TEXT("black_paint"), TEXT("checker_plate"), TEXT("rail"), TEXT("aluminum") };
	constexpr double NEAR = 2.0;   // cm: a point on a box's face is in it
}

AWTCWays::AWTCWays()
{
	PrimaryActorTick.bCanEverTick = false;
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	SetActorHiddenInGame(true);
	SetCanBeDamaged(false);
}

float AWTCWays::LineZ(const FWTCClimb& C, const FVector2D& P)
{
	const double Along = C.Axis == 0 ? P.X : P.Y;
	const double Run = C.B.X - C.A.X;
	const double T = FMath::Abs(Run) < 1e-3 ? 1.0 : FMath::Clamp((Along - C.A.X) / Run, 0.0, 1.0);
	return static_cast<float>(C.A.Y + (C.B.Y - C.A.Y) * T);
}

FString AWTCWays::UnderfootAt(const AWTCWays* Ways, const FVector& P, const FString& Material)
{
	bool bMetal = false;
	for (const TCHAR* M : METAL) if (Material == M) { bMetal = true; break; }
	if (!bMetal)
	{
		// v2.7.14: the site's other materials (tools/unreal/export.ts PBR), by what the shoe meets; painted and rendered walls' tops are concrete
		if (Material.IsEmpty()) return FString();
		if (Material == TEXT("rock")) return TEXT("stone");
		if (Material == TEXT("filter_stone") || Material == TEXT("ballast")) return TEXT("gravel");
		if (Material == TEXT("fill") || Material == TEXT("ground") || Material == TEXT("rigid_insul") || Material == TEXT("carpet")) return TEXT("soil");
		if (Material == TEXT("timber") || Material == TEXT("plywood")) return TEXT("wood");
		if (Material == TEXT("porcelain") || Material == TEXT("glass") || Material == TEXT("vinyl_tile") || Material == TEXT("floor_tile") || Material == TEXT("wall_tile")) return TEXT("tile");
		if (Material == TEXT("hm_door") || Material == TEXT("enamel")) return TEXT("steel");
		return TEXT("concrete");
	}
	if (Ways) for (const TCHAR* Kind : { TEXT("grate"), TEXT("stair") })   // the viewer's order: a grating first
		for (const FWTCSurface& S : Ways->Surfaces)
			if (S.Kind == Kind && P.X >= S.Min.X - NEAR && P.X <= S.Max.X + NEAR && P.Y >= S.Min.Y - NEAR && P.Y <= S.Max.Y + NEAR && P.Z >= S.Min.Z - NEAR && P.Z <= S.Max.Z + NEAR)
				return Kind;
	return Material == TEXT("checker_plate") ? TEXT("plate") : TEXT("steel");
}

FString AWTCWays::MaterialOfMesh(const FString& MeshName)
{
	FString Layer, Rest, Material, Block;
	if (!MeshName.Split(TEXT("__"), &Layer, &Rest) || !Rest.Split(TEXT("__"), &Material, &Block)) return FString();
	return Material;
}
