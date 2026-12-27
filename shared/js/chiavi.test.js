/* Circuiti usa solo chiavi proprie, mai quelle di Logica Lab (stesso indirizzo, stesso localStorage): node shared/js/chiavi.test.js
   Da lanciare dopo ogni sincronizzazione di shared/core/ e dopo ogni pezzo passato al nucleo. Carica gli script nell'ordine scritto
   nella pagina di ogni app: i file comuni possono essere copie (shared/core/), arrivare dal nucleo dal vivo, o un po' e un po'.
   Quelli dal vivo si prendono dalla cartella `nucleo` accanto a `circuiti`, se c'è (così si provano anche le modifiche non pubblicate),
   altrimenti dal sito (serve la rete). Se non si trovano, il test fallisce. */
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

const COMUNI = ['levels.js', 'messages.js', 'session.js', 'tiles-core.js'];
const NUCLEO = 'https://prof-pedrelli.github.io/nucleo/', NUCLEO_QUI = path.join(ROOT, '..', 'nucleo');
const qui = fs.existsSync(NUCLEO_QUI), scaricati = {};
const daRete = f => /^(https?:)?\/\//.test(f);
/* Il nome del file comune, se `f` è la copia in shared/core/ o l'originale nel nucleo; altrimenti ''. */
function comune(f) {
  const nome = f.split(/[\\/]/).pop();
  const suo = f === path.join(ROOT, 'shared', 'core', nome) || (f.startsWith(NUCLEO) && /^v\d+\/js\/[^/]+$/.test(f.slice(NUCLEO.length)));
  return suo && COMUNI.includes(nome) ? nome : '';
}
async function leggi(f) {
  if (!daRete(f)) return fs.readFileSync(f, 'utf8');
  if (qui) return fs.readFileSync(path.join(NUCLEO_QUI, f.slice(NUCLEO.length)), 'utf8');
  if (!(f in scaricati)) {
    const r = await fetch(f, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('risposta ' + r.status);
    scaricati[f] = await r.text();
  }
  return scaricati[f];
}

async function provaApp(app) {
  const dir = path.join(ROOT, 'apps', app);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const script = [...html.matchAll(/<script src="([^"]+)"/g)].map(x => daRete(x[1]) ? x[1] : path.resolve(dir, x[1]));
  const estranei = script.filter(f => daRete(f) && !f.startsWith(NUCLEO));
  ck(!estranei.length, app + ': script da un indirizzo che non è il nucleo: ' + estranei);
  const volte = COMUNI.map(c => script.filter(f => comune(f) === c).length);
  COMUNI.forEach((c, i) => ck(volte[i] === 1, app + ': ' + c + ' va caricato una volta sola, dalla copia o dal nucleo (ora ' + volte[i] + ')'));
  const suite = script.indexOf(path.join(ROOT, 'shared', 'js', 'suite.js'));
  ck(suite >= 0 && suite < script.findIndex(f => comune(f) === 'session.js'), app + ': suite.js va caricato prima di session.js');
  if (volte.some(v => v !== 1)) return;   // senza i file comuni il resto non si può provare

  const daCaricare = script.filter(f => comune(f) || /shared[\\/]js[\\/](suite|suite-registry|level-hints)\.js$/.test(f)), testi = [];
  for (const f of daCaricare) {
    try { testi.push(await leggi(f)); }
    catch (e) { return ck(false, app + ': non riesco a leggere ' + f + (daRete(f) ? (qui ? ' dalla cartella ' + NUCLEO_QUI : ' dal sito') : '') + ' (' + e.message + ')'); }
  }
  const vivi = daCaricare.filter(daRete).map(comune);
  console.log(app + ': ' + (vivi.length ? 'dal nucleo ' + (qui ? '(cartella accanto)' : '(sito pubblicato)') + ' ' + vivi.join(', ') : 'usa solo le copie'));

  const ora = Date.now();
  const altrui = { id: 'll', title: 'Sessione LL', name: '', goal: { type: 'libera' }, startedAt: ora, lastActive: ora, activeMs: 0, entries: [] };
  const datiLL = { 'logicalab.sessions.v2': JSON.stringify({ sessions: [altrui], last: 'll' }), 'logicalab.sessions.count.v1': '{}' };
  const schedaLL = { 'logicalab.session.tab': 'll', 'logicalab.hints.v1': '{"warned":{"x":1}}' };
  const loc = archivio(datiLL), tab = archivio(schedaLL);
  const ctx = { localStorage: loc, sessionStorage: tab, CustomEvent: function (t) { this.type = t; }, addEventListener() {}, setInterval() { return 0; },
    document: { hidden: false, addEventListener() {}, dispatchEvent() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  daCaricare.forEach((f, i) => vm.runInContext(testi[i], ctx, { filename: f }));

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
}

/* Nessuna chiave «logicalab.» scritta a mano nel codice di Circuiti (gli eventi «logicalab:…» non sono salvataggi). */
function js(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? js(path.join(dir, e.name)) : /\.(js|html)$/.test(e.name) && !/\.test\.js$/.test(e.name) ? [path.join(dir, e.name)] : []);
}
[...js(path.join(ROOT, 'shared')), ...js(path.join(ROOT, 'apps')), path.join(ROOT, 'index.html'), path.join(ROOT, 'apps.js')].forEach(f =>
  ck(!/['"`]logicalab\./.test(fs.readFileSync(f, 'utf8')), path.relative(ROOT, f) + ': chiave «logicalab.» scritta nel codice'));

(async function () {
  for (const app of ['01-breadboard-trainer', '02-breadboard-connector']) await provaApp(app);
  console.log(ko ? ko + ' KO su ' + n : 'OK ' + n + ' controlli sulle chiavi');
  process.exitCode = ko ? 1 : 0;
})();
