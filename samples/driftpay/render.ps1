param(
  [Parameter(Mandatory=$true)][string]$Body,   # body svg with __DEFS__ token
  [Parameter(Mandatory=$true)][string]$Out,    # output .svg (png written alongside)
  [string]$Defs = "assets/defs.svg"
)
# Edge-based build+render for the Driftpay samples — NO Node required (mirrors the
# original skill .ps1 pipeline). Swaps __DEFS__, writes the SVG, screenshots to 2x PNG.
$ErrorActionPreference = "Stop"
$here = Split-Path $MyInvocation.MyCommand.Path -Parent
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe" }

$defsTxt = Get-Content (Join-Path $here $Defs) -Raw -Encoding UTF8
$svg = (Get-Content (Join-Path $here $Body) -Raw -Encoding UTF8).Replace("__DEFS__", $defsTxt)
$outSvg = Join-Path $here $Out
Set-Content -Path $outSvg -Value $svg -Encoding utf8
$outPng = [System.IO.Path]::ChangeExtension($outSvg, ".png")

$m = [regex]::Match($svg, '<svg[^>]*\bwidth="(\d+)"[^>]*\bheight="(\d+)"')
$w = [int]$m.Groups[1].Value; $h = [int]$m.Groups[2].Value
$html = "<!DOCTYPE html><html><head><meta charset='utf-8'><style>*{margin:0;padding:0;border:0}html,body{background:#F4F5FB}svg{display:block}</style></head><body>$svg</body></html>"
$tmpHtml = [System.IO.Path]::ChangeExtension($outPng, ".render.html")
Set-Content -Path $tmpHtml -Value $html -Encoding utf8
$prof = Join-Path $here (".edgeprof_" + [System.IO.Path]::GetFileNameWithoutExtension($outPng))

$argv = @(
  "--headless=new","--disable-gpu","--hide-scrollbars","--force-device-scale-factor=2",
  "--default-background-color=00000000","--user-data-dir=$prof","--window-size=$w,$h",
  "--screenshot=$outPng", ([System.Uri]((Resolve-Path $tmpHtml).Path)).AbsoluteUri
)
& $edge @argv | Out-Null
Start-Sleep -Milliseconds 250
if (Test-Path $outPng) {
  Add-Type -AssemblyName System.Drawing
  $img = [System.Drawing.Image]::FromFile((Resolve-Path $outPng))
  Write-Output ("OK {0} -> {1}x{2} (svg {3}x{4})" -f [System.IO.Path]::GetFileName($outPng), $img.Width, $img.Height, $w, $h)
  $img.Dispose()
} else { throw "Render failed: no output at $outPng" }
Remove-Item $tmpHtml -ErrorAction SilentlyContinue
Remove-Item $prof -Recurse -Force -ErrorAction SilentlyContinue
