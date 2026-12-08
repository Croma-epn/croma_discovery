// Marco de la app: qué página se ve, barra superior (título, guardado) y menú de cuenta.
import { $, initials, focusLater, tokenMs, dateTime } from './util.js';
import { icon } from './ui/icons.js';
import { onSaveStatus, currentProject, hasUnsavedChanges, startSaving, failSaving, saveChanges, discardChanges, keepDraft, dropDraft, findDraft, restoreDraft } from './store.js';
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

// title: texto de la barra superior. saved: muestra el botón «Guardar» y la hora del último guardado.
export function showAppPage(name, { title, saved = false }) {
  AUTH_PAGES.forEach(p => page(p).classList.add('hidden'));
  $('appShell').classList.remove('hidden');
  APP_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  $('breadcrumbCurrent').textContent = title;
  ['saveButton', 'saveTime'].forEach(id => $(id).classList.toggle('hidden', !saved));
  closeMenus();
}

export function renderAccount(user) {
  $('accountAvatar').textContent = $('menuAvatar').textContent = initials(user.name);
  $('accountName').textContent = user.name;
  $('accountEmail').textContent = user.email;
}

/* ---------- Guardado (HU07) ----------
   Junto al nombre del proyecto: el botón «Guardar», que en su mismo lugar muestra cómo va el guardado, y la hora del último
   guardado, siempre visible (entrevistas Sprint 3: comparan esa hora para confiar). */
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

/* Diálogos propios (salir con cambios, error al guardar): cada uno devuelve la opción elegida. */
let answerResolver = null;
function ask(backdrop, firstFocus) {
  showModal($(backdrop));
  focusLater(firstFocus);
  return new Promise(resolve => { answerResolver = answer => { hideModal($(backdrop)); answerResolver = null; resolve(answer) } });
}
const answer = value => () => answerResolver?.(value);

/* El servidor es simulado: «Guardando…» dura un momento. Proyectos de la demo (demo.js) para probar cada error sin que el usuario
   crea que guardar falla en todos: con failsOnSave el servidor falla y con expiresSessionOnSave la sesión vence. En ambos, el
   guardado que sigue a «Recuperar cambios» funciona (passNext) y el siguiente vuelve a fallar: el ciclo se repite.
   Con noBrowserBackup fallan el servidor y también el navegador: un intento falla y el siguiente funciona.
   Si el servidor no recibe los cambios, quedan en este navegador (copia local).
   leaving: texto del botón para terminar de salir cuando se guarda para salir («Guardar y salir»): «Volver a Mis proyectos» o
   «Cerrar sesión». Devuelve true si se puede seguir (se guardó, o se eligió salir). */
const wait = ms => new Promise(resolve => setTimeout(resolve, ms)); // editar mientras guarda no interrumpe el guardado
const passNext = new Set(); // proyectos de la demo cuyo próximo guardado funciona
let saving = false;
async function saveNow(leaving = '') {
  const project = currentProject();
  if (!project || saving) return false;
  if (!hasUnsavedChanges()) { renderButton('done'); return true } // sin cambios no se simula un guardado: la hora no cambia
  saving = true;
  startSaving();
  await wait(tokenMs('duracion-guardando'));
  saving = false;
  const fails = (project.failsOnSave || project.expiresSessionOnSave || project.noBrowserBackup) && !passNext.delete(project.id);
  if (!fails) return saveChanges(project);
  failSaving();
  if (project.noBrowserBackup) passNext.add(project.id);
  const kept = keepDraft(project);
  return project.expiresSessionOnSave && kept ? renewSession(project) : afterServerError(project, kept, leaving);
}

let go = { home() {}, login() {} }; // navegación que recibe initShell
async function afterServerError(project, kept, leaving) {
  $('saveErrorText').textContent = kept ? 'Los cambios quedaron guardados en este navegador. Intenta guardar más tarde.'
    : 'Tampoco se pudieron guardar en este navegador. No cierres el proyecto e intenta otra vez.';
  $('saveErrorLeave').textContent = kept ? leaving || 'Volver a Mis proyectos' : 'Salir sin guardar';
  $('saveErrorLeave').classList.toggle('btn-danger', !kept); // sin copia en el navegador, salir pierde los cambios
  $('saveErrorLeave').classList.toggle('btn-secondary', kept);
  const choice = await ask('saveErrorBackdrop', 'saveErrorRetry');
  if (choice === 'retry') return saveNow(leaving);
  if (choice !== 'leave') return false;
  discardChanges(project);
  if (leaving) return true; // quien pidió guardar para salir termina de salir
  go.home();
  return false;
}

