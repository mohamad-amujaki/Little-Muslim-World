# QA report — v0.1 (27 December 2026)
## Automated
- npm run build: TypeScript strict and Vite production build passed.
- npm test: 6/6 logic tests passed (storage recovery, normalization, choice retention; runner lane/reward; age-specific recipe).
- Vite reports large Three.js chunk (~703 KB minified; ~181 KB gzip). Bundled fallback illustration ~205 KB WebP. Mobile runtime performance not benchmarked.
## Browser smoke (cloud Chrome, WebGL2 unavailable)
- Initial hub + all three activity entries visible; final illustrated fallback shown.
- Chef incorrect ingredient gives gentle retry; 4/4 correct ingredients completion; collect +15 stars and return to hub.
- Garden spend 5 stars, add 1/5, undo and refund; progress retained.
- Dash start, right and middle lane controls, pause, continue, 12-round completion, +9 stars for 4 collected (5 base + 4); returns to hub.
- Language switch EN→ID and reload: 24 stars, language, completed activities persisted.
- Settings age 8–12 changed Chef recipe to seven ingredients; UI and accessibility tree checked.
- Final illustrated fallback and labels visually inspected in desktop browser. 
## Not executed / limitations
- WebGL2 3D rendering, iOS/iPad/Android physical hardware, real touch/swipe, FPS, portrait viewports, keyboard-only walkthrough and extended accessibility review require follow-up. Cloud browser exercised fallback mode, not 3D. 
- No PWA/offline, audio, payments, public sharing, user accounts, full grid editor or all ten games implemented.
- Prototype is not validated curriculum; qualified content and jurisdiction-specific legal/privacy review pending. Hosting may have platform-level processing; this application has no external analytics or child account.
- Not ready for unrestricted public release; founder-only preview suitable for first review and planning supervised beta after fixes.
- Site registration succeeded, but source synchronization failed due to a Git TLS certificate-chain verification error. No hosted deployment succeeded. Portable source/build delivered as recovery; no public or paid service enabled.
