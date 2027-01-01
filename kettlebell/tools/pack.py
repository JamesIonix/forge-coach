"""Quantises out/body.npz into body.bin. Usage: python3 pack.py <out dir> <target body.bin>
Parts are stored one after the other. Shoes and eyes are stored once and mirrored when loading."""
import sys, json, struct, numpy as np
d = np.load(sys.argv[1].rstrip('/') + '/body.npz'); M = lambda V: (V - [0, d['floor'], 0]) / 10
V = M(d['V']); F = d['F']; part = d['part']; names = d['names'].tolist(); nc = len(d['cV'])
def w255(w): w = w / w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); k = q.argmax(1); q[np.arange(len(q)), k] += 255 - q.sum(1); return q
keep = [0, 1, 2, 4, 5, 6, 7, 9]; mir = {3: 2, 8: 7}; order = []; ranges = []; fs = []; new = np.full(len(V), -1); o = 0
for p in keep:
    i = np.flatnonzero(part == p); f = F[part[F[:, 0]] == p]; new[i] = np.arange(len(i)) + o; order.append(i); f = new[f]; ranges.append([p, o, len(i), sum(map(len, fs)), len(f)]); fs.append(f); o += len(i)
I = np.concatenate(order); f = np.concatenate(fs); v = V[I]; lo, hi = V.min(0), V.max(0)
bl = np.flatnonzero(np.abs(d['blink'][I]).max(1) > 1e-3); cV = M(d['cV']); cW = d['cW']; co = np.argsort(-cW, 1)[:, :4]
q8 = lambda x: np.clip(np.round(x * 200), -127, 127).astype('i1')      # 1/20 mm steps in metres, +-64 mm
arr = [('pos', np.round((v - lo) / (hi - lo) * 65535).astype('<u2')), ('index', f.astype('<u2')), ('ni', d['NI'][I].astype('<u2')), ('bi', bl.astype('<u2')), ('bd', np.round(d['blink'][I][bl] / 10 * 1e5).astype('<i2')), ('cpos', np.round((cV - lo) / (hi - lo) * 65535).astype('<u2')), ('cindex', d['cF'].astype('<u2')),
       ('nw', w255(d['NW'][I]).astype('u1')), ('ao', np.round(np.clip(d['AO'][I], 0, 1) * 255).astype('u1')), ('d1', q8(d['d1'][I])), ('d2', q8(d['d2'][I])), ('ji', co.astype('u1')), ('jw', w255(np.take_along_axis(cW, co, 1)).astype('u1'))]
off = 0; h = {}; blob = b''
for n, a in arr: h[n] = [off, a.size]; b = a.tobytes(); b += b'\0' * (-len(b) % 4); blob += b; off += len(b)
eye = d['eye']; head = json.dumps(dict(v=2, n=len(I), nc=nc, lo=lo.round(6).tolist(), hi=hi.round(6).tolist(), names=names, parents=d['parents'].tolist(), bones=M(d['pos']).round(5).tolist(), tips=M(d['tips']).round(5).tolist(), parts=ranges, mirror=mir, eye=[M(eye[0]).round(5).tolist(), (eye[1] / 10).round(5).tolist()], shoe=[round(float(x), 5) for x in d['shoe']], mouth=round(float(d['mouth'] - d['floor']) / 10, 5), a=h), separators=(',', ':')).encode()
head += b' ' * (-len(head) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<I', len(head)) + head + blob); print(sys.argv[2], 8 + len(head) + len(blob), 'stored verts', len(I), 'tris', len(f), 'cage', nc, 'blink', len(bl))
