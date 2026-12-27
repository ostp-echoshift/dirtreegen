#!/usr/bin/env node
/**
 * DirValidateRoot.cjs v1.2 — OSTP DevTool Validator Contextualizer
 * @echoShift · QUANTUM.qnu · Zapopan, Jalisco
 *
 * Versión corregida: evita regex con dobles escapes.
 * Usa includes() y split() en lugar de regex para detectar archivos.
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const FILES = {
  validator: path.join(ROOT, 'src', 'modules', 'validator', 'validator.js'),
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

const log = (msg, color = 'reset') => console.log(COLORS[color] + msg + COLORS.reset);

function banner() {
  console.log('');
  log('╔══════════════════════════════════════════════════╗', 'cyan');
  log('║  DirValidateRoot.cjs v1.2 — Validator Fixer      ║', 'cyan');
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
  log('  node DirValidateRoot.cjs              → aplica parche');
  log('  node DirValidateRoot.cjs --dry-run    → muestra cambios sin aplicar');
  log('  node DirValidateRoot.cjs --verify     → verifica estado actual');
  log('  node DirValidateRoot.cjs --backup     → aplica parche + crea backup .bak');
  log('  node DirValidateRoot.cjs --restore    → restaura desde .bak');
}

// ── Parche: validator.js ────────────────────────────────
function patchValidator({ dryRun, backup }) {
  log('── src/modules/validator/validator.js ────────────', 'bold');

  if (!fs.existsSync(FILES.validator)) {
    log(`  ❌ No existe: ${FILES.validator}`, 'red');
    return false;
  }

  let src = fs.readFileSync(FILES.validator, 'utf8');

  // Si ya está parcheado, salir
  if (src.includes('DirValidateRoot.cjs')) {
    log('  ✅ Ya está parcheado. Sin cambios.', 'green');
    return true;
  }

  // Buscar la función principal de validación
  const renderPattern = /(async\s+)?function\s+(renderValidate|validate|runValidation)\s*\([^)]*\)\s*\{/;
  const match = src.match(renderPattern);

  if (!match) {
    log('  ⚠️  No se encontró renderValidate() / validate() / runValidation()', 'yellow');
    log('  ℹ  Pégame las primeras 50 líneas de validator.js', 'gray');
    return false;
  }

  // Bloque SIN regex problemáticas — usa includes() y split()
  const contextCheck = [
    '',
    '  // ═══ DirValidateRoot.cjs — Context Detection ═══',
    '  // Detecta el tipo de proyecto sin usar regex complejas',
    '  var __PROJECT_TYPE = (function() {',
    '    var idx = (window.State && window.State.idx) ? window.State.idx : [];',
    '    var hasFile = function(suffix) {',
    '      return idx.some(function(i) {',
    '        var p = (i && i.path) ? String(i.path).toLowerCase() : (i && i.name ? String(i.name).toLowerCase() : "");',
    '        return p.slice(-suffix.length) === suffix;',
    '      });',
    '    };',
    '    var hasPath = function(part) {',
    '      return idx.some(function(i) {',
    '        var p = (i && i.path) ? String(i.path).toLowerCase() : (i && i.name ? String(i.name).toLowerCase() : "");',
    '        return p.indexOf(part) !== -1;',
    '      });',
    '    };',
    '    if (hasFile("build.gradle.kts") || hasFile("androidmanifest.xml") || hasFile("settings.gradle.kts")) {',
    '      return "android";',
    '    }',
    '    if (hasFile("index.html") && hasPath("styles/") && hasPath("src/")) {',
    '      return "web";',
    '    }',
    '    if (hasFile("package.json")) {',
    '      return "node";',
    '    }',
    '    if (hasFile("requirements.txt") || hasFile("pyproject.toml")) {',
    '      return "python";',
    '    }',
    '    return "unknown";',
    '  })();',
    '  var __IS_ANDROID = __PROJECT_TYPE === "android";',
    '  console.log("[OSTP] Tipo de proyecto detectado:", __PROJECT_TYPE);',
    '',
    '  // Si NO es Android, saltar reglas específicas de Android',
    '  if (!__IS_ANDROID) {',
    '    var __html = "";',
    '    __html += "<div class=\\"v-tree\\"><div style=\\"padding:24px;text-align:center;color:var(--text-muted)\\">";',
    '    __html += "<div style=\\"font-size:48px;margin-bottom:12px\\">🔍</div>";',
    '    __html += "<div style=\\"font-size:16px;font-weight:700;color:var(--text);margin-bottom:4px\\">Validación no aplicable</div>";',
    '    __html += "<div style=\\"font-size:12px;color:var(--text-muted);margin-bottom:16px\\">Tipo de proyecto detectado: <strong>" + __PROJECT_TYPE + "</strong></div>";',
    '    __html += "<div style=\\"display:inline-block;padding:8px 16px;background:rgba(210,153,34,0.1);border:1px solid rgba(210,153,34,0.3);border-radius:6px;font-size:11px;color:var(--ostp-warn);font-family:var(--font-mono)\\">ℹ Las reglas de validación son para proyectos Android/Kotlin</div>";',
    '    __html += "<div style=\\"margin-top:16px;font-size:11px;color:var(--text-muted)\\">Este proyecto es de tipo <strong>" + __PROJECT_TYPE + "</strong>.<br>Las reglas de Kotlin, AGP, KSP, Room, nav_graph y Manifest no aplican.</div>";',
    '    __html += "</div></div>";',
    '    var __output = document.getElementById("output");',
    '    if (__output) { __output.innerHTML = __html; }',
    '    return;',
    '  }',
    '  // ═══ Fin DirValidateRoot.cjs ═══',
    '',
  ].join('\n');

  // Insertar justo después de la apertura de la función
  const newSrc = src.replace(renderPattern, match[0] + contextCheck);

  if (dryRun) {
    log('  🌵 DRY-RUN: cambios detectados, no se escribió nada.', 'yellow');
    return true;
  }

  if (backup) {
    fs.copyFileSync(FILES.validator, FILES.validator + '.bak');
    log('  💾 Backup: validator.js.bak', 'gray');
  }

  fs.writeFileSync(FILES.validator, newSrc, 'utf8');
  log('  ✅ validator.js actualizado (sin regex problemáticas).', 'green');
  return true;
}

// ── Verificación ───────────────────────────────────────
function cmdVerify() {
  log('🔍 VERIFICACIÓN DE ESTADO ACTUAL', 'bold');
  console.log('');

  if (fs.existsSync(FILES.validator)) {
    const src = fs.readFileSync(FILES.validator, 'utf8');
    const hasMarker = src.includes('DirValidateRoot.cjs');
    log(`  validator.js:`, 'bold');
    log(`    ${hasMarker ? '✅' : '❌'} bloque DirValidateRoot.cjs`, hasMarker ? 'green' : 'red');
    log(`    ${src.includes('__PROJECT_TYPE') ? '✅' : '❌'} detección de tipo de proyecto`, src.includes('__PROJECT_TYPE') ? 'green' : 'red');
    log(`    ${src.includes('__IS_ANDROID') ? '✅' : '❌'} flag __IS_ANDROID`, src.includes('__IS_ANDROID') ? 'green' : 'red');
    log(`    ${src.includes('hasFile') ? '✅' : '❌'} función hasFile (sin regex)`, src.includes('hasFile') ? 'green' : 'red');
  } else {
    log('  ❌ validator.js no existe', 'red');
  }
  console.log('');
}

function cmdRestore() {
  if (fs.existsSync(FILES.validator + '.bak')) {
    fs.copyFileSync(FILES.validator + '.bak', FILES.validator);
    log('  ✅ Restaurado: validator.js', 'green');
  } else {
    log('  ⚠️  No hay backup para restaurar.', 'yellow');
  }
}

function main() {
  banner();
  const args = parseArgs();

  if (args.help) return showHelp();
  if (args.restore) return cmdRestore();
  if (args.verify) return cmdVerify();

  const ok = patchValidator({ dryRun: args.dryRun, backup: args.backup });

  console.log('');
  if (ok) {
    log('✅ Parche completo.', 'green');
    console.log('');
    log('Próximos pasos:', 'bold');
    log('  1. Ctrl+Shift+R en el navegador', 'gray');
    log('  2. Recargar carpeta en la app', 'gray');
    log('  3. Vista VALIDATE (Ctrl+4) → debe mostrar "no aplicable"', 'gray');
  } else {
    log('⚠️  Parche parcial. Revisa los errores arriba.', 'yellow');
  }
}

main();