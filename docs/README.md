# node-stream

Space strategy game: server and browser client. Design documents: `game-rules.md`, `game-design.md`, `game-ui.md`.

## Setup

```
npm install
npm run check
```

`npm run check` runs the type check and the no-comments check.

## Game setup file

`npm run start-server`, `npm run start-client` and `npm run build-client` read the game setup file `gameSetup.json` at the repo root. `--setup <path>` selects another file. Under `npm run`, a relative path is resolved from the repo root. Point the server and the client at the same file:

```
npm run start-server -- --setup setups/fast-small-map.json
npm run start-client -- --setup setups/fast-small-map.json
```

Each command reads the file once when it starts. After editing the file, restart the server and the client.

The file is the starting state of the lobby: the AI players in `players` are already in the lobby and `config` is the lobby config. The host can still add and remove AI players and edit every parameter in the lobby. These edits are not written back to the file.

Fields (every field is optional; a missing field uses its default; an unknown field is an error):

| Field                | Default            | Meaning |
| -------------------- | ------------------ | ------- |
| `server.port`        | 8080               | Port of the game server, an integer from 1 to 65535. `start-server -- --port <n>` overrides it. The client connects to `ws://127.0.0.1:<server.port>`. The server always binds to 127.0.0.1. |
| `gameSpeed`          | 1                  | Real-time speed multiplier, a finite number greater than 0. Fixed for the life of the server. See below. |
| `players`            | `[]` (no AI)       | List of AI player entries, added to the lobby in file order with IDs 1, 2, 3 and so on. The human host joins in the client and gets the next ID. |
| `players[].kind`     | required           | Player kind. Only `"ai"` today. |
| `players[].strategy` | required           | AI strategy name. Only `"weakestInRange"` today. |
| `players[].count`    | 1                  | Number of AI players with this strategy, an integer of at least 1. |
| `config`             | all defaults       | Game parameters with the names, defaults and limits from `game-rules.md` Section 3 and 3.1. Any subset can be given. Without `seed`, the server picks a random seed and prints it. |

The number of AI players must not exceed `config.maxPlayers`. The host needs a free seat to join, so keep `maxPlayers` above the AI count.

### gameSpeed

At `gameSpeed` N the server runs one tick every `tickLengthMs ÷ N` milliseconds of real time. With the defaults, `gameSpeed` 2 runs a tick every 50 ms and a 300 s match takes 150 s. The simulated time stays `tick × tickLengthMs`, so a match with the same seed, config and AI players gives the same result at every speed (commands from human players land on other ticks when the speed changes). `gameSpeed` is not a game parameter: it is not part of `config`, not shown in the lobby and cannot change during a match. The client receives it in `matchStarted` and `snapshot`. The start countdown (`startCountdownSeconds`) stays in real seconds.

The highest useful speed depends on the server step time. The server catches up at most 5 ticks per loop cycle; when it falls further behind, the F1 overlay shows cap hits and the match runs slower than requested. The server budget % in the overlay is the step time divided by the real tick interval `tickLengthMs ÷ gameSpeed`.

### Example

The default `gameSetup.json` (4 AI players, every parameter at its default, random seed):

```
{
  "server": {
    "port": 8080
  },
  "gameSpeed": 1,
  "players": [
    { "kind": "ai", "strategy": "weakestInRange", "count": 4 }
  ],
  "config": {
    "maxPlayers": 20,
    "matchDurationSeconds": 300,
    "startCountdownSeconds": 5,
    "dominationPercent": 30,
    "planetDistribution": [10, 10, 10],
    "minPlanetDistance": 200,
    "minReachablePlanets": 0,
    "mapScale": 1,
    "maxHopDistance": 400,
    "initialShipSpeed": 200,
    "speedDecayPercent": 10,
    "hopDelayTicks": 0,
    "tickLengthMs": 100,
    "productionIntervalTicks": 10,
    "shipsPerProduction": 1,
    "planetPointsMin": 1,
    "planetPointsMax": 50,
    "attackDamagePerShip": 1,
    "reinforcementPerShip": 1,
    "capturePoints": 1,
    "unitToPixel": 10
  }
}
```

