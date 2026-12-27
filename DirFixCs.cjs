#!/usr/bin/env node
/**
 * DirFixCs.cjs v2 — Añadir extensiones .NET + IL + F# + VB + C++ a classify.json
 * @echoShift · QUANTUM.qnu · Zapopan, Jalisco
 *
 * Objetivo:
 *   Añadir las extensiones de .NET (C#, VB, F#, XAML, IL, etc.)
 *   y las que DevTools no puede leer (.il, .fs, .vb, .cpp, .h, .c)
 *   a classify.json y textExtensions.
 *
 * Uso:
 *   node DirFixCs.cjs              → aplica parche
 *   node DirFixCs.cjs --dry-run    → muestra cambios sin aplicar
 *   node DirFixCs.cjs --verify     → verifica estado actual
 *   node DirFixCs.cjs --backup     → aplica parche + crea backup
 *   node DirFixCs.cjs --restore    → restaura desde .bak
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const CLASSIFY = path.join(ROOT, 'config', 'classify.json');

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
  log('║  DirFixCs.cjs v2 — Extensiones .NET + IL + F#    ║', 'cyan');
  log('║  @echoShift · QUANTUM.qnu · Zapopan, Jalisco     ║', 'cyan');
  log('╚══════════════════════════════════════════════════╝', 'cyan');
  console.log('');
}

function parseArgs() {
  const a = process.argv.slice(2);
  return {
    dryRun: a.includes('--dry-run'),
    verify: a.includes('--verify'),
    backup: a.includes('--backup'),
    restore: a.includes('--restore'),
    help:   a.includes('--help') || a.includes('-h'),
  };
}

function showHelp() {
  log('Uso:', 'bold');
  log('  node DirFixCs.cjs              → aplica parche');
  log('  node DirFixCs.cjs --dry-run    → muestra cambios sin aplicar');
  log('  node DirFixCs.cjs --verify     → verifica estado actual');
  log('  node DirFixCs.cjs --backup     → aplica parche + crea backup');
  log('  node DirFixCs.cjs --restore    → restaura desde .bak');
  log('  node DirFixCs.cjs --help       → muestra esta ayuda');
}

// ── Extensiones a añadir ───────────────────────────────
const EXTENSIONS = [
  // ── C# y .NET ──
  { ext: 'cs',       icon: '📘', risk: 'm', label: '📘 C#' },
  { ext: 'csproj',   icon: '📘', risk: 'm', label: '📘 CSPROJ' },
  { ext: 'sln',      icon: '📘', risk: 'm', label: '📘 SLN' },
  { ext: 'slnx',     icon: '📘', risk: 'm', label: '📘 SLNX' },
  { ext: 'props',    icon: '📘', risk: 'm', label: '📘 PROPS' },
  { ext: 'targets',  icon: '📘', risk: 'm', label: '📘 TARGETS' },
  { ext: 'fs',       icon: '📘', risk: 'm', label: '📘 F#' },
  { ext: 'fsproj',   icon: '📘', risk: 'm', label: '📘 FSPROJ' },
  { ext: 'vb',       icon: '📘', risk: 'm', label: '📘 VB' },
  { ext: 'vbproj',   icon: '📘', risk: 'm', label: '📘 VBPROJ' },
  { ext: 'xaml',     icon: '📘', risk: 'm', label: '📘 XAML' },
  { ext: 'resx',     icon: '📘', risk: 'm', label: '📘 RESX' },
  // ── IL Assembly (crítico para ILSpy) ──
  { ext: 'il',       icon: '📘', risk: 'm', label: '📘 IL' },
  { ext: 'asm',      icon: '📘', risk: 'm', label: '📘 ASM' },
  // ── PowerShell ──
  { ext: 'psd1',     icon: '📘', risk: 'm', label: '📘 PSD1' },
  { ext: 'psm1',     icon: '📘', risk: 'm', label: '📘 PSM1' },
  // ── Config ──
  { ext: 'toml',     icon: '📋', risk: 'm', label: '📋 TOML' },
  { ext: 'ini',      icon: '⚙️', risk: 'm', label: '⚙️ INI' },
  { ext: 'cfg',      icon: '⚙️', risk: 'm', label: '⚙️ CFG' },
  // ── Web ──
  { ext: 'ts',       icon: '📘', risk: 'm', label: '📘 TS' },
  // ── C/C++ ──
  { ext: 'c',        icon: '⚙️', risk: 'm', label: '⚙️ C' },
  { ext: 'cpp',      icon: '⚙️', risk: 'm', label: '⚙️ C++' },
  { ext: 'h',        icon: '⚙️', risk: 'l', label: 'ℹ H' },
  // ── Otros ──
  { ext: 'residual.txt', icon: '📄', risk: 'l', label: '📄 RESIDUAL' },
];

// ── Extensiones que van a textExtensions ───────────────
const TEXT_EXTENSIONS = [
  'cs', 'csproj', 'sln', 'slnx', 'props', 'targets',
  'fs', 'fsproj', 'vb', 'vbproj', 'xaml', 'resx',
  'il', 'asm',
  'psd1', 'psm1',
  'toml', 'ini', 'cfg',
  'ts',
  'c', 'cpp', 'h',
];

// ── Aplicar parche ─────────────────────────────────────
function patch({ dryRun, backup }) {
  log('── Aplicando parche a classify.json ──', 'bold');
  console.log('');

  if (!fs.existsSync(CLASSIFY)) {
    log(`❌ No existe: ${CLASSIFY}`, 'red');
    process.exit(1);
  }

  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(CLASSIFY, 'utf8'));
  } catch (e) {
    log(`❌ JSON inválido: ${e.message}`, 'red');
    process.exit(1);
  }

  if (!cfg.extensions) cfg.extensions = {};
  if (!cfg.textExtensions) cfg.textExtensions = [];

  const added = [];
  const updated = [];
  const skipped = [];

  for (const e of EXTENSIONS) {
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
      } else {
        skipped.push(`extensions.${e.ext} (ya existe)`);
      }
    }
  }

  for (const ext of TEXT_EXTENSIONS) {
    if (!cfg.textExtensions.includes(ext)) {
      cfg.textExtensions.push(ext);
      added.push(`textExtensions[${ext}]`);
    } else {
      skipped.push(`textExtensions[${ext}] (ya existe)`);
    }
  }

  if (added.length === 0 && updated.length === 0) {
    log('  ✅ Ya está al día. Sin cambios.', 'green');
    return;
  }

  if (added.length) {
    log(`  Nuevas: ${added.length}`, 'cyan');
    for (const a of added.slice(0, 15)) log(`    + ${a}`, 'green');
    if (added.length > 15) log(`    ... y ${added.length - 15} más`, 'gray');
  }
  if (updated.length) {
    log(`  Actualizadas: ${updated.length}`, 'cyan');
    for (const u of updated.slice(0, 10)) log(`    ~ ${u}`, 'yellow');
    if (updated.length > 10) log(`    ... y ${updated.length - 10} más`, 'gray');
  }

  if (dryRun) {
    log('  🌵 DRY-RUN: no se escribió nada.', 'yellow');
    return;
  }

  if (backup) {
    fs.copyFileSync(CLASSIFY, CLASSIFY + '.bak');
    log('  💾 Backup: classify.json.bak', 'gray');
  }

  fs.writeFileSync(CLASSIFY, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  log('  ✅ classify.json actualizado.', 'green');
  console.log('');
  log(`  📊 Total extensions: ${Object.keys(cfg.extensions).length}`, 'cyan');
  log(`  📊 Total textExtensions: ${cfg.textExtensions.length}`, 'cyan');
}

// ── Verificar ──────────────────────────────────────────
function verify() {
  log('── Verificando classify.json ──', 'bold');
  console.log('');

  if (!fs.existsSync(CLASSIFY)) {
    log(`❌ No existe: ${CLASSIFY}`, 'red');
    return;
  }

  const cfg = JSON.parse(fs.readFileSync(CLASSIFY, 'utf8'));

  const checks = [
    // C# y .NET
    ['cs', 'extensions'], ['cs', 'textExtensions'],
    ['csproj', 'extensions'], ['csproj', 'textExtensions'],
    ['sln', 'extensions'], ['sln', 'textExtensions'],
    ['fs', 'extensions'], ['fs', 'textExtensions'],
    ['vb', 'extensions'], ['vb', 'textExtensions'],
    ['xaml', 'extensions'], ['xaml', 'textExtensions'],
    // IL (crítico)
    ['il', 'extensions'], ['il', 'textExtensions'],
    ['asm', 'extensions'], ['asm', 'textExtensions'],
    // PowerShell
    ['psd1', 'extensions'], ['psd1', 'textExtensions'],
    ['psm1', 'extensions'], ['psm1', 'textExtensions'],
    // C/C++
    ['c', 'extensions'], ['c', 'textExtensions'],
    ['cpp', 'extensions'], ['cpp', 'textExtensions'],
    ['h', 'extensions'], ['h', 'textExtensions'],
  ];

  let allOk = true;
  for (const [ext, where] of checks) {
    let ok;
    if (where === 'extensions') {
      ok = ext in (cfg.extensions || {});
    } else {
      ok = (cfg.textExtensions || []).includes(ext);
    }
    const icon = ok ? '✅' : '❌';
    const color = ok ? 'green' : 'red';
    log(`  ${icon} ${ext.padEnd(15)} en ${where}`, color);
    if (!ok) allOk = false;
  }

  console.log('');
  log(`  📊 Total extensions: ${Object.keys(cfg.extensions || {}).length}`, 'cyan');
  log(`  📊 Total textExtensions: ${(cfg.textExtensions || []).length}`, 'cyan');
  console.log('');

  if (allOk) {
    log('  ✅ Todo correcto. classify.json puede leer .cs, .il, .fs, .vb, etc.', 'green');
  } else {
    log('  ⚠️  Faltan extensiones. Ejecuta: node DirFixCs.cjs', 'yellow');
  }
}

// ── Restore ────────────────────────────────────────────
function restore() {
  const bak = CLASSIFY + '.bak';
  if (!fs.existsSync(bak)) {
    log('  ⚠️  No hay backup para restaurar.', 'yellow');
    return;
  }
  fs.copyFileSync(bak, CLASSIFY);
  log('  ✅ Restaurado: classify.json', 'green');
}

// ── Main ───────────────────────────────────────────────
function main() {
  banner();
  const args = parseArgs();

  if (args.help) return showHelp();
  if (args.restore) return restore();
  if (args.verify) return verify();

  patch({ dryRun: args.dryRun, backup: args.backup });

  if (!args.dryRun && !args.verify) {
    console.log('');
    log('Próximos pasos:', 'bold');
    log('  1. Ctrl+Shift+R en el navegador', 'gray');
    log('  2. Recargar carpeta en la app', 'gray');
    log('  3. Click en un .cs → debe mostrar el código C#', 'gray');
    log('  4. Click en un .il → debe mostrar el IL Assembly', 'gray');
    log('  5. Click en un .csproj → debe mostrar el XML', 'gray');
  }
}

main();