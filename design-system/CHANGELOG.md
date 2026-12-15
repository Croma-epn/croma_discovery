# Registro de cambios: croma-tokens

Fuente de verdad: `assets-v6-sprint_3/css/tokens.css`. Cada versión se publica con un tag `tokens-vX.Y.Z` y el front la instala con
`npm install github:Croma-epn/croma_discovery#tokens-vX.Y.Z`.

Etiquetas: **Agregado** · **Mejorado** · **Corregido** · **Eliminado**.
Versión: mayor si se elimina o renombra un token, menor si se agrega, parche si solo cambia un valor.

## 2.1.1 (2026-12-14)

Sin cambios en los tokens: solo se actualizan las recetas y la guía del guardado manual (HU07).

### Mejorado
- `RECETAS.md`: hora del último guardado y aviso «Si sales sin guardar, pierdes tus cambios» en dos líneas junto al botón
  Guardar (`.save-info` y `.save-warning`).
- `DESIGN.md`: el botón Guardar describe el aviso y la ventana de error con «Reintentar» y «Salir sin guardar».

### Eliminado
- `RECETAS.md`: `.dialog-buttons-column`, que el prototipo ya no usa.

### Lo que cambia en el front
Reinstalar con el tag `tokens-v2.1.1` y seguir las recetas nuevas del guardado.

## 2.1.0 (2026-12-14)

### Agregado
- `duracion-giro` (1,5 s): una vuelta del ícono de «Guardando…» en el botón Guardar (HU07).
- `duracion-guardando` (1,5 s): solo del prototipo, simula lo que tarda el servidor. El front no lo usa: ahí lo marca el servidor.
- `RECETAS.md`: botón Guardar (`.save-btn` y sus estados) y hora del último guardado (`.save-time`).

### Mejorado
- La fuente de verdad pasa a `assets-v6-sprint_3/css/tokens.css` (prototipo del Sprint 3).

### Lo que cambia en el front
Reinstalar con el tag `tokens-v2.1.0` y cambiar la ruta del import de `assets-v5-sprint_2` a `assets-v6-sprint_3`, si se importa
por ruta y no por `croma-tokens/tokens.css`.

## 2.0.0 (2026-12-03)

### Agregado
- `RECETAS.md`: cada elemento del prototipo traducido a clases de Tailwind con el puente. Se genera con `npm run recetas`.

### Mejorado
- `dominio-pantalla-ancho` pasa a `nodo-ancho` y `dominio-pantalla-alto-min` a `nodo-alto-min`, mismos valores. Son medidas de diseño
  de la pantalla en el lienzo, no reglas de negocio que valide el back; `dominio-*` queda solo para esas reglas.

### Lo que cambia en el front
Reinstalar con el tag `tokens-v2.0.0` y reemplazar `--croma-dominio-pantalla-ancho` por `--croma-nodo-ancho` y
`--croma-dominio-pantalla-alto-min` por `--croma-nodo-alto-min`.

## 1.0.0 (2026-12-02)

Primera versión que el front instala como paquete. Hasta ahora el front copiaba los valores a mano en `src/app/globals.css`.

### Agregado
- `tailwind.css`: puente a Tailwind v4 (colores, letra, peso, fuente, interlineado, interletrado, radio, sombra, espacio,
  tamaños, puntos de quiebre y una clase por estilo de texto). Se genera con `npm run puente`.
- `compat-front.css`: temporal; los nombres viejos del front apuntando a los tokens de Croma.
- Escalas de primitivos `radio-*`, `letra-*` y `tamano-*`. Con ellas, color, espacio, radio, letra y tamaño tienen dos capas.
- Primitivos de color `morado-150`, `morado-450`, `morado-650`, `morado-675`, `peligro-50` y la familia `lavanda-200/300/500`.
- Colores de estado éxito e información: `color-exito-*` y `color-info-*` (texto, fondo, borde e ícono).
- `color-foco`: contorno de foco con teclado.
- Estilos de texto `estilo-display`, `estilo-titulo-3xl` a `estilo-titulo-md`, `estilo-cuerpo-md`, `estilo-etiqueta-sm` y `estilo-nota-sm`.
- Sombras compuestas `sombra-halo`, `sombra-halo-doble` y `sombra-halo-amplio`.
- `rejilla-columnas`: columnas de la rejilla de proyectos (5, 4, 3 y 1 según el punto de quiebre).
- `decoracion-desfase-sm`, `decoracion-desfase-lg-x` y `decoracion-desfase-lg-y`.
- `color-lienzo-punto`: color de la cuadrícula de puntos del lienzo.
- Proporciones fluidas: `relleno-pagina-fluido`, `relleno-acceso-fluido`, `relleno-acceso-superior-fluido`, `ancho-nombre-barra-max`,
  `ancho-lienzo-vacio-max`, `ancho-tipo-componente-max`, `alto-propiedades-movil-max`, `ancho-demo-max`, `acceso-fraccion-lateral`,
  `acceso-fraccion-principal`, `decoracion-circulo-md-x`, `decoracion-circulo-md-y` y `descripcion-lineas`.
