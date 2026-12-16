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

// Pantalla seleccionada: session.screenId. Componente seleccionado: componentId (pertenece a esa pantalla).
let componentId = null;
const findScreen = id => currentProject().screens.find(s => s.id === id);
const pickedComponent = () => (componentId && model.findComponent(findScreen(session.screenId) ?? {}, componentId)) || null;

export function openWorkspace(id) {
  if (!findProject(id)) return;
  session.projectId = id;
  beginEditing(findProject(id));
  const project = findProject(id);
  showAppPage('workspace', { title: project.name, projectTools: true });
  componentId = null;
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
function addComponentToSelection(kind) {
  if (!session.screenId) return showToast('Selecciona una pantalla para agregarle el componente, o arrástralo sobre ella.', { icon: 'info' });
  const found = pickedComponent(), block = found && (found.component.parts ? found.component : found.parent);
  addComponent(session.screenId, kind, block && !model.placementError(kind, block) ? block.id : null);
}

const paletteItem = ([kind, { label, icon: name, hint }]) =>
  `<button class="palette-item" type="button" draggable="true" data-component="${kind}" aria-label="Agregar ${label.toLowerCase()}"><span class="palette-icon">${icon(name)}</span><span><strong>${label}</strong><small class="palette-desc">${hint}</small></span></button>`;

export function initWorkspace() {
  canvas.initCanvas({ select, pick, clear: () => select(null), drop: addScreen, dropComponent: addComponent });
  initCodeView();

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
