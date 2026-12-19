/* Coder identity without hue: each coder has a shape, a line pattern and a lightness.
   Used by compare.html and codes.html. Fixed order: Morteza (1), Iman (2), Kaveh (3), مثلث (4). */
(function () {
  var INK = { 1: '#181b20', 2: '#3f4653', 3: '#6b7280', 4: '#181b20' };

  function shape(id, size) {
    var s = size || 12, c = INK[id] || '#6b7280';
    var body = {
      1: '<circle cx="6" cy="6" r="4.6" fill="' + c + '"/>',
      2: '<rect x="1.6" y="1.6" width="8.8" height="8.8" fill="none" stroke="' + c + '" stroke-width="1.5"/><rect x="4.9" y="4.9" width="2.2" height="2.2" fill="' + c + '"/>',
      3: '<path d="M6 .9 11.1 6 6 11.1.9 6Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>',
      4: '<defs><pattern id="ht' + s + '" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.2" height="2.6" fill="' + c + '"/></pattern></defs>' +
         '<path d="M6 1.2 11 10.6H1Z" fill="url(#ht' + s + ')" stroke="' + c + '" stroke-width="1.3" stroke-linejoin="round"/>'
    }[id] || '<circle cx="6" cy="6" r="4" fill="none" stroke="' + c + '"/>';
    return '<svg class="cs-shape" width="' + s + '" height="' + s + '" viewBox="0 0 12 12" aria-hidden="true">' + body + '</svg>';
  }

  var WAVE = "url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%278%27 height=%274%27%3E%3Cpath d=%27M0 3 Q2 0 4 2 T8 1.5%27 fill=%27none%27 stroke=%27%236b7280%27 stroke-width=%271.4%27/%3E%3C/svg%3E')";
  var HATCH = 'repeating-linear-gradient(45deg,rgba(24,27,32,.13) 0 1.6px,transparent 1.6px 5px)';

  // Background layers for one coder, positioned from the bottom of a text span with padding-bottom.
  var LAYER = {
    1: { img: 'linear-gradient(#181b20,#181b20)', size: '100% 3px', pos: '0 calc(100% - 13px)', rep: 'no-repeat' },
    2: { img: 'linear-gradient(#3f4653 0 1.2px,transparent 1.2px 3.4px,#3f4653 3.4px 4.6px)', size: '100% 4.6px', pos: '0 calc(100% - 6.5px)', rep: 'no-repeat' },
    3: { img: WAVE, size: '8px 4px', pos: '0 100%', rep: 'repeat-x' },
    4: { img: HATCH, size: '100% calc(100% - 17px)', pos: '0 0', rep: 'no-repeat' }
  };

  // Inline style for a run of text covered by the given coders.
  function textStyle(coderIds) {
    var L = coderIds.filter(function (id) { return LAYER[id]; }).sort();
    if (!L.length) return '';
    var g = function (k) { return L.map(function (id) { return LAYER[id][k]; }).join(','); };
    return 'background-image:' + g('img') + ';background-size:' + g('size') + ';background-position:' + g('pos') + ';background-repeat:' + g('rep');
  }

  // Small sample of a coder's line, for chips, the help popover and ledger rows.
  var SAMPLE = { 1: ['100% 3px', 'no-repeat'], 2: ['100% 4.6px', 'no-repeat'], 3: ['8px 4px', 'repeat-x'], 4: ['100% 100%', 'no-repeat'] };
  function line(id) {
    if (!LAYER[id]) return '';
    return '<span class="cs-line" aria-hidden="true" style="background-image:' + LAYER[id].img + ';background-size:' + SAMPLE[id][0] +
      ';background-repeat:' + SAMPLE[id][1] + ';background-position:0 50%"></span>';
  }

  function badge(kind) {
    var B = {
      agree: ['✓', 'هم‌نظر'], partial: ['◐', 'بخشی مشترک'], differ: ['≠', 'متفاوت'], one: ['○', 'فقط یک نفر']
    }[kind];
    return B ? '<span class="cs-badge cs-' + kind + '"><b aria-hidden="true">' + B[0] + '</b> ' + B[1] + '</span>' : '';
  }

  window.CoderStyle = { INK: INK, shape: shape, line: line, textStyle: textStyle, badge: badge };
})();
