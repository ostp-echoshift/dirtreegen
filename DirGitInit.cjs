#!/usr/bin/env node
/**
 * DirGitInit.cjs — Inicializa .git/ manualmente
 * @echoShift · QUANTUM.qnu · Zapopan, Jalisco
 *
 * Objetivo:
 *   Crear la estructura mínima de .git/ para que Git reconozca
 *   la carpeta como repositorio. Útil cuando `git init` falla
 *   o cuando se quiere controlar la estructura manualmente.
 *
 * Uso:
 *   node DirGitInit.cjs              → crea .git/
 *   node DirGitInit.cjs --dry-run    → muestra cambios sin aplicar
 *   node DirGitInit.cjs --verify     → verifica estado actual
 *   node DirGitInit.cjs --clean      → limpia .git/
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const GIT_DIR = path.join(ROOT, '.git');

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
  log('║  DirGitInit.cjs — Inicializar .git/ manualmente  ║', 'cyan');
  log('║  @echoShift · QUANTUM.qnu · Zapopan, Jalisco     ║', 'cyan');
  log('╚══════════════════════════════════════════════════╝', 'cyan');
  console.log('');
}

function parseArgs() {
  const a = process.argv.slice(2);
  return {
    dryRun: a.includes('--dry-run'),
    verify: a.includes('--verify'),
    clean:  a.includes('--clean'),
    help:   a.includes('--help') || a.includes('-h'),
  };
}

// ── Estructura de .git/ ────────────────────────────────
// Directorios
const GIT_DIRS = [
  'branches',
  'hooks',
  'info',
  'objects',
  'objects/info',
  'objects/pack',
  'refs',
  'refs/heads',
  'refs/tags',
  'refs/remotes',
  'logs',
  'logs/refs',
  'logs/refs/heads',
];

// Archivos
const GIT_FILES = {
  'HEAD': 'ref: refs/heads/main\n',
  'config': `[core]
\trepositoryformatversion = 0
\tfilemode = false
\tbare = false
\tlogallrefupdates = true
\tsymlinks = false
\tignorecase = true
`,
  'description': 'Unnamed repository; edit this file \'description\' to name the repository.\n',
  'info/exclude': `# git ls-files --others --exclude-from=.git/info/exclude
# Lines that start with '#' are comments.
# For a project mostly in C, the following would be a good set of
# exclude patterns (uncomment them if you want to use them):
# *.[oa]
# *~
`,
  'COMMIT_EDITMSG': '',
  'ORIG_HEAD': '',
  'logs/HEAD': '',
};

// ── Crear .git/ ────────────────────────────────────────
function createGit({ dryRun }) {
  log('── Creando .git/ ──', 'bold');
  console.log('');

  if (fs.existsSync(GIT_DIR)) {
    log('  ⚠️  .git/ ya existe. Usa --clean para limpiarlo primero.', 'yellow');
    return;
  }

  if (dryRun) {
    log(`  🌵 DRY-RUN: se crearían ${GIT_DIRS.length} directorios y ${Object.keys(GIT_FILES).length} archivos`, 'yellow');
    console.log('');
    log('  Directorios:', 'bold');
    for (const d of GIT_DIRS) log(`    📁 .git/${d}`, 'gray');
    console.log('');
    log('  Archivos:', 'bold');
    for (const f of Object.keys(GIT_FILES)) log(`    📄 .git/${f}`, 'gray');
    return;
  }

  // Crear directorios
  for (const d of GIT_DIRS) {
    fs.mkdirSync(path.join(GIT_DIR, d), { recursive: true });
  }
  log(`  ✅ Directorios creados: ${GIT_DIRS.length}`, 'green');

  // Crear archivos
  for (const [relPath, content] of Object.entries(GIT_FILES)) {
    const fullPath = path.join(GIT_DIR, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
  }
  log(`  ✅ Archivos creados: ${Object.keys(GIT_FILES).length}`, 'green');
  console.log('');

  // Mensaje final
  log('  🎯 .git/ creado correctamente.', 'cyan');
  log('  📂 Ruta: ' + GIT_DIR, 'gray');
  console.log('');
  log('Próximos pasos:', 'bold');
  log('  1. git status → debe decir "On branch main"', 'gray');
  log('  2. git remote add origin https://github.com/ostp-echoshift/dirtreegen.git', 'gray');
  log('  3. git add .', 'gray');
  log('  4. git commit -m "feat(v3.5.1): cimiento STARWARS — 230 extensiones"', 'gray');
  log('  5. git pull --rebase origin main', 'gray');
  log('  6. git push -u origin main', 'gray');
}

// ── Verificar ──────────────────────────────────────────
function verify() {
  log('── Verificando .git/ ──', 'bold');
  console.log('');

  if (!fs.existsSync(GIT_DIR)) {
    log('  ❌ .git/ no existe', 'red');
    log('  ℹ  Ejecuta: node DirGitInit.cjs', 'gray');
    return;
  }

  log('  ✅ .git/ existe', 'green');
  console.log('');

  // Verificar directorios
  let dirsOk = 0;
  let dirsMissing = 0;
  for (const d of GIT_DIRS) {
    if (fs.existsSync(path.join(GIT_DIR, d))) dirsOk++;
    else dirsMissing++;
  }
  log(`  📁 Directorios: ${dirsOk}/${GIT_DIRS.length}`, dirsMissing === 0 ? 'green' : 'yellow');
  if (dirsMissing > 0) {
    for (const d of GIT_DIRS) {
      if (!fs.existsSync(path.join(GIT_DIR, d))) {
        log(`    ❌ Falta: .git/${d}`, 'red');
      }
    }
  }

  // Verificar archivos
  let filesOk = 0;
  let filesMissing = 0;
  for (const f of Object.keys(GIT_FILES)) {
    if (fs.existsSync(path.join(GIT_DIR, f))) filesOk++;
    else filesMissing++;
  }
  log(`  📄 Archivos: ${filesOk}/${Object.keys(GIT_FILES).length}`, filesMissing === 0 ? 'green' : 'yellow');
  if (filesMissing > 0) {
    for (const f of Object.keys(GIT_FILES)) {
      if (!fs.existsSync(path.join(GIT_DIR, f))) {
        log(`    ❌ Falta: .git/${f}`, 'red');
      }
    }
  }

  console.log('');

  // Verificar HEAD
  const headPath = path.join(GIT_DIR, 'HEAD');
  if (fs.existsSync(headPath)) {
    const head = fs.readFileSync(headPath, 'utf8').trim();
    log(`  📄 HEAD: ${head}`, 'gray');
  }

  // Verificar config
  const configPath = path.join(GIT_DIR, 'config');
  if (fs.existsSync(configPath)) {
    const config = fs.readFileSync(configPath, 'utf8');
    log(`  📄 config: ${config.split('\n').length} líneas`, 'gray');
  }
}

// ── Limpiar ────────────────────────────────────────────
function clean() {
  log('── Limpiando .git/ ──', 'bold');
  console.log('');
  if (!fs.existsSync(GIT_DIR)) {
    log('  ℹ  No existe: ' + GIT_DIR, 'gray');
    return;
  }
  fs.rmSync(GIT_DIR, { recursive: true, force: true });
  log('  ✅ Limpiado: ' + GIT_DIR, 'green');
}

// ── Main ───────────────────────────────────────────────
function main() {
  banner();
  const args = parseArgs();

  if (args.help) {
    log('Uso:', 'bold');
    log('  node DirGitInit.cjs              → crea .git/');
    log('  node DirGitInit.cjs --dry-run    → muestra cambios sin aplicar');
    log('  node DirGitInit.cjs --verify     → verifica estado actual');
    log('  node DirGitInit.cjs --clean      → limpia .git/');
    return;
  }

  if (args.clean) return clean();
  if (args.verify) return verify();
  createGit({ dryRun: args.dryRun });
}

main();