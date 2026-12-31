#include "WTCMenu.h"
#include "WTCFigure.h"
#include "Engine/TextureRenderTarget2D.h"

#include "WTCCharacter.h"
#include "WTCPlayerController.h"
#include "WTCClock.h"
#include "WTCLan.h"
#include "WTCSettings.h"
#include "WTCWays.h"
#include "Brushes/SlateRoundedBoxBrush.h"
#include "Engine/Engine.h"
#include "Engine/GameViewportClient.h"
#include "EngineUtils.h"
#include "Fonts/FontMeasure.h"
#include "GameFramework/PlayerState.h"
#include "Kismet/GameplayStatics.h"
#include "Framework/Application/SlateApplication.h"
#include "Rendering/DrawElements.h"
#include "Styling/CoreStyle.h"
#include "Widgets/Images/SImage.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Input/SEditableTextBox.h"
#include "Widgets/Input/SSlider.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/Layout/SUniformGridPanel.h"
#include "Widgets/Layout/SScrollBox.h"
#include "Widgets/Layout/SWidgetSwitcher.h"
#include "Widgets/Layout/SWrapBox.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/SLeafWidget.h"
#include "Widgets/SNullWidget.h"
#include "Widgets/SOverlay.h"
#include "Widgets/SViewport.h"
#include "Widgets/Text/STextBlock.h"

DEFINE_LOG_CATEGORY_STATIC(LogWTCMenu, Log, All);

namespace
{
	// the viewer's colours (src/ui/menu.ts, CSS hex: sRGB) and sizes (CSS px; a Slate font size is in points, 3/4 of a px)
	FLinearColor Hex(uint8 R, uint8 G, uint8 B, float A = 1.f) { FLinearColor L(FColor(R, G, B)); L.A = A; return L; }
	FLinearColor TextC() { return Hex(0xeb, 0xe8, 0xe1); }
	FLinearColor NavC() { return Hex(0xd9, 0xd5, 0xcb); }
	FLinearColor Gold() { return Hex(0xc9, 0xb9, 0x8f); }
	FLinearColor SmallC() { return Hex(0xa9, 0xa4, 0x97); }
	FLinearColor NoteC() { return Hex(0x8d, 0x89, 0x7f); }
	FLinearColor BodyC() { return Hex(0xcf, 0xca, 0xbe); }
	FLinearColor VerC() { return Hex(0x9d, 0x99, 0x8f); }
	FLinearColor KeysC() { return Hex(0xbd, 0xb8, 0xac); }
	FLinearColor Shade(float A) { return Hex(6, 7, 9, A); }

	FSlateFontInfo Font(const TCHAR* Face, float CssPx, int32 Spacing = 0)
	{
		FSlateFontInfo F = FCoreStyle::GetDefaultFontStyle(FName(Face), CssPx * 0.75f);
		F.LetterSpacing = Spacing;   // in thousandths of an em (CSS letter-spacing .14em = 140)
		return F;
	}
	const FSlateBrush* White() { return FCoreStyle::Get().GetBrush("WhiteBrush"); }
	const FButtonStyle* Plain() { return &FCoreStyle::Get().GetWidgetStyle<FButtonStyle>("NoBorder"); }
	// the viewer's choice buttons (.seg button): a 1 px outline, rounded 3 px; the chosen one gold
	const FSlateBrush* DotBrush() { static const FSlateRoundedBoxBrush B(FLinearColor::White, 2.f); return &B; }
	const FSlateBrush* SegOff() { static const FSlateRoundedBoxBrush B(FLinearColor::Transparent, 3.f, FLinearColor(1.f, 1.f, 1.f, 0.16f), 1.f); return &B; }
	const FSlateBrush* SegOn() { static const FSlateRoundedBoxBrush B(FLinearColor(FColor(0xc9, 0xb9, 0x8f)), 3.f, FLinearColor(FColor(0xc9, 0xb9, 0x8f)), 1.f); return &B; }
	TSharedRef<SWidget> Line(float Alpha) { return SNew(SBox).HeightOverride(1.f)[SNew(SImage).Image(White()).ColorAndOpacity(FLinearColor(1.f, 1.f, 1.f, Alpha))]; }
	// v2.7.9: the viewer's switch (.tg): 34 x 18 px, round; dark grey off, gold on; its knob 14 px, light off, dark on
	const FSlateBrush* TgOff() { static const FSlateRoundedBoxBrush B(FLinearColor(FColor(0x3a, 0x3b, 0x40)), 9.f); return &B; }
	const FSlateBrush* TgOn() { static const FSlateRoundedBoxBrush B(FLinearColor(FColor(0xc9, 0xb9, 0x8f)), 9.f); return &B; }
	const FSlateBrush* KnobOff() { static const FSlateRoundedBoxBrush B(FLinearColor(FColor(0xdd, 0xdd, 0xdd)), 7.f); return &B; }
	const FSlateBrush* KnobOn() { static const FSlateRoundedBoxBrush B(FLinearColor(FColor(0x11, 0x11, 0x11)), 7.f); return &B; }

	/** the shade behind the menu: the left of the view darkened, fading out by 560 px (the whole view at 55% when paused) */
	class SWTCShade : public SLeafWidget
	{
	public:
		SLATE_BEGIN_ARGS(SWTCShade) {}
			SLATE_ATTRIBUTE(bool, Full)
		SLATE_END_ARGS()

		void Construct(const FArguments& InArgs) { Full = InArgs._Full; }
		virtual FVector2D ComputeDesiredSize(float) const override { return FVector2D::ZeroVector; }
		virtual int32 OnPaint(const FPaintArgs&, const FGeometry& G, const FSlateRect&, FSlateWindowElementList& Out, int32 Layer, const FWidgetStyle&, bool) const override
		{
			const FVector2D Size = G.GetLocalSize();
			if (Full.Get())
			{
				FSlateDrawElement::MakeBox(Out, Layer, G.ToPaintGeometry(), White(), ESlateDrawEffect::None, Shade(0.55f));
				return Layer;
			}
			const float W = FMath::Min(560.f, static_cast<float>(Size.X) * 0.92f);
			TArray<FSlateGradientStop> S;
			S.Add(FSlateGradientStop(FVector2f(0.f, 0.f), Shade(0.86f)));
			S.Add(FSlateGradientStop(FVector2f(W * 0.62f, 0.f), Shade(0.66f)));
			S.Add(FSlateGradientStop(FVector2f(W, 0.f), Shade(0.f)));
			FSlateDrawElement::MakeGradient(Out, Layer, G.ToPaintGeometry(FVector2D(W, Size.Y), FSlateLayoutTransform()), S, Orient_Vertical);
			return Layer;
		}

	private:
		TAttribute<bool> Full;
	};

	/** v2.14.11: the other players' names over their heads, seen through the walls too, as the old project's: how one finds the other in a basement;
	 *  not over who crouches (v2.18.4, the user) */
	class SWTCNames : public SLeafWidget
	{
	public:
		SLATE_BEGIN_ARGS(SWTCNames) {}
			SLATE_ARGUMENT(TWeakObjectPtr<AWTCPlayerController>, Owner)
		SLATE_END_ARGS()

		void Construct(const FArguments& InArgs) { Owner = InArgs._Owner; SetCanTick(false); }
		virtual FVector2D ComputeDesiredSize(float) const override { return FVector2D::ZeroVector; }
		virtual bool ComputeVolatility() const override { return true; }
		virtual int32 OnPaint(const FPaintArgs&, const FGeometry& G, const FSlateRect&, FSlateWindowElementList& Out, int32 Layer, const FWidgetStyle&, bool) const override
		{
			const AWTCPlayerController* O = Owner.Get();
			if (!O || O->GetNetMode() == NM_Standalone || !FSlateApplication::IsInitialized()) return Layer;
			const FSlateFontInfo F = Font(TEXT("Regular"), 14.f);
			const TSharedRef<FSlateFontMeasure> M = FSlateApplication::Get().GetRenderer()->GetFontMeasureService();
			for (TActorIterator<AWTCCharacter> It(O->GetWorld()); It; ++It)
			{
				const APlayerState* P = It->GetPlayerState();
				if (It->IsLocallyControlled() || !P || !It->ShowsName()) continue;
				const FVector Head = It->GetActorLocation() + FVector(0.0, 0.0, It->GetSimpleCollisionHalfHeight() + 22.0);
				FVector2D At;
				if (!UGameplayStatics::ProjectWorldToScreen(O, Head, At, false)) continue;
				const FString N = P->GetPlayerName();
				const FVector2D S(M->Measure(N, F)), Box = S + FVector2D(14.0, 6.0), L = At / G.Scale - FVector2D(Box.X * 0.5, Box.Y);
				FSlateDrawElement::MakeBox(Out, Layer, G.ToPaintGeometry(Box, FSlateLayoutTransform(L)), White(), ESlateDrawEffect::None, Hex(10, 10, 12, 0.55f));
				FSlateDrawElement::MakeText(Out, Layer + 1, G.ToPaintGeometry(S, FSlateLayoutTransform(L + FVector2D(7.0, 3.0))), N, F, ESlateDrawEffect::None, TextC());
			}
			return Layer + 1;
		}

	private:
		TWeakObjectPtr<AWTCPlayerController> Owner;
	};

	/** v2.7.14: a button that keeps the sounds it is given: Unreal 5.9's own applies its style once more at the end of its construction, the style's
	 *  sounds (none) with it, so every button of the menus was silent */
	class SVoicedButton : public SButton
	{
	public:
		void Construct(const FArguments& A) { SButton::Construct(A); SetHoveredSound(A._HoveredSoundOverride); SetClickedSound(A._ClickedSoundOverride); }
	};
}

/** v2.8.9: the clock: the time of day as text, itself the slider: dragged right for later, left for earlier, 10 s for each count of the mouse (times
 *  the mouse sensitivity, as looking round); the wheel over it, 10 s a notch.  The pointer is taken in while it is dragged, so that no edge of the
 *  screen stops it, and stands on the clock again after. */
class SWTCClock : public SCompoundWidget
{
public:
	SLATE_BEGIN_ARGS(SWTCClock) {}
		SLATE_ARGUMENT(TWeakObjectPtr<AWTCPlayerController>, Owner)
	SLATE_END_ARGS()

