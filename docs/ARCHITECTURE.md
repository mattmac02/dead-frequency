# Dead Frequency Architecture

## Stack
- HTML, CSS, JavaScript
- Canvas 2D rendering
- WebAudio procedural sound
- Static hosting, no backend or database
- Desktop keyboard/mouse, mobile touch dual-stick controls

## Deployment
- Playable hosted build: Muse static web Space, slug dead-frequency.
- Source of truth: private GitHub repo mattmac02/dead-frequency, branch main.
- Repo root index.html is the exported self-contained game build.
- Future public deployment options: GitHub Pages, Netlify, Vercel.

## File layout
- index.html: playable game build.
- README.md: project overview and doc links.
- docs/PROJECT_BIBLE.md: vision, pillars, status, reference index.
- docs/PLAN.md: detailed design plan.
- docs/ROADMAP.md: milestones and backlog.
- docs/DEVLOG.md: dated development history.
- docs/DECISIONS.md: locked and open decisions.
- docs/ARCHITECTURE.md: stack, deployment, workflow.
- docs/QA_CHECKLIST.md: manual verification checklist.

## Update workflow
1. Build or edit the playable Space.
2. Spin it up and manually verify with QA_CHECKLIST.md.
3. Export the static build to index.html.
4. Update DEVLOG.md, ROADMAP.md, and any affected docs.
5. Push source and docs to GitHub main.
6. Report milestone to Matt with what changed and what was verified.