- Valores que estaban en el JS: `lienzo-columnas`, `lienzo-ajuste`, `lienzo-vista-x`, `lienzo-vista-y`, `lienzo-margen-vista`,
  `retraso-foco`, `avisos-max`, `dominio-contrasena-min`, `dominio-portada-lado-max` y `dominio-portada-calidad`.
- `diagrama-punto`: el punteado y su animación salen del mismo número.
- Estilos de texto `estilo-cuerpo-sm`, `estilo-parrafo-sm`, `estilo-parrafo-md`, `estilo-compacto-sm`, `estilo-etiqueta-md`,
  `estilo-etiqueta-sm-semi`, `estilo-advertencia-sm`, `estilo-boton-md` y `estilo-boton-sm`. Reemplazan los `font-size`,
  `font-weight` y `line-height` sueltos de 48 reglas del prototipo.
- `interlineado-ajustado` (1): una sola línea centrada, en botones e íconos de texto.

### Mejorado
- **Unidades en rem** (1rem = 16px) en espacio, letra, radio, tamaño, anchos, altos, decoración y puntos de quiebre. Siguen en px
  los bordes, el foco, las sombras, los halos, `ajuste-optico` y el lienzo, que son coordenadas del modelo.
  `dominio-pantalla-alto-min` pasa a 5rem para que una pantalla vacía crezca con su texto.
- `separacion-menu` se renombra a `margen-menu`: es una posición, no un gap.
- Los semánticos de color que tenían el hex escrito apuntan a un primitivo. Los colores con transparencia usan
  `color-mix(in srgb, var(--croma-color-…) N%, transparent)`.
- Las sombras toman su color de un primitivo.
- La vista inicial del lienzo pasa de 110 a 112 px, el ajuste al soltar una pantalla de 10 a 8 px y el margen de la vista de 70 a
  72 px (escala de 8).
- `icono-trazo` pasa de 1.8 a 1.5 px y el trazo ya no cambia con el tamaño del ícono.
- Íconos: el prototipo deja su sprite propio y usa Lucide 1.72.0, la misma biblioteca y versión que el front (`lucide-react`).
  Equivalencias en `DESIGN.md`.
- Valores ajustados a la escala de 4 y 8 puntos: `halo-md` 48, `halo-lg` 88, `ancho-formulario` y `ancho-aviso` 392,
  `ancho-modal` 512, `ancho-menu-amplio` y `ancho-paleta` 248, `ancho-acceso-lateral` 328, `ancho-aviso-min` 232.

### Corregido
- `neutro-500` pasa de `#767180` a `#716c7b`. Así `texto-secundario` llega a 4.6:1 sobre los fondos grises (WCAG 1.4.3).
- El contorno de foco usa `color-foco` (5.9:1) en lugar de `principal-tenue` (2.7:1), según WCAG 1.4.11.

### Eliminado
- `color-seleccion-fondo`, `fuente-codigo`, `peso-normal`, `anillo-resaltado`, `anillo-linea`, `duracion-destello`,
  `duracion-resaltado`, `duracion-aviso-largo`, `desplazamiento-oculto`, `casilla`, `opacidad-arrastre`, `opacidad-guia` y
  `dominio-pantalla-nombre-max`. Eran de funciones que v5 no tiene.
- `icono-trazo-puntos`: con Lucide ya no hay íconos de puntos dibujados aparte.

### Lo que cambia en el front al migrar (frente a su `globals.css` de `develop`, commit `976b091`)
| Token del front | Antes | Ahora |
|---|---|---|
| `text-cuerpo` | 14px | 16px |
| `text-subtitulo` | 18px | 20px |
| `text-seccion` | 20px | 24px |
| `text-nota` | 11px | 12px |
| `text-titulo` | 29px | 24 a 32px (fluido) |
| `radius-control` | 10px | 8px |
| `radius-tarjeta` | 15px | 12px |
| `radius-modal` | 18px | 16px |
| `color-texto-secundario` | `#767180` | `#716c7b` |
| `color-campo-foco` | `#e7e1f4` | `#ece7fa` |
| `color-diagrama-fondo` | `#352756` | `#372a5e` |
| `color-morado-600` | `#5d3ea5` | `#5a3fa8` |

Tokens del front que no existen con ese nombre y su equivalente:

| Token del front | Equivalente |
|---|---|
| `shadow-tarjeta`, `shadow-aviso` | `sombra-elevada` |
| `font-weight-boton` (650) | `peso-negrita` (700) |
| `text-micro` (10px) | `letra-nota` (12px) |
| `radius-marca` (13px) | `radio-tarjeta` (12px) |
| `color-diagrama-borde` | `color-blanco-medio` |
| `shadow-halo-grande` | `sombra-halo-amplio` |
| `shadow-halo-pequeno` | `sombra-halo` |
