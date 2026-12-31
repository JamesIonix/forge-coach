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
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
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
def cap_holes(m):
    e = border(m.F); nx = {a: b for a, b in e}; seen = set(); nF = []; V, W = list(m.V), list(m.W)
    for s in list(nx):
        if s in seen: continue
        loop = [s]; seen.add(s)
        while nx.get(loop[-1]) not in (None, s) and nx[loop[-1]] not in seen: loop.append(nx[loop[-1]]); seen.add(loop[-1])
        c = m.V[loop].mean(0)
        if len(loop) < 3 or c[2] < .9 or c[1] > 8.05: continue
        k = len(V); V.append(c - [0, 0, .06]); W.append(m.W[loop].mean(0))
        for i in range(len(loop)): nF.append([loop[(i + 1) % len(loop)], loop[i], k])
    m.V, m.W, m.F = np.array(V), np.array(W), np.concatenate([m.F, np.array(nF, int).reshape(-1, 3)]); m.R = np.zeros(len(m.F), int)
cap_holes(body)
full = body.copy()                  # reference for clothes and weights

# clothes regions as signed fields on any point set ---------------------------
def armcoord(P):
    s = np.sign(P[:, 0]); a = head('upperarm01.L'); b = head('lowerarm01.L'); d = b - a; L = np.linalg.norm(d); d /= L
    Q = P * [1, 1, 1]; Q = np.c_[np.abs(P[:, 0]), P[:, 1:]]; return ((Q - a) @ d) / L
def legcoord(P):
    a = HIP; b = head('lowerleg01.L'); d = b - a; L = np.linalg.norm(d); d /= L
    Q = np.c_[np.abs(P[:, 0]), P[:, 1:]]; return ((Q - a) @ d) / L
SLEEVE, SHORT, HEM = .60, .66, .52
isarm = lambda m: (m.W[:, [i for i, n in enumerate(names) if n[:4] in ('uarm', 'farm', 'hand') or (n[0] == 'f' and n[1].isdigit())]].sum(1))
neckline = lambda P: 6.52 + .30 * smooth(-P[:, 2], -.5, .55) + .10 * np.clip(np.abs(P[:, 0]) - .4, 0, 1) - P[:, 1]   # >0 below the collar

# ---------------------------------------------------------------- T-shirt
tights = group('helper-tights')
def garment(field_list, off, it, base, extra=None):
    g = base.copy()
    for f in field_list:
        g, p = cut(g, f(g)); g.keep(p)
    return g
sh = subdivide(tights); sh.V = lap(sh.V, sh.F, 2, .5)
armish = lambda m: isarm(m)
f1 = lambda m: np.where((np.abs(m.V[:, 0]) > 1.6) & (m.V[:, 1] > 2.6), SLEEVE - armcoord(m.V), 1.)
f2 = lambda m: neckline(m.V)
f3 = lambda m: np.where((np.abs(m.V[:, 0]) > 2.3) & (m.V[:, 1] > 2), 1., m.V[:, 1] - (HEM + .05 * smooth(m.V[:, 2], -1, 1)))
shirt = garment([f1, f2, f3], 0, 0, sh)
cc = trimesh.graph.connected_component_labels(edges(shirt.F), len(shirt.V)); shirt.keep(cc[shirt.F[:, 0]] == np.bincount(cc).argmax())
def drape(m, off, it, rounds=6):
    for _ in range(rounds):
        m.V = lap(m.V, m.F, it, .5); m.V = pushout(m.V, full, off(m.V))
    m.V = lap(m.V, m.F, 1, .4); return m
soff = lambda P: .075 + .10 * smooth(-P[:, 1], -2.6, -.4) + .09 * smooth(armcoord(P), .15, .6) * (np.abs(P[:, 0]) > 1.9)
drape(shirt, soff, 3)
if len(shirt.V) > 2600:
    b0 = shirt.V[np.unique(border(shirt.F))]; shirt = decimate(shirt, 4300); q = np.unique(border(shirt.F)); shirt.V[q] = b0[cKDTree(b0).query(shirt.V[q])[1]]; shirt.V = pushout(shirt.V, full, soff(shirt.V)); shirt.V = lap(shirt.V, shirt.F, 1, .4)
shirt.R[:] = SHIRT
shirt.W = transfer(shirt.V, full)
def calm(m, k):   # cloth over the hips hangs from the pelvis more than from the thighs
    for s in ('.L', '.R'):
        for n in ('thighA', 'thighB'): q = m.W[:, bi[n + s]] * k; m.W[:, bi[n + s]] -= q; m.W[:, bi['pelvis']] += q
