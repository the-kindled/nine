# NINE

Nine rounds. Nine seconds each. One finger.

NINE is a browser mini-game for event booths: nine tiny skill tests played back to back, about 90 seconds per player, ending on a top-nine leaderboard. On wide screens (1100px and up) a spectator column shows the current round, its rule, the live score and the board for the people waiting in line.

## Run it

No build step, no dependencies, no assets. Open `index.html` in a modern browser.

- Mouse or touch: press, release, and where you touch are the only inputs. The space bar also works.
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
node tools/booth.js 30   # booth loop: 30 players back to back on one page
```

## License

MIT. See `LICENSE`.
