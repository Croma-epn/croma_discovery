// Marco de la app: qué página se ve, barra superior (título, guardado) y menú de cuenta.
import { $, initials, focusLater } from './util.js';
import { onSaveStatus, currentProject, hasUnsavedChanges, startSaving, failSaving, showSaved, saveChanges, discardChanges } from './store.js';
import { closeMenus, toggleMenu } from './ui/menus.js';
import { confirmDialog, registerModal, showModal, hideModal } from './ui/feedback.js';

const AUTH_PAGES = ['login', 'register', 'recover'];
const APP_PAGES = ['portfolio', 'createProject', 'workspace'];
const page = name => $(`${name}Page`);

export function showAuthPage(name) {
  $('appShell').classList.add('hidden');
  AUTH_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  closeMenus();
}

/* title: texto de la barra superior. saved: muestra el indicador de guardado.
   editable: el título se puede editar con un clic (lo gestiona la página). */
export function showAppPage(name, { title, saved = false, editable = false }) {
  AUTH_PAGES.forEach(p => page(p).classList.add('hidden'));
  $('appShell').classList.remove('hidden');
  APP_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  const heading = $('breadcrumbCurrent');
  heading.textContent = title;
  heading.classList.toggle('editable', editable);
  editable ? heading.setAttribute('tabindex', '0') : heading.removeAttribute('tabindex');
  heading.title = editable ? 'Cambiar nombre' : '';
  $('saveButton').classList.toggle('hidden', !saved);
  $('viewTabs').classList.toggle('hidden', name !== 'workspace');
  closeMenus();
}

export function renderAccount(user) {
  $('accountAvatar').textContent = $('menuAvatar').textContent = initials(user.name);
  $('accountName').textContent = user.name;
  $('accountEmail').textContent = user.email;
}

/* ---------- Guardado (HU07): indicador con el estado real + guardar a mano ---------- */
// La hora del último guardado responde «¿se guardó lo último?» (como Google Docs).
const now = () => new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
let savedAt = ''; // hora del último guardado, fija mientras el indicador cambia de mensaje
const SAVE_STATES = {
  clean: { icon: 'i-check', text: () => 'Guardado' }, // recién abierto: aún no hay hora
  unsaved: { icon: 'i-save', text: () => 'Sin guardar' },
  saved: { icon: 'i-check', text: () => `Guardado · ${savedAt}` },
  saving: { icon: 'i-save', text: () => 'Guardando…' },
  error: { icon: 'i-info', text: () => 'No se pudo guardar' },
};
let sequence; // temporizador del flujo de mensajes
function renderSaveState(state) {
  clearTimeout(sequence); // un cambio nuevo interrumpe el flujo
  const button = $('saveButton'), { icon, text } = SAVE_STATES[state];
  button.dataset.state = state;
  button.querySelector('use').setAttribute('href', `#${icon}`);
  button.querySelector('span').textContent = text();
}
// Pulso breve en el indicador al guardar (sin mensajes grandes).
function flash() {
  const button = $('saveButton');
  button.classList.remove('flash');
  void button.offsetWidth; // reinicia la animación si se guarda dos veces seguidas
  button.classList.add('flash');
}

/* Diálogos propios de este módulo: cada uno devuelve la opción elegida. */
let answerResolver = null;
function ask(backdrop, firstFocus) {
  showModal($(backdrop));
  focusLater(firstFocus);
  return new Promise(resolve => { answerResolver = answer => { hideModal($(backdrop)); answerResolver = null; resolve(answer) } });
}
const answer = value => () => answerResolver?.(value);

/* Guardado manual (HU07). Flujo de mensajes del prototipo (el servidor es simulado):
   «Guardando…» 1,5 s → «Guardado · hh:mm» 3 s → «No se pudo guardar» 3 s → vuelve a «Guardado · hh:mm». */
const wait = ms => new Promise(resolve => setTimeout(resolve, ms)); // no se interrumpe: editar mientras guarda no bloquea el guardado
const FLOW_MS = { saving: 1500, saved: 3000, error: 3000 };
let saving = false;
async function saveNow() {
  const project = currentProject();
  if (!project || saving) return false;
  saving = true;
  startSaving();
  await wait(FLOW_MS.saving);
  savedAt = now();
  const saved = saveChanges(project);
  saving = false;
  if (!saved) return false;
  flash();
  sequence = setTimeout(() => {
    failSaving();
    sequence = setTimeout(showSaved, FLOW_MS.error);
  }, FLOW_MS.saved);
  return true;
}

// Antes de salir del proyecto (Mis proyectos, cerrar sesión): si hay cambios sin guardar, se pregunta qué hacer.
async function confirmLeave() {
  if (!hasUnsavedChanges()) return true;
  const choice = await ask('leaveBackdrop', 'leaveSave');
  if (choice === 'save') return saveNow();
  if (choice !== 'discard') return false;
  discardChanges(currentProject());
  return true;
}

export function initShell({ onHome, onLogout }) {
  onSaveStatus(renderSaveState);
  $('saveButton').addEventListener('click', saveNow);
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 's' || !(e.ctrlKey || e.metaKey) || $('appShell').classList.contains('hidden')) return;
    e.preventDefault(); // evita el «Guardar página» del navegador
    saveNow();
  });

  [['leaveSave', 'save'], ['leaveDiscard', 'discard'], ['leaveCancel', 'cancel']]
    .forEach(([id, value]) => $(id).addEventListener('click', answer(value)));
  registerModal($('leaveBackdrop'), answer('cancel'));
  window.addEventListener('beforeunload', e => { if (hasUnsavedChanges()) e.preventDefault() }); // el navegador pone su propio aviso

  $('brandHome').addEventListener('click', async () => { if (await confirmLeave()) onHome() });
  $('userMenuBtn').addEventListener('click', () => toggleMenu($('userMenuBtn')));
  $('logoutButton').addEventListener('click', async () => {
    closeMenus();
    const confirmed = await confirmDialog({ title: '¿Cerrar sesión?', message: 'Tus proyectos se mantienen guardados.', confirm: 'Cerrar sesión', cancel: 'Seguir aquí' });
    if (confirmed && await confirmLeave()) onLogout();
  });
}
