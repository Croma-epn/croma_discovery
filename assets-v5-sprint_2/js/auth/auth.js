// Iniciar sesión y crear cuenta (simulado: el prototipo no tiene servidor).
import { $, uid, token } from '../util.js';
import { db, persist, findUser } from '../store.js';
import { check, emailError, setFieldError, setMessage, validateLive } from '../ui/forms.js';
import { showToast } from '../ui/feedback.js';
import { showAuthPage } from '../shell.js';

const PASSWORD_MIN = Number(token('dominio-contrasena-min'));
const passwordError = v => v.length < PASSWORD_MIN ? `Usa al menos ${PASSWORD_MIN} caracteres.` : '';
const matchError = (v, password) => !v || v !== password ? 'Las contraseñas deben coincidir.' : '';

// Reglas por id de campo: se usan al escribir y al enviar.
const RULES = {
  loginEmail: emailError,
  loginPassword: v => v ? '' : 'Ingresa tu contraseña.',
  registerName: v => v.trim() ? '' : 'Escribe tu nombre completo.',
  registerEmail: emailError, // el correo repetido solo se revisa al enviar
  registerPassword: passwordError,
  registerConfirm: v => matchError(v, $('registerPassword').value),
};
// extra: error adicional que solo se conoce al enviar.
const valid = (id, extra = '') => check(id, RULES[id]($(id).value) || extra);
const allValid = checks => checks.every(Boolean);
const FORMS = ['login', 'register'];

export function showAuth(page) {
  showAuthPage(page);
  FORMS.forEach(form => setMessage(`${form}Message`, ''));
  Object.keys(RULES).forEach(id => setFieldError(id, ''));
}

function showLogin(email) {
  showAuth('login');
  $('loginEmail').value = email;
  $('loginPassword').value = '';
}

export function initAuth({ onLogin }) {
  Object.entries(RULES).forEach(([id, rule]) => validateLive(id, rule));
  // Al cambiar la contraseña se revisa otra vez la confirmación, si ya se escribió.
  $('registerPassword').addEventListener('input', () => { if ($('registerConfirm').value) valid('registerConfirm') });
  // El aviso general de cada formulario se borra en cuanto el usuario vuelve a escribir.
  FORMS.forEach(form => $(`${form}Form`).addEventListener('input', () => setMessage(`${form}Message`, '')));

  $('goRegister').addEventListener('click', () => showAuth('register'));
  $('goLogin').addEventListener('click', () => showAuth('login'));

  $('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    setMessage('loginMessage', '');
    if (!allValid([valid('loginEmail'), valid('loginPassword')])) return;
    const user = findUser($('loginEmail').value.trim().toLowerCase());
    if (user?.password !== $('loginPassword').value) return setMessage('loginMessage', 'No encontramos una cuenta con esos datos. Revisa tus credenciales o crea una cuenta.');
    onLogin(user);
  });

  $('registerForm').addEventListener('submit', e => {
    e.preventDefault();
    setMessage('registerMessage', '');
    const email = $('registerEmail').value.trim().toLowerCase();
    const taken = findUser(email) ? 'Este correo ya tiene una cuenta.' : '';
    if (!allValid([valid('registerName'), valid('registerEmail', taken), valid('registerPassword'), valid('registerConfirm')])) return;
    db.users.push({ id: uid(), name: $('registerName').value.trim(), email, password: $('registerPassword').value, providers: ['password'] });
    persist();
    showLogin(email);
    showToast('Cuenta creada correctamente.');
  });
}
