/* =========================================================
   EPTECH website V4: For Distributors page (UK IDNOs).
   1. Hero pillars and the floating sync card
   2. Chart draws in when it comes into view
   3. Platform architecture: pick a system, links to INFINITY
   4. Challenges: list and card on desktop, accordion on phones
   5. Book a Walkthrough popup (the form is not connected yet;
      main.js section 14 stops it posting)
   ========================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = window.matchMedia('(min-width: 1024px)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function swap(el, cls) {
    if (reduce) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  }

  /* ---------- 1. Hero pillars ----------
     Each pillar shows what it syncs. They move on by themselves every
     5 seconds (the thin bar under the card is the timer), pause while
     the pointer or focus is on them, stop for good once someone picks
     one, and never move with reduced motion. */
  var PILLARS = [
    { tag: 'Commercials → INFINITY', tone: 'coral', text: 'Adoption quote & AVP baseline synced directly into billing.' },
    { tag: 'MARS → INFINITY', tone: 'purple', text: 'MPAN energisation & supplier switch synced automatically.' },
    { tag: 'EMIT → DIP / DTN', tone: 'coral', text: 'MHHS, BSC & REC rules maintained at £0 extra cost.' },
    { tag: 'MARS → DUoS Billing', tone: 'coral', text: 'ASC & LLFC tariff updates applied live: zero leakage.' },
    { tag: 'i-link → Portfolio BI', tone: 'purple', text: 'Real-time site yield tracked against business-case plan.' }
  ];
  var sync = document.querySelector('.idno-sync');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.idno-pillar'));
  if (sync && chips.length) {
    var tagEl = sync.querySelector('.idno-sync-tag');
    var textEl = sync.querySelector('.idno-sync-text');
    var dots = Array.prototype.slice.call(sync.querySelectorAll('.idno-sync-dots i'));
    var bar = sync.querySelector('.idno-sync-progress');
    var visual = document.querySelector('.idno-visual');
    var toggle = document.querySelector('.idno-hero .map-toggle');
    var current = 0, auto = !reduce, held = 0, seen = true;

    var show = function (i, animate) {
      current = i;
      var p = PILLARS[i];
      sync.setAttribute('data-tone', p.tone);
      tagEl.textContent = p.tag;
      textEl.textContent = p.text;
      if (animate) swap(textEl, 'is-swap');
      chips.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
      restartTimer();
    };
    var paused = function () { return held > 0 || !seen || document.hidden || (toggle && toggle.classList.contains('is-paused')); };
    var restartTimer = function () {
      sync.classList.remove('is-timing');
      if (!auto) return;
      void bar.offsetWidth;
      sync.classList.add('is-timing');
      sync.classList.toggle('is-held', paused());
    };
    var refresh = function () { if (auto) sync.classList.toggle('is-held', paused()); };

    bar.addEventListener('animationend', function () { if (auto) show((current + 1) % PILLARS.length, true); });
    chips.forEach(function (c, k) {
      c.addEventListener('click', function () { auto = false; show(k, true); });
    });
    /* pause while the pointer or keyboard focus is on the product view */
    visual.addEventListener('mouseenter', function () { held++; refresh(); });
    visual.addEventListener('mouseleave', function () { held = Math.max(0, held - 1); refresh(); });
    visual.addEventListener('focusin', function () { held++; refresh(); });
    visual.addEventListener('focusout', function () { held = Math.max(0, held - 1); refresh(); });
    document.addEventListener('visibilitychange', refresh);
    if (toggle && 'MutationObserver' in window) new MutationObserver(refresh).observe(toggle, { attributes: true, attributeFilter: ['class'] });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { seen = e[0].isIntersecting; refresh(); }, { threshold: 0.25 }).observe(visual);
    }
    show(0, false);
  }

  /* ---------- 2. Chart draw-in ---------- */
  var chart = document.querySelector('[data-idno-chart]');
  if (chart) {
    if (reduce || !('IntersectionObserver' in window)) chart.classList.add('is-in');
    else {
      var co = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { chart.classList.add('is-in'); co.disconnect(); }
      }, { threshold: 0.5 });
      co.observe(chart);
    }
  }

  /* ---------- 3. Platform architecture ---------- */
  var CAPTIONS = {
    infinity: ['INFINITY (LDSO):', 'Central source of truth uniting Sites, Assets, MPANs, Billing, Revenue Analysis, and Customer Comms in one schema.'],
    atlas: ['ATLAS (AVP):', 'Models project AVP values and tracks the full project lifecycle, passing approved site baselines straight into INFINITY and analytics on realised revenue.'],
    mars: ['MARS (REGS):', 'Cloud MPRS managing MPAN registrations, agent appointments, switching, and meter detail updates, synced live into INFINITY.'],
    servicedesk: ['IDNO Service Desk:', 'Gives operations teams full MPAN, asset, and billing context from INFINITY inside one unified workspace.'],
    emit: ['EMIT:', 'Cloud-native integration engine on Google Cloud orchestrating messages between INFINITY, MARS, UNITY, and GB market gateways (DTN, DIP, CSS).'],
    unity: ['UNITY (UMSO):', 'Manages unmetered asset inventories and charge schedules, syncing directly into INFINITY DUoS billing.'],
    external: ['External Interfaces:', 'Managed connectivity to DIP, DTN, CSS, and ECOES, connecting your IDNO with Suppliers, DAs, and DCs.']
  };
  var grid = document.querySelector('[data-idno-arch]');
  if (grid) {
    var nodes = Array.prototype.slice.call(grid.querySelectorAll('[data-arch]'));
    var core = grid.querySelector('.idno-core');
    var svg = grid.querySelector('.idno-links');
    var capBox = document.querySelector('.idno-caption');
    var capEl = capBox.querySelector('.idno-caption-text');
    var capDot = capBox.querySelector('.idno-dot');
    /* phones and tablets: the caption sits right under the chosen card, so it is in view;
       desktop: under the whole diagram */
    var placeCaption = function () {
      if (desktop.matches) { if (capBox.previousElementSibling !== grid) grid.parentNode.insertBefore(capBox, grid.nextSibling); return; }
      var n = grid.querySelector('[data-arch="' + active + '"]');
      if (n && n.nextElementSibling !== capBox) n.parentNode.insertBefore(capBox, n.nextSibling);
    };
    var active = 'infinity';
    var NS = 'http://www.w3.org/2000/svg';
    var links = [];

    /* draw a curve from each system to INFINITY's nearest side (desktop only) */
    var draw = function () {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      links = [];
      if (!desktop.matches) return;
      var g = grid.getBoundingClientRect(), c = core.getBoundingClientRect();
      var sides = { left: [], right: [] };
      nodes.forEach(function (n) {
        if (n === core) return;
        var r = n.getBoundingClientRect();
        (r.right <= c.left ? sides.left : sides.right).push({ n: n, r: r });
      });
      ['left', 'right'].forEach(function (side) {
        var list = sides[side];
        list.forEach(function (item, i) {
          var r = item.r, isLeft = side === 'left';
          var x1 = (isLeft ? r.right : r.left) - g.left, y1 = r.top + r.height / 2 - g.top;
          var x2 = (isLeft ? c.left : c.right) - g.left;
          var y2 = c.top - g.top + c.height * (0.3 + 0.2 * i);
          var mid = (x1 + x2) / 2;
          var p = document.createElementNS(NS, 'path');
          p.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' C ' + mid + ' ' + y1 + ', ' + mid + ' ' + y2 + ', ' + x2 + ' ' + y2);
          if (isLeft) p.classList.add('is-in');   /* messages flow into INFINITY from the left, out to the right */
          var a = document.createElementNS(NS, 'circle'), b = document.createElementNS(NS, 'circle');
          a.setAttribute('cx', x1); a.setAttribute('cy', y1); a.setAttribute('r', 3);
          b.setAttribute('cx', x2); b.setAttribute('cy', y2); b.setAttribute('r', 3);
          if (!isLeft) { a.classList.add('is-purple'); }
          svg.appendChild(p); svg.appendChild(a); svg.appendChild(b);
          links.push({ key: item.n.getAttribute('data-arch'), els: [p, a, b] });
        });
      });
      paint();
    };
    var paint = function () {
      links.forEach(function (l) {
        var on = active === 'infinity' || l.key === active;
        l.els.forEach(function (el) { el.classList.toggle('is-on', on); });
      });
    };
    var select = function (key, announce) {
      if (key === active || !CAPTIONS[key]) return;
      active = key;
      nodes.forEach(function (n) {
        var on = n.getAttribute('data-arch') === key;
        n.classList.toggle('is-active', on);
        n.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var c = CAPTIONS[key];
      capEl.innerHTML = '';
      var s = document.createElement('strong'); s.textContent = c[0];
      capEl.appendChild(s); capEl.appendChild(document.createTextNode(' ' + c[1]));
      var right = ['emit', 'unity', 'external'].indexOf(key) > -1;
      capDot.classList.toggle('is-purple', right);
      if (announce !== false) swap(capEl, 'is-swap');
      placeCaption();
      paint();
    };
    nodes.forEach(function (n) {
      var key = n.getAttribute('data-arch');
      n.addEventListener('click', function () { select(key); });
      n.addEventListener('mouseenter', function () { if (finePointer.matches && desktop.matches) select(key); });
      n.addEventListener('focus', function () { select(key); });
      if (n === core) n.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(key); }
      });
    });
    var redraw = function () { placeCaption(); window.requestAnimationFrame(draw); };
    if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(grid);
    window.addEventListener('resize', redraw);
    desktop.addEventListener('change', redraw);
    document.addEventListener('eptech:typechange', redraw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    window.addEventListener('load', redraw);
    placeCaption();
    draw();
  }

  /* ---------- 4. Challenges ----------
     Desktop: one is always open, its card on the right.
     Phones and tablets: an accordion; tapping the open one closes it. */
  var ch = document.querySelector('[data-idno-ch]');
  if (ch) {
    var btns = Array.prototype.slice.call(ch.querySelectorAll('.idno-ch-btn'));
    var panels = btns.map(function (b) { return document.getElementById(b.getAttribute('aria-controls')); });
    var open = 0;
    var setOpen = function (i, animate) {
      open = i;
      btns.forEach(function (b, k) {
        var on = k === i;
        b.setAttribute('aria-expanded', on ? 'true' : 'false');
        panels[k].hidden = !on;
      });
      if (animate && i > -1) swap(panels[i].querySelector('.idno-ch-card'), 'is-swap');
    };
    btns.forEach(function (b, k) {
      b.addEventListener('click', function () {
        if (k === open) { if (!desktop.matches) setOpen(-1, false); return; }
        setOpen(k, true);
      });
      b.addEventListener('keydown', function (e) {
        var to = null;
        if (e.key === 'ArrowDown') to = (k + 1) % btns.length;
        else if (e.key === 'ArrowUp') to = (k - 1 + btns.length) % btns.length;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = btns.length - 1;
        if (to === null) return;
        e.preventDefault();
        btns[to].focus();
        if (desktop.matches) setOpen(to, true);
      });
    });
    /* on desktop something must be open */
    desktop.addEventListener('change', function (e) { if (e.matches && open < 0) setOpen(0, false); });
    setOpen(0, false);
  }

  /* ---------- 5. Book a Walkthrough popup ---------- */
  var dlg = document.getElementById('walkthrough');
  if (dlg) {
    var form = dlg.querySelector('form');
    var note = dlg.querySelector('#wf-note');
    var status = dlg.querySelector('.ct-status');
    var opener = null;
    var close = function () {
      if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    };
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('idno-locked');
      if (opener) opener.focus();
    });
    document.querySelectorAll('[data-walkthrough]').forEach(function (b) {
      b.addEventListener('click', function () {
        opener = b;
        status.textContent = '';
        if (b.dataset.note && !note.value) note.value = b.dataset.note;
        document.documentElement.classList.add('idno-locked');
        if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
        dlg.querySelector('#wf-name').focus();
      });
    });
    dlg.querySelector('[data-close]').addEventListener('click', close);
    /* a click on the dimmed backdrop closes it */
    dlg.addEventListener('click', function (e) {
      if (e.target !== dlg) return;
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    });
    if (!form.hasAttribute('data-placeholder-form')) form.addEventListener('submit', function (e) { e.preventDefault(); });
  }
})();
