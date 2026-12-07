/* Solo para la prueba de usabilidad (Sprint 3, HU07). Quitar después: este archivo y su llamada en main.js.
   La prueba es virtual: el participante abre el link desde su equipo, así que la cuenta y los proyectos vienen en el prototipo.
   Un proyecto por flujo: «Sistema de Tutorías» guarda bien; «Biblioteca» siempre falla al guardar (failsOnSave),
   para probar el error sin que el usuario crea que guardar falla en todos.
   Cada proyecto se crea una sola vez por navegador; lo que el participante haya hecho no se toca. */
import { $, uid } from './util.js';
import { db, persist, findUser } from './store.js';

const EMAIL = 'test@croma.com', PASSWORD = '123456';
const field = (name, text) => ({ id: uid(), kind: 'textbox', name, text });
const button = (name, text) => ({ id: uid(), kind: 'button', name, text });
const screen = (n, technicalName, businessName, x, y, components = []) => ({ id: uid(), code: `VC-0${n}`, technicalName, businessName, x, y, components });
const form = (name, text, parts) => ({ id: uid(), kind: 'form', name, text, entityId: null, parts });

const PROJECTS = [
  { name: 'Sistema de Tutorías', description: 'App para agendar tutorías entre estudiantes y docentes', screens: () => [
    screen(1, 'Login', 'Inicio de sesión', 60, 60, [form('frmLogin', 'Formulario de inicio de sesión', [field('txtCorreo', 'Correo'), field('txtClave', 'Clave'), button('btnIngresar', 'Ingresar')])]),
    screen(2, 'Tutorias', 'Tutorías', 400, 60),
    screen(3, 'DetalleTutoria', 'Detalle de tutoría', 740, 60)] },
  { name: 'Biblioteca', description: 'App para reservar libros de la biblioteca de la facultad', failsOnSave: true, screens: () => [
    screen(1, 'Catalogo', 'Catálogo', 60, 60),
    screen(2, 'Reserva', 'Reserva', 400, 60, [form('frmReserva', 'Formulario de reserva', [field('txtLibro', 'Libro'), field('txtFecha', 'Fecha'), button('btnReservar', 'Reservar')])])] },
];

// El login ya trae las credenciales de prueba: el participante solo pulsa «Iniciar sesión».
export function seedDemo() {
  $('loginEmail').value = EMAIL;
  $('loginPassword').value = PASSWORD;
  let user = findUser(EMAIL);
  if (!user) db.users.push(user = { id: uid(), name: 'Usuario de prueba', email: EMAIL, password: PASSWORD, providers: ['password'] });
  const now = Date.now();
  PROJECTS.filter(p => !db.projects.some(q => q.userId === user.id && q.name === p.name))
    .forEach(({ screens, ...p }) => db.projects.push({ ...p, id: uid(), userId: user.id, image: '', createdAt: now, updatedAt: now, screens: screens() }));
  persist();
}
