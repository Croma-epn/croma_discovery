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

/* Guardado manual (HU07). Editar solo marca «sin guardar»: lo guarda el estudiante (botón «Guardar» o Ctrl + S).
   El estado ('clean' | 'unsaved' | 'saving' | 'saved' | 'error') se avisa a quien se suscriba (la barra superior). */
let notifySave = () => {}, dirty = false, snapshot = null;
export const onSaveStatus = listener => { notifySave = listener };
export const hasUnsavedChanges = () => dirty;
const setStatus = (state, unsaved = dirty) => { dirty = unsaved; notifySave(state) };

// Al abrir un proyecto: lo que hay ahora es lo último guardado.
export function beginEditing(project) {
  snapshot = JSON.stringify(project);
  setStatus('clean', false);
}
// Un cambio en el proyecto abierto: queda sin guardar en el servidor, pero se copia al instante en este navegador
// (copia local), para recuperarlo si se cierra la pestaña, se cuelga el navegador o se apaga el equipo.
export function markChanged() {
  keepDraft(currentProject());
  setStatus('unsaved', true);
}
export const startSaving = () => setStatus('saving');
export const failSaving = () => setStatus('error');
// Guarda el proyecto abierto. Si falla, los cambios siguen sin guardar.
export function saveChanges(project) {
  const previous = project.updatedAt;
  project.updatedAt = Date.now();
  if (!persist()) { project.updatedAt = previous; failSaving(); return false }
  snapshot = JSON.stringify(project);
  dropDraft(project);
  setStatus('saved', false);
  return true;
}
// Salir sin guardar en el servidor: el proyecto vuelve a lo último guardado (la copia local, si hay, se conserva).
export function discardChanges(project) {
  replaceProject(project, snapshot && JSON.parse(snapshot));
  setStatus('clean', false);
}
const replaceProject = (project, data) => {
  const index = project ? db.projects.indexOf(project) : -1;
  if (index >= 0 && data) db.projects[index] = data;
};

/* Copia local: los cambios que el servidor no recibió quedan en este navegador, también al cerrar sesión, hasta guardarlos
   o descartarlos. Se ofrece recuperarla al abrir el proyecto. Con noBrowserBackup (demo) el navegador no puede guardarla. */
const draftKey = project => `draft-${project.id}`;
export const keepDraft = project => Boolean(project) && !project.noBrowserBackup && write(draftKey(project), JSON.stringify({ at: Date.now(), project }));
export function dropDraft(project) { try { localStorage.removeItem(PREFIX + draftKey(project)) } catch { /* sin acceso: nada que borrar */ } }
// La copia local del proyecto, si es más nueva que lo guardado en el servidor.
export function findDraft(project) {
  try {
    const draft = JSON.parse(read(draftKey(project)));
    return draft?.at > project.updatedAt ? draft : null;
  } catch { return null }
}
// «Recuperar cambios»: el proyecto toma la copia local y queda con cambios pendientes de guardar.
export function restoreDraft(project, draft) {
  replaceProject(project, draft.project);
  markChanged();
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
