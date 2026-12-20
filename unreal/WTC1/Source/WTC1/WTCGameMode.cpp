#include "WTCGameMode.h"
#include "WTCCharacter.h"
#include "WTCPlayerController.h"

AWTCGameMode::AWTCGameMode()
{
	DefaultPawnClass = AWTCCharacter::StaticClass();
	PlayerControllerClass = AWTCPlayerController::StaticClass();   // v2.7.7: the menus
}
