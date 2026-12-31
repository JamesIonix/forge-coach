"""Quantises out/body.npz into body.bin. Usage: python3 pack.py <out dir> <target body.bin>"""
import sys, json, struct, numpy as np
d = np.load(sys.argv[1].rstrip('/') + '/body.npz'); V = (d['V'] - [0, d['floor'], 0]) / 10; W = d['W']; F = d['F']; R = d['R']
pos = (d['pos'] - [0, d['floor'], 0]) / 10; tips = (d['tips'] - [0, d['floor'], 0]) / 10
o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1)
lo, hi = V.min(0), V.max(0); Q = np.round((V - lo) / (hi - lo) * 65535).astype('<u2')
key = F * 16 + R[:, None]; u, inv = np.unique(key.ravel(), return_inverse=True)
arr = [('pos', Q), ('src', (u // 16).astype('<u2')), ('index', inv.astype('<u2')), ('ji', o.astype('u1')), ('jw', q.astype('u1')), ('ao', np.round(np.clip(d['AO'], 0, 1) * 255).astype('u1')), ('part', d['part'].astype('u1')), ('reg', (u % 16).astype('u1'))]
off = 0; h = {}; blob = b''
for n, a in arr: h[n] = [off, a.size]; b = a.tobytes(); b += b'\0' * (-len(b) % 4); blob += b; off += len(b)
head = json.dumps(dict(n=len(V), lo=lo.round(6).tolist(), hi=hi.round(6).tolist(), names=d['names'].tolist(), parents=d['parents'].tolist(), bones=pos.round(5).tolist(), tips=tips.round(5).tolist(), a=h), separators=(',', ':')).encode()
head += b' ' * (-len(head) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<I', len(head)) + head + blob); print(sys.argv[2], 8 + len(head) + len(blob), 'verts', len(V), 'draw', len(u), 'tris', len(F))
