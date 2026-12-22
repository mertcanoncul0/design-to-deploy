# Links this folder into the global skill folders of Claude Code, Codex and Antigravity.
# Uses directory junctions, so administrator rights are not needed.
# Existing files are never replaced. Run "git pull" here to update all three.
$ErrorActionPreference = "Stop"
$src = $PSScriptRoot.TrimEnd("\")
$failed = $false
foreach ($dir in ".claude\skills", ".codex\skills", ".gemini\config\skills") {
  $parent = Join-Path $env:USERPROFILE $dir
  $link = Join-Path $parent "design-to-deploy"
  $item = Get-Item -LiteralPath $link -Force -ErrorAction SilentlyContinue
  if ($item) {
    if ($item.LinkType -and (@($item.Target)[0]).TrimEnd("\") -eq $src) {
      Write-Host "already linked: $link"
    } else {
      Write-Warning "skipped, something else is there: $link"
      $failed = $true
    }
  } else {
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
    New-Item -ItemType Junction -Path $link -Target $src | Out-Null
    Write-Host "linked: $link"
  }
}
if ($failed) { exit 1 }
exit 0
