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

## 2026-12-19 (evening) — DC-1 big world + DC-2 animal play-fights ✅ BUILT
- **No more owner chasing you.** Removed the human chaser + "dodge the owner".
- **Tap/click an animal (or press F/Tab) to fight it.** Your pet runs over and auto-bonks; BARK = big hit (1.5s cooldown). Target frame + HP bars.
- Animals: raccoon, grumpy duck (Park) · skunk, snake, fox (Woods) · crab, seagull (Beach) · penguin, fox, wolf (Hills). Tougher per place + level. Neutral until you pick a fight (WoW-style); they leash home.
- Kid-safe: beaten animals get dizzy 😵‍💫 and run home / "want to be friends". No blood, no death.
- **Losing:** pet has a health bar; animals hit back. Health 0 → lose a heart. Food bowl = full heal (+1 heart), water = +35 health, slow regen when safe. Hearts 0 = "Nap time".
- **Boss round (every 10 levels):** Big Bear 🐻 fight instead of "survive 60s".
- **Big world:** map is 3200×2400 (2.6× bigger) with 4 connected places — Dog Park, Whispering Woods, Sunny Beach (sea + palms), Frosty Hills (snow, ice pond, Christmas tree). Fences between them with gates + signposts; minimap shows all 4. Levels now change the sky (sunset/night/space…). New stickers: first win, 10 wins, visit all 4 places.
- Power-ups retargeted: Stun/Freeze hit animals, Warp escapes, Ghost drops aggro.
- Open for Luna: more places (8 total), quests from friendly NPCs, saving progress, mounts.

## 2026-12-19 (night) — "The Animal World" update ✅ BUILT (Luna's list, via Mr. Garcia voice)
- **Name:** The Animal World (title screen + tab title). Saves (stickers/high score) kept.
- **Harder leveling:** star goals ~2.5× (Lv2 = 200⭐, was 80).
- **Harder fights:** animals +35% health, +30% hit, attack faster, scale faster per level/place; chase you farther; 50% chance nearby animals join a fight ("pack"). Big Bear 680 HP. Slower out-of-combat regen unchanged.
- **Fight people:** click/tap a person to play-fight (Jogger, Hot-Dog Chef, Hiker, Ninja, Surfer, Lifeguard, Snowboarder, Explorer, Firefighter) — each has a name; when beaten they laugh "Good doggy/kitty!" and toss a bone. Walkers replaced. Sticker 🤝.
- **Space = JUMP** (E/B = bark; JUMP button on phones). In the air you dodge hits and cat swats; landing on enemies = stomp.
- **Intense fight music + mood:** calm tune when exploring → fast drums/bass/stabs when anything is fighting you → deeper/faster for the boss. Dark-red pulsing edges + dimmer lights in fights, "⚔️ FIGHT!" / "Phew… safe again".
- **Powers stay:** found powers are kept forever (saved on device, survive Play Again/refresh); using one starts a recharge instead of using it up. 8 slots, keys 1–8.
- **Trainer:** a coach in every place (Rosa, Ben, Mia, Leo, Zara, Max) — says Dog Trainer or Cat Trainer for your pet. Walk up: heals you, spend bones on Strength / Toughness / Speed / Big Bark (5 ranks, saved forever). Sticker 🎓.
- **Bigger:** 6 places on a 3×2 map (4800×2400) — added **Wild Jungle** (monkey, parrot, tiger, gorilla) and **Lava Mountain** (lava lizard, scorpion, rhino, baby dragon, lava pool, volcano). More squirrels/items/cats.
