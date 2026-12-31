/*
 * The bar on the sample-class copy of the demo: enter as a student or the instructor of an
 * invented class, without logging in. Pages site only (scripts/build-sample-class.mjs).
 */
(function () {
  'use strict';

  var RELOADED = 'sample-just-entered';
  var KEYS = ['qd/session', 'qd/state', 'qd/instructor', 'qd/instructor/showAnswers'];
  var store = window.sessionStorage;
  var release = document.querySelector('.wh_publication_title .title').textContent;

  function saveClass() {
    return new Promise(function (resolve, reject) {
      var open = window.indexedDB.open(document.querySelector('#qd-db-name').textContent.trim());
      open.onerror = reject;
      open.onsuccess = function () {
        var db = open.result;
        var tx = db.transaction('students', 'readwrite');
        window.SAMPLE_CLASS.forEach(function (s) {
          tx.objectStore('students').put(Object.assign({}, s, { release: release }), 'qd/' + release + '/u' + s.serviceId);
        });
        tx.oncomplete = function () {
          db.close();
          resolve();
        };
      };
    });
  }

  function leave() {
    KEYS.forEach(function (key) {
      store.removeItem(key);
    });
  }

  function enterAs(who) {
    return saveClass().then(function () {
      var instructor = who === 'instructor';
      var now = Date.now();
      leave();
      store.setItem(
        'qd/session',
        JSON.stringify({
          serviceId: instructor ? 'INSTRUCTOR' : '30012345',
          name: instructor ? 'Instructor' : 'J Smith',
          release: release,
          loginTime: new Date(now).toISOString(),
          lastActivity: new Date(now).toISOString(),
          expiresAt: new Date(now + 600000).toISOString(),
          instructorUnlocked: false,
        }),
      );
      if (instructor) store.setItem('qd/instructor', 'pwd'); // the demo's published password
      store.setItem(RELOADED, '1');
      window.location.reload();
    });
  }

  // A real login tells the panels when its figures are ready; this one skips login, so say it here
  if (store.getItem(RELOADED)) {
    store.removeItem(RELOADED);
    [300, 1000].forEach(function (ms) {
      window.setTimeout(function () {
        document.dispatchEvent(new CustomEvent('qd:cache-rebuild', { detail: {} }));
      }, ms);
    });
  }

  var session = JSON.parse(store.getItem('qd/session') || 'null');
  var now = !session ? 'none' : session.serviceId === 'INSTRUCTOR' ? 'instructor' : 'student';
  var bar = document.createElement('div');
  bar.className = 'sample-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Sample class');
  var label = document.createElement('span');
  label.textContent = 'An invented class of ' + window.SAMPLE_CLASS.length + '. View it as';
  bar.append(label);
  [
    ['student', 'Student', enterAs.bind(null, 'student')],
    ['instructor', 'Instructor', enterAs.bind(null, 'instructor')],
    [
      'none',
      'Logged out',
      function () {
        leave();
        window.location.reload();
      },
    ],
  ].forEach(function (choice) {
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice[1];
    button.setAttribute('aria-pressed', String(choice[0] === now));
    button.addEventListener('click', choice[2]);
    bar.append(button);
  });
  document.body.prepend(bar);
})();
