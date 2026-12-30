# Build plan: one run, seven checkpoints, public today

**Total budget 120 minutes.** The first public version goes live at checkpoint 2. After that the address always shows a playable game and only gets better.

If a checkpoint runs over its end time by more than 5 minutes, use its **Cut** line and move on. Cuts are allowed, broken things are not.

| | Checkpoint | Ends at minute |
|---|---|---|
| 0 | Set up, start background jobs | 8 |
| 1 | The ride works and is proven | 25 |
| 2 | The whole game works, **first public version** | 42 |
| 3 | It is Istanbul | 80 |
| 4 | Critic rounds, phone, speed | 98 |
| 5 | Final version public, code public, submission files | 115 |
| 6 | Final report | 120 |

---

## Checkpoint 0: set up

- [ ] Read `SPEC.md`, this file and `docs/copy.json`. Look at every image in `refs/` (`refs/README.md` explains them).
- [ ] `node -v` must be 22 or newer. If Node is missing, install it with the system's package manager.
- [ ] Vite + TypeScript strict project in this folder, exact versions from `AGENTS.md`. Scripts: `dev`, `build` (type check + build), `preview`, `test`, `e2e`.
- [ ] `git init`, local no-reply identity, first commit.
- [ ] Check and write to `.logs/progress.md`: is image generation available, is Voyager connected (`account_status`), is `gh auth status` fine, is `ffmpeg` there, is `@Sites` available.
- [ ] Download the six extra photos listed in `refs/README.md` in the background.
- [ ] **Target pictures.** If image generation is available, make three 16:9 pictures into `refs/targets/`. Give it the matching `layout_*.png` for composition and the photos for the look. Prompts:
  1. "In-game screenshot of a premium 3D browser game. A barefoot surfer in a loose white shirt and coral life vest flies half a meter above deep teal water on an electric hydrofoil board, seen from behind and slightly left. On the head a round wooden tray stacked with sesame bread rings, a cheeky gull stealing one. The Bosphorus suspension bridge crosses the upper left, full of standing traffic. Ortaköy with terracotta roofs and green hills ahead. Early morning, warm low sun from behind left, thin haze, blue sky with soft white clouds. Realistic light and scale, clean simplified shapes, matte materials. No text."
  2. "Same game, same style. The surfer passes close to the ornate pale stone Ortaköy Mosque with two slim minarets, bridge cables behind it, sunlit stone, foam trail on teal water. No text."
  3. "Same game, same style. A long breakfast table with a white cloth on a stone quay, tulip tea glasses with steam, sesame bread rings, twelve funny friendly people looking at the camera, one gull sitting at the table like a guest. Behind them Ortaköy Mosque, the suspension bridge and the morning sun. No text."
- [ ] **Voyager jobs**, only if connected: start them now as in `docs/VOYAGER-ASSETS.md` and do not wait for them.

**Cut:** target pictures. Then use `layout_*.png` and the photos as the target.

## Checkpoint 1: the ride

Files: `src/config.ts`, `src/core/*`, `src/sim/*`, `src/world/mapData.ts`, `src/world/route.ts`, `tests/*`. Simple shapes and flat colors.

- [ ] **Map data.** Tests: the fixed points of SPEC section 18; `toRoute` inverts `toWorld` within 0.01 for 200 random points; start, turn, finish, all buoys, boats and line ends are in water; mansion and table are on land; the curve in SPEC 9.12 stays in water after its first 10 %.
- [ ] **Simulation without dangers**, exactly SPEC section 5. Tests: released from 0.55 m reaches the water; held from 0.55 m crashes; a crash while immune (set the state directly, normal flight cannot reach it that fast) counts as a crash but costs no simit; 10 minutes of random input gives no NaN and height always within 0 to 1.
- [ ] **Bots.** The first five rows of the table in SPEC section 8.
- [ ] **Same result at any frame rate.** One input recording fed at 30, 60 and 144 frames per second ends within 0.5 m and 0.1 s.
- [ ] **Playable greybox.** Land, water, building boxes, bridge, mosque block, capsule rider on a board, chase camera, keyboard and touch input, visible current streaks, `R` restarts.
- [ ] **Play it** in the browser for two full crossings, once by hand-like input and once with the expert bot. Check the four feel points in SPEC section 5 against the recorded height curve. Tune only visual reaction, camera and `yawRate` acceleration if it feels stiff.

Proof: `npm test`, `npm run build`, screenshots of along 8, 300, 650, 880, 1200 and 1440 that match the positions in `refs/layout_*.png`.

