/* ═══════════════════════════════════════════════════════
   OSTP DevTool — Reader Module (v1.1.1: carga bajo demanda)
   src/modules/reader/reader.js
   @echoShift · QUANTUM.qnu
═══════════════════════════════════════════════════════ */

import { State }  from '../../core/state.js';
import { Events } from '../../core/events.js';
import { isText } from '../../ui/sidebar/sidebar.js';

const MAX_READ_BYTES = 2 * 1024 * 1024;

export function initReader() {
  Events.on('view:changed', ({ view }) => {
    if (view === 'content') renderContent();
  });
  Events.on('file:selected', () => {
    if (State.view === 'content') renderContent();
  });
}

export function renderContent() {
  const out = document.getElementById('output');
  if (!out || !State.treeRoot) return;
  out.innerHTML = '';

  if (State.selNode) {
    renderFile(out, State.selNode);
  } else {
    renderAllContent(out);
  }
}

async function renderFile(out, node) {
  // ═══ DirMainRoot.cjs — Non-Readable File Marker ═══
  const __EXT_META = {"png":{"kind":"image","name":"Imagen PNG","icon":"🖼️"},"jpg":{"kind":"image","name":"Imagen JPEG","icon":"🖼️"},"jpeg":{"kind":"image","name":"Imagen JPEG","icon":"🖼️"},"gif":{"kind":"image","name":"Imagen GIF","icon":"🖼️"},"webp":{"kind":"image","name":"Imagen WebP","icon":"🖼️"},"bmp":{"kind":"image","name":"Imagen BMP","icon":"🖼️"},"ico":{"kind":"image","name":"Icono ICO","icon":"🖼️"},"tif":{"kind":"image","name":"Imagen TIFF","icon":"🖼️"},"tiff":{"kind":"image","name":"Imagen TIFF","icon":"🖼️"},"avif":{"kind":"image","name":"Imagen AVIF","icon":"🖼️"},"heic":{"kind":"image","name":"Imagen HEIC","icon":"🖼️"},"psd":{"kind":"image","name":"Adobe Photoshop","icon":"🎨"},"ai":{"kind":"image","name":"Adobe Illustrator","icon":"🎨"},"eps":{"kind":"image","name":"PostScript EPS","icon":"🎨"},"svg":{"kind":"image","name":"Gráfico SVG","icon":"🎨"},"pdf":{"kind":"doc","name":"Documento PDF","icon":"📕"},"doc":{"kind":"doc","name":"Documento Word","icon":"📘"},"docx":{"kind":"doc","name":"Documento Word","icon":"📘"},"xls":{"kind":"doc","name":"Hoja Excel","icon":"📗"},"xlsx":{"kind":"doc","name":"Hoja Excel","icon":"📗"},"ppt":{"kind":"doc","name":"Presentación PowerPoint","icon":"📙"},"pptx":{"kind":"doc","name":"Presentación PowerPoint","icon":"📙"},"mp3":{"kind":"audio","name":"Audio MP3","icon":"🎵"},"wav":{"kind":"audio","name":"Audio WAV","icon":"🎵"},"ogg":{"kind":"audio","name":"Audio OGG","icon":"🎵"},"flac":{"kind":"audio","name":"Audio FLAC","icon":"🎵"},"m4a":{"kind":"audio","name":"Audio M4A","icon":"🎵"},"aac":{"kind":"audio","name":"Audio AAC","icon":"🎵"},"mp4":{"kind":"video","name":"Video MP4","icon":"🎬"},"webm":{"kind":"video","name":"Video WebM","icon":"🎬"},"mov":{"kind":"video","name":"Video MOV","icon":"🎬"},"avi":{"kind":"video","name":"Video AVI","icon":"🎬"},"mkv":{"kind":"video","name":"Video MKV","icon":"🎬"},"flv":{"kind":"video","name":"Video FLV","icon":"🎬"},"zip":{"kind":"archive","name":"Archivo ZIP","icon":"📦"},"rar":{"kind":"archive","name":"Archivo RAR","icon":"📦"},"7z":{"kind":"archive","name":"Archivo 7z","icon":"📦"},"tar":{"kind":"archive","name":"Archivo TAR","icon":"📦"},"gz":{"kind":"archive","name":"Archivo GZ","icon":"📦"},"bz2":{"kind":"archive","name":"Archivo BZ2","icon":"📦"},"xz":{"kind":"archive","name":"Archivo XZ","icon":"📦"},"ttf":{"kind":"font","name":"Fuente TTF","icon":"🔤"},"otf":{"kind":"font","name":"Fuente OTF","icon":"🔤"},"woff":{"kind":"font","name":"Fuente WOFF","icon":"🔤"},"woff2":{"kind":"font","name":"Fuente WOFF2","icon":"🔤"},"exe":{"kind":"exec","name":"Ejecutable Windows","icon":"⚙️"},"msi":{"kind":"exec","name":"Instalador MSI","icon":"⚙️"},"com":{"kind":"exec","name":"Ejecutable COM","icon":"⚙️"},"bat":{"kind":"exec","name":"Script Batch","icon":"⚙️"},"cmd":{"kind":"exec","name":"Script CMD","icon":"⚙️"},"ps1":{"kind":"exec","name":"Script PowerShell","icon":"⚙️"},"sh":{"kind":"exec","name":"Script Shell","icon":"⚙️"},"app":{"kind":"exec","name":"Aplicación macOS","icon":"⚙️"},"deb":{"kind":"exec","name":"Paquete Debian","icon":"⚙️"},"rpm":{"kind":"exec","name":"Paquete RPM","icon":"⚙️"},"apk":{"kind":"exec","name":"Aplicación Android","icon":"📱"},"ipa":{"kind":"exec","name":"Aplicación iOS","icon":"📱"},"dll":{"kind":"lib","name":"Biblioteca DLL","icon":"🔩"},"so":{"kind":"lib","name":"Biblioteca SO","icon":"🔩"},"dylib":{"kind":"lib","name":"Biblioteca DYLIB","icon":"🔩"},"lib":{"kind":"lib","name":"Biblioteca LIB","icon":"🔩"},"a":{"kind":"lib","name":"Biblioteca estática","icon":"🔩"},"o":{"kind":"lib","name":"Objeto compilado","icon":"🔩"},"obj":{"kind":"lib","name":"Objeto compilado","icon":"🔩"},"data":{"kind":"data","name":"Archivo de datos","icon":"🗃️"},"dat":{"kind":"data","name":"Archivo de datos","icon":"🗃️"},"bin":{"kind":"data","name":"Archivo binario","icon":"🗃️"},"db":{"kind":"data","name":"Base de datos","icon":"🗃️"},"sqlite":{"kind":"data","name":"Base de datos SQLite","icon":"🗃️"},"sqlite3":{"kind":"data","name":"Base de datos SQLite3","icon":"🗃️"},"mdb":{"kind":"data","name":"Base de datos Access","icon":"🗃️"},"iso":{"kind":"data","name":"Imagen ISO","icon":"💾"},"img":{"kind":"data","name":"Imagen de disco","icon":"💾"},"dmg":{"kind":"data","name":"Imagen DMG","icon":"💾"},"vmdk":{"kind":"data","name":"Disco virtual VMDK","icon":"💾"},"vhd":{"kind":"data","name":"Disco virtual VHD","icon":"💾"},"vhdx":{"kind":"data","name":"Disco virtual VHDX","icon":"💾"},"csv":{"kind":"data","name":"Datos CSV","icon":"📊"},"tsv":{"kind":"data","name":"Datos TSV","icon":"📊"},"parquet":{"kind":"data","name":"Datos Parquet","icon":"📊"},"avro":{"kind":"data","name":"Datos Avro","icon":"📊"},"orc":{"kind":"data","name":"Datos ORC","icon":"📊"},"pkl":{"kind":"data","name":"Serializado Pickle","icon":"📊"},"npy":{"kind":"data","name":"Array NumPy","icon":"📊"},"npz":{"kind":"data","name":"Array NumPy comprimido","icon":"📊"},"h5":{"kind":"data","name":"Datos HDF5","icon":"📊"},"hdf5":{"kind":"data","name":"Datos HDF5","icon":"📊"},"mat":{"kind":"data","name":"Datos MATLAB","icon":"📊"},"tflite":{"kind":"data","name":"Modelo TensorFlow Lite","icon":"🧠"},"onnx":{"kind":"data","name":"Modelo ONNX","icon":"🧠"},"pt":{"kind":"data","name":"Modelo PyTorch","icon":"🧠"},"pth":{"kind":"data","name":"Modelo PyTorch","icon":"🧠"},"pb":{"kind":"data","name":"Modelo TensorFlow","icon":"🧠"},"safetensors":{"kind":"data","name":"Modelo SafeTensors","icon":"🧠"},"gguf":{"kind":"data","name":"Modelo GGUF","icon":"🧠"}};
  const __ext = (node.name || '').split('.').pop().toLowerCase();
  const __meta = __EXT_META[__ext];
  if (__meta) {
    // Cerrar cualquier modal abierto
    document.querySelectorAll('.modal-overlay').forEach(function(m) { m.classList.remove('open'); });
    return `<div class="fileblock fileblock-nonreadable" style="padding:24px;text-align:center;color:var(--text-muted)">
      <div style="font-size:48px;margin-bottom:12px">${__meta.icon}</div>
      <div style="font-size:16px;font-weight:700;color:var(--text);margin-bottom:4px">${__meta.name}</div>
      <div style="font-size:12px;font-family:var(--font-mono);color:var(--text-muted);margin-bottom:16px">
        Extensión: <strong>.${__ext}</strong> · Tamaño: <strong>${__sizeFmt}</strong>
      </div>
      <div style="display:inline-block;padding:8px 16px;background:rgba(200,152,42,0.1);border:1px solid rgba(200,152,42,0.3);border-radius:6px;font-size:11px;color:var(--ostp-gold);font-family:var(--font-mono)">
        ⚠ Sin vista previa · formato no textual
      </div>
      <div style="margin-top:16px;font-size:11px;color:var(--text-muted)">
        Este archivo <strong>sí fue reconocido</strong> por el clasificador OSTP.
        <br>No se muestra contenido porque es un formato binario o multimedia.
      </div>
    </div>`;
  }
  // ═══ Fin DirMainRoot.cjs ═══
  
   
  const item = State.idx.find(s => s.path === node.path);
  if (!item) return;

  // Carga bajo demanda: texto aún no leído (p.ej. fuera del filtro inicial)
  if (!item.content && !item.tooLarge && isText(item.name) && item.file.size <= MAX_READ_BYTES) {
    try { item.content = await item.file.text(); } catch (e) { item.content = ''; }
  }

  if (!item.content) {
    const msg = item.tooLarge
      ? `Archivo de texto demasiado grande (${(item.file.size/1024/1024).toFixed(1)}MB > 2MB) — omitido por rendimiento`
      : isText(item.name)
        ? 'Archivo vacío o sin contenido legible'
        : 'Archivo binario — sin contenido legible';
    const d = document.createElement('div');
    d.style.cssText = 'padding:20px;color:var(--text-muted);font-family:var(--font-mono)';
    d.textContent = msg;
    out.appendChild(d);
    return;
  }

  const lines = item.content.split('\n').length;
  const kb    = (item.file.size / 1024).toFixed(1);
  const coll  = lines > 30;
  const fb    = makeFb(node.cl?.icon || '📄', node.path, kb, lines, item.content, coll);
  out.appendChild(fb);
  Events.emit('log:add', { type: 'ok', msg: `✓ read "${node.name}" · ${lines}L · ${kb}KB` });
}

