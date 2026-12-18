// Lienzo (como v3): dibuja las pantallas y sus componentes; seleccionar, soltar desde la paleta (HU10, HU14), mover pantallas
// (HU11), borrar (HU37), desplazar y hacer zoom (HU12).
import { icon } from '../ui/icons.js';
import { $, esc, plural, clamp, token, tokenPx } from '../util.js';
import { currentProject } from '../store.js';
import { SIZE, sizeOf, COMPONENTS, BUTTON_ROLES, findComponent, placementError } from './model.js';

const SNAP = tokenPx('lienzo-ajuste'), snap = v => Math.round(v / SNAP) * SNAP;
const START_VIEW = { zoom: 1, x: tokenPx('lienzo-vista-x'), y: tokenPx('lienzo-vista-y') };
const ZOOM = { min: +token('lienzo-zoom-min'), max: +token('lienzo-zoom-max'), step: +token('lienzo-zoom-paso'), fitMax: +token('lienzo-zoom-ajuste-max') };
const CLICK = 3; // px que puede moverse el puntero sin dejar de ser un clic

let view = { ...START_VIEW };
let on; // callbacks del coordinador (ver initCanvas)
const world = () => $('canvasWorld');
const viewport = () => $('canvasViewport');
const screens = () => currentProject()?.screens ?? [];
const findScreen = id => screens().find(s => s.id === id);

/* Arrastre de un componente desde la paleta: el tipo va en el nombre del formato (application/x-croma-component-boton…)
   porque durante el arrastre el navegador solo deja leer los formatos, no los datos. */
export const COMPONENT_MIME = 'application/x-croma-component';
const draggedKind = types => types.find(t => t.startsWith(`${COMPONENT_MIME}-`))?.slice(COMPONENT_MIME.length + 1);

/* ---------- Dibujo ---------- */
/* Componentes uno debajo del otro, en el orden en que se agregaron. Un formulario es una caja con su fila de título y,
   debajo, los campos que contiene. Cada fila y cada pantalla tienen su botón de borrar (HU37), visible al apuntar o seleccionar. */
const delButton = (cls, name, size = 'ic') => `<button class="del-btn ${cls}" type="button" title="Eliminar" aria-label="Eliminar ${esc(name)}">${icon('trash', size)}</button>`;
const kindText = (c, parent) => `${COMPONENTS[c.kind].label}${c.kind === 'button' ? ` · ${BUTTON_ROLES[parent?.kind ?? 'screen'].role}` : ''}`;
const rowHtml = (c, parent, tag = 'li') => `<${tag} class="comp-row" data-comp="${esc(c.id)}">${icon(COMPONENTS[c.kind].icon)}`
  + `<span class="comp-text">${esc(c.text)}</span><span class="comp-kind" title="${kindText(c, parent)}">${kindText(c, parent)}</span>${delButton('comp-del', c.text)}</${tag}>`;
const componentHtml = c => (!c.parts ? rowHtml(c) : `<li class="comp-block" data-block="${esc(c.id)}">${rowHtml(c, null, 'div')}`
  + `<ol class="comp-parts" data-empty="Arrastra campos y botones aquí">${c.parts.map(p => rowHtml(p, c)).join('')}</ol></li>`);
const nodeHtml = s => {
  const { w, h } = sizeOf(s);
  return `<article class="screen-node" data-screen="${esc(s.id)}" style="left:${s.x}px;top:${s.y}px;width:${w}px;height:${h}px">`
    + `<div class="node-head">${icon('grip-vertical', 'ic node-grip')}${icon('smartphone')}<span class="node-business">${esc(s.businessName)}</span><span class="node-code">${esc(s.code)}</span>${delButton('node-del', s.businessName)}</div>`
    + `<ol class="comp-list">${(s.components ?? []).map(componentHtml).join('')}</ol></article>`;
};
const nodeEl = id => world().querySelector(`[data-screen="${CSS.escape(id)}"]`);

