# Owlbear Rodeo Turn Tracker

An extension that tracks group and individual initiative visible to all parties. Designed with Draw Steel and D&D in mind.

https://github.com/user-attachments/assets/568ee3a5-df02-4515-a1cd-5472a5aab99d

## Install

1. In Owlbear Rodeo open extensions
2. Select add custom extension button
3. Paste link below into the box and click add

https://owlbear-tracker.vercel.app/manifest.json

## Features

- Swap between group initiative and per person initiative
- In group initiative: toggle for monsters going first
- Group naming on creation
- Select tokens and add them to the tracker
- Round based advancement
- Reset the round
- End Combat: Removes all tokens except for players
- Denote tokens as players
- In Group, pick which player's turn it is in that group, cross them out when acted

## How it's built

- `public/manifest.json` — the extension's entry point (action popover only —
  tools are registered in code, not the manifest).
- `public/OwlbearIcon.png` — the extension icon.
- `src/types.ts` — the `Combatant` / `TurnTrackerState` shape stored in scene
  metadata.
- `src/useTurnTrackerState.ts` — the sync layer. Reads/writes
  `OBR.scene.metadata` under a namespaced key and subscribes to
  `OBR.scene.onMetadataChange` so every connected client stays in sync.
- `src/obr/` — everything that talks to the Owlbear SDK outside the sync
  layer: hooks (`useIsGM`, `useObrTheme`) and `tokens.ts`, which turns a
  scene item into a combatant.
- `src/logic/` — pure `(state, ...) => nextState` functions for every action.
  No React or Owlbear imports, so they can be read and tested on their own
  (importing the SDK needs a browser, so keep it out of this folder).
  - `actions.ts` — shared by both modes (add/remove, initiative, acted, end combat).
  - `groups.ts` — creating, removing and assigning monster groups.
  - `individualTurns.ts` / `groupTurns.ts` — next/prev turn rules per mode.
  - `turns.ts` — the one place that picks a mode for turn handling.
- `src/components/` — the UI. `App` picks a view; `GMControls`,
  `IndividualView`, `GroupView` / `GroupSection`, and the shared `CombatantRow`.
  Components change state with `update((s) => someAction(s, ...))`. GM-only
  controls are gated on `OBR.player.getRole()`.
- `src/style.css` — theme-aware styling for the popover.

## Local development

```bash
npm install
npm run dev
```

Add the extension in Owlbear Rodeo with `http://localhost:5173/manifest.json`.

## Tests

```bash
npm test            # run once
npm run test:watch  # re-run on save
```

Tests live next to the code they cover (`src/logic/*.test.ts`) and use
the builders in `src/logic/testFixtures.ts` for test data. CI
(`.github/workflows/ci.yml`) runs the tests and a full build on every
pull request.

## Building for real hosting

```bash
npm run build
```

Deployed on Vercel from main branch

## How the sync works

Scene metadata is a shared object every extension writes its own namespaced
key into (`com.torva.turn-tracker/state` here). Any client that calls
`OBR.scene.setMetadata()` triggers `onMetadataChange` on every other
connected client — that's the entire realtime mechanism, no server of your
own required. `useTurnTrackerState` wraps that in a small hook so `App.tsx`
just calls `updateState(prev => ...)` like normal React state.

## Roadmap

- Highlight the active combatant's actual token on the map (via
  `OBR.scene.items.updateItems`) so it's visible outside the popover.
- Add HP tracking and status/condition tags to each combatant.
- player-visible vs. GM-only view for info that the GM may want private

## Docs

Full reference: https://docs.owlbear.rodeo/extensions/
