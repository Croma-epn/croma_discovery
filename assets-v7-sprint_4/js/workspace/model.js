import { uid, token, tokenPx as px } from '../util.js';
// Reglas de un proyecto (sin interfaz): pantallas (tamaño, código, componentes, pantalla inicial, ubicación, alineación) y modelo de dominio.
// Medidas de pantalla: salen de tokens.css (valores de dominio).
export const SIZE = { defW: px('nodo-ancho'), defH: px('nodo-alto-min') };

/* ---------- Componentes (HU14) y bloques (propuesta sin HU) ----------
   Nombres conocidos en la paleta; por debajo, el elemento IFML que representan (Spec IFML 1.0 §7.4, §8.1.4, §8.1.10).
   Dos niveles: la pantalla (Window, hija de ViewContainer) contiene elementos sueltos y bloques; los bloques contienen elementos (parts).
   - in: dónde puede ir (screen o el tipo de bloque). Un campo es parte de un ViewComponent (§8.3.53) y un Form debe tener al menos uno (§8.4.4); que el campo solo viva en un Form es decisión de Croma, no de la spec: si se suelta
     en la pantalla, se crea un formulario. Un ViewComponent (párrafo, formulario) va en la pantalla (§8.1.4).
   - block: 'form' (contenedor de campos y botones). Nace con un campo de texto (FIRST_PART): así nunca queda vacío (§8.4.4).
   - hint: qué abarca, visible en la paleta (incluye los nombres con que el usuario lo buscaría: casilla, enlace, imagen…).
   - hidden: fuera de la paleta por ahora (Sprint 4: solo formulario, campo de texto y párrafo); el modelo los sigue entendiendo.
   - family: tipos que son la misma clase IFML; el tipo solo cambia dentro de su familia (§8.3.25, §8.4.3).
   El botón no es un componente sino el evento de quien lo contiene (§7.2, §8.1.6): ver BUTTON_ROLES. */
const ANYWHERE = ['screen', 'form'];
export const COMPONENTS = {
  textbox: { label: 'Campo de texto', icon: 'text-cursor-input', hint: 'Para escribir un dato', prefix: 'txt', family: 'field', in: ['form'], place: 'dentro de un formulario', ifml: 'SimpleField (del Form)' },
  select: { hidden: true, label: 'Campo de selección', icon: 'square-chevron-down', hint: 'Desplegable, opciones o casillas', prefix: 'sel', family: 'field', in: ['form'], place: 'dentro de un formulario', ifml: 'SelectionField (del Form)' },
  button: { hidden: true, label: 'Botón', icon: 'rectangle-horizontal', hint: 'Botón o enlace: dispara una acción', prefix: 'btn', family: 'event', in: ANYWHERE },
  paragraph: { label: 'Párrafo', icon: 'pilcrow', hint: 'Texto para leer', prefix: 'par', family: 'content', in: ['screen'], place: 'directo en la pantalla', ifml: 'ViewComponent' },
  form: { label: 'Formulario', icon: 'clipboard-list', hint: 'Agrupa campos que se envían juntos', prefix: 'frm', family: 'form', in: ['screen'], place: 'directo en la pantalla', block: 'form', ifml: 'Form' },
};
const FIRST_PART = 'textbox';
// El tipo IFML del botón sale de dónde está: así se sabe si envía datos o solo navega.
export const BUTTON_ROLES = {
  screen: { role: 'navega', ifml: 'ViewElementEvent (de la pantalla)' },
  form: { role: 'envía datos', ifml: 'OnSubmitEvent (del Form)' },
};
export const ifmlOf = (c, parent) => (c.kind === 'button' ? BUTTON_ROLES[parent?.kind ?? 'screen'].ifml : COMPONENTS[c.kind].ifml);
const isField = kind => COMPONENTS[kind].family === 'field';
// ¿Otro elemento de la lista ya usa ese nombre? (sin distinguir mayúsculas). freeName da el primer base1, base2… libre.
export const taken = (list, name, self) => list.some(x => x !== self && x.name.toLowerCase() === name.toLowerCase());
const freeName = (list, base, self) => { let n = 1; while (taken(list, `${base}${n}`, self)) n++; return `${base}${n}` };

// Todos los componentes de la pantalla, incluidos los de sus bloques (el nombre técnico es único en la pantalla).
export const allComponents = screen => (screen.components ?? []).flatMap(c => [c, ...(c.parts ?? [])]);
export const nameTaken = (screen, name, self) => taken(allComponents(screen), name, self);
// El componente `id`, el bloque que lo contiene (null si está suelto) y la lista donde está.
export function findComponent(screen, id) {
  for (const c of screen.components ?? []) {
    if (c.id === id) return { component: c, parent: null, list: screen.components };
    const part = c.parts?.find(p => p.id === id);
    if (part) return { component: part, parent: c, list: c.parts };
  }
  return null;
}

