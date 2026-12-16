/* Código generado (HU22), vista previa (HU26) y descarga (HU24), en un modal sobre el lienzo.
   Un archivo a la vez, como «Vista» o como «Código», nunca los dos juntos (discovery/sprint-4/sintesis.md, insight 8).
   El código es de solo lectura: para cambiarlo se cambia el modelo y se vuelve a generar. */
import { $, focusLater } from '../util.js';
import { session, currentProject } from '../store.js';
import { registerModal, showModal, hideModal, showToast } from '../ui/feedback.js';
import { mountSelect } from '../ui/menus.js';
import { generateProject, folderName } from './codegen.js';
import { zip } from '../zip.js';

let files = [];

function showFile(name) {
  const { html } = files.find(f => f.name === name);
  $('codePreview').srcdoc = html;
  $('codeSource').firstElementChild.textContent = html;
}
// Elegir un archivo: desde el desplegable o desde un enlace del index.html en la vista.
function pickFile(name) {
  mountSelect($('codeFileHost'), { id: 'codeFile', options: files.map(f => ({ value: f.name, label: f.label })), value: name, onSelect: showFile });
  showFile(name);
}
function showSource(source) {
  $('codeShowPreview').setAttribute('aria-pressed', String(!source));
  $('codeShowSource').setAttribute('aria-pressed', String(source));
  $('codePreview').classList.toggle('hidden', source);
  $('codeSource').classList.toggle('hidden', !source);
}

// Empieza por la pantalla seleccionada en el lienzo; si no hay, por la primera.
function openCode() {
  const project = currentProject();
  files = generateProject(project);
  $('codeTitle').textContent = project.name;
  showSource(false);
  pickFile((files.find(f => f.screenId === session.screenId) ?? files[1]).name);
  showModal($('codeBackdrop'));
  focusLater('codeFile');
}
const closeCode = () => hideModal($('codeBackdrop'));

function download() {
  const folder = folderName(currentProject());
  const link = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(zip(files.map(f => ({ name: `${folder}/${f.name}`, text: f.html })))), download: `${folder}.zip`,
  });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href));
  showToast(`Se descargó «${folder}.zip».`);
}

export function initCodeView() {
  $('generateButton').addEventListener('click', openCode);
  $('closeCode').addEventListener('click', closeCode);
  registerModal($('codeBackdrop'), closeCode);
  $('codeShowPreview').addEventListener('click', () => showSource(false));
  $('codeShowSource').addEventListener('click', () => showSource(true));
  $('downloadCode').addEventListener('click', download);
  // La vista no ejecuta scripts (sandbox): los enlaces del index.html cambian el archivo mostrado en vez de navegar.
  $('codePreview').addEventListener('load', () => $('codePreview').contentDocument?.addEventListener('click', e => {
    const href = e.target.closest('a[href]')?.getAttribute('href');
    if (!href) return;
    e.preventDefault();
    if (files.some(f => f.name === href)) pickFile(href);
  }));
}
