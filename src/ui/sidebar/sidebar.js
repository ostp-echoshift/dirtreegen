/* OSTP DevTool — Sidebar UI (v1.1.1: Drag&Drop real + O(n) tree + lazy loading por lotes) */
import { State } from "../../core/state.js";
import { Events } from "../../core/events.js";
import { Router } from "../../core/router.js";

let EXT_MAP = {};
let TEXT_EXT = new Set();
let SPECIAL_NAMES = [];
let SPECIAL_RES = [];

// Límites de carga de contenido (evitan congelar el navegador en repos pesados)
const MAX_FILE_BYTES  = 2 * 1024 * 1024;   // 2 MB por archivo de texto
const MAX_TOTAL_BYTES = 32 * 1024 * 1024;  // 32 MB de texto en memoria
const LOAD_CONCURRENCY = 8;

const KNOWN_DOTFILES = new Set([
  ".gitignore", ".gitattributes", ".editorconfig", ".dockerignore",
  ".npmrc", ".nvmrc", ".babelrc", ".eslintrc", ".prettierrc", ".htaccess",
  "dockerfile", "makefile", "license", "readme", "changelog", "codeowners"
]);

// ── SVG CACHE ──────────────────────────────────────────────────
const SVG_CACHE = {};

async function getSvgContent(name) {
    const svgPath = `assets/svg/${name}.svg`;
    if (SVG_CACHE[svgPath]) return SVG_CACHE[svgPath];
    try {
        const res = await fetch(svgPath);
        if (!res.ok) return null;
        const svg = await res.text();
        const match = svg.match(/<svg[\s\S]*?<\/svg>/);
        const result = match ? match[0] : null;
        if (result) SVG_CACHE[svgPath] = result;
        return result;
    } catch (e) {
        return null;
    }
}

function getSvgName(filename) {
    const name = filename.replace(/\.[^.]+$/, '');
    const iconMap = {
        'icon-export': 'icon-export',
        'icon-file': 'icon-file',
        'icon-folder': 'icon-folder',
        'icon-search': 'icon-search',
        'icon-terminal': 'icon-terminal',
        'icon-validate': 'icon-validate',
        'logo-echoshift': 'logo-echoshift',
        'logo-ostp': 'logo-ostp',
        'ostp-seal': 'ostp-seal'
    };
    return iconMap[name] || null;
}
// ──────────────────────────────────────────────────────────────

function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

async function loadClassifyMap() {
  try {
    const res = await fetch("config/classify.json");
    const data = await res.json();
    EXT_MAP = data.extensions || {};
    TEXT_EXT = new Set(data.textExtensions || []);
    SPECIAL_NAMES = data.specialNames || [];
    // Límite de token: "token" detecta "api-token.txt" pero no "tokenizer.js"
    SPECIAL_RES = SPECIAL_NAMES.map(sn =>
      new RegExp('(^|[^a-z0-9])' + escRe(sn.toLowerCase()) + '([^a-z0-9]|$)'));
    Events.emit("log:add", { type:"ok", msg:`classify.json cargado: ${Object.keys(EXT_MAP).length} extensiones` });
    renderDynamicChips();
  } catch (e) {
    Events.emit("log:add", { type:"err", msg:"classify.json no encontrado" });
  }
}

function classifyFile(name) {
  const ext = name.split(".").pop().toLowerCase();
  const n = name.toLowerCase();
  for (const re of SPECIAL_RES) {
    if (re.test(n)) return { icon:"🔑", risk:"c", label:"🔥🔥 CRITICAL" };
  }
  return EXT_MAP[ext] || { icon:"📄", risk:"l", label:"ℹ LOW" };
}

