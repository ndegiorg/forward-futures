/* Forward Futures of Fresno — small progressive enhancements */
(function () {
  "use strict";

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  // Keep the smaller WebP poster, with a JPEG fallback for older browsers.
  var visionVideo = document.getElementById("vision-video");
  if (visionVideo) {
    var posterCheck = new Image();
    posterCheck.onerror = function () {
      visionVideo.poster = "assets/video/poster.jpg";
    };
    posterCheck.src = visionVideo.poster;
  }

  // Interest form: "Share your interest" opens FORM_URL from config.js in a new tab.
  // If FORM_URL is not set, the button keeps its mailto fallback from the HTML.
  var cfg = window.FF_CONFIG || {};
  var url = typeof cfg.FORM_URL === "string" ? cfg.FORM_URL.trim() : "";
  var ok = url !== "" && url.indexOf("FORM_URL") === -1 && /^https:\/\//i.test(url);
  var btn = document.getElementById("interest-btn");
  if (ok && btn) {
    btn.href = url;
    btn.target = "_blank";
    btn.rel = "noopener";
    var note = document.getElementById("interest-note");
    if (note) note.textContent = "Opens the interest form in a new tab.";
  }
})();
