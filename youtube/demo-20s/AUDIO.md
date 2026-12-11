# Sonido de la demo

Cama instrumental de 20 s y efectos de interfaz, sin locución. La música parte de un motivo breve de bajo, amplía el ritmo al presentar Mayora y resuelve cuando aparece la solicitud. Los sonidos de interfaz siguen las entradas de GSAP y reutilizan las familias del reel de Mayora.

| Tiempo | Acción | Sonido |
| --- | --- | --- |
| 0,30 s | Entra la consulta | Mensaje |
| 0,86 s | Consulta sin responder | Aviso suave |
| 5,62 s | Conexión con WhatsApp | Confirmación |
| 9,12 s | Responde el agente | Mensaje |
| 11,72 s | Llega el correo | Mensaje |
| 15,28 s | Aparece la solicitud | Confirmación |

## Reproducción

Se generó `music.wav` con Stable Audio 3 Small Music y SAME-S, en MLX, revisión `790793b89ddceea612be9ce42ff6830d18f6fa57`, semilla 629 y 8 pasos. La toma y la mezcla se conservan localmente en la carpeta de entrega.

Desde la raíz del repositorio, usa una carpeta de salida nueva. Se requiere Stable Audio 3 instalado, FFmpeg y NumPy.

```sh
demo_repo="$PWD"
demo_audio="$demo_repo/output/demo-mayora-20s-audio"
mkdir -p "$demo_audio"
(
  cd "${SA3_MLX:-$HOME/Developer/stable-audio-3/optimized/mlx}"
  ./sa3 --dit sm-music --decoder same-s --seconds 20 --steps 8 --seed 629 \
    --out "$demo_audio/music.wav" --prompt "$(cat "$demo_repo/youtube/demo-20s/music-prompt.txt")"
)
CUES_ONLY=1 FILM_ENTRY=youtube/demo-20s/index.html SIZE=1920x1080 DURATION=20 \
  QA_DIR="$demo_audio/qa" npm --prefix render run film:render
python3 youtube/demo-20s/mix.py "$demo_audio/qa/cues.json" "$demo_audio"
```

Usa `mix.wav` como `SOURCE_AUDIO` al exportar el MP4.
