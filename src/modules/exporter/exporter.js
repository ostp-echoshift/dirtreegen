/* ═══════════════════════════════════════════════════════
   OSTP DevTool — Exporter Module (v1.3.0: selección fina + tokens + JSON)
   src/modules/exporter/exporter.js
   @echoShift · QUANTUM.qnu
═══════════════════════════════════════════════════════ */
import { State } from '../../core/state.js';
import { Events } from '../../core/events.js';
import { buildTreeStr } from '../tree/tree.js';
import { TPL_PS1_HEADER, TPL_OSTP_SEAL } from './templates.js';
import { ensureContentsLoaded, isText } from '../../ui/sidebar/sidebar.js';

const LANG_MAP = {
  '.json': 'json', '.py': 'python', '.ps1': 'powershell', '.md': 'markdown',
  '.html': 'html', '.css': 'css', '.js': 'javascript', '.txt': 'text',
  '.log': 'text', '.xml': 'xml', '.yaml': 'yaml', '.yml': 'yaml',
  '.toml': 'toml', '.svg': 'xml', '.kt': 'kotlin', '.kts': 'kotlin',
  '.java': 'java', '.sql': 'sql', '.sh': 'bash', '.bat': 'batch',
  '.cmd': 'batch', '.ts': 'typescript', '.tsx': 'typescript',
  '.jsx': 'javascript', '.vue': 'vue', '.php': 'php', '.c': 'c',
  '.cpp': 'cpp', '.rs': 'rust', '.go': 'go', '.rb': 'ruby',
  '.swift': 'swift', '.dart': 'dart', '.lua': 'lua', '.r': 'r',
  '.gradle': 'groovy', '.groovy': 'groovy', '.properties': 'properties',
  '.ini': 'ini', '.cfg': 'ini', '.csv': 'csv', '.env': 'bash',
  '.gitignore': 'text', '.cs': 'csharp', '.csproj': 'xml'
};

function getLangTag(filePath) {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  return LANG_MAP[ext] || '';
}

// ── Selección fina: filtros de extensión + exclusiones por archivo ──
export function getExportItems() {
  return State.idx.filter(item => {
    if (!State.allSelectMode && State.activeFilters.size > 0) {
      const ext = item.name.split('.').pop().toLowerCase();
      if (!State.activeFilters.has(ext)) return false;
    }
    return !State.exportExcluded.has(item.path);
  });
}

// Estimación pragmática para presupuesto de contexto LLM (no es tokenizer real)
export function estTokens(item) {
  return item.content ? Math.ceil(item.content.length / 4) : 0;
}

export function exportTotals(items) {
  let bytes = 0, tokens = 0, withContent = 0;
  for (const i of items) {
    bytes += i.file.size;
    tokens += estTokens(i);
    if (i.content && i.content.trim()) withContent++;
  }
  return { files: items.length, bytes, tokens, withContent };
}

function fmtKB(bytes) {
  return bytes >= 1024 * 1024
    ? (bytes / 1024 / 1024).toFixed(1) + 'MB'
    : (bytes / 1024).toFixed(1) + 'KB';
}

export function initExporter() {
  Events.on('export:md',    () => doExportMd());
  Events.on('export:txt',   () => doExportTxt());
  Events.on('export:ps1',   () => doExportPs1());
  Events.on('export:json',  () => doExportJson());
  Events.on('export:saveAs', ({ format, name }) => doExportSaveAs(format, name));
  Events.on('view:changed', ({ view }) => { if (view === 'export') renderExport(); });
  Events.on('filter:changed', () => { if (State.view === 'export') renderExport(); });
}

