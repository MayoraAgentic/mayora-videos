# Sonido de la demo

La v02 usa una sola pista instrumental de 20 segundos, generada localmente en Stable Audio. La mezcla baja la música al entrar el título para darle espacio a la escritura y recupera su nivel a medida que aparece el chat. Las consultas y respuestas comparten el mismo sonido de mensaje. La solicitud que recibe el equipo tiene una confirmación de dos notas.

| Tiempo en el corte | Acción | Sonido |
| --- | --- | --- |
| 0,320 s | Entra la consulta | Mensaje |
| 0,910 s | Aparece la espera de respuesta | Toque suave |
| 4,070–4,868 s | Se escribe el título | Ocho pulsaciones breves con variaciones de acento |
| 6,960 s | Se reconoce la pantalla de chat | Recuperación del nivel musical |
| 9,240 s | Responde el agente | Mensaje |
| 12,110 s | Llega el correo | Mensaje |
| 15,230 s | La solicitud llega al equipo | Confirmación |

Los tiempos se exportan de GSAP con cada corte. Los planos que cambian de encuadre usan el movimiento y la música como transición.

## Reproducir la mezcla v02

Usa Stable Audio 3 Small-Music y SAME-S con MLX, revisión `790793b89ddceea612be9ce42ff6830d18f6fa57`, semilla 330 y 8 pasos. Desde la raíz del repositorio, con FFmpeg y NumPy instalados:

```sh
demo_repo="$PWD"
demo_audio="$demo_repo/output/demo-mayora-20s-v02"
mkdir -p "$demo_audio"
(
  cd "${SA3_MLX:-$HOME/Developer/stable-audio-3/optimized/mlx}"
  ./sa3 --dit sm-music --decoder same-s --seconds 20 --steps 8 --seed 330 \
    --out "$demo_audio/music.wav" --prompt "$(cat "$demo_repo/youtube/demo-20s/music-prompt.txt")"
)
CUES_ONLY=1 FILM_ENTRY=youtube/demo-20s/index.html SIZE=1920x1080 DURATION=20 \
  QA_DIR="$demo_audio/qa" npm --prefix render run film:render
python3 youtube/demo-20s/mix.py "$demo_audio/qa/cues.json" "$demo_audio"
```

Usa `mix.wav` como `SOURCE_AUDIO` al exportar el MP4. Conserva la pista `music.wav` si necesitas reproducir el mismo sonido en otro equipo. La mezcla WAV de esta revisión mide −16,9 LUFS integrados y −2,1 dBTP antes de la normalización del render. Para reproducir la primera versión, usa el código, los tiempos y el prompt del commit `a65da5c60014ac98b82ac55043504a8bfedc905c`.

## Reproducir la prueba v03 con Small-SFX

La v03 conserva la imagen, la música y los demás efectos de la v02. Usa
Small-SFX y SAME-S con la misma revisión de MLX y los pesos
`30cb2644da54bfa63275d1bc7f1fa67fc718680f`. Se probaron dos tomas de escritura
y tres de confirmación. Para reconstruir el corte elegido, genera las dos
tomas de teclado y la confirmación con semilla 859.

Con el máster, las marcas y la pista musical de la v02 disponibles:

```sh
demo_repo="$PWD"
demo_v02="$demo_repo/output/demo-mayora-20s-v02"
demo_sfx="$demo_repo/output/demo-mayora-20s-v03-small-sfx-rebuild"
mkdir -p "$demo_sfx/takes"
(
  cd "${SA3_MLX:-$HOME/Developer/stable-audio-3/optimized/mlx}"
  for seed in 713 737; do
    ./sa3 --dit sm-sfx --decoder same-s --seconds 3 --steps 8 --seed "$seed" \
      --out "$demo_sfx/takes/typing-$seed.wav" \
      --prompt "$(cat "$demo_repo/youtube/demo-20s/typing-prompt.txt")"
  done
  ./sa3 --dit sm-sfx --decoder same-s --seconds 2 --steps 8 --seed 859 \
    --out "$demo_sfx/takes/confirmation-859.wav" \
    --prompt "$(cat "$demo_repo/youtube/demo-20s/confirmation-prompt.txt")"
)
python3 youtube/demo-20s/edit_takes.py "$demo_v02/qa/cues.json" "$demo_sfx"
python3 youtube/demo-20s/mix.py "$demo_v02/qa/cues.json" "$demo_sfx" \
  --music "$demo_v02/music.wav" \
  --typing-sfx "$demo_sfx/typing-small-sfx.wav" \
  --confirmation-sfx "$demo_sfx/confirmation-small-sfx.wav"
ffmpeg -n -i "$demo_v02/Mayora-Demo-20s-v02.mp4" -i "$demo_sfx/mix.wav" \
  -map 0:v:0 -map 1:a:0 -c:v copy -af loudnorm=I=-16:TP=-1.5:LRA=9 \
  -c:a aac -b:a 256k -movflags +faststart -t 20 "$demo_sfx/Mayora-Demo-20s-v03-Small-SFX.mp4"
```

La edición recorta y nivela ataques aislados para seguir la escritura de
4,070 a 4,868 s. La confirmación se coloca en 15,230 s. Conserva las tomas
seleccionadas y la mezcla de la entrega si necesitas reconstruir el mismo
sonido con otra versión del modelo.
