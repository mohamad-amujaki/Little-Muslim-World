# Arabic Adventure — V0.7 game design

## Goal and loop
Recognize isolated Hijaiyah letters and associate their shapes with written names; designed for 5–12, bilingual EN/ID. These exercises record practice, not reading proficiency. Noor guides; choose a group → study four cards → match → supportive feedback → continue / review → see collection. All groups and study cards accessible from the start. No countdown, lives, failure state, star spending, streak, forced religious task or competitive comparison.

| Group | Letters |
|---|---|
| Moon Gate | ا ب ت ث |
| Flower Garden | ج ح خ د |
| Lantern Trail | ذ ر ز س |
| Little Oasis | ش ص ض ط |
| Starry Sky | ظ ع غ ف |
| Village Library | ق ك ل م |
| Welcome Home | ن ه و ي |

5–7: visual target and two distinct letter options. 8–12: written letter name, four distinct options, optional visual hint. Wrong response prompts retry without reward loss. Correct response immediately persists its canonical letter ID; next step explicit. Resuming queues unpracticed letters; replay after completion queues all four. English and Indonesian written labels are prototype editorial choices and require educator validation. No audio, pronunciation assessment, harakat, connected forms, words or Quran recitation.

## Learning and reward data
- Catalog is const typed, 28 stable IDs, seven stable group IDs. Store only known unique practiced letter IDs in canonical order in learning.practiced; normalize corrupt/legacy saves. Total practiced derives from evidence, completed groups require every member.
- One letter pack per full group, seven packs in total. All cards can already be studied; inventory records completed sets only.
- First completed group counts Arabic as **one discovery** (4 games + 7 stories = 11); also unlocks Reading Nook / Pojok Baca, free to place, move or remove in eight existing fixed village slots.
- Learning badges: Letter Explorer = 1 group; Letter Collector = 3; Alphabet Adventurer = 7. Existing eight achievements unchanged in meaning. Journey chapters retain thresholds 0/3/6/10. Inventory has 7 decorations, 7 wardrobe rewards, 7 story keepsakes, 7 letter packs = 28; legacy lanterns separate.
- No star grants or duplicate collectible from repeat answers. All unlocks derived from validated save, no separate learning ledger. Guest resets clear learning; no accounts, network analytics, wrong-answer collection.

## UX and acceptance
Study and matching use native HTML interaction and local Noto Naskh Arabic glyphs; learning works without WebGL. Keep previous exploration, stories, three existing activities, customization, and quality settings. Verify both locales and age groups, distinct choices with exactly one correct answer, immediate save and replay, inventory links, locked decor not placeable, free books placement in 3D/2D, no regression in saves or previous unlocks. Test all device classes, keyboard and touch, text size, reduced motion, and qualified educational review before release. See DEVICE_PLAYTEST_V07.md and QA_REPORT.md.