**Cut:** nothing. This checkpoint decides if the game is fun.

## Checkpoint 2: the whole game, first public version

- [ ] **Dangers**, SPEC section 6. Tests:
  - Gull: height 0.29 at the dive misses, 0.31 lands; a fourth cannot land; eats every 2.5 s; a throw costs 1 and clears tray and flock; with 1 simit a throw changes nothing; a splash costs 0 and clears the tray only.
  - Wake: 0.60 costs 0 and gives the boost, 0.59 costs 1, 0.09 costs 2, each crest counts once.
  - Ferry: for both vehicles with boost, the stern has cleared the route at least 3 s before a full-speed rider reaches the first crest, for c = 620, 900 and 1180.
  - Line: free after 4 presses; free after 4 s; holding counts as one press; the gap never catches.
  - Collision: a buoy costs 3; with 2 simit the run ends at exactly 0; inside the immunity nothing more is lost; the rider never stays stuck in an obstacle for more than 2 s.
  - Dives never happen within 25 m of a crest at 18 to 21.7 m/s, for all three difficulty steps.
- [ ] **Money, difficulty, saving**, SPEC sections 7 and 15. Tests: the four payout values; difficulty for runs 1, 3, 5, 6, 8, 20; a failed run keeps the run number; broken or blocked storage never crashes; no double purchase.
- [ ] **Balance.** The last three rows of the bot table.
- [ ] **Flow and interface**, SPEC sections 3 and 14, with the final texts, HUD, result card, pause, hints, retry in under 1.5 s. The breakfast table can still be simple shapes with 12 guests.
- [ ] **Browser test** at 1280 × 720 and 844 × 390 touch: start, skip the opening, 5 s of play, pause, resume, bot arrival, again ×10 with arrivals and failures mixed. No console errors, memory stable. Hold Space, blur the window, focus again: the board must sink.
- [ ] **Publish** with the steps in "Publishing" below. Write the address into `LIVE_URL.txt`.

**Cut:** dock and shop move to checkpoint 4.

## Checkpoint 3: Istanbul

SPEC sections 9 to 13. The simulation is frozen. Order inside each stream is by visual gain:

- [ ] **World:** sky, sun, fog → water with glitter, foam and current streaks → buildings with roofs and windows → fill-in houses and trees → bridge with traffic → mosque → mansion with boathouse → palace, pavilions, Esma Sultan → far hills, distant ships.
- [ ] **Characters:** rider with tray and springs → gull with all moves → ferry and crests → table with guests and five moods → boats, buoys, lines, floats → particles → jet ski.
- [ ] **Interface and sound:** all sounds of SPEC section 13, music layers, opening with cameras A, B, C, simit counting at the table, tea glass, hints.
- [ ] **Voyager models** that are finished by minute 75 replace the code versions slot by slot. Compare both in a screenshot and keep the better one.
- [ ] Every scene of SPEC section 17 opens and sets `__READY__`.
- [ ] All tests are still green. **Publish.**

**Cut, in this order:** Esma Sultan, distant ships, people on the quay, second music voice, palace detail. Never cut water, mosque, bridge, rider, gull, table faces.

## Checkpoint 4: critic rounds, phone, speed

- [ ] **Critic.** Use a fresh sub-agent that sees only pictures, not code. Without sub-agents, do it yourself with the list open. Take the scenes `title, open1, open2, open3, start, hero, gulls, band, wake, bridge, lines, turn, cover, table12, table5, table0, dock` at 1280 × 720, plus `title, hero, gulls, turn, table12, dock` at 844 × 390. Put each next to its target picture. Score 1 to 5:

| # | Question |
|---|---|
| 1 | Would someone stop scrolling for this frame? |
| 2 | Is it clearly Istanbul, with the right landmark in the right place? |
| 3 | Does the water look like water: color, glitter, foam, no tiling? |
| 4 | Is the light warm and readable, with no black areas or washed-out sky? |
| 5 | Does the rider look like a person, from this angle, with nothing clipping? |
| 6 | Can I count the simit and read the gull's intention? |
| 7 | Can I see danger, current and wake without text? |
| 8 | Does anything float, sink, flicker, intersect or repeat visibly? |
| 9 | Is every text readable, complete and not covering the action? |
| 10 | Does anything look like an untextured box or cheap plastic? |

  Fix the lowest scores first, repeat. **At least two rounds, at most four.** Goal: no score under 4 in `hero`, `cover`, `gulls`, `table12`, none under 3 anywhere. Keep the last set in `screenshots/`.
