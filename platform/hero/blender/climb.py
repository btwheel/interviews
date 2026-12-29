# Draws every object of the landing climb with one camera and one light, so the pictures fit together.
#   Blender -b -P platform/hero/blender/climb.py -- <out folder> [name ...]
# One Blender unit is 100 units of the scene in hero.js. A picture is anchored at the spot where a wolf stands (0, STAND, 0).
import bpy, sys, math, json, os, random
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
OUT, ONLY = args[0], set(args[1:])
TILT, STAND, PX = math.radians(13), -.55, 200
S = bpy.context.scene


def lin(h):
    return [((c / 255) / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in bytes.fromhex(h)] + [1]


TONES = dict(ink='1f2540', navy='343d63', white='f7f5f0', shade='ccd2e0', stone='8d97b4', gold='f3b63a', deep='c98518', coral='ee6a4c', red='c9432f', leaf='4fb58c', moss='2f8565',
             wood='c98d5c', bark='94603a', sky='8fb8e8', pink='f0a3ab', rose='d97a86', cream='f6dfb4', glass='bfe2f5', rock='6d7796', dark='151a30', paper='fffaf0', violet='7d86c9', suit='2c3a66', mint='4fb58c', copper='c07a4a', snout='a8485a', paw='ffd873')
cache = {}


# Tone: how the grain is stretched, how strong the colour of it is, how deep it is.
GRAIN = dict(wood=((1.2, 9, 14), .34, .25), bark=((1.4, 8, 10), .4, .35), rock=((5, 5, 5), .28, .5), stone=((5, 5, 5), .16, .22), coral=((9, 9, 9), .12, .12), red=((9, 9, 9), .12, .12), leaf=((8, 8, 8), .2, .25), moss=((7, 7, 7), .26, .4), gold=((14, 14, 14), .06, .05))


def grain(m, b, c, size, strong, deep):
    t = m.node_tree; new = t.nodes.new; at = new('ShaderNodeTexCoord'); fit = new('ShaderNodeMapping'); fit.inputs['Scale'].default_value = size; n = new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 6; n.inputs['Distortion'].default_value = .6
    k = new('ShaderNodeMapRange'); k.inputs['From Min'].default_value = .3; k.inputs['From Max'].default_value = .7; k.inputs['To Min'].default_value = 1 - strong; k.inputs['To Max'].default_value = 1 + strong * .5; x = new('ShaderNodeVectorMath'); x.operation = 'SCALE'; x.inputs[0].default_value = c[:3]; p = new('ShaderNodeBump'); p.inputs['Strength'].default_value = deep; p.inputs['Distance'].default_value = .05
    for a, z in ((at.outputs['Object'], fit.inputs[0]), (fit.outputs[0], n.inputs['Vector']), (n.outputs[0], k.inputs[0]), (k.outputs[0], x.inputs['Scale']), (x.outputs[0], b.inputs['Base Color']), (n.outputs[0], p.inputs['Height']), (p.outputs[0], b.inputs['Normal'])): t.links.new(a, z)


def mat(tone, rough=.55, metal=0, glow=0, alpha=1):
    key = (tone, rough, metal, glow, alpha)
    if key in cache: return cache[key]
    m = bpy.data.materials.new(str(key)); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; c = lin(TONES[tone])
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if glow: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = glow
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if tone == 'pink': b.inputs['Subsurface Weight'].default_value = .3; b.inputs['Subsurface Radius'].default_value = (.12, .04, .03); b.inputs['Coat Weight'].default_value = .12
    if not glow and alpha == 1 and tone in GRAIN: grain(m, b, c, *GRAIN[tone])
    cache[key] = m; return m


GOLD = ('gold', .28, .75)


def noise_free(hexa, rough=.5, glow=0):
    m = bpy.data.materials.new(hexa); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(hexa); b.inputs['Roughness'].default_value = rough
    if glow: b.inputs['Emission Color'].default_value = lin(hexa); b.inputs['Emission Strength'].default_value = glow
    return m


def done(o, m, bevel=0, smooth=True, seg=4):
    o.data.materials.clear(); o.data.materials.append(mat(*m) if isinstance(m, tuple) else mat(m))
    if bevel:
        bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = seg; q.limit_method = 'ANGLE'
    if smooth and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
        if bevel: n = o.modifiers.new('n', 'WEIGHTED_NORMAL'); n.keep_sharp = True
    return o


def box(x, y, z, w, d, h, m, bevel=.05, rot=(0, 0, 0)):
    """x and y are the middle, z is the underside."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2), rotation=rot); o = bpy.context.object; o.scale = (w, d, h); return done(o, m, min(bevel, w / 2.1, d / 2.1, h / 2.1))


def cyl(x, y, z, r, h, m, bevel=.03, rot=(0, 0, 0), r2=None, v=64):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=v, location=(x, y, z + h / 2), rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, vertices=v, location=(x, y, z + h / 2), rotation=rot)
    return done(bpy.context.object, m, min(bevel, h / 2.1, r / 2.1))


def ball(x, y, z, r, m, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=(x, y, z), rotation=rot); o = bpy.context.object; o.scale = scale; return done(o, m)


def ring(x, y, z, r, t, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=96, minor_segments=20, location=(x, y, z), rotation=rot); return done(bpy.context.object, m)


def rod(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=24, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler()); return done(bpy.context.object, m)


def tube(pts, r, m):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 3
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new('t', c); S.collection.objects.link(o); c.materials.append(mat(*m) if isinstance(m, tuple) else mat(m)); return o


def blob(items, m, voxel=.02, smooth=8):
    """One soft skin over many balls: (x, y, z, radius, scale)."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); q = bpy.context.object; v = np.array([p.co[:] for p in q.data.vertices]); f = np.array([p.vertices[:] for p in q.data.polygons]); bpy.data.objects.remove(q)
    me = bpy.data.meshes.new('b'); me.from_pydata(np.concatenate([v * i[3] * np.array(i[4] if len(i) > 4 else (1, 1, 1)) + i[:3] for i in items]).tolist(), [], np.concatenate([f + k * len(v) for k in range(len(items))]).tolist()); o = bpy.data.objects.new('b', me); S.collection.objects.link(o)
    a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = voxel; a.use_smooth_shade = True; a = o.modifiers.new('s', 'SMOOTH'); a.factor = .5; a.iterations = smooth; me.materials.append(mat(*m) if isinstance(m, tuple) else mat(m)); return o


def chain(pts, step=.03):
    """Balls along a line of (x, y, z, radius)."""
    out = []
    for a, b in zip(pts, pts[1:]): n = max(1, int((Vector(b[:3]) - Vector(a[:3])).length / step)); out += [tuple(a[k] + (b[k] - a[k]) * i / n for k in range(4)) for i in range(n + 1)]
    return out


minted = []


def money(x, y, z, r=.17, rot=(0, 0, 0)):
    """A struck coin with a raised rim, a milled edge and a paw on both faces. All coins share one mesh. z is the middle."""
    if not minted:
        n = 180; prof = [(0, .055), (.78, .055), (.81, .04), (.84, .085), (.95, .09), (1, .06)]; prof += [(a, -b) for a, b in prof[::-1]]; v, f, k = [], [], []
        for a, b in prof:
            for i in range(n): t = 2 * math.pi * i / n; e = a * (1 - (.016 if a == 1 and i % 3 == 0 else 0)); v.append((e * math.cos(t), e * math.sin(t), b * 1.35))
        for j in range(len(prof) - 1):
            for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)); k.append(1 if j in (1, 2, 8, 9) else 0)
        for side in (1, -1):
            for px, py, a, b in ((0, -.2, .3, .24), (-.4, .1, .12, .16), (-.15, .36, .125, .17), (.15, .36, .125, .17), (.4, .1, .12, .16)):
                o = len(v); v += [(px * side + a * math.cos(t) * math.cos(u), py + b * math.sin(t) * math.cos(u), side * (.07 + .06 * math.sin(u))) for u in (0, .5, 1, 1.57) for t in (2 * math.pi * i / 24 for i in range(24))]
                for j in range(3):
                    for i in range(24): f.append((o + j * 24 + i, o + j * 24 + (i + 1) % 24, o + (j + 1) * 24 + (i + 1) % 24, o + (j + 1) * 24 + i)); k.append(2)
        me = bpy.data.meshes.new('coin'); me.from_pydata(v, [], f); me.materials.append(mat('gold', .2, .82)); me.materials.append(mat('deep', .35, .75)); me.materials.append(mat('paw', .22, .7)); me.polygons.foreach_set('material_index', k); me.validate(); me.update()
        q = bpy.data.objects.new('q', me); S.collection.objects.link(q); bpy.context.view_layer.objects.active = q; q.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth_by_angle(angle=.6); minted.append(me); me.use_fake_user = True; bpy.data.objects.remove(q)
    o = bpy.data.objects.new('coin', minted[0]); S.collection.objects.link(o); o.location = (x, y, z); o.scale = (r, r, r); o.rotation_euler = rot; return o


