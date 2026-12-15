const W = 1312;
const H = 3040;
const THUMB_W = 46;
const THUMB_H = 106;
const EMPTY_ALPHA = 8;
const CELL_W = 164;
const BODY_H = 380;
const K = W / CELL_W;
const GAP_X = 4;
const GAP_Y = 1;
const BODY_SLOTS = [['default', 'Default'], ['headless', 'Headless'], ['silhouette', 'Silhouette']];
const KINDS = [['head', 'Head'], ['sclera', 'Sclera'], ['pupil', 'Pupils'], ['brow', 'Eyebrow'], ['lid', 'Eyelid'], ['hairBack', 'Back hair'], ['hairFront', 'Hair line'], ['accessory', 'Accessory'], ['body', 'Body']];
const TABS = [['head', 'head'], ['sclera', 'sclera'], ['eyes', 'eyes'], ['brows', 'brows'], ['lids', 'lids'], ['hair', 'hair'], ['acc', 'accessory'], ['sheet', 'sheet']];
const DEF_INDEX = { brow: 1, lid: 5 };

const api = window.ssmaker || null;
const $ = (s) => document.querySelector(s);

const state = {
  mode: null,
  lib: [],
  queue: [],
  frames: [],
  sel: 0,
  tab: 'head',
  headGroup: null,
  perRow: 5,
  headH: 199,
  cropY: 0,
  hd: true,
  headColor: null,
  scleraColor: null,
  fine: false,
  bodyT: {},
  silOwn: false,
  pickT: null,
  cropView: false,
  last: null,
  rev: 0,
  owns: [],
  bodies: {},
  kindOff: {},
  anchors: null,
  libSel: null,
  showSeed: {},
};
const ui = {};
let uid = 0;

const layer = document.createElement('canvas');
const tmp = document.createElement('canvas');
layer.width = tmp.width = W;
layer.height = tmp.height = H;
const lctx = layer.getContext('2d', { willReadFrequently: true });
const tctx = tmp.getContext('2d');

const sheetView = h('canvas', { id: 'sheetView', hidden: true });
$('.stage').append(sheetView);
const view = $('#view');
view.width = W;
view.height = H;
const vctx = view.getContext('2d');

let chain = Promise.resolve();
let renderTick = 0;
let drag = null;

const T0 = () => ({ x: 0, y: 0, w: 1, h: 1 });
const tOf = (it) => it.t || (it.t = T0());
const bodyT = (key) => state.bodyT[key] || (state.bodyT[key] = T0());

function withT(ctx, t, res, cx, cy, draw) {
  ctx.save();
  if (t) {
    ctx.translate(cx + t.x * res, cy + t.y * res);
    ctx.scale(t.w, t.h);
    ctx.translate(-cx, -cy);
  }
  draw();
  ctx.restore();
}

function targetT(hit) {
  if (!hit) return null;
  if (hit.kind === 'body') {
    if (hit.key === 'silhouette' && !state.silOwn) Object.assign(bodyT('silhouette'), cp(bodyT('default')));
    return bodyT(hit.key);
  }
  if (state.mode === 'normal') {
    const o = state.owns[hit.i];
    return o ? tOf(o) : null;
  }
  const fi = state.last ? state.last.map[hit.i] : undefined;
  const f = state.frames[fi];
  return f ? tOf(f) : null;
}

function run(fn) {
  const p = chain.then(fn, fn);
  chain = p.catch(() => {});
  return p;
}

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) {
    if (k === 'class') e.className = props[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
    else e[k] = props[k];
  }
  kids.flat().forEach((c) => e.append(c));
  return e;
}

const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const fileName = (p) => p.split('/').pop().replace(/\.[^.]+$/, '');
const kindName = (k) => (KINDS.find((x) => x[0] === k) || [0, k])[1];

async function loadBlob(p) {
  if (api && api.readFile) {
    const buf = await api.readFile(p);
    if (buf) return new Blob([buf]);
  }
  const r = await fetch(enc(p));
  if (!r.ok) throw new Error('missing ' + p);
  return r.blob();
}

const pathCache = new Map();
function loadBitmap(p) {
  if (!pathCache.has(p)) pathCache.set(p, loadBlob(p).then((b) => createImageBitmap(b)));
  return pathCache.get(p);
}

function say(t) {
  $('#status').textContent = t || '';
}

const Store = {
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('ssmaker', 2);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains('parts')) db.createObjectStore('parts', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('session')) db.createObjectStore('session', { keyPath: 'id' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  },
  async all() {
    try {
      const db = await this.open();
      return await new Promise((res, rej) => {
        const q = db.transaction('parts').objectStore('parts').getAll();
        q.onsuccess = () => res(q.result);
        q.onerror = () => rej(q.error);
      });
    } catch (e) {
      return [];
    }
  },
  async put(rec) {
    try {
      const db = await this.open();
      db.transaction('parts', 'readwrite').objectStore('parts').put(rec);
    } catch (e) {}
  },
  async del(id) {
    try {
      const db = await this.open();
      db.transaction('parts', 'readwrite').objectStore('parts').delete(id);
    } catch (e) {}
  },
  async putSession(rec) {
    try {
      const db = await this.open();
      await new Promise((res, rej) => {
        const tx = db.transaction('session', 'readwrite');
        tx.objectStore('session').put(rec);
        tx.oncomplete = res;
        tx.onerror = tx.onabort = () => rej(tx.error);
      });
      db.close();
    } catch (e) {}
  },
  async getSession() {
    try {
      const db = await this.open();
      const rec = await new Promise((res, rej) => {
        const q = db.transaction('session').objectStore('session').get('last');
        q.onsuccess = () => res(q.result || null);
        q.onerror = () => rej(q.error);
      });
      db.close();
      return rec;
    } catch (e) {
      return null;
    }
  },
  async clearSession() {
    try {
      const db = await this.open();
      db.transaction('session', 'readwrite').objectStore('session').delete('last');
    } catch (e) {}
  },
};

// ---- Autosave: keeps the latest session so a crash doesn't cost you your work ----
let initialSig = '';
let saveOK = false;
let saveTimer = 0;
const blobCache = new WeakMap();

function bmpBlob(bmp) {
  if (!blobCache.has(bmp)) {
    blobCache.set(bmp, new Promise((res) => {
      const c = document.createElement('canvas');
      c.width = bmp.width;
      c.height = bmp.height;
      c.getContext('2d').drawImage(bmp, 0, 0);
      c.toBlob(res, 'image/png');
    }));
  }
  return blobCache.get(bmp);
}

async function saveSession() {
  if (!saveOK) return;
  const s = snap();
  const owns = [];
  for (const o of s.owns) owns.push({ name: o.name, t: o.t, blob: await bmpBlob(o.bmp) });
  const bodies = {};
  for (const k of Object.keys(s.bodies)) bodies[k] = { name: s.bodies[k].name, blob: await bmpBlob(s.bodies[k].bmp) };
  await Store.putSession({
    id: 'last',
    saved: Date.now(),
    mode: state.mode,
    tab: state.tab,
    pristine: lastSig === initialSig,
    data: { ...s, owns, bodies },
  });
}

function scheduleSave() {
  if (!saveOK) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveSession().catch(() => {}); }, 700);
}

async function applySession(rec) {
  try {
    const d = rec.data;
    const owns = [];
    for (const o of d.owns) {
      const bmp = await createImageBitmap(o.blob);
      blobCache.set(bmp, Promise.resolve(o.blob));
      owns.push({ name: o.name, bmp, t: o.t });
    }
    const bodies = {};
    for (const k of Object.keys(d.bodies)) {
      const bmp = await createImageBitmap(d.bodies[k].blob);
      blobCache.set(bmp, Promise.resolve(d.bodies[k].blob));
      bodies[k] = { name: d.bodies[k].name, bmp };
    }
    if (rec.tab) state.tab = rec.tab;
    if (rec.mode && rec.mode !== state.mode) setMode(rec.mode);
    restore({ ...d, owns, bodies });
    say('Restored your last session.');
  } catch (e) {
    say('Could not restore the last session.');
  }
}

