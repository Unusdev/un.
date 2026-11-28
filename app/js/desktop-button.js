(function () {
  var b = document.getElementById('home-bt-desktop');
  if (!b) return;
  b.addEventListener('click', function () {
    try {
      if (window.modkit && window.modkit.openDesktop) window.modkit.openDesktop();
    } catch (e) { console.error('[UBM] openDesktop failed', e); }
  });
})();
