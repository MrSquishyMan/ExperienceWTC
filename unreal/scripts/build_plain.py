"""v2.7.9: the plain-colour view's materials (/Game/Plain), built inside Unreal: the browser viewer's view (src/render/dev_view.ts), for checking
the structure.  Run by build_site.py after the import, or alone (python unreal/run.py plain: a minute, the site is not imported again).

  M_Plain        every piece in its plain colour, unlit: the colour each vertex carries (the export's COLOR_0: the piece's colour by what it
                 is, toned by the way its face looks: src/render/plain_colour.ts).  The game puts it on every piece of the site in the view.
  PP_PlainEdges  post-processing at the rendering's own resolution (before TSR, which then smooths what it draws): a thin dark line along every
                 outline (where the depth jumps) and every crease or meeting of two pieces (where the colour changes: each face is toned by
                 the way it looks), fading out far off where faces are a few pixels wide (the viewer: no dark blobs far off); the sky in
                 the viewer's flat colour.
  PP_PlainOut    in place of the tone curve: the colours shown as they are (sRGB), unexposed and unchanged.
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

def plain_material():
    m = new_material('M_Plain')
    m.set_editor_property('shading_model', unreal.MaterialShadingModel.MSM_UNLIT)
    vc = mel.create_material_expression(m, unreal.MaterialExpressionVertexColor, -600, 0)
    # the vertex colour as Unreal hands it to the material: the export wrote linear values (glTF's COLOR_0), Unreal keeps them as 8-bit sRGB
    # and gives them back linear (checked in the game: the menu test reads a plain face's colour off a picture)
    e = custom(m, 'return C.rgb;', unreal.CustomMaterialOutputType.CMOT_FLOAT3, [('C', (vc, ''))], -300, 0)
    mel.connect_material_property(e, '', P.MP_EMISSIVE_COLOR)
    mel.set_material_usage(m, unreal.MaterialUsage.MATUSAGE_NANITE)
    mel.set_material_usage(m, unreal.MaterialUsage.MATUSAGE_STATIC_LIGHTING)
    mel.recompile_material(m)
    return m

EDGES = r'''
// the plain-colour view's lines and sky (v2.7.9), at the rendering's own resolution: TSR smooths them after.  The colours in linear light as
// they are (the scene's are stored times the exposure, which .Fetch leaves on: taken off here; Unreal puts it back on what this returns)
float k = View.OneOverPreExposure;
float d0 = Depth.Fetch(0, 0).r;
float3 c0 = Color.Fetch(0, 0).rgb * k;
if (d0 > 1.0e8) return Sky;                                     // nothing there (beyond the 60 km ground): the sky's flat colour
// an outline: the depth jumps.  The second difference of 1/depth is zero across any flat face; it is negative on the near side of a jump,
// where the line is drawn (one pixel wide)
float i0 = 1.0 / d0;
float iL = 1.0 / Depth.Fetch(-1, 0).r, iR = 1.0 / Depth.Fetch(1, 0).r, iU = 1.0 / Depth.Fetch(0, -1).r, iD = 1.0 / Depth.Fetch(0, 1).r;
float s = max(2.0 * i0 - iL - iR, 2.0 * i0 - iU - iD) / i0;
float e = saturate((s - DepthEdge) / DepthEdge);
// a crease, or another piece beside this one: the colour changes (each face is toned by the way it looks: a crease between two faces is a
// change of tone); drawn on the darker side
float3 W = float3(0.2126, 0.7152, 0.0722);
float l0 = dot(c0, W), dc = 0.0;
float3 n0 = Color.Fetch(-1, 0).rgb * k, n1 = Color.Fetch(1, 0).rgb * k, n2 = Color.Fetch(0, -1).rgb * k, n3 = Color.Fetch(0, 1).rgb * k;
if (dot(n0, W) >= l0) dc = max(dc, length(n0 - c0) / (length(n0) + length(c0) + 1e-6));
if (dot(n1, W) >= l0) dc = max(dc, length(n1 - c0) / (length(n1) + length(c0) + 1e-6));
if (dot(n2, W) >= l0) dc = max(dc, length(n2 - c0) / (length(n2) + length(c0) + 1e-6));
if (dot(n3, W) >= l0) dc = max(dc, length(n3 - c0) / (length(n3) + length(c0) + 1e-6));
e = max(e, saturate((dc - ColourEdge) / ColourEdge));
// far off the faces are a few pixels wide: the lines fade out there
float fade = saturate((FadeFar - d0) / (FadeFar - FadeNear));
return c0 * (1.0 - Strength * e * fade);
'''

OUT = r'''
// in place of the tone curve: the scene's colours shown as they are (unexposed), encoded for the screen (sRGB)
float3 c = max(Color.Fetch(0, 0).rgb * View.OneOverPreExposure, 0.0);
return lerp(1.055 * pow(c, 1.0 / 2.4) - 0.055, c * 12.92, step(c, 0.0031308));
'''

def post_material(name, location, code, params):
    m = new_material(name)
    m.set_editor_property('material_domain', unreal.MaterialDomain.MD_POST_PROCESS)
    m.set_editor_property('blendable_location', location)
    d = scene_texture(m, unreal.SceneTextureId.PPI_SCENE_DEPTH, -900, -100)
    c = scene_texture(m, unreal.SceneTextureId.PPI_POST_PROCESS_INPUT0, -900, 100)
    ins = [('Depth', (d, 'Color')), ('Color', (c, 'Color'))]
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
    m = plain_material(); log('M_Plain built')
    sky = tuple(srgb_to_linear(c) for c in DEV_SKY)
    e = post_material('PP_PlainEdges', unreal.BlendableLocation.BL_SCENE_COLOR_BEFORE_DOF, EDGES,
                      [('Sky', sky), ('DepthEdge', 0.01), ('ColourEdge', 0.04), ('Strength', 0.6), ('FadeNear', 6000.0), ('FadeFar', 30000.0)])
    log('PP_PlainEdges built (before TSR): sky', [round(c, 4) for c in sky])
    o = post_material('PP_PlainOut', unreal.BlendableLocation.BL_REPLACING_TONEMAPPER, OUT, [])
    log('PP_PlainOut built (in place of the tone curve)')
    for a in (m, e, o): eal.save_loaded_asset(a)
    log('saved')

try: build()
except Exception: log('FAILED', traceback.format_exc()); raise
finally: LOGF.close()
