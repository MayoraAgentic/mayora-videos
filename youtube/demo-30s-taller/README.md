# Mayora · Del chat al taller

Demo ilustrada de 30 segundos, horizontal 1920 × 1080. Taller Piñón y
la conversación son ficticios. La solicitud queda pendiente de revisión
del equipo. Consulta el [storyboard](STORYBOARD.md) para el montaje y
el foco de cada plano.

La composición `MayoraTaller30` está en Remotion Studio (`npm start`).
El timeline de GSAP incluye los trazados SVG, la cámara y las marcas de
audio. Desde la raíz del repositorio, define una carpeta de salida nueva:

```sh
export FILM_ENTRY=youtube/demo-30s-taller/index.html
export QA_DIR=output/demo-mayora-30s-taller-v01/qa
CUES_ONLY=1 npm --prefix render run film:render
SILENT=1 OUTPUT=output/demo-mayora-30s-taller-v01/borrador-30fps.mp4 npm run draft
```

Prepara la mezcla siguiendo la [guía de audio](AUDIO.md) y exporta el
máster a 60 fps nativos:

```sh
SOURCE_AUDIO=output/demo-mayora-30s-taller-v01/mix.wav \
  OUTPUT=output/demo-mayora-30s-taller-v01/Mayora-Del-chat-al-taller.mp4 npm run render
```
