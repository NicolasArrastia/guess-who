# Mockup — Mesa de Club (rediseño visual completo)

Propuesta de dirección artística y UX/UI para Guess Who. **No modifica la app**:
son HTML autocontenidos, tokens copiados como variables y capturas de referencia.
Las mecánicas, el protocolo WebSocket, el servidor y las reglas de juego quedan intactos.

## Concepto

**Mesa de Club: una mesa después de la fiesta, impresa en serigrafía.**

Se reemplaza la atmósfera de salón oscuro (madera, fieltro verde, latón, serif y
brillos dorados) por una identidad de club nocturno impreso: noche azul ultramar,
papel hueso, bordes de tinta de 2px, sombras duras desplazadas y cuatro tintas con
un trabajo semántico cada una. Los avatares recortados de papel que ya existen en
la app encajan como stickers sobre la mesa.

- **La mesa es el escenario.** Sillas, cartas y avatares son el contenido; el resto
  es ticket, cinta y papel.
- **Tinta plana, nunca niebla.** Sin `backdrop-filter`, sin brillos, sin degradados
  suaves ni sombras difusas.
- **Un color, un trabajo.** Rosa = acción/foco. Cian = turno/reloj. Lima = anfitrión,
  puntos y éxito. Coral = peligro/salir. Lavanda = apoyo y texto secundario.
- **La noche es ultramar.** El fondo deja de ser casi negro/marrón y pasa a azul
  profundo con trama de puntos, formas recortadas y afiche tipográfico.

## Archivos

| Archivo | Qué muestra | Capturas |
| --- | --- | --- |
| `index.html` | Guía visual: concepto, paleta, tipografía, forma/movimiento, auditoría de-slop y mapa de pantallas | `guia-desktop.png` |
| `componentes.html` | Inventario de piezas reutilizables: botones, campos, controles, toasts, rol privado, asientos, cartas, reloj, pregunta, tablero y resultado | `componentes-desktop.png` |
| `login.html` | Entrada en escritorio y móvil: afiche + boleto troquelado | `login-desktop.png`, `login-mobile.png` |
| `mesa.html` | Sala en modo ¿Quién soy? con 5 jugadores, carta propia cerrada, cartas ajenas, reloj de turno y anfitrión | `mesa-desktop.png`, `mesa-mobile.png` |
| `preguntas.html` | Modo Preguntas con carta de papel, asignación en orden y spotlight en el asiento | `preguntas-desktop.png`, `preguntas-mobile.png` |
| `cartas.html` | Modo Cartas en fase de votación, opción propia bloqueada y progreso | `cartas-desktop.png`, `cartas-mobile.png` |
| `configuracion.html` | Panel de configuración de Preguntas en escritorio y hoja inferior en móvil | `configuracion-desktop.png`, `configuracion-mobile.png` |
| `README.md` | Este documento | — |

Todos los HTML incrustan fuentes (Anton, Space Grotesk, Space Mono), CSS, SVG de
iconos y avatares recortados. Se abren directo desde `file://` sin servidor ni build.

## Paleta propuesta (reemplazo de `tokens.css`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--night` | `#16133F` | Fondo principal azul ultramar |
| `--night-2` | `#211D5A` | Superficie elevada / mesa |
| `--night-3` | `#2D2870` | Dorso azul de cartas |
| `--night-deep` | `#0B0920` | Sombra dura sobre noche |
| `--ink` | `#17142E` | Tinta: bordes, texto sobre papel, sombra dura |
| `--paper` | `#FFF6E3` | Papel: tickets, cartas, paneles, modales |
| `--paper-2` | `#F1E2C4` | Papel secundario / inputs en reposo |
| `--paper-soft` | `#FFFAF0` | Papel claro para opciones |
| `--paper-line` | `#D8C6A3` | Líneas punteadas y bordes de papel |
| `--pink` | `#FF4F9A` | Acción primaria, selección, spotlight, foco en papel |
| `--pink-deep` | `#D92C76` | Presión / detalle de rosa |
| `--pink-soft` | `#FFE0EA` | Fondo de opción seleccionada |
| `--cyan` | `#5BE7FF` | Turno activo, reloj, información, foco en noche |
| `--lime` | `#D6FF4B` | Anfitrión, puntos, éxito, foco/objetivo |
| `--coral` | `#FF6B4A` | Peligro, salir, limpiar, último lugar |
| `--lavender` | `#C3BDF5` | Texto de apoyo sobre noche |
| `--muted-night` | `#9A94D4` | Texto secundario sobre noche |
| `--muted-paper` | `#746A91` | Texto secundario sobre papel |

