// v2.20.16: see WTCFigure.h.
#include "WTCFigure.h"

#include "Animation/AnimInstanceProxy.h"
#include "Animation/AnimNodeBase.h"
#include "Animation/AnimSequence.h"
#include "Animation/Skeleton.h"
#include "BonePose.h"
#include "Components/SceneCaptureComponent2D.h"
#include "Components/SpotLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/SkeletalMesh.h"
#include "Engine/StaticMesh.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "TwoBoneIK.h"
#include "WTCSite.h"
#include "UObject/ConstructorHelpers.h"

namespace
{
	// the clips, one stride each, all beginning with the weight on the left foot (build_figure.py: `CLIPS`, in this order); how far one stride of it goes, cm
	enum EClip { IDLE, WALK_F, WALK_B, WALK_L, WALK_R, JOG_F, JOG_B, JOG_L, JOG_R, FALL, CROUCH, SNEAK_F, SNEAK_B, SNEAK_L, SNEAK_R, CRAWL, CRAWL_F, CRAWL_B, CRAWL_L, CRAWL_R, NUM };
	const TCHAR* const CLIP_NAME[NUM] = { TEXT("Idle"), TEXT("Walk_F"), TEXT("Walk_B"), TEXT("Walk_L"), TEXT("Walk_R"), TEXT("Jog_F"), TEXT("Jog_B"), TEXT("Jog_L"), TEXT("Jog_R"), TEXT("Fall"), TEXT("Crouch"), TEXT("Sneak_F"), TEXT("Sneak_B"), TEXT("Sneak_L"), TEXT("Sneak_R"), TEXT("Crawl"), TEXT("Crawl_F"), TEXT("Crawl_B"), TEXT("Crawl_L"), TEXT("Crawl_R") };
	// (tools/figure/moves.py measures them: 237 cm walking, 372 running, 190 crouched.  The mannequin strides out more than a man at this pace does: his standing still counts for the rest)
	constexpr float WALK_SHARE = 0.68f, JOG_SHARE = 0.76f, WALK_STRIDE = 237.f * WALK_SHARE, JOG_STRIDE = 372.f * JOG_SHARE, SNEAK_STRIDE = 190.f, CRAWL_STRIDE = 57.f;
	constexpr double FT = 30.48;
	const FVector AHEAD(0, 1, 0), ASIDE(-1, 0, 0), UP(0, 0, 1);   // in the body's own space it faces Y; its right hand is at -X

	FQuat About(const FVector& Axis, double Deg) { return FQuat(Axis, FMath::DegreesToRadians(Deg)); }

	/** what an arm does to hold something, against what an arm can do (the user: "the hands themselves look so contorted and spun around to hold things"): the forearm's roll from the thumb up, the wrist toward the
	 *  little finger (+) or the thumb, and toward the palm (+) or back, degrees */
	struct FStrain
	{
		double Roll = 0.0, Aside = 0.0, Flex = 0.0;
		FStrain(const FVector& Sh, const FVector& El, const FVector& Wr, const FVector& Ax, const FVector& Kn, const FVector& Palm)
		{
			const FVector F = (Wr - El).GetSafeNormal(); Aside = FMath::RadiansToDegrees(FMath::Asin(FMath::Clamp(FVector::DotProduct(F, Ax), -1.0, 1.0))); Flex = FMath::RadiansToDegrees(FMath::Atan2(-FVector::DotProduct(F, Palm), FVector::DotProduct(F, Kn)));
			const FVector A = (Sh - El - F * FVector::DotProduct(Sh - El, F)).GetSafeNormal(), G = (Ax - F * FVector::DotProduct(Ax, F)).GetSafeNormal(); Roll = FMath::RadiansToDegrees(FMath::Atan2(FVector::DotProduct(FVector::CrossProduct(A, G), F), FVector::DotProduct(A, G)));
		}
		double Cost() const { return FMath::Square(Aside / (Aside > 0.0 ? 26.0 : 16.0)) + FMath::Square((Flex + 12.0) / (Flex > -12.0 ? 38.0 : 45.0)) + FMath::Square(Roll / 52.0); }
		/** 1: as far as a wrist or a forearm goes */
		double Most() const { return FMath::Max3(FMath::Abs(Roll) / 88.0, Aside > 0.0 ? Aside / 46.0 : -Aside / 36.0, FMath::Abs(Flex) / 74.0); }
	};
	/** a hand, in its own space: from the wrist to the middle knuckle, toward the thumb across the knuckles, out of the palm */
	struct FHandShape { FVector Mid, Kn, Ax, Palm; double Out; };
	/** a fist round a bar at `At` that runs along `Along` toward the thumb: of all the ways an arm could take it the one that is easiest for forearm, wrist and elbow (tried out in 5 slants of the bar across the palm, all
	 *  round the bar, 5 swings of the elbow, then finer); `Was`: how it holds it now, kept if about as good.  `Trunk`: where the body is at a height */
	struct FFist { bool bOn = false; FQuat Turn = FQuat::Identity; FVector Pole = FVector(0, 0, -1); };
	FFist Take(const FHandShape& H, const FVector& Sh, double L1, double L2, const FVector& At, const FVector& Along, double Thick, const FFist& Was, TFunctionRef<FVector(double)> Trunk)
	{
		const FVector Fist = H.Mid * 0.9 + H.Palm * (1.9 + Thick), In(FVector::DotProduct(Fist, H.Ax), FVector::DotProduct(Fist, H.Kn), FVector::DotProduct(Fist, H.Palm)), U = FVector::CrossProduct(Along, FMath::Abs(Along.Z) < 0.9 ? UP : AHEAD).GetSafeNormal(), V = FVector::CrossProduct(Along, U), KnWas = Was.Turn.RotateVector(H.Kn), Pole0(H.Out * 16.0, -24.0, -45.0);
		double Best = 1.e9, Bs = 0.0, Bt = 0.0, Bw = 0.0; FVector Bx, Bk, Bp;
		auto Try = [&](double Sl, double Th, double Sw)
		{
			const double Cs = FMath::Cos(FMath::DegreesToRadians(Sl)), Sn = FMath::Sin(FMath::DegreesToRadians(Sl)); const FVector Fw = U * FMath::Cos(FMath::DegreesToRadians(Th)) + V * FMath::Sin(FMath::DegreesToRadians(Th)), Ax = Along * Cs - Fw * Sn, Kn = Along * Sn + Fw * Cs, Pa = FVector::CrossProduct(Ax, Kn) * H.Out;
			const FVector To = At - (Ax * In.X + Kn * In.Y + Pa * In.Z) - Sh; const double Far = FMath::Max(To.Size(), 1.0), L = FMath::Min(Far, (L1 + L2) * 0.985); const FVector D = To / Far; FVector P = (Pole0 - D * FVector::DotProduct(D, Pole0)).GetSafeNormal(); P = P * FMath::Cos(FMath::DegreesToRadians(Sw)) + FVector::CrossProduct(D, P) * (FMath::Sin(FMath::DegreesToRadians(Sw)) * H.Out);
			const double C = (L1 * L1 + L * L - L2 * L2) / (2.0 * L); const FVector E = Sh + D * C + P * FMath::Sqrt(FMath::Max(0.0, L1 * L1 - C * C)), W = Sh + D * L;
			auto Inside = [&](const FVector& Q) { const FVector T = Q - Trunk(Q.Z); return FMath::Max(0.0, 1.0 - FMath::Sqrt(FMath::Square(T.X / 19.0) + FMath::Square(T.Y / 14.0))); };
			const double Cost = FStrain(Sh, E, W, Ax, Kn, Pa).Cost() + FMath::Square((Far - L) / 1.5) + FMath::Square(Sw / 50.0) + FMath::Square((Sl - 25.0) / 40.0) + 36.0 * (FMath::Square(Inside(E)) + FMath::Square(Inside((E + W) * 0.5))) + (Was.bOn ? 0.35 * (1.0 - FVector::DotProduct(Kn, KnWas)) : 0.0);
			if (Cost < Best) { Best = Cost; Bs = Sl; Bt = Th; Bw = Sw; Bx = Ax; Bk = Kn; Bp = P; }
		};
		for (int32 A = 0; A < 5; ++A) for (int32 B = 0; B < 36; ++B) for (int32 C = -2; C <= 2; ++C) Try(10.0 + 12.0 * A, B * 10.0, C * 20.0);
		for (double Step = 0.5; Step > 0.1; Step *= 0.5) { const double S0 = Bs, T0 = Bt, W0 = Bw; for (int32 A = -1; A <= 1; ++A) for (int32 B = -1; B <= 1; ++B) for (int32 C = -1; C <= 1; ++C) Try(FMath::Clamp(S0 + 12.0 * Step * A, 6.0, 60.0), T0 + 10.0 * Step * B, W0 + 20.0 * Step * C); }
		FFist Now; Now.bOn = true; Now.Turn = FRotationMatrix::MakeFromXY(Bx, Bk).ToQuat() * FRotationMatrix::MakeFromXY(H.Ax, H.Kn).ToQuat().Inverse(); Now.Pole = Bp; return Now;
	}

