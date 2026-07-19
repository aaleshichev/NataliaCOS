$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$localRoot = Join-Path $projectRoot ".local"
$tempRoot = Join-Path $localRoot "tmp"
$npmCacheRoot = Join-Path $localRoot "npm-cache"
$playwrightRoot = Join-Path $localRoot "playwright-browsers"
$xdgCacheRoot = Join-Path $localRoot "cache"
$xdgConfigRoot = Join-Path $localRoot "config"
$xdgDataRoot = Join-Path $localRoot "data"
$xdgStateRoot = Join-Path $localRoot "state"
$nodeBin = Join-Path $localRoot "tools\netlify-cli-node22-26.2.0\node_modules\node\bin"
$netlifyBin = Join-Path $localRoot "tools\netlify-cli-25.6.2\node_modules\.bin"
$railwayBin = Join-Path $localRoot "tools\railway-cli-5.27.0\node_modules\.bin"

foreach ($directory in @(
  $localRoot,
  $tempRoot,
  $npmCacheRoot,
  $playwrightRoot,
  $xdgCacheRoot,
  $xdgConfigRoot,
  $xdgDataRoot,
  $xdgStateRoot
)) {
  New-Item -ItemType Directory -Force -Path $directory | Out-Null
}

$localToolDirectories = @($nodeBin, $netlifyBin, $railwayBin) |
  Where-Object { Test-Path -LiteralPath $_ }
$existingPath = @($env:PATH -split ";") |
  Where-Object { $_ -and $_ -notin $localToolDirectories }

$env:TEMP = $tempRoot
$env:TMP = $tempRoot
$env:NPM_CONFIG_CACHE = $npmCacheRoot
$env:PLAYWRIGHT_BROWSERS_PATH = $playwrightRoot
$env:XDG_CACHE_HOME = $xdgCacheRoot
$env:XDG_CONFIG_HOME = $xdgConfigRoot
$env:XDG_DATA_HOME = $xdgDataRoot
$env:XDG_STATE_HOME = $xdgStateRoot
$env:NATALYA_PROJECT_ROOT = $projectRoot
$env:PATH = (@($localToolDirectories) + $existingPath) -join ";"

Write-Host "Natalya Milner project storage is pinned to $localRoot"
Write-Host "This shell now keeps temporary files and project caches on drive $([System.IO.Path]::GetPathRoot($projectRoot))"
if ($localToolDirectories.Count -eq 3) {
  Write-Host "Using project-local Node 22.23.1, Netlify CLI 25.6.2, and Railway CLI 5.27.0"
} else {
  Write-Warning "One or more optional project-local CLI directories are absent; install them under .local/tools before external CLI work."
}