export function isText(name) {
  // Fallback .NET al inicio de isText()
  const __DOTNET_EXTS = ['cs','csproj','sln','slnx','props','targets','xaml','resx','il','asm','fs','fsproj','fsx','vb','vbproj'];
  { const __x = (name || '').split('.').pop().toLowerCase(); if (__DOTNET_EXTS.includes(__x)) return true; }

  // DirMainRoot.cjs: excluir imágenes/audio/video/archivos
  const __NON_TEXT = ["png","jpg","jpeg","gif","webp","bmp","ico","tif","tiff","avif","heic","psd","ai","eps","svg","pdf","mp3","wav","ogg","mp4","webm","mov","avi","zip","rar","7z","tar","gz","ttf","otf","woff","woff2"];
  const __e = (name || '').split('.').pop().toLowerCase();
  if (__NON_TEXT.includes(__e)) return false;

  const n = name.toLowerCase();
  const ext = n.includes(".") ? n.split(".").pop() : "";
  if (TEXT_EXT.has(ext)) return true;
  if (n.startsWith(".")) return TEXT_EXT.has(n.slice(1)) || KNOWN_DOTFILES.has(n);
  return KNOWN_DOTFILES.has(n);
}

function renderDynamicChips() {
  const container = document.getElementById("chips");
  if (!container) return;
  container.innerHTML = "";
  const allWrapper = document.createElement("div");
  allWrapper.className = "chip-wrapper";
  const allChip = document.createElement("span");
  allChip.className = "chip on";
  allChip.dataset.e = "";
  allChip.title = "Mostrar todos los archivos";
  allChip.innerHTML = `<span class="chip-left"><span class="chip-icon"></span><span class="chip-label">ALL</span></span><span class="chip-check">▣</span>`;
  allWrapper.appendChild(allChip);
  container.appendChild(allWrapper);

  const risks = ["c", "h", "m", "l"];
  risks.forEach(risk => {
    const exts = Object.entries(EXT_MAP).filter(([_, val]) => val.risk === risk);
    if (exts.length === 0) return;
    const wrapper = document.createElement("div");
    wrapper.className = "chip-wrapper";
    exts.forEach(([ext, data]) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.dataset.e = ext;
      chip.dataset.risk = risk;
      chip.title = `${ext.toUpperCase()} - ${data.label}`;
      chip.innerHTML = `<span class="chip-left"><span class="chip-icon">${data.icon}</span><span class="chip-label">.${ext}</span></span><span class="chip-check">▢</span>`;
      wrapper.appendChild(chip);
    });
    container.appendChild(wrapper);
  });

  const actions = document.createElement("div");
  actions.className = "chip-actions";
  actions.innerHTML = `<button class="chip-btn" id="selectAllBtn"><span>▣</span> Select All</button><button class="chip-btn" id="clearAllBtn"><span>⊟</span> Clear</button>`;
  container.appendChild(actions);
  attachChipEvents();
}

function attachChipEvents() {
  const allChip = document.querySelector('.chip[data-e=""]');
  if (allChip) {
    allChip.addEventListener('click', () => {
      State.allSelectMode = !State.allSelectMode;
      State.activeFilters.clear();
      document.querySelectorAll('.chip').forEach(c => {
        const isAll = c.dataset.e === "";
        c.classList.toggle('on', isAll && State.allSelectMode);
        c.querySelector('.chip-check').textContent = (isAll && State.allSelectMode) ? '▣' : '▢';
      });
      Events.emit("log:add", { type:"info", msg: State.allSelectMode ? "→ Filtro: ALL" : "→ Filtro: Desactivado" });
      Events.emit("filter:changed");
    });
  }
  document.querySelectorAll('.chip[data-e]:not([data-e=""])').forEach(chip => {
    chip.addEventListener('click', () => {
      const ext = chip.dataset.e;
      if (State.allSelectMode) {
        State.allSelectMode = false;
        const ac = document.querySelector('.chip[data-e=""]');
        if (ac) { ac.classList.remove('on'); ac.querySelector('.chip-check').textContent = ''; }
      }
      if (State.activeFilters.has(ext)) {
        State.activeFilters.delete(ext);
        chip.classList.remove('on');
        chip.querySelector('.chip-check').textContent = '▢';
      } else {
        State.activeFilters.add(ext);
        chip.classList.add('on');
        chip.querySelector('.chip-check').textContent = '▣';
      }
      if (State.activeFilters.size === 0) {
        State.allSelectMode = true;
        const ac = document.querySelector('.chip[data-e=""]');
        if (ac) { ac.classList.add('on'); ac.querySelector('.chip-check').textContent = '▣'; }
      }
      const filterList = State.activeFilters.size > 0 ? Array.from(State.activeFilters).join(', ') : 'ALL';
      Events.emit("log:add", { type:"info", msg: `→ Filtro: [${filterList}]` });
      Events.emit("filter:changed");
    });
  });
  document.getElementById("selectAllBtn")?.addEventListener('click', () => {
    State.allSelectMode = true;
    State.activeFilters.clear();
    document.querySelectorAll('.chip').forEach(c => {
      const isAll = c.dataset.e === "";
      c.classList.toggle('on', isAll);
      c.querySelector('.chip-check').textContent = isAll ? '▣' : '▢';
    });
    Events.emit("filter:changed");
  });
  document.getElementById("clearAllBtn")?.addEventListener('click', () => {
    State.allSelectMode = false;
    State.activeFilters.clear();
    document.querySelectorAll('.chip').forEach(c => {
      c.classList.remove('on');
      c.querySelector('.chip-check').textContent = '▢';
    });
    Events.emit("filter:changed");
  });
}

