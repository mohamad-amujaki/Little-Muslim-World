# Character Ecosystem — V0.9.6

[Offline visual gallery](index.html) shows stills rendered from the actual exported GLBs. The silent 12s MP4 uses actual Eco geometry sampled through the Three.js CPU skinning pipeline, with separate review shading.

## What's new
- Noor follows the Art Bible star concept. Rounded closed body, golden vertex color with blush, seven weighted joints (Root, Star, five tips), seven face morphs. Five clips in both LODs. No texture/decoder or external assets.
- Kamil/Maryam keep the premium V0.9.4/5 geometry and rig. Eight authored body clips: Idle, Walk, Wave, Run, Hop, Cheer, Share, Read. Same walk foot contact and shape controls. New gestures reviewed on both Detail and Eco; prototype book and gift props appear in Studio when hands are extended.
- Studio includes all three friends and four activity scenes. Noor is an optional deterministic follower in exploration, with curated tips, story suggestions, greeting, rest and Arabic entry. Both 2D and 3D use the shared session simulation.
- Gaze morphs target nearby character directions, not biometric eye tracking. Curated story response uses actual rendered Noor expression. No microphone, voice service, generated free text, LLM, payment, tracking or new save fields.

## Reproduction
```bash
bun install --frozen-lockfile
bun run kamil:build
bun run maryam:build
bun run noor:build
bun run noor:render
bun run ecosystem:render
bash tools/review/ecosystem.sh
bun run assets:verify
bun run test
bun run build
bun run pwa:verify
bun run world:verify
bun run preview:html
bun run art:verify
```

Blender 4.3.2 required for assets. FFmpeg and C++17 only for video. The previous Kamil and Maryam art galleries are historical pose reviews. A new pose library is stored here. Run/Jump are Studio samples; exploration speed unchanged. Book/gift placements are illustrative not contact IK. No physical cloth simulation, terrain IK, phoneme lip sync or production GPU claim. See [playtest](../../docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md).