HIPK = lambda P: .55 * smooth(P[:, 1], .1, .75) * (np.abs(P[:, 0]) < 2.3)
calm(shirt, HIPK(shirt.V))
# collar band and sleeve/hem edge
c = shirt.V; col = .20 - neckline(shirt.V); shirt, p = cut(shirt, col); shirt.R[p] = TRIM
shirt.V[:] = shirt.V
shirt = lining(shirt, .055, .16, LINSH, full)

# ---------------------------------------------------------------- shorts
so = subdivide(tights); so.V = lap(so.V, so.F, 2, .5); so = decimate(so.keep((so.V[so.F][:, :, 1] < 1.8).all(1)), 5000)
shorts = garment([lambda m: np.where(np.abs(m.V[:, 0]) > 2.6, -1., 1.05 - m.V[:, 1]), lambda m: SHORT - legcoord(m.V)], 0, 0, so)
cc = trimesh.graph.connected_component_labels(edges(shorts.F), len(shorts.V)); shorts.keep(cc[shorts.F[:, 0]] == np.bincount(cc).argmax())
hoff = lambda P: .05 + .22 * smooth(legcoord(P), .12, .66)
drape(shorts, hoff, 3)
shorts.R[:] = SHORTS
shorts.W = transfer(shorts.V, full); calm(shorts, HIPK(shorts.V))
sidea = np.arctan2(shorts.V[:, 2] - .05, np.abs(shorts.V[:, 0]) - 1.1)
stripe = .17 - np.abs(shorts.V[:, 2] - (.02 + .06 * legcoord(shorts.V))); stripe[np.abs(shorts.V[:, 0]) < 1.45] = -1
shorts, p = cut(shorts, stripe); shorts.R[p] = STRIPE
shorts = lining(shorts, .06, .14, LINING, full, lambda P: P[:, 1] > .6)

# ---------------------------------------------------------------- shoes (signed distance field, both feet are mirrored)
def shoe():
    fm = full.copy(); sel = (fm.V[:, 0] > 0) & (fm.V[:, 1] < -6.6); fm.keep(sel[fm.F].all(1))
    ank = head('foot.L'); toe = head('toe3-1.L'); yaw = np.arctan2(toe[0] - ank[0], toe[2] - ank[2])
    Rm = np.array([[np.cos(yaw), 0, -np.sin(yaw)], [0, 1, 0], [np.sin(yaw), 0, np.cos(yaw)]])
    L = (fm.V - [ank[0], FLOOR, ank[2]]) @ Rm.T           # local: +z toes, x outwards, y up from the floor
    ft = trimesh.Trimesh(L, fm.F, process=False)
    lo, hi = L[L[:, 1] < 1.0].min(0), L[L[:, 1] < 1.0].max(0)
    h = .05; gx = np.arange(lo[0] - .4, hi[0] + .4, h); gy = np.arange(-.12, 1.85, h); gz = np.arange(lo[2] - .4, hi[2] + .45, h)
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
    V2 = lap(s.vertices, s.faces, 9, .5); v, fc = fast_simplification.simplify(V2.astype(np.float32), s.faces.astype(np.int32), target_count=1300, agg=6)
    m = Mesh(v, fc, np.zeros((len(v), NB)))
    for _ in range(2):
        C = m.V[m.F].mean(1); m = refine(m, (C[:, 1] > .72) & (C[:, 2] > .5) & (C[:, 2] < 1.25) & (np.abs(C[:, 0] - (lo[0] + hi[0]) / 2 * .55) < .27))
    # no top cap: the sock goes in there
    n = normals(m.V, m.F); fcn = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); fcn /= np.linalg.norm(fcn, axis=1, keepdims=True)
    z = m.V[:, 2]; tt = (z - lo[2] + .12) / (hi[2] - lo[2] + .30)
    spr = .16 * smooth(tt, .72, 1.02); topv = .30 + .10 * (1 - smooth(tt, .1, .6)) + spr
    m.R[:] = UPPER; m, p = cut(m, topv - m.V[:, 1]); m.R[p] = SOLE
    c0 = (lo[0] + hi[0]) / 2 * .55
    for zc in (.62, .84, 1.06):
        s1 = .045 - np.abs(m.V[:, 2] - zc - .1 * np.abs(m.V[:, 0] - c0)); s1 = np.minimum(s1, .21 - np.abs(m.V[:, 0] - c0)); s1[m.V[:, 1] < .6] = -1
        m, p = cut(m, s1); m.R[p & (m.R == UPPER)] = SOLE
    z = m.V[:, 2]; ball = (head('toe.L'.replace('toe.L', 'toe3-1.L')) - ank)[2]
    wt = smooth(z, ball - .35, ball + .25); wl = smooth(m.V[:, 1], .85, 1.35) * .4
    m.W[:, bi['toe.L']] = wt * (1 - wl); m.W[:, bi['foot.L']] = (1 - wt) * (1 - wl); m.W[:, bi['shin.L']] = wl
    m.V = m.V @ Rm + [ank[0], FLOOR, ank[2]]
    return m