function offerRestore(rec) {
  return new Promise((res) => {
    const when = new Date(rec.saved).toLocaleString();
    const pick = (fn) => async () => { dlg.remove(); await fn(); res(); };
    const dlg = h('div', { class: 'dlg' },
      h('div', { class: 'dlg-box' },
        h('b', {}, 'Pick up where you left off?'),
        h('div', { class: 'meta' }, 'Autosaved ' + when),
        h('div', { class: 'line' },
          h('span', { class: 'grow' }),
          h('button', { onclick: pick(() => Store.clearSession()) }, 'start fresh'),
          h('button', { class: 'primary', onclick: pick(() => applySession(rec)) }, 'restore')
        )
      )
    );
    document.body.append(dlg);
  });
}

const byKind = (k) => state.lib.filter((p) => p.kind === k);
const byId = (id) => state.lib.find((p) => p.id === id);

function seedLibrary(m) {
  const out = [];
  const add = (kind, group, p) => out.push({ id: 's:' + p, kind, group, name: fileName(p), path: p, seed: true });
  m.mouths.forEach((mo) => mo.files.forEach((p) => add('head', mo.label, p)));
  m.eyebrows.forEach((p) => add('brow', '', p));
  m.eyelids.forEach((p) => add('lid', '', p));
  m.sclera.forEach((p) => add('sclera', '', p));
  if (m.pupils) add('pupil', '', m.pupils);
  if (m.hairLine) add('hairFront', '', m.hairLine);
  if (m.backHair) add('hairBack', '', m.backHair);
  return out;
}

function partBitmap(p) {
  if (!p.bmp) p.bmp = p.path ? loadBitmap(p.path) : createImageBitmap(p.blob);
  return p.bmp;
}

function partFeat(p) {
  if (!p.feat) p.feat = partBitmap(p).then((b) => Detect.analyze(b));
  return p.feat;
}

let thumbChain = Promise.resolve();
function thumbData(p) {
  if (!p.tdata) {
    p.tdata = new Promise((res) => {
      thumbChain = thumbChain.then(async () => {
        try {
          const b = await partBitmap(p);
          const f = await partFeat(p);
          const bx = f ? f.box : { x: 0, y: 0, w: b.width, h: b.height };
          const c = document.createElement('canvas');
          c.width = c.height = 96;
          const k = Math.min(90 / bx.w, 90 / bx.h);
          c.getContext('2d').drawImage(b, bx.x, bx.y, bx.w, bx.h, (96 - bx.w * k) / 2, (96 - bx.h * k) / 2, bx.w * k, bx.h * k);
          res(c);
        } catch (e) {
          res(null);
        }
      });
    });
  }
  return p.tdata;
}

function thumbEl(p) {
  const c = h('canvas', { width: 64, height: 64 });
  thumbData(p).then((d) => d && c.getContext('2d').drawImage(d, 0, 0, 64, 64));
  return c;
}

async function buildRefs() {
  const refs = [];
  const seen = new Set();
  for (const p of state.lib) {
    const key = p.kind + '|' + p.group;
    if (p.seed) {
      const n = (seen.has(key) ? 1 : 0) + (seen.has(key + '2') ? 1 : 0);
      if (n >= 2) continue;
      seen.add(n === 0 ? key : key + '2');
    }
    refs.push({ kind: p.kind, group: p.group, feat: await partFeat(p) });
  }
  return refs;
}

async function ensureAnchors() {
  if (state.anchors) return state.anchors;
  const a = {};
  for (const [kind] of KINDS) {
    const seeds = byKind(kind).filter((p) => p.seed).slice(0, 3);
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (const p of seeds) {
      const f = await partFeat(p);
      if (f) {
        sx += f.box.x + f.box.w / 2;
        sy += f.box.y + f.box.h / 2;
        n++;
      }
    }
    a[kind] = n ? { x: sx / n, y: sy / n } : { x: W / 2, y: H * 0.2 };
  }
  state.anchors = a;
  return a;
}

const isFull = (b) => b.width === W && b.height === H;
const cur = () => state.frames[state.sel];

function pick(f, kind) {
  const v = f[kind];
  if (v === null) return null;
  if (v) return byId(v) || null;
  const items = byKind(kind);
  return items.length ? items[Math.min(DEF_INDEX[kind] || 0, items.length - 1)] : null;
}

function defaults() {
  return {
    ex: 0,
    ey: 0,
    acc: null,
    ax: 0,
    ay: 0,
    blank: false,
    empty: false,
    thumb: h('canvas', { width: THUMB_W, height: THUMB_H }),
  };
}

async function drawPart(ctx, p, dx = 0, dy = 0) {
  if (!p) return;
  const b = await partBitmap(p);
  if (isFull(b)) {
    ctx.drawImage(b, dx, dy);
    return;
  }
  const a = (await ensureAnchors())[p.kind];
  const o = state.kindOff[p.kind] || { x: 0, y: 0 };
  ctx.drawImage(b, Math.round(a.x - b.width / 2 + o.x + dx), Math.round(a.y - b.height / 2 + o.y + dy));
}

async function compose(f, ctx) {
  ctx.clearRect(0, 0, W, H);
  if (f.blank) return;
  await drawPart(ctx, pick(f, 'hairBack'));
  await drawPart(ctx, pick(f, 'head'));
  const sc = pick(f, 'sclera');
  const pu = pick(f, 'pupil');
  if (sc || pu) {
    tctx.globalCompositeOperation = 'source-over';
    tctx.clearRect(0, 0, W, H);
    await drawPart(tctx, sc);
    if (sc && state.scleraColor) {
      tctx.globalCompositeOperation = 'multiply';
      tctx.fillStyle = state.scleraColor;
      tctx.fillRect(0, 0, W, H);
      tctx.globalCompositeOperation = 'destination-in';
      await drawPart(tctx, sc);
      tctx.globalCompositeOperation = 'source-over';
    }
    if (pu) {
      tctx.globalCompositeOperation = sc ? 'source-atop' : 'source-over';
      await drawPart(tctx, pu, f.ex, f.ey);
      tctx.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(tmp, 0, 0);
  }
  await drawPart(ctx, pick(f, 'brow'));
  await drawPart(ctx, pick(f, 'lid'));
  await drawPart(ctx, pick(f, 'hairFront'));
  const acc = f.acc ? byId(f.acc) : null;
  await drawPart(ctx, acc, f.ax, f.ay);
}

function paintThumb(f) {
  const c = f.thumb.getContext('2d');
  c.clearRect(0, 0, THUMB_W, THUMB_H);
  c.drawImage(layer, 0, 0, THUMB_W, THUMB_H);
}

function drawGuide() {
  vctx.save();
  vctx.strokeStyle = '#ffb88c';
  vctx.lineWidth = 8;
  vctx.setLineDash([36, 24]);
  vctx.strokeRect(4, state.cropY * K + 4, W - 8, state.headH * K - 8);
  vctx.restore();
}

function renderFrame(i, toView) {
  const tick = toView ? ++renderTick : 0;
  const done = run(async () => {
    if (toView && tick !== renderTick) return;
    const f = state.frames[i];
    if (!f) return;
    try {
      await compose(f, lctx);
    } catch (e) {
      say('Could not load a part image.');
      return;
    }
    if (toView) {
      if (tick !== renderTick) return;
      vctx.clearRect(0, 0, W, H);
      vctx.drawImage(layer, 0, 0);
      if (state.tab === 'sheet' && state.cropView) drawGuide();
    }
    paintThumb(f);
  });
  if (toView) done.then(() => { if (state.mode === 'accessory' && state.tab === 'sheet' && !state.cropView) queueSheet(); });
  return done;
}

function hasPixels() {
  const d = lctx.getImageData(0, 0, W, H).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] > EMPTY_ALPHA) return true;
  return false;
}

function buildStrip() {
  const s = $('#strip');
  s.innerHTML = '';
  state.frames.forEach((f, i) => {
    const on = i === state.sel;
    const badge = on ? h('i', { class: 'dots', onclick: (e) => { e.stopPropagation(); menu(e.currentTarget, frameMenu()); } }, '⋯') : '';
    const b = h('button', { class: 'fr' + (on ? ' on' : '') + (f.empty ? ' gone' : ''), onclick: () => select(i) }, f.thumb, h('span', {}, String(i + 1)), badge);
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); if (i !== state.sel) select(i); menu(e, frameMenu()); });
    s.append(b);
  });
  s.append(h('button', { class: 'fr add', onclick: addFrame }, '+'));
}

