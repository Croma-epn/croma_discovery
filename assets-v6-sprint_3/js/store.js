// Datos del prototipo (usuarios y proyectos) en localStorage, y la sesión en memoria.
const PREFIX = 'croma-v6-'; // propio de v6: no mezcla datos con v5 (mismo origen en Live Server)
const read = key => { try { return localStorage.getItem(PREFIX + key) } catch { return null } };
// Devuelve false si no se pudo guardar (almacenamiento lleno o bloqueado).
const write = (key, value) => { try { localStorage.setItem(PREFIX + key, value); return true } catch { return false } };

const emptyDb = () => ({ users: [], projects: [] });
export const db = (() => { try { return JSON.parse(read('data')) || emptyDb() } catch { return emptyDb() } })();
export const session = { user: null, projectId: null, screenId: null };

// Escribe todo en localStorage. Devuelve false si no se pudo.
export const persist = () => write('data', JSON.stringify(db));

/* Guardado manual (HU07). Editar solo marca «sin guardar»: lo guarda el estudiante (indicador o Ctrl + S).
   El estado ('clean' | 'unsaved' | 'saving' | 'saved' | 'error') se avisa a quien se suscriba (el indicador de la barra). */
let notifySave = () => {}, dirty = false, snapshot = null;
export const onSaveStatus = listener => { notifySave = listener };
export const hasUnsavedChanges = () => dirty;
const setStatus = (state, unsaved = dirty) => { dirty = unsaved; notifySave(state) };

// Al abrir un proyecto: lo que hay ahora es lo último guardado.
export function beginEditing(project) {
  snapshot = JSON.stringify(project);
  setStatus('clean', false);
}
// Un cambio en el proyecto abierto: queda en memoria hasta guardarlo.
export const markChanged = () => setStatus('unsaved', true);
export const startSaving = () => setStatus('saving');
export const failSaving = () => setStatus('error');
// Guarda el proyecto abierto. Si falla, los cambios siguen sin guardar.
export function saveChanges(project) {
  const previous = project.updatedAt;
  project.updatedAt = Date.now();
  if (!persist()) { project.updatedAt = previous; failSaving(); return false }
  snapshot = JSON.stringify(project);
  setStatus('saved', false);
  return true;
}
// «Salir sin guardar»: el proyecto vuelve a lo último guardado.
export function discardChanges(project) {
  const index = project ? db.projects.indexOf(project) : -1;
  if (index >= 0 && snapshot) db.projects[index] = JSON.parse(snapshot);
  setStatus('clean', false);
}

// Preferencias de vista. La primera opción de `allowed` es el valor por defecto.
export const prefs = {
  get: (key, allowed) => allowed.includes(read(key)) ? read(key) : allowed[0],
  set: (key, value) => write(key, value),
};

/* ---------- Usuarios ---------- */
export const findUser = email => db.users.find(u => u.email === email);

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
