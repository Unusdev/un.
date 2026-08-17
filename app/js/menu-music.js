// ---------- UBM menu music for chickenwrap supreme ----------
(function () {
  var AUDIO_SRC = 'snd/menumusic.mp3';
  var STORAGE_KEY = 'ubm-menu-music-muted';
  var VOLUME = 0.5;
  var FADE_IN_MS = 1200;
  var FADE_OUT_MS = 800;

  var audio = document.createElement('audio');
  audio.id = 'menu-music';
  audio.src = AUDIO_SRC;
  audio.loop = true;
  audio.preload = 'auto';
  document.body.appendChild(audio);

  var muted = localStorage.getItem(STORAGE_KEY) === '1';

  audio.muted = muted;
  audio.volume = 0;

  var btn = document.getElementById('home-bt-music');
  var iconUse = btn ? btn.querySelector('.icn-svg use') : null;

  function updateIcon() {
    if (iconUse) {
      iconUse.setAttribute(
        'xlink:href',
        muted ? '#ic-mute' : '#ic-note'
      );
    }
  }

  updateIcon();

  function fadeIn() {
    var start = performance.now();

    function step(now) {
      var p = Math.max(
        0,
        Math.min(1, (now - start) / FADE_IN_MS)
      );

      audio.volume = Math.max(0, Math.min(1, VOLUME * p));

      if (p < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  function fadeOut(callback) {
    var startVolume = audio.volume;
    var start = performance.now();

    function step(now) {
      var p = Math.max(
        0,
        Math.min(1, (now - start) / FADE_OUT_MS)
      );

      audio.volume = Math.max(0, startVolume * (1 - p));

      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        audio.pause();
        audio.volume = 0;

        if (callback) {
          callback();
        }
      }
    }

    requestAnimationFrame(step);
  }

  function beginPlayback() {
    var playPromise = audio.play();

    if (playPromise && playPromise.then) {
      playPromise
        .then(fadeIn)
        .catch(function () {
          var resume = function () {
            audio.play().then(fadeIn);

            document.removeEventListener('pointerdown', resume);
            document.removeEventListener('keydown', resume);
          };

          document.addEventListener('pointerdown', resume, {
            once: true
          });

          document.addEventListener('keydown', resume, {
            once: true
          });
        });
    }
  }

  if (btn) {
    btn.addEventListener('click', function () {
      muted = !muted;

      audio.muted = muted;

      localStorage.setItem(
        STORAGE_KEY,
        muted ? '1' : '0'
      );

      updateIcon();
    });
  }

  window.addEventListener('beforeunload', function () {
    if (!audio.paused && !muted) {
      audio.volume = 0;
    }
  });

  window.UBMMenuMusic = {
    fadeOut: fadeOut,

    stop: function () {
      fadeOut();
    }
  };

  beginPlayback();
})();
