# DEAD FREQUENCY - Detailed Game Plan

## 1. Pitch
Top-down twin-stick zombie survival roguelite for web browser. Loot a quarantined city by day, build and upgrade a fortified safehouse at dusk, defend it against horde attacks at night. Survive 7 days, repair the radio transmitter, escape on the final night.

Core fantasy: every daytime risk buys nighttime safety. Every loud shortcut today becomes tonight's problem.

## 2. Design pillars
1. Day risk = night power. Loot choices directly determine defenses.
2. Noise is a resource. Guns solve problems and create bigger ones.
3. The base is a character. Walls, turrets, power, survivors and layout evolve visibly.
4. Readable chaos. Hundreds of zombies, but threats, breaches and priorities stay clear.
5. Short complete runs. Campaign run 45-75 minutes, save between days, endless mode after.

## 3. Run structure
- Day phase (6 min): explore, loot, rescue, fight or sneak.
- Dusk phase (90 sec, skippable): build, repair, craft, assign survivors, scout attack directions.
- Night phase (4-6 min): escalating waves, breaches, special zombies, boss events.
- Dawn: rewards, survivor events, choose 1 of 3 perks, radio story beat.
- Day 7: transmitter repair objective, mega-horde, extraction finale.

Difficulty: Story / Survivor / Nightmare. Daily seeded city. Endless after campaign.

## 4. Open world city
Procedural district, seeded: street grid, alleys, parking lots, subway entrances, rooftops shortcuts.
Locations and loot identity:
- Hospital: medicine, infection treatment, high zombie density indoors.
- Police station: guns, ammo, armor, locked armory event.
- Grocery: food, morale, crafting basics.
- Hardware store: wood, metal, tools, traps.
- Tech store: electronics, turret parts, radio components.
- Gas station: fuel, explosives, fire risk.
- Apartments: survivors, random loot, close-quarters ambushes.
- Subway: fast travel, dark, stalker nests, rare loot.
Risk rings: farther from base = better loot, stronger zombies, longer return trip. Fog of war, minimap unlocks via radio tower. Dynamic events: car alarms, fires, supply drops, survivor distress calls, rival scavengers, power grid failure, rain/fog.

## 5. Player
Twin-stick move/aim, dash with stamina, melee, interact, throwables, flashlight.
Stats: health, stamina, infection, carry weight, noise radius.
Weapons: pistol, SMG, shotgun, rifle, sniper, crossbow (silent), flamethrower, melee bat/axe/katana, grenades, molotovs, noise makers, mines.
Mods: suppressor, extended mag, laser, incendiary rounds, scope.
Infection: bites raise it; stages cause coughing (noise), vision pulses, stamina loss; antibiotics pause it, cure samples reverse it. At 100% you turn: run ends or secret infected ending path.

## 6. Zombies and AI
Senses: sight cone, hearing radius by noise type, smell when player bleeding, horde flocking and separation, pathfinding around walls to weak points/gates.
Types:
- Shambler: basic, dangerous in mass.
- Runner: fast, low health, flanks.
- Screamer: calls horde, priority target, audio cue.
- Spitter: ranged acid, damages defenses and turrets.
- Bloater: explodes, fire/poison cloud, chain reactions.
- Riot: armored front, weak from behind, smashes walls.
- Stalker: fast, avoids light, attacks generators and isolated survivors.
- Brute: mini-boss, charges gates, throws cars/debris.
- Hive Mother (Day 7 boss): spawns waves, weak points, arena phases.
Night director: scouts attack directions at dusk, spawns in pulses, targets weakest defense, adapts to turret placement, never fully unfair: audio/visual warnings before specials.

## 7. Base building
Grid placement around safehouse core (radio transmitter + generator). Build menu with ghost preview, rotate, sell/refund partial, repair mode, upgrade mode.
Defenses: wood wall, scrap wall, concrete wall, gate, sandbags, barricade, spike trap, barbed wire, electric fence, minefield, floodlight, watchtower.
Turrets: machine gun (balanced), shotgun (close), sniper (elite killer), flamethrower (crowd, fuel), shock (stun chain), mortar (late, splash, slow). Each: range arc preview, ammo/fuel/power upkeep, 3 upgrade tiers, targeting modes (closest, strongest, specials first).
Facilities: generator (power cap), workbench (crafting), med bay (heal/infection), radio tower (map, warnings, rescue range), storage (capacity), kitchen (morale/food), beds (survivor cap), solar/battery (backup power).
Power system: generation vs consumption; overload shuts lowest priority systems; fuel burn at night; stalkers target generator; blackout event = flashlight only, turrets offline.
Layout strategy: outer ring, kill corridors, inner fallback ring, protected core. Breach alerts with direction pings.

## 8. Resources and economy
Scrap, wood, metal, electronics, fuel, food, medicine, ammo by type, cure samples.
Sources tied to locations so daily planning matters. Carry weight forces trips or backpack upgrades. Storage cap forces spending. Night rewards: salvage from kills, survivor gifts, perk choice.
Crafting: ammo, bandages, antibiotics, traps, turret parts, weapon mods, explosives, repair kits.

## 9. Survivors
Rescue via radio signals. Each has name, trait, job skill, morale, health/infection.
Jobs: guard (shoots from tower), engineer (auto-repair, build discount), medic (heals, infection control), scavenger (bonus loot), radio operator (warnings, events), cook (morale, stamina buffs).
Events and choices: arguments, illness, secret bite, wanting to leave, romance/rivalry light touches, sacrifice moments. Permadeath for survivors, memorial wall in base.

