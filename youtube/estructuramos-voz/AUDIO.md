# Una pérgola en Envigado · Sonido v01

Las dos mezclas siguen el corte de 60 s de `MayoraEstructuramos60`.
La versión con voz usa **ElevenLabs, Lina Colombian Warm & Confident v4, plan gratuito, solo para evaluación privada**.
Para publicación con voz hace falta una grabación autorizada para el uso previsto y ajustar los cortes de [mix.py](mix.py) a sus pausas.

| AAC estéreo a 48 kHz y 256 kb/s | Duración | Sonoridad integrada | Pico real |
| --- | ---: | ---: | ---: |
| `master-audio.mp4` · música y efectos | 60,000 s | −16,1 LUFS | −2,4 dBTP |
| `voice-audio.mp4` · evaluación privada | 60,000 s | −16,0 LUFS | −2,5 dBTP |

## Marcas en segundos

| Plano | Ancla visible | Tratamiento |
| --- | --- | --- |
| E01 | Escritura 0,4–3,6 y envío 4,5 | 16 teclas, base filtrada. Clic en la pausa de voz. |
| E02 | Título 8 | Acento de la banda a 8,01 y reducción de agudos y volumen bajo la pregunta. |
| E03 | Pregunta 11,5 y respuesta 21,5. Foto 24 | Dos toques del mismo mensaje y clic más suave al adjuntar. |
| E04 | Foto a cuadro completo 26. Última lama 32 | Acento de la música a 26,01 y encaje de metal en 32. |
| E05 | Mensaje 35,8 | Tercer toque del chat. |
| E06 | Salida de la foto 39 | Roce a 39,04. |
| E07 | Arribo 42 y escritura 48,5–50,3 | Doble tono en 42 y 42,082. Acento musical en 42,01. Diez teclas sobre la base reducida. |
| E08 | Firma 53 e invitación 54 | Acento en 54,01 y cola de la banda hasta el cierre. |

Las posiciones de los ataques se calculan desde las marcas GSAP y el primer cruce del 20 % de pico de cada muestra editada. El archivo `audio-cues.json` guarda las posiciones y los doce cortes de narración. La voz conserva el tono con `atempo=0.92`. La música baja desde 40 % hasta 17,6 % durante las frases y los efectos van al 50 % en esta mezcla. En ambas pistas la correlación entre AAC decodificado y WAV en ventanas alrededor de los 35 ataques dio cero muestras de desplazamiento.

## Insumos y reproducción

Se comparó el flujo espectral en ventanas de 10 ms y la energía de las tomas completas 821, 822 y 823. Se eligió la 823 por sus ataques en el título, la terraza y la bandeja. Es una sola toma continua. La entrada del título conserva el golpe de la banda y filtra la percusión. Se reutilizan dos gestos de Estructuramos y las cuatro muestras `typing-903`, `transfer-919`, `message-901` y `confirm-911` del [taller Piñón](../demo-30s-taller/AUDIO.md).

Para reproducir desde la raíz, usar Python 3 con NumPy y FFmpeg. Conservar las tomas WAV originales para repetir la mezcla. Si faltan, usar la instalación local de [Stable Audio 3](https://github.com/Stability-AI/stable-audio-3) en `SA3_MLX` bajo `optimized/mlx`, revisión `790793b89ddceea612be9ce42ff6830d18f6fa57`, pesos `30cb2644da54bfa63275d1bc7f1fa67fc718680f`. La regeneración puede variar.

```sh
src="$PWD/youtube/estructuramos-voz"
prior="$PWD/output/estructuramos-voz-v01"
out="$PWD/output/estructuramos-voz-v02"
takes="$prior/audio-takes"
foley="$PWD/output/estructuramos-40s-v01/audio-takes"
palette="$PWD/output/demo-mayora-30s-taller-v01/audio-takes"
mkdir -p "$out/qa"
FILM_ENTRY=youtube/estructuramos-voz/index.html QA_DIR="$out/qa" CUES_ONLY=1 npm run render
```

Para regenerar en una carpeta nueva, ejecutar este bloque opcional en la misma sesión.

```sh
takes="$out/audio-takes"
foley="$takes"
mkdir -p "$takes"
(
  cd "$SA3_MLX" || exit 1
  ./sa3 --dit sm-music --decoder same-s --seconds 60 --steps 8 --seed 823 \
    --prompt "$(cat "$src/music-prompt.txt")" --out "$takes/music-823.wav"
  ./sa3 --dit sm-sfx --decoder same-s --seconds 3 --steps 8 --seed 707 \
    --prompt "$(cat "$src/fit-prompt.txt")" --out "$foley/fit-707.wav"
  ./sa3 --dit sm-sfx --decoder same-s --seconds 3 --steps 8 --seed 652 \
    --prompt "$(cat "$src/reveal-prompt.txt")" --out "$foley/reveal-652.wav"
)
```

Para generar solo música y efectos, omitir el argumento `--voice` y su ruta. El MP3 de evaluación tiene SHA-256 `9319abb9ce5f6b898a38339df95d6b99e2a28835118f65e9ac34c27aabdc0479`. Se conserva fuera de Git.

```sh
python3 "$src/mix.py" --cues "$out/qa/cues.json" --takes "$takes" \
  --palette "$palette" --foley "$foley" --output "$out" --voice "$prior/voice.mp3"
```

Las muestras editadas quedan en `fx-ready/`, junto a los WAV de música, efectos, voz y mezclas en la carpeta de revisión. Usar el AAC elegido como `SOURCE_AUDIO` al renderizar y verificar el MP4 con la imagen.
