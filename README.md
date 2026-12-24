# Página de cortinas

Página de una sola pantalla larga, sin instalación: HTML, CSS y JavaScript.

## Cambiar datos

- **Nombre, celular y ciudades:** bloque `NEGOCIO`, al inicio de `script.js`. El nombre también está en el `<title>`, la descripción y los datos de Google (`application/ld+json`) de `index.html`.
- **Colores y tipos de cortina:** `COLORES` y `TIPOS` en `script.js`; los textos de cada tipo están en `index.html`.
- **Ideas por espacio:** `IDEAS` en `script.js` y la sección `#ideas` de `index.html`.
- Al cambiar `styles.css` o `script.js`, sube el número de `?v=` en `index.html`.

## Imágenes

- `img/seq/` tiene 17 imágenes por cortina, de cerrada (`-0`) a abierta (`-16`). Las que terminan en `-m` marcan la tela y permiten cambiar el color.
- Son ilustraciones 3D, no trabajos reales. Cuando haya fotos, reemplaza `sala.webp`, `alcoba.webp`, `estudio.webp` y `ventanal.webp` (1200 × 860).

## Pendiente

- Nombre del negocio y logo.
- Dirección final de la página: `canonical` y `og:url` en `index.html`, y `sitemap.xml`.
- Confirmar con la propietaria los tipos, colores, extras y si atiende otros municipios.
