document.addEventListener('DOMContentLoaded', () => {
  const ubmButton = document.getElementById('home-bt-ubm');

  if (!ubmButton) return;

  ubmButton.addEventListener('click', () => {
    window.modkit.openDesktop();
  });
});
