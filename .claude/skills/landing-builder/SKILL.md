---
name: landing-builder
description: Mejora la web existente de Refrigeraciones Onix con el framework F.R.A.M.E. (Fundación, Render, Animación, Montaje, Entrega) y fal.ai. Usar cuando se pida mejorar el hero, el movimiento, el copy, el ritmo o los assets de imagen y video de esta landing. No sirve para construir una web nueva.
---

# Landing Builder · F.R.A.M.E. en modo mejora

El framework completo está en `framework-original.md` (skill de Ben Corde / Imperio Digital, v1.1-fal). Léelo antes de trabajar. **Lo que dice este archivo manda sobre el original.**

## Qué se mejora
- La web que ya existe, en `web3d/` (hero 3D más todas las secciones). El `index.html` de la raíz es la versión estática liviana: tocarlo solo si el usuario lo pide.
- No se rehace desde cero, no se cambia de stack y no se genera un proyecto aparte en Claude Design: los cambios se aplican directo en el código.

## Inputs, ya resueltos
- **Input 1 (producto):** `PRODUCT.md`. No volver a preguntarlo.
- **Input 2 (referencia de Motion Sites):** opcional. Sin referencia, el mood es el de `docs/sistema-diseno.md`. Si el usuario pega una, manda en cinematografía, ritmo y movimiento, nunca en la paleta.
- **Input 3 (capturas):** las capturas de la web actual, más las del template si las adjunta.

## Límites del proyecto
- Paleta actual sin cambios (pedido del dueño). Tipografía: Red Hat Display, Text y Mono.
- Tratamiento de "usted". Copy en español rioplatense formal. Sin superlativos ni lenguaje de oferta.
- **Nada inventado:** sin testimonios, cifras, precios, clientes ni certificaciones falsas. La sección de pricing del original no se usa. Los testimonios se publican solo con citas reales.
- Las imágenes y videos generados son ambientación o esquema: nunca se presentan como obra propia ni reemplazan las fotos reales. Nada de split doméstico como imagen principal.
- Visitantes en celular y con datos móviles: todo video va diferido, con póster, respeto de `prefers-reduced-motion` y un peso máximo de 2 MB.

## Cómo trabajar
1. Mirar la web corriendo (`onix-3d` en `.claude/launch.json`, puerto 5175) en escritorio y celular.
2. Diagnosticar contra las directrices del original: espaciado, apertura fuerte, transiciones suaves, coherencia de marca, mobile-first.
3. Entregar las 7 secciones como **diferencias**, no como obra nueva:
   1. Identidad: confirmar la actual y señalar incoherencias.
   2. Copy: solo los textos que cambian, antes y después.
   3. a 5. Prompts de Imagen 1, Imagen 2 y transición: solo si hay un lugar concreto de la web donde el video aporte. Decir cuál.
   6. En lugar del prompt para Claude Design: plan de cambios por archivo, priorizado.
   7. Wireframe solo de las secciones que cambian.
4. Aplicar los cambios que el usuario apruebe y verificarlos en el navegador.

## fal.ai
- No lanzar ninguna generación sin confirmación explícita, con el costo de cada paso a la vista.
- Verificar los endpoint ID y parámetros del original con las herramientas del conector antes de usarlos: el catálogo cambia.
- Secuencia con pausa para aprobar: Imagen 1 → Imagen 2 → video.
