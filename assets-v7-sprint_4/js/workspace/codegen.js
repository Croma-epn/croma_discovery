/* Generación de código (HU22) sin interfaz, según discovery/sprint-4/mapeo-ifml-html.md:
   - un HTML por pantalla, llamado por su código (VC-01 → vc-01.html), y un index.html con un enlace a cada una (HU24);
   - cada elemento del modelo produce un solo elemento HTML, con su nombre técnico como id: lo modelado y nada más;
   - el estilo es solo un enlace a Bootstrap, sin clases, para cambiar de biblioteca tocando la cabecera (HU25). */
import { esc } from '../util.js';

const BOOTSTRAP = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css';
const indent = text => text.replace(/^/gm, '  ');

const ELEMENTS = {
  paragraph: c => `<p id="${esc(c.name)}">${esc(c.text)}</p>`,
  form: c => `<form id="${esc(c.name)}" aria-label="${esc(c.text)}">\n${indent(c.parts.map(element).join('\n'))}\n</form>`,
  textbox: c => `<label for="${esc(c.name)}">${esc(c.text)}</label>\n<input type="text" id="${esc(c.name)}" name="${esc(c.name)}">`,
};
const element = c => ELEMENTS[c.kind](c);

const page = (title, body) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="stylesheet" href="${BOOTSTRAP}">
</head>
<body>
<main>${body ? `\n${indent(body)}\n` : ''}</main>
</body>
</html>
`;

const fileName = screen => `${screen.code.toLowerCase()}.html`;
const catalog = project => page(project.name, `<h1>${esc(project.name)}</h1>\n<ul>\n${
  project.screens.map(s => `  <li><a href="${fileName(s)}">${esc(s.businessName)}</a></li>`).join('\n')}\n</ul>`);

// [{ name, label, html, screenId? }]: primero el index.html y después una entrada por pantalla, en el orden del proyecto.
export const generateProject = project => [
  { name: 'index.html', label: 'Inicio (index.html)', html: catalog(project) },
  ...project.screens.map(s => ({ name: fileName(s), label: `${s.code} · ${s.businessName}`, screenId: s.id,
    html: page(s.businessName, (s.components ?? []).map(element).join('\n')) })),
];

// Nombre de la carpeta y del .zip: el del proyecto sin tildes ni espacios («Sistema de Tutorías» → sistema-de-tutorias).
export const folderName = project => project.name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'proyecto';
