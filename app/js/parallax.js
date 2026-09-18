(function () {
  var MAX_SHIFT = 10; // px, clamped drift range - keeps things subtle
  var EASE = 0.08;     // lower = smoother/slower follow, higher = snappier

  function makeFollower(el, strength) {
    if (!el) return null;
    var targetX = 0, targetY = 0, curX = 0, curY = 0, raf = null;

    function onMouseMove(e) {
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

    return onMouseMove;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var homeBg = document.getElementById("img-bck");
    var stage = document.getElementById("box-stage");

    var handlers = [];
    var homeHandler = makeFollower(homeBg, 1);
    var stageHandler = makeFollower(stage, 0.6); // slightly gentler in gameplay so it doesn't distract

    if (homeHandler) handlers.push(homeHandler);
    if (stageHandler) handlers.push(stageHandler);

    if (!handlers.length) return;

    window.addEventListener("mousemove", function (e) {
      handlers.forEach(function (h) { h(e); });
    });
  });
})();
