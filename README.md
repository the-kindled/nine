# NINE

Nine rounds. Nine seconds each. One finger.

NINE is a browser mini-game for event booths: nine tiny skill tests played back to back, about two minutes per player, ending on a top-nine leaderboard. On wide screens (1100px and up) a spectator column shows the people waiting in line the current round, the seconds left, where this run stands on the board right now, and how many points it needs to pass the next name. When a round carries the run past somebody on the board, the screen calls it out.

A small fox pilot wants to reach space. Every finished round ties one more balloon to its paw, as big as the points that round earned, and carries it one step higher: dawn over the hills in round 1, the clouds in round 5, space in round 9. The balloons over the fox on the last screen are the score sheet: each one carries the points it earned, and any that popped in the last round stay as a dashed outline.

## Built to be left alone at a booth

- **Attract loop.** With nobody playing, the title takes turns with short silent demos of seven of the rounds. A tap anywhere, or Space or Enter, starts a run.
- **Walk-aways.** If a player leaves mid-run, the page drops the run after 25 seconds without a touch. The score screen and the board go back to the title after 20 seconds, and a score that made the top nine is kept.
- **Weak hardware.** If frames stay slow for about a second, the game draws the sky coarser and less often.

## Take the challenge with you

On wide screens, the title and its demos show a QR code for the score in first place, and after a run the board shows one for that run. A phone that reads it opens the same game with that player's score to beat ("MIO got 6,235. Can you beat it?"), so people in the line can play before they reach the booth. On a phone, the board has a SEND THE CHALLENGE button that shares the same link. There is no server: the score and the tag travel in the link, and the code is drawn by the page itself. It is a friendly dare, not a verified score.

## Run it

No build step, no dependencies, nothing to download at run time: one HTML file. Open `index.html` in a modern browser.

- Mouse or touch: press, release, and where you touch are the only inputs. Space also works as the press.
- The leaderboard is stored in the browser on that device.

## Rounds

| # | Round | Rule |
|---|---|---|
| 1 | FLICK | Pop each balloon. Small ones pay more. |
| 2 | HOLD | Hold to inflate, let go inside the ring. |
| 3 | COUNT | How many birds? Tap the number. |
| 4 | TRACK | Grab the kite and stay on it. |
| 5 | PEEK | Tap when the bird pops up. Early taps cost. |
| 6 | CALL | Watch the lanterns, tap them back in order. |
| 7 | SPRAY | Hold to blow; pull down to stay on the ring as the wind climbs. |
| 8 | ECO | Two of three weights make the number. Tap both. |
| 9 | CLUTCH | Six earlier rounds again, cut short, back to back. A miss pops the biggest of the balloons earned so far; each one still tied on at the end pays 8% of the points its round earned. |

## Art and sound

The fox, birds, balloons, kite, lantern, weight and cloud were made with an AI image generator (Google Gemini) for this game, then cut out and embedded in `index.html`; the originals are in `art/`. The sky, hills, rings, cards and everything that moves are drawn by code. The lettering is a renamed subset of an open font (SIL Open Font License, see `art/FONT_LICENSE.txt`). Every sound is synthesized with the Web Audio API.

## Tests

Requires Node.js. Both tools run the real `index.html` code headlessly.

```sh
node tools/sim.js 150    # balance: simulated skilled and casual players
node tools/booth.js 30   # booth loop: 30 players back to back on one page, three walk-aways, 30 minutes of the attract loop
```

## License

MIT. See `LICENSE`.