- [ ] **Phone:** two touches at once, finger sliding off, rotation during a run, safe areas, no page scroll, zoom, selection or long-press menu, buttons at least 48 px, portrait still playable with the hint on top.
- [ ] **Speed:** budgets of SPEC section 16 measured with `stats()` in `hero`, `bridge`, `turn` and `table12`. Fix the biggest cost first.
- [ ] **Dock, shop, share picture**, SPEC sections 3, 7 and 14, if not done.
- [ ] Both languages: all keys used, no text cut off, Turkish letters correct in the 3D canvas, share picture and buttons.
- [ ] All tests green. **Publish.**

**Cut, in this order:** hats, share picture (keep text sharing), straw details in the dock. Phone play and both languages are never cut.

## Checkpoint 5: release

- [ ] Play the public address from a clean browser profile: opening, one arrival, one failure, a purchase, a reload, Turkish, phone size.
- [ ] `index.html`: title, description, icon (a simit), 1200 × 630 preview picture from the `cover` scene, preview text.
- [ ] `README.md` in English: preview picture, play link, how to play, what is special, how to run and test. Say plainly: "Real coastline, hills, bridge and 1,161 buildings from OpenStreetMap", "Deterministic 120 Hz simulation, balanced by bots". Credits as in the game.
- [ ] `PROMPTS.md`: the start message, links to `SPEC.md` and `BUILD.md`, and what you decided yourself. No private details.
- [ ] `LICENSE` MIT for the code. `NOTICE.md`: map data © OpenStreetMap contributors (ODbL), elevation Mapzen / AWS, Poly Haven CC0, Bricolage Grotesque OFL (`public/fonts/OFL.txt`).
- [ ] **Public code**, only if `gh auth status` is fine: privacy search from `AGENTS.md`, then create the public repository `bosphorus-breakfast` and push. Otherwise leave everything ready and say so.
- [ ] **Trailer**, `media/trailer.mp4`, 24 s, 1920 × 1080, 30 frames per second, made frame by frame from `?scene=trailer&hud=0` with a fixed step, joined with ffmpeg (`ffmpeg-static` as a development dependency if it is missing), music rendered offline with the game's own code. Shots: 0-3 jammed bridge · 3-7 out of the boathouse, take-off · 7-12 gull lands and eats, throw · 12-15 wake jump · 15-18 under the bridge · 18-21 mosque turn · 21-24 table, 12 faces. Also a 1080 × 1920 version if time allows.
- [ ] `SUBMISSION.md`: title, one sentence, 80-word description, what is technically special, links to game, code and prompts, one X post in English and one in Turkish (under 260 characters, no hashtags except #12DaysOfAstra).
- [ ] **Publish** the final version and commit.

**Cut, in this order:** vertical trailer, trailer music, trailer.

## Checkpoint 6: final report

Write in **Turkish**, short, in this order:
1. The public address.
2. What the person must still do, as numbered clicks.
3. What was cut or is weaker than the specification, honestly, with the reason.
4. Test results, scores of the last critic round, measured speed and on which renderer.
5. Voyager credits used, if any.

Then stop. Do not keep polishing after minute 150.

---

## Publishing

Approved in advance by the person: creating the site, publishing as often as needed, and making it visible to everyone.

1. `npm run build`, then test `dist/` through `npm run preview` with the browser test. Never publish a failing build.
2. Use **@Sites** with this local project. Name `bosphorus-breakfast`. Static files from `dist/`, no database, no file storage, no sign-in. If Sites needs its own project shape, create a thin wrapper in `deploy/` that serves `dist/` unchanged. Do not restructure the game.
3. Save a version and deploy it.
4. **Set the audience to "Anyone on the internet".** New sites are private to the owner by default, so this step is required.
5. Prove it from outside: a request without any login returns 200 and contains "Bosphorus Breakfast". In a clean browser profile the game loads, plays 5 s, every file returns 200 (check `.json`, `.hdr`, `.webp`, `.woff2`, `.glb`), and no other origin is contacted.
6. Write the address and time into `LIVE_URL.txt`.

**Backup 1:** Sites is missing or refuses to go public after two tries → GitHub Pages, if `gh auth status` is fine: public repository, workflow that uploads `dist/`, same proof.
**Backup 2:** Neither works → finish everything else, leave `dist/` and `bosphorus-breakfast-site.zip` ready, and put the one missing click in line 1 of the report.
