```markdown
**OSTP @echoShift / QUANTUM.qnu**.

---

### 📜  `README.md` 

<div align="center">

  <!-- Logo Banner -->
  <img src="assets/svg/logo-ostp.svg" alt="OSTP @echoShift Logo" width="120" height="120" />

  # ⚡ OSTP · DevTool `v3.5.9`
  ### **Operator Syncronic Technology Professional**
  **Quantum Operating System — DevTool Engine**

  <sub>Desarrollado por **@echoShift** · Zapopan, Jalisco, México</sub>

  <br />

  [![Status](https://img.shields.io/badge/STATUS-STABLE-00FF90?style=for-the-badge&logo=github&logoColor=black)](https://ostp-echoshift.github.io)
  [![Version](https://img.shields.io/badge/VERSION-3.5.9-58A6FF?style=for-the-badge&logo=semver&logoColor=white)](docs/md/CHANGELOG.md)
  [![License](https://img.shields.io/badge/LICENSE-MIT-C8982A?style=for-the-badge)](LICENSE)
  [![Platform](https://img.shields.io/badge/PLATFORM-WEB%20%2F%20PWA-6D1A2A?style=for-the-badge&logo=html5&logoColor=white)](#)
  [![Extensions](https://img.shields.io/badge/EXTENSIONS-230-7B2EDA?style=for-the-badge&logo=files&logoColor=white)](#)

  ---

  <p align="center">
    <b>Motor de ingeniería de contexto, auditoría de estructura y validación de coherencia para proyectos de software.</b><br />
    <i>"Eliminando el punto ciego entre comunicación, construcción y resultados."</i>
  </p>

  <p align="center">
    <a href="#-visión-general">Visión General</a> •
    <a href="#-características-clave">Características</a> •
    <a href="#-clasificación-por-riesgo--tipos-230-extensiones">Extensiones</a> •
    <a href="#-flujo-de-trabajo-recomendado">Flujo</a> •
    <a href="#-motores-de-validación">Validación</a> •
    <a href="#-atajos-de-teclado">Atajos</a> •
    <a href="#-arquitectura">Arquitectura</a> •
    <a href="#-pathfinder-evolución">PATHFINDER</a>
  </p>

</div>

<br />

---

## 👁️ Visión General

**OSTP DevTool** es un ecosistema ligero en **Vanilla JS / CSS Modular** diseñado para procesar la estructura interna de cualquier repositorio. Lee, clasifica, analiza y transforma árboles de directorios completos para prepararlos antes de ser auditados por operadores humanos o procesados por **Modelos de Lenguaje (LLMs)**.

En su versión **v3.5.9** el cimiento de extensiones ha crecido de 57 a **230 extensiones** organizadas en **26 grupos completos**, lo que permite leer de forma literal proyectos en **C#, F#, VB, IL Assembly, C/C++, Rust, Go, Swift, Kotlin, Python, Ruby, Java, JS/TS, PHP, Lua, Scala, Groovy, Elixir, Erlang, R, Julia, Haskell, Clojure, SQL, GraphQL, Protobuf** y un largo etcétera, además de binarios (`.exe`, `.dll`, `.so`, `.apk`, `.ipa`, `.wasm`) que se marcan con iconos y quedan fuera de `textExtensions`.

```ruby
    └── 📁 dirtreegen-main/
        ├── 📁 assets/
        │   └── 📁 svg/ (logos & icons)
        ├── 📁 config/ (app, classify, shortcuts, versions)
        ├── 📁 docs/ (ARCHITECTURE, CHANGELOG, MODULES, prompt.yaml)
        ├── 📁 src/
        │   ├── 📁 core/ (app, events, router, state)
        │   ├── 📁 modules/ (tree, reader, search, validator, exporter, cmd)
        │   └── 📁 ui/ (topbar, sidebar, terminal, modals, statusbar)
        └── 📁 styles/ (themes: dark & quantum)

