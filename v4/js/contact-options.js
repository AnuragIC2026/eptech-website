/* =========================================================
   EPTECH website V4: "Start with a conversation" options.
   Each option plays its small build once, when it comes into view:
   the map lines draw in (option 1), the steps fill in (option 2),
   the tiles rise (option 3). With reduced motion everything is
   shown at once.
   ========================================================= */
(function () {
  'use strict';
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-co-anim]'));
  if (!els.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.3 });
  els.forEach(function (el) { io.observe(el); });
})();
