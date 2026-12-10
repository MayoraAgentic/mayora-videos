# Producción de video con Remotion y GSAP

Remotion Studio presenta el catálogo y permite revisar cada fotograma.
Remotion captura el video y GSAP calcula las animaciones en el instante
solicitado. Las composiciones existentes conservan su HTML, sus estilos,
el timeline y el contrato `window.__renderFrame(segundos)`.

Desde la raíz del repo:

```sh
npm run setup
npm start
npm run check
```

Studio actualiza la vista al guardar cambios en el HTML, CSS, JavaScript
o los recursos de la composición. El [catálogo](remotion/catalog.json) define
las piezas que aparecen al arrancar. Para revisar una pieza con su mezcla en
Studio, selecciona su HTML y su pista.

```sh
FILM_ENTRY=youtube/agent-from-scratch/index.html \
  SOURCE_AUDIO=output/agent-from-scratch-v03/mix.wav \
  npm run studio
```

Los comandos `sales:*`, `general:*`, `reel:*` y `film:*` conservan
sus entradas y opciones. Los comandos de vista previa guardan PNG.
Los comandos de exportación capturan en Remotion y ensamblan el MP4 con
FFmpeg. Un WAV pasa por la normalización de la mezcla. Si la fuente es un
MP4, se copia su pista AAC. La captura secuencial evita el parpadeo
observado en las máscaras del cierre de la demo de un minuto.

Para reproducir las demos de [venta](SALES-DEMO.md), [general](GENERAL-DEMO.md)
o el [reel](../reel/README.md), usa los comandos de sus guías.
Puppeteer se utiliza para comprobar el timeline y extraer sus marcas de audio.
En macOS el flujo detecta Google Chrome en Aplicaciones. Puedes indicar otro
ejecutable con `REMOTION_BROWSER_EXECUTABLE`.

Los comandos `frames`, `video`, `mux` y `legacy:render` reconstruyen
las entregas históricas que usaban la secuencia de PNG. Para recuperar
la banda sonora del intro histórico:

```sh
git show bf2b8d2:render/mayora-score.wav > render/mayora-score.wav
npm --prefix render run legacy:render
```

Consulta la [licencia de Remotion](https://www.remotion.dev/license) para
confirmar el plan que corresponde al equipo.

## Piezas nuevas

Registra las piezas de uso frecuente en
[`remotion/catalog.json`](remotion/catalog.json). Para una pieza puntual
puedes indicar `FILM_ENTRY` al abrir Studio o al renderizar. Coloca el
HTML, los estilos y la animación de la pieza juntos. La composición
debe cargar sus fuentes y activos, iniciar la línea de tiempo pausada en modo
`?render=1` y exponer `window.__renderFrame(segundos)`. La función mueve la
línea de tiempo al tiempo indicado y retorna sin esperar su reproducción.
Conserva los recursos reutilizables en `assets/` o en las carpetas de
composiciones, con rutas relativas visibles desde su HTML.
[El reel](../reel/reel.js) muestra el contrato y cómo derivar tiempos de audio
de las etiquetas de GSAP.

Desde la raíz, cambia el ejemplo por la ruta, duración, proporción y momentos
de revisión de tu pieza. Las rutas relativas se resuelven desde la raíz,
incluso con `npm --prefix render`.

```sh
FILM_ENTRY=mi-pieza/index.html SIZE=1080x1920 DURATION=20 \
  QA_DIR=output/mi-pieza/qa TIMES=0,5,10,19.5 npm run preview

FILM_ENTRY=mi-pieza/index.html SIZE=1080x1920 DURATION=20 \
  SILENT=1 OUTPUT=output/mi-pieza-v01-borrador.mp4 npm run draft

FILM_ENTRY=mi-pieza/index.html SIZE=1080x1920 DURATION=20 \
  SOURCE_AUDIO=output/mi-pieza/mezcla.wav OUTPUT=output/mi-pieza-v01-master.mp4 \
  npm run render
```

Los másteres usan 60 fps y densidad 2× por defecto. Para una mezcla preparada
fuera del repo, usa un WAV. Para conservar el AAC de un corte aprobado, usa su
MP4. Ambos deben cubrir la duración de la pieza. Los comandos históricos de
secuencia PNG se conservan para reproducir entregas antiguas.
