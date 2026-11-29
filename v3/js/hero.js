/* =========================================================
   EPTECH website V1.3 — hero
   Moving dot field behind the headline (canvas).
   Plain JavaScript, no libraries. Nothing moves when the
   visitor asks for reduced motion, until they press play.
   It stops when the hero is off screen or the tab is hidden.
   The map's pause / play button (gb-map.js draws its state)
   pauses the dots too.
   ========================================================= */
(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  if (!hero) return;
  var canvas = hero.querySelector('.hero-dots');
  var toggle = hero.querySelector('.map-toggle');
  var flow = hero.querySelector('.ilf');                /* Industry Landscape: the lines' travelling pulses */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var playing = !reduce.matches;
  var inView = true;

  /* ---------- 1. Dot field ----------
     An 8px grid covers the hero, split into narrow 64px bands.
     In each band a short patch of dots slides up or down;
     neighbouring bands move in opposite directions at different
     speeds, so the patches sit at staggered heights. Dots grow
     towards the middle of a patch and vanish at its ends, so
     most of the background stays empty. */
  var CELL = 8;
  var BAND = 64;
  var BANDS = [                       /* [speed, phase] */
    [0.30, 0.00], [0.42, 0.41], [0.34, 0.18], [0.46, 0.66], [0.28, 0.50],
    [0.39, 0.27], [0.36, 0.74], [0.44, 0.12], [0.32, 0.58]
  ];
  var WAVE = 1100;                    /* px between patches in a band */
  var SHARP = 14;                     /* higher = shorter patches (about 280px here) */
  var DOT_MAX = 0.45;                 /* largest dot, as a share of the 8px cell */
  var DOT_RGB = '44, 40, 38';         /* charcoal, kept faint */
  var DOT_ALPHA = 0.16;               /* at full strength; faded further behind the text */
  var TIME_SCALE = 0.28;              /* patches travel roughly 85-140px a second */

  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var canRound = typeof Path2D !== 'undefined' && 'roundRect' in Path2D.prototype;
  var W = 0, H = 0, dpr = 1, t = 0;
  var raf = 0, last = 0;

  function swell(band, y) {
    var b = BANDS[band];
    var dir = band % 2 ? -1 : 1;
    var p = y / WAVE - (t * b[0] + 0.08 * Math.sin(t * 0.4 + band)) * dir + b[1];
    p -= Math.floor(p);
    return Math.pow(Math.sin(p * Math.PI), SHARP);
  }

  function addDot(path, x, y, size, round) {
    if (canRound) { path.roundRect(x, y, size, size, size / 2 * round); return; }
    if (round > 0.5) { path.moveTo(x + size, y + size / 2); path.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); }
    else path.rect(x, y, size, size);
  }

  /* Dots run down both sides and fade out behind the centred text */
  function columnAlpha(x) {
    var edge = Math.abs(x / W - 0.5);                  /* 0 in the middle, 0.5 at either edge */
    var f = Math.min(1, Math.max(0, (edge - 0.16) / 0.22));
    var a = DOT_ALPHA * (0.08 + 0.92 * f * f * (3 - 2 * f));
    return W < 1024 ? a * 0.6 : a;
  }

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }

  function draw() {
    if (!ctx || !W || !H) return;
    var cols = Math.max(1, Math.round(W / CELL)), rows = Math.max(1, Math.round(H / CELL));
    var cw = W / cols, ch = H / rows, d = Math.min(cw, ch);
    var paths = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgb(' + DOT_RGB + ')';
    for (var c = 0; c < cols; c++) {
      var band = Math.floor(c * cw / BAND) % BANDS.length;
      var path = paths[band];
      if (!path) {
        /* every column in a band looks the same, so build one column and reuse it */
        path = paths[band] = new Path2D();
        for (var r = 0; r < rows; r++) {
          var v = swell(band, r * ch);
          var size = d * DOT_MAX * v;
          if (size < 1) continue;           /* outside a patch: leave it empty */
          addDot(path, (cw - size) / 2, r * ch + (ch - size) / 2, size, v);
        }
      }
      ctx.globalAlpha = columnAlpha(c * cw);
      ctx.setTransform(dpr, 0, 0, dpr, c * cw * dpr, 0);
      ctx.fill(path);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (last && now - last < 33) return;          /* about 30 frames a second is plenty */
    t += (last ? Math.min(0.1, (now - last) / 1000) : 0) * TIME_SCALE;
    last = now;
    draw();
  }

  /* ---------- Start, stop and the shared button ---------- */
  function run() {
    var go = playing && inView && !document.hidden;
    if (flow) flow.classList.toggle('is-running', go);
    if (flow || !document.getElementById('hero-map')) {   /* the homepage map's own script runs this button there */
      toggle && toggle.classList.toggle('is-paused', !playing);
      toggle && toggle.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    }
    if (go && !raf && ctx) { last = 0; raf = requestAnimationFrame(frame); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  if (toggle) toggle.addEventListener('click', function () { playing = !playing; run(); });
  document.addEventListener('visibilitychange', run);

  if (ctx) {
    resize(); draw();
    if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); draw(); }).observe(canvas);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; run(); }).observe(hero);
  }
  run();
})();
