# Safe Windows installer for @lumiacgn/dsh-theme-ruruka
# - Never touches app.asar or official @deepseek-ai/* packages.
# - Backs up cordis.patch.yml and any previous copy before replacing.
# - Idempotently adds/verifies id: ui-skin-ruruka.

param(
  [string]$ProfilePath = "$env:USERPROFILE\.dsh\profiles\desktop"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$PkgName = "@lumiacgn/dsh-theme-ruruka"
$TargetDir = Join-Path $ProfilePath "node_modules\@lumiacgn\dsh-theme-ruruka"
$StagingDir = Join-Path $ProfilePath ".ruruka-staging-$(Get-Date -Format 'yyyyMMddHHmmss')"
$PatchFile = Join-Path $ProfilePath "cordis.patch.yml"

if (-not (Test-Path $ProfilePath)) {
  throw "DSH profile path not found: $ProfilePath"
}

Write-Host "[1/4] Staging plugin package..." -ForegroundColor Cyan
New-Item -ItemType Directory -Path $StagingDir -Force | Out-Null
Copy-Item (Join-Path $RepoRoot "package.json") $StagingDir
Copy-Item (Join-Path $RepoRoot "cordis.patch.yml") $StagingDir
Copy-Item (Join-Path $RepoRoot "skin.json") $StagingDir
Copy-Item (Join-Path $RepoRoot "lib") (Join-Path $StagingDir "lib") -Recurse

Write-Host "[2/4] Backing up and installing into node_modules..." -ForegroundColor Cyan
$ScopeParent = Split-Path -Parent $TargetDir
if (-not (Test-Path $ScopeParent)) { New-Item -ItemType Directory -Path $ScopeParent -Force | Out-Null }
if (Test-Path $TargetDir) {
  $BackupDir = "$TargetDir.backup-$(Get-Date -Format 'yyyyMMddHHmmss')"
  Move-Item $TargetDir $BackupDir
  Write-Host "  Backed up previous package to $BackupDir"
}
Move-Item $StagingDir $TargetDir

Write-Host "[3/4] Updating cordis.patch.yml idempotently..." -ForegroundColor Cyan
if (Test-Path $PatchFile) {
  $PatchBackup = "$PatchFile.backup-$(Get-Date -Format 'yyyyMMddHHmmss')"
  Copy-Item $PatchFile $PatchBackup
  $Content = Get-Content $PatchFile -Raw -Encoding UTF8
  if ($Content -notmatch 'id:\s*ui-skin-ruruka') {
    $Entry = "`r`n- insert:`r`n    - id: ui-skin-ruruka`r`n      name: '$PkgName'`r`n"
    Add-Content -Path $PatchFile -Value $Entry -Encoding UTF8
    Write-Host "  Inserted ui-skin-ruruka entry (backup: $PatchBackup)"
  } else {
    Write-Host "  Entry ui-skin-ruruka already present (no duplicate added)."
  }
} else {
  $NewPatch = "- insert:`r`n    - id: ui-skin-ruruka`r`n      name: '$PkgName'`r`n"
  Set-Content -Path $PatchFile -Value $NewPatch -Encoding UTF8
}

Write-Host "[4/4] Done! Restart or refresh DSH to load @lumiacgn/dsh-theme-ruruka." -ForegroundColor Green
Write-Host "  Note: Switch Light/Dark in DSH Settings -> Appearance (or press Ctrl+Alt+R)."