	void Construct(const FArguments& InArgs)
	{
		Owner = InArgs._Owner;
		ChildSlot
		[
			SNew(SBorder).BorderImage(White()).BorderBackgroundColor(Hex(10, 10, 12, 0.62f)).Padding(FMargin(10.f, 6.f))
			[
				SNew(STextBlock).Font(Font(TEXT("Mono"), 18.f))
				.ColorAndOpacity_Lambda([this] { return FSlateColor(bHeld || IsHovered() ? Gold() : TextC()); })
				.Text_Lambda([this] { const AWTCPlayerController* O = Owner.Get(); return FText::FromString(O ? O->GetClockText() : FString()); })
			]
		];
	}

	virtual FReply OnMouseButtonDown(const FGeometry&, const FPointerEvent& E) override
	{
		if (E.GetEffectingButton() != EKeys::LeftMouseButton) return FReply::Unhandled();
		bHeld = true; Rest = 0.f; Grabbed = E.GetScreenSpacePosition();
		if (const AWTCPlayerController* O = Owner.Get()) From = O->GetClockText();
		return Keep(FReply::Handled().CaptureMouse(SharedThis(this)).UseHighPrecisionMouseMovement(SharedThis(this)).PreventThrottling());
	}
	virtual FReply OnMouseMove(const FGeometry&, const FPointerEvent& E) override
	{
		if (!bHeld || !HasMouseCapture()) return FReply::Unhandled();
		Rest += static_cast<float>(E.GetCursorDelta().X) * UWTCSettings::Read().MouseSensitivity;
		const int32 Steps = FMath::TruncToInt(Rest);
		Rest -= Steps;
		Turn(Steps);
		return FReply::Handled();
	}
	virtual FReply OnMouseButtonUp(const FGeometry&, const FPointerEvent& E) override
	{
		if (!bHeld || E.GetEffectingButton() != EKeys::LeftMouseButton) return FReply::Unhandled();
		bHeld = false;
		if (const AWTCPlayerController* O = Owner.Get()) UE_LOG(LogWTCMenu, Display, TEXT("the clock dragged from %s to %s"), *From, *O->GetClockText());
		return Keep(FReply::Handled().ReleaseMouseCapture().SetMousePos(Grabbed.IntPoint()));
	}
	virtual void OnMouseCaptureLost(const FCaptureLostEvent&) override { bHeld = false; }
	virtual FReply OnMouseWheel(const FGeometry&, const FPointerEvent& E) override
	{
		Turn(FMath::RoundToInt(E.GetWheelDelta()));
		return FReply::Handled();
	}
	virtual FCursorReply OnCursorQuery(const FGeometry&, const FPointerEvent&) const override
	{
		return FCursorReply::Cursor(bHeld ? EMouseCursor::None : EMouseCursor::ResizeLeftRight);
	}

private:
	TWeakObjectPtr<AWTCPlayerController> Owner;
	bool bHeld = false;
	float Rest = 0.f;
	FString From;
	FVector2D Grabbed = FVector2D::ZeroVector;

	void Turn(int32 Steps)
	{
		if (AWTCPlayerController* O = Owner.Get(); O && Steps) O->SetTimeOfDay(O->GetTimeOfDay() + Steps * UWTCClock::STEP);
	}
	/** in the walk the keys stay the view's (Slate would give them to the menu under the pointer: no walking, no Tab, no Esc until a click) */
	FReply Keep(FReply R) const
	{
		const AWTCPlayerController* O = Owner.Get();
		const TSharedPtr<SViewport> V = O && O->IsWalking() && GEngine && GEngine->GameViewport ? GEngine->GameViewport->GetGameViewportWidget() : nullptr;
		return V.IsValid() ? R.SetUserFocus(V.ToSharedRef(), EFocusCause::Mouse) : R;
	}
};

FString SWTCMenu::PointAtClock(const FString& Kind, float Amount)
{
	if (!Clock.IsValid() || !FSlateApplication::IsInitialized()) return FString();
	FSlateApplication& A = FSlateApplication::Get();
	const FGeometry& G = Clock->GetTickSpaceGeometry();
	const FVector2D At(G.LocalToAbsolute(G.GetLocalSize() * 0.5f)), Off = At + FVector2D(500.0, 300.0);
	const TSet<FKey> None, Down({ EKeys::LeftMouseButton });
	const FModifierKeysState K;
	A.ProcessApplicationActivationEvent(true);   // (as WTCBench's: in the background nothing holds a press)
	if (Kind == TEXT("hover")) A.ProcessMouseMoveEvent(FPointerEvent(0u, At, Off, None, EKeys::Invalid, 0.f, K));
	else if (Kind == TEXT("press")) { A.ProcessMouseMoveEvent(FPointerEvent(0u, At, At, None, EKeys::Invalid, 0.f, K)); A.ProcessMouseButtonDownEvent(nullptr, FPointerEvent(0u, At, At, Down, EKeys::LeftMouseButton, 0.f, K)); }
	else if (Kind == TEXT("drag")) A.ProcessMouseMoveEvent(FPointerEvent(0u, 0u, At, At, FVector2D(Amount, 0.0), Down, K));
	else if (Kind == TEXT("release")) A.ProcessMouseButtonUpEvent(FPointerEvent(0u, At, At, None, EKeys::LeftMouseButton, 0.f, K));
	else if (Kind == TEXT("wheel")) A.ProcessMouseWheelOrGestureEvent(FPointerEvent(0u, At, At, None, EKeys::MouseWheelAxis, Amount, K), nullptr);
	else if (Kind == TEXT("leave")) A.ProcessMouseMoveEvent(FPointerEvent(0u, Off, At, None, EKeys::Invalid, 0.f, K));
	const TSharedPtr<SWidget> F = A.GetUserFocusedWidget(0);
	const TSharedPtr<SViewport> V = GEngine && GEngine->GameViewport ? GEngine->GameViewport->GetGameViewportWidget() : nullptr;
	return FString::Printf(TEXT("hovered %d held %d focus %s"), Clock->IsHovered() ? 1 : 0, Clock->HasMouseCapture() ? 1 : 0,
		!F.IsValid() ? TEXT("none") : F == V ? TEXT("viewport") : F.Get() == this ? TEXT("menu") : *F->GetTypeAsString());
}

