# Brand assets

The build inlines two brand-owned files into every diagram, via tokens in the body SVG:

| Token | File (set in `brand-profile.json` → `assets`) | What it is |
|---|---|---|
| `__DEFS__` | `defs.svg` | Shared `<style>`, arrowhead `<marker>`s, icon `<symbol>`s, and the first-party badge symbol. |
| `__LOGO__` | `logo.b64.txt` | The wordmark as a base64 **data-URI** (one line). Empty file = no wordmark. |

## Setup

1. **`defs.svg`** ships here as a brand-neutral **starter skeleton** — generic styles,
   arrowhead markers, a few Lucide icons, and a placeholder shield badge. Extend it with
   the full icon inventory your diagrams reference (see `../../REFERENCE.md`) and recolour
   the badge / styles to your brand. The skill reads brand colours from `brand-profile.json`
   when it authors bodies, so you mostly tune this file's icon set and the badge mark.

2. **`logo.b64.txt`** is empty by default. To add a wordmark, base64-encode a PNG/SVG and
   paste the full `data:image/...;base64,…` URI on one line:

   ```powershell
   # Windows
   "data:image/png;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes("wordmark.png")) | Set-Content -NoNewline -Encoding ascii logo.b64.txt
   ```
   ```bash
   # macOS / Linux
   printf 'data:image/png;base64,%s' "$(base64 -w0 wordmark.png)" > logo.b64.txt
   ```

## Keep real brand assets out of a public repo

If you publish the plugin, ship only the **neutral skeleton** here. Put a real company
logo / proprietary icon set in a **local, git-ignored** copy and point `brand-profile.json`
at it — see the repo `.gitignore`.
