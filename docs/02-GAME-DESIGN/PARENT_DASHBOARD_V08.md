# V0.8 — Parent Dashboard & Safe Sharing System

## Product purpose
Support a trusted adult in supervised learning, reflect on play and create a private keepsake. No new mini-game, child account, social feed, public link, automated message, advertisement, purchase or tracking. All V0.7 gameplay and reward thresholds remain unchanged. Global age 5–12, adult copy EN/ID, educational and cultural review required.

## Entry and dashboards
Footer (or Settings) → adult-facing information modal → "I am an adult · open dashboard". It is a friction/intent reminder only, not identity verification or legal consent. It leaves the current activity (notice provided); on exit return to village. Refresh starts at hub, not the parent zone. No persistent authentication/session token.
- Overview: letters practised / 28, groups completed / 7, distinct games explored / 4, stories completed / 7. No average, accuracy, time, log, ranking, diagnosis or proficiency claim. Reset local data requires explicit confirmation (downloaded files not removed).
- Learning report: per group, four glyphs with names and recorded practice check, story checkpoint counts, activity learning focus and virtual collection counts (7 letter packs, 28 rewards, 11 badges). Arabic counts as explored after one full group. Explain that fictional participation is not real-world behavior or religious merit. No report export, no PII.
- Family kindness activities: six optional adult-guided ideas (thank-you, tidy safe objects, story/listening, plant observation, letter reflection, safe table setup), reflection prompts, mark "tried" and undo. No goal/deadline, streak, star, badge, reward, challenge count, proof/photo or comparison. Save only stable IDs in family.tried; older saves default empty and unknown IDs dropped.
- Postcard: choose three color frames (garden, moon, peach) and three preset greetings (kindness, Ramadan, peace); 9 combinations per locale. Original village illustration + selected fictional avatar portrait and symbolic wardrobe accent, stickers for placed unlocked decor, up to five lantern stickers. It is an illustrated keepsake, not real-time 3D capture or exact map. 
  1. Create preview; generate 1200×900 PNG Blob in canvas, using only bundled assets.
  2. Adult reviews exact image, confirms checkbox. Download link appears only then; reset review when changing options, generating again, locale switch or leaving tab.
  3. Local download with fixed filename; browser may use save-image menu on iOS etc. No Web Share API, cloud uploads, redirect, social link, QR tracking, names, photos, location, dates, report, scores, or family notes. No direct external sharing in prototype. Cosmetics may indirectly reflect earned unlocks; preview supports adult choice. Browser capture/save-image inherently can't be access-controlled by this prompt.
  4. Theme/greeting and preview not persisted, Blob URL revoked on clear/unmount; downloaded files controlled separately by adult.

## Acceptance and safety
- Both languages, clear adult panel and navigation, accessible labels/keyboard focus, responsive layout; actual-device QA recorded separately.
- V0.7 save/wardrobe/letters/story progress remains coherent; family notes never affect Kindness Journey, stars, inventory, postcard content. Reset clears save including family.
- Pure unit tests validate catalogue, malformed and old saves, report, allowlisted postcard model, mark/undo, no duplicate writes. Validate actual PNG preview dimensions, disabled before review and local file save on multiple devices. No dependency changes.
- P21 is release gate: physical Android/iOS/iPad/laptop, offline/file and GPU fallback, qualified education/Arabic/Islamic content plus privacy/legal review before any release. P19 and previous gates remain.
