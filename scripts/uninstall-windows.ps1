# Clean Windows uninstaller for @lumiacgn/dsh-theme-ruruka
param(
  [string]$ProfilePath = "$env:USERPROFILE\.dsh\profiles\desktop"
)

$ErrorActionPreference = "Stop"
$TargetDir = Join-Path $ProfilePath "node_modules\@lumiacgn\dsh-theme-ruruka"
$PatchFile = Join-Path $ProfilePath "cordis.patch.yml"

if (Test-Path $PatchFile) {
  $Backup = "$PatchFile.uninstall-backup-$(Get-Date -Format 'yyyyMMddHHmmss')"
  Copy-Item $PatchFile $Backup
  $Lines = Get-Content $PatchFile -Encoding UTF8
  $Out = New-Object System.Collections.Generic.List[string]
  $Skip = 0
  for ($i = 0; $i -lt $Lines.Count; $i++) {
    if ($Lines[$i] -match '^\s*-\s*insert:\s*$' -and ($i + 1) -lt $Lines.Count -and $Lines[$i + 1] -match 'id:\s*ui-skin-ruruka') {
      $i += 2
      continue
    }
    if ($Lines[$i] -match 'id:\s*ui-skin-ruruka') {
      if ($i + 1 -lt $Lines.Count -and $Lines[$i + 1] -match 'dsh-theme-ruruka') { $i += 1 }
      continue
    }
    $Out.Add($Lines[$i])
  }
  Set-Content -Path $PatchFile -Value $Out -Encoding UTF8
  Write-Host "Removed ui-skin-ruruka from cordis.patch.yml (backup: $Backup)"
}

if (Test-Path $TargetDir) {
  Remove-Item $TargetDir -Recurse -Force
  Write-Host "Removed package directory: $TargetDir"
}

Write-Host "Uninstall complete. Restart or refresh DSH to restore the native theme." -ForegroundColor Green
