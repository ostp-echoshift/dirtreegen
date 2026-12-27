# OSTP DevTool — Changelog
**@echoShift · QUANTUM.qnu · Zapopan, Jalisco**

---

## v1.3.0 — 2026-12-27
**Export mejorado para LLMs**

### Agregados
- Vista EXPORT rediseñada: barra de estadísticas (archivos · KB/MB · ≈tokens),
  lista de selección fina por archivo (checkboxes) y preview MD en vivo
- Estimación de tokens (heurística chars/4, etiquetada como aproximada) por archivo y total
- Export JSON estructurado (`quantum_ostp.json`): meta + tree + files con
  path/risk/bytes/lines/estTokens/status/content — ideal para pipelines y LLMs
- Opción JSON en el modal Save As
- Botones de descarga directa MD / TXT / PS1 / JSON en la vista EXPORT
- Eventos export:ps1 y export:json en el bus
- CMD/PS1: SIN límite de 6 archivos — incluye todos los seleccionados con contenido
- PS1 y CMD comparten buildPs1() (exporter) — un solo generador

### Cambiados
- buildMd/buildTxt/buildPs1/buildJson respetan la selección fina (State.exportExcluded)
  además de los filtros de extensión
- Encabezado MD incluye presupuesto de contexto (archivos · tamaño · ≈tokens)
- styles/components/export.css nuevo (importado en main.css)
- Service Worker v1.3.0: precache de 64 assets (incluye export.css)

---

## v1.2.0 — 2026-12-27
**PWA offline (roadmap cumplido)**

### Agregados
- Service Worker (`sw.js`): precache versionado de los 63 archivos del app shell
  - Navegación network-first con fallback a index.html cacheado
  - Estáticos cache-first; limpiezas de caches viejos en activate
- `manifest.webmanifest`: instalable como app (standalone, es-MX)
- Iconos PWA: icon-192.png, icon-512.png y maskable-512.png (paleta OSTP)
- Registro del SW en app.js con log en terminal (solo http/https)
- meta theme-color, description, apple-touch-icon en index.html

### Verificado
- App arranca y carga proyectos SIN conexión tras la primera visita (prueba Chromium)

---

## v1.1.1 — 2026-12-27
**Corrección de bugs críticos + rendimiento**

### Agregados
- Drag & Drop REAL de carpetas (FileSystem Entry API, lotes readEntries ≤100, fallback a files planos)
- Carga de contenido por lotes (concurrencia 8) con tope de 2MB por archivo y 32MB total
- Carga de contenido automática al abrir proyecto y bajo demanda en el reader
- Atajos Ctrl+M / Ctrl+T (exportar MD/TXT) que faltaban pese a estar documentados
- LICENSE (MIT) y favicon.ico regenerados
- Export MD: fences dinámicos (archivos con ``` ya no rompen el reporte)
- Export MD: placeholders correctos BINARIO / VACÍO / DEMASIADO GRANDE (antes todo era "VACÍO")

### Corregidos
- XSS: data-path sin escapar en search.js; escAttr incompleto en cmd.js/panels.js;
  onclick inline con contenido de proyecto inyectado en atributos (cmd.js, panels.js, reader.js)
- XSS: terminal.js insertaba mensajes con innerHTML sin escapar; nombres de carpeta sin escapar en sidebar
- taking.js: el modal siempre mostraba 0 (filtraba por item.type inexistente); tamaño por extensión mal calculado
- validator.js: crash si #output no existe; string de hallazgo con concatenación literal rota;
  validación ahora espera la carga de contenido (antes todo salía NOT FOUND tras cargar)
- Falsos positivos CRITICAL: "tokenizer.js" ya no se clasifica como secreto (límite de token en classify y checkSecurity)
- reader.js: texto no cargado ya no se reporta como "Archivo binario"
- exporter.js: exportar sin proyecto ya no rompe; export espera contenido real

### Rendimiento
- Construcción del árbol O(n) con Map path→nodo (antes children.find() por segmento, O(n²))
- Visibilidad del sidebar en una sola pasada O(n) (antes hasVisibleChildren recursivo por carpeta)
- 251 archivos cargados por drop en ~50ms en prueba automatizada (Chromium)

---

## v1.1.0 — 2026-08-18
**Reparación estructural vía DirFixRoot.ps1**

### Eliminados
- 13 archivos .html muertos en src/ (documentación de referencia que no se cargaba)

### Agregados
- classify.json expandido: 57 extensiones (antes 20)
- Botón visible de tema Quantum (✦) en topbar
- Botón de tema Dark (◐) en topbar
- Botón de Shortcuts (⌨) en topbar
- Botón About (ⓘ) en topbar
- Modal de Shortcuts cargado desde shortcuts.json
- Modal About con información OSTP
- Shortcut Ctrl+/ para ver shortcuts

### Corregidos
- validator.js reescrito COMPLETO: implementa TODAS las reglas de rules.json
  - version_rules (Kotlin, AGP, KSP, Room, JVM)
  - annotation_processor_rules (kapt vs ksp con detección de Kotlin 2.x)
  - nav_id_rules (nav_graph ↔ bottom_nav_menu + startDestination)
  - manifest_rules (Activity name vs .kt + android:exported)
  - security_rules (secrets, .env, local.properties en .gitignore)
- sidebar.js ahora carga classify.json via fetch()
- Modales conectados al event bus (modal:error, modal:shortcuts, modal:about)
- Escape cierra modales Y búsqueda
- Topbar.js conecta botones Quantum/Dark/Shortcuts/About

### Próximas versiones
- v1.2.0: Service Worker para offline
- v2.0.0: Motor de transformación bidireccional

---

## v1.0.0 — 2026-03-18
Primer release — Scaffold completo

---
      ________________________________________
  <!--████████████████ostp████████████████████-->
