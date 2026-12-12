# TIDECRAFT

An original maritime roguelike deckbuilder built with zero external dependencies and zero network requests. Chart your descent across branching abyssal sea-chart routes, master the shifting **Ebb / Swell / Surge** Tide Cycle, build synergistic card combos, gather brass nautical charms, and slay **Vaelgorth, the Trench Sovereign**.

## Play Locally

```bash
node serve.ts
```

Open `http://127.0.0.1:8080` in desktop Chrome.

### Controls
- **Mouse**: Hover cards to inspect, click or drag cards onto enemies/arena to play, click sea-chart nodes to sail, click **End Turn** when ready.
- **Keyboard**: `1`–`9` select/play cards, `Tab` or `Left`/`Right` switch enemy target, `Enter` confirm play, `E` end turn, `D` view deck, `M` peek map, `Esc` cancel/close.

## Build Dossier

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```
