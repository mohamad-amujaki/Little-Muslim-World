# Technical architecture
Local-first modular SPA. V0.1 implemented React 19, TypeScript strict, Vite, Three.js, React Three Fiber, Zustand, CSS, Vitest. No server, authentication, third-party analytics or payment. Static hosting. Use actual locked versions in package-lock.json.
Current files:
- src/main.tsx: application shell, navigation, settings, parent information, garden
- src/world.tsx: scene primitives, diorama, camera, lighting, procedural characters
- src/games.tsx: Dash and Chef, pure logic helpers
- src/state.ts: guest storage schema and validation, store and rewards
- src/styles.css: responsive styling, WebGL2 fallback
- src/logic.test.ts: deterministic logic tests
- package.json / package-lock.json / tsconfig.json / vite.config.ts
Commands: npm ci; npm run dev; npm run build; npm test. Use a supported LTS Node, lockfile and source control.
Future modularization: lazy-load games, split modules by shared typed GameDefinition and GameResult; central locale catalogs and tests; IndexedDB migration for more complex saves; service worker with explicit offline tests; performance profiling. Avoid Phaser/Rapier/Drei until justified.
Storage: schema version 1, stars, completed games, decorations, language, age range, reduced motion. Save locally; invalid older or unknown versions reset safely. Cross-device sync is not implemented. Do not use local storage for sensitive data.
Performance targets (not measured real-device): under 3MB compressed initial download, 30 FPS on low-end supported devices, 60 FPS aspirational; adapt DPR, light and shadows, batch meshes, lazy loads, test actual devices. Three requires WebGL2; CSS and HTML fallback preserve game loop. 
## Deployment
Preview private via Site; for future external deployment build dist and host statically. Do not publish publicly or introduce paid services without founder approval. Never commit secrets.
