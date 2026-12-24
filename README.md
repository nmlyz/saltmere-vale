# saltmere-vale

[![status](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/nmlyz/saltmere-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/nmlyz/saltmere-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Saltmere Vale is a complete open-world courier adventure that runs offline in a desktop browser. Cross a hand-built vale of harbor, forest, snow, desert and crystal spire on foot or by sail-driven wind-cart, follow the gold route through seven quests, talk to the people of eleven landmarks, gather tide crystals and suncoins, open treasure chests, and drive off the briar sprites at Castle Veyr — through a full day-and-night cycle with changing weather and generated music.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 — WASD to move, Shift to sprint, E to talk and board a wind-cart, mouse to aim, click to swing, M for the full map, H for help. The game itself is plain static files under `game/` with no build step and no network requests; any static file server works too.

## What's inside

- A 3600×2600 world with six biomes, a river, roads between every landmark, and route-finding that draws the suggested path on the ground, the minimap and the full map
- Eleven named landmarks, ten villagers with dialogue, deer, foxes and birds
- Seven linked quests, collectibles, chests, sword combat, hearts and stamina
- Wind-carts with sail physics, dust, and a camera that pulls back at speed
- Day, dusk and night with a rotating lighthouse beam, rain, breeze and cloud shadows
- A generated folk tune and sound effects, all synthesized with WebAudio

---

<sub>More at [make.fun](https://make.fun/?ref=23ae7fx0&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)</sub>
