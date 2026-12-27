# V0.9 real-device playtest
Use the prebuilt production server or approved HTTPS test origin (PWA requires secure context; LAN HTTP dev URL is **not** equivalent). No data about child identity stored in app. Tests below are acceptance criteria, not completed physical device results.
| Matrix | Portrait | Landscape | Browser/AT |
|---|---|---|---|
| Small phone 320–390 CSS px | required | required | iOS Safari + VoiceOver; Android Chrome + TalkBack |
| iPad/tablet 768–1024 CSS px | required | required | Safari and Android Chrome, touch + external keyboard |
| Laptop 1366×768 or higher | required | resize | Chrome/Firefox/Safari where supported, keyboard + screen reader |
## Checklist 
- [ ] Hub, explore, story/passport, Arabic 28 letters, four activities, Journey, Builder/Wardrobe/Inventory, parent report/export in EN+ID. No horizontally clipped controls at 320px, reachable scrolling in short landscape, use browser zoom 200%. Buttons target 44–48px where practical. No game elements behind a notch or home indicator. 
- [ ] Settings/parent dialog: Tab/Shift+Tab contained, Escape closes, returns focus; screen change focus, visible outline. NPC dialog navigation and screen reader labels. Verify pointer, touch, keyboard and simplified illustrated mode. 
- [ ] Relaxed Dash stays still even after 30 seconds, choose and Catch lantern; 12 rounds, reward 5–17 stars, no reward on pause. Timed mode remains optional; pause on hidden tab, settings, resume explicitly. Text lane clue, no audio requirement.
- [ ] Switch Auto/Eco/Detail/Illustrated; check GLB textures/rig/morph, shadows, context loss, FPS with ?perf=1. Compare frame rate on actual GPU; target 30 FPS on low/mid phone (not a measured claim), no overheating. 
- [ ] Fresh saved v1 and imported old v1 state, restart, blocked local storage and visible adult warning, reset with confirmation, optional family mark and postcard file review. No unintended network or new personal data.
- [ ] Fresh production origin online: manifest/icon install, parent prepares cache; complete status then disconnect and reload. All four activities, exploration, stories, 3D/illustrated, Arabic font, preview/download work. Local save persists. Try failed download, quota/storage disabled, worker update while old tab open, missing file repair, offline reload after install. Record behavior per browser; do not promise OS install support. Test standalone file:// separately.
- [ ] Qualified Arabic/Islamic teacher reviews every learning label, scene, family invitation and translation. Accessibility, educational and privacy review before beta; no legal-compliance claim.
## Evidence template
Device/OS/browser, viewport/orientation, graphics profile, EN/ID, scenario, expected/observed, pass/fail/not tested, P0/P1/P2/P3, reproduction and non-identifying screenshot if appropriate. Record confirmed vs hypothetical separately. No child names/photos/recordings. See QA_REPORT.md for executed checks.
