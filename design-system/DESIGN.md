# Croma: design system

| Estado | Versión | Última actualización | Responsable |
|---|---|---|---|
| Listo para el front | 2.1.1 | 2026-12-14 | Discovery de Croma |

Guía para quien programa el front (Next.js, Tailwind v4, shadcn) y para la IA que lo ayude. Los valores están en
`tokens.css`; este archivo dice qué token usar, dónde y con qué reglas. Si algo de aquí contradice a `tokens.css`, manda `tokens.css`.

- Paquete: `croma-tokens`. Archivo: `node_modules/croma-tokens/assets-v6-sprint_3/css/tokens.css`.
- Versión y cambios: `CHANGELOG.md` (en este mismo paquete).
- Referencia visual: el prototipo `croma_v6-sprint_3.html` del repo Discovery.

## Reglas
1. **Nunca escribas un valor.** Nada de hex, rgb, px ni rem en componentes, tampoco en clases sueltas de Tailwind (`text-[17px]`,
   `w-[390px]`, `shadow-[…]`) ni en `style={{…}}`. Si falta un valor, se pide al Discovery y se agrega a `tokens.css`.
2. **Usa solo semánticos.** Los primitivos (`color-morado-500`, `espacio-16`, `radio-8`, `letra-16`, `tamano-24`) no se usan en
   componentes ni se exponen en `@theme`.
3. **Cada token en su propiedad.** `relleno-*` para padding, `margen-*` para margin y posiciones, `separacion-*` para gap,
   `color-*-fondo` para fondos, `color-texto-*` para texto y `color-*-borde` para bordes.
4. **No uses la escala que trae Tailwind** (`p-4`, `text-sm`, `rounded-md`, `font-semibold`): usa sus valores, no los de Croma.
5. **Todo texto usa un estilo** (`font: var(--croma-estilo-*)`). Para resaltar una parte (un dato, una opción elegida) cambia
   solo el peso con `peso-*`: hereda el tamaño y el interlineado del estilo de su contenedor.

## Unidades
- **rem** en todo lo que mide contenido: espacio, letra, radios, tamaños, anchos, altos y puntos de quiebre (1rem = 16px).
  Así la interfaz respeta el tamaño de letra que la persona configura en su navegador, igual que Tailwind v4.
- **px** solo en bordes (`borde`), foco, sombras, halos, `ajuste-optico` y el lienzo (`lienzo-*`, `nodo-ancho`):
  son coordenadas del modelo, que se guardan en px.
- Si el JS necesita una medida en px, usa `tokenPx(nombre)`: convierte rem con el tamaño de letra raíz.

## Cómo leer un nombre
`--croma-<familia>-<uso>-<variante>`. Por ejemplo, `--croma-color-error-suave` o `--croma-relleno-lg`.
Tallas, de menor a mayor: `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`…

