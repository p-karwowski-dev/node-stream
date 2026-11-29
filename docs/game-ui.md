# Space Strategy Game: UI Specification

**Status:** Draft notes only. The full UI specification is still to be written.
**Scope:** Lobby, in-game UI, rendering. Server logic is in `game-design.md`. Rules are in `game-rules.md`.

## MVP scope

The UI layout is based on the mock `mock Orbital Conquest.png`. The mock is used only to help place elements on the screen. It is not a source of requirements, names, numbers or styling.

The MVP covers only the essential functionality that allows end-to-end gameplay. It does not focus on styling. It displays functional boxes only.

The MVP is a human against AI players only. It has a simple UI and runs against a local server. Its purpose is to let a developer test all game mechanics end to end. Spectators and multiple human players are out of scope.

Essential functionality:

1. Lobby.
   - Add and remove AI players.
   - Show connected players.
   - Edit match parameters.
   - Start the game.
2. Main screen.
   - Countdown: shows `countdownSeconds` from `matchStarted` before ticks begin.
   - Left panel: list of planets. No sorting and no styling. Each entry shows the planet name in the colour of its owner (note 7), plus the ship count.
   - Main 3D space: planets and links, with basic colours. Each planet shows its owner (by colour) and its ship count.
   - Ships: drawn as basic instanced points or dots (note 4), positioned by interpolation (note 5b).
   - Claim a planet: the player clicks a rogue planet to claim it as a starting planet (note 5).
   - Links: the player picks a source planet and a target planet within `maxHopDistance` to create a link, and can remove an existing link (note 6).
   - Message bar: a brief message at the top of the screen, for example when `commandRejected` arrives.
3. End screen. Displayed when the game ends. It shows a plain winner line and a Play again button that takes the player back to the lobby. The lobby keeps the previous players, AI players and match parameters.

## Notes collected from the server discussion

1. UI stack: React (lobby and HUD), three.js (3D scene), Electron (desktop shell, later), WebGPU. Decided in M7: the client runs on WebGPU only. There is no WebGL fallback. When WebGPU is not available, the client shows an error screen with the reason (MVP client item 12). The target browsers are Chromium-based (Chrome now, Electron later).
2. The server sends ship departures (ship, source, target, departure time, arrival time), not positions every tick. The client computes ship positions by interpolating along the link.
3. The server owns simulation time (`tick × tickLengthMs`). The client needs the server's current tick to place ships correctly.
4. Measured peak ships in flight (M4 benchmark, seed 1, 20 AI players, `game-design.md` Section 2): about 1,600 on the default map (1,000 planets), 6,100 on a 15x15x15 grid and 15,500 on a 20x20x20 grid (8,000 planets). Ships need instanced rendering (or points), not one object per ship.
5. Starting planet selection happens during the running match (rules Section 10.4). The UI must make rogue planets easy to find and claim quickly. A claim is confirmed when a `planetChanged` event shows the player as owner, or rejected with `commandRejected`.
   5a. After `startMatch` the server sends `matchStarted` with `countdownSeconds` (default 5). The UI displays the countdown. Ticks begin when it ends.
   5b. The client clock is driven by `tick` messages, not by wall-clock time, so fast mode speeds the animation up. Ship position = interpolation between `departureTime` and `arrivalTime` at the current match time.
6. Link creation and removal are the only in-game player actions (`game-rules.md`, Section 10). The UI needs a way to pick a source planet and a target planet within `maxHopDistance`.
7. Planet colours: green glow for own planets, red glow for enemy planets, one neutral colour for rogue and neutral planets. Spectators see the same colours.
8. The lobby needs: create match, edit parameters, add and remove AI players, show connected players, host starts the match.

## MVP client

The MVP client is in `packages/client`. How to start it is in `docs/README.md`.