function matchesFilter(filename) {
  if (State.allSelectMode || State.activeFilters.size === 0) return true;
  const ext = filename.split(".").pop().toLowerCase();
  return State.activeFilters.has(ext);
}

// ── Drag & Drop de carpetas (FileSystem Entry API) ─────────────
function entryGetFile(entry) {
  return new Promise((resolve, reject) => entry.file(resolve, reject));
}

function entryReadEntries(reader) {
  return new Promise((resolve, reject) => reader.readEntries(resolve, reject));
}

async function traverseEntry(entry, prefix, out) {
  if (entry.isFile) {
    const file = await entryGetFile(entry);
    Object.defineProperty(file, "webkitRelativePath", {
      value: prefix + file.name, configurable: true
    });
    out.push(file);
  } else if (entry.isDirectory) {
    const reader = entry.createReader();
    // readEntries devuelve lotes de ≤100: hay que leer hasta vaciar
    let batch;
    do {
      batch = await entryReadEntries(reader);
      for (const e of batch) await traverseEntry(e, prefix + entry.name + "/", out);
    } while (batch.length > 0);
  }
}

async function filesFromDrop(dataTransfer) {
  const entries = [];
  if (dataTransfer.items) {
    for (const it of dataTransfer.items) {
      if (it.kind !== "file") continue;
      const entry = it.webkitGetAsEntry?.();
      if (entry) entries.push(entry);
    }
  }
  if (entries.length) {
    const out = [];
    for (const en of entries) await traverseEntry(en, "", out);
    if (out.length) return out;
  }
  return dataTransfer.files?.length ? Array.from(dataTransfer.files) : [];
}
// ──────────────────────────────────────────────────────────────

export async function initSidebar() {
  await loadClassifyMap();
  const fi = document.getElementById("fi");
  const fi2 = document.getElementById("fi2");
  if (fi) fi.addEventListener("change", e => loadFiles(e.target.files));
  if (fi2) fi2.addEventListener("change", e => loadFiles(e.target.files));
  const uz = document.getElementById("uz");
  if (uz) {
    uz.addEventListener("dragover", e => { e.preventDefault(); uz.classList.add("drag"); });
    uz.addEventListener("dragleave", () => uz.classList.remove("drag"));
    uz.addEventListener("drop", async e => {
      e.preventDefault();
      uz.classList.remove("drag");
      try {
        const files = await filesFromDrop(e.dataTransfer);
        if (files.length) loadFiles(files);
        else Events.emit("log:add", { type:"warn", msg:"⚠ Drop vacío — arrastra una carpeta con archivos" });
      } catch (err) {
        Events.emit("log:add", { type:"err", msg:"✗ Error leyendo carpeta: " + err.message });
      }
    });
  }
  // Evita que el navegador navegue al archivo si se suelta fuera de la zona
  document.addEventListener("dragover", e => e.preventDefault());
  document.addEventListener("drop", e => e.preventDefault());

  Events.on("filter:changed", () => {
    renderSidebar();
    ensureContentsLoaded();
  });
  Events.on("project:loaded", () => renderSidebar());
}