	struct FFigureProxy : public FAnimInstanceProxy
	{
		using FAnimInstanceProxy::FAnimInstanceProxy;
		FWTCPosing P; FWTCReach Free; FFist Fists[2]; TArray<const UAnimSequence*, TInlineAllocator<NUM>> Clips;
		virtual void PreUpdate(UAnimInstance* I, float Dt) override
		{
			FAnimInstanceProxy::PreUpdate(I, Dt);
			UWTCFigureAnim* F = CastChecked<UWTCFigureAnim>(I); if (Free.bKnown) F->Reach = Free; P = F->Posing; Clips.Reset(); for (const UAnimSequence* C : F->Clips) Clips.Add(C);
		}
		static FCompactPoseBoneIndex Find(const FBoneContainer& B, const TCHAR* Name, const TCHAR* Side = TEXT(""))
		{
			const int32 I = B.GetPoseBoneIndexForBoneName(FName(*(FString(Name) + Side))); return I == INDEX_NONE ? FCompactPoseBoneIndex(INDEX_NONE) : B.MakeCompactPoseIndex(FMeshPoseBoneIndex(I));
		}
		/** a limb's end brought to a place, its middle joint bent toward `Bend` */
		static void Reach(FCSPose<FCompactPose>& CS, FCompactPoseBoneIndex A, FCompactPoseBoneIndex B, FCompactPoseBoneIndex C, const FVector& To, const FVector& Bend, float Amount, const FQuat* Turned = nullptr)
		{
			if (A.GetInt() == INDEX_NONE || B.GetInt() == INDEX_NONE || C.GetInt() == INDEX_NONE || Amount < 0.01f) return;
			FTransform TA = CS.GetComponentSpaceTransform(A), TB = CS.GetComponentSpaceTransform(B), TC = CS.GetComponentSpaceTransform(C); const FQuat Wrist = TB.GetRotation().Inverse() * TC.GetRotation(), Was = TC.GetRotation();
			AnimationCore::SolveTwoBoneIK(TA, TB, TC, Bend, FMath::Lerp(TC.GetLocation(), To, Amount), false, 1.0, 1.0);
			TC.SetRotation(Turned ? FQuat::Slerp(Was, *Turned, Amount).GetNormalized() : TB.GetRotation() * Wrist);
			// how far the hand is rolled against the arm: shared out along the forearm, as its two bones do it, and not wrung out at the wrist alone
			double Roll = 0.0; const FVector Fore = (TC.GetLocation() - TB.GetLocation()).GetSafeNormal();
			if (Turned) { FQuat D = TC.GetRotation() * (TB.GetRotation() * CS.GetPose().GetBoneContainer().GetRefPoseTransform(C).GetRotation()).Inverse(); if (D.W < 0.0) D = D * -1.0; Roll = 2.0 * FMath::Atan2(FVector::DotProduct(FVector(D.X, D.Y, D.Z), Fore), D.W); TB.SetRotation(FQuat(Fore, Roll * 0.35) * TB.GetRotation()); }
			TArray<FBoneTransform, TInlineAllocator<3>> Out; Out.Emplace(A, TA); Out.Emplace(B, TB); Out.Emplace(C, TC); CS.SafeSetCSBoneTransforms(Out);
			if (Turned && FMath::Abs(Roll) > 0.01) for (const TCHAR* N : { TEXT("lowerarm_twist_01"), TEXT("lowerarm_twist_02") }) for (const TCHAR* Side : { TEXT("_l"), TEXT("_r") }) if (const FCompactPoseBoneIndex I = Find(CS.GetPose().GetBoneContainer(), N, Side); I.GetInt() != INDEX_NONE && CS.GetPose().GetParentBoneIndex(I) == B)
			{
				FTransform X = CS.GetComponentSpaceTransform(I); X.SetRotation(FQuat(Fore, Roll * 0.65 * FMath::Clamp(FVector::Dist(X.GetLocation(), TB.GetLocation()) / FMath::Max(1.0, FVector::Dist(TC.GetLocation(), TB.GetLocation())), 0.0, 1.0)) * X.GetRotation()); const FBoneTransform One(I, X); CS.SafeSetCSBoneTransforms(MakeArrayView(&One, 1));
			}
		}
		virtual bool Evaluate(FPoseContext& Output) override
		{
			Output.ResetToRefPose(); const FBoneContainer& Bones = Output.Pose.GetBoneContainer(); FCompactPose& Pose = Output.Pose;
			// the clips together, each as much as it counts
			TArray<FVector4, TInlineAllocator<128>> Q; TArray<FVector, TInlineAllocator<128>> T; Q.Init(FVector4(0, 0, 0, 0), Pose.GetNumBones()); T.Init(FVector::ZeroVector, Pose.GetNumBones()); float Sum = 0.f;
			for (int32 K = 0; K < Clips.Num() && K < FWTCPosing::CLIPS; ++K) if (Clips[K] && P.Weight[K] > 0.002f)
			{
				FCompactPose One; One.SetBoneContainer(&Bones); One.ResetToRefPose(); FBlendedCurve Curve; Curve.InitFrom(Bones); UE::Anim::FStackAttributeContainer Extra; FAnimationPoseData Data(One, Curve, Extra);
				Clips[K]->GetAnimationPose(Data, FAnimExtractContext(static_cast<double>(FMath::Fmod(P.At[K], 1.f) * Clips[K]->GetPlayLength()), false, {}, true)); Sum += P.Weight[K];
				for (const FCompactPoseBoneIndex I : One.ForEachBoneIndex()) { const FQuat R = One[I].GetRotation(); FVector4& S = Q[I.GetInt()]; const double Same = S.X * R.X + S.Y * R.Y + S.Z * R.Z + S.W * R.W < 0.0 ? -P.Weight[K] : P.Weight[K]; S += FVector4(R.X, R.Y, R.Z, R.W) * Same; T[I.GetInt()] += One[I].GetLocation() * P.Weight[K]; }
			}
			if (Sum > 0.002f) for (const FCompactPoseBoneIndex I : Pose.ForEachBoneIndex()) { const FVector4& S = Q[I.GetInt()]; Pose[I].SetRotation(FQuat(S.X, S.Y, S.Z, S.W).GetNormalized()); Pose[I].SetLocation(T[I.GetInt()] / Sum); }
			// fingers closed round what is held: about each joint's own axis toward the palm (turned the other way they bent back over the hand: the user saw it), the thumb across them; to press something the forefinger stays out
			const TCHAR* const SIDE[2] = { TEXT("_l"), TEXT("_r") };
			for (int32 S = 0; S < 2; ++S) if (const float G = FMath::Max(P.Grip[S], P.Climb * 0.9f); G > 0.01f)
			{
				auto Close = [&](const TCHAR* Finger, const TCHAR* Bone, float Deg, float Much) { if (const FCompactPoseBoneIndex I = Find(Bones, *(FString(Finger) + Bone), SIDE[S]); I.GetInt() != INDEX_NONE) Pose[I].SetRotation(FQuat::Slerp(Pose[I].GetRotation(), Bones.GetRefPoseTransform(I).GetRotation() * About(UP, -Deg), Much).GetNormalized()); };
				const float Slack = FMath::GetMappedRangeValueClamped(FVector2f(1.f, 3.2f), FVector2f(1.f, 0.66f), P.Thick[S]);      // (the thicker it is the less they close)
				for (const TCHAR* Finger : { TEXT("index"), TEXT("middle"), TEXT("ring"), TEXT("pinky") }) { const bool bOut = S == 1 && P.Point > 0.01f && Finger[0] == TEXT('i'); const float Much = bOut ? G * (1.f - P.Point) : G; Close(Finger, TEXT("_01"), 46.f * Slack, Much); Close(Finger, TEXT("_02"), 70.f * Slack, Much); Close(Finger, TEXT("_03"), 40.f * Slack, Much); if (bOut) { Close(Finger, TEXT("_01"), 4.f, G * P.Point); Close(Finger, TEXT("_02"), 6.f, G * P.Point); Close(Finger, TEXT("_03"), 4.f, G * P.Point); } }
				Close(TEXT("thumb"), TEXT("_01"), 8.f * Slack, G); Close(TEXT("thumb"), TEXT("_02"), 22.f * Slack, G); Close(TEXT("thumb"), TEXT("_03"), 26.f * Slack, G);
			}
			FCSPose<FCompactPose> CS; CS.InitPose(Pose);
			// the look up and down: the back a little, the neck, the head
			{
				const float Tall = 1.f - P.Crawl; TPair<const TCHAR*, float> Turn[] = { { TEXT("spine_03"), 0.08f * Tall }, { TEXT("spine_05"), 0.12f * Tall }, { TEXT("neck_01"), 0.25f }, { TEXT("head"), 0.40f } };
				for (const auto& B : Turn) if (const FCompactPoseBoneIndex I = Find(Bones, B.Key); I.GetInt() != INDEX_NONE) { FTransform X = CS.GetComponentSpaceTransform(I); X.SetRotation(About(FVector(1, 0, 0), P.Pitch * B.Value) * X.GetRotation()); const FBoneTransform One(I, X); CS.SafeSetCSBoneTransforms(MakeArrayView(&One, 1)); }
			}
			// reaching for something farther than its arm: the right shoulder forward and the back bent to it, the face kept where it was
			if (P.bUse && P.Lean > 0.01f)
			{
				TPair<const TCHAR*, FVector2D> Turn[] = { { TEXT("spine_02"), FVector2D(-15, -7) }, { TEXT("spine_04"), FVector2D(-15, -7) }, { TEXT("neck_01"), FVector2D(30, 12) } };
				for (const auto& B : Turn) if (const FCompactPoseBoneIndex I = Find(Bones, B.Key); I.GetInt() != INDEX_NONE) { FTransform X = CS.GetComponentSpaceTransform(I); X.SetRotation(About(UP, P.Lean * B.Value.X) * About(FVector(1, 0, 0), P.Lean * B.Value.Y) * X.GetRotation()); const FBoneTransform One(I, X); CS.SafeSetCSBoneTransforms(MakeArrayView(&One, 1)); }
			}
			// where each limb is by itself; then the body off what it stands in, down to its lower foot, each foot on its own floor
			auto Spot = [&](const TCHAR* Bone, const TCHAR* Side = TEXT("")) { const FCompactPoseBoneIndex I = Find(Bones, Bone, Side); return I.GetInt() == INDEX_NONE ? FVector::ZeroVector : CS.GetComponentSpaceTransform(I).GetLocation(); };
			Free.Head = Spot(TEXT("head")); for (int32 S = 0; S < 2; ++S) { Free.Shoulder[S] = Spot(TEXT("upperarm"), SIDE[S]); Free.Elbow[S] = Spot(TEXT("lowerarm"), SIDE[S]); Free.Hand[S] = Spot(TEXT("hand"), SIDE[S]); Free.Hip[S] = Spot(TEXT("thigh"), SIDE[S]); Free.Knee[S] = Spot(TEXT("calf"), SIDE[S]); Free.Foot[S] = Spot(TEXT("foot"), SIDE[S]); Free.Toe[S] = Spot(TEXT("ball"), SIDE[S]); } Free.bKnown = true;
			if (P.Feel > 0.01f)
			{
				const FVector By = FVector(P.Shift.X, P.Shift.Y, P.Drop) * P.Feel;
				if (const FCompactPoseBoneIndex I = Find(Bones, TEXT("pelvis")); I.GetInt() != INDEX_NONE && !By.IsNearlyZero(0.05)) { FTransform X = CS.GetComponentSpaceTransform(I); X.AddToTranslation(By); const FBoneTransform One(I, X); CS.SafeSetCSBoneTransforms(MakeArrayView(&One, 1)); }
				if (P.Climb < 0.5f && P.Crawl < 0.5f && (FMath::Abs(P.Drop) > 0.1f || FMath::Abs(P.FootUp[0]) > 0.1f || FMath::Abs(P.FootUp[1]) > 0.1f)) for (int32 S = 0; S < 2; ++S)
				{
					const FCompactPoseBoneIndex F = Find(Bones, TEXT("foot"), SIDE[S]); if (F.GetInt() == INDEX_NONE) continue; const FQuat Flat = CS.GetComponentSpaceTransform(F).GetRotation();
					Reach(CS, Find(Bones, TEXT("thigh"), SIDE[S]), Find(Bones, TEXT("calf"), SIDE[S]), F, Free.Foot[S] + FVector(P.Shift.X, P.Shift.Y, P.FootUp[S]) * P.Feel, Free.Knee[S] + By + FVector(0, 40, 0), 1.f, &Flat);
				}
			}
			// the fist round a bar: taken as an arm takes it most easily, that way kept while it holds, turned over no faster than a hand does
			const FVector Pel = Spot(TEXT("pelvis")), Neck = Spot(TEXT("neck_01")); auto Trunk = [&](double Z) { return FMath::Lerp(Pel, Neck, FMath::Clamp((Z - Pel.Z) / FMath::Max(1.0, Neck.Z - Pel.Z), 0.0, 1.0)); };
			auto Grasp = [&](int32 S, FCompactPoseBoneIndex A, FCompactPoseBoneIndex B, FCompactPoseBoneIndex C, const FVector& At, const FVector& Along, double Thick, float Much)
			{
				const FTransform H = CS.GetComponentSpaceTransform(C); auto In = [&](const TCHAR* Bone) { return H.InverseTransformPosition(Spot(Bone, SIDE[S])); }; FHandShape M; M.Out = S == 0 ? 1.0 : -1.0; M.Mid = In(TEXT("middle_01")); M.Kn = M.Mid.GetSafeNormal(); const FVector Line = In(TEXT("index_01")) - In(TEXT("pinky_01")); M.Ax = (Line - M.Kn * FVector::DotProduct(Line, M.Kn)).GetSafeNormal(); M.Palm = FVector::CrossProduct(M.Ax, M.Kn) * M.Out;
				const FVector Sh = CS.GetComponentSpaceTransform(A).GetLocation(), El = CS.GetComponentSpaceTransform(B).GetLocation(); FFist& Was = Fists[S]; const FFist Now = Take(M, Sh, FVector::Dist(Sh, El), FVector::Dist(El, H.GetLocation()), At, Along, Thick, Was, Trunk);
				if (!Was.bOn || Much < 0.2f) Was = Now; else { const double K = FMath::Clamp(P.Dt * 14.0, 0.0, 1.0); Was.Turn = FQuat::Slerp(Was.Turn, Now.Turn, K).GetNormalized(); Was.Pole = FMath::Lerp(Was.Pole, Now.Pole, K).GetSafeNormal(); }
				Reach(CS, A, B, C, At - Was.Turn.RotateVector(M.Mid * 0.9 + M.Palm * (1.9 + Thick)), Sh + (At - Sh) * 0.5 + Was.Pole * 60.0, Much, &Was.Turn);
			};
			for (int32 S = 0; S < 2; ++S)
			{
				const double Out = S == 0 ? 1.0 : -1.0; const FCompactPoseBoneIndex A = Find(Bones, TEXT("upperarm"), SIDE[S]), B = Find(Bones, TEXT("lowerarm"), SIDE[S]), C = Find(Bones, TEXT("hand"), SIDE[S]), D = Find(Bones, TEXT("thigh"), SIDE[S]), E = Find(Bones, TEXT("calf"), SIDE[S]), F = Find(Bones, TEXT("foot"), SIDE[S]); if (A.GetInt() == INDEX_NONE || D.GetInt() == INDEX_NONE) continue;
				if (P.Climb > 0.01f)
				{	// each hand and foot stays on its rung while the body goes by, then goes two rungs on: the left hand with the right foot
					auto Rung = [this](float Off) { const float U = FMath::Frac(P.Rung + Off); return U < 0.62f ? FVector2D(-2.0 * FT * U, 0.0) : FVector2D(-2.0 * FT * 0.62 * (1.0 - FMath::SmoothStep(0.62f, 1.f, U)), FMath::Sin((U - 0.62f) / 0.38f * UE_PI)); };
					const FVector2D H = Rung(S * 0.5f), L = Rung(0.5f - S * 0.5f); const FVector Hip = CS.GetComponentSpaceTransform(D).GetLocation();
					Grasp(S, A, B, C, FVector(Out * 17.0, 35.0 - 6.0 * H.Y, 166.0 + H.X), FVector(-Out, 0, 0), 1.2, P.Climb); Reach(CS, D, E, F, FVector(Out * 11.0, 20.0 - 9.0 * L.Y, 52.0 + L.X), Hip + FVector(Out * 30, 60, -10), P.Climb);
				}
				if (P.Stopped[S] > 0.01f) Reach(CS, A, B, C, P.Stop[S], CS.GetComponentSpaceTransform(A).GetLocation() + FVector(Out * 22, -30, -40), P.Stopped[S]);
				if (P.Hold[S] <= 0.01f && P.Climb <= 0.01f) Fists[S].bOn = false;
				if (P.Hold[S] > 0.01f)
				{
					const FVector Sh = CS.GetComponentSpaceTransform(A).GetLocation(), Bend = Sh + FVector(Out * 28, -18, -45);
					if (S == 1 && P.bUse)
					{	// out to a knob, a lever, a button: the palm down, its thumb inward, the knuckles or the forefinger there
						const FTransform H = CS.GetComponentSpaceTransform(C); const FVector M0 = H.InverseTransformPosition(Spot(TEXT("middle_01"), SIDE[S])), Kn = M0.GetSafeNormal(), Line = H.InverseTransformPosition(Spot(TEXT("index_01"), SIDE[S])) - H.InverseTransformPosition(Spot(TEXT("pinky_01"), SIDE[S])), Ax = (Line - Kn * FVector::DotProduct(Line, Kn)).GetSafeNormal();
						FVector Go = (P.Hand[S] - Sh).GetSafeNormal(); Go = (Go * FVector(1, 1, 0.45)).GetSafeNormal(); const FVector In = (FVector(1, 0, 0.35) - Go * FVector::DotProduct(FVector(1, 0, 0.35), Go)).GetSafeNormal(); const FQuat Turn = FRotationMatrix::MakeFromXY(Go, In).ToQuat() * FRotationMatrix::MakeFromXY(Kn, Ax).ToQuat().Inverse();
						const double Len = FMath::Lerp(11.5, 17.5, static_cast<double>(P.Point)); FVector To = P.Hand[S] - Go * Len + FVector(0, 0, 3.0 * (1.0 - P.Point)); const double Far = FVector::Dist(To, Sh), Arm = 0.985 * (FVector::Dist(Sh, CS.GetComponentSpaceTransform(B).GetLocation()) + FVector::Dist(CS.GetComponentSpaceTransform(B).GetLocation(), H.GetLocation())); if (Far > Arm) To = Sh + (To - Sh) * (Arm / Far); Reach(CS, A, B, C, To, Bend, P.Hold[S], &Turn); continue;
					}
					if (P.Bar[S].IsNearlyZero()) { Reach(CS, A, B, C, P.Hand[S], Bend, P.Hold[S]); continue; }
					Grasp(S, A, B, C, P.Hand[S], P.Bar[S].GetSafeNormal(), P.Thick[S], P.Hold[S]);
				}
			}
			for (int32 S = 0; S < 2; ++S) Free.Bent[S] = Spot(TEXT("lowerarm"), SIDE[S]) - FVector(P.Shift.X, P.Shift.Y, P.Drop) * P.Feel;
			FCSPose<FCompactPose>::ConvertComponentPosesToLocalPoses(MoveTemp(CS), Pose); Pose.NormalizeRotations(); return true;
		}
	};
}

