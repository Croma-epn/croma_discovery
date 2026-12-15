# Recetas de componentes: prototipo → front (Tailwind v4)

Generado con `npm run recetas` desde `./assets-v6-sprint_3/css/`: no editar a mano. Cada fila es un elemento del prototipo y las clases
que el front debe poner en el elemento equivalente. Requiere `croma-tokens/tokens.css` y `croma-tokens/tailwind.css`.

**Cómo leerla**
- Las clases van todas en el mismo elemento. Las que empiezan con `hover:`, `aria-expanded:`, `max-tablet:`… son estados o tamaños de pantalla.
- `group-hover:` y similares: el estado es del contenedor, que debe llevar la clase `group` (se indica en la fila).
- `[propiedad:valor]`: no hay clase directa; se usa tal cual (Tailwind lo acepta y sigue leyendo los tokens).
- `aria-invalid:` reemplaza a la clase `.invalid` del prototipo: en el front, el campo con error lleva `aria-invalid="true"`.
- `max-tablet:` es «menos de 980 px» y el prototipo usa «hasta 980 px»: difieren solo en ese píxel.

## Base: tipografía, íconos, botones y campos

### Base: reset, íconos, botones, campos de formulario y animaciones compartidas.

| Elemento del prototipo | Clases para el front |
|---|---|
| `.hidden` | `hidden` |
| `` | `placeholder:text-texto-secundario placeholder:opacity-100` |
| `.ic *` | `[vector-effect:non-scaling-stroke]` |

### el trazo no adelgaza en íconos pequeños

| Elemento del prototipo | Clases para el front |
|---|---|
| `.ic` | `block flex-none w-icono-lg h-icono-lg fill-none stroke-current [stroke-width:var(--croma-icono-trazo)] [stroke-linecap:round] [stroke-linejoin:round] align-middle` |
| `.eyebrow` | `estilo-etiqueta-sm tracking-mayusculas uppercase text-principal` |
| `.req` | `text-error` |
| `.optional` | `text-texto-secundario font-semi` |

### Marca

| Elemento del prototipo | Clases para el front |
|---|---|
| `.app-mark` | `relative overflow-hidden w-caja-md h-caja-md grid place-items-center rounded-tarjeta bg-principal text-texto-invertido estilo-titulo-xl tracking-titulo shadow-boton` |
| `.app-logo-img` | `absolute inset-0 w-full h-full object-cover [border-radius:inherit]` |

### Botones

| Elemento del prototipo | Clases para el front |
|---|---|
| `.btn` | `inline-flex items-center justify-center gap-separacion-sm py-relleno-sm px-relleno-lg border border-transparent rounded-control estilo-boton-md [transition:background_var(--croma-duracion-rapida),border-color_var(--croma-duracion-rapida),transform_var(--croma-duracion-rapida)] enabled:active:[transform:scale(var(--croma-escala-presion))] disabled:opacity-(--croma-opacidad-deshabilitado) disabled:cursor-not-allowed` |
| `.btn > span` | `block leading-ajustado` |
| `.btn-primary` | `bg-principal text-texto-invertido shadow-boton enabled:hover:bg-principal-oscuro` |
| `.btn-secondary` | `bg-superficie border-borde text-texto enabled:hover:bg-fondo` |
| `.btn-danger` | `bg-superficie border-error-borde text-error enabled:hover:bg-error-suave` |
| `.btn-sm` | `py-relleno-sm px-relleno-md rounded-sm estilo-boton-sm` |
| `.btn-block` | `w-full h-alto-control-grande py-0 px-relleno-md` |
| `.icon-btn` | `h-alto-control [aspect-ratio:1] grid place-items-center border border-borde rounded-control bg-superficie text-texto` |
| `.icon-btn .ic` | `w-icono-lg h-icono-lg` |
| `.inline-edit` | `min-w-0 py-relleno-2xs px-relleno-sm border border-principal rounded-xs [outline:var(--croma-foco-ancho)_solid_var(--croma-color-campo-foco)] bg-superficie text-texto` |
| `.text-button` | `p-relleno-xs border-0 bg-transparent text-principal font-negrita` |

### Campo de formulario: etiqueta, control, línea reservada para error/aviso y ayuda

| Elemento del prototipo | Clases para el front |
|---|---|
| `.field` | `grid gap-separacion-sm mb-margen-2xs` |
| `.field label` | `inline-flex items-center gap-separacion-sm estilo-etiqueta-sm text-texto-fuerte` |
| `.field label .ic` | `w-icono-sm h-icono-sm text-principal` |
| `.field input` | `w-full py-relleno-md px-relleno-md border border-borde-campo rounded-control bg-superficie text-texto [transition:border_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] h-alto-control-grande focus:border-principal focus:[outline:var(--croma-foco-ancho)_solid_var(--croma-color-campo-foco)] aria-invalid:border-error aria-invalid:bg-campo-error aria-invalid:outline-error-borde` |
| `.field textarea` | `w-full py-relleno-md px-relleno-md border border-borde-campo rounded-control bg-superficie text-texto [transition:border_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] min-h-alto-area-texto resize-y focus:border-principal focus:[outline:var(--croma-foco-ancho)_solid_var(--croma-color-campo-foco)] aria-invalid:border-error aria-invalid:bg-campo-error aria-invalid:outline-error-borde` |
| `.field small` | `estilo-cuerpo-sm text-texto-secundario` |

### Error de campo: ocupa siempre su línea, así aparecer o desaparecer no mueve nada

| Elemento del prototipo | Clases para el front |
|---|---|
| `.field-error` | `text-error` |
| `.field .field-error` | `[order:99] block text-error min-h-alto-mensaje opacity-0 [transform:translateY(var(--croma-desplazamiento-desplegable))] [transition:opacity_var(--croma-duracion-normal)_var(--croma-curva),transform_var(--croma-duracion-normal)_var(--croma-curva)]` |
| `.field .field-error.show` | `opacity-100 transform-none` |

### Aviso de máximo de caracteres: usa la misma línea del error, en ámbar

| Elemento del prototipo | Clases para el front |
|---|---|
| `.field-error.warn` | `text-advertencia-texto font-semi` |
| `.field-error.warn .ic` | `inline-block w-icono-xs h-icono-xs mr-margen-xs text-advertencia-icono [vertical-align:calc(-2_*_var(--croma-ajuste-optico))]` |

### Advertencia que no bloquea: se expande suavemente