void SWTCMenu::Construct(const FArguments& InArgs)
{
	Owner = InArgs._Owner;
	Version = InArgs._Version;
	if (const AWTCPlayerController* O = Owner.Get()) { Ticked = O->GetMenuSound(false); Click = O->GetMenuSound(true); }

	// the buttons: those of the main menu and those of the pause menu in one column, each shown in its own
	TSharedRef<SVerticalBox> Nav = SNew(SVerticalBox);
	auto Add = [&Nav](TSharedRef<SWidget> W) { Nav->AddSlot().AutoHeight().Padding(0.f, 2.f)[W]; };
	Add(NavButton(INVTEXT("Explore"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->Explore(); }, true, false));
	Add(NavButton(INVTEXT("Resume"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->Resume(); }, false, true));
	Add(NavButton(INVTEXT("Experience"), [this] { OpenPanel(EPanel::Experience); }, true, false, true));   // dim: nothing of September 11 is built yet
	Add(NavButton(INVTEXT("Options"), [this] { OpenPanel(EPanel::Options); }, true, true));
	Add(NavButton(INVTEXT("LAN"), [this] { OpenLan(false); }, true, true));
	Add(NavButton(INVTEXT("Main menu"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->ShowMainMenu(); }, false, true));
	Add(NavButton(INVTEXT("Exit"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->ExitGame(); }, true, false));

	auto Main = [this] { return Mode == EMode::Main ? EVisibility::Visible : EVisibility::Collapsed; };

	ChildSlot
	[
		SNew(SOverlay)
		.Visibility(EVisibility::SelfHitTestInvisible)

		+ SOverlay::Slot()
		[
			SNew(SBox).Visibility_Lambda([this] { return Mode == EMode::Off ? EVisibility::HitTestInvisible : EVisibility::Collapsed; })[SNew(SWTCNames).Owner(Owner)]
		]

		// v2.15.23, the user: "just a little dot with low opacity so its not intrusive but still helps"
		+ SOverlay::Slot().HAlign(HAlign_Center).VAlign(VAlign_Center)
		[
			SNew(SBox).WidthOverride(4.f).HeightOverride(4.f)
			.Visibility_Lambda([this] { const AWTCCharacter* C = Owner.IsValid() ? Cast<AWTCCharacter>(Owner->GetPawn()) : nullptr; return Owner.IsValid() && Mode == EMode::Off && !(C && C->GetPerson() == 2) ? EVisibility::HitTestInvisible : EVisibility::Collapsed; })   // (v2.20.16: nothing is pointed at in the view from the front)
			[ SNew(SImage).Image(DotBrush()).ColorAndOpacity(FLinearColor(1.f, 1.f, 1.f, 0.35f)) ]
		]

		// v2.7.10: what E does here, under the middle of the view (src/main.ts hint): its top at 58% of the height
		+ SOverlay::Slot()
		[
			SNew(SVerticalBox).Visibility(EVisibility::HitTestInvisible)
			+ SVerticalBox::Slot().FillHeight(0.58f) [ SNullWidget::NullWidget ]
			+ SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Center)
			[
				SNew(SBorder).Visibility_Lambda([this] { const AWTCPlayerController* O = Owner.Get(); return O && Mode == EMode::Off && !O->GetHintText().IsEmpty() ? EVisibility::HitTestInvisible : EVisibility::Collapsed; })
				.BorderImage(White()).BorderBackgroundColor(Hex(10, 12, 15, 0.6f)).Padding(FMargin(12.f, 6.f))
				[
					SNew(STextBlock).Font(Font(TEXT("Regular"), 13.f)).ColorAndOpacity(TextC())
					.Text_Lambda([this] { const AWTCPlayerController* O = Owner.Get(); return FText::FromString(O ? O->GetHintText() : FString()); })
				]
			]
			+ SVerticalBox::Slot().FillHeight(0.42f) [ SNullWidget::NullWidget ]
		]

		+ SOverlay::Slot()
		[
		SNew(SOverlay)
		.Visibility_Lambda([this] { return Mode == EMode::Off ? EVisibility::Collapsed : EVisibility::SelfHitTestInvisible; })

		+ SOverlay::Slot()
		[
			SNew(SWTCShade).Full_Lambda([this] { return Mode == EMode::Pause; }).Visibility(EVisibility::HitTestInvisible)
		]

		// the title over the buttons, on the left
		+ SOverlay::Slot().HAlign(HAlign_Left).VAlign(VAlign_Center).Padding(90.f, 0.f, 0.f, 0.f)
		[
			SNew(SBox).WidthOverride(300.f)
			[
				SNew(SVerticalBox)
				+ SVerticalBox::Slot().AutoHeight()
				[
					SNew(STextBlock).Text(INVTEXT("WORLD\nTRADE\nCENTER")).Font(Font(TEXT("Light"), 30.f, 220)).ColorAndOpacity(TextC()).LineHeightPercentage(1.15f)
				]
				+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 10.f, 0.f, 0.f)
				[
					SNew(STextBlock).Text(FText::FromString(FString::Printf(TEXT("A WALKABLE RECONSTRUCTION  \u00B7  V%s"), *Version)))
					.Font(Font(TEXT("Regular"), 11.f, 180)).ColorAndOpacity(SmallC())
				]
				+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 34.f, 0.f, 0.f)
				[
					Nav
				]
			]
		]

		// the panel beside the buttons
		+ SOverlay::Slot().HAlign(HAlign_Left).VAlign(VAlign_Center).Padding(420.f, 0.f, 24.f, 0.f)
		[
			SNew(SBox).WidthOverride_Lambda([this] { return FOptionalSize(Panel == EPanel::Lan ? 860.f : 640.f); })
			.Visibility_Lambda([this] { return Panel == EPanel::None ? EVisibility::Collapsed : EVisibility::Visible; })
			[
				SNew(SBorder).BorderImage(White()).BorderBackgroundColor(Hex(14, 15, 18, 0.9f)).Padding(FMargin(22.f, 18.f))
				[
					SNew(SWidgetSwitcher).WidgetIndex_Lambda([this] { return FMath::Max(0, static_cast<int32>(Panel) - 1); })
					+ SWidgetSwitcher::Slot()
					[
						PanelPage(INVTEXT("EXPERIENCE"), {
							Para(INVTEXT("The Experience mode is not built yet: none of its September 11 features exist. It will be a level of its own, loaded when chosen, as Explore is.")),
							Para(INVTEXT("Its sounds already have their own volume under Options, Audio."), true) })
					]
					+ SWidgetSwitcher::Slot()
					[
						OptionsPage()
					]
					+ SWidgetSwitcher::Slot()
					[
						PanelPage(INVTEXT("CREDITS"), {
							Para(INVTEXT("1 World Trade Center: a walkable reconstruction, modelled plate by plate from the original construction drawings (the drawing books in the project's references).")),
							Para(INVTEXT("Rendering: Unreal Engine 5.9 (Epic Games), real-time light with Lumen, Nanite geometry and virtual shadow maps. The sun stands where it stood on 11 September 2001 at the hour the clock shows, 8:00 in the morning at the start.")),
							Para(FText::FromString(FString::Printf(TEXT("Version %s."), *Version)), true) })
					]
					+ SWidgetSwitcher::Slot()
					[
						LanPage()
					]
				]
			]
		]

		// the main menu's foot: what this is on the left, the credits on the right
		+ SOverlay::Slot().HAlign(HAlign_Left).VAlign(VAlign_Bottom).Padding(22.f, 0.f, 0.f, 16.f)
		[
			SNew(STextBlock).Visibility_Lambda(Main)
			.Text(INVTEXT("the structure as drawn  \u00B7  plates, columns and trees from the original drawing books"))
			.Font(Font(TEXT("Regular"), 11.f, 60)).ColorAndOpacity(VerC())
		]
		+ SOverlay::Slot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(0.f, 0.f, 22.f, 16.f)
		[
			SNew(SVoicedButton).Visibility_Lambda(Main).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen())
			.ButtonStyle(&FCoreStyle::Get().GetWidgetStyle<FButtonStyle>("NoBorder")).ContentPadding(FMargin(0.f))
			.OnClicked_Lambda([this] { OpenPanel(EPanel::Credits); return FReply::Handled(); })
			[
				SNew(STextBlock).Text(INVTEXT("Credits")).Font(Font(TEXT("Regular"), 13.f, 40)).ColorAndOpacity(Hex(0xc9, 0xc4, 0xb8, 0.75f))
			]
		]
		]

		// v2.18.5: the layers and systems, on the right over the walk
		+ SOverlay::Slot().HAlign(HAlign_Right).VAlign(VAlign_Fill).Padding(0.f, 14.f, 14.f, 14.f)
		[
			SAssignNew(SystemsBox, SBox).WidthOverride(470.f).Visibility_Lambda([this] { return IsSystemsOpen() ? EVisibility::SelfHitTestInvisible : EVisibility::Collapsed; })
		]

		// v2.8.9: the clock, top left over everything (the walk, the menus); v2.7.8: the info overlay under it over the walk (src/index.html #hud):
		// version, frame rate, position and elevation
		+ SOverlay::Slot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(10.f)
		[
			SNew(SVerticalBox).Visibility(EVisibility::SelfHitTestInvisible)
			+ SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Left)
			[
				SAssignNew(Clock, SWTCClock).Owner(Owner)
			]
			+ SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Left).Padding(0.f, 6.f, 0.f, 0.f)
			[
				SNew(SBorder).Visibility_Lambda([this] { const AWTCPlayerController* O = Owner.Get(); return O && Mode == EMode::Off && O->IsInfoShown() ? EVisibility::HitTestInvisible : EVisibility::Collapsed; })
				.BorderImage(White()).BorderBackgroundColor(Hex(10, 10, 12, 0.62f)).Padding(FMargin(10.f, 8.f))
				[
					SNew(STextBlock).Font(Font(TEXT("Mono"), 12.f)).ColorAndOpacity(TextC()).LineHeightPercentage(1.15f)
					.Text_Lambda([this] { const AWTCPlayerController* O = Owner.Get(); return FText::FromString(O ? O->GetInfoText() : FString()); })
				]
			]
		]

		// v2.19.0: the black the main menu comes out of
		+ SOverlay::Slot()
		[
			SNew(SImage).Image(White()).Visibility_Lambda([this] { return Mode == EMode::Main && Veil > 0.f ? EVisibility::HitTestInvisible : EVisibility::Collapsed; })
			.ColorAndOpacity_Lambda([this] { return FLinearColor(0.f, 0.f, 0.f, FMath::SmoothStep(0.f, 1.f, Veil / FADE)); })
		]
	];
}

void SWTCMenu::Tick(const FGeometry& G, const double Now, const float Dt)
{
	TendMirror();
	SCompoundWidget::Tick(G, Now, Dt);
	// (a long frame while the level still comes in takes no more than a thirtieth of a second off it)
	if (Mode == EMode::Main && Veil > 0.f) Veil = FMath::Max(0.f, Veil - FMath::Min(Dt, 1.f / 30.f));
}

TSharedRef<SWidget> SWTCMenu::NavButton(const FText& Label, TFunction<void()> OnClick, bool bInMain, bool bInPause, bool bDim)
{
	// the viewer's: upper case, a gold line on the left and the label moved in when the pointer is on it
	TSharedRef<TWeakPtr<SButton>> Self = MakeShared<TWeakPtr<SButton>>();
	auto Hovered = [Self] { const TSharedPtr<SButton> B = Self->Pin(); return B.IsValid() && B->IsHovered(); };
	TSharedRef<SButton> B = SNew(SVoicedButton)
		.ButtonStyle(&FCoreStyle::Get().GetWidgetStyle<FButtonStyle>("NoBorder"))
		.ContentPadding(FMargin(0.f))
		.IsFocusable(false)
		.HoveredSoundOverride(Hover(!bDim)).ClickedSoundOverride(Chosen())   // (no tick for a dim one, as the viewer)
		.OnClicked_Lambda([OnClick] { OnClick(); return FReply::Handled(); })
		.Visibility_Lambda([this, bInMain, bInPause] { return (Mode == EMode::Main && bInMain) || (Mode == EMode::Pause && bInPause) ? EVisibility::Visible : EVisibility::Collapsed; })
		[
			SNew(SHorizontalBox)
			+ SHorizontalBox::Slot().AutoWidth()
			[
				SNew(SBox).WidthOverride(2.f)
				[
					SNew(SImage).Image(White()).ColorAndOpacity_Lambda([Hovered] { return FSlateColor(Hovered() ? Gold() : FLinearColor::Transparent); })
				]
			]
			+ SHorizontalBox::Slot().AutoWidth()
			[
				SNew(SBox).Padding_Lambda([Hovered] { return FMargin(Hovered() ? 22.f : 16.f, 9.f, 0.f, 9.f); })
				[
					SNew(STextBlock).Text(FText::FromString(Label.ToString().ToUpper())).Font(Font(TEXT("Regular"), 19.f, 140))
					.ColorAndOpacity_Lambda([Hovered] { return FSlateColor(Hovered() ? FLinearColor::White : NavC()); })
				]
			]
		];
	*Self = B;
	if (bDim) B->SetRenderOpacity(0.45f);
	return B;
}

TSharedRef<SWidget> SWTCMenu::Para(const FText& Text, bool bNote)
{
	return SNew(SBox).Padding(FMargin(0.f, 0.f, 0.f, 10.f))
	[
		SNew(STextBlock).Text(Text).AutoWrapText(true).Font(Font(TEXT("Regular"), 14.f)).ColorAndOpacity(bNote ? NoteC() : BodyC())
	];
}

TSharedRef<SWidget> SWTCMenu::BackButton()
{
	return FootButton(INVTEXT("Back"), [this] { ClosePanel(); });
}

TSharedRef<SWidget> SWTCMenu::FootButton(const FText& Label, TFunction<void()> OnClick)
{
	TSharedRef<TWeakPtr<SButton>> Self = MakeShared<TWeakPtr<SButton>>();
	auto Hovered = [Self] { const TSharedPtr<SButton> B = Self->Pin(); return B.IsValid() && B->IsHovered(); };
	TSharedRef<SButton> B = SNew(SVoicedButton)
		.ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen())
		.OnClicked_Lambda([OnClick] { OnClick(); return FReply::Handled(); })
		[
			SNew(SBorder).BorderImage(White()).Padding(FMargin(14.f, 7.f))
			.BorderBackgroundColor_Lambda([Hovered] { return FSlateColor(Hex(0xc9, 0xb9, 0x8f, Hovered() ? 0.35f : 0.12f)); })
			[
				SNew(STextBlock).Text(FText::FromString(Label.ToString().ToUpper())).Font(Font(TEXT("Regular"), 12.f, 120))
				.ColorAndOpacity_Lambda([Hovered] { return FSlateColor(Hovered() ? FLinearColor::White : TextC()); })
			]
		];
	*Self = B;
	return B;
}

