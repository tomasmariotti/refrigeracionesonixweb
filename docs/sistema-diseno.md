# Ficha del sistema de diseño (extraído del hero 3D, `web3d/`)

Fuente: `web3d/src/style.css` (`:root`), `web3d/src/motion.js`, `web3d/src/scene.js`. Todo lo nuevo respeta esta ficha.

## Tipografía
| Rol | Familia | Peso | Tamaño | Interlínea / tracking |
|---|---|---|---|---|
| Titular del hero | Red Hat Display | 400 | clamp(46px, 6.1vw, 108px) | .98 / -0.035em |
| Frase de momento | Red Hat Display | 400 | clamp(36px, 4.4vw, 72px) | 1.02 / -0.03em |
| Título de sección | Red Hat Display | 400 | clamp(36px, 4.4vw, 68px) | 1.04 / -0.03em |
| Texto | Red Hat Text | 400 | 17–18px | 1.55 |
| Interfaz (botones, pasos, etiquetas) | Red Hat Text | 500 | 13–15px | 1 |
| Medidas y cotas (solo eso) | Red Hat Mono | 500 | 12px | 1 |

## Paleta
- Papel `#f3f5f9` (fondo), papel 2 `#e9edf3`, tinta `#0a0f1c`, gris `#596475` (texto secundario), línea `rgba(10,15,28,.14)`.
- Azul marino `#1b3666` (acción, botón WhatsApp), marino 2 `#132a52` (hover, cierre).
- Celeste acero `#93a8c6` (cortes, poché, cotas) y acero tinta `#4d6488` (texto de cotas).
- Cobre `#b26f45`: solo dentro del 3D. Atardecer: cielo `#1c2b4d` → horizonte `#d6a27a`, luz cálida `#ffd9a8`.

## Espacio y grilla
- Margen lateral `clamp(16px, 3.4vw, 56px)`; ancho máximo 1280px; grilla de 12 columnas, separación 32px.
- Secciones: `clamp(96px, 14vh, 168px)` arriba y abajo. Más aire arriba de un título que abajo.

## Movimiento (un solo sistema)
- Curva de la casa: `cubic-bezier(.16, 1, .3, 1)` (`--ease`; en JS `ease.out`, cuártica).
- Duraciones: rápida .32s, base .6s, lenta .9s (`--dur-fast/base/slow`, `DUR`); recorrido de scroll 1.3s con curva cúbica de entrada y salida (`travelEase`).
- Revelación de texto: cada línea sube a través de su máscara, con 70ms de escalonado.
- Revelaciones propias del rubro: línea de corte que barre (fotos), cota que se dibuja (listas), recorrido que se traza (pasos).
- Hero: un progreso de scroll amortiguado maneja cámara, corte, dibujo, cobre, aire y luz; pausas de ±0.05 alrededor de cada momento.
- Movimiento reducido: sin desplazamientos, solo opacidad y cambio de estado.

## Componentes
- Botón principal: 48px de alto, radio 8px, marino con ícono de WhatsApp; variante clara sobre fondo oscuro; variante contorno cuando hay otro botón principal en pantalla.
- Etiquetas de llamada: punto marino + texto 13px sobre caja papel; cotas en mono acero sin caja (con caja en celular).
- Índice de momentos: píldora abajo al centro (escritorio) y barra de 5 segmentos (celular).

## Tratamiento del 3D
- Three.js procedural (sin modelos), una sola escena, poché celeste acero en los cortes, líneas finas de dibujo.
- Densidad de píxeles máx. 1.5 (escritorio) y 1.25 (celular), baja sola si cae el fps; renderiza solo cuando algo cambia.
- Respaldo: 5 pósters con las etiquetas grabadas (sin WebGL, movimiento reducido, equipo débil).
- Regla del sitio: el 3D pesado solo en el hero y como máximo un detalle más.
