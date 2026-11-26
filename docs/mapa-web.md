# Mapa de la web completa · Refrigeraciones Onix

Tipo (Taste): **service** (se contrata a la empresa). Excepción ya acordada: el hero 3D (rubro técnico, pedido del brief).
Objetivo único: consulta por WhatsApp / presupuesto. Sistema: `docs/sistema-diseno.md`. Material: `C:\Users\marib\Downloads\martin proyectos` (fotos reales: Figueroa Alcorta 35, Veterinaria Panda 70, Olleros 24 + 17 "antes", Vivienda ECO 17, Araujo 11, Lavadero Mauro 6).

## Reglas que cambian lo construido en la Fase 5
- **Movimiento:** se quitan las revelaciones al scrollear de cada sección (Taste lo prohíbe y pesa en celulares). Queda: el hero, **dos momentos dedicados** (valor y proyectos) y las microinteracciones al pasar el mouse/tocar. Mismas curvas y tiempos.
- **Sin textos debajo de las fotos** (Taste, regla 1): el dato de cada obra va en su propia columna o capa, nunca como epígrafe.
- **Una sección por pantalla** (1 o 2 pantallas a 1440×900), bordes laterales iguales.
- **Nada inventado:** cifras, testimonios y nombres de clientes solo reales; lo que falta se marca **[DATO REAL]**.

## Secciones

| # | Sección | Objetivo | Idea visual (composición propia) | Interacción principal | Herramientas |
|---|---|---|---|---|---|
| 1 | Navegación | Ir directo a obras o presupuesto sin recorrer el hero | Barra fina que aparece al salir del hero: logo, Servicios · Proceso · Obras · Nosotros · Preguntas, botón WhatsApp. En celular, menú a pantalla completa + barra de WhatsApp abajo | Ancla con el recorrido de 1,3 s; marca la sección activa | Taste (nav), Impeccable layout |
| 2 | Hero (existente) | Mostrar que la climatización no se ve | Sin cambios | Scroll de 5 momentos | — |
| 3 | Propuesta de valor | Decir en una frase por qué Onix y no un instalador | Momento tipográfico: frase grande a todo el ancho que se ilumina palabra por palabra con el scroll; debajo, tres contrastes cortos (sin bajar cielorrasos · sin equipos a la vista · un solo responsable) | Momento dedicado 1 (palabra por palabra) | Taste (moment word-highlight), Impeccable typeset |
| 4 | Servicios | Mostrar alcance técnico | Dividido: a la izquierda un **dibujo técnico con medidas** de la unidad de baja silueta en su pleno (cotas, anotaciones); a la derecha los 4 servicios en filas | El dibujo se traza con el scroll si queda fluido; filas con hover | **dimensional-drawing (+ motion)**, Impeccable layout |
| 5 | Proceso de trabajo | Sacar el miedo a escribir: qué pasa después del WhatsApp | Teléfono con una **conversación de WhatsApp estilizada** (consulta → primera lectura técnica → visita → presupuesto) junto a 4 pasos numerados en vertical | La conversación se escribe sola en bucle (pausa disponible) | **Stageshow**, Impeccable animate |
| 6 | Proyectos (sección clave) | Probar con obra real | Capítulos de foto a pantalla completa, uno por obra, con el dato en una capa lateral; Olleros con **antes / después** deslizable; filtro Viviendas · Edificios · Comercios | Momento dedicado 2 (capítulos que se pinan) + comparador | **Impeccable overdrive**, Taste (photo-chapters), fotos reales |
| 7 | Números y prueba | Dar escala verificable | Banda marino con cifras grandes **solo reales**: 12 pisos (Araujo), 6 obras documentadas, CABA y GBA; años de trayectoria y m² climatizados = [DATO REAL] | Hover sobre cada cifra muestra la obra de origen | Impeccable bolder/colorize |
| 8 | Testimonios | Voz de un arquitecto o constructora | Una cita grande por vez con nombre, estudio y obra; 2–3 espacios **[DATO REAL]** (no se inventan) | Cambio manual entre citas (sin rotación automática) | **21st** (componente de testimonios, rediseñado), Impeccable quieter |
| 9 | Sobre nosotros | Poner cara al responsable técnico | Fondo tinta: foto del ingeniero [DATO REAL], frase del estudio y los 4 compromisos como rótulo de plano | Ninguna (lectura) | Impeccable typeset |
| 10 | Preguntas frecuentes | Resolver dudas antes de escribir | Planilla de plano con título fijo a la izquierda | Acordeón accesible | **21st** (acordeón, rediseñado), Impeccable clarify |
| 11 | Llamado final + formulario | Convertir | Recorrido de 3 pasos + formulario que arma el mensaje de WhatsApp + datos de contacto | Validación por campo y **confirmación** visible tras el envío | **21st** (formulario, rediseñado), Impeccable delight |
| 12 | Footer | Cerrar y dar contacto | Footer de visita: contactos, navegación, zona, legal | Hover en enlaces | Taste (footer-visit) |

## Herramientas transversales
- **Taste:** dirección de arte por sección (composición, tipografía, ritmo, color) y su verificador al final.
- **Impeccable:** layout, typeset, colorize, bolder/quieter, animate, delight por sección; overdrive en Proyectos; clarify, polish, adapt, harden, optimize en el paso 4; audit y critique en el paso 5 (comparados con `docs/jurado/paso1-*.md`).
- **Navegador:** capturas y recorrido al 10 % con Chrome sin ventana (Playwright MCP no conecta, ver inventario).
- **3D:** solo en el hero; el "detalle extra" es el dibujo técnico de Servicios (SVG, liviano).

## Riesgos que aviso desde ya
- **Stageshow:** encaja en Proceso solo si la conversación es sobria (marca, sin emojis). Si se ve como maqueta de app, la paso a una lámina estática.
- **dimensional-drawing-motion:** se activa con el scroll solo si mantiene 60 fps en celular; si no, el dibujo queda fijo.
- **21st:** la búsqueda funciona; traer el código de un componente puede requerir tu clave o créditos. Si falla, construyo el componente a mano con el mismo patrón.
