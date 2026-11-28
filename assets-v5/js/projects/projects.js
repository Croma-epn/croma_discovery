// Operaciones sobre los proyectos del usuario activo (sin interfaz).
import { uid } from '../util.js';
import { db, session, persist } from '../store.js';

export const NAME_MAX = 30;

export function createProject({ name, description, image }) {
  const now = Date.now();
  const project = { id: uid(), userId: session.user.id, name, description, image, createdAt: now, updatedAt: now, screens: [] };
  db.projects.push(project);
  persist();
  return project;
}

export function updateProject(project, fields) {
  Object.assign(project, fields, { updatedAt: Date.now() });
  persist();
}
