# Draws the wolves of the landing climb: one furry body on the skeleton of site/public/wolf.js, in five coats, as one sheet of frames per coat.
#   Blender -b -P site/hero/blender/wolf.py -- <out folder> [strip ...] [test]
# Lengths are in units of the scene in hero.js, with y up. The body is built once at rest and bent for each frame, so no hair ever jumps.
import bpy, sys, os, math, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from climb import S, OUT, ONLY, TILT, aim, mat, noise_free

TAU = math.pi * 2
mix = lambda a, b, k: a + (b - a) * k
clamp = lambda x, a=0, b=1: max(a, min(b, x))


# ---- the skeleton, the same sums as pose() in site/public/wolf.js

def track(keys, k): i = min(len(keys) - 2, int(k * (len(keys) - 1))); u = k * (len(keys) - 1) - i; return mix(keys[i], keys[i + 1], u * u * (3 - 2 * u))


def joint(a, b, p, q, bend):
    dx, dy = b[0] - a[0], b[1] - a[1]; d = clamp(math.hypot(dx, dy), abs(p - q) + 1, p + q - .5); t = math.atan2(dy, dx) + bend * math.acos((p * p + d * d - q * q) / (2 * p * d))
    return a[0] + p * math.cos(t), a[1] + p * math.sin(t)


def skeleton(go=0, speed=1, phase=0, leap=None, time=0, howl=0):
    air = 0 if leap is None else clamp(min(leap, 1 - leap) / .14); run = go * speed * (1 - air); rest = 1 - max(go, air); wave = lambda at: math.cos(TAU * (phase - at))
    flex = run * wave(.88) + (air * track([-1, -.9, .5, .5, -.2], leap) if air else 0); breath = math.sin(time * TAU) * rest
    up = -run * 8 * math.cos(2 * TAU * (phase - .88)) - go * (1 - speed) * 1.6 * math.cos(2 * TAU * phase); pitch = run * -.075 * wave(.22)
    duty = mix(.62, .25, speed); reach = mix(124, 310, speed) * duty

    def step(home, offset, front):
        c = (phase - offset) % 1; u = (c - duty) / (1 - duty); s = math.sin(math.pi * clamp(u))
        px = home + (reach * (.5 - c / duty) if c < duty else reach * (u * u * (3 - 2 * u) - .5) + speed * ((30 if front else 20) * math.sin(math.pi * clamp(u) ** 2) - (14 if front else 30) * math.sin(math.pi * clamp(u * 2.1))))
        py = 0 if c < duty else -s * mix(13, 34 if front else 28, speed); fold = (c / duty - .4) * .7 if c < duty else s * (1.25 if front else .9)
        px = mix(home, px, go); py *= go; fold *= go
        if air:
            far = 9 if offset > 0 and offset != .42 else 0
            px = mix(px, track([34, 62, 84, 96, 74] if front else [-92, -112, -84, -34, -34], leap) - far, air); py = mix(py, track([-34, -54, -52, -30, -4] if front else [-4, -20, -44, -44, -18], leap), air)
            fold = mix(fold, track([1.5, 1.2, .5, 0, -.1] if front else [.5, 1, 1.1, .7, .2], leap), air)
        return px, py, fold
    hip = (-45 + flex * 7, -84 + up); sho = (35 - flex * 5, -84 + up + breath * .9)

    def bow(p, k=1): a = pitch * k; x, y = p[0], p[1] + 70; return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a) - 70
    B = {}

    def bone(name, a, b, bent=True): B[name] = (bow(a), bow(b)) if bent else (a, b)

    def place(name, root, at, front):
        px, py, fold = at; gx, gy = bow((px, py - 4), -1); up2 = 17 if front else 27; a = (-1.45 if front else -1.86) - fold * (1 if front else .75); ankle = (gx + math.cos(a) * up2, gy + math.sin(a) * up2)
        p, q = (31, 36) if front else (35, 37); mid = joint(root, ankle, p, q, 1 if front else -1); l = math.hypot(ankle[0] - mid[0], ankle[1] - mid[1]); end = (mid[0] + (ankle[0] - mid[0]) / l * q, mid[1] + (ankle[1] - mid[1]) / l * q); foot = (end[0] + gx - ankle[0], end[1] + gy - ankle[1])
        t = clamp(fold, -.3, 1.4) * .75; bone(name + 0 * 'x' + '1', root, mid); bone(name + '2', mid, end); bone(name + '3', end, foot); bone(name + '4', foot, (foot[0] + math.cos(t) * 10, foot[1] + math.sin(t) * 10))
    place('hf', (hip[0] + 3, hip[1]), step(-40, mix(.5, .1, speed), False), False); place('ff', (sho[0] + 3, sho[1]), step(42, mix(.75, .54, speed), True), True)
    place('hn', hip, step(-50, 0, False), False); place('fn', sho, step(34, mix(.25, .42, speed), True), True)
    low = mix(0, 13, max(run, air * .8)) - howl * 6; nape = (sho[0] + 27 + low * .7, sho[1] - 38 + low); half = (mix(hip[0], sho[0], .5), mix(hip[1], sho[1], .5) - flex * 7)
    bone('loin', hip, half); bone('chest', half, sho); quick = max(run, air)
    nod = math.radians(run * wave(.6) * 5 + mix(0, 12, quick) - howl * 52 + breath * .8); at = (nape[0] + 13 - howl * 6, nape[1] - 2 + breath * .6 - howl * 3)
    bone('neck', sho, at); bone('head', at, (at[0] + math.cos(nod) * 30, at[1] + math.sin(nod) * 30))
    sway = math.sin(TAU * phase - 1) * 6 if quick > .3 else math.sin(time * TAU + .7) * 5; t2 = mix(1.3, .12, quick) - howl * .1; pts = []
    for k in (0, .25, .5, .75, 1): a = t2 - k * mix(.45, .25, quick); pts.append((hip[0] - 16 - math.cos(a) * 66 * k, hip[1] - 10 + math.sin(a) * 66 * k + sway * k * k))
    for i in range(4): bone(f't{i}', pts[i], pts[i + 1])
    return B, dict(gape=math.radians(howl * 17 + quick * 9), ear=math.radians(quick * 26 + howl * 26))


