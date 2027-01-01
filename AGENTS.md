# Bosphorus Breakfast: working rules

We build one finished, small, beautiful 3D browser game for the "12 Days of Astra" challenge and publish it today. `SPEC.md` says what the game is. `BUILD.md` says in which order and how to prove it works. `docs/copy.json` has all texts. `refs/` holds private geographic reference material.

## The person is away
- **Never ask a question. Never wait for an answer.** No plan approval, no "should I", no choices offered.
- Open point → choose the simplest option that fits SPEC section 1, write one line in `DECISIONS.md`, continue.
- Something is blocked → try twice in different ways, then use the backup named in `BUILD.md`, note it, continue.
- Everything the person approved in advance is in their start message. Anything public or paid beyond that list: do not do it, note it for the final report.
- A finished checkpoint is not the end of the work. Go straight to the next one, with no summary in between. After an interruption, read `.logs/progress.md` and continue from the last finished checkpoint.
- Final report first line: the public address, or the one exact click that is missing.

## How we work
1. Read `SPEC.md` and `BUILD.md` completely and look at every image in `refs/` before writing code.
2. Follow the checkpoints in order. Run `date` at each one and write the time in `.logs/progress.md`.
3. Logic first with tests: write the test, see it fail, make it pass. Visual work: build, take a screenshot, **look at it**, fix, repeat.
4. Something is done when a passing test or a screenshot you inspected proves it, not when its code exists.
5. Never weaken, skip or delete a test to get past it. If a target seems impossible, write the measured numbers in `DECISIONS.md`.
6. There is always a playable build. Never leave a checkpoint with a broken game.
7. Stay inside the specification. No extra mechanics, modes, menus or texts.
8. Commit once per checkpoint (the `.git` folder is protected, so each commit passes through the reviewer). Tag it `cp-N`.

## Working in parallel
After checkpoint 1 the interfaces in SPEC section 18 are frozen. If you can run sub-agents, give each work stream in that section to one agent with only its own files. One agent integrates. If you cannot, do the streams one after another in the order World, Characters, Interface and sound.

## Technical rules
- Exact versions: `three@0.188.0`, `@types/three@0.188.0`, `vite@8.4.6`, `typescript@7.1.2`, `vitest@5.1.2`, `@types/node@26.6.12` (add `node` and `vite/client` to `types`), `@playwright/test@1.66.1`. If one does not install, take the nearest working version and note it. This set was tested together: type check, build and tests pass.
- `src/sim/` never imports Three.js, DOM or audio, and never uses `Math.random()` or the clock.
- Fixed step 1/120 s with an accumulator. One frame counts for at most 0.05 s.
- No requests to other origins at run time. No external fonts, scripts, images or sounds.
- Zero console errors and zero WebGL warnings. Dispose what you replace. Reuse objects between runs.
- `base: './'` so the game runs in any folder.
- No real brands, logos, or real people.
- `public/data/bosphorus.json` and `public/fonts/` are finished inputs. Do not edit or replace them.
- `refs/` is for looking only. Never ship those pictures, never commit them, never feed the photos to a generator whose output ships.

## Art direction

Use the daylight miniature direction in DECISIONS.md. Keep the sky blue and the simit lying flat on their tray. The HUD gives the exact count. Keep shop and bench placement faithful to contemporary Istanbul. Sky, textures, lighting, cameras and models may change. Preserve the logo, the humor, the guests and their deadpan faces. Keep both local miniature sets self-contained. Preserve the animated faces when fitting accessories. Judge the hero first, then bring every other view into the same visual language. Preserve the real endpoints. Test each of the four gate and traffic layouts with both vehicles. Keep Ortaköy densely built and the palace gardens wooded. Publish only after the redesign clearly improves the four baseline frames.

## Seeing the game
- Use Playwright with Chromium, plus the app's built-in browser for hands-on play. If Chromium cannot start inside the sandbox, request to run it outside. This is approved.
- Try for real graphics: `--enable-gpu` with `--use-angle=metal` on macOS or `--use-angle=d3d11` on Windows. Read the renderer name. **If it says SwiftShader, llvmpipe or software, frame rates mean nothing**: report draw calls and triangles instead, and measure the frame rate in the built-in browser.
- Take screenshots only after `window.__READY__ === true`.

## Privacy
Before anything becomes public, search files and commits for names, e-mail addresses, home folder paths, keys and tokens. Commits use a no-reply address: with GitHub signed in, `<id>+<login>@users.noreply.github.com`, otherwise `builder@example.invalid`. Set it with local `git config` before the first commit.

## Delivery rules

Keep both hands free and the tray balanced on the head. Shooing a gull must always preserve the bread count. Keep the ferry wake geometry and height guidance aligned with the moving crest test. Check the submarine clearance with both vehicles when changing speed or gate placement.
