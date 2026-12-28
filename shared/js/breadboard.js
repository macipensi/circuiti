/* Disegno condiviso della breadboard (stile piatto, ispirato ai simulatori didattici).
 * Script classico: espone window.CircuitBoard, così funziona anche nelle app a file singolo.
 * Le classi bb-* servono all'alto contrasto (temi-app.css), dove la breadboard è nera.
 * Geometria: viewBox 660x470, 10 righe, fori con gli stessi identificativi delle app. */
(function (root) {
  'use strict';

  var NUM_ROWS = 10;
  var VIEWBOX = '0 0 660 470';
  var COL_X = {
    'L+': 62, 'L-': 98,
    a: 168, b: 202, c: 236, d: 270, e: 304,
    f: 366, g: 400, h: 434, i: 468, j: 502,
    'R+': 572, 'R-': 608
  };
  function rowY(row) { return 76 + (row - 1) * 37; }

  var C = {
    body: '#ececec', bodyStroke: '#d6d6d6',
    panel: '#f1f1f1', panelStroke: '#dcdcdc',
    channel: '#dddddd', channelStroke: '#cfcfcf',
    plus: '#c8102e', minus: '#222222', text: '#2f2f2f'
  };
  var FONT = "font-family=\"Inter, system-ui, sans-serif\"";

  // Corpo, pannelli, solco, simboli dei binari, lettere e numeri (senza fori).
  function staticMarkup() {
    var p = [];
    p.push('<rect class="bb-corpo" x="14" y="12" width="632" height="446" rx="16" fill="' + C.body + '" stroke="' + C.bodyStroke + '" stroke-width="2"/>');
    // pannelli: binario sinistro, blocco sinistro, blocco destro, binario destro
    [[34, 92], [132, 190], [348, 190], [544, 92]].forEach(function (b) {
      p.push('<rect class="bb-pannello" x="' + b[0] + '" y="26" width="' + b[1] + '" height="418" rx="8" fill="' + C.panel + '" stroke="' + C.panelStroke + '" stroke-width="1.2"/>');
    });
    // solco centrale
    p.push('<rect class="bb-solco" x="325" y="14" width="20" height="442" fill="' + C.channel + '"/>');
    p.push('<line class="bb-solco" x1="325" y1="14" x2="325" y2="456" stroke="' + C.channelStroke + '" stroke-width="1"/>');
    p.push('<line class="bb-solco" x1="345" y1="14" x2="345" y2="456" stroke="' + C.channelStroke + '" stroke-width="1"/>');
    // linee dei binari: rossa (+) a sinistra, scura (−) a destra
    [[46, C.plus], [114, C.minus], [556, C.plus], [624, C.minus]].forEach(function (l) {
      p.push('<line class="' + (l[1] === C.plus ? 'bb-piu' : 'bb-meno') + '" x1="' + l[0] + '" y1="62" x2="' + l[0] + '" y2="426" stroke="' + l[1] + '" stroke-width="2" stroke-linecap="round"/>');
    });
    // simboli + e −
    [['L+', '+', C.plus], ['L-', '−', C.minus], ['R+', '+', C.plus], ['R-', '−', C.minus]].forEach(function (s) {
      p.push('<text class="' + (s[2] === C.plus ? 'bb-piu' : 'bb-meno') + '" x="' + COL_X[s[0]] + '" y="52" text-anchor="middle" font-size="26" font-weight="300" fill="' + s[2] + '" ' + FONT + '>' + s[1] + '</text>');
    });
    // lettere delle colonne
    ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].forEach(function (c) {
      p.push('<text class="bb-scritta" x="' + COL_X[c] + '" y="48" text-anchor="middle" font-size="18" font-weight="300" fill="' + C.text + '" ' + FONT + '>' + c + '</text>');
    });
    // numeri di riga ai lati esterni dei due blocchi
    for (var r = 1; r <= NUM_ROWS; r++) {
      [144, 524].forEach(function (x) {
        p.push('<text class="bb-scritta" x="' + x + '" y="' + (rowY(r) + 5) + '" text-anchor="middle" font-size="14" font-weight="400" fill="' + C.text + '" ' + FONT + '>' + r + '</text>');
      });
    }
    return p.join('');
  }

  // Singolo foro: alone chiaro, anello grigio con metà in ombra, centro scuro.
  function holeGlyph(x, y) {
    return '<circle class="bb-foro-alone" cx="' + x + '" cy="' + y + '" r="8" fill="#ffffff" opacity="0.85"/>' +
      '<circle class="bb-foro-anello" cx="' + x + '" cy="' + y + '" r="6" fill="#d2d2d2"/>' +
      '<path class="bb-foro-ombra" d="M ' + x + ' ' + (y - 6) + ' A 6 6 0 0 1 ' + x + ' ' + (y + 6) + ' Z" fill="#bcbcbc"/>' +
      '<circle class="bb-foro-centro" cx="' + x + '" cy="' + y + '" r="3.4" fill="#2b2b2b"/>';
  }

  root.CircuitBoard = { NUM_ROWS: NUM_ROWS, VIEWBOX: VIEWBOX, COL_X: COL_X, rowY: rowY, staticMarkup: staticMarkup, holeGlyph: holeGlyph };
})(typeof window !== 'undefined' ? window : globalThis);
