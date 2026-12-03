// Datos del prototipo (usuarios y proyectos) en localStorage, y la sesión en memoria.
const PREFIX = 'croma-';
const read = key => { try { return localStorage.getItem(PREFIX + key) } catch { return null } };
// Devuelve false si no se pudo guardar (almacenamiento lleno o bloqueado).
const write = (key, value) => { try { localStorage.setItem(PREFIX + key, value); return true } catch { return false } };

const emptyDb = () => ({ users: [], projects: [] });
export const db = (() => { try { return JSON.parse(read('data')) || emptyDb() } catch { return emptyDb() } })();
export const session = { user: null, projectId: null, screenId: null };

// Escribe todo en localStorage. Devuelve false si no se pudo.
export const persist = () => write('data', JSON.stringify(db));

/* Los cambios del lienzo no se guardan (HU07 no está en este sprint): se hacen en memoria y, al salir del proyecto,
   vuelve a como estaba al abrirlo. */
let snapshot = null;
export function beginEditing(project) { snapshot = JSON.stringify(project) }
export function discardChanges(project) {
  const index = project ? db.projects.indexOf(project) : -1;
  if (index >= 0 && snapshot) db.projects[index] = JSON.parse(snapshot);
  snapshot = null;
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
