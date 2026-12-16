// Propiedades (solo lectura): muestran los datos de la pantalla o del componente seleccionado. No se editan.
import { icon } from '../ui/icons.js';
import { $ } from '../util.js';
import { sizeOf, COMPONENTS, ifmlOf } from './model.js';

const set = (id, text) => { $(id).textContent = text };

// screen: pantalla seleccionada (null si no hay). found: { component, parent } si hay un componente seleccionado.
export function render(screen, found) {
  $('propertiesEmpty').classList.toggle('hidden', Boolean(screen));
  $('propertiesBody').classList.toggle('hidden', !screen);
  if (!screen) return;
  $('screenProps').classList.toggle('hidden', Boolean(found));
  $('componentProps').classList.toggle('hidden', !found);
  if (found) {
    const { component, parent } = found;
    $('componentIcon').innerHTML = icon(COMPONENTS[component.kind].icon);
    set('componentKind', COMPONENTS[component.kind].label);
    set('componentIfml', ifmlOf(component, parent));
    set('componentText', component.text);
    set('componentName', component.name);
    return;
  }
  set('screenBusiness', screen.businessName);
  set('screenCode', screen.code);
  set('screenTechnical', screen.technicalName);
  set('screenWidth', `${sizeOf(screen).w} px`);
}
