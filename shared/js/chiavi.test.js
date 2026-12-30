/* Circuiti usa solo chiavi proprie, mai quelle di Logica Lab (stesso indirizzo, stesso localStorage): node shared/js/chiavi.test.js
   Da lanciare dopo ogni modifica che tocca gli script delle pagine o i file comuni nel nucleo. Carica gli script nell'ordine scritto
   nelle pagine delle app 01 e 02. I file comuni devono arrivare dal nucleo: se una pagina qualsiasi ne carica una copia, il test fallisce.
   Si prendono dalla cartella `nucleo` accanto a `circuiti`, se c'è (così si provano anche le modifiche non pubblicate),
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
    get length() { return Object.keys(m).length; },
    key: i => Object.keys(m)[i],
    getItem: k => { usate.add(k); return k in m ? m[k] : null; },
    setItem: (k, v) => { usate.add(k); m[k] = String(v); },
    removeItem: k => { usate.add(k); delete m[k]; } };
}
const diLogicaLab = k => /^logicalab/.test(k);

const COMUNI = ['settings.js', 'levels.js', 'messages.js', 'session.js', 'tiles-core.js'];
/* La parte visibile delle sessioni: qui si controlla solo che arrivi dal nucleo; l'ordine è in temi.test.js. */
const VISIBILI = ['certificate.js', 'session-text.js', 'session-sound.js', 'session-ui.js', 'time-bar.js', 'tiles.js', 'level-hints.js', 'grade-info.js',
  'suite-elenco.js', 'lesson-key.js', 'activity.js'], TUTTI = [...COMUNI, ...VISIBILI];