function syncCount() {
  const n = screens().length;
  $('canvasEmpty').classList.toggle('is-off', n > 0);
  $('canvasScreenCount').textContent = plural(n, 'elemento', 'elementos');
}
function applySize(s) {
  const { w, h } = sizeOf(s);
  Object.assign(nodeEl(s.id).style, { left: `${s.x}px`, top: `${s.y}px`, width: `${w}px`, height: `${h}px` });
}
export function render() { world().innerHTML = screens().map(nodeHtml).join(''); syncCount() }
// Solo añade el nodo nuevo, así los demás no repiten su animación de entrada.
export function add(s) { world().insertAdjacentHTML('beforeend', nodeHtml(s)); syncCount() }
export function updateComponents(s) {
  nodeEl(s.id).querySelector('.comp-list').innerHTML = (s.components ?? []).map(componentHtml).join('');
  applySize(s);
}
// screenId: pantalla seleccionada. componentId: componente seleccionado.
export function highlight(screenId, componentId) {
  world().querySelectorAll('.screen-node').forEach(n => n.classList.toggle('selected', n.dataset.screen === screenId));
  world().querySelectorAll('.comp-row').forEach(r => r.classList.toggle('selected', r.dataset.comp === componentId));
}

/* ---------- Vista: desplazamiento y zoom (HU12) ---------- */
function applyView() {
  world().style.transform = `translate(${view.x}px,${view.y}px) scale(${view.zoom})`;
  world().style.setProperty('--z', view.zoom);
  $('zoomLabel').textContent = `${Math.round(view.zoom * 100)}%`;
}
export function resetView() { view = { ...START_VIEW }; applyView() }
// Punto de la pantalla del navegador → coordenadas del lienzo.
function toCanvas(clientX, clientY) {
  const r = viewport().getBoundingClientRect();
  return { x: (clientX - r.left - view.x) / view.zoom, y: (clientY - r.top - view.y) / view.zoom };
}
const zoomBy = delta => { view.zoom = clamp(view.zoom + delta, ZOOM.min, ZOOM.max); applyView() };
// Zoom que deja fijo el punto del lienzo bajo el puntero, como en Figma.
function zoomAt(zoom, clientX, clientY) {
  const r = viewport().getBoundingClientRect(), pt = toCanvas(clientX, clientY);
  view.zoom = clamp(zoom, ZOOM.min, ZOOM.max);
  view.x = clientX - r.left - pt.x * view.zoom;
  view.y = clientY - r.top - pt.y * view.zoom;
  applyView();
}
// «Ajustar al contenido»: todas las pantallas a la vista, centradas.
function fit() {
  const list = screens();
  if (!list.length) return resetView();
  const rect = viewport().getBoundingClientRect(), margin = tokenPx('lienzo-margen-vista');
  const minX = Math.min(...list.map(s => s.x)), minY = Math.min(...list.map(s => s.y));
  const maxX = Math.max(...list.map(s => s.x + sizeOf(s).w)), maxY = Math.max(...list.map(s => s.y + sizeOf(s).h));
  const zoom = clamp(Math.min((rect.width - 2 * margin) / (maxX - minX), (rect.height - 2 * margin) / (maxY - minY)), ZOOM.min, ZOOM.fitMax);
  view = { zoom, x: (rect.width - (maxX - minX) * zoom) / 2 - minX * zoom, y: (rect.height - (maxY - minY) * zoom) / 2 - minY * zoom };
  applyView();
}
// Centra la pantalla si está fuera de la vista o pegada al borde (HU10).
export function reveal(s) {
  const rect = viewport().getBoundingClientRect(), margin = tokenPx('lienzo-margen-vista'), { w, h } = sizeOf(s);
  const left = s.x * view.zoom + view.x, top = s.y * view.zoom + view.y;
  if (left >= margin && top >= margin && left + w * view.zoom <= rect.width - margin && top + h * view.zoom <= rect.height - margin) return;
  view.x = rect.width / 2 - (s.x + w / 2) * view.zoom;
  view.y = rect.height / 2 - (s.y + h / 2) * view.zoom;
  applyView();
}

