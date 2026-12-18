/*
 * Style options: loads the chosen trial theme and draws the switcher bar.
 *
 * Linked, without defer, at the end of <head> on every page of the style-options
 * copy of the demo (scripts/build-style-options.mjs): late enough that its
 * stylesheets follow the page's own and win the cascade, early enough that the
 * theme is in place before the first paint. The choice comes from ?style=… on the URL, else the
 * last one picked (localStorage), else "current". Not part of the template: a
 * chosen option ships as plain CSS files in dita/template/.
 */
(function () {
  'use strict';

  // Every option but Current: dark-mode.css (no theme picker), the option's
  // palette, then the shared page base and the question cards, then any
  // option file that overrides them.
  var CARDS = ['page-base.css', 'question-cards.css'];
  var OPTIONS = [
    { id: 'current', label: 'Current', dark: false, sheets: [] },
    { id: 'tables', label: 'Dark console, tables', dark: true, sheets: ['console-dark.css', 'page-base.css'] },
    { id: 'cards', label: 'Dark console, question cards', dark: true, sheets: ['console-dark.css'].concat(CARDS) },
    { id: 'terminal', label: 'Terminal', dark: true, sheets: CARDS.concat('terminal.css') },
    { id: 'arcade', label: 'Arcade', dark: true, sheets: CARDS.concat('arcade.css') },
    { id: 'sonar', label: 'Sonar plot', dark: true, sheets: CARDS.concat('sonar.css') },
    { id: 'blueprint', label: 'Blueprint', dark: true, sheets: CARDS.concat('blueprint.css') },
    { id: 'notebook', label: 'Field notebook', dark: false, sheets: CARDS.concat('notebook.css') },
    { id: 'swiss', label: 'Swiss minimal', dark: false, sheets: CARDS.concat('swiss.css') },
    { id: 'night', label: 'Night ops', dark: true, sheets: CARDS.concat('night-ops.css') },
    { id: 'neon', label: 'Neon', dark: true, sheets: CARDS.concat('neon.css') },
  ];
  var KEY = 'bt-style-option';

  var script = document.currentScript;
  var base = script ? script.src.replace(/[^/]*$/, '') : '';

  function byId(id) {
    for (var i = 0; i < OPTIONS.length; i++) if (OPTIONS[i].id === id) return OPTIONS[i];
    return null;
  }

  var fromUrl = new URLSearchParams(window.location.search).get('style');
  var stored = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch {
    /* storage blocked: fall back to the default */
  }
  var chosen = byId(fromUrl) || byId(stored) || OPTIONS[0];
  try {
    window.localStorage.setItem(KEY, chosen.id);
  } catch {
    /* ignore */
  }

  // Theme: Oxygen's own dark theme for the dark options, pinned as
  // pptx-legacy-transform does (theme/oxygen-dark-mode/), and data-sx naming the
  // option, which page-base.css keys on.
  var root = document.documentElement;
  if (chosen.id !== 'current') {
    root.setAttribute('data-sx', chosen.id);
    if (chosen.dark) root.setAttribute('data-wh-theme', 'dark');
    ['dark-mode.css'].concat(chosen.sheets).forEach(function (name) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = base + 'themes/' + name;
      document.head.appendChild(link);
    });
  }

  document.addEventListener('DOMContentLoaded', drawSwitcher);

  function drawSwitcher() {
    var host = document.createElement('div');
    host.setAttribute('aria-label', 'Style options');
    host.setAttribute('role', 'region');
    var shadow = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent =
      ':host{position:fixed;left:16px;bottom:72px;z-index:20000;font:13px/1.3 system-ui,sans-serif}' +
      '.bar{display:flex;gap:6px;align-items:center;padding:6px 8px;background:#0d0e18;' +
      'border:1px solid #433a71;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.45);color:#dcdce6}' +
      'label{color:#a9aabb}' +
      'select{font:inherit;color:#0d0e18;background:#aca2e5;border:0;border-radius:5px;padding:4px 6px}' +
      'button,a{font:inherit;color:#dcdce6;background:none;border:1px solid #433a71;border-radius:5px;' +
      'padding:3px 8px;text-decoration:none;cursor:pointer}' +
      'button:hover,a:hover,button:focus,a:focus,select:focus{outline:2px solid #aca2e5;outline-offset:1px}';
    shadow.appendChild(style);

    var bar = document.createElement('div');
    bar.className = 'bar';
    var label = document.createElement('label');
    label.textContent = 'Style option';
    label.htmlFor = 'sx-select';
    var select = document.createElement('select');
    select.id = 'sx-select';
    OPTIONS.forEach(function (opt, i) {
      var o = document.createElement('option');
      o.value = opt.id;
      o.textContent = i + '. ' + opt.label;
      if (opt === chosen) o.selected = true;
      select.appendChild(o);
    });
    var go = function (id) {
      var url = new URL(window.location.href);
      url.searchParams.set('style', id);
      window.location.href = url.toString();
    };
    select.addEventListener('change', function () {
      go(select.value);
    });
    var step = function (by) {
      var i = OPTIONS.indexOf(chosen);
      go(OPTIONS[(i + by + OPTIONS.length) % OPTIONS.length].id);
    };
    var prev = document.createElement('button');
    prev.type = 'button';
    prev.textContent = '\u2039';
    prev.setAttribute('aria-label', 'Previous option');
    prev.addEventListener('click', function () {
      step(-1);
    });
    var next = document.createElement('button');
    next.type = 'button';
    next.textContent = '\u203a';
    next.setAttribute('aria-label', 'Next option');
    next.addEventListener('click', function () {
      step(1);
    });
    var about = document.createElement('a');
    about.href = base + 'about.html';
    about.textContent = 'About';
    bar.append(label, prev, select, next, about);
    shadow.appendChild(bar);
    document.body.appendChild(host);
  }
})();