## Tokens por familia
| Familia | Semánticos | Uso |
|---|---|---|
| Superficies | `color-fondo`, `color-superficie`, `color-velo` | Fondo de página, de tarjetas y paneles, y detrás de un modal |
| Texto | `color-texto`, `color-texto-fuerte`, `color-texto-secundario`, `color-texto-invertido`, `color-texto-tenue` | `texto-tenue` solo para íconos decorativos y separadores: no llega a 4.5:1 |
| Marca | `color-principal`, `-oscuro` (hover), `-tenue`, `-suave`, `-palido` | Acciones principales y estados seleccionados |
| Bordes | `color-borde`, `color-borde-campo`, `color-borde-principal` | Separadores, campos, elementos seleccionados |
| Foco | `color-foco`, `anillo-foco`, `foco-ancho`, `foco-separacion` | Todo elemento enfocable con teclado |
| Estados | `color-{error,advertencia,exito,info}-{texto,fondo,borde,icono}`, `color-campo-error` | Mensajes, avisos y validación |
| Oscuro | `color-oscuro-fondo`, `color-oscuro-acento`, `color-panel-texto`, `color-panel-subtitulo`, `color-blanco-{sutil,suave,medio}` | Panel de acceso y avisos (toasts) |
| Lienzo | `color-lienzo-borde`, `color-lienzo-punto`, `color-bloque-borde`, `color-bloque-fondo`, `lienzo-*`, `nodo-*` | Pantallas, bloques, vista inicial, ajuste al soltar y pantallas por fila |
| Texto (estilo) | ver «Estilos de texto» | Peso, tamaño, interlineado y fuente juntos |
| Tamaño de letra | `letra-{nota,etiqueta,cuerpo,destacado,subtitulo,seccion,titulo,portada}` | Mínimo 0.75rem (12px) |
| Peso | `peso-{medio,semi,negrita,extra}` | `extra` solo con `fuente-titulo` (Manrope) |
| Espacio | `relleno-*`, `margen-*`, `separacion-*`, `margen-flotante`, `margen-aviso`, `margen-menu` | Múltiplos de 8 px (de 4 en lo fino), escritos en rem |
| Proporciones | `relleno-pagina-fluido`, `relleno-acceso-fluido`, `ancho-*-max`, `alto-*-max`, `acceso-fraccion-*`, `descripcion-lineas` | Partes fluidas (vw, vh, %, fr) de un `clamp()`, `min()` o una rejilla |
| Radio | `radio-{xs,sm,control,tarjeta,modal,completo}` | `control` en botones y campos; `tarjeta` en tarjetas, avisos y logo |
| Sombra | `sombra-{sutil,boton,reposo,elevada,cajon,modal}`, `sombra-halo*` | Elevación de menor a mayor |
| Tamaño | `icono-{xs,sm,md,lg,xl}`, `caja-{xs,…,xl}`, `alto-control-{mini,denso,grande}`, `alto-control`, `alto-encabezado` | Íconos, avatares y logo, controles |
| Movimiento | `duracion-*`, `retraso-*`, `curva`, `escala-*`, `desplazamiento-*`, `elevacion-hover*` | Respetar `prefers-reduced-motion` |
| Avisos | `duracion-aviso`, `duracion-aviso-accion`, `avisos-max` | Tiempo visible y cuántos se apilan |
| Capas | `capa-{encabezado,panel,menu,modal,aviso}` | z-index de la página |
| Rejilla | `rejilla-columnas`, `quiebre-*` | Columnas de la lista de proyectos |
| Dominio | `dominio-*` | Reglas de las HUs: caracteres (nombre, descripción, búsqueda, contraseña mínima), portada (peso, lado y calidad) y medidas de pantalla. No son de diseño. Un texto que repite un límite («0/30», «máx. 4 MB») lo toma del token |

## Estilos de texto
Nombres por talla, no por h1/h2: el mismo estilo sirve en escritorio y en celular.

| Estilo | Peso · tamaño / interlineado · fuente | Dónde |
|---|---|---|
| `estilo-display` | extra · portada (32–48) / titulo · titulo | Frase principal del acceso |
| `estilo-titulo-3xl` | extra · 32 · titulo | Iniciales de la portada |
| `estilo-titulo-2xl` | extra · titulo (24–32) / titulo · titulo | Título de página |
| `estilo-titulo-xl` | extra · 24 · titulo | Título de modal y de diálogo |
| `estilo-titulo-lg` | extra · 20 · titulo | Marca, lienzo vacío, iniciales en lista |
| `estilo-titulo-md` | extra · 16 · titulo | Nombre de proyecto, títulos de estados vacíos |
| `estilo-cuerpo-md` | normal · 16 / normal · texto | Texto base de la página (`body`) |
| `estilo-cuerpo-sm` | normal · 12 / normal · texto | Textos secundarios, ayudas, avisos, metadatos |
| `estilo-parrafo-md` / `-sm` | normal · 16 o 12 / amplio · texto | Párrafos de varias líneas |
| `estilo-compacto-sm` | normal · 12 / compacto · texto | Descripciones cortas de dos líneas (paleta) |
| `estilo-etiqueta-md` / `-sm` | negrita · 16 o 12 / normal · texto | Etiquetas de campo, opciones de menú, encabezados de sección |
| `estilo-etiqueta-sm-semi` | semi · 12 / normal · texto | Opciones de un selector |
| `estilo-advertencia-sm` | semi · 12 / compacto · texto | Advertencia bajo un campo |
| `estilo-boton-md` / `-sm` | negrita · 16 o 12 / ajustado · texto | Botones |
| `estilo-nota-sm` | medio · 12 · texto | Código de pantalla (VC-n) |

