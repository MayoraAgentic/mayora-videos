# Del chat al taller · Revisión de dirección

Demo original de 30 s en español, 1920 × 1080. Para quien atiende su negocio
por WhatsApp y necesita dar seguimiento sin perder el hilo. La escena
ilustrada conserva Taller Piñón, negocio ficticio, y la comprobación de la
[demo aprobada](../demo-30s-taller/STORYBOARD.md). El agente convierte una
consulta en una solicitud de servicio. La bandeja conserva los datos que
entregó la persona y el taller decide cuándo puede atenderla.

**CTA:** Conoce Mayora.

## Montaje

| Plano / tiempo | Lo que se entiende | Foco, composición y transición | Texto y lectura | Intención de sonido |
| --- | --- | --- | --- | --- |
| B01 · 0–4,5 | Al taller le escriben por un servicio. | Entrar directamente a una conversación de WhatsApp en primer plano. La burbuja grande manda, con capas de chat recortadas a los lados para situarla. Un detalle de freno asocia el negocio con la pregunta sin retrasarla. | «Taller Piñón». «¿Pueden revisar mis frenos?». Estable antes de 1 s y hasta 4,2 s. | Un toque de mensaje y la base, con espacio para leer. |
| B02 · 4,5–8,5 | Mayora pregunta qué bici y cuándo. | Desplazar el encuadre hacia el lado del agente. Conservar el anclaje espacial del hilo. La burbuja se asienta y el movimiento se detiene con ella. | «Agente de Mayora». «Claro. ¿Qué bici tienes y qué día te queda bien?». Estable hacia 5,3 s y durante al menos 3 s. | Mismo timbre que B01 con acento más discreto. |
| B03 · 8,5–13,5 | El cliente responde con el dato que faltaba. | Reencuadrar a la burbuja del cliente y hacer que llene el centro. Dejar leerse la oración completa antes de abrir el plano siguiente. | «Una urbana. El viernes en la tarde.». Estable hacia 9,4 s, hasta 13 s. | Tercer mensaje de la familia sonora. Mantener una pausa en efectos durante la lectura. |
| B04 · 13,5–16,5 | El mensaje pasará al taller. | El fondo de la conversación abre el plano tipográfico. «Del chat» y «al taller» se componen en dos golpes. Sostener en el centro y devolver el foco al mensaje que originó el cambio. | «Del chat al taller.». Estable hacia 14,5 s durante al menos 1,5 s. | Dos toques secos ligados a lo que aparece, sin tapar el motivo musical. |
| B05 · 16,5–23,5 | Los datos de la conversación llegan juntos a una solicitud. | Regresar a la burbuja reconocible. Destacar sus palabras, conservarlas como fichas legibles y seguirlas hasta una tarjeta prefigurada a la derecha. Usar trazado o barrido SVG y reencuadre continuo. Cerrar sobre la misma tarjeta, con continuidad de posición y forma. | «Frenos» · «Urbana» · «Viernes, tarde». Los valores se repiten en la tarjeta. | Un gesto de transferencia cuando empieza el viaje. Sin un efecto distinto por cada dato. |
| B06 · 23,5–27,5 | El equipo recibió la solicitud y confirma disponibilidad. | Plano quieto y frontal del resultado. Centrar la tarjeta con espacio a los bordes. La etiqueta de estado es visible junto a los datos. | «Revisión de frenos». «Bicicleta», «Urbana». «Preferencia», «Viernes, tarde». «Por confirmar». «El taller confirma disponibilidad.». Estable hacia 23,8 s y al menos 3,5 s. | Confirmación al entrar la solicitud en la bandeja. |
| B07 · 27,5–30 | Identidad de Mayora y siguiente paso. | Corte a marca sobre un único fondo. Mantener el centro que fijó la tarjeta. | Símbolo, «Mayora» y «Conoce Mayora» hasta el último fotograma. | Cierre instrumental. |

Los tiempos son anclas de dirección. Usar las marcas exportadas por GSAP
para montar los efectos, y ajustar las pausas de lectura si cambia el corte.

## Cuadros de composición

Cada marco representa el área horizontal. Los bordes abiertos indican capas
que pueden salir de cuadro. Mantener dentro del área segura todos los textos
necesarios para entender el ejemplo.

```text
B01  CONTEXTO                  B02  PREGUNTA                  B03  RESPUESTA
┌────────────────────────┐    ┌────────────────────────┐    ┌────────────────────────┐
│ Taller Piñón · WhatsApp │    │  hilo previo · · →     │    │       hilo · ·         │
│ ┌───────────────────┐   │    │    ┌─────────────────┐ │    │ ┌────────────────────┐ │
│ │ ¿Pueden revisar   │   │    │    │  Agente Mayora  │ │    │ │ Una urbana.        │ │
│ │ mis frenos?       │   │    │    │  ¿Qué bici...?  │ │    │ │ El viernes tarde.  │ │
│ └───────────────────┘ ◌ │    │ ◌  └─────────────────┘ │    │ └────────────────────┘ │
└────────────────────────┘    └────────────────────────┘    └────────────────────────┘

B04  TÍTULO                   B05  TRANSFERENCIA              B06  RESULTADO
┌────────────────────────┐    ┌────────────────────────┐    ┌────────────────────────┐
│                        │    │ chat         bandeja   │    │    ┌───────────────┐   │
│        Del chat        │    │ ┌──────┐    ┌────────┐ │    │    │ Revisión...   │   │
│        al taller.      │    │ │datos│───▶│solicitud│ │    │    │ Urb. · Vie.    │   │
│                        │    │ └──────┘    └────────┘ │    │    │ Por confirmar │   │
└────────────────────────┘    └────────────────────────┘    │    └───────────────┘   │
                                                            └────────────────────────┘

B07  CIERRE
┌────────────────────────┐
│                        │
│         ◇ Mayora       │
│       Conoce Mayora    │
│                        │
└────────────────────────┘
```

## Diseño y referencias

- Papel cálido, oliva de Mayora e Inter Regular. En B01 a B03, una capa
  secundaria aporta profundidad a la conversación sin competir con el
  texto. B04 permite pasar a contraste alto. B05 a B06 cambian del detalle
  móvil al plano tranquilo del equipo, con la superficie de la tarjeta
  como anclaje.
- Zelios describe para Teamble una demostración directa que puede leerse
  sin locución. Se adapta al comienzo en el chat y al puente tipográfico.
  [Caso Teamble](https://zelios.agency/customer-stories/teamble-project/)
- Su caso Supahub ordena las escenas según el flujo del producto. El
  equivalente aquí es consulta, respuesta y solicitud recibida.
  [Caso Supahub](https://zelios.agency/customer-stories/supahub-project/)
- Su caso Helio documenta capas 2D y 3D y sonido creado para los pasos del
  relato. Se adapta mediante profundidad de capas 2D y efectos puntuales en
  el movimiento de la interfaz. [Caso Helio](https://zelios.agency/customer-stories/how-our-3d-video-and-smart-distribution-aided-helio/)
