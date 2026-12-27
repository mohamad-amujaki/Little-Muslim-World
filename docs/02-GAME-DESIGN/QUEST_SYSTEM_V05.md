# Quest System & Interactive Storytelling — V0.5
Audience 5–12, global Muslim families, EN/ID. Original fictional Ramadan stories; review by qualified human educators, Islamic/cultural advisors and native speakers before release. Written narration, no voiceover. Play is optional, no proof of real actions, no judgment of faith.
| Location | Story (EN) | Story (ID) | Theme | One-time keepsake |
|---|---|---|---|---|
| Noor | A little hello | Salam kecil yang hangat | Welcome | Welcome lantern |
| Friend | Room for a friend | Ruang untuk sahabat | Empathy/sharing | Friendship blossoms |
| Iftar kitchen | An iftar plate to share | Piring iftar untuk berbagi | Generosity/care | Fruit basket |
| Lantern trail | The patient lantern | Lentera kesabaran | Patience/teamwork | Moon path light |
| Garden | A garden for everyone | Taman untuk semua | Nature | Little flower planter |
| Village mosque | A quiet moment | Momen yang tenang | Respect | Peaceful arch ornament |
| Cottage | A thank-you at home | Terima kasih di rumah | Gratitude | Heart welcome plaque |
Each story contains 2 scenes (14 total), each with 2 safe choices (28 contextual responses per language), localization of title, intro, narration, prompts, feedback and closing. Choice response changes; both choices converge on the next scene. No branching world endings/scoring. Source catalogue src/quests.ts is authoritative.
## Flow
Hub -> journal -> read directly or choose Visit (same collision/A*). NPC interaction -> start, continue, or read again. Select a choice, read response, press Next/Finish (disabled without a choice). Stop anytime; checkpoint persists after Continue. Completed story opens passport or returns to prior location. Replay is local and cannot alter earned items. 
## Rewards and persistence
Complete = step equals scene length. One stamp and one cosmetic unlock. Auto-show on initial completion; hide/show free in passport or garden shelf. 3D exploration has 7 fixed procedural ornament slots; 2D map draws same positions with icons. Hub diorama remains separate and does not visualize these cosmetics. Stars and old 5-lantern purchase/refund untouched. No commercial value.
Guest storage key lmw-save-v1 stays, additive quests.steps and quests.displayed; old v1 saves use defaults. Invalid entries and locked displays filtered. No date/choices/identity stored. Same browser/origin needed; do not open earlier build on same origin after upgrading (older app can strip fields). No cross-device sync. 
Daily recommendation rotates by local date, prefers incomplete stories. All chapters available all year and progress never expires. No notification, countdown, streak/missed-day penalty.
## Acceptance
Catalogue and language coverage, all choices progress, checkpoint reload, no stale/double reward, replay, locked/hidden state and toggle, old state preserved, route and position restoration, fallback marker. Actual devices and human content review still required.
