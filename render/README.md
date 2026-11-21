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
`../output/Mayora-Sales-Demo-55s-Camera-v4.mp4`: 55 seconds, 1920×1080, 60 fps. Frames are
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

## Piezas nuevas

Coloca el HTML, los estilos y la animación de la pieza juntos. La composición
debe cargar sus fuentes y activos, iniciar la línea de tiempo pausada en modo
`?render=1` y exponer `window.__renderFrame(segundos)`. La función mueve la
línea de tiempo al tiempo indicado y retorna sin esperar su reproducción.
[El reel](../reel/reel.js) muestra el contrato y cómo derivar tiempos de audio
de las etiquetas de GSAP.

Desde la raíz, cambia el ejemplo por la ruta, duración, proporción y momentos
de revisión de tu pieza. Las rutas relativas se resuelven desde la raíz,
incluso con `npm --prefix render`.

```sh
FILM_ENTRY=mi-pieza/index.html SIZE=1080x1920 DURATION=20 \
  QA_DIR=output/mi-pieza/qa TIMES=0,5,10,19.5 npm --prefix render run film:preview

FILM_ENTRY=mi-pieza/index.html SIZE=1080x1920 DURATION=20 FPS=30 PIXEL_RATIO=1 \
  SILENT=1 OUTPUT=output/mi-pieza-v01-borrador.mp4 npm --prefix render run film:render

FILM_ENTRY=mi-pieza/index.html SIZE=1080x1920 DURATION=20 \
  SOURCE_AUDIO=output/mi-pieza/mezcla.wav OUTPUT=output/mi-pieza-v01-master.mp4 \
  npm --prefix render run film:render
```

Los másteres usan 60 fps y densidad 2× por defecto. Para una mezcla preparada
fuera del repo, usa un WAV. Para conservar el AAC de un corte aprobado, usa su
MP4. Ambos deben cubrir la duración de la pieza. Los comandos históricos de
secuencia PNG se conservan para reproducir entregas antiguas.
