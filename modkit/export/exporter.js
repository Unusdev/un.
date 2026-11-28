'use strict';
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const path = require('path');

const PLAYER_DIR = path.join(__dirname, 'player');

function keep(src) {
  const b = path.basename(src);
  if (b === '.DS_Store' || b === 'Thumbs.db') return false;
  if (b.startsWith('.git')) return false;
  if (/\.(save|orig|diff)$/i.test(b) || /\.bak/i.test(b)) return false;
  return true;
}

function safeName(raw) {
  const n = String(raw || '')
    .replace(/[^A-Za-z0-9 _.\-]/g, '_')
    .replace(/^[. ]+|[. ]+$/g, '');
  return n || 'Incredibox';
}

function makeReporter(onProgress) {
  return (step, pct) => {
    try { if (onProgress) onProgress({ step, pct }); } catch (_) {}
  };
}

async function dirSize(dir) {
  let total = 0;
  for (const e of await fsp.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) total += await dirSize(p);
    else if (e.isFile()) total += (await fsp.stat(p)).size;
  }
  return total;
}

async function listAssetVersions(root) {
  let entries;
  try {
    entries = await fsp.readdir(path.join(root, 'app'), { withFileTypes: true });
  } catch (_) {
    return [];
  }
  const num = (s) => parseInt((s.match(/\d+/) || ['0'])[0], 10);
  return entries
    .filter((e) => e.isDirectory() && /^asset-v\d+/i.test(e.name))
    .map((e) => e.name)
    .sort((a, b) => num(a) - num(b) || a.localeCompare(b));
}

