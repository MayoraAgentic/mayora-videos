# Mayora Demo

Repositorio de trabajo para crear demos de producto, reels y piezas comerciales
de Mayora. Remotion centraliza el catálogo, la previsualización y la
exportación. GSAP controla la cámara, las transiciones y los componentes
de cada demo. El ZIP de **Mayora Creative Style** incluye una copia del código base.
La skill reúne los criterios de guion, diseño, cámara, lectura, sonido y entrega.
Usa el repo para ejecutar y versionar cada pieza.

## Consigue el código base

- **Con Git:** clona el [repositorio público](https://github.com/kssgarcia/mayora-videos)
  con `git clone https://github.com/kssgarcia/mayora-videos.git`. Para actualizar
  una copia de trabajo limpia, entra al repo y ejecuta `git switch main` y
  `git pull --ff-only origin main`.
- **Sin Git:** descomprime el ZIP de la skill y copia
  `mayora-creative-style/assets/mayora-videos/` a tu espacio de trabajo. Allí
  está este README y el código de partida. También puedes descargar el
  [ZIP de main](https://github.com/kssgarcia/mayora-videos/archive/refs/heads/main.zip)
  para tomar el código público más reciente.

## Empieza aquí

Instala Node.js 22.12 o 24, Python 3 y FFmpeg. En macOS con Homebrew puedes instalar
FFmpeg con `brew install ffmpeg`. Desde la raíz de la copia de trabajo:

```sh
npm run setup
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install numpy
npm run check
npm start
```

En Studio aparecen las demos de venta, general, Instagram y «Agente desde
cero». Studio recarga la composición al guardar archivos de origen. Usa
`npm run preview` para guardar fotogramas, `npm run draft` para un
borrador a 30 fps y `npm run render` para exportar el máster. Para probar el reel
sin pista en una copia limpia:

```sh
SILENT=1 OUTPUT=output/reel-ensayo-v01.mp4 npm --prefix render run reel:draft
```

| Pieza | Origen | Guía |
| --- | --- | --- |
| Demo general | `Mayora General.html` | [Escenas, mezcla y exportación](render/GENERAL-DEMO.md) |
| Demo de venta | `Mayora Intro.html` | [Escenas, audio y exportación](render/SALES-DEMO.md) |
| Reel de presentación | `reel/index.html` | [Previsualizar, mezclar y exportar](reel/README.md) |
| Agente desde cero | `youtube/agent-from-scratch/index.html` | [Reproducción en Remotion](youtube/agent-from-scratch/remotion/README.md) |
| Demos de YouTube | `youtube/*.html` | [Guiones y exportación](youtube/README.md) |
| Pieza nueva | HTML en su propia carpeta | [Contrato de captura y comandos](render/README.md#piezas-nuevas) |

## Trabajar con el equipo

1. Pide al agente que use **Mayora Creative Style** y dale el objetivo, el público,
   el formato, la duración y la llamada a la acción. Para instalar la skill en
   Codex, descomprime el ZIP en `~/.codex/skills/` y verifica que exista
   `~/.codex/skills/mayora-creative-style/SKILL.md`.
2. Abre una rama por pieza o revisión, por ejemplo
   `codex/reel-presentacion-v02`. Para una pieza nueva parte de `reel/` en vertical o de `youtube/` en horizontal. Guarda juntos el HTML,
   CSS, línea de tiempo GSAP y recursos propios. Reutiliza las fuentes y
   librerías de `render/vendor/`.
3. Recorre el montaje en Remotion Studio y revisa un borrador a **30 fps**. Comprueba encuadre, legibilidad y
   tiempos. Mezcla con el corte definido y revisa los efectos frente a la música.
4. Exporta a un nombre nuevo en `output/`, como
   `mayora-reel-presentacion-v02-master-60fps.mp4`. El máster se captura a
   **60 fps nativos** y densidad **2×** por defecto cuando el destino lo permite.
   Reproduce el MP4 y comprueba dimensiones, duración y audio con `ffprobe`.
5. Vincula el código, el máster y el audio según la guía de abajo.

## Versiones y entregas

Cada commit conserva el código y los recursos versionados en ese momento.
Puedes volver a ese punto del historial para retomar la edición. Una entrega
aprobada combina esa versión del código con los archivos que el equipo
necesita para reproducirla o reeditarla.

1. **Guarda el código en Git.** Registra los cambios que afectan al render
   antes de exportar el máster. Si ya exportaste con cambios locales, registra
   esa versión exacta del código antes de atribuirle el archivo. Para una
   entrega aprobada puedes ponerle un tag al commit, como
   `reel-presentacion-v02`. Comparte la rama y el tag en el remoto del equipo
   cuando esté configurado. Un commit que solo existe en tu Mac depende de
   esa copia local.
2. **Guarda el video y el audio en la carpeta de entregas.** Conserva el MP4
   aprobado y la mezcla WAV si quieres reutilizar exactamente ese sonido
   en otro montaje. Si vas a reeditar la música y los efectos por separado,
   guarda también la toma musical elegida. Conserva el modelo, la revisión,
   el prompt y la semilla cuando uses música generada.
3. **Deja una ficha junto al máster.** Registra la pieza y su versión, el
   hash completo del commit, el tag si lo hay, los enlaces al MP4 y al
   audio, el comando de render y el formato (resolución, fps y duración).
   Si el equipo usa GitHub Releases, puede publicar los archivos de entrega
   ahí con el mismo tag.

Para recuperar el código de una entrega etiquetada y empezar a trabajar en ella:

```sh
git fetch --tags
git switch -c reel-presentacion-reedicion reel-presentacion-v02
```

`git fetch --tags` aplica cuando el repositorio tiene un remoto compartido.
Si solo tienes el hash, úsalo en lugar del tag. Para ver exactamente lo que
se entregó, abre el MP4 guardado en la ficha.

## Qué va en Git

| Incluimos | Dejamos fuera |
| --- | --- |
| Guion, composición, línea de tiempo, prompts, parámetros y código de mezcla | MP4, WAV generados, fotogramas, QA y entregas en `output/` |
| Scripts, manifiestos, lockfiles y documentación de reproducción | Dependencias locales, entornos, cachés y registros |
| Recursos de origen requeridos, como marcas SVG, fuentes e imágenes documentadas | Material de clientes, copias de seguridad y credenciales |

Si una pieza necesita un recurso de origen que no se puede regenerar, documenta
su procedencia y conserva solo el archivo usado. Antes del commit revisa
`git diff --cached --stat` y agrega rutas explícitas. Los comandos actuales de
exportación escriben en `output/` y rechazan un nombre ya existente.
