(function () {
  var MV = window.MV || {};

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Close language menu when clicking elsewhere
  document.addEventListener('click', function (e) {
    document.querySelectorAll('details.lang-menu[open]').forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute('open'); });
  });

  // Analytics (only if IDs are configured and the visitor accepts)
  var hasTracking = !!(MV.ga4 || MV.pixel);
  var KEY = 'mv_consent';
  function loadTracking() {
    if (MV.ga4) {
      var s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MV.ga4);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', MV.ga4);
    }
    if (MV.pixel) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', MV.pixel);
      window.fbq('track', 'PageView');
    }
  }
  if (hasTracking) {
    var c = null;
    try { c = localStorage.getItem(KEY); } catch (e) {}
    if (c === 'yes') loadTracking();
    else if (c !== 'no' && MV.consent) {
      var box = document.createElement('div');
      box.className = 'consent';
      box.setAttribute('role', 'dialog');
      var p = document.createElement('p'); p.textContent = MV.consent.text;
      var no = document.createElement('button'); no.textContent = MV.consent.decline;
      var ok = document.createElement('button'); ok.className = 'ok'; ok.textContent = MV.consent.accept;
      box.appendChild(p); box.appendChild(no); box.appendChild(ok);
      document.body.appendChild(box);
      ok.onclick = function () { try { localStorage.setItem(KEY, 'yes'); } catch (e) {} box.remove(); loadTracking(); };
      no.onclick = function () { try { localStorage.setItem(KEY, 'no'); } catch (e) {} box.remove(); };
    }
  }

  // Count every WhatsApp click as a lead
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-wa]');
    if (!a) return;
    var proc = a.getAttribute('data-wa');
    if (window.gtag) window.gtag('event', 'generate_lead', { method: 'whatsapp', procedure: proc, page_language: MV.lang });
    if (window.fbq) window.fbq('track', 'Contact', { content_name: proc });
  });
})();
