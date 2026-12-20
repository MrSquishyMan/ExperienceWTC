// v2.7.7: the player's controller: the menus and the states the viewer has (src/main.ts, v2.0.22 on): the main menu over the site, the
// walk, the pause menu over the frozen walk; Tab frees the mouse without pausing (v2.0.23).  Behind the main menu the camera circles the
// site, live (v2.0.22's panorama: once in about five minutes, 560 ft out and 150 ft up, looking in between the towers; the browser had to
// make it a still in v2.0.25, Unreal's real-time light draws it as it turns).
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/PlayerController.h"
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

	/** the mouse freed without pausing (Tab), or taken back (Tab again, or a click on the view) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void SetMouseFree(bool bFree);

	/** a menu panel: "experience", "options", "credits", or "" to close it (the buttons do this; the scripts too) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void OpenMenuPanel(const FString& Which);

	/** "menu", "play" or "pause", then "/free" while the mouse is freed and "/<panel>" while one is open (for the scripts) */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	FString GetMenuState() const;

	/** the menu's Exit: the game closes */
	UFUNCTION(BlueprintCallable, Category = "WTC")
	void ExitGame();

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
	double ResumedAt = -1.0;
	float Orbit = 0.f;

	UPROPERTY()
	TObjectPtr<ACameraActor> OrbitCam;

	TSharedPtr<SWTCMenu> Menu;

	void PlaceOrbitCam();
	void MenuInput();
};
