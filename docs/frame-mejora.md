# F.R.A.M.E. en modo mejora · Refrigeraciones Onix (`web3d/`)

Primera pasada: 2026-12-03. Revisada en el navegador a 1440×900 y 375×812, sin errores de consola. No se midieron fps ni peso en esta pasada. No se cambió la web y no se generó nada en fal.ai.

Input 2 (referencia de Motion Sites): no hubo. El mood sale de `docs/sistema-diseno.md`.

## Diagnóstico

| Directriz | Estado | Qué se ve |
|---|---|---|
| Apertura fuerte | Floja | El primer cuadro es una habitación blanca casi vacía. En celular, la mitad de arriba es pared y cielorraso sin protagonista: el difusor apenas se lee. |
| Espaciado | Bien | Secciones respiradas, jerarquía clara. |
| Transiciones suaves | Bien | Un solo sistema de curvas y tiempos. |
| Coherencia de marca | Rota por los huecos | Hay textos `[DATO REAL]` a la vista (cifras, testimonios, Nosotros) y `[TBD]` en el dibujo técnico. |
| Mobile-first | Falla en Servicios | El dibujo queda cortado a la derecha (hay que arrastrarlo) y su texto es casi ilegible. |
| Compartir y SEO | Falta | `web3d/index.html` no tiene Open Graph, canonical ni datos estructurados. La versión estática de la raíz sí. |

## 1. Identidad

Se mantiene sin cambios.

- Nombre: Refrigeraciones Onix.
- Posicionamiento: ingeniería termomecánica VRV/VRF que se integra a la arquitectura.
- Voz: técnica, calma, de "usted".
- Paleta: tinta `#0a0f1c`, marino `#1b3666`, marino 2 `#132a52`, acero `#93a8c6`, gris `#596475`, papel `#f3f5f9`.
- Tipografía: Red Hat Display, Red Hat Text, Red Hat Mono (solo medidas).

Incoherencias: la raíz y `web3d/` son dos diseños distintos, y `PRODUCT.md` todavía describe el stack anterior (TanStack).

## 2. Copy (solo lo que cambia)

| Dónde | Antes | Después |
|---|---|---|
| Hero, bajada | Diseño, cálculo e instalación para arquitectos, desarrolladoras y constructoras. | Diseño, cálculo e instalación en CABA y GBA para arquitectos, desarrolladoras y constructoras. |
| Cifras, cuarta | [DATO REAL] años de trayectoria | Se quita hasta tener el dato. |
| Testimonios | Tres citas `[DATO REAL]` | La sección se oculta hasta tener citas reales con permiso. |
| Nosotros | Foto y nombre `[DATO REAL]` | El bloque se oculta hasta tener foto, nombre y matrícula. |
| Dibujo, W1 | W1 [TBD] | Se quita la cota hasta tener el valor. |

## 3 a 5. Video

El hero ya tiene movimiento propio (3D), así que no conviene reemplazarlo. El único lugar donde un video suma es el **cierre** ("Conversemos sobre su proyecto"), como fondo de ambientación. Es opcional y va último.

### 3. Imagen 1 · `openai/gpt-image-2`

```
Architectural interior photograph, 16:9. A plain plaster ceiling at dusk seen from slightly below, crossed by one long linear slot diffuser embedded flush in the plasterboard, running diagonally through the right half of the frame. No visible air conditioning units, no grilles, no furniture, no people, no text, no logos. Deep navy shadows (#0a0f1c, #132a52), cool steel-blue ambient light (#93a8c6), one soft warm grazing light from a window out of frame on the right. A very faint volume of air made visible by fine dust drifting below the slot. The left 55% of the frame stays dark, calm and uncluttered for white headline text. Locked-off camera, 35mm lens, natural grain, restrained editorial mood, physically accurate construction detail.
```

Parámetros: `image_size: "landscape_16_9"`, `quality: "high"`, `output_format: "png"`.

### 4. Imagen 2 · edición, con Imagen 1 como referencia en `image_urls`

```
Use the provided image as the exact reference. Keep identical: framing, camera position, lens, ceiling geometry, the slot diffuser's shape, position and size, colour palette, shadow structure, the dark left side, 16:9. Change only: the dust below the slot has drifted slightly downward and to the left, and the warm grazing light from the right is a little softer and has moved a few centimetres along the ceiling. Same scene, a few seconds later.
```

### 5. Transición · `fal-ai/bytedance/seedance/v1/pro/image-to-video`

