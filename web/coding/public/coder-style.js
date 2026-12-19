/* Coder identity without hue: one mark per coder, the same everywhere.
   Morteza (1) solid dark line · Iman (2) dashed line · Kaveh (3) wavy light line · مثلث (4) green tint (the app accent).
   Used by compare.html and codes.html; the Studio home cards repeat the .cs-name rules in its own CSS. */
(function () {
  var ACCENT = '#0f766e';
  var WAVE = "url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%278%27 height=%274%27%3E%3Cpath d=%27M0 3 Q2 0 4 2 T8 1.5%27 fill=%27none%27 stroke=%27%236b7280%27 stroke-width=%271.5%27/%3E%3C/svg%3E')";

  // Background layers for highlighted text; the span has padding-bottom: 14px (see .s in compare.html).
  var LAYER = {
    1: { img: 'linear-gradient(#181b20,#181b20)', size: '100% 2.5px', pos: '0 calc(100% - 10px)', rep: 'no-repeat' },
    2: { img: 'repeating-linear-gradient(90deg,#3f4653 0 6px,transparent 6px 10px)', size: '100% 2px', pos: '0 calc(100% - 5.5px)', rep: 'no-repeat' },
    3: { img: WAVE, size: '8px 4px', pos: '0 100%', rep: 'repeat-x' },
    4: { img: 'linear-gradient(rgba(15,118,110,.15),rgba(15,118,110,.15))', size: '100% calc(100% - 14px)', pos: '0 0', rep: 'no-repeat' }
  };

  function textStyle(coderIds) {
    var L = coderIds.filter(function (id) { return LAYER[id]; }).sort();
    if (!L.length) return '';
    var g = function (k) { return L.map(function (id) { return LAYER[id][k]; }).join(','); };
    return 'background-image:' + g('img') + ';background-size:' + g('size') + ';background-position:' + g('pos') + ';background-repeat:' + g('rep');
  }

  // Short sample of a coder's mark (ledger rows, lists).
  function mark(id, title) {
    return '<span class="cs-mark cs-m' + id + '" aria-hidden="true"' + (title ? ' title="' + String(title).replace(/"/g, '&quot;') + '"' : '') + '></span>';
  }
  // A coder's name drawn with their mark. `label` must already be escaped.
  function nameTag(id, label) {
    return '<span class="cs-name cs-n' + id + '">' + label + '</span>';
  }

  function badge(kind) {
    var B = { agree: ['✓', 'هم‌نظر'], partial: ['◐', 'بخشی مشترک'], differ: ['≠', 'متفاوت'], one: ['○', 'فقط یک نفر'] }[kind];
    return B ? '<span class="cs-badge cs-' + kind + '"><b aria-hidden="true">' + B[0] + '</b> ' + B[1] + '</span>' : '';
  }

  var css = [
    '.cs-name{text-underline-offset:6px;text-decoration-skip-ink:none}',
    '.cs-n1{text-decoration:underline solid #181b20 2.5px}',
    '.cs-n2{text-decoration:underline dashed #3f4653 2px}',
    '.cs-n3{text-decoration:underline wavy #6b7280 1.5px}',
    '.cs-n4{background:rgba(15,118,110,.15);color:' + ACCENT + ';border-radius:3px;padding:0 5px}',
    '.cs-mark{display:inline-block;width:20px;height:8px;flex:none;vertical-align:middle;background-position:0 50%;background-repeat:no-repeat}',
    '.cs-m1{background-image:linear-gradient(#181b20,#181b20);background-size:100% 2.5px}',
    '.cs-m2{background-image:repeating-linear-gradient(90deg,#3f4653 0 6px,transparent 6px 10px);background-size:100% 2px}',
    '.cs-m3{background-image:' + WAVE + ';background-size:8px 4px;background-repeat:repeat-x}',
    '.cs-m4{background:rgba(15,118,110,.25);border-radius:2px;height:12px}',
    '.cs-badge{display:inline-block;font-size:11px;line-height:18px;padding:0 7px;border-radius:9px;white-space:nowrap;background:#f1efe9;color:#5f6672}',
    '.cs-badge b{font-weight:700}',
    '.cs-agree{background:#e7f3ef;color:#0f5a4f}.cs-partial{background:#eef0f4;color:#3f4653}.cs-differ{background:#fbeee8;color:#9a3412}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  window.CoderStyle = { ACCENT: ACCENT, textStyle: textStyle, mark: mark, nameTag: nameTag, badge: badge };
})();
