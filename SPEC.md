# Bosphorus Breakfast: complete specification

Everything is decided here. If something is still open, choose the simplest option that fits section 1, write one line in `DECISIONS.md`, and continue. Never ask.

**Contents:** 1 Idea · 2 Final decisions · 3 Flow · 4 Controls · 5 Ride simulation · 6 Dangers · 7 Difficulty, money, vehicles · 8 Bots · 9 World · 10 Characters and props · 11 Cameras · 12 Light and color · 13 Sound · 14 Interface · 15 Saving · 16 Performance · 17 Test scenes · 18 Interfaces and file ownership

---

## 1. Idea

> **Asia to Europe. 90 seconds. 12 simit. How many will make it?**

Breakfast is ready in Ortaköy, on the European side of Istanbul. The tea is brewed and 12 people are waiting. You have the simit (sesame bread rings), stacked on a tray on your head. The bridge is jammed. So you ride an electric hydrofoil board from Beylerbeyi across the real Bosphorus.

**Hold Space to go up, let go to go down.** The board levels off safely and slows near the water. Gulls land on the tray and eat. The current pushes you away from the pier. A ferry leaves a wake you must jump.

**One rule:** the simit are life and money. The first tray holds 12. At 0 the run ends. Nothing else ends a run.

**Feeling:** funny, warm, fast, beautiful. A stranger understands it in 10 seconds without reading. The comedy comes from gulls behaving like rude breakfast guests and from the twelve faces at the table.

**The three frames that must look stunning** (private references establish geography only):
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
| Models | Two local GLB sets for the waterfront, vehicles, tableware and accessories. Preserve the animated rider, gull and guest rigs. |

## 3. Flow

`boot → title → opening → ride → result → (again: ride | dock → ride)`

- **boot.** Loads in the background behind a plain deep-teal screen with the name and a thin progress line. Playable in 10 s on 20 Mbit. If WebGL2 is missing, show `error.webgl` with no crash.
- **title.** The live scene, camera slowly orbiting the cover position. Name, tagline, "Press SPACE or tap to start". Small: language, sound, credits. First input starts audio.
- **How to play.** Show an optional illustrated guide under Start and beside the pause heading. Use the current language and input device. Use the same lift, steering, flags, gull and fishing instructions as the ride. Open it without advancing the game. Closing returns focus to the menu button. Start and Continue use the usual opening and countdown.
- **opening.** Show the phone call, then the bridge jam, then the boathouse with the gate instructions. Wait on each view until the player presses Space, taps or uses Next. Keep ambient movement and sounds. Launch into the chase camera on the third advance. Enter, Escape and Skip bypass the entire opening. Retries go straight into play.
- **ride.** Section 5 and 6. HUD visible. Pause with Esc, or automatically when the tab is hidden or the window loses focus. Resuming shows a 3-2-1 count of 0.5 s each.
- **result.** On arrival the camera cuts to the table (camera G) in 0.6 s. The simit fly from the tray to the table one by one, 0.12 s apart, with a rising note each. Guests react by mood (section 10.6). Then the result card. On failure: 0.8 s of the empty tray and gulls flying off, then the same table with mood 0.
- **Again** (R, Space or Enter) starts a new run in under 1.5 s from the click to moving. No scene rebuild: reset state and reuse objects.
- **dock.** Camera A with the vehicle in front of the boathouse. Three shop tabs pair vehicles with paint, outfits with hats, and trays with wake colours. Players can preview vehicles, trays and outfits before buying. Ride starts with the equipped items. Returning players can also reach the dock from the title.

**Breakfast messages.** The table stays quiet on the tutorial ride. Later rides get at most one short message below the score on a quiet stretch. Hints and hazards take priority. The messages change on alternate deliveries. At the result, two guests take turns reacting to the remaining bread or to the uninvited gull. Their speech bubbles follow the speakers. Never delay replay, the dock or sharing. Keep the clean photograph free of overlays.

**Hints.** Save the tutorial when the first ride begins. Teach lift, steering, a first gate and how to balance for speed. On the first gull attack, explain how to scare the gull or let go to go down. Remember this separately if the first ride ended early. Later gull attacks use the gauge and the hand. Warn twice per hazard type, always for land, the pier and wrong turns. A snagged line shows the remaining taps until free. Show one message at a time, ahead of any speed advice. Keep the guide available from the title and pause menus.

