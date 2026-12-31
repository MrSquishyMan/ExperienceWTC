// v2.7.7: the main menu and the pause menu, from the browser viewer's (src/ui/menu.ts, v2.0.22 on): the title over a column of buttons on
// the left (Explore, Experience, Options, Exit; paused: Resume, Options, Main menu), a panel beside them, a shade that darkens the left of the
// view (the whole view when paused), the version and the credits at the bottom.  Slate in C++ (text in git): no widget assets.
// v2.7.8: Options has its tabs, as the viewer's: Graphics (a preset, the resolution and Unreal's quality groups) and Controls (the
// frame-rate limit, the window, field of view, view bobbing, the info overlay, walking speed, the mouse, the keys), each row a choice of
// buttons or a slider, kept between sessions (WTCSettings).  The info overlay is drawn here too: top left over the walk.
// v2.7.9: the viewer's other tabs: Layers (each layer shown or hidden, each building system working or not, as the viewer's table with its
// switches) and Audio (Master and the five categories); Graphics' first row is the view (lit, or the plain colours).  The interface's
// sounds, as the viewer's: a tick when the pointer comes onto a button or switch, a click when one is chosen (Slate's button sounds).
// v2.8.9: the clock, top left over the walk and the menus: the time of day, dragged left and right as a slider (SWTCClock, WTCClock).
// v2.14.11: the LAN page (WTCLan): L from the walk or the menus, or its button: the name others see; host (the code to give them, who is here) or join (a
// place for the code)
#pragma once

#include "CoreMinimal.h"
#include "Sound/SlateSound.h"
#include "Widgets/SCompoundWidget.h"

class AWTCPlayerController;

class SWTCMenu : public SCompoundWidget
{
public:
	enum class EMode : uint8 { Off, Main, Pause };
	enum class EPanel : uint8 { None, Experience, Options, Credits, Lan };

	SLATE_BEGIN_ARGS(SWTCMenu) {}
		SLATE_ARGUMENT(TWeakObjectPtr<AWTCPlayerController>, Owner)
		SLATE_ARGUMENT(FString, Version)
	SLATE_END_ARGS()

	void Construct(const FArguments& InArgs);

	/** v2.18.5: the layers and systems, over the walk */
	void ShowSystems(bool bOn);
	void SystemsAt(int32 Tab, const TArray<FString>& Groups) { SystemsTab = FMath::Clamp(Tab, 0, 6); for (const FString& G : Groups) Opened.Add(G.ToLower()); }
	bool IsSystemsOpen() const { return bSystems && Mode == EMode::Off; }

	void SetMode(EMode InMode) { if (InMode == EMode::Main && Mode != EMode::Main) Veil = HOLD + FADE; Mode = InMode; bSystems = false; Panel = EPanel::None; bLanFromWalk = false; }
	EMode GetMode() const { return Mode; }
	void OpenPanel(EPanel InPanel) { Panel = InPanel; }
	/** Options' tab: 0 Graphics, 1 Layers, 2 Audio, 3 Controls */
	void SetOptionsTab(int32 Tab) { OptionsTab = FMath::Clamp(Tab, 0, 3); }
	int32 GetOptionsTab() const { return OptionsTab; }
	/** a tab's index by its name ("graphics", "layers", "audio", "controls"; else Graphics), and its name */
	static int32 TabIndex(const FString& Name);
	static FString TabName(int32 Index);
	/** (the LAN page opened by L in the walk: back into the walk) */
	void ClosePanel();
	void OpenLan(bool bFromWalk);
	EPanel GetPanel() const { return Panel; }

	/** v2.8.9, for the scripts: the pointer on the clock (AWTCPlayerController::PointAtClock) */
	FString PointAtClock(const FString& Kind, float Amount);