shoeL = shoe()
def mirror(m):
    r = m.copy(); r.V = r.V * [-1, 1, 1]; r.F = r.F[:, ::-1]; pi = [bi[n[:-1] + ('R' if n[-1] == 'L' else 'L')] if n[-2:] in ('.L', '.R') else i for i, n in enumerate(names)]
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
    return P[:, 1] - np.interp(P[:, 2], [-.8, -.3, .3, .62, .80, .98, 1.2, 1.5], [8.40, 8.46, 8.60, 8.64, 8.66, 8.88, 8.96, 8.98]) - .02 * np.cos(P[:, 0] * 6) * (P[:, 2] > .8)
hair = subdivide(hd); hair.V = lap(hair.V, hair.F, 6, .5); hair, p = cut(hair, topline(hair.V)); hair.keep(p)
cc = trimesh.graph.connected_component_labels(edges(hair.F), len(hair.V)); hair.keep(cc[hair.F[:, 0]] == np.bincount(cc).argmax())
d = topline(hair.V); n = normals(hair.V, hair.F)
th = .006 + .13 * smooth(d, -.05, .5) + .12 * smooth(hair.V[:, 2], .2, 1.15) * smooth(d, 0, .25)
hair.V = pushout(hair.V, hd, .012); hair.V = hair.V + n * th[:, None]; hair.V = lap(hair.V, hair.F, 2, .4); hair.R[:] = HAIR
hair.W[:] = 0; hair.W[:, bi['head']] = 1
hair.R[:] = HAIR

# ---------------------------------------------------------------- skin that stays visible
sk_ = full.copy(); P = sk_.V
hide_sh = np.minimum.reduce([np.where(np.abs(P[:, 0]) > 1.05, 1, neckline(P) - .30), np.where((np.abs(P[:, 0]) > 2.3) | (np.abs(P[:, 0]) > 1.6) & (P[:, 1] > 2.6), SLEEVE - .14 - armcoord(P), 1), np.where(np.abs(P[:, 0]) > 2.3, 1, P[:, 1] - .85)])
hide_so = np.minimum(SHORT - .10 - legcoord(P), np.where(np.abs(P[:, 0]) > 2.6, -1, 1.3 - P[:, 1]))
ankc = np.where(np.abs(P[:, 0]) > 3.4, -1, -7.62 - P[:, 1])      # inside the shoe
hv = (hide_sh > 0) | (hide_so > 0) | (ankc > 0)
sk_.keep(~hv[sk_.F].all(1))
# socks
s = np.where(np.abs(sk_.V[:, 0]) > 3.4, -1, -6.35 - sk_.V[:, 1]); sk_, p = cut(sk_, s); sk_.R[p] = SOCK
# split so that head, hands and the rest can be reduced separately
hv = sk_.W[:, bi['head']] + .6 * sk_.W[:, bi['neck']] > .55
hmask = hv[sk_.F].all(1); hm = sk_.copy().keep(hmask); rest = sk_.copy().keep(~hmask)
sock = rest.copy().keep(rest.R == SOCK); rest.keep(rest.R != SOCK)
ns = normals(sock.V, sock.F); sock.V += ns * .035; sock.R[:] = SOCK; sock = lining(sock, .03, .1, SOCK)
handm = isarm(rest) > .5; w = rest.W[:, [i for i, n in enumerate(names) if n[:4] == 'hand' or (n[0] == 'f' and n[1].isdigit())]].sum(1) > .5
hm2 = w[rest.F].all(1); hands = rest.copy().keep(hm2); rest.keep(~hm2)
def dec_keep_border(m, n):
    r = decimate(m, n); r.R[:] = SKIN; b0 = m.V[np.unique(border(m.F))]; bi_ = np.unique(border(r.F)); t = cKDTree(b0); d, j = t.query(r.V[bi_]); r.V[bi_] = b0[j]; return r
hL = hands.copy(); hL.keep((hL.V[:, 0] > 0)[hL.F].all(1)); print('hand', len(hL.F))
hR = mirror(hL)
# face
hm = hm.copy(); hm.R[:] = SKIN
def paint(m, s, r):
    m, p = cut(m, s); m.R[p] = r; return m
