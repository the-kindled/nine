# AI showcase: an agent writes, WebStorm reviews

NINE was built by a one-person studio working with AI coding agents. This note is about one part of that workflow: what happened when we put JetBrains WebStorm between the agent and the release.

## The problem

The agent that proposed the nine rounds also wrote every line of the game and both test tools. An author is a poor judge of their own code, and an agent is no different: it re-reads the file with the same assumptions it wrote it with. Our simulators (`tools/sim.js`, `tools/booth.js`) could tell us whether the game was fair and whether it reset cleanly between players. They could not tell us whether the code itself had leftovers in it.

## What we did

We ran WebStorm 2026.3.1's inspections over the whole project from the command line, with the default profile, and saved the report as JSON:

```
webstorm64.exe inspect <project dir> <profile.xml> <output dir> -v2 -format json
```

Then we gave the report back to the agent with one rule: every finding gets either a fix or a written reason. No silent skips.

## What came back

47 findings in 8 groups.

- **Fixed (6 places).** The round clock element was looked up twice on every frame. `style.opacity` was set with numbers. A `+0` was left over from tuning a label position. The on-screen version label still said "prototype". Two comments were stale.
- **Kept, with a reason (40).** CSS classes that are only ever set from JavaScript as strings. Node.js globals in the test tools. Browser stubs that the simulator evaluates the game inside, which look unused from the outside.

After the fixes, both simulators were run again and the balance numbers did not move.

The full table, with the raw before/after reports, is in [`docs/webstorm-inspection/`](docs/webstorm-inspection/).

## The second time, a fix broke the game

Version 0.5 redrew everything, so WebStorm read it again: 91 findings, 8 of them fixed. One more looked like an easy fix, an `if` with an empty branch. The agent turned the condition around, missed a trailing `else`, and the fox was drawn on top of the QR code on the title screen. Every test passed. A screenshot of the title showed it. We took the change back and made our QR check read the title screen too.

## What we learned

- The split that worked: **the agent writes and measures, the IDE reviews.** The inspector has no stake in the code and no memory of why a line was written, which is exactly what a second reader should be.
- The command-line inspector fits an agent workflow well. It produces a machine-readable report, so the agent can answer it line by line, and the answers can be checked into the repository next to the report.
- "Kept, with a reason" turned out to be as useful as "fixed". Writing the reason down forced a real check each time.
- A per-frame duplicate lookup is the kind of thing a simulator never catches (the game still plays the same) and a human skims past. The inspector does not skim.
- An inspector finding is a question, not an order. After answering it, look at the screen again.

## What this is not

The first version of NINE was written outside a JetBrains IDE. We did not use Junie or JetBrains Air. WebStorm entered the project at the review step described here, and that is the only claim this note makes.