	virtual bool SupportsKeyboardFocus() const override { return true; }
	/** Esc: closes an open panel; on the pause menu itself, back into the walk (as the viewer, v2.0.40) */
	virtual FReply OnKeyDown(const FGeometry& MyGeometry, const FKeyEvent& InKeyEvent) override;

private:
	TWeakObjectPtr<AWTCPlayerController> Owner;
	FString Version;
	EMode Mode = EMode::Off;
	/** v2.19.0 (the user: "Menu could use a fade-in as opposed to current cut from black to full"): seconds of the black over the main menu still to go: whole for HOLD, then clearing over FADE */
	static constexpr float HOLD = 0.35f, FADE = 1.6f;
	float Veil = 0.f;
	virtual void Tick(const FGeometry& G, const double Now, const float Dt) override;
	EPanel Panel = EPanel::None;
	int32 OptionsTab = 0;
	TSharedPtr<class SWTCClock> Clock;
	bool bLanFromWalk = false;
	TSharedPtr<class SEditableTextBox> NameBox, CodeBox;
	TSharedRef<SWidget> LanPage();
	TSharedRef<SWidget> TextBox(TSharedPtr<class SEditableTextBox>& Box, const FText& Hint, int32 Most, TFunction<void(const FString&, bool)> OnDone);
	void KeepName(const FString& Name);
	/** v2.20.16 (the user: "in the lan menu (L) you should see a preview of yourself and get to pick your shirt color"): oneself while the page is open, the shirts under it */
	TWeakObjectPtr<class AWTCMirror> Mirror;
	FSlateBrush Oneself;
	bool bTurning = false;
	/** the LAN page's "Visitor Permissions" are folded out */
	bool bPermits = false;
	void TendMirror();
	TSharedRef<SWidget> SelfBox();

	struct FChoice { float Value; FText Label; bool bState = false; };   // bState: shown when it holds, not chosen (a preset's "Custom")

	TSharedRef<SWidget> NavButton(const FText& Label, TFunction<void()> OnClick, bool bInMain, bool bInPause, bool bDim = false);
	TSharedRef<SWidget> PanelPage(const FText& Title, TArray<TSharedRef<SWidget>> Body);
	TSharedRef<SWidget> Para(const FText& Text, bool bNote = false);
	TSharedRef<SWidget> BackButton();
	TSharedRef<SWidget> FootButton(const FText& Label, TFunction<void()> OnClick);

	// Options
	TSharedRef<SWidget> OptionsPage();
	TSharedRef<SWidget> GraphicsRows();
	TSharedRef<SWidget> LayersRows();
	TSharedRef<SWidget> AudioRows();
	/** a place in the systems' tree: its switch's name, what it is called, how deep, whether others are under it */
	struct FPlace { FString Name, Label; int32 Depth = 0; bool bGroup = false; };
	bool bSystems = false;
	int32 SystemsTab = 0;
	TSet<FString> Opened;
	TArray<FString> AllNames;
	TMap<FString, TArray<FPlace>> Places;
	TSharedPtr<class SBox> SystemsBox;
	void ReadPlaces();
	TSharedRef<SWidget> SystemsPanel();
	TSharedRef<SWidget> SystemsPage(const FString& Layer, const FText& Note, bool bWorks);
	TSharedRef<SWidget> SmallButton(const FText& Label, TFunction<void()> OnClick);
	TSharedRef<SWidget> ControlsRows();
	TSharedRef<SWidget> TabButton(const FText& Label, int32 Index);
	TSharedRef<SWidget> Row(const FText& Label, TSharedRef<SWidget> Control, const FText& Note = FText::GetEmpty());
	TSharedRef<SWidget> Seg(const FString& Option, const TArray<FChoice>& Choices);
	TSharedRef<SWidget> Levels(const FString& Option);   // Low, Medium, High, Epic
	TSharedRef<SWidget> Range(const FString& Option, float Min, float Max, float Step, TFunction<FString(float)> Fmt);
	/** the viewer's switch (.tg): an option 0 or 1; a disabled one shows its state and cannot change (Structural, always shown) */
	TSharedRef<SWidget> Toggle(const FString& Option, bool bEnabled = true);
	float Get(const FString& Option) const;

	/** the interface's sounds (the owner's: WTCAudio), given to every button: Hover the tick, Click the click */
	FSlateSound Ticked, Click;
	TOptional<FSlateSound> Hover(bool bOn = true) const { return bOn ? TOptional<FSlateSound>(Ticked) : TOptional<FSlateSound>(FSlateSound()); }
	TOptional<FSlateSound> Chosen(bool bOn = true) const { return bOn ? TOptional<FSlateSound>(Click) : TOptional<FSlateSound>(FSlateSound()); }
};
