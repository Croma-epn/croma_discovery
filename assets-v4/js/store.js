// Datos del prototipo (usuarios y proyectos) en localStorage, y la sesión en memoria.
const PREFIX = 'croma-';
const read = key => { try { return localStorage.getItem(PREFIX + key) } catch { return null } };
// Devuelve false si no se pudo guardar (almacenamiento lleno o bloqueado).
const write = (key, value) => { try { localStorage.setItem(PREFIX + key, value); return true } catch { return false } };

const emptyDb = () => ({ users: [], projects: [] });
export const db = (() => { try { return JSON.parse(read('data')) || emptyDb() } catch { return emptyDb() } })();
export const session = { user: null, projectId: null, screenId: null };

/* Guardado manual (HU07). Editar solo marca «sin guardar»: lo guarda el estudiante (indicador o Ctrl + S).
   El estado ('clean' | 'unsaved' | 'saving' | 'saved' | 'error') se avisa a quien se suscriba (el indicador de la barra). */
let notifySave = () => {}, dirty = false, snapshot = null;
export const onSaveStatus = listener => { notifySave = listener };
export const hasUnsavedChanges = () => dirty;
// Escribe todo en localStorage. Devuelve false si no se pudo.
export const persist = () => write('data', JSON.stringify(db));

// Al abrir un proyecto: lo que hay ahora es lo último guardado.
export function beginEditing(project) {
  snapshot = JSON.stringify(project);
  dirty = false;
  notifySave('clean');
}
// Un cambio en el proyecto abierto: queda en memoria hasta guardarlo.
export function markChanged() {
  dirty = true;
  notifySave('unsaved');
}
export const startSaving = () => notifySave('saving');
export const showSaved = () => notifySave('saved');
export const failSaving = () => notifySave('error');
// Guarda el proyecto abierto. Si falla, los cambios siguen sin guardar.
export function saveChanges(project) {
  const previous = project.updatedAt;
  project.updatedAt = Date.now();
  if (!persist()) { project.updatedAt = previous; failSaving(); return false }
  snapshot = JSON.stringify(project);
  dirty = false;
  notifySave('saved');
  return true;
}
// «Salir sin guardar»: el proyecto vuelve a lo último guardado.
export function discardChanges(project) {
  const index = db.projects.indexOf(project);
  if (index >= 0 && snapshot) db.projects[index] = JSON.parse(snapshot);
  dirty = false;
  notifySave('clean');
}

// Preferencias de vista. La primera opción de `allowed` es el valor por defecto.
export const prefs = {
  get: (key, allowed) => allowed.includes(read(key)) ? read(key) : allowed[0],
  set: (key, value) => write(key, value),
};

/* ---------- Usuarios ---------- */
export const PROVIDER_LABEL = { google: 'Google', github: 'GitHub' };
export const findUser = email => db.users.find(u => u.email === email);
export const providersOf = user => user.providers || (user.password ? ['password'] : []);
export const socialLabel = user => PROVIDER_LABEL[providersOf(user).find(p => p !== 'password')] || 'otro método';

/* ---------- Proyectos del usuario activo ---------- */
export const findProject = id => db.projects.find(p => p.id === id && p.userId === session.user?.id);
export const currentProject = () => findProject(session.projectId);
export const selectedScreen = () => currentProject()?.screens.find(s => s.id === session.screenId) || null;

export function userProjects(order = 'recent') {
  const time = p => p.updatedAt || p.createdAt || 0;
  return db.projects
    .filter(p => p.userId === session.user?.id)
    .sort((a, b) => order === 'oldest' ? time(a) - time(b) : time(b) - time(a));
}