| Elemento del prototipo | Clases para el front |
|---|---|
| `.field-warning .ic` | `w-icono-sm h-icono-sm mt-(--croma-ajuste-optico) text-advertencia-icono` |
| `.field .field-warning` | `[order:98] flex items-start gap-separacion-sm overflow-hidden max-h-0 opacity-0 -mt-margen-sm py-0 px-relleno-sm [border:0_solid_var(--croma-color-advertencia-borde)] rounded-sm bg-advertencia-fondo text-advertencia-texto estilo-advertencia-sm [transition:max-height_var(--croma-duracion-normal)_var(--croma-curva),opacity_var(--croma-duracion-normal)_var(--croma-curva),margin-top_var(--croma-duracion-normal)_var(--croma-curva),padding_var(--croma-duracion-normal)_var(--croma-curva),border-width_var(--croma-duracion-normal)_var(--croma-curva)]` |
| `.field .field-warning.show` | `max-h-alto-advertencia-max opacity-100 mt-margen-2xs py-relleno-sm px-relleno-sm [border-width:var(--croma-borde)]` |

### Mensaje general del formulario: se despliega sin saltos

| Elemento del prototipo | Clases para el front |
|---|---|
| `.form-msg` | `grid [grid-template-rows:0fr] opacity-0 [transition:grid-template-rows_var(--croma-duracion-normal)_var(--croma-curva),opacity_var(--croma-duracion-normal)_var(--croma-curva),margin_var(--croma-duracion-normal)_var(--croma-curva)]` |
| `.form-msg.show` | `[grid-template-rows:1fr] opacity-100 mb-margen-lg` |
| `.form-msg > div` | `min-h-0 overflow-hidden` |
| `.form-error` | `py-relleno-sm px-relleno-md rounded-sm bg-error-suave text-error estilo-cuerpo-sm` |

### Mostrar u ocultar contraseña

| Elemento del prototipo | Clases para el front |
|---|---|
| `.pw-wrap` | `relative grid` |
| `.pw-wrap input` | `pr-relleno-4xl` |
| `.pw-toggle` | `absolute right-margen-sm [top:50%] [transform:translateY(-50%)] w-caja-sm h-caja-sm grid place-items-center border-0 rounded-sm bg-transparent text-texto-secundario hover:bg-principal-suave hover:text-principal` |

## Componentes: selector, menú, modal y aviso

### Componentes compartidos: menús, modales, diálogo de confirmación y notificaciones.

| Elemento del prototipo | Clases para el front |
|---|---|
| `.menu` | `absolute right-0 z-(--croma-capa-menu) p-relleno-sm bg-superficie border border-borde rounded-tarjeta shadow-elevada [animation:pop_var(--croma-duracion-rapida)_var(--croma-curva)]` |
| `.toolbar-dropdown` | `relative` |
| `.sort-btn` | `h-alto-control min-w-ancho-selector inline-flex items-center justify-between gap-separacion-xs py-0 px-relleno-lg border border-borde-campo rounded-control bg-superficie text-texto-fuerte estilo-etiqueta-sm whitespace-nowrap [transition:border-color_var(--croma-duracion-rapida),background_var(--croma-duracion-rapida),color_var(--croma-duracion-rapida)] enabled:hover:border-borde-principal enabled:hover:bg-principal-palido enabled:hover:text-principal aria-expanded:border-principal-tenue aria-expanded:bg-principal-palido aria-expanded:text-principal focus-visible:[outline:var(--croma-foco-ancho)_solid_var(--croma-color-foco)] focus-visible:[outline-offset:var(--croma-foco-separacion)] disabled:opacity-(--croma-opacidad-deshabilitado) disabled:cursor-not-allowed` |
| `.sort-btn .ic` | `w-icono-sm h-icono-sm text-texto-tenue` |
| `.sort-btn .sort-icon` | `hidden` |
| `.sort-btn .sort-chev` (contenedor con `group`: `.sort-btn`) | `w-icono-xs h-icono-xs ml-margen-xs [transition:transform_var(--croma-duracion-normal)] group-aria-expanded:[transform:rotate(180deg)]` |
| `.sort-btn .sort-prefix` | `text-texto-secundario font-semi` |
| `.sort-btn .dropdown-label` (contenedor con `group`: `.sort-btn`) | `text-texto group-enabled:hover:text-principal group-aria-expanded:text-principal` |
| `.toolbar-menu` | `[top:calc(100%_+_var(--croma-margen-menu))] min-w-ancho-menu` |
| `.toolbar-menu-title` | `pt-relleno-sm px-relleno-md pb-relleno-sm text-texto-secundario estilo-etiqueta-sm tracking-amplio uppercase` |
| `.toolbar-menu button` | `flex items-center justify-between gap-separacion-2xl w-full py-relleno-md px-relleno-md border-0 rounded-sm bg-transparent text-texto estilo-etiqueta-sm-semi text-left cursor-pointer hover:bg-principal-palido hover:outline-none focus-visible:bg-principal-palido focus-visible:outline-none aria-checked:bg-principal-suave aria-checked:text-principal aria-checked:font-negrita` |
| `.toolbar-menu button .ic` (contenedor con `group`: `.toolbar-menu`) | `w-icono-sm h-icono-sm invisible group-aria-checked:visible` |
| `.sort-btn.sort-btn-sm` | `h-alto-control-mini min-w-0 py-0 px-relleno-sm rounded-xs` |
| `.sort-btn.sort-btn-sm .sort-chev` | `ml-margen-2xs` |
| `.empty-icon` | `grid place-items-center bg-principal-suave text-principal leading-ajustado` |
| `.menu.menu-up` | `top-auto [bottom:calc(100%_+_var(--croma-margen-menu))]` |

### no cabía debajo del botón

| Elemento del prototipo | Clases para el front |
|---|---|
| `.menu-item` | `flex items-center gap-separacion-sm w-full py-relleno-sm px-relleno-sm border-0 rounded-sm bg-transparent text-texto estilo-etiqueta-sm text-left whitespace-nowrap hover:bg-principal-palido` |
| `.menu-item .ic` | `w-icono-sm h-icono-sm text-texto-tenue` |
| `.menu-item.danger` | `text-error hover:bg-error-suave` |
| `.menu-item.danger .ic` | `text-error` |

### Modal

| Elemento del prototipo | Clases para el front |
|---|---|
| `.modal-backdrop` | `fixed inset-0 z-(--croma-capa-modal) grid place-items-center p-relleno-2xl bg-velo [backdrop-filter:blur(var(--croma-desenfoque-velo))] [animation:fadeIn_var(--croma-duracion-rapida)_var(--croma-curva)]` |
| `.modal` | `[width:min(100%,var(--croma-ancho-modal))] p-relleno-2xl bg-superficie rounded-modal shadow-modal [animation:fadeUp_var(--croma-duracion-normal)_var(--croma-curva)] max-celular:p-relleno-xl` |
| `.modal-backdrop.closing` | `[animation:fadeOut_var(--croma-duracion-rapida)_var(--croma-curva)_forwards]` |
| `.modal-backdrop.closing .modal` | `[animation:fadeDown_var(--croma-duracion-rapida)_var(--croma-curva)_forwards]` |
| `.modal-head` | `flex justify-between items-start gap-separacion-lg mb-margen-2xl` |
| `.modal-head h2` | `my-margen-xs mx-0 estilo-titulo-xl tracking-subtitulo` |
| `.modal-head p` | `m-0 text-texto-secundario estilo-cuerpo-sm` |
| `.modal-actions` | `flex justify-end gap-separacion-sm mt-margen-2xl max-celular:flex-wrap` |