**Sobretítulo** (texto en mayúsculas sobre una sección): `estilo-etiqueta-sm` más `text-transform: uppercase` y
`letter-spacing: var(--croma-interletrado-mayusculas)`. CSS no permite meter esas dos propiedades en `font`.

## Conexión con Tailwind v4 (`src/app/globals.css`)
El paquete trae el puente ya hecho: `croma-tokens/tailwind.css` (generado desde `tokens.css` con `npm run puente` en el
repo Discovery). Expone solo semánticos con nombres de Tailwind y una clase por estilo de texto.
```css
@import "tailwindcss";
@import "croma-tokens/tokens.css";
@import "croma-tokens/tailwind.css";
```

| Familia | Clases que genera |
|---|---|
| Color | `bg-principal`, `text-texto-secundario`, `border-borde-campo`… (`--color-*`) |
| Letra, peso, fuente | `text-cuerpo`, `font-negrita`, `font-titulo` |
| Interlineado, interletrado | `leading-normal`, `tracking-mayusculas` |
| Radio, sombra | `rounded-control`, `shadow-elevada` |
| Espacio (uno por propiedad) | `p-relleno-md`, `m-margen-sm`, `gap-separacion-lg` |
| Tamaños | `size-icono-sm`, `size-caja-md`, `h-alto-control`, `w-ancho-paleta`, `max-w-ancho-modal` |
| Tokens sin clase propia | `z-(--croma-capa-modal)`, `duration-(--croma-duracion-rapida)`, `opacity-(--croma-opacidad-deshabilitado)` |
| Estilos de texto | `estilo-titulo-xl`, `estilo-cuerpo-sm`… |
| Puntos de quiebre | `max-tablet:`, `max-celular:`… (valores fijos: Tailwind no acepta `var()` ahí) |

- **Fuentes:** con `next/font`, redefine `--croma-fuente-texto` y `--croma-fuente-titulo` en el mismo elemento donde
  `next/font` pone sus variables (en Croma, `<body>`).
- **shadcn:** apunta sus variables a Croma, por ejemplo `--primary: var(--croma-color-principal)`,
  `--destructive: var(--croma-color-error)` y `--ring: var(--croma-color-foco)`.
- **Transición:** `croma-tokens/compat-front.css` mantiene los nombres viejos del front (primitivos, `text-micro`,
  `rounded-marca`, `shadow-tarjeta`…) apuntando a Croma. Se quita cuando ningún componente los use.
- Cuando todos los componentes usen clases de Croma, desactiva la escala de Tailwind en `@theme`
  (`--spacing-*: initial;`, `--text-*: initial;`, `--radius-*: initial;`). Si se hace antes, las clases viejas dejan de
  generarse sin dar error.

## Componentes
Receta exacta de cada elemento del prototipo, traducida a clases de Tailwind: `RECETAS.md` (en este paquete).

Variantes con nomenclatura `Propiedad=valor`. Cada combinación debe resolverse.

**Botón**
- `Tipo=primario | secundario | peligro`
- `Tamaño=normal | sm | bloque` (el bloque ocupa todo el ancho y mide `alto-control-grande`)
- `Estado=reposo | hover | presionado | foco | deshabilitado`

