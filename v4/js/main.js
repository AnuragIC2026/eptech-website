/* =========================================================
   EPTECH website V1.3 — interactions
   Plain JavaScript, no libraries.
   1. Header shadow on scroll
   2. Desktop dropdowns (hover, focus, click, Escape)
   3. Mobile menu
   4. "Explore Our Solutions" opens the Solutions menu
   5. Ways to Work With Us tabs
   6. Colour zones (page colour follows the section in view)
   7. Enter and exit animations
   8. Hero map scroll-out
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var desktopQuery = window.matchMedia('(min-width: 1024px)');
  var reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motionOK = function () { return root.classList.contains('motion-ok'); };

  /* ---------- 1. Header shadow ---------- */
  var header = document.getElementById('site-header');
  function onScrollHeader() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- 2. Desktop dropdowns ---------- */
  var dropdownItems = Array.prototype.slice.call(document.querySelectorAll('.has-dropdown'));
  var closeTimers = new WeakMap();

  function setOpen(item, open) {
    item.classList.toggle('is-open', open);
    var toggle = item.querySelector('.dd-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeAll(except) { dropdownItems.forEach(function (it) { if (it !== except) setOpen(it, false); }); }

  dropdownItems.forEach(function (item) {
    var toggle = item.querySelector('.dd-toggle');

    item.addEventListener('mouseenter', function () {
      if (!desktopQuery.matches) return;
      item.dataset.hover = '1';
      delete item.dataset.suppress;
      clearTimeout(closeTimers.get(item));
      closeAll(item);
      setOpen(item, true);
    });
    item.addEventListener('mouseleave', function () {
      if (!desktopQuery.matches) return;
      delete item.dataset.hover;
      closeTimers.set(item, setTimeout(function () { setOpen(item, false); }, 140));
    });
    item.addEventListener('focusin', function () {
      if (item.dataset.suppress) return;
      closeAll(item);
      setOpen(item, true);
    });
    item.addEventListener('focusout', function (e) {
      if (!item.contains(e.relatedTarget)) { setOpen(item, false); delete item.dataset.suppress; }
    });
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      delete item.dataset.suppress;
      /* hovering already opened it, so a click while the pointer is over it keeps it open */
      if (item.dataset.hover && item.classList.contains('is-open')) return;
      setOpen(item, !item.classList.contains('is-open'));
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown') && !e.target.closest('[data-open-solutions]')) closeAll();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openItem = document.querySelector('.has-dropdown.is-open');
    if (openItem) {
      /* stay closed while focus remains inside this menu item */
      openItem.dataset.suppress = '1';
      setOpen(openItem, false);
      var t = openItem.querySelector('.dd-toggle');
      if (t && openItem.contains(document.activeElement)) t.focus();
    }
    if (menuToggle.getAttribute('aria-expanded') === 'true') { setMenu(false); menuToggle.focus(); }
  });

  /* ---------- 3. Mobile menu ---------- */
  var menuToggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    mobileMenu.hidden = !open;
    body.style.overflow = open ? 'hidden' : '';
  }
  menuToggle.addEventListener('click', function () {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  mobileMenu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && !a.hasAttribute('data-later')) setMenu(false); });
  desktopQuery.addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------- 4. Explore Our Solutions ---------- */
  document.querySelectorAll('[data-open-solutions]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (desktopQuery.matches) {
        var item = document.querySelector('[data-dropdown="solutions"]');
        closeAll(item);
        setOpen(item, true);
        var first = item.querySelector('.dropdown a');
        window.scrollTo({ top: 0, behavior: reducedQuery.matches ? 'auto' : 'smooth' });
        if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, reducedQuery.matches ? 0 : 350);
      } else {
        setMenu(true);
        var group = document.getElementById('m-solutions');
        var link = group && group.querySelector('a');
        if (link) link.focus();
      }
    });
  });

  /* ---------- 5. Tabs ---------- */
  var tablist = document.querySelector('.tabs[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (!panel) return;
        panel.classList.toggle('is-active', selected);
        panel.toggleAttribute('inert', !selected);
      });
      if (focus) tab.focus();
      /* keep the selected tab visible when the row scrolls sideways */
      var rowBox = tablist.getBoundingClientRect(), tabBox = tab.getBoundingClientRect();
      if (tabBox.left < rowBox.left || tabBox.right > rowBox.right) {
        tablist.scrollTo({ left: tablist.scrollLeft + (tabBox.left - rowBox.left) - 20, behavior: reducedQuery.matches ? 'auto' : 'smooth' });
      }
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
    tabs.forEach(function (t) {
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel && t.getAttribute('aria-selected') !== 'true') panel.setAttribute('inert', '');
    });
  }

  /* ---------- 6. Colour zones ---------- */
  var zoneSections = Array.prototype.slice.call(document.querySelectorAll('main [data-zone]'));
  function setZone(zone) {
    if (zone && body.dataset.zone !== zone) body.dataset.zone = zone;
  }
  if ('IntersectionObserver' in window && zoneSections.length) {
    var zoneObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) setZone(entry.target.dataset.zone); });
    }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
    zoneSections.forEach(function (s) { zoneObserver.observe(s); });
    /* at the very bottom the last section owns the page colour */
    window.addEventListener('scroll', function () {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setZone(zoneSections[zoneSections.length - 1].dataset.zone);
      }
    }, { passive: true });
  }

  /* ---------- 7. Enter and exit animations ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  /* Split headings into lines that slide up from behind a mask */
  function splitLines(el) {
    if (!el.dataset.text) el.dataset.text = el.textContent.trim();
    var words = el.dataset.text.split(/\s+/);
    el.innerHTML = '';
    var probe = words.map(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w + (i < words.length - 1 ? ' ' : '');
      el.appendChild(s);
      return s;
    });
    var lines = [], top = null;
    probe.forEach(function (s) {
      var t = s.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(s.textContent);
    });
    el.innerHTML = '';
    lines.forEach(function (line, i) {
      var ln = document.createElement('span');
      ln.className = 'ln';
      var inner = document.createElement('span');
      inner.style.setProperty('--li', i);
      inner.textContent = line.join('');
      ln.appendChild(inner);
      el.appendChild(ln);
    });
  }
  var lineEls = revealEls.filter(function (el) { return el.dataset.reveal === 'lines'; });
  lineEls.forEach(splitLines);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lineEls.forEach(splitLines); });
  var resizeTimer = null, lastWidth = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { lineEls.forEach(splitLines); }, 150);
  });
  /* the font and spacing review panel (js/review.js) changes the type: split again */
  document.addEventListener('eptech:typechange', function () { lineEls.forEach(splitLines); });

  revealEls.forEach(function (el) {
    if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay);
    if (el.dataset.reveal === 'stagger') {
      var kids = Array.prototype.slice.call(el.children);
      kids.forEach(function (k, i) { k.style.setProperty('--i', Math.min(i, 6)); });
    }
  });

  function markIn(el) {
    el.classList.remove('is-out');
    el.classList.add('is-in');
    if (el.dataset.reveal === 'stagger' && !el.classList.contains('is-settled')) {
      setTimeout(function () { el.classList.add('is-settled'); }, 600 + el.children.length * 80 + 100);
    }
  }

  if (!('IntersectionObserver' in window)) {
    root.classList.remove('motion-ok');
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        var rb = entry.rootBounds;
        var box = entry.boundingClientRect;
        var leavingTop = rb && box.top < rb.top;
        var canExit = el.hasAttribute('data-exit');
        var isIn = el.classList.contains('is-in');

        if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
          /* coming back from the top: wait until half of it is visible again */
          if (el.classList.contains('is-out') && entry.intersectionRatio < 0.5) return;
          markIn(el);
          if (!canExit) revealObserver.unobserve(el);
        } else if (canExit && isIn && leavingTop && entry.intersectionRatio < 0.5) {
          el.classList.remove('is-in');
          el.classList.add('is-out');
        }
      });
    }, { threshold: [0, 0.15, 0.5, 1] });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 8. Hero map scroll-out ---------- */
  var heroMap = document.getElementById('hero-map');
  if (heroMap) {
    var ticking = false;
    var applyScrub = function () {
      ticking = false;
      if (!motionOK()) { heroMap.style.transform = ''; heroMap.style.opacity = ''; return; }
      var box = heroMap.getBoundingClientRect();
      var start = window.innerHeight * 0.25;          /* begins once the map's top passes a quarter of the screen */
      var p = Math.min(1, Math.max(0, (start - box.top) / (box.height * 0.9)));
      heroMap.style.transform = 'translate3d(0,' + (-24 * p).toFixed(1) + 'px,0) scale(' + (1 - 0.06 * p).toFixed(4) + ')';
      heroMap.style.opacity = (1 - 0.65 * p).toFixed(3);
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(applyScrub); } }, { passive: true });
    applyScrub();
  }

  /* ---------- 9. Insight cards: line up the panels ----------
     Each title area is as tall as the longest title, so all the panels start at the same height.
     Titles wrap differently at every width, so it is measured again on resize and after fonts load */
  var insightTitles = document.querySelectorAll('.insight-title');
  if (insightTitles.length && 'ResizeObserver' in window) {
    var evenTitles = function () {
      var lines = 0, lh = parseFloat(getComputedStyle(insightTitles[0]).lineHeight);
      insightTitles.forEach(function (t) {
        var r = document.createRange(); r.selectNodeContents(t);
        lines = Math.max(lines, Math.round(r.getBoundingClientRect().height / lh));   /* whole lines: the text is a little shorter than its line boxes */
      });
      insightTitles[0].closest('.insights-grid').style.setProperty('--insight-title-h', (lines * lh) + 'px');
    };
    new ResizeObserver(evenTitles).observe(insightTitles[0].closest('.insights-grid'));
    document.addEventListener('eptech:typechange', evenTitles);
    if (document.fonts) document.fonts.ready.then(evenTitles);
  }

  /* ---------- 10. Count-up numbers ----------
     [data-count] counts from 0 to its value once, when it comes into view.
     The real number is in the HTML (and in screen-reader text), so without motion it simply shows */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && motionOK() && 'IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countObserver.unobserve(entry.target);
        var el = entry.target, to = +el.dataset.count, start = performance.now();
        var step = function (now) {
          var p = Math.min(1, (now - start) / 1400);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));   /* eases out as it lands */
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; countObserver.observe(el); });
  }

  /* ---------- 11. Looping drawings ----------
     [data-loop] gets is-playing only while it is on screen; stays still with reduced motion */
  var loops = document.querySelectorAll('[data-loop]');
  if (loops.length && motionOK() && 'IntersectionObserver' in window) {
    var loopObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { entry.target.classList.toggle('is-playing', entry.isIntersecting); });
    });
    loops.forEach(function (el) { loopObserver.observe(el); });
  }

  /* ---------- 12. Photo that stays still while its card scrolls ----------
     [data-fixed-photo] becomes position: fixed and its card clips it (CSS), so the browser keeps it
     still while scrolling: no scroll handler, so no lag. With reduced motion the photo simply fills the card */
  var fixedPhoto = document.querySelector('[data-fixed-photo]');
  if (fixedPhoto && motionOK()) fixedPhoto.classList.add('is-fixed');

  /* ---------- 13. Insights carousel ----------
     Moves on one card every 2.5 s and loops without end: a copy of the cards (hidden from screen
     readers and the keyboard) follows the originals, and when the copy's first card reaches the
     start the track jumps back to the same spot on the originals, so the join never shows.
     It holds while hovered, focused or touched, and waits off screen or in a background tab.
     With reduced motion it never moves by itself. The arrow buttons step one card either way */
  var insTrack = document.getElementById('insights-track'), insNav = document.querySelector('.insights-nav');
  if (insTrack && insNav) {
    var INS_STEP_MS = 2500;
    var insBtns = insNav.querySelectorAll('.insights-btn');
    var insCards = Array.prototype.slice.call(insTrack.children);
    insCards.forEach(function (c) {
      var k = c.cloneNode(true);
      k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1; k.inert = true;
      k.removeAttribute('aria-labelledby');
      k.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });
      k.classList.add('is-clone');
      insTrack.appendChild(k);
    });
    var insStep = function () { return insTrack.children[1].offsetLeft - insTrack.children[0].offsetLeft; };
    var insLoop = function () { return insStep() * insCards.length; };   /* where the copy starts */
    var insJump = function (x) { insTrack.style.scrollBehavior = 'auto'; insTrack.scrollLeft = x; insTrack.style.scrollBehavior = ''; };
    var insGo = function (dir) {
      var loop = insLoop();
      if (dir > 0 && insTrack.scrollLeft >= loop - 2) insJump(insTrack.scrollLeft - loop);
      if (dir < 0 && insTrack.scrollLeft < 2) insJump(loop);
      insTrack.scrollBy({ left: insStep() * dir, behavior: motionOK() ? 'smooth' : 'auto' });
    };
    /* once a move lands on the copy, swap to the matching original without anyone noticing */
    var insSettle;
    insTrack.addEventListener('scroll', function () {
      clearTimeout(insSettle);
      insSettle = setTimeout(function () { var loop = insLoop(); if (insTrack.scrollLeft >= loop - 2) insJump(insTrack.scrollLeft - loop); }, 120);
    }, { passive: true });

    var insHold = false, insSeen = false, insTimer = 0;
    var insTick = function () { if (!insHold && insSeen && !document.hidden && motionOK()) insGo(1); };
    var insRestart = function () { clearInterval(insTimer); insTimer = setInterval(insTick, INS_STEP_MS); };
    insBtns.forEach(function (b) {
      b.addEventListener('click', function () { insGo(Number(b.getAttribute('data-dir'))); insRestart(); });
    });
    var insZone = insTrack.closest('.container');
    insTrack.addEventListener('mouseenter', function () { insHold = true; });
    insTrack.addEventListener('mouseleave', function () { insHold = false; insRestart(); });
    insZone.addEventListener('focusin', function () { insHold = true; });
    insZone.addEventListener('focusout', function () { insHold = false; insRestart(); });
    insTrack.addEventListener('touchstart', function () { insHold = true; }, { passive: true });
    insTrack.addEventListener('touchend', function () { insHold = false; insRestart(); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { insSeen = e[0].isIntersecting; }, { threshold: 0.4 }).observe(insTrack);
    } else { insSeen = true; }
    insNav.hidden = false;
    insRestart();
  }

  /* ---------- 14. Contact form placeholder ----------
     The form isn't connected to anything yet (it will use the WordPress site's form handler),
     so after the browser's own checks it stays on the page and says so instead of posting */
  var phForm = document.querySelector('[data-placeholder-form]');
  if (phForm) {
    phForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = phForm.querySelector('.ct-status');
      if (st) st.textContent = '[Placeholder: this form is not connected yet. Submissions will reach EPTECH once the site is live.]';
    });
  }

  window.__eptechReady = true;
})();

/* Menu items whose pages are still to come: they do nothing when clicked or pressed */
document.querySelectorAll('a[data-later]').forEach(function (a) {
  a.addEventListener('click', function (e) { e.preventDefault(); });
  a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') e.preventDefault(); });
});
