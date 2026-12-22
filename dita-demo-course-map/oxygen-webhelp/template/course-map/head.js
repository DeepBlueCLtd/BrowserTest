/*
 * Course map layout, part 1. Runs in <head>, before the first paint: marks the page as
 * laid out and pins Oxygen's dark scheme, because GramFrame has no light one. layout.js
 * does the rest, and draws the course from the #qd-course list the publish writes.
 *
 * The layout trial on the Pages site uses docs/layout-options/layout-head.js instead,
 * which offers a choice of layouts.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  root.setAttribute('data-lx', 'course-steps');
  root.setAttribute('data-wh-theme', 'dark');
  window.LX = { chosen: { id: 'course-steps' } };
})();
