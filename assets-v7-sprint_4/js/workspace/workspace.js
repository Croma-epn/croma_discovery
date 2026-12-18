/* Espacio de trabajo de un proyecto. Coordina lienzo, propiedades y paneles:
   esos módulos no se conocen entre sí, avisan aquí mediante callbacks. */
import { icon } from '../ui/icons.js';
import { $, uid } from '../util.js';
import { session, findProject, currentProject, beginEditing, markChanged } from '../store.js';
import { showToast } from '../ui/feedback.js';
import { showAppPage } from '../shell.js';
import * as model from './model.js';
import * as canvas from './canvas.js';
import * as properties from './properties.js';
import { initCodeView } from './code-view.js';
import { initPanels, resetPanels, collapseFloatingPanels } from './panels.js';

// Pantalla seleccionada: session.screenId. Componente seleccionado: componentId (pertenece a esa pantalla).
let componentId = null;
const findScreen = id => currentProject().screens.find(s => s.id === id);
const pickedComponent = () => (componentId && model.findComponent(findScreen(session.screenId) ?? {}, componentId)) || null;
// «Deshacer» solo vale mientras sigue abierto el mismo proyecto.
const stillOpen = project => currentProject() === project;

export function openWorkspace(id) {
  if (!findProject(id)) return;
  session.projectId = id;
  beginEditing(findProject(id));
  const project = findProject(id);
  showAppPage('workspace', { title: project.name, saved: true });
  componentId = null;
  resetPanels();
  session.screenId = project.screens[0]?.id ?? null;
  canvas.render();
  canvas.resetView();
  if (project.screens[0]) canvas.reveal(project.screens[0]);
  renderSelection();
  renderGenerate();
}

// «Generar código» se deshabilita mientras el proyecto no tenga pantallas.
function renderGenerate() {
  const empty = !currentProject().screens.length;
  $('generateButton').disabled = empty;
  $('generateButton').title = empty ? 'Agrega una pantalla para generar su código' : 'Ver y descargar el código de las pantallas';
}

/* ---------- Selección ---------- */
function renderSelection() {
  canvas.highlight(session.screenId, componentId);
  properties.render(session.screenId && findScreen(session.screenId), pickedComponent());
}
function select(id) {
  componentId = null;
  session.screenId = id;
  renderSelection();
}
function pick(screenId, id) {
  session.screenId = screenId;
  componentId = id;
  renderSelection();
}

/* ---------- Pantallas (HU10) ---------- */
// Sin coordenadas, aparece junto a la pantalla seleccionada (o en la cuadrícula si no hay ninguna).
function addScreen(x, y) {
  const project = currentProject();
  if (!project) return;
  const n = model.nextScreenNumber(project), ref = session.screenId && findScreen(session.screenId);
  const spot = x === undefined ? (ref ? model.spotNextTo(project, ref) : model.gridSpot(project)) : { x, y };
  const screen = { id: uid(), code: model.screenCode(n), technicalName: `Pantalla${n}`, businessName: `Nueva pantalla ${n}`, ...spot };
  project.screens.push(screen);
  markChanged();
  canvas.add(screen);
  select(screen.id);
  canvas.reveal(screen);
  renderGenerate();
  showToast('Pantalla agregada al lienzo.');
}
// Eliminar (HU37), como en v3: sin confirmación, con «Deshacer» en el aviso. La pantalla se va con sus componentes.
function deleteScreen(id) {
  const project = currentProject(), index = project.screens.findIndex(s => s.id === id), [screen] = project.screens.splice(index, 1);
  markChanged();
  canvas.render();
  if (session.screenId === id) select(null);
  renderGenerate();
  showToast('Pantalla eliminada.', { action: { label: 'Deshacer', onClick: () => restoreScreen(project, screen, index) } });
}
function restoreScreen(project, screen, index) {
  if (!stillOpen(project)) return;
  if (project.screens.some(s => s.code === screen.code)) screen.code = model.screenCode(model.nextScreenNumber(project)); // su código se reutilizó
  project.screens.splice(Math.min(index, project.screens.length), 0, screen);
  markChanged();
  canvas.render();
  select(screen.id);
  renderGenerate();
  showToast('Pantalla restaurada.');
}

/* ---------- Componentes (HU14) ---------- */
// blockId: formulario donde se soltó (null = la pantalla). Si el tipo no puede ir ahí, se avisa por qué.
function addComponent(screenId, kind, blockId = null) {
  const screen = findScreen(screenId), block = blockId && model.findComponent(screen, blockId).component;
  const error = model.placementError(kind, block);
  if (error) return showToast(error, { icon: 'info' });
  const component = model.addComponent(screen, kind, block || null);
  markChanged();
  canvas.updateComponents(screen);
  pick(screenId, component.id);
}
/* Clic en la paleta (alternativa al arrastre): va al formulario seleccionado (o al del componente seleccionado) si puede ir
   ahí; si no, a la pantalla seleccionada. */
