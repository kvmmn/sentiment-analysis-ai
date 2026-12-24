/**
 * Saintiment shared app shell — one sticky header for hub / swipe / kept / coding.
 * Mount once; only page content changes under it. Coding routes get a tools sub-nav bar.
 */
(function (global) {
  'use strict';

  var HUB = { key: 'hub', href: '/hub', label: 'هاب وضعیت' };

  var STAGES = [
    { key: 'swipe', num: '۱', label: 'غربالگری', shortLabel: 'غربال', count: '۱٬۸۵۸', href: '/swipe' },
    { key: 'kept', num: '۲', label: 'منتخب‌ها', shortLabel: 'منتخب', count: '۳۹۵', href: '/kept' },
    { key: 'code', num: '۳', label: 'کدگذاری ۵۰', shortLabel: 'کد ۵۰', href: '/code/', stage: 3 },
    { key: 'code80', num: '۴', label: 'کدگذاری ۸۰', shortLabel: 'کد ۸۰', href: '/code-80/', stage: 4 },
    { key: 'book', num: '۵', label: 'دفترچهٔ کد', shortLabel: 'دفترچه', href: '/code-80/codebook' },
    { key: 'space', num: '۶', label: 'فضای کدها', shortLabel: 'فضا', href: '/code-80/space', experimental: true },
  ];

  var SUB = [
    { key: 'studio', label: 'استودیو' },
    { key: 'compare', label: 'مقایسه' },
    { key: 'codes', label: 'نقشهٔ کدها' },
    // Consensus («مثلث») review desk exists only on Stage 4 (coding 80).
    { key: 'review', label: 'جمع‌بندی', icon: 'triangle', only: '/code-80' },
  ];

  /** The sign of the consensus coder «مثلث», in the app accent (review desk tab). */
  function triangleSvg() {
    return (
      '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style="display:block">' +
        '<path d="M8 2.6 14 13H2z" fill="#0f766e" stroke="#0f766e" stroke-width="1.6" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  /** Brand mark: two opposing corner brackets (same geometry as assets/sentiment-ai-logo.png). */
  function hubHomeSvg() {
    return (
      '<svg class="hub-home-mark" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<path fill="currentColor" d="M3.5 3.5H13a1.25 1.25 0 0 1 0 2.5H6V13a1.25 1.25 0 0 1-2.5 0V3.5z"/>' +
        '<path fill="currentColor" d="M20.5 20.5H11a1.25 1.25 0 0 1 0-2.5H18V11a1.25 1.25 0 0 1 2.5 0v9.5z"/>' +
      '</svg>'
    );
  }

  function codingBase(pathname) {
    return String(pathname || '').startsWith('/code-80') ? '/code-80' : '/code';
  }

  function detectActive(pathname) {
    var p = String(pathname || '/').replace(/\/+$/, '') || '/';
    // Root and /hub are the status hub; screening lives at /swipe.
    if (p === '/hub' || p === '/') return 'hub';
    if (p === '/kept') return 'kept';
    if (p === '/swipe') return 'swipe';
    if (p.indexOf('/code-80/codebook') === 0 || p.indexOf('/code/codebook') === 0) return 'book';
    if (p.indexOf('/code-80/space') === 0 || p.indexOf('/code/space') === 0) return 'space';
    if (p.indexOf('/code-80') === 0) return 'code80';
    if (p.indexOf('/code') === 0) return 'code';
    // Unrecognized paths are not screening. Highlighting غربال here made every stray load look selected as stage 1.
    return 'hub';
  }

  function detectSub(pathname) {
    var p = String(pathname || '');
    if (p.indexOf('/review') !== -1) return 'review';
    if (/\/codes\/?$/.test(p) || p.indexOf('/codes') !== -1) return 'codes';
    if (/\/compare\/?$/.test(p) || p.indexOf('/compare') !== -1) return 'compare';
    if (p.indexOf('/code') === 0) return 'studio';
    return null;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stageHtml(active) {
    return STAGES.map(function (st) {
      var on = st.key === active;
      var bits = [];
      if (st.num) bits.push('<span class="stage-num">' + esc(st.num) + '</span>');
      // Dual labels: full on wide screens, short on narrow (CSS toggles .stage-label-*).
      bits.push(
        '<span class="stage-label">' +
          '<span class="stage-label-full">' + esc(st.label) + '</span>' +
          '<span class="stage-label-short">' + esc(st.shortLabel || st.label) + '</span>' +
        '</span>'
      );
      if (st.count) bits.push('<span class="stage-cnt">' + esc(st.count) + '</span>');
      var attrs = ' class="stage-tab' + (st.experimental ? ' stage-tab-exp' : '') + (on ? ' stage-tab-on on' : '') + '" href="' + esc(st.href) + '" data-nav="' + esc(st.key) + '"' +
        ' title="' + esc(st.experimental ? st.label + ' (آزمایشی)' : st.label) + '"';
      if (st.stage) attrs += ' data-stage="' + st.stage + '"';
      if (on) attrs += ' aria-current="page"';
      return '<a' + attrs + '>' + bits.join(' ') + '</a>';
    }).join(' '); // spaces between anchors prevent Persian letter-joining across links
  }

  function subHtml(base, activeSub) {
    return SUB.filter(function (s) { return !s.only || s.only === base; }).map(function (s) {
      var href = s.key === 'studio' ? base + '/' : base + '/' + s.key;
      var on = s.key === activeSub;
      return (
        '<a class="sub-tab' + (on ? ' sub-tab-on' : '') + '" data-sub="' + esc(s.key) + '" href="' + esc(href) + '"' +
        (s.icon ? ' title="' + esc(s.label) + '" aria-label="' + esc(s.label) + '"' : '') +
        (on ? ' aria-current="page"' : '') + '>' + (s.icon === 'triangle' ? triangleSvg() : esc(s.label)) + '</a>'
      );
    }).join(' ');
  }

  function hubHomeHtml(active) {
    var on = active === HUB.key;
    return (
      '<a href="' + esc(HUB.href) + '" class="hub-home' + (on ? ' hub-home-on' : '') + '" data-nav="' + esc(HUB.key) + '"' +
      ' title="' + esc(HUB.label) + '" aria-label="' + esc(HUB.label) + '"' +
      (on ? ' aria-current="page"' : '') + '>' + hubHomeSvg() + '</a>'
    );
  }

  function headerHtml(opts) {
    var active = opts.active || detectActive(location.pathname);
    var logout = opts.logout
      ? '<div class="shell-actions"><button type="button" class="shell-logout" data-shell-logout>خروج</button></div>'
      : '';
    return (
      '<header class="global-header" id="appNav" data-saintiment-shell>' +
        hubHomeHtml(active) +
        '<span class="nav-div" aria-hidden="true"></span>' +
        '<nav class="stage-nav" aria-label="مراحل پروژه">' + stageHtml(active) + '</nav>' +
        logout +
      '</header>'
    );
  }

  function toolsHtml(opts) {
    if (!opts.codingSubnav) return '';
    var base = opts.codingBase || codingBase(location.pathname);
    var activeSub = opts.codingSubnav === true ? detectSub(location.pathname) : opts.codingSubnav;
    return (
      '<nav class="tools-subnav" data-saintiment-tools aria-label="نماهای این مرحله">' +
        '<div class="sub-nav">' + subHtml(base, activeSub) + '</div>' +
      '</nav>'
    );
  }

  function bindLogout(root, opts) {
    var btn = root.querySelector('[data-shell-logout]');
    if (!btn || !opts.logout) return;
    btn.addEventListener('click', function () {
      if (typeof opts.logout === 'function') {
        opts.logout();
        return;
      }
      var url = typeof opts.logout === 'string' ? opts.logout : opts.logout.url;
      if (!url) return;
      fetch(url, { method: 'POST', credentials: 'same-origin' }).finally(function () {
        if (opts.onLoggedOut) opts.onLoggedOut();
        else location.assign('/hub');
      });
    });
  }

  // Scroll the tab strip only. Scrolling the anchor itself follows its href on some mobile
  // browsers (the غربال tab points at /swipe), so a load could leave the page the user opened.
  function revealStageTab(a) {
    if (!a || !a.closest) return;
    var nav = a.closest('.stage-nav');
    if (!nav || typeof nav.getBoundingClientRect !== 'function') return;
    var navRect = nav.getBoundingClientRect();
    var tabRect = a.getBoundingClientRect();
    if (!navRect.width || !tabRect.width) return;
    var delta = 0;
    if (tabRect.left < navRect.left) delta = tabRect.left - navRect.left - 8;
    else if (tabRect.right > navRect.right) delta = tabRect.right - navRect.right + 8;
    if (!delta || typeof nav.scrollBy !== 'function') return;
    nav.scrollBy({ left: delta, top: 0 });
  }

  function setActiveOn(root, active, tools) {
    if (!root) return;
    root.querySelectorAll('.stage-tab').forEach(function (a) {
      var on = a.getAttribute('data-nav') === active;
      a.classList.toggle('stage-tab-on', on);
      a.classList.toggle('on', on);
      if (on) {
        a.setAttribute('aria-current', 'page');
        revealStageTab(a);
      } else {
        a.removeAttribute('aria-current');
      }
    });
    var home = root.querySelector('.hub-home');
    if (home) {
      var homeOn = active === HUB.key;
      home.classList.toggle('hub-home-on', homeOn);
      if (homeOn) home.setAttribute('aria-current', 'page');
      else home.removeAttribute('aria-current');
    }
    // Keep tools sub-tabs in sync when the mount root still holds the tools bar.
    var toolsRoot = tools || (root.parentNode && root.parentNode.querySelector
      ? root.parentNode.querySelector('[data-saintiment-tools]')
      : null);
    if (toolsRoot) {
      var path = '';
      try {
        var loc = (typeof globalThis !== 'undefined' && globalThis.location) || null;
        path = loc && loc.pathname ? String(loc.pathname) : '';
      } catch (e) { path = ''; }
      var activeSub = detectSub(path) || 'studio';
      toolsRoot.querySelectorAll('.sub-tab').forEach(function (a) {
        var key = a.getAttribute('data-sub');
        if (!key) return;
        var on = key === activeSub;
        a.classList.toggle('sub-tab-on', on);
        if (on) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    }
  }

  function setHidden(root, tools, hidden) {
    if (root) root.classList.toggle('shell-hidden', !!hidden);
    if (tools) tools.classList.toggle('shell-hidden', !!hidden);
  }

  function mount(target, options) {
    var opts = options || {};
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) throw new Error('SaintimentShell: mount target not found');

    var active = opts.active || detectActive(location.pathname);
    var showTools = !!opts.codingSubnav;
    el.innerHTML = headerHtml({ active: active, logout: opts.logout }) + (showTools ? toolsHtml(opts) : '');

    var header = el.querySelector('[data-saintiment-shell]');
    var tools = el.querySelector('[data-saintiment-tools]');
    bindLogout(el, opts);
    setActiveOn(header, active, tools);
    if (opts.hidden) setHidden(header, tools, true);

    var api = {
      el: el,
      header: header,
      tools: tools,
      setActive: function (key) { setActiveOn(header, key, tools); },
      setHidden: function (hidden) { setHidden(header, tools, hidden); },
      setCodingSubnav: function (activeSub) {
        if (!tools) return;
        var base = opts.codingBase || codingBase(location.pathname);
        tools.innerHTML = '<div class="sub-nav">' + subHtml(base, activeSub) + '</div>';
      },
    };
    el._saintimentShell = api;
    return api;
  }

  /** Infer mount options from the current path (static coding / hub pages). */
  function autoOptions(extra) {
    var active = detectActive(location.pathname);
    var coding = active === 'code' || active === 'code80';
    var opts = Object.assign({
      active: active,
      codingSubnav: coding ? (detectSub(location.pathname) || 'studio') : false,
      codingBase: coding ? codingBase(location.pathname) : undefined,
    }, extra || {});
    return opts;
  }

  global.SaintimentShell = {
    HUB: HUB,
    STAGES: STAGES,
    mount: mount,
    detectActive: detectActive,
    detectSub: detectSub,
    codingBase: codingBase,
    autoOptions: autoOptions,
    headerHtml: headerHtml,
    toolsHtml: toolsHtml,
  };
})(typeof window !== 'undefined' ? window : globalThis);
