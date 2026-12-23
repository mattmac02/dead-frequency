# Dead Frequency Babylon.js 3D Spec

## Direction
Babylon.js becomes the primary engine direction for a sophisticated browser game. Canvas 2D version remains the playable reference and fallback until the 3D version proves the full loop on Matt phone.

## Why Babylon.js
- Web-native 3D engine: scene graph, cameras, lights, shadows, fog, particles, animation, collision, physics options, instancing, post-processing.
- Better fit than Three.js for a full game because more engine systems are built in.
- Better fit than Godot for this project because iteration, hosting, and GitHub source flow stay web-native with smaller mobile web friction.

## Camera and controls
- Isometric-leaning third-person camera with smooth follow, zoom limits, and building roof fade or cutaway when entering interiors.
- Desktop: WASD move, mouse aim, click or hold fire, shift sprint, space dash, E interact, B build, Tab or I inventory, M map.
- Mobile portrait and landscape: left virtual stick move, right virtual stick aim and fire, thumb action cluster for interact, dash, weapon swap, med, build.
- No HUD overlap in portrait. Safe-area aware.

## World
- Quarantined city districts: residential, hospital, police precinct, grocery, hardware, electronics, fuel station, radio tower, trader camp.
- Streets, alleys, wrecked cars, barricades, destructible props, rain, fog, wet reflective streets, dynamic day/dusk/night lighting.
- Enterable POIs with interiors, doors, locked rooms, searchable containers, loot rarity, lore notes.
- Chunked or distance-culled props, instanced buildings and zombies where possible, quality scaling for phones.

## Characters and AI
- Player survivor with health, stamina, hunger, thirst, infection, bleeding, XP, skills, equipment, weapon mods and condition.
- Named NPCs: trader Mara, survivor Priya, radio contacts, recruitable survivors with traits, morale, jobs, dialogue choices and consequences.
- Zombie types: shambler, runner, screamer, spitter, bloater, riot, stalker, brute, Hive Mother.
- Horde AI paths to gates, walls, turrets, generator, and radio core. Gates pass player and survivors, block and attract zombie attacks.

## Base building
- Grid or free placement with snapping preview: walls, gates, doors, sandbags, spikes, razor wire, floodlights, generators, turrets, traps, mines, storage, beds, workstations, kitchen, med bay, garden, rain collector.
- Power and fuel management, upgrade tiers, repair, demolish, material costs, structural health.
- Turrets: machine gun, shotgun, flamethrower, shock, sniper. Targeting, ammo or power use, muzzle flash, tracers, recoil, sound.

## Story and systems
- 7-chapter campaign, quest journal, daily side quests, radio choice events, trader quests, rescue, fetch, clear, defend.
- Inventory weight, equipment slots, crafting recipes, workstations, cooking, medical crafting, sleep, save codes or local save where host allows.
- Blood Moon every 7th night, endless continuation after escape ending.

## Visual target
Style A gritty painterly: muted ruined city, warm safehouse lights against cold blue night, rain and fog, readable silhouettes, clean HUD. Use low-poly stylized 3D with painterly textures, emissive windows, floodlight cones, flashlight, muzzle flashes, and post-processing restraint for mobile performance.

## Performance budgets
- Target smooth play on modern iPhone portrait and desktop.
- Instancing for repeated props and horde bodies, merged static geometry where practical, texture atlases, capped dynamic lights, quality settings, DPR scaling, particle caps.
- No broken buttons. Every system reachable, explained in-game, and playtested as a player from spawn.

## QA rule
Play it like a player before shipping: fresh spawn, leave through gates, loot, enter and exit POI, talk to NPC, craft, build, defend at night, dawn, save and reload. Label shortcut-only checks as unverified.

## Icon rule
No emojis anywhere in the game: HUD, menus, buttons, items, resources, map markers, quest text, alerts, or build cards. Use a consistent clean refined icon system: custom generated assets, procedural SVG icons, or properly licensed clean icons. Icons must match Style A, readable at mobile size, consistent stroke, weight, color, and spacing.
