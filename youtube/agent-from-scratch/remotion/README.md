# Agente desde cero en Remotion

La composición de 60 segundos está en el catálogo compartido de [Remotion y
GSAP](../../../render/README.md). Desde la raíz del repositorio:

```sh
npm start
FILM_ENTRY=youtube/agent-from-scratch/index.html \
  SOURCE_AUDIO=output/Mayora-Agente-Desde-Cero-60s-v03.mp4 \
  OUTPUT=output/Mayora-Agente-Desde-Cero-60s-nueva-exportacion.mp4 \
  npm run render
```

En Studio, selecciona `AgentFromScratch`. La mezcla del MP4 anterior se
copia al nuevo máster para comparar ambos cortes con la misma pista.