```
Static locked-off camera. Fine dust drifts slowly downward from the linear slot diffuser, revealing a gentle airflow. The warm light on the right breathes very softly. Nothing else moves: ceiling and diffuser stay perfectly still. Slow, calm, continuous motion, no cuts, no zoom.
```

Parámetros: `image_url` = Imagen 1, `end_image_url` = Imagen 2, `duration: "7"`, `aspect_ratio: "16:9"`, `resolution: "720p"`, `camera_fixed: true`. Se reproduce en ida y vuelta.

En la web: máximo 2 MB, carga diferida, póster = Imagen 1, sin video con movimiento reducido. Es ambientación y no se presenta como obra.

## 6. Plan de cambios

| Prioridad | Cambio | Archivos | Listo cuando |
|---|---|---|---|
| 1 | Ocultar los huecos `[DATO REAL]` y `[TBD]` | `web3d/index.html`, `web3d/src/sections.css` | No queda ningún marcador visible |
| 2 | Traer Open Graph, canonical, datos estructurados, `robots.txt`, `sitemap.xml` y `share.jpg` | `web3d/index.html`, `web3d/public/` | El enlace compartido muestra imagen y título |
| 3 | Dibujo de Servicios en versión vertical para celular | `web3d/index.html`, `web3d/src/sections.css` | Entra en 375 px sin arrastrar y se lee |
| 4 | Apertura del hero: difusor y aire visibles en el primer cuadro, sobre todo en celular | `web3d/src/scene.js`, `web3d/public/posters/` | El primer cuadro cuenta de qué se trata; pósters regenerados |
| 5 | Sumar las fotos de Lavadero Mauro y Veterinaria Panda Recoleta, hoy solo nombrados | `web3d/index.html`, `web3d/src/sections.css` | Las 6 obras tienen foto |
| 6 | Cambio de bajada del hero | `web3d/index.html` | Zona visible en la primera pantalla |
| 7 | Video del cierre (secciones 3 a 5), con costo aprobado antes | `web3d/index.html`, `web3d/src/sections.js` | Pesa 2 MB o menos y no empeora la carga inicial |

**Estado al 2026-12-03:** cambios 1 a 6 aplicados en `web3d/` (sin commit), revisados a 375×812 y 1440×900, y con build correcto. El diagnóstico de arriba describe la web antes de estos cambios. El cambio 7 (video del cierre) sigue sin hacer.

- Para mostrar de nuevo un bloque oculto: quitar `hidden` (testimonios, cuarta cifra, foto y nombre) o `display="none"` (cota W1) en `web3d/index.html`.
- Hero: el aire ahora se mueve también en reposo, a la mitad de los cuadros. Falta medir fps y batería en un celular real.
- Fotos corregidas: `lavadero-*.webp` mostraba la fachada de la veterinaria y `panda-local-*.webp` un local vacío de otro rubro. Ya no se usan; el lavadero usa `lavadero-ductos-*.webp`.
- Para revisar con el dueño: que `fig-ranura` muestre de verdad un difusor terminado, como dice su texto alternativo.
- La cota W1 está solo en el dibujo de escritorio; al sumarla, agregarla también al de celular.
- El dominio `refrigeracionesonix.com.ar` de los metadatos se copió de la versión estática y falta confirmarlo.

Aparte: `vercel.json` de la raíz publica el sitio estático, no `web3d/`. Antes de publicar hay que decidir cuál sale.

## 7. Wireframe de lo que cambia

- **Hero, primer cuadro:** barra · cielorraso con el difusor protagonista y un hilo de aire · titular abajo a la izquierda · bajada con la zona.
- **Servicios en celular:** título · corte vertical (losa, pleno, unidad, placa) con las cotas a un lado · tabla debajo en una columna · los 4 servicios.
- **Cifras:** tres cifras en lugar de cuatro, repartidas en todo el ancho.
- **Nosotros:** frase del estudio y los 4 compromisos, sin el bloque de foto.
- **Obras, capítulo 4:** comparador antes/después y, debajo, las dos obras comerciales con su foto.
- **Cierre (si va el video):** fondo en ida y vuelta, texto y botón sobre el lado oscuro.

## Notas de ejecución

- Los endpoint ID de fal.ai vienen del framework original y **no están verificados**: se confirman, con su costo, antes de generar.
- Orden: Imagen 1 → aprobación → Imagen 2 → aprobación → video.
- Si Imagen 2 se desvía, regenerarla reforzando la lista de "keep identical". Si el video mueve la cámara, reforzar "static locked-off camera".
- Si aparece una referencia de Motion Sites, se rehacen las secciones 3 a 5 con su ritmo, sin cambiar la paleta.