function frameMenu() {
  return [
    ['Copy frame', dupFrame],
    ['Delete frame', delFrame, 'bad'],
  ];
}

function addFrame() {
  state.frames.splice(state.sel + 1, 0, defaults());
  changed();
  select(state.sel + 1);
}

function dupFrame() {
  const c = cur();
  const f = defaults();
  for (const k of ['head', 'sclera', 'pupil', 'brow', 'lid', 'hairBack', 'hairFront', 'ex', 'ey', 'acc', 'ax', 'ay', 'blank']) if (c[k] !== undefined) f[k] = c[k];
  if (c.t) f.t = { ...c.t };
  state.frames.splice(state.sel + 1, 0, f);
  changed();
  select(state.sel + 1);
}

function delFrame() {
  if (state.frames.length < 2) return say('Need at least one frame.');
  state.frames.splice(state.sel, 1);
  changed();
  select(Math.min(state.sel, state.frames.length - 1));
}

let openMenu = null;
function closeMenu() {
  if (openMenu) openMenu.remove();
  openMenu = null;
}

function menu(at, items) {
  closeMenu();
  const m = h('div', { class: 'menu' });
  for (const it of items) {
    if (!it) continue;
    const [label, fn, tone, on] = it;
    m.append(h('button', { class: (tone || '') + (on ? ' ticked' : ''), onclick: () => { closeMenu(); fn(); changed(); } }, label));
  }
  document.body.append(m);
  const r = at.getBoundingClientRect ? at.getBoundingClientRect() : { left: at.clientX, bottom: at.clientY, top: at.clientY };
  const x = Math.min(r.left, window.innerWidth - m.offsetWidth - 8);
  const y = r.bottom + m.offsetHeight + 8 > window.innerHeight ? Math.max(8, r.top - m.offsetHeight - 4) : r.bottom + 4;
  m.style.left = Math.max(8, x) + 'px';
  m.style.top = y + 'px';
  openMenu = m;
}

