# Página de cortinas

Una habitación en 3D pasa del amanecer a la noche mientras se baja por la página. HTML, CSS y JavaScript, sin instalación. Ábrela con un servidor local (`py -m http.server 8000` y abre `http://localhost:8000`), no con doble clic, porque usa módulos.

## Cambiar datos

- **Nombre, celular, colores y tipos:** al inicio de `script.js` (`NEGOCIO`, `COLORES`, `TIPOS`, `IDEAS`). El nombre también está en el `<title>`, la descripción y `application/ld+json` de `index.html`.
- **Diseñador de ventana:** también al inicio de `script.js`: `PAREDES` (colores de pared), `VENTANAS`, `MARCOS`, `CAPAS` (qué cortinas se pueden combinar) y `COMBOS` (combinaciones listas). La forma de cada ventana está en `MODELOS`, en `escena.js`.
- **Textos:** `index.html`.
- **Movimiento de cámara y hora de cada sección:** `ACTOS` en `script.js`. `p` es qué tan abierta está la cortina (0 a 1) y `hora` el momento del día (0 amanecer, 1 noche).
- **Luz, telas y habitación:** `escena.js`. No hace falta tocarlo para cambios normales.
- Al cambiar `styles.css`, `script.js` o `escena.js`, sube su `?v=` en `index.html` (el de `escena.js` también está al final de `script.js`).

## Imágenes

- `img/sala`, `alcoba`, `estudio` y `ventanal` (1500 × 1000) son ilustraciones 3D. Cuando haya fotos de trabajos reales, reemplázalas con el mismo nombre.
- `img/combos/` son las miniaturas de las combinaciones (480 × 336). Si cambias una combinación en `COMBOS`, cambia también su miniatura y su `img/fijas/idea-….webp`.
- `img/fijas/` se usa solo si el equipo no tiene 3D.
- `vendor/three.min.js` es Three.js (licencia MIT).

## Pendiente

- Nombre del negocio y logo.
- Dirección definitiva: `canonical`, `og:url`, `og:image` y datos de Google en `index.html`, y `sitemap.xml`.
- Confirmar con la propietaria tipos, colores, extras y si atiende otros municipios.
