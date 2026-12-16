/* Archivo .zip sin compresión (método «stored» de la especificación ZIP de PKWARE), para descargar el código generado (HU24).
   Los nombres van en UTF-8 (bit 11). Basta para unos pocos archivos de texto y evita depender de una biblioteca. */
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc32 = bytes => ~bytes.reduce((crc, b) => CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8), -1) >>> 0;

// Campos de una cabecera, en little endian: [[bytes, valor], …].
function header(fields) {
  const view = new DataView(new ArrayBuffer(fields.reduce((n, [size]) => n + size, 0)));
  fields.reduce((at, [size, value]) => { size === 2 ? view.setUint16(at, value, true) : view.setUint32(at, value, true); return at + size }, 0);
  return new Uint8Array(view.buffer);
}

// files: [{ name: 'carpeta/archivo.html', text }] → Blob del .zip.
export function zip(files) {
  const encoder = new TextEncoder(), now = new Date();
  const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1;
  const date = (now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate();
  const entries = [], directory = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name), data = encoder.encode(file.text);
    const common = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, date], [4, crc32(data)], [4, data.length], [4, data.length], [2, name.length], [2, 0]];
    entries.push(header([[4, 0x04034b50], ...common]), name, data);
    directory.push(header([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name);
    offset += 30 + name.length + data.length;
  }
  const size = directory.reduce((n, part) => n + part.length, 0);
  const end = header([[4, 0x06054b50], [4, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]]);
  return new Blob([...entries, ...directory, end], { type: 'application/zip' });
}