### Diálogo de confirmación

| Elemento del prototipo | Clases para el front |
|---|---|
| `.dialog-icon` | `w-caja-lg h-caja-lg grid place-items-center mt-0 mx-auto mb-margen-lg rounded-tarjeta bg-error-suave text-error` |
| `.dialog-title` | `mt-0 mx-0 mb-margen-sm estilo-titulo-xl tracking-subtitulo text-center` |
| `.dialog-copy` | `estilo-parrafo-md text-texto-fuerte text-center` |
| `.dialog-buttons` | `flex flex-wrap justify-center gap-separacion-sm mt-margen-2xl` |

### Notificaciones

| Elemento del prototipo | Clases para el front |
|---|---|
| `.toast-stack` | `fixed right-margen-aviso bottom-margen-aviso z-(--croma-capa-aviso) grid gap-separacion-sm pointer-events-none` |
| `.toast` | `flex items-center gap-separacion-sm min-w-ancho-aviso-min [max-width:min(var(--croma-ancho-aviso),calc(100vw_-_var(--croma-margen-4xl)))] py-relleno-md px-relleno-lg rounded-tarjeta bg-oscuro-fondo text-texto-invertido estilo-cuerpo-sm shadow-elevada pointer-events-auto [animation:toastIn_var(--croma-duracion-normal)_var(--croma-curva)_both]` |
| `.toast .ic` | `text-oscuro-acento` |
| `.toast-action` | `flex-none ml-auto p-0 border-0 rounded-xs bg-transparent text-oscuro-acento estilo-etiqueta-sm cursor-pointer hover:bg-blanco-suave hover:text-texto-invertido focus-visible:[outline:var(--croma-foco-ancho)_solid_var(--croma-color-oscuro-acento)] focus-visible:[outline-offset:var(--croma-foco-separacion)]` |

## Acceso

### General

| Elemento del prototipo | Clases para el front |
|---|---|
| `.auth-shell` | `[height:100vh] grid [grid-template-columns:minmax(var(--croma-ancho-acceso-lateral),var(--croma-acceso-fraccion-lateral))_minmax(var(--croma-ancho-acceso-principal),var(--croma-acceso-fraccion-principal))] bg-superficie max-celular:[grid-template-columns:1fr]` |

### Panel lateral con la demo animada

| Elemento del prototipo | Clases para el front |
|---|---|
| `.auth-aside` | `relative overflow-hidden flex flex-col justify-start [padding:var(--croma-relleno-4xl)_clamp(var(--croma-relleno-2xl),var(--croma-relleno-acceso-fluido),var(--croma-relleno-8xl))] bg-oscuro-fondo text-texto-invertido before:[content:""] before:absolute before:border before:border-blanco-suave before:rounded-full before:pointer-events-none after:[content:""] after:absolute after:border after:border-blanco-suave after:rounded-full after:pointer-events-none before:w-(--croma-decoracion-circulo-lg) before:h-(--croma-decoracion-circulo-lg) before:right-(--croma-decoracion-desfase-lg-x) before:bottom-(--croma-decoracion-desfase-lg-y) before:shadow-halo-amplio after:w-(--croma-decoracion-circulo-md) after:h-(--croma-decoracion-circulo-md) after:right-(--croma-decoracion-circulo-md-x) after:top-(--croma-decoracion-circulo-md-y) after:shadow-halo max-celular:hidden` |
| `.brand` | `flex items-center gap-separacion-md` |
| `.brand strong` | `estilo-titulo-lg tracking-subtitulo` |
| `.brand small` | `block mt-(--croma-ajuste-optico) text-panel-subtitulo estilo-cuerpo-sm` |
| `.auth-aside .app-mark` | `bg-superficie text-principal` |
| `.aside-copy` | `relative z-1 w-full max-w-ancho-texto-acceso m-auto text-center` |
| `.aside-copy h1` | `max-w-ancho-titulo-acceso my-margen-lg mx-auto estilo-display tracking-titulo` |
| `.aside-copy .eyebrow` | `inline-block text-principal-tenue` |
| `.aside-copy p` | `max-w-ancho-parrafo-acceso mx-auto text-panel-texto estilo-parrafo-md` |

### Demo: un cursor arrastra una pantalla y la conecta con otra

| Elemento del prototipo | Clases para el front |
|---|---|
| `.aside-demo` | `[max-width:min(var(--croma-ancho-demo),var(--croma-ancho-demo-max))] mt-margen-sm mx-auto mb-margen-2xl` |
| `.aside-demo svg` | `block w-full h-auto` |
| `.demo-screen-body` | `fill-diagrama-fondo stroke-blanco-medio [stroke-width:var(--croma-diagrama-trazo-fino)] [filter:drop-shadow(var(--croma-sombra-diagrama))]` |
| `.demo-head` | `fill-diagrama-cabecera` |
| `.demo-dot` | `fill-oscuro-acento` |
| `.demo-text` | `fill-blanco-medio` |
| `.demo-text-soft` | `fill-blanco-suave` |
| `.demo-btn` | `fill-oscuro-acento opacity-(--croma-opacidad-diagrama)` |
| `.demo-pointer` | `fill-superficie stroke-diagrama-contorno [stroke-width:var(--croma-diagrama-trazo-medio)] [stroke-linejoin:round]` |
| `.demo-ants` | `fill-none stroke-oscuro-acento [stroke-width:var(--croma-diagrama-trazo-medio)] [stroke-dasharray:var(--croma-diagrama-punteado)] [stroke-linecap:round] opacity-(--croma-opacidad-diagrama) [animation:demoAnts_var(--croma-duracion-hormigas)_linear_infinite] motion-reduce:animate-none` |
| `.demo-port` | `fill-oscuro-fondo stroke-oscuro-acento [stroke-width:var(--croma-diagrama-trazo-grueso)]` |
| `.demo-line` | `fill-none stroke-oscuro-acento [stroke-width:var(--croma-diagrama-trazo-linea)] [stroke-linecap:round] [stroke-dasharray:1] [stroke-dashoffset:0] [animation:demoLine_var(--croma-duracion-demo)_linear_infinite] motion-reduce:animate-none` |
| `.demo-arrow` | `fill-oscuro-acento [animation:demoArrow_var(--croma-duracion-demo)_linear_infinite] motion-reduce:animate-none` |
| `.demo-cursor` | `opacity-0 [transform-box:fill-box] [transform-origin:top_left] [filter:drop-shadow(var(--croma-sombra-cursor))] [animation:demoCursor_var(--croma-duracion-demo)_var(--croma-curva-demo)_infinite] motion-reduce:animate-none` |
| `.demo-screen-a` | `[transform:translate(64px,116px)] [animation:demoScreenA_var(--croma-duracion-demo)_var(--croma-curva-demo)_infinite] motion-reduce:animate-none` |
| `.demo-port-a` | `[animation:demoPortA_var(--croma-duracion-demo)_linear_infinite] motion-reduce:animate-none` |
| `.demo-port-b` | `[animation:demoPortB_var(--croma-duracion-demo)_linear_infinite] motion-reduce:animate-none` |