async function doExportSaveAs(format, name) {
  if (!State.treeRoot) {
    Events.emit('log:add', { type:'warn', msg:'⚠ Carga un proyecto antes de exportar' });
    return;
  }
  await ensureContentsLoaded();
  let content = '';
  let mimeType = 'text/plain';
  let ext = '.txt';

  if (format === 'md')       { content = buildMd();   mimeType = 'text/markdown';   ext = '.md'; }
  else if (format === 'txt') { content = buildTxt();  mimeType = 'text/plain';      ext = '.txt'; }
  else if (format === 'ps1') { content = buildPs1();  mimeType = 'text/plain';      ext = '.ps1'; }
  else if (format === 'json'){ content = buildJson(); mimeType = 'application/json'; ext = '.json'; }

  const fullFileName = name.endsWith(ext) ? name : name + ext;

  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: fullFileName,
        types: [{ description: 'OSTP Export', accept: { [mimeType]: [ext] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      Events.emit('log:add', { type:'ok', msg:`✓ Guardado: ${handle.name}` });
    } catch (err) {
      if (err.name !== 'AbortError') {
        Events.emit('log:add', { type:'err', msg:'✗ Error: ' + err.message });
      }
    }
  } else {
    saveFileFallback(content, fullFileName, mimeType);
    Events.emit('log:add', { type:'warn', msg:' Save As nativo no soportado — descarga estándar' });
  }
}

function saveFileFallback(c, n, t) {
  const b = new Blob([c], { type: t + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = n;
  a.click();
  URL.revokeObjectURL(a.href);
}

// Fence dinámico: si el contenido trae ``` (o más), el bloque usa más backticks
function fenceFor(content) {
  const runs = String(content).match(/`+/g) || [];
  const longest = runs.reduce((m, r) => Math.max(m, r.length), 0);
  return '`'.repeat(Math.max(3, longest + 1));
}

function placeholderFor(item) {
  return item.tooLarge
    ? `/* ⚠️ ARCHIVO DEMASIADO GRANDE — ${item.file.size} bytes (límite 2MB) */\n`
    : !isText(item.name)
      ? `/* ⚠️ ARCHIVO BINARIO — ${item.file.size} bytes */\n`
      : `/* ⚠️ ARCHIVO VACÍO — ${item.file.size} bytes */\n`;
}

export function buildMd() {
  const now = new Date().toLocaleString();
  const items = getExportItems();
  const totals = exportTotals(items);
  let s = '# Árbol de Directorios - Análisis Cuántico\n\n';
  s += `**Sistema:** QUANTUM.qnu Operation System  \n`;
  s += `**Generado:** ${now}  \n`;
  s += `**Tecnología:** OSTP @echoShift & Quantum Sys  \n`;
  s += `**Contexto:** ${totals.files} archivos · ${fmtKB(totals.bytes)} · ≈${totals.tokens.toLocaleString()} tokens (est. 4 chars/token)  \n\n`;
  const treeStr = buildTreeStr(State.treeRoot, '', true);
  const treeFence = fenceFor(treeStr);
  s += treeFence + 'console\n    ' + treeStr.replace(/\n/g, '\n    ') + treeFence + '\n\n';

  if (items.length) {
    s += '-\n\n';
    items.forEach(item => {
      const lang = getLangTag(item.path);
      const raw = item.content || '';
      const contentDisplay = raw.trim() ? raw : placeholderFor(item);
      const fence = fenceFor(contentDisplay);
      s += `### ${item.cl?.icon || '📄'} ${item.name}\n\n`;
      s += `\` ${item.path}\`\n\n`;
      s += fence + (lang || '') + '\n';
      s += contentDisplay + '\n' + fence + '\n\n';
      s += '                     ________________________________________\n';
      s += '              <!--████████████████ostp████████████████████-->\n\n';
    });
  }

  s += '\n          ________________________________________\n';
  s += '      <!--████████████████ostp████████████████████-->\n';
  return s;
}

export function buildTxt() {
  const now = new Date().toLocaleString();
  const totals = exportTotals(getExportItems());
  let s = `OSTP DevTool v1.3 · QUANTUM.qnu · @echoShift\n`;
  s += `Generado: ${now}\nArchivos: ${State.stats.total} · Directorios: ${State.stats.dirs}\n`;
  s += `Selección: ${totals.files} archivos · ${fmtKB(totals.bytes)} · ≈${totals.tokens.toLocaleString()} tokens\n\n`;
  s += buildTreeStr(State.treeRoot, '', true);
  s += '\n────────────────────────────────────────\nOSTP · @echoShift · Zapopan, Jalisco\n';
  return s;
}

export function buildPs1() {
  const now = new Date().toLocaleString();
  const items = getExportItems().filter(i => i.content && i.content.trim());
  let s = TPL_PS1_HEADER(State.project || 'project', now) + '\n\n';
  s += '# ESTRUCTURA DEL PROYECTO\n';
  s += buildTreeStr(State.treeRoot, '', true);
  s += `\n# CONTENIDO DE ARCHIVOS (${items.length} seleccionados)\n`;
  items.forEach(item => {
    s += `\n# ══ ${item.path} ══\n`;
    s += `Get-Content "${item.path.replace(/\//g, '\\')}" -Raw\n`;
    s += `<#\n${item.content}\n#>\n`;
  });
  s += TPL_OSTP_SEAL();
  return s;
}

function jsonTree(node) {
  const n = { name: node.name, type: node.type, path: node.path };
  if (node.type === 'file') {
    n.risk = node.cl?.risk || 'l';
    n.icon = node.cl?.icon || '📄';
  } else if (node.children) {
    n.children = node.children.map(jsonTree);
  }
  return n;
}

export function buildJson() {
  const items = getExportItems();
  const totals = exportTotals(items);
  const files = items.map(item => {
    const raw = item.content || '';
    const status = raw.trim() ? 'ok'
      : item.tooLarge ? 'too-large'
      : !isText(item.name) ? 'binary'
      : 'empty';
    return {
      path: item.path,
      name: item.name,
      icon: item.cl?.icon || '📄',
      risk: item.cl?.risk || 'l',
      bytes: item.file.size,
      lines: raw ? raw.split('\n').length : 0,
      estTokens: estTokens(item),
      status,
      content: status === 'ok' ? raw : null
    };
  });
  const report = {
    meta: {
      tool: 'OSTP DevTool',
      version: '1.3.0',
      system: 'QUANTUM.qnu',
      author: '@echoShift',
      generated: new Date().toISOString(),
      project: State.project,
      tokenEstimate: 'chars/4 (aproximado, no tokenizer real)',
      totals: {
        files: State.stats.total,
        dirs: State.stats.dirs,
        selected: totals.files,
        selectedBytes: totals.bytes,
        selectedEstTokens: totals.tokens
      }
    },
    tree: jsonTree(State.treeRoot),
    files
  };
  return JSON.stringify(report, null, 2);
}

// ── Vista EXPORT: estadísticas + selección fina + preview ──
async function renderExport() {
  const out = document.getElementById('output');
  if (!out || !State.treeRoot) return;
  await ensureContentsLoaded();
  out.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'v-export-wrap';

  const label = document.createElement('div');
  label.className = 'label';
  label.style.marginBottom = '10px';
  label.textContent = '→ ostp export --context';
  wrap.appendChild(label);

  const toolbar = document.createElement('div');
  toolbar.className = 'exp-toolbar';

  const stats = document.createElement('div');
  stats.className = 'exp-stats';
  toolbar.appendChild(stats);

  const actions = document.createElement('div');
  actions.className = 'exp-actions';
  const mkBtn = (txt, cls, fn, title) => {
    const b = document.createElement('button');
    b.className = cls;
    b.textContent = txt;
    if (title) b.title = title;
    b.addEventListener('click', fn);
    actions.appendChild(b);
    return b;
  };
  mkBtn('▣ Todos', 'chip-btn', () => { State.exportExcluded.clear(); refresh(); });
  mkBtn('▢ Ninguno', 'chip-btn', () => {
    getExportItems().forEach(i => State.exportExcluded.add(i.path));
    refresh();
  });
  mkBtn('⬇ MD', 'btn btn-primary btn-sm', () => Events.emit('export:md'), 'Descargar Markdown');
  mkBtn('⬇ TXT', 'btn btn-ghost btn-sm', () => Events.emit('export:txt'), 'Descargar texto plano');
  mkBtn('⬇ PS1', 'btn btn-ghost btn-sm', () => Events.emit('export:ps1'), 'Descargar PowerShell');
  mkBtn('⬇ JSON', 'btn btn-gold btn-sm', () => Events.emit('export:json'), 'Descargar JSON estructurado');
  toolbar.appendChild(actions);
  wrap.appendChild(toolbar);

  const list = document.createElement('div');
  list.className = 'exp-list';
  wrap.appendChild(list);

  const prevLabel = document.createElement('div');
  prevLabel.className = 'label';
  prevLabel.style.margin = '12px 0 8px';
  prevLabel.textContent = 'Vista previa MD';
  wrap.appendChild(prevLabel);

  const preview = document.createElement('div');
  preview.className = 'v-export';
  wrap.appendChild(preview);
  out.appendChild(wrap);

  function refresh() {
    const items = getExportItems();
    const totals = exportTotals(items);
    stats.textContent = `${totals.files}/${State.stats.total} archivos · ${fmtKB(totals.bytes)} · ≈${totals.tokens.toLocaleString()} tokens`;

    list.innerHTML = '';
    const frag = document.createDocumentFragment();
    // Lista base: los que pasan el filtro de extensión (la exclusión fina se marca encima)
    const base = State.idx.filter(item => {
      if (State.allSelectMode || State.activeFilters.size === 0) return true;
      const ext = item.name.split('.').pop().toLowerCase();
      return State.activeFilters.has(ext);
    });
    base.forEach(item => {
      const row = document.createElement('label');
      row.className = 'exp-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !State.exportExcluded.has(item.path);
      cb.addEventListener('change', () => {
        if (cb.checked) State.exportExcluded.delete(item.path);
        else State.exportExcluded.add(item.path);
        refresh();
      });
      const path = document.createElement('span');
      path.className = 'exp-path';
      path.textContent = `${item.cl?.icon || '📄'} ${item.path}`;
      const meta = document.createElement('span');
      meta.className = 'exp-meta';
      meta.textContent = `${fmtKB(item.file.size)} · ≈${estTokens(item).toLocaleString()} tok`;
      row.appendChild(cb);
      row.appendChild(path);
      row.appendChild(meta);
      frag.appendChild(row);
    });
    list.appendChild(frag);
    preview.textContent = buildMd();
  }
  refresh();
}

async function doExportMd() {
  if (!State.treeRoot) { Events.emit('log:add', { type:'warn', msg:'⚠ Carga un proyecto antes de exportar' }); return; }
  await ensureContentsLoaded();
  saveFileFallback(buildMd(), 'quantum_ostp.md', 'text/markdown');
  Events.emit('log:add', { type:'ok', msg:'✓ Export: quantum_ostp.md' });
}
async function doExportTxt() {
  if (!State.treeRoot) { Events.emit('log:add', { type:'warn', msg:'⚠ Carga un proyecto antes de exportar' }); return; }
  await ensureContentsLoaded();
  saveFileFallback(buildTxt(), 'quantum_ostp.txt', 'text/plain');
  Events.emit('log:add', { type:'ok', msg:'✓ Export: quantum_ostp.txt' });
}
async function doExportPs1() {
  if (!State.treeRoot) { Events.emit('log:add', { type:'warn', msg:'⚠ Carga un proyecto antes de exportar' }); return; }
  await ensureContentsLoaded();
  saveFileFallback(buildPs1(), 'quantum_ostp.ps1', 'text/plain');
  Events.emit('log:add', { type:'ok', msg:'✓ Export: quantum_ostp.ps1' });
}
async function doExportJson() {
  if (!State.treeRoot) { Events.emit('log:add', { type:'warn', msg:'⚠ Carga un proyecto antes de exportar' }); return; }
  await ensureContentsLoaded();
  saveFileFallback(buildJson(), 'quantum_ostp.json', 'application/json');
  Events.emit('log:add', { type:'ok', msg:'✓ Export: quantum_ostp.json' });
}