// '' si `kind` puede ir en `block` (o en la pantalla si no hay bloque); si no, el motivo para avisar al usuario.
export function placementError(kind, block) {
  const { in: where, label, place } = COMPONENTS[kind];
  return where.includes(block?.kind ?? 'screen') || (!block && isField(kind)) ? '' : `«${label}» va ${place}.`;
}
function create(kind, all) {
  const { label, prefix, block } = COMPONENTS[kind];
  const name = freeName(all, prefix);
  // Un bloque nace con número para distinguirlo de su tipo («Formulario 1», no «Formulario · Formulario»).
  const c = { id: uid(), kind, name, text: block ? `${label} ${name.slice(prefix.length)}` : label };
  if (block) c.parts = [];
  all.push(c);
  return c;
}
/* Nuevo componente al final de la pantalla o del bloque (validar antes con placementError). Un campo suelto crea su
   formulario y un formulario nace con un campo de texto: devuelve el campo, que es lo que el usuario edita después. */
export function addComponent(screen, kind, block = null) {
  const all = allComponents(screen);
  let list = block ? block.parts : (screen.components ??= []);
  if (!block && isField(kind)) { const form = create('form', all); list.push(form); list = form.parts }
  const component = create(kind, all);
  list.push(component);
  return component.parts ? addComponent(screen, FIRST_PART, component) : component;
}
/* Alto de la pantalla (HU11, P20 del profesor: «el cambio de tamaño en las pantallas no existe»): automático, crece con su
   contenido. El ancho es fijo (SIZE.defW).
   Las medidas salen de los tokens --croma-nodo-* que también usa workspace.css: si cambian, el alto sigue coincidiendo. */
const NODE = {
  head: px('nodo-cabecera') + px('nodo-cabecera-separacion'), row: px('nodo-fila'), top: px('nodo-separacion'),
  gap: px('nodo-separacion-bloque'), foot: px('nodo-pie'), empty: px('nodo-vacio'),
  block: 2 * px('borde') + px('nodo-bloque-arriba') + px('nodo-bloque-abajo'), // bordes y relleno vertical de un bloque
};
const partsHeight = n => (n ? n * (NODE.row + NODE.gap) - NODE.gap : NODE.empty);
const itemHeight = c => (!c.parts ? NODE.row : NODE.block + NODE.row + NODE.gap + partsHeight(c.parts.length));
const contentHeight = s => (s.components?.length
  ? NODE.head + s.components.reduce((h, c) => h + itemHeight(c), 0) + (s.components.length - 1) * NODE.top + NODE.foot : 0);
export const sizeOf = s => ({ w: SIZE.defW, h: Math.max(SIZE.defH, contentHeight(s)) });

export const screenCode = n => `VC-${String(n).padStart(2, '0')}`;
// Primer número libre entre los códigos «VC-n» existentes.
export function nextScreenNumber(project) {
  const used = new Set(project.screens.map(s => +(/^VC-(\d+)$/i.exec(s.code)?.[1] ?? 0)));
  let n = 1;
  while (used.has(n)) n++;
  return n;
}

/* ---------- Ubicación de una pantalla nueva ---------- */
const GAP = px('lienzo-separacion-pantallas'), COLS = Number(token('lienzo-columnas'));
const overlaps = (a, b) => {
  const sa = sizeOf(a), sb = sizeOf(b);
  return a.x < b.x + sb.w && a.x + sa.w > b.x && a.y < b.y + sb.h && a.y + sa.h > b.y;
};
// A la derecha de la pantalla de referencia; si el lugar está ocupado, baja hasta encontrar espacio.
export function spotNextTo(project, ref) {
  const spot = { x: ref.x + sizeOf(ref).w + GAP, y: ref.y };
  while (project.screens.some(s => overlaps(spot, s))) spot.y += SIZE.defH + GAP;
  return spot;
}
// Sin referencia: siguiente celda de una cuadrícula de 4 columnas (cada columna, el ancho de una pantalla más la separación).
export function gridSpot(project) {
  const n = project.screens.length;
  return { x: px('lienzo-origen-x') + (n % COLS) * (SIZE.defW + GAP), y: px('lienzo-origen-y') + Math.floor(n / COLS) * px('lienzo-paso-vertical') };
}

