#!/usr/bin/env node
// build.mjs — cross-platform diagram build + render (Windows / macOS / Linux).
//
// Replaces the original build.ps1 + render.ps1 pair. Pure Node stdlib — no
// node_modules, no install step. The ONLY external dependency is a Chromium-family
// browser (Chrome / Chromium / Edge / Brave) that the script auto-detects; the
// render technique (headless-Chromium `--screenshot`) is identical to the original
// Edge pipeline, so every figure rasterizes pixel-for-pixel as validated.
//
// Usage:
//   node build.mjs --body bodies/NN-name-body.svg --out ../NN-name.svg [--profile brand-profile.json]
//
//   --formats <list>       comma list of the outputs to emit (the skill's multi-select):
//                          svg-masthead, svg-plain, png-masthead, png-plain
//                          e.g. --formats svg-masthead,png-plain
//   --no-render            (legacy) write the SVG only (no PNG)
//   --insert               (legacy) also emit the masthead-less <name>-insert.svg + .png (for Word)
//   --masthead             (legacy) render the full masthead PNG <name>.png (for standalone collateral)
//   --out-png <path>       override PNG path (default = OUT with .png)
//   --scale <n>            device-scale factor (default from profile.canvas.scale, else 2)
//   --get-chromium         opt-in: fetch a pinned Chromium via @puppeteer/browsers, then exit
//
// Browser resolution order: $CLAUDE_DIAGRAM_BROWSER → fetched Chromium (.chromium-path)
// → per-OS system candidates. If none is found you get an actionable 3-option message.

import { readFileSync, writeFileSync, existsSync, rmSync, mkdtempSync, openSync, readSync, closeSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, basename, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHROMIUM_MARKER = join(HERE, '.chromium-path'); // written by --get-chromium

// ---------------------------------------------------------------------------
// arg parsing
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--no-render') a.noRender = true;
    else if (t === '--insert') a.insert = true;
    else if (t === '--masthead') a.masthead = true;
    else if (t === '--get-chromium') a.getChromium = true;
    else if (t === '--body') a.body = argv[++i];
    else if (t === '--out') a.out = argv[++i];
    else if (t === '--out-png') a.outPng = argv[++i];
    else if (t === '--profile') a.profile = argv[++i];
    else if (t === '--formats') a.formats = argv[++i];
    else if (t === '--scale') a.scale = Number(argv[++i]);
    else a._.push(t);
  }
  return a;
}
const args = parseArgs(process.argv.slice(2));

function die(msg) { console.error(msg); process.exit(1); }

// ---------------------------------------------------------------------------
// browser detection — engines, not defaults
// ---------------------------------------------------------------------------
function pathCandidatesForOS() {
  const plat = process.platform;
  const env = process.env;
  if (plat === 'win32') {
    const pf = env['ProgramFiles'] || 'C:\\Program Files';
    const pf86 = env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const lad = env['LOCALAPPDATA'] || '';
    return [
      `${pf}\\Microsoft\\Edge\\Application\\msedge.exe`,
      `${pf86}\\Microsoft\\Edge\\Application\\msedge.exe`,
      `${pf}\\Google\\Chrome\\Application\\chrome.exe`,
      `${pf86}\\Google\\Chrome\\Application\\chrome.exe`,
      lad ? `${lad}\\Google\\Chrome\\Application\\chrome.exe` : null,
      `${pf}\\Chromium\\Application\\chrome.exe`,
      `${pf}\\BraveSoftware\\Brave-Browser\\Application\\brave.exe`,
    ].filter(Boolean);
  }
  if (plat === 'darwin') {
    const home = env['HOME'] || '';
    const apps = [
      'Google Chrome.app/Contents/MacOS/Google Chrome',
      'Chromium.app/Contents/MacOS/Chromium',
      'Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      'Brave Browser.app/Contents/MacOS/Brave Browser',
    ];
    const roots = ['/Applications', home ? `${home}/Applications` : null].filter(Boolean);
    return roots.flatMap((r) => apps.map((a) => `${r}/${a}`));
  }
  // linux: resolve binary names against PATH
  const names = [
    'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser',
    'microsoft-edge', 'microsoft-edge-stable', 'brave-browser',
  ];
  const pathDirs = (env['PATH'] || '').split(':').filter(Boolean);
  return names.flatMap((n) => pathDirs.map((d) => join(d, n)));
}

