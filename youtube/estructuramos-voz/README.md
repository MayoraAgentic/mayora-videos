# Estructuramos Colombia · 60 segundos

Propuesta ilustrativa de atención por WhatsApp. La persona que cotiza recibe la foto original, la ubicación y las medidas. La pérgola dibujada es una referencia visual. El borrador de seguimiento sigue en manos del asesor.

[Guion y dirección](STORYBOARD.md) · [Producción de sonido](AUDIO.md)

La versión instrumental funciona de manera autónoma. La narración de Lina se generó en el plan gratuito de ElevenLabs y queda para evaluación privada. Para una entrega comercial con esa voz, generar una nueva locución con licencia comercial y volver a sincronizar las frases. Consultar las [condiciones de ElevenLabs](https://elevenlabs.io/terms-of-use).

## Producción

Astra 6.3 con esfuerzo medio para dirección y revisión, bajo para animación y sonido. La composición utiliza la imagen de la [demo original](../estructuramos-40s/terraza.png). Mantener ambas carpetas juntas.

Desde la raíz del repositorio, instalar las dependencias con `npm run setup` en el primer uso. Usar una carpeta nueva por revisión.

```sh
out="$PWD/output/estructuramos-voz-v02"
export FILM_ENTRY=youtube/estructuramos-voz/index.html QA_DIR="$out/qa"
node youtube/estructuramos-voz/check.cjs
CUES_ONLY=1 npm run render
SILENT=1 OUTPUT="$QA_DIR/draft.mp4" npm run draft
```

Revisar el borrador con la mezcla antes de cerrar el montaje. Preparar las pistas con la guía de sonido y exportar el video una vez para las dos mezclas.

```sh
SILENT=1 OUTPUT="$QA_DIR/picture.mp4" npm run render
for track in master-audio voice-audio; do
  ffmpeg -n -i "$QA_DIR/picture.mp4" -i "$out/$track.mp4" -map 0:v -map 1:a -c copy -movflags +faststart "$out/$track-final.mp4"
  python3 "$HOME/.codex/skills/mayora-creative-style/scripts/review_cut.py" "$out/$track-final.mp4" "$QA_DIR/cues.json" "$QA_DIR/$track" --seconds 60
done
```