document.addEventListener('pointerdown', (e) => { if (openMenu && !openMenu.contains(e.target) && !e.target.closest('.dots')) closeMenu(); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

function buildTabs() {
  const t = $('#tabs');
  t.innerHTML = '';
  for (const [id, label] of TABS) {
    const b = h('button', { onclick: () => { state.tab = id; buildPanel(); renderFrame(state.sel, true); } }, label);
    b.dataset.tab = id;
    t.append(b);
  }
  t.append(h('i', { class: 'dots more', onclick: (e) => menu(e.currentTarget, tabMenu()) }, '⋯'));
}

function select(i) {
  state.sel = i;
  buildStrip();
  buildPanel();
  renderFrame(i, true);
}

function edit(patch) {
  Object.assign(cur(), patch, { empty: false });
  changed();
  renderFrame(state.sel, true);
}

async function refreshAll() {
  changed();
  buildStrip();
  for (let i = 0; i < state.frames.length; i++) await renderFrame(i, i === state.sel);
}

function axis(label, key, lim) {
  const f = cur();
  const range = h('input', { type: 'range', min: -lim, max: lim, value: f[key], oninput: () => { num.value = range.value; edit({ [key]: Number(range.value) }); } });
  const num = h('input', { type: 'number', value: f[key], oninput: () => { range.value = num.value; edit({ [key]: Number(num.value) || 0 }); } });
  ui[key] = { range, num };
  return h('div', { class: 'line' }, h('label', { class: 'tiny' }, label), range, num);
}

function syncAxes() {
  const f = cur();
  for (const k of ['ex', 'ey', 'ax', 'ay']) {
    if (!ui[k]) continue;
    ui[k].range.value = f[k];
    ui[k].num.value = f[k];
  }
}

function tileMenu(p) {
  return [
    ['Relabel', () => { state.libSel = p.id; openLib(); }],
    ['Delete', () => removePart(p), 'bad'],
  ];
}

async function removePart(p) {
  state.lib = state.lib.filter((x) => x !== p);
  if (state.libSel === p.id) state.libSel = null;
  for (const f of state.frames) for (const k of ['head', 'sclera', 'pupil', 'brow', 'lid', 'hairBack', 'hairFront', 'acc']) if (f[k] === p.id) f[k] = k === 'acc' ? null : undefined;
  await Store.del(p.id);
  state.anchors = null;
  state.rev++;
  updateCount();
  buildPanel();
  refreshAll();
}

function picker(kind, value, onPick, opts = {}) {
  const items = opts.items || byKind(kind);
  const wrap = h('div', { class: 'grid' });
  if (opts.none) wrap.append(h('button', { class: 'tile none' + (value === null ? ' on' : ''), onclick: () => onPick(null) }, 'none'));
  for (const p of items) {
    const t = h('button', { class: 'tile' + (p.id === value ? ' on' : ''), onclick: () => onPick(p.id) }, thumbEl(p), h('span', {}, p.name.replace(/^[a-z-]*?-?0*/i, '') || p.name));
    if (!p.seed) {
      t.append(h('i', { class: 'dots tiny', onclick: (e) => { e.stopPropagation(); menu(e.currentTarget, tileMenu(p)); } }, '⋯'));
      t.addEventListener('contextmenu', (e) => { e.preventDefault(); menu(e, tileMenu(p)); });
    }
    wrap.append(t);
  }
  if (!wrap.children.length) wrap.append(h('button', { class: 'tile none', onclick: () => openLib() }, 'add parts'));
  return wrap;
}

function offsetFields(kind) {
  const o = state.kindOff[kind] || { x: 0, y: 0 };
  const set = (x, y) => { state.kindOff[kind] = { x, y }; refreshAll(); };
  const nx = h('input', { type: 'number', value: o.x, oninput: () => set(Number(nx.value) || 0, Number(ny.value) || 0) });
  const ny = h('input', { type: 'number', value: o.y, oninput: () => set(Number(nx.value) || 0, Number(ny.value) || 0) });
  return h('div', { class: 'line' }, h('label', { class: 'tiny' }, 'nudge'), 'x', nx, 'y', ny);
}

function colorPick(key) {
  const i = h('input', { type: 'color', value: state[key] || '#ffffff', class: 'ghostcolor' });
  i.oninput = () => { state[key] = i.value; changed(); refreshAll(); if (state.mode === 'normal') renderNormal(); };
  i.onchange = () => i.remove();
  document.body.append(i);
  i.click();
}

function addFor(kind, key) {
  pickFiles(async (files) => {
    const made = [];
    for (const file of files) made.push(await addPart(file, kind, '', fileName(file.name)));
    if (key) edit({ [key]: made[0].id });
    buildPanel();
    refreshAll();
  });
}

function tabMenu() {
  const f = cur();
  const fine = ['Fine tune', () => { state.fine = !state.fine; buildPanel(); }, '', state.fine];
  const parts = ['Open parts', openLib];
  const t = state.tab;
  if (t === 'head') return [['Blank frame', () => { edit({ blank: !f.blank }); }, '', f.blank], parts];
  if (t === 'sclera') return [['Add images', () => addFor('sclera', 'sclera')], ['Color', () => colorPick('scleraColor')], state.scleraColor ? ['Reset color', () => { state.scleraColor = null; refreshAll(); }] : null, fine, parts];
  if (t === 'eyes') return [['Add images', () => addFor('pupil', 'pupil')], ['Center pupils', () => { edit({ ex: 0, ey: 0 }); buildPanel(); }], parts];
  if (t === 'brows') return [['Add images', () => addFor('brow', 'brow')], fine, parts];
  if (t === 'lids') return [['Add images', () => addFor('lid', 'lid')], fine, parts];
  if (t === 'hair') return [['Add back hair', () => addFor('hairBack', 'hairBack')], ['Add hair line', () => addFor('hairFront', 'hairFront')], parts];
  if (t === 'acc') return [['Add images', () => addFor('accessory', 'acc')], ['Reset position', () => { edit({ ax: 0, ay: 0 }); buildPanel(); }], ['Use on all frames', () => { state.frames.forEach((x) => Object.assign(x, { acc: f.acc, ax: f.ax, ay: f.ay, empty: false })); refreshAll(); say('Used on all frames.'); }], fine, parts];
  return [
    ['HD (double size)', () => { state.hd = !state.hd; buildPanel(); queueSheet(); }, '', state.hd],
    ['Crop view', () => { state.cropView = !state.cropView; buildPanel(); renderFrame(state.sel, true); }, '', state.cropView],
    parts,
  ];
}

function buildPanel() {
  if (state.mode === 'normal') return buildNormalPanel();
  const p = $('#panel');
  const f = cur();
  p.innerHTML = '';
  syncStage();
  for (const b of document.querySelectorAll('#tabs button')) b.classList.toggle('on', b.dataset.tab === state.tab);
  const set = (kind, key) => {
    const cp = pick(f, kind);
    p.append(picker(kind, cp ? cp.id : null, (id) => { edit({ [key]: id }); buildPanel(); }, { none: true }));
    return cp;
  };
  const nudge = (cp, kind) => { if (state.fine && cp && !cp.seed) p.append(offsetFields(kind)); };

  if (state.tab === 'head') {
    const heads = byKind('head');
    const groups = [...new Set(heads.map((x) => x.group))];
    const current = pick(f, 'head');
    const group = state.headGroup !== null && groups.includes(state.headGroup) ? state.headGroup : current ? current.group : groups[0];
    const gsel = h('select', { onchange: () => { state.headGroup = gsel.value; buildPanel(); } }, groups.map((g) => h('option', { value: g, selected: g === group }, g || 'no name')));
    p.append(gsel, picker('head', current ? current.id : undefined, (id) => { edit({ head: id }); buildPanel(); }, { items: heads.filter((x) => x.group === group) }));
  } else if (state.tab === 'sclera') {
    const cp = set('sclera', 'sclera');
    if (state.scleraColor) p.append(h('div', { class: 'line' }, h('i', { class: 'swatch', style: 'background:' + state.scleraColor }), h('button', { class: 'ghost', onclick: () => { state.scleraColor = null; refreshAll(); buildPanel(); } }, 'reset color')));
    nudge(cp, 'sclera');
  } else if (state.tab === 'eyes') {
    set('pupil', 'pupil');
    p.append(axis('x', 'ex', 300), axis('y', 'ey', 300));
  } else if (state.tab === 'brows') {
    nudge(set('brow', 'brow'), 'brow');
  } else if (state.tab === 'lids') {
    nudge(set('lid', 'lid'), 'lid');
  } else if (state.tab === 'hair') {
    p.append(h('label', { class: 'tiny' }, 'back'));
    set('hairBack', 'hairBack');
    p.append(h('label', { class: 'tiny' }, 'front'));
    set('hairFront', 'hairFront');
  } else if (state.tab === 'acc') {
    p.append(picker('accessory', f.acc, (id) => { edit({ acc: id }); buildPanel(); }, { none: true }));
    if (state.fine) p.append(axis('x', 'ax', 1600), axis('y', 'ay', 1600));
  } else {
    selRow(p);
    bodyFields(p);
    sheetNumbers(p, true);
  }
}

function syncStage() {
  if (state.mode !== 'accessory') return;
  const sheet = state.tab === 'sheet' && !state.cropView;
  view.hidden = sheet;
  sheetView.hidden = !sheet;
}

function selRow(p) {
  const hit = state.pickT;
  const t = targetT(hit);
  if (!t) return;
  const linked = hit.kind === 'body' && hit.key === 'silhouette' && !state.silOwn;
  const label = hit.kind === 'body' ? BODY_SLOTS.find((x) => x[0] === hit.key)[1] + (linked ? ' · follows default' : '') : 'head ' + (hit.i + 1);
  const field = (label, get, set) => {
    const i = h('input', { type: 'number', value: get(), oninput: () => { const v = Number(i.value); if (Number.isFinite(v)) { set(v); queueSheet(); } } });
    return { i, get, node: h('label', { class: 'num' }, label, i) };
  };
  const fx = field('x', () => t.x, (v) => { t.x = v; });
  const fy = field('y', () => t.y, (v) => { t.y = v; });
  const fw = field('width %', () => Math.round(t.w * 100), (v) => { t.w = Math.max(0.01, v / 100); });
  const fh = field('height %', () => Math.round(t.h * 100), (v) => { t.h = Math.max(0.01, v / 100); });
  ui.sel = [fx, fy, fw, fh];
  const items = () => [
    ['Reset', () => { Object.assign(t, T0()); buildPanel(); queueSheet(); }],
    hit.kind === 'body' && hit.key === 'silhouette' && state.silOwn ? ['Follow default again', () => { Object.assign(t, cp(bodyT('default'))); state.silOwn = false; buildPanel(); queueSheet(); }] : null,
    hit.kind === 'head' ? ['Same size for all heads', () => { (state.mode === 'normal' ? state.owns : state.frames).forEach((x) => { const o = tOf(x); o.w = t.w; o.h = t.h; }); queueSheet(); }] : null,
  ];
  p.append(h('div', { class: 'sel' }, h('div', { class: 'line' }, ui.selLabel = h('b', {}, label), h('i', { class: 'dots more', onclick: (e) => menu(e.currentTarget, items()) }, '⋯')), h('div', { class: 'nums' }, fx.node, fy.node, fw.node, fh.node)));
}

function syncSel() {
  if (!ui.sel) return;
  for (const f of ui.sel) if (document.activeElement !== f.i) f.i.value = f.get();
}

function pickFiles(onDone, multiple = true) {
  const input = h('input', { type: 'file', accept: 'image/*', multiple });
  input.onchange = () => { if (input.files.length) onDone([...input.files]); };
  input.click();
}

function afterSheetChange(rebuild) {
  changed();
  if (rebuild) buildPanel();
  if (state.mode === 'normal') renderNormal();
  else renderFrame(state.sel, true);
}

function bodyFields(p) {
  for (const [key, label] of BODY_SLOTS) {
    const have = state.bodies[key];
    p.append(
      h('div', { class: 'line body' },
        h('b', { class: state.pickT && state.pickT.kind === 'body' && state.pickT.key === key ? 'on' : '', onclick: () => { state.pickT = { kind: 'body', key }; buildPanel(); queueSheet(); } }, label),
        h('span', { class: 'fname' }, have ? have.name : key === 'silhouette' && state.bodies.default ? 'from default' : ''),
        have ? h('button', { class: 'ghost', onclick: () => { delete state.bodies[key]; afterSheetChange(true); } }, '✕') : '',
        h('button', { onclick: () => pickFiles(async (files) => { state.bodies[key] = { name: files[0].name, bmp: await createImageBitmap(files[0]) }; afterSheetChange(true); }, false) }, have ? 'change' : 'choose')
      )
    );
  }
}

function sheetNumbers(p, withCrop) {
  const num = (label, key, min) => {
    const i = h('input', { type: 'number', min, value: state[key], oninput: () => { state[key] = Math.max(min, Number(i.value) || min); afterSheetChange(false); } });
    return h('label', { class: 'num' }, label, i);
  };
  const row = h('div', { class: 'nums' }, num('per row', 'perRow', 1), num('height', 'headH', 1));
  if (withCrop) row.append(num('crop', 'cropY', 0));
  p.append(row);
}

function normalMenu() {
  return [
    ['HD (double size)', () => { state.hd = !state.hd; buildPanel(); renderNormal(); }, '', state.hd],
    ['Head color', () => colorPick('headColor')],
    state.headColor ? ['Reset head color', () => { state.headColor = null; renderNormal(); }] : null,
  ];
}

function buildNormalPanel() {
  const p = $('#panel');
  p.innerHTML = '';
  p.append(h('nav', { class: 'tabs-lite' }, h('i', { class: 'dots more', onclick: (e) => menu(e.currentTarget, normalMenu()) }, '⋯')));
  selRow(p);
  bodyFields(p);
  p.append(h('button', { class: 'wide', onclick: () => pickFiles(async (files) => { for (const f of files) state.owns.push({ name: fileName(f.name), bmp: await createImageBitmap(f) }); state.pickT = null; afterSheetChange(true); }) }, 'add heads'));
  state.owns.forEach((o, i) => {
    const move = (d) => {
      const j = i + d;
      if (j < 0 || j >= state.owns.length) return;
      [state.owns[i], state.owns[j]] = [state.owns[j], state.owns[i]];
      state.pickT = null;
      afterSheetChange(true);
    };
    const dupe = () => {
      state.owns.splice(i + 1, 0, { ...o, t: o.t ? { ...o.t } : undefined });
      state.pickT = { kind: 'head', i: i + 1 };
      afterSheetChange(true);
    };
    const items = () => [
      ['Duplicate', dupe],
      i > 0 ? ['Move up', () => move(-1)] : null,
      i < state.owns.length - 1 ? ['Move down', () => move(1)] : null,
      ['Remove', () => { state.owns.splice(i, 1); state.pickT = null; afterSheetChange(true); }, 'bad'],
    ];
    const on = state.pickT && state.pickT.kind === 'head' && state.pickT.i === i;
    const row = h('div', { class: 'line head' + (on ? ' on' : '') }, h('span', { class: 'fname', onclick: () => { state.pickT = { kind: 'head', i }; buildPanel(); queueSheet(); } }, `${i + 1}. ${o.name}`), h('i', { class: 'dots', onclick: (e) => menu(e.currentTarget, items()) }, '⋯'));
    row.addEventListener('contextmenu', (e) => { e.preventDefault(); menu(e, items()); });
    p.append(row);
  });
  sheetNumbers(p, false);
}

function silhouette(bmp) {
  const c = document.createElement('canvas');
  c.width = bmp.width;
  c.height = bmp.height;
  const x = c.getContext('2d');
  x.drawImage(bmp, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

const silCache = new WeakMap();
function silhouetteOf(bmp) {
  if (!silCache.has(bmp)) silCache.set(bmp, silhouette(bmp));
  return silCache.get(bmp);
}

function alphaBox(c) {
  const w = c.width;
  const h = c.height;
  const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  let x1 = w;
  let y1 = h;
  let x2 = -1;
  let y2 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > EMPTY_ALPHA) {
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        if (y > y2) y2 = y;
      }
    }
  }
  return x2 < 0 ? null : { x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1 };
}

function fitCell(c, gx, gy) {
  const b = alphaBox(c);
  if (!b) return c;
  const cw = c.width;
  const ch = c.height;
  const s = Math.min(1, (cw - 2 * gx) / b.w, (ch - 2 * gy) / b.h);
  const w2 = s === 1 ? b.w : b.w * s;
  const h2 = s === 1 ? b.h : b.h * s;
  let left = b.x + b.w / 2 - w2 / 2;
  let top = b.y + b.h / 2 - h2 / 2;
  left = Math.min(Math.max(left, gx), cw - gx - w2);
  top = Math.min(Math.max(top, gy), ch - gy - h2);
  if (s === 1) {
    left = Math.round(left);
    top = Math.round(top);
    if (left === b.x && top === b.y) return c;
  }
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const x = out.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(c, b.x, b.y, b.w, b.h, left, top, w2, h2);
  return out;
}

const isIdentity = (t) => !t || (t.x === 0 && t.y === 0 && t.w === 1 && t.h === 1);

function moved(base, t, res) {
  if (isIdentity(t)) return base;
  const c = document.createElement('canvas');
  c.width = base.width;
  c.height = base.height;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  withT(x, t, res, c.width / 2, c.height / 2, () => x.drawImage(base, 0, 0));
  return c;
}

const boxCache = new WeakMap();
function contentBox(src) {
  if (!boxCache.has(src)) {
    const f = Detect.analyze(src);
    boxCache.set(src, f ? f.box : { x: 0, y: 0, w: src.width, h: src.height });
  }
  return boxCache.get(src);
}

function assemble(cells) {
  const res = state.hd ? 2 : 1;
  const perRow = Math.max(1, state.perRow);
  const cw = CELL_W * res;
  const ch = Math.max(1, state.headH) * res;
  const bh = BODY_H * res;
  const gap = 8 * res;
  const rows = Math.ceil(cells.length / perRow);
  const width = Math.max(3, perRow) * cw;
  const height = bh + rows * ch;
  if (width > 16384 || height > 16384) throw new Error('That sheet is too big.');

  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const sc = sheet.getContext('2d');
  sc.imageSmoothingQuality = 'high';

  const items = BODY_SLOTS.map(([key], i) => {
    let src = state.bodies[key] ? state.bodies[key].bmp : null;
    if (key === 'silhouette' && !src && state.bodies.default) src = silhouetteOf(state.bodies.default.bmp);
    if (!src) return null;
    const box = contentBox(src);
    const k = Math.min(cw / src.width, bh / src.height);
    return { src, box, k, i, key };
  });

  const gx = GAP_X * res;
  const gy = GAP_Y * res;
  let spaced = false;
  for (const it of items) {
    if (!it) continue;
    const { src, box, i } = it;
    const x0 = i * cw;
    let k = it.k;
    let L = x0 + box.x * k;
    let B = bh - (src.height - box.y - box.h) * k;
    const w1 = box.w * k;
    if (L < x0 + gx || L + w1 > x0 + cw - gx || B > bh - gy) {
      spaced = true;
      const s2 = Math.min(1, (cw - 2 * gx) / w1);
      const mid = L + w1 / 2;
      k *= s2;
      const w2 = box.w * k;
      L = Math.min(Math.max(mid - w2 / 2, x0 + gx), x0 + cw - gx - w2);
      B = Math.min(B, bh - gy);
    }
    const dx = L - box.x * k;
    const dy = B - (box.y + box.h) * k;
    const tt = it.key === 'silhouette' && !state.silOwn ? state.bodyT.default : state.bodyT[it.key];
    withT(sc, tt, res, x0 + cw / 2, bh, () => sc.drawImage(src, dx, dy, src.width * k, src.height * k));
  }

  cells.forEach((c, i) => sc.drawImage(c, (i % perRow) * cw, bh + Math.floor(i / perRow) * ch));
  return { sheet, spaced, layout: { res, cw, ch, bh, perRow, rows } };
}

function ownCell(own) {
  const res = state.hd ? 2 : 1;
  const cw = CELL_W * res;
  const ch = Math.max(1, state.headH) * res;
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  const k = Math.min(cw / own.bmp.width, ch / own.bmp.height);
  const dw = own.bmp.width * k;
  const dh = own.bmp.height * k;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;
  x.drawImage(own.bmp, dx, dy, dw, dh);
  if (state.headColor) {
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = state.headColor;
    x.fillRect(0, 0, cw, ch);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(own.bmp, dx, dy, dw, dh);
  }
  return moved(fitCell(c, GAP_X * res, GAP_Y * res), own.t, res);
}

async function buildNormal() {
  const cells = state.owns.map(ownCell);
  const r = assemble(cells);
  return { sheet: r.sheet, spaced: r.spaced, layout: r.layout, count: cells.length, skipped: 0, map: cells.map((_, i) => i) };
}

function paintSheet(r) {
  const c = sheetView;
  c.width = r.sheet.width;
  c.height = r.sheet.height;
  const x = c.getContext('2d');
  x.drawImage(r.sheet, 0, 0);
  const { res, cw, ch, bh, perRow } = r.layout;
  const lw = Math.max(1, Math.round(c.width / 560));
  const font = Math.max(10, Math.round(c.width / 70));
  x.font = font + 'px ui-monospace, Menlo, Consolas, monospace';
  x.textBaseline = 'top';
  x.setLineDash([lw * 5, lw * 4]);
  x.lineWidth = lw;
  const tones = ['#ff7a7a', '#7be0a0', '#7aa8ff'];
  BODY_SLOTS.forEach(([key, label], i) => {
    x.strokeStyle = tones[i];
    x.fillStyle = tones[i];
    x.strokeRect(i * cw + lw / 2, lw / 2, cw - lw, bh - lw);
    x.fillText(label.toLowerCase(), i * cw + font * 0.5, font * 0.4);
  });
  x.strokeStyle = 'rgba(201,167,255,0.7)';
  x.fillStyle = 'rgba(201,167,255,0.9)';
  for (let i = 0; i < r.count; i++) {
    const gx = (i % perRow) * cw;
    const gy = bh + Math.floor(i / perRow) * ch;
    x.strokeRect(gx + lw / 2, gy + lw / 2, cw - lw, ch - lw);
    x.fillText(String(i + 1), gx + font * 0.4, gy + font * 0.3);
  }
  const hit = state.pickT;
  if (hit && targetT(hit)) {
    x.setLineDash([]);
    x.strokeStyle = '#ffb88c';
    x.lineWidth = lw * 3;
    if (hit.kind === 'body') {
      const i = BODY_SLOTS.findIndex((b) => b[0] === hit.key);
      x.strokeRect(i * cw + lw * 1.5, lw * 1.5, cw - lw * 3, bh - lw * 3);
    } else if (hit.i < r.count) {
      x.strokeRect((hit.i % perRow) * cw + lw * 1.5, bh + Math.floor(hit.i / perRow) * ch + lw * 1.5, cw - lw * 3, ch - lw * 3);
    }
  }
}

let sheetTick = 0;
async function refreshSheetView() {
  const t = ++sheetTick;
  try {
    const r = await buildSheet(true);
    if (t !== sheetTick) return;
    state.last = r;
    paintSheet(r);
    if (state.mode === 'normal') say(`${r.count} head${r.count === 1 ? '' : 's'} on the sheet.` + (r.spaced ? ' Bodies spaced out so they do not touch.' : ''));
  } catch (e) {
    say(e.message);
  }
}

function renderNormal() {
  return refreshSheetView();
}

let sheetRaf = 0;
function breakLink() {
  const p = state.pickT;
  if (!p || p.kind !== 'body' || p.key !== 'silhouette' || state.silOwn) return;
  const a = bodyT('silhouette');
  const d = bodyT('default');
  if (a.x !== d.x || a.y !== d.y || a.w !== d.w || a.h !== d.h) {
    state.silOwn = true;
    if (ui.selLabel) ui.selLabel.textContent = 'Silhouette';
  }
}

function queueSheet() {
  breakLink();
  changed();
  if (sheetRaf) return;
  sheetRaf = requestAnimationFrame(() => {
    sheetRaf = 0;
    refreshSheetView();
  });
}

const rawCache = new WeakMap();
function frameKey(f) {
  return JSON.stringify([f.head, f.sclera, f.pupil, f.brow, f.lid, f.hairBack, f.hairFront, f.ex, f.ey, f.acc, f.ax, f.ay, f.blank, state.cropY, state.headH, state.scleraColor, state.kindOff, state.rev, state.lib.length]);
}

function rawCell(f) {
  const key = frameKey(f);
  const hit = rawCache.get(f);
  if (hit && hit.key === key) return Promise.resolve(hit.canvas);
  return run(async () => {
    await compose(f, lctx);
    const has = hasPixels();
    f.empty = !has;
    let canvas = null;
    if (has) {
      canvas = document.createElement('canvas');
      canvas.width = CELL_W * 4;
      canvas.height = Math.max(1, state.headH) * 4;
      const cc = canvas.getContext('2d');
      cc.imageSmoothingQuality = 'high';
      cc.drawImage(layer, 0, state.cropY * K, W, state.headH * K, 0, 0, canvas.width, canvas.height);
    }
    rawCache.set(f, { key, canvas });
    return canvas;
  });
}

async function frameCell(f) {
  const raw = await rawCell(f);
  if (!raw) return null;
  const res = state.hd ? 2 : 1;
  const hit = rawCache.get(f);
  if (!hit.fit || hit.fit.res !== res) {
    const cw = CELL_W * res;
    const ch = Math.max(1, state.headH) * res;
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const cc = c.getContext('2d');
    cc.imageSmoothingQuality = 'high';
    cc.drawImage(raw, 0, 0, cw, ch);
    hit.fit = { res, canvas: fitCell(c, GAP_X * res, GAP_Y * res) };
  }
  return moved(hit.fit.canvas, f.t, res);
}

async function buildSheet(quiet) {
  if (state.mode === 'normal') return buildNormal();
  const cells = [];
  const map = [];
  let skipped = 0;
  for (let i = 0; i < state.frames.length; i++) {
    if (!quiet) say(`Checking frame ${i + 1} of ${state.frames.length}...`);
    const c = await frameCell(state.frames[i]);
    if (c) {
      cells.push(c);
      map.push(i);
    } else {
      skipped++;
    }
  }
  if (!quiet) {
    buildStrip();
    renderFrame(state.sel, true);
  }
  const r = assemble(cells);
  return { sheet: r.sheet, spaced: r.spaced, layout: r.layout, count: cells.length, skipped, map };
}

function sayResult(r, verb) {
  say(`${verb} ${r.count} head${r.count === 1 ? '' : 's'}` + (r.skipped ? `, skipped ${r.skipped} empty` : '') + (r.spaced ? ', bodies spaced out' : '') + '.');
}

function download(blob, name) {
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

async function exportSheet() {
  const btn = $('#exportBtn');
  btn.disabled = true;
  try {
    const r = await buildSheet();
    if (!r.count) return say('Every frame is empty, nothing to export.');
    const blob = await new Promise((res) => r.sheet.toBlob(res, 'image/png'));
    download(blob, 'sprite-sheet.png');
    sayResult(r, 'Exported');
    baseSig = lastSig;
    pushDirty();
  } catch (e) {
    say('Export failed: ' + e.message);
  } finally {
    btn.disabled = false;
  }
}

async function previewSheet() {
  const btn = $('#previewBtn');
  btn.disabled = true;
  try {
    const r = await buildSheet();
    sayResult(r, 'Sheet has');
    const shown = r.sheet;
    shown.className = 'dlg-canvas';
    const dlg = h('div', { class: 'dlg', onclick: (e) => { if (e.target === dlg) dlg.remove(); } },
      h('div', { class: 'dlg-box' },
        h('div', { class: 'dlg-scroll' }, shown),
        h('div', { class: 'line' }, h('span', { class: 'grow' }), h('button', { onclick: () => dlg.remove() }, 'close'))
      )
    );
    document.body.append(dlg);
  } catch (e) {
    say('Preview failed: ' + e.message);
  } finally {
    btn.disabled = false;
  }
}

function groupOptions(kind) {
  if (kind === 'body') return ['Default', 'Headless', 'Silhouette'];
  return [...new Set(byKind(kind).map((p) => p.group).filter(Boolean))];
}

async function addPart(blobOrFile, kind, group, name) {
  const part = { id: 'u' + Date.now().toString(36) + (uid++), kind, group, name, blob: blobOrFile };
  state.lib.push(part);
  state.anchors = null;
  state.rev++;
  await Store.put({ id: part.id, kind, group, name, blob: blobOrFile });
  if (kind === 'body') {
    const key = String(group || '').toLowerCase();
    if (BODY_SLOTS.some((s) => s[0] === key)) state.bodies[key] = { name, bmp: await partBitmap(part) };
  }
  updateCount();
  return part;
}

function updateCount() {
  $('#libCount').textContent = state.lib.filter((p) => !p.seed).length || '';
}

async function ingest(files) {
  say(`Looking at ${files.length} image${files.length === 1 ? '' : 's'}...`);
  const refs = await buildRefs();
  let added = 0;
  for (const file of files) {
    let bmp;
    try {
      bmp = await createImageBitmap(file);
    } catch (e) {
      continue;
    }
    const base = fileName(file.name);
    const pieces = Detect.split(bmp);
    const cands = pieces ? pieces.map((x, i) => ({ canvas: x.canvas, rel: x.rel, name: `${base} ${i + 1}` })) : [{ canvas: null, file, bmp, rel: 1, name: base }];
    for (const c of cands) {
      const src = c.canvas || c.bmp;
      const feat = Detect.analyze(src);
      if (!feat) continue;
      feat.rel = c.rel;
      c.feat = feat;
      c.guesses = Detect.classify(feat, refs);
      c.kind = c.guesses[0].kind;
      c.group = c.guesses[0].group;
      state.queue.push(c);
      added++;
    }
  }
  say(added ? `${added} piece${added === 1 ? '' : 's'} to check.` : 'Could not find anything in those images.');
  openLib();
}

async function accept(item, kind, group) {
  const blob = item.canvas ? await new Promise((r) => item.canvas.toBlob(r, 'image/png')) : item.file;
  await addPart(blob, kind, group, item.name);
}

function reviewCard() {
  const it = state.queue[0];
  const top = it.guesses[0];
  const shot = h('canvas', { width: 10, height: 10 });
  const src = it.canvas || it.bmp;
  const k = Math.min(1, 220 / src.width, 190 / src.height);
  shot.width = Math.max(1, Math.round(src.width * k));
  shot.height = Math.max(1, Math.round(src.height * k));
  shot.getContext('2d').drawImage(src, 0, 0, shot.width, shot.height);

  const g = it.guesses.find((x) => x.kind === it.kind);
  const pct = Math.round((g ? g.score : 0) * 100);
  const word = kindName(it.kind).toLowerCase();
  const needsGroup = it.kind === 'head' || it.kind === 'body';
  const groupIn = h('input', { type: 'text', value: it.group || '', placeholder: it.kind === 'head' ? 'mouth shape' : 'Default, Headless or Silhouette' });
  groupIn.setAttribute('list', 'groupList');
  const list = $('#groupList');
  list.innerHTML = '';
  groupOptions(it.kind).forEach((o) => list.append(h('option', { value: o })));

  const choose = (kind, group) => { it.kind = kind; it.group = group; renderLib(); };
  const chips = h('div', { class: 'chips' },
    it.guesses.slice(0, 3).map((x) => h('button', { class: x.kind === it.kind ? 'on' : '', onclick: () => choose(x.kind, x.group) }, kindName(x.kind))),
    h('button', { class: 'ghost', onclick: (e) => menu(e.currentTarget, KINDS.map(([id, label]) => [label, () => choose(id, (it.guesses.find((x) => x.kind === id) || {}).group || '')])) }, 'other')
  );

  const acceptSure = async () => {
    const keep = [];
    for (const item of state.queue) {
      if (item.guesses[0].score >= 0.8) await accept(item, item.guesses[0].kind, item.guesses[0].group);
      else keep.push(item);
    }
    state.queue = keep;
    renderLib();
    buildPanelSafe();
  };

  return h('div', { class: 'review' },
    h('div', { class: 'shot' }, shot),
    h('h4', {}, 'Is this ', h('em', {}, word === 'head' ? 'a head' : /^[aeiou]/.test(word) ? 'an ' + word : 'a ' + word), '?'),
    h('div', { class: 'meta' }, `${state.queue.length} left` + (top && it.kind === top.kind ? ` · ${pct}%` : '')),
    chips,
    needsGroup ? groupIn : '',
    h('div', { class: 'row' },
      h('button', { class: 'primary', onclick: async () => { const item = state.queue.shift(); await accept(item, item.kind, groupIn.value.trim()); renderLib(); buildPanelSafe(); } }, 'yes'),
      h('button', { onclick: () => { state.queue.shift(); renderLib(); } }, 'skip'),
      state.queue.length > 1 ? h('i', { class: 'dots', onclick: (e) => menu(e.currentTarget, [['Accept the confident ones', acceptSure]]) }, '⋯') : ''
    )
  );
}

function buildPanelSafe() {
  if (state.mode === 'accessory' && state.frames.length) {
    buildPanel();
    renderFrame(state.sel, true);
  }
}

function libList() {
  const sec = h('div', { class: 'sec-wrap' });
  for (const [kind, label] of KINDS) {
    const all = byKind(kind);
    if (!all.length) continue;
    const mine = all.filter((p) => !p.seed);
    const seeds = all.filter((p) => p.seed);
    const tiles = (list) => h('div', { class: 'grid' }, list.map((p) => h('button', { class: 'tile' + (state.libSel === p.id ? ' on' : ''), onclick: () => { state.libSel = p.id; renderLib(); } }, thumbEl(p), h('span', {}, p.group ? p.group + ' ' + p.name.slice(-2) : p.name))));
    const box = h('div', { class: 'sec' }, h('h3', {}, label, seeds.length ? h('button', { class: 'ghost', onclick: () => { state.showSeed[kind] = !state.showSeed[kind]; renderLib(); } }, (state.showSeed[kind] ? 'hide' : 'show') + ' ' + seeds.length + ' built-in') : ''));
    if (mine.length) box.append(tiles(mine));
    if (seeds.length && state.showSeed[kind]) box.append(tiles(seeds));
    sec.append(box);
  }
  return sec;
}

function editBar() {
  const p = byId(state.libSel);
  if (!p) return '';
  const kind = h('select', {}, KINDS.map(([id, label]) => h('option', { value: id, selected: id === p.kind }, label)));
  const group = h('input', { type: 'text', value: p.group || '', placeholder: 'group' });
  const save = async () => {
    p.kind = kind.value;
    p.group = group.value.trim();
    state.anchors = null;
    state.rev++;
    if (!p.seed) await Store.put({ id: p.id, kind: p.kind, group: p.group, name: p.name, blob: p.blob });
    renderLib();
    buildPanelSafe();
  };
  return h('div', { class: 'editbar' },
    h('span', { class: 'meta' }, p.name),
    kind,
    group,
    h('button', { onclick: save }, 'save'),
    p.seed ? '' : h('button', { class: 'danger', onclick: async () => { state.lib = state.lib.filter((x) => x !== p); state.libSel = null; await Store.del(p.id); updateCount(); renderLib(); buildPanelSafe(); } }, 'delete')
  );
}

function renderLib() {
  const box = $('#lib');
  box.innerHTML = '';
  const drop = h('div', { class: 'drop' }, 'drop images');
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); ingest([...e.dataTransfer.files]); });
  box.append(
    h('div', { class: 'lib-head' }, h('h2', {}, 'Parts'), h('span', { class: 'grow' }), h('button', { onclick: () => $('#fileIn').click() }, 'upload'), h('button', { class: 'ghost', onclick: closeLib }, 'close')),
    drop
  );
  if (state.queue.length) box.append(reviewCard());
  box.append(libList(), editBar());
}

