"""Contact sheets. python3 sheet.py <outdir> [ids|all] [n] [light|dark] [views json] [t0] [t1]"""
import sys, json
from playwright.sync_api import sync_playwright
out, ids, n, bg = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 8, sys.argv[4] if len(sys.argv) > 4 else 'light'
views = json.loads(sys.argv[5]) if len(sys.argv) > 5 else None; t0 = float(sys.argv[6]) if len(sys.argv) > 6 else 0; t1 = float(sys.argv[7]) if len(sys.argv) > 7 else 1
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    g = b.new_page(viewport=dict(width=2400, height=800)); g.on('console', lambda m: 'GPU stall' in m.text or '404' in m.text or print('LOG', m.text)); g.on('pageerror', lambda e: print('ERR', e))
    g.goto('http://127.0.0.1:8123/work/sheet.html?bin=/fc/kettlebell/body.bin'); g.wait_for_function('window.done', timeout=60000)
    for i in (g.evaluate('ids') if ids == 'all' else ids.split(',')):
        w, h = g.evaluate('([i,n,d,v,a,b])=>sheet(i,n,d,v,a,b)', [i, n, bg == 'dark', views, t0, t1]); g.set_viewport_size(dict(width=w, height=h)); g.screenshot(path=f'{out}/{i}.png'); print(i, w, h, flush=True)
    b.close()