FAnimInstanceProxy* UWTCFigureAnim::CreateAnimInstanceProxy() { return new FFigureProxy(this); }

void UWTCFigureAnim::NativeInitializeAnimation()
{
	Super::NativeInitializeAnimation(); Clips.Reset(); for (const TCHAR* N : CLIP_NAME) Clips.Add(LoadObject<UAnimSequence>(nullptr, *FString::Printf(TEXT("/Game/Figure/Clips/A_%s.A_%s"), N, N)));
	for (FVector& V : Posing.Hand) V = FVector(0, 30, 110);
	Clock = FMath::FRandRange(0.f, 7.f);
}

static bool Feel(const USkeletalMeshComponent* C, const FVector& From, const FVector& To, double R, FHitResult& H)
{
	FCollisionQueryParams Q(SCENE_QUERY_STAT(WTCFigureFeels), false, C->GetOwner()); return C->GetWorld()->SweepSingleByChannel(H, From, To, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(static_cast<float>(R)), Q) && !H.bStartPenetrating;
}

void UWTCFigureAnim::NativeUpdateAnimation(float Dt)
{
	Super::NativeUpdateAnimation(Dt); Dt = FMath::Min(Dt, 0.1f); Posing.Dt = Dt; const USkeletalMeshComponent* C = GetSkelMeshComponent(); if (!C) return; const FWTCStance& S = Stance; FWTCPosing& P = Posing; Touch(Dt, C);
	const float Speed = static_cast<float>(S.Go.Size()); Clock += Dt; AirFor = S.bAir && !S.bClimb ? AirFor + Dt : 0.f;
	if (Speed > 5.f) Way = FMath::Vector2DInterpTo(Way, S.Go / Speed, Dt, 10.f);
	Move = FMath::FInterpTo(Move, S.bClimb ? 0.f : FMath::Clamp(Speed / 70.f, 0.f, 1.f), Dt, 9.f); Run = FMath::FInterpTo(Run, FMath::Clamp((Speed - 200.f) / 160.f, 0.f, 1.f), Dt, 7.f); Crouch = FMath::FInterpTo(Crouch, S.bCrouch ? 1.f : 0.f, Dt, 9.f); Air = FMath::FInterpTo(Air, AirFor > 0.12f ? 1.f : 0.f, Dt, 9.f); P.Climb = FMath::FInterpTo(P.Climb, S.bClimb ? 1.f : 0.f, Dt, 9.f); P.Crawl = FMath::FInterpTo(P.Crawl, S.bCrawl ? 1.f : 0.f, Dt, 6.f);
	const float Stride = FMath::Lerp(FMath::Lerp(FMath::Lerp(WALK_STRIDE, JOG_STRIDE, Run), SNEAK_STRIDE, Crouch), CRAWL_STRIDE, P.Crawl); Phase = FMath::Frac(Phase + Dt * FMath::Clamp(Speed / Stride, 0.f, 2.2f)); P.Rung = static_cast<float>(FMath::Frac(S.Height / (2.0 * FT)));
	// which way: ahead or back, left or right, as much as each counts
	const float Fx = static_cast<float>(Way.X), Fy = static_cast<float>(Way.Y), L1 = FMath::Max(Fx * Fx + Fy * Fy, 1e-4f), Dir[4] = { Fx > 0.f ? Fx * Fx / L1 : 0.f, Fx < 0.f ? Fx * Fx / L1 : 0.f, Fy < 0.f ? Fy * Fy / L1 : 0.f, Fy > 0.f ? Fy * Fy / L1 : 0.f };
	for (int32 K = 0; K < FWTCPosing::CLIPS; ++K) { P.Weight[K] = 0.f; P.At[K] = Phase; }
	const float Ground = 1.f - Air, Up = Ground * (1.f - Crouch), Down = Ground * Crouch * P.Crawl, Low = Ground * Crouch * (1.f - P.Crawl), Share = Move * FMath::Lerp(WALK_SHARE, JOG_SHARE, Run); P.Weight[IDLE] = Up * (1.f - Share); P.Weight[CROUCH] = Low * (1.f - Move); P.Weight[CRAWL] = Down * (1.f - Move); P.Weight[FALL] = Air;
	for (int32 D = 0; D < 4; ++D) { P.Weight[WALK_F + D] = Up * Share * (1.f - Run) * Dir[D]; P.Weight[JOG_F + D] = Up * Share * Run * Dir[D]; P.Weight[SNEAK_F + D] = Low * Move * Dir[D]; P.Weight[CRAWL_F + D] = Down * Move * Dir[D]; }
	for (const int32 K : { static_cast<int32>(IDLE), static_cast<int32>(CROUCH), static_cast<int32>(FALL), static_cast<int32>(CRAWL) }) if (Clips.IsValidIndex(K) && Clips[K]) P.At[K] = FMath::Frac(Clock / FMath::Max(Clips[K]->GetPlayLength(), 0.1f));
	P.Pitch = FMath::FInterpTo(P.Pitch, S.bCrawl ? FMath::Clamp(S.Pitch, -45.f, 40.f) : FMath::Clamp(S.Pitch, -58.f, 70.f), Dt, 14.f);
	const FTransform X = C->GetComponentTransform(); const bool bHas[2] = { S.bLeft, S.bRight || S.bTorch || S.Use > 0 }; P.bUse = S.Use > 0 && !S.bRight ? true : P.bUse && P.Hold[1] > 0.05f && !S.bRight && !S.bTorch; P.Point = P.bUse ? FMath::FInterpTo(P.Point, S.Use == 2 ? 1.f : S.Use == 1 ? 0.f : P.Point, Dt, 20.f) : 0.f; const double Eye = 160.0 - 55.0 * Crouch; const float A = FMath::DegreesToRadians(P.Pitch);
	const FVector At[2] = { S.bLeft ? X.InverseTransformPosition(S.Left) : P.Hand[0], S.bRight || S.Use > 0 ? X.InverseTransformPosition(S.Right) : FVector(-24.0, 30.0 * FMath::Cos(A) + 8.0, Eye - 57.0 + 34.0 * FMath::Sin(A)) };
	for (int32 K = 0; K < 2; ++K) { P.Hold[K] = FMath::FInterpTo(P.Hold[K], bHas[K] ? 1.f : 0.f, Dt, 8.f); P.Grip[K] = P.Hold[K] * (K == 1 && P.bUse && P.Point < 0.5f ? 0.62f : 1.f); if (bHas[K] && !(K == 1 && S.bTorch && !S.bRight && S.bTouch && Reach.bKnown)) P.Hand[K] = P.Hold[K] < 0.05f ? At[K] : FMath::VInterpTo(P.Hand[K], At[K], Dt, 40.f); }
	for (int32 K = 0; K < 2; ++K) if (bHas[K]) { P.Bar[K] = S.Bar[K].IsNearlyZero() ? FVector::ZeroVector : X.InverseTransformVectorNoScale(S.Bar[K]); P.Thick[K] = S.Thick[K]; }
	P.Lean = FMath::FInterpTo(P.Lean, S.Use > 0 && P.bUse && Reach.bKnown ? static_cast<float>(FMath::Clamp((FVector::Dist(P.Hand[1], Reach.Shoulder[1]) - 58.0) / 14.0, 0.0, 1.0)) : 0.f, Dt, 11.f);
	if (S.bTorch && !S.bRight && S.bTouch && Reach.bKnown)
	{	// (the flashlight drawn in before a wall: from the shoulder to its glass)
		const FVector D(0, FMath::Cos(A), FMath::Sin(A)), Sh = Reach.Shoulder[1] + FVector(P.Shift.X, P.Shift.Y, P.Drop), Lens = At[1] + D * 17.0; FHitResult H; FVector To = At[1]; if (Feel(C, X.TransformPosition(Sh), X.TransformPosition(Lens), 5.0, H)) { const FVector N = X.InverseTransformVectorNoScale(H.ImpactNormal), L = X.InverseTransformPosition(H.Location) - Lens; To += N * (FMath::Max(0.0, FVector::DotProduct(L, N)) + 0.5); }
		P.Hand[1] = P.Hold[1] < 0.05f ? To : FMath::VInterpTo(P.Hand[1], To, Dt, 40.f);
	}
	if (S.bTorch && !S.bRight) { P.Bar[1] = FVector(0, FMath::Cos(A), FMath::Sin(A)); P.Thick[1] = 1.7f; }
}