function openLib() {
  $('#lib').hidden = false;
  renderLib();
}

function closeLib() {
  $('#lib').hidden = true;
}

function setMode(mode) {
  state.mode = mode;
  state.pickT = null;
  state.last = null;
  sheetTick++;
  closeMenu();
  closeLib();
  say('');
  $('#bench').dataset.mode = mode;
  $('#modeBtn').textContent = mode === 'normal' ? 'go accessory' : 'back to normal';
  view.hidden = mode === 'normal';
  sheetView.hidden = mode !== 'normal';
  if (mode === 'normal') {
    buildPanel();
    renderNormal();
  } else {
    state.sel = Math.min(state.sel, state.frames.length - 1);
    buildTabs();
    buildStrip();
    buildPanel();
    renderFrame(state.sel, true);
  }
}

const bitId = new WeakMap();
let bitN = 0;
const cp = (t) => (t ? { x: t.x, y: t.y, w: t.w, h: t.h } : undefined);
const mapObj = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v)]));

function snap() {
  return {
    owns: state.owns.map((o) => ({ name: o.name, bmp: o.bmp, t: cp(o.t) })),
    bodies: mapObj(state.bodies, (v) => ({ name: v.name, bmp: v.bmp })),
    bodyT: mapObj(Object.fromEntries(Object.entries(state.bodyT).filter(([k]) => k !== 'silhouette' || state.silOwn)), cp),
    silOwn: state.silOwn,
    frames: state.frames.map((f) => {
      const { thumb, empty, ...r } = f;
      return { ...r, t: cp(f.t) };
    }),
    sel: state.sel,
    perRow: state.perRow,
    headH: state.headH,
    cropY: state.cropY,
    hd: state.hd,
    headColor: state.headColor,
    scleraColor: state.scleraColor,
    kindOff: mapObj(state.kindOff, (v) => ({ ...v })),
  };
}