REST, _ = skeleton()
YAW = math.radians(-24)
HK = 1.3


def frame3(bones, more):
    """One 3 by 4 matrix per bone, from the body at rest to this frame. x is forward, y is away from the viewer, z is up."""
    M = {}
    for n, (a, b) in bones.items():
        (a0, b0) = REST[n]; d0 = np.subtract(b0, a0); d1 = np.subtract(b, a); l0, l1 = np.hypot(*d0), np.hypot(*d1); t = math.atan2(d1[1], d1[0]) - math.atan2(d0[1], d0[0]); c, s = math.cos(t), math.sin(t)
        R = np.array([[c, -s], [s, c]]); u = d0 / l0; R = R @ (np.eye(2) + np.outer(u, u) * (l1 / l0 - 1)); o = np.array(a) - R @ np.array(a0); M[n] = np.array([[R[0, 0], 0, -R[0, 1], o[0]], [0, 1, 0, 0], [-R[1, 0], 0, R[1, 1], -o[1]]])

    def about(p, R): m = np.eye(4); m[:3, :3] = R; m[:3, 3] = np.array(p) - R @ np.array(p); return m
    pitch = lambda a: np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); H = np.vstack([M['head'], [0, 0, 0, 1]]); x, y = REST['head'][0]
    yaw = np.array([[math.cos(YAW), -math.sin(YAW), 0], [math.sin(YAW), math.cos(YAW), 0], [0, 0, 1]]); H = H @ about((x - 6, 0, -y), yaw); M['head'] = H[:3]
    M['jaw'] = (H @ about(face(0, 7), pitch(more['gape'])))[:3]
    for n, s in (('en', -1), ('ef', 1)): M[n] = (H @ about(face(-10, -14, s * 9), pitch(-more['ear'])))[:3]
    return M


def face(x, y, side=0): ox, oy = REST['head'][0]; return np.array([ox + x * HK, side * HK, -(oy + y * HK)])


# ---- the body at rest: many balls, each owned by one bone

