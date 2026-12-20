#include "WTCMenu.h"

#include "WTCPlayerController.h"
#include "WTCSettings.h"
#include "Brushes/SlateRoundedBoxBrush.h"
#include "Rendering/DrawElements.h"
#include "Styling/CoreStyle.h"
#include "Widgets/Images/SImage.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Input/SSlider.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/Layout/SScrollBox.h"
#include "Widgets/Layout/SWidgetSwitcher.h"
#include "Widgets/Layout/SWrapBox.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/SLeafWidget.h"
#include "Widgets/SNullWidget.h"
#include "Widgets/SOverlay.h"
#include "Widgets/Text/STextBlock.h"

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
	const FSlateBrush* SegOff() { static const FSlateRoundedBoxBrush B(FLinearColor::Transparent, 3.f, FLinearColor(1.f, 1.f, 1.f, 0.16f), 1.f); return &B; }
	const FSlateBrush* SegOn() { static const FSlateRoundedBoxBrush B(FLinearColor(FColor(0xc9, 0xb9, 0x8f)), 3.f, FLinearColor(FColor(0xc9, 0xb9, 0x8f)), 1.f); return &B; }
	TSharedRef<SWidget> Line(float Alpha) { return SNew(SBox).HeightOverride(1.f)[SNew(SImage).Image(White()).ColorAndOpacity(FLinearColor(1.f, 1.f, 1.f, Alpha))]; }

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
}

