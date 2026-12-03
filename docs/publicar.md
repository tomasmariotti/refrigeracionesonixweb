# Publicar la web 3D (`web3d/`)

Estado al 2026-12-03: configuración lista, **nada publicado**.

## Qué quedó preparado
- `vercel.json` (raíz) instala y compila `web3d/` y publica `web3d/dist`.
- `web3d/public/404.html`: página de error propia.
- Probado en una copia limpia con solo los archivos que entrarían al commit: instala, compila y las 32 rutas locales de las páginas existen. La instalación se hizo sin red, desde la caché de esta máquina. No se probó en Vercel.

## Pasos
1. Commit de `web3d/`, `vercel.json` y `docs/`. Los otros cambios sin commit de la raíz (versión estática, archivos de la versión React) no hacen falta para publicar: revisarlos aparte.
2. Subir la rama `rediseno-web`.
3. En el proyecto de Vercel, comprobar que **Root Directory esté vacío** (la raíz del repositorio). La configuración sale de `vercel.json`.
4. Probar la vista previa en un celular real: fluidez y batería en el hero, menú, formulario que abre WhatsApp.
5. Unir a `main` para que pase a producción (si Vercel publica desde `main`).
6. Con el dominio conectado: probar el enlace en WhatsApp (imagen y título) y enviar `sitemap.xml` en Google Search Console.

## Antes de unir a `main`
- Confirmar el dominio. Los metadatos, `robots.txt` y `sitemap.xml` usan `refrigeracionesonix.com.ar`.
- Ocultos hasta tener datos: testimonios, años de trayectoria, foto, nombre y matrícula del ingeniero, y la cota `W1`.

## Volver atrás
- En Vercel, "Instant Rollback" al despliegue anterior.
- Para publicar la versión estática de la raíz (requiere también sus archivos, hoy sin commit), `vercel.json` era:

```json
{
  "framework": null,
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```