// ------------------------------------------------------------------------------------------------ what it touches (the user: "make sure the model has full collisions and cannot phase through itself or other objects")

void UWTCFigureAnim::Touch(float Dt, const USkeletalMeshComponent* C)
{
	FWTCPosing& P = Posing; const FWTCStance& S = Stance; const FWTCReach& B = Reach; P.Feel = FMath::FInterpTo(P.Feel, S.bTouch ? 1.f : 0.f, Dt, 12.f); if (!S.bTouch || !B.bKnown || !C->GetWorld()) return;
	const FTransform X = C->GetComponentTransform(); FHitResult H; auto W = [&X](const FVector& V) { return X.TransformPosition(V); }; const bool bFeet = !S.bAir && !S.bClimb && !S.bCrawl;
	// the feet: the floor under heel and toe, a step's height up at most, two down
	constexpr double MOST = 1.25 * FT + 2.0; float Up[2] = { 0.f, 0.f };
	if (bFeet) for (int32 K = 0; K < 2; ++K)
	{
		const FVector Fwd = ((B.Toe[K] - B.Foot[K]) * FVector(1, 1, 0)).GetSafeNormal(); double Top = -1.e9; const FVector Soon = FVector(-S.Go.Y, S.Go.X, 0.0) * 0.055;      // (and where it will be in a moment: it is up before it gets to the step)
		for (const FVector& Q : { B.Foot[K] - Fwd * 3.5, B.Toe[K] + Fwd * 4.5, B.Toe[K] + Fwd * 4.5 + Soon }) { const FVector G = FVector(Q.X, Q.Y, 0) + P.Shift; if (Feel(C, W(G + FVector(0, 0, MOST + 2.5)), W(G - FVector(0, 0, 45.0)), 2.5, H)) Top = FMath::Max(Top, X.InverseTransformPosition(H.ImpactPoint).Z); }
		if (Top > -1.e8) Up[K] = static_cast<float>(FMath::Clamp(Top, -44.0, MOST));
	}
	for (int32 K = 0; K < 2; ++K) P.FootUp[K] = FMath::FInterpTo(P.FootUp[K], FMath::Abs(Up[K]) < 1.f ? 0.f : Up[K], Dt, Up[K] > P.FootUp[K] ? 26.f : 15.f);
	P.Drop = FMath::FInterpTo(P.Drop, 0.85f * FMath::Min3(0.f, Up[0], Up[1]), Dt, 14.f);
	// the rest of it, from its middle outward: whatever would stand in something moves it off
	FVector Off = FVector::ZeroVector; auto Push = [&](const FVector& To, double R)
	{
		const FVector From(0.0, 0.0, To.Z); if (!Feel(C, W(From), W(To), R, H)) return; FVector N = X.InverseTransformVectorNoScale(H.ImpactNormal) * FVector(1, 1, 0); if (N.Size() < 0.5) return; N.Normalize();
		const double In = FVector::DotProduct(X.InverseTransformPosition(H.Location) - To, N) - FVector::DotProduct(Off, N); if (In > 0.0) Off += N * (In + 0.4);
	};
	Push(B.Head + FVector(0, 6, 9 + P.Drop), 10.5); for (int32 K = 0; K < 2; ++K)
	{
		const double Out = K ? -1.0 : 1.0; if (!S.bClimb) { Push((P.Hold[K] < 0.5f ? B.Elbow[K] : B.Bent[K]) + FVector(0, 0, P.Drop), 6.0); Push(B.Knee[K] + FVector(0, 2, P.Drop), 7.5); Push(B.Shoulder[K] + FVector(Out * 3.0, 0, P.Drop), 6.5); }
		if (bFeet) { const FVector Fwd = ((B.Toe[K] - B.Foot[K]) * FVector(1, 1, 0)).GetSafeNormal(); FVector Tip = B.Toe[K] + Fwd * 4.5; Tip.Z = MOST + 5.0 + FMath::Max(0.f, P.FootUp[K]); Push(Tip, 4.0); }
	}
	if (S.bCrawl) for (int32 K = 0; K < 2; ++K) { Push(B.Toe[K] + FVector(0, -3, FMath::Max(0.0, 9.0 - B.Toe[K].Z)), 6.0); Push(B.Hand[K] + FVector(0, 13, FMath::Max(0.0, 9.0 - B.Hand[K].Z)), 6.0); }
	Off = Off.GetClampedToMaxSize(S.bCrawl ? 62.0 : 26.0); if (!Off.IsNearlyZero(0.1)) for (const double Z : { S.bCrawl ? 34.0 : 60.0, S.bCrawl ? 48.0 : 118.0 }) { const FVector A(0, 0, Z); if (Feel(C, W(A), W(A + Off), 15.0, H)) Off *= H.Time; }      // (not into what is behind it)
	P.Shift = FMath::VInterpTo(P.Shift, Off, Dt, Off.Size() > P.Shift.Size() ? 24.f : 9.f);
	// a free hand is stopped by what is in its way, the elbow gives
	for (int32 K = 0; K < 2; ++K)
	{
		const FVector Lift = FVector(P.Shift.X, P.Shift.Y, P.Drop), Sh = B.Shoulder[K] + Lift, Dir = (B.Hand[K] - B.Elbow[K]).GetSafeNormal(), Wrist = B.Hand[K] + Lift, Tip = Wrist + Dir * 11.0; bool bHit = false; FVector At = Wrist;
		if (S.bCrawl)
		{	// (a hand on whatever floor is under it)
			double Top = -1.e9; for (const double Y : { 1.0, 13.0 }) if (Feel(C, W(FVector(Wrist.X, Wrist.Y + Y, 45.0)), W(FVector(Wrist.X, Wrist.Y + Y, -30.0)), 2.0, H)) Top = FMath::Max(Top, X.InverseTransformPosition(H.ImpactPoint).Z);
			if (Top > -1.e8 && FMath::Abs(Top) > 1.0) { At = Wrist + FVector(0, 0, FMath::Clamp(Top, -20.0, 40.0)); bHit = true; }
		}
		else if (!S.bClimb && !(K ? S.bRight || S.bTorch || S.Use > 0 : S.bLeft))
		{
			if (Feel(C, W(Sh), W(Tip), 5.5, H) || Feel(C, W(B.Elbow[K] + Lift), W(Tip), 5.5, H)) { const FVector N = X.InverseTransformVectorNoScale(H.ImpactNormal), L = X.InverseTransformPosition(H.Location) - Tip; At = Wrist + N * (FMath::Max(0.0, FVector::DotProduct(L, N)) + 0.5); bHit = true; }
		}
		if (bHit) P.Stop[K] = P.Stopped[K] < 0.05f ? At : FMath::VInterpTo(P.Stop[K], At, Dt, 30.f); P.Stopped[K] = FMath::FInterpTo(P.Stopped[K], bHit ? 1.f : 0.f, Dt, bHit ? 26.f : 8.f);
	}
}

