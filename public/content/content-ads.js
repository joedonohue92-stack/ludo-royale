/*
 * Ask AdSense to fill each display unit on a guide or information page, and
 * hide the box when no advert fills it. The AdSense script itself is added by
 * the server only when ADSENSE_CLIENT_ID is set. CSP-safe: no inline script.
 */
(function () {
  'use strict';

  function init() {
    var units = document.querySelectorAll('ins.adsbygoogle');
    if (!units.length) return;
    var queue = (window.adsbygoogle = window.adsbygoogle || []);

    units.forEach(function (unit) {
      var box = unit.closest ? unit.closest('.ad-box') : null;
      var settled = false;
      var hide = function () {
        if (settled) return;
        settled = true;
        if (box) box.hidden = true;
      };
      var read = function () {
        var status = unit.getAttribute('data-ad-status');
        if (status === 'filled') {
          settled = true;
        } else if (status === 'unfilled') {
          hide();
        }
      };
      try {
        if (window.MutationObserver) {
          var observer = new MutationObserver(read);
          observer.observe(unit, { attributes: true, attributeFilter: ['data-ad-status'] });
        }
        queue.push({});
        read();
        window.setTimeout(function () {
          if (unit.getAttribute('data-ad-status') !== 'filled') hide();
        }, 8000);
      } catch (error) {
        hide();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
