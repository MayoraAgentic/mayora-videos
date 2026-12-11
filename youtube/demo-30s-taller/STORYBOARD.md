# Mayora · Del mensaje al taller

Demo comercial de 30 segundos, en español, horizontal 1920 × 1080. Se dirige a quien atiende un negocio por WhatsApp y necesita darle seguimiento a las consultas mientras trabaja. Taller Piñón, la conversación y la interfaz ilustrada son ficticios.

**Idea central.** Mayora convierte una consulta por WhatsApp en una solicitud que el equipo puede revisar. La prueba es ver la misma necesidad, bicicleta y fecha preferida en el chat y en la bandeja del taller. El estado «Por confirmar» muestra quién toma la decisión de disponibilidad.

## Montaje

| Plano | Tiempo | Foco, encuadre y transición | Texto visible | Sonido |
| --- | --- | --- | --- | --- |
| A01 · Consulta | 0–4,2 s | Plano abierto de una rueda de taller dibujada en SVG, encuadrada en grande. La notificación de WhatsApp toma el foco antes de que la cámara avance. Aísla el mensaje en el último tramo y conserva una pausa de lectura. | «Taller Piñón» y «¿Pueden revisar mis frenos?» (mensaje reconocible ~0,70 s). | Instrumental contenido, un toque corto cuando se reconoce el mensaje. |
| A02 · Respuesta | 4,2–7,0 s | Una forma circular toma el cuadro desde el elemento del plano anterior. Deja una pausa tipográfica centrada sobre papel. Termina la escritura hacia 5,23 s y mantén el título fijo hasta la salida. | «Del chat al taller.» | Pulsaciones agrupadas durante la aparición, con espacio en la música. |
| A03 · Conversación | 7,0–16,2 s | Encuadre macro del hilo identificado como «Asistente de Mayora», con un solo mensaje nuevo por vez. Parte de la consulta ya leída. Sigue el mensaje saliente y deja de mover la cámara cuando el texto se estabilice. El dato del viernes tiene su propio tiempo de lectura antes de pasar a la extracción. | «Claro. ¿Qué bici tienes y qué día te queda bien?» (~8,70 s). «Una urbana. El viernes en la tarde.» (~12,00 s). | La base gana movimiento al entrar al chat. Respuestas con la misma familia sonora que la notificación, a niveles secundarios. |
| A04 · La solicitud toma forma | 16,2–22,5 s | Los datos salen del hilo como una secuencia de tres campos. Sigue una señal sobre un trazado SVG con el foco en un solo plano. La llegada abre el contorno de la ficha mediante máscara o morph. Usa la misma geometría al hacer el cambio de encuadre. | «Frenos» · «Urbana» · «Viernes, tarde». Los campos aparecen progresivamente y vuelven en la ficha. | Breve textura de ensamblaje si aclara la formación de la ficha. Evita un barrido largo para la cámara y reserva la confirmación audible para la llegada. |
| A05 · Bandeja del equipo | 22,5–27,2 s | Acerca la ficha ya estable dentro de la bandeja, con jerarquía distinta a la del chat. Deja quieto el estado hasta el cierre. | «Revisión de frenos» · «Bicicleta urbana» · «Viernes en la tarde» · «Por confirmar». | Confirmación corta al ver la ficha en la bandeja (~22,60 s). Aquí se confirma la entrega de la solicitud al equipo. |
| A06 · Cierre | 27,2–30,0 s | Corta o expande un fondo oliva desde un elemento del plano anterior. Símbolo y nombre Mayora centrados. Mantén el cierre estable. | «Mayora» y «Conoce Mayora» si la marca y el CTA tienen espacio propio. | Resolución del mismo motivo, sin otro efecto si la música ya marca el corte. |

Los tiempos son de dirección. Motion debe derivar de GSAP las marcas reales de reconocimiento, en especial la escritura, las respuestas y la llegada de la solicitud. Comparar esas marcas contra los fotogramas codificados antes de cerrar el sonido.

## Secuencia SVG

El motivo circular del taller introduce la idea de movimiento con una rueda claramente reconocible y sin ruido visual. En la transferencia, aparecen los tres datos en orden y la trayectoria dibujada lleva el ojo hacia la bandeja. La señal se ve solo una vez en el trayecto. Al aterrizar, el contorno de la ficha ocupa el espacio de destino y reaparecen los mismos datos. Mantener la salida, el punto medio y la llegada distinguibles aun con el video en silencio. El texto esencial queda estable durante el tiempo de lectura.

## Diseño y referencias

Papel cálido y oliva como paleta principal, Inter Regular, símbolo oficial de Mayora en el cierre, contornos sutiles en la interfaz. La identidad de Taller Piñón se representa mediante la geometría de la rueda; evitar un encabezado persistente para que cada plano recomponga el cuadro. Adaptar de Studio Dumbar la correspondencia entre aparición visual y sonido y de NN/g el uso de movimiento para explicar un cambio de estado. [Studio Dumbar](https://studiodumbar.com/work/openai-brand-film) · [NN/g](https://www.nngroup.com/articles/animation-purpose-ux/)
