/* =========================================================
   EPTECH website V1.3 — Ways to Work With Us
   The five audiences rotate every 7 s: the photo, its name and
   the panel change together, and the active tab fills a progress
   line. Choosing a tab stops the rotation. It holds
   while the visitor hovers over or tabs into the photo and panel,
   stops when they touch it, and waits while off screen or in a
   background tab. With reduced motion it never rotates by itself.
   ========================================================= */
(function () {
  'use strict';

  var root = document.querySelector('[data-ways]');
  if (!root) return;

  var DUR = 7000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = root.querySelectorAll('.ways-tab'), imgs = root.querySelectorAll('.ways-photos img'),
      names = root.querySelectorAll('.ways-names span'), items = root.querySelectorAll('.ways-item'),
      strip = root.querySelector('.ways-tabs'), stage = root.querySelector('.ways-stage');
  var n = tabs.length, idx = 0, elapsed = 0, last = 0, stopped = reduce, holding = false, visible = false;

  function go(i, user) {
    i = (i + n) % n;
    if (user) stopped = true;
    if (i !== idx) {
      var prev = idx; idx = i; elapsed = 0;
      imgs.forEach(function (im, k) { im.classList.toggle('is-in', k === i); });
      names.forEach(function (w, k) { w.classList.toggle('is-in', k === i); w.classList.toggle('is-out', k === prev); });
      items.forEach(function (it, k) { it.classList.toggle('is-in', k === i); it.inert = k !== i; });
    }
    tabs.forEach(function (t, k) {
      t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1;
      t.style.setProperty('--p', 0); t.classList.toggle('is-held', k === i && stopped);
    });
    /* keep the active tab in view inside the sideways strip on phones (the page itself doesn't move) */
    if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tabs[i].offsetLeft - strip.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
  }

  function frame(t) {
    requestAnimationFrame(frame);
    var dt = last ? t - last : 0; last = t;
    if (stopped || holding || !visible || document.hidden) return;
    elapsed += dt;
    tabs[idx].style.setProperty('--p', Math.min(elapsed / DUR, 1));
    if (elapsed >= DUR) go(idx + 1);
  }

  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { go(k, true); });
    t.addEventListener('keydown', function (e) {
      var j = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: n - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault(); go(j, true); tabs[idx].focus();
    });
  });

  stage.addEventListener('mouseenter', function () { holding = true; });
  stage.addEventListener('mouseleave', function () { holding = false; });
  stage.addEventListener('focusin', function () { holding = true; });
  stage.addEventListener('focusout', function () { holding = false; });
  /* touch has no hover: touching the photo or text means the visitor is reading, so stop */
  stage.addEventListener('touchstart', function () { if (!stopped) go(idx, true); }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.35 }).observe(stage);
  } else { visible = true; }

  items.forEach(function (it, k) { it.inert = k !== 0; });
  go(0);
  requestAnimationFrame(frame);
})();