function sigOf(s) {
  return JSON.stringify(s, (k, v) => {
    if (k === 'sel') return undefined;
    if (v && typeof v === 'object' && typeof ImageBitmap !== 'undefined' && v instanceof ImageBitmap) {
      if (!bitId.has(v)) bitId.set(v, ++bitN);
      return 'bmp' + bitId.get(v);
    }
    return v;
  });
}

const undoStack = [];
const redoStack = [];
let lastSnap = null;
let lastSig = '';
let baseSig = '';
let histTimer = 0;

function changed() {
  if (!lastSnap) return;
  const s = snap();
  const g = sigOf(s);
  if (g === lastSig) return;
  if (!histTimer) {
    undoStack.push(lastSnap);
    if (undoStack.length > 80) undoStack.shift();
  }
  redoStack.length = 0;
  clearTimeout(histTimer);
  histTimer = setTimeout(() => { histTimer = 0; }, 450);
  lastSnap = s;
  lastSig = g;
  pushDirty();
  scheduleSave();
}

function restore(s) {
  state.owns = s.owns.map((o) => ({ ...o, t: cp(o.t) }));
  state.bodies = { ...s.bodies };
  state.bodyT = mapObj(s.bodyT, cp);
  state.silOwn = s.silOwn;
  state.frames = s.frames.map((r) => Object.assign(defaults(), r, { empty: false, t: cp(r.t) }));
  state.sel = Math.min(s.sel, state.frames.length - 1);
  state.perRow = s.perRow;
  state.headH = s.headH;
  state.cropY = s.cropY;
  state.hd = s.hd;
  state.headColor = s.headColor;
  state.scleraColor = s.scleraColor;
  state.kindOff = mapObj(s.kindOff, (v) => ({ ...v }));
  state.pickT = null;
  lastSnap = s;
  lastSig = sigOf(s);
  pushDirty();
  scheduleSave();
  clearTimeout(histTimer);
  histTimer = 0;
  if (state.mode === 'normal') {
    buildPanel();
    renderNormal();
  } else {
    buildStrip();
    buildPanel();
    refreshAll();
  }
}