const NUCLEO = 'https://macipensi.github.io/nucleo/', NUCLEO_QUI = path.join(ROOT, '..', 'nucleo');
const qui = fs.existsSync(NUCLEO_QUI), scaricati = {};
const daRete = f => /^(https?:)?\/\//.test(f);
const nomeDi = f => f.split(/[\\/]/).pop().replace(/[?#].*$/, '');
/* Il nome del file comune, se `f` è l'originale nel nucleo; altrimenti ''. */
function comune(f) {
  const suo = f.startsWith(NUCLEO) && /^v\d+\/js\/[^/]+$/.test(f.slice(NUCLEO.length));
  return suo && TUTTI.includes(nomeDi(f)) ? nomeDi(f) : '';
}
/* Gli script di una pagina, nell'ordine: indirizzo se vengono dalla rete, altrimenti percorso completo. */
function scriptDi(pagina) {
  const html = fs.readFileSync(path.join(ROOT, pagina), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  return [...html.matchAll(/<script\b[^>]*?\ssrc=["']([^"']+)["']/g)].map(x => daRete(x[1]) ? x[1] : path.resolve(ROOT, path.dirname(pagina), x[1]));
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
  const script = scriptDi('apps/' + app + '/index.html');
  const estranei = script.filter(f => daRete(f) && !f.startsWith(NUCLEO));
  ck(!estranei.length, app + ': script da un indirizzo che non è il nucleo: ' + estranei);
  const volte = COMUNI.map(c => script.filter(f => comune(f) === c).length);
  COMUNI.forEach((c, i) => ck(volte[i] === 1, app + ': ' + c + ' va caricato una volta sola, dal nucleo (ora ' + volte[i] + ')'));
  const suite = script.indexOf(path.join(ROOT, 'shared', 'js', 'suite.js'));
  ['settings.js', 'session.js'].forEach(c => ck(suite >= 0 && suite < script.findIndex(f => comune(f) === c), app + ': suite.js va caricato prima di ' + c));
  if (volte.some(v => v !== 1)) return;   // senza i file comuni il resto non si può provare

  const daCaricare = script.filter(f => COMUNI.includes(comune(f)) || /shared[\\/]js[\\/](suite|suite-registry)\.js$/.test(f)), testi = [];
  for (const f of daCaricare) {
    try { testi.push(await leggi(f)); }
    catch (e) { return ck(false, app + ': non riesco a leggere ' + f + (daRete(f) ? (qui ? ' dalla cartella ' + NUCLEO_QUI : ' dal sito') : '') + ' (' + e.message + ')'); }
  }
  console.log(app + ': dal nucleo ' + (qui ? '(cartella accanto)' : '(sito pubblicato)') + ' ' + daCaricare.filter(daRete).map(comune).join(', '));

  const ora = Date.now();
  const altrui = { id: 'll', title: 'Sessione LL', name: '', goal: { type: 'libera' }, startedAt: ora, lastActive: ora, activeMs: 0, entries: [] };
  const datiLL = { 'logicalab.settings.v1': '{"global":{"contrasto":true}}', 'logicalab.tema.v1': '{"id":"scuro","at":' + ora + ',"activity":null}',
     'logicalab.sessions.v2': JSON.stringify({ sessions: [altrui], last: 'll' }), 'logicalab.sessions.count.v1': '{}' };
  const schedaLL = { 'logicalab.session.tab': 'll', 'logicalab.hints.v1': '{"warned":{"x":1}}' };
  const loc = archivio(datiLL), tab = archivio(schedaLL);
  const ctx = { localStorage: loc, sessionStorage: tab, CustomEvent: function (t) { this.type = t; }, addEventListener() {}, setInterval() { return 0; },
    document: { documentElement: { dataset: {}, style: { setProperty() {} } }, hidden: false, addEventListener() {}, dispatchEvent() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  daCaricare.forEach((f, i) => vm.runInContext(testi[i], ctx, { filename: f }));

  const I = ctx.LogicaLab.settings;
  ck(I.getGlobal('contrasto') === false && I.getTema() === 'chiaro', app + ': le impostazioni e il tema di Logica Lab non si devono vedere');
  I.setTema('caldo'); I.set('global', null, 'fontScale', '1.3'); I.registerLocal('prova', [{ id: 'x', type: 'checkbox', default: true }]); I.set('local', 'prova', 'x', false);
  ck(I.getTema() === 'caldo' && I.getGlobal('fontScale') === '1.3' && I.getLocal('prova', 'x') === false, app + ': tema e impostazioni si salvano');

  const S = ctx.LogicaLab.session, id = ctx.LogicaLab.apps[0].id;
  ck(S.list().length === 0, app + ': la sessione di Logica Lab non si deve vedere');
  const s1 = S.start({ name: 'Prova' });
  S.record({ app: id, appTitle: 'T', level: '1', solved: true });
  S.pause(); S.switchTo(s1); S.conclude(); S.remove(s1);
  S.start({ name: 'Prova' });
  S.record({ app: id, appTitle: 'T', level: '1', solved: true });
  /* Suggerimenti e scheda del grado (nucleo): basta caricarli su una pagina finta per vedere con quali chiavi leggono le scelte. */
  const finto = () => ({ dataset: {}, classList: { toggle() {} }, value: '1', addEventListener() {}, appendChild() {}, insertBefore() {}, closest() { return { parentNode: { insertBefore() {} } }; } });
  ctx.document.getElementById = finto; ctx.document.createElement = finto; ctx.document.body = { dataset: { app: id } };
  ctx.matchMedia = () => ({ matches: false });
  for (const f of script.filter(f => ['level-hints.js', 'grade-info.js'].includes(comune(f)))) vm.runInContext(await leggi(f), ctx, { filename: f });
  ck(S.list().length === 1 && S.summary().total === 1, app + ': la sessione di Circuiti funziona');
  /* Il grado si registra con il nome (lo legge il resoconto), ma le sessioni salvate con il numero devono valere lo stesso. */
  const titoli = [...fs.readFileSync(path.join(ROOT, 'apps', app, 'app.js'), 'utf8').matchAll(/title: '([^']+)', shortName:/g)].map(x => x[1]);
  const mia = ctx.LogicaLab.apps.filter(a => app.endsWith(a.id))[0], F = ctx.LogicaLab.levels;
  ck(titoli.length >= 3 && titoli.every((t, i) => F.fasciaDiLivello(mia, t) && F.fasciaDiLivello(mia, t) === F.fasciaDiLivello(mia, String(i + 1))), app + ': ogni nome di grado deve valere come il suo numero: ' + titoli);
  ck(/level: APP\.levelMeta\[state\.currentLevel\]\.title/.test(fs.readFileSync(path.join(ROOT, 'shared', 'js', 'suite-shell.js'), 'utf8')), 'suite-shell.js: record() deve ricevere il nome del grado');

  /* Lezione comune: la prima volta Circuiti toglie le proprie sessioni e progressi di prima, non le impostazioni né i dati di altre suite. */
  loc.m['circuiti.progress.v1'] = '{}';
  for (const c of ['lesson-key.js', 'activity.js']) {
    const f = script.find(f => comune(f) === c);
    ck(f, app + ': manca ' + c + ' dal nucleo');
    if (f) vm.runInContext(await leggi(f), ctx, { filename: f });
  }
  const A = ctx.LogicaLab.activity;
  if (A) {
    A.onOpen();
    ck(!('circuiti.sessions.v2' in loc.m) && !('circuiti.progress.v1' in loc.m) && 'circuiti.settings.v1' in loc.m && 'circuiti.tema.v1' in loc.m,
      app + ': al primo ingresso nella lezione comune si cancellano sessioni e progressi, non le impostazioni');
    const voce = JSON.parse(loc.m['palestra.suite.v1']).circuiti;
    ck(voce && voce.app[mia.id] && voce.app[mia.id].nome === mia.breve && voce.app[mia.id].serie === 'Breadboard', app + ': la lezione deve conoscere nome e serie dell\'app');
  }

  const usate = [...loc.usate, ...tab.usate];
  ck(usate.includes('circuiti.sessions.v2') && usate.includes('circuiti.session.tab') && usate.includes('circuiti.hints.v1') && usate.includes('circuiti.gradeinfo.v1') && usate.includes('circuiti.settings.v1') && usate.includes('circuiti.tema.v1'), app + ': chiavi attese, usate ' + usate);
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

/* Nessuna pagina, nemmeno il modello, carica una copia dei file comuni. */
['index.html', ...fs.readdirSync(path.join(ROOT, 'apps')).map(a => 'apps/' + a + '/index.html').filter(f => fs.existsSync(path.join(ROOT, f)))].forEach(pagina => {
  const copie = scriptDi(pagina).filter(f => TUTTI.includes(nomeDi(f)) && !comune(f));
  ck(!copie.length, pagina + ': usa una copia invece del nucleo: ' + copie.map(f => daRete(f) ? f : path.relative(ROOT, f)).join(', '));
});

(async function () {
  for (const app of ['01-breadboard-trainer', '02-breadboard-connector']) await provaApp(app);
  console.log(ko ? ko + ' KO su ' + n : 'OK ' + n + ' controlli sulle chiavi');
  process.exitCode = ko ? 1 : 0;
})();
