# Dead Frequency 3D

A browser zombie survival game: loot a quarantined city by day, build a
fortified radio house at dusk, defend the core against the horde at night.
Seven days, then the Blood Moon and the Hive Mother.

Static website game. No server, database, accounts, or build step at runtime.

## Structure (the whole deployable site)

- `index.html` - the whole game: HUD, sheets, modals, simulation, procedural
  city (about 393 KB, about 131 KB gzipped).
- `assets/babylon.js`, `assets/babylon-loaders.js` - Babylon.js engine and
  glTF loader, vendored unmodified (Apache-2.0; about 10 MB raw, about
  2.2 MB gzipped together).
- `assets/menu.webp` - menu artwork. `assets/favicon.webp` - site icon.
- `assets/ext/` - external CC0 models and photo textures (about 8 MB),
  streamed by district (core, street, poi, materials packs) with procedural
  fallbacks if a download fails. Full creator, source, license, and
  modification list: `assets/ext/manifest.json`.

Total: 67 files, about 17.6 MiB raw. The only network dependency besides the
site itself is Google Fonts (Barlow Condensed, IBM Plex Sans, IBM Plex Mono;
all SIL Open Font License), with system-font fallbacks if it cannot load.

## Deploy

Serve `index.html` plus the `assets/` folder over HTTP(S) from any static
host - for example GitHub Pages publishing the repository root, Netlify, or
Cloudflare Pages with no build command and the root as the publish
directory. It must be served over HTTP(S): opening `index.html` as a
`file://` page will not load the streamed models.

Enable gzip or brotli (most static hosts do this automatically). The city is
playable before district asset packs finish streaming. Long cache lifetimes
are safe for `assets/`; keep `index.html` short-lived so new builds land.
Save codes (Settings) carry a run between devices, so no storage backend is
needed.

## Controls

- Desktop: cursor aims, W walks toward it, S back, A/D strafe, hold click to
  fire, Shift/Space dash, E use, R reload, Q or 1-6 swap weapon, 7 eat,
  8 drink, 9 heal, B build, Tab/I bag, M map, J journal, mouse wheel zoom,
  Esc pause.
- Phone: left stick moves, right stick aims and auto-fires, tap quick-use
  slots, action row, and panel tabs. Tap any item, gear slot, or plan card
  in a panel to inspect it.

## Credits and licenses

- External models and surface textures are CC0 1.0 from Poly Haven; see
  `assets/ext/manifest.json` for per-asset creators and sources.
- Babylon.js and its glTF loader are Apache-2.0, vendored unmodified.
- Fonts are loaded from Google Fonts under the SIL Open Font License.
- Everything else, including characters, infected, signage, menu art, and
  the city, is procedural and original to this build.
