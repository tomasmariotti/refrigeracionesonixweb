# Informe final · web completa de Refrigeraciones Onix (`web3d/`)

## 1. Herramientas
| Herramienta | Dónde | Qué aportó / por qué no |
|---|---|---|
| Taste (design-taste-frontend) | Mapa (paso 2) y verificación final | Tipo de sitio, una sección por pantalla, sin textos bajo las fotos, sin revelaciones en todas las secciones, contraste 7:1. Su verificador corrigió contraste, foco, desbordes y tamaños táctiles. |
| Impeccable | Pasos 1, 2, 4 y 5 | Ficha del sistema (extract), audit y critique inicial y final, shape del mapa, overdrive en Obras, typeset en Valor, animate/delight (dibujo, conversación, confirmación del formulario), clarify/polish/adapt/harden/optimize en el paso 4. |
| 21st | Testimonios, cifras, preguntas, formulario | Se trajo el código de un componente de testimonios y cifras (patrón de cifra que aparece al pasar). Para preguntas y formulario se usaron los patrones de sus resultados de búsqueda (altura animada, errores al salir del campo, confirmación con tilde): el plan gratis permite 2 descargas por día. Precios: no aplica (el sitio no publica precios). |
| Stageshow | Proceso | Conversación de WhatsApp en un teléfono que cuenta los 4 pasos, con pausa. Su kit es React; se aplicaron sus reglas en HTML para no sumar ~45 KB. |
| dimensional-drawing | Servicios | Corte A-A acotado de la unidad de baja silueta en su pleno, con códigos y tabla de valores de referencia. |
| dimensional-drawing-motion | Servicios | El dibujo se traza con el scroll en su orden (contorno → cotas → letras), punteadas con fundido, rellenos después del trazo. |
| Navegador | Todo el proceso | Playwright MCP no conecta; se usó Chrome sin ventana (capturas por sección, escaneo a 6 anchos, recorrido al 10 %, prueba del formulario, medición de fps y peso). |

## 2. Secciones
1. **Navegación**: barra que se vuelve sólida al salir del hero, sección activa marcada, menú a pantalla completa en celular, botón de WhatsApp fijo abajo en celular.
2. **Hero 3D** (sin cambios).
3. **Propuesta de valor**: frase grande que se ilumina palabra por palabra; tres contrastes.
4. **Servicios**: dibujo técnico acotado + los 4 servicios.
5. **Proceso**: 4 pasos sincronizados con la conversación animada.
6. **Obras** (overdrive): capítulos fijos con fotos reales (Figueroa Alcorta, Vivienda ECO, Araujo, locales), línea de corte, foto de detalle y antes/después deslizable de Olleros.
7. **En números**: 12 pisos, 6 obras, 1 responsable, años [DATO REAL].
8. **Testimonios**: 3 citas elegibles a mano, hoy con [DATO REAL].
9. **Nosotros**: espacio para foto y nombre del ingeniero, frase del estudio, 4 compromisos.
10. **Preguntas frecuentes**: 5 preguntas con apertura animada.
11. **Presupuesto**: recorrido en 3 pasos, formulario que valida, abre WhatsApp con el mensaje armado y confirma; datos de contacto.
12. **Cierre y footer**: llamado final, contacto, secciones, legal.

## 3. Datos reales que faltan
- Testimonios: 2 o 3 citas con nombre, estudio o empresa y obra (con permiso).
- Foto del ingeniero responsable, nombre y matrícula.
- Años de trayectoria (y, si se quiere, m² climatizados u obras totales).
- Las fotos de Olleros "antes" están en HEIC y los videos en MP4/MOV: si se quiere más antes/después, exportar a JPG.
- Dominio definitivo (para metadatos y sitemap).

## 4. Cómo publicar
> Actualizado el 2026-12-03: seguir [publicar.md](publicar.md). `vercel.json` ya compila `web3d/`, así que Root Directory queda vacío.

1. `cd web3d` → `npm install` → `npm run build` (genera `web3d/dist`).
2. En Vercel: nuevo proyecto desde el repositorio, **Root Directory** `web3d`, framework **Vite**, build `npm run build`, output `dist`.
3. Conectar el dominio y revisar en un celular real de gama media (fps y carga).
4. Opcional: reemplazar el sitio estático actual de la raíz por esta versión cuando estén los datos reales.

No se publicó nada: queda para tu aprobación.