### Tarjeta del formulario

| Elemento del prototipo | Clases para el front |
|---|---|
| `.auth-main` | `overflow-auto flex items-start justify-center [padding:clamp(var(--croma-relleno-3xl),var(--croma-relleno-acceso-superior-fluido),var(--croma-relleno-10xl))_var(--croma-relleno-3xl)_var(--croma-relleno-4xl)] max-celular:[min-height:100vh] max-celular:px-relleno-2xl max-celular:pb-relleno-3xl` |
| `.auth-card` | `[width:min(100%,var(--croma-ancho-formulario))] [animation:fadeUp_var(--croma-duracion-normal)_var(--croma-curva)_both]` |
| `.auth-card h2` | `flex items-center gap-separacion-sm my-margen-sm mx-0 estilo-titulo-2xl tracking-titulo` |
| `.auth-switch` | `mt-margen-2xl text-texto-secundario estilo-cuerpo-sm text-center` |

## Barra superior, Mis proyectos y crear/editar proyecto

### Barra superior

| Elemento del prototipo | Clases para el front |
|---|---|
| `.app-shell` | `[min-height:100vh]` |
| `.app-topbar` | `sticky top-0 z-(--croma-capa-encabezado) h-alto-encabezado flex items-center justify-between gap-separacion-lg [padding:0_clamp(var(--croma-relleno-xl),var(--croma-relleno-pagina-fluido),var(--croma-relleno-4xl))] bg-superficie border-b border-b-borde max-celular:gap-separacion-sm max-celular:py-0 max-celular:px-relleno-lg` |
| `.topbar-left` | `flex-1 flex items-center gap-separacion-md min-w-0` |
| `.topbar-right` | `flex-1 flex items-center justify-end gap-separacion-md min-w-0 max-celular:flex-none max-celular-xs:gap-separacion-sm` |

### mismo ancho a cada lado: las vistas del proyecto quedan centradas

| Elemento del prototipo | Clases para el front |
|---|---|
| `.topbar-brand` | `flex items-center gap-separacion-sm pt-relleno-xs pr-relleno-xs pb-relleno-xs pl-0 border-0 rounded-control bg-transparent text-texto` |
| `.topbar-brand .app-mark` (contenedor con `group`: `.topbar-brand`) | `bg-transparent w-caja-xs h-caja-xs rounded-sm estilo-titulo-lg [transition:transform_var(--croma-duracion-normal)] group-hover:[transform:scale(var(--croma-escala-hover))]` |
| `.topbar-brand strong` | `estilo-titulo-md tracking-subtitulo max-celular-sm:hidden` |
| `.crumb-sep` | `text-texto-tenue` |
| `.topbar-current` | `flex-1 flex items-center min-w-0` |
| `.topbar-current strong` | `max-w-ancho-nombre-barra-max overflow-hidden text-texto estilo-etiqueta-sm whitespace-nowrap text-ellipsis` |

### Nombre del proyecto editable con un clic

| Elemento del prototipo | Clases para el front |
|---|---|
| `.topbar-current .inline-edit` | `[width:min(100%,var(--croma-ancho-nombre-proyecto))] [margin:calc(-1_*_var(--croma-margen-xs))_calc(-1_*_var(--croma-margen-sm))] py-relleno-xs px-relleno-sm border border-transparent rounded-xs border-principal estilo-etiqueta-sm` |
| `.save-btn` | `flex-none h-alto-control-mini py-0 px-relleno-sm` |
| `.save-btn .save-labels` | `grid [justify-items:center]` |

### «.save-btn» gana a «.btn > span», que lo volvía bloque y ponía los textos en fila

| Elemento del prototipo | Clases para el front |
|---|---|
| `.save-labels > span` | `[grid-area:1_/_1] inline-flex items-center gap-separacion-sm` |
| `.save-labels > [aria-hidden]` | `invisible max-celular:hidden` |
| `.save-btn .ic` | `w-icono-sm h-icono-sm` |
| `.save-btn[data-state="saving"] :not([aria-hidden]) > .ic` | `[animation:spin_var(--croma-duracion-giro)_linear_infinite]` |
| `.save-btn[data-state="done"]` | `border-exito-borde bg-exito-fondo text-exito-texto` |
| `.save-btn[data-state="error"]` | `border-error-borde bg-error-suave text-error` |
| `.save-time` | `min-w-0 overflow-hidden text-texto-secundario estilo-nota-sm whitespace-nowrap text-ellipsis` |
| `.save-info` | `flex flex-col items-center gap-separacion-2xs min-w-0` |
| `.save-info small` | `max-w-full` |
| `.topbar-right:has(.save-info:not(.hidden))` | `flex-none` |

### en el lienzo, hora y aviso completos: si falta espacio se acorta el nombre del proyecto

| Elemento del prototipo | Clases para el front |
|---|---|
| `.save-warning` | `overflow-hidden text-advertencia-texto estilo-advertencia-sm whitespace-nowrap text-ellipsis` |

### Menú de cuenta

| Elemento del prototipo | Clases para el front |
|---|---|
| `.user-menu-wrap` | `relative` |
| `.user-avatar-btn` | `w-caja-sm h-caja-sm grid place-items-center p-0 border border-borde-campo rounded-full bg-principal-suave text-principal estilo-etiqueta-sm [transition:box-shadow_var(--croma-duracion-rapida),border-color_var(--croma-duracion-rapida)] hover:border-borde-principal hover:shadow-(--croma-anillo-foco)` |
| `.user-menu` | `[top:calc(100%_+_var(--croma-margen-menu))] w-ancho-menu-amplio` |
| `.user-menu-head` | `flex items-center gap-separacion-sm min-w-0 p-relleno-sm` |
| `.account-avatar` | `flex-none w-caja-md h-caja-md grid place-items-center rounded-tarjeta bg-principal-suave text-principal estilo-etiqueta-sm` |
| `.user-menu-copy` | `min-w-0` |
| `.user-menu-copy strong` | `block overflow-hidden whitespace-nowrap text-ellipsis estilo-etiqueta-sm` |
| `.user-menu-copy small` | `block overflow-hidden whitespace-nowrap text-ellipsis text-texto-secundario estilo-cuerpo-sm` |
| `.user-menu-divider` | `mt-margen-xs mx-margen-sm mb-margen-sm border-t border-t-borde` |

### Página y encabezado

