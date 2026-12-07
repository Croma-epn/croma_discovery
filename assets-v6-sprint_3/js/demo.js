/* Solo para la prueba de usabilidad (Sprint 3, HU07). Quitar después: este archivo y su llamada en main.js.
   La prueba es virtual: el participante abre el link desde su equipo, así que la cuenta y los proyectos vienen en el prototipo.
   Un proyecto por flujo: «Sistema de Tutorías» guarda bien; en «Biblioteca» falla el servidor (failsOnSave) y en «Cafetería»
   vence la sesión (expiresSessionOnSave). En ambos, el guardado tras «Recuperar cambios» funciona y el siguiente vuelve a fallar.
   En «Gimnasio» fallan el servidor y también la copia en el navegador (noBrowserBackup): un intento falla y el siguiente guarda.
   Cada proyecto se crea una sola vez por navegador; lo que el participante haya hecho no se toca. */
import { $, uid } from './util.js';
import { db, persist, findUser } from './store.js';

const EMAIL = 'test@croma.com', PASSWORD = '123456';
const field = (name, text) => ({ id: uid(), kind: 'textbox', name, text });
const button = (name, text) => ({ id: uid(), kind: 'button', name, text });
const content = (name, text) => ({ id: uid(), kind: 'label', name, text });
const screen = (n, technicalName, businessName, x, y, components = []) => ({ id: uid(), code: `VC-0${n}`, technicalName, businessName, x, y, components });
const form = (name, text, parts) => ({ id: uid(), kind: 'form', name, text, entityId: null, parts });

const PROJECTS = [
  // Pantallas incompletas a propósito: las tareas del bloque A de la prueba las completan con 1 o 2 elementos.
  { name: 'Sistema de Tutorías', description: 'App para agendar tutorías entre estudiantes y docentes', screens: () => [
    screen(1, 'Login', 'Inicio de sesión', 60, 60, [form('frmLogin', 'Formulario de inicio de sesión', [field('txtCorreo', 'Correo')])]),
    screen(2, 'Registro', 'Registro', 400, 60, [form('frmRegistro', 'Formulario de registro', [field('txtNombre', 'Nombre'), field('txtCorreo', 'Correo'), field('txtClave', 'Clave')])]),
    screen(3, 'Tutorias', 'Tutorías', 740, 60, [content('cntTitulo', 'Mis tutorías')]),
    screen(4, 'DetalleTutoria', 'Detalle de tutoría', 1080, 60)] },
  { name: 'Biblioteca', description: 'App para reservar libros de la biblioteca de la facultad', failsOnSave: true, screens: () => [
    screen(1, 'Catalogo', 'Catálogo', 60, 60),
    screen(2, 'Reserva', 'Reserva', 400, 60, [form('frmReserva', 'Formulario de reserva', [field('txtLibro', 'Libro'), field('txtFecha', 'Fecha'), button('btnReservar', 'Reservar')])])] },
  { name: 'Cafetería', description: 'App para pedir el almuerzo en la cafetería de la facultad', expiresSessionOnSave: true, screens: () => [
    screen(1, 'Menu', 'Menú del día', 60, 60),
    screen(2, 'Pedido', 'Pedido', 400, 60, [form('frmPedido', 'Formulario de pedido', [field('txtPlato', 'Plato'), button('btnPedir', 'Pedir')])])] },
  { name: 'Gimnasio', description: 'App para reservar turnos en el gimnasio de la facultad', noBrowserBackup: true, screens: () => [
    screen(1, 'Turnos', 'Turnos disponibles', 60, 60),
    screen(2, 'Reserva', 'Reserva de turno', 400, 60, [form('frmTurno', 'Formulario de reserva', [field('txtHora', 'Hora'), button('btnReservar', 'Reservar')])])] },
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