function resolveBrowser() {
  // 1. explicit override
  const override = process.env['CLAUDE_DIAGRAM_BROWSER'];
  if (override) {
    if (existsSync(override)) return override;
    die(`CLAUDE_DIAGRAM_BROWSER is set to "${override}" but that file does not exist.`);
  }
  // 2. previously fetched Chromium
  if (existsSync(CHROMIUM_MARKER)) {
    const p = readFileSync(CHROMIUM_MARKER, 'utf8').trim();
    if (p && existsSync(p)) return p;
  }
  // 3. system candidates
  for (const c of pathCandidatesForOS()) if (existsSync(c)) return c;
  return null;
}

function noBrowserMessage() {
  const plat = process.platform;
  const install = plat === 'win32' ? 'winget install Google.Chrome'
    : plat === 'darwin' ? 'brew install --cask google-chrome'
    : 'sudo apt install chromium   # or: dnf install chromium';
  return [
    'No Chromium-family browser (Chrome / Chromium / Edge / Brave) was found.',
    'This tool renders on a Chromium engine to match the validated layout — it does',
    'NOT render on Firefox or Safari (different engines = silent layout drift; Safari',
    'has no headless screenshot CLI at all). Pick one:',
    '',
    '  1. Point at a Chromium binary you already have:',
    '       Windows : $env:CLAUDE_DIAGRAM_BROWSER = "C:\\path\\to\\chrome.exe"',
    '       mac/Lin : export CLAUDE_DIAGRAM_BROWSER="/path/to/chrome"',
    '',
    `  2. Install one:  ${install}`,
    '',
    '  3. Let this tool fetch a pinned Chromium (no system install, cached locally):',
    '       node build.mjs --get-chromium',
  ].join('\n');
}

// opt-in: fetch a known-good Chromium via @puppeteer/browsers (pulled with npx, not bundled)
function getChromium() {
  const cacheDir = join(HERE, '.chromium-cache');
  console.log('Fetching a pinned Chromium via @puppeteer/browsers (one-time, ~150MB)…');
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const r = spawnSync(npx, ['-y', '@puppeteer/browsers', 'install', 'chrome@stable', '--path', cacheDir], {
    stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8',
  });
  if (r.status !== 0) die('Chromium fetch failed. Is Node/npm on PATH? You can still use option 1 or 2 above.');
  // install prints:  chrome@<version> <absolute-path-to-binary>
  const out = (r.stdout || '').trim();
  const lastTok = out.split(/\s+/).pop();
  if (!lastTok || !existsSync(lastTok)) die(`Could not parse the fetched Chromium path from:\n${out}`);
  writeFileSync(CHROMIUM_MARKER, lastTok, 'utf8');
  console.log(`OK — Chromium ready at ${lastTok}\nSubsequent builds will use it automatically.`);
}

// ---------------------------------------------------------------------------
// profile (brand constants) — geometry stays in code, brand stays in the profile
// ---------------------------------------------------------------------------
const DEFAULTS = {
  canvas: { background: '#EFF3F8', accentColor: '#00D4E8', accentBarHeight: 6, mastheadHeight: 88, scale: 2 },
  assets: { defs: 'assets/defs.svg', logo: 'assets/logo.b64.txt' },
};
function loadProfile(profilePath) {
  if (!profilePath) return { ...DEFAULTS, _dir: HERE };
  const abs = isAbsolute(profilePath) ? profilePath : resolve(process.cwd(), profilePath);
  if (!existsSync(abs)) die(`--profile not found: ${abs}`);
  const p = JSON.parse(readFileSync(abs, 'utf8'));
  return {
    canvas: { ...DEFAULTS.canvas, ...(p.canvas || {}) },
    assets: { ...DEFAULTS.assets, ...(p.assets || {}) },
    _dir: dirname(abs),
  };
}