## 4. Controls

| Action | Keyboard | Touch (landscape) |
|---|---|---|
| Go up / go down | Hold / let go of **Space** (also W, Up, left mouse button) | Hold / let go of **UP** (compact face, 96 px minimum hit area) |
| Steer | A, D or Left, Right | Hold a left or right button, slide between the arrows or drag on either half of the water. Leaving the arrow pad releases that turn. Full turn at 90 px. Only on the first ride, turn gently toward the next flags on release. |
| Shoo gulls | E or F | SCARE above UP, only during an attack or with a gull on the tray |
| Again / pause / sound | R / Esc or P / M | Buttons at the top, at least 48 px |

No brake, no camera control. `event.repeat` is ignored. Blur and hidden tabs release all inputs. Cancelling a pointer releases only that finger. Reconcile missed releases with the remaining native touches. `preventDefault` on Space, arrows and touch moves over the canvas. Gamepad is not needed.

## 5. Ride simulation

Fixed step `dt = 1/120`. Deterministic. Lives in `src/sim/`, no Three.js, no DOM. Rendering interpolates between the last two states.

**Route coordinates.** `along` = meters from `route.start` in the direction `route.along`. `side` = meters in the direction `route.left` (positive = rider's left = south). World = start + along·`route.along` + side·`route.left`.

**One step, in this order:**
1. Read input. Bots use the same input object.
2. Timers: immunity, stall, caught, boost.
3. **Height.** `lift = up − 0.35 × gullsOnTray`. `a = (held and no stall ? lift : −down) − damping × vy`. Integrate `vy`, then `height`. At `height ≤ 0`: height 0, `vy = max(0, vy)`.
4. **Ceiling.** Stop upward motion at 76 cm in the lesson and the first two assisted deliveries, otherwise at 100 cm. Holding up is safe at any height.
5. **Speed target.** Below 0.10 m: 10. From 0.10 to 0.30 m: linear to full speed. Above: full speed (foil 18). Caught in a line: × 0.35. Boost: + 2. Speed moves to the target with +6 / −9 m/s².
6. **Heading.** `yawRate` moves toward `−steer × 0.9` rad/s at 8 rad/s² (negative steer turns left). Scale manual inputs by 1.12 for keyboard, 0.82 for touch arrows and 0.72 for water drag. Apply gate correction on release only during the first ride. Restarts and subsequent rides use manual steering. Limit heading to ±45° during the introductory lift instruction. Heading integrates `yawRate`.
7. **Position** += forward × speed + current + wind.
8. Dangers (section 6). 9. Arrival: within 25 m of `route.finish` → `arrived`.

**Current** pushes along `route.currentDir`. Strength: 1.0 m/s, or 0.4 when `along < 80` or `along > leg1`. Inside a band add `(core − 1.0) × sqrt(1 − distanceToCenter / halfWidth)`. Core is 4.0 on run 1 (section 7). Multiplied by the vehicle's current factor.

**Leaving the lane.** Track the line between the previous and next flags. The safety margin on each side narrows from 46 to 30 m near a gate. Show a warning 6 m before this limit or after 3 seconds moving away. Turn smoothly back at the limit or before reaching land. A forced turn cannot cost simit on contact with an obstacle.

| Constant | Foil | Jet ski |
|---|---|---|
| Full speed, m/s | 18 | 21 |
| Lift / fall, m/s² | 2.6 / 2.0 | 3.4 / 3.0 |
| Damping, 1/s | 1.6 | 2.4 |
| Current factor / wind factor | 1.0 / 1.0 | 0.8 / 0.6 |

These numbers were checked in an independent simulation: expert 81 s without dangers, 83 s with; never lifting 140 s; always holding 81 s without dangers; going straight misses the pier by over 80 m. Keep them unless a test range below fails.

**The flight must feel like this** (check each in a recorded bot run and by playing it in the browser):
- From rest, the board leaves the water 0.3 to 0.5 s after pressing.
- A press of 0.25 s at 0.5 m raises the peak by 5 to 20 cm. No press ever feels ignored: tilt, hum and spray react within 2 frames.
- Hovering at 0.55 m needs a tap rhythm of roughly 1 to 2 presses per second.
- A full left to full right reversal reaches the opposite turn rate within 0.3 s.

## 6. Dangers

Events are emitted by the simulation and consumed by view, sound and HUD.

**Slalom.** Select the course by completed deliveries modulo four. First Ferry alternates sides, Grand Sweep arcs up to 86 m from centre, Undertow crosses from port to starboard and back, and Knot Rush alternates sharply. Each course in `src/sim/course.ts` places twelve gold gates and its own traffic on the real crossing. All end at the approach to the fishing gap. A failed attempt or a restart keeps the current course. Interpolate lateral position at each forward crossing. A pass within 9 m of centre earns 100 points plus 50 for each preceding consecutive success, limited to 300 per gate. A miss breaks the chain. No second attempt at an already crossed gate. Keep the highest score across rides, independent of simit, cash and delivery time.

**Additional traffic.** Two ferries and five cabin boats move across the route. The board can hit their hulls. Their decorative foam adds no extra crest penalties. The main ferries have high wakes described below.

**Submarine.** A sonar ping and bubbles at 694 m signal one crossing at 770 m between gates six and seven. A yellow submarine rises, crosses toward starboard and dives again. Only the exposed hull can cause a boat collision. Both vehicles must be able to follow the slalom past it without losing a simit.

### 6.1 Gulls
- A flock starts when `along` passes each flock value. Four dives, 1.9 s apart, the first 1.6 s after the start.
- **Warning 1.6 s before each dive:** a cry, and a small high-contrast alert on the approach side of the tray. The gull signals the attack with a bank, glide and wing flare.
- **At the dive moment:** height below 0.30 m → miss, the gull skims over the tray with a disappointed cry. Otherwise it **lands on the tray**: 1 simit gone, it sits. At most 3 sit. A fourth one circles and leaves.
- A sitting gull eats 1 more simit every 2.5 s, and makes the board heavier (lift −0.35 each).
- **Shoo** with E, F or the palm button. The rider waves away perched gulls and the current dive within its warning window. Later dives continue. Every gesture takes 2.6 seconds to recharge. It works even with a single simit and never costs bread.
- **Splash:** height below 0.05 m at least 0.4 s after the last landing → sitting gulls panic and leave, dropping feathers. Costs no simit. The flock's remaining dives still come.
- A gull still sitting at arrival joins the breakfast table.

### 6.2 Ferries and wakes
- The first ferry crosses at 635 m. Its lane is `c + 15`. Two arms start 26 m behind the centre. At a distance d behind this point their positions are lane ± 0.22d. The height gauge, foam and collision test share this geometry.
- The ferry is 60 m long and 11 m wide. It idles at side −135 until the rider's `along` is `lane − 530`, then accelerates to 9 m/s in 2 s and crosses toward positive side. It is removed at side +330 or when the rider is 120 m past the lane. With these numbers its stern clears the route at least 3 s before a full-speed rider arrives. Test that for both vehicles.
- The crests are real geometry: 0.50 m high, 4 m thick, foam on top, trailing from the launch point for up to 310 m. The chase camera rises to show the crossing unless reduced motion is on.
- When `along` first passes a crest: height ≥ 0.60 → no loss, boost 1.5 s, "whoosh". 0.10 to 0.60 → 1 simit. Below 0.10 → 2 simit. Each crest counts once.

### 6.3 Fishing lines
- `route.fishingLines` are segments at constant `along`, near Ortaköy. Two red floats, a thin glinting line between them, a rod leading to a small boat or the quay.
- Crossing a segment: caught for 4 s. 4 presses of Space free the rider at once. Holding counts as one press. Each line catches once.
- Between the segments there is always a free gap. A stranger sees the gap 3 s ahead.

### 6.4 Collisions
Buoys radius 2.2 m, boats 4 m, ferry as a capsule (half length 26, radius 6), land polygons. Effect: 3 simit unless immune, speed 3, pushed out to the edge of the obstacle, heading turned 25° away from it, 1.5 s immunity. At land: moved back 6 m and turned up to 40° toward open water. Simit never goes below 0.

### 6.5 Missing the pier
If `along > 1580`, or `along > 1517` with `side > 0`, and not arrived: once per run an extra flock starts, the finish arrow pulses.

### 6.6 Wind
Pushes toward (+0.707 x, −0.707 z), so against the current, to the rider's right. Strength × (0.5 + 0.5·sin(0.7·t)). Flags, foam streaks and the rider's shirt show it.

## 7. Difficulty, money, vehicles

`runNumber` = successful arrivals + 1. Failing never makes the game harder.

| | Runs 1-2 | Runs 3-5 | Runs 6+ |
|---|---|---|---|
| Flock starts, along | 180, 980 | 180, 700, 980 | 180, 400, 700, 980 |
| Ferry references `c` | 620 | 620, 1180 | 620, 900, 1180 |
| Wind, m/s | 0 | 0.5 (run 5: 2.0) | 2.0 |

Current core = `4 + 2 × (min(run, 8) − 1) / 7` m/s. Constant from run 8.

**Payout.** First arrival ever: a deposit of 100, nothing else. Later: 20 per simit plus tea bonus `60 × clamp((140 − time) / 55, 0, 1)`, rounded. A failed run pays 0.

Test values: `payout(false, 9, 84) = 240`, `payout(false, 9, 112.5) = 210`, `payout(false, 9, 140) = 180`, `payout(true, 12, 80) = 100`.

**Shop, in the dock:** jet ski 800, twin-hull Kalkan 1400 (21 m/s, current 0.4, wind 0.25, damping 2.7), racing Şimşek 2200 (22.5 m/s, jet ski handling, ferry lead 565 m). Board colors "Sesame" (free), "Tulip" 150, "Ferry" 150. Hats "None" (free), "Fisherman" 150, "Straw" 150. The hat sits under the tray. Buying twice is impossible. Money never goes below 0.

The first deposit covers the Sailor shirt (100). Moda is free and the Raincoat costs 200. The default wood tray holds 12. Copper costs 300 and holds 15. Brass costs 600 and holds 18. Delivering more than 12 serves seconds, with the same pay per simit. The default foam wake is free. Mint and rose cost 150 each. A contextual offer on the receipt opens the corresponding preview. Re-equipping is free. Leaving the preview without buying keeps the equipped item.

After each successful delivery, show one more occupied café table on the Ortaköy quay, up to four beside the main table. Each has two seated neighbours, tea glasses and a shared plate. Leave the twelve main faces clear.

## 8. Bots (used by tests, by `?scene=` and by the trailer)

**Steering.** In a live run both expert and novice follow the remaining gates before using the final approach points. Expert: the points (1341, 0), (1386, −8), (1411, −2) in route coordinates in that order, once each is ahead, then `route.turn`, and `route.finish` when closer than 22 m to the turn. Novice: `route.turn`, then `route.finish`. Expert corrects for drift: adds `asin(clamp(k × cross / speed, −0.6, 0.6))`, where `k` is the current speed and `cross` is the part of the current across the wanted heading. Novice does not, and adds a heading error redrawn from N(0, 0.07) about every 1.2 s. Steer = clamp(6 × heading error, −1, 1).

**Height.** Sees height and `vy` with a delay: expert 0.22 s, novice 0.42 s. Predicted = height + 0.35 × vy + N(0, 0.03 expert / 0.11 novice). Holds while predicted < goal ± 0.05 (hysteresis). Goal 0.58. During a dive warning: expert 0.12, novice 0.20 after an extra 0 to 0.65 s on the first dive of each flock. The novice relies on the hand for the rest. Within 30 m before each moving crest the target is 0.80 (expert always, novice on even seeds).

**Other.** Shoos after a gull has been sitting 0.5 s (expert) or 1.6 s (novice). Frees a line in 1.3 s or 3 s.

`straight` keeps the first heading. `neverLift` never presses. `alwaysLift` always presses and never uses the hand.

| Test | Must be |
|---|---|
| Expert, no dangers | Arrives in 75 to 95 s, 0 crashes |
| Straight | Never arrives, more than 60 m from the finish |
| neverLift | At least 125 s |
| alwaysLift | Arrives without dangers in at most 95 s with all simit and zero crashes |
| Expert jet ski, no dangers | 5 to 15 s faster than the foil |
| Expert, run 1, 20 seeds | Arrives always, average simit at least 11 |
| Novice, run 1, 40 seeds | Arrives in at least 80 %, average simit 3.5 to 8 |
| Expert, run 8, foil and jet ski, 20 seeds | Average simit at least 9 |

If a range fails after two honest attempts, change danger numbers by at most 25 %, note it in `DECISIONS.md` and continue.

## 9. World

Follow the supplied coastline, terrain, buildings and route coordinates. Land includes the quay at y = 1.2 and the hill grid. Seat houses on their foundations. Keep the palace gardens wooded. Mix terraces and open courtyards into the denser urban hills of Ortaköy. Keep foliage clear of playable sight lines. Preserve Ortaköy Mosque, Beylerbeyi Palace and its sea pavilions, the mansion and its arch, and the suspension bridge. Traffic should read as a jam from the opening shot. Keep bridge supports free of buildings.

The exit follows a quadratic curve from (−11.9, 23.9) via (−16, −11) to (−30, −12). Put breakfast at places.breakfastTable.

## 10. Characters and props

Keep the young adult rider, recognizable board silhouette and loosely stacked horizontal simit. The tray follows the crown. Both arms move freely to balance or shoo a gull. The top HUD is the exact count. Gulls show intention by diving, grabbing and pecking. The boat wake, current, lines and shadows must read at speed. Show a continuous trail that follows the actual turn. Hair stays inside hats. All twelve guests need clear faces. Give the gull its own place with no face behind it.

| Simit | Mood |
|---|---|
| 12 | Cheering, arms up, glasses raised, napkins in the air |
| 8 to 11 | Happy, eating, nodding |
| 4 to 7 | Breaking simit in half, polite smiles |
| 1 to 3 | Everyone silently leans in and stares at the one plate |
| 0 | Twelve deadpan faces looking at the camera, one slow tea stir |

A gull that arrived on the tray sits on the table with a small napkin and eats like a guest.

## 11. Cameras

Keep the opening dock, traffic closeup and departure, the chase view, hero under the bridge, turn and cover at the mosque, and the table reveal. Recompose freely for the viewport. Preserve full minarets on the title, especially in wide windows. Avoid shake and roll with reduced motion.

## 12. Art direction

Make a stop-motion clay miniature of contemporary Istanbul. Use the pier and shop clusters from OpenStreetMap, with seaward benches and outdoor tables. Keep all shops unbranded. Use the approved direction recorded in DECISIONS.md throughout. Geography is real. Sky, lighting, materials and silhouettes are art-directed as a whole. The logo and all game controls remain recognizable. No sky seam. Use a single color language across land, water, people and effects.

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
| Simit lost / gull shooed / simit counted | Soft pop / whoosh / rising notes of the scale below |
| Tea spoon | Two bright decaying sines around 3 kHz |

**Music.** Modern urban waterfront groove. Use the updated Voyager theme with muted electric guitar, synth, warm bass and a light electronic beat. Provide an original 114 BPM fallback. Preserve the spatial effects, warning ducking, 70% volume and remembered mute.

## 14. Interface

**Look.** Vintage ferry tickets in the same sunlight as the little waterfront. Preserve the simit logo. Use Bricolage Grotesque with tabular figures, deep petrol ink, cream paper, tea red and golden sesame. A two-deck ferry stamp, perforations and narrow striped edges tie the menus together. Selection uses a check and text. Keep the HUD light and clear of the action.

**HUD** (nothing else during the ride):
- Top left: one ring for each of the 12, 15 or 18 simit on the starting tray. Lost ones become outlines. The last 3 pulse once.
- The first lesson waits for lift, turn and a flag crossing before dangers. Skip only skips the story. Existing players see it once. UP levels out on the first two deliveries. Tests can disable this setting.
- On the first gull attack only, slow to 40% for up to three seconds. Give one short instruction with an icon above the rider.
- During play show simit, flags passed, one arrow with distance, time, speed and pause. Keep a height meter beside the rider on desktop and near the left edge on touch screens, with a moving needle, centimetres and directional cues. Show route, money and total points on results. The arrow points to the pier after the last flags.
- Join the yellow flags with pennants. Keep the posts at full height until behind the chase camera. Mark the gap with arrows on the water. A pass gives a flash, points and sound.

**Result card**, lower left, never over the table: mood line, `9 / 12 simit`, time, money earned as one line, buttons **Again** (focused), **Share**, **Dock**.

The arrow "→" is not in the font: draw it as a small line icon in the same weight.

**Texts** are final in `docs/copy.json`, English and Turkish. Copy it to `src/i18n/copy.json`. Do not write new texts, except in tests and docs. Minimum text size 15 px, 13 px on phones. Contrast at least 4.5:1. Visible focus rings. Every button works with the keyboard.

**Share.** A 1200 × 630 image drawn on a canvas: current table view, name, share line, address. Use the system share sheet if files are supported, otherwise download the image and copy the text, with a short confirmation.

## 15. Saving

`localStorage` key `bosphorus-breakfast-v1`: `{ arrivals, money, owned[], vehicle, board, hat, outfit, tray, trail, hintsSeen[], bestSimit, bestTime, bestPoints, lang, muted, quality, reducedMotion }`. Validate on load: wrong types fall back per field, money clamped to 0 to 999,999. If storage is blocked, keep it in memory. "Reset progress" in the pause menu asks once inside the game.

## 16. Performance

| | High | Balanced | Smooth |
|---|---|---|---|
| Pixel ratio, max | 2 | 1.5 | 1 |
| Shadows | 2048 | 1024 | off, blob shadow |
| Trees / fill-in houses | 2070 / 2320 | 1380 / 1700 | 621 / 1070 |
| Sea detail | Full | Full | Reduced |
| Highlights | Full | Simplified | Simplified |

Start at Balanced on touch devices and High elsewhere. Measure every two seconds during the title and every ride. Step down if more than 10% of frames exceed 19 ms in each half of the window. Ignore isolated spikes and pauses. A manual quality selection takes priority for the current session. Never step up during a ride. Limit the backing buffer to 2.40, 1.55 and 0.96 megapixels respectively while keeping the HUD at native resolution. Automatic Balanced on touch caps pixel ratio at 1.25. Under sustained load at Smooth, allow a further 15% drop in each buffer dimension on touch devices.

Budgets on High at 1920 × 1080: at most 250 draw calls, 900,000 triangles, 220 MB GPU textures and buffers, download at most 25 MB, first play within 10 s on 20 Mbit. Targets: 60 fps on a normal laptop, 30 fps on a mid-range phone in Smooth. No per-frame allocation in the main loop. 10 restarts must not grow `renderer.info.memory`.

## 17. Test scenes

`?scene=` one of: `title, open1, open2, open3, start, hero, gulls, band, wake, sub, bridge, lines, turn, cover, table12, table9, table5, table2, table0, dock, share, trailer`. Each opens a frozen or bot-driven moment with a fixed seed and sets `window.__READY__ = true` when it can be photographed. `&hud=0` hides the HUD. `&lang=tr` forces the language. Unknown names open the title.

`window.__GAME_DEBUG__`: `getState()`, `loadScene(name)`, `runBot(kind, options)`, `stats()` with draw calls, triangles, geometries, textures, renderer name and 90th percentile frame time.

## 18. Interfaces and file ownership

```ts
// src/sim/types.ts
type VehicleId = 'foil' | 'jetski' | 'kalkan' | 'simsek';
type BotKind = 'expert' | 'novice' | 'straight' | 'neverLift' | 'alwaysLift';
type Status = 'riding' | 'arrived' | 'failed';
interface SimInput { steer: number; lift: boolean; liftPressed: boolean; shooPressed: boolean }
interface SimOptions { seed: number; runNumber: number; vehicle: VehicleId; hazards: boolean }
interface SimState { time: number; x: number; z: number; heading: number; yawRate: number; speed: number; height: number; vy: number;
  along: number; side: number; status: Status; simit: number; gullsOnTray: number; caught: number; immune: number; stall: number; boost: number;
  crashes: number; ferries: { lane: number; side: number; active: boolean }[]; dives: { at: number; flock: number; done: boolean }[] }
type SimEvent =
  | { type: 'gullWarn' | 'gullMiss' | 'gullLand' | 'gullEat' | 'gullsScared' | 'shoo' | 'surface' }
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
