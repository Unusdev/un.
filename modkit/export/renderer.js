const segEl = document.getElementById('seg');
const assetEl = document.getElementById('asset');
const nameEl = document.getElementById('name');
const runtimeEl = document.getElementById('runtime');
const barEl = document.getElementById('bar');
const runBtn = document.getElementById('run');
const statusEl = document.getElementById('status');
const rowAsset = document.getElementById('rowAsset');
const rowName = document.getElementById('rowName');
const rowTarget = document.getElementById('rowTarget');
const rowRuntime = document.getElementById('rowRuntime');

let info = { versions: [], mode: 'none', reason: '', label: '', defaultName: '' };
let type = 'modbox';
let busy = false;

function setStatus(text, cls) {
  statusEl.textContent = text;
  statusEl.className = 'status' + (cls ? ' ' + cls : '');
}

function fmtSize(bytes) {
  const mb = bytes / 1048576;
  return (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' MB';
}

function refresh() {
  const modbox = type === 'modbox';
  segEl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.type === type));
  rowAsset.hidden = !(modbox && info.versions.length > 1);
  rowName.hidden = modbox;
  rowTarget.hidden = modbox;
  rowRuntime.hidden = modbox;

  let blocked = '';
  if (modbox && info.versions.length === 0) blocked = 'No asset-v* folder in app/';
  if (!modbox && info.mode === 'none') blocked = info.reason;
  runBtn.disabled = Boolean(blocked);
  barEl.value = 0;
  setStatus(blocked, blocked ? 'err' : '');
}

segEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || busy || btn.dataset.type === type) return;
  type = btn.dataset.type;
  refresh();
});

window.exportAPI.info().then((res) => {
  info = res;
  nameEl.value = info.defaultName;
  runtimeEl.textContent = info.mode === 'none' ? 'unavailable' : info.label;
  assetEl.innerHTML = '';
  info.versions.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    assetEl.appendChild(opt);
  });
  refresh();
});

window.exportAPI.onProgress((p) => {
  barEl.value = Math.round(p.pct * 100);
  setStatus(p.step);
});

runBtn.addEventListener('click', async () => {
  busy = true;
  runBtn.disabled = true;
  barEl.value = 0;
  setStatus('');
  const opts = type === 'modbox'
    ? { type, version: assetEl.value || info.versions[0] }
    : { type, name: nameEl.value };
  const res = await window.exportAPI.run(opts);
  busy = false;
  runBtn.disabled = false;
  if (res.ok) {
    barEl.value = 100;
    setStatus(res.file + ' (' + fmtSize(res.size) + ')', 'ok');
  } else if (res.canceled) {
    barEl.value = 0;
    setStatus('Canceled');
  } else {
    barEl.value = 0;
    setStatus(res.error || 'Export failed', 'err');
  }
});
