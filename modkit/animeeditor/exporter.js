(function () {
  'use strict';

  const BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^\/]*$/, '') : '';
  function loadScript(src) {
    return new Promise((res, rej) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = res;
      el.onerror = () => rej(new Error('Could not load ' + src));
      document.head.appendChild(el);
    });
  }
  async function ensureLibs() {
    if (typeof WebMMuxer === 'undefined') await loadScript(BASE + 'vendor/webm-muxer.js');
    if (typeof Mp4Muxer === 'undefined') await loadScript(BASE + 'vendor/mp4-muxer.js');
  }

  const LS_KEY = 'unanimate.export.v1';
  const SWATCHES = [
    { name: 'Green', color: '#00B140' },
    { name: 'Blue', color: '#0047BB' },
    { name: 'Black', color: '#000000' },
    { name: 'White', color: '#FFFFFF' }
  ];

  const VP9_CODECS = ['vp09.00.50.08', 'vp09.00.40.08', 'vp09.00.31.08', 'vp09.00.10.08'];
  const AVC_CODECS = ['avc1.640033', 'avc1.640028', 'avc1.4d0028', 'avc1.42001f'];

  let settings = { color: '#00B140', scale: 4, loops: 1, audio: true, format: 'webm' };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (e) {}
  function saveSettings() { try { localStorage.setItem(LS_KEY, JSON.stringify(settings)); } catch (e) {} }

  function applyPreviewBackground() {
  }
  applyPreviewBackground();

  // ---------- UI ----------
  const style = document.createElement('style');
  style.textContent = `
    #expOverlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: none; align-items: center; justify-content: center; z-index: 9999; }
    #expOverlay.open { display: flex; }
    #expModal { background: var(--panel, #1b1d22); color: var(--text, #e8e9ec); border: 1px solid var(--border, #2a2d33); border-radius: 14px; width: 360px; max-width: 92vw; padding: 18px; font-size: 13px; }
    #expModal h3 { margin: 0 0 14px; font-size: 15px; }
    #expModal .expRow { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    #expModal .expRow > label:first-child { width: 78px; color: var(--text-dim, #8d9199); flex-shrink: 0; }
    #expModal select, #expModal input[type=number] { flex: 1; min-width: 0; }
    #expModal .sw { width: 26px; height: 26px; border-radius: 8px; border: 2px solid transparent; cursor: pointer; padding: 0; }
    #expModal .sw.sel { border-color: var(--accent, #ff7a5c); }
    #expModal input[type=color] { width: 30px; height: 26px; padding: 0; border: none; background: none; cursor: pointer; }
    #expBarWrap { height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden; margin: 6px 0 8px; display: none; }
    #expBar { height: 100%; width: 0; background: var(--accent, #ff7a5c); }
    #expMsg { min-height: 16px; color: var(--text-dim, #8d9199); font-size: 12px; margin-bottom: 12px; }
    #expModal .expBtns { display: flex; justify-content: flex-end; gap: 8px; }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'expOverlay';
  overlay.innerHTML = `
    <div id="expModal">
      <h3>Export Video</h3>
      <div class="expRow"><label>Background</label><div id="expSwatches" style="display:flex;gap:6px;align-items:center;"></div></div>
      <div class="expRow"><label>Size</label>
        <select id="expScale">
          <option value="1">1x</option><option value="2">2x</option><option value="3">3x</option>
          <option value="4">4x</option><option value="6">6x</option><option value="8">8x</option>
        </select>
        <span id="expDims" style="color:var(--text-dim,#8d9199);font-size:12px;"></span>
      </div>
      <div class="expRow"><label>Format</label><select id="expFormat"></select></div>
      <div class="expRow"><label>Loops</label><input type="number" id="expLoops" min="1" max="50" step="1"></div>
      <div class="expRow"><label>Audio</label><input type="checkbox" id="expAudio"><span id="expAudioNote" style="color:var(--text-dim,#8d9199);font-size:12px;"></span></div>
      <div id="expBarWrap"><div id="expBar"></div></div>
      <div id="expMsg"></div>
      <div class="expBtns"><button id="expCancel">Close</button><button id="expGo" class="primary">Export</button></div>
    </div>`;
  document.body.appendChild(overlay);

  const $ = (id) => document.getElementById(id);
  const swWrap = $('expSwatches');
  const customColor = document.createElement('input');
  customColor.type = 'color';
  const swBtns = [];
  SWATCHES.forEach((s) => {
    const b = document.createElement('button');
    b.className = 'sw';
    b.title = s.name;
    b.style.background = s.color;
    b.addEventListener('click', () => setColor(s.color));
    swWrap.appendChild(b);
    swBtns.push([b, s.color]);
  });
  swWrap.appendChild(customColor);
  customColor.addEventListener('input', () => setColor(customColor.value));

  function setColor(c) {
    settings.color = c;
    customColor.value = c;
    swBtns.forEach(([b, col]) => b.classList.toggle('sel', col.toLowerCase() === c.toLowerCase()));
    applyPreviewBackground();
    saveSettings();
  }

  function frameSize() {
    const w = Number(frameWidthInput.value) || 164;
    const h = Number(frameHeightInput.value) || 380;
    const s = settings.scale;
    return { w: Math.ceil((w * s) / 2) * 2, h: Math.ceil((h * s) / 2) * 2, srcW: w, srcH: h };
  }
  function refreshDims() {
    const d = frameSize();
    $('expDims').textContent = d.w + '×' + d.h;
  }

  // ---------- codec detection ----------
  async function findVideoCodec(list, w, h, fps) {
    for (const codec of list) {
      try {
        const cfg = { codec, width: w, height: h, framerate: fps, bitrate: 20e6 };
        const r = await VideoEncoder.isConfigSupported(cfg);
        if (r.supported) return codec;
      } catch (e) {}
    }
    return null;
  }
  async function audioSupported(codec) {
    try {
      if (typeof AudioEncoder === 'undefined') return false;
      const r = await AudioEncoder.isConfigSupported({ codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 });
      return !!r.supported;
    } catch (e) { return false; }
  }

  let formats = {}; // filled on open
  async function detectFormats() {
    const d = frameSize();
    const fps = getFps();
    formats = {};
    if (typeof VideoEncoder === 'undefined') return;
    const vp9 = await findVideoCodec(VP9_CODECS, d.w, d.h, fps);
    if (vp9) formats.webm = { label: 'WebM (VP9)', vcodec: vp9, acodec: 'opus' };
    const avc = await findVideoCodec(AVC_CODECS, d.w, d.h, fps);
    if (avc) {
      const aac = await audioSupported('mp4a.40.2');
      formats.mp4 = { label: 'MP4 (H.264)' + (aac ? '' : ' - no audio'), vcodec: avc, acodec: aac ? 'mp4a.40.2' : null };
    }
  }

  async function openModal() {
    if (!spriteImg) { setStatus('Open a sprite sheet first.'); return; }
    stopPlaying();
    overlay.classList.add('open');
    $('expMsg').textContent = 'Checking encoders…';
    $('expGo').disabled = true;
    setColor(settings.color);
    $('expScale').value = String(settings.scale);
    $('expLoops').value = settings.loops;
    refreshDims();
    const hasAudio = !!audioBuffer;
    $('expAudio').disabled = !hasAudio;
    $('expAudio').checked = hasAudio && settings.audio;
    $('expAudioNote').textContent = hasAudio ? '' : 'Open an audio file to include sound';
    await detectFormats();
    const sel = $('expFormat');
    sel.innerHTML = '';
    Object.keys(formats).forEach((k) => {
      const o = document.createElement('option');
      o.value = k; o.textContent = formats[k].label;
      sel.appendChild(o);
    });
    if (!Object.keys(formats).length) {
      $('expMsg').textContent = 'Video encoding is not supported here.';
      return;
    }
    if (formats[settings.format]) sel.value = settings.format;
    $('expMsg').textContent = '';
    $('expGo').disabled = false;
  }

  function closeModal() {
    if (exporting) { cancelFlag = true; return; }
    overlay.classList.remove('open');
  }

  $('expScale').addEventListener('change', async () => {
    settings.scale = Number($('expScale').value); saveSettings(); refreshDims();
    $('expGo').disabled = true; await detectFormats();
    const sel = $('expFormat'); const prev = sel.value; sel.innerHTML = '';
    Object.keys(formats).forEach((k) => { const o = document.createElement('option'); o.value = k; o.textContent = formats[k].label; sel.appendChild(o); });
    if (formats[prev]) sel.value = prev;
    $('expGo').disabled = !Object.keys(formats).length;
  });
  $('expLoops').addEventListener('change', () => {
    settings.loops = Math.max(1, Math.min(50, Math.floor(Number($('expLoops').value) || 1)));
    $('expLoops').value = settings.loops; saveSettings();
  });
  $('expAudio').addEventListener('change', () => { settings.audio = $('expAudio').checked; saveSettings(); });
  $('expFormat').addEventListener('change', () => { settings.format = $('expFormat').value; saveSettings(); });
  $('expCancel').addEventListener('click', closeModal);
  $('expGo').addEventListener('click', () => runExport().catch((e) => finish('Export failed: ' + (e && e.message || e), true)));

  // keep editor shortcuts from firing while the dialog is open
  window.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') { closeModal(); }
    if (!$('expModal').contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); }
    else { e.stopPropagation(); }
  }, true);

  const btn = document.createElement('button');
  btn.id = 'exportVideoBtn';
  btn.textContent = 'Export Video';
  btn.addEventListener('click', openModal);
  const audioBtn = $('openAudioBtn');
  audioBtn.parentNode.insertBefore(btn, audioBtn.nextSibling);

  // ---------- export ----------
  let exporting = false;
  let cancelFlag = false;

  function setProgress(p, msg) {
    $('expBarWrap').style.display = 'block';
    $('expBar').style.width = Math.round(p * 100) + '%';
    if (msg) $('expMsg').textContent = msg;
  }

  function finish(msg, isError) {
    exporting = false;
    cancelFlag = false;
    $('expGo').disabled = false;
    $('expCancel').textContent = 'Close';
    $('expMsg').textContent = msg;
    if (isError) $('expBarWrap').style.display = 'none';
    setStatus(msg);
  }

  async function resampleAudio(buf, targetRate) {
    const ch = Math.min(2, buf.numberOfChannels);
    const len = Math.max(1, Math.ceil(buf.duration * targetRate));
    const ctx = new OfflineAudioContext(ch, len, targetRate);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
    return await ctx.startRendering();
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function runExport() {
    const fmt = formats[$('expFormat').value];
    if (!fmt) return;
    exporting = true; cancelFlag = false;
    $('expGo').disabled = true;
    await ensureLibs();
    $('expCancel').textContent = 'Cancel';

    const fps = getFps();
    const hd = getHdScale();
    const d = frameSize();
    const loops = settings.loops;
    const perLoop = totalFrames;
    const total = perLoop * loops;
    const isWebm = $('expFormat').value === 'webm';
    const wantAudio = $('expAudio').checked && !!audioBuffer && !!fmt.acodec;

    const headH = Number(headHeightInput.value) || 223;
    const bodyX = Number(bodyXInput.value) || 0;
    const bodyY = Number(bodyYInput.value) || 0;

    // offscreen render canvas (final output size)
    const cv = document.createElement('canvas');
    cv.width = d.w; cv.height = d.h;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;

    // audio prep
    let aCh = 0, aData = null, aSamples = 0;
    const RATE = 48000;
    if (wantAudio) {
      setProgress(0, 'Preparing audio…');
      const rs = await resampleAudio(audioBuffer, RATE);
      aCh = rs.numberOfChannels;
      const loopSamples = Math.round((perLoop / fps) * RATE);
      aSamples = loopSamples * loops;
      aData = [];
      for (let c = 0; c < aCh; c++) {
        const out = new Float32Array(aSamples);
        const src = rs.getChannelData(c);
        const n = Math.min(src.length, loopSamples);
        for (let l = 0; l < loops; l++) out.set(src.subarray(0, n), l * loopSamples);
        aData.push(out);
      }
    }

    // muxer
    const target = isWebm ? new WebMMuxer.ArrayBufferTarget() : new Mp4Muxer.ArrayBufferTarget();
    const MuxerCls = isWebm ? WebMMuxer.Muxer : Mp4Muxer.Muxer;
    const muxOpts = {
      target,
      video: { codec: isWebm ? 'V_VP9' : 'avc', width: d.w, height: d.h, frameRate: fps },
      firstTimestampBehavior: 'offset'
    };
    if (wantAudio) muxOpts.audio = { codec: isWebm ? 'A_OPUS' : 'aac', numberOfChannels: aCh, sampleRate: RATE };
    if (!isWebm) muxOpts.fastStart = 'in-memory';
    const muxer = new MuxerCls(muxOpts);

    let encError = null;
    const venc = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (e) => { encError = e; }
    });
    venc.configure({
      codec: fmt.vcodec, width: d.w, height: d.h, framerate: fps,
      bitrate: Math.max(8e6, Math.round(d.w * d.h * fps * 0.6)),
      latencyMode: 'quality'
    });

    let aenc = null;
    if (wantAudio) {
      aenc = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (e) => { encError = e; }
      });
      aenc.configure({ codec: fmt.acodec, sampleRate: RATE, numberOfChannels: aCh, bitrate: 160000 });
    }

    const savedFrame = playheadFrame;
    let audioPos = 0;
    const AUDIO_CHUNK = RATE; // 1 second

    function pushAudioUpTo(seconds, force) {
      if (!aenc) return;
      const limit = force ? aSamples : Math.min(aSamples, Math.ceil(seconds * RATE));
      while (audioPos < limit) {
        const n = Math.min(AUDIO_CHUNK, aSamples - audioPos);
        const planar = new Float32Array(n * aCh);
        for (let c = 0; c < aCh; c++) planar.set(aData[c].subarray(audioPos, audioPos + n), c * n);
        const ad = new AudioData({
          format: 'f32-planar', sampleRate: RATE, numberOfFrames: n, numberOfChannels: aCh,
          timestamp: Math.round((audioPos / RATE) * 1e6), data: planar
        });
        aenc.encode(ad);
        ad.close();
        audioPos += n;
      }
    }

    const frameDur = 1e6 / fps;
    const keyEvery = Math.max(1, Math.round(fps * 2));

    try {
      for (let i = 0; i < total; i++) {
        if (cancelFlag) throw new Error('Cancelled');
        if (encError) throw encError;

        const r = resolveFrame(i % perLoop);
        g.fillStyle = settings.color;
        g.fillRect(0, 0, d.w, d.h);
        const k = d.w / d.srcW; // output px per source px (width), same on both axes up to rounding
        const ox = (Math.round(r.offsetX) + HEAD_OFFSET_CORRECTION_X) * hd;
        const oy = (Math.round(r.offsetY) + HEAD_OFFSET_CORRECTION_Y) * hd;
        const w = d.srcW, fullH = d.srcH;
        const sx = d.w / (w * hd), sy = d.h / (fullH * hd);
        g.drawImage(spriteImg, bodyX * hd, bodyY * hd, w * hd, fullH * hd, 0, 0, d.w, d.h);
        g.drawImage(spriteImg, r.x * hd, r.y * hd, w * hd, headH * hd, ox * sx, oy * sy, w * hd * sx, headH * hd * sy);

        const t = i * frameDur;
        pushAudioUpTo(t / 1e6 + 1, false);

        const vf = new VideoFrame(cv, { timestamp: Math.round(t), duration: Math.round(frameDur) });
        venc.encode(vf, { keyFrame: i % keyEvery === 0 });
        vf.close();

        while (venc.encodeQueueSize > 8 || (aenc && aenc.encodeQueueSize > 8)) {
          await new Promise((res) => setTimeout(res, 4));
        }
        if (i % 4 === 0) {
          setProgress((i + 1) / total * 0.95, `Rendering frame ${i + 1} / ${total}`);
          await new Promise((res) => setTimeout(res, 0));
        }
      }

      pushAudioUpTo(0, true);
      setProgress(0.97, 'Finishing…');
      await venc.flush();
      if (aenc) await aenc.flush();
      if (encError) throw encError;
      muxer.finalize();
      venc.close();
      if (aenc) aenc.close();

      const mime = isWebm ? 'video/webm' : 'video/mp4';
      let name = 'animation';
      try { if (animeNameInput.value.trim()) name = animeNameInput.value.trim().replace(/[^\w\-]+/g, '_'); } catch (e) {}
      downloadBlob(new Blob([target.buffer], { type: mime }), name + (isWebm ? '.webm' : '.mp4'));
      setProgress(1);
      finish('Exported ' + total + ' frames (' + (target.buffer.byteLength / 1048576).toFixed(1) + ' MB).');
    } catch (err) {
      try { venc.close(); } catch (e) {}
      try { if (aenc) aenc.close(); } catch (e) {}
      finish(err && err.message === 'Cancelled' ? 'Export cancelled.' : 'Export failed: ' + (err && err.message || err), true);
    } finally {
      try { drawPreviewFrame(Math.min(savedFrame, totalFrames - 1)); } catch (e) {}
    }
  }
})();