```

---

## 🚀 Características Clave

```php
| Módulo | Función Principal | Caso de Uso |
| --- | --- | --- |
| **🌳 TREE** | Renderizado gráfico del árbol de directorios en consola. | Mapeo rápido de arquitectura sin abrir carpetas. |
| **📄 READ** | Inspección y lectura directa de archivos de código plano (incluye `.cs`, `.il`, `.fs`, `.vb`, `.cpp`, `.xaml`). | Verificación rápida de configs, scripts o logs. |
| ** EXPORT** | Reportes `.md`, `.txt`, `.ps1` y `.json` con **Sello OSTP**, selección fina por archivo y estimación de tokens/bytes. | Preparación de contexto enriquecido para LLMs con presupuesto de contexto visible. |
| **✓ VALIDATE** | Motor de coherencia con detección contextual de tipo de proyecto. | Detección de errores en Kotlin, AGP, NavIDs y secretos expuestos. |
| **⬡ PS1** | Generación de comandos PowerShell con TODOS los archivos seleccionados (sin límite). | Copia de scripts directo a la consola del SO. |
| **🎨 MARKERS** | Marcadores visuales para archivos no legibles: `🛑` certificados, `📛` claves, `🚫` licencias, `🖼️` imágenes, `🎵` audio, `🎬` video, `📦` archivos, `⚙️` ejecutables, `🔩` bibliotecas, `🗃️` datos, `🧠` modelos. | Identificación instantánea de qué se puede leer y qué no. |
```

---

## 🎨 Clasificación por Riesgo & Tipos (230 Extensiones · 26 Grupos)

El sistema clasifica los archivos automáticamente según su impacto técnico mediante `config/classify.json`. La versión v3.5.9 incorpora un **cimiento completo** en 26 grupos:

```php
| Nivel | Badge | Ejemplos de Extensión | Protocolo |
| --- | --- | --- | --- |
| **CRÍTICO** | `🔥🔥 CRITICAL` | `.env`, `.pem`, `.key`, `.pfx`, `.p12`, `.sql`, `local.properties`, `passwords` | Alerta de seguridad preventiva inmediata. |
| **ALTO** | `🔥 HIGH` | `.gradle`, `.kts`, `.xml`, `.ps1`, `.sh`, `.cpp`, `Dockerfile`, `.dll`, `.exe`, `.so` | Archivos de construcción, scripts de sistema y binarios. |
| **MEDIO** | `⚠️ MEDIUM` | `.cs`, `.kt`, `.java`, `.js`, `.ts`, `.py`, `.json`, `.il`, `.fs`, `.vb`, `.graphql`, `.proto` | Código fuente ejecutable y lógica de negocio. |
| **BAJO** | `ℹ️ LOW` | `.md`, `.txt`, `.css`, `.svg`, `.gitignore`, `.editorconfig` | Documentación, estilos y recursos gráficos. |
```

### 📦 Los 26 Grupos del Cimiento (DirFoundation.cjs)

```php
| # | Grupo | Extensiones soportadas |
| --- | --- | --- |
| 01 | C# / .NET | `cs`, `csproj`, `sln`, `slnx`, `props`, `targets`, `xaml`, `resx` |
| 02 | F# / VB | `fs`, `fsproj`, `fsx`, `vb`, `vbproj` |
| 03 | IL / Assembly | `il`, `asm`, `s` |
| 04 | C / C++ | `c`, `h`, `cpp`, `cc`, `cxx`, `hpp`, `hh` |
| 05 | Rust / Go | `rs`, `go` |
| 06 | Swift / Kotlin / Dart | `swift`, `kt`, `kts`, `dart` |
| 07 | Python / Ruby / PHP / Lua | `py`, `pyi`, `rb`, `php`, `pl`, `pm`, `lua` |
| 08 | Java / JVM | `java`, `scala`, `groovy`, `clj` |
| 09 | JS / TS | `js`, `mjs`, `cjs`, `jsx`, `ts`, `mts`, `cts`, `tsx` |
| 10 | Web | `html`, `htm`, `css`, `scss`, `sass`, `less`, `styl`, `vue`, `svelte`, `astro` |
| 11 | Shell / Scripts | `sh`, `bash`, `zsh`, `fish`, `ps1`, `psd1`, `psm1`, `bat`, `cmd` |
| 12 | SQL / GraphQL | `sql`, `graphql`, `gql`, `proto` |
| 13 | Config / Data | `json`, `jsonc`, `json5`, `yaml`, `yml`, `toml`, `xml`, `ini`, `cfg`, `conf`, `env`, `properties`, `csv`, `tsv` |
| 14 | Docs | `md`, `markdown`, `mdx`, `txt`, `rst`, `adoc`, `tex`, `log` |
| 15 | SVG | `svg` |
| 16 | DevOps | `dockerfile`, `tf`, `tfvars`, `hcl`, `makefile`, `cmake`, `gradle`, `lock`, `sum` |
| 17 | Git | `gitignore`, `gitattributes`, `gitmodules`, `editorconfig` |
| 18 | Binarios | `exe`, `dll`, `so`, `dylib`, `a`, `lib`, `o`, `obj`, `msi`, `com`, `app`, `deb`, `rpm`, `apk`, `ipa`, `wasm`, `wat` |
| 19 | Datos | `bin`, `dat`, `data`, `db`, `sqlite`, `sqlite3`, `mdb`, `iso`, `img`, `dmg`, `vmdk`, `vhd`, `vhdx` |
| 20 | Modelos | `parquet`, `avro`, `orc`, `pkl`, `npy`, `npz`, `h5`, `hdf5`, `mat`, `tflite`, `onnx`, `pt`, `pth`, `pb`, `safetensors`, `gguf` |
| 21 | Imágenes | `png`, `jpg`, `jpeg`, `gif`, `webp`, `bmp`, `ico`, `tif`, `tiff`, `avif`, `heic`, `psd`, `ai`, `eps` |
| 22 | Docs binarios | `pdf`, `doc`, `docx`, `xls`, `xlsx`, `ppt`, `pptx` |
| 23 | Audio / Video | `mp3`, `wav`, `ogg`, `flac`, `m4a`, `aac`, `mp4`, `webm`, `mov`, `avi`, `mkv`, `flv` |
| 24 | Archivos | `zip`, `rar`, `7z`, `tar`, `gz`, `bz2`, `xz` |
| 25 | Fuentes | `ttf`, `otf`, `woff`, `woff2` |
| 26 | Certificados | `pfx`, `p12`, `pem`, `cer`, `crt`, `der`, `key`, `pub`, `sig`, `snk`, `lic`, `license`, `eula`, `nfo`, `slm`, `vlk` |