Tono de avatares: se conservan los 9 nombres de `AVATAR_COLORS`
(`coral`, `mandarina`, `miel`, `lima`, `menta`, `turquesa`, `cielo`, `lavanda`,
`rosa`) y se re-mapean a glaseados de la nueva paleta; el personaje de papel usa
`--paper`, `--paper-2` e `--ink`.

Proporción recomendada: **~56% noche + 23% papel + tinta**, y solo **~16%** de
acentos saturados. El cian nunca marca selección; el rosa nunca marca peligro.

## Tipografía

- **Display: Anton** (`400`). Títulos, modo, cifras del reloj, sellos y código de
  sala. Mayúsculas, `line-height` 0.86–1. Nunca párrafos.
- **Cuerpo: Space Grotesk** (`400–700`). Instrucciones, preguntas, respuestas,
  nombres y controles. Mínimo funcional 12.5px; cuerpo 14–16px; `line-height` 1.35–1.5.
- **Metadatos: Space Mono** (`400/700`). Código de sala, número de ronda, contador
  de votos, etiquetas de ticket. 10–11px; no se usa para leer instrucciones largas.

Escala: display 148/72/44/28/22px; cuerpo 18/16/14/12.5px; mono 11/10px.

## Forma, profundidad y movimiento

- Borde global `2px solid var(--ink)` en piezas de papel; `1.5px` en controles chicos.
- Radios: 8–12px controles, 16–18px tarjetas, 22–24px hojas/paneles, 999px chips;
  la mesa es la única forma orgánica (círculo en escritorio, óvalo en móvil).
- Sombras duras: `2px 2px 0 ink` controles, `4–5px` tarjetas, `7–9px` paneles.
  Al presionar, el elemento se hunde y la sombra desaparece.
- Movimiento: `120ms` presión, `240ms` entrada de hoja, `420ms` reparto de carta.
  Todo se desactiva con `prefers-reduced-motion: reduce`.
- Foco visible: anillo de `3px` lima sobre noche, rosa sobre papel.

## Auditoría UX/UI aplicada (resumen)

1. **Atmósfera genérica** (madera + fieltro + latón + serif) → mesa serigráfica
   azul ultramar con borde rosa y papel hueso.
2. **Exceso de efectos** (blur, glow, degradados suaves) → tinta plana, borde de
   tinta y sombra dura.
3. **Micro-tipografía** (etiquetas de 9–10px en mayúsculas) → cuerpo legible de
   12.5–16px; metadatos en mono solo donde son datos de ticket.
4. **Dato duplicado** (cantidad de jugadores en header y pie) → jugadores solo en
   el header; el pie queda para rol privado o instrucción. El header gana un
   botón de limpiar cartas visible solo para el anfitrión cuando hay cartas.
5. **Jerarquía del login** → afiche `GUESS WHO` + boleto de entrada con acciones
   separadas; en móvil se apila y el boleto sigue siendo el formulario.
6. **Configuración densa** → “programa de papel” con filas de juego de 34px,
   opciones descritas, segmented control y switches claros; en móvil deja de ser
   un drawer lateral angosto y pasa a hoja inferior con asa.
7. **Tablero de Cartas comprimido** → hoja prioritaria con opciones A/B/C/D,
   bloqueo explícito de la carta propia, progreso con puntos y pie fijo. En
   escritorio se achicó el tablero para no tapar los asientos inferiores.
8. **Cartas sobre la mesa** → papel con cinta; dorso azul con trama y marco rosa;
   carta propia con marco y etiqueta “Tu carta” + botón Ver; imagen y texto con
   contraste alto.
9. **Asientos** → cada señal tiene esquina fija: corona (anfitrión) arriba derecha,
   puntos arriba izquierda, carta abajo izquierda, votos abajo derecha. Turno =
   cian + puntero; responde/objetivo/voto = rosa/lima; “vos” = anillo rosa.
10. **Móvil desperdiciado** → la mesa cuadrada de 372px dejaba ~300px vacíos y
    apilaba cartas sobre el reloj. Ahora es un óvalo que ocupa el alto real; las
    cartas conservan tamaño legible y el reloj queda libre.
11. **Rol privado** → nota de papel con cinta, ícono, etiqueta y secreto grande;
    variante coral para impostor/espía. No se mezcla con las cartas de la mesa.
