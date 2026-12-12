# Un ramo para mamá

Anuncio en español de 40 segundos, formato 16:9. Flora es una floristería
ficticia. El usuario pide flores por WhatsApp y Mayora prepara la solicitud
para que la tienda confirme la entrega. La interfaz, el precio en pesos
colombianos y el catálogo son ilustrativos.

## Cómo se construyó

El [guion técnico](STORYBOARD.md) divide la acción en ocho planos. El
anuncio de ChatGPT para bienes raíces que se usó como referencia alterna
la interfaz con detalles a pantalla completa y deja espacio en la música
para la acción. Aquí el detalle es una foto original de tulipanes creada
con ImageGen. La misma imagen pasa del catálogo al chat y a la bandeja.
Las palabras del cliente se convierten en la dedicatoria.

Los pétalos SVG, el encuadre de la foto y el texto dependen de una única
línea de tiempo de GSAP. Remotion controla el tiempo de cada fotograma.
La mezcla combina una toma de Stable Audio 3 Small-Music, efectos de
Small-SFX y el sonido de papel de la tarjeta. El anuncio de referencia
no forma parte de los archivos de producción.

## Reproducir la pieza

Desde la raíz del repositorio, ejecuta `npm run setup` en el primer uso.
Define una ruta nueva para cada edición. El nombre en Studio es
`MayoraFlora40`.

```sh
export FILM_ENTRY=youtube/floristeria-40s/index.html
out="$PWD/output/floristeria-40s-v02"
export QA_DIR="$out/qa"
node youtube/floristeria-40s/check.cjs
node "$HOME/.codex/skills/mayora-creative-style/scripts/check_seek.cjs" "$FILM_ENTRY"
CUES_ONLY=1 npm run render
```

Sigue la [guía de mezcla](AUDIO.md) con esa misma carpeta para obtener
`master-audio.mp4`. Conserva el audio usado en una entrega si necesitas
reconstruirla con exactitud. Las semillas ayudan a repetir la generación
y el resultado puede cambiar según los pesos y el entorno.

```sh
export SOURCE_AUDIO="$out/master-audio.mp4"
OUTPUT="$QA_DIR/borrador.mp4" npm run draft
```

Revisa el envío, la entrada al catálogo, la pausa al mostrar el ramo y
la escritura de la tarjeta con audio. Cuando el montaje esté listo,
exporta a 60 fps y verifica el MP4 completo.

```sh
export OUTPUT="$out/Mayora-Flora-40s.mp4"
npm run render
python3 "$HOME/.codex/skills/mayora-creative-style/scripts/review_cut.py" \
  "$OUTPUT" "$QA_DIR/cues.json" "$QA_DIR/master" --seconds 40
```

Abre `qa/master/review.md` y comprueba la entrada y salida de cada gesto.
Confirma que la tarjeta se lee sin pausar y que la bandeja deja la
entrega por confirmar.
