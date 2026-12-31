"""Renders thumbs/<id>.webp (320x320, transparent) from the contact sheet page. python3 thumbs.py <out dir>"""
import sys, io, base64, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    g = b.new_page(); g.on('pageerror', lambda e: print('ERR', e)); g.goto('http://127.0.0.1:8123/work/sheet.html?bin=/fc/kettlebell/body.bin&w=640&h=640'); g.wait_for_function('window.done', timeout=60000); tot = 0
    for i in g.evaluate('ids'):
        im = Image.open(io.BytesIO(base64.b64decode(g.evaluate('i=>thumbPng(i)', i).split(',')[1]))).convert('RGBA').resize((320, 320), Image.LANCZOS)
        a = np.asarray(im).copy(); y, x = np.mgrid[0:320, 0:320]; e = np.clip(np.minimum.reduce([x, y, 319 - x, 319 - y]) / 26, 0, 1); al = a[..., 3].astype(float); a[..., 3] = np.where(al < 140, al * e, al); im = Image.fromarray(a)   # shadows fade out before the edge
        f = f'{sys.argv[1]}/{i}.webp'; im.save(f, quality=82, method=6, alpha_quality=80); tot += len(open(f, 'rb').read())
    print('thumbs', tot); b.close()
