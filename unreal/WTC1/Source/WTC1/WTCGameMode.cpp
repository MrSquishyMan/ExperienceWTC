#include "WTCGameMode.h"
#include "WTCCharacter.h"
#include "WTCLan.h"
#include "WTCPlayerController.h"

AWTCGameMode::AWTCGameMode()
{
	GameStateClass = AWTCGameState::StaticClass();   // v2.14.11: what visitors are told
	DefaultPawnClass = AWTCCharacter::StaticClass();
	PlayerControllerClass = AWTCPlayerController::StaticClass();   // v2.7.7: the menus
}