/* ---------- Puntero ---------- */
// Sigue un puntero hasta que se suelta o se cancela.
function trackPointer(down, onMove, onEnd) {
  const move = e => { if (e.pointerId === down.pointerId) onMove(e) };
  const end = e => {
    if (e.pointerId !== down.pointerId) return;
    ['pointermove', 'pointerup', 'pointercancel'].forEach((type, i) => window.removeEventListener(type, i ? end : move));
    onEnd();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}
const moved = (down, e) => Math.abs(e.clientX - down.clientX) > CLICK || Math.abs(e.clientY - down.clientY) > CLICK;

// Mover una pantalla (HU11), ajustada a la cuadrícula. Al presionar ya queda seleccionada.
function startDrag(down, node) {
  const s = findScreen(node.dataset.screen), start = toCanvas(down.clientX, down.clientY), x0 = s.x, y0 = s.y;
  let dragging = false;
  on.select(s.id);
  trackPointer(down, e => {
    if (!dragging && !moved(down, e)) return; // aún es un clic
    dragging = true;
    node.classList.add('dragging');
    const pt = toCanvas(e.clientX, e.clientY);
    s.x = x0 + snap(pt.x - start.x);
    s.y = y0 + snap(pt.y - start.y);
    applySize(s);
  }, () => {
    node.classList.remove('dragging');
    if (dragging && (s.x !== x0 || s.y !== y0)) on.moved(s);
  });
}
// Mover el lienzo. Sin arrastrar fue un clic en el fondo: quita la selección (clearOnTap).
function startPan(down, clearOnTap) {
  const start = { ...view };
  let panned = false;
  viewport().classList.add('panning');
  trackPointer(down, e => {
    panned ||= moved(down, e);
    view.x = start.x + e.clientX - down.clientX;
    view.y = start.y + e.clientY - down.clientY;
    applyView();
  }, () => { viewport().classList.remove('panning'); if (!panned && clearOnTap) on.clear() });
}
/* Espacio mantenido = modo mano (como en Figma o draw.io). No aplica mientras se escribe ni sobre un control enfocado
   con teclado (ahí Espacio debe seguir activándolo), ni con el lienzo oculto. */
let spaceHeld = false;
function trackSpace(e) {
  const keyboardControl = e.target.matches('button, [role=button], a, input[type=checkbox]') && e.target.matches(':focus-visible');
  if (e.code !== 'Space' || e.target.matches('input:not([type=checkbox]), textarea') || keyboardControl || !viewport().offsetParent) return;
  e.preventDefault();
  spaceHeld = e.type === 'keydown';
  viewport().classList.toggle('pan-ready', spaceHeld);
}

/* on: { select(screenId), pick(screenId, componentId), clear(), moved(screen), drop(x, y),
         dropComponent(screenId, kind, blockId), removeScreen(screenId), removeComponent(screenId, componentId) } */
const OUTSIDE = 'Suelta el componente dentro de una pantalla.';
let refusal = OUTSIDE; // por qué no se pudo soltar el último componente arrastrado
export const dropRefusal = () => refusal;

export function initCanvas(callbacks) {
  on = callbacks;
  applyView();
  $('zoomIn').addEventListener('click', () => zoomBy(ZOOM.step));
  $('zoomOut').addEventListener('click', () => zoomBy(-ZOOM.step));
  $('fitCanvas').addEventListener('click', fit);
  ['keydown', 'keyup'].forEach(type => document.addEventListener(type, trackSpace));
  /* Rueda o trackpad, como en Figma: desplaza el lienzo (Shift = horizontal). Ctrl/Cmd + rueda, o pellizcar en el trackpad
     (el navegador lo envía como Ctrl + rueda), hace zoom hacia el puntero. */
  viewport().addEventListener('wheel', e => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : 1; // algunas ruedas informan líneas en vez de píxeles
    if (e.ctrlKey || e.metaKey) return zoomAt(view.zoom * Math.exp(-e.deltaY * unit * 0.002), e.clientX, e.clientY);
    view.x -= (e.shiftKey ? e.deltaY : e.deltaX) * unit;
    view.y -= (e.shiftKey ? 0 : e.deltaY) * unit;
    applyView();
  }, { passive: false });
  viewport().addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault() }); // sin autodesplazamiento del navegador

  /* Fondo: arrastrar mueve el lienzo y un clic quita la selección. Rueda presionada o Espacio + arrastrar: siempre mueve el lienzo.
     Pantalla: arrastrar la mueve. Fila de un componente (o zona libre de un formulario, que equivale a su título): la selecciona. */
  viewport().addEventListener('pointerdown', e => {
    if (e.button === 1 || (e.button === 0 && spaceHeld)) return startPan(e, false);
    if (e.button !== 0 || e.target.closest('.del-btn')) return;
    const node = e.target.closest('.screen-node');
    if (!node) return startPan(e, true);
    const row = e.target.closest('.comp-row') || e.target.closest('.comp-block')?.querySelector(':scope > .comp-row');
    row ? on.pick(node.dataset.screen, row.dataset.comp) : startDrag(e, node);
  });
  world().addEventListener('click', e => {
    const del = e.target.closest('.del-btn'), screenId = del?.closest('.screen-node').dataset.screen;
    if (!del) return;
    del.matches('.comp-del') ? on.removeComponent(screenId, del.closest('.comp-row').dataset.comp) : on.removeScreen(screenId);
  });

  /* Soltar desde la paleta. «Pantalla» se centra en el punto donde se suelta; un componente va al final del formulario o de
     la pantalla sobre la que se suelta, que se resalta mientras se arrastra. Donde no puede ir, el cursor muestra prohibido
     y dropRefusal() explica por qué. */
  const markTarget = el => world().querySelectorAll('.screen-node, .comp-block').forEach(n => n.classList.toggle('drop-target', n === el));
  const target = e => {
    const node = e.target.closest('.screen-node'), blockEl = node && e.target.closest('.comp-block');
    const block = blockEl && findComponent(findScreen(node.dataset.screen), blockEl.dataset.block).component;
    return { node, blockEl, block };
  };
  viewport().addEventListener('dragover', e => {
    e.preventDefault();
    const kind = draggedKind([...e.dataTransfer.types]);
    if (!kind) return markTarget(null); // «Pantalla» se puede soltar en cualquier lugar
    const { node, blockEl, block } = target(e);
    refusal = node ? placementError(kind, block) : OUTSIDE;
    e.dataTransfer.dropEffect = refusal ? 'none' : 'copy';
    markTarget(!refusal && (blockEl || node));
  });
  // Al cancelar el arrastre el navegador también avisa dragleave: el motivo solo se reinicia si el puntero salió del lienzo.
  viewport().addEventListener('dragleave', e => {
    if (viewport().contains(e.relatedTarget)) return;
    markTarget(null);
    const r = viewport().getBoundingClientRect();
    if (e.clientX <= r.left || e.clientX >= r.right || e.clientY <= r.top || e.clientY >= r.bottom) refusal = OUTSIDE;
  });
  viewport().addEventListener('drop', e => {
    e.preventDefault();
    markTarget(null);
    const kind = draggedKind([...e.dataTransfer.types]), { node, block } = target(e);
    if (kind) return node && on.dropComponent(node.dataset.screen, kind, block?.id ?? null);
    const pt = toCanvas(e.clientX, e.clientY);
    on.drop(snap(pt.x - SIZE.defW / 2), snap(pt.y - SIZE.defH / 2));
  });
}
