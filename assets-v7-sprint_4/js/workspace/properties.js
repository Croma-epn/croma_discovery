/* Propiedades de la pantalla o del componente seleccionado (como v3). Se editan los textos de «Identificación» (HU15);
   tipo y elemento IFML son de solo lectura. Un valor inválido no se aplica: el modelo conserva el último válido. */
import { icon } from '../ui/icons.js';
import { $ } from '../util.js';
import { currentProject, markChanged } from '../store.js';
import { check, setFieldError } from '../ui/forms.js';
import { COMPONENTS, ifmlOf, nameTaken } from './model.js';

const SCREEN_FIELDS = { screenBusiness: 'businessName', screenCode: 'code', screenTechnical: 'technicalName' };
const COMPONENT_FIELDS = { componentText: 'text', componentName: 'name' };
const required = value => (value ? '' : 'Este campo es obligatorio.');
const RULES = {
  screenBusiness: required,
  screenTechnical: required,
  screenCode: (value, screen) => (!value ? 'El código es obligatorio.'
    : currentProject().screens.some(s => s !== screen && s.code.toLowerCase() === value.toLowerCase()) ? 'Este código ya está en uso.' : ''),
  componentText: required,
  componentName: (value, screen, component) => required(value)
    || (nameTaken(screen, value, component) ? 'Ya hay un componente con este nombre técnico en la pantalla.' : ''),
};
let shown = {}, on; // shown: { screen, component } que se están editando. on: { changed(screen) }

function fill(fields, target) {
  Object.entries(fields).forEach(([id, key]) => {
    $(id).value = target[key];
    $(`${id}Count`).textContent = target[key].length;
    setFieldError(id, '');
  });
}

// screen: pantalla seleccionada (null si no hay). found: { component, parent } si hay un componente seleccionado.
export function render(screen, found) {
  shown = { screen, component: found?.component ?? null };
  $('propertiesEmpty').classList.toggle('hidden', Boolean(screen));
  $('propertiesBody').classList.toggle('hidden', !screen);
  if (!screen) return;
  $('screenProps').classList.toggle('hidden', Boolean(found));
  $('componentProps').classList.toggle('hidden', !found);
  if (!found) return fill(SCREEN_FIELDS, screen);
  const { component, parent } = found;
  $('componentIcon').innerHTML = icon(COMPONENTS[component.kind].icon);
  $('componentKind').textContent = COMPONENTS[component.kind].label;
  $('componentIfml').textContent = ifmlOf(component, parent);
  fill(COMPONENT_FIELDS, component);
}

function onInput(id) {
  const { screen, component } = shown, raw = $(id).value, value = raw.trim();
  $(`${id}Count`).textContent = raw.length;
  if (!check(id, RULES[id](value, screen, component))) return;
  if (id in SCREEN_FIELDS) screen[SCREEN_FIELDS[id]] = value;
  else component[COMPONENT_FIELDS[id]] = value;
  markChanged();
  on.changed(screen);
}

export function initProperties(callbacks) {
  on = callbacks;
  Object.keys(RULES).forEach(id => $(id).addEventListener('input', () => onInput(id)));
}