float UWTCFigure::PalmSide(FString& What) const
{
	double Worst = 1.e9; auto At = [this](const TCHAR* Bone, const TCHAR* Side) { return GetSocketLocation(FName(*(FString(Bone) + Side))); }; const UWTCFigureAnim* A = Cast<UWTCFigureAnim>(GetAnimInstance());
	for (int32 K = 0; K < 2; ++K)
	{
		const TCHAR* S = K ? TEXT("_r") : TEXT("_l"); const FVector H = At(TEXT("hand"), S), M = At(TEXT("middle_01"), S), Kn = (M - H).GetSafeNormal(), Line = At(TEXT("index_01"), S) - At(TEXT("pinky_01"), S), Ax = (Line - Kn * FVector::DotProduct(Line, Kn)).GetSafeNormal();
		const FVector Palm = FVector::CrossProduct(Ax, Kn) * (K ? -1.0 : 1.0);
		const double Curl = FVector::DotProduct(At(TEXT("middle_03"), S) - M, Palm); if (Curl < Worst) { Worst = Curl; What = FString::Printf(TEXT("finger%s"), S); }
		if (A && A->Posing.Hold[K] > 0.9f && !A->Posing.Bar[K].IsNearlyZero()) { const double Thing = FVector::DotProduct(GetComponentTransform().TransformPosition(A->Posing.Hand[K]) - (H + M) * 0.5, Palm); if (Thing < Worst) { Worst = Thing; What = FString::Printf(TEXT("what is held%s"), S); } }
	}
	return static_cast<float>(Worst);
}

