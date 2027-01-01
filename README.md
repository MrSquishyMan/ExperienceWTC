# ExperienceWTC

**To view the project:** open <https://mrsquishyman.github.io/ExperienceWTC/> in **Chrome or Edge** (WebGPU; other browsers fall back to WebGL2). It loads one floor at a time, rebuilt every round; `?floor=B3` opens a floor. Click the view to walk; `H` shows the controls.

A walkable reconstruction of 1 World Trade Center (North Tower), September 11, 2001, 8:00 AM.
Start with `PROCESS.md`, then `HANDOFF.md`. The old project, text only, is in `legacy/` for reference.

```
npm install          # three.js, esbuild, TypeScript
npm run build        # -> dist/index.html and dist/floors/, copied to release/
node tools/test.mjs  # type check + offline checks
python3 qa/run.py    # everything, with browser checks and reference views (qa/out/)
```
URL options: `?floor=B6|B4|B3|B2|B1|1|7|all`, `?equipment` (the machines, switches, water and elevators work), `?gl` (force WebGL2).
