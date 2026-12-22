/*
 * The template's layout, part 1. Runs in <head>, before the first paint: marks the page as
 * laid out and pins Oxygen's dark scheme, because GramFrame has no light one. layout.js
 * does the rest.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  root.setAttribute('data-lx', '');
  root.setAttribute('data-wh-theme', 'dark');
})();
