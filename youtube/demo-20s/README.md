# Mayora · Atención por WhatsApp

Demo de 20 segundos en formato horizontal 16:9. Una consulta de cotización queda sin responder. Mayora recoge el correo por WhatsApp y prepara una solicitud para que el equipo confirme precio y entrega. La conversación y el contacto son ficticios.

La revisión v02 pasa de un plano abierto a un acercamiento al mensaje pendiente. Un título a pantalla completa presenta Mayora. El chat toma el encuadre y la cámara se desplaza lateralmente hasta la solicitud que recibe el equipo.

Para reconstruir la v01, usa el commit `a65da5c60014ac98b82ac55043504a8bfedc905c` y su propia guía.

La composición `MayoraDemo20` está disponible en Remotion Studio con `npm start`. Desde la raíz, exporta las marcas para la mezcla y un borrador a 30 fps:

```sh
export FILM_ENTRY=youtube/demo-20s/index.html
export QA_DIR=output/demo-mayora-20s-v02/qa
CUES_ONLY=1 npm --prefix render run film:render
SILENT=1 OUTPUT=output/demo-mayora-20s-v02/borrador-30fps.mp4 npm run draft
```

Consulta la [guía de sonido](AUDIO.md) para regenerar la mezcla. Con la mezcla lista, abre Studio con audio o exporta el máster a 60 fps y densidad 2×:

```sh
export SOURCE_AUDIO=output/demo-mayora-20s-v02/mix.wav
npm run studio
OUTPUT=output/demo-mayora-20s-v02/Mayora-Demo-20s-v02.mp4 npm run render
```

Para una nueva revisión, usa una ruta de salida nueva. El render rechaza sobrescribir un MP4 existente.
