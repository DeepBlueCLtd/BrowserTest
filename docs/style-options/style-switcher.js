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

  var OPTIONS = [
    { id: 'current', label: 'Current', dark: false, sheets: [] },
    { id: 'tables', label: 'Dark console, tables', dark: true, sheets: ['console-dark.css', 'dark-base.css'] },
    {
      id: 'cards',
      label: 'Dark console, question cards',
      dark: true,
      sheets: ['console-dark.css', 'dark-base.css', 'question-cards.css'],
    },
    {
      id: 'terminal',
      label: 'Terminal',
      dark: true,
      sheets: ['dark-base.css', 'question-cards.css', 'terminal.css'],
    },
    {
      id: 'arcade',
      label: 'Arcade',
      dark: true,
      sheets: ['dark-base.css', 'question-cards.css', 'arcade.css'],
    },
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

  // Theme: Oxygen's own dark theme, pinned as pptx-legacy-transform does
  // (theme/oxygen-dark-mode/), plus the option's stylesheets.
  var root = document.documentElement;
  if (chosen.dark) root.setAttribute('data-wh-theme', 'dark');
  var sheets = chosen.dark ? ['dark-mode.css'].concat(chosen.sheets) : chosen.sheets;
  sheets.forEach(function (name) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = base + 'themes/' + name;
    document.head.appendChild(link);
  });
  document.addEventListener('DOMContentLoaded', drawSwitcher);

  function drawSwitcher() {
    var host = document.createElement('div');
    host.setAttribute('aria-label', 'Style options');
    host.setAttribute('role', 'region');
    var shadow = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent =
      ':host{position:fixed;left:16px;bottom:72px;z-index:20000;font:13px/1.3 system-ui,sans-serif}' +
      '.bar{display:flex;gap:4px;align-items:center;padding:6px;background:#0d0e18;' +
      'border:1px solid #433a71;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.45);color:#dcdce6}' +
      '.label{padding:0 6px;color:#a9aabb}' +
      'a{color:#dcdce6;text-decoration:none;padding:5px 9px;border-radius:5px;border:1px solid transparent}' +
      'a:hover,a:focus{border-color:#7768c4;outline:none}' +
      'a[aria-current="true"]{background:#aca2e5;color:#0d0e18;font-weight:600}' +
      '.all{color:#aca2e5}';
    shadow.appendChild(style);
    var bar = document.createElement('div');
    bar.className = 'bar';
    var label = document.createElement('span');
    label.className = 'label';
    label.textContent = 'Style option:';
    bar.appendChild(label);
    OPTIONS.forEach(function (opt) {
      var a = document.createElement('a');
      var url = new URL(window.location.href);
      url.searchParams.set('style', opt.id);
      a.href = url.toString();
      a.textContent = opt.label;
      if (opt === chosen) a.setAttribute('aria-current', 'true');
      bar.appendChild(a);
    });
    var all = document.createElement('a');
    all.className = 'all';
    all.href = base + 'about.html';
    all.textContent = 'About';
    bar.appendChild(all);
    shadow.appendChild(bar);
    document.body.appendChild(host);
  }
})();