| Tipo | Reposo | Hover |
|---|---|---|
| primario | fondo `principal`, texto `texto-invertido`, `sombra-boton` | fondo `principal-oscuro` |
| secundario | fondo `superficie`, borde `borde` | fondo `fondo` |
| peligro | fondo `superficie`, borde `error-borde`, texto `error` | fondo `error-suave` |

- **Presionado:** `escala-presion`.
- **Foco:** contorno `foco-ancho` de `color-foco`, separado `foco-separacion`.
- **Deshabilitado:** `opacidad-deshabilitado`; no reacciona a hover ni a presión.
- Radio `radio-control` (`radio-sm` en el tamaño sm), `peso-negrita` y letra `letra-cuerpo` (`letra-etiqueta` en el tamaño sm).

**Campo de texto:** alto `alto-control-grande`, borde `borde-campo`, radio `radio-control`.
- **Foco:** borde `principal` y contorno `campo-foco`.
- **Error:** borde `error`, fondo `campo-error` y mensaje en `color-error` (reserva `alto-mensaje`).
- **Placeholder:** `texto-secundario`.
- Límite de caracteres: `dominio-*`.

**Aviso (toast):** fondo `oscuro-fondo`, texto `texto-invertido`, ícono `oscuro-acento`, `sombra-elevada`, `radio-tarjeta`.
Ancho entre `ancho-aviso-min` y `ancho-aviso`; dura `duracion-aviso`, o `duracion-aviso-accion` si tiene botón.

**Botón Guardar (HU07):** botón secundario sm de alto `alto-control-mini`; en su lugar muestra cómo va el guardado y no cambia
de ancho (mide lo que su estado más largo). A su izquierda, dos líneas centradas y siempre visibles, separadas `separacion-2xs`:
la hora del último guardado en `estilo-nota-sm` y `texto-secundario`, y debajo «Si sales sin guardar, pierdes tus cambios» en
`estilo-advertencia-sm` y `advertencia-texto`. Se ven completas: si falta espacio, se acorta el nombre del proyecto.

| Estado | Ícono (Lucide) | Texto | Colores |
|---|---|---|---|
| Sin guardar | `save` / `Save` | Guardar | los del botón secundario |
| Guardando | `loader-circle` / `LoaderCircle`, gira cada `duracion-giro` | Guardando… | los del botón secundario |
| Guardado | `check` / `Check` | Ya todo está guardado (dura `duracion-aviso`) | fondo `exito-fondo`, borde `exito-borde`, texto `exito-texto` |
| Error | `circle-exclamation-point` / `CircleExclamationPoint` | No se pudo guardar | fondo `error-suave`, borde `error-borde`, texto `error` |

Si falla, se abre una ventana de error (diálogo con ícono `circle-exclamation-point`) con «Salir sin guardar» (peligro) y
«Reintentar» (principal, con el foco); Esc o clic fuera solo la cierran.

`duracion-guardando` es solo del prototipo (simula el servidor); el front no lo usa.

**Íconos:** una sola biblioteca, **Lucide 1.72.0**. No se dibujan íconos propios.
- Front: solo `lucide-react` (no `react-icons`). `size` con `icono-*`, `strokeWidth={1.5}` y `absoluteStrokeWidth`, para que
  el trazo no cambie con el tamaño. Color por `currentColor` (tokens de texto). Decorativos: `aria-hidden="true"`.
- Prototipo: el paquete `lucide` (misma versión) desde el CDN, en `js/ui/icons.js`: `<i class="ic" data-lucide="nombre">` en el
  HTML fijo e `icon('nombre')` en el HTML que arma el JS. Para sumar un ícono, se agrega su nombre a `NAMES`.

