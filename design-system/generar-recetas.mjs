// Genera design-system/RECETAS.md: cada regla del CSS del prototipo traducida a clases de Tailwind v4 (con el puente tailwind.css).
// Uso: npm run recetas. Lee la carpeta CSS del prototipo desde la ruta de tokens.css en package.json.
import fs from 'fs';
import path from 'path';

const cssDir = path.dirname(JSON.parse(fs.readFileSync('package.json', 'utf8')).exports['./tokens.css']);
const FILES = [['base', 'Base: tipografía, íconos, botones y campos'], ['components', 'Componentes: selector, menú, modal y aviso'],
  ['auth', 'Acceso'], ['portfolio', 'Barra superior, Mis proyectos y crear/editar proyecto'], ['workspace', 'Espacio de trabajo y lienzo']];
const tokens = fs.readFileSync(path.join(cssDir, 'tokens.css'), 'utf8');
const bridge = fs.readFileSync('design-system/tailwind.css', 'utf8');
// Tokens que el puente expone por familia (sin el prefijo --croma-)
const exposed = ns => new Set([...bridge.matchAll(new RegExp(`--${ns}-([a-z0-9-]+): var\\(--croma-([a-z0-9-]+)\\)`, 'g'))].map(m => m[2]));
const COLOR = exposed('color'), SPACING = exposed('spacing'), RADIUS = exposed('radius'), SHADOW = exposed('shadow');
const BP = Object.fromEntries([...tokens.matchAll(/--croma-quiebre-([a-z-]+):\s*([\d.]+rem)/g)].map(m => [m[2], m[1]]));

