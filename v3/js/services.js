/* =========================================================
   EPTECH website V1.3 — Our Services illustrations
   Market Entry: the route to market fills step by step.
   IDNO Software: messages travel through EPTECH to the
   central systems (SVG animation).
   Supplier Software: operations move from queued to in
   progress to complete.
   Consultancy: the two circles merge into a Venn.
   With a mouse they play only while the card is hovered or has
   keyboard focus, and rest otherwise (the Venn replays each time).
   Touch screens can't hover, so there they play when scrolled into
   view and pause off screen. With reduced motion they show a
   still state and never move.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function initRoute(el) {
    var lis = el.querySelectorAll('.route-steps li'), fill = el.querySelector('.route-fill'), checks = el.querySelector('.route-checks');
    var n = lis.length, k = 0, timer = 0;
    function show() {
      lis.forEach(function (li, i) { li.classList.toggle('is-done', i < k); li.classList.toggle('is-current', i === k); });
      fill.style.width = (Math.min(k, n - 1) / (n - 1) * 100) + '%';
      checks.classList.toggle('is-on', k >= n);
    }
    /* k runs 0 … n (all done), holds one extra beat, then starts again */
    function tick() { k = k > n ? 0 : k + 1; show(); }
    /* every run starts again from step 1, then moves on one step at a time */
    el._play = function () { if (!timer && !reduce) { k = 0; show(); timer = setInterval(tick, 1200); } };
    el._pause = function () { clearInterval(timer); timer = 0; };
    k = reduce ? n : 0; show();
  }

  function initOps(el) {
    var rows = el.querySelectorAll('.ops-row'), n = rows.length, k = 0, timer = 0, STEP = 2200;
    el.style.setProperty('--step', STEP + 'ms');
    function show() {
      rows.forEach(function (r, i) {
        var done = i < k, active = i === k;
        r.classList.toggle('is-done', done);
        r.classList.remove('is-active');
        if (active) { void r.offsetWidth; r.classList.add('is-active'); }   /* restart the progress bar */
        r.querySelector('.ops-pill').textContent = done ? 'Complete' : active ? 'In progress' : 'Queued';
      });
    }
    function tick() { k = k > n ? 0 : k + 1; show(); }
    var first = 0;
    el._play = function () { if (!timer && !reduce) { first = setTimeout(tick, 350); timer = setInterval(tick, STEP); } };
    el._pause = function () { clearTimeout(first); clearInterval(timer); timer = 0; };
    k = reduce ? 2 : 0; show();
  }

  function initHub(el) {
    var svg = el.querySelector('svg');
    el._play = function () { if (!reduce && svg.unpauseAnimations) svg.unpauseAnimations(); };
    el._pause = function () { if (svg.pauseAnimations) svg.pauseAnimations(); };
    el._pause();
  }

  /* The Venn rests merged; playing restarts its one-shot CSS animation (once only on touch screens) */
  function initMerge(el) {
    var m = el.querySelector('.merge');
    el._play = function () {
      if (reduce || (!canHover && el._done)) return;
      el._done = true;
      m.classList.remove('is-playing'); void m.offsetWidth; m.classList.add('is-playing');
    };
  }

  function watch(el) {
    if (canHover) {
      var card = el.closest('article') || el.parentElement;
      var on = function () { el.classList.remove('is-paused'); if (el._play) el._play(); };
      var off = function () { el.classList.add('is-paused'); if (el._pause) el._pause(); };
      el.classList.add('is-paused');
      card.addEventListener('mouseenter', on);
      card.addEventListener('mouseleave', off);
      card.addEventListener('focusin', on);
      card.addEventListener('focusout', function (e) { if (!card.contains(e.relatedTarget)) off(); });
      return;
    }
    if (!('IntersectionObserver' in window)) { if (el._play) el._play(); return; }
    new IntersectionObserver(function (entries) {
      var on = entries[0].isIntersecting;
      el.classList.toggle('is-paused', !on);
      if (on && el._play) el._play();
      if (!on && el._pause) el._pause();
    }).observe(el);
  }
  function pauseAll() { document.querySelectorAll('.services .viz').forEach(function (el) { if (el._pause) el._pause(); }); }

  document.querySelectorAll('.services [data-route]').forEach(initRoute);
  document.querySelectorAll('.services [data-ops]').forEach(initOps);
  document.querySelectorAll('.services [data-hub]').forEach(initHub);
  document.querySelectorAll('.services .viz-merge').forEach(initMerge);
  document.querySelectorAll('.services .viz').forEach(watch);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseAll();
    else document.querySelectorAll('.services .viz:not(.is-paused)').forEach(function (el) { if (el._play) el._play(); });
  });
})();
