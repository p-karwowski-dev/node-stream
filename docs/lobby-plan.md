# Lobby redesign: implementation plan and status
**Status:** Built in commit `45b9b12` (phase 3 of the client UI redesign), on top of the theme and message stack of phase 1 (`85e6e34`). `npm run check` and `npm run build-client` passed on that commit. No browser smoke run is recorded for it.
**Requirements:** `game-ui.md`, section Lobby. This file records how they are built, what was left out and what is still open.
## Scope
The join screen and the lobby are redesigned with the dark HeroUI v3 theme (`game-ui.md`, MVP client item 20). The behaviour stays the MVP lobby behaviour, plus: a separate join screen with inline errors, a full player list with badges, Add AI with a strategy and a count, all parameters in groups with units and defaults, one Apply for all edits, client-side checks, the grid/random distribution toggle, the seed tools, read-only estimates, a Start button that shows why it is disabled, and a read-only view for players who are not the host. The end screen gets the same card and button styling.
Not built: setup presets, editing `gameSpeed`, kicking or renaming players, chat, passwords, rooms, ready checks, teams and AI difficulty.
## Layout
Each file has one responsibility. Logic without React is in `packages/client/src/state`; React components are in `packages/client/src/ui`.
| Path | Responsibility |
| --- | --- |
| `ui/join/JoinScreen.tsx` | Name field, inline join error, server address |
| `ui/lobby/LobbyScreen.tsx` | Two-column page; owns the draft and sends `setConfig` and `startMatch` |
| `ui/lobby/LobbyHeader.tsx` | Title, connection state and server address |
| `ui/lobby/PlayerList.tsx`, `PlayerRow.tsx` | Players panel, badges, free seats, Remove |
| `ui/lobby/AddAiForm.tsx` | Strategy dropdown, count, Add AI |
| `ui/lobby/LobbyFooter.tsx` | Apply, error summary, Start and its reason, waiting line |
| `ui/lobby/configErrorSummary.ts` | One-line text for a list of config errors |
| `ui/lobby/config/configFields.ts` | Groups, labels and units of the parameters |
| `ui/lobby/config/useConfigDraft.ts` | Draft state, dropped when the lobby config changes |
| `ui/lobby/config/ConfigPanel.tsx`, `ConfigGroup.tsx`, `GroupFields.tsx` | Parameters panel, collapsible groups, fields per group |
| `ui/lobby/config/ConfigField.tsx`, `PlanetDistributionField.tsx`, `SeedField.tsx` | One number field, the grid/random field, the seed field |
| `ui/lobby/config/ConfigSummary.tsx` | The three estimates |
| `ui/lobby/config/EditedMarker.tsx`, `RestoreDefaultButton.tsx`, `numberFieldValue.ts` | Small shared parts of the fields |
| `state/configDraft.ts` | Draft model, changed fields, dirty state, restore default |
| `state/configChecks.ts` | Client-side checks and the map from errors to fields |
| `state/matchEstimates.ts` | Requested planets, domination threshold, match length |
| `state/aiStrategies.ts` | Known AI strategies and the dropdown options |
| `state/lobbySeats.ts` | Free seats |
| `packages/shared/src/types/configDefaults.ts` | Parameter defaults, shared by the server and the client |
## Draft and Apply
1. The lobby config from the last `lobbyState` is the base. Edits go into a draft that holds only the fields the host touched.
2. Every render derives the shown values, the client-side errors, the changed fields and the dirty state from the base and the draft.
3. `Apply changes` sends one `setConfig` with the changed fields only. The server answers with a new `lobbyState`, and a changed config drops the draft. An `invalidConfig` error keeps the draft and shows the server errors on the named fields.
4. `Reset edits` drops the draft. `Restore default` puts the shared default of one field into the draft.
5. `Start match` stays disabled while the draft has edits or errors, so the host never starts a match with edits that were not applied.
## Decisions
1. AI strategies: the client keeps its own list (only `weakestInRange`) and adds the strategies of AI players already in the lobby, because the protocol has no strategy list.
2. Defaults: the parameter defaults moved from the server into the `shared` workspace, so the field hints and Restore default use the server's values without a copy in the client. Server behaviour is unchanged.
3. Join errors: `lobbyFull` and `wrongPhase` that arrive before the player has joined show under the name field and not as a message card, so the player sees each error once.
4. Stale server errors: after an `invalidConfig`, the errors are cleared as soon as the draft has no edits left, so Start is not blocked by a rejection of an edit that was reverted.
5. Match length: shown in simulated time, because `lobbyState` does not carry `gameSpeed`.
## Gaps, not built
These need a protocol change, which the user prefers not to make:
1. No list of AI strategies in the protocol. A field such as `strategies` in `lobbyState` would replace the client list.
2. No `gameSpeed` in `lobbyState`, so the match length estimate cannot show real time.
3. No "ready" state for AI players, so AI rows show no ready text.
## Deviations from the lobby mock
The lobby mock (`docs/mocks/lobby-mock.html`, plain HTML) was a visual reference only and is removed from the repository. It is still in the history at commit `45b9b12`. The build differs from it:
1. Built with HeroUI v3 components instead of plain HTML controls.
2. No brand title or logo, no star background, no avatar initials on player rows.
3. No `Ready` text on AI rows (gap 3).
4. No spinner on the waiting line for players who are not the host.
5. `gameSpeed` is not part of the estimates (gap 2).
## Not verified
1. No browser smoke run of the join screen, the host and non-host lobby, Add AI, Apply, the server error mapping or Play again is recorded for the phase 3 commit.
2. No check of the server startup line after the move of the defaults to `shared` is recorded.
## Mock alignment re-layout
The lobby and match screens were re-laid out to follow `assets/mock Orbital Conquest.png`, which `.kiro/steering/code.md` now lists as a visual reference for layout and style only. The layout is described in `game-ui.md` (Lobby section and MVP client items 18, 21 and 23). Settled decisions:
1. The card grid shows `maxPlayers` cards. The count follows the draft, so an edit of `maxPlayers` changes the grid before Apply.
2. The Players dropdown disables values below the current player count, following rule 10.2.7 of `game-design.md`.
3. The Players and Duration dropdowns in the bottom pill send `setConfig` immediately, without the draft and Apply. Duration offers 3, 5 and 10 minutes, with 3 as the default (`matchDurationSeconds` 180).
4. The estimates are in the Game Options panel and the seed is in the Map panel.
5. The reason why Start Match is disabled shows as a line in the bottom pill.
6. The F1 measurement overlay moved below the match timer at the top right.
7. The selected planet row is shown by a larger gradient that covers more of the row, with no marker or icon.
8. The planet status window of 5 ticks is fixed and not part of the config.
Deviations from the mock, kept on purpose:
1. A `Person` icon replaces avatars, which do not exist yet.
2. `CrownDiamond` replaces the trophy icon, because the icon library has no trophy. Scores show a fixed 0.
3. The volume icon at the top right is a decorative inline SVG of four ascending bars with no behaviour, and the settings icon is removed. The connection state shows as a dot and text under the wordmark.
4. The match timer shows the remaining match time.
5. The Match Complete view is out of scope.
## Mock look pass
The lobby styling was brought closer to the mock without behaviour changes. The look is described in `game-ui.md` (Lobby section, items 3, 4, 5 and 12). Settled decisions:
1. The header has no background band. The wordmark is uppercase and italic with wide letter spacing.
2. The bottom pill is 90% wide with dividers, a vertical glass gradient and a large, less rounded Start Match button with a calm blue gradient, a thin light border and a faint halo.
3. The Players, Duration and AI strategy dropdowns are transparent, with glass popover lists. HeroUI Select needed only class names on `Select`, `Select.Trigger` and `Select.Popover` and CSS in `theme.css` that sets the Select theme variables (`--select-trigger-bg*`, `--field-border*`) and overrides the popover background. No HeroUI component was replaced.
4. Player cards are portrait glass cards. The Add AI card uses the same glass style with a large plus icon, and the whole card brightens slightly while the pointer is over the plus or its text. The small round remove button is replaced by a milky layer over the AI card (host view only) with a large red `PersonXmark` icon and `Remove player`.
5. The card grid sits low in the free area, close above the bottom pill, and scrolls when many cards wrap.
6. The Map panel has a single group, so it shows its fields without a collapsible header. The Game Options panel keeps its collapsible groups.