void SWTCMenu::Construct(const FArguments& InArgs)
{
	Owner = InArgs._Owner;
	Version = InArgs._Version;

	// the buttons: those of the main menu and those of the pause menu in one column, each shown in its own
	TSharedRef<SVerticalBox> Nav = SNew(SVerticalBox);
	auto Add = [&Nav](TSharedRef<SWidget> W) { Nav->AddSlot().AutoHeight().Padding(0.f, 2.f)[W]; };
	Add(NavButton(INVTEXT("Explore"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->Explore(); }, true, false));
	Add(NavButton(INVTEXT("Resume"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->Resume(); }, false, true));
	Add(NavButton(INVTEXT("Experience"), [this] { OpenPanel(EPanel::Experience); }, true, false, true));   // dim: nothing of September 11 is built yet
	Add(NavButton(INVTEXT("Options"), [this] { OpenPanel(EPanel::Options); }, true, true));
	Add(NavButton(INVTEXT("Main menu"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->ShowMainMenu(); }, false, true));
	Add(NavButton(INVTEXT("Exit"), [this] { if (AWTCPlayerController* O = Owner.Get()) O->ExitGame(); }, true, false));

	auto Main = [this] { return Mode == EMode::Main ? EVisibility::Visible : EVisibility::Collapsed; };

	ChildSlot
	[
		SNew(SOverlay)
		.Visibility(EVisibility::SelfHitTestInvisible)

		// v2.7.8: the info overlay, top left over the walk (src/index.html #hud): version, frame rate, position and elevation
		+ SOverlay::Slot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(10.f)
		[
			SNew(SBorder).Visibility_Lambda([this] { const AWTCPlayerController* O = Owner.Get(); return O && Mode == EMode::Off && O->IsInfoShown() ? EVisibility::HitTestInvisible : EVisibility::Collapsed; })
			.BorderImage(White()).BorderBackgroundColor(Hex(10, 10, 12, 0.62f)).Padding(FMargin(10.f, 8.f))
			[
				SNew(STextBlock).Font(Font(TEXT("Mono"), 12.f)).ColorAndOpacity(TextC()).LineHeightPercentage(1.15f)
				.Text_Lambda([this] { const AWTCPlayerController* O = Owner.Get(); return FText::FromString(O ? O->GetInfoText() : FString()); })
			]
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
			SNew(SBox).WidthOverride(640.f)
			.Visibility_Lambda([this] { return Panel == EPanel::None ? EVisibility::Collapsed : EVisibility::Visible; })
			[
				SNew(SBorder).BorderImage(White()).BorderBackgroundColor(Hex(14, 15, 18, 0.9f)).Padding(FMargin(22.f, 18.f))
				[
					SNew(SWidgetSwitcher).WidgetIndex_Lambda([this] { return FMath::Max(0, static_cast<int32>(Panel) - 1); })
					+ SWidgetSwitcher::Slot()
					[
						PanelPage(INVTEXT("EXPERIENCE"), {
							Para(INVTEXT("The Experience mode is not built yet: none of its September 11 features exist. It will be a level of its own, loaded when chosen, as Explore is.")),
							Para(INVTEXT("Its sounds will have their own volume under Options, Audio."), true) })
					]
					+ SWidgetSwitcher::Slot()
					[
						OptionsPage()
					]
					+ SWidgetSwitcher::Slot()
					[
						PanelPage(INVTEXT("CREDITS"), {
							Para(INVTEXT("1 World Trade Center: a walkable reconstruction, modelled plate by plate from the original construction drawings (the drawing books in the project's references).")),
							Para(INVTEXT("Rendering: Unreal Engine 5.9 (Epic Games), real-time light with Lumen, Nanite geometry and virtual shadow maps. The sun stands where it stood on 11 September 2001 at 8:00 in the morning.")),
							Para(FText::FromString(FString::Printf(TEXT("Version %s."), *Version)), true) })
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
			SNew(SButton).Visibility_Lambda(Main).IsFocusable(false)
			.ButtonStyle(&FCoreStyle::Get().GetWidgetStyle<FButtonStyle>("NoBorder")).ContentPadding(FMargin(0.f))
			.OnClicked_Lambda([this] { OpenPanel(EPanel::Credits); return FReply::Handled(); })
			[
				SNew(STextBlock).Text(INVTEXT("Credits")).Font(Font(TEXT("Regular"), 13.f, 40)).ColorAndOpacity(Hex(0xc9, 0xc4, 0xb8, 0.75f))
			]
		]
		]
	];
}

TSharedRef<SWidget> SWTCMenu::NavButton(const FText& Label, TFunction<void()> OnClick, bool bInMain, bool bInPause, bool bDim)
{
	// the viewer's: upper case, a gold line on the left and the label moved in when the pointer is on it
	TSharedRef<TWeakPtr<SButton>> Self = MakeShared<TWeakPtr<SButton>>();
	auto Hovered = [Self] { const TSharedPtr<SButton> B = Self->Pin(); return B.IsValid() && B->IsHovered(); };
	TSharedRef<SButton> B = SNew(SButton)
		.ButtonStyle(&FCoreStyle::Get().GetWidgetStyle<FButtonStyle>("NoBorder"))
		.ContentPadding(FMargin(0.f))
		.IsFocusable(false)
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
	TSharedRef<SButton> B = SNew(SButton)
		.ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false)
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
			+ SHorizontalBox::Slot().AutoWidth().Padding(2.f, 0.f, 0.f, 0.f)[TabButton(INVTEXT("Controls"), 1)]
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
	return SNew(SButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false)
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
		TSharedRef<SButton> B = SNew(SButton).ButtonStyle(Plain()).ContentPadding(FMargin(0.f)).IsFocusable(false)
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
			.SliderBarColor(FLinearColor(1.f, 1.f, 1.f, 0.25f)).SliderHandleColor(Gold())
			.Value_Lambda([this, Option] { return Get(Option); })
			.OnValueChanged_Lambda([this, Option](float V) { if (AWTCPlayerController* O = Owner.Get()) O->SetOptionLive(Option, V, false); })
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

TSharedRef<SWidget> SWTCMenu::ControlsRows()
{
	// the viewer's Controls (src/ui/menu.ts controls())
	TSharedRef<SVerticalBox> V = SNew(SVerticalBox);
	auto Add = [&V](TSharedRef<SWidget> W) { V->AddSlot().AutoHeight()[W]; };
	Add(Row(INVTEXT("Frame rate limit"), Seg(TEXT("fps"), { { 30.f, INVTEXT("30") }, { 60.f, INVTEXT("60") }, { 120.f, INVTEXT("120") }, { -1.f, INVTEXT("Display") }, { 0.f, INVTEXT("None") } }),
		INVTEXT("frames a second at most. Display: the screen's own rate (vertical sync).")));
	Add(Row(INVTEXT("Display"), Seg(TEXT("display"), { { 0.f, INVTEXT("Windowed") }, { 1.f, INVTEXT("Fullscreen") } }),
		INVTEXT("fullscreen is borderless, at the screen's own resolution.")));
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
		"W A S D    walk    Shift run    Space jump\n"
		"Ctrl, C    crouch\n"
		"G          fly (Space up, Ctrl down, Shift fast)"))));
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

FReply SWTCMenu::OnKeyDown(const FGeometry& MyGeometry, const FKeyEvent& InKeyEvent)
{
	if (InKeyEvent.GetKey() == EKeys::Escape && !InKeyEvent.IsRepeat())
	{
		if (Panel != EPanel::None) ClosePanel();
		else if (Mode == EMode::Pause) { if (AWTCPlayerController* O = Owner.Get()) O->Resume(); }
		return FReply::Handled();
	}
	return SCompoundWidget::OnKeyDown(MyGeometry, InKeyEvent);
}