12. **Modales y feedback** → toasts de tinta con borde/franja de color; resultado
    de ronda como afiche con emblema lima; errores con ícono y tono coral.
13. **Invitación** → banner tipo boleto con ícono de link; en login conserva la
    misma jerarquía visual que el resto del formulario.
14. **Estados explícitos** → deshabilitado, foco, carta bloqueada, “tu carta”,
    asiento objetivo, reloj en últimos 5s y hoja con scroll interno.
15. **Accesibilidad** → foco visible, objetivos de 34–44px, texto funcional nunca
    menor a 12px, color acompañado de forma/ícono/texto, `prefers-reduced-motion`.

## Supuestos de implementación (si se aprueba)

- **Sin cambios de servidor, protocolo ni reglas.** Solo cliente: tokens, CSS y
  quizá markup de `Seat`/`TableCenter`/`RoomScreen` para nuevas posiciones de
  badges y estructura de header/footer.
- **Tokens**: reemplazar colores/radios/sombras/fuentes en `styles/tokens.css`.
  Las fuentes Anton/Space Grotesk/Space Mono se pueden cargar con `@font-face`
  local (archivos woff2 versionados en el cliente) o con fallback del sistema;
  las maquetas las incrustan para ser autocontenidas.
- **Avatares**: se mantiene `{ body, face, color }` y `components/Avatar.jsx`;
  solo cambia el tratamiento visual del asiento y los colores de tono.
- **Móvil**: la mesa ovalada requiere que `Table.jsx` use radios/posiciones
  distintas según viewport (o clases CSS por asiento). No cambia el orden de
  asientos ni la lógica de `pointAt`; solo las proporciones.
- **Cartas en móvil**: el tablero pasa a ser una hoja de ancho completo con un
  roster compacto de jugadores arriba (avatares + puntos). En escritorio se
  mantiene la mesa circular con el tablero centrado.
- **Configuración en móvil**: hoja inferior (`max-height: 88dvh`) con scrim; en
  escritorio sigue siendo la columna derecha del `.room-body.config-open`.
- **Footer**: se elimina el conteo duplicado de jugadores; el header ya lo muestra.
  Si hay un solo jugador, el texto de pista debe explicar cómo invitar.
- **i18n**: todo el copy nuevo (por ejemplo “Copiar link”, “Tu carta”, “Sala
  privada”, “Sacar otra”, “Cerrar votación”) debe agregarse a `i18n/strings.js`
  en `en` y `es`. Las maquetas usan español rioplatense como propuesta.
- **Estados no maquetados como pantalla completa**: landing de invitación,
  editor de listas, composer de carta, zoom, avatar studio, ayuda y hojas de
  resultado de Impostor/Espía comparten los mismos tokens y piezas del tablero
  de componentes; se pueden maquetar después si se aprueba la dirección.

## Preguntas de ajuste

1. **Dirección artística**: ¿vamos con Mesa de Club (serigrafía nocturna) o
   querés una variante más clara/diurna?
2. **Paleta**: ¿la noche ultramar + rosa/cian/lima/coral va como está, o bajamos
   la saturación de algún acento (por ejemplo coral o lima)?
3. **Móvil**: ¿aprobás la mesa ovalada que ocupa el alto y el roster compacto en
   Cartas, o preferís mantener la mesa circular cuadrada?
4. **Configuración móvil**: ¿hoja inferior con asa o drawer lateral como hoy?
5. **Tipografía**: ¿Anton + Space Grotesk + Space Mono, o preferís una display
   menos condensada?
6. **Alcance**: después de aprobar, ¿implementamos primero tokens + login + sala,
   o hacemos una pasada completa de una vez?

## Render

```bash
node "C:/Users/Nico/.config/opencode/skills/section-mockup/tools/render.mjs" \
  "docs/mockups/mesa-de-club/login.html" \
  --out "docs/mockups/mesa-de-club/login-desktop.png" \
  --width 1440 --height 900

node "C:/Users/Nico/.config/opencode/skills/section-mockup/tools/render.mjs" \
  "docs/mockups/mesa-de-club/login.html" \
  --out "docs/mockups/mesa-de-club/login-mobile.png" \
  --width 390 --height 844

# Guía y tablero de componentes: página completa
node "C:/Users/Nico/.config/opencode/skills/section-mockup/tools/render.mjs" \
  "docs/mockups/mesa-de-club/index.html" \
  --out "docs/mockups/mesa-de-club/guia-desktop.png" \
  --width 1440 --height 900 --full-page
```