| Elemento del prototipo | Clases para el front |
|---|---|
| `.page` | `max-w-ancho-pagina my-0 mx-auto [padding:var(--croma-relleno-4xl)_clamp(var(--croma-relleno-xl),var(--croma-relleno-pagina-fluido),var(--croma-relleno-4xl))_var(--croma-relleno-6xl)] [animation:fadeIn_var(--croma-duracion-normal)_var(--croma-curva)] max-celular:pt-relleno-2xl max-celular:px-relleno-lg max-celular:pb-relleno-4xl` |
| `.page-heading` | `flex flex-wrap items-end justify-between gap-separacion-xl mb-margen-3xl max-celular:flex-col max-celular:items-start` |
| `.page-heading h1` | `inline-flex items-center gap-separacion-sm my-margen-sm mx-0 estilo-titulo-2xl tracking-titulo` |
| `.page-heading h1 .ic` | `w-icono-xl h-icono-xl text-principal` |
| `.heading-meta` | `flex items-center gap-separacion-sm mt-margen-md` |
| `.count-pill` | `inline-flex items-center gap-separacion-xs py-relleno-xs px-relleno-sm rounded-completo bg-principal-suave text-principal estilo-etiqueta-sm` |
| `.count-pill .ic` | `w-icono-xs h-icono-xs` |

### Herramientas: buscar, ordenar y vista

| Elemento del prototipo | Clases para el front |
|---|---|
| `.heading-tools` | `flex flex-wrap items-center justify-end gap-separacion-sm max-celular:w-full max-celular:justify-start` |
| `.search-box` | `relative flex items-center max-celular:[flex:1_1_100%]` |
| `.search-box .ic` | `absolute left-margen-md w-icono-sm h-icono-sm text-texto-tenue pointer-events-none` |
| `.search-box input` | `w-ancho-busqueda h-alto-control pt-0 pr-relleno-md pb-0 pl-relleno-3xl border border-borde-campo rounded-control bg-superficie text-texto estilo-cuerpo-sm [transition:border-color_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] focus:border-principal focus:outline-none focus:shadow-(--croma-anillo-foco) max-escritorio:w-ancho-busqueda-sm max-celular:w-full` |
| `.view-toggle` | `flex gap-separacion-2xs p-relleno-xs rounded-control bg-fondo` |
| `.view-toggle button` | `w-caja-sm h-alto-control-denso grid place-items-center border-0 rounded-sm bg-transparent text-texto-secundario [transition:var(--croma-duracion-rapida)] hover:text-texto aria-pressed:bg-superficie aria-pressed:text-principal aria-pressed:shadow-sutil` |
| `.view-toggle .ic` | `w-icono-md h-icono-md` |

### Galería de proyectos

| Elemento del prototipo | Clases para el front |
|---|---|
| `.project-grid` | `grid [grid-template-columns:repeat(var(--croma-rejilla-columnas),minmax(0,1fr))] items-stretch gap-separacion-lg` |
| `.project-card` | `relative flex flex-col p-relleno-lg bg-superficie border border-borde rounded-tarjeta cursor-pointer [transition:transform_var(--croma-duracion-rapida),border-color_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] [animation:fadeUp_var(--croma-duracion-normal)_var(--croma-curva)_both] [animation-delay:min(calc(var(--i,0)_*_var(--croma-retraso-escalonado)),var(--croma-retraso-maximo))] hover:[transform:translateY(var(--croma-elevacion-hover))] hover:border-borde-principal hover:shadow-elevada` |

### entrada escalonada; --i lo pone portfolio.js

| Elemento del prototipo | Clases para el front |
|---|---|
| `.project-card h3` | `flex-1 min-w-0 m-0 estilo-titulo-md tracking-subtitulo wrap-anywhere` |
| `.project-card .desc` | `[display:-webkit-box] [-webkit-line-clamp:var(--croma-descripcion-lineas)] [-webkit-box-orient:vertical] overflow-hidden m-0 text-texto-secundario estilo-parrafo-sm` |
| `.project-cover` | `relative h-alto-portada [margin:calc(-1_*_var(--croma-margen-lg))_calc(-1_*_var(--croma-margen-lg))_var(--croma-margen-md)] grid place-items-center overflow-hidden [border-radius:var(--croma-radio-tarjeta)_var(--croma-radio-tarjeta)_0_0] [background:var(--croma-fondo-portada)] max-celular:h-alto-portada-amplia` |
| `.project-cover img` | `absolute inset-0 w-full h-full object-cover` |
| `.row-thumb img` | `absolute inset-0 w-full h-full object-cover` |
| `.cover-initials` | `text-portada-iniciales estilo-titulo-3xl tracking-titulo opacity-(--croma-opacidad-iniciales)` |
| `.card-title-row` | `flex items-start gap-separacion-sm mb-margen-sm` |
| `.card-meta` | `flex items-center justify-between gap-separacion-sm mt-auto pt-relleno-lg text-texto-secundario estilo-cuerpo-sm` |
| `.screen-count` | `py-relleno-xs px-relleno-sm rounded-xs bg-fondo estilo-cuerpo-sm whitespace-nowrap` |

### Botón «Crear proyecto»

| Elemento del prototipo | Clases para el front |
|---|---|
| `.create-card` | `relative overflow-hidden flex flex-col items-start justify-center min-h-alto-tarjeta-crear p-relleno-lg border border-principal rounded-tarjeta bg-principal text-texto-invertido cursor-pointer [transition:transform_var(--croma-duracion-rapida),border-color_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] [animation:fadeUp_var(--croma-duracion-normal)_var(--croma-curva)_both] before:[content:""] before:absolute before:w-(--croma-decoracion-circulo-sm) before:h-(--croma-decoracion-circulo-sm) before:right-(--croma-decoracion-desfase-sm) before:bottom-(--croma-decoracion-desfase-sm) before:border before:border-blanco-suave before:rounded-full before:shadow-halo-doble hover:[transform:translateY(var(--croma-elevacion-hover))] hover:[filter:brightness(var(--croma-brillo-hover))] hover:shadow-elevada` |
| `.create-plus .ic` | `w-icono-xl h-icono-xl` |
| `.create-plus` | `relative w-caja-md h-caja-md grid place-items-center max-w-ancho-texto-crear mt-margen-sm mx-0 mb-margen-lg rounded-tarjeta bg-blanco-suave text-panel-texto` |
| `.create-card strong` | `relative estilo-titulo-md tracking-subtitulo` |

### Tarjetas: menú de tres puntos