| Concepto | Lucide (prototipo) | `lucide-react` (front) |
|---|---|---|
| Vista de tablero / lista | `layout-grid` / `list` | `LayoutGrid` / `List` |
| Proyecto, crear, flecha de avanzar | `folder`, `plus`, `arrow-right` | `Folder`, `Plus`, `ArrowRight` |
| Cerrar sesión, usuario, correo, contraseña | `log-out`, `user`, `mail`, `lock` | `LogOut`, `User`, `Mail`, `Lock` |
| Mostrar / ocultar contraseña | `eye` / `eye-off` | `Eye` / `EyeOff` |
| Éxito, aviso, cerrar | `check`, `info`, `x` | `Check`, `Info`, `X` |
| Editar, más opciones | `pencil`, `ellipsis-vertical` | `Pencil`, `EllipsisVertical` |
| Flechas de lista y desplegable | `chevron-right`, `chevron-down` | `ChevronRight`, `ChevronDown` |
| Ordenar, buscar | `arrow-down-wide-narrow`, `search` | `ArrowDownWideNarrow`, `Search` |
| Portada, descripción | `image`, `text-align-start` | `Image`, `TextAlignStart` |
| Pantalla, lienzo | `smartphone`, `grid-2x2` | `Smartphone`, `Grid2x2` |
| Campo de texto, campo de selección | `text-cursor-input`, `square-chevron-down` | `TextCursorInput`, `SquareChevronDown` |
| Botón, contenido, formulario | `rectangle-horizontal`, `type`, `clipboard-list` | `RectangleHorizontal`, `Type`, `ClipboardList` |
| Elemento IFML, código, nombre técnico | `layers`, `hash`, `code` | `Layers`, `Hash`, `Code` |
| Nombre de negocio, ancho | `briefcase`, `move-horizontal` | `Briefcase`, `MoveHorizontal` |
Un botón que solo tiene ícono mide al menos 24 × 24 (`alto-control-mini`, 28) y lleva `aria-label`. Es cuadrado:
fija solo el alto (`alto-control-*`) y usa `aspect-ratio: 1`. Un glifo de texto («+», «×») no sustituye a un ícono del sistema.

**Menú** (cuenta, acciones de tarjeta y opciones de un selector)
- `Tipo=acciones | opciones`. En `acciones`, cada opción es un `menuitem`; en `opciones` es un `menuitemradio` con `aria-checked`.
- `Dirección=abajo | arriba` (`.menu-up`: se abre hacia arriba si no cabe abajo). `Ancho=normal (ancho-menu) | amplio (ancho-menu-amplio)`.
- Contenedor: fondo `superficie`, borde `borde`, `radio-tarjeta`, `sombra-elevada`, relleno `relleno-sm`, `capa-menu`; aparece con
  `duracion-rapida` y queda a `margen-menu` del botón que lo abre.
- Opción: `estilo-etiqueta-sm`, `radio-sm`, ícono `icono-sm`.

| Estado de la opción | Fondo | Texto |
|---|---|---|
| reposo | — | `texto` (ícono `texto-tenue`) |
| hover o foco | `principal-palido` | `texto` |
| elegida (`aria-checked`) | `principal-suave` | `principal`, `peso-negrita` |
| peligro (`.danger`) | — (hover `error-suave`) | `error` |

- Teclado: flechas, Inicio y Fin recorren las opciones; Escape cierra y devuelve el foco al botón; Tab cierra.
  El botón lleva `aria-haspopup`, `aria-expanded` y `aria-controls`.
- Separador: `border-top` de `borde` con `margen-xs` / `margen-sm`.

**Modal y diálogo de confirmación**
- `Tipo=formulario (modal) | confirmación (diálogo)`. `Ancho=normal (ancho-modal) | amplio (ancho-modal-amplio)`.
- Velo: `color-velo` con `desenfoque-velo`, `capa-modal`. Caja: `superficie`, `radio-modal`, `sombra-modal`, relleno `relleno-2xl`
  (`relleno-xl` en celular).
