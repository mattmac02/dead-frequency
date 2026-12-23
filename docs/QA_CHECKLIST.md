# Dead Frequency QA Checklist

Manual verification required before calling a build ready.

## Viewports
- [ ] iPhone portrait, about 390x844, no HUD overlaps or clipped panels
- [ ] Mobile landscape, controls reachable, no clipped panels
- [ ] Desktop, HUD readable, mouse aim and keyboard controls work

## Core flow
- [ ] Menu loads, start begins a run
- [ ] Move, aim, shoot, melee, dash
- [ ] Fresh spawn: walk out through all four starting gates on foot, no teleport or state shortcut
- [ ] Return through a gate, confirm zombies cannot pass gates and attack them instead
- [ ] Import an old save code and confirm the starting ring is not sealed
- [ ] Play as a player end to end: objective, loot, POI entry/search/exit, NPC dialogue, craft, build, night defense, dawn
- [ ] First story objective advances
- [ ] NPC dialogue or interaction works
- [ ] Enter or loot a POI container
- [ ] Inventory, crafting, and skills open and are usable
- [ ] Place, upgrade, repair, or demolish a base defense or turret
- [ ] Day to dusk to night transitions work
- [ ] Zombies attack defenses or core
- [ ] Turrets and survivors fight back
- [ ] Pause, settings, help, mute work
- [ ] Win, lose, restart, or continue states reachable

## Quality
- [ ] No console errors
- [ ] No broken assets
- [ ] No unreachable buttons
- [ ] Text readable on mobile
- [ ] Performance acceptable during horde night
- [ ] Screenshots captured for menu, day, build mode, and night
- [ ] No emojis anywhere in HUD, menus, buttons, items, resources, map markers, quest text, alerts, or build cards; icons are custom, clean, refined, consistent