1. Stack: Vite, React for the lobby and HUD, three.js `WebGPURenderer` (from `three/webgpu`, shader code in TSL from `three/tsl`) for the 3D scene. At startup the client requests its own adapter (`powerPreference: "high-performance"`) and device (with every adapter feature) and passes the device to `WebGPURenderer`, so three.js never requests an adapter itself. After `renderer.init()` the client checks that three.js selected its WebGPU backend. One renderer is created at startup (`scene/gpuRenderer.ts`) and reused for every match. No WebGL renderer exists in the client.
2. Folders: `protocol` (WebSocket and JSON), `state` (client state, a pure reducer for server messages, planet and clock helpers), `session` (connection plus state plus player actions) and `metrics` (measurement windows, statistics, run recording and export) have no React, three.js or DOM code apart from the global `WebSocket`. The Electron shell reuses them. `ui` is React, `scene` is three.js, `browser` holds the server URL, token storage, the WebGPU startup checks, the F1 key listener, the browser version and the file download.
3. Claim: click a rogue planet in the 3D view or in the planet list. The claim is confirmed when the planet turns green. When the claim is confirmed, the claimed planet becomes the selected link source.
4. Links: click one of your planets to select it as the link source. It is drawn larger and marked in the list. Then click a planet within `maxHopDistance`, or a button in the In range list of the selection panel, to create a link. Creating a link deselects the source. Clicking another of your planets out of range selects it instead. Each link of the source is listed with a Remove button. Clear, clicking the source again, or a click on empty space in the 3D view deselects it. A click is a press and release that moves the pointer by at most 5 pixels, so dragging the camera does not deselect.
5. Planet names are `Planet <id>`. The number shown per planet, in the list and in the 3D view, is its current points. In the 3D view the number sits on the planet centre. A label is hidden when the centre of another planet lies between the camera and the labelled planet, closer to the line of sight than the planet radius. Labels of planets that only partly overlap stay visible. The protocol carries no per-planet ship count after the start, and with `hopDelayTicks` 0 ships never wait on a planet between ticks.
6. Colours: own green, enemy red, rogue and neutral grey. Links take the colour of their source planet. Ships are green or red square dots.
7. Clock: match time is the last tick times `tickLengthMs`, plus the real time since that tick message multiplied by `gameSpeed` (from `matchStarted` or `snapshot`), capped at one tick. The compute shader (item 14) places ships at this match time every frame. The countdown uses local time from the arrival of `matchStarted`, because no ticks arrive during it.
8. The message bar at the top shows `commandRejected` for the player's own commands (client command IDs start at 1,000,000,000, so AI rejections are not shown), server errors and local hints for 5 seconds.
9. Reconnect: the reconnect token is kept in `sessionStorage`, so a page reload rejoins as the same player. A second tab joins as a new player. A lost connection shows a Reconnect button.
10. End screen: Play again sends `returnToLobby`. Only the host may send it. The lobby keeps players, AI players and parameters, including the seed.
11. Rendering performance, measured with 20 players (1 idle human and 19 AI, seed 1, `dominationPercent` 100), Chrome 158 on an Apple M1 GPU, production build.
    - M6 baseline (three.js WebGL renderer, before M7): the default map stays at 60 frames per second at its peak of about 900 ships in flight. The 20x20x20 map (8,000 planets) runs at 28 to 35 frames per second at about 14,000 ships in flight, and at 6 to 10 in the Vite dev build. The cost on the large map is React re-rendering the 8,000-entry planet list and CSS2D placing 8,000 labels each frame, not the ships.
    - M7, preliminary: measured through Playwright (headed Chrome) on battery power, where Chrome's energy saver caps every page at 30 frames per second. The frame rates below are that cap, not the renderer limit, and must be confirmed by the user on mains power with the procedure in `README.md`, section Measure performance. Stage 1 placed ships on the CPU every frame; stage 2 (shipped) places them in a compute shader.

      | Map, switch state | Ships in flight | FPS (stage 1 / 2) | CPU ms per frame avg (stage 1 / 2) | GPU render ms avg (stage 2) | GPU compute ms avg (stage 2) |
      | --- | ---: | --- | --- | ---: | ---: |
      | Default, both on, whole match | peak about 950 | 30.0 / 30.0 | 4.99 / 5.54 | 1.04 | 0.008 |
      | 20x20x20, both on | 3,900 to 5,800 | 23.4 / 23.3 | 19.14 / 19.04 | 4.41 | 0.062 |
      | 20x20x20, Planet list off | 6,200 to 10,400 | 29.0 / 28.8 | 19.95 / 19.56 | 5.45 | 0.073 |
      | 20x20x20, Labels off | 10,500 to 12,800 | 30.0 / 30.0 | 3.78 / 3.16 | 4.17 | 0.038 |
      | 20x20x20, both off | 11,800 to 14,900 | 30.0 / 30.0 | 5.75 / 4.83 | 4.74 | 0.074 |

      The ship count rises while the switch states are cycled, so each state was measured at a different ship count. The labels are the largest client cost: about 19 ms of CPU time per frame on 8,000 planets, against 3 to 6 ms without them. The compute pass takes less than 0.1 ms on average. Reducing the list and label cost (list virtualization, label culling) is a post-MVP task.