float UWTCFigure::WristStrain(FString& What) const
{
	What.Reset(); double Most = 0.0; const UWTCFigureAnim* A = Cast<UWTCFigureAnim>(GetAnimInstance()); const FTransform X = GetComponentTransform(); auto At = [&](const TCHAR* Bone, const TCHAR* Side) { return X.InverseTransformPosition(GetSocketLocation(FName(*(FString(Bone) + Side)))); };
	for (int32 K = 0; K < 2; ++K) if (A && (A->Posing.Hold[K] > 0.9f || A->Posing.Climb > 0.9f))
	{
		const TCHAR* S = K ? TEXT("_r") : TEXT("_l"); const FVector H = At(TEXT("hand"), S), Kn = (At(TEXT("middle_01"), S) - H).GetSafeNormal(), Line = At(TEXT("index_01"), S) - At(TEXT("pinky_01"), S), Ax = (Line - Kn * FVector::DotProduct(Line, Kn)).GetSafeNormal(); const FStrain N(At(TEXT("upperarm"), S), At(TEXT("lowerarm"), S), H, Ax, Kn, FVector::CrossProduct(Ax, Kn) * (K ? -1.0 : 1.0));
		What += FString::Printf(TEXT("%s roll %.0f, aside %.0f, flex %.0f; "), K ? TEXT("right") : TEXT("left"), N.Roll, N.Aside, N.Flex); Most = FMath::Max(Most, N.Most());
	}
	return static_cast<float>(Most);
}

