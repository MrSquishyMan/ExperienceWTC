# Start here
Before doing anything in this repo, read `PROCESS.md` (how the work is ordered and versioned), then `HANDOFF.md` in full (the round protocol, stack, architecture, status and queue; its older round-by-round detail is in `docs/history/`, read only when a task needs it), then `RULES.md`; `CHANGES.md` summarizes each past conversation.
Build `npm run build` (writes `dist/` and the playable `release/WTC1.html`, which is committed every round: the user downloads it from GitHub; artifacts are no longer used, the project outgrew them); check `python3 qa/run.py` (see HANDOFF §2 for why WebGPU QA runs offscreen).
`legacy/` is the old project (text only): a read-only reference, never imported or built.
A conversation is a major version (v2.0, v2.1 …), each round in it a minor version (v2.0.1 …): one commit per round, version in its title, pushed to `main`; update HANDOFF.md at the end of every round.
The user's email address is private and is never put into anything external (RULES 13).
Rendering work (materials, light, shadows, performance) follows the user's standard in `docs/rendering_standard.md` and the plan in `docs/rendering_plan.md`: measure before and after (the benchmark, B), physical justification over added effects.