// ---------------------------------------------------------------------------
// build: swap __DEFS__ / __LOGO__ tokens, write master SVG (+ optional insert)
// ---------------------------------------------------------------------------
function assemble(body, defs, logo) {
  return body.replace(/__DEFS__/g, defs).replace(/__LOGO__/g, logo);
}

// strip masthead (CONFIDENTIAL / title / subtitle / logo), shrink canvas, shift up
function toInsertable(body, canvas) {
  const off = canvas.mastheadHeight;
  const m = body.match(/<svg[^>]*\bwidth="(\d+)"[^>]*\bheight="(\d+)"/);
  if (!m) die('To-Insertable: could not find width/height on the root <svg>.');
  const w = +m[1], h = +m[2], nh = h - off;
  let b = body;
  b = b.replace(/<text\b[^>]*class="conf"[^>]*>[\s\S]*?<\/text>/g, '');
  b = b.replace(/<text\b[^>]*class="htitle"[^>]*>[\s\S]*?<\/text>/g, '');
  b = b.replace(/<text\b[^>]*class="hsub"[^>]*>[\s\S]*?<\/text>/g, '');
  b = b.replace(/<image\b[^>]*__LOGO__[^>]*\/>/g, '');
  b = b.replace(new RegExp(`height="${h}"`), `height="${nh}"`);
  b = b.replace(`viewBox="0 0 ${w} ${h}"`, `viewBox="0 0 ${w} ${nh}"`);
  const accent = `<rect width="${w}" height="${canvas.accentBarHeight}" fill="${canvas.accentColor}"/>`;
  b = b.replace(accent, `${accent}\n<g transform="translate(0,-${off})">`);
  b = b.replace('</svg>', '</g>\n</svg>');
  return b;
}

// ---------------------------------------------------------------------------
// render: headless-Chromium screenshot of an SVG → PNG
// ---------------------------------------------------------------------------
function pngSize(file) {
  // PNG: 8-byte sig, then IHDR — width @ byte 16, height @ byte 20 (big-endian uint32)
  const fd = openSync(file, 'r');
  try {
    const buf = Buffer.alloc(24);
    readSync(fd, buf, 0, 24, 0);
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  } finally { closeSync(fd); }
}

function render(browser, svgPath, outPng, canvas, scale) {
  const raw = readFileSync(svgPath, 'utf8');
  const m = raw.match(/<svg[^>]*\bwidth="(\d+)"[^>]*\bheight="(\d+)"/);
  if (!m) die(`Could not find width/height in ${svgPath}`);
  const w = +m[1], h = +m[2];

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>`
    + `*{margin:0;padding:0;border:0}html,body{background:${canvas.background}}svg{display:block}`
    + `</style></head><body>${raw}</body></html>`;
  const tmpHtml = outPng.replace(/\.png$/i, '.render.html');
  writeFileSync(tmpHtml, html, 'utf8');
  const userDataDir = mkdtempSync(join(tmpdir(), 'brand-diagram-'));

  const args = [
    '--headless=new',
    '--no-sandbox',            // required on Linux/containers; harmless elsewhere
    '--disable-gpu',
    '--hide-scrollbars',
    `--force-device-scale-factor=${scale}`,
    '--default-background-color=00000000',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${w},${h}`,
    `--screenshot=${resolve(outPng)}`,        // absolute — Chromium resolves relative paths against its own cwd
    pathToFileURL(resolve(tmpHtml)).href,     // file:// URL → spaces safely %20-encoded
  ];
  const r = spawnSync(browser, args, { stdio: ['ignore', 'ignore', 'ignore'] });

  let ok = existsSync(outPng);
  if (!ok && r.status === 0) { /* brief settle for slow disks */ const t = Date.now() + 1500; while (!existsSync(outPng) && Date.now() < t) {} ok = existsSync(outPng); }
  rmSync(tmpHtml, { force: true });
  rmSync(userDataDir, { recursive: true, force: true });

  if (!ok) {
    die(`Render failed: no output at ${outPng} (browser exit ${r.status}).\n`
      + `If this is a sandbox denial, re-run the build with the harness sandbox disabled.\n`
      + `Browser used: ${browser}`);
  }
  const sz = pngSize(outPng);
  console.log(`OK ${basename(outPng)}  ->  ${sz.w} x ${sz.h}  (svg ${w}x${h})`);
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
if (args.getChromium) { getChromium(); process.exit(0); }
if (!args.body || !args.out) die('Required: --body <body.svg> --out <out.svg>  (see header for options).');

