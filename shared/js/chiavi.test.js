/* Circuiti usa solo chiavi proprie, mai quelle di Logica Lab (stesso indirizzo, stesso localStorage): node shared/js/chiavi.test.js
   Da lanciare dopo ogni sincronizzazione di shared/core/. Carica gli script nell'ordine scritto nella pagina di ogni app. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
let ko = 0, n = 0;
function ck(c, m) { n++; if (!c) { ko++; console.log('KO:', m); } }

/* Un archivio che annota ogni chiave letta, scritta o tolta. */
function archivio(iniziale) {
  const m = Object.assign({}, iniziale), usate = new Set();
  return { m, usate,
    getItem: k => { usate.add(k); return k in m ? m[k] : null; },
    setItem: (k, v) => { usate.add(k); m[k] = String(v); },
    removeItem: k => { usate.add(k); delete m[k]; } };
}
const diLogicaLab = k => /^logicalab/.test(k);

['01-breadboard-trainer', '02-breadboard-connector'].forEach(function (app) {
  const dir = path.join(ROOT, 'apps', app);
  const script = [...fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(x => path.resolve(dir, x[1]));
  const pos = f => script.indexOf(path.join(ROOT, 'shared', f));
  ck(pos('js/suite.js') >= 0 && pos('js/suite.js') < pos('core/session.js'), app + ': suite.js va caricato prima di session.js');

  const ora = Date.now();
  const altrui = { id: 'll', title: 'Sessione LL', name: '', goal: { type: 'libera' }, startedAt: ora, lastActive: ora, activeMs: 0, entries: [] };
  const datiLL = { 'logicalab.sessions.v2': JSON.stringify({ sessions: [altrui], last: 'll' }), 'logicalab.sessions.count.v1': '{}' };
  const schedaLL = { 'logicalab.session.tab': 'll', 'logicalab.hints.v1': '{"warned":{"x":1}}' };
  const loc = archivio(datiLL), tab = archivio(schedaLL);
  const ctx = { localStorage: loc, sessionStorage: tab, CustomEvent: function (t) { this.type = t; }, addEventListener() {}, setInterval() { return 0; },
    document: { hidden: false, addEventListener() {}, dispatchEvent() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  script.filter(f => /shared[\\/](core[\\/]|js[\\/](suite|suite-registry|level-hints)\.js$)/.test(f))
    .forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }));

  const S = ctx.LogicaLab.session, id = ctx.LogicaLab.apps[0].id;
  ck(S.list().length === 0, app + ': la sessione di Logica Lab non si deve vedere');
  const s1 = S.start({ name: 'Prova' });
  S.record({ app: id, appTitle: 'T', level: '1', solved: true });
  S.pause(); S.switchTo(s1); S.conclude(); S.remove(s1);
  S.start({ name: 'Prova' });
  S.record({ app: id, appTitle: 'T', level: '1', solved: true });
  ctx.LogicaLab.levelHints.init({ appId: id });
  ck(S.list().length === 1 && S.summary().total === 1, app + ': la sessione di Circuiti funziona');

  const usate = [...loc.usate, ...tab.usate];
  ck(usate.includes('circuiti.sessions.v2') && usate.includes('circuiti.session.tab') && usate.includes('circuiti.hints.v1'), app + ': chiavi attese, usate ' + usate);
  ck(!usate.some(diLogicaLab), app + ': usa chiavi di Logica Lab: ' + usate.filter(diLogicaLab));
  ck([[datiLL, loc], [schedaLL, tab]].every(([d, a]) => Object.keys(d).every(k => a.m[k] === d[k])), app + ': i dati di Logica Lab restano intatti');
});

/* Nessuna chiave «logicalab.» scritta a mano nel codice di Circuiti (gli eventi «logicalab:…» non sono salvataggi). */
function js(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? js(path.join(dir, e.name)) : /\.(js|html)$/.test(e.name) && !/\.test\.js$/.test(e.name) ? [path.join(dir, e.name)] : []);
}
[...js(path.join(ROOT, 'shared')), ...js(path.join(ROOT, 'apps')), path.join(ROOT, 'index.html'), path.join(ROOT, 'apps.js')].forEach(f =>
  ck(!/['"`]logicalab\./.test(fs.readFileSync(f, 'utf8')), path.relative(ROOT, f) + ': chiave «logicalab.» scritta nel codice'));

console.log(ko ? ko + ' KO su ' + n : 'OK ' + n + ' controlli sulle chiavi');
process.exit(ko ? 1 : 0);