def balls():
    out = []

    def chain(bone, pts, flat=1.0, side=0, gap=1.6):
        for (x0, y0, r0), (x1, y1, r1) in zip(pts, pts[1:]):
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) / gap))
            for i in range(n + 1): k = i / n; out.append((bone, mix(x0, x1, k), side, -mix(y0, y1, k), mix(r0, r1, k), flat))

    def on(name, k): a, b = REST[name]; return mix(a[0], b[0], k), mix(a[1], b[1], k)
    chain('loin', [(-49, -88, 16.5), (-26, -89, 15.5), (-6, -87, 18)], .8); chain('chest', [(-6, -87, 18), (14, -84, 23), (34, -86, 26)], .8); chain('chest', [(34, -86, 26), (46, -88, 20)], .8)
    chain('neck', [(36, -96, 24), (53, -109, 21.5), (67, -119, 18)], .84)
    H = lambda pts: [(*(lambda p: (p[0], -p[2]))(face(x, y)), r * HK) for x, y, r in pts]
    chain('head', H([(-9, -1, 16), (2, -3, 15)]), 1.02); chain('head', H([(-13, 7, 13.5), (-3, 8, 12)]), 1.14); chain('head', H([(6, -4, 12.2), (15, -1.8, 8.8), (27, -.6, 6.5), (39, -.4, 5.2)]), .86)
    for n, s in (('en', -10), ('ef', 10)): chain(n, H([(-9, -13, 9), (-10, -21, 7.6), (-11, -29, 4.6), (-11.5, -37, .9)]), .5, s * HK, .8)
    for n, s in (('hn', -9.5), ('hf', 9.5)):
        r, k, e, f = REST[n + '1'][0], REST[n + '1'][1], REST[n + '2'][1], REST[n + '3'][1]
        chain(n + '1', [(r[0], r[1] + 2, 19), (mix(r[0], k[0], .55), mix(r[1], k[1], .55), 16.5), (*k, 10.8)], .56, s); chain(n + '2', [(*k, 10.4), (mix(k[0], e[0], .55), mix(k[1], e[1], .55), 6.6), (*e, 5)], .78, s); chain(n + '3', [(*e, 5), (*f, 4.6)], .85, s)
    for n, s in (('fn', -10), ('ff', 10)):
        r, k, e, f = REST[n + '1'][0], REST[n + '1'][1], REST[n + '2'][1], REST[n + '3'][1]
        chain(n + '1', [(r[0], r[1] + 2, 16), (*k, 9.6)], .62, s); chain(n + '2', [(*k, 9.2), (mix(k[0], e[0], .5), mix(k[1], e[1], .5), 6.6), (*e, 5.2)], .82, s); chain(n + '3', [(*e, 5.2), (*f, 4.7)], .88, s)
    for n, s in (('hn', -9.5), ('hf', 9.5), ('fn', -10), ('ff', 10)):
        x, y = REST[n + '4'][0]; chain(n + '4', [(x - 1, y + .4, 5.2), (x + 5, y + 1, 5)], 1.05, s)
        for d in (-4.2, -1.4, 1.4, 4.2): chain(n + '4', [(x + 6, y + 1.3, 3.1), (x + 10.5 - abs(d) * .45, y + 1.9, 2.5)], .8, s + d)
    for i, (a, b) in enumerate(((6, 8.5), (8.5, 10.5), (10.5, 8.5), (8.5, 2))): (p, q) = REST[f't{i}']; chain(f't{i}', [(*p, a), (*q, b)], .9)
    return out


def jawballs(): return [('jaw', *(lambda p: (p[0], 0, p[2]))(face(mix(-2, 31, k / 14), mix(8.6, 5.6, k / 14))), mix(6.8, 3.3, k / 14) * HK, .8) for k in range(15)]


def skin(name, items, voxel=1.1, smooth=7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); s = bpy.context.object; v0 = np.array([v.co[:] for v in s.data.vertices]); f0 = np.array([p.vertices[:] for p in s.data.polygons]); bpy.data.objects.remove(s)
    V = np.concatenate([v0 * [r, r * flat, r] + [x, y, z] for _, x, y, z, r, flat in items]); F = np.concatenate([f0 + i * len(v0) for i in range(len(items))])
    me = bpy.data.meshes.new(name); me.from_pydata((V / 100).tolist(), [], F.tolist()); o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = voxel / 100; a = o.modifiers.new('s', 'SMOOTH'); a.factor = .5; a.iterations = smooth
    a = o.modifiers.new('t', 'TRIANGULATE'); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me2
    for p in me2.polygons: p.use_smooth = True
    n = len(me2.vertices); P = np.empty(n * 3); me2.vertices.foreach_get('co', P); P = P.reshape(-1, 3) * 100; N = np.empty(n * 3); me2.vertices.foreach_get('normal', N); T = np.empty(len(me2.polygons) * 3, int); me2.polygons.foreach_get('vertices', T)
    return o, P, N.reshape(-1, 3), T.reshape(-1, 3)