const tok = v => v.match(/^var\(--croma-([a-z0-9-]+)\)$/)?.[1];
const neg = v => v.match(/^calc\(-1 \* var\(--croma-([a-z0-9-]+)\)\)$/)?.[1];
const arb = (prop, val) => `[${prop}:${val.trim().replace(/\s*,\s*/g, ',').replace(/\s+/g, '_')}]`;
const color = (prefix, v) => { const t = tok(v); if (t?.startsWith('color-') && COLOR.has(t)) return `${prefix}-${t.slice(6)}`; if (v === 'transparent') return `${prefix}-transparent`; if (v === 'currentColor') return `${prefix}-current`; };
const space = (u, v) => {  // p, px, mt… con tokens de espacio o tamaño
  if (v === '0') return `${u}-0`; if (v === 'auto') return `${u}-auto`;
  const t = tok(v), n = neg(v);
  if (t) return SPACING.has(t) ? `${u}-${t}` : `${u}-(--croma-${t})`;
  if (n) return SPACING.has(n) ? `-${u}-${n}` : `-${u}-(--croma-${n})`;
};
const box = (base, v) => {  // shorthand de 1 a 4 valores: padding, margin
  const p = v.split(/\s+(?![^(]*\))/), s = (u, x) => space(u, x);
  const r = p.length === 1 ? [s(base, p[0])] : p.length === 2 ? [s(base + 'y', p[0]), s(base + 'x', p[1])]
    : p.length === 3 ? [s(base + 't', p[0]), s(base + 'x', p[1]), s(base + 'b', p[2])] : [s(base + 't', p[0]), s(base + 'r', p[1]), s(base + 'b', p[2]), s(base + 'l', p[3])];
  return r.every(Boolean) ? r.join(' ') : null;
};
const SIMPLE = {
  'display:flex': 'flex', 'display:inline-flex': 'inline-flex', 'display:grid': 'grid', 'display:block': 'block', 'display:inline-block': 'inline-block', 'display:none': 'hidden', 'display:contents': 'contents',
  'flex-direction:column': 'flex-col', 'flex-wrap:wrap': 'flex-wrap', 'flex:none': 'flex-none', 'flex:1': 'flex-1', 'flex:0 1 auto': 'flex-initial', 'flex:1 1 0': 'flex-1',
  'align-items:center': 'items-center', 'align-items:flex-start': 'items-start', 'align-items:flex-end': 'items-end', 'align-items:stretch': 'items-stretch', 'align-items:baseline': 'items-baseline',
  'justify-content:center': 'justify-center', 'justify-content:space-between': 'justify-between', 'justify-content:flex-start': 'justify-start', 'justify-content:flex-end': 'justify-end',
  'place-items:center': 'place-items-center', 'text-align:center': 'text-center', 'text-align:left': 'text-left', 'text-transform:uppercase': 'uppercase',
  'white-space:nowrap': 'whitespace-nowrap', 'text-overflow:ellipsis': 'text-ellipsis', 'overflow:hidden': 'overflow-hidden', 'overflow:auto': 'overflow-auto', 'overflow:visible': 'overflow-visible',
  'overflow-wrap:anywhere': 'wrap-anywhere', 'cursor:pointer': 'cursor-pointer', 'cursor:not-allowed': 'cursor-not-allowed', 'cursor:default': 'cursor-default', 'cursor:grab': 'cursor-grab',
  'pointer-events:none': 'pointer-events-none', 'pointer-events:auto': 'pointer-events-auto', 'position:absolute': 'absolute', 'position:relative': 'relative', 'position:fixed': 'fixed', 'position:sticky': 'sticky',
  'inset:0': 'inset-0', 'top:0': 'top-0', 'right:0': 'right-0', 'bottom:0': 'bottom-0', 'left:0': 'left-0', 'min-width:0': 'min-w-0', 'min-height:0': 'min-h-0',
  'width:100%': 'w-full', 'height:100%': 'h-full', 'width:auto': 'w-auto', 'height:auto': 'h-auto', 'max-width:100%': 'max-w-full', 'margin:0': 'm-0', 'padding:0': 'p-0', 'border:0': 'border-0',
  'background:none': 'bg-transparent', 'background:transparent': 'bg-transparent', 'resize:vertical': 'resize-y', 'resize:none': 'resize-none', 'vertical-align:middle': 'align-middle',
  'object-fit:cover': 'object-cover', 'object-fit:contain': 'object-contain', 'visibility:hidden': 'invisible', 'visibility:visible': 'visible', 'opacity:0': 'opacity-0', 'opacity:1': 'opacity-100',
  'border-radius:50%': 'rounded-full', 'font-family:inherit': 'font-[inherit]', 'color:inherit': 'text-inherit', 'fill:none': 'fill-none', 'stroke:currentColor': 'stroke-current',
  'list-style:none': 'list-none', 'user-select:none': 'select-none', 'transform:none': 'transform-none', 'outline:none': 'outline-none', 'box-shadow:none': 'shadow-none', 'animation:none': 'animate-none',
  'font-style:normal': 'not-italic', 'text-decoration:none': 'no-underline', 'border-collapse:collapse': 'border-collapse', 'touch-action:none': 'touch-none',
};
function decl(prop, val) {
  const v = val.trim(), simple = SIMPLE[`${prop}:${v}`];
  if (simple) return simple;
  if (prop.startsWith('--')) return arb(prop, v);
  const t = tok(v);
  switch (prop) {
    case 'padding': return box('p', v) ?? arb(prop, v);
    case 'margin': return box('m', v) ?? arb(prop, v);
    case 'padding-top': case 'padding-right': case 'padding-bottom': case 'padding-left': case 'padding-inline': case 'padding-block':
    case 'margin-top': case 'margin-right': case 'margin-bottom': case 'margin-left': case 'margin-inline': case 'margin-block': {
      const u = { top: 't', right: 'r', bottom: 'b', left: 'l', inline: 'x', block: 'y' }[prop.split('-')[1]];
      return space(prop[0] + u, v) ?? arb(prop, v);
    }
    case 'gap': { const p = v.split(/\s+/); return (p.length === 1 ? space('gap', v) : [space('gap-y', p[0]), space('gap-x', p[1])].every(Boolean) && `${space('gap-y', p[0])} ${space('gap-x', p[1])}`) || arb(prop, v); }
    case 'row-gap': return space('gap-y', v) ?? arb(prop, v);
    case 'column-gap': return space('gap-x', v) ?? arb(prop, v);
    case 'width': case 'height': case 'min-width': case 'max-width': case 'min-height': case 'max-height': case 'top': case 'right': case 'bottom': case 'left': {
      const u = { width: 'w', height: 'h', 'min-width': 'min-w', 'max-width': 'max-w', 'min-height': 'min-h', 'max-height': 'max-h', top: 'top', right: 'right', bottom: 'bottom', left: 'left' }[prop];
      return space(u, v) ?? arb(prop, v);
    }
    case 'color': return color('text', v) ?? arb(prop, v);
    case 'background': case 'background-color': return color('bg', v) ?? arb(prop, v);
    case 'border-color': return color('border', v) ?? arb(prop, v);
    case 'fill': return color('fill', v) ?? arb(prop, v);
    case 'stroke': return color('stroke', v) ?? arb(prop, v);
    case 'outline-color': return color('outline', v) ?? arb(prop, v);
    case 'border': case 'border-top': case 'border-right': case 'border-bottom': case 'border-left': {
      const side = { border: '', 'border-top': '-t', 'border-right': '-r', 'border-bottom': '-b', 'border-left': '-l' }[prop];
      const m = v.match(/^var\(--croma-borde\) (solid|dashed) (.+)$/); const c = m && color(`border${side}`, m[2]);
      return c ? `border${side}${m[1] === 'dashed' ? ' border-dashed' : ''} ${c}` : (v === '0' ? `border${side}-0` : arb(prop, v));
    }
    case 'border-radius': { const r = t?.startsWith('radio-') && RADIUS.has(t) && `rounded-${t.slice(6)}`; return r || arb(prop, v); }
    case 'box-shadow': return (t?.startsWith('sombra-') && SHADOW.has(t) && `shadow-${t.slice(7)}`) || (t ? `shadow-(--croma-${t})` : arb(prop, v));
    case 'font': return t?.startsWith('estilo-') ? t : arb(prop, v);
    case 'font-weight': return t?.startsWith('peso-') ? `font-${t.slice(5)}` : arb(prop, v);
    case 'font-size': return t ? `text-(length:--croma-${t})` : arb(prop, v);
    case 'line-height': return t?.startsWith('interlineado-') ? `leading-${t.slice(13)}` : arb(prop, v);
    case 'letter-spacing': return t?.startsWith('interletrado-') ? `tracking-${t.slice(13)}` : arb(prop, v);
    case 'z-index': return t ? `z-(--croma-${t})` : /^\d+$/.test(v) ? `z-${v}` : arb(prop, v);
    case 'opacity': return t ? `opacity-(--croma-${t})` : arb(prop, v);
    default: return arb(prop, v);
  }
}
// Variantes de estado: se quitan del selector y pasan a prefijo
const STATES = [[/:hover:not\(:disabled\)/g, 'enabled:hover:'], [/:not\(:disabled\)/g, 'enabled:'], [/:hover/g, 'hover:'], [/:focus-visible/g, 'focus-visible:'], [/:focus-within/g, 'focus-within:'],
  [/:focus/g, 'focus:'], [/:active/g, 'active:'], [/:disabled/g, 'disabled:'], [/\[aria-expanded="true"\]/g, 'aria-expanded:'], [/\[aria-pressed="true"\]/g, 'aria-pressed:'],
  [/\[aria-checked="true"\]/g, 'aria-checked:'], [/::placeholder/g, 'placeholder:'], [/::before/g, 'before:'], [/::after/g, 'after:'], [/:empty/g, 'empty:'], [/\.invalid\b/g, 'aria-invalid:'],
  [/:first-child/g, 'first:'], [/:last-child/g, 'last:']];