Scenario files in `setups/`:

| File                             | Content |
| -------------------------------- | ------- |
| `performance-default-map.json`   | 19 AI players, seed 1, `dominationPercent` 100, `startCountdownSeconds` 1, `matchDurationSeconds` 90, `planetDistribution` 10,10,10 (step 4 of Measure performance). |
| `performance-8000-planets.json`  | 19 AI players, seed 1, `dominationPercent` 100, `startCountdownSeconds` 1, `matchDurationSeconds` 150, `planetDistribution` 20,20,20 (8,000 planets). |
| `fast-small-map.json`            | 4 AI players, seed 1, `planetDistribution` 5,5,5 (125 planets), `gameSpeed` 1. |

A broken file stops the server at startup with one line per problem:

```
Setup file /path/to/broken.json is invalid:
  gameSpeed must be a finite number greater than 0
  players[0].strategy: no AI strategy named "nope" (known: weakestInRange)
  config.tickLengthMs must be an integer greater than 0
```

## Start the server

```
npm run start-server
npm run start-server -- --setup setups/performance-default-map.json
npm run start-server -- --port 9000
```

The server reads the setup file (see Game setup file) and opens the lobby on `ws://127.0.0.1:<port>`: `--port <1..65535>`, else `server.port` from the setup, else 8080. It is for local use only: it binds to 127.0.0.1 and has no passwords and no TLS. Ctrl-C stops it.

The lobby starts with the AI players and the config from the setup file. The seed comes from `config.seed` in the setup, or is random. It is printed on the console and sent as `config.seed` in every `lobbyState`. The host can change it, and any other parameter, with `setConfig`. Console output:

```
lobby open on ws://127.0.0.1:8080, seed 1, setup /path/to/node-stream/setups/fast-small-map.json, 4 AI players, game speed 1
match started: 5 players, 125 planets, seed 1
match ended at tick 823: domination, winner player 1; command log: 902 commands
lobby reopened
server stopped
```

One server runs one match at a time. After the match ends, the result stays available to reconnecting players until the host sends `returnToLobby` (Play again in the client). That reopens the lobby with the same players, AI players and parameters.

## Play in the browser

Start the server and the client in two terminals, with the same setup file:

```
npm run start-server
npm run start-client
```

```
npm run start-server -- --setup setups/fast-small-map.json
npm run start-client -- --setup setups/fast-small-map.json
```

The client reads only `server.port` from the setup file and connects to `ws://127.0.0.1:<server.port>`; it prints the address on startup. Config, AI players and `gameSpeed` come from the server. `VITE_SERVER_URL` overrides the address. Use it when the server runs with `--port`:

```
npm run start-server -- --port 9000
VITE_SERVER_URL=ws://127.0.0.1:9000 npm run start-client
```

Browser requirements: Chrome or Chromium 113 or later with WebGPU enabled. The client runs only on WebGPU and has no WebGL fallback. WebGPU needs a secure context, so open the page on `http://127.0.0.1` or `http://localhost`, not on another host name or IP address over plain HTTP. Without WebGPU the client shows an error screen with the reason and does not connect to the server. The status line at the top of the F1 measurement overlay shows the GPU adapter in use.

Open `http://127.0.0.1:5173`, enter a name and join. The first player is the host: the lobby already lists the AI players from the setup file. The host can add or remove AI players, edit the parameters and start the match. Reloading the page reconnects to the same player.

Watch AI players: join, press Start and do not claim a planet. A player who has not claimed cannot be eliminated, so the client keeps receiving every tick and shows the whole match. The host takes one player seat and starts the match by hand.

`npm run build-client` writes a production build to `packages/client/dist/app`. It reads the setup file the same way (`npm run build-client -- --setup <path>`) and puts the server address into the build; `VITE_SERVER_URL` applies at build time too. How to play is in `game-ui.md`, section MVP client.

## Measure performance

F1 shows and hides the measurement overlay with client and server numbers (`game-ui.md`, MVP client items 15 to 17). Nothing is measured while it is hidden. Reference procedure on the Apple M1, comparable with the M6 baseline:

1. Run on mains power. On battery, Chrome's energy saver can cap every page at 30 frames per second.
2. Build the client and serve the production build:

   ```
   npm run build-client
   python3 -m http.server 5173 --bind 127.0.0.1 --directory packages/client/dist/app
   ```

   In a second terminal start the server with the performance setup (port 8080, which the build connects to):

   ```
   npm run start-server -- --setup setups/performance-default-map.json
   ```

3. Open `http://127.0.0.1:5173` in Chrome. Optional: enable `chrome://flags/#enable-webgpu-developer-features` for unrounded GPU times, and write down whether it was on.
4. Join. The lobby already has 19 AI players (1 idle human and 19 AI players, 20 in total) and the config `seed` 1, `dominationPercent` 100, `startCountdownSeconds` 1, `matchDurationSeconds` 90 and `planetDistribution` 10,10,10.
5. Press F1, then Start match. Do not claim a planet.
6. From about 40 s into the match, leave 10 s each with: both switches on, `Planet list` off, `Labels` off, both off. Then turn both switches on again.
7. On the end screen press `Save run (JSON)`.
8. Press Play again, set `planetDistribution` 20,20,20 and `matchDurationSeconds` 150, press Apply changes and Start match (the overlay stays open).
9. From about 60 s into the match, leave 20 s each with: both switches on, `Planet list` off, `Labels` off, both off. Then turn both switches on again.
10. On the end screen press `Save run (JSON)`.
11. Record: the status line at the top of the overlay; whether GPU times show numbers or `not supported`; per switch state on both maps: ships in flight, frames per second, frame ms average and p95, CPU ms average and p95, GPU render and compute ms average and p95; server step ms average, p95 and maximum, budget %, the phase with the largest time, cap hits, kB per second, event-loop utilization and CPU %. Keep both JSON files. Compare with the M6 baseline: 60 frames per second at about 880 ships on the default map; 28 to 35 frames per second at about 14,000 ships on 8,000 planets.

To run only the large map, start the server with `--setup setups/performance-8000-planets.json` and follow steps 3 to 7.

The ship count still rises during the switch cycle, so each state is measured at a different ship count. The JSON fields are described in `game-ui.md`, MVP client item 16.

## Protocol

Connect to `ws://127.0.0.1:<port>` and send one JSON object per message:

1. Send `{ "type": "join", "name": "Alice" }`. The reply is `joined { playerId, token, isHost }`. The first human who joins is the host.
2. Keep the `token`. After a disconnect, open a new connection and send `{ "type": "reconnect", "token": "..." }`. You get `joined` again and then the current state.
3. The host edits the config with `{ "type": "setConfig", "changes": { "matchDurationSeconds": 120 } }`, adds AI players with `{ "type": "addAi", "strategy": "weakestInRange" }`, removes them with `removeAi { playerId }`, and starts with `{ "type": "startMatch" }`. After the match ends, the host sends `{ "type": "returnToLobby" }` to reopen the lobby.
4. During the match, send `claimPlanet { commandId, planetId }`, `createLink { commandId, from, to }` and `removeLink { commandId, from, to }`. Choose your own `commandId` values; rejected commands come back as `commandRejected` with that ID.

Server messages: `joined`, `lobbyState` (on every lobby change), `matchStarted` (full state, countdown and `gameSpeed`), `tick` (one per tick, with events; the last one contains `matchEnded`), `snapshot` (full state and `gameSpeed` after a reconnect), `serverStats` (server measurements, once per second during the match and once after the last tick), `error { code, message, configErrors }`.

Limits: 4 KiB per message (larger messages get `error messageTooLarge`), 64 KiB hard limit (the connection is closed), binary messages are rejected, and the connection is closed after 10 invalid messages. Unknown fields are rejected. Names are 1 to 32 characters.

Message fields and error codes are in `game-design.md` Section 11.

## Testing

`npm run check`, `npm run typecheck`, `npm run check:comments`, `npm run run-match` and `npm run benchmark` are kept for code validation and testing.
