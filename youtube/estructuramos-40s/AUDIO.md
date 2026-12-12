# Estructuramos Colombia · Banda sonora

Una toma instrumental continua acompaña los 40 segundos. La guitarra,
el bajo y la percusión dejan espacio para la escritura. Los acentos
medidos de la toma 628 caen en 5,50 s para el título, 13,00 s para la
revelación de la terraza y 28,50 s para el arribo a la bandeja.
El arreglo cierra con una cola que acompaña la marca. La pieza es
instrumental y usa efectos puntuales.

| Plano | Acción visible | Ataque en v01 |
| --- | --- | --- |
| E01 | Escritura de la consulta y toque de enviar | 16 teclas entre 0,39 y 2,40 s · envío en 3,40 s |
| E02 | Título editorial | Música en 5,50 s |
| E03 | Mensajes y foto adjunta | Mismo toque en 8,33 s, 10,03 s y 11,23 s |
| E04 | La foto se amplía y se completa el dibujo | Música en 13,00 s · encaje metálico en 16,37 s |
| E05 | Mensaje de entrega al equipo | Mismo toque en 19,53 s |
| E06 | La ficha se desprende y empieza a viajar | Roce en 24,12 s |
| E07 | Arribo a la bandeja | Música y primer tono en 28,50 s · segundo tono en 28,58 s |
| E08 | Firma de Mayora | Cola del arreglo desde 36,50 s |

El doble tono indica que el equipo recibió la solicitud. Su estado en la
bandeja es «Por cotizar». Los clics marcados en la escritura siguen el
ritmo de 48 caracteres. El JSON de salida guarda los ataques exactos y
el inicio de cada clip a 48 kHz.

## Insumos

Los insumos provienen de [Stable Audio 3](https://github.com/Stability-AI/stable-audio-3)
con MLX, commit `790793b89ddceea612be9ce42ff6830d18f6fa57`, y pesos
`30cb2644da54bfa63275d1bc7f1fa67fc718680f`. Se conservaron las tomas
originales en `audio-takes/` bajo la ruta de entrega.

| Fuente | Prompt | Modelo | Duración | Semilla |
| --- | --- | --- | --- | --- |
| `music-628.wav` | [Música](music-prompt-v03.txt) | `sm-music` | 40 s | 628 |
| `fit-707.wav` | [Encaje](fit-prompt.txt) | `sm-sfx` | 3 s | 707 |
| `reveal-652.wav` | [Roce](reveal-prompt.txt) | `sm-sfx` | 3 s | 652 |

Se compararon tres versiones del prompt musical y varias semillas de
40 segundos. Se eligió 628 por sus acentos en la ampliación y el arribo
y por su contraste respecto al chat. Para el encaje, la toma 707
permitió aislar un ataque con una cola más corta que la 515. Para el
roce, la toma 652 dejó un tramo de fricción más limpio que la 402 antes
del golpe de la pieza. La mezcla conserva ese tramo de la 652.

Se reutilizan cuatro muestras del taller Piñón. Los WAV originales se
pueden conservar o regenerar con los [parámetros del taller](../demo-30s-taller/AUDIO.md)
y sus [prompts de efectos](../demo-30s-taller/sfx-prompts.json).
Son `typing-903.wav`, `transfer-919.wav`, `message-901.wav` y
`confirm-911.wav`.

## Reproducir

Desde la raíz del repo, define `SA3_MLX` con la ruta a
`optimized/mlx` de Stable Audio 3. Exporta las marcas GSAP de la
revisión con el [comando de captura](README.md#verificar-y-exportar).
Si tienes los WAV originales, usa esas tomas para repetir la mezcla.

```sh
src="$PWD/youtube/estructuramos-40s"
out="$PWD/output/estructuramos-40s-v02"
takes="$out/audio-takes"
mkdir -p "$takes"
(
  cd "$SA3_MLX" || exit 1
  ./sa3 --dit sm-music --decoder same-s --seconds 40 --steps 8 --seed 628 \
    --prompt "$(cat "$src/music-prompt-v03.txt")" --out "$takes/music-628.wav"
  ./sa3 --dit sm-sfx --decoder same-s --seconds 3 --steps 8 --seed 707 \
    --prompt "$(cat "$src/fit-prompt.txt")" --out "$takes/fit-707.wav"
  ./sa3 --dit sm-sfx --decoder same-s --seconds 3 --steps 8 --seed 652 \
    --prompt "$(cat "$src/reveal-prompt.txt")" --out "$takes/reveal-652.wav"
)

palette="$PWD/output/demo-mayora-30s-taller-v01/audio-takes"
python3 "$src/mix.py" --cues "$out/qa/cues.json" --takes "$takes" \
  --palette "$palette" --output "$out"

ffmpeg -n -i "$out/mix.wav" -map 0:a:0 -vn \
  -af 'loudnorm=I=-16:TP=-2.4:LRA=9,volume=-0.5dB,afade=t=in:st=0:d=0.025' \
  -ar 48000 -c:a aac -b:a 256k -t 40 "$out/master-audio.mp4"
ffmpeg -hide_banner -nostats -i "$out/master-audio.mp4" \
  -af ebur128=peak=true -f null -
```

La mezcla guarda las ediciones en `fx-ready/`, la música y los efectos
en WAV independientes y su suma en `mix.wav`. Todos los WAV se escriben
a 48 kHz estéreo y 24 bits. Los recortes, filtros, fundidos, ganancias y
ajustes de música están en [mix.py](mix.py). La entrada al render es
`master-audio.mp4`, que permite conservar el AAC sin recodificar.
La pista AAC de v01 dura 40,000 s y mide −15,9 LUFS integrados y
−2,8 dBTP.
