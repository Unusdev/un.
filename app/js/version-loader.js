function initVersions() {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "versions.xml", true);
  xhr.onload = function() {
    var xml = $.parseXML(xhr.responseText);
    var html = "";
    $(xml).find("icon").each(function(i) {
      var $i = $(this);
      var id = $i.attr("ID");
      var name = $i.attr("name");
      var color = $i.attr("color") || "#666";
      var textColor = $i.attr("textColor") || "#fff";
      var textFont = $i.attr("textFont") || "Raleway";
      var textSize = $i.attr("textSize") || "13";
      var outlineColor = $i.attr("outlineColor") || "#000000";
      var outlineWidth = parseFloat($i.attr("outlineWidth")) || 0;
      var locked = $i.attr("locked") === "true";
      var customIcon = $i.attr("customIcon");
      var hidden = $i.attr("hidden") === "true";
      var ignored = $i.attr("ignored") === "true";
      if (hidden) return;
      html += "<div class='vicon" + (locked ? " locked-vicon" : "") + (ignored ? " ignored" : "") + "' id='icon" + id + "'>";
      html += customIcon
        ? "<div id='customicon' style='background-image:url(" + customIcon + ")'></div>"
        : "<div class='img'></div>";
      var nameStyle = "color:" + textColor + ";font-family:" + textFont + ";font-size:" + textSize + "px";
      if (outlineWidth > 0) {
        nameStyle += ";-webkit-text-stroke:" + outlineWidth + "px " + outlineColor + ";paint-order:stroke fill";
      }
      html += "<div id='customIconName' style='" + nameStyle + "'>" + name + "</div>";
      html += "<div class='bul' style='background-color:" + color + "'><svg class='icn-svg'><use xlink:href='#ic-check'></use></svg></div>";
      if (locked) html += "<div class='ic-locked'><svg class='icn-svg'><use xlink:href='#ic-lock'></use></svg></div>";
      html += "</div>";
    });
    $("#sp-select").html(html);
    bindVersionClicks();
    initDockMagnification();
  };
  xhr.send();
}

function bindVersionClicks() {
  $("#sp-select .vicon:not(.locked-vicon)").on(evtClick, function(f) {
    deleteFocus();
    var g = $(this).attr("id").split("icon").join("");
    var h = "app." + pageExt + "?v=" + g;
    h += (typeof withAdBreak !== "undefined" && withAdBreak) ? "&a=1" : "";
    h += (getParameterByName("lang") != null) ? "&lang=" + getParameterByName("lang") : "";
    if (typeof appBrowser !== "undefined" && appBrowser && parseInt(g) > 4) {
      dialogGetApp();
    } else {
      $("#lock-all").addClass("show");
      $(this).addClass("open clicked");
      setTimeout(function () {
        addTransition($("#fade-all"), "fadeIn", "opacity", function () {
          if (typeof isIframe !== "undefined" && isIframe && appBrowser && !withAdBreak) {
            window.top.appEvent("switchVerison", { id: g });
          } else {
            gotoAppUrl(h);
          }
        });
      }, 450);
    }
  });
}

var DOCK_MAX_SCALE = 1.1;
var DOCK_MIN_SCALE = 1;
var DOCK_RADIUS = 140;
var DOCK_LIFT = 10;
var DOCK_BASE_MARGIN = 10;
var DOCK_MAX_EXTRA_MARGIN = 10;

var dockRAF = null;
var dockMouse = null;
var dockIcons = [];
var dockContainer = null;

function initDockMagnification() {
  dockContainer = document.getElementById("sp-select");
  if (!dockContainer) return;

  dockIcons = Array.prototype.slice.call(dockContainer.querySelectorAll(".vicon"));
  if (!dockIcons.length) return;

  dockIcons.forEach(function(el) {
    el.style.transformOrigin = "center bottom";
    el.style.willChange = "transform, margin";
  });

  dockContainer.removeEventListener("mousemove", onDockMouseMove);
  dockContainer.removeEventListener("mouseleave", onDockMouseLeave);
  dockContainer.addEventListener("mousemove", onDockMouseMove);
  dockContainer.addEventListener("mouseleave", onDockMouseLeave);
}

function onDockMouseMove(e) {
  dockMouse = { x: e.clientX, y: e.clientY };
  if (dockRAF) return;
  dockRAF = requestAnimationFrame(updateDockMagnification);
}

function onDockMouseLeave() {
  dockMouse = null;
  if (dockRAF) return;
  dockRAF = requestAnimationFrame(updateDockMagnification);
}

function updateDockMagnification() {
  dockRAF = null;

  dockIcons.forEach(function(el) {
    var scale = DOCK_MIN_SCALE;

    if (dockMouse) {
      var rect = el.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dist = Math.sqrt(Math.pow(dockMouse.x - cx, 2) + Math.pow(dockMouse.y - cy, 2));

      if (dist < DOCK_RADIUS) {
        var t = dist / DOCK_RADIUS;
        var influence = (Math.cos(t * Math.PI) + 1) / 2;
        scale = DOCK_MIN_SCALE + (DOCK_MAX_SCALE - DOCK_MIN_SCALE) * influence;
      }
    }

    var growth = (scale - DOCK_MIN_SCALE) / (DOCK_MAX_SCALE - DOCK_MIN_SCALE);
    var lift = growth * DOCK_LIFT;
    var extraMargin = growth * DOCK_MAX_EXTRA_MARGIN;

    el.style.transition = "transform 0.15s cubic-bezier(0.22, 1, 0.36, 1), margin 0.15s cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = "translateY(-" + lift.toFixed(2) + "px) scale(" + scale.toFixed(3) + ")";
    el.style.marginLeft = (DOCK_BASE_MARGIN + extraMargin).toFixed(1) + "px";
    el.style.marginRight = (DOCK_BASE_MARGIN + extraMargin).toFixed(1) + "px";
    el.style.zIndex = scale > 1.02 ? 5 : "auto";
  });
}

document.addEventListener(typeof trustAppMobile !== "undefined" && trustAppMobile ? "deviceready" : "DOMContentLoaded", function() {
  setTimeout(function() {
    initVersions();

    var splash = document.getElementById("page-splash");
    if (!splash) {
      $("#sp-select").addClass("iconsReady");
      return;
    }

    var observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(m) {
        if (m.attributeName === "class" && splash.classList.contains("enabled")) {
          $("#sp-select").addClass("iconsReady");
          observer.disconnect();
        }
      });
    });
    observer.observe(splash, { attributes: true });
  }, 500);
});
