// Genera design-system/tailwind.css (puente tokens de Croma → nombres de Tailwind v4, solo semánticos). Uso: npm run puente
import fs from 'fs';
const src = JSON.parse(fs.readFileSync('package.json', 'utf8')).exports['./tokens.css'], out = 'design-system/tailwind.css';
const css = fs.readFileSync(src, 'utf8');
const root = css.match(/:root \{([\s\S]*?)\n\}/)[1];
const names = [...root.matchAll(/--croma-([a-z0-9-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]);
const prim = n => /^(color-[a-z]+-\d+|espacio-\d+|radio-\d+|letra-\d+|tamano-\d+)$/.test(n);
const sem = names.filter(([n]) => !prim(n));
const pick = (re, ns, strip) => sem.filter(([n]) => re.test(n)).map(([n]) => `  --${ns}-${n.replace(strip, '')}: var(--croma-${n});`);
const lines = [
  '/* Puente entre los tokens de Croma y Tailwind v4. Generado desde tokens.css con «npm run puente»: no editar a mano.',
  '   Uso en el front (src/app/globals.css): @import "croma-tokens/tokens.css"; y después @import "croma-tokens/tailwind.css";',
  '   Solo expone semánticos: los primitivos (morado-500, espacio-16…) no generan clases. */',
  '@theme inline {',
  '  /* Color: bg-principal, text-texto-secundario, border-borde-campo… */',
  ...pick(/^color-/, 'color', /^color-/),
  '  /* Tamaño de letra: text-cuerpo, text-nota… (mejor usar un estilo: clase estilo-*) */',
  ...pick(/^letra-(?!\d)/, 'text', /^letra-/),
  '  /* Peso: font-negrita… */',
  ...pick(/^peso-/, 'font-weight', /^peso-/),
  '  /* Fuente: font-texto, font-titulo */',
  ...pick(/^fuente-/, 'font', /^fuente-/),
  '  /* Interlineado e interletrado: leading-normal, tracking-mayusculas… */',
  ...pick(/^interlineado-/, 'leading', /^interlineado-/),
  ...pick(/^interletrado-/, 'tracking', /^interletrado-/),
  '  /* Radio: rounded-control, rounded-tarjeta… */',
  ...pick(/^radio-(?!\d)/, 'radius', /^radio-/),
  '  /* Sombra: shadow-elevada, shadow-modal… */',
  ...pick(/^sombra-/, 'shadow', /^sombra-/),
  '  /* Espacio, un nombre por propiedad: p-relleno-md, m-margen-sm, gap-separacion-lg */',
  ...pick(/^relleno-|^margen-|^separacion-/, 'spacing', /^$/),
  '  /* Tamaños (w-, h-, size-, min-/max-): size-icono-sm, h-alto-control, max-w-ancho-modal… */',
  ...pick(/^(icono-(xs|sm|md|lg|xl)|caja-|alto-|ancho-|miniatura)/, 'spacing', /^$/),
  '}',
  '/* Puntos de quiebre: Tailwind los necesita como valor fijo (no acepta var()). Repiten --croma-quiebre-*; usar max-*: (max-tablet:…). */',
  '@theme {',
  ...sem.filter(([n]) => /^quiebre-/.test(n)).map(([n, v]) => `  --breakpoint-${n.replace(/^quiebre-/, '')}: ${v};`),
  '}',
  '/* Estilos de texto: clase estilo-titulo-xl, estilo-cuerpo-sm… */',
  ...sem.filter(([n]) => /^estilo-/.test(n)).map(([n]) => `@utility ${n} { font: var(--croma-${n}); }`),
  '',
];
fs.writeFileSync(out, lines.join('\n'));
console.log(lines.filter(l => l.startsWith('  --') || l.startsWith('@utility')).length, 'líneas de mapeo');