// ---------------------------------------------------------------------------------------------------------------------- Options (v2.7.8)

float SWTCMenu::Get(const FString& Option) const
{
	const AWTCPlayerController* O = Owner.Get();
	return O ? O->GetOption(Option) : UWTCSettings::Read().GetOption(Option);
}

TSharedRef<SWidget> SWTCMenu::OptionsPage()
{
	// the viewer's (src/ui/menu.ts options()): tabs over the rows, Defaults and Back at the foot
	return SNew(SVerticalBox)
		+ SVerticalBox::Slot().AutoHeight()
		[
			SNew(SHorizontalBox)
			+ SHorizontalBox::Slot().AutoWidth()[TabButton(INVTEXT("Graphics"), 0)]
			+ SHorizontalBox::Slot().AutoWidth().Padding(2.f, 0.f, 0.f, 0.f)[TabButton(INVTEXT("Layers"), 1)]
			+ SHorizontalBox::Slot().AutoWidth().Padding(2.f, 0.f, 0.f, 0.f)[TabButton(INVTEXT("Audio"), 2)]
			+ SHorizontalBox::Slot().AutoWidth().Padding(2.f, 0.f, 0.f, 0.f)[TabButton(INVTEXT("Controls"), 3)]
		]
		+ SVerticalBox::Slot().AutoHeight()[Line(0.1f)]
		+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 8.f, 0.f, 0.f)
		[
			SNew(SBox).MaxDesiredHeight(660.f)
			[
				SNew(SScrollBox)
				+ SScrollBox::Slot().Padding(0.f, 0.f, 8.f, 0.f)
				[
					SNew(SWidgetSwitcher).WidgetIndex_Lambda([this] { return OptionsTab; })
					+ SWidgetSwitcher::Slot()[GraphicsRows()]
					+ SWidgetSwitcher::Slot()[LayersRows()]
					+ SWidgetSwitcher::Slot()[AudioRows()]
					+ SWidgetSwitcher::Slot()[ControlsRows()]
				]
			]
		]
		+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 16.f, 0.f, 0.f)
		[
			SNew(SHorizontalBox)
			+ SHorizontalBox::Slot().AutoWidth()[FootButton(INVTEXT("Defaults"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->ResetOptions(); })]
			+ SHorizontalBox::Slot().FillWidth(1.f)[SNullWidget::NullWidget]
			+ SHorizontalBox::Slot().AutoWidth()[BackButton()]
		];
}

TSharedRef<SWidget> SWTCMenu::TabButton(const FText& Label, int32 Index)
{
	auto On = [this, Index] { return OptionsTab == Index; };
	return SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen())
		.OnClicked_Lambda([this, Index] { OptionsTab = Index; return FReply::Handled(); })
		[
			SNew(SVerticalBox)
			+ SVerticalBox::Slot().AutoHeight().Padding(14.f, 8.f)
			[
				SNew(STextBlock).Text(FText::FromString(Label.ToString().ToUpper())).Font(Font(TEXT("Regular"), 12.f, 140))
				.ColorAndOpacity_Lambda([On] { return FSlateColor(On() ? FLinearColor::White : SmallC()); })
			]
			+ SVerticalBox::Slot().AutoHeight()
			[
				SNew(SBox).HeightOverride(2.f)[SNew(SImage).Image(White()).ColorAndOpacity_Lambda([On] { return FSlateColor(On() ? Gold() : FLinearColor::Transparent); })]
			]
		];
}

TSharedRef<SWidget> SWTCMenu::Row(const FText& Label, TSharedRef<SWidget> Control, const FText& Note)
{
	// the viewer's .row: the label in a 170 px column, the control beside it, a note under the control, a faint line under the row
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox)
		+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 7.f, 0.f, 0.f)
		[
			SNew(SHorizontalBox)
			+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)
			[
				SNew(SBox).WidthOverride(170.f)[SNew(STextBlock).Text(Label).Font(Font(TEXT("Regular"), 14.f)).ColorAndOpacity(NavC())]
			]
			+ SHorizontalBox::Slot().FillWidth(1.f).VAlign(VAlign_Center).Padding(14.f, 0.f, 0.f, 0.f)[Control]
		];
	if (!Note.IsEmpty())
		V->AddSlot().AutoHeight().Padding(184.f, 5.f, 0.f, 0.f)[SNew(STextBlock).Text(Note).AutoWrapText(true).Font(Font(TEXT("Regular"), 11.5f)).ColorAndOpacity(NoteC())];
	V->AddSlot().AutoHeight().Padding(0.f, 7.f, 0.f, 0.f)[Line(0.05f)];
	return V;
}

TSharedRef<SWidget> SWTCMenu::Seg(const FString& Option, const TArray<FChoice>& Choices)
{
	TSharedRef<SWrapBox> Box = SNew(SWrapBox).UseAllottedSize(true).InnerSlotPadding(FVector2D(4.f, 4.f));
	for (const FChoice& C : Choices)
	{
		const float V = C.Value;
		auto On = [this, Option, V] { return FMath::IsNearlyEqual(Get(Option), V, 0.01f); };
		TSharedRef<SButton> B = SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false)
			.HoveredSoundOverride(Hover(!C.bState)).ClickedSoundOverride(Chosen(!C.bState))
			.Cursor(C.bState ? EMouseCursor::Default : EMouseCursor::Hand)
			.OnClicked_Lambda([this, Option, V, bState = C.bState] { if (AWTCPlayerController* O = Owner.Get(); O && !bState) O->SetOption(Option, V); return FReply::Handled(); })
			[
				SNew(SBorder).Padding(FMargin(10.f, 4.f)).BorderBackgroundColor(FLinearColor::White)
				.BorderImage_Lambda([On] { return On() ? SegOn() : SegOff(); })
				[
					SNew(STextBlock).Text(C.Label).Font(Font(TEXT("Regular"), 12.f))
					.ColorAndOpacity_Lambda([On] { return FSlateColor(On() ? Hex(0x11, 0x11, 0x11) : BodyC()); })
				]
			];
		if (C.bState) B->SetRenderOpacity(0.5f);
		Box->AddSlot()[B];
	}
	return Box;
}

TSharedRef<SWidget> SWTCMenu::Levels(const FString& Option)
{
	return Seg(Option, { { 0.f, INVTEXT("Low") }, { 1.f, INVTEXT("Medium") }, { 2.f, INVTEXT("High") }, { 3.f, INVTEXT("Epic") } });
}

TSharedRef<SWidget> SWTCMenu::Range(const FString& Option, float Min, float Max, float Step, TFunction<FString(float)> Fmt)
{
	// a slider (the viewer's input type=range): applied while it moves, written to the settings file when let go
	return SNew(SHorizontalBox)
		+ SHorizontalBox::Slot().FillWidth(1.f).VAlign(VAlign_Center)
		[
			SNew(SSlider).MinValue(Min).MaxValue(Max).StepSize(Step).MouseUsesStep(true).IsFocusable(false)
			.SliderBarColor(FLinearColor(1.f, 1.f, 1.f, 0.45f))   // (v2.7.9: from 0.25, which was hard to see).SliderHandleColor(Gold())
			.Value_Lambda([this, Option] { return Get(Option); })
			.OnValueChanged_Lambda([this, Option](float V) { if (AWTCPlayerController* O = Owner.Get()) O->SetOptionLive(Option, V, false); })
			.OnMouseCaptureBegin_Lambda([this] { if (FSlateApplication::IsInitialized()) FSlateApplication::Get().PlaySound(Click); })
			.OnMouseCaptureEnd_Lambda([] { if (UWTCSettings* S = UWTCSettings::Get()) S->Save(); })
		]
		+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(10.f, 0.f, 0.f, 0.f)
		[
			SNew(SBox).MinDesiredWidth(150.f)
			[
				SNew(STextBlock).Font(Font(TEXT("Mono"), 12.f)).ColorAndOpacity(KeysC()).Justification(ETextJustify::Right)
				.Text_Lambda([this, Option, Fmt] { return FText::FromString(Fmt(Get(Option))); })
			]
		];
}

TSharedRef<SWidget> SWTCMenu::GraphicsRows()
{
	// Unreal's scalability groups (Config/DefaultScalability.ini: every preset keeps the real-time light and the shadows); the standard's
	// §9 (docs/rendering_standard.md): lower settings reduce precision, sampling and distant detail, not what the place looks like
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	auto Add = [&V](TSharedRef<SWidget> W) { V->AddSlot().AutoHeight()[W]; };
	// v2.7.9: the view (the browser viewer's, src/render/dev_view.ts)
	Add(Row(INVTEXT("View"), Seg(TEXT("view"), { { 0.f, INVTEXT("Lit") }, { 1.f, INVTEXT("True-Color") } }),
		INVTEXT("Lit: the real light, the sun of 11 September 2001 at the hour the clock shows, bounced by Lumen. True-Color: every surface in its own colour and texture, without light or shadow, its outlines drawn: for checking what is built (the settings below do not change it).")));
	// v2.21.11 (the user: both versions, "so we can either implement a toggle OR just throw 3d out entirely")
	Add(Row(INVTEXT("Water"), Seg(TEXT("water3d"), { { 0.f, INVTEXT("Light") }, { 1.f, INVTEXT("3D") } }),
		INVTEXT("Light: water spreads over the floors, fills holes and pits, runs through open doors. 3D: the same, and where it comes down near you it splashes and sloshes as a body; it asks more of the processor.")));
	Add(Row(INVTEXT("Quality preset"), Seg(TEXT("preset"), { { 0.f, INVTEXT("Low") }, { 1.f, INVTEXT("Medium") }, { 2.f, INVTEXT("High") }, { 3.f, INVTEXT("Epic") }, { -1.f, INVTEXT("Custom"), true } }),
		INVTEXT("sets everything below. Every preset keeps the real-time light and the shadows: the lower ones trace them coarser and draw fewer pixels. Epic is what the benchmark measures.")));
	Add(Row(INVTEXT("Resolution"), Seg(TEXT("resolution"), { { 50.f, INVTEXT("50%") }, { 71.f, INVTEXT("71%") }, { 87.f, INVTEXT("87%") }, { 100.f, INVTEXT("100%") } }),
		INVTEXT("the scene's pixels, of the window's: a quarter, a half, three quarters, all of them. Unreal's TSR rebuilds the full picture from them over several frames.")));
	Add(Row(INVTEXT("Indirect light"), Levels(TEXT("gi")),
		INVTEXT("the light bounced between surfaces (Lumen). Low and Medium gather it from a coarse grid of probes, High and Epic from the screen, finer; the store of lit surfaces it traces against grows with the level.")));
	Add(Row(INVTEXT("Reflections"), Levels(TEXT("reflections")),
		INVTEXT("Low: the sky's light alone; Medium: what is on the screen; High and Epic: traced by Lumen, High at half resolution.")));
	Add(Row(INVTEXT("Shadows"), Levels(TEXT("shadows")),
		INVTEXT("the sun's, in virtual shadow maps: hard-edged at Low; from Medium up softened as the sun's disc softens them, with more rays at each level.")));
	Add(Row(INVTEXT("Textures"), Levels(TEXT("textures")), INVTEXT("how much of the textures is kept in memory, and how sharp they stay seen at a slant.")));
	Add(Row(INVTEXT("View distance"), Levels(TEXT("distance")), INVTEXT("how far small things are drawn: 0.4, 0.6, 0.8 and all of the full distance.")));
	Add(Row(INVTEXT("Anti-aliasing"), Levels(TEXT("aa")), INVTEXT("TSR's work: how well edges and thin plates are rebuilt from frame to frame.")));
	Add(Row(INVTEXT("Effects"), Levels(TEXT("effects")), INVTEXT("the sky, the fog and the air's haze: fewer samples at the lower levels.")));
	Add(Row(INVTEXT("Post-processing"), Levels(TEXT("post")), INVTEXT("the exposure's meter, the glow around bright light, the tone curve's precision.")));
	return V;
}

