# Flora · Banda sonora

La pieza conserva una sola toma instrumental de 40 segundos. El pulso de
120 BPM deja espacio para la escritura, acentúa la foto del ramo en 13,01 s
y hace una pausa natural para la respuesta de Mayora. La batería y los
metales entran con más fuerza hacia el segundo 16. La mezcla reduce el
brillo al aparecer la tarjeta, recupera el arreglo completo en la bandeja
y deja que los metales cierren la frase. Sin locución ni audio del anuncio
de referencia.

El envío y el filtro usan el mismo clic. Las dos respuestas comparten un
sonido corto. El roce de papel acompaña la entrada de la dedicatoria. El
doble tono señala la recepción de la solicitud en la bandeja de Flora.
La entrega sigue pendiente de confirmación.

## Reproducir los insumos

Usamos [Stable Audio 3](https://github.com/Stability-AI/stable-audio-3)
en MLX, commit `790793b89ddceea612be9ce42ff6830d18f6fa57`,
con los pesos locales `30cb2644da54bfa63275d1bc7f1fa67fc718680f`.
Se eligió la toma 738 por la sincronía del bajo y la pausa con la
fotografía y la respuesta. La toma 281 de papel dejó un gesto más breve
y limpio que la 468.

Desde la raíz del repo, define `SA3_MLX` con la ruta de `optimized/mlx`.
Usa una carpeta de revisión nueva bajo `output/`. Si ya tienes las tomas
originales, puedes usarlas directamente.

```sh
src="$PWD/youtube/floristeria-40s"
out="${out:-$PWD/output/floristeria-40s-v02}"
takes="$out/audio-takes"
mkdir -p "$takes"
(
  cd "$SA3_MLX" || exit 1
  ./sa3 --dit sm-music --decoder same-s --seconds 40 --steps 8 --seed 738 \
    --prompt "$(cat "$src/music-prompt.txt")" --out "$takes/music-738.wav"
  ./sa3 --dit sm-sfx --decoder same-s --seconds 3 --steps 8 --seed 281 \
    --prompt "$(cat "$src/paper-prompt.txt")" --out "$takes/paper-281.wav"
)
```

Para los cuatro sonidos de interfaz, conserva o regenera las tomas
`message-901.wav`, `typing-903.wav`, `confirm-911.wav` y `transfer-919.wav`
con los [prompts y parámetros del taller](../demo-30s-taller/AUDIO.md).
No se necesita la música del taller.

## Mezclar contra imagen

Después de exportar las marcas GSAP a `qa/cues.json`, usa Python, NumPy y
FFmpeg. Ajusta `palette` si tus cuatro WAV están en otra carpeta.

```sh
palette=output/demo-mayora-30s-taller-v01/audio-takes
python3 "$src/mix.py" --cues "$out/qa/cues.json" --takes "$takes" \
  --palette "$palette" --output "$out"
```

Se guardan `music-stem.wav`, `effects-stem.wav`, `mix.wav` en PCM estéreo
de 24 bits a 48 kHz y `audio-cues.json` con los ataques exactos. Revisa a
velocidad normal la escritura y el envío, el título, la entrada del papel
y la recepción. Si cambia el mensaje inicial, ajusta los grupos de teclas
a su longitud. Aquí se distribuyen 15 golpes en 36 divisiones de tiempo.
Verifica el nivel y los picos en el AAC del MP4 final.

## Máster para el MP4

Al codificar la mezcla a 48 kHz, el primer golpe generaba un pico de
+0,7 dBTP a los 13 ms. Un fundido de 27 ms **después** de normalizar
conservó el ataque y dio −16,0 LUFS integrados y −1,4 dBTP en el AAC de
prueba. El valor del limitador por sí solo no predice el pico del AAC.

```sh
ffmpeg -n -i "$out/mix.wav" -map 0:a:0 -vn \
  -af 'loudnorm=I=-16:TP=-2:LRA=9,afade=t=in:st=0:d=0.027' \
  -ar 48000 -c:a aac -b:a 256k -t 40 "$out/master-audio.mp4"
ffmpeg -hide_banner -nostats -i "$out/master-audio.mp4" \
  -af ebur128=peak=true -f null -
```

Usa `master-audio.mp4` como entrada de audio del render, o copia ambas
pistas con FFmpeg si ya tienes la película. Así el AAC pasa al archivo
final sin una segunda normalización ni recodificación.

```sh
ffmpeg -n -i "$video" -i "$out/master-audio.mp4" \
  -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "$destino"
```