export async function loadFiles(files) {
  if (!files || !files.length) return;
  State.reset();
  _loadToken++;
  State.allFiles = Array.from(files);
  State.treeRoot = { name:"root", type:"folder", children:[], path:"" };

  // Construcción O(n): un Map path→nodo evita children.find() por segmento
  const nodeMap = new Map();
  nodeMap.set("", State.treeRoot);
  State.allFiles.sort((a, b) =>
    (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name));

  for (const f of State.allFiles) {
    const rel = f.webkitRelativePath || f.name;
    const parts = rel.split("/");
    let node = State.treeRoot;
    let parentPath = "";
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const isFile = i === parts.length - 1;
      const path = parentPath ? parentPath + "/" + p : p;
      let ch = nodeMap.get(path);
      if (!ch) {
        const cl = isFile ? classifyFile(p) : null;
        ch = { name:p, type:isFile?"file":"folder", path, children:isFile?null:[], file:isFile?f:null, cl };
        nodeMap.set(path, ch);
        node.children.push(ch);
        if (isFile) {
          State.stats.total++;
          if (cl.risk === "c") State.stats.crit++;
          if (cl.risk === "h") State.stats.high++;
          State.idx.push({ name:p, path, file:f, cl, content:"" });
        } else {
          State.stats.dirs++;
        }
      }
      if (!isFile) node = ch;
      parentPath = path;
    }
  }

  State.project = State.treeRoot.children[0]?.name || "project";
  const firstRel = State.allFiles[0].webkitRelativePath || State.allFiles[0].name;
  State.pathRoot = firstRel.split("/")[0] || State.project;

  updateStats();
  document.getElementById("tp").textContent = "~/" + State.pathRoot;
  document.getElementById("bSaveAs").disabled = false;
  document.getElementById("bCmd").disabled = false;
  Events.emit("project:loaded", { treeRoot: State.treeRoot, stats: State.stats });
  Events.emit("status:set", { msg: State.stats.total + " files · " + State.stats.dirs + " dirs" });

  await ensureContentsLoaded();
  if (State.view === "content" || State.view === "validate" || State.view === "export" || State.view === "cmd") {
    Router.go(State.view);
  }
}

// ── Carga de contenido por lotes, con tope por archivo y total ──
let _loadToken = 0;
let _loadingPromise = null;

export function ensureContentsLoaded() {
  if (!_loadingPromise) {
    _loadingPromise = _loadTextContents().finally(() => { _loadingPromise = null; });
  }
  return _loadingPromise;
}

async function _loadTextContents() {
  const token = _loadToken;
  const idx = State.idx;
  let budgetHit = false;

  for (const item of idx) {
    if (isText(item.name) && item.file.size > MAX_FILE_BYTES) item.tooLarge = true;
  }
  const queue = idx.filter(i => !i.content && !i.tooLarge && isText(i.name));
  if (!queue.length) return;

  Events.emit("log:add", { type:"info", msg:`→ Cargando contenido de ${queue.length} archivos (lotes de ${LOAD_CONCURRENCY})...` });
  let loaded = 0, bytes = 0;

  const worker = async () => {
    while (queue.length) {
      if (token !== _loadToken) return; // proyecto reemplazado: abortar
      if (bytes >= MAX_TOTAL_BYTES) { budgetHit = true; return; }
      const item = queue.shift();
      try {
        const text = await item.file.text();
        item.content = text;
        bytes += text.length;
        loaded++;
      } catch (e) { item.content = ""; }
    }
  };
  await Promise.all(Array.from({ length: LOAD_CONCURRENCY }, worker));

  if (token !== _loadToken) return;
  Events.emit("log:add", { type:"ok", msg:`✓ Contenido cargado: ${loaded} archivos · ${(bytes/1024).toFixed(0)}KB` });
  if (budgetHit) {
    Events.emit("log:add", { type:"warn", msg:`⚠ Tope de ${MAX_TOTAL_BYTES/1024/1024}MB alcanzado — usa filtros para acotar el proyecto` });
  }
}

