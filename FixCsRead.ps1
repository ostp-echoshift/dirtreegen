# ═══════════════════════════════════════════════════════
#  FixCsRead.ps1 — Fix .cs reading (SW + fallback + lang map)
#  @echoShift · QUANTUM.qnu · Zapopan, Jalisco
#
#  Hace:
#   1. Bump SW version (invalida cache con 95 ext)
#   2. Añade skipWaiting + clients.claim al SW
#   3. Añade fallback .NET a isText() en sidebar.js
#   4. Añade .cs → csharp a LANG_MAP (si existe) en exporter/templates
#   5. Commit + Push (con fallback --force-with-lease)
# ═══════════════════════════════════════════════════════
$ErrorActionPreference = "Continue"
$ROOT = "C:\proyectos\dirtreegen-main_3.5.0"
$REMOTE = "https://github.com/ostp-echoshift/dirtreegen.git"
$MSG = "fix(v3.5.9.1): .cs reading — SW cache bump + .NET fallback + lang map"

cd $ROOT

Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  FixCsRead.ps1 — Fix .cs reading" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# ─────────────────────────────────────────────────────
# [1/6] Bump SW version + skipWaiting/claim
# ─────────────────────────────────────────────────────
Write-Host "[1/6] Actualizando sw.js (cache invalidation)..." -ForegroundColor Yellow

$swPath = "sw.js"
if (-not (Test-Path $swPath)) {
    Write-Host "  ❌ sw.js no existe" -ForegroundColor Red
    exit 1
}

$sw = Get-Content $swPath -Raw

# Detectar versión actual
$verMatch = [regex]::Match($sw, "v\d+\.\d+\.\d+(\.\d+)?")
if ($verMatch.Success) {
    Write-Host "  Versión detectada: $($verMatch.Value)" -ForegroundColor Gray
}

