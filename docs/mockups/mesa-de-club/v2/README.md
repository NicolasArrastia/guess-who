# Mockup v2 — Mesa de Club · paleta apagada

Variante de la propuesta **Mesa de Club** que responde al feedback: la v1 tenía
demasiado magenta/cian y una energía neón que saturaba la vista. La v2 conserva
concepto, layout, tipografía, bordes de tinta, sombras duras y avatares
recortados, pero baja saturación, reduce la cantidad de acentos y saca formas
decorativas de las pantallas de juego.

La v1 queda archivada en la carpeta superior (`../index.html`,
`../guia-desktop.png`, etc.). **No se modificó código de la app.**

## Qué cambió respecto de la v1

- **Fondo**: de azul ultramar saturado (`#16133F`) a noche pizarra (`#23222F`),
  con menos halos de color y trama de puntos más tenue.
- **Rosa neón → azul humo**: la acción primaria, la selección y el foco pasan a
  `#6E86A6`. Ya no hay magenta dominante.
- **Cian eléctrico → verde agua**: el turno y el reloj usan `#86B8B2`; sigue
  siendo el único significado de ese color, pero sin brillo neón.
- **Lima flúor → oliva**: anfitrión, puntos y éxito usan `#A7B67C`.
- **Coral → arcilla**: peligro y acento de marca usan `#C17A64`.
- **Mesa**: se fue el borde rosa y la sombra cian desplazada. Ahora tiene borde
  piedra/papel (`#BFAE8C`) y superficie azul pizarra (`#2B3045`).
- **Cartas boca abajo**: fondo pizarra, marco arcilla y cinta beige; el sello `?`
  es arcilla con tinta oscura.
- **Avatares**: los 9 tonos existentes se apagaron a versiones polvorientas
  (arcilla, arena, oliva, salvia, verde agua, azul empolvado, malva).
- **Decoración**: estrellas y explosiones desaparecen de Mesa, Preguntas, Cartas
  y Configuración. En Entrada y en la guía quedan pocas formas, con opacidad
  baja. El tablero de componentes conserva sus paneles para verse completo.

## Paleta v2

| Token | Valor | Uso |
| --- | --- | --- |
| `--night` | `#23222F` | Fondo noche pizarra |
| `--night-2` | `#2C2B3A` | Superficie elevada |
| `--night-3` | `#3A3A54` | Azul de apoyo |
| `--night-deep` | `#15141E` | Sombra dura sobre noche |
| `--ink` | `#1E1D28` | Tinta: bordes, texto y sombra |
| `--paper` | `#F3EAD9` | Papel hueso |
| `--paper-2` | `#E5D7BE` | Papel secundario |
| `--paper-soft` | `#FBF6EB` | Opciones y campos claros |
| `--paper-line` | `#CFC1A5` | Líneas punteadas de papel |
| `--action` | `#6E86A6` | Acción primaria, selección, foco |
| `--action-deep` | `#526A88` | Detalle / presión de azul |
| `--action-soft` | `#DFE5EC` | Fondo de opción seleccionada |
| `--teal` | `#86B8B2` | Turno y reloj |
| `--teal-deep` | `#5E938D` | Detalle de verde agua |
| `--teal-soft` | `#DDECE9` | Fondo informativo |
| `--olive` | `#A7B67C` | Anfitrión, puntos, éxito |
| `--olive-deep` | `#7F8F58` | Detalle oliva |
| `--olive-soft` | `#E9EED8` | Fondo de éxito / nota |
| `--brick` | `#C17A64` | Peligro y acento de marca |
| `--brick-deep` | `#9E5A48` | Detalle arcilla |
| `--brick-soft` | `#F1DCD5` | Fondo de peligro |
| `--slate` | `#A6A3B8` | Apoyo / texto secundario |
| `--slate-deep` | `#7C7994` | Detalle malva |
| `--rim` | `#BFAE8C` | Borde de la mesa |
| `--rim-light` | `#D6C7A8` | Luz del borde |
| `--rim-deep` | `#9E8A69` | Sombra del borde |
| `--table-glow` | `#3A4058` | Luz interior de mesa |
| `--table-mid` | `#2B3045` | Superficie de mesa / dorso |
| `--table-deep` | `#1F2334` | Viñeta de mesa |

Regla semántica: **verde agua** = turno/reloj; **azul humo** = acción,
selección, foco; **oliva** = anfitrión, puntos, éxito; **arcilla** = peligro y
marca. Los cuatro se usan en dosis bajas; el papel y la tinta hacen el trabajo
principal.

## Archivos

| Archivo | Contenido | Capturas |
| --- | --- | --- |
| `index.html` | Guía visual v2: concepto, paleta, tipografía, forma/movimiento, auditoría | `guia-desktop.png` |
| `componentes.html` | Botones, campos, controles, toasts, rol, asientos, cartas, macro | `componentes-desktop.png` |
| `login.html` | Entrada + boleto | `login-desktop.png`, `login-mobile.png` |
| `mesa.html` | Mesa · ¿Quién soy? | `mesa-desktop.png`, `mesa-mobile.png` |
| `preguntas.html` | Preguntas | `preguntas-desktop.png`, `preguntas-mobile.png` |
| `cartas.html` | Cartas · votación | `cartas-desktop.png`, `cartas-mobile.png` |
| `configuracion.html` | Configuración | `configuracion-desktop.png`, `configuracion-mobile.png` |

Los HTML son autocontenidos: fuentes, CSS, iconos y avatares van embebidos.

## Supuestos

- Mismos supuestos de implementación que la v1: sin cambios de servidor,
  protocolo ni reglas; el layout móvil ovalado, el roster de Cartas y la hoja
  inferior de Configuración siguen siendo cambios de CSS/posicionamiento en
  cliente.
- Los tokens semánticos de esta variante se llaman `--action`, `--teal`,
  `--olive`, `--brick` y `--slate` (en la app se pueden mapear a los nombres que
  ya use `tokens.css`).
- Las fuentes siguen siendo Anton + Space Grotesk + Space Mono; no cambia la
  tipografía respecto de la v1.
- El copy nuevo necesita claves `en`/`es` en `i18n/strings.js`.

## Preguntas de ajuste

1. ¿La saturación v2 queda bien o todavía querés bajarla un poco más (por
   ejemplo, dejar el azul de acción más gris)?
2. ¿El borde piedra de la mesa convence, o preferís un borde más oscuro/tinta?
3. ¿Sacamos también las pocas formas de Entrada y Guía, o esas sí se quedan?
4. ¿Mantenemos el azul humo como acción o probamos acción en oliva/arcilla?
5. Después de aprobar esta paleta, ¿implementamos los tokens + estilos primero
   y después el layout móvil nuevo?

## Render

```bash
node "C:/Users/Nico/.config/opencode/skills/section-mockup/tools/render.mjs" \
  "docs/mockups/mesa-de-club/v2/index.html" \
  --out "docs/mockups/mesa-de-club/v2/guia-desktop.png" \
  --width 1440 --height 900 --full-page

node "C:/Users/Nico/.config/opencode/skills/section-mockup/tools/render.mjs" \
  "docs/mockups/mesa-de-club/v2/mesa.html" \
  --out "docs/mockups/mesa-de-club/v2/mesa-mobile.png" \
  --width 390 --height 844
```
