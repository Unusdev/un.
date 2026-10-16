const Detect = (() => {
  const M = 12;
  const KIND_IDS = ['head', 'sclera', 'pupil', 'brow', 'lid', 'hairBack', 'hairFront', 'accessory', 'body'];

  function scaled(src, maxSide) {
    const k = Math.min(1, maxSide / Math.max(src.width, src.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(src.width * k));
    c.height = Math.max(1, Math.round(src.height * k));
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, c.width, c.height);
    return { c, x, k: c.width / src.width };
  }

  function stats(d, w, h) {
    let x1 = w, y1 = h, x2 = -1, y2 = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 16) {
          if (x < x1) x1 = x;
          if (x > x2) x2 = x;
          if (y < y1) y1 = y;
          if (y > y2) y2 = y;
        }
      }
    }
    if (x2 < 0) return null;
    const bw = x2 - x1 + 1;
    const bh = y2 - y1 + 1;
    const mask = new Float32Array(M * M);
    const cnt = new Float32Array(M * M);
    let opaque = 0;
    let dark = 0;
    let light = 0;
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        const i = (y * w + x) * 4;
        const cell = Math.floor(((y - y1) * M) / bh) * M + Math.floor(((x - x1) * M) / bw);
        cnt[cell]++;
        if (d[i + 3] > 16) {
          mask[cell]++;
          opaque++;
          const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
          if (lum < 80) dark++;
          else if (lum > 200) light++;
        }
      }
    }
    for (let i = 0; i < mask.length; i++) mask[i] = cnt[i] ? mask[i] / cnt[i] : 0;
    return { x1, y1, bw, bh, mask, fill: opaque / (bw * bh), dark: opaque ? dark / opaque : 0, light: opaque ? light / opaque : 0 };
  }

  function analyze(src) {
    const rough = scaled(src, 256);
    const r = stats(rough.x.getImageData(0, 0, rough.c.width, rough.c.height).data, rough.c.width, rough.c.height);
    if (!r) return null;
    const pad = Math.ceil(2 / rough.k);
    const sx = Math.max(0, Math.floor(r.x1 / rough.k) - pad);
    const sy = Math.max(0, Math.floor(r.y1 / rough.k) - pad);
    const ex = Math.min(src.width, Math.ceil((r.x1 + r.bw) / rough.k) + pad);
    const ey = Math.min(src.height, Math.ceil((r.y1 + r.bh) / rough.k) + pad);
    const cw = ex - sx;
    const ch = ey - sy;
    const kc = Math.min(1, 160 / Math.max(cw, ch));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(cw * kc));
    c.height = Math.max(1, Math.round(ch * kc));
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, sx, sy, cw, ch, 0, 0, c.width, c.height);
    const t = stats(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    if (!t) return null;
    const box = { x: sx + Math.floor(t.x1 / kc), y: sy + Math.floor(t.y1 / kc), w: Math.ceil(t.bw / kc), h: Math.ceil(t.bh / kc) };
    return {
      sw: src.width,
      sh: src.height,
      cx: (box.x + box.w / 2) / src.width,
      cy: (box.y + box.h / 2) / src.height,
      rw: box.w / src.width,
      rh: box.h / src.height,
      ar: box.w / box.h,
      fill: t.fill,
      dark: t.dark,
      light: t.light,
      pos: !(box.w / src.width > 0.93 && box.h / src.height > 0.93),
      mask: Array.from(t.mask),
      box,
    };
  }

  function cosine(u, v) {
    let dot = 0;
    let a = 0;
    let b = 0;
    for (let i = 0; i < u.length; i++) {
      dot += u[i] * v[i];
      a += u[i] * u[i];
      b += v[i] * v[i];
    }
    return a && b ? dot / Math.sqrt(a * b) : 0;
  }

  function sim(a, b) {
    let s = cosine(a.mask, b.mask);
    const ar = Math.min(a.ar, b.ar) / Math.max(a.ar, b.ar);
    s = s * 0.75 + ar * 0.25;
    if (a.pos && b.pos) {
      const d = Math.hypot(a.cx - b.cx, a.cy - b.cy) + Math.abs(a.rw - b.rw) + Math.abs(a.rh - b.rh);
      s = s * 0.6 + Math.exp(-d * 6) * 0.4;
    }
    return s;
  }

  function prior(f) {
    const p = {};
    KIND_IDS.forEach((k) => (p[k] = 0.1));
    const rel = f.rel || 1;
    if (rel > 1.5) {
      p.body = 0.85;
      return p;
    }
    const area = f.rw * f.rh;
    if (f.ar > 2.4) {
      p.brow = 0.55;
      p.lid = 0.35;
    }
    if (f.ar > 0.7 && f.ar < 1.5 && f.dark > 0.55 && f.pos && area < 0.02) p.pupil = 0.5;
    if (f.light > 0.5 && f.ar > 0.9 && f.ar < 3.2) p.sclera = 0.5;
    if (f.ar > 0.55 && f.ar < 1.3 && f.fill > 0.55 && (!f.pos || area > 0.03)) p.head = 0.5;
    if (f.dark > 0.7 && f.fill > 0.3 && f.pos && area > 0.05) {
      p.hairBack = 0.35;
      p.hairFront = 0.25;
    }
    return p;
  }

  function classify(f, refs) {
    const pri = prior(f);
    const best = {};
    for (const r of refs) {
      if (!r.feat) continue;
      const s = sim(f, r.feat);
      if (!best[r.kind] || s > best[r.kind].s) best[r.kind] = { s, group: r.group };
    }
    return KIND_IDS.map((kind) => {
      const b = best[kind];
      const score = b ? 0.65 * b.s + 0.35 * pri[kind] : pri[kind];
      return { kind, score: Math.min(1, score), group: b ? b.group : '' };
    }).sort((a, b) => b.score - a.score);
  }

  function split(src, tight) {
    const { c, x, k } = scaled(src, 640);
    const w = c.width;
    const h = c.height;
    const d = x.getImageData(0, 0, w, h).data;
    const seen = new Uint8Array(w * h);
    let comps = [];
    const stack = [];
    for (let i = 0; i < w * h; i++) {
      if (seen[i] || d[i * 4 + 3] <= 16) continue;
      const comp = { x1: w, y1: h, x2: 0, y2: 0, n: 0 };
      stack.push(i);
      seen[i] = 1;
      while (stack.length) {
        const j = stack.pop();
        const px = j % w;
        const py = (j - px) / w;
        comp.n++;
        if (px < comp.x1) comp.x1 = px;
        if (px > comp.x2) comp.x2 = px;
        if (py < comp.y1) comp.y1 = py;
        if (py > comp.y2) comp.y2 = py;
        if (px > 0 && !seen[j - 1] && d[(j - 1) * 4 + 3] > 16) { seen[j - 1] = 1; stack.push(j - 1); }
        if (px < w - 1 && !seen[j + 1] && d[(j + 1) * 4 + 3] > 16) { seen[j + 1] = 1; stack.push(j + 1); }
        if (py > 0 && !seen[j - w] && d[(j - w) * 4 + 3] > 16) { seen[j - w] = 1; stack.push(j - w); }
        if (py < h - 1 && !seen[j + w] && d[(j + w) * 4 + 3] > 16) { seen[j + w] = 1; stack.push(j + w); }
      }
      if (comp.n >= Math.max(6, w * h * 0.00004)) comps.push(comp);
    }
    const gap = tight ? 1 : Math.max(2, Math.round(Math.min(w, h) * 0.012));
    let changed = true;
    while (changed) {
      changed = false;
      outer: for (let a = 0; a < comps.length; a++) {
        for (let b = a + 1; b < comps.length; b++) {
          const p = comps[a];
          const q = comps[b];
          if (p.x1 - gap <= q.x2 && q.x1 - gap <= p.x2 && p.y1 - gap <= q.y2 && q.y1 - gap <= p.y2) {
            p.x1 = Math.min(p.x1, q.x1);
            p.y1 = Math.min(p.y1, q.y1);
            p.x2 = Math.max(p.x2, q.x2);
            p.y2 = Math.max(p.y2, q.y2);
            p.n += q.n;
            comps.splice(b, 1);
            changed = true;
            break outer;
          }
        }
      }
    }
    if (comps.length < 2) return null;
    const areas = comps.map((q) => (q.x2 - q.x1 + 1) * (q.y2 - q.y1 + 1)).sort((a, b) => a - b);
    const medArea = areas[Math.floor(areas.length / 2)];
    comps = comps.filter((q) => (q.x2 - q.x1 + 1) * (q.y2 - q.y1 + 1) >= medArea * 0.03);
    if (comps.length < 2) return null;
    const heights = comps.map((q) => q.y2 - q.y1 + 1).sort((a, b) => a - b);
    const medH = heights[Math.floor(heights.length / 2)];
    comps.sort((a, b) => a.y1 - b.y1);
    const rows = [];
    for (const q of comps) {
      const cy = (q.y1 + q.y2) / 2;
      const row = rows.find((r) => Math.abs(r.cy - cy) < medH * 0.6);
      if (row) {
        row.items.push(q);
        row.cy = (row.cy * (row.items.length - 1) + cy) / row.items.length;
      } else {
        rows.push({ cy, items: [q] });
      }
    }
    rows.sort((a, b) => a.cy - b.cy);
    const ordered = rows.flatMap((r) => r.items.sort((a, b) => a.x1 - b.x1));
    return ordered.map((q) => {
      const m = 0;
      const sx = Math.max(0, Math.floor(q.x1 / k) - m);
      const sy = Math.max(0, Math.floor(q.y1 / k) - m);
      const ex = Math.min(src.width, Math.ceil((q.x2 + 1) / k) + m);
      const ey = Math.min(src.height, Math.ceil((q.y2 + 1) / k) + m);
      const out = document.createElement('canvas');
      out.width = ex - sx;
      out.height = ey - sy;
      out.getContext('2d').drawImage(src, sx, sy, out.width, out.height, 0, 0, out.width, out.height);
      return { canvas: out, rel: (q.y2 - q.y1 + 1) / medH };
    });
  }

  return { KIND_IDS, analyze, classify, split, sim };
})();
