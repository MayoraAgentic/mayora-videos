# Sonido de la segunda edición

La música conserva la toma instrumental electro-funk completa de la
[primera edición](../demo-30s-taller/AUDIO.md). El montaje ajusta el nivel
al encuadre y pone los efectos Small-SFX existentes en los nuevos puntos
de reconocimiento del corte. Consulta la documentación de la primera
edición para los modelos, revisiones, semillas y prompts.

| Momento | Diseño sonoro |
| --- | --- |
| Pregunta, respuesta del agente y detalle del cliente | Un mismo toque de mensaje con acentos de nivel ligeramente distintos. |
| Aparición del título | Cuatro pulsaciones secas, 50 ms después de iniciar cada subida para que las letras ya se vean. Una bajada breve de la música deja oír la escritura. |
| Envío a la bandeja | Un toque corto al iniciar el traslado. La cámara y los datos intermedios llevan el ritmo visual. |
| Solicitud recibida | Dos ataques cortos indican que la ficha llegó al taller. El estado sigue siendo «Por confirmar». |
| Cierre | La misma toma instrumental continúa bajo la marca y decae al final. |

Con Python, NumPy y FFmpeg, ejecuta desde la raíz del repo. Primero exporta
las marcas de esta composición y luego apunta el mezclador a las tomas
originales. Usa una carpeta de salida nueva al repetir la mezcla.

```sh
out=output/demo-mayora-30s-taller-v02
FILM_ENTRY=youtube/demo-30s-taller-zelios/index.html QA_DIR="$out/qa" \
  CUES_ONLY=1 npm --prefix render run film:render
python3 youtube/demo-30s-taller-zelios/mix.py \
  --cues "$out/qa/cues.json" \
  --takes output/demo-mayora-30s-taller-v01/audio-takes \
  --output "$out"
```

El mezclador reutiliza los recortes de la primera edición, ajusta el nivel
por evento y alinea el primer ataque de cada recorte. Escribe `mix.wav`,
las pistas separadas y `audio-cues.json` con sus posiciones exactas. Bajo
`output/` se conservan la mezcla y los archivos de comprobación.