function undo() {
  if (!undoStack.length) return say('Nothing to undo.');
  redoStack.push(lastSnap);
  restore(undoStack.pop());
  say('Undone.');
}

function redo() {
  if (!redoStack.length) return say('Nothing to redo.');
  undoStack.push(lastSnap);
  restore(redoStack.pop());
  say('Redone.');
}

window.__ssUndo = (again) => {
  const a = document.activeElement;
  if (a && a.tagName === 'INPUT' && a.type === 'text') return document.execCommand(again ? 'redo' : 'undo');
  return again ? redo() : undo();
};

document.addEventListener('keydown', (e) => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k !== 'z' && k !== 'y') return;
  e.preventDefault();
  window.__ssUndo(k === 'y' || e.shiftKey);
});

function pushDirty() {
  if (api && api.setDirty) api.setDirty(lastSig !== baseSig);
}

async function boot() {
  try {
    const m = JSON.parse(await (await loadBlob('manifest.json')).text());
    state.lib.push(...seedLibrary(m));
  } catch (e) {}
  for (const rec of await Store.all()) state.lib.push({ id: rec.id, kind: rec.kind, group: rec.group, name: rec.name, blob: rec.blob });
  updateCount();
}

$('#modeBtn').onclick = () => setMode(state.mode === 'normal' ? 'accessory' : 'normal');
$('#exportBtn').onclick = exportSheet;
$('#previewBtn').onclick = previewSheet;
$('#libBtn').onclick = () => (($('#lib').hidden) ? openLib() : closeLib());
$('#fileIn').onchange = (e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) ingest(files); };

