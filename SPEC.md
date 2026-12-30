# Bosphorus Breakfast: complete specification

Everything is decided here. If something is still open, choose the simplest option that fits section 1, write one line in `DECISIONS.md`, and continue. Never ask.

**Contents:** 1 Idea · 2 Final decisions · 3 Flow · 4 Controls · 5 Ride simulation · 6 Dangers · 7 Difficulty, money, vehicles · 8 Bots · 9 World · 10 Characters and props · 11 Cameras · 12 Light and color · 13 Sound · 14 Interface · 15 Saving · 16 Performance · 17 Test scenes · 18 Interfaces and file ownership

---

## 1. Idea

> **Asia to Europe. 90 seconds. 12 simit. How many will make it?**

Breakfast is ready in Ortaköy, on the European side of Istanbul. The tea is brewed and 12 people are waiting. You have the simit (sesame bread rings), stacked on a tray on your head. The bridge is jammed. So you ride an electric hydrofoil board from Beylerbeyi across the real Bosphorus.

The hand never rests: **hold Space to rise, let go to sink.** Too low drags in the water, too high crashes. Gulls land on the tray and eat. The current pushes you away from the pier. A ferry leaves a wake you must jump.

**One rule:** the 12 simit are life, weapon and money. At 0 the run ends. Nothing else ends a run.

**Feeling:** funny, warm, fast, beautiful. A stranger understands it in 10 seconds without reading. The comedy comes from gulls behaving like rude breakfast guests and from the twelve faces at the table.

**The three frames that must look stunning** (`refs/layout_*.png` shows exact positions, `refs/photo_*.jpg` shows the real places):
1. *Under the bridge* (`layout_4_hero`): rider flying, gull on the tray, the bridge crossing the upper left, Ortaköy ahead.
2. *The turn* (`layout_5_cover`, `layout_7_turn`): rider passing the sunlit Ortaköy Mosque, bridge cables behind.
3. *Breakfast* (`layout_6_table`): the table on the quay, the mosque, the bridge and the morning sun behind it.

## 2. Final decisions

| Question | Answer |
|---|---|
| Name | Bosphorus Breakfast |
| Engine | Three.js 0.188.0, WebGL2 renderer, no game engine, no physics library |
| Language, build | TypeScript strict, Vite, static files, `base: './'` |
| Hosting | ChatGPT Sites (`chatgpt.site`), public. Backup: GitHub Pages |
| Server, accounts, leaderboard, multiplayer, analytics | None |
| First vehicle / second vehicle | eFoil / jet ski |
| Rider's look | Generic friendly adult, no resemblance to anyone |
| Walking, cats, dolphins, other cargo, second route | No |
| Time of day | One: clear early morning. Only wind and cloud shade change with difficulty |
| Text in the 3D world | None, except Turkish flags on the ferry stern and the mosque quay |
| Languages | English default, Turkish if the browser language starts with `tr` |
| Units | Meters, seconds, kilograms not needed. Money shown as ₺ |
| Models | GLB if ready in time, otherwise built in code. The game must look finished with code-built models alone |

## 3. Flow

`boot → title → opening → ride → result → (again: ride | dock → ride)`

- **boot.** Loads in the background behind a plain deep-teal screen with the name and a thin progress line. Playable in 10 s on 20 Mbit. If WebGL2 is missing, show `error.webgl` with no crash.
- **title.** The live scene, camera slowly orbiting the cover position. Name, tagline, "Press SPACE or tap to start". Small: language, sound, credits. First input starts audio.
- **opening.** 8.0 s, any key or tap skips it. Plays on the first run after loading the page, then never again in that session.
  - 0.0 to 2.6 s, camera A: mansion dock against the sun. A phone card slides in at the bottom: `phone.text`, with a buzz sound.
  - 2.6 to 5.0 s, camera B: telephoto on the bridge. Cars stand still, brake lights glow, horns. Caption `open.bridge`.
  - 5.0 to 8.0 s, camera C: the rider glides out of the boathouse on the path in section 9.12 and turns west. The camera blends into the chase camera. `hint.rise` appears. The player takes over at 8.0 s with speed 10 m/s and height 0.