// Sesión vencida: «Iniciar sesión» lleva al login; al abrir otra vez el proyecto se ofrece recuperar los cambios.
async function renewSession(project) {
  if (await ask('sessionBackdrop', 'sessionLogin') !== 'login') return false;
  discardChanges(project); // los cambios ya están en este navegador
  go.login();
  return false; // quien pidió guardar para salir no sigue: ya se salió
}

// Al abrir un proyecto: si quedaron cambios en este navegador, se ofrece recuperarlos.
// Devuelve false si el estudiante lo deja para después (Esc o clic fuera): el proyecto no se abre.
export async function offerDraft(project) {
  const draft = findDraft(project);
  if (!draft) return true;
  $('draftText').textContent = `Quedaron en este navegador el ${dateTime(draft.at)}, sin guardar.`;
  const choice = await ask('draftBackdrop', 'draftRestore');
  if (choice === 'later') return false; // se ofrece otra vez la próxima vez
  if (choice === 'discard') { dropDraft(project); return true }
  restoreDraft(project, draft);
  passNext.add(project.id);
  return true;
}

// Antes de salir del proyecto (Mis proyectos, cerrar sesión): si hay cambios sin guardar, se pregunta qué hacer.
async function confirmLeave(exit) {
  if (!hasUnsavedChanges()) return true;
  const choice = await ask('leaveBackdrop', 'leaveSave');
  if (choice === 'save') return saveNow(exit);
  if (choice !== 'discard') return false;
  dropDraft(currentProject()); // «Salir sin guardar» descarta también la copia local
  discardChanges(currentProject());
  return true;
}

export function initShell({ onHome, onLogout }) {
  go = { home: onHome, login: onLogout };
  onSaveStatus(renderSaveState);
  $('saveButton').addEventListener('click', () => saveNow());
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 's' || !(e.ctrlKey || e.metaKey) || $('saveButton').classList.contains('hidden')) return;
    e.preventDefault(); // evita el «Guardar página» del navegador
    saveNow();
  });
  [['leaveSave', 'save'], ['leaveDiscard', 'discard'], ['leaveCancel', 'cancel'],
    ['saveErrorRetry', 'retry'], ['saveErrorBack', 'back'], ['saveErrorLeave', 'leave'], ['sessionBack', 'back'], ['sessionLogin', 'login'],
    ['draftRestore', 'restore'], ['draftDiscard', 'discard']]
    .forEach(([id, value]) => $(id).addEventListener('click', answer(value)));
  registerModal($('leaveBackdrop'), answer('cancel'));
  registerModal($('saveErrorBackdrop'), answer('back'));
  registerModal($('sessionBackdrop'), answer('back'));
  registerModal($('draftBackdrop'), answer('later'));
  // Con cambios sin guardar, el navegador pone su propio aviso al cerrar o recargar (los cambios ya están en la copia local).
  window.addEventListener('beforeunload', e => { if (hasUnsavedChanges()) e.preventDefault() });

  $('brandHome').addEventListener('click', async () => { if (await confirmLeave('Volver a Mis proyectos')) onHome() });
  $('userMenuBtn').addEventListener('click', () => toggleMenu($('userMenuBtn')));
  $('logoutButton').addEventListener('click', async () => {
    closeMenus();
    // Con cambios sin guardar basta el diálogo de salir: dos diálogos seguidos estorban (entrevistas Sprint 3).
    const confirmed = hasUnsavedChanges() ? await confirmLeave('Cerrar sesión')
      : await confirmDialog({ title: '¿Cerrar sesión?', message: 'Tus proyectos se mantienen guardados.', confirm: 'Cerrar sesión', cancel: 'Seguir aquí' });
    if (confirmed) onLogout();
  });
}
