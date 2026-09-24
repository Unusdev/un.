(function () {
  var attempts = 0;
  var MAX_ATTEMPTS = 200; // ~10s at 50ms

  function renderHomeVersionText() {
    var el = document.getElementById('img-version');
    if (!el) return false;

    var segments = (typeof app !== 'undefined' && app && Array.isArray(app.homeVersionText))
      ? app.homeVersionText
      : null;
    if (!segments || !segments.length) return false;

    el.innerHTML = '';
    segments.forEach(function (seg) {
      var span = document.createElement('span');
      span.textContent = seg.text || '';
      var color = String(seg.color || 'FFFFFF').replace(/^#/, '');
      span.style.color = '#' + color;
      if (seg.bold) span.style.fontWeight = '800';
      if (seg.italic) span.style.fontStyle = 'italic';
      if (seg.font) span.style.fontFamily = '"' + seg.font + '", ' + 'ralewaymedium, Sans-Serif';
      el.appendChild(span);
    });
    return true;
  }

  function poll() {
    if (renderHomeVersionText()) return;
    attempts++;
    if (attempts >= MAX_ATTEMPTS) return;
    setTimeout(poll, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', poll);
  } else {
    poll();
  }
})();