- **ride.** Section 5 and 6. HUD visible. Pause with Esc, or automatically when the tab is hidden or the window loses focus. Resuming shows a 3-2-1 count of 0.5 s each.
- **result.** On arrival the camera cuts to the table (camera G) in 0.6 s. The simit fly from the tray to the table one by one, 0.12 s apart, with a rising note each. Guests react by mood (section 10.6). Then the result card. On failure: 0.8 s of the empty tray and gulls flying off, then the same table with mood 0.
- **Again** (R, Space or Enter) starts a new run in under 1.5 s from the click to moving. No scene rebuild: reset state and reuse objects.
- **dock.** Camera A with the vehicle in front of the boathouse. Three rows of choices as small picture buttons: vehicle, board color, hat. "Ride" starts.

**Hints.** Each hint appears once ever (saved), at most 2.5 s, one line, at the lower third. Order: `rise`, `release` (first time above 0.7 m), `steer` (2 s later), `simit` (at along 90), `gull` (first warning), `current` (20 m before band 1), `wake` (at along 520), `line` (when caught), `finish` (at along 1380). If two are due, the danger wins.

## 4. Controls

| Action | Keyboard | Touch (landscape) |
|---|---|---|
| Rise / sink | Hold / release **Space** (also W, Up, left mouse button) | Hold / release anywhere on the **right half** |
| Steer | A, D or Left, Right | Drag on the **left half**. Full lock at 60 px from the touch point. Release centers |
| Throw a simit | E or F | Round button, 64 px, above the right thumb area |
| Again / pause / sound | R / Esc or P / M | Buttons at the top, at least 48 px |

No brake, no camera control. `event.repeat` is ignored. On blur, hidden tab, `pointercancel` and `touchcancel` every input is released. `preventDefault` on Space, arrows and touch moves over the canvas. Gamepad is not needed.

## 5. Ride simulation

Fixed step `dt = 1/120`. Deterministic. Lives in `src/sim/`, no Three.js, no DOM. Rendering interpolates between the last two states.