- Encabezado: título `estilo-titulo-xl` con `interletrado-subtitulo`, texto `estilo-cuerpo-sm` en `texto-secundario`.
- Diálogo: ícono en caja `caja-lg` con fondo `error-suave` e ícono `error`; texto `estilo-parrafo-md` en `texto-fuerte`.
- Acciones abajo, separadas `separacion-sm`, a `margen-2xl` del contenido.
- Estados: `entrando` (`duracion-normal`) y `saliendo` (`duracion-rapida`).
- Comportamiento: el modal es `role="dialog"` y el diálogo `role="alertdialog"` (con `aria-describedby` al texto); ambos con
  `aria-modal="true"` y `aria-labelledby` al título. Escape o clic en el velo lo cierran.
  El diálogo de confirmación enfoca «Cancelar» al abrir.

**Tarjeta de proyecto**
- `Vista=cuadrícula (.project-card) | lista (.project-row)`. `Tipo=proyecto | crear` (`.create-card`, fondo `principal`).
- Cuadrícula: `superficie`, borde `borde`, `radio-tarjeta`, relleno `relleno-lg`. Portada de `alto-portada` con imagen o
  `fondo-portada` e iniciales `estilo-titulo-3xl` en `portada-iniciales` con `opacidad-iniciales`.
- Contenido: nombre `estilo-titulo-md`; descripción `estilo-parrafo-sm` en `texto-secundario`, cortada a `descripcion-lineas`;
  metadatos `estilo-cuerpo-sm`; número de pantallas en una píldora con fondo `fondo` y `radio-xs`.
- Lista: miniatura `miniatura` con `radio-control`; flecha `icono-sm` en `texto-tenue`.

| Estado | Cuadrícula | Lista |
|---|---|---|
| reposo | borde `borde` | borde `borde` |
| hover | sube `elevacion-hover`, borde `borde-principal`, `sombra-elevada` | borde `borde-principal`, `sombra-elevada` |
| menú abierto | botón ⋮ con fondo `principal-suave` y ícono `principal` | igual |

- Entrada escalonada: `retraso-escalonado` por tarjeta, hasta `retraso-maximo`.
- Botón ⋮: `alto-control-mini` (`alto-control-denso` en lista), ícono `icono-lg` en `texto-secundario`, `aria-label`.

**Selector (desplegable)**
- `Tamaño=normal | sm`. Normal: alto `alto-control`, mínimo `ancho-selector`, relleno `relleno-lg`, `radio-control`.
  Sm: alto `alto-control-mini`, relleno `relleno-sm`, `radio-xs`.
- Botón: borde `borde-campo`, fondo `superficie`, `estilo-etiqueta-sm`; prefijo («Ordenar por:») con `peso-semi` en `texto-secundario`;
  flecha `icono-xs` que gira al abrir (`duracion-normal`).

| Estado | Borde | Fondo | Texto |
|---|---|---|---|
| reposo | `borde-campo` | `superficie` | `texto-fuerte` |
| hover | `borde-principal` | `principal-palido` | `principal` |
| abierto (`aria-expanded`) | `principal-tenue` | `principal-palido` | `principal` |
| foco | contorno `foco-ancho` de `color-foco` | — | — |
| deshabilitado | — | — | `opacidad-deshabilitado` |

- Opciones: un menú de `Tipo=opciones`, con `estilo-etiqueta-sm-semi`; la elegida va en `peso-negrita` y `principal-suave`.

**Conmutador de vista (pestañas Cuadrícula / Lista)**
- Grupo con fondo `fondo`, relleno `relleno-xs`, `radio-control` y `separacion-2xs` entre botones.
- Botón: ancho `caja-sm`, alto `alto-control-denso`, `radio-sm`, ícono `icono-md`, `aria-pressed` y nombre accesible
  (en v5 lo da `title`; en el front, mejor `aria-label`).

| Estado | Fondo | Ícono |
|---|---|---|
| reposo | — | `texto-secundario` |
| hover | — | `texto` |
| elegido (`aria-pressed="true"`) | `superficie` con `sombra-sutil` | `principal` |

