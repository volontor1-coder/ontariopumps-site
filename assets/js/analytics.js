/* Google Analytics 4 conversion events */
(function () {
  'use strict';
  var measurementId='G-8Y2RH4HX7J';
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') {
        params = params || {};
        params.send_to = measurementId;
        params.transport_type = 'beacon';
        window.gtag('event', name, params);
      }
    } catch (err) {
      /* Analytics must never interfere with calls or forms. */
    }
  }

  function onCall(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var path = e.composedPath ? e.composedPath() : [];
    var target = e.target;
    if (!path.length) {
      while (target) { path.push(target); target = target.parentNode; }
    }
    for (var i = 0; i < path.length; i++) {
      var el = path[i];
      if (el && el.nodeType === 1 && (el.tagName.toLowerCase() === 'a' || el.tagName.toLowerCase() === 'area')) {
        var href = el.getAttribute('href') || el.getAttribute('xlink:href') || '';
        if (/^\s*tel:/i.test(href)) {
          track('call_click', {link_url: href.trim()});
        }
        return;
      }
    }
  }
  document.addEventListener('click', onCall, true);
  document.addEventListener('auxclick', onCall, true);

  document.addEventListener('ontariopumps:lead-success', function () {
    track('generate_lead', {form_name: 'contact_form'});
  });
})();
