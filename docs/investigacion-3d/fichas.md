# Investigación 3D / WebGL: 10 sitios premiados en Awwwards

Fuente: awwwards.com (listado Three.js + filtro de premio), revisados en vivo el 26/11/2026.
Método: capturas a distintas alturas del scroll y lectura del código cargado por cada sitio
(versión de Three.js en `window.__THREE__`, archivos de geometría/texturas pedidos, y búsqueda de
clases y funciones dentro de sus bundles: `CatmullRomCurve3`, `getPointAt`, `ScrollTrigger`, `scrub`,
`MeshPhysicalMaterial`, `transmission`, `matcap`, etc.). Las capturas están en esta misma carpeta.

| # | Sitio | Premio | Cómo se ata al scroll | Qué hace la cámara | Objeto, material y shader | Cómo entra y sale el texto | Rendimiento observado |
|---|---|---|---|---|---|---|---|
| 1 | Igloo Inc (igloo.inc) | Sitio del Día 7.92 | Scroll virtual: `body` con `overflow:hidden` y altura = 1 pantalla; la rueda alimenta un progreso con amortiguación (`lerp`) | Recorre una curva `CatmullRomCurve3` con `getPointAt(progreso)`, orbitando y acercándose al iglú | El iglú se arma en 3 capas Draco: `igloo_outline` (líneas) → `igloo_cage` → `igloo` (bloques de hielo). Hielo con `MeshPhysicalMaterial` + `transmission`/refracción + fresnel; bloom con `EffectComposer`; bloques instanciados | Texto dibujado dentro de WebGL con fuentes MSDF (worker propio), aparece por tramo del recorrido | Geometría Draco (5–217 KB por pieza), texturas KTX2, decodificación en workers; 1,8 MB de JS |
| 2 | Lusion (lusion.co) | Sitio del Día 8.25 | Scroll virtual (overflow hidden) con amortiguación | Fija sobre el marco del hero; luego el marco entero se desplaza como tarjeta | Marco redondeado con piezas en cruz instanciadas (`cross.buf`) iluminadas con matcap EXR, reaccionan al cursor; simulación de fluido para la estela del mouse (`curl`/`advect`); más abajo, casco con vidrio (transmission) | Contador de carga 0→100 y logo que se arma; el titular gigante "Bold Ideas, Brought to Life" entra desde abajo mientras el marco sube | Formato de geometría propio `.buf`; versiones `_ld` y `_hd` del mismo modelo (baja y alta resolución) |
| 3 | Messenger (messenger.abeto.co) | Sitio del Día 7.92 | La rueda no desplaza la página: controla la distancia de la cámara | Dolly (acercamiento) hacia un planeta pequeño que gira; ruta con `CatmullRomCurve3` | Planeta Draco (329 KB) con sombreado toon/contorno (estilo dibujo), agua y árboles separados; gradación de color con LUT (`lut.ktx2`) | Título en 3D (`title_vertical.drc`) y textos SDF generados en worker | Draco + KTX2; workers para geometría y glifos; 2,1 MB de JS |
| 4 | Sleep Well Creatives | Sitio del Día 8.03 | Scroll nativo largo (29.325 px ≈ 44 pantallas) con Lenis + GSAP ScrollTrigger `scrub` | Vuela por un túnel siguiendo una curva (`getPointAt`) sobre un canvas fijo de pantalla completa | Túnel de anillos y cápsulas con `MeshPhysicalMaterial` + `transmission`; puerta "Enter Site" | Píldoras de texto HTML fijas en el centro, cambian por tramo | Un solo canvas fijo; Webflow + bundle Three r180 |
| 5 | Retronova | Sitio del Día 7.38 | Scroll nativo con GSAP; parallax por mouse | Paralaje de capas, cámara casi fija | Webflow + Three r128 + Unicorn Studio (varios canvas con shaders sobre imágenes de arquitectura sci-fi) | Pantalla de carga tipo panel ("system loading" con % y "skip"); textos HTML | Muchos canvas a la vez; audio con Howler |
| 6 | La Boîte à Slides | Sitio del Día 7.5 | Scroll nativo largo (27.165 px) con Lenis + ScrollTrigger `scrub` | Fija; el objeto se mueve hacia ella | Visor VR en GLB Draco (1 MB) con `MeshPhysicalMaterial`, iluminado por HDR de estudio (`studio_small_08_1k.hdr`, 932 KB); sube desde abajo y gira con el scroll | Textos HTML sobre canvas fijo; menú en píldora | HDR pesado para 1k; un solo modelo |
| 7 | Huy Phan (huyml.co) | Sitio del Día 7.67 | ScrollTrigger `scrub` + Lenis (sitio en Framer) | Fija | Un personaje empuja una pared negra que actúa de cortina y descubre el nombre; planos de imagen deformados según la velocidad del scroll (uniforms de velocidad/distorsión) | El nombre queda revelado por la cortina, no entra animado | Canvas Three r179 dentro de Framer |
| 8 | Dala (Crafted by GC) | Sitio del Día 7.4 | ScrollTrigger `scrub` sobre scroll nativo | Dolly hacia el interior de una esfera siguiendo una curva | Miles de pirámides instanciadas; posiciones leídas de una textura EXR (`pos-33.exr`); 7 niveles de detalle (`py-lod1…7.glb`); matcap + "thickness" (falso subsurface) | Titulares HTML sobre la escena | LOD por distancia + instancing: miles de piezas a bajo costo |
| 9 | Active Theory | Sitio del Día 7.95 | Scroll virtual | Sigue una línea luminosa en forma de ocho (`CatmullRom`) | Motor propio "Hydra" que dibuja en un hilo aparte (`hydra-thread.js`); detecta la potencia de la GPU y ajusta calidad; bloom + FXAA; video como textura dentro de un anillo | Fuentes MSDF (NB Architekt) dentro de WebGL | Detección de GPU y DPR controlado |
| 10 | Bruno Simon | Sitio del Día 8.04 | No usa scroll: se maneja un auto con el teclado | Sigue al auto | Three r187 con WebGPU y materiales por nodos (TSL); física Rapier (wasm); cada modelo separado en "visual" y "físico"; vegetación instanciada; matcap; sombras | "Click to start" y textos en la escena | 4 MB de JS; Draco + KTX2 |

