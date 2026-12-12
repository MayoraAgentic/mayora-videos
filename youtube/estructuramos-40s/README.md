# Mayora para Estructuramos Colombia

Una propuesta comercial de 40 segundos en español. La [página de la empresa](https://www.estructuramoscolombia.com/) presenta estructuras metálicas a medida, muestra una pérgola e invita a pedir cotizaciones. La demostración plantea una consulta ficticia por WhatsApp. La ubicación, las medidas y la terraza son de ejemplo. El dibujo de la pérgola es una referencia visual para el espectador. La empresa debe revisar la solicitud y preparar la cotización.

## Repetir el ejercicio con otra empresa

Selecciona GPT-6.2 Sol con razonamiento medio en Codex y usa el repositorio de videos con Mayora Creative Style y sus agentes instalados. Sustituye la URL en este encargo.

> Usa $mayora-creative-style. Crea una demo comercial personalizada de Mayora para [URL], 40 segundos, horizontal, en español. Usa gpt-6.2-sol con razonamiento medium para cada subagente de dirección, animación, sonido y revisión. Verifica la oferta pública de la empresa y elige una consulta que reconozca su equipo. Muestra cómo Mayora reúne los datos para la siguiente decisión humana. Sigue un detalle del primer mensaje hasta la bandeja comercial. Diseña una transición propia del oficio, con un acento musical que la haga legible. Revisa el montaje con audio, corrige los fallos y entrega el MP4 a 60 fps. No lo envíes a terceros.

En esta pieza, ImageGen creó la foto de la terraza y Stable Audio 3 generó los insumos sonoros. GSAP controla el movimiento, Remotion captura los fotogramas y FFmpeg codifica la entrega. La referencia de calidad es [Flora](../floristeria-40s/README.md). El [storyboard](STORYBOARD.md) describe la secuencia específica de este negocio.

## Verificar y exportar

Desde la raíz, instala las dependencias con `npm run setup` en el primer uso. Usa una carpeta nueva por revisión. En Remotion Studio la composición se llama `MayoraEstructuramos40`.

```sh
export FILM_ENTRY=youtube/estructuramos-40s/index.html
out="$PWD/output/estructuramos-40s-v02"
export QA_DIR="$out/qa"
skill="$HOME/.codex/skills/mayora-creative-style"
CUES_ONLY=1 npm run render
node "$skill/scripts/check_seek.cjs" "$FILM_ENTRY" 1920x1080 60
```

Prepara el audio según [AUDIO.md](AUDIO.md). Conserva la pista maestra junto al video para repetir la mezcla exacta.

```sh
export SOURCE_AUDIO="$out/master-audio.mp4"
OUTPUT="$QA_DIR/borrador.mp4" npm run draft
```

Revisa primero el borrador. Comprueba la lectura de la solicitud, la geometría sobre la terraza, los datos en la bandeja y el estado por cotizar.

```sh
export OUTPUT="$out/Mayora-Estructuramos.mp4"
npm run render
python3 "$skill/scripts/review_cut.py" "$OUTPUT" "$QA_DIR/cues.json" "$QA_DIR/master" --seconds 40
```
