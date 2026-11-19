# Mayora video rendering

The current sales demo uses **GSAP** for all animation and a single seekable
master timeline. See [SALES-DEMO.md](SALES-DEMO.md) for scene ownership,
verification, audio preservation, and export options.

From this directory:

```sh
npm ci
npm run sales:check
npm run sales:preview
npm run sales:render
```

Requires Node, Puppeteer's Chromium, and FFmpeg. The default output is
`../Mayora-Sales-Demo-55s-Camera-v4.mp4`: 55 seconds, 1920×1080, 60 fps. Frames are
rendered at exact GSAP times and piped directly to FFmpeg, avoiding a large
intermediate PNG sequence. The accepted music is re-edited and the familiar effects are retimed for the shorter story.
React, Babel, Inter, GSAP, and MotionPathPlugin are bundled locally.

The legacy `frames`, `video`, and `mux` commands remain available for explicit
PNG-sequence exports. `frames` defaults to the current composition's duration;
`FPS`, `START`, and `END` select a range. Those commands write the older
`Mayora-Intro*.mp4` filenames and use the older `mayora-score.wav` soundtrack.
Use the `sales:*` commands for the current sales demo. For the general demo,
see [GENERAL-DEMO.md](GENERAL-DEMO.md). Both current export commands generate their
own scores from source with Python and NumPy.

To reproduce the legacy intro with its original soundtrack on a fresh checkout,
retrieve the archived WAV locally from the historical commit. From this directory:

```sh
git show bf2b8d2:render/mayora-score.wav > mayora-score.wav
npm run render
```

If updating GSAP, pin the new npm version and refresh both corresponding
`vendor/*.min.js` files from `node_modules/gsap/dist/` together.
