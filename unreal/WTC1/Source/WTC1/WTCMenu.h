// v2.7.7: the main menu and the pause menu, from the browser viewer's (src/ui/menu.ts, v2.0.22 on): the title over a column of buttons on
// the left (Explore, Experience, Options, Exit; paused: Resume, Options, Main menu), a panel beside them, a shade that darkens the left of the
// view (the whole view when paused), the version and the credits at the bottom.  Slate in C++ (text in git): no widget assets.
// The settings themselves (Options) come over in v2.7.8 / v2.7.9; the panel shows the keys meanwhile.
#pragma once

#include "CoreMinimal.h"
#include "Widgets/SCompoundWidget.h"

class AWTCPlayerController;

class SWTCMenu : public SCompoundWidget
{
public:
	enum class EMode : uint8 { Off, Main, Pause };
	enum class EPanel : uint8 { None, Experience, Options, Credits };

	SLATE_BEGIN_ARGS(SWTCMenu) {}
		SLATE_ARGUMENT(TWeakObjectPtr<AWTCPlayerController>, Owner)
		SLATE_ARGUMENT(FString, Version)
	SLATE_END_ARGS()

	void Construct(const FArguments& InArgs);

	void SetMode(EMode InMode) { Mode = InMode; Panel = EPanel::None; }
	EMode GetMode() const { return Mode; }
	void OpenPanel(EPanel InPanel) { Panel = InPanel; }
	void ClosePanel() { Panel = EPanel::None; }
	EPanel GetPanel() const { return Panel; }

	virtual bool SupportsKeyboardFocus() const override { return true; }
	/** Esc: closes an open panel; on the pause menu itself, back into the walk (as the viewer, v2.0.40) */
	virtual FReply OnKeyDown(const FGeometry& MyGeometry, const FKeyEvent& InKeyEvent) override;

private:
	TWeakObjectPtr<AWTCPlayerController> Owner;
	FString Version;
	EMode Mode = EMode::Off;
	EPanel Panel = EPanel::None;

	TSharedRef<SWidget> NavButton(const FText& Label, TFunction<void()> OnClick, bool bInMain, bool bInPause, bool bDim = false);
	TSharedRef<SWidget> PanelPage(const FText& Title, TArray<TSharedRef<SWidget>> Body);
	TSharedRef<SWidget> Para(const FText& Text, bool bNote = false);
	TSharedRef<SWidget> BackButton();
};