TSharedRef<SWidget> SWTCMenu::Toggle(const FString& Option, bool bEnabled)
{
	auto On = [this, Option] { return Get(Option) >= 0.5f; };
	TSharedRef<SButton> B = SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false)
		.HoveredSoundOverride(Hover(bEnabled)).ClickedSoundOverride(Chosen(bEnabled))
		.Cursor(bEnabled ? EMouseCursor::Hand : EMouseCursor::Default)
		.OnClicked_Lambda([this, Option, On, bEnabled] { if (AWTCPlayerController* O = Owner.Get(); O && bEnabled) O->SetOption(Option, On() ? 0.f : 1.f); return FReply::Handled(); })
		[
			SNew(SBox).WidthOverride(34.f).HeightOverride(18.f)
			[
				SNew(SBorder).Padding(FMargin(0.f)).BorderBackgroundColor(FLinearColor::White)
				.BorderImage_Lambda([On] { return On() ? TgOn() : TgOff(); })
				[
					SNew(SBox).HAlign(HAlign_Left).VAlign(VAlign_Center).Padding_Lambda([On] { return FMargin(On() ? 18.f : 2.f, 0.f, 0.f, 0.f); })
					[
						SNew(SBox).WidthOverride(14.f).HeightOverride(14.f)[SNew(SImage).Image_Lambda([On] { return On() ? KnobOn() : KnobOff(); })]
					]
				]
			]
		];
	if (!bEnabled) B->SetRenderOpacity(0.35f);
	return B;
}

void SWTCMenu::ReadPlaces()
{
	Places.Reset(); AllNames.Reset();
	const AWTCPlayerController* O = Owner.Get();
	if (!O) return;
	for (TActorIterator<AWTCWays> It(O->GetWorld()); It; ++It)
		for (const FString& S : It->Systems)
		{
			FString Name, Path, Layer, Code; TArray<FString> P, C;
			if (!S.Split(TEXT("|"), &Name, &Path) || !Name.Split(TEXT("-"), &Layer, &Code)) continue;
			Path.ParseIntoArray(P, TEXT("/")); Code.ParseIntoArray(C, TEXT("_"));
			if (P.Num() != C.Num()) continue;
			AllNames.Add(Name.ToLower());
			TArray<FPlace>& L = Places.FindOrAdd(Layer);
			// (the list is in order: a group's own line before the first of what is under it)
			FString At = Layer + TEXT("-");
			for (int32 I = 0; I < P.Num(); ++I)
			{
				At += (I ? TEXT("_") : TEXT("")) + C[I];
				const FString N = At.ToLower();
				if (!L.ContainsByPredicate([&N](const FPlace& X) { return X.Name == N; })) L.Add({ N, P[I], I, I + 1 < P.Num() });
			}
		}
}

void SWTCMenu::ShowSystems(bool bOn)
{
	bSystems = bOn;
	if (bOn && SystemsBox.IsValid())
	{
		if (Places.IsEmpty())
		{
			ReadPlaces();
			for (const TPair<FString, TArray<FPlace>>& L : Places) for (const FPlace& P : L.Value) if (P.bGroup && P.Depth == 0) Opened.Add(P.Name);   // (the towers open to begin with)
		}
		SystemsBox->SetContent(SystemsPanel());
	}
}

TSharedRef<SWidget> SWTCMenu::SmallButton(const FText& Label, TFunction<void()> OnClick)
{
	return SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(6.f, 2.f)).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen())
		.OnClicked_Lambda([OnClick] { OnClick(); return FReply::Handled(); })
		[ SNew(STextBlock).Text(Label).Font(Font(TEXT("Regular"), 10.5f, 60)).ColorAndOpacity(Gold()) ];
}

TSharedRef<SWidget> SWTCMenu::SystemsPage(const FString& Layer, const FText& Note, bool bWorks)
{
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	auto Named = [](const FText& T, float Size, const FLinearColor& C) { return SNew(STextBlock).Text(T).Font(Font(TEXT("Regular"), Size)).ColorAndOpacity(C); };
	V->AddSlot().AutoHeight().Padding(0.f, 0.f, 0.f, 6.f)[SNew(STextBlock).Text(Note).AutoWrapText(true).Font(Font(TEXT("Regular"), 11.5f)).ColorAndOpacity(NoteC())];
	auto Head = [&](const FText& T, const FString& Option)
	{
		V->AddSlot().AutoHeight().Padding(0.f, 4.f)
		[
			SNew(SHorizontalBox)
			+ SHorizontalBox::Slot().FillWidth(1.f).VAlign(VAlign_Center)[Named(T, 13.f, FLinearColor::White)]
			+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(0.f, 0.f, 10.f, 0.f)[Toggle(Option)]
		];
	};
	Head(INVTEXT("Visibility"), TEXT("show.") + Layer);
	if (bWorks) Head(INVTEXT("Function"), TEXT("work.") + Layer);
	const TArray<FPlace>* L = Places.Find(Layer);
	if (!L) return V;
	V->AddSlot().AutoHeight().HAlign(HAlign_Right)[SmallButton(INVTEXT("SHOW ALL"), [this, Layer] { if (UWTCSettings* S = UWTCSettings::Get(); S && S->GetHostMask() < 0) { S->ShowAllSystems(Layer); if (AWTCPlayerController* O = Owner.Get()) { O->SetOption(TEXT("show.") + Layer, 1.f); O->ApplyToWorld(); } } })];
	V->AddSlot().AutoHeight()[Line(0.12f)];
	for (const FPlace& P : *L)
	{
		const FString N = P.Name;
		// the groups over it: it is listed while every one of them is open
		TArray<FString> Over;
		for (const FPlace& Q : *L) if (Q.bGroup && N.StartsWith(Q.Name + TEXT("_"))) Over.Add(Q.Name);
		auto Listed = [this, Over] { for (const FString& G : Over) if (!Opened.Contains(G)) return EVisibility::Collapsed; return EVisibility::SelfHitTestInvisible; };
		auto Seen = [N] { return UWTCSettings::Read().IsLayerShown(N); };
		TSharedRef<SWidget> Label = SNew(STextBlock).Text(FText::FromString(P.Label)).Font(Font(TEXT("Regular"), P.bGroup ? 13.f : 12.5f)).ColorAndOpacity_Lambda([Seen, G = P.bGroup] { return FSlateColor(!Seen() ? NoteC() : G ? TextC() : NavC()); });
		TSharedRef<SWidget> Name = P.bGroup
			? StaticCastSharedRef<SWidget>(SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f, 3.f)).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen())
				.OnClicked_Lambda([this, N] { if (Opened.Contains(N)) Opened.Remove(N); else Opened.Add(N); return FReply::Handled(); })
				[
					SNew(SHorizontalBox)
					+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(16.f)[SNew(STextBlock).Font(Font(TEXT("Regular"), 12.f)).ColorAndOpacity(Gold()).Text_Lambda([this, N] { return Opened.Contains(N) ? INVTEXT("\u2212") : INVTEXT("+"); })]]
					+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Label]
				])
			: StaticCastSharedRef<SWidget>(SNew(SBox).Padding(FMargin(16.f, 4.f, 0.f, 4.f))[Label]);
		V->AddSlot().AutoHeight()
		[
			SNew(SHorizontalBox).Visibility_Lambda(Listed)
			+ SHorizontalBox::Slot().FillWidth(1.f).HAlign(HAlign_Left).VAlign(VAlign_Center).Padding(P.Depth * 16.f, 0.f, 0.f, 0.f)[Name]
			+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(4.f, 0.f, 10.f, 0.f)[Toggle(TEXT("show.") + N)]
		];
	}
	return V;
}

