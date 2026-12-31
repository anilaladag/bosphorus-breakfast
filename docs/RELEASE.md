# Release checks

## Slalom update

The crossing now has twelve scoring gates, two additional ferries and five motorboats. The opening waits for input on each shot. A new browser test checks delayed input, a full 3,100-point run and saved points after reload. See [the revised controls](../README.md) and [hardware measurements](PERFORMANCE.md).

The production build, 27 unit tests and three browser tests passed. Keyboard input scored 250 points by taking the first two gates in opposite directions. Across the forty first-run novice simulations, 37 arrived at the table. Expert simulations finished with all twelve simit on both vehicles. These are automated runs, not a player survey.

[Opening on touch](slalom/open3-touch.png) · [Gull and ferry](slalom/gulls.png) · [Crossing launch](slalom/bridge.png) · [Last gate](slalom/lines.png)

## Original release

[Play Bosphorus Breakfast](https://bosphorus-breakfast.anilaladag.chatgpt.site/)

On 31 December 2026, an anonymous request returned HTTP 200. The live JavaScript, icon and cover matched the production build. In a new Chromium profile at 844 × 390 with Turkish touch input, the automated expert finished the real-time crossing in 84.39 seconds with 12 simit. A second crossing funded a board purchase. The selected board persisted across a reload. Switching to English and losing all the simit reached the failure screen. The run logged no browser errors or off-origin requests.

- All 22 tests passed, the production build passed and both Playwright suites passed. Each suite checked ten mixed retries. Geometry and texture counts stayed within the baseline.
- Both locales have 86 aligned text keys. Tests included two simultaneous touches, rotation, pause, focus loss and keyboard input.
- The [last visual review](CRITIQUE.md) covered 23 views. Minimum scores were 4/5 for the four priority frames and 3/5 elsewhere.
- [Performance](PERFORMANCE.md) was measured on an Apple M2 with ANGLE Metal. Mobile tests used an emulated viewport on this computer.
- Both trailers decode to 720 frames of H.264 at 30 fps with 48 kHz stereo audio. The two camera layouts were rendered separately.
