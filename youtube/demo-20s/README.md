# Mayora · Atención por WhatsApp

Demo de 20 segundos en formato horizontal 16:9. Una consulta de cotización queda sin responder. Mayora recoge el correo por WhatsApp y prepara una solicitud para que el equipo confirme precio y entrega. La conversación y el contacto son ficticios.

La composición `MayoraDemo20` está disponible en Remotion Studio con `npm start`. Desde la raíz, exporta las marcas para la mezcla y un borrador a 30 fps:

```sh
export FILM_ENTRY=youtube/demo-20s/index.html
export QA_DIR=output/demo-mayora-20s-v01/qa
CUES_ONLY=1 npm --prefix render run film:render
SILENT=1 OUTPUT=output/demo-mayora-20s-v01/borrador-30fps.mp4 npm run draft
```

Consulta la [guía de sonido](AUDIO.md) para regenerar la mezcla. Con la mezcla lista, abre Studio con audio o exporta el máster a 60 fps y densidad 2×:

```sh
export SOURCE_AUDIO=output/demo-mayora-20s-v01/mix.wav
npm run studio
OUTPUT=output/demo-mayora-20s-v01/Mayora-Demo-20s.mp4 npm run render
```

Para una nueva revisión, usa una ruta de salida nueva. El render rechaza sobrescribir un MP4 existente.
