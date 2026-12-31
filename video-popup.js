/* Forward Futures — first-visit vision video pop-up */
(function () {
  "use strict";

  var STORAGE_KEY = "ff_popup_seen";
  var seenInMemory = false;

  function hasSeen() {
    if (seenInMemory) return true;
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function remember() {
    seenInMemory = true;
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch (e) {
      /* The pop-up still works when browser storage is unavailable. */
    }
  }

  var forced = false;
  try {
    forced = new URLSearchParams(window.location.search).get("popup") === "1";
  } catch (e) {}

  if (!forced && hasSeen()) return;

  function openPopup() {
    if (!forced && hasSeen()) return;

    var previousFocus = document.activeElement;
    var closed = false;
    var loadRetryTimer = null;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var smallScreen = window.matchMedia(
      "(max-width: 760px), (pointer: coarse) and (max-width: 1024px), (pointer: coarse) and (max-height: 500px)"
    ).matches;

    var overlay = document.createElement("div");
    overlay.className = "ff-popup";
    overlay.innerHTML =
      '<span class="ff-popup-sentinel" tabindex="0" aria-hidden="true"></span>' +
      '<div class="ff-popup-dialog" role="dialog" aria-modal="true" aria-label="Our vision in 2 minutes" tabindex="-1">' +
        '<h2 class="ff-popup-title">Our vision in 2 minutes</h2>' +
        '<button type="button" class="ff-popup-close" aria-label="Close video"><span aria-hidden="true">×</span></button>' +
        '<div class="ff-popup-stage">' +
          '<video class="ff-popup-video" controls muted playsinline webkit-playsinline preload="none" width="1280" height="720" aria-label="Forward Futures — Strategic Focus &amp; Collaboration"></video>' +
          '<div class="ff-popup-fallback" hidden>' +
            '<button type="button" class="ff-popup-play"><span class="ff-popup-play-icon" aria-hidden="true">▶</span> Play video</button>' +
          '</div>' +
        '</div>' +
        '<div class="ff-popup-sound-area">' +
          '<button type="button" class="ff-popup-sound">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6m0-6l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
            'Tap for sound' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<span class="ff-popup-sentinel" tabindex="0" aria-hidden="true"></span>';

    var dialog = overlay.querySelector(".ff-popup-dialog");
    var video = overlay.querySelector(".ff-popup-video");
    var closeButton = overlay.querySelector(".ff-popup-close");
    var soundButton = overlay.querySelector(".ff-popup-sound");
    var playButton = overlay.querySelector(".ff-popup-play");
    var fallback = overlay.querySelector(".ff-popup-fallback");
    var sentinels = overlay.querySelectorAll(".ff-popup-sentinel");

    var root = document.documentElement;
    var body = document.body;
    var hadRootLock = root.classList.contains("ff-popup-open");
    var hadBodyLock = body.classList.contains("ff-popup-open");
    var previousPadding = body.style.paddingRight;
    var scrollbar = window.innerWidth - root.clientWidth;

    var background = [];
    Array.prototype.forEach.call(body.children, function (child) {
      if (child.tagName === "SCRIPT") return;
      background.push({ el: child, inert: child.hasAttribute("inert") });
      child.setAttribute("inert", "");
    });

    var inlineVideo = document.getElementById("vision-video");
    if (inlineVideo && !inlineVideo.paused) inlineVideo.pause();

    body.appendChild(overlay);
    root.classList.add("ff-popup-open");
    body.classList.add("ff-popup-open");
    if (scrollbar > 0) {
      var padding = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = (padding + scrollbar) + "px";
    }
    closeButton.focus({ preventScroll: true });

    function focusable() {
      return Array.prototype.filter.call(
        dialog.querySelectorAll("button:not([disabled]), video[controls], [tabindex='0']"),
        function (el) {
          return el !== dialog && !el.closest("[hidden]") && el.getClientRects().length > 0;
        }
      );
    }

    function showFallback() {
      if (closed) return;
      fallback.hidden = false;
    }

    function play() {
      if (closed) return;
      try {
        var promise = video.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function (err) {
            if (closed) return;
            if (err && err.name === "AbortError" && !video.paused) return;
            if (video.paused) showFallback();
          });
        }
      } catch (e) {
        showFallback();
      }
    }

    function showCaptions() {
      if (closed) return;
      for (var i = 0; i < video.textTracks.length; i++) {
        var track = video.textTracks[i];
        if (track.kind === "captions" || track.kind === "subtitles") {
          track.mode = "showing";
        }
      }
    }

    function updateSound() {
      if (closed) return;
      var soundOn = !video.muted && video.volume > 0;
      if (soundOn && document.activeElement === soundButton) {
        closeButton.focus({ preventScroll: true });
      }
      soundButton.hidden = soundOn;
      dialog.classList.toggle("ff-popup-sound-on", soundOn);
    }

    function closePopup() {
      if (closed) return;
      closed = true;
      window.clearTimeout(loadRetryTimer);
      video.pause();
      video.removeAttribute("src");
      while (video.firstChild) video.removeChild(video.firstChild);
      video.removeAttribute("poster");
      video.load();
      remember();

      document.removeEventListener("keydown", onKeydown, true);
      document.removeEventListener("focusin", onFocusin, true);
      overlay.remove();

      background.forEach(function (item) {
        if (!item.inert) item.el.removeAttribute("inert");
      });
      if (!hadRootLock) root.classList.remove("ff-popup-open");
      if (!hadBodyLock) body.classList.remove("ff-popup-open");
      body.style.paddingRight = previousPadding;

      if (previousFocus && previousFocus !== body && previousFocus.isConnected &&
          typeof previousFocus.focus === "function") {
        previousFocus.focus({ preventScroll: true });
      } else if (previousFocus && previousFocus !== body) {
        body.focus({ preventScroll: true });
      } else if (document.activeElement && document.activeElement !== body &&
                 typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
    }

    function onKeydown(e) {
      if (closed) return;
      if (e.key === "Escape" || e.key === "Esc") {
        // Let the browser leave native fullscreen first.
        if (document.fullscreenElement) return;
        e.preventDefault();
        e.stopPropagation();
        closePopup();
        return;
      }
      if (e.key !== "Tab") return;
      // Let native video controls receive normal keyboard navigation.
      if (document.activeElement === dialog) {
        var items = focusable();
        e.preventDefault();
        if (items.length) (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    }

    function onFocusin(e) {
      if (closed || dialog.contains(e.target)) return;
      var items = focusable();
      if (!items.length) return;
      var target = e.target === sentinels[0] ? items[items.length - 1] : items[0];
      target.focus({ preventScroll: true });
    }

    document.addEventListener("keydown", onKeydown, true);
    document.addEventListener("focusin", onFocusin, true);

    var pressedBackdrop = false;
    overlay.addEventListener("pointerdown", function (e) {
      pressedBackdrop = e.target === overlay;
    });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay && pressedBackdrop) closePopup();
      pressedBackdrop = false;
    });
    overlay.addEventListener("touchmove", function (e) {
      // Keep native video controls usable for touch dragging.
      if (e.target !== video) e.preventDefault();
    }, { passive: false });

    closeButton.addEventListener("click", closePopup);

    playButton.addEventListener("click", function () {
      fallback.hidden = true;
      video.focus({ preventScroll: true });
      play();
    });

    soundButton.addEventListener("click", function () {
      video.muted = false;
      if (video.volume === 0) video.volume = 1;
      if (video.ended) video.currentTime = 0;
      if (video.paused || video.ended) play();
      updateSound();
    });

    video.addEventListener("volumechange", updateSound);
    video.addEventListener("playing", function () {
      if (!closed) fallback.hidden = true;
    });
    video.addEventListener("ended", remember);
    video.addEventListener("error", showFallback);

    var posterCheck = new Image();
    posterCheck.onerror = function () {
      if (!closed) video.poster = "assets/video/poster.jpg";
    };
    posterCheck.src = "assets/video/poster.webp";

    // Nothing is attached to the video until the modal has opened.
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.poster = "assets/video/poster.webp";

    var captions = document.createElement("track");
    captions.kind = "captions";
    captions.srclang = "en";
    captions.label = "English";
    captions.default = true;
    captions.src = "assets/video/captions.vtt";
    video.appendChild(captions);
    showCaptions();
    captions.addEventListener("load", showCaptions);

    // Enable default captions once metadata is available without overriding a
    // later choice by the visitor.
    video.addEventListener("loadedmetadata", function () {
      showCaptions();
    }, { once: true });

    video.preload = reducedMotion ? "metadata" : "auto";
    video.src = smallScreen
      ? "assets/video/forward-futures-vision-720p.mp4"
      : "assets/video/forward-futures-vision-1080p.mp4";

    video.load();

    // Some static servers do not support byte ranges. If a second player using
    // the same cached video stalls before loading, retry with a separate URL.
    loadRetryTimer = window.setTimeout(function () {
      if (closed || video.readyState !== 0) return;
      var resume = !video.paused;
      video.src = video.getAttribute("src") + "?popup=1";
      video.load();
      if (resume) play();
    }, 1200);

    if (reducedMotion) {
      showFallback();
    } else {
      play();
    }
  }

  window.setTimeout(openPopup, 1000);
})();
