// Íconos de Lucide 1.72.0: la misma biblioteca y versión que usa el front con lucide-react. Se cargan del CDN uno por uno,
// porque el módulo principal de Lucide importa sus ~1700 íconos y el navegador los descargaría todos.
const CDN = 'https://unpkg.com/lucide@1.72.0/dist/esm';
const NAMES = ['arrow-down-wide-narrow', 'arrow-right', 'briefcase', 'check', 'circle-exclamation-point', 'chevron-down', 'chevron-left', 'chevron-right', 'clipboard-list', 'code', 'copy', 'download',
  'ellipsis-vertical', 'eye', 'eye-off', 'folder', 'grid-2x2', 'grip-vertical', 'hash', 'image', 'info', 'layers', 'layout-grid', 'list', 'loader-circle', 'lock', 'log-out', 'maximize', 'minus',
  'mail', 'move-horizontal', 'pencil', 'pilcrow', 'plus', 'rectangle-horizontal', 'save', 'search', 'sliders-horizontal', 'smartphone', 'square-chevron-down', 'text-align-start',
  'text-cursor-input', 'trash', 'type', 'user', 'wrench', 'x', 'zoom-in', 'zoom-out'];

const { default: createElement } = await import(`${CDN}/createElement.mjs`);
const NODES = Object.fromEntries(await Promise.all(NAMES.map(async name => [name, (await import(`${CDN}/icons/${name}.mjs`)).default])));
const svg = (name, className) => createElement(NODES[name], { class: className, 'aria-hidden': 'true' });

/* HTML de un ícono, para plantillas de texto: icon('search') o icon('chevron-right', 'ic row-arrow'). */
export const icon = (name, className = 'ic') => svg(name, className).outerHTML;
/* Cambia cada <i class="ic" data-lucide="nombre"> del HTML fijo por su SVG. */
export const renderIcons = root => root.querySelectorAll('i[data-lucide]').forEach(el => el.replaceWith(svg(el.dataset.lucide, el.className)));
