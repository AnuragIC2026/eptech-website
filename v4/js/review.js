/* =========================================================
   EPTECH website V4: font and spacing review panel.
   Temporary, for the client to compare options. Loaded in the
   <head> (not deferred) so the chosen option is set before the
   page first paints.

   The choice lives in the link (?font=b&spacing=spacious), so the
   client can send the link back, and in sessionStorage, so it
   stays the same while they move between V4 pages.
   Styles: css/review.css. Remove both once a choice is made.
   ========================================================= */
(function () {
  'use strict';

  var FONTS = {
    a: { name: 'Current', long: 'Crimson Pro and Albert Sans', note: 'Crimson Pro headings with Albert Sans text, as the site is today. Free.' },
    b: { name: 'Albert Sans', long: 'Albert Sans', note: 'Albert Sans for everything, with light headings. Free, and already one of the approved fonts.' },
    c: { name: 'Inter', long: 'Inter', note: 'Inter for everything, with light headings. Free.' }
  };
  var SPACES = {
    current: { name: 'Current', pill: 'Current spacing', note: 'Heading sizes and spacing as the site is today.' },
    spacious: { name: 'Spacious', pill: 'Spacious', note: 'Smaller headings with more room around each section.' }
  };
  var KEY = 'eptech-review';
  var root = document.documentElement;

  var saved = {};
  try { saved = JSON.parse(window.sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { params = { get: function () { return null; } }; }

  var fromLink = !!(params.get('font') || params.get('spacing'));
  var font = String(params.get('font') || saved.font || 'a').toLowerCase();
  var space = String(params.get('spacing') || saved.spacing || 'current').toLowerCase();
  if (!FONTS[font]) font = 'a';
  if (space === 'stripe') space = 'spacious';   /* links shared before the rename */
  if (!SPACES[space]) space = 'current';
  var minimized = typeof saved.min === 'boolean' ? saved.min : window.matchMedia('(max-width: 767px)').matches;

  root.setAttribute('data-font', font);
  root.setAttribute('data-space', space);

  function save() {
    try { window.sessionStorage.setItem(KEY, JSON.stringify({ font: font, spacing: space, min: minimized })); } catch (e) { /* private mode: the link still works */ }
  }
  function updateLink() {
    try {
      var u = new URL(window.location.href);
      u.searchParams.set('font', font);
      u.searchParams.set('spacing', space);
      window.history.replaceState(window.history.state, '', u.toString());
    } catch (e) { /* old browser: the panel still works */ }
  }
  function choiceText() {
    return 'Font ' + font.toUpperCase() + ' (' + FONTS[font].long + '), ' + SPACES[space].pill;
  }
  /* Headings are split into lines for their animation, and the Insights titles are
     measured: tell main.js to measure again once the new font has loaded */
  function relayout() {
    var done = function () { document.dispatchEvent(new CustomEvent('eptech:typechange')); };
    if (font === 'c' && document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('300 32px "Inter"'), document.fonts.load('400 16px "Inter"')]).then(done, done);
    } else {
      window.requestAnimationFrame(done);
    }
  }

  var CHEV_UP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV_DOWN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var LINK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2.2-2.2a2.6 2.6 0 0 0-3.7-3.7l-.9.9M9.2 6.8a2.6 2.6 0 0 0-3.7 0L3.3 9a2.6 2.6 0 0 0 3.7 3.7l.9-.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function build() {
    var panel = document.createElement('div');
    panel.className = 'rv' + (minimized ? ' is-min' : '');
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Font and spacing options');
    var fontBtns = Object.keys(FONTS).map(function (k) {
      return '<button type="button" data-font="' + k + '" aria-pressed="false"><b>' + k.toUpperCase() + '</b><span>' + FONTS[k].name + '</span></button>';
    }).join('');
    var spaceBtns = Object.keys(SPACES).map(function (k) {
      return '<button type="button" data-space="' + k + '" aria-pressed="false"><b>' + SPACES[k].name + '</b></button>';
    }).join('');
    panel.innerHTML =
      '<button type="button" class="rv-pill" aria-expanded="false" aria-controls="rv-body"><span class="rv-pill-text"><span class="rv-long"></span><span class="rv-short"></span></span>' + CHEV_UP + '</button>' +
      '<div class="rv-body" id="rv-body">' +
        '<div class="rv-top"><p class="rv-title">Font and spacing</p>' +
        '<button type="button" class="rv-min" aria-expanded="true" aria-controls="rv-body" aria-label="Hide font and spacing options">' + CHEV_DOWN + '</button></div>' +
        '<p class="rv-label" id="rv-font-label">Font</p>' +
        '<div class="rv-seg rv-seg-3" role="group" aria-labelledby="rv-font-label">' + fontBtns + '</div>' +
        '<p class="rv-note" data-note="font"></p>' +
        '<p class="rv-label" id="rv-space-label">Spacing and sizes</p>' +
        '<div class="rv-seg rv-seg-2" role="group" aria-labelledby="rv-space-label">' + spaceBtns + '</div>' +
        '<p class="rv-note" data-note="space"></p>' +
        '<button type="button" class="rv-share">' + LINK + '<span>Copy link to this choice</span></button>' +
        '<p class="rv-status" role="status" aria-live="polite"></p>' +
      '</div>';
    document.body.appendChild(panel);

    var pill = panel.querySelector('.rv-pill');
    var minBtn = panel.querySelector('.rv-min');
    var status = panel.querySelector('.rv-status');
    var statusTimer = null;

    function setSpace() {
      /* room under the footer so nothing ends up hidden behind the panel */
      var h = panel.getBoundingClientRect().height;
      root.style.setProperty('--rv-space', Math.round(h + 16) + 'px');
    }
    function render() {
      panel.querySelectorAll('[data-font]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-font') === font ? 'true' : 'false'); });
      panel.querySelectorAll('[data-space]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-space') === space ? 'true' : 'false'); });
      panel.querySelector('[data-note="font"]').textContent = FONTS[font].note;
      panel.querySelector('[data-note="space"]').textContent = SPACES[space].note;
      panel.querySelector('.rv-long').textContent = 'Font ' + font.toUpperCase() + ' · ' + SPACES[space].pill;
      panel.querySelector('.rv-short').textContent = font.toUpperCase() + ' · ' + SPACES[space].name;
      panel.classList.toggle('is-min', minimized);
      pill.setAttribute('aria-expanded', minimized ? 'false' : 'true');
      minBtn.setAttribute('aria-expanded', minimized ? 'false' : 'true');
      setSpace();
    }
    function say(text) {
      status.textContent = text;
      clearTimeout(statusTimer);
      statusTimer = setTimeout(function () { status.textContent = ''; setSpace(); }, 6000);
      setSpace();
    }

    panel.addEventListener('click', function (e) {
      var fb = e.target.closest('button[data-font]');
      var sb = e.target.closest('button[data-space]');
      if (fb) {
        font = fb.getAttribute('data-font');
        root.setAttribute('data-font', font);
        render(); save(); updateLink(); relayout();
        return;
      }
      if (sb) {
        space = sb.getAttribute('data-space');
        root.setAttribute('data-space', space);
        render(); save(); updateLink(); relayout();
      }
    });
    pill.addEventListener('click', function () { minimized = false; render(); save(); minBtn.focus(); });
    minBtn.addEventListener('click', function () { minimized = true; render(); save(); pill.focus(); });

    panel.querySelector('.rv-share').addEventListener('click', function () {
      updateLink();
      var url = window.location.href;
      var text = 'My choice for the EPTECH website: ' + choiceText() + '.';
      var copied = function () { say('Link copied. Paste it into your reply.'); };
      var manual = function () { say('Copy this link: ' + url); };
      var fallback = function () {
        try {
          var ta = document.createElement('textarea');
          ta.value = text + ' ' + url;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) copied(); else manual();
        } catch (err) { manual(); }
      };
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        navigator.share({ title: 'EPTECH website', text: text, url: url }).catch(function () {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text + ' ' + url).then(copied, fallback);
      } else {
        fallback();
      }
    });

    render();
    if ('ResizeObserver' in window) new ResizeObserver(setSpace).observe(panel);
  }

  if (fromLink || font !== 'a' || space !== 'current') updateLink();
  save();
  if (font !== 'a' || space !== 'current') window.addEventListener('load', relayout);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