## 10. Story
Radio broadcasts each dawn/dusk. Military quarantine, cure research, other safehouses going silent. Choices: share supplies, deliver cure samples, answer distress calls, trust a mysterious broadcaster.
Endings: Escape, Cure (deliver enough samples), Last Stand (endless unlock), Infected (secret), Sacrifice (save survivors, stay behind).

## 11. Progression
In-run: perks every dawn (choose 1 of 3), weapon mods, base tiers, survivor roster.
Meta: unlock weapons, turret types, starting loadouts, city districts, cosmetics, difficulty modifiers. Achievements and stats: days survived, kills, rescues, breaches repaired.

## 12. Controls and UX
Desktop: WASD + mouse aim, Shift dash, E interact, R reload, Q throwable, B build menu, Tab map/inventory, Esc pause.
Mobile: left stick move, right stick aim/fire, buttons for dash/interact/build, tap-to-place building with confirm.
Gamepad support. HUD: health/stamina/infection, ammo, day clock, resources, minimap, breach alerts, objective tracker. Accessibility: colorblind threat icons, screen shake slider, flash reduction, aim assist options, subtitles for audio cues.

## 13. Art direction options
A. Gritty painterly: most atmospheric, premium, hardest to keep readable and performant.
B. Clean low-poly isometric: best readability, charming, easiest consistent assets, slightly less horror.
C. Graphic novel ink: striking identity, great silhouettes, UI can match radio/comic style.
D. Detailed pixel art: nostalgic, fast to render many sprites, cozy-horror contrast.
Recommendation: A for mood with B-level readability rules, or D if we want fastest polished build with huge hordes.

Asset plan: original procedural/vector-drawn sprites and tiles in code (no copyrighted assets), layered character parts for zombie/survivor variety, modular building facades, decals for blood/damage, dynamic lighting, rain/fog particles, muzzle flashes, tracers, shell casings, damage states on walls/turrets.

## 14. Audio
Procedural WebAudio: gunshots by weapon, turret fire, zombie groans by type, screamer cue, breach alarm, rain, generator hum, radio static and voice-like blips, dynamic music layers (day exploration, dusk tension, night combat, dawn relief). Mute/volume controls. No external audio files needed for v1.

## 15. Tech plan
Single self-contained web game (HTML/CSS/JS, Canvas 2D or WebGL) so it runs anywhere and can be exported as one file.
Systems: fixed-timestep game loop, entity-component style data, spatial hashing for collisions, object pooling for bullets/particles/zombies, flow-field pathfinding for hordes, seeded RNG, localStorage saves/settings/high scores, responsive scaling, touch + gamepad input.
Performance targets: 60fps desktop, 30fps+ mobile, 300+ active zombies, quality settings (particles, lighting, zombie cap).

## 16. Build phases
Phase 1 playable core: city block, player twin-stick, 3 zombie types, day/night cycle, loot, walls/gates, 2 turrets, night waves, win/lose.
Phase 2 full loop: procedural locations, resources/crafting, build menu upgrades, power, survivors/jobs, perks, infection, specials.
Phase 3 campaign: 7-day structure, story radio beats, choices, boss, endings, endless/daily modes, meta unlocks.
Phase 4 polish: art pass per chosen style, audio, particles/lighting, mobile controls, accessibility, balance, QA (automated smoke tests + playtest checklist).

## 17. Risks and mitigations
Scope creep: lock v1 feature list above; extra ideas go to post-launch list.
Performance: spatial hash, pooling, caps, quality settings from day one.
Readability: threat colors/icons, breach pings, limited palette per style.
Balance: night director budget system, playtest each day tier, difficulty modes.
Mobile building UX: big tap targets, ghost preview, confirm/cancel, auto-snap.

## 18. Decisions
1. Art style: A, gritty painterly (Matt chose Dec 23, 2026), with Style B readability rules.
2. Campaign length: 7 days.
3. Tone: gritty horror, readable arcade combat.
4. Controls: desktop and mobile both supported.

## 19. V2 direction from Matt (Dec 23, 2026)
Make it feel like an actual full video game, not a surface-layer shooter: story campaign with chapters, quest journal, named NPC dialogue and choices, trader, radio missions, lore notes, rescue/fetch/clear/defend quests, consequences and endings. True open-world looter by day with districts, enterable POIs, doors, searchable containers, locked areas, loot rarity, inventory/weight, equipment, mods/repair, survival needs and status effects, XP/skills, crafting/workstations, cooking/medical, sleep. Base builder at night with free placement, upgrade tiers, storage/beds/workstations/farm/water/power, traps/turrets, scaling horde nights and a major Blood Moon-style assault every 7 nights, days continuing beyond week one. Reference point: 7 Days to Die in the browser, Style A gritty painterly, fully mobile optimized.

## 20. Ambition directive
Matt: do not limit yourself, sky is the limit, push browser-game limits, borrow proven mechanics/story structures from other games with original names, writing and assets. Inspiration mix: 7 Days to Die POI/trader/Blood Moon, Project Zomboid needs/inventory/noise, State of Decay community/outposts, RimWorld traits/events, Fallout dialogue/factions/perks/lore, The Last of Us stealth/crafting/story pressure, Hades/Vampire Survivors combat/build feedback, They Are Billions horde chokepoints. Every system must be reachable, explained, balanced, mobile-verified, or cut cleanly.
