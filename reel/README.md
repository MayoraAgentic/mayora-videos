# Mayora · Reel de presentación

Composición vertical 9:16, 30 segundos, texto en español y cierre por DM.
Estudio Luma es un negocio ficticio usado para mostrar la interacción.

| Segundo | Acción |
| --- | --- |
| 0 | Llega una consulta que queda sin respuesta |
| 5,4 | Presentación de Mayora |
| 10,15 | Ejemplo de atención en WhatsApp |
| 21,05 | Se registra una solicitud pendiente de confirmación |
| 25 | Cierre e invitación a escribir por DM |

## Revisión y exportación

Desde la raíz del repo, con el entorno Python activo según el
[README principal](../README.md):

```sh
npm --prefix render run reel:preview
SILENT=1 OUTPUT=output/reel-presentacion-v01-borrador.mp4 npm --prefix render run reel:draft
```

Para reproducir la música original, genera `output/reel/music.wav` con Stable
Audio 3 MLX, revisión `790793b89ddceea612be9ce42ff6830d18f6fa57`, modelo
Small-Music (`sm-music`), códec `same-s`, duración de 30 segundos, ocho pasos,
semilla 304 y [este prompt](music-prompt.txt). También puedes colocar allí una
pista autorizada de 30 segundos y preparar una mezcla nueva. La mezcla extrae
los tiempos de efectos de GSAP sin capturar fotogramas.

```sh
npm --prefix render run reel:audio
OUTPUT=output/reel-presentacion-v01-master-60fps.mp4 npm --prefix render run reel:render
```

Para una revisión de imagen con una mezcla ya aprobada, usa
`SOURCE_AUDIO=output/ruta-a-la-version-aprobada.mp4` junto al comando de render.
Se copia la pista de audio de ese MP4. El máster captura a 2160×3840 y reduce a
1080×1920 con Lanczos. Los 60 fps salen de la línea de tiempo de GSAP.
