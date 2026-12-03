# Demos de YouTube

Las tres demos comparten estilos y animaciones en `film.css` y `film.js`.
Los guiones, tiempos y mensajes están en `data.js`. Cada HTML selecciona una
historia. Para una pieza nueva, usa estas composiciones como base y adapta
también los encuadres de cámara y sus tiempos en `film.js`.

Desde la raíz, tras instalar las dependencias del README principal, comprueba
una composición sin depender de una pista musical:

```sh
FILM_ENTRY=youtube/recomendar.html SIZE=1920x1080 DURATION=29 \
  TIMES=0,5,15,26 QA_DIR=output/youtube/qa npm --prefix render run film:preview
```

Para reproducir las mezclas de ejemplo, `bash youtube/music.sh` genera las pistas
con Stable Audio 3 Small-Music en Apple Silicon. Configura `SA3_MLX` si lo
instalaste en otra ruta. `python3 youtube/render.py` mezcla las pistas con los
efectos de interfaz y exporta los másteres en `output/youtube/`. Para una pieza
nueva puedes usar un WAV autorizado y el comando general de render.
