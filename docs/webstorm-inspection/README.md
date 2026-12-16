# WebStorm inspection run

NINE was checked with JetBrains WebStorm 2026.3.1 (build 263.8311.213), using its command-line inspector with the default "Project Default" profile:

```
webstorm64.exe inspect <project dir> <profile.xml> <output dir> -v2 -format json
```

The raw results are in `before/` (first run) and `after/` (second run, after the fixes below).

## What it found, and what we did

| Inspection | Before | After | What we did |
|---|---|---|---|
| Pointless arithmetic expression | 1 | 0 | `top-10+0` was a leftover from tuning the HOLD round label. Removed. |
| Duplicated selector | 2 | 0 | The round clock element was looked up twice on every frame. Now looked up once per frame. |
| Type validation | 2 | 0 | `style.opacity` was given numbers. Now strings. |
| Grammar (Grazie) | 3 | 1 | Reworded one comment and replaced the "prototype" version label. The one left is the parameter list `(s,dt,t)` in a comment, which is not prose. |
| Unused CSS selector | 10 | 10 | Kept. The classes (`pip`, `done`, `now`, `miss`, `go`, `me`) are set from JavaScript as strings, so the inspector cannot see the use. |
| Unresolved reference | 13 | 13 | Kept. `require`, `__dirname` and `process` in `tools/` are Node.js globals (no Node typings in this project), `webkitAudioContext` is the Safari fallback, and the last two are a DOM id and a storage key reached through the test stubs. |
| Unused global symbol | 14 | 14 | Kept. They are the browser stubs in `tools/sim.js` and `tools/booth.js`; the game code evaluated inside the stub is what calls them. |
| Duplicated code | 2 | 2 | Kept. One line that loads `index.html` appears in both test tools; each tool is meant to run on its own. |

After the fixes, both test tools were run again (`node tools/sim.js 60`, `node tools/booth.js 10`) and passed with the same balance as before.

## What this is not

The first version of NINE was written outside a JetBrains IDE, with an AI coding agent in a terminal. This inspection pass is where WebStorm entered the project. Work done in the IDE from here on is listed in the repository history.