12. Error screen: a full-screen box with the title `WebGPU is not available in this browser`, the reason, and the line `This client runs only on WebGPU. Use Chrome or Chromium 113 or later with WebGPU enabled.` Reasons: `navigator.gpu is missing` (no WebGPU in the browser, WebGPU disabled, or the page is not a secure context), `navigator.gpu.requestAdapter()` failed or returned no adapter, `GPUAdapter.requestDevice()` failed, `WebGPURenderer.init()` failed, or three.js selected a backend other than WebGPU. In all these cases the client opens no WebSocket. When the device is lost during play, the same screen shows the title `The WebGPU device was lost` and the reason from the browser. Software adapters such as SwiftShader are accepted, because they are real WebGPU.
13. Status line: one line at the bottom of the screen, `Backend: WebGPU | vendor <vendor> | architecture <architecture> | device <device> | description <description>`, from `GPUAdapter.info`. Empty values show `not reported` (Chrome reports no device or description). A software adapter adds `| software adapter`. Example on an Apple M1: `Backend: WebGPU | vendor apple | architecture metal-3 | device not reported | description not reported`.
14. Ships on the GPU: each ship in flight is one record in GPU storage buffers: start (source position and departure time), end (target position and arrival time) and colour, written once when the ship departs. Every frame a TSL compute shader computes each position from the match time (item 7) with the M6 rule: progress = (match time − departure) ÷ (arrival − departure), clamped to 0..1, or 1 when the duration is 0. The ships are drawn as one instanced sprite that reads these positions. On each tick the CPU touches only ships that arrived or departed: arrived ships leave through a min-heap on arrival time, their slots are filled from the end of the buffer, new departures are appended, and one range per buffer is uploaded. Capacity starts at 16,384 ships and doubles when needed, up to `maxStorageBufferBindingSize ÷ 16` (8,388,608 ships on the tested adapters). Ships beyond the capacity are not drawn; the overlay shows both numbers.
15. Measurement overlay: F1 shows and hides a panel at the top right on every screen. It is hidden at start. While it is hidden, the client measures nothing: no frame samples, no GPU timestamps, and incoming `serverStats` messages are dropped.
    - Client section, from the last 1-second window: ships in flight, ship buffer capacity, frames per second, and average, p95 and maximum of frame time (interval between frames), CPU time (the render callback: scene update, compute dispatch, render encoding, labels), GPU render pass time and GPU compute pass time. React re-rendering of the planet list happens when tick messages arrive, outside the render callback, so it shows in frame time and frames per second, not in CPU time.
    - Server section, from the last `serverStats` message (`game-design.md` Section 10.6): ticks in the window, step time, share of the tick budget, time of each tick phase 0 to 6, serialize and send time, bytes per tick, data sent per second and recipients, process CPU, event-loop utilization, loop lag (cycles, cap hits, largest backlog) and heap used and total.
    - Switches: `Planet list` (off unmounts the list and shows `Planet list hidden (F1 overlay)`) and `Labels` (off hides the label layer and skips label rendering). Both are on by default. Every client sample records both states, so a run shows the cost with and without them.
    - The panel shows the number of recorded client and server samples and the hint `F1 hides this overlay; nothing is measured while it is hidden`.
16. Run export: `Save run (JSON)` in the overlay downloads the recorded run (disabled while nothing is recorded). A run is one world: a new match or a reconnect snapshot starts a new run. File name: `node-stream-run-seed<seed>-<planets>-planets-<time>.json`, with `:` and `.` in the ISO time replaced by `-`. Fields: `format` (`node-stream-run`), `version` (1), `recordedAt`, `backend` (`WebGPU`), `adapter` (vendor, architecture, device, description, `isFallbackAdapter`, `timestampQuery`), `browser` (`userAgent` and the full version list, or `null`), `config`, `seed`, `planets`, `players`, `client` (one sample per 1-second window: `endedAt`, `windowMs`, `matchTick`, `frames`, `fps`, `frameMs`, `cpuMs`, `gpuRenderMs`, `gpuComputeMs`, `shipsInFlight`, `shipCapacity`, `planetListVisible`, `labelsVisible`) and `server` (every `serverStats` message without `type`, plus `receivedAt`). Statistics are average, p95 and maximum; p95 uses the nearest rank (`ceil(0.95 × n)`-th smallest value). Times are `performance.now()` milliseconds; `matchTick` and `tick` align client and server samples.
17. GPU timestamps: GPU pass times need the WebGPU feature `timestamp-query`. Without it the overlay shows `not supported (no timestamp-query)`. Chrome rounds timestamps to steps of 65.536 µs, so short passes read 0 or 0.066 ms and only averages over many frames are meaningful. The flag `chrome://flags/#enable-webgpu-developer-features` is expected to remove the rounding (not verified yet). Timestamp writes are turned on only while the overlay is visible.
18. Camera: orbit controls with zoom speed 2. The start view looks at the centre of the planets' bounding sphere from 2.2 sphere radii away. Zoom out stops at the distance where the whole bounding sphere, plus a 10% margin, fits the narrower of the vertical and horizontal field of view, and never closer than the start distance. The limit is recalculated when the view is resized.
