"""Builds body.bin/body.json source mesh (tools/out/body.npz) from the CC0 MakeHuman base mesh.
Usage: python3 build_body.py <makehuman asset dir> <out dir>
Units while building are decimetres (MakeHuman), written out in metres with the floor at y=0."""
import sys, json, collections, numpy as np, trimesh, fast_simplification
from scipy.spatial import cKDTree
from skimage import measure
M, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
FLOOR = -8.40

# ---------------------------------------------------------------- load + morph
V, F, G, g = [], [], [], None
for l in open(M + 'base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = l.split()[1]
    elif l.startswith('f '): F.append([int(x.split('/')[0]) - 1 for x in l.split()[1:]]); G.append(g)
V = np.array(V); G = np.array(G); F = np.array(F)
def target(p, w):
    for l in open(p):
        if l[0] == '#' or not l.strip(): continue
        a = l.split(); V[int(a[0])] += w * np.array([float(x) for x in a[1:4]])
target(M + 'cm.target', 1); target(M + 'malem.target', .55)
target(M + 'mh/male-young-averagemuscle-averageweight-idealproportions.target', .5)
# a friendlier, more awake, slightly more individual face
FACE = {'eyebrows-trans-up': .35, 'eyebrows-angle-up': .22, 'eyebrows-trans-backward': .25, 'l-eye-scale-incr': .30, 'r-eye-scale-incr': .30, 'l-eye-bag-decr': .6, 'r-eye-bag-decr': .6, 'mouth-angles-up': .30, 'u_mouth-corner-puller': .34,
        'mouth-upperlip-volume-incr': .2, 'nose-width2-decr': .35, 'nose-scale-horiz-decr': .15, 'chin-width-incr': .35, 'chin-prominent-incr': .2, 'l-ear-wing-decr': .5, 'r-ear-wing-decr': .5, 'head-oval': .18, 'neck-scale-horiz-incr': .25, 'u_eyebrows-left-up': .12, 'eyebrows-right-up': .10}
for k, w in FACE.items(): target(M + 'mh2/' + k + '.target', w)
# eyelids: how every vertex moves when he blinks, carried along as three extra weight columns
BL = np.zeros_like(V); keepV = V.copy(); V[:] = 0; target(M + 'mh2/u_eye-left-closure.target', 1); target(M + 'mh2/u_eye-right-closure.target', 1); BL = V.copy(); V[:] = keepV
sk = json.load(open(M + 'default.mhskel')); J = {k: V[v].mean(0) for k, v in sk['joints'].items()}
head = lambda n: J[sk['bones'][n]['head']]
tail = lambda n: J[sk['bones'][n]['tail']]

# ---------------------------------------------------------------- arms to average reach (the base mesh is short from shoulder to elbow)
def stretch(P, UP=.135, FO=.05):
    a, b, c = head('upperarm01.L'), head('lowerarm01.L'), head('wrist.L'); u = b - a; Lu = np.linalg.norm(u); u /= Lu; f = c - b; Lf = np.linalg.norm(f); f /= Lf
    m = np.sign(P[:, 0]); Q = np.c_[np.abs(P[:, 0]), P[:, 1:]]; w = np.clip((Q[:, 0] - 1.75) / .5, 0, 1) * (Q[:, 1] > 1.2)
    t = np.clip((Q - a) @ u / Lu, 0, 1); s = np.clip((Q - b) @ f / Lf, 0, 1); s = np.where(t > .8, s, 0)
    Q = Q + w[:, None] * (t[:, None] * u * Lu * UP + s[:, None] * f * Lf * FO); return np.c_[Q[:, 0] * np.where(m == 0, 1, m), Q[:, 1:]]
NV = stretch(V); V[:] = NV; J = {k: V[v].mean(0) for k, v in sk['joints'].items()}

# ---------------------------------------------------------------- reduced skeleton
bones = []  # name, parent, position, source bones
def B(n, p, pos, src): bones.append((n, p, np.array(pos, float), src))
HIP = np.array([.98, .98, .02])
B('pelvis', None, [0, 1.0, 0], ['root', 'pelvis.L', 'pelvis.R'])
B('spine1', 'pelvis', [0, 1.65, -.3], ['spine05', 'spine04'])
B('spine2', 'spine1', [0, 3.0, -.3], ['spine03', 'spine02'])
B('chest', 'spine2', [0, 4.5, -.42], ['spine01', 'breast.L', 'breast.R'])
B('neck', 'chest', head('neck01'), ['neck01', 'neck02'])
B('head', 'neck', head('neck03'), ['neck03', 'head'])
for s, m in (('L', 1), ('R', -1)):
    S = '.' + s; mir = np.array([m, 1, 1])
    B('clav' + S, 'chest', head('clavicle' + S), ['clavicle' + S, 'shoulder01' + S])
    B('uarmA' + S, 'clav' + S, head('upperarm01' + S), ['upperarm01' + S])
    B('uarmB' + S, 'uarmA' + S, head('upperarm01' + S), ['upperarm02' + S])
    B('farmA' + S, 'uarmB' + S, head('lowerarm01' + S), ['lowerarm01' + S])
    B('farmB' + S, 'farmA' + S, head('lowerarm01' + S), ['lowerarm02' + S])
    B('hand' + S, 'farmB' + S, head('wrist' + S), ['wrist' + S] + ['metacarpal%d%s' % (i, S) for i in range(1, 5)])
    for f in range(1, 6):
        for k in range(1, 4):
            B('f%d%d%s' % (f, k, S), ('f%d%d%s' % (f, k - 1, S)) if k > 1 else 'hand' + S, head('finger%d-%d%s' % (f, k, S)), ['finger%d-%d%s' % (f, k, S)])
    B('thighA' + S, 'pelvis', HIP * mir, ['upperleg01' + S])
    B('thighB' + S, 'thighA' + S, HIP * mir, ['upperleg02' + S])
    B('shin' + S, 'thighB' + S, head('lowerleg01' + S), ['lowerleg01' + S, 'lowerleg02' + S])
    B('foot' + S, 'shin' + S, head('foot' + S), ['foot' + S])
    B('toe' + S, 'foot' + S, head('toe3-1' + S) * [1, 1, 1] + [0, -.05, -.05], ['toe%d-%d%s' % (i, k, S) for i in range(1, 6) for k in range(1, 4)])
names = [b[0] for b in bones]; bi = {n: i for i, n in enumerate(names)}; NB = len(bones)
src = {s: i for i, b in enumerate(bones) for s in b[3]}
mw = json.load(open(M + 'default_weights.mhw'))['weights']
W = np.zeros((len(V), NB))
for k, l in mw.items():
    t = src.get(k, bi['head'])      # every face bone rides on the head
    for i, x in l: W[i, t] += x
W /= np.maximum(W.sum(1, keepdims=True), 1e-9); W = np.c_[W, BL]; XB = NB; NB = NB + 3
tips = {('%s%s' % (f, s)): tail('finger%d-3.%s' % (f, s)) for f in range(1, 6) for s in 'LR'}

# ---------------------------------------------------------------- mesh helpers
class Mesh:
    def __init__(s, V, F, W): s.V, s.F, s.W = np.asarray(V, float), np.asarray(F, int), np.asarray(W, float); s.R = np.zeros(len(s.F), int)
    def compact(s):
        u, inv = np.unique(s.F.ravel(), return_inverse=True); s.V, s.W, s.F = s.V[u], s.W[u], inv.reshape(-1, 3); return s
    def keep(s, m): s.F, s.R = s.F[m], s.R[m]; return s.compact()
    def copy(s): c = Mesh(s.V.copy(), s.F.copy(), s.W.copy()); c.R = s.R.copy(); return c
def tri(q): return np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
def group(n): return Mesh(V, tri(F[G == n]), W).compact()
def normals(V, F):
    n = np.zeros_like(V); c = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for k in range(3): np.add.at(n, F[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def edges(F): return np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
def border(F):
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); s = np.sort(e, 1)
    u, i, c = np.unique(s, axis=0, return_index=True, return_counts=True); return e[i[c == 1]]
def lap(X, F, n, lam=.5, fix=None, bord=True):
    E = edges(F); X = X.copy(); N = len(X)
    b = border(F); isb = np.zeros(N, bool); isb[b.ravel()] = 1
    for _ in range(n):
        A = np.zeros_like(X); c = np.zeros(N)
        k = ~(isb[E[:, 0]] | isb[E[:, 1]]) | (isb[E[:, 0]] & isb[E[:, 1]])
        # interior verts see everything, border verts only see border
        for a, d in ((0, 1), (1, 0)):
            m = ~isb[E[:, a]] | isb[E[:, d]]
            np.add.at(A, E[m, a], X[E[m, d]]); np.add.at(c, E[m, a], 1)
        Y = X + lam * (A / np.maximum(c, 1)[:, None] - X)
        if fix is not None: Y[fix] = X[fix]
        X = Y
    return X
def cut(m, s, eps=.004):
    """Split triangles along s=0. Faces with s>0 get True in the returned mask."""
    s = s.copy(); s[np.abs(s) < eps] = 0
    V, W, S = list(m.V), list(m.W), list(s); mid = {}; nf, nr, pos = [], [], []
    def mp(a, b):
        k = (min(a, b), max(a, b))
        if k not in mid:
            t = S[a] / (S[a] - S[b]); mid[k] = len(V); V.append(V[a] + t * (V[b] - V[a])); W.append(W[a] + t * (W[b] - W[a])); S.append(0.)
        return mid[k]
    for f, r in zip(m.F, m.R):
        q = np.sign([S[i] for i in f])
        if q.max() <= 0 or q.min() >= 0: nf.append(list(f)); nr.append(r); pos.append(q.sum() > 0); continue
        if 0 in q:
            k = list(q).index(0); a, b, c = f[k], f[(k + 1) % 3], f[(k + 2) % 3]; x = mp(b, c)
            nf += [[a, b, x], [a, x, c]]; nr += [r, r]; pos += [S[b] > 0, S[c] > 0]; continue
        o = q[0] if q[0] != q[1] and q[0] != q[2] else q[1] if q[1] != q[0] and q[1] != q[2] else q[2]
        k = [i for i in range(3) if q[i] == o][0] if (q == o).sum() == 1 else [i for i in range(3) if q[i] != o][0]
        a, b, c = f[k], f[(k + 1) % 3], f[(k + 2) % 3]; x, y = mp(a, b), mp(a, c)
        nf += [[a, x, y], [x, b, c], [x, c, y]]; nr += [r] * 3; pos += [S[a] > 0, S[b] > 0, S[b] > 0]
    n = Mesh(V, nf, W); n.R = np.array(nr); return n, np.array(pos)
def refine(m, sel):
    """one level of 1-to-4 subdivision on the selected faces, with neat transition triangles"""
    es = {}; V, W = list(m.V), list(m.W); nf, nr = [], []
    def h(a, b):
        k = (min(a, b), max(a, b))
        if k not in es: es[k] = len(V); V.append((V[a] + V[b]) / 2); W.append((W[a] + W[b]) / 2)
        return es[k]
    for f in m.F[sel]: h(f[0], f[1]); h(f[1], f[2]); h(f[2], f[0])
    for f, r in zip(m.F, m.R):
        q = [es.get((min(f[i], f[(i + 1) % 3]), max(f[i], f[(i + 1) % 3]))) for i in range(3)]; k = sum(x is not None for x in q)
        a, b, c = f
        if k == 0: t = [f]
        elif k == 3: t = [[a, q[0], q[2]], [q[0], b, q[1]], [q[2], q[1], c], q]
        elif k == 1:
            i = [x is not None for x in q].index(True); a, b, c = f[i], f[(i + 1) % 3], f[(i + 2) % 3]; t = [[a, q[i], c], [q[i], b, c]]
        else:
            i = [x is None for x in q].index(True); a, b, c = f[i], f[(i + 1) % 3], f[(i + 2) % 3]; x, y = q[(i + 1) % 3], q[(i + 2) % 3]; t = [[a, b, x], [a, x, y], [y, x, c]]
        nf += [list(x) for x in t]; nr += [r] * len(t)
    n = Mesh(V, nf, W); n.R = np.array(nr); return n
def subdivide(m):
    e = edges(m.F); k = {tuple(x): i + len(m.V) for i, x in enumerate(e)}
    h = lambda a, b: k[(min(a, b), max(a, b))]
    nV = np.concatenate([m.V, (m.V[e[:, 0]] + m.V[e[:, 1]]) / 2]); nW = np.concatenate([m.W, (m.W[e[:, 0]] + m.W[e[:, 1]]) / 2]); nF, nR = [], []
    for (a, b, c), r in zip(m.F, m.R):
        x, y, z = h(a, b), h(b, c), h(c, a); nF += [[a, x, z], [x, b, y], [z, y, c], [x, y, z]]; nR += [r] * 4
    n = Mesh(nV, nF, nW); n.R = np.array(nR); return n
def transfer(pts, ref):
    t = trimesh.Trimesh(ref.V, ref.F, process=False); p, d, fi = trimesh.proximity.closest_point(t, pts)
    bc = trimesh.triangles.points_to_barycentric(ref.V[ref.F[fi]], p); bc = np.clip(bc, 0, 1); bc /= bc.sum(1, keepdims=True)
    return (ref.W[ref.F[fi]] * bc[:, :, None]).sum(1)
def decimate(m, n):
    v, f = fast_simplification.simplify(m.V.astype(np.float32), m.F.astype(np.int32), target_count=n, agg=3)
    r = Mesh(v, f, np.zeros((len(v), NB))); r.W = transfer(r.V, m); return r
def pushout(X, ref, off):
    """keep every point at least off (scalar or array) outside the reference surface"""
    n = normals(ref.V, ref.F); t = trimesh.Trimesh(ref.V, ref.F, process=False); p, d, fi = trimesh.proximity.closest_point(t, X)
    bc = trimesh.triangles.points_to_barycentric(ref.V[ref.F[fi]], p); bc = np.clip(bc, 0, 1); bc /= bc.sum(1, keepdims=True)
    N = (n[ref.F[fi]] * bc[:, :, None]).sum(1); N /= np.linalg.norm(N, axis=1, keepdims=True)
    h = ((X - p) * N).sum(1); return X + N * np.maximum(off - h, 0)[:, None]
def lining(m, depth, up, region, ref=None, skip=None):
    """fold every open border inwards so that hems have visible thickness"""
    b = border(m.F); b = b if skip is None else b[~skip(m.V[b].mean(1))]; n = normals(m.V, m.F); ids = np.unique(b); mp = {v: i for i, v in enumerate(ids)}
    # direction into the cloth: away from the border, tangent to it
    inn = np.zeros((len(m.V), 3)); fc = m.V[m.F].mean(1); bs = set(map(tuple, b))
    for f, c in zip(m.F, fc):
        for i in range(3):
            a, d = f[i], f[(i + 1) % 3]
            if (a, d) in bs:
                t = m.V[d] - m.V[a]; t /= np.linalg.norm(t); w = c - m.V[a]; w -= t * w.dot(t); w /= np.linalg.norm(w); inn[a] += w; inn[d] += w
    inn /= np.maximum(np.linalg.norm(inn, axis=1, keepdims=True), 1e-9)
    r1 = m.V[ids] - n[ids] * depth; r2 = r1 + inn[ids] * up - n[ids] * depth * .3; N, K = len(m.V), len(ids); w2 = m.W[ids]
    if ref is not None:   # close the opening against the body
        p, _, fi = trimesh.proximity.closest_point(trimesh.Trimesh(ref.V, ref.F, process=False), m.V[ids] + inn[ids] * up); nf_ = np.cross(ref.V[ref.F[fi, 1]] - ref.V[ref.F[fi, 0]], ref.V[ref.F[fi, 2]] - ref.V[ref.F[fi, 0]]); nf_ /= np.linalg.norm(nf_, axis=1, keepdims=True); r2 = p - nf_ * .05
    nf = []
    for a, d in b:
        i, j = mp[a], mp[d]; nf += [[d, a, N + i], [d, N + i, N + j], [N + j, N + i, N + K + i], [N + j, N + K + i, N + K + j]]
    o = Mesh(np.concatenate([m.V, r1, r2]), np.concatenate([m.F, nf]), np.concatenate([m.W, m.W[ids], w2]))
    o.R = np.concatenate([m.R, np.full(len(nf), region)]); return o
smooth = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

SKIN, HAIR, BROW, LIP, EYEW, IRIS, SHIRT, TRIM, SHORTS, STRIPE, SOCK, UPPER, SOLE, LINSH, LINING, FADE = range(16)

# ---------------------------------------------------------------- body skin
body = group('body')
tm = trimesh.Trimesh(body.V, body.F, process=False)
rng = np.random.default_rng(1)
def ao(pts, nrm, mesh, n=96, dist=4.):
    d = rng.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); out = np.zeros(len(pts)); w = np.zeros(len(pts))
    for k in d:
        c = nrm @ k; dd = np.where(c[:, None] > 0, k, -k); c = np.abs(c)
        o = pts + nrm * .012 + dd * .01; loc, ri, _ = mesh.ray.intersects_location(o, dd, multiple_hits=False)
        occ = np.zeros(len(pts)); L = np.linalg.norm(loc - o[ri], axis=1); occ[ri] = np.clip(1.3 - L / dist, 0, 1); out += c * (1 - occ); w += c
    return out / w
a = ao(body.V, normals(body.V, body.F), tm, 64)
isheadv = body.W[:, bi['head']] > .5
hidden = isheadv & (a < .10) & (np.abs(body.V[:, 0]) < .55)       # mouth, inside of the nose
fv = hidden[body.F]; body.keep(~fv.any(1))
# drop small islands left inside the mouth
cc = trimesh.graph.connected_component_labels(edges(body.F), len(body.V)); big = np.bincount(cc).argmax(); body.keep(cc[body.F[:, 0]] == big)
# close the mouth and the nostrils again with small caps
LIPS = []
def cap_holes(m):
    e = border(m.F); nx = {a: b for a, b in e}; seen = set(); nF = []; V, W = list(m.V), list(m.W)
    for s in list(nx):
        if s in seen: continue
        loop = [s]; seen.add(s)
        while nx.get(loop[-1]) not in (None, s) and nx[loop[-1]] not in seen: loop.append(nx[loop[-1]]); seen.add(loop[-1])
        c = m.V[loop].mean(0)
        if len(loop) < 3 or c[2] < .9 or c[1] > 8.05: continue
        if abs(c[0]) < .02: LIPS.append(m.V[loop].copy())
        k = len(V); V.append(c - [0, 0, .06]); W.append(m.W[loop].mean(0))
        for i in range(len(loop)): nF.append([loop[(i + 1) % len(loop)], loop[i], k])
    m.V, m.W, m.F = np.array(V), np.array(W), np.concatenate([m.F, np.array(nF, int).reshape(-1, 3)]); m.R = np.zeros(len(m.F), int)
cap_holes(body); LP = LIPS[0]; print('mouth', LP.min(0).round(3), LP.max(0).round(3), 'centre', LP[np.abs(LP[:, 0]) < .03].round(3).tolist())
full = body.copy()                  # reference for clothes and weights

# clothes regions as signed fields on any point set ---------------------------
def armcoord(P):
    s = np.sign(P[:, 0]); a = head('upperarm01.L'); b = head('lowerarm01.L'); d = b - a; L = np.linalg.norm(d); d /= L
    Q = P * [1, 1, 1]; Q = np.c_[np.abs(P[:, 0]), P[:, 1:]]; return ((Q - a) @ d) / L
def legcoord(P):
    a = HIP; b = head('lowerleg01.L'); d = b - a; L = np.linalg.norm(d); d /= L
    Q = np.c_[np.abs(P[:, 0]), P[:, 1:]]; return ((Q - a) @ d) / L
SLEEVE, SHORT, HEM = .60, .66, .86
isarm = lambda m: (m.W[:, [i for i, n in enumerate(names) if n[:4] in ('uarm', 'farm', 'hand') or (n[0] == 'f' and n[1].isdigit())]].sum(1))
neckline = lambda P: 6.52 + .30 * smooth(-P[:, 2], -.5, .55) + .10 * np.clip(np.abs(P[:, 0]) - .4, 0, 1) - P[:, 1]   # >0 below the collar

# ---------------------------------------------------------------- the cage: a coarse skin that carries everything soft. It is bent on the CPU, all cloth and skin follow it on the GPU
bw = lambda m, pre: m.W[:, [i for i, n in enumerate(names) if n.startswith(pre)]].sum(1)
cage = full.copy(); hv = (cage.W[:, bi['head']] > .97) | (bw(cage, ('hand', 'f1', 'f2', 'f3', 'f4', 'f5')) > .985) | (bw(cage, ('foot', 'toe')) > .97)
cage.keep(~hv[cage.F].any(1)); cc = trimesh.graph.connected_component_labels(edges(cage.F), len(cage.V)); cage.keep(cc[cage.F[:, 0]] == np.bincount(cc).argmax()); b0 = border(cage.F)
cv, cf = fast_simplification.simplify(lap(cage.V, cage.F, 2, .5).astype(np.float32), cage.F.astype(np.int32), target_count=4300, agg=4); cg = Mesh(cv, cf, np.zeros((len(cv), NB))); cg.W = transfer(cg.V, full); cg.compact(); print('cage', len(cg.V), len(cg.F))

# ---------------------------------------------------------------- T-shirt: cotton jersey, a little room in it
tights = group('helper-tights')
def garment(field_list, base):
    g = base.copy()
    for f in field_list: g, p = cut(g, f(g)); g.keep(p)
    cc = trimesh.graph.connected_component_labels(edges(g.F), len(g.V)); g.keep(cc[g.F[:, 0]] == np.bincount(cc).argmax()); return g
def snap(m, f, tol):   # drag nearby vertices onto the cut line first, so that the cut leaves no slivers
    g = f(m); e = edges(m.F); L = np.zeros(len(m.V)); c = np.zeros(len(m.V)); d = np.linalg.norm(m.V[e[:, 0]] - m.V[e[:, 1]], axis=1)
    G = np.zeros_like(m.V); n = np.zeros(len(m.V))
    for a, b in ((0, 1), (1, 0)):
        t = (m.V[e[:, b]] - m.V[e[:, a]]); q = (g[e[:, b]] - g[e[:, a]]) / np.maximum(d, 1e-6) ** 2; np.add.at(G, e[:, a], t * q[:, None]); np.add.at(n, e[:, a], 1); np.add.at(L, e[:, a], d)
    G *= 2 / np.maximum(n, 1)[:, None]; L /= np.maximum(n, 1); gg = np.maximum((G ** 2).sum(1), .05); st = -g / gg; mv = np.abs(st) * np.sqrt(gg) < tol * L; m.V[mv] += G[mv] * st[mv, None]; return m
f1 = lambda m: np.where((np.abs(m.V[:, 0]) > 1.6) & (m.V[:, 1] > 2.6), SLEEVE - armcoord(m.V), 1.)
f2 = lambda m: neckline(m.V)
f3 = lambda m: np.where((np.abs(m.V[:, 0]) > 2.3) & (m.V[:, 1] > 2), 1., m.V[:, 1] - (HEM + .24 * smooth(m.V[:, 2], -1, 1)))
sh = tights.copy(); sh.V = lap(sh.V, sh.F, 2, .5); sh = subdivide(sh); sh.V = lap(sh.V, sh.F, 3, .5)
for f in (f1, f2, f3): sh = snap(sh, f, .36)
shirt = garment([f1, f2, f3], sh)
def drape(m, off, it, rounds=6):
    for _ in range(rounds):
        m.V = lap(m.V, m.F, it, .5); m.V = pushout(m.V, full, off(m.V))
    m.V = lap(m.V, m.F, 2, .4); return m
side = lambda P: np.abs(P[:, 0])
onarm = lambda P: smooth(armcoord(P), -.02, .18) * (side(P) > 1.75) * (P[:, 1] > 2.6)
def hemdist(P, rim):   # distance to the nearest open edge
    q = rim.V[border(rim.F)]; pts = np.concatenate([q[:, 0] + (q[:, 1] - q[:, 0]) * t for t in np.linspace(0, 1, 7)]); return cKDTree(pts).query(P)[0]
soff = lambda P: .065 + .045 * smooth(P[:, 1], 6.6, 5.4) + .15 * smooth(-P[:, 1], -3.4, -.5) * (1 - onarm(P)) + .12 * smooth(armcoord(P), .12, .6) * onarm(P)
drape(shirt, soff, 4)
shirt.R[:] = SHIRT; shirt.W = transfer(shirt.V, full)
LA = np.linalg.norm(head('lowerarm01.L') - head('upperarm01.L')); LT = np.linalg.norm(head('lowerleg01.L') - HIP)
rimS = shirt.copy(); shirt_d1 = lambda P: hemdist(P, rimS)
shirt = lining(shirt, .045, .20, LINSH, full)

# ---------------------------------------------------------------- shorts
so = tights.copy(); so.V = lap(so.V, so.F, 2, .5); so = subdivide(so); so.V = lap(so.V, so.F, 3, .5); so.keep((so.V[so.F][:, :, 1] < 1.8).all(1) & (np.abs(so.V[so.F][:, :, 0]) < 2.8).all(1))
g1 = lambda m: 1.36 - m.V[:, 1]; g2 = lambda m: SHORT - legcoord(m.V)
for f in (g1, g2): so = snap(so, f, .36)
shorts = garment([g1, g2], so)
hoff = lambda P: .045 + .125 * smooth(legcoord(P), .10, .62)
drape(shorts, hoff, 4)
shorts.R[:] = SHORTS; shorts.W = transfer(shorts.V, full)
rimT = shorts.copy(); shorts_d1 = lambda P: hemdist(P, rimT)
shorts = lining(shorts, .05, .16, LINING, full, lambda P: P[:, 1] > .9)

# ---------------------------------------------------------------- shoes (signed distance field, both feet are mirrored)
SHOE = [0, 0, 0, 0]
def shoe():
    fm = full.copy(); sel = (fm.V[:, 0] > 0) & (fm.V[:, 1] < -6.6); fm.keep(sel[fm.F].all(1))
    ank = head('foot.L'); toe = head('toe3-1.L'); yaw = np.arctan2(toe[0] - ank[0], toe[2] - ank[2])
    Rm = np.array([[np.cos(yaw), 0, -np.sin(yaw)], [0, 1, 0], [np.sin(yaw), 0, np.cos(yaw)]])
    L = (fm.V - [ank[0], FLOOR, ank[2]]) @ Rm.T           # local: +z toes, x outwards, y up from the floor
    ft = trimesh.Trimesh(L, fm.F, process=False)
    lo, hi = L[L[:, 1] < 1.0].min(0), L[L[:, 1] < 1.0].max(0)
    h = .036; gx = np.arange(lo[0] - .4, hi[0] + .4, h); gy = np.arange(-.12, 1.85, h); gz = np.arange(lo[2] - .4, hi[2] + .45, h)
    P = np.stack(np.meshgrid(gx, gy, gz, indexing='ij'), -1).reshape(-1, 3)
    tree = cKDTree(ft.sample(9000, seed=2) if 'seed' in ft.sample.__code__.co_varnames else ft.sample(9000)); d, _ = tree.query(P)
    # inside test through winding (ray parity) is fragile with an open ankle: use offset distance only, then fill
    up = d - .16
    # outline of the sole: half widths along the length
    t = (P[:, 2] - lo[2] + .12) / (hi[2] - lo[2] + .30)
    cx = np.interp(t, [0, .3, .55, .75, 1], [.0, .0, .03, .0, -.12]) + (lo[0] + hi[0]) / 2 * .55
    hw = np.interp(t, [0, .08, .22, .42, .62, .74, .88, .97, 1], [.10, .33, .40, .39, .50, .53, .44, .22, .08])
    hw = np.where((t < 0) | (t > 1), 0.0, hw)
    side = np.abs(P[:, 0] - cx) - hw; endd = np.maximum(-t, t - 1) * 3
    spring = .16 * smooth(t, .72, 1.02) + .05 * smooth(-t, -.12, .02)   # toe spring and heel bevel
    top = .36 + .10 * (1 - smooth(t, .1, .6)) + spring
    sole = np.maximum(np.maximum(side, endd), np.maximum(P[:, 1] - top, spring - P[:, 1]))
    # toe box and heel counter are built up as rounded volumes over the outline
    toph = np.interp(t, [0, .12, .3, .5, .7, .85, .95, 1], [1.0, 1.12, 1.18, 1.08, .84, .70, .56, .40])
    e = np.sqrt((np.abs(P[:, 0] - cx) / np.maximum(hw * .97, .02)) ** 2.6 + (np.clip(P[:, 1] - .2, 0, 9) / (toph - .2)) ** 2.6)
    box = (e - 1) * .32; box = np.maximum(box, np.maximum(endd, .1 - P[:, 1]))
    k = .10; sm = lambda a, b: -np.log(np.exp(-a / k) + np.exp(-b / k)) * k
    f = np.minimum(sm(up, box), sole)
    f = np.maximum(f, spring - P[:, 1]); f = np.maximum(f, P[:, 1] - (1.02 + .20 * smooth(P[:, 2], .1, .75) + .16 * smooth(-P[:, 2], .15, .6)))
    v, fc, _, _ = measure.marching_cubes(f.reshape(len(gx), len(gy), len(gz)), 0, spacing=(h, h, h)); v += [gx[0], gy[0], gz[0]]
    s = trimesh.Trimesh(v, fc[:, ::-1]); s = max(s.split(only_watertight=False), key=lambda q: len(q.vertices))
    if s.volume < 0: s.invert()
    V2 = lap(s.vertices, s.faces, 7, .5); v, fc = fast_simplification.simplify(V2.astype(np.float32), s.faces.astype(np.int32), target_count=2900, agg=4)
    m = Mesh(v, fc, np.zeros((len(v), NB))); m.V = lap(m.V, m.F, 1, .3); m.R[:] = UPPER
    c0 = (lo[0] + hi[0]) / 2 * .55
    topat = lambda zz: np.interp(zz, zs, hs)
    zs = np.linspace(.2, 1.6, 40); near = np.abs(m.V[:, 0] - c0) < .16; hs = np.array([max([p[1] for p in m.V[near & (np.abs(m.V[:, 2] - q) < .09)]] or [np.nan]) for q in zs]); zs, hs = zs[~np.isnan(hs)], hs[~np.isnan(hs)]
    # laces: round cords that lie across the tongue, and a small bow
    def tube(path, r, k=6):
        path = np.array(path, float); t = np.gradient(path, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); up = np.tile([0, 1., .2], (len(path), 1)); a = np.cross(t, up); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(a, t); ang = np.arange(k) / k * 2 * np.pi
        V = (path[:, None] + r * (np.cos(ang)[None, :, None] * a[:, None] * 1.25 + np.sin(ang)[None, :, None] * b[:, None] * .8)).reshape(-1, 3); F = []
        for i in range(len(path) - 1):
            for q in range(k): x, y = i * k + q, i * k + (q + 1) % k; F += [[x, y, x + k], [y, y + k, x + k]]
        return V, np.array(F)
    surf = trimesh.Trimesh(m.V, m.F, process=False); lV, lF, o = [], [], 0
    def onto(p): q, _, fi = trimesh.proximity.closest_point(surf, p); return q + surf.face_normals[fi] * .022
    cords = []
    for q, zc in enumerate((.50, .66, .82, .98, 1.13)):
        hw_ = .235 - .018 * q
        for sg in (1, -1): xs = np.linspace(-hw_, hw_, 9); z_ = zc + sg * xs / hw_ * .055; cords.append(onto(np.c_[c0 + xs, topat(z_) + .05, z_]))
    a0 = np.array([c0, topat(.44) + .05, .44])
    for sg in (1, -1): th = np.linspace(0, 2 * np.pi, 11)[:-1]; cords.append(np.array([a0 + [sg * (.10 - .10 * np.cos(u)), .045 * np.sin(u / 2) + .01, .10 * np.sin(u)] for u in np.r_[th, 2 * np.pi]])); cords.append(np.array([a0 + [sg * .05 * k_, -.012 * k_ * k_ + .02, .05 * k_] for k_ in range(5)]))
    for c_ in cords: v_, f_ = tube(c_, .030); lV.append(v_); lF.append(f_ + o); o += len(v_)
    nl = len(m.V); m = Mesh(np.concatenate([m.V] + lV), np.concatenate([m.F] + [f_ + nl for f_ in lF]), np.zeros((nl + o, NB))); m.nl = nl
    z = m.V[:, 2]; tt = (z - lo[2] + .12) / (hi[2] - lo[2] + .30); spr = .16 * smooth(tt, .72, 1.02); topv = .27 + .13 * (1 - smooth(tt, .05, .6)) + spr * .72
    m.D1 = m.V[:, 1] - topv                                                     # above the welt of the sole
    m.D2 = z * .25; SHOE[:] = [ank[0], ank[2], yaw, c0]; m.D1[:nl] = np.minimum(m.D1[:nl], .5); m.D1[nl:] = 9
    z = m.V[:, 2]; ball = (head('toe.L'.replace('toe.L', 'toe3-1.L')) - ank)[2]
    wt = smooth(z, ball - .35, ball + .25); wl = smooth(m.V[:, 1], .85, 1.35) * .4
    m.W[:, bi['toe.L']] = wt * (1 - wl); m.W[:, bi['foot.L']] = (1 - wt) * (1 - wl); m.W[:, bi['shin.L']] = wl
    m.V = m.V @ Rm + [ank[0], FLOOR, ank[2]]
    return m
shoeL = shoe()
def mirror(m):
    r = m.copy(); r.D1, r.D2 = getattr(m, 'D1', None), getattr(m, 'D2', None); r.V = r.V * [-1, 1, 1]; r.F = r.F[:, ::-1]; pi = [bi[n[:-1] + ('R' if n[-1] == 'L' else 'L')] if n[-2:] in ('.L', '.R') else i for i, n in enumerate(names)] + [XB, XB + 1, XB + 2]
    r.W = r.W[:, pi]; return r
shoeR = mirror(shoeL)

# ---------------------------------------------------------------- hair: a cropped shell grown from the scalp
hd = full.copy(); hw = hd.W[:, bi['head']] + hd.W[:, bi['neck']] > .6; hd.keep(hw[hd.F].all(1))
HC = np.array([0, 8.42, .35])
def hairline(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
    # required height of the hairline as a function of depth, front to nape
    yl = np.interp(z, [-.75, -.55, -.3, -.02, .12, .40, .56, .60, .72, .80, 1.0, 1.25, 1.5], [7.66, 7.66, 7.74, 7.95, 8.1, 8.1, 8.02, 8.04, 8.30, 8.70, 8.86, 8.92, 8.94])
    yl = np.where(z > .7, yl + .05 * np.cos(x * 5) , yl)
    return y - yl
def topline(P):
    x = np.abs(P[:, 0]); return P[:, 1] - np.interp(P[:, 2], [-.8, -.3, .3, .62, .80, .95, 1.1, 1.2, 1.5], [8.28, 8.34, 8.48, 8.56, 8.66, 8.80, 8.86, 8.88, 8.90]) - .03 * smooth(x, .1, .62) * (P[:, 2] > .9)
hair = subdivide(hd); hair.V = lap(hair.V, hair.F, 6, .5); hair = snap(hair, lambda m: topline(m.V) + .05, .36); hair, p = cut(hair, topline(hair.V) + .05); hair.keep(p)
cc = trimesh.graph.connected_component_labels(edges(hair.F), len(hair.V)); hair.keep(cc[hair.F[:, 0]] == np.bincount(cc).argmax()); hair = subdivide(hair); hair.V = lap(hair.V, hair.F, 2, .5)
d = topline(hair.V) + .05; n = normals(hair.V, hair.F); P0 = hair.V.copy(); hair.D1 = d.copy()
def noise(P, k, seed=3):
    r = np.random.default_rng(seed); o = 0
    for i in range(7): w = r.normal(size=3); w *= k / np.linalg.norm(w) * (.7 + .6 * r.random()); o = o + np.sin(P @ w + r.random() * 6.28)
    return o / 3.2
# a short textured crop: brushed forwards and up at the front, locks that lie across each other, tight at the sides
fr = smooth(P0[:, 2], .1, 1.15); tp = smooth(d, 0, .34); side_ = P0[:, 0]
lock = np.sin(side_ * 21 + 2.2 * noise(P0, 3.2, 5) + P0[:, 2] * 4.5); lock2 = np.sin(side_ * 34 - P0[:, 2] * 9 + 2.0 * noise(P0, 4.5, 8)); ridge = .62 * (1 - np.abs(lock)) ** 1.3 + .38 * (1 - np.abs(lock2))
th = .008 + tp * (.085 + .075 * fr + .022 * noise(P0, 5, 2)) + tp * (.050 + .02 * fr) * (ridge - .35)
comb = np.array([.10, .55, .55]) * (fr * tp)[:, None]
hair.V = P0 + n * th[:, None] + comb * .10 * (1 + .25 * lock[:, None]) ; hair.V = lap(hair.V, hair.F, 1, .25); hair.D2 = np.clip(ridge, 0, 1) * .6; hair.R[:] = HAIR
hair.W[:] = 0; hair.W[:, bi['head']] = 1

# ---------------------------------------------------------------- skin that stays visible
sk_ = full.copy(); P = sk_.V
hide_sh = np.minimum.reduce([np.where(np.abs(P[:, 0]) > 1.05, 1, neckline(P) - .30), np.where((np.abs(P[:, 0]) > 2.3) | (np.abs(P[:, 0]) > 1.6) & (P[:, 1] > 2.6), SLEEVE - .14 - armcoord(P), 1), np.where(np.abs(P[:, 0]) > 2.3, 1, P[:, 1] - .85)])
hide_so = np.minimum(SHORT - .10 - legcoord(P), np.where(np.abs(P[:, 0]) > 2.6, -1, 1.3 - P[:, 1]))
ankc = np.where(np.abs(P[:, 0]) > 3.4, -1, -7.62 - P[:, 1])      # inside the shoe
hv = (hide_sh > 0) | (hide_so > 0) | (ankc > 0)
sk_.keep(~hv[sk_.F].all(1))
# socks: a ribbed cuff over the ankle
s = np.where(np.abs(sk_.V[:, 0]) > 3.4, -1, -6.35 - sk_.V[:, 1]); sk_ = snap(sk_, lambda m: np.where(np.abs(m.V[:, 0]) > 3.4, -1, -6.35 - m.V[:, 1]), .36); s = np.where(np.abs(sk_.V[:, 0]) > 3.4, -1, -6.35 - sk_.V[:, 1]); sk_, p = cut(sk_, s)
sock = sk_.copy().keep(p); skin = sk_.copy().keep(~p); ns = normals(sock.V, sock.F); sock.V = lap(sock.V, sock.F, 2, .4) + ns * .045; sock = lining(sock, .03, .1, SOCK)
C = skin.V[skin.F].mean(1); skin = refine(skin, (C[:, 2] > 1.0) & (np.abs(C[:, 0]) < .34) & (C[:, 1] > 7.45) & (C[:, 1] < 7.85))
MOUTH = LP[np.abs(LP[:, 0]) < .03][:, 1].mean()
eyes = []; EC = {}
for gname in ('helper-l-eye', 'helper-r-eye'):
    e = group(gname); c = (e.V.min(0) + e.V.max(0)) / 2; rr = (e.V.max(0) - e.V.min(0)) / 2; e = subdivide(e); q = (e.V - c) / rr; q /= np.linalg.norm(q, axis=1, keepdims=True); e.keep((q[e.F][:, :, 2] > -.1).any(1)); q = (e.V - c) / rr; q /= np.linalg.norm(q, axis=1, keepdims=True); e.V = c + q * rr
    e.W[:] = 0; e.W[:, bi['head']] = 1; eyes.append(e); EC[gname] = [c, rr]
lash = []
for g_ in ('helper-l-eyelashes-2', 'helper-r-eyelashes-2'): l = group(g_); q = l.W[:, XB:].copy(); l.W[:] = 0; l.W[:, bi['head']] = 1; l.W[:, XB:] = q; lash.append(l)
for l in lash: q = trimesh.proximity.closest_point(trimesh.Trimesh(full.V, full.F, process=False), l.V)[0]; l.V = q + (l.V - q) * .42
lash = Mesh(np.concatenate([l.V for l in lash]), np.concatenate([lash[0].F, lash[1].F + len(lash[0].V)]), np.concatenate([l.W for l in lash]))
def skin_d1(P): return hairline(P) * (P[:, 1] > 7.3) + np.where(P[:, 1] > 7.3, 0, -.6)
def blob(P, c, r): return np.exp(-(((P - c) / r) ** 2).sum(1))
def skin_d2(P):   # where the blood shows: nose, cheeks, ears, elbows, knuckles, knees
    Q = np.c_[np.abs(P[:, 0]), P[:, 1:]]; o = .8 * blob(Q, [.0, 7.93, 1.62], [.20, .16, .30]) + .55 * blob(Q, [.42, 7.92, 1.15], [.22, .20, .35]) + .75 * blob(Q, [.80, 8.05, .42], [.2, .34, .3]) + .7 * blob(Q, head('lowerarm01.L') + [0, 0, -.3], [.4, .4, .4]) + .6 * blob(Q, head('lowerleg01.L') + [0, .1, .5], [.5, .5, .5])
    for f in range(2, 6): o = o + .6 * blob(Q, head('finger%d-1.L' % f), [.13] * 3) + .45 * blob(Q, head('finger%d-2.L' % f), [.09] * 3) + .5 * blob(Q, tail('finger%d-3.L' % f), [.10] * 3)
    return np.clip(o, 0, 1) * .6
parts = dict(skin=skin, hair=hair, eyeL=eyes[0], eyeR=eyes[1], sock=sock, shirt=shirt, shorts=shorts, shoeL=shoeL, shoeR=shoeR, lash=lash)
D1 = dict(skin=skin_d1, sock=lambda P: -6.35 - P[:, 1], shirt=shirt_d1, shorts=shorts_d1); D2 = dict(skin=skin_d2)
for k, m in parts.items():
    a, b = getattr(m, 'D1', None), getattr(m, 'D2', None); m.D1 = a if a is not None else D1[k](m.V) if k in D1 else np.zeros(len(m.V)); m.D2 = b if b is not None else D2[k](m.V) if k in D2 else np.zeros(len(m.V))
    lin_ = np.isin(m.R, [LINSH, LINING]); q = np.zeros(len(m.V), bool); q[m.F[lin_].ravel()] = 1; nq = np.zeros(len(m.V), bool); nq[m.F[~lin_].ravel()] = 1; m.D1[q & ~nq] = -.4; print(k, len(m.V), len(m.F))

# ---------------------------------------------------------------- merge, bake, save
allV = np.concatenate([m.V for m in parts.values()]); o = 0; fs = []; rs = []; pid = []
for i, m in enumerate(parts.values()): fs.append(m.F + o); rs.append(m.R); pid.append(np.full(len(m.V), i)); o += len(m.V)
allF = np.concatenate(fs); allR = np.concatenate(rs); allW = np.concatenate([m.W for m in parts.values()]); pid = np.concatenate(pid)
N = normals(allV, allF)
A = ao(allV, N, trimesh.Trimesh(allV, allF, process=False), 160, 3.)
A2 = lap(A[:, None], allF, 9, .5)[:, 0]; A = lap(A[:, None], allF, 2, .5)[:, 0]; hdm = allW[:, bi['head']] > .5; A[hdm] = A2[hdm]
# binding: what every vertex follows. Nodes are the cage vertices, then the bones
nc = len(cg.V); rb = [i for i, n in enumerate(names) if n == 'head' or n.startswith(('hand', 'f1', 'f2', 'f3', 'f4', 'f5', 'foot', 'toe'))]; ri = allW[:, rb].sum(1); NI = np.zeros((len(allV), 4), int); NW = np.zeros((len(allV), 4))
bo = allW[:, :XB]; o4 = np.argsort(-bo, 1)[:, :4]; w4 = np.take_along_axis(bo, o4, 1); w4 /= w4.sum(1, keepdims=True)
ct = trimesh.Trimesh(cg.V, cg.F, process=False); q, _, fi = trimesh.proximity.closest_point(ct, allV); bc = np.clip(trimesh.triangles.points_to_barycentric(cg.V[cg.F[fi]], q), 0, 1); bc /= bc.sum(1, keepdims=True)
isrig = np.isin(pid, [1, 2, 3, 7, 8, 9]) | (ri > .93); NI[:, :3] = cg.F[fi]; NW[:, :3] = bc; NI[isrig] = o4[isrig] + nc; NW[isrig] = w4[isrig]
# even out the change from one cage triangle to the next
def evened(NI, NW, sel, it=2):
    import scipy.sparse as sp
    n = len(allV); S = sp.csr_matrix((NW[sel].ravel(), (np.repeat(np.flatnonzero(sel), 4), NI[sel].ravel())), shape=(n, nc + XB)); E = edges(allF); E = E[sel[E[:, 0]] & sel[E[:, 1]]]; A = sp.csr_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)); d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for _ in range(it): S = S * .5 + sp.diags(.5 / d) @ A @ S
    S = S.tocsr(); a, b = NI.copy(), NW.copy()
    for i in np.flatnonzero(sel):
        r = slice(S.indptr[i], S.indptr[i + 1]); c, v = S.indices[r], S.data[r]; o = np.argsort(-v)[:4]; a[i] = 0; b[i] = 0
        if len(o): a[i, :len(o)] = c[o]; b[i, :len(o)] = v[o]
    return a, b / np.maximum(b.sum(1, keepdims=True), 1e-9)
