# Mayora Demo

Repositorio de trabajo para crear demos de producto, reels y piezas comerciales
de Mayora. Las composiciones usan HTML y GSAP. Las demos horizontales también
usan React. Comparte el repositorio junto con el ZIP de **Mayora Creative Style**.
La skill reúne los criterios de guion, diseño, cámara, lectura, sonido y entrega.
Usa el repo para ejecutar y versionar cada pieza.

## Empieza aquí

Instala Node.js 22 o 24, Python 3 y FFmpeg. En macOS con Homebrew puedes instalar
FFmpeg con `brew install ffmpeg`. Desde la raíz del clon:

```sh
npm --prefix render ci
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install numpy
npm --prefix render run check
npm --prefix render run reel:preview
```

Puppeteer instala el navegador para captura. Las vistas previas guardan
fotogramas y funcionan sin pistas de audio. Para probar el reel como video en
un clon limpio:

```sh
SILENT=1 OUTPUT=output/reel-ensayo-v01.mp4 npm --prefix render run reel:draft
```

| Pieza | Origen | Guía |
| --- | --- | --- |
| Demo general | `Mayora General.html` | [Escenas, mezcla y exportación](render/GENERAL-DEMO.md) |
| Demo de venta | `Mayora Intro.html` | [Escenas, audio y exportación](render/SALES-DEMO.md) |
| Reel de presentación | `reel/index.html` | [Previsualizar, mezclar y exportar](reel/README.md) |
| Pieza nueva | HTML en su propia carpeta | [Contrato de captura y comandos](render/README.md#piezas-nuevas) |

## Trabajar con el equipo

1. Pide al agente que use **Mayora Creative Style** y dale el objetivo, el público,
   el formato, la duración y la llamada a la acción. Para instalar la skill en
   Codex, descomprime el ZIP en `~/.codex/skills/` y verifica que exista
   `~/.codex/skills/mayora-creative-style/SKILL.md`.
2. Abre una rama por pieza o revisión, por ejemplo
   `codex/reel-presentacion-v02`. Para una pieza nueva guarda juntos el HTML,
   CSS, línea de tiempo GSAP y recursos propios. Reutiliza las fuentes y
   librerías de `render/vendor/`.
3. Revisa fotogramas y un borrador a **30 fps**. Comprueba encuadre, legibilidad y
   tiempos. Mezcla con el corte definido y revisa los efectos frente a la música.
4. Exporta a un nombre nuevo en `output/`, como
   `mayora-reel-presentacion-v02-master-60fps.mp4`. El máster se captura a
   **60 fps nativos** y densidad **2×** por defecto cuando el destino lo permite.
   Reproduce el MP4 y comprueba dimensiones, duración y audio con `ffprobe`.
5. Versiona el código y comparte el MP4 en la carpeta de entregas del equipo.
   En la descripción del PR o la ficha de entrega registra versión, commit,
   archivo, formato y origen de audio. Si usas Stable Audio, añade modelo,
   revisión, prompt y semilla. Guarda también la toma elegida o mezcla aprobada
   junto a la entrega si el equipo necesita poder reeditarla.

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