**Paleta de herramientas**
- Panel: `superficie` con borde derecho `borde`; ancho `ancho-paleta`; relleno `relleno-2xl` / `relleno-lg`.
- Título `estilo-etiqueta-md`, subtítulo `estilo-cuerpo-sm` en `texto-secundario`; grupos como sobretítulo.
- Elemento: fondo `fondo`, borde `borde-campo`, `radio-tarjeta`, relleno `relleno-md`; ícono en caja `caja-md` con `principal-suave`;
  nombre `estilo-etiqueta-sm` y descripción `estilo-compacto-sm`.
- Estados del elemento: hover con borde `principal-tenue`, fondo `principal-palido` y subida `elevacion-hover-sutil`.
- Responsive: en celular flota sobre el lienzo con `sombra-cajon` y entra con `duracion-panel`.

**Propiedades** (solo lectura)
- Panel: `superficie` con borde izquierdo `borde`; ancho `ancho-propiedades`; relleno `relleno-2xl` / `relleno-lg`.
- Sección: título `estilo-etiqueta-md`. Línea: alto mínimo `alto-linea-propiedad`, `estilo-cuerpo-sm`, ícono `icono-xs` en
  `texto-tenue`, clave con `peso-medio` en `texto-secundario` y valor con `peso-semi` en `texto`.
- `Estado=vacío | con elemento`. Vacío: ícono en caja `caja-lg`, título `estilo-titulo-md`, texto `estilo-parrafo-sm`
  (máximo `ancho-propiedades-vacio`).
- Responsive: en tablet flota sobre el lienzo (`capa-panel`, `sombra-cajon`); en celular sube desde abajo con
  `alto-propiedades-movil` (máximo `alto-propiedades-movil-max`) y esquinas superiores `radio-modal`.

## Accesibilidad (WCAG 2.2 AA)
- Texto: 4.5:1, o 3:1 desde 24px (o 18.66px en negrita). Íconos que son la única señal de una acción, bordes de campos y foco: 3:1.
- Combinaciones comprobadas:
  - `texto` sobre `superficie`: 16:1.
  - `texto-secundario` sobre `fondo`: 4.6:1.
  - `principal` sobre `superficie`: 5.9:1.
  - `texto-invertido` sobre `principal`: 5.9:1.
  - `error` sobre `campo-error`: 4.9:1.
  - `color-foco` sobre `superficie`: 5.9:1.
- Nunca uses `texto-tenue` ni `principal-tenue` para texto ni para íconos que tengan función.
- En pantallas táctiles, los controles suben a 44px solos (`alto-control`, `alto-control-denso`).

## Decisiones de diseño (se apartan del curso a propósito)
Decididas por el Discovery el 2026-12-02.
- **Blanco puro en superficies.** `neutro-50` es `#ffffff` (`superficie`, `texto-invertido`), aunque el curso recomienda un blanco
  menos claro.
- **Un solo color de marca.** Croma usa solo el morado, aunque el curso pide primario y secundario. Los estados (error,
  advertencia, éxito, información) cubren los demás usos de color.

## Valores que sí se escriben (y por qué)
- `0`, `1`, `100%`, `50%` (centrar), `1fr`, `auto`: son lógica de maquetación, no decisiones de diseño.
- Números de `@media`: CSS no acepta `var()` ahí. Repiten los `quiebre-*` en rem; si uno cambia, se cambian los dos.
- `z-index` locales pequeños dentro de un componente y `order`: orden relativo. Los de la página usan `capa-*`.
- Coordenadas de ilustraciones SVG (la demo del acceso): son geometría del dibujo.
- `.01ms` en `prefers-reduced-motion`: desactiva animaciones; es el patrón estándar.
- Desplazamientos y desenfoques de las sombras dentro de `sombra-*`: el curso los trata como estilos directos.
