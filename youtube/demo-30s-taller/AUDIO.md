# Música y efectos

La banda sonora es una toma instrumental continua de Stable Audio 3
Small-Music. Los efectos independientes de Stable Audio 3 Small-SFX marcan
la llegada de mensajes, la escritura del título, el envío de los datos y
la aparición de la solicitud. Los mensajes reutilizan la misma muestra.
La confirmación sonora corresponde a la recepción de la solicitud en la
bandeja, donde el estado sigue siendo «Por confirmar».

## Insumos reproducibles

En [Stable Audio 3](https://github.com/Stability-AI/stable-audio-3), este
montaje utilizó el commit `790793b89ddceea612be9ce42ff6830d18f6fa57` y la
revisión de pesos `30cb2644da54bfa63275d1bc7f1fa67fc718680f`.
Genera desde `optimized/mlx` con `./sa3`, el prompt indicado abajo y los
argumentos `--decoder same-s --steps 8`. Escribe los WAV con `--out` en
una carpeta ignorada bajo `output/`.

| Archivo de entrada | Prompt | `--dit` | `--seconds` | `--seed` |
| --- | --- | --- | --- | --- |
| `music-517.wav` | [Música instrumental](music-prompt.txt) | `sm-music` | 30 | 517 |
| `message-901.wav` | [Efectos](sfx-prompts.json), `message` | `sm-sfx` | 3 | 901 |
| `typing-903.wav` | [Efectos](sfx-prompts.json), `typing` | `sm-sfx` | 3 | 903 |
| `confirm-911.wav` | [Efectos](sfx-prompts.json), `confirm` | `sm-sfx` | 3 | 911 |
| `transfer-919.wav` | [Efectos](sfx-prompts.json), `transfer` | `sm-sfx` | 3 | 919 |

## Montaje

Con Python, NumPy y FFmpeg, ejecuta desde la raíz después de [exportar las
marcas del timeline](README.md). Cada ejecución se guarda en una carpeta
nueva o vacía.

```sh
out=output/demo-mayora-30s-taller-v01
python3 youtube/demo-30s-taller/mix.py \
  --cues "$out/qa/cues.json" --takes "$out/audio-takes" --output "$out"
```

El script extrae los ataques, aplica fundidos cortos y baja brevemente la
música para dar espacio a los efectos. Guarda la mezcla estéreo a 48 kHz,
dos pistas separadas y el JSON de los acentos. El render normaliza el nivel
del MP4. Al revisar, comprueba tanto los picos como la sincronía contra
imagen, en especial la escritura y la llegada de la solicitud.