bool UWTCFigure::TorchAt(FVector& At, FVector& Way) const
{
	const UWTCFigureAnim* A = Cast<UWTCFigureAnim>(GetAnimInstance()); if (!A || A->Posing.Hold[1] < 0.6f) return false; At = GetComponentTransform().TransformPosition(A->Posing.Hand[1]); Way = GetComponentTransform().TransformVectorNoScale(A->Posing.Bar[1]).GetSafeNormal(); return true;
}

float UWTCFigure::DeepestInWorld(FString& What) const
{
	What.Reset(); double Most = 0.0; const FTransform X = GetComponentTransform(); FHitResult H; const FVector Pel = X.InverseTransformPosition(GetSocketLocation(TEXT("pelvis")));
	auto Try = [&](const TCHAR* Name, FVector To, double R, double Low = -1.e9)
	{
		To.Z = FMath::Max(To.Z, Low); const FVector From(Pel.X, Pel.Y, To.Z); if (!Feel(this, X.TransformPosition(From), X.TransformPosition(To), R, H)) return; const double In = FVector::DotProduct(H.Location - X.TransformPosition(To), H.ImpactNormal); if (In > Most) { Most = In; What = FString::Printf(TEXT("%s in %s"), Name, H.GetActor() ? *H.GetActor()->GetName() : TEXT("?")); }
	};
	auto At = [&](const TCHAR* Bone, const TCHAR* Side) { return X.InverseTransformPosition(GetSocketLocation(FName(*(FString(Bone) + Side)))); };
	Try(TEXT("head"), At(TEXT("head"), TEXT("")) + FVector(0, 4, 8), 9.0);
	for (const TCHAR* S : { TEXT("_l"), TEXT("_r") }) { Try(TEXT("shoulder"), At(TEXT("upperarm"), S), 6.0); Try(TEXT("elbow"), At(TEXT("lowerarm"), S), 4.2); Try(TEXT("wrist"), At(TEXT("hand"), S), 3.0); Try(TEXT("fingers"), At(TEXT("middle_02"), S), 1.6); Try(TEXT("knee"), At(TEXT("calf"), S), 5.5); Try(TEXT("toe"), At(TEXT("ball"), S) + FVector(0, 4, 3), 2.0); 
		// the sole in the floor
		const FVector B = At(TEXT("ball"), S); if (Feel(this, X.TransformPosition(B + FVector(0, 0, 40)), X.TransformPosition(B - FVector(0, 0, 3)), 1.0, H)) { const double In = X.InverseTransformPosition(H.ImpactPoint).Z - (B.Z - 1.2); if (In > Most) { Most = In; What = TEXT("sole in the floor"); } } }
	return static_cast<float>(Most);
}

UWTCFigure::UWTCFigure()
{
	PrimaryComponentTick.bCanEverTick = true; SetCollisionEnabled(ECollisionEnabled::NoCollision); SetGenerateOverlapEvents(false); SetCanEverAffectNavigation(false); bEnableUpdateRateOptimizations = true; VisibilityBasedAnimTickOption = EVisibilityBasedAnimTickOption::OnlyTickPoseWhenRendered;
}

bool UWTCFigure::Dress()
{
	USkeletalMesh* M = LoadObject<USkeletalMesh>(nullptr, TEXT("/Game/Figure/SKM_Figure.SKM_Figure")); if (!M) return false;
	SetSkeletalMesh(M); SetRelativeRotation(FRotator(0.f, -90.f, 0.f)); SetAnimInstanceClass(UWTCFigureAnim::StaticClass());
	if (const int32 K = GetMaterialIndex(TEXT("shirt")); K != INDEX_NONE) Shirt = CreateDynamicMaterialInstance(K);
	if (Colour.A > 0.f && Shirt) Shirt->SetVectorParameterValue(TEXT("Colour"), Colour);
	return true;
}

void UWTCFigure::Pose(const FWTCStance& S) { if (UWTCFigureAnim* A = Cast<UWTCFigureAnim>(GetAnimInstance())) A->Stance = S; }

void UWTCFigure::SetShirt(const FLinearColor& C) { if (C.Equals(Colour, 0.0005f)) return; Colour = C; Colour.A = 1.f; if (Shirt) Shirt->SetVectorParameterValue(TEXT("Colour"), Colour); }

void UWTCFigure::LightFor(float Dt, const FVector& Chest)
{
	const UWTCSite* Site = GetWorld() ? GetWorld()->GetSubsystem<UWTCSite>() : nullptr; if (!Site) return;
	const bool bFirst = Skins.IsEmpty(); if (bFirst) for (int32 K = 0; K < GetNumMaterials(); ++K) if (UMaterialInstanceDynamic* M = CreateDynamicMaterialInstance(K)) Skins.Add(M);
	if (LightIn -= Dt; LightIn <= 0.f) { LightIn = 0.2f; Site->LightAt(Chest, GetOwner(), Light); }
	static const FName NAMES[6] = { TEXT("LightXP"), TEXT("LightXN"), TEXT("LightYP"), TEXT("LightYN"), TEXT("LightZP"), TEXT("LightZN") };
	for (int32 K = 0; K < 6; ++K) { const FLinearColor C = bFirst ? Light[K] : FMath::CInterpTo(LightNow[K], Light[K], Dt, 8.f); if (!bFirst && C.Equals(LightNow[K], 0.01f)) continue; LightNow[K] = C; for (UMaterialInstanceDynamic* M : Skins) if (M) M->SetVectorParameterValue(NAMES[K], C); }
}

const TArray<FColor>& UWTCFigure::Shirts()
{
	static const TArray<FColor> S = { FColor(0xe6, 0xe5, 0xdf), FColor(0x9d, 0xb8, 0xd6), FColor(0x2f, 0x4a, 0x7a), FColor(0x1c, 0x26, 0x3c), FColor(0x7a, 0x1f, 0x22), FColor(0xc2, 0x5a, 0x2a), FColor(0xd2, 0xa8, 0x3c), FColor(0x3d, 0x5e, 0x3c), FColor(0x3f, 0x79, 0x78), FColor(0x6a, 0x4a, 0x78), FColor(0x8b, 0x73, 0x55), FColor(0x2a, 0x2a, 0x2c) }; return S;
}

