// Marco de la app: qué página se ve, barra superior (título, guardado) y menú de cuenta.
import { $, initials, focusLater, tokenMs } from './util.js';
import { onSaveStatus, currentProject, hasUnsavedChanges, startSaving, failSaving, saveChanges, discardChanges } from './store.js';
import { closeMenus, toggleMenu } from './ui/menus.js';
import { confirmDialog, registerModal, showModal, hideModal, showToast } from './ui/feedback.js';

const AUTH_PAGES = ['login', 'register'];
const APP_PAGES = ['portfolio', 'createProject', 'workspace'];
const page = name => $(`${name}Page`);

export function showAuthPage(name) {
  $('appShell').classList.add('hidden');
  AUTH_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  closeMenus();
}

// title: texto de la barra superior. saved: muestra el indicador de guardado.
export function showAppPage(name, { title, saved = false }) {
  AUTH_PAGES.forEach(p => page(p).classList.add('hidden'));
  $('appShell').classList.remove('hidden');
  APP_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  $('breadcrumbCurrent').textContent = title;
  ['saveButton', 'saveStatus'].forEach(id => $(id).classList.toggle('hidden', !saved));
  closeMenus();
}

export function renderAccount(user) {
  $('accountAvatar').textContent = $('menuAvatar').textContent = initials(user.name);
  $('accountName').textContent = user.name;
  $('accountEmail').textContent = user.email;
}

/* ---------- Guardado (HU07): botón «Guardar» y, debajo, el estado con la hora del último guardado ---------- */
// La hora siempre visible responde «¿se guardó lo último?» (entrevistas Sprint 3: comparan esa hora para confiar).
const pad = n => String(n).padStart(2, '0');
function lastSaved() { // «Último guardado: DD/MM/AAAA, HH:MM»
  const d = new Date(currentProject()?.updatedAt ?? Date.now());
  return `Último guardado: ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const SAVE_STATES = {
  clean: { icon: 'i-check', text: lastSaved },
  saved: { icon: 'i-check', text: lastSaved },
  unsaved: { icon: 'i-alert', text: () => `Sin guardar · ${lastSaved()}` },
  saving: { icon: 'i-loader', text: () => 'Guardando…' },
  error: { icon: 'i-info', text: () => `No se pudo guardar · ${lastSaved()}` },
};
function renderSaveState(state) {
  const status = $('saveStatus'), button = $('saveButton'), { icon, text } = SAVE_STATES[state];
  status.dataset.state = state;
  status.querySelector('use').setAttribute('href', `#${icon}`);
  status.querySelector('span').textContent = text();
  button.disabled = state === 'saving';
  button.classList.toggle('btn-primary', state === 'unsaved'); // con cambios, el botón resalta la acción pendiente
  button.classList.toggle('btn-secondary', state !== 'unsaved');
  if (state === 'error') offerCopy();
}
// Si no se pudo guardar, se ofrece una salida que conserva el trabajo: descargar una copia (entrevistas Sprint 3).
function downloadCopy() {
  const project = currentProject(), link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }));
  link.download = `${project.name}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}
const offerCopy = () => showToast('No se pudo guardar. Tus cambios siguen aquí.', { icon: 'i-info', action: { label: 'Descargar una copia', onClick: downloadCopy } });

/* El servidor es simulado: «Guardando…» dura un momento. Un proyecto de la demo con failsOnSave (demo.js) siempre falla,
   para probar el flujo de error sin que el usuario crea que guardar falla en todos. */
const wait = ms => new Promise(resolve => setTimeout(resolve, ms)); // editar mientras guarda no interrumpe el guardado
let saving = false;
async function saveNow() {
  const project = currentProject();
  if (!project || saving) return false;
  if (!hasUnsavedChanges()) { showToast('Ya está todo guardado.'); return true } // sin cambios no se simula un guardado: la hora no cambia
  saving = true;
  startSaving();
  await wait(tokenMs('duracion-guardando'));
  saving = false;
  if (project.failsOnSave) { failSaving(); return false }
  return saveChanges(project);
}

/* Diálogo al salir con cambios sin guardar: devuelve 'save', 'discard' o 'cancel'. */
let answerResolver = null;
function askLeave() {
  showModal($('leaveBackdrop'));
  focusLater('leaveSave');
  return new Promise(resolve => { answerResolver = answer => { hideModal($('leaveBackdrop')); answerResolver = null; resolve(answer) } });
}
const answer = value => () => answerResolver?.(value);

// Antes de salir del proyecto (Mis proyectos, cerrar sesión): si hay cambios sin guardar, se pregunta qué hacer.
async function confirmLeave() {
  if (!hasUnsavedChanges()) return true;
  const choice = await askLeave();
  if (choice === 'save') return saveNow();
  if (choice !== 'discard') return false;
  discardChanges(currentProject());
  return true;
}

export function initShell({ onHome, onLogout }) {
  onSaveStatus(renderSaveState);
  $('saveButton').addEventListener('click', saveNow);
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 's' || !(e.ctrlKey || e.metaKey) || $('saveButton').classList.contains('hidden')) return;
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