**Total: 230 extensiones · 121 legibles · 109 binarias**
```

---

## 🔄 Flujo de Trabajo Recomendado

Para evitar la congelación del navegador en proyectos pesados (>100 MB), se recomienda este flujo optimizado con **Sublime Text**:

```perl
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│ 1. CARGAR       │      │ 2. FILTRAR      │      │ 3. VALIDAR      │
│ Arrastra la     │ ───► │ Usa chips (▢/▣) │ ───► │ Inspecciona en  │
│ carpeta a OSTP. │      │ para seleccionar│      │ vista VALIDATE. │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                                                           │
┌─────────────────┐      ┌─────────────────┐               │
│ 5. SUBLIME TEXT │      │ 4. SAVE AS      │ ◄─────────────┘
│ Revisa, edita o │ ◄─── │ Exporta informe │
│ copia a LLM.    │      │ nativo en .md   │
└─────────────────┘      └─────────────────┘

```

> 💡 **Tip:** Puedes descargar la versión oficial de **Sublime Text** desde su 
[sitio web oficial](https://www.sublimetext.com/download). 

---

## 🛡️ Motores de Validación

En la pestaña **`✓ VALIDATE`**, el módulo `validator.js` procesa el proyecto bajo **detección contextual de tipo** (v3.5.9):

### 0. Context Detection (NUEVO en v3.5.9)

Antes de aplicar reglas, el validador detecta el **tipo real** de proyecto:

```php
| Tipo detectado | Reglas aplicadas |
| --- | --- |
| **`android`** | Version Rules + Annotation Processor + Nav IDs + Manifest + Security |
| **`web`** | Omite reglas Android, muestra "Validación no aplicable" |
| **`node`** | Omite reglas Android, muestra "Validación no aplicable" |
| **`python`** | Omite reglas Android, muestra "Validación no aplicable" |
| **`unknown`** | Omite reglas Android, muestra "Validación no aplicable" |
```

Esto elimina los **falsos positivos** (por ejemplo, reportar "Kotlin no encontrada" en un proyecto web).

### 1. Version Rules
Verifica compatibilidad entre Kotlin (`2.0.21`), AGP (`8.7.3`), Room (`2.7.0`) y Java (`JDK 17`).

### 2. Annotation Processor
Detecta desactualización de `kapt` frente a `ksp` con Kotlin 2.x.

### 3. Nav ID Rules
Sincroniza IDs entre `nav_graph.xml` y `bottom_nav_menu.xml`.

### 4. Manifest Rules
Compara el `MainActivity` declarado contra la ruta `.kt` real y exige `android:exported="true"`.

### 5. Security Rules
Previene fugas de información revisando que `.env`, `secrets` y `local.properties` estén dentro del `.gitignore`.

---

## ⌨️ Atajos de Teclado (Shortcuts)

```php
| Teclas | Acción | Teclas | Acción |
| --- | --- | --- | --- |
| Ctrl + O | Abrir carpeta de proyecto | Ctrl + 1..5 | Cambiar vistas (Tree, Read, Export, Validate, PS1) |
| Ctrl + F | Enfocar barra de búsqueda | Ctrl + M / T | Exportar rápido a `.md` o `.txt` |
| Ctrl + D | Activar Tema **Dark** ◐ | Ctrl + \ | Alternar visibilidad de Sidebar |
| Ctrl + Q | Activar Tema **Quantum** ✦ | Ctrl + / | Abrir panel de Atajos ⌨ |
| Ctrl + L | Limpiar terminal | Escape | Cerrar modales / búsqueda |
```

---

## 🛠️ Arquitectura de Software

Procesamiento puramente del lado del cliente (**Client-Side Only**), modularizado mediante **ES Modules**:

```ruby
index.html
  │
  └── src/core/app.js (Bootstrap)
        ├── core/state.js    --> Estado Reactivo Global
        ├── core/events.js   --> Event Bus Centralizado (Pub/Sub)
        ├── core/router.js   --> Router de Vistas
        │
        ├── modules/         --> Lógica de dominio (tree, reader, validator, exporter, cmd)
        └── ui/              --> Componentes UI (topbar, sidebar, terminal, modals, statusbar)

