#!/usr/bin/env node
/**
 * DirFoundation.cjs — Cimiento completo de classify.json (STARWARS)
 * @echoShift · QUANTUM.qnu · Zapopan, Jalisco
 *
 * Objetivo:
 *   Establecer el CIMIENTO COMPLETO de classify.json con TODAS las
 *   extensiones que necesitamos ahora, las que usaremos después, y
 *   las que son parte del ecosistema (aunque no las usemos nunca).
 *
 *   No es un parche. Es el cimiento de STARWARS.
 *
 * Uso:
 *   node DirFoundation.cjs              → aplica el cimiento
 *   node DirFoundation.cjs --dry-run    → muestra cambios sin aplicar
 *   node DirFoundation.cjs --verify     → verifica estado actual
 *   node DirFoundation.cjs --backup     → aplica + crea backup
 *   node DirFoundation.cjs --restore    → restaura desde .bak
 *   node DirFoundation.cjs --stats      → estadísticas del cimiento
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
  log('║  DirFoundation.cjs — Cimiento completo STARWARS  ║', 'cyan');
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
    stats: a.includes('--stats'),
    help: a.includes('--help') || a.includes('-h'),
  };
}

function showHelp() {
  log('Uso:', 'bold');
  log('  node DirFoundation.cjs              → aplica el cimiento');
  log('  node DirFoundation.cjs --dry-run    → muestra cambios sin aplicar');
  log('  node DirFoundation.cjs --verify     → verifica estado actual');
  log('  node DirFoundation.cjs --backup     → aplica + crea backup');
  log('  node DirFoundation.cjs --restore    → restaura desde .bak');
  log('  node DirFoundation.cjs --stats      → estadísticas del cimiento');
}

// ═══════════════════════════════════════════════════════
// CIMIENTO COMPLETO — TODAS LAS EXTENSIONES
// ═══════════════════════════════════════════════════════

// Cada entrada: { ext, icon, risk, label, text, lang }
// text: true → va a textExtensions
// lang: lenguaje legible (para agrupar por idioma)
const FOUNDATION = [

  // ═══════════════════════════════════════════════════
  // 1. LENGUAJES DE PROGRAMACIÓN (texto)
  // ═══════════════════════════════════════════════════

  // C# / .NET
  { ext: 'cs',       icon: '📘', risk: 'm', label: '📘 C#',          text: true, lang: 'C#' },
  { ext: 'csproj',   icon: '📘', risk: 'm', label: '📘 CSPROJ',      text: true, lang: 'MSBuild' },
  { ext: 'sln',      icon: '📘', risk: 'm', label: '📘 SLN',         text: true, lang: 'Visual Studio' },
  { ext: 'slnx',     icon: '📘', risk: 'm', label: '📘 SLNX',        text: true, lang: 'Visual Studio' },
  { ext: 'props',    icon: '📘', risk: 'm', label: '📘 PROPS',       text: true, lang: 'MSBuild' },
  { ext: 'targets',  icon: '📘', risk: 'm', label: '📘 TARGETS',     text: true, lang: 'MSBuild' },
  { ext: 'xaml',     icon: '📘', risk: 'm', label: '📘 XAML',        text: true, lang: 'XAML' },
  { ext: 'resx',     icon: '📘', risk: 'm', label: '📘 RESX',        text: true, lang: 'XML' },

  // F# / VB
  { ext: 'fs',       icon: '📘', risk: 'm', label: '📘 F#',          text: true, lang: 'F#' },
  { ext: 'fsproj',   icon: '📘', risk: 'm', label: '📘 FSPROJ',      text: true, lang: 'MSBuild' },
  { ext: 'fsx',      icon: '📘', risk: 'm', label: '📘 FSX',         text: true, lang: 'F#' },
  { ext: 'vb',       icon: '📘', risk: 'm', label: '📘 VB',          text: true, lang: 'Visual Basic' },
  { ext: 'vbproj',   icon: '📘', risk: 'm', label: '📘 VBPROJ',      text: true, lang: 'MSBuild' },

  // IL / Assembly
  { ext: 'il',       icon: '📘', risk: 'm', label: '📘 IL',          text: true, lang: 'IL Assembly' },
  { ext: 'asm',      icon: '📘', risk: 'm', label: '📘 ASM',         text: true, lang: 'Assembly' },
  { ext: 's',        icon: '📘', risk: 'm', label: '📘 S',           text: true, lang: 'Assembly' },

  // C / C++
  { ext: 'c',        icon: '⚙️', risk: 'm', label: '⚙️ C',           text: true, lang: 'C' },
  { ext: 'h',        icon: '⚙️', risk: 'l', label: 'ℹ H',            text: true, lang: 'C/C++ Header' },
  { ext: 'cpp',      icon: '⚙️', risk: 'm', label: '⚙️ C++',         text: true, lang: 'C++' },
  { ext: 'cc',       icon: '⚙️', risk: 'm', label: '⚙️ CC',          text: true, lang: 'C++' },
  { ext: 'cxx',      icon: '⚙️', risk: 'm', label: '⚙️ CXX',         text: true, lang: 'C++' },
  { ext: 'hpp',      icon: '⚙️', risk: 'l', label: 'ℹ HPP',          text: true, lang: 'C++ Header' },
  { ext: 'hh',       icon: '⚙️', risk: 'l', label: 'ℹ HH',           text: true, lang: 'C++ Header' },

  // Rust / Go / Swift / Kotlin / Dart
  { ext: 'rs',       icon: '🦀', risk: 'm', label: '🦀 RS',          text: true, lang: 'Rust' },
  { ext: 'go',       icon: '🐹', risk: 'm', label: '🐹 GO',          text: true, lang: 'Go' },
  { ext: 'swift',    icon: '🍎', risk: 'm', label: '🍎 SWIFT',       text: true, lang: 'Swift' },
  { ext: 'kt',       icon: '🟣', risk: 'm', label: '🟣 KT',          text: true, lang: 'Kotlin' },
  { ext: 'kts',      icon: '🔧', risk: 'h', label: '🔧 KTS',         text: true, lang: 'Kotlin' },
  { ext: 'dart',     icon: '🎯', risk: 'm', label: '🎯 DART',        text: true, lang: 'Dart' },

  // Python / Ruby / PHP / Perl / Lua
  { ext: 'py',       icon: '🐍', risk: 'm', label: '🐍 PY',          text: true, lang: 'Python' },
  { ext: 'pyi',      icon: '🐍', risk: 'm', label: '🐍 PYI',         text: true, lang: 'Python' },
  { ext: 'rb',       icon: '💎', risk: 'm', label: '💎 RB',          text: true, lang: 'Ruby' },
  { ext: 'php',      icon: '🐘', risk: 'm', label: '🐘 PHP',         text: true, lang: 'PHP' },
  { ext: 'pl',       icon: '🐪', risk: 'm', label: '🐪 PL',          text: true, lang: 'Perl' },
  { ext: 'pm',       icon: '🐪', risk: 'm', label: '🐪 PM',          text: true, lang: 'Perl' },
  { ext: 'lua',      icon: '🌙', risk: 'm', label: '🌙 LUA',         text: true, lang: 'Lua' },

  // Java / Scala / Groovy / Clojure
  { ext: 'java',     icon: '☕', risk: 'm', label: '☕ JAVA',        text: true, lang: 'Java' },
  { ext: 'scala',    icon: '🔴', risk: 'm', label: '🔴 SCALA',       text: true, lang: 'Scala' },
  { ext: 'groovy',   icon: '🎸', risk: 'm', label: '🎸 GROOVY',      text: true, lang: 'Groovy' },
  { ext: 'clj',      icon: '🌿', risk: 'm', label: '🌿 CLJ',         text: true, lang: 'Clojure' },

  // JavaScript / TypeScript
  { ext: 'js',       icon: '📜', risk: 'm', label: '📜 JS',          text: true, lang: 'JavaScript' },
  { ext: 'mjs',      icon: '📜', risk: 'm', label: '📜 MJS',         text: true, lang: 'JavaScript' },
  { ext: 'cjs',      icon: '📜', risk: 'm', label: '📜 CJS',         text: true, lang: 'JavaScript' },
  { ext: 'jsx',      icon: '📙', risk: 'm', label: '📙 JSX',         text: true, lang: 'JSX' },
  { ext: 'ts',       icon: '📘', risk: 'm', label: '📘 TS',          text: true, lang: 'TypeScript' },
  { ext: 'mts',      icon: '📘', risk: 'm', label: '📘 MTS',         text: true, lang: 'TypeScript' },
  { ext: 'cts',      icon: '📘', risk: 'm', label: '📘 CTS',         text: true, lang: 'TypeScript' },
  { ext: 'tsx',      icon: '📘', risk: 'm', label: '📘 TSX',         text: true, lang: 'TSX' },

  // Frameworks JS
  { ext: 'vue',      icon: '🟢', risk: 'm', label: '🟢 VUE',         text: true, lang: 'Vue' },
  { ext: 'svelte',   icon: '🔥', risk: 'm', label: '🔥 SVELTE',      text: true, lang: 'Svelte' },
  { ext: 'astro',    icon: '🚀', risk: 'm', label: '🚀 ASTRO',       text: true, lang: 'Astro' },

  // HTML / CSS
  { ext: 'html',     icon: '🌐', risk: 'm', label: '🌐 HTML',        text: true, lang: 'HTML' },
  { ext: 'htm',      icon: '🌐', risk: 'm', label: '🌐 HTM',         text: true, lang: 'HTML' },
  { ext: 'css',      icon: '🎨', risk: 'l', label: '🎨 CSS',         text: true, lang: 'CSS' },
  { ext: 'scss',     icon: '🎨', risk: 'l', label: '🎨 SCSS',        text: true, lang: 'SCSS' },
  { ext: 'sass',     icon: '🎨', risk: 'l', label: '🎨 SASS',        text: true, lang: 'Sass' },
  { ext: 'less',     icon: '🎨', risk: 'l', label: '🎨 LESS',        text: true, lang: 'Less' },
  { ext: 'styl',     icon: '🎨', risk: 'l', label: '🎨 STYL',        text: true, lang: 'Stylus' },

  // R / Julia / Haskell / Elixir / Erlang
  { ext: 'r',        icon: '📈', risk: 'm', label: '📈 R',           text: true, lang: 'R' },
  { ext: 'jl',       icon: '🔬', risk: 'm', label: '🔬 JL',          text: true, lang: 'Julia' },
  { ext: 'hs',       icon: '🎓', risk: 'm', label: '🎓 HS',          text: true, lang: 'Haskell' },
  { ext: 'ex',       icon: '💧', risk: 'm', label: '💧 EX',          text: true, lang: 'Elixir' },
  { ext: 'exs',      icon: '💧', risk: 'm', label: '💧 EXS',         text: true, lang: 'Elixir' },
  { ext: 'erl',      icon: '📡', risk: 'm', label: '📡 ERL',         text: true, lang: 'Erlang' },

  // Shell / Scripts
  { ext: 'sh',       icon: '🏗️', risk: 'h', label: '🏗️ SH',         text: true, lang: 'Shell' },
  { ext: 'bash',     icon: '🏗️', risk: 'h', label: '🏗️ BASH',        text: true, lang: 'Bash' },
  { ext: 'zsh',      icon: '🏗️', risk: 'h', label: '🏗️ ZSH',         text: true, lang: 'Zsh' },
  { ext: 'fish',     icon: '🏗️', risk: 'h', label: '🏗️ FISH',        text: true, lang: 'Fish' },
  { ext: 'ps1',      icon: '🏗️', risk: 'h', label: '🏗️ PS1',         text: true, lang: 'PowerShell' },
  { ext: 'psd1',     icon: '📘', risk: 'm', label: '📘 PSD1',        text: true, lang: 'PowerShell' },
  { ext: 'psm1',     icon: '📘', risk: 'm', label: '📘 PSM1',        text: true, lang: 'PowerShell' },
  { ext: 'bat',      icon: '🏗️', risk: 'h', label: '🏗️ BAT',         text: true, lang: 'Batch' },
  { ext: 'cmd',      icon: '🏗️', risk: 'h', label: '🏗️ CMD',         text: true, lang: 'CMD' },

  // SQL / GraphQL / Proto
  { ext: 'sql',      icon: '🗄️', risk: 'c', label: '🗄️ SQL',        text: true, lang: 'SQL' },
  { ext: 'graphql',  icon: '🔷', risk: 'm', label: '🔷 GRAPHQL',     text: true, lang: 'GraphQL' },
  { ext: 'gql',      icon: '🔷', risk: 'm', label: '🔷 GQL',         text: true, lang: 'GraphQL' },
  { ext: 'proto',    icon: '🔷', risk: 'm', label: '🔷 PROTO',       text: true, lang: 'Protobuf' },

  // ═══════════════════════════════════════════════════
  // 2. CONFIGURACIÓN Y DATOS (texto)
  // ═══════════════════════════════════════════════════

  { ext: 'json',     icon: '🌐', risk: 'm', label: '🌐 JSON',        text: true, lang: 'JSON' },
  { ext: 'jsonc',    icon: '🌐', risk: 'm', label: '🌐 JSONC',       text: true, lang: 'JSONC' },
  { ext: 'json5',    icon: '🌐', risk: 'm', label: '🌐 JSON5',       text: true, lang: 'JSON5' },
  { ext: 'yaml',     icon: '📋', risk: 'm', label: '📋 YAML',        text: true, lang: 'YAML' },
  { ext: 'yml',      icon: '📋', risk: 'm', label: '📋 YML',         text: true, lang: 'YAML' },
  { ext: 'toml',     icon: '📋', risk: 'm', label: '📋 TOML',        text: true, lang: 'TOML' },
  { ext: 'xml',      icon: '🔧', risk: 'h', label: '🔧 XML',         text: true, lang: 'XML' },
  { ext: 'ini',      icon: '⚙️', risk: 'm', label: '⚙️ INI',         text: true, lang: 'INI' },
  { ext: 'cfg',      icon: '⚙️', risk: 'm', label: '⚙️ CFG',         text: true, lang: 'Config' },
  { ext: 'conf',     icon: '⚙️', risk: 'm', label: '⚙️ CONF',        text: true, lang: 'Config' },
  { ext: 'env',      icon: '🔑', risk: 'c', label: '🔑 ENV',         text: true, lang: 'Dotenv' },
  { ext: 'properties', icon: '⚙️', risk: 'h', label: '⚙️ PROPS',     text: true, lang: 'Properties' },
  { ext: 'csv',      icon: '📊', risk: 'm', label: '📊 CSV',         text: true, lang: 'CSV' },
  { ext: 'tsv',      icon: '📊', risk: 'm', label: '📊 TSV',         text: true, lang: 'TSV' },

  // ═══════════════════════════════════════════════════
  // 3. DOCUMENTACIÓN (texto)
  // ═══════════════════════════════════════════════════

  { ext: 'md',       icon: '📜', risk: 'l', label: '📜 MD',          text: true, lang: 'Markdown' },
  { ext: 'markdown', icon: '📜', risk: 'l', label: '📜 MARKDOWN',    text: true, lang: 'Markdown' },
  { ext: 'mdx',      icon: '📜', risk: 'l', label: '📜 MDX',         text: true, lang: 'MDX' },
  { ext: 'txt',      icon: '📄', risk: 'l', label: '📄 TXT',         text: true, lang: 'Texto plano' },
  { ext: 'rst',      icon: '📜', risk: 'l', label: '📜 RST',         text: true, lang: 'reStructuredText' },
  { ext: 'adoc',     icon: '📜', risk: 'l', label: '📜 ADOC',        text: true, lang: 'AsciiDoc' },
  { ext: 'tex',      icon: '📜', risk: 'l', label: '📜 TEX',         text: true, lang: 'LaTeX' },
  { ext: 'log',      icon: '📄', risk: 'l', label: '📄 LOG',         text: true, lang: 'Log' },

  // ═══════════════════════════════════════════════════
  // 4. SVG / IMÁGENES VECTORIALES (texto)
  // ═══════════════════════════════════════════════════

  { ext: 'svg',      icon: '🎨', risk: 'l', label: '🎨 SVG',         text: true, lang: 'SVG' },

  // ═══════════════════════════════════════════════════
  // 5. INFRAESTRUCTURA / DEVOPS (texto)
  // ═══════════════════════════════════════════════════

  { ext: 'dockerfile', icon: '🐳', risk: 'h', label: '🐳 DOCKERFILE', text: true, lang: 'Dockerfile' },
  { ext: 'tf',       icon: '🏗️', risk: 'h', label: '🏗️ TF',         text: true, lang: 'Terraform' },
  { ext: 'tfvars',   icon: '🏗️', risk: 'h', label: '🏗️ TFVARS',      text: true, lang: 'Terraform' },
  { ext: 'hcl',      icon: '🏗️', risk: 'h', label: '🏗️ HCL',        text: true, lang: 'HCL' },
  { ext: 'makefile', icon: '🏗️', risk: 'm', label: '🏗️ MAKE',        text: true, lang: 'Makefile' },
  { ext: 'cmake',    icon: '🏗️', risk: 'm', label: '🏗️ CMAKE',       text: true, lang: 'CMake' },
  { ext: 'gradle',   icon: '🔧', risk: 'h', label: '🔧 GRADLE',      text: true, lang: 'Gradle' },
  { ext: 'lock',     icon: '🔒', risk: 'l', label: '🔒 LOCK',        text: true, lang: 'Lockfile' },
  { ext: 'sum',      icon: '🔒', risk: 'l', label: '🔒 SUM',         text: true, lang: 'Go Sum' },

  // ═══════════════════════════════════════════════════
  // 6. GIT (texto)
  // ═══════════════════════════════════════════════════

  { ext: 'gitignore',    icon: '🚫', risk: 'l', label: '🚫 GITIGNORE',    text: true, lang: 'Git' },
  { ext: 'gitattributes', icon: '🚫', risk: 'l', label: '🚫 GITATTR',     text: true, lang: 'Git' },
  { ext: 'gitmodules',   icon: '🚫', risk: 'l', label: '🚫 GITMODULES',   text: true, lang: 'Git' },
  { ext: 'editorconfig', icon: '⚙️', risk: 'l', label: '⚙️ EDITORCONFIG', text: true, lang: 'EditorConfig' },

  // ═══════════════════════════════════════════════════
  // 7. BINARIOS NO LEGIBLES (no van a textExtensions)
  // ═══════════════════════════════════════════════════

  // Ejecutables / Bibliotecas
  { ext: 'exe',      icon: '⚙️', risk: 'h', label: '⚙️ EXE',         text: false },
  { ext: 'dll',      icon: '🔩', risk: 'h', label: '🔩 DLL',         text: false },
  { ext: 'so',       icon: '🔩', risk: 'h', label: '🔩 SO',          text: false },
  { ext: 'dylib',    icon: '🔩', risk: 'h', label: '🔩 DYLIB',       text: false },
  { ext: 'a',        icon: '🔩', risk: 'h', label: '🔩 A',           text: false },
  { ext: 'lib',      icon: '🔩', risk: 'h', label: '🔩 LIB',         text: false },
  { ext: 'o',        icon: '🔩', risk: 'h', label: '🔩 O',           text: false },
  { ext: 'obj',      icon: '🔩', risk: 'h', label: '🔩 OBJ',         text: false },
  { ext: 'msi',      icon: '⚙️', risk: 'h', label: '⚙️ MSI',         text: false },
  { ext: 'com',      icon: '⚙️', risk: 'h', label: '⚙️ COM',         text: false },
  { ext: 'app',      icon: '⚙️', risk: 'h', label: '⚙️ APP',         text: false },
  { ext: 'deb',      icon: '⚙️', risk: 'h', label: '⚙️ DEB',         text: false },
  { ext: 'rpm',      icon: '⚙️', risk: 'h', label: '⚙️ RPM',         text: false },
  { ext: 'apk',      icon: '📱', risk: 'h', label: '📱 APK',         text: false },
  { ext: 'ipa',      icon: '📱', risk: 'h', label: '📱 IPA',         text: false },
  { ext: 'wasm',     icon: '⚙️', risk: 'h', label: '⚙️ WASM',        text: false },
  { ext: 'wat',      icon: '⚙️', risk: 'm', label: '⚙️ WAT',         text: false },

  // Datos binarios
  { ext: 'bin',      icon: '🗃️', risk: 'm', label: '🗃️ BIN',         text: false },
  { ext: 'dat',      icon: '🗃️', risk: 'm', label: '🗃️ DAT',         text: false },
  { ext: 'data',     icon: '🗃️', risk: 'm', label: '🗃️ DATA',        text: false },
  { ext: 'db',       icon: '🗃️', risk: 'm', label: '🗃️ DB',          text: false },
  { ext: 'sqlite',   icon: '🗃️', risk: 'm', label: '🗃️ SQLITE',      text: false },
  { ext: 'sqlite3',  icon: '🗃️', risk: 'm', label: '🗃️ SQLITE3',     text: false },
  { ext: 'mdb',      icon: '🗃️', risk: 'm', label: '🗃️ MDB',         text: false },
  { ext: 'iso',      icon: '💾', risk: 'm', label: '💾 ISO',         text: false },
  { ext: 'img',      icon: '💾', risk: 'm', label: '💾 IMG',         text: false },
  { ext: 'dmg',      icon: '💾', risk: 'm', label: '💾 DMG',         text: false },
  { ext: 'vmdk',     icon: '💾', risk: 'm', label: '💾 VMDK',        text: false },
  { ext: 'vhd',      icon: '💾', risk: 'm', label: '💾 VHD',         text: false },
  { ext: 'vhdx',     icon: '💾', risk: 'm', label: '💾 VHDX',        text: false },

  // Serializados / Modelos
  { ext: 'parquet',  icon: '📊', risk: 'm', label: '📊 PARQUET',     text: false },
  { ext: 'avro',     icon: '📊', risk: 'm', label: '📊 AVRO',        text: false },
  { ext: 'orc',      icon: '📊', risk: 'm', label: '📊 ORC',         text: false },
  { ext: 'pkl',      icon: '📊', risk: 'm', label: '📊 PICKLE',      text: false },
  { ext: 'npy',      icon: '📊', risk: 'm', label: '📊 NUMPY',       text: false },
  { ext: 'npz',      icon: '📊', risk: 'm', label: '📊 NUMPY',       text: false },
  { ext: 'h5',       icon: '📊', risk: 'm', label: '📊 HDF5',        text: false },
  { ext: 'hdf5',     icon: '📊', risk: 'm', label: '📊 HDF5',        text: false },
  { ext: 'mat',      icon: '📊', risk: 'm', label: '📊 MATLAB',      text: false },
  { ext: 'tflite',   icon: '🧠', risk: 'm', label: '🧠 TFLITE',      text: false },
  { ext: 'onnx',     icon: '🧠', risk: 'm', label: '🧠 ONNX',        text: false },
  { ext: 'pt',       icon: '🧠', risk: 'm', label: '🧠 PT',          text: false },
  { ext: 'pth',      icon: '🧠', risk: 'm', label: '🧠 PTH',         text: false },
  { ext: 'pb',       icon: '🧠', risk: 'm', label: '🧠 PB',          text: false },
  { ext: 'safetensors', icon: '🧠', risk: 'm', label: '🧠 SAFETENSORS', text: false },
  { ext: 'gguf',     icon: '🧠', risk: 'm', label: '🧠 GGUF',        text: false },

  // Imágenes
  { ext: 'png',      icon: '🖼️', risk: 'l', label: '🖼️ PNG',         text: false },
  { ext: 'jpg',      icon: '🖼️', risk: 'l', label: '🖼️ JPG',         text: false },
  { ext: 'jpeg',     icon: '🖼️', risk: 'l', label: '🖼️ JPEG',        text: false },
  { ext: 'gif',      icon: '🖼️', risk: 'l', label: '🖼️ GIF',         text: false },
  { ext: 'webp',     icon: '🖼️', risk: 'l', label: '🖼️ WEBP',        text: false },
  { ext: 'bmp',      icon: '🖼️', risk: 'l', label: '🖼️ BMP',         text: false },
  { ext: 'ico',      icon: '🖼️', risk: 'l', label: '🖼️ ICO',         text: false },
  { ext: 'tif',      icon: '🖼️', risk: 'l', label: '🖼️ TIF',         text: false },
  { ext: 'tiff',     icon: '🖼️', risk: 'l', label: '🖼️ TIFF',        text: false },
  { ext: 'avif',     icon: '🖼️', risk: 'l', label: '🖼️ AVIF',        text: false },
  { ext: 'heic',     icon: '🖼️', risk: 'l', label: '🖼️ HEIC',        text: false },
  { ext: 'psd',      icon: '🎨', risk: 'l', label: '🎨 PSD',         text: false },
  { ext: 'ai',       icon: '🎨', risk: 'l', label: '🎨 AI',          text: false },
  { ext: 'eps',      icon: '🎨', risk: 'l', label: '🎨 EPS',         text: false },

  // Documentos
  { ext: 'pdf',      icon: '📕', risk: 'l', label: '📕 PDF',         text: false },
  { ext: 'doc',      icon: '📘', risk: 'l', label: '📘 DOC',         text: false },
  { ext: 'docx',     icon: '📘', risk: 'l', label: '📘 DOCX',        text: false },
  { ext: 'xls',      icon: '📗', risk: 'l', label: '📗 XLS',         text: false },
  { ext: 'xlsx',     icon: '📗', risk: 'l', label: '📗 XLSX',        text: false },
  { ext: 'ppt',      icon: '📙', risk: 'l', label: '📙 PPT',         text: false },
  { ext: 'pptx',     icon: '📙', risk: 'l', label: '📙 PPTX',        text: false },

  // Audio
  { ext: 'mp3',      icon: '🎵', risk: 'l', label: '🎵 MP3',         text: false },
  { ext: 'wav',      icon: '🎵', risk: 'l', label: '🎵 WAV',         text: false },
  { ext: 'ogg',      icon: '🎵', risk: 'l', label: '🎵 OGG',         text: false },
  { ext: 'flac',     icon: '🎵', risk: 'l', label: '🎵 FLAC',        text: false },
  { ext: 'm4a',      icon: '🎵', risk: 'l', label: '🎵 M4A',         text: false },
  { ext: 'aac',      icon: '🎵', risk: 'l', label: '🎵 AAC',         text: false },

  // Video
  { ext: 'mp4',      icon: '🎬', risk: 'l', label: '🎬 MP4',         text: false },
  { ext: 'webm',     icon: '🎬', risk: 'l', label: '🎬 WEBM',        text: false },
  { ext: 'mov',      icon: '🎬', risk: 'l', label: '🎬 MOV',         text: false },
  { ext: 'avi',      icon: '🎬', risk: 'l', label: '🎬 AVI',         text: false },
  { ext: 'mkv',      icon: '🎬', risk: 'l', label: '🎬 MKV',         text: false },
  { ext: 'flv',      icon: '🎬', risk: 'l', label: '🎬 FLV',         text: false },

  // Archivos comprimidos
  { ext: 'zip',      icon: '📦', risk: 'l', label: '📦 ZIP',         text: false },
  { ext: 'rar',      icon: '📦', risk: 'l', label: '📦 RAR',         text: false },
  { ext: '7z',       icon: '📦', risk: 'l', label: '📦 7Z',          text: false },
  { ext: 'tar',      icon: '📦', risk: 'l', label: '📦 TAR',         text: false },
  { ext: 'gz',       icon: '📦', risk: 'l', label: '📦 GZ',          text: false },
  { ext: 'bz2',      icon: '📦', risk: 'l', label: '📦 BZ2',         text: false },
  { ext: 'xz',       icon: '📦', risk: 'l', label: '📦 XZ',          text: false },

  // Fuentes
  { ext: 'ttf',      icon: '🔤', risk: 'l', label: '🔤 TTF',         text: false },
  { ext: 'otf',      icon: '🔤', risk: 'l', label: '🔤 OTF',         text: false },
  { ext: 'woff',     icon: '🔤', risk: 'l', label: '🔤 WOFF',        text: false },
  { ext: 'woff2',    icon: '🔤', risk: 'l', label: '🔤 WOFF2',       text: false },

  // Certificados / Licencias / Claves
  { ext: 'pfx',      icon: '🛑', risk: 'c', label: '🛑 PFX',         text: false },
  { ext: 'p12',      icon: '🛑', risk: 'c', label: '🛑 P12',         text: false },
  { ext: 'pem',      icon: '🛑', risk: 'c', label: '🛑 PEM',         text: false },
  { ext: 'cer',      icon: '🛑', risk: 'c', label: '🛑 CER',         text: false },
  { ext: 'crt',      icon: '🛑', risk: 'c', label: '🛑 CRT',         text: false },
  { ext: 'der',      icon: '🛑', risk: 'c', label: '🛑 DER',         text: false },
  { ext: 'key',      icon: '📛', risk: 'c', label: '📛 KEY',         text: false },
  { ext: 'pub',      icon: '📛', risk: 'c', label: '📛 PUB',         text: false },
  { ext: 'sig',      icon: '🛑', risk: 'c', label: '🛑 SIG',         text: false },
  { ext: 'snk',      icon: '📛', risk: 'c', label: '📛 SNK',         text: false },
  { ext: 'lic',      icon: '🚫', risk: 'c', label: '🚫 LIC',         text: false },
  { ext: 'license',  icon: '🚫', risk: 'c', label: '🚫 LICENSE',     text: false },
  { ext: 'eula',     icon: '🚫', risk: 'c', label: '🚫 EULA',        text: false },
  { ext: 'nfo',      icon: '🚫', risk: 'c', label: '🚫 NFO',         text: false },
  { ext: 'slm',      icon: '📛', risk: 'c', label: '📛 SLM',         text: false },
  { ext: 'vlk',      icon: '📛', risk: 'c', label: '📛 VLK',         text: false },

  // Otros
  { ext: 'pdb',      icon: '🛑', risk: 'm', label: '🛑 PDB',         text: false },
  { ext: 'map',      icon: '📜', risk: 'l', label: '📜 MAP',         text: true, lang: 'Source Map' },
  { ext: 'd.ts',     icon: '📘', risk: 'm', label: '📘 D.TS',        text: true, lang: 'TypeScript' },
  { ext: 'version',  icon: '📄', risk: 'l', label: '📄 VERSION',     text: true, lang: 'Version' },
];

// ═══════════════════════════════════════════════════════
// APLICAR CIMIENTO
// ═══════════════════════════════════════════════════════

function apply({ dryRun, backup }) {
  log('── Aplicando CIMIENTO COMPLETO a classify.json ──', 'bold');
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

  let added = 0;
  let updated = 0;
  let textAdded = 0;

  for (const e of FOUNDATION) {
    const entry = { icon: e.icon, risk: e.risk, label: e.label };

    if (!(e.ext in cfg.extensions)) {
      cfg.extensions[e.ext] = entry;
      added++;
    } else {
      const cur = cfg.extensions[e.ext];
      if (cur.label !== e.label || cur.icon !== e.icon || cur.risk !== e.risk) {
        cfg.extensions[e.ext] = entry;
        updated++;
      }
    }

    if (e.text && !cfg.textExtensions.includes(e.ext)) {
      cfg.textExtensions.push(e.ext);
      textAdded++;
    }
  }

  log(`  Nuevas extensiones: ${added}`, 'green');
  log(`  Actualizadas: ${updated}`, 'yellow');
  log(`  Añadidas a textExtensions: ${textAdded}`, 'green');
  console.log('');
  log(`  📊 Total extensions: ${Object.keys(cfg.extensions).length}`, 'cyan');
  log(`  📊 Total textExtensions: ${cfg.textExtensions.length}`, 'cyan');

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
}

// ═══════════════════════════════════════════════════════
// VERIFICAR
// ═══════════════════════════════════════════════════════

function verify() {
  log('── Verificando CIMIENTO ──', 'bold');
  console.log('');

  if (!fs.existsSync(CLASSIFY)) {
    log(`❌ No existe: ${CLASSIFY}`, 'red');
    return;
  }

  const cfg = JSON.parse(fs.readFileSync(CLASSIFY, 'utf8'));
  const exts = cfg.extensions || {};
  const texts = cfg.textExtensions || [];

  // Contar por categoría
  const groups = {
    'C# / .NET':      ['cs', 'csproj', 'sln', 'slnx', 'props', 'targets', 'xaml', 'resx'],
    'F# / VB':        ['fs', 'fsproj', 'fsx', 'vb', 'vbproj'],
    'IL / Assembly':  ['il', 'asm', 's'],
    'C / C++':        ['c', 'h', 'cpp', 'cc', 'cxx', 'hpp', 'hh'],
    'Rust / Go':      ['rs', 'go'],
    'Swift / Kotlin': ['swift', 'kt', 'kts', 'dart'],
    'Python / Ruby':  ['py', 'pyi', 'rb', 'php', 'pl', 'pm', 'lua'],
    'Java / JVM':     ['java', 'scala', 'groovy', 'clj'],
    'JS / TS':        ['js', 'mjs', 'cjs', 'jsx', 'ts', 'mts', 'cts', 'tsx'],
    'Web':            ['html', 'htm', 'css', 'scss', 'sass', 'less', 'styl', 'vue', 'svelte', 'astro'],
    'Shell / Scripts':['sh', 'bash', 'zsh', 'fish', 'ps1', 'psd1', 'psm1', 'bat', 'cmd'],
    'SQL / GraphQL':  ['sql', 'graphql', 'gql', 'proto'],
    'Config / Data':  ['json', 'jsonc', 'json5', 'yaml', 'yml', 'toml', 'xml', 'ini', 'cfg', 'conf', 'env', 'properties', 'csv', 'tsv'],
    'Docs':           ['md', 'markdown', 'mdx', 'txt', 'rst', 'adoc', 'tex', 'log'],
    'SVG':            ['svg'],
    'DevOps':         ['dockerfile', 'tf', 'tfvars', 'hcl', 'makefile', 'cmake', 'gradle', 'lock', 'sum'],
    'Git':            ['gitignore', 'gitattributes', 'gitmodules', 'editorconfig'],
    'Binarios':       ['exe', 'dll', 'so', 'dylib', 'a', 'lib', 'o', 'obj', 'msi', 'com', 'app', 'deb', 'rpm', 'apk', 'ipa', 'wasm', 'wat'],
    'Datos':          ['bin', 'dat', 'data', 'db', 'sqlite', 'sqlite3', 'mdb', 'iso', 'img', 'dmg', 'vmdk', 'vhd', 'vhdx'],
    'Modelos':        ['parquet', 'avro', 'orc', 'pkl', 'npy', 'npz', 'h5', 'hdf5', 'mat', 'tflite', 'onnx', 'pt', 'pth', 'pb', 'safetensors', 'gguf'],
    'Imágenes':       ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico', 'tif', 'tiff', 'avif', 'heic', 'psd', 'ai', 'eps'],
    'Docs binarios':  ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'],
    'Audio / Video':  ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'mp4', 'webm', 'mov', 'avi', 'mkv', 'flv'],
    'Archivos':       ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz'],
    'Fuentes':        ['ttf', 'otf', 'woff', 'woff2'],
    'Certificados':   ['pfx', 'p12', 'pem', 'cer', 'crt', 'der', 'key', 'pub', 'sig', 'snk', 'lic', 'license', 'eula', 'nfo', 'slm', 'vlk'],
  };

  let totalOk = 0;
  let totalMissing = 0;

  for (const [group, extsInGroup] of Object.entries(groups)) {
    const missing = extsInGroup.filter(e => !(e in exts));
    if (missing.length === 0) {
      totalOk++;
      log(`  ✅ ${group.padEnd(20)} ${extsInGroup.length}/${extsInGroup.length}`, 'green');
    } else {
      totalMissing++;
      log(`  ⚠️  ${group.padEnd(20)} ${extsInGroup.length - missing.length}/${extsInGroup.length} (faltan: ${missing.join(', ')})`, 'yellow');
    }
  }

  console.log('');
  log(`  📊 Total extensions: ${Object.keys(exts).length}`, 'cyan');
  log(`  📊 Total textExtensions: ${texts.length}`, 'cyan');
  console.log('');

  if (totalMissing === 0) {
    log('  ✅ CIMIENTO COMPLETO. classify.json es el cimiento de STARWARS.', 'green');
  } else {
    log(`  ⚠️  ${totalMissing} grupos incompletos. Ejecuta: node DirFoundation.cjs`, 'yellow');
  }
}

// ═══════════════════════════════════════════════════════
// ESTADÍSTICAS
// ═══════════════════════════════════════════════════════

function stats() {
  log('── Estadísticas del CIMIENTO ──', 'bold');
  console.log('');

  if (!fs.existsSync(CLASSIFY)) {
    log(`❌ No existe: ${CLASSIFY}`, 'red');
    return;
  }

  const cfg = JSON.parse(fs.readFileSync(CLASSIFY, 'utf8'));
  const exts = cfg.extensions || {};
  const texts = cfg.textExtensions || [];

  const textCount = Object.keys(exts).filter(e => texts.includes(e)).length;
  const binaryCount = Object.keys(exts).length - textCount;

  log(`  📊 Total extensions: ${Object.keys(exts).length}`, 'cyan');
  log(`  📖 Texto (legibles): ${textCount}`, 'green');
  log(`  🛑 Binarios (no legibles): ${binaryCount}`, 'yellow');
  console.log('');

  // Riesgo
  const byRisk = { c: 0, h: 0, m: 0, l: 0 };
  for (const [ext, info] of Object.entries(exts)) {
    if (info.risk && byRisk[info.risk] !== undefined) byRisk[info.risk]++;
  }
  log('  Riesgo:', 'bold');
  log(`    🔥🔥 CRITICAL: ${byRisk.c}`, 'red');
  log(`    🔥 HIGH:     ${byRisk.h}`, 'yellow');
  log(`    ⚠️  MEDIUM:   ${byRisk.m}`, 'cyan');
  log(`    ℹ️  LOW:      ${byRisk.l}`, 'green');
  console.log('');

  // Idiomas
  const byLang = {};
  for (const e of FOUNDATION) {
    if (e.lang) {
      byLang[e.lang] = (byLang[e.lang] || 0) + 1;
    }
  }
  log('  Idiomas (top 20):', 'bold');
  for (const [lang, count] of Object.entries(byLang).sort((a, b) => b[1] - a[1]).slice(0, 20)) {
    log(`    ${lang.padEnd(25)} ${count}`, 'gray');
  }
}

// ═══════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════

function restore() {
  const bak = CLASSIFY + '.bak';
  if (!fs.existsSync(bak)) {
    log('  ⚠️  No hay backup para restaurar.', 'yellow');
    return;
  }
  fs.copyFileSync(bak, CLASSIFY);
  log('  ✅ Restaurado: classify.json', 'green');
}

function main() {
  banner();
  const args = parseArgs();

  if (args.help) return showHelp();
  if (args.restore) return restore();
  if (args.verify) return verify();
  if (args.stats) return stats();

  apply({ dryRun: args.dryRun, backup: args.backup });

  if (!args.dryRun && !args.verify) {
    console.log('');
    log('Próximos pasos:', 'bold');
    log('  1. Ctrl+Shift+R en el navegador', 'gray');
    log('  2. Recargar carpeta en la app', 'gray');
    log('  3. Click en .cs → debe mostrar C#', 'gray');
    log('  4. Click en .il → debe mostrar IL Assembly', 'gray');
    log('  5. Click en .fs → debe mostrar F#', 'gray');
    log('  6. Click en .vb → debe mostrar VB', 'gray');
  }
}

main();