function split(sel) {
  const parts = sel.trim().split(/\s+(?![^(]*\))/), last = parts.length - 1; let pre = '';
  const clean = parts.map((p, i) => { let q = p; for (const [re, v] of STATES) if (re.test(q)) { q = q.replace(re, ''); pre += i === last ? v : 'group-' + v; re.lastIndex = 0; } return q; });
  return { key: clean.join(' ').replace(/\s+/g, ' ').trim(), pre, group: parts.length > 1 && pre.includes('group-') ? clean[0] : null };
}
const media = q => {
  if (/pointer:\s*coarse/.test(q)) return 'pointer-coarse:'; if (/prefers-reduced-motion/.test(q)) return 'motion-reduce:';
  const max = q.match(/max-width:\s*([\d.]+rem)/)?.[1], min = q.match(/min-width:\s*([\d.]+rem)/)?.[1];
  return (min ? `min-[${min}]:` : '') + (max ? (BP[max] ? `max-${BP[max]}:` : `max-[${max}]:`) : '');
};
// Lee las reglas en orden, con la sección (comentario de una línea antes de las reglas) y su @media
function rules(css) {
  const out = []; let section = '', i = 0;
  const title = c => { if (!c.includes('\n') && c.length < 90) section = c.replace(/\s*\(.*$/, ''); };
  const comments = (sel, prefix) => sel.replace(/\/\*([\s\S]*?)\*\//g, (_, c) => { if (!prefix) title(c.trim()); return ''; });
  const walk = (src, prefix) => {
    const re = /\/\*([\s\S]*?)\*\/|@(media|keyframes)([^{]*)\{|([^{}]+)\{([^{}]*)\}|\}/g; let m;
    while ((m = re.exec(src))) {
      if (m[1] !== undefined) { if (!prefix) title(m[1].trim()); continue; }
      if (m[2]) { let depth = 1, j = re.lastIndex; while (depth && j < src.length) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; }
        if (m[2] === 'media') walk(src.slice(re.lastIndex, j - 1), media(m[3])); re.lastIndex = j; continue; }
      if (m[4]) for (const sel of comments(m[4], prefix).split(/,(?![^(]*\))/)) {
        const s = sel.trim(); if (!s || /^(\*|html|body|:root)/.test(s) || /^(button|input|textarea|a|img|svg|h[1-6]|p|ul|ol)\b/.test(s)) continue;
        const { key, pre, group } = split(s);
        const classes = m[5].split(';').map(d => d.trim()).filter(Boolean).map(d => { const k = d.indexOf(':'); return decl(d.slice(0, k).trim(), d.slice(k + 1).replace(/\s*!important/, '')); })
          .flatMap(c => c.split(' ')).map(c => prefix + pre + c);
        out.push({ section, key, classes, group, n: i++ });
      }
    }
  };
  walk(css, '');
  return out;
}
let md = `# Recetas de componentes: prototipo → front (Tailwind v4)

Generado con \`npm run recetas\` desde \`${cssDir}/\`: no editar a mano. Cada fila es un elemento del prototipo y las clases
que el front debe poner en el elemento equivalente. Requiere \`croma-tokens/tokens.css\` y \`croma-tokens/tailwind.css\`.

**Cómo leerla**
- Las clases van todas en el mismo elemento. Las que empiezan con \`hover:\`, \`aria-expanded:\`, \`max-tablet:\`… son estados o tamaños de pantalla.
- \`group-hover:\` y similares: el estado es del contenedor, que debe llevar la clase \`group\` (se indica en la fila).
- \`[propiedad:valor]\`: no hay clase directa; se usa tal cual (Tailwind lo acepta y sigue leyendo los tokens).
- \`aria-invalid:\` reemplaza a la clase \`.invalid\` del prototipo: en el front, el campo con error lleva \`aria-invalid="true"\`.
- \`max-tablet:\` es «menos de 980 px» y el prototipo usa «hasta 980 px»: difieren solo en ese píxel.
`;
for (const [file, title] of FILES) {
  const list = rules(fs.readFileSync(path.join(cssDir, `${file}.css`), 'utf8'));
  const byKey = new Map();
  for (const r of list) { const e = byKey.get(r.key) ?? { section: r.section, classes: [], groups: new Set(), n: r.n }; e.classes.push(...r.classes); if (r.group) e.groups.add(r.group); byKey.set(r.key, e); }
  md += `\n## ${title}\n`;
  let current = null;
  for (const [key, e] of [...byKey].sort((a, b) => a[1].n - b[1].n)) {
    if (e.section !== current) { current = e.section; md += `\n### ${current || 'General'}\n\n| Elemento del prototipo | Clases para el front |\n|---|---|\n`; }
    const cls = [...new Set(e.classes)].join(' ').replace(/\|/g, '\\|');
    md += `| \`${key}\`${e.groups.size ? ` (contenedor con \`group\`: \`${[...e.groups].join('`, `')}\`)` : ''} | \`${cls}\` |\n`;
  }
}
fs.writeFileSync('design-system/RECETAS.md', md);
console.log('RECETAS.md:', md.split('\n').filter(l => l.startsWith('| `')).length, 'elementos');
