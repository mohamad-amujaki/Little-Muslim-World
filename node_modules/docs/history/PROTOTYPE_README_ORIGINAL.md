# Little Muslim World — Ramadan Adventures (v0.1)
Original private first-playable prototype for ages 5–12. Built with React, TypeScript, Vite, Three.js, React Three Fiber and Zustand. 
## Run
```sh
npm ci
npm run dev
npm run build
npm test
```
Scene uses WebGL2 where supported; locally bundled generated village illustration and accessible buttons preserve navigation when it is unavailable. Runner and Chef also have HTML fallbacks. Game: 12 lane selection rounds, virtual recipe sequencing (4 or 7 ingredients), reversible lantern decoration system. Guest progress saved only in localStorage; no account, payments, tracking SDK or chat. 
## Source guide
- src/world.tsx: procedural 3D world
- src/games.tsx: mini-games and reward/recipe helpers
- src/main.tsx: shell, settings, fallback, garden
- src/state.ts: local persistence
- src/logic.test.ts: test cases
- public/village-fallback.webp: generated original image for illustrated fallback, not a 3D model.
## Limits
Prototype, not complete 10-game product. No PWA, audio, cloud account, share card, full grid editor or payment. Human content review, real-device WebGL rendering and accessibility testing pending. Never launch publicly or activate paid services without founder approval.

## Portable prebuilt demo
The source package contains the production dist/ directory. To preview without installing dependencies, use Node.js:
```sh
node serve.mjs
```
Open http://127.0.0.1:4173. Stop with Ctrl+C. For a clean development setup use npm ci, npm run dev, then npm run build and npm test. Do not open dist/index.html directly as a file because ES modules require an HTTP server.