void UWTCFigure::FitSkeleton(USkeleton* Bones, USkeletalMesh* Body)
{
#if WITH_EDITOR
	if (!Bones || !Body) return; Bones->Modify(); Bones->UpdateReferencePoseFromMesh(Body);
	for (int32 K = 0; K < Bones->GetReferenceSkeleton().GetRawBoneNum(); ++K) Bones->SetBoneTranslationRetargetingMode(K, EBoneTranslationRetargetingMode::Animation);
	Bones->MarkPackageDirty();
#endif
}

// ------------------------------------------------------------------------------------------------ oneself, on the LAN page

AWTCMirror::AWTCMirror()
{
	PrimaryActorTick.bCanEverTick = true; PrimaryActorTick.bTickEvenWhenPaused = true; SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Root")));
	Figure = CreateDefaultSubobject<UWTCFigure>(TEXT("Figure")); Figure->SetupAttachment(RootComponent); Figure->PrimaryComponentTick.bTickEvenWhenPaused = true; Figure->VisibilityBasedAnimTickOption = EVisibilityBasedAnimTickOption::AlwaysTickPoseAndRefreshBones; Figure->bEnableUpdateRateOptimizations = false;
	Eye = CreateDefaultSubobject<USceneCaptureComponent2D>(TEXT("Eye")); Eye->SetupAttachment(RootComponent); Eye->SetRelativeLocation(FVector(560.f, 0.f, 101.f)); Eye->SetRelativeRotation(FRotator(-0.9f, 180.f, 0.f)); Eye->FOVAngle = 13.0f; Eye->bCaptureEveryFrame = true; Eye->bCaptureOnMovement = false; Eye->bAlwaysPersistRenderingState = true;
	Eye->PrimitiveRenderMode = ESceneCapturePrimitiveRenderMode::PRM_UseShowOnlyList; Eye->CaptureSource = ESceneCaptureSource::SCS_FinalColorLDR; Eye->PrimaryComponentTick.bTickEvenWhenPaused = true;
	for (auto Set : { &FEngineShowFlags::SetGlobalIllumination, &FEngineShowFlags::SetFog, &FEngineShowFlags::SetAtmosphere, &FEngineShowFlags::SetMotionBlur, &FEngineShowFlags::SetBloom, &FEngineShowFlags::SetVolumetricFog, &FEngineShowFlags::SetDirectionalLights, &FEngineShowFlags::SetSkyLighting, &FEngineShowFlags::SetPostProcessMaterial, &FEngineShowFlags::SetLumenReflections, &FEngineShowFlags::SetLumenGlobalIllumination }) (Eye->ShowFlags.*Set)(false);
	FPostProcessSettings& P = Eye->PostProcessSettings; P.bOverride_AutoExposureMethod = true; P.AutoExposureMethod = EAutoExposureMethod::AEM_Manual; P.bOverride_AutoExposureApplyPhysicalCameraExposure = true; P.AutoExposureApplyPhysicalCameraExposure = false; P.bOverride_AutoExposureBias = true; P.AutoExposureBias = 0.f; P.bOverride_VignetteIntensity = true; P.VignetteIntensity = 0.f; P.bOverride_AmbientOcclusionIntensity = true; P.AmbientOcclusionIntensity = 0.7f;
	// v2.21.10 (the user: the preview "looks like the sun is 5 ft from the character"): the lit view's own volume, unbound, reached in here too: its curve that lifts what is dim (AWTCSite), its glow, its local exposure.  A studio with its own four lamps
	// takes none of them
	P.bOverride_AutoExposureBiasCurve = true; P.AutoExposureBiasCurve = nullptr; P.bOverride_AutoExposureMinBrightness = P.bOverride_AutoExposureMaxBrightness = true; P.AutoExposureMinBrightness = P.AutoExposureMaxBrightness = 0.f; P.bOverride_BloomIntensity = true; P.BloomIntensity = 0.f; P.bOverride_LensFlareIntensity = true; P.LensFlareIntensity = 0.f;
	P.bOverride_LocalExposureHighlightContrastScale = P.bOverride_LocalExposureShadowContrastScale = true; P.LocalExposureHighlightContrastScale = P.LocalExposureShadowContrastScale = 1.f; P.bOverride_BlueCorrection = true; P.BlueCorrection = 0.6f; P.bOverride_ColorSaturation = P.bOverride_ColorContrast = P.bOverride_ColorGamma = P.bOverride_ColorGain = true;
	// (a studio's grey paper: the floor he stands on, the wall behind)
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Sheet(TEXT("/Engine/BasicShapes/Plane.Plane")); static ConstructorHelpers::FObjectFinder<UMaterialInterface> Paper(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
	for (int32 K = 0; K < 2; ++K) { UStaticMeshComponent* C = CreateDefaultSubobject<UStaticMeshComponent>(K ? TEXT("Wall") : TEXT("Floor")); C->SetupAttachment(RootComponent); C->SetStaticMesh(Sheet.Object); C->SetMaterial(0, Paper.Object); C->SetCollisionEnabled(ECollisionEnabled::NoCollision); C->SetRelativeScale3D(FVector(12.0, 12.0, 1.0)); if (K) { C->SetRelativeLocation(FVector(-260, 0, 500)); C->SetRelativeRotation(FRotator(-90.f, 0.f, 0.f)); } else C->SetRelativeLocation(FVector(330, 0, 0)); Paper_.Add(C); }
	struct FLamp { FVector At; float Cd; float Kelvin; }; int32 N = 0;
	for (const FLamp& L : { FLamp{ FVector(260, -170, 290), 40.f, 5600.f }, FLamp{ FVector(280, 220, 160), 17.f, 6500.f }, FLamp{ FVector(-120, 190, 290), 26.f, 7000.f }, FLamp{ FVector(330, 0, 60), 9.f, 6300.f } })
	{
		USpotLightComponent* S = CreateDefaultSubobject<USpotLightComponent>(*FString::Printf(TEXT("Lamp%d"), N++)); S->SetupAttachment(RootComponent); S->SetRelativeLocation(L.At); S->SetRelativeRotation((FVector(0, 0, 105) - L.At).Rotation()); S->SetIntensityUnits(ELightUnits::Candelas); S->SetIntensity(L.Cd); S->SetOuterConeAngle(40.f); S->SetInnerConeAngle(25.f); S->SetAttenuationRadius(900.f); S->SetSourceRadius(25.f); S->bUseTemperature = true; S->SetTemperature(L.Kelvin); S->SetCastShadows(N != 4);
	}
}

void AWTCMirror::BeginPlay()
{
	Super::BeginPlay(); Figure->Dress();
	Picture = NewObject<UTextureRenderTarget2D>(this); Picture->ClearColor = FLinearColor::Black; Picture->InitCustomFormat(WIDE, TALL, PF_FloatR11G11B10, false); Picture->UpdateResourceImmediate(true); Eye->TextureTarget = Picture; Eye->ShowOnlyComponent(Figure);
	for (UStaticMeshComponent* C : Paper_) { Eye->ShowOnlyComponent(C); if (UMaterialInstanceDynamic* M = C->CreateDynamicMaterialInstance(0)) M->SetVectorParameterValue(TEXT("Color"), FLinearColor(0.035f, 0.037f, 0.042f)); }
}

void AWTCMirror::Tick(float Dt)
{
	Super::Tick(Dt); Clock += Dt; Touched -= Dt; if (Touched <= 0.f) Yaw = FMath::FInterpTo(Yaw, 24.f * FMath::Sin(Clock * 0.35f), Dt, 0.8f);
	Figure->SetRelativeRotation(FRotator(0.f, Yaw - 90.f, 0.f)); Figure->Pose(FWTCStance());
}

void AWTCMirror::SetShirt(const FLinearColor& C) { Figure->SetShirt(C); }
