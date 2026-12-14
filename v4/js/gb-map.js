/* =========================================================
   EPTECH website V1.3 — hero map: "Through EPTECH"
   Market messages leave points across a dotted map of Great
   Britain, pass through an EPTECH / EMIT card that counts them,
   and travel on to the industry systems (DIP, DTN, CSS, DCC).
   The codes and programmes (MHHS, Elexon, REC) tick in turn.
   Desktop and tablet: map, card and systems side by side.
   Phones: map and card on top, systems and codes underneath.
   Plain canvas, no libraries. Calm on purpose: a new message
   about every 1.2 seconds, each taking 3 to 5 seconds end to end.
   Pauses when off screen, in a background tab, by the button,
   or when the visitor asks for reduced motion.
   ========================================================= */
(function () {
  'use strict';

  /* 1 = dot. 28 columns x 48 rows, Shetland omitted. */
  var GB_ROWS = ["0000000000000100000000000000", "0000000000001000000000000000", "0000000000000000000000000000", "0000000100111000000000000000", "0011000111111000000000000000", "0110000111110000000000000000", "0010000111100000000000000000", "0100011111100000000000000000", "1001011111011111100000000000", "0011011111111111100000000000", "1000101111111111100000000000", "0001011111111111000000000000", "0000011111111111000000000000", "0000010111111110000000000000", "0000101111111000000000000000", "0000001111111110000000000000", "0000001111101000000000000000", "0000100011111111000000000000", "0000000011111111100000000000", "0000010001111111110000000000", "0000000011111111110000000000", "0000000011111111110000000000", "0000000111110111111000000000", "0000000000001111111000000000", "0000000000001111111110000000", "0000000000001111111110000000", "0000000000000111111111000000", "0000000000000011111111000000", "0000000000000011111111100000", "0000000000000011111111100000", "0000000001000111111111100000", "0000000001111111111111110000", "0000000001111111111111100000", "0000000000111111111111111110", "0000000000111111111111111111", "0000000000111111111111111111", "0000000000111111111111111111", "0000000011111111111111111111", "0000000111111111111111111110", "0000000100111111111111111100", "0000000000001011111111110000", "0000000000000011111111111110", "0000000000111111111111111110", "0000000001111111111111111100", "0000000001111111110000000000", "0000000011110000000000000000", "0000000111110000000000000000", "0000001100000000000000000000"];

  var SYSTEMS = [
    { n: 'DIP', kind: 'DIP · MHHS event' },
    { n: 'DTN', kind: 'DTN · Dataflow' },
    { n: 'CSS', kind: 'CSS · Switch request' },
    { n: 'DCC', kind: 'DCC · Smart meter' }
  ];
  var CODES = ['MHHS', 'Elexon', 'REC'];

  /* Pace (ms). Raise these to slow everything down further. */
  var SPAWN = 1200;          /* gap between new messages */
  var LEG_IN = 2800;         /* map to card, plus up to LEG_JITTER */
  var LEG_OUT = 1800;        /* card to system, plus up to LEG_JITTER / 2 */
  var LEG_JITTER = 800;
  var CODE_EVERY = 4200;     /* a code ticks this often */

  var CORAL = '251, 102, 100';
  var DEEP = '#C73E3C';
  var INK = '#2C2826';
  var MUTED = '#6B625F';
  var LINE = '#E7E1DE';
  var FONT = '"Albert Sans", "Helvetica Neue", Arial, sans-serif';
  var SERIF = '"Crimson Pro", Georgia, serif';
  var SERIF_W = '400', SERIF_K = 1;   /* weight and size factor of the big number */
  /* Follow the font review panel (js/review.js): B is Albert Sans, C is Inter.
     The size factor keeps the number as big to the eye as the Crimson Pro one. */
  function readFonts() {
    var f = document.documentElement.getAttribute('data-font');
    FONT = f === 'c' ? '"Inter", "Helvetica Neue", Arial, sans-serif' : '"Albert Sans", "Helvetica Neue", Arial, sans-serif';
    if (f === 'b') { SERIF = '"Albert Sans", Arial, sans-serif'; SERIF_W = '300'; SERIF_K = 0.84; }
    else if (f === 'c') { SERIF = '"Inter", Arial, sans-serif'; SERIF_W = '300'; SERIF_K = 0.77; }
    else { SERIF = '"Crimson Pro", Georgia, serif'; SERIF_W = '400'; SERIF_K = 1; }
  }
  readFonts();
  document.addEventListener('eptech:typechange', readFonts);

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function decay(v, dt, ms) { return Math.max(0, v - dt / ms); }
  function curve(a, b, lift) {
    var mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - lift;
    return function (u) {
      var v = 1 - u;
      return [v * v * a[0] + 2 * v * u * mx + u * u * b[0], v * v * a[1] + 2 * v * u * my + u * u * b[1]];
    };
  }

  function initHeroMap(fig) {
    var canvas = fig.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var toggle = fig.querySelector('.map-toggle');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    var dots = [];
    GB_ROWS.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) if (row[c] === '1') dots.push({ c: c, r: r, heat: 0, base: 0.16 + Math.random() * 0.08 });
    });
    var cols = GB_ROWS[0].length, rows = GB_ROWS.length;
    var sys = SYSTEMS.map(function (s) { return { n: s.n, kind: s.kind, sub: s.kind.split(' · ')[1], glow: 0, tick: 0, w: 56, h: 28 }; });
    var cds = CODES.map(function (n) { return { n: n, on: 0, w: 70 }; });

    var W = 0, H = 0, S = {}, cell = 0, ox = 0, oy = 0, rad = 1.5;
    var packets = [], count = 1204, latest = 'DTN · Dataflow', flash = 0;
    var raf = 0, last = 0, lastSpawn = 0, lastCode = 0;
    var userPaused = reduce.matches;   /* never autoplay with reduced motion */
    var visible = false;

    /* ---------- Layout ---------- */
    function fitMap(x, y, w, h) {
      cell = Math.min(h / rows, w / cols);
      ox = x + (w - cell * cols) / 2; oy = y + (h - cell * rows) / 2;
      rad = Math.max(1.1, cell * 0.3);
    }
    function layout() {
      W = fig.clientWidth; H = fig.clientHeight;
      if (!W || !H) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S.compact = W < 640;
      if (S.compact) {
        S.k = 0.82; S.fs = 11;
        fitMap(0, H * 0.02, W * 0.44, H * 0.6);
        S.cw = Math.min(210, W * 0.52); S.ch = 124;
        S.cx = W - S.cw; S.cy = H * 0.12;
        sys.forEach(function (s, i) { s.x = W * (0.125 + i * 0.25); s.y = H * 0.8; });
        cds.forEach(function (c, i) { c.x = W * (0.2 + i * 0.3); c.y = H * 0.945; });
        S.sysLabel = [W / 2, H * 0.695];
        S.panel = { x: 0, y: H * 0.655, w: W, h: H * 0.235 };
      } else {
        S.k = 1; S.fs = 13;
        fitMap(W * 0.04, H * 0.06, W * 0.26, H * 0.88);
        S.cw = Math.min(270, W * 0.3); S.ch = 150;
        S.cx = W * 0.52 - S.cw / 2; S.cy = H * 0.4 - S.ch / 2;
        sys.forEach(function (s, i) { s.x = W * 0.86; s.y = H * (0.22 + i * 0.17); });
        var gap = Math.min(110, W * 0.1);
        cds.forEach(function (c, i) { c.x = W * 0.52 + (i - 1) * gap; c.y = S.cy + S.ch + 64; });
        S.sysLabel = [sys[0].x, sys[0].y - 38];
        var pw = Math.min(220, W * 0.2);
        S.panel = { x: sys[0].x - pw / 2, y: S.sysLabel[1] - 24, w: pw, h: sys[3].y + 44 - (S.sysLabel[1] - 24) };
      }
    }

    /* Industry systems sit on their own dark panel (client's v1.4 checklist) */
    function drawPanel() {
      var p = S.panel;
      ctx.fillStyle = '#141212'; rr(ctx, p.x, p.y, p.w, p.h, 16); ctx.fill();
      var g = ctx.createRadialGradient(p.x + p.w, p.y, 0, p.x + p.w, p.y, Math.max(p.w, p.h) * 0.9);
      g.addColorStop(0, 'rgba(' + CORAL + ',0.22)'); g.addColorStop(1, 'rgba(' + CORAL + ',0)');
      ctx.fillStyle = g; rr(ctx, p.x, p.y, p.w, p.h, 16); ctx.fill();
    }

    /* Under each system, its message type turns from grey to white when a message lands (it stays in place) */
    function drawSub(s) {
      var e = ease(Math.min(1, s.tick));
      ctx.font = '500 ' + Math.round((S.compact ? 9.5 : 11.5)) + 'px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,' + (0.45 + 0.55 * e).toFixed(3) + ')';
      ctx.fillText(s.sub, s.x, s.y + s.h / 2 + (S.compact ? 11 : 14));
      ctx.textAlign = 'left';
    }
    function dotXY(d) { return [ox + d.c * cell + cell / 2, oy + d.r * cell + cell / 2]; }
    /* where a message leaves the card, and where it reaches a system */
    function cardOut() { return S.compact ? [S.cx + S.cw / 2, S.cy + S.ch] : [S.cx + S.cw, S.cy + S.ch / 2]; }
    function sysIn(s) { return S.compact ? [s.x, s.y - s.h / 2] : [s.x - s.w / 2, s.y]; }

    /* ---------- Drawing ---------- */
    function drawDots(dt) {
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], p = dotXY(d), k = d.heat;
        if (k > 0) d.heat = decay(k, dt, 2400);
        var a = d.base + (0.85 - d.base) * k;
        ctx.fillStyle = k > 0.02
          ? 'rgba(' + Math.round(44 + 207 * k) + ',' + Math.round(40 + 62 * k) + ',' + Math.round(38 + 62 * k) + ',' + a.toFixed(3) + ')'
          : 'rgba(44,40,38,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p[0], p[1], rad * (1 + 0.6 * k), 0, 6.2832); ctx.fill();
      }
    }

    function smallCaps(text, x, y, align, color) {
      ctx.font = '700 ' + Math.round(11 * S.k) + 'px ' + FONT; ctx.fillStyle = color || MUTED;
      ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(text.toUpperCase().split('').join(String.fromCharCode(8202)), x, y);
      ctx.textAlign = 'left';
    }

    /* System pills carry a coral dot; code pills are dashed until they tick */
    function pill(x, y, text, o) {
      var fs = S.fs, code = o.kind === 'code';
      ctx.font = '600 ' + fs + 'px ' + FONT;
      var tw = ctx.measureText(text).width;
      var pad = fs * 1.1, lead = code ? 0 : fs * 0.95, tick = o.check ? fs * 1.15 : 0;
      var w = tw + pad * 2 + lead + tick, h = Math.round(fs * 2.15), r = h / 2;
      var x0 = x - w / 2, y0 = y - h / 2;
      if (o.glow > 0.01) {
        ctx.fillStyle = 'rgba(' + CORAL + ',' + (0.16 * o.glow).toFixed(3) + ')';
        rr(ctx, x0 - 6, y0 - 6, w + 12, h + 12, r + 6); ctx.fill();
      }
      ctx.fillStyle = o.dark ? (o.glow > 0.05 ? 'rgba(199,62,60,' + (0.35 + 0.65 * o.glow).toFixed(3) + ')' : '#262322') : (code && o.active ? '#FDF3F2' : '#FFFFFF');
      rr(ctx, x0, y0, w, h, r); ctx.fill();
      ctx.strokeStyle = o.dark ? 'rgba(255,255,255,0.16)' : (o.active || o.glow > 0.3 ? 'rgba(199,62,60,0.45)' : LINE); ctx.lineWidth = 1;
      if (code && !o.active) ctx.setLineDash([3, 3]);
      ctx.stroke(); ctx.setLineDash([]);
      var tx = x0 + pad;
      if (!code) { ctx.fillStyle = o.dark ? (o.glow > 0.3 ? '#FFFFFF' : 'rgb(' + CORAL + ')') : DEEP; ctx.beginPath(); ctx.arc(tx + fs * 0.25, y, fs * 0.22, 0, 6.2832); ctx.fill(); tx += lead; }
      ctx.fillStyle = o.dark ? '#FFFFFF' : INK; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText(text, tx, y + 0.5);
      if (o.check) {
        var cx = tx + tw + fs * 0.45;
        ctx.strokeStyle = DEEP; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx + fs * 0.28, y + fs * 0.3); ctx.lineTo(cx + fs * 0.75, y - fs * 0.32); ctx.stroke();
        ctx.lineCap = 'butt';
      }
      return { w: w, h: h };
    }

    function drawCard() {
      var x = S.cx, y = S.cy, w = S.cw, h = S.ch, k = S.k, p = 16 * k;
      ctx.save();
      ctx.shadowColor = 'rgba(44,40,38,0.10)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#FFFFFF'; rr(ctx, x, y, w, h, 14); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = flash > 0.02 ? 'rgba(199,62,60,' + (0.25 + 0.45 * flash).toFixed(3) + ')' : LINE;
      ctx.lineWidth = 1 + flash; rr(ctx, x, y, w, h, 14); ctx.stroke();
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.font = '800 ' + Math.round(15 * k) + 'px ' + FONT;
      ctx.fillStyle = DEEP; ctx.fillText(':', x + p, y + 26 * k);
      ctx.fillStyle = INK; ctx.fillText('EPTECH', x + p + 6 * k, y + 26 * k);
      ctx.font = '600 ' + Math.round(11 * k) + 'px ' + FONT;
      var pw = ctx.measureText('EMIT').width + 16 * k, ph = 20 * k;
      rr(ctx, x + w - p - pw, y + 26 * k - ph / 2, pw, ph, ph / 2); ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = INK; ctx.fillText('EMIT', x + w - p - pw + 8 * k, y + 26.5 * k);
      smallCaps('Market messages', x + p, y + 54 * k);
      ctx.font = SERIF_W + ' ' + Math.round(34 * k * SERIF_K) + 'px ' + SERIF; ctx.fillStyle = INK;
      ctx.fillText(count.toLocaleString('en-GB'), x + p, y + 84 * k);
      ctx.strokeStyle = LINE; ctx.beginPath(); ctx.moveTo(x + p, y + 108 * k); ctx.lineTo(x + w - p, y + 108 * k); ctx.stroke();
      ctx.font = '500 ' + Math.round(12 * k) + 'px ' + FONT; ctx.fillStyle = MUTED; ctx.fillText('Latest', x + p, y + 128 * k);
      ctx.textAlign = 'right'; ctx.fillStyle = INK; ctx.fillText(latest, x + w - p, y + 128 * k); ctx.textAlign = 'left';
    }

    function drawPackets(t) {
      for (var i = packets.length - 1; i >= 0; i--) {
        var p = packets[i], k = (t - p.t0) / p.dur;
        if (k >= 1) { packets.splice(i, 1); p.done(t); continue; }
        var e = ease(k), q, u;
        ctx.strokeStyle = 'rgba(199,62,60,' + (0.10 * Math.sin(Math.PI * k)).toFixed(3) + ')'; ctx.lineWidth = 1;
        ctx.beginPath(); q = p.path(0); ctx.moveTo(q[0], q[1]);
        for (u = 0.04; u <= 1.0001; u += 0.04) { q = p.path(u); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
        var s = Math.max(0, e - 0.2);
        ctx.strokeStyle = 'rgba(' + CORAL + ',0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); q = p.path(s); ctx.moveTo(q[0], q[1]);
        for (u = s; u <= e; u += 0.02) { q = p.path(u); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
        q = p.path(e); ctx.fillStyle = DEEP; ctx.beginPath(); ctx.arc(q[0], q[1], S.compact ? 2.3 : 2.8, 0, 6.2832); ctx.fill();
      }
    }

    function spawn(t) {
      var s = pick(sys), d = dots[(Math.random() * dots.length) | 0];
      d.heat = 1;
      var into = S.compact ? [S.cx, S.cy + S.ch * (0.3 + Math.random() * 0.4)] : [S.cx, S.cy + S.ch * (0.3 + Math.random() * 0.4)];
      packets.push({
        path: curve(dotXY(d), into, H * (S.compact ? 0.06 : 0.12)), t0: t, dur: LEG_IN + Math.random() * LEG_JITTER,
        done: function (t2) {
          count += 1; latest = s.kind; flash = 1;
          packets.push({
            path: curve(cardOut(), sysIn(s), H * (S.compact ? 0.02 : 0.05)), t0: t2, dur: LEG_OUT + Math.random() * LEG_JITTER / 2,
            done: function () { s.glow = 1; s.tick = 0; s.ticking = true; }
          });
        }
      });
    }

    function paint(t, dt, live) {
      if (!W || !H) return;
      if (live) {
        if (t - lastSpawn > SPAWN * (S.compact ? 1.2 : 1)) { lastSpawn = t; spawn(t); }
        if (t - lastCode > CODE_EVERY) { lastCode = t; pick(cds).on = 1; }
      }
      ctx.clearRect(0, 0, W, H);

      /* quiet dashed links from the card to every system and code */
      ctx.strokeStyle = 'rgba(44,40,38,0.08)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      var o = cardOut();
      sys.forEach(function (s) { var e = sysIn(s); ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); });
      if (!S.compact) cds.forEach(function (c) { ctx.beginPath(); ctx.moveTo(S.cx + S.cw / 2, S.cy + S.ch); ctx.lineTo(c.x, c.y - 14); ctx.stroke(); });
      ctx.setLineDash([]);

      drawPanel();
      drawDots(dt);
      drawPackets(t);
      drawCard(); flash = decay(flash, dt, 900);
      smallCaps('Industry systems', S.sysLabel[0], S.sysLabel[1], 'center', '#BDB3AF');
      sys.forEach(function (s) {
        var b = pill(s.x, s.y, s.n, { glow: s.glow, dark: true }); s.w = b.w; s.h = b.h; s.glow = decay(s.glow, dt, 1600);
        /* the message type brightens over 0.5 s, holds, then fades back to grey */
        if (s.ticking) { s.tick += dt / 500; if (s.tick >= 1) { s.ticking = false; s.hold = 1; } }
        else if (s.hold > 0) { s.hold = decay(s.hold, dt, 1800); s.tick = s.hold; }
        drawSub(s);
      });
      cds.forEach(function (c) {
        var on = c.on > 0.05;
        c.w = pill(c.x, c.y, c.n, { kind: 'code', active: on, check: on, glow: c.on * 0.6 }).w;
        c.on = decay(c.on, dt, 2800);
      });
    }

    function frame(t) {
      raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(50, t - last) : 16; last = t;
      paint(t, dt, true);
    }
    function drawStill() { packets = []; dots.forEach(function (d) { d.heat = 0; }); paint(performance.now(), 16, false); }

    function running() { return visible && !userPaused && !document.hidden; }
    function start() {
      if (raf || !running()) return;
      last = 0; lastSpawn = performance.now() - SPAWN;   /* first message straight away */
      raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function syncToggle() {
      toggle.classList.toggle('is-paused', userPaused);
      toggle.setAttribute('aria-label', userPaused ? 'Play animation' : 'Pause animation');
    }

    toggle.addEventListener('click', function () {
      userPaused = !userPaused;
      syncToggle();
      if (userPaused) stop(); else start();
    });

    layout(); drawStill(); syncToggle();
    if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); if (!raf) drawStill(); }).observe(fig);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(fig);
    } else { visible = true; start(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!raf) drawStill(); });
  }

  var fig = document.getElementById('hero-map');
  if (fig && fig.querySelector('canvas').getContext) initHeroMap(fig);
})();