| Elemento del prototipo | Clases para el front |
|---|---|
| `.card-menu-wrap` | `relative flex-none [margin:calc(-1_*_var(--croma-margen-xs))_calc(-1_*_var(--croma-margen-xs))_0_0]` |
| `.card-menu-btn` | `h-alto-control-mini [aspect-ratio:1] grid place-items-center p-0 border-0 rounded-sm bg-transparent text-texto-secundario [transition:background_var(--croma-duracion-rapida),color_var(--croma-duracion-rapida)] hover:bg-principal-suave hover:text-principal aria-expanded:bg-principal-suave aria-expanded:text-principal` |
| `.card-menu-btn .ic` | `w-icono-lg h-icono-lg` |
| `.card-menu` | `[top:calc(100%_+_var(--croma-margen-menu))] min-w-ancho-menu` |
| `.project-card:has(.card-menu:not(.hidden))` | `z-30` |
| `.project-row:has(.card-menu:not(.hidden))` | `z-30` |

### Vista de lista

| Elemento del prototipo | Clases para el front |
|---|---|
| `.project-grid.list-view` | `flex flex-col` |
| `.project-row` | `relative flex items-center gap-separacion-lg w-full m-0 py-relleno-md px-relleno-lg bg-superficie border border-borde rounded-tarjeta text-texto text-left cursor-pointer [transition:border-color_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] hover:border-borde-principal hover:shadow-elevada` |
| `.row-thumb` | `relative flex-none w-miniatura h-miniatura grid place-items-center overflow-hidden rounded-control [background:var(--croma-fondo-portada)]` |
| `.row-thumb .cover-initials` | `estilo-titulo-lg` |
| `.row-main` | `flex-1 min-w-0` |
| `.row-main h3` | `mt-0 mx-0 mb-margen-xs overflow-hidden estilo-titulo-md tracking-subtitulo whitespace-nowrap text-ellipsis` |
| `.row-main p` | `m-0 overflow-hidden text-texto-secundario estilo-cuerpo-sm whitespace-nowrap text-ellipsis` |
| `.row-meta` | `flex-none flex items-center gap-separacion-md text-texto-secundario estilo-cuerpo-sm max-celular:hidden` |
| `.row-actions` | `relative flex-none flex items-center gap-separacion-xs` |
| `.row-actions .card-menu-btn` | `h-alto-control-denso` |
| `.row-actions .card-menu` | `[top:calc(100%_+_var(--croma-margen-menu))]` |
| `.row-arrow` | `flex-none w-icono-sm h-icono-sm ml-margen-2xs text-texto-tenue` |
| `.list-view .create-card` | `[flex-direction:row] items-center justify-start gap-separacion-lg w-full h-alto-fila-crear min-h-alto-fila-crear py-relleno-md px-relleno-lg rounded-tarjeta text-left [transition:filter_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] animate-none hover:transform-none focus-visible:[outline:var(--croma-foco-ancho)_solid_var(--croma-color-foco)] focus-visible:[outline-offset:var(--croma-foco-separacion)]` |
| `.list-view .create-plus` | `flex-none m-0 text-texto-invertido` |
| `.list-view .create-card > .ic` | `relative ml-auto` |
| `.projects-empty` | `[grid-column:1_/_-1] py-relleno-4xl px-relleno-2xl border border-dashed border-borde-campo rounded-tarjeta bg-superficie text-texto-secundario text-center` |
| `.projects-empty .ic` | `w-icono-xl h-icono-xl mt-0 mx-auto mb-margen-sm text-texto-tenue` |
| `.projects-empty h3` | `mt-0 mx-0 mb-margen-sm text-texto estilo-titulo-md` |
| `.projects-empty p` | `m-0 estilo-cuerpo-sm` |

### Al duplicar, solo la copia anima su entrada; un contorno aparte la resalta un momento.

| Elemento del prototipo | Clases para el front |
|---|---|
| `.project-grid.no-enter .project-card` | `animate-none` |
| `.project-grid.no-enter .create-card` | `animate-none` |

### Crear proyecto

| Elemento del prototipo | Clases para el front |
|---|---|
| `#createProjectPage` | `pt-relleno-2xl` |
| `#createProjectPage .page-heading` | `justify-center items-center mb-margen-lg` |
| `.create-layout` | `grid [grid-template-columns:minmax(0,var(--croma-ancho-formulario-amplio))] justify-center [align-items:start] gap-separacion-3xl max-laptop:[grid-template-columns:minmax(0,1fr)] max-celular:gap-separacion-lg` |
| `.form-card` | `p-relleno-2xl bg-superficie border border-borde rounded-tarjeta max-celular:p-relleno-xl` |
| `.form-actions` | `flex justify-end gap-separacion-sm mt-margen-sm pt-relleno-lg border-t border-t-borde` |

### Selector de portada

| Elemento del prototipo | Clases para el front |
|---|---|
| `.cover-picker` | `flex items-center gap-separacion-lg mt-margen-xs` |
| `.cover-preview` | `relative flex-none w-(--croma-portada-vista-ancho) h-(--croma-portada-vista-alto) grid place-items-center overflow-hidden border border-dashed border-borde-campo rounded-control bg-fondo text-texto-tenue` |
| `.cover-preview img` | `absolute inset-0 w-full h-full object-cover` |
| `.cover-preview .ic` | `w-icono-xl h-icono-xl` |
| `.cover-picker-copy` | `flex flex-col items-start gap-separacion-sm` |
| `.cover-picker-copy small` | `text-texto-secundario estilo-cuerpo-sm` |

### Editar proyecto

| Elemento del prototipo | Clases para el front |
|---|---|
| `.edit-project-modal` | `[width:min(100%,var(--croma-ancho-modal-amplio))] [max-height:calc(100vh_-_var(--croma-margen-4xl))] overflow-auto` |
| `.edit-project-modal .modal-head` | `mb-margen-lg` |
| `.edit-project-modal .cover-preview` | `w-(--croma-portada-vista-ancho-amplio) h-(--croma-portada-vista-alto-amplio)` |
| `.edit-project-modal .modal-actions` | `mt-margen-sm` |
| `.save-text` | `max-celular:hidden` |
| `.sort-btn` | `max-celular-sm:min-w-ancho-selector-sm max-celular-sm:py-0 max-celular-sm:px-relleno-md` |
| `.sort-btn .sort-prefix` | `max-celular-sm:hidden` |
| `.sort-btn .sort-icon` | `max-celular-sm:inline-block` |

## Espacio de trabajo y lienzo

### General

| Elemento del prototipo | Clases para el front |
|---|---|
| `.workspace` | `[height:calc(100vh_-_var(--croma-alto-encabezado))] min-h-alto-espacio-trabajo-min grid [grid-template-rows:minmax(0,1fr)] [animation:fadeIn_var(--croma-duracion-normal)_var(--croma-curva)]` |
| `.workspace-body` | `[--pal:var(--croma-ancho-paleta)] [/* local:se_vuelve_0_al_plegar_*/_--props:_var(--croma-ancho-propiedades)] relative overflow-hidden min-h-0 grid [grid-template-columns:var(--pal)_minmax(0,1fr)_var(--props)] [transition:grid-template-columns_var(--croma-duracion-panel)_var(--croma-curva),padding-left_var(--croma-duracion-panel)_var(--croma-curva)] max-tablet:[--props:0px] max-celular:[--palw:min(var(--croma-ancho-paleta),calc(100vw_-_var(--croma-ancho-barra)_-_var(--croma-margen-4xl)))] max-celular:[grid-template-columns:minmax(0,1fr)] max-celular:pl-0` |

