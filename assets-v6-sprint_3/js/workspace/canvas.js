// Lienzo: dibuja las pantallas y sus componentes, y gestiona seleccionar y soltar desde la paleta (HU10 y HU14).
import { $, esc, plural, tokenPx } from '../util.js';
import { currentProject } from '../store.js';
import { SIZE, sizeOf, COMPONENTS, BUTTON_ROLES, findComponent, placementError } from './model.js';

const SNAP = tokenPx('lienzo-ajuste'), snap = v => Math.round(v / SNAP) * SNAP;
const START_VIEW = { x: tokenPx('lienzo-vista-x'), y: tokenPx('lienzo-vista-y') };

let view = { ...START_VIEW };
let on; // callbacks del coordinador (ver initCanvas)
const world = () => $('canvasWorld');
const viewport = () => $('canvasViewport');
const screens = () => currentProject()?.screens ?? [];

/* Arrastre de un componente desde la paleta: el tipo va en el nombre del formato (application/x-croma-component-boton…)
   porque durante el arrastre el navegador solo deja leer los formatos, no los datos. */
export const COMPONENT_MIME = 'application/x-croma-component';
const draggedKind = types => types.find(t => t.startsWith(`${COMPONENT_MIME}-`))?.slice(COMPONENT_MIME.length + 1);

/* ---------- Dibujo ---------- */
/* Componentes uno debajo del otro, en el orden en que se agregaron. Un formulario es una caja con su fila de título y,
   debajo, los campos y botones que contiene. */
const kindText = (c, parent) => `${COMPONENTS[c.kind].label}${c.kind === 'button' ? ` · ${BUTTON_ROLES[parent?.kind ?? 'screen'].role}` : ''}`;
const rowHtml = (c, parent, tag = 'li') => `<${tag} class="comp-row" data-comp="${esc(c.id)}"><svg class="ic"><use href="#${COMPONENTS[c.kind].icon}"/></svg>`
  + `<span class="comp-text">${esc(c.text)}</span><span class="comp-kind" title="${kindText(c, parent)}">${kindText(c, parent)}</span></${tag}>`;
const componentHtml = c => (!c.parts ? rowHtml(c) : `<li class="comp-block" data-block="${esc(c.id)}">${rowHtml(c, null, 'div')}`
  + `<ol class="comp-parts" data-empty="Arrastra campos y botones aquí">${c.parts.map(p => rowHtml(p, c)).join('')}</ol></li>`);
const nodeHtml = s => {
  const { w, h } = sizeOf(s);
  return `<article class="screen-node" data-screen="${esc(s.id)}" style="left:${s.x}px;top:${s.y}px;width:${w}px;height:${h}px">`
    + `<div class="node-head"><svg class="ic"><use href="#i-phone"/></svg><span class="node-business">${esc(s.businessName)}</span><span class="node-code">${esc(s.code)}</span></div>`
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

/* ---------- Vista ---------- */
const applyView = () => {
  world().style.transform = `translate(${view.x}px,${view.y}px)`;
  world().style.setProperty('--z', 1);
};
export function resetView() { view = { ...START_VIEW }; applyView() }
// Centra la pantalla si está fuera de la vista o pegada al borde (HU10).
export function reveal(s) {
  const rect = viewport().getBoundingClientRect(), margin = tokenPx('lienzo-margen-vista'), { w, h } = sizeOf(s);
  const left = s.x + view.x, top = s.y + view.y;
  if (left >= margin && top >= margin && left + w <= rect.width - margin && top + h <= rect.height - margin) return;
  view.x = rect.width / 2 - (s.x + w / 2);
  view.y = rect.height / 2 - (s.y + h / 2);
  applyView();
}
// Punto de la pantalla del navegador → coordenadas del lienzo.
const toCanvas = (clientX, clientY) => {
  const r = viewport().getBoundingClientRect();
  return { x: clientX - r.left - view.x, y: clientY - r.top - view.y };
};

/* on: { select(screenId), pick(screenId, componentId), clear(), drop(x, y), dropComponent(screenId, kind, blockId) } */
const OUTSIDE = 'Suelta el componente dentro de una pantalla.';
let refusal = OUTSIDE; // por qué no se pudo soltar el último componente arrastrado
export const dropRefusal = () => refusal;

export function initCanvas(callbacks) {
  on = callbacks;
  applyView();

  // Clic: una pantalla, un componente o el fondo (quita la selección).
  viewport().addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const node = e.target.closest('.screen-node');
    if (!node) return on.clear();
    // Una fila, o cualquier zona libre de un formulario, equivale a su título.
    const row = e.target.closest('.comp-row') || e.target.closest('.comp-block')?.querySelector(':scope > .comp-row');
    row ? on.pick(node.dataset.screen, row.dataset.comp) : on.select(node.dataset.screen);
  });

  /* Soltar desde la paleta. «Pantalla» se centra en el punto donde se suelta; un componente va al final del formulario o de
     la pantalla sobre la que se suelta, que se resalta mientras se arrastra. Donde no puede ir, el cursor muestra prohibido
     y dropRefusal() explica por qué. */
  const markTarget = el => world().querySelectorAll('.screen-node, .comp-block').forEach(n => n.classList.toggle('drop-target', n === el));
  const target = e => {
    const node = e.target.closest('.screen-node'), blockEl = node && e.target.closest('.comp-block');
    const block = blockEl && findComponent(screens().find(s => s.id === node.dataset.screen), blockEl.dataset.block).component;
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
