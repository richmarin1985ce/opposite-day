# Opposite Day

Wrong way. Right game. Opposite Day is an original top-down, high-detail retro arcade thruway game. Drive a gold car against incoming traffic, dodge sedans, coupes, station wagons, pickups, vans, trucks and buses, and survive as long as possible. This is a standalone browser game, with no server, external art, tracking or network dependencies.

![Actual gameplay from the v0.3 build](preview/gameplay.png)

**Status:** v0.4.0 development pass; simulation tests and standalone build verified. Browser and Android device verification pending. Public source is published at [GitHub](https://github.com/richmarin1985ce/opposite-day). GitHub Pages and [GameHavn](https://gamehavn.com) publication are pending; no verified public playable or prototype URL exists yet.

## Play and controls

Open `dist/index.html` after building. Click Start Engine. You automatically cruise at 68 MPH; accelerate for a higher scoring rate, brake to create time to steer, and avoid collisions. Speed ranges from 18 to 132 MPH. Score increases with distance and speed; each close pass adds 150 points. Each collision reduces car condition. Heavy collisions cause a recoverable spinout; a run ends at zero condition. There is no finite win condition: aim for a new high score. A completed run saves its best score if browser storage is available. Sectors advance every 18 seconds and reduce the traffic spawn interval.

| Input | Controls |
| --- | --- |
| Keyboard | Left/right or A/D steer, up/W gas, down/S/Space brake; P/Escape pause, R restart, Enter start/resume |
| Mouse | Hold/drag on road to steer, hold on-screen gas or brake buttons |
| Touch | Drag on the road or use the left/right, gas and brake controls |
| Standard gamepad | Left stick or D-pad steer, A or right trigger gas, B or left trigger brake, Start starts/pauses/resumes/restarts after a crash |

Sound is opt-in; click Sound Off to enable the synthesized engine. The game pauses when the window loses focus. The controller implementation is present but needs physical-hardware verification.

## Build locally

Tested with Node.js 22.16.0 and npm 10.9.2. Use Node 22 or newer and a recent browser supporting Canvas 2D, JavaScript modules, Pointer Events and requestAnimationFrame. No runtime or development packages are required, and the npm lockfile is committed. The first design proposed TypeScript and Vite; these were not installed because the package registry was unreachable. The actual implementation uses native JavaScript modules and a small Node build script instead.

```sh
npm ci
npm test
npm run dev
# Open http://127.0.0.1:4173 in your browser.
# Stop the server before running a second server on the same port.
npm run build
npm run preview
# Open http://127.0.0.1:4173 again, or open dist/index.html directly.
```

## Source architecture

```text
index.html                   Game shell, HUD, menus and controls
src/game.js                  State, movement, traffic, collisions, scoring
src/render.js                Procedural pixel-art rendering and road scenery
src/main.js                  Input, animation, UI, audio, persistence
src/style.css                Responsive cabinet layout
scripts/build.mjs            Inlines local CSS and ordered JS modules
scripts/serve.mjs            Local static HTTP server
tests/game.test.mjs          Node simulation regression tests
preview/gameplay.png         Real Chromium gameplay capture
.github/workflows/pages.yml  GitHub Pages build and deployment
package-lock.json            Reproducible dependency-free npm lockfile
```

### Rebuild the mechanics

1. Establish a logical 640×640 Canvas. Define the four lane centers, road edges and fixed player Y coordinate in `game.js`. Camera motion is simulated by scrolling the road and incoming vehicles, not by moving the player vertically.
2. Use `createGame()` to initialize speed, distance, score, traffic and mode. Use `startGame()` to reset the run. The four modes are ready, running, paused and crashed.
3. Collect input each animation frame: keyboard, pointer/touch buttons and gamepad axes/buttons. Map road pointer coordinates through the CSS object-fit scale. Convert steering and speed into movement per second; clamp the car inside the road and speed within the limits.
4. Call `step()` with elapsed time, capped at 50 ms to avoid a large jump after a delay. `spawnTraffic()` selects an available lane and picks a vehicle type, color and speed. Incoming vehicles move down the screen according to both their own speed and the player's speed. Difficulty increases through the spawn interval. Remove vehicles after they leave the screen.
5. Compare axis-aligned collision rectangles with modest inset tolerances. Contacts reduce condition once per vehicle; reaching zero changes the mode to crashed; a vehicle passing the player can award a near-miss bonus exactly once. Score is accumulated per second from speed; distance is integrated in miles. Restart replaces the state, not the page.
6. Draw the environment using a cached, seamless 4096-pixel world strip with asphalt grain, cracks, guardrails, foliage and signs. The wider scene adds original service areas, fuel stations, diners, painted exit ramps, and overpasses that fade as the player approaches them. Exit ramps are scenic only; collision and movement remain restricted to the four main lanes. Render sculpted polygon vehicle bodies with layered paint, angled glass, tires, lamps, shadows and cargo details. Steering uses damped lateral velocity and a smoothly changing visual heading; oncoming cars drift subtly within their lanes. Braking brightens tail lights, fast turns leave faint tire dust, and crashes animate sparks and smoke. Incoming vehicles are rotated 180 degrees. Art is generated from source, so no sprite files need importing. Add another vehicle by extending its dimensions/type in `spawnTraffic()` and its rendering branch in `vehicle()`.
7. Render the HUD as real HTML for readability. CSS sizes the canvas to fit desktop and mobile screens. The animation loop uses `requestAnimationFrame()` and redraws the HUD from state. Sound uses a Web Audio oscillator whose frequency follows speed. Browser storage failure is handled without stopping the game.

The production builder concatenates the three known modules in dependency order, removing import/export declarations, and inlines CSS into one HTML file. This intentionally small bundler is project-specific, not a general-purpose JavaScript parser. If adding arbitrary module syntax or dependencies, switch to a real bundler and commit its updated lockfile.

## Deployment

1. Create an empty **public** GitHub repository named `opposite-day` under `richmarin1985ce`. Do not overwrite a different project. Do not initialize a conflicting README if importing the supplied source.
2. From the extracted source directory, initialize or use your existing local Git repository, commit the source and push to the new remote. Keep node_modules, dist and secrets out of source control.

```sh
git init -b main
git add .
git commit -m "Build Opposite Day arcade game"
git remote add origin https://github.com/richmarin1985ce/opposite-day.git
git push -u origin main
```

3. In the repository's Settings → Pages, choose **GitHub Actions** as the source. Run the included Deploy Opposite Day workflow. It installs from the lockfile, runs the eight tests, builds `dist/`, uploads the artifact and deploys it with Pages permissions. If the first automatic run failed before Pages was configured, run it again manually from Actions.
4. The artifact has `index.html` at its root and `.nojekyll`; all CSS, JS and artwork are inline. There are no absolute asset paths, so the repository subdirectory does not need a Vite base setting. The expected URL is `https://richmarin1985ce.github.io/opposite-day/`, but verify the actual deployment output before treating it as live. Open it in a signed-out browser, verify gameplay and reload.
5. Confirm embedding with the production URL in an iframe using `sandbox="allow-scripts allow-same-origin allow-pointer-lock"` and `allow="fullscreen; gamepad"`. The game does not depend on top navigation or a backend. Local srcdoc iframe testing succeeded, but cross-origin HTTPS and fullscreen/gamepad permissions must still be verified on GameHavn itself.
6. Sign into GameHavn yourself and confirm channel `@richmarin` is manageable. Check for an existing prototype with the repository URL. Publish as a standalone prototype (no community idea), using the verified GitHub URL, Pages URL, screenshot and categories Action and Sports. Suggested summary: “Drive against oncoming thruway traffic in a retro arcade challenge. Dodge cars, trucks and buses, and rack up close-call bonuses.” Verify the published listing and play the embedded game. Add actual prototype/channel URLs here after verification and push the update.

## Verification and roadmap

- `npm test`: eight passing tests cover speed bounds, steering bounds, collisions/restart state, near-miss scoring, pause, lane occupancy, gradual steering, bounded traffic drift and seven period traffic variants.
- `npm run build`: passed. The v0.2 generated HTML was injected unchanged into a Chromium page because direct file and localhost navigation were blocked by the execution environment. Desktop acceleration, steering, pause and restart passed with no page errors. Mobile emulation (390×844) started the game and passed horizontal layout checks. Actual collision, restart and sandboxed srcdoc iframe start were also verified for v0.2. The screenshot is from an actual running production build, under 3 MB.
- Manual follow-up: verify mouse drag, sustained mobile multi-touch, physical gamepad, mobile landscape and Safari/Firefox; verify high-score persistence under HTTPS; assess traffic fairness at later sectors; test actual deployed and embedded builds, fullscreen, and open-in-new-tab. Browser automation is not a substitute for physical device testing.
- Roadmap: richer roadside districts and exit ramps, additional vehicle silhouettes, traffic patterns, optional night mode, collision/near-miss sound cues, and accessibility options. No online leaderboard or finite campaign exists yet.

## Credits and license

All visual assets are procedural Canvas art created for this game. Engine audio is synthesized by Web Audio. No third-party art or music is bundled. No license has been selected or granted in this source package; do not assume public source is open-source licensed. The owner can select a license before publication if desired.

References: [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API), [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API), [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame), [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## v0.3 visual pass

Expanded the landscape to 640×640 logical pixels and added seven period-inspired traffic silhouettes. Highway services and bridge locations repeat with the procedural 4096-pixel world strip. The bridge overlay fades near the player to preserve sightlines. Desktop and mobile Chromium start/layout checks, desktop steering/throttle, pause and restart, and eight automated simulation tests passed. Real hardware gamepad testing and live hosting remain unverified.

## v0.4 — arcade condition and traffic pass

- Retains the native Canvas 2D procedural retro highway and seven vehicle classes. No third-party assets or game engine change.
- Condition starts at 100%. Contact damage scales with closing speed and lateral alignment; each contact can damage the player only once. Heavy bumps or a badly worn car may spin for about 0.7–1.5 seconds before normal steering returns. Worn cars have a lower speed ceiling. Restart restores full condition.
- Cosmetic panel scuffs, bent trim, golden star-shaped impact cues, skid marks and a small gray vehicle puff convey mechanical wear without depictions of injury or violent wreckage.
- More pronounced lateral traffic drift removes the previously permanent safe lane-divider position. Later sectors permit smooth lane changes with amber indicator lamps only when the neighboring space is clear. Spawn cap reserves a lane at the entering edge. This is not a proof that every traffic arrangement is navigable; playtesting remains required.
- Close-call bonuses now require a measured close pass, and do not reward contacts. The condition HUD, sound cue, and mobile layout have been updated.
- Verification for this pass: dependency-free Node regression tests, build, and deterministic divider simulations. The archived preview above still shows v0.3. Actual rendering, sustained touch, performance, hardware and Android APK/AAB remain unverified.
