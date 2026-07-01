# build.ps1 — thin Windows convenience wrapper around the cross-platform build.mjs.
# All real logic lives in build.mjs (runs identically on Windows / macOS / Linux);
# this just spares Windows users from typing `node`. Forwards every argument through.
#
#   ./build.ps1 -Body bodies/NN-name-body.svg -Out ../NN-name.svg -Profile ../brand-profile.json -Insert
#
# (Flags are forwarded verbatim, so you may also use the mjs long-form: --body, --out, …)
$ErrorActionPreference = "Stop"
$here = Split-Path $MyInvocation.MyCommand.Path -Parent

# translate the PowerShell-style flags people are used to into build.mjs flags
$fwd = @()
for ($i = 0; $i -lt $args.Count; $i++) {
  switch -regex ($args[$i]) {
    '^-Body$'      { $fwd += '--body';   $fwd += $args[++$i]; break }
    '^-Out$'       { $fwd += '--out';    $fwd += $args[++$i]; break }
    '^-OutSvg$'    { $fwd += '--out';    $fwd += $args[++$i]; break }
    '^-OutPng$'    { $fwd += '--out-png';$fwd += $args[++$i]; break }
    '^-Profile$'   { $fwd += '--profile';$fwd += $args[++$i]; break }
    '^-Formats$'   { $fwd += '--formats';$fwd += $args[++$i]; break }
    '^-Scale$'     { $fwd += '--scale';  $fwd += $args[++$i]; break }
    '^-NoRender$'  { $fwd += '--no-render'; break }
    '^-Insert$'    { $fwd += '--insert';    break }
    '^-Masthead$'  { $fwd += '--masthead';  break }
    default        { $fwd += $args[$i] }   # already a --long flag or value
  }
}
node (Join-Path $here 'build.mjs') @fwd
exit $LASTEXITCODE
