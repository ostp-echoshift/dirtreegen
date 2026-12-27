# ═══════════════════════════════════════════════════════
#  FixGitPush.ps1 — Limpia rebase + commit + push
#  @echoShift · QUANTUM.qnu · Zapopan, Jalisco
# ═══════════════════════════════════════════════════════
$ErrorActionPreference = "Continue"
$ROOT = "C:\proyectos\dirtreegen-main_3.5.0"
$REMOTE = "https://github.com/ostp-echoshift/dirtreegen.git"
$MSG = "feat(v3.5.1): cimiento STARWARS — 230 extensiones"

cd $ROOT

Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  FixGitPush.ps1 — Limpia rebase + commit + push" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# ── [1] Ver estado actual ──────────────────────────────
Write-Host "[1/7] Ver estado actual ..." -ForegroundColor Yellow
git status
Write-Host ""

# ── [2] Detectar rebase en progreso ────────────────────
Write-Host "[2/7] Detectando rebase en progreso ..." -ForegroundColor Yellow
$rebaseActive = $false
if (Test-Path ".git\REBASE_HEAD") { $rebaseActive = $true }
if (Test-Path ".git\rebase-merge") { $rebaseActive = $true }
if (Test-Path ".git\rebase-apply") { $rebaseActive = $true }

if ($rebaseActive) {
    Write-Host "  Rebase en progreso detectado. Abortando ..." -ForegroundColor Yellow
    git rebase --abort
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: no se pudo abortar el rebase. Limpieza manual requerida." -ForegroundColor Red
        Write-Host "  Ejecuta manualmente: git rebase --abort" -ForegroundColor Red
        exit 1
    }
    Write-Host "  Rebase abortado correctamente." -ForegroundColor Green
} else {
    Write-Host "  No hay rebase en progreso." -ForegroundColor Gray
}
Write-Host ""

# ── [3] Verificar remote ───────────────────────────────
Write-Host "[3/7] Verificando remote ..." -ForegroundColor Yellow
$existing = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0 -or -not $existing) {
    git remote add origin $REMOTE
    Write-Host "  remote origin añadido" -ForegroundColor Gray
} else {
    if ($existing -ne $REMOTE) {
        git remote set-url origin $REMOTE
    }
    Write-Host "  remote origin: $existing" -ForegroundColor Gray
}
Write-Host ""

# ── [4] Verificar si hay commits ───────────────────────
Write-Host "[4/7] Verificando commits ..." -ForegroundColor Yellow
$log = git log --oneline -1 2>$null
if ($LASTEXITCODE -ne 0 -or -not $log) {
    Write-Host "  No hay commits. Haciendo commit inicial ..." -ForegroundColor Yellow
    git add -A
    $staged = git diff --cached --name-only
    $stagedCount = ($staged | Measure-Object -Line).Lines
    Write-Host "  Archivos en stage: $stagedCount" -ForegroundColor Gray
    if ($stagedCount -eq 0) {
        Write-Host "  ERROR: nada que commitear." -ForegroundColor Red
        exit 1
    }
    git commit -m $MSG
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: commit fallo." -ForegroundColor Red
        exit 1
    }
    Write-Host "  Commit hecho." -ForegroundColor Green
} else {
    Write-Host "  Commit existente: $log" -ForegroundColor Gray
    # Verificar si hay cambios sin commitear
    $untracked = git status --porcelain
    if ($untracked) {
        Write-Host "  Hay cambios sin commitear. Commiteando ..." -ForegroundColor Yellow
        git add -A
        git commit -m $MSG
    }
}
Write-Host ""

# ── [5] Verificar estado de la rama local ──────────────
Write-Host "[5/7] Estado de la rama local ..." -ForegroundColor Yellow
$localBranch = git rev-parse --abbrev-ref HEAD
Write-Host "  Rama actual: $localBranch" -ForegroundColor Gray
$localCommit = git rev-parse HEAD
Write-Host "  HEAD local: $localCommit" -ForegroundColor Gray
Write-Host ""

# ── [6] Push ───────────────────────────────────────────
Write-Host "[6/7] Push a origin main ..." -ForegroundColor Yellow
git push -u origin main --force-with-lease
if ($LASTEXITCODE -ne 0) {
    Write-Host "  Push con --force-with-lease fallo. Intentando push normal ..." -ForegroundColor Yellow
    git push -u origin main
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: push fallo. Requiere force o revisión manual." -ForegroundColor Red
        Write-Host "  Opción: git push -u origin main --force" -ForegroundColor Red
        exit 1
    }
}
Write-Host "  Push exitoso." -ForegroundColor Green
Write-Host ""

# ── [7] Verificación final ─────────────────────────────
Write-Host "[7/7] Verificación final ..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Log:" -ForegroundColor Cyan
git log --oneline -3
Write-Host ""
Write-Host "Status:" -ForegroundColor Cyan
git status
Write-Host ""
Write-Host "Remote:" -ForegroundColor Cyan
git remote -v
Write-Host ""

Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  COMPLETADO" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "GitHub Pages tardara 1-2 min en actualizarse." -ForegroundColor Yellow
Write-Host "Verifica en: https://github.com/ostp-echoshift/dirtreegen/deployments" -ForegroundColor Yellow
Write-Host ""