cl = np.zeros(len(allV)); g_ = np.isin(pid, [5, 6]) & (side(allV) < 2.3); cl[g_] = np.where(pid[g_] == 5, .62 + .34 * smooth(allV[g_, 2], .35, -.45), .45) * smooth(allV[g_, 1], .0, .8) * smooth(allV[g_, 1], 1.7, 1.0); NI, NW = evened(NI, NW, ~isrig & ~np.isin(pid, [5, 6])); cloth = np.isin(pid, [5, 6]); NI, NW = evened(NI, NW, cloth, 9); q = cl > .01; o = np.argsort(-NW[q], 1)[:, :3]; a_ = np.take_along_axis(NI[q], o, 1); b_ = np.take_along_axis(NW[q], o, 1); b_ = b_ / b_.sum(1, keepdims=True) * (1 - cl[q])[:, None]; NI[q] = np.c_[a_, np.full(q.sum(), nc + bi['pelvis'])]; NW[q] = np.c_[b_, cl[q]]
d1 = np.concatenate([m.D1 for m in parts.values()]); d2 = np.concatenate([m.D2 for m in parts.values()])
np.savez(OUT + 'body.npz', V=allV, F=allF, NI=NI, NW=NW, AO=A, part=pid, d1=d1, d2=d2, blink=allW[:, XB:], cV=cg.V, cF=cg.F, cW=cg.W[:, :XB], names=names, parents=[bi.get(b[1], -1) if b[1] else -1 for b in bones], pos=np.array([b[2] for b in bones]), tips=np.array([tips['%d%s' % (f, s)] for s in 'LR' for f in range(1, 6)]), floor=FLOOR,
         eye=np.array([EC['helper-l-eye'][0], EC['helper-l-eye'][1]]), mouth=MOUTH, shoe=SHOE)
print('total', len(allV), len(allF), 'height', (allV[:, 1].max() - FLOOR) / 10)
