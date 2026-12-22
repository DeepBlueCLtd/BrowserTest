/*
 * Layout options, part 1: picks the trial layout and links its styles.
 *
 * Runs at the end of <head>, not deferred, so the layout's styles are in place before
 * the first paint. The choice comes from ?layout=… on the URL, else the last one picked
 * (localStorage), else the one on trial. layout.js does the rest.
 *
 * The trial bar offers the layouts marked `trial`. The rest were the alternatives it was
 * chosen from; ?layout=… still opens them.
 */
(function () {
  'use strict';

  var LAYOUTS = [
    { id: 'current', label: 'Today’s layout', trial: true },
    { id: 'workbench', label: 'Workbench' },
    { id: 'spotlight', label: 'Spotlight' },
    { id: 'answer-book', label: 'Answer book' },
    { id: 'course-map', label: 'Course map' },
    { id: 'course-steps', label: 'Course map, step by step', on: 'course-map', trial: true },
  ];
  var KEY = 'bt-layout-trial';
  var base = document.currentScript.src.replace(/[^/]*$/, '');
  var params = new URLSearchParams(window.location.search);

  function find(id) {
    return LAYOUTS.filter(function (l) {
      return l.id === id;
    })[0];
  }
  var stored = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch {
    /* storage blocked: use the default */
  }
  var chosen = find(params.get('layout')) || find(stored) || find('course-steps');
  try {
    window.localStorage.setItem(KEY, chosen.id);
    // ?bar=0 hides the trial bar in this tab, for clean screenshots and projection
    if (params.get('bar')) window.sessionStorage.setItem('bt-layout-bar', params.get('bar'));
  } catch {
    /* ignore */
  }

  var root = document.documentElement;
  root.setAttribute('data-lx', chosen.id);
  window.LX = { layouts: LAYOUTS, chosen: chosen, base: base };

  function link(href) {
    var el = document.createElement('link');
    el.rel = 'stylesheet';
    el.href = base + href;
    document.head.appendChild(el);
  }
  link('models/trial-bar.css');
  if (chosen.id === 'current') return;
  // GramFrame is always dark, so every layout is too; pin Oxygen's scheme to match
  root.setAttribute('data-wh-theme', 'dark');
  link('models/base.css');
  if (chosen.on) link('models/' + chosen.on + '.css'); // the layout this one builds on
  link('models/' + chosen.id + '.css');
})();
