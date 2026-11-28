/* Paneles laterales del lienzo: Herramientas (izquierda) y Propiedades (derecha), que se pueden ocultar y mostrar. */
import { $ } from '../util.js';

const body = () => $('workspaceBody');
export function collapsePalette(collapsed = true) {
  body().classList.toggle('palette-collapsed', collapsed);
  $('collapsePalette').setAttribute('aria-expanded', String(!collapsed));
}
export function collapseProperties(collapsed = true) {
  body().classList.toggle('properties-collapsed', collapsed);
  $('collapseProperties').setAttribute('aria-expanded', String(!collapsed));
}
// Cada proyecto abre con los dos paneles visibles (HU10 CA1).
export function resetPanels() {
  collapsePalette(false);
  collapseProperties(false);
}

export function initPanels() {
  $('collapsePalette').addEventListener('click', () => collapsePalette());
  $('expandPalette').addEventListener('click', () => collapsePalette(false));
  ['collapseProperties', 'closePropertiesPanel'].forEach(id => $(id).addEventListener('click', () => collapseProperties()));
  $('expandProperties').addEventListener('click', () => collapseProperties(false));
}
