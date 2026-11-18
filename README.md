# wtc82_prototype

A walkable reconstruction of 1 World Trade Center (North Tower), September 11, 2001, 8:00 AM.
Start with `PROCESS.md`, then `HANDOFF.md`. The old project, text only, is in `legacy/` for reference.

```
npm install          # three.js, esbuild, TypeScript
npm run build        # -> dist/wtc_v<version>.html (one self-contained file)
node tools/test.mjs  # type check + offline checks
python3 qa/run.py    # everything, with browser checks and reference views (qa/out/)
```
URL options: `?scene=site|lab` (default: the site, with Tower A B6/B5 structure), `?gl` (force WebGL2 + CPU light), `?texel=<ft>` (lightmap density), `?fixedexp`.
