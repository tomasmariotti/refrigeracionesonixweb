# Paso 1 · Audit técnico (Impeccable) · estado inicial

Alcance: `web3d/index.html` y `src/*` (hero + secciones de la Fase 5). Detector Impeccable en 1440×900 y 390×844, más revisión del código.

| # | Dimensión | Puntaje | Hallazgo clave |
|---|---|---|---|
| 1 | Accesibilidad | 3 | Enlace para saltar, etiquetas de formulario, `aria-current`, movimiento reducido intencional. Botones de pasos de 24px en celular. |
| 2 | Rendimiento | 3 | 60 fps, render a demanda, densidad adaptable, fotos diferidas. Fotos de obras en JPG 1600px sin WebP; 3 familias tipográficas (~81 KB). |
| 3 | Theming | 2 | Hay tokens, pero 23 hex y 36 rgba escritos a mano en los CSS. (Sin modo oscuro: no aplica a la marca.) |
| 4 | Responsive | 3 | Celular y escritorio correctos. Tablet sin verificar; objetivos táctiles chicos en el índice. |
| 5 | Integridad | 3 | Sistema coherente; detector: título de 88px (excepción del brief) y viudas en 7 párrafos. |
| **Total** | | **14/20** | **Bueno** |

Prioridades: [P2] viudas (`text-wrap: pretty`), [P2] colores escritos a mano → tokens, [P2] fotos a WebP, [P2] objetivos táctiles de 44px en celular, [P3] subconjunto de fuentes.