def weights(P, items, names, soft=2.6):
    D = np.full((len(P), len(names)), 1e3)
    for b, x, y, z, r, flat in items:
        j = names.index(b); d = np.sqrt((P[:, 0] - x) ** 2 + ((P[:, 1] - y) / flat) ** 2 + (P[:, 2] - z) ** 2) - r; D[:, j] = np.minimum(D[:, j], d)
    W = np.exp(-(D - D.min(1, keepdims=True)) / soft); W[W < .01] = 0; return W / W.sum(1, keepdims=True)


# ---- the coat

def oklch(L, C, h): a, b = C * math.cos(math.radians(h)), C * math.sin(math.radians(h)); l, m, s = (L + .3963377774 * a + .2158037573 * b) ** 3, (L - .1055613458 * a - .0638541728 * b) ** 3, (L - .0894841775 * a - 1.291485548 * b) ** 3; return np.clip([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s], 0, 1)


COATS = {'wolf': ((.56, .022, 262), (.3, .03, 268), (.94, .028, 84)), 'pal-1': ((.62, .115, 50), (.38, .07, 38), (.93, .035, 82)), 'pal-2': ((.86, .018, 85), (.66, .03, 70), (.98, .01, 90)), 'pal-3': ((.47, .04, 52), (.29, .03, 45), (.86, .04, 78)), 'pal-5': ((.78, .095, 76), (.55, .085, 60), (.96, .03, 88))}
ramp = lambda x, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))


def pattern(P, W, names, seed=3):
    """How dark and how pale the coat is at each spot of the body at rest: a dark saddle, a pale belly, a mask."""
    w = lambda *n: sum(W[:, names.index(i)] for i in n if i in names); q = np.random.default_rng(seed); x, y, z = P.T; j = np.sin(x * .33) * 2.2 + np.sin(x * .81 + 1) * 1.6 + q.normal(0, 2.2, len(P))
    trunk = w('loin', 'chest', 'neck'); up = z - (88 + np.clip(x - 30, 0, 60) * .85); dark = trunk * ramp(up + j, 3, 13); pale = trunk * (1 - ramp(up + j * .7, -20, -7)); pale = np.maximum(pale, w('neck', 'chest') * ramp(x - z * .55 + j, -4, 9) * (1 - ramp(up, 4, 14)))
    for n in ('hn', 'hf', 'fn', 'ff'): leg = w(n + '1', n + '2', n + '3', n + '4'); pale = np.maximum(pale, leg * (1 - ramp(z + j, 24, 52)) * .92); dark = dark * (1 - leg * .55)
    dark = np.maximum(dark, w('t3') * ramp(j, -9, -3)); dark = np.maximum(dark, w('t0', 't1', 't2') * ramp(z - 60 - (x + 62) * -.0 + j, 14, 26) * .7)
    ox, oy = REST['head'][0]; hx, hz, hy = (x - ox) / HK, (z + oy) / HK, np.abs(y) / HK; head = w('head'); hj = j * .35
    dark = np.maximum(dark, head * ramp(hz + hj - np.clip(hx, 0, 40) * -.18, 6.5, 10.5) * (1 - ramp(hy, 7, 13) * .4)); pale = np.maximum(pale * (1 - head), head * (1 - ramp(hz + hj + np.clip(hx, -30, 0) * .2, -4.5, .5))); pale = np.maximum(pale, head * np.exp(-((hx - 8) ** 2 / 14 + (hz - 13.4) ** 2 / 4)) * (hy > 3) * .8); dark = dark * (1 - pale * .8)
    ear = w('en', 'ef'); dark = np.maximum(dark, ear * ramp(hz + hj, 23, 31)); dark = np.maximum(dark, ear * ramp(hx, -9, -5) * .75)
    if 'jaw' in names: pale = np.ones(len(P)) * .95; dark = dark * 0
    return np.clip(dark, 0, 1), np.clip(pale, 0, 1)


def paint(coat, dark, pale, grain): a, d, p = (oklch(*c) for c in COATS[coat]); c = a + (d - a) * dark[:, None]; c = c + (p - c) * pale[:, None]; return np.clip(c * grain[:, None], 0, 1)