function dragSpec() {
  const f = cur();
  if (state.tab === 'eyes') return { x: f.ex, y: f.ey, set: (x, y) => { edit({ ex: x, ey: y }); syncAxes(); } };
  if (state.tab === 'acc') return { x: f.ax, y: f.ay, set: (x, y) => { edit({ ax: x, ay: y }); syncAxes(); } };
  const kind = { brows: 'brow', lids: 'lid', sclera: 'sclera' }[state.tab];
  if (kind) {
    const p = pick(f, kind);
    if (p && !p.seed) {
      const o = state.kindOff[kind] || { x: 0, y: 0 };
      return { x: o.x, y: o.y, set: (x, y) => { state.kindOff[kind] = { x, y }; changed(); renderFrame(state.sel, true); } };
    }
  }
  return null;
}

view.addEventListener('pointerdown', (e) => {
  if (!state.frames.length) return;
  const spec = dragSpec();
  if (!spec) return;
  drag = { x: e.clientX, y: e.clientY, vx: spec.x, vy: spec.y, spec };
  view.setPointerCapture(e.pointerId);
});
view.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const k = W / view.getBoundingClientRect().width;
  drag.spec.set(Math.round(drag.vx + (e.clientX - drag.x) * k), Math.round(drag.vy + (e.clientY - drag.y) * k));
});
const endDrag = () => { drag = null; };
view.addEventListener('pointerup', endDrag);
view.addEventListener('pointercancel', endDrag);

let selDrag = null;
function hitAt(e) {
  const L = state.last && state.last.layout;
  if (!L) return null;
  const r = sheetView.getBoundingClientRect();
  const k = sheetView.width / r.width;
  const px = (e.clientX - r.left) * k;
  const py = (e.clientY - r.top) * k;
  let hit = null;
  if (py < L.bh) {
    const i = Math.floor(px / L.cw);
    if (i >= 0 && i < 3) hit = { kind: 'body', key: BODY_SLOTS[i][0] };
  } else {
    const col = Math.floor(px / L.cw);
    const i = Math.floor((py - L.bh) / L.ch) * L.perRow + col;
    if (col >= 0 && col < L.perRow && i >= 0 && i < state.last.count) hit = { kind: 'head', i };
  }
  return { hit, k, L };
}

sheetView.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  const at = hitAt(e);
  if (!at) return;
  const { hit, k, L } = at;
  state.pickT = hit;
  buildPanel();
  paintSheet(state.last);
  const t = targetT(hit);
  if (!t) return;
  selDrag = { x: e.clientX, y: e.clientY, tx: t.x, ty: t.y, k, res: L.res, t };
  sheetView.setPointerCapture(e.pointerId);
});
sheetView.addEventListener('contextmenu', (e) => {
  const at = hitAt(e);
  if (!at || !at.hit || at.hit.kind !== 'head') return;
  e.preventDefault();
  const i = at.hit.i;
  state.pickT = at.hit;
  buildPanel();
  paintSheet(state.last);
  if (state.mode === 'normal') {
    const o = state.owns[i];
    menu(e, [
      ['Duplicate', () => { state.owns.splice(i + 1, 0, { ...o, t: o.t ? { ...o.t } : undefined }); state.pickT = { kind: 'head', i: i + 1 }; afterSheetChange(true); }],
      ['Remove', () => { state.owns.splice(i, 1); state.pickT = null; afterSheetChange(true); }, 'bad'],
    ]);
  } else {
    const fi = state.last.map[i];
    menu(e, [['Duplicate', () => { state.sel = fi; dupFrame(); }]]);
  }
});
sheetView.addEventListener('pointermove', (e) => {
  if (!selDrag) return;
  selDrag.t.x = Math.round(selDrag.tx + ((e.clientX - selDrag.x) * selDrag.k) / selDrag.res);
  selDrag.t.y = Math.round(selDrag.ty + ((e.clientY - selDrag.y) * selDrag.k) / selDrag.res);
  syncSel();
  queueSheet();
});
const endSel = () => { selDrag = null; };
sheetView.addEventListener('pointerup', endSel);
sheetView.addEventListener('pointercancel', endSel);
sheetView.addEventListener('wheel', (e) => {
  const t = targetT(state.pickT);
  if (!t) return;
  e.preventDefault();
  const g = Math.exp(-e.deltaY * 0.0015);
  t.w = Math.min(8, Math.max(0.05, t.w * g));
  t.h = Math.min(8, Math.max(0.05, t.h * g));
  syncSel();
  queueSheet();
}, { passive: false });

state.frames = [defaults()];
boot().then(async () => {
  setMode('normal');
  lastSnap = snap();
  lastSig = sigOf(lastSnap);
  baseSig = lastSig;
  initialSig = lastSig;
  try {
    const rec = await Store.getSession();
    if (rec && !rec.pristine) await offerRestore(rec);
    else if (rec) await Store.clearSession();
  } catch (e) {}
  saveOK = true;
});