TSharedRef<SWidget> SWTCMenu::SystemsPanel()
{
	struct FTab { const TCHAR* Name; TArray<TTuple<FString, FText, bool>> Pages; };
	const TArray<FTab> Tabs = {
		{ TEXT("Site & Structure"), { { TEXT("site"), INVTEXT("SITE: the ground, the rock and the slurry wall"), false }, { TEXT("structural"), INVTEXT("FRAMING"), false }, { TEXT("concrete"), INVTEXT("STRUCTURAL CONCRETE: slabs, encasements, pits, foundations"), false } } },
		{ TEXT("Architectural"), { { TEXT("architectural"), INVTEXT("ARCHITECTURAL"), false } } },
		{ TEXT("Mechanical"), { { TEXT("mechanical"), INVTEXT("MECHANICAL: a unit's switch takes its casing, fan and ductwork"), true } } },
		{ TEXT("Plumbing"), { { TEXT("plumbing"), INVTEXT("PLUMBING"), true } } },
		{ TEXT("Electrical"), { { TEXT("electrical"), INVTEXT("ELECTRICAL"), true } } },
		{ TEXT("Fire alarm"), { { TEXT("firealarm"), INVTEXT("FIRE ALARM"), true } } },
		{ TEXT("Elevators"), { { TEXT("elevators"), INVTEXT("ELEVATORS"), true } } } };
	TSharedRef<SWrapBox> Bar = SNew(SWrapBox).UseAllottedSize(true);
	TSharedRef<SWidgetSwitcher> Pages = SNew(SWidgetSwitcher).WidgetIndex_Lambda([this] { return SystemsTab; });
	for (int32 I = 0; I < Tabs.Num(); ++I)
	{
		auto On = [this, I] { return SystemsTab == I; };
		Bar->AddSlot()[SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(8.f, 5.f)).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen())
			.OnClicked_Lambda([this, I] { SystemsTab = I; return FReply::Handled(); })
			[ SNew(STextBlock).Text(FText::FromString(Tabs[I].Name)).Font(Font(TEXT("Regular"), 12.f, 40)).ColorAndOpacity_Lambda([On] { return FSlateColor(On() ? FLinearColor::White : SmallC()); }) ]];
		TSharedRef<SVerticalBox> Page = SNew(SVerticalBox);
		for (const TTuple<FString, FText, bool>& P : Tabs[I].Pages) Page->AddSlot().AutoHeight().Padding(0.f, 0.f, 0.f, 16.f)[SystemsPage(P.Get<0>(), P.Get<1>(), P.Get<2>())];
		Pages->AddSlot()[SNew(SScrollBox) + SScrollBox::Slot()[Page]];
	}
	return SNew(SBorder).BorderImage(White()).BorderBackgroundColor(Hex(14, 15, 18, 0.86f)).Padding(FMargin(16.f, 14.f))
		.OnMouseButtonDown_Lambda([](const FGeometry&, const FPointerEvent&) { return FReply::Handled(); })   // (a click on the panel is not one on the view)
		[
			SNew(SVerticalBox)
			+ SVerticalBox::Slot().AutoHeight()
			[
				SNew(SHorizontalBox)
				+ SHorizontalBox::Slot().FillWidth(1.f)[SNew(STextBlock).Text(INVTEXT("LAYERS & SYSTEMS")).Font(Font(TEXT("Regular"), 14.f, 140)).ColorAndOpacity(TextC())]
				+ SHorizontalBox::Slot().AutoWidth()[SmallButton(INVTEXT("CLOSE  (V)"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->ShowSystems(false); })]
			]
			+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 4.f, 0.f, 6.f)
			[
				SNew(STextBlock).AutoWrapText(true).Font(Font(TEXT("Regular"), 11.f)).ColorAndOpacity(NoteC())
				.Text_Lambda([] { return UWTCSettings::Read().GetHostMask() >= 0 ? INVTEXT("You are visiting: these are the host's.") : INVTEXT("You can keep walking. Click the view to look round with this open, Tab for the mouse again."); })
			]
			+ SVerticalBox::Slot().AutoHeight()
			[
				SNew(SHorizontalBox)
				+ SHorizontalBox::Slot().FillWidth(1.f).VAlign(VAlign_Center)[SNew(STextBlock).Text(INVTEXT("Master visibility")).Font(Font(TEXT("Regular"), 13.f)).ColorAndOpacity(TextC())]
				+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(0.f, 0.f, 10.f, 0.f)[Toggle(TEXT("show.master"), false)]
			]
			+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 8.f, 0.f, 4.f)[Bar]
			+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 0.f, 0.f, 8.f)[Line(0.12f)]
			+ SVerticalBox::Slot().FillHeight(1.f)[Pages]
		];
}

TSharedRef<SWidget> SWTCMenu::LayersRows()
{
	// the viewer's Layers tab (src/ui/menu.ts layers(), src/world/layers.ts): a table, each layer's name and what it holds, a switch for
	// whether it is shown, and one for whether its building system works
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	V->AddSlot().AutoHeight()
	[
		SNew(SBox).Visibility_Lambda([] { return UWTCSettings::Read().GetHostMask() >= 0 ? EVisibility::Visible : EVisibility::Collapsed; })
		[Para(INVTEXT("You are visiting: the layers and the systems are the host's. Your own are back when you leave."))]
	];
	V->AddSlot().AutoHeight()[Para(INVTEXT("All of these, with every system under them, are in the walk's own menu: press V while walking."))];
	V->AddSlot().AutoHeight()[Para(INVTEXT("Layers to show, and the building systems that work. A system can be shown without working, but not work unseen. Built so far: the structure to Floor 9; the architecture, the elevators and the mechanical, plumbing, electrical and fire alarm work of B6, B5 and B4. A hidden layer's pieces no longer stop you: hide the floor and you fall."), true)];
	auto Head = [](const FText& T, bool bCentre)
	{
		return SNew(STextBlock).Text(T).Font(Font(TEXT("Regular"), 11.f, 120)).ColorAndOpacity(SmallC()).Justification(bCentre ? ETextJustify::Center : ETextJustify::Left);
	};
	V->AddSlot().AutoHeight().Padding(0.f, 4.f, 0.f, 8.f)
	[
		SNew(SHorizontalBox)
		+ SHorizontalBox::Slot().FillWidth(1.f).Padding(6.f, 0.f)[Head(INVTEXT("LAYER"), false)]
		+ SHorizontalBox::Slot().AutoWidth()[SNew(SBox).WidthOverride(96.f)[Head(INVTEXT("VISIBLE"), true)]]
		+ SHorizontalBox::Slot().AutoWidth()[SNew(SBox).WidthOverride(96.f)[Head(INVTEXT("WORKING"), true)]]
	];
	auto Dash = []() -> TSharedRef<SWidget> { return SNew(STextBlock).Text(INVTEXT("\u2014")).Font(Font(TEXT("Regular"), 11.5f)).ColorAndOpacity(NoteC()); };
	auto Add = [&V, &Dash](const FText& Name, TAttribute<FText> Note, TSharedPtr<SWidget> Vis, TSharedPtr<SWidget> Work)
	{
		V->AddSlot().AutoHeight()[Line(0.06f)];
		V->AddSlot().AutoHeight().Padding(0.f, 8.f)
		[
			SNew(SHorizontalBox)
			+ SHorizontalBox::Slot().FillWidth(1.f).Padding(6.f, 0.f)
			[
				SNew(SVerticalBox)
				+ SVerticalBox::Slot().AutoHeight()[SNew(STextBlock).Text(Name).Font(Font(TEXT("Regular"), 13.f)).ColorAndOpacity(NavC())]
				+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 2.f, 0.f, 0.f)[SNew(STextBlock).Text(Note).AutoWrapText(true).Font(Font(TEXT("Regular"), 11.5f)).ColorAndOpacity(NoteC())]
			]
			+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Top)[SNew(SBox).WidthOverride(96.f).HAlign(HAlign_Center)[Vis.IsValid() ? Vis.ToSharedRef() : Dash()]]
			+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Top)[SNew(SBox).WidthOverride(96.f).HAlign(HAlign_Center)[Work.IsValid() ? Work.ToSharedRef() : Dash()]]
		];
	};
	Add(INVTEXT("Site"), INVTEXT("the ground, the rock and the slurry wall"), Toggle(TEXT("show.site")), nullptr);
	Add(INVTEXT("Structural: framing"), INVTEXT("the steel, the deck and the gratings"), Toggle(TEXT("show.structural")), nullptr);
	Add(INVTEXT("Structural: concrete"), INVTEXT("floor slabs, encasements, elevator pits, foundations"), Toggle(TEXT("show.concrete")), nullptr);
	Add(INVTEXT("Architectural"), INVTEXT("walls, curbs, ramps, stairs, railings, finishes, doors"), Toggle(TEXT("show.architectural")), nullptr);
	Add(INVTEXT("Elevators"), INVTEXT("cars, hoistway doors and entrances, rails, pit equipment"), Toggle(TEXT("show.elevators")), Toggle(TEXT("work.elevators")));
	Add(INVTEXT("Mechanical"), INVTEXT("fans, chillers, ducts, chilled water and steam units and piping"), Toggle(TEXT("show.mechanical")), Toggle(TEXT("work.mechanical")));
	Add(INVTEXT("Plumbing"), INVTEXT("fixtures, domestic water and sanitary piping, sprinkler / standpipe risers, pumps"), Toggle(TEXT("show.plumbing")), Toggle(TEXT("work.plumbing")));
	Add(INVTEXT("Electrical"), INVTEXT("panels, conduit, MCCs, switchgear, pull boxes, lighting fixtures"), Toggle(TEXT("show.electrical")), Toggle(TEXT("work.electrical")));
	Add(INVTEXT("Fire alarm"), INVTEXT("FA panels and devices"), Toggle(TEXT("show.firealarm")), Toggle(TEXT("work.firealarm")));
	return V;
}

TSharedRef<SWidget> SWTCMenu::AudioRows()
{
	// the viewer's Audio tab (src/ui/menu.ts audio()): Master times each category
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	auto Add = [&V](TSharedRef<SWidget> W) { V->AddSlot().AutoHeight()[W]; };
	Add(Para(INVTEXT("Only the menus have sounds for now. The other levels are kept for when theirs arrive."), true));
	auto Pct = [](float X) { return FString::Printf(TEXT("%.0f"), X * 100.f); };
	Add(Row(INVTEXT("Master"), Range(TEXT("vol.master"), 0.f, 1.f, 0.05f, Pct)));
	Add(Row(INVTEXT("Interface"), Range(TEXT("vol.interface"), 0.f, 1.f, 0.05f, Pct), INVTEXT("menu clicks")));
	Add(Row(INVTEXT("Player"), Range(TEXT("vol.player"), 0.f, 1.f, 0.05f, Pct), INVTEXT("steps, ladders, landing")));
	Add(Row(INVTEXT("Environment"), Range(TEXT("vol.environment"), 0.f, 1.f, 0.05f, Pct), INVTEXT("wind, the plaza fountain, traffic")));
	Add(Row(INVTEXT("Building"), Range(TEXT("vol.building"), 0.f, 1.f, 0.05f, Pct), INVTEXT("doors, alarms, panels, machinery")));
	Add(Row(INVTEXT("Experience"), Range(TEXT("vol.experience"), 0.f, 1.f, 0.05f, Pct), INVTEXT("aircraft and the Experience mode's other sounds")));
	return V;
}

int32 SWTCMenu::TabIndex(const FString& Name)
{
	for (int32 I = 0; I < 4; ++I) if (Name.Equals(TabName(I), ESearchCase::IgnoreCase)) return I;
	return 0;
}

