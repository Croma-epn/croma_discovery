// Marco de la app: qué página se ve, barra superior (título) y menú de cuenta.
import { $, initials } from './util.js';
import { currentProject, discardChanges } from './store.js';
import { closeMenus, toggleMenu } from './ui/menus.js';
import { confirmDialog } from './ui/feedback.js';

const AUTH_PAGES = ['login', 'register'];
const APP_PAGES = ['portfolio', 'createProject', 'workspace'];
const page = name => $(`${name}Page`);

export function showAuthPage(name) {
  $('appShell').classList.add('hidden');
  AUTH_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  closeMenus();
}

// title: texto de la barra superior.
export function showAppPage(name, { title }) {
  AUTH_PAGES.forEach(p => page(p).classList.add('hidden'));
  $('appShell').classList.remove('hidden');
  APP_PAGES.forEach(p => page(p).classList.toggle('hidden', p !== name));
  $('breadcrumbCurrent').textContent = title;
  closeMenus();
}

export function renderAccount(user) {
  $('accountAvatar').textContent = $('menuAvatar').textContent = initials(user.name);
  $('accountName').textContent = user.name;
  $('accountEmail').textContent = user.email;
}

// Los cambios del lienzo no se guardan: al salir del proyecto vuelve a como estaba al abrirlo.
const leaveProject = callback => () => { discardChanges(currentProject()); callback() };

export function initShell({ onHome, onLogout }) {
  $('brandHome').addEventListener('click', leaveProject(onHome));
  $('userMenuBtn').addEventListener('click', () => toggleMenu($('userMenuBtn')));
  $('logoutButton').addEventListener('click', async () => {
    closeMenus();
    const confirmed = await confirmDialog({ title: '¿Cerrar sesión?', message: 'Tus proyectos se mantienen guardados.', confirm: 'Cerrar sesión', cancel: 'Seguir aquí' });
    if (confirmed) leaveProject(onLogout)();
  });
}
