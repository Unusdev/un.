const state = {
  root: null,
  relPath: '',
  selected: null,
};

const els = {
  roots: document.getElementById('roots'),
  breadcrumb: document.getElementById('breadcrumb'),
  list: document.getElementById('list'),
  preview: document.getElementById('preview'),
};

const ICONS = {
  dir: '\u{1F4C1}',    // 📁
  json: '{ }',
  text: '\u{1F4C4}',   // 📄
  image: '\u{1F5BC}',  // 🖼
  audio: '\u{1F3B5}',  // 🎵
  binary: '\u{00B7}',  // ·
};

async function init() {
  const roots = await window.fileviewer.listRoots();
  els.roots.innerHTML = '';
  roots.forEach((root, i) => {
    const div = document.createElement('div');
    div.className = 'root-item';
    div.textContent = root;
    div.onclick = () => selectRoot(root);
    els.roots.appendChild(div);
    if (i === 0) selectRoot(root);
  });
}

function selectRoot(root) {
  state.root = root;
  state.relPath = '';
  document.querySelectorAll('.root-item').forEach((el) => {
    el.classList.toggle('active', el.textContent === root);
  });
  refresh();
}

function navigate(relPath) {
  state.relPath = relPath;
  clearPreview();
  refresh();
}

async function refresh() {
  renderBreadcrumb();
  const entries = await window.fileviewer.list(state.root, state.relPath);
  renderList(entries);
}

function renderBreadcrumb() {
  const parts = state.relPath ? state.relPath.split('/') : [];
  els.breadcrumb.innerHTML = '';

  const rootCrumb = document.createElement('span');
  rootCrumb.className = 'crumb';
  rootCrumb.textContent = state.root;
  rootCrumb.onclick = () => navigate('');
  els.breadcrumb.appendChild(rootCrumb);

  let acc = '';
  parts.forEach((part) => {
    acc = acc ? `${acc}/${part}` : part;
    const sep = document.createElement('span');
    sep.className = 'sep';
    sep.textContent = '/';
    els.breadcrumb.appendChild(sep);

    const crumb = document.createElement('span');
    crumb.className = 'crumb';
    crumb.textContent = part;
    const target = acc;
    crumb.onclick = () => navigate(target);
    els.breadcrumb.appendChild(crumb);
  });
}

function renderList(entries) {
  els.list.innerHTML = '';
  entries.forEach((entry) => {
    const row = document.createElement('div');
    row.className = `entry ${entry.isDir ? 'dir' : ''}`;
    row.dataset.type = entry.type;
    row.innerHTML = `
      <span class="icon">${ICONS[entry.type] || ICONS.binary}</span>
      <span class="name">${entry.name}</span>
      <span class="size">${entry.isDir ? '' : formatSize(entry.size)}</span>
    `;
    row.onclick = () => {
      if (entry.isDir) {
        const next = state.relPath ? `${state.relPath}/${entry.name}` : entry.name;
        navigate(next);
      } else {
        selectEntry(row, entry);
      }
    };
    els.list.appendChild(row);
  });
}

function selectEntry(row, entry) {
  document.querySelectorAll('.entry').forEach((el) => el.classList.remove('selected'));
  row.classList.add('selected');
  const relPath = state.relPath ? `${state.relPath}/${entry.name}` : entry.name;
  loadPreview(entry, relPath);
}

async function loadPreview(entry, relPath) {
  els.preview.innerHTML = `<div class="preview-label">${entry.name}</div>`;

  if (entry.type === 'json' || entry.type === 'text') {
    const content = await window.fileviewer.readText(state.root, relPath);
    let displayContent = content;
    if (entry.type === 'json') {
      try {
        displayContent = JSON.stringify(JSON.parse(content), null, 2);
      } catch {
        displayContent = content;
      }
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'edit-toolbar';
    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save';
    saveBtn.disabled = true;
    const status = document.createElement('span');
    status.className = 'save-status';
    toolbar.appendChild(saveBtn);
    toolbar.appendChild(status);
    els.preview.appendChild(toolbar);

    const textarea = document.createElement('textarea');
    textarea.className = 'code-editor';
    textarea.value = displayContent;
    textarea.spellcheck = false;
    els.preview.appendChild(textarea);

    textarea.addEventListener('input', () => {
      saveBtn.disabled = false;
      status.textContent = 'Unsaved changes';
    });

    saveBtn.onclick = async () => {
      let toWrite = textarea.value;
      if (entry.type === 'json') {
        try {
          JSON.parse(toWrite); // validate before writing
        } catch (e) {
          status.textContent = `Invalid JSON: ${e.message}`;
          return;
        }
      }
      await window.fileviewer.writeText(state.root, relPath, toWrite);
      saveBtn.disabled = true;
      status.textContent = 'Saved \u2713';
      setTimeout(() => { if (status.textContent === 'Saved \u2713') status.textContent = ''; }, 2000);
    };
  } else if (entry.type === 'image') {
    const dataUrl = await window.fileviewer.readBinary(state.root, relPath);
    const img = document.createElement('img');
    img.src = dataUrl;
    els.preview.appendChild(img);
    appendReplaceButton(relPath, entry);
  } else if (entry.type === 'audio') {
    const dataUrl = await window.fileviewer.readBinary(state.root, relPath);
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = dataUrl;
    els.preview.appendChild(audio);
    appendReplaceButton(relPath, entry);
  } else {
    els.preview.innerHTML += `<div class="empty-state">No preview available for this file type.</div>`;
    appendReplaceButton(relPath, entry);
  }
}

function appendReplaceButton(relPath, entry) {
  const btn = document.createElement('button');
  btn.className = 'replace-btn';
  btn.textContent = 'Replace\u2026';
  btn.onclick = async () => {
    const replaced = await window.fileviewer.replaceFile(state.root, relPath);
    if (replaced) loadPreview(entry, relPath);
  };
  els.preview.appendChild(btn);
}

function clearPreview() {
  els.preview.innerHTML = '<div class="empty-state">Select a file to preview it here.</div>';
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
  return `${(bytes / 1024 / 1024).toFixed(1)}M`;
}

init();