### Panel Herramientas / Capas

| Elemento del prototipo | Clases para el front |
|---|---|
| `.palette` | `overflow-hidden min-w-0 bg-superficie border-r border-r-borde max-celular:absolute max-celular:top-0 max-celular:bottom-0 max-celular:left-ancho-barra max-celular:[z-index:calc(var(--croma-capa-panel)_+_1)] max-celular:[width:var(--palw)] max-celular:shadow-cajon max-celular:[transition:transform_var(--croma-duracion-panel)_var(--croma-curva),visibility_0s_linear_0s]` |
| `.palette-inner` | `[width:var(--pal)] h-full flex flex-col py-relleno-2xl px-relleno-lg` |
| `[data-panel=tools] .palette-inner` | `[overflow-y:auto]` |
| `[data-panel]:not([data-panel=tools]) .panel-tools` | `hidden` |
| `.palette-list` | `flex flex-col gap-separacion-sm` |
| `.palette-group` | `text-texto-secundario estilo-etiqueta-sm tracking-mayusculas uppercase mt-0 mx-0 mb-margen-sm` |
| `.panel-title` | `text-texto-secundario estilo-etiqueta-sm tracking-mayusculas uppercase m-0` |
| `.palette-title` | `m-0 text-texto estilo-etiqueta-md` |
| `.palette-sub` | `mt-margen-xs mx-0 mb-margen-lg text-texto-secundario estilo-cuerpo-sm` |
| `.palette-list .palette-group` | `mt-margen-md mx-0 mb-0` |

### + 8 px de separación de la lista = 20

| Elemento del prototipo | Clases para el front |
|---|---|
| `.palette-item` | `w-full flex items-start gap-separacion-md p-relleno-md border border-borde-campo rounded-tarjeta bg-fondo text-texto text-left [transition:var(--croma-duracion-rapida)] hover:border-principal-tenue hover:bg-principal-palido hover:[transform:translateY(var(--croma-elevacion-hover-sutil))] max-celular:justify-start max-celular:gap-separacion-sm max-celular:p-relleno-sm` |
| `.palette-item strong` | `block estilo-etiqueta-sm` |
| `.palette-desc` | `block mt-margen-2xs text-texto-secundario estilo-compacto-sm` |
| `.palette-icon` | `w-caja-md h-caja-md grid place-items-center rounded-control bg-principal-suave text-principal` |

### Árbol de capas

| Elemento del prototipo | Clases para el front |
|---|---|
| `#treeProject` | `overflow-hidden whitespace-nowrap text-ellipsis` |

### Lienzo

| Elemento del prototipo | Clases para el front |
|---|---|
| `.canvas-wrap` | `relative min-w-0 min-h-0 bg-fondo [background-image:radial-gradient(var(--croma-color-lienzo-punto)_var(--croma-lienzo-punto),transparent_var(--croma-lienzo-punto))] [background-size:var(--croma-lienzo-cuadricula)_var(--croma-lienzo-cuadricula)]` |
| `.canvas-viewport` | `absolute inset-0 overflow-hidden touch-none cursor-default` |
| `.canvas-world` | `absolute inset-0 [transform-origin:0_0]` |
| `.canvas-empty` | `absolute [left:50%] [top:50%] [transform:translate(-50%,-50%)] [width:min(var(--croma-ancho-lienzo-vacio),var(--croma-ancho-lienzo-vacio-max))] text-center pointer-events-none [transition:opacity_var(--croma-duracion-normal)_var(--croma-curva)]` |
| `.canvas-empty.is-off` | `opacity-0` |
| `.canvas-empty .empty-icon` | `w-caja-xl h-caja-xl mt-0 mx-auto mb-margen-lg rounded-modal` |
| `.canvas-empty .empty-icon .ic` | `w-icono-xl h-icono-xl` |
| `.canvas-empty h3` | `mt-0 mx-0 mb-margen-sm estilo-titulo-lg` |
| `.canvas-empty p` | `m-0 text-texto-secundario estilo-parrafo-sm` |
| `.canvas-status` | `absolute right-margen-flotante [bottom:calc(var(--croma-margen-flotante)_+_var(--croma-margen-xs))] z-3 flex items-center gap-separacion-sm text-texto-secundario estilo-cuerpo-sm` |

### Pantalla en el lienzo

| Elemento del prototipo | Clases para el front |
|---|---|
| `.screen-node` | `absolute min-h-(--croma-nodo-alto-min) py-relleno-sm px-relleno-md bg-superficie border border-lienzo-borde rounded-tarjeta shadow-reposo cursor-grab select-none touch-none [transition:border-color_var(--croma-duracion-rapida),box-shadow_var(--croma-duracion-rapida)] [animation:nodeIn_var(--croma-duracion-normal)_var(--croma-curva)_both] hover:border-principal hover:shadow-elevada` |
| `.screen-node.selected` | `[border:var(--croma-borde-seleccion)_solid_var(--croma-color-principal)] [box-shadow:var(--croma-anillo-seleccion),var(--croma-sombra-elevada)]` |
| `.node-head` | `h-(--croma-nodo-cabecera) flex items-center gap-separacion-sm [margin:calc(-1_*_var(--croma-margen-sm))_calc(-1_*_var(--croma-margen-md))_var(--croma-nodo-cabecera-separacion)] pt-0 pr-relleno-sm pb-0 pl-relleno-md bg-fondo border-b border-b-borde [border-radius:calc(var(--croma-radio-tarjeta)_-_var(--croma-borde))_calc(var(--croma-radio-tarjeta)_-_var(--croma-borde))_0_0]` |
| `.node-head > .ic` | `w-icono-md h-icono-md text-principal` |
| `.node-business` | `flex-1 min-w-0 m-0 overflow-hidden text-texto estilo-etiqueta-sm [letter-spacing:0] whitespace-nowrap text-ellipsis` |
| `.node-code` | `text-texto-secundario estilo-nota-sm whitespace-nowrap` |
| `.node-head .node-business` | `flex-1 [margin:0_0_0_calc(-1_*_var(--croma-margen-sm))] py-(--croma-ajuste-optico) px-relleno-xs border border-transparent rounded-xs [transition:border-color_var(--croma-duracion-rapida)]` |
| `.node-head .inline-edit` | `flex-1 -ml-margen-sm py-(--croma-ajuste-optico) px-relleno-xs estilo-etiqueta-sm` |
| `.comp-list` | `flex flex-col gap-(--croma-nodo-separacion) m-0 p-0 list-none before:empty:[content:'Arrastra_componentes_aquí'] before:empty:text-texto-secundario before:empty:estilo-cuerpo-sm` |
| `.comp-block` | `flex flex-col gap-(--croma-nodo-separacion-bloque) pt-(--croma-nodo-bloque-arriba) pr-relleno-sm pb-(--croma-nodo-bloque-abajo) pl-relleno-xs border border-bloque-borde rounded-sm bg-bloque-fondo hover:border-principal` |
| `.comp-block > .comp-row` | `border-transparent bg-transparent shadow-none hover:border-transparent hover:bg-transparent hover:shadow-none` |
| `.comp-block > .comp-row.selected` | `border-transparent bg-transparent shadow-none` |
| `.comp-block:has(> .comp-row.selected)` | `border-principal shadow-(--croma-anillo-borde)` |