function renderAllContent(out) {
  const items = State.idx.filter(s => s.content && s.content.trim());
  if (!items.length) {
    out.innerHTML = '<div class="empty"><div class="empty-icon">📄</div><div>Sin archivos de texto cargados</div></div>';
    return;
  }
  items.forEach(item => {
    const lines = item.content.split('\n').length;
    const kb    = (item.file.size / 1024).toFixed(1);
    const coll  = lines > 15;
    out.appendChild(makeFb(item.cl?.icon || '📄', item.path, kb, lines, item.content, coll));
  });
}

function makeFb(icon, path, kb, lines, content, coll) {
  const fb = document.createElement('div');
  fb.className = 'fb';
  fb.innerHTML = `
    <div class="fb-head">
      <span class="fb-path">${icon} ${esc(path)}</span>
      <span class="fb-meta">${kb}KB · ${lines}L</span>
      ${coll ? '<button class="fb-toggle">Expandir</button>' : ''}
    </div>
    <div class="fb-body ${coll ? 'coll' : ''}"></div>`;
  fb.querySelector('.fb-body').textContent = content;
  const toggle = fb.querySelector('.fb-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const body = fb.querySelector('.fb-body');
      const collapsed = body.classList.toggle('coll');
      toggle.textContent = collapsed ? 'Expandir' : 'Colapsar';
    });
  }
  return fb;
}

function esc(t) {
  return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}