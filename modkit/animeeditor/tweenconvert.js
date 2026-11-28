(function () {
  'use strict';

  const fields = document.getElementById('xyKfFields');
  if (!fields || typeof propEaseInput === 'undefined') return;

  // ---------- UI ----------
  const style = document.createElement('style');
  style.textContent = `
    #tweenConvertWrap { margin-top: 10px; }
    #tweenConvertBtn { width: 100%; }
    #tweenConvertHint { margin-top: 6px; font-size: 11px; color: var(--text-dim, #8d9199); line-height: 1.4; }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement('div');
  wrap.id = 'tweenConvertWrap';
  wrap.innerHTML = '<button id="tweenConvertBtn" type="button">Convert Tween to Frame by Frame</button><div id="tweenConvertHint"></div>';
  const easeRow = propEaseInput.closest('.row');
  easeRow.parentNode.insertBefore(wrap, easeRow.nextSibling);

  const btn = document.getElementById('tweenConvertBtn');
  const hint = document.getElementById('tweenConvertHint');

  // ---------- helpers ----------
  function selectedKeys() {
    const sel = selFor('xy');
    const set = new Set(sel.indices);
    if (sel.primary >= 0) set.add(sel.primary);
    return [...set].map((i) => tracks.xy[i]).filter(Boolean);
  }

  function canConvert(k) {
    if (!k || k._tween || k._tweenId) return false;
    if (!k.ease || k.ease === 'none') return false;
    const i = tracks.xy.indexOf(k);
    const next = tracks.xy[i + 1];
    return !!next && next.frame - k.frame > 1;
  }

  function mode() {
    const sel = selFor('xy');
    const p = tracks.xy[sel.primary];
    if (!p) return { type: 'none' };
    if (p._tween || p._tweenId) return { type: 'revert' };
    return { type: canConvert(p) ? 'convert' : 'blocked', key: p };
  }

  function update() {
    const m = mode();
    if (m.type === 'revert') {
      btn.textContent = 'Revert to Tween';
      btn.disabled = false;
      hint.textContent = 'Removes the generated frames and restores the original tween.';
    } else if (m.type === 'convert') {
      btn.textContent = 'Convert Tween to Frame by Frame';
      btn.disabled = false;
      hint.textContent = 'Replaces the tween with one keyframe per frame. You can revert it.';
    } else {
      btn.textContent = 'Convert Tween to Frame by Frame';
      btn.disabled = true;
      const p = m.type === 'blocked' ? m.key : null;
      hint.textContent = !p ? ''
        : (!p.ease || p.ease === 'none') ? 'Set a Tween on this keyframe first.'
        : 'Needs a later keyframe at least 2 frames away.';
    }
  }

  // ---------- convert ----------
  let uid = 0;
  function newId() { return Date.now().toString(36) + '-' + (++uid); }

  function convertKey(src) {
    const i = tracks.xy.indexOf(src);
    const next = tracks.xy[i + 1];
    const id = newId();
    const adds = [];
    for (let f = src.frame + 1; f < next.frame; f++) {
      const r = resolveXyFrame(f);
      adds.push({
        frame: f,
        offsetX: Math.round(r.offsetX),
        offsetY: Math.round(r.offsetY),
        ease: 'none',
        _tweenId: id
      });
    }
    src._tween = { id, ease: src.ease };
    src.ease = 'none';
    tracks.xy.push(...adds);
    return adds.length;
  }

  function revertGroup(id) {
    const src = tracks.xy.find((k) => k._tween && k._tween.id === id);
    if (!src) {
      // original keyframe is gone: keep the frames, just drop the markers
      tracks.xy.forEach((k) => { if (k._tweenId === id) delete k._tweenId; });
      return { removed: 0, restored: false };
    }
    const before = tracks.xy.length;
    tracks.xy = tracks.xy.filter((k) => k._tweenId !== id);
    const removed = before - tracks.xy.length;
    if (src) {
      src.ease = src._tween.ease;
      delete src._tween;
    }
    return { removed, restored: !!src };
  }

  function finish(focusKey, msg) {
    tracks.xy.sort((a, b) => a.frame - b.frame);
    clearAllSelections();
    const idx = focusKey ? tracks.xy.indexOf(focusKey) : -1;
    if (idx >= 0) selectKeyframe('xy', idx);
    drawPreviewFrame(playheadFrame);
    setStatus(msg);
    update();
  }

  btn.addEventListener('click', () => {
    const m = mode();
    if (m.type === 'convert') {
      const targets = selectedKeys().filter(canConvert);
      if (!targets.length) return;
      pushUndo();
      let frames = 0;
      targets.forEach((k) => { frames += convertKey(k); });
      finish(m.key, `Converted ${targets.length} tween(s) to frame by frame (${frames} keyframes added).`);
    } else if (m.type === 'revert') {
      const ids = new Set();
      selectedKeys().forEach((k) => {
        if (k._tween) ids.add(k._tween.id);
        else if (k._tweenId) ids.add(k._tweenId);
      });
      if (!ids.size) return;
      pushUndo();
      let removed = 0;
      let focus = null;
      ids.forEach((id) => {
        focus = tracks.xy.find((k) => k._tween && k._tween.id === id) || focus;
        const r = revertGroup(id);
        removed += r.removed;
      });
      finish(focus, `Reverted to tween (${removed} keyframes removed).`);
    }
  });

  // ---------- keep the button in sync with the editor ----------
  const originalRefresh = refreshSelectionUI;
  refreshSelectionUI = function () {
    const out = originalRefresh.apply(this, arguments);
    update();
    return out;
  };
  propEaseInput.addEventListener('change', update);
  update();
})();
