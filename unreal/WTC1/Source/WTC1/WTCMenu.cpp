#include "WTCMenu.h"

#include "WTCPlayerController.h"
#include "Rendering/DrawElements.h"
#include "Styling/CoreStyle.h"
#include "Widgets/Images/SImage.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/Layout/SWidgetSwitcher.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/SLeafWidget.h"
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

	const FText Keys = INVTEXT(
		"click        look                     Esc  pause\n"
		"Tab          free the mouse without pausing (click or Tab again to look)\n"
		"W A S D      walk   Shift run   Ctrl or C crouch   Space jump\n"
		"G            fly (Space up, Ctrl down, Shift fast)");

	auto Main = [this] { return Mode == EMode::Main ? EVisibility::Visible : EVisibility::Collapsed; };

	ChildSlot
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
						PanelPage(INVTEXT("OPTIONS"), {
							Para(INVTEXT("The settings come over from the browser viewer in the next rounds: Controls and Graphics in v2.7.8, Layers and Audio in v2.7.9.")),
							SNew(STextBlock).Text(Keys).Font(Font(TEXT("Mono"), 12.f)).ColorAndOpacity(KeysC()).LineHeightPercentage(1.35f) })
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
	TSharedRef<TWeakPtr<SButton>> Self = MakeShared<TWeakPtr<SButton>>();
	auto Hovered = [Self] { const TSharedPtr<SButton> B = Self->Pin(); return B.IsValid() && B->IsHovered(); };
	TSharedRef<SButton> B = SNew(SButton)
		.ButtonStyle(&FCoreStyle::Get().GetWidgetStyle<FButtonStyle>("NoBorder")).ContentPadding(FMargin(0.f)).IsFocusable(false)
		.OnClicked_Lambda([this] { ClosePanel(); return FReply::Handled(); })
		[
			SNew(SBorder).BorderImage(White()).Padding(FMargin(14.f, 7.f))
			.BorderBackgroundColor_Lambda([Hovered] { return FSlateColor(Hex(0xc9, 0xb9, 0x8f, Hovered() ? 0.35f : 0.12f)); })
			[
				SNew(STextBlock).Text(INVTEXT("BACK")).Font(Font(TEXT("Regular"), 12.f, 120))
				.ColorAndOpacity_Lambda([Hovered] { return FSlateColor(Hovered() ? FLinearColor::White : TextC()); })
			]
		];
	*Self = B;
	return B;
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