// Borrar un formulario borra sus campos. Su último campo no se borra solo: un formulario no puede quedar vacío (IFML §8.4.4).
function deleteComponent(screenId, id) {
  const screen = findScreen(screenId), { component, parent, list } = model.findComponent(screen, id);
  if (parent && list.length === 1) return showToast('Un formulario necesita al menos un campo. Para quitarlo, elimina el formulario.', { icon: 'info' });
  const index = list.indexOf(component);
  list.splice(index, 1);
  markChanged();
  canvas.updateComponents(screen);
  if (!pickedComponent()) select(screenId);
  showToast(component.parts ? 'Formulario eliminado con sus campos.' : 'Componente eliminado.',
    { action: { label: 'Deshacer', onClick: () => restoreComponent(screen, list, component, index) } });
}
function restoreComponent(screen, list, component, index) {
  const project = currentProject(), alive = project.screens.includes(screen) && (list === screen.components || model.allComponents(screen).some(c => c.parts === list));
  if (!alive) return;
  list.splice(Math.min(index, list.length), 0, component);
  markChanged();
  canvas.updateComponents(screen);
  pick(screen.id, component.id);
  showToast(component.parts ? 'Formulario restaurado.' : 'Componente restaurado.');
}
function addComponentToSelection(kind) {
  if (!session.screenId) return showToast('Selecciona una pantalla para agregarle el componente, o arrástralo sobre ella.', { icon: 'info' });
  const found = pickedComponent(), block = found && (found.component.parts ? found.component : found.parent);
  addComponent(session.screenId, kind, block && !model.placementError(kind, block) ? block.id : null);
}

const paletteItem = ([kind, { label, icon: name, hint }]) =>
  `<button class="palette-item" type="button" draggable="true" data-component="${kind}" aria-label="Agregar ${label.toLowerCase()}"><span class="palette-icon">${icon(name)}</span><span><strong>${label}</strong><small class="palette-desc">${hint}</small></span></button>`;

export function initWorkspace() {
  canvas.initCanvas({
    select, pick, clear: () => { select(null); collapseFloatingPanels() }, moved: markChanged,
    drop: addScreen, dropComponent: addComponent, removeScreen: deleteScreen, removeComponent: deleteComponent,
  });
  // Supr o Retroceso borran lo seleccionado (como v3), salvo mientras se escribe o con una ventana abierta.
  document.addEventListener('keydown', e => {
    const typing = e.target.matches('input, textarea, select') || e.target.isContentEditable;
    if (!['Delete', 'Backspace'].includes(e.key) || typing || !session.screenId || $('workspacePage').classList.contains('hidden')
      || document.querySelector('.modal-backdrop:not(.hidden)')) return;
    e.preventDefault();
    componentId ? deleteComponent(session.screenId, componentId) : deleteScreen(session.screenId);
  });
  initPanels();
  initCodeView();
  // Un texto editado en Propiedades se ve al instante en el lienzo. No se vuelve a dibujar Propiedades: movería el cursor.
  properties.initProperties({ changed: () => { canvas.render(); canvas.highlight(session.screenId, componentId) } });

  $('screenPalette').addEventListener('click', () => addScreen());
  $('screenPalette').addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', 'screen'); e.dataTransfer.effectAllowed = 'copy' });

  // Todos los componentes en «Controles», el formulario primero (como en v3): nace con un campo de texto (model.addComponent).
  const palette = $('componentPalette'), kindOf = e => e.target.closest('[data-component]')?.dataset.component;
  const byBlockFirst = ([, a], [, b]) => Boolean(b.block) - Boolean(a.block);
  palette.innerHTML = `<p class="palette-group">Controles</p>${Object.entries(model.COMPONENTS).filter(([, c]) => !c.hidden).sort(byBlockFirst).map(paletteItem).join('')}`;
  palette.addEventListener('click', e => { const kind = kindOf(e); if (kind) addComponentToSelection(kind) });
  palette.addEventListener('dragstart', e => { e.dataTransfer.setData(`${canvas.COMPONENT_MIME}-${kindOf(e)}`, kindOf(e)); e.dataTransfer.effectAllowed = 'copy' });
  palette.addEventListener('dragend', e => { if (e.dataTransfer.dropEffect === 'none') showToast(canvas.dropRefusal(), { icon: 'info' }) });
}
