# Bosphorus Breakfast prompts

## Starting request

The initial instruction follows, with chat markup removed. The local project contains [the game specification](SPEC.md), [the ordered build plan](BUILD.md) and [the working rules](AGENTS.md). Local reference photos and working logs are private.

> Build, test and publish the complete browser game "Bosphorus Breakfast" from this folder in one run, without asking me anything.
>
> Read AGENTS.md, SPEC.md and BUILD.md completely. Look at every image in refs/. Then work through BUILD.md from checkpoint 0 to checkpoint 6 in order.
>
> I am away and cannot answer. Never ask a question, never offer choices, never wait. Decide yourself with SPEC.md, note it in DECISIONS.md and continue.
>
> Keep going in Persistent mode or Goal mode, whichever is active. Finishing a checkpoint is not a reason to stop: start the next one in the same turn, without a summary for me. After any interruption, read .logs/progress.md and continue from the last finished checkpoint. Stop only when everything under "It is finished when" is true, or at minute 150.
>
> I approve all of this in advance:
>
> 1. Installing npm packages, Playwright's Chromium and ffmpeg for this project, running local servers and browsers, also outside the sandbox if needed.
> 2. git init, commits and tags in this folder.
> 3. Creating a website with @Sites, publishing new versions as often as needed, and setting its audience to "Anyone on the internet". The game must be public.
> 4. If GitHub is already signed in: creating one public repository called bosphorus-breakfast, pushing this project to it, and using GitHub Pages as the backup host.
> 5. If Voyager is connected: spending up to 900 of its existing credits in total, at most 60 per job.
> 6. Generating images with the built-in image generation.
>
> Not approved: buying anything, posting on X or anywhere else, submitting the contest form, touching files outside this folder, publishing my name, e-mail address or folder paths.
>
> It is finished when all of this is true:
>
> - A public address opens the game without a login, and a clean browser can play from the opening to the breakfast table.
> - npm test, npm run build and npm run e2e pass.
> - The last critic round has no score under 4 for hero, cover, gulls and table12, and no score under 3 anywhere.
> - It works with keyboard and touch, in English and Turkish.
> - README.md, PROMPTS.md, SUBMISSION.md, NOTICE.md and LIVE_URL.txt exist.
> - The final report is written in Turkish as described in checkpoint 6.
>
> Quality order when time is short: it works, it is fun, it is beautiful, it has everything. Start now.

## Design revisions

The player asked for modern music, a unified art direction, three visual trials and a closer match to the present-day waterfront. They asked to try the third concept, keep the sky blue, lay the simit down, improve the menus, make gull attacks readable and give the rider a younger appearance. The camera, geography, logo, guest personalities, story and core rules had to survive the redesign.

Later requests added twelve slalom gates, more boats, a story that waits for a tap or key, guests at the extra café tables and clearer feedback on height. The player wanted a surprise submarine, widening V-shaped ferry wakes, a fresh interface palette and a rider who balances the tray without holding it. Saving every simit became a design rule for the new hand gesture.

The player asked for a simple tutorial accessible from the menus.

The player suggested short messages from impatient guests during the crossing and comic speech bubbles at breakfast.

The player then asked for a speedometer, more variety on repeat crossings and a less uniformly green city. They asked to use Voyager for the environment.

## Decisions during development

I compared ink, folded paper and clay concepts for the rider and the breakfast table. The clay miniature made the gull's theft and the deadpan guests easiest to read. I built articulated characters, a blue procedural sky, moving reflections, contact shading and ferry-ticket controls. I kept the HUD as the authoritative simit count. The tray shows a loose stack. A short red signal warns of an incoming gull.

I tested wind, input timing and gull spacing with deterministic pilots, reviewed the same scenes on two screens and captured the trailer in 720 fixed frames per orientation. [Project choices](DECISIONS.md), [asset experiments](docs/VOYAGER-ASSETS.md), [rendering research](docs/RENDERING.md) and [review results](docs/CRITIQUE.md) record the details.

## Waterfront and character pass

The player asked us to use the remaining 1,380 existing Voyager credits to improve the surroundings and characters. [Model prompts and production notes](docs/VOYAGER-ASSETS.md) cover the individual jobs. The original 60-credit limit per job still applied.

## Mobile controls

The player asked for smaller controls, dedicated left and right buttons, live speed and height, a single first-ride lesson, a first-gull tip and smoother phone play. They noticed the pennants seemed to fall after a gate.
