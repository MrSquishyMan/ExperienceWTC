"""v2.7.4: a launcher for scripts that must run over many frames (the benchmark).  Unreal runs every init_unreal.py on UE_PYTHONPATH when it
starts (the editor, or the game from the editor's build: Python is there wherever content is not cooked), and unlike -ExecutePythonScript
(which closes the editor when its script returns) it leaves Unreal running.

    set UE_PYTHONPATH=<repo>/unreal/scripts/startup
    set WTC_RUN=bench.py            (a script in unreal/scripts; nothing happens without WTC_RUN)
    UnrealEditor.exe <repo>/unreal/WTC1/WTC1.uproject [-game -windowed -ResX=1600 -ResY=900]

The script is started once the level is loaded (and, in the game, the player is in it) and 120 frames have been drawn.
"""
import os
import unreal

_name = os.environ.get('WTC_RUN')
if _name:
    _path = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', _name))
    _game = ' -game' in (' ' + unreal.SystemLibrary.get_command_line().lower())
    _n = [0]
    def _ready():
        if _game:
            w = unreal.find_object(None, '/Game/Maps/Site.Site')
            return w is not None and unreal.GameplayStatics.get_player_controller(w, 0) is not None
        w = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).get_editor_world()
        return w is not None and bool(unreal.get_editor_subsystem(unreal.EditorActorSubsystem).get_all_level_actors())
    def _wait(_dt):
        if not _ready(): return
        _n[0] += 1
        if _n[0] < 120: return
        unreal.unregister_slate_post_tick_callback(_h)
        unreal.log(f'WTC_RUN: {_path}')
        try: exec(compile(open(_path, encoding='utf-8').read(), _path, 'exec'), {'__file__': _path, '__name__': '__wtc__'})
        except Exception:      # (v2.22.12: a script that breaks off at its start leaves no window standing)
            import traceback; unreal.log_error(traceback.format_exc())
            if _game: unreal.SystemLibrary.execute_console_command(unreal.find_object(None, '/Game/Maps/Site.Site'), 'quit')
            else: unreal.SystemLibrary.quit_editor()
    _h = unreal.register_slate_post_tick_callback(_wait)
