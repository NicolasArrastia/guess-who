# Mockup — Editor de personajes ("Tu personaje")

Maqueta estática para reemplazar el picker de emoji + color por un editor de
personajes original. No implementa cambios en la app.

## Concepto: fichas de papel recortado

Cada jugador arma su ficha con tres ejes, sin copiar el editor de skribbl.io:

- **Cuerpo (6):** Redondo, Pera, Ficha, Cuadrado, Gota, Almohada. Cambia la
  silueta de papel recortado.
- **Cara (6):** Sonrisa, Guiño, Sorpresa, Serio, Anteojos, Gato. Cambia la
  expresión dibujada en tinta sobre el papel.
- **Color (9):** los 9 gradientes que ya existen en `GRADIENTS` de
  `apps/server/src/config.js` (Coral, Mandarina, Miel, Lima, Menta, Turquesa,
  Cielo, Lavanda, Rosa). Pintan el fondo circular del asiento y de la vista
  previa.

La ficha es un recorte de papel (`--paper` → `--paper-2`) con rasgos en
`--paper-ink` sobre el círculo de color con brillo, igual que los asientos
actuales. El estilo "papel y latón" y la mesa verde mantienen la identidad de
`DESIGN.md`.

## Archivos

- `index.html` — maqueta principal, interactiva y autocontenida. Abre con la
  pestaña **Cuerpo** activa y el editor abierto sobre la sala.
- `02-cara.html` → variante con la pestaña **Cara** activa.
- `03-color.html` → variante con la pestaña **Color** activa.
- `04-sala.html` → variante sin overlay para ver los personajes en la mesa.
- `desktop.png` / `mobile.png` — `index.html` en 1440×900 y 390×844.
- `cara-desktop.png` / `cara-mobile.png`.
- `color-desktop.png` / `color-mobile.png`.
- `sala-desktop.png` / `sala-mobile.png`.

Interacciones de la maqueta: pestañas, selección de opciones, "Al azar",
cerrar/cancelar/guardar (ocultan el overlay) y clic en el asiento propio para
reabrirlo. También se puede abrir `index.html#room` para ver la sala, o
`index.html#face` / `index.html#color` para una pestaña concreta.

## Estructura y supuestos

- El editor reemplaza al `AvatarPicker` actual y se abre al hacer clic en el
  asiento propio, igual que hoy (`DESIGN.md §8`).
- En escritorio es un sheet ancho (`min(820px, 100%)`) con vista previa a la
  izquierda y controles a la derecha. En `≤ 620px` pasa a una columna, la vista
  previa se vuelve una franja horizontal y la grilla mantiene 3 columnas.
- La vista previa muestra el personaje a tamaño grande, con corona de
  anfitrión, nombre y chips con la combinación actual.
- "Al azar" cambia los tres valores; "Guardar" confirma y cierra; "Cancelar"
  y la X descartan. En la maqueta la vista previa y el asiento de fondo se
  actualizan en vivo.
- Los nombres de cuerpos, caras y colores son copy propuesto en español; en la
  implementación irían a `i18n/strings.js` (`en` y `es`). Claves sugeridas:
  `avatar.body.*`, `avatar.face.*`, `avatar.color.*`, `avatar.random`,
  `avatar.save`, `avatar.cancel`.
- El formato de avatar en el servidor hoy es `{ emoji, color }`; esta maqueta
  asume que pasaría a guardar los tres IDs (por ejemplo
  `{ body, face, color }`) y que `welcome.avatars`/`welcome.colors` vendrían del
  servidor. No se tocó el protocolo.
- La sesión de la maqueta usa 4 jugadores de ejemplo: Nico (Ficha · Guiño ·
  Coral), Vale (Redondo · Anteojos · Turquesa), Tomi (Cuadrado · Sorpresa ·
  Miel) y Sofi (Pera · Gato · Lavanda).

## Tokens y componentes usados

- Tokens de `DESIGN.md §2` copiados a `:root` con su comentario de origen:
  colores, radios, sombras, tipografías y easings.
- Valores derivados que ya existen en los estilos reales (`sheet-top/bottom`,
  `menu-top/bottom`, `btn-gold-top/bottom`, `table-cream`, `wood-light/dark`)
  documentados como tales. No hay hex sueltos fuera de `:root`.
- La paleta de 9 tonos sale de `GRADIENTS` en `apps/server/src/config.js`.
- Componentes replicados: shell `.app`, `.room-screen`, header con código e
  invitación, `.table-stage` / `.table` / asientos con corona y nombre, footer,
  `.overlay`, `.sheet`, `.sheet-close`, `.sheet-title`, `.sheet-hint`,
  `.btn`, `.btn-primary`, `.btn-ghost`, foco visible y
  `prefers-reduced-motion`.

## Preguntas de ajuste

Marcas `data-q` en `index.html`: `1` vista previa, `2` pestañas, `3` grilla de
cuerpo/cara, `4` grilla de color, `5` asiento propio (en `04-sala.html`),
`6` pie de acciones.

1. ¿Vamos con el estilo de fichas de papel recortado?
2. ¿Tres pestañas Cuerpo / Cara / Color, o separar ojos y boca?
3. ¿Alcanza con 6 cuerpos, 6 caras y 9 colores?
4. ¿Solo desde el asiento propio o también desde la pantalla de entrada?
5. ¿"Al azar" + "Guardar" está bien, o se aplica en vivo sin confirmar?

## Render

```bash
node "C:/Users/Nico/.config/opencode/skills/section-mockup/tools/render.mjs" \
  "docs/mockups/avatar-studio/index.html" \
  --out "docs/mockups/avatar-studio/desktop.png" \
  --width 1440 --height 900

node "C:/Users/Nico/.config/opencode/skills/section-mockup/tools/render.mjs" \
  "docs/mockups/avatar-studio/index.html" \
  --out "docs/mockups/avatar-studio/mobile.png" \
  --width 390 --height 844
```
