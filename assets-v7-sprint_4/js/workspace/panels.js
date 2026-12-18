/* Paneles laterales del lienzo (como v3): «Herramientas» (izquierda) y «Propiedades» (derecha) se ocultan con su botón
   y vuelven con su lengüeta. Tablet (≤ quiebre-tablet): Propiedades flota sobre el lienzo. Celular: Herramientas también. */
import { $, token } from '../util.js';

const body = () => $('workspaceBody');
const isTablet = () => matchMedia(`(max-width:${token('quiebre-tablet')})`).matches;
const isPhone = () => matchMedia(`(max-width:${token('quiebre-celular')})`).matches;

function collapsePalette(collapsed = true) {
  body().classList.toggle('palette-collapsed', collapsed);
  $('collapsePalette').setAttribute('aria-expanded', String(!collapsed));
}
function collapseProperties(collapsed = true) {
  body().classList.toggle('properties-collapsed', collapsed);
  $('collapseProperties').setAttribute('aria-expanded', String(!collapsed));
}
// En pantallas pequeñas, tocar el fondo del lienzo cierra los paneles que flotan sobre él.
export function collapseFloatingPanels() {
  if (isPhone()) collapsePalette();
  if (isTablet()) collapseProperties();
}
// Al abrir un proyecto: en celular los paneles empiezan ocultos y en tablet también Propiedades, para dejar libre el lienzo.
export function resetPanels() {
  collapsePalette(isPhone());
  collapseProperties(isTablet());
}

export function initPanels() {
  $('collapsePalette').addEventListener('click', () => collapsePalette());
  $('expandPalette').addEventListener('click', () => { if (isPhone()) collapseProperties(); collapsePalette(false) });
  ['collapseProperties', 'closePropertiesPanel'].forEach(id => $(id).addEventListener('click', () => collapseProperties()));
  $('expandProperties').addEventListener('click', () => { if (isPhone()) collapsePalette(); collapseProperties(false) });
}