const profile = loadProfile(args.profile);
const canvas = profile.canvas;
const scale = args.scale || canvas.scale || 2;

const defsPath = isAbsolute(profile.assets.defs) ? profile.assets.defs : resolve(profile._dir, profile.assets.defs);
const logoPath = isAbsolute(profile.assets.logo) ? profile.assets.logo : resolve(profile._dir, profile.assets.logo);
if (!existsSync(defsPath)) die(`Brand defs not found: ${defsPath}\n(set assets.defs in your brand-profile.json)`);
const defs = readFileSync(defsPath, 'utf8');
const logo = existsSync(logoPath) ? readFileSync(logoPath, 'utf8').trim() : '';

const rawBody = readFileSync(resolve(process.cwd(), args.body), 'utf8');
const outSvg = resolve(process.cwd(), args.out);
const outPng = args.outPng ? resolve(process.cwd(), args.outPng) : outSvg.replace(/\.svg$/i, '.png');
const insSvg = outSvg.replace(/\.svg$/i, '-insert.svg');
const insPng = insSvg.replace(/\.svg$/i, '.png');

// Which of the four outputs to emit. Prefer --formats (the multi-select the skill asks for);
// fall back to the legacy --no-render/--insert/--masthead flags for back-compat.
let want;
if (args.formats) {
  const valid = ['svg-masthead', 'svg-plain', 'png-masthead', 'png-plain'];
  const set = new Set(args.formats.split(',').map((s) => s.trim()).filter(Boolean));
  for (const f of set) if (!valid.includes(f)) die(`--formats: unknown "${f}". Valid: ${valid.join(', ')}`);
  if (set.size === 0) die(`--formats: choose at least one of ${valid.join(', ')}`);
  want = { svgM: set.has('svg-masthead'), svgP: set.has('svg-plain'), pngM: set.has('png-masthead'), pngP: set.has('png-plain') };
} else {
  want = {
    svgM: true,                                                   // master SVG always written
    svgP: !!args.insert,
    pngM: !args.noRender && (args.masthead || !args.insert),
    pngP: !args.noRender && !!args.insert,
  };
}

const needMasterSvg = want.svgM || want.pngM;  // png-masthead renders from the master SVG
const needInsertSvg = want.svgP || want.pngP;  // png-plain renders from the insert SVG

// --- build SVGs ---
if (needMasterSvg) {
  writeFileSync(outSvg, assemble(rawBody, defs, logo), 'utf8');
  if (want.svgM) console.log(`SVG  -> ${outSvg}  (${(readFileSync(outSvg).length / 1024).toFixed(1)} KB)`);
}
if (needInsertSvg) {
  writeFileSync(insSvg, assemble(toInsertable(rawBody, canvas), defs, logo), 'utf8');
  if (want.svgP) console.log(`INS  -> ${insSvg}`);
}

// --- render PNGs ---
if (want.pngM || want.pngP) {
  const browser = resolveBrowser();
  if (!browser) die(noBrowserMessage());
  if (want.pngM) render(browser, outSvg, outPng, canvas, scale);
  if (want.pngP) render(browser, insSvg, insPng, canvas, scale);
}

// --- drop any SVG built only as a render source but not requested as an output ---
if (!want.svgM && needMasterSvg) rmSync(outSvg, { force: true });
if (!want.svgP && needInsertSvg) rmSync(insSvg, { force: true });
