/*
 * The template's layout, part 2: builds the page around what Oxygen published. The course is
 * always on the left, a student is taken through each page one step at a time, and an
 * instructor gets the class's figures on the contents page and beside each gram.
 *
 * Deferred, and linked before GramFrame and the quiz script, so both start inside the
 * finished layout. It moves and wraps what Oxygen published and never rewrites it: the
 * quiz script still owns login, answers, marking and storage. If this file fails to
 * load, the page is the ordinary Oxygen page.
 *
 * Shared parts first (question rows, option lists, class figures), then the layout itself.
 */
(function () {
  'use strict';

  /** The course list the publish wrote into the page (dita/template/xslt/inc/courseList.xsl). */
  function publishedCourse(list) {
    return Array.prototype.map.call(list ? list.children : [], function (el) {
      var href = el.getAttribute('data-href');
      return {
        id: href.replace(/^.*\//, '').replace(/\.html?$/, ''),
        title: el.textContent.trim(),
        href: href,
        questions: Number(el.getAttribute('data-questions')),
        cells: Number(el.getAttribute('data-cells')),
        grams: Number(el.getAttribute('data-grams')),
      };
    });
  }
  var published = document.getElementById('qd-course');
  var COURSE = publishedCourse(published);
  // Oxygen writes each page's way back to the publication's root
  var toRoot = document.querySelector('meta[name="wh-path2root"]');
  var HOME = (toRoot && toRoot.getAttribute('content')) || '';
  var CONTENTS = HOME + ((published && published.getAttribute('data-contents')) || 'index.html');
  var TOTAL = COURSE.reduce(function (n, p) {
    return n + p.questions;
  }, 0);

  // ---------------------------------------------------------------- helpers

  /** h('p.note', {id: 'x'}, 'text', childNode) */
  function h(spec, attrs) {
    var parts = spec.split('.');
    var el = document.createElement(parts[0]);
    if (parts.length > 1) el.className = parts.slice(1).join(' ');
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'onclick') el.addEventListener('click', attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) el.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (kid) {
        if (kid !== null && kid !== undefined && kid !== '') el.append(kid);
      });
    }
    return el;
  }
  function $(sel, from) {
    return (from || document).querySelector(sel);
  }
  function $$(sel, from) {
    return Array.prototype.slice.call((from || document).querySelectorAll(sel));
  }
  function read(key) {
    try {
      return JSON.parse(window.sessionStorage.getItem(key));
    } catch {
      return null;
    }
  }
  function plural(n, one) {
    return n + ' ' + one + (n === 1 ? '' : 's');
  }
  function sr(text) {
    return h('span.lx-sr', null, text);
  }
  var uid = 0;
  function idOf(el, prefix) {
    if (!el.id) el.id = prefix + '-' + ++uid;
    return el.id;
  }

  // ---------------------------------------------------------------- the page

  var pageId = window.location.pathname.replace(/^.*\//, '').replace(/\.html?$/, '');
  var here = COURSE.filter(function (p) {
    return p.id === pageId;
  })[0];
  var article = $('article');
  var body = article && $('.body', article);
  var title = article && $('h1', article);
  var quiz = $('table.qd-quiz');
  var analysis = $('table.qd-analysis');
  var gramTables = $$('table.gram-config');
  var release = ($('.wh_publication_title .title') || {}).textContent || '';
  var kind = !article
    ? 'home'
    : $('.quizPageBtn')
      ? 'index'
      : gramTables.length && (quiz || analysis)
        ? 'gram'
        : quiz || analysis
          ? 'quiz'
          : 'reading';
  // The course list and the login belong to the assessment: its contents page, the pages that
  // page lists, and any other page with something to answer
  var inCourse = !!here || kind === 'index' || kind === 'gram' || kind === 'quiz' || (!!article && pageId + '.html' === CONTENTS.replace(/^.*\//, ''));

  /** 'none' | 'student' | 'instructor', from the session the quiz script keeps. */
  function role() {
    var session = read('qd/session');
    if (!session) return 'none';
    return session.serviceId === 'INSTRUCTOR' ? 'instructor' : 'student';
  }

  function kindLabel(p) {
    if (p.grams) return p.grams > 1 ? p.grams + ' grams' : 'Gram';
    if (p.cells) return 'Analysis';
    return p.questions ? 'Quiz' : 'Reading';
  }
  function workLabel(p) {
    var parts = [];
    if (p.questions) parts.push(plural(p.questions, 'question'));
    if (p.cells) parts.push(plural(p.cells, 'analysis field'));
    return parts.join(', ') || 'Nothing to answer';
  }

  /** One page's progress for the logged-in student. */
  function mine(p) {
    var cache = read('qd/state');
    var data = (cache && cache.pages && cache.pages[p.id]) || {};
    var marks = [];
    for (var i = 0; i < p.questions; i++) {
      var a = (data.answers || [])[i];
      marks.push(!a || !String(a.answer || '').trim() ? 'empty' : a.success ? 'correct' : 'incorrect');
    }
    var filled = data.analysis ? countFilled(data.analysis) : 0;
    var answered = marks.filter(function (m) {
      return m !== 'empty';
    }).length;
    var correct = marks.filter(function (m) {
      return m === 'correct';
    }).length;
    return {
      marks: marks,
      answered: answered,
      correct: correct,
      filled: filled,
      // The quiz script's rule for a complete page (state-calculator): all of it right, not only answered
      done: correct >= p.questions && filled >= p.cells,
      tried: answered >= p.questions && filled >= p.cells,
      started: answered + filled > 0,
    };
  }
  function countFilled(a) {
    return Object.keys(a.cells || {}).filter(function (k) {
      return a.cells[k].trim();
    }).length;
  }
  function stateWord(m) {
    return m.done ? 'Complete' : m.started ? 'In progress' : 'Not started';
  }

  // ---------------------------------------------------------------- the class

  var students = [];
  var KEY_LETTERS = 'QJXWDKRMVZHTB';
  function plain(v) {
    v = String(v || '');
    if (v.indexOf('qs1:') !== 0) return v;
    return v
      .slice(4)
      .split('')
      .map(function (ch) {
        return '0123456789-+.'[KEY_LETTERS.indexOf(ch)];
      })
      .join('');
  }
  function openDb() {
    return new Promise(function (resolve, reject) {
      var req = window.indexedDB.open($('#qd-db-name').textContent.trim());
      req.onsuccess = function () {
        resolve(req.result);
      };
      req.onerror = reject;
    });
  }
  function loadClass() {
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        if (!db.objectStoreNames.contains('students')) {
          db.close();
          return resolve([]);
        }
        var req = db.transaction('students').objectStore('students').getAll();
        req.onsuccess = function () {
          db.close();
          students = req.result
            .filter(function (s) {
              return s.release === release;
            })
            .sort(function (a, b) {
              return a.name.localeCompare(b.name);
            });
          resolve(students);
        };
      });
    });
  }
  /** A student's figures on one page. */
  function theirs(s, p) {
    var data = s.pages[p.id];
    var answers = ((data && data.answers) || []).filter(function (a) {
      return a && String(a.answer || '').trim();
    });
    return {
      answered: answers.length,
      correct: answers.filter(function (a) {
        return a.success;
      }).length,
      first: answers.filter(function (a) {
        return a.firstSuccess;
      }).length,
      filled: data && data.analysis ? countFilled(data.analysis) : 0,
    };
  }
  /** The whole class's figures on one question. */
  function question(p, q) {
    var given = [];
    students.forEach(function (s) {
      var a = s.pages[p.id] && s.pages[p.id].answers && s.pages[p.id].answers[q];
      if (a && String(a.answer || '').trim()) given.push({ value: plain(a.answer), success: a.success, first: a.firstSuccess });
    });
    return {
      given: given,
      right: given.filter(function (a) {
        return a.success;
      }).length,
      first: given.filter(function (a) {
        return a.first;
      }).length,
    };
  }
  function pageFirst(p) {
    var given = 0;
    var first = 0;
    for (var q = 0; q < p.questions; q++) {
      var r = question(p, q);
      given += r.given.length;
      first += r.first;
    }
    return { given: given, first: first, share: given ? Math.round((first / given) * 100) : null };
  }

  // ---------------------------------------------------------------- questions

  var rows = quiz ? Array.prototype.slice.call(quiz.tBodies[0].rows) : [];
  /** True for a two-column "label | box" analysis table, which can be laid out as a form. */
  var formLike =
    analysis &&
    !analysis.tHead &&
    Array.prototype.every.call(analysis.tBodies[0].rows, function (r) {
      return r.cells.length === 2 && r.cells[1].classList.contains('interactive');
    });
  var fields = analysis && formLike ? Array.prototype.slice.call(analysis.tBodies[0].rows) : [];

  /**
   * Take the tables apart for layout. Changing `display` on table parts already drops their
   * table meaning in browsers, so say it outright: each question is a named group.
   */
  function prepareTables() {
    if (quiz) {
      quiz.setAttribute('role', 'presentation');
      quiz.classList.add('lx-quiz');
      rows.forEach(function (row, i) {
        row.classList.add('lx-q');
        row.id = 'question-' + (i + 1);
        row.setAttribute('role', 'group');
        row.setAttribute('tabindex', '-1');
        row.cells[0].classList.add('lx-q-text');
        row.cells[0].prepend(h('span.lx-q-no', null, sr('Question '), String(i + 1)), ' ');
        row.cells[1].classList.add('lx-q-answer');
        row.cells[2].classList.add('lx-q-detail');
        row.setAttribute('aria-labelledby', idOf(row.cells[0], 'lx-text'));
      });
    }
    if (formLike) {
      analysis.setAttribute('role', 'presentation');
      analysis.classList.add('lx-form');
      fields.forEach(function (row, i) {
        row.classList.add('lx-field');
        row.id = 'field-' + (i + 1);
        row.setAttribute('tabindex', '-1');
        row.setAttribute('role', 'group');
        row.cells[0].classList.add('lx-field-label');
        row.cells[1].classList.add('lx-field-box');
        row.setAttribute('aria-labelledby', idOf(row.cells[0], 'lx-label'));
      });
    } else if (analysis) {
      analysis.classList.add('lx-grid');
      document.body.classList.add('lx-has-grid');
      var wrap = analysis.parentElement;
      wrap.classList.add('lx-grid-wrap');
    }
    $$('.section', body).forEach(function (s) {
      var head = $('h2', s);
      if (head) s.setAttribute('aria-labelledby', idOf(head, 'lx-head'));
    });
  }

  /**
   * Show a multiple-choice question's options as radio buttons, driving the quiz script's own
   * drop-down behind them. The commit rules are the quiz script's (audit F1): a click or Space
   * commits at once; arrow keys only move the choice, and Enter or leaving the question commits.
   */
  function optionList(select) {
    var name = 'lx-options-' + ++uid;
    var group = h('div.lx-options', { role: 'radiogroup', 'aria-labelledby': select.getAttribute('aria-labelledby') });
    var arrow = false;
    Array.prototype.slice.call(select.options, 1).forEach(function (opt) {
      var m = /^(\d+)\.\s*([\s\S]*)$/.exec(opt.textContent) || [null, opt.value, opt.textContent];
      group.append(
        h(
          'label.lx-option',
          null,
          h('input', { type: 'radio', name: name, value: opt.value }),
          h('span.lx-option-no', { 'aria-hidden': 'true' }, m[1]),
          h('span.lx-option-text', null, m[2]),
        ),
      );
    });
    var hint = h('p.lx-hint', { hidden: '' }, 'Press Enter to check this answer');
    group.addEventListener('keydown', function (e) {
      arrow = /^Arrow/.test(e.key);
      if (e.key === 'Enter') {
        select.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        hint.hidden = true;
      }
    });
    group.addEventListener('keyup', function () {
      arrow = false;
    });
    group.addEventListener('pointerdown', function () {
      arrow = false;
    });
    group.addEventListener('change', function (e) {
      if (arrow) select.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      select.value = e.target.value;
      select.dispatchEvent(new Event('change'));
      hint.hidden = !arrow;
      sync();
    });
    group.addEventListener('focusout', function (e) {
      if (group.contains(e.relatedTarget)) return;
      hint.hidden = true;
      select.dispatchEvent(new Event('blur'));
    });
    select.classList.add('lx-proxied');
    select.insertAdjacentElement('afterend', group);
    group.insertAdjacentElement('afterend', hint);
    select.lxGroup = group;
  }

  /** The instructor's view of one question: the right answer, and the class's if asked for. */
  function answerKey(row, q) {
    var cell = row.cells[2];
    var first = row.cells[1].firstChild;
    var right = first && first.nodeType === 3 ? first.textContent.trim() : '';
    if (!right || $('.lx-key', cell)) return;
    row.lxDetail = cell.innerHTML; // kept so the key can be redrawn when the class's answers change
    var list = $('ol', cell);
    var stats = here ? question(here, q) : { given: [], right: 0, first: 0 };
    var most = stats.given.length || 1;
    var key = h('div.lx-key');
    var ul = h('ul.lx-key-list');
    var add = function (label, text, n, ok) {
      ul.append(
        h(
          'li.lx-key-item' + (ok ? '.lx-right' : ''),
          { style: '--share:' + n / most },
          h('span.lx-key-no', { 'aria-hidden': 'true' }, label),
          h('span.lx-key-text', null, text, ok ? h('strong.lx-key-tick', null, ' ✓ Right answer') : ''),
          h('span.lx-key-count.lx-class-only', null, String(n), sr(n === 1 ? ' student' : ' students')),
          h('span.lx-key-bar.lx-class-only', { 'aria-hidden': 'true' }),
        ),
      );
    };
    if (list) {
      $$('li', list).forEach(function (li, i) {
        var value = String(i + 1);
        var n = stats.given.filter(function (a) {
          return a.value === value;
        }).length;
        add(value, li.textContent.trim(), n, value === right);
      });
      list.classList.add('lx-replaced');
    } else {
      ul.classList.add('lx-key-numeric');
      var tolerance = cell.textContent.trim();
      cell.textContent = '';
      add('=', right + (tolerance && tolerance !== '0' ? ' ± ' + tolerance : ''), stats.right, true);
      var wrong = {};
      stats.given.forEach(function (a) {
        if (!a.success) wrong[a.value] = (wrong[a.value] || 0) + 1;
      });
      var others = h('div.lx-class-only.lx-key-others');
      key.lxOthers = others;
      Object.keys(wrong)
        .sort(function (a, b) {
          return wrong[b] - wrong[a];
        })
        .forEach(function (v) {
          others.append(h('span.lx-key-other', null, v, h('b', null, ' × ' + wrong[v])));
        });
      if (others.firstChild) others.prepend(h('span', null, 'Wrong answers: '));
    }
    key.append(ul);
    if (key.lxOthers) key.append(key.lxOthers);
    key.append(
      h(
        'p.lx-key-sum.lx-class-only',
        null,
        stats.given.length
          ? stats.first + ' of ' + stats.given.length + ' right first time'
          : 'No one has answered this yet',
      ),
    );
    cell.append(key);
    row.setAttribute('data-first', stats.given.length ? stats.first / stats.given.length : '');
  }

  /** Whether the quiz script has put the decoded answers back for an instructor. */
  function revealed() {
    return role() === 'instructor' && quiz.classList.contains('qd-quiz-instructor');
  }

  function rowState(row) {
    var cell = row.cells[1];
    if (cell.classList.contains('qd-answer-correct')) return 'correct';
    if (cell.classList.contains('qd-answer-incorrect')) return 'incorrect';
    var control = $('select, input.qd-quiz-input', cell);
    if (!control || !control.value || control.getAttribute('aria-invalid') === 'true') return 'empty';
    return 'pending';
  }
  var STATE_TEXT = { correct: 'correct', incorrect: 'incorrect', pending: 'not checked yet', empty: 'not answered', filled: 'filled in' };
  var STATE_MARK = { correct: '✓', incorrect: '✗', pending: '…', empty: '', filled: '✓' };

  function jump(row) {
    // Marked, because a row already in view does not move and the click would seem to do nothing
    $$('.lx-found').forEach(function (el) {
      el.classList.remove('lx-found');
    });
    row.classList.add('lx-found');
    row.scrollIntoView({ block: 'center' });
    var control = $('input:checked, input, select:not(.lx-proxied)', row) || row;
    control.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- keeping in step

  var watchers = [];
  function onSync(fn) {
    watchers.push(fn);
  }
  var queued = false;
  function syncSoon() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () {
      queued = false;
      sync();
    });
  }
  function sync() {
    var who = role();
    document.body.setAttribute('data-role', who);
    rows.forEach(function (row, i) {
      $$('select.qd-quiz-input', row).forEach(function (select) {
        if (!select.lxGroup || !select.lxGroup.isConnected) optionList(select);
        $$('input', select.lxGroup).forEach(function (r) {
          r.checked = r.value === select.value;
          r.parentElement.classList.toggle('lx-on', r.checked);
        });
        var by = select.getAttribute('aria-describedby');
        if (by) select.lxGroup.setAttribute('aria-describedby', by);
        else select.lxGroup.removeAttribute('aria-describedby');
      });
      if (revealed()) answerKey(row, i);
      row.setAttribute('data-state', rowState(row));
    });
    fields.forEach(function (row) {
      row.setAttribute('data-state', row.cells[1].textContent.trim() ? 'filled' : 'empty');
    });
    watchers.forEach(function (fn) {
      fn(who);
    });
    styleShadows();
  }
  // ---------------------------------------------------------------- the panels' insides

  /*
   * The login, status and instructor panels draw inside Shadow DOM, which page styles cannot
   * reach, so each gets a stylesheet here. These rules belong in the components: moving them
   * there is the next step (docs/system/maintainers/decisions.md).
   */
  var SHADOW = {
    names: {
      'qd-student-answers': ':host{columns:220px auto;column-gap:20px;margin-top:10px}.qd-student-answer{font-size:13px;break-inside:avoid}.qd-timestamp{font-size:12px}',
      'qd-student-entries':
        ':host{columns:260px auto;column-gap:20px}.qd-entry{break-inside:avoid;padding:5px 0;line-height:1.4}',
    },
    card: {
      'qd-login':
        '.login-container{max-width:none;padding:0;border:0;background:none}' +
        '.header-row{display:block;margin:0 0 14px}.title{margin:0 0 6px;font-size:16px}' +
        '.login-form{flex-direction:column;align-items:stretch;gap:12px}' +
        '.field{gap:5px}.field-label{font-size:13px}' +
        'input,input.pin-input{width:100%;max-width:none;box-sizing:border-box;font-size:16px;padding:10px 12px;text-align:left;background:var(--lx-input);color:var(--qd-color-text);border-color:var(--lx-input-line)}' +
        'input::placeholder{color:var(--qd-color-text-muted);opacity:1}' +
        'button.login-btn{font-size:15px;font-weight:600;padding:12px}' +
        '.hint-message,.error-message,.notice-message{font-size:13px;margin-bottom:8px}',
      'qd-instructor-login':
        ':host{display:block}button.instructor-btn{width:100%;padding:10px;font-size:14px;background:none;color:var(--qd-color-text);border:1px solid var(--lx-input-line)}' +
        'button.instructor-btn:hover{background:var(--qd-color-surface-alt)}',
      'qd-status':
        '.status-panel{padding:0;border:0;background:none;gap:8px}.user-label{display:none}' +
        '.user-info{font-size:16px;font-weight:600;flex:1 1 auto}.masked-id{font-weight:400;font-size:13px;color:var(--qd-color-text-muted)}' +
        '.progress-text{font-size:14px}.logout-button{background:none;color:var(--qd-color-text);border:1px solid var(--lx-input-line);font-size:13px;padding:6px 12px}' +
        '.logout-button:hover{background:var(--qd-color-surface-alt)}',
      'qd-instructor':
        '.instructor-panel{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
        '.instructor-title{grid-column:1/-1;color:var(--qd-color-text);font-size:16px;margin:0}' +
        '.toggle-label{grid-column:1/-1;color:var(--qd-color-text);font-size:15px;padding:10px 12px;border:1px solid var(--lx-input-line);border-radius:4px}' +
        'qd-instructor-export,qd-instructor-backup{display:contents}' +
        '.danger-zone{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;margin:4px 0 0;padding:12px 0 0;border-left:0;border-top:1px solid var(--qd-color-border-subtle)}' +
        'button.primary{background:none;color:var(--qd-color-text);border-color:var(--lx-input-line)}button.primary:hover{background:var(--qd-color-surface-alt)}' +
        'button.logout{grid-column:1/-1;background:none;color:var(--qd-color-text);border-color:var(--lx-input-line)}button.logout:hover{background:var(--qd-color-surface-alt)}',
      buttons:
        ':host{display:contents}button{padding:8px 10px;font-size:13px}button.primary{background:none;color:var(--qd-color-text);border-color:var(--lx-input-line)}' +
        'button.primary:hover:not(:disabled){background:var(--qd-color-surface-alt)}button.outline-danger{width:100%}',
    },
  };
  function styleShadows() {
    var visit = function (el) {
      if (!el || !el.shadowRoot) return;
      var tag = el.localName;
      var css = SHADOW.card[tag] || (/^qd-instructor-(export|backup|manage)$/.test(tag) ? SHADOW.card.buttons : SHADOW.names[tag] || '');
      if (css) {
        css += 'button:focus-visible,input:focus-visible,.toggle-label:focus-within{outline:3px solid var(--lx-focus);outline-offset:2px}@media print{button{display:none!important}}';
        // Last in adoptedStyleSheets, so equal rules here win over the component's own
        var sheet = el.lxSheet;
        if (!sheet) {
          sheet = el.lxSheet = new CSSStyleSheet();
          el.shadowRoot.adoptedStyleSheets = Array.from(el.shadowRoot.adoptedStyleSheets).concat(sheet);
        }
        if (sheet.lxText !== css) {
          sheet.lxText = css;
          // Land on the new colours at once: the components' own fade would start from theirs
          sheet.replaceSync(css + '*{transition:none!important}');
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              sheet.replaceSync(css);
            });
          });
        }
      }
      $$('qd-instructor-login,qd-instructor-export,qd-instructor-backup,qd-instructor-manage', el.shadowRoot).forEach(visit);
    };
    ['qd-login', 'qd-status', 'qd-instructor'].forEach(function (t) {
      visit($(t));
    });
    $$('qd-student-answers, qd-student-entries', article || document).forEach(visit);
  }

  // ---------------------------------------------------------------- shared furniture

  /** Where the quiz script puts its panels: the template's own setting, pointed at our slot. */
  function panelSlot(where) {
    var slot = h('div.lx-panel', { id: 'lx-panel' });
    where(slot);
    var setting = $('#qd-status-container');
    if (setting) setting.textContent = '#lx-panel';
    return slot;
  }

  function neighbours() {
    var i = COURSE.indexOf(here);
    return i < 0 ? {} : { prev: COURSE[i - 1], next: COURSE[i + 1] };
  }
  function pager() {
    var n = neighbours();
    if (!here) return null;
    var link = function (p, rel, text) {
      return p ? h('a.lx-page-link.lx-' + rel, { href: HOME + p.href, rel: rel }, h('small', null, text), h('span', null, p.title)) : null;
    };
    return h('nav.lx-pager', { 'aria-label': 'Previous and next page' }, link(n.prev, 'prev', 'Previous page'), link(n.next, 'next', 'Next page'));
  }

  /** Little squares, one for each question on a page, filled by result. */
  function squares(p, m) {
    var box = h('span.lx-squares', { 'aria-hidden': 'true' });
    m.marks.forEach(function (s) {
      box.append(h('i', { 'data-state': s }));
    });
    for (var i = 0; i < p.cells; i++) box.append(h('i.lx-cell', { 'data-state': i < m.filled ? 'filled' : 'empty' }));
    return box;
  }
  function figures(p, m) {
    var parts = [];
    if (p.questions) parts.push(m.answered + ' of ' + p.questions + ' answered, ' + m.correct + ' correct');
    if (p.cells) parts.push(m.filled + ' of ' + p.cells + ' fields');
    return parts.join('; ');
  }

  /** Lay the index page's own links out as rows, each with its page's figures beside it. */
  function indexRows(describe) {
    var box = $('.item-list', article);
    if (!box) return;
    box.classList.add('lx-index');
    box.setAttribute('role', 'list');
    $$('a.enterBtn', box).forEach(function (a) {
      var id = a.getAttribute('href').replace(/^.*\//, '').replace(/\.html?$/, '');
      var p = COURSE.filter(function (c) {
        return c.id === id;
      })[0];
      if (!p) return;
      var meta = h('span.lx-row-meta');
      var row = h('div.lx-row', { role: 'listitem' });
      a.replaceWith(row);
      row.append(a, meta);
      onSync(function (who) {
        meta.replaceChildren();
        row.setAttribute('data-kind', kindLabel(p));
        describe(p, meta, who, row);
      });
    });
  }
  /** Give the class figures a place on the index page, for instructors only. */
  function classSection(draw) {
    var box = h('section.lx-class', { 'aria-label': 'The class', hidden: '' });
    onSync(function (who) {
      box.hidden = who !== 'instructor';
      if (box.hidden) return;
      box.replaceChildren();
      if (!students.length) {
        box.append(h('h2', null, 'The class'), h('p.lx-empty', null, 'No student has logged in on this computer yet.'));
        return;
      }
      draw(box);
    });
    return box;
  }
  function table(caption, heads, lines, cls) {
    var tr = h('tr');
    heads.forEach(function (x) {
      tr.append(h('th', { scope: 'col' }, x));
    });
    var tb = h('tbody');
    lines.forEach(function (cells) {
      var r = h('tr');
      cells.forEach(function (c, i) {
        var td = c && c.lxCell ? c.lxCell : h(i ? 'td' : 'th', i ? null : { scope: 'row' }, c);
        r.append(td);
      });
      tb.append(r);
    });
    return h(
      'div.lx-table-scroll',
      { tabindex: '0', role: 'region', 'aria-label': caption },
      h('table.lx-table.' + cls, null, h('caption', null, caption), h('thead', null, tr), tb),
    );
  }

  /** The page's own prose: the paragraphs and notes before the first gram or answer table. */
  function split() {
    var brief = [];
    var grams = [];
    var answers = [];
    Array.prototype.slice.call(body.children).forEach(function (el) {
      if (el.matches('.shortdesc')) return;
      var hasGram = $('table.gram-config', el);
      var hasTable = $('table.qd-quiz, table.qd-analysis, .quizPageBtn', el);
      if (hasGram) grams.push(el);
      else if (hasTable) answers.push(el);
      else (answers.length ? answers : grams.length ? grams : brief).push(el);
    });
    return { brief: brief, grams: grams, answers: answers };
  }
  /**
   * A Next button that checks an uncommitted answer first, so its result is seen before moving
   * on. Pressing the button takes focus from the answer, which is what checks it, so note the
   * state at the press.
   */
  function checkFirst(button, pending, move) {
    var checking = false;
    button.addEventListener('pointerdown', function () {
      checking = pending();
    });
    button.addEventListener('click', function (e) {
      var stay = checking || pending();
      checking = false;
      if (stay) e.preventDefault();
      else move(e);
    });
  }

  // ================================================================ the course map

  /*
   * The whole course is always on the left, with progress on every page. Questions sit two
   * abreast; a gram takes the full width with its analysis and questions side by side below.
   */
  function courseMap() {
    var railItem = inCourse ? courseList() : null;
    markMenu();
    if (kind === 'home') return;

    article.classList.add('lx-map');
    var parts = split();
    var head = h('header.lx-head', null, title);
    parts.brief.forEach(function (el) {
      head.append(el);
    });
    article.prepend(head);
    if (parts.answers.length > 1 || kind === 'gram') {
      var pair = h('div.lx-pair');
      parts.answers.forEach(function (el) {
        pair.append(el);
      });
      body.append(pair);
    }
    if (kind === 'index') {
      var big = h('div.lx-course-bar');
      head.append(big);
      onSync(function (who) {
        big.replaceChildren();
        if (who !== 'student') return;
        var answered = 0;
        var correct = 0;
        var strip = h('div.lx-course-strip', { 'aria-hidden': 'true' });
        COURSE.forEach(function (p) {
          if (!p.questions) return;
          var m = mine(p);
          answered += m.answered;
          correct += m.correct;
          var seg = h('span', { style: 'flex-grow:' + p.questions, title: p.title });
          m.marks.forEach(function (s) {
            seg.append(h('i', { 'data-state': s }));
          });
          strip.append(seg);
        });
        big.append(h('p', null, h('strong', null, answered + ' of ' + TOTAL), ' questions answered, ' + correct + ' correct'), strip);
      });
      indexRows(function (p, meta, who) {
        if (who === 'student' && (p.questions || p.cells)) {
          var m = mine(p);
          meta.append(squares(p, m), h('small', null, figures(p, m)));
        } else meta.append(h('small', null, kindLabel(p) + (p.questions || p.cells ? ', ' + workLabel(p) : '')));
      });
      var scored = COURSE.filter(function (p) {
        return p.questions;
      });
      head.after(
        classSection(function (box) {
          box.append(
            h('h2', null, 'Where the class is getting stuck'),
            h('p', null, 'Share of questions each student got right first time. A dash means nothing answered yet.'),
            table(
              'Right first time, by student and page',
              ['Student'].concat(
                scored.map(function (p) {
                  return h('a', { href: HOME + p.href }, p.title);
                }),
              ),
              students
                .map(function (s) {
                  return [s.name].concat(
                    scored.map(function (p) {
                      var x = theirs(s, p);
                      return heat(x.answered ? x.first / x.answered : null, x.answered < p.questions && x.answered > 0);
                    }),
                  );
                })
                .concat([
                  ['Whole class'].concat(
                    scored.map(function (p) {
                      var f = pageFirst(p);
                      return heat(f.share === null ? null : f.share / 100);
                    }),
                  ),
                ]),
              'lx-matrix',
            ),
            h('p.lx-legend', null, h('i', { 'data-heat': '0' }), 'under 40%', h('i', { 'data-heat': '1' }), '40 to 59%', h('i', { 'data-heat': '2' }), '60 to 79%', h('i', { 'data-heat': '3' }), '80% and over', h('span', null, '* part done')),
          );
        }),
      );
    }
    var nav = pager();
    if (nav) article.append(nav);
    courseSteps(parts, railItem);
  }
  /** Mark the part of the publication this page is in, in Oxygen's top menu. */
  function markMenu() {
    var contents = new URL(CONTENTS, window.location.href).pathname;
    $$('.wh_top_menu a').forEach(function (a) {
      if (a.pathname === window.location.pathname) a.setAttribute('aria-current', 'page');
      else if (inCourse && a.pathname === contents) a.setAttribute('aria-current', 'true');
    });
  }
  /** The left-hand side: every page of the course, then the quiz script's panels. Returns this page's entry. */
  function courseList() {
    var header = $('.wh_header_flex_container');
    var railItem = null;
    var list = h('ol.lx-rail-list');
    header.append(h('nav.lx-rail', { 'aria-label': 'Course' }, h('h2', null, 'Assessment'), list));
    panelSlot(function (slot) {
      header.append(slot);
    });
    COURSE.forEach(function (p) {
      var meta = h('span.lx-rail-meta');
      var mark = h('span.lx-rail-mark', { 'aria-hidden': 'true' });
      var words = sr('');
      var item = h(
        'li',
        null,
        h('a', { href: HOME + p.href, title: p.title, 'aria-current': p === here ? 'page' : null }, mark, h('span.lx-rail-title', null, p.title), meta, words),
      );
      list.append(item);
      if (p === here) railItem = item;
      onSync(function (who) {
        var state = 'none';
        meta.textContent = '';
        words.textContent = '';
        if (who === 'student' && (p.questions || p.cells)) {
          var m = mine(p);
          state = m.done ? 'done' : m.started ? 'part' : 'todo';
          meta.textContent = m.answered + m.filled + '/' + (p.questions + p.cells);
          words.textContent = ', ' + stateWord(m);
        } else if (who === 'instructor' && p.questions) {
          var f = pageFirst(p);
          meta.textContent = f.share === null ? '–' : f.share + '%';
          words.textContent = ' right first time';
        }
        mark.setAttribute('data-state', state);
      });
    });
    return railItem;
  }

  // ================================================================ step by step

  /*
   * The course map, with a student taken through each page one question at a time. The page's
   * steps open out under its name in the course list, and Next carries on into the next page.
   * A gram stays in view, with the step beside it where there is room and beneath it where not.
   * Instructors get the whole answer sheet beside a gram, and otherwise the ordinary course
   * map, as does anyone who asks for the whole page.
   */
  function courseSteps(parts, railItem) {
    if (kind === 'index') return carryOn();
    if (kind !== 'gram' && kind !== 'quiz') return;
    var pair = $('.lx-pair', body);
    var stage = h('div.lx-stage', { tabindex: '0', role: 'region', 'aria-label': 'Current step' });
    body.after(stage);
    if (pair) stage.append(pair);
    else
      parts.answers.forEach(function (el) {
        stage.append(el);
      });
    // The class's analysis entries run long, so an instructor can go straight to either part
    var jumps = h('div.lx-parts', { role: 'group', 'aria-label': 'Go to' });
    parts.answers.forEach(function (el) {
      var head = $('h2', el);
      if (!head) return;
      var move = function () {
        stage.scrollTop += el.getBoundingClientRect().top - stage.getBoundingClientRect().top - jumps.offsetHeight - 14;
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      };
      jumps.append(h('button', { type: 'button', onclick: move }, head.textContent.trim()));
    });
    if (jumps.children.length > 1) stage.prepend(jumps);
    body.classList.add('lx-gram-area');
    if (parts.grams.length) {
      body.setAttribute('tabindex', '0');
      body.setAttribute('role', 'region');
      body.setAttribute('aria-label', 'Gram');
    } else body.hidden = true; // emptied: its parts are in the heading and the stage

    // The analysis is one train of thought, so its fields stay together as one step
    var steps = [];
    if (analysis) steps.push({ el: analysis, box: analysis, label: 'Analysis' });
    rows.forEach(function (row, i) {
      steps.push({ el: row, box: quiz, label: 'Question ' + (i + 1) });
    });
    var holders = parts.answers;

    var list = h('ol.lx-steps', { 'aria-label': 'Steps on this page' });
    steps.forEach(function (s, i) {
      s.mark = h('span.lx-step-mark', { 'aria-hidden': 'true' });
      s.words = sr('');
      s.link = h('button', { type: 'button', title: s.label, onclick: go.bind(null, i, true) }, s.mark, h('span.lx-rail-title', null, s.label), s.words);
      list.append(h('li', null, s.link));
    });
    if (railItem) railItem.append(list);

    var onward = neighbours().next;
    var back = h('button.lx-back', { type: 'button', onclick: function () { go(at - 1, true); } }, 'Back');
    var next = h('button.lx-next-step', { type: 'button' }, 'Next');
    var where = h('p.lx-where', { role: 'status' });
    var whole = h('button.lx-quiet-button', { type: 'button', onclick: function () { keep('bt-steps-whole', whole.lxOn ? '' : '1'); arrange(); } });
    var foot = h('nav.lx-step-foot', { 'aria-label': 'Move through this page' }, back, where, whole, next);
    article.append(foot);
    var fold = h('button.lx-fold.lx-quiet-button', { type: 'button', onclick: function () { keep('bt-rail', slim() ? 'open' : 'slim'); arrange(); } });
    $('.lx-rail').prepend(fold);

    var STEP = 'bt-step-map-' + pageId;
    var at = firstStep();
    checkFirst(
      next,
      function () {
        return steps[at].el.getAttribute('data-state') === 'pending';
      },
      function () {
        if (at < steps.length - 1) go(at + 1, true);
        else window.location.href = onward ? HOME + onward.href : CONTENTS;
      },
    );

    function kept(key) {
      try {
        return window.sessionStorage.getItem(key);
      } catch {
        return null;
      }
    }
    function keep(key, value) {
      try {
        window.sessionStorage.setItem(key, value);
      } catch {
        /* ignore */
      }
    }
    /** Where the student left off, else the first thing not yet done. */
    function firstStep() {
      var stored = kept(STEP);
      if (stored !== null) return Math.min(steps.length - 1, Number(stored) || 0);
      if (!here) return 0;
      var m = mine(here);
      if (analysis && m.filled < here.cells) return 0;
      var open = m.marks.indexOf('empty');
      return open < 0 ? 0 : open + (analysis ? 1 : 0);
    }
    function stepping() {
      return role() === 'student' && !kept('bt-steps-whole');
    }
    /** Fold the list away by itself only where a gram would otherwise be squeezed. */
    function slim() {
      if (role() === 'none') return false;
      var choice = kept('bt-rail');
      if (role() === 'instructor') return kind === 'gram' && choice === 'slim';
      return choice ? choice === 'slim' : kind === 'gram' && window.innerHeight < 1000 && window.innerWidth - 316 < 1190 && stepping();
    }
    function arrange() {
      var on = stepping();
      var narrow = slim();
      var set = document.body.classList;
      // An instructor reads the class's work against the gram, so there the sheet is always beside it
      var marking = role() === 'instructor' && kind === 'gram';
      set.toggle('lx-stepping', on);
      set.toggle('lx-split', on || marking);
      set.toggle('lx-slim', narrow);
      set.toggle('lx-beside', marking || (on && kind === 'gram' && window.innerWidth - (narrow ? 72 : 316) >= 1190));
      fold.hidden = !on && !marking;
      fold.replaceChildren(h('span', { 'aria-hidden': 'true' }, narrow ? '»' : '« '), narrow ? sr('Show list') : 'Hide list');
      foot.hidden = role() !== 'student';
      whole.lxOn = !on;
      whole.textContent = on ? 'Show the whole page' : 'One step at a time';
      [back, next, where].forEach(function (el) {
        el.classList.toggle('lx-off', !on);
      });
      show();
    }
    function go(i, focus) {
      if (!stepping()) return jump(steps[i].el);
      at = Math.max(0, Math.min(steps.length - 1, i));
      keep(STEP, at);
      show();
      stage.scrollTop = 0;
      if (!focus) return;
      var el = steps[at].el;
      ($('.lx-options input:checked, .lx-options input, input.qd-quiz-input, .qd-editable', el) || el).focus({ preventScroll: true });
    }
    function show() {
      var on = stepping();
      steps.forEach(function (s, i) {
        s.el.classList.toggle('lx-off', on && i !== at);
        if (on && i === at) s.link.setAttribute('aria-current', 'step');
        else s.link.removeAttribute('aria-current');
      });
      holders.forEach(function (box) {
        box.classList.toggle('lx-off', on && !(box === steps[at].box || box.contains(steps[at].box)));
      });
      // Keep the current step, and the one after it, in view in the course list
      var rail = $('.lx-rail');
      var box = steps[Math.min(at + 1, steps.length - 1)].link.getBoundingClientRect();
      var frame = rail.getBoundingClientRect();
      if (on && box.bottom > frame.bottom) rail.scrollTop += box.bottom - frame.bottom + 8;
      else if (on && box.top - 80 < frame.top) rail.scrollTop -= frame.top - box.top + 80;
      back.disabled = at === 0;
      where.textContent = steps[at].label + (steps[at].box === quiz ? ' of ' + rows.length : '');
      var last = at === steps.length - 1;
      next.textContent =
        steps[at].el.getAttribute('data-state') === 'pending' ? 'Check answer' : !last ? 'Next' : onward ? 'Next page: ' + onward.title : 'Back to all pages';
    }
    onSync(function (who) {
      if (analysis) {
        var cells = $$('td.interactive', analysis);
        var full = cells.filter(function (c) {
          return c.textContent.trim();
        }).length;
        analysis.setAttribute('data-state', full === cells.length ? 'filled' : full ? 'part' : 'empty');
      }
      steps.forEach(function (s) {
        var state = who === 'student' ? s.el.getAttribute('data-state') : '';
        s.link.setAttribute('data-state', state);
        s.mark.textContent = STATE_MARK[state] || '';
        s.words.textContent = state === 'part' ? ', part filled in' : STATE_TEXT[state] ? ', ' + STATE_TEXT[state] : '';
      });
      arrange();
    });
    window.addEventListener('resize', arrange);
    // The quiz script fetches a student's stored answers just after the login, so work the
    // step out again once they arrive, unless the student has already moved
    var arriving = false;
    document.addEventListener('qd:login', function () {
      arriving = true;
      at = firstStep();
    });
    document.addEventListener('qd:cache-rebuild', function () {
      if (arriving && kept(STEP) === null) at = firstStep();
      arriving = false;
    });
    document.addEventListener('DOMContentLoaded', function () {
      if (railItem) railItem.scrollIntoView({ block: 'nearest' });
    });
  }
  /** The contents page offers the next unfinished page, so the way through starts there too. */
  function carryOn() {
    var line = h('p.lx-carry');
    $('.lx-course-bar').after(line);
    onSync(function (who) {
      line.replaceChildren();
      if (who !== 'student') return;
      var todo = COURSE.filter(function (p) {
        return (p.questions || p.cells) && !mine(p).tried;
      })[0];
      if (todo) line.append(h('a.lx-go', { href: HOME + todo.href }, (mine(todo).started ? 'Carry on with ' : 'Start ') + todo.title));
    });
  }
  function heat(share, part) {
    if (share === null) return { lxCell: h('td', { 'data-heat': 'none' }, '–') };
    var pct = Math.round(share * 100);
    return { lxCell: h('td', { 'data-heat': pct >= 80 ? 3 : pct >= 60 ? 2 : pct >= 40 ? 1 : 0 }, pct + '%' + (part ? '*' : '')) };
  }

  // ================================================================ go

  document.body.classList.add('lx', 'on-' + kind, inCourse ? 'lx-course' : 'lx-plain');
  // No panels outside the course. The quiz script still runs there, so an idle login still ends
  if (!inCourse && $('#qd-status-container')) $('#qd-status-container').textContent = '#lx-panel';
  prepareTables();
  // Someone has logged in, maybe the next student on this computer: forget the last one's
  // place on each page and their "whole page" choice. Before courseMap(), whose own
  // listener then works out this student's first step.
  document.addEventListener('qd:login', function () {
    try {
      Object.keys(window.sessionStorage).forEach(function (key) {
        if (/^bt-step/.test(key)) window.sessionStorage.removeItem(key);
      });
    } catch {
      /* ignore */
    }
  });
  courseMap();

  var instructorView = function (on) {
    return function () {
      document.body.classList.toggle('lx-show-class', on);
      loadClass().then(function () {
        redraw();
      });
    };
  };
  function redraw() {
    rows.forEach(function (row) {
      var key = $('.lx-key', row);
      if (key && row.lxDetail !== undefined) {
        key.remove();
        row.cells[2].innerHTML = row.lxDetail;
      }
    });
    sync();
  }
  document.addEventListener('qd:instructor-show-answers', instructorView(true));
  document.addEventListener('qd:instructor-hide-answers', instructorView(false));
  if (window.sessionStorage.getItem('qd/instructor/showAnswers') === 'true') document.body.classList.add('lx-show-class');
  ['qd:login', 'qd:logout', 'qd:cache-rebuild', 'qd:state-changed', 'qd:answer-saved', 'qd:data-cleared'].forEach(function (name) {
    document.addEventListener(name, function () {
      syncSoon();
      if (name === 'qd:login' || name === 'qd:data-cleared') loadClass().then(redraw);
    });
  });
  if (quiz) new MutationObserver(syncSoon).observe(quiz, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-describedby'] });
  if (analysis) analysis.addEventListener('input', syncSoon);
  if (quiz) quiz.addEventListener('input', syncSoon);
  if (inCourse) new MutationObserver(syncSoon).observe($('#lx-panel'), { childList: true });
  document.addEventListener('DOMContentLoaded', function () {
    sync();
    // The quiz script opens (and on a first visit creates) the database; read it after that
    window.setTimeout(function () {
      if (role() === 'instructor') loadClass().then(redraw);
      sync();
    }, 300);
  });
})();
