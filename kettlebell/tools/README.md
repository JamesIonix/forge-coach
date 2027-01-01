# 3D figure build

1. `python3 build_body.py <makehuman assets> <out>` builds the dressed man (needs numpy, scipy, scikit-image, trimesh, embreex, rtree, fast-simplification).
2. `python3 pack.py <out> ../body.bin` packs mesh, rig and weights.
3. `NM=<node_modules> sh build.sh` bundles `src/` into `../figure3d.js` and the checks. `DEV=1` also builds the contact sheet page.
4. `BIN=../body.bin node /tmp/kb-check.mjs '' -v` runs the contact, floor, grip and seam checks. `node /tmp/kb-angles.mjs` compares joint angles and distances with the coaching targets.
5. `node /tmp/kb-acts.mjs` plays ready, reps, hold and rest for every exercise and checks the timing, the changes between them and the floor.
6. `sheet.py` and `thumbs.py` render contact sheets and `../thumbs/`. They expect a local web server, see the URLs inside.

The movements are in `src/moves.js`. The swing also has an `intro` that the viewer plays once before the loop. `src/rig.js` solves the skeleton, `src/skin.js` bends the mesh.

How it is drawn: `src/act.js` decides what he does at any time (show, ready, reps, hold, rest). The rig is solved live. A coarse cage of about 2,200 points is bent on the processor, and the graphics chip hangs the full mesh on it. `src/shade.js` holds the light and all materials, there are no texture files. `src/viewer.js` lowers the resolution and then the light in three steps when frames are slow.