### bloque seleccionado

| Elemento del prototipo | Clases para el front |
|---|---|
| `.comp-block > .comp-row .comp-text` | `font-negrita` |
| `.comp-parts` | `flex flex-col gap-(--croma-nodo-separacion-bloque) m-0 pt-0 pr-0 pb-0 pl-relleno-lg list-none empty:h-(--croma-nodo-vacio) before:empty:[content:attr(data-empty)] before:empty:block before:empty:overflow-hidden before:empty:text-texto-secundario before:empty:estilo-cuerpo-sm before:empty:[line-height:var(--croma-nodo-vacio)] before:empty:whitespace-nowrap before:empty:text-ellipsis` |

### Mover un componente

| Elemento del prototipo | Clases para el front |
|---|---|
| `.comp-block.drop-target` | `[border:var(--croma-borde-seleccion)_dashed_var(--croma-color-principal)] [padding:calc(var(--croma-nodo-bloque-arriba)_-_var(--croma-borde-extra))_calc(var(--croma-relleno-sm)_-_var(--croma-borde-extra))_calc(var(--croma-nodo-bloque-abajo)_-_var(--croma-borde-extra))_calc(var(--croma-relleno-xs)_-_var(--croma-borde-extra))] bg-principal-palido` |

### el relleno baja lo que sube el borde: no salta

| Elemento del prototipo | Clases para el front |
|---|---|
| `.comp-row` | `relative h-(--croma-nodo-fila) flex items-center gap-separacion-sm pt-0 pr-relleno-3xl pb-0 pl-relleno-sm border border-lienzo-borde rounded-xs bg-superficie estilo-cuerpo-sm [transition:border-color_var(--croma-duracion-rapida)] hover:border-principal` |
| `.comp-row.selected` | `border-principal bg-superficie shadow-(--croma-anillo-borde)` |

### sin relleno: el tipo y la papelera conservan su contraste

| Elemento del prototipo | Clases para el front |
|---|---|
| `.comp-row > .ic` | `w-icono-sm h-icono-sm text-principal` |
| `.comp-text` | `flex-1 min-w-0 overflow-hidden text-texto font-semi text-ellipsis whitespace-nowrap` |
| `.comp-kind` | `flex-initial min-w-0 max-w-ancho-tipo-componente-max overflow-hidden text-texto-secundario estilo-cuerpo-sm text-ellipsis whitespace-nowrap` |
| `.screen-node.drop-target` | `[border:var(--croma-borde-seleccion)_dashed_var(--croma-color-principal)] bg-principal-palido` |

### Panel Propiedades

| Elemento del prototipo | Clases para el front |
|---|---|
| `.properties` | `overflow-hidden min-w-0 p-0 bg-superficie border-l border-l-borde [transition:border-color_var(--croma-duracion-normal)] max-tablet:absolute max-tablet:top-0 max-tablet:right-0 max-tablet:bottom-0 max-tablet:z-(--croma-capa-panel) max-tablet:[width:min(var(--croma-ancho-propiedades),calc(100%_-_var(--croma-margen-4xl)))] max-tablet:shadow-cajon max-tablet:[transition:transform_var(--croma-duracion-panel)_var(--croma-curva),visibility_0s_linear_0s] max-celular:top-auto max-celular:left-0 max-celular:right-0 max-celular:bottom-0 max-celular:[z-index:calc(var(--croma-capa-panel)_+_4)] max-celular:w-auto max-celular:[height:min(var(--croma-alto-propiedades-movil-max),var(--croma-alto-propiedades-movil))] max-celular:border-l-0 max-celular:border-t max-celular:border-t-borde max-celular:[border-radius:var(--croma-radio-modal)_var(--croma-radio-modal)_0_0] max-celular:shadow-cajon` |
| `.properties-inner` | `w-ancho-propiedades h-full min-h-0 flex flex-col py-relleno-2xl px-relleno-lg max-tablet:w-full max-celular:py-relleno-lg max-celular:px-relleno-lg max-celular:overflow-auto` |
| `.panel-head` | `flex items-center justify-between max-tablet:gap-separacion-sm` |
| `.properties-empty` | `flex-1 flex flex-col items-center justify-center py-relleno-xl px-relleno-sm text-texto-secundario text-center` |
| `.properties-empty .empty-icon` | `w-caja-lg h-caja-lg mt-0 mx-0 mb-margen-sm rounded-tarjeta` |
| `.properties-empty .empty-icon .ic` | `w-icono-xl h-icono-xl` |
| `.properties-empty h3` | `mt-0 mx-0 mb-margen-xs text-texto estilo-titulo-md` |
| `.properties-empty p` | `max-w-ancho-propiedades-vacio m-0 estilo-parrafo-sm` |
| `.properties-form` | `min-h-0 overflow-auto flex flex-col gap-separacion-md [margin:var(--croma-margen-sm)_calc(-1_*_var(--croma-margen-lg))_0] py-relleno-xs px-relleno-lg` |

### 4 px arriba: el contorno de foco del primer control no se corta

| Elemento del prototipo | Clases para el front |
|---|---|
| `.prop-stack` | `flex flex-col gap-separacion-sm` |

### Bloques del panel

| Elemento del prototipo | Clases para el front |
|---|---|
| `.prop-section` | `flex flex-col gap-separacion-sm -mx-margen-lg pt-relleno-sm px-relleno-lg pb-0` |
| `.prop-section-title` | `mt-0 mx-0 mb-margen-2xs text-texto estilo-etiqueta-md` |

### Celular

| Elemento del prototipo | Clases para el front |
|---|---|
| `[data-panel] .palette-inner` | `max-celular:w-full max-celular:py-relleno-lg max-celular:px-relleno-lg` |

### Propiedades en solo lectura: etiqueta y valor como texto

| Elemento del prototipo | Clases para el front |
|---|---|
| `.prop-line` | `flex items-center gap-separacion-sm min-h-alto-linea-propiedad estilo-cuerpo-sm` |
| `.prop-line .ic` | `flex-none w-icono-xs h-icono-xs text-texto-tenue` |
| `.prop-key` | `flex-none text-texto-secundario font-medio` |
| `.prop-line b` | `min-w-0 text-texto font-semi wrap-anywhere` |