FString SWTCMenu::TabName(int32 Index)
{
	static const TCHAR* N[4] = { TEXT("graphics"), TEXT("layers"), TEXT("audio"), TEXT("controls") };
	return N[FMath::Clamp(Index, 0, 3)];
}

TSharedRef<SWidget> SWTCMenu::ControlsRows()
{
	// the viewer's Controls (src/ui/menu.ts controls())
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	auto Add = [&V](TSharedRef<SWidget> W) { V->AddSlot().AutoHeight()[W]; };
	Add(Row(INVTEXT("Frame rate limit"), Seg(TEXT("fps"), { { 30.f, INVTEXT("30") }, { 60.f, INVTEXT("60") }, { 120.f, INVTEXT("120") }, { -1.f, INVTEXT("Display") }, { 0.f, INVTEXT("None") } }),
		INVTEXT("frames a second at most. Display: the screen's own rate (vertical sync).")));
	Add(Row(INVTEXT("Display"), Seg(TEXT("display"), { { 0.f, INVTEXT("Windowed") }, { 1.f, INVTEXT("Fullscreen") } }),
		INVTEXT("fullscreen is borderless, at the screen's own resolution.")));
	Add(Row(INVTEXT("Passage of time"), Seg(TEXT("day"), { { 0.f, INVTEXT("Stopped") }, { 1.f, INVTEXT("Real time") }, { 10.f, INVTEXT("10\u00D7") }, { 60.f, INVTEXT("60\u00D7") }, { 300.f, INVTEXT("300\u00D7") } }),
		INVTEXT("how fast the day goes by while you walk: at 60\u00D7 an hour takes a minute, at 300\u00D7 a day some five. It stands still on the menus. After midnight the same day begins again. A visitor's clock is the host's.")));
	Add(Row(INVTEXT("Field of view"), Range(TEXT("fov"), 45.f, 95.f, 1.f, [](float X) { return FString::Printf(TEXT("%.0f\u00B0"), X); }),
		INVTEXT("the view's height in degrees.")));
	Add(Row(INVTEXT("View bobbing"), Range(TEXT("bob"), 0.f, 1.f, 0.05f, [](float X) { return X < 0.005f ? FString(TEXT("off")) : FString::Printf(TEXT("%.0f%%"), X * 100.f); }),
		INVTEXT("the head's rise and sway as you walk.")));
	Add(Row(INVTEXT("Info overlay"), Seg(TEXT("info"), { { 1.f, INVTEXT("Shown") }, { 0.f, INVTEXT("Hidden") } }),
		INVTEXT("version, frame rate, position and elevation, top left.")));
	Add(Row(INVTEXT("Walking speed"), Range(TEXT("walk"), 2.3f, 8.8f, 0.1f, [](float X) { return FString::Printf(TEXT("%.1f ft/s \u00B7 %.1f mph"), X, X * 0.6818f); }),
		INVTEXT("running (Shift) stays 11 ft/s.")));
	Add(Row(INVTEXT("Mouse sensitivity"), Range(TEXT("sensitivity"), 0.2f, 3.f, 0.05f, [](float X) { return FString::Printf(TEXT("%.2f"), X); })));
	Add(Row(INVTEXT("Invert look"), Seg(TEXT("invert"), { { 0.f, INVTEXT("Normal") }, { 1.f, INVTEXT("Inverted") } })));
	Add(Row(INVTEXT("Keys"), SNew(STextBlock).Font(Font(TEXT("Mono"), 12.f)).ColorAndOpacity(KeysC()).LineHeightPercentage(1.3f).Text(INVTEXT(
		"click      look            Esc  pause\n"
		"Tab        free the mouse without pausing\n"
		"           (click or Tab again to look)\n"
		"           then drag the clock, top left, for\n"
		"           the time of day (the wheel: 10 s)\n"
		"W A S D    walk    Shift run    Space jump\n"
		"Ctrl       crouch          C    crawl\n"
		"G          fly (Space up, Ctrl down, Shift fast)\n"
		"F          flashlight      L    LAN\n"
		"F5         from your eyes, from behind, from\n"
		"           the front\n"
		"V          layers and systems, while walking\n"
		"E, click   use: doors, ladders (W up, S down,\n"
		"           E let go)"))));
	return V;
}

TSharedRef<SWidget> SWTCMenu::PanelPage(const FText& Title, TArray<TSharedRef<SWidget>> Body)
{
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	V->AddSlot().AutoHeight().Padding(0.f, 0.f, 0.f, 12.f)[SNew(STextBlock).Text(Title).Font(Font(TEXT("Regular"), 13.f, 160)).ColorAndOpacity(TextC())];
	for (const TSharedRef<SWidget>& W : Body) V->AddSlot().AutoHeight()[W];
	V->AddSlot().AutoHeight().HAlign(HAlign_Right).Padding(0.f, 16.f, 0.f, 0.f)[BackButton()];
	return V;
}

// ---------------------------------------------------------------------------------------------------------------------- LAN (v2.14.11)

void SWTCMenu::ClosePanel()
{
	const bool bBack = Panel == EPanel::Lan && bLanFromWalk && Mode == EMode::Pause;
	Panel = EPanel::None; bLanFromWalk = false;
	if (FSlateApplication::IsInitialized()) FSlateApplication::Get().SetKeyboardFocus(SharedThis(this));   // (out of the text box)
	if (bBack) if (AWTCPlayerController* O = Owner.Get()) O->Resume();
}

void SWTCMenu::OpenLan(bool bFromWalk)
{
	Panel = EPanel::Lan; bLanFromWalk = bFromWalk;
	if (NameBox.IsValid()) NameBox->SetText(FText::FromString(UWTCSettings::Read().PlayerName));
}

void SWTCMenu::KeepName(const FString& Name)
{
	UWTCSettings* S = UWTCSettings::Get();
	if (!S || S->PlayerName == Name) return;
	S->SetPlayerName(Name); S->Save();
	if (NameBox.IsValid()) NameBox->SetText(FText::FromString(S->PlayerName));
	const UWTCLan* L = UWTCLan::Get(Owner.Get());
	if (AWTCPlayerController* O = Owner.Get(); O && L && (L->GetState() == EWTCLan::Hosting || L->GetState() == EWTCLan::Visiting)) O->SetName(S->GetPlayerName());
}

TSharedRef<SWidget> SWTCMenu::TextBox(TSharedPtr<SEditableTextBox>& Box, const FText& Hint, int32 Most, TFunction<void(const FString&, bool)> OnDone)
{
	return SNew(SBox).WidthOverride(230.f).HAlign(HAlign_Fill)
	[
		SAssignNew(Box, SEditableTextBox).Font(Font(TEXT("Mono"), 15.f)).HintText(Hint).MaximumLength(Most).SelectAllTextWhenFocused(true)
		.BackgroundColor(Hex(0x3a, 0x3b, 0x40)).ForegroundColor(TextC()).FocusedForegroundColor(FLinearColor::White).Padding(FMargin(8.f, 5.f))
		.OnTextCommitted_Lambda([OnDone](const FText& T, ETextCommit::Type How) { if (How != ETextCommit::OnCleared) OnDone(T.ToString(), How == ETextCommit::OnEnter); })
	];
}

