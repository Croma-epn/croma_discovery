// Marco de la app: qué página se ve, barra superior (título, guardado) y menú de cuenta.
import { $, initials, focusLater, tokenMs, dateTime } from './util.js';
import { icon } from './ui/icons.js';
import { onSaveStatus, currentProject, hasUnsavedChanges, startSaving, failSaving, saveChanges, discardChanges } from './store.js';
import { closeMenus, toggleMenu } from './ui/menus.js';
import { confirmDialog, registerModal, showModal, hideModal } from './ui/feedback.js';

const AUTH_PAGES = ['login', 'register'];
const APP_PAGES = ['portfolio', 'createProject', 'workspace'];
const page = name => $(`${name}Page`);

export function showAuthPage(name) {
  $('appShell').classList.add('hidden');
  AUTH_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  closeMenus();
}

// title: texto de la barra superior. projectTools: muestra «Generar código», «Guardar» y la hora del último guardado.
export function showAppPage(name, { title, projectTools = false }) {
  AUTH_PAGES.forEach(p => page(p).classList.add('hidden'));
  $('appShell').classList.remove('hidden');
  APP_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  $('breadcrumbCurrent').textContent = title;
  ['generateButton', 'saveInfo', 'saveButton'].forEach(id => $(id).classList.toggle('hidden', !projectTools));
  closeMenus();
}

export function renderAccount(user) {
  $('accountAvatar').textContent = $('menuAvatar').textContent = initials(user.name);
  $('accountName').textContent = user.name;
  $('accountEmail').textContent = user.email;
}

/* ---------- Guardado (HU07) ----------
   Junto al nombre del proyecto: el botón «Guardar», que en su mismo lugar muestra cómo va el guardado, y la hora del último
   guardado, siempre visible (entrevistas Sprint 3: comparan esa hora para confiar). Debajo de la hora, siempre, el aviso de que salir
   sin guardar pierde los cambios: sin HU43 no hay otro aviso al salir. */
const renderTime = () => { $('saveTime').textContent = `Último guardado: ${dateTime(currentProject()?.updatedAt ?? Date.now())}` };
const BUTTON_STATES = {
  idle: { icon: 'save', text: 'Guardar' },
  saving: { icon: 'loader-circle', text: 'Guardando…' },
  done: { icon: 'check', text: 'Ya todo está guardado' },
  error: { icon: 'circle-exclamation-point', text: 'No se pudo guardar' },
};
let reset; // vuelve a «Guardar» después de «Ya todo está guardado»
function renderButton(state, unsaved = hasUnsavedChanges()) {
  clearTimeout(reset);
  const button = $('saveButton'), { text } = BUTTON_STATES[state], pending = unsaved && state === 'idle';
  button.dataset.state = state;
  button.classList.toggle('btn-primary', pending); // con cambios pendientes, el botón resalta
  button.classList.toggle('btn-secondary', !pending);
  button.disabled = state === 'saving';
  const labels = Object.values(BUTTON_STATES).map(s =>
    `<span${s.text === text ? '' : ' aria-hidden="true"'}>${icon(s.icon)}<span class="save-text">${s.text}</span></span>`);
  button.innerHTML = `<span class="save-labels">${labels.join('')}</span>`; // todos los estados: el botón mide el más largo
  if (state === 'done') reset = setTimeout(() => renderButton('idle'), tokenMs('duracion-aviso'));
}
const FROM_STORE = { clean: 'idle', unsaved: 'idle', saving: 'saving', saved: 'done', error: 'error' };
function renderSaveState(state) {
  renderButton(FROM_STORE[state]);
  renderTime();
}

/* El servidor es simulado: «Guardando…» dura un momento. En el proyecto de la demo con failsOnSave (demo.js) el servidor
   falla siempre, para probar el error sin que el usuario crea que guardar falla en todos. */
const wait = ms => new Promise(resolve => setTimeout(resolve, ms)); // editar mientras guarda no interrumpe el guardado
let saving = false, goHome = () => {};
async function saveNow() {
  const project = currentProject();
  if (!project || saving) return;
  if (!hasUnsavedChanges()) return renderButton('done'); // sin cambios no se simula un guardado: la hora no cambia
  saving = true;
  startSaving();
  await wait(tokenMs('duracion-guardando'));
  saving = false;
  if (!project.failsOnSave) return saveChanges(project);
  failSaving();
  if (await askAfterError() === 'retry') return saveNow();
  leaveProject();
}

// Ventana de error: «Reintentar» o «Salir sin guardar» (Esc o clic fuera solo la cierran).
let answer = null;
function askAfterError() {
  showModal($('saveErrorBackdrop'));
  focusLater('saveErrorRetry');
  return new Promise(resolve => { answer = value => { hideModal($('saveErrorBackdrop')); answer = null; resolve(value) } });
}
const reply = value => () => answer?.(value);

// Salir del proyecto: lo que no se guardó se pierde y el proyecto vuelve a lo último guardado.
function leaveProject(next = goHome) {
  if (hasUnsavedChanges()) discardChanges(currentProject());
  next();
}

export function initShell({ onHome, onLogout }) {
  goHome = onHome;
  onSaveStatus(renderSaveState);
  $('saveButton').addEventListener('click', saveNow);
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 's' || !(e.ctrlKey || e.metaKey) || $('saveButton').classList.contains('hidden')) return;
    e.preventDefault(); // evita el «Guardar página» del navegador
    saveNow();
  });
  $('saveErrorRetry').addEventListener('click', reply('retry'));
  $('saveErrorLeave').addEventListener('click', reply('leave'));
  registerModal($('saveErrorBackdrop'), reply('close'));

  $('brandHome').addEventListener('click', () => leaveProject());
  $('userMenuBtn').addEventListener('click', () => toggleMenu($('userMenuBtn')));
  $('logoutButton').addEventListener('click', async () => {
    closeMenus();
    if (await confirmDialog({ title: '¿Cerrar sesión?', message: 'Tus proyectos se mantienen guardados.', confirm: 'Cerrar sesión', cancel: 'Seguir aquí' })) leaveProject(onLogout);
  });
}
