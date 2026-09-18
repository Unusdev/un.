document.addEventListener('DOMContentLoaded', () => {
  const ubmButton = document.getElementById('home-bt-ubm');

  if (!ubmButton) return;

  ubmButton.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    window.modkit.openDesktop();
  }, { capture: true });
});
