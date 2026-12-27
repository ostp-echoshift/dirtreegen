#!/usr/bin/env node
/**
 * DirMainRootFix.cjs — Corrige el bloque DirMainRoot.cjs en reader.js
 * 
 * Problema: el bloque hace return temprano y no cierra modales.
 * Solución: añadir cierre de modales antes del return.
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const READER = path.join(ROOT, 'src', 'modules', 'reader', 'reader.js');

const COLORS = {
  reset:  '\x1b[0m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  gray:   '\x1b[90m',
  bold:   '\x1b[1m',
};

const log = (msg, color = 'reset') => console.log(COLORS[color] + msg + COLORS.reset);

function main() {
  console.log('');
  log('╔══════════════════════════════════════════════════╗', 'cyan');
  log('║  DirMainRootFix.cjs — Corregir bloque en reader  ║', 'cyan');
  log('╚══════════════════════════════════════════════════╝', 'cyan');
  console.log('');

  if (!fs.existsSync(READER)) {
    log(`❌ No existe: ${READER}`, 'red');
    process.exit(1);
  }

  let src = fs.readFileSync(READER, 'utf8');

  if (!src.includes('DirMainRoot.cjs')) {
    log('⚠️  reader.js no tiene el bloque DirMainRoot.cjs', 'yellow');
    process.exit(1);
  }

  // Buscar el bloque DirMainRoot.cjs y añadir cierre de modales
  const pattern = /(if \(__meta\) \{[\s\S]*?return `)/;
  const match = src.match(pattern);

  if (!match) {
    log('⚠️  No se encontró el patrón "if (__meta) { return `" en reader.js', 'yellow');
    log('ℹ  Pégame las líneas del bloque DirMainRoot.cjs en reader.js', 'gray');
    process.exit(1);
  }

  // Añadir cierre de modales antes del return
  const closeModals = `if (__meta) {
    // Cerrar cualquier modal abierto
    document.querySelectorAll('.modal-overlay').forEach(function(m) { m.classList.remove('open'); });
    return \``;

  src = src.replace(pattern, closeModals);

  // Backup
  if (fs.existsSync(READER + '.bak')) {
    fs.copyFileSync(READER, READER + '.bak2');
    log('💾 Backup adicional: reader.js.bak2', 'gray');
  } else {
    fs.copyFileSync(READER, READER + '.bak');
    log('💾 Backup: reader.js.bak', 'gray');
  }

  fs.writeFileSync(READER, src, 'utf8');
  log('✅ reader.js actualizado. El bloque ahora cierra modales antes del return.', 'green');
  console.log('');
  log('Próximos pasos:', 'bold');
  log('  1. Ctrl+Shift+R en el navegador', 'gray');
  log('  2. Recargar carpeta en la app', 'gray');
  log('  3. Click en icon-192.png → debe mostrar bloque 🖼️ sin modal', 'gray');
}

main();