async function stripDevOnly(stageApp) {
  const idx = path.join(stageApp, 'index.html');
  let html = await fsp.readFile(idx, 'utf8');
  html = html.replace(/[ \t]*<div id=['"]home-bt-desktop['"][\s\S]*?<div class=['"]hitzone['"]><\/div>\s*<\/div>[ \t]*\r?\n?/, '');
  html = html.replace(/[ \t]*<script src=['"]js\/desktop-button\.js['"]><\/script>[ \t]*\r?\n?/g, '');
  await fsp.writeFile(idx, html);
  for (const f of [path.join('js', 'desktop-button.js'), path.join('mod-credits', 'desktopicon.png')]) {
    await fsp.rm(path.join(stageApp, f), { force: true });
  }
}

async function buildStage(root, stageDir, name) {
  const appSrc = path.join(root, 'app');
  const nmSrc = path.join(root, 'node_modules', 'node-machine-id');
  if (!fs.existsSync(path.join(appSrc, 'index.html'))) throw new Error('app/index.html not found');
  if (!fs.existsSync(nmSrc)) throw new Error('node_modules/node-machine-id not found');

  const rootPkg = JSON.parse(await fsp.readFile(path.join(root, 'package.json'), 'utf8'));
  await fsp.mkdir(stageDir, { recursive: true });
  await fsp.cp(appSrc, path.join(stageDir, 'app'), { recursive: true, filter: keep });
  await stripDevOnly(path.join(stageDir, 'app'));
  await fsp.cp(nmSrc, path.join(stageDir, 'node_modules', 'node-machine-id'), { recursive: true, filter: keep });
  await fsp.copyFile(path.join(PLAYER_DIR, 'main.js'), path.join(stageDir, 'main.js'));
  await fsp.copyFile(path.join(PLAYER_DIR, 'preload.js'), path.join(stageDir, 'preload.js'));

  const slug = name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'incredibox';
  await fsp.writeFile(path.join(stageDir, 'package.json'), JSON.stringify({
    name: slug,
    productName: name,
    version: rootPkg.version || '1.0.0',
    main: 'main.js',
    dependencies: { 'node-machine-id': (rootPkg.dependencies || {})['node-machine-id'] || '*' }
  }, null, 2));
}

async function assembleFromRuntime({ runtimeDir, exeName, stageDir, outDir, name }) {
  const skip = new Set([path.join('resources', 'app'), path.join('resources', 'app.asar')]);
  await fsp.cp(runtimeDir, outDir, {
    recursive: true,
    filter: (src) => !skip.has(path.relative(runtimeDir, src))
  });
  await fsp.rename(path.join(outDir, exeName), path.join(outDir, name + '.exe'));
  await fsp.mkdir(path.join(outDir, 'resources'), { recursive: true });
  await fsp.cp(stageDir, path.join(outDir, 'resources', 'app'), { recursive: true });
  return outDir;
}

async function assembleWithPackager({ stageDir, tmpDir, name, electronVersion }) {
  const mod = require('@electron/packager');
  const packager = typeof mod === 'function' ? mod : (mod.packager || mod.default);
  const paths = await packager({
    dir: stageDir,
    name,
    platform: 'win32',
    arch: 'x64',
    out: path.join(tmpDir, 'pkg'),
    overwrite: true,
    asar: false,
    prune: false,
    electronVersion
  });
  return paths[0];
}

function verify(packDir) {
  const appDir = path.join(packDir, 'resources', 'app');
  const problems = [];
  if (fs.existsSync(path.join(appDir, 'modkit'))) problems.push('modkit folder present');
  if (fs.existsSync(path.join(packDir, 'resources', 'app.asar'))) problems.push('app.asar present');
  if (!fs.existsSync(path.join(appDir, 'main.js'))) problems.push('main.js missing');
  if (!fs.existsSync(path.join(appDir, 'app', 'index.html'))) problems.push('app/index.html missing');
  try {
    const html = fs.readFileSync(path.join(appDir, 'app', 'index.html'), 'utf8');
    if (/home-bt-desktop|desktop-button\.js/.test(html)) problems.push('desktop button still in index.html');
  } catch (_) {}
  if (problems.length) throw new Error('Verification failed: ' + problems.join(', '));
}

async function zipDir(srcDir, topName, outFile, onFraction) {
  const archiver = require('archiver');
  const total = await dirSize(srcDir);
  await fsp.mkdir(path.dirname(outFile), { recursive: true });
  await new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outFile);
    const archive = archiver('zip', { zlib: { level: 6 } });
    output.on('close', resolve);
    output.on('error', reject);
    archive.on('error', reject);
    archive.on('warning', (e) => { if (e.code !== 'ENOENT') reject(e); });
    archive.on('progress', (p) => {
      if (onFraction) onFraction(Math.min(1, p.fs.processedBytes / (total || 1)));
    });
    archive.pipe(output);
    archive.directory(srcDir, topName);
    archive.finalize();
  });
}

async function exportBuild({ root, name, outFile, runtime, onProgress }) {
  const report = makeReporter(onProgress);
  const cleanName = safeName(name);
  const tmp = await fsp.mkdtemp(path.join(os.tmpdir(), 'ubm-export-'));
  try {
    report('Staging files', 0.05);
    const stageDir = path.join(tmp, 'stage');
    await buildStage(root, stageDir, cleanName);

    let packDir;
    if (runtime.type === 'copy') {
      report('Copying runtime', 0.2);
      packDir = await assembleFromRuntime({
        runtimeDir: runtime.dir,
        exeName: runtime.exe,
        stageDir,
        outDir: path.join(tmp, 'out', cleanName),
        name: cleanName
      });
    } else if (runtime.type === 'packager') {
      report('Packaging (first run downloads the runtime)', 0.2);
      packDir = await assembleWithPackager({
        stageDir, tmpDir: tmp, name: cleanName, electronVersion: runtime.electronVersion
      });
    } else {
      throw new Error(runtime.reason || 'No runtime available.');
    }

    report('Verifying', 0.45);
    verify(packDir);

    report('Zipping', 0.5);
    await zipDir(packDir, cleanName, outFile, (f) => report('Zipping', 0.5 + f * 0.5));

    const size = (await fsp.stat(outFile)).size;
    report('Done', 1);
    return { file: outFile, size, name: cleanName };
  } finally {
    await fsp.rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
}

async function exportModbox({ root, version, outFile, onProgress }) {
  const report = makeReporter(onProgress);
  const versions = await listAssetVersions(root);
  if (!versions.includes(version)) throw new Error('Asset folder not found: ' + version);
  const tmp = await fsp.mkdtemp(path.join(os.tmpdir(), 'ubm-modbox-'));
  try {
    report('Copying', 0.1);
    const copyDir = path.join(tmp, version);
    await fsp.cp(path.join(root, 'app', version), copyDir, { recursive: true, filter: keep });

    report('Zipping', 0.3);
    await zipDir(copyDir, version, outFile, (f) => report('Zipping', 0.3 + f * 0.7));

    const size = (await fsp.stat(outFile)).size;
    report('Done', 1);
    return { file: outFile, size, name: version };
  } finally {
    await fsp.rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
}

module.exports = { exportBuild, exportModbox, listAssetVersions, safeName, keep };
