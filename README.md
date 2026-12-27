# NINE

Nine rounds. Nine seconds each. One finger.

NINE is a browser mini-game for event booths: nine tiny skill tests played back to back, about 90 seconds per player, ending on a top-nine leaderboard. On wide screens (1100px and up) a spectator column shows the people waiting in line the current round, the seconds left, where this run stands on the board right now, and how many points it needs to pass the next name.

Every round is one step higher in the sky: round 1 starts at dawn near the ground, round 5 is inside the clouds, round 9 is in space.

## Built to be left alone at a booth

- **Attract loop.** With nobody playing, the title takes turns with short silent demos of seven of the rounds. A tap anywhere, or Space or Enter, starts a run.
- **Walk-aways.** If a player leaves mid-run, the page drops the run after 25 seconds without a touch. The score screen and the board go back to the title after 20 seconds, and a score that made the top nine is kept.
- **Weak hardware.** If frames stay slow for about a second, the game lowers the detail of the sky first and the soft shadows second.

## Run it

No build step, no dependencies, no assets. Open `index.html` in a modern browser.

- Mouse or touch: press, release, and where you touch are the only inputs. Space also works as the press.
- The leaderboard is stored in the browser on that device.

## Rounds

| # | Round | Rule |
|---|---|---|
| 1 | FLICK | Tap each target. Small ones pay more. |
| 2 | HOLD | Hold to charge, let go inside the gap. |
| 3 | COUNT | How many lit up? Tap the number. |
| 4 | TRACK | Keep your finger on the moving dot. |
| 5 | PEEK | Tap only when it steps out. Early taps cost. |
| 6 | CALL | Watch the lights, tap them back in order. |
| 7 | SPRAY | Hold to fire; pull down to stay on the ring as the sight climbs. |
| 8 | ECO | Two of three cards make the number. Tap both. |
| 9 | CLUTCH | Six earlier rounds again, cut short, back to back. |

## Tests

Requires Node.js. Both tools run the real `index.html` code headlessly.

```sh
node tools/sim.js 150    # balance: simulated skilled and casual players
node tools/booth.js 30   # booth loop: 30 players back to back on one page, three walk-aways, 30 minutes of the attract loop
```

## License

MIT. See `LICENSE`.