## Contraejemplos (premiados sin WebGL)

- **HF-11 / Oil Stain Lab (Sitio del Día 7.41):** no hay WebGL. Es un video de 6,4 MB con tipografía
  gigante escalonada encima; Lenis deja el scroll trabado hasta tocar "Enter".
- **Hildén & Kaira (Sitio del Día):** GSAP ScrollTrigger + Lenis con imágenes y un logo cromado
  pre-renderizado; el "3D" es una imagen.

## Patrones que se repiten

1. **Dos formas de atar el scroll:** scroll nativo + Lenis + ScrollTrigger con `scrub` (Sleep Well,
   La Boîte, Huy Phan, Dala), o scroll virtual con la página bloqueada (Igloo, Lusion, Messenger,
   Active Theory). El primero mantiene la barra, el teclado y la accesibilidad del navegador.
2. **Cámara sobre curva:** `CatmullRomCurve3` + `getPointAt(progreso)` en 6 de los 10.
3. **Materiales:** vidrio/hielo con `transmission` (caro) en los más vistosos; **matcap** (barato, sin
   luces en tiempo real) en Lusion, Dala y Bruno Simon; toon en Messenger.
4. **Peso:** geometría Draco y texturas KTX2 en casi todos; varias resoluciones del mismo modelo
   (Lusion `_ld/_hd`, Dala `lod1…7`); decodificación en workers.
5. **Texto:** HTML encima del canvas (indexable, accesible) o fuentes MSDF dentro de WebGL (más
   integrado, invisible para Google).
6. **Carga:** pantalla con porcentaje real (Lusion, Retronova) y póster mientras llega lo pesado.
