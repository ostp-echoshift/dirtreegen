# OSTP DevTool — Modules Reference
**@echoShift · QUANTUM.qnu**

---

## src/core/

### state.js
Estado global único del proyecto.
- State.reset() — limpia todo al cargar nuevo proyecto
- State.setView(v) — cambia la vista activa
- State.setFilter(f) — cambia el filtro de extensión
- State.setSelNode(n) — registra el nodo seleccionado
- State.exportExcluded — Set de paths excluidos de la exportación (selección fina)

### events.js
Event bus pub/sub centralizado.
- Events.on(event, cb) — suscribir
- Events.emit(event, data) — disparar

**Catálogo de eventos:**

| Evento | Data |
|--------|------|
| project:loaded | { treeRoot, stats } |
| file:selected | { node } |
| view:changed | { view } |
| filter:changed | { ext } |
| search:query | { q } |
| log:add | { type, msg } |
| export:md | — |
| export:txt | — |
| export:ps1 | — |
| export:json | — |
| export:saveAs | { format, name } |
| status:set | { msg } |
| modal:error | { title, body, fix } |
| modal:shortcuts | — |
| modal:about | — |

### router.js
Maneja el cambio de vistas.
- Router.go('tree' | 'content' | 'export' | 'validate' | 'cmd')

### app.js
Bootstrap principal. Inicializa todos los módulos en orden.
Registra el Service Worker (PWA offline) en http/https.

---

## src/modules/

### validator/validator.js
**Validación COMPLETA** — implementa todas las reglas de rules.json:
- checkVersions() — Kotlin, AGP, KSP, Room, JVM
- checkAnnotationProcessor() — kapt vs ksp con detección Kotlin 2.x
- checkNavIds() — nav_graph ↔ bottom_nav_menu + startDestination
- checkManifest() — Activity name vs .kt + android:exported
- checkSecurity() — secrets, .env, local.properties en .gitignore (límite de token, sin falsos positivos)

Espera la carga de contenido antes de validar. Emite modal:error cuando encuentra errores críticos.

### exporter/exporter.js
- getExportItems() — selección final: filtros de extensión + State.exportExcluded
- estTokens(item) / exportTotals(items) — estimación chars/4 (aproximada)
- buildMd() — reporte Markdown con sello OSTP, fences dinámicos y presupuesto de contexto
- buildTxt() — árbol + resumen de selección
- buildPs1() — PowerShell: estructura + contenido de TODOS los seleccionados (sin límite)
- buildJson() — meta + tree + files (path/risk/bytes/lines/estTokens/status/content)
- Vista EXPORT: estadísticas, checkboxes por archivo, preview MD y descargas MD/TXT/PS1/JSON

### cmd/cmd.js
Vista CMD: renderiza buildPs1() del exporter con botón Copy (sin onclick inline).

### reader/reader.js
Lectura bajo demanda: si el texto no está cargado, lo lee al abrir.
Distingue binario real / vacío / demasiado grande (>2MB).

### taking/taking.js
Resumen de extracción: conteos reales por extensión, tamaño y selección.

---

## src/ui/

### sidebar/sidebar.js
- loadFiles(files) — carga y procesa el FileList del browser (árbol O(n) con Map)
- Drag & Drop real de carpetas (FileSystem Entry API, lotes readEntries ≤100)
- Carga classify.json via fetch() (58 extensiones soportadas)
- ensureContentsLoaded() — carga por lotes (concurrencia 8, tope 2MB/archivo y 32MB total)
- isText(name) — clasificación de texto exportada para reader/exporter
- renderSidebar() — file tree filtrado en una pasada O(n)

### topbar/topbar.js
Actualiza #cmdLine con el comando actual. Conecta botones:
- Quantum → tema Quantum
- Dark → tema Dark
- Shortcuts → modal de shortcuts
- About → modal about
- Save As → modal de exportación (MD/TXT/PS1/JSON)

### buttons/buttons.js
- Keyboard shortcuts (Ctrl+O, F, 1-5, M, T, L, \, D, Q, /)

### modals/modals.js
- openModal(id) / closeModal(id)
- openModalError(title, body, fix) — modal con fix expandible
- openModalShortcuts() — carga desde shortcuts.json
- openModalAbout() — info OSTP

### terminal/terminal.js
Log de operaciones (mensajes insertados como texto plano, sin XSS).

---

## config/

| Archivo | Contenido |
|---------|-----------|
| app.config.json | Config global de la app |
| classify.json | **58 extensiones** + specialNames + textExtensions |
| versions.json | Tabla de versiones compatibles Kotlin/KSP/AGP |
| shortcuts.json | Keyboard shortcuts (15 shortcuts) |

---

## PWA (v1.2.0+)

| Archivo | Contenido |
|---------|-----------|
| sw.js | Service Worker: precache versionado del app shell, navegación network-first, estáticos cache-first |
| manifest.webmanifest | Instalable como app (standalone, iconos 192/512 + maskable) |

---
      ________________________________________
  <!--████████████████ostp████████████████████-->