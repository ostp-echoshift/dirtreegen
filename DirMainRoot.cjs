#!/usr/bin/env node
/**
 * DirMainRoot.cjs v1.1 — OSTP DevTool Non-Readable Marker
 * @echoShift · QUANTUM.qnu · Zapopan, Jalisco
 *
 * Objetivo:
 *   Los archivos binarios (imágenes, audio, video, ejecutables, bibliotecas,
 *   datos binarios) NO deben mostrarse como "Archivo binario" (suena a error).
 *   Deben mostrar:
 *     - Icono representativo (🖼️ 🎨 📕 🎵 🎬 📦 ⚙️ 🔩 🗃️ 💾 📊)
 *     - Extensión reconocida
 *     - Motivo: "sin vista previa — formato no textual"
 *     - Tamaño en bytes
 *
 * Categorías cubiertas:
 *   1. Imágenes       → 🖼️ / 🎨
 *   2. Documentos     → 📕
 *   3. Audio          → 🎵
 *   4. Video          → 🎬
 *   5. Archivos       → 📦
 *   6. Fuentes        → 🔤
 *   7. Ejecutables    → ⚙️
 *   8. Bibliotecas    → 🔩
 *   9. Datos binarios → 🗃️ / 💾 / 📊
 *
 * Uso:
 *   node DirMainRoot.cjs              → aplica parche
 *   node DirMainRoot.cjs --dry-run    → muestra cambios sin aplicar
 *   node DirMainRoot.cjs --verify     → verifica estado actual
 *   node DirMainRoot.cjs --backup     → aplica parche + crea backups .bak
 *   node DirMainRoot.cjs --restore    → restaura desde .bak
 *   node DirMainRoot.cjs --help       → muestra esta ayuda
 */

const fs = require('fs');
const path = require('path');

// ── Configuración ──────────────────────────────────────
const ROOT = __dirname;
const FILES = {
  classify: path.join(ROOT, 'config', 'classify.json'),
  reader:   path.join(ROOT, 'src', 'modules', 'reader', 'reader.js'),
  sidebar:  path.join(ROOT, 'src', 'ui', 'sidebar', 'sidebar.js'),
};

const COLORS = {
  reset:  '\x1b[0m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  gray:   '\x1b[90m',
  bold:   '\x1b[1m',
};

// ── Extensiones NO legibles ─────────────────────────────
// Cada entrada: { ext, icon, risk, label, kind }
// kind: 'image' | 'audio' | 'video' | 'archive' | 'font' | 'exec' | 'lib' | 'data' | 'doc'
const NON_READABLE_EXTENSIONS = [
  // ── Imágenes ──
  { ext: 'png',   icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen PNG' },
  { ext: 'jpg',   icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen JPEG' },
  { ext: 'jpeg',  icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen JPEG' },
  { ext: 'gif',   icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen GIF' },
  { ext: 'webp',  icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen WebP' },
  { ext: 'bmp',   icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen BMP' },
  { ext: 'ico',   icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Icono ICO' },
  { ext: 'tif',   icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen TIFF' },
  { ext: 'tiff',  icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen TIFF' },
  { ext: 'avif',  icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen AVIF' },
  { ext: 'heic',  icon: '🖼️', risk: 'l', label: '🖼️ IMAGE',   kind: 'image', name: 'Imagen HEIC' },
  { ext: 'psd',   icon: '🎨', risk: 'l', label: '🎨 IMAGE',   kind: 'image', name: 'Adobe Photoshop' },
  { ext: 'ai',    icon: '🎨', risk: 'l', label: '🎨 IMAGE',   kind: 'image', name: 'Adobe Illustrator' },
  { ext: 'eps',   icon: '🎨', risk: 'l', label: '🎨 IMAGE',   kind: 'image', name: 'PostScript EPS' },
  { ext: 'svg',   icon: '🎨', risk: 'l', label: '🎨 SVG',     kind: 'image', name: 'Gráfico SVG' },

  // ── Documentos ──
  { ext: 'pdf',   icon: '📕', risk: 'l', label: '📕 PDF',     kind: 'doc',   name: 'Documento PDF' },
  { ext: 'doc',   icon: '📘', risk: 'l', label: '📘 DOC',     kind: 'doc',   name: 'Documento Word' },
  { ext: 'docx',  icon: '📘', risk: 'l', label: '📘 DOC',     kind: 'doc',   name: 'Documento Word' },
  { ext: 'xls',   icon: '📗', risk: 'l', label: '📗 XLS',     kind: 'doc',   name: 'Hoja Excel' },
  { ext: 'xlsx',  icon: '📗', risk: 'l', label: '📗 XLS',     kind: 'doc',   name: 'Hoja Excel' },
  { ext: 'ppt',   icon: '📙', risk: 'l', label: '📙 PPT',     kind: 'doc',   name: 'Presentación PowerPoint' },
  { ext: 'pptx',  icon: '📙', risk: 'l', label: '📙 PPT',     kind: 'doc',   name: 'Presentación PowerPoint' },

  // ── Audio ──
  { ext: 'mp3',   icon: '🎵', risk: 'l', label: '🎵 AUDIO',   kind: 'audio', name: 'Audio MP3' },
  { ext: 'wav',   icon: '🎵', risk: 'l', label: '🎵 AUDIO',   kind: 'audio', name: 'Audio WAV' },
  { ext: 'ogg',   icon: '🎵', risk: 'l', label: '🎵 AUDIO',   kind: 'audio', name: 'Audio OGG' },
  { ext: 'flac',  icon: '🎵', risk: 'l', label: '🎵 AUDIO',   kind: 'audio', name: 'Audio FLAC' },
  { ext: 'm4a',   icon: '🎵', risk: 'l', label: '🎵 AUDIO',   kind: 'audio', name: 'Audio M4A' },
  { ext: 'aac',   icon: '🎵', risk: 'l', label: '🎵 AUDIO',   kind: 'audio', name: 'Audio AAC' },

  // ── Video ──
  { ext: 'mp4',   icon: '🎬', risk: 'l', label: '🎬 VIDEO',   kind: 'video', name: 'Video MP4' },
  { ext: 'webm',  icon: '🎬', risk: 'l', label: '🎬 VIDEO',   kind: 'video', name: 'Video WebM' },
  { ext: 'mov',   icon: '🎬', risk: 'l', label: '🎬 VIDEO',   kind: 'video', name: 'Video MOV' },
  { ext: 'avi',   icon: '🎬', risk: 'l', label: '🎬 VIDEO',   kind: 'video', name: 'Video AVI' },
  { ext: 'mkv',   icon: '🎬', risk: 'l', label: '🎬 VIDEO',   kind: 'video', name: 'Video MKV' },
  { ext: 'flv',   icon: '🎬', risk: 'l', label: '🎬 VIDEO',   kind: 'video', name: 'Video FLV' },

  // ── Archivos comprimidos ──
  { ext: 'zip',   icon: '📦', risk: 'l', label: '📦 ARCHIVE', kind: 'archive', name: 'Archivo ZIP' },
  { ext: 'rar',   icon: '📦', risk: 'l', label: '📦 ARCHIVE', kind: 'archive', name: 'Archivo RAR' },
  { ext: '7z',    icon: '📦', risk: 'l', label: '📦 ARCHIVE', kind: 'archive', name: 'Archivo 7z' },
  { ext: 'tar',   icon: '📦', risk: 'l', label: '📦 ARCHIVE', kind: 'archive', name: 'Archivo TAR' },
  { ext: 'gz',    icon: '📦', risk: 'l', label: '📦 ARCHIVE', kind: 'archive', name: 'Archivo GZ' },
  { ext: 'bz2',   icon: '📦', risk: 'l', label: '📦 ARCHIVE', kind: 'archive', name: 'Archivo BZ2' },
  { ext: 'xz',    icon: '📦', risk: 'l', label: '📦 ARCHIVE', kind: 'archive', name: 'Archivo XZ' },

  // ── Fuentes ──
  { ext: 'ttf',   icon: '🔤', risk: 'l', label: '🔤 FONT',    kind: 'font', name: 'Fuente TTF' },
  { ext: 'otf',   icon: '🔤', risk: 'l', label: '🔤 FONT',    kind: 'font', name: 'Fuente OTF' },
  { ext: 'woff',  icon: '🔤', risk: 'l', label: '🔤 FONT',    kind: 'font', name: 'Fuente WOFF' },
  { ext: 'woff2', icon: '🔤', risk: 'l', label: '🔤 FONT',    kind: 'font', name: 'Fuente WOFF2' },

  // ── Ejecutables ──
  { ext: 'exe',   icon: '⚙️', risk: 'h', label: '⚙️ EXEC',    kind: 'exec', name: 'Ejecutable Windows' },
  { ext: 'msi',   icon: '⚙️', risk: 'h', label: '⚙️ INSTALLER', kind: 'exec', name: 'Instalador MSI' },
  { ext: 'com',   icon: '⚙️', risk: 'h', label: '⚙️ EXEC',    kind: 'exec', name: 'Ejecutable COM' },
  { ext: 'bat',   icon: '⚙️', risk: 'h', label: '⚙️ SCRIPT',  kind: 'exec', name: 'Script Batch' },
  { ext: 'cmd',   icon: '⚙️', risk: 'h', label: '⚙️ SCRIPT',  kind: 'exec', name: 'Script CMD' },
  { ext: 'ps1',   icon: '⚙️', risk: 'h', label: '⚙️ SCRIPT',  kind: 'exec', name: 'Script PowerShell' },
  { ext: 'sh',    icon: '⚙️', risk: 'h', label: '⚙️ SCRIPT',  kind: 'exec', name: 'Script Shell' },
  { ext: 'app',   icon: '⚙️', risk: 'h', label: '⚙️ APP',     kind: 'exec', name: 'Aplicación macOS' },
  { ext: 'deb',   icon: '⚙️', risk: 'h', label: '⚙️ PKG',     kind: 'exec', name: 'Paquete Debian' },
  { ext: 'rpm',   icon: '⚙️', risk: 'h', label: '⚙️ PKG',     kind: 'exec', name: 'Paquete RPM' },
  { ext: 'apk',   icon: '📱', risk: 'h', label: '📱 APK',     kind: 'exec', name: 'Aplicación Android' },
  { ext: 'ipa',   icon: '📱', risk: 'h', label: '📱 IPA',     kind: 'exec', name: 'Aplicación iOS' },

  // ── Bibliotecas ──
  { ext: 'dll',   icon: '🔩', risk: 'h', label: '🔩 LIB',     kind: 'lib',  name: 'Biblioteca DLL' },
  { ext: 'so',    icon: '🔩', risk: 'h', label: '🔩 LIB',     kind: 'lib',  name: 'Biblioteca SO' },
  { ext: 'dylib', icon: '🔩', risk: 'h', label: '🔩 LIB',     kind: 'lib',  name: 'Biblioteca DYLIB' },
  { ext: 'lib',   icon: '🔩', risk: 'h', label: '🔩 LIB',     kind: 'lib',  name: 'Biblioteca LIB' },
  { ext: 'a',     icon: '🔩', risk: 'h', label: '🔩 LIB',     kind: 'lib',  name: 'Biblioteca estática' },
  { ext: 'o',     icon: '🔩', risk: 'h', label: '🔩 OBJ',     kind: 'lib',  name: 'Objeto compilado' },
  { ext: 'obj',   icon: '🔩', risk: 'h', label: '🔩 OBJ',     kind: 'lib',  name: 'Objeto compilado' },

  // ── Datos binarios ──
  { ext: 'data',  icon: '🗃️', risk: 'm', label: '🗃️ DATA',    kind: 'data', name: 'Archivo de datos' },
  { ext: 'dat',   icon: '🗃️', risk: 'm', label: '🗃️ DATA',    kind: 'data', name: 'Archivo de datos' },
  { ext: 'bin',   icon: '🗃️', risk: 'm', label: '🗃️ BINARY',  kind: 'data', name: 'Archivo binario' },
  { ext: 'db',    icon: '🗃️', risk: 'm', label: '🗃️ DB',      kind: 'data', name: 'Base de datos' },
  { ext: 'sqlite',icon: '🗃️', risk: 'm', label: '🗃️ DB',      kind: 'data', name: 'Base de datos SQLite' },
  { ext: 'sqlite3',icon: '🗃️',risk: 'm', label: '🗃️ DB',      kind: 'data', name: 'Base de datos SQLite3' },
  { ext: 'mdb',   icon: '🗃️', risk: 'm', label: '🗃️ DB',      kind: 'data', name: 'Base de datos Access' },
  { ext: 'iso',   icon: '💾', risk: 'm', label: '💾 ISO',     kind: 'data', name: 'Imagen ISO' },
  { ext: 'img',   icon: '💾', risk: 'm', label: '💾 IMG',     kind: 'data', name: 'Imagen de disco' },
  { ext: 'dmg',   icon: '💾', risk: 'm', label: '💾 DMG',     kind: 'data', name: 'Imagen DMG' },
  { ext: 'vmdk',  icon: '💾', risk: 'm', label: '💾 VMDK',    kind: 'data', name: 'Disco virtual VMDK' },
  { ext: 'vhd',   icon: '💾', risk: 'm', label: '💾 VHD',     kind: 'data', name: 'Disco virtual VHD' },
  { ext: 'vhdx',  icon: '💾', risk: 'm', label: '💾 VHDX',    kind: 'data', name: 'Disco virtual VHDX' },
  { ext: 'csv',   icon: '📊', risk: 'm', label: '📊 CSV',     kind: 'data', name: 'Datos CSV' },
  { ext: 'tsv',   icon: '📊', risk: 'm', label: '📊 TSV',     kind: 'data', name: 'Datos TSV' },
  { ext: 'parquet',icon:'📊', risk: 'm', label: '📊 PARQUET', kind: 'data', name: 'Datos Parquet' },
  { ext: 'avro',  icon: '📊', risk: 'm', label: '📊 AVRO',    kind: 'data', name: 'Datos Avro' },
  { ext: 'orc',   icon: '📊', risk: 'm', label: '📊 ORC',     kind: 'data', name: 'Datos ORC' },
  { ext: 'pkl',   icon: '📊', risk: 'm', label: '📊 PICKLE',  kind: 'data', name: 'Serializado Pickle' },
  { ext: 'npy',   icon: '📊', risk: 'm', label: '📊 NUMPY',   kind: 'data', name: 'Array NumPy' },
  { ext: 'npz',   icon: '📊', risk: 'm', label: '📊 NUMPY',   kind: 'data', name: 'Array NumPy comprimido' },
  { ext: 'h5',    icon: '📊', risk: 'm', label: '📊 HDF5',    kind: 'data', name: 'Datos HDF5' },
  { ext: 'hdf5',  icon: '📊', risk: 'm', label: '📊 HDF5',    kind: 'data', name: 'Datos HDF5' },
  { ext: 'mat',   icon: '📊', risk: 'm', label: '📊 MATLAB',  kind: 'data', name: 'Datos MATLAB' },
  { ext: 'tflite',icon: '🧠', risk: 'm', label: '🧠 MODEL',   kind: 'data', name: 'Modelo TensorFlow Lite' },
  { ext: 'onnx',  icon: '🧠', risk: 'm', label: '🧠 MODEL',   kind: 'data', name: 'Modelo ONNX' },
  { ext: 'pt',    icon: '🧠', risk: 'm', label: '🧠 MODEL',   kind: 'data', name: 'Modelo PyTorch' },
  { ext: 'pth',   icon: '🧠', risk: 'm', label: '🧠 MODEL',   kind: 'data', name: 'Modelo PyTorch' },
  { ext: 'pb',    icon: '🧠', risk: 'm', label: '🧠 MODEL',   kind: 'data', name: 'Modelo TensorFlow' },
  { ext: 'safetensors', icon: '🧠', risk: 'm', label: '🧠 MODEL', kind: 'data', name: 'Modelo SafeTensors' },
  { ext: 'gguf',  icon: '🧠', risk: 'm', label: '🧠 MODEL',   kind: 'data', name: 'Modelo GGUF' },
];

// Lista de extensiones para el reader/sidebar (solo los ext)
const NON_READABLE = NON_READABLE_EXTENSIONS.map(e => e.ext);

// Mapa de extensión → { kind, name, icon } para el bloque HTML
const EXT_META = {};
for (const e of NON_READABLE_EXTENSIONS) {
  EXT_META[e.ext] = { kind: e.kind, name: e.name, icon: e.icon };
}

// ── Helpers ────────────────────────────────────────────
const log = (msg, color = 'reset') => console.log(COLORS[color] + msg + COLORS.reset);

function banner() {
  console.log('');
  log('╔══════════════════════════════════════════════════╗', 'cyan');
  log('║  DirMainRoot.cjs v1.1 — Non-Readable Marker      ║', 'cyan');
  log('║  @echoShift · QUANTUM.qnu · Zapopan, Jalisco     ║', 'cyan');
  log('╚══════════════════════════════════════════════════╝', 'cyan');
  console.log('');
}

function parseArgs() {
  const a = process.argv.slice(2);
  return {
    dryRun:  a.includes('--dry-run'),
    verify:  a.includes('--verify'),
    backup:  a.includes('--backup'),
    restore: a.includes('--restore'),
    help:    a.includes('--help') || a.includes('-h'),
  };
}

function showHelp() {
  log('Uso:', 'bold');
  log('  node DirMainRoot.cjs              → aplica parche');
  log('  node DirMainRoot.cjs --dry-run    → muestra cambios sin aplicar');
  log('  node DirMainRoot.cjs --verify     → verifica estado actual');
  log('  node DirMainRoot.cjs --backup     → aplica parche + crea backups .bak');
  log('  node DirMainRoot.cjs --restore    → restaura desde .bak');
  log('  node DirMainRoot.cjs --help       → muestra esta ayuda');
}

// ── Parche 1: classify.json ────────────────────────────
function patchClassify({ dryRun, backup }) {
  log('── [1/3] config/classify.json ────────────────────', 'bold');

  if (!fs.existsSync(FILES.classify)) {
    log(`  ❌ No existe: ${FILES.classify}`, 'red');
    return false;
  }

  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(FILES.classify, 'utf8'));
  } catch (e) {
    log(`  ❌ JSON inválido: ${e.message}`, 'red');
    return false;
  }

  if (!cfg.extensions) cfg.extensions = {};
  if (!cfg.textExtensions) cfg.textExtensions = [];

  const added = [];
  const updated = [];

  for (const e of NON_READABLE_EXTENSIONS) {
    if (!(e.ext in cfg.extensions)) {
      cfg.extensions[e.ext] = { icon: e.icon, risk: e.risk, label: e.label };
      added.push(`extensions.${e.ext} (${e.icon} ${e.label})`);
    } else {
      const cur = cfg.extensions[e.ext];
      if (cur.label !== e.label || cur.icon !== e.icon) {
        cur.icon = e.icon;
        cur.label = e.label;
        cur.risk = e.risk;
        updated.push(`extensions.${e.ext} (${e.icon} ${e.label})`);
      }
    }
  }

  if (added.length === 0 && updated.length === 0) {
    log('  ✅ Ya está al día. Sin cambios.', 'green');
    return true;
  }

  if (added.length) {
    log(`  Nuevas extensiones: ${added.length}`, 'cyan');
    for (const a of added.slice(0, 8)) log(`    + ${a}`, 'green');
    if (added.length > 8) log(`    ... y ${added.length - 8} más`, 'gray');
  }
  if (updated.length) {
    log(`  Actualizadas: ${updated.length}`, 'cyan');
    for (const u of updated.slice(0, 8)) log(`    ~ ${u}`, 'yellow');
    if (updated.length > 8) log(`    ... y ${updated.length - 8} más`, 'gray');
  }

  if (dryRun) {
    log('  🌵 DRY-RUN: no se escribió nada.', 'yellow');
    return true;
  }

  if (backup) {
    fs.copyFileSync(FILES.classify, FILES.classify + '.bak');
    log('  💾 Backup: classify.json.bak', 'gray');
  }
  fs.writeFileSync(FILES.classify, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  log('  ✅ classify.json actualizado.', 'green');
  return true;
}

// ── Parche 2: reader.js ────────────────────────────────
function patchReader({ dryRun, backup }) {
  log('── [2/3] src/modules/reader/reader.js ────────────', 'bold');

  if (!fs.existsSync(FILES.reader)) {
    log(`  ❌ No existe: ${FILES.reader}`, 'red');
    return false;
  }

  let src = fs.readFileSync(FILES.reader, 'utf8');
  const changes = [];

  // ── Patrón A: reemplazar "Archivo binario" por "sin vista previa" ──
  const binaryPattern = /(["'`])(Archivo binario|binario)(["'`])/gi;
  if (binaryPattern.test(src)) {
    src = src.replace(binaryPattern, (m, q1, txt, q2) => {
      changes.push(`Reemplazado "${txt}" → "sin vista previa"`);
      return `'sin vista previa'`;
    });
  }

  // ── Patrón B: inyectar bloque de detección en renderFile ──
  const renderFilePattern = /(function\s+renderFile\s*\([^)]*\)\s*\{)/;
  if (renderFilePattern.test(src) && !src.includes('DirMainRoot.cjs')) {
    const extMetaJson = JSON.stringify(EXT_META);
    const imageCheck = `
  // ═══ DirMainRoot.cjs — Non-Readable File Marker ═══
  const __EXT_META = ${extMetaJson};
  const __ext = (node.name || '').split('.').pop().toLowerCase();
  const __meta = __EXT_META[__ext];
  if (__meta) {
    const __size = node.file ? (node.file.size || 0) : 0;
    const __sizeFmt = __size > 1024*1024
      ? (__size / (1024*1024)).toFixed(2) + ' MB'
      : __size > 1024
        ? (__size / 1024).toFixed(2) + ' KB'
        : __size + ' B';
    return \`<div class="fileblock fileblock-nonreadable" style="padding:24px;text-align:center;color:var(--text-muted)">
      <div style="font-size:48px;margin-bottom:12px">\${__meta.icon}</div>
      <div style="font-size:16px;font-weight:700;color:var(--text);margin-bottom:4px">\${__meta.name}</div>
      <div style="font-size:12px;font-family:var(--font-mono);color:var(--text-muted);margin-bottom:16px">
        Extensión: <strong>.\${__ext}</strong> · Tamaño: <strong>\${__sizeFmt}</strong>
      </div>
      <div style="display:inline-block;padding:8px 16px;background:rgba(200,152,42,0.1);border:1px solid rgba(200,152,42,0.3);border-radius:6px;font-size:11px;color:var(--ostp-gold);font-family:var(--font-mono)">
        ⚠ Sin vista previa · formato no textual
      </div>
      <div style="margin-top:16px;font-size:11px;color:var(--text-muted)">
        Este archivo <strong>sí fue reconocido</strong> por el clasificador OSTP.
        <br>No se muestra contenido porque es un formato binario o multimedia.
      </div>
    </div>\`;
  }
  // ═══ Fin DirMainRoot.cjs ═══
  `;
    src = src.replace(renderFilePattern, (m) => m + imageCheck);
    changes.push('Inyectado bloque de detección de binarios en renderFile()');
  }

  // ── Patrón C: isText() excluir binarios ──
  const isTextPattern = /(function\s+isText\s*\([^)]*\)\s*\{)/;
  if (isTextPattern.test(src) && !src.includes('__NON_TEXT')) {
    const exclusion = `
  // DirMainRoot.cjs: excluir binarios
  const __NON_TEXT = ${JSON.stringify(NON_READABLE)};
  const __e = (name || '').split('.').pop().toLowerCase();
  if (__NON_TEXT.includes(__e)) return false;
`;
    src = src.replace(isTextPattern, (m) => m + exclusion);
    changes.push('Añadida exclusión de binarios en isText()');
  }

  if (changes.length === 0) {
    log('  ⚠️  No se detectaron patrones para parchear en reader.js', 'yellow');
    log('  ℹ  Revisa manualmente el archivo.', 'gray');
    return false;
  }

  log(`  Cambios detectados:`, 'cyan');
  for (const c of changes) log(`    + ${c}`, 'green');

  if (dryRun) {
    log('  🌵 DRY-RUN: no se escribió nada.', 'yellow');
    return true;
  }

  if (backup) {
    fs.copyFileSync(FILES.reader, FILES.reader + '.bak');
    log(`  💾 Backup: reader.js.bak`, 'gray');
  }
  fs.writeFileSync(FILES.reader, src, 'utf8');
  log('  ✅ reader.js actualizado.', 'green');
  return true;
}

// ── Parche 3: sidebar.js ───────────────────────────────
function patchSidebar({ dryRun, backup }) {
  log('── [3/3] src/ui/sidebar/sidebar.js ───────────────', 'bold');

  if (!fs.existsSync(FILES.sidebar)) {
    log(`  ❌ No existe: ${FILES.sidebar}`, 'red');
    return false;
  }

  let src = fs.readFileSync(FILES.sidebar, 'utf8');
  const changes = [];

  const isTextPattern = /(function\s+isText\s*\([^)]*\)\s*\{)/;
  if (isTextPattern.test(src) && !src.includes('__NON_TEXT')) {
    const exclusion = `
  // DirMainRoot.cjs: excluir binarios
  const __NON_TEXT = ${JSON.stringify(NON_READABLE)};
  const __e = (name || '').split('.').pop().toLowerCase();
  if (__NON_TEXT.includes(__e)) return false;
`;
    src = src.replace(isTextPattern, (m) => m + exclusion);
    changes.push('Añadida exclusión de binarios en isText()');
  }

  if (changes.length === 0) {
    log('  ✅ Sin cambios necesarios (o isText no está en sidebar.js).', 'green');
    return true;
  }

  log(`  Cambios detectados:`, 'cyan');
  for (const c of changes) log(`    + ${c}`, 'green');

  if (dryRun) {
    log('  🌵 DRY-RUN: no se escribió nada.', 'yellow');
    return true;
  }

  if (backup) {
    fs.copyFileSync(FILES.sidebar, FILES.sidebar + '.bak');
    log(`  💾 Backup: sidebar.js.bak`, 'gray');
  }
  fs.writeFileSync(FILES.sidebar, src, 'utf8');
  log('  ✅ sidebar.js actualizado.', 'green');
  return true;
}

// ── Verificación ───────────────────────────────────────
function cmdVerify() {
  log('🔍 VERIFICACIÓN DE ESTADO ACTUAL', 'bold');
  console.log('');

  // 1. classify.json
  if (fs.existsSync(FILES.classify)) {
    const cfg = JSON.parse(fs.readFileSync(FILES.classify, 'utf8'));
    const exts = NON_READABLE_EXTENSIONS.map(e => e.ext);
    const found = exts.filter(e => e in (cfg.extensions || {}));
    log(`  classify.json:`, 'bold');
    log(`    Binarios marcados: ${found.length}/${exts.length}`, found.length === exts.length ? 'green' : 'yellow');
    for (const e of ['png', 'svg', 'pdf', 'mp3', 'mp4', 'zip', 'exe', 'dll', 'data', 'db', 'csv', 'onnx']) {
      const has = e in (cfg.extensions || {});
      log(`    ${has ? '✅' : '❌'} .${e} → ${cfg.extensions?.[e]?.label || 'sin label'}`, has ? 'green' : 'red');
    }
  }
  console.log('');

  // 2. reader.js
  if (fs.existsSync(FILES.reader)) {
    const src = fs.readFileSync(FILES.reader, 'utf8');
    const hasMarker = src.includes('DirMainRoot.cjs');
    log(`  reader.js:`, 'bold');
    log(`    ${hasMarker ? '✅' : '❌'} bloque DirMainRoot.cjs`, hasMarker ? 'green' : 'red');
    log(`    ${src.includes('sin vista previa') ? '✅' : '❌'} mensaje "sin vista previa"`, src.includes('sin vista previa') ? 'green' : 'red');
  }
  console.log('');

  // 3. sidebar.js
  if (fs.existsSync(FILES.sidebar)) {
    const src = fs.readFileSync(FILES.sidebar, 'utf8');
    const hasMarker = src.includes('DirMainRoot.cjs');
    log(`  sidebar.js:`, 'bold');
    log(`    ${hasMarker ? '✅' : '❌'} bloque DirMainRoot.cjs`, hasMarker ? 'green' : 'red');
  }
  console.log('');
}

// ── Restore ────────────────────────────────────────────
function cmdRestore() {
  let restored = 0;
  for (const [k, p] of Object.entries(FILES)) {
    if (fs.existsSync(p + '.bak')) {
      fs.copyFileSync(p + '.bak', p);
      log(`  ✅ Restaurado: ${path.basename(p)}`, 'green');
      restored++;
    }
  }
  if (restored === 0) log('  ⚠️  No hay backups para restaurar.', 'yellow');
  else log(`  Total restaurados: ${restored}`, 'cyan');
}

// ── Main ───────────────────────────────────────────────
function main() {
  banner();
  const args = parseArgs();

  if (args.help) return showHelp();
  if (args.restore) return cmdRestore();
  if (args.verify) return cmdVerify();

  let ok = true;
  ok = patchClassify({ dryRun: args.dryRun, backup: args.backup }) && ok;
  ok = patchReader({ dryRun: args.dryRun, backup: args.backup }) && ok;
  ok = patchSidebar({ dryRun: args.dryRun, backup: args.backup }) && ok;

  console.log('');
  if (ok) {
    log('✅ Parche completo.', 'green');
    console.log('');
    log('Próximos pasos:', 'bold');
    log('  1. Ctrl+Shift+R en el navegador', 'gray');
    log('  2. Recargar carpeta en la app', 'gray');
    log('  3. Click en un .exe → bloque ⚙️', 'gray');
    log('  4. Click en un .dll → bloque 🔩', 'gray');
    log('  5. Click en un .data → bloque 🗃️', 'gray');
  } else {
    log('⚠️  Parche parcial. Revisa los errores arriba.', 'yellow');
  }
}

main();