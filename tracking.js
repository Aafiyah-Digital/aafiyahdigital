(function () {
  var TRACKING = window.AAFIYAH_TRACKING || {};
  var GA4_MEASUREMENT_ID = TRACKING.ga4MeasurementId || "";
  var META_PIXEL_ID = TRACKING.metaPixelId || "";
  var STORAGE_KEY = "aafiyah_utm";
  var CONSENT_KEY = "aafiyah_consent";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  var trackingStarted = false;
  var metaStarted = false;

  function loadScript(src, onload) {
    var script = document.createElement("script");
    script.async = true;
    script.src = src;
    if (onload) script.onload = onload;
    document.head.appendChild(script);
  }

  function captureUtmData() {
    var params = new URLSearchParams(window.location.search);
    var utmData = {};

    UTM_KEYS.forEach(function (key) {
      var value = params.get(key);
      if (value) utmData[key] = value;
    });

    if (Object.keys(utmData).length) {
      utmData.landing_page = window.location.href;
      utmData.referrer = document.referrer || "";
      localStorage.setItem(STORAGE_KEY, JSON.stringify(utmData));
      return utmData;
    }

    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (error) {
      return {};
    }
  }

  function addHiddenInput(form, name, value) {
    var input = form.querySelector('input[name="' + name + '"]');
    if (!input) {
      input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      form.appendChild(input);
    }
    input.value = value;
  }

  function attachUtmFieldsToForms(utmData) {
    var forms = document.querySelectorAll("form");
    forms.forEach(function (form) {
      UTM_KEYS.concat(["landing_page", "referrer"]).forEach(function (key) {
        addHiddenInput(form, key, utmData[key] || "");
      });
    });
  }

  function initGA4() {
    if (!GA4_MEASUREMENT_ID) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_MEASUREMENT_ID), function () {
      window.gtag("js", new Date());
      window.gtag("config", GA4_MEASUREMENT_ID, {
        anonymize_ip: true,
        page_path: window.location.pathname + window.location.search
      });
    });
  }

  function initMetaPixel() {
    if (!META_PIXEL_ID || metaStarted) return;
    metaStarted = true;

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
  }

  function runWhenIdle(callback, timeout) {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(callback, { timeout: timeout || 2000 });
      return;
    }

    window.setTimeout(callback, timeout || 1);
  }

  function startTracking() {
    if (trackingStarted) return;
    trackingStarted = true;

    initGA4();
    runWhenIdle(function () {
      initMetaPixel();
    }, 2500);
  }

  function scheduleTracking() {
    if (!GA4_MEASUREMENT_ID && !META_PIXEL_ID) return;

    var fired = false;
    var interactionEvents = ["pointerdown", "keydown", "touchstart", "scroll"];

    function cleanup() {
      interactionEvents.forEach(function (eventName) {
        window.removeEventListener(eventName, triggerTracking, listenerOptions);
      });
    }

    function triggerTracking() {
      if (fired) return;
      fired = true;
      cleanup();
      startTracking();
    }

    var listenerOptions = { passive: true, once: true };

    interactionEvents.forEach(function (eventName) {
      window.addEventListener(eventName, triggerTracking, listenerOptions);
    });

    window.addEventListener(
      "load",
      function () {
        window.setTimeout(triggerTracking, 3000);
      },
      { once: true }
    );
  }

  function getConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY) || "";
    } catch (error) {
      return "";
    }
  }

  function setConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (error) {
      /* ignore storage errors, e.g. private browsing */
    }
  }

  function removeBanner() {
    var banner = document.getElementById("aafiyah-consent-banner");
    if (banner) banner.parentNode.removeChild(banner);
  }

  function renderConsentBanner() {
    if (!GA4_MEASUREMENT_ID && !META_PIXEL_ID) return;
    if (document.getElementById("aafiyah-consent-banner")) return;
    if (TRACKING.noBanner || (document.body && document.body.classList.contains("abio-body"))) return;

    var banner = document.createElement("div");
    banner.id = "aafiyah-consent-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie preferences");
    banner.style.cssText =
      "position:fixed;left:0;right:0;bottom:0;z-index:60;" +
      "background:rgba(0,0,0,0.96);border-top:1px solid rgba(255,255,255,0.12);" +
      "backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);" +
      "padding:1rem;font-family:inherit;";

    banner.innerHTML =
      '<div style="max-width:64rem;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">' +
      '<p style="color:#fff;opacity:0.85;font-size:0.9rem;line-height:1.5;margin:0;flex:1 1 20rem;">' +
      "We use analytics and Meta Pixel cookies to understand site traffic. " +
      'Read our <a href="/privacy/" style="color:#ff1493;text-decoration:underline;">Privacy Policy</a>.' +
      "</p>" +
      '<div style="display:flex;gap:0.6rem;flex-shrink:0;">' +
      '<button type="button" id="aafiyah-consent-reject" style="background:transparent;border:1px solid rgba(255,255,255,0.3);color:#fff;padding:0.55rem 1.1rem;border-radius:999px;font-size:0.85rem;font-weight:600;cursor:pointer;">Reject</button>' +
      '<button type="button" id="aafiyah-consent-accept" style="background:linear-gradient(135deg,#ff2ea0,#ff1493);border:none;color:#fff;padding:0.55rem 1.1rem;border-radius:999px;font-size:0.85rem;font-weight:600;cursor:pointer;">Accept</button>' +
      "</div></div>";

    document.body.appendChild(banner);

    document.getElementById("aafiyah-consent-accept").addEventListener("click", function () {
      setConsent("granted");
      removeBanner();
      scheduleTracking();
    });

    document.getElementById("aafiyah-consent-reject").addEventListener("click", function () {
      setConsent("denied");
      removeBanner();
    });
  }

  function renderSettingsButton() {
    if (document.getElementById("aafiyah-consent-settings")) return;
    if (TRACKING.noBanner || (document.body && document.body.classList.contains("abio-body"))) return;

    var button = document.createElement("button");
    button.id = "aafiyah-consent-settings";
    button.type = "button";
    button.setAttribute("aria-label", "Cookie settings");
    button.textContent = "Cookie settings";
    button.style.cssText =
      "position:fixed;left:1rem;bottom:1rem;z-index:40;" +
      "background:rgba(0,0,0,0.75);border:1px solid rgba(255,255,255,0.2);color:#fff;" +
      "padding:0.5rem 0.9rem;border-radius:999px;font-size:0.75rem;cursor:pointer;";

    button.addEventListener("click", function () {
      renderConsentBanner();
    });

    document.body.appendChild(button);
  }

  function initConsent() {
    if (!GA4_MEASUREMENT_ID && !META_PIXEL_ID) return;

    renderSettingsButton();

    var consent = getConsent();
    if (consent === "granted") {
      scheduleTracking();
    } else if (consent === "denied") {
      return;
    } else {
      renderConsentBanner();
    }
  }

  var utmData = captureUtmData();
  document.addEventListener("DOMContentLoaded", function () {
    attachUtmFieldsToForms(utmData);
    initConsent();
  });
})();
