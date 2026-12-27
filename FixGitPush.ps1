# ═══════════════════════════════════════════════════════
#  FixGitPush.ps1 — Re-Push (v2)
#  @echoShift · QUANTUM.qnu · Zapopan, Jalisco
#
#  Diseñado para RE-PUSH:
#    - Si .git/ existe pero hay cambios nuevos → commit + push
#    - Si .git/ existe y no hay cambios → solo push
#    - Si hay rebase en progreso → abortar y reintentar
#    - Si el remoto tiene divergencia → rebase o force-with-lease
# ═══════════════════════════════════════════════════════
$ErrorActionPreference = "Continue"
$ROOT    = "C:\proyectos\dirtreegen-main_3.5.0"
$REMOTE  = "https://github.com/ostp-echoshift/dirtreegen.git"
$MSG     = "feat(v3.5.9): README cimiento + motores de busqueda"

cd $ROOT

Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  FixGitPush.ps1 (v2) — Re-Push" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# ── [1/8] Verificar .git/ ──────────────────────────────
Write-Host "[1/8] Verificando .git/ ..." -ForegroundColor Yellow
if (-not (Test-Path ".git")) {
    Write-Host "  .git/ no existe. Inicializando ..." -ForegroundColor Yellow
    git init -b main
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: git init fallo." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "  .git/ existe." -ForegroundColor Gray
}

# ── [2/8] Detectar rebase en progreso ──────────────────
Write-Host "[2/8] Detectando rebase en progreso ..." -ForegroundColor Yellow
$rebaseActive = $false
foreach ($f in @(".git\REBASE_HEAD", ".git\rebase-merge", ".git\rebase-apply")) {
    if (Test-Path $f) { $rebaseActive = $true; break }
}
if ($rebaseActive) {
    Write-Host "  Rebase en progreso. Abortando ..." -ForegroundColor Yellow
    git rebase --abort
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: no se pudo abortar rebase." -ForegroundColor Red
        Write-Host "  Manual: git rebase --abort" -ForegroundColor Red
        exit 1
    }
    Write-Host "  Rebase abortado." -ForegroundColor Green
} else {
    Write-Host "  Sin rebase activo." -ForegroundColor Gray
}

# ── [3/8] Configurar identidad ─────────────────────────
Write-Host "[3/8] Configurando identidad ..." -ForegroundColor Yellow
git config user.name  "ostp-echoshift"
git config user.email "ostp-echoshift@users.noreply.github.com"

# ── [4/8] Configurar remote ────────────────────────────
Write-Host "[4/8] Configurando remote ..." -ForegroundColor Yellow
$existing = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0 -or -not $existing) {
    git remote add origin $REMOTE
    Write-Host "  remote origin añadido" -ForegroundColor Gray
} elseif ($existing -ne $REMOTE) {
    git remote set-url origin $REMOTE
    Write-Host "  remote origin corregido" -ForegroundColor Gray
} else {
    Write-Host "  remote origin OK: $existing" -ForegroundColor Gray
}

# ── [5/8] Ver cambios locales ──────────────────────────
Write-Host "[5/8] Verificando cambios locales ..." -ForegroundColor Yellow
git add -A
$staged = git diff --cached --name-only
$stagedCount = ($staged | Measure-Object -Line).Lines
Write-Host "  Archivos en stage: $stagedCount" -ForegroundColor Gray
if ($stagedCount -gt 0) {
    $staged | ForEach-Object { Write-Host "    + $_" -ForegroundColor Gray }
}

# ── [6/8] Commit (solo si hay cambios) ─────────────────
Write-Host "[6/8] Commit ..." -ForegroundColor Yellow
if ($stagedCount -gt 0) {
    git commit -m $MSG
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: commit fallo." -ForegroundColor Red
        exit 1
    }
    Write-Host "  Commit hecho." -ForegroundColor Green
} else {
    Write-Host "  Sin cambios que commitear." -ForegroundColor Gray
}

# ── [7/8] Pull --rebase ────────────────────────────────
Write-Host "[7/8] Pull --rebase origin main ..." -ForegroundColor Yellow
git pull --rebase origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "  Fallo rebase. Intentando con --allow-unrelated-histories ..." -ForegroundColor Yellow
    git pull --rebase origin main --allow-unrelated-histories
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: pull fallo con conflictos." -ForegroundColor Red
        Write-Host "  Resolver en Sublime Text y luego:" -ForegroundColor Red
        Write-Host "    git add ." -ForegroundColor Red
        Write-Host "    git rebase --continue" -ForegroundColor Red
        Write-Host "    git push -u origin main" -ForegroundColor Red
        exit 1
    }
}

# ── [8/8] Push ─────────────────────────────────────────
Write-Host "[8/8] Push a origin main ..." -ForegroundColor Yellow
$beforePush = git rev-parse HEAD
git push -u origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "  Push normal fallo. Intentando con --force-with-lease ..." -ForegroundColor Yellow
    git push -u origin main --force-with-lease
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: push fallo." -ForegroundColor Red
        Write-Host "  Opción manual: git push -u origin main --force" -ForegroundColor Red
        exit 1
    }
}
Write-Host "  Push exitoso." -ForegroundColor Green

# ── Verificación final ─────────────────────────────────
Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  RE-PUSH COMPLETADO" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Green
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
Write-Host "GitHub Pages tardara 1-2 min en actualizarse." -ForegroundColor Yellow
Write-Host "Verifica en: https://github.com/ostp-echoshift/dirtreegen/deployments" -ForegroundColor Yellow
Write-Host ""