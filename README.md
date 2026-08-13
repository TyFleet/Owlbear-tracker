# Owlbear Rodeo Turn Tracker

A React + TypeScript Owlbear Rodeo extension that syncs a shared turn/initiative
tracker to everyone in the room via scene metadata.

## What's here

- `public/manifest.json` — the extension's entry point (action popover only —
  tools are registered in code, not the manifest).
- `public/icon.svg` — placeholder icon, swap for your own.
- `src/types.ts` — the `Combatant` / `TurnTrackerState` shape stored in scene
  metadata.
- `src/useTurnTrackerState.ts` — the sync layer. Reads/writes
  `OBR.scene.metadata` under a namespaced key and subscribes to
  `OBR.scene.onMetadataChange` so every connected client stays in sync.
- `src/App.tsx` — the UI: add selected tokens as combatants, set initiative,
  step through turns/rounds, remove combatants. GM-only controls are gated on
  `OBR.player.getRole()`.
- `src/style.css` — theme-aware styling for the popover.

## Local development

```bash
npm install
npm run dev
```

Add the extension in Owlbear Rodeo with `http://localhost:5173/manifest.json`.

## Building for real hosting

```bash
npm run build
```

Host `dist/` anywhere with HTTPS, then point your manifest URL there.

## How the sync works

Scene metadata is a shared object every extension writes its own namespaced
key into (`com.example.turn-tracker/state` here). Any client that calls
`OBR.scene.setMetadata()` triggers `onMetadataChange` on every other
connected client — that's the entire realtime mechanism, no server of your
own required. `useTurnTrackerState` wraps that in a small hook so `App.tsx`
just calls `updateState(prev => ...)` like normal React state.

## Where to go next

- Highlight the active combatant's actual token on the map (via
  `OBR.scene.items.updateItems`) so it's visible outside the popover.
- Add HP tracking and status/condition tags to each combatant.
- Consider a player-visible vs. GM-only view if you don't want HP numbers
  shown to everyone.

## Docs

Full reference: https://docs.owlbear.rodeo/extensions/
