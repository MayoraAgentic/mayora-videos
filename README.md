# Mayora Demo

Dos demos animadas con HTML, React y GSAP. La [demo general](render/GENERAL-DEMO.md)
presenta el producto con un ejemplo de cotización. La [demo de venta](render/SALES-DEMO.md)
muestra un piloto de atención al cliente y su oferta comercial.

## Reproducir y exportar

Abre `Mayora General.html` o `Mayora Intro.html` para revisar la animación.
Para exportar con audio, instala Node.js, Python 3 con NumPy y FFmpeg. Puppeteer
instala Chromium mediante `npm ci`.

```sh
cd render
npm ci
npm run general:check
npm run general:render
```

Para la demo de venta, usa `sales:check` y `sales:render`. Ambos renders generan
su audio a partir del código. Consulta los [comandos de render](render/README.md).

## Qué va en Git

| Incluimos | Dejamos fuera |
| --- | --- |
| HTML, componentes, CSS, textos, escenas y tiempos GSAP | MP4 de entrega y pruebas, WAV generados, fotogramas y capturas de revisión |
| Scripts de render, generación de audio y verificación | Dependencias instaladas, cachés, metadatos de macOS y registros locales |
| Manifiestos, lockfiles, documentación y recursos que usa la demo, como SVG, fuentes y bibliotecas locales | Copias de seguridad, materiales sin uso en la demo, documentos de clientes y archivos de entorno |

Si un recurso original es imprescindible para reproducir la demo y no se puede
generar, registra su origen y añade únicamente el archivo que usa el proyecto.
Revisa `git diff --cached --stat` antes de cada commit y agrega las rutas explícitamente.

## Versiones de la demo

Versiona los cambios de guion, animación y render mediante commits. Exporta cada
entrega a un nombre distinto bajo `output/` para conservar las versiones aprobadas.
Por ejemplo, desde la raíz del proyecto:

```sh
OUTPUT=output/Mayora-General-Demo-55s-v3.mp4 npm --prefix render run general:render
```

Si una entrega necesita conservar exactamente la pista de una versión aprobada,
usa `SOURCE_AUDIO` para indicar su MP4 local. Conserva o comparte ese archivo fuera
de Git y anota el commit que produjo la entrega. Antes de entregar, revisa el
video a velocidad normal y comprueba que los textos se puedan leer sin pausar.