def brow(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; t = np.clip((x - .13) / .42, 0, 1)
    yc = 8.428 + .060 * np.sin(np.pi * np.clip(t * .75 + .02, 0, 1)) - .012 * t; w = .050 * (1 - .6 * t)
    s = w - np.abs(y - yc); s = np.minimum(s, np.minimum(x - .13, .55 - x)); s[z < .9] = -1; return s
def lips(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; m0 = MOUTH; t = x / .27
    s = np.where(y > m0, .058 * (1 - t ** 2) + .012 * np.cos(x * 22) - (y - m0), .075 * (1 - t ** 2) - (m0 - y)); s[(z < 1.0)] = -1; return s
MOUTH = V[F[G == 'helper-upper-teeth'].ravel()][:, 1].min() + .02
fm = subdivide(hm); fm.V = hm.V if False else fm.V
fr = hm.V[:, 2] > .85
# only the face front gets the finer mesh
hm = decimate(hm.copy().keep(np.ones(len(hm.F), bool)), 4600) if False else hm
C = hm.V[hm.F].mean(1); hm = refine(hm, (C[:, 2] > .9) & (np.abs(C[:, 0]) < .7) & (C[:, 1] > 8.36) & (C[:, 1] < 8.62))
ear = np.where(np.abs(hm.V[:, 0]) > .6, .12 * (1 - np.hypot((hm.V[:, 2] - .42) / .19, (hm.V[:, 1] - 8.03) / .30)), -.2)
hm = paint(hm, np.minimum(hairline(hm.V), -ear), FADE)
hm = paint(hm, brow(hm.V), BROW)
hm = paint(hm, lips(hm.V), LIP)
eyes = []
for gname in ('helper-l-eye', 'helper-r-eye'):
    e = group(gname); e.R[:] = EYEW; e.W[:] = 0; e.W[:, bi['head']] = 1; c = (e.V.min(0) + e.V.max(0)) / 2
    r = np.hypot(e.V[:, 0] - c[0], e.V[:, 1] - c[1] + .012); s = .068 - r; s[e.V[:, 2] < c[2]] = -1; 
    r = np.hypot(e.V[:, 0] - c[0], e.V[:, 1] - c[1] + .012); s = .064 - r; s[e.V[:, 2] < c[2]] = -1; e = paint(e, s, IRIS); eyes.append(e)

def weld(ms):
    V = np.concatenate([m.V for m in ms]); W = np.concatenate([m.W for m in ms]); o = 0; F = []
    for m in ms: F.append(m.F + o); o += len(m.V)
    k = np.round(V / 2e-3).astype(int); u, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    r = Mesh(V[i], inv[np.concatenate(F)], W[i]); r.R = np.concatenate([m.R for m in ms]); g = r.F; ok = (g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2]); r.keep(ok); return r
skin = weld([hm, rest, hL, hR])
parts = dict(skin=skin, hair=hair, eyeL=eyes[0], eyeR=eyes[1], sock=sock, shirt=shirt, shorts=shorts, shoeL=shoeL, shoeR=shoeR)
for k, m in parts.items(): m.compact(); print(k, len(m.V), len(m.F))

# ---------------------------------------------------------------- merge, bake, save
allV = np.concatenate([m.V for m in parts.values()]); o = 0; fs = []; rs = []; pid = []
for i, m in enumerate(parts.values()): fs.append(m.F + o); rs.append(m.R); pid.append(np.full(len(m.V), i)); o += len(m.V)
allF = np.concatenate(fs); allR = np.concatenate(rs); allW = np.concatenate([m.W for m in parts.values()]); pid = np.concatenate(pid)
N = normals(allV, allF)
A = ao(allV, N, trimesh.Trimesh(allV, allF, process=False), 160, 3.)
A2 = lap(A[:, None], allF, 9, .5)[:, 0]; A = lap(A[:, None], allF, 2, .5)[:, 0]; hdm = allW[:, bi['head']] > .5; A[hdm] = A2[hdm]
np.savez(OUT + 'body.npz', V=allV, F=allF, R=allR, W=allW, N=N, AO=A, part=pid, names=names, parents=[bi.get(b[1], -1) if b[1] else -1 for b in bones], pos=np.array([b[2] for b in bones]), tips=np.array([tips['%d%s' % (f, s)] for s in 'LR' for f in range(1, 6)]), floor=FLOOR)
print('total', len(allV), len(allF), 'height', (allV[:, 1].max() - FLOOR) / 10)
