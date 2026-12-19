# Luna's Dog Park — Design Notes (from Luna)

## 2026-12-19 — Food + water ✅ BUILT
Luna: "I want to be able to drink water and eat food." Shipped f37c9de (bowls in park; drink = speed splash, eat = +1 heart, refill ~20s).

## 2026-12-19 — "A big world like World of Warcraft" 🧭 DIRECTION (not built yet)
Luna wants a big world to explore, WoW-style — feel, not a copy (no WoW names/art/places).

**Today:** one fenced park, 2000×1500, 3D view (three.js, pets as billboards). The 8 "parks" (Dog, Sunset, Night, Space, Rainbow, Snow, Lava, Champion) are re-skins of the same map per level.

**Proposed direction:** turn the 8 park themes into 8 real connected zones on one map — walk out a gate from Dog Park into the next area instead of re-skinning. Each zone: its own landmarks, bowls, critters, a friendly NPC with a simple quest ("find 3 lost bones"). Big world map + current minimap. Later: towns/hub, a mount (skateboard/bike?), day/night.

**Scope questions (need Mr. Garcia/Luna):**
1. Keep the current chase/level loop, or switch to free roaming + quests? (Big world fits roaming better.)
2. How big? Start with 3 connected zones (Dog Park → Forest → Beach?) before all 8.
3. Which places does Luna want? (Let her name/draw them — best source of zone ideas.)
4. Save progress between sessions? (Big world needs save; currently only high score/stickers in localStorage.)
5. Device: iPad/phone vs laptop — sets the performance budget.

**Technical considerations:**
- Single 61KB index.html + g3d.js won't scale; split into zone data files + chunk loading (only render nearby zone).
- Phone GPUs: need fog/draw-distance culling, low-poly assets, shadow limits.
- Movement/camera tuned for a small fenced box — needs zone transitions, collision with terrain, maybe hills.
- Pets/cats/owner AI is park-scoped; needs per-zone spawns.

**Content considerations:**
- Art is the bottleneck: each zone needs ground textures, props, critters. Options: low-poly free asset packs, AI-generated textures (Higgsfield/gpt-image-2), or Tripo 3D models (have Pro plan).
- Kid-safe: no combat-to-death; "chase/tag/collect/help" quests.

**Effort guess:** 3-zone connected world = 1 solid build session; full 8-zone world with quests + saves = multiple sessions.