def coins(x, y, z, n, r=.17, seed=1):
    q = random.Random(seed)
    for i in range(n): money(x + q.uniform(-.02, .02), y + q.uniform(-.02, .02), z + r * .125 + i * r * .255, r, (0, 0, q.uniform(0, 6)))


def pile(x, y, z, wide, deep, high, now=1, seed=1, r=.15, keep=None):
    """Coins that fill a mound. A lower `now` shows the same mound with less in it, so a pile can grow without moving a coin."""
    q = random.Random(seed)
    for _ in range(int(wide * deep * high * 420)):
        a, d, up, rot = q.uniform(0, 6.3), math.sqrt(q.random()), q.random(), (q.gauss(0, .3), q.gauss(0, .3), q.uniform(0, 6)); top = high * now * (1 - d ** 2.6 * (1.25 - .25 * now)); at = up * high; px, py = x + math.cos(a) * d * wide / 2, y + math.sin(a) * d * deep / 2
        if top - .34 < at < top and not (keep and keep(px, py, z + at)): money(px, py, z + .03 + at, r, rot)


def heap(x, y, z, wide, rows, seed=1): pile(x, y, z, wide, wide * .62, rows * .1, 1, seed)


def bar(x, y, z, turn=0):
    o = box(x, y, z, .46, .22, .16, GOLD, .035, (0, 0, turn)); c, s = math.cos(turn), math.sin(turn); box(x + s * .1, y - c * .1, z + .04, .3, .04, .08, ('deep', .3, .75), .01, (0, 0, turn)); return o


