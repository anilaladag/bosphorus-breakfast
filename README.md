# Bosphorus Breakfast

[![A tray of simit passes Ortaköy Mosque](public/cover.jpg)](https://bosphorus-breakfast.anilaladag.chatgpt.site/)

[Play in English or Turkish](https://bosphorus-breakfast.anilaladag.chatgpt.site/) · [Watch the trailer](media/trailer.mp4) · [Vertical trailer](media/trailer-vertical.mp4)

The bridge is jammed. Twelve people in Ortaköy have poured their tea. You're on the Asian shore with a tray of sesame bread, an electric hydrofoil and a very bad idea.

## Deliver breakfast

Open **How to play** from the title screen or pause menu. See the [keyboard guide](docs/controls/keyboard-en.png) or [touch guide](docs/controls/touch-tr.png). The guide stays open until you close it, start or resume. Press Esc to return to the menu.

Read the story at your own pace. Press Space, tap the screen or use **Next** to advance one scene. Enter, Escape and **Skip** take you straight to the board.

**Ride four courses.** Each delivery changes the gate positions and boat traffic. First Ferry teaches alternating turns. Wide Turn opens with a wide arc. Strong Water runs across the current twice. Tight Turns links tight changes of direction. After four deliveries the courses repeat with stronger currents and more hazards. Losing or restarting keeps the current course. The number under the tea glass shows your speed through the water.

The breakfast party checks in during quiet stretches. At the table, two guests react to the delivery. Their exchange depends on how much breakfast survived and whether a gull came along.

Look for the cat waiting beside the fisherman on the Beylerbeyi jetty. Another has a stool at the breakfast table and its eye on the gull.

**Go for the slalom record.** Follow the gold arrow through twelve pairs of flags. The first gate earns 100 points. Each consecutive gate adds 50 to the next reward, up to 300 points per gate. All twelve in a row earn 3,100. A miss resets the streak and costs no simit. Only the first forward crossing counts. The last gate lines you up with a gap in the fishing lines. Watch for two extra passenger ferries and five crossing motorboats. The arrow switches to the pier after the last gate.

[![A gull dives ahead of a gold slalom gate](docs/slalom/gulls.png)](https://bosphorus-breakfast.anilaladag.chatgpt.site/)

**First trip.** Go up, turn, then ride between the yellow flags. The first ride teaches these actions once per save, even if you skip the story. The gauge beside the rider shows board height in centimetres. On touch screens it stays at the left edge. Hold UP to stay in the green. You can keep it held on every delivery. Let go to go down. Follow the arrow if you drift away. The board turns back at the edge of the course. Only the first gull attack slows down briefly. Later attacks use the hand and the gauge.

Let go before a gull reaches you or wave it away. A wave costs no bread and takes 2.6 seconds to recharge. Watch for the two arms of the V behind the ferry. Go up over both for a boost. Between gates six and seven listen for a sonar ping and steer around the bubbles. Follow the arrow through the fishing lines and turn right at the mosque. Each missing ring changes the reception at the table.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Start or go up | Space, W or ↑ to go up. Space starts the game | Tap to start. Hold UP to go up |
| Go down | Let go | Let go of UP |
| Steer | A / D or ← / → | Hold an arrow for a quick turn or drag on the water for finer steering. On your first ride only, let go to aim toward the next flags. Use a second finger for UP. |
| Shoo gulls | E or F | Tap SCARE above UP |
| Escape fishing line | Tap Space four times | Tap UP four times |
| Pause | P or Escape | Pause button |
| Restart or mute | R or M | Pause menu |

**Visit the dock.** The next table leaves a ₺100 deposit after your first delivery. Follow the gold offer on the receipt or open the dock from the menu after a delivery. Try an outfit, a larger tray or the jet ski on the water before buying it. Starting a ride leaves an unpaid preview behind.

| Dock tab | What you can buy with delivery earnings |
|---|---|
| Vehicles | A ₺800 jet ski reaches 76 km/h instead of 65 and resists the current. Kalkan (₺1,400) holds 76 km/h with half the jet ski’s current drift. Şimşek (₺2,200) reaches 81 km/h for time trials. Tulip and Ferry paint cost ₺150 each. |
| Clothes | Swap the free Moda jacket for the Sailor shirt (₺100) or the Raincoat (₺200). Hats cost ₺150. |
| Gear | A copper tray (₺300) carries 15 simit and a brass tray (₺600) carries 18. Mint and rose wake colours cost ₺150 each. |

The twelve guests share the extras. Each simit delivered after your first trip earns ₺20, plus a hot tea bonus for a fast crossing. Paint, clothes, hats and foam colours are cosmetic. You can switch back to anything you own for free.

If a crossing slows down, the game reduces rendering cost automatically. You can also select Smooth in the pause menu. A manual choice holds for the current session. Switch language from the title or pause menu. Earn lira for deliveries and spend it at the dock. Purchases, records and preferences stay in this browser. The game also runs with storage blocked, but progress then lasts only for the current session.

[![A yellow submarine surfacing between gates](docs/slalom/sub.png)](https://bosphorus-breakfast.anilaladag.chatgpt.site/?scene=sub)

## Inside the game

- Real coastline, hills, bridge and 1,161 buildings from OpenStreetMap. Elevation comes from Mapzen. Building heights, benches and shop details are estimates. The mansion and its breakfast party are fictional.
- Deterministic 120 Hz simulation, balanced by bots. A fixed seed and the same inputs give the same crossing across rendering speeds.
- Three.js draws the miniature waterfront. Reflections, shoreline foliage and traffic share a small rendering budget. The sea trail samples the board's actual turns. A gesture unlocks locally served music and synthesized sound effects.
- [Rendering research](docs/RENDERING.md) · [Decisions](DECISIONS.md) · [Performance](docs/PERFORMANCE.md) · [Visual review](docs/CRITIQUE.md) · [Screenshots](screenshots/)

## Run locally

Use Node.js 22.12 or newer and npm. Development and tests used Node.js 26.

```sh
npm ci
npx playwright install chromium
npm run dev
```

For the production version run the following from the project root. The browser tests start a preview server if needed.

```sh
npm test
npm run build
npm run e2e
npm run preview -- --port 4173
```

With that preview running, open `http://localhost:4173/?scene=hero&lang=tr`. Other useful scene names are `gulls`, `turn`, `cover` and `table12`. In a second terminal, run these checks or render both videos. The exporter uses the bundled FFmpeg binary and the game's offline audio renderer.

```sh
node scripts/capture.mjs screenshots
node scripts/layout.mjs
node scripts/measure.mjs
node scripts/ride-profile.mjs
node scripts/trailer.mjs
node scripts/trailer.mjs --vertical
```

The delivery checks below use browser controls and a clean browser profile. The long steering check holds each direction for 90 seconds of game time, then lets the expert finish. The full ride uses only keyboard or touch input. It reads the game state to steer. Run these checks separately from performance measurements.

```sh
node scripts/hold-course.mjs
node scripts/full-ride.mjs
node scripts/lesson-layout.mjs
```

For the bilingual layout check with live hazard frames, start the development server on port 5173 and run `node scripts/lesson-layout.mjs --clarity`. Only the local test browser receives the frame viewer.

The built site is static. Serve the contents of `dist/` over HTTP or HTTPS. The production game loads its assets from its own origin. WebGL 2 is required.

## Credits

Map data © OpenStreetMap contributors<br>
Elevation: Mapzen Terrain Tiles / AWS Open Data<br>
Clay set with animated characters. Original miniatures, shore textures and music by Voyager. Font: Bricolage Grotesque (OFL).<br>
Made with GPT-6.3 Astra in Codex for the 12 Days of Astra.

[Code license](LICENSE) · [Asset notices](NOTICE.md) · [Build prompt](PROMPTS.md)
