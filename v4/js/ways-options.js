/* =========================================================
   EPTECH website V4: Ways to Work With Us, three options for review.
   Nothing here moves on its own: each option changes only when the
   visitor points, clicks, taps, swipes or scrolls.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desk = window.matchMedia('(min-width: 1024px)');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- Option 1: audience index ----------
     Desktop: one audience is always open in the card beside the list; pointing at a
     name or clicking it opens that one. Phones and tablets: an accordion. */
  Array.prototype.forEach.call(document.querySelectorAll('[data-o1]'), function (root) {
    var items = Array.prototype.slice.call(root.querySelectorAll('.o1-item'));

    function set(target) {
      items.forEach(function (it, k) {
        var on = k === target;
        it.classList.toggle('is-open', on);
        it.querySelector('.o1-btn').setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    }
    function openIndex() {
      for (var k = 0; k < items.length; k++) if (items[k].classList.contains('is-open')) return k;
      return -1;
    }

    items.forEach(function (it, i) {
      var btn = it.querySelector('.o1-btn'), t;
      btn.addEventListener('click', function () {
        if (!desk.matches && openIndex() === i) set(-1);   /* tap an open one to close it on phones */
        else set(i);
      });
      btn.addEventListener('mouseenter', function () {
        if (!desk.matches || !canHover.matches) return;
        clearTimeout(t);
        t = setTimeout(function () { set(i); }, 90);
      });
      btn.addEventListener('mouseleave', function () { clearTimeout(t); });
      btn.addEventListener('keydown', function (e) {
        var k = null;
        if (e.key === 'ArrowDown') k = (i + 1) % items.length;
        if (e.key === 'ArrowUp') k = (i - 1 + items.length) % items.length;
        if (k === null) return;
        e.preventDefault();
        items[k].querySelector('.o1-btn').focus();
        if (desk.matches) set(k);
      });
    });
    /* desktop always shows one audience */
    function ensureOne() { if (desk.matches && openIndex() === -1) set(0); }
    if (desk.addEventListener) desk.addEventListener('change', ensureOne);
    ensureOne();
  });

  /* ---------- Option 2: card rail ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-o2]'), function (root) {
    var rail = root.querySelector('.o2-rail');
    var cards = Array.prototype.slice.call(rail.querySelectorAll('.o2-card'));
    var prev = root.querySelector('.o2-arrow[data-dir="-1"]'), next = root.querySelector('.o2-arrow[data-dir="1"]');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.o2-dot'));

    function stepPx() { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : rail.clientWidth; }
    function maxScroll() { return rail.scrollWidth - rail.clientWidth; }
    function current() {
      if (rail.scrollLeft >= maxScroll() - 4) return cards.length - 1;   /* at the end, the last card counts as current */
      return Math.round(rail.scrollLeft / stepPx());
    }
    function update() {
      var i = current();
      prev.disabled = rail.scrollLeft <= 4;
      next.disabled = rail.scrollLeft >= maxScroll() - 4;
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === i);
        if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    }
    function go(i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      rail.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(Math.min(current(), Math.round(rail.scrollLeft / stepPx())) - 1); });
    next.addEventListener('click', function () { go(Math.round(rail.scrollLeft / stepPx()) + 1); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    rail.addEventListener('keydown', function (e) {
      if (e.target !== rail) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(Math.round(rail.scrollLeft / stepPx()) + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(Math.round(rail.scrollLeft / stepPx()) - 1); }
    });
    var raf = 0;
    rail.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Option 3: scroll story ----------
     The step crossing the middle of the screen is the active one; the pinned photo,
     its caption and the progress marks follow it. */
  Array.prototype.forEach.call(document.querySelectorAll('[data-o3]'), function (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll('.o3-step'));
    var imgs = root.querySelectorAll('.o3-visual img'), caps = root.querySelectorAll('.o3-cap'), bars = root.querySelectorAll('.o3-progress span');
    var active = 0;

    function set(i) {
      if (i < 0 || i === active) return;
      active = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      [imgs, caps, bars].forEach(function (list) {
        Array.prototype.forEach.call(list, function (el, k) { el.classList.toggle(list === bars ? 'is-on' : 'is-in', k === i); });
      });
    }
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) set(steps.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  });
})();