def fur(P, N, T, W, names, count, seed=5):
    """Roots on the skin, with a length and a direction that follow the body part they grow on."""
    q = np.random.default_rng(seed); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; area = np.linalg.norm(np.cross(b - a, c - a), axis=1); t = q.choice(len(T), count, p=area / area.sum()); u, v = q.random(count), q.random(count); flip = u + v > 1; u[flip], v[flip] = 1 - u[flip], 1 - v[flip]; k = np.stack([1 - u - v, u, v], 1)
    at = lambda A: (A[T[t]] * k[:, :, None]).sum(1); R, n, w = at(P), at(N), at(W); n /= np.linalg.norm(n, axis=1, keepdims=True); flow = np.zeros((len(names), 3)); size = np.zeros(len(names))
    for i, b in enumerate(names):
        if b in REST: (p0, p1) = REST[b]; d = np.array([p1[0] - p0[0], 0, p0[1] - p1[1]]); d = d / np.linalg.norm(d)
        if b in ('loin', 'chest'): flow[i] = (-1, 0, -.35); size[i] = 9.5
        elif b == 'neck': flow[i] = (-.75, 0, -.8); size[i] = 13
        elif b == 'head': flow[i] = (-1, 0, -.12); size[i] = 5
        elif b == 'jaw': flow[i] = (-1, 0, -.3); size[i] = 2.6
        elif b in ('en', 'ef'): flow[i] = (0, 0, 1); size[i] = 3
        elif b[0] == 't': flow[i] = d; size[i] = (10, 15, 17, 16)[int(b[1])]
        else: flow[i] = d; size[i] = (7.5, 4.6, 3, 1.8)[int(b[2]) - 1]
    d = w @ flow; L = w @ size; ox, oy = REST['head'][0]; hx = (R[:, 0] - ox) / HK; head = w[:, names.index('head')] if 'head' in names else np.zeros(count)
    L = L * (1 - head * ramp(hx, 4, 20) * .72) * (1 + head * (1 - ramp(hx, -16, -4)) * 1.5); d = d + n * [0, .35, 0]; L *= q.uniform(.65, 1.2, count)
    d = d + q.normal(0, .13, (count, 3)); d -= n * (d * n).sum(1, keepdims=True); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-6
    # Hair lies in tufts, like the wool that puppet makers put on by hand: each strand leans to the tip of the nearest tuft.
    from mathutils.kdtree import KDTree
    tufts = np.arange(max(1, count // 26)); tree = KDTree(len(tufts))
    for i in tufts: tree.insert(R[i], int(i))
    tree.balance(); near = np.array([tree.find(p)[1] for p in R]); far = np.linalg.norm(R - R[near], axis=1); lean = (.72 * np.exp(-(far / 5) ** 2))[:, None]; L = L * 1.12
    tip = d * L[:, None]; tip = tip * (1 - lean) + (R[near] + d[near] * L[near][:, None] * 1.08 - R) * lean; L = np.linalg.norm(tip, axis=1); d = tip / (L[:, None] + 1e-6)
    return R, n, w, d, L


def strands(name, count):
    c = bpy.data.hair_curves.new(name); c.add_curves([4] * count); o = bpy.data.objects.new(name, c); S.collection.objects.link(o)
    r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.tile(np.array([.34, .3, .19, .02]) / 100, count).astype('f')); c.attributes.new('coat', 'FLOAT_COLOR', 'CURVE'); return o


def coatmat(rough):
    m = bpy.data.materials.new('coat'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'coat'; t.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .35; b.inputs['Sheen Weight'].default_value = .25; b.inputs['Sheen Roughness'].default_value = .4; return m


class Fur:
    def __init__(self, name, items, count, **more):
        self.names = list(dict.fromkeys(i[0] for i in items)); self.body, self.P, self.N, T = skin(name, items, **more); self.W = weights(self.P, items, self.names); self.R, self.n, self.w, self.d, self.L = fur(self.P, self.N, T, self.W, self.names, count)
        self.hair = strands(name + 'h', count); self.hair.data.materials.append(coatmat(.55)); self.body.data.materials.clear(); self.body.data.materials.append(coatmat(.8)); self.body.data.attributes.new('coat', 'FLOAT_COLOR', 'POINT')
        q = np.random.default_rng(9); self.tone = pattern(self.P, self.W, self.names), pattern(self.R, self.w, self.names); self.grain = np.full(len(self.P), .72), q.uniform(.78, 1.2, count); self.count = count

    def dye(self, coat):
        for o, (dark, pale), g in ((self.body, self.tone[0], self.grain[0]), (self.hair, self.tone[1], self.grain[1])): c = paint(coat, dark, pale, g); o.data.attributes['coat'].data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f').ravel()); o.data.update_tag()

    def bend(self, M):
        A = np.stack([M[n] for n in self.names]); bent = lambda P, W: np.einsum('vb,bij,vj->vi', W, A, np.c_[P, np.ones(len(P))], optimize=True); turned = lambda D, W: np.einsum('vb,bij,vj->vi', W, A[:, :, :3], D, optimize=True)
        self.body.data.vertices.foreach_set('co', (bent(self.P, self.W) / 100).ravel()); self.body.data.update()
        r, n, d = bent(self.R, self.w), turned(self.n, self.w), turned(self.d, self.w); L = self.L[:, None]; pts = np.stack([r - n * .4, r + L * (d * .33 + n * .16), r + L * (d * .68 + n * .22), r + L * (d + n * .16) - [0, 0, .06] * L], 1) / 100
        self.hair.data.attributes['position'].data.foreach_set('vector', pts.astype('f').ravel()); self.hair.data.update_tag()


def build():
    for o in list(S.objects): bpy.data.objects.remove(o)
    items = balls(); coat = Fur('wolf', items, 95000); jaw = Fur('jaw', jawballs(), 5000, voxel=.8, smooth=4); rigid = []
    from mathutils import Vector, Matrix

    def surface(x, y): p = face(x, y); hit, at, _, _ = coat.body.ray_cast(Vector((p[0] / 100, -1, p[2] / 100)), Vector((0, 1, 0))); assert hit; return at.y * 100

    def ball(at, r, m, scale=(1, 1, 1), bone='head', kind='', rot=0):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r * HK / 100, segments=40, ring_count=20); o = bpy.context.object; o.data.materials.append(m)
        for p in o.data.polygons: p.use_smooth = True
        rigid.append((o, bone, Matrix.Translation(Vector(at) / 100) @ Matrix.Rotation(rot, 4, 'Y') @ Matrix.Diagonal((*scale, 1)), kind))
    coat.dye('wolf'); black, red = mat('dark', .12), noise_free('8f2f3c', .4)
    ex, ey = 11.5, -8.2; d = surface(ex, ey)
    for s in (-1, 1):
        y = lambda k: s * (abs(d) - k * HK)
        at = lambda x, z, k: (face(ex + x, ey)[0], y(k), face(ex, ey + z)[2])
        ball(at(0, 0, .1), 4.7, black, (1.2, .5, .78), kind='open', rot=.38); ball(at(.4, .1, -.9), 3.5, noise_free('f2b63a', .15, .25), (1.08, .5, .82), kind='open'); ball(at(.8, .1, -1.8), 1.35, black, (1, .45, 1), kind='open'); ball(at(1.8, -1, -2.5), .65, noise_free('ffffff', .2, 3), (1, .5, 1), kind='open')
        ball(at(-.3, -2.9, -.7), 4.4, noise_free('3b3f4b', .7), (1.15, .6, .3), kind='open', rot=.42)
        ball((face(ex, ey)[0], y(.1), face(ex, ey + .6)[2]), 4.3, black, (1.1, .5, .2), kind='shut', rot=.3)
    ball(face(42.5, -4.4), 4.1, black, (1, 1.18, .86)); ball(face(20, 5), 11.5, red, (1.35, .42, .28), 'jaw', 'gape'); ball(face(24, 4.2), 8, noise_free('e2788a', .35), (1.3, .38, .22), 'jaw', 'gape')
    for s in (-1, 1):
        for x, y, r, bone, up in ((33, 3.4, 1.15, 'head', 1), (27, 3.6, .7, 'head', 1), (23.5, 3.8, .7, 'head', 1), (30.5, 5, .95, 'jaw', -1)): ball((face(x, y)[0], s * 3.3 * HK, face(x, y)[2]), r, noise_free('fbf6ea', .25), (.8, .8, 2.3), bone, 'gape')

    # The runner wears a mustard scarf, so nobody loses him in the pack.
    (x0, y0), (x1, y1) = REST['neck']; cloth, slope = noise_free('e3a21a', .95), math.atan2(y0 - y1, x1 - x0); cx, cz = mix(x0, x1, .5), -mix(y0, y1, .5)
    def wool(o, base): o.data.materials.append(cloth); rigid.append((o, 'neck', base, 'scarf')); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    for i, (big, thin, off) in enumerate(((25.5, 5.4, -3.2), (24.5, 5, 4.2))):
        bpy.ops.mesh.primitive_torus_add(major_radius=big / 100, minor_radius=thin / 100, major_segments=72, minor_segments=18); o = bpy.context.object
        for v in o.data.vertices: a = math.atan2(v.co.y, v.co.x); v.co *= 1 + .012 * math.sin(a * 23 + i)
        wool(o, Matrix.Translation(Vector((cx + off * math.cos(slope), 0, cz + off * math.sin(slope))) / 100) @ Matrix.Rotation(math.pi / 2 - slope, 4, 'Y') @ Matrix.Diagonal((1.0, .92, 1.25, 1)))
    for i, (lean, long) in enumerate(((.55, 30), (.12, 24))):
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; b = o.modifiers.new('b', 'BEVEL'); b.width = .2; b.segments = 4
        wool(o, Matrix.Translation(Vector((cx + 15 - i * 7, -22, cz - 17)) / 100) @ Matrix.Rotation(lean, 4, 'Y') @ Matrix.Translation(Vector((0, -i * .02, -long / 200))) @ Matrix.Diagonal((.095, .03, long / 100, 1)))
    ball((cx + 13, -23, cz - 15), 5.6, cloth, (1, .6, 1), 'neck', 'scarf')
    scarfs = [o for o, _, _, kind in rigid if kind == 'scarf']

    def pose(eyes=True, **more):
        B, extra = skeleton(**more); M = frame3(B, extra); coat.bend(M); jaw.bend(M)
        for o, bone, base, kind in rigid: o.matrix_world = Matrix([*M_rows(M[bone]), (0, 0, 0, 1)]) @ base; o.hide_render = kind == ('shut' if eyes else 'open') or kind == 'gape' and extra['gape'] < .06

    def M_rows(m): return [(*r[:3], r[3] / 100) for r in m]
    return pose, lambda c: (coat.dye(c), jaw.dye(c), [setattr(o, 'hide_render', c != 'wolf') for o in scarfs])


# ---- the frames: a gallop, a walk, a leap, a breath (and one blink), a howl

STRIPS = dict(gallop=[dict(go=1, speed=1, phase=i / 24) for i in range(24)], walk=[dict(go=1, speed=0, phase=i / 16) for i in range(16)], leap=[dict(go=1, speed=1, phase=0, leap=i / 13) for i in range(14)],
              idle=[dict(time=i / 12) for i in range(12)] + [dict(eyes=False)], howl=[dict(howl=(i + 1) / 10, eyes=i < 5) for i in range(10)])
W, H, MID, K = 3.3, 2.7, .95, 170

if __name__ == '__main__':
    pose, dye = build(); aim(W, H, MID, TILT, K); S.cycles.samples = 40; S.cycles_curves.shape = 'RIBBONS'; S.render.use_persistent_data = False
    test, left = 'test' in ONLY, int(os.environ.get('BATCH', 1000))
    for strip, frames in STRIPS.items():
        if ONLY - {'test'} and strip not in ONLY: continue
        for i, f in enumerate(frames):
            if test and (strip, i) not in (('gallop', 4), ('gallop', 13), ('idle', 0), ('howl', 9)): continue
            # Frames that are already there stay, so a stopped run goes on where it was. BATCH ends a run early, because the GPU memory fills up with hair.
            if left <= 0: break
            todo = [c for c in (['wolf'] if test and strip != 'idle' else COATS) if not os.path.exists(os.path.join(OUT, f'{c}-{strip}-{i:02d}.png'))]
            if todo: pose(**f); left -= len(todo)
            for c in todo:
                dye(c); S.render.filepath = os.path.join(OUT, f'{c}-{strip}-{i:02d}.png'); bpy.ops.render.render(write_still=True)
    # The spot between the paws, in pixels from the top left corner of a frame.
    print('ANCHOR', json.dumps([W * K / 2, H * K / 2 + (MID * math.cos(TILT) + 0) * K]))