```

---

## ⚙️ Modos de Ejecución Local

No requiere de entornos Node.js ni compilación previa. Puedes ejecutarlo localmente sirviendo los archivos estáticos:

```bash
# Servir con Python 3
python -m http.server 8080

# O utilizar Live Serve en VS Code / Codium

# O servir con Node
npx serve -l 8080

```

Abre en tu navegador la dirección: `http://localhost:8080`

> 📴 **PWA offline (v1.2.0):** tras la primera visita, un Service Worker precachea la app completa.
> Puedes instalarla como aplicación (icono en el escritorio/móvil) y usarla **sin conexión**:
> carga de carpetas, árbol, lectura, búsqueda, validación y export funcionan 100% offline.

---

## 🧪 Extensiones Leídas (v3.5.9)

Los archivos que **antes no se podían leer** ahora son legibles gracias al cimiento v3.5.9:

```php
| Antes (v1.3.0) | Ahora (v3.5.9) |
| --- | --- |
| ❌ `.cs` (C#) | ✅ `📘 C#` |
| ❌ `.csproj` (MSBuild) | ✅ `📘 CSPROJ` |
| ❌ `.sln`, `.slnx` (Visual Studio) | ✅ `📘 SLN` |
| ❌ `.il`, `.asm` (IL Assembly) | ✅ `📘 IL` |
| ❌ `.fs`, `.fsproj` (F#) | ✅ `📘 F#` |
| ❌ `.vb`, `.vbproj` (Visual Basic) | ✅ `📘 VB` |
| ❌ `.xaml` (XAML) | ✅ `📘 XAML` |
| ❌ `.cpp`, `.cc`, `.cxx`, `.hpp` (C++) | ✅ `⚙️ C++` |
| ❌ `.c`, `.h` (C) | ✅ `⚙️ C` |
| ❌ `.rs` (Rust) | ✅ `🦀 RS` |
| ❌ `.go` (Go) | ✅ `🐹 GO` |
| ❌ `.swift` (Swift) | ✅ `🍎 SWIFT` |
| ❌ `.kt`, `.kts` (Kotlin) | ✅ `🟣 KT` |
| ❌ `.dart` (Dart) | ✅ `🎯 DART` |
| ❌ `.lua` (Lua) | ✅ `🌙 LUA` |
| ❌ `.pl`, `.pm` (Perl) | ✅ `🐪 PL` |
| ❌ `.scala`, `.groovy`, `.clj` | ✅ `🔴`, `🎸`, `🌿` |
| ❌ `.sql`, `.graphql`, `.gql`, `.proto` | ✅ `🗄️`, `🔷` |
```

### 🛑 Marcadores de No-Legibles

Los archivos que **no se leen** (por ser binarios o no-textuales) se marcan con iconos para distinguir tipos:

```php
| Icono | Tipo | Ejemplo |
| --- | --- | --- |
| `🛑` | Certificado / Ejecutable | `.pfx`, `.p12`, `.pem`, `.cer`, `.exe`, `.dll` |
| `📛` | Clave / Producto | `.key`, `.pub`, `.sig`, `.snk`, `.slm`, `.vlk` |
| `🚫` | Licencia / Imagen | `.lic`, `.license`, `.eula`, `.png`, `.jpg`, `.ico` |
| `🖼️` | Imagen | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.bmp`, `.ico` |
| `🎨` | Gráfico / Vector | `.svg`, `.psd`, `.ai`, `.eps` |
| `🎵` | Audio | `.mp3`, `.wav`, `.ogg`, `.flac` |
| `🎬` | Video | `.mp4`, `.webm`, `.mov`, `.avi`, `.mkv` |
| `📦` | Archivo | `.zip`, `.rar`, `.7z`, `.tar`, `.gz` |
| `🔤` | Fuente | `.ttf`, `.otf`, `.woff`, `.woff2` |
| `⚙️` | Ejecutable | `.exe`, `.msi`, `.com`, `.bat`, `.cmd`, `.ps1`, `.sh` |
| `🔩` | Biblioteca | `.dll`, `.so`, `.dylib`, `.lib`, `.a`, `.o`, `.obj` |
| `🗃️` | Datos | `.bin`, `.dat`, `.data`, `.db`, `.sqlite` |
| `💾` | Imagen disco | `.iso`, `.img`, `.dmg`, `.vmdk`, `.vhd` |
| `📊` | Tabular / Serializado | `.csv`, `.tsv`, `.parquet`, `.pkl`, `.npy` |
| `🧠` | Modelo ML | `.tflite`, `.onnx`, `.pt`, `.pth`, `.pb`, `.gguf` |
| `📕` | PDF | `.pdf` |
| `📘` `📗` `📙` | Office | `.docx`, `.xlsx`, `.pptx` |
```

---

## 🚀 PATHFINDER — Evolución

OSTP DevTool v3.5.9 es el **cimiento** de una evolución mayor llamada **PATHFINDER**, una ramificación de herramientas ontológicas provenientes de OSTP @echoShift que convierte al usuario en **operador OSTP** y al LLM en **AGENTE OSTP**.

```php
| Capa | Qué traduce | Estado |
| --- | --- | --- |
| Capa 0 | Proyecto → contexto literal (TREE, CONTENT, EXPORT, VALIDATE, CMD) | ✅ Base actual |
| Capa 1 | Binario PE → estructura PE legible (`.exe`, `.dll`) | 🔄 Pendiente |
| Capa 2 | Traducción literal consola ↔ AGENTE OSTP | 🔄 Pendiente |
| Capa 3 | Traducción literal de 64 idiomas de consola | 🔄 Pendiente |
| Capa 4 | Binario profundo (firmas, packers, entropía) | 🔄 Pendiente (con membresía) |
| Capa 5 | Integración con ostp-echoshift.com (CAPTCHA + login + API) | 🔄 Pendiente |
| Capa 6 | Integración con GORILLAHANDS (6 apps + PATHFINDER) | 🔄 Pendiente |
```

**PATHFINDER no predice. Lee. No adivina. Encuentra la coordenada exacta del nodo que el operador quiere cambiar.**

---

## 📝 Changelog v3.5.9

```php
| Fecha | Versión | Cambios principales |
| --- | --- | --- |
| 2026-12-26 | 3.5.9 | Cimiento STARWARS: 230 extensiones en 26 grupos, markers 🛑📛🚫, context detection, lectura .cs/.il/.fs/.vb/.cpp/.xaml, 121 legibles + 109 binarias |
| 2026-12-27 | 1.3.0 | Export mejorado para LLMs (JSON, selección fina, token budget) |
| 2026-12-27 | 1.2.0 | PWA offline (Service Worker, manifest, iconos) |
| 2026-12-27 | 1.1.1 | Corrección de XSS + rendimiento O(n) |
| 2026-08-18 | 1.1.0 | Validator completo (5 motores) |
| 2026-03-18 | 1.0.0 | Primer release — Scaffold completo |
```

Ver detalle completo en [`docs/md/CHANGELOG.md`](docs/md/CHANGELOG.md).

---

OSTP DevTool es un desarrollo libre bajo Licencia MIT.
OSTP · Operator Syncronic Technology Professional

---

      ________________________________________
  <!--████████████████ostp████████████████████-->
```

---

## 📋 Cambios clave respecto a v1.3.0

| Aspecto | v1.3.0 (README anterior) | v3.5.9 (README nuevo) |
|---------|--------------------------|------------------------|
| **Versión** | 1.3.0 | **3.5.9** |
| **Extensiones** | 57 | **230** |
| **Grupos** | — | **26 grupos completos** |
| **Cimiento** | — | **`DirFoundation.cjs` (STARWARS)** |
| **Legibles** | — | **121 extensiones** |
| **Binarias** | — | **109 extensiones** |
| **Markers** | — | **🛑 📛 🚫 🖼️ 🎵 🎬 📦 ⚙️ 🔩 🗃️ 🧠** (nuevo módulo) |
| **Context detection** | — | **`web`/`android`/`node`/`python`/`unknown`** |
| **Lectura .cs/.il/.fs/.vb** | ❌ | ✅ **Ahora legibles** |
| **Sección PATHFINDER** | — | ✅ **Nueva** |
| **Tabla de extensión leída** | — | ✅ **Antes/Después** |
| **Changelog visible** | — | ✅ **Tabla compacta** |
| **Branding** | `@echoShift · QUANTUM.qnu` | **Idéntico** |
| **Sello OSTP** | `<!--████████████████ostp████████████████████-->` | **Idéntico** |

---

**Pega este README.md en `C:\proyectos\dirtreegen-main_3.5.0\README.md` y en el próximo push se publica en GitHub Pages como v3.5.9.** 🚀
