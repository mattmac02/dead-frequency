# Dead Frequency Devlog

## 2026-12-23
- Proposed Dead Frequency: top-down twin-stick zombie survival, loot by day, build at dusk, defend at night, survive 7 days.
- Matt approved base building with turrets and nighttime base attacks.
- Created super detailed design plan.
- Generated four art direction proposals: A gritty painterly, B clean low-poly, C graphic novel, D detailed pixel art.
- Matt chose Style A gritty painterly.
- Created private GitHub repo mattmac02/dead-frequency after connector repo creation was blocked and Matt signed in with two-factor authentication.
- Pushed README, .gitignore, and docs/PLAN.md to main.
- Built and verified V1 playable game as a Muse static web Space.
- Exported V1 as index.html and pushed source to GitHub main.
- Matt playtested on iPhone and found mobile HUD overlaps. Started mobile portrait HUD redesign.
- Matt expanded direction: actual full game with story, interactions, meat and bones, true open-world looter by day, base builder at night, 7 Days to Die in the browser.
- Matt directive: do not limit yourself, sky is the limit, push browser-game limits, borrow proven mechanics and story structures with original content.
- Matt asked for manual verification by spinning the game up, milestone updates, and all planning/development saved for continuous reference.
- Created project documentation structure in docs/.
- Expanded build shipped: redesigned mobile portrait HUD, 7-chapter story campaign, quest journal, trader and survivor dialogue, enterable POI interiors, survival needs, XP/skills, crafting/workstations, deeper base facilities, Blood Moon every 7th night, endless continuation, save codes.
- Independent inspection verified portrait HUD, quest journal, build/craft sheet, and night defense; found compass under minimap, start below fold on short screens, awkward objective wrap, and missing captured proof for dialogue, POI looting, crafting, and placement.
- Fix and proof pass completed: compass and objective clear of minimap, START DAY 1 above the fold, objective two-line mobile breaks, clock truncation fixed.
- Manual portrait proof captured: Mara trader dialogue open, St. Mercy Hospital interior with containers, Supply Cart searched with loot gains, +50 Ammo crafted with scrap deducted, wall and MG turret placed with resources deducted, final clean build re-probed with 0px overflow and no console errors.
- Known limits: landscape phone layout code-reviewed but not screenshot-verified; short portrait compaction CSS not separately screenshot-verified; vehicles and raider NPC entities cut cleanly; saves use copyable codes.
- Matt chose a Babylon.js 3D prototype branch after the gate fix, rather than staying only on Canvas 2D.
- Matt gave a fully autonomous mandate: keep building, constantly test by playing, improve until excellent sophisticated game, build custom assets if needed.
- Matt added no-emoji rule: emojis feel cheap; use custom generated assets or clean refined icons.
- 2D gate fix completed: four gates spawn explicitly, legacy sealed save rings repaired on import, zombies attack gates while player passes.
- Real-input self-playtest on mobile portrait and desktop found and fixed night-interior softlock, crafting charging for no effect, quest counter errors, LOW-quality crash, and save-code HTML injection.
- Removed every emoji from 2D build: custom amber/bone stroke-icon system, zero emoji in source and live DOM across seven screens.
- Babylon.js Dead Frequency 3D first build completed: four gates, 10 enterable POIs, Mara/Priya, crafting, 21 buildables, 5 turret types, night defense, Blood Moon, story, survival, map, save codes, zero emojis with 45 custom SVG symbols.
- Still unverified: landscape phone, real-device frame rate, locked-room paths in natural play, Day 7 win/endless in full run, every recipe/facility/job end to end.