export function renderSidebar() {
  const ft = document.getElementById("file-tree");
  if (!ft || !State.treeRoot) return;
  ft.innerHTML = "";

  // Visibilidad calculada en una sola pasada O(n)
  let visibleCount = 0;
  const markVisible = (node) => {
    if (node.type === "file") {
      node._vis = matchesFilter(node.name);
      if (node._vis) visibleCount++;
      return node._vis;
    }
    let any = false;
    for (const c of node.children || []) {
      if (markVisible(c)) any = true;
    }
    node._vis = any;
    return any;
  };
  markVisible(State.treeRoot);

  Events.emit("status:set", { msg: `Files: ${visibleCount}/${State.stats.total} · Dirs: ${State.stats.dirs}` });
  renderNode(State.treeRoot, ft, 0);
}

function renderNode(node, cont, depth) {
  if (node.name === "root") { node.children.forEach(c => renderNode(c, cont, depth)); return; }
  if (node.type === "file") {
    if (!node._vis) return;
    const d = document.createElement("div");
    const riskClass = { "c":"c", "h":"h", "m":"m", "l":"l" }[node.cl?.risk||"l"];
    d.className = "ti risk-" + riskClass;
    d.style.paddingLeft = (depth * 12 + 8) + "px";

    // ── SVG SUPPORT ──────────────────────────────────────────
    const icon = node.cl?.icon || '📄';
    const svgName = getSvgName(node.name);

    if (svgName) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'svg-icon';
      iconSpan.dataset.svg = svgName;
      iconSpan.textContent = icon; // fallback mientras carga

      getSvgContent(svgName).then(svg => {
        if (svg) {
          const parser = new DOMParser();
          const doc = parser.parseFromString(svg, 'image/svg+xml');
          const svgEl = doc.documentElement;
          if (svgEl && svgEl.nodeName === 'svg') {
            svgEl.setAttribute('width', '16');
            svgEl.setAttribute('height', '16');
            iconSpan.innerHTML = '';
            iconSpan.appendChild(svgEl);
          }
        }
      });

      d.appendChild(iconSpan);
    } else {
      const iconSpan = document.createElement('span');
      iconSpan.textContent = icon;
      d.appendChild(iconSpan);
    }

    const nameSpan = document.createElement('span');
    nameSpan.className = 'ti-name';
    nameSpan.textContent = node.name;
    d.appendChild(nameSpan);

    const riskSpan = document.createElement('span');
    riskSpan.className = 'ti-risk';
    riskSpan.textContent = node.cl?.label || '';
    d.appendChild(riskSpan);

    d.onclick = () => selectFile(node, d);
    cont.appendChild(d);
    return;
  }

  if (!node._vis) return;

  const fd = document.createElement("div");
  fd.className = "ti ti-folder";
  fd.style.paddingLeft = (depth * 12 + 8) + "px";
  fd.innerHTML = `<span>▾</span><span></span><span class="ti-name">${esc(node.name)}/</span>`;

  const ch = document.createElement("div");
  let open = true;
  fd.onclick = () => {
    open = !open;
    ch.style.display = open ? "" : "none";
    fd.querySelector("span").textContent = open ? "▾" : "▸";
    fd.querySelectorAll("span")[1].textContent = open ? "📂" : "📁";
  };
  cont.appendChild(fd);
  cont.appendChild(ch);
  if (node.children) node.children.forEach(c => renderNode(c, ch, depth + 1));
}

function selectFile(node, el) {
  document.querySelectorAll(".ti").forEach(e => e.classList.remove("sel"));
  el.classList.add("sel");
  State.setSelNode(node);
  document.getElementById("tp").textContent = "~/" + State.pathRoot + "/" + node.path;
  Events.emit("file:selected", { node });
  Router.go("content");
}

function updateStats() {
  document.getElementById("sT").textContent = State.stats.total;
  document.getElementById("sF").textContent = State.stats.dirs;
  document.getElementById("sC").textContent = State.stats.crit;
  document.getElementById("sH").textContent = State.stats.high;
}

function esc(t) {
  return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}