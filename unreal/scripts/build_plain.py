"""v2.14.1: the True-Color view's materials (/Game/Plain; v2.7.9's plain-colour view before it), built inside Unreal: every surface in its own
colour and texture without light, for checking what is built.  Run by build_site.py after the import, or alone (python unreal/run.py plain: a
minute, the site is not imported again).

  PP_PlainEdges  post-processing at the rendering's own resolution (before TSR, which then smooths what it draws): in place of the lit scene (the
                 light is off) what each surface's own material wrote as its base colour; a thin dark line along every outline (where the depth
                 jumps) and every crease (where the surface turns), fading out far off where faces are a few pixels wide; the sky in the
                 viewer's flat colour.
  PP_PlainOut    in place of the tone curve: the colours unexposed, evenly bright (trueTone, src/render/plain_colour.ts), as sRGB.
Writes its log to unreal/import/build_plain_log.txt.
"""
import os, time, traceback
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
LOGF = open(os.path.join(IMPORT, 'build_plain_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOGF.write(s + '\n'); LOGF.flush()

PLAIN = '/Game/Plain'
mel = unreal.MaterialEditingLibrary
tools = unreal.AssetToolsHelpers.get_asset_tools()
eal = unreal.EditorAssetLibrary
P = unreal.MaterialProperty
DEV_SKY = (0xd6, 0xe0, 0xea)   # src/render/plain_colour.ts DEV_SKY

def srgb_to_linear(c):
    c /= 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def new_material(name):
    path = f'{PLAIN}/{name}'
    if eal.does_asset_exist(path): eal.delete_asset(path)
    return tools.create_asset(name, PLAIN, unreal.Material, unreal.MaterialFactoryNew())

def custom(m, code, out_type, inputs, x, y):
    e = mel.create_material_expression(m, unreal.MaterialExpressionCustom, x, y)
    e.set_editor_property('code', code); e.set_editor_property('output_type', out_type)
    ins = []
    for n, _ in inputs:
        ci = unreal.CustomInput(); ci.set_editor_property('input_name', n); ins.append(ci)
    e.set_editor_property('inputs', ins)
    for n, (src, out) in inputs: mel.connect_material_expressions(src, out, e, n)
    return e

def scalar(m, name, value, x, y):
    e = mel.create_material_expression(m, unreal.MaterialExpressionScalarParameter, x, y)
    e.set_editor_property('parameter_name', name); e.set_editor_property('default_value', value); return e

def scene_texture(m, tid, x, y):
    e = mel.create_material_expression(m, unreal.MaterialExpressionSceneTexture, x, y)
    e.set_editor_property('scene_texture_id', tid); return e

EDGES = r'''
// the True-Color view (v2.14.1): the surfaces' own base colour, the lines and the sky, at the rendering's own resolution: TSR smooths them after.
// (Unreal multiplies what this returns by the exposure it stores the scene with; PP_PlainOut takes it off again)
float d0 = Depth.Fetch(0, 0).r;
if (d0 > 1.0e8) return Sky;                                     // nothing there (beyond the 60 km ground): the sky's flat colour
float3 c0 = Base.Fetch(0, 0).rgb;
// an outline: the depth jumps.  The second difference of 1/depth is zero across any flat face; it is negative on the near side of a jump,
// where the line is drawn (one pixel wide)
float i0 = 1.0 / d0;
float iL = 1.0 / Depth.Fetch(-1, 0).r, iR = 1.0 / Depth.Fetch(1, 0).r, iU = 1.0 / Depth.Fetch(0, -1).r, iD = 1.0 / Depth.Fetch(0, 1).r;
float s = max(2.0 * i0 - iL - iR, 2.0 * i0 - iU - iD) / i0;
float e = saturate((s - DepthEdge) / DepthEdge);
// a crease: the surface turns (its normal, relief and all: the threshold is over what a texture's relief turns it), on one side of it only
float3 n0 = normalize(Normal.Fetch(0, 0).xyz);
float t = max(1.0 - dot(n0, normalize(Normal.Fetch(1, 0).xyz)), 1.0 - dot(n0, normalize(Normal.Fetch(0, 1).xyz)));
e = max(e, saturate((t - TurnEdge) / TurnEdge));
// far off the faces are a few pixels wide: the lines fade out there
float fade = saturate((FadeFar - d0) / (FadeFar - FadeNear));
return c0 * (1.0 - Strength * e * fade);
'''

OUT = r'''
// in place of the tone curve: the colours unexposed, evenly bright (src/render/plain_colour.ts trueTone), encoded for the screen (sRGB)
float3 c = max(Color.Fetch(0, 0).rgb * View.OneOverPreExposure, 0.0);
c = 1.8 * c / (1.0 + 0.8 * c);
return lerp(1.055 * pow(c, 1.0 / 2.4) - 0.055, c * 12.92, step(c, 0.0031308));
'''

def post_material(name, location, code, params, gbuffer=False):
    m = new_material(name)
    m.set_editor_property('material_domain', unreal.MaterialDomain.MD_POST_PROCESS)
    m.set_editor_property('blendable_location', location)
    d = scene_texture(m, unreal.SceneTextureId.PPI_SCENE_DEPTH, -900, -100)
    c = scene_texture(m, unreal.SceneTextureId.PPI_POST_PROCESS_INPUT0, -900, 100)
    ins = [('Depth', (d, 'Color')), ('Color', (c, 'Color'))]
    # (v2.21.11: the base colour as it is stored: the other gives skin, whose light is reckoned apart, as white)
    if gbuffer: ins += [('Base', (scene_texture(m, unreal.SceneTextureId.PPI_STORED_BASE_COLOR, -900, -300), 'Color')), ('Normal', (scene_texture(m, unreal.SceneTextureId.PPI_WORLD_NORMAL, -900, -500), 'Color'))]
    y = 300
    for n, v in params:
        if isinstance(v, tuple):
            e = mel.create_material_expression(m, unreal.MaterialExpressionVectorParameter, -900, y)
            e.set_editor_property('parameter_name', n); e.set_editor_property('default_value', unreal.LinearColor(*v, 1.0))
            ins.append((n, (e, '')))
        else: ins.append((n, (scalar(m, n, v, -900, y), '')))
        y += 120
    e = custom(m, code, unreal.CustomMaterialOutputType.CMOT_FLOAT3, ins, -400, 0)
    mel.connect_material_property(e, '', P.MP_EMISSIVE_COLOR)
    mel.recompile_material(m)
    return m

def build():
    if not eal.does_directory_exist(PLAIN): eal.make_directory(PLAIN)
    if eal.does_asset_exist(f'{PLAIN}/M_Plain'): eal.delete_asset(f'{PLAIN}/M_Plain')   # (v2.7.9's: a colour on every vertex)
    un = lambda c: c / (1.8 - 0.8 * c)   # (trueTone undone: the sky is a finished colour)
    sky = tuple(un(srgb_to_linear(c)) for c in DEV_SKY)
    e = post_material('PP_PlainEdges', unreal.BlendableLocation.BL_SCENE_COLOR_BEFORE_DOF, EDGES,
                      [('Sky', sky), ('DepthEdge', 0.01), ('TurnEdge', 0.3), ('Strength', 0.55), ('FadeNear', 6000.0), ('FadeFar', 30000.0)], gbuffer=True)
    log('PP_PlainEdges built (before TSR): sky', [round(c, 4) for c in sky])
    o = post_material('PP_PlainOut', unreal.BlendableLocation.BL_REPLACING_TONEMAPPER, OUT, [])
    log('PP_PlainOut built (in place of the tone curve)')
    for a in (e, o): eal.save_loaded_asset(a)
    log('saved')

try: build()
except Exception: log('FAILED', traceback.format_exc()); raise
finally: LOGF.close()
