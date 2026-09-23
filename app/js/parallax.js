(function () {
  var MAX_SHIFT = 10; // px, clamped drift range - keeps things subtle
  var EASE = 0.08;     // lower = smoother/slower follow, higher = snappier
  var STORAGE_KEY = "ubm-moving-camera";

  function isEnabled() {
    var v = localStorage.getItem(STORAGE_KEY);
    return v === null ? true : v === "1"; // on by default
  }

  function setEnabled(on) {
    localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  }

  function makeFollower(el, strength) {
    if (!el) return null;
    var targetX = 0, targetY = 0, curX = 0, curY = 0, raf = null;

    function reset() {
      targetX = 0;
      targetY = 0;
      curX = 0;
      curY = 0;
      el.style.transform = "translate(0px, 0px)";
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    }

    function onMouseMove(e) {
      if (!isEnabled()) return;
      var w = window.innerWidth, h = window.innerHeight;
      var nx = (e.clientX / w) * 2 - 1; // -1..1
      var ny = (e.clientY / h) * 2 - 1;
      targetX = -nx * MAX_SHIFT * strength;
      targetY = -ny * MAX_SHIFT * strength;
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function tick() {
      curX += (targetX - curX) * EASE;
      curY += (targetY - curY) * EASE;
      el.style.transform = "translate(" + curX.toFixed(2) + "px, " + curY.toFixed(2) + "px)";
      if (Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }

    return { onMouseMove: onMouseMove, reset: reset };
  }

  document.addEventListener("DOMContentLoaded", function () {
    var homeBg = document.getElementById("img-bck");
    var stage = document.getElementById("box-stage");

    var followers = [];
    var homeFollower = makeFollower(homeBg, 1);
    var stageFollower = makeFollower(stage, 0.6); // slightly gentler in gameplay so it doesn't distract

    if (homeFollower) followers.push(homeFollower);
    if (stageFollower) followers.push(stageFollower);

    if (followers.length) {
      window.addEventListener("mousemove", function (e) {
        followers.forEach(function (f) { f.onMouseMove(e); });
      });
    }

    // --- settings toggle wiring ---
    var toggleEl = document.getElementById("param-cursorfx");
    if (!toggleEl) return;

    var switchEl = toggleEl.querySelector(".bt-mini.bt-onoff");

    function syncToggleUI() {
      if (switchEl) switchEl.classList.toggle("active", isEnabled());
    }
    syncToggleUI();

    var hitzone = toggleEl.querySelector(".hitzone") || toggleEl;
    hitzone.addEventListener("click", function () {
      var next = !isEnabled();
      setEnabled(next);
      syncToggleUI();
      if (!next) followers.forEach(function (f) { f.reset(); });
    });
  });
})();
