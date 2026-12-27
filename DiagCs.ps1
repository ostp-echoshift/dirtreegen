# ═══════════════════════════════════════════════════════
#  DiagCs.ps1 — ¿Por qué .cs no se lee?
# ═══════════════════════════════════════════════════════
$ROOT = "C:\proyectos\dirtreegen-main_3.5.0"
cd $ROOT

Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  DiagCs.ps1 — Diagnóstico .cs" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# ── [1] Estado del repo local ──────────────────────────
Write-Host "[1] Repo local:" -ForegroundColor Yellow
git log --oneline -3
Write-Host ""
git status --short
Write-Host ""

# ── [2] ¿Está .cs en classify.json local? ──────────────
Write-Host "[2] classify.json LOCAL:" -ForegroundColor Yellow
if (Test-Path "config\classify.json") {
    $cfg = Get-Content "config\classify.json" -Raw | ConvertFrom-Json
    $hasCs = $cfg.extensions.PSObject.Properties.Name -contains "cs"
    $csInText = $cfg.textExtensions -contains "cs"
    $totalExt = $cfg.extensions.PSObject.Properties.Name.Count
    $totalText = $cfg.textExtensions.Count
    Write-Host "  Total extensions: $totalExt" -ForegroundColor Gray
    Write-Host "  Total textExtensions: $totalText" -ForegroundColor Gray
    Write-Host "  .cs en extensions: $hasCs" -ForegroundColor $(if($hasCs){'Green'}else{'Red'})
    Write-Host "  .cs en textExtensions: $csInText" -ForegroundColor $(if($csInText){'Green'}else{'Red'})
} else {
    Write-Host "  NO EXISTE config/classify.json" -ForegroundColor Red
}
Write-Host ""

# ── [3] ¿sidebar.js usa textExtensions? ────────────────
Write-Host "[3] sidebar.js isText():" -ForegroundColor Yellow
if (Test-Path "src\ui\sidebar\sidebar.js") {
    $src = Get-Content "src\ui\sidebar\sidebar.js" -Raw
    $usesTextExt = $src -match "textExtensions"
    $usesClassify = $src -match "classify"
    $usesNonText = $src -match "__NON_TEXT"
    $hasHardcoded = $src -match "\[\s*['""](js|ts|json|md|css|html)['""]"
    Write-Host "  usa textExtensions: $usesTextExt" -ForegroundColor $(if($usesTextExt){'Green'}else{'Yellow'})
    Write-Host "  usa classify: $usesClassify" -ForegroundColor $(if($usesClassify){'Green'}else{'Yellow'})
    Write-Host "  usa __NON_TEXT: $usesNonText" -ForegroundColor $(if($usesNonText){'Green'}else{'Yellow'})
    Write-Host "  tiene lista hardcoded: $hasHardcoded" -ForegroundColor $(if($hasHardcoded){'Red'}else{'Green'})
} else {
    Write-Host "  NO EXISTE sidebar.js" -ForegroundColor Red
}
Write-Host ""

# ── [4] ¿reader.js tiene __EXT_META? ───────────────────
Write-Host "[4] reader.js:" -ForegroundColor Yellow
if (Test-Path "src\modules\reader\reader.js") {
    $src = Get-Content "src\modules\reader\reader.js" -Raw
    $hasExtMeta = $src -match "__EXT_META"
    $readsContent = $src -match "\.text\(\)"
    $usesIsText = $src -match "isText"
    Write-Host "  __EXT_META: $hasExtMeta" -ForegroundColor $(if($hasExtMeta){'Green'}else{'Red'})
    Write-Host "  lee .text(): $readsContent" -ForegroundColor $(if($readsContent){'Green'}else{'Yellow'})
    Write-Host "  usa isText(): $usesIsText" -ForegroundColor $(if($usesIsText){'Green'}else{'Yellow'})
} else {
    Write-Host "  NO EXISTE reader.js" -ForegroundColor Red
}
Write-Host ""

# ── [5] ¿search.js busca en .content? ──────────────────
Write-Host "[5] search.js:" -ForegroundColor Yellow
if (Test-Path "src\modules\search\search.js") {
    $src = Get-Content "src\modules\search\search.js" -Raw
    $searchesContent = $src -match "\.content"
    $hasHardcoded = $src -match "\[\s*['""](js|ts|json|md)['""]"
    Write-Host "  busca en .content: $searchesContent" -ForegroundColor $(if($searchesContent){'Green'}else{'Red'})
    Write-Host "  hardcoded: $hasHardcoded" -ForegroundColor $(if($hasHardcoded){'Red'}else{'Green'})
} else {
    Write-Host "  NO EXISTE search.js" -ForegroundColor Red
}
Write-Host ""

# ── [6] ¿El archivo de ejemplo existe? ─────────────────
Write-Host "[6] Archivo de ejemplo:" -ForegroundColor Yellow
$ejemplo = "C:\proyectos\ILSpy-master\TestPlugin\CustomOptionsViewModel.cs"
if (Test-Path $ejemplo) {
    $size = (Get-Item $ejemplo).Length
    Write-Host "  ✅ Existe: CustomOptionsViewModel.cs ($size bytes)" -ForegroundColor Green
    $firstLine = Get-Content $ejemplo -TotalCount 3
    Write-Host "  Primeras líneas:" -ForegroundColor Gray
    $firstLine | ForEach-Object { Write-Host "    $_" -ForegroundColor Gray }
} else {
    Write-Host "  ❌ NO existe: $ejemplo" -ForegroundColor Red
}
Write-Host ""

# ── [7] ¿El portal público está actualizado? ───────────
Write-Host "[7] Portal público (GitHub Pages):" -ForegroundColor Yellow
try {
    $portal = Invoke-WebRequest -Uri "https://ostp-echoshift.github.io/dirtreegen/config/classify.json" -UseBasicParsing -TimeoutSec 10
    $portalCfg = $portal.Content | ConvertFrom-Json
    $portalExtCount = $portalCfg.extensions.PSObject.Properties.Name.Count
    $portalTextCount = $portalCfg.textExtensions.Count
    $portalHasCs = $portalCfg.textExtensions -contains "cs"
    Write-Host "  Total extensions: $portalExtCount" -ForegroundColor Gray
    Write-Host "  Total textExtensions: $portalTextCount" -ForegroundColor Gray
    Write-Host "  .cs en textExtensions: $portalHasCs" -ForegroundColor $(if($portalHasCs){'Green'}else{'Red'})
    if ($portalExtCount -lt 230) {
        Write-Host "  ⚠️  PORTAL DESACTUALIZADO (esperado 230, tiene $portalExtCount)" -ForegroundColor Red
        Write-Host "  → El push NO se completó. Hay que resolver el rebase." -ForegroundColor Red
    }
} catch {
    Write-Host "  ❌ No se pudo conectar al portal: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  FIN DIAGNÓSTICO" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""