TSharedRef<SWidget> SWTCMenu::LanPage()
{
	auto Lan = [this] { return UWTCLan::Get(Owner.Get()); };
	auto State = [Lan] { const UWTCLan* L = Lan(); return L ? L->GetState() : EWTCLan::Off; };
	auto In = [State](std::initializer_list<EWTCLan> S) { const TArray<EWTCLan> A(S); return TAttribute<EVisibility>::CreateLambda([State, A] { return A.Contains(State()) ? EVisibility::Visible : EVisibility::Collapsed; }); };
	auto Join = [this, Lan] { if (UWTCLan* L = Lan(); L && CodeBox.IsValid()) { if (NameBox.IsValid()) KeepName(NameBox->GetText().ToString()); L->Join(CodeBox->GetText().ToString()); } };
	auto Names = [Lan] { const UWTCLan* L = Lan(); return FText::FromString(L ? FString::Join(L->GetNames(), TEXT("\n")) : FString()); };
	auto NamesRow = [this, Names] { return Row(INVTEXT("Here now"), SNew(STextBlock).Font(Font(TEXT("Regular"), 14.f)).ColorAndOpacity(TextC()).LineHeightPercentage(1.3f).Text_Lambda(Names)); };

	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	V->AddSlot().AutoHeight().Padding(0.f, 0.f, 0.f, 12.f)[SNew(STextBlock).Text(INVTEXT("LAN")).Font(Font(TEXT("Regular"), 13.f, 160)).ColorAndOpacity(TextC())];
	V->AddSlot().AutoHeight()[Row(INVTEXT("Your name"), SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth()[TextBox(NameBox, INVTEXT("Player"), 20, [this](const FString& T, bool) { KeepName(T); })],
		INVTEXT("what the others see."))];

	// neither: host, or join
	V->AddSlot().AutoHeight()
	[
		SNew(SVerticalBox).Visibility(In({ EWTCLan::Off }))
		+ SVerticalBox::Slot().AutoHeight()
		[
			Row(INVTEXT("Host"), SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth()[FootButton(INVTEXT("Host"), [this, Lan] { if (UWTCLan* L = Lan()) { if (NameBox.IsValid()) KeepName(NameBox->GetText().ToString()); L->Host(); } })],
				INVTEXT("others on this network can come into your site, by the code you will see here. Your clock and your layers are theirs too. Windows may ask once whether the game may use the network."))
		]
		+ SVerticalBox::Slot().AutoHeight()
		[
			Row(INVTEXT("Join"), SNew(SHorizontalBox)
				+ SHorizontalBox::Slot().AutoWidth()[TextBox(CodeBox, INVTEXT("the host's code"), 24, [Join](const FString& T, bool bEnter) { if (bEnter) Join(); })]
				+ SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(10.f, 0.f, 0.f, 0.f)[FootButton(INVTEXT("Join"), Join)],
				INVTEXT("the seven letters and figures on the host's screen."))
		]
	];
	// v2.21.10 (the user: "a Visitor Permissions drop down: Key Access True / False, God Mode Access True / False"): for the host, before and while hosting
	V->AddSlot().AutoHeight()
	[
		SNew(SVerticalBox).Visibility(In({ EWTCLan::Off, EWTCLan::Hosting }))
		+ SVerticalBox::Slot().AutoHeight()
		[
			Row(INVTEXT("Visitor Permissions"), SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth()
			[
				SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen()).Cursor(EMouseCursor::Hand)
				.OnClicked_Lambda([this] { bPermits = !bPermits; return FReply::Handled(); })
				[
					SNew(SBorder).BorderImage(White()).BorderBackgroundColor(Hex(0x3a, 0x3b, 0x40)).Padding(FMargin(10.f, 5.f))
					[ SNew(SBox).WidthOverride(210.f)[ SNew(SHorizontalBox)
						+ SHorizontalBox::Slot().FillWidth(1.f)[ SNew(STextBlock).Font(Font(TEXT("Regular"), 14.f)).ColorAndOpacity(TextC()).Text_Lambda([this] { const bool K = Get(TEXT("visitkeys")) >= 0.5f, G = Get(TEXT("visitgod")) >= 0.5f; return K && G ? INVTEXT("keys and god mode") : K ? INVTEXT("keys") : G ? INVTEXT("god mode") : INVTEXT("none"); }) ]
						+ SHorizontalBox::Slot().AutoWidth()[ SNew(STextBlock).Font(Font(TEXT("Regular"), 14.f)).ColorAndOpacity(NavC()).Text_Lambda([this] { return bPermits ? INVTEXT("\u25B4") : INVTEXT("\u25BE"); }) ] ] ]
				]
			])
		]
		+ SVerticalBox::Slot().AutoHeight()
		[
			SNew(SVerticalBox).Visibility_Lambda([this] { return bPermits ? EVisibility::Visible : EVisibility::Collapsed; })
			+ SVerticalBox::Slot().AutoHeight()[Row(INVTEXT("    Key Access"), Seg(TEXT("visitkeys"), { { 1.f, INVTEXT("True") }, { 0.f, INVTEXT("False") } }))]
			+ SVerticalBox::Slot().AutoHeight()[Row(INVTEXT("    God Mode"), Seg(TEXT("visitgod"), { { 1.f, INVTEXT("True") }, { 0.f, INVTEXT("False") } }), INVTEXT("you yourself always have every key."))]
		]
	];
	// hosting
	V->AddSlot().AutoHeight()
	[
		SNew(SVerticalBox).Visibility(In({ EWTCLan::Hosting }))
		+ SVerticalBox::Slot().AutoHeight()
		[
			Row(INVTEXT("Code"), SNew(STextBlock).Font(Font(TEXT("Mono"), 30.f, 60)).ColorAndOpacity(Gold())
				.Text_Lambda([Lan] { const UWTCLan* L = Lan(); return FText::FromString(L ? L->GetCode() : FString()); }), INVTEXT("the others press L in their game and type it."))
		]
		+ SVerticalBox::Slot().AutoHeight()[NamesRow()]
		+ SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Left).Padding(0.f, 14.f, 0.f, 0.f)[FootButton(INVTEXT("Stop hosting"), [Lan] { if (UWTCLan* L = Lan()) L->Stop(); })]
	];
	// on the way
	V->AddSlot().AutoHeight()
	[
		SNew(SVerticalBox).Visibility(In({ EWTCLan::Joining }))
		+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 10.f)[Para(INVTEXT("Looking for the host \u2026"))]
		+ SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Left)[FootButton(INVTEXT("Cancel"), [Lan] { if (UWTCLan* L = Lan()) L->Leave(); })]
	];
	// visiting
	V->AddSlot().AutoHeight()
	[
		SNew(SVerticalBox).Visibility(In({ EWTCLan::Visiting }))
		+ SVerticalBox::Slot().AutoHeight()[NamesRow()]
		+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 10.f, 0.f, 0.f)[Para(INVTEXT("The clock and the layers are the host's while you are here."), true)]
		+ SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Left).Padding(0.f, 6.f, 0.f, 0.f)[FootButton(INVTEXT("Leave"), [Lan] { if (UWTCLan* L = Lan()) L->Leave(); })]
	];
	// what there is to say
	V->AddSlot().AutoHeight().Padding(0.f, 12.f, 0.f, 0.f)
	[
		SNew(STextBlock).AutoWrapText(true).Font(Font(TEXT("Regular"), 13.f)).ColorAndOpacity(Gold())
		.Visibility_Lambda([Lan] { const UWTCLan* L = Lan(); return L && !L->GetMessage().IsEmpty() ? EVisibility::HitTestInvisible : EVisibility::Collapsed; })
		.Text_Lambda([Lan] { const UWTCLan* L = Lan(); return FText::FromString(L ? L->GetMessage() : FString()); })
	];
	return SNew(SVerticalBox)
	+ SVerticalBox::Slot().AutoHeight()
	[
		SNew(SHorizontalBox)
		+ SHorizontalBox::Slot().AutoWidth().Padding(0.f, 0.f, 22.f, 0.f)[SelfBox()]
		+ SHorizontalBox::Slot().FillWidth(1.f)[V]
	]
	+ SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Right).Padding(0.f, 16.f, 0.f, 0.f)[BackButton()];
}

TSharedRef<SWidget> SWTCMenu::SelfBox()
{
	Oneself.DrawAs = ESlateBrushDrawType::Image; Oneself.ImageSize = FVector2D(AWTCMirror::WIDE, AWTCMirror::TALL) * 0.5;
	auto Picked = [](int32 K) { const FColor C = UWTCSettings::Read().ShirtColour, S = UWTCFigure::Shirts()[K]; return C.A && C.R == S.R && C.G == S.G && C.B == S.B; };
	TSharedRef<SUniformGridPanel> Grid = SNew(SUniformGridPanel).SlotPadding(FMargin(2.f));
	for (int32 K = 0; K < UWTCFigure::Shirts().Num(); ++K)
		Grid->AddSlot(K % 6, K / 6)
		[
			SNew(SVoicedButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false).HoveredSoundOverride(Hover()).ClickedSoundOverride(Chosen())
			.OnClicked_Lambda([this, K] { if (UWTCSettings* S = UWTCSettings::Get()) { S->ShirtColour = UWTCFigure::Shirts()[K]; S->Save(); } return FReply::Handled(); })
			[
				SNew(SBorder).BorderImage(White()).Padding(FMargin(2.f)).BorderBackgroundColor_Lambda([Picked, K] { return FSlateColor(Picked(K) ? FLinearColor::White : Hex(0x3a, 0x3b, 0x40)); })
				[ SNew(SBox).WidthOverride(29.f).HeightOverride(22.f)[ SNew(SImage).Image(White()).ColorAndOpacity(FLinearColor(UWTCFigure::Shirts()[K])) ] ]
			]
		];
	return SNew(SBox).WidthOverride(AWTCMirror::WIDE * 0.5f)
	[
		SNew(SVerticalBox)
		+ SVerticalBox::Slot().AutoHeight()
		[
			SNew(SBorder).BorderImage(White()).BorderBackgroundColor(Hex(0x1b, 0x1d, 0x22)).Padding(FMargin(0.f)).Cursor(EMouseCursor::GrabHand)
			.OnMouseButtonDown_Lambda([this](const FGeometry&, const FPointerEvent& E) { bTurning = true; return FReply::Handled(); })
			.OnMouseButtonUp_Lambda([this](const FGeometry&, const FPointerEvent&) { bTurning = false; return FReply::Handled(); })
			.OnMouseMove_Lambda([this](const FGeometry&, const FPointerEvent& E) { if (bTurning && E.IsMouseButtonDown(EKeys::LeftMouseButton)) { if (AWTCMirror* M = Mirror.Get()) M->Turn(-0.6f * static_cast<float>(E.GetCursorDelta().X)); } else bTurning = false; return FReply::Handled(); })
			[ SNew(SBox).WidthOverride(AWTCMirror::WIDE * 0.5f).HeightOverride(AWTCMirror::TALL * 0.5f)[ SNew(SImage).Image_Lambda([this]() -> const FSlateBrush* { return Oneself.GetResourceObject() ? &Oneself : nullptr; }) ] ]
		]
		+ SVerticalBox::Slot().AutoHeight().Padding(0.f, 10.f, 0.f, 4.f)[ SNew(STextBlock).Text(INVTEXT("Your shirt")).Font(Font(TEXT("Regular"), 14.f)).ColorAndOpacity(TextC()) ]
		+ SVerticalBox::Slot().AutoHeight()[ Grid ]
	];
}

void SWTCMenu::TendMirror()
{
	AWTCPlayerController* O = Owner.Get(); const bool bWanted = O && Panel == EPanel::Lan && Mode != EMode::Off; AWTCMirror* M = Mirror.Get();
	if (!bWanted) { if (M) { Oneself.SetResourceObject(nullptr); M->Destroy(); } Mirror.Reset(); return; }
	if (!M)
	{	// far under everything: nothing of the site is near it, and it is near nothing
		FActorSpawnParameters P; P.ObjectFlags |= RF_Transient; P.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
		M = O->GetWorld()->SpawnActor<AWTCMirror>(AWTCMirror::StaticClass(), FVector(0.0, 0.0, -90000.0), FRotator::ZeroRotator, P); Mirror = M; if (M) Oneself.SetResourceObject(M->GetPicture());
	}
	if (!M) return;
	const FColor C = UWTCSettings::Read().ShirtColour; const APlayerState* S = O->PlayerState; M->SetShirt(FLinearColor(C.A ? C : UWTCFigure::Shirts()[FMath::Abs(S ? S->GetPlayerId() : 0) % UWTCFigure::Shirts().Num()]));
}

FReply SWTCMenu::OnKeyDown(const FGeometry& MyGeometry, const FKeyEvent& InKeyEvent)
{
	if (InKeyEvent.GetKey() == EKeys::Escape && !InKeyEvent.IsRepeat())
	{
		if (Panel != EPanel::None) ClosePanel();
		else if (Mode == EMode::Pause) { if (AWTCPlayerController* O = Owner.Get()) O->Resume(); }
		return FReply::Handled();
	}
	// v2.14.11: L, the LAN page, and shut again (not the letter typed into its boxes: then they have the keys, not the menu)
	if (InKeyEvent.GetKey() == EKeys::L && !InKeyEvent.IsRepeat() && Mode != EMode::Off && HasKeyboardFocus())
	{
		if (Panel == EPanel::Lan) ClosePanel(); else OpenLan(false);
		return FReply::Handled();
	}
	return SCompoundWidget::OnKeyDown(MyGeometry, InKeyEvent);
}