def ledge(w, d, top, side, trim=None, seed=1, deep=1.1):
    """A slab with rock hanging under it. Its top is z = 0 and its middle is y = 0."""
    box(0, 0, -.22, w, d, .22, top, .09); box(0, 0, -.4, w - .16, d - .16, .22, side, .06)
    if trim: box(0, 0, -.27, w + .05, d + .05, .07, trim, .03)
    q = random.Random(seed); n = max(3, round(w / .95))
    for i in range(n):
        x = (i + .5) / n * 2 - 1; h = deep * (1 - abs(x) ** 1.6 * .75) * q.uniform(.75, 1.1)
        o = cyl(x * w * .42, q.uniform(-.1, .1), -.36 - h, .06, h, side, .04, (0, 0, q.uniform(0, 2)), r2=w / n * q.uniform(.66, .8), v=7); o.scale[1] = min(1, d * .42 / (w / n * .75))
        rough(o, seed + i)
    # Moss on the edge, ivy and small stones that hang on.
    for i in range(int(w * 5)):
        x = q.uniform(-w / 2 + .1, w / 2 - .1); ball(x, -d / 2 + .03, q.uniform(-.27, -.2), q.uniform(.04, .1), 'moss' if i % 3 else 'leaf', (1.5, .7, .6))
    for i in range(3):
        x = (-.42, .1, .43)[i] * w + q.uniform(-.2, .2); long = q.uniform(.5, .95); y = -d / 2 - .04; pts = [(x + math.sin(k * 1.9 + i) * .05, y, -.12 - long * k / 5) for k in range(6)]; tube(pts, .012, 'moss')
        for k in range(1, 11): a = pts[k // 2]; ball(a[0] + (.06 if k % 2 else -.06), y - .02, -.12 - long * k / 10.5, .055, 'leaf' if k % 3 else 'moss', (1.1, .35, .8), (0, .5 if k % 2 else -.5, 0))


def rough(o, seed):
    """Broken stone: small flat faces, no two alike."""
    o.modifiers.clear(); a = o.modifiers.new('d', 'SUBSURF'); a.subdivision_type = 'SIMPLE'; a.levels = a.render_levels = 3; t = bpy.data.textures.new('r', 'VORONOI'); t.noise_scale = .34; a = o.modifiers.new('p', 'DISPLACE'); a.texture = t; a.texture_coords = 'GLOBAL'; a.strength = .3; a.mid_level = .5
    a = o.modifiers.new('e', 'DECIMATE'); a.ratio = .3
    for p in o.data.polygons: p.use_smooth = False


def plant(x, y, z, s=1, pot='coral'):
    cyl(x, y, z, .13 * s, .24 * s, pot, .02, r2=.17 * s)
    for i in range(7): a = i * .9; ball(x + math.cos(a) * .1 * s, y + math.sin(a) * .08 * s, z + (.42 + .1 * (i % 3)) * s, .13 * s, 'leaf' if i % 2 else 'moss', (.5, .5, 1.5), (math.sin(a) * .5, math.cos(a) * .6, 0))


def tree(x, y, z, s=1):
    cyl(x, y, z, .07 * s, .7 * s, 'bark', .01, r2=.05 * s)
    for dx, dy, dz, r, t in ((0, 0, 1.05, .42, 'leaf'), (-.28, .05, .82, .3, 'moss'), (.28, .04, .84, .32, 'moss'), (.1, -.1, 1.35, .28, 'leaf')): ball(x + dx * s, y + dy * s, z + dz * s, r * s, (t, .8))


def lamp(x, y, z, h=1.5):
    cyl(x, y, z, .16, .05, 'ink'); rod((x, y, z), (x, y, z + h), .025, 'ink'); cyl(x, y, z + h - .05, .24, .24, 'coral', .02, r2=.12); ball(x, y, z + h - .03, .09, ('cream', .5, 0, 6))


# ---- what each picture holds

def ground():
    box(0, .1, -.5, 28, 2.6, .5, 'white', .12); box(0, .1, -4, 27.8, 2.4, 3.6, 'shade', .1); box(0, -1.2, -.33, 27.9, .03, .05, GOLD, .01)
    for i in range(1, 14): box(-14 + i * 2, .1, -.003, .018, 2.4, .008, 'shade', .002)


def bowl():
    """What the runner keeps: one coin in a beaten bowl, on a small box beside the tall safe."""
    y = STAND; box(0, y, 0, 1.24, .74, .07, 'bark', .02); box(0, y, .07, 1.1, .66, .46, 'wood', .035); box(0, y, .53, 1.2, .72, .06, 'bark', .02); box(0, y - .33, .13, .8, .05, .33, ('ink', .3), .04)
    for s in (-1, 1):
        for z in (.18, .41): ball(s * .47, y - .335, z, .022, GOLD, (1, .5, 1))
    n = 72; prof = [(.0, 0), (.17, 0), (.18, .03), (.3, .09), (.385, .19), (.41, .27), (.395, .275), (.365, .2), (.28, .11), (.0, .05)]; q = random.Random(3); v, f = [], []
    for a, b in prof:
        for i in range(n): t = 2 * math.pi * i / n; e = a * (1 + (.018 * math.sin(t * 9 + b * 30) if .2 < a < .4 else 0)); v.append((e * math.cos(t), y + e * math.sin(t), .59 + b))
    for j in range(len(prof) - 1):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    me = bpy.data.meshes.new('bowl'); me.from_pydata(v, [], f); o = bpy.data.objects.new('bowl', me); S.collection.objects.link(o); done(o, ('copper', .3, .85)); ring(0, y, .863, .402, .014, ('copper', .2, .9))
    money(0, y - .02, .98, .25, (1.36, .1, .12))


def pig(z):
    skin, suit = ('pink', .42), ('suit', .62); h = z + 1.4
    # A deep leather chair: buttons in the back, rolled arms, brass nails.
    box(0, .34, z - .1, 1.2, .3, 1.5, ('red', .34), .16); box(0, 0, z - .05, 1.1, .84, .42, ('red', .34), .12)
    for i in range(4):
        for j in range(3 - i % 2): ball((j - (2 - i % 2) / 2) * .36, .185, z + .52 + i * .26, .032, GOLD, (1, .5, 1))
    for i in range(15): a = math.pi * i / 14; ball(-math.cos(a) * .54, .18, z + .98 + math.sin(a) * .38, .02, GOLD, (1, .5, 1))
    for s in (-1, 1):
        box(s * .62, -.04, z - .05, .2, .84, .56, ('red', .34), .08); cyl(0, 0, 0, .15, .9, ('red', .34), .05, (math.pi / 2, 0, 0)); bpy.context.object.location = (s * .64, -.04, z + .55); cyl(0, 0, 0, .1, .03, GOLD, .012, (math.pi / 2, 0, 0)); bpy.context.object.location = (s * .64, -.5, z + .55)
        for i in range(5): ball(s * .62, -.465, z + .06 + i * .085, .017, GOLD, (1, .5, 1))
    # The suit, its shirt, tie and buttons.
    blob([(0, .0, z + .7, .43, (1.06, .92, 1.05)), (0, .04, z + .98, .37, (1.12, .85, .8)), (-.27, .04, z + 1.05, .17), (.27, .04, z + 1.05, .17)], suit)
    blob([(0, -.1, z + .72, .33, (.52, .96, 1.18)), (0, -.08, z + 1.02, .22, (.8, 1.05, .8))], ('paper', .6), .015); blob([(0, -.13, z + .62, .31, (.6, .98, .75))], ('coral', .5), .015)
    for s in (-1, 1): box(s * .17, -.345, z + .72, .13, .035, .42, ('dark', .3), .015, (.16, s * .32, s * .42)); box(s * .075, -.3, z + 1.08, .13, .05, .08, 'paper', .015, (.2, s * -.5, s * .3))
    blob(chain([(0, -.335, z + 1.08, .045), (0, -.4, z + .98, .03), (0, -.445, z + .82, .055), (0, -.45, z + .72, .03)], .012), GOLD, .01, 3)
    for i in range(3): ball(0, -.445, z + .64 - i * .1, .022, GOLD, (1, .5, 1))
    tube([(.03, -.45, z + .55), (.14, -.44, z + .48), (.27, -.38, z + .55)], .009, GOLD); box(-.3, -.33, z + .9, .12, .03, .07, 'coral', .012, (.1, .2, -.5))
    # Legs and polished shoes.
    for s in (-1, 1):
        blob(chain([(s * .17, -.15, z + .42, .17), (s * .27, -.62, z + .45, .15), (s * .28, -.74, z + .2, .12), (s * .28, -.74, z + .04, .115)]), suit); blob(chain([(s * .28, -.72, z - .04, .11), (s * .31, -.95, z - .07, .105)]), ('dark', .1), .012); box(s * .3, -.85, z - .2, .22, .42, .04, 'cream', .02, (0, 0, s * .12))
        for i in range(3): rod((s * .3 - .05, -.8 - i * .05, z + .055 - i * .012), (s * .3 + .05, -.8 - i * .05, z + .055 - i * .012), .008, 'cream')
    # One hand on the chair with its rings and watch, one that holds up a coin.
    def arm(pts, hand, fingers, thumb):
        blob(chain(pts), suit); a, b = Vector(pts[-2][:3]), Vector(pts[-1][:3]); d = (b - a).normalized(); rod(b - d * .02, b + d * .055, .092, 'paper'); rod(b + d * .02, b + d * .045, .096, GOLD); blob([(*hand, .1, (1, .95, .9))] + sum((chain([(*p, .042), (*q, .034)], .015) for p, q in fingers), []) + chain([(*thumb[0], .04), (*thumb[1], .034)], .015), skin, .012, 5)
    H = (-.64, -.52, z + .73); arm([(-.36, .02, z + 1.02, .145), (-.63, -.12, z + .8, .125), (-.64, -.36, z + .73, .1)], H, [((H[0] + k, H[1] - .06, H[2]), (H[0] + k * 1.25, H[1] - .13, H[2] - .08)) for k in (-.065, 0, .065)], ((H[0] + .06, H[1], H[2]), (H[0] + .13, H[1] - .05, H[2] - .01)))
    for k in (-.07, .07): ring(H[0] + k, H[1] - .1, H[2] - .035, .037, .012, GOLD, (.9, 0, 0))
    H = (.66, -.4, z + 1.17); arm([(.36, .02, z + 1.02, .145), (.68, -.16, z + .74, .125), (.67, -.34, z + 1.0, .1)], H, [((H[0] + k, H[1], H[2] + .05), (H[0] + k * 1.3, H[1] - .02, H[2] + .15)) for k in (-.065, 0, .065)], ((H[0] - .04, H[1] - .07, H[2]), (H[0] - .02, H[1] - .12, H[2] + .09)))
    money(H[0], H[1] - .07, H[2] + .23, .17, (1.45, 0, .1))
    # The head: heavy cheeks, a chin on the collar, ears that fold over.
    head = [(0, 0, h, .37, (1.06, .95, .98)), (0, -.02, h - .24, .27, (1.2, .9, .75)), (0, -.27, h - .08, .2, (1.05, 1, .86))]
    for s in (-1, 1): head += [(s * .2, -.16, h - .14, .2), (s * .15, -.24, h + .09, .15)] + [(a, b, c, e, (1, .5, 1)) for a, b, c, e in chain([(s * .24, -.02, h + .26, .13), (s * .34, -.04, h + .43, .1), (s * .41, -.12, h + .46, .065), (s * .46, -.2, h + .38, .025)])]
    blob(head, skin, .016, 6); y = -.47; cyl(0, 0, 0, .165, .1, ('rose', .35), .035, (math.pi / 2, 0, 0)); bpy.context.object.location = (0, y, h - .07); bpy.context.object.scale = (1.15, .86, 1); ring(0, y - .045, h - .07, .13, .016, ('pink', .35), (math.pi / 2, 0, 0)); bpy.context.object.scale = (1.17, .84, 1)
    for s in (-1, 1):
        ball(s * .06, y - .045, h - .065, .034, ('snout', .4), (.72, .5, 1.25)); blob([(a, b, c, e, (1, .4, 1)) for a, b, c, e in chain([(s * .26, -.085, h + .3, .07), (s * .335, -.1, h + .4, .05), (s * .385, -.155, h + .43, .02)])], ('rose', .5), .012, 4)
        # Dark glasses with a gold frame, set across the face.
        box(s * .175, -.418, h + .03, .27, .04, .19, GOLD, .06, (.05, s * -.06, s * .22)); box(s * .175, -.434, h + .043, .235, .04, .16, ('dark', .03), .05, (.05, s * -.06, s * .22)); rod((s * .3, -.385, h + .15), (s * .385, -.05, h + .16), .014, GOLD); box(s * .175 - .05, -.458 + s * .012, h + .085, .03, .008, .075, ('glass', .1, 0, .35), .004, (.05, .5, s * .22))
        ball(s * .3, -.3, h - .12, .07, ('rose', .6), (1, .3, .7), (0, 0, s * .7))
    rod((-.05, -.44, h + .14), (.05, -.44, h + .14), .016, GOLD); tube([(-.17, -.355, h - .2), (-.08, -.4, h - .245), (.05, -.405, h - .25), (.18, -.36, h - .18), (.2, -.33, h - .15)], .014, 'snout')
    for i in range(3): tube([(-.03 + i * .03, 0, h + .34), (-.05 + i * .045, -.03, h + .42), (-.02 + i * .06, -.06, h + .45)], .008, 'rose')


def sack(x, y, z, s=1):
    blob([(x, y, z + .26 * s, .3 * s, (1, .9, .88)), (x, y, z + .5 * s, .16 * s)] + [(x + math.cos(a) * .11 * s, y + math.sin(a) * .1 * s, z + .68 * s, .055 * s) for a in (0, 1, 2, 3, 4, 5)], ('cream', .85), .016, 5); ring(x, y, z + .585 * s, .115 * s, .024 * s, 'bark'); money(x, y - .275 * s, z + .27 * s, .15 * s, (1.5, 0, 0))


def boss(now):
    """The same safe six times. Its owner sits still, and only the money around him grows."""
    k = now / 5; box(0, 0, 0, 2.5, 1.5, .1, 'stone', .03); box(0, 0, .1, 2.4, 1.42, .14, 'white', .05); box(0, 0, .2, 2.1, 1.25, 2.75, 'white', .05); f = -.625
    for i in range(1, 7): box(0, 0, .2 + i * .39, 2.12, 1.27, .022, 'shade', .005)
    for s in (-1, 1):
        box(s * .98, f, .26, .16, .06, 2.62, ('stone', .35, .6), .02)
        for i in range(8): ball(s * .98, f - .035, .42 + i * .33, .034, GOLD, (1, .6, 1))
    box(0, 0, 2.95, 2.45, 1.45, .12, GOLD, .03); box(0, 0, 3.07, 2.65, 1.6, .2, 'white', .06)
    for i in range(21): box(-1.1 + i * .11, -.725, 2.975, .055, .03, .07, ('deep', .3, .75), .008)
    box(0, -.62, 2.1, 1.74, .12, .62, GOLD, .05); box(0, -.66, 2.17, 1.58, .12, .48, ('ink', .3), .04)
    for a in (-.82, .82):
        for z in (2.15, 2.67): ball(a, -.685, z, .024, ('deep', .3, .8), (1, .6, 1))
    turn = (math.pi / 2, 0, 0); z = 1.2
    for r, y, d, m in ((.7, -.63, .06, ('stone', .4, .5)), (.62, -.67, .12, ('stone', .3, .7)), (.52, -.74, .12, ('shade', .22, .8)), (.3, -.8, .06, ('stone', .3, .7))): cyl(0, 0, 0, r, d, m, .02, turn, v=128); bpy.context.object.location = (0, y, z)
    for r, y, t, m in ((.66, -.665, .014, GOLD), (.42, -.8, .012, GOLD), (.21, -.9, .036, GOLD)): ring(0, y, z, r, t, m, turn)
    for i in range(48): a = i * math.pi / 24; rod((math.cos(a) * .46, -.803, z + math.sin(a) * .46), (math.cos(a) * (.5 if i % 4 else .435), -.803, z + math.sin(a) * (.5 if i % 4 else .435)), .006, 'ink')
    for i in range(5): a = i * math.pi * .4 + .3; e = (math.cos(a) * .36, -.9, z + math.sin(a) * .36); rod((0, -.9, z), e, .028, GOLD); ball(*e, .055, GOLD)
    ball(0, -.91, z, .085, GOLD, (1, .7, 1))
    for i in range(12): a = i * math.pi / 6 + .26; ball(math.cos(a) * .57, -.735, z + math.sin(a) * .57, .034, ('white', .25, .8), (1, .7, 1))
    for q in (-.42, .42): cyl(-.7, -.7, z + q - .1, .06, .2, ('stone', .3, .8), .015)
    z = 3.27; pig(z + .3); chair = lambda x, y, zz: abs(x) < .7 and -.42 < y
    pile(0, -.02, z, 2.62, 1.6, 1.25, .28 + .72 * k, 4, keep=chair)
    for need, x, y, n in ((0, -1.08, -.38, 8), (0, 1.06, -.42, 5), (1, -1.12, .05, 14), (1, .84, -.55, 7), (2, 1.12, -.1, 15), (3, -.86, -.6, 11), (4, 1.1, .22, 23), (5, -1.1, .3, 26)):
        if now >= need: coins(x, y, z, n, .16, n)
    # What no longer fits on top falls to the floor.
    if now > 1: g = (now - 1) / 4; pile(-1.55, -.75, 0, 1.15, .8, .75, g, 6); pile(1.58, -.7, 0, 1.1, .8, .62, g, 7)
    if now > 2: sack(-1.72, -.25, 0, 1.1); [bar(1.55 + (i % 2) * .3 - (i > 1) * .1, -.15, i // 2 * .17, .1) for i in range(3)]
    if now > 3: sack(-1.3, -.95, 0, .8); coins(1.93, -.6, 0, 12, .16, 2)
    if now > 4: sack(1.2, -1, 0, .85); coins(-1.95, -.6, 0, 17, .16, 3); [money(a, -.83, b, .15, (1.2 + c, c, 0)) for a, b, c in ((-1.1, 3.2, .3), (.62, 3.18, -.2), (1.2, 3.05, .5), (-.55, 3.22, .1))]


def know():
    ledge(4.7, 1.9, 'wood', 'bark', 'deep', 1)
    for i in range(7): box(-2.05 + i * .68, 0, .0, .012, 1.8, .006, 'bark', .001)
    box(-.6, .45, .86, 2.6, .72, .1, 'cream', .03); box(-.6, .78, 1, 2.6, .06, 1.15, 'navy', .03)
    for x in (-1.75, .55): box(x, .45, 0, .12, .6, .86, 'bark', .02)
    box(-.05, .45, .3, 1.05, .6, .5, 'coral', .04); box(-.05, .13, .52, .3, .04, .05, GOLD, .01)
    # Tools on the board, a part being made, plans on a screen.
    rod((-1.55, .7, 1.3), (-1.55, .7, 1.9), .035, 'coral'); box(-1.55, .7, 1.86, .36, .1, .13, ('stone', .3, .7), .03)
    rod((-1.1, .7, 1.4), (-1.1, .7, 1.85), .04, ('shade', .3, .7)); ring(-1.1, .7, 1.94, .09, .035, ('shade', .3, .7), (math.pi / 2, 0, 0)); ring(-1.1, .7, 1.33, .07, .03, ('shade', .3, .7), (math.pi / 2, 0, 0))
    box(-.3, .5, .96, .95, .3, .04, ('shade', .3, .5), .015); box(-.3, .62, 1.02, .95, .05, .62, 'dark', .03, (-.12, 0, 0)); box(-.3, .585, 1.07, .85, .02, .52, ('sky', .4, 0, .8), .02, (-.12, 0, 0))
    for i, (w, t) in enumerate(((.5, 'gold'), (.34, 'coral'), (.6, 'white'), (.42, 'leaf'))): box(-.63 + w / 2, .56 + i * -.012 + .02, 1.42 - i * .1, w, .02, .045, (t, .5, 0, 1), .008)
    def gear(x, y, z, r, m):
        cyl(x, y, z, r, .14, m, .02, (math.pi / 2, 0, 0)); bpy.context.object.location = (x, y, z)
        for i in range(10): a = i * math.pi / 5; box(x + math.cos(a) * r, y, z + math.sin(a) * r - .06, .12, .13, .12, m, .02, (0, -a, 0))
        cyl(x, y, z, r * .35, .16, 'ink', .01, (math.pi / 2, 0, 0)); bpy.context.object.location = (x, y, z)
    gear(1.35, .45, .5, .42, GOLD); gear(1.95, .5, .98, .26, ('coral', .4)); gear(1.98, .45, .28, .24, ('shade', .3, .6)); lamp(-2.05, .5, 0, 1.9)


def work():
    """A wall laid brick by brick and a list where everything is ticked."""
    ledge(4.7, 1.9, 'sky', 'rock', 'white', 2)
    y = .5; q = random.Random(4)
    for row in range(6):
        n = 5 if row < 4 else (4 if row == 4 else 2)
        for i in range(n): box(-1.72 + i * .5 + (.25 if row % 2 else 0), y, row * .27, .47, .42, .24, ('coral' if q.random() > .3 else 'red', .6), .03)
    box(-.45, y, 1.1, 2.55, .36, .012, 'cream', .003); box(-.62, y, 1.36, .47, .42, .05, 'cream', .02); box(-.62, y - .02, 1.44, .47, .42, .24, 'gold', .03, (0, .12, 0))
    ball(-1.5, y, 1.66, .3, ('gold', .35), (1, 1.1, .85)); cyl(-1.5, y - .04, 1.62, .38, .04, ('gold', .35), .015); ball(-1.5, y, 1.7, .3, ('gold', .35), (.22, 1.14, .88))
    x = 1.55; box(x, y, .02, 1.25, .1, 1.75, 'bark', .06, (-.06, 0, 0)); box(x, y - .08, .1, 1.08, .04, 1.52, 'paper', .02, (-.06, 0, 0)); box(x, y - .02, 1.66, .5, .16, .18, GOLD, .04)
    for i in range(3):
        z = 1.3 - i * .42; f = y - .13 + (z - .9) * .06
        box(x - .3, f, z - .13, .27, .04, .27, 'leaf', .04); rod((x - .37, f - .05, z), (x - .31, f - .05, z - .06), .022, 'white'); rod((x - .31, f - .05, z - .06), (x - .21, f - .05, z + .07), .022, 'white')
        box(x + .16, f, z - .03, .48 - i * .07, .03, .06, 'stone', .01)


def doors():
    ledge(4.9, 1.9, 'white', 'stone', 'coral', 3)
    for x, t, open_ in ((-1.6, 'mint', 0), (0, 'coral', 1), (1.6, 'violet', 0)):
        w, h, y = 1.02, 1.95, .55
        for s in (-1, 1): box(x + s * (w / 2 + .06), y, 0, .14, .28, h + .12, 'ink', .03)
        box(x, y, h, w + .26, .28, .14, 'ink', .03); cyl(x, y, 0, .5, .03, GOLD)
        bpy.context.object.scale = (1.1, .5, 1); bpy.context.object.location = (x, y - .35, .015)
        if open_:
            box(x, y + .1, .02, w, .03, h, ('cream', .5, 0, 3.2), .005); a = -1.15; box(x - w / 2 + math.cos(a) * w / 2, y + math.sin(a) * w / 2, .02, w, .08, h - .02, t, .03, (0, 0, a)); ball(x - w / 2 + math.cos(a) * w * .88 + .06, y + math.sin(a) * w * .88, .95, .055, GOLD)
        else:
            box(x, y - .05, .02, w, .08, h - .02, t, .03)
            for zz in (.2, 1.08): box(x, y - .1, zz, w * .68, .04, .68, t, .03)
            ball(x + .38, y - .16, .97, .055, GOLD)
        box(x, y - .1, h + .1, .56, .16, .28, GOLD if open_ else ('shade', .4), .03); [ball(x + a, y - .19, h + .24, .022, 'ink', (1, .5, 1)) for a in (-.21, .21)]
    # The bag you carry from one job to the next.
    box(2.05, -.1, 0, .62, .26, .44, 'bark', .06, (0, 0, .2)); ring(2.05, -.1, .47, .1, .025, 'ink', (math.pi / 2, 0, .2)); box(2.02, -.24, .2, .12, .04, .1, GOLD, .01, (0, 0, .2))


def network():
    ledge(5.4, 2, 'leaf', 'moss', 'cream', 4)
    x, y = .1, .5; cyl(x, y, .0, .34, .06, 'ink'); rod((x, y, 0), (x, y, .8), .06, 'ink'); cyl(x, y, .8, 1.0, .09, 'white', .03); bpy.context.object.scale = (1, .62, 1)
    for dx, dy, t in ((-.5, -.12, 'coral'), (.45, -.18, 'gold'), (0, .2, 'violet')): cyl(x + dx, y + dy, .89, .08, .15, t, .015, r2=.1); cyl(x + dx, y + dy, 1.03, .085, .01, 'bark', .002)
    box(x + .02, y - .2, .9, .34, .24, .02, 'paper', .004, (0, 0, .3))
    for dx, t in ((-1.5, 'coral'), (1.5, 'gold')):
        cyl(x + dx, y, .44, .3, .1, t, .04); box(x + dx * 1.17, y, .5, .08, .5, .62, t, .035)
        for a in (.6, 2.2, 3.8, 5.4): rod((x + dx + math.cos(a) * .18, y + math.sin(a) * .18, .46), (x + dx + math.cos(a) * .27, y + math.sin(a) * .27, 0), .025, 'ink')
    # Everyone is a light on the same line.
    for s in (-1, 1): rod((s * 2.4, .75, 0), (s * 2.4, .75, 2.3), .04, 'bark')
    pts = [(-2.4 + i * .48, .75, 2.28 - .5 * math.sin(math.pi * i / 10)) for i in range(11)]; tube(pts, .014, 'ink')
    for i, p in enumerate(pts[1:-1]): ball(p[0], p[1], p[2] - .12, .085, (('cream', 'gold', 'coral')[i % 3], .4, 0, 2.6))
    plant(-2.15, -.05, 0, 1.1, 'white'); plant(2.3, .1, 0, 1)


def trust():
    """A shield for a kept word, an honest scale and a signed paper."""
    ledge(4.7, 1.9, 'ink', 'navy', GOLD, 5); box(0, -.1, 0, 1.7, 1.7, .025, 'red', .01)
    def shield(k, y, depth, m):
        half = [(0, 1.02), (.3, .98), (.6, .86), (.86, .8), (.86, .2), (.8, -.2), (.62, -.6), (.34, -.92), (0, -1.14)]; pts = half + [(-a, b) for a, b in half[-2:0:-1]]
        c = bpy.data.curves.new('s', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth; c.bevel_depth = .04; c.bevel_resolution = 4; sp = c.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for a, b in zip(sp.points, pts): a.co = (b[0] * k, b[1] * k, 0, 1)
        o = bpy.data.objects.new('s', c); o.location = (0, y, 1.3); o.rotation_euler = (math.pi / 2, 0, 0); S.collection.objects.link(o); c.materials.append(mat(*m) if isinstance(m, tuple) else mat(m))
    shield(1.02, .6, .1, GOLD); shield(.84, .5, .06, ('mint', .35)); cyl(0, .6, 0, .5, .16, GOLD, .04)
    f = .36; rod((-.36, f, 1.28), (-.09, f, .98), .085, 'white'); rod((-.09, f, .98), (.42, f, 1.62), .085, 'white')
    for q in ((-.36, 1.28), (-.09, .98), (.42, 1.62)): ball(q[0], f, q[1], .085, 'white')
    x = -1.62; cyl(x, .5, 0, .3, .08, GOLD); rod((x, .5, 0), (x, .5, 1.62), .04, GOLD); ball(x, .5, 1.68, .08, GOLD); rod((x - .5, .5, 1.5), (x + .5, .5, 1.5), .03, GOLD)
    for s in (-1, 1):
        for d in (-.18, .18): rod((x + s * .5, .5, 1.5), (x + s * .5 + d, .5, .92), .01, GOLD)
        cyl(x + s * .5, .5, .84, .12, .08, GOLD, .02, r2=.24); coins(x + s * .5, .5, .9, 3, .13, 3)
    x = 1.6; box(x, .5, 0, .16, .3, .8, 'bark', .03); box(x, .5, 0, .6, .4, .08, 'bark', .03); box(x, .42, .72, 1.0, .1, 1.08, 'bark', .04, (-.2, 0, 0)); box(x, .35, .78, .84, .04, .96, 'paper', .01, (-.2, 0, 0))
    for i, w in enumerate((.6, .5, .56)): box(x, .2 + (1.5 - i * .15) * .1, 1.5 - i * .15, w, .03, .045, 'stone', .008)
    tube([(x - .3, .26, 1.0), (x - .2, .26, 1.12), (x - .14, .26, .98), (x - .05, .26, 1.08), (x + .05, .26, 1.0)], .016, 'navy'); cyl(0, 0, 0, .12, .05, ('red', .4), .02, (math.pi / 2, 0, 0)); bpy.context.object.location = (x + .26, .26, 1.02)


def bridge():
    """The people who work on the left, the people with money on the right, and one way across."""
    for x0, top, side, trim in ((-3.7, 'wood', 'bark', 'deep'), (3.7, 'white', 'stone', GOLD)):
        before = set(S.objects); ledge(3.7, 2, top, side, trim, 6)
        for o in set(S.objects) - before: o.location.x += x0
    n = 15
    for i in range(n): x = -1.95 + i * 3.9 / (n - 1); z = .0; box(x, 0, z - .1, .235, 1.4, .1, GOLD if i % 2 else 'cream', .025)
    for y in (-.68, .68):
        tube([(-2, y, -.1), (0, y, .0), (2, y, -.1)], .05, 'deep')
        if y > 0:
            tube([(-2.1, y, 1.15), (-1, y, .72), (0, y, .6), (1, y, .72), (2.1, y, 1.15)], .035, GOLD)
            for i in range(9): x = -1.7 + i * .425; rod((x, y, 0), (x, y, .6 + .5 * (x / 2) ** 2), .018, GOLD)
        for s in (-1, 1): box(s * 2.05, y, 0, .2, .2, 1.2 if y > 0 else .5, GOLD, .04); ball(s * 2.05, y, 1.28 if y > 0 else .58, .12, GOLD)
    x = -3.9
    for i, t in enumerate(('gold', 'coral', 'white')): cx = x - .85 + i * .8; box(cx, .6, 0, .62, .55, .55 + .25 * (i % 2), 'bark', .04); z = .55 + .25 * (i % 2); ball(cx, .6, z + .02, .27, (t, .35), (1, 1.1, .85)); cyl(cx, .56, z, .34, .04, (t, .35), .015); ball(cx, .6, z + .06, .27, (t, .35), (.22, 1.14, .88))
    rod((x + 1.3, .55, 0), (x + 1.2, .75, 1.5), .035, 'bark'); box(x + 1.21, .72, 1.4, .42, .12, .14, ('stone', .3, .7), .03); lamp(x - 1.5, .6, 0, 1.6)
    x = 3.8; box(x + .1, .68, 0, 1.7, .6, 1.75, ('stone', .4, .4), .09); q = .36
    for r, dy, t in ((.68, 0, ('shade', .25, .8)), (.56, -.06, ('white', .3, .5))): cyl(0, 0, 0, r, .12, t, .03, (math.pi / 2, 0, 0)); bpy.context.object.location = (x + .1, q + dy, .88)
    ring(x + .1, q - .16, .88, .24, .04, GOLD, (math.pi / 2, 0, 0))
    for i in range(3): a = i * math.pi / 3 + .3; rod((x + .1 - math.cos(a) * .38, q - .16, .88 - math.sin(a) * .38), (x + .1 + math.cos(a) * .38, q - .16, .88 + math.sin(a) * .38), .032, GOLD)
    for i, (dx, z) in enumerate(((1.15, 0), (1.45, 0), (1.3, .17))): bar(x + dx - .1, .25, z, .1)
    coins(x - 1.15, .55, 0, 14, .17, 2); coins(x - .95, .35, 0, 8, .17, 3); coins(x - 1.32, .3, 0, 5, .17, 5)


def summit():
    box(0, .4, -.3, 15, 3.4, .3, 'leaf', .14); box(0, .4, -.75, 14.8, 3.2, .5, 'moss', .1); q = random.Random(8)
    for i in range(12):
        x = (i + .5) / 12 * 2 - 1; h = (4.6 - 3 * abs(x)) * q.uniform(.7, 1.1); o = cyl(x * 6.7, .3, -.7 - h, .15, h, 'rock' if i % 2 else 'stone', .04, (0, 0, q.uniform(0, 2)), r2=q.uniform(.85, 1.15), v=8); rough(o, i)
    # The company: four foundation stones, a shop, two floors of light.
    x, y = 1.9, .95
    box(x, y, 0, 5.5, 1.7, .5, GOLD, .05); z = .5
    for i in range(1, 4): box(x - 2.75 + i * 1.375, y, .02, .03, 1.72, .46, 'deep', .005)
    box(x, y, z, 5.2, 1.5, 1.35, 'white', .06); f = y - .76
    for dx in (-1.65, 1.65): box(x + dx, f, z + .22, 1.55, .06, .85, ('cream', .3, 0, 1.6), .03); box(x + dx, f - .02, z + .2, .05, .06, .88, 'white', .01); [box(x + dx - .5 + i * .33, f - .05, z + .22, .2, .08, .2 + .13 * (i % 3), ('coral', 'navy', 'leaf', 'violet')[i], .02) for i in range(4)]
    box(x, f, z, .95, .08, 1.12, ('cream', .3, 0, 2.2), .03)
    for s in (-1, 1): box(x + s * .56, f - .22, z, .06, .46, 1.1, 'coral', .02)
    for i in range(13): o = box(x - 2.55 + i * .425, f - .28, z + 1.2, .425, .66, .09, 'coral' if i % 2 == 0 else 'paper', .03, (.42, 0, 0))
    z += 1.35; box(x, y, z, 5.35, 1.6, .1, 'ink', .03); z += .1
    for k in range(2):
        w = 4.9 - k * .5; box(x, y, z, w, 1.35, 1.0, 'white', .06)
        for i in range(6): wx = x - w / 2 + (i + .5) * w / 6; box(wx, y - .68, z + .16, w / 6 - .16, .05, .68, ('cream' if (i + k) % 3 else 'glass', .25, 0, 1.5 if (i + k) % 3 else .2), .03)
        z += 1; box(x, y, z, w + .14, 1.45, .1, ('coral', 'ink')[k], .03); z += .1
    for dx in (-1.6, 1.6): rod((x + dx, y, z), (x + dx, y, z + .35), .035, 'ink')
    box(x, y, z + .3, 4.1, .16, .78, 'ink', .08)
    cyl(x + 3.25, y - .35, 0, .62, .1, 'white', .03); heap(x + 3.25, y - .35, .1, 1.35, 7, 9)
    for tx, ty, s in ((-6.6, 1, 1.5), (-5.4, 1.3, 1.1), (-1.9, 1.5, 1.35), (6.1, 1.2, 1.45), (6.9, .8, 1.05)): tree(tx, ty, 0, s)
    for i in range(60): ball(q.uniform(-7.2, 7.2), q.uniform(-1.1, -.2), .03, .035, ('paper', 'gold', 'coral')[i % 3])
    rod((-3.2, 1.2, 0), (-3.2, 1.2, 3.1), .045, 'white'); ball(-3.2, 1.2, 3.12, .08, GOLD); o = box(-2.62, 1.2, 2.35, 1.1, .05, .65, 'coral', .02)


def step():
    """A plate of light that AI lays: glass, a gold frame, and a printed circuit under the surface."""
    y = STAND; box(0, y, -.2, 1.9, 1.5, .2, ('sky', .12), .1); box(0, y, -.02, 1.66, 1.26, .035, ('paper', .3, 0, 1.5), .015); box(0, y, -.27, 1.6, 1.2, .1, ('gold', .3, 0, 1.8), .04); q = random.Random(2); front = y - .755
    box(0, y, -.13, 1.93, 1.53, .035, GOLD, .015)
    for s in (-1, 1):
        for t in (-1, 1): box(s * .86, y + t * .66, -.215, .22, .22, .245, GOLD, .05)
        for i in range(4): x = s * (.14 + i * .15); z = y - .42 + .27 * i; rod((s * .1, z, .018), (x, z, .018), .012, ('gold', .3, 0, 1.6)); rod((x, z, .018), (x + s * .09, z + .09, .018), .012, ('gold', .3, 0, 1.6)); ball(x + s * .09, z + .09, .02, .028, ('gold', .3, 0, 2.4), (1, 1, .5))
    box(0, y - .03, .012, .3, .3, .02, ('ink', .25), .02); ball(0, y - .03, .035, .07, ('gold', .3, 0, 3), (1, 1, .35))
    for i in range(9): ball(-.64 + i * .16, front - .02, -.055, .018, ('gold', .3, 0, 3))


def orb():
    """The guide: a small round helper with a face, so AI reads as someone who helps."""
    ball(0, 0, 0, .56, ('white', .16)); ball(0, -.17, .02, .45, ('dark', .08), (1, .98, .74))
    for s in (-1, 1): ball(s * .16, -.585, .04, .075, ('gold', .3, 0, 3), (.8, .4, 1.35)); ball(s * .56, 0, 0, .13, GOLD, (.5, 1, 1))
    tube([(-.09, -.6, -.12), (0, -.6, -.16), (.09, -.6, -.12)], .016, ('gold', .3, 0, 3)); ring(0, 0, 0, .57, .018, GOLD, (.0, 0, 0))


def rings():
    for a, b in ((.35, .5), (.4, -.6)): ring(0, 0, 0, .92, .026, ('gold', .25, .4, .5), (a, b, 0))
    for a in (.5, 2.6): ball(math.cos(a) * .8, -.3, math.sin(a) * .42, .075, ('paper', .3, 0, 3))


def puffs(all_):
    m = bpy.data.metaballs.new('c'); m.resolution = m.render_resolution = .05; m.threshold = .35; o = bpy.data.objects.new('c', m); S.collection.objects.link(o); m.materials.append(mat('white', 1))
    for x, z, r in all_: e = m.elements.new(); e.co = (x, 0, z); e.radius = r * 1.45


def cloud():
    puffs(((-1.5, 0, .5), (-.8, .28, .72), (.1, .5, .95), (1, .25, .74), (1.65, -.02, .46), (0, -.12, .7), (-.7, -.16, .52), (.8, -.16, .55)))


def cloud2():
    puffs(((-1.2, 0, .46), (-.45, .3, .68), (.45, .12, .6), (1.15, -.06, .42), (0, -.14, .5)))


def city():
    q = random.Random(5); x = -9
    while x < 9:
        w, h = q.uniform(.7, 1.5), q.uniform(1, 4.2); box(x + w / 2, q.uniform(0, 1), 0, w, 1, h, ('shade', .9), .04)
        if q.random() > .7: rod((x + w / 2, .5, h), (x + w / 2, .5, h + .5), .03, 'shade')
        x += w + q.uniform(.02, .3)


TURNS = 16


def coin(i): money(0, 0, 0, .42, (math.pi / 2, 0, math.pi * i / TURNS))


R = 1.96


def arc(a, b, r0, r1, d, m):
    n = max(8, int((b - a) * 40)); v, p = [], []
    for i in range(n + 1):
        t = a + (b - a) * i / n
        for r, y in ((r0, -d), (r1, -d), (r1, d), (r0, d)): v.append((math.cos(t) * r, y, math.sin(t) * r))
    for i in range(n):
        for k in range(4): p.append((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k))
    p += [(3, 2, 1, 0), tuple(n * 4 + k for k in range(4))]; me = bpy.data.meshes.new('a'); me.from_pydata(v, [], p); me.update(); o = bpy.data.objects.new('a', me); S.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(); bpy.ops.object.mode_set(mode='OBJECT'); o.data.materials.append(mat(*m) if isinstance(m, tuple) else mat(m)); q = o.modifiers.new('b', 'BEVEL'); q.width = .02; q.segments = 3; return o


def tyre(a, b, dx=0, dz=0):
    """Rubber with lugs outside, a steel ring with rivets, and the ends of the boards the runner steps on."""
    before = set(S.objects); arc(a, b, R + .02, R + .09, .16, ('dark', .55)); arc(a, b, R - .035, R + .025, .19, ('stone', .28, .8)); arc(a, b, R - .1, R - .035, .13, ('shade', .25, .8)); arc(a, b, R - .012, R + .004, .195, GOLD); step = math.pi / 36
    t = math.ceil(a / step) * step
    while t < b - .01: box(math.cos(t) * (R + .09), 0, math.sin(t) * (R + .09) - .05, .045, .34, .1, ('dark', .5), .012, (0, -t, 0)); t += step
    step = math.pi / 18; t = math.ceil(a / step) * step
    while t < b - .01: box(math.cos(t) * (R - .125), 0, math.sin(t) * (R - .125) - .075, .05, .3, .15, 'wood', .015, (0, -t, 0)); ball(math.cos(t) * (R - .066), -.135, math.sin(t) * (R - .066), .02, GOLD, (1, .6, 1)); t += step
    for o in set(S.objects) - before: o.location.x += dx; o.location.z += dz


def rim():
    h = math.pi / 12; tyre(math.pi / 2 - h + .002, math.pi / 2 + h - .002, 0, -R)
    for s in (-1, 1): t = s * (h - .05); box(math.sin(t) * R, -.2, math.cos(t) * R - R - .09, .075, .03, .15, ('stone', .3, .8), .012, (0, t, 0)); [ball(math.sin(t) * (R + d), -.22, math.cos(t) * (R + d) - R, .015, GOLD) for d in (-.045, .03)]


def bar_of(x0, x1, turn=0):
    c, s = math.cos(turn), math.sin(turn); at = lambda x: (c * x, 0, s * x); rod(at(x0), at(x1), .026, ('shade', .22, .85)); rod(at(x0), at(x0 + .22), .044, ('stone', .3, .8)); rod(at(x1 - .16), at(x1), .042, ('stone', .3, .8))
    for x in (x0 + .22, x1 - .17): rod(at(x), at(x + .035), .054, GOLD)


def spoke(): bar_of(-.82, .9)


def hub():
    turn = (math.pi / 2, 0, 0)
    for r, y, d, m in ((.25, 0, .24, ('stone', .3, .8)), (.21, -.06, .3, ('dark', .35)), (.115, -.12, .28, GOLD)): cyl(0, 0, 0, r, d, m, .025, turn); bpy.context.object.location = (0, y, 0)
    ring(0, -.21, 0, .185, .012, GOLD, turn); ball(0, -.26, 0, .07, ('paw', .2, .8), (1, .5, 1))
    for i in range(8): a = i * math.pi / 4 + .39; ball(math.cos(a) * .15, -.215, math.sin(a) * .15, .022, ('shade', .2, .9), (1, .7, 1))


def wheel():
    tyre(0, 2 * math.pi - .0001); hub()
    for i in range(8): bar_of(.15, 1.88, i * math.pi / 4)


def stand():
    y = -.35; steel = ('stone', .35, .6)
    for s in (-1, 1):
        rod((0, y, 1.88), (s * 1.05, y, -.12), .075, steel); rod((s * .1, y, 1.69), (s * .16, y, 1.575), .1, GOLD); rod((s * .93, y, .11), (s * .985, y, .005), .1, GOLD); box(s * 1.05, y, -.18, .56, .5, .07, 'ink', .025); box(s * 1.05, y, -.11, .3, .36, .06, ('stone', .4, .5), .02)
        for a in (-.2, .2): cyl(s * 1.05 + a, y - .14, -.11, .035, .05, GOLD, .01, v=6)
    rod((-.62, y, .7), (.62, y, .7), .05, steel); box(0, y - .06, .6, .42, .05, .2, ('ink', .35), .03)
    for s in (-1, 1): ball(s * .62, y - .05, .7, .075, GOLD, (1, .7, 1)); ball(s * .17, y - .09, .7, .016, GOLD)


# name: draw, width, height, height of the middle above the standing line, camera tilt
SHOTS = {
    'ground': (ground, 28, 4.4, -1.8, TILT), 'bowl': (bowl, 1.5, 1.5, .5, TILT), **{f'boss-{i}': ((lambda i=i: boss(i)), 4.6, 6.4, 2.85, TILT) for i in range(6)}, 'know': (know, 5.2, 4.2, .55, TILT), 'work': (work, 5.2, 4.2, .55, TILT), 'doors': (doors, 5.4, 4.6, .65, TILT),
    'network': (network, 6, 4.6, .7, TILT), 'trust': (trust, 5.2, 4.7, .75, TILT), 'bridge': (bridge, 11.6, 4, .25, TILT), 'summit': (summit, 15.6, 10.4, .35, TILT), 'step': (step, 2.3, 1.1, -.05, TILT),
    'orb': (orb, 1.4, 1.4, 0, 0), 'rings': (rings, 2.1, 2.1, 0, 0), 'cloud': (cloud, 4.6, 2.6, .3, 0), 'cloud2': (cloud2, 3.6, 2, .1, 0), 'city': (city, 18, 5.4, 2.4, 0), **{f'coin-{i:02d}': ((lambda i=i: coin(i)), 1, 1, 0, 0) for i in range(TURNS)},
    'rim': (rim, 1.3, .6, 0, 0), 'spoke': (spoke, 2, .2, 0, 0), 'hub': (hub, .6, .6, 0, 0), 'wheel': (wheel, 4.4, 4.4, 0, 0), 'stand': (stand, 3, 2.6, .9, 0),
}


def aim(w, h, mid, tilt, k):
    """The one camera and the one light that every picture shares. k is pixels per unit."""
    at = Vector((0, STAND if tilt else 0, mid)); cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h); cam.data.clip_end = 100
    cam.location = at + Vector((0, -math.cos(tilt), math.sin(tilt))) * 30; cam.rotation_euler = (math.pi / 2 - tilt, 0, 0); S.camera = cam
    big = max(1, w / 6)
    for loc, size, power, tone in (((-5, -7, 9), 5, 900, (1, .96, .9)), ((8, -6, 4), 7, 260, (.8, .88, 1)), ((3, 8, 7), 5, 500, (1, .9, .78))):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size * big; l.energy = power * big * big; l.color = tone; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = Vector(loc) * big + at; o.rotation_euler = (at - o.location).to_track_quat('-Z', 'Y').to_euler()
    S.render.resolution_x = round(w * k); S.render.resolution_y = round(h * k)


def shoot(name):
    draw, w, h, mid, tilt = SHOTS[name]
    for o in list(S.objects): bpy.data.objects.remove(o)
    draw(); aim(w, h, mid, tilt, PX if w < 12 else 130 if w < 20 else 70); S.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
    return dict(w=round(w * 100), h=round(h * 100), y=round((h / 2 + mid * math.cos(tilt)) * 100))


S.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
for d in p.devices: d.use = True
S.cycles.device = 'GPU'; S.cycles.samples = 96; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'
S.world = S.world or bpy.data.worlds.new('w'); S.world.use_nodes = True; b = S.world.node_tree.nodes.get('Background') or S.world.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (.78, .86, 1, 1); b.inputs[1].default_value = .75
if __name__ == '__main__':
    sizes = {n: shoot(n) for n in SHOTS if not ONLY or n in ONLY}
    print('SIZES', json.dumps(sizes))
