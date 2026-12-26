// v2.7.7: the player's controller: the menus and the states the viewer has (src/main.ts, v2.0.22 on): the main menu over the site, the
// walk, the pause menu over the frozen walk; Tab frees the mouse without pausing (v2.0.23).  Behind the main menu the camera circles the
// site, live (v2.0.22's panorama: once in about five minutes, 560 ft out and 150 ft up, looking in between the towers; the browser had to
// make it a still in v2.0.25, Unreal's real-time light draws it as it turns).
// v2.7.8: the Options (WTCSettings, kept between sessions) set by name, the panel's buttons and the scripts alike; the info overlay's text.
// v2.7.9: the Options reach the site (WTCSite: the layers, the plain-colour view) and the sounds (WTCAudio) too; the menu's sounds.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/PlayerController.h"
#include "Sound/SlateSound.h"
#include "WTCPlayerController.generated.h"

class ACameraActor;
class SWTCMenu;

UCLASS()
class WTC1_API AWTCPlayerController : public APlayerController
{
	GENERATED_BODY()

public:
	AWTCPlayerController();

	/** the main menu, the camera circling the site */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void ShowMainMenu();

	/** into the walk, from the spawn (the menu's Explore) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void Explore();

	/** the pause menu over the frozen walk (Esc) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void PauseWalk();

	/** back into the walk (Resume, or Esc on the pause menu) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void Resume();

	/** v2.14.11, L: the LAN menu over the walk (WTCLan) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void OpenLan();
	/** the scripts' way: "host", "stop", "join <code>", "leave", "name <name>", or "": "<state> <code> | <names> | <message>" */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString Lan(const FString& Command);

	/** v2.14.10: how fast the day runs now (Options, while one walks; a visitor's: the host's), times real time */
	float GetDaySpeed() const;
	/** the settings reach the body (the field of view, at once also when paused), the site (layers, the view) and the sounds */
	void ApplyToWorld();

	virtual void AcknowledgePossession(APawn* P) override;

	/** v2.18.5: the layers and systems over the walk, which goes on (V; Esc or V again shuts them) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void ShowSystems(bool bOn);
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool AreSystemsOpen() const;
	/** for the scripts: at this tab (0 the site and the structure .. 6 the elevators), these groups open */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void OpenSystemsAt(int32 Tab, const TArray<FString>& Groups);

	/** the mouse freed without pausing (Tab), or taken back (Tab again, or a click on the view) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetMouseFree(bool bFree);
	/** v2.19.0 (the user: "make sure that the application locks the mouse inside the window"): is the pointer held in the game's view now */
	UFUNCTION(BlueprintCallable, Category = "WTC") bool IsMouseHeld() const;

	/** a menu panel: "experience", "options" (or "options/<tab>": graphics, layers, audio, controls), "credits", or "" to close it
	 *  (the buttons do this; the scripts too) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void OpenMenuPanel(const FString& Which);

	/** "menu", "play" or "pause", then "/free" while the mouse is freed and "/<panel>" while one is open ("/options/<tab>") (for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetMenuState() const;

	/** the menu's Exit: the game closes */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void ExitGame();

	/** an option (WTCSettings::SetOption: its names and values), applied at once and written to the settings file: what the Options panel's
	 *  buttons do; false for a name it does not know */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool SetOption(const FString& Name, float Value);

	/** an option's value (-2 for a name it does not know) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetOption(const FString& Name) const;

	/** the Options panel's Defaults */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void ResetOptions();

	/** the info overlay's lines (version, frame rate, position and elevation), shown top left in the walk when Info overlay is on */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetInfoText() const { return InfoText; }
	/** v2.7.10: what E does here (the walking body's; empty on the menus) */
	FString GetHintText() const;

	/** v2.7.9, for the scripts: the site's pieces of a layer ("" for all; WTCSite::Count): What 0 all, 1 shown, 2 stopping the body */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	int32 CountSitePieces(const FString& Layer, int32 What) const;

	/** whether the True-Color view is on, and the milliseconds its last change took */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	bool IsPlainView() const;
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetViewSwapMs() const;

	/** the interface's sounds as a button plays them: 0 the tick, 1 the click */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void PlayInterfaceSound(int32 Which);

	/** the volume a category's sounds play at now (Master x the category: "master", "interface", ...) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	float GetPlayedVolume(const FString& Category) const;

	/** what the view's centre falls on, for the scripts: "<the piece's mesh name> <the face's normal x y z> <distance, cm>", or "" (nothing within 1 km) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetLookedAt() const;

	/** v2.7.12: the eye's adaptation now (Unreal's auto exposure, read off the game's view): X the exposure as EV100 (log2 of the white
	 *  point's luminance), Y the scene's average luminance it adapts to (cd/m2); 0, 0 before the first frame */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FVector2D GetExposure() const;

	/** v2.8.9: the time of day (WTCClock), seconds after midnight, in steps of 10 s; the clock's text ("8:00:00 AM"); the sun's bearing from true
	 *  north and height, degrees */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetTimeOfDay(int32 Seconds);
	UFUNCTION(BlueprintCallable, Category = "WTC")
	int32 GetTimeOfDay() const;
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetClockText() const;
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FVector2D GetSunAngles() const;

	/** for the scripts: the pointer on the clock, as a hand has it ("hover", "press", "drag" by so many counts of the mouse, "wheel" by so many
	 *  notches, "release", "leave"); what came of it: "hovered 1 held 1 focus viewport" */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString PointAtClock(const FString& Kind, float Amount);

	/** the menu's sounds (WTCAudio): the tick when the pointer comes onto a button, the click when one is chosen */
	FSlateSound GetMenuSound(bool bClick) const;

	/** the menu's sliders: applied while dragged, written to the file when let go */
	void SetOptionLive(const FString& Name, float Value, bool bSave);
	bool IsInfoShown() const;

	bool IsWalking() const { return State == EState::Play; }
	bool IsMouseFree() const { return bMouseFree; }

protected:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type Reason) override;
	virtual void PlayerTick(float DeltaTime) override;

private:
	enum class EState : uint8 { Menu, Play, Pause };
	EState State = EState::Menu;
	bool bMouseFree = false;
	/** the pointer kept in the game's view (v2.19.0): looked at with each of Slate's ticks */
	void HoldMouse();
	FDelegateHandle Holding; bool bHeld = false;
	double ResumedAt = -1.0;
	float Orbit = 0.f;
	/** the info overlay: its text, rebuilt five times a second, and the frame times it shows (averaged over that fifth of a second) */
	FString InfoText;
	double InfoAt = 0.0, InfoSum = 0.0;
	int32 InfoFrames = 0;
	void UpdateInfo(float DeltaTime);
	/** the game stood still, unless others are in it (v2.14.11) */
	void Freeze(bool bOn);
	bool bArrived = false;
	void Arrive();

	UPROPERTY()
	TObjectPtr<ACameraActor> OrbitCam;

	TSharedPtr<SWTCMenu> Menu;

	void PlaceOrbitCam();
	void MenuInput();
};
