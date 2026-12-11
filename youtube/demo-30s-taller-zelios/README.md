# Mayora · Del chat al taller · v02

Revisión de la [demo de Taller Piñón](../demo-30s-taller/README.md).
El corte conserva la consulta por WhatsApp y la solicitud que recibe el
taller. La confirmación de disponibilidad queda a cargo del equipo.
Consulta el [storyboard](STORYBOARD.md) para el encuadre y los cambios de plano.

Abre la composición `MayoraTaller30V2` en Remotion Studio con `npm start`.
Desde la raíz del repo, selecciona una carpeta nueva para cada exportación.

```sh
out=output/demo-mayora-30s-taller-v02
export FILM_ENTRY=youtube/demo-30s-taller-zelios/index.html
export QA_DIR="$out/qa"
SILENT=1 OUTPUT="$QA_DIR/animatic.mp4" npm run draft
```

El borrador actualiza las marcas de GSAP en `$QA_DIR/cues.json`. Prepara
la mezcla con [la guía de audio](AUDIO.md). Exporta el máster en horizontal
a 1920 × 1080 y 60 fps nativos.

```sh
SOURCE_AUDIO="$out/mix.wav" OUTPUT="$out/Mayora-Del-chat-al-taller-v02.mp4" npm run render
```
