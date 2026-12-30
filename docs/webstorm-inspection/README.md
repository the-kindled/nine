# WebStorm inspection runs

Two runs: version 0.3 (17 December 2026) and version 0.5 (30 December 2026, [below](#version-05)).

## Version 0.3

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

## Version 0.5

Version 0.5 redrew the whole game, so we ran the same inspector again. The raw results are in `v05-before/` and `v05-after/`: 91 findings before, 83 after.

| Inspection | Before | After | What we did |
|---|---|---|---|
| Duplicated selector | 4 | 0 | Two functions looked the same element up twice in a row. Now once. |
| Type validation | 1 | 0 | `textContent` was given a number. Now a string, here and in one more place like it. |
| Unused local symbol | 1 | 0 | A constant left over from an older score label. Removed. |
| Unnecessary semicolon | 1 | 0 | Removed. |
| Deprecated symbol | 1 | 0 | `unescape()` in the QR code writer. Replaced with `TextEncoder`; the bytes are the same. |
| Empty `if` branch | 1 | 1 | Kept, after getting it wrong once. See below. |
| Unused CSS selector | 40 | 40 | Kept. The classes are set from JavaScript as strings. |
| Invalid CSS function | 6 | 6 | Kept. `scaleX(...)` is put together in a JavaScript string, and the inspector reads the half-built string as CSS. |
| Unresolved reference | 15 | 15 | Kept. Node.js globals, a storage key and an element id in `tools/`, and the `webkitAudioContext` fallback for Safari. |
| Unused global symbol | 15 | 15 | Kept. Browser stubs in the test tools, and one getter on the debug handle. |
| Duplicated code | 4 | 4 | Kept. Each test tool is meant to run on its own. |
| Bitwise operator | 1 | 1 | Kept. It reads single bits while drawing the QR code. |
| Function signature | 1 | 1 | Kept. It calls a button's own `onclick` handler, which takes no argument here. |

**The fix that broke something.** The empty branch reads: if the QR code was drawn, do nothing, else draw the bird, else draw the fox. The agent "tidied" it by turning the condition around, and missed the last `else`. The fox was then drawn on top of the QR code on the title screen. Both test tools passed, and so did our browser script (not in this repository) that reads the QR code off the finished board. A screenshot of the title showed it. The change was taken back, and that script now reads the title screen as well: it fails on the broken version and passes on this one.

Two notes for anyone repeating this:

- The images embedded in `index.html` were cut down to a few characters in the copy we inspected. Line numbers are unchanged.
- Give each version its own new folder. A second run over the same folder came back with 427 findings instead of 91.

After the fixes, `node tools/sim.js 60` and `node tools/booth.js 10` passed (skilled about 6,570 points per run, casual about 3,430; before the changes 6,660 and 3,400, within the spread between runs).

## What this is not

The first version of NINE was written outside a JetBrains IDE, with an AI coding agent in a terminal. This inspection pass is where WebStorm entered the project. Work done in the IDE from here on is listed in the repository history.