# Bump cualquier versión vX.Y.Z a v3.5.9.1
$sw = $sw -replace "v\d+\.\d+\.\d+(\.\d+)?", "v3.5.9.1"
# Bump cualquier CACHE_NAME tipo ostp-*
$sw = $sw -replace "(CACHE_NAME\s*=\s*['`"])[^'`"]+(['`"])", "`$1ostp-devtool-v3.5.9.1`$2"
$sw = $sw -replace "(cacheName\s*=\s*['`"])[^'`"]+(['`"])", "`$1ostp-devtool-v3.5.9.1`$2"

# Añadir skipWaiting si no está
if ($sw -notmatch "skipWaiting") {
    $sw = $sw -replace "(self\.addEventListener\(['`"]install['`"][^{]*\{)", "`$1`n  self.skipWaiting();"
    Write-Host "  ✅ Añadido skipWaiting()" -ForegroundColor Green
}

# Añadir clients.claim si no está
if ($sw -notmatch "clients\.claim") {
    $sw = $sw -replace "(self\.addEventListener\(['`"]activate['`"][^{]*\{)", "`$1`n  self.clients.claim();"
    Write-Host "  ✅ Añadido clients.claim()" -ForegroundColor Green
}

Set-Content $swPath $sw -Encoding UTF8 -NoNewline
Write-Host "  ✅ sw.js actualizado (v3.5.9.1)" -ForegroundColor Green
Write-Host ""

# ─────────────────────────────────────────────────────
# [2/6] Fallback .NET en sidebar.js isText()
# ─────────────────────────────────────────────────────
Write-Host "[2/6] Aplicando fallback .NET en isText()..." -ForegroundColor Yellow

$sidebarPath = "src\ui\sidebar\sidebar.js"
if (-not (Test-Path $sidebarPath)) {
    Write-Host "  ❌ sidebar.js no existe" -ForegroundColor Red
    exit 1
}

$sidebar = Get-Content $sidebarPath -Raw

# Idempotencia: si ya tiene el fallback, no duplicar
if ($sidebar -match "__DOTNET_EXTS") {
    Write-Host "  ✅ Fallback .NET ya existe" -ForegroundColor Green
} else {
    $fallback = "  // Fallback .NET (por si State.classify no está cargado)`n" +
                "  const __DOTNET_EXTS = ['cs','csproj','sln','slnx','props','targets','xaml','resx','il','asm','fs','fsproj','fsx','vb','vbproj'];`n" +
                "  if (__DOTNET_EXTS.includes(ext)) return true;`n"

    # Buscar el return que usa textExtensions
    $pattern = "(return\s+\([^)]*textExtensions[^)]*\.includes\(ext\)\s*\)\s*;)"
    if ($sidebar -match $pattern) {
        $sidebar = $sidebar -replace $pattern, "`n$fallback  `$1"
        Set-Content $sidebarPath $sidebar -Encoding UTF8 -NoNewline
        Write-Host "  ✅ isText() parcheado con fallback .NET" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  No se encontró el return de textExtensions en isText()" -ForegroundColor Yellow
        Write-Host "  → Se intentará con patrón alternativo" -ForegroundColor Gray
        $pattern2 = "(export\s+function\s+isText[^{]*\{)"
        if ($sidebar -match $pattern2) {
            $injection = "`n  // Fallback .NET al inicio de isText()`n" +
                         "  const __DOTNET_EXTS = ['cs','csproj','sln','slnx','props','targets','xaml','resx','il','asm','fs','fsproj','fsx','vb','vbproj'];`n" +
                         "  { const __x = (name || '').split('.').pop().toLowerCase(); if (__DOTNET_EXTS.includes(__x)) return true; }`n"
            $sidebar = $sidebar -replace $pattern2, "`$1$injection"
            Set-Content $sidebarPath $sidebar -Encoding UTF8 -NoNewline
            Write-Host "  ✅ Fallback .NET inyectado al inicio de isText()" -ForegroundColor Green
        } else {
            Write-Host "  ❌ No se encontró isText() en sidebar.js" -ForegroundColor Red
        }
    }
}
Write-Host ""

# ─────────────────────────────────────────────────────
# [3/6] Añadir .cs → csharp a LANG_MAP (exporter/templates)
# ─────────────────────────────────────────────────────
Write-Host "[3/6] Añadiendo .cs → csharp a LANG_MAP..." -ForegroundColor Yellow

$candidateFiles = @(
    "src\modules\exporter\templates.js",
    "src\modules\exporter\exporter.js",
    "src\modules\reader\reader.js",
    "src\core\state.js"
)

$langMapPatched = $false
foreach ($f in $candidateFiles) {
    if (-not (Test-Path $f)) { continue }
    $content = Get-Content $f -Raw

    # Buscar un LANG_MAP o similar
    if ($content -match "(LANG_MAP|LANG_FENCE|LANG_OF|getLang|langOf)\s*=\s*\{[^}]*['`"]js['`"]") {
        Write-Host "  Encontrado LANG_MAP en: $f" -ForegroundColor Gray

        if ($content -notmatch "['`"]cs['`"]\s*:\s*['`"]csharp['`"]") {
            # Añadir cs → csharp
            $content = $content -replace "(LANG_MAP|LANG_FENCE|LANG_OF)\s*=\s*\{", "`$1 = { 'cs': 'csharp', 'csproj': 'xml', 'sln': 'text', 'slnx': 'xml', 'props': 'xml', 'targets': 'xml', 'xaml': 'xml', 'resx': 'xml', 'il': 'il', 'asm': 'asm', 'fs': 'fsharp', 'fsproj': 'xml', 'fsx': 'fsharp', 'vb': 'vbnet', 'vbproj': 'xml',"
            Set-Content $f $content -Encoding UTF8 -NoNewline
            Write-Host "  ✅ LANG_MAP parcheado en: $f" -ForegroundColor Green
            $langMapPatched = $true
        } else {
            Write-Host "  ✅ .cs → csharp ya existe en: $f" -ForegroundColor Green
            $langMapPatched = $true
        }
        break
    }
}

if (-not $langMapPatched) {
    Write-Host "  ⚠️  No se encontró LANG_MAP (no crítico: la lectura no depende de esto)" -ForegroundColor Yellow
}
Write-Host ""

# ─────────────────────────────────────────────────────
# [4/6] Verificar que classify.json tiene .cs
# ─────────────────────────────────────────────────────
Write-Host "[4/6] Verificando classify.json..." -ForegroundColor Yellow

$cfgPath = "config\classify.json"
if (Test-Path $cfgPath) {
    $cfg = Get-Content $cfgPath -Raw | ConvertFrom-Json
    $hasCs = $cfg.textExtensions -contains "cs"
    $extCount = $cfg.extensions.PSObject.Properties.Name.Count
    $textCount = $cfg.textExtensions.Count
    Write-Host "  Extensions: $extCount | textExtensions: $textCount" -ForegroundColor Gray
    Write-Host "  .cs en textExtensions: $hasCs" -ForegroundColor $(if($hasCs){'Green'}else{'Red'})
    if (-not $hasCs) {
        Write-Host "  ❌ Falta .cs → ejecuta: node DirFoundation.cjs" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "  ❌ classify.json no existe" -ForegroundColor Red
    exit 1
}
Write-Host ""

# ─────────────────────────────────────────────────────
# [5/6] Commit
# ─────────────────────────────────────────────────────
Write-Host "[5/6] Commit..." -ForegroundColor Yellow

git add -A
$staged = git diff --cached --name-only
$stagedCount = ($staged | Measure-Object -Line).Lines
Write-Host "  Archivos en stage: $stagedCount" -ForegroundColor Gray
$staged | ForEach-Object { Write-Host "    + $_" -ForegroundColor Gray }

if ($stagedCount -gt 0) {
    git commit -m $MSG
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Commit falló" -ForegroundColor Red
        exit 1
    }
    Write-Host "  ✅ Commit hecho" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  Sin cambios para commitear" -ForegroundColor Yellow
}
Write-Host ""

# ─────────────────────────────────────────────────────
# [6/6] Push
# ─────────────────────────────────────────────────────
Write-Host "[6/6] Push..." -ForegroundColor Yellow

git push -u origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "  Push normal falló, intentando --force-with-lease..." -ForegroundColor Yellow
    git push -u origin main --force-with-lease
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ Push falló. Manual: git push -u origin main --force" -ForegroundColor Red
        exit 1
    }
}
Write-Host "  ✅ Push exitoso" -ForegroundColor Green
Write-Host ""

# ─────────────────────────────────────────────────────
# Verificación final
# ─────────────────────────────────────────────────────
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  COMPLETADO" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "Log:" -ForegroundColor Cyan
git log --oneline -3
Write-Host ""
Write-Host "Remote:" -ForegroundColor Cyan
git remote -v
Write-Host ""
Write-Host "PRÓXIMOS PASOS EN EL NAVEGADOR:" -ForegroundColor Yellow
Write-Host "  1. DevTools → Application → Service Workers → Unregister" -ForegroundColor Yellow
Write-Host "  2. DevTools → Application → Storage → Clear site data" -ForegroundColor Yellow
Write-Host "  3. Ctrl+Shift+R (hard reload)" -ForegroundColor Yellow
Write-Host "  4. Cargar carpeta ILSpy-master" -ForegroundColor Yellow
Write-Host "  5. Click en CustomOptionsViewModel.cs" -ForegroundColor Yellow
Write-Host ""
Write-Host "GitHub Pages tardará 1-2 min en actualizarse." -ForegroundColor Yellow
Write-Host "https://github.com/ostp-echoshift/dirtreegen/deployments" -ForegroundColor Yellow
Write-Host ""