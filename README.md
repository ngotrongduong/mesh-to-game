# Mesh to Game

Guides and a free in-browser checker for getting 3D models into Roblox, Godot and Unity.

- Site: https://meshtogame.pages.dev/ (Cloudflare Pages, built from `main`: `npm run build`, output `dist`)
- Guides: `src/pages/guides/*.md` (layout `src/layouts/Guide.astro`)
- Checker rules: `src/lib/rules.js`, tests: `node --test src/lib/rules.test.mjs`
- Build: `npm run build`; every push to `main` deploys to Cloudflare Pages.