**Route coordinates.** `along` = meters from `route.start` in the direction `route.along`. `side` = meters in the direction `route.left` (positive = rider's left = south). World = start + along·`route.along` + side·`route.left`.

**One step, in this order:**
1. Read input. Bots use the same input object.
2. Timers: immunity, stall, caught, boost.
3. **Height.** `lift = up − 0.35 × gullsOnTray`. `a = (held and no stall ? lift : −down) − damping × vy`. Integrate `vy`, then `height`. At `height ≤ 0`: height 0, `vy = max(0, vy)`.
4. **Crash.** `height > 1.00`: height 0, `vy` 0, speed 8, stall 0.6 s, costs 1 simit unless immune, then 1.5 s immunity.
5. **Speed target.** Below 0.10 m: 10. From 0.10 to 0.30 m: linear to full speed. Above: full speed (foil 18). Caught in a line: × 0.35. Boost: + 2. Speed moves to the target with +6 / −9 m/s².
6. **Heading.** `yawRate` moves toward `−steer × 0.9` rad/s at 6 rad/s² (steer −1 is left). Heading integrates `yawRate`.
7. **Position** += forward × speed + current + wind.
8. Dangers (section 6). 9. Arrival: within 25 m of `route.finish` → `arrived`.

**Current** pushes along `route.currentDir`. Strength: 1.0 m/s, or 0.4 when `along < 80` or `along > leg1`. Inside a band add `(core − 1.0) × sqrt(1 − distanceToCenter / halfWidth)`. Core is 4.0 on run 1 (section 7). Multiplied by the vehicle's current factor.

**Leaving the lane.** If `|side| > 260`, `along < −40` or `along > 1700`, the heading is gently turned back toward the route at 0.6 rad/s.

| Constant | Foil | Jet ski |
|---|---|---|
| Full speed, m/s | 18 | 21 |
| Lift / fall, m/s² | 2.6 / 2.0 | 3.4 / 3.0 |
| Damping, 1/s | 1.6 | 2.4 |
| Current factor / wind factor | 1.0 / 1.0 | 0.8 / 0.6 |

These numbers were checked in an independent simulation: expert 81 s without dangers, 83 s with; never lifting 140 s; always holding 128 s with 74 crashes; going straight misses the pier by over 80 m. Keep them unless a test range below fails.

**The flight must feel like this** (check each in a recorded bot run and by playing it in the browser):
- From rest, the board leaves the water 0.3 to 0.5 s after pressing.
- A press of 0.25 s at 0.5 m raises the peak by 5 to 20 cm. No press ever feels ignored: tilt, hum and spray react within 2 frames.
- Hovering at 0.55 m needs a tap rhythm of roughly 1 to 2 presses per second.
- Full left to full right turn takes 0.3 s to start and never spins.

## 6. Dangers

Events are emitted by the simulation and consumed by view, sound and HUD.

### 6.1 Gulls
- A flock starts when `along` passes each flock value. Four dives, 2.2 s apart, the first 1.3 s after the start.
- **Warning 1.3 s before each dive:** a cry, and a dark round shadow on the water under the rider that shrinks from 3.0 m to 0.6 m radius.
- **At the dive moment:** height below 0.30 m → miss, the gull skims over the tray with a disappointed cry. Otherwise it **lands on the tray**: 1 simit gone, it sits. At most 3 sit. A fourth one circles and leaves.
- A sitting gull eats 1 more simit every 2.5 s, and makes the board heavier (lift −0.35 each).
- **Throw a simit** (needs at least 2): costs 1, flies in an arc to the right side. All sitting gulls and the remaining dives of that flock chase it. With 1 simit left: refused, small wobble, no cost.
- **Splash:** height below 0.05 m at least 0.4 s after the last landing → sitting gulls panic and leave, dropping feathers. Costs no simit. The flock's remaining dives still come.
- A gull still sitting at arrival joins the breakfast table.

### 6.2 Ferries and wakes
- Each ferry has two wake crests, at `c` and `c + 30` along the route. Its lane is `c + 15`. First run: c = 620.
- The ferry is 60 m long and 11 m wide. It idles at side −135 until the rider's `along` is `lane − 530`, then accelerates to 9 m/s in 2 s and crosses toward positive side. It is removed at side +230 or when the rider is 120 m past the lane. With these numbers its stern clears the route at least 3 s before a full-speed rider arrives. Test that for both vehicles.
- The crests are real geometry: 0.50 m high, 4 m thick, foam on top, spanning side −120 to +120, growing in during the 2 s after the stern has passed.
- When `along` first passes a crest: height ≥ 0.60 → no loss, boost 1.5 s, "whoosh". 0.10 to 0.60 → 1 simit. Below 0.10 → 2 simit. Each crest counts once.

### 6.3 Fishing lines
- `route.fishingLines` are segments at constant `along`, near Ortaköy. Two red floats, a thin glinting line between them, a rod leading to a small boat or the quay.
- Crossing a segment: caught for 4 s. 4 presses of Space free the rider at once. Holding counts as one press. Each line catches once.
- Between the segments there is always a free gap. A stranger sees the gap 3 s ahead.

### 6.4 Collisions
Buoys radius 2.2 m, boats 4 m, ferry as a capsule (half length 26, radius 6), land polygons. Effect: 3 simit unless immune, speed 3, pushed out to the edge of the obstacle, heading turned 25° away from it, 1.5 s immunity. At land: moved back 6 m and turned up to 40° toward open water. Simit never goes below 0.

### 6.5 Missing the pier
If `along > 1580`, or `along > 1517` with `side > 0`, and not arrived: once per run an extra flock starts, `hint.finish` shows, and the finish arrow pulses.

### 6.6 Wind
Pushes toward (+0.707 x, −0.707 z), so against the current, to the rider's right. Strength × (0.5 + 0.5·sin(0.7·t)). Flags, foam streaks and the rider's shirt show it.

## 7. Difficulty, money, vehicles

`runNumber` = successful arrivals + 1. Failing never makes the game harder.

| | Runs 1-2 | Runs 3-5 | Runs 6+ |
|---|---|---|---|
| Flock starts, along | 180, 980 | 180, 700, 980 | 180, 400, 700, 980 |
| First crests `c` | 620 | 620, 1180 | 620, 900, 1180 |
| Wind, m/s | 0 | 0.5 (run 5: 2.0) | 2.0 |

Current core = `4 + 2 × (min(run, 8) − 1) / 7` m/s. Constant from run 8.

**Payout.** First arrival ever: a deposit of 100, nothing else. Later: 20 per simit plus tea bonus `60 × clamp((140 − time) / 55, 0, 1)`, rounded. A failed run pays 0.

Test values: `payout(false, 9, 84) = 240`, `payout(false, 9, 112.5) = 210`, `payout(false, 9, 140) = 180`, `payout(true, 12, 80) = 100`.

**Shop, in the dock:** jet ski 800. Board colors "Sesame" (free), "Tulip" 150, "Ferry" 150. Hats "None" (free), "Fisherman" 150, "Straw" 150. The hat sits under the tray. Buying twice is impossible. Money never goes below 0.

From run 2 on, more tables stand on the Ortaköy quay: 1 + min(4, arrivals).

## 8. Bots (used by tests, by `?scene=` and by the trailer)

**Steering.** Aim at a target point. Expert: the points (1341, 0), (1386, −8), (1411, −2) in route coordinates in that order, once each is ahead, then `route.turn`, and `route.finish` when closer than 22 m to the turn. Novice: `route.turn`, then `route.finish`. Expert corrects for drift: adds `asin(clamp(k × cross / speed, −0.6, 0.6))`, where `k` is the current speed and `cross` is the part of the current across the wanted heading. Novice does not, and adds a heading error redrawn from N(0, 0.07) about every 1.2 s. Steer = clamp(6 × heading error, −1, 1).

**Height.** Sees height and `vy` with a delay: expert 0.22 s, novice 0.42 s. Predicted = height + 0.35 × vy + N(0, 0.03 expert / 0.11 novice). Holds while predicted < goal ± 0.05 (hysteresis). Goal 0.58. During a dive warning: expert 0.12, novice 0.20 after an extra 0 to 0.65 s. From 30 m before the first crest to 14 m after the second: 0.80 (expert always, novice on even seeds).

**Other.** Throws after a gull has been sitting 0.5 s (expert) or 1.6 s (novice). Frees a line in 1.3 s or 3 s.

`straight` keeps the first heading. `neverLift` never presses. `alwaysLift` always presses.

| Test | Must be |
|---|---|
| Expert, no dangers | Arrives in 75 to 95 s, 0 crashes |
| Straight | Never arrives, more than 60 m from the finish |
| neverLift | At least 125 s |
| alwaysLift | At least 25 s slower than expert, more than 20 crashes |
| Expert jet ski, no dangers | 5 to 15 s faster than the foil |
| Expert, run 1, 20 seeds | Arrives always, average simit at least 11 |
| Novice, run 1, 40 seeds | Arrives in at least 80 %, average simit 3.5 to 8 |
| Expert, run 8, foil and jet ski, 20 seeds | Average simit at least 9 |

If a range fails after two honest attempts, change danger numbers by at most 25 %, note it in `DECISIONS.md` and continue.

## 9. World

Data: `public/data/bosphorus.json` (real coast, hills, bridge, 1,161 buildings, landmark footprints, route). It has been tested in Three.js 0.188 with the recipe below. **Never invent coastline and never edit the file.**

**9.1 Land.** Three parts, all from the polygons in `land`:
1. A flat cap at y = 1.2 (`ShapeGeometry` from (x, −z), rotated −90° around x). Near the water it is the stone quay.
2. A quay wall from y = −2 to 1.2 along every polygon edge, except edges lying on the map bounds. Texture `old_stone_wall_02`.
3. Hills: a 20 m grid. Height = `1.2 + max(0, elevation − 1.2) × 1.25 × smoothstep((shoreDistance − 12) / 70)`, elevation sampled bilinearly. Only cells whose four corners are inside land. Color: `leafy_grass` mixed with darker green by noise.

Compute shore distance once at load on a grid, not per frame. Beyond the map bounds, add two layers of low blue-gray hill silhouettes so the horizon is never empty.

**9.2 Buildings.** `[x, z, width, depth, rotationY, height]`, base 1.5 m below ground. Instanced. Walls use `painted_plaster_wall` tinted per building: 55 % warm white to cream (#EFE7D6, #E8DCC4, #F3EEE2), 20 % ochre and dusty pink (#D9B27C, #D8A48F), 15 % stone gray (#BDB6A8), 10 % red-ochre timber with `brown_planks_05` (#9C4A34), the timber ones only within 40 m of the shore. Windows from one facade atlas drawn on a canvas at load: floors 3.1 m, window spacing 2.6 m, white frames, dark blue-gray glass, some shutters, about 6 % lit warm. Roofs are hipped, `clay_roof_tiles_02`, 0.5 m overhang; buildings over 18 m high get a flat roof with small boxes and antennas.

**9.3 Fill-in houses.** The map has gaps on the hills. Scatter 1,400 extra houses with a fixed seed: on land, 40 to 650 m from the shore, slope under 0.45, at least 14 m from any building, denser on the European side. Footprint 9 to 16 m, height 6 to 16 m, facing the slope. Istanbul's hills look *full*.

**9.4 Trees.** 3,000 instanced, two or three merged shapes: dark slim cypress, umbrella pine, round broadleaf. None on buildings, the quay or the footprints. Dense groves in the park above the Asian palace and on the green slopes. Behind the first rows the houses are packed as in `photo_palace_wide`.

**9.5 Bridge.** From `bridge.deckStart` to `deckEnd`, deck 64 m above the water, 33 m wide, 3 m thick, slightly arched by 2 m. Two portal towers at `bridge.towers`, 165 m high, each with two square legs 32 m apart and three cross beams: top, halfway above the deck, under the deck. Two main cables of 0.8 m, from tower tops down to 70 m at the middle, with thin vertical hangers every 18 m (`photo_bridge` is older and shows slanted ones). Behind the towers the cables run straight to the deck ends without hangers, and the deck rests on pairs of slim round columns every 45 m, as seen behind the mosque in `photo_mosque`. Street lamps every 40 m. Steel light gray #B9C0C4, not black: give the underside some reflected light from the water. On the deck 220 cars, vans and yellow-green buses in 6 lanes standing nearly still, brake lights glowing, creeping 1 m every few seconds.

**9.6 Ortaköy Mosque** on `footprints.ortakoyMosque` (center −1496.3, −248.8). The most important building in the game, so spend the time. Copy `photo_mosque`, which is the view from the water. Pale warm stone #EFE6D2 on a low stone quay. On the right the square prayer hall, about 15 m wide and 22 m high: on each side three very tall arched windows in two tiers with fine pale grids, half-round pilasters between them, a curved gable on top, four corner turrets, and one ribbed light-gray dome on a drum with a gold finial. On the left the lower two-storey entrance wing with rows of arched windows and three flat small domes. Two slim stone minarets, 40 m, stand close together where the wing meets the hall, one ornate balcony each with a gold band, stone tips with gold finials. Scale the whole building × 1.15 for presence.

**9.7 Other landmarks.** Beylerbeyi Palace on its footprint (`photo_palace`): long two-storey marble palace, three slightly projecting parts, rows of arched windows with columns, cornice with a balustrade, white quay wall in front, stone from `marble_01`, plus two small sea pavilions with tent-like roofs (`photo_pavilion`). Esma Sultan: roofless brick shell with three floors of arched window holes.

**9.8 The mansion (yalı)** at `places.yali`, facing `route.start`: 26 m wide, 14 m deep, two floors, red-ochre timber, white window frames, projecting bays on wooden brackets, fine white trim as in `photo_yali`, wide eaves, and a **stone boathouse arch** at water level in the middle, 5 m wide. Wooden dock in front, `oak_wood_planks`. Warm light in four windows.

**9.9 Water.** The most important surface.
- Large plane around the player, following in steps, shader material. Two scrolling normal layers (about 9 m and 2.3 m), a slow swell of 6 cm amplitude used only for looks.
- Color from deep #0B3D47 to teal #1E7078 at grazing view, plus green tint #4FA39B in thin wave tips. Fresnel reflection of the sky map. Sharp sun glitter toward the sun. No plastic look, no visible tiling, no mirror.
- Foam: along the shore, around buoys, boats and ferry, behind the board (two thin trails that widen and fade over 25 m), splash particles.
- **Current bands are readable in a still image.** Inside each band: long pale streaks in `currentDir`, moving at the current's speed, small eddies on the edges, slightly lighter and smoother water. Visible from 60 m away.

**9.10 Obstacles.** Buoys at `route.buoys`, boats at `route.boats` with a seated fisherman and a rod, lines at `route.fishingLines`, all bobbing. Two distant decorative ferries and one tanker beyond 400 m, never near the route.

**9.11 Life.** 40 ambient gulls gliding far away, smoke from the ferry funnel, laundry and flags moving, 25 small people on the Ortaköy quay, a few of them waving when the rider arrives.

**9.12 Points**

| Point | x, z |
|---|---|
| Boathouse exit path (quadratic curve: start, control, end) | (−11.9, 23.9), (−16, −11), (−30, −12) |
| Start heading | direction `route.along` (west) |
| Table | `places.breakfastTable`, ground y 1.2 |
| Mosque center | (−1496.3, −248.8) |

## 10. Characters and props

Everything has a slot in `src/world/slots.ts`: GLB from `public/models/<name>.glb` if present, otherwise a code-built version. Slots: `rider, tray, foil, jetski, gull, ferry, boat, buoy, mosque, yali, table, guest`. After loading a GLB, fit it to the size below, put its origin at the base center, face +z, and check scale and direction in a screenshot. A broken file logs one info line and uses the code version.

**10.1 Rider**, 1.75 m. Seen from behind most of the time, so the silhouette matters: bare feet, rolled sand-colored trousers, loose white shirt that flutters, coral life vest, dark hair, arms out for balance with one hand reaching up to steady the tray. Smooth merged shapes with rounded joints, no visible boxes or gaps. Procedural pose: knees bend with `vy`, body leans into turns up to 22°, crouches when low, arms wave when wobbling, ducks when a gull dives, flails on a crash, raises both arms on arrival. All moves are springs, never snapping.

**10.2 Tray**, 0.72 m, `oak_wood_planks`, on a cloth ring on the head. The exact number of simit is visible: rings of 6, then 4, then 2. Simit as in `photo_simit`: ring 13 cm wide, 3.4 cm thick, two strands twisted around each other, toasted brown #9A5527 densely covered with sesame, pale crust #EBC98F showing in the twist grooves. Build the twist as real geometry once and instance it. The tray tilts with delayed spring physics. When a simit is lost, that ring flies off and tumbles into the water.

**10.3 Foil board**, 1.7 m, off-white deck with a rounded nose, slim mast 0.9 m, wing and tail wing visible under water when low. The mast cuts a thin spray line.

**10.4 Gull**, 1.3 m wingspan, slightly larger head and expressive eyes. White body, gray wings with black tips, yellow beak with a red spot, yellow legs. Moves: glide, flap, dive with folded wings, land with braking flaps, sit and eat with head bobs, look proud, panic, take off. Three sitting gulls push each other.

**10.5 Ferry**, 60 m: dark lower hull with a thin red waterline, white upper hull, two decks with window rows, wheelhouse, open rear deck with passengers, one yellow funnel without any emblem, a red flag at the stern, white bow wave.

**10.6 Table and guests.** Long table 5 × 1.2 m, white cloth, 12 small tulip tea glasses with steam, olives, cheese, tomatoes, a copper double teapot, empty bread plates. The long side faces camera G. Twelve guests: six on the far side, two at each end, two on the near side at the outer corners, half turned, so all faces are visible. Different ages, hair, clothes, simple generic faces with big readable eyebrows and mouths.

| Simit | Mood |
|---|---|
| 12 | Cheering, arms up, glasses raised, napkins in the air |
| 8 to 11 | Happy, eating, nodding |
| 4 to 7 | Breaking simit in half, polite smiles |
| 1 to 3 | Everyone silently leans in and stares at the one plate |
| 0 | Twelve deadpan faces looking at the camera, one slow tea stir |

A gull that arrived on the tray sits on the table with a small napkin and eats like a guest.

## 11. Cameras

Vertical field of view in degrees. Position and target as (x, y, z).

| Name | Position | Target | FOV |
|---|---|---|---|
| Chase | 5.2 m behind, 2.7 m high over the water (+0.35 × height) | 12 m ahead, 2.2 m high | 60, up to 68 at full speed |
| A opening dock | (−31, 2.6, −9) | (−4, 5.5, 38) | 50 |
| B opening bridge | (−30, 9 → 14, −12) | (−820, 70, −90) | 16 → 12 |
| C opening exit | (−14.5, 2.4, 14) | the rider | 60 |
| D hero | rider at along 650, camera 4.4 m behind, 3.2 m to the left, y 1.5 | 14 m ahead, y 3.6 | 58 |
| E cover | (−1547, 1.7, −203), rider at (−1541, −209.5) | (−1500, 12, −243) | 50 |
| G table | (−1577, 2.9, −269.5), slow 0.3 m drift | (−1484, 17 → 9, −251) | 55 |
| H turn | (−1470, 2.8, −160) | (−1510, 8, −215) | 60 |

Chase: position follows with a 0.18 s spring, heading with 0.25 s, roll up to 4° into turns, shake at most 3 cm on crashes. Never below 1.2 m over the water, never inside a building or the ferry. In portrait windows raise the FOV so the rider stays between 12 and 20 % of the screen height. With reduced motion: no roll, no shake, fixed 60.

## 12. Light and color

- `public/sky/morning.webp`: background, equirectangular, sRGB. `public/sky/morning.hdr`: environment light. **No rotation needed.** The sun is already at direction **(0.844, 0.222, 0.488)**, behind the rider's left shoulder, so the landmarks ahead are sunlit and the breakfast table is backlit.
- Directional sun #FFD9A8 at strength about 3.2 from that direction. One shadow map, 2048, covering 90 m around the player, snapped to texels. Hemisphere fill #BFD8E6 / #8C7A5E at 0.5, so backlit fronts (mansion, mosque from the table) stay readable, never black.
- ACES filmic, exposure about 0.65, sRGB output. Fog color #D3DBE0 with a slight warm shift toward the sun, density about 0.00028, a little thicker near the water, so distant hills separate into layers.
- Bloom only on glitter, brake lights and gold tips, very light. No lens dirt, no film grain, no chromatic aberration, no vignette over 10 %.
- Forbidden: neon, purple gradients, plastic shine, untextured boxes near the camera, empty horizon, black silhouettes where detail is expected.

## 13. Sound

Everything is made with Web Audio at run time. One master limiter. No downloads. If Voyager music is ready, use it instead of the built-in music, same ducking.

| Sound | How |
|---|---|
| Foil hum | Two detuned triangle waves 95 to 190 Hz by speed + band-passed noise. Quieter and purer in the flight band |
| Water | Filtered noise, louder when low, hiss of spray under 0.1 m |
| Wind | Low-passed noise by speed |
| Gull cry | 3 to 5 falling sawtooth chirps 1400 → 800 Hz with a band-pass, panned to the gull |
| Gull eating | Short soft pecks, a tiny satisfied note |
| Ferry horn | 110 + 138 Hz, 1.6 s, slow attack, echo |
| Car horns | Short two-tone beeps, far, low-passed |
| Splash, crash | Noise burst with falling low-pass |
| Simit lost / thrown / counted | Soft pop / whoosh / rising notes of the scale below |
| Tea spoon | Two bright decaying sines around 3 kHz |

**Music.** Original, D Hicaz scale (D E♭ F♯ G A B♭ C), 9/8 grouped 2+2+2+3, eighth note = 0.17 s. Plucked string (Karplus-Strong) for the melody, soft bass on the group starts (D2, A1), hand drum: low hit on eighth 0, high hits on 2, 4, 6, soft one on 8. Pairs are [MIDI note, eighths]:

```
[69,2][70,1][69,1][67,2][66,3] | [67,2][66,1][63,1][62,2][62,3] | [62,2][66,2][67,1][69,1][70,3] | [69,2][67,1][66,1][67,2][69,3]
[74,2][72,1][70,1][69,2][70,3] | [72,1][70,1][69,2][67,2][66,3] | [67,1][69,1][67,1][66,1][63,2][66,3] | [63,1][66,1][63,2][62,5]
```

Layers: bass and drum from the start, melody from the first take-off, second voice a third below after the bridge, everything plus claps at arrival with 12 simit. Duck by 6 dB under gull warnings. Default volume 70 %, M mutes and is remembered.

## 14. Interface

**Look.** Like a good ferry timetable: calm, sharp, confident. Font: Bricolage Grotesque from `public/fonts/` for everything, numbers tabular. Colors: deep water #10262B, ferry white #F6F1E4, sesame #E2A545, tea #B3401E, sea #8CC7BD. Text straight on the scene with a soft dark shadow. Panels only on result, dock and pause: solid deep water at 88 %, radius 6 px, no blur effects, no gradients, no emoji, no pill-shaped badges.

**HUD** (nothing else during the ride):
- Top left: 12 small simit rings. Lost ones become outlines. The last 3 pulse once.
- Top right: a tea glass whose steam and color fade from 0 to 140 s, with the time below. Under it the money.
- Finish: a small arrow at the top center pointing to the pier, with meters.
- Touch only: the throw button and the pause button.

**Result card**, lower left, never over the table: mood line, `9 / 12 simit`, time, money earned as one line, buttons **Again** (focused), **Share**, **Dock**.

The arrow "→" is not in the font: draw it as a small line icon in the same weight.

**Texts** are final in `docs/copy.json`, English and Turkish. Copy it to `src/i18n/copy.json`. Do not write new texts, except in tests and docs. Minimum text size 15 px, 13 px on phones. Contrast at least 4.5:1. Visible focus rings. Every button works with the keyboard.

**Share.** A 1200 × 630 image drawn on a canvas: current table view, name, share line, address. Use the system share sheet if files are supported, otherwise download the image and copy the text, with a short confirmation.

## 15. Saving

`localStorage` key `bosphorus-breakfast-v1`: `{ arrivals, money, owned[], vehicle, board, hat, hintsSeen[], bestSimit, bestTime, lang, muted, quality, reducedMotion }`. Validate on load: wrong types fall back per field, money clamped to 0 to 999,999. If storage is blocked, keep it in memory. "Reset progress" in the pause menu asks once inside the game.

## 16. Performance

| | High | Balanced | Smooth |
|---|---|---|---|
| Pixel ratio, max | 2 | 1.5 | 1 |
| Shadows | 2048 | 1024 | off, blob shadow |
| Trees / fill-in houses | 3000 / 1400 | 2000 / 1000 | 900 / 500 |
| Water normals, reflections | 2 layers, sky | 2 layers, sky | 1 layer, sky color |
| Bloom | yes | no | no |

Start at Balanced on touch devices and High elsewhere. Measure the frame time for 2 s during the title, step down if the 90th percentile is over 19 ms, and once more during the first ride. Never step up during a ride.

Budgets on High at 1920 × 1080: at most 250 draw calls, 900,000 triangles, 220 MB GPU textures and buffers, download at most 25 MB, first play within 10 s on 20 Mbit. Targets: 60 fps on a normal laptop, 30 fps on a mid-range phone in Smooth. No per-frame allocation in the main loop. 10 restarts must not grow `renderer.info.memory`.

## 17. Test scenes

`?scene=` one of: `title, open1, open2, open3, start, hero, gulls, band, wake, bridge, lines, turn, cover, table12, table9, table5, table2, table0, dock, share, trailer`. Each opens a frozen or bot-driven moment with a fixed seed and sets `window.__READY__ = true` when it can be photographed. `&hud=0` hides the HUD. `&lang=tr` forces the language. Unknown names open the title.

`window.__GAME_DEBUG__`: `getState()`, `loadScene(name)`, `runBot(kind, options)`, `stats()` with draw calls, triangles, geometries, textures, renderer name and 90th percentile frame time.

## 18. Interfaces and file ownership

```ts
// src/sim/types.ts
type VehicleId = 'foil' | 'jetski';
type BotKind = 'expert' | 'novice' | 'straight' | 'neverLift' | 'alwaysLift';
type Status = 'riding' | 'arrived' | 'failed';
interface SimInput { steer: number; lift: boolean; liftPressed: boolean; throwPressed: boolean }
interface SimOptions { seed: number; runNumber: number; vehicle: VehicleId; hazards: boolean }
interface SimState { time: number; x: number; z: number; heading: number; yawRate: number; speed: number; height: number; vy: number;
  along: number; side: number; status: Status; simit: number; gullsOnTray: number; caught: number; immune: number; stall: number; boost: number;
  crashes: number; ferries: { lane: number; side: number; active: boolean }[]; dives: { at: number; flock: number; done: boolean }[] }
type SimEvent =
  | { type: 'gullWarn' | 'gullMiss' | 'gullLand' | 'gullEat' | 'gullsScared' | 'throw' | 'throwRefused' }
  | { type: 'wake'; cost: 0 | 1 | 2 } | { type: 'lineCaught' | 'lineFree' }
  | { type: 'collision'; with: 'buoy' | 'boat' | 'ferry' | 'land' } | { type: 'crash' | 'arrive' | 'fail' };
interface RunResult { status: Status | 'timeout'; time: number; simit: number; crashes: number; closestToFinish: number }

// src/sim/sim.ts
function createSim(o: SimOptions, map: MapData): SimState;
function stepSim(s: SimState, i: SimInput, dt: number): SimEvent[];
// src/sim/bots.ts
function createBot(kind: BotKind, o: SimOptions, map: MapData): (s: SimState) => SimInput;
function runBot(kind: BotKind, o: SimOptions, map: MapData): RunResult;   // gives up after 260 s
// src/sim/economy.ts
function payout(firstArrival: boolean, simit: number, time: number): number;
// src/world/route.ts
function toWorld(map: MapData, along: number, side: number): { x: number; z: number };
function toRoute(map: MapData, x: number, z: number): { along: number; side: number };
function currentSpeed(map: MapData, along: number, core: number): number;
```

Fixed points for tests: `toWorld(420, 0) = (−447.83, −54.65)`, `toWorld(1335, 10) = (−1359.11, −137.61)`, both within 0.05. `currentSpeed` with core 4: 1.0 at 200, 4.0 at 420, 3.12 ± 0.01 at 382.5, 0.4 at 40.

| Work stream | Files it owns |
|---|---|
| Core | `src/main.ts`, `src/core/`, `src/sim/`, `src/config.ts`, `tests/` |
| World | `src/world/`, water and sky shaders |
| Characters | `src/view/` (rider, tray, gulls, ferry, boats, table, guests, cameras, particles) |
| Interface and sound | `src/ui/`, `src/i18n/`, `src/audio/` |

`src/config.ts` holds every tunable number. Only Core edits it; other streams keep visual constants in their